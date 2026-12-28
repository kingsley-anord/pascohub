// The only place that reads VITE_ settings (client/.env.example).
export const config = {
  useMocks: import.meta.env.VITE_USE_MOCKS === 'true',
  apiUrl: (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, ''),
};
