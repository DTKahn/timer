import { parseTimerLink } from '@/timer/timer-link';

describe('parseTimerLink', () => {
  it.each<[string | string[], number]>([
    ['2m', 120_000],
    ['1m30s', 90_000],
    ['1.5m', 90_000],
    ['90s', 90_000],
    ['1h30m15s', 5_415_000],
    ['0.5h', 1_800_000],
    ['2M', 120_000],
    ['1H', 3_600_000],
    ['23h59m59s', 86_399_000],
    ['1.4s', 1_000],
    [['2m', '5m'], 120_000],
    // A bare number is minutes.
    ['1', 60_000],
    ['2', 120_000],
    ['1.5', 90_000],
    ['1439', 86_340_000],
  ])('reads %j as %d ms', (t, ms) => {
    expect(parseTimerLink(t)).toBe(ms);
  });

  it.each<[string | string[] | undefined]>([
    [undefined],
    [''],
    ['0'],
    ['1440'],
    ['.5'],
    ['1.'],
    ['0m'],
    ['0.2s'],
    ['24h'],
    ['1440m'],
    ['m'],
    ['2m2m'],
    ['30s2m'],
    ['2 m'],
    ['-2m'],
    ['2m '],
    ['abc'],
    [[]],
  ])('ignores %j', (t) => {
    expect(parseTimerLink(t)).toBeNull();
  });
});
