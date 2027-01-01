import React, { useState } from 'react';
import { CreditCard, Info, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Alert } from './UI';

interface EmiEnquiryModalProps {
  open: boolean;
  onClose: () => void;
  bookingId?: string;
  bookingCode?: string;
  estimatedRepairAmount?: number;
  laptopInfo?: string;
  onSubmitted?: () => void;
}

export function EmiEnquiryModal({
  open,
  onClose,
  bookingId,
  bookingCode,
  estimatedRepairAmount,
  laptopInfo,
  onSubmitted,
}: EmiEnquiryModalProps) {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [amount, setAmount] = useState(estimatedRepairAmount ? String(estimatedRepairAmount) : '');
  const [laptop, setLaptop] = useState(laptopInfo || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/emi-enquiry', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          phone,
          city: 'Bengaluru',
          bookingId,
          estimatedRepairAmount: amount ? Number(amount) : undefined,
          laptopInfo: laptop,
          notes,
        }),
      });
      setSuccess(res.message);
      onSubmitted?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-sm">
      <div className="card relative w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-surface-subtle hover:text-navy-900"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-navy-950">EMI Enquiry</h2>
            <p className="text-xs font-medium text-brand-600">Repair Now. Pay Later.</p>
          </div>
        </div>

        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-surface-muted px-3.5 py-3 text-xs text-slate-600 leading-relaxed">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
          <p>
            <strong>Financing availability subject to partner approval.</strong> FixMate is not a lender and does not
            guarantee EMI approval or set interest rates. Submitting this enquiry allows our team to follow up manually
            regarding authorised financing partner options as they become available.
          </p>
        </div>

        {bookingCode && (
          <p className="mb-4 text-xs font-medium text-slate-500">
            Linked Booking: <span className="font-semibold text-navy-950">{bookingCode}</span>
          </p>
        )}

        {error && <Alert type="error" className="mb-4">{error}</Alert>}
        {success ? (
          <div className="space-y-4">
            <Alert type="success">{success}</Alert>
            <button onClick={onClose} className="btn-primary w-full">
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Full Name *</label>
                <input
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="label">Phone *</label>
                <input
                  className="input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="+91 98XXXXXXXX"
                />
              </div>
            </div>
            <div>
              <label className="label">Email *</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Estimated Repair Amount (INR)</label>
                <input
                  type="number"
                  min="0"
                  className="input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 6500"
                />
              </div>
              <div>
                <label className="label">Laptop Brand / Model</label>
                <input
                  className="input"
                  value={laptop}
                  onChange={(e) => setLaptop(e.target.value)}
                  placeholder="e.g. Dell Inspiron 15"
                />
              </div>
            </div>
            <div>
              <label className="label">Additional Notes</label>
              <textarea
                rows={3}
                className="input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share any preference or question about payment options..."
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Submitting...' : 'Submit EMI Enquiry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
