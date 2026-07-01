import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from '@lms/config';
import type { Logger } from '@lms/shared';
import { swaggerSpec } from './config/swagger.js';
import { globalRateLimiter } from './middlewares/rate-limiter.middleware.js';
import { notFoundHandler } from './middlewares/not-found.middleware.js';
import { createErrorHandler } from './middlewares/error-handler.middleware.js';
import type { Container } from './container/index.js';
import { buildAuthRouter } from './modules/auth/presentation/auth.routes.js';
import { buildUserRouter } from './modules/users/presentation/user.routes.js';
import { buildDepartmentRouter } from './modules/departments/presentation/department.routes.js';
import { buildDesignationRouter } from './modules/designations/presentation/designation.routes.js';
import { buildLeaveTypeRouter } from './modules/leave-types/presentation/leave-type.routes.js';
import { buildLeavePolicyRouter } from './modules/leave-policies/presentation/leave-policy.routes.js';
import { buildLeaveBalanceRouter } from './modules/leave-balances/presentation/leave-balance.routes.js';
import { buildLeaveRequestRouter } from './modules/leave-requests/presentation/leave-request.routes.js';
import { buildHolidayRouter } from './modules/holidays/presentation/holiday.routes.js';
import { buildNotificationRouter } from './modules/notifications/presentation/notification.routes.js';
import { buildAuditLogRouter } from './modules/audit-logs/presentation/audit-log.routes.js';

/**
 * Composes the Express application from the DI container's controllers.
 * Kept separate from server.ts so integration tests can import `createApp`
 * and exercise the HTTP layer with Supertest without binding a real port.
 */
export function createApp(container: Container, logger: Logger): Express {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(globalRateLimiter);

  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  app.get('/health', (_req, res) => {
    res.status(200).json({ success: true, message: 'OK', data: { uptime: process.uptime() } });
  });

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));

  const v1 = express.Router();
  v1.use('/auth', buildAuthRouter(container.controllers.authController));
  v1.use('/users', buildUserRouter(container.controllers.userController));
  v1.use('/departments', buildDepartmentRouter(container.controllers.departmentController));
  v1.use('/designations', buildDesignationRouter(container.controllers.designationController));
  v1.use('/leave-types', buildLeaveTypeRouter(container.controllers.leaveTypeController));
  v1.use('/leave-policies', buildLeavePolicyRouter(container.controllers.leavePolicyController));
  v1.use('/leave-balances', buildLeaveBalanceRouter(container.controllers.leaveBalanceController));
  v1.use('/leave-requests', buildLeaveRequestRouter(container.controllers.leaveRequestController));
  v1.use('/holidays', buildHolidayRouter(container.controllers.holidayController));
  v1.use('/notifications', buildNotificationRouter(container.controllers.notificationController));
  v1.use('/audit-logs', buildAuditLogRouter(container.controllers.auditLogController));

  app.use('/api/v1', v1);

  app.use(notFoundHandler);
  app.use(createErrorHandler(logger));

  return app;
}
