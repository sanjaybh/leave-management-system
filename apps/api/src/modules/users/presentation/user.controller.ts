import type { Request, Response } from 'express';
import { sendCreated, sendSuccess, sendNoContent, asyncHandler } from '@lms/shared';
import type { UserService } from '../application/user.service.js';
import type { CreateUserDto } from '../application/dto/create-user.dto.js';
import type { UpdateUserDto } from '../application/dto/update-user.dto.js';
import type { ListUsersQuery } from '../application/dto/list-users.query.js';

export class UserController {
  constructor(private readonly userService: UserService) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.userService.createUser(req.body as CreateUserDto, req.user!.userId);
    sendCreated(res, 'User created successfully', user);
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.userService.getById(req.params.id as string);
    sendSuccess(res, 200, 'User fetched successfully', user);
  });

  getMe = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.userService.getById(req.user!.userId);
    sendSuccess(res, 200, 'Current user fetched successfully', user);
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.userService.list(req.query as ListUsersQuery);
    sendSuccess(res, 200, 'Users fetched successfully', result.items, result.meta);
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.userService.update(
      req.params.id as string,
      req.body as UpdateUserDto,
      req.user!.userId,
    );
    sendSuccess(res, 200, 'User updated successfully', user);
  });

  deactivate = asyncHandler(async (req: Request, res: Response) => {
    await this.userService.deactivate(req.params.id as string, req.user!.userId);
    sendNoContent(res);
  });
}
