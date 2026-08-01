# EpicLight — Product Requirements Document (PRD)

> Version: v1.0 | Author: Product Spec Writer | Date: 2026-08-01
> Status: Draft

## 1. Overview

### 1.1 Background & Motivation

Windy.com is already the go-to weather visualization tool for many landscape photographers, but it speaks the language of meteorologists and pilots — wind barbs, isobars, pressure layers — not the language of photographers. Deciding whether tomorrow's sunrise will produce "epic light" requires mentally fusing cloud cover at three altitudes, humidity, dewpoint spread, fog, sun altitude, and moon phase across multiple model layers and timestamps. EpicLight is a Windy plugin that translates raw forecast data into photographer-native answers: *when* and *where* the light will be worth driving for. It adds a per-location photo forecast panel (golden/blue hour timeline, cloud-layer breakdown, fog and cloud-inversion probability, and a composite "Epic Score"), favorite spots, condition alerts, and shot-type presets — turning Windy from a weather map into a shoot-planning tool.

### 1.2 Objectives

- **Business objective**: Become the default photography layer on Windy; reach 10,000 active plugin installs within 6 months of gallery publication and a 4.5+ rating.
- **User objective**: Cut shoot-planning time from ~20 minutes of layer-hopping to under 2 minutes per location, and reduce "wasted trips" (drove out, sky was flat).
- **Success metrics**:
  - North Star: weekly planned shoots (panel opened + a forecast viewed for a future timestamp).
  - Supporting: D30 retention ≥ 30%; alert-to-open rate ≥ 40%; average session ≥ 3 locations checked.

### 1.3 Scope

