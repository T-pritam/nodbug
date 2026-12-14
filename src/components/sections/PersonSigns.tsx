"use client";

import { useEffect, useRef } from "react";
import { sampling } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import ScanTitle from "../ScanTitle";

/** Seeded random so the dots are the same on every visit */
function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildModel() {
  const { total, flagged, checkedFlagged, checkedPasses } = sampling;
  const rnd = mulberry(1201);
  const idx = Array.from({ length: total }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const flaggedSet = new Set(idx.slice(0, flagged));
  const flaggedList = idx.slice(0, flagged);
  const passList = idx.slice(flagged);
  const sample = [...flaggedList.slice(0, checkedFlagged), ...passList.slice(0, checkedPasses)];
  // draw order of the sample: interleave flagged and passes
  sample.sort(() => rnd() - 0.5);
  const sampleOrder = new Map(sample.map((v, i) => [v, i]));
  return { flaggedSet, sampleOrder, sampleSize: sample.length };
}

/** Scene 5. 600 dots, 50 flagged, 22 lit as the sample is drawn. Plain 2D canvas, scroll-triggered. */
export default function PersonSigns() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef({ p: 0 });
  const draw = useRef<() => void>(() => {});

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const model = buildModel();
    let w = 0;
    let h = 0;
    let cols = 30;
    let rows = 20;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const r = c.getBoundingClientRect();
      w = r.width;
      h = r.height;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const portrait = h > w * 1.05;
      cols = portrait ? 20 : 30;
      rows = portrait ? 30 : 20;
      render();
    };

    const render = () => {
      const p = progress.current.p;
      ctx.clearRect(0, 0, w, h);
      const gx = w / cols;
      const gy = h / rows;
      const r = Math.min(gx, gy) * 0.2;
      const appear = gsap.utils.clamp(0, 1, p / 0.25);
      const flagP = gsap.utils.clamp(0, 1, (p - 0.25) / 0.2);
      const sampleP = gsap.utils.clamp(0, 1, (p - 0.5) / 0.38);
      const lit = Math.floor(sampleP * model.sampleSize + 0.0001);

      for (let i = 0; i < sampling.total; i++) {
        const cx = (i % cols) * gx + gx / 2;
        const cy = Math.floor(i / cols) * gy + gy / 2;
        const diag = ((i % cols) / cols + Math.floor(i / cols) / rows) / 2;
        const a = gsap.utils.clamp(0, 1, (appear - diag * 0.8) * 5);
        if (a <= 0) continue;
        const isFlag = model.flaggedSet.has(i);
        const flagOn = isFlag && flagP > diag * 0.9;
        const order = model.sampleOrder.get(i);
        const checked = order !== undefined && order < lit;

        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(cx, cy, checked ? r * 1.25 : r, 0, Math.PI * 2);
        ctx.fillStyle = flagOn ? "#F5A524" : checked ? "#F4F1EC" : "#3a3a4a";
        ctx.fill();
        if (checked) {
          ctx.beginPath();
          ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
          ctx.strokeStyle = "#D5BEF2";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // counters
      const el = root.current;
      if (el) {
        el.querySelector<HTMLElement>("[data-c='total']")!.textContent = String(Math.round(appear * sampling.total));
        el.querySelector<HTMLElement>("[data-c='flagged']")!.textContent = String(Math.round(flagP * sampling.flagged));
        el.querySelector<HTMLElement>("[data-c='checked']")!.textContent = String(lit);
        el.dataset.done = p > 0.92 ? "1" : "0";
      }
    };
    draw.current = render;
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        progress.current.p = 1;
        draw.current();
        return;
      }
      gsap.to(progress.current, {
        p: 1,
        ease: "none",
        onUpdate: () => draw.current(),
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5 },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="signs" className="ps" aria-labelledby="ps-title" data-done="0">
      <div className="ps-stick">
        <div className="wrap ps-grid">
          <div className="ps-copy">
            <ScanTitle id="ps-title" className="section-title" start="top 75%">
              {sampling.headline}
            </ScanTitle>
            <p className="section-sub">{sampling.body}</p>
            <dl className="ps-legend">
              <div>
                <dt>
                  <i className="d d-all" /> Results
                </dt>
                <dd data-c="total">0</dd>
              </div>
              <div>
                <dt>
                  <i className="d d-flag" /> Flagged
                </dt>
                <dd data-c="flagged">0</dd>
              </div>
              <div>
                <dt>
                  <i className="d d-check" /> Checked by a person
                </dt>
                <dd data-c="checked">0</dd>
              </div>
            </dl>
            <p className="ps-signed" aria-hidden>
              <span className="signal" data-s="verified">
                Signed
              </span>
              The person agreed with the robot.
            </p>
          </div>
          <figure className="ps-fig">
            <span className="ps-example">Example</span>
            <canvas ref={canvas} className="ps-canvas" aria-hidden />
            <figcaption className="sr-only">
              Example: 600 results, 50 flagged by the robot. A person checks 22 of them: 8 flagged and 14 passes.
            </figcaption>
          </figure>
        </div>
      </div>
      <style>{css}</style>
    </section>
  );
}

const css = `
.ps { position: relative; height: 300vh; z-index: 2; }
.ps-stick { position: sticky; top: 0; height: 100svh; display: flex; align-items: center; }
.ps-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 64px; align-items: center; }
.ps-copy .section-sub { margin-top: 24px; font-size: 1.05rem; max-width: 38ch; }
.ps-legend { margin: 40px 0 0; display: grid; gap: 0; max-width: 380px; }
.ps-legend > div { display: flex; justify-content: space-between; align-items: baseline; padding: 12px 0; border-top: 1px solid var(--nb-border-dark); }
.ps-legend dt { display: flex; align-items: center; gap: 10px; color: var(--nb-text-2); font-size: 0.925rem; }
.ps-legend dd { margin: 0; font-family: var(--nb-font-display); font-weight: 600; font-size: 1.5rem; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.d { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
.d-all { background: #3a3a4a; } .d-flag { background: #F5A524; } .d-check { background: #F4F1EC; box-shadow: 0 0 0 3px var(--nb-ink), 0 0 0 4.5px #D5BEF2; }
.ps-signed { margin-top: 24px; display: flex; align-items: center; gap: 12px; font-size: 0.925rem; color: var(--nb-text-2); opacity: 0; transform: translateY(10px);
  transition: opacity var(--nb-dur-slow) var(--nb-ease), transform var(--nb-dur-slow) var(--nb-ease); }
.ps[data-done="1"] .ps-signed { opacity: 1; transform: none; }
.ps-fig { position: relative; margin: 0; aspect-ratio: 3 / 2; border-radius: var(--nb-radius-card); border: 1px solid var(--nb-border-dark); background: rgba(20,20,27,0.6); padding: 24px; }
.ps-canvas { width: 100%; height: 100%; display: block; }
.ps-example { position: absolute; top: -12px; left: 20px; font-size: 0.75rem; font-weight: 600; padding: 3px 10px; border-radius: 8px; background: var(--nb-surface-3); color: var(--nb-text-2); }
@media (max-width: 1023px) {
  .ps { height: 260vh; }
  .ps-grid { grid-template-columns: 1fr; gap: 28px; }
  .ps-copy .section-sub { display: none; }
  .ps-legend { margin-top: 20px; }
  .ps-legend > div { padding: 8px 0; }
  .ps-fig { aspect-ratio: 4 / 3; padding: 14px; }
  .ps-signed { margin-top: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .ps { height: auto; } .ps-stick { position: relative; height: auto; padding: 120px 0; }
}
`;
