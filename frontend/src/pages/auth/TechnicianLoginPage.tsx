import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Wrench } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Alert } from '../../components/UI';
import { TechnicianProfile, User } from '../../types';

export function TechnicianLoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{
        token: string;
        user: User;
        technicianProfile: TechnicianProfile | null;
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, expectedRole: 'technician' }),
      });
      setSession(res.token, res.user, res.technicianProfile);
      navigate('/technician/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface-muted min-h-[80vh] py-12 px-4">
      <div className="mx-auto max-w-md">
        <div className="card p-7 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-navy-950">Technician Portal Login</h1>
              <p className="text-xs text-slate-500">Manage bookings, quotations & shop profile</p>
            </div>
          </div>

          {error && <Alert type="error" className="mb-4">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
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
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
              {submitting ? 'Signing in...' : 'Sign In to Shop Portal'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600 space-y-2">
            <p>
              New repair shop?{' '}
              <Link to="/technician/register" className="font-semibold text-brand-600 hover:underline">
                Register free for the Bengaluru pilot
              </Link>
            </p>
            <p>
              Looking to repair your laptop?{' '}
              <Link to="/customer/login" className="font-semibold text-navy-900 hover:underline">
                Customer Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
