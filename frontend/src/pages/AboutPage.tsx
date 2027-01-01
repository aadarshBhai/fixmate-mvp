import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Store, Users } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="bg-surface">
      <section className="border-b border-slate-200 bg-surface-muted py-14 sm:py-16">
        <div className="container-page max-w-4xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">About FixMate</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">
            Making trustworthy laptop repair transparent and accessible in Bengaluru.
          </h1>
          <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
            FixMate is an online platform connecting laptop owners with independent local laptop repair
            technicians. Our primary positioning is simple: <strong>Repair Now. Pay Later.</strong>
          </p>
        </div>
      </section>

      <section className="container-page max-w-4xl py-14 space-y-10">
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              icon: Store,
              title: 'Independent Shops',
              desc: 'Technicians are independent local businesses — not FixMate employees. FixMate does not own repair centres.',
            },
            {
              icon: ShieldCheck,
              title: 'Approval First',
              desc: 'Every quotation is itemised with parts, labour, part type, and warranty terms. Repair starts only after customer approval.',
            },
            {
              icon: MapPin,
              title: 'Bengaluru Pilot',
              desc: 'Focused exclusively on walk-in laptop repairs across Bengaluru neighbourhoods. No pickup or delivery in this MVP.',
            },
          ].map((item) => (
            <div key={item.title} className="card p-5 space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <item.icon className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-navy-950">{item.title}</h2>
              <p className="text-xs leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="card p-7 space-y-4">
          <h2 className="text-xl font-bold text-navy-950">What FixMate stands for</h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {[
              'Honest visibility into technician profiles approved by our admin team.',
              'Zero fabricated reviews, fake ratings, or unverified metrics.',
              'Digital records of your bookings, quotations, and shop-provided warranty terms.',
              'Transparent communication around EMI enquiries — financing availability is strictly subject to authorised partner approval.',
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-600" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/technicians" className="btn-primary">
            Find a Technician
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/technician/register" className="btn-secondary">
            <Users className="h-4 w-4" />
            Register Your Shop
          </Link>
        </div>
      </section>
    </div>
  );
}
