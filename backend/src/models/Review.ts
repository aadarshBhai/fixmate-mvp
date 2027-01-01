import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReview extends Document {
  bookingId: Types.ObjectId;
  bookingCode: string;
  customerId: Types.ObjectId;
  customerName: string;
  technicianProfileId: Types.ObjectId;
  rating: number;
  comment: string;
  verifiedBooking: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    bookingCode: { type: String, required: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerName: { type: String, required: true, trim: true, maxlength: 100 },
    technicianProfileId: { type: Schema.Types.ObjectId, ref: 'TechnicianProfile', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
    verifiedBooking: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Review = mongoose.model<IReview>('Review', reviewSchema);
