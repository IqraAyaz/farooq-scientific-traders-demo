import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const KEY = 'fst.quote.v1';
const QuoteContext = createContext(null);

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((i) => i && typeof i.id === 'string' && typeof i.name === 'string' && Number.isInteger(i.qty) && i.qty > 0)
      .map((i) => ({ id: i.id, name: i.name, code: typeof i.code === 'string' ? i.code : '', sizes: Array.isArray(i.sizes) ? i.sizes : [], size: i.size || '', qty: Math.min(i.qty, 9999) }));
  } catch {
    return [];
  }
}

export function QuoteProvider({ children }) {
  const [items, setItems] = useState(load);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage blocked: list lives in memory only */ }
  }, [items]);

  const add = useCallback((p, { qty = 1, size = '' } = {}) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === p.id);
      if (found) return prev.map((i) => (i.id === p.id ? { ...i, qty: Math.min(i.qty + qty, 9999), size: size || i.size } : i));
      return [...prev, { id: p.id, name: p.name, code: p.code || '', sizes: p.sizes || [], size, qty }];
    });
    setNotice(`${p.name} added to your Quote Cart`);
  }, []);
  const update = useCallback((id, patch) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i))), []);
  const remove = useCallback((id) => { setItems((prev) => prev.filter((i) => i.id !== id)); setNotice('Item removed from your Quote Cart'); }, []);
  const clear = useCallback(() => { setItems([]); setNotice('Quote Cart cleared'); }, []);

  const value = useMemo(() => ({ items, count: items.length, notice, add, update, remove, clear }), [items, notice, add, update, remove, clear]);
  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export const useQuote = () => useContext(QuoteContext);
