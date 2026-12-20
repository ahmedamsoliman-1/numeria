---
title: Numeria
tags: [project, nextjs, numeria]
updated: 2026-12-20
[[environment]]
---

# Numeria — "Numbers, made human"

Next.js 16.3 + React 19.2 App Router number playground at repo root. Dark obsidian (#06070A) glassmorphic UI, Tailwind v4, Framer Motion, Three.js via @react-three/fiber, full EN/AR(RTL)/FR/HI.

## Status (2026-12-20)
- Engine split done: `src/lib/numbers/numberEngine.ts` = CoreAnalysis (fast, per keystroke) + DeepAnalysis (debounced 170ms: primality, factorization, classifications, digit analytics, encoding, timestamps, relativistic, trivia). `analyze.ts` kept as a legacy facade.
- UI in `src/components/numeria/`: CommandConsole, MagnitudeLadder (fixed center laser, drag + keyboard, role=slider), LanguageDeck (Web Speech "Hear it"), AnatomyBento (5 modules A–E), CollectibleModal (html-to-image PNG), ambient/ (R3F field behind `dynamic ssr:false`), primitives.tsx, useT.ts. Orchestrator: NumeriaExperience.tsx.
- Pages: `/`, `/number/[value]` (generateStaticParams from presets + generateMetadata; `params` is a **Promise** in Next 16 — await it), `not-found.tsx`.
- **Verified:** 26 jest tests green (2 suites), `tsc --noEmit` clean, `npm run build` passes, dev server QA via CDP eval — typing, Googol 1e100 (2^100 × 5^100), AR RTL switch flips `document.dir`, modal opens, Surprise me → Avogadro 6.022e23 with URL sync, `/number/abc` → 404. No hydration errors, dev log clean.
- Dev server port 3001 (3000 busy).

## Decisions
- Bento modules receive the **deep** result while console/ladder/language use core only → typing never blocks on factorization.
- `PrimeResult` distinguishes `probable-prime`/`deterministic:false` (BPSW/Miller–Rabin beyond trial-division bound).
- Word-input: EN numerals only ("twenty one thousand" → integer; rejects "five 3").
- Factorization time-boxed (36–64ms by magnitude) → partial factorization for 50+ digit composites.
- English trivia strings are English-only in all locales; localized trivia is a future i18n pass.
- Bento h3s use CSS `text-transform: uppercase` — DOM `innerText` QA looks for UPPERCASE.

## Gotchas
- `tsconfig target: ES2020` — BigInt literals need it; a stale `tsconfig.tsbuildinfo` re-emitted old ES2017 errors until deleted.
- Jest `testEnvironment: "node"` (default jsdom was missing `crypto.getRandomValues` used by discoveries).
- `src/components/ui/` legacy primitives now unused; left in place.
- `metadata.title` uses layout template `"%s — Numeria"` — page titles must NOT include "— Numeria" (double-suffix bug fixed in `app/page.tsx`, `app/number/[value]/page.tsx`).

## TODO / future
- Arabic/French word output still n2words; engine `words.ts` custom path currently wired for EN.
- Optional GSAP intro polish (Framer Motion covers MVP).
- Localized trivia strings; mobile-width visual pass (CDP QA uses a zero-sized panel — use DOM checks, not screenshots).
