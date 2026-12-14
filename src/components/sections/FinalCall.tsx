"use client";

import { finalCall, hero, site } from "@/content/site";
import WaitlistForm from "../WaitlistForm";
import { NodMark } from "../Logo";

/** The last call and the footer. Static by design: the page settles here. */
export default function FinalCall() {
  return (
    <>
      <section id="final" className="fc" aria-labelledby="fc-title">
        <hr className="seam" />
        <div className="wrap fc-in">
          <h2 id="fc-title" className="fc-title">
            {finalCall.headline}
          </h2>
          <div className="fc-form">
            <WaitlistForm helper={site.previewLive ? hero.linkHelper : hero.waitlistHelper} />
          </div>
        </div>
      </section>
      <footer className="ft">
        <div className="wrap ft-in">
          <div className="ft-brand">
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
          {/* the footer's one logo: the white mark as a watermark, the guide's one-colour use */}
          <div className="ft-mark" aria-hidden>
            <NodMark size="100%" />
          </div>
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
.fc { position: relative; z-index: 2; display: flex; flex-direction: column; justify-content: center; padding: 18vh 0 16vh; }
.fc .seam { position: absolute; top: 0; left: 0; right: 0; }
.fc-title { font-size: var(--nb-fs-display); line-height: 0.98; letter-spacing: -0.05em; max-width: 9.5ch; }
.fc-form { margin-top: 48px; max-width: 620px; }
.ft { position: relative; z-index: 2; border-top: 1px solid var(--nb-border-dark); padding: 56px 0 32px; }
.ft-in { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1.4fr; gap: 40px; align-items: start; }
.ft-brand p { font-family: var(--nb-font-display); font-weight: 600; font-size: clamp(1.25rem, 1.4vw + 0.6rem, 1.75rem); line-height: 1.2; letter-spacing: -0.02em; color: var(--nb-text); max-width: 14ch; }
.ft-mark { justify-self: end; width: clamp(180px, 20vw, 320px); aspect-ratio: 1; opacity: 0.07; pointer-events: none; user-select: none; }
.ft-mark svg { display: block; }
.ft-nav, .ft-legal { display: grid; gap: 0; align-content: start; justify-items: start; }
.ft-nav a, .ft-legal a { display: inline-flex; align-items: center; color: var(--nb-text-2); font-size: 0.925rem; min-height: 44px; transition: color var(--nb-dur-micro) ease-out; }
.ft-nav a:hover, .ft-legal a:hover { color: var(--nb-text); }
.ft-base { margin-top: 48px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 0.8rem; color: var(--nb-text-hint); }
@media (max-width: 1023px) {
  .ft-in { grid-template-columns: 1fr 1fr 1fr; }
  .ft-mark { grid-column: 1 / -1; grid-row: 2; justify-self: start; width: clamp(140px, 30vw, 220px); }
}
@media (max-width: 700px) {
  .ft-in { grid-template-columns: 1fr 1fr; }
  .ft-brand { grid-column: 1 / -1; }
  .ft-mark { grid-row: auto; width: 44vw; }
}
`;
