import { useLocation } from 'react-router';

import { useIsBrowsing } from '@/features/auth/browsing';
import { useSession } from '@/features/auth/session';

/**
 * Whether to show the welcome screen instead of Home: only at "/", and only to a guest who hasn't chosen to browse.
 * Someone with a saved login sees Home while it is checked.
 */
export function useShowWelcome() {
  const { pathname } = useLocation();
  const { status } = useSession();
  const isBrowsing = useIsBrowsing();
  return pathname === '/' && status === 'guest' && !isBrowsing;
}
