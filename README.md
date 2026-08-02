# EpicLight

A Windy.com plugin that turns weather data into photographer-friendly answers: **when and where the light will be worth shooting**.

---

## Why EpicLight?

Landscape photographers currently cross-reference wind, cloud layers, humidity, fog, sun altitude, and moon phase across multiple Windy layers and external apps. EpicLight does that work for you. Click any point on the map and get a photographer-oriented forecast with a single **Epic Score** (0–100), golden/blue-hour timeline, cloud-layer breakdown, fog and cloud-inversion probability, and night-sky conditions.

---

## What it does

- **Photo Forecast Panel** — Click any map point to open a 5-day forecast built around sunrise and sunset light quality.
- **Golden / Blue Hour Timeline** — Visual timeline of golden hour, blue hour, twilight phases, and sun/moon rise/set times.
- **Cloud Layer Breakdown** — Low, mid, high, and total cloud cover with plain-language labels.
- **Fog & Cloud Inversion Probability** — Likelihood of fog or a valley cloud-inversion based on humidity, dewpoint spread, wind, and terrain.
- **Epic Score** — One-glance 0–100 shootability score with a color band and short reason line.
- **Favorite Locations** — Save and quickly re-check scouted spots with live mini-scores.
- **Condition Alerts** *(v1.1)* — Get notified when a saved spot is forecast to exceed your score threshold.
- **Shot-Type Presets** *(v1.1)* — Reweight the score for seascape, mountain inversion, forest fog, storm, astro, or cityscape shooting.
- **Aurora & Night Sky Module** *(v1.1)* — Combined KP forecast, cloud cover, moon phase, and darkness window.
- **Sun / Moon Azimuth Overlay** *(v2.0)* — Directional rays on the map for the selected time.
- **Shareable Forecast Card** *(v2.0)* — PNG snapshot or deep link for planning with partners.
- **Epic Score Map Overlay** *(v2.0)* — Heatmap layer showing sunrise/sunset scores across the map.

---

## Who it is for

- **Expedition Pros** — Identify the single best morning or evening in a 5-day window at a remote location.
- **Weekend Chasers** — Get a trustworthy go/no-go signal for this weekend near home.
- **Night & Storm Specialists** — Catch aurora, Milky Way windows, fog, and storm setups with hours of notice.

---

## Product roadmap

| Version | Scope |
|--------|-------|
| **v1.0 (MVP)** | Photo Forecast Panel, Golden/Blue Hour Timeline, Cloud Layer Breakdown, Fog & Inversion Probability, Epic Score, Favorite Locations |
| **v1.1** | Condition Alerts, Shot-Type Presets, Aurora & Night Sky Module |
| **v2.0** | Sun/Moon Azimuth Overlay, Shareable Forecast Card, Epic Score Map Overlay |

Out of scope for this release: tide forecasting, in-app community/photo sharing, AI photo critique, exposure/gear calculators, standalone mobile app.

---

## Technical notes

- Built as an **official Windy plugin** on Windy's public plugin API.
- Client-side JavaScript; stateless apart from local storage for favorites and settings.
- Uses Windy's model data layers where available; falls back to documented point-forecast endpoints if needed.
- Forecast data comes from the **Windy Point Forecast API v2**. To run locally, provision a Point Forecast API key at [api.windy.com](https://api.windy.com) and either `export POINT_FORECAST_API_KEY=...` in your shell or copy `.env.example` to `.env` (gitignored) and paste it there — the key is injected into the bundle at build time (see `rollup.config.js`) and never lives in a tracked file. Restart `npm start` after changing it.
- Sun/moon ephemeris computed client-side.
- Aurora KP data sourced from a public provider such as NOAA SWPC.

---

## Project structure

```
.
├── rollup.config.js            # Official Windy toolchain (rollup + @windycom/plugin-devtools)
├── src/
│   ├── plugin.svelte           # Plugin entry (Windy lifecycle hooks)
│   ├── pluginConfig.ts         # Windy plugin manifest (ExternalPluginConfig)
│   ├── core/                   # Pure, tested domain logic (no Windy/DOM imports)
│   │   ├── ephemeris/          # Sun/moon events, golden/blue hour, azimuths (F-002)
│   │   ├── clouds/             # Cloud layer interpretation + labels (F-003)
│   │   ├── fog/                # Fog/inversion probability (F-004)
│   │   ├── score/              # Epic Score engine + shot-type presets (F-005, F-008)
│   │   └── night/              # Night-sky score stub (F-009, v1.1)
│   ├── data/                   # Adapters: Windy fields, KP feed, favorites storage
│   ├── ui/                     # Svelte panel components (F-001…F-006)
│   └── overlays/               # Map overlay stubs (F-010, F-012, v2.0)
├── tests/                      # Vitest unit tests for src/core + storage
└── docs/                       # PRD, design specs, implementation plans
```

---

## Status

The project is **scaffolded**: official Windy plugin toolchain
(`@windycom/plugin-devtools` + rollup), tested core modules (ephemeris,
clouds, fog, Epic Score), adapter stubs, and UI skeletons are in place. Next up
is the Windy API spike (PRD §8 open questions), then v1.0 feature implementation.

- `npm start` — dev loop: compiles and serves the plugin at
  `https://localhost:9999/plugin.js`; load it at
  [windy.com/developer-mode](https://www.windy.com/developer-mode).
- `npm run build` — production build into `dist/` (`plugin.js`, `plugin.min.js`).
- `npm run typecheck && npm test` — verify the scaffold.
