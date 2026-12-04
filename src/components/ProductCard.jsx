import { Check, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategory, useCatalog } from '../services/products.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { Arrow, Icon, ProductImage, buttonClass } from './ui.jsx';

export function sizeText(sizes = []) {
  if (!sizes.length) return '';
  return sizes.length > 1 ? `${sizes.length} sizes, ${sizes[0]} to ${sizes[sizes.length - 1]}` : sizes[0];
}
// Only specs that are actually filled in are shown; TODO values stay on the details page as badges.
export const verifiedSpecs = (p) => (p.specs || []).filter(([, v]) => !String(v).startsWith('TODO'));

export function AddToQuote({ product, className = '' }) {
  const { items, add } = useQuote();
  const inList = items.some((i) => i.id === product.id);
  return inList
    ? <Link to="/quote" className={buttonClass('secondary', `!min-h-[44px] !px-4 ${className}`)}><Icon as={Check} size={18} />In Quote Cart</Link>
    : <button type="button" onClick={() => add(product)} className={buttonClass('primary', `!min-h-[44px] !px-4 ${className}`)}><Icon as={Plus} size={18} />Add to Quote Cart</button>;
}

/**
 * Catalogue card: a contained white card so a grid of them reads as an even catalogue.
 * Fixed 4:3 image, two-line title and summary clamps, and the action row pinned to the bottom,
 * so buttons line up across a row whatever the copy length.
 */
export default function ProductCard({ product, tone = 'light' }) {
  useCatalog();
  const cat = getCategory(product.category);
  const sizes = sizeText(product.sizes);
  const spec = verifiedSpecs(product).find(([k]) => k === 'Material') || verifiedSpecs(product)[0];
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-[box-shadow,border-color] duration-300 hover:border-brand/30 hover:shadow-soft">
      <Link to={`/products/${product.id}`} className="relative block" tabIndex={-1} aria-hidden="true">
        <ProductImage product={product} tone={tone} ratio="aspect-[4/3]" />
        {product.isSample && <span className="absolute left-3 top-3 rounded-sm bg-white/90 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-brand">Sample listing</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-accent-stronger">{cat?.label}</p>
        <h3 className="mt-1.5 line-clamp-2 text-xl leading-snug">
          <Link to={`/products/${product.id}`} className="transition-colors hover:text-accent-stronger">{product.name}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{product.summary}</p>
        {(sizes || spec) && (
          <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
            {sizes && <div className="flex gap-3"><dt className="w-16 shrink-0 text-muted">Sizes</dt><dd>{sizes}</dd></div>}
            {spec && <div className="flex gap-3"><dt className="w-16 shrink-0 text-muted">{spec[0]}</dt><dd>{spec[1]}</dd></div>}
          </dl>
        )}
        <div className="mt-auto grid grid-cols-[auto_1fr] gap-2 pt-5">
          <Link to={`/products/${product.id}`} className={buttonClass('secondary', '!min-h-[44px] !px-4')} aria-label={`${product.name}, details`}>Details<Arrow size={16} /></Link>
          <AddToQuote product={product} />
        </div>
      </div>
    </article>
  );
}
