// The apps shown on the site. Every sentence here comes from the app's own README or PRIVACY.md,
// and the facts (versions, minimum systems, licence, releases) are checked against the repositories
// by `npm run facts`. When an app changes, change it here too. An app appears on the site only when
// `listed` is true: not every public repository is listed.
import type { ImageMetadata } from 'astro';

import kitbagIcon from '../assets/apps/kitbag/icon.png';
import kitbagToday from '../assets/apps/kitbag/01-today.jpg';
import kitbagTimetable from '../assets/apps/kitbag/02-timetable.jpg';
import kitbagGpa from '../assets/apps/kitbag/03-gpa.jpg';
import kitbagReminders from '../assets/apps/kitbag/04-reminders.jpg';
import mantissaIcon from '../assets/apps/mantissa/icon.png';
import mantissaEquation from '../assets/apps/mantissa/01-equation.png';
import mantissaIntegral from '../assets/apps/mantissa/05-integral-exp.png';
import mantissaTrig from '../assets/apps/mantissa/06-trig-equation.png';
import mantissaMatrixMode from '../assets/apps/mantissa/07-matrix-mode.png';
import mantissaStatsMode from '../assets/apps/mantissa/08-statistics-mode.png';
import mantissaIpadLandscape from '../assets/apps/mantissa/ipad-01-landscape.png';
import mantissaIpadPortrait from '../assets/apps/mantissa/ipad-02-matrix.png';
import paddockIcon from '../assets/apps/paddock/icon.png';
import routelineIcon from '../assets/apps/routeline/icon.png';
import routelineMap from '../assets/apps/routeline/01-live-map.png';
import routelineStop from '../assets/apps/routeline/02-stop-arrivals.png';
import routelineTrip from '../assets/apps/routeline/03-trip-planner.png';
import routelineBus from '../assets/apps/routeline/04-bus-stops.png';
import tapdeckIcon from '../assets/apps/tapdeck/icon.png';
import tapdeckMixer from '../assets/apps/tapdeck/01-mixer.png';
import tapdeckRecordScreen from '../assets/apps/tapdeck/02-recording-screen.png';
import tapdeckRecordAudio from '../assets/apps/tapdeck/03-recording-audio.png';
import paddockMenuOff from '../assets/apps/paddock/01-menu-off.png';
import paddockMenuOn from '../assets/apps/paddock/02-menu-on.png';
import { formatDate } from '../../scripts/facts-core.mjs';
import factsJson from './app-facts.json';

export type Platform = 'ios' | 'mac';
export type Status = 'released' | 'coming-soon';
export type HeroKind = 'phone-demo' | 'phones' | 'fan' | 'mac-window' | 'menus';

export interface Shot {
  image: ImageMetadata;
  alt: string;
  caption: string;
  device: 'iphone' | 'ipad-landscape' | 'ipad-portrait' | 'mac-window' | 'mac-menu';
}

