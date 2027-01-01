import mongoose, { Document, Schema, Types } from 'mongoose';
import { BOOKING_STATUSES, BookingStatus, PART_TYPES, PartType, UserRole, ROLES } from '../constants/domain';

export interface IStatusHistoryEntry {
  status: BookingStatus;
  note?: string;
  updatedByRole: UserRole;
  updatedById: Types.ObjectId;
  timestamp: Date;
}

export interface IQuotation {
  version: number;
  diagnosis: string;
  partsCost: number;
  labourCost: number;
  diagnosisFee: number;
  partType: PartType;
  finalAmount: number;
  estimatedCompletionDate: string;
  workmanshipWarranty: string;
  partsWarranty: string;
  notes?: string;
  submittedAt: Date;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  customerDecisionAt?: Date;
  customerDecisionNote?: string;
}

export interface IWarrantyRecord {
  issuedAt: Date;
  workmanshipWarranty: string;
  partsWarranty: string;
  validUntil?: string;
  terms?: string;
  serialOrNote?: string;
}

export interface IBooking extends Document {
  bookingId: string;
  customerId: Types.ObjectId;
  technicianProfileId: Types.ObjectId;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  area: string;
  laptopBrand: string;
  laptopModel: string;
  repairCategory: string;
  problemDescription: string;
  preferredDate: string;
  preferredTime: string;
  status: BookingStatus;
  statusHistory: IStatusHistoryEntry[];
  diagnosisNotes?: string;
  quotation?: IQuotation;
  quotationHistory: IQuotation[];
  warrantyRecord?: IWarrantyRecord;
  completedAt?: Date;
  cancelledReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const quotationSchema = new Schema<IQuotation>(
  {
    version: { type: Number, required: true, default: 1 },
    diagnosis: { type: String, required: true, trim: true, maxlength: 1000 },
    partsCost: { type: Number, required: true, min: 0 },
    labourCost: { type: Number, required: true, min: 0 },
    diagnosisFee: { type: Number, required: true, min: 0, default: 0 },
    partType: { type: String, enum: PART_TYPES, required: true },
    finalAmount: { type: Number, required: true, min: 0 },
    estimatedCompletionDate: { type: String, required: true, trim: true },
    workmanshipWarranty: { type: String, required: true, trim: true, maxlength: 200 },
    partsWarranty: { type: String, required: true, trim: true, maxlength: 200 },
    notes: { type: String, trim: true, maxlength: 500 },
    submittedAt: { type: Date, required: true, default: Date.now },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      required: true,
      default: 'pending',
    },
    customerDecisionAt: { type: Date },
    customerDecisionNote: { type: String, trim: true, maxlength: 400 },
  },
  { _id: false }
);

const statusHistorySchema = new Schema<IStatusHistoryEntry>(
  {
    status: { type: String, enum: BOOKING_STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 400 },
    updatedByRole: { type: String, enum: ROLES, required: true },
    updatedById: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    timestamp: { type: Date, required: true, default: Date.now },
  },
  { _id: false }
);

const warrantySchema = new Schema<IWarrantyRecord>(
  {
    issuedAt: { type: Date, required: true, default: Date.now },
    workmanshipWarranty: { type: String, required: true, trim: true, maxlength: 200 },
    partsWarranty: { type: String, required: true, trim: true, maxlength: 200 },
    validUntil: { type: String, trim: true, maxlength: 40 },
    terms: { type: String, trim: true, maxlength: 600 },
    serialOrNote: { type: String, trim: true, maxlength: 200 },
  },
  { _id: false }
);

const bookingSchema = new Schema<IBooking>(
  {
    bookingId: { type: String, required: true, unique: true, sparse: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    technicianProfileId: { type: Schema.Types.ObjectId, ref: 'TechnicianProfile', required: true, index: true },
    customerName: { type: String, required: true, trim: true, maxlength: 100 },
    customerEmail: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
    customerPhone: { type: String, required: true, trim: true, maxlength: 20 },
    city: { type: String, required: true, trim: true, default: 'Bengaluru' },
    area: { type: String, required: true, trim: true, maxlength: 80 },
    laptopBrand: { type: String, required: true, trim: true, maxlength: 60 },
    laptopModel: { type: String, required: true, trim: true, maxlength: 120 },
    repairCategory: { type: String, required: true, trim: true, maxlength: 100 },
    problemDescription: { type: String, required: true, trim: true, maxlength: 1500 },
    preferredDate: { type: String, required: true, trim: true },
    preferredTime: { type: String, required: true, trim: true },
    status: { type: String, enum: BOOKING_STATUSES, default: 'Request Submitted', index: true },
    statusHistory: { type: [statusHistorySchema], default: [] },
    diagnosisNotes: { type: String, trim: true, maxlength: 1500 },
    quotation: { type: quotationSchema },
    quotationHistory: { type: [quotationSchema], default: [] },
    warrantyRecord: { type: warrantySchema },
    completedAt: { type: Date },
    cancelledReason: { type: String, trim: true, maxlength: 400 },
  },
  { timestamps: true }
);

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
