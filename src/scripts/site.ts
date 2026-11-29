// Progressive enhancement for the site. Every page is complete HTML without this file; the script
// only adds motion: the hero lever, the scroll-driven pictures, reveals on scroll, the sticky screen
// showcase, tilting devices, cycling screens and the small demos. Measurement lives in consent.ts.
import './consent';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const rad = (deg: number) => (deg * Math.PI) / 180;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Runs `start` while the element is on screen and `stop` otherwise. */
function whileVisible(el: Element, start: () => void, stop: () => void) {
  if (!('IntersectionObserver' in window)) {
    start();
    return;
  }
  new IntersectionObserver(([entry]) => (entry?.isIntersecting ? start() : stop()), {
    threshold: 0.25,
  }).observe(el);
}

/* ---------- headings: words rise out of a mask ---------- */

/** Wraps every word of a heading in a mask and a mover, so the words can rise one after another. */
function splitWords(heading: HTMLElement) {
  const label = (heading.textContent ?? '').replace(/\s+/g, ' ').trim();
  let n = 0;
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? '';
      if (!text.trim()) return;
      const fragment = document.createDocumentFragment();
      for (const part of text.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          fragment.append(' ');
          continue;
        }
        const mask = document.createElement('span');
        mask.className = 'sw';
        mask.setAttribute('aria-hidden', 'true');
        const mover = document.createElement('span');
        mover.className = 'sw-i';
        mover.style.setProperty('--i', String(n++));
        mover.textContent = part;
        mask.append(mover);
        fragment.append(mask);
      }
      node.parentNode?.replaceChild(fragment, node);
    } else {
      Array.from(node.childNodes).forEach(walk);
    }
  };
  Array.from(heading.childNodes).forEach(walk);
  heading.setAttribute('aria-label', label);
  heading.classList.remove('reveal');
  heading.classList.add('split');
}

function setupSplit() {
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  document
    .querySelectorAll<HTMLElement>('h2.reveal, .scrub.less .display')
    .forEach((heading) => splitWords(heading));
}

/* ---------- reveal on scroll ---------- */

function setupReveal() {
  const items = document.querySelectorAll<HTMLElement>('.reveal, .split');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
  );
  items.forEach((el) => io.observe(el));
}

/* ---------- hero lever ---------- */

interface Geometry {
  px: number;
  py: number;
  armL: number;
  armR: number;
  th0: number;
  th1: number;
  beamH: number;
}

function setupHero() {
  const hero = document.querySelector<HTMLElement>('[data-lever-hero]');
  if (!hero) return;
  const svg = hero.querySelector<SVGSVGElement>('svg[data-geo]');
  const beam = hero.querySelector<SVGElement>('[data-beam]');
  const effort = hero.querySelector<SVGElement>('[data-effort]');
  const load = hero.querySelector<SVGElement>('[data-load]');
  if (!svg || !beam || !effort || !load) return;
  const G: Geometry = JSON.parse(svg.dataset.geo ?? '{}');

  const draw = (p: number) => {
    const th = lerp(G.th0, G.th1, easeInOut(p));
    const c = Math.cos(rad(th));
    const s = Math.sin(rad(th));
    beam.setAttribute('transform', `rotate(${th.toFixed(3)} ${G.px} ${G.py})`);
    effort.setAttribute(
      'transform',
      `translate(${(G.px - G.armL * c).toFixed(1)} ${(G.py - G.armL * s).toFixed(1)})`,
    );
    load.setAttribute(
      'transform',
      `translate(${(G.px + G.armR * c).toFixed(1)} ${(G.py + G.armR * s - G.beamH / 2).toFixed(1)})`,
    );
    hero.style.setProperty('--p', p.toFixed(3));
  };

  if (reduceMotion) {
    draw(1);
    return;
  }

  let ticking = false;
  const update = () => {
    ticking = false;
    const total = hero.offsetHeight - window.innerHeight;
    const p = total > 0 ? clamp(-hero.getBoundingClientRect().top / total) : 1;
    draw(p);
  };
  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
}

/* ---------- scroll-driven pictures: --p goes from 0 to 1 while a tall section passes ---------- */

function setupScrub() {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-scrub]'));
  if (!items.length || reduceMotion) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    for (const el of items) {
      const total = el.offsetHeight - window.innerHeight;
      const p = total > 0 ? clamp(-el.getBoundingClientRect().top / total) : 1;
      el.style.setProperty('--p', p.toFixed(3));
    }
  };
  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
}

/* ---------- sticky screen showcase on app pages ---------- */

function setupShowcase() {
  const root = document.querySelector<HTMLElement>('[data-showcase]');
  if (!root) return;
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
  const shots = Array.from(root.querySelectorAll<HTMLElement>('[data-stage-shot]'));
  if (!steps.length || !shots.length || !('IntersectionObserver' in window)) return;

  const activate = (index: number) => {
    steps.forEach((el, i) => el.classList.toggle('on', i === index));
    shots.forEach((el, i) => el.classList.toggle('active', i === index));
  };
  activate(0);
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) activate(steps.indexOf(entry.target as HTMLElement));
      }
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  steps.forEach((el) => io.observe(el));
}

/* ---------- devices: tilt toward the pointer, and screens that change ---------- */

