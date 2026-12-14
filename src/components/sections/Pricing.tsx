"use client";

import { useRef } from "react";
import { pricing } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import ScanTitle from "../ScanTitle";

const num = (p: string) => Number(p.replace(/[^0-9.]/g, "")) || 0;

/** One ruled sheet, not a row of boxes: three columns split by seams, the audit beneath. */
export default function Pricing() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".pc-sheet", start: "top 78%", once: true } });
      // the sheet opens top to bottom, then the prices count up
      tl.from(".pc-sheet", { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "power3.inOut" }).from(
        ".pc-col > *",
        { autoAlpha: 0, y: 14, stagger: 0.03, duration: 0.5, ease: "power3.out" },
        0.45,
      );
      gsap.utils.toArray<HTMLElement>("[data-price]", root.current).forEach((el) => {
        const end = Number(el.dataset.price);
        const o = { v: 0 };
        tl.to(
          o,
          {
            v: end,
            duration: 1.1,
            ease: "power3.out",
            onUpdate: () => {
              el.textContent = `$${Math.round(o.v)}`;
            },
          },
          0.5,
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="pricing" className="pc" aria-labelledby="pc-title">
      <div className="wrap">
        <ScanTitle id="pc-title" className="section-title pc-title">
          {pricing.headline}
        </ScanTitle>
        <div className="pc-sheet">
          <div className="pc-cols">
            {pricing.plans.map((p) => (
              <article key={p.name} className="pc-col" data-featured={!!p.featured}>
                <h3>{p.name}</h3>
                <p className="pc-price">
                  <strong data-price={num(p.price)}>{p.price}</strong>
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
              <strong data-price={num(pricing.audit.price)}>{pricing.audit.price}</strong>
              <span>{pricing.audit.per}</span>
            </p>
          </div>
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
.pc-sheet { margin-top: 64px; border-radius: var(--nb-radius-panel); border: 1px solid var(--nb-border-dark); background: var(--nb-surface-1); overflow: hidden; }
.pc-cols { display: grid; grid-template-columns: repeat(3, 1fr); }
.pc-col { position: relative; display: flex; flex-direction: column; gap: 18px; padding: 40px 36px 36px; min-height: 400px; }
.pc-col + .pc-col::before { content: ""; position: absolute; left: 0; top: 10%; bottom: 10%; width: 1px;
  background: linear-gradient(180deg, transparent, rgba(213,190,242,0.35), transparent); }
.pc-col[data-featured="true"] { background: var(--nb-surface-2); }
.pc-col[data-featured="true"]::after { content: ""; position: absolute; left: 36px; right: 36px; top: 0; height: 2px; background: var(--nb-lilac); border-radius: 0 0 2px 2px; }
.pc-col h3 { font-size: 1.125rem; font-weight: 600; letter-spacing: -0.01em; }
.pc-price { display: flex; align-items: baseline; gap: 8px; color: var(--nb-text); }
.pc-price strong { font-family: var(--nb-font-display); font-size: clamp(2.75rem, 4vw, 4rem); line-height: 1; letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
.pc-price span { color: var(--nb-text-hint); font-size: 0.9rem; }
.pc-line { color: var(--nb-text-2); line-height: 1.55; max-width: 30ch; }
.pc-col .btn { margin-top: auto; }
.pc-audit { display: flex; justify-content: space-between; align-items: center; gap: 32px; padding: 28px 36px; border-top: 1px solid var(--nb-border-dark); }
.pc-audit h3 { font-size: 1.125rem; font-weight: 600; }
.pc-audit p { color: var(--nb-text-2); margin-top: 6px; max-width: 60ch; }
.pc-audit .pc-price { flex: none; margin: 0; color: var(--nb-text); }
.pc-deep { margin-top: 36px; text-align: center; color: var(--nb-text-2); }
.pc-deep a { color: var(--nb-text); font-weight: 600; text-decoration: underline; text-decoration-color: var(--nb-lilac-600); text-underline-offset: 4px; }
.pc-note { margin-top: 10px; text-align: center; font-size: 0.8rem; color: var(--nb-text-hint); }
@media (max-width: 900px) {
  .pc-cols { grid-template-columns: 1fr; }
  .pc-col { min-height: 0; padding: 32px 24px; }
  .pc-col + .pc-col::before { left: 10%; right: 10%; top: 0; bottom: auto; width: auto; height: 1px;
    background: linear-gradient(90deg, transparent, rgba(213,190,242,0.35), transparent); }
  .pc-col[data-featured="true"]::after { left: 24px; right: 24px; }
  .pc-audit { flex-direction: column; align-items: flex-start; padding: 24px; }
}
`;
