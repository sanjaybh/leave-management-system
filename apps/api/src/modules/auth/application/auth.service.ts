import { TOKEN_CONSTANTS, COOKIE_NAMES } from '@lms/config';
import { RoleName } from '@lms/types';
import { BadRequestError, ConflictError, UnauthorizedError, NotFoundError } from '@lms/shared';
import type { IUserRepository } from '../../users/domain/user.repository.interface.js';
import type { RoleRepository } from '../../roles/infrastructure/role.repository.js';
import type { RefreshTokenRepository } from '../infrastructure/refresh-token.repository.js';
import type { EmailService } from '../../notifications/application/email.service.js';
import { TokenService } from './token.service.js';
import { PasswordService } from './password.service.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { LoginDto } from './dto/login.dto.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthenticatedUserView {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  roleName: string;
  isEmailVerified: boolean;
}

export interface RequestContext {
  userAgent?: string;
  ipAddress?: string;
}

/**
 * Orchestrates the full authentication lifecycle. This service depends
 * only on repository/service *interfaces or already-decoupled classes*
 * injected via the DI container — it never imports a Mongoose model
 * directly, keeping the use cases testable in isolation.
 */
export class AuthService {
  private readonly tokenService = new TokenService();
  private readonly passwordService = new PasswordService();

  constructor(
    private readonly userRepository: IUserRepository,
    private readonly roleRepository: RoleRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly emailService: EmailService,
  ) {}

  async register(
    dto: RegisterDto,
    ctx: RequestContext,
  ): Promise<{ user: AuthenticatedUserView }> {
    this.passwordService.assertPolicy(dto.password);

    const exists = await this.userRepository.existsByEmailOrCode(dto.email, dto.employeeCode);
    if (exists) {
      throw new ConflictError('A user with this email or employee code already exists');
    }

    const role = dto.roleId
      ? await this.roleRepository.findById(dto.roleId)
      : await this.roleRepository.findByName(RoleName.EMPLOYEE);
    if (!role) {
      throw new BadRequestError('Specified role does not exist');
    }

    const passwordHash = await this.passwordService.hash(dto.password);

    const user = await this.userRepository.create({
      employeeCode: dto.employeeCode.toUpperCase(),
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      passwordHash,
      dateOfJoining: dto.dateOfJoining,
      roleId: String(role._id),
      departmentId: dto.departmentId,
      designationId: dto.designationId,
      reportingManagerId: dto.reportingManagerId,
    });

    const { token, tokenHash } = this.tokenService.generateOpaqueToken(
      TOKEN_CONSTANTS.EMAIL_VERIFICATION_TOKEN_BYTES,
    );
    const expiresAt = new Date(
      Date.now() + TOKEN_CONSTANTS.EMAIL_VERIFICATION_TOKEN_TTL_HOURS * 60 * 60 * 1000,
    );
    await this.userRepository.setEmailVerification(String(user._id), tokenHash, expiresAt);
    await this.emailService.sendVerificationEmail(user.email, token);

    void ctx; // reserved for future audit-log wiring

    return {
      user: {
        id: String(user._id),
        employeeCode: user.employeeCode,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        roleName: role.name,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }

  async login(
    dto: LoginDto,
    ctx: RequestContext,
  ): Promise<{ user: AuthenticatedUserView; tokens: AuthTokens }> {
    const user = await this.userRepository.findByEmail(dto.email, true);
    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const passwordMatches = await this.passwordService.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const role = await this.roleRepository.findById(String(user.roleId));
    if (!role) {
      throw new NotFoundError('Role');
    }
    const permissions = role.permissionIds.map((p) => (p as unknown as { key: string }).key);

    const tokens = await this.issueTokenPair(
      String(user._id),
      String(role._id),
      role.name,
      permissions,
      ctx,
    );

    await this.userRepository.updateLastLoginAt(String(user._id));

    return {
      user: {
        id: String(user._id),
        employeeCode: user.employeeCode,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        roleName: role.name,
        isEmailVerified: user.isEmailVerified,
      },
      tokens,
    };
  }

  async refresh(refreshToken: string, ctx: RequestContext): Promise<AuthTokens> {
    const tokenHash = this.tokenService.hashToken(refreshToken);
    const stored = await this.refreshTokenRepository.findByTokenHash(tokenHash);

    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedError('Refresh token is invalid or has expired');
    }

    const user = await this.userRepository.findById(String(stored.userId));
    if (!user || !user.isActive) {
      throw new UnauthorizedError('Account is no longer active');
    }

    const role = await this.roleRepository.findById(String(user.roleId));
    if (!role) {
      throw new NotFoundError('Role');
    }
    const permissions = role.permissionIds.map((p) => (p as unknown as { key: string }).key);

    const tokens = await this.issueTokenPair(
      String(user._id),
      String(role._id),
      role.name,
      permissions,
      ctx,
    );

    // Rotation: invalidate the consumed refresh token, linking it to its successor.
    await this.refreshTokenRepository.revoke(
      tokenHash,
      this.tokenService.hashToken(tokens.refreshToken),
    );

    return tokens;
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    const tokenHash = this.tokenService.hashToken(refreshToken);
    await this.refreshTokenRepository.revoke(tokenHash);
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await this.userRepository.findByEmail(email);
    // Intentionally do not reveal whether the email exists.
    if (!user) return;

    const { token, tokenHash } = this.tokenService.generateOpaqueToken(
      TOKEN_CONSTANTS.PASSWORD_RESET_TOKEN_BYTES,
    );
    const expiresAt = new Date(
      Date.now() + TOKEN_CONSTANTS.PASSWORD_RESET_TOKEN_TTL_MINUTES * 60 * 1000,
    );
    await this.userRepository.setPasswordResetToken(String(user._id), tokenHash, expiresAt);
    await this.emailService.sendPasswordResetEmail(user.email, token);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    this.passwordService.assertPolicy(newPassword);

    const tokenHash = this.tokenService.hashToken(token);
    const user = await this.userRepository.findByPasswordResetTokenHash(tokenHash);

    if (
      !user ||
      !user.passwordResetExpiresAt ||
      user.passwordResetExpiresAt < new Date()
    ) {
      throw new BadRequestError('Password reset token is invalid or has expired');
    }

    const passwordHash = await this.passwordService.hash(newPassword);
    await this.userRepository.setPasswordHash(String(user._id), passwordHash);
    // Force re-authentication everywhere after a password reset.
    await this.refreshTokenRepository.revokeAllForUser(String(user._id));
  }

  async verifyEmail(token: string): Promise<void> {
    const tokenHash = this.tokenService.hashToken(token);
    const user = await this.userRepository.findByEmailVerificationTokenHash(tokenHash);

    if (
      !user ||
      !user.emailVerificationExpiresAt ||
      user.emailVerificationExpiresAt < new Date()
    ) {
      throw new BadRequestError('Verification token is invalid or has expired');
    }

    await this.userRepository.markEmailVerified(String(user._id));
  }

  private async issueTokenPair(
    userId: string,
    roleId: string,
    roleName: string,
    permissions: string[],
    ctx: RequestContext,
  ): Promise<AuthTokens> {
    const accessToken = this.tokenService.signAccessToken({
      sub: userId,
      roleId,
      roleName,
      permissions,
    });
    const { token: refreshToken, tokenHash, expiresAt } = this.tokenService.generateRefreshToken();

    await this.refreshTokenRepository.create({
      userId,
      tokenHash,
      expiresAt,
      userAgent: ctx.userAgent,
      ipAddress: ctx.ipAddress,
    });

    return { accessToken, refreshToken };
  }
}

export { COOKIE_NAMES };
