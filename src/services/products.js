// Catalogue data layer. Reads from Supabase when it is configured, otherwise from the bundled
// sample data in src/data/products.js, so the site always renders.
import { useSyncExternalStore } from 'react';
import { categories as staticCategories, products as staticProducts } from '../data/products.js';
import { supabase } from '../lib/supabase.js';

/** DB row -> the shape the site components use (matches src/data/products.js). */
export const fromRow = (r) => ({
  id: r.id, name: r.name, code: r.code || '', category: r.category_id || '', summary: r.summary || '',
  description: r.description || '', sizes: r.sizes || [], specs: Array.isArray(r.specs) ? r.specs : [],
  images: r.images || [], image: r.images?.[0] || undefined, featured: !!r.featured,
  published: r.published !== false, isSample: !!r.is_sample, sort: r.sort ?? 0,
});
export const fromCategoryRow = (r) => ({ id: r.id, label: r.label, blurb: r.blurb || '', image: r.image_url || null, sort: r.sort ?? 0 });

// With a backend configured, start empty (never show sample data as if it were the live catalogue).
let state = supabase
  ? { categories: [], products: [], source: 'database', loaded: false, error: null }
  : { categories: staticCategories, products: staticProducts, source: 'static', loaded: true, error: null };
const subs = new Set();
const emit = (next) => { state = { ...state, ...next }; subs.forEach((f) => f()); };

let pending = null;
/** Loads the catalogue once per page load (call reloadCatalog() after admin edits). */
export function loadCatalog() {
  if (!supabase) return Promise.resolve(state);
  if (pending) return pending;
  pending = Promise.all([
    supabase.from('categories').select('*').order('sort').order('label'),
    supabase.from('products').select('*').eq('published', true).order('sort').order('name'),
  ]).then(([c, p]) => {
    if (c.error || p.error) throw c.error || p.error;
    emit({ categories: c.data.map(fromCategoryRow), products: p.data.map(fromRow), source: 'database', loaded: true, error: null });
    return state;
  }).catch((error) => {
    pending = null; // allow a retry
    emit({ loaded: true, error: state.products.length ? null : error }); // a failed refresh keeps what is already on screen
    throw error;
  });
  return pending;
}
export const reloadCatalog = () => { pending = null; return loadCatalog(); };

const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const snapshot = () => state;

/** Reactive catalogue for components: re-renders when the database copy arrives. */
export function useCatalog() {
  const s = useSyncExternalStore(subscribe, snapshot);
  return s;
}

/** Reactive product list for pages: it re-renders as soon as the catalogue changes (see services/live.js). */
export function useProducts() {
  const s = useCatalog();
  const has = s.products.length > 0;
  return { data: s.loaded && (has || !s.error) ? s.products : null, loading: !s.loaded, error: s.loaded && !has ? s.error : null, retry: () => reloadCatalog().catch(() => {}) };
}

export const listCategories = () => state.categories;
export const getCategory = (id) => state.categories.find((c) => c.id === id);
export async function listProducts() { await loadCatalog(); return state.products; }
export async function getProduct(id) { await loadCatalog(); return state.products.find((p) => p.id === id) || null; }

// Start fetching as soon as the app boots.
if (supabase) loadCatalog().catch(() => {});
