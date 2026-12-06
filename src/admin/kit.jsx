// Building blocks shared by every admin screen, so the panel looks and behaves the same everywhere.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, ImagePlus, Loader2, Trash2, UploadCloud, X } from 'lucide-react';
import { Icon, buttonClass } from '../components/ui.jsx';
import { uploadImage } from './api.js';

/** Buttons at the panel's size: 44px tall touch targets. */
export const btn = (variant, extra = '') => buttonClass(variant, `!min-h-[44px] !px-4 ${extra}`);

// ---------- Shared data: loaded once by the panel, read by the screens ----------
export const AdminDataContext = createContext({ loaded: false, error: null, enquiries: [], products: [], categories: [], reload: () => {} });
export const useAdminData = () => useContext(AdminDataContext);

// ---------- Page structure ----------
export function PageHeader({ title, lede, back, children }) {
  return (
    <header className="mb-6 lg:mb-8">
      {back && <Link to={back.to} className="mb-1 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-brand hover:underline"><Icon as={ArrowLeft} size={18} />{back.label}</Link>}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[2rem] leading-tight">{title}</h1>
          {lede && <p className="mt-1 max-w-xl text-muted">{lede}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
    </header>
  );
}

export const Card = ({ className = '', children }) => <div className={`rounded-lg border border-line bg-white ${className}`}>{children}</div>;

/** A titled card: one job per section, so a long form reads as short steps. */
export function Section({ title, hint, action, children, className = '' }) {
  return (
    <section className={`rounded-lg border border-line bg-white p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl">{title}</h2>
          {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

// ---------- Feedback ----------
export function Loading({ label = 'Loading…' }) {
  return <p role="status" className="flex items-center gap-2 py-10 text-muted"><Icon as={Loader2} className="animate-spin motion-reduce:animate-none" />{label}</p>;
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div aria-hidden="true" className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse overflow-hidden rounded-lg border border-line bg-white motion-reduce:animate-none">
          <div className="aspect-[4/3] bg-mint/60" />
          <div className="space-y-2 p-3"><div className="h-4 w-3/4 rounded bg-line" /><div className="h-3 w-1/2 rounded bg-line" /></div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({ count = 4 }) {
  return (
    <div aria-hidden="true" className="divide-y divide-line">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-3 px-4 py-4 motion-reduce:animate-none">
          <div className="h-10 w-10 rounded-full bg-line" />
          <div className="flex-1 space-y-2"><div className="h-4 w-1/2 rounded bg-line" /><div className="h-3 w-3/4 rounded bg-line" /></div>
        </div>
      ))}
    </div>
  );
}

export function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  return (
    <div role="alert" className="flex flex-wrap items-start gap-3 rounded-lg border border-danger/30 bg-danger/5 p-4 text-danger">
      <Icon as={AlertCircle} className="mt-0.5 shrink-0" />
      <p className="flex-1">{error.message || String(error)}</p>
      {onRetry && <button type="button" onClick={onRetry} className="min-h-[44px] font-medium underline underline-offset-2">Try again</button>}
    </div>
  );
}

export function EmptyState({ icon, title, children, action }) {
  return (
    <div className="grid place-items-center px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-mint text-brand"><Icon as={icon} size={26} /></span>
      <h2 className="mt-4 text-xl">{title}</h2>
      {children && <p className="mt-1 max-w-md text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Short-lived confirmation message, announced to screen readers. */
export function useFlash() {
  const [msg, setMsg] = useState('');
  const t = useRef();
  useEffect(() => () => clearTimeout(t.current), []);
  const flash = (m) => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 3500); };
  const node = (
    <div role="status" aria-live="polite" className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 px-4">
      {msg && <p className="rise-in flex items-center gap-2 rounded-lg bg-deep px-4 py-3 text-sm text-white shadow-lift"><Icon as={CheckCircle2} size={18} className="text-accent" />{msg}</p>}
    </div>
  );
  return [flash, node];
}

/** Two-step delete without a modal: first click arms, second click confirms. */
export function ConfirmDelete({ onConfirm, label = 'Delete', className = '' }) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!armed) return undefined; const id = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(id); }, [armed]);
  const click = async () => {
    if (!armed) { setArmed(true); return; }
    setBusy(true);
    try { await onConfirm(); } finally { setBusy(false); setArmed(false); }
  };
  return (
    <button type="button" onClick={click} disabled={busy}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded px-3 text-sm font-semibold transition-colors disabled:opacity-50 ${armed ? 'bg-danger text-white' : 'text-danger hover:bg-danger/10'} ${className}`}>
      <Icon as={busy ? Loader2 : Trash2} size={18} className={busy ? 'animate-spin' : ''} />{armed ? 'Click again to confirm' : label}
    </button>
  );
}

// ---------- Small controls ----------
const chipTones = {
  neutral: 'bg-paper text-muted',
  good: 'bg-mint text-brand',
  accent: 'bg-accent text-deep',
  warn: 'bg-deep text-mint',
};
export function StatusChip({ tone = 'neutral', icon, title, children }) {
  return (
    <span title={title} className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${chipTones[tone]}`}>
      {icon && <Icon as={icon} size={13} />}{children}
    </span>
  );
}

/** An on/off switch. A real checkbox underneath, so keyboards and screen readers treat it correctly. */
export function Switch({ id, label, hint, checked, onChange, disabled }) {
  return (
    <label htmlFor={id} className={`flex cursor-pointer items-start justify-between gap-4 py-3 ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
      </span>
      <input id={id} type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-edge transition-colors duration-200 after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:duration-200 peer-checked:bg-accent-strong peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
    </label>
  );
}

/** Type a value, press Enter (or Add): it becomes a removable chip. Used for sizes. */
export function TagInput({ id, label, hint, value, onChange, placeholder }) {
  const [draft, setDraft] = useState('');
  const add = (raw) => {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (!parts.length) { setDraft(''); return; }
    const next = [...value];
    parts.forEach((p) => { if (!next.some((v) => v.toLowerCase() === p.toLowerCase())) next.push(p); });
    onChange(next);
    setDraft('');
  };
  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(draft); }
    else if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1));
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      <div className="flex gap-2">
        <input id={id} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} onBlur={() => add(draft)} placeholder={placeholder} autoComplete="off"
          className="block min-h-[48px] w-full min-w-0 rounded border border-edge bg-white px-3.5 text-base text-ink transition-colors hover:border-brand focus:border-accent-strong" />
        <button type="button" onClick={() => add(draft)} className={btn('secondary', 'shrink-0')}>Add</button>
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {value.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label={label}>
          {value.map((v) => (
            <li key={v} className="inline-flex items-center gap-1 rounded-full bg-mint py-1 pl-3.5 pr-1 text-sm font-medium tabular-nums text-brand">
              {v}
              <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))} className="grid h-8 w-8 place-items-center rounded-full hover:bg-brand/10"><Icon as={X} size={16} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------- Unsaved changes ----------
/** Tracks whether a form differs from its last saved state. Call reset(value) after loading and after saving; saved() returns that copy. */
export function useDirty(value) {
  const base = useRef(null);
  const [, tick] = useState(0);
  const json = value == null ? null : JSON.stringify(value);
  const dirty = base.current !== null && json !== null && json !== base.current;
  const reset = useCallback((v) => { base.current = JSON.stringify(v); tick((n) => n + 1); }, []);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; }; // the browser asks before leaving with unsaved work
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const saved = useCallback(() => JSON.parse(base.current), []); // the last saved copy, for Discard
  return { dirty, reset, saved };
}

