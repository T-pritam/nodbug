"use client";

import { useRef } from "react";
import { audiences } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import ScanTitle from "../ScanTitle";

/** Three cards that stack as you scroll. Each one names the reader, then one line. */
export default function Audiences() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const cards = gsap.utils.toArray<HTMLElement>(".au-card", root.current);
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        // the card behind recedes and darkens, but stays solid so nothing shows through
        const st = { trigger: cards[i + 1], start: "top bottom", end: "top 20%", scrub: true };
        gsap.to(card.querySelector(".au-inner"), { scale: 0.92, ease: "none", scrollTrigger: st });
        gsap.to(card.querySelector(".au-shade"), { opacity: 0.6, ease: "none", scrollTrigger: { ...st } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="who" className="au" aria-labelledby="au-title">
      <div className="wrap">
        <ScanTitle id="au-title" className="section-title au-title">
          Who it is for.
        </ScanTitle>
        <div className="au-stack">
          {audiences.map((a, i) => (
            <article key={a.who} className="au-card" style={{ top: `calc(96px + ${i * 28}px)`, zIndex: i + 1 }}>
              <div className="au-inner" data-i={i}>
                <div className="au-glyph" aria-hidden>
                  {Array.from({ length: i + 1 }).map((_, k) => (
                    <span key={k} style={{ transform: `translate(${k * 18}px, ${-k * 18}px)` }} />
                  ))}
                </div>
                <p className="au-who">{a.who}</p>
                <h3>{a.title}</h3>
                <p className="au-body">{a.body}</p>
                <p className="au-gets">
                  <span>Starts with</span> {a.gets}
                </p>
                <span className="au-shade" aria-hidden />
              </div>
            </article>
          ))}
        </div>
      </div>
      <style>{css}</style>
    </section>
  );
}

const css = `
.au { position: relative; z-index: 2; padding: 12vh 0 8vh; }
.au-title { margin-bottom: 56px; }
.au-stack { display: grid; gap: 28px; }
.au-card { position: sticky; height: 66vh; min-height: 420px; }
.au-inner { position: relative; height: 100%; border-radius: var(--nb-radius-panel); border: 1px solid var(--nb-border-dark); background: var(--nb-surface-1);
  padding: clamp(28px, 5vw, 72px); display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; transform-origin: 50% 0%; }
.au-shade { position: absolute; inset: -1px; border-radius: inherit; background: var(--nb-ink); opacity: 0; pointer-events: none; }
.au-inner[data-i="1"] { background: var(--nb-surface-2); }
.au-inner[data-i="2"] { background: var(--nb-lilac); color: var(--nb-ink); }
.au-glyph { position: absolute; top: clamp(28px, 5vw, 64px); right: clamp(28px, 5vw, 64px); width: 140px; height: 140px; }
.au-glyph span { position: absolute; left: 0; bottom: 0; width: 84px; height: 84px; border-radius: 22.5%; border: 1.5px solid var(--nb-lilac-300); background: rgba(171,126,229,0.06); }
.au-inner[data-i="2"] .au-glyph span { border-color: var(--nb-ink); background: rgba(11,11,15,0.06); }
.au-who { font-size: var(--nb-fs-small); font-weight: 600; color: var(--nb-lilac-300); }
.au-inner[data-i="2"] .au-who { color: var(--nb-ink); }
.au-card h3 { margin-top: 12px; font-size: clamp(2.25rem, 5.4vw, 5.25rem); line-height: 1; letter-spacing: -0.045em; max-width: 14ch; }
.au-body { margin-top: 18px; font-size: var(--nb-fs-lead); color: var(--nb-text-2); max-width: 36ch; }
.au-inner[data-i="2"] .au-body { color: rgba(11,11,15,0.78); }
.au-gets { margin-top: 28px; font-size: 0.875rem; font-weight: 600; }
.au-gets span { font-weight: 400; color: var(--nb-text-hint); margin-right: 6px; }
.au-inner[data-i="2"] .au-gets span { color: rgba(11,11,15,0.62); }
@media (max-width: 700px) {
  .au-card { height: 58vh; min-height: 380px; }
  .au-glyph { transform: scale(0.7); transform-origin: top right; }
}
`;
