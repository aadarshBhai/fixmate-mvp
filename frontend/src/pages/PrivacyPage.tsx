import React from 'react';

export function PrivacyPage() {
  return (
    <div className="bg-surface-muted min-h-[75vh] py-12">
      <div className="container-page max-w-3xl">
        <div className="card p-7 sm:p-10 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Legal</p>
            <h1 className="mt-1 text-3xl font-bold text-navy-950">Privacy Policy</h1>
            <p className="mt-2 text-xs text-slate-500">FixMate Bengaluru Pilot MVP</p>
          </div>

          <div className="space-y-4 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="font-bold text-navy-950">1. Information We Collect</h2>
              <p className="mt-1">
                We collect information you provide directly when registering as a customer or technician,
                submitting a laptop repair request, uploading shop photographs, requesting an EMI enquiry, or
                contacting support. This includes names, email addresses, phone numbers, Bengaluru area/shop
                addresses, laptop details, quotations, and warranty records.
              </p>
            </section>
            <section>
              <h2 className="font-bold text-navy-950">2. How We Use Information</h2>
              <p className="mt-1">
                Your data is used to operate the FixMate platform: verify independent repair shops, route repair
                bookings to your chosen technician, maintain digital quotation and warranty histories, manage
                support claims, and follow up on manual EMI enquiries.
              </p>
            </section>
            <section>
              <h2 className="font-bold text-navy-950">3. Data Sharing</h2>
              <p className="mt-1">
                When you submit a repair request, your contact and laptop details are shared only with the
                independent technician you selected. Technician verification notes and business registration
                numbers submitted during onboarding are kept strictly private for admin review and are never
                displayed publicly.
              </p>
            </section>
            <section>
              <h2 className="font-bold text-navy-950">4. Security</h2>
              <p className="mt-1">
                Passwords are stored using salted bcrypt hashes, sessions use signed tokens, and role-based access
                controls restrict Customer, Technician, and Admin endpoints. Please keep your login credentials
                confidential.
              </p>
            </section>
            <section>
              <h2 className="font-bold text-navy-950">5. Contact</h2>
              <p className="mt-1">
                To request updates or deletion of your account data during the pilot, email support@fixmate.in.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
