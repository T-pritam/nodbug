"use client";

import { rig } from "./rig";
import { gsap, ScrollTrigger } from "./motion";

type Pose = {
  x: number;
  y: number;
  scale: number;
  rx: number;
  ry: number;
  rz: number;
  glow: number;
  scan: number;
  opacity: number;
};

type Anchor = {
  /** returns the scroll position (px) at which the pose is fully reached */
  at: () => number | null;
  desktop: Partial<Pose>;
  mobile?: Partial<Pose>;
};

const BASE: Pose = { x: 0, y: 0, scale: 1, rx: 0.1, ry: 0, rz: 0, glow: 0.3, scan: 0, opacity: 1 };

const vh = () => window.innerHeight;
const top = (sel: string) => {
  const el = document.querySelector<HTMLElement>(sel);
  if (!el) return null;
  return el.getBoundingClientRect().top + window.scrollY;
};
const height = (sel: string) => document.querySelector<HTMLElement>(sel)?.offsetHeight ?? 0;

/** progress p (0..1) through a sticky section's pinned scroll distance */
const sticky = (sel: string, p: number) => () => {
  const t = top(sel);
  if (t === null) return null;
  return t + p * Math.max(0, height(sel) - vh());
};

/**
 * The Nod tile's path through the page. Each anchor is a pose at a scroll position;
 * between anchors the pose is interpolated with a smoothstep. Edit poses here.
 */
const ANCHORS: Anchor[] = [
  // Scene 1, hero: floats beside the headline
  {
    at: () => 0,
    desktop: { x: 0.28, y: 0.01, scale: 0.92, rx: 0.12, ry: -0.42 },
    mobile: { x: 0, y: 0.25, scale: 0.78, rx: 0.12, ry: -0.3 },
  },
  // Scene 2, the problem. Phase A: the tile waits below the headline so the words stay clear.
  {
    at: sticky("#problem", 0),
    desktop: { x: 0, y: -0.31, scale: 0.34, rx: 0.32, ry: 0.6, rz: -0.06 },
    mobile: { x: 0, y: -0.12, scale: 0.4, rx: 0.3, ry: 0.5, rz: -0.08 },
  },
  {
    at: sticky("#problem", 0.2),
    desktop: { x: 0, y: -0.31, scale: 0.36, rx: 0.28, ry: 0.4, rz: -0.04 },
    mobile: { x: 0, y: -0.12, scale: 0.42, rx: 0.3, ry: 0.4, rz: -0.06 },
  },
  // Phase B: the headline has docked to the top; the tile takes the centre, fragments around it
  {
    at: sticky("#problem", 0.4),
    desktop: { x: 0, y: -0.07, scale: 0.6, rx: 0.2, ry: 0.15, rz: 0 },
    mobile: { x: 0, y: -0.12, scale: 0.44, rx: 0.2, ry: 0.1, rz: 0 },
  },
  {
    at: sticky("#problem", 1),
    desktop: { x: 0, y: -0.07, scale: 0.64, rx: 0.16, ry: -0.4, rz: 0.05 },
    mobile: { x: 0, y: -0.12, scale: 0.46, rx: 0.18, ry: -0.35, rz: 0.06 },
  },
  // Scene 3, how it works: one timeline across four steps
  {
    at: sticky("#how", 0),
    desktop: { x: -0.235, y: 0, scale: 0.98, rx: 0.08, ry: 0.32, rz: 0, scan: 0 },
    mobile: { x: 0, y: 0.27, scale: 0.6, rx: 0.08, ry: 0.32, scan: 0 },
  },
  {
    at: sticky("#how", 0.25),
    desktop: { x: -0.235, ry: 0.08, rx: 0.05, scale: 1, scan: 0 },
    mobile: { x: 0, y: 0.27, scale: 0.6, ry: 0.08, rx: 0.05, scan: 0 },
  },
  {
    at: sticky("#how", 0.47),
    desktop: { x: -0.235, ry: -0.08, rx: 0.05, scale: 1, scan: 1 },
    mobile: { x: 0, y: 0.27, scale: 0.6, ry: -0.08, rx: 0.05, scan: 1 },
  },
  {
    at: sticky("#how", 0.58),
    desktop: { x: -0.235, ry: -0.38, rx: 0.2, scale: 0.94, scan: 1 },
    mobile: { x: 0, y: 0.27, scale: 0.58, ry: -0.38, rx: 0.2, scan: 1 },
  },
  {
    at: sticky("#how", 0.8),
    desktop: { x: -0.235, ry: 0, rx: 0.06, scale: 1.04, scan: 1, glow: 1 },
    mobile: { x: 0, y: 0.27, scale: 0.62, ry: 0, rx: 0.06, scan: 1, glow: 1 },
  },
  {
    at: sticky("#how", 1),
    desktop: { x: -0.235, ry: -0.05, rx: 0.06, scale: 1.04, scan: 1, glow: 0.6 },
    mobile: { x: 0, y: 0.27, scale: 0.62, ry: -0.05, rx: 0.06, scan: 1, glow: 0.6 },
  },
  // leaves the stage while the flat report takes over
  {
    at: () => {
      const t = sticky("#how", 1)();
      return t === null ? null : t + vh() * 0.55;
    },
    desktop: { x: -0.36, y: 0.42, scale: 0.4, rx: 0.5, ry: 0.6, scan: 1, opacity: 0 },
    mobile: { x: 0, y: 0.5, scale: 0.3, scan: 1, opacity: 0 },
  },
  // Scene 7, close: the tile returns small beside the final input
  {
    at: () => {
      const t = top("#final");
      return t === null ? null : t - vh() * 0.7;
    },
    desktop: { x: 0.3, y: -0.3, scale: 0.3, rx: 0.4, ry: -1, scan: 1, opacity: 0 },
    mobile: { x: 0, y: 0.05, scale: 0.3, scan: 1, opacity: 0 },
  },
  {
    at: () => {
      const t = top("#final");
      return t === null ? null : t - vh() * 0.05;
    },
    desktop: { x: 0.27, y: 0.02, scale: 0.72, rx: 0.12, ry: -0.4, scan: 1, glow: 0.4, opacity: 1 },
    mobile: { x: 0, y: 0.26, scale: 0.5, rx: 0.12, ry: -0.3, scan: 1, glow: 0.4, opacity: 1 },
  },
];

