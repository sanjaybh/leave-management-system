/**
 * Centralized enumerations shared across the API and web applications.
 * Keeping these in one package prevents drift between backend validation
 * and frontend display logic.
 */

export enum RoleName {
  SUPER_ADMIN = 'SUPER_ADMIN',
  HR = 'HR',
  MANAGER = 'MANAGER',
  EMPLOYEE = 'EMPLOYEE',
}

/**
 * Fine-grained permissions used by the RBAC middleware.
 * Format: <resource>:<action>
 */
export enum Permission {
  // Users
  USER_CREATE = 'user:create',
  USER_READ = 'user:read',
  USER_UPDATE = 'user:update',
  USER_DELETE = 'user:delete',

  // Roles & Permissions
  ROLE_MANAGE = 'role:manage',
  PERMISSION_MANAGE = 'permission:manage',

  // Departments / Designations
  DEPARTMENT_MANAGE = 'department:manage',
  DESIGNATION_MANAGE = 'designation:manage',

  // Leave configuration
  LEAVE_TYPE_MANAGE = 'leave-type:manage',
  LEAVE_POLICY_MANAGE = 'leave-policy:manage',

  // Leave balances
  LEAVE_BALANCE_READ = 'leave-balance:read',
  LEAVE_BALANCE_ADJUST = 'leave-balance:adjust',

  // Leave requests
  LEAVE_REQUEST_CREATE = 'leave-request:create',
  LEAVE_REQUEST_READ_OWN = 'leave-request:read-own',
  LEAVE_REQUEST_READ_TEAM = 'leave-request:read-team',
  LEAVE_REQUEST_READ_ALL = 'leave-request:read-all',
  LEAVE_REQUEST_CANCEL_OWN = 'leave-request:cancel-own',
  LEAVE_REQUEST_APPROVE = 'leave-request:approve',
  LEAVE_REQUEST_REJECT = 'leave-request:reject',

  // Holidays
  HOLIDAY_MANAGE = 'holiday:manage',

  // Reports & audit
  REPORT_VIEW = 'report:view',
  AUDIT_LOG_VIEW = 'audit-log:view',

  // Settings
  SETTINGS_MANAGE = 'settings:manage',
}

export enum LeaveTypeCode {
  CASUAL = 'CASUAL',
  SICK = 'SICK',
  EARNED = 'EARNED',
  MATERNITY = 'MATERNITY',
  PATERNITY = 'PATERNITY',
  COMPENSATORY = 'COMPENSATORY',
  HALF_DAY = 'HALF_DAY',
  WORK_FROM_HOME = 'WORK_FROM_HOME',
  LOSS_OF_PAY = 'LOSS_OF_PAY',
}

export enum LeaveRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum LeaveDurationType {
  FULL_DAY = 'FULL_DAY',
  FIRST_HALF = 'FIRST_HALF',
  SECOND_HALF = 'SECOND_HALF',
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  SOFT_DELETE = 'SOFT_DELETE',
  RESTORE = 'RESTORE',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  CANCEL = 'CANCEL',
}

export enum NotificationType {
  LEAVE_REQUESTED = 'LEAVE_REQUESTED',
  LEAVE_APPROVED = 'LEAVE_APPROVED',
  LEAVE_REJECTED = 'LEAVE_REJECTED',
  LEAVE_CANCELLED = 'LEAVE_CANCELLED',
  PASSWORD_RESET = 'PASSWORD_RESET',
  ACCOUNT_VERIFIED = 'ACCOUNT_VERIFIED',
  GENERIC = 'GENERIC',
}
