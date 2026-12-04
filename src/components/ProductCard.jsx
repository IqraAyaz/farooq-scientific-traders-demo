import { Check, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategory, useCatalog } from '../services/products.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { Icon, ProductImage, buttonClass } from './ui.jsx';

export function sizeText(sizes = []) {
  if (!sizes.length) return '';
  return sizes.length > 1 ? `${sizes.length} sizes, ${sizes[0]} to ${sizes[sizes.length - 1]}` : sizes[0];
}

/** Compact size range with its unit, e.g. "50–1000 ml" or "12 x 75 – 25 x 150 mm". */
export function sizeRange(sizes = []) {
  if (!sizes.length) return '';
  if (sizes.length === 1) return sizes[0];
  const first = sizes[0], last = sizes[sizes.length - 1];
  const unit = (s) => s.match(/\s([a-zA-Zµ]+)$/)?.[1];
  const u = unit(first);
  return u && u === unit(last) ? `${first.slice(0, -u.length).trim()}–${last}` : `${first} – ${last}`;
}

// Only specs that are actually filled in are shown; TODO values stay on the details page.
export const verifiedSpecs = (p) => (p.specs || []).filter(([, v]) => !String(v).startsWith('TODO'));

export function AddToQuote({ product, className = '', compact = false }) {
  const { items, add } = useQuote();
  const inList = items.some((i) => i.id === product.id);
  // compact: a shorter label so the button fits a narrow two-column card on one line.
  const label = (long, short) => compact ? <><span className="sm:hidden">{short}</span><span className="hidden sm:inline">{long}</span></> : long;
  const pad = compact ? '!gap-1.5 !px-2 sm:!gap-2 sm:!px-4' : '!px-4';
  const icon = compact ? 'max-[359px]:hidden' : '';
  return inList
    ? <Link to="/quote" className={buttonClass('secondary', `!min-h-[44px] ${pad} ${className}`)} aria-label={`${product.name} is in your Quote Cart`}><Icon as={Check} size={18} className={icon} />{label('In Quote Cart', 'In cart')}</Link>
    : <button type="button" onClick={() => add(product)} className={buttonClass('primary', `!min-h-[44px] ${pad} ${className}`)} aria-label={`Add ${product.name} to Quote Cart`}><Icon as={Plus} size={18} className={icon} />{label('Add to Quote Cart', 'Add to quote')}</button>;
}

/**
 * Catalogue card, the same design everywhere and two to a row on phones.
 * Order follows how lab buyers scan: picture, category, name, the specs they filter by (with units),
 * then the price status and the quote action. The whole card opens the product; the button stays its own target.
 */
export default function ProductCard({ product, tone = 'light' }) {
  useCatalog();
  const { items } = useQuote();
  const inCart = items.some((i) => i.id === product.id);
  const cat = getCategory(product.category);
  const sizes = product.sizes || [];
  const material = verifiedSpecs(product).find(([k]) => k === 'Material')?.[1];
  const chips = [
    sizes.length > 1 ? { k: 'Sizes', v: sizeRange(sizes), note: `${sizes.length} sizes` } : sizes.length === 1 ? { k: 'Size', v: sizes[0] } : null,
    material ? { k: 'Material', v: material.replace(/ glass$/i, '') } : null,
  ].filter(Boolean);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-[border-color,box-shadow] duration-200 hover:border-brand/40 hover:shadow-soft focus-within:border-brand/40">
      <div className="relative">
        <ProductImage product={product} tone={tone} ratio="aspect-square sm:aspect-[4/3]" />
        <div className="pointer-events-none absolute inset-x-2 top-2 flex items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
          {product.isSample ? <span className="rounded-sm bg-white/90 px-1.5 py-0.5 text-[11px] font-medium text-muted">Sample</span> : <span />}
          {inCart && <span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-white" title="In your Quote Cart"><Icon as={Check} size={14} /><span className="sr-only">In your Quote Cart</span></span>}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <p className="truncate text-[11px] font-medium leading-4 text-accent-stronger sm:text-xs">{cat?.label}</p>
        <h3 className="mt-1 line-clamp-3 font-display text-[15px] leading-[1.3] sm:mt-1.5 sm:line-clamp-2 sm:text-xl sm:leading-snug">
          {/* Stretched link: the whole card opens the product page. */}
          <Link to={`/products/${product.id}`} className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline">{product.name}</Link>
        </h3>

        {/* Phones: the specs on one quiet line. Wider screens: labelled chips. */}
        {chips.length > 0 && <p className="mt-1.5 truncate text-xs tabular-nums text-muted sm:hidden">{chips.map((c) => c.v).join(" · ")}</p>}
        {chips.length > 0 && (
          <dl className="mt-3 hidden flex-wrap gap-1.5 sm:flex">
            {chips.map((c) => (
              <div key={c.k} className="flex min-w-0 items-baseline gap-1 rounded bg-canvas px-2 py-1 text-xs" title={c.note}>
                <dt className="sr-only sm:not-sr-only sm:text-muted">{c.k}</dt>
                <dd className="truncate font-medium tabular-nums text-ink">{c.v}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-auto pt-3 sm:pt-4">
          <p className="mb-2 hidden text-xs text-muted sm:block">Price on request</p>
          <AddToQuote product={product} compact className="relative z-10 w-full whitespace-nowrap" />
        </div>
      </div>
    </article>
  );
}
