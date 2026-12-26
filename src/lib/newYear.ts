/**
 * When the next New Year is, and whether this visitor still has to see its fireworks.
 * `now` is always the server's time (see siteClock), never the device's.
 */

export interface NewYear {
  year: number;
  /** Midnight on January 1st in Urgench, in ms */
  midnight: number;
  arrived: boolean;
}

const DAY = 86_400_000;
/** Urgench, like all of Uzbekistan, is UTC+5 all year. Fixed, so a device set to another zone does not celebrate early. */
const URGENCH_MS = 5 * 3_600_000;
/** The card says "Happy New Year" this long, then counts to the next one. */
const CELEBRATE_MS = 14 * DAY;
/** First-time visitors get the fireworks by themselves this long after midnight. */
const AUTOPLAY_MS = 7 * DAY;
/** The night sky opens this long before midnight, for the last seconds. */
export const LEAD_IN_MS = 10_000;

const SEEN_KEY = 'new_year_show_seen';

const yearIn = (now: number) => new Date(now + URGENCH_MS).getUTCFullYear();
const midnightOf = (year: number) => Date.UTC(year, 0, 1) - URGENCH_MS;

/**
 * `?newyear=preview` moves midnight to 15 seconds after the page loads. It works once:
 * the address is cleaned, so a reload or a shared link shows the real countdown.
 */
function readPreview(): boolean {
  if (typeof window === 'undefined') return false;
  const url = new URL(window.location.href);
  if (url.searchParams.get('newyear') !== 'preview') return false;
  url.searchParams.delete('newyear');
  window.history.replaceState(window.history.state, '', url.toString());
  return true;
}
const isPreview = readPreview();
let previewMidnight = 0;

export function getNewYear(now: number): NewYear {
  if (isPreview) {
    previewMidnight ||= now + 15_000;
    return { year: yearIn(previewMidnight) + 1, midnight: previewMidnight, arrived: now >= previewMidnight };
  }
  const year = yearIn(now);
  const thisYear = midnightOf(year);
  if (now - thisYear < CELEBRATE_MS) return { year, midnight: thisYear, arrived: true };
  return { year: year + 1, midnight: midnightOf(year + 1), arrived: false };
}

let seenThisVisit = 0;

export function markSeen(year: number): void {
  seenThisVisit = year;
  if (isPreview) return;
  try {
    localStorage.setItem(SEEN_KEY, String(year));
  } catch {
    // Storage is blocked: remembered for this visit only
  }
}

function wasSeen(year: number): boolean {
  if (seenThisVisit === year) return true;
  if (isPreview) return false;
  try {
    return localStorage.getItem(SEEN_KEY) === String(year);
  } catch {
    return false;
  }
}

/** True from ten seconds before midnight until the visitor has seen the show. */
export function isShowDue(now: number | null): boolean {
  if (now === null) return false;
  const { year, midnight } = getNewYear(now);
  return now >= midnight - LEAD_IN_MS && now < midnight + AUTOPLAY_MS && !wasSeen(year);
}

/** True from an hour before the show: a tap now should allow its sound. */
export function isShowNear(now: number | null): boolean {
  return now !== null && (isShowDue(now + 3_600_000) || isShowDue(now));
}

/** What clocks and calendars in Urgench show, e.g. "15:22" and "December 26, 2026". */
export function urgenchClock(now: number): { time: string; date: string } {
  const there = new Date(now + URGENCH_MS);
  return {
    time: there.toLocaleTimeString('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' }),
    date: there.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' }),
  };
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
