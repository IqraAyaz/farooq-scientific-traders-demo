import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ClipboardList, ClipboardPlus, Factory, Flame, FlaskConical, FlaskRound, GraduationCap, Mail,
  MessageCircle, Pill, Plus, ReceiptText, School, Send, Truck,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { buyers, facts, faqs, quoteSteps } from '../config/homepage.js';
import { glassBlowingHref, quickFitHref } from '../config/navigation.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { listProducts, useCatalog } from '../services/products.js';
import { useAsync } from '../hooks/useAsync.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { quoteTarget, whatsappReady } from '../lib/quote.js';
import { photos } from '../data/imagery.js';
import { useContent } from '../services/content.js';
import { Arrow, Icon, Photo, SkeletonCard, buttonClass, categoryIcons } from '../components/ui.jsx';
import { Enter } from '../components/motion.jsx';
import { SearchBox } from '../components/Layout.jsx';
import HeroSlider from '../components/HeroSlider.jsx';
import ProductCard from '../components/ProductCard.jsx';

// One heading size for every homepage section, so the page reads as one system.
const H2 = 'font-display text-[1.75rem] leading-tight text-brand md:text-[2.25rem]';
const SECTION = 'py-12 md:py-16';

/** Text with [bracketed placeholders] highlighted, so unconfirmed facts are easy to find and replace. */
function Ph({ text }) {
  return text.split(/(\[[^\]]+\])/g).map((part, i) =>
    part.startsWith('[')
      ? <mark key={i} className="rounded-sm bg-mint px-1 text-brand ring-1 ring-inset ring-accent/40">{part}</mark>
      : <Fragment key={i}>{part}</Fragment>);
}

/* ---------------- 1. Hero ---------------- */

function useHeroSlides(customImage) {
  const [failed, setFailed] = useState(() => new Set());
  const base = photos.heroSlides || [];
  const all = customImage && !base.some((s) => s.src === customImage)
    ? [{ label: 'Our work', src: customImage, focus: '72% 50%', alt: photos.alt.hero }, ...base]
    : base;
  return { slides: all.filter((s) => !failed.has(s.src)), markFailed: (src) => setFailed((f) => new Set(f).add(src)) };
}

function Hero() {
  const { count } = useQuote();
  const c = useContent('home');
  const { slides, markFailed } = useHeroSlides(c.heroImage);
  const hasPhotos = slides.length > 0;
  return (
    <section className="on-dark relative isolate bg-brand text-white" aria-labelledby="hero-title">
      {hasPhotos && (
        // Phones and tablets: the photos are a band above the text. Desktop: they fill the hero behind a brand-teal scrim.
        <HeroSlider slides={slides} onFail={markFailed}
          className="h-[min(58vw,24rem)] lg:absolute lg:inset-0 lg:-z-10 lg:h-auto"
          overlay={<div className="hero-scrim pointer-events-none absolute inset-0" />}
          controlsClassName="bottom-1 right-2 sm:right-5 lg:bottom-5 lg:right-8 xl:right-12" />
      )}
      {/* The text layer covers the photos on desktop: it lets clicks through so the slide controls stay usable. */}
      <div className="wrap py-8 sm:py-10 lg:pointer-events-none lg:flex lg:min-h-[min(calc(100svh-9.75rem),40rem)] lg:items-center lg:py-16">
        <Enter className="max-w-xl lg:pointer-events-auto">
          <h1 id="hero-title" className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.04] text-white">{c.heroTitle}</h1>
          <p className="mt-3 text-lg text-mint/90 sm:mt-4 sm:text-xl">{c.heroLede}</p>
          {/* Phones already have the search under the logo; the hero search is for wide screens. */}
          <SearchBox id="hero-search" size="lg" onDark className="mt-8 hidden lg:flex" />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap lg:mt-5">
            <Link to="/products" className={buttonClass('primary', 'whitespace-nowrap !px-3 sm:!px-6')}>Browse products<span className="hidden sm:inline-flex"><Arrow /></span></Link>
            <Link to={quoteTarget(count)} className={buttonClass('light', 'whitespace-nowrap !px-3 sm:!px-6')}>Request a quote</Link>
          </div>
        </Enter>
      </div>
    </section>
  );
}

/* ---------------- 2. Trust strip ---------------- */

