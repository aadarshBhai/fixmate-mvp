import mongoose, { Document, Schema, Types } from 'mongoose';
import { APPROVAL_STATUSES, ApprovalStatus } from '../constants/domain';

export interface ITechnicianServiceItem {
  name: string;
  category: string;
  indicativeMinPrice?: number;
  indicativeMaxPrice?: number;
  description?: string;
}

export interface ITechnicianProfile extends Document {
  userId: Types.ObjectId;
  ownerName: string;
  shopName: string;
  shopAddress: string;
  city: string;
  area: string;
  pincode?: string;
  landmark?: string;
  contactPhone: string;
  experienceYears: number;
  bio?: string;
  shopPhotos: string[];
  supportedBrands: string[];
  specialisations: string[];
  services: ITechnicianServiceItem[];
  workingHours: {
    days: string;
    openTime: string;
    closeTime: string;
    notes?: string;
  };
  warrantySummary?: string;
  identityVerificationNote?: string;
  businessRegistrationNumber?: string;
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  suspensionReason?: string;
  approvedAt?: Date;
  approvedBy?: Types.ObjectId;
  ratingAverage: number | null;
  reviewCount: number;
  completedRepairsCount: number;
  isAcceptingBookings: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const serviceItemSchema = new Schema<ITechnicianServiceItem>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 100 },
    indicativeMinPrice: { type: Number, min: 0 },
    indicativeMaxPrice: { type: Number, min: 0 },
    description: { type: String, trim: true, maxlength: 300 },
  },
  { _id: true }
);

const technicianProfileSchema = new Schema<ITechnicianProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    ownerName: { type: String, required: true, trim: true, maxlength: 100 },
    shopName: { type: String, required: true, trim: true, maxlength: 140 },
    shopAddress: { type: String, required: true, trim: true, maxlength: 320 },
    city: { type: String, required: true, trim: true, default: 'Bengaluru' },
    area: { type: String, required: true, trim: true, maxlength: 80 },
    pincode: { type: String, trim: true, maxlength: 10 },
    landmark: { type: String, trim: true, maxlength: 140 },
    contactPhone: { type: String, required: true, trim: true, maxlength: 20 },
    experienceYears: { type: Number, required: true, min: 0, max: 60 },
    bio: { type: String, trim: true, maxlength: 800 },
    shopPhotos: { type: [String], default: [] },
    supportedBrands: { type: [String], default: [] },
    specialisations: { type: [String], default: [] },
    services: { type: [serviceItemSchema], default: [] },
    workingHours: {
      days: { type: String, trim: true, default: 'Mon – Sat' },
      openTime: { type: String, trim: true, default: '10:00' },
      closeTime: { type: String, trim: true, default: '20:00' },
      notes: { type: String, trim: true, maxlength: 200 },
    },
    warrantySummary: { type: String, trim: true, maxlength: 400 },
    identityVerificationNote: { type: String, trim: true, maxlength: 300, select: false },
    businessRegistrationNumber: { type: String, trim: true, maxlength: 80, select: false },
    approvalStatus: {
      type: String,
      enum: APPROVAL_STATUSES,
      default: 'pending',
      index: true,
    },
    rejectionReason: { type: String, trim: true, maxlength: 400 },
    suspensionReason: { type: String, trim: true, maxlength: 400 },
    approvedAt: { type: Date },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    ratingAverage: { type: Number, default: null, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    completedRepairsCount: { type: Number, default: 0, min: 0 },
    isAcceptingBookings: { type: Boolean, default: true },
  },
  { timestamps: true }
);

technicianProfileSchema.index({ city: 1, area: 1, approvalStatus: 1 });
technicianProfileSchema.index({ supportedBrands: 1 });
technicianProfileSchema.index({ specialisations: 1 });

export const TechnicianProfile = mongoose.model<ITechnicianProfile>('TechnicianProfile', technicianProfileSchema);
