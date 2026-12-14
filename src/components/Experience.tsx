"use client";

import { useEffect } from "react";
import Stage from "./Stage";
import SmoothScroll from "./SmoothScroll";
import { startChoreo } from "@/lib/choreo";
import { ScrollTrigger } from "@/lib/motion";

/** Smooth scroll, the fixed 3D stage and the tile's path through the page */
export default function Experience() {
  useEffect(() => {
    const stop = startChoreo();
    // fonts change line lengths; re-measure once they land
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return stop;
  }, []);
  return (
    <>
      <SmoothScroll />
      <Stage />
    </>
  );
}
