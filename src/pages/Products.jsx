import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowUpDown, LayoutGrid, List, Search, SearchX } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { getCategory, listCategories, listProducts, useCatalog } from '../services/products.js';
import { useAsync } from '../hooks/useAsync.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import ProductCard from '../components/ProductCard.jsx';
import ProductRow from '../components/ProductRow.jsx';
import { Button, Icon, PageHeader, SkeletonCard } from '../components/ui.jsx';
import { photos } from '../data/imagery.js';
import { GLASSWARE_GROUP } from '../config/navigation.js';

const SORTS = [
  { id: '', label: 'Recommended' },
  { id: 'name', label: 'Name, A to Z' },
  { id: 'name-desc', label: 'Name, Z to A' },
  { id: 'category', label: 'Category' },
];

export default function Products() {
  usePageMeta(`Products | ${siteConfig.name}`, 'Search laboratory glassware and scientific equipment and request a quotation on WhatsApp.');
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState('grid');
  const q = params.get('q') || '';
  useCatalog();
  const categories = listCategories();
  const catParam = params.get('category');
  const cat = catParam === GLASSWARE_GROUP.id || categories.some((c) => c.id === catParam) ? catParam : 'all';
  const inCat = (p) => cat === 'all' || (cat === GLASSWARE_GROUP.id ? GLASSWARE_GROUP.ids.includes(p.category) : p.category === cat);
  const sort = SORTS.some((o) => o.id === params.get('sort')) ? params.get('sort') : '';
  const { data, loading, error, retry } = useAsync(listProducts, []);
  const chipsRef = useRef(null);

  // Keep the selected category chip in view in the sideways-scrolling row on phones.
  useEffect(() => {
    const row = chipsRef.current;
    const el = row?.querySelector('[aria-pressed="true"]');
    if (!row || !el || row.scrollWidth <= row.clientWidth) return;
    const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
    const r = row.getBoundingClientRect(), c = el.getBoundingClientRect();
    if (c.left >= r.left + pad && c.right <= r.right - 40) return; // already fully in view
    row.scrollTo({ left: row.scrollLeft + (c.left - r.left) - pad, behavior: 'smooth' });
  }, [cat]);

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    if (!data) return [];
    const t = q.trim().toLowerCase();
    const list = data.filter((p) => inCat(p) &&
      (!t || [p.name, p.summary, getCategory(p.category)?.label, ...p.sizes].join(' ').toLowerCase().includes(t)));
    const order = categories.map((c) => c.id);
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'name-desc') return [...list].sort((a, b) => b.name.localeCompare(a.name));
    if (sort === 'category') return [...list].sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category) || a.name.localeCompare(b.name));
    return list;
  }, [data, q, cat, sort, categories]);

  const chip = (active) => `inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors sm:min-h-[44px] duration-300 ${active ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink hover:border-brand hover:bg-mint'}`;
  const toggle = (active) => `grid h-11 w-11 place-items-center rounded transition-colors ${active ? 'bg-brand text-white' : 'text-brand hover:bg-mint'}`;

  return (
    <>
      <PageHeader image={photos.productsBanner} title="Laboratory glassware and equipment" lede="Add what you need to your Quote Cart, then request prices and availability on WhatsApp.">
        <div role="search" className="relative max-w-xl">
          <label htmlFor="p-search" className="sr-only">Search products</label>
          <Icon as={Search} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mint" />
          <input id="p-search" type="search" value={q} onChange={(e) => setParam('q', e.target.value)} placeholder="Search products"
            className="min-h-[52px] w-full rounded border border-mint/40 bg-white/10 py-3 pl-12 pr-4 text-base text-white placeholder:text-mint/70 transition-colors hover:border-mint focus:border-mint focus:bg-white/15" />
        </div>
      </PageHeader>

      <div className="bg-canvas">
        <div className="wrap pb-14 pt-5 sm:pt-8 md:pb-20">
          <div className="flex flex-col gap-3 border-b border-line pb-4 sm:gap-4 sm:pb-5">
            {/* Categories: one sideways-scrolling row below 1280px, wrapping on wide screens. The fade hints at more chips. */}
            <div className="relative -mx-5 sm:-mx-8 lg:-mx-12 xl:mx-0">
              <ul ref={chipsRef} className="flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:px-8 lg:px-12 xl:flex-wrap xl:overflow-visible xl:px-0 [&::-webkit-scrollbar]:hidden" aria-label="Filter by category">
                {[{ id: 'all', label: 'All products' }, { id: GLASSWARE_GROUP.id, label: GLASSWARE_GROUP.label }, ...categories].map((c) => (
                  <li key={c.id} className="shrink-0"><button type="button" aria-pressed={cat === c.id} onClick={() => setParam('category', c.id === 'all' ? '' : c.id)} className={chip(cat === c.id)}>{c.label}</button></li>
                ))}
                <li aria-hidden="true" className="w-3 shrink-0 xl:hidden" />
              </ul>
              <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-canvas xl:hidden" />
            </div>
            <div className="flex items-center justify-between gap-3 lg:gap-4">
              <p aria-live="polite" className="whitespace-nowrap text-sm text-muted">{data ? `${results.length} ${results.length === 1 ? 'product' : 'products'}` : ''}</p>
              <div className="flex items-center gap-1 sm:gap-3">
                <label className="flex items-center gap-2 text-sm">
                  <Icon as={ArrowUpDown} size={16} className="text-muted max-[359px]:hidden" />
                  <span className="sr-only sm:not-sr-only sm:text-muted">Sort</span>
                  <select value={sort} onChange={(e) => setParam('sort', e.target.value)} aria-label="Sort products"
                    className="min-h-[40px] rounded border border-line bg-white py-2 pl-3 pr-8 text-sm font-medium text-ink transition-colors hover:border-brand focus:border-brand sm:min-h-[44px]">
                    {SORTS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                </label>
                <div role="group" aria-label="Layout" className="hidden gap-1 sm:flex">
                  <button type="button" aria-label="Grid view" aria-pressed={view === 'grid'} onClick={() => setView('grid')} className={toggle(view === 'grid')}><Icon as={LayoutGrid} /></button>
                  <button type="button" aria-label="List view" aria-pressed={view === 'list'} onClick={() => setView('list')} className={toggle(view === 'list')}><Icon as={List} /></button>
                </div>
              </div>
            </div>
          </div>

          <section aria-label="Product results" className="pt-5 sm:pt-8">
            {loading && <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">{[0, 1, 2].map((i) => <SkeletonCard key={i} />)}<p role="status" className="sr-only">Loading products…</p></div>}
            {error && (
              <div role="alert" className="flex flex-col items-start gap-3 py-6">
                <p className="flex items-center gap-2 text-danger"><Icon as={AlertCircle} />We could not load the products.</p>
                <Button onClick={retry}>Try again</Button>
              </div>
            )}
            {data && results.length === 0 && (
              <div className="mx-auto max-w-md py-16 text-center">
                <Icon as={SearchX} size={40} className="mx-auto text-accent-stronger" />
                <h2 className="mt-4 text-2xl">No products match your search</h2>
                <p className="mt-2 text-muted">Try a shorter search term or another category. If you can’t find an item, send us an enquiry and we will check for you.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button variant="dark" onClick={() => setParams({}, { replace: true })}>Clear search and filters</Button>
                </div>
              </div>
            )}
            {data && results.length > 0 && <h2 className="sr-only">Product list</h2>}
            {data && results.length > 0 && (view === 'grid' ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
                {results.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            ) : (
              <ul className="divide-y divide-line border-y border-line">{results.map((p) => <ProductRow key={p.id} product={p} />)}</ul>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
