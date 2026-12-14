"use client";

import { useRef, useState } from "react";
import { Check } from "lucide-react";
import { badge, demoReport } from "@/content/site";
import { NodIcon, Wordmark, Lockup } from "../Logo";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import ScanTitle from "../ScanTitle";

type StateKey = (typeof badge.states)[number]["key"];

/** Scene 6. The badge turns over to show the proof page. Drag to rotate, with a small nod on release. */
export default function Badge() {
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<StateKey>("verified");
  const rot = useRef({ y: 0, x: 0 });
  const drag = useRef<{ startX: number; startY: number; y0: number; moved: boolean } | null>(null);

  const s = badge.states.find((b) => b.key === state)!;

  const apply = () => {
    if (!card.current) return;
    gsap.set(card.current, { rotationY: rot.current.y, rotationX: rot.current.x });
  };

  const nod = () => {
    if (!card.current || prefersReducedMotion()) return;
    gsap.to(card.current, {
      keyframes: [
        { rotationX: 8, duration: 0.245, ease: "power2.out" },
        { rotationX: -2, duration: 0.245, ease: "power2.inOut" },
        { rotationX: 0, duration: 0.21, ease: "power2.out" },
      ],
    });
  };

  const settle = (target?: number) => {
    const y = rot.current.y;
    const snap = target ?? Math.round(y / 180) * 180;
    gsap.to(rot.current, {
      y: snap,
      x: 0,
      duration: 0.7,
      ease: "cubic-bezier(0.16,1,0.3,1)",
      onUpdate: apply,
      onComplete: () => {
        rot.current.y = snap;
        nod();
      },
    });
  };

  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    gsap.killTweensOf(rot.current);
    drag.current = { startX: e.clientX, startY: e.clientY, y0: rot.current.y, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 4) d.moved = true;
    rot.current.y = d.y0 + dx * 0.45;
    rot.current.x = gsap.utils.clamp(-12, 12, -dy * 0.08);
    apply();
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) settle(Math.round(rot.current.y / 180) * 180 + 180);
    else settle();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      settle(Math.round(rot.current.y / 180) * 180 + 180);
    }
  };

  const pickState = (k: StateKey) => {
    setState(k);
    if (k === "verified") requestAnimationFrame(nod);
  };

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        rot.current,
        { y: -38, x: 18 },
        {
          y: 0,
          x: 0,
          ease: "none",
          onUpdate: apply,
          scrollTrigger: { trigger: ".bd-card-wrap", start: "top 95%", end: "center 55%", scrub: 0.6 },
        },
      );
      gsap.from(".bd-lines li, .bd-states", {
        autoAlpha: 0,
        x: -12,
        stagger: 0.1,
        duration: 0.7,
        delay: 0.6,
        ease: "power3.out",
        scrollTrigger: { trigger: ".bd-copy", start: "top 82%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="badge" className="bd" aria-labelledby="bd-title">
      <div className="wrap bd-grid">
        <div className="bd-copy">
          <ScanTitle id="bd-title" className="section-title">
            {badge.headline}
          </ScanTitle>
          <ul className="bd-lines">
            {badge.lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <div className="bd-states" role="radiogroup" aria-label="Badge state">
            {badge.states.map((b) => (
              <button
                key={b.key}
                role="radio"
                aria-checked={state === b.key}
                className="bd-state"
                onClick={() => pickState(b.key)}
                style={{ ["--c" as string]: b.color }}
              >
                <i />
                {b.word}
              </button>
            ))}
          </div>
        </div>

        <div className="bd-card-wrap">
          <div
            ref={card}
            className="bd-card"
            role="button"
            tabIndex={0}
            aria-label="Badge example. Press to turn it over and see the proof page."
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={onKey}
          >
            <div className="bd-face bd-front">
              <div className="bd-badge" style={{ ["--c" as string]: s.color }}>
                <span className="bdb-left">
                  <NodIcon size={30} small />
                  <Wordmark height={30} />
                </span>
                <span className="bdb-right">{s.label}</span>
              </div>
              <p className="bd-hint">Drag to turn it over</p>
            </div>
            <div className="bd-face bd-back">
              <div className="bd-proof-top">
                <Lockup height={22} />
                <span className="bd-proof-tag">Proof page</span>
              </div>
              <p className="bd-proof-app mono">{demoReport.app}</p>
              <p className="bd-proof-state" data-state={state}>
                {state === "verified" ? badge.proof.state : state === "pending" ? "Waiting for a person to sign off." : "This badge has expired."}
              </p>
              <p className="bd-proof-h">What was tested</p>
              <ul className="bd-proof-list">
                {demoReport.tested.slice(0, 6).map((t) => (
                  <li key={t}>
                    <Check size={13} strokeWidth={2.4} aria-hidden />
                    {t}
                  </li>
                ))}
                <li className="more">and {demoReport.tested.length - 6} more</li>
              </ul>
              <p className="bd-proof-signed">{badge.proof.signed}</p>
            </div>
          </div>
        </div>
      </div>
      <style>{css}</style>
    </section>
  );
}

const css = `
.bd { position: relative; z-index: 2; padding: 16vh 0; }
.bd-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 64px; align-items: center; }
.bd-lines { list-style: none; padding: 0; margin: 28px 0 0; display: grid; gap: 10px; }
.bd-lines li { font-size: var(--nb-fs-lead); color: var(--nb-text-2); line-height: 1.45; padding-left: 22px; position: relative; }
.bd-lines li::before { content: ""; position: absolute; left: 0; top: 0.62em; width: 10px; height: 1px; background: var(--nb-lilac-300); }
.bd-states { margin-top: 36px; display: inline-flex; gap: 4px; padding: 4px; border-radius: 16px; border: 1px solid var(--nb-border-dark); background: var(--nb-surface-1); }
.bd-state { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px; border-radius: 12px; cursor: pointer; font-size: 0.9rem; font-weight: 500; color: var(--nb-text-2);
  transition: background var(--nb-dur-fast) var(--nb-ease), color var(--nb-dur-fast) var(--nb-ease); }
.bd-state i { width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
.bd-state[aria-checked="true"] { background: var(--nb-surface-3); color: var(--nb-text); }
.bd-state:focus-visible { outline: 2px solid var(--nb-lilac-400); outline-offset: 2px; }

.bd-card-wrap { perspective: 1400px; display: grid; place-items: center; }
.bd-card { position: relative; width: min(100%, 600px); aspect-ratio: 1.55; transform-style: preserve-3d; cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; border-radius: var(--nb-radius-panel); }
.bd-card:active { cursor: grabbing; }
.bd-card:focus-visible { outline: 2px solid var(--nb-lilac-400); outline-offset: 6px; }
.bd-face { position: absolute; inset: 0; border-radius: var(--nb-radius-panel); backface-visibility: hidden; -webkit-backface-visibility: hidden; border: 1px solid var(--nb-border-dark); overflow: hidden; }
.bd-front { display: grid; place-items: center; align-content: center; gap: 28px;
  background: radial-gradient(circle at 50% 45%, rgba(171,126,229,0.16), transparent 60%), var(--nb-surface-1); }
.bd-front::before { content: ""; position: absolute; inset: 0; background-image: radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px); background-size: 18px 18px; mask-image: radial-gradient(circle, #000 30%, transparent 75%); }
.bd-badge { position: relative; display: inline-flex; height: 64px; border-radius: 14px; overflow: hidden; box-shadow: 0 30px 60px -20px rgba(0,0,0,0.7); transform: translateZ(40px); }
.bdb-left { display: inline-flex; align-items: center; gap: 8px; padding: 0 18px; background: var(--nb-ink); border: 1px solid rgba(255,255,255,0.1); border-right: 0; border-radius: 14px 0 0 14px; }
.bdb-right { display: inline-flex; align-items: center; padding: 0 20px; background: var(--c); color: #fff; font-weight: 600; font-size: 1.1rem; transition: background var(--nb-dur-base) var(--nb-ease); }
.bd-hint { position: relative; font-size: 0.8rem; color: var(--nb-text-hint); }
.bd-back { transform: rotateY(180deg); background: var(--nb-surface-0); padding: clamp(18px, 3vw, 32px); display: flex; flex-direction: column; }
.bd-proof-top { display: flex; align-items: center; justify-content: space-between; }
.bd-proof-tag { font-size: 0.75rem; color: var(--nb-text-hint); }
.bd-proof-app { margin-top: 18px; font-size: 0.85rem; color: var(--nb-text-2); }
.bd-proof-state { margin-top: 4px; font-family: var(--nb-font-display); font-weight: 600; font-size: clamp(1rem, 1.4vw, 1.3rem); letter-spacing: -0.02em; line-height: 1.3; }
.bd-proof-h { margin-top: 16px; font-size: 0.78rem; font-weight: 600; color: var(--nb-lilac-300); }
.bd-proof-list { list-style: none; padding: 0; margin: 8px 0 0; display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; font-size: 0.8rem; color: var(--nb-text-2); }
.bd-proof-list li { display: flex; align-items: center; gap: 6px; } .bd-proof-list svg { color: var(--nb-verified); flex: none; }
.bd-proof-list .more { color: var(--nb-text-hint); }
.bd-proof-signed { margin-top: auto; padding-top: 12px; border-top: 1px solid var(--nb-border-dark); font-size: 0.8rem; color: var(--nb-text-2); }
@media (max-width: 1023px) {
  .bd-grid { grid-template-columns: 1fr; gap: 48px; }
  .bd-card { aspect-ratio: 1.05; }
  .bd-badge { height: 48px; } .bdb-right { font-size: 0.9rem; padding: 0 14px; } .bdb-left { padding: 0 12px; }
  .bd-badge .bdb-left svg { width: 22px; height: 22px; }
  .bd-proof-list { grid-template-columns: 1fr; }
}
`;
