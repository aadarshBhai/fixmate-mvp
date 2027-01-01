import React from 'react';

export function TermsPage() {
  return (
    <div className="bg-surface-muted min-h-[75vh] py-12">
      <div className="container-page max-w-3xl">
        <div className="card p-7 sm:p-10 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Legal</p>
            <h1 className="mt-1 text-3xl font-bold text-navy-950">Terms and Conditions</h1>
            <p className="mt-2 text-xs text-slate-500">FixMate Bengaluru Pilot MVP</p>
          </div>

          <div className="space-y-4 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="font-bold text-navy-950">1. Platform Role</h2>
              <p className="mt-1">
                FixMate is a technology marketplace connecting laptop owners with independent local laptop repair
                technicians in Bengaluru. Technicians are independent businesses, not employees or agents of
                FixMate. FixMate does not own repair centres and does not offer pickup or delivery in this pilot.
              </p>
            </section>
            <section>
              <h2 className="font-bold text-navy-950">2. Quotations & Mandatory Approval</h2>
              <p className="mt-1">
                After inspecting your laptop at their physical shop, the technician submits an itemised quotation
                specifying diagnosis, parts cost, labour cost, diagnosis fee (if applicable), part type (Original,
                Compatible, or Refurbished), estimated completion date, and warranty terms. Customer approval is
                mandatory before repair work begins or continues following any quotation change.
              </p>
            </section>
            <section>
              <h2 className="font-bold text-navy-950">3. EMI & Payment Disclosures</h2>
              <p className="mt-1">
                FixMate is not a lender and does not hold regulated customer funds or independently offer credit.
                Any EMI enquiry is handled manually to explore options with authorised financing partners where
                available. Financing availability is subject to partner approval.
              </p>
            </section>
            <section id="warranty" className="scroll-mt-24 rounded-xl border border-slate-200 bg-surface-muted p-4">
              <h2 className="font-bold text-navy-950">4. Warranty Information</h2>
              <p className="mt-1">
                Workmanship and parts warranties are offered directly by the independent repair shop that
                performed your repair, as recorded on your approved quotation and digital warranty record. FixMate
                does not maintain an automated warranty fund. If you face an issue covered by a recorded warranty,
                submit a Warranty Claim from your Customer Dashboard so our team can assist in coordinating with
                the shop.
              </p>
            </section>
            <section>
              <h2 className="font-bold text-navy-950">5. Technician Listings</h2>
              <p className="mt-1">
                Pilot registration for independent repair shops is free and subject to admin verification. FixMate
                does not promise guaranteed customer leads and reserves the right to suspend listings that violate
                platform policies or receive unresolved quality concerns.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
