// The project has no Node type definitions, so type the one fs call used here.
const { readFileSync } = jest.requireActual<{
  readFileSync(path: string, encoding: 'utf8'): string;
}>('fs');

// Jest runs from the project root.
const read = (file: string) => readFileSync(file, 'utf8');
const llms = read('public/llms.txt');

describe('the public text', () => {
  it('lists the about page in the sitemap', () => {
    expect(read('public/sitemap.xml')).toContain('<loc>https://colorchime.com/about</loc>');
  });

  it('links the about page from llms.txt', () => {
    const line = llms.split('\n').find((l) => l.includes('https://colorchime.com/about'));
    expect(line).toBeDefined();
    expect(line!.toLowerCase()).not.toContain('how it works');
  });

  it('dates every page in the sitemap', () => {
    const sitemap = read('public/sitemap.xml');
    const urls = sitemap.match(/<url>[\s\S]*?<\/url>/g)!;
    expect(urls.length).toBe(2);
    for (const url of urls) expect(url).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  });

  it('speaks to parents', () => {
    expect(llms).not.toContain('made for parents and teachers');
    expect(llms).toContain('parents');
  });

  /**
   * "What we never say" in docs/audience.md. If Daniel approves a sourced exception (for example a
   * sentence naming ADHD with a link to a credible source), update docs/audience.md first, then
   * narrow the phrase here.
   */
  const NEVER_SAY = [
    /used by/,
    /loved by/,
    /helps (kids|children) with/,
    /adhd/,
    /autis/,
    /therap/,
    /proven/,
    /reduces? (meltdowns|tantrums)/,
    // Describes who uses it, which we can't show: say "for parents to use" instead.
    /(parents|families) use/,
  ];

  it.each(['public/about.html', 'public/index.html', 'public/llms.txt'])(
    'makes no claims we can’t back up in %s',
    (file) => {
      const text = read(file).toLowerCase();
      const found = NEVER_SAY.filter((phrase) => phrase.test(text)).map(String);
      expect(found).toEqual([]);
    },
  );
});
