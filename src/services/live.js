// Keeps open pages in step with the database, so a change made in the admin panel shows on the website
// straight away (and the other way round) without anyone reloading. Needs the tables to be in the
// "supabase_realtime" publication: see the "Live updates" block in supabase/schema.sql.
import { supabase } from '../lib/supabase.js';
import { reloadCatalog } from './products.js';
import { reloadContent } from './content.js';

const later = (fn, ms) => { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };
let started = false;

export function startLiveUpdates() {
  if (!supabase || started) return;
  started = true;
  const catalog = later(() => reloadCatalog().catch(() => {}), 300);
  const content = later(() => reloadContent().catch(() => {}), 300);
  supabase.channel('site-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, catalog)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, catalog)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'site_content' }, content)
    .subscribe();
  // A phone that slept, or a laptop that lost its connection, may have missed events: catch up when the page is back.
  const catchUp = () => { if (document.visibilityState === 'visible') { catalog(); content(); } };
  document.addEventListener('visibilitychange', catchUp);
  window.addEventListener('online', catchUp);
}
