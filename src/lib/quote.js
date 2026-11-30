export const waNumber = (n) => String(n || '').replace(/\D/g, '');
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isPhone = (v) => /^\+?[\d\s()-]{7,20}$/.test(v.trim());

export function buildQuoteMessage({ items, name, organisation, phone, note }) {
  const lines = items.map((i, n) => `${n + 1}. ${i.name}${i.size ? ` (${i.size})` : ''} x ${i.qty}`);
  return [
    'Hello, I would like a quote for:', '', ...lines, '',
    `Name: ${name.trim()}`,
    organisation.trim() ? `Organisation: ${organisation.trim()}` : null,
    `Phone: ${phone.trim()}`,
    note.trim() ? `Note: ${note.trim()}` : null,
  ].filter((l) => l !== null).join('\n');
}

export const whatsappUrl = (number, text) => `https://wa.me/${waNumber(number)}?text=${encodeURIComponent(text)}`;

// Where the "Request a quote" buttons go: the list if there is one, otherwise a pre-filled enquiry.
export const quoteTarget = (count) => (count > 0 ? '/quote' : '/contact?topic=quote');
