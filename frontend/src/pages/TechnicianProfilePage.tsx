import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  CreditCard,
  Laptop,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Store,
  Wrench,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Review, TechnicianProfile } from '../types';
import { formatDate, formatINR } from '../lib/format';
import { Alert, LoadingState, VerifiedBadge } from '../components/UI';
import { EmiEnquiryModal } from '../components/EmiEnquiryModal';

export function TechnicianProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [technician, setTechnician] = useState<TechnicianProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [emiOpen, setEmiOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    apiRequest<{ technician: TechnicianProfile; reviews: Review[] }>(`/technicians/${id}`)
      .then((data) => {
        setTechnician(data.technician);
        setReviews(data.reviews);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load technician profile.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container-page py-20">
        <LoadingState label="Loading technician profile..." />
      </div>
    );
  }

  if (error || !technician) {
    return (
      <div className="container-page py-16 space-y-4">
        <Alert type="error">{error || 'Technician profile not found.'}</Alert>
        <Link to="/technicians" className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-surface-muted min-h-[75vh] py-8 sm:py-12">
      <div className="container-page space-y-6">
        <Link
          to="/technicians"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Find Technicians
        </Link>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Main column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Header card */}
            <div className="card overflow-hidden">
              {technician.shopPhotos?.length > 0 ? (
                <div className="bg-slate-100">
                  <img
                    src={technician.shopPhotos[activePhoto] || technician.shopPhotos[0]}
                    alt={technician.shopName}
                    className="h-64 w-full object-cover sm:h-80"
                  />
                  {technician.shopPhotos.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto border-t border-slate-200 bg-white p-3">
                      {technician.shopPhotos.map((photo, idx) => (
                        <button
                          key={photo}
                          onClick={() => setActivePhoto(idx)}
                          className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                            idx === activePhoto ? 'border-brand-500' : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={photo} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex h-40 items-center justify-center gap-2 bg-surface-subtle text-slate-400">
                  <Store className="h-7 w-7" />
                  <span className="text-sm font-medium">No shop photographs uploaded yet</span>
                </div>
              )}

              <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {technician.approvalStatus === 'approved' && <VerifiedBadge />}
                      <span className="badge bg-surface-subtle text-navy-800">
                        {technician.experienceYears} yr{technician.experienceYears === 1 ? '' : 's'} experience
                      </span>
                      {technician.isAcceptingBookings ? (
                        <span className="badge bg-success-50 text-success-700">Accepting bookings</span>
                      ) : (
                        <span className="badge bg-slate-100 text-slate-600">Bookings paused</span>
                      )}
                    </div>
                    <h1 className="text-2xl font-bold text-navy-950 sm:text-3xl">{technician.shopName}</h1>
                    <p className="text-sm text-slate-600">Independent technician: {technician.ownerName}</p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-surface-muted px-4 py-2.5 text-center">
                    {technician.reviewCount > 0 && technician.ratingAverage !== null ? (
                      <>
                        <div className="flex items-center justify-center gap-1 text-lg font-bold text-navy-950">
                          <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                          {technician.ratingAverage.toFixed(1)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {technician.reviewCount} verified review{technician.reviewCount === 1 ? '' : 's'}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-xs font-semibold text-navy-900">New on FixMate</div>
                        <div className="text-[11px] text-slate-500">No verified reviews yet</div>
                      </>
                    )}
                  </div>
                </div>

                {technician.bio && (
                  <p className="text-sm leading-relaxed text-slate-600">{technician.bio}</p>
                )}

                <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 text-sm text-slate-700">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                    <div>
                      <div className="font-semibold text-navy-950">
                        {technician.area}, {technician.city}
                      </div>
                      <div className="text-xs text-slate-500">
                        {technician.shopAddress}
                        {technician.pincode ? ` – ${technician.pincode}` : ''}
                      </div>
                      {technician.landmark && (
                        <div className="text-xs text-slate-500">Landmark: {technician.landmark}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm text-slate-700">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                    <div>
                      <div className="font-semibold text-navy-950">
                        {technician.workingHours?.days || 'Mon – Sat'}
                      </div>
                      <div className="text-xs text-slate-500">
                        {technician.workingHours?.openTime || '10:00'} – {technician.workingHours?.closeTime || '20:00'}
                      </div>
                      {technician.workingHours?.notes && (
                        <div className="text-xs text-slate-500">{technician.workingHours.notes}</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Brands & Specialisations */}
            <div className="card p-6 space-y-5">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-navy-950">
                  <Laptop className="h-4 w-4 text-brand-500" />
                  Supported Laptop Brands
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {technician.supportedBrands.map((b) => (
                    <span
                      key={b}
                      className="rounded-lg border border-slate-200 bg-surface-muted px-3 py-1 text-xs font-semibold text-navy-900"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-navy-950">
                  <Wrench className="h-4 w-4 text-brand-500" />
                  Repair Specialisations
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {technician.specialisations.map((s) => (
                    <span key={s} className="badge bg-brand-50 text-brand-700 ring-1 ring-brand-500/20 !py-1 !px-3">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Services & Indicative Pricing */}
            <div className="card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-navy-950">Services & Indicative Price Ranges</h2>
                <span className="text-xs text-slate-500">Final quote provided after inspection</span>
              </div>

              {technician.services?.length > 0 ? (
                <div className="mt-4 divide-y divide-slate-100">
                  {technician.services.map((service, idx) => (
                    <div key={service._id || idx} className="flex flex-wrap items-start justify-between gap-3 py-3.5">
                      <div>
                        <h3 className="text-sm font-semibold text-navy-950">{service.name}</h3>
                        <p className="text-xs text-slate-500">{service.category}</p>
                        {service.description && (
                          <p className="mt-1 text-xs text-slate-600">{service.description}</p>
                        )}
                      </div>
                      <div className="text-right text-sm font-semibold text-navy-950">
                        {service.indicativeMinPrice !== undefined || service.indicativeMaxPrice !== undefined ? (
                          <span>
                            {service.indicativeMinPrice !== undefined ? formatINR(service.indicativeMinPrice) : ''}
                            {service.indicativeMinPrice !== undefined && service.indicativeMaxPrice !== undefined
                              ? ' – '
                              : ''}
                            {service.indicativeMaxPrice !== undefined ? formatINR(service.indicativeMaxPrice) : ''}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-slate-500">On inspection</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  Indicative prices haven't been listed yet. Book an appointment for an itemised quotation after
                  diagnosis.
                </p>
              )}
            </div>

            {/* Verified Reviews */}
            <div className="card p-6">
              <h2 className="text-base font-bold text-navy-950">Verified Customer Reviews</h2>
              <p className="mt-1 text-xs text-slate-500">
                Only customers who completed a repair booking on FixMate can leave a review.
              </p>

              {reviews.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-surface-muted px-5 py-8 text-center">
                  <Star className="mx-auto h-6 w-6 text-slate-300" />
                  <p className="mt-2 text-sm font-medium text-navy-900">No verified reviews yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Reviews will appear here after real completed FixMate repairs.
                  </p>
                </div>
              ) : (
                <div className="mt-5 divide-y divide-slate-100">
                  {reviews.map((review) => (
                    <div key={review._id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-navy-950">{review.customerName}</span>
                          <span className="badge bg-success-50 text-success-700">Verified Booking</span>
                        </div>
                        <span className="text-xs text-slate-500">{formatDate(review.createdAt)}</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-sm text-slate-700 leading-relaxed">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sticky sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="card p-6 lg:sticky lg:top-24 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-navy-950">Book a Shop Visit</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Walk into {technician.shopName} with your laptop. No pickup or delivery in this pilot.
                </p>
              </div>

              {technician.isAcceptingBookings && technician.approvalStatus === 'approved' ? (
                <Link to={`/book/${technician._id}`} className="btn-primary w-full !py-3">
                  <Calendar className="h-4 w-4" />
                  Book Appointment
                </Link>
              ) : (
                <button disabled className="btn-primary w-full !py-3">
                  Currently Unavailable
                </button>
              )}

              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Phone className="h-4 w-4 text-brand-500" />
                <span>{technician.contactPhone}</span>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-success-600" />
                  Warranty Information
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {technician.warrantySummary ||
                    'Workmanship and parts warranty terms are shared in the itemised quotation before you approve the repair.'}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                  Repair Now. Pay Later.
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  Interested in flexible payment options? Financing availability subject to partner approval.
                </p>
                <button type="button" onClick={() => setEmiOpen(true)} className="btn-secondary w-full !py-2.5 text-xs">
                  <CreditCard className="h-4 w-4 text-brand-500" />
                  Enquire About EMI
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <EmiEnquiryModal open={emiOpen} onClose={() => setEmiOpen(false)} />
    </div>
  );
}
