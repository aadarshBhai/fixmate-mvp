import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useMeta } from '../../hooks/useMeta';
import { Booking, TechnicianProfile } from '../../types';
import { Alert, LoadingState } from '../../components/UI';

const TIME_SLOTS = [
  '10:00 AM – 12:00 PM',
  '12:00 PM – 02:00 PM',
  '02:00 PM – 04:00 PM',
  '04:00 PM – 06:00 PM',
  '06:00 PM – 08:00 PM',
];

export function RepairRequestPage() {
  const { technicianId } = useParams<{ technicianId?: string }>();
  const { user } = useAuth();
  const { meta } = useMeta();
  const navigate = useNavigate();

  const [technicians, setTechnicians] = useState<TechnicianProfile[]>([]);
  const [loadingTechs, setLoadingTechs] = useState(true);

  const [selectedTechId, setSelectedTechId] = useState(technicianId || '');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [area, setArea] = useState(user?.area || '');
  const [laptopBrand, setLaptopBrand] = useState('');
  const [laptopModel, setLaptopModel] = useState('');
  const [repairCategory, setRepairCategory] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setLoadingTechs(true);
    apiRequest<{ technicians: TechnicianProfile[] }>('/technicians?city=Bengaluru')
      .then((res) => {
        setTechnicians(res.technicians.filter((t) => t.isAcceptingBookings));
      })
      .catch(() => setTechnicians([]))
      .finally(() => setLoadingTechs(false));
  }, []);

  useEffect(() => {
    if (technicianId) setSelectedTechId(technicianId);
  }, [technicianId]);

  const selectedTech = technicians.find((t) => t._id === selectedTechId);

  const minDate = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!selectedTechId) {
      setError('Please select a verified technician.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ booking: Booking; message: string }>('/customer/bookings', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          city: 'Bengaluru',
          area,
          laptopBrand,
          laptopModel,
          repairCategory,
          problemDescription,
          preferredDate,
          preferredTime,
          technicianProfileId: selectedTechId,
        }),
      });
      setCreatedBooking(res.booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit repair request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdBooking) {
    const tech =
      typeof createdBooking.technicianProfileId === 'object' ? createdBooking.technicianProfileId : null;
    return (
      <div className="bg-surface-muted min-h-[80vh] py-12 px-4">
        <div className="mx-auto max-w-xl">
          <div className="card p-7 sm:p-9 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-success-50 text-success-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy-950">Repair Request Submitted</h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Your booking has been sent to the selected repair shop for confirmation.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-surface-muted p-5 text-left space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Booking ID</span>
                <span className="font-mono text-base font-bold text-brand-600">{createdBooking.bookingId}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Status</span>
                <span className="font-semibold text-navy-950">{createdBooking.status}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Laptop</span>
                <span className="font-medium text-navy-950">
                  {createdBooking.laptopBrand} {createdBooking.laptopModel}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Preferred Visit</span>
                <span className="font-medium text-navy-950">
                  {createdBooking.preferredDate} • {createdBooking.preferredTime}
                </span>
              </div>
              {tech?.shopName && (
                <div className="border-t border-slate-200 pt-2.5">
                  <div className="text-xs font-semibold text-slate-500">Selected Shop (Visit in person)</div>
                  <div className="font-semibold text-navy-950">{tech.shopName}</div>
                  {tech.shopAddress && <div className="text-xs text-slate-600">{tech.shopAddress}</div>}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button onClick={() => navigate(`/bookings/${createdBooking._id}`)} className="btn-primary">
                Track Booking
              </button>
              <Link to="/customer/dashboard" className="btn-secondary">
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-muted min-h-[80vh] py-10 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          to={technicianId ? `/technicians/${technicianId}` : '/technicians'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Shop Visit Booking</p>
          <h1 className="mt-1 text-2xl font-bold text-navy-950 sm:text-3xl">Submit Laptop Repair Request</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Book a walk-in appointment at a verified Bengaluru repair shop. No pickup or delivery is included in
            this pilot.
          </p>
        </div>

        {loadingTechs ? (
          <LoadingState label="Loading verified technicians..." />
        ) : technicians.length === 0 ? (
          <Alert type="warning">
            No approved technicians are currently accepting bookings. Please check back soon as FixMate verifies
            Bengaluru repair shops.
          </Alert>
        ) : (
          <div className="card p-6 sm:p-8">
            {error && <Alert type="error" className="mb-5">{error}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-7">
              {/* Technician Selection */}
              <section className="space-y-3">
                <h2 className="border-b border-slate-100 pb-2 text-base font-bold text-navy-950">
                  1. Selected Technician
                </h2>
                <div>
                  <label className="label">Verified Repair Shop *</label>
                  <select
                    className="input"
                    value={selectedTechId}
                    onChange={(e) => setSelectedTechId(e.target.value)}
                    required
                  >
                    <option value="">Select a verified technician...</option>
                    {technicians.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.shopName} — {t.area} ({t.ownerName})
                      </option>
                    ))}
                  </select>
                </div>
                {selectedTech && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-surface-muted p-3.5 text-xs text-slate-600">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                    <div>
                      <div className="font-semibold text-navy-950">{selectedTech.shopName}</div>
                      <div>{selectedTech.shopAddress}</div>
                      <div className="mt-0.5 text-slate-500">
                        Hours: {selectedTech.workingHours?.days} ({selectedTech.workingHours?.openTime} –{' '}
                        {selectedTech.workingHours?.closeTime})
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* Customer Contact */}
              <section className="space-y-4">
                <h2 className="border-b border-slate-100 pb-2 text-base font-bold text-navy-950">
                  2. Your Contact Details
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Customer Name *</label>
                    <input className="input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Phone *</label>
                    <input className="input" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Email *</label>
                    <input
                      type="email"
                      className="input"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Your Bengaluru Area *</label>
                    <select className="input" value={area} onChange={(e) => setArea(e.target.value)} required>
                      <option value="">Select area</option>
                      {meta.areas.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* Laptop & Issue */}
              <section className="space-y-4">
                <h2 className="border-b border-slate-100 pb-2 text-base font-bold text-navy-950">
                  3. Laptop & Repair Issue
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Laptop Brand *</label>
                    <select className="input" value={laptopBrand} onChange={(e) => setLaptopBrand(e.target.value)} required>
                      <option value="">Select brand</option>
                      {meta.brands.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Laptop Model *</label>
                    <input
                      className="input"
                      value={laptopModel}
                      onChange={(e) => setLaptopModel(e.target.value)}
                      required
                      placeholder="e.g. ThinkPad E14 Gen 4, MacBook Air M1"
                    />
                  </div>
                </div>
                <div>
                  <label className="label">Repair Category *</label>
                  <select
                    className="input"
                    value={repairCategory}
                    onChange={(e) => setRepairCategory(e.target.value)}
                    required
                  >
                    <option value="">Select repair category</option>
                    {meta.categories.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Problem Description *</label>
                  <textarea
                    rows={4}
                    className="input"
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                    required
                    minLength={10}
                    placeholder="Describe symptoms, when the issue started, and any visible damage or recent spills..."
                  />
                </div>
              </section>

              {/* Appointment */}
              <section className="space-y-4">
                <h2 className="border-b border-slate-100 pb-2 text-base font-bold text-navy-950">
                  4. Preferred Shop Visit Slot
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Preferred Date *</label>
                    <input
                      type="date"
                      min={minDate}
                      className="input"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Preferred Time Slot *</label>
                    <select
                      className="input"
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      required
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-surface-muted px-4 py-3 text-xs text-slate-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success-600" />
                <p>
                  No upfront repair charge here. After shop inspection, the technician sends an itemised quotation
                  for your mandatory approval before starting any repair work.
                </p>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
                <Calendar className="h-4 w-4" />
                {submitting ? 'Submitting Request...' : 'Confirm Repair Request'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
