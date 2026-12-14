import { NextResponse } from "next/server";

const BUILDERS = new Set(["Lovable", "Replit", "Bolt", "Cursor", "Base44", "Other", ""]);
const hits = new Map<string, { n: number; t: number }>();

/**
 * Waitlist stub. The brief puts storage in the product API (Postgres).
 * TODO: forward to the API once its endpoint exists. Never log the email.
 */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const h = hits.get(ip);
  if (h && now - h.t < 60_000 && h.n >= 5) {
    return NextResponse.json({ ok: false, error: "Too many tries. Wait a minute." }, { status: 429 });
  }
  hits.set(ip, h && now - h.t < 60_000 ? { n: h.n + 1, t: h.t } : { n: 1, t: now });

  let body: { email?: unknown; builder?: unknown; company?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  // Honeypot: pretend success for bots
  if (typeof body.company === "string" && body.company.length > 0) {
    return NextResponse.json({ ok: true });
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const builder = typeof body.builder === "string" ? body.builder : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !BUILDERS.has(builder)) {
    return NextResponse.json({ ok: false, error: "Check the email address and try again." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
