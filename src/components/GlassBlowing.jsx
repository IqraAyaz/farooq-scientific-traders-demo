import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { photos } from '../data/imagery.js';
import { useContent } from '../services/content.js';
import { Check } from 'lucide-react';
import { Arrow, Icon, Photo, buttonClass } from './ui.jsx';
import { MaskReveal, Reveal, SplitText, ease } from './motion.jsx';

/** Pen-drawn technical sketch: the lines draw themselves once as the sheet comes into view. */
function Sketch() {
  const reduce = useReducedMotion();
  const P = ({ d, delay = 0, dashed, w = 2 }) => (reduce
    ? <path d={d} fill="none" stroke="#CDEFEA" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '5 6' : undefined} />
    : <motion.path d={d} fill="none" stroke="#CDEFEA" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '5 6' : undefined}
        initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 1.6, delay, ease }} />);
  const mark = (x, y, t) => <text x={x} y={y} fill="#CDEFEA" fontSize="13" fontFamily="DM Sans, sans-serif" textAnchor="middle" letterSpacing="2">{t}</text>;
  return (
    <svg viewBox="0 0 600 440" className="h-full w-full" role="img" aria-label="Technical sketch of three custom glassware shapes: a round-bottom flask, a coil condenser and a funnel" preserveAspectRatio="xMidYMid meet">
      <g opacity="0.12" stroke="#CDEFEA">{Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={i * 60} y1="0" x2={i * 60} y2="440" />)}{Array.from({ length: 8 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 60} x2="600" y2={i * 60} />)}</g>
      {/* round-bottom flask */}
      <P d="M105 70 V207 A70 70 0 1 0 135 207 V70" />
      <P d="M97 70 H143" delay={0.2} />
      <P d="M120 70 V190" dashed delay={0.3} w={1.2} />
      {/* coil condenser */}
      <P d="M300 70 V118 C345 118 345 148 300 148 C255 148 255 178 300 178 C345 178 345 208 300 208 C255 208 255 238 300 238 C345 238 345 268 300 268 C255 268 255 298 300 298 V350" delay={0.15} />
      <P d="M236 100 H364 V320 H236 Z" dashed delay={0.4} w={1.4} />
      {/* funnel */}
      <P d="M452 80 H548 L512 170 H488 Z" delay={0.25} />
      <P d="M488 170 V350 M512 170 V350 M488 350 H512" delay={0.4} />
      {/* dimension lines */}
      <P d="M60 70 V277 M54 70 H66 M54 277 H66" w={1.2} delay={0.7} />
      <P d="M410 100 V320 M404 100 H416 M404 320 H416" w={1.2} delay={0.8} />
      <P d="M452 395 H548 M452 389 V401 M548 389 V401" w={1.2} delay={0.9} />
      {mark(120, 392, 'A')}{mark(300, 392, 'B')}{mark(500, 418, 'C')}
      {/* title block */}
      <rect x="380" y="20" width="204" height="38" fill="none" stroke="#CDEFEA" strokeOpacity="0.5" />
      <text x="400" y="36" fill="#CDEFEA" fontSize="10" fontFamily="DM Sans, sans-serif" letterSpacing="2.5">CUSTOM GLASSWARE</text>
      <text x="400" y="50" fill="#CDEFEA" fillOpacity="0.7" fontSize="9" fontFamily="DM Sans, sans-serif" letterSpacing="1.5">ILLUSTRATIVE SKETCH</text>
    </svg>
  );
}

export default function GlassBlowing() {
  const c = useContent('home');
  return (
    <section className="on-dark relative overflow-hidden bg-deep text-white" aria-labelledby="gb-title">
      <div className="wrap grid items-center gap-14 py-24 md:py-32 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <p className="eyebrow">In-house manufacturing</p>
          <SplitText as="h2" inView key={c.gbTitle} text={c.gbTitle} emphasis={c.gbEmphasis} className="h-display mt-5 block text-white" />
          <span id="gb-title" className="sr-only">Glassware manufacturing and glass blowing</span>
          <Reveal delay={0.1}>
            <p className="lede mt-6 max-w-lg">{c.gbLede}</p>
            <ul className="mt-7 grid max-w-lg gap-3 text-white">
              {['Glassware manufacturing to standard patterns', 'Glass blowing for custom and specialised apparatus', 'Quick Fit ground-joint glassware'].map((t) => (
                <li key={t} className="flex items-start gap-3"><Icon as={Check} size={20} className="mt-0.5 shrink-0 text-accent" />{t}</li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/contact?topic=glass-blowing" className={buttonClass('primary')}>Discuss a custom requirement<Arrow /></Link>
              <Link to="/products" className={buttonClass('light')}>See standard glassware</Link>
            </div>
          </Reveal>
        </div>
        <MaskReveal from="left" duration={1.4} className="relative">
          <div className="relative aspect-[4/3] overflow-hidden border border-mint/25 bg-gradient-to-br from-brand to-deep p-4 sm:p-6">
            <Photo src={c.gbImage} alt={photos.alt.glassblowing}><Sketch /></Photo>
          </div>
        </MaskReveal>
      </div>
      <div className="ticks" aria-hidden="true" />
    </section>
  );
}
