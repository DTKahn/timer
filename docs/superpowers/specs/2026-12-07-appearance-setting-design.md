# Appearance setting: design

**Slug:** `appearance-setting`
**Status:** approved Dec 7, 2026 (see Decisions)
**Release:** 0.17.0 (a new feature)

## What changes for the person using the app

Settings gains an **Appearance** section with three choices: **System default**, **Light mode** and **Dark mode**. System default is the default and behaves exactly as today (follows the phone or computer). Light or Dark keeps the timer in that look whatever the device is set to. The choice is saved with the other settings.

## Approach

One place decides the scheme, and everything that already asks for it keeps asking the same way.

1. **Setting.** `src/store/settings.ts` gains `appearance: 'system' | 'light' | 'dark'` (default `'system'`) and `setAppearance`. No store version bump: settings saved before this have no `appearance`, so they get the default, and the hook treats any unknown value as the system default.
2. **Hook.** `src/hooks/use-color-scheme.ts` stops re-exporting React Native's hook and becomes ours: it reads `appearance`, and for `'system'` returns React Native's `useColorScheme()`; otherwise it returns the chosen scheme. `useTheme()` and the root layout already call this hook, so every screen, the navigation theme and the dial follow with no other changes.
3. **Native system UI (iOS and Android).** When the setting changes, call React Native's `Appearance.setColorScheme(...)` so the status bar, keyboard, alerts and native switches match too (`'auto'` for the system default, which removes the override; checked in React Native 0.88's source). In `src/platform/appearance.ts`.
4. **Web page background.** `public/index.html` paints the page background from `prefers-color-scheme` before the app loads. With Light or Dark chosen against the device, that edge (visible on iOS while rotating, and for a moment while loading) would be the wrong color. So `src/platform/appearance.web.ts` sets `data-appearance` on `<html>` (CSS in `index.html` turns that into the background and `color-scheme`) and the `theme-color` meta tags. A small inline script in `index.html` does the same from the saved setting in `localStorage` before the app loads, so a reload doesn't flash the device's look.
5. **Settings UI.** Three rows, one per choice, with a check in the timer color on the chosen one (`radiogroup` / `radio` roles), in `src/components/appearance-picker.tsx`. A segmented control like Single / Multiple was the first idea, but the full labels don't fit across a small phone.

## Where it goes in Settings

After "Timer color" and before "When time is up" (Daniel, Dec 7).

## Tests (written first)

- The store: `appearance` defaults to `'system'` and can be set.
- The hook: `'system'` follows the device; `'light'` and `'dark'` override it; an unknown value follows the device.
- The web page: `public/index.html`'s inline script, run in a test browser page, applies a saved choice and ignores none, the system default or unreadable settings; the app's web helper sets and clears it.
- The Appearance rows: the three choices render, the saved one is selected, and pressing one saves it.

## Release and public pages

- Release entry 0.17.0, "Choose light or dark mode". `app.json` version 0.17.0.
- The About page's "At a glance" line and `public/llms.txt` now mention picking a mode in Settings; the About page's sitemap `<lastmod>` is Dec 7. The structured data already says "Light and dark mode", so it's unchanged. No new screenshots: the timer screen doesn't change.

## Not included

- No per-screen or scheduled (sunset) switching.
- The About page itself keeps following the device; it's a separate static page.

## Decisions (Dec 7)

- **Labels:** Daniel asked for "system default, light mode or dark mode", so the choices are "System default", "Light mode" and "Dark mode", under the heading "Appearance".
- **Placement:** above "When time is up", at Daniel's request after seeing the first build (which had it below).
- **Web first paint:** Daniel chose to avoid the flash, so the inline script in `index.html` applies the saved choice before the app loads.
- **Rows instead of a segmented control:** the three labels don't fit side by side on a small phone.
