// The Android versions of the apps. Each one is its own repository (`<App>-Android`) with its own releases, so
// it has its own facts (`android-facts.json`, from GitHub) and its own words here. Every sentence comes from
// that repository's README, PRIVACY.md or release notes, stated for the published version; `npm run facts`
// checks the release, the licence, the minimum Android version, the APK and the permissions against GitHub.
//
// These pages are kept apart from the iPhone app pages on purpose: the iPhone app pages, their privacy and
// support pages and the footer on them never name another platform (Apple guideline 2.3.10), and a test
// enforces it. The Android pages are reached from the footer of the other pages, from About and from the
// sitemap, and from each other.
import type { ImageMetadata } from 'astro';

import { formatDate, formatSize } from '../../scripts/facts-core.mjs';
import { apps, type App, type Feature } from './apps';
import factsJson from './android-facts.json';

export interface Permission {
  label: string;
  /** The Android permissions this entry covers, as the manifest names them without "android.permission.". */
  ids: string[];
  why: string;
}

export interface AndroidApp {
  slug: string;
  name: string;
  /** The app's main entry, for its icon, glow colour and category. */
  app: App;
  icon: ImageMetadata;
  accent: string;
  /** GitHub repository name inside the organization. */
  repo: string;
  /** Page title without the site name. */
  title: string;
  /** Meta description (70 to 160 characters). */
  summary: string;
  /** One line for cards and the top of the page. */
  tagline: string;
  features: Feature[];
  /** What Android asks for, in words. An app without any says so in `noPermissions`. */
  permissions: Permission[];
  noPermissions?: string;
  /** What the repository's README says about privacy, in a few lines. */
  privacy: string;
  /** How it was checked: the repository's own words about emulator and phone. */
  tested: string;
  /** What happens to your data when you install a newer APK over the old one. */
  updateNote: string;
  notice?: string;
  worksOn: string;
  licence: { name: string; url: string };
  release: { version: string; date: string | null; file: string; size: string | null } | null;
  /** schema.org values. */
  applicationCategory: string;
}

type AndroidFact = {
  repo: string;
  folder: string;
  status: 'released' | 'coming-soon';
  release: string | null;
  releasedAt: string | null;
  licence: string;
  minOs: string;
  apkName?: string;
  apkBytes?: number;
  permissions?: string[];
};
const AF = factsJson as unknown as Record<string, AndroidFact>;

const LICENCE_URLS: Record<string, string> = {
  MIT: 'https://opensource.org/licenses/MIT',
  'GPL-3.0': 'https://www.gnu.org/licenses/gpl-3.0.html',
};
const main = (slug: string): App => apps.find((a) => a.slug === slug)!;
const release = (slug: string): AndroidApp['release'] => {
  const f = AF[slug]!;
  return f.release
    ? {
        version: f.release,
        date: formatDate(f.releasedAt),
        file: f.apkName ?? `${main(slug).name}-${f.release}.apk`,
        size: f.apkBytes ? formatSize(f.apkBytes) : null,
      }
    : null;
};
const common = (slug: string) => ({
  slug,
  name: main(slug).name,
  app: main(slug),
  icon: main(slug).icon,
  accent: main(slug).accent,
  repo: AF[slug]!.repo,
  worksOn: `${AF[slug]!.minOs} or later`,
  licence: { name: AF[slug]!.licence, url: LICENCE_URLS[AF[slug]!.licence]! },
  release: release(slug),
  applicationCategory: main(slug).applicationCategory,
});

// The restart and alarm entries are the same in meaning for the two apps that have reminders.
const alarms = (why: string): Permission => ({
  label: 'Alarms',
  ids: ['SCHEDULE_EXACT_ALARM', 'USE_EXACT_ALARM'],
  why,
});

