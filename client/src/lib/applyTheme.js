/**
 * Colours the page for a choice: 'light', 'dark', or anything else for the same as the device. vite.config.js also copies
 * this function into the page itself, to run before anything is drawn, so it can't use anything from outside it.
 */
export function applyTheme(choice) {
  const theme = choice === 'light' || choice === 'dark' ? choice : null;
  const root = document.documentElement;
  if (theme) root.dataset.theme = theme;
  else delete root.dataset.theme;
  // The browser's own parts, also before the styles are here.
  document.querySelector('meta[name="color-scheme"]').content = theme ?? 'light dark';
  // The status bar: one for each device setting, both with the chosen colour.
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.content = meta.dataset[theme ?? meta.dataset.device];
  }
}
