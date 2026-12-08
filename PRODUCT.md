# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: institutional buyers.** Lab in-charges, science teachers and procurement staff at schools, colleges and universities in and around Lahore. They usually buy in bulk against a requisition list, a budget or a tender. The job: find every item on the list with the right size and spec, then ask the shop for prices and availability with as little back-and-forth as possible.

**Sectors served (confirmed by the client, 2026-12-03):** educational, pharmaceutical, industrial and textile laboratories.

**Second audience:** the owner, M. Farooq, who manages products, images, categories, homepage text and customer enquiries in the admin panel at `/admin` without a developer.

## Product Purpose

This is the website of Farooq Scientific Traders, laboratory glassware manufacturers, glass blowers and general order suppliers in New Anarkali, Lahore. It lets a buyer browse the catalogue, pick products and quantities, and send a quotation request straight to the shop on WhatsApp, fully pre-filled. The owner replies with prices and availability. Success means an institutional buyer can turn their lab's list into a WhatsApp quotation request they only have to review and send, and the shop gets requests that are complete and unambiguous.

## Positioning

**In-house glassware manufacturing and glass blowing.** The business makes laboratory glassware and blows custom apparatus itself. Most traders in the New Anarkali market only resell. This is the claim a neighbouring supplier could not truthfully copy, so it should be stated plainly wherever it's relevant. Lead times, repairs and capacity are not confirmed and must not be invented.

**Confirmed services (client, 2026-12-03):** glassware manufacturing; glass blowing manufacturing; general order supplier; Quick Fit glassware; laboratory equipment and scientific instruments. The source of truth in code is `services` in `src/config/siteConfig.js`.

## Operating Context

- Pricing happens over WhatsApp. The owner quotes prices and availability in the chat, and the order, payment and delivery are agreed there. There is no online checkout or payment.
- Buyers often work from a printed or spreadsheet requisition list. They search for specific items and need to see size and specification before they commit.
- Office: Afzal Center, Basement, Office B-5, Abkari Road, New Anarkali, Lahore, Pakistan. Contact person: M. Farooq. Email: farooqmughallhr@gmail.com (all confirmed; see `src/config/siteConfig.js`).
- Customer enquiries from the contact form are saved to the database and handled in the admin panel. Until the backend is connected, the form opens the visitor's email app addressed to the business email.

## Capabilities and Constraints

**Quotation model (the owner's confirmed preference; replaces the priced-cart plan recorded earlier):**

- **No prices on the site.** No product prices are shown, and the cart shows no totals or calculations of any kind.
- **Quote Cart.** The cart is called "Quote Cart" (or "Request a Quote" where a verb fits better). Buyers can add multiple products, change quantities and remove products.
- **Multiple-product request.** The Quote Cart has a "Request Quotation via WhatsApp" button.
- **Single-product request.** Every product page has a "Request Quotation via WhatsApp" button. It sends a request for that product and the chosen quantity (and size where relevant) without going through the Quote Cart.
- **Pre-filled message.** In both flows WhatsApp opens with a message listing each product name and quantity (plus size where relevant), asking the owner to share prices and availability. The customer only reviews and sends it, with nothing to type.
- **Product codes are optional.** None exist yet. Include a code in the message only when a product has one; never require it.
- **No online checkout or payment gateway.**

**Stack:** React 18, Vite, Tailwind CSS 3, React Router 6, Framer Motion and lucide-react, deployed on Vercel.

**Backend (user decision, 2026-12-03): Supabase.** Postgres for products, categories, homepage content and enquiries; Supabase Auth for the owner's admin login (accounts must be listed in the `admins` table); Supabase Storage for images. Schema, row level security and seed are in `supabase/`; setup steps in `supabase/README.md`. Without the env keys the site falls back to the bundled catalogue in `src/data/products.js`.

**Open product facts (do not fabricate):**

- The catalogue holds the 14 product types on the shop's printed price list (2026-12-08), with sizes only. Prices, brands (other than the Pyrex test tube), material grades and product codes are not on the site.
- WhatsApp number, phone and opening hours. Never insert a placeholder number.
- Supabase project keys (the owner creates the project).
- Delivery areas and terms, minimum order, brands carried, year established, certifications.
- The scope of the glass-blowing service.

## Brand Commitments

- Name: **Farooq Scientific Traders**. Location line: **New Anarkali, Lahore, Pakistan**.
- Voice in the existing copy: plain, factual and honest. It states what is unconfirmed instead of guessing. Keep that honesty.
- No logo asset exists; the current favicon is a generated flask mark.
- The incumbent visual identity (teal palette, DM Serif Display + DM Sans, graduated-tick motif, glassware illustrations) is liked by the client and is to be refined, not replaced.

## Evidence on Hand

- There are no real photographs, testimonials, client lists or certifications. Do not fabricate any of them. Photography slots are documented in `public/images/README.md` and fall back to vector illustrations (`src/components/GlassArt.jsx`).
- Product pictures are original vector illustrations (`src/components/GlassArt.jsx`, keyed by product id), drawn for each item on the price list. They are not photographs of the shop's stock. Stand-in stock photos were removed on 2026-12-08 because they did not match the items.
- The catalogue is in 4 categories (Laboratory Glassware, Quick Fit Glassware, Laboratory Instruments & Equipment, Custom Glassware Manufacturing). Only Laboratory Glassware has products listed; the other three open an enquiry.

## Product Principles

1. **The request writes itself.** Every path ends in a complete, pre-filled WhatsApp quotation request, and the buyer never retypes what they already picked.
2. **Built for the list, not the browse.** Institutional buyers arrive with a list. Search, sizes, specs and quantity entry come before inspiration.
3. **Lead with what only this business does.** In-house glassware manufacturing and glass blowing are the differentiator, so give them real weight, not a footnote.
5. **The owner runs it.** Anything the owner needs to change (products, photos, categories, homepage text, enquiries) is editable in the admin panel.
4. **Never guess a fact.** Specs and business details are shown only once confirmed, and pricing lives in the owner's WhatsApp reply, never on the page.