function TrustStrip() {
  const wa = whatsappReady();
  const items = [
    { icon: Flame, text: 'Made in‑house' }, // non-breaking hyphen: never splits as "in- / house"
    { icon: Truck, text: `Fast delivery ${facts.deliveryTime}` },
    { icon: ClipboardList, text: 'One quote for whole lists' },
    // "WhatsApp support" is only claimed once a WhatsApp number is set; until then, the true alternative.
    wa ? { icon: MessageCircle, text: 'WhatsApp support' } : { icon: Mail, text: 'Quotes by email' },
  ];
  return (
    <section aria-label="Why order from us" className="border-b border-line bg-white">
      <ul className="wrap grid grid-cols-2 gap-x-4 gap-y-4 py-5 md:grid-cols-4 md:py-6">
        {items.map((it) => (
          <li key={it.text} className="flex items-center gap-2.5 sm:gap-3">
            <span className="grid h-9 w-9 shrink-0 sm:h-10 sm:w-10 place-items-center rounded-full bg-mint text-brand"><Icon as={it.icon} size={20} /></span>
            <span className="text-sm font-semibold leading-snug text-ink sm:text-[15px]"><Ph text={it.text} /></span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- 3. Categories ---------------- */

function Categories() {
  const { categories, products } = useCatalog();
  const n = (id) => products.filter((p) => p.category === id).length;
  const hasQuickFit = categories.some((c) => c.id === 'quick-fit');
  const tiles = [
    ...categories.map((c) => ({ key: c.id, to: `/products?category=${c.id}`, label: c.label, icon: categoryIcons[c.id] || FlaskConical, meta: `${n(c.id)} ${n(c.id) === 1 ? 'product' : 'products'}` })),
    ...(hasQuickFit ? [] : [{ key: 'quick-fit', to: quickFitHref(categories), label: 'Quick Fit glassware', icon: FlaskRound, meta: 'On request' }]),
    { key: 'glass-blowing', to: glassBlowingHref, label: 'Custom glass blowing', icon: Flame, meta: 'Made to order' },
  ];
  return (
    <section aria-labelledby="cat-title" className={SECTION}>
      <div className="wrap">
        <div className="flex items-end justify-between gap-4">
          <h2 id="cat-title" className={H2}>Shop by category</h2>
          <Link to="/products" className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:underline">All products<Arrow size={16} /></Link>
        </div>
        {/* 2 columns on phones, 4 on tablets, one row of 7 on desktop. The last tile spans to close the grid. */}
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {tiles.map((t) => (
            <li key={t.key} className="last:col-span-2 sm:last:col-span-2 lg:last:col-span-1">
              <Link to={t.to} className="group flex h-full min-h-[7.5rem] flex-col gap-3 rounded-lg border border-line bg-white p-4 transition-[border-color,box-shadow] duration-200 hover:border-brand hover:shadow-soft">
                <span className="grid h-11 w-11 place-items-center rounded-md bg-mint text-brand transition-colors duration-200 group-hover:bg-brand group-hover:text-white"><Icon as={t.icon} size={22} /></span>
                <span className="mt-auto">
                  <span className="block text-[15px] font-semibold leading-snug text-ink">{t.label}</span>
                  <span className="mt-0.5 block text-xs text-muted">{t.meta}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- 4. Who we supply ---------------- */

const buyerIcons = { schools: School, universities: GraduationCap, pharma: Pill, industrial: Factory };

function WhoWeSupply() {
  const { count } = useQuote();
  return (
    <section aria-labelledby="who-title" className={`border-y border-line bg-white ${SECTION}`}>
      <div className="wrap">
        <h2 id="who-title" className={H2}>Who we supply</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {buyers.map((b) => (
            <li key={b.id} className="rounded-lg bg-canvas p-4 sm:p-5">
              <Icon as={buyerIcons[b.id]} size={24} className="text-accent-stronger" />
              <p className="mt-3 text-[15px] font-semibold leading-snug text-ink">{b.label}</p>
              <p className="mt-1 text-sm text-muted">{b.line}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-muted">
          Ordering for an institution?{' '}
          <Link to={quoteTarget(count)} className="group inline-flex items-center gap-1 font-semibold text-brand hover:underline">Request a quote<Arrow size={14} /></Link>
        </p>
      </div>
    </section>
  );
}

/* ---------------- 5. Custom glass blowing ---------------- */

function GlassBlowing() {
  const c = useContent('home');
  return (
    <section aria-labelledby="gb-title" className="on-dark bg-deep text-white">
      <div className={`wrap grid items-center gap-8 lg:grid-cols-2 lg:gap-14 ${SECTION}`}>
        <div className="aspect-[16/10] overflow-hidden rounded-lg bg-brand lg:order-last">
          {/* Photo slot: set "Photo of your glass blowing" in the admin panel, or photos.glassblowing in data/imagery.js. */}
          <Photo src={c.gbImage} alt={photos.alt.glassblowing} className="object-[78%_45%]">
            <div className="grid h-full place-items-center text-mint/60"><Icon as={Flame} size={48} /></div>
          </Photo>
        </div>
        <div>
          <h2 id="gb-title" className={`${H2} !text-white`}>{c.gbTitle}</h2>
          <p className="mt-3 max-w-md text-lg text-mint/90">{c.gbLede}</p>
          <Link to={glassBlowingHref} className={buttonClass('primary', 'mt-6')}>Send your drawing<Arrow /></Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 6. How a quote works ---------------- */

const stepIcons = [ClipboardPlus, Send, ReceiptText];

function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className={SECTION}>
      <div className="wrap">
        <h2 id="how-title" className={H2}>How a quote works</h2>
        <ol className="mt-6 grid gap-3 md:grid-cols-3 md:gap-0">
          {quoteSteps.map((s, i) => (
            <li key={s} className="relative flex items-center gap-4 rounded-lg border border-line bg-white p-4 md:rounded-none md:border-y md:border-l md:border-r-0 md:p-6 md:first:rounded-l-lg md:last:rounded-r-lg md:last:border-r">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand text-white"><Icon as={stepIcons[i]} size={22} /></span>
              <span>
                <span className="block text-xs font-semibold tabular-nums text-accent-stronger">Step {i + 1}</span>
                <span className="block text-base font-semibold leading-snug text-ink md:text-lg">{s}</span>
              </span>
              {i < quoteSteps.length - 1 && (
                <span aria-hidden="true" className="absolute -right-3.5 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-full border border-line bg-canvas text-brand md:grid">
                  <ArrowRight size={14} strokeWidth={2} />
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- 7. FAQ ---------------- */

function Faq() {
  return (
    <section aria-labelledby="faq-title" className={`border-t border-line bg-white ${SECTION}`}>
      <div className="wrap grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <h2 id="faq-title" className={H2}>Questions</h2>
          <p className="mt-2 text-muted">Something else? <Link to="/contact" className="font-semibold text-brand underline-offset-4 hover:underline">Ask us</Link></p>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-semibold text-ink transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
                {f.q}
                <Icon as={Plus} size={20} className="shrink-0 text-brand transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl pb-5 pr-8 text-muted"><Ph text={f.a} /></p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 8. Enquiry band ---------------- */

function EnquiryBand() {
  const { count } = useQuote();
  return (
    <section aria-label="Enquiry" className="bg-mint">
      <div className="wrap flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-2xl leading-tight text-brand">Can’t find the item you need?</p>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <Link to="/contact" className={buttonClass('dark', '!px-4 sm:!px-6')}>Send an enquiry</Link>
          <Link to={quoteTarget(count)} className={buttonClass('secondary', '!px-4 sm:!px-6')}>Request a quote</Link>
        </div>
      </div>
    </section>
  );
}

/* Featured products: hidden until real products exist. Kept so it can be switched back on (render <Featured /> below). */
const FEATURED = ['conical-flask', 'burette', 'binocular-microscope'];
// eslint-disable-next-line no-unused-vars
function Featured() {
  const { data, loading } = useAsync(listProducts, []);
  const flagged = (data || []).filter((p) => p.featured);
  const picks = flagged.length ? flagged.slice(0, 6) : data ? FEATURED.map((id) => data.find((p) => p.id === id)).filter(Boolean) : [];
  return (
    <section className={SECTION} aria-labelledby="feat-title">
      <div className="wrap">
        <div className="flex items-end justify-between gap-4">
          <h2 id="feat-title" className={H2}>Featured products</h2>
          <Link to="/products" className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-brand hover:underline">All products<Arrow size={16} /></Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
          {loading && FEATURED.map((id) => <SkeletonCard key={id} />)}
          {picks.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  usePageMeta(`${siteConfig.name} | Laboratory glassware and equipment, Lahore`, 'Laboratory glassware manufacturers and glass blowers in New Anarkali, Lahore. Quick Fit glassware, laboratory equipment and scientific instruments. Request a quotation.');
  return (
    <>
      <Hero />
      <TrustStrip />
      <Categories />
      <WhoWeSupply />
      <GlassBlowing />
      <HowItWorks />
      <Faq />
      <EnquiryBand />
    </>
  );
}
