// The geometry of the lever toy on the home page, shared by the page (which draws the first state
// as plain SVG, so it is complete without JavaScript) and the script (which redraws it as the
// visitor moves the fulcrum). An ideal lever: a push of 1 on the long arm holds `ratio` on the short one.

export const TOY = {
  x0: 100, // left end of the beam
  x1: 900, // right end of the beam
  py: 214, // height of the beam at the fulcrum
  ground: 286,
  beamH: 14,
  drop: 50, // how far the pushed end goes down, always the same
  loadW: 112,
  loadH: 92,
  start: 0.72, // the fulcrum's first position, as a share of the beam length from the pushed end
  min: 0.2,
  max: 0.8,
} as const;

export interface ToyState {
  /** Share of the beam on the pushed side of the fulcrum. */
  fraction: number;
  px: number;
  angle: number; // degrees, negative: the pushed end is down
  effort: { x: number; y: number };
  load: { x: number; y: number };
  /** How much the load is that the push holds up: pushed arm over loaded arm. */
  ratio: number;
}

export function toyState(fraction: number): ToyState {
  const f = Math.min(TOY.max, Math.max(TOY.min, fraction));
  const length = TOY.x1 - TOY.x0;
  const armL = f * length;
  const armR = length - armL;
  const px = TOY.x0 + armL;
  const t = -Math.asin(Math.min(1, TOY.drop / armL));
  const c = Math.cos(t);
  const s = Math.sin(t);
  return {
    fraction: f,
    px,
    angle: (t * 180) / Math.PI,
    effort: { x: px - armL * c, y: TOY.py - armL * s },
    load: { x: px + armR * c, y: TOY.py + armR * s - TOY.beamH / 2 },
    ratio: armL / armR,
  };
}

/** "2.6" for the readout: one decimal, so that a move of the fulcrum is always visible. */
export const formatRatio = (ratio: number) => ratio.toFixed(1);
