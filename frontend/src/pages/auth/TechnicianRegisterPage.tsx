import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info, Store } from 'lucide-react';
import { ApiError, apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useMeta } from '../../hooks/useMeta';
import { Alert } from '../../components/UI';
import { TechnicianProfile, User } from '../../types';

export function TechnicianRegisterPage() {
  const { setSession } = useAuth();
  const { meta } = useMeta();
  const navigate = useNavigate();

  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [area, setArea] = useState('');
  const [pincode, setPincode] = useState('');
  const [landmark, setLandmark] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [bio, setBio] = useState('');
  const [supportedBrands, setSupportedBrands] = useState<string[]>([]);
  const [specialisations, setSpecialisations] = useState<string[]>([]);
  const [days, setDays] = useState('Mon – Sat');
  const [openTime, setOpenTime] = useState('10:00');
  const [closeTime, setCloseTime] = useState('20:00');
  const [warrantySummary, setWarrantySummary] = useState('');
  const [businessRegistrationNumber, setBusinessRegistrationNumber] = useState('');
  const [identityVerificationNote, setIdentityVerificationNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [errorDetails, setErrorDetails] = useState<Array<{ field: string; message: string }>>([]);
  const [attempted, setAttempted] = useState(false);
  const errorBoxRef = useRef<HTMLDivElement>(null);

  const showError = (message: string, details: Array<{ field: string; message: string }> = []) => {
    setError(message);
    setErrorDetails(details);
    setTimeout(() => {
      errorBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 30);
  };

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    setError('');
    setErrorDetails([]);

    const missing: Array<{ field: string; message: string }> = [];
    if (ownerName.trim().length < 2) missing.push({ field: 'Owner Name', message: 'Enter your full name.' });
    if (phone.trim().length < 8) missing.push({ field: 'Phone', message: 'Enter a valid phone number.' });
    if (!email.trim()) missing.push({ field: 'Email', message: 'Enter a valid email address.' });
    if (password.length < 8) missing.push({ field: 'Password', message: 'Password must be at least 8 characters.' });
    if (shopName.trim().length < 2) missing.push({ field: 'Shop Name', message: 'Enter your shop name.' });
    if (!area) missing.push({ field: 'Area', message: 'Select a Bengaluru area.' });
    if (shopAddress.trim().length < 8) {
      missing.push({ field: 'Full Shop Address', message: 'Please enter at least 8 characters.' });
    }
    if (experienceYears === '') missing.push({ field: 'Experience', message: 'Enter years of experience.' });
    if (supportedBrands.length === 0) {
      missing.push({ field: 'Supported Brands', message: 'Select at least one supported laptop brand.' });
    }
    if (specialisations.length === 0) {
      missing.push({ field: 'Repair Specialisations', message: 'Select at least one repair specialisation.' });
    }
    if (missing.length > 0) {
      showError(missing[0].message, missing);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        token: string;
        user: User;
        technicianProfile: TechnicianProfile;
      }>('/auth/register/technician', {
        method: 'POST',
        body: JSON.stringify({
          ownerName,
          email,
          phone,
          password,
          shopName,
          shopAddress,
          city: 'Bengaluru',
          area,
          pincode,
          landmark,
          experienceYears: Number(experienceYears || 0),
          bio,
          supportedBrands,
          specialisations,
          workingHours: { days, openTime, closeTime, notes: '' },
          warrantySummary,
          businessRegistrationNumber,
          identityVerificationNote,
        }),
      });
      setSession(res.token, res.user, res.technicianProfile);
      navigate('/technician/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        showError(err.message, err.details || []);
      } else {
        showError(err instanceof Error ? err.message : 'Registration failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface-muted min-h-[80vh] py-10 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Store className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-navy-950 sm:text-3xl">Register Your Laptop Repair Shop</h1>
          <p className="mt-2 text-sm text-slate-600">
            Join FixMate's Bengaluru pilot. Registration is free for independent shops. You can upload shop
            photographs and add indicative service prices right after registering.
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-xs text-brand-800 leading-relaxed">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          <p>
            All technician registrations remain <strong>pending admin verification</strong> before appearing in
            public search. Technicians cannot approve their own profiles. FixMate does not promise guaranteed
            customer leads.
          </p>
        </div>

        <div className="card p-6 sm:p-8">
          <div ref={errorBoxRef}>
            {error && (
              <Alert type="error" className="mb-5">
                <p className="font-semibold">{error}</p>
                {errorDetails.length > 1 && (
                  <ul className="mt-1.5 list-disc pl-4 space-y-0.5 text-xs">
                    {errorDetails.map((d, i) => (
                      <li key={i}>
                        <strong>{d.field}:</strong> {d.message}
                      </li>
                    ))}
                  </ul>
                )}
              </Alert>
            )}
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-8">
            {/* Account & Owner */}
            <section className="space-y-4">
              <h2 className="border-b border-slate-100 pb-2 text-base font-bold text-navy-950">
                1. Owner & Account Details
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Technician / Owner Name *</label>
                  <input className="input" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required />
                </div>
                <div>
                  <label className="label">Phone Number *</label>
                  <input
                    className="input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="+91 98XXXXXXXX"
                  />
                </div>
                <div>
                  <label className="label">Email Address *</label>
                  <input
                    type="email"
                    className="input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="shop@example.com"
                  />
                </div>
                <div>
                  <label className="label">Password *</label>
                  <input
                    type="password"
                    className="input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    placeholder="At least 8 characters"
                  />
                </div>
              </div>
            </section>

            {/* Shop details */}
            <section className="space-y-4">
              <h2 className="border-b border-slate-100 pb-2 text-base font-bold text-navy-950">
                2. Physical Shop Details (Bengaluru)
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label">Shop / Business Name *</label>
                  <input
                    className="input"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    required
                    placeholder="e.g. Precision Laptop Care"
                  />
                </div>
                <div>
                  <label className="label">Area *</label>
                  <select className="input" value={area} onChange={(e) => setArea(e.target.value)} required>
                    <option value="">Select Bengaluru area</option>
                    {meta.areas.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Pincode</label>
                  <input
                    className="input"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="e.g. 560038"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Full Shop Address *</label>
                  <textarea
                    rows={2}
                    className="input"
                    value={shopAddress}
                    onChange={(e) => setShopAddress(e.target.value)}
                    required
                    placeholder="Door/shop number, street, building name..."
                  />
                </div>
                <div>
                  <label className="label">Landmark</label>
                  <input
                    className="input"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near metro station or junction"
                  />
                </div>
                <div>
                  <label className="label">Years of Laptop Repair Experience *</label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    className="input"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    required
                    placeholder="e.g. 6"
                  />
                </div>
              </div>
              <div>
                <label className="label">Short Shop Bio</label>
                <textarea
                  rows={3}
                  className="input"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe your shop expertise, diagnostic approach, and laptop repair background..."
                />
              </div>
            </section>

            {/* Brands & Specialisations */}
            <section className="space-y-4">
              <h2 className="border-b border-slate-100 pb-2 text-base font-bold text-navy-950">
                3. Supported Brands & Repair Specialisations
              </h2>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="label !mb-0">Supported Laptop Brands *</label>
                  <span
                    className={`text-xs font-medium ${
                      attempted && supportedBrands.length === 0 ? 'text-red-600' : 'text-slate-500'
                    }`}
                  >
                    {supportedBrands.length} selected
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {meta.brands.map((brand) => {
                    const active = supportedBrands.includes(brand);
                    return (
                      <button
                        type="button"
                        key={brand}
                        onClick={() => toggleItem(supportedBrands, setSupportedBrands, brand)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? 'border-brand-500 bg-brand-50 text-brand-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {active && <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />}
                        {brand}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="label !mb-0">Repair Specialisations *</label>
                  <span
                    className={`text-xs font-medium ${
                      attempted && specialisations.length === 0 ? 'text-red-600' : 'text-slate-500'
                    }`}
                  >
                    {specialisations.length} selected
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {meta.categories.map((cat) => {
                    const active = specialisations.includes(cat.name);
                    return (
                      <button
                        type="button"
                        key={cat.slug}
                        onClick={() => toggleItem(specialisations, setSpecialisations, cat.name)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? 'border-brand-500 bg-brand-50 text-brand-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {active && <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />}
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Hours, Warranty & Verification */}
            <section className="space-y-4">
              <h2 className="border-b border-slate-100 pb-2 text-base font-bold text-navy-950">
                4. Working Hours, Warranty & Verification
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label">Working Days</label>
                  <input className="input" value={days} onChange={(e) => setDays(e.target.value)} />
                </div>
                <div>
                  <label className="label">Opening Time</label>
                  <input type="time" className="input" value={openTime} onChange={(e) => setOpenTime(e.target.value)} />
                </div>
                <div>
                  <label className="label">Closing Time</label>
                  <input type="time" className="input" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">Standard Warranty Summary</label>
                <input
                  className="input"
                  value={warrantySummary}
                  onChange={(e) => setWarrantySummary(e.target.value)}
                  placeholder="e.g. 30–90 days workmanship warranty; parts warranty varies by part type."
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">GST / Shop Registration No. (Private)</label>
                  <input
                    className="input"
                    value={businessRegistrationNumber}
                    onChange={(e) => setBusinessRegistrationNumber(e.target.value)}
                    placeholder="Optional — visible only to admin"
                  />
                </div>
                <div>
                  <label className="label">Verification Reference Note (Private)</label>
                  <input
                    className="input"
                    value={identityVerificationNote}
                    onChange={(e) => setIdentityVerificationNote(e.target.value)}
                    placeholder="Google Maps link or shop proof note"
                  />
                </div>
              </div>
            </section>

            {error && (
              <Alert type="error">
                <p className="font-semibold">{error}</p>
                {errorDetails.length > 1 && (
                  <ul className="mt-1.5 list-disc pl-4 space-y-0.5 text-xs">
                    {errorDetails.map((d, i) => (
                      <li key={i}>
                        <strong>{d.field}:</strong> {d.message}
                      </li>
                    ))}
                  </ul>
                )}
              </Alert>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
              {submitting ? 'Submitting registration...' : 'Submit Shop for Verification'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600">
            Already registered?{' '}
            <Link to="/technician/login" className="font-semibold text-brand-600 hover:underline">
              Technician Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
