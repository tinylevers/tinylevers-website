// The apps shown on the site. Every sentence here comes from the app's own README or PRIVACY.md;
// when an app changes, change it here too. An app appears on the site only when `listed` is true:
// not every public repository is listed.
import type { ImageMetadata } from 'astro';
import { SITE } from './site';

import kitbagIcon from '../assets/apps/kitbag/icon.png';
import kitbagToday from '../assets/apps/kitbag/01-today.jpg';
import kitbagTimetable from '../assets/apps/kitbag/02-timetable.jpg';
import kitbagGpa from '../assets/apps/kitbag/03-gpa.jpg';
import kitbagReminders from '../assets/apps/kitbag/04-reminders.jpg';
import mantissaIcon from '../assets/apps/mantissa/icon.png';
import mantissaEquation from '../assets/apps/mantissa/01-equation.png';
import mantissaFactored from '../assets/apps/mantissa/02-factored-form.png';
import mantissaIntegral from '../assets/apps/mantissa/03-integral.png';
import mantissaMatrix from '../assets/apps/mantissa/04-matrix.png';
import mantissaIpadLandscape from '../assets/apps/mantissa/ipad-01-landscape.png';
import mantissaIpadPortrait from '../assets/apps/mantissa/ipad-02-matrix.png';
import paddockIcon from '../assets/apps/paddock/icon.png';
import routelineIcon from '../assets/apps/routeline/icon.png';
import routelineMap from '../assets/apps/routeline/01-live-map.png';
import routelineStop from '../assets/apps/routeline/02-stop-arrivals.png';
import routelineTrip from '../assets/apps/routeline/03-trip-planner.png';
import routelineBus from '../assets/apps/routeline/04-bus-stops.png';
import tapdeckIcon from '../assets/apps/tapdeck/icon.png';

export type Platform = 'ios' | 'mac';

export interface Shot {
  image: ImageMetadata;
  alt: string;
  caption: string;
  device: 'iphone' | 'ipad-landscape' | 'ipad-portrait';
}

export interface Feature {
  title: string;
  body: string;
}

export interface Release {
  version: string;
  kind: 'dmg' | 'ipa';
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
  /** Meta description (70 to 160 characters). */
  summary: string;
  /** The opening paragraph of the app page. */
  intro: string;
  icon: ImageMetadata;
  shots: Shot[];
  features: Feature[];
  facts: { label: string; value: string }[];
  /** GitHub repository name inside the organization. */
  repo: string;
  /** The published release, or null while the first release is being prepared. */
  release: Release | null;
  /** The version shown in the details (the latest tag). */
  version: string;
  privacy: string;
  install: string[];
  installNote?: string;
  notice?: string;
  /** schema.org values. */
  applicationCategory: string;
  operatingSystem: string;
}

