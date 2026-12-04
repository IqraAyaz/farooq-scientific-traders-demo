import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ClipboardList, ClipboardPlus, Factory, Flame, GraduationCap, Mail,
  MessageCircle, Pill, Plus, ReceiptText, School, Send, Truck,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { buyers, facts, faqs, quoteSteps } from '../config/homepage.js';
import { categoryHref, glassBlowingHref } from '../config/navigation.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { listProducts, useCatalog } from '../services/products.js';
import { useAsync } from '../hooks/useAsync.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { quoteTarget, whatsappReady } from '../lib/quote.js';
import { photos } from '../data/imagery.js';
import { useContent } from '../services/content.js';
import { Arrow, Icon, Photo, SkeletonCard, buttonClass } from '../components/ui.jsx';
import { Enter } from '../components/motion.jsx';
import { CategoryArt } from '../components/GlassArt.jsx';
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
    { icon: Flame, text: 'Made in‑house', sub: 'Blown in our own workshop' }, // non-breaking hyphen: never splits as "in- / house"
    { icon: Truck, text: 'Fast delivery', sub: `Within Lahore in ${facts.deliveryTime}` },
    { icon: ClipboardList, text: 'One quote for whole lists', sub: 'Send the full list, get one price' },
    // "WhatsApp support" is only claimed once a WhatsApp number is set; until then, the true alternative.
    wa ? { icon: MessageCircle, text: 'WhatsApp support', sub: 'Ask about stock and sizes' } : { icon: Mail, text: 'Quotes by email', sub: 'Prices sent to your inbox' },
  ];
  // Dividers: a 2x2 grid on phones and tablets, one row of four on desktop.
  const cell = (i) => [
    i % 2 === 0 ? 'border-r pr-3 sm:pr-6' : 'pl-3 sm:pl-6',
    i >= 2 ? 'border-t lg:border-t-0' : '',
    i === 1 ? 'lg:border-r' : '',
    i === 3 ? 'lg:border-r-0' : '',
  ].join(' ');
  return (
    <section aria-label="Why order from us" className="relative border-b border-line bg-white">
      {/* A graduated scale along the top edge, the same mark as a measuring cylinder. */}
      <div aria-hidden="true" className="trust-scale absolute inset-x-0 top-0 h-2.5" />
      <ul className="wrap grid grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => (
          <li key={it.text} className={`flex items-center gap-2.5 border-line py-3 sm:gap-4 sm:py-7 lg:px-6 lg:first:pl-0 lg:last:pr-0 ${cell(i)}`}>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mint text-brand ring-1 ring-inset ring-accent/30 sm:h-12 sm:w-12">
              <Icon as={it.icon} size={16} className="sm:h-5 sm:w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-tight text-ink sm:text-[15px] sm:leading-snug"><Ph text={it.text} /></span>
              <span className="mt-0.5 hidden text-xs leading-snug text-muted sm:block"><Ph text={it.sub} /></span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- 3. Categories ---------------- */

// Each tile takes the next tone; the first category is the large tile on wide screens.
const CAT_TONES = [
  { bg: 'bg-deep text-white', art: 'dark', meta: 'text-mint/80', btn: 'border-mint/40 group-hover:border-mint group-hover:bg-mint group-hover:text-deep', fill: 'bg-accent' },
  { bg: 'bg-mint text-brand', art: 'light', meta: 'text-brand/75', btn: 'border-brand/30 group-hover:border-brand group-hover:bg-brand group-hover:text-white', fill: 'bg-accent-strong' },
  { bg: 'bg-brand text-white', art: 'dark', meta: 'text-mint/80', btn: 'border-mint/40 group-hover:border-mint group-hover:bg-mint group-hover:text-deep', fill: 'bg-mint' },
  { bg: 'bg-accent text-deep', art: 'onAccent', meta: 'text-deep/80', btn: 'border-deep/30 group-hover:border-deep group-hover:bg-deep group-hover:text-mint', fill: 'bg-deep' },
];
const CAT_SPANS = ['sm:col-span-2 lg:row-span-2', 'sm:col-span-2', '', ''];

// Phones only: long words get one soft hyphen so they break cleanly in the narrow tiles instead of mid-syllable.
const softBreak = (text) => text.replace(/[A-Za-z]{11,}/g, (w) => `${w.slice(0, Math.ceil(w.length / 2))}\u00AD${w.slice(Math.ceil(w.length / 2))}`);

function CategoryCard({ tile, index }) {
  const tone = CAT_TONES[index % CAT_TONES.length];
  const big = index === 0;
  const artPos = tile.image ? 'inset-0'
    : big ? '-right-5 -top-3 w-[72%] sm:-right-6 sm:-top-2 sm:w-[52%] lg:-right-10 lg:top-8 lg:w-[76%]'
    : index === 1 ? '-right-5 -top-3 w-[72%] sm:right-14 sm:top-0 sm:w-[44%] lg:right-16 lg:w-[40%]'
    : '-right-5 -top-3 w-[72%] sm:-right-6 sm:-top-4 sm:w-[56%] lg:-top-3 lg:w-[60%]';
  return (
    <li className={CAT_SPANS[index] ?? ''}>
      <Link to={tile.to}
        className={`cat-tile group relative isolate flex h-full min-h-[10rem] flex-col justify-end overflow-hidden rounded-lg py-4 pl-6 pr-2 sm:min-h-[13.5rem] sm:justify-between sm:py-6 sm:pl-12 sm:pr-6 ${tone.bg} ${big ? 'sm:min-h-[16.5rem] lg:pb-8' : ''}`}>
        {/* Graduated scale on the left edge; it fills like a cylinder when the tile is hovered or focused. */}
        <span aria-hidden="true" className="cat-gauge absolute bottom-4 left-2.5 top-4 w-3 sm:bottom-6 sm:left-5 sm:top-6">
          <span className={`cat-gauge-fill absolute bottom-0 left-0 w-[3px] rounded-full ${tone.fill}`} />
        </span>

        {/* Glassware drawing (or the category photo, once one is uploaded), cropped off the right edge. */}
        <span aria-hidden="true" className={`pointer-events-none absolute -z-10 transition-transform duration-500 ease-out group-hover:-translate-y-2 motion-reduce:transition-none ${artPos}`}>
          {tile.image
            ? <><img src={tile.image} alt="" loading="lazy" className="h-full w-full object-cover" /><span className="absolute inset-0 bg-gradient-to-t from-deep via-deep/60 to-deep/10" /></>
            : <CategoryArt id={tile.key} tone={tone.art} className="h-auto w-full" />}
        </span>

        <span className={`order-2 mt-1 text-xs font-semibold sm:order-1 sm:mt-0 ${tile.image ? 'text-mint' : tone.meta}`}>{tile.meta}</span>

        <span className={`order-1 flex items-end justify-between gap-4 sm:order-2 sm:mt-20 ${tile.image ? 'text-white' : ''}`}>
          <span className="min-w-0">
            <span className={`block max-sm:break-words font-display leading-tight sm:leading-[1.05] ${big ? 'text-[1.05rem] sm:max-w-[12ch] sm:text-[2.5rem] lg:text-[3.25rem]' : 'text-[1.05rem] sm:max-w-[14ch] sm:text-[1.65rem] lg:text-[1.4rem] xl:text-[1.5rem]'}`}><span className="sm:hidden">{softBreak(tile.label)}</span><span className="hidden sm:inline">{tile.label}</span></span>
            {big && tile.blurb && <span className={`mt-3 hidden max-w-xs text-sm sm:block ${tile.image ? 'text-mint' : tone.meta}`}>{tile.blurb}</span>}
          </span>
          <span className={`absolute right-3 top-3 grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors duration-300 sm:static sm:h-11 sm:w-11 ${tone.btn}`}>
            <ArrowRight size={18} aria-hidden="true" className="h-3.5 w-3.5 -rotate-45 sm:h-[18px] sm:w-[18px] transition-transform duration-300 group-hover:rotate-0 motion-reduce:transition-none" />
          </span>
        </span>
      </Link>
    </li>
  );
}

function Categories() {
  const { categories, products } = useCatalog();
  const n = (id) => products.filter((p) => p.category === id).length;
  // Categories with no products listed yet (Quick Fit, custom glassware) say so and open an enquiry.
  const tiles = categories.map((c) => ({
    key: c.id, to: categoryHref(c.id, products), label: c.label, blurb: c.blurb, image: c.image || photos.category?.[c.id],
    meta: n(c.id) ? `${n(c.id)} ${n(c.id) === 1 ? 'product' : 'products'}` : c.id === 'custom-glassware' ? 'Made to order' : 'On request',
  }));
  return (
    <section aria-labelledby="cat-title" className={SECTION}>
      <div className="wrap">
        <div className="flex items-end justify-between gap-4">
          <h2 id="cat-title" className={H2}>Shop by category</h2>
          <Link to="/products" className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:underline">All products<Arrow size={16} /></Link>
        </div>
        {/* Phones: a compact 2x2 grid. Tablets: two columns, first tile wide. Desktop: a large first tile beside a wide tile and two small ones. */}
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[16rem] lg:grid-cols-4">
          {tiles.map((t, i) => <CategoryCard key={t.key} tile={t} index={i} />)}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- 5. Who we supply ---------------- */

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

/* ---------------- 6. Custom glass blowing ---------------- */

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

/* ---------------- 7. How a quote works ---------------- */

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

/* ---------------- 8. FAQ ---------------- */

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

/* ---------------- 9. Enquiry band ---------------- */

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

/* ---------------- 4. Featured products ---------------- */

// Shown until the owner ticks "Featured on homepage" on products in the admin panel.
const FEATURED = ['conical-flask', 'burette', 'binocular-microscope', 'analytical-balance'];

function Featured() {
  const { data, loading } = useAsync(listProducts, []);
  const flagged = (data || []).filter((p) => p.featured);
  const picks = flagged.length ? flagged.slice(0, 4) : data ? FEATURED.map((id) => data.find((p) => p.id === id)).filter(Boolean) : [];
  if (!loading && !picks.length) return null;
  return (
    <section className={`border-t border-line ${SECTION}`} aria-labelledby="feat-title">
      <div className="wrap">
        <div className="flex items-end justify-between gap-4">
          <h2 id="feat-title" className={H2}>Featured products</h2>
          <Link to="/products" className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:underline">All products<Arrow size={16} /></Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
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
      <Featured />
      <WhoWeSupply />
      <GlassBlowing />
      <HowItWorks />
      <Faq />
      <EnquiryBand />
    </>
  );
}
