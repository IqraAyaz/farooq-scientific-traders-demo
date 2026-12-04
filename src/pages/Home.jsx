import { Link } from 'react-router-dom';
import { ClipboardCheck, Factory, Flame, Link2, MapPin, Microscope } from 'lucide-react';
import { sectors, services, siteConfig } from '../config/siteConfig.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { listCategories, listProducts, useCatalog } from '../services/products.js';
import { useAsync } from '../hooks/useAsync.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { quoteTarget } from '../lib/quote.js';
import { photos } from '../data/imagery.js';
import { useContent } from '../services/content.js';
import { Arrow, Icon, Photo, SkeletonCard, buttonClass } from '../components/ui.jsx';
import { DrawLine, MaskReveal, Parallax, Reveal, SplitText } from '../components/motion.jsx';
import { HeroScene, ProductArt } from '../components/GlassArt.jsx';
import CategoryTile from '../components/CategoryTile.jsx';
import ProductCard from '../components/ProductCard.jsx';
import GlassBlowing from '../components/GlassBlowing.jsx';

const FEATURED = ['conical-flask', 'burette', 'binocular-microscope'];

const sectorText = `${sectors.slice(0, -1).map((s) => s.replace(' laboratories', '')).join(', ').toLowerCase()} and ${sectors.at(-1).toLowerCase()}`;

// Confirmed services (siteConfig.services), with an icon each. In-house work comes first.
const serviceIcons = { 'glassware-manufacturing': Factory, 'glass-blowing': Flame, 'quick-fit': Link2, equipment: Microscope, 'general-order': ClipboardCheck };
const serviceShort = {
  'glassware-manufacturing': 'Made in-house',
  'glass-blowing': 'Blown to requirement',
  'quick-fit': 'Ground-joint apparatus',
  equipment: 'Instruments and apparatus',
  'general-order': 'Whole lists, one supplier',
};

const reasons = [
  ['We make glassware, not only sell it', 'Our own glassware manufacturing and glass blowing means standard items and special apparatus can both be made to your requirement.'],
  ['Glassware and equipment in one place', 'Quick Fit glassware, everyday glassware, instruments and consumables, so one enquiry can cover a whole laboratory list.'],
  ['A Quote Cart, not guesswork', 'Add items with the size and quantity you need, then request prices and availability for the whole list in one WhatsApp message.'],
  ['An office you can visit', `${siteConfig.addressLines[0]}, ${siteConfig.addressLines[1]}, Lahore.`],
];

// Rows of the decorative graduated scale beside the hero artwork.
const scale = Array.from({ length: 21 }, (_, i) => i);

function Hero() {
  const { count } = useQuote();
  const c = useContent('home');
  return (
    <section className="on-dark relative isolate overflow-hidden bg-gradient-to-br from-deep via-brand to-brand text-white">
      <div className="wrap grid items-center gap-12 pb-16 pt-[calc(72px+3rem)] md:pb-20 lg:min-h-[min(100svh,820px)] lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:pb-24">
        <div className="max-w-2xl">
          <Reveal y={10}><p className="eyebrow">{c.heroEyebrow}</p></Reveal>
          <SplitText as="h1" key={c.heroTitle} text={c.heroTitle} emphasis={c.heroEmphasis} delay={0.25}
            className="mt-6 block font-display text-[clamp(2.5rem,5vw,4.4rem)] leading-[1.04] text-white" />
          <Reveal delay={0.9}>
            <p className="lede mt-7 max-w-xl">{c.heroLede}</p>
          </Reveal>
          <Reveal delay={1.05} y={22}>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/products" className={buttonClass('primary')}>Explore products<Arrow /></Link>
              <Link to={quoteTarget(count)} className={buttonClass('light')}>Request a quote</Link>
            </div>
            <p className="mt-8 flex items-start gap-2 text-sm text-mint/90"><Icon as={MapPin} size={18} className="mt-0.5 shrink-0" />{siteConfig.addressLines[0]}, {siteConfig.addressLines[1]}, Lahore</p>
          </Reveal>
        </div>

        <div className="relative mx-auto w-full max-w-[32rem] lg:max-w-none">
          <div className="absolute -right-3 -top-3 hidden h-full w-full rounded-t-full border border-mint/25 sm:block" aria-hidden="true" />
          <Parallax offset={22}>
            <MaskReveal eager from="bottom" duration={1.5} delay={0.35} className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-deep shadow-lift">
              <Photo eager src={c.heroImage} alt={photos.alt.hero}><HeroScene className="h-full w-full" /></Photo>
            </MaskReveal>
          </Parallax>
          <div className="absolute -left-5 bottom-10 hidden h-64 w-12 flex-col justify-between py-1 text-[0.625rem] font-medium tracking-wider text-mint/80 xl:flex" aria-hidden="true">
            {scale.filter((i) => i % 5 === 0).map((i) => <span key={i} className="flex items-center gap-1.5"><span className="w-4 border-t border-mint/70" />{100 - i * 5}</span>)}
          </div>
          {!c.heroImage && <p className="absolute bottom-3 right-4 text-[0.625rem] uppercase tracking-[0.18em] text-mint/70">Studio illustration</p>}
        </div>
      </div>
      <div className="ticks" aria-hidden="true" />
    </section>
  );
}

