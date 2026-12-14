/**
 * The Nod N, from the brand guidelines' construction table (240-unit tile).
 * Centreline A 60,186 -> B 60,84 -> C 142,186 -> E 196,44. Stroke 34, round caps and joins.
 * The cut is 7 wide, square to the B-C diagonal, 60% of the way from B to C.
 * Replace with the official logo pack SVGs when they are dropped into /public/brand.
 */
export const NOD = {
  tile: 240,
  radius: 54,
  stroke: 34,
  A: [60, 186] as const,
  B: [60, 84] as const,
  C: [142, 186] as const,
  E: [196, 44] as const,
  cutWidth: 7,
  cutWidthSmall: 16,
  cutAt: 0.6,
  path: "M60 186 V84 L142 186 L196 44",
};

export function cutGeometry(width = NOD.cutWidth) {
  const [bx, by] = NOD.B;
  const [cx, cy] = NOD.C;
  const dx = cx - bx;
  const dy = cy - by;
  const len = Math.hypot(dx, dy);
  return {
    x: bx + dx * NOD.cutAt,
    y: by + dy * NOD.cutAt,
    ux: dx / len,
    uy: dy / len,
    angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
    width,
    // long enough to cross the 34-unit stroke without touching the stem or the tick
    length: 50,
  };
}
