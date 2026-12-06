import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AlertCircle, ExternalLink, FolderTree, Home, Inbox, LayoutDashboard, Loader2, LogOut, Package } from 'lucide-react';
import { adminPreview, backendReady, supabase } from '../lib/supabase.js';
import { siteConfig } from '../config/siteConfig.js';
import { photos } from '../data/imagery.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { Field, Icon, buttonClass } from '../components/ui.jsx';
import { isAdmin, listCategoriesAdmin, listEnquiries, listProductsAdmin, signIn, signOut } from './api.js';
import { Wordmark } from '../components/Wordmark.jsx';
import { AdminDataContext, useFlash } from './kit.jsx';
import Overview from './Overview.jsx';
import Enquiries from './Enquiries.jsx';
import Products from './Products.jsx';
import ProductEdit from './ProductEdit.jsx';
import Categories from './Categories.jsx';
import Homepage from './Homepage.jsx';

const nav = [
  { to: '/admin', end: true, label: 'Overview', note: 'Start here', icon: LayoutDashboard },
  { to: '/admin/enquiries', label: 'Requests', note: 'From customers', icon: Inbox, badge: 'messages' },
  { to: '/admin/products', label: 'Products', note: 'What you sell', icon: Package, badge: 'products' },
  { to: '/admin/categories', label: 'Categories', note: 'Group products', icon: FolderTree },
  { to: '/admin/homepage', label: 'Homepage', note: 'Text and photos', icon: Home },
];

function useNoIndex() {
  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots'; m.content = 'noindex, nofollow';
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
}

/** Sign-in and setup screens: a brand panel with a workshop photo beside the form. */
function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside className="on-dark relative hidden overflow-hidden bg-deep p-12 text-white lg:flex lg:flex-col lg:justify-between">
        {photos.glassblowing && <img src={photos.glassblowing} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-deep via-deep/70 to-deep/30" />
        <div className="relative"><Wordmark to="/admin" label="Shop manager, home" /></div>
        <div className="relative max-w-md">
          <p className="font-display text-4xl leading-tight text-white">Run your shop from one place.</p>
          <p className="mt-3 text-lg text-mint/90">Add products and photos, read customer messages and update your homepage.</p>
        </div>
        <div aria-hidden="true" className="ticks absolute inset-x-0 bottom-0" />
      </aside>
      <main className="grid place-items-center bg-canvas px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="on-dark mb-8 rounded-lg bg-deep p-4 lg:hidden"><Wordmark to="/admin" label="Shop manager, home" /></div>
          {children}
        </div>
      </main>
    </div>
  );
}

function Setup() {
  return (
    <AuthLayout>
      <h1 className="text-3xl">The shop manager is not connected yet</h1>
      <p className="mt-3 text-muted">Your website developer needs to finish one setup step before you can sign in here. Your website is not affected and keeps working.</p>
      <p className="mt-3 text-sm text-muted">For the developer: connect the Supabase database (see <code className="rounded bg-paper px-1.5 py-0.5">supabase/README.md</code>) and set <code className="rounded bg-paper px-1.5 py-0.5">VITE_SUPABASE_URL</code> and <code className="rounded bg-paper px-1.5 py-0.5">VITE_SUPABASE_ANON_KEY</code>.</p>
      <Link to="/" className={buttonClass('secondary', 'mt-6')}>Back to the website</Link>
    </AuthLayout>
  );
}

