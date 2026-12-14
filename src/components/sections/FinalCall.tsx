"use client";

import { useRef } from "react";
import { finalCall, hero, site } from "@/content/site";
import WaitlistForm from "../WaitlistForm";
import { Lockup } from "../Logo";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import ScanTitle from "../ScanTitle";

/** Scene 7. The tile returns small beside the final input. Then the footer. */
export default function FinalCall() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".fc-form", {
        autoAlpha: 0,
        duration: 0.8,
        delay: 0.7,
        scrollTrigger: { trigger: ".fc-title", start: "top 78%", once: true },
      });
      // the seam draws across as the last section arrives
      gsap.fromTo(".fc .seam", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".fc", start: "top bottom", end: "top 40%", scrub: true } });
    },
    { scope: root },
  );

  return (
    <>
      <section ref={root} id="final" className="fc" aria-labelledby="fc-title">
        <hr className="seam" />
        <div className="wrap fc-in">
          <ScanTitle id="fc-title" className="fc-title" start="top 78%">
            {finalCall.headline}
          </ScanTitle>
          <div className="fc-form">
            <WaitlistForm helper={site.previewLive ? hero.linkHelper : hero.waitlistHelper} />
          </div>
        </div>
      </section>
      <footer className="ft">
        <div className="wrap ft-in">
          <div className="ft-brand">
            <Lockup height={30} />
            <p>{hero.line}</p>
          </div>
          <nav aria-label="Footer" className="ft-nav">
            {site.nav.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <nav aria-label="Legal" className="ft-legal">
            <a href="/terms">Terms</a>
            <a href="/privacy">Privacy</a>
            <a href="/badge-terms">Badge terms</a>
          </nav>
        </div>
        <div className="wrap ft-base">
          <span>© 2026 Nodbug</span>
          <span>nodbug.com</span>
        </div>
      </footer>
      <style>{css}</style>
    </>
  );
}

const css = `
.fc { position: relative; z-index: 2; min-height: 100svh; display: flex; flex-direction: column; justify-content: center; padding: 14vh 0; }
.fc .seam { position: absolute; top: 0; left: 0; right: 0; }
.fc-title { font-size: var(--nb-fs-display); line-height: 0.98; letter-spacing: -0.05em; max-width: 9.5ch; }
.fc-form { margin-top: 48px; max-width: 620px; }
.ft { position: relative; z-index: 2; border-top: 1px solid var(--nb-border-dark); padding: 56px 0 32px; }
.ft-in { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 40px; }
.ft-brand p { margin-top: 16px; color: var(--nb-text-2); font-size: 0.925rem; }
.ft-nav, .ft-legal { display: grid; gap: 4px; align-content: start; }
.ft-nav a, .ft-legal a { color: var(--nb-text-2); font-size: 0.925rem; padding: 6px 0; min-height: 32px; transition: color var(--nb-dur-micro) ease-out; }
.ft-nav a:hover, .ft-legal a:hover { color: var(--nb-text); }
.ft-base { margin-top: 48px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 0.8rem; color: var(--nb-text-hint); }
@media (max-width: 1023px) {
  .fc { justify-content: flex-end; padding-top: 48svh; }
}
@media (max-width: 700px) {
  .ft-in { grid-template-columns: 1fr 1fr; }
  .ft-brand { grid-column: 1 / -1; }
}
`;
