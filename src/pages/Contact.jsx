import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { isEmail, isPhone } from '../lib/quote.js';
import { backendReady } from '../lib/supabase.js';
import { enquiryMailto, submitEnquiry } from '../services/enquiries.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useQuote } from '../context/QuoteContext.jsx';
import ContactList from '../components/ContactList.jsx';
import { Button, Field, Icon, PageHeader, buttonClass } from '../components/ui.jsx';
import { photos } from '../data/imagery.js';

const topics = {
  quote: 'I would like a quotation for: ',
  'glass-blowing': 'I would like to discuss a custom glass-blowing requirement: ',
  'quick-fit': 'I would like a quotation for Quick Fit glassware: ',
};
const empty = { name: '', organisation: '', email: '', phone: '', message: '' };

function validate(v, prefix) {
  const e = {};
  if (!v.name.trim()) e.name = 'Enter your name.';
  if (!v.email.trim()) e.email = 'Enter your email address.';
  else if (!isEmail(v.email)) e.email = 'Enter a valid email address, like name@example.com.';
  if (v.phone.trim() && !isPhone(v.phone)) e.phone = 'Enter a valid phone number, or leave it blank.';
  // Count only what the visitor wrote, not the pre-filled opening line from a quote or glass-blowing link.
  const own = prefix && v.message.startsWith(prefix) ? v.message.slice(prefix.length) : v.message;
  if (own.trim().length < 10) e.message = 'Tell us what you need (at least 10 characters).';
  return e;
}

export default function Contact() {
  usePageMeta(`Contact | ${siteConfig.name}`, 'Send an enquiry to Farooq Scientific Traders in New Anarkali, Lahore.');
  const { items } = useQuote();
  const [params] = useSearchParams();
  const prefix = topics[params.get('topic')] || '';
  const [values, setValues] = useState({ ...empty, message: prefix });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | mailto | error
  const [errorMsg, setErrorMsg] = useState('');
  const [trap, setTrap] = useState('');
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  useEffect(() => { setValues((v) => (Object.values(topics).includes(v.message) || !v.message.trim() ? { ...v, message: prefix } : v)); }, [prefix]);

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(values, prefix);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { document.getElementById(`c-${first}`)?.focus(); return; }
    if (trap) { setStatus('success'); return; } // honeypot filled: a bot, pretend success
    const payload = { ...values, topic: params.get('topic') || null, items };
    if (!backendReady) {
      // No database connected yet: hand the enquiry to the visitor's email app, addressed to the business.
      window.location.href = enquiryMailto(payload);
      setStatus('mailto');
      return;
    }
    setStatus('submitting');
    try {
      await submitEnquiry(payload);
      setValues({ ...empty, message: prefix });
      setStatus('success');
    } catch {
      setErrorMsg('We could not send your enquiry. Check your connection and try again, or email us directly.');
      setStatus('error');
    }
  };

  const busy = status === 'submitting';
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(siteConfig.mapQuery)}&output=embed`;
  return (
    <>
      <PageHeader image={photos.productsBanner} title="Ask about a product, quantity or price" lede="Include the item name and size if you know them. For custom glass blowing, describe what your work needs." />
      <div className="wrap grid grid-cols-1 gap-14 py-14 md:py-20 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
        <div className="min-w-0">
          {status === 'success' || status === 'mailto' ? (
            <div role="status" className="max-w-xl space-y-4 rounded-lg bg-mint p-8">
              <p className="flex items-center gap-2 font-display text-2xl text-brand"><Icon as={CheckCircle2} />{status === 'success' ? 'Enquiry sent' : 'Email ready to send'}</p>
              {status === 'success'
                ? <p>Thank you. We have received your message and will reply using the details you gave.</p>
                : <p>Your email app should have opened with the enquiry written out. Press send there. If nothing opened, email us at <a href={`mailto:${siteConfig.email}`} className="break-all font-medium text-brand underline underline-offset-2">{siteConfig.email}</a>.</p>}
              <Button variant="dark" onClick={() => setStatus('idle')}>Send another enquiry</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate aria-busy={busy} className="max-w-xl space-y-5">
              <h2 className="text-2xl sm:text-3xl">Send an enquiry</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="c-name" label="Your name" required autoComplete="name" maxLength={120} value={values.name} onChange={set('name')} error={errors.name} disabled={busy} />
                <Field id="c-organisation" label="Organisation" optional autoComplete="organization" maxLength={160} value={values.organisation} onChange={set('organisation')} disabled={busy} />
                <Field id="c-email" type="email" label="Email" required autoComplete="email" maxLength={200} value={values.email} onChange={set('email')} error={errors.email} disabled={busy} />
                <Field id="c-phone" type="tel" label="Phone" optional autoComplete="tel" maxLength={30} value={values.phone} onChange={set('phone')} error={errors.phone} disabled={busy} />
              </div>
              <Field as="textarea" rows={6} id="c-message" label="Your enquiry" required maxLength={5000} value={values.message} onChange={set('message')} error={errors.message} disabled={busy} />
              {/* Honeypot: hidden from people, filled in by some bots. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="c-website">Website</label>
                <input id="c-website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
              </div>
              {items.length > 0 && <p className="text-sm text-muted">Your Quote Cart ({items.length} {items.length === 1 ? 'item' : 'items'}) will be included with this enquiry.</p>}
              {status === 'error' && (
                <div role="alert" className="flex items-start gap-2 text-danger">
                  <Icon as={AlertCircle} className="mt-0.5 shrink-0" />
                  <p>{errorMsg} <a href={enquiryMailto({ ...values, items })} className="font-medium underline underline-offset-2">Email the enquiry instead</a></p>
                </div>
              )}
              <button type="submit" disabled={busy} className={buttonClass('dark', 'w-full sm:w-auto')}>
                {busy ? <><Icon as={Loader2} className="animate-spin" />Sending…</> : <><Icon as={Send} />Send enquiry</>}
              </button>
            </form>
          )}
        </div>

        <aside className="on-dark min-w-0 self-start bg-deep p-7 text-white sm:p-9" aria-label="Contact details and map">
          <h2 className="text-2xl text-white">Visit and contact</h2>
          <div className="mt-6"><ContactList dark /></div>
          <iframe title="Map showing Abkari Road, New Anarkali, Lahore" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={mapSrc} className="mt-8 h-72 w-full border border-mint/25" />
          <p className="mt-3 text-sm text-mint">The map pin is approximate. We are in the basement of Afzal Center, Office B-5.</p>
        </aside>
      </div>
    </>
  );
}
