import { parseTimerLink } from '@/timer/timer-link';

// The project has no Node type definitions, so type the one fs call used here.
const { readFileSync } = jest.requireActual<{
  readFileSync(path: string, encoding: 'utf8'): string;
}>('fs');

// Jest runs from the project root.
const html = readFileSync('public/about.html', 'utf8');

/** Visible text: tags and scripts removed, entities that matter decoded, whitespace collapsed. */
function plain(markup: string): string {
  return markup
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const body = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
const visible = plain(body);

const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) =>
  JSON.parse(m[1]),
);

describe('the About page', () => {
  it('has its own title, description and canonical', () => {
    expect(html).toContain('<title>Free Visual Timer for Kids, Made by a Parent | Color Chime</title>');
    // Google cuts descriptions at about 155–160 characters.
    const description = html.match(/<meta name="description" content="([^"]+)" \/>/)![1];
    expect(description.length).toBeGreaterThanOrEqual(100);
    expect(description.length).toBeLessThanOrEqual(155);
    expect(description).toContain('no ads');
    expect(html).toContain('<link rel="canonical" href="https://colorchime.com/about" />');
    expect(html).toContain('<meta property="og:url" content="https://colorchime.com/about" />');
    expect(html).toContain('<meta property="og:image" content="https://colorchime.com/og-image.png" />');
  });

  it('reads without JavaScript', () => {
    for (const text of ['Why I made Color Chime', 'Daniel', 'brush', 'Open the timer']) {
      expect(visible).toContain(text);
    }
    expect(html).not.toContain('id="root"');
  });

  it('describes itself as structured data that parses', () => {
    const about = jsonLd.find((d) => d['@type'] === 'AboutPage');
    expect(about).toMatchObject({
      '@id': 'https://colorchime.com/about#page',
      url: 'https://colorchime.com/about',
      inLanguage: 'en',
      isPartOf: { '@id': 'https://colorchime.com/#website' },
      about: { '@type': 'WebApplication', '@id': 'https://colorchime.com/#app', name: 'Color Chime' },
      author: { '@type': 'Person', '@id': 'https://colorchime.com/about#daniel', name: 'Daniel' },
    });
    expect(about.about.author).toEqual({ '@id': 'https://colorchime.com/about#daniel' });
    expect(JSON.stringify(about).toLowerCase()).not.toContain('how it works');
  });

  it('tells why Daniel made it, in his own words', () => {
    for (const text of ['covered in ads', 'little fingers', 'toothbrushing', 'multi-color mode', 'daycare pickup', 'happy to share it']) {
      expect(visible).toContain(text);
    }
  });

  it('leaves out sections that only repeat what the timer shows', () => {
    // Daniel asked on Nov 28 to keep only content that helps people find the page.
    expect(visible).not.toContain('How it works');
    expect(visible).not.toContain('Questions parents ask');
    expect(jsonLd.some((d) => d['@type'] === 'FAQPage')).toBe(false);
  });

  it('only says what we know is true', () => {
    // Unsourced, or not tried yet (Nov 28): see "What we never say" in docs/audience.md.
    expect(visible).not.toContain('hard to picture');
    expect(visible).not.toContain('across the room');
  });

  it('lists the timer’s features at a glance', () => {
    for (const text of ['At a glance', '20 colors', 'bell, bird, guitar, watch', 'home screen', 'Keep the screen on']) {
      expect(visible).toContain(text);
    }
    const app = jsonLd.find((d) => d['@type'] === 'AboutPage').about;
    expect(app.featureList.length).toBeGreaterThanOrEqual(5);
    // The same app is described on the timer's page; keep the two descriptions in step.
    const index = readFileSync('public/index.html', 'utf8');
    const indexApp = [...index.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1]))
      .find((d) => d['@type'] === 'WebApplication');
    expect(indexApp.featureList).toEqual(app.featureList);
    expect(indexApp.screenshot).toEqual(app.screenshot);
  });

  it('shows the timer on a phone', () => {
    const images = [...body.matchAll(/<img [^>]*>/g)].map((m) => m[0]);
    expect(images.length).toBeGreaterThanOrEqual(2);
    for (const img of images) {
      expect(img).toMatch(/ src="\/screenshots\/[a-z0-9-]+\.webp"/);
      expect(img).toMatch(/ alt="[^"]{20,}"/);
      expect(img).toMatch(/ width="\d+" height="\d+"/);
    }
    const app = jsonLd.find((d) => d['@type'] === 'AboutPage').about;
    const srcs = images.map((img) => `https://colorchime.com${img.match(/ src="([^"]+)"/)![1]}`);
    expect(app.screenshot).toEqual(srcs);
  });

  it('shows only screenshots that npm run screenshots makes', () => {
    const script = readFileSync('scripts/screenshots.mjs', 'utf8');
    const list = script.slice(script.indexOf('const SCENES = ['), script.indexOf('\n];', script.indexOf('const SCENES = [')));
    const scenes = [...list.matchAll(/name: '([a-z0-9-]+)'/g)].map((m) => m[1]);
    const shown = [...body.matchAll(/ src="\/screenshots\/([a-z0-9-]+)\.webp"/g)].map((m) => m[1]);
    expect(shown.sort()).toEqual(scenes.sort());
  });

  it('draws no arc that starts where it ends (browsers skip those, leaving odd shapes)', () => {
    const paths = [...body.matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => m[1]);
    expect(paths.length).toBeGreaterThan(0);
    for (const d of paths) {
      const tokens = d.trim().split(/[\s,]+/);
      let x = 0;
      let y = 0;
      for (let i = 0; i < tokens.length; ) {
        const command = tokens[i++];
        if (command === 'M' || command === 'L') {
          x = Number(tokens[i++]);
          y = Number(tokens[i++]);
        } else if (command === 'A') {
          i += 5;
          const ex = Number(tokens[i++]);
          const ey = Number(tokens[i++]);
          expect({ d, from: [x, y] }).not.toEqual({ d, from: [ex, ey] });
          x = ex;
          y = ey;
        }
      }
    }
  });

  it('points at files that exist', () => {
    const local = [...html.matchAll(/(?:href|src)="(\/[^"#]+\.[a-z0-9]+)"|url\('(\/[^']+)'\)/g)].map((m) => m[1] ?? m[2]);
    expect(local).toContain('/fonts/Lato_900Black.ttf');
    for (const path of local) {
      expect(() => readFileSync(`public${path}`, 'utf8')).not.toThrow();
    }
  });

  it('links to the timer', () => {
    expect(html).toContain('href="/"');
  });

  it('describes the timer in the words of the links to it', () => {
    // The timer's own page has no text crawlers can read, so link text says what it is. Links that
    // open it already set (/?t=2m) still point at that page.
    const linkTexts = [...body.matchAll(/<a[^>]* href="\/(?:\?t=[^"]*)?"[^>]*>([\s\S]*?)<\/a>/g)].map((m) =>
      plain(m[1]),
    );
    expect(linkTexts).toContain('Start a free visual timer');
    expect(linkTexts).toContain('Set a 2-minute toothbrushing timer');
  });

  /** Runs the page's analytics snippet as if loaded at `hostname`; returns the script URLs it adds. */
  function scriptsAddedOn(hostname: string): string[] {
    const snippet = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
      .map((m) => m[1])
      .find((src) => src.includes('/_vercel/insights/script.js'));
    if (!snippet) throw new Error('no analytics snippet found');
    const added: string[] = [];
    const document = {
      createElement: () => ({}) as { src?: string },
      head: { appendChild: (el: { src: string }) => added.push(el.src) },
    };
    new Function('location', 'document', 'window', snippet)({ hostname }, document, {});
    return added;
  }

  it.each(['colorchime.com', 'www.colorchime.com', 'colourchime.com', 'www.colourchime.com'])(
    'counts visits on the live site (%s)',
    (host) => {
      expect(scriptsAddedOn(host)).toEqual(['/_vercel/insights/script.js']);
    },
  );

  it.each(['localhost', 'timer-git-about-page-daniel.vercel.app', 'colorchime.com.example.org'])(
    'doesn’t count visits anywhere else (%s)',
    (host) => {
      expect(scriptsAddedOn(host)).toEqual([]);
    },
  );

  it('has no PostHog', () => {
    expect(html.toLowerCase()).not.toContain('posthog');
  });

  it('says what gets saved, including that some visits are recorded', () => {
    expect(visible).toContain('No account');
    expect(visible).toContain('records some visits');
  });
});

describe('timer links on the public pages', () => {
  it('the toothbrushing link opens a 2-minute timer', () => {
    expect(body).toMatch(/<a href="\/\?t=2m">Set a 2-minute toothbrushing timer<\/a>/);
  });

  it('every timer link opens a time the timer can use', () => {
    const links = ['public/about.html', 'public/index.html', 'public/llms.txt'].flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/\?t=([^"&)`\s,]+)/g)].map((m) => m[1]),
    );
    expect(links.length).toBeGreaterThan(0);
    for (const t of links) expect([t, parseTimerLink(t)]).not.toEqual([t, null]);
  });
});
