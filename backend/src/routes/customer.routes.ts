import { Router, Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { authenticate, requireRole } from '../middleware/auth';
import { Booking } from '../models/Booking';
import { TechnicianProfile } from '../models/TechnicianProfile';
import { Review } from '../models/Review';
import { Complaint } from '../models/Complaint';
import { EmiEnquiry } from '../models/EmiEnquiry';
import {
  complaintSchema,
  createBookingSchema,
  quotationDecisionSchema,
  reviewSchema,
} from '../utils/validation';
import { generateBookingId } from '../utils/bookingId';
import { AppError } from '../middleware/errorHandler';

const router = Router();
router.use(authenticate, requireRole('customer'));

router.get('/summary', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customerId = new mongoose.Types.ObjectId(req.user!.id);

    const [totalBookings, activeBookings, pendingApprovals, completedBookings, warrantiesCount, emiCount] =
      await Promise.all([
        Booking.countDocuments({ customerId }),
        Booking.countDocuments({ customerId, status: { $nin: ['Completed', 'Cancelled'] } }),
        Booking.countDocuments({ customerId, status: 'Customer Approval Pending' }),
        Booking.countDocuments({ customerId, status: 'Completed' }),
        Booking.countDocuments({ customerId, warrantyRecord: { $exists: true, $ne: null } }),
        EmiEnquiry.countDocuments({ customerId }),
      ]);

    res.json({
      totalBookings,
      activeBookings,
      pendingApprovals,
      completedBookings,
      warrantiesCount,
      emiCount,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/bookings', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createBookingSchema.parse(req.body);
    if (!mongoose.isValidObjectId(data.technicianProfileId)) {
      throw new AppError('Invalid technician selection.', 400);
    }

    const technician = await TechnicianProfile.findOne({
      _id: data.technicianProfileId,
      approvalStatus: 'approved',
    });
    if (!technician) {
      throw new AppError('Selected technician is not currently available for public bookings.', 404);
    }
    if (!technician.isAcceptingBookings) {
      throw new AppError('This shop is currently not accepting new bookings.', 400);
    }

    let bookingId = generateBookingId();
    while (await Booking.exists({ bookingId })) {
      bookingId = generateBookingId();
    }

    const booking = await Booking.create({
      bookingId,
      customerId: req.user!.id,
      technicianProfileId: technician._id,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      city: data.city,
      area: data.area,
      laptopBrand: data.laptopBrand,
      laptopModel: data.laptopModel,
      repairCategory: data.repairCategory,
      problemDescription: data.problemDescription,
      preferredDate: data.preferredDate,
      preferredTime: data.preferredTime,
      status: 'Request Submitted',
      statusHistory: [
        {
          status: 'Request Submitted',
          note: `Repair request submitted to ${technician.shopName}.`,
          updatedByRole: 'customer',
          updatedById: new mongoose.Types.ObjectId(req.user!.id),
          timestamp: new Date(),
        },
      ],
    });

    const populated = await Booking.findById(booking._id).populate(
      'technicianProfileId',
      'shopName ownerName shopAddress area city landmark contactPhone workingHours'
    );

    res.status(201).json({
      booking: populated,
      message: `Booking confirmed with ID ${booking.bookingId}. The technician has been notified.`,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/bookings', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookings = await Booking.find({ customerId: req.user!.id })
      .populate('technicianProfileId', 'shopName ownerName shopAddress area city contactPhone ratingAverage reviewCount')
      .sort({ createdAt: -1 });

    const bookingIds = bookings.map((b) => b._id);
    const reviews = await Review.find({ bookingId: { $in: bookingIds } }).select('bookingId rating comment createdAt');
    const reviewMap = new Map(reviews.map((r) => [r.bookingId.toString(), r]));

    const enriched = bookings.map((b) => ({
      ...b.toObject(),
      review: reviewMap.get(b._id.toString()) || null,
    }));

    res.json({ bookings: enriched });
  } catch (err) {
    next(err);
  }
});

router.get('/bookings/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const booking = mongoose.isValidObjectId(id)
      ? await Booking.findOne({ _id: id, customerId: req.user!.id }).populate(
          'technicianProfileId',
          'shopName ownerName shopAddress area city pincode landmark contactPhone workingHours warrantySummary shopPhotos'
        )
      : await Booking.findOne({ bookingId: id, customerId: req.user!.id }).populate(
          'technicianProfileId',
          'shopName ownerName shopAddress area city pincode landmark contactPhone workingHours warrantySummary shopPhotos'
        );

    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }

    const review = await Review.findOne({ bookingId: booking._id });
    const emiEnquiries = await EmiEnquiry.find({ bookingId: booking._id }).sort({ createdAt: -1 });
    const complaints = await Complaint.find({ bookingId: booking._id }).sort({ createdAt: -1 });

    res.json({ booking, review, emiEnquiries, complaints });
  } catch (err) {
    next(err);
  }
});

