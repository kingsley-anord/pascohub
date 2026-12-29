import { Download, EllipsisVertical, Info, Share2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { shareApp } from '@/features/profile/shareApp';
import { askToInstall, useIsInstalled } from '@/lib/installApp';

import { InstallSteps } from './InstallSteps';

/** The three dots at the top right: things about the app itself, the same for everyone. Your account is not in here. */
export function MoreMenu() {
  const isInstalled = useIsInstalled();
  const [hasSteps, setHasSteps] = useState(false);
  const buttonRef = useRef(null);

  function install() {
    if (!askToInstall()) setHasSteps(true);
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={buttonRef}
          className="grid size-11 shrink-0 place-content-center rounded-full text-white hover:bg-white/10 focus-visible:-outline-offset-2 focus-visible:outline-white data-[state=open]:bg-white/20"
        >
          <EllipsisVertical aria-hidden="true" />
          <span className="sr-only">More options</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/about">
              <Info aria-hidden="true" />
              About
            </Link>
          </DropdownMenuItem>
          {!isInstalled && (
            <DropdownMenuItem onSelect={install}>
              <Download aria-hidden="true" />
              Install app
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={shareApp}>
            <Share2 aria-hidden="true" />
            Share app
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <InstallSteps
        isOpen={hasSteps}
        onOpenChange={setHasSteps}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          buttonRef.current?.focus(); // the row that opened it is gone
        }}
      />
    </>
  );
}