- **In scope**: Photo forecast panel, golden/blue hour + sun/moon timeline, cloud-layer breakdown, fog/inversion probability, composite Epic Score, favorite locations, condition alerts, shot-type presets, aurora/night-sky module, sun/moon azimuth overlay, shareable forecast cards, Epic Score map overlay.
- **Out of scope** (this release): tide forecasting for seascapes, in-app community/photo sharing, AI photo critique, camera gear/exposure calculators, standalone mobile app (plugin runs inside Windy's own app/site).

## 2. User Personas

**Persona 1 — "The Expedition Pro" (Elena, 38)**: Professional landscape photographer who plans paid shoots and multi-day trips around weather windows.
- Role: Full-time landscape/travel photographer
- Core Goal: Identify the single best morning/evening in a 5-day window at a remote location
- Primary Pain Point: Cross-referencing 4–5 Windy layers and two external apps (sun position, moon) to decide which day to shoot

**Persona 2 — "The Weekend Chaser" (Marcus, 29)**: Hobbyist with a day job who can only shoot Saturday/Sunday and hates wasting his one free morning on flat light.
- Role: Enthusiast hobbyist
- Core Goal: Get a simple, trustworthy "go / no-go" signal for this weekend near home
- Primary Pain Point: Weather forecasts don't tell him whether the sunrise will actually look good — cloud % alone is misleading

**Persona 3 — "The Night & Storm Specialist" (Aiko, 34)**: Astro and storm photographer chasing aurora, Milky Way cores, lightning, and cloud inversions.
- Role: Specialist photographer
- Core Goal: Catch rare, short-lived atmospheric events with hours of notice
- Primary Pain Point: Needs hyper-specific conditions (KP index + clear sky + moon phase; or fog + terrain + dawn) that no single tool combines

## 3. User Stories

### Expedition Pro (Elena)
- **US-01**: As an expedition pro, I want to click any point on the map and see a 5-day photographer-oriented forecast, so that I can pick the best day for my shoot without decoding raw model layers.
- **US-02**: As an expedition pro, I want a visual timeline of golden hour, blue hour, and civil twilight with sun and moon position, so that I can plan exact arrival and setup times.
- **US-03**: As an expedition pro, I want to compare the Epic Score across several candidate locations on the map, so that I can reroute my trip to wherever the light will be best.
- **US-04**: As an expedition pro, I want to save my scouted locations as favorites, so that I can re-check conditions for all of them in seconds before a trip.

### Weekend Chaser (Marcus)
- **US-05**: As a weekend chaser, I want a single 0–100 "Epic Score" for sunrise and sunset at my spot, so that I can decide in one glance whether to set the 5 a.m. alarm.
- **US-06**: As a weekend chaser, I want a plain-language explanation of the score ("High clouds at sunrise + clear horizon = likely fiery sky"), so that I can trust and learn from the forecast.
- **US-07**: As a weekend chaser, I want alerts when a saved spot is predicted to hit a high score in the next 48 hours, so that I never miss a rare great morning.
- **US-08**: As a weekend chaser, I want shot-type presets (seascape, mountain, forest fog), so that the score reflects what *I* shoot rather than a generic average.

### Night & Storm Specialist (Aiko)
- **US-09**: As a night-sky specialist, I want a combined aurora/Milky Way visibility readout (KP forecast, cloud cover, moon phase and illumination, darkness window), so that I know if tonight is worth driving to a dark site.
- **US-10**: As a fog/inversion chaser, I want a cloud-inversion probability that accounts for terrain and dewpoint spread, so that I can be above the fog sea at dawn.
- **US-11**: As a storm photographer, I want to see storm-cell movement and lightning probability over my target landscape, so that I can position myself safely with the storm in frame.
- **US-12**: As a specialist, I want to share a snapshot forecast card with my shooting partners, so that we can coordinate a meetup on the same data.

## 4. Functional Requirements

### 4.1 Feature List

| Feature ID | Feature Name | User Stories | Description | Input / Output / Interaction |
|---|---|---|---|---|
| F-001 | Photo Forecast Panel | US-01, US-06 | Clicking any map point opens a side panel with a photographer-oriented multi-day forecast (light quality, sky, fog, night) | Input: map click / search; Output: forecast card per day; Interaction: slider through forecast hours |
| F-002 | Golden/Blue Hour Timeline | US-02 | Visual 24h timeline showing golden hour, blue hour, twilight phases, sunrise/sunset and moonrise/moonset times with azimuth | Input: location + date; Output: timeline graphic with sun/moon events; Interaction: scrub to update map overlay |
| F-003 | Cloud Layer Breakdown | US-06, US-11 | Stacked view of low/mid/high cloud % plus total and horizon-direction cloudiness at key shooting times | Input: location, forecast hour; Output: per-layer percentages with photographer-friendly labels ("high clouds = color potential") |
| F-004 | Fog & Cloud Inversion Probability | US-10 | 0–100% inversion/fog likelihood derived from humidity, dewpoint spread, wind, and local terrain elevation difference | Input: location, forecast hour; Output: probability + confidence note; Interaction: warning badge on timeline |
| F-005 | Epic Score | US-05, US-06 | Composite 0–100 shootability score for sunrise/sunset fusing cloud layers, horizon clarity, precipitation, visibility, and wind | Input: location, shot-type preset; Output: score + one-line plain-language reason; Interaction: tap score for factor breakdown |
| F-006 | Favorite Locations | US-04 | Save, name, reorder, and quickly re-check a list of scouted spots with current Epic Scores at a glance | Input: save from panel; Output: favorites list with live mini-scores; stored locally (and in Windy account if logged in) |
| F-007 | Condition Alerts | US-07 | Push/in-app notification when a favorite spot is forecast to exceed a user-set Epic Score threshold within 48h | Input: threshold + spot + shot type; Output: alert with score, peak time, deep link to panel |
| F-008 | Shot-Type Presets | US-08 | Presets (seascape, mountain inversion, forest fog, storm, astro, cityscape) that reweight Epic Score factors | Input: preset selection; Output: re-weighted scores and panel emphasis |
| F-009 | Aurora & Night Sky Module | US-09 | Panel section combining KP forecast, cloud cover, moon illumination, darkness window, and a night-shoot score | Input: location, date; Output: night visibility score + best window; Interaction: night mode timeline |
| F-010 | Sun/Moon Azimuth Overlay | US-02, US-11 | Map overlay lines showing sun and moon azimuth/elevation at the selected time from the clicked point | Input: scrub timeline; Output: directional rays on map |
| F-011 | Shareable Forecast Card | US-12 | Export a compact image/link of the forecast (score, timeline, key factors) to send to shooting partners | Input: share button; Output: PNG snapshot or deep link |
| F-012 | Epic Score Map Overlay | US-03 | A toggleable Windy map layer rendering the sunrise/sunset Epic Score as a heatmap for the selected day | Input: layer toggle + day select; Output: colored overlay on the Windy map |

### 4.2 Non-Functional Requirements

| Dimension | Requirement |
|---|---|
| Performance | Panel forecast renders < 1.5s after map click on broadband; map overlay tiles load incrementally without blocking base map interaction |
| Compatibility | Runs within Windy's plugin API on windy.com (desktop browsers Chrome/Firefox/Safari/Edge, latest 2 versions) and inside the Windy iOS/Android apps where plugins are supported |
| Usability | All meteorological terms paired with plain-language photographer explanations; colorblind-safe score palette; EN at launch with i18n-ready strings |
| Availability | Stateless client-side plugin; must degrade gracefully (show "model data unavailable" state) when a data source fails rather than breaking the Windy map |
| Privacy/Security | Favorites and settings stored locally by default; no personal data collection; any telemetry opt-in only, per Windy plugin policy |
| Scalability | Score computation modular so new factors (e.g., pollen, wildfire smoke) can be added without refactoring the panel |

### 4.3 Feature Dependencies

```
F-001 (Panel) ──┬── F-002 (Timeline)
                ├── F-003 (Cloud Breakdown) ──► F-005 (Epic Score)
                ├── F-004 (Fog/Inversion) ────► F-005 (Epic Score)
                └── F-009 (Night Module) ─────► F-005 (Epic Score, night variant)

F-005 (Epic Score) ──┬── F-006 (Favorites: needs scores to display)
                     ├── F-007 (Alerts: needs score thresholds + favorites)
                     ├── F-008 (Presets: reweights score factors)
                     ├── F-011 (Share Card: renders score + timeline)
                     └── F-012 (Map Overlay: renders score field)

F-010 (Azimuth Overlay) depends on F-002 (sun/moon ephemeris)
```

Critical path: **F-001 → F-003/F-004 → F-005 → everything else.**

## 5. Prioritization

### 5.1 MoSCoW Matrix

| Feature ID | Feature Name | Priority | Rationale |
|---|---|---|---|
| F-001 | Photo Forecast Panel | Must | Core container — without it there is no product |
| F-002 | Golden/Blue Hour Timeline | Must | Fundamental photographer question: "when exactly?" |
| F-003 | Cloud Layer Breakdown | Must | The #1 input to light quality; core differentiator vs. generic forecasts |
| F-004 | Fog & Inversion Probability | Must | Signature "epic shot" condition; key reason photographers open Windy |
| F-005 | Epic Score | Must | The headline value proposition — one-glance go/no-go |
| F-006 | Favorite Locations | Must | Without it, repeat usage (the North Star metric) collapses |
| F-007 | Condition Alerts | Should | Drives retention and "never miss a morning"; workaround: manual checks |
| F-008 | Shot-Type Presets | Should | Big trust/accuracy win per genre; workaround: one generic score |
| F-009 | Aurora & Night Sky Module | Should | Serves a passionate niche; requires external KP data source integration |
| F-010 | Sun/Moon Azimuth Overlay | Could | Loved by pros, but PhotoPills/Sun Surveyor already cover it externally |
| F-011 | Shareable Forecast Card | Could | Viral growth lever; not needed for core planning flow |
| F-012 | Epic Score Map Overlay | Could | Great for trip rerouting; expensive to render well; v1 works via panel + favorites |

**Validation**: Must Have = 6/12 = 50% (≤ 60% ✓). Won't Have items documented below ✓. Must dependency chain complete (F-001 → F-003/F-004 → F-005 → F-006) ✓.

**Won't Have (this time)**: tide forecasting for seascapes (deferred — needs ocean data licensing), in-app community/gallery (out of plugin scope and moderation-heavy), AI photo critique, exposure/gear calculators, standalone mobile app.

### 5.2 Release Planning Recommendations

- **MVP (v1.0)**: F-001, F-002, F-003, F-004, F-005, F-006 — "Click anywhere, get the light forecast."
- **v1.1**: F-007, F-008, F-009 — retention (alerts) + genre accuracy (presets) + night sky.
- **v2.0**: Evaluate F-010, F-011, F-012 based on v1 usage data and Windy gallery feedback.

## 6. Acceptance Criteria

### F-001 Photo Forecast Panel (Must)

**AC-F001-01: Open forecast at a clicked point**
Given the EpicLight plugin is active on windy.com
When the user clicks any land or sea point on the map
Then the panel opens within 1.5s showing a 5-day forecast with date headers, per-day sunrise/sunset Epic Scores, and cloud/fog summaries for that exact coordinate

**AC-F001-02: Model data unavailable**
Given the plugin is active and the underlying model data for a region fails to load
When the user clicks a point in that region
Then the panel shows a "Forecast data unavailable for this area — try again shortly" state with a retry button, and the base Windy map remains fully interactive

**AC-F001-03: Boundary — extreme latitudes**
Given the user clicks a location above the Arctic Circle during polar day/night
When the panel opens
Then sun events display "No sunset on this date" (or equivalent) instead of a time, and the Epic Score section shows "N/A — no golden hour" without an error

### F-002 Golden/Blue Hour Timeline (Must)

**AC-F002-01: Correct event rendering**
Given the forecast panel is open for a location and date
When the user views the timeline
Then it displays golden hour, blue hour, civil/nautical/astronomical twilight boundaries, sunrise/sunset, and moonrise/moonset times in local timezone, each within ±2 minutes of a reference ephemeris

**AC-F002-02: Moon events missing**
Given a date on which the moon does not rise or set at the selected location
When the timeline renders
Then the missing event is labeled "No moonrise today" rather than showing a blank or placeholder time

**AC-F002-03: Scrubbing updates context**
Given the timeline is displayed
When the user scrubs to a specific hour
Then the panel's cloud/fog data updates to that hour and the map's forecast timestamp stays in sync

### F-003 Cloud Layer Breakdown (Must)

**AC-F003-01: Layer percentages shown**
Given the panel is open at a valid forecast hour
When the user expands the cloud section
Then low, mid, high, and total cloud cover each show an integer percentage (0–100) plus a plain-language label (e.g., "High clouds 70% — good color potential at sunrise")

**AC-F003-02: Missing layer data**
Given one cloud layer is unavailable in the model output
When the cloud section renders
Then the affected layer shows "—" with a tooltip "Not available from this model", while other layers display normally

**AC-F003-03: Key-time highlight**
Given the user is viewing a day with a computed sunrise
When the cloud section renders
Then the values shown default to the sunrise hour and are visually marked as "at sunrise", switching to sunset values when the user selects sunset

### F-004 Fog & Cloud Inversion Probability (Must)

**AC-F004-01: Probability displayed**
Given the panel is open for a location with elevation data
When the dawn hours (±3h around sunrise) are in the forecast range
Then a fog/inversion probability (0–100%) is shown for each dawn, with a one-line driver explanation (e.g., "calm wind + dewpoint spread < 1°C")

**AC-F004-02: Flat-terrain handling**
Given the location's surrounding terrain elevation variance is below the inversion threshold
When fog probability is computed
Then the label reads "Ground fog possible" instead of "Cloud inversion", avoiding a false inversion claim

**AC-F004-03: Confidence boundary**
Given model humidity resolution is coarse for the region
When probability is displayed
Then a low-confidence indicator appears and the number is rounded to the nearest 10%

### F-005 Epic Score (Must)

**AC-F005-01: Score computation and display**
Given cloud, visibility, precipitation, and wind data are available for a sunrise or sunset
When the panel renders that event
Then a 0–100 Epic Score appears with a color-coded band (0–39 "Skip", 40–69 "Possible", 70–100 "Epic") and a one-line reason citing the top two contributing factors

**AC-F005-02: Score respects blocking conditions**
Given precipitation probability at the event hour exceeds 60%
When the score is computed
Then it is capped at 39 ("Skip") regardless of cloud aesthetics, and the reason line names precipitation as the blocker

**AC-F005-03: Factor breakdown**
Given a score is displayed
When the user taps it
Then a breakdown lists each factor's contribution (cloud layers, horizon clarity, visibility, wind, precipitation) as percentages summing to the total

### F-006 Favorite Locations (Must)

**AC-F006-01: Save and list a favorite**
Given the panel is open for a location
When the user taps "Save to favorites" and enters a name (1–40 characters)
Then the location appears in the favorites list with its name, coordinates, and current sunrise Epic Score

**AC-F006-02: Persistence across sessions**
Given the user has saved at least one favorite
When the user closes and reopens Windy with the plugin on the same browser
Then all favorites and their names are restored without re-login

**AC-F006-03: List limit boundary**
Given the user has saved 50 favorites (the maximum)
When the user attempts to save a 51st
Then a message "Favorites limit reached (50) — remove one to add more" appears and the save is blocked

### F-007 Condition Alerts (Should)

**AC-F007-01: Alert fires on threshold**
Given the user set an alert on a favorite with threshold 75 and shot type "default"
When the 48h forecast for that spot reaches an Epic Score ≥ 75 at any sunrise/sunset
Then the user receives one notification naming the spot, score, event (sunrise/sunset), and date, with a deep link opening the panel at that location and hour

**AC-F007-02: No duplicate spam**
Given an alert was already sent for a specific spot/event/date
When the forecast updates again within the same 48h window
Then no second notification is sent for that same event unless the score changes by ≥ 15 points

### F-008 Shot-Type Presets (Should)

**AC-F008-01: Preset reweights score**
Given the panel shows an Epic Score for a location
When the user switches the preset from "default" to "mountain inversion"
Then the score recomputes immediately with inversion probability weighted higher, and the reason line updates accordingly

**AC-F008-02: Unknown preset fallback**
Given a stored preset value is corrupted or unrecognized
When the panel loads
Then it falls back to "default" without an error and logs no user-facing warning

### F-009 Aurora & Night Sky Module (Should)

**AC-F009-01: Night visibility score**
Given KP forecast, cloud cover, and moon data are available
When the user opens the Night section for a location
Then a 0–100 night-shoot score and the best continuous darkness window (start–end local time) are displayed

**AC-F009-02: KP data unavailable**
Given the external KP forecast source is unreachable
When the Night section renders
Then the aurora component shows "Aurora forecast unavailable" and the score displays with a reduced-confidence badge rather than failing entirely

### F-010 Sun/Moon Azimuth Overlay (Could)

**AC-F010-01: Rays render from clicked point**
Given a location is selected and a time is set on the timeline
When the user enables the azimuth overlay
Then sun and moon direction rays are drawn from that point on the map within ±1° of a reference ephemeris

### F-011 Shareable Forecast Card (Could)

**AC-F011-01: Export card**
Given the panel is open with a computed score
When the user taps Share
Then a PNG card (score, spot name, date, timeline, top factors) is downloaded, or a deep link is copied that reopens the same view

### F-012 Epic Score Map Overlay (Could)

**AC-F012-01: Heatmap toggle**
Given the user selects a future day
When the Epic Score layer is toggled on
Then the map renders a sunrise or sunset score heatmap (user-selectable) without blocking pan/zoom, and toggling off restores the previous layer state

## 7. Assumptions & Constraints

### 7.1 Assumptions

- Target users are both professionals and hobbyists; the spec serves both, with hobbyist simplicity (Epic Score) as the default UX and pro depth (factor breakdowns) one tap away.
- Launch scope covers all listed shooting conditions: golden-hour light, fog/inversions, dramatic weather (via cloud/storm factors), and night sky; no single genre is prioritized over others.
- Distribution is as an **official plugin in the Windy plugin gallery**, built on Windy's public plugin API (client-side JavaScript, access to Windy's model data layers).
- Windy's plugin API provides programmatic access to the model fields needed (cloud layers, humidity, dewpoint, visibility, precipitation, wind); any gaps will use documented point-forecast endpoints.
- Aurora KP data requires an external public source (e.g., NOAA SWPC) and its usage terms permit in-plugin display.
- Sun/moon ephemeris is computed client-side (no server needed); the plugin is fully stateless apart from local preference storage.
- Alerts in v1.1 are delivered while Windy is open (in-app) or via browser push; there is no dedicated backend.

