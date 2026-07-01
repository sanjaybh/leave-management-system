import { Schema, model, type Document, type Types } from 'mongoose';

export interface RoleDocument extends Document {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  permissionIds: Types.ObjectId[];
  isSystemRole: boolean;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

const roleSchema = new Schema<RoleDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true, uppercase: true },
    description: { type: String },
    permissionIds: [{ type: Schema.Types.ObjectId, ref: 'Permission' }],
    isSystemRole: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

roleSchema.index({ name: 1 }, { unique: true });

export const RoleModel = model<RoleDocument>('Role', roleSchema);
