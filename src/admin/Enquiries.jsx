import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Inbox, Mail, MessageCircle, Phone, RefreshCw, Search } from 'lucide-react';
import { Field, Icon } from '../components/ui.jsx';
import { ENQUIRY_STATUSES } from '../services/enquiries.js';
import { deleteEnquiry, updateEnquiry } from './api.js';
import { Card, ConfirmDelete, EmptyState, ErrorNote, PageHeader, SkeletonRows, StatusChip, btn, fmtDate, isWhatsApp, requestSummary, useAdminData, useFlash, waReplyUrl } from './kit.jsx';

const statusLabel = Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s.id, s.label]));
const statusTone = { new: 'accent', in_progress: 'good', done: 'neutral', spam: 'neutral' };
const helpContact = { new: 'Not looked at yet', in_progress: 'You are working on it', done: 'Finished', spam: 'Junk or not a real enquiry' };
const helpWhatsApp = { new: 'Waiting for your reply', in_progress: 'You are preparing the prices', done: 'You have sent the prices', spam: 'Junk or not a real request' };
const topicLabel = { quote: 'Quotation', 'glass-blowing': 'Glass blowing', 'quick-fit': 'Quick Fit' };
const KINDS = [
  { id: 'all', label: 'Everything', test: () => true },
  { id: 'whatsapp', label: 'WhatsApp quotations', test: isWhatsApp },
  { id: 'contact', label: 'Contact form', test: (r) => !isWhatsApp(r) },
];

