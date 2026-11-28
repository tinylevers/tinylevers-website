// Progressive enhancement for the site. Every page is complete HTML without this file; the script
// only adds motion: the hero lever, reveals on scroll, and the sticky screen showcase.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const rad = (deg: number) => (deg * Math.PI) / 180;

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

setupReveal();
setupHero();
setupShowcase();
