import { useId } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig.js';

// PLACEHOLDER WORDMARK: replace with the real logo when the client provides one.
// A solid conical flask with graduation marks cut into it: one colour, no tile, no outline box.
// Shared by the website header and footer and by the admin panel, so the logo is always the same.
export function Mark({ className = '' }) {
  const id = `fst-mark-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <mask id={id}>
        <rect width="32" height="32" fill="#fff" />
        <path d="M11.5 18.5h4M10 21.5h5.5M8.5 24.5h7" stroke="#000" strokeWidth="1.4" strokeLinecap="round" />
      </mask>
      <path mask={`url(#${id})`} fill="currentColor"
        d="M11.5 2.5h9a.9.9 0 0 1 0 1.8h-.9v7.4l6.9 12.4c1.1 2-.3 4.4-2.6 4.4H8.1c-2.3 0-3.7-2.4-2.6-4.4l6.9-12.4V4.3h-.9a.9.9 0 0 1 0-1.8Z" />
    </svg>
  );
}

/** The logo: flask mark plus the name. `light` is for dark backgrounds; `to` is where it links; `stacked` keeps the name on two lines in narrow spaces. */
export function Wordmark({ light = true, to = '/', label = `${siteConfig.name}, home`, stacked = false }) {
  return (
    <Link to={to} className={`flex min-h-[44px] shrink-0 items-center gap-2.5 ${light ? 'text-white' : 'text-brand'}`} aria-label={label}>
      <Mark className={`h-8 w-8 shrink-0 max-[359px]:h-7 max-[359px]:w-7 ${light ? 'text-mint' : 'text-brand'}`} />
      <span className={`font-display text-[1.125rem] leading-[1.05] max-[359px]:text-[0.98rem] ${stacked ? '' : 'sm:text-[1.3rem] sm:leading-none'}`}>Farooq<span className={`block whitespace-nowrap ${stacked ? '' : 'sm:inline'}`}> Scientific Traders</span></span>
    </Link>
  );
}
