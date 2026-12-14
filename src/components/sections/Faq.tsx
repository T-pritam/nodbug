"use client";

import { useRef, useState } from "react";
import { faq } from "@/content/site";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import ScanTitle from "../ScanTitle";

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="fq" aria-labelledby="fq-title">
      <div className="wrap fq-grid">
        <ScanTitle id="fq-title" className="section-title fq-title">
          Questions.
        </ScanTitle>
        <div className="fq-list">
          {faq.map((item, i) => (
            <Item key={item.q} q={item.q} a={item.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} id={`faq-${i}`} />
          ))}
        </div>
      </div>
      <style>{css}</style>
    </section>
  );
}

function Item({ q, a, open, onToggle, id }: { q: string; a: string; open: boolean; onToggle: () => void; id: string }) {
  const panel = useRef<HTMLDivElement>(null);
  const toggle = () => {
    const el = panel.current;
    if (el && !prefersReducedMotion()) {
      if (open) {
        gsap.fromTo(el, { height: el.scrollHeight }, { height: 0, duration: 0.36, ease: "cubic-bezier(0.22,1,0.36,1)" });
      } else {
        gsap.fromTo(el, { height: 0 }, { height: "auto", duration: 0.36, ease: "cubic-bezier(0.22,1,0.36,1)" });
      }
    }
    onToggle();
  };
  return (
    <div className="fq-item" data-open={open}>
      <h3>
        <button aria-expanded={open} aria-controls={id} onClick={toggle}>
          <span>{q}</span>
          <i aria-hidden />
        </button>
      </h3>
      <div ref={panel} id={id} className="fq-a" role="region" style={{ height: open ? "auto" : 0 }}>
        <p>{a}</p>
      </div>
    </div>
  );
}

const css = `
.fq { position: relative; z-index: 2; padding: 12vh 0; }
.fq-grid { display: grid; grid-template-columns: 4fr 8fr; gap: 64px; align-items: start; }
.fq-title { position: sticky; top: 120px; }
.fq-list { border-top: 1px solid var(--nb-border-dark); }
.fq-item { border-bottom: 1px solid var(--nb-border-dark); }
.fq-item h3 { font-family: var(--nb-font-body); font-weight: 500; font-size: 1.15rem; letter-spacing: -0.01em; }
.fq-item button { all: unset; box-sizing: border-box; width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 24px; min-height: 72px; padding: 16px 0; cursor: pointer; }
.fq-item button:focus-visible { outline: 2px solid var(--nb-lilac-400); outline-offset: 4px; }
.fq-item i { position: relative; flex: none; width: 36px; height: 36px; border-radius: 10px; border: 1px solid var(--nb-border-dark); transition: background var(--nb-dur-fast) var(--nb-ease), transform var(--nb-dur-base) var(--nb-ease); }
.fq-item i::before, .fq-item i::after { content: ""; position: absolute; left: 50%; top: 50%; width: 12px; height: 1.5px; background: var(--nb-text); translate: -50% -50%; border-radius: 2px; }
.fq-item i::after { rotate: 90deg; transition: rotate var(--nb-dur-base) var(--nb-ease); }
.fq-item[data-open="true"] i { background: var(--nb-lilac); border-color: var(--nb-lilac); }
.fq-item[data-open="true"] i::before, .fq-item[data-open="true"] i::after { background: var(--nb-ink); }
.fq-item[data-open="true"] i::after { rotate: 0deg; }
.fq-a { overflow: hidden; }
.fq-a p { padding: 0 64px 24px 0; color: var(--nb-text-2); font-size: 1.05rem; line-height: 1.6; max-width: 62ch; }
@media (max-width: 900px) {
  .fq-grid { grid-template-columns: 1fr; gap: 32px; }
  .fq-a p { padding-right: 0; }
}
`;
