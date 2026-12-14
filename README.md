# nodbug.com: marketing site (v1)

Next.js 16 (App Router, TypeScript), Three.js through @react-three/fiber, GSAP ScrollTrigger and SplitText, Lenis.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where things live

| What | File |
| --- | --- |
| All copy, prices, FAQ, demo report | `src/content/site.ts` |
| Waitlist vs live preview switch | `site.previewLive` in `src/content/site.ts` |
| Brand tokens (colour, type, radius, motion) | `src/app/globals.css` |
| Logo geometry (construction numbers) | `src/lib/nod.ts`, `src/components/Logo.tsx` |
| Logo intro animation (draw, cut, nod, fly to header) | `src/components/Intro.tsx` |
| The 3D Nod tile (one fixed canvas) | `src/components/three/NodScene.tsx` |
| The tile's path through the page (poses per section) | `src/lib/choreo.ts` |
| Low-power / reduced-motion fallback (CSS layered N) | `src/components/LayeredNod.tsx` |
| Waitlist endpoint (stub, stores nothing yet) | `src/app/api/waitlist/route.ts` |

## Open items before launch

- Replace the logo built from construction numbers with the official logo pack SVGs.
- Replace the demo report in `site.ts` with the real sample report from the demo app.
- Wire `/api/waitlist` to the product API (Postgres). It validates and rate-limits but stores nothing.
- `hello@nodbug.com` in Pricing is a placeholder contact.
- Pages not built yet: /how-it-works, /pricing, /sample, /badge, /faq, /contact, legal, 404.
- Lawyer review of all badge wording.
