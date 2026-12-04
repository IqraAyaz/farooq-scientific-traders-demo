// ============================================================
// PHOTOGRAPHY SLOTS
// Every image on the site is an original vector illustration until a real photograph is supplied here.
// To use a photo: put the file in /public/images/ (WebP or AVIF, 1600px wide max) and set its path below.
// The illustration is used automatically whenever a slot is null or the file fails to load.
//   hero          first slide of the home hero (landscape 16:9, subject on the right; text sits on the left)
//   heroSlides    the home hero slideshow: { label, src, alt, focus, mobileFocus }; focus is the CSS object-position on wide screens, mobileFocus on phones
//   productsBanner  wide photo behind the Products page header (subject on the right)
//   glassblowing  landscape 4:3, glass-blowing work (home glass-blowing section)
//   about         landscape 3:2, shop or laboratory (About page)
//   category[id]  landscape 4:3 per category id
//   alt           alt text for each photo once supplied
// Individual products can carry `image: '/images/products/<id>.webp'` in data/products.js.
// Only use photographs that are genuinely of the business's stock, or clearly licensed.
// ============================================================
export const photos = {
  hero: '/images/hero-glassware.jpg',
  heroSlides: [
    { label: 'Glassware', src: '/images/hero-glassware.jpg', focus: '72% 50%', mobileFocus: '50% 50%', alt: 'Laboratory glassware on a bench: a conical flask, round-bottom flask, beaker, measuring cylinder, test tubes and Petri dishes, with glass being worked in a flame behind' },
    { label: 'Glass blowing', src: '/images/hero-glassblowing.jpg', focus: '70% 40%', mobileFocus: '86% 40%', alt: 'A glass blower shaping laboratory glassware in a burner flame, with flasks and a coil condenser on the bench' },
    { label: 'Equipment', src: '/images/hero-equipment.jpg', focus: '68% 50%', mobileFocus: '62% 50%', alt: 'Laboratory equipment on a bench: a binocular microscope, analytical balance, hot plate, pipettes, test tubes and glassware' },
  ],
  productsBanner: { src: '/images/products-banner.jpg', focus: '72% 50%' },
  glassblowing: '/images/hero-glassblowing.jpg',
  about: null,
  category: { 'beakers-flasks': null, measuring: null, 'tubes-dishes': null, equipment: null, safety: null },
  alt: {
    hero: 'Laboratory glassware on a bench: a conical flask, round-bottom flask, beaker, measuring cylinder, test tubes and Petri dishes, with glass being worked in a flame behind',
    glassblowing: 'Custom scientific glassware being worked by a glass blower',
    about: 'Laboratory glassware and equipment',
  },
};
