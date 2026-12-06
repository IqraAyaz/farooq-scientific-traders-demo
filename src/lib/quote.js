import { siteConfig } from '../config/siteConfig.js';

export const waNumber = (n) => String(n || '').replace(/\D/g, '');
// Same rule as the database: no characters that could add headers or recipients to a "mailto:" reply link (? & # / , ; < > " %).
export const isEmail = (v) => /^[^\s@?&#/,;<>"%]+@[^\s@?&#/,;<>"%]+\.[^\s@?&#/,;<>"%]{2,}$/.test(v.trim());
export const isPhone = (v) => /^\+?[\d\s()-]{7,20}$/.test(v.trim());

// One line per item. Product codes are optional: shown only when a product has one.
// A product sold in sizes with none picked is flagged so the owner knows to confirm it.
export function quoteLine(i) {
  const size = i.size ? `, ${i.size}` : i.sizes?.length ? ', size to be confirmed' : '';
  const code = i.code ? ` [${i.code}]` : '';
  return `${i.name}${size}${code}: qty ${i.qty}`;
}

/**
 * Pre-filled WhatsApp quotation request, for one product or a whole Quote Cart.
 * Name, organisation and note are optional; the customer only has to review and send.
 */
export function buildQuoteMessage({ items, name = '', organisation = '', note = '' }) {
  const lines = items.map((i, n) => `${n + 1}. ${quoteLine(i)}`);
  const from = [name.trim(), organisation.trim()].filter(Boolean).join(', ');
  return [
    'Hello, I would like a quotation for the following:', '',
    ...lines, '',
    'Please share the prices and availability.',
    note.trim() ? `\nNote: ${note.trim()}` : null,
    from ? `\nFrom: ${from}` : null,
  ].filter((l) => l !== null).join('\n');
}

export const whatsappUrl = (number, text) => `https://wa.me/${waNumber(number)}?text=${encodeURIComponent(text)}`;

/** Opens WhatsApp in a new tab with the request filled in. Returns false when no number is configured. */
export function openQuoteOnWhatsApp(message) {
  if (!whatsappReady()) return false;
  window.open(whatsappUrl(siteConfig.whatsappNumber, message), '_blank', 'noopener,noreferrer');
  return true;
}
export const whatsappReady = () => Boolean(waNumber(siteConfig.whatsappNumber));

// Where the "Request a quote" buttons go: always the Quote Cart (the WhatsApp workflow), never the email form.
export const quoteTarget = () => '/quote';
