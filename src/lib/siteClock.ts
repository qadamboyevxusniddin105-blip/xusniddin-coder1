/**
 * The time according to the site's own server, not the visitor's device, so changing
 * the date on a phone changes nothing here.
 *
 * Every response of the server carries its time in the `Date` header. Between checks the
 * clock runs on `performance.now()`, which ignores changes to the device's date.
 */

const RECHECK_MS = 10 * 60_000;
const TIMEOUT_MS = 10_000;

let anchor: { server: number; ticks: number } | null = null;
/** Device time minus ticks: a jump means the date was changed or the device slept */
let drift = 0;
let started = false;
let checking = false;
let failures = 0;
let timer = 0;

const deviceDrift = () => Date.now() - performance.now();

async function check(): Promise<void> {
  if (checking) return;
  checking = true;
  window.clearTimeout(timer);
  const abort = new AbortController();
  const timeout = window.setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const sent = performance.now();
    // `no-store`: a cached answer would carry an old time
    const res = await fetch(window.location.pathname, { method: 'HEAD', cache: 'no-store', signal: abort.signal });
    const received = performance.now();
    const date = Date.parse(res.headers.get('date') ?? '');
    if (Number.isNaN(date)) throw new Error('The server sent no time');
    // The header counts whole seconds, so the middle of that second is the best guess
    const next = { server: date + 500, ticks: (sent + received) / 2 };
    // Small differences are only rounding: keep the seconds even
    if (!anchor || Math.abs(next.server - next.ticks - (anchor.server - anchor.ticks)) > 1500) anchor = next;
    drift = deviceDrift();
    failures = 0;
  } catch {
    failures++;
  } finally {
    window.clearTimeout(timeout);
    checking = false;
    timer = window.setTimeout(check, failures ? Math.min(60_000, 1000 * 2 ** failures) : RECHECK_MS);
  }
}

/** Server time in ms, or null until the server has answered. */
export function siteNow(): number | null {
  if (!started) {
    started = true;
    void check();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) void check();
    });
  }
  if (!anchor) return null;
  if (Math.abs(deviceDrift() - drift) > 2000) {
    drift = deviceDrift();
    void check();
  }
  return anchor.server + performance.now() - anchor.ticks;
}
