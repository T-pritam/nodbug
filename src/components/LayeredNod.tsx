"use client";

import { useEffect, useRef } from "react";
import { NodMark } from "./Logo";

/**
 * CSS 3D fallback and poster: 14 copies of the N stacked with translateZ in a preserve-3d tile.
 * Tilts with the pointer. Flat-lit, which is why it is the fallback and not the hero.
 */
export default function LayeredNod({ size = 360, className }: { size?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth) * 2 - 1;
        const y = (e.clientY / window.innerHeight) * 2 - 1;
        el.style.setProperty("--rx", `${8 - y * 8}deg`);
        el.style.setProperty("--ry", `${-18 + x * 8}deg`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const layers = Array.from({ length: 14 });
  return (
    <div ref={ref} className={`lnod ${className ?? ""}`} style={{ ["--s" as string]: `${size}px` }} aria-hidden>
      <div className="lnod-glow" />
      <div className="lnod-obj">
        <div className="lnod-side" />
        <div className="lnod-tile" />
        {layers.map((_, i) => (
          <div key={i} className="lnod-n" style={{ transform: `translateZ(${2 + i * 0.9}px)` }}>
            <NodMark full size="100%" color={i === layers.length - 1 ? "#0B0B0F" : "#1a1424"} />
          </div>
        ))}
      </div>
      <style>{`
        .lnod { --rx: 8deg; --ry: -18deg; position: relative; width: var(--s); height: var(--s); perspective: 1100px; }
        .lnod-glow { position: absolute; inset: -40%; background: radial-gradient(closest-side, rgba(171,126,229,0.36), rgba(171,126,229,0.1) 50%, transparent 72%); }
        .lnod-obj { position: absolute; inset: 0; transform-style: preserve-3d; transform: rotateX(var(--rx)) rotateY(var(--ry)); transition: transform 600ms var(--nb-ease); }
        .lnod-tile, .lnod-side { position: absolute; inset: 0; border-radius: 22.5%; }
        .lnod-tile { background: #ab7ee5; box-shadow: inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -10px 30px rgba(43,34,58,0.25); }
        .lnod-side { background: #6b508f; transform: translateZ(-26px); }
        .lnod-n { position: absolute; inset: 0; }
        .lnod-n svg { width: 100%; height: 100%; display: block; }
      `}</style>
    </div>
  );
}
