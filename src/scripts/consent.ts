// Consent and measurement. This file does nothing unless the page has the consent banner, which is
// rendered only when a measurement tool is configured (see src/data/site.ts).
//
// The rules:
// - Google Analytics starts with every kind of storage denied (Consent Mode v2, set in the page head).
// - Visitors from the EEA, the UK, Switzerland, or whose country cannot be determined, are asked first:
//   nothing is measured with cookies until they agree.
// - Elsewhere, statistics and session replay start on and the banner offers the choice at once;
//   audience insights (Google signals) stay off until the visitor agrees, everywhere.
// - The choice is kept in the first-party cookie tl_consent for 180 days, and can be changed from the
//   footer at any time.

export {};

interface Choice {
  v: 1;
  /** Statistics (Google Analytics). */
  a: 0 | 1;
  /** Audience insights (advertising storage, user data and personalization in Google's terms). */
  s: 0 | 1;
  /** Session replay (Microsoft Clarity). */
  r: 0 | 1;
  /** When the choice was made. */
  t: number;
}

type Gtag = (...args: unknown[]) => void;
type ClarityFn = (...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Gtag;
    clarity?: ClarityFn;
    dataLayer?: unknown[];
  }
}

const COOKIE = 'tl_consent';
const DAYS = 180;
// EU, EEA, the UK and Switzerland.
const ASK_FIRST = new Set(
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(
    ' ',
  ),
);

const banner = document.querySelector<HTMLElement>('[data-consent-banner]');

function readChoice(): Choice | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  if (!match) return null;
  try {
    const value = JSON.parse(decodeURIComponent(match[1]!));
    return value && value.v === 1 ? (value as Choice) : null;
  } catch {
    return null;
  }
}

function writeChoice(choice: Choice) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(choice))}; Max-Age=${DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
}

function eraseGoogleCookies() {
  // Statistics were switched off: remove the Google Analytics cookies this site set.
  for (const name of document.cookie.split('; ').map((c) => c.split('=')[0]!)) {
    if (name === '_ga' || name.startsWith('_ga_') || name === '_gid') {
      document.cookie = `${name}=; Max-Age=0; Path=/`;
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${location.hostname}`;
    }
  }
}

let clarityLoaded = false;
function loadClarity(id: string) {
  if (clarityLoaded || !id) return;
  clarityLoaded = true;
  /* eslint-disable */
  (function (c: any, l: Document, a: string, r: string, i: string) {
    c[a] =
      c[a] ||
      function (...args: unknown[]) {
        (c[a].q = c[a].q || []).push(args);
      };
    const t = l.createElement(r) as HTMLScriptElement;
    t.async = true;
    t.src = `https://www.clarity.ms/tag/${i}`;
    const y = l.getElementsByTagName(r)[0]!;
    y.parentNode!.insertBefore(t, y);
  })(window, document, 'clarity', 'script', id);
  /* eslint-enable */
}

function apply(choice: Choice) {
  const granted = (on: 0 | 1) => (on ? 'granted' : 'denied');
  window.gtag?.('consent', 'update', {
    analytics_storage: granted(choice.a),
    ad_storage: granted(choice.s),
    ad_user_data: granted(choice.s),
    ad_personalization: granted(choice.s),
  });
  if (!choice.a) eraseGoogleCookies();
  const clarityId = banner?.dataset.clarity ?? '';
  if (clarityId) {
    if (choice.r) loadClarity(clarityId);
    window.clarity?.('consentv2', {
      ad_Storage: 'denied',
      analytics_Storage: granted(choice.r),
    });
    if (!choice.r && window.clarity) window.clarity('stop');
  }
}

function save(partial: Pick<Choice, 'a' | 's' | 'r'>) {
  const choice: Choice = { v: 1, ...partial, t: Date.now() };
  writeChoice(choice);
  apply(choice);
  hide();
  track('consent_saved', { statistics: choice.a, audience: choice.s, replay: choice.r });
}

function show(custom = false) {
  if (!banner) return;
  const stored = readChoice();
  const form = banner.querySelector<HTMLFormElement>('[data-consent-form]');
  const actions = banner.querySelector<HTMLElement>('[data-consent-actions]');
  if (form) {
    for (const name of ['a', 's', 'r'] as const) {
      const box = form.elements.namedItem(name) as HTMLInputElement | null;
      if (box) box.checked = Boolean(stored?.[name]);
    }
    form.hidden = !custom;
  }
  if (actions) actions.hidden = custom;
  banner.hidden = false;
}

function hide() {
  if (banner) banner.hidden = true;
}

/** Sends an event to the tools that are on and allowed. Called from data-track links too. */
function track(name: string, params: Record<string, unknown> = {}) {
  window.gtag?.('event', name, params);
  window.clarity?.('event', name);
}

async function country(): Promise<string> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const response = await fetch('/cdn-cgi/trace', {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);
    const text = await response.text();
    return /^loc=(\w+)$/m.exec(text)?.[1] ?? '';
  } catch {
    return '';
  }
}

function setupTracking() {
  document.addEventListener('click', (event) => {
    const target = (event.target as Element | null)?.closest<HTMLElement>(
      '[data-track], a[href^="http"]',
    );
    if (!target) return;
    const link = target as HTMLAnchorElement;
    if (target.dataset.track) {
      track(target.dataset.track, {
        app: target.dataset.trackApp,
        link_url: link.href,
      });
    } else if (link.hostname && link.hostname !== location.hostname) {
      track('outbound_click', { link_url: link.href, link_domain: link.hostname });
    }
  });
  const marks = [25, 50, 75, 90];
  const reached = new Set<number>();
  window.addEventListener(
    'scroll',
    () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max <= 0) return;
      const percent = (scrollY / max) * 100;
      for (const mark of marks) {
        if (percent >= mark && !reached.has(mark)) {
          reached.add(mark);
          track('scroll_depth', { percent: mark });
        }
      }
    },
    { passive: true },
  );
}

async function setup() {
  if (!banner) return;
  setupTracking();

  document.querySelectorAll('[data-consent-open]').forEach((el) =>
    el.addEventListener('click', () => {
      show(true);
      track('cookie_settings_open');
    }),
  );
  banner.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-consent]');
    if (!button) return;
    const kind = button.dataset.consent;
    const hasGa = Boolean(banner.dataset.ga);
    const hasClarity = Boolean(banner.dataset.clarity);
    if (kind === 'all') save({ a: hasGa ? 1 : 0, s: hasGa ? 1 : 0, r: hasClarity ? 1 : 0 });
    if (kind === 'essential') save({ a: 0, s: 0, r: 0 });
    if (kind === 'custom') show(true);
  });
  banner.querySelector('[data-consent-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const on = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | null)?.checked ? 1 : 0;
    save({ a: on('a'), s: on('s'), r: on('r') });
  });

  const stored = readChoice();
  if (stored) {
    apply(stored);
    return;
  }
  const place = await country();
  if (!place || ASK_FIRST.has(place)) {
    // Ask first: nothing is measured with cookies until the visitor agrees.
    show(false);
    return;
  }
  // Elsewhere: statistics and replay start, audience insights stay off, and the banner offers the choice.
  const hasGa = Boolean(banner.dataset.ga);
  const hasClarity = Boolean(banner.dataset.clarity);
  apply({ v: 1, a: hasGa ? 1 : 0, s: 0, r: hasClarity ? 1 : 0, t: 0 });
  show(false);
}

void setup();
