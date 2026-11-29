// Site-wide constants. Everything that names the brand or the organization lives here.

export const SITE = {
  name: 'Tiny Levers',
  signature: 'Kohskay',
  tagline: 'Small tools. Remarkable possibilities.',
  description:
    'Tiny Levers makes simple, high-quality apps for Mac, iPhone and iPad: small tools that do one thing well, with nothing extra.',
  author: 'Kosuke Satake',
  year: 2026,
  // The GitHub organization that holds the app repositories (renamed from kosuke-apps on 2026-11-28).
  // The one place to change; the build-time facts sync and the facts check read it from here.
  githubOrg: 'tinylevers',
  // A support address for the support pages. Empty: the pages then point to GitHub only.
  supportEmail: '',
} as const;

export const githubOrgUrl = `https://github.com/${SITE.githubOrg}`;

// The brand lines. Each one has a place on the site; see docs/design.md.
export const LINES = {
  hero: 'Small tools. Remarkable possibilities.',
  calm: ['Less to think about.', 'More you can do.'],
  detail: ['Every detail matters.', 'Every detail, considered.'],
  closing: ['Great software.', 'Nothing extra.', 'The little things make it better.'],
} as const;

// The measurement tools. Each is off unless its id is set in the build environment; see
// docs/launch.md. The privacy and cookie pages describe exactly the tools that are on.
export const TRACKING = {
  ga: import.meta.env.PUBLIC_GA_MEASUREMENT_ID || '',
  clarity: import.meta.env.PUBLIC_CLARITY_PROJECT_ID || '',
  // A Web Analytics token, or the word "auto" when Cloudflare injects the beacon itself (the Pages project's
  // Web Analytics switch; the only way for a pages.dev address). "auto" adds no script here, only the notice.
  cloudflare: import.meta.env.PUBLIC_CF_BEACON_TOKEN || '',
} as const;

// The support form. It is shown only when the Cloudflare Turnstile site key is set (a public key, like the
// measurement ids); the Pages Function that receives it needs the secrets listed in docs/launch.md.
export const SUPPORT_FORM = {
  turnstileKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY || '',
} as const;
export const supportFormOn = Boolean(SUPPORT_FORM.turnstileKey);

export const trackingOn = Boolean(TRACKING.ga || TRACKING.clarity);
