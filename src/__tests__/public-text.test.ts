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
    expect(llms).toContain('https://colorchime.com/about');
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
