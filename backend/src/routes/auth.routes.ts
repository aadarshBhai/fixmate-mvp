import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { TechnicianProfile } from '../models/TechnicianProfile';
import { customerRegisterSchema, technicianRegisterSchema, loginSchema } from '../utils/validation';
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/jwt';
import { authenticate } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { sendTechnicianApprovalEmail } from '../utils/email';

const router = Router();

router.post('/register/customer', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = customerRegisterSchema.parse(req.body);
    const email = data.email.toLowerCase();

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({
      name: data.name,
      email,
      phone: data.phone,
      passwordHash,
      role: 'customer',
      city: data.city,
      area: data.area,
      isActive: true,
    });

    const token = signToken({ userId: user._id.toString(), role: user.role, email: user.email });
    setAuthCookie(res, token);

    res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        city: user.city,
        area: user.area,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/register/technician', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = technicianRegisterSchema.parse(req.body);
    const email = data.email.toLowerCase();

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({
      name: data.ownerName,
      email,
      phone: data.phone,
      passwordHash,
      role: 'technician',
      city: data.city,
      area: data.area,
      isActive: true,
    });

    let profile;
    try {
      profile = await TechnicianProfile.create({
        userId: user._id,
        ownerName: data.ownerName,
        shopName: data.shopName,
        shopAddress: data.shopAddress,
        city: data.city,
        area: data.area,
        pincode: data.pincode,
        landmark: data.landmark,
        contactPhone: data.phone,
        experienceYears: data.experienceYears,
        bio: data.bio,
        supportedBrands: data.supportedBrands,
        specialisations: data.specialisations,
        services: data.services || [],
        workingHours: data.workingHours || {
          days: 'Mon – Sat',
          openTime: '10:00',
          closeTime: '20:00',
          notes: '',
        },
        warrantySummary: data.warrantySummary,
        identityVerificationNote: data.identityVerificationNote,
        businessRegistrationNumber: data.businessRegistrationNumber,
        // Always pending until an admin approves. Technicians can never self-approve.
        approvalStatus: 'pending',
        ratingAverage: null,
        reviewCount: 0,
        completedRepairsCount: 0,
        isAcceptingBookings: true,
      });
    } catch (profileErr) {
      await User.findByIdAndDelete(user._id);
      throw profileErr;
    }

    const token = signToken({ userId: user._id.toString(), role: user.role, email: user.email });
    setAuthCookie(res, token);

    // Notify admin asynchronously so email issues never block technician registration.
    sendTechnicianApprovalEmail(profile, user.email).catch((emailErr) => {
      console.error('[email] Failed to send admin approval notification:', emailErr instanceof Error ? emailErr.message : emailErr);
    });

    res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        city: user.city,
        area: user.area,
      },
      technicianProfile: profile,
      message: 'Registration submitted. Your shop profile is pending admin verification before it appears publicly.',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = loginSchema.parse(req.body);
    const email = data.email.toLowerCase();

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }
    if (user.isActive === false) {
      throw new AppError('This account has been deactivated. Please contact FixMate support.', 403);
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (data.expectedRole && user.role !== data.expectedRole) {
      throw new AppError(`Please use the ${user.role} login portal for this account.`, 403);
    }

    const token = signToken({ userId: user._id.toString(), role: user.role, email: user.email });
    setAuthCookie(res, token);

    let technicianProfile = null;
    if (user.role === 'technician') {
      technicianProfile = await TechnicianProfile.findOne({ userId: user._id });
    }

    res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        city: user.city,
        area: user.area,
      },
      technicianProfile,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req: Request, res: Response) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully.' });
});

router.get('/me', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user!;
    let technicianProfile = null;
    if (user.role === 'technician') {
      technicianProfile = await TechnicianProfile.findOne({ userId: user.id }).select(
        '+identityVerificationNote +businessRegistrationNumber'
      );
    }
    res.json({ user, technicianProfile });
  } catch (err) {
    next(err);
  }
});

export default router;
