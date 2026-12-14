"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { canRun3D } from "@/lib/motion";

let cached: boolean | null = null;
const detect = () => (cached ??= canRun3D());
const noop = () => () => {};

const NodScene = dynamic(() => import("./three/NodScene"), { ssr: false });

/**
 * One fixed WebGL canvas for the whole page. Loaded as a lazy chunk after first paint.
 * Hidden from screen readers; every scene has a text equivalent in the page.
 */
export default function Stage() {
  const webgl = useSyncExternalStore(noop, detect, () => false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.stage = webgl ? "webgl" : "static";
  }, [webgl]);

  useEffect(() => {
    if (ready) document.documentElement.dataset.stageReady = "1";
  }, [ready]);

  if (!webgl) return null;
  return (
    <div className="stage" aria-hidden data-ready={ready ? "1" : "0"}>
      <NodScene onReady={() => setReady(true)} />
      <style>{`
        .stage { position: fixed; inset: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity 700ms var(--nb-ease-slow); }
        .stage[data-ready="1"] { opacity: 1; }
        .stage canvas { width: 100% !important; height: 100% !important; }
      `}</style>
    </div>
  );
}
