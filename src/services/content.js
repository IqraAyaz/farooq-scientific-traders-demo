// Editable site content. Defaults live here; values saved in the admin panel (site_content table) override them.
import { useEffect, useSyncExternalStore } from 'react';
import { supabase } from '../lib/supabase.js';
import { photos } from '../data/imagery.js';

export const contentDefaults = {
  home: {
    heroEyebrow: 'Glassware manufacturers & laboratory suppliers',
    heroTitle: 'Laboratory glassware, made in-house in Lahore',
    heroEmphasis: 'made in-house',
    heroLede: 'We manufacture and blow scientific glassware, and supply Quick Fit glassware, laboratory equipment and instruments to educational, pharmaceutical, industrial and textile laboratories.',
    heroImage: photos.hero || '',
    gbTitle: 'Made and blown by our own glass blowers.',
    gbEmphasis: 'our own glass blowers.',
    gbLede: 'Most traders only resell. We manufacture laboratory glassware and blow special apparatus ourselves, so items the standard catalogue does not cover can be made to your drawing, sample or description.',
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
  const { error } = await supabase.from('site_content').upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw error;
  await reloadContent();
}
