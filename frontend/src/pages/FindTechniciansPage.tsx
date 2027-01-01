import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  MapPin,
  Search,
  Star,
  Store,
  Wrench,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useMeta } from '../hooks/useMeta';
import { TechnicianProfile } from '../types';
import { Alert, EmptyState, LoadingState, VerifiedBadge } from '../components/UI';

export function FindTechniciansPage() {
  const { meta } = useMeta();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [area, setArea] = useState(searchParams.get('area') || '');
  const [brand, setBrand] = useState(searchParams.get('brand') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const [technicians, setTechnicians] = useState<TechnicianProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTechnicians = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('city', 'Bengaluru');
      if (query.trim()) params.set('q', query.trim());
      if (area) params.set('area', area);
      if (brand) params.set('brand', brand);
      if (category) params.set('category', category);
      if (sort) params.set('sort', sort);

      const data = await apiRequest<{ technicians: TechnicianProfile[]; count: number }>(
        `/technicians?${params.toString()}`
      );
      setTechnicians(data.technicians);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load technicians right now.');
    } finally {
      setLoading(false);
    }
  }, [query, area, brand, category, sort]);

  useEffect(() => {
    fetchTechnicians();
  }, [fetchTechnicians]);

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (area) params.set('area', area);
    if (brand) params.set('brand', brand);
    if (category) params.set('category', category);
    if (sort && sort !== 'newest') params.set('sort', sort);
    setSearchParams(params);
  };

  const clearFilters = () => {
    setQuery('');
    setArea('');
    setBrand('');
    setCategory('');
    setSort('newest');
    setSearchParams({});
  };

  const hasFilters = Boolean(query || area || brand || category);

  return (
    <div className="bg-surface-muted min-h-[75vh] py-10 sm:py-12">
      <div className="container-page space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Bengaluru Directory</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
              Find Verified Laptop Repair Technicians
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Only admin-approved independent repair shops appear in this directory. Visit the shop for diagnosis
              and transparent quotations.
            </p>
          </div>
          <Link to="/technician/register" className="btn-secondary text-xs sm:text-sm">
            <Store className="h-4 w-4 text-brand-500" />
            Own a shop? Register free
          </Link>
        </div>

        {/* Filter bar */}
        <form onSubmit={applyFilters} className="card p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-4 relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="input pl-10"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search shop name, area, or service..."
              />
            </div>

            <div className="lg:col-span-2">
              <select className="input" value={area} onChange={(e) => setArea(e.target.value)} aria-label="Area">
                <option value="">All Areas</option>
                {meta.areas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select className="input" value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Brand">
                <option value="">All Brands</option>
                {meta.brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Repair Service"
              >
                <option value="">All Services</option>
                {meta.categories.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
                <option value="newest">Newest Approved</option>
                <option value="experience">Most Experienced</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              {loading
                ? 'Searching verified shops...'
                : `${technicians.length} verified technician${technicians.length === 1 ? '' : 's'} found in Bengaluru`}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-700"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>
        </form>

        {error && <Alert type="error">{error}</Alert>}

        {loading ? (
          <LoadingState label="Loading verified repair shops..." />
        ) : technicians.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title={hasFilters ? 'No matching verified technicians found' : 'Onboarding verified Bengaluru technicians'}
            description={
              hasFilters
                ? 'Try clearing your area, brand, or service filter to see all approved laptop repair shops.'
                : 'FixMate only lists real, admin-approved independent repair shops — never fake profiles. If you run a laptop repair shop in Bengaluru, register free for the pilot.'
            }
            action={
              <>
                {hasFilters && (
                  <button type="button" onClick={clearFilters} className="btn-secondary">
                    Reset Filters
                  </button>
                )}
                <Link to="/technician/register" className="btn-primary">
                  Register Your Repair Shop
                </Link>
              </>
            }
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {technicians.map((tech) => (
              <Link
                key={tech._id}
                to={`/technicians/${tech._id}`}
                className="card-hover flex flex-col overflow-hidden"
              >
                <div className="relative h-44 bg-surface-subtle">
                  {tech.shopPhotos?.[0] ? (
                    <img
                      src={tech.shopPhotos[0]}
                      alt={tech.shopName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                      <Store className="h-8 w-8" />
                      <span className="text-xs font-medium">Shop photo coming soon</span>
                    </div>
                  )}
                  <div className="absolute left-3 top-3">
                    <VerifiedBadge />
                  </div>
                  {!tech.isAcceptingBookings && (
                    <div className="absolute right-3 top-3">
                      <span className="badge bg-slate-900/80 text-white">Temporarily Paused</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-navy-950">{tech.shopName}</h2>
                      <p className="text-xs text-slate-500">by {tech.ownerName}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      {tech.reviewCount > 0 && tech.ratingAverage !== null ? (
                        <div className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800">
                          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                          {tech.ratingAverage.toFixed(1)}
                          <span className="font-normal text-amber-700">({tech.reviewCount})</span>
                        </div>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-400">No reviews yet</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                      <span className="truncate">
                        {tech.area}, {tech.city}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        {tech.experienceYears} yr{tech.experienceYears === 1 ? '' : 's'} experience •{' '}
                        {tech.workingHours?.days || 'Mon – Sat'}
                      </span>
                    </div>
                  </div>

                  {tech.supportedBrands?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tech.supportedBrands.slice(0, 4).map((b) => (
                        <span key={b} className="rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-navy-800">
                          {b}
                        </span>
                      ))}
                      {tech.supportedBrands.length > 4 && (
                        <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] text-slate-500">
                          +{tech.supportedBrands.length - 4} more
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
                    <span className="text-xs font-medium text-slate-500">
                      {tech.specialisations?.length || 0} specialisation{tech.specialisations?.length === 1 ? '' : 's'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                      View profile & book
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
