import { toast } from 'sonner';

import { clearSession } from '@/lib/auth';

/** Public pages stay open and load again as a guest sees them; the others ask for a login. */
export function logOut() {
  clearSession();
  toast.success('You are logged out');
}
