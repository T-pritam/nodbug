"use client";

import { useId, useState } from "react";
import { site } from "@/content/site";

type Status = "idle" | "sending" | "done" | "error";

export default function WaitlistForm({ helper, compact = false }: { helper?: string; compact?: boolean }) {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending" || status === "done") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setMessage("Check the email address and try again.");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          builder: data.get("builder"),
          company: data.get("company"), // honeypot
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("done");
      setMessage("Thanks. You are on the list.");
    } catch {
      setStatus("error");
      setMessage("We could not save that. Try again in a moment.");
    }
  }

  if (status === "done") {
    return (
      <p className="wl-done" role="status">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
          <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {message}
        <style>{wlCss}</style>
      </p>
    );
  }

  return (
    <form className="wl" data-compact={compact} onSubmit={onSubmit} noValidate>
      <div className="wl-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          Your email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Your email"
          required
          aria-invalid={status === "error"}
          aria-describedby={`${id}-msg`}
        />
        <label htmlFor={`${id}-builder`} className="sr-only">
          What do you build with?
        </label>
        <select id={`${id}-builder`} name="builder" defaultValue="">
          <option value="" disabled>
            Built with
          </option>
          {site.builders.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
          <option value="Other">Something else</option>
        </select>
        <input type="text" name="company" tabIndex={-1} autoComplete="off" className="wl-hp" aria-hidden />
        <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
          {status === "sending" ? "Joining" : "Join the waitlist"}
        </button>
      </div>
      <p id={`${id}-msg`} className="wl-help" data-error={status === "error"} aria-live="polite">
        {status === "error" ? message : helper}
      </p>
      <style>{wlCss}</style>
    </form>
  );
}

const wlCss = `
.wl { width: 100%; max-width: 620px; }
.wl-row { display: flex; gap: 6px; padding: 6px; border-radius: 20px; background: rgba(20,20,27,0.78); border: 1px solid var(--nb-border-dark);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); transition: border-color var(--nb-dur-fast) var(--nb-ease), box-shadow var(--nb-dur-fast) var(--nb-ease); }
.wl-row:focus-within { border-color: var(--nb-lilac-600); box-shadow: 0 0 0 4px rgba(171,126,229,0.12); }
.wl-row input[type="email"] { flex: 1 1 auto; min-width: 0; height: 52px; padding: 0 16px; background: transparent; border: 0; outline: none; font-size: 1rem; }
.wl-row input::placeholder { color: var(--nb-text-hint); }
.wl-row select { flex: 0 0 auto; height: 52px; padding: 0 34px 0 14px; border-radius: 12px; border: 1px solid var(--nb-border-dark); background: var(--nb-surface-2);
  appearance: none; -webkit-appearance: none; cursor: pointer; color: var(--nb-text-2);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23A3A3B8' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 12px center; }
.wl-row select:focus-visible { outline: 2px solid var(--nb-lilac-400); outline-offset: 2px; }
.wl-row .btn { height: 52px; border-radius: 14px; }
.wl-hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
.wl-help { margin-top: 12px; padding-left: 8px; font-size: var(--nb-fs-small); color: var(--nb-text-hint); }
.wl-help[data-error="true"] { color: var(--nb-critical); }
.wl-done { display: inline-flex; align-items: center; gap: 10px; padding: 16px 20px; border-radius: 16px; background: rgba(61,220,151,0.08); border: 1px solid rgba(61,220,151,0.25); color: var(--nb-verified); font-weight: 600; }
@media (max-width: 640px) {
  .wl-row { flex-wrap: wrap; }
  .wl-row input[type="email"] { flex-basis: 100%; }
  .wl-row select { flex: 1 1 auto; }
  .wl-row .btn { flex: 1 1 auto; }
}
`;
