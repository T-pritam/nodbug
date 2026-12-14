"use client";

import { useRef, useState } from "react";
import { NodIcon } from "./Logo";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import { lockScroll } from "./SmoothScroll";

export const INTRO_EVENT = "nb:intro-done";

function finish() {
  document.documentElement.dataset.intro = "done";
  window.dispatchEvent(new Event(INTRO_EVENT));
}

/**
 * The logo animation, once per page load (about 1.4 s), then the mark flies to the header.
 * 0-600 ms the N draws on in one stroke, 600-720 ms the cut opens, 720-1420 ms the tile nods.
 */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const icon = useRef<SVGSVGElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        setGone(true);
        finish();
        return;
      }
      window.scrollTo(0, 0);
      lockScroll(true);
      const svg = icon.current!;
      const n = svg.querySelector("[data-nod-n]");
      const cut = svg.querySelector("[data-nod-cut]");
      const seam = root.current!.querySelector(".intro-seam");

      const tl = gsap.timeline({ delay: 0.25 });
      tl.fromTo(svg, { scale: 0.86, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "power3.out" })
        .to(n, { strokeDashoffset: 0, duration: 0.6, ease: "cubic-bezier(0.65,0,0.35,1)" }, "-=0.2")
        .to(cut, { attr: { width: 7, x: -3.5 }, duration: 0.12, ease: "power2.out" })
        .addLabel("nod")
        .to(svg, { rotationX: 8, duration: 0.245, ease: "power2.out", transformPerspective: 800, transformOrigin: "50% 85%" }, "nod")
        .to(svg, { rotationX: -2, duration: 0.245, ease: "power2.inOut" })
        .to(svg, { rotationX: 0, duration: 0.21, ease: "power2.out" })
        .fromTo(seam, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.5, ease: "power2.out" }, "nod")
        .to(seam, { opacity: 0.3, duration: 0.3 }, "nod+=0.5")
        .addLabel("fly", "+=0.15");

      // Fly to the header slot
      tl.add(() => {
        const target = document.querySelector<HTMLElement>("[data-header-icon]");
        if (!target) return;
        const from = svg.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        const dx = to.left + to.width / 2 - (from.left + from.width / 2);
        const dy = to.top + to.height / 2 - (from.top + from.height / 2);
        const s = to.width / from.width;
        gsap.to(svg, {
          x: dx,
          y: dy,
          scale: s,
          duration: 0.9,
          ease: "expo.inOut",
          onComplete: () => {
            target.style.opacity = "1";
            gsap.to(root.current, {
              opacity: 0,
              duration: 0.2,
              onComplete: () => setGone(true),
            });
          },
        });
        gsap.to(root.current!.querySelector(".intro-bg"), {
          opacity: 0,
          duration: 0.9,
          ease: "power2.inOut",
        });
        gsap.to(seam, { opacity: 0, duration: 0.3 });
        gsap.delayedCall(0.35, () => {
          lockScroll(false);
          finish();
        });
      }, "fly");
    },
    { scope: root },
  );

  if (gone) return null;
  return (
    <div ref={root} className="intro" aria-hidden>
      <div className="intro-bg" />
      <div className="intro-mark">
        <NodIcon ref={icon} size={132} animated />
        <span className="intro-seam" />
      </div>
      <style>{`
        .intro { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; pointer-events: none; }
        .intro-bg { position: absolute; inset: 0; background: var(--nb-ink); }
        .intro-mark { position: relative; display: grid; place-items: center; }
        .intro-mark svg { opacity: 0; will-change: transform; overflow: visible; }
        .intro-seam { position: absolute; left: 50%; top: calc(100% + 36px); width: 46vw; max-width: 560px; height: 1px; translate: -50% 0;
          background: linear-gradient(90deg, transparent, var(--nb-lilac-300), transparent); opacity: 0; }
      `}</style>
    </div>
  );
}
