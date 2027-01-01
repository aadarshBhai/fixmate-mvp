export const ROLES = ['customer', 'technician', 'admin'] as const;
export type UserRole = (typeof ROLES)[number];

export const CITIES = ['Bengaluru'] as const;

export const BENGALURU_AREAS = [
  'Banashankari',
  'Basavanagudi',
  'Bellandur',
  'BTM Layout',
  'Electronic City',
  'Hebbal',
  'HSR Layout',
  'Indiranagar',
  'Jayanagar',
  'JP Nagar',
  'Koramangala',
  'Malleshwaram',
  'Marathahalli',
  'MG Road',
  'Rajajinagar',
  'Sarjapur Road',
  'Vijayanagar',
  'Whitefield',
  'Yelahanka',
  'Other',
] as const;

export const LAPTOP_BRANDS = [
  'Apple',
  'Dell',
  'HP',
  'Lenovo',
  'Asus',
  'Acer',
  'MSI',
  'Microsoft Surface',
  'Samsung',
  'LG',
  'Other',
] as const;

export const DEFAULT_REPAIR_CATEGORIES = [
  { name: 'Screen replacement', slug: 'screen-replacement', description: 'Cracked, flickering, dead pixel, or backlight display repairs.', sortOrder: 1 },
  { name: 'Battery replacement', slug: 'battery-replacement', description: 'Swollen, fast-draining, or non-charging battery replacements.', sortOrder: 2 },
  { name: 'Keyboard repair', slug: 'keyboard-repair', description: 'Stuck, broken, missing, or liquid-damaged laptop keyboards.', sortOrder: 3 },
  { name: 'Charging port repair', slug: 'charging-port-repair', description: 'Loose DC jack, USB-C charging port, or adapter fault repairs.', sortOrder: 4 },
  { name: 'Motherboard repair', slug: 'motherboard-repair', description: 'Chip-level diagnostics, short circuit, and power IC repairs.', sortOrder: 5 },
  { name: 'Software installation/troubleshooting', slug: 'software-installation-troubleshooting', description: 'OS setup, driver issues, boot errors, and malware cleanup.', sortOrder: 6 },
  { name: 'Laptop overheating', slug: 'laptop-overheating', description: 'Thermal paste service, fan replacement, and cooling cleanup.', sortOrder: 7 },
  { name: 'Data recovery', slug: 'data-recovery', description: 'SSD/HDD recovery attempts for unreadable or accidental data loss.', sortOrder: 8 },
  { name: 'Other', slug: 'other', description: 'Hinge repair, speakers, trackpad, RAM/SSD upgrades, and other laptop faults.', sortOrder: 9 },
] as const;

export const BOOKING_STATUSES = [
  'Request Submitted',
  'Accepted',
  'Appointment Confirmed',
  'Diagnosis in Progress',
  'Quotation Submitted',
  'Customer Approval Pending',
  'Repair in Progress',
  'Ready for Collection',
  'Completed',
  'Cancelled',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PART_TYPES = ['Original', 'Compatible', 'Refurbished'] as const;
export type PartType = (typeof PART_TYPES)[number];

export const APPROVAL_STATUSES = ['pending', 'approved', 'rejected', 'suspended'] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];

export const EMI_STATUSES = ['new', 'contacted', 'partner_referred', 'closed'] as const;
export type EmiStatus = (typeof EMI_STATUSES)[number];

export const COMPLAINT_STATUSES = ['open', 'in_review', 'resolved', 'closed'] as const;
export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];
