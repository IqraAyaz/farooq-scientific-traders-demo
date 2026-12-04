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

export function AddToQuote({ product, className = "", compact = false }) {
  const { items, add } = useQuote();
  const inList = items.some((i) => i.id === product.id);
  // Compact (two-column phone grid): a shorter label so the button fits a narrow card on one line.
  const label = (long, short) => compact ? <><span className="sm:hidden">{short}</span><span className="hidden sm:inline">{long}</span></> : long;
  const pad = compact ? "!gap-1.5 !px-2 sm:!gap-2 sm:!px-4" : "!px-4";
  const icon = compact ? "max-[359px]:hidden" : "";
  return inList
    ? <Link to="/quote" className={buttonClass("secondary", `!min-h-[44px] ${pad} ${className}`)} aria-label={`${product.name} is in your Quote Cart`}><Icon as={Check} size={18} className={icon} />{label("In Quote Cart", "In cart")}</Link>
    : <button type="button" onClick={() => add(product)} className={buttonClass("primary", `!min-h-[44px] ${pad} ${className}`)} aria-label={`Add ${product.name} to Quote Cart`}><Icon as={Plus} size={18} className={icon} />{label("Add to Quote Cart", "Add to quote")}</button>;
}

/**
 * Catalogue card: a contained white card so a grid of them reads as an even catalogue.
 * Fixed 4:3 image, two-line title and summary clamps, and the action row pinned to the bottom,
 * so buttons line up across a row whatever the copy length.
 */
export default function ProductCard({ product, tone = "light", compact = false }) {
  useCatalog();
  const cat = getCategory(product.category);
  const sizes = sizeText(product.sizes);
  const spec = verifiedSpecs(product).find(([k]) => k === "Material") || verifiedSpecs(product)[0];
  // Below 640px: compact classes in a two-column grid, normal classes otherwise. From 640px both are the same.
  const m = (compactPhone, phone, wide) => `${compact ? compactPhone : phone} ${wide}`;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-[box-shadow,border-color] duration-300 hover:border-brand/30 hover:shadow-soft">
      <Link to={`/products/${product.id}`} className="relative block" tabIndex={-1} aria-hidden="true">
        <ProductImage product={product} tone={tone} ratio="aspect-[4/3]" />
        {product.isSample && <span className={m("left-2 top-2 px-1.5 text-[11px]", "left-3 top-3 px-2 text-xs", "absolute rounded-sm bg-white/90 py-0.5 font-medium text-brand sm:left-3 sm:top-3 sm:px-2 sm:text-xs")}>{compact ? <><span className="sm:hidden">Sample</span><span className="hidden sm:inline">Sample listing</span></> : "Sample listing"}</span>}
      </Link>
      <div className={m("p-3", "p-5", "flex flex-1 flex-col sm:p-5")}>
        <p className={m("truncate text-[11px] leading-4", "text-xs", "font-medium text-accent-stronger sm:text-xs")}>{cat?.label}</p>
        <h3 className={m("mt-1 line-clamp-3 text-[15px] leading-[1.3] sm:line-clamp-2", "mt-1.5 line-clamp-2 text-xl leading-snug", "sm:mt-1.5 sm:text-xl sm:leading-snug")}>
          <Link to={`/products/${product.id}`} className="transition-colors hover:text-accent-stronger">{product.name}</Link>
        </h3>
        <p className={m("hidden", "", "mt-2 line-clamp-2 text-sm text-muted sm:[display:-webkit-box]")}>{product.summary}</p>
        {(sizes || spec) && (
          <dl className={m("hidden", "", "mt-4 space-y-1 border-t border-line pt-3 text-sm sm:block")}>
            {sizes && <div className="flex gap-3"><dt className="w-16 shrink-0 text-muted">Sizes</dt><dd>{sizes}</dd></div>}
            {spec && <div className="flex gap-3"><dt className="w-16 shrink-0 text-muted">{spec[0]}</dt><dd>{spec[1]}</dd></div>}
          </dl>
        )}
        <div className={m("pt-3", "pt-5", "mt-auto flex flex-wrap gap-2 sm:pt-5")}>
          <Link to={`/products/${product.id}`} className={buttonClass("secondary", m("!hidden", "", "!min-h-[44px] flex-1 !px-4 sm:!inline-flex"))} aria-label={`${product.name}, details`}>Details<Arrow size={16} /></Link>
          <AddToQuote product={product} compact={compact} className="flex-1 whitespace-nowrap" />
        </div>
      </div>
    </article>
  );
}