/** A round marker: the customer's initial, or the WhatsApp symbol for a quotation sent on WhatsApp. */
const Avatar = ({ request, big }) => (
  <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-semibold ${isWhatsApp(request) ? 'bg-accent text-deep' : 'bg-mint text-brand'} ${big ? 'h-14 w-14 text-xl' : 'h-10 w-10'}`}>
    {isWhatsApp(request) ? <Icon as={MessageCircle} size={big ? 26 : 20} /> : request.name.trim().charAt(0).toUpperCase() || '?'}
  </span>
);

function Detail({ enquiry, onChange, onDelete, onBack }) {
  const [notes, setNotes] = useState(enquiry.admin_notes || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [flash, flashNode] = useFlash();
  useEffect(() => setNotes(enquiry.admin_notes || ''), [enquiry.id, enquiry.admin_notes]);

  const save = async (patch, msg) => {
    setSaving(true); setError(null);
    try { await updateEnquiry(enquiry.id, patch); await onChange(); flash(msg); }
    catch (e) { setError(e); }
    finally { setSaving(false); }
  };
  const items = Array.isArray(enquiry.quote_items) ? enquiry.quote_items : [];
  const whatsapp = isWhatsApp(enquiry);
  const help = whatsapp ? helpWhatsApp : helpContact;
  const wa = waReplyUrl(enquiry.phone, enquiry.name);
  const replySubject = encodeURIComponent('Re: your enquiry to Farooq Scientific Traders');

  const products = items.length > 0 && (
    <>
      <h3 className="mt-7 text-lg">Products they asked about ({items.length})</h3>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[22rem] text-sm">
          <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3 font-medium">Product</th><th className="py-2 pr-3 font-medium">Size</th><th className="py-2 text-right font-medium">How many</th></tr></thead>
          <tbody>
            {items.map((i, n) => (
              <tr key={`${i.id}-${n}`} className="border-b border-line">
                <td className="py-2.5 pr-3">{i.name}{i.code && <span className="text-muted"> [{i.code}]</span>}</td>
                <td className="py-2.5 pr-3">{i.size || <span className="text-muted">not chosen</span>}</td>
                <td className="py-2.5 text-right tabular-nums">{i.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  return (
    <Card className="p-5 sm:p-7">
      <button type="button" onClick={onBack} className="mb-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-brand xl:hidden"><Icon as={ArrowLeft} size={18} />All requests</button>
      <div className="flex items-start gap-4">
        <Avatar request={enquiry} big />
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl">{enquiry.name}</h2>
          {enquiry.organisation && <p className="text-muted">{enquiry.organisation}</p>}
          <p className="mt-1 text-sm text-muted">{fmtDate(enquiry.created_at)}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <StatusChip tone={statusTone[enquiry.status]}>{statusLabel[enquiry.status]}</StatusChip>
          {whatsapp
            ? <StatusChip tone="good" icon={MessageCircle}>WhatsApp quotation</StatusChip>
            : enquiry.topic && <StatusChip tone="neutral">{topicLabel[enquiry.topic] || enquiry.topic}</StatusChip>}
        </div>
      </div>

      {whatsapp ? (
        <p className="mt-6 rounded-lg bg-mint px-4 py-3 text-sm text-brand">
          This customer sent their list to your WhatsApp. Reply there with the prices, then mark this request <b className="font-semibold">Done</b> below so you know it is dealt with.
        </p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={btn('primary')}><Icon as={MessageCircle} size={18} />Reply on WhatsApp</a>}
            {enquiry.email && <a href={`mailto:${encodeURIComponent(enquiry.email).replace('%40', '@')}?subject=${replySubject}`} className={btn(wa ? 'secondary' : 'dark')}><Icon as={Mail} size={18} />Reply by email</a>}
            {enquiry.phone && <a href={`tel:${enquiry.phone.replace(/[^\d+]/g, '')}`} className={btn('secondary')}><Icon as={Phone} size={18} />Call {enquiry.phone}</a>}
          </div>
          <p className="mt-2 break-all text-sm text-muted">{[enquiry.email, enquiry.phone].filter(Boolean).join(' · ')}</p>
        </>
      )}

      {whatsapp && products}
      <h3 className="mt-7 text-lg">{whatsapp ? 'The message they sent' : 'Their message'}</h3>
      <p className="mt-2 whitespace-pre-line rounded-lg bg-canvas p-4">{enquiry.message}</p>
      {!whatsapp && products}

      <div className="mt-7 grid gap-5 border-t border-line pt-6">
        <div>
          <p className="mb-1.5 text-sm font-medium">{whatsapp ? 'Have you sent the prices?' : 'Where is this message at?'}</p>
          <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
            {ENQUIRY_STATUSES.map((s) => (
              <button key={s.id} type="button" aria-pressed={enquiry.status === s.id} disabled={saving} title={help[s.id]}
                onClick={() => enquiry.status !== s.id && save({ status: s.id }, `Marked as ${s.label.toLowerCase()}`)}
                className={`min-h-[44px] rounded-full border px-5 text-sm font-medium transition-colors ${enquiry.status === s.id ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand'}`}>{s.label}</button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">{help[enquiry.status]}. “Done” moves it out of your Open list.</p>
        </div>
        <Field as="textarea" rows={3} id="enq-notes" label="Private notes" optional hint="Only you can see these. Customers never do." value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" disabled={saving || notes === (enquiry.admin_notes || '')} onClick={() => save({ admin_notes: notes }, 'Notes saved')} className={btn('secondary')}>Save notes</button>
          <ConfirmDelete label="Delete this request" onConfirm={async () => { await deleteEnquiry(enquiry.id); await onDelete(); }} />
        </div>
        <ErrorNote error={error} />
      </div>
      {flashNode}
    </Card>
  );
}

