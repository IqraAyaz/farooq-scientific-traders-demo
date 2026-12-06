import { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { adminPreview } from '../lib/supabase.js';
import { Field, Icon } from '../components/ui.jsx';
import { changePassword, passwordProblem } from './api.js';
import { Card, PageHeader, btn, useFlash } from './kit.jsx';

/** Change the password while signed in. The current password is checked again, and other devices are signed out afterwards. */
export default function Account({ email }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [flash, flashNode] = useFlash();

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!current) found.current = 'Type your current password.';
    const problem = passwordProblem(next, current);
    if (problem) found.next = problem;
    else if (next !== again) found.again = 'The two passwords are not the same. Type the new password again.';
    setErrors(found);
    if (Object.keys(found).length) { document.getElementById(`a-${Object.keys(found)[0]}`)?.focus(); return; }
    setBusy(true);
    try {
      await changePassword(email, current, next);
      setCurrent(''); setNext(''); setAgain('');
      flash('Password changed. Other devices were signed out.');
    } catch (err) {
      setErrors(err.code === 'wrong-current-password'
        ? { current: 'That is not your current password. Check it and try again.' }
        : err.code === 'same_password' ? { next: 'The new password must be different from your current one.' }
        : err.code === 'weak_password' ? { next: 'That password is too easy to guess. Try a longer one made of several unrelated words.' }
        : { form: 'We could not change the password. Check your internet connection and try again.' });
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Account and password" lede={`Signed in as ${email}.`} />
      {adminPreview
        ? <Card className="p-6 text-muted">Changing the password is not available in the local preview, because there is no database.</Card>
        : (
          <Card className="max-w-xl p-5 sm:p-7">
            <form onSubmit={submit} noValidate>
              <h2 className="text-xl">Change your password</h2>
              <p className="mt-1 text-sm text-muted">After you save, any other phone or computer signed in to this account is signed out. Forgotten it? Sign out and use “Forgot your password?” on the sign-in page.</p>
              <div className="mt-6 space-y-4">
                <Field id="a-current" type={show ? 'text' : 'password'} label="Current password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} error={errors.current} disabled={busy} />
                <Field id="a-next" type={show ? 'text' : 'password'} label="New password" autoComplete="new-password" hint="At least 12 characters." value={next} onChange={(e) => setNext(e.target.value)} error={errors.next} disabled={busy} />
                <Field id="a-again" type={show ? 'text' : 'password'} label="Type the new password again" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} error={errors.again} disabled={busy} />
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-ink"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-5 w-5 accent-[#1E7F74]" />Show passwords</label>
              </div>
              {errors.form && <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-danger"><Icon as={AlertCircle} size={18} className="mt-0.5 shrink-0" />{errors.form}</p>}
              <button type="submit" disabled={busy} className={btn('dark', 'mt-6')}>{busy && <Icon as={Loader2} className="animate-spin" />}Change password</button>
            </form>
          </Card>
        )}
      {flashNode}
    </>
  );
}
