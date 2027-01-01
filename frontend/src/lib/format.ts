export function formatINR(amount?: number | null): string {
  if (amount === undefined || amount === null || Number.isNaN(amount)) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString?: string): string {
  if (!dateString) return '—';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString?: string): string {
  if (!dateString) return '—';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function statusBadgeClass(status: string): string {
  switch (status) {
    case 'Completed':
    case 'approved':
    case 'resolved':
      return 'bg-success-50 text-success-700 ring-1 ring-success-600/20';
    case 'Ready for Collection':
      return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20';
    case 'Repair in Progress':
    case 'Accepted':
    case 'Appointment Confirmed':
    case 'Diagnosis in Progress':
    case 'partner_referred':
    case 'in_review':
      return 'bg-brand-50 text-brand-700 ring-1 ring-brand-500/20';
    case 'Customer Approval Pending':
    case 'Quotation Submitted':
    case 'pending':
    case 'new':
    case 'open':
    case 'contacted':
      return 'bg-amber-50 text-amber-800 ring-1 ring-amber-500/25';
    case 'Cancelled':
    case 'rejected':
    case 'suspended':
      return 'bg-red-50 text-red-700 ring-1 ring-red-500/20';
    default:
      return 'bg-slate-100 text-slate-700 ring-1 ring-slate-200';
  }
}

export function resolvePhotoUrl(path?: string): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return path;
}
