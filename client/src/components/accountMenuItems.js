import { Download, Info, LogIn, LogOut, MonitorSmartphone, Moon, Share2, Sun, UserRound } from 'lucide-react';

const toProfile = (user) => ({ label: 'My profile', icon: UserRound, to: `/u/${user.nickname}` });
const LOG_IN = { label: 'Log in', icon: LogIn, to: '/login' };
const ABOUT = { label: 'About', icon: Info, to: '/about' };
const INSTALL = { label: 'Install app', icon: Download, action: 'install' };
const SHARE = { label: 'Share app', icon: Share2, action: 'share' };

/** The last row, for signed-in people. */
export const LOG_OUT = { label: 'Log out', icon: LogOut, action: 'logOut' };

/** Under "Theme". The values are the ones in lib/theme.js. */
export const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'device', label: 'Same as device', icon: MonitorSmartphone },
];

/** The first rows of the account menu, in order. Each opens a page (`to`) or does something (`action`, see AccountMenu). */
export function getMenuItems({ user, isInstalled }) {
  return [user ? toProfile(user) : LOG_IN, ABOUT, ...(isInstalled ? [] : [INSTALL]), SHARE];
}
