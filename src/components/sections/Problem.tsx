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
      const mm = gsap.matchMedia();

      mm.add({ desktop: "(min-width: 1024px)", mobile: "(max-width: 1023px)" }, (ctx) => {
        const desktop = !!ctx.conditions?.desktop;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
          defaults: { ease: "none" },
        });

        // Phase A: the headline alone, lighting up word by word. Nothing sits on top of it.
        tl.fromTo(q(".pr-word"), { opacity: 0.1 }, { opacity: 1, stagger: 0.035, duration: 0.06 }, 0.02);

        // Phase B: on desktop the headline docks to the top as a title, out of the tile's way
        const head = q(".pr-title-in")[0] as HTMLElement;
        if (desktop) {
          tl.to(
            head,
            {
              scale: 0.4,
              y: () => -(window.innerHeight / 2) + 88 + (head.offsetHeight * 0.4) / 2,
              duration: 0.16,
              ease: "power2.inOut",
            },
            0.24,
          );
        }

        // Fragments arrive around the tile, never over the title
        const frags = q(".frag");
        const depth = [1.2, 0.8, 1.1, 0.9];
        const enter = desktop ? 0.36 : 0.2;
        frags.forEach((el, i) => {
          tl.fromTo(
            el,
            { autoAlpha: 0, scale: 0.9, y: 50 * depth[i] },
            { autoAlpha: 1, scale: 1, y: 0, duration: 0.12, ease: "power2.out" },
            enter + i * 0.05,
          ).to(el, { y: -12 * depth[i], duration: 0.4 }, enter + 0.2 + i * 0.02);
        });

        // each glitch plays once its fragment is in view
        tl.call(() => playButton(q), [], enter + 0.1)
          .call(() => playLink(q), [], enter + 0.16)
          .call(() => playPhone(q), [], enter + 0.22)
          .call(() => playKey(q), [], enter + 0.28);

        // Everything clears before the next scene
        tl.to(frags, { autoAlpha: 0, y: "-=30", duration: 0.07, stagger: 0.01 }, 0.9).to(
          q(".pr-head"),
          { autoAlpha: 0, duration: 0.07 },
          0.92,
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const sentences = problem.headline.split(/(?<=\.)\s+/);
  return (
    <section ref={root} id="problem" className="pr" aria-labelledby="pr-title">
      <div className="pr-stick pr-back">
        <h2 id="pr-title" className="pr-head">
          <span className="pr-title-in">
          {sentences.map((sent, si) => (
            <span key={si} className="pr-sent">
              {sent.split(" ").map((w, i) => (
                <span key={i} className="pr-word">
                  {w}
                </span>
              ))}
            </span>
          ))}
          </span>
        </h2>
      </div>
      <div className="pr-stick pr-front">
        <figure className="frag frag-button">
          <div className="frag-card">
            <span className="signal frag-tag" data-s="high">Broken</span>
            <div className="fb-field" />
            <div className="fb-field short" />
            <button type="button" tabIndex={-1} className="fb-btn" aria-hidden>
              Sign up
            </button>
            <svg className="fb-cursor" viewBox="0 0 24 24" aria-hidden>
              <path d="M5 3l14 8-6 1.6L10 19z" fill="#F4F1EC" stroke="#0B0B0F" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
            <span className="fb-ripple" />
          </div>
          <figcaption>{problem.fragments[0].caption}</figcaption>
        </figure>

        <figure className="frag frag-link">
          <div className="frag-card">
            <span className="signal frag-tag" data-s="medium">Broken</span>
            <div className="fl-url mono">
              <span className="fl-lock" aria-hidden />
              yourapp.com/pricing
            </div>
            <div className="fl-page">
              <span className="fl-404">404</span>
              <span className="fl-msg">Page not found</span>
            </div>
          </div>
          <figcaption>{problem.fragments[1].caption}</figcaption>
        </figure>

        <figure className="frag frag-phone">
          <div className="frag-card fp-card">
            <span className="signal frag-tag" data-s="low">Looks off</span>
            <div className="fp-phone">
              <div className="fp-screen">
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
              <span className="fp-edge" aria-hidden />
            </div>
          </div>
          <figcaption>{problem.fragments[2].caption}</figcaption>
        </figure>

        <figure className="frag frag-key">
          <div className="frag-card mono fk-card">
            <span className="signal frag-tag" data-s="critical">Unsafe</span>
            <div className="fk-line">
              <span className="c">{"// checkout.js"}</span>
            </div>
            <div className="fk-line">
              <span className="k">const</span> stripe = Stripe(
            </div>
            <div className="fk-line fk-secret">
              &nbsp;&nbsp;<span className="s">&quot;sk_live_51Hx••••Qa&quot;</span>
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
.pr { position: relative; height: 340vh; display: grid; grid-template-rows: 100%; }
/* two sticky layers in one cell: the headline sits behind the 3D tile, the fragments in front */
.pr-stick { grid-area: 1 / 1; align-self: start; position: sticky; top: 0; height: 100svh; overflow: clip; }
.pr-front { z-index: 2; pointer-events: none; }
.pr-head { position: absolute; inset: 0; display: flex; justify-content: center; align-items: center; margin: 0;
  padding: 0 var(--gutter); text-align: center; font-size: clamp(3rem, min(8.4vw, 15vh), 10rem); line-height: 0.95; letter-spacing: -0.055em; pointer-events: none; z-index: 0; }
.pr-title-in { display: flex; flex-direction: column; align-items: center; transform-origin: 50% 50%; will-change: transform; }
.pr-sent { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 0.26em; }
.pr-word { display: inline-block; }
/* The fragments live in a grid around the tile: each owns a cell, so they cannot collide.
   Everything inside is sized in em, and the em follows the viewport, so cards shrink to fit short screens. */
.pr-front { display: grid; grid-template-columns: minmax(0, 1fr) clamp(240px, 28vw, 520px) minmax(0, 1fr); grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 2.5vh 2vw; padding: calc(100px + 0.8 * clamp(3rem, min(8.4vw, 15vh), 10rem)) var(--gutter) 5vh; }
.frag { margin: 0; width: min(100%, 19em); font-size: clamp(10px, min(0.95vw, 1.75vh), 15px); min-height: 0; }
.frag-button { grid-area: 1 / 1; justify-self: start; align-self: start; }
.frag-phone { grid-area: 2 / 1; justify-self: end; align-self: end; }
.frag-link { grid-area: 1 / 3; justify-self: end; align-self: start; }
.frag-key { grid-area: 2 / 3; justify-self: start; align-self: end; }
.frag figcaption { margin-top: 0.9em; font-size: 0.95em; color: var(--nb-text-2); line-height: 1.45; text-wrap: pretty; }
.frag-card { position: relative; border-radius: 1.3em; background: #121219; border: 1px solid var(--nb-border-dark);
  padding: 1.15em; overflow: hidden; box-shadow: 0 30px 60px -24px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.04); }
.frag-tag { display: inline-flex; margin-bottom: 0.9em; font-size: 0.78em; }

.fb-field { height: 2.3em; border-radius: 0.7em; background: var(--nb-surface-2); border: 1px solid var(--nb-border-dark); margin-bottom: 0.55em; }
.fb-field.short { width: 68%; }
.fb-btn { all: unset; box-sizing: border-box; display: block; width: 100%; text-align: center; margin-top: 0.85em; height: 2.75em; line-height: 2.75em;
  border-radius: 0.85em; background: var(--nb-paper); color: var(--nb-ink); font-weight: 600; font-size: 1em; }
.fb-cursor { position: absolute; right: 30%; bottom: 0.9em; width: 1.5em; height: 1.5em; opacity: 0; }
.fb-ripple { position: absolute; right: calc(30% - 0.8em); bottom: 0.2em; width: 2.8em; height: 2.8em; border-radius: 50%; border: 1px solid var(--nb-paper); opacity: 0; pointer-events: none; }

.fl-url { display: flex; align-items: center; gap: 0.6em; font-size: 0.82em; color: var(--nb-text-2); padding: 0.7em 0.9em; border-radius: 0.8em; background: var(--nb-surface-2);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fl-lock { flex: none; width: 0.6em; height: 0.6em; border-radius: 50%; background: var(--nb-text-hint); }
.fl-page { display: grid; place-items: center; gap: 0.2em; padding: 1.2em 0 0.3em; opacity: 0; }
.fl-404 { font-family: var(--nb-font-display); font-weight: 700; font-size: 3.6em; letter-spacing: -0.05em; line-height: 1; color: var(--nb-paper);
  text-shadow: 0.04em 0 rgba(171,126,229,0.7), -0.04em 0 rgba(255,107,107,0.35); }
.fl-msg { font-size: 0.85em; color: var(--nb-text-hint); }

/* the phone clips its own screen; the menu runs past the edge, and the edge is marked */
.fp-card { padding-bottom: 0; }
.fp-phone { position: relative; width: 78%; margin: 0 auto; border-radius: 1.6em 1.6em 0 0; border: 1px solid rgba(255,255,255,0.14); border-bottom: 0; background: #0E0E14; padding: 0.6em 0.6em 0; }
.fp-screen { position: relative; overflow: hidden; border-radius: 1em 1em 0 0; height: 7.6em; }
.fp-bar { display: flex; align-items: center; gap: 0.6em; height: 2.2em; padding: 0 0.6em; border-radius: 0.8em; background: var(--nb-surface-2); white-space: nowrap; }
.fp-logo { flex: 0 0 1.1em; height: 1.1em; border-radius: 0.3em; background: var(--nb-surface-3); }
.fp-menu { display: flex; gap: 0.8em; font-size: 0.8em; color: var(--nb-text-2); }
.fp-menu i { font-style: normal; }
.fp-menu i:nth-child(n+3) { color: var(--nb-pending); text-decoration: underline wavy rgba(245,165,36,0.6); text-underline-offset: 0.3em; }
.fp-body { display: grid; gap: 0.55em; padding: 0.9em 0.3em; }
.fp-body span { height: 0.65em; border-radius: 0.3em; background: var(--nb-surface-2); }
.fp-body span.s { width: 60%; }
.fp-edge { position: absolute; top: 0.6em; bottom: 0; right: 0.6em; width: 0; border-right: 1.5px dashed rgba(245,165,36,0.8); }

.fk-card { font-size: 0.84em; line-height: 1.85; color: var(--nb-text-2); }
.fk-card .frag-tag { font-family: var(--nb-font-body); font-size: 0.93em; }
.fk-line { white-space: nowrap; overflow: hidden; text-overflow: clip; border-radius: 0.4em; padding: 0 0.35em; }
.fk-line .c { color: var(--nb-text-hint); }
.fk-line .k { color: var(--nb-lilac-400); }
.fk-line .s { color: var(--nb-critical); }
.fk-scan { position: absolute; left: 0; right: 0; height: 2px; background: var(--nb-lilac-300); box-shadow: 0 0 14px 2px rgba(213,190,242,0.6); opacity: 0; }

@media (max-width: 1023px) {
  .pr { height: 280vh; }
  .pr-head { align-items: flex-start; padding-top: 96px; font-size: clamp(2.6rem, 12vw, 5rem); }
  /* the tile steps back on phones, so the four cards take a 2 by 2 grid under the headline */
  .pr-front { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: auto auto; align-content: center; gap: 3.5vh 12px;
    padding: calc(120px + 2.9 * clamp(2.6rem, 12vw, 5rem)) var(--gutter) 3vh; }
  .frag { width: 100%; align-self: start; justify-self: stretch; font-size: clamp(9px, min(2.6vw, 1.5vh), 13px); }
  .frag-button { grid-area: 1 / 1; }
  .frag-link { grid-area: 1 / 2; }
  .frag-phone { grid-area: 2 / 1; }
  .frag-key { grid-area: 2 / 2; }
  .frag-card { padding: 1em; }
}
@media (prefers-reduced-motion: reduce) {
  .fl-page { opacity: 1; }
  .fb-cursor { opacity: 1; }
}
`;
