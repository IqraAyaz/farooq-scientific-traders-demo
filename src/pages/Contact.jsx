import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, ArrowUpRight, Loader2, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { isEmail, isPhone, waNumber, whatsappReady } from '../lib/quote.js';
import { backendReady } from '../lib/supabase.js';
import { enquiryMailto, submitEnquiry } from '../services/enquiries.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useQuote } from '../context/QuoteContext.jsx';
import ContactList from '../components/ContactList.jsx';
import AddressLabel from '../components/AddressLabel.jsx';
import { Button, CARD_TITLE, Field, HERO_H1, HERO_LEDE, Icon, SECTION_H2, SECTION_PAD, buttonClass } from '../components/ui.jsx';
import { SplitText, ease } from '../components/motion.jsx';
import { photos } from '../data/imagery.js';

const topics = {
  quote: 'I would like a quotation for: ',
  'glass-blowing': 'I would like to discuss a custom glass-blowing requirement: ',
  'quick-fit': 'I would like a quotation for Quick Fit glassware: ',
};
// The chips above the form; each one sets ?topic=, which fills in the opening line of the message.
const topicChoices = [
  ['', 'General question'],
  ['quote', 'Quotation'],
  ['glass-blowing', 'Custom glass blowing'],
  ['quick-fit', 'Quick Fit'],
];
const empty = { name: '', organisation: '', email: '', phone: '', message: '' };
const steps = [
  ['You send the list', 'Item names, sizes and quantities. For custom glass, a drawing, photo or sample helps.'],
  ['We price every item', 'We check what is in stock, and what needs to be made in the workshop or ordered in.'],
  ['You get one quotation', 'One reply to your email, covering the whole list.'],
];
const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(siteConfig.mapQuery)}&output=embed`;
const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.mapQuery)}`;
const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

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

/** The "received" stamp on the slip once the enquiry is sent: lands once, then stays put. */
function Stamp({ children }) {
  const reduce = useReducedMotion();
  return (
    <motion.span aria-hidden="true"
      initial={reduce ? false : { opacity: 0, scale: 1.6, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: -8 }}
      transition={{ duration: 0.45, ease }}
      className="pointer-events-none absolute right-5 top-4 inline-block rounded border-[3px] border-accent-strong px-3 py-1 font-display text-xl text-accent-strong sm:right-10 sm:top-8 sm:text-2xl">
      {children}
    </motion.span>
  );
}

