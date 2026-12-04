import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ClipboardList, Mail, MapPin, Menu, MessageCircle, Phone, Search, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { GLASSWARE_GROUP, glassBlowingHref, navLinks, quickFitHref } from '../config/navigation.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { useCatalog } from '../services/products.js';
import { useContent } from '../services/content.js';
import { quoteTarget, waNumber, whatsappReady } from '../lib/quote.js';
import ContactList from './ContactList.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import { Arrow, Icon, buttonClass } from './ui.jsx';
import { ease } from './motion.jsx';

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
    <Link to="/" className={`flex shrink-0 items-center gap-2.5 ${light ? 'text-white' : 'text-brand'}`} aria-label={`${siteConfig.name}, home`}>
      <Mark className={`h-8 w-8 shrink-0 max-[359px]:h-7 max-[359px]:w-7 ${light ? 'text-mint' : 'text-brand'}`} />
      <span className="font-display text-[1.125rem] leading-[1.05] max-[359px]:text-[0.98rem] sm:text-[1.3rem] sm:leading-none">Farooq<span className="block whitespace-nowrap sm:inline"> Scientific Traders</span></span>
    </Link>
  );
}

/** Product search used in the header (and reusable elsewhere). Submits to the catalogue. */
export function SearchBox({ id, size = 'md', className = '', autoFocus = false, onDark = false, placeholder = 'Search glassware, equipment, size…' }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  useEffect(() => { setQ(pathname === '/products' ? params.get('q') || '' : ''); }, [pathname, params]);
  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/products?q=${encodeURIComponent(term)}` : '/products');
  };
  const big = size === 'lg';
  return (
    <form role="search" onSubmit={submit} className={`relative flex w-full ${className}`}>
      <label htmlFor={id} className="sr-only">Search products</label>
      <Icon as={Search} size={big ? 20 : 18} className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted ${big ? 'left-4' : 'left-3.5'}`} />
      <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} autoFocus={autoFocus} enterKeyHint="search"
        placeholder={placeholder}
        className={`w-full min-w-0 rounded-l border border-r-0 ${onDark ? 'border-white' : 'border-line'} bg-white text-base text-ink placeholder:text-muted transition-colors hover:border-edge focus:border-brand ${big ? 'h-14 pl-12 pr-3' : 'h-11 pl-10 pr-3'}`} />
      <button type="submit" className={`shrink-0 rounded-r font-semibold transition-colors ${onDark ? 'bg-accent text-deep hover:bg-mint' : 'bg-brand text-white hover:bg-deep'} ${big ? 'h-14 px-6' : 'h-11 px-4 text-sm'}`}>Search</button>
    </form>
  );
}

