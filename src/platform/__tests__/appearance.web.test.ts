import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';

import { Colors } from '@/constants/theme';
// Jest resolves the native variant by default, so the web module is imported explicitly.
import { applyAppearance } from '@/platform/appearance.web';
import { useSettings } from '@/store/settings';

const html = readFileSync('public/index.html', 'utf8');

let dom: JSDOM;

/**
 * public/index.html in a browser-like page, with `saved` as the app's stored settings. Its inline
 * scripts run as the page loads, as they would in a browser.
 */
function loadPage(saved?: string) {
  // Only the head: the body's script and the app aren't needed here.
  const head = html.slice(0, html.indexOf('</head>')) + '</head><body></body></html>';
  dom = new JSDOM(head, {
    url: 'https://colorchime.com/',
    runScripts: 'dangerously',
    beforeParse: (window) => {
      if (saved) window.localStorage.setItem(useSettings.persist.getOptions().name!, saved);
    },
  });
  (globalThis as { document?: Document }).document = dom.window.document;
}

const root = () => dom.window.document.documentElement;
const themeColors = () =>
  [...dom.window.document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.getAttribute('content')?.toUpperCase());

afterEach(() => delete (globalThis as { document?: Document }).document);

describe('the web page behind the app', () => {
  it('follows the device until light or dark mode is picked', () => {
    loadPage();
    applyAppearance('dark');
    expect(root().dataset.appearance).toBe('dark');
    expect(themeColors()).toEqual([Colors.dark.background, Colors.dark.background]);

    applyAppearance('system');
    expect(root().dataset.appearance).toBeUndefined();
    expect(themeColors()).toEqual([Colors.light.background, Colors.dark.background]);
  });

  it.each(['light', 'dark'] as const)('starts in %s mode before the app loads when it was picked', (mode) => {
    loadPage(JSON.stringify({ state: { appearance: mode } }));
    expect(root().dataset.appearance).toBe(mode);
    expect(themeColors()).toEqual([Colors[mode].background, Colors[mode].background]);
  });

  it('leaves the page alone with no saved choice, the system default, or unreadable settings', () => {
    for (const saved of [null, JSON.stringify({ state: { appearance: 'system' } }), '{not json']) {
      loadPage(saved ?? undefined);
      expect(root().dataset.appearance).toBeUndefined();
      expect(themeColors()).toEqual([Colors.light.background, Colors.dark.background]);
    }
  });

  it("colors the page with the app's backgrounds", () => {
    for (const mode of ['light', 'dark'] as const) {
      const rule = html.match(new RegExp(`html\\[data-appearance='${mode}'\\] \\{([^}]*)\\}`))?.[1] ?? '';
      expect(rule.toUpperCase()).toContain(Colors[mode].background);
      expect(rule).toContain(`color-scheme: ${mode}`);
    }
  });
});
