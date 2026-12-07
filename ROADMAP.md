# Roadmap

The single list of what's being worked on, what's next, and what's been decided. How to work from it is in the "Planning and the roadmap" section of `AGENTS.md`.

Each item has a short **slug**. That slug is also the item's branch name and appears in its spec and plan file names (`docs/superpowers/specs/YYYY-MM-DD-<slug>-design.md`, `docs/superpowers/plans/YYYY-MM-DD-<slug>.md`).

- **In progress:** being worked on now, with a branch.
- **Next:** agreed and coming soon, loosely in priority order, most important first. Any of them can be picked up, not only the first.
- **Later:** agreed to do, but not yet ordered.
- **Ideas:** worth remembering, not yet agreed.
- **Done:** shipped. The newest is at the top, with the release it went out in. The full history is in `src/constants/releases.ts`.
- **Decision log:** every change to an item's scope or approach after it's agreed, and every change to the planning process itself, and why.

## In progress

- **`paper-collage`: construction-paper look.** A hand-made, cut-paper style for the timer.
  - Spikes on `paper-a-svg` (SVG paper pieces), `paper-b-skia` (Skia) and `paper-c-images` (pre-drawn images). `paper-collage` is ahead of them.
  - No spec yet.
  - **Paused since Oct 9:** decide whether to resume, and write the spec before building further.

## Next

- **`analytics-privacy`: privacy and consent for analytics.**
  - **Why:** PostHog stores a lasting ID on each device and records sessions on a site aimed at kids. The site also serves the UK and Canada through colourchime.com, and UK and EU rules generally require consent for non-essential analytics IDs. US rules for child-directed sites (COPPA) treat a lasting ID as personal information. The only privacy statement today is in `public/llms.txt`.
  - **Decide:** run PostHog without cookies (cookieless or memory-only), ask for consent, or both. Whether to keep Vercel Web Analytics alongside PostHog.
  - **Build:** a privacy page; an "ignore this device" switch so Daniel's own testing isn't counted or recorded.
- **`hosting-cleanup`: small fixes left over from the move to Vercel.**
  - Settings shows `()` instead of the commit on builds deployed from the CLI. Change `?? 'dev'` to `|| 'dev'` in `src/app/settings.tsx`.
  - Long-lived cache headers for `/_expo/static/*`, `/assets/*` and `/fonts/*` in `vercel.json`.
  - Missing asset files, and mistyped pages like `/abuot`, return the app page with a 200, which search engines treat as a "soft 404". Keep assets out of the catch-all rewrite, and consider a real not-found response for unknown pages.
  - The old-address redirect is case-sensitive (`/Timer/...`). Add the `i` flag in `pages-redirect/index.html`.
  - `.gitignore` ignores every `.env*` file. Narrow it to `.env*.local`.
  - Three lint warnings (`require()` imports) in `src/analytics/__tests__/start-analytics.web.test.ts`.
  - Check `dtkahn.github.io/timer/settings` in a real browser. It should land on `colorchime.com/settings`.
  - **Housekeeping:** remove merged worktrees (`vercel-hosting`, `pickers-survive-rotation`, `roadmap`). Check the three `worktree-agent-*` branches against the `paper-*` branches before removing them. Merged branches on GitHub were deleted on Nov 28.
  - Two unmerged GitHub branches from earlier sessions: decide whether their work is still wanted, since main has moved on, then merge or delete them.
    - `claude/magical-thompson-q2719v` (Nov 11): lay out the timer from its measured size; fit small screens and match the page background.
    - `claude/sound-selection-delay-jbp0ze` (Oct 8): preload sounds when the picker opens.
- **`staging-workflow`: decide how staging is used.**
  - The `staging` branch is still at 0.12.10, and recent work went straight from feature branches to `main`.
  - Either make "merge to `staging`, try it, then merge to `main`" the routine, or drop `staging` and rely on each branch's preview link.
  - Staging and previews currently need a Vercel login. Decide whether testers should be able to open them.
- **`native-rename`: rename the app to Color Chime on iOS and Android.**
  - `app.json` still says name "Timer", slug `timer`, scheme `timer`.
  - Set the iOS bundle identifier and Android package to Color Chime ones. They're locked once the app is submitted to a store.
  - Show "Colour Chime" on the home screen for UK, Canadian and Australian English.
  - **Before starting, Daniel:** run a trademark search for "Color Chime" and "Colour Chime".
  - **Must happen before** `ios-testflight` or `android-play-store`.

