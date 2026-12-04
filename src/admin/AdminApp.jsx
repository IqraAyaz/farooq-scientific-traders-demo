import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AlertCircle, ExternalLink, FolderTree, Home, Inbox, Loader2, LogOut, Menu, Package, X } from 'lucide-react';
import { backendReady, supabase } from '../lib/supabase.js';
import { siteConfig } from '../config/siteConfig.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { Field, Icon, buttonClass } from '../components/ui.jsx';
import { isAdmin, signIn, signOut } from './api.js';
import Enquiries from './Enquiries.jsx';
import Products from './Products.jsx';
import ProductEdit from './ProductEdit.jsx';
import Categories from './Categories.jsx';
import Homepage from './Homepage.jsx';

const nav = [
  { to: 'enquiries', label: 'Enquiries', icon: Inbox },
  { to: 'products', label: 'Products', icon: Package },
  { to: 'categories', label: 'Categories', icon: FolderTree },
  { to: 'homepage', label: 'Homepage', icon: Home },
];

function useNoIndex() {
  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots'; m.content = 'noindex, nofollow';
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
}

function Shell({ children }) {
  return <div className="grid min-h-screen place-items-center bg-canvas px-5 py-16">{children}</div>;
}

function Setup() {
  return (
    <Shell>
      <div className="max-w-lg rounded-lg border border-line bg-white p-8">
        <h1 className="text-3xl">Admin panel not connected yet</h1>
        <p className="mt-3 text-muted">The admin panel needs the Supabase database. Follow <code className="rounded bg-paper px-1.5 py-0.5 text-sm">supabase/README.md</code>, then set <code className="rounded bg-paper px-1.5 py-0.5 text-sm">VITE_SUPABASE_URL</code> and <code className="rounded bg-paper px-1.5 py-0.5 text-sm">VITE_SUPABASE_ANON_KEY</code> and redeploy.</p>
        <Link to="/" className={buttonClass('secondary', 'mt-6')}>Back to the website</Link>
      </div>
    </Shell>
  );
}

function Login({ notAdmin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(notAdmin ? 'This account is not an admin. Ask the site owner to add it.' : '');
  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) { setError('Enter your email and password.'); return; }
    setBusy(true); setError('');
    try { await signIn(email.trim(), password); }
    catch (err) { setError(/invalid/i.test(err.message) ? 'Email or password is incorrect.' : 'Could not sign in. Check your connection and try again.'); }
    finally { setBusy(false); }
  };
  return (
    <Shell>
      <form onSubmit={submit} noValidate className="w-full max-w-sm rounded-lg border border-line bg-white p-8 shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-stronger">{siteConfig.name}</p>
        <h1 className="mt-2 text-3xl">Admin sign in</h1>
        <div className="mt-6 space-y-4">
          <Field id="a-email" type="email" label="Email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} />
          <Field id="a-password" type="password" label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} />
        </div>
        {error && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-danger"><Icon as={AlertCircle} size={18} className="mt-0.5 shrink-0" />{error}</p>}
        <button type="submit" disabled={busy} className={buttonClass('dark', 'mt-6 w-full')}>{busy && <Icon as={Loader2} className="animate-spin" />}Sign in</button>
        {notAdmin && <button type="button" onClick={signOut} className="mt-3 w-full text-sm text-brand underline underline-offset-4">Sign out</button>}
      </form>
    </Shell>
  );
}

function Sidebar({ email, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <p className="font-display text-xl text-white">Farooq</p>
        <p className="text-[0.625rem] font-semibold uppercase tracking-[0.26em] text-mint">Admin panel</p>
      </div>
      <nav aria-label="Admin" className="flex-1 px-3">
        <ul className="space-y-1">
          {nav.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} onClick={onNavigate} className={({ isActive }) => `flex min-h-[44px] items-center gap-3 rounded px-3 text-sm font-medium transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-mint/90 hover:bg-white/5 hover:text-white'}`}>
                <Icon as={n.icon} size={18} />{n.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-1 border-t border-mint/10 px-3 py-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center gap-3 rounded px-3 text-sm text-mint/90 hover:bg-white/5 hover:text-white"><Icon as={ExternalLink} size={18} />View website</a>
        <button type="button" onClick={signOut} className="flex min-h-[44px] w-full items-center gap-3 rounded px-3 text-left text-sm text-mint/90 hover:bg-white/5 hover:text-white"><Icon as={LogOut} size={18} />Sign out</button>
        <p className="truncate px-3 pt-2 text-xs text-mint/60" title={email}>{email}</p>
      </div>
    </div>
  );
}

function Panel({ session }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const email = session.user.email;
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="on-dark sticky top-0 hidden h-screen bg-deep lg:block"><Sidebar email={email} /></aside>
      <div className="on-dark sticky top-0 z-30 flex h-14 items-center justify-between bg-deep px-4 lg:hidden">
        <p className="font-display text-lg text-white">Farooq <span className="font-sans text-xs uppercase tracking-[0.2em] text-mint">Admin</span></p>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="admin-nav" aria-label={open ? 'Close menu' : 'Open menu'} className="grid h-11 w-11 place-items-center rounded text-white hover:bg-white/10"><Icon as={open ? X : Menu} /></button>
      </div>
      {open && <div id="admin-nav" className="on-dark fixed inset-x-0 bottom-0 top-14 z-30 bg-deep lg:hidden"><Sidebar email={email} onNavigate={() => setOpen(false)} /></div>}
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <Routes>
          <Route index element={<Navigate to="enquiries" replace />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductEdit />} />
          <Route path="products/:id" element={<ProductEdit />} />
          <Route path="categories" element={<Categories />} />
          <Route path="homepage" element={<Homepage />} />
          <Route path="*" element={<Navigate to="enquiries" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function AdminApp() {
  usePageMeta(`Admin | ${siteConfig.name}`, 'Admin panel');
  useNoIndex();
  const [session, setSession] = useState(undefined); // undefined = checking
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    if (!backendReady) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setAdmin(null); return; }
    let live = true;
    isAdmin(session.user.id).then((ok) => live && setAdmin(ok)).catch(() => live && setAdmin(false));
    return () => { live = false; };
  }, [session]);

  if (!backendReady) return <Setup />;
  if (session === undefined || (session && admin === null)) {
    return <Shell><p role="status" className="flex items-center gap-2 text-muted"><Icon as={Loader2} className="animate-spin" />Loading…</p></Shell>;
  }
  if (!session || !admin) return <Login notAdmin={Boolean(session) && admin === false} />;
  return <Panel session={session} />;
}
