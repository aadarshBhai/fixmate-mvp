export type UserRole = 'customer' | 'technician' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  city: string;
  area?: string;
  isActive?: boolean;
  createdAt?: string;
}

export interface ServiceItem {
  _id?: string;
  name: string;
  category: string;
  indicativeMinPrice?: number;
  indicativeMaxPrice?: number;
  description?: string;
}

export interface WorkingHours {
  days: string;
  openTime: string;
  closeTime: string;
  notes?: string;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface TechnicianProfile {
  _id: string;
  userId?: string | { _id: string; email: string; name: string; phone: string; isActive: boolean; createdAt?: string };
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
  services: ServiceItem[];
  workingHours: WorkingHours;
  warrantySummary?: string;
  identityVerificationNote?: string;
  businessRegistrationNumber?: string;
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  suspensionReason?: string;
  approvedAt?: string;
  ratingAverage: number | null;
  reviewCount: number;
  completedRepairsCount: number;
  isAcceptingBookings: boolean;
  createdAt?: string;
}

export type BookingStatus =
  | 'Request Submitted'
  | 'Accepted'
  | 'Appointment Confirmed'
  | 'Diagnosis in Progress'
  | 'Quotation Submitted'
  | 'Customer Approval Pending'
  | 'Repair in Progress'
  | 'Ready for Collection'
  | 'Completed'
  | 'Cancelled';

export type PartType = 'Original' | 'Compatible' | 'Refurbished';

export interface Quotation {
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
  submittedAt: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  customerDecisionAt?: string;
  customerDecisionNote?: string;
}

export interface WarrantyRecord {
  issuedAt: string;
  workmanshipWarranty: string;
  partsWarranty: string;
  validUntil?: string;
  terms?: string;
  serialOrNote?: string;
}

export interface StatusHistoryEntry {
  status: BookingStatus;
  note?: string;
  updatedByRole: UserRole;
  updatedById: string;
  timestamp: string;
}

export interface Review {
  _id: string;
  bookingId: string;
  bookingCode: string;
  customerName: string;
  technicianProfileId: string | { _id: string; shopName: string; area: string };
  rating: number;
  comment: string;
  verifiedBooking: boolean;
  createdAt: string;
}

export interface Booking {
  _id: string;
  bookingId: string;
  customerId: string;
  technicianProfileId: string | Partial<TechnicianProfile>;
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
  statusHistory: StatusHistoryEntry[];
  diagnosisNotes?: string;
  quotation?: Quotation;
  quotationHistory?: Quotation[];
  warrantyRecord?: WarrantyRecord;
  completedAt?: string;
  cancelledReason?: string;
  review?: Review | null;
  createdAt: string;
  updatedAt: string;
}

export interface EmiEnquiry {
  _id: string;
  bookingId?: string;
  bookingCode?: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  estimatedRepairAmount?: number;
  laptopInfo?: string;
  notes?: string;
  status: 'new' | 'contacted' | 'partner_referred' | 'closed';
  adminNotes?: string;
  createdAt: string;
}

export interface Complaint {
  _id: string;
  bookingId: string;
  bookingCode: string;
  customerId?: string | { name: string; email: string; phone: string };
  technicianProfileId?: string | { shopName: string; area: string; contactPhone?: string };
  type: 'complaint' | 'warranty_claim';
  subject: string;
  description: string;
  status: 'open' | 'in_review' | 'resolved' | 'closed';
  adminResolution?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface ServiceCategory {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  description?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface MetaData {
  cities: string[];
  areas: string[];
  brands: string[];
  categories: ServiceCategory[];
  bookingStatuses: BookingStatus[];
  partTypes: PartType[];
}

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
  status: 'new' | 'resolved';
  createdAt: string;
}