### 7.2 Constraints

- **Technical**: Must conform to Windy plugin API sandbox rules (single JS bundle, no arbitrary external iframes); map overlay rendering must use Windy's layer hooks; mobile plugin support is limited by Windy's own app capabilities.
- **Business**: Windy gallery review/approval timeline is outside our control; plugin must comply with Windy's branding and data-attribution requirements.
- **Timeline**: None fixed; release plan (MVP → v1.1 → v2.0) assumes a small team (1–2 developers) iterating per gallery feedback.

### 7.3 Risks

| Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|
| Windy plugin API doesn't expose a needed field (e.g., cloud layer split at point level) | High | Medium | Spike a proof-of-concept before MVP build; fall back to documented forecast endpoints or degrade the feature |
| Epic Score perceived as inaccurate, damaging trust | High | Medium | Ship factor breakdown + reason lines from day one; calibrate weights against photographer feedback; allow preset reweighting |
| External KP/aurora source rate-limits or shuts down | Medium | Low | Cache, degrade gracefully (AC-F009-02), abstract the data source behind an adapter |
| Score heatmap overlay performs poorly on low-end devices | Medium | Medium | Kept as Could Have / v2.0; tile-based progressive rendering if built |
| Windy changes plugin API or gallery policy | High | Low | Track Windy developer changelog; keep bundle small and loosely coupled for fast migration |
| Competing tools (PhotoPills, Alpenglow, SunsetWx) copy the concept into Windy first | Medium | Medium | Differentiate on inversion probability + alerts; move fast on MVP |

