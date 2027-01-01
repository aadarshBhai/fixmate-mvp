import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FileText,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Booking, Complaint, EmiEnquiry, Review } from '../../types';
import { formatDate, formatDateTime, formatINR } from '../../lib/format';
import { Alert, LoadingState, StatusBadge } from '../../components/UI';
import { EmiEnquiryModal } from '../../components/EmiEnquiryModal';

export function BookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [emiEnquiries, setEmiEnquiries] = useState<EmiEnquiry[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [actionBusy, setActionBusy] = useState(false);

  const [decisionNote, setDecisionNote] = useState('');
  const [emiOpen, setEmiOpen] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  // Complaint / Warranty Claim state
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [claimType, setClaimType] = useState<'complaint' | 'warranty_claim'>('warranty_claim');
  const [claimSubject, setClaimSubject] = useState('');
  const [claimDesc, setClaimDesc] = useState('');

  const loadBooking = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest<{
        booking: Booking;
        review: Review | null;
        emiEnquiries: EmiEnquiry[];
        complaints: Complaint[];
      }>(`/customer/bookings/${id}`);
      setBooking(data.booking);
      setReview(data.review);
      setEmiEnquiries(data.emiEnquiries || []);
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load booking.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const handleQuotationDecision = async (decision: 'approved' | 'rejected') => {
    if (!booking?.quotation) return;
    setActionBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest<{ message: string }>(`/customer/bookings/${booking._id}/quotation-decision`, {
        method: 'POST',
        body: JSON.stringify({
          decision,
          note: decisionNote,
          quotationVersion: booking.quotation.version,
        }),
      });
      setNotice(res.message);
      setDecisionNote('');
      await loadBooking();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!booking || !window.confirm('Are you sure you want to cancel this repair request?')) return;
    setActionBusy(true);
    setError('');
    try {
      const res = await apiRequest<{ message: string }>(`/customer/bookings/${booking._id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Cancelled by customer from booking page.' }),
      });
      setNotice(res.message);
      await loadBooking();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel booking.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setActionBusy(true);
    setError('');
    try {
      const res = await apiRequest<{ message: string }>(`/customer/bookings/${booking._id}/review`, {
        method: 'POST',
        body: JSON.stringify({ rating, comment }),
      });
      setNotice(res.message);
      setComment('');
      await loadBooking();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit review.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setActionBusy(true);
    setError('');
    try {
      const res = await apiRequest<{ message: string }>('/customer/complaints', {
        method: 'POST',
        body: JSON.stringify({
          bookingId: booking._id,
          type: claimType,
          subject: claimSubject,
          description: claimDesc,
        }),
      });
      setNotice(res.message);
      setClaimSubject('');
      setClaimDesc('');
      setShowClaimForm(false);
      await loadBooking();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit request.');
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-20">
        <LoadingState label="Loading booking details..." />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="container-page py-16 space-y-4">
        <Alert type="error">{error || 'Booking not found.'}</Alert>
        <Link to="/customer/dashboard" className="btn-secondary">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const tech = typeof booking.technicianProfileId === 'object' ? booking.technicianProfileId : null;
  const canCancel = !['Repair in Progress', 'Ready for Collection', 'Completed', 'Cancelled'].includes(booking.status);

  return (
    <div className="bg-surface-muted min-h-[80vh] py-8 sm:py-10">
      <div className="container-page max-w-5xl space-y-6">
        <Link
          to="/customer/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Customer Dashboard
        </Link>

        {error && <Alert type="error">{error}</Alert>}
        {notice && <Alert type="success">{notice}</Alert>}

        {/* Header summary */}
        <div className="card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-brand-600">{booking.bookingId}</span>
                <StatusBadge status={booking.status} />
              </div>
              <h1 className="mt-2 text-2xl font-bold text-navy-950">
                {booking.laptopBrand} {booking.laptopModel}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{booking.repairCategory}</p>
            </div>
            {canCancel && (
              <button onClick={handleCancel} disabled={actionBusy} className="btn-danger text-xs">
                Cancel Request
              </button>
            )}
          </div>

          <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3 text-sm">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Appointment</div>
              <div className="mt-1 font-medium text-navy-950">{booking.preferredDate}</div>
              <div className="text-xs text-slate-500">{booking.preferredTime}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Repair Shop</div>
              <div className="mt-1 font-medium text-navy-950">{tech?.shopName || 'Selected Shop'}</div>
              {tech?.shopAddress && (
                <div className="flex items-start gap-1 text-xs text-slate-500">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{tech.shopAddress}</span>
                </div>
              )}
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Shop Contact</div>
              <div className="mt-1 flex items-center gap-1.5 font-medium text-navy-950">
                <Phone className="h-3.5 w-3.5 text-brand-500" />
                <span>{tech?.contactPhone || '—'}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-surface-muted p-4 text-sm text-slate-700">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Reported Problem</div>
            <p className="mt-1 whitespace-pre-line">{booking.problemDescription}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            {/* Quotation card */}
            <div className="card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold text-navy-950">
                  <FileText className="h-4 w-4 text-brand-500" />
                  Itemised Repair Quotation
                </h2>
                {booking.quotation && (
                  <span className="badge bg-surface-subtle text-navy-800">
                    Version {booking.quotation.version} • {booking.quotation.approvalStatus.toUpperCase()}
                  </span>
                )}
              </div>

              {!booking.quotation ? (
                <p className="text-sm text-slate-500">
                  No quotation submitted yet. After diagnosing your laptop at the shop, the technician will send
                  an itemised quote here for your approval.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl bg-surface-muted p-4 text-sm">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Diagnosis</div>
                    <p className="mt-1 text-navy-900">{booking.quotation.diagnosis}</p>
                  </div>

                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4 text-sm">
                    <div className="flex justify-between py-2.5">
                      <span className="text-slate-600">Parts cost ({booking.quotation.partType})</span>
                      <span className="font-medium text-navy-950">{formatINR(booking.quotation.partsCost)}</span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-slate-600">Labour cost</span>
                      <span className="font-medium text-navy-950">{formatINR(booking.quotation.labourCost)}</span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-slate-600">Diagnosis fee</span>
                      <span className="font-medium text-navy-950">{formatINR(booking.quotation.diagnosisFee)}</span>
                    </div>
                    <div className="flex justify-between py-3 text-base font-bold text-navy-950">
                      <span>Final Repair Amount</span>
                      <span>{formatINR(booking.quotation.finalAmount)}</span>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 text-xs">
                    <div className="rounded-xl border border-slate-200 p-3">
                      <div className="font-semibold text-slate-500">Est. Completion</div>
                      <div className="mt-1 font-semibold text-navy-950">
                        {booking.quotation.estimatedCompletionDate}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3">
                      <div className="font-semibold text-slate-500">Workmanship Warranty</div>
                      <div className="mt-1 font-semibold text-navy-950">
                        {booking.quotation.workmanshipWarranty}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3">
                      <div className="font-semibold text-slate-500">Parts Warranty</div>
                      <div className="mt-1 font-semibold text-navy-950">{booking.quotation.partsWarranty}</div>
                    </div>
                  </div>

                  {booking.quotation.notes && (
                    <p className="text-xs text-slate-600">
                      <strong>Notes:</strong> {booking.quotation.notes}
                    </p>
                  )}

                  {booking.quotation.approvalStatus === 'pending' && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3">
                      <p className="text-xs font-semibold text-amber-900">
                        Your approval is mandatory before repair work starts or continues.
                      </p>
                      <input
                        className="input bg-white"
                        placeholder="Optional note or reason for approval/rejection..."
                        value={decisionNote}
                        onChange={(e) => setDecisionNote(e.target.value)}
                      />
                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => handleQuotationDecision('approved')}
                          disabled={actionBusy}
                          className="btn-success"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve Quotation
                        </button>
                        <button
                          onClick={() => handleQuotationDecision('rejected')}
                          disabled={actionBusy}
                          className="btn-danger"
                        >
                          <XCircle className="h-4 w-4" />
                          Reject Quotation
                        </button>
                        <button
                          type="button"
                          onClick={() => setEmiOpen(true)}
                          className="btn-secondary"
                        >
                          <CreditCard className="h-4 w-4 text-brand-500" />
                          Enquire About EMI
                        </button>
                      </div>
                      <p className="text-[11px] text-amber-800">
                        Repair Now. Pay Later. Financing availability subject to partner approval.
                      </p>
                    </div>
                  )}

                  {booking.quotation.approvalStatus === 'approved' && (
                    <Alert type="success">
                      You approved quotation v{booking.quotation.version} on{' '}
                      {formatDateTime(booking.quotation.customerDecisionAt)}.
                    </Alert>
                  )}
                  {booking.quotation.approvalStatus === 'rejected' && (
                    <Alert type="warning">
                      You declined quotation v{booking.quotation.version}. The technician may submit a revised
                      quotation for renewed approval.
                    </Alert>
                  )}
                </div>
              )}
            </div>

            {/* Warranty Record */}
            {booking.warrantyRecord && (
              <div className="card p-6 space-y-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-navy-950">
                  <ShieldCheck className="h-4 w-4 text-success-600" />
                  Digital Warranty Record
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 text-sm">
                  <div className="rounded-xl bg-success-50/70 p-3.5">
                    <div className="text-xs font-semibold text-success-700">Workmanship Warranty</div>
                    <div className="mt-1 font-semibold text-navy-950">
                      {booking.warrantyRecord.workmanshipWarranty}
                    </div>
                  </div>
                  <div className="rounded-xl bg-success-50/70 p-3.5">
                    <div className="text-xs font-semibold text-success-700">Parts Warranty</div>
                    <div className="mt-1 font-semibold text-navy-950">{booking.warrantyRecord.partsWarranty}</div>
                  </div>
                </div>
                {booking.warrantyRecord.validUntil && (
                  <p className="text-xs text-slate-600">Valid until: {booking.warrantyRecord.validUntil}</p>
                )}
                {booking.warrantyRecord.terms && (
                  <p className="text-xs text-slate-600">{booking.warrantyRecord.terms}</p>
                )}
              </div>
            )}

            {/* Verified Review */}
            {booking.status === 'Completed' && (
              <div className="card p-6 space-y-4">
                <h2 className="flex items-center gap-2 text-base font-bold text-navy-950">
                  <Star className="h-4 w-4 text-amber-500" />
                  Verified Customer Review
                </h2>
                {review ? (
                  <div className="rounded-xl bg-surface-muted p-4 space-y-1.5">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-xs text-slate-500">{formatDate(review.createdAt)}</span>
                    </div>
                    <p className="text-sm text-navy-900">{review.comment}</p>
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="space-y-3">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-0.5"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`h-6 w-6 ${
                              star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      className="input"
                      required
                      minLength={5}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your honest experience with the repair shop..."
                    />
                    <button type="submit" disabled={actionBusy} className="btn-primary text-xs">
                      Submit Verified Review
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Complaints / Warranty Claims */}
            <div className="card p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold text-navy-950">
                  <AlertTriangle className="h-4 w-4 text-slate-500" />
                  Support & Warranty Claims
                </h2>
                <button
                  type="button"
                  onClick={() => setShowClaimForm((v) => !v)}
                  className="btn-secondary !py-1.5 text-xs"
                >
                  {showClaimForm ? 'Close' : 'Raise Claim / Complaint'}
                </button>
              </div>

              {showClaimForm && (
                <form onSubmit={handleClaimSubmit} className="rounded-xl bg-surface-muted p-4 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label">Type</label>
                      <select
                        className="input"
                        value={claimType}
                        onChange={(e) => setClaimType(e.target.value as 'complaint' | 'warranty_claim')}
                      >
                        <option value="warranty_claim">Warranty Claim</option>
                        <option value="complaint">Service Complaint</option>
                      </select>
                    </div>
                    <div>
                      <label className="label">Subject *</label>
                      <input
                        className="input"
                        required
                        value={claimSubject}
                        onChange={(e) => setClaimSubject(e.target.value)}
                        placeholder="Brief issue summary"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label">Details *</label>
                    <textarea
                      rows={3}
                      className="input"
                      required
                      minLength={10}
                      value={claimDesc}
                      onChange={(e) => setClaimDesc(e.target.value)}
                      placeholder="Explain what happened after the repair..."
                    />
                  </div>
                  <button type="submit" disabled={actionBusy} className="btn-primary text-xs">
                    Submit to FixMate Admin
                  </button>
                </form>
              )}

              {complaints.length > 0 && (
                <div className="divide-y divide-slate-100">
                  {complaints.map((c) => (
                    <div key={c._id} className="py-3 text-sm space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-navy-950">{c.subject}</span>
                        <StatusBadge status={c.status} />
                      </div>
                      <p className="text-xs text-slate-600">{c.description}</p>
                      {c.adminResolution && (
                        <p className="text-xs font-medium text-brand-700">
                          Admin response: {c.adminResolution}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right rail: Timeline & EMI */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="card p-6 space-y-4">
              <h2 className="text-base font-bold text-navy-950">Repair Progress Timeline</h2>
              <ol className="space-y-4 border-l-2 border-slate-200 pl-4">
                {[...(booking.statusHistory || [])].reverse().map((entry, idx) => (
                  <li key={idx} className="relative">
                    <span
                      className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ${
                        idx === 0 ? 'bg-brand-500 ring-4 ring-brand-50' : 'bg-slate-300'
                      }`}
                    />
                    <div className="text-xs font-semibold text-navy-950">{entry.status}</div>
                    {entry.note && <p className="mt-0.5 text-xs text-slate-600">{entry.note}</p>}
                    <div className="mt-0.5 text-[11px] text-slate-400">{formatDateTime(entry.timestamp)}</div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="card p-6 space-y-3">
              <h2 className="text-sm font-bold text-navy-950">EMI Enquiry</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Financing availability subject to partner approval. Enquiries are handled manually by our team.
              </p>
              <button type="button" onClick={() => setEmiOpen(true)} className="btn-secondary w-full text-xs">
                <CreditCard className="h-4 w-4 text-brand-500" />
                Submit EMI Enquiry
              </button>
              {emiEnquiries.length > 0 && (
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  {emiEnquiries.map((eq) => (
                    <div key={eq._id} className="flex items-center justify-between text-xs">
                      <span className="text-slate-600">{formatDate(eq.createdAt)}</span>
                      <StatusBadge status={eq.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      <EmiEnquiryModal
        open={emiOpen}
        onClose={() => setEmiOpen(false)}
        bookingId={booking._id}
        bookingCode={booking.bookingId}
        estimatedRepairAmount={booking.quotation?.finalAmount}
        laptopInfo={`${booking.laptopBrand} ${booking.laptopModel}`}
        onSubmitted={loadBooking}
      />
    </div>
  );
}
