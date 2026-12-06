import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, ExternalLink, FolderTree, Home, Inbox, KeyRound, LayoutDashboard, Loader2, LogOut, Package } from 'lucide-react';
import { adminPreview, backendReady, recoveryLink, supabase } from '../lib/supabase.js';
import { isEmail } from '../lib/quote.js';
import { siteConfig } from '../config/siteConfig.js';
import { photos } from '../data/imagery.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { Field, Icon, buttonClass } from '../components/ui.jsx';
import { isAdmin, listCategoriesAdmin, listEnquiries, listProductsAdmin, passwordProblem, requestPasswordReset, setNewPassword, signIn, signOut } from './api.js';
import { Wordmark } from '../components/Wordmark.jsx';
import { AdminDataContext, useFlash } from './kit.jsx';
import Overview from './Overview.jsx';
import Enquiries from './Enquiries.jsx';
import Products from './Products.jsx';
import ProductEdit from './ProductEdit.jsx';
import Categories from './Categories.jsx';
import Homepage from './Homepage.jsx';
import Account from './Account.jsx';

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

const textLink = 'inline-flex min-h-[44px] items-center justify-center gap-2 text-sm font-medium text-brand underline underline-offset-4 hover:text-accent-stronger';

function BackToWebsite() {
  return <Link to="/" className={`${textLink} mt-2 w-full`}><Icon as={ArrowLeft} size={16} />Back to the website</Link>;
}

/** Step 1 of a forgotten password: the owner types the email, and a link is sent. The reply never says whether the email exists. */
function ForgotPassword({ notice, onBack }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) { setError('Enter the email address you sign in with.'); return; }
    setBusy(true); setError('');
    try { await requestPasswordReset(email.trim()); setSent(true); }
    catch { setError('We could not send the email just now. Check your internet connection, wait a minute and try again.'); }
    finally { setBusy(false); }
  };
  return (
    <AuthLayout>
      {sent ? (
        <div role="status">
          <h1 className="text-3xl">Check your email</h1>
          <p className="mt-3 text-muted">If that is the owner’s email address, we have sent a link to choose a new password. The link works once and stops working after a short time. Look in your spam folder too.</p>
          <button type="button" onClick={onBack} className={buttonClass('dark', 'mt-6 w-full')}>Back to sign in</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <h1 className="text-3xl">Forgot your password?</h1>
          <p className="mt-1 text-muted">Enter the email you sign in with and we will send you a link to choose a new one.</p>
          {notice && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-danger"><Icon as={AlertCircle} size={18} className="mt-0.5 shrink-0" />{notice}</p>}
          <div className="mt-6"><Field id="f-email" type="email" label="Email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} /></div>
          {error && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-danger"><Icon as={AlertCircle} size={18} className="mt-0.5 shrink-0" />{error}</p>}
          <button type="submit" disabled={busy} className={buttonClass('dark', 'mt-6 w-full')}>{busy && <Icon as={Loader2} className="animate-spin" />}Send me the link</button>
          <button type="button" onClick={onBack} className={`${textLink} mt-2 w-full`}>Back to sign in</button>
        </form>
      )}
      <BackToWebsite />
    </AuthLayout>
  );
}

/** Step 2: shown after the owner opens the emailed link. They are signed in by the link, so a new password is required before anything else. */
function ChoosePassword({ onDone, onCancel }) {
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const problem = passwordProblem(next) || (next !== again ? 'The two passwords are not the same. Type the new password again.' : null);
    if (problem) { setError(problem); return; }
    setBusy(true); setError('');
    try { await setNewPassword(next); window.history.replaceState(null, '', '/admin'); onDone(); }
    catch (err) {
      setError(err.code === 'same_password' ? 'Choose a password you have not used before.'
        : err.code === 'weak_password' ? 'That password is too easy to guess. Try a longer one made of several unrelated words.'
        : 'We could not save the new password. The link may have expired: go back and ask for a new one.');
    } finally { setBusy(false); }
  };
  return (
    <AuthLayout>
      <form onSubmit={submit} noValidate>
        <h1 className="text-3xl">Choose a new password</h1>
        <p className="mt-1 text-muted">Pick a password only you know. After you save it, any other phone or computer signed in to this account is signed out.</p>
        <div className="mt-6 space-y-4">
          <Field id="n-password" type={show ? 'text' : 'password'} label="New password" autoComplete="new-password" hint="At least 12 characters." value={next} onChange={(e) => setNext(e.target.value)} disabled={busy} />
          <Field id="n-again" type={show ? 'text' : 'password'} label="Type it again" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} disabled={busy} />
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-ink"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-5 w-5 accent-[#1E7F74]" />Show passwords</label>
        </div>
        {error && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-danger"><Icon as={AlertCircle} size={18} className="mt-0.5 shrink-0" />{error}</p>}
        <button type="submit" disabled={busy} className={buttonClass('dark', 'mt-6 w-full')}>{busy && <Icon as={Loader2} className="animate-spin" />}Save new password</button>
        <button type="button" onClick={onCancel} disabled={busy} className={`${textLink} mt-2 w-full`}>Cancel and sign out</button>
      </form>
    </AuthLayout>
  );
}

