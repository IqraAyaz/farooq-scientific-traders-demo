// Small building blocks shared by the admin screens.
import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { Icon, buttonClass } from '../components/ui.jsx';
import { uploadImage } from './api.js';

export function PageTitle({ title, lede, children }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><h1 className="text-[clamp(1.875rem,3vw,2.375rem)] leading-tight">{title}</h1>{lede && <p className="mt-1 text-muted">{lede}</p>}</div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export const Card = ({ className = '', children }) => <div className={`rounded-lg border border-line bg-white ${className}`}>{children}</div>;

export function Loading({ label = 'Loading…' }) {
  return <p role="status" className="flex items-center gap-2 py-10 text-muted"><Icon as={Loader2} className="animate-spin" />{label}</p>;
}

export function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  return (
    <div role="alert" className="flex flex-wrap items-start gap-3 rounded-lg border border-danger/30 bg-danger/5 p-4 text-danger">
      <Icon as={AlertCircle} className="mt-0.5 shrink-0" />
      <p className="flex-1">{error.message || String(error)}</p>
      {onRetry && <button type="button" onClick={onRetry} className="font-medium underline underline-offset-2">Try again</button>}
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
    <div role="status" aria-live="polite" className="pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
      {msg && <p className="flex items-center gap-2 rounded-lg bg-deep px-4 py-3 text-sm text-white shadow-lift"><Icon as={CheckCircle2} size={18} className="text-accent" />{msg}</p>}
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

/** Image picker: uploads straight to storage and reports the public URL(s). */
export function ImageUpload({ folder, multiple = false, onUploaded, label = 'Upload image' }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    setBusy(true); setError('');
    try {
      const urls = [];
      for (const f of files) urls.push(await uploadImage(f, folder));
      onUploaded(urls);
    } catch (err) { setError(err.message || 'Upload failed. Try again.'); }
    finally { setBusy(false); }
  };
  return (
    <div>
      <label className={buttonClass('secondary', `!min-h-[44px] cursor-pointer ${busy ? 'pointer-events-none opacity-60' : ''}`)}>
        <Icon as={busy ? Loader2 : ImagePlus} size={18} className={busy ? 'animate-spin' : ''} />{busy ? 'Uploading…' : label}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} onChange={pick} className="sr-only" />
      </label>
      <p className="mt-1.5 text-xs text-muted">JPG, PNG, WebP or AVIF, up to 5 MB. Landscape photos about 1600px wide work best.</p>
      {error && <p role="alert" className="mt-1.5 flex items-center gap-1 text-sm text-danger"><Icon as={AlertCircle} size={16} />{error}</p>}
    </div>
  );
}

/** Single image slot with preview, upload and remove. */
export function SingleImage({ value, onChange, folder, alt }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <div className="grid aspect-[4/3] w-full max-w-[14rem] shrink-0 place-items-center overflow-hidden rounded border border-line bg-paper">
        {value ? <img src={value} alt={alt} className="h-full w-full object-cover" /> : <span className="px-3 text-center text-xs text-muted">No photo. The built-in illustration is shown.</span>}
      </div>
      <div className="space-y-2">
        <ImageUpload folder={folder} onUploaded={([u]) => onChange(u)} label={value ? 'Replace image' : 'Upload image'} />
        {value && <button type="button" onClick={() => onChange('')} className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-danger"><Icon as={Trash2} size={16} />Remove image</button>}
      </div>
    </div>
  );
}

export const fmtDate = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
