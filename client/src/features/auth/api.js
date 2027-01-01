import { config } from '@/lib/config';
import { http } from '@/lib/http';

import * as mock from './mock';

export function signUp(details) {
  return config.useMocks ? mock.signUp(details) : http.post('/auth/signup', details);
}

export function logIn(details) {
  return config.useMocks ? mock.logIn(details) : http.post('/auth/login', details);
}

export function getMe() {
  return config.useMocks ? mock.getMe() : http.get('/auth/me');
}

/** `passwords`: { currentPassword, newPassword }. */
export function changePassword(passwords) {
  return config.useMocks ? mock.changePassword(passwords) : http.post('/auth/change-password', passwords);
}
