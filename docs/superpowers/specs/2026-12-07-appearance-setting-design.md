# Appearance setting: design

**Slug:** `appearance-setting`
**Status:** draft, waiting for Daniel's approval
**Release:** 0.17.0 (a new feature)

## What changes for the person using the app

Settings gains an **Appearance** section with three choices: **System**, **Light** and **Dark**. System is the default and behaves exactly as today (follows the phone or computer). Light or Dark keeps the timer in that look whatever the device is set to. The choice is saved with the other settings.

## Approach

One place decides the scheme, and everything that already asks for it keeps asking the same way.

1. **Setting.** `src/store/settings.ts` gains `appearance: 'system' | 'light' | 'dark'` (default `'system'`) and `setAppearance`. Store version goes from 2 to 3; `migrateSettings` sets `'system'` when the value is missing or unknown, so existing users see no change.
2. **Hook.** `src/hooks/use-color-scheme.ts` stops re-exporting React Native's hook and becomes ours: it reads `appearance`, and for `'system'` returns React Native's `useColorScheme()`; otherwise it returns the chosen scheme. `useTheme()` and the root layout already call this hook, so every screen, the navigation theme and the dial follow with no other changes.
3. **Native system UI (iOS and Android).** When the setting changes, call React Native's `Appearance.setColorScheme(...)` so the status bar, keyboard, alerts and native switches match too (`'unspecified'` for System). Checked against the SDK 58 / React Native 0.88 docs before building; the web skips it.
4. **Web page background.** `public/index.html` paints the page background from `prefers-color-scheme` before the app loads. With Light or Dark chosen against the device, that edge (visible on iOS while rotating, and for a moment while loading) would be the wrong color. The app will set `color-scheme` and the background color on `<html>`, and the `theme-color` meta tags, to the chosen scheme once it loads. A small inline script in `index.html` could also read the saved setting from `localStorage` before the app loads, to remove the brief flash on first paint (see question 2).
5. **Settings UI.** A segmented control in the same style as the existing Single / Multiple switch (rounded pill, the timer color marks the active choice), with `radiogroup` / `radio` roles. It reuses the switch's look by generalising `ColorModeSwitch` into a small `SegmentedControl` component, rather than copying it.

## Where it goes in Settings

After "When time is up" and before "Favorites" (see question 1).

## Tests (written first)

- `migrateSettings`: version 2 data gains `appearance: 'system'`; an unknown value falls back to `'system'`.
- The hook: `'system'` follows the device; `'light'` and `'dark'` override it.
- Settings screen: the three choices render, the saved one is selected, and pressing one saves it.

## Release and public pages

- Release entry 0.17.0, "Light and dark mode", one change: "Choose Light or Dark in Settings to keep the timer in that look, or leave it on System to follow your device." `app.json` version 0.17.0.
- About page "At a glance" list, the structured data in `public/index.html` and `public/about.html`, and `public/llms.txt`: mention the choice if they already describe light/dark behaviour (to check while building). Sitemap `<lastmod>` for any page that changes. No new screenshots: the timer screen doesn't change.

## Not included

- No per-screen or scheduled (sunset) switching.
- The About page itself keeps following the device; it's a separate static page.

## Questions for Daniel

1. **Placement.** After "When time is up" and before "Favorites", or first in Settings?
2. **Web first paint.** Add the small inline script to `index.html` so the right background shows before the app loads (a few lines, no package), or accept a brief flash of the device's color on load?
3. **Labels.** "Appearance" with "System / Light / Dark"? ("Automatic" is an alternative to "System".)
