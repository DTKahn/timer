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
    expect(html).toContain('<title>About Color Chime – A Visual Timer for Kids, Made by a Parent</title>');
    expect(html).toMatch(/<meta name="description" content="[^"]{50,}" \/>/);
    expect(html).toContain('<link rel="canonical" href="https://colorchime.com/about" />');
    expect(html).toContain('<meta property="og:url" content="https://colorchime.com/about" />');
    expect(html).toContain('<meta property="og:image" content="https://colorchime.com/og-image.png" />');
  });

  it('reads without JavaScript', () => {
    for (const text of ['Why I made it', 'Daniel', 'brush', 'Open the timer']) {
      expect(visible).toContain(text);
    }
    expect(html).not.toContain('id="root"');
  });

  it('describes itself as structured data that parses', () => {
    const about = jsonLd.find((d) => d['@type'] === 'AboutPage');
    expect(about).toMatchObject({
      url: 'https://colorchime.com/about',
      about: { '@type': 'WebApplication', name: 'Color Chime' },
      author: { '@type': 'Person', name: 'Daniel' },
    });
    expect(jsonLd.some((d) => d['@type'] === 'FAQPage')).toBe(true);
  });

  it('answers the same questions it shows', () => {
    const faq = jsonLd.find((d) => d['@type'] === 'FAQPage');
    const headings = [...body.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => plain(m[1]));
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(6);
    for (const q of faq.mainEntity) {
      expect(headings).toContain(q.name);
      expect(visible).toContain(q.acceptedAnswer.text);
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

  it('mentions session recordings where it says what gets saved', () => {
    const faq = jsonLd.find((d) => d['@type'] === 'FAQPage');
    const saved = faq.mainEntity.find((q: { name: string }) => q.name.includes('What gets saved'));
    expect(saved.acceptedAnswer.text).toMatch(/record/i);
  });
});
