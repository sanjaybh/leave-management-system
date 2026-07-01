import { Router } from 'express';
import { validate } from '../../../middlewares/validate.middleware.js';
import { authRateLimiter } from '../../../middlewares/rate-limiter.middleware.js';
import { registerDto } from '../application/dto/register.dto.js';
import { loginDto } from '../application/dto/login.dto.js';
import { refreshTokenDto } from '../application/dto/refresh-token.dto.js';
import { forgotPasswordDto } from '../application/dto/forgot-password.dto.js';
import { resetPasswordDto } from '../application/dto/reset-password.dto.js';
import { verifyEmailDto } from '../application/dto/verify-email.dto.js';
import type { AuthController } from './auth.controller.js';

export function buildAuthRouter(controller: AuthController): Router {
  const router = Router();

  /**
   * @openapi
   * /auth/register:
   *   post:
   *     tags: [Auth]
   *     summary: Register a new employee account
   *     requestBody:
   *       required: true
   *     responses:
   *       201:
   *         description: Registration successful
   */
  router.post('/register', authRateLimiter, validate(registerDto), controller.register);

  /**
   * @openapi
   * /auth/login:
   *   post:
   *     tags: [Auth]
   *     summary: Authenticate and receive access/refresh tokens
   *     responses:
   *       200:
   *         description: Login successful
   */
  router.post('/login', authRateLimiter, validate(loginDto), controller.login);

  /**
   * @openapi
   * /auth/refresh:
   *   post:
   *     tags: [Auth]
   *     summary: Exchange a valid refresh token for a new token pair
   *     responses:
   *       200:
   *         description: Token refreshed
   */
  router.post('/refresh', validate(refreshTokenDto), controller.refresh);

  /**
   * @openapi
   * /auth/logout:
   *   post:
   *     tags: [Auth]
   *     summary: Revoke the current refresh token
   *     responses:
   *       200:
   *         description: Logged out
   */
  router.post('/logout', validate(refreshTokenDto), controller.logout);

  /**
   * @openapi
   * /auth/forgot-password:
   *   post:
   *     tags: [Auth]
   *     summary: Request a password reset link
   *     responses:
   *       200:
   *         description: Reset link sent if the account exists
   */
  router.post(
    '/forgot-password',
    authRateLimiter,
    validate(forgotPasswordDto),
    controller.forgotPassword,
  );

  /**
   * @openapi
   * /auth/reset-password:
   *   post:
   *     tags: [Auth]
   *     summary: Reset password using a valid reset token
   *     responses:
   *       200:
   *         description: Password reset
   */
  router.post(
    '/reset-password',
    authRateLimiter,
    validate(resetPasswordDto),
    controller.resetPassword,
  );

  /**
   * @openapi
   * /auth/verify-email:
   *   post:
   *     tags: [Auth]
   *     summary: Verify an account's email address
   *     responses:
   *       200:
   *         description: Email verified
   */
  router.post('/verify-email', validate(verifyEmailDto), controller.verifyEmail);

  return router;
}
