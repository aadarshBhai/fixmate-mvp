const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const LEGACY_TOKEN_KEY = 'fixmate_auth_token';
const TOKEN_KEYS = {
  customer: 'fixmate_token_customer',
  technician: 'fixmate_token_technician',
  admin: 'fixmate_token_admin',
} as const;

type PortalRole = keyof typeof TOKEN_KEYS;

export function inferPortalRoleFromPath(pathname?: string): PortalRole | null {
  const path = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '');
  if (path.startsWith('/admin')) return 'admin';
  if (path.startsWith('/technician')) return 'technician';
  if (path.startsWith('/customer') || path.startsWith('/book')) return 'customer';
  // Note: startsWith('/book') already matches both /book, /book/:id, and /bookings/:id
  return null;
}

export function getStoredToken(role?: PortalRole | null): string | null {
  try {
    const resolved = role ?? inferPortalRoleFromPath();
    if (resolved) {
      return localStorage.getItem(TOKEN_KEYS[resolved]) || null;
    }
    return (
      localStorage.getItem(TOKEN_KEYS.customer) ||
      localStorage.getItem(TOKEN_KEYS.technician) ||
      localStorage.getItem(TOKEN_KEYS.admin) ||
      localStorage.getItem(LEGACY_TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null, role?: PortalRole | null): void {
  try {
    const resolved = role ?? inferPortalRoleFromPath();
    if (token && resolved) {
      localStorage.setItem(TOKEN_KEYS[resolved], token);
      // Clear legacy single-slot key to avoid cross-portal leaks
      localStorage.removeItem(LEGACY_TOKEN_KEY);
    } else if (!token && resolved) {
      localStorage.removeItem(TOKEN_KEYS[resolved]);
      localStorage.removeItem(LEGACY_TOKEN_KEY);
    } else if (!token) {
      localStorage.removeItem(TOKEN_KEYS.customer);
      localStorage.removeItem(TOKEN_KEYS.technician);
      localStorage.removeItem(TOKEN_KEYS.admin);
      localStorage.removeItem(LEGACY_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  details?: Array<{ field: string; message: string }>;
  constructor(message: string, status: number, details?: Array<{ field: string; message: string }>) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function inferRoleFromApiPath(apiPath: string): PortalRole | null {
  if (apiPath.startsWith('/admin')) return 'admin';
  if (apiPath.startsWith('/technician')) return 'technician';
  if (apiPath.startsWith('/customer')) return 'customer';
  return inferPortalRoleFromPath();
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken(inferRoleFromApiPath(path));
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    // Omit shared cookie when we already send an explicit portal Bearer token
    // so tabs for different roles never interfere with each other.
    credentials: token ? 'omit' : 'include',
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const message = data?.error || `Request failed (${res.status}).`;
    throw new ApiError(message, res.status, data?.details);
  }

  return data as T;
}

export const DEFAULT_META = {
  cities: ['Bengaluru'],
  areas: [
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
  ],
  brands: ['Apple', 'Dell', 'HP', 'Lenovo', 'Asus', 'Acer', 'MSI', 'Microsoft Surface', 'Samsung', 'LG', 'Other'],
  categories: [
    { id: 'screen-replacement', name: 'Screen replacement', slug: 'screen-replacement' },
    { id: 'battery-replacement', name: 'Battery replacement', slug: 'battery-replacement' },
    { id: 'keyboard-repair', name: 'Keyboard repair', slug: 'keyboard-repair' },
    { id: 'charging-port-repair', name: 'Charging port repair', slug: 'charging-port-repair' },
    { id: 'motherboard-repair', name: 'Motherboard repair', slug: 'motherboard-repair' },
    {
      id: 'software-installation-troubleshooting',
      name: 'Software installation/troubleshooting',
      slug: 'software-installation-troubleshooting',
    },
    { id: 'laptop-overheating', name: 'Laptop overheating', slug: 'laptop-overheating' },
    { id: 'data-recovery', name: 'Data recovery', slug: 'data-recovery' },
    { id: 'other', name: 'Other', slug: 'other' },
  ],
  bookingStatuses: [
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
  ],
  partTypes: ['Original', 'Compatible', 'Refurbished'],
};
