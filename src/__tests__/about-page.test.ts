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

  it('links to the timer', () => {
    expect(html).toContain('href="/"');
  });

  it('only counts visits on the live site', () => {
    expect(html).toContain('/_vercel/insights/script.js');
    for (const host of ['colorchime.com', 'www.colorchime.com', 'colourchime.com', 'www.colourchime.com']) {
      expect(html).toContain(`'${host}'`);
    }
    expect(html.toLowerCase()).not.toContain('posthog');
  });
});
