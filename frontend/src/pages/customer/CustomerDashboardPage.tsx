import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileText,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Store,
  Wrench,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Booking, Complaint, EmiEnquiry, TechnicianProfile } from '../../types';
import { formatDate, formatINR } from '../../lib/format';
import { Alert, EmptyState, LoadingState, StatCard, StatusBadge, VerifiedBadge } from '../../components/UI';
import { EmiEnquiryModal } from '../../components/EmiEnquiryModal';

type TabKey = 'bookings' | 'warranties' | 'emi' | 'claims';

export function CustomerDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<TabKey>('bookings');
  const [summary, setSummary] = useState({
    totalBookings: 0,
    activeBookings: 0,
    pendingApprovals: 0,
    completedBookings: 0,
    warrantiesCount: 0,
    emiCount: 0,
  });
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [warranties, setWarranties] = useState<Booking[]>([]);
  const [enquiries, setEnquiries] = useState<EmiEnquiry[]>([]);
  const [claims, setClaims] = useState<Complaint[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [emiOpen, setEmiOpen] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [sumRes, bookRes, warRes, emiRes, claimRes, techRes] = await Promise.all([
        apiRequest<typeof summary>('/customer/summary'),
        apiRequest<{ bookings: Booking[] }>('/customer/bookings'),
        apiRequest<{ warranties: Booking[] }>('/customer/warranties'),
        apiRequest<{ enquiries: EmiEnquiry[] }>('/customer/emi-enquiries'),
        apiRequest<{ complaints: Complaint[] }>('/customer/complaints'),
        apiRequest<{ technicians: TechnicianProfile[] }>('/technicians?city=Bengaluru'),
      ]);
      setSummary(sumRes);
      setBookings(bookRes.bookings);
      setWarranties(warRes.warranties);
      setEnquiries(emiRes.enquiries);
      setClaims(claimRes.complaints);
      setTechnicians(techRes.technicians);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  return (
    <div className="bg-surface-muted min-h-[80vh] py-8 sm:py-10">
      <div className="container-page space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Customer Dashboard</p>
            <h1 className="mt-1 text-2xl font-bold text-navy-950 sm:text-3xl">
              Welcome, {user?.name?.split(' ')[0] || 'Customer'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track your laptop repairs, approve quotations, and manage warranties.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button onClick={() => setEmiOpen(true)} className="btn-secondary">
              <CreditCard className="h-4 w-4 text-brand-500" />
              EMI Enquiry
            </button>
            <Link to="/technicians" className="btn-primary">
              <Search className="h-4 w-4" />
              Find a Technician
            </Link>
          </div>
        </div>

        {error && <Alert type="error">{error}</Alert>}

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Active Repairs" value={summary.activeBookings} icon={Wrench} />
          <StatCard
            label="Pending Quote Approvals"
            value={summary.pendingApprovals}
            icon={FileText}
            sublabel="Review before repair starts"
          />
          <StatCard label="Completed Repairs" value={summary.completedBookings} icon={CheckCircle2} />
          <StatCard label="Warranty Records" value={summary.warrantiesCount} icon={ShieldCheck} />
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { key: 'bookings', label: `Repair History (${bookings.length})`, icon: Calendar },
            { key: 'warranties', label: `Warranties (${warranties.length})`, icon: ShieldCheck },
            { key: 'emi', label: `EMI Enquiries (${enquiries.length})`, icon: CreditCard },
            { key: 'claims', label: `Claims & Support (${claims.length})`, icon: AlertTriangle },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key as TabKey)}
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

        {loading ? (
          <LoadingState label="Loading your records..." />
        ) : (
          <>
            {tab === 'bookings' &&
              (bookings.length === 0 ? (
                <EmptyState
                  icon={Wrench}
                  title="No repair requests yet"
                  description="Browse verified Bengaluru laptop repair technicians to compare services and book a shop visit."
                  action={
                    <Link to="/technicians" className="btn-primary">
                      Browse Technicians
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => {
                    const tech = typeof b.technicianProfileId === 'object' ? b.technicianProfileId : null;
                    return (
                      <Link
                        key={b._id}
                        to={`/bookings/${b._id}`}
                        className="card-hover block p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-brand-600">{b.bookingId}</span>
                              <StatusBadge status={b.status} />
                            </div>
                            <h3 className="text-base font-bold text-navy-950">
                              {b.laptopBrand} {b.laptopModel} — {b.repairCategory}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {tech?.shopName || 'Repair Shop'} • Visit: {b.preferredDate} ({b.preferredTime})
                            </p>
                          </div>

                          <div className="text-right space-y-1">
                            {b.quotation && (
                              <div className="text-sm font-bold text-navy-950">
                                {formatINR(b.quotation.finalAmount)}
                                <div className="text-[11px] font-medium text-slate-500">
                                  Quote {b.quotation.approvalStatus}
                                </div>
                              </div>
                            )}
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                              View details
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ))}

            {tab === 'warranties' &&
              (warranties.length === 0 ? (
                <EmptyState
                  icon={ShieldCheck}
                  title="No warranty records yet"
                  description="Digital warranty details are saved here after your completed repairs."
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {warranties.map((w) => {
                    const tech = typeof w.technicianProfileId === 'object' ? w.technicianProfileId : null;
                    return (
                      <div key={w._id} className="card p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-brand-600">{w.bookingId}</span>
                          <Link to={`/bookings/${w._id}`} className="text-xs font-semibold text-brand-600 hover:underline">
                            Open Booking
                          </Link>
                        </div>
                        <h3 className="text-sm font-bold text-navy-950">
                          {w.laptopBrand} {w.laptopModel}
                        </h3>
                        <p className="text-xs text-slate-500">{tech?.shopName}</p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded-lg bg-success-50 p-2.5">
                            <div className="text-success-700 font-semibold">Workmanship</div>
                            <div className="mt-0.5 text-navy-950">{w.warrantyRecord?.workmanshipWarranty}</div>
                          </div>
                          <div className="rounded-lg bg-success-50 p-2.5">
                            <div className="text-success-700 font-semibold">Parts</div>
                            <div className="mt-0.5 text-navy-950">{w.warrantyRecord?.partsWarranty}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}

            {tab === 'emi' &&
              (enquiries.length === 0 ? (
                <EmptyState
                  icon={CreditCard}
                  title="No EMI enquiries submitted"
                  description="Financing availability is subject to partner approval. Submit an enquiry if you'd like our team to explore options for your repair."
                  action={
                    <button onClick={() => setEmiOpen(true)} className="btn-primary">
                      Submit EMI Enquiry
                    </button>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {enquiries.map((eq) => (
                    <div key={eq._id} className="card p-5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={eq.status} />
                          {eq.bookingCode && (
                            <span className="font-mono text-xs text-slate-500">{eq.bookingCode}</span>
                          )}
                        </div>
                        <div className="mt-1.5 text-sm font-semibold text-navy-950">
                          {eq.laptopInfo || 'Laptop repair EMI enquiry'}
                          {eq.estimatedRepairAmount ? ` • Est. ${formatINR(eq.estimatedRepairAmount)}` : ''}
                        </div>
                        <p className="text-xs text-slate-500">Submitted {formatDate(eq.createdAt)}</p>
                      </div>
                      {eq.adminNotes && (
                        <p className="text-xs text-slate-600 max-w-sm">Note: {eq.adminNotes}</p>
                      )}
                    </div>
                  ))}
                </div>
              ))}

            {tab === 'claims' &&
              (claims.length === 0 ? (
                <EmptyState
                  icon={AlertTriangle}
                  title="No complaints or warranty claims"
                  description="If you ever need support with a repair or warranty record, open the booking and raise a claim."
                />
              ) : (
                <div className="space-y-3">
                  {claims.map((c) => (
                    <div key={c._id} className="card p-5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="badge bg-surface-subtle text-navy-800">{c.type.replace('_', ' ')}</span>
                          <span className="font-mono text-xs text-slate-500">{c.bookingCode}</span>
                        </div>
                        <StatusBadge status={c.status} />
                      </div>
                      <h3 className="text-sm font-bold text-navy-950">{c.subject}</h3>
                      <p className="text-xs text-slate-600">{c.description}</p>
                      {c.adminResolution && (
                        <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-800">
                          <strong>Admin resolution:</strong> {c.adminResolution}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ))}
          </>
        )}
        {/* Verified Technicians Discovery Section */}
        <section className="space-y-4 border-t border-slate-200 pt-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-navy-950">Verified Technicians in Bengaluru</h2>
              <p className="text-xs text-slate-600">
                Admin-approved independent laptop repair shops available for booking.
              </p>
            </div>
            <Link to="/technicians" className="btn-secondary !py-1.5 text-xs">
              Browse All ({technicians.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {technicians.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No approved technicians live yet"
              description="Once FixMate admin verifies and approves registered Bengaluru repair shops, their profiles will appear right here."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {technicians.slice(0, 6).map((tech) => (
                <Link
                  key={tech._id}
                  to={`/technicians/${tech._id}`}
                  className="card-hover p-5 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <VerifiedBadge />
                      <h3 className="mt-2 truncate text-base font-bold text-navy-950">{tech.shopName}</h3>
                      <p className="text-xs text-slate-500">by {tech.ownerName}</p>
                    </div>
                    {tech.reviewCount > 0 && tech.ratingAverage !== null && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        {tech.ratingAverage.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <MapPin className="h-3.5 w-3.5 text-brand-500" />
                    <span className="truncate">
                      {tech.area}, {tech.city} • {tech.experienceYears} yrs exp
                    </span>
                  </div>
                  <span className="mt-auto pt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                    View profile & book
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <EmiEnquiryModal open={emiOpen} onClose={() => setEmiOpen(false)} onSubmitted={loadAll} />
    </div>
  );
}
