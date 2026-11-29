# Timer links: design

**Slug:** `timer-links` · **Date:** Nov 28, 2026 · **Status:** waiting for Daniel's approval

## Why

A link should be able to open Color Chime with a time already set, so the About page's "Set a 2-minute toothbrushing timer" really does open a 2-minute timer. Today every link goes to plain `/`, which opens whatever time was used last. The same links are the first step of the roadmap idea "Ready-made timer links": every content page, shared message and outside mention works better when it opens a timer that's already set.

## What Daniel decided

- **Link style:** a single `t` with units, the way YouTube writes "start at" links:
  - `/?t=2m` is 2 minutes
  - `/?t=1m30s` is a minute and a half (`/?t=1.5m` works too)
  - `/?t=1h30m15s` is 1 hour, 30 minutes and 15 seconds
  - `/?t=2` is 2 minutes: a number on its own is minutes (changed after approval, see below)
- **Set it, don't start it.** The link sets the time and the timer waits for Start. The parent taps Start when brushing actually begins. Browsers also tend to block sound on a page nobody has tapped yet, so a timer that started by itself might finish without its chime.

## Approaches considered

1. **`t` with units (chosen):** `?t=1h30m15s`. Short, reads the way you'd say it, and familiar from YouTube.
2. **A separate setting for each part:** `?h=1&m=30&s=15`. Easy to build, but long and technical-looking when pasted into a message.
3. **Clock style:** `?t=1:30:15`. Compact, but `1:30` could mean either 1 minute 30 seconds or 1 hour 30 minutes.

For building it there is one sensible way: the timer screen reads `t` when it opens. Separate pages such as `/2-minute-timer` are a later step (they need static rendering, see the roadmap's Ideas). They aren't needed for a link to open a timer already set.

## Goals

- `colorchime.com/?t=<time>` opens the timer set to that time, ready to start.
- The About page's toothbrushing link becomes `/?t=2m`.
- The public pages mention the links (see "Public pages" below).

## Non-goals

- Starting the countdown from a link.
- Pages like `/2-minute-timer`, or links for the About page's other uses (leaving the park, bedtime, waiting). Both stay in Ideas.
- A button in the app for copying or sharing a link.

## Anti-goals

- Nothing new on the timer screen (see the "no timer clutter" rule for search work).
- Reloading the page must never reset a timer that's running.

## How it behaves

- **Reading the time.** One or more of `h`, `m` and `s`, in that order, each after a number. Numbers may have decimals (`1.5m`, `0.5h`). Letters can be upper- or lower-case. The total is rounded to the nearest second.
- **A number on its own is minutes:** `?t=1` is 1 minute and `?t=1.5` is a minute and a half.
- **Times the timer can't use are ignored,** and the timer opens as it does today. That covers zero, anything over 23:59:59 (the timer's limit), and anything else that doesn't match.
- **A running or paused timer is replaced** by the link's time. Following a link to a 2-minute timer is a clear request. It works like tapping a favorite: the run that's replaced is saved in History as cancelled.
- **The link is cleared from the address** once it's been used, so the address bar shows `colorchime.com/`. Reloading then can't reset a timer that's running. Search engines already treat `/` as the page's main address (its `canonical` link), so `/?t=2m` doesn't show up as a separate page.
- **On iOS and Android** the same route handles `timer://?t=2m` deep links with the same code. It won't be tried on a device in this item.

## Where the code goes

- A pure function, `parseTimerLink(t)`, returns milliseconds or `null`. It lives in `src/timer/`, with tests written first that cover every case above.
- `src/app/index.tsx` reads `t` with Expo Router's `useLocalSearchParams`. When `t` gives a valid time, the screen calls `setDuration` and then clears the parameter. The saved timer has already loaded by then, because the root layout waits for it before drawing anything, so the saved time can't overwrite the link's time.
- The builder checks Expo Router's SDK 58 docs for the right way to clear a search parameter (`router.setParams` or `router.replace`) before using one.

## Public pages

When this ships:
- The About page: the toothbrushing link becomes `/?t=2m`, and a line is added to "At a glance", along with the same entry in its structured data's `featureList`.
- `public/index.html`: the same `featureList` entry.
- `public/llms.txt`: the link style, so AI assistants can hand people a timer that's already set.
- `public/sitemap.xml`: today's date as the About page's `<lastmod>`.

The timer doesn't look different, so the screenshots stay as they are.

## Release

0.16.0, a feature. Name: "Links that open a timer already set". Changes:
- "A link like colorchime.com/?t=2m opens the timer set to 2 minutes, ready to start."
- "The About page’s toothbrushing link now opens a 2-minute timer."

## Changed after approval

- **Nov 28: a bare number is minutes.** The approved design ignored `?t=1`, because it could mean minutes or seconds. Trying the preview, Daniel expected `?t=1` to open a 1-minute timer, and anyone typing a link by hand likely would too, so a number on its own is now minutes.

## Left to the builder

- **Analytics.** Vercel Web Analytics starts before the timer screen, so it should see the full address. PostHog loads later and will probably see the address after it's been cleared, and the app drops events sent before PostHog has loaded. Counting link opens in PostHog is therefore left out of this item and added to the roadmap's Ideas.
