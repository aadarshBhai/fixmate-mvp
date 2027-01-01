import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import { FixMateLogo } from './Logo';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <FixMateLogo tone="light" />
            <p className="text-sm leading-relaxed text-slate-400">
              Repair Now. Pay Later. Connecting laptop owners in Bengaluru with independent, admin-verified local
              repair technicians.
            </p>
            <div className="space-y-1.5 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-brand-200" />
                <span>Bengaluru, Karnataka, India</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-brand-200" />
                <span>support@fixmate.in</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">Platform</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About FixMate
                </Link>
              </li>
              <li>
                <Link to="/technicians" className="hover:text-white transition-colors">
                  Find Technicians
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/technician/register" className="hover:text-white transition-colors">
                  Technician Registration
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">Support</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/contact?topic=Customer+Support" className="hover:text-white transition-colors">
                  Customer Support
                </Link>
              </li>
              <li>
                <Link to="/customer/login" className="hover:text-white transition-colors">
                  Customer Portal
                </Link>
              </li>
              <li>
                <Link to="/technician/login" className="hover:text-white transition-colors">
                  Technician Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">Legal & Trust</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link to="/terms#warranty" className="hover:text-white transition-colors">
                  Warranty Information
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="text-slate-400 hover:text-white transition-colors">
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-xs text-slate-400 space-y-2">
          <p>
            FixMate is a technology platform connecting laptop owners with independent local repair shops. FixMate
            does not own repair centres, does not provide pickup or delivery in this pilot, and is not a lender.
            Financing availability is subject to partner approval.
          </p>
          <p className="text-slate-500">© {year} FixMate. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