- **`about-page-indexing`: get the About page indexed (right after 0.15.0).** In Google Search Console, inspect `/about` and request indexing; submit it in Bing Webmaster Tools; check Vercel's Firewall isn't blocking AI bots; check `curl -A GPTBot https://colorchime.com/about` returns the full page.
- **`search-query-review`: check what people actually search for.** About four weeks after `about-page` ships (around Dec 26, 2026), look at the real search queries in Google Search Console and Bing Webmaster Tools, update the word list in `docs/audience.md`, and adjust the About page's headings to match.
- **`getting-mentioned`: get Color Chime mentioned elsewhere.** AI assistants and search mostly recommend what other sites mention, and the SEO review of the About page (Nov 28) called this the biggest long-term lever. Point everything at the About page. In order:
  - Find roundups like "best free visual timer for kids" and "visual timer app no ads", and email their authors with Daniel's story (a dad who couldn't find an ad-free one).
  - Product Hunt, and Show HN.
  - Pinterest pins of the dials, linking to the About page (later, to use-case pages).
  - Parenting communities, only where their rules allow it. Teacher groups and lists of free classroom tools.
  - Link the site and the store listings to each other once the store apps exist.

## Later

- **`ios-testflight`:** ship iOS through TestFlight with EAS.
  - When `eas.json` is created, set each build profile's `node` version there too (EAS doesn't read `engines`), and extend `src/__tests__/node-version.test.ts` to check it matches.
- **`android-play-store`:** ship Android on Google Play.
- **`app-icon`:** design the real Color Chime icon.
  - The web uses a provisional icon from `seo-basics`: the app's red dial, in `assets/images/favicon.png`, `public/apple-touch-icon.png`, `public/icon-192.png`, `public/icon-512.png` and the link-preview image `public/og-image.png`.
  - The native app still has Expo's placeholder icon: `assets/images/icon.png`, `assets/expo.icon`, the `android-icon-*` files and `splash-icon.png`.
  - Replace both sets together. **Must happen before** `ios-testflight` or `android-play-store`.
- **`store-listings`:** App Store and Google Play listings. "Color Chime: Visual Timer" in the US; "Colour Chime" listings for en-GB, en-CA and en-AU.
  - **Decided Nov 28:** listed as a tool for parents, not in Apple's Kids Category or Google Play's Families program (see `docs/audience.md`). Use the About page as the Marketing URL (App Store) and Website (Google Play), and add store badges to it once the listings exist.
- **`live-activity-widget`:** a Live Activity (Dynamic Island and Lock Screen) and a home-screen widget, through a Swift WidgetKit target added with `@bacons/apple-targets`.
- **`synced-preferences`:** settings, favorites and history that follow a person across devices. Needs accounts or sync, and a privacy review, since the audience is kids.
  - Accounts would be optional. When they arrive, update the "no accounts" and "no sign-up" wording in `public/llms.txt` (Privacy) and in the link-preview description in `public/index.html`, along with the privacy page.

## Ideas

- **Light and dark mode on iOS and Android (from `appearance-setting`):** when the native apps are built, check that picking Light or Dark mode also changes the status bar, keyboard and alerts, and that going back to System default follows the phone again straight away.
- **About page polish (from the `about-page` review, Nov 28):**
  - Check on an iPhone home-screen install that the About page's header clears the notch (`viewport-fit=cover` is on; the page pads by the safe-area insets).
  - The Settings "About Color Chime" row is a small tap target right above the version line. Give it more padding or `hitSlop`.
  - On iOS and Android, catch a failed `openBrowserAsync` in `src/components/about-link.tsx`.
  - Fonts: convert the Lato files to WOFF2 (about half the size), preload only the Black weight, and reduce the layout jump when Lato replaces the fallback font on the big heading.
  - On the web, opening About while a timer runs leaves the app, so the chime doesn't play until you come back.
  - Wording elsewhere: `analytics-privacy` should note the About page's closing note is now a second privacy statement; `synced-preferences` should list `public/about.html` with the "no accounts" wording; `public/manifest.webmanifest` still describes the app as "for kids".

