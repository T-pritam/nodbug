"use client";

import { useRef } from "react";
import { pricing } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";

export default function Pricing() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".pc-card", {
        y: 60,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".pc-cards", start: "top 82%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="pricing" className="pc" aria-labelledby="pc-title">
      <div className="wrap">
        <h2 id="pc-title" className="section-title pc-title">
          {pricing.headline}
        </h2>
        <div className="pc-cards">
          {pricing.plans.map((p) => (
            <article key={p.name} className="pc-card" data-featured={!!p.featured}>
              <h3>{p.name}</h3>
              <p className="pc-price">
                <strong>{p.price}</strong>
                {p.per && <span>{p.per}</span>}
              </p>
              <p className="pc-line">{p.line}</p>
              <a href="#start" className={`btn ${p.featured ? "btn-primary" : "btn-ghost"}`}>
                {p.cta}
              </a>
            </article>
          ))}
        </div>
        <div className="pc-audit">
          <div>
            <h3>{pricing.audit.name}</h3>
            <p>{pricing.audit.line}</p>
          </div>
          <p className="pc-price">
            <strong>{pricing.audit.price}</strong>
            <span>{pricing.audit.per}</span>
          </p>
        </div>
        <p className="pc-deep">
          {pricing.deep} <a href="mailto:hello@nodbug.com">Talk to us</a>
        </p>
        <p className="pc-note">Working prices for the beta.</p>
      </div>
      <style>{css}</style>
    </section>
  );
}

const css = `
.pc { position: relative; z-index: 2; padding: 16vh 0 12vh; }
.pc-title { max-width: 16ch; }
.pc-cards { margin-top: 64px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.pc-card { display: flex; flex-direction: column; gap: 18px; padding: 32px; border-radius: var(--nb-radius-card); border: 1px solid var(--nb-border-dark); background: var(--nb-surface-1); min-height: 380px; }
.pc-card[data-featured="true"] { border-color: rgba(171,126,229,0.5); background: var(--nb-surface-2); }
.pc-card h3 { font-size: 1.125rem; font-weight: 600; letter-spacing: -0.01em; }
.pc-price { display: flex; align-items: baseline; gap: 8px; }
.pc-price strong { font-family: var(--nb-font-display); font-size: clamp(2.75rem, 4vw, 3.75rem); line-height: 1; letter-spacing: -0.05em; }
.pc-price span { color: var(--nb-text-hint); font-size: 0.9rem; }
.pc-line { color: var(--nb-text-2); line-height: 1.55; }
.pc-card .btn { margin-top: auto; }
.pc-audit { margin-top: 16px; display: flex; justify-content: space-between; align-items: center; gap: 32px; padding: 28px 32px; border-radius: var(--nb-radius-card); border: 1px dashed rgba(255,255,255,0.14); }
.pc-audit h3 { font-size: 1.125rem; font-weight: 600; }
.pc-audit p { color: var(--nb-text-2); margin-top: 6px; max-width: 60ch; }
.pc-audit .pc-price { flex: none; margin: 0; color: var(--nb-text); }
.pc-deep { margin-top: 36px; text-align: center; color: var(--nb-text-2); }
.pc-deep a { color: var(--nb-text); font-weight: 600; text-decoration: underline; text-decoration-color: var(--nb-lilac-600); text-underline-offset: 4px; }
.pc-note { margin-top: 10px; text-align: center; font-size: 0.8rem; color: var(--nb-text-hint); }
@media (max-width: 900px) {
  .pc-cards { grid-template-columns: 1fr; }
  .pc-card { min-height: 0; }
  .pc-audit { flex-direction: column; align-items: flex-start; }
}
`;
