# Farooq Scientific Traders website
npm install && npm run dev      (npm run build for production)

## Business details
`src/config/siteConfig.js` holds the confirmed details (address, email, contact person, services, sectors).
Still to be supplied by the owner: WhatsApp number, phone, opening hours. Leave them `null` until then:
the WhatsApp quotation buttons stay disabled and the contact form is the working alternative.

## Backend and admin panel
Supabase stores products, categories, images, homepage text and contact-form enquiries.
The owner manages all of it at `/admin`. Setup: see `supabase/README.md`, then set
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see `.env.example`).
Without those keys the site runs on the bundled catalogue in `src/data/products.js`, and the contact
form opens the visitor's email app addressed to the business.

## Code map
- Design tokens: `tailwind.config.js`; type scale and helpers: `src/index.css`
- Shared UI: `src/components/ui.jsx`, motion: `src/components/motion.jsx`, illustrations: `src/components/GlassArt.jsx`
- Quote Cart and WhatsApp message: `src/context/QuoteContext.jsx`, `src/lib/quote.js`
- Data: `src/services/products.js` (catalogue), `src/services/content.js` (editable homepage text), `src/services/enquiries.js`
- Admin panel: `src/admin/` (loaded only on `/admin`)
- Product and requirements record: `PRODUCT.md`