- **Dial drawn at size zero:** opening a picker briefly draws a dial with size 0, so `src/components/pie-dial.tsx` (`face = c - 1`) logs "<circle> attribute r: A negative value is not valid" twice in the browser console. Harmless; seen on the live site on Nov 27. Clamp the radius at 0 or skip drawing at size 0.
- **Crayon Timer:** a crayon-themed look, or a brand for it. Kept separate from the main name so the app isn't tied to one style.
- **Reuse `npm run screenshots` for the visual version history:** the "Color Chime Evolution" artifact's screens were made with throwaway puppeteer scripts that aren't in the repo. Its scenes (running, finished, pickers, Settings) could become scenes in `scripts/screenshots.mjs`, with an option to write them somewhere other than `public/screenshots/`.
- **Content pages for search (web):** separate, readable pages that people find through search, while the timer screen stays exactly as it is. Discussed Nov 24 as the step after `seo-basics`.
  - Use-case pages (bedtime, tidy-up, toothbrushing, screen time, classroom transitions) and a "Why Color Chime" page. Each has a button that opens the timer already set.
  - Reached from one row in Settings (a real link, so search engines can follow it), the sitemap, and links between the pages. Nothing is added to the timer screen.
  - Needs static rendering (`web.output: "static"`) and per-page titles. The root layout (`src/app/_layout.tsx`) draws nothing until saved settings and fonts load, so content pages must render without waiting for that, or their built HTML is empty.
  - The privacy page from `analytics-privacy` could be the first of these pages.
- **Ready-made timer pages (web):** pages like `/10-minute-timer` that open a timer already set. The plain links they'd point to (`/?t=10m`) come first, in `timer-links`.
  - Google's own built-in timer takes most clicks for plain searches like "5 minute timer", so aim pages at "visual" or "for kids" versions.
  - Links like `/?t=5m` for the About page's other uses (leaving the park, bedtime, waiting).
- **Count timer-link opens in PostHog:** from `timer-links`. The app clears `?t=` once it's used, and PostHog loads after that, so it won't see which links people open. It would need an event that waits for PostHog to finish loading.
- **AI app directories:** a small MCP server with a timer widget (an MCP App) on colorchime.com, listed in ChatGPT's app directory, Claude's Connectors Directory and Google's Connected Apps (Gemini and Search). One build covers all three.
  - ChatGPT doesn't allow apps that explicitly target children under 13, so it would be described as a tool for parents and teachers.
  - Needs no sign-in. Does need a privacy page, a support contact, screenshots, and verification on the OpenAI Platform.
  - A timer inside a chat is weaker than the app, so it's mostly a way to be discovered.
- **Voice assistants:** "Hey Siri, start a Color Chime timer" through App Intents, and Gemini on Android through AppFunctions (Android 16 and up). Both need native code added to the Expo app, so they come after the store apps ship.

## Done