export const androidApps: AndroidApp[] = [
  {
    ...common('mantissa'),
    title: 'Mantissa for Android — free exact calculator',
    summary:
      'Mantissa for Android: a free, open-source scientific and graphing calculator that gives exact answers and works fully offline. Get the APK from GitHub.',
    tagline: 'A scientific and graphing calculator that gives exact answers.',
    features: [
      {
        title: 'Exact answers',
        body: 'Fractions, roots, π and complex numbers, with decimals to up to 30 significant digits.',
      },
      {
        title: 'Equations and graphs',
        body: 'Equations, inequalities and systems, with the unknown you choose. Graphs mark roots, turning points and crossings, and draw curves given by an equation.',
      },
      { title: 'Calculus', body: 'Derivatives, integrals, limits and sums.' },
      {
        title: 'Matrices and statistics',
        body: 'Matrices, statistics of a list or a table of data, regressions and probability distributions.',
      },
      {
        title: 'History you keep',
        body: 'Saved problems, notes and lists, with backups you can export and import.',
      },
      {
        title: 'Made for the phone and the tablet',
        body: 'A seven-page maths keyboard, keyboard shortcuts, TalkBack support and a tablet layout. English and Japanese, light and dark.',
      },
    ],
    permissions: [],
    noPermissions:
      'Mantissa declares no network permission and none for location, camera or contacts. It never opens a network connection.',
    privacy:
      'Mantissa works out everything on your device. It has no server, no account, no ads and no analytics, and it declares no network or sensitive permissions.',
    tested: 'Tried on an Android emulator, not yet on a physical phone.',
    updateNote:
      'To update, install the newer APK over the old one. Your history and settings stay.',
  },
  {
    ...common('routeline'),
    title: 'Routeline for Android — live Madison bus map',
    summary:
      'Routeline for Android: a live bus map for Madison, Wisconsin, with an offline map, arrivals, a trip planner and reminders. Free APK from GitHub.',
    tagline: 'A fast, live bus map for Madison, Wisconsin.',
    features: [
      {
        title: 'Live buses',
        body: 'Buses move on a map of the Madison area that is stored on the phone.',
      },
      {
        title: 'Arrivals and punctuality',
        body: 'Arrivals next to the timetable, and how punctual each stop has been.',
      },
      {
        title: 'Trip planner',
        body: 'Trips with transfers, saved places and departure reminders.',
      },
      { title: 'My buses', body: 'Notices for the buses you take, on your days and hours.' },
      { title: 'Delays and detours', body: 'Delays, detours and cancellations.' },
      { title: 'Two languages', body: 'English and Japanese, light and dark.' },
    ],
    permissions: [
      {
        label: 'Network',
        ids: ['INTERNET', 'ACCESS_NETWORK_STATE'],
        why: 'For the City of Madison’s public timetable and live-bus feeds. The timetable is downloaded over Wi-Fi only by default.',
      },
      {
        label: 'Location (optional)',
        ids: ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION'],
        why: 'Read only while the app is on screen, to show where you are, list nearby stops and plan trips from your position. It is not sent anywhere, and the app works without it.',
      },
      {
        label: 'Notifications (optional)',
        ids: ['POST_NOTIFICATIONS'],
        why: 'Departure reminders and notices for the buses you take, worked out on the phone. No push server is used.',
      },
      alarms('Departure reminders are Android alarms.'),
      {
        label: 'Restart',
        ids: ['RECEIVE_BOOT_COMPLETED'],
        why: 'Sets the departure reminders again after the phone restarts.',
      },
    ],
    privacy:
      'Routeline has no account, no analytics, no ads and no server of its own, and sends nothing about you or your device to the author. Requests go only to the City of Madison’s public timetable and live-bus feeds and, when you search for a place by name, to the phone’s own geocoder.',
    tested: 'Checked on an Android emulator, not yet on a physical phone.',
    updateNote:
      'To update, open the newer APK. It installs over the old one and keeps your settings, saved places and My buses.',
    notice:
      'Timetables and live positions: Data provided under license granted by City of Madison, WI, Metro Transit. Map © OpenStreetMap contributors. Routeline is an independent project. It is not made, endorsed or supported by the City of Madison or Metro Transit.',
  },
  {
    ...common('kitbag'),
    title: 'Kitbag for Android — a student’s everyday tools',
    summary:
      'Kitbag for Android: a student’s timetable, deadlines, GPA, notes and weather behind one Today screen. Free and open source; get the APK from GitHub.',
    tagline: 'A student’s everyday tools behind one Today screen.',
    features: [
      {
        title: 'Timetable',
        body: 'Terms and courses, class reminders, and a one-page A4 PDF.',
      },
      {
        title: 'Calendar and deadlines',
        body: 'Reminders you can mark done or snooze, .ics import and export, and calendar subscriptions.',
      },
      {
        title: 'GPA',
        body: 'Your own grading scales, and import of a grade list from a PDF.',
      },
      { title: 'Notes', body: 'Markdown notes with photos and files.' },
      { title: 'Weather', body: 'From Open-Meteo, for a place you choose by name.' },
      {
        title: 'Widgets and backups',
        body: 'Home Screen widgets for classes and deadlines, and .kitbag backups that move between Android and iOS.',
      },
    ],
    permissions: [
      {
        label: 'Network',
        ids: ['INTERNET', 'ACCESS_NETWORK_STATE'],
        why: 'For weather and place search from Open-Meteo, and for the calendar addresses you subscribe to. Also to tell Wi-Fi from mobile data for the data-use settings.',
      },
      {
        label: 'Notifications (optional)',
        ids: ['POST_NOTIFICATIONS'],
        why: 'Asked for when there is a first deadline or class reminder to deliver, or when you turn reminders on.',
      },
      alarms(
        'So reminders arrive at the chosen time and the timetable widget changes when a class starts or ends.',
      ),
      {
        label: 'Restart',
        ids: ['RECEIVE_BOOT_COMPLETED'],
        why: 'Sets reminders again after the phone restarts.',
      },
      {
        label: 'Location',
        ids: [],
        why: 'Not asked for. Weather uses a place you choose by name, never your position.',
      },
      {
        label: 'Photos and files',
        ids: [],
        why: 'Picked with Android’s own photo picker and file picker, so Kitbag gets only the items you select.',
      },
    ],
    privacy:
      'Kitbag has no account, no analytics, no ads and no server of its own, and sends nothing about you or your device to the author. Your timetable, deadlines, notes and grades stay on the device. The network is used only for Open-Meteo weather and place search, and for calendar addresses you subscribe to.',
    tested:
      'Checked on an Android 16 emulator only, not yet on a physical phone or an older Android version.',
    updateNote:
      'To update, install the newer APK over the old one; your data stays. Uninstalling deletes it, so make a backup first (Settings > Backups). Kitbag does not use Google’s cloud backup.',
    notice: 'Weather data by Open-Meteo.com, licensed CC BY 4.0.',
  },
];

