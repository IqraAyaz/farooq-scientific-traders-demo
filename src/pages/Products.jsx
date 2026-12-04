import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, LayoutGrid, List, Search, SearchX } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { getCategory, listCategories, listProducts, useCatalog } from '../services/products.js';
import { useAsync } from '../hooks/useAsync.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import ProductCard from '../components/ProductCard.jsx';
import ProductRow from '../components/ProductRow.jsx';
import { Button, Icon, PageHeader, SkeletonCard, Todo } from '../components/ui.jsx';

export default function Products() {
  usePageMeta(`Products | ${siteConfig.name}`, 'Search laboratory glassware and scientific equipment and request a quotation on WhatsApp.');
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState('grid');
  const q = params.get('q') || '';
  useCatalog();
  const categories = listCategories();
  const cat = categories.some((c) => c.id === params.get('category')) ? params.get('category') : 'all';
  const { data, loading, error, retry } = useAsync(listProducts, []);

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    if (!data) return [];
    const t = q.trim().toLowerCase();
    return data.filter((p) => (cat === 'all' || p.category === cat) &&
      (!t || [p.name, p.summary, getCategory(p.category)?.label, ...p.sizes].join(' ').toLowerCase().includes(t)));
  }, [data, q, cat]);

  const chip = (active) => `inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full border px-5 text-sm font-medium transition-colors duration-300 ${active ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink hover:border-brand hover:bg-mint'}`;
  const toggle = (active) => `grid h-11 w-11 place-items-center rounded transition-colors ${active ? 'bg-brand text-white' : 'text-brand hover:bg-mint'}`;

  return (
    <>
      <PageHeader eyebrow="Catalogue" title="Laboratory glassware and equipment" emphasis="equipment" lede="Add what you need to your Quote Cart, then request prices and availability on WhatsApp.">
        <div role="search" className="relative max-w-xl">
          <label htmlFor="p-search" className="sr-only">Search products</label>
          <Icon as={Search} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mint" />
          <input id="p-search" type="search" value={q} onChange={(e) => setParam('q', e.target.value)} placeholder="Search beakers, flasks, microscopes…"
            className="min-h-[52px] w-full rounded border border-mint/40 bg-white/10 py-3 pl-12 pr-4 text-base text-white placeholder:text-mint/70 transition-colors hover:border-mint focus:border-mint focus:bg-white/15" />
        </div>
      </PageHeader>

      <div className="bg-canvas">
        <div className="wrap py-10 md:py-14">
          <div className="flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-start lg:justify-between">
            <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" aria-label="Filter by category">
              {[{ id: 'all', label: 'All products' }, ...categories].map((c) => (
                <li key={c.id} className="shrink-0"><button type="button" aria-pressed={cat === c.id} onClick={() => setParam('category', c.id === 'all' ? '' : c.id)} className={chip(cat === c.id)}>{c.label}</button></li>
              ))}
            </ul>
            <div className="flex shrink-0 items-center justify-between gap-4 lg:justify-end">
              <p aria-live="polite" className="whitespace-nowrap text-sm text-muted">{data ? `${results.length} ${results.length === 1 ? 'product' : 'products'}` : ''}</p>
              <div role="group" aria-label="Layout" className="hidden gap-1 sm:flex">
                <button type="button" aria-label="Grid view" aria-pressed={view === 'grid'} onClick={() => setView('grid')} className={toggle(view === 'grid')}><Icon as={LayoutGrid} /></button>
                <button type="button" aria-label="List view" aria-pressed={view === 'list'} onClick={() => setView('list')} className={toggle(view === 'list')}><Icon as={List} /></button>
              </div>
            </div>
          </div>

          <section aria-label="Product results" className="pt-10">
            {loading && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">{[0, 1, 2].map((i) => <SkeletonCard key={i} />)}<p role="status" className="sr-only">Loading products…</p></div>}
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
            {data && results.length > 0 && (view === 'grid' ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {results.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            ) : (
              <ul className="divide-y divide-line border-y border-line">{results.map((p) => <ProductRow key={p.id} product={p} />)}</ul>
            ))}
          </section>
          <p className="mt-14"><Todo>replace sample products with the real product list</Todo></p>
        </div>
      </div>
    </>
  );
}
