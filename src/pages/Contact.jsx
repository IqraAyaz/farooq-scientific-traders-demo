import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { isEmail, isPhone } from '../lib/quote.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useQuote } from '../context/QuoteContext.jsx';
import ContactList from '../components/ContactList.jsx';
import { Button, Field, Icon, PageHeader, Todo, buttonClass } from '../components/ui.jsx';

const topics = {
  quote: 'I would like a quote for: ',
  'glass-blowing': 'I would like to discuss a custom glass-blowing requirement: ',
};
const empty = { name: '', organisation: '', email: '', phone: '', message: '' };

function validate(v, prefix) {
  const e = {};
  if (!v.name.trim()) e.name = 'Enter your name.';
  if (!v.email.trim()) e.email = 'Enter your email address.';
  else if (!isEmail(v.email)) e.email = 'Enter a valid email address, like name@example.com.';
  if (v.phone.trim() && !isPhone(v.phone)) e.phone = 'Enter a valid phone number, or leave it blank.';
  if (v.message.trim().length < Math.max(10, prefix.length + 5)) e.message = 'Tell us what you need (at least 10 characters).';
  return e;
}

export default function Contact() {
  usePageMeta(`Contact | ${siteConfig.name}`, 'Send an enquiry to Farooq Scientific Traders in New Anarkali, Lahore.');
  const { items } = useQuote();
  const [params] = useSearchParams();
  const prefix = topics[params.get('topic')] || '';
  const [values, setValues] = useState({ ...empty, message: prefix });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState('');
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  useEffect(() => { setValues((v) => (Object.values(topics).includes(v.message) || !v.message.trim() ? { ...v, message: prefix } : v)); }, [prefix]);

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(values, prefix);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { document.getElementById(`c-${first}`)?.focus(); return; }
    if (!siteConfig.formspreeId) {
      setStatus('error');
      setErrorMsg('TODO: the form is not connected yet. Add the Formspree ID in src/config/siteConfig.js.');
      return;
    }
    setStatus('submitting');
    try {
      const res = await fetch(`https://formspree.io/f/${siteConfig.formspreeId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...values, quote_list: items.map((i) => `${i.name}${i.size ? ` (${i.size})` : ''} x ${i.qty}`).join('\n') }),
      });
      if (!res.ok) throw new Error('bad response');
      setValues(empty);
      setStatus('success');
    } catch {
      setErrorMsg('We could not send your enquiry. Check your connection and try again.');
      setStatus('error');
    }
  };

  const busy = status === 'submitting';
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(siteConfig.mapQuery)}&output=embed`;
  return (
    <>
      <PageHeader eyebrow="Contact" title="Ask about a product, quantity or price" emphasis="price" lede="Include the item name and size if you know them. For custom glass blowing, describe what your work needs." />
      <div className="wrap grid gap-14 py-14 md:py-20 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
        <div>
          {status === 'success' ? (
            <div role="status" className="max-w-xl space-y-4 bg-mint p-8">
              <p className="flex items-center gap-2 font-display text-2xl text-brand"><Icon as={CheckCircle2} />Enquiry sent</p>
              <p>Thank you. We have received your message and will reply using the details you gave.</p>
              <Button variant="dark" onClick={() => setStatus('idle')}>Send another enquiry</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate aria-busy={busy} className="max-w-xl space-y-5">
              <h2 className="text-3xl">Send an enquiry</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="c-name" label="Your name" required autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} disabled={busy} />
                <Field id="c-organisation" label="Organisation" optional autoComplete="organization" value={values.organisation} onChange={set('organisation')} disabled={busy} />
                <Field id="c-email" type="email" label="Email" required autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} disabled={busy} />
                <Field id="c-phone" type="tel" label="Phone" optional autoComplete="tel" value={values.phone} onChange={set('phone')} error={errors.phone} disabled={busy} />
              </div>
              <Field as="textarea" rows={6} id="c-message" label="Your enquiry" required value={values.message} onChange={set('message')} error={errors.message} disabled={busy} />
              {items.length > 0 && <p className="text-sm text-muted">Your quote list ({items.length} {items.length === 1 ? 'item' : 'items'}) will be included with this enquiry.</p>}
              {status === 'error' && <p role="alert" className="flex items-start gap-2 text-danger"><Icon as={AlertCircle} className="mt-0.5 shrink-0" />{errorMsg}</p>}
              <button type="submit" disabled={busy} className={buttonClass('dark', 'w-full sm:w-auto')}>
                {busy ? <><Icon as={Loader2} className="animate-spin" />Sending…</> : <><Icon as={Send} />Send enquiry</>}
              </button>
            </form>
          )}
        </div>

        <aside className="on-dark self-start bg-deep p-7 text-white sm:p-9" aria-label="Contact details and map">
          <h2 className="text-2xl text-white">Visit and contact</h2>
          <div className="mt-6"><ContactList dark /></div>
          <iframe title="Map of the New Anarkali area, Lahore (approximate)" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={mapSrc} className="mt-8 h-72 w-full border border-mint/25" />
          <p className="mt-3 text-sm text-mint">Approximate area only. <Todo>exact shop location once the address is confirmed</Todo></p>
        </aside>
      </div>
    </>
  );
}
