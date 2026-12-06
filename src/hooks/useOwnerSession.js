import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

/** True while the shop owner is signed in on this browser, so the site can offer "Admin panel" instead of "Owner login". */
export function useOwnerSession() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(Boolean(s)));
    return () => data.subscription.unsubscribe();
  }, []);
  return signedIn;
}
