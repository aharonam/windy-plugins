# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

EpicLight runs as an official Windy plugin on windy.com (desktop browsers first). Mobile arrives only via Windy's own iOS/Android apps, where plugin support is expected by end of 2026 — treated as best-effort, not a separate native platform.

## Users

Three confirmed personas (PRD §2), with hobbyist simplicity as the default UX priority — confirmed in interview:

- **Weekend Chaser (primary emphasis)** — hobbyist with limited shoot days who needs a trustworthy, one-glance go/no-go signal. The Epic Score is designed for this user first.
- **Expedition Pro** — professional planning paid multi-day shoots; needs to compare candidate days and locations. Depth (factor breakdowns, comparisons) is one tap away, not the default view.
- **Night & Storm Specialist** — astro/storm photographer chasing rare, short-lived events (aurora, Milky Way, inversions). Served mainly by v1.1+ features.

## Product Purpose

EpicLight translates raw forecast data into photographer-native answers: *when* and *where* the light will be worth driving for. It replaces ~20 minutes of cross-referencing Windy layers and external apps (sun position, moon) with under 2 minutes per location, and reduces "wasted trips" (drove out, sky was flat).

Success means: 10,000 active installs within 6 months of gallery publication at a 4.5+ rating. North Star metric: weekly planned shoots (panel opened + forecast viewed for a future timestamp). Supporting: D30 retention ≥ 30%, alert-to-open rate ≥ 40%, ≥ 3 locations checked per session.

## Positioning

Windy speaks the language of meteorologists and pilots; photographer tools (PhotoPills, Sun Surveyor, Alpenglow, SunsetWx) live outside the weather map. EpicLight is the photography layer *inside* Windy: a composite Epic Score and plain-language light forecast computed from multi-altitude cloud layers, fog/inversion drivers, and ephemeris, at any clicked point on the map. No neighboring product truthfully combines live model data, inversion probability, and a shootability score in one glance at map scale.

## Operating Context

- Usage happens inside windy.com: user clicks a map point, a side panel (rhpane) opens with a 5-day photographer-oriented forecast.
- Planning sessions happen before shoots — often the evening before, checking several favorite spots; alerts (v1.1) catch rare windows within 48h.
- Distribution is the official Windy plugin gallery; the gallery listing (README text + screenshot) is the product's storefront.
- Development follows the official toolchain: rollup + `@windycom/plugin-devtools`, dev loop at `https://localhost:9999/plugin.js` loaded via windy.com/developer-mode.

## Capabilities and Constraints

**MVP v1.0 (in scope now):** F-001 Photo Forecast Panel, F-002 Golden/Blue Hour Timeline, F-003 Cloud Layer Breakdown, F-004 Fog & Inversion Probability, F-005 Epic Score, F-006 Favorite Locations.

**Confirmed later versions:** v1.1 — alerts, shot-type presets, aurora/night module. v2.0 — azimuth overlay, shareable cards, score heatmap. Out of scope: tides, community, AI critique, gear calculators, standalone app.

**Technical facts established by the Windy API spike (2026-08-02):**

- Forecast data comes from the Windy Point Forecast API v2 (direct fetch, provisioned API key injected at build time). There is no plugin-data-loader; overlay interpolation was rejected as the panel data path.
- Native resolution is 3-hour timesteps; golden-hour scores use the nearest timestep (±1.5h worst case — documented limitation).
- Per-model parameter sets differ: `visibility`/`cbase` exist only on iconD2/iconEu, not gfs. Missing data must render as "Not available from this model", never fabricated.
- No total-cloud field (derived via overlap approximation), no precip probability (accumulation + ptype instead; the AC-F005-02 blocking rule was re-derived on that basis), no ECMWF on the free API.
- No terrain-elevation source in v1.0: F-004 ships the "Ground fog possible" labeling path only (AC-F004-02); inversion labeling waits for an elevation source.
- Testing API keys return shuffled data — calibration against real payloads requires a production key (open item before score-weight calibration).
- Sun/moon ephemeris is computed client-side; ephemeris times must stay within ±2 minutes of a reference ephemeris (AC-F002-01).
- Rate discipline: cache per (lat/lon rounded to 2dp, model); the API rounds coordinates server-side.
- External fetch works and NOAA SWPC KP feed is reachable — unblocks the v1.1 aurora module.

**Standing constraints (PRD §4.2/§7.2):** single JS bundle in Windy's sandbox; panel renders < 1.5s after map click; graceful "model data unavailable" states that never break the base map; favorites/settings in local storage only, no personal data collection, telemetry opt-in only; score computation modular so new factors can be added without refactoring; EN at launch with i18n-ready strings; 50-favorite limit.

**Confirmed product decisions (interview, 2026-08-02):**

- Distribution: free community plugin now; a Pro tier (e.g. alerts) remains possible later but is not committed.
- Epic Score: per-factor breakdown visible in-app; the exact formula and weights stay unpublished.

**Open decisions (recorded, not invented):**

- Minimum launch geography — global from day one vs. validated regions first (PRD §8 #6) — undecided.
- Score-weight calibration awaits a production API key.
- Whether linear interpolation between 3-hour timesteps is worth it — to be evaluated in calibration.

## Brand Commitments

- Name: **EpicLight**; package `windy-plugin-epiclight`; plugin id used in Windy hooks: `windy-plugin-epiclight`.
- Headline concept and term of art: **Epic Score** (0–100), with the fixed band names "Skip" (0–39), "Possible" (40–69), "Epic" (70–100) — these bands are acceptance-criteria contractual (AC-F005-01).
- Voice commitment: every meteorological term is paired with a plain-language photographer explanation (e.g. "High clouds 70% — good color potential at sunrise"); reason lines name the real drivers ("calm wind + dewpoint spread < 1°C").
- Attribution/branding must comply with Windy gallery policy.

## Evidence on Hand

- PRD: `docs/EpicLight_Windy_Plugin_PRD.md` (v1.0 draft, 2026-08-01) — personas, user stories, functional requirements, acceptance criteria.
- Execution plan: `docs/superpowers/plans/2026-08-01-epiclight-mvp-execution.md`; scaffold spec/plan alongside it.
- Windy API spike report: `docs/superpowers/spikes/2026-08-02-windy-api.md` — the authoritative record of what the platform can and cannot provide.
- Tested core modules: ephemeris, clouds, fog, Epic Score (`src/core/`, vitest suite in `tests/`); adapter + UI in flight on `feat/panel`.
- No user testimonials, ratings, benchmarks, or photography assets exist yet — future surfaces must not fabricate any.

## Product Principles

1. **One glance first, one tap to depth.** The Epic Score and its reason line answer go/no-go instantly; full factor breakdowns exist for trust but never block the simple read.
2. **Photographer language, never meteorologist language.** Every number carries a plain-language explanation tied to a shooting decision.
3. **Never fabricate conditions.** Missing model data renders as explicitly unavailable (with reduced-confidence treatment where scored), and degraded states keep the base Windy map fully interactive.
4. **Trust is the product.** Scores name their real drivers; blocking conditions (e.g. precipitation) visibly cap the score; calibration happens against real data before launch claims.
5. **Stateless and private by default.** Everything personal stays in local storage; nothing leaves the client except the forecast API calls the user implicitly requests.

## Accessibility & Inclusion

- Colorblind-safe score palette is a hard requirement (PRD §4.2) — score bands must not rely on hue alone.
- EN at launch; all strings i18n-ready.
