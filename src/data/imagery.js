// ============================================================
// PHOTOGRAPHY SLOTS
// Every image on the site is an original vector illustration until a real photograph is supplied here.
// To use a photo: put the file in /public/images/ (WebP or AVIF, 1600px wide max) and set its path below.
// The illustration is used automatically whenever a slot is null or the file fails to load.
//   hero          portrait 4:5, glassware on a bench (right side of the home hero)
//   glassblowing  landscape 4:3, glass-blowing work (home glass-blowing section)
//   about         landscape 3:2, shop or laboratory (About page)
//   category[id]  landscape 4:3 per category id
//   alt           alt text for each photo once supplied
// Individual products can carry `image: '/images/products/<id>.webp'` in data/products.js.
// Only use photographs that are genuinely of the business's stock, or clearly licensed.
// ============================================================
export const photos = {
  hero: '/images/hero-glassware.png',
  glassblowing: null,
  about: null,
  category: { 'beakers-flasks': null, measuring: null, 'tubes-dishes': null, equipment: null, safety: null },
  alt: {
    hero: 'Laboratory glassware on a bench: a conical flask, round-bottom flask, beaker, measuring cylinder, test tubes and Petri dishes, with glass being worked in a flame behind',
    glassblowing: 'Custom scientific glassware being worked by a glass blower',
    about: 'Laboratory glassware and equipment',
  },
};
