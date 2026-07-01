import { Router } from 'express';
import { Permission } from '@lms/types';
import { validate } from '../../../middlewares/validate.middleware.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';
import { requirePermission } from '../../../middlewares/rbac.middleware.js';
import { createUserDto } from '../application/dto/create-user.dto.js';
import { updateUserDto } from '../application/dto/update-user.dto.js';
import { listUsersQuery } from '../application/dto/list-users.query.js';
import type { UserController } from './user.controller.js';

export function buildUserRouter(controller: UserController): Router {
  const router = Router();
  router.use(authenticate);

  /**
   * @openapi
   * /users/me:
   *   get:
   *     tags: [Users]
   *     summary: Get the currently authenticated user's profile
   */
  router.get('/me', controller.getMe);

  /**
   * @openapi
   * /users:
   *   get:
   *     tags: [Users]
   *     summary: List users with pagination, filtering, and search
   *   post:
   *     tags: [Users]
   *     summary: Create a new user (HR/Admin only)
   */
  router.get(
    '/',
    requirePermission(Permission.USER_READ),
    validate(listUsersQuery, 'query'),
    controller.list,
  );
  router.post(
    '/',
    requirePermission(Permission.USER_CREATE),
    validate(createUserDto),
    controller.create,
  );

  /**
   * @openapi
   * /users/{id}:
   *   get:
   *     tags: [Users]
   *     summary: Get a single user by id
   *   patch:
   *     tags: [Users]
   *     summary: Update a user
   *   delete:
   *     tags: [Users]
   *     summary: Soft-delete (deactivate) a user
   */
  router.get('/:id', requirePermission(Permission.USER_READ), controller.getById);
  router.patch(
    '/:id',
    requirePermission(Permission.USER_UPDATE),
    validate(updateUserDto),
    controller.update,
  );
  router.delete('/:id', requirePermission(Permission.USER_DELETE), controller.deactivate);

  return router;
}
