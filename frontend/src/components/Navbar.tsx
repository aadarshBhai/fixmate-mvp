import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, Menu, User as UserIcon, Wrench, X, ShieldCheck } from 'lucide-react';
import { FixMateLogo } from './Logo';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'technician'
      ? '/technician/dashboard'
      : '/customer/dashboard';

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-600' : 'text-slate-600 hover:text-navy-950'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-nav">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
          <FixMateLogo />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/technicians" className={navLinkClass}>
            Find Technicians
          </NavLink>
          <a href="/#how-it-works" className="text-sm font-medium text-slate-600 transition-colors hover:text-navy-950">
            How It Works
          </a>
          <NavLink to="/technician/register" className={navLinkClass}>
            For Technicians
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link to={dashboardPath} className="btn-secondary !py-2">
                <LayoutDashboard className="h-4 w-4 text-brand-500" />
                <span className="max-w-[120px] truncate">{user.name.split(' ')[0]}</span>
              </Link>
              <button onClick={handleLogout} className="btn-ghost !py-2 text-slate-600" title="Log out">
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLoginMenuOpen((v) => !v)}
                  onBlur={() => setTimeout(() => setLoginMenuOpen(false), 180)}
                  className="btn-ghost !py-2"
                >
                  <span>Login</span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>
                {loginMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-card-hover">
                    <Link
                      to="/customer/login"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-900 hover:bg-surface-muted"
                    >
                      <UserIcon className="h-4 w-4 text-brand-500" />
                      <div>
                        <div>Customer Login</div>
                        <div className="text-[11px] font-normal text-slate-500">Bookings & quotations</div>
                      </div>
                    </Link>
                    <Link
                      to="/technician/login"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-900 hover:bg-surface-muted"
                    >
                      <Wrench className="h-4 w-4 text-brand-500" />
                      <div>
                        <div>Technician Login</div>
                        <div className="text-[11px] font-normal text-slate-500">Shop portal & repairs</div>
                      </div>
                    </Link>
                    <div className="my-1 border-t border-slate-100" />
                    <Link
                      to="/admin/login"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 hover:bg-surface-muted hover:text-navy-900"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Admin Portal
                    </Link>
                  </div>
                )}
              </div>
              <Link to="/customer/register" className="btn-primary !py-2">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-navy-900 lg:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <div className="container-page space-y-1 py-4">
            {[
              { to: '/', label: 'Home' },
              { to: '/technicians', label: 'Find Technicians' },
              { to: '/technician/register', label: 'For Technicians' },
              { to: '/about', label: 'About Us' },
              { to: '/contact', label: 'Contact Us' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-navy-900 hover:bg-surface-muted"
              >
                {item.label}
              </Link>
            ))}
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-medium text-navy-900 hover:bg-surface-muted"
            >
              How It Works
            </a>

            <div className="my-3 border-t border-slate-100 pt-3">
              {user ? (
                <div className="space-y-2">
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Go to Dashboard
                  </Link>
                  <button onClick={handleLogout} className="btn-secondary w-full">
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  <Link
                    to="/customer/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    Get Started
                  </Link>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/customer/login"
                      onClick={() => setMobileOpen(false)}
                      className="btn-secondary !px-3 text-xs"
                    >
                      Customer Login
                    </Link>
                    <Link
                      to="/technician/login"
                      onClick={() => setMobileOpen(false)}
                      className="btn-secondary !px-3 text-xs"
                    >
                      Technician Login
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
