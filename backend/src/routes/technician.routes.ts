import { Router, Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { authenticate, requireRole } from '../middleware/auth';
import { TechnicianProfile } from '../models/TechnicianProfile';
import { Booking } from '../models/Booking';
import { Review } from '../models/Review';
import { uploadShopPhotos } from '../middleware/upload';
import { quotationSchema, technicianServiceSchema } from '../utils/validation';
import { BOOKING_STATUSES, BookingStatus } from '../constants/domain';
import { AppError } from '../middleware/errorHandler';
import { env } from '../config/env';
import { z } from 'zod';

const router = Router();
router.use(authenticate, requireRole('technician'));

async function getMyProfile(userId: string) {
  const profile = await TechnicianProfile.findOne({ userId }).select(
    '+identityVerificationNote +businessRegistrationNumber'
  );
  if (!profile) {
    throw new AppError('Technician profile not found.', 404);
  }
  return profile;
}

const profileUpdateSchema = z.object({
  ownerName: z.string().trim().min(2).max(100).optional(),
  shopName: z.string().trim().min(2).max(140).optional(),
  shopAddress: z.string().trim().min(8).max(320).optional(),
  area: z.string().trim().min(2).max(80).optional(),
  pincode: z.string().trim().max(10).optional(),
  landmark: z.string().trim().max(140).optional(),
  contactPhone: z.string().trim().min(8).max(20).optional(),
  experienceYears: z.coerce.number().min(0).max(60).optional(),
  bio: z.string().trim().max(800).optional(),
  supportedBrands: z.array(z.string().trim().min(1)).min(1).optional(),
  specialisations: z.array(z.string().trim().min(1)).min(1).optional(),
  services: z.array(technicianServiceSchema).optional(),
  workingHours: z
    .object({
      days: z.string().trim().min(2).max(60),
      openTime: z.string().trim().min(2).max(20),
      closeTime: z.string().trim().min(2).max(20),
      notes: z.string().trim().max(200).optional().default(''),
    })
    .optional(),
  warrantySummary: z.string().trim().max(400).optional(),
  isAcceptingBookings: z.boolean().optional(),
  identityVerificationNote: z.string().trim().max(300).optional(),
  businessRegistrationNumber: z.string().trim().max(80).optional(),
});

router.get('/profile', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    // Zod explicitly picks only allowed editable fields — approvalStatus/rating/reviews can NEVER be tampered with.
    const updates = profileUpdateSchema.parse(req.body);
    Object.assign(profile, updates);
    await profile.save();
    res.json({ profile, message: 'Shop profile updated.' });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/profile/photos',
  uploadShopPhotos.array('photos', 6),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await getMyProfile(req.user!.id);
      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        throw new AppError('Please select at least one image to upload.', 400);
      }

      const remainingSlots = Math.max(0, 6 - profile.shopPhotos.length);
      if (remainingSlots === 0) {
        files.forEach((f) => fs.unlink(f.path, () => {}));
        throw new AppError('You can upload a maximum of 6 shop photos.', 400);
      }

      const accepted = files.slice(0, remainingSlots);
      const rejected = files.slice(remainingSlots);
      rejected.forEach((f) => fs.unlink(f.path, () => {}));

      const urls = accepted.map((f) => `/uploads/${f.filename}`);
      profile.shopPhotos.push(...urls);
      await profile.save();

      res.status(201).json({ profile, uploaded: urls, message: `${urls.length} photo(s) uploaded.` });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/profile/photos', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    const photoUrl = typeof req.body?.photoUrl === 'string' ? req.body.photoUrl : '';
    if (!photoUrl || !profile.shopPhotos.includes(photoUrl)) {
      throw new AppError('Photo not found on your profile.', 404);
    }

    profile.shopPhotos = profile.shopPhotos.filter((p) => p !== photoUrl);
    await profile.save();

    if (photoUrl.startsWith('/uploads/')) {
      const fileName = path.basename(photoUrl);
      const fullPath = path.join(env.uploadDir, fileName);
      if (fs.existsSync(fullPath)) {
        fs.unlink(fullPath, () => {});
      }
    }

    res.json({ profile, message: 'Photo removed.' });
  } catch (err) {
    next(err);
  }
});

