"use client";

import { useRef } from "react";
import { problem } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";

/** Scene 2. Four UI fragments drift in layers around the tile, each failing in its own way. */
export default function Problem() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.8 },
        defaults: { ease: "none" },
      });

      // headline words light up as you scroll
      tl.fromTo(q(".pr-word"), { opacity: 0.12 }, { opacity: 1, stagger: 0.08, duration: 0.3 }, 0);

      // fragments come forward from depth, at different speeds
      const frags = q(".frag");
      const depth = [1.25, 0.8, 1.1, 0.9];
      frags.forEach((el, i) => {
        tl.fromTo(
          el,
          { autoAlpha: 0, scale: 0.7, y: 160 * depth[i], filter: "blur(8px)" },
          { autoAlpha: 1, scale: 1, y: 0, filter: "blur(0px)", duration: 0.35, ease: "power2.out" },
          0.12 + i * 0.1,
        ).to(el, { y: -140 * depth[i], duration: 0.6 }, 0.55 + i * 0.03);
      });

      // each glitch plays once its fragment is in view
      tl.call(() => playButton(q), [], 0.32)
        .call(() => playLink(q), [], 0.42)
        .call(() => playPhone(q), [], 0.52)
        .call(() => playKey(q), [], 0.62);
      tl.to(q(".pr-head"), { autoAlpha: 0, y: -40, duration: 0.15 }, 0.85);
    },
    { scope: root },
  );

  const sentences = problem.headline.split(/(?<=\.)\s+/);
  return (
    <section ref={root} id="problem" className="pr" aria-labelledby="pr-title">
      <div className="pr-stick pr-back">
        <h2 id="pr-title" className="pr-head">
          {sentences.map((sent, si) => (
            <span key={si} className="pr-sent">
              {sent.split(" ").map((w, i) => (
                <span key={i} className="pr-word">
                  {w}
                </span>
              ))}
            </span>
          ))}
        </h2>
      </div>
      <div className="pr-stick pr-front">
        <figure className="frag frag-button">
          <div className="frag-card">
            <div className="fb-field" />
            <div className="fb-field short" />
            <button type="button" tabIndex={-1} className="fb-btn" aria-hidden>
              Sign up
            </button>
            <svg className="fb-cursor" viewBox="0 0 24 24" width="22" height="22" aria-hidden>
              <path d="M5 3l14 8-6 1.6L10 19z" fill="#F4F1EC" stroke="#0B0B0F" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
            <span className="fb-ripple" />
          </div>
          <figcaption>{problem.fragments[0].caption}</figcaption>
        </figure>

        <figure className="frag frag-link">
          <div className="frag-card">
            <div className="fl-url mono">yourapp.com/pricing</div>
            <div className="fl-page">
              <span className="fl-404" data-text="404">404</span>
              <span className="fl-msg">Page not found</span>
            </div>
          </div>
          <figcaption>{problem.fragments[1].caption}</figcaption>
        </figure>

        <figure className="frag frag-phone">
          <div className="fp-phone">
            <div className="fp-bar">
              <span className="fp-logo" />
              <span className="fp-menu">
                <i>Home</i>
                <i>Pricing</i>
                <i>Blog</i>
                <i>Contact</i>
              </span>
            </div>
            <div className="fp-body">
              <span />
              <span />
              <span className="s" />
            </div>
          </div>
          <figcaption>{problem.fragments[2].caption}</figcaption>
        </figure>

        <figure className="frag frag-key">
          <div className="frag-card mono">
            <div className="fk-line">
              <span className="c">{"// checkout.js"}</span>
            </div>
            <div className="fk-line">
              <span className="k">const</span> stripe = Stripe(
            </div>
            <div className="fk-line fk-secret">
              &nbsp;&nbsp;<span className="s">&quot;sk_live_51Hx••••••••Qa&quot;</span>
            </div>
            <div className="fk-line">);</div>
            <span className="fk-scan" />
          </div>
          <figcaption>{problem.fragments[3].caption}</figcaption>
        </figure>
      </div>
      <style>{css}</style>
    </section>
  );
}

type Q = (s: string) => Element[];

