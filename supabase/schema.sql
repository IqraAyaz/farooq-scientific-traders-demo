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
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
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
alter table public.enquiries drop constraint if exists enquiries_email_check;
alter table public.enquiries add constraint enquiries_email_check
  check (email is null or (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' and char_length(email) <= 200));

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
grant insert on public.enquiries to anon, authenticated;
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
insert into storage.buckets (id, name, public) values ('site-images', 'site-images', true)
on conflict (id) do nothing;

drop policy if exists "public read site images" on storage.objects;
create policy "public read site images" on storage.objects for select using (bucket_id = 'site-images');
drop policy if exists "admin upload site images" on storage.objects;
create policy "admin upload site images" on storage.objects for insert with check (bucket_id = 'site-images' and public.is_admin());
drop policy if exists "admin update site images" on storage.objects;
create policy "admin update site images" on storage.objects for update using (bucket_id = 'site-images' and public.is_admin());
drop policy if exists "admin delete site images" on storage.objects;
create policy "admin delete site images" on storage.objects for delete using (bucket_id = 'site-images' and public.is_admin());
