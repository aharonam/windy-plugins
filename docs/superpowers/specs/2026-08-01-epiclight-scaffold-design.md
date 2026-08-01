# EpicLight — Project Scaffold Design

> Date: 2026-08-01 | Status: Approved | Source: `docs/EpicLight_Windy_Plugin_PRD.md`

## 1. Purpose

Create the buildable, testable project skeleton for the EpicLight Windy plugin.
The scaffold covers the full PRD feature map (F-001 – F-012): v1.0 Must features get
real interfaces and skeleton implementations; v1.1/v2.0 features get typed stubs
behind the same interfaces. No feature is fully implemented at this stage.

## 2. Decisions

- **Build stack**: Svelte + TypeScript + esbuild. Output is the single JS bundle
  (+ CSS) the Windy plugin gallery expects.
- **Test setup**: Vitest, covering the pure logic in `src/core/` only.
- **Dependency policy**: minimal — svelte, typescript, esbuild, vitest, suncalc
  (ephemeris). Nothing else without justification.

## 3. Architecture

Strict separation of pure logic from Windy/UI glue:

- `src/core/` — framework-free TypeScript. No Windy imports, no DOM, no network.
  Fully unit-testable under Vitest. This is where all scoring, ephemeris, and fog
  math lives, which serves the PRD modularity NFR (new score factors can be added
  without touching the panel).
- `src/data/` — adapters to the outside world: Windy model fields, the external
  NOAA KP feed, localStorage persistence. The KP adapter isolates the PRD's
  rate-limit/shutdown risk behind one interface.
- `src/ui/` — Svelte components, one per panel feature.
- `src/overlays/` — Windy map-layer hooks (v2.0 stubs).

Dependency direction: `ui/overlays → data → core`. Nothing in `core/` imports
upward.

## 4. Layout

```
├── plugin.json                    # Windy plugin manifest
├── package.json / tsconfig.json / esbuild.config.mjs
├── src/
│   ├── plugin.svelte              # plugin entry (Windy lifecycle hooks)
│   ├── core/
│   │   ├── ephemeris/             # F-002 sun/moon: rise/set, twilight, azimuth
│   │   ├── clouds/                # F-003 layer interpretation + plain-language labels
│   │   ├── fog/                   # F-004 fog/inversion probability
│   │   ├── score/                 # F-005 Epic Score engine + F-008 preset weights
│   │   └── night/                 # F-009 night-sky score
│   ├── data/
│   │   ├── windy-adapter.ts       # point-forecast fields from Windy API
│   │   ├── kp-adapter.ts          # F-009 NOAA SWPC KP feed
│   │   └── storage.ts             # F-006 favorites via localStorage
│   ├── ui/
│   │   ├── ForecastPanel.svelte   # F-001
│   │   ├── LightTimeline.svelte   # F-002
│   │   ├── CloudBreakdown.svelte  # F-003
│   │   ├── ScoreBadge.svelte      # F-005 (+ factor breakdown popover)
│   │   └── FavoritesList.svelte   # F-006
│   └── overlays/
│       ├── azimuth-overlay.ts     # F-010 stub
│       └── score-heatmap.ts       # F-012 stub
├── types/windy.d.ts               # ambient Windy plugin API types
└── tests/                         # Vitest: score engine, ephemeris, fog
```

## 5. Feature-to-module mapping and maturity

| PRD feature | Module(s) | Maturity in scaffold |
|---|---|---|
| F-001 Photo Forecast Panel | `plugin.svelte`, `ui/ForecastPanel.svelte` | Skeleton: opens, renders child components with placeholder data |
| F-002 Golden/Blue Hour Timeline | `core/ephemeris/`, `ui/LightTimeline.svelte` | Real ephemeris interface via suncalc; skeleton UI |
| F-003 Cloud Layer Breakdown | `core/clouds/`, `ui/CloudBreakdown.svelte` | Types + label logic skeleton |
| F-004 Fog/Inversion Probability | `core/fog/` | Probability function with factor plumbing, placeholder weights |
| F-005 Epic Score | `core/score/`, `ui/ScoreBadge.svelte` | Factor-weight engine skeleton, blocking-condition cap, placeholder weights |
| F-006 Favorite Locations | `data/storage.ts`, `ui/FavoritesList.svelte` | localStorage CRUD skeleton with 50-item limit constant |
| F-007 Condition Alerts | `core/score/` threshold types | Types only |
| F-008 Shot-Type Presets | `core/score/presets.ts` | Preset weight tables incl. unknown-preset fallback to `default` |
| F-009 Aurora/Night Sky | `core/night/`, `data/kp-adapter.ts` | Score stub; adapter with graceful-unavailable path |
| F-010 Azimuth Overlay | `overlays/azimuth-overlay.ts` | Stub |
| F-011 Shareable Forecast Card | — | Out of scaffold (pure v2.0 UI; no interface needed yet) |
| F-012 Epic Score Heatmap | `overlays/score-heatmap.ts` | Stub |

## 6. Build & verification

- `npm run dev` — esbuild watch mode.
- `npm run build` — production bundle to `dist/plugin.js` + `dist/plugin.css`.
- `npm test` — Vitest over `tests/` (score engine, ephemeris, fog).
- `npm run typecheck` — `tsc --noEmit`.
- Scaffold is done when install, build, typecheck, and tests all pass.

## 7. Explicitly out of scope (scaffold stage)

- Real Windy API integration testing (requires the Windy dev environment; the
  PRD's open questions on point-level cloud data remain open).
- Real NOAA KP calls (adapter defines the contract only).
- Any styling beyond a minimal panel layout.
- CI configuration.
