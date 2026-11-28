import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  PipeTransform,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { ZodSchema } from 'zod';
import { PersistenceService } from '../persistence/persistence.service';

export interface AuthenticatedPrincipal {
  userId: string;
  sessionId: string;
  email: string;
}

/**
 * Validates request payloads using a shared Zod schema from @trader-king/contracts.
 */
export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodSchema<T>) {}

  transform(value: unknown): T {
    const parsed = this.schema.safeParse(value);
    if (!parsed.success) {
      throw parsed.error;
    }
    return parsed.data;
  }
}

export function extractAccessToken(req: Request): string | null {
  const cookieToken = req.cookies?.tk_access as string | undefined;
  if (cookieToken) return cookieToken;
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly persistence: PersistenceService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedPrincipal }>();
    const token = extractAccessToken(request);
    if (!token) {
      throw new UnauthorizedException('Authentication required. Please sign in.');
    }

    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        sid: string;
        email: string;
      }>(token, {
        secret: process.env.JWT_ACCESS_SECRET || 'change-me-local-dev-access-secret-min-32-chars',
      });

      const session = await this.persistence.findSessionById(payload.sid);
      if (!session || session.revoked || new Date(session.expiresAt).getTime() < Date.now()) {
        throw new UnauthorizedException('Session expired or revoked.');
      }

      request.user = {
        userId: payload.sub,
        sessionId: payload.sid,
        email: payload.email,
      };
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Invalid or expired session token.');
    }
  }
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedPrincipal => {
    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthenticatedPrincipal }>();
    if (!req.user) {
      throw new BadRequestException('Authenticated user context missing');
    }
    return req.user;
  },
);
