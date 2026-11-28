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
} as const;

export const githubOrgUrl = `https://github.com/${SITE.githubOrg}`;

// The brand lines. Each one has a place on the site; see docs/design.md.
export const LINES = {
  hero: 'Small tools. Remarkable possibilities.',
  calm: ['Less to think about.', 'More you can do.'],
  detail: ['Every detail matters.', 'Every detail, considered.'],
  closing: ['Great software.', 'Nothing extra.', 'The little things make it better.'],
} as const;

export const NAV = [
  { key: 'ios', label: 'iOS', href: '/ios/' },
  { key: 'mac', label: 'Mac', href: '/mac/' },
  { key: 'about', label: 'About', href: '/about/' },
] as const;
