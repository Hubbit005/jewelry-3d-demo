import {useSyncExternalStore} from 'react';
import {runThemeWipe} from './themeWipe';

export type Theme = 'night' | 'day';

const KEY = 'noctelle-theme';
const listeners = new Set<() => void>();
let busy = false;

const current = (): Theme => (document.documentElement.dataset.theme === 'day' ? 'day' : 'night');

/** Applies the theme at once, with every colour transition held off for a frame. */
function apply(theme: Theme) {
  const html = document.documentElement;
  html.classList.add('theme-snap');
  html.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private mode */
  }
  requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('theme-snap')));
  listeners.forEach((l) => l());
}

/** Restores a stored choice before first paint. */
export function initTheme() {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === 'day' || stored === 'night') document.documentElement.dataset.theme = stored;
  } catch {
    /* ignore */
  }
}

const GROUND: Record<Theme, string> = {night: '#0b0908', day: '#f2ece4'};
const GLOW: Record<Theme, string> = {night: '#c4183c', day: '#f5c77e'};

export async function toggleTheme(origin: {x: number; y: number}, reduced: boolean) {
  if (busy) return;
  const next: Theme = current() === 'night' ? 'day' : 'night';
  if (reduced) {
    apply(next);
    return;
  }
  busy = true;
  await runThemeWipe({origin, color: GROUND[next], glow: GLOW[next], onCovered: () => apply(next)});
  busy = false;
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    current,
    () => 'night',
  );
}
