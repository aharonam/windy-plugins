# EpicLight — MVP v1.0 Execution Plan

> Scope decision: **MVP v1.0 only** (F-001–F-006). v1.1/v2.0 get their own plans later.
> Risk strategy: **spike first** — prove Windy plugin API capabilities before feature work.
> Sources: PRD `docs/EpicLight_Windy_Plugin_PRD.md`; scaffold on `main` (merged PR #1);
> Windy API research (2026-08): [official docs](https://docs.windy-plugins.com/getting-started/),
> [windycom/windy-plugin-template](https://github.com/windycom/windy-plugin-template).

## Key research findings (these shape everything below)

1. **Official plugin system (Windy client v42+)** uses `src/pluginConfig.ts` (typed
   `ExternalPluginConfig` from `@windy/interfaces`), NOT the `plugin.json` our scaffold
   has. Windy modules are imported as `@windy/<module>` (e.g. `import { store } from '@windy/store'`).
2. **Official dev loop**: `@windycom/plugin-devtools` compiles and serves at
   `https://localhost:9999/plugin.js`; you load it at `https://www.windy.com/developer-mode`.
3. **Lifecycle**: Svelte `onMount`/`onDestroy` plus an exported `onopen(params)` —
   called with a LatLon when opened from the map context menu, or URL params via
   `routerPath` (e.g. `/epiclight/:lat?/:lon?`). `onopen` can fire multiple times —
   no listeners there. Our scaffold's `types/windy.d.ts` guess is close but must be
   replaced by the real `@windy/interfaces` types.
4. **Point data access exists**: the `plugin-data-loader` module — `load('forecast', { lat, lon, model })`
   returns a Promise of model data for a point. Supported models include `gfs`, `iconEu`,
   `namConus`, etc. Limits: ~3 req/s, data must run on windy.com domain only.
   **Unknown until the spike**: whether the payload includes low/mid/high cloud,
   dewpoint, visibility, precip probability at 1-hour resolution (PRD §8 open question #1).
5. **Gallery publishing**: via the devtools upload flow; new plugins are private by
   default (template changelog 4.2.2). README text + screenshot feed the gallery listing.
6. **Mobile**: plugin support on iOS/Android is landing with a new Windy version
   "till end of 2026" — treat mobile as best-effort, desktop-first.

## Phase 1 — Windy API spike (branch `spike/windy-api`, timeboxed)

Goal: answer every question that can kill or reshape the MVP, with a throwaway
prototype loaded in developer mode. Output is a written spike report, not product code.

- **Task 1.1 — Toolchain alignment.** Migrate the scaffold to the official template
  structure: add `src/pluginConfig.ts` (replacing `plugin.json`), adopt
  `@windycom/plugin-devtools` for compile/serve (keep esbuild only if the devtools
  accept custom bundling — check first), replace hand-written `types/windy.d.ts` with
  `@windy/interfaces`. Verify: plugin loads at windy.com/developer-mode and renders
  the existing skeleton panel in the rhpane. Rationale: gallery compatibility is a hard
  PRD constraint; the supported path also buffers the "Windy changes plugin API" risk.
- **Task 1.2 — Data probe.** Call `plugin-data-loader` `forecast` for a few points/models;
  dump the full payload. Record exactly which of these exist and at what time resolution:
  low/mid/high/total cloud, relative humidity, temperature+dewpoint, visibility,
  precip probability, wind, surface/model elevation.
- **Task 1.3 — Interaction probe.** Verify: opening the plugin with a LatLon
  (context menu + `routerPath` params), reading the map click/picker position,
  reading/setting the forecast timestamp via `store`, and redrawing on timestamp change.
- **Task 1.4 — Network probe.** Test an external `fetch` (e.g. a harmless public API)
  from inside the plugin to answer PRD §8 #2 (needed later for the KP feed; also
  confirms whether any terrain-elevation API is reachable if Windy exposes no elevation).
- **Task 1.5 — Spike report** committed to `docs/superpowers/spikes/2026-08-XX-windy-api.md`:
  answers per question, payload samples, and a go/adjust decision per feature:
  - If cloud layers are missing at point level → fallback: compute layer proxies from
    available fields, or reduce F-003 to total/low + document degradation (per PRD risk table).
  - If no elevation source → F-004 degrades to "Ground fog possible" labeling only
    (AC-F004-02 path becomes the only path).
  - If external fetch is blocked → F-009 KP moves out of v1.1 planning until a proxy exists.

**Gate: no Phase 2+ work starts until the spike report exists and the fallbacks are decided.**

## Phase 2 — Data layer (branch `feat/data-layer`)

Real `src/data/windy-adapter.ts` implementing the existing `PointForecastSample`
contract against the spike findings.

- Map loader payload fields → `PointForecastSample` (5 days, hourly or best available).
- Null-mapping for missing fields (drives "— / Not available from this model" states).
- ~~Model selection: use the model the user has active in Windy~~ **Superseded by spike**
  (see spike report §2): prefer iconEu inside its Europe bbox, else gfs; one gfs fallback.
  The Point Forecast API has no ECMWF, so the UI-selected model can't be honored.
- Rate-limit discipline: cache per (lat,lon rounded to 2dp, model) with 30-min TTL —
  the panel re-queries on every click and scrub; stay well under 3 req/s.
- Tests: fixture payloads from the spike (saved JSON) → adapter unit tests in Vitest.
  No live network in tests.

## Phase 3 — F-001 Photo Forecast Panel (branch `feat/panel`)

- Open on map click (or context-menu open with LatLon, per spike); show 5-day forecast
  with date headers and per-day summaries.
- States: loading skeleton, data-unavailable + retry (AC-F001-02), polar-latitude
  messaging (AC-F001-03, ephemeris nulls already handled in core).
- Performance: render < 1.5s after click — measure with the real loader; cache +
  prefetch on map idle if needed.
- Fix deferred minor: LightTimeline sunrise-guard ('Sunset undefined') while wiring.

## Phase 4 — F-002 Golden/Blue Hour Timeline (branch `feat/timeline`)

- Visual 24h timeline component: golden/blue hour bands, civil/nautical/astro twilight,
  sunrise/sunset, moonrise/moonset, moon illumination (core ephemeris already returns all).
- Local timezone of the clicked point (derive from lon or a tz lookup — decide in task;
  ±2 min accuracy per AC-F002-01 verified against reference ephemeris in tests).
- Scrubbing updates panel hour AND Windy's forecast timestamp (AC-F002-03, via store).
- "No moonrise today" / "No sunset on this date" states (AC-F002-02, AC-F001-03).

## Phase 5 — F-003 Cloud Layer Breakdown (branch `feat/cloud-breakdown`)

- Wire `CloudBreakdown.svelte` to real per-layer data + labels (core/clouds done).
- Default to sunrise hour values with "at sunrise" marker, switchable to sunset
  (AC-F003-03); null-layer "—" + tooltip (AC-F003-02, already in core).

## Phase 6 — F-004 Fog & Inversion Probability (branch `feat/fog`)

- Wire core/fog to real humidity/dewpoint-spread/wind at dawn hours (±3h around sunrise).
- Terrain variance input per spike outcome (elevation source or flat-only degradation).
- Driver explanation line (AC-F004-01), ground-fog vs inversion label (AC-F004-02),
  low-confidence rounding when humidity field is coarse (AC-F004-03).

## Phase 7 — F-005 Epic Score (branch `feat/epic-score`)

- Wire score engine into panel for each sunrise/sunset; color-coded bands
  (0–39 Skip / 40–69 Possible / 70–100 Epic), colorblind-safe palette.
- Precip blocking cap + reason line (AC-F005-02, engine done).
- Tap-for-breakdown popover listing factor contributions (AC-F005-03).
  Resolve the known deferred minor here: under a precip-capped score the factors sum
  to the uncapped total — decide display (show uncapped breakdown + cap note, or rescale).
- Score formula openness: PRD §8 open question — recommendation: publish the formula
  (trust differentiator). Needs user decision before gallery text is written.

## Phase 8 — F-006 Favorite Locations (branch `feat/favorites`)

- Save from panel with name (1–40 chars), list with live mini-scores, reorder, remove.
- Storage hardening folded in (deferred minors from scaffold review): reject duplicate
  ids, wrap setItem in quota-safe try/catch, trim/validate names beyond length-only.
- Limit UX: "Favorites limit reached (50)" (AC-F006-03); persistence (AC-F006-02,
  core store done); Windy-account sync only if logged-in API exists (spike to note; else local-only, which PRD allows).

## Phase 9 — Calibration, polish, acceptance (branch `chore/mvp-polish`)

- Calibrate all `TODO(calibrate)` weights (clouds labels, fog, score subscores, presets)
  against a small set of known good/bad photo mornings; document the reasoning.
- Plain-language pass on every meteorological term (PRD usability NFR); i18n-ready strings.
- Colorblind-safe palette check; performance re-check vs NFR (<1.5s panel, no map blocking).
- Full acceptance sweep: walk AC-F001-01 … AC-F006-03 one by one in developer mode,
  including edge cases (polar day/night, missing moon events, corrupted stored preset,
  50-favorite limit, model-data-unavailable retry).

## Phase 10 — Gallery submission

- Screenshot + gallery README (per template publishing notes; README feeds the listing).
- Publish npm package per Windy's process; plugin starts private — validate install
  flow, then request public listing.
- Answer remaining PRD §8 product questions before submission text is final:
  monetization (donation link or none for MVP), launch geography (recommend global —
  no region-specific code paths exist, but note model coverage in the listing).

## Working agreements

- One feature branch per phase, PR per branch, same subagent-driven workflow with
  per-task reviews as the scaffold (it worked well).
- Core stays pure: all new logic goes into `src/core/` with Vitest coverage; Windy
  touchpoints only in `src/data/` + `src/ui/`. Live Windy testing is manual in
  developer mode; unit tests never hit the network (spike fixtures instead).
- Keep bundle small and loosely coupled (PRD risk mitigation); no new runtime deps
  without explicit approval.

## Out of scope (explicitly)

- v1.1 (F-007 alerts, F-008 preset UI — engine support exists, F-009 night module),
  v2.0 (F-010–F-012), tides, community, AI critique, mobile-specific work beyond
  "doesn't break".
