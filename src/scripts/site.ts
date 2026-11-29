// Progressive enhancement for the site. Every page is complete HTML without this file; the script
// only adds motion: the hero lever, the lever toy, reveals on scroll, the sticky screen
// showcase, tilting devices, cycling screens and the small demos. Measurement lives in consent.ts.
import './consent';
import { formatRatio, toyState } from '../lib/lever';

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

/* ---------- reveal on scroll ---------- */

function setupReveal() {
  const items = document.querySelectorAll<HTMLElement>('.reveal');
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

/* ---------- the lever toy: move the fulcrum ---------- */

function setupToy() {
  const root = document.querySelector<HTMLElement>('[data-toy]');
  const range = root?.querySelector<HTMLInputElement>('[data-toy-range]');
  const beam = root?.querySelector<SVGElement>('[data-toy-beam]');
  const fulcrum = root?.querySelector<SVGElement>('[data-toy-fulcrum]');
  const effort = root?.querySelector<SVGElement>('[data-toy-effort]');
  const load = root?.querySelector<SVGElement>('[data-toy-load]');
  const readout = root?.querySelector<HTMLElement>('[data-toy-ratio]');
  const svg = root?.querySelector<SVGSVGElement>('svg[data-geo]');
  if (!root || !range || !beam || !fulcrum || !effort || !load || !readout || !svg) return;
  const py = JSON.parse(svg.dataset.geo ?? '{}').py as number;

  const draw = (fraction: number) => {
    const st = toyState(fraction);
    beam.setAttribute('transform', `rotate(${st.angle.toFixed(3)} ${st.px.toFixed(1)} ${py})`);
    fulcrum.setAttribute('transform', `translate(${st.px.toFixed(1)} 0)`);
    effort.setAttribute(
      'transform',
      `translate(${st.effort.x.toFixed(1)} ${st.effort.y.toFixed(1)})`,
    );
    load.setAttribute('transform', `translate(${st.load.x.toFixed(1)} ${st.load.y.toFixed(1)})`);
    readout.textContent = formatRatio(st.ratio);
  };

  // Ease toward the slider so that the beam swings instead of jumping.
  let current = Number(range.value) / 100;
  let frame = 0;
  const follow = () => {
    const target = Number(range.value) / 100;
    current += (target - current) * (reduceMotion ? 1 : 0.22);
    if (Math.abs(target - current) < 0.0004) current = target;
    draw(current);
    frame = current === target ? 0 : requestAnimationFrame(follow);
  };
  range.addEventListener('input', () => {
    if (!frame) frame = requestAnimationFrame(follow);
  });
  draw(current);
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
    };
    whileVisible(
      phone,
      () => {
        timer ??= window.setInterval(step, 3200);
      },
      () => {
        window.clearInterval(timer);
        timer = undefined;
      },
    );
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
  let index = 0;
  let visible = false;

  const play = async (at: number) => {
    const mine = ++run;
    const example = examples[at]!;
    output.style.opacity = '0';
    const chars = Array.from(example.input);
    for (let c = 0; c <= chars.length; c++) {
      if (mine !== run) return;
      input.textContent = chars.slice(0, c).join('');
      input.appendChild(caret);
      await sleep(70);
    }
    if (mine !== run) return;
    output.textContent = example.output;
    output.style.opacity = '1';
    await sleep(2800);
    if (mine === run && visible) {
      index = (at + 1) % examples.length;
      void play(index);
    }
  };

  card.addEventListener('click', () => {
    index = (index + 1) % examples.length;
    void play(index);
  });
  whileVisible(
    card,
    () => {
      if (!visible) {
        visible = true;
        void play(index);
      }
    },
    () => {
      visible = false;
      run++;
    },
  );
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

setupReveal();
setupHero();
setupToy();
setupShowcase();
setupTilt();
setupCycle();
setupExactDemo();
setupMenuBar();
