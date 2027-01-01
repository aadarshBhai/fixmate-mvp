import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FileText,
  ImagePlus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  Wrench,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useMeta } from '../../hooks/useMeta';
import { Booking, PartType, Review, ServiceItem, TechnicianProfile } from '../../types';
import { formatDate, formatINR } from '../../lib/format';
import { Alert, EmptyState, LoadingState, StatCard, StatusBadge } from '../../components/UI';

type TechTab = 'bookings' | 'profile' | 'reviews';

export function TechnicianDashboardPage() {
  const { refreshSession } = useAuth();
  const { meta } = useMeta();

  const [tab, setTab] = useState<TechTab>('bookings');
  const [profile, setProfile] = useState<TechnicianProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState({
    newRequests: 0,
    activeBookings: 0,
    awaitingApproval: 0,
    completedRepairs: 0,
    ratingAverage: null as number | null,
    reviewCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Booking workspace states
  const [diagnosisInput, setDiagnosisInput] = useState('');
  const [qDiagnosis, setQDiagnosis] = useState('');
  const [qPartsCost, setQPartsCost] = useState('0');
  const [qLabourCost, setQLabourCost] = useState('0');
  const [qDiagFee, setQDiagFee] = useState('0');
  const [qPartType, setQPartType] = useState<PartType>('Original');
  const [qEstDate, setQEstDate] = useState('');
  const [qWorkWarranty, setQWorkWarranty] = useState('30 days');
  const [qPartsWarranty, setQPartsWarranty] = useState('90 days');
  const [qNotes, setQNotes] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const [wWork, setWWork] = useState('');
  const [wParts, setWParts] = useState('');
  const [wValidUntil, setWValidUntil] = useState('');
  const [wTerms, setWTerms] = useState('');
  const [busy, setBusy] = useState(false);

  // Profile editor states
  const [editProfile, setEditProfile] = useState<Partial<TechnicianProfile>>({});
  const [newService, setNewService] = useState<ServiceItem>({
    name: '',
    category: 'Screen replacement',
    indicativeMinPrice: undefined,
    indicativeMaxPrice: undefined,
    description: '',
  });
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [profRes, sumRes, bookRes, revRes] = await Promise.all([
        apiRequest<{ profile: TechnicianProfile }>('/technician/profile'),
        apiRequest<typeof summary & { approvalStatus: string }>('/technician/summary'),
        apiRequest<{ bookings: Booking[] }>('/technician/bookings'),
        apiRequest<{ reviews: Review[]; ratingAverage: number | null; reviewCount: number }>('/technician/reviews'),
      ]);
      setProfile(profRes.profile);
      setEditProfile(profRes.profile);
      setSummary(sumRes);
      setBookings(bookRes.bookings);
      setReviews(revRes.reviews);
      setSelectedBooking((prev) =>
        prev ? bookRes.bookings.find((b) => b._id === prev._id) || null : null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openBooking = (b: Booking) => {
    setSelectedBooking(b);
    setDiagnosisInput(b.diagnosisNotes || '');
    setQDiagnosis(b.quotation?.diagnosis || b.diagnosisNotes || '');
    setQPartsCost(String(b.quotation?.partsCost ?? 0));
    setQLabourCost(String(b.quotation?.labourCost ?? 0));
    setQDiagFee(String(b.quotation?.diagnosisFee ?? 0));
    setQPartType(b.quotation?.partType || 'Original');
    setQEstDate(b.quotation?.estimatedCompletionDate || '');
    setQWorkWarranty(b.quotation?.workmanshipWarranty || '30 days');
    setQPartsWarranty(b.quotation?.partsWarranty || '90 days');
    setQNotes(b.quotation?.notes || '');
    setNextStatus(b.status);
    setStatusNote('');
    setWWork(b.warrantyRecord?.workmanshipWarranty || b.quotation?.workmanshipWarranty || '');
    setWParts(b.warrantyRecord?.partsWarranty || b.quotation?.partsWarranty || '');
    setWValidUntil(b.warrantyRecord?.validUntil || '');
    setWTerms(b.warrantyRecord?.terms || '');
  };

  const handleAccept = async (bookingId: string, confirmAppointment: boolean) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest<{ message: string }>(`/technician/bookings/${bookingId}/accept`, {
        method: 'POST',
        body: JSON.stringify({ confirmAppointment }),
      });
      setNotice(res.message);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async (bookingId: string) => {
    const reason = window.prompt('Optional reason for declining this booking request:');
    if (reason === null) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest<{ message: string }>(`/technician/bookings/${bookingId}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      setNotice(res.message);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDiagnosis = async () => {
    if (!selectedBooking) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest<{ message: string }>(`/technician/bookings/${selectedBooking._id}/diagnosis`, {
        method: 'PUT',
        body: JSON.stringify({ diagnosisNotes: diagnosisInput }),
      });
      setNotice(res.message);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save diagnosis.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest<{ message: string }>(`/technician/bookings/${selectedBooking._id}/quotation`, {
        method: 'POST',
        body: JSON.stringify({
          diagnosis: qDiagnosis,
          partsCost: Number(qPartsCost || 0),
          labourCost: Number(qLabourCost || 0),
          diagnosisFee: Number(qDiagFee || 0),
          partType: qPartType,
          estimatedCompletionDate: qEstDate,
          workmanshipWarranty: qWorkWarranty,
          partsWarranty: qPartsWarranty,
          notes: qNotes,
        }),
      });
      setNotice(res.message);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit quotation.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedBooking || !nextStatus) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest<{ message: string }>(`/technician/bookings/${selectedBooking._id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus, note: statusNote }),
      });
      setNotice(res.message);
      setStatusNote('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveWarranty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest<{ message: string }>(`/technician/bookings/${selectedBooking._id}/warranty`, {
        method: 'PUT',
        body: JSON.stringify({
          workmanshipWarranty: wWork,
          partsWarranty: wParts,
          validUntil: wValidUntil,
          terms: wTerms,
        }),
      });
      setNotice(res.message);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save warranty.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest<{ profile: TechnicianProfile; message: string }>('/technician/profile', {
        method: 'PUT',
        body: JSON.stringify({
          ownerName: editProfile.ownerName,
          shopName: editProfile.shopName,
          shopAddress: editProfile.shopAddress,
          area: editProfile.area,
          pincode: editProfile.pincode,
          landmark: editProfile.landmark,
          contactPhone: editProfile.contactPhone,
          experienceYears: Number(editProfile.experienceYears ?? 0),
          bio: editProfile.bio,
          supportedBrands: editProfile.supportedBrands,
          specialisations: editProfile.specialisations,
          services: editProfile.services,
          workingHours: editProfile.workingHours,
          warrantySummary: editProfile.warrantySummary,
          isAcceptingBookings: editProfile.isAcceptingBookings,
        }),
      });
      setProfile(res.profile);
      setEditProfile(res.profile);
      setNotice(res.message);
      await refreshSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setBusy(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');
    setNotice('');
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('photos', f));
      const res = await apiRequest<{ profile: TechnicianProfile; message: string }>('/technician/profile/photos', {
        method: 'POST',
        body: fd,
      });
      setProfile(res.profile);
      setEditProfile(res.profile);
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeletePhoto = async (photoUrl: string) => {
    setError('');
    try {
      const res = await apiRequest<{ profile: TechnicianProfile; message: string }>('/technician/profile/photos', {
        method: 'DELETE',
        body: JSON.stringify({ photoUrl }),
      });
      setProfile(res.profile);
      setEditProfile(res.profile);
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove photo.');
    }
  };

  const addServiceRow = () => {
    if (!newService.name.trim()) return;
    const current = editProfile.services || [];
    setEditProfile({
      ...editProfile,
      services: [
        ...current,
        {
          name: newService.name.trim(),
          category: newService.category,
          indicativeMinPrice: newService.indicativeMinPrice,
          indicativeMaxPrice: newService.indicativeMaxPrice,
          description: newService.description?.trim(),
        },
      ],
    });
    setNewService({
      name: '',
      category: meta.categories[0]?.name || 'Screen replacement',
      indicativeMinPrice: undefined,
      indicativeMaxPrice: undefined,
      description: '',
    });
  };

  const toggleMulti = (field: 'supportedBrands' | 'specialisations', val: string) => {
    const current = (editProfile[field] as string[]) || [];
    const next = current.includes(val) ? current.filter((x) => x !== val) : [...current, val];
    setEditProfile({ ...editProfile, [field]: next });
  };

  const quoteTotal = Number(qPartsCost || 0) + Number(qLabourCost || 0) + Number(qDiagFee || 0);

  if (loading) {
    return (
      <div className="container-page py-20">
        <LoadingState label="Loading technician portal..." />
      </div>
    );
  }

  return (
    <div className="bg-surface-muted min-h-[80vh] py-8 sm:py-10">
      <div className="container-page space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Technician Portal</p>
            <h1 className="mt-1 text-2xl font-bold text-navy-950 sm:text-3xl">
              {profile?.shopName || 'Your Repair Shop'}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
              <span>{profile?.area}, Bengaluru</span>
              {profile && <StatusBadge status={profile.approvalStatus} />}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              className="btn-secondary !py-2 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Status
            </button>
            {profile?.approvalStatus === 'approved' && (
              <Link
                to={`/technicians/${profile._id}`}
                className="btn-primary !py-2 text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View Public Profile
              </Link>
            )}
          </div>
        </div>

        {/* Approval status banner */}
        {profile?.approvalStatus === 'approved' && (
          <Alert type="success">
            <strong>Approved & Live:</strong> Your shop profile is verified by FixMate Admin and is now visible to
            customers searching Bengaluru laptop repair technicians.
          </Alert>
        )}
        {profile?.approvalStatus === 'pending' && (
          <Alert type="warning">
            <strong>Pending Admin Verification:</strong> Your shop profile is under review by the FixMate team.
            Complete your services and upload shop photos below while you wait. Profiles cannot be self-approved
            and appear publicly only after admin approval.
          </Alert>
        )}
        {profile?.approvalStatus === 'rejected' && (
          <Alert type="error">
            <strong>Application Rejected:</strong> {profile.rejectionReason || 'Please contact FixMate support.'}
          </Alert>
        )}
        {profile?.approvalStatus === 'suspended' && (
          <Alert type="error">
            <strong>Profile Suspended:</strong> {profile.suspensionReason || 'Your listing is currently paused by admin.'}
          </Alert>
        )}

        {error && <Alert type="error">{error}</Alert>}
        {notice && <Alert type="success">{notice}</Alert>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="New Requests" value={summary.newRequests} icon={ClipboardList} />
          <StatCard label="Active Repairs" value={summary.activeBookings} icon={Wrench} />
          <StatCard label="Awaiting Quote Approval" value={summary.awaitingApproval} icon={FileText} />
          <StatCard
            label="Completed Repairs"
            value={summary.completedRepairs}
            icon={CheckCircle2}
            sublabel={
              summary.reviewCount > 0 && summary.ratingAverage !== null
                ? `${summary.ratingAverage.toFixed(1)}★ (${summary.reviewCount} verified)`
                : 'No verified reviews yet'
            }
          />
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { key: 'bookings', label: `Repair Bookings (${bookings.length})`, icon: ClipboardList },
            { key: 'profile', label: 'Shop Profile & Photos', icon: Store },
            { key: 'reviews', label: `Verified Reviews (${reviews.length})`, icon: Star },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key as TechTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                tab === item.key
                  ? 'bg-navy-950 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:text-navy-950'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'bookings' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Bookings list */}
            <div className="lg:col-span-5 space-y-3">
              {bookings.length === 0 ? (
                <EmptyState
                  icon={Clock}
                  title="No repair requests yet"
                  description="Once your shop profile is approved and customers book appointments, incoming requests will appear here."
                />
              ) : (
                bookings.map((b) => (
                  <button
                    key={b._id}
                    type="button"
                    onClick={() => openBooking(b)}
                    className={`card w-full p-4 text-left transition-all ${
                      selectedBooking?._id === b._id
                        ? 'ring-2 ring-brand-500 border-brand-500'
                        : 'hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-brand-600">{b.bookingId}</span>
                      <StatusBadge status={b.status} />
                    </div>
                    <div className="mt-1.5 text-sm font-bold text-navy-950">
                      {b.laptopBrand} {b.laptopModel}
                    </div>
                    <div className="text-xs text-slate-600">{b.repairCategory}</div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{b.customerName}</span>
                      <span>{b.preferredDate}</span>
                    </div>
                  </button>
                ))
              )}
            </div>

            {/* Selected booking workspace */}
            <div className="lg:col-span-7">
              {!selectedBooking ? (
                <div className="card p-10 text-center text-sm text-slate-500">
                  Select a booking from the left to inspect details, accept/reject, record diagnosis, submit
                  quotations, or update warranty details.
                </div>
              ) : (
                <div className="card p-6 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-600">
                          {selectedBooking.bookingId}
                        </span>
                        <StatusBadge status={selectedBooking.status} />
                      </div>
                      <h2 className="mt-1 text-lg font-bold text-navy-950">
                        {selectedBooking.laptopBrand} {selectedBooking.laptopModel}
                      </h2>
                      <p className="text-xs text-slate-600">
                        {selectedBooking.customerName} • {selectedBooking.customerPhone} •{' '}
                        {selectedBooking.customerEmail}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Visit slot: {selectedBooking.preferredDate} ({selectedBooking.preferredTime})
                      </p>
                    </div>
                    {selectedBooking.status === 'Request Submitted' && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => handleAccept(selectedBooking._id, true)}
                          disabled={busy}
                          className="btn-success !py-1.5 text-xs"
                        >
                          Accept & Confirm
                        </button>
                        <button
                          onClick={() => handleReject(selectedBooking._id)}
                          disabled={busy}
                          className="btn-danger !py-1.5 text-xs"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-surface-muted p-4 text-sm text-slate-700">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Customer Problem Description
                    </div>
                    <p className="mt-1">{selectedBooking.problemDescription}</p>
                  </div>

                  {/* Diagnosis */}
                  <div className="space-y-2">
                    <label className="label">Diagnosis Notes</label>
                    <textarea
                      rows={2}
                      className="input"
                      value={diagnosisInput}
                      onChange={(e) => setDiagnosisInput(e.target.value)}
                      placeholder="Record your inspection findings..."
                    />
                    <button
                      type="button"
                      onClick={handleSaveDiagnosis}
                      disabled={busy}
                      className="btn-secondary !py-1.5 text-xs"
                    >
                      Save Diagnosis
                    </button>
                  </div>

                  {/* Quotation Form */}
                  {!['Completed', 'Cancelled'].includes(selectedBooking.status) && (
                    <form
                      onSubmit={handleSubmitQuotation}
                      className="rounded-2xl border border-slate-200 bg-surface-muted/60 p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-navy-950">
                          {selectedBooking.quotation
                            ? `Revise Quotation (Current v${selectedBooking.quotation.version} — ${selectedBooking.quotation.approvalStatus})`
                            : 'Submit Itemised Quotation'}
                        </h3>
                        <span className="text-sm font-bold text-brand-600">{formatINR(quoteTotal)}</span>
                      </div>

                      {selectedBooking.quotation && (
                        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                          Updating this quotation creates a new version and requires renewed customer approval
                          before repair proceeds.
                        </p>
                      )}

                      <div>
                        <label className="label">Diagnosis Summary *</label>
                        <textarea
                          rows={2}
                          className="input bg-white"
                          required
                          value={qDiagnosis}
                          onChange={(e) => setQDiagnosis(e.target.value)}
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-4">
                        <div>
                          <label className="label">Parts Cost *</label>
                          <input
                            type="number"
                            min="0"
                            className="input bg-white"
                            required
                            value={qPartsCost}
                            onChange={(e) => setQPartsCost(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="label">Labour Cost *</label>
                          <input
                            type="number"
                            min="0"
                            className="input bg-white"
                            required
                            value={qLabourCost}
                            onChange={(e) => setQLabourCost(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="label">Diagnosis Fee</label>
                          <input
                            type="number"
                            min="0"
                            className="input bg-white"
                            value={qDiagFee}
                            onChange={(e) => setQDiagFee(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="label">Part Type *</label>
                          <select
                            className="input bg-white"
                            value={qPartType}
                            onChange={(e) => setQPartType(e.target.value as PartType)}
                          >
                            <option value="Original">Original</option>
                            <option value="Compatible">Compatible</option>
                            <option value="Refurbished">Refurbished</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="label">Est. Completion *</label>
                          <input
                            type="date"
                            className="input bg-white"
                            required
                            value={qEstDate}
                            onChange={(e) => setQEstDate(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="label">Workmanship Warranty *</label>
                          <input
                            className="input bg-white"
                            required
                            value={qWorkWarranty}
                            onChange={(e) => setQWorkWarranty(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="label">Parts Warranty *</label>
                          <input
                            className="input bg-white"
                            required
                            value={qPartsWarranty}
                            onChange={(e) => setQPartsWarranty(e.target.value)}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="label">Additional Notes</label>
                        <input
                          className="input bg-white"
                          value={qNotes}
                          onChange={(e) => setQNotes(e.target.value)}
                          placeholder="Optional part details or remarks"
                        />
                      </div>

                      <button type="submit" disabled={busy} className="btn-primary text-xs">
                        {selectedBooking.quotation ? 'Send Revised Quotation for Approval' : 'Submit Quotation'}
                      </button>
                    </form>
                  )}

                  {/* Status Update */}
                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <h3 className="text-sm font-bold text-navy-950">Update Repair Status</h3>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <select
                        className="input sm:col-span-1"
                        value={nextStatus}
                        onChange={(e) => setNextStatus(e.target.value)}
                      >
                        {meta.bookingStatuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <input
                        className="input sm:col-span-2"
                        placeholder="Optional status update note for customer..."
                        value={statusNote}
                        onChange={(e) => setStatusNote(e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleUpdateStatus}
                      disabled={busy}
                      className="btn-secondary !py-1.5 text-xs"
                    >
                      Save Status
                    </button>
                  </div>

                  {/* Warranty Record */}
                  <form onSubmit={handleSaveWarranty} className="space-y-3 border-t border-slate-100 pt-4">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-navy-950">
                      <ShieldCheck className="h-4 w-4 text-success-600" />
                      Warranty Information
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        className="input"
                        required
                        placeholder="Workmanship warranty"
                        value={wWork}
                        onChange={(e) => setWWork(e.target.value)}
                      />
                      <input
                        className="input"
                        required
                        placeholder="Parts warranty"
                        value={wParts}
                        onChange={(e) => setWParts(e.target.value)}
                      />
                      <input
                        type="date"
                        className="input"
                        value={wValidUntil}
                        onChange={(e) => setWValidUntil(e.target.value)}
                      />
                    </div>
                    <input
                      className="input"
                      placeholder="Warranty terms or exclusions..."
                      value={wTerms}
                      onChange={(e) => setWTerms(e.target.value)}
                    />
                    <button type="submit" disabled={busy} className="btn-secondary !py-1.5 text-xs">
                      Save Warranty Record
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'profile' && profile && (
          <div className="space-y-6">
            {/* Photos */}
            <div className="card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-navy-950">Shop Photographs</h2>
                  <p className="text-xs text-slate-500">Upload up to 6 clear photos (JPEG, PNG, or WebP, max 5 MB each).</p>
                </div>
                <label className="btn-secondary cursor-pointer text-xs">
                  <ImagePlus className="h-4 w-4 text-brand-500" />
                  {uploading ? 'Uploading...' : 'Upload Photos'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={handlePhotoUpload}
                    disabled={uploading || (profile.shopPhotos?.length || 0) >= 6}
                  />
                </label>
              </div>
              {profile.shopPhotos?.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {profile.shopPhotos.map((url) => (
                    <div key={url} className="group relative overflow-hidden rounded-xl border border-slate-200">
                      <img src={url} alt="Shop" className="h-28 w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(url)}
                        className="absolute right-1.5 top-1.5 rounded-lg bg-navy-950/80 p-1 text-white opacity-90 hover:bg-red-600"
                        aria-label="Delete photo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No shop photographs uploaded yet.</p>
              )}
            </div>

            {/* Editable Profile Form */}
            <form onSubmit={handleSaveProfile} className="card p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <h2 className="text-base font-bold text-navy-950">Business Profile Details</h2>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900">
                  <input
                    type="checkbox"
                    checked={Boolean(editProfile.isAcceptingBookings)}
                    onChange={(e) => setEditProfile({ ...editProfile, isAcceptingBookings: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-brand-500"
                  />
                  Accepting new bookings
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Shop Name</label>
                  <input
                    className="input"
                    value={editProfile.shopName || ''}
                    onChange={(e) => setEditProfile({ ...editProfile, shopName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Owner Name</label>
                  <input
                    className="input"
                    value={editProfile.ownerName || ''}
                    onChange={(e) => setEditProfile({ ...editProfile, ownerName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Area</label>
                  <select
                    className="input"
                    value={editProfile.area || ''}
                    onChange={(e) => setEditProfile({ ...editProfile, area: e.target.value })}
                  >
                    {meta.areas.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={editProfile.experienceYears ?? 0}
                    onChange={(e) => setEditProfile({ ...editProfile, experienceYears: Number(e.target.value) })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Shop Address</label>
                  <textarea
                    rows={2}
                    className="input"
                    value={editProfile.shopAddress || ''}
                    onChange={(e) => setEditProfile({ ...editProfile, shopAddress: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Bio</label>
                  <textarea
                    rows={2}
                    className="input"
                    value={editProfile.bio || ''}
                    onChange={(e) => setEditProfile({ ...editProfile, bio: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="label">Supported Brands</label>
                <div className="flex flex-wrap gap-2">
                  {meta.brands.map((b) => {
                    const active = (editProfile.supportedBrands || []).includes(b);
                    return (
                      <button
                        type="button"
                        key={b}
                        onClick={() => toggleMulti('supportedBrands', b)}
                        className={`rounded-xl border px-3 py-1 text-xs font-semibold ${
                          active
                            ? 'border-brand-500 bg-brand-50 text-brand-700'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="label">Repair Specialisations</label>
                <div className="flex flex-wrap gap-2">
                  {meta.categories.map((c) => {
                    const active = (editProfile.specialisations || []).includes(c.name);
                    return (
                      <button
                        type="button"
                        key={c.slug}
                        onClick={() => toggleMulti('specialisations', c.name)}
                        className={`rounded-xl border px-3 py-1 text-xs font-semibold ${
                          active
                            ? 'border-brand-500 bg-brand-50 text-brand-700'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Services & Indicative Prices */}
              <div className="space-y-3 border-t border-slate-100 pt-5">
                <label className="label">Services & Indicative Price Ranges (Optional)</label>
                {(editProfile.services || []).map((svc, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-surface-muted px-4 py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-navy-950">{svc.name}</span>{' '}
                      <span className="text-xs text-slate-500">({svc.category})</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-slate-700">
                        {svc.indicativeMinPrice !== undefined ? formatINR(svc.indicativeMinPrice) : '—'} –{' '}
                        {svc.indicativeMaxPrice !== undefined ? formatINR(svc.indicativeMaxPrice) : '—'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditProfile({
                            ...editProfile,
                            services: (editProfile.services || []).filter((_, i) => i !== idx),
                          })
                        }
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="grid gap-2 sm:grid-cols-12">
                  <input
                    className="input sm:col-span-4"
                    placeholder="Service name (e.g. FHD Screen)"
                    value={newService.name}
                    onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                  />
                  <select
                    className="input sm:col-span-3"
                    value={newService.category}
                    onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                  >
                    {meta.categories.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0"
                    className="input sm:col-span-2"
                    placeholder="Min ₹"
                    value={newService.indicativeMinPrice ?? ''}
                    onChange={(e) =>
                      setNewService({
                        ...newService,
                        indicativeMinPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                  />
                  <input
                    type="number"
                    min="0"
                    className="input sm:col-span-2"
                    placeholder="Max ₹"
                    value={newService.indicativeMaxPrice ?? ''}
                    onChange={(e) =>
                      setNewService({
                        ...newService,
                        indicativeMaxPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                  />
                  <button
                    type="button"
                    onClick={addServiceRow}
                    className="btn-secondary sm:col-span-1 !px-2"
                    title="Add service"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 border-t border-slate-100 pt-5">
                <div>
                  <label className="label">Working Days</label>
                  <input
                    className="input"
                    value={editProfile.workingHours?.days || ''}
                    onChange={(e) =>
                      setEditProfile({
                        ...editProfile,
                        workingHours: {
                          days: e.target.value,
                          openTime: editProfile.workingHours?.openTime || '10:00',
                          closeTime: editProfile.workingHours?.closeTime || '20:00',
                          notes: editProfile.workingHours?.notes || '',
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="label">Open Time</label>
                  <input
                    type="time"
                    className="input"
                    value={editProfile.workingHours?.openTime || '10:00'}
                    onChange={(e) =>
                      setEditProfile({
                        ...editProfile,
                        workingHours: {
                          days: editProfile.workingHours?.days || 'Mon – Sat',
                          openTime: e.target.value,
                          closeTime: editProfile.workingHours?.closeTime || '20:00',
                          notes: editProfile.workingHours?.notes || '',
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="label">Close Time</label>
                  <input
                    type="time"
                    className="input"
                    value={editProfile.workingHours?.closeTime || '20:00'}
                    onChange={(e) =>
                      setEditProfile({
                        ...editProfile,
                        workingHours: {
                          days: editProfile.workingHours?.days || 'Mon – Sat',
                          openTime: editProfile.workingHours?.openTime || '10:00',
                          closeTime: e.target.value,
                          notes: editProfile.workingHours?.notes || '',
                        },
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="label">Warranty Summary</label>
                <input
                  className="input"
                  value={editProfile.warrantySummary || ''}
                  onChange={(e) => setEditProfile({ ...editProfile, warrantySummary: e.target.value })}
                />
              </div>

              <button type="submit" disabled={busy} className="btn-primary">
                {busy ? 'Saving...' : 'Save Shop Profile'}
              </button>
            </form>
          </div>
        )}

        {tab === 'reviews' &&
          (reviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No verified customer reviews yet"
              description="Verified reviews appear here once customers complete bookings at your shop."
            />
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r._id} className="card p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-navy-950">{r.customerName}</span>
                      <span className="font-mono text-xs text-slate-500">{r.bookingCode}</span>
                    </div>
                    <span className="text-xs text-slate-500">{formatDate(r.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700">{r.comment}</p>
                </div>
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
