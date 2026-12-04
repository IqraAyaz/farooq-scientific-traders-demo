import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ClipboardList, Menu, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { listCategories, useCatalog } from '../services/products.js';
import { useContent } from '../services/content.js';
import { quoteTarget } from '../lib/quote.js';
import ContactList from './ContactList.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import { Arrow, Icon, buttonClass } from './ui.jsx';
import { ease } from './motion.jsx';

const nav = [
  { to: '/products', label: 'Products' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

// PLACEHOLDER WORDMARK: replace with the real logo when the client provides one.
// A solid conical flask with graduation marks cut into it: one colour, no tile, no outline box.
function Mark({ className = '' }) {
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
export function Wordmark({ light = true }) {
  return (
    <Link to="/" className={`flex items-center gap-2.5 ${light ? 'text-white' : 'text-brand'}`} aria-label={`${siteConfig.name}, home`}>
      <Mark className={`h-8 w-8 shrink-0 max-[359px]:h-7 max-[359px]:w-7 ${light ? 'text-mint' : 'text-brand'}`} />
      <span className="font-display text-[1.125rem] leading-[1.05] max-[359px]:text-[0.98rem] sm:text-[1.3rem] sm:leading-none">Farooq<span className="block whitespace-nowrap sm:inline"> Scientific Traders</span></span>
    </Link>
  );
}

function DesktopLink({ to, label }) {
  return (
    <NavLink to={to} className="relative inline-flex min-h-[44px] items-center px-1 text-sm font-medium text-white/85 transition-colors duration-300 hover:text-white">
      {({ isActive }) => (
        <>
          <span className={isActive ? 'text-white' : ''}>{label}</span>
          {isActive && <motion.span layoutId="nav-line" className="absolute inset-x-0 bottom-1 h-px bg-mint" transition={{ duration: 0.4, ease }} />}
        </>
      )}
    </NavLink>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const { count, notice } = useQuote();
  useCatalog();
  const { notice: siteNotice } = useContent('home');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mainRef = useRef(null);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    // The open menu covers the page; stop the page scrolling underneath it.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnDesktop = () => { if (window.innerWidth >= 768) setOpen(false); };
    window.addEventListener('resize', closeOnDesktop);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', closeOnDesktop);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const solid = scrolled || open;
  const target = quoteTarget(count);
  const mobileLinks = [{ to: '/', label: 'Home', end: true }, ...nav, { to: '/quote', label: 'Quote Cart' }];

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-50 rounded bg-white px-4 py-2 text-brand focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      {siteNotice && <p className="bg-mint px-4 py-2 text-center text-xs text-brand">{siteNotice}</p>}
      <header className={`on-dark sticky top-0 z-40 transition-[background-color,box-shadow] duration-150 ${solid ? 'bg-deep shadow-[0_1px_0_rgba(205,239,234,0.14)]' : 'bg-transparent'}`}>
        <div className="wrap flex h-[72px] items-center justify-between gap-4">
          <Wordmark />
          <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
            {nav.map((n) => <DesktopLink key={n.to} {...n} />)}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/quote" aria-label={`Quote Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
              className="relative inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded px-2.5 text-sm font-medium text-white transition-colors duration-300 hover:bg-white/10">
              <Icon as={ClipboardList} />
              <span className="hidden lg:inline">Quote Cart</span>
              {count > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-semibold tabular-nums text-deep max-lg:absolute max-lg:right-0.5 max-lg:top-0.5">{count}</span>
              )}
            </Link>
            <span className="hidden sm:block md:hidden lg:block"><Link to={target} className={buttonClass('primary', '!min-h-[44px] whitespace-nowrap')}>Request a quote<Arrow size={16} /></Link></span>
            <button type="button" className="grid h-11 w-11 place-items-center rounded text-white transition-colors hover:bg-white/10 md:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
              <Icon as={open ? X : Menu} />
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav id="mobile-nav" aria-label="Main" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28, ease }}
              className="fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto overscroll-contain border-t border-mint/15 bg-deep pb-8 md:hidden">
              <ul className="wrap pt-2">
                {mobileLinks.map((n, i) => (
                  <motion.li key={n.to} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i, duration: 0.4, ease }}>
                    <NavLink to={n.to} end={n.end} className={({ isActive }) => `flex min-h-[52px] items-center justify-between border-b border-mint/10 font-display text-2xl ${isActive ? 'text-mint' : 'text-white'}`}>
                      {n.label}{n.to === '/quote' && count > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1.5 font-sans text-xs font-semibold tabular-nums text-deep">{count}</span>}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
              <div className="wrap mt-5"><Link to={target} className={buttonClass('primary', 'w-full')}>Request a quote<Arrow size={16} /></Link></div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <motion.main key={pathname} ref={mainRef} id="main" tabIndex={-1} className="-mt-[72px] flex-1 outline-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.22 }}>
        <ErrorBoundary resetKey={pathname}><Outlet /></ErrorBoundary>
      </motion.main>
      <p role="status" className="sr-only">{notice}</p>

      <footer className="on-dark relative bg-deep text-white">
        <div className="ticks" aria-hidden="true" />
        <div className="wrap grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div className="space-y-5">
            <Wordmark />
            <p className="max-w-xs text-sm text-mint">{siteConfig.tagline}. {siteConfig.location}.</p>
            <Link to={target} className={buttonClass('light', '!min-h-[44px]')}>Request a quote<Arrow size={16} /></Link>
          </div>
          <nav aria-label="Catalogue">
            <p className="mb-3 text-sm font-medium text-mint">Catalogue</p>
            <ul>
              {listCategories().map((c) => (
                <li key={c.id}><Link to={`/products?category=${c.id}`} className="inline-flex min-h-[44px] items-center text-sm text-white/80 transition-colors hover:text-white">{c.label}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Company">
            <p className="mb-3 text-sm font-medium text-mint">Company</p>
            <ul>
              {[{ to: '/about', label: 'About' }, { to: '/contact', label: 'Contact' }, { to: '/quote', label: 'Quote Cart' }, { to: '/contact?topic=glass-blowing', label: 'Custom glass blowing' }].map((n) => (
                <li key={n.to}><Link to={n.to} className="inline-flex min-h-[44px] items-center text-sm text-white/80 transition-colors hover:text-white">{n.label}</Link></li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="mb-3 text-sm font-medium text-mint">Visit and contact</p>
            <ContactList dark />
          </div>
        </div>
        <div className="border-t border-mint/10">
          <div className="wrap flex flex-col gap-1 py-5 text-xs text-mint/80 sm:flex-row sm:justify-between">
            <p>© {new Date().getFullYear()} {siteConfig.name}</p>
            {siteConfig.showDemoNotice && <p>Wordmark and product data are placeholders pending client confirmation.</p>}
          </div>
        </div>
      </footer>
    </div>
  );
}
