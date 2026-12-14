"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { canRun3D } from "@/lib/motion";
import { INTRO_EVENT } from "./Intro";

export const STAGE_EVENT = "nb:stage-ready";

let cached: boolean | null = null;
const detect = () => (cached ??= canRun3D());
const noop = () => () => {};

const NodScene = dynamic(() => import("./three/NodScene"), { ssr: false });

/**
 * One fixed WebGL canvas for the whole page. Hidden from screen readers; every scene
 * has a text equivalent in the page.
 *
 * Loading three.js, building the tile and compiling its shaders costs the main thread a
 * few hundred milliseconds. Doing that while the intro or the hero copy animates drops
 * frames, so the chunk is only fetched once both have settled, in an idle moment.
 */
export default function Stage() {
  const webgl = useSyncExternalStore(noop, detect, () => false);
  const [ready, setReady] = useState(false);
  const [go, setGo] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (!webgl) return;
    let timer = 0;
    let idle = 0;
    const start = () => {
      timer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(() => setGo(true), { timeout: 500 });
        else setGo(true);
      }, 900);
    };
    if (document.documentElement.dataset.intro === "done") start();
    else window.addEventListener(INTRO_EVENT, start, { once: true });
    return () => {
      window.removeEventListener(INTRO_EVENT, start);
      clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, [webgl]);

  useEffect(() => {
    document.documentElement.dataset.stage = webgl ? "webgl" : "static";
  }, [webgl]);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.stageReady = "1";
    window.dispatchEvent(new Event(STAGE_EVENT));
  }, [ready]);

  if (!webgl) return null;
  return (
    <div className="stage" aria-hidden data-ready={ready ? "1" : "0"}>
      {go && <NodScene onReady={onReady} />}
      <style>{`
        .stage { position: fixed; inset: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity 700ms var(--nb-ease-slow); }
        .stage[data-ready="1"] { opacity: 1; }
        .stage canvas { width: 100% !important; height: 100% !important; }
      `}</style>
    </div>
  );
}
