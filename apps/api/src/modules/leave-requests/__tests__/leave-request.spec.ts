import { createLogger } from '@lms/shared';
import { LeaveRequestStatus, LeaveDurationType } from '@lms/types';
import { buildContainer } from '../../../container/index.js';
import { clearDatabase } from '../../../__tests__/setup.js';
import {
  seedRolesAndPermissions,
  createTestUser,
  seedCasualLeaveTypeWithPolicy,
} from '../../../__tests__/test-helpers.js';
import { UserModel } from '../../users/infrastructure/user.model.js';

const logger = createLogger('error', 'test');
const container = buildContainer(logger);
const leaveRequestService = container.services.leaveRequestService;
const leaveBalanceService = container.services.leaveBalanceService;

function futureDate(daysFromNow: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(0, 0, 0, 0);
  return d;
}

describe('Leave request approval workflow', () => {
  let employeeId: string;
  let managerId: string;
  let leaveTypeId: string;

  beforeEach(async () => {
    await clearDatabase();
    const { employeeRoleId, managerRoleId } = await seedRolesAndPermissions();
    const manager = await createTestUser({ email: 'manager@example.com', roleId: managerRoleId });
    managerId = manager.id;
    const employee = await createTestUser({
      email: 'employee@example.com',
      roleId: employeeRoleId,
      reportingManagerId: managerId,
    });
    employeeId = employee.id;

    const seeded = await seedCasualLeaveTypeWithPolicy(employeeRoleId);
    leaveTypeId = seeded.leaveTypeId;
  });

  it('creates a PENDING request routed to the reporting manager and reserves no balance yet', async () => {
    const start = futureDate(10);
    const end = futureDate(12); // 3 calendar days; may include a weekend depending on "today"

    const leaveRequest = await leaveRequestService.applyLeave(
      employeeId,
      {
        leaveTypeId,
        startDate: start,
        endDate: end,
        durationType: LeaveDurationType.FULL_DAY,
        reason: 'Family function',
      },
      {},
    );

    expect(leaveRequest.status).toBe(LeaveRequestStatus.PENDING);
    expect(leaveRequest.approvalChain).toHaveLength(1);
    expect(String(leaveRequest.approvalChain[0]?.approverId)).toBe(managerId);
    expect(leaveRequest.balanceDeducted).toBe(false);

    const balances = await leaveBalanceService.listForUser(employeeId, start.getFullYear());
    expect(balances[0]?.available).toBe(12); // not yet deducted while pending
  });

  it('deducts the leave balance only after the manager approves', async () => {
    const start = futureDate(10);
    const end = futureDate(10); // single day, guaranteed not a holiday in this fixture

    const leaveRequest = await leaveRequestService.applyLeave(
      employeeId,
      {
        leaveTypeId,
        startDate: start,
        endDate: end,
        durationType: LeaveDurationType.FULL_DAY,
        reason: 'Personal errand',
      },
      {},
    );

    const approved = await leaveRequestService.approve(
      String(leaveRequest._id),
      managerId,
      'Approved, enjoy!',
      {},
    );

    expect(approved.status).toBe(LeaveRequestStatus.APPROVED);
    expect(approved.balanceDeducted).toBe(true);

    const balances = await leaveBalanceService.listForUser(employeeId, start.getFullYear());
    // Quota is 12; exactly one working day should have been deducted (unless the
    // fixture date lands on a weekend, in which case totalDays would be 0 and
    // applyLeave would have thrown — so reaching this point guarantees a workday).
    expect(balances[0]?.used).toBeGreaterThan(0);
    expect(balances[0]?.available).toBe(12 - (balances[0]?.used ?? 0));
  });

  it('rejects a request and leaves the balance untouched', async () => {
    const start = futureDate(20);
    const end = futureDate(20);

    const leaveRequest = await leaveRequestService.applyLeave(
      employeeId,
      {
        leaveTypeId,
        startDate: start,
        endDate: end,
        durationType: LeaveDurationType.FULL_DAY,
        reason: 'Trip',
      },
      {},
    );

    const rejected = await leaveRequestService.reject(
      String(leaveRequest._id),
      managerId,
      'Insufficient coverage that week',
      {},
    );

    expect(rejected.status).toBe(LeaveRequestStatus.REJECTED);
    const balances = await leaveBalanceService.listForUser(employeeId, start.getFullYear());
    expect(balances[0]?.used).toBe(0);
  });

  it('prevents anyone other than the assigned approver from approving', async () => {
    const start = futureDate(15);
    const leaveRequest = await leaveRequestService.applyLeave(
      employeeId,
      {
        leaveTypeId,
        startDate: start,
        endDate: start,
        durationType: LeaveDurationType.FULL_DAY,
        reason: 'Trip',
      },
      {},
    );

    const impostor = await UserModel.create({
      employeeCode: 'IMP001',
      firstName: 'Not',
      lastName: 'TheManager',
      email: 'impostor@example.com',
      passwordHash: 'irrelevant-hash',
      dateOfJoining: new Date(),
      roleId: leaveRequest.leaveTypeId, // arbitrary valid ObjectId, role enforcement isn't under test here
      isActive: true,
    });

    await expect(
      leaveRequestService.approve(String(leaveRequest._id), String(impostor._id), undefined, {}),
    ).rejects.toThrow();
  });

  it('restores the balance when an approved future leave is cancelled', async () => {
    const start = futureDate(10);
    const leaveRequest = await leaveRequestService.applyLeave(
      employeeId,
      {
        leaveTypeId,
        startDate: start,
        endDate: start,
        durationType: LeaveDurationType.FULL_DAY,
        reason: 'Trip',
      },
      {},
    );
    await leaveRequestService.approve(String(leaveRequest._id), managerId, undefined, {});

    const beforeCancel = await leaveBalanceService.listForUser(employeeId, start.getFullYear());
    const usedBeforeCancel = beforeCancel[0]?.used ?? 0;
    expect(usedBeforeCancel).toBeGreaterThan(0);

    const cancelled = await leaveRequestService.cancel(
      String(leaveRequest._id),
      employeeId,
      'Plans changed',
      {},
    );

    expect(cancelled.status).toBe(LeaveRequestStatus.CANCELLED);
    const afterCancel = await leaveBalanceService.listForUser(employeeId, start.getFullYear());
    expect(afterCancel[0]?.used).toBe(0);
    expect(afterCancel[0]?.available).toBe(12);
  });

  it('rejects a leave application that exceeds the available balance', async () => {
    const start = futureDate(30);
    const end = futureDate(30 + 40); // far exceeds the 12-day annual quota even with weekends excluded

    await expect(
      leaveRequestService.applyLeave(
        employeeId,
        {
          leaveTypeId,
          startDate: start,
          endDate: end,
          durationType: LeaveDurationType.FULL_DAY,
          reason: 'Long trip',
        },
        {},
      ),
    ).rejects.toThrow(/Insufficient leave balance/);
  });
});
