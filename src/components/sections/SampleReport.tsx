"use client";

import { useMemo, useRef, useState } from "react";
import { Unlink, EyeOff, Hourglass, Smartphone, ChevronDown, Copy, Check, ListChecks } from "lucide-react";
import { demoReport, type Group, type Finding } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import ScanTitle from "../ScanTitle";

const GROUPS: { key: Group; Icon: typeof Unlink }[] = [
  { key: "Broken", Icon: Unlink },
  { key: "Unsafe", Icon: EyeOff },
  { key: "Slow", Icon: Hourglass },
  { key: "Looks off", Icon: Smartphone },
];
const SEV_WORD = { critical: "Critical", high: "High", medium: "Medium", low: "Low" } as const;

/** Scene 4. A flat HTML report with a slight perspective tilt that settles as it arrives. */
export default function SampleReport() {
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<Group | "All">("All");
  const [open, setOpen] = useState<string | null>(demoReport.findings[4].id);
  const [testedOpen, setTestedOpen] = useState(false);

  const list = useMemo(
    () => demoReport.findings.filter((f) => filter === "All" || f.group === filter),
    [filter],
  );

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".sr-window",
        { rotateX: 22, y: 120, scale: 0.9 },
        {
          rotateX: 0,
          y: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ".sr-window", start: "top bottom", end: "top 18%", scrub: 0.6 },
        },
      );
      gsap.from(".sr-head .section-sub", {
        autoAlpha: 0,
        duration: 0.8,
        delay: 0.5,
        scrollTrigger: { trigger: ".sr-head", start: "top 82%", once: true },
      });
      // the report fills in the way a scan finishes: count up, then rows arrive in order
      const count = { n: 0 };
      const countEl = document.querySelector<HTMLElement>(".sr-count strong");
      gsap
        .timeline({ scrollTrigger: { trigger: ".sr-window", start: "top 55%", once: true } })
        .to(count, {
          n: demoReport.findings.length,
          duration: 1.1,
          ease: "power2.out",
          snap: { n: 1 },
          onUpdate: () => {
            if (countEl) countEl.textContent = String(count.n);
          },
        })
        .from(".sr-item", { autoAlpha: 0, x: -16, stagger: 0.045, duration: 0.5, ease: "power3.out" }, 0.1)
        .from(".sr-filter", { autoAlpha: 0, stagger: 0.05, duration: 0.4 }, 0.1);
    },
    { scope: root },
  );

  return (
    <section ref={root} id="sample" className="sr" aria-labelledby="sr-title">
      <div className="wrap">
        <div className="sr-head">
          <ScanTitle id="sr-title" className="section-title">
            See a real report.
          </ScanTitle>
          <p className="section-sub">Our own demo app, broken on purpose. Open a problem, copy its fix.</p>
        </div>

        <div className="sr-stage">
          <div className="sr-window">
            <div className="sr-bar">
              <span className="sr-dots" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              <span className="sr-demo">Demo app</span>
              <span className="mono sr-app">{demoReport.app}</span>
              <span className="signal sr-state" data-s="low">
                Not verified yet
              </span>
            </div>

            <div className="sr-body">
              <aside className="sr-side">
                <p className="sr-count">
                  <strong>{demoReport.findings.length}</strong> problems found
                </p>
                <div className="sr-filters" role="group" aria-label="Filter by group">
                  <button className="sr-filter" aria-pressed={filter === "All"} onClick={() => setFilter("All")}>
                    <ListChecks size={18} strokeWidth={1.75} aria-hidden />
                    <span>All</span>
                    <em>{demoReport.findings.length}</em>
                  </button>
                  {GROUPS.map(({ key, Icon }) => (
                    <button key={key} className="sr-filter" aria-pressed={filter === key} onClick={() => setFilter(key)}>
                      <Icon size={18} strokeWidth={1.75} aria-hidden />
                      <span>{key}</span>
                      <em>{demoReport.findings.filter((f) => f.group === key).length}</em>
                    </button>
                  ))}
                </div>
                <button className="sr-tested" aria-expanded={testedOpen} onClick={() => setTestedOpen((o) => !o)}>
                  What we tested
                  <ChevronDown size={16} aria-hidden />
                </button>
                {testedOpen && (
                  <ul className="sr-tested-list">
                    {demoReport.tested.map((t) => (
                      <li key={t}>
                        <Check size={14} strokeWidth={2.2} aria-hidden /> {t}
                      </li>
                    ))}
                  </ul>
                )}
              </aside>

              <ul className="sr-list" aria-label={`${filter} problems`}>
                {list.map((f) => (
                  <FindingRow key={f.id} f={f} open={open === f.id} onToggle={() => setOpen(open === f.id ? null : f.id)} />
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="sr-cta">
          <a href="#start" className="btn btn-primary">
            Run this on your app
          </a>
        </div>
      </div>
      <style>{css}</style>
    </section>
  );
}

function FindingRow({ f, open, onToggle }: { f: Finding; open: boolean; onToggle: () => void }) {
  const [copied, setCopied] = useState(false);
  const G = GROUPS.find((g) => g.key === f.group)!;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(f.fix);
    } catch {
      /* clipboard unavailable: the text stays selectable */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <li className="sr-item" data-open={open}>
      <button className="sr-row" aria-expanded={open} onClick={onToggle}>
        <span className="signal" data-s={f.severity}>
          {SEV_WORD[f.severity]}
        </span>
        <span className="sr-title">{f.title}</span>
        <span className="sr-grp">
          <G.Icon size={15} strokeWidth={1.75} aria-hidden />
          {f.group}
        </span>
        <ChevronDown className="sr-chev" size={18} aria-hidden />
      </button>
      <div className="sr-detail" hidden={!open}>
        <p className="sr-why">
          <span>Why it matters.</span> {f.why}
        </p>
        <div className="sr-fix">
          <div className="sr-fix-top">
            <span>Fix prompt</span>
            <span className="mono sr-id">{f.id}</span>
            <button className="btn btn-ghost btn-sm sr-copy" onClick={copy} aria-live="polite">
              {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mono">{f.fix}</p>
        </div>
      </div>
    </li>
  );
}

const css = `
.sr { position: relative; z-index: 2; padding: 18vh 0 16vh; }
.sr-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; flex-wrap: wrap; }
.sr-stage { margin-top: 64px; perspective: 1600px; }
.sr-window { border-radius: var(--nb-radius-card); background: var(--nb-surface-1); border: 1px solid var(--nb-border-dark); overflow: hidden; transform-origin: 50% 0%;
  box-shadow: 0 60px 120px -40px rgba(0,0,0,0.8), 0 0 0 1px rgba(171,126,229,0.06); }
.sr-bar { display: flex; align-items: center; gap: 14px; padding: 14px 18px; border-bottom: 1px solid var(--nb-border-dark); background: rgba(255,255,255,0.015); }
.sr-dots { display: flex; gap: 6px; } .sr-dots i { width: 10px; height: 10px; border-radius: 50%; background: var(--nb-surface-3); }
.sr-demo { font-size: 0.78rem; font-weight: 600; padding: 4px 10px; border-radius: 8px; background: var(--nb-lilac); color: var(--nb-ink); }
.sr-app { font-size: 0.8rem; color: var(--nb-text-2); }
.sr-state { margin-left: auto; }
.sr-body { display: grid; grid-template-columns: 260px minmax(0, 1fr); min-height: 560px; }
.sr-body > *, .sr-row > * { min-width: 0; }
.sr-side { padding: 24px 18px; border-right: 1px solid var(--nb-border-dark); }
.sr-count { font-size: 0.9rem; color: var(--nb-text-2); padding: 0 8px 16px; }
.sr-count strong { display: block; font-family: var(--nb-font-display); font-size: 3rem; line-height: 1; letter-spacing: -0.04em; color: var(--nb-text); margin-bottom: 6px; }
.sr-filters { display: grid; gap: 2px; }
.sr-filter { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 10px; border-radius: 12px; cursor: pointer; color: var(--nb-text-2); font-size: 0.925rem;
  transition: background var(--nb-dur-micro) ease-out, color var(--nb-dur-micro) ease-out; }
.sr-filter:hover { background: rgba(255,255,255,0.04); color: var(--nb-text); }
.sr-filter[aria-pressed="true"] { background: var(--nb-surface-2); color: var(--nb-text); box-shadow: inset 2px 0 0 var(--nb-lilac); }
.sr-filter em { margin-left: auto; font-style: normal; font-size: 0.8rem; color: var(--nb-text-hint); }
.sr-filter:focus-visible, .sr-row:focus-visible, .sr-tested:focus-visible { outline: 2px solid var(--nb-lilac-400); outline-offset: -2px; }
.sr-tested { all: unset; box-sizing: border-box; margin-top: 20px; width: 100%; display: flex; align-items: center; justify-content: space-between; min-height: 44px; padding: 0 10px;
  border-top: 1px solid var(--nb-border-dark); cursor: pointer; font-size: 0.875rem; font-weight: 600; }
.sr-tested[aria-expanded="true"] svg { transform: rotate(180deg); }
.sr-tested-list { list-style: none; margin: 4px 0 0; padding: 0 10px; display: grid; gap: 6px; font-size: 0.8rem; color: var(--nb-text-2); }
.sr-tested-list li { display: flex; gap: 8px; align-items: center; } .sr-tested-list svg { color: var(--nb-verified); flex: none; }

.sr-list { list-style: none; margin: 0; padding: 10px; }
.sr-item { border-radius: 16px; transition: background var(--nb-dur-base) var(--nb-ease); }
.sr-item[data-open="true"] { background: var(--nb-surface-2); }
.sr-row { all: unset; box-sizing: border-box; width: 100%; display: grid; grid-template-columns: 96px 1fr auto 20px; align-items: center; gap: 14px; min-height: 56px; padding: 8px 14px; cursor: pointer; border-radius: 16px; }
.sr-row:hover { background: rgba(255,255,255,0.025); }
.sr-row .signal { justify-self: start; }
.sr-title { font-size: 0.975rem; font-weight: 500; line-height: 1.4; }
.sr-grp { display: inline-flex; align-items: center; gap: 6px; font-size: 0.8rem; color: var(--nb-text-hint); }
.sr-chev { color: var(--nb-text-hint); transition: transform var(--nb-dur-base) var(--nb-ease); }
.sr-item[data-open="true"] .sr-chev { transform: rotate(180deg); }
.sr-detail { padding: 0 14px 16px calc(96px + 28px); }
.sr-why { font-size: 0.925rem; color: var(--nb-text-2); }
.sr-why span { color: var(--nb-text); font-weight: 600; }
.sr-fix { margin-top: 14px; border-radius: 14px; background: var(--nb-ink); border: 1px solid var(--nb-border-dark); padding: 12px 14px 14px; }
.sr-fix-top { display: flex; align-items: center; gap: 10px; font-size: 0.8rem; font-weight: 600; color: var(--nb-text-2); }
.sr-id { font-weight: 400; color: var(--nb-text-hint); font-size: 0.75rem; }
.sr-copy { margin-left: auto; --h: 40px; padding: 0 12px; font-size: 0.8rem; gap: 6px; }
.sr-fix p { margin-top: 10px; font-size: 0.82rem; line-height: 1.65; color: var(--nb-lilac-200); white-space: pre-wrap; overflow-wrap: anywhere; }
.sr-cta { margin-top: 40px; display: flex; justify-content: center; }

@media (max-width: 900px) {
  .sr-body { grid-template-columns: minmax(0, 1fr); min-height: 0; }
  .sr-bar { padding: 12px 14px; }
  .sr-list { padding: 6px; }
  .sr-row { padding: 12px 10px; }
  .sr-title { font-size: 0.95rem; }
  .sr-fix p { font-size: 0.78rem; }
  .sr-side { border-right: 0; border-bottom: 1px solid var(--nb-border-dark); padding: 16px; }
  .sr-count { display: none; }
  .sr-filters { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; }
  .sr-filter { flex: none; border: 1px solid var(--nb-border-dark); }
  .sr-filter[aria-pressed="true"] { box-shadow: none; border-color: var(--nb-lilac-600); }
  .sr-row { grid-template-columns: 1fr 20px; gap: 8px; }
  .sr-row .signal { grid-column: 1; }
  .sr-title { grid-column: 1; }
  .sr-grp { display: none; }
  .sr-chev { grid-column: 2; grid-row: 1 / span 2; }
  .sr-detail { padding: 0 14px 16px; }
  .sr-app { display: none; }
}
`;
