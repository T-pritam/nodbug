"use client";

import { useRef, useState } from "react";
import { NodIcon } from "./Logo";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import { lockScroll } from "./SmoothScroll";

export const INTRO_EVENT = "nb:intro-done";

function showHeaderLogo() {
  document.documentElement.dataset.logo = "done";
}

function finish() {
  document.documentElement.dataset.intro = "done";
  window.dispatchEvent(new Event(INTRO_EVENT));
}

const WORD = "nodbug";

/**
 * The opening, once per page load:
 * a scan line sweeps the screen and finds the tile; the N draws on in one stroke (600 ms),
 * the cut opens (120 ms), the tile nods (700 ms); the wordmark rises into the lockup;
 * the lockup flies to the header while the dark wipes away behind a rising scan line.
 * Any click or key skips to the end.
 */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const icon = useRef<SVGSVGElement>(null);
  const lockup = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    (_ctx, contextSafe) => {
      if (prefersReducedMotion()) {
        setGone(true);
        showHeaderLogo();
        finish();
        return;
      }
      window.scrollTo(0, 0);
      lockScroll(true);

      let flown = false;
      let tl: gsap.core.Timeline | null = null;
      // Start once the Sora wordmark has loaded, so nothing reflows mid-animation (cap the wait)
      const start = contextSafe!(() => {
        if (!flown) run();
      });
      Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 800))]).then(() =>
        requestAnimationFrame(start),
      );

      const el = root.current!;
      const svg = icon.current!;
      const lk = lockup.current!;
      const n = svg.querySelector("[data-nod-n]");
      const cut = svg.querySelector("[data-nod-cut]");
      const scan = el.querySelector<HTMLElement>(".intro-scan")!;
      const bg = el.querySelector<HTMLElement>(".intro-bg")!;
      const word = el.querySelector<HTMLElement>(".intro-word")!;
      const letters = el.querySelectorAll(".intro-letter");
      const vh = window.innerHeight;

      function run() {
        // Start with the tile centred alone: shift the lockup by half the wordmark's width
        const shift = (word.offsetWidth + parseFloat(getComputedStyle(lk).columnGap || "0")) / 2;
        gsap.set(lk, { x: shift });
        gsap.set(letters, { yPercent: 110, visibility: "visible" });

        // Where the scan line crosses the tile
        const r = svg.getBoundingClientRect();
        const SWEEP = 0.8;
        const tTop = (r.top / vh) * SWEEP;
        const tBot = (r.bottom / vh) * SWEEP;

        tl = gsap.timeline({ delay: 0.05 });
        tl.set(scan, { autoAlpha: 1, y: 0 })
          .to(scan, { y: vh, duration: SWEEP, ease: "none" }, 0)
          .fromTo(
            svg,
            { clipPath: "inset(0% 0% 100% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: tBot - tTop,
              ease: "none",
            },
            tTop,
          )
          .to(scan, { autoAlpha: 0, duration: 0.15 }, SWEEP - 0.1)
          // the N draws on in one stroke, A through B and C to E
          .to(
            n,
            {
              strokeDashoffset: 0,
              duration: 0.6,
              ease: "cubic-bezier(0.65,0,0.35,1)",
            },
            tBot + 0.05,
          )
          // the cut opens, centred on the cut
          .to(cut, {
            attr: { width: 7, x: -3.5 },
            duration: 0.12,
            ease: "power2.out",
          })
          .addLabel("nod")
          .to(
            svg,
            {
              rotationX: 8,
              duration: 0.245,
              ease: "power2.out",
              transformPerspective: 800,
              transformOrigin: "50% 85%",
            },
            "nod",
          )
          .to(svg, { rotationX: -2, duration: 0.245, ease: "power2.inOut" })
          .to(svg, { rotationX: 0, duration: 0.21, ease: "power2.out" })
          .fromTo(
            el.querySelector(".intro-seam"),
            { scaleX: 0, autoAlpha: 0 },
            { scaleX: 1, autoAlpha: 0.6, duration: 0.6, ease: "expo.out" },
            "nod",
          )
          // the wordmark rises beside the tile and the lockup forms
          .to(lk, { x: 0, duration: 0.8, ease: "expo.inOut" }, "nod+=0.3")
          .fromTo(
            letters,
            { yPercent: 110 },
            { yPercent: 0, duration: 0.7, ease: "expo.out", stagger: 0.035 },
            "nod+=0.55",
          )
          .addLabel("fly", "+=0.3");

        tl.add(() => fly(), "fly");
      }

      const fly = contextSafe!(() => {
        if (flown) return;
        flown = true;
        tl?.kill();
        // make sure every earlier step is at its end state
        gsap.set(n, { strokeDashoffset: 0 });
        gsap.set(cut, { attr: { width: 7, x: -3.5 } });
        // drop the clip so the flight is a pure transform the compositor can run
        gsap.set(svg, { clipPath: "none", rotationX: 0 });
        gsap.set(letters, { yPercent: 0, visibility: "visible" });
        gsap.set(scan, { autoAlpha: 0 });

        const target = document.querySelector<HTMLElement>("[data-header-icon]");
        const seam = el.querySelector(".intro-seam");
        gsap.to(seam, { autoAlpha: 0, duration: 0.2 });

        if (target) {
          const from = svg.getBoundingClientRect();
          const to = target.getBoundingClientRect();
          const s = to.width / from.width;
          const cur = gsap.getProperty(lk, "x") as number;
          gsap.to(lk, {
            x: cur + (to.left - from.left),
            y: to.top - from.top,
            scale: s,
            transformOrigin: "0% 0%",
            duration: 1.1,
            ease: "expo.inOut",
            force3D: true,
            onComplete: () => {
              showHeaderLogo();
              setGone(true);
            },
          });
        }

        // the dark lifts away upward, its edge marked by the scan line; transforms only
        const h = window.innerHeight;
        gsap.set(scan, { y: h, autoAlpha: 1 });
        gsap.to(scan, {
          y: 0,
          duration: 1.1,
          ease: "expo.inOut",
          force3D: true,
        });
        gsap.to(scan, { autoAlpha: 0, duration: 0.25, delay: 0.9 });
        gsap.to(bg, {
          yPercent: -100,
          duration: 1.1,
          ease: "expo.inOut",
          force3D: true,
        });

        gsap.delayedCall(0.4, () => {
          lockScroll(false);
          finish();
        });
        if (!target)
          gsap.delayedCall(1.1, () => {
            showHeaderLogo();
            setGone(true);
          });
      });

      const skip = () => fly();
      window.addEventListener("pointerdown", skip, { once: true });
      window.addEventListener("keydown", skip, { once: true });
      window.addEventListener("wheel", skip, { once: true, passive: true });
      return () => {
        window.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
        window.removeEventListener("wheel", skip);
      };
    },
    { scope: root },
  );

  if (gone) return null;
  return (
    <div ref={root} className="intro" aria-hidden>
      <div className="intro-bg" />
      <div ref={lockup} className="intro-lockup">
        <NodIcon ref={icon} size={112} animated />
        <span className="intro-word">
          {WORD.split("").map((c, i) => (
            <span key={i} className="intro-mask">
              <span className="intro-letter">{c}</span>
            </span>
          ))}
        </span>
        <span className="intro-seam" />
      </div>
      <span className="intro-scan" />
      <style>{`
        .intro { --s: 112px; position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; pointer-events: none; }
        .intro-bg { position: absolute; inset: 0; background: var(--nb-ink); will-change: transform; }
        .intro-lockup { position: relative; display: flex; align-items: center; column-gap: calc(var(--s) * 0.2); will-change: transform; }
        .intro-lockup svg { width: var(--s); height: var(--s); clip-path: inset(0% 0% 100% 0%); will-change: transform; overflow: visible; }
        .intro-word { display: flex; font-family: var(--nb-font-display); font-weight: 700; font-size: calc(var(--s) * 0.74); letter-spacing: -0.025em; line-height: 1; color: #fff; transform: translateY(-0.04em); }
        .intro-mask { display: inline-block; overflow: hidden; padding-bottom: 0.12em; margin-bottom: -0.12em; }
        .intro-letter { display: inline-block; }
        html[data-intro="pending"] .intro-letter { visibility: hidden; }
        .intro-seam { position: absolute; left: 50%; top: calc(100% + 40px); width: 60vw; max-width: 640px; height: 1px; translate: -50% 0;
          background: linear-gradient(90deg, transparent, var(--nb-lilac-300), transparent); opacity: 0; }
        .intro-scan { position: absolute; left: 0; right: 0; top: 0; height: 1px; opacity: 0; will-change: transform;
          background: linear-gradient(90deg, transparent, var(--nb-lilac-300) 20%, var(--nb-lilac-200) 50%, var(--nb-lilac-300) 80%, transparent);
          box-shadow: 0 0 18px 2px rgba(171,126,229,0.55), 0 0 60px 8px rgba(171,126,229,0.18); }
        @media (max-width: 640px) { .intro { --s: 80px; } }
      `}</style>
    </div>
  );
}
