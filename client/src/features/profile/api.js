import { config } from '@/lib/config';
import { http } from '@/lib/http';

import * as mock from './mock';

export function getProfile(nickname) {
  return config.useMocks
    ? mock.getProfile(nickname)
    : http.get(`/users/${encodeURIComponent(nickname)}`);
}