export const androidApp = (slug: string) => androidApps.find((a) => a.slug === slug);

export const androidRepoUrl = (a: AndroidApp, org: string) => `https://github.com/${org}/${a.repo}`;
export const androidDownloadUrl = (a: AndroidApp, org: string) =>
  `${androidRepoUrl(a, org)}/releases/latest`;
export const androidIssuesUrl = (a: AndroidApp, org: string) => `${androidRepoUrl(a, org)}/issues`;
export const androidPath = (a: AndroidApp) => `/${a.slug}/android/`;

/** The permission ids the released manifest declares (a fact from GitHub), for the page and its test. */
export const declaredPermissions = (slug: string) => AF[slug]!.permissions ?? [];

/** The rows of the "Details" panel. */
export const androidFacts = (a: AndroidApp): { label: string; value: string }[] => [
  { label: 'Works on', value: a.worksOn },
  ...(a.release
    ? [
        {
          label: 'Latest release',
          value: [a.release.version, a.release.date].filter(Boolean).join(' · '),
        },
        ...(a.release.size
          ? [{ label: 'Download', value: `${a.release.file}, ${a.release.size}` }]
          : []),
      ]
    : [{ label: 'Status', value: 'Coming soon' }]),
  { label: 'Price', value: 'Free' },
  { label: 'Licence', value: a.licence.name },
];
