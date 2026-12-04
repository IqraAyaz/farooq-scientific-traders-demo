import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { Icon } from './ui.jsx';

export const SLIDE_MS = 5500;
const COLS = 7;          // columns the next photo rises in, like liquid filling a row of cylinders
const RISE = 1.05;       // seconds for one column to fill
const STAGGER = 0.075;   // delay between neighbouring columns

const pct = (n) => `${Math.max(0, n).toFixed(3)}%`;

/** One full-size copy of the photo, clipped to column i and filled from the bottom up (CSS animation: starts on mount). */
function Column({ slide, i, onFail }) {
  const vars = {
    '--l': pct((i * 100) / COLS - 0.06),              // a hair of overlap so no seam shows between columns
    '--r': pct(100 - ((i + 1) * 100) / COLS - 0.06),
    '--rise': `${RISE}s`,
    '--delay': `${(i * STAGGER).toFixed(3)}s`,
  };
  return (
    <>
      <img src={slide.src} alt="" aria-hidden="true" decoding="sync" onError={i === 0 ? onFail : undefined}
        style={{ ...vars, '--focus': slide.focus || '50% 50%', '--focus-m': slide.mobileFocus || '50% 50%' }}
        className="fill-col absolute inset-0 h-full w-full object-cover object-[var(--focus-m)] lg:object-[var(--focus)]" />
      {/* The meniscus: a thin mint line riding the top of each rising column, gone once it is full. */}
      <span aria-hidden="true" className="fill-meniscus absolute h-0.5 bg-mint/90"
        style={{ ...vars, left: `${(i * 100) / COLS}%`, width: `${100 / COLS}%` }} />
    </>
  );
}

function Still({ slide, onFail, eager }) {
  return (
    <img src={slide.src} alt="" aria-hidden="true" loading={eager ? 'eager' : 'lazy'} decoding="async" onError={onFail}
      style={{ '--focus': slide.focus || '50% 50%', '--focus-m': slide.mobileFocus || '50% 50%' }}
      className="absolute inset-0 h-full w-full object-cover object-[var(--focus-m)] lg:object-[var(--focus)]" />
  );
}

/**
 * Hero slideshow. Each new photo fills in column by column from the bottom, then settles from a slight zoom.
 * Advances every few seconds; the pause button stops it. With reduced motion the photos simply swap.
 * `overlay` is drawn above the photos (a scrim); controls sit at `controlsClassName`.
 */
export default function HeroSlider({ slides, onFail, className = '', overlay = null, controlsClassName = '' }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState(null);
  const [turn, setTurn] = useState(0);      // counts slide changes, so each change re-runs the fill
  const [tick, setTick] = useState(0);      // restarts the timer and progress bar
  const [paused, setPaused] = useState(false);
  const n = slides.length;
  const active = n ? index % n : 0;
  const slide = slides[active];

  // Decode the next photo first, so the columns never rise with nothing in them.
  const go = (i) => {
    if (i === active) return;
    const from = active;
    const img = new Image();
    img.src = slides[i].src;
    (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => {
      setPrev(from);
      setIndex(i);
      setTurn((t) => t + 1);
      setTick((t) => t + 1);
    });
  };

  useEffect(() => {
    if (n < 2 || paused) return undefined;
    const t = setTimeout(() => {
      if (document.hidden) setTick((k) => k + 1); // tab in the background: wait for another round
      else go((active + 1) % n);
    }, SLIDE_MS);
    return () => clearTimeout(t);
  }, [active, paused, n, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch the next photo early so its fill never starts on an empty column.
  useEffect(() => {
    if (n < 2) return;
    const img = new Image();
    img.src = slides[(active + 1) % n].src;
    img.decode?.().catch(() => {});
  }, [active, n, slides]);

  if (!slide) return null;
  const fail = (s) => () => onFail?.(s.src);
  const animate = turn > 0 && !reduce;

  return (
    <div className={`relative overflow-hidden bg-deep ${className}`}>
      <div role="img" aria-label={slide.alt} className="absolute inset-0">
        {animate && prev !== null && slides[prev] && <Still slide={slides[prev]} onFail={fail(slides[prev])} />}
        <motion.div key={turn} className="absolute inset-0"
          initial={reduce ? false : { scale: turn > 0 ? 1.07 : 1.04 }} animate={{ scale: 1 }}
          transition={{ duration: (SLIDE_MS + 1500) / 1000, ease: [0.22, 1, 0.36, 1] }}>
          {animate
            ? Array.from({ length: COLS }, (_, i) => <Column key={i} slide={slide} i={i} onFail={fail(slide)} />)
            : <Still slide={slide} onFail={fail(slide)} eager />}
        </motion.div>
      </div>
      {overlay}

      {n > 1 && (
        <div className={`absolute z-10 flex items-center gap-1 ${controlsClassName}`}>
          <p className="mr-2 hidden text-xs font-medium text-white/90 sm:block" aria-live="polite">{slide.label}</p>
          {slides.map((s, i) => (
            <button key={s.src} type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1} of ${n}: ${s.label || ''}`} aria-pressed={i === active}
              className="group/s flex h-11 items-center gap-2 px-1">
              <span className={`text-[11px] font-semibold tabular-nums transition-colors ${i === active ? 'text-white' : 'text-white/60 group-hover/s:text-white/90'}`}>{String(i + 1).padStart(2, '0')}</span>
              {/* A short graduated scale that fills while this photo is showing. */}
              <span className="slide-scale relative block h-2.5 w-9 overflow-hidden sm:w-12">
                {i === active && (
                  <span key={tick} className="slide-fill absolute inset-y-0 left-0 w-full bg-mint"
                    style={{ '--slide-ms': `${SLIDE_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }} />
                )}
              </span>
            </button>
          ))}
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            className="grid h-11 w-11 place-items-center rounded text-white/85 transition-colors hover:text-white">
            <Icon as={paused ? Play : Pause} size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
