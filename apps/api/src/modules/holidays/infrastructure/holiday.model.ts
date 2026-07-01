import { Schema, model, type Document, type Types } from 'mongoose';

export interface HolidayDocument extends Document {
  _id: Types.ObjectId;
  name: string;
  date: Date;
  isOptional: boolean;
  applicableDepartmentIds: Types.ObjectId[];
  description?: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const holidaySchema = new Schema<HolidayDocument>(
  {
    name: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    isOptional: { type: Boolean, default: false },
    applicableDepartmentIds: [{ type: Schema.Types.ObjectId, ref: 'Department' }],
    description: { type: String },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

holidaySchema.index({ date: 1 });

export const HolidayModel = model<HolidayDocument>('Holiday', holidaySchema);
