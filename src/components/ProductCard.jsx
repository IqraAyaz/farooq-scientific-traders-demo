import { Check, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategory, useCatalog } from '../services/products.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { Icon, Photo, buttonClass } from './ui.jsx';
import { ProductArt } from './GlassArt.jsx';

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

/** Graduation marks down the picture's left edge, like a measuring cylinder. The liquid rises on hover or focus. */
function Scale() {
  return (
    <div aria-hidden="true" className="absolute inset-y-4 left-0 w-6 sm:w-8">
      <div className="absolute inset-x-0 bottom-0 h-[18%] bg-accent/25 transition-[height] duration-700 ease-out group-hover:h-[72%] group-focus-within:h-[72%] motion-reduce:transition-none" />
      {Array.from({ length: 21 }, (_, i) => (
        <span key={i} className={`absolute left-0 h-px bg-brand/45 ${i % 5 === 0 ? 'w-4 sm:w-5' : 'w-2 sm:w-2.5'}`} style={{ bottom: `${i * 5}%` }} />
      ))}
    </div>
  );
}

/**
 * Catalogue card ("Graduated"), the same design everywhere and two to a row on phones.
 * Picture with a graduated scale, category, name, sizes as volume pills (or the material when there are no sizes),
 * then an "Add to quote" bar joined to the bottom edge. The whole card opens the product; the bar stays its own target.
 */
export default function ProductCard({ product }) {
  useCatalog();
  const { items, add } = useQuote();
  const inCart = items.some((i) => i.id === product.id);
  const cat = getCategory(product.category);
  const sizes = product.sizes || [];
  const shown = sizes.slice(0, 3);
  const material = verifiedSpecs(product).find(([k]) => k === 'Material')?.[1]?.replace(/ glass$/i, '');

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-colors duration-200 hover:border-brand/50 focus-within:border-brand/50">
      <div className="relative aspect-square bg-mint sm:aspect-[5/4]">
        <Scale />
        <div className="absolute inset-0 pl-6 sm:pl-8">
          <Photo src={product.image} alt={product.name}>
            <ProductArt product={product} tone="light" className="h-full w-full p-[10%]" />
          </Photo>
        </div>
        {product.isSample && <span className="absolute right-2 top-2 rounded-sm bg-white/85 px-1.5 text-[11px] text-muted">Sample</span>}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="truncate text-[11px] text-accent-stronger sm:text-xs">{cat?.label}</p>
        <h3 className="mt-1 line-clamp-2 font-display text-[1.02rem] leading-snug text-ink sm:text-xl">
          {/* Stretched link: the whole card opens the product page. */}
          <Link to={`/products/${product.id}`} className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline">{product.name}</Link>
        </h3>
        {shown.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-1" aria-label="Sizes">
            {shown.map((s) => <li key={s} className="rounded-full border border-line px-2 py-0.5 text-[11px] tabular-nums text-ink sm:text-xs">{s}</li>)}
            {sizes.length > shown.length && <li className="px-1 py-0.5 text-[11px] text-muted sm:text-xs" title={sizes.slice(3).join(', ')}>+{sizes.length - shown.length}</li>}
          </ul>
        ) : material ? <p className="mt-3 text-xs text-muted">{material}</p> : null}
      </div>

      {inCart
        ? <Link to="/quote" className="relative z-10 flex min-h-[46px] items-center justify-center gap-2 border-t border-line bg-canvas text-sm font-semibold text-brand transition-colors hover:bg-mint" aria-label={`${product.name} is in your Quote Cart`}><Icon as={Check} size={18} />In quote</Link>
        : <button type="button" onClick={() => add(product)} className="relative z-10 flex min-h-[46px] items-center justify-center gap-2 bg-brand text-sm font-semibold text-white transition-colors hover:bg-deep" aria-label={`Add ${product.name} to Quote Cart`}><Icon as={Plus} size={18} />Add to quote</button>}
    </article>
  );
}
