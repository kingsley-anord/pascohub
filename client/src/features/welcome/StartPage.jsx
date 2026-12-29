import HomePage from '@/features/home/HomePage';

import { useShowWelcome } from './useShowWelcome';
import { WelcomePage } from './WelcomePage';

/** The page at "/": the welcome screen (S-10) or Home (S-01). The Layout hides the navigation for the first. */
export default function StartPage() {
  return useShowWelcome() ? <WelcomePage /> : <HomePage />;
}
