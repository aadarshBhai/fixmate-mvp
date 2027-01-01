import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, UserPlus } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useMeta } from '../../hooks/useMeta';
import { Alert } from '../../components/UI';
import { User } from '../../types';

export function CustomerRegisterPage() {
  const { setSession } = useAuth();
  const { meta } = useMeta();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [area, setArea] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: User }>('/auth/register/customer', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          city: 'Bengaluru',
          area,
        }),
      });
      setSession(res.token, res.user, null);
      navigate('/customer/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface-muted min-h-[80vh] py-12 px-4">
      <div className="mx-auto max-w-md">
        <div className="card p-7 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-navy-950">Create Customer Account</h1>
              <p className="text-xs text-slate-500">Book verified laptop repairs in Bengaluru</p>
            </div>
          </div>

          {error && <Alert type="error" className="mb-4">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name *</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Rohan Kulkarni"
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
                placeholder="you@example.com"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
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
                <label className="label">Bengaluru Area</label>
                <select className="input" value={area} onChange={(e) => setArea(e.target.value)}>
                  <option value="">Select area</option>
                  {meta.areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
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

            <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
              {submitting ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600 space-y-2">
            <p>
              Already have an account?{' '}
              <Link to="/customer/login" className="font-semibold text-brand-600 hover:underline">
                Log in
              </Link>
            </p>
            <p>
              Run a repair shop?{' '}
              <Link to="/technician/register" className="font-semibold text-navy-900 hover:underline">
                Register as a Technician
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
