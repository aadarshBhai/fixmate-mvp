import React from 'react';

interface LogoProps {
  compact?: boolean;
  tone?: 'dark' | 'light';
}

export function FixMateLogo({ compact = false, tone = 'dark' }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="3" y="4.5" width="18" height="12" rx="2.2" stroke="currentColor" strokeWidth="2" />
          <path d="M1.5 19.5H22.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M8.5 10.6L10.9 13L15.6 8.3"
            stroke="#93C5FD"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`text-lg font-extrabold tracking-tight ${
              tone === 'light' ? 'text-white' : 'text-navy-950'
            }`}
          >
            Fix<span className={tone === 'light' ? 'text-brand-200' : 'text-brand-500'}>Mate</span>
          </span>
          <span
            className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              tone === 'light' ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Bengaluru
          </span>
        </span>
      )}
    </span>
  );
}
