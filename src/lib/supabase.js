import { createClient } from '@supabase/supabase-js';

// Set these in .env.local (dev) and in Vercel > Project > Settings > Environment Variables.
// The anon key is public by design: row level security in supabase/schema.sql protects the data.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;
export const backendReady = Boolean(supabase);
export const IMAGE_BUCKET = 'site-images';
