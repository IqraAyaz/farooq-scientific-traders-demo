// Admin data access. Every write is also enforced server-side by row level security (supabase/schema.sql).
// In local preview mode (see lib/supabase.js) the same functions work on sample data from preview.js.
import { IMAGE_BUCKET, adminPreview, supabase } from '../lib/supabase.js';
import { reloadCatalog } from '../services/products.js';
import * as preview from './preview.js';
import { prepareImage } from './image.js';

const must = ({ data, error }) => { if (error) throw error; return data; };

export const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 80);

// ---------- Auth ----------
export async function signIn(email, password) {
  must(await supabase.auth.signInWithPassword({ email, password }));
}
export const signOut = () => supabase.auth.signOut();
export async function isAdmin(userId) {
  const data = must(await supabase.from('admins').select('user_id').eq('user_id', userId).maybeSingle());
  return Boolean(data);
}

// ---------- Enquiries ----------
export const listEnquiries = adminPreview ? preview.listEnquiries : async () => must(await supabase.from('enquiries').select('*').order('created_at', { ascending: false }).limit(500));
export const updateEnquiry = adminPreview ? preview.updateEnquiry : async (id, patch) => must(await supabase.from('enquiries').update(patch).eq('id', id).select().single());
export const deleteEnquiry = adminPreview ? preview.deleteEnquiry : async (id) => must(await supabase.from('enquiries').delete().eq('id', id));

// ---------- Categories ----------
export const listCategoriesAdmin = adminPreview ? preview.listCategoriesAdmin : async () => must(await supabase.from('categories').select('*').order('sort').order('label'));
export async function saveCategory(row, isNew) {
  if (adminPreview) return preview.saveCategory(row, isNew);
  const q = isNew ? supabase.from('categories').insert(row) : supabase.from('categories').update(row).eq('id', row.id);
  must(await q);
  reloadCatalog().catch(() => {});
}
export async function deleteCategory(id) {
  if (adminPreview) return preview.deleteCategory(id);
  must(await supabase.from('categories').delete().eq('id', id));
  reloadCatalog().catch(() => {});
}

// ---------- Products ----------
export const listProductsAdmin = adminPreview ? preview.listProductsAdmin : async () => must(await supabase.from('products').select('*').order('sort').order('name'));
export const getProductAdmin = adminPreview ? preview.getProductAdmin : async (id) => must(await supabase.from('products').select('*').eq('id', id).maybeSingle());
export async function saveProduct(row, originalId) {
  if (adminPreview) return preview.saveProduct(row, originalId);
  const q = originalId ? supabase.from('products').update(row).eq('id', originalId) : supabase.from('products').insert(row);
  must(await q);
  reloadCatalog().catch(() => {});
}
export async function deleteProduct(id) {
  if (adminPreview) return preview.deleteProduct(id);
  must(await supabase.from('products').delete().eq('id', id));
  reloadCatalog().catch(() => {});
}

// ---------- Images ----------

/** Uploads one photo of any size (see image.js: it is shrunk first) and returns its public URL. */
export async function uploadImage(file, folder) {
  const photo = await prepareImage(file);
  if (adminPreview) return URL.createObjectURL(photo);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${photo.type === 'image/webp' ? 'webp' : 'jpg'}`;
  must(await supabase.storage.from(IMAGE_BUCKET).upload(path, photo, { cacheControl: '31536000', contentType: photo.type }));
  return supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

