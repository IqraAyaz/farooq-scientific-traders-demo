// Data access layer. Swap the bodies for fetch('/api/products') when Express/MongoDB is ready.
import { categories, products } from '../data/products.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export const listCategories = () => categories;
export const getCategory = (id) => categories.find((c) => c.id === id);
export async function listProducts() { await wait(150); return products; }
export async function getProduct(id) { await wait(100); return products.find((p) => p.id === id) || null; }
