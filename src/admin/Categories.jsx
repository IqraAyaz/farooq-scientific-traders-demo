import { useEffect, useState } from 'react';
import { Loader2, Pencil, Plus } from 'lucide-react';
import { Field, Icon, buttonClass } from '../components/ui.jsx';
import { CategoryArt } from '../components/GlassArt.jsx';
import { deleteCategory, listCategoriesAdmin, saveCategory, slugify } from './api.js';
import { Card, ConfirmDelete, ErrorNote, Loading, PageTitle, SingleImage, useFlash } from './kit.jsx';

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
    if (!c.label.trim()) errs.label = 'Enter a category name.';
    if (!/^[a-z0-9-]+$/.test(c.id)) errs.id = 'Use lowercase letters, numbers and hyphens only.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); setError(null);
    try {
      await saveCategory({ id: c.id, label: c.label.trim(), blurb: c.blurb.trim(), image_url: c.image_url || null, sort: Number(c.sort) || 0 }, isNew);
      onSaved();
    } catch (err) { setError(err.code === '23505' ? new Error('A category with this ID already exists.') : err); }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-5 p-5 sm:p-6">
      <h2 className="text-xl">{isNew ? 'New category' : `Edit ${initial.label}`}</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="c-label" label="Name" required value={c.label} error={errors.label} maxLength={80}
          onChange={(e) => setC((x) => ({ ...x, label: e.target.value, id: isNew ? slugify(e.target.value) : x.id }))} />
        <Field id="c-id" label="ID" required hint={isNew ? 'Used in web addresses. Cannot be changed later.' : 'Cannot be changed.'} value={c.id} error={errors.id} disabled={!isNew} onChange={(e) => set('id')(e.target.value.toLowerCase())} />
      </div>
      <Field as="textarea" rows={2} id="c-blurb" label="Short description" optional value={c.blurb} maxLength={240} onChange={(e) => set('blurb')(e.target.value)} />
      <div><p className="mb-1.5 text-sm font-medium">Photo <span className="font-normal text-muted">(optional)</span></p><SingleImage value={c.image_url} onChange={set('image_url')} folder="categories" alt={c.label} /></div>
      <Field id="c-sort" type="number" label="Sort order" hint="Lower numbers appear first." value={c.sort} onChange={(e) => set('sort')(e.target.value)} />
      <ErrorNote error={error} />
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={buttonClass('dark', '!min-h-[44px]')}>{busy && <Icon as={Loader2} className="animate-spin" />}Save category</button>
        <button type="button" onClick={onCancel} className={buttonClass('ghost', '!min-h-[44px]')}>Cancel</button>
      </div>
    </form>
  );
}

export default function Categories() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // 'new' | id
  const [flash, flashNode] = useFlash();
  const load = () => { setError(null); listCategoriesAdmin().then(setRows).catch(setError); };
  useEffect(load, []);
  const done = (msg) => { setEditing(null); load(); flash(msg); };

  return (
    <>
      <PageTitle title="Categories" lede="Group products for browsing. Deleting a category keeps its products, uncategorised.">
        {editing !== 'new' && <button type="button" onClick={() => setEditing('new')} className={buttonClass('dark', '!min-h-[44px]')}><Icon as={Plus} size={18} />Add category</button>}
      </PageTitle>
      <ErrorNote error={error} onRetry={load} />
      {!rows && !error && <Loading label="Loading categories…" />}
      {editing === 'new' && <Card className="mb-6"><Editor initial={blank} isNew onSaved={() => done('Category added')} onCancel={() => setEditing(null)} /></Card>}
      {rows && (
        <Card className="overflow-hidden">
          {rows.length === 0 ? <p className="p-6 text-sm text-muted">No categories yet.</p> : (
            <ul className="divide-y divide-line">
              {rows.map((c) => (
                <li key={c.id}>
                  {editing === c.id ? (
                    <Editor initial={{ ...blank, ...c, image_url: c.image_url || '' }} onSaved={() => done('Category saved')} onCancel={() => setEditing(null)} />
                  ) : (
                    <div className="flex flex-wrap items-center gap-4 px-4 py-3">
                      <span className="grid h-14 w-[4.7rem] shrink-0 place-items-center overflow-hidden rounded bg-mint">
                        {c.image_url ? <img src={c.image_url} alt="" className="h-full w-full object-cover" /> : <CategoryArt id={c.id} tone="light" className="h-full w-full p-1" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-brand">{c.label}</span>
                        <span className="block truncate text-sm text-muted">{c.blurb || c.id}</span>
                      </span>
                      <span className="flex gap-1">
                        <button type="button" onClick={() => setEditing(c.id)} className="inline-flex min-h-[44px] items-center gap-2 rounded px-3 text-sm font-semibold text-brand hover:bg-mint"><Icon as={Pencil} size={16} />Edit</button>
                        <ConfirmDelete onConfirm={async () => { await deleteCategory(c.id); done('Category deleted'); }} />
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
      {flashNode}
    </>
  );
}