function TrustBand() {
  return (
    <section aria-label="Our services" className="bg-mint">
      <ul className="wrap grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-5">
        {services.map((s, i) => (
          <li key={s.id} className={`flex items-start gap-3 border-brand/15 py-5 pr-4 lg:border-l lg:px-5 lg:py-6 lg:first:border-l-0 lg:first:pl-0 ${i === 4 ? 'min-[480px]:col-span-2 lg:col-span-1' : ''}`}>
            <Icon as={serviceIcons[s.id]} size={24} className="mt-0.5 shrink-0 text-brand" />
            <div><p className="font-display text-lg leading-tight text-brand">{s.id === 'equipment' ? 'Laboratory equipment' : s.title}</p><p className="mt-1 text-sm text-ink/80">{serviceShort[s.id]}</p></div>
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
    { tone: 'deep', place: 'lg:col-span-7', min: 'min-h-[22rem] lg:min-h-[24rem]', from: 'left' },
    { tone: 'mint', place: 'lg:col-span-5', min: 'min-h-[22rem] lg:min-h-[24rem]', from: 'right' },
    { tone: 'accent', place: 'lg:col-span-5', min: 'min-h-[22rem] lg:min-h-[24rem]', from: 'left' },
    { tone: 'brand', place: 'lg:col-span-7', min: 'min-h-[22rem] lg:min-h-[24rem]', from: 'right' },
    { tone: 'mint', place: 'lg:col-span-12', min: 'min-h-[22rem] lg:min-h-[16rem]', from: 'bottom', wide: true },
  ];
  return (
    <section className="bg-canvas py-24 md:py-32" aria-labelledby="cat-title">
      <div className="wrap">
        <div className="mb-12 grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <p className="eyebrow">The range</p>
            <SplitText as="h2" inView text="Everything a laboratory bench needs" emphasis="laboratory" emphClass="italic text-accent-stronger" className="h-section mt-4 block" />
            <span id="cat-title" className="sr-only">Product categories</span>
          </div>
          <p className="lede max-w-md md:justify-self-end">Five categories to start from. The final range will be confirmed by the business.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-12">
          {cats.map((c, i) => {
            const l = layout[i % layout.length];
            return <MaskReveal key={c.id} from={l.from} duration={1.1} delay={0.05 * i} className={l.place}><CategoryTile category={c} index={i} tone={l.tone} wide={l.wide} className={`h-full w-full ${l.min}`} /></MaskReveal>;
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
    <section className="border-t border-line bg-canvas py-24 md:py-28" aria-labelledby="feat-title">
      <div className="wrap">
        <div className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">From the catalogue</p>
            <SplitText as="h2" inView text="Featured products" className="h-section mt-4 block" />
            <span id="feat-title" className="sr-only">Featured products</span>
            <p className="mt-3 max-w-lg text-sm text-muted">Sample listings while the full product list is prepared. Prices and availability on request.</p>
          </div>
          <Link to="/products" className={buttonClass('secondary', 'self-start')}>View all products<Arrow size={16} /></Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {loading && FEATURED.map((id) => <SkeletonCard key={id} />)}
          {picks.map((p, i) => <ProductCard key={p.id} product={p} tone={i === 1 ? 'dark' : 'light'} />)}
        </div>
      </div>
    </section>
  );
}

function AboutBlock() {
  return (
    <section className="bg-mint/50 py-24 md:py-28" aria-labelledby="about-title">
      <div className="wrap grid items-center gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
        <div className="mx-auto grid w-full max-w-lg grid-cols-6 grid-rows-5 gap-3 lg:mx-0" style={{ aspectRatio: '1 / 1' }}>
          <MaskReveal from="top" className="col-span-3 col-start-1 row-span-5 row-start-1 bg-brand"><ProductArt product={{ id: 'binocular-microscope', name: 'Microscope' }} tone="dark" className="h-full w-full p-3" /></MaskReveal>
          <MaskReveal from="right" delay={0.15} className="col-span-3 col-start-4 row-span-3 row-start-1 bg-mint"><ProductArt product={{ id: 'conical-flask', name: 'Conical flask' }} tone="light" className="h-full w-full p-2" /></MaskReveal>
          <MaskReveal from="bottom" delay={0.3} className="col-span-3 col-start-4 row-span-2 row-start-4 bg-accent"><ProductArt product={{ id: 'test-tubes', name: 'Test tubes' }} tone="onAccent" className="h-full w-full p-1" /></MaskReveal>
        </div>
        <div>
          <p className="eyebrow">About the business</p>
          <SplitText as="h2" inView text="A laboratory supplier in New Anarkali, Lahore" emphasis="New Anarkali, Lahore" emphClass="italic text-accent-stronger" className="h-section mt-4 block" />
          <span id="about-title" className="sr-only">About {siteConfig.name}</span>
          <Reveal>
            <p className="mt-6 max-w-xl text-lg">{siteConfig.name} manufactures laboratory glassware, blows custom glass apparatus, and supplies equipment and scientific instruments to {sectorText}.</p>
            <p className="mt-4 max-w-xl text-muted">Find the item you need, add it to your Quote Cart with the size and quantity, and request a quotation on WhatsApp in one message.</p>
            <Link to="/about" className={buttonClass('dark', 'mt-8')}>More about us<Arrow /></Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Why() {
  return (
    <section className="bg-canvas py-24 md:py-32" aria-labelledby="why-title">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Why choose us</p>
          <SplitText as="h2" inView text="Straightforward supply for working laboratories" emphasis="working" emphClass="italic text-accent-stronger" className="h-section mt-4 block" />
          <span id="why-title" className="sr-only">Why choose {siteConfig.name}</span>
        </div>
        <ol>
          {reasons.map(([t, d], i) => (
            <li key={t}>
              <DrawLine className="h-px bg-brand/25" delay={0.05 * i} />
              <Reveal className="grid gap-2 py-8 sm:grid-cols-[4.5rem_1fr]">
                <span className="font-display text-3xl text-accent-stronger" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div><h3 className="text-2xl">{t}</h3><p className="mt-2 max-w-xl text-muted">{d}</p></div>
              </Reveal>
            </li>
          ))}
          <li><DrawLine className="h-px bg-brand/25" /></li>
        </ol>
      </div>
    </section>
  );
}

function EnquiryCta() {
  const { count } = useQuote();
  return (
    <section className="relative overflow-hidden bg-mint py-24 md:py-28" aria-labelledby="cta-title">
      <div className="pointer-events-none absolute -right-10 bottom-0 hidden h-[130%] w-[28rem] translate-y-[18%] opacity-60 lg:block" aria-hidden="true">
        <ProductArt product={{ id: 'conical-flask' }} tone="light" className="h-full w-full" />
      </div>
      <div className="wrap relative">
        <p className="eyebrow">Enquiries</p>
        <SplitText as="h2" inView text="Tell us what your laboratory needs." emphasis="laboratory" emphClass="italic text-accent-stronger" className="h-display mt-4 block max-w-3xl" />
        <span id="cta-title" className="sr-only">Send an enquiry</span>
        <Reveal>
          <p className="mt-6 max-w-xl text-lg text-ink/80">Can’t see the item you need? Send a message with what you are looking for, or build a Quote Cart from the catalogue.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to={quoteTarget(count)} className={buttonClass('dark')}>Request a Quote<Arrow /></Link>
            <Link to="/contact" className={buttonClass('secondary')}>Send an enquiry</Link>
          </div>
        </Reveal>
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
      <Why />
      <EnquiryCta />
    </>
  );
}
