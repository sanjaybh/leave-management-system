import { Schema, model, type Document, type Types } from 'mongoose';

export interface DesignationDocument extends Document {
  _id: Types.ObjectId;
  title: string;
  level?: number;
  departmentId?: Types.ObjectId;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const designationSchema = new Schema<DesignationDocument>(
  {
    title: { type: String, required: true, trim: true },
    level: { type: Number, min: 1, max: 20 },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

designationSchema.index({ title: 1, departmentId: 1 }, { unique: true });

export const DesignationModel = model<DesignationDocument>('Designation', designationSchema);