function setupTilt() {
  if (reduceMotion || !window.matchMedia('(pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (event) => {
      const box = el.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      el.style.setProperty('--ry', `${(x * 16).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-y * 11).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });
}

function setupCycle() {
  if (reduceMotion) return;
  document.querySelectorAll<HTMLElement>('[data-cycle]').forEach((phone) => {
    const shots = Array.from(phone.querySelectorAll<HTMLElement>('.shot'));
    let index = 0;
    let timer: number | undefined;
    const step = () => {
      shots[index]?.classList.remove('active');
      index = (index + 1) % shots.length;
      shots[index]?.classList.add('active');
      phone.dispatchEvent(new CustomEvent('cyclechange', { bubbles: true, detail: { index } }));
    };
    const every = Number(phone.dataset.interval) || 3200;
    whileVisible(
      phone,
      () => {
        timer ??= window.setInterval(step, every);
      },
      () => {
        window.clearInterval(timer);
        timer = undefined;
      },
    );
  });
}

/* ---------- smooth menus and accordions ---------- */

const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

/** The phone menu: the sheet fades in and its rows rise one after another; closing is quicker. */
function setupMobileMenu() {
  const menu = document.querySelector<HTMLDetailsElement>('.mobile-nav');
  const sheet = menu?.querySelector<HTMLElement>('.mobile-sheet');
  const summary = menu?.querySelector('summary');
  if (!menu || !sheet || !summary || reduceMotion) return;
  let running: Animation | null = null;
  const toggle = () => {
    running?.cancel();
    if (!menu.open) {
      menu.open = true;
      running = sheet.animate(
        [
          { opacity: 0, transform: 'translateY(-14px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 300, easing: EASE },
      );
      sheet.querySelectorAll('li').forEach((li, i) =>
        li.animate(
          [
            { opacity: 0, transform: 'translateY(12px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 360, delay: 60 + i * 28, easing: EASE, fill: 'backwards' },
        ),
      );
    } else {
      running = sheet.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translateY(-10px)' },
        ],
        { duration: 180, easing: 'ease-in' },
      );
      running.onfinish = () => {
        menu.open = false;
      };
    }
  };
  summary.addEventListener('click', (event) => {
    event.preventDefault();
    toggle();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) toggle();
  });
}

/** Questions and the panels of an app page open and close by height instead of snapping. */
function setupAccordions() {
  if (reduceMotion) return;
  document
    .querySelectorAll<HTMLDetailsElement>('.faq details, details.panel-card')
    .forEach((details) => {
      const summary = details.querySelector('summary');
      if (!summary) return;
      let running: Animation | null = null;
      const finish = (open: boolean) => {
        details.open = open;
        details.style.overflow = '';
        running = null;
      };
      summary.addEventListener('click', (event) => {
        event.preventDefault();
        running?.cancel();
        const from = details.offsetHeight;
        details.style.overflow = 'hidden';
        if (!details.open) {
          details.open = true;
          const to = details.offsetHeight;
          running = details.animate(
            { height: [`${from}px`, `${to}px`] },
            { duration: 340, easing: EASE },
          );
          running.onfinish = () => finish(true);
          running.oncancel = () => (details.style.overflow = '');
        } else {
          details.open = false;
          const to = details.offsetHeight;
          details.open = true;
          running = details.animate(
            { height: [`${from}px`, `${to}px`] },
            { duration: 280, easing: EASE },
          );
          running.onfinish = () => finish(false);
          running.oncancel = () => (details.style.overflow = '');
        }
      });
    });
}

/* ---------- the small demos ---------- */

function setupExactDemo() {
  const card = document.querySelector<HTMLElement>('[data-demo]');
  if (!card || reduceMotion) return;
  const examples: { input: string; output: string }[] = JSON.parse(card.dataset.examples ?? '[]');
  const input = card.querySelector<HTMLElement>('[data-demo-in]');
  const output = card.querySelector<HTMLElement>('[data-demo-out]');
  if (!examples.length || !input || !output) return;

  const caret = document.createElement('span');
  caret.className = 'caret';
  caret.setAttribute('aria-hidden', 'true');
  let run = 0;

  // The card follows the phone: when the phone shows its next screen, the card types that screen's example.
  const play = async (at: number) => {
    const mine = ++run;
    const example = examples[at % examples.length]!;
    output.style.opacity = '0';
    const chars = Array.from(example.input);
    for (let c = 0; c <= chars.length; c++) {
      if (mine !== run) return;
      input.textContent = chars.slice(0, c).join('');
      input.appendChild(caret);
      await sleep(45);
    }
    if (mine !== run) return;
    output.textContent = example.output;
    output.style.opacity = '1';
  };
  document.addEventListener('cyclechange', (event) => {
    void play((event as CustomEvent<{ index: number }>).detail.index);
  });
}

function setupMenuBar() {
  if (reduceMotion) return;
  document.querySelectorAll<HTMLElement>('[data-menubar]').forEach((root) => {
    const states = Array.from(root.querySelectorAll<SVGElement>('.state'));
    const label = root.querySelector<HTMLElement>('[data-states]');
    const name = root.querySelector<HTMLElement>('[data-state-name]');
    const text = root.querySelector<HTMLElement>('[data-state-text]');
    if (!label || !name || !text) return;
    const info: { name: string; text: string }[] = JSON.parse(label.dataset.states ?? '[]');
    let index = 0;
    let timer: number | undefined;
    const step = () => {
      index = (index + 1) % info.length;
      states.forEach((state) =>
        state.classList.toggle('active', Number(state.dataset.state) === index),
      );
      name.textContent = info[index]!.name;
      text.textContent = info[index]!.text;
    };
    whileVisible(
      root,
      () => {
        timer ??= window.setInterval(step, 2600);
      },
      () => {
        window.clearInterval(timer);
        timer = undefined;
      },
    );
  });
}

setupSplit();
setupReveal();
setupHero();
setupScrub();
setupMobileMenu();
setupAccordions();
setupShowcase();
setupTilt();
setupCycle();
setupExactDemo();
setupMenuBar();
