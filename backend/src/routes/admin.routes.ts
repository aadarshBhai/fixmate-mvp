import { Router, Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { authenticate, requireRole } from '../middleware/auth';
import { User } from '../models/User';
import { TechnicianProfile } from '../models/TechnicianProfile';
import { Booking } from '../models/Booking';
import { Review } from '../models/Review';
import { Complaint } from '../models/Complaint';
import { EmiEnquiry } from '../models/EmiEnquiry';
import { ServiceCategory } from '../models/ServiceCategory';
import { ContactMessage } from '../models/ContactMessage';
import { COMPLAINT_STATUSES, EMI_STATUSES } from '../constants/domain';
import { slugify } from '../utils/bookingId';
import { AppError } from '../middleware/errorHandler';
import { z } from 'zod';

const router = Router();
router.use(authenticate, requireRole('admin'));

router.get('/overview', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [
      totalCustomers,
      pendingTechnicians,
      approvedTechnicians,
      suspendedTechnicians,
      totalTechnicians,
      pendingBookings,
      totalBookings,
      quotationsSubmitted,
      completedRepairs,
      openComplaints,
      warrantyClaims,
      newEmiEnquiries,
      totalEmiEnquiries,
      totalReviews,
      newContacts,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      TechnicianProfile.countDocuments({ approvalStatus: 'pending' }),
      TechnicianProfile.countDocuments({ approvalStatus: 'approved' }),
      TechnicianProfile.countDocuments({ approvalStatus: 'suspended' }),
      TechnicianProfile.countDocuments(),
      Booking.countDocuments({ status: { $in: ['Request Submitted', 'Customer Approval Pending'] } }),
      Booking.countDocuments(),
      Booking.countDocuments({ quotation: { $exists: true, $ne: null } }),
      Booking.countDocuments({ status: 'Completed' }),
      Complaint.countDocuments({ type: 'complaint', status: { $in: ['open', 'in_review'] } }),
      Complaint.countDocuments({ type: 'warranty_claim' }),
      EmiEnquiry.countDocuments({ status: 'new' }),
      EmiEnquiry.countDocuments(),
      Review.countDocuments(),
      ContactMessage.countDocuments({ status: 'new' }),
    ]);

    res.json({
      totalCustomers,
      pendingTechnicians,
      approvedTechnicians,
      suspendedTechnicians,
      totalTechnicians,
      pendingBookings,
      totalBookings,
      quotationsSubmitted,
      completedRepairs,
      openComplaints,
      warrantyClaims,
      newEmiEnquiries,
      totalEmiEnquiries,
      totalReviews,
      newContacts,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/customers', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const customers = await User.find({ role: 'customer' })
      .select('name email phone city area isActive createdAt')
      .sort({ createdAt: -1 });
    res.json({ customers });
  } catch (err) {
    next(err);
  }
});

router.get('/technicians', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.query;
    const filter: Record<string, unknown> = {};
    if (typeof status === 'string' && status && status !== 'all') {
      filter.approvalStatus = status;
    }

    const technicians = await TechnicianProfile.find(filter)
      .select('+identityVerificationNote +businessRegistrationNumber')
      .populate('userId', 'email name phone isActive createdAt')
      .sort({ createdAt: -1 });
    res.json({ technicians });
  } catch (err) {
    next(err);
  }
});

router.put('/technicians/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const actionSchema = z.object({
      action: z.enum(['approve', 'reject', 'suspend', 'reactivate']),
      reason: z.string().trim().max(400).optional().default(''),
    });
    const { action, reason } = actionSchema.parse(req.body);

    const technician = await TechnicianProfile.findById(req.params.id);
    if (!technician) throw new AppError('Technician profile not found.', 404);

    if (action === 'approve' || action === 'reactivate') {
      technician.approvalStatus = 'approved';
      technician.approvedAt = new Date();
      technician.approvedBy = new mongoose.Types.ObjectId(req.user!.id);
      technician.rejectionReason = '';
      technician.suspensionReason = '';
    } else if (action === 'reject') {
      technician.approvalStatus = 'rejected';
      technician.rejectionReason = reason || 'Application did not meet verification requirements.';
    } else if (action === 'suspend') {
      technician.approvalStatus = 'suspended';
      technician.suspensionReason = reason || 'Suspended by administrator.';
    }

    await technician.save();
    res.json({
      technician,
      message: `Technician status updated to ${technician.approvalStatus}.`,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/technicians/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const adminTechEditSchema = z.object({
      shopName: z.string().trim().min(2).max(140).optional(),
      ownerName: z.string().trim().min(2).max(100).optional(),
      area: z.string().trim().min(2).max(80).optional(),
      shopAddress: z.string().trim().min(5).max(320).optional(),
      warrantySummary: z.string().trim().max(400).optional(),
      isAcceptingBookings: z.boolean().optional(),
    });
    const updates = adminTechEditSchema.parse(req.body);
    const technician = await TechnicianProfile.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!technician) throw new AppError('Technician profile not found.', 404);
    res.json({ technician, message: 'Technician profile updated.' });
  } catch (err) {
    next(err);
  }
});

