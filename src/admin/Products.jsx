import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Package, Plus, Search, Star } from 'lucide-react';
import { FitImage, Icon } from '../components/ui.jsx';
import { ProductArt } from '../components/GlassArt.jsx';
import { Card, EmptyState, ErrorNote, PageHeader, SkeletonGrid, StatusChip, btn, useAdminData, useFlash } from './kit.jsx';

const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'live', label: 'On website', test: (p) => p.published },
  { id: 'hidden', label: 'Hidden', test: (p) => !p.published },
  { id: 'featured', label: 'Featured', test: (p) => p.featured },
  { id: 'samples', label: 'Samples', test: (p) => p.is_sample },
];

function ProductTile({ p, categoryLabel }) {
  return (
    <li>
      <Link to={`/admin/products/${p.id}`} className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-[border-color,box-shadow] duration-200 hover:border-brand/50 hover:shadow-soft">
        <div className={`relative aspect-[4/3] bg-mint transition-opacity ${p.published ? '' : 'opacity-60'}`}>
          {p.images?.[0]
            ? <FitImage src={p.images[0]} alt=""><ProductArt product={{ id: p.id, name: p.name }} tone="light" className="h-full w-full p-[12%]" /></FitImage>
            : <ProductArt product={{ id: p.id, name: p.name }} tone="light" className="h-full w-full p-[12%]" />}
        </div>
        <div className="flex flex-1 flex-col p-3 sm:p-4">
          <h3 className="line-clamp-2 font-sans text-base font-semibold leading-snug text-ink group-hover:text-brand">{p.name}</h3>
          <p className="mt-0.5 truncate text-sm text-muted">{categoryLabel || 'No category'}{p.code && ` · ${p.code}`}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {p.published ? <StatusChip tone="good" icon={Eye}>On website</StatusChip> : <StatusChip icon={EyeOff}>Hidden</StatusChip>}
            {p.featured && <StatusChip tone="accent" icon={Star}>Featured</StatusChip>}
            {p.is_sample && <StatusChip title="A sample product added during setup. Replace it with your real product.">Sample</StatusChip>}
          </div>
        </div>
      </Link>
    </li>
  );
}

export default function Products() {
  const { loaded, error, products: rows, categories: cats, reload } = useAdminData();
  const [params] = useSearchParams();
  const { state } = useLocation();
  const [flash, flashNode] = useFlash();
  useEffect(() => { if (state?.saved) flash(state.saved); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const [filter, setFilter] = useState(FILTERS.some((f) => f.id === params.get('filter')) ? params.get('filter') : 'all');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');

  const catLabel = Object.fromEntries(cats.map((c) => [c.id, c.label]));
  const visible = useMemo(() => {
    const t = q.trim().toLowerCase();
    const test = FILTERS.find((f) => f.id === filter).test;
    return rows.filter((p) => test(p) && (!cat || p.category_id === cat) && (!t || [p.name, p.code, p.summary].join(' ').toLowerCase().includes(t)));
  }, [rows, filter, q, cat]);
  const clear = () => { setFilter('all'); setQ(''); setCat(''); };

  return (
    <>
      <PageHeader title="Products" lede={loaded ? `${rows.length} ${rows.length === 1 ? 'product' : 'products'}, ${rows.filter((p) => p.published).length} showing on your website.` : 'Everything you sell.'}>
        <Link to="/admin/products/new" className={btn('dark')}><Icon as={Plus} size={18} />Add a product</Link>
      </PageHeader>
      <ErrorNote error={error} onRetry={reload} />
      {!loaded && <SkeletonGrid />}
      {loaded && !error && rows.length === 0 && (
        <Card><EmptyState icon={Package} title="No products yet" action={<Link to="/admin/products/new" className={btn('dark')}><Icon as={Plus} size={18} />Add your first product</Link>}>Add what you sell, with photos and sizes, and it appears on your website.</EmptyState></Card>
      )}
      {loaded && rows.length > 0 && (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="p-q" className="sr-only">Search products</label>
              <Icon as={Search} size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input id="p-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or code…" className="min-h-[48px] w-full rounded border border-edge bg-white pl-10 pr-3 text-sm hover:border-brand" />
            </div>
            <label htmlFor="p-cat" className="sr-only">Category</label>
            <select id="p-cat" value={cat} onChange={(e) => setCat(e.target.value)} className="min-h-[48px] rounded border border-edge bg-white px-3 text-sm hover:border-brand sm:w-64">
              <option value="">All categories</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div role="group" aria-label="Show products" className="mt-3 flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors ${filter === f.id ? 'bg-brand text-white' : 'bg-white text-ink hover:bg-mint'}`}>
                {f.label} <span className="tabular-nums opacity-70">{rows.filter(f.test).length}</span>
              </button>
            ))}
          </div>
          {visible.length === 0 ? (
            <Card className="mt-4"><EmptyState icon={Search} title="No products match" action={<button type="button" onClick={clear} className={btn('secondary')}>Show all products</button>}>Try a different word, or clear the filters.</EmptyState></Card>
          ) : (
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {visible.map((p) => <ProductTile key={p.id} p={p} categoryLabel={catLabel[p.category_id]} />)}
            </ul>
          )}
        </>
      )}
      {flashNode}
    </>
  );
}
