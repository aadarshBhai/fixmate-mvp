import mongoose, { Document, Schema, Types } from 'mongoose';
import { EMI_STATUSES, EmiStatus } from '../constants/domain';

export interface IEmiEnquiry extends Document {
  customerId?: Types.ObjectId;
  bookingId?: Types.ObjectId;
  bookingCode?: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  estimatedRepairAmount?: number;
  laptopInfo?: string;
  notes?: string;
  status: EmiStatus;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const emiEnquirySchema = new Schema<IEmiEnquiry>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User' },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
    bookingCode: { type: String, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    city: { type: String, required: true, trim: true, default: 'Bengaluru' },
    estimatedRepairAmount: { type: Number, min: 0 },
    laptopInfo: { type: String, trim: true, maxlength: 200 },
    notes: { type: String, trim: true, maxlength: 800 },
    status: { type: String, enum: EMI_STATUSES, default: 'new', index: true },
    adminNotes: { type: String, trim: true, maxlength: 800 },
  },
  { timestamps: true }
);

export const EmiEnquiry = mongoose.model<IEmiEnquiry>('EmiEnquiry', emiEnquirySchema);
