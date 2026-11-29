# About page — design

Slug: `about-page`. Approved by Daniel on Nov 28, 2026.

## Why

Daniel wants more people to find Color Chime: through Google and Bing, and when parents ask ChatGPT, Claude or similar assistants for a visual timer. Today the site has one address, and its only readable text is the page metadata and `public/llms.txt`. A real page that answers what parents search for gives search engines and AI assistants something to find, quote and recommend.

Who it's written for, and what it may and may not claim, is in `docs/audience.md`. This page is its first use.

## Goals

- A page at `https://colorchime.com/about` that reads as complete HTML without JavaScript, so search engines and AI fetchers (which mostly don't run JavaScript) see all of it.
- Written to parents of young children, in Daniel's voice, around the uses in `docs/audience.md`: toothbrushing, mornings, leaving daycare, then other everyday transitions.
- Easy for an AI assistant to quote: plain headings, short answers, the facts stated directly (free, no download, no account, works on any phone).
- One clear way to the timer from every section.

## Non-goals

- Separate use-case pages (toothbrushing, bedtime, …) and ready-made timer links (`/10-minute-timer`). They stay on the roadmap as ideas; this page shows what works first.
- Switching the app to pre-built pages (`web.output: "static"`).
- A privacy page. That's `analytics-privacy`.
- Native app changes beyond the Settings row.

## Anti-goals

- **Anything added to the timer screen.** The timer screen stays exactly as it is.
- **Claims we can't back up:** see "What we never say" in `docs/audience.md`.
- **Writing to children.** It's a page for parents.
- **Keyword stuffing.** It has to read well to a parent first.

## Approaches

- **A. A hand-written HTML page in `public/` (chosen).** Vercel serves real files before its catch-all rule, so `/about` is full HTML for every crawler. Fast, and it can't affect the timer. Styled separately from the app, and future content pages would repeat its header and footer.
- **B. Pre-built app pages (`web.output: "static"`) with About as an app screen.** Shares the app's components and scales to more pages, but the root layout shows nothing until saved settings and fonts load, so it would need reworking and a full retest of the timer. Too much risk for one page.
- **C. A build script that turns Markdown into HTML.** Shared template and plain-text writing, but custom tooling that only pays off with several pages.

Daniel chose A on Nov 28. When the use-case pages come up, choose between B and C knowing how this page did.

## The page

`public/about.html`, served at `/about` (Vercel's `cleanUrls` already drops `.html` and redirects `/about.html` to `/about`).

**Head**
- Title: "About Color Chime – A Visual Timer for Kids, Made by a Parent".
- Description, in the parent's terms: a free visual timer for parents to use with young kids: toothbrushing, mornings, leaving the playground; no download, no account, no ads.
- Canonical `https://colorchime.com/about`, Open Graph and Twitter tags reusing `og-image.png`, the same icons, manifest and theme colors as `index.html`.
- Structured data: an `AboutPage` whose `about` is the `WebApplication` from `index.html` and whose author is a `Person` named Daniel.

**Body, in this order**
1. **Heading and opening:** "A visual timer for kids, made by a parent." Two or three sentences on what it is, then an "Open the timer" button.
2. **Why I made Color Chime:** Daniel's note in the first person: timers online had ads and weren't made for young children; big buttons his son can use; his son picks the color and sound; toothbrushing, breakfast before getting dressed, daycare friends and why multicolor mode exists. Signed "Daniel".
4. **Ways to use it:** a short section for each, headed in the parent's words:
   - Brushing teeth (two minutes)
   - Getting out the door in the morning
   - Leaving the playground or daycare
   - When screen time ends
   - Tidy-up
   - Bath time and bedtime
   - Taking turns
   - With a group of kids (multicolor rings)
   - Waiting for something
5. **Also handy:** "In the classroom" (a projector or smart board) and "For kids who need to see time" (the color shows time without numbers). Worded as in `docs/audience.md`.
6. **Closing:** "Open the timer", and a short privacy note: no account, settings and history saved only in the browser, analytics, and that some visits are recorded with anything typed hidden.
7. **Footer:** "Open the timer", "What's new" (`/releases`), and the year.

If a sourced sentence about visual timers and transitions (or naming ADHD or autism) is found, it's shown to Daniel before it goes on the page.

**Changed Nov 28, at Daniel's request:** "How it works" and "Questions parents ask" were removed. Both repeated what the timer and the opening paragraph already show, and neither was likely to bring in searches (Google no longer shows question-and-answer results for most sites). The privacy answer became a short note at the end, and "With a group of kids" was added to the uses.

**Added Nov 28, after an SEO review, with Daniel's OK:** an "At a glance" list of the timer's features, beside two phone screenshots (the color picker, and a multi-color timer running), served from `public/screenshots/` as WebP. The same features and screenshots are in the app's structured data on both pages. Two sentences were cut because they were unsourced or untested: "Some children find it hard to picture how long 'ten minutes' is" and "can be read from across the room".

**Look:** the app's background, text and accent colors, light and dark (following the device), one readable column on phones.

Restyled on Nov 28 at Daniel's request for a cleaner, modern look:
- **Type:** the app's own typeface, Lato (Regular, Bold, Black), served from `public/fonts/`. This replaces the device fonts planned at first.
- **Hero:** a large dial drawn like the app's, which runs down once from full to two-thirds as the page loads (no motion for people who ask for reduced motion).
- **Uses:** each use gets a small dial in its own timer color.
- **Your note:** "Why I made Color Chime" sits on a white band, like the dial's face on the page.
- **Ending:** a closing button to open the timer.

**Analytics:** Vercel Web Analytics only (cookieless), so visits to the page are counted. No PostHog on this page until `analytics-privacy` is decided.

## Other changes

- **Settings:** one row, "About Color Chime", near the version line. On the web it's a real link to `/about`; on iOS and Android it opens `https://colorchime.com/about` in the browser.
- **`public/sitemap.xml`:** add `/about`.
- **`public/llms.txt`:** the opening line speaks to parents ("a free visual timer parents use with young kids") instead of "made for parents and teachers"; the "Good for" list matches the uses above; a link to the about page under Links.
- **`public/index.html`:** the meta, Open Graph and structured-data descriptions are reworded for parents. The title stays "Color Chime – Visual Timer for Kids", because that's the phrase parents search for and it describes what the product is.
- **Tests:** the about page exists, has its title, description and canonical, its structured data parses, it says what gets saved (including recordings), it's in the sitemap and linked from `llms.txt`, and none of the public text uses the phrases in "What we never say" (a list of banned phrases such as "used by", "helps kids with", "ADHD", "autism", "therap").
- **Release:** a new feature, so 0.15.0. Name: "An About page". Changes: "There's a new About page that explains what Color Chime is and how families use it." and "Settings has a link to it."

## Left to the builder

The exact wording (Daniel reviews it on the preview), the page's markup and CSS, the dial drawing, the test layout, and how the Settings row opens the browser on iOS and Android.

## Follow-ups to add to the roadmap

- About four weeks after release: check the real search queries in Google Search Console and Bing, and update the word list in `docs/audience.md`.
- `store-listings`: decided — list as a tool for parents, not in the kids' categories.
