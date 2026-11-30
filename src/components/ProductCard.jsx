import { Check, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategory } from '../services/products.js';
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
    ? <Link to="/quote" className={buttonClass('ghost', `!min-h-[44px] ${className}`)}><Icon as={Check} />In quote list</Link>
    : <button type="button" onClick={() => add(product)} className={buttonClass('primary', `!min-h-[44px] ${className}`)}><Icon as={Plus} />Add to quote</button>;
}

/** Catalogue plate: image, index, category, name, summary, then actions. */
export default function ProductCard({ product, index = 0, tone = 'light', ratio }) {
  const cat = getCategory(product.category);
  const specs = verifiedSpecs(product).slice(0, 2);
  const sizes = sizeText(product.sizes);
  return (
    <article className="group flex h-full flex-col">
      <Link to={`/products/${product.id}`} className="relative block" aria-label={`${product.name}, view details`}>
        <ProductImage product={product} tone={tone} ratio={ratio} />
        <span className="absolute left-4 top-4 font-display text-lg text-brand" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        {product.isSample && <span className="absolute right-3 top-3 rounded-sm bg-white/80 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-brand">Sample listing</span>}
      </Link>
      <div className="flex flex-1 flex-col pt-5">
        <p className="eyebrow !tracking-[0.16em] before:!hidden">{cat?.label}</p>
        <h3 className="mt-2 text-2xl leading-tight"><Link to={`/products/${product.id}`} className="transition-colors hover:text-accent-stronger">{product.name}</Link></h3>
        <p className="mt-2 text-sm text-muted">{product.summary}</p>
        {(sizes || specs.length > 0) && (
          <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
            {sizes && <div className="flex gap-3"><dt className="w-20 shrink-0 text-muted">Sizes</dt><dd>{sizes}</dd></div>}
            {specs.map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-20 shrink-0 text-muted">{k}</dt><dd>{v}</dd></div>)}
          </dl>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <Link to={`/products/${product.id}`} className={buttonClass('secondary', '!min-h-[44px]')}>View details<Arrow size={16} /></Link>
          <AddToQuote product={product} />
        </div>
      </div>
    </article>
  );
}
