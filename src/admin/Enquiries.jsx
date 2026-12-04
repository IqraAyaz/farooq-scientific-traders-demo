import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Mail, Phone, RefreshCw, Search } from 'lucide-react';
import { Field, Icon, buttonClass } from '../components/ui.jsx';
import { ENQUIRY_STATUSES } from '../services/enquiries.js';
import { deleteEnquiry, listEnquiries, updateEnquiry } from './api.js';
import { Card, ConfirmDelete, ErrorNote, Loading, PageTitle, fmtDate, useFlash } from './kit.jsx';

const statusLabel = Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s.id, s.label]));
const statusTone = { new: 'bg-accent text-deep', in_progress: 'bg-mint text-brand', done: 'bg-paper text-muted', spam: 'bg-danger/10 text-danger' };
const topicLabel = { quote: 'Quotation', 'glass-blowing': 'Glass blowing' };

function Badge({ status }) {
  return <span className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusTone[status]}`}>{statusLabel[status]}</span>;
}

function Detail({ enquiry, onChange, onDelete, onBack }) {
  const [notes, setNotes] = useState(enquiry.admin_notes || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [flash, flashNode] = useFlash();
  useEffect(() => setNotes(enquiry.admin_notes || ''), [enquiry.id, enquiry.admin_notes]);

  const save = async (patch, msg) => {
    setSaving(true); setError(null);
    try { onChange(await updateEnquiry(enquiry.id, patch)); flash(msg); }
    catch (e) { setError(e); }
    finally { setSaving(false); }
  };
  const items = Array.isArray(enquiry.quote_items) ? enquiry.quote_items : [];
  const replySubject = encodeURIComponent(`Re: your enquiry to Farooq Scientific Traders`);

  return (
    <Card className="p-5 sm:p-7">
      <button type="button" onClick={onBack} className="mb-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-brand xl:hidden"><Icon as={ArrowLeft} size={18} />All enquiries</button>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl">{enquiry.name}</h2>
          {enquiry.organisation && <p className="text-muted">{enquiry.organisation}</p>}
          <p className="mt-1 text-sm text-muted">{fmtDate(enquiry.created_at)}{enquiry.topic && ` · ${topicLabel[enquiry.topic] || enquiry.topic}`}</p>
        </div>
        <Badge status={enquiry.status} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <a href={`mailto:${enquiry.email}?subject=${replySubject}`} className={buttonClass('dark', '!min-h-[44px] !px-4')}><Icon as={Mail} size={18} />Reply by email</a>
        {enquiry.phone && <a href={`tel:${enquiry.phone.replace(/[^\d+]/g, '')}`} className={buttonClass('secondary', '!min-h-[44px] !px-4')}><Icon as={Phone} size={18} />Call {enquiry.phone}</a>}
      </div>
      <p className="mt-2 break-all text-sm text-muted">{enquiry.email}</p>

      <h3 className="mt-7 text-lg">Message</h3>
      <p className="mt-2 whitespace-pre-line rounded bg-canvas p-4 text-sm">{enquiry.message}</p>

      {items.length > 0 && (
        <>
          <h3 className="mt-7 text-lg">Quote Cart ({items.length})</h3>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[22rem] text-sm">
              <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3 font-medium">Product</th><th className="py-2 pr-3 font-medium">Size</th><th className="py-2 text-right font-medium">Qty</th></tr></thead>
              <tbody>
                {items.map((i, n) => (
                  <tr key={`${i.id}-${n}`} className="border-b border-line">
                    <td className="py-2 pr-3">{i.name}{i.code && <span className="text-muted"> [{i.code}]</span>}</td>
                    <td className="py-2 pr-3">{i.size || <span className="text-muted">to confirm</span>}</td>
                    <td className="py-2 text-right tabular-nums">{i.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="mt-7 grid gap-5 border-t border-line pt-6">
        <div>
          <p className="mb-1.5 text-sm font-medium">Status</p>
          <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
            {ENQUIRY_STATUSES.map((s) => (
              <button key={s.id} type="button" aria-pressed={enquiry.status === s.id} disabled={saving}
                onClick={() => enquiry.status !== s.id && save({ status: s.id }, `Marked as ${s.label.toLowerCase()}`)}
                className={`min-h-[40px] rounded-full border px-4 text-sm font-medium transition-colors ${enquiry.status === s.id ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand'}`}>{s.label}</button>
            ))}
          </div>
        </div>
        <Field as="textarea" rows={3} id="enq-notes" label="Internal notes" optional hint="Only visible in the admin panel." value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" disabled={saving || notes === (enquiry.admin_notes || '')} onClick={() => save({ admin_notes: notes }, 'Notes saved')} className={buttonClass('secondary', '!min-h-[44px]')}>Save notes</button>
          <ConfirmDelete label="Delete enquiry" onConfirm={async () => { await deleteEnquiry(enquiry.id); onDelete(enquiry.id); }} />
        </div>
        <ErrorNote error={error} />
      </div>
      {flashNode}
    </Card>
  );
}