router.get('/bookings', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { filter: viewFilter } = req.query;
    const query: Record<string, unknown> = {};
    if (viewFilter === 'pending') {
      query.status = { $in: ['Request Submitted', 'Customer Approval Pending'] };
    } else if (viewFilter === 'quoted') {
      query.quotation = { $exists: true, $ne: null };
    } else if (viewFilter === 'completed') {
      query.status = 'Completed';
    }

    const bookings = await Booking.find(query)
      .populate('technicianProfileId', 'shopName ownerName area contactPhone')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

router.get('/reviews', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const reviews = await Review.find()
      .populate('technicianProfileId', 'shopName area')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.get('/complaints', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type } = req.query;
    const filter: Record<string, unknown> = {};
    if (type === 'complaint' || type === 'warranty_claim') {
      filter.type = type;
    }

    const complaints = await Complaint.find(filter)
      .populate('technicianProfileId', 'shopName area contactPhone')
      .populate('customerId', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ complaints });
  } catch (err) {
    next(err);
  }
});

router.put('/complaints/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      status: z.enum(COMPLAINT_STATUSES),
      adminResolution: z.string().trim().max(1000).optional().default(''),
    });
    const data = schema.parse(req.body);
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) throw new AppError('Record not found.', 404);

    complaint.status = data.status;
    complaint.adminResolution = data.adminResolution;
    if (data.status === 'resolved' || data.status === 'closed') {
      complaint.resolvedAt = new Date();
    }
    await complaint.save();
    res.json({ complaint, message: 'Status updated.' });
  } catch (err) {
    next(err);
  }
});

router.get('/emi-enquiries', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const enquiries = await EmiEnquiry.find().sort({ createdAt: -1 });
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

router.put('/emi-enquiries/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      status: z.enum(EMI_STATUSES),
      adminNotes: z.string().trim().max(800).optional().default(''),
    });
    const data = schema.parse(req.body);
    const enquiry = await EmiEnquiry.findByIdAndUpdate(
      req.params.id,
      { status: data.status, adminNotes: data.adminNotes },
      { new: true }
    );
    if (!enquiry) throw new AppError('EMI enquiry not found.', 404);
    res.json({ enquiry, message: 'EMI enquiry updated.' });
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await ServiceCategory.find().sort({ sortOrder: 1, name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.post('/categories', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(100),
      description: z.string().trim().max(300).optional().default(''),
      sortOrder: z.coerce.number().int().optional().default(0),
      isActive: z.boolean().optional().default(true),
    });
    const data = schema.parse(req.body);
    const category = await ServiceCategory.create({
      ...data,
      slug: slugify(data.name),
    });
    res.status(201).json({ category, message: 'Service category created.' });
  } catch (err) {
    next(err);
  }
});

router.put('/categories/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(100).optional(),
      description: z.string().trim().max(300).optional(),
      sortOrder: z.coerce.number().int().optional(),
      isActive: z.boolean().optional(),
    });
    const updates = schema.parse(req.body);
    const payload: Record<string, unknown> = { ...updates };
    if (updates.name) payload.slug = slugify(updates.name);
    const category = await ServiceCategory.findByIdAndUpdate(req.params.id, payload, { new: true });
    if (!category) throw new AppError('Category not found.', 404);
    res.json({ category, message: 'Category updated.' });
  } catch (err) {
    next(err);
  }
});

router.delete('/categories/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await ServiceCategory.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError('Category not found.', 404);
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
});

router.get('/contacts', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

router.put('/contacts/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.body?.status === 'resolved' ? 'resolved' : 'new';
    const message = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!message) throw new AppError('Message not found.', 404);
    res.json({ message });
  } catch (err) {
    next(err);
  }
});

export default router;
