import { useState } from 'react';
import { AlertCircle, ArrowRight, Flame, FlaskConical, FlaskRound, Image as ImageIcon, Loader2, Microscope, Minus, Plus } from 'lucide-react';
import { ProductArt } from './GlassArt.jsx';
import { Enter } from './motion.jsx';

// Shared type scale and rhythm, taken from the homepage: every page uses these so sizes stay in step.
export const HERO_H1 = 'font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.04] text-white';
export const HERO_LEDE = 'text-lg text-mint/90 sm:text-xl';
export const SECTION_H2 = 'font-display text-[1.75rem] leading-tight text-brand md:text-[2.25rem]';
export const SECTION_PAD = 'py-12 md:py-16';
export const CARD_TITLE = 'font-display text-[1.02rem] leading-snug sm:text-xl';

// One icon family (Lucide), one stroke weight.
export const Icon = ({ as: C, size = 20, ...p }) => <C size={size} strokeWidth={1.75} aria-hidden="true" {...p} />;

export const categoryIcons = { 'laboratory-glassware': FlaskConical, 'quick-fit': FlaskRound, equipment: Microscope, 'custom-glassware': Flame };

// Buttons. Primary = Accent Teal with deep-teal text (AA); light = outline for dark backgrounds.
const variants = {
  primary: 'bg-accent text-deep hover:bg-mint active:bg-mint/80',
  secondary: 'border border-brand text-brand hover:bg-brand hover:text-white active:bg-deep',
  ghost: 'text-brand hover:bg-mint active:bg-mint/70',
  light: 'border border-mint/50 text-white hover:border-mint hover:bg-white/10 active:bg-white/15',
  dark: 'bg-brand text-white hover:bg-deep active:bg-deep',
};
export const buttonClass = (v = 'secondary', extra = '') =>
  `group inline-flex min-h-[48px] items-center justify-center gap-2 rounded px-6 text-sm font-semibold transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${variants[v]} ${extra}`;

export function Button({ variant, className, ...p }) {
  return <button type="button" className={buttonClass(variant, className)} {...p} />;
}

/** Arrow that nudges right when its parent .group is hovered. */
export const Arrow = ({ size = 18 }) => <Icon as={ArrowRight} size={size} className="shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1" />;

export function Field({ id, label, required, optional, error, hint, as: Tag = 'input', children, ...rest }) {
  const described = [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && <span className="font-normal text-muted"> (required)</span>}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      <Tag id={id} aria-invalid={error ? true : undefined} aria-describedby={described} aria-required={required || undefined}
        className={`block min-h-[48px] w-full rounded border bg-white px-3.5 py-2.5 text-base text-ink transition-colors hover:border-brand focus:border-accent-strong disabled:opacity-60 ${error ? 'border-danger' : 'border-edge'}`} {...rest}>
        {children}
      </Tag>
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} className="mt-1 flex items-center gap-1 text-sm text-danger"><Icon as={AlertCircle} size={16} />{error}</p>}
    </div>
  );
}

/** A value the business has not confirmed yet, shown as quiet text (never a developer note). */
export const Todo = ({ children }) => <span className="text-muted">{children}</span>;
/** Kept for compatibility. Prefer <ProductImage />. */
export function PlaceholderImage({ label, className = '' }) {
  return (
    <div role="img" aria-label={`Placeholder for product photo: ${label}`}
      className={`grid aspect-[4/3] w-full place-items-center rounded border border-dashed border-edge bg-paper text-muted ${className}`}>
      <div className="flex flex-col items-center gap-1 px-2 text-center"><Icon as={ImageIcon} size={24} /><span className="text-xs">Product photo placeholder</span></div>
    </div>
  );
}

/** A photograph when one is configured and loads; otherwise the fallback (an illustration). */
export function Photo({ src, alt, className = '', eager = false, children }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return children || null;
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} className={`h-full w-full object-cover ${className}`} />;
}

/**
 * A photo of any shape shown whole: never cropped, never empty bars.
 * The picture sits uncropped (object-contain) on a blurred, enlarged copy of itself that fills the frame.
 * Fills its parent; the fallback (an illustration) shows when there is no photo or it fails to load.
 */
export function FitImage({ src, alt, eager = false, className = '', children }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return children || null;
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      <img src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-70 blur-2xl" />
      <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} className="relative h-full w-full object-contain" />
    </div>
  );
}

/** Consistent product image treatment: flat mint studio surface, centred subject. */
export function ProductImage({ product, tone = 'light', className = '', ratio = 'aspect-[4/5]' }) {
  const bg = tone === 'dark' ? 'bg-brand' : 'bg-mint';
  return (
    <div className={`relative overflow-hidden ${ratio} ${bg} ${className}`}>
      <div className="absolute inset-0">
        <FitImage src={product.image} alt={`${product.name}`}>
          <ProductArt product={product} tone={tone} className="h-full w-full p-[5%]" />
        </FitImage>
      </div>
    </div>
  );
}

export const Loading = ({ label }) => (
  <p role="status" className="flex items-center gap-2 py-10 text-muted"><Icon as={Loader2} className="animate-spin" />{label}</p>
);

export const SkeletonCard = () => (
  <div aria-hidden="true" className="animate-pulse">
    <div className="aspect-square rounded-t-lg bg-mint/60 sm:aspect-[5/4]" />
    <div className="mt-4 h-3 w-1/3 bg-line" /><div className="mt-3 h-5 w-3/4 bg-line" /><div className="mt-3 h-3 w-full bg-line" />
  </div>
);

/** Dark page opener used by inner pages. The header floats over it (see Layout). */
export function PageHeader({ title, lede, children, aside, image }) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-brand text-white">
      {image && (
        // Optional banner photo: subject on the right, a brand-teal scrim keeps the title side readable.
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <img src={image.src} alt="" loading="eager" decoding="async" style={{ '--focus': image.focus || '70% 50%' }}
            className="h-full w-full object-cover object-[var(--focus)]" />
          <div className="banner-scrim absolute inset-0" />
        </div>
      )}
      <div className={`wrap pb-10 pt-10 md:pb-16 md:pt-14 ${aside ? 'grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]' : ''}`}>
        <Enter className="max-w-3xl">
          <h1 className="h-display text-white">{title}</h1>
          {lede && <p className="lede mt-3 max-w-xl max-sm:!text-base sm:mt-5">{lede}</p>}
          {children && <div className="mt-6 sm:mt-8">{children}</div>}
        </Enter>
        {aside}
      </div>
      <div className="ticks" aria-hidden="true" />
    </section>
  );
}

export function QtyStepper({ value, onChange, label }) {
  const set = (n) => onChange(Math.max(1, Math.min(9999, Number.isFinite(n) ? n : 1)));
  const side = 'grid h-12 w-12 place-items-center border border-edge bg-white text-brand transition-colors hover:bg-mint active:bg-mint/70 disabled:opacity-50';
  return (
    <div className="inline-flex" role="group" aria-label={label}>
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => set(value - 1)} className={`${side} rounded-l`}><Icon as={Minus} size={18} /></button>
      <input type="number" inputMode="numeric" min="1" max="9999" aria-label="Quantity" value={value} onChange={(e) => set(parseInt(e.target.value, 10))}
        className="h-12 w-16 border-y border-edge bg-white text-center text-base text-ink [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
      <button type="button" aria-label="Increase quantity" onClick={() => set(value + 1)} className={`${side} rounded-r`}><Icon as={Plus} size={18} /></button>
    </div>
  );
}