function Login({ notAdmin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(notAdmin ? 'This account is not allowed to manage the shop. Please sign in with the owner’s account.' : '');
  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) { setError('Enter your email and your password.'); return; }
    setBusy(true); setError('');
    try { await signIn(email.trim(), password); }
    catch (err) { setError(/invalid/i.test(err.message) ? 'The email or password is not right. Check them and try again.' : 'Could not sign in. Check your internet connection and try again.'); }
    finally { setBusy(false); }
  };
  return (
    <AuthLayout>
      <form onSubmit={submit} noValidate>
        <h1 className="text-3xl">Sign in</h1>
        <p className="mt-1 text-muted">to manage {siteConfig.name}</p>
        <div className="mt-6 space-y-4">
          <Field id="a-email" type="email" label="Email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} />
          <Field id="a-password" type={show ? 'text' : 'password'} label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} />
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-ink"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-5 w-5 accent-[#1E7F74]" />Show password</label>
        </div>
        {error && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-danger"><Icon as={AlertCircle} size={18} className="mt-0.5 shrink-0" />{error}</p>}
        <button type="submit" disabled={busy} className={buttonClass('dark', 'mt-6 w-full')}>{busy && <Icon as={Loader2} className="animate-spin" />}Sign in</button>
        {notAdmin && <button type="button" onClick={signOut} className="mt-3 min-h-[44px] w-full text-sm text-brand underline underline-offset-4">Sign out of this account</button>}
      </form>
    </AuthLayout>
  );
}

