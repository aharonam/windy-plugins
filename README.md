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
- Sun/moon ephemeris computed client-side.
- Aurora KP data sourced from a public provider such as NOAA SWPC.

---

## Project structure

```
.
├── README.md                          # This file
└── docs/
    └── EpicLight_Windy_Plugin_PRD.md  # Full product requirements document
```

---

## Status

This project is in the **draft / planning** stage. The full PRD lives in [`docs/EpicLight_Windy_Plugin_PRD.md`](docs/EpicLight_Windy_Plugin_PRD.md).
