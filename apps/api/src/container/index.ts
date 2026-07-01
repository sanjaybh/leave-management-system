import type { Logger } from '@lms/shared';
import { UserRepository } from '../modules/users/infrastructure/user.repository.js';
import { RoleRepository } from '../modules/roles/infrastructure/role.repository.js';
import { PermissionRepository } from '../modules/permissions/infrastructure/permission.repository.js';
import { RefreshTokenRepository } from '../modules/auth/infrastructure/refresh-token.repository.js';
import { EmailService } from '../modules/notifications/application/email.service.js';
import { AuthService } from '../modules/auth/application/auth.service.js';
import { AuthController } from '../modules/auth/presentation/auth.controller.js';
import { UserService } from '../modules/users/application/user.service.js';
import { UserController } from '../modules/users/presentation/user.controller.js';
import { DepartmentRepository } from '../modules/departments/infrastructure/department.repository.js';
import { DepartmentService } from '../modules/departments/application/department.service.js';
import { DepartmentController } from '../modules/departments/presentation/department.controller.js';
import { DesignationRepository } from '../modules/designations/infrastructure/designation.repository.js';
import { DesignationService } from '../modules/designations/application/designation.service.js';
import { DesignationController } from '../modules/designations/presentation/designation.controller.js';
import { LeaveTypeRepository } from '../modules/leave-types/infrastructure/leave-type.repository.js';
import { LeaveTypeService } from '../modules/leave-types/application/leave-type.service.js';
import { LeaveTypeController } from '../modules/leave-types/presentation/leave-type.controller.js';
import { LeavePolicyRepository } from '../modules/leave-policies/infrastructure/leave-policy.repository.js';
import { LeavePolicyService } from '../modules/leave-policies/application/leave-policy.service.js';
import { LeavePolicyController } from '../modules/leave-policies/presentation/leave-policy.controller.js';
import { LeaveBalanceRepository } from '../modules/leave-balances/infrastructure/leave-balance.repository.js';
import { LeaveBalanceService } from '../modules/leave-balances/application/leave-balance.service.js';
import { LeaveBalanceController } from '../modules/leave-balances/presentation/leave-balance.controller.js';
import { LeaveRequestRepository } from '../modules/leave-requests/infrastructure/leave-request.repository.js';
import { LeaveRequestService } from '../modules/leave-requests/application/leave-request.service.js';
import { LeaveRequestController } from '../modules/leave-requests/presentation/leave-request.controller.js';
import { HolidayRepository } from '../modules/holidays/infrastructure/holiday.repository.js';
import { HolidayService } from '../modules/holidays/application/holiday.service.js';
import { HolidayController } from '../modules/holidays/presentation/holiday.controller.js';
import { NotificationRepository } from '../modules/notifications/infrastructure/notification.repository.js';
import { NotificationService } from '../modules/notifications/application/notification.service.js';
import { NotificationController } from '../modules/notifications/presentation/notification.controller.js';
import { AuditLogRepository } from '../modules/audit-logs/infrastructure/audit-log.repository.js';
import { AuditLogService } from '../modules/audit-logs/application/audit-log.service.js';
import { AuditLogController } from '../modules/audit-logs/presentation/audit-log.controller.js';

/**
 * Manual, explicit dependency injection container. Deliberately avoids a
 * decorator-based DI framework to keep the wiring readable and to make
 * every dependency edge visible in one place — useful both for
 * onboarding and for unit tests that need to substitute fakes.
 */
export function buildContainer(logger: Logger) {
  // Repositories (infrastructure layer)
  const userRepository = new UserRepository();
  const roleRepository = new RoleRepository();
  const permissionRepository = new PermissionRepository();
  const refreshTokenRepository = new RefreshTokenRepository();
  const departmentRepository = new DepartmentRepository();
  const designationRepository = new DesignationRepository();
  const leaveTypeRepository = new LeaveTypeRepository();
  const leavePolicyRepository = new LeavePolicyRepository();
  const leaveBalanceRepository = new LeaveBalanceRepository();
  const leaveRequestRepository = new LeaveRequestRepository();
  const holidayRepository = new HolidayRepository();
  const notificationRepository = new NotificationRepository();
  const auditLogRepository = new AuditLogRepository();

  // Cross-cutting services
  const emailService = new EmailService(logger);
  const auditLogService = new AuditLogService(auditLogRepository);
  const notificationService = new NotificationService(notificationRepository);

  // Application services (use cases)
  const authService = new AuthService(
    userRepository,
    roleRepository,
    refreshTokenRepository,
    emailService,
  );
  const userService = new UserService(userRepository, roleRepository);
  const departmentService = new DepartmentService(departmentRepository);
  const designationService = new DesignationService(designationRepository);
  const leaveTypeService = new LeaveTypeService(leaveTypeRepository);
  const leavePolicyService = new LeavePolicyService(leavePolicyRepository, leaveTypeRepository);
  const leaveBalanceService = new LeaveBalanceService(
    leaveBalanceRepository,
    leavePolicyRepository,
  );
  const leaveRequestService = new LeaveRequestService(
    leaveRequestRepository,
    leaveBalanceService,
    leaveTypeRepository,
    leavePolicyRepository,
    holidayRepository,
    userRepository,
    notificationService,
    auditLogService,
  );
  const holidayService = new HolidayService(holidayRepository);

  // Controllers (presentation layer)
  const authController = new AuthController(authService);
  const userController = new UserController(userService);
  const departmentController = new DepartmentController(departmentService);
  const designationController = new DesignationController(designationService);
  const leaveTypeController = new LeaveTypeController(leaveTypeService);
  const leavePolicyController = new LeavePolicyController(leavePolicyService);
  const leaveBalanceController = new LeaveBalanceController(leaveBalanceService);
  const leaveRequestController = new LeaveRequestController(leaveRequestService);
  const holidayController = new HolidayController(holidayService);
  const notificationController = new NotificationController(notificationService);
  const auditLogController = new AuditLogController(auditLogService);

  return {
    repositories: {
      userRepository,
      roleRepository,
      permissionRepository,
      refreshTokenRepository,
      departmentRepository,
      designationRepository,
      leaveTypeRepository,
      leavePolicyRepository,
      leaveBalanceRepository,
      leaveRequestRepository,
      holidayRepository,
      notificationRepository,
      auditLogRepository,
    },
    services: {
      authService,
      userService,
      departmentService,
      designationService,
      leaveTypeService,
      leavePolicyService,
      leaveBalanceService,
      leaveRequestService,
      holidayService,
      notificationService,
      auditLogService,
      emailService,
    },
    controllers: {
      authController,
      userController,
      departmentController,
      designationController,
      leaveTypeController,
      leavePolicyController,
      leaveBalanceController,
      leaveRequestController,
      holidayController,
      notificationController,
      auditLogController,
    },
  };
}

export type Container = ReturnType<typeof buildContainer>;
