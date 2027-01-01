import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, MapPin, MessageSquare } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Alert } from '../components/UI';

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(searchParams.get('topic') || 'Customer Support');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, topic, message }),
      });
      setSuccess(res.message);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface-muted min-h-[75vh] py-12">
      <div className="container-page max-w-5xl">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Contact Us</p>
              <h1 className="mt-1 text-3xl font-bold text-navy-950">We’re here to help.</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Have a question about a booking, technician verification, warranty record, or EMI enquiry in
                Bengaluru? Reach out to the FixMate pilot team.
              </p>
            </div>

            <div className="card p-5 space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-brand-500" />
                <div>
                  <div className="text-sm font-semibold text-navy-950">Support Email</div>
                  <div className="text-sm text-slate-600">support@fixmate.in</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-brand-500" />
                <div>
                  <div className="text-sm font-semibold text-navy-950">Launch City</div>
                  <div className="text-sm text-slate-600">Bengaluru, Karnataka, India</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageSquare className="mt-0.5 h-5 w-5 text-brand-500" />
                <div>
                  <div className="text-sm font-semibold text-navy-950">Pilot Support</div>
                  <div className="text-xs text-slate-500">
                    For warranty claims tied to a booking, log in to your Customer Dashboard so we can link your
                    booking ID directly.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="card p-6 sm:p-8">
              <h2 className="text-lg font-bold text-navy-950">Send us a message</h2>
              <p className="mt-1 text-xs text-slate-500">Your enquiry is stored securely for our support team.</p>

              {error && <Alert type="error" className="mt-4">{error}</Alert>}
              {success && <Alert type="success" className="mt-4">{success}</Alert>}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Full Name *</label>
                    <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Phone</label>
                    <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Email *</label>
                    <input
                      type="email"
                      className="input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Topic</label>
                    <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
                      <option>Customer Support</option>
                      <option>Technician Registration</option>
                      <option>EMI Enquiry</option>
                      <option>Warranty Support</option>
                      <option>Partnership</option>
                      <option>General Enquiry</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Message *</label>
                  <textarea
                    rows={5}
                    className="input"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    minLength={10}
                    placeholder="Tell us how we can help..."
                  />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
