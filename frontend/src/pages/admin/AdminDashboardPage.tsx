import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  ExternalLink,
  Mail,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Store,
  Tags,
  Trash2,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import {
  Booking,
  Complaint,
  ContactMessage,
  EmiEnquiry,
  Review,
  ServiceCategory,
  TechnicianProfile,
  User,
} from '../../types';
import { formatDate, formatINR } from '../../lib/format';
import { Alert, EmptyState, LoadingState, StatCard, StatusBadge } from '../../components/UI';

type AdminTab =
  | 'technicians'
  | 'bookings'
  | 'customers'
  | 'emi'
  | 'complaints'
  | 'reviews'
  | 'categories'
  | 'contacts';

export function AdminDashboardPage() {
  const [tab, setTab] = useState<AdminTab>('technicians');
  const [overview, setOverview] = useState({
    totalCustomers: 0,
    pendingTechnicians: 0,
    approvedTechnicians: 0,
    suspendedTechnicians: 0,
    totalTechnicians: 0,
    pendingBookings: 0,
    totalBookings: 0,
    quotationsSubmitted: 0,
    completedRepairs: 0,
    openComplaints: 0,
    warrantyClaims: 0,
    newEmiEnquiries: 0,
    totalEmiEnquiries: 0,
    totalReviews: 0,
    newContacts: 0,
  });

  const [technicians, setTechnicians] = useState<TechnicianProfile[]>([]);
  const [techFilter, setTechFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'suspended'>('all');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingFilter, setBookingFilter] = useState<'all' | 'pending' | 'quoted' | 'completed'>('all');
  const [customers, setCustomers] = useState<User[]>([]);
  const [enquiries, setEnquiries] = useState<EmiEnquiry[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);

  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ovRes, techRes, bookRes, custRes, emiRes, compRes, revRes, catRes, conRes] = await Promise.all([
        apiRequest<typeof overview>('/admin/overview'),
        apiRequest<{ technicians: TechnicianProfile[] }>('/admin/technicians'),
        apiRequest<{ bookings: Booking[] }>(`/admin/bookings?filter=${bookingFilter}`),
        apiRequest<{ customers: User[] }>('/admin/customers'),
        apiRequest<{ enquiries: EmiEnquiry[] }>('/admin/emi-enquiries'),
        apiRequest<{ complaints: Complaint[] }>('/admin/complaints'),
        apiRequest<{ reviews: Review[] }>('/admin/reviews'),
        apiRequest<{ categories: ServiceCategory[] }>('/admin/categories'),
        apiRequest<{ messages: ContactMessage[] }>('/admin/contacts'),
      ]);
      setOverview(ovRes);
      setTechnicians(techRes.technicians);
      setBookings(bookRes.bookings);
      setCustomers(custRes.customers);
      setEnquiries(emiRes.enquiries);
      setComplaints(compRes.complaints);
      setReviews(revRes.reviews);
      setCategories(catRes.categories);
      setContacts(conRes.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [bookingFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleTechAction = async (id: string, action: 'approve' | 'reject' | 'suspend' | 'reactivate') => {
    let reason = '';
    if (action === 'reject' || action === 'suspend') {
      const input = window.prompt(`Optional reason to ${action} this technician:`);
      if (input === null) return;
      reason = input;
    }
    setError('');
    setNotice('');
    try {
      const res = await apiRequest<{ message: string }>(`/admin/technicians/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ action, reason }),
      });
      setNotice(res.message);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const handleEmiUpdate = async (id: string, status: EmiEnquiry['status'], currentNotes = '') => {
    const adminNotes = window.prompt('Admin follow-up note:', currentNotes);
    if (adminNotes === null) return;
    try {
      await apiRequest(`/admin/emi-enquiries/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status, adminNotes }),
      });
      setNotice('EMI enquiry updated.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleComplaintUpdate = async (id: string, status: Complaint['status'], currentRes = '') => {
    const adminResolution = window.prompt('Resolution note (visible to customer):', currentRes);
    if (adminResolution === null) return;
    try {
      await apiRequest(`/admin/complaints/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status, adminResolution }),
      });
      setNotice('Complaint/claim updated.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await apiRequest('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCatName.trim(), description: newCatDesc.trim(), isActive: true }),
      });
      setNewCatName('');
      setNewCatDesc('');
      setNotice('Service category added.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add category.');
    }
  };

  const handleToggleCategory = async (cat: ServiceCategory) => {
    if (!cat._id) return;
    try {
      await apiRequest(`/admin/categories/${cat._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update category.');
    }
  };

  const handleDeleteCategory = async (id?: string) => {
    if (!id || !window.confirm('Delete this service category?')) return;
    try {
      await apiRequest(`/admin/categories/${id}`, { method: 'DELETE' });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete category.');
    }
  };

  const handleResolveContact = async (id: string, status: 'new' | 'resolved') => {
    try {
      await apiRequest(`/admin/contacts/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update contact message.');
    }
  };

  return (
    <div className="bg-surface-muted min-h-[80vh] py-8 sm:py-10">
      <div className="container-page space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">FixMate Admin Portal</p>
            <h1 className="mt-1 text-2xl font-bold text-navy-950 sm:text-3xl">Operations & Approval Dashboard</h1>
            <p className="mt-1 text-sm text-slate-600">
              All metrics reflect live MongoDB records only. Zero fabricated data.
            </p>
          </div>
          <button type="button" onClick={loadAll} className="btn-secondary !py-2 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Data
          </button>
        </div>

        {error && <Alert type="error">{error}</Alert>}
        {notice && <Alert type="success">{notice}</Alert>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Customers"
            value={overview.totalCustomers}
            icon={Users}
          />
          <StatCard
            label="Pending Tech Approvals"
            value={overview.pendingTechnicians}
            icon={Store}
            sublabel={`${overview.approvedTechnicians} approved • ${overview.suspendedTechnicians} suspended`}
          />
          <StatCard
            label="Bookings"
            value={overview.totalBookings}
            icon={ClipboardList}
            sublabel={`${overview.pendingBookings} pending • ${overview.quotationsSubmitted} quoted • ${overview.completedRepairs} done`}
          />
          <StatCard
            label="EMI / Claims Queue"
            value={overview.newEmiEnquiries + overview.openComplaints}
            icon={CreditCard}
            sublabel={`${overview.newEmiEnquiries} new EMI • ${overview.openComplaints} complaints • ${overview.warrantyClaims} claims`}
          />
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { key: 'technicians', label: `Technicians (${technicians.length})`, icon: Store },
            { key: 'bookings', label: `Bookings & Quotes (${overview.totalBookings})`, icon: ClipboardList },
            { key: 'customers', label: `Customers (${customers.length})`, icon: Users },
            { key: 'emi', label: `EMI Enquiries (${enquiries.length})`, icon: CreditCard },
            { key: 'complaints', label: `Claims & Complaints (${complaints.length})`, icon: AlertTriangle },
            { key: 'reviews', label: `Reviews (${reviews.length})`, icon: Star },
            { key: 'categories', label: `Categories (${categories.length})`, icon: Tags },
            { key: 'contacts', label: `Messages (${contacts.length})`, icon: Mail },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key as AdminTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                tab === item.key
                  ? 'bg-navy-950 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:text-navy-950'
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingState label="Loading admin records..." />
        ) : (
          <>
            {tab === 'technicians' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(['all', 'pending', 'approved', 'rejected', 'suspended'] as const).map((f) => {
                    const count =
                      f === 'all'
                        ? technicians.length
                        : technicians.filter((x) => x.approvalStatus === f).length;
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setTechFilter(f)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                          techFilter === f
                            ? 'bg-brand-500 text-white'
                            : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {f} ({count})
                      </button>
                    );
                  })}
                </div>

                {technicians.filter((x) => techFilter === 'all' || x.approvalStatus === techFilter).length === 0 ? (
                  <EmptyState
                    icon={Store}
                    title={
                      techFilter === 'all'
                        ? 'No technician registrations yet'
                        : `No ${techFilter} technicians`
                    }
                    description="When independent Bengaluru repair shops register via /technician/register, they will appear here for approval."
                  />
                ) : (
                  <div className="space-y-4">
                    {technicians
                      .filter((x) => techFilter === 'all' || x.approvalStatus === techFilter)
                      .map((t) => (
                        <div key={t._id} className="card p-5 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-bold text-navy-950">{t.shopName}</h3>
                                <StatusBadge status={t.approvalStatus} />
                              </div>
                              <p className="text-xs text-slate-600">
                                {t.ownerName} • {t.contactPhone} • {t.area}, {t.city} • {t.experienceYears} yrs exp
                              </p>
                              <p className="text-xs text-slate-500">{t.shopAddress}</p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <Link
                                to={`/technicians/${t._id}`}
                                className="btn-secondary !py-1.5 text-xs"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Preview
                              </Link>
                              {t.approvalStatus !== 'approved' && (
                                <button
                                  onClick={() => handleTechAction(t._id, 'approve')}
                                  className="btn-success !py-1.5 text-xs"
                                >
                                  Approve
                                </button>
                              )}
                              {t.approvalStatus === 'pending' && (
                                <button
                                  onClick={() => handleTechAction(t._id, 'reject')}
                                  className="btn-danger !py-1.5 text-xs"
                                >
                                  Reject
                                </button>
                              )}
                              {t.approvalStatus === 'approved' && (
                                <button
                                  onClick={() => handleTechAction(t._id, 'suspend')}
                                  className="btn-danger !py-1.5 text-xs"
                                >
                                  Suspend
                                </button>
                              )}
                              {t.approvalStatus === 'suspended' && (
                                <button
                                  onClick={() => handleTechAction(t._id, 'reactivate')}
                                  className="btn-primary !py-1.5 text-xs"
                                >
                                  Reactivate
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 text-[11px]">
                            {t.supportedBrands.map((b) => (
                              <span key={b} className="rounded bg-surface-subtle px-2 py-0.5 font-medium text-navy-800">
                                {b}
                              </span>
                            ))}
                          </div>

                          {(t.businessRegistrationNumber || t.identityVerificationNote) && (
                            <div className="rounded-xl bg-surface-muted px-3.5 py-2.5 text-xs text-slate-600 space-y-0.5">
                              <div className="font-semibold text-navy-900">Private Verification Details</div>
                              {t.businessRegistrationNumber && <div>Reg / GST: {t.businessRegistrationNumber}</div>}
                              {t.identityVerificationNote && <div>Note: {t.identityVerificationNote}</div>}
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'bookings' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(['all', 'pending', 'quoted', 'completed'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setBookingFilter(f)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                        bookingFilter === f ? 'bg-brand-500 text-white' : 'bg-white border border-slate-200 text-slate-600'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {bookings.length === 0 ? (
                  <EmptyState
                    icon={ClipboardList}
                    title="No bookings match this filter"
                    description="Real customer repair bookings and itemised quotations appear here."
                  />
                ) : (
                  <div className="space-y-3">
                    {bookings.map((b) => {
                      const tech = typeof b.technicianProfileId === 'object' ? b.technicianProfileId : null;
                      return (
                        <div key={b._id} className="card p-5 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-brand-600">{b.bookingId}</span>
                              <StatusBadge status={b.status} />
                            </div>
                            <span className="text-xs text-slate-500">{formatDate(b.createdAt)}</span>
                          </div>
                          <div className="text-sm font-bold text-navy-950">
                            {b.laptopBrand} {b.laptopModel} — {b.repairCategory}
                          </div>
                          <div className="text-xs text-slate-600">
                            Customer: {b.customerName} ({b.customerPhone}) • Shop: {tech?.shopName || '—'} ({tech?.area})
                          </div>
                          {b.quotation && (
                            <div className="rounded-xl bg-surface-muted px-3.5 py-2.5 text-xs text-navy-900 flex flex-wrap items-center justify-between gap-2">
                              <span>
                                Quote v{b.quotation.version}: <strong>{formatINR(b.quotation.finalAmount)}</strong> (
                                {b.quotation.partType} parts)
                              </span>
                              <StatusBadge status={b.quotation.approvalStatus} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === 'customers' &&
              (customers.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No customers registered yet"
                  description="Customer accounts appear here as users sign up."
                />
              ) : (
                <div className="card overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-surface-muted text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3">Area</th>
                        <th className="px-4 py-3">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customers.map((c) => (
                        <tr key={c.id || c.email}>
                          <td className="px-4 py-3 font-medium text-navy-950">{c.name}</td>
                          <td className="px-4 py-3 text-slate-600">{c.email}</td>
                          <td className="px-4 py-3 text-slate-600">{c.phone}</td>
                          <td className="px-4 py-3 text-slate-600">{c.area || '—'}</td>
                          <td className="px-4 py-3 text-slate-500">{formatDate(c.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}

            {tab === 'emi' &&
              (enquiries.length === 0 ? (
                <EmptyState
                  icon={CreditCard}
                  title="No EMI enquiries yet"
                  description="Customer EMI enquiries for manual partner follow-up appear here."
                />
              ) : (
                <div className="space-y-3">
                  {enquiries.map((eq) => (
                    <div key={eq._id} className="card p-5 space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-navy-950">{eq.name}</span>
                            <StatusBadge status={eq.status} />
                            {eq.bookingCode && (
                              <span className="font-mono text-xs text-slate-500">{eq.bookingCode}</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600">
                            {eq.email} • {eq.phone} • Est: {formatINR(eq.estimatedRepairAmount)}
                          </p>
                          {eq.laptopInfo && <p className="text-xs text-slate-500">{eq.laptopInfo}</p>}
                          {eq.notes && <p className="text-xs text-slate-600 mt-1">Customer note: {eq.notes}</p>}
                          {eq.adminNotes && (
                            <p className="text-xs font-medium text-brand-700 mt-1">Admin note: {eq.adminNotes}</p>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(['contacted', 'partner_referred', 'closed'] as const).map((s) => (
                            <button
                              key={s}
                              onClick={() => handleEmiUpdate(eq._id, s, eq.adminNotes)}
                              className="btn-secondary !py-1 !px-2.5 text-[11px]"
                            >
                              Mark {s.replace('_', ' ')}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}

            {tab === 'complaints' &&
              (complaints.length === 0 ? (
                <EmptyState
                  icon={ShieldCheck}
                  title="No complaints or warranty claims"
                  description="Customer service complaints and warranty claims appear here for manual coordination."
                />
              ) : (
                <div className="space-y-3">
                  {complaints.map((c) => {
                    const tech = typeof c.technicianProfileId === 'object' ? c.technicianProfileId : null;
                    return (
                      <div key={c._id} className="card p-5 space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="badge bg-surface-subtle text-navy-800">{c.type.replace('_', ' ')}</span>
                              <span className="font-mono text-xs text-brand-600">{c.bookingCode}</span>
                              <StatusBadge status={c.status} />
                            </div>
                            <h3 className="mt-1 text-sm font-bold text-navy-950">{c.subject}</h3>
                            <p className="text-xs text-slate-600">{c.description}</p>
                            <p className="text-[11px] text-slate-500 mt-1">Shop: {tech?.shopName || '—'}</p>
                            {c.adminResolution && (
                              <p className="mt-1 text-xs font-medium text-brand-700">
                                Resolution: {c.adminResolution}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {(['in_review', 'resolved', 'closed'] as const).map((s) => (
                              <button
                                key={s}
                                onClick={() => handleComplaintUpdate(c._id, s, c.adminResolution)}
                                className="btn-secondary !py-1 !px-2.5 text-[11px]"
                              >
                                {s.replace('_', ' ')}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}

            {tab === 'reviews' &&
              (reviews.length === 0 ? (
                <EmptyState
                  icon={Star}
                  title="No customer reviews yet"
                  description="Verified reviews from completed bookings appear here."
                />
              ) : (
                <div className="space-y-3">
                  {reviews.map((r) => {
                    const tech = typeof r.technicianProfileId === 'object' ? r.technicianProfileId : null;
                    return (
                      <div key={r._id} className="card p-5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-navy-950">
                            {r.customerName} → {tech?.shopName || 'Shop'}
                          </span>
                          <span className="text-slate-500">{formatDate(r.createdAt)}</span>
                        </div>
                        <div className="text-xs font-semibold text-amber-700">Rating: {r.rating} / 5</div>
                        <p className="text-sm text-slate-700">{r.comment}</p>
                      </div>
                    );
                  })}
                </div>
              ))}

            {tab === 'categories' && (
              <div className="space-y-5">
                <form onSubmit={handleAddCategory} className="card p-5 grid gap-3 sm:grid-cols-12 items-end">
                  <div className="sm:col-span-4">
                    <label className="label">New Category Name</label>
                    <input
                      className="input"
                      required
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. Hinge Repair"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="label">Description</label>
                    <input
                      className="input"
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      placeholder="Short category description"
                    />
                  </div>
                  <button type="submit" className="btn-primary sm:col-span-2">
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </form>

                <div className="card divide-y divide-slate-100">
                  {categories.map((cat) => (
                    <div key={cat._id || cat.slug} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-navy-950">{cat.name}</span>
                          <span
                            className={`badge ${
                              cat.isActive ? 'bg-success-50 text-success-700' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {cat.isActive ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                        {cat.description && <p className="text-xs text-slate-500">{cat.description}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleCategory(cat)}
                          className="btn-secondary !py-1 text-xs"
                        >
                          {cat.isActive ? 'Hide' : 'Show'}
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat._id)}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                          aria-label="Delete category"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'contacts' &&
              (contacts.length === 0 ? (
                <EmptyState
                  icon={Mail}
                  title="No contact messages"
                  description="Messages submitted from the Contact Us page appear here."
                />
              ) : (
                <div className="space-y-3">
                  {contacts.map((m) => (
                    <div key={m._id} className="card p-5 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-navy-950">{m.name}</span>
                            <span className="badge bg-surface-subtle text-navy-800">{m.topic}</span>
                            <StatusBadge status={m.status} />
                          </div>
                          <p className="text-xs text-slate-500">
                            {m.email} {m.phone ? `• ${m.phone}` : ''} • {formatDate(m.createdAt)}
                          </p>
                          <p className="mt-2 text-sm text-slate-700 whitespace-pre-line">{m.message}</p>
                        </div>
                        {m.status !== 'resolved' && (
                          <button
                            onClick={() => handleResolveContact(m._id, 'resolved')}
                            className="btn-success !py-1 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
          </>
        )}
      </div>
    </div>
  );
}
