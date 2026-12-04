import { Fragment, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

// Shared motion language: one easing curve, a few distinct behaviours (not fade-up everywhere).
export const ease = [0.22, 1, 0.36, 1];
const viewport = { once: true, margin: '-10% 0px' };

/** Headline reveal: each word rises out of its own mask, staggered. */
export function SplitText({ text, emphasis = '', emphClass = 'italic text-mint', as: Tag = 'span', className = '', delay = 0, stagger = 0.07, inView = false }) {
  const reduce = useReducedMotion();
  const emph = new Set(emphasis.split(' ').filter(Boolean));
  const words = text.split(' ');
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span aria-hidden="true" className="inline-block overflow-hidden pb-[0.14em] align-bottom">
            {reduce ? (
              <span className={`inline-block ${emph.has(w) ? emphClass : ''}`}>{w}</span>
            ) : (
              <motion.span
                className={`inline-block ${emph.has(w) ? emphClass : ''}`}
                initial={{ y: '112%' }}
                {...(inView ? { whileInView: { y: 0 }, viewport } : { animate: { y: 0 } })}
                transition={{ duration: 0.95, ease, delay: delay + i * stagger }}
              >{w}</motion.span>
            )}
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}

/** Photograph / artwork reveal: a clip-path wipe with a slow settle of the content inside. */
export function MaskReveal({ children, className = '', from = 'bottom', delay = 0, duration = 1.2, eager = false, settle = true }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const hidden = { bottom: 'inset(100% 0% 0% 0%)', top: 'inset(0% 0% 100% 0%)', left: 'inset(0% 100% 0% 0%)', right: 'inset(0% 0% 0% 100%)' }[from];
  const trigger = eager ? { animate: { clipPath: 'inset(0% 0% 0% 0%)' } } : { whileInView: { clipPath: 'inset(0% 0% 0% 0%)' }, viewport };
  const settleTrigger = eager ? { animate: { scale: 1 } } : { whileInView: { scale: 1 }, viewport };
  return (
    <motion.div className={`overflow-hidden ${className}`} initial={{ clipPath: hidden }} {...trigger} transition={{ duration, delay, ease }}>
      <motion.div className="h-full w-full" initial={{ scale: settle ? 1.12 : 1 }} {...settleTrigger} transition={{ duration: duration * 1.5, delay, ease }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** The page's one load entrance: a short fade and rise, played on mount (not on scroll). */
export function Enter({ children, className = '', delay = 0 }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay }}>
      {children}
    </motion.div>
  );
}

/** Small entrance used sparingly for text blocks. */
export function Reveal({ children, className = '', delay = 0, y = 16 }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={viewport} transition={{ duration: 0.8, ease, delay }}>
      {children}
    </motion.div>
  );
}

/** A hairline that draws across its container. */
export function DrawLine({ className = '', delay = 0 }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className} />;
  return <motion.div className={`origin-left ${className}`} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={viewport} transition={{ duration: 1.1, ease, delay }} />;
}

/** Gentle scroll parallax. Static under prefers-reduced-motion. */
export function Parallax({ children, className = '', offset = 28 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={reduce ? undefined : { y }} className="h-full w-full">{children}</motion.div>
    </div>
  );
}
