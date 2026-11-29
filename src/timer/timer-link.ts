/** The longest time the timer can be set to: 23:59:59. */
const MAX_SECONDS = 24 * 60 * 60 - 1;

/** Hours, minutes and seconds, in that order, each optional: `2m`, `1m30s`, `1.5m`, `1h30m15s`. */
const PATTERN = /^(?:(\d+(?:\.\d+)?)h)?(?:(\d+(?:\.\d+)?)m)?(?:(\d+(?:\.\d+)?)s)?$/i;

/**
 * Reads the `t` in a link like `colorchime.com/?t=2m`, which opens the timer already set. Returns
 * the time in milliseconds, rounded to the nearest second, or `null` for anything the timer can't
 * use: nothing at all, zero, more than 23:59:59, or a bare number (which could mean minutes or
 * seconds). If `t` appears more than once, the first one counts.
 */
export function parseTimerLink(t: string | string[] | undefined): number | null {
  const value = Array.isArray(t) ? t[0] : t;
  const match = value ? PATTERN.exec(value) : null;
  if (!match) return null;
  const [, hours, minutes, seconds] = match;
  if (hours === undefined && minutes === undefined && seconds === undefined) return null;
  const total = Math.round(Number(hours ?? 0) * 3600 + Number(minutes ?? 0) * 60 + Number(seconds ?? 0));
  if (total <= 0 || total > MAX_SECONDS) return null;
  return total * 1000;
}
