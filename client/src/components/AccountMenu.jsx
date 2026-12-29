import { UserRound } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { logOut } from '@/features/auth/logOut';
import { useSession } from '@/features/auth/session';
import { shareApp } from '@/features/profile/shareApp';
import { askToInstall, useIsInstalled } from '@/lib/installApp';

import { getMenuItems } from './accountMenuItems';
import { InstallSteps } from './InstallSteps';

/** The circle at the top right: the nickname's first letter, or a person for guests. It opens the account menu. */
export function AccountMenu() {
  const navigate = useNavigate();
  const { status, user } = useSession();
  const isInstalled = useIsInstalled();
  const [hasSteps, setHasSteps] = useState(false);
  const circleRef = useRef(null);

  if (status === 'restoring') return <Skeleton className="size-11 rounded-full bg-white/20" />;

  const actions = {
    install: () => {
      if (!askToInstall()) setHasSteps(true);
    },
    share: shareApp,
    logOut: () => logOut(navigate),
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={circleRef}
          className="grid size-11 place-content-center rounded-full border border-white/40 bg-white/10 text-lg font-bold text-white hover:bg-white/20 focus-visible:outline-white data-[state=open]:bg-white/20"
        >
          {user ? <span aria-hidden="true">{user.nickname[0].toUpperCase()}</span> : <UserRound aria-hidden="true" />}
          <span className="sr-only">Account menu</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {user && (
            <>
              <DropdownMenuLabel>{user.nickname}</DropdownMenuLabel>
              <DropdownMenuSeparator />
            </>
          )}
          {getMenuItems({ user, isInstalled }).map(({ label, icon: Icon, to, action }) =>
            to ? (
              <DropdownMenuItem key={label} asChild>
                <Link to={to}>
                  <Icon aria-hidden="true" />
                  {label}
                </Link>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem key={label} onSelect={actions[action]}>
                <Icon aria-hidden="true" />
                {label}
              </DropdownMenuItem>
            ),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <InstallSteps
        isOpen={hasSteps}
        onOpenChange={setHasSteps}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          circleRef.current?.focus(); // the row that opened it is gone
        }}
      />
    </>
  );
}