router.post('/bookings/:id/quotation-decision', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = quotationDecisionSchema.parse(req.body);
    const booking = await Booking.findOne({ _id: req.params.id, customerId: req.user!.id });
    if (!booking) throw new AppError('Booking not found.', 404);
    if (!booking.quotation) throw new AppError('No quotation has been submitted for this booking yet.', 400);

    if (data.quotationVersion && booking.quotation.version !== data.quotationVersion) {
      throw new AppError('This quotation has been updated by the technician. Please review the latest version.', 409);
    }
    if (booking.quotation.approvalStatus !== 'pending') {
      throw new AppError(`Quotation v${booking.quotation.version} has already been ${booking.quotation.approvalStatus}.`, 400);
    }

    const now = new Date();
    booking.quotation.approvalStatus = data.decision;
    booking.quotation.customerDecisionAt = now;
    booking.quotation.customerDecisionNote = data.note || '';

    if (data.decision === 'approved') {
      booking.status = 'Repair in Progress';
      booking.statusHistory.push({
        status: 'Repair in Progress',
        note: `Customer approved quotation v${booking.quotation.version} (INR ${booking.quotation.finalAmount}).${
          data.note ? ` Note: ${data.note}` : ''
        }`,
        updatedByRole: 'customer',
        updatedById: new mongoose.Types.ObjectId(req.user!.id),
        timestamp: now,
      });
    } else {
      booking.status = 'Quotation Submitted';
      booking.statusHistory.push({
        status: 'Quotation Submitted',
        note: `Customer declined quotation v${booking.quotation.version}.${
          data.note ? ` Reason: ${data.note}` : ' Awaiting revised quotation or cancellation.'
        }`,
        updatedByRole: 'customer',
        updatedById: new mongoose.Types.ObjectId(req.user!.id),
        timestamp: now,
      });
    }

    await booking.save();
    res.json({
      booking,
      message:
        data.decision === 'approved'
          ? 'Quotation approved. The technician can now begin your repair.'
          : 'Quotation rejected. The technician has been notified.',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/bookings/:id/cancel', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, customerId: req.user!.id });
    if (!booking) throw new AppError('Booking not found.', 404);
    if (['Repair in Progress', 'Ready for Collection', 'Completed', 'Cancelled'].includes(booking.status)) {
      throw new AppError('This booking cannot be cancelled at its current stage.', 400);
    }

    const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 400) : '';
    booking.status = 'Cancelled';
    booking.cancelledReason = reason || 'Cancelled by customer';
    booking.statusHistory.push({
      status: 'Cancelled',
      note: booking.cancelledReason,
      updatedByRole: 'customer',
      updatedById: new mongoose.Types.ObjectId(req.user!.id),
      timestamp: new Date(),
    });
    await booking.save();

    res.json({ booking, message: 'Booking cancelled.' });
  } catch (err) {
    next(err);
  }
});

router.post('/bookings/:id/review', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = reviewSchema.parse(req.body);
    const booking = await Booking.findOne({ _id: req.params.id, customerId: req.user!.id });
    if (!booking) throw new AppError('Booking not found.', 404);
    if (booking.status !== 'Completed') {
      throw new AppError('You can submit a verified review only after your repair is completed.', 400);
    }

    const existing = await Review.findOne({ bookingId: booking._id });
    if (existing) {
      throw new AppError('You have already submitted a review for this booking.', 409);
    }

    const review = await Review.create({
      bookingId: booking._id,
      bookingCode: booking.bookingId,
      customerId: req.user!.id,
      customerName: booking.customerName,
      technicianProfileId: booking.technicianProfileId,
      rating: data.rating,
      comment: data.comment,
      verifiedBooking: true,
    });

    // Recompute strictly from verified Review documents
    const stats = await Review.aggregate([
      { $match: { technicianProfileId: booking.technicianProfileId } },
      { $group: { _id: '$technicianProfileId', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (stats[0]) {
      await TechnicianProfile.findByIdAndUpdate(booking.technicianProfileId, {
        ratingAverage: Math.round(stats[0].avgRating * 10) / 10,
        reviewCount: stats[0].count,
      });
    }

    res.status(201).json({ review, message: 'Thank you for sharing your verified review.' });
  } catch (err) {
    next(err);
  }
});

router.get('/warranties', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const warranties = await Booking.find({
      customerId: req.user!.id,
      warrantyRecord: { $exists: true, $ne: null },
    })
      .populate('technicianProfileId', 'shopName ownerName area contactPhone shopAddress')
      .select('bookingId laptopBrand laptopModel repairCategory warrantyRecord completedAt status technicianProfileId')
      .sort({ completedAt: -1, updatedAt: -1 });

    res.json({ warranties });
  } catch (err) {
    next(err);
  }
});

router.get('/complaints', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const complaints = await Complaint.find({ customerId: req.user!.id })
      .populate('technicianProfileId', 'shopName area')
      .sort({ createdAt: -1 });
    res.json({ complaints });
  } catch (err) {
    next(err);
  }
});

router.post('/complaints', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = complaintSchema.parse(req.body);
    const booking = await Booking.findOne({ _id: data.bookingId, customerId: req.user!.id });
    if (!booking) throw new AppError('Booking not found.', 404);

    const complaint = await Complaint.create({
      bookingId: booking._id,
      bookingCode: booking.bookingId,
      customerId: req.user!.id,
      technicianProfileId: booking.technicianProfileId,
      type: data.type,
      subject: data.subject,
      description: data.description,
      status: 'open',
    });

    res.status(201).json({
      complaint,
      message:
        data.type === 'warranty_claim'
          ? 'Warranty claim submitted. Our admin team will review and coordinate with the shop.'
          : 'Complaint submitted. Our team will review this shortly.',
    });
  } catch (err) {
    next(err);
  }
});

router.get('/emi-enquiries', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enquiries = await EmiEnquiry.find({ customerId: req.user!.id }).sort({ createdAt: -1 });
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

export default router;
