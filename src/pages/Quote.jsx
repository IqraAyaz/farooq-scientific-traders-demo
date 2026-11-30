import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Trash2 } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { buildQuoteMessage, isPhone, waNumber, whatsappUrl } from '../lib/quote.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { Arrow, Button, Field, Icon, PageHeader, ProductImage, QtyStepper, Todo, buttonClass } from '../components/ui.jsx';
import { ProductArt } from '../components/GlassArt.jsx';

export default function Quote() {
  usePageMeta(`Quote list | ${siteConfig.name}`, 'Review the items you want priced and send your quote request on WhatsApp.');
  const { items, update, remove, clear } = useQuote();
  const [form, setForm] = useState({ name: '', organisation: '', phone: '', note: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const waReady = Boolean(waNumber(siteConfig.whatsappNumber));
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const totalUnits = items.reduce((n, i) => n + i.qty, 0);

  const send = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Enter your name.';
    if (!isPhone(form.phone)) errs.phone = 'Enter a phone number we can reach you on.';
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { document.getElementById(first === 'name' ? 'q-name' : 'q-phone')?.focus(); return; }
    window.open(whatsappUrl(siteConfig.whatsappNumber, buildQuoteMessage({ items, ...form })), '_blank', 'noopener,noreferrer');
    setSent(true);
  };

  if (items.length === 0) {
    return (
      <PageHeader eyebrow="Quote list" title="Your quote list is empty" emphasis="empty" lede="Add the products you want priced, then send the list in one message."
        aside={<div className="hidden h-56 lg:block"><ProductArt product={{ id: 'test-tubes' }} tone="dark" className="h-full w-full" /></div>}>
        <div className="flex flex-wrap gap-3">
          <Link to="/products" className={buttonClass('primary')}>Browse products<Arrow /></Link>
          <Link to="/contact" className={buttonClass('light')}>Send an enquiry instead</Link>
        </div>
      </PageHeader>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Quote list" title="Review your quote list" emphasis="quote list" lede={`${items.length} ${items.length === 1 ? 'product' : 'products'}, ${totalUnits} ${totalUnits === 1 ? 'unit' : 'units'} in total. Check sizes and quantities, then send.`} />
      <div className="wrap grid gap-12 py-12 md:py-16 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <ul className="divide-y divide-line border-y border-line" aria-label="Items in your quote list">
          {items.map((i) => (
            <li key={i.id} className="group flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:gap-6">
              <Link to={`/products/${i.id}`} tabIndex={-1} aria-hidden="true" className="block w-24 shrink-0"><ProductImage product={{ id: i.id, name: i.name }} ratio="aspect-square" /></Link>
              <div className="min-w-0 flex-1">
                <Link to={`/products/${i.id}`} className="font-display text-xl text-brand underline-offset-4 hover:underline">{i.name}</Link>
                {i.sizes.length > 0 && (
                  <div className="mt-2">
                    <label htmlFor={`size-${i.id}`} className="sr-only">Size for {i.name}</label>
                    <select id={`size-${i.id}`} value={i.size} onChange={(e) => update(i.id, { size: e.target.value })} className="min-h-[44px] w-full max-w-[14rem] rounded border border-edge bg-white px-3 text-sm transition-colors hover:border-brand">
                      <option value="">Size not selected</option>
                      {i.sizes.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <QtyStepper value={i.qty} onChange={(n) => update(i.id, { qty: n })} label={`Quantity for ${i.name}`} />
                <Button variant="ghost" className="!px-3" aria-label={`Remove ${i.name}`} onClick={() => remove(i.id)}><Icon as={Trash2} /></Button>
              </div>
            </li>
          ))}
          <li className="flex flex-wrap items-center justify-between gap-3 py-4">
            <Link to="/products" className="group inline-flex min-h-[44px] items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline">Add more products<Arrow size={16} /></Link>
            <Button variant="ghost" onClick={clear}>Clear list</Button>
          </li>
        </ul>

        {sent ? (
          <div role="status" className="space-y-4 self-start bg-mint p-7 lg:sticky lg:top-28">
            <p className="flex items-center gap-2 font-display text-2xl text-brand"><Icon as={CheckCircle2} />Request ready</p>
            <p>WhatsApp should have opened with your list. If nothing opened, allow pop-ups for this site and try again.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="dark" onClick={() => setSent(false)}>Send again</Button>
              <Button onClick={() => { clear(); setSent(false); }}>Clear list</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={send} noValidate className="space-y-5 self-start bg-mint p-7 lg:sticky lg:top-28">
            <h2 className="text-2xl">Send your request</h2>
            <Field id="q-name" label="Your name" required autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
            <Field id="q-org" label="Organisation" optional autoComplete="organization" value={form.organisation} onChange={set('organisation')} />
            <Field id="q-phone" type="tel" label="Phone number" required autoComplete="tel" value={form.phone} onChange={set('phone')} error={errors.phone} />
            <Field as="textarea" rows={3} id="q-note" label="Note" optional value={form.note} onChange={set('note')} />
            <button type="submit" disabled={!waReady} className={buttonClass('dark', 'w-full')}><Icon as={MessageCircle} />Send on WhatsApp</button>
            {!waReady && <p className="text-sm"><Todo>WhatsApp number in siteConfig.js</Todo> Use the contact form until it is set.</p>}
            <Link to="/contact" className="inline-flex min-h-[44px] items-center text-sm font-medium text-brand underline underline-offset-4">Send by contact form instead</Link>
          </form>
        )}
      </div>
    </>
  );
}
