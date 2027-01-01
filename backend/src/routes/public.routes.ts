import { Router, Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import {
  BENGALURU_AREAS,
  BOOKING_STATUSES,
  CITIES,
  DEFAULT_REPAIR_CATEGORIES,
  LAPTOP_BRANDS,
  PART_TYPES,
} from '../constants/domain';
import { ServiceCategory } from '../models/ServiceCategory';
import { TechnicianProfile } from '../models/TechnicianProfile';
import { Review } from '../models/Review';
import { ContactMessage } from '../models/ContactMessage';
import { EmiEnquiry } from '../models/EmiEnquiry';
import { Booking } from '../models/Booking';
import { contactSchema, emiEnquirySchema } from '../utils/validation';
import { optionalAuth } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.get('/health', (_req: Request, res: Response) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? 'ok' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

router.get('/meta', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const dbCategories = await ServiceCategory.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
    const categories =
      dbCategories.length > 0
        ? dbCategories.map((c) => ({
            id: c._id.toString(),
            name: c.name,
            slug: c.slug,
            description: c.description || '',
          }))
        : DEFAULT_REPAIR_CATEGORIES.map((c) => ({
            id: c.slug,
            name: c.name,
            slug: c.slug,
            description: c.description,
          }));

    res.json({
      cities: CITIES,
      areas: BENGALURU_AREAS,
      brands: LAPTOP_BRANDS,
      categories,
      bookingStatuses: BOOKING_STATUSES,
      partTypes: PART_TYPES,
    });
  } catch (err) {
    next(err);
  }
});

// Public directory: strictly returns ONLY admin-approved technicians.
router.get('/technicians', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { city, area, brand, category, q, sort } = req.query;

    const filter: Record<string, unknown> = {
      approvalStatus: 'approved',
    };

    if (typeof city === 'string' && city.trim()) {
      filter.city = new RegExp(`^${escapeRegex(city.trim())}$`, 'i');
    }
    if (typeof area === 'string' && area.trim() && area.trim() !== 'All Areas') {
      filter.area = new RegExp(`^${escapeRegex(area.trim())}$`, 'i');
    }
    if (typeof brand === 'string' && brand.trim() && brand.trim() !== 'All Brands') {
      filter.supportedBrands = brand.trim();
    }
    if (typeof category === 'string' && category.trim() && category.trim() !== 'All Services') {
      const catRegex = new RegExp(escapeRegex(category.trim()), 'i');
      filter.$or = [{ specialisations: catRegex }, { 'services.category': catRegex }, { 'services.name': catRegex }];
    }
    if (typeof q === 'string' && q.trim()) {
      const qRegex = new RegExp(escapeRegex(q.trim()), 'i');
      const searchConditions = [
        { shopName: qRegex },
        { ownerName: qRegex },
        { area: qRegex },
        { shopAddress: qRegex },
        { supportedBrands: qRegex },
        { specialisations: qRegex },
        { 'services.name': qRegex },
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchConditions }];
        delete filter.$or;
      } else {
        filter.$or = searchConditions;
      }
    }

    let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === 'experience') sortObj = { experienceYears: -1, createdAt: -1 };
    if (sort === 'rating') sortObj = { ratingAverage: -1, reviewCount: -1, createdAt: -1 };

    const technicians = await TechnicianProfile.find(filter)
      .select(
        'ownerName shopName shopAddress city area pincode landmark contactPhone experienceYears bio shopPhotos supportedBrands specialisations services workingHours warrantySummary ratingAverage reviewCount completedRepairsCount isAcceptingBookings approvedAt'
      )
      .sort(sortObj)
      .limit(100);

    res.json({ technicians, count: technicians.length });
  } catch (err) {
    next(err);
  }
});

router.get('/technicians/:id', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid technician profile ID.', 400);
    }

    const technician = await TechnicianProfile.findById(id).select(
      'userId ownerName shopName shopAddress city area pincode landmark contactPhone experienceYears bio shopPhotos supportedBrands specialisations services workingHours warrantySummary approvalStatus ratingAverage reviewCount completedRepairsCount isAcceptingBookings approvedAt'
    );

    if (!technician) {
      throw new AppError('Technician profile not found.', 404);
    }

    const isOwner = req.user && req.user.id === technician.userId.toString();
    const isAdmin = req.user && req.user.role === 'admin';
    if (technician.approvalStatus !== 'approved' && !isOwner && !isAdmin) {
      throw new AppError('This technician profile is not publicly available.', 404);
    }

    const reviews = await Review.find({ technicianProfileId: technician._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('customerName rating comment bookingCode verifiedBooking createdAt');

    res.json({ technician, reviews });
  } catch (err) {
    next(err);
  }
});

router.post('/contact', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = contactSchema.parse(req.body);
    const created = await ContactMessage.create(data);
    res.status(201).json({
      message: 'Thank you for contacting FixMate. Our team will respond soon.',
      id: created._id.toString(),
    });
  } catch (err) {
    next(err);
  }
});

// Manual EMI enquiry process managed by FixMate admin (no lending or invented rates).
router.post('/emi-enquiry', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = emiEnquirySchema.parse(req.body);
    let bookingObjectId: mongoose.Types.ObjectId | undefined;
    let bookingCode: string | undefined;

    if (data.bookingId && mongoose.isValidObjectId(data.bookingId)) {
      const booking = await Booking.findById(data.bookingId).select('bookingId customerId');
      if (booking) {
        bookingObjectId = booking._id as mongoose.Types.ObjectId;
        bookingCode = booking.bookingId;
      }
    }

    const enquiry = await EmiEnquiry.create({
      customerId: req.user?.id ? new mongoose.Types.ObjectId(req.user.id) : undefined,
      bookingId: bookingObjectId,
      bookingCode,
      name: data.name,
      email: data.email,
      phone: data.phone,
      city: data.city,
      estimatedRepairAmount: data.estimatedRepairAmount,
      laptopInfo: data.laptopInfo,
      notes: data.notes,
      status: 'new',
    });

    res.status(201).json({
      enquiry,
      message:
        'Your EMI enquiry has been submitted. Our team will follow up regarding partner options. Financing availability is subject to partner approval.',
    });
  } catch (err) {
    next(err);
  }
});

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default router;
