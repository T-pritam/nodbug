"use client";

import { useEffect } from "react";
import Stage from "./Stage";
import SmoothScroll from "./SmoothScroll";
import { startChoreo } from "@/lib/choreo";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/motion";

/** Smooth scroll, the fixed 3D stage and the tile's path through the page */
export default function Experience() {
  useEffect(() => {
    const stop = startChoreo();
    // fonts change line lengths; re-measure once they land
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    const stopMagnet = magnetic();
    return () => {
      stop();
      stopMagnet();
    };
  }, []);
  return (
    <>
      <SmoothScroll />
      <Stage />
    </>
  );
}

/** Primary buttons lean a little toward a fine pointer, then spring back. Mouse only. */
function magnetic() {
  if (prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  let active: HTMLElement | null = null;
  const onMove = (e: PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".btn-primary");
    if (active && active !== el) {
      gsap.to(active, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" });
      active = null;
    }
    if (!el) return;
    active = el;
    const r = el.getBoundingClientRect();
    gsap.to(el, {
      x: (e.clientX - (r.left + r.width / 2)) * 0.22,
      y: (e.clientY - (r.top + r.height / 2)) * 0.3,
      duration: 0.35,
      ease: "power3.out",
      overwrite: "auto",
    });
  };
  document.addEventListener("pointermove", onMove, { passive: true });
  return () => document.removeEventListener("pointermove", onMove);
}
