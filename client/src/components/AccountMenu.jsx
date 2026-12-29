import { UserRound } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { logOut } from '@/features/auth/logOut';
import { useSession } from '@/features/auth/session';
import { shareApp } from '@/features/profile/shareApp';
import { askToInstall, useIsInstalled } from '@/lib/installApp';
import { setTheme, useTheme } from '@/lib/theme';

import { getMenuItems, LOG_OUT, THEMES } from './accountMenuItems';
import { InstallSteps } from './InstallSteps';

/** The person in a circle at the top right, the same for guests and signed-in people. It opens the account menu. */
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
          className="grid size-11 place-content-center rounded-full border border-white/40 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-white data-[state=open]:bg-white/20"
        >
          <UserRound className="fill-current" aria-hidden="true" />
          <span className="sr-only">Account menu</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {user && (
            <>
              <DropdownMenuLabel>{user.nickname}</DropdownMenuLabel>
              <DropdownMenuSeparator />
            </>
          )}
          {getMenuItems({ user, isInstalled }).map((item) => (
            <MenuRow key={item.label} item={item} onSelect={actions[item.action]} />
          ))}
          <DropdownMenuSeparator />
          <ThemeChoice />
          {user && (
            <>
              <DropdownMenuSeparator />
              <MenuRow item={LOG_OUT} onSelect={actions.logOut} />
            </>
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

function MenuRow({ item: { label, icon: Icon, to }, onSelect }) {
  const content = (
    <>
      <Icon aria-hidden="true" />
      {label}
    </>
  );
  if (to) {
    return (
      <DropdownMenuItem asChild>
        <Link to={to}>{content}</Link>
      </DropdownMenuItem>
    );
  }
  return <DropdownMenuItem onSelect={onSelect}>{content}</DropdownMenuItem>;
}

/** Light, dark or the same as the device, for this device only (D-045). */
function ThemeChoice() {
  const theme = useTheme();
  return (
    <DropdownMenuRadioGroup aria-label="Theme" value={theme} onValueChange={setTheme}>
      <DropdownMenuLabel aria-hidden="true">Theme</DropdownMenuLabel>
      {THEMES.map(({ value, label, icon: Icon }) => (
        <DropdownMenuRadioItem key={value} value={value}>
          <Icon aria-hidden="true" />
          {label}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
}
