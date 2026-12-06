import { createClient } from '@supabase/supabase-js';

// Set VITE_SUPABASE_URL and the key in .env.local (dev) and in Vercel > Project > Settings > Environment Variables.
// The anon key is public by design: row level security in supabase/schema.sql protects the data.
const url = import.meta.env.VITE_SUPABASE_URL;
// Supabase calls this key "anon" (older projects) or "publishable" (newer ones). Both are public and work the same.
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = url && key ? createClient(url, key) : null;
export const backendReady = Boolean(supabase);
// Admin preview with sample data: only under `npm run dev` with no database. Always false in a production build.
export const adminPreview = import.meta.env.DEV && !backendReady;
export const IMAGE_BUCKET = 'site-images';

// A password-reset link opens /admin with its result in the address after the "#". The admin screens load later (and the
// library clears the address), so it is read here, once, at start-up.
const linkParams = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.hash.replace(/^#/, ''));
export const recoveryLink = {
  active: linkParams.get('type') === 'recovery' && Boolean(linkParams.get('access_token')),
  error: linkParams.get('error_code') || linkParams.get('error') || null, // e.g. otp_expired when the link is old or already used
};