export interface Feature {
  title: string;
  body: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface App {
  slug: string;
  name: string;
  platform: Platform;
  listed: boolean;
  /** Page title without the site name. */
  title: string;
  /** One line for cards and menus. */
  tagline: string;
  /** The big phrase on the home page slide. */
  hook: string;
  /** The line under the hook. */
  short: string;
  /** Meta description (70 to 160 characters). */
  summary: string;
  /** A glow colour taken from the icon. */
  accent: string;
  icon: ImageMetadata;
  hero: HeroKind;
  shots: Shot[];
  /** Which shots the hero shows, by index into `shots`. */
  heroShots: number[];
  /** An illustration shown further down the page (Mac apps, whose idea is easier to see drawn). */
  illustration?: 'signal' | 'menubar';
  features: Feature[];
  faq: Faq[];
  /** GitHub repository name inside the organization. */
  repo: string;
  status: Status;
  /** The latest GitHub Release with a file to download: a .dmg for the Mac apps, an unsigned .ipa for the iPhone apps. */
  release: { version: string; kind: 'dmg' | 'ipa'; date: string | null } | null;
  /** The App Store id (digits) once the app is live there, otherwise null and the page says "Coming soon". */
  appStoreId: string | null;
  /** Works on, as one phrase. */
  worksOn: string;
  languages?: string;
  /** What is stated in the repository's licence file today. */
  licence: { name: string; url: string };
  /** What is needed besides the app. */
  needs?: string;
  privacy: string;
  install: string[];
  installNote: string;
  /** The iPhone apps' other ways to get the app (an unsigned build, building it): its own page, /<slug>/other-ways/. */
  otherWays?: { note: string; steps: string[] };
  notice?: string;
  /** schema.org values. */
  applicationCategory: string;
  operatingSystem: string;
}

type Fact = {
  repo: string;
  folder: string;
  status: Status;
  release: string | null;
  /** The date the release was published (YYYY-MM-DD), null when there is no release. */
  releasedAt: string | null;
  licence: string;
  minOs: string;
};
const F = factsJson as unknown as Record<string, Fact>;
const LICENCE_URLS: Record<string, string> = {
  MIT: 'https://opensource.org/licenses/MIT',
  'GPL-3.0': 'https://www.gnu.org/licenses/gpl-3.0.html',
};
const licence = (slug: string) => ({
  name: F[slug]!.licence,
  url: LICENCE_URLS[F[slug]!.licence]!,
});
/**
 * Where each iPhone and iPad app stands in the App Store. Set the id (digits) when the app is live: the page
 * then links to the App Store, adds the offer to the structured data and shows Safari's smart banner. Until
 * then the page says the App Store version is coming, and the unsigned .ipa on GitHub (when there is a release)
 * is the way to get the app.
 */
const APP_STORE_IDS: Record<string, string | null> = {
  mantissa: null,
  routeline: null,
  kitbag: null,
};
const appStoreId = (slug: string) => APP_STORE_IDS[slug] ?? null;
const iosStatus = (slug: string): Status =>
  appStoreId(slug) || F[slug]!.release ? 'released' : 'coming-soon';
const release = (slug: string, kind: 'dmg' | 'ipa') =>
  F[slug]!.release
    ? { version: F[slug]!.release!, kind, date: formatDate(F[slug]!.releasedAt) }
    : null;
const osText = (slug: string) => `${F[slug]!.minOs.replace('.0', '')} or later`;

export const apps: App[] = [
  {
    slug: 'mantissa',
    name: 'Mantissa',
    platform: 'ios',
    listed: true,
    title: 'Mantissa — exact scientific and graphing calculator',
    tagline: 'A scientific and graphing calculator that gives exact answers.',
    hook: 'Exact answers.',
    short: 'A scientific and graphing calculator that works fully offline.',
    summary:
      'Mantissa is a free scientific and graphing calculator for iPhone and iPad: exact answers, equations, calculus, matrices and statistics, fully offline.',
    accent: '#14b8a6',
    icon: mantissaIcon,
    hero: 'phone-demo',
    shots: [
      {
        image: mantissaIntegral,
        alt: 'The integral of x times e to the x, with its exact answer x·eˣ − eˣ + C and the factored form eˣ(x − 1), on the Standard keyboard',
        caption: 'Calculus, answered exactly, with the factored form beside it.',
        device: 'iphone',
      },
      {
        image: mantissaTrig,
        alt: 'Solving sin(x) = 1/2: the two families of exact solutions, x = π/6 + 2πn and x = 5π/6 + 2πn, each with its decimal value',
        caption: 'Equations give every solution, exactly: π/6 + 2πn and 5π/6 + 2πn.',
        device: 'iphone',
      },
      {
        image: mantissaMatrixMode,
        alt: 'Matrix mode: the inverse of a 3 by 3 matrix written in exact fractions, with the Basic, Functions, Trig and Matrix pages of keys',
        caption: 'Matrix mode brings the matrix keys, and a 3 × 3 inverse stays in fractions.',
        device: 'iphone',
      },
      {
        image: mantissaStatsMode,
        alt: 'Stat mode: count, mean, total, sum of squares and the sample standard deviation 4√14/7 for a list of eight numbers, with the Statistics and Probability pages of keys',
        caption:
          'Stat mode brings statistics and probability; even the standard deviation is exact.',
        device: 'iphone',
      },
      {
        image: mantissaEquation,
        alt: 'Solving x² − 5x + 6 = 0: the two solutions and the graph with its roots marked',
        caption: 'Equations come with a graph and their roots marked.',
        device: 'iphone',
      },
      {
        image: mantissaIpadLandscape,
        alt: 'On an iPad in landscape: the history column, the two solutions of x² − 5x + 6 = 0 beside their graph, and two pages of keys',
        caption: 'On an iPad in landscape, the answer sits beside its graph.',
        device: 'ipad-landscape',
      },
      {
        image: mantissaIpadPortrait,
        alt: 'On an iPad in portrait: the inverse of a 2 by 2 matrix, and the matrix page of keys beside the number pad',
        caption: 'On an iPad in portrait, two pages of keys sit side by side.',
        device: 'ipad-portrait',
      },
    ],
    heroShots: [0, 1, 2, 3],
    features: [
      {
        title: 'Exact answers',
        body: '√12 + √3 is 3√3, with the decimal value beneath when that helps.',
      },
      {
        title: 'Equations and graphs',
        body: 'Exact solutions, with the graph under the answer and its roots marked.',
      },
      { title: 'Calculus', body: 'Derivatives, integrals, limits and sums, answered exactly.' },
      {
        title: 'Modes for the keys',
        body: 'Standard, Matrix and Stat show the keys for what you are doing. Any function can be typed in any mode.',
      },
      {
        title: 'Matrices and vectors',
        body: 'Inverse, determinant, rank, eigenvalues, dot and cross products.',
      },
      {
        title: 'Statistics and probability',
        body: 'Regressions drawn with their data, and the common distributions.',
      },
      {
        title: 'iPad too',
        body: 'The layout follows the window: two pages of keys, the answer beside its graph.',
      },
      {
        title: 'Made for VoiceOver',
        body: 'Formulas are read as words, and the graph is described and offered as an audio graph.',
      },
    ],
    faq: [
      {
        q: 'Is Mantissa free?',
        a: 'Yes. It is free and open source, with no ads and no accounts.',
      },
      {
        q: 'Does Mantissa need an internet connection?',
        a: 'No. Everything is worked out on your device, and the app asks for no permissions, the network included.',
      },
      {
        q: 'What does “exact answers” mean?',
        a: 'Results stay as fractions and roots, such as 3√3 or 1/2, with the decimal value beneath when that helps.',
      },
      {
        q: 'Can it solve equations and draw graphs?',
        a: 'Yes: equations, systems and inequalities with the graph under the answer, and graphs of functions with their roots, extrema and crossings marked.',
      },
      { q: 'Which devices does it run on?', a: 'iPhone and iPad with iOS 17 or later.' },
      {
        q: 'Is Mantissa in the App Store?',
        a: 'Not yet. It is planned for the App Store, and this page will link to it as soon as it is there. Meanwhile there are other ways to get it: see “Other ways to get Mantissa” on this page.',
      },
      {
        q: 'Does it collect any data?',
        a: 'No. It has no server, no account, no advertising and no analytics. Your history and settings stay in the app’s own storage on the device.',
      },
    ],
    repo: F.mantissa!.repo,
    status: iosStatus('mantissa'),
    release: release('mantissa', 'ipa'),
    appStoreId: appStoreId('mantissa'),
    worksOn: 'iPhone and iPad, iOS 17 or later',
    languages: 'English and Japanese',
    licence: licence('mantissa'),
    privacy:
      'Mantissa works out everything on your iPhone or iPad. It has no server, no account, no advertising and no analytics, and it asks for no permission: no camera, photos, location, contacts or network.',
    install: [],
    installNote:
      'Mantissa is coming to the App Store. This page will link to it as soon as it is there.',
    otherWays: {
      note: 'Mantissa is coming to the App Store; this page will link to it as soon as it is there. Until then each release is an unsigned .ipa, on purpose: you sign it with your own Apple ID.',
      steps: [
        'Download Mantissa-x.y.z-unsigned.ipa and its .sha256 file from the latest release.',
        'Check the file with shasum -a 256 -c.',
        'Open the .ipa in a sideloading tool such as AltStore or Sideloadly and install it with your own Apple ID.',
        'Or build it yourself from the source on a Mac with Xcode: the steps are in the README on GitHub.',
      ],
    },
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: osText('mantissa'),
  },
  {
    slug: 'routeline',
    name: 'Routeline',
    platform: 'ios',
    listed: true,
    title: 'Routeline — Madison bus tracker and live bus map',
    tagline: 'A fast, live bus map for Madison, Wisconsin.',
    hook: 'Madison, live.',
    short: 'Every route and stop on an offline map, with the buses moving on it.',
    summary:
      'Routeline is a live bus map for Madison, Wisconsin: an offline map with every Metro Transit route and stop, live buses, next departures and a trip planner.',
    accent: '#3b82f6',
    icon: routelineIcon,
    hero: 'phones',
    shots: [
      {
        image: routelineMap,
        alt: 'The Madison bus network on an offline map with live buses',
        caption: 'Every route, every stop and the buses moving on an offline map.',
        device: 'iphone',
      },
      {
        image: routelineStop,
        alt: 'The next departures at Capitol Square, live where a bus reports and from the timetable otherwise',
        caption:
          'The next buses at a stop: live where a bus reports, from the timetable otherwise.',
        device: 'iphone',
      },
      {
        image: routelineTrip,
        alt: 'Trip planner results with walking, transfers and live buses',
        caption: 'Trips with walking, transfers and live delays.',
        device: 'iphone',
      },
      {
        image: routelineBus,
        alt: "A bus's stops to the end of its trip, the ones it has passed greyed out",
        caption: 'Follow a bus to the end of its trip.',
        device: 'iphone',
      },
    ],
    heroShots: [0, 1],
    features: [
      {
        title: 'An offline map',
        body: 'The Madison basemap is in the app, with all routes, all stops and the buses moving on it.',
      },
      {
        title: 'The next buses',
        body: 'Live where a bus is reporting, from the timetable otherwise, and always marked as which is which.',
      },
      { title: 'Follow a bus', body: 'See its line and every stop to the end of its trip.' },
      {
        title: 'Plan a trip',
        body: 'Walking, transfers and live delays, with leave now, depart at and arrive by.',
      },
      {
        title: 'Late and early alerts',
        body: 'Watch a route and get a short notification when its buses run late or early.',
      },
      {
        title: 'Light on data',
        body: 'Bus positions are 7 KB an update, and a setting keeps predictions off mobile data.',
      },
    ],
    faq: [
      {
        q: 'Is Routeline the official Madison Metro app?',
        a: 'No. It is an independent project, not made, endorsed or supported by the City of Madison or Metro Transit, and bus times can differ from what the buses do.',
      },
      {
        q: 'Does it show where the buses are right now?',
        a: 'Yes. Buses move on the map in real time. Arrivals are live where a bus is reporting and from the timetable otherwise, always marked as which is which.',
      },
      {
        q: 'Does it work offline?',
        a: 'The Madison map is stored in the app, so it is there at once. Live bus positions and arrival predictions need a connection.',
      },
      {
        q: 'How much mobile data does it use?',
        a: 'Bus positions are 7 KB per update, about 2 MB an hour. Arrival predictions (160 KB) are fetched at most once a minute while a stop or bus is open, and a setting lets you limit them on mobile data.',
      },
      { q: 'Which phones does it run on?', a: 'iPhone with iOS 17 or later.' },
      {
        q: 'Does Routeline track me?',
        a: 'No. It has no account, no analytics, no advertising and no server of its own. Your location stays on the phone.',
      },
      {
        q: 'Where can I get it?',
        a: 'Routeline is not in the App Store, and its first release is being prepared. The source is on GitHub.',
      },
    ],
    repo: F.routeline!.repo,
    status: iosStatus('routeline'),
    release: release('routeline', 'ipa'),
    appStoreId: appStoreId('routeline'),
    worksOn: 'iPhone, iOS 17 or later',
    languages: 'English and Japanese',
    licence: licence('routeline'),
    needs: "The City of Madison's public bus feeds, for live data",
    privacy:
      "Routeline has no account, no analytics, no advertising and no server of its own. The only network requests are to the City of Madison's public bus feeds and, when you search for a place by name, to Apple Maps.",
    install: [],
    installNote:
      'Routeline is coming to the App Store. This page will link to it as soon as it is there.',
    otherWays: {
      note: 'Routeline is coming to the App Store; this page will link to it as soon as it is there. It has no published release yet: each release will be an unsigned .ipa that you sign with your own Apple ID.',
      steps: [
        'When a release is published, download Routeline-x.y.z-unsigned.ipa and its .sha256 file from it.',
        'Check the file with shasum -a 256 -c.',
        'Open the .ipa in a sideloading tool such as AltStore or Sideloadly and install it with your own Apple ID.',
        'Or build it yourself from the source on a Mac with Xcode: the steps are in the README on GitHub.',
      ],
    },
    notice:
      'Routeline is an independent project. It is not made, endorsed or supported by the City of Madison or Metro Transit, and bus times can differ from what the buses do.',
    applicationCategory: 'TravelApplication',
    operatingSystem: osText('routeline'),
  },
  {
    slug: 'kitbag',
    name: 'Kitbag',
    platform: 'ios',
    listed: true,
    title: "Kitbag — a student's everyday tools in one app",
    tagline: "A student's everyday tools in one app.",
    hook: 'Your day, at a glance.',
    short: 'Timetable, deadlines, notes, GPA and weather in one app.',
    summary:
      "Kitbag brings a student's timetable, deadlines, notes, GPA and weather together on one Today screen, in a single app for iPhone and iPad.",
    accent: '#4f6ef0',
    icon: kitbagIcon,
    hero: 'fan',
    shots: [
      {
        image: kitbagToday,
        alt: 'The Today screen: the date, the weather, the next class, what is due soon and pinned notes',
        caption: 'Today: the class that comes next, what is due and your pinned notes.',
        device: 'iphone',
      },
      {
        image: kitbagTimetable,
        alt: "A term's timetable as a weekly page of coloured class blocks",
        caption: 'A term as a weekly page, in the look of a printed school timetable.',
        device: 'iphone',
      },
      {
        image: kitbagGpa,
        alt: "The GPA screen: the cumulative GPA and each term's courses with their grades",
        caption: 'GPA, term by term, with grading systems you can change.',
        device: 'iphone',
      },
      {
        image: kitbagReminders,
        alt: 'A deadline with its reminders, each showing the exact moment it will come',
        caption: 'Deadlines with reminders that show the exact moment each will come.',
        device: 'iphone',
      },
    ],
    heroShots: [1, 0, 2],
    features: [
      {
        title: 'Today',
        body: 'The date, the weather, the class that is on or next, what is due soon and pinned notes.',
      },
      {
        title: 'A printed-style timetable',
        body: 'A weekly page in the look of a school timetable, exported as a PDF.',
      },
      {
        title: 'GPA, term by term',
        body: 'Grading systems you can change, and what-if calculators.',
      },
      {
        title: 'Deadlines with reminders',
        body: 'You choose the reminders, with Done and Snooze on the notification itself.',
      },
      { title: 'Notes in Markdown', body: 'With photos and files kept in the note.' },
      {
        title: 'iPhone and iPad',
        body: 'On a wide window the tools sit beside a sidebar and use the width.',
      },
    ],
    faq: [
      {
        q: 'What is Kitbag?',
        a: "A student's everyday tools in one iPhone and iPad app: timetable, deadlines, notes, GPA and weather, brought together on a Today screen.",
      },
      {
        q: 'Does Kitbag need an account?',
        a: 'No. It has no account, no analytics, no advertising and no server of its own.',
      },
      {
        q: 'What does it send over the network?',
        a: 'The weather forecast, the place search (made by iOS with Apple Maps) and the calendars you subscribe to by address. Nothing about you or your phone is sent to the author, and Kitbag never asks where your phone is.',
      },
      {
        q: 'Can I back up my data?',
        a: 'Yes. Settings can export everything as one .kitbag file, and a backup folder you choose takes a dated backup once a day.',
      },
      {
        q: 'Does it work on iPad?',
        a: 'Yes. Kitbag runs on iPhone and iPad with iOS 17 or later.',
      },
      {
        q: 'Where can I get it?',
        a: 'Not yet. It is planned for the App Store, and this page will link to it as soon as it is there. Meanwhile there are other ways to get it: see “Other ways to get Kitbag” on this page.',
      },
    ],
    repo: F.kitbag!.repo,
    status: iosStatus('kitbag'),
    release: release('kitbag', 'ipa'),
    appStoreId: appStoreId('kitbag'),
    worksOn: 'iPhone and iPad, iOS 17 or later',
    languages: 'English and Japanese',
    licence: licence('kitbag'),
    privacy:
      'Kitbag has no account, no analytics, no advertising and no server of its own. Your timetable, deadlines, notes and grades stay on the phone. The weather forecast, the place search and the calendars you subscribe to by address use the network, and Kitbag never asks where your phone is.',
    install: [],
    installNote:
      'Kitbag is coming to the App Store. This page will link to it as soon as it is there.',
    otherWays: {
      note: 'Kitbag is coming to the App Store; this page will link to it as soon as it is there. Until then each release is an unsigned .ipa, on purpose: you sign it with your own Apple ID.',
      steps: [
        'Download Kitbag-x.y.z-unsigned.ipa and its .sha256 file from the latest release.',
        'Check the file with shasum -a 256 -c.',
        'Open the .ipa in a sideloading tool such as AltStore or Sideloadly and install it with your own Apple ID.',
        'Or build it yourself from the source on a Mac with Xcode: the steps are in the README on GitHub.',
      ],
    },
    applicationCategory: 'EducationalApplication',
    operatingSystem: osText('kitbag'),
  },
  {
    slug: 'tapdeck',
    name: 'Tapdeck',
    platform: 'mac',
    listed: true,
    title: 'Tapdeck — audio routing and recording for Mac',
    tagline: 'Audio routing, mixing and recording for macOS.',
    hook: 'Route the sound.',
    short: 'Mix apps and microphones, and send the result to several outputs.',
    summary:
      "Tapdeck routes audio between Mac apps: capture one app's sound, mix it with other sources, and send it to speakers or virtual devices that act as microphones.",
    accent: '#2f9bd8',
    icon: tapdeckIcon,
    hero: 'mac-window',
    illustration: 'signal',
    shots: [
      {
        image: tapdeckMixer,
        alt: 'The Tapdeck mixer: the list of mixes on the left; on the right the sources where the audio comes from, and the outputs where the mix goes, the Mac’s speakers and AirPlay, each with its own level and delay.',
        caption: 'The mixer: where the audio comes from, and where the mix goes.',
        device: 'mac-window',
      },
      {
        image: tapdeckRecordScreen,
        alt: 'The Tapdeck Recording tab set to Screen and audio: what to capture, the video size, codec, quality and frame rate, and the audio source.',
        caption: 'Record the screen with the sound of a mix.',
        device: 'mac-window',
      },
      {
        image: tapdeckRecordAudio,
        alt: 'The Tapdeck Recording tab set to Audio only: which mix to record, the file format and quality, where the file is saved, and a level meter.',
        caption: 'Or record only the audio of a mix.',
        device: 'mac-window',
      },
    ],
    heroShots: [0],
    features: [
      {
        title: 'One app, on its own',
        body: 'Per-app capture takes a single application’s audio without a kernel extension.',
      },
      {
        title: 'Mixes with several outputs',
        body: 'Any number of mixes at once, each playing to speakers, headphones and virtual devices.',
      },
      {
        title: 'Virtual devices',
        body: 'Up to 8, named, created and removed live, and seen by other apps as microphones.',
      },
      {
        title: 'No feedback loops',
        body: 'A mix that would loop is refused, with the route that would loop.',
      },
      {
        title: 'Shape the sound',
        body: 'Low and high cut, a five-band equaliser, gate, compressor, limiter and delay for each source.',
      },
      {
        title: 'Even loudness, and recording',
        body: 'Bring everything to one loudness, and record the screen with audio from the mixer.',
      },
    ],
    faq: [
      {
        q: 'How do I send my Mac’s audio into Zoom or OBS?',
        a: 'Make a mix, send it to a Tapdeck virtual device, then choose that device as the microphone or audio source inside the other app.',
      },
      {
        q: 'Can Tapdeck record just one app?',
        a: 'Yes. Per-app capture takes one application’s audio on its own, instead of the whole machine.',
      },
      {
        q: 'Does it need a kernel extension?',
        a: 'No. Per-app capture uses Core Audio process taps, and the virtual devices are a user-space plug-in, so System Integrity Protection stays on.',
      },
      {
        q: 'Do I have to install a driver?',
        a: 'Capturing, mixing, playing to several outputs and recording work with the app alone. The virtual devices need a driver, installed once from the source folder.',
      },
      { q: 'Which Macs does it run on?', a: 'Macs with Apple silicon, macOS 15 or later.' },
      {
        q: 'Does Tapdeck send any data?',
        a: 'No. It has no network code at all: no analytics, no crash reporting, no update checks.',
      },
    ],
    repo: F.tapdeck!.repo,
    status: F.tapdeck!.status,
    release: release('tapdeck', 'dmg'),
    appStoreId: null,
    worksOn: 'Mac with Apple silicon, macOS 15 or later',
    licence: licence('tapdeck'),
    privacy:
      'Tapdeck collects nothing and sends nothing. It has no network code at all: no analytics, no crash reporting, no update checks. Everything it captures and writes stays on your Mac.',
    install: [
      'Download Tapdeck-x.y.z.dmg from the latest release, open it and drag Tapdeck onto Applications.',
      'The app is signed but not notarized, so macOS blocks the first launch. Open System Settings, then Privacy & Security, and click Open Anyway.',
      'Capturing, mixing, several outputs and recording work as they are. The virtual devices need a driver that is installed once from the source folder.',
    ],
    installNote: 'Each release is a .dmg.',
    applicationCategory: 'MultimediaApplication',
    operatingSystem: osText('tapdeck'),
  },
  {
    slug: 'paddock',
    name: 'Paddock',
    platform: 'mac',
    listed: true,
    title: 'Paddock — the switch for your local Ollama server',
    tagline: 'The on/off switch for your local Ollama server.',
    hook: 'One switch for Ollama.',
    short: 'Turn your local Ollama server on and off, local-only, from the menu bar.',
    summary:
      "Paddock is a menu bar app that turns your Mac's shared Ollama server on and off, shows its state at a glance, and always starts it local-only.",
    accent: '#3ac26a',
    icon: paddockIcon,
    hero: 'menus',
    illustration: 'menubar',
    shots: [
      {
        image: paddockMenuOff,
        alt: 'Paddock’s menu with the server off: Turn On Server, the address http://127.0.0.1:11434 to copy, the log, how long models stay loaded, and the login options.',
        caption: 'Off.',
        device: 'mac-menu',
      },
      {
        image: paddockMenuOn,
        alt: 'Paddock’s menu with the server on: since when it has been running, local only on 127.0.0.1 with cloud features off, and Turn Off Server.',
        caption: 'On: local only, cloud features off.',
        device: 'mac-menu',
      },
    ],
    heroShots: [0, 1],
    features: [
      {
        title: 'On and off, local-only',
        body: 'Nothing outside this Mac can connect, and Ollama’s cloud features are off.',
      },
      {
        title: 'State at a glance',
        body: 'A fence icon with a mark beside it: off, on, started elsewhere, starting, or no Ollama.',
      },
      {
        title: 'Stopping asks first',
        body: 'Paddock only ever stops a process named ollama, and asks before stopping one it did not start.',
      },
      {
        title: 'The address and the log',
        body: 'Copy the server address with a click and read the last lines of the log.',
      },
      {
        title: 'Quit stops what it started',
        body: 'A server started outside Paddock is left running.',
      },
      {
        title: 'A few settings',
        body: 'How long models stay in memory, turn on at open, open at login.',
      },
    ],
    faq: [
      {
        q: 'What does Paddock do?',
        a: 'It runs the one shared Ollama server on your Mac: it turns it on and off, shows at a glance whether it is running and who started it, and always starts it local-only with Ollama’s cloud features off.',
      },
      {
        q: 'Does Paddock include Ollama?',
        a: 'No. Ollama is a separate program that you install yourself, for example with Homebrew. Paddock starts and stops it.',
      },
      {
        q: 'Does Paddock send any data?',
        a: 'No. It only opens connections to 127.0.0.1:11434, to see whether something is listening there, and sends nothing over them. It has no analytics and no update check.',
      },
      {
        q: 'What happens when I quit Paddock?',
        a: 'The server it started stops with it, and the menu says so. A server started outside Paddock is left running.',
      },
      { q: 'Which Macs does it run on?', a: 'Macs with Apple silicon, macOS 26.' },
    ],
    repo: F.paddock!.repo,
    status: F.paddock!.status,
    release: release('paddock', 'dmg'),
    appStoreId: null,
    worksOn: 'Mac with Apple silicon, macOS 26',
    licence: licence('paddock'),
    needs: 'Ollama, installed separately',
    privacy:
      'Paddock collects no data and sends nothing anywhere. It opens connections to 127.0.0.1:11434 only, to see whether something is listening there, and has no analytics and no update check.',
    install: [
      'Download Paddock-x.y.z.dmg and its .sha256 file from the latest release.',
      'Open the dmg and drag Paddock onto Applications.',
      'Install Ollama separately, for example with Homebrew. Paddock starts and stops it but does not include it.',
    ],
    installNote: 'Each release is a .dmg.',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: osText('paddock'),
  },
];

export const listedApps = apps.filter((app) => app.listed);
export const appsFor = (platform: Platform) =>
  listedApps.filter((app) => app.platform === platform);
export const platformLabel = (platform: Platform) => (platform === 'ios' ? 'iOS' : 'Mac');

export const repoUrl = (app: App, org: string) => `https://github.com/${org}/${app.repo}`;
export const downloadUrl = (app: App, org: string) => `${repoUrl(app, org)}/releases/latest`;
export const issuesUrl = (app: App, org: string) => `${repoUrl(app, org)}/issues`;
export const discussionsUrl = (app: App, org: string) => `${repoUrl(app, org)}/discussions`;
export const securityUrl = (app: App, org: string) =>
  `${repoUrl(app, org)}/security/advisories/new`;

export const facts = (app: App): { label: string; value: string }[] => [
  { label: 'Works on', value: app.worksOn },
  ...(app.needs ? [{ label: 'Needs', value: app.needs }] : []),
  {
    label: app.release ? 'Latest release' : 'Status',
    value: app.release
      ? [app.release.version, app.release.date].filter(Boolean).join(' · ')
      : app.status === 'coming-soon'
        ? 'Coming soon'
        : 'In the App Store',
  },
  ...(app.languages ? [{ label: 'Languages', value: app.languages }] : []),
  { label: 'Licence', value: app.licence.name },
];
