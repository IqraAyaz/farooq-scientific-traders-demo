import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Loader2, RotateCcw } from 'lucide-react';
import { Field, Icon } from '../components/ui.jsx';
import { contentDefaults, loadContent, saveContent } from '../services/content.js';
import { ErrorNote, Loading, PageHeader, SaveBar, Section, SingleImage, btn, useDirty, useFlash } from './kit.jsx';

const D = contentDefaults.home;

/** Field with a "restore" link so the owner can always get back to the original wording. */
function TextRow({ id, label, hint, value, onChange, rows, maxLength = 400, error }) {
  const isDefault = value === D[id];
  return (
    <div>
      <Field id={`h-${id}`} as={rows ? 'textarea' : 'input'} rows={rows} label={label} hint={hint} value={value} maxLength={maxLength} error={error} onChange={(e) => onChange(e.target.value)} />
      {!isDefault && <button type="button" onClick={() => onChange(D[id])} className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-brand hover:underline"><Icon as={RotateCcw} size={14} />Put the original text back</button>}
    </div>
  );
}

export default function Homepage() {
  const [v, setV] = useState(null);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [flash, flashNode] = useFlash();
  const { dirty, reset, saved } = useDirty(v);
  useEffect(() => { loadContent().then((s) => { const l = { ...D, ...s.home }; setV(l); reset(l); }).catch(setError); }, [reset]);
  if (!v) return <><PageHeader title="Homepage" />{error ? <ErrorNote error={error} /> : <Loading />}</>;
  const set = (k) => (x) => setV((s) => ({ ...s, [k]: x }));

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!v.heroTitle.trim()) errs.heroTitle = 'The main heading cannot be empty.';
    setErrors(errs);
    if (Object.keys(errs).length) { document.getElementById('h-heroTitle')?.focus(); return; }
    setBusy(true); setError(null);
    try { await saveContent('home', v); reset(v); flash('Homepage saved. Your website now shows the changes.'); }
    catch (err) { setError(err); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} noValidate>
      <PageHeader title="Homepage" lede="The words and photos customers see first, with a preview of each.">
        <a href="/" target="_blank" rel="noopener noreferrer" className={btn('secondary')}><Icon as={ExternalLink} size={18} />View homepage</a>
        <button type="submit" disabled={busy || !dirty} className={btn('dark')}>{busy && <Icon as={Loader2} className="animate-spin" />}Save changes</button>
      </PageHeader>
      <div className="mb-4"><ErrorNote error={error} /></div>

      <div className="space-y-6">
        <Section title="Top banner" hint="The first thing customers see.">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-5">
              <TextRow id="heroTitle" label="Main heading" hint="Keep it short, about 8 words." value={v.heroTitle} onChange={set('heroTitle')} maxLength={60} error={errors.heroTitle} />
              <TextRow id="heroLede" label="One line under the heading" hint="About 15 words." rows={2} value={v.heroLede} onChange={set('heroLede')} maxLength={120} />
            </div>
            <SingleImage value={v.heroImage} onChange={set('heroImage')} folder="homepage" alt="Homepage banner photo" aspect="aspect-[16/9]"
              caption="On computers the photo fills the banner behind your heading. On phones it sits above it. Put the main subject on the right side."
              overlay={(
                <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-brand via-brand/70 to-transparent p-4 sm:p-6">
                  <p className="max-w-[55%] font-display text-lg leading-tight text-white sm:text-2xl">{v.heroTitle || 'Your heading'}</p>
                  <p className="mt-1 max-w-[50%] text-xs text-mint sm:text-sm">{v.heroLede}</p>
                </div>
              )} />
          </div>
        </Section>

        <div className="grid items-start gap-6 xl:grid-cols-2">
          <Section title="Glass blowing section" hint="Shown further down the homepage.">
            <div className="space-y-5">
              <TextRow id="gbTitle" label="Heading" value={v.gbTitle} onChange={set('gbTitle')} maxLength={90} />
              <TextRow id="gbLede" label="One sentence" rows={2} value={v.gbLede} onChange={set('gbLede')} maxLength={140} />
              <div><p className="mb-1.5 text-sm font-medium">Photo of your glass blowing</p><SingleImage value={v.gbImage} onChange={set('gbImage')} folder="homepage" alt="Glass blowing photo" aspect="aspect-[16/10]" /></div>
            </div>
          </Section>

          <div className="space-y-6">
            <Section title="About page photo" hint="Shown beside the heading on your About page.">
              <SingleImage value={v.aboutImage} onChange={set('aboutImage')} folder="homepage" alt="About page photo" aspect="aspect-[4/3]" />
            </Section>
            <Section title="Notice bar" hint="A short message across the top of every page, such as holiday closing dates. Leave empty to hide it.">
              <TextRow id="notice" label="Message" rows={2} value={v.notice} onChange={set('notice')} maxLength={200} />
              {v.notice.trim() && <p className="mt-3 rounded bg-deep px-4 py-2 text-center text-sm text-white">{v.notice}</p>}
            </Section>
          </div>
        </div>
        <p className="text-sm text-muted">Featured products are chosen on each product: open <Link to="/admin/products?filter=featured" className="font-medium text-brand underline underline-offset-2">Products</Link> and use “Feature on homepage”.</p>
      </div>
      <SaveBar dirty={dirty} saving={busy} onDiscard={() => { setV(saved()); setErrors({}); setError(null); }} />
      {flashNode}
    </form>
  );
}