/** Sticky bar that appears only when there is something to save. Place inside the <form>. */
export function SaveBar({ dirty, saving, onDiscard, saveLabel = 'Save changes' }) {
  if (!dirty) return null;
  return (
    <div role="region" aria-label="Unsaved changes" className="rise-in fixed inset-x-0 bottom-16 z-40 border-t border-line bg-white px-4 py-3 shadow-lift lg:bottom-0 lg:left-64">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink">You have changes that are not saved yet.</p>
        <div className="flex gap-2">
          <button type="button" onClick={onDiscard} disabled={saving} className={btn('ghost')}>Discard</button>
          <button type="submit" disabled={saving} className={btn('dark')}>{saving && <Icon as={Loader2} className="animate-spin" />}{saveLabel}</button>
        </div>
      </div>
    </div>
  );
}

// ---------- Photos ----------
/** Drag-and-drop or click to choose photos of any size; each is shrunk and uploaded (see image.js). */
export function ImageDropzone({ folder, multiple = false, onUploaded, label, compact = false }) {
  const [progress, setProgress] = useState(null); // { done, total }
  const [errors, setErrors] = useState([]);
  const [over, setOver] = useState(false);
  const busy = progress !== null;

  const handle = async (list) => {
    const files = [...list].slice(0, multiple ? 20 : 1);
    if (!files.length || busy) return;
    setErrors([]);
    const urls = [];
    const failed = [];
    for (let i = 0; i < files.length; i++) {
      setProgress({ done: i, total: files.length });
      try { urls.push(await uploadImage(files[i], folder)); }
      catch (err) { failed.push(err.message || `${files[i].name} could not be uploaded.`); }
    }
    setProgress(null);
    setErrors(failed);
    if (urls.length) onUploaded(urls);
  };

  return (
    <div>
      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files); }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed text-center transition-colors duration-200 focus-within:border-accent-strong ${compact ? 'gap-1 px-4 py-4' : 'gap-2 px-6 py-8'} ${over ? 'border-accent-strong bg-mint' : 'border-edge bg-canvas hover:border-brand hover:bg-mint/40'} ${busy ? 'pointer-events-none opacity-70' : ''}`}>
        <Icon as={busy ? Loader2 : compact ? ImagePlus : UploadCloud} size={compact ? 22 : 30} className={`text-brand ${busy ? 'animate-spin' : ''}`} />
        <span className="text-sm font-semibold text-brand">
          {busy ? `Uploading photo ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…` : label || (multiple ? 'Drop photos here, or choose from your computer' : 'Drop a photo here, or choose from your computer')}
        </span>
        {!compact && <span className="text-xs text-muted">Any size works. Large photos are made smaller for you automatically.</span>}
        <input type="file" accept="image/*" multiple={multiple} disabled={busy} className="sr-only"
          onChange={(e) => { const f = e.target.files; handle(f); e.target.value = ''; }} />
      </label>
      {errors.length > 0 && (
        <ul role="alert" className="mt-2 space-y-1">
          {errors.map((m) => <li key={m} className="flex items-start gap-1.5 text-sm text-danger"><Icon as={AlertCircle} size={16} className="mt-0.5 shrink-0" />{m}</li>)}
        </ul>
      )}
    </div>
  );
}

/**
 * A photo shown at the exact shape the website uses, so the owner sees any trimming before saving.
 * `aspect` is a Tailwind aspect class; children can overlay content (e.g. the heading text).
 */
export function CropPreview({ src, alt, aspect = 'aspect-[16/10]', children }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <div className={`relative w-full overflow-hidden rounded-lg border border-line bg-paper ${aspect}`}>
      {src && !failed
        ? <img src={src} alt={alt} onError={() => setFailed(true)} className="h-full w-full object-cover" />
        : <div className="grid h-full place-items-center p-4 text-center text-sm text-muted"><span><Icon as={ImagePlus} size={26} className="mx-auto mb-1" />No photo yet. The website shows its built-in picture.</span></div>}
      {children}
    </div>
  );
}

/** One photo slot: live preview at the website's shape, upload or replace, remove. */
export function SingleImage({ value, onChange, folder, alt, aspect, caption = 'This is how it appears on the website. Large photos may be trimmed at the edges.', overlay }) {
  return (
    <div className="space-y-3">
      <CropPreview src={value} alt={alt} aspect={aspect}>{overlay}</CropPreview>
      <p className="text-xs text-muted">{caption}</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1 sm:max-w-sm"><ImageDropzone folder={folder} compact label={value ? 'Replace photo' : 'Add a photo'} onUploaded={([u]) => onChange(u)} /></div>
        {value && <button type="button" onClick={() => onChange('')} className="inline-flex min-h-[44px] items-center gap-2 rounded px-3 text-sm font-semibold text-danger hover:bg-danger/10"><Icon as={Trash2} size={16} />Remove photo</button>}
      </div>
    </div>
  );
}

// ---------- Formatting and links ----------
/** Where a request came from. Older rows have no source and were all sent from the contact form. */
export const isWhatsApp = (r) => r.source === 'whatsapp';

/** One line that says what a request is about: the products for a quotation, the message otherwise. */
export function requestSummary(r) {
  const items = Array.isArray(r.quote_items) ? r.quote_items : [];
  if (!items.length) return r.message;
  const names = items.slice(0, 2).map((i) => i.name).join(', ');
  return `${items.length} ${items.length === 1 ? 'product' : 'products'}: ${names}${items.length > 2 ? '…' : ''}`;
}

export const fmtDate = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** A Pakistani phone number as digits for wa.me: 0300 1234567 becomes 923001234567. Empty when it cannot be used. */
export function waDigits(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = `92${d.slice(1)}`;
  return d.length >= 10 ? d : '';
}
export function waReplyUrl(phone, name) {
  const d = waDigits(phone);
  return d ? `https://wa.me/${d}?text=${encodeURIComponent(`Hello ${name}, thank you for your message to Farooq Scientific Traders.`)}` : null;
}
