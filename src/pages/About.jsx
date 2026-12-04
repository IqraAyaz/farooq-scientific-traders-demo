import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { sectors, services, siteConfig } from '../config/siteConfig.js';
import { listCategories, useCatalog } from '../services/products.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { photos } from '../data/imagery.js';
import { useContent } from '../services/content.js';
import { Arrow, Icon, PageHeader, Photo, Todo, buttonClass } from '../components/ui.jsx';
import { CategoryArt } from '../components/GlassArt.jsx';
import { DrawLine, MaskReveal, Reveal, SplitText } from '../components/motion.jsx';

const details = [
  ['Established', 'year in business'],
  ['Brands and suppliers', 'brands carried'],
  ['Certifications', 'certifications, if any'],
  ['Delivery', 'areas and delivery terms'],
  ['Minimum order', 'minimum order, if any'],
];
const audiences = sectors;
const tones = [['bg-deep', 'dark'], ['bg-mint', 'light'], ['bg-brand', 'dark'], ['bg-accent', 'onAccent'], ['bg-mint', 'light']];

export default function About() {
  usePageMeta(`About | ${siteConfig.name}`, 'Farooq Scientific Traders: laboratory glassware manufacturers, glass blowers and general order suppliers in New Anarkali, Lahore.');
  useCatalog();
  const { aboutImage } = useContent('home');
  const cats = listCategories();
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.mapQuery)}`;
  return (
    <>
      <PageHeader eyebrow="About" title="Laboratory supplies from New Anarkali, Lahore" emphasis="New Anarkali, Lahore"
        lede={`${siteConfig.name} manufactures laboratory glassware, blows custom glass apparatus, and supplies Quick Fit glassware, laboratory equipment and scientific instruments.`}
        aside={(
          <MaskReveal eager from="bottom" duration={1.3} delay={0.3} className="aspect-[3/2] overflow-hidden border border-mint/25 bg-deep">
            <Photo eager src={aboutImage} alt={photos.alt.about}><CategoryArt id="beakers-flasks" tone="dark" className="h-full w-full p-4" /></Photo>
          </MaskReveal>
        )} />

      <section className="bg-canvas py-20 md:py-28" aria-labelledby="services-title">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-24">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">What we do</p>
            <SplitText as="h2" inView text="Manufacturers first, suppliers second" emphasis="Manufacturers" emphClass="italic text-accent-stronger" className="h-section mt-4 block" />
            <span id="services-title" className="sr-only">Our services</span>
            <p className="mt-5 max-w-md text-muted">Glassware is made and blown in-house. Everything else a laboratory needs is supplied alongside it, so one order can cover a whole list.</p>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {services.map((s) => (
              <li key={s.id} className="grid gap-2 py-6 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-6">
                <div>
                  <h3 className="text-2xl">{s.title}</h3>
                  <p className="mt-1.5 max-w-xl text-muted">{s.text}</p>
                </div>
                {s.made && <span className="justify-self-start rounded-full bg-mint px-3 py-1 text-xs font-semibold text-brand">Made in-house</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-canvas py-20 md:py-24" aria-labelledby="supply-title">
        <div className="wrap">
          <h2 id="supply-title" className="h-section">Browse the range</h2>
          <ul className="mt-10 grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-5">
            {cats.map((c, i) => {
              const [bg, tone] = tones[i % tones.length];
              return (
                <li key={c.id}>
                  <Link to={`/products?category=${c.id}`} className="group block h-full overflow-hidden rounded-lg border border-line bg-white transition-[box-shadow,border-color] duration-300 hover:border-brand/30 hover:shadow-soft">
                    <div className={`aspect-[4/3] ${bg}`}><CategoryArt id={c.id} tone={tone} className="h-full w-full p-4 transition-transform duration-700 ease-out group-hover:scale-105" /></div>
                    <div className="p-4">
                      <h3 className="text-lg leading-snug">{c.label}</h3>
                      <p className="mt-1 text-sm text-muted">{c.blurb}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="on-dark bg-deep py-24 text-white md:py-28" aria-labelledby="serve-title">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
          <div>
            <p className="eyebrow">Who we serve</p>
            <SplitText as="h2" inView text="Supplying laboratories across four sectors" emphasis="four sectors" className="h-section mt-4 block text-white" />
            <span id="serve-title" className="sr-only">Who we serve</span>
            <p className="lede mt-5 max-w-md">Search the product list, build a Quote Cart, and request a quotation in one WhatsApp message.</p>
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
            <h2 id="details-title" className="h-section mt-4">Find and contact us</h2>
            <div className="mt-8 flex items-start gap-3 rounded-lg bg-mint p-5">
              <Icon as={MapPin} className="mt-0.5 shrink-0 text-brand" />
              <div><address className="not-italic font-medium text-brand">{siteConfig.addressLines.map((l) => <span key={l} className="block">{l}</span>)}</address>
                <a href={mapHref} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-brand underline underline-offset-4">Open in Google Maps</a></div>
            </div>
          </div>
          <dl className="divide-y divide-line self-start border-y border-line">
            <div className="grid gap-1 py-4 sm:grid-cols-[13rem_1fr]"><dt className="text-sm font-medium">Contact person</dt><dd>{siteConfig.contactPerson}</dd></div>
            <div className="grid gap-1 py-4 sm:grid-cols-[13rem_1fr]"><dt className="text-sm font-medium">Email</dt><dd><a href={`mailto:${siteConfig.email}`} className="break-all text-brand underline underline-offset-4">{siteConfig.email}</a></dd></div>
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
