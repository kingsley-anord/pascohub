import { beforeEach, expect, it, vi } from 'vitest';

let events;
let saved;

/** Opens the app in a made-up browser and says whether it thinks it is installed. */
async function open({ isApp = false, isIPhone = false } = {}) {
  vi.resetModules();
  events = {};
  vi.stubGlobal('navigator', isIPhone ? { standalone: isApp } : {});
  vi.stubGlobal('window', {
    matchMedia: () => ({ matches: isApp && !isIPhone }),
    addEventListener: (name, listener) => (events[name] = listener),
    ...(!isIPhone && { onbeforeinstallprompt: null }),
  });
  vi.doMock('react', () => ({ useSyncExternalStore: (_subscribe, read) => read() }));
  const app = await import('./installApp');
  app.watchInstall();
  return app;
}

beforeEach(() => {
  saved = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: (key) => saved.delete(key),
  });
});

it("uses the browser's own question once, then falls back to the steps", async () => {
  const { askToInstall } = await open();
  expect(askToInstall()).toBe(false);
  const offer = { preventDefault: vi.fn(), prompt: vi.fn() };
  events.beforeinstallprompt(offer);
  expect(askToInstall()).toBe(true);
  expect(offer.prompt).toHaveBeenCalledOnce();
  expect(askToInstall()).toBe(false);
});

it('knows it is installed, also in a normal tab later, until the browser offers it again', async () => {
  let app = await open();
  expect(app.useIsInstalled()).toBe(false);
  events.appinstalled();
  expect(app.useIsInstalled()).toBe(true);

  app = await open();
  expect(app.useIsInstalled()).toBe(true);
  events.beforeinstallprompt({ preventDefault: vi.fn() }); // it was removed from the phone
  expect(app.useIsInstalled()).toBe(false);
});

it('is installed when it is open as an app, on an iPhone too', async () => {
  expect((await open({ isApp: true })).useIsInstalled()).toBe(true);
  saved.clear();
  expect((await open({ isApp: true, isIPhone: true })).useIsInstalled()).toBe(true);
  expect(saved.size).toBe(0); // Safari can't tell us when it is removed again
});
