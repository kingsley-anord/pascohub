import { config } from '@/lib/config';
import { http } from '@/lib/http';

import * as mock from './mock';

export function getLeaderboard() {
  return config.useMocks ? mock.getLeaderboard() : http.get('/leaderboard');
}