function CartLink({ count }) {
  return (
    <Link to="/quote" className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded px-2 text-brand transition-colors hover:bg-mint"
      aria-label={count ? `Quote Cart, ${count} ${count === 1 ? 'item' : 'items'}` : 'Quote Cart'}>
      <Icon as={ClipboardList} size={22} />
      <span className="hidden text-sm font-semibold lg:inline">Quote Cart</span>
      {count > 0 && <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold tabular-nums text-deep lg:static lg:h-6 lg:min-w-6">{count}</span>}
    </Link>
  );
}

/** "All Products" mega-menu: every category as a column of text links. No images, no descriptions. */
function MegaMenu({ id, categories, products, onClose }) {
  return (
    <motion.div id={id} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18, ease }}
      className="absolute inset-x-0 top-full z-50 border-b border-line bg-white shadow-[0_12px_24px_-12px_rgba(8,47,57,0.25)]">
      <div className="wrap grid grid-cols-3 gap-x-8 gap-y-6 py-7 lg:grid-cols-6">
        {categories.map((c) => {
          const items = products.filter((p) => p.category === c.id);
          return (
            <div key={c.id}>
              <Link to={`/products?category=${c.id}`} onClick={onClose} className="block text-sm font-semibold leading-snug text-brand hover:underline">{c.label}</Link>
              <ul className="mt-2 space-y-0.5">
                {items.slice(0, 5).map((p) => (
                  <li key={p.id}><Link to={`/products/${p.id}`} onClick={onClose} className="block py-1 text-sm leading-snug text-ink/80 transition-colors hover:text-brand hover:underline">{p.name}</Link></li>
                ))}
                <li><Link to={`/products?category=${c.id}`} onClick={onClose} className="block py-1 text-sm font-medium text-accent-stronger hover:underline">View all ({items.length})</Link></li>
              </ul>
            </div>
          );
        })}
        <div>
          <p className="text-sm font-semibold leading-snug text-brand">Made and supplied to order</p>
          <ul className="mt-2 space-y-0.5">
            <li><Link to={quickFitHref(categories)} onClick={onClose} className="block py-1 text-sm text-ink/80 hover:text-brand hover:underline">Quick Fit glassware</Link></li>
            <li><Link to={glassBlowingHref} onClick={onClose} className="block py-1 text-sm text-ink/80 hover:text-brand hover:underline">Custom glass blowing</Link></li>
            <li><Link to="/products" onClick={onClose} className="block py-1 text-sm font-medium text-accent-stronger hover:underline">All products</Link></li>
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

export default function Layout() {
  const { pathname, search } = useLocation();
  const { count, notice } = useQuote();
  const { categories, products } = useCatalog();
  const { notice: siteNotice } = useContent('home');
  const [open, setOpen] = useState(false);       // mobile menu
  const [mega, setMega] = useState(false);       // desktop "All Products" menu
  const [scrolled, setScrolled] = useState(false);
  const mainRef = useRef(null);
  const headerRef = useRef(null);
  const megaRef = useRef(null);
  const megaId = 'mega-menu';
  const links = navLinks(categories);
  const target = quoteTarget(count);
  const wa = whatsappReady();

  useEffect(() => {
    setOpen(false);
    setMega(false);
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);
  useEffect(() => { setMega(false); setOpen(false); }, [search]);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // Escape closes either menu; a click outside closes the mega-menu.
  useEffect(() => {
    if (!open && !mega) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); setMega(false); } };
    const onDown = (e) => { if (mega && !megaRef.current?.contains(e.target)) setMega(false); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    let restore;
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      restore = () => { document.body.style.overflow = prev; };
    }
    const closeOnDesktop = () => { if (window.innerWidth >= 1024) setOpen(false); };
    window.addEventListener('resize', closeOnDesktop);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('resize', closeOnDesktop);
      restore?.();
    };
  }, [open, mega]);

  const isActive = (to) => {
    const [p, q] = to.split('?');
    return q ? pathname === p && search === `?${q}` : pathname === p;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-[60] rounded bg-white px-4 py-2 text-brand focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      {siteNotice && <p className="bg-mint px-4 py-2 text-center text-xs text-brand">{siteNotice}</p>}

      {/* Utility bar: scrolls away, so the sticky header below stays compact. Phone and WhatsApp appear once set in siteConfig. */}
      <div className="hidden bg-deep text-xs text-mint lg:block">
        <div className="wrap flex h-9 items-center justify-between gap-6">
          <ul className="flex items-center gap-5">
            <li className="flex items-center gap-1.5"><Icon as={MapPin} size={14} />New Anarkali, Lahore</li>
            {siteConfig.phone && <li><a href={`tel:${siteConfig.phone.replace(/\s/g, '')}`} className="flex items-center gap-1.5 hover:text-white"><Icon as={Phone} size={14} />{siteConfig.phone}</a></li>}
            {wa && <li><a href={`https://wa.me/${waNumber(siteConfig.whatsappNumber)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white"><Icon as={MessageCircle} size={14} />WhatsApp</a></li>}
            <li><a href={`mailto:${siteConfig.email}`} className="flex items-center gap-1.5 hover:text-white"><Icon as={Mail} size={14} />{siteConfig.email}</a></li>
          </ul>
          <ul className="flex items-center gap-5">
            <li><Link to="/about" className="hover:text-white">About us</Link></li>
            <li><Link to={target} className="font-semibold text-white hover:underline">Request a quote</Link></li>
          </ul>
        </div>
      </div>

      <header ref={headerRef} className={`sticky top-0 z-40 bg-white transition-shadow duration-200 ${scrolled || open ? 'shadow-[0_1px_0_#D5DAD3,0_6px_16px_-10px_rgba(8,47,57,0.3)]' : 'shadow-[0_1px_0_#D5DAD3]'}`}>
        <div className="wrap flex h-16 items-center gap-3 lg:h-[72px] lg:gap-8">
          <Wordmark light={false} />
          <SearchBox id="h-search" className="mx-auto hidden max-w-2xl lg:flex" />
          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <CartLink count={count} />
            <button type="button" className="grid h-11 w-11 place-items-center rounded text-brand transition-colors hover:bg-mint lg:hidden"
              aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
              <Icon as={open ? X : Menu} />
            </button>
          </div>
        </div>

        {/* Phones and tablets: full-width search under the logo; it tucks away once the page scrolls. */}
        <div className={`grid transition-[grid-template-rows] duration-200 lg:hidden ${scrolled && !open ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}>
          <div className="overflow-hidden">
            <div className="wrap pb-3"><SearchBox id="m-search" placeholder="Search products" /></div>
          </div>
        </div>

        {/* Desktop nav bar with the mega-menu. */}
        <div ref={megaRef} className="relative hidden bg-brand lg:block">
          <nav aria-label="Main" className="wrap flex h-12 items-center gap-1">
            <button type="button" aria-expanded={mega} aria-controls={megaId} onClick={() => setMega((m) => !m)}
              className={`mr-3 inline-flex h-12 items-center gap-2 px-4 text-sm font-semibold transition-colors ${mega ? 'bg-deep text-white' : 'bg-accent text-deep hover:bg-mint'}`}>
              <Icon as={Menu} size={18} />All Products<Icon as={ChevronDown} size={16} className={`transition-transform duration-200 ${mega ? 'rotate-180' : ''}`} />
            </button>
            {links.map((n) => (
              <Link key={n.label} to={n.to} aria-current={isActive(n.to) ? 'page' : undefined}
                className={`relative inline-flex h-12 items-center px-3 text-sm font-medium transition-colors hover:text-white ${isActive(n.to) ? 'text-white' : 'text-white/80'}`}>
                {n.label}
                {isActive(n.to) && <span className="absolute inset-x-3 bottom-2 h-0.5 bg-mint" />}
              </Link>
            ))}
          </nav>
          <AnimatePresence>
            {mega && <MegaMenu id={megaId} categories={categories} products={products} onClose={() => setMega(false)} />}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav id="mobile-nav" aria-label="Main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
              style={{ top: headerRef.current?.getBoundingClientRect().bottom ?? 64 }}
              className="fixed inset-x-0 bottom-0 overflow-y-auto overscroll-contain border-t border-line bg-white pb-10 lg:hidden">
              <div className="wrap">
                <p className="pb-1 pt-5 text-xs font-semibold text-muted">Products</p>
                <ul className="divide-y divide-line border-b border-line">
                  <li><Link to="/products" className="flex min-h-[48px] items-center justify-between font-semibold text-brand">All products<Arrow size={16} /></Link></li>
                  <li><Link to={`/products?category=${GLASSWARE_GROUP.id}`} className="flex min-h-[48px] items-center text-ink">All glassware</Link></li>
                  {categories.map((c) => (
                    <li key={c.id}><Link to={`/products?category=${c.id}`} className="flex min-h-[48px] items-center text-ink">{c.label}</Link></li>
                  ))}
                  <li><Link to={quickFitHref(categories)} className="flex min-h-[48px] items-center text-ink">Quick Fit glassware</Link></li>
                  <li><Link to={glassBlowingHref} className="flex min-h-[48px] items-center text-ink">Custom glass blowing</Link></li>
                </ul>
                <p className="pb-1 pt-6 text-xs font-semibold text-muted">Company</p>
                <ul className="divide-y divide-line border-b border-line">
                  {[{ to: '/', label: 'Home' }, { to: '/about', label: 'About us' }, { to: '/contact', label: 'Contact' }, { to: '/quote', label: 'Quote Cart' }].map((n) => (
                    <li key={n.to}>
                      <NavLink to={n.to} end className={({ isActive: a }) => `flex min-h-[48px] items-center justify-between ${a ? 'font-semibold text-brand' : 'text-ink'}`}>
                        {n.label}{n.to === '/quote' && count > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1.5 text-xs font-semibold tabular-nums text-deep">{count}</span>}
                      </NavLink>
                    </li>
                  ))}
                </ul>
                <Link to={target} className={buttonClass('dark', 'mt-6 w-full')}>Request a quote<Arrow size={16} /></Link>
                <p className="mt-6 flex items-start gap-2 text-sm text-muted"><Icon as={MapPin} size={18} className="mt-0.5 shrink-0" />{siteConfig.address}</p>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <motion.main key={pathname} ref={mainRef} id="main" tabIndex={-1} className="flex-1 outline-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.22 }}>
        <ErrorBoundary resetKey={pathname}><Outlet /></ErrorBoundary>
      </motion.main>
      <p role="status" className="sr-only">{notice}</p>

      <footer className="on-dark relative bg-deep text-white">
        <div className="ticks" aria-hidden="true" />
        <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:py-14 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
          <div className="col-span-2 space-y-5 lg:col-span-1">
            <Wordmark />
            <p className="max-w-xs text-sm text-mint">{siteConfig.tagline}. {siteConfig.location}.</p>
            <Link to={target} className={buttonClass('light', '!min-h-[44px]')}>Request a quote<Arrow size={16} /></Link>
          </div>
          <nav aria-label="Catalogue">
            <p className="mb-2 text-sm font-medium text-mint">Catalogue</p>
            <ul>
              {categories.map((c) => (
                <li key={c.id}><Link to={`/products?category=${c.id}`} className="inline-flex min-h-[44px] items-center text-sm text-white/80 transition-colors hover:text-white">{c.label}</Link></li>
              ))}
              <li><Link to={quickFitHref(categories)} className="inline-flex min-h-[44px] items-center text-sm text-white/80 transition-colors hover:text-white">Quick Fit glassware</Link></li>
            </ul>
          </nav>
          <nav aria-label="Company">
            <p className="mb-2 text-sm font-medium text-mint">Company</p>
            <ul>
              {[{ to: '/about', label: 'About us' }, { to: '/contact', label: 'Contact' }, { to: '/quote', label: 'Quote Cart' }, { to: glassBlowingHref, label: 'Custom glass blowing' }].map((n) => (
                <li key={n.to}><Link to={n.to} className="inline-flex min-h-[44px] items-center text-sm text-white/80 transition-colors hover:text-white">{n.label}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="col-span-2 lg:col-span-1">
            <p className="mb-3 text-sm font-medium text-mint">Visit and contact</p>
            <ContactList dark />
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.mapQuery)}`} target="_blank" rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-white underline-offset-4 hover:underline">
              <Icon as={MapPin} size={16} />Open in Google Maps
            </a>
          </div>
        </div>
        <div className="border-t border-mint/10">
          <div className="wrap flex flex-col gap-1 py-5 text-xs text-mint/80 sm:flex-row sm:justify-between">
            <p>© {new Date().getFullYear()} {siteConfig.name}</p>
            {siteConfig.showDemoNotice && <p>Wordmark and product data are placeholders pending client confirmation.</p>}
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp button: only once a WhatsApp number is set in siteConfig. */}
      {wa && !open && (
        <a href={`https://wa.me/${waNumber(siteConfig.whatsappNumber)}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp"
          className="fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#1FAF5A] text-white shadow-[0_6px_20px_-6px_rgba(8,47,57,0.5)] transition-transform hover:scale-105">
          <Icon as={MessageCircle} size={26} />
        </a>
      )}
    </div>
  );
}
