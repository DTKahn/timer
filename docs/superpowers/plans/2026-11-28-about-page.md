# About page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A hand-written, crawlable About page at `colorchime.com/about`, written to parents in Daniel's voice, reached from Settings, the sitemap and `llms.txt`.

**Architecture:** A static `public/about.html` that Expo copies into `dist/`; Vercel serves it at `/about` before the catch-all rewrite (`cleanUrls` is on). No JavaScript needed to read it. The app gains one Settings row that links to it.

**Tech Stack:** Plain HTML/CSS, Expo SDK 58 (`expo-web-browser` for the native link), Jest.

**Spec:** `docs/superpowers/specs/2026-11-28-about-page-design.md`; audience and claim rules in `docs/audience.md`.

## Global Constraints

- The timer screen (`src/app/index.tsx` and its components) doesn't change.
- Public text follows "What we never say" in `docs/audience.md`: no "used by", no health or behavior claims, no "ADHD", "autism" or "therapist" without a linked source Daniel has seen.
- Written to parents ("your child"), in Daniel's first person in "Why I made it", signed "Daniel".
- Every general fact (such as "dentists recommend two minutes") links to a credible source.
- Home page `<title>` stays `Color Chime – Visual Timer for Kids` (matches `SITE_TITLE`).
- About page title: `About Color Chime – A Visual Timer for Kids, Made by a Parent`; canonical `https://colorchime.com/about`.
- Analytics on the about page: Vercel Web Analytics only, and only on the production hosts (`colorchime.com`, `www.colorchime.com`, `colourchime.com`, `www.colourchime.com`). No PostHog.
- Release 0.15.0, "An About page", with the two changes from the spec.

## Review Focus

- **Dark mode:** a phone set to dark should get the dark palette (`#141619` background, `#EEF0F2` text), not white. Checked in the browser in Task 5.
- **Narrow phones (320px wide):** no sideways scrolling; buttons wrap. Checked in the browser in Task 5.
- **`/about.html` and `/about/`:** both should end up at `/about` (Vercel `cleanUrls`), not at the timer. Checked on the preview in Task 5.
- **FAQ drift:** the structured-data answers must match the visible ones, or Google treats it as spam. A test in Task 1 compares them.
- **Previews counting as visitors:** the analytics script must not load on preview or localhost hosts. A test in Task 1 checks the host list.

---

### Task 1: The about page

**Files:**
- Create: `public/about.html`
- Test: `src/__tests__/about-page.test.ts`

**Interfaces:**
- Produces: the published path `/about` and the file `public/about.html`, which Task 2's tests read.

- [ ] **Step 1: Write the failing tests** in `src/__tests__/about-page.test.ts`, reading the file with `jest.requireActual('fs')` as `src/constants/__tests__/site.test.ts` does:
  - `has its own title, description and canonical`: contains `<title>About Color Chime – A Visual Timer for Kids, Made by a Parent</title>`, a `<meta name="description"`, `<link rel="canonical" href="https://colorchime.com/about" />`, `og:url` with the same address, and `og:image` `https://colorchime.com/og-image.png`.
  - `reads without JavaScript`: the text between `<body>` and `</body>`, with `<script>` blocks removed, contains "Why I made it", "Daniel", "brush" and "Open the timer"; there is no `id="root"`.
  - `describes itself as structured data that parses`: every `application/ld+json` block parses; one has `@type` `AboutPage` with `about.@type` `WebApplication` and `author.name` `Daniel`; one has `@type` `FAQPage`.
  - `answers the same questions it shows`: each `mainEntity[].name` in the FAQPage appears in the page as an `<h3>`, and each `acceptedAnswer.text` appears in the page verbatim (compare after collapsing whitespace and stripping tags).
  - `links to the timer`: contains `href="/"`.
  - `only counts visits on the live site`: the page contains `/_vercel/insights/script.js`, contains the hostname list `colorchime.com`, `www.colorchime.com`, `colourchime.com`, `www.colourchime.com`, and doesn't contain `posthog`.

- [ ] **Step 2: Run** `npx jest src/__tests__/about-page.test.ts`. Expected: FAIL (file not found).

