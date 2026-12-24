export type Theme = 'light' | 'dark';

/** Same key as prats.page, and shared by every app on the same origin. */
const KEY = 'theme';
const systemDark = () => matchMedia('(prefers-color-scheme: dark)');

export function getTheme(): Theme {
  const set = document.documentElement.dataset.theme;
  if (set === 'light' || set === 'dark') return set;
  return systemDark().matches ? 'dark' : 'light';
}

export function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Storage can be blocked; the choice then lasts until reload.
  }
}

/** Applies the saved choice. Without one, CSS follows the OS by itself. */
export function restoreTheme(): void {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
  } catch {
    // Storage can be blocked; fall back to the OS setting.
  }
}

/** Calls back when the theme changes for any reason. Returns an unsubscribe function. */
export function onThemeChange(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  const media = systemDark();
  media.addEventListener('change', callback);
  return () => {
    observer.disconnect();
    media.removeEventListener('change', callback);
  };
}