function playButton(q: Q) {
  const [cursor] = q(".fb-cursor");
  const [btn] = q(".fb-btn");
  const [ripple] = q(".fb-ripple");
  if (!cursor) return;
  gsap
    .timeline()
    .fromTo(cursor, { x: 70, y: 40, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" })
    .to(btn, { scale: 0.96, duration: 0.08 })
    .to(btn, { scale: 1, duration: 0.2 })
    .fromTo(ripple, { scale: 0, autoAlpha: 0.5 }, { scale: 2.4, autoAlpha: 0, duration: 0.7, ease: "power2.out" }, "<")
    // ...and nothing happens
    .to(cursor, { x: -3, duration: 0.06, repeat: 3, yoyo: true }, "+=0.25");
}

function playLink(q: Q) {
  const [num] = q(".fl-404");
  const [page] = q(".fl-page");
  if (!num) return;
  gsap
    .timeline()
    .fromTo(page, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 })
    .to(num, { x: -6, skewX: 12, duration: 0.05 })
    .to(num, { x: 4, skewX: -8, duration: 0.05 })
    .to(num, { x: 0, skewX: 0, duration: 0.08 })
    .to(page, { autoAlpha: 0.4, duration: 0.04 })
    .to(page, { autoAlpha: 1, duration: 0.04 });
}

function playPhone(q: Q) {
  const [menu] = q(".fp-menu");
  if (!menu) return;
  gsap.fromTo(menu, { x: -60 }, { x: 0, duration: 0.9, ease: "back.out(1.6)" });
}

function playKey(q: Q) {
  const [scan] = q(".fk-scan");
  const [secret] = q(".fk-secret");
  if (!scan) return;
  gsap
    .timeline()
    .fromTo(scan, { top: "0%", autoAlpha: 1 }, { top: "100%", duration: 0.9, ease: "power1.inOut" })
    .to(scan, { autoAlpha: 0, duration: 0.2 })
    .to(secret, { backgroundColor: "rgba(255,107,107,0.14)", duration: 0.3 }, 0.45);
}

const css = `
.pr { position: relative; height: 280vh; display: grid; grid-template-rows: 100%; }
/* two sticky layers in one cell: the headline sits behind the 3D tile, the fragments in front */
.pr-stick { grid-area: 1 / 1; align-self: start; position: sticky; top: 0; height: 100svh; overflow: clip; }
.pr-front { z-index: 2; pointer-events: none; }
.pr-head { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; align-items: center;
  padding: 0 var(--gutter); text-align: center; font-size: clamp(3rem, 9vw, 10.5rem); line-height: 0.95; letter-spacing: -0.055em; pointer-events: none; z-index: 0; }
.pr-sent { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 0.26em; }
.pr-word { display: inline-block; }
.frag { position: absolute; margin: 0; width: clamp(180px, 19vw, 280px); z-index: 3; }
.frag figcaption { margin-top: 12px; font-size: var(--nb-fs-small); color: var(--nb-text-2); line-height: 1.45; max-width: 26ch; }
.frag-card { position: relative; border-radius: 18px; background: rgba(20,20,27,0.86); border: 1px solid var(--nb-border-dark);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); padding: 18px; overflow: hidden; box-shadow: 0 30px 60px -20px rgba(0,0,0,0.6); }
.frag-button { left: 9%; top: 16%; }
.frag-link { right: 8%; top: 14%; }
.frag-phone { left: 13%; bottom: 9%; width: clamp(150px, 13vw, 200px); }
.frag-key { right: 10%; bottom: 12%; }

.fb-field { height: 34px; border-radius: 10px; background: var(--nb-surface-2); border: 1px solid var(--nb-border-dark); margin-bottom: 8px; }
.fb-field.short { width: 70%; }
.fb-btn { all: unset; box-sizing: border-box; display: block; width: 100%; text-align: center; margin-top: 12px; height: 40px; line-height: 40px; border-radius: 12px; background: var(--nb-paper); color: var(--nb-ink); font-weight: 600; font-size: 0.9rem; }
.fb-cursor { position: absolute; right: 34%; bottom: 14px; opacity: 0; }
.fb-ripple { position: absolute; right: calc(34% - 12px); bottom: 4px; width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--nb-paper); opacity: 0; pointer-events: none; }

.fl-url { font-size: 0.78rem; color: var(--nb-text-2); padding: 8px 12px; border-radius: 10px; background: var(--nb-surface-2); }
.fl-page { display: grid; place-items: center; gap: 2px; padding: 22px 0 6px; opacity: 0; }
.fl-404 { font-family: var(--nb-font-display); font-weight: 700; font-size: 3.2rem; letter-spacing: -0.05em; line-height: 1; color: var(--nb-paper);
  text-shadow: 2px 0 rgba(171,126,229,0.7), -2px 0 rgba(255,107,107,0.35); }
.fl-msg { font-size: 0.8rem; color: var(--nb-text-hint); }

.fp-phone { position: relative; height: 230px; border-radius: 28px; border: 1px solid rgba(255,255,255,0.14); background: rgba(20,20,27,0.9); padding: 10px; overflow: visible;
  box-shadow: 0 30px 60px -20px rgba(0,0,0,0.6); }
.fp-bar { display: flex; align-items: center; gap: 10px; height: 34px; padding: 0 8px; border-radius: 12px; background: var(--nb-surface-2); white-space: nowrap; }
.fp-logo { flex: 0 0 18px; height: 18px; border-radius: 5px; background: var(--nb-surface-3); }
.fp-menu { display: flex; gap: 12px; font-size: 0.72rem; color: var(--nb-text-2); }
.fp-menu i { font-style: normal; }
.fp-menu i:nth-child(n+3) { color: var(--nb-pending); text-decoration: underline wavy rgba(245,165,36,0.6); text-underline-offset: 4px; }
.fp-body { display: grid; gap: 8px; padding: 14px 4px; }
.fp-body span { height: 10px; border-radius: 4px; background: var(--nb-surface-2); }
.fp-body span.s { width: 60%; }

.frag-key .frag-card { font-size: 0.78rem; line-height: 1.9; color: var(--nb-text-2); }
.fk-line { white-space: nowrap; border-radius: 6px; padding: 0 4px; }
.fk-line .c { color: var(--nb-text-hint); }
.fk-line .k { color: var(--nb-lilac-400); }
.fk-line .s { color: var(--nb-critical); }
.fk-scan { position: absolute; left: 0; right: 0; height: 2px; background: var(--nb-lilac-300); box-shadow: 0 0 14px 2px rgba(213,190,242,0.6); opacity: 0; }

@media (max-width: 1023px) {
  .pr { height: 260vh; }
  .pr-head { justify-content: flex-start; padding-top: 96px; font-size: clamp(2.6rem, 12vw, 5rem); }
  .frag { width: 44vw; max-width: 220px; }
  .frag-card { padding: 12px; }
  .frag figcaption { font-size: 0.78rem; }
  .frag-button { left: 4%; top: 34%; }
  .frag-link { right: 4%; top: 32%; }
  .frag-phone { left: 6%; bottom: 4%; width: 34vw; }
  .fp-phone { height: 160px; }
  .frag-key { right: 4%; bottom: 6%; }
  .fl-404 { font-size: 2.2rem; }
}
@media (prefers-reduced-motion: reduce) {
  .fl-page { opacity: 1; }
  .fb-cursor { opacity: 1; }
}
`;