router.get('/summary', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    const [newRequests, activeBookings, awaitingApproval, completedRepairs] = await Promise.all([
      Booking.countDocuments({ technicianProfileId: profile._id, status: 'Request Submitted' }),
      Booking.countDocuments({
        technicianProfileId: profile._id,
        status: { $nin: ['Completed', 'Cancelled'] },
      }),
      Booking.countDocuments({ technicianProfileId: profile._id, status: 'Customer Approval Pending' }),
      Booking.countDocuments({ technicianProfileId: profile._id, status: 'Completed' }),
    ]);

    res.json({
      approvalStatus: profile.approvalStatus,
      newRequests,
      activeBookings,
      awaitingApproval,
      completedRepairs,
      ratingAverage: profile.ratingAverage,
      reviewCount: profile.reviewCount,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/bookings', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    const { status } = req.query;
    const filter: Record<string, unknown> = { technicianProfileId: profile._id };
    if (typeof status === 'string' && status && status !== 'All') {
      filter.status = status;
    }

    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

router.get('/bookings/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    const booking = await Booking.findOne({ _id: req.params.id, technicianProfileId: profile._id });
    if (!booking) throw new AppError('Booking not found.', 404);
    const review = await Review.findOne({ bookingId: booking._id });
    res.json({ booking, review });
  } catch (err) {
    next(err);
  }
});

router.post('/bookings/:id/accept', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    const booking = await Booking.findOne({ _id: req.params.id, technicianProfileId: profile._id });
    if (!booking) throw new AppError('Booking not found.', 404);
    if (booking.status !== 'Request Submitted') {
      throw new AppError('Only newly submitted requests can be accepted.', 400);
    }

    const confirmNow = Boolean(req.body?.confirmAppointment);
    const nextStatus: BookingStatus = confirmNow ? 'Appointment Confirmed' : 'Accepted';
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 400) : '';

    booking.status = nextStatus;
    booking.statusHistory.push({
      status: nextStatus,
      note: note || `Request accepted by ${profile.shopName}.`,
      updatedByRole: 'technician',
      updatedById: new mongoose.Types.ObjectId(req.user!.id),
      timestamp: new Date(),
    });
    await booking.save();

    res.json({ booking, message: `Booking marked as ${nextStatus}.` });
  } catch (err) {
    next(err);
  }
});

router.post('/bookings/:id/reject', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    const booking = await Booking.findOne({ _id: req.params.id, technicianProfileId: profile._id });
    if (!booking) throw new AppError('Booking not found.', 404);
    if (!['Request Submitted', 'Accepted', 'Appointment Confirmed'].includes(booking.status)) {
      throw new AppError('Booking cannot be rejected at this stage.', 400);
    }

    const reason =
      typeof req.body?.reason === 'string' && req.body.reason.trim()
        ? req.body.reason.trim().slice(0, 400)
        : 'Declined by technician';

    booking.status = 'Cancelled';
    booking.cancelledReason = reason;
    booking.statusHistory.push({
      status: 'Cancelled',
      note: `Technician declined request: ${reason}`,
      updatedByRole: 'technician',
      updatedById: new mongoose.Types.ObjectId(req.user!.id),
      timestamp: new Date(),
    });
    await booking.save();

    res.json({ booking, message: 'Booking request declined.' });
  } catch (err) {
    next(err);
  }
});

router.put('/bookings/:id/diagnosis', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    const booking = await Booking.findOne({ _id: req.params.id, technicianProfileId: profile._id });
    if (!booking) throw new AppError('Booking not found.', 404);

    const diagnosisNotes = typeof req.body?.diagnosisNotes === 'string' ? req.body.diagnosisNotes.trim() : '';
    if (diagnosisNotes.length < 5) {
      throw new AppError('Please enter diagnosis notes (at least 5 characters).', 400);
    }

    booking.diagnosisNotes = diagnosisNotes.slice(0, 1500);
    if (['Accepted', 'Appointment Confirmed'].includes(booking.status)) {
      booking.status = 'Diagnosis in Progress';
      booking.statusHistory.push({
        status: 'Diagnosis in Progress',
        note: 'Diagnosis notes updated.',
        updatedByRole: 'technician',
        updatedById: new mongoose.Types.ObjectId(req.user!.id),
        timestamp: new Date(),
      });
    }
    await booking.save();
    res.json({ booking, message: 'Diagnosis saved.' });
  } catch (err) {
    next(err);
  }
});

