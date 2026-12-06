import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, ExternalLink, Inbox, MessageCircle, Plus } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { photos } from '../data/imagery.js';
import { useContent } from '../services/content.js';
import { Icon } from '../components/ui.jsx';
import { EmptyState, ErrorNote, Section, SkeletonRows, StatusChip, btn, fmtDate, isWhatsApp, requestSummary, useAdminData } from './kit.jsx';

const FEATURED_SLOTS = 4; // the homepage shows at most four featured products

/** One line of the "your shop today" list: a plain sentence and, when there is something to do, a button for it. */
function Row({ ok, text, to, action }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${ok ? 'bg-mint text-brand' : 'bg-deep text-mint'}`}><Icon as={ok ? CheckCircle2 : AlertCircle} size={20} /></span>
      <p className="min-w-0 flex-1 basis-56 text-ink">{text}</p>
      {to && <Link to={to} className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-brand hover:underline">{action}<Icon as={ArrowRight} size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" /></Link>}
    </li>
  );
}

export default function Overview() {
  const { loaded, error, enquiries, products, reload } = useAdminData();
  const c = useContent('home');
  const photo = c.heroImage || photos.hero;
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const fresh = enquiries.filter((e) => e.status === 'new');
  const live = products.filter((p) => p.published);
  const hidden = products.length - live.length;
  const featured = products.filter((p) => p.published && p.featured).length;
  const samples = products.filter((p) => p.is_sample).length;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const waNumber = siteConfig.whatsappNumber;

  return (
    <>
      <section className="on-dark relative isolate overflow-hidden rounded-lg bg-deep text-white">
        {photo && <img src={photo} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />}
        <div aria-hidden="true" className="banner-scrim absolute inset-0 -z-10" />
        <div className="px-6 pb-9 pt-8 sm:px-10 sm:pt-10">
          <h1 className="text-[2rem] leading-tight !text-white sm:text-4xl">Welcome back, {siteConfig.contactPerson}</h1>
          <p className="mt-1 text-mint">{today}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/admin/products/new" className={btn('primary')}><Icon as={Plus} />Add a product</Link>
            <Link to="/admin/homepage" className={btn('light')}>Edit homepage</Link>
            <a href="/" target="_blank" rel="noopener noreferrer" className={btn('light')}><Icon as={ExternalLink} size={18} />Open your website</a>
          </div>
        </div>
        <div className="ticks" aria-hidden="true" />
      </section>

      <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 space-y-6">
          <Section title="Your shop today" hint="What needs a look, in plain words.">
            {error ? <ErrorNote error={error} onRetry={reload} /> : !loaded ? <SkeletonRows count={4} /> : (
              <ul className="-my-4 divide-y divide-line">
                <Row ok={fresh.length === 0}
                  text={fresh.length ? `You have ${plural(fresh.length, 'new request', 'new requests')} waiting for you.` : 'No new requests. You are all caught up.'}
                  to={fresh.length ? '/admin/enquiries?filter=new' : null} action="Open them" />
                <Row ok text={`${plural(live.length, 'product is', 'products are')} showing on your website${hidden ? `, and ${hidden} ${hidden === 1 ? 'is' : 'are'} hidden` : ''}.`}
                  to="/admin/products" action="See products" />
                <Row ok={featured > 0 && featured <= FEATURED_SLOTS}
                  text={featured === 0 ? 'No products are featured on your homepage yet. Pick up to 4 to show first.'
                    : featured > FEATURED_SLOTS ? `${featured} products are marked as featured, but the homepage only has room for ${FEATURED_SLOTS}.`
                    : `${featured} of ${FEATURED_SLOTS} homepage featured spots are used.`}
                  to="/admin/products?filter=featured" action="Choose featured" />
                <Row ok={samples === 0}
                  text={samples ? `${plural(samples, 'product is a sample', 'products are samples')} added during setup. Replace them with your real products.` : 'Every product on your website is a real product.'}
                  to={samples ? '/admin/products?filter=samples' : null} action="Show samples" />
              </ul>
            )}
          </Section>

          <Section title="Latest requests" action={enquiries.length > 0 && <Link to="/admin/enquiries" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-brand hover:underline">See all</Link>}>
            {!loaded ? <SkeletonRows count={3} /> : enquiries.length === 0 ? (
              <EmptyState icon={Inbox} title="No requests yet">Quotation requests and contact-form messages from your website will appear here.</EmptyState>
            ) : (
              <ul className="-my-2 divide-y divide-line">
                {enquiries.slice(0, 5).map((e) => (
                  <li key={e.id}>
                    <Link to={`/admin/enquiries?id=${e.id}`} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-mint/40">
                      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mint font-semibold text-brand">{e.name.trim().charAt(0).toUpperCase()}</span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate ${e.status === 'new' ? 'font-semibold' : ''}`}>{e.name}{isWhatsApp(e) && <span className="font-normal text-muted"> · WhatsApp</span>}</span>
                        <span className="block truncate text-sm text-muted">{requestSummary(e)}</span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        {e.status === 'new' && <StatusChip tone="accent">New</StatusChip>}
                        <span className="text-xs text-muted">{fmtDate(e.created_at)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        <Section title="How customers reach you" className="self-start">
          <ul className="space-y-5">
            <li className="flex gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-deep"><Icon as={MessageCircle} size={20} /></span>
              <div>
                <p className="font-semibold text-ink">Quotation requests</p>
                <p className="mt-0.5 text-sm text-muted">Customers add products to their Quote Cart and send the list to your WhatsApp{waNumber ? <> on <span className="whitespace-nowrap font-medium text-ink">{waNumber}</span></> : ''}. A copy of each one is saved in <Link to="/admin/enquiries?kind=whatsapp" className="font-medium text-brand underline underline-offset-2">Requests</Link>, so you can mark it done once you have replied.</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mint text-brand"><Icon as={Inbox} size={20} /></span>
              <div>
                <p className="font-semibold text-ink">Contact form</p>
                <p className="mt-0.5 text-sm text-muted">General questions and custom glass blowing requests arrive in <Link to="/admin/enquiries?kind=contact" className="font-medium text-brand underline underline-offset-2">Requests</Link> too. You can reply by WhatsApp or email.</p>
              </div>
            </li>
          </ul>
          <p className="mt-5 border-t border-line pt-4 text-xs text-muted">To change the WhatsApp number, ask your website developer.</p>
        </Section>
      </div>
    </>
  );
}