- [ ] **Step 3: Write `public/about.html`** following the spec's "The page" section: the head (meta, Open Graph, Twitter card, icons, manifest, theme colors as in `public/index.html`), the seven body sections in order, the two JSON-LD blocks, CSS with the app's palette from `src/constants/theme.ts` via `prefers-color-scheme`, a system font stack, one column up to about 680px wide, and a small inline SVG dial near the heading. The analytics snippet is an inline script that appends `/_vercel/insights/script.js` (with `window.va` queue setup) only when `location.hostname` is in the list above. Find a credible source for the two-minute toothbrushing guidance (for example the American Dental Association's MouthHealthy site) and link it; leave out any general fact you can't source. FAQ answers must be true of the app today; check each against `public/llms.txt` and the app code.

- [ ] **Step 4: Run** `npx jest src/__tests__/about-page.test.ts`. Expected: PASS.

- [ ] **Step 5: Commit** `public/about.html` and the test: `Add the About page`.

### Task 2: Site-wide wording, sitemap and the claims guard

**Files:**
- Modify: `public/llms.txt`, `public/index.html` (descriptions only), `public/sitemap.xml`
- Test: `src/__tests__/public-text.test.ts`

**Interfaces:**
- Consumes: `public/about.html` from Task 1.

- [ ] **Step 1: Write the failing tests** in `src/__tests__/public-text.test.ts`:
  - `lists the about page in the sitemap`: `public/sitemap.xml` contains `<loc>https://colorchime.com/about</loc>`.
  - `links the about page from llms.txt`: contains `https://colorchime.com/about`.
  - `speaks to parents`: `llms.txt` doesn't contain `made for parents and teachers`; it contains `parents`.
  - `makes no claims we can't back up`: for each of `public/about.html`, `public/index.html`, `public/llms.txt`, the lowercased text matches none of `/used by/`, `/loved by/`, `/helps (kids|children) with/`, `/adhd/`, `/autis/`, `/therap/`, `/proven/`, `/reduces? (meltdowns|tantrums)/`. The test names the file and phrase on failure. A comment says to update `docs/audience.md` first if a sourced exception is ever approved.

- [ ] **Step 2: Run** `npx jest src/__tests__/public-text.test.ts`. Expected: FAIL on the sitemap, the llms.txt link and the parents wording.

- [ ] **Step 3: Edit the files**:
  - `sitemap.xml`: add the `/about` `<url>`.
  - `llms.txt`: the opening speaks to parents ("a free visual timer parents use with their young kids…"); "Good for" lists toothbrushing, mornings, leaving the playground or daycare, screen time, tidy-up, bath and bedtime, taking turns and waiting, then classroom screens and kids who can't read a clock yet as capabilities; add `- [About Color Chime](https://colorchime.com/about): why it was made and how families use it` under Links.
  - `index.html`: reword `description`, `og:description` and the JSON-LD `description` for parents. Leave `<title>` and `og:title` alone.

- [ ] **Step 4: Run** `npx jest src/__tests__/public-text.test.ts src/constants/__tests__/site.test.ts`. Expected: PASS.

- [ ] **Step 5: Commit**: `Point the site's descriptions at parents and list the About page`.

### Task 3: The Settings row

**Files:**
- Create: `src/components/about-link.tsx`
- Modify: `src/app/settings.tsx` (render `<AboutLink />` just above the version line)
- Test: `src/components/__tests__/about-link.test.tsx`

**Interfaces:**
- Produces: `export function AboutLink(): React.JSX.Element` and `export const ABOUT_URL = 'https://colorchime.com/about'`.

- [ ] **Step 1: Write the failing tests** with `@testing-library/react-native` and a mock of `expo-web-browser` (`openBrowserAsync: jest.fn()`):
  - `shows "About Color Chime"`: the text renders with role `link`.
  - `opens the about page in the browser on iOS and Android`: with `Platform.OS` set to `ios`, pressing it calls `openBrowserAsync('https://colorchime.com/about')`.
  - `is a plain link to /about on the web`: with `Platform.OS` set to `web`, the rendered element has `href` `/about` and pressing it doesn't call `openBrowserAsync`.

- [ ] **Step 2: Run** `npx jest src/components/__tests__/about-link.test.tsx`. Expected: FAIL (module not found).

- [ ] **Step 3: Implement `AboutLink`** as a `ThemedText` (`type="small"`, `themeColor="textSecondary"`, underlined) with `role="link"`. On the web, pass `href="/about"` (react-native-web renders an `<a>`, so the browser does a full page load and crawlers can follow it; `href` isn't in RN's types, so spread it the way `settings.tsx` spreads `activeThumbColor`). Elsewhere, `onPress` calls `WebBrowser.openBrowserAsync(ABOUT_URL)`.

- [ ] **Step 4: Run** `npx jest src/components/__tests__/about-link.test.tsx`. Expected: PASS.

- [ ] **Step 5: Commit**: `Link to the About page from Settings`.

### Task 4: Release entry and roadmap

**Files:**
- Modify: `src/constants/releases.ts`, `app.json`, `ROADMAP.md`, `docs/superpowers/specs/2026-11-28-about-page-design.md`

- [ ] **Step 1:** Add the 0.15.0 entry at the top of `RELEASES` with name `An About page` and changes `There's a new About page that explains what Color Chime is and how families use it.` and `Settings has a link to it.` Set the date to the merge time when merging (placeholder until then). Set `app.json` `version` to `0.15.0`.
- [ ] **Step 2:** Mark the spec approved (Nov 28, 2026). In `ROADMAP.md`, add the two follow-ups from the spec: under **Next**, `search-query-review` (about four weeks after release, check real queries in Search Console and Bing and update `docs/audience.md`); and update `store-listings` to say it's decided as a parents' tool.
- [ ] **Step 3: Run** `npx jest src/constants/__tests__/releases.test.ts`. Expected: PASS.
- [ ] **Step 4: Commit**: `Release 0.15.0: An About page`.

### Task 5: Check everything

- [ ] **Step 1: Run** `npm run check`. Expected: lint, typecheck and all tests pass.
- [ ] **Step 2: Run** `npx expo export -p web` and confirm `dist/about.html` exists.
- [ ] **Step 3:** Serve `dist/` locally and open `/about.html` in the browser pane: light and dark, 375px and 320px wide, every link works, and the "Open the timer" button reaches the timer. Open Settings in the app and follow the About row.
- [ ] **Step 4:** After Daniel pushes, try the Vercel preview: `/about`, `/about.html` and `/about/` all show the page, and `curl` of `/about` returns the full text (no JavaScript needed).

## Release

Released as 0.15.0 on Nov 28, 2026. Daniel chose to skip trying the Vercel preview (Task 5, Step 4). The built site was checked locally instead: light and dark, desktop, 375px and 320px wide, the Settings row, and the timer unchanged. `/about.html` and `/about/` redirects are checked on the live site after release.
