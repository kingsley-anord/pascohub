import { flushSync } from 'react-dom';
import { toast } from 'sonner';

import { clearSession } from '@/lib/auth';

import { setBrowsing } from './browsing';

/** Logs out and goes back to the welcome screen. `navigate` comes from useNavigate(). */
export function logOut(navigate) {
  // A page for signed-in people sends guests to log in. flushSync makes it do that now, so our own move comes last.
  flushSync(() => {
    setBrowsing(false);
    clearSession();
  });
  navigate('/', { replace: true });
  toast.success('You are logged out');
}
