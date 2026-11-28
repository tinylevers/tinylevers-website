// Site-wide constants. Everything that names the brand or the organization lives here.

export const SITE = {
  name: 'Tiny Levers',
  signature: 'Kohskay',
  tagline: 'Small tools. Remarkable possibilities.',
  description:
    'Tiny Levers makes simple, high-quality apps for Mac, iPhone and iPad: small tools that do one thing well, with nothing extra.',
  author: 'Kosuke Satake',
  year: 2026,
  // The GitHub organization that holds the app repositories. Change this one value when the
  // organization is renamed to tinylevers (the rename is planned, not done).
  githubOrg: 'kosuke-apps',
  // A support address for the support pages. Empty: the pages then point to GitHub only.
  supportEmail: '',
  // The date the facts about the apps were last checked against their repositories (npm run facts).
  factsChecked: '2026-11-28',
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
  cloudflare: import.meta.env.PUBLIC_CF_BEACON_TOKEN || '',
} as const;

export const trackingOn = Boolean(TRACKING.ga || TRACKING.clarity);
