/**
 * One mutable object that GSAP scroll timelines write and the 3D scene reads every frame.
 * x and y are fractions of the viewport (0 = centre). Rotations are radians.
 */
export const rig = {
  x: 0.2,
  y: 0,
  scale: 0,
  rx: 0.12,
  ry: -0.45,
  rz: 0,
  nod: 0,
  /** 0..1 position of the scan line across the tile; hidden outside (0,1) */
  scan: 0,
  /** brightness of the seam of light in the cut */
  glow: 0.3,
  /** 0..1 whole-object visibility */
  opacity: 1,
  /** pointer tilt strength */
  tilt: 1,
  /** 0..1 entrance after the logo intro (multiplies scale) */
  enter: 0,
  /** smoothed scroll velocity from Lenis, for a small lean */
  vel: 0,
  /** current scroll position, for the dust parallax */
  scrollY: 0,
};

export type Rig = typeof rig;

export const NOD_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** The Nod gesture: 8 degrees out, 2 back, settle. 700 ms. */
export function nodKeyframes(amount = 0.14) {
  return [
    { nod: amount, duration: 0.245, ease: "power2.out" },
    { nod: -amount * 0.25, duration: 0.245, ease: "power2.inOut" },
    { nod: 0, duration: 0.21, ease: "power2.out" },
  ];
}
