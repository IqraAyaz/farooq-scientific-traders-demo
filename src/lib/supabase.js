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
