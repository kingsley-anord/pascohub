import { House, Search, SquarePlus, Trophy } from 'lucide-react';
import { matchPath } from 'react-router';

/** The main links on phones, in order. `isFilled`: the active icon is solid. The others would lose their shape. */
export const TABS = [
  { to: '/', label: 'Home', icon: House, isFilled: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/upload', label: 'Upload', icon: SquarePlus }, // guests log in first
  { to: '/leaderboard', label: 'Leaders', icon: Trophy, isFilled: true },
];

/** The tab that is open at this address, the same one the bottom bar marks. None on other pages, like a paper. */
export const findTab = (pathname) => TABS.find(({ to }) => matchPath({ path: to, end: to === '/' }, pathname));
