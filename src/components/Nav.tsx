"use client";

import { useEffect, useRef, useState } from "react";
import { NodIcon, Wordmark } from "./Logo";
import { site } from "@/content/site";
import { lockScroll } from "./SmoothScroll";

export default function Nav() {
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      setHidden(y > 240 && y > last.current);
      last.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    lockScroll(open);
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const cta = site.previewLive ? "Test my app" : "Join the waitlist";

  return (
    <header className="nav" data-hidden={hidden && !open} data-solid={solid || open}>
      <div className="nav-in wrap">
        <a href="#top" className="nav-logo" aria-label="Nodbug, back to top" onClick={() => setOpen(false)}>
          <span data-header-icon className="nav-icon">
            <NodIcon size={30} small />
          </span>
          <span className="nav-word">
            <Wordmark height={30} />
          </span>
        </a>
        <nav aria-label="Main" className="nav-links">
          {site.nav.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav-right">
          <a href="#start" className="btn btn-primary btn-sm nav-cta">
            {cta}
          </a>
          <button
            className="nav-burger"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <div id="mobile-menu" className="nav-sheet" data-open={open} hidden={!open}>
        <nav aria-label="Mobile">
          {site.nav.map((l, i) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} style={{ transitionDelay: `${60 + i * 40}ms` }}>
              {l.label}
            </a>
          ))}
          <a href="#start" className="btn btn-primary" onClick={() => setOpen(false)}>
            {cta}
          </a>
        </nav>
      </div>
      <style>{`
        .nav { position: fixed; inset: 0 0 auto 0; z-index: 50; transition: transform var(--nb-dur-base) var(--nb-ease), background var(--nb-dur-base) var(--nb-ease); }
        .nav[data-hidden="true"] { transform: translateY(-100%); }
        .nav::after { content: ""; position: absolute; inset: auto 0 0 0; height: 1px; background: var(--nb-border-dark); opacity: 0; transition: opacity var(--nb-dur-base); }
        .nav[data-solid="true"] { background: rgba(11,11,15,0.72); backdrop-filter: blur(14px) saturate(1.2); -webkit-backdrop-filter: blur(14px) saturate(1.2); }
        .nav[data-solid="true"]::after { opacity: 1; }
        .nav-in { display: flex; align-items: center; justify-content: space-between; height: 72px; gap: 24px; }
        .nav-logo { display: inline-flex; align-items: center; gap: 6px; padding: 6px; margin-left: -6px; }
        .nav-icon { display: inline-flex; }
        html[data-intro="pending"] .nav-icon { opacity: 0; }
        .nav-word { display: inline-flex; transition: opacity 500ms var(--nb-ease), transform 500ms var(--nb-ease); }
        html[data-intro="pending"] .nav-word { opacity: 0; transform: translateX(-6px); }
        .nav-links { display: flex; gap: 4px; }
        .nav-links a { padding: 10px 14px; border-radius: 10px; font-size: 0.925rem; color: var(--nb-text-2); transition: color var(--nb-dur-micro) ease-out, background var(--nb-dur-micro) ease-out; }
        .nav-links a:hover { color: var(--nb-text); background: rgba(255,255,255,0.04); }
        .nav-right { display: flex; align-items: center; gap: 8px; }
        .nav-burger { display: none; width: 44px; height: 44px; border-radius: 12px; border: 1px solid var(--nb-border-dark); background: transparent; cursor: pointer; position: relative; }
        .nav-burger span { position: absolute; left: 13px; right: 13px; height: 1.5px; background: var(--nb-text); border-radius: 2px; transition: transform var(--nb-dur-base) var(--nb-ease); }
        .nav-burger span:first-child { top: 17px; } .nav-burger span:last-child { top: 25px; }
        .nav-burger[aria-expanded="true"] span:first-child { transform: translateY(4px) rotate(45deg); }
        .nav-burger[aria-expanded="true"] span:last-child { transform: translateY(-4px) rotate(-45deg); }
        .nav-sheet { position: fixed; inset: 72px 0 0 0; background: var(--nb-ink); padding: 24px var(--gutter); }
        .nav-sheet nav { display: flex; flex-direction: column; gap: 4px; }
        .nav-sheet a:not(.btn) { font-family: var(--nb-font-display); font-weight: 600; font-size: 2rem; letter-spacing: -0.03em; padding: 10px 0; border-bottom: 1px solid var(--nb-border-dark); }
        .nav-sheet .btn { margin-top: 24px; }
        @media (max-width: 900px) {
          .nav-links { display: none; }
          .nav-burger { display: inline-block; }
        }
        @media (max-width: 420px) { .nav-cta { display: none; } }
      `}</style>
    </header>
  );
}
