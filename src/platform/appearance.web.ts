import { Colors } from '@/constants/theme';
import type { Appearance } from '@/store/settings';

/**
 * Makes the page behind the app follow the chosen look: its background (seen at the edges while an
 * iPhone turns), the browser's own controls (`color-scheme`, set by CSS in public/index.html from
 * `data-appearance`) and the browser bar's color. An inline script in public/index.html does the
 * same before the app loads, so the page doesn't flash the device's look first.
 */
export function applyAppearance(appearance: Appearance) {
  const root = document.documentElement;
  if (appearance === 'system') delete root.dataset.appearance;
  else root.dataset.appearance = appearance;

  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    const own = meta.getAttribute('media')?.includes('dark') ? 'dark' : 'light';
    meta.setAttribute('content', Colors[appearance === 'system' ? own : appearance].background);
  });
}
