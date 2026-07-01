import { Types } from 'mongoose';
import { RefreshTokenModel, type RefreshTokenDocument } from './refresh-token.model.js';

export class RefreshTokenRepository {
  async create(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    userAgent?: string;
    ipAddress?: string;
  }): Promise<RefreshTokenDocument> {
    return RefreshTokenModel.create({ ...data, userId: new Types.ObjectId(data.userId) });
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshTokenDocument | null> {
    return RefreshTokenModel.findOne({ tokenHash }).exec();
  }

  async revoke(tokenHash: string, replacedByTokenHash?: string): Promise<void> {
    await RefreshTokenModel.updateOne(
      { tokenHash },
      { revokedAt: new Date(), replacedByTokenHash: replacedByTokenHash ?? null },
    ).exec();
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await RefreshTokenModel.updateMany(
      { userId: new Types.ObjectId(userId), revokedAt: null },
      { revokedAt: new Date() },
    ).exec();
  }
}
