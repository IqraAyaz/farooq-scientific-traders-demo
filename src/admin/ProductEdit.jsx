import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronDown, ExternalLink, Loader2, Plus, X } from 'lucide-react';
import { FitImage, Field, Icon } from '../components/ui.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { deleteProduct, getProductAdmin, listCategoriesAdmin, saveProduct, slugify } from './api.js';
import { ConfirmDelete, ErrorNote, ImageDropzone, Loading, PageHeader, SaveBar, Section, Switch, TagInput, btn, useAdminData, useDirty, useFlash } from './kit.jsx';

const blank = { id: '', name: '', code: '', category_id: '', summary: '', description: '', sizes: [], specs: [['Material', '']], images: [], featured: false, published: true, is_sample: false, sort: 0 };
const FEATURED_SLOTS = 4;

export default function ProductEdit() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const { products: all, reload } = useAdminData();
  const [p, setP] = useState(isNew ? blank : null);
  const [cats, setCats] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [tried, setTried] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [moreOpen, setMoreOpen] = useState(false);
  const [flash, flashNode] = useFlash();
  const { dirty, reset, saved } = useDirty(p);

  useEffect(() => {
    listCategoriesAdmin().then(setCats).catch(setLoadError);
    if (isNew) { reset(blank); return; }
    getProductAdmin(id).then((row) => {
      if (!row) { setLoadError(new Error('This product no longer exists.')); return; }
      const loaded = { ...blank, ...row, code: row.code || '', category_id: row.category_id || '', sizes: row.sizes || [], images: row.images || [], specs: Array.isArray(row.specs) && row.specs.length ? row.specs : [['', '']] };
      setP(loaded);
      reset(loaded);
    }).catch(setLoadError);
  }, [id, isNew, reset]);

  const back = { to: '/admin/products', label: 'All products' };
  if (loadError) return <><PageHeader title="Product" back={back} /><ErrorNote error={loadError} /></>;
  if (!p) return <><PageHeader title="Product" back={back} /><Loading label="Loading product…" /></>;

  const set = (k) => (v) => setP((x) => ({ ...x, [k]: v }));
  const setName = (v) => setP((x) => ({ ...x, name: v, id: slugTouched ? x.id : slugify(v) }));
  const setSpec = (i, j, v) => setP((x) => ({ ...x, specs: x.specs.map((s, n) => (n === i ? (j === 0 ? [v, s[1]] : [s[0], v]) : s)) }));
  const otherFeatured = all.filter((x) => x.published && x.featured && x.id !== id).length;

  const validate = () => {
    const e = {};
    if (!p.name.trim()) e.name = 'Enter the product name.';
    if (!p.id) e.id = 'The web address cannot be empty. Open “More settings” and type one, using lowercase letters, numbers and hyphens.';
    else if (!/^[a-z0-9-]+$/.test(p.id)) e.id = 'Use lowercase letters, numbers and hyphens only.';
    if (p.summary.length > 400) e.summary = 'Keep the short description under 400 characters.';
    return e;
  };
  const errors = tried ? validate() : {}; // live once the owner has tried to save

  const save = async (e) => {
    e.preventDefault();
    setTried(true);
    const errs = validate();
    const first = Object.keys(errs)[0];
    if (first) {
      if (first === 'id') setMoreOpen(true);
      setTimeout(() => document.getElementById(`pe-${first}`)?.focus(), 0);
      return;
    }
    setSaving(true); setSaveError(null);
    const row = {
      id: p.id, name: p.name.trim(), code: p.code.trim() || null, category_id: p.category_id || null,
      summary: p.summary.trim(), description: p.description.trim(), sizes: p.sizes,
      specs: p.specs.map(([k, v]) => [k.trim(), v.trim()]).filter(([k, v]) => k && v),
      images: p.images, featured: p.featured, published: p.published, is_sample: p.is_sample, sort: Number(p.sort) || 0,
    };
    try {
      await saveProduct(row, isNew ? null : id);
      await reload();
      reset(p);
      if (isNew) { navigate('/admin/products', { state: { saved: `${row.name} was added` } }); return; }
      flash('Product saved');
      if (row.id !== id) navigate(`/admin/products/${row.id}`, { replace: true });
    } catch (err) {
      setSaveError(err.code === '23505' ? new Error('Another product already uses this web address. Open “More settings” and change it.') : err);
    } finally { setSaving(false); }
  };

  const previewProduct = {
    id: p.id || 'preview', name: p.name.trim() || 'Product name', category: p.category_id, summary: p.summary,
    sizes: p.sizes, specs: p.specs.filter(([k, v]) => k && v), image: p.images[0], images: p.images, isSample: p.is_sample,
  };

  return (
    <form onSubmit={save} noValidate>
      <PageHeader title={isNew ? 'Add a product' : p.name || 'Edit product'} back={back}>
        {!isNew && p.published && <a href={`/products/${id}`} target="_blank" rel="noopener noreferrer" className={btn('secondary')}><Icon as={ExternalLink} size={18} />View on website</a>}
        <button type="submit" disabled={saving || !dirty} className={btn('dark')}>{saving && <Icon as={Loader2} className="animate-spin" />}Save product</button>
      </PageHeader>
      <div className="mb-4"><ErrorNote error={saveError} /></div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-6">
          <Section title="Basic details">
            <div className="space-y-5">
              <Field id="pe-name" label="Product name" required value={p.name} onChange={(e) => setName(e.target.value)} error={errors.name} maxLength={160} />
              <Field as="select" id="pe-cat" label="Category" value={p.category_id} onChange={(e) => set('category_id')(e.target.value)} hint="Where customers find it when browsing.">
                <option value="">No category</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </Field>
              <Field as="textarea" rows={2} id="pe-summary" label="Short description" hint="One or two sentences. Shown on the product card." value={p.summary} onChange={(e) => set('summary')(e.target.value)} error={errors.summary} maxLength={400} />
            </div>
          </Section>

          <Section title="Photos" hint="Any photo size works. The first photo is the main one customers see in lists. Without photos, a drawing of the item is shown.">
            {p.images.length > 0 && (
              <ul className="mb-4 grid grid-cols-2 gap-3">
                {p.images.map((url, i) => (
                  <li key={url} className="overflow-hidden rounded-lg border border-line bg-white">
                    <div className="relative aspect-[4/3] bg-mint">
                      <FitImage src={url} alt={`Photo ${i + 1}`} />
                      {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-deep px-2.5 py-0.5 text-xs font-semibold text-white">Main photo</span>}
                    </div>
                    <div className="flex items-center justify-between gap-1 px-1.5 py-1">
                      {i === 0
                        ? <span />
                        : <button type="button" onClick={() => set('images')([url, ...p.images.filter((u) => u !== url)])} className="min-h-[44px] whitespace-nowrap px-2 text-sm font-semibold text-brand hover:underline">Make main</button>}
                      <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => set('images')(p.images.filter((u) => u !== url))} className="min-h-[44px] px-2 text-sm font-semibold text-danger hover:underline">Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <ImageDropzone folder="products" multiple onUploaded={(urls) => set('images')([...p.images, ...urls])} />
            {p.images.length > 0 && dirty && <p className="mt-3 text-xs text-muted">Press “Save product” to keep your photo changes.</p>}
          </Section>

          <Section title="Sizes" hint="Customers pick one of these when they ask for a quotation. Leave empty if the product has no sizes.">
            <TagInput id="pe-sizes" label="Add a size" value={p.sizes} onChange={set('sizes')} placeholder="For example 250 ml, then press Enter" />
          </Section>

          <Section title="Details" hint="Facts customers look for, such as Material or Neck. Empty lines are not saved.">
            <ul className="space-y-3">
              {p.specs.map(([k, v], i) => (
                <li key={i} className="grid grid-cols-[1fr_1.4fr_auto] items-center gap-2">
                  <label className="sr-only" htmlFor={`spec-k-${i}`}>Detail {i + 1} name</label>
                  <input id={`spec-k-${i}`} value={k} onChange={(e) => setSpec(i, 0, e.target.value)} placeholder="Name, e.g. Material" className="min-h-[48px] w-full min-w-0 rounded border border-edge bg-white px-3 text-sm hover:border-brand" />
                  <label className="sr-only" htmlFor={`spec-v-${i}`}>Detail {i + 1} value</label>
                  <input id={`spec-v-${i}`} value={v} onChange={(e) => setSpec(i, 1, e.target.value)} placeholder="Value, e.g. Borosilicate glass" className="min-h-[48px] w-full min-w-0 rounded border border-edge bg-white px-3 text-sm hover:border-brand" />
                  <button type="button" aria-label={`Remove detail ${i + 1}`} onClick={() => set('specs')(p.specs.filter((_, n) => n !== i))} className="grid h-11 w-11 place-items-center rounded text-muted hover:bg-danger/10 hover:text-danger"><Icon as={X} size={18} /></button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => set('specs')([...p.specs, ['', '']])} className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-brand hover:underline"><Icon as={Plus} size={18} />Add a line</button>
          </Section>

          <Section title="Full description" hint="Optional. A longer explanation shown on the product page.">
            <Field as="textarea" rows={5} id="pe-desc" label="Description" value={p.description} onChange={(e) => set('description')(e.target.value)} maxLength={5000} />
          </Section>

          {!isNew && (
            <Section title="Remove this product" hint="This deletes the product from your website for good. To hide it for a while instead, turn off “Show on website”.">
              <ConfirmDelete label="Delete product" onConfirm={async () => { await deleteProduct(id); await reload(); navigate('/admin/products', { state: { saved: `${p.name || 'Product'} was removed` } }); }} />
            </Section>
          )}
        </div>

        <aside className="min-w-0 space-y-6 xl:sticky xl:top-8">
          <Section title="How it looks" hint="A live preview of the card on your website.">
            <div inert="" aria-hidden="true" className="pointer-events-none mx-auto max-w-xs select-none"><ProductCard product={previewProduct} /></div>
          </Section>

          <Section title="Show on website">
            <div className="-my-3 divide-y divide-line">
              <Switch id="pe-pub" label="Show on website" hint="Turn off to hide it without deleting." checked={p.published} onChange={set('published')} />
              <Switch id="pe-feat" label="Feature on homepage" hint={`Shows in “Featured products”. The homepage has room for ${FEATURED_SLOTS}.`} checked={p.featured} onChange={set('featured')} />
              <Switch id="pe-sample" label="This is a sample" hint="Adds a “Sample” label. Turn off for your real products." checked={p.is_sample} onChange={set('is_sample')} />
            </div>
            {p.featured && otherFeatured >= FEATURED_SLOTS && <p role="note" className="mt-4 rounded-lg bg-mint px-3 py-2 text-sm text-brand">{FEATURED_SLOTS} other products are already featured, so this one may not show on the homepage.</p>}
          </Section>

          <details open={moreOpen} onToggle={(e) => setMoreOpen(e.currentTarget.open)} className="group rounded-lg border border-line bg-white">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-5 text-xl font-display text-brand sm:px-6 [&::-webkit-details-marker]:hidden">
              More settings <Icon as={ChevronDown} size={20} className="transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="space-y-5 px-5 pb-6 sm:px-6">
              <Field id="pe-id" label="Web address" required value={p.id} error={errors.id} maxLength={80}
                hint={`Customers see: /products/${p.id || '…'}${isNew ? '. Made from the name automatically.' : '. Changing it breaks old links to this product.'}`}
                onChange={(e) => { setSlugTouched(true); set('id')(e.target.value.toLowerCase()); }} />
              <Field id="pe-code" label="Product code" optional hint="Shown to customers only if you fill it in." value={p.code} onChange={(e) => set('code')(e.target.value)} maxLength={60} />
              <Field id="pe-sort" type="number" label="Position in list" hint="Lower numbers show first. Leave it as 0 if you are not sure." value={p.sort} onChange={(e) => set('sort')(e.target.value)} />
            </div>
          </details>
        </aside>
      </div>
      <SaveBar dirty={dirty} saving={saving} saveLabel="Save product" onDiscard={() => { setP(saved()); setTried(false); setSaveError(null); }} />
      {flashNode}
    </form>
  );
}
