import { Schema, model, type Document, type Types } from 'mongoose';

export interface PermissionDocument extends Document {
  _id: Types.ObjectId;
  key: string;
  resource: string;
  action: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

const permissionSchema = new Schema<PermissionDocument>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    resource: { type: String, required: true, trim: true },
    action: { type: String, required: true, trim: true },
    description: { type: String },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

permissionSchema.index({ key: 1 }, { unique: true });
permissionSchema.index({ resource: 1 });

export const PermissionModel = model<PermissionDocument>('Permission', permissionSchema);
