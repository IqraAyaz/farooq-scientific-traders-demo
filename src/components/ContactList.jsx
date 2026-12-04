import { Clock, Mail, MapPin, MessageCircle, Phone, User } from 'lucide-react';
import { siteConfig as c } from '../config/siteConfig.js';
import { waNumber } from '../lib/quote.js';
import { Icon } from './ui.jsx';

const rows = [
  { icon: User, label: 'Contact person', value: c.contactPerson },
  { icon: MapPin, label: 'Address', value: c.addressLines.join(', '), todo: 'address' },
  { icon: Phone, label: 'Phone', value: c.phone, href: (v) => `tel:${v.replace(/\s/g, '')}`, todo: 'phone number' },
  { icon: MessageCircle, label: 'WhatsApp', value: c.whatsappNumber, href: (v) => `https://wa.me/${waNumber(v)}`, todo: 'WhatsApp number' },
  { icon: Mail, label: 'Email', value: c.email, href: (v) => `mailto:${v}`, todo: 'email address' },
  { icon: Clock, label: 'Opening hours', value: c.hours, todo: 'opening hours' },
];

/** `exclude` drops rows by label, for places that already show them (e.g. next to an AddressLabel). */
export default function ContactList({ dark = false, exclude = [] }) {
  const shown = rows.filter((r) => r.value && !exclude.includes(r.label));
  if (!shown.length) return null;
  return (
    <dl className="space-y-4">
      {shown.map((r) => (
        <div key={r.label} className="flex gap-3">
          <Icon as={r.icon} className={`mt-0.5 shrink-0 ${dark ? 'text-mint' : 'text-accent-stronger'}`} />
          <div>
            <dt className={`text-xs ${dark ? 'text-mint' : 'text-muted'}`}>{r.label}</dt>
            <dd className={`break-words text-sm ${dark ? "text-white" : ""}`}>
              {r.href ? <a className="inline-flex min-h-[44px] items-center underline underline-offset-2" href={r.href(r.value)}>{r.value}</a> : r.value}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