export default function Enquiries() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('open');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);

  const load = () => { setError(null); listEnquiries().then(setRows).catch(setError); };
  useEffect(load, []);

  const counts = useMemo(() => (rows || []).reduce((a, r) => ({ ...a, [r.status]: (a[r.status] || 0) + 1 }), {}), [rows]);
  const visible = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (rows || []).filter((r) => (filter === 'all' || (filter === 'open' ? ['new', 'in_progress'].includes(r.status) : r.status === filter))
      && (!t || [r.name, r.organisation, r.email, r.phone, r.message].join(' ').toLowerCase().includes(t)));
  }, [rows, filter, q]);
  const current = rows?.find((r) => r.id === selected);
  const tabs = [{ id: 'open', label: 'Open', n: (counts.new || 0) + (counts.in_progress || 0) }, ...ENQUIRY_STATUSES.map((s) => ({ ...s, n: counts[s.id] || 0 })), { id: 'all', label: 'All', n: rows?.length || 0 }];

  return (
    <>
      <PageTitle title="Enquiries" lede="Messages sent through the website contact form.">
        <button type="button" onClick={load} className={buttonClass('secondary', '!min-h-[44px]')}><Icon as={RefreshCw} size={18} />Refresh</button>
      </PageTitle>
      <ErrorNote error={error} onRetry={load} />
      {!rows && !error && <Loading label="Loading enquiries…" />}
      {rows && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,26rem)_1fr]">
          <div className={`min-w-0 ${current ? 'hidden xl:block' : ''}`}>
            <div className="relative">
              <label htmlFor="enq-q" className="sr-only">Search enquiries</label>
              <Icon as={Search} size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input id="enq-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, message…" className="min-h-[44px] w-full rounded border border-edge bg-white pl-10 pr-3 text-sm hover:border-brand" />
            </div>
            <div role="group" aria-label="Filter by status" className="mt-3 flex flex-wrap gap-1.5">
              {tabs.map((t) => (
                <button key={t.id} type="button" aria-pressed={filter === t.id} onClick={() => setFilter(t.id)}
                  className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-full px-3 text-sm font-medium transition-colors ${filter === t.id ? 'bg-brand text-white' : 'bg-white text-ink hover:bg-mint'}`}>
                  {t.label} <span className="tabular-nums opacity-70">{t.n}</span>
                </button>
              ))}
            </div>
            <Card className="mt-3 overflow-hidden">
              {visible.length === 0
                ? <p className="p-6 text-sm text-muted">{rows.length === 0 ? 'No enquiries yet. Messages sent from the contact form will appear here.' : 'No enquiries match this filter.'}</p>
                : (
                  <ul className="divide-y divide-line">
                    {visible.map((r) => (
                      <li key={r.id}>
                        <button type="button" onClick={() => setSelected(r.id)} aria-current={selected === r.id || undefined}
                          className={`block w-full px-4 py-3.5 text-left transition-colors hover:bg-mint/40 ${selected === r.id ? 'bg-mint/60' : ''}`}>
                          <span className="flex items-start justify-between gap-3">
                            <span className={`min-w-0 truncate ${r.status === 'new' ? 'font-semibold' : ''}`}>{r.name}{r.organisation && <span className="font-normal text-muted"> · {r.organisation}</span>}</span>
                            <Badge status={r.status} />
                          </span>
                          <span className="mt-1 line-clamp-1 block text-sm text-muted">{r.message}</span>
                          <span className="mt-1 block text-xs text-muted">{fmtDate(r.created_at)}{Array.isArray(r.quote_items) && r.quote_items.length > 0 && ` · ${r.quote_items.length} in Quote Cart`}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
            </Card>
          </div>
          <div className={`min-w-0 ${current ? '' : 'hidden xl:block'}`}>
            {current
              ? <Detail enquiry={current} onBack={() => setSelected(null)}
                  onChange={(row) => setRows((rs) => rs.map((r) => (r.id === row.id ? row : r)))}
                  onDelete={(id) => { setRows((rs) => rs.filter((r) => r.id !== id)); setSelected(null); }} />
              : <Card className="grid min-h-[16rem] place-items-center p-6 text-center text-sm text-muted">Select an enquiry to read it.</Card>}
          </div>
        </div>
      )}
    </>
  );
}
