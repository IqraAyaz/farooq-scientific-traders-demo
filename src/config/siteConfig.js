// Single source of truth for business details. null = not provided yet (rendered as a TODO badge).
// Values confirmed by the client on 2026-12-03 are marked "confirmed". Never fill a null with a guess.
export const siteConfig = {
  name: 'Farooq Scientific Traders',
  tagline: 'Glassware manufacturers, glass blowers and laboratory suppliers',
  contactPerson: 'M. Farooq',                                          // confirmed
  location: 'New Anarkali, Lahore, Pakistan',
  address: 'Afzal Center, Basement, Office B-5, Abkari Road, New Anarkali, Lahore, Pakistan', // confirmed
  addressLines: ['Afzal Center, Basement, Office B-5', 'Abkari Road, New Anarkali', 'Lahore, Pakistan'],
  phone: null,           // TODO: not supplied. Do not invent.
  whatsappNumber: '+92 300 4128934', // M. Farooq's first number (0300-4128934), with country code. Change here if they prefer the second number.
  email: 'farooqmughallhr@gmail.com',                                  // confirmed
  hours: null,           // TODO: not supplied
  mapQuery: 'Afzal Center, Abkari Road, New Anarkali, Lahore, Pakistan',
  showDemoNotice: false, // true shows a 'placeholders pending confirmation' line in the footer
};

// Confirmed services (client, 2026-12-03). Glass blowing and glassware manufacturing are the differentiator.
export const services = [
  { id: 'glassware-manufacturing', title: 'Glassware manufacturing', text: 'Laboratory glassware made in-house to standard patterns and to your drawings or samples.', made: true },
  { id: 'glass-blowing', title: 'Glass blowing manufacturing', text: 'Custom and specialised apparatus blown to requirement by our own glass blowers.', made: true },
  { id: 'quick-fit', title: 'Quick Fit glassware', text: 'Interchangeable ground-joint glassware for distillation, reflux and synthesis set-ups.' },
  { id: 'equipment', title: 'Laboratory equipment and scientific instruments', text: 'Balances, microscopes, hot plates, stirrers and everyday instruments.' },
  { id: 'general-order', title: 'General order supplier', text: 'One supplier for a whole requisition list, from glassware to consumables.' },
];

// Confirmed sectors served.
export const sectors = ['Educational laboratories', 'Pharmaceutical laboratories', 'Industrial laboratories', 'Textile laboratories'];
