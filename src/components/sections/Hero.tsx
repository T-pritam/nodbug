"use client";

import { useRef } from "react";
import { hero, site } from "@/content/site";
import WaitlistForm from "../WaitlistForm";
import LayeredNod from "../LayeredNod";
import { INTRO_EVENT } from "../Intro";
import { STAGE_EVENT } from "../Stage";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/motion";
import { rig, nodKeyframes } from "@/lib/rig";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const h1 = root.current!.querySelector("h1")!;
      const rest = root.current!.querySelectorAll("[data-hero-rest]");

      const play = () => {
        if (reduced) {
          rig.enter = 1;
          gsap.set([h1, rest], { autoAlpha: 1 });
          return;
        }
        const split = SplitText.create(h1, { type: "lines,words", mask: "lines", linesClass: "line-mask" });
        gsap.set(h1, { autoAlpha: 1 });
        const tl = gsap.timeline();
        tl.from(split.words, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.045 }).fromTo(
          rest,
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 },
          0.35,
        );

        // Content drifts up and out as the hero scrolls away
        gsap.to(root.current!.querySelector(".hero-copy"), {
          yPercent: -18,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 30%", scrub: true },
        });
      };

      // the 3D tile arrives on its own beat, once its scene is compiled and ready
      const enter = () => {
        if (reduced) return;
        gsap
          .timeline()
          .fromTo(rig, { enter: 0 }, { enter: 1, duration: 1.8, ease: "expo.out" })
          .to(rig, { keyframes: nodKeyframes(0.16) }, 1.1);
      };

      if (document.documentElement.dataset.intro === "done") play();
      else window.addEventListener(INTRO_EVENT, play, { once: true });
      if (document.documentElement.dataset.stageReady === "1") enter();
      else window.addEventListener(STAGE_EVENT, enter, { once: true });
      return () => {
        window.removeEventListener(INTRO_EVENT, play);
        window.removeEventListener(STAGE_EVENT, enter);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero-poster" aria-hidden>
        <LayeredNod size={380} />
      </div>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            {hero.headline}
          </h1>
          <p className="hero-line" data-hero-rest>
            {hero.line}
          </p>
          <div id="start" className="hero-form" data-hero-rest>
            <WaitlistForm helper={site.previewLive ? hero.linkHelper : hero.waitlistHelper} />
          </div>
          <p className="hero-builders" data-hero-rest>
            Made for apps built with {site.builders.slice(0, -1).join(", ")} and {site.builders.at(-1)}.
          </p>
        </div>
      </div>
      <a href="#problem" className="hero-scroll" data-hero-rest aria-label="Scroll to the next section">
        <span />
      </a>
      <style>{`
        .hero { position: relative; min-height: 100svh; display: flex; align-items: center; padding: 120px 0 96px; }
        .hero-grid { position: relative; z-index: 2; }
        .hero-copy { max-width: min(820px, 56vw); }
        .hero-title { font-size: clamp(2.75rem, min(6.6vw, 12.5vh) + 0.25rem, 7rem); line-height: 0.98; letter-spacing: -0.045em; font-weight: 700; }
        html[data-intro="pending"] .hero-title, html[data-intro="pending"] [data-hero-rest] { visibility: hidden; }
        .hero-line { margin-top: 28px; font-family: var(--nb-font-display); font-weight: 500; font-size: clamp(1.15rem, 1vw + 0.9rem, 1.5rem); letter-spacing: -0.02em; color: var(--nb-text-2); }
        .hero-form { margin-top: 40px; }
        .hero-builders { margin-top: 36px; font-size: var(--nb-fs-small); color: var(--nb-text-hint); }
        .hero-poster { position: absolute; z-index: 1; top: 50%; left: 77%; translate: -50% -50%; transition: opacity 700ms var(--nb-ease-slow); }
        html[data-stage="webgl"] .hero-poster { display: none; }
        .hero-scroll { position: absolute; left: 50%; bottom: 28px; translate: -50% 0; width: 44px; height: 44px; display: grid; place-items: center; z-index: 2; }
        .hero-scroll span { width: 1px; height: 36px; background: linear-gradient(var(--nb-lilac-300), transparent); }
        @media (max-width: 1023px) {
          .hero-copy { max-width: none; }
          .hero-title { font-size: clamp(2.6rem, 11vw, 4.5rem); }
          .hero { align-items: flex-end; padding-top: 52svh; padding-bottom: 72px; }
          .hero-poster { left: 50%; top: 27svh; }
          .hero-poster .lnod { --s: 220px !important; width: 220px; height: 220px; }
          .hero-scroll { display: none; }
        }
      `}</style>
    </section>
  );
}
