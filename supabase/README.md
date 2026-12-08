# Backend setup (Supabase)

The website reads its products, categories and homepage text from Supabase, saves contact-form
enquiries there, and the admin panel at `/admin` edits all of it. Until this is set up the site
runs on the built-in catalogue (`src/data/products.js`), and the contact form opens the visitor's email app instead.

## 1. Create the project (free plan is enough)
1. Sign up at https://supabase.com and create a new project. Pick the region closest to Pakistan
   (for example Mumbai, `ap-south-1`). Save the database password somewhere safe.

## 2. Create the tables
1. Supabase Dashboard > **SQL Editor** > New query.
2. Paste all of `supabase/schema.sql`, run it.
3. New query, paste `supabase/seed.sql`, run it. This loads the 4 categories and the 14 products
   from the shop's price list. If an earlier version of the seed was run, it also removes the old placeholder products.

## 3. Create the owner's admin login
1. Dashboard > **Authentication** > Users > **Add user** > Create new user.
   Use the owner's email and a strong password. Tick "Auto confirm user".
2. Copy that user's **UID**, then in the SQL Editor run:
   ```sql
   insert into public.admins (user_id) values ('PASTE-THE-UID-HERE');
   ```
   Repeat for any other staff account. Only accounts listed in `admins` can use the panel.
3. Dashboard > Authentication > Sign In / Providers: turn **off** "Allow new users to sign up",
   so nobody else can create an account.

## 4. Connect the website
1. Dashboard > **Project Settings** > **API**: copy the Project URL and the `anon` `public` key.
2. Vercel > the project > Settings > **Environment Variables**: add
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (newer projects call it the publishable key; the name
   `VITE_SUPABASE_PUBLISHABLE_KEY` works too) with those values, then **Redeploy**.
3. For local development, copy `.env.example` to `.env.local` and fill in the same values.

The anon key is meant to be public. The rules in `schema.sql` (row level security) allow visitors
only to read published products and to submit enquiries; everything else requires an admin login.

## Updating an existing database
When `schema.sql` changes, paste the whole file into the SQL Editor and run it again. It is safe to
repeat and never deletes data. (Needed for WhatsApp quotation requests to be saved in the admin panel, and on newer
Supabase projects for the table permissions near the end of the file.)

**Security hardening (pre-launch audit).** Running the current `schema.sql` also:
- limits what a visitor can write to `enquiries` (only the form's own columns), caps a customer's cart at 100 items and 32 KB,
  and rejects email addresses containing `? & # / , ; < > " %`;
- allows at most 5 requests per sender per 10 minutes and 200 in total per hour (a rejected request shows the contact form's
  normal "could not send" message, with the "email us instead" link). The sender is identified only by the `cf-connecting-ip`
  header that Cloudflare sets in front of Supabase (a client-supplied `x-forwarded-for` is ignored because it can be faked);
  only a salted one-way hash of the address is stored, never the address. Known limit: a flood spread over many addresses can
  use up the hourly 200 and make the form show "could not send" for up to an hour. If that ever happens, add a CAPTCHA check
  (for example Cloudflare Turnstile in a Supabase Edge Function);
- limits the `site-images` bucket to WebP, JPEG and PNG files of at most 5 MB, uploaded into `products/`, `homepage/` or
  `categories/`, and stops anonymous visitors from listing the bucket. Pictures still load from their public addresses.

Live updates (a change in the admin panel appearing on the open website straight away, and new customer
requests appearing in the admin panel) come from the "Live updates" block of `schema.sql`, so run the file
once after pulling this change.

## 5. Check it works
- Open `/admin`, sign in, and add a test product. It appears on `/products` straight away.
- Send a message from `/contact`. It appears under **Requests** in the admin panel.
- On a product page, press "Request Quotation via WhatsApp". WhatsApp opens, and the request also appears
  under **Requests** (marked WhatsApp) so you can mark it done.

## Updating the starting data
`supabase/seed.sql` is generated from `src/data/products.js` by `node scripts/make-seed.mjs`.
Once the owner manages products in the admin panel, the database is the source of truth.
