import mongoose, { Document, Schema, Types } from 'mongoose';
import { COMPLAINT_STATUSES, ComplaintStatus } from '../constants/domain';

export interface IComplaint extends Document {
  bookingId: Types.ObjectId;
  bookingCode: string;
  customerId: Types.ObjectId;
  technicianProfileId: Types.ObjectId;
  type: 'complaint' | 'warranty_claim';
  subject: string;
  description: string;
  status: ComplaintStatus;
  adminResolution?: string;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const complaintSchema = new Schema<IComplaint>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    bookingCode: { type: String, required: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    technicianProfileId: { type: Schema.Types.ObjectId, ref: 'TechnicianProfile', required: true, index: true },
    type: { type: String, enum: ['complaint', 'warranty_claim'], required: true, default: 'complaint' },
    subject: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    status: { type: String, enum: COMPLAINT_STATUSES, default: 'open', index: true },
    adminResolution: { type: String, trim: true, maxlength: 1000 },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

export const Complaint = mongoose.model<IComplaint>('Complaint', complaintSchema);
