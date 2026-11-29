// The geometry of the Tiny Levers hero: a bell crank, an L-shaped lever that turns on a pivot. A small push down on the
// long arm (to the right) swings the short arm (up) to the right and slides a heavy block along a shelf. Shared by the
// page (which draws the finished picture, so it is complete without JavaScript), the script (which turns it as you
// scroll) and the social images (scripts/make-assets.mjs).

export const CRANK = {
  px: 430, // the pivot
  py: 372,
  armL: 480, // the long arm, to the right of the pivot
  armS: 215, // the short arm, up from the pivot
  w: 22, // the thickness of both arms
  a0: 0, // the turn in degrees, clockwise: the end of the long arm goes down; at the start the long arm is level
  a1: 14, // the turn at the end
  shelfGap: 70, // the shelf under the block lies this far below the tip of the short arm at rest
  blockW: 160,
  blockH: 140,
  ground: 520,
};

/** Where the end of the long arm, the tip of the short arm and the block are when the lever has turned `deg` degrees. */
export function crankState(deg) {
  const r = (deg * Math.PI) / 180;
  const { px, py, armL, armS, w } = CRANK;
  return {
    end: { x: px + armL * Math.cos(r), y: py + armL * Math.sin(r) },
    tip: { x: px + armS * Math.sin(r), y: py - armS * Math.cos(r) },
    blockX: px + armS * Math.sin(r) + w / 2,
  };
}

/** The y of the shelf the block rests on. */
export const shelfY = () => CRANK.py - CRANK.armS + CRANK.shelfGap;
