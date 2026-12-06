import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Factory, GraduationCap, MapPin, Pill, Shirt } from 'lucide-react';
import { sectors, services, siteConfig } from '../config/siteConfig.js';
import { glassBlowingHref } from '../config/navigation.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { photos } from '../data/imagery.js';
import { useContent } from '../services/content.js';
import { Arrow, CARD_TITLE, HERO_H1, HERO_LEDE, Icon, Photo, SECTION_H2, SECTION_PAD, buttonClass } from '../components/ui.jsx';
import { CategoryArt } from '../components/GlassArt.jsx';
import { MaskReveal, SplitText, ease } from '../components/motion.jsx';
import EnquiryBand from '../components/EnquiryBand.jsx';

const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.mapQuery)}`;

/* ---------------- Hero: the workshop photo beside the headline ---------------- */

function Hero() {
  const { aboutImage } = useContent('home');
  const src = aboutImage || photos.glassblowing;
  const reduce = useReducedMotion();
  return (
    <section className="on-dark relative isolate overflow-hidden bg-deep text-white" aria-labelledby="about-title">
      <div className="relative">
        <div className="wrap flex items-center py-8 sm:py-10 lg:min-h-[min(calc(100svh-9.75rem),40rem)] lg:py-16">
          <div className="max-w-xl lg:max-w-[min(36rem,calc(50%-3rem))]">
            <h1 id="about-title">
              <SplitText text="Glass from our own bench" stagger={0.05}
                className={`block ${HERO_H1}`} />
            </h1>
            <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.55 }}>
              <p className={`mt-3 max-w-lg sm:mt-4 ${HERO_LEDE}`}>
                We make and blow laboratory glassware, and supply the rest of your list with it.
              </p>
              <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
                <Link to="/products" className={buttonClass('primary')}>Browse products<Arrow /></Link>
                <Link to={glassBlowingHref} className={buttonClass('light')}>Discuss a custom piece</Link>
              </div>
              <a href={mapHref} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm text-mint underline-offset-4 hover:underline">
                <Icon as={MapPin} size={18} />Abkari Road, New Anarkali, Lahore
              </a>
            </motion.div>
          </div>
        </div>

        <div className="relative h-[min(58vw,24rem)] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[48.8%]">
          <MaskReveal from="right" eager delay={0.15} duration={1.3} className="absolute inset-0">
            <Photo eager src={src} alt={photos.alt.glassblowing}>
              <div className="h-full w-full bg-brand p-10"><CategoryArt id="laboratory-glassware" tone="dark" className="h-full w-full" /></div>
            </Photo>
          </MaskReveal>
          {/* Blend the photo into the text panel on wide screens; a graduated scale runs up its seam. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-40 bg-gradient-to-r from-deep to-transparent lg:block" />
          <div aria-hidden="true" className="cyl-scale pointer-events-none absolute bottom-10 left-0 top-10 w-5 text-mint/70 [--major:12.5%] lg:left-6" />
        </div>
      </div>
      <div className="ticks" aria-hidden="true" />
    </section>
  );
}

/* ---------------- Services: a cylinder that fills from the bottom up ---------------- */

function ServicesCylinder() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] });
  const height = useTransform(scrollYProgress, [0, 1], ['6%', '100%']);
  const [level, setLevel] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', setLevel);
  // Top of the list is supply, the base is what we make: manufacturing is the foundation.
  const rows = [...services].reverse();
  const n = rows.length;
  const lit = (i) => reduce || level >= (n - 1 - i + 0.3) / n;

  return (
    <section className={`bg-canvas ${SECTION_PAD}`} aria-labelledby="services-title">
      <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.45fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="services-title" className={SECTION_H2}>Made first, supplied around it</h2>
          <p className="mt-3 max-w-md text-muted">
            Glassware is made and blown in our own workshop. Everything else a laboratory needs is supplied on top of that, so one order can cover a whole requisition list.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-accent" aria-hidden="true" />Made in-house</span>
            <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full border-2 border-brand/50" aria-hidden="true" />Supplied</span>
          </div>
        </div>

        <div ref={ref} className="flex gap-5 sm:gap-8">
          {/* The cylinder: its graduations line up with the rows beside it. */}
          <div aria-hidden="true" className="relative flex w-11 shrink-0 flex-col sm:w-20">
            <div className="mx-auto h-2 w-[calc(100%+0.75rem)] -translate-x-0 rounded-full bg-brand/80 sm:w-[calc(100%+1.25rem)]" />
            <div className="relative flex-1 overflow-hidden rounded-b-[1.25rem] border-2 border-t-0 border-brand/40 bg-white sm:rounded-b-[2rem]">
              <motion.div style={{ height: reduce ? '100%' : height }}
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-accent to-mint">
                <div className="absolute inset-x-0 -top-1.5 h-3 rounded-[50%] bg-mint" />
              </motion.div>
              <div className="cyl-scale absolute inset-y-0 left-0 w-1/2 text-brand/60" style={{ '--major': `${100 / n}%` }} />
            </div>
          </div>

          <ol className="flex min-w-0 flex-1 flex-col">
            {rows.map((s, i) => (
              <li key={s.id} className="flex min-h-[7rem] flex-1 flex-col justify-center border-t border-line py-5 last:border-b">
                <div className="flex items-baseline gap-3">
                  <span aria-hidden="true" className={`h-3 w-3 shrink-0 -translate-y-1 rounded-full transition-colors duration-500 ${s.made ? (lit(i) ? 'bg-accent' : 'bg-accent/30') : (lit(i) ? 'border-2 border-brand' : 'border-2 border-brand/25')}`} />
                  <h3 className={`${CARD_TITLE} transition-colors duration-500 ${lit(i) ? 'text-brand' : 'text-edge'}`}>{s.title}</h3>
                </div>
                <p className="mt-2 max-w-lg pl-6 text-muted">{s.text}</p>
                {s.made && <span className="ml-6 mt-3 self-start rounded-full bg-mint px-3 py-1 text-xs font-semibold text-brand">Made in-house</span>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Sectors ---------------- */

const sectorIcons = [GraduationCap, Pill, Factory, Shirt];

function Sectors() {
  return (
    <section className={`on-dark relative overflow-hidden bg-deep text-white ${SECTION_PAD}`} aria-labelledby="sectors-title">
      <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div>
          <h2 id="sectors-title" className={`${SECTION_H2} !text-white`}>Supplying laboratories in four sectors</h2>
          <p className="mt-3 max-w-md text-lg text-mint/90">Search the product list, add items to your Quote Cart, and ask for one quotation for all of it.</p>
          <Link to="/products" className={buttonClass('light', 'mt-6')}>Search products<Arrow /></Link>
        </div>
        <ul className="border-b border-mint/20">
          {sectors.map((s, i) => (
            <li key={s} className="flex items-center gap-5 border-t border-mint/20 py-4 sm:gap-6 sm:py-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-mint/30 text-mint sm:h-12 sm:w-12">
                <Icon as={sectorIcons[i % sectorIcons.length]} size={22} />
              </span>
              <span className={`${CARD_TITLE} text-white`}>{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function About() {
  usePageMeta(`About | ${siteConfig.name}`, 'Farooq Scientific Traders: laboratory glassware manufacturers, glass blowers and general order suppliers in New Anarkali, Lahore.');
  return (
    <>
      <Hero />
      <ServicesCylinder />
      <Sectors />
      <EnquiryBand titleAs="h2" title="Can’t find an item? Send us the list">
        <Link to="/contact" className={buttonClass('dark', '!px-4 sm:!px-6')}>Send an enquiry</Link>
        <Link to="/products" className={buttonClass('secondary', '!px-4 sm:!px-6')}>Browse products</Link>
      </EnquiryBand>
    </>
  );
}
