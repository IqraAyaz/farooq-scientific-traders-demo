// ============================================================
// THE CATALOGUE, taken from the shop's printed price list (items 1 to 64).
// This file is what the site shows until the database is connected. Once it is, the database is the source of truth
// (supabase/seed.sql is generated from this file by scripts/make-seed.mjs).
// No prices: pricing is given by the owner on WhatsApp (see PRODUCT.md).
// Pictures: each product id has an original illustration in src/components/GlassArt.jsx. To use a real photo instead,
// add `image: '/images/products/<id>.webp'` to the product (or upload photos in the admin panel).
// Specs hold only what the price list states. Optional per product: code: 'ABC-123' (shown in the Quote Cart and WhatsApp message only when set).
// ============================================================
export const categories = [
  { id: 'laboratory-glassware', label: 'Laboratory Glassware', blurb: 'General laboratory glassware' },
  { id: 'quick-fit', label: 'Quick Fit Glassware', blurb: 'Quick Fit glassware' },
  { id: 'equipment', label: 'Laboratory Instruments & Equipment', blurb: 'Instruments and equipment supplied to laboratories' },
  { id: 'custom-glassware', label: 'Custom Glassware Manufacturing', blurb: 'Glass blowing and custom-made glassware' },
];

const G = 'laboratory-glassware';

export const products = [
  { id: 'beaker', name: 'Beaker', category: G, featured: true,
    summary: 'Graduated beaker for mixing, measuring roughly and heating liquids.',
    sizes: ['50 ml', '100 ml', '250 ml', '500 ml', '1000 ml', '2000 ml', '5000 ml'],
    specs: [['Material', 'Glass']] },
  { id: 'conical-flask', name: 'Conical flask', category: G, featured: true,
    summary: 'Conical (Erlenmeyer) flask for titration, swirling and heating.',
    sizes: ['25 ml', '50 ml', '100 ml', '250 ml', '500 ml', '1000 ml', '2000 ml'],
    specs: [['Material', 'Glass']] },
  { id: 'media-bottle', name: 'Media bottle, blue cap', category: G, featured: true,
    summary: 'Screw-cap bottle for preparing, storing and autoclaving media and solutions.',
    sizes: ['100 ml', '250 ml', '500 ml', '1000 ml', '2000 ml'],
    specs: [['Material', 'Glass'], ['Cap', 'Blue screw cap']] },
  { id: 'measuring-cylinder', name: 'Measuring cylinder', category: G, featured: true,
    summary: 'Graduated cylinder for measuring liquid volumes in routine lab work.',
    sizes: ['10 ml', '25 ml', '50 ml', '100 ml', '250 ml', '500 ml', '1000 ml'],
    specs: [['Material', 'Glass']] },
  { id: 'petri-dish', name: 'Petri dish', category: G,
    summary: 'Dish with lid for culture work and sample observation.',
    sizes: ['90 mm', '150 mm'],
    specs: [['Material', 'Glass']] },
  { id: 'test-tube', name: 'Test tube', category: G,
    summary: 'Plain glass test tube for reactions, samples and demonstrations.',
    sizes: ['12 x 100 mm', '16 x 125 mm', '16 x 150 mm', '18 x 150 mm', '25 x 150 mm'],
    specs: [['Material', 'Glass']] },
  { id: 'test-tube-rim', name: 'Test tube with rim, Pyrex', category: G,
    summary: 'Rimmed Pyrex test tube for heating and routine reactions.',
    sizes: ['16 x 150 mm'],
    specs: [['Material', 'Glass'], ['Brand', 'Pyrex'], ['Rim', 'Rimmed']] },
  { id: 'test-tube-screw-cap', name: 'Test tube with screw cap', category: G,
    summary: 'Test tube with a screw cap for storing and transporting samples.',
    sizes: ['12 x 100 mm', '16 x 100 mm', '16 x 150 mm', '18 x 150 mm', '25 x 150 mm'],
    specs: [['Material', 'Glass'], ['Closure', 'Screw cap']] },
  { id: 'desiccator', name: 'Desiccator with porcelain plate and lid', category: G,
    summary: 'Glass desiccator with a porcelain plate and lid for keeping samples dry. A vacuum type is available in 300 mm.',
    sizes: ['150 mm', '180 mm', '210 mm', '240 mm', '300 mm', '300 mm vacuum'],
    specs: [['Material', 'Glass'], ['Plate', 'Porcelain'], ['Lid', 'Included']] },
  { id: 'reagent-bottle-clear', name: 'Reagent bottle, clear, narrow mouth', category: G,
    summary: 'Clear glass narrow-mouth bottle for storing laboratory reagents and solutions.',
    sizes: ['125 ml', '250 ml', '500 ml', '1000 ml'],
    specs: [['Material', 'Glass'], ['Glass colour', 'Clear'], ['Mouth', 'Narrow mouth']] },
  { id: 'reagent-bottle-amber', name: 'Reagent bottle, amber, narrow mouth', category: G,
    summary: 'Amber glass narrow-mouth bottle for storing light-sensitive reagents.',
    sizes: ['125 ml', '250 ml', '500 ml', '1000 ml'],
    specs: [['Material', 'Glass'], ['Glass colour', 'Amber'], ['Mouth', 'Narrow mouth']] },
  { id: 'iodine-flask', name: 'Iodine flask with glass stopper', category: G,
    summary: 'Flask with a glass stopper for iodine determinations and other work with volatile reagents.',
    sizes: ['250 ml'],
    specs: [['Material', 'Glass'], ['Stopper', 'Glass stopper']] },
  { id: 'separating-funnel', name: 'Separating funnel with glass stopper', category: G,
    summary: 'Funnel with a stopcock and glass stopper for separating liquids that do not mix.',
    sizes: ['100 ml', '250 ml', '500 ml', '1000 ml'],
    specs: [['Material', 'Glass'], ['Stopper', 'Glass stopper']] },
  { id: 'microscope-slides', name: 'Microscope slides', category: G,
    summary: 'Glass slides for mounting specimens under the microscope, sold in packs.',
    sizes: ['Pack of 72'],
    specs: [['Material', 'Glass'], ['Pack size', '72 pieces']] },
];
