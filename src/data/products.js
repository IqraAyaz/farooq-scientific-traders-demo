// ============================================================
// SAMPLE DATA. NOT THE REAL INVENTORY.
// Replace this file (or swap services/products.js for API calls).
// "TODO:" spec values are shown as TODO badges until confirmed.
// Optional per product: code: 'ABC-123' (shown in the Quote Cart and WhatsApp message only when set).
// image: SAMPLE stock photos from Unsplash (free licence, see public/images/products/CREDITS.md). Replace with photos of real stock.
// No prices: pricing is given by the owner on WhatsApp (see PRODUCT.md).
// ============================================================
export const categories = [
  { id: 'laboratory-glassware', label: 'Laboratory Glassware', blurb: 'General laboratory glassware' },
  { id: 'quick-fit', label: 'Quick Fit Glassware', blurb: 'Quick Fit glassware' },
  { id: 'equipment', label: 'Laboratory Instruments & Equipment', blurb: 'Instruments and equipment supplied to laboratories' },
  { id: 'custom-glassware', label: 'Custom Glassware Manufacturing', blurb: 'Glass blowing and custom-made glassware' },
];

export const products = [
  { id: 'griffin-beaker', image: '/images/products/griffin-beaker.jpg', name: 'Griffin beaker, low form', category: 'laboratory-glassware', isSample: true,
    summary: 'Low-form beaker with spout and printed graduations for general mixing and heating.',
    sizes: ['50 ml', '100 ml', '250 ml', '500 ml', '1000 ml'],
    specs: [['Material', 'Borosilicate glass'], ['Form', 'Low form with spout'], ['Brand / grade', 'TODO: confirm']] },
  { id: 'conical-flask', image: '/images/products/conical-flask.jpg', name: 'Conical flask (Erlenmeyer), narrow neck', category: 'laboratory-glassware', isSample: true,
    summary: 'Narrow-neck conical flask for titration, swirling and heating.',
    sizes: ['100 ml', '250 ml', '500 ml', '1000 ml'],
    specs: [['Material', 'Borosilicate glass'], ['Neck', 'Narrow'], ['Brand / grade', 'TODO: confirm']] },
  { id: 'volumetric-flask', image: '/images/products/volumetric-flask.jpg', name: 'Volumetric flask with stopper', category: 'laboratory-glassware', isSample: true,
    summary: 'Single-mark flask for preparing standard solutions to an exact volume.',
    sizes: ['50 ml', '100 ml', '250 ml', '500 ml', '1000 ml'],
    specs: [['Material', 'Borosilicate glass'], ['Tolerance class', 'TODO: confirm'], ['Stopper', 'TODO: confirm type']] },
  { id: 'measuring-cylinder', image: '/images/products/measuring-cylinder.jpg', name: 'Measuring cylinder, graduated', category: 'laboratory-glassware', isSample: true,
    summary: 'Graduated cylinder for measuring liquid volumes in routine lab work.',
    sizes: ['10 ml', '25 ml', '50 ml', '100 ml', '250 ml', '500 ml'],
    specs: [['Material', 'TODO: glass or plastic'], ['Base', 'TODO: confirm'], ['Brand / grade', 'TODO: confirm']] },
  { id: 'burette', image: '/images/products/burette.jpg', name: 'Burette with stopcock', category: 'laboratory-glassware', isSample: true,
    summary: 'Graduated burette for titration, with a stopcock for controlled dispensing.',
    sizes: ['25 ml', '50 ml'],
    specs: [['Material', 'Borosilicate glass'], ['Stopcock', 'TODO: PTFE or glass'], ['Tolerance class', 'TODO: confirm']] },
  { id: 'graduated-pipette', image: '/images/products/graduated-pipette.jpg', name: 'Graduated pipette', category: 'laboratory-glassware', isSample: true,
    summary: 'Graduated pipette for transferring measured volumes of liquid.',
    sizes: ['1 ml', '5 ml', '10 ml'],
    specs: [['Material', 'Glass'], ['Tolerance class', 'TODO: confirm'], ['Pack size', 'TODO: confirm']] },
  { id: 'test-tubes', image: '/images/products/test-tubes.jpg', name: 'Test tubes, rimmed', category: 'laboratory-glassware', isSample: true,
    summary: 'Rimmed glass test tubes for reactions, samples and demonstrations.',
    sizes: ['12 x 75 mm', '16 x 150 mm', '25 x 150 mm'],
    specs: [['Material', 'Borosilicate glass'], ['Rim', 'Rimmed'], ['Pack size', 'TODO: confirm']] },
  { id: 'petri-dish', image: '/images/products/petri-dish.jpg', name: 'Petri dish with lid', category: 'laboratory-glassware', isSample: true,
    summary: 'Dish and lid for culture work and sample observation.',
    sizes: ['60 mm', '90 mm', '100 mm'],
    specs: [['Material', 'TODO: glass or plastic'], ['Pack size', 'TODO: confirm']] },
  { id: 'analytical-balance', name: 'Digital analytical balance', category: 'equipment', isSample: true,
    summary: 'Electronic balance for precise weighing in teaching and testing labs.',
    sizes: [],
    specs: [['Type', 'Electronic'], ['Readability', 'TODO: confirm model'], ['Capacity', 'TODO: confirm model'], ['Warranty', 'TODO: confirm']] },
  { id: 'binocular-microscope', image: '/images/products/binocular-microscope.jpg', name: 'Student binocular microscope', category: 'equipment', isSample: true,
    summary: 'Compound microscope for school and college biology labs.',
    sizes: [],
    specs: [['Type', 'Compound, binocular'], ['Magnification', 'TODO: confirm model'], ['Illumination', 'TODO: confirm model']] },
  { id: 'hotplate-stirrer', image: '/images/products/hotplate-stirrer.jpg', name: 'Hot plate with magnetic stirrer', category: 'equipment', isSample: true,
    summary: 'Heats and stirs solutions at the same time. Stir bar sold separately unless confirmed.',
    sizes: [],
    specs: [['Type', 'Hot plate with magnetic stirring'], ['Temperature range', 'TODO: confirm model'], ['Plate size', 'TODO: confirm model']] },
];
