import type { Request, Response } from 'express';
import { sendCreated, sendSuccess, asyncHandler } from '@lms/shared';
import { COOKIE_NAMES } from '@lms/config';
import { env } from '@lms/config';
import type { AuthService } from '../application/auth.service.js';
import type { RegisterDto } from '../application/dto/register.dto.js';
import type { LoginDto } from '../application/dto/login.dto.js';
import type { ForgotPasswordDto } from '../application/dto/forgot-password.dto.js';
import type { ResetPasswordDto } from '../application/dto/reset-password.dto.js';
import type { VerifyEmailDto } from '../application/dto/verify-email.dto.js';

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/api/v1/auth',
};

/**
 * Thin HTTP adapter: parses the request, delegates to AuthService, and
 * shapes the response. No business logic lives here. The refresh token
 * is set as an httpOnly cookie (defense against XSS token theft) while
 * also being returned in the body for clients that prefer header-based
 * storage (e.g. mobile apps).
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.authService.register(req.body as RegisterDto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    sendCreated(res, 'Registration successful. Please verify your email.', result.user);
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.authService.login(req.body as LoginDto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    res.cookie(COOKIE_NAMES.REFRESH_TOKEN, result.tokens.refreshToken, {
      ...REFRESH_COOKIE_OPTIONS,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    sendSuccess(res, 200, 'Login successful', {
      user: result.user,
      accessToken: result.tokens.accessToken,
      refreshToken: result.tokens.refreshToken,
    });
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken =
      (req.body?.refreshToken as string | undefined) ?? req.cookies?.[COOKIE_NAMES.REFRESH_TOKEN];
    const tokens = await this.authService.refresh(refreshToken, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    res.cookie(COOKIE_NAMES.REFRESH_TOKEN, tokens.refreshToken, {
      ...REFRESH_COOKIE_OPTIONS,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    sendSuccess(res, 200, 'Token refreshed', tokens);
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken =
      (req.body?.refreshToken as string | undefined) ?? req.cookies?.[COOKIE_NAMES.REFRESH_TOKEN];
    await this.authService.logout(refreshToken);
    res.clearCookie(COOKIE_NAMES.REFRESH_TOKEN, REFRESH_COOKIE_OPTIONS);
    sendSuccess(res, 200, 'Logged out successfully', null);
  });

  forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    await this.authService.forgotPassword((req.body as ForgotPasswordDto).email);
    sendSuccess(res, 200, 'If that email exists, a reset link has been sent', null);
  });

  resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const dto = req.body as ResetPasswordDto;
    await this.authService.resetPassword(dto.token, dto.newPassword);
    sendSuccess(res, 200, 'Password has been reset successfully', null);
  });

  verifyEmail = asyncHandler(async (req: Request, res: Response) => {
    const dto = req.body as VerifyEmailDto;
    await this.authService.verifyEmail(dto.token);
    sendSuccess(res, 200, 'Email verified successfully', null);
  });
}
