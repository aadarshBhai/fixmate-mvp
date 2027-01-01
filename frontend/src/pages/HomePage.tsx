import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileText,
  Laptop,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Store,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMeta } from '../hooks/useMeta';
import { EmiEnquiryModal } from '../components/EmiEnquiryModal';

export function HomePage() {
  const { selectedCity, setSelectedCity } = useAuth();
  const { meta } = useMeta();
  const navigate = useNavigate();
  const [selectedArea, setSelectedArea] = useState('');
  const [emiOpen, setEmiOpen] = useState(false);

  const handleFind = () => {
    const params = new URLSearchParams();
    if (selectedCity) params.set('city', selectedCity);
    if (selectedArea) params.set('area', selectedArea);
    navigate(`/technicians${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const trustPillars = [
    {
      icon: BadgeCheck,
      title: 'Verified technician profiles',
      desc: 'Every shop listed publicly is reviewed and approved by the FixMate team before going live.',
    },
    {
      icon: FileText,
      title: 'Transparent quotations',
      desc: 'Receive itemised parts, labour, and diagnosis costs. Work begins only after your approval.',
    },
    {
      icon: Star,
      title: 'Customer reviews',
      desc: 'Ratings come exclusively from customers who completed a repair booking through FixMate.',
    },
    {
      icon: ShieldCheck,
      title: 'Repair warranty information',
      desc: 'Digital records of the workmanship and parts warranty provided by your chosen repair shop.',
    },
    {
      icon: CreditCard,
      title: 'Payment options',
      desc: 'Submit an EMI enquiry for eligible repairs. Financing availability subject to partner approval.',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Find a technician',
      desc: 'Search admin-approved independent laptop repair shops across Bengaluru by area, brand, or service.',
    },
    {
      num: '02',
      title: 'Compare services and book',
      desc: 'Check experience, indicative prices, warranty terms, and working hours, then book a shop visit slot.',
    },
    {
      num: '03',
      title: 'Visit the repair shop and approve the quotation',
      desc: 'Bring your laptop to the technician’s shop for diagnosis and review the itemised quote before approving.',
    },
    {
      num: '04',
      title: 'Get your laptop repaired and explore payment options',
      desc: 'Track progress digitally, collect your repaired laptop, and explore EMI enquiries where available.',
    },
  ];

  const whyPoints = [
    'Find local professionals near your neighbourhood in Bengaluru.',
    'Understand repair costs before approving — no surprise repairs.',
    'View technician ratings from verified completed bookings.',
    'Maintain digital repair records and warranty details in one place.',
    'Access EMI options where available through authorised partners.',
  ];

  const techBenefits = [
    'Get discovered by more customers looking for laptop repairs nearby.',
    'Create your digital business profile with photos, brands, and services.',
    'Receive online repair requests and manage appointments cleanly.',
    'Build credibility through verified customer reviews.',
    'Reach customers interested in EMI-enabled repairs.',
  ];

  return (
    <div className="bg-surface">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-surface-muted to-white">
        <div className="container-page py-12 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700">
                <span className="h-2 w-2 rounded-full bg-brand-500" />
                Repair Now. Pay Later. • Now piloting in Bengaluru
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12]">
                Your Laptop Needs Repair? Don't Let the Cost Stop You.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Find trusted local laptop repair technicians, compare quotations and explore affordable payment
                options with FixMate.
              </p>

              {/* Location selector bar */}
              <div className="card p-2 sm:p-2.5 max-w-xl">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2 rounded-xl bg-surface-muted px-3 py-2.5 sm:w-44">
                    <MapPin className="h-4 w-4 shrink-0 text-brand-500" />
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full bg-transparent text-sm font-semibold text-navy-950 focus:outline-none"
                      aria-label="Select city"
                    >
                      {meta.cities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-1 items-center gap-2 rounded-xl px-3 py-2.5 sm:border-l sm:border-slate-200 sm:rounded-none">
                    <Search className="h-4 w-4 shrink-0 text-slate-400" />
                    <select
                      value={selectedArea}
                      onChange={(e) => setSelectedArea(e.target.value)}
                      className="w-full bg-transparent text-sm text-navy-900 focus:outline-none"
                      aria-label="Select Bengaluru area"
                    >
                      <option value="">All Bengaluru areas</option>
                      {meta.areas.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="button" onClick={handleFind} className="btn-primary shrink-0 !py-2.5">
                    Search
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/technicians" className="btn-primary !px-6 !py-3">
                  Find a Technician
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/technician/register" className="btn-secondary !px-6 !py-3">
                  Join as a Technician
                </Link>
              </div>

              <p className="text-xs text-slate-500">
                Walk-in repairs at independent local shops in Bengaluru. No pickup or delivery in this pilot.
                Financing availability subject to partner approval.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-card">
                <div className="overflow-hidden rounded-xl bg-slate-100">
                  <img
                    src="/hero-technician.jpg"
                    alt="Laptop repair technician carefully inspecting a laptop motherboard at a clean workbench in Bengaluru"
                    className="h-[280px] w-full object-cover object-center sm:h-[380px] lg:h-[430px]"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-2 pb-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <ShieldCheck className="h-4 w-4 text-success-600" />
                    <span>Quotation approved before repair begins</span>
                  </div>
                  <span className="badge bg-surface-muted text-navy-900 ring-1 ring-slate-200">
                    Laptop Repairs Only
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="border-b border-slate-200/70 bg-white py-14 sm:py-16">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Built for Transparency</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
              Clear process from diagnosis to warranty
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              No inflated stats or fabricated reviews. FixMate is designed around honest repair quotations and
              verifiable records.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {trustPillars.map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200/80 bg-surface-muted/60 p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200/70">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-navy-950">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How FixMate Works */}
      <section id="how-it-works" className="bg-surface-muted py-16 sm:py-20">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">How FixMate Works</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
              Four straightforward steps to get back to work
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.num} className="card p-6 flex flex-col">
                <span className="text-xs font-bold tracking-widest text-brand-600">STEP {step.num}</span>
                <h3 className="mt-3 text-base font-bold text-navy-950">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Repair Categories */}
      <section className="border-t border-slate-200/70 bg-white py-16 sm:py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Laptop Repairs</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
                Common issues covered by local shops
              </h2>
            </div>
            <Link to="/technicians" className="btn-secondary">
              Browse all technicians
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {meta.categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/technicians?category=${encodeURIComponent(cat.name)}`}
                className="card-hover flex items-start gap-3.5 p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Laptop className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-navy-950">{cat.name}</h3>
                  {cat.description && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{cat.description}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why FixMate + EMI Enquiry */}
      <section className="border-t border-slate-200/70 bg-surface-muted py-16 sm:py-20">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Why FixMate?</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
                  Built for students, professionals, and everyday laptop users
                </h2>
                <p className="mt-2 text-sm text-slate-600 sm:text-base">
                  Unexpected motherboard or screen repairs shouldn't leave you guessing about cost, part quality, or
                  warranty.
                </p>
              </div>
              <ul className="space-y-3">
                {whyPoints.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-navy-900">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success-600" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="card p-6 sm:p-7 space-y-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                    Repair Now. Pay Later.
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-navy-950">Need flexible payment options?</h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-600">
                  If your laptop quotation feels steep upfront, submit an EMI enquiry. During the Bengaluru pilot,
                  our team reviews requests manually to connect you with authorised financing partners where
                  available.
                </p>
                <p className="rounded-xl border border-slate-200 bg-surface-muted px-3.5 py-2.5 text-xs text-slate-600">
                  Financing availability subject to partner approval. FixMate does not offer direct loans or
                  quote unsupported interest rates.
                </p>
                <button type="button" onClick={() => setEmiOpen(true)} className="btn-primary w-full">
                  <CreditCard className="h-4 w-4" />
                  Submit an EMI Enquiry
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technician Recruitment Section */}
      <section className="border-t border-slate-200/70 bg-navy-900 py-16 text-white sm:py-20">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-brand-100">
                <Store className="h-3.5 w-3.5" />
                For Independent Repair Shops in Bengaluru
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                Grow Your Laptop Repair Business with FixMate
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Join FixMate's Bengaluru pilot as an independent repair partner. Pilot registration is free, and
                every shop keeps full ownership of its pricing, customers, and workspace.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/technician/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-600"
                >
                  Register Your Shop
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/technician/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Technician Login
                </Link>
              </div>
              <p className="text-xs text-slate-400">
                Pilot registration is free. FixMate does not promise guaranteed customer leads. Profiles appear
                publicly only after admin verification.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-navy-800/80 p-6 space-y-4">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                  <Wrench className="h-4 w-4 text-brand-200" />
                  <span>Benefits for registered shops</span>
                </div>
                <ul className="space-y-3">
                  {techBenefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3 text-sm text-slate-200">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-100" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <EmiEnquiryModal open={emiOpen} onClose={() => setEmiOpen(false)} />
    </div>
  );
}
