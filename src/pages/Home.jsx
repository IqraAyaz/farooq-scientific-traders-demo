import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Pause, Play } from 'lucide-react';
import { sectors, services, siteConfig } from '../config/siteConfig.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { listCategories, listProducts, useCatalog } from '../services/products.js';
import { useAsync } from '../hooks/useAsync.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { quoteTarget } from '../lib/quote.js';
import { photos } from '../data/imagery.js';
import { useContent } from '../services/content.js';
import { Arrow, Icon, Photo, SkeletonCard, buttonClass } from '../components/ui.jsx';
import { Enter } from '../components/motion.jsx';
import { HeroScene } from '../components/GlassArt.jsx';
import CategoryTile from '../components/CategoryTile.jsx';
import ProductCard from '../components/ProductCard.jsx';
import GlassBlowing from '../components/GlassBlowing.jsx';

const FEATURED = ['conical-flask', 'burette', 'binocular-microscope'];

// Confirmed services (siteConfig.services), each with a short qualifier. In-house work comes first.
const serviceShort = {
  'glassware-manufacturing': 'Made in-house',
  'glass-blowing': 'Blown to requirement',
  'quick-fit': 'Ground-joint apparatus',
  equipment: 'Instruments and apparatus',
  'general-order': 'Whole lists, one supplier',
};

// How the Quote Cart works, in the order a buyer does it. The numbers are a real sequence.
const steps = [
  ['Find each item', 'Search or browse the catalogue and choose the size you need.'],
  ['Add it to your Quote Cart', 'Set a quantity for each item. The cart keeps your list on this device until you send it.'],
  ['Send the list', 'Every item, size and quantity is written out for you. Check it and send it as one request.'],
  ['Get prices and availability', 'The shop replies with prices and availability for the whole list.'],
];

const SLIDE_MS = 5000;

/** Hero slideshow: photos crossfade behind the text every few seconds. The pause button stops it;
 *  for visitors who ask for reduced motion the photos swap without the fade. */
function useHeroSlides(customImage) {
  const [failed, setFailed] = useState(() => new Set());
  const base = photos.heroSlides || [];
  const all = customImage && !base.some((s) => s.src === customImage)
    ? [{ src: customImage, focus: '72% 50%', alt: photos.alt.hero }, ...base]
    : base;
  const slides = all.filter((s) => !failed.has(s.src));
  const markFailed = (src) => setFailed((f) => new Set(f).add(src));
  return { slides, markFailed };
}

