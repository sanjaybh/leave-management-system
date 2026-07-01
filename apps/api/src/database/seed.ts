import 'dotenv/config';
import { env } from '@lms/config';
import { createLogger } from '@lms/shared';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { RoleModel } from '../modules/roles/infrastructure/role.model.js';
import { PermissionModel } from '../modules/permissions/infrastructure/permission.model.js';
import { UserModel } from '../modules/users/infrastructure/user.model.js';
import { LeaveTypeModel } from '../modules/leave-types/infrastructure/leave-type.model.js';
import { PasswordService } from '../modules/auth/application/password.service.js';
import { Permission, RoleName, LeaveTypeCode } from '@lms/types';

const logger = createLogger(env.LOG_LEVEL, env.NODE_ENV);
const passwordService = new PasswordService();

/**
 * Idempotent seed script: safe to re-run. Provisions the four system
 * roles with their default permission grants, the nine leave types
 * defined in the product spec, and a single Super Admin account so the
 * system is immediately usable after a fresh deploy.
 *
 * Run with: pnpm --filter @lms/api seed
 */
async function seed(): Promise<void> {
  await connectDatabase(logger);

  // --- Permissions -------------------------------------------------------
  const allPermissionKeys = Object.values(Permission);
  await PermissionModel.bulkWrite(
    allPermissionKeys.map((key) => {
      const [resource, action] = key.split(':');
      return {
        updateOne: {
          filter: { key },
          update: { $set: { key, resource, action } },
          upsert: true,
        },
      };
    }),
  );
  const permissionDocs = await PermissionModel.find({ key: { $in: allPermissionKeys } }).exec();
  const permissionIdByKey = new Map(permissionDocs.map((p) => [p.key, p._id]));
  logger.info(`Seeded ${permissionDocs.length} permissions`);

  // --- Roles ---------------------------------------------------------------
  const roleDefinitions: Record<RoleName, Permission[]> = {
    [RoleName.SUPER_ADMIN]: allPermissionKeys,
    [RoleName.HR]: [
      Permission.USER_CREATE,
      Permission.USER_READ,
      Permission.USER_UPDATE,
      Permission.DEPARTMENT_MANAGE,
      Permission.DESIGNATION_MANAGE,
      Permission.LEAVE_TYPE_MANAGE,
      Permission.LEAVE_POLICY_MANAGE,
      Permission.LEAVE_BALANCE_READ,
      Permission.LEAVE_BALANCE_ADJUST,
      Permission.LEAVE_REQUEST_READ_ALL,
      Permission.HOLIDAY_MANAGE,
      Permission.REPORT_VIEW,
      Permission.AUDIT_LOG_VIEW,
    ],
    [RoleName.MANAGER]: [
      Permission.USER_READ,
      Permission.LEAVE_REQUEST_CREATE,
      Permission.LEAVE_REQUEST_READ_OWN,
      Permission.LEAVE_REQUEST_READ_TEAM,
      Permission.LEAVE_REQUEST_CANCEL_OWN,
      Permission.LEAVE_REQUEST_APPROVE,
      Permission.LEAVE_REQUEST_REJECT,
      Permission.LEAVE_BALANCE_READ,
      Permission.REPORT_VIEW,
    ],
    [RoleName.EMPLOYEE]: [
      Permission.LEAVE_REQUEST_CREATE,
      Permission.LEAVE_REQUEST_READ_OWN,
      Permission.LEAVE_REQUEST_CANCEL_OWN,
    ],
  };

  const roleIdByName = new Map<string, string>();
  for (const [name, permissions] of Object.entries(roleDefinitions)) {
    const permissionIds = permissions
      .map((key) => permissionIdByKey.get(key))
      .filter((id): id is NonNullable<typeof id> => Boolean(id));

    const role = await RoleModel.findOneAndUpdate(
      { name },
      { name, permissionIds, isSystemRole: true },
      { upsert: true, new: true },
    ).exec();
    roleIdByName.set(name, String(role._id));
  }
  logger.info(`Seeded ${roleIdByName.size} system roles`);

  // --- Leave Types ---------------------------------------------------------
  const leaveTypeDefinitions = [
    { code: LeaveTypeCode.CASUAL, name: 'Casual Leave', isPaid: true, maxConsecutiveDays: 3 },
    { code: LeaveTypeCode.SICK, name: 'Sick Leave', isPaid: true },
    { code: LeaveTypeCode.EARNED, name: 'Earned Leave', isPaid: true },
    { code: LeaveTypeCode.MATERNITY, name: 'Maternity Leave', isPaid: true, maxConsecutiveDays: 182 },
    { code: LeaveTypeCode.PATERNITY, name: 'Paternity Leave', isPaid: true, maxConsecutiveDays: 15 },
    { code: LeaveTypeCode.COMPENSATORY, name: 'Compensatory Leave', isPaid: true },
    {
      code: LeaveTypeCode.HALF_DAY,
      name: 'Half Day',
      isPaid: true,
      requiresApproval: true,
    },
    {
      code: LeaveTypeCode.WORK_FROM_HOME,
      name: 'Work From Home',
      isPaid: true,
      requiresDocumentProof: false,
    },
    { code: LeaveTypeCode.LOSS_OF_PAY, name: 'Loss Of Pay', isPaid: false },
  ];

  for (const def of leaveTypeDefinitions) {
    await LeaveTypeModel.findOneAndUpdate(
      { code: def.code },
      { ...def, requiresApproval: def.requiresApproval ?? true },
      { upsert: true, new: true },
    ).exec();
  }
  logger.info(`Seeded ${leaveTypeDefinitions.length} leave types`);

  // --- Super Admin account ---------------------------------------------
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@leavesystem.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'ChangeMe123!';

  const existingAdmin = await UserModel.findOne({ email: adminEmail }).exec();
  if (!existingAdmin) {
    const passwordHash = await passwordService.hash(adminPassword);
    await UserModel.create({
      employeeCode: 'ADMIN001',
      firstName: 'System',
      lastName: 'Administrator',
      email: adminEmail,
      passwordHash,
      dateOfJoining: new Date(),
      roleId: roleIdByName.get(RoleName.SUPER_ADMIN),
      isActive: true,
      isEmailVerified: true,
    });
    logger.info(`Created Super Admin account: ${adminEmail} / ${adminPassword}`);
    logger.warn('Change the Super Admin password immediately after first login.');
  } else {
    logger.info('Super Admin account already exists — skipping creation');
  }

  await disconnectDatabase();
  logger.info('Seed completed successfully');
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Seed failed:', err);
  process.exit(1);
});
