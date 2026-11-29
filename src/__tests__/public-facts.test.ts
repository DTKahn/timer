import { SOUNDS } from '@/constants/sounds';
import { TIMER_COLORS } from '@/constants/timer-colors';
import { DEFAULT_FAVORITE_DURATIONS } from '@/store/favorites';

// The project has no Node type definitions, so type the one fs call used here.
const { readFileSync } = jest.requireActual<{
  readFileSync(path: string, encoding: 'utf8'): string;
}>('fs');

/**
 * The public pages describe the timer's features in plain words, for people, search engines and AI
 * assistants. These tests fail when the app changes and the words don't, so the pages can't quietly
 * go out of date. When one fails, update every file it names: the About page's list and structured
 * data, the timer page's structured data, and llms.txt. If the timer looks different too, run
 * `npm run screenshots`.
 */
const FILES = ['public/about.html', 'public/index.html', 'public/llms.txt'];

// "a, b, or c" and "a, b or c" read the same; compare without the serial comma.
const read = (file: string) => readFileSync(file, 'utf8').replace(/, or /g, ' or ');

/** "a, b, c or d" */
function list(items: readonly (string | number)[]) {
  return `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`;
}

describe('what the public pages say the timer does', () => {
  it.each(FILES)('gives the right number of colors in %s', (file) => {
    const counts = [...read(file).matchAll(/(\d+) colors/g)].map((m) => Number(m[1]));
    expect(counts.length).toBeGreaterThan(0);
    for (const count of counts) expect(count).toBe(TIMER_COLORS.length);
  });

  it.each(FILES)('lists the sounds in %s', (file) => {
    const names = SOUNDS.map((s) => s.name.toLowerCase());
    expect(read(file)).toContain(list(names));
  });

  it.each(['public/about.html', 'public/llms.txt'])('lists the default favorites in %s', (file) => {
    const minutes = DEFAULT_FAVORITE_DURATIONS.map((ms) => ms / 60_000);
    expect(read(file)).toContain(`${list(minutes)} minutes`);
  });
});