## 8. Open Questions

- [ ] Does the current Windy plugin API expose low/mid/high cloud at arbitrary clicked points, or only as full-map layers? (Determines F-003 architecture — needs a technical spike.)
- [ ] Does Windy permit external network calls from plugins (needed for the aurora KP feed)?
- [ ] Are push notifications feasible from a plugin, or must alerts be in-app only in v1.1?
- [ ] Is monetization desired (donation link / Pro tier with alerts), or is this a portfolio/community project?
- [ ] Should the Epic Score formula be published openly (trust/transparency) or kept proprietary?
- [ ] Minimum launch geography — global from day one, or validated first in a few well-modeled regions (Alps, US West, UK)?

## Appendix

### Glossary
- **Golden hour**: Period shortly after sunrise / before sunset with warm, low-angle light.
- **Blue hour**: Twilight period when the sun is just below the horizon, yielding deep blue ambient light.
- **Cloud inversion**: Condition where a fog/low-cloud layer sits in valleys with clear air above — "sea of clouds" shots.
- **Dewpoint spread**: Difference between air temperature and dewpoint; small spreads indicate high fog likelihood.
- **KP index**: 0–9 geomagnetic activity scale; higher values mean aurora visible at lower latitudes.
- **Epic Score**: EpicLight's composite 0–100 shootability metric defined in F-005.

### References
- Windy Plugin API documentation (developers.windy.com)
- NOAA Space Weather Prediction Center (KP forecast)
- Comparator apps: PhotoPills, Sun Surveyor, Alpenglow, SunsetWx, Clear Outside