- **`appearance-setting`** (0.17.0, Dec 6, 2026): Settings has an Appearance choice above "When time is up": System default (as before), Light mode or Dark mode. Every screen follows it; on iOS and Android the status bar and keyboard are told too (`Appearance.setColorScheme`), and on the web the page background and browser bar follow, with an inline script in `index.html` so a reload doesn't flash the device's look. Built on the session branch `claude/confident-ritchie-dfapgp`, since cloud sessions can only push there. **Released at Daniel's call without trying the Vercel preview by hand and without a plan doc** (a small change built straight from the spec); the preview built and passed `npm run check`, and the web build was checked in a browser. Not yet tried on iOS or Android. Spec is in `docs/superpowers/specs/`.
- **`timer-links`** (0.16.0, Nov 28, 2026): a link like `colorchime.com/?t=2m` opens the timer set to 2 minutes, waiting for Start (`?t=1m30s`, `?t=1.5m` and `?t=1h30m15s` work too, and a number on its own is minutes, so `?t=2` is the same). A running timer is replaced, and `?t=` is cleared from the address so a reload can't reset it. Expo Router (SDK 58) drops an address change made while the app first draws, so the clearing waits one tick. The About page's toothbrushing link opens a 2-minute timer; the About page, structured data and `llms.txt` mention the links. Checked locally on the dev server and a production build. Spec and plan are in `docs/superpowers/`.
- **`about-page`** (0.15.0, Nov 28, 2026): an About page at `/about` for search and AI assistants, written to parents, with "Why I made Color Chime" in Daniel's own words, the uses with dials in the timer colors, an "At a glance" list with two phone screenshots, and a short privacy note. Restyled in the app's look (Lato, dials). Reached from a Settings row, the sitemap, `llms.txt`, and new crawler-only text on the timer's page. `docs/audience.md` records who we write for and what we never claim; tests enforce the banned claims and keep the feature facts in step with the app; `npm run screenshots` retakes the screenshots. Reviewed by a code reviewer and an SEO reviewer. **Merged without trying the Vercel preview, at Daniel's call**; the built site was checked locally in light and dark at desktop and phone widths. Spec and plan are in `docs/superpowers/`.
- **`expo-sdk-58`** (0.14.6, Nov 27, 2026): Expo SDK 58 (React Native 0.88, React 19.3) with Jest 30 and Testing Library 14. Web safe-area insets kept by wrapping the app in the safe-area library's provider; async routes off on the web. Daniel confirmed on his phone: Safari and home screen, upright and sideways, pickers, Settings, History, and sounds after switching apps. `npm audit --omit=dev` has no high findings; `glob` and `minimatch` (moderate, build and test tooling only) are accepted. Plan is in `docs/superpowers/plans/`.
- **`dependency-refresh`** (0.14.5, Nov 27, 2026): 10 Expo packages brought to SDK 57's expected versions and `npm audit fix` (no `--force`) applied; `expo-doctor` passes 21/21. `npm audit` went from 21 findings to 2, both accepted: `decode-uri-component` (high, ships in the web bundle through `expo-router`; only a crafted link freezing the visitor's own tab; fixed by `expo-sdk-58`, and an override isn't possible because the fixed version can't be loaded by `query-string` 7) and `minimatch` (moderate, only in Expo's native build tooling).
- **`dependency-guardrails`** (0.14.4, Nov 27, 2026): Vercel runs `npm run check` (lint, typecheck, tests) before every build; `npm run deps:report`; one lockfile; install-script denials; other worktrees ignored; the dated monthly reminder and dependency rules in AGENTS.md. Spec and plan are in `docs/superpowers/`.
- **`node-version`** (0.14.3, Nov 27, 2026): `package.json` sets Node to `26.x`, and Vercel builds with it. A test fails if the tests run on another major version. A fix with one obvious approach, so no design doc. Daniel's Mac moved from Node 23 to 26 the same day.
- **`search-registration`** (no release, Nov 27, 2026): colorchime.com is verified in Google Search Console and Bing Webmaster Tools, and the sitemap is submitted to both. Link previews checked: Facebook, X, WhatsApp and Slack get the title and image.
- **`picker-choice-analytics`** (0.14.2, Nov 26, 2026): PostHog gets the color or sound selected each time a picker closes. Spec and plan are in `docs/superpowers/`.
- **`unmask-duration-inputs`** (0.14.1, Nov 25, 2026): session recordings show timer lengths and hex colors.
- **`seo-basics`** (0.14.0, Nov 24, 2026): link previews, the Color Chime name and a provisional dial icon on the web and the home screen, `robots.txt`, a sitemap, `llms.txt`.
- **`posthog-analytics`** (0.13.0, Nov 24, 2026): PostHog on the production web app, with heatmaps and session recordings that hide typed text.
- **`vercel-hosting`** (0.12.10, Nov 23, 2026): moved from GitHub Pages to Vercel at colorchime.com, with production-only Vercel Web Analytics. Spec and plan are in `docs/superpowers/`.

## Decision log

Newest first. Add an entry whenever an item's scope or approach changes after it's agreed, or the planning process in `AGENTS.md` changes.

- **2026-11-28: a number on its own in a timer link is minutes** (`timer-links`).
  - The approved design ignored a bare number like `?t=1`, since it could mean minutes or seconds. Trying the preview, Daniel expected `?t=1` to open a 1-minute timer, so `?t=1` is 1 minute and `?t=1.5` a minute and a half. Units still work as before.
- **2026-11-28: keeping the public pages true as the app changes** (`about-page`).
  - AGENTS.md's Releases section gains "Keep the public pages true": when a release changes what the timer does or how it looks, the About page, the structured data, `llms.txt`, the screenshots and the sitemap date are updated in the same branch.
  - A test compares the colors, sounds and default favorites the pages mention with the app's code, and fails the build when they differ.
  - `npm run screenshots` retakes the About page's phone screenshots from the current app, with a frozen clock so they come out the same every time. It drives the installed Chrome directly, so it adds no packages.
  - Daniel chose all three, including building the script now rather than later.

- **2026-11-28: SEO review of the About page applied** (`about-page`).
  - The About page's title leads with what parents search for ("Free Visual Timer for Kids, Made by a Parent | Color Chime"), since it's the site's only page with text.
  - The timer's page gets text inside `<noscript>`, which only crawlers that skip JavaScript see, with a link to the About page. The timer screen doesn't change.
  - "Parents use" and "families use" are now banned wording, like "used by": we say "for parents to use".
  - `getting-mentioned` moved from Ideas to Next.
  - Daniel's follow-up calls: an "At a glance" feature list and two phone screenshots added (a list of facts, unlike the removed "How it works" steps), two unproven sentences cut, and no contact email in the footer.

- **2026-11-28: About page trimmed and retold** (`about-page`).
  - "How it works" and the questions section were removed: they repeated what the timer shows and weren't likely to help search. Daniel asked to keep only content that helps people find the page.
  - The privacy answer stays as a short note at the end, so the page still says what's saved and that some visits are recorded.
  - "Why I made it" now tells Daniel's actual reasons: ads on other timers, big buttons his son can use, his son picking the color and sound, and multicolor mode for his daycare friends.
  - The page was also restyled in the app's look (Lato, dials in the timer colors).

- **2026-11-28: Color Chime is for parents, not for kids** (`about-page`).
  - We target parents of young children looking for a visual timer to use with their kids. It should feel good to children up to about age 10, but nothing is written to them. Teachers and kids who need to see time are mentioned only by what the timer can do.
  - No claims we can't back up: no "used by", no health or behavior benefits, no naming ADHD or autism without a linked source Daniel has seen.
  - Recorded in `docs/audience.md`, which public pages, `llms.txt` and the store listings follow.
  - Settles the open question in `store-listings`: listed as a tool for parents, not in Apple's Kids Category or Google Play's Families program.

- **2026-11-27: how dependencies are kept current** (`dependency-guardrails`).
  - AGENTS.md gains "Keeping up to date": a dated reminder, due every 30 days, that any session offers when the date has passed. It covers Daniel's Mac tools and `npm run deps:report`. Daniel chose this over a calendar reminder or automatic updates.
  - AGENTS.md gains "Dependencies":
    - packages only through `npx expo install`, never `npm audit fix --force`
    - `overrides` only for code that ships to the browser
    - install-script decisions recorded in `allowScripts`
  - Dependency updates within an SDK are fix releases with standard release text and no design doc. SDK upgrades get a plan doc and a phone test of the preview.
  - Vercel runs `npm run check` (lint, typecheck, tests) before every build. Roll back in Vercel first if a release breaks the site.
  - Dependabot sends alerts only, no update pull requests, because merging one on GitHub would skip the release entry. `expo-doctor` stays out of the build, because it compares against Expo's newest online data and would fail releases whenever Expo publishes a patch.
  - Shaped by an architect-style review of the first proposal, which also found that Expo SDK 58 was out.

- **2026-11-27: AI crawlers are all allowed, including training crawlers.**
  - `public/robots.txt` lets every crawler in: search crawlers (such as OAI-SearchBot, Claude-SearchBot, Googlebot, Bingbot) and training crawlers (such as GPTBot, ClaudeBot, Google-Extended, CCBot).
  - Why: models that learn about Color Chime can recommend it even without a live search, and the site has no writing worth protecting. Visitors' settings and data never appear on public pages.
  - Can be revisited, for example if the content pages grow into substantial original writing. Blocking would only affect future crawling, and search crawlers should stay allowed either way.

- **2026-11-25: Next is loosely ordered.**
  - Items are listed roughly by priority, but any item in **Next** can be picked up, not only the first one.
  - Work that isn't on the roadmap is added to **In progress** when it starts.
  - Choosing an item, or reordering **Next**, doesn't need an entry here.
- **2026-11-25: docs-only changes aren't releases.** Changes that only touch `ROADMAP.md`, `docs/`, `AGENTS.md` or `README.md` need no release entry or version bump.
- **2026-11-25: roadmap created.** Gathered from the Vercel move, the releases since then, the README roadmap and the open branches. Claude suggested starting with `analytics-privacy`, because session recordings on a kids' site carry the most risk.
- **2026-11-24: PostHog added.** It had been held for "decide later" on Nov 23, and shipped in 0.13.0, with session recordings.
- **2026-11-23: chose the name Color Chime and moved hosting to Vercel.**
  - The name fits ages 2 to 10, isn't tied to a visual style, and names the experience: pick a color and a sound.
  - Both colorchime.com and colourchime.com are registered at Namecheap.
  - Existing users start fresh at the new address. That was accepted because the group is small and known.
  - Started with Vercel Web Analytics only.
