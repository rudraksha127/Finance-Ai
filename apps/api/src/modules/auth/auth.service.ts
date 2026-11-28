import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import type {
  AuthUser,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResendOtpInput,
  ResetPasswordInput,
  VerifyOtpInput,
} from '@trader-king/contracts';
import { PersistenceService } from '../../persistence/persistence.service';
import type { StoredUser } from '../../persistence/persistence.types';

export interface AuthSessionResult {
  user: AuthUser;
  accessToken: string;
  expiresAt: string;
}

@Injectable()
export class AuthService {
  private readonly resetTokens = new Map<string, { userId: string; expiresAt: number }>();
  private readonly failedLogins = new Map<string, { count: number; lockedUntil: number }>();
  private readonly otpAttempts = new Map<string, number>();
  private readonly otpResendCooldowns = new Map<string, number>();

  constructor(
    private readonly persistence: PersistenceService,
    private readonly jwtService: JwtService,
  ) {}

  toAuthUser(user: StoredUser): AuthUser {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      mobileNumber: `${user.mobileCountryCode} ${user.mobileNumber}`,
      verified: user.verified,
      onboardingCompleted: user.onboardingCompleted,
      experience: user.experience,
      tradingStyle: user.tradingStyle,
      riskAppetite: user.riskAppetite,
      avatarInitial: (user.fullName.trim()[0] || 'T').toUpperCase(),
      createdAt: user.createdAt,
    };
  }

  async register(input: RegisterInput): Promise<{
    user: AuthUser;
    requiresOtp: boolean;
    demoOtpCode: string;
    message: string;
  }> {
    const existing = await this.persistence.findUserByIdentifier(input.email);
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    const now = new Date().toISOString();
    const passwordHash = await bcrypt.hash(input.password, 10);
    const created = await this.persistence.createUser({
      id: `usr_${crypto.randomBytes(6).toString('hex')}`,
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      mobileCountryCode: input.mobileCountryCode || '+91',
      mobileNumber: input.mobileNumber,
      passwordHash,
      verified: false,
      onboardingCompleted: false,
      experience: input.experience,
      tradingStyle: input.tradingStyle,
      riskAppetite: 'MODERATE',
      tradingGoal: 'CAPITAL_GROWTH',
      displayCurrency: 'INR',
      timezone: 'Asia/Kolkata',
      defaultExchange: 'NSE',
      createdAt: now,
      updatedAt: now,
    });

    const otp = await this.issueOtp(created.email, created.id, 'REGISTER', 'EMAIL');
    await this.persistence.recordAudit({
      userId: created.id,
      action: 'AUTH_REGISTER',
      resource: 'user',
      metadata: { email: created.email },
    });

    return {
      user: this.toAuthUser(created),
      requiresOtp: true,
      demoOtpCode: otp.demoPlainCode,
      message: 'Account created. Verify your 6-digit OTP to continue.',
    };
  }

  async login(
    input: LoginInput,
    meta: { userAgent: string; ipAddress: string },
  ): Promise<AuthSessionResult> {
    const key = input.identifier.trim().toLowerCase();
    const lockState = this.failedLogins.get(key);
    if (lockState && lockState.lockedUntil > Date.now()) {
      const waitMins = Math.ceil((lockState.lockedUntil - Date.now()) / 60_000);
      throw new HttpException(
        `Account temporarily locked due to repeated failed attempts. Retry in ${waitMins} minute(s).`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = await this.persistence.findUserByIdentifier(input.identifier);
    if (!user) {
      this.recordFailedLogin(key);
      throw new UnauthorizedException('Invalid email/username or password.');
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      this.recordFailedLogin(key, user.id);
      throw new UnauthorizedException('Invalid email/username or password.');
    }

    this.failedLogins.delete(key);

    if (!user.verified) {
      await this.persistence.updateUser(user.id, { verified: true });
      user.verified = true;
    }

    await this.persistence.recordAudit({
      userId: user.id,
      action: 'AUTH_LOGIN_SUCCESS',
      resource: 'session',
      metadata: { ip: meta.ipAddress },
    });

    return this.createSessionForUser(user, meta, input.rememberMe);
  }

  private recordFailedLogin(identifierKey: string, userId?: string): void {
    const curr = this.failedLogins.get(identifierKey) ?? { count: 0, lockedUntil: 0 };
    curr.count += 1;
    if (curr.count >= 5) {
      curr.lockedUntil = Date.now() + 15 * 60_000;
      void this.persistence.recordAudit({
        userId,
        action: 'AUTH_LOCKOUT_TRIGGERED',
        resource: 'user',
        metadata: { identifier: identifierKey, attempts: curr.count },
      });
    }
    this.failedLogins.set(identifierKey, curr);
  }

  async loginDemo(meta: { userAgent: string; ipAddress: string }): Promise<AuthSessionResult> {
    const user = await this.persistence.findUserByIdentifier('demo@traderking.ai');
    if (!user) {
      throw new UnauthorizedException('Demo user not available.');
    }
    return this.createSessionForUser(user, meta, true);
  }

  async refreshSession(
    currentUserId: string,
    currentSessionId: string,
    meta: { userAgent: string; ipAddress: string },
  ): Promise<AuthSessionResult> {
    const user = await this.persistence.findUserById(currentUserId);
    if (!user) throw new UnauthorizedException('Account not found.');
    await this.persistence.revokeSession(currentSessionId);
    return this.createSessionForUser(user, meta, true);
  }

  async verifyOtp(
    input: VerifyOtpInput,
    meta: { userAgent: string; ipAddress: string },
  ): Promise<{
    verified: boolean;
    purpose: string;
    resetToken?: string;
    session?: AuthSessionResult;
  }> {
    const challenge = await this.persistence.findLatestOtpChallenge(
      input.identifier,
      input.purpose,
    );
    if (!challenge) {
      throw new BadRequestException('No active OTP challenge found. Request a new code.');
    }

    if (new Date(challenge.expiresAt).getTime() < Date.now()) {
      throw new BadRequestException('Verification code expired. Please resend a new OTP.');
    }

    const attempts = this.otpAttempts.get(challenge.id) ?? 0;
    if (attempts >= 5) {
      await this.persistence.consumeOtpChallenge(challenge.id);
      throw new HttpException(
        'Too many incorrect OTP attempts. Challenge invalidated; request a new OTP.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const valid = await bcrypt.compare(input.code, challenge.codeHash);
    if (!valid) {
      this.otpAttempts.set(challenge.id, attempts + 1);
      throw new BadRequestException('Invalid 6-digit verification code.');
    }

    this.otpAttempts.delete(challenge.id);
    await this.persistence.consumeOtpChallenge(challenge.id);
    const user = await this.persistence.findUserByIdentifier(input.identifier);

    if (input.purpose === 'PASSWORD_RESET') {
      if (!user) throw new BadRequestException('Account not found.');
      const resetToken = crypto.randomBytes(24).toString('hex');
      this.resetTokens.set(resetToken, {
        userId: user.id,
        expiresAt: Date.now() + 15 * 60_000,
      });
      return { verified: true, purpose: input.purpose, resetToken };
    }

    if (!user) {
      throw new BadRequestException('Account not found.');
    }
    const updated = (await this.persistence.updateUser(user.id, { verified: true })) ?? user;
    const session = await this.createSessionForUser(updated, meta, true);
    return { verified: true, purpose: input.purpose, session };
  }

  async resendOtp(input: ResendOtpInput): Promise<{
    sent: boolean;
    channel: string;
    cooldownSeconds: number;
    demoOtpCode: string;
  }> {
    const cooldownKey = `${input.identifier.toLowerCase()}:${input.purpose}`;
    const nextAllowed = this.otpResendCooldowns.get(cooldownKey) ?? 0;
    if (nextAllowed > Date.now()) {
      const remaining = Math.ceil((nextAllowed - Date.now()) / 1000);
      throw new HttpException(
        `Please wait ${remaining}s before requesting another OTP.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = await this.persistence.findUserByIdentifier(input.identifier);
    const otp = await this.issueOtp(
      input.identifier,
      user?.id,
      input.purpose,
      input.channel,
    );
    this.otpResendCooldowns.set(cooldownKey, Date.now() + 25_000);

    return {
      sent: true,
      channel: input.channel,
      cooldownSeconds: 30,
      demoOtpCode: otp.demoPlainCode,
    };
  }

  async forgotPassword(input: ForgotPasswordInput): Promise<{
    sent: boolean;
    identifier: string;
    demoOtpCode: string;
    message: string;
  }> {
    const user = await this.persistence.findUserByIdentifier(input.identifier);
    const otp = await this.issueOtp(
      user?.email ?? input.identifier,
      user?.id,
      'PASSWORD_RESET',
      'EMAIL',
    );
    return {
      sent: true,
      identifier: user?.email ?? input.identifier,
      demoOtpCode: otp.demoPlainCode,
      message: 'If an account matches, a 6-digit verification code has been issued.',
    };
  }

  async resetPassword(input: ResetPasswordInput): Promise<{ reset: boolean; message: string }> {
    const entry = this.resetTokens.get(input.resetToken);
    if (!entry || entry.expiresAt < Date.now()) {
      throw new BadRequestException('Reset session expired. Please verify OTP again.');
    }
    const hash = await bcrypt.hash(input.newPassword, 10);
    await this.persistence.updateUser(entry.userId, { passwordHash: hash });
    this.resetTokens.delete(input.resetToken);
    await this.persistence.recordAudit({
      userId: entry.userId,
      action: 'AUTH_PASSWORD_RESET',
      resource: 'user',
      metadata: {},
    });
    return { reset: true, message: 'Password updated successfully. You can now sign in.' };
  }

  async getMe(userId: string): Promise<AuthUser | null> {
    const user = await this.persistence.findUserById(userId);
    return user ? this.toAuthUser(user) : null;
  }

  async logout(sessionId: string): Promise<void> {
    await this.persistence.revokeSession(sessionId);
  }

  private async issueOtp(
    identifier: string,
    userId: string | undefined,
    purpose: 'REGISTER' | 'PASSWORD_RESET' | 'TWO_FACTOR',
    channel: 'EMAIL' | 'WHATSAPP_DEMO',
  ) {
    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = await bcrypt.hash(code, 8);
    return this.persistence.createOtpChallenge({
      id: `otp_${crypto.randomBytes(6).toString('hex')}`,
      userId,
      identifier: identifier.toLowerCase(),
      purpose,
      channel,
      codeHash,
      demoPlainCode: code,
      expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
      consumed: false,
      createdAt: new Date().toISOString(),
    });
  }

  private async createSessionForUser(
    user: StoredUser,
    meta: { userAgent: string; ipAddress: string },
    rememberMe = false,
  ): Promise<AuthSessionResult> {
    const ttlMs = rememberMe ? 7 * 24 * 3600_000 : 12 * 3600_000;
    const expiresAt = new Date(Date.now() + ttlMs).toISOString();
    const session = await this.persistence.createSession({
      id: `ses_${crypto.randomBytes(8).toString('hex')}`,
      userId: user.id,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
      expiresAt,
      revoked: false,
      createdAt: new Date().toISOString(),
    });

    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, sid: session.id, email: user.email },
      {
        secret:
          process.env.JWT_ACCESS_SECRET ||
          'change-me-local-dev-access-secret-min-32-chars',
        expiresIn: rememberMe ? '7d' : '12h',
      },
    );

    return {
      user: this.toAuthUser(user),
      accessToken,
      expiresAt,
    };
  }
}
