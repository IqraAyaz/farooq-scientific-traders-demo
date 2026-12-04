import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Star } from 'lucide-react';
import { Icon, buttonClass } from '../components/ui.jsx';
import { ProductArt } from '../components/GlassArt.jsx';
import { listCategoriesAdmin, listProductsAdmin } from './api.js';
import { Card, ErrorNote, Loading, PageTitle } from './kit.jsx';

export default function Products() {
  const [rows, setRows] = useState(null);
  const [cats, setCats] = useState([]);
  const [error, setError] = useState(null);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');

  const load = () => {
    setError(null);
    Promise.all([listProductsAdmin(), listCategoriesAdmin()]).then(([p, c]) => { setRows(p); setCats(c); }).catch(setError);
  };
  useEffect(load, []);
  const catLabel = Object.fromEntries(cats.map((c) => [c.id, c.label]));
  const visible = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (rows || []).filter((p) => (!cat || p.category_id === cat) && (!t || [p.name, p.code, p.summary].join(' ').toLowerCase().includes(t)));
  }, [rows, q, cat]);

  return (
    <>
      <PageTitle title="Products" lede={rows ? `${rows.length} products, ${rows.filter((p) => p.published).length} published.` : 'Your catalogue.'}>
        <Link to="new" className={buttonClass('dark', '!min-h-[44px]')}><Icon as={Plus} size={18} />Add product</Link>
      </PageTitle>
      <ErrorNote error={error} onRetry={load} />
      {!rows && !error && <Loading label="Loading products…" />}
      {rows && (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="p-q" className="sr-only">Search products</label>
              <Icon as={Search} size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input id="p-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or code…" className="min-h-[44px] w-full rounded border border-edge bg-white pl-10 pr-3 text-sm hover:border-brand" />
            </div>
            <label htmlFor="p-cat" className="sr-only">Category</label>
            <select id="p-cat" value={cat} onChange={(e) => setCat(e.target.value)} className="min-h-[44px] rounded border border-edge bg-white px-3 text-sm hover:border-brand sm:w-60">
              <option value="">All categories</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <Card className="overflow-hidden">
            {visible.length === 0 ? (
              <p className="p-6 text-sm text-muted">{rows.length === 0 ? 'No products yet. Add your first product.' : 'No products match.'}</p>
            ) : (
              <ul className="divide-y divide-line">
                {visible.map((p) => (
                  <li key={p.id}>
                    <Link to={p.id} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-mint/40">
                      <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded bg-mint">
                        {p.images?.[0] ? <img src={p.images[0]} alt="" className="h-full w-full object-cover" /> : <ProductArt product={{ id: p.id, name: p.name }} tone="light" className="h-full w-full p-1" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2"><span className="truncate font-medium text-brand">{p.name}</span>{p.featured && <Icon as={Star} size={15} className="shrink-0 fill-accent text-accent" aria-label="Featured" />}</span>
                        <span className="block truncate text-sm text-muted">{catLabel[p.category_id] || 'No category'}{p.code && ` · ${p.code}`}</span>
                      </span>
                      <span className="hidden shrink-0 gap-1.5 sm:flex">
                        {p.is_sample && <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-semibold text-muted">Sample</span>}
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.published ? 'bg-mint text-brand' : 'bg-paper text-muted'}`}>{p.published ? 'Published' : 'Hidden'}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </>
  );
}
