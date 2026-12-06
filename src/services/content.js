// Editable site content. Defaults live here; values saved in the admin panel (site_content table) override them.
import { useEffect, useSyncExternalStore } from 'react';
import { adminPreview, supabase } from '../lib/supabase.js';
import { photos } from '../data/imagery.js';

export const contentDefaults = {
  home: {
    heroEyebrow: 'Glassware manufacturers & laboratory suppliers',
    heroTitle: 'Lab glassware, made in Lahore',
    heroEmphasis: '',
    heroLede: 'Equipment for every lab. Send one list, get one quote.',
    heroImage: photos.hero || '',
    gbTitle: 'Custom glass blowing',
    gbEmphasis: '',
    gbLede: 'Can’t find it in the catalogue? We blow it to your drawing or sample.',
    gbImage: photos.glassblowing || '',
    aboutImage: photos.about || '',
    notice: '',
  },
};

let store = { ...contentDefaults };
let loaded = !supabase;
const subs = new Set();
let pending = null;

export function loadContent() {
  if (!supabase || pending) return pending || Promise.resolve(store);
  pending = supabase.from('site_content').select('key,value').then(({ data, error }) => {
    if (error) throw error;
    const next = { ...contentDefaults };
    for (const row of data || []) next[row.key] = { ...(contentDefaults[row.key] || {}), ...row.value };
    store = next;
    loaded = true;
    subs.forEach((f) => f());
    return store;
  }).catch((e) => { loaded = true; subs.forEach((f) => f()); throw e; });
  return pending;
}
export const reloadContent = () => { pending = null; return loadContent(); };

/** Content for one key (e.g. 'home'), defaults first, saved values once loaded. */
export function useContent(key) {
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => store);
  useEffect(() => { if (!loaded) loadContent().catch(() => {}); }, []);
  return s[key] || {};
}

export async function saveContent(key, value) {
  if (adminPreview) { // memory only: lasts until the page reloads
    store = { ...store, [key]: value };
    subs.forEach((f) => f());
    return;
  }
  const { error } = await supabase.from('site_content').upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw error;
  await reloadContent();
}
