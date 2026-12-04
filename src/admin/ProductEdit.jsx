import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Loader2, Plus, X } from 'lucide-react';
import { Field, Icon, buttonClass } from '../components/ui.jsx';
import { deleteProduct, getProductAdmin, listCategoriesAdmin, saveProduct, slugify } from './api.js';
import { Card, ConfirmDelete, ErrorNote, ImageUpload, Loading, PageTitle, useFlash } from './kit.jsx';

const blank = { id: '', name: '', code: '', category_id: '', summary: '', description: '', sizes: [], specs: [['Material', '']], images: [], featured: false, published: true, is_sample: false, sort: 0 };

function Toggle({ id, label, hint, checked, onChange }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 py-2">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#1E7F74]" />
      <span><span className="block text-sm font-medium">{label}</span>{hint && <span className="block text-xs text-muted">{hint}</span>}</span>
    </label>
  );
}

const move = (arr, i, d) => { const a = [...arr]; [a[i], a[i + d]] = [a[i + d], a[i]]; return a; };

export default function ProductEdit() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const [p, setP] = useState(isNew ? blank : null);
  const [cats, setCats] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [tried, setTried] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [sizesText, setSizesText] = useState('');
  const [flash, flashNode] = useFlash();

  useEffect(() => {
    listCategoriesAdmin().then(setCats).catch(setLoadError);
    if (isNew) return;
    getProductAdmin(id).then((row) => {
      if (!row) { setLoadError(new Error('This product no longer exists.')); return; }
      setP({ ...blank, ...row, code: row.code || '', category_id: row.category_id || '', specs: Array.isArray(row.specs) && row.specs.length ? row.specs : [['', '']] });
      setSizesText((row.sizes || []).join(', '));
    }).catch(setLoadError);
  }, [id, isNew]);

  if (loadError) return <><BackLink /><ErrorNote error={loadError} /></>;
  if (!p) return <Loading label="Loading product…" />;

  const set = (k) => (v) => setP((x) => ({ ...x, [k]: v }));
  const setName = (v) => setP((x) => ({ ...x, name: v, id: slugTouched ? x.id : slugify(v) }));
  const setSpec = (i, j, v) => setP((x) => ({ ...x, specs: x.specs.map((s, n) => (n === i ? (j === 0 ? [v, s[1]] : [s[0], v]) : s)) }));

  const validate = () => {
    const e = {};
    if (!p.name.trim()) e.name = 'Enter a product name.';
    if (!/^[a-z0-9-]+$/.test(p.id)) e.id = 'Use lowercase letters, numbers and hyphens only.';
    if (p.summary.length > 400) e.summary = 'Keep the summary under 400 characters.';
    return e;
  };

  const errors = tried ? validate() : {}; // live once the owner has tried to save

  const save = async (e) => {
    e.preventDefault();
    setTried(true);
    const errs = validate();
    if (Object.keys(errs).length) { document.getElementById(`pe-${Object.keys(errs)[0]}`)?.focus(); return; }
    setSaving(true); setSaveError(null);
    const row = {
      id: p.id, name: p.name.trim(), code: p.code.trim() || null, category_id: p.category_id || null,
      summary: p.summary.trim(), description: p.description.trim(),
      sizes: sizesText.split(',').map((s) => s.trim()).filter(Boolean),
      specs: p.specs.map(([k, v]) => [k.trim(), v.trim()]).filter(([k, v]) => k && v),
      images: p.images, featured: p.featured, published: p.published, is_sample: p.is_sample, sort: Number(p.sort) || 0,
    };
    try {
      await saveProduct(row, isNew ? null : id);
      flash('Product saved');
      if (isNew || row.id !== id) navigate(`/admin/products/${row.id}`, { replace: true });
    } catch (err) {
      setSaveError(err.code === '23505' ? new Error('Another product already uses this web address. Change the URL slug.') : err);
    } finally { setSaving(false); }
  };

  return (
    <form onSubmit={save} noValidate>
      <BackLink />
      <PageTitle title={isNew ? 'Add product' : p.name || 'Edit product'}>
        {!isNew && p.published && <a href={`/products/${id}`} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', '!min-h-[44px]')}><Icon as={ExternalLink} size={18} />View on site</a>}
        <button type="submit" disabled={saving} className={buttonClass('dark', '!min-h-[44px]')}>{saving && <Icon as={Loader2} className="animate-spin" />}Save product</button>
      </PageTitle>
      <div className="mb-4"><ErrorNote error={saveError} /></div>

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card className="space-y-5 p-5 sm:p-6">
            <h2 className="text-xl">Details</h2>
            <Field id="pe-name" label="Product name" required value={p.name} onChange={(e) => setName(e.target.value)} error={errors.name} maxLength={160} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="pe-id" label="URL slug" required hint={`Web address: /products/${p.id || '…'}`} value={p.id} error={errors.id} maxLength={80}
                onChange={(e) => { setSlugTouched(true); set('id')(e.target.value.toLowerCase()); }} />
              <Field id="pe-code" label="Product code" optional hint="Shown only when set." value={p.code} onChange={(e) => set('code')(e.target.value)} maxLength={60} />
            </div>
            <Field as="select" id="pe-cat" label="Category" value={p.category_id} onChange={(e) => set('category_id')(e.target.value)}>
              <option value="">No category</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </Field>
            <Field as="textarea" rows={2} id="pe-summary" label="Short summary" hint="One or two sentences, shown on product cards." value={p.summary} onChange={(e) => set('summary')(e.target.value)} error={errors.summary} maxLength={400} />
            <Field as="textarea" rows={5} id="pe-desc" label="Full description" optional hint="Shown on the product page." value={p.description} onChange={(e) => set('description')(e.target.value)} maxLength={5000} />
            <Field id="pe-sizes" label="Sizes" optional hint="Separate with commas, e.g. 50 ml, 100 ml, 250 ml. Customers pick one when requesting a quotation." value={sizesText} onChange={(e) => setSizesText(e.target.value)} />
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-xl">Specifications</h2>
            <p className="mt-1 text-sm text-muted">Rows with an empty name or value are not saved.</p>
            <ul className="mt-4 space-y-3">
              {p.specs.map(([k, v], i) => (
                <li key={i} className="grid grid-cols-[1fr_1.4fr_auto] items-center gap-2">
                  <label className="sr-only" htmlFor={`spec-k-${i}`}>Specification {i + 1} name</label>
                  <input id={`spec-k-${i}`} value={k} onChange={(e) => setSpec(i, 0, e.target.value)} placeholder="e.g. Material" className="min-h-[44px] w-full min-w-0 rounded border border-edge bg-white px-3 text-sm hover:border-brand" />
                  <label className="sr-only" htmlFor={`spec-v-${i}`}>Specification {i + 1} value</label>
                  <input id={`spec-v-${i}`} value={v} onChange={(e) => setSpec(i, 1, e.target.value)} placeholder="e.g. Borosilicate glass" className="min-h-[44px] w-full min-w-0 rounded border border-edge bg-white px-3 text-sm hover:border-brand" />
                  <button type="button" aria-label={`Remove specification ${i + 1}`} onClick={() => set('specs')(p.specs.filter((_, n) => n !== i))} className="grid h-11 w-11 place-items-center rounded text-muted hover:bg-danger/10 hover:text-danger"><Icon as={X} size={18} /></button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => set('specs')([...p.specs, ['', '']])} className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-brand"><Icon as={Plus} size={18} />Add specification</button>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <h2 className="text-xl">Photos</h2>
            <p className="mt-1 text-sm text-muted">The first photo is the cover. Without photos, the built-in illustration is shown.</p>
            {p.images.length > 0 && (
              <ul className="mt-4 grid grid-cols-2 gap-3">
                {p.images.map((url, i) => (
                  <li key={url} className="overflow-hidden rounded border border-line">
                    <img src={url} alt={`Photo ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
                    <div className="flex items-center justify-between bg-canvas px-1">
                      <span className="px-1 text-xs text-muted">{i === 0 ? 'Cover' : i + 1}</span>
                      <span className="flex">
                        <button type="button" disabled={i === 0} aria-label="Move earlier" onClick={() => set('images')(move(p.images, i, -1))} className="grid h-9 w-9 place-items-center text-brand disabled:opacity-30"><Icon as={ArrowUp} size={16} /></button>
                        <button type="button" disabled={i === p.images.length - 1} aria-label="Move later" onClick={() => set('images')(move(p.images, i, 1))} className="grid h-9 w-9 place-items-center text-brand disabled:opacity-30"><Icon as={ArrowDown} size={16} /></button>
                        <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => set('images')(p.images.filter((u) => u !== url))} className="grid h-9 w-9 place-items-center text-danger"><Icon as={X} size={16} /></button>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4"><ImageUpload folder="products" multiple onUploaded={(urls) => set('images')([...p.images, ...urls])} label="Add photos" /></div>
            {p.images.length > 0 && <p className="mt-3 text-xs text-muted">Save the product to keep photo changes.</p>}
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-xl">Visibility</h2>
            <div className="mt-2 divide-y divide-line">
              <Toggle id="pe-pub" label="Published" hint="Visible on the website." checked={p.published} onChange={set('published')} />
              <Toggle id="pe-feat" label="Featured on homepage" hint="Shown in Featured products on the homepage (up to 4)." checked={p.featured} onChange={set('featured')} />
              <Toggle id="pe-sample" label="Sample listing" hint="Adds a “Sample listing” badge. Turn off for real stock." checked={p.is_sample} onChange={set('is_sample')} />
            </div>
            <div className="mt-4"><Field id="pe-sort" type="number" label="Sort order" hint="Lower numbers appear first." value={p.sort} onChange={(e) => set('sort')(e.target.value)} /></div>
          </Card>

          {!isNew && (
            <Card className="p-5 sm:p-6">
              <h2 className="text-xl">Delete product</h2>
              <p className="mt-1 text-sm text-muted">Removes it from the website. To hide it temporarily, turn off Published instead.</p>
              <ConfirmDelete className="mt-3" label="Delete product" onConfirm={async () => { await deleteProduct(id); navigate('/admin/products'); }} />
            </Card>
          )}
        </div>
      </div>
      {flashNode}
    </form>
  );
}

function BackLink() {
  return <Link to="/admin/products" className="mb-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-brand"><Icon as={ArrowLeft} size={18} />All products</Link>;
}
