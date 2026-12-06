-- =====================================================================
-- Farooq Scientific Traders: database schema for Supabase
-- Run once in Supabase Dashboard > SQL Editor (safe to re-run).
-- Then run supabase/seed.sql to load the starting catalogue.
-- =====================================================================

-- ---------- Admins ----------
-- A user can sign in to /admin only if their auth user id is listed here.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Catalogue ----------
create table if not exists public.categories (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  label text not null check (char_length(label) between 1 and 80),
  blurb text not null default '' check (char_length(blurb) <= 240),
  image_url text,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key check (id ~ '^[a-z0-9-]+$'),           -- URL slug
  name text not null check (char_length(name) between 1 and 160),
  code text check (code is null or char_length(code) <= 60), -- optional product code
  category_id text references public.categories (id) on update cascade on delete set null,
  summary text not null default '' check (char_length(summary) <= 400),
  description text not null default '' check (char_length(description) <= 5000),
  sizes text[] not null default '{}',
  specs jsonb not null default '[]'::jsonb,                  -- [["Material","Borosilicate glass"], ...]
  images text[] not null default '{}',                       -- public URLs, first is the cover
  featured boolean not null default false,
  published boolean not null default true,
  is_sample boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products (category_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();

-- ---------- Editable site content (homepage text, images, featured products) ----------
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- Customer requests: contact-form messages and WhatsApp quotation requests ----------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  organisation text check (organisation is null or char_length(organisation) <= 160),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' and char_length(email) <= 200),
  phone text check (phone is null or char_length(phone) <= 30),
  topic text check (topic is null or char_length(topic) <= 40),
  message text not null check (char_length(message) between 10 and 5000),
  quote_items jsonb not null default '[]'::jsonb,            -- Quote Cart contents at the time of sending
  status text not null default 'new' check (status in ('new', 'in_progress', 'done', 'spam')),
  admin_notes text not null default ''
);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);

-- WhatsApp quotation requests are saved here too (source = 'whatsapp') so the owner can track them in the
-- admin panel. Those customers give no email address, so email may be empty. Safe to run again.
alter table public.enquiries add column if not exists source text not null default 'contact';
alter table public.enquiries drop constraint if exists enquiries_source_check;
alter table public.enquiries add constraint enquiries_source_check check (source in ('contact', 'whatsapp'));
alter table public.enquiries alter column email drop not null;
-- The address may not contain characters that could add headers to the owner's "Reply by email" link (? & # / , ; < > " %).
-- NOT VALID: enforced for every new or changed row without failing on older rows.
alter table public.enquiries drop constraint if exists enquiries_email_check;
alter table public.enquiries add constraint enquiries_email_check
  check (email is null or (email ~* '^[^@\s?&#/,;<>"%]+@[^@\s?&#/,;<>"%]+\.[^@\s?&#/,;<>"%]{2,}$' and char_length(email) <= 200)) not valid;

-- ---------- Spam protection for the public enquiry form ----------
-- The website's key is public, so anyone can send requests straight to the API and skip the form's own checks.
-- 1) The cart list must be a JSON array of at most 100 items and 32 KB.
alter table public.enquiries drop constraint if exists enquiries_quote_items_check;
alter table public.enquiries add constraint enquiries_quote_items_check
  check (jsonb_typeof(quote_items) = 'array' and jsonb_array_length(quote_items) <= 100 and octet_length(quote_items::text) <= 32768) not valid;

-- 2) A salted one-way hash of the sender's IP address (never the address itself), filled in by the trigger below.
--    The salt lives in the "private" schema, which the website's API cannot reach.
alter table public.enquiries add column if not exists client_hash text;
create index if not exists enquiries_client_hash_idx on public.enquiries (client_hash, created_at desc);
create schema if not exists private;
create table if not exists private.enquiry_salt (id boolean primary key default true check (id), salt text not null default gen_random_uuid()::text);
alter table private.enquiry_salt enable row level security; -- no policies: only the trigger below (run as the table owner) can read it
insert into private.enquiry_salt (id) values (true) on conflict (id) do nothing;
revoke all on schema private from public, anon, authenticated;
revoke all on private.enquiry_salt from public, anon, authenticated;

