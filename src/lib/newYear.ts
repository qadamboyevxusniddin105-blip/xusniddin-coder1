/** When the next New Year is, and whether this visitor still has to see its fireworks. */

export interface NewYear {
  year: number;
  /** Midnight on January 1st in the visitor's own time zone, in ms */
  midnight: number;
  arrived: boolean;
}

const DAY = 86_400_000;
/** The card says "Happy New Year" this long, then counts to the next one. */
const CELEBRATE_MS = 14 * DAY;
/** First-time visitors get the fireworks by themselves this long after midnight. */
const AUTOPLAY_MS = 7 * DAY;
/** The night sky opens this long before midnight, for the last seconds. */
export const LEAD_IN_MS = 10_000;

const SEEN_KEY = 'new_year_seen';

/**
 * `?newyear=preview` moves midnight to 15 seconds after the page loads. It works once:
 * the address is cleaned, so a reload or a shared link shows the real countdown.
 */
function readPreview(): number | null {
  if (typeof window === 'undefined') return null;
  const url = new URL(window.location.href);
  if (url.searchParams.get('newyear') !== 'preview') return null;
  url.searchParams.delete('newyear');
  window.history.replaceState(window.history.state, '', url.toString());
  return Date.now() + 15_000;
}
const previewMidnight = readPreview();

export function getNewYear(now: number): NewYear {
  const year = new Date(now).getFullYear();
  if (previewMidnight !== null) {
    return { year: new Date(previewMidnight).getFullYear() + 1, midnight: previewMidnight, arrived: now >= previewMidnight };
  }
  const thisYear = new Date(year, 0, 1).getTime();
  if (now - thisYear < CELEBRATE_MS) return { year, midnight: thisYear, arrived: true };
  return { year: year + 1, midnight: new Date(year + 1, 0, 1).getTime(), arrived: false };
}

let seenThisVisit = 0;

export function markSeen(year: number): void {
  seenThisVisit = year;
  if (previewMidnight !== null) return;
  try {
    localStorage.setItem(SEEN_KEY, String(year));
  } catch {
    // Storage is blocked: remembered for this visit only
  }
}

function wasSeen(year: number): boolean {
  if (seenThisVisit === year) return true;
  if (previewMidnight !== null) return false;
  try {
    return localStorage.getItem(SEEN_KEY) === String(year);
  } catch {
    return false;
  }
}

/** True from ten seconds before midnight until the visitor has seen the show. */
export function isShowDue(now: number): boolean {
  const { year, midnight } = getNewYear(now);
  return now >= midnight - LEAD_IN_MS && now < midnight + AUTOPLAY_MS && !wasSeen(year);
}

/** True from an hour before the show: a tap now should allow its sound. */
export function isShowNear(now: number): boolean {
  return isShowDue(now + 3_600_000) || isShowDue(now);
}

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function timeLeft(now: number, midnight: number): TimeLeft {
  // Rounded up, so "0" appears exactly at midnight
  const s = Math.max(0, Math.ceil((midnight - now) / 1000));
  return {
    days: Math.floor(s / 86_400),
    hours: Math.floor(s / 3600) % 24,
    minutes: Math.floor(s / 60) % 60,
    seconds: s % 60,
  };
}