function Login({ notAdmin, notice, onNoticeDone }) {
  const [view, setView] = useState(notice ? 'forgot' : 'signin');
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
  if (view === 'forgot') return <ForgotPassword notice={notice} onBack={() => { onNoticeDone?.(); setView('signin'); }} />;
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
        <button type="button" onClick={() => setView('forgot')} disabled={busy} className={`${textLink} mt-2 w-full`}>Forgot your password?</button>
        {notAdmin && <button type="button" onClick={signOut} className="mt-1 min-h-[44px] w-full text-sm text-brand underline underline-offset-4">Sign out of this account</button>}
      </form>
      <BackToWebsite />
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
        <NavLink to="/admin/account" className={({ isActive }) => `flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm hover:bg-white/5 hover:text-white ${isActive ? 'bg-white/10 text-white' : 'text-mint/90'}`}><Icon as={KeyRound} size={18} />Account and password</NavLink>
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
            <Link to="/admin/account" aria-label="Account and password" title="Account and password" className="grid h-11 w-11 place-items-center rounded text-mint hover:text-white"><Icon as={KeyRound} size={20} /></Link>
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
              <Route path="account" element={<Account email={email} />} />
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
  // True while the owner is following an emailed reset link: they must choose a new password before anything else.
  const [recovering, setRecovering] = useState(recoveryLink.active);
  const expired = 'That reset link has expired or was already used. Enter your email to get a new one.';
  const [linkNotice, setLinkNotice] = useState(recoveryLink.error ? expired : '');

  useEffect(() => {
    if (!backendReady) return undefined;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session && recoveryLink.active) { setRecovering(false); setLinkNotice(expired); } // the link did not sign anyone in
    });
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      if (s) setLinkNotice('');
    });
    return () => data.subscription.unsubscribe();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!session) { setAdmin(null); return; }
    let live = true;
    isAdmin(session.user.id).then((ok) => live && setAdmin(ok)).catch(() => live && setAdmin(false));
    return () => { live = false; };
  }, [session]);

  if (adminPreview) return <Panel session={{ user: { email: 'preview (local only)' } }} />;
  if (!backendReady) return <Setup />;
  if (session === undefined || (session && admin === null && !recovering)) {
    return <div className="grid min-h-screen place-items-center bg-canvas"><p role="status" className="flex items-center gap-2 text-muted"><Icon as={Loader2} className="animate-spin" />Loading…</p></div>;
  }
  if (recovering && session) return <ChoosePassword onDone={() => setRecovering(false)} onCancel={async () => { await signOut(); setRecovering(false); }} />;
  if (!session || !admin) return <Login notAdmin={Boolean(session) && admin === false} notice={linkNotice} onNoticeDone={() => setLinkNotice('')} />;
  return <Panel session={session} />;
}
