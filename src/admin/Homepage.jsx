import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, RotateCcw } from 'lucide-react';
import { Field, Icon, buttonClass } from '../components/ui.jsx';
import { contentDefaults, loadContent, saveContent } from '../services/content.js';
import { Card, ErrorNote, Loading, PageTitle, SingleImage, useFlash } from './kit.jsx';

const D = contentDefaults.home;

/** Field with a "use default" reset so the owner can always get back to the original wording. */
function TextRow({ id, label, hint, value, onChange, rows, maxLength = 400 }) {
  const isDefault = value === D[id];
  return (
    <div>
      <Field id={`h-${id}`} as={rows ? 'textarea' : 'input'} rows={rows} label={label} hint={hint} value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      {!isDefault && <button type="button" onClick={() => onChange(D[id])} className="mt-1 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-brand"><Icon as={RotateCcw} size={14} />Restore original text</button>}
    </div>
  );
}

export default function Homepage() {
  const [v, setV] = useState(null);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [flash, flashNode] = useFlash();
  useEffect(() => { loadContent().then((s) => setV({ ...D, ...s.home })).catch(setError); }, []);
  if (!v) return error ? <ErrorNote error={error} /> : <Loading />;
  const set = (k) => (x) => setV((s) => ({ ...s, [k]: x }));

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!v.heroTitle.trim()) errs.heroTitle = true;
    if (v.heroEmphasis && !v.heroTitle.includes(v.heroEmphasis)) errs.heroEmphasis = 'The highlighted words must appear in the heading exactly.';
    if (v.gbEmphasis && !v.gbTitle.includes(v.gbEmphasis)) errs.gbEmphasis = 'The highlighted words must appear in the heading exactly.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); setError(null);
    try { await saveContent('home', v); flash('Homepage saved. Changes are live.'); }
    catch (err) { setError(err); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} noValidate>
      <PageTitle title="Homepage" lede="Edit the main text and photos. Featured products are chosen on each product.">
        <a href="/" target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', '!min-h-[44px]')}>View homepage</a>
        <button type="submit" disabled={busy} className={buttonClass('dark', '!min-h-[44px]')}>{busy && <Icon as={Loader2} className="animate-spin" />}Save changes</button>
      </PageTitle>
      <div className="mb-4"><ErrorNote error={error} /></div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="space-y-5 p-5 sm:p-6">
          <h2 className="text-xl">Top of the page</h2>
          <TextRow id="heroEyebrow" label="Small label above the heading" value={v.heroEyebrow} onChange={set('heroEyebrow')} maxLength={80} />
          <TextRow id="heroTitle" label="Main heading" value={v.heroTitle} onChange={set('heroTitle')} maxLength={90} />
          <div>
            <TextRow id="heroEmphasis" label="Highlighted words" hint="Shown in italic mint. Must be copied exactly from the heading, or left empty." value={v.heroEmphasis} onChange={set('heroEmphasis')} maxLength={60} />
            {errors.heroEmphasis && <p role="alert" className="mt-1 text-sm text-danger">{errors.heroEmphasis}</p>}
          </div>
          <TextRow id="heroLede" label="Introduction" rows={3} value={v.heroLede} onChange={set('heroLede')} />
          <div><p className="mb-1.5 text-sm font-medium">Photo</p><SingleImage value={v.heroImage} onChange={set('heroImage')} folder="homepage" alt="Homepage photo" /></div>
        </Card>
        <div className="space-y-6">
          <Card className="space-y-5 p-5 sm:p-6">
            <h2 className="text-xl">Glass blowing section</h2>
            <TextRow id="gbTitle" label="Heading" value={v.gbTitle} onChange={set('gbTitle')} maxLength={90} />
            <div>
              <TextRow id="gbEmphasis" label="Highlighted words" hint="Must be copied exactly from the heading, or left empty." value={v.gbEmphasis} onChange={set('gbEmphasis')} maxLength={60} />
              {errors.gbEmphasis && <p role="alert" className="mt-1 text-sm text-danger">{errors.gbEmphasis}</p>}
            </div>
            <TextRow id="gbLede" label="Text" rows={4} value={v.gbLede} onChange={set('gbLede')} />
            <div><p className="mb-1.5 text-sm font-medium">Photo of your glass blowing</p><SingleImage value={v.gbImage} onChange={set('gbImage')} folder="homepage" alt="Glass blowing photo" /></div>
          </Card>
          <Card className="space-y-5 p-5 sm:p-6">
            <h2 className="text-xl">Elsewhere</h2>
            <div><p className="mb-1.5 text-sm font-medium">About page photo</p><SingleImage value={v.aboutImage} onChange={set('aboutImage')} folder="homepage" alt="About page photo" /></div>
            <TextRow id="notice" label="Notice bar at the top of every page" hint="Leave empty to hide the bar." rows={2} value={v.notice} onChange={set('notice')} maxLength={200} />
            <p className="text-sm text-muted">Featured products: tick “Featured on homepage” on a product in <Link to="/admin/products" className="text-brand underline underline-offset-2">Products</Link>.</p>
          </Card>
        </div>
      </div>
      {flashNode}
    </form>
  );
}
