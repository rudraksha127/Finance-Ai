import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  resetPasswordSchema,
  verifyOtpSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResendOtpInput,
  type ResetPasswordInput,
  type VerifyOtpInput,
} from '@trader-king/contracts';
import { Request, Response } from 'express';
import {
  AuthGuard,
  AuthenticatedPrincipal,
  CurrentUser,
  ZodValidationPipe,
  extractAccessToken,
} from '../../common/auth.guard';
import { JwtService } from '@nestjs/jwt';
import { PersistenceService } from '../../persistence/persistence.service';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
    private readonly persistence: PersistenceService,
  ) {}

  private setSessionCookie(res: Response, token: string, expiresAt: string): void {
    res.cookie('tk_access', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.COOKIE_SECURE === 'true',
      expires: new Date(expiresAt),
      path: '/',
    });
  }

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async register(@Body(new ZodValidationPipe(registerSchema)) body: RegisterInput) {
    return this.authService.register(body);
  }

  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(body, {
      userAgent: req.headers['user-agent'] || 'Unknown',
      ipAddress: req.ip || '127.0.0.1',
    });
    this.setSessionCookie(res, result.accessToken, result.expiresAt);
    return { user: result.user, expiresAt: result.expiresAt };
  }

  @Post('demo-login')
  @HttpCode(200)
  async demoLogin(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.loginDemo({
      userAgent: req.headers['user-agent'] || 'DemoBrowser',
      ipAddress: req.ip || '127.0.0.1',
    });
    this.setSessionCookie(res, result.accessToken, result.expiresAt);
    return { user: result.user, expiresAt: result.expiresAt, mode: 'DEMO_SESSION' };
  }

  @Post('otp/verify')
  @HttpCode(200)
  async verifyOtp(
    @Body(new ZodValidationPipe(verifyOtpSchema)) body: VerifyOtpInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.verifyOtp(body, {
      userAgent: req.headers['user-agent'] || 'Unknown',
      ipAddress: req.ip || '127.0.0.1',
    });
    if (result.session) {
      this.setSessionCookie(res, result.session.accessToken, result.session.expiresAt);
      return {
        verified: true,
        purpose: result.purpose,
        user: result.session.user,
      };
    }
    return {
      verified: true,
      purpose: result.purpose,
      resetToken: result.resetToken,
    };
  }

  @Post('otp/resend')
  @HttpCode(200)
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  async resendOtp(@Body(new ZodValidationPipe(resendOtpSchema)) body: ResendOtpInput) {
    return this.authService.resendOtp(body);
  }

  @Post('forgot-password')
  @HttpCode(200)
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  async forgotPassword(
    @Body(new ZodValidationPipe(forgotPasswordSchema)) body: ForgotPasswordInput,
  ) {
    return this.authService.forgotPassword(body);
  }

  @Post('reset-password')
  @HttpCode(200)
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema)) body: ResetPasswordInput,
  ) {
    return this.authService.resetPassword(body);
  }

  @Get('session')
  async getSession(@Req() req: Request) {
    const token = extractAccessToken(req);
    if (!token) {
      return { authenticated: false, user: null };
    }
    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string; sid: string }>(token, {
        secret: process.env.JWT_ACCESS_SECRET || 'change-me-local-dev-access-secret-min-32-chars',
      });
      const session = await this.persistence.findSessionById(payload.sid);
      if (!session || session.revoked) {
        return { authenticated: false, user: null };
      }
      const user = await this.authService.getMe(payload.sub);
      return { authenticated: Boolean(user), user };
    } catch {
      return { authenticated: false, user: null };
    }
  }

  @Post('logout')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  async logout(
    @CurrentUser() principal: AuthenticatedPrincipal,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.logout(principal.sessionId);
    res.clearCookie('tk_access', { path: '/' });
    return { loggedOut: true };
  }

  @Post('refresh')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  async refresh(
    @CurrentUser() principal: AuthenticatedPrincipal,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.refreshSession(
      principal.userId,
      principal.sessionId,
      {
        userAgent: req.headers['user-agent'] || 'Unknown',
        ipAddress: req.ip || '127.0.0.1',
      },
    );
    this.setSessionCookie(res, result.accessToken, result.expiresAt);
    return { user: result.user, expiresAt: result.expiresAt, rotated: true };
  }
}