function Sidebar({ email, counts }) {
  return (
    <div className="relative flex h-full flex-col">
      <div aria-hidden="true" className="cyl-scale pointer-events-none absolute inset-y-0 right-0 w-3 text-mint/20 [--major:4%]" />
      <div className="px-5 pb-1 pt-6"><Wordmark stacked to="/admin" label="Shop manager, home" /><p className="mt-1.5 pl-[2.625rem] text-xs text-mint">Shop manager</p></div>
      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3">
        <ul className="space-y-1">
          {nav.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} end={n.end} className={({ isActive }) => `group flex min-h-[56px] items-center gap-3 rounded-lg px-2.5 py-2 transition-colors duration-200 ${isActive ? 'bg-white/10 text-white' : 'text-mint/90 hover:bg-white/5 hover:text-white'}`}>
                {({ isActive }) => (
                  <>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md transition-colors duration-200 ${isActive ? 'bg-accent text-deep' : 'bg-white/5 text-mint'}`}><Icon as={n.icon} size={19} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-tight">{n.label}</span>
                      <span className="block truncate text-xs text-mint/70">{n.note}</span>
                    </span>
                    {n.badge === 'messages' && counts.newMessages > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold tabular-nums text-deep" aria-label={`${counts.newMessages} new`}>{counts.newMessages}</span>}
                    {n.badge === 'products' && counts.products > 0 && <span className="text-xs tabular-nums text-mint/70">{counts.products}</span>}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-1 border-t border-mint/10 px-3 py-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm text-mint/90 hover:bg-white/5 hover:text-white"><Icon as={ExternalLink} size={18} />Open your website</a>
        {adminPreview
          ? <Link to="/" className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm text-mint/90 hover:bg-white/5 hover:text-white"><Icon as={LogOut} size={18} />Leave preview</Link>
          : <button type="button" onClick={signOut} className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-mint/90 hover:bg-white/5 hover:text-white"><Icon as={LogOut} size={18} />Sign out</button>}
        <p className="truncate px-3 pt-2 text-xs text-mint/70" title={email}>{email}</p>
      </div>
    </div>
  );
}

/** Phones: a bar along the bottom with the five places, the way a phone app does it. */
function TabBar({ counts }) {
  return (
    <nav aria-label="Admin" className="on-dark fixed inset-x-0 bottom-0 z-40 border-t border-mint/10 bg-deep lg:hidden">
      <ul className="grid grid-cols-5">
        {nav.map((n) => (
          <li key={n.to}>
            <NavLink to={n.to} end={n.end} className={({ isActive }) => `relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${isActive ? 'text-white' : 'text-mint/80'}`}>
              {({ isActive }) => (
                <>
                  <span className={`grid h-7 w-12 place-items-center rounded-full transition-colors duration-200 ${isActive ? 'bg-accent text-deep' : ''}`}><Icon as={n.icon} size={20} /></span>
                  {n.label}
                  {n.badge === 'messages' && counts.newMessages > 0 && <span className="absolute right-3 top-1.5 rounded-full bg-accent px-1.5 text-[0.6875rem] font-semibold tabular-nums leading-4 text-deep">{counts.newMessages}</span>}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Panel({ session }) {
  const { pathname } = useLocation();
  const [data, setData] = useState({ loaded: false, error: null, enquiries: [], products: [], categories: [] });
  // One load serves the sidebar counts, the overview and the lists; it refreshes whenever the owner changes screen.
  const reload = useCallback(() => Promise.all([listEnquiries(), listProductsAdmin(), listCategoriesAdmin()])
    .then(([enquiries, products, categories]) => setData({ loaded: true, error: null, enquiries, products, categories }))
    .catch((error) => setData((d) => ({ ...d, loaded: true, error }))), []);
  useEffect(() => { reload(); window.scrollTo(0, 0); }, [pathname, reload]);
  const [flash, flashNode] = useFlash();
  // Live: a customer's WhatsApp request, a contact-form message or an edit from another device shows up straight away.
  useEffect(() => {
    if (!supabase) return undefined; // the local preview has no database
    let t;
    const soon = () => { clearTimeout(t); t = setTimeout(reload, 400); };
    const channel = supabase.channel('admin-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'enquiries' }, (p) => { soon(); if (p.eventType === 'INSERT') flash(`New request from ${p.new?.name || 'a customer'}`); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, soon)
      .subscribe();
    const back = () => { if (document.visibilityState === 'visible') soon(); };
    document.addEventListener('visibilitychange', back);
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', back); supabase.removeChannel(channel); };
  }, [reload]); // eslint-disable-line react-hooks/exhaustive-deps
  const value = useMemo(() => ({ ...data, reload }), [data, reload]);
  const counts = { newMessages: data.enquiries.filter((e) => e.status === 'new').length, products: data.products.length };
  const email = session.user.email;

  return (
    <AdminDataContext.Provider value={value}>
      <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[16rem_1fr]">
        <aside className="on-dark sticky top-0 hidden h-screen bg-deep lg:block"><Sidebar email={email} counts={counts} /></aside>
        <div className="on-dark sticky top-0 z-30 flex h-14 items-center justify-between bg-deep px-4 lg:hidden">
          <Wordmark to="/admin" label="Shop manager, home" />
          <div className="flex items-center">
            <a href="/" target="_blank" rel="noopener noreferrer" aria-label="Open your website" title="Open your website" className="grid h-11 w-11 place-items-center rounded text-mint hover:text-white"><Icon as={ExternalLink} size={20} /></a>
            {adminPreview
              ? <Link to="/" className="inline-flex min-h-[44px] items-center px-2 text-sm text-mint hover:text-white">Leave</Link>
              : <button type="button" onClick={signOut} className="inline-flex min-h-[44px] items-center px-2 text-sm text-mint hover:text-white">Sign out</button>}
          </div>
        </div>
        <TabBar counts={counts} />
        <main className="min-w-0 px-4 pb-32 pt-6 sm:px-6 lg:px-10 lg:pb-28 lg:pt-10">
          <div className="mx-auto max-w-6xl">
            {adminPreview && <p role="note" className="mb-6 rounded-lg border border-accent-strong/40 bg-mint px-4 py-3 text-sm font-medium text-brand">Preview mode: sample data, changes are not saved.</p>}
            <Routes>
              <Route index element={<Overview />} />
              <Route path="enquiries" element={<Enquiries />} />
              <Route path="products" element={<Products />} />
              <Route path="products/new" element={<ProductEdit />} />
              <Route path="products/:id" element={<ProductEdit />} />
              <Route path="categories" element={<Categories />} />
              <Route path="homepage" element={<Homepage />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </div>
        </main>
      </div>
      {flashNode}
    </AdminDataContext.Provider>
  );
}

export default function AdminApp() {
  usePageMeta(`Shop manager | ${siteConfig.name}`, 'Shop manager');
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

  if (adminPreview) return <Panel session={{ user: { email: 'preview (local only)' } }} />;
  if (!backendReady) return <Setup />;
  if (session === undefined || (session && admin === null)) {
    return <div className="grid min-h-screen place-items-center bg-canvas"><p role="status" className="flex items-center gap-2 text-muted"><Icon as={Loader2} className="animate-spin" />Loading…</p></div>;
  }
  if (!session || !admin) return <Login notAdmin={Boolean(session) && admin === false} />;
  return <Panel session={session} />;
}
