import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router';

import { BottomNav } from '@/components/BottomNav';
import { Header } from '@/components/Header';
import { PagePattern } from '@/components/PagePattern';
import { SlowServerNotice } from '@/components/SlowServerNotice';
import { Snowfall } from '@/components/Snowfall';
import { UpdateNotice } from '@/components/UpdateNotice';
import { Toaster } from '@/components/ui/toaster';
import { useShowWelcome } from '@/features/welcome/useShowWelcome';
import { onSignedOut } from '@/lib/auth';
import { useIsServerSlow } from '@/lib/slowRequests';
import { cn } from '@/lib/utils';

/** The frame around every page: header, slow-server notice, page, bottom bar, toasts, snow, faint pattern. The welcome screen has no navigation. */
export function Layout() {
  const isServerSlow = useIsServerSlow();
  const isWelcome = useShowWelcome();
  const isHome = useLocation().pathname === '/' && !isWelcome;
  useLoginRedirect();

  return (
    <div className="flex min-h-dvh flex-col">
      <PagePattern />
      {!isWelcome && (
        <>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-3 focus:text-brand"
          >
            Skip to the page
          </a>
          <Header isHome={isHome} />
        </>
      )}
      {/* Home has no header on phones, so this keeps the notices and the page clear of the notch. */}
      {isHome && <div className="bg-bar pt-[env(safe-area-inset-top)] md:hidden" />}
      <UpdateNotice />
      {isServerSlow && <SlowServerNotice />}
      <main
        id="main"
        tabIndex={-1}
        className={cn('flex-1 outline-none', isWelcome && 'flex flex-col', !isWelcome && !isHome && 'page-width py-6 md:py-8')}
      >
        <Outlet />
      </main>
      {!isWelcome && <BottomNav />}
      <Toaster />
      <Snowfall />
      <ScrollRestoration />
    </div>
  );
}

/** When a request says the token is bad, go to log in and come back afterwards. */
function useLoginRedirect() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  useEffect(
    () => onSignedOut(() => navigate(`/login?next=${encodeURIComponent(pathname + search)}`)),
    [navigate, pathname, search],
  );
}