const smooth = (t: number) => t * t * (3 - 2 * t);
const KEYS: (keyof Pose)[] = ["x", "y", "scale", "rx", "ry", "rz", "glow", "scan", "opacity"];

export function startChoreo() {
  let list: { pos: number; pose: Pose }[] = [];
  const current = { ...BASE };

  const measure = () => {
    const mobile = !window.matchMedia("(min-width: 1024px)").matches;
    // Inherit unspecified values from the previous anchor so poses chain cleanly
    let prev = BASE;
    const all = ANCHORS.map((a) => {
      const pose = { ...prev, ...(mobile && a.mobile ? a.mobile : a.desktop) } as Pose;
      prev = pose;
      return { pos: a.at(), pose };
    });
    list = all.filter((a): a is { pos: number; pose: Pose } => a.pos !== null).sort((a, b) => a.pos - b.pos);
  };

  const apply = () => {
    const y = window.scrollY;
    if (!list.length) return;
    let pose: Pose = list[0].pose;
    if (y >= list[list.length - 1].pos) pose = list[list.length - 1].pose;
    else {
      for (let i = 0; i < list.length - 1; i++) {
        const a = list[i];
        const b = list[i + 1];
        if (y >= a.pos && y < b.pos) {
          const t = smooth((y - a.pos) / Math.max(1, b.pos - a.pos));
          for (const k of KEYS) current[k] = a.pose[k] + (b.pose[k] - a.pose[k]) * t;
          pose = current;
          break;
        }
      }
    }
    for (const k of KEYS) rig[k] = pose[k];
    rig.scrollY = y;
  };

  measure();
  apply();
  const onRefresh = () => {
    measure();
    apply();
  };
  ScrollTrigger.addEventListener("refresh", onRefresh);
  window.addEventListener("resize", onRefresh);
  gsap.ticker.add(apply);
  return () => {
    ScrollTrigger.removeEventListener("refresh", onRefresh);
    window.removeEventListener("resize", onRefresh);
    gsap.ticker.remove(apply);
  };
}