function Hero() {
  const { count } = useQuote();
  const c = useContent('home');
  const { slides, markFailed } = useHeroSlides(c.heroImage);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const fullBleed = slides.length > 0;
  const active = slides.length ? index % slides.length : 0;
  const auto = slides.length > 1 && !paused;

  useEffect(() => {
    if (!auto) return undefined;
    const t = setInterval(() => { if (!document.hidden) setIndex((i) => (i + 1) % slides.length); }, SLIDE_MS);
    return () => clearInterval(t);
  }, [auto, active, slides.length]);

  return (
    <section className="on-dark relative isolate overflow-hidden bg-brand text-white" aria-label="Introduction"
      >
      {fullBleed && (
        // Phones: the photos form a band under the header with the text below on solid teal.
        // Wide screens: the photos fill the hero and a brand-teal scrim keeps the text side calm.
        <div className="absolute inset-x-0 top-0 -z-10 h-[min(calc(72px+56vw),calc(72px+22rem))] lg:inset-0 lg:h-auto">
          {slides.map((s, i) => (
            <img key={s.src} src={s.src} alt={i === active ? s.alt : ''} aria-hidden={i === active ? undefined : true}
              loading={i === 0 ? 'eager' : 'lazy'} decoding="async" onError={() => markFailed(s.src)}
              style={{ '--focus': s.focus, '--focus-m': s.mobileFocus || '50% 50%' }}
              className={`absolute inset-0 h-full w-full object-cover object-[var(--focus-m)] transition-opacity duration-1000 ease-out lg:object-[var(--focus)] ${i === active ? 'opacity-100' : 'opacity-0'}`} />
          ))}
          <div className="hero-scrim absolute inset-0" />
        </div>
      )}
      {slides.length > 1 && (
        <div className="absolute right-3 top-[calc(min(calc(72px+56vw),calc(72px+22rem))-3rem)] z-10 flex items-center lg:bottom-8 lg:right-8 lg:top-auto xl:right-12">
          {slides.map((s, i) => (
            <button key={s.src} type="button" aria-label={`Show photo ${i + 1} of ${slides.length}`} aria-pressed={i === active}
              onClick={() => setIndex(i)} className="group/dot grid h-11 w-8 place-items-center">
              <span className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ${i === active ? 'w-6 bg-white' : 'w-1.5 bg-white/55 group-hover/dot:bg-white/80'}`} />
            </button>
          ))}
          {(
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
              className="grid h-11 w-11 place-items-center rounded text-white/85 transition-colors hover:text-white">
              <Icon as={paused ? Play : Pause} size={16} />
            </button>
          )}
        </div>
      )}
      <div className={`wrap grid items-center gap-12 pb-12 md:pb-20 lg:min-h-[min(100svh,820px)] lg:pb-24 ${fullBleed
        ? 'pt-[calc(min(calc(72px+56vw),calc(72px+22rem))+1.75rem)] lg:pt-[calc(72px+4rem)]'
        : 'pt-[calc(72px+2.5rem)] lg:grid-cols-[1.15fr_1fr] lg:gap-16'}`}
        >
        <Enter className="max-w-2xl">
          <h1 className="font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.04] text-white">{c.heroTitle}</h1>
          <p className="lede mt-4 max-w-xl !text-base sm:mt-6 sm:!text-lg">{c.heroLede}</p>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:flex sm:flex-wrap">
            <Link to="/products" className={buttonClass('primary', '!px-4 sm:!px-6')}>Browse products<span className="hidden sm:inline-flex"><Arrow /></span></Link>
            <Link to={quoteTarget(count)} className={buttonClass('light', '!px-4 sm:!px-6')}>Request a quote</Link>
          </div>
          <div className="mt-10 hidden border-t border-mint/20 pt-5 text-sm md:block">
            {c.heroEyebrow && <p className="font-medium text-white">{c.heroEyebrow}</p>}
            <p className="mt-1 flex items-start gap-2 text-mint/90"><Icon as={MapPin} size={18} className="mt-0.5 shrink-0" />{siteConfig.addressLines[0]}, {siteConfig.addressLines[1]}, Lahore</p>
          </div>
        </Enter>

        {!fullBleed && (
          <Enter delay={0.1} className="mx-auto w-full max-w-[22rem] sm:max-w-[26rem] lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-deep">
              <HeroScene className="h-full w-full" />
            </div>
          </Enter>
        )}
      </div>
      <div className="ticks" aria-hidden="true" />
    </section>
  );
}

function TrustBand() {
  return (
    <section aria-label="Our services" className="bg-mint">
      <ul className="wrap grid grid-cols-2 lg:grid-cols-5">
        {services.map((s, i) => (
          <li key={s.id} className={`border-brand/15 py-5 pr-4 lg:border-l lg:px-5 lg:py-6 lg:first:border-l-0 lg:first:pl-0 ${i === 4 ? 'col-span-2 lg:col-span-1' : ''}`}>
            <p className="font-display text-lg leading-tight text-brand">{s.id === 'equipment' ? 'Laboratory equipment' : s.title}</p>
            <p className="mt-1 text-sm text-ink/80">{serviceShort[s.id]}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Categories() {
  useCatalog();
  const cats = listCategories();
  const layout = [
    { tone: 'deep', place: 'lg:col-span-7', min: 'min-h-[23rem] lg:min-h-[24rem]' },
    { tone: 'mint', place: 'lg:col-span-5', min: 'min-h-[23rem] lg:min-h-[24rem]' },
    { tone: 'mint', place: 'lg:col-span-5', min: 'min-h-[23rem] lg:min-h-[24rem]' },
    { tone: 'brand', place: 'lg:col-span-7', min: 'min-h-[23rem] lg:min-h-[24rem]' },
    { tone: 'mint', place: 'lg:col-span-12', min: 'min-h-[23rem] lg:min-h-[16rem]', wide: true },
  ];
  return (
    <section className="bg-canvas py-20 md:py-28" aria-labelledby="cat-title">
      <div className="wrap">
        <div className="mb-10 grid gap-4 md:mb-12 md:grid-cols-[1.2fr_1fr] md:items-end md:gap-6">
          <h2 id="cat-title" className="h-section">Browse by category</h2>
          <p className="lede max-w-md md:justify-self-end">Start from a category, or <Link to="/products" className="text-brand underline underline-offset-4">search the full catalogue</Link> if you know the item name.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-12">
          {cats.map((c, i) => {
            const l = layout[i % layout.length];
            return <div key={c.id} className={l.place}><CategoryTile category={c} tone={l.tone} wide={l.wide} className={`h-full w-full ${l.min}`} /></div>;
          })}
        </div>
      </div>
    </section>
  );
}

function Featured() {
  const { data, loading } = useAsync(listProducts, []);
  const flagged = (data || []).filter((p) => p.featured);
  const picks = flagged.length ? flagged.slice(0, 6) : data ? FEATURED.map((id) => data.find((p) => p.id === id)).filter(Boolean) : [];
  return (
    <section className="border-t border-line bg-canvas py-16 md:py-24" aria-labelledby="feat-title">
      <div className="wrap">
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between md:mb-12">
          <div>
            <h2 id="feat-title" className="h-section">Featured products</h2>
            <p className="mt-3 max-w-lg text-sm text-muted">Sample listings while the full product list is prepared. Prices and availability on request.</p>
          </div>
          <Link to="/products" className={buttonClass('secondary', 'self-start')}>View all products<Arrow size={16} /></Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {loading && FEATURED.map((id) => <SkeletonCard key={id} />)}
          {picks.map((p) => <ProductCard key={p.id} product={p} tone="light" />)}
        </div>
      </div>
    </section>
  );
}

function AboutBlock() {
  const c = useContent('home');
  return (
    <section className="bg-mint/50 py-20 md:py-28" aria-labelledby="about-title">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-24">
        <div>
          <h2 id="about-title" className="h-section">A laboratory supplier in New Anarkali, Lahore</h2>
          <p className="mt-6 max-w-xl text-lg">{siteConfig.name} manufactures laboratory glassware, blows custom glass apparatus, and supplies Quick Fit glassware, laboratory equipment and scientific instruments.</p>
          <Link to="/about" className={buttonClass('dark', 'mt-8')}>More about us<Arrow /></Link>
        </div>
        <div className="lg:order-first">
          {c.aboutImage ? (
            <div className="aspect-[4/3] overflow-hidden bg-mint"><Photo src={c.aboutImage} alt={photos.alt.about} /></div>
          ) : (
            <div className="border border-brand/15 bg-white p-6 sm:p-8">
              <p className="text-sm font-medium text-muted">Supplying</p>
              <ul className="mt-3 divide-y divide-line">
                {sectors.map((s) => <li key={s} className="py-3 font-display text-xl text-brand sm:text-2xl">{s}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="bg-canvas py-20 md:py-28" aria-labelledby="how-title">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="how-title" className="h-section">How a quotation works</h2>
          <p className="mt-4 max-w-md text-muted">Built for requisition lists: send everything you need in one request instead of item by item.</p>
        </div>
        <ol className="border-t border-brand/20">
          {steps.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-b border-brand/20 py-7 sm:grid-cols-[4.5rem_1fr]">
              <span className="font-display text-2xl leading-tight tabular-nums text-accent-stronger sm:text-3xl" aria-hidden="true">{i + 1}</span>
              <div><h3 className="text-2xl">{t}</h3><p className="mt-2 max-w-xl text-muted">{d}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function EnquiryCta() {
  const { count } = useQuote();
  return (
    <section className="bg-mint py-20 md:py-24" aria-labelledby="cta-title">
      <div className="wrap grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <h2 id="cta-title" className="h-section max-w-2xl">Can’t find the item you need?</h2>
          <p className="mt-5 max-w-xl text-lg text-ink/80">Describe it in a message, with the size and quantity if you know them. Special glassware can be blown to your drawing or sample.</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link to="/contact" className={buttonClass('dark')}>Send an enquiry<Arrow /></Link>
          <Link to={quoteTarget(count)} className={buttonClass('secondary')}>Request a quote</Link>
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
      <TrustBand />
      <Categories />
      <Featured />
      <AboutBlock />
      <GlassBlowing />
      <HowItWorks />
      <EnquiryCta />
    </>
  );
}
