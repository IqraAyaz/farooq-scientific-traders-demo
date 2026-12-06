// Local admin preview: sample data held in memory, nothing is saved, a page reload resets it.
// Used only when `adminPreview` is true (npm run dev with no Supabase). Row shapes match supabase/schema.sql.
import { categories, products } from '../data/products.js';

let db; // built on first use, so the production build can drop this whole file
const store = () => (db ||= {
  categories: categories.map((c, i) => ({ id: c.id, label: c.label, blurb: c.blurb || '', image_url: null, sort: i })),
  products: products.map((p, i) => ({
    id: p.id, name: p.name, code: p.code || null, category_id: p.category, summary: p.summary || '', description: '',
    sizes: p.sizes || [], specs: p.specs || [], images: p.image ? [p.image] : [],
    featured: i < 3, published: i !== products.length - 1, is_sample: true, sort: i, // three featured and one hidden, so every state shows
  })),
  enquiries: [
    {
      id: 'sample-4', source: 'whatsapp', created_at: '2026-12-05T16:20:00Z', name: 'Sample School (WhatsApp)', organisation: 'Sample Government College',
      email: null, phone: null, topic: 'quote', status: 'new', admin_notes: '',
      message: 'Hello, I would like a quotation for the following:\n\n1. Griffin beaker, low form, 250 ml: qty 24\n2. Burette with stopcock, size to be confirmed: qty 10\n3. Test tubes, rimmed, size to be confirmed: qty 100\n\nPlease share the prices and availability.',
      quote_items: [
        { id: 'griffin-beaker', name: 'Griffin beaker, low form', code: null, size: '250 ml', qty: 24 },
        { id: 'burette', name: 'Burette with stopcock', code: null, size: null, qty: 10 },
        { id: 'test-tubes', name: 'Test tubes, rimmed', code: null, size: null, qty: 100 },
      ],
    },
    {
      id: 'sample-5', source: 'whatsapp', created_at: '2026-12-01T11:05:00Z', name: 'WhatsApp customer', organisation: null,
      email: null, phone: null, topic: 'quote', status: 'done', admin_notes: 'Sample note: quote sent, waiting for their order.',
      message: 'Hello, I would like a quotation for the following:\n\n1. Conical flask (Erlenmeyer), narrow neck, 500 ml: qty 6\n\nPlease share the prices and availability.',
      quote_items: [{ id: 'conical-flask', name: 'Conical flask (Erlenmeyer), narrow neck', code: null, size: '500 ml', qty: 6 }],
    },
    {
      id: 'sample-1', created_at: '2026-12-04T10:15:00Z', name: 'Sample Customer A', organisation: 'Sample School Laboratory',
      email: 'customer.a@example.com', phone: null, topic: 'quote', status: 'new', admin_notes: '',
      message: 'Sample enquiry: please quote for the glassware in my list.',
      quote_items: [
        { id: 'griffin-beaker', name: 'Griffin beaker, low form', code: null, size: '250 ml', qty: 12 },
        { id: 'conical-flask', name: 'Conical flask (Erlenmeyer), narrow neck', code: null, size: null, qty: 20 },
      ],
    },
    {
      id: 'sample-2', created_at: '2026-12-02T08:40:00Z', name: 'Sample Customer B', organisation: 'Sample Research Lab',
      email: 'customer.b@example.com', phone: '0300 1234567', topic: 'glass-blowing', status: 'in_progress', admin_notes: 'Sample note: waiting for the drawing.',
      message: 'Sample enquiry: we need a custom distillation head made to our drawing.', quote_items: [],
    },
    {
      id: 'sample-3', created_at: '2026-11-28T13:05:00Z', name: 'Sample Customer C', organisation: null,
      email: 'customer.c@example.com', phone: null, topic: null, status: 'done', admin_notes: '',
      message: 'Sample enquiry: what are your shop timings?', quote_items: [],
    },
  ],
});

const copy = (v) => structuredClone(v);
const bySort = (name) => (a, b) => a.sort - b.sort || a[name].localeCompare(b[name]);
const duplicate = () => Object.assign(new Error('duplicate key'), { code: '23505' }); // same code Postgres returns

/** Inserts or updates one row; `originalId` is null for a new row. */
function upsert(table, row, originalId) {
  const rows = store()[table];
  if (row.id !== originalId && rows.some((r) => r.id === row.id)) throw duplicate();
  const at = rows.findIndex((r) => r.id === originalId);
  if (at === -1) rows.push(copy(row));
  else rows[at] = { ...rows[at], ...copy(row) };
}
const drop = (table, id) => { store()[table] = store()[table].filter((r) => r.id !== id); };

export const listEnquiries = async () => copy(store().enquiries);
export async function updateEnquiry(id, patch) {
  const row = store().enquiries.find((r) => r.id === id);
  Object.assign(row, patch);
  return copy(row);
}
export const deleteEnquiry = async (id) => drop('enquiries', id);

export const listCategoriesAdmin = async () => copy(store().categories).sort(bySort('label'));
export const saveCategory = async (row, isNew) => upsert('categories', row, isNew ? null : row.id);
export async function deleteCategory(id) {
  drop('categories', id);
  store().products.forEach((p) => { if (p.category_id === id) p.category_id = null; });
}

export const listProductsAdmin = async () => copy(store().products).sort(bySort('name'));
export const getProductAdmin = async (id) => copy(store().products.find((p) => p.id === id) || null);
export const saveProduct = async (row, originalId) => upsert('products', row, originalId || null);
export const deleteProduct = async (id) => drop('products', id);
