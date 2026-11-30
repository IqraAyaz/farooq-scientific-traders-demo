import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { listCategories } from '../services/products.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { photos } from '../data/imagery.js';
import { Arrow, Icon, PageHeader, Photo, Todo, buttonClass } from '../components/ui.jsx';
import { CategoryArt } from '../components/GlassArt.jsx';
import { DrawLine, MaskReveal, Reveal, SplitText } from '../components/motion.jsx';

const details = [
  ['Established', 'year in business'],
  ['Brands and suppliers', 'brands carried'],
  ['Certifications', 'certifications, if any'],
  ['Delivery', 'areas and delivery terms'],
  ['Minimum order', 'minimum order, if any'],
  ['Street address', 'shop number and street'],
];
const audiences = ['School and university laboratories', 'College science departments', 'Testing and research laboratories', 'Pharmacies', 'Procurement staff'];
const tones = [['bg-deep', 'dark'], ['bg-mint', 'light'], ['bg-brand', 'dark'], ['bg-accent', 'onAccent'], ['bg-mint', 'light']];

export default function About() {
  usePageMeta(`About | ${siteConfig.name}`, 'Farooq Scientific Traders supplies laboratory glassware and scientific equipment from New Anarkali, Lahore.');
  const cats = listCategories();
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.mapQuery)}`;
  return (
    <>
      <PageHeader eyebrow="About" title="Laboratory supplies from New Anarkali, Lahore" emphasis="New Anarkali, Lahore"
        lede={`${siteConfig.name} supplies laboratory glassware and scientific equipment, and takes enquiries for custom glass blowing.`}
        aside={(
          <MaskReveal eager from="bottom" duration={1.3} delay={0.3} className="aspect-[3/2] overflow-hidden border border-mint/25 bg-deep">
            <Photo eager src={photos.about} alt={photos.alt.about}><CategoryArt id="beakers-flasks" tone="dark" className="h-full w-full p-4" /></Photo>
          </MaskReveal>
        )} />

      <section className="bg-canvas py-24 md:py-28" aria-labelledby="supply-title">
        <div className="wrap">
          <p className="eyebrow">What we supply</p>
          <SplitText as="h2" inView text="Five areas of the laboratory" emphasis="laboratory" emphClass="italic text-accent-stronger" className="h-section mt-4 block" />
          <span id="supply-title" className="sr-only">What we supply</span>
          <ul className="mt-14 space-y-16 md:space-y-24">
            {cats.map((c, i) => {
              const [bg, tone] = tones[i % tones.length];
              return (
                <li key={c.id} className={`grid items-center gap-8 md:grid-cols-2 md:gap-16 ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
                  <MaskReveal from={i % 2 ? 'right' : 'left'} className={`aspect-[4/3] ${bg}`}><CategoryArt id={c.id} tone={tone} className="h-full w-full p-6" /></MaskReveal>
                  <Reveal>
                    <p className="font-display text-xl text-accent-stronger">{String(i + 1).padStart(2, '0')}</p>
                    <h3 className="mt-2 text-3xl md:text-4xl">{c.label}</h3>
                    <p className="mt-3 max-w-md text-lg text-muted">{c.blurb}</p>
                    <Link to={`/products?category=${c.id}`} className="group mt-5 inline-flex min-h-[44px] items-center gap-2 border-b border-brand font-semibold text-brand">Explore category<Arrow size={16} /></Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
          <p className="mt-12 text-sm text-muted">Categories are a starting structure. The final range will be confirmed by the business.</p>
        </div>
      </section>

      <section className="on-dark bg-deep py-24 text-white md:py-28" aria-labelledby="serve-title">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
          <div>
            <p className="eyebrow">Who we serve</p>
            <SplitText as="h2" inView text="Built for people who need a specific item priced" emphasis="priced" className="h-section mt-4 block text-white" />
            <span id="serve-title" className="sr-only">Who we serve</span>
            <p className="lede mt-5 max-w-md">Search the product list, build a quote list, and send it in one message.</p>
          </div>
          <ul>
            {audiences.map((a, i) => (
              <li key={a}><DrawLine className="h-px bg-mint/25" delay={0.05 * i} /><Reveal className="py-5 font-display text-2xl text-white sm:text-3xl">{a}</Reveal></li>
            ))}
            <li><DrawLine className="h-px bg-mint/25" /></li>
          </ul>
        </div>
      </section>

      <section className="bg-canvas py-24 md:py-28" aria-labelledby="details-title">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-24">
          <div>
            <p className="eyebrow">Business details</p>
            <h2 id="details-title" className="h-section mt-4">Facts we will only publish once confirmed</h2>
            <p className="mt-4 text-muted">These will be added once the business supplies them. Nothing here is guessed.</p>
            <div className="mt-8 flex items-start gap-3 bg-mint p-5">
              <Icon as={MapPin} className="mt-0.5 shrink-0 text-brand" />
              <div><p className="font-medium text-brand">{siteConfig.location}</p>
                <a href={mapHref} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-brand underline underline-offset-4">View the area on Google Maps</a></div>
            </div>
          </div>
          <dl className="divide-y divide-line border-y border-line self-start">
            {details.map(([k, t]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-[13rem_1fr]"><dt className="text-sm font-medium">{k}</dt><dd><Todo>{t}</Todo></dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-mint py-20">
        <div className="wrap flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <h2 className="h-section max-w-xl">Ready to ask about a product?</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/products" className={buttonClass('dark')}>Browse products<Arrow /></Link>
            <Link to="/contact" className={buttonClass('secondary')}>Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
