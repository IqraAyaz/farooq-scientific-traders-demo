// Homepage copy that is not editable in the admin panel.
//
// PLACEHOLDERS: every value in square brackets below is a fact the business has not confirmed yet.
// They show on the site exactly as written, highlighted, so they are easy to spot. Replace each one
// with the real value (and remove the brackets). Never fill one with a guess.
export const facts = {
  deliveryTime: '[X days]',                                   // e.g. '2–3 days' within Lahore
  deliveryOtherCities: '[X days]',                            // delivery time outside Lahore
  deliveryAreas: '[delivery areas, e.g. all of Pakistan]',
  paymentMethods: '[payment methods, e.g. bank transfer or cash]',
  customLeadTime: '[X days]',                                 // typical custom glass-blowing time
  minimumOrder: '[minimum order, or “no minimum order”]',
};

/** Who we supply: a trust signal only. These are not shop links and do not filter products. */
export const buyers = [
  { id: 'schools', label: 'Schools & colleges', line: 'Science lab glassware and apparatus' },
  { id: 'universities', label: 'Universities & research', line: 'Teaching and research labs' },
  { id: 'pharma', label: 'Pharmaceutical', line: 'QC and R&D laboratories' },
  { id: 'industrial', label: 'Industrial & textile', line: 'Testing and quality labs' },
];

export const quoteSteps = ['Add items to Quote Cart', 'Request on WhatsApp', 'Get prices & availability'];

export const faqs = [
  { q: 'How long does delivery take?',
    a: `Orders in Lahore usually arrive within ${facts.deliveryTime}. Other cities take ${facts.deliveryOtherCities}.` },
  { q: 'Which payment methods do you accept?',
    a: `We accept ${facts.paymentMethods}. Payment terms are confirmed with your quotation.` },
  { q: 'Do you deliver outside Lahore?',
    a: `We deliver to ${facts.deliveryAreas}. The delivery charge is shown on your quotation.` },
  { q: 'How long does custom glassware take?',
    a: `Most custom pieces take ${facts.customLeadTime}, depending on the design. Send a drawing or sample for an exact time.` },
  { q: 'Is there a minimum order?',
    a: `Minimum order: ${facts.minimumOrder}.` },
  { q: 'Can institutions get one quote for a full list?',
    a: 'Yes. Add every item to the Quote Cart, or send your requisition list, and we reply with one quotation for all of it.' },
];
