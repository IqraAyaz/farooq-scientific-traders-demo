import { useState } from 'react';
import { FolderTree, Loader2, Pencil, Plus } from 'lucide-react';
import { Field, Icon } from '../components/ui.jsx';
import { CategoryArt } from '../components/GlassArt.jsx';
import { deleteCategory, saveCategory, slugify } from './api.js';
import { Card, ConfirmDelete, EmptyState, ErrorNote, PageHeader, SingleImage, SkeletonGrid, btn, useAdminData, useFlash } from './kit.jsx';

const blank = { id: '', label: '', blurb: '', image_url: '', sort: 0 };

function Editor({ initial, isNew, onSaved, onCancel }) {
  const [c, setC] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setC((x) => ({ ...x, [k]: v }));
  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!c.label.trim()) errs.label = 'Enter a name for the category.';
    if (!/^[a-z0-9-]+$/.test(c.id)) errs.id = 'The name needs at least one letter or number.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); setError(null);
    try {
      await saveCategory({ id: c.id, label: c.label.trim(), blurb: c.blurb.trim(), image_url: c.image_url || null, sort: Number(c.sort) || 0 }, isNew);
      await onSaved();
    } catch (err) { setError(err.code === '23505' ? new Error('A category with a very similar name already exists. Choose a different name.') : err); }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-5 p-5 sm:p-6">
      <h2 className="text-xl">{isNew ? 'New category' : `Edit ${initial.label}`}</h2>
      <Field id="c-label" label="Category name" required value={c.label} error={errors.label || errors.id} maxLength={80}
        onChange={(e) => setC((x) => ({ ...x, label: e.target.value, id: isNew ? slugify(e.target.value) : x.id }))} />
      <Field as="textarea" rows={2} id="c-blurb" label="Short description" optional hint="A few words shown under the name on your website." value={c.blurb} maxLength={240} onChange={(e) => set('blurb')(e.target.value)} />
      <div>
        <p className="mb-1.5 text-sm font-medium">Photo <span className="font-normal text-muted">(optional)</span></p>
        <SingleImage value={c.image_url} onChange={set('image_url')} folder="categories" alt={c.label} aspect="aspect-[16/10]" caption="This is how the photo appears on the category tile of your homepage. Large photos may be trimmed at the edges." />
      </div>
      <Field id="c-sort" type="number" label="Position in list" hint="Lower numbers show first. Leave as 0 if you are not sure." value={c.sort} onChange={(e) => set('sort')(e.target.value)} />
      <ErrorNote error={error} />
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={btn('dark')}>{busy && <Icon as={Loader2} className="animate-spin" />}Save category</button>
        <button type="button" onClick={onCancel} className={btn('ghost')}>Cancel</button>
      </div>
    </form>
  );
}

export default function Categories() {
  const { loaded, error, categories: rows, products, reload } = useAdminData();
  const [editing, setEditing] = useState(null); // 'new' | id
  const [flash, flashNode] = useFlash();
  const done = async (msg) => { setEditing(null); await reload(); flash(msg); };
  const countOf = (id) => products.filter((p) => p.category_id === id).length;

  return (
    <>
      <PageHeader title="Categories" lede="Groups that help customers browse your products. Deleting a category never deletes its products.">
        {editing !== 'new' && <button type="button" onClick={() => setEditing('new')} className={btn('dark')}><Icon as={Plus} size={18} />Add a category</button>}
      </PageHeader>
      <ErrorNote error={error} onRetry={reload} />
      {!loaded && <SkeletonGrid count={4} />}
      {editing === 'new' && <Card className="mb-6"><Editor initial={blank} isNew onSaved={() => done('Category added')} onCancel={() => setEditing(null)} /></Card>}
      {loaded && rows.length === 0 && editing !== 'new' && <Card><EmptyState icon={FolderTree} title="No categories yet">Categories group your products on the website, for example “Laboratory Glassware”.</EmptyState></Card>}
      {loaded && rows.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((c) => {
            const n = countOf(c.id);
            return editing === c.id ? (
              <li key={c.id} className="sm:col-span-2 xl:col-span-3"><Card><Editor initial={{ ...blank, ...c, blurb: c.blurb || '', image_url: c.image_url || '' }} onSaved={() => done('Category saved')} onCancel={() => setEditing(null)} /></Card></li>
            ) : (
              <li key={c.id}>
                <Card className="flex h-full flex-col overflow-hidden">
                  <div className="aspect-[16/10] bg-mint">
                    {c.image_url ? <img src={c.image_url} alt="" className="h-full w-full object-cover" /> : <CategoryArt id={c.id} tone="light" className="h-full w-full p-3" />}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-sans text-base font-semibold text-ink">{c.label}</h3>
                    <p className="mt-0.5 line-clamp-2 text-sm text-muted">{c.blurb || 'No description'}</p>
                    <p className="mt-2 text-sm font-medium text-brand">{n} {n === 1 ? 'product' : 'products'}</p>
                    <div className="mt-auto flex flex-wrap gap-1 pt-3">
                      <button type="button" onClick={() => setEditing(c.id)} className="inline-flex min-h-[44px] items-center gap-2 rounded px-3 text-sm font-semibold text-brand hover:bg-mint"><Icon as={Pencil} size={16} />Edit</button>
                      <ConfirmDelete onConfirm={async () => { await deleteCategory(c.id); await done(n ? `Category deleted. ${n} ${n === 1 ? 'product now has' : 'products now have'} no category.` : 'Category deleted'); }} />
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      {flashNode}
    </>
  );
}