export default function Contact() {
  usePageMeta(`Contact | ${siteConfig.name}`, 'Send an enquiry to Farooq Scientific Traders in New Anarkali, Lahore.');
  const { items } = useQuote();
  const [params, setParams] = useSearchParams();
  const topic = topics[params.get('topic')] ? params.get('topic') : '';
  const prefix = topics[topic] || '';
  const [values, setValues] = useState({ ...empty, message: prefix });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | mailto | error
  const [errorMsg, setErrorMsg] = useState('');
  const [trap, setTrap] = useState('');
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  useEffect(() => { setValues((v) => (Object.values(topics).includes(v.message) || !v.message.trim() ? { ...v, message: prefix } : v)); }, [prefix]);
  const chooseTopic = (id) => {
    const next = new URLSearchParams(params);
    if (id) next.set('topic', id); else next.delete('topic');
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(values, prefix);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { document.getElementById(`c-${first}`)?.focus(); return; }
    if (trap) { setStatus('success'); return; } // honeypot filled: a bot, pretend success
    const payload = { ...values, topic: topic || null, items }; // `topic` is the checked value, never the raw ?topic= text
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
  const done = status === 'success' || status === 'mailto';
  const wa = whatsappReady();
  const reduce = useReducedMotion();
  const quick = buttonClass('light', '!px-3 sm:!px-6');

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="on-dark relative isolate overflow-hidden bg-deep text-white" aria-labelledby="contact-title">
        <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 hidden w-[58%] md:block">
          <img src={photos.heroSlides?.[2]?.src || photos.hero} alt="" loading="eager" decoding="async" className="h-full w-full object-cover object-[60%_50%] opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-r from-deep via-deep/70 to-deep/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-deep via-transparent to-transparent" />
        </div>
        <div className="wrap pb-32 pt-8 sm:pt-10 md:pb-40 lg:pt-16">
          <h1 id="contact-title" className="max-w-2xl">
            <SplitText text="Send us your list" className={`block ${HERO_H1}`} />
          </h1>
          <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.35 }}>
            <p className={`mt-3 max-w-lg sm:mt-4 ${HERO_LEDE}`}>Ask about a product, a quantity or a price. Include the item name and size if you know them. For custom glass blowing, describe what your work needs.</p>
            <div className="mt-6 grid gap-3 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap">
              <a href={`mailto:${siteConfig.email}`} className={quick}><Icon as={Mail} size={18} className="text-mint" />Email us</a>
              <a href="#visit" className={quick}><Icon as={MapPin} size={18} className="text-mint" />Visit the shop</a>
              {wa && <a href={`https://wa.me/${waNumber(siteConfig.whatsappNumber)}`} className={quick}><Icon as={MessageCircle} size={18} className="text-mint" />WhatsApp</a>}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------- The enquiry slip, overlapping the hero, beside the visit panel ---------- */}
      <div className="wrap relative -mt-24 grid grid-cols-1 items-start gap-8 pb-12 md:-mt-28 md:pb-16 lg:grid-cols-[1.45fr_1fr] lg:gap-16">
        <div className="relative min-w-0 overflow-hidden rounded-lg bg-white shadow-lift">
          <div aria-hidden="true" className="trust-scale h-3" />
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-dashed border-line px-6 py-5 sm:px-10">
            <h2 className="text-xl">Enquiry slip</h2>
            <p className="text-sm text-muted">{today}</p>
          </div>

          {done ? (
            <div role="status" className="relative space-y-4 px-6 py-10 sm:px-10 sm:py-14">
              <Stamp>{status === 'success' ? 'Received' : 'Ready to send'}</Stamp>
              <p className="max-w-[70%] font-display text-2xl leading-tight text-brand sm:max-w-none">{status === 'success' ? 'Enquiry sent' : 'Email ready to send'}</p>
              {status === 'success'
                ? <p className="max-w-lg">Thank you. We have received your message and will reply using the details you gave.</p>
                : <p className="max-w-lg">Your email app should have opened with the enquiry written out. Press send there. If nothing opened, email us at <a href={`mailto:${siteConfig.email}`} className="break-all font-medium text-brand underline underline-offset-2">{siteConfig.email}</a>.</p>}
              <div className="pt-2"><Button variant="dark" onClick={() => setStatus('idle')}>Send another enquiry</Button></div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate aria-busy={busy} className="space-y-6 px-6 py-8 sm:px-10 sm:py-10">
              <fieldset>
                <legend className="mb-3 text-sm font-medium text-ink">What is it about?</legend>
                <div className="flex flex-wrap gap-2">
                  {topicChoices.map(([id, label]) => (
                    <label key={id || 'general'} className="cursor-pointer">
                      <input type="radio" name="topic" value={id} checked={topic === id} onChange={() => chooseTopic(id)} disabled={busy} className="peer sr-only" />
                      <span className="inline-flex min-h-[44px] items-center rounded border border-edge px-4 text-sm text-ink transition-colors duration-200 hover:border-brand peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                        {label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="c-name" label="Your name" required autoComplete="name" maxLength={120} value={values.name} onChange={set('name')} error={errors.name} disabled={busy} />
                <Field id="c-organisation" label="Organisation" optional autoComplete="organization" maxLength={160} value={values.organisation} onChange={set('organisation')} disabled={busy} />
                <Field id="c-email" type="email" label="Email" required autoComplete="email" maxLength={200} value={values.email} onChange={set('email')} error={errors.email} disabled={busy} />
                <Field id="c-phone" type="tel" label="Phone" optional autoComplete="tel" maxLength={30} value={values.phone} onChange={set('phone')} error={errors.phone} disabled={busy} />
              </div>
              <Field as="textarea" rows={6} id="c-message" label="Your enquiry" required maxLength={5000} value={values.message} onChange={set('message')} error={errors.message} disabled={busy}
                hint="Item names, sizes and quantities, one per line." />
              {/* Honeypot: hidden from people, filled in by some bots. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="c-website">Website</label>
                <input id="c-website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
              </div>
              {items.length > 0 && <p className="rounded bg-mint px-4 py-3 text-sm text-brand">Your Quote Cart ({items.length} {items.length === 1 ? 'item' : 'items'}) will be included with this enquiry.</p>}
              {status === 'error' && (
                <div role="alert" className="flex items-start gap-2 text-danger">
                  <Icon as={AlertCircle} className="mt-0.5 shrink-0" />
                  <p>{errorMsg} <a href={enquiryMailto({ ...values, items })} className="font-medium underline underline-offset-2">Email the enquiry instead</a></p>
                </div>
              )}
              <div className="flex flex-col-reverse gap-4 border-t border-dashed border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted">We reply to the email address you give.</p>
                <button type="submit" disabled={busy} className={buttonClass('dark', 'w-full sm:w-auto')}>
                  {busy ? <><Icon as={Loader2} className="animate-spin" />Sending…</> : <><Icon as={Send} />Send enquiry</>}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside id="visit" className="on-dark min-w-0 scroll-mt-28 rounded-lg bg-brand p-5 text-white sm:p-7 lg:sticky lg:top-28" aria-labelledby="visit-title">
          <h2 id="visit-title" className="text-xl text-white">Visit the shop</h2>
          <AddressLabel className="mt-5" />
          <div className="mt-5"><ContactList dark exclude={['Contact person', 'Address', 'Email']} /></div>
          <div className="mt-5 overflow-hidden rounded-lg border border-mint/25">
            <iframe title="Map showing Afzal Center, Abkari Road, New Anarkali, Lahore" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={mapSrc} className="block aspect-[16/10] w-full" />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4">
            <p className="text-sm text-mint">The map pin is approximate.</p>
            <a href={mapHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-white hover:underline">
              Open in Google Maps<Icon as={ArrowUpRight} size={16} />
            </a>
          </div>
        </aside>
      </div>

      {/* ---------- What happens next: a real sequence, so it is numbered ---------- */}
      <section className={`border-t border-line bg-paper ${SECTION_PAD}`} aria-labelledby="next-title">
        <div className="wrap">
          <h2 id="next-title" className={`${SECTION_H2} max-w-xl`}>What happens after you send it</h2>
          <div className="relative mt-6">
          <div aria-hidden="true" className="trust-scale absolute inset-x-0 top-0 hidden h-2.5 md:block" />
          <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map(([title, text], i) => (
              <li key={title} className="relative border-l-2 border-accent pl-6 md:border-l-0 md:pl-0 md:pt-10">
                <span aria-hidden="true" className="absolute -top-1 hidden h-5 w-5 rounded-full border-4 border-paper bg-accent-strong md:block" />
                <span className="grid h-12 w-12 place-items-center rounded-full bg-brand text-lg font-semibold tabular-nums text-white">{i + 1}</span>
                <h3 className={`mt-3 ${CARD_TITLE}`}>{title}</h3>
                <p className="mt-2 max-w-xs text-muted">{text}</p>
              </li>
            ))}
          </ol>
          </div>
        </div>
      </section>
    </>
  );
}
