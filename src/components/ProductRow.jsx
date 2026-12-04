import { Link } from 'react-router-dom';
import { getCategory, useCatalog } from '../services/products.js';
import { Arrow, ProductImage, buttonClass } from './ui.jsx';
import { AddToQuote, sizeText } from './ProductCard.jsx';

/** Compact list view of a product (used by the list toggle on the Products page). */
export default function ProductRow({ product }) {
  useCatalog();
  const sizes = sizeText(product.sizes);
  return (
    <li className="group flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:gap-6">
      <Link to={`/products/${product.id}`} tabIndex={-1} aria-hidden="true" className="block w-full sm:w-40 sm:shrink-0"><ProductImage product={product} ratio="aspect-[4/3]" /></Link>
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-wider text-muted">{getCategory(product.category)?.label}</p>
        <h3 className="text-xl"><Link to={`/products/${product.id}`} className="transition-colors hover:text-accent-stronger">{product.name}</Link></h3>
        <p className="mt-1 text-sm text-muted">{product.summary}</p>
        {sizes && <p className="mt-1 text-sm">Sizes: {sizes}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Link to={`/products/${product.id}`} className={buttonClass('secondary', '!min-h-[44px]')}>Details<Arrow size={16} /></Link>
        <AddToQuote product={product} />
      </div>
    </li>
  );
}