-- 3) At most 5 requests per sender per 10 minutes and 200 in total per hour.
--    * The sender is identified ONLY by the "cf-connecting-ip" header, which Cloudflare (in front of Supabase) sets itself and
--      overwrites if a client sends one. "x-forwarded-for" is deliberately not used: a client can put anything in it, which
--      would let an attacker dodge the per-sender limit. If the header is missing, no per-sender limit applies.
--    * The hourly total is a hard cap that keeps the inbox usable. Its trade-off: a flood spread over many addresses could
--      fill it and make the form show "could not send" for up to an hour (the page still offers WhatsApp, phone and email).
--      If that ever happens, add a CAPTCHA check (e.g. Cloudflare Turnstile in a Supabase Edge Function).
--    SECURITY DEFINER because visitors may insert but not read enquiries.
create or replace function public.enquiry_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  headers json;
  ip text;
begin
  begin
    headers := nullif(current_setting('request.headers', true), '')::json;
  exception when others then
    headers := null;
  end;
  ip := nullif(btrim(coalesce(headers->>'cf-connecting-ip', '')), '');
  new.client_hash := case when ip is null then null
    else encode(sha256(convert_to((select salt from private.enquiry_salt) || ip, 'UTF8')), 'hex') end;

  if (select count(*) from public.enquiries where created_at > now() - interval '1 hour') >= 200 then
    raise exception 'Too many requests right now. Please try again later.' using errcode = 'P0001';
  end if;
  if new.client_hash is not null
     and (select count(*) from public.enquiries where client_hash = new.client_hash and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'Too many requests from your connection. Please wait a few minutes and try again.' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.enquiry_guard() from public, anon, authenticated;
drop trigger if exists enquiries_guard on public.enquiries;
create trigger enquiries_guard before insert on public.enquiries for each row execute function public.enquiry_guard();

-- ---------- Row level security ----------
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_content enable row level security;
alter table public.enquiries enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);
drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read published products" on public.products;
create policy "public read published products" on public.products for select using (published or public.is_admin());
drop policy if exists "admin write products" on public.products;
create policy "admin write products" on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read content" on public.site_content;
create policy "public read content" on public.site_content for select using (true);
drop policy if exists "admin write content" on public.site_content;
create policy "admin write content" on public.site_content for all using (public.is_admin()) with check (public.is_admin());

-- Anyone may submit an enquiry (new status only); only admins can read or change them.
drop policy if exists "public submit enquiry" on public.enquiries;
create policy "public submit enquiry" on public.enquiries for insert to anon, authenticated
  with check (status = 'new' and admin_notes = '');
drop policy if exists "admin manage enquiries" on public.enquiries;
create policy "admin manage enquiries" on public.enquiries for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Table permissions for the website's API ----------
-- Newer Supabase projects do not give the API roles access to new tables automatically, so it is granted here.
-- The row level security rules above still decide which rows each visitor can read or change.
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.site_content to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.site_content to authenticated;
-- Visitors may fill in only these columns. They cannot choose the id, date, status, notes or sender hash.
revoke insert on public.enquiries from anon, authenticated;
grant insert (name, organisation, email, phone, topic, message, quote_items, source) on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant select on public.admins to authenticated;

-- ---------- Live updates ----------
-- Lets open pages (the website and the admin panel) hear about changes straight away instead of at the next page load.
-- Safe to run again. Skipped silently where the realtime publication does not exist.
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['products', 'categories', 'site_content', 'enquiries'] loop
      if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end $$;

-- ---------- Image storage ----------
-- Only photos, at most 5 MB each (the admin panel already shrinks every photo to a WebP well under this).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Pictures are served from their public web address, which needs no policy. A policy that lets everyone read the bucket
-- would also let anyone list every file in it, so reading (listing, deleting) is for admins only.
drop policy if exists "public read site images" on storage.objects;
drop policy if exists "admin read site images" on storage.objects;
create policy "admin read site images" on storage.objects for select using (bucket_id = 'site-images' and public.is_admin());
-- Uploads only into the three folders the admin panel uses.
drop policy if exists "admin upload site images" on storage.objects;
create policy "admin upload site images" on storage.objects for insert
  with check (bucket_id = 'site-images' and public.is_admin() and (storage.foldername(name))[1] in ('products', 'homepage', 'categories'));
drop policy if exists "admin update site images" on storage.objects;
create policy "admin update site images" on storage.objects for update
  using (bucket_id = 'site-images' and public.is_admin())
  with check (bucket_id = 'site-images' and public.is_admin() and (storage.foldername(name))[1] in ('products', 'homepage', 'categories'));
drop policy if exists "admin delete site images" on storage.objects;
create policy "admin delete site images" on storage.objects for delete using (bucket_id = 'site-images' and public.is_admin());
