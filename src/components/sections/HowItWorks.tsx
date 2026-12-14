"use client";

import { useRef } from "react";
import { steps, demoReport } from "@/content/site";
import { NodIcon, Wordmark } from "../Logo";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/motion";
import { rig, nodKeyframes } from "@/lib/rig";

const URL_TEXT = "https://myapp.lovable.app";
const PAGES = [
  { name: "Home", ok: true },
  { name: "Pricing", ok: false },
  { name: "Sign up", ok: false },
  { name: "Blog", ok: true },
  { name: "Contact", ok: true },
  { name: "Account", ok: true },
];

/** Scene 3. Four steps as a sticky scroll story. Scroll drives one timeline. */
export default function HowItWorks() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const panels = q(".hw-panel");
      const visuals = q(".hw-vis");
      const reduced = prefersReducedMotion();

      if (reduced) {
        gsap.set(panels.slice(1), { autoAlpha: 1 });
        return;
      }

      gsap.set(panels.slice(1), { autoAlpha: 0, y: 40 });
      gsap.set(visuals.slice(1), { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (self) => {
            const step = Math.min(3, Math.floor(self.progress * 4 + 0.0001));
            root.current!.style.setProperty("--p", String(self.progress));
            root.current!.dataset.step = String(step);
          },
        },
      });

      // step 1: the link types itself
      const chars = q(".hw-char");
      tl.fromTo(chars, { opacity: 0 }, { opacity: 1, stagger: 0.5 / chars.length, duration: 0.01 }, 0.05);
      tl.fromTo(q(".hw-go"), { scale: 0.9, autoAlpha: 0.4 }, { scale: 1, autoAlpha: 1, duration: 0.1 }, 0.6);

      const swap = (i: number, at: number) => {
        tl.to(panels[i - 1], { autoAlpha: 0, y: -40, duration: 0.12, ease: "power2.in" }, at - 0.12)
          .to(visuals[i - 1], { autoAlpha: 0, y: -24, scale: 0.97, duration: 0.12, ease: "power2.in" }, at - 0.12)
          .to(panels[i], { autoAlpha: 1, y: 0, duration: 0.16, ease: "power2.out" }, at)
          .fromTo(visuals[i], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: "power2.out" }, at);
      };

      // step 2: mini page cards flip as the robot checks each one
      swap(1, 1);
      q(".hw-page").forEach((el, i) => {
        tl.fromTo(el, { rotateY: 0 }, { rotateY: 180, duration: 0.14, ease: "power2.inOut" }, 1.2 + i * 0.11);
      });

      // step 3: a report card rises
      swap(2, 2);
      tl.fromTo(q(".hw-report"), { y: 80, rotateX: 24 }, { y: 0, rotateX: 0, duration: 0.35, ease: "power2.out" }, 2.05);
      tl.fromTo(q(".hw-prompt"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.35 }, 2.3);

      // step 4: a person signs off, the badge appears
      swap(3, 3);
      tl.fromTo(q(".hw-badge"), { scale: 1.25, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.15, ease: "back.out(2)" }, 3.15);
      tl.to({}, { duration: 0.6 }, 3.4);

      // the nod: an approval moment
      ScrollTrigger.create({
        trigger: root.current,
        start: () => `top+=${(root.current!.offsetHeight - window.innerHeight) * 0.79} top`,
        onEnter: () => {
          gsap.to(rig, { keyframes: nodKeyframes(0.15) });
          const badge = root.current!.querySelector(".hw-badge");
          if (badge)
            gsap.fromTo(
              badge,
              { rotateX: 0 },
              { keyframes: [{ rotateX: 8, duration: 0.245 }, { rotateX: -2, duration: 0.245 }, { rotateX: 0, duration: 0.21 }], transformPerspective: 800 },
            );
        },
      });
    },
    { scope: root },
  );

  const f = demoReport.findings[0];

  return (
    <section ref={root} id="how" className="hw" data-step="0" aria-labelledby="hw-title">
      <div className="hw-stick">
        <div className="wrap hw-grid">
          <div className="hw-left" aria-hidden />
          <div className="hw-right">
            <h2 id="hw-title" className="hw-kicker">
              How it works
            </h2>
            <ol className="hw-rail" aria-hidden>
              {steps.map((s, i) => (
                <li key={s.title} data-i={i}>
                  <span />
                </li>
              ))}
            </ol>
            <div className="hw-panels">
              {steps.map((s, i) => (
                <div key={s.title} className="hw-panel">
                  <span className="hw-num">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              ))}
            </div>

            <div className="hw-visuals" aria-hidden>
              {/* 1. paste a link */}
              <div className="hw-vis">
                <div className="hw-input">
                  <span className="mono hw-url">
                    {URL_TEXT.split("").map((c, i) => (
                      <span key={i} className="hw-char">
                        {c}
                      </span>
                    ))}
                  </span>
                  <span className="hw-go">Test my app</span>
                </div>
              </div>
              {/* 2. the robot tests it */}
              <div className="hw-vis">
                <div className="hw-pages">
                  {PAGES.map((p) => (
                    <div key={p.name} className="hw-page">
                      <div className="hw-face hw-front">
                        <i />
                        <i />
                        <i className="s" />
                        <b>{p.name}</b>
                      </div>
                      <div className="hw-face hw-back" data-ok={p.ok}>
                        <b>{p.name}</b>
                        <span className="signal" data-s={p.ok ? "verified" : "flagged"}>
                          {p.ok ? "Passed" : "Problem"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* 3. read it in plain English */}
              <div className="hw-vis">
                <div className="hw-report">
                  <div className="hw-report-top">
                    <span className="signal" data-s="high">
                      High
                    </span>
                    <span className="hw-group">Broken</span>
                  </div>
                  <p className="hw-title">{f.title}</p>
                  <p className="hw-why">{f.why}</p>
                  <div className="hw-prompt mono">{f.fix}</div>
                </div>
              </div>
              {/* 4. a person signs off */}
              <div className="hw-vis">
                <div className="hw-sign">
                  <div className="hw-badge">
                    <span className="hb-left">
                      <NodIcon size={22} small />
                      <Wordmark height={22} />
                    </span>
                    <span className="hb-right">Verified 14 Dec 2026</span>
                  </div>
                  <p className="hw-signed">A person checked a sample of the results.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{css}</style>
    </section>
  );
}

const css = `
.hw { position: relative; height: 520vh; }
.hw-stick { position: sticky; top: 0; height: 100svh; display: flex; align-items: center; z-index: 2; }
.hw-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
.hw-right { position: relative; max-width: 540px; }
.hw-kicker { font-family: var(--nb-font-body); font-size: var(--nb-fs-small); font-weight: 600; color: var(--nb-lilac-300); letter-spacing: 0; }
.hw-rail { display: flex; gap: 6px; list-style: none; padding: 0; margin: 18px 0 40px; }
.hw-rail li { flex: 1; height: 2px; background: var(--nb-surface-3); border-radius: 2px; overflow: hidden; }
.hw-rail span { display: block; height: 100%; background: var(--nb-lilac-300); transform-origin: left; transform: scaleX(clamp(0, calc(var(--p, 0) * 4 - var(--i)), 1)); }
.hw-rail li[data-i="0"] { --i: 0; } .hw-rail li[data-i="1"] { --i: 1; } .hw-rail li[data-i="2"] { --i: 2; } .hw-rail li[data-i="3"] { --i: 3; }
.hw-panels { display: grid; }
.hw-panel { grid-area: 1 / 1; }
.hw-num { display: inline-grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; border: 1px solid var(--nb-border-dark); font-family: var(--nb-font-display); font-weight: 600; font-size: 0.9rem; color: var(--nb-text-2); margin-bottom: 18px; }
.hw-panel h3 { font-size: var(--nb-fs-h1); line-height: 1.02; letter-spacing: -0.04em; }
.hw-panel p { margin-top: 16px; font-size: var(--nb-fs-lead); line-height: 1.5; color: var(--nb-text-2); max-width: 36ch; }
.hw-visuals { display: grid; margin-top: 40px; perspective: 1200px; }
.hw-vis { grid-area: 1 / 1; align-self: start; }

.hw-input { display: flex; align-items: center; gap: 8px; padding: 6px 6px 6px 16px; border-radius: 18px; background: var(--nb-surface-1); border: 1px solid var(--nb-border-dark); }
.hw-url { flex: 1; font-size: 0.92rem; color: var(--nb-text); white-space: nowrap; overflow: hidden; }
.hw-go { flex: none; padding: 12px 16px; border-radius: 13px; background: var(--nb-lilac); color: var(--nb-ink); font-weight: 600; font-size: 0.9rem; }

.hw-pages { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.hw-page { position: relative; height: 92px; transform-style: preserve-3d; }
.hw-face { position: absolute; inset: 0; border-radius: 14px; border: 1px solid var(--nb-border-dark); background: var(--nb-surface-1); backface-visibility: hidden; -webkit-backface-visibility: hidden; padding: 12px; display: flex; flex-direction: column; gap: 6px; }
.hw-face i { display: block; height: 6px; border-radius: 3px; background: var(--nb-surface-3); }
.hw-face i.s { width: 50%; }
.hw-face b { margin-top: auto; font-size: 0.78rem; font-weight: 600; color: var(--nb-text-2); }
.hw-back { transform: rotateY(180deg); justify-content: space-between; }
.hw-back[data-ok="false"] { border-color: rgba(245,165,36,0.35); }
.hw-back b { margin-top: 0; color: var(--nb-text); }
.hw-back .signal { align-self: flex-start; }

.hw-report { border-radius: 20px; background: var(--nb-surface-1); border: 1px solid var(--nb-border-dark); padding: 20px; transform-origin: 50% 100%; }
.hw-report-top { display: flex; align-items: center; gap: 10px; }
.hw-group { font-size: 0.8rem; color: var(--nb-text-2); }
.hw-title { margin-top: 14px; font-family: var(--nb-font-display); font-weight: 600; font-size: 1.15rem; letter-spacing: -0.02em; line-height: 1.3; }
.hw-why { margin-top: 6px; font-size: 0.9rem; color: var(--nb-text-2); }
.hw-prompt { margin-top: 14px; padding: 12px 14px; border-radius: 12px; background: var(--nb-ink); border: 1px solid var(--nb-border-dark); font-size: 0.78rem; line-height: 1.6; color: var(--nb-lilac-200); }

.hw-sign { display: grid; gap: 16px; justify-items: start; }
.hw-badge { display: inline-flex; height: 56px; border-radius: 12px; overflow: hidden; box-shadow: 0 24px 48px -16px rgba(15,118,110,0.45); }
.hb-left { display: inline-flex; align-items: center; gap: 6px; padding: 0 16px; background: var(--nb-ink); border: 1px solid var(--nb-border-dark); border-right: 0; border-radius: 12px 0 0 12px; }
.hb-right { display: inline-flex; align-items: center; padding: 0 18px; background: #0F766E; color: #fff; font-weight: 600; font-size: 1rem; }
.hw-signed { font-size: 0.9rem; color: var(--nb-text-2); }

@media (max-width: 1023px) {
  .hw { height: 480vh; }
  .hw-stick { align-items: flex-end; padding-bottom: 32px; }
  .hw-grid { grid-template-columns: 1fr; }
  .hw-left { display: none; }
  .hw-rail { margin: 12px 0 20px; }
  .hw-panel h3 { font-size: 2rem; }
  .hw-panel p { font-size: 1rem; margin-top: 10px; }
  .hw-num { width: 28px; height: 28px; margin-bottom: 10px; }
  .hw-visuals { margin-top: 20px; }
  .hw-page { height: 70px; }
  .hw-prompt { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .hw { height: auto; }
  .hw-stick { position: relative; height: auto; padding: 120px 0; }
  .hw-panels, .hw-visuals { display: flex; flex-direction: column; gap: 32px; }
}
`;
