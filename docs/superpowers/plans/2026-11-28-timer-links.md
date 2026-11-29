# Timer Links Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `colorchime.com/?t=2m` opens the timer set to 2 minutes, ready to start, and the About page's toothbrushing link uses it.

**Architecture:** A pure parser in `src/timer/timer-link.ts` turns `t` into milliseconds or `null`. The timer screen (`src/app/index.tsx`) reads `t` with `useLocalSearchParams`, calls the store's `setDuration`, then clears `t` with `router.setParams({ t: undefined })`. The installed `expo-router` 58.0.33 exports `setParams(params?: Record<string, undefined | string | number | …>)`.

**Tech Stack:** Expo SDK 58, Expo Router 58, Zustand, Jest 30 with Testing Library 14.

**Spec:** `docs/superpowers/specs/2026-11-28-timer-links-design.md`

## Global Constraints

- Link style: one or more of `h`, `m`, `s`, in that order, each after a number that may have decimals; letters in either case; the total is rounded to the nearest second.
- Valid range: more than 0 and at most 23:59:59 (86,399 s). Anything else, including a bare number like `2`, is ignored.
- A link sets the time and never starts the timer.
- Nothing is added to the timer screen.
- Release 0.16.0, name "Links that open a timer already set", with the two change sentences given in the spec.

## Review Focus

1. Reloading after a link was used must not reset a running timer: `t` is cleared after use (Task 2 test: `setParams` called with `{ t: undefined }`).
2. A link opened while a timer runs replaces it and History records the old run as cancelled (Task 2 test).
3. A garbled or out-of-range `t` leaves the saved timer untouched (Task 2 test with `t=abc`).
4. `t` repeated in the address (`?t=2m&t=5m`) arrives as an array: use the first value (Task 2 test).
5. Every `/?t=` link on the public pages must parse to a valid time, so a typo in the HTML can't ship (Task 3 test).

---

### Task 1: Parse a timer link

**Files:**
- Create: `src/timer/timer-link.ts`
- Test: `src/timer/__tests__/timer-link.test.ts`

**Interfaces:**
- Produces: `parseTimerLink(t: string | string[] | undefined): number | null` (milliseconds). An array uses its first item.

- [ ] **Step 1: Write the failing tests.** `it.each` tables:
  - valid: `'2m'→120_000`, `'1m30s'→90_000`, `'1.5m'→90_000`, `'90s'→90_000`, `'1h30m15s'→5_415_000`, `'0.5h'→1_800_000`, `'2M'→120_000`, `'1H'→3_600_000`, `'23h59m59s'→86_399_000`, `'1.4s'→1_000`, `['2m','5m']→120_000`.
  - `null`: `undefined`, `''`, `'2'`, `'0m'`, `'0.2s'` (rounds to 0), `'24h'`, `'1440m'`, `'m'`, `'2m2m'`, `'30s2m'` (wrong order), `'2 m'`, `'-2m'`, `'2m '`, `'abc'`, `[]`.
- [ ] **Step 2: Run** `npx jest src/timer/__tests__/timer-link.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** with one anchored, case-insensitive regex `^(?:(\d+(?:\.\d+)?)h)?(?:(\d+(?:\.\d+)?)m)?(?:(\d+(?:\.\d+)?)s)?$` that requires at least one group. Round the total seconds, then range-check.
- [ ] **Step 4: Run the tests.** Expected: PASS.
- [ ] **Step 5: Commit.**

### Task 2: The timer screen applies the link

**Files:**
- Modify: `src/app/index.tsx`
- Test: `src/__tests__/timer-screen.test.tsx` (its `expo-router` mock gains `useLocalSearchParams` and `router.setParams`)

**Interfaces:**
- Consumes: `parseTimerLink` (Task 1); `useTimer.getState().setDuration`; `useHistory`.

- [ ] **Step 1: Write the failing tests** in a new `describe('timer links')`. Each renders `TimerScreen` with the mocked params, after resetting the stores:
  - `{ t: '2m' }` → `useTimer.getState().timer` is `{ status: 'idle', durationMs: 120_000 }`, and `router.setParams` was called with `{ t: undefined }`.
  - `{ t: '1m30s' }` while the timer is running (`useTimer.getState().start()` before render) → idle at 90,000, and the last History entry has `outcome: 'cancelled'`.
  - `{ t: 'abc' }` → the duration is unchanged and `setParams` isn't called.
  - `{}` → the duration is unchanged and `setParams` isn't called.
  - `{ t: ['2m', '5m'] }` → 120,000.
- [ ] **Step 2: Run** `npx jest src/__tests__/timer-screen.test.tsx`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement** in `TimerScreen`: `const { t } = useLocalSearchParams<{ t?: string | string[] }>()`, plus a `useEffect` keyed on `t` that parses it and, when valid, calls `setDuration` then `router.setParams({ t: undefined })`. Add a one-line comment saying why `t` is cleared (so a reload can't reset a running timer).
- [ ] **Step 4: Run the tests.** Expected: PASS.
- [ ] **Step 5: Commit.**

### Task 3: The public pages and the release

**Files:**
- Modify: `public/about.html`, `public/index.html`, `public/llms.txt`, `public/sitemap.xml` (only if the merge date isn't 2026-11-28), `src/constants/releases.ts`, `app.json`, `ROADMAP.md`
- Test: `src/__tests__/about-page.test.ts`

- [ ] **Step 1: Write the failing tests** in `about-page.test.ts`:
  - `the toothbrushing link opens a 2-minute timer`: the `<a>` whose text is "Set a 2-minute toothbrushing timer" has `href="/?t=2m"`.
  - `every timer link on the public pages opens a valid time`: for `public/about.html`, `public/index.html` and `public/llms.txt`, every `?t=([^"&)\s]+)` match has `parseTimerLink(match) !== null`. At least one match is found across the three files.
- [ ] **Step 2: Run** `npx jest src/__tests__/about-page.test.ts`. Expected: FAIL.
- [ ] **Step 3: Edit the pages:**
  - `about.html`: change the toothbrushing link's `href` to `/?t=2m`. Add an "At a glance" item after the favorites one: "Share a link that opens the timer already set, like colorchime.com/?t=2m for two minutes." Add `"Links that open the timer already set, like colorchime.com/?t=2m"` to `featureList`, after the first entry.
  - `index.html`: the same `featureList` entry, in the same place.
  - `llms.txt`, under "What it does", after the favorites line: "- A link can open the timer already set: add `?t=` and the time, like https://colorchime.com/?t=2m for two minutes, `?t=1m30s`, or `?t=1h30m`. The timer waits for Start."
- [ ] **Step 4: Release:** add 0.16.0 at the top of `RELEASES` with the spec's name and changes and the merge time as `date`. Set `app.json` `version` to `0.16.0`. In `ROADMAP.md`, move `timer-links` to the top of Done as `(0.16.0, <date>)`.
- [ ] **Step 5: Run** `npm run check`. Expected: lint, typecheck and all tests pass.
- [ ] **Step 6: Try it in a browser:** run `npx expo start --web`, then open `/?t=1m30s`. The timer shows 1:30, idle, and the address becomes `/`. Start it and reload: it keeps running. Open `/about`, click the toothbrushing link: the timer shows 2:00.
- [ ] **Step 7: Commit.**
