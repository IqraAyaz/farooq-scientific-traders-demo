// Shared links for the header, mega-menu, mobile menu and homepage categories, so they always agree.

// Categories counted as "Glassware" (the /products?category=glassware filter).
export const GLASSWARE_GROUP = { id: 'glassware', label: 'Glassware', ids: ['beakers-flasks', 'measuring', 'tubes-dishes'] };

// Quick Fit: links to its own category once one with id 'quick-fit' exists (added in the admin panel),
// and until then to a pre-filled Quick Fit enquiry, so the link is never an empty page.
export const quickFitHref = (categories = []) =>
  categories.some((c) => c.id === 'quick-fit') ? '/products?category=quick-fit' : '/contact?topic=quick-fit';

export const glassBlowingHref = '/contact?topic=glass-blowing';

/** Plain links in the desktop nav bar, after the "All Products" button. */
export const navLinks = (categories) => [
  { to: `/products?category=${GLASSWARE_GROUP.id}`, label: 'Glassware' },
  { to: quickFitHref(categories), label: 'Quick Fit' },
  { to: '/products?category=equipment', label: 'Equipment' },
  { to: glassBlowingHref, label: 'Custom Glass Blowing' },
  { to: '/contact', label: 'Contact' },
];
