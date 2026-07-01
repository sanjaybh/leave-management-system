import type { Request, Response } from 'express';
import { sendSuccess, asyncHandler } from '@lms/shared';
import { ForbiddenError } from '@lms/shared';
import { Permission } from '@lms/types';
import type { LeaveBalanceService } from '../application/leave-balance.service.js';

export class LeaveBalanceController {
  constructor(private readonly leaveBalanceService: LeaveBalanceService) {}

  /** Employees may view only their own balances unless they hold leave-balance:read. */
  listMine = asyncHandler(async (req: Request, res: Response) => {
    const year = Number(req.query.year) || new Date().getFullYear();
    const balances = await this.leaveBalanceService.listForUser(req.user!.userId, year);
    sendSuccess(res, 200, 'Leave balances fetched successfully', balances);
  });

  listForUser = asyncHandler(async (req: Request, res: Response) => {
    const targetUserId = req.params.userId as string;
    const isSelf = targetUserId === req.user!.userId;
    if (!isSelf && !req.user!.permissions.includes(Permission.LEAVE_BALANCE_READ)) {
      throw new ForbiddenError('You cannot view another user\u2019s leave balances');
    }
    const year = Number(req.query.year) || new Date().getFullYear();
    const balances = await this.leaveBalanceService.listForUser(targetUserId, year);
    sendSuccess(res, 200, 'Leave balances fetched successfully', balances);
  });

  adjust = asyncHandler(async (req: Request, res: Response) => {
    const balance = await this.leaveBalanceService.adjust(
      req.params.balanceId as string,
      Number(req.body.deltaDays),
    );
    sendSuccess(res, 200, 'Leave balance adjusted successfully', balance);
  });
}
