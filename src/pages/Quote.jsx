import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Trash2 } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { buildQuoteMessage, openQuoteOnWhatsApp, whatsappReady } from '../lib/quote.js';
import { logQuoteRequest } from '../services/enquiries.js';
import { backendReady } from '../lib/supabase.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { useCatalog } from '../services/products.js';
import { Arrow, Button, Field, Icon, PageHeader, ProductImage, QtyStepper, buttonClass } from '../components/ui.jsx';
import { ProductArt } from '../components/GlassArt.jsx';

export default function Quote() {
  usePageMeta(`Quote Cart | ${siteConfig.name}`, 'Review the products you want priced and request a quotation on WhatsApp.');
  const { items, update, remove, clear } = useQuote();
  const { products } = useCatalog();
  const getProduct = (id) => products.find((p) => p.id === id);
  const [form, setForm] = useState({ name: '', organisation: '', note: '' });
  const [sentMessage, setSentMessage] = useState(''); // the request that was sent; the cart is emptied right after
  const waReady = whatsappReady();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const message = buildQuoteMessage({ items, ...form });

  const send = (e) => {
    e.preventDefault();
    if (!openQuoteOnWhatsApp(message)) return;
    logQuoteRequest({ items, name: form.name, organisation: form.organisation, message }); // after WhatsApp has opened
    setSentMessage(message);
    clear();
  };

  if (items.length === 0 && !sentMessage) {
    return (
      <PageHeader title="Your Quote Cart is empty" lede="Add the products you need with sizes and quantities, then request a quotation on WhatsApp in one message."
        aside={<div className="hidden h-56 lg:block"><ProductArt product={{ id: 'test-tubes' }} tone="dark" className="h-full w-full" /></div>}>
        <div className="flex flex-wrap gap-3">
          <Link to="/products" className={buttonClass('primary')}>Browse products<Arrow /></Link>
        </div>
      </PageHeader>
    );
  }

  if (sentMessage) {
    return (
      <>
        <PageHeader title="Your request is ready" lede="WhatsApp has opened with your products and quantities written in. Press send there, and we will reply with prices and availability." />
        <div className="wrap py-12 md:py-16">
          <div role="status" className="max-w-2xl space-y-4 bg-mint p-7">
            <p className="flex items-center gap-2 font-display text-2xl text-brand"><Icon as={CheckCircle2} />Sent to WhatsApp</p>
            <p>Your Quote Cart has been cleared. If WhatsApp did not open, allow pop-ups for this site and open it again.</p>
            <pre className="whitespace-pre-wrap rounded border border-brand/15 bg-white p-4 font-sans text-sm text-ink">{sentMessage}</pre>
            <div className="flex flex-wrap gap-2">
              <Button variant="dark" onClick={() => openQuoteOnWhatsApp(sentMessage)}><Icon as={MessageCircle} />Open WhatsApp again</Button>
              <Link to="/products" className={buttonClass('secondary')}>Browse more products<Arrow /></Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Review your Quote Cart"
        lede={`${items.length} ${items.length === 1 ? 'product' : 'products'}. Check sizes and quantities, then request prices and availability on WhatsApp.`} />
      <div className="wrap grid gap-12 py-12 md:py-16 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <ul className="divide-y divide-line border-y border-line" aria-label="Products in your Quote Cart">
          {items.map((i) => (
            <li key={i.id} className="group flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:gap-6">
              <Link to={`/products/${i.id}`} tabIndex={-1} aria-hidden="true" className="block w-24 shrink-0"><ProductImage product={{ id: i.id, name: i.name, image: getProduct(i.id)?.image }} ratio="aspect-square" /></Link>
              <div className="min-w-0 flex-1">
                <Link to={`/products/${i.id}`} className="font-display text-xl text-brand underline-offset-4 hover:underline">{i.name}</Link>
                {i.code && <p className="mt-0.5 text-sm text-muted">Code {i.code}</p>}
                {i.sizes.length > 0 && (
                  <div className="mt-2">
                    <label htmlFor={`size-${i.id}`} className="sr-only">Size for {i.name}</label>
                    <select id={`size-${i.id}`} value={i.size} onChange={(e) => update(i.id, { size: e.target.value })} className="min-h-[44px] w-full max-w-[14rem] rounded border border-edge bg-white px-3 text-sm transition-colors hover:border-brand">
                      <option value="">Size to be confirmed</option>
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
            <Button variant="ghost" className="!px-0 sm:!px-6" onClick={clear}>Clear Quote Cart</Button>
          </li>
        </ul>

        <form onSubmit={send} className="space-y-5 self-start bg-mint p-7 lg:sticky lg:top-28">
          <div>
            <h2 className="text-2xl">Request a quotation</h2>
            <p className="mt-2 text-sm text-ink/80">{waReady
              ? 'WhatsApp opens with your products and quantities already written, asking for prices and availability. You only need to review and send.' + (backendReady ? ' The shop keeps a copy of your request so it can follow up.' : '')
              : 'Your products and quantities are sent with the enquiry, asking for prices and availability.'}</p>
          </div>
          <Field id="q-name" label="Your name" optional autoComplete="name" value={form.name} onChange={set('name')} />
          <Field id="q-org" label="Organisation" optional autoComplete="organization" value={form.organisation} onChange={set('organisation')} />
          <Field as="textarea" rows={2} id="q-note" label="Note" optional value={form.note} onChange={set('note')} />
          {waReady
            ? <button type="submit" className={buttonClass('dark', 'w-full')}><Icon as={MessageCircle} />Request Quotation via WhatsApp</button>
            : <Link to="/contact?topic=quote" className={buttonClass('dark', 'w-full')}>Send this list as an enquiry<Arrow /></Link>}
          <details className="text-sm">
            <summary className="inline-flex min-h-[44px] cursor-pointer items-center font-medium text-brand underline underline-offset-4">Preview the message</summary>
            <pre className="mt-2 whitespace-pre-wrap rounded border border-brand/15 bg-white p-4 font-sans text-sm text-ink">{message}</pre>
          </details>
        </form>
      </div>
    </>
  );
}
