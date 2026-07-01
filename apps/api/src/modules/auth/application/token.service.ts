import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { env } from '@lms/config';
import { UnauthorizedError } from '@lms/shared';

export interface AccessTokenPayload {
  sub: string;
  roleId: string;
  roleName: string;
  permissions: string[];
}

export interface DecodedAccessToken extends AccessTokenPayload {
  iat: number;
  exp: number;
}

/**
 * Encapsulates all JWT/opaque-token concerns. Access tokens are short
 * lived, stateless JWTs carrying the user's resolved permission set so
 * the RBAC middleware never needs a DB round trip. Refresh tokens are
 * opaque random strings; only their SHA-256 hash ever touches the
 * database or this service's return values to the caller layer.
 */
export class TokenService {
  signAccessToken(payload: AccessTokenPayload): string {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    });
  }

  verifyAccessToken(token: string): DecodedAccessToken {
    try {
      return jwt.verify(token, env.JWT_ACCESS_SECRET) as DecodedAccessToken;
    } catch {
      throw new UnauthorizedError('Invalid or expired access token');
    }
  }

  generateRefreshToken(): { token: string; tokenHash: string; expiresAt: Date } {
    const token = crypto.randomBytes(64).toString('hex');
    const tokenHash = this.hashToken(token);
    const expiresAt = new Date(Date.now() + this.parseDurationMs(env.JWT_REFRESH_EXPIRES_IN));
    return { token, tokenHash, expiresAt };
  }

  hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  generateOpaqueToken(byteLength: number): { token: string; tokenHash: string } {
    const token = crypto.randomBytes(byteLength).toString('hex');
    return { token, tokenHash: this.hashToken(token) };
  }

  private parseDurationMs(duration: string): number {
    const match = /^(\d+)([smhd])$/.exec(duration);
    if (!match) return 30 * 24 * 60 * 60 * 1000; // default 30 days
    const value = Number(match[1]);
    const unit = match[2];
    const unitMs: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    return value * (unitMs[unit] ?? unitMs.d);
  }
}
