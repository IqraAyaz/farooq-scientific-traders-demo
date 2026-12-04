import { siteConfig as c } from '../config/siteConfig.js';

/**
 * The shop's address set like a printed reagent-bottle label: a ruled header band, the address in the
 * display face, then the confirmed contact rows. Only confirmed values render (never a placeholder).
 */
export default function AddressLabel({ className = '' }) {
  const rows = [
    ['Contact person', c.contactPerson],
    ['Email', c.email, `mailto:${c.email}`],
  ].filter(([, v]) => v);
  return (
    <div className={`rounded-lg bg-white p-1.5 text-ink shadow-soft ${className}`}>
      <div className="overflow-hidden rounded border-2 border-brand">
        <div className="flex items-center justify-between gap-3 bg-brand px-4 py-2 text-xs font-semibold text-white">
          <span>{c.name}</span>
          <span className="text-mint">Lahore</span>
        </div>
        <div className="px-5 pb-5 pt-4">
          <address className="font-display text-lg not-italic leading-snug text-brand">
            {c.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
          </address>
          <dl className="mt-4 divide-y divide-line border-t border-line text-sm">
            {rows.map(([k, v, href]) => (
              <div key={k} className="flex flex-wrap items-center justify-between gap-x-4 py-2">
                <dt className="text-muted">{k}</dt>
                <dd className="min-w-0 break-all font-medium">
                  {href ? <a href={href} className="inline-flex min-h-[44px] items-center text-brand underline underline-offset-4 hover:text-accent-stronger">{v}</a> : v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="ticks ticks-dark" aria-hidden="true" />
      </div>
    </div>
  );
}
