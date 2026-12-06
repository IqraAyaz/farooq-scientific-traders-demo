import { supabase } from '../lib/supabase.js';
import { siteConfig } from '../config/siteConfig.js';
import { quoteLine } from '../lib/quote.js';

export const ENQUIRY_STATUSES = [
  { id: 'new', label: 'New' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'done', label: 'Done' },
  { id: 'spam', label: 'Spam' },
];

const clean = (v) => (v || '').trim();

/** Saves a contact-form enquiry. Throws on failure so the form can show an error. */
export async function submitEnquiry({ name, organisation, email, phone, message, topic, items = [] }) {
  const row = {
    name: clean(name), organisation: clean(organisation) || null, email: clean(email), phone: clean(phone) || null,
    topic: topic || null, message: clean(message),
    quote_items: items.map(({ id, name: n, code, size, qty }) => ({ id, name: n, code: code || null, size: size || null, qty })),
  };
  // No .select(): anonymous visitors may insert but not read enquiries back.
  const { error } = await supabase.from('enquiries').insert(row);
  if (error) throw error;
}

/**
 * Keeps a copy of a WhatsApp quotation request so the owner can track it in the admin panel.
 * Called after WhatsApp has already opened. It never throws and never blocks sending: if the database is
 * missing or unreachable the customer's request simply goes through WhatsApp only.
 */
export async function logQuoteRequest({ items, name = '', organisation = '', message }) {
  if (!supabase) return;
  try {
    // supabase-js reports a failed insert in `error` instead of throwing, so check it or failures go unnoticed.
    const { error } = await supabase.from('enquiries').insert({
      source: 'whatsapp', topic: 'quote',
      name: clean(name).slice(0, 120) || 'WhatsApp customer',
      organisation: clean(organisation).slice(0, 160) || null,
      message: clean(message).slice(0, 5000),
      quote_items: items.map(({ id, name: n, code, size, qty }) => ({ id: id || null, name: n, code: code || null, size: size || null, qty })),
    });
    if (error) console.warn('The quotation request could not be saved to the admin panel:', error.message);
  } catch (e) { console.warn('The quotation request could not be saved to the admin panel:', e?.message); } // it still goes through WhatsApp
}

/** Fallback while no backend is configured: open the visitor's email app with the enquiry written out. */
export function enquiryMailto({ name, organisation, email, phone, message, items = [] }) {
  const body = [
    clean(message), '',
    items.length ? `Quote Cart:\n${items.map((i, n) => `${n + 1}. ${quoteLine(i)}`).join('\n')}\n` : null,
    `Name: ${clean(name)}`, clean(organisation) ? `Organisation: ${clean(organisation)}` : null,
    `Email: ${clean(email)}`, clean(phone) ? `Phone: ${clean(phone)}` : null,
  ].filter((l) => l !== null).join('\n');
  return `mailto:${siteConfig.email}?subject=${encodeURIComponent(`Website enquiry from ${clean(name)}`)}&body=${encodeURIComponent(body)}`;
}
