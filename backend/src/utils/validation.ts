import { z } from 'zod';
import { PART_TYPES } from '../constants/domain';

export const phoneSchema = z
  .string()
  .trim()
  .min(8, 'Enter a valid phone number.')
  .max(20, 'Phone number is too long.')
  .regex(/^[+\d\s\-()]+$/, 'Phone number contains invalid characters.');

export const customerRegisterSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.').max(100),
  email: z.string().trim().email('Enter a valid email address.').max(160),
  phone: phoneSchema,
  password: z.string().min(8, 'Password must be at least 8 characters.').max(100),
  city: z.string().trim().min(2).max(60).default('Bengaluru'),
  area: z.string().trim().max(80).optional().default(''),
});

export const technicianServiceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(100),
  indicativeMinPrice: z.coerce.number().min(0).optional(),
  indicativeMaxPrice: z.coerce.number().min(0).optional(),
  description: z.string().trim().max(300).optional(),
});

export const technicianRegisterSchema = z.object({
  ownerName: z.string().trim().min(2, 'Owner / technician name is required.').max(100),
  email: z.string().trim().email('Enter a valid email address.').max(160),
  phone: phoneSchema,
  password: z.string().min(8, 'Password must be at least 8 characters.').max(100),
  shopName: z.string().trim().min(2, 'Shop name is required.').max(140),
  shopAddress: z.string().trim().min(8, 'Full shop address is required.').max(320),
  city: z.string().trim().min(2).max(60).default('Bengaluru'),
  area: z.string().trim().min(2, 'Area is required.').max(80),
  pincode: z.string().trim().max(10).optional().default(''),
  landmark: z.string().trim().max(140).optional().default(''),
  experienceYears: z.coerce.number().min(0).max(60),
  bio: z.string().trim().max(800).optional().default(''),
  supportedBrands: z.array(z.string().trim().min(1)).min(1, 'Select at least one supported brand.'),
  specialisations: z.array(z.string().trim().min(1)).min(1, 'Select at least one repair specialisation.'),
  services: z.array(technicianServiceSchema).optional().default([]),
  workingHours: z
    .object({
      days: z.string().trim().min(2).max(60).default('Mon – Sat'),
      openTime: z.string().trim().min(2).max(20).default('10:00'),
      closeTime: z.string().trim().min(2).max(20).default('20:00'),
      notes: z.string().trim().max(200).optional().default(''),
    })
    .optional(),
  warrantySummary: z.string().trim().max(400).optional().default(''),
  identityVerificationNote: z.string().trim().max(300).optional().default(''),
  businessRegistrationNumber: z.string().trim().max(80).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
  expectedRole: z.enum(['customer', 'technician', 'admin']).optional(),
});

export const createBookingSchema = z.object({
  customerName: z.string().trim().min(2, 'Name is required.').max(100),
  customerEmail: z.string().trim().email('Valid email is required.').max(160),
  customerPhone: phoneSchema,
  city: z.string().trim().min(2).max(60).default('Bengaluru'),
  area: z.string().trim().min(2, 'Area is required.').max(80),
  laptopBrand: z.string().trim().min(1, 'Laptop brand is required.').max(60),
  laptopModel: z.string().trim().min(1, 'Laptop model is required.').max(120),
  repairCategory: z.string().trim().min(2, 'Repair category is required.').max(100),
  problemDescription: z.string().trim().min(10, 'Please describe the issue (at least 10 characters).').max(1500),
  preferredDate: z.string().trim().min(6, 'Preferred date is required.'),
  preferredTime: z.string().trim().min(2, 'Preferred time slot is required.'),
  technicianProfileId: z.string().trim().min(12, 'Please select a technician.'),
});

export const quotationSchema = z.object({
  diagnosis: z.string().trim().min(5, 'Diagnosis summary is required.').max(1000),
  partsCost: z.coerce.number().min(0, 'Parts cost cannot be negative.'),
  labourCost: z.coerce.number().min(0, 'Labour cost cannot be negative.'),
  diagnosisFee: z.coerce.number().min(0, 'Diagnosis fee cannot be negative.').default(0),
  partType: z.enum(PART_TYPES),
  estimatedCompletionDate: z.string().trim().min(6, 'Estimated completion date is required.'),
  workmanshipWarranty: z.string().trim().min(2, 'Workmanship warranty details are required.').max(200),
  partsWarranty: z.string().trim().min(2, 'Parts warranty details are required.').max(200),
  notes: z.string().trim().max(500).optional().default(''),
});

export const quotationDecisionSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
  note: z.string().trim().max(400).optional().default(''),
  quotationVersion: z.coerce.number().int().min(1).optional(),
});

export const emiEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(100),
  email: z.string().trim().email('Valid email is required.').max(160),
  phone: phoneSchema,
  city: z.string().trim().min(2).max(60).default('Bengaluru'),
  bookingId: z.string().trim().optional(),
  estimatedRepairAmount: z.coerce.number().min(0).optional(),
  laptopInfo: z.string().trim().max(200).optional().default(''),
  notes: z.string().trim().max(800).optional().default(''),
});

export const complaintSchema = z.object({
  bookingId: z.string().trim().min(12),
  type: z.enum(['complaint', 'warranty_claim']),
  subject: z.string().trim().min(4, 'Subject is required.').max(160),
  description: z.string().trim().min(10, 'Please provide details.').max(1500),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5, 'Please share brief feedback (at least 5 characters).').max(1000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(20).optional().default(''),
  topic: z.string().trim().max(100).optional().default('General Enquiry'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(2000),
});