export const apps: App[] = [
  {
    slug: 'mantissa',
    name: 'Mantissa',
    platform: 'ios',
    listed: true,
    title: 'Mantissa — a calculator that gives exact answers',
    tagline: 'A scientific and graphing calculator that gives exact answers.',
    summary:
      'Mantissa is a scientific and graphing calculator for iPhone and iPad: exact answers, equations, calculus, matrices and statistics, fully offline.',
    intro:
      'Type √12 + √3 and get 3√3. Mantissa works out exact answers, solves equations, draws graphs with their roots marked, and does calculus, matrices and statistics. Everything is worked out on the device: no ads, no accounts, no network access.',
    icon: mantissaIcon,
    shots: [
      {
        image: mantissaEquation,
        alt: 'Solving x² − 5x + 6 = 0: the two solutions and the graph with its roots marked',
        caption: 'Equations come with a graph and their roots marked.',
        device: 'iphone',
      },
      {
        image: mantissaFactored,
        alt: 'The answer x² − 5x + 6 with its factored form (x − 2)(x − 3)',
        caption: 'Answers stay exact, with the factored form beside them.',
        device: 'iphone',
      },
      {
        image: mantissaIntegral,
        alt: 'The integral of x² with its answer x³/3 + C and the graph of the answer',
        caption: 'Calculus gives exact answers too.',
        device: 'iphone',
      },
      {
        image: mantissaMatrix,
        alt: 'The inverse of a 2 by 2 matrix, in fractions and in decimals',
        caption: 'Matrices, in fractions and in decimals.',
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
    features: [
      {
        title: 'Exact answers',
        body: '√12 + √3 is 3√3, sin(15°) is (√6 − √2)/4 and 1/3 + 1/6 is 1/2, with the decimal value beneath when that helps.',
      },
      {
        title: 'Equations, systems and inequalities',
        body: 'Exact solutions where there is a closed form, with the graph under the answer and its roots marked.',
      },
      {
        title: 'Calculus',
        body: 'Derivatives, integrals, limits and sums, with exact answers.',
      },
      {
        title: 'Matrices and vectors',
        body: 'Sums, products, powers, the inverse, determinant, rank, eigenvalues, and the dot and cross products, all exact, on a keyboard page of their own.',
      },
      {
        title: 'Statistics and probability',
        body: 'Mean, median, quartiles, standard deviation, regressions drawn with their data, and the common distributions, on keyboard pages of their own.',
      },
      {
        title: 'A maths keyboard',
        body: 'Stacked fractions, roots and powers as you type. Hold a key with a dot to slide to its alternatives.',
      },
      {
        title: 'For everyone',
        body: 'Formulas are given to VoiceOver as words, in English and Japanese, and the graph is described and offered as an audio graph.',
      },
    ],
    facts: [
      { label: 'Works on', value: 'iPhone and iPad, iOS 17 or later' },
      { label: 'Version', value: '1.1.1' },
      { label: 'Price', value: 'Free' },
      { label: 'Languages', value: 'English and Japanese' },
      { label: 'Licence', value: 'GPL-3.0' },
    ],
    repo: 'Mantissa',
    release: { version: '1.1.1', kind: 'ipa' },
    version: '1.1.1',
    privacy:
      'Mantissa works out everything on your iPhone or iPad. It has no server, no account, no advertising and no analytics, and it asks for no permission: no camera, photos, location, contacts or network.',
    install: [
      'Download Mantissa-x.y.z-unsigned.ipa and its .sha256 file from the latest release.',
      'Check the file with shasum -a 256 -c.',
      'Open the .ipa in a sideloading tool such as AltStore or Sideloadly and install it with your own Apple ID.',
    ],
    installNote:
      'Mantissa is not in the App Store. Each release is an unsigned .ipa, on purpose: you sign it with your own Apple ID.',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'iOS 17.0 or later',
  },
  {
    slug: 'routeline',
    name: 'Routeline',
    platform: 'ios',
    listed: true,
    title: 'Routeline — live bus map for Madison, WI',
    tagline: 'A fast, live bus map for Madison, Wisconsin.',
    summary:
      'Routeline is a live bus map for Madison, Wisconsin on iPhone: an offline map with every route and stop, live buses, a trip planner and measured punctuality.',
    intro:
      'See where the buses are and when the next one really comes. Routeline puts every Madison Metro route and stop on an offline map, with the buses moving on it in real time.',
    icon: routelineIcon,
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
    features: [
      {
        title: 'Every route and stop on an offline map',
        body: 'The Madison basemap is in the app, so the map is there at once, with all routes, all stops and the buses moving on it in real time.',
      },
      {
        title: 'The next buses at any stop',
        body: 'Live where a bus is reporting, from the timetable otherwise, and always marked as which is which.',
      },
      {
        title: 'Follow a bus',
        body: 'Tap a bus to see its line on the map and every stop to the end of its trip, with the stops it has passed greyed out.',
      },
      {
        title: 'Plan a trip',
        body: 'Walking, transfers and live delays are taken into account, with leave now, depart at and arrive by.',
      },
      {
        title: 'Late and early buses',
        body: 'Watch a route, or one destination of it, and get a short notification when its buses run late or early.',
      },
      {
        title: 'Light on data',
        body: 'Bus positions are 7 KB an update, and a setting keeps the larger arrival predictions off mobile data.',
      },
    ],
    facts: [
      { label: 'Works on', value: 'iPhone, iOS 17 or later' },
      { label: 'Version', value: '0.7.5' },
      { label: 'Price', value: 'Free' },
      { label: 'Languages', value: 'English and Japanese' },
      { label: 'Licence', value: 'GPL-3.0' },
      { label: 'Data', value: "The City of Madison's public bus feeds" },
    ],
    repo: 'Routeline',
    release: null,
    version: '0.7.5',
    privacy:
      "Routeline has no account, no analytics, no advertising and no server of its own. The only network requests are to the City of Madison's public bus feeds and, when you search for a place by name, to Apple Maps.",
    install: [
      'Download Routeline-x.y.z-unsigned.ipa and its .sha256 file from the latest release.',
      'Check the file with shasum -a 256 -c.',
      'Open the .ipa in a sideloading tool such as AltStore or Sideloadly and install it with your own Apple ID.',
    ],
    installNote:
      'Routeline is not in the App Store, and its first release is being prepared. Each release will be an unsigned .ipa that you sign with your own Apple ID.',
    notice:
      'Routeline is an independent project. It is not made, endorsed or supported by the City of Madison or Metro Transit, and bus times can differ from what the buses do.',
    applicationCategory: 'TravelApplication',
    operatingSystem: 'iOS 17.0 or later',
  },
  {
    slug: 'kitbag',
    name: 'Kitbag',
    platform: 'ios',
    listed: true,
    title: "Kitbag — a student's everyday tools in one app",
    tagline: "A student's everyday tools in one app.",
    summary:
      "Kitbag brings a student's timetable, deadlines, notes, GPA and weather together on one Today screen, in a single app for iPhone and iPad.",
    intro:
      "Your day at a glance: the date, the weather, the class that is on or comes next, what is due soon and your pinned notes. Kitbag keeps a student's timetable, deadlines, notes and GPA in one place, on iPhone and iPad.",
    icon: kitbagIcon,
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
    features: [
      {
        title: 'Your day at a glance',
        body: 'The date, the weather, the class that is on or comes next, what is due soon and your pinned notes.',
      },
      {
        title: 'A timetable like the printed one',
        body: 'Keep your timetable as a weekly page in the look of a printed school timetable, and export it as a PDF.',
      },
      {
        title: 'GPA, term by term',
        body: 'Grading systems you can change, and what-if calculators for the grades you might get.',
      },
      {
        title: 'Deadlines with reminders you choose',
        body: 'Set the reminders for each one, with Done and Snooze buttons right on the notification.',
      },
      {
        title: 'Notes in Markdown',
        body: 'Write notes with photos and files, and read the weather on one screen.',
      },
      {
        title: 'iPhone and iPad',
        body: 'On a wide window the tools sit beside a sidebar, and Today, the timetable, the calendar and the notes use the width.',
      },
    ],
    facts: [
      { label: 'Works on', value: 'iPhone and iPad, iOS 17 or later' },
      { label: 'Version', value: '0.8.5' },
      { label: 'Price', value: 'Free' },
      { label: 'Languages', value: 'English and Japanese' },
      { label: 'Licence', value: 'GPL-3.0' },
    ],
    repo: 'Kitbag',
    release: null,
    version: '0.8.5',
    privacy:
      'Kitbag has no account, no analytics, no advertising and no server of its own. Your timetable, deadlines, notes and grades stay on the phone. The weather forecast, the place search and the calendars you subscribe to by address use the network, and Kitbag never asks where your phone is.',
    install: [
      'Download Kitbag-x.y.z-unsigned.ipa and its .sha256 file from the latest release.',
      'Check the file with shasum -a 256 -c.',
      'Open the .ipa in a sideloading tool such as AltStore or Sideloadly and install it with your own Apple ID.',
    ],
    installNote:
      'Kitbag is not in the App Store. When a release is published it is an unsigned .ipa that you sign with your own Apple ID.',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'iOS 17.0 or later',
  },
  {
    slug: 'tapdeck',
    name: 'Tapdeck',
    platform: 'mac',
    listed: true,
    title: 'Tapdeck — audio routing and recording for Mac',
    tagline: 'Audio routing, mixing and recording for macOS.',
    summary:
      'Tapdeck takes in the sound of individual Mac apps, mixes it and sends it to several outputs, including virtual devices that other apps see as microphones.',
    intro:
      'macOS gives every app one output and lets you pick one input. Tapdeck lets you tap the sound of individual apps and inputs, mix it, and send it to several outputs, including virtual devices that other apps see as microphones.',
    icon: tapdeckIcon,
    shots: [],
    features: [
      {
        title: "Share your computer's audio on a call",
        body: 'Zoom shares a microphone, not the music or the other person coming out of your speakers. Tapdeck mixes them into one input device, so Zoom sees a single microphone carrying both.',
      },
      {
        title: 'Record one app without recording everything',
        body: 'Per-app capture uses Core Audio process taps, with no virtual audio driver and no kernel extension involved.',
      },
      {
        title: 'Different mixes for different places',
        body: 'Any number of mixes run at once, each with several outputs: your headphones get the full mix, the recording gets another, the stream a third.',
      },
      {
        title: 'No feedback loops',
        body: 'A mix will not start if it would create a loop. The cycle is refused, with the route that would loop.',
      },
      {
        title: 'Shape the sound',
        body: 'Per source: low and high cut, a five-band equaliser, noise gate, compressor, limiter, balance and delay. With everything off, a source is bit-identical to what was captured.',
      },
      {
        title: 'Even out loudness and record the screen',
        body: 'Bring whatever plays to one loudness, line up Bluetooth and AirPlay delays, and record the screen with audio from the mixer.',
      },
    ],
    facts: [
      { label: 'Works on', value: 'Mac with Apple silicon, macOS 15 or later' },
      { label: 'Version', value: '0.5.0' },
      { label: 'Price', value: 'Free' },
      { label: 'Licence', value: 'GPL-3.0' },
    ],
    repo: 'Tapdeck',
    release: { version: '0.5.0', kind: 'dmg' },
    version: '0.5.0',
    privacy:
      'Tapdeck collects nothing and sends nothing. It has no network code at all: no analytics, no crash reporting, no update checks. Everything it captures and writes stays on your Mac.',
    install: [
      'Download Tapdeck-x.y.z.dmg from the latest release, open it and drag Tapdeck onto Applications.',
      'The app is signed but not notarized, so macOS blocks the first launch. Open System Settings, then Privacy & Security, and click Open Anyway.',
      'Capturing, mixing, several outputs and recording work as they are. The virtual devices need a driver that is installed once from the source folder.',
    ],
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'macOS 15.0 or later',
  },
  {
    slug: 'paddock',
    name: 'Paddock',
    platform: 'mac',
    listed: true,
    title: 'Paddock — the switch for your local Ollama server',
    tagline: 'The on/off switch for your local Ollama server.',
    summary:
      "Paddock is a menu bar app that turns your Mac's shared Ollama server on and off, shows its state at a glance, and always starts it local-only.",
    intro:
      'A server started by hand and forgotten keeps running, and keeps talking to ollama.com, for days without anyone noticing. Paddock is a menu bar app that runs the one shared Ollama server on your Mac: on, off and local-only, with its state always in view.',
    icon: paddockIcon,
    shots: [],
    features: [
      {
        title: 'On and off, local-only',
        body: 'Paddock starts the server so that nothing outside this Mac can connect, with Ollama’s cloud features turned off, and stops it again.',
      },
      {
        title: 'State at a glance',
        body: 'The menu bar icon is a paddock fence with a mark beside it: dimmed when off, a dot when on, an exclamation mark when a server was started outside Paddock.',
      },
      {
        title: 'Stopping asks first',
        body: 'Paddock only ever stops a process named ollama, and asks before stopping a server that someone else started.',
      },
      {
        title: 'The address and the log',
        body: 'Copy the server address with a click, and read the last lines of the server log in a window that follows new output.',
      },
      {
        title: 'Quitting stops what it started',
        body: 'Quit Paddock and the server it started stops with it, and the menu says so. A server started outside Paddock is left running.',
      },
      {
        title: 'Settings that matter',
        body: 'How long a model stays in memory after its last request, whether to turn the server on when Paddock opens, and whether Paddock opens at login.',
      },
    ],
    facts: [
      { label: 'Works on', value: 'Mac with Apple silicon, macOS 26' },
      { label: 'Needs', value: 'Ollama, installed separately' },
      { label: 'Version', value: '0.1.0' },
      { label: 'Price', value: 'Free' },
      { label: 'Licence', value: 'GPL-3.0' },
    ],
    repo: 'Paddock',
    release: { version: '0.1.0', kind: 'dmg' },
    version: '0.1.0',
    privacy:
      'Paddock collects no data and sends nothing anywhere. It opens connections to 127.0.0.1:11434 only, to see whether something is listening there, and has no analytics and no update check.',
    install: [
      'Download Paddock-x.y.z.dmg and its .sha256 file from the latest release.',
      'Open the dmg and drag Paddock onto Applications.',
      'Install Ollama separately, for example with Homebrew. Paddock starts and stops it but does not include it.',
    ],
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'macOS 26.0 or later',
  },
];

export const listedApps = apps.filter((app) => app.listed);
export const appsFor = (platform: Platform) =>
  listedApps.filter((app) => app.platform === platform);
export const platformLabel = (platform: Platform) => (platform === 'ios' ? 'iOS' : 'Mac');

export const repoUrl = (app: App, org: string) => `https://github.com/${org}/${app.repo}`;

export function downloadUrl(app: App, org: string) {
  return `${repoUrl(app, org)}/releases/latest`;
}

export function privacyUrl(app: App, org: string) {
  return `${repoUrl(app, org)}/blob/main/PRIVACY.md`;
}

export const siteName = SITE.name;