// Submitting or updating a quotation ALWAYS requires fresh customer approval before repair work starts/continues.
router.post('/bookings/:id/quotation', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = quotationSchema.parse(req.body);
    const profile = await getMyProfile(req.user!.id);
    const booking = await Booking.findOne({ _id: req.params.id, technicianProfileId: profile._id });
    if (!booking) throw new AppError('Booking not found.', 404);
    if (['Completed', 'Cancelled'].includes(booking.status)) {
      throw new AppError('Cannot submit a quotation for a completed or cancelled booking.', 400);
    }

    const finalAmount = Math.round((data.partsCost + data.labourCost + data.diagnosisFee) * 100) / 100;
    const prevVersion = booking.quotation?.version || 0;
    if (booking.quotation) {
      booking.quotationHistory.push(booking.quotation);
    }

    const nextVersion = prevVersion + 1;
    const now = new Date();
    booking.diagnosisNotes = booking.diagnosisNotes || data.diagnosis;
    booking.quotation = {
      version: nextVersion,
      diagnosis: data.diagnosis,
      partsCost: data.partsCost,
      labourCost: data.labourCost,
      diagnosisFee: data.diagnosisFee,
      partType: data.partType,
      finalAmount,
      estimatedCompletionDate: data.estimatedCompletionDate,
      workmanshipWarranty: data.workmanshipWarranty,
      partsWarranty: data.partsWarranty,
      notes: data.notes,
      submittedAt: now,
      approvalStatus: 'pending',
    };

    booking.status = 'Customer Approval Pending';
    booking.statusHistory.push({
      status: 'Quotation Submitted',
      note: `Quotation v${nextVersion} submitted (INR ${finalAmount}).`,
      updatedByRole: 'technician',
      updatedById: new mongoose.Types.ObjectId(req.user!.id),
      timestamp: now,
    });
    booking.statusHistory.push({
      status: 'Customer Approval Pending',
      note:
        nextVersion > 1
          ? `Quotation revised to v${nextVersion}. Renewed customer approval is required before repair proceeds.`
          : 'Awaiting customer approval before repair work begins.',
      updatedByRole: 'technician',
      updatedById: new mongoose.Types.ObjectId(req.user!.id),
      timestamp: now,
    });

    await booking.save();
    res.status(201).json({
      booking,
      message:
        nextVersion > 1
          ? `Updated quotation v${nextVersion} submitted. Renewed customer approval is required.`
          : `Quotation v${nextVersion} submitted. Waiting for customer approval.`,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/bookings/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    const booking = await Booking.findOne({ _id: req.params.id, technicianProfileId: profile._id });
    if (!booking) throw new AppError('Booking not found.', 404);

    const status = req.body?.status as BookingStatus;
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 400) : '';

    if (!BOOKING_STATUSES.includes(status)) {
      throw new AppError('Invalid booking status.', 400);
    }

    // Strict business rule: mandatory customer approval before repair work starts/completes
    if (['Repair in Progress', 'Ready for Collection', 'Completed'].includes(status)) {
      if (!booking.quotation || booking.quotation.approvalStatus !== 'approved') {
        throw new AppError(
          'Customer approval on the latest quotation is mandatory before moving to repair or completion.',
          400
        );
      }
    }

    const wasCompleted = booking.status === 'Completed';
    booking.status = status;
    if (status === 'Completed' && !wasCompleted) {
      booking.completedAt = new Date();
      // Auto-populate warranty record from approved quotation if not explicitly set
      if (!booking.warrantyRecord && booking.quotation) {
        booking.warrantyRecord = {
          issuedAt: new Date(),
          workmanshipWarranty: booking.quotation.workmanshipWarranty,
          partsWarranty: booking.quotation.partsWarranty,
          terms: `Warranty provided directly by ${profile.shopName} as stated in approved quotation v${booking.quotation.version}.`,
        };
      }
      await TechnicianProfile.findByIdAndUpdate(profile._id, { $inc: { completedRepairsCount: 1 } });
    }

    booking.statusHistory.push({
      status,
      note: note || `Status updated to ${status}.`,
      updatedByRole: 'technician',
      updatedById: new mongoose.Types.ObjectId(req.user!.id),
      timestamp: new Date(),
    });
    await booking.save();

    res.json({ booking, message: `Booking status updated to ${status}.` });
  } catch (err) {
    next(err);
  }
});

router.put('/bookings/:id/warranty', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    const booking = await Booking.findOne({ _id: req.params.id, technicianProfileId: profile._id });
    if (!booking) throw new AppError('Booking not found.', 404);

    const warrantySchema = z.object({
      workmanshipWarranty: z.string().trim().min(2).max(200),
      partsWarranty: z.string().trim().min(2).max(200),
      validUntil: z.string().trim().max(40).optional().default(''),
      terms: z.string().trim().max(600).optional().default(''),
      serialOrNote: z.string().trim().max(200).optional().default(''),
    });
    const data = warrantySchema.parse(req.body);

    booking.warrantyRecord = {
      issuedAt: new Date(),
      ...data,
    };
    await booking.save();

    res.json({ booking, message: 'Warranty details saved.' });
  } catch (err) {
    next(err);
  }
});

router.get('/reviews', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getMyProfile(req.user!.id);
    const reviews = await Review.find({ technicianProfileId: profile._id }).sort({ createdAt: -1 });
    res.json({ reviews, ratingAverage: profile.ratingAverage, reviewCount: profile.reviewCount });
  } catch (err) {
    next(err);
  }
});

export default router;
