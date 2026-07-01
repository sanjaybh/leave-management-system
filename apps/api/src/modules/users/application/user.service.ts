import { PasswordService } from '../../auth/application/password.service.js';
import { ConflictError, NotFoundError, BadRequestError } from '@lms/shared';
import type { PaginatedResult } from '@lms/types';
import type { IUserRepository } from '../domain/user.repository.interface.js';
import type { RoleRepository } from '../../roles/infrastructure/role.repository.js';
import type { UserDocument } from '../infrastructure/user.model.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import type { ListUsersQuery } from './dto/list-users.query.js';

const passwordService = new PasswordService();

/**
 * Application service for administrative user management (distinct
 * from self-service auth flows in AuthService). Used by HR/Super Admin
 * to provision accounts directly without the email-verification gate.
 */
export class UserService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly roleRepository: RoleRepository,
  ) {}

  async createUser(dto: CreateUserDto, actorId: string): Promise<UserDocument> {
    passwordService.assertPolicy(dto.password);

    const exists = await this.userRepository.existsByEmailOrCode(dto.email, dto.employeeCode);
    if (exists) {
      throw new ConflictError('A user with this email or employee code already exists');
    }

    const role = await this.roleRepository.findById(dto.roleId);
    if (!role) {
      throw new BadRequestError('Specified role does not exist');
    }

    const passwordHash = await passwordService.hash(dto.password);
    return this.userRepository.create(
      {
        employeeCode: dto.employeeCode.toUpperCase(),
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        passwordHash,
        dateOfJoining: dto.dateOfJoining,
        roleId: dto.roleId,
        departmentId: dto.departmentId,
        designationId: dto.designationId,
        reportingManagerId: dto.reportingManagerId,
      },
      actorId,
    );
  }

  async getById(id: string): Promise<UserDocument> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new NotFoundError('User');
    return user;
  }

  async list(query: ListUsersQuery): Promise<PaginatedResult<UserDocument>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const { items, totalItems } = await this.userRepository.paginate(query);
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    return {
      items,
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async update(id: string, dto: UpdateUserDto, actorId: string): Promise<UserDocument> {
    const updated = await this.userRepository.update(id, dto, actorId);
    if (!updated) throw new NotFoundError('User');
    return updated;
  }

  async deactivate(id: string, actorId: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new NotFoundError('User');
    await this.userRepository.softDelete(id, actorId);
  }
}