export default function Enquiries() {
  const { loaded, error, enquiries: rows, reload } = useAdminData();
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(params.get('filter') === 'new' ? 'new' : 'open');
  const [kind, setKind] = useState(KINDS.some((k) => k.id === params.get('kind')) ? params.get('kind') : 'all');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(params.get('id'));

  const ofKind = useMemo(() => rows.filter(KINDS.find((k) => k.id === kind).test), [rows, kind]);
  const counts = useMemo(() => ofKind.reduce((a, r) => ({ ...a, [r.status]: (a[r.status] || 0) + 1 }), {}), [ofKind]);
  const visible = useMemo(() => {
    const t = q.trim().toLowerCase();
    return ofKind.filter((r) => (filter === 'all' || (filter === 'open' ? ['new', 'in_progress'].includes(r.status) : r.status === filter))
      && (!t || [r.name, r.organisation, r.email, r.phone, r.message].join(' ').toLowerCase().includes(t)));
  }, [ofKind, filter, q]);
  const current = rows.find((r) => r.id === selected);
  const tabs = [{ id: 'open', label: 'Open', n: (counts.new || 0) + (counts.in_progress || 0) }, ...ENQUIRY_STATUSES.map((s) => ({ ...s, n: counts[s.id] || 0 })), { id: 'all', label: 'All', n: ofKind.length }];

  return (
    <>
      <PageHeader title="Requests" lede="Quotation requests sent on WhatsApp and messages from your contact form. Mark each one as you deal with it.">
        <button type="button" onClick={reload} className={btn('secondary')}><Icon as={RefreshCw} size={18} />Check for new requests</button>
      </PageHeader>
      <ErrorNote error={error} onRetry={reload} />
      {!loaded && <Card><SkeletonRows count={5} /></Card>}
      {loaded && !error && rows.length === 0 && (
        <Card><EmptyState icon={Inbox} title="No requests yet">When a customer asks for a quotation on WhatsApp, or sends a message from your contact form, it appears here so you can track it.</EmptyState></Card>
      )}
      {loaded && rows.length > 0 && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,26rem)_1fr]">
          <div className={`min-w-0 ${current ? 'hidden xl:block' : ''}`}>
            <div className="relative">
              <label htmlFor="enq-q" className="sr-only">Search requests</label>
              <Icon as={Search} size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input id="enq-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, product or message…" className="min-h-[48px] w-full rounded border border-edge bg-white pl-10 pr-3 text-sm hover:border-brand" />
            </div>
            <div role="group" aria-label="Kind of request" className="mt-3 flex flex-wrap gap-1.5">
              {KINDS.map((k) => (
                <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}
                  className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-3.5 text-sm font-medium transition-colors ${kind === k.id ? 'border-brand bg-mint text-brand' : 'border-line bg-white text-ink hover:border-brand'}`}>
                  {k.label} <span className="tabular-nums opacity-70">{rows.filter(k.test).length}</span>
                </button>
              ))}
            </div>
            <div role="group" aria-label="Show requests" className="mt-2 flex flex-wrap gap-1.5">
              {tabs.map((t) => (
                <button key={t.id} type="button" aria-pressed={filter === t.id} onClick={() => setFilter(t.id)}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors ${filter === t.id ? 'bg-brand text-white' : 'bg-white text-ink hover:bg-mint'}`}>
                  {t.label} <span className="tabular-nums opacity-70">{t.n}</span>
                </button>
              ))}
            </div>
            <Card className="mt-3 overflow-hidden">
              {visible.length === 0
                ? <p className="p-6 text-sm text-muted">No requests match this filter.</p>
                : (
                  <ul className="divide-y divide-line">
                    {visible.map((r) => (
                      <li key={r.id}>
                        <button type="button" onClick={() => setSelected(r.id)} aria-current={selected === r.id || undefined}
                          className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-mint/40 ${selected === r.id ? 'bg-mint/60' : ''}`}>
                          <Avatar request={r} />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-2">
                              <span className={`min-w-0 truncate ${r.status === 'new' ? 'font-semibold' : ''}`}>{r.name}</span>
                              <StatusChip tone={statusTone[r.status]}>{statusLabel[r.status]}</StatusChip>
                            </span>
                            <span className="mt-0.5 line-clamp-1 block text-sm text-muted">{requestSummary(r)}</span>
                            <span className="mt-1 block text-xs text-muted">{fmtDate(r.created_at)}{isWhatsApp(r) && ' · WhatsApp'}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
            </Card>
          </div>
          <div className={`min-w-0 ${current ? '' : 'hidden xl:block'}`}>
            {current
              ? <Detail key={current.id} enquiry={current} onBack={() => setSelected(null)} onChange={reload} onDelete={async () => { setSelected(null); await reload(); }} />
              : <Card className="grid min-h-[18rem] place-items-center p-6 text-center text-muted"><span><Icon as={Inbox} size={30} className="mx-auto mb-2 text-brand" />Select a request on the left to read it.</span></Card>}
          </div>
        </div>
      )}
    </>
  );
}
