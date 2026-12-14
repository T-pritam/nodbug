"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";

/**
 * A heading that the robot reads: a thin Lilac scan line sweeps down it once,
 * revealing the words behind the line. Plays once, when the heading reaches the view.
 */
export default function ScanTitle({
  as: Tag = "h2",
  id,
  className = "",
  children,
  start = "top 82%",
}: {
  as?: ElementType;
  id?: string;
  className?: string;
  children: ReactNode;
  start?: string;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = root.current!;
      const text = el.querySelector(".st-text");
      const line = el.querySelector(".st-line");
      gsap.set(text, { clipPath: "inset(0% 0% 100% 0%)" });
      gsap
        .timeline({ scrollTrigger: { trigger: el, start, once: true } })
        .set(line, { autoAlpha: 1 })
        .fromTo(line, { top: "0%" }, { top: "100%", duration: 0.9, ease: "power2.inOut" }, 0)
        .to(text, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power2.inOut" }, 0)
        .to(line, { autoAlpha: 0, duration: 0.3 }, 0.75);
    },
    { scope: root },
  );

  return (
    <Tag ref={root} id={id} className={`st ${className}`}>
      <span className="st-text">{children}</span>
      <span className="st-line" aria-hidden />
    </Tag>
  );
}
