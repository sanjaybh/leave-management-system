import { RoleModel } from '../modules/roles/infrastructure/role.model.js';
import { PermissionModel } from '../modules/permissions/infrastructure/permission.model.js';
import { UserModel } from '../modules/users/infrastructure/user.model.js';
import { LeaveTypeModel } from '../modules/leave-types/infrastructure/leave-type.model.js';
import { LeavePolicyModel } from '../modules/leave-policies/infrastructure/leave-policy.model.js';
import { PasswordService } from '../modules/auth/application/password.service.js';
import { Permission, RoleName, LeaveTypeCode } from '@lms/types';

const passwordService = new PasswordService();

/** Minimal, deterministic fixture builder shared across integration tests. */
export async function seedRolesAndPermissions(): Promise<Record<string, string>> {
  const permissionDocs = await PermissionModel.insertMany(
    Object.values(Permission).map((key) => {
      const [resource, action] = key.split(':');
      return { key, resource, action };
    }),
  );
  const idByKey = new Map(permissionDocs.map((p) => [p.key, p._id]));

  const employeeRole = await RoleModel.create({
    name: RoleName.EMPLOYEE,
    permissionIds: [
      idByKey.get(Permission.LEAVE_REQUEST_CREATE),
      idByKey.get(Permission.LEAVE_REQUEST_READ_OWN),
      idByKey.get(Permission.LEAVE_REQUEST_CANCEL_OWN),
    ],
    isSystemRole: true,
  });

  const managerRole = await RoleModel.create({
    name: RoleName.MANAGER,
    permissionIds: [
      idByKey.get(Permission.LEAVE_REQUEST_READ_TEAM),
      idByKey.get(Permission.LEAVE_REQUEST_APPROVE),
      idByKey.get(Permission.LEAVE_REQUEST_REJECT),
      idByKey.get(Permission.LEAVE_BALANCE_READ),
    ],
    isSystemRole: true,
  });

  return { employeeRoleId: String(employeeRole._id), managerRoleId: String(managerRole._id) };
}

export async function createTestUser(params: {
  email: string;
  roleId: string;
  reportingManagerId?: string;
  password?: string;
}): Promise<{ id: string; passwordPlain: string }> {
  const passwordPlain = params.password ?? 'Passw0rd!23';
  const passwordHash = await passwordService.hash(passwordPlain);
  const user = await UserModel.create({
    employeeCode: `EMP${Math.floor(Math.random() * 100000)}`,
    firstName: 'Test',
    lastName: 'User',
    email: params.email,
    passwordHash,
    dateOfJoining: new Date('2024-01-01'),
    roleId: params.roleId,
    reportingManagerId: params.reportingManagerId ?? null,
    isActive: true,
    isEmailVerified: true,
  });
  return { id: String(user._id), passwordPlain };
}

export async function seedCasualLeaveTypeWithPolicy(roleId: string): Promise<{
  leaveTypeId: string;
  policyId: string;
}> {
  const leaveType = await LeaveTypeModel.create({
    code: LeaveTypeCode.CASUAL,
    name: 'Casual Leave',
    isPaid: true,
    requiresApproval: true,
  });

  const policy = await LeavePolicyModel.create({
    name: 'Default Casual Policy',
    leaveTypeId: leaveType._id,
    applicableRoleIds: [roleId],
    applicableDepartmentIds: [],
    annualQuota: 12,
    accrualRule: {
      frequency: 'YEARLY',
      daysPerCycle: 12,
      carryForwardEnabled: false,
      encashmentEnabled: false,
    },
    noticePeriodDays: 0,
    effectiveFrom: new Date('2020-01-01'),
  });

  return { leaveTypeId: String(leaveType._id), policyId: String(policy._id) };
}
