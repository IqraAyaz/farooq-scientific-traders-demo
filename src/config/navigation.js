// Shared links for the header, mega-menu, mobile menu, footer and homepage categories, so they always agree.

export const glassBlowingHref = '/contact?topic=glass-blowing';

// Made-to-order categories: while they have no products listed, their links open a pre-filled
// enquiry instead of an empty product list.
const ENQUIRY_FALLBACK = { 'quick-fit': '/contact?topic=quick-fit', equipment: '/contact?topic=quote', 'custom-glassware': glassBlowingHref };

/** Where a category link goes: its product list, or its enquiry form while it has no products. */
export const categoryHref = (id, products = []) =>
  ENQUIRY_FALLBACK[id] && !products.some((p) => p.category === id) ? ENQUIRY_FALLBACK[id] : `/products?category=${id}`;

// Old links (/products?category=glassware) still land on the right category.
export const CATEGORY_ALIASES = { glassware: 'laboratory-glassware' };

/** Plain links in the desktop nav bar, after the "All Products" button. */
export const navLinks = (products) => [
  { to: '/', label: 'Home' },
  { to: categoryHref('laboratory-glassware', products), label: 'Glassware' },
  { to: categoryHref('quick-fit', products), label: 'Quick Fit' },
  { to: categoryHref('equipment', products), label: 'Equipment' },
  { to: categoryHref('custom-glassware', products), label: 'Custom Glass Blowing' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];
