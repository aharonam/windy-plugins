# EpicLight Project Scaffold Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete, verified project skeleton for the EpicLight Windy plugin per `docs/superpowers/specs/2026-08-01-epiclight-scaffold-design.md`.

**Architecture:** Pure TypeScript domain logic in `src/core/` (no Windy/DOM/network imports, Vitest-tested), thin adapters in `src/data/`, Svelte skeleton components in `src/ui/`, v2.0 stubs in `src/overlays/`. Dependency direction: `ui/overlays → data → core`.

**Tech Stack:** Svelte 4 + TypeScript (strict) + esbuild (+ esbuild-svelte, svelte-preprocess), Vitest, suncalc.

## Global Constraints

- Dependency policy: only svelte@^4, esbuild, esbuild-svelte, svelte-preprocess@^5, typescript, vitest, @tsconfig/svelte, suncalc, @types/suncalc. No new deps without user approval.
- TypeScript strict mode; `npm run typecheck` must pass at every task boundary.
- `src/core/` must not import from `src/data/`, `src/ui/`, `src/overlays/`, the DOM, or the network.
- Placeholder weights/thresholds in core modules are intentional scaffold values; mark each with a `// TODO(calibrate)` comment.
- Work happens on the existing `scaffolding` git branch. Conventional commit messages.
- Verification gate for the whole plan: `npm install`, `npm run build`, `npm run typecheck`, and `npm test` all pass.

---

### Task 1: Toolchain bootstrap

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `esbuild.config.mjs`
- Create: `plugin.json`
- Create: `.gitignore`
- Create: `src/plugin.svelte` (temporary hello-world entry, replaced in Task 10)

**Interfaces:**
- Consumes: nothing.
- Produces: build scripts `npm run dev`, `npm run build`, `npm run typecheck`, `npm test`; entry point `src/plugin.svelte` that esbuild bundles to `dist/plugin.js`.

- [ ] **Step 1: Write `package.json`**

```json
{
  "name": "windy-plugin-epiclight",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "description": "EpicLight — a Windy plugin that turns weather data into photographer-friendly answers.",
  "scripts": {
    "dev": "node esbuild.config.mjs --watch",
    "build": "node esbuild.config.mjs",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  }
}
```

- [ ] **Step 2: Write `tsconfig.json`**

```json
{
  "extends": "@tsconfig/svelte/tsconfig.json",
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true
  },
  "include": ["src/**/*", "types/**/*", "tests/**/*"]
}
```

- [ ] **Step 3: Write `esbuild.config.mjs`**

```js
import esbuild from 'esbuild';
import sveltePlugin from 'esbuild-svelte';
import sveltePreprocess from 'svelte-preprocess';

const watch = process.argv.includes('--watch');

const options = {
  entryPoints: ['src/plugin.svelte'],
  bundle: true,
  format: 'iife',
  outfile: 'dist/plugin.js',
  plugins: [sveltePlugin({ preprocess: sveltePreprocess() })],
  logLevel: 'info',
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('Watching for changes...');
} else {
  await esbuild.build(options);
}
```

- [ ] **Step 4: Write `plugin.json` (Windy plugin manifest)**

```json
{
  "name": "windy-plugin-epiclight",
  "version": "0.1.0",
  "title": "EpicLight",
  "description": "Photographer-oriented light forecast: Epic Score, golden/blue hour timeline, cloud layers, fog and inversion probability.",
  "author": "EpicLight",
  "repository": "",
  "desktopUI": "rhpane",
  "mobileUI": "fullscreen",
  "routerPath": "/epiclight"
}
```

- [ ] **Step 5: Write `.gitignore`**

```
node_modules/
dist/
```

- [ ] **Step 6: Write temporary `src/plugin.svelte`**

```svelte
<script lang="ts">
  const name: string = 'EpicLight';
</script>

<div>{name} scaffold OK</div>
```

- [ ] **Step 7: Install dependencies**

Run:
```bash
npm install -D svelte@^4 esbuild esbuild-svelte svelte-preprocess@^5 typescript vitest @tsconfig/svelte
npm install suncalc
npm install -D @types/suncalc
```
Expected: completes without ERESOLVE errors.

- [ ] **Step 8: Verify build and typecheck**

Run: `npm run build && npm run typecheck`
Expected: `dist/plugin.js` created; typecheck exits 0.

- [ ] **Step 9: Commit**

```bash
git add package.json package-lock.json tsconfig.json esbuild.config.mjs plugin.json .gitignore src/plugin.svelte
git commit -m "chore: bootstrap Svelte+TS+esbuild toolchain"
```

---

### Task 2: Windy ambient types

**Files:**
- Create: `types/windy.d.ts`

**Interfaces:**
- Consumes: Task 1 toolchain.
- Produces: `WindyPluginHooks` interface and ambient `W` declaration usable from `src/plugin.svelte` in Task 10.

- [ ] **Step 1: Write `types/windy.d.ts`**

```ts
// Minimal ambient types for the Windy plugin runtime.
// Best-effort scaffold: expand once the API spike (PRD §8 open questions)
// confirms which hooks and model fields are actually exposed.

/** Lifecycle hooks the Windy plugin loader calls on the plugin module. */
interface WindyPluginHooks {
  /** Called when the user opens the plugin pane. */
  onopen?(latlon: { lat: number; lon: number }): void;
  /** Called when the plugin pane is closed. */
  onclose?(): void;
}

/** Windy runtime namespace injected by windy.com. */
declare const W: {
  plugins?: Record<string, unknown>;
};
```

- [ ] **Step 2: Verify typecheck**

Run: `npm run typecheck`
Expected: exit 0.

- [ ] **Step 3: Commit**

```bash
git add types/windy.d.ts
git commit -m "chore: add ambient Windy plugin API types"
```

---

### Task 3: core/ephemeris (F-002)

**Files:**
- Create: `src/core/ephemeris/index.ts`
- Test: `tests/ephemeris.test.ts`

**Interfaces:**
- Consumes: `suncalc` (installed in Task 1).
- Produces: `LightEvents`, `MoonEvents`, `Azimuths`, `TimeRange`, `getLightEvents(lat, lon, date)`, `getMoonEvents(lat, lon, date)`, `getAzimuths(lat, lon, time)`. Missing events are `null` (drives AC-F001-03 "No sunset on this date" and AC-F002-02 "No moonrise today"). Used by `ui/LightTimeline.svelte` (Task 10) and `overlays/azimuth-overlay.ts` (Task 11).

- [ ] **Step 1: Write the failing test `tests/ephemeris.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { getLightEvents, getMoonEvents, getAzimuths } from '../src/core/ephemeris';

// Tel Aviv: 32.0853 N, 34.7818 E
describe('getLightEvents', () => {
  it('returns sunrise/sunset and golden hour for a normal day', () => {
    const events = getLightEvents(32.0853, 34.7818, new Date('2026-06-01T12:00:00Z'));
    expect(events.sunrise).toBeInstanceOf(Date);
    expect(events.sunset).toBeInstanceOf(Date);
    expect(events.goldenHourMorning?.start.getTime()).toBe(events.sunrise!.getTime());
    expect(events.goldenHourEvening?.end.getTime()).toBe(events.sunset!.getTime());
    expect(events.blueHourMorning?.end.getTime()).toBe(events.sunrise!.getTime());
  });

  it('returns null sun events during polar day (Longyearbyen, June)', () => {
    const events = getLightEvents(78.2232, 15.6267, new Date('2026-06-21T12:00:00Z'));
    expect(events.sunrise).toBeNull();
    expect(events.sunset).toBeNull();
    expect(events.goldenHourMorning).toBeNull();
  });
});

describe('getMoonEvents', () => {
  it('returns illumination between 0 and 1', () => {
    const moon = getMoonEvents(32.0853, 34.7818, new Date('2026-06-01T12:00:00Z'));
    expect(moon.illumination).toBeGreaterThanOrEqual(0);
    expect(moon.illumination).toBeLessThanOrEqual(1);
  });
});

describe('getAzimuths', () => {
  it('returns finite sun and moon azimuths', () => {
    const az = getAzimuths(32.0853, 34.7818, new Date('2026-06-01T16:00:00Z'));
    expect(Number.isFinite(az.sun)).toBe(true);
    expect(Number.isFinite(az.moon)).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/ephemeris.test.ts`
Expected: FAIL — module `../src/core/ephemeris` not found.

- [ ] **Step 3: Write `src/core/ephemeris/index.ts`**

```ts
import SunCalc from 'suncalc';

export interface TimeRange {
  start: Date;
  end: Date;
}

export interface LightEvents {
  sunrise: Date | null;
  sunset: Date | null;
  /** Civil twilight start (morning) / end (evening). */
  dawn: Date | null;
  dusk: Date | null;
  goldenHourMorning: TimeRange | null;
  goldenHourEvening: TimeRange | null;
  blueHourMorning: TimeRange | null;
  blueHourEvening: TimeRange | null;
}

export interface MoonEvents {
  moonrise: Date | null;
  moonset: Date | null;
  /** Illuminated fraction, 0–1. */
  illumination: number;
}

/** Azimuths in radians, suncalc convention (south = 0, westward positive). */
export interface Azimuths {
  sun: number;
  moon: number;
}

/** suncalc returns Invalid Dates for events that do not occur (polar day/night). */
function valid(d: Date | undefined): Date | null {
  return d && !Number.isNaN(d.getTime()) ? d : null;
}

function range(a: Date | null, b: Date | null): TimeRange | null {
  return a && b ? { start: a, end: b } : null;
}

export function getLightEvents(lat: number, lon: number, date: Date): LightEvents {
  const t = SunCalc.getTimes(date, lat, lon);
  const sunrise = valid(t.sunrise);
  const sunset = valid(t.sunset);
  const dawn = valid(t.dawn);
  const dusk = valid(t.dusk);
  // TODO(calibrate): golden/blue hour boundaries use suncalc defaults (-6°);
  // verify against photographer conventions (blue hour ≈ -4° to -8°).
  return {
    sunrise,
    sunset,
    dawn,
    dusk,
    goldenHourMorning: range(sunrise, valid(t.goldenHourEnd)),
    goldenHourEvening: range(valid(t.goldenHour), sunset),
    blueHourMorning: range(dawn, sunrise),
    blueHourEvening: range(sunset, dusk),
  };
}

export function getMoonEvents(lat: number, lon: number, date: Date): MoonEvents {
  const times = SunCalc.getMoonTimes(date, lat, lon);
  const illumination = SunCalc.getMoonIllumination(date);
  return {
    moonrise: valid(times.rise),
    moonset: valid(times.set),
    illumination: illumination.fraction,
  };
}

export function getAzimuths(lat: number, lon: number, time: Date): Azimuths {
  return {
    sun: SunCalc.getPosition(time, lat, lon).azimuth,
    moon: SunCalc.getMoonPosition(time, lat, lon).azimuth,
  };
}
```

- [ ] **Step 4: Run tests and typecheck**

Run: `npx vitest run tests/ephemeris.test.ts && npm run typecheck`
Expected: 4 tests PASS; typecheck exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/core/ephemeris/index.ts tests/ephemeris.test.ts
git commit -m "feat(core): add sun/moon ephemeris module (F-002)"
```

---

### Task 4: core/clouds (F-003)

**Files:**
- Create: `src/core/clouds/index.ts`
- Test: `tests/clouds.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `CloudLayers` (consumed by `core/score` Task 6, `data/windy-adapter.ts` Task 9, `ui/CloudBreakdown.svelte` Task 10), `LayerDescription`, `describeLayers(layers)`.

- [ ] **Step 1: Write the failing test `tests/clouds.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { describeLayers } from '../src/core/clouds';

describe('describeLayers', () => {
  it('returns low/mid/high/total entries with percentages', () => {
    const desc = describeLayers({ low: 10, mid: 20, high: 70, total: 45 });
    expect(desc.map(d => d.layer)).toEqual(['low', 'mid', 'high', 'total']);
    expect(desc.find(d => d.layer === 'high')?.percent).toBe(70);
    expect(desc.find(d => d.layer === 'high')?.label).toMatch(/color potential/i);
  });

  it('marks unavailable layers per AC-F003-02', () => {
    const desc = describeLayers({ low: null, mid: 20, high: 70, total: 45 });
    const low = desc.find(d => d.layer === 'low')!;
    expect(low.percent).toBeNull();
    expect(low.label).toBe('Not available from this model');
    expect(desc.find(d => d.layer === 'mid')?.percent).toBe(20);
  });

  it('flags solid overcast as light-blocking', () => {
    const desc = describeLayers({ low: 90, mid: 80, high: 95, total: 100 });
    expect(desc.find(d => d.layer === 'total')?.label).toMatch(/overcast/i);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/clouds.test.ts`
Expected: FAIL — module `../src/core/clouds` not found.

- [ ] **Step 3: Write `src/core/clouds/index.ts`**

```ts
export interface CloudLayers {
  /** Cover percentage 0–100, or null when the model does not provide the layer. */
  low: number | null;
  mid: number | null;
  high: number | null;
  total: number | null;
}

export type CloudLayerName = 'low' | 'mid' | 'high' | 'total';

export interface LayerDescription {
  layer: CloudLayerName;
  percent: number | null;
  label: string;
}

const UNAVAILABLE = 'Not available from this model';

// TODO(calibrate): label thresholds are scaffold values; refine with
// photographer feedback per PRD risk "score perceived as inaccurate".
function highLabel(p: number): string {
  if (p < 20) return 'Little color potential';
  if (p <= 60) return 'Some color potential at sunrise/sunset';
  if (p <= 85) return 'Good color potential';
  return 'Overcast aloft — may block light';
}

function midLabel(p: number): string {
  if (p < 20) return 'Clear mid-level sky';
  if (p <= 60) return 'Scattered mid-level clouds';
  return 'Mid-level deck may dull the light';
}

function lowLabel(p: number): string {
  if (p < 20) return 'Clear low sky';
  if (p <= 50) return 'Scattered low clouds';
  return 'Low clouds may block horizon light';
}

function totalLabel(p: number): string {
  if (p < 20) return 'Mostly clear';
  if (p < 50) return 'Partly cloudy';
  if (p < 85) return 'Mostly cloudy';
  return 'Overcast';
}

const LABELS: Record<CloudLayerName, (p: number) => string> = {
  low: lowLabel,
  mid: midLabel,
  high: highLabel,
  total: totalLabel,
};

export function describeLayers(layers: CloudLayers): LayerDescription[] {
  return (['low', 'mid', 'high', 'total'] as const).map(layer => {
    const percent = layers[layer];
    return {
      layer,
      percent,
      label: percent === null ? UNAVAILABLE : LABELS[layer](percent),
    };
  });
}
```

- [ ] **Step 4: Run tests and typecheck**

Run: `npx vitest run tests/clouds.test.ts && npm run typecheck`
Expected: 3 tests PASS; typecheck exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/core/clouds/index.ts tests/clouds.test.ts
git commit -m "feat(core): add cloud layer interpretation module (F-003)"
```

---

### Task 5: core/fog (F-004)

**Files:**
- Create: `src/core/fog/index.ts`
- Test: `tests/fog.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `FogInputs`, `FogEstimate`, `FogKind`, `INVERSION_TERRAIN_THRESHOLD_M`, `fogProbability(inputs)`. Consumed by `core/score` (via `ScoreInputs.fogProbability`, Task 6) and the panel.

- [ ] **Step 1: Write the failing test `tests/fog.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { fogProbability } from '../src/core/fog';

const base = { humidity: 95, dewpointSpread: 0.5, windSpeed: 1, terrainVariance: 300 };

describe('fogProbability', () => {
  it('returns high probability for calm air with tiny dewpoint spread', () => {
    const est = fogProbability(base);
    expect(est.probability).toBeGreaterThanOrEqual(60);
    expect(est.kind).toBe('inversion');
    expect(est.reason.length).toBeGreaterThan(0);
  });

  it('reduces probability in strong wind', () => {
    const calm = fogProbability(base);
    const windy = fogProbability({ ...base, windSpeed: 10 });
    expect(windy.probability).toBeLessThan(calm.probability);
  });

  it('labels flat terrain as ground fog, not inversion (AC-F004-02)', () => {
    const est = fogProbability({ ...base, terrainVariance: 20 });
    expect(est.kind).toBe('ground-fog');
  });

  it('rounds to nearest 10% and marks low confidence on coarse humidity (AC-F004-03)', () => {
    const est = fogProbability({ ...base, dewpointSpread: 1.7, humidityResolutionCoarse: true });
    expect(est.confidence).toBe('low');
    expect(est.probability % 10).toBe(0);
  });

  it('returns low probability for dry, well-mixed air', () => {
    const est = fogProbability({ ...base, humidity: 40, dewpointSpread: 12 });
    expect(est.probability).toBeLessThanOrEqual(20);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/fog.test.ts`
Expected: FAIL — module `../src/core/fog` not found.

- [ ] **Step 3: Write `src/core/fog/index.ts`**

```ts
export interface FogInputs {
  /** Relative humidity 0–100 %. */
  humidity: number;
  /** Temperature minus dewpoint, °C. */
  dewpointSpread: number;
  /** Wind speed, m/s. */
  windSpeed: number;
  /** Elevation variance around the point, meters. */
  terrainVariance: number;
  /** True when the model's humidity field is too coarse to trust (AC-F004-03). */
  humidityResolutionCoarse?: boolean;
}

export type FogKind = 'inversion' | 'ground-fog';

export interface FogEstimate {
  /** 0–100. */
  probability: number;
  kind: FogKind;
  confidence: 'high' | 'low';
  /** One-line driver explanation, e.g. "calm wind + dewpoint spread < 1°C". */
  reason: string;
}

/** Below this surrounding elevation variance, never claim an inversion (AC-F004-02). */
export const INVERSION_TERRAIN_THRESHOLD_M = 100;

// TODO(calibrate): all weights below are scaffold placeholders pending
// validation against real fog/inversion events.
export function fogProbability(inputs: FogInputs): FogEstimate {
  const { humidity, dewpointSpread, windSpeed, terrainVariance } = inputs;

  let probability: number;
  if (dewpointSpread <= 1) probability = 70;
  else if (dewpointSpread <= 2) probability = 50;
  else if (dewpointSpread <= 4) probability = 25;
  else probability = 5;

  if (humidity >= 90) probability += 15;
  else if (humidity < 60) probability -= 15;

  if (windSpeed > 5) probability = Math.round(probability / 2);
  if (windSpeed > 8) probability = Math.min(probability, 10);

  probability = Math.max(0, Math.min(100, probability));

  let confidence: 'high' | 'low' = 'high';
  if (inputs.humidityResolutionCoarse) {
    confidence = 'low';
    probability = Math.round(probability / 10) * 10;
  }

  const kind: FogKind =
    terrainVariance >= INVERSION_TERRAIN_THRESHOLD_M ? 'inversion' : 'ground-fog';

  const drivers: string[] = [];
  if (dewpointSpread <= 1) drivers.push('dewpoint spread < 1°C');
  else drivers.push(`dewpoint spread ${dewpointSpread}°C`);
  drivers.push(windSpeed <= 2 ? 'calm wind' : `wind ${windSpeed} m/s`);

  return { probability, kind, confidence, reason: drivers.join(' + ') };
}
```

- [ ] **Step 4: Run tests and typecheck**

Run: `npx vitest run tests/fog.test.ts && npm run typecheck`
Expected: 5 tests PASS; typecheck exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/core/fog/index.ts tests/fog.test.ts
git commit -m "feat(core): add fog/inversion probability module (F-004)"
```

---

### Task 6: core/score (F-005 + F-008)

**Files:**
- Create: `src/core/score/types.ts`
- Create: `src/core/score/presets.ts`
- Create: `src/core/score/index.ts`
- Test: `tests/score.test.ts`

**Interfaces:**
- Consumes: `CloudLayers` from `core/clouds` (Task 4).
- Produces: `ShotPreset`, `FactorWeights`, `ScoreInputs`, `FactorContribution`, `ScoreBand`, `EpicScore`, `PRECIP_BLOCK_THRESHOLD`, `PRECIP_BLOCK_CAP`, `PRESET_WEIGHTS`, `normalizePreset(value)`, `computeEpicScore(inputs, preset)`. Consumed by `ui/ScoreBadge.svelte` (Task 10), favorites/alerts later.

- [ ] **Step 1: Write the failing test `tests/score.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { computeEpicScore, normalizePreset, PRECIP_BLOCK_CAP } from '../src/core/score';
import type { ScoreInputs } from '../src/core/score';

const great: ScoreInputs = {
  cloudLayers: { low: 10, mid: 20, high: 60, total: 40 },
  horizonClarity: 90,
  visibilityKm: 25,
  windSpeed: 2,
  precipProbability: 5,
  fogProbability: 10,
};

describe('computeEpicScore', () => {
  it('scores great conditions as epic with a reason line (AC-F005-01)', () => {
    const s = computeEpicScore(great, 'default');
    expect(s.score).toBeGreaterThanOrEqual(70);
    expect(s.band).toBe('epic');
    expect(s.reason.length).toBeGreaterThan(0);
    expect(s.factors.length).toBeGreaterThan(0);
  });

  it('caps the score when precipitation blocks (AC-F005-02)', () => {
    const s = computeEpicScore({ ...great, precipProbability: 80 }, 'default');
    expect(s.score).toBeLessThanOrEqual(PRECIP_BLOCK_CAP);
    expect(s.band).toBe('skip');
    expect(s.reason).toMatch(/precipitation/i);
  });

  it('factor contributions sum to the score (AC-F005-03)', () => {
    const s = computeEpicScore(great, 'default');
    const sum = s.factors.reduce((acc, f) => acc + f.contribution, 0);
    expect(sum).toBeCloseTo(s.score, 0);
  });

  it('mountain-inversion preset rewards high fog probability (AC-F008-01)', () => {
    // Classic inversion setup: socked-in low cloud (poor for generic
    // golden hour) but a high fog/inversion probability.
    const foggy: ScoreInputs = {
      ...great,
      cloudLayers: { low: 100, mid: 60, high: 0, total: 90 },
      fogProbability: 90,
    };
    const mountain = computeEpicScore(foggy, 'mountain-inversion');
    const plain = computeEpicScore(foggy, 'default');
    expect(mountain.score).toBeGreaterThan(plain.score);
  });
});

describe('normalizePreset', () => {
  it('passes through known presets', () => {
    expect(normalizePreset('astro')).toBe('astro');
  });

  it('falls back to default on corrupted values (AC-F008-02)', () => {
    expect(normalizePreset('garbage')).toBe('default');
    expect(normalizePreset(undefined)).toBe('default');
    expect(normalizePreset(42)).toBe('default');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/score.test.ts`
Expected: FAIL — module `../src/core/score` not found.

- [ ] **Step 3: Write `src/core/score/types.ts`**

```ts
import type { CloudLayers } from '../core/clouds';

export type ShotPreset =
  | 'default'
  | 'seascape'
  | 'mountain-inversion'
  | 'forest-fog'
  | 'storm'
  | 'astro'
  | 'cityscape';

export interface FactorWeights {
  cloudLayers: number;
  horizonClarity: number;
  visibility: number;
  wind: number;
  precipitation: number;
  fog: number;
}

export interface ScoreInputs {
  cloudLayers: CloudLayers;
  /** Sky clarity toward the horizon at the event azimuth, 0–100. */
  horizonClarity: number;
  visibilityKm: number;
  /** Wind speed, m/s. */
  windSpeed: number;
  /** Precipitation probability, 0–100. */
  precipProbability: number;
  /** Fog/inversion probability, 0–100 (from core/fog). */
  fogProbability: number;
}

export interface FactorContribution {
  factor: keyof FactorWeights;
  /** Points contributed toward the 0–100 total. */
  contribution: number;
}

export type ScoreBand = 'skip' | 'possible' | 'epic';

export interface EpicScore {
  /** 0–100. */
  score: number;
  band: ScoreBand;
  /** One-line plain-language reason citing the top drivers or the blocker. */
  reason: string;
  factors: FactorContribution[];
}

/** Above this precipitation probability the score is capped (AC-F005-02). */
export const PRECIP_BLOCK_THRESHOLD = 60;
export const PRECIP_BLOCK_CAP = 39;
```

- [ ] **Step 4: Write `src/core/score/presets.ts`**

```ts
import type { FactorWeights, ShotPreset } from './types';

export const SHOT_PRESETS: readonly ShotPreset[] = [
  'default',
  'seascape',
  'mountain-inversion',
  'forest-fog',
  'storm',
  'astro',
  'cityscape',
];

// TODO(calibrate): all preset weights are scaffold placeholders; calibrate
// against photographer feedback per PRD risk register.
export const DEFAULT_WEIGHTS: FactorWeights = {
  cloudLayers: 0.35,
  horizonClarity: 0.25,
  visibility: 0.15,
  wind: 0.15,
  precipitation: 0.10,
  fog: 0.0,
};

export const PRESET_WEIGHTS: Record<ShotPreset, FactorWeights> = {
  default: DEFAULT_WEIGHTS,
  seascape: { ...DEFAULT_WEIGHTS, wind: 0.05, visibility: 0.25 },
  'mountain-inversion': { ...DEFAULT_WEIGHTS, cloudLayers: 0.2, fog: 0.25 },
  'forest-fog': { ...DEFAULT_WEIGHTS, wind: 0.05, fog: 0.3 },
  storm: { ...DEFAULT_WEIGHTS, cloudLayers: 0.3, precipitation: 0.2 },
  astro: { ...DEFAULT_WEIGHTS, cloudLayers: 0.45, horizonClarity: 0.2 },
  cityscape: { ...DEFAULT_WEIGHTS },
};

/** Unknown or corrupted stored values fall back to 'default' (AC-F008-02). */
export function normalizePreset(value: unknown): ShotPreset {
  return SHOT_PRESETS.includes(value as ShotPreset) ? (value as ShotPreset) : 'default';
}
```

- [ ] **Step 5: Write `src/core/score/index.ts`**

```ts
import type {
  EpicScore,
  FactorContribution,
  FactorWeights,
  ScoreBand,
  ScoreInputs,
  ShotPreset,
} from './types';
import { PRECIP_BLOCK_CAP, PRECIP_BLOCK_THRESHOLD } from './types';
import { PRESET_WEIGHTS, normalizePreset } from './presets';

export * from './types';
export { PRESET_WEIGHTS, DEFAULT_WEIGHTS, SHOT_PRESETS, normalizePreset } from './presets';

// TODO(calibrate): subscore heuristics are scaffold placeholders.

/** High cloud in the 20–80% sweet spot scores best; solid overcast kills it. */
function cloudSubscore(inputs: ScoreInputs): number {
  const { high, total } = inputs.cloudLayers;
  let score = high === null ? 50 : high >= 20 && high <= 80 ? 90 : 30;
  if (total !== null && total > 90) score = Math.min(score, 30);
  return score;
}

function visibilitySubscore(km: number): number {
  return Math.min(100, km * 5);
}

function windSubscore(ms: number): number {
  if (ms <= 2) return 100;
  if (ms >= 15) return 0;
  return Math.round(100 * (1 - (ms - 2) / 13));
}

const FACTOR_PHRASES: Record<keyof FactorWeights, string> = {
  cloudLayers: 'high-cloud color potential',
  horizonClarity: 'clear horizon',
  visibility: 'good visibility',
  wind: 'calm wind',
  precipitation: 'low precipitation risk',
  fog: 'fog/inversion setup',
};

export function computeEpicScore(inputs: ScoreInputs, preset: ShotPreset): EpicScore {
  const weights = PRESET_WEIGHTS[normalizePreset(preset)];
  const weightSum = Object.values(weights).reduce((a, b) => a + b, 0);

  const subscores: Record<keyof FactorWeights, number> = {
    cloudLayers: cloudSubscore(inputs),
    horizonClarity: inputs.horizonClarity,
    visibility: visibilitySubscore(inputs.visibilityKm),
    wind: windSubscore(inputs.windSpeed),
    precipitation: 100 - inputs.precipProbability,
    fog: inputs.fogProbability,
  };

  const factors: FactorContribution[] = (
    Object.entries(subscores) as [keyof FactorWeights, number][]
  ).map(([factor, sub]) => ({
    factor,
    contribution: Math.round((weights[factor] / weightSum) * sub),
  }));

  let score = Math.max(0, Math.min(100, factors.reduce((a, f) => a + f.contribution, 0)));

  let reason: string;
  if (inputs.precipProbability > PRECIP_BLOCK_THRESHOLD) {
    score = Math.min(score, PRECIP_BLOCK_CAP);
    reason = `Precipitation likely (${inputs.precipProbability}%) — blocks the shot`;
  } else {
    const top = [...factors]
      .filter(f => f.contribution > 0)
      .sort((a, b) => b.contribution - a.contribution)
      .slice(0, 2)
      .map(f => FACTOR_PHRASES[f.factor]);
    reason = top.length > 0 ? top.join(' + ') : 'No standout factors';
  }

  const band: ScoreBand = score >= 70 ? 'epic' : score >= 40 ? 'possible' : 'skip';
  return { score, band, reason, factors };
}
```

- [ ] **Step 6: Run tests and typecheck**

Run: `npx vitest run tests/score.test.ts && npm run typecheck`
Expected: 6 tests PASS; typecheck exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/core/score/ tests/score.test.ts
git commit -m "feat(core): add Epic Score engine and shot-type presets (F-005, F-008)"
```

---

### Task 7: core/night stub + data/kp-adapter stub (F-009)

**Files:**
- Create: `src/core/night/index.ts`
- Create: `src/data/kp-adapter.ts`
- Test: `tests/night.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `NightInputs`, `NightScore`, `computeNightScore(inputs)` returning `null` until v1.1; `fetchKpIndex(): Promise<number | null>` returning `null` (unavailable) so the Night section can render its degraded state (AC-F009-02).

- [ ] **Step 1: Write the failing test `tests/night.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { computeNightScore } from '../src/core/night';
import { fetchKpIndex } from '../src/data/kp-adapter';

describe('night module (v1.1 stub)', () => {
  it('computeNightScore returns null until implemented', () => {
    expect(computeNightScore({ kp: 3, cloudCover: 20, moonIllumination: 0.4 })).toBeNull();
  });

  it('fetchKpIndex resolves null (unavailable) instead of throwing', async () => {
    await expect(fetchKpIndex()).resolves.toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/night.test.ts`
Expected: FAIL — modules not found.

- [ ] **Step 3: Write `src/core/night/index.ts`**

```ts
export interface NightInputs {
  /** KP index 0–9, or null when the KP feed is unavailable. */
  kp: number | null;
  /** Total cloud cover, 0–100. */
  cloudCover: number;
  /** Moon illuminated fraction, 0–1. */
  moonIllumination: number;
}

export interface NightScore {
  /** 0–100. */
  score: number;
  /** 'reduced' when the KP component is missing (AC-F009-02). */
  confidence: 'full' | 'reduced';
}

// v1.1 stub: returns null until the aurora/night-sky module is implemented.
export function computeNightScore(_inputs: NightInputs): NightScore | null {
  return null;
}
```

- [ ] **Step 4: Write `src/data/kp-adapter.ts`**

```ts
// F-009 (v1.1) stub. Will call the NOAA SWPC KP forecast feed.
// Contract: resolves to the KP index (0–9), or null when the feed is
// unreachable, so the Night section shows "Aurora forecast unavailable"
// with a reduced-confidence badge instead of failing (AC-F009-02).
export async function fetchKpIndex(): Promise<number | null> {
  return null;
}
```

- [ ] **Step 5: Run tests and typecheck**

Run: `npx vitest run tests/night.test.ts && npm run typecheck`
Expected: 2 tests PASS; typecheck exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/core/night/index.ts src/data/kp-adapter.ts tests/night.test.ts
git commit -m "feat(core,data): stub night-sky module and KP adapter (F-009)"
```

---

### Task 8: data/storage — favorites (F-006)

**Files:**
- Create: `src/data/storage.ts`
- Test: `tests/storage.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `Favorite`, `StorageLike`, `FAVORITES_LIMIT` (50), `NAME_MAX_LENGTH` (40), `AddResult`, `FavoritesStore` with `list()`, `add(fav)`, `remove(id)`. Consumed by `ui/FavoritesList.svelte` (Task 10); alerts (F-007) will build on it later.

- [ ] **Step 1: Write the failing test `tests/storage.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { FavoritesStore, FAVORITES_LIMIT, type StorageLike, type Favorite } from '../src/data/storage';

function fakeStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); },
  };
}

function fav(id: string, name = 'Spot'): Favorite {
  return { id, name, lat: 32.08, lon: 34.78 };
}

describe('FavoritesStore', () => {
  it('saves and lists a favorite (AC-F006-01)', () => {
    const store = new FavoritesStore(fakeStorage());
    expect(store.add(fav('a', 'Mitzpe Ramon'))).toEqual({ ok: true });
    const list = store.list();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id: 'a', name: 'Mitzpe Ramon', lat: 32.08 });
  });

  it('persists across store instances on the same storage (AC-F006-02)', () => {
    const storage = fakeStorage();
    new FavoritesStore(storage).add(fav('a'));
    expect(new FavoritesStore(storage).list()).toHaveLength(1);
  });

  it('blocks the 51st favorite (AC-F006-03)', () => {
    const store = new FavoritesStore(fakeStorage());
    for (let i = 0; i < FAVORITES_LIMIT; i++) store.add(fav(`f${i}`));
    expect(store.add(fav('overflow'))).toEqual({ ok: false, reason: 'limit-reached' });
    expect(store.list()).toHaveLength(FAVORITES_LIMIT);
  });

  it('rejects names over 40 chars and empty names', () => {
    const store = new FavoritesStore(fakeStorage());
    expect(store.add(fav('a', 'x'.repeat(41)))).toEqual({ ok: false, reason: 'invalid-name' });
    expect(store.add(fav('b', ''))).toEqual({ ok: false, reason: 'invalid-name' });
  });

  it('removes a favorite', () => {
    const store = new FavoritesStore(fakeStorage());
    store.add(fav('a'));
    store.remove('a');
    expect(store.list()).toHaveLength(0);
  });

  it('returns an empty list on corrupted storage', () => {
    const storage = fakeStorage();
    storage.setItem('epiclight:favorites', '{not json');
    expect(new FavoritesStore(storage).list()).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/storage.test.ts`
Expected: FAIL — module `../src/data/storage` not found.

- [ ] **Step 3: Write `src/data/storage.ts`**

```ts
export interface Favorite {
  id: string;
  /** User-given name, 1–40 characters (AC-F006-01). */
  name: string;
  lat: number;
  lon: number;
}

/** Minimal subset of the DOM Storage API so tests can inject a fake. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const FAVORITES_LIMIT = 50;
export const NAME_MAX_LENGTH = 40;
export const STORAGE_KEY = 'epiclight:favorites';

export type AddResult =
  | { ok: true }
  | { ok: false; reason: 'limit-reached' | 'invalid-name' };

export class FavoritesStore {
  private storage: StorageLike;

  constructor(storage?: StorageLike) {
    this.storage = storage ?? globalThis.localStorage;
  }

  list(): Favorite[] {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Favorite[]) : [];
    } catch {
      return [];
    }
  }

  add(fav: Favorite): AddResult {
    if (fav.name.length < 1 || fav.name.length > NAME_MAX_LENGTH) {
      return { ok: false, reason: 'invalid-name' };
    }
    const list = this.list();
    if (list.length >= FAVORITES_LIMIT) {
      return { ok: false, reason: 'limit-reached' };
    }
    list.push(fav);
    this.storage.setItem(STORAGE_KEY, JSON.stringify(list));
    return { ok: true };
  }

  remove(id: string): void {
    const list = this.list().filter(f => f.id !== id);
    this.storage.setItem(STORAGE_KEY, JSON.stringify(list));
  }
}
```

- [ ] **Step 4: Run tests and typecheck**

Run: `npx vitest run tests/storage.test.ts && npm run typecheck`
Expected: 6 tests PASS; typecheck exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/data/storage.ts tests/storage.test.ts
git commit -m "feat(data): add favorites storage with 50-item limit (F-006)"
```

---

### Task 9: data/windy-adapter stub

**Files:**
- Create: `src/data/windy-adapter.ts`

**Interfaces:**
- Consumes: `CloudLayers` from `core/clouds` (Task 4).
- Produces: `PointForecastSample`, `fetchPointForecast(lat, lon): Promise<PointForecastSample[]>` — returns `[]` until the Windy API spike (PRD §8) is resolved; the panel renders its "Forecast data unavailable" state (AC-F001-02) on empty results.

- [ ] **Step 1: Write `src/data/windy-adapter.ts`**

```ts
import type { CloudLayers } from '../core/clouds';

/** One forecast-hour sample at a clicked point, as the panel consumes it. */
export interface PointForecastSample {
  time: Date;
  cloudLayers: CloudLayers;
  /** Relative humidity 0–100 %. */
  humidity: number;
  /** Temperature minus dewpoint, °C. */
  dewpointSpread: number;
  visibilityKm: number;
  /** Wind speed, m/s. */
  windSpeed: number;
  /** Precipitation probability 0–100. */
  precipProbability: number;
}

// Spike-dependent (PRD §8): whether the Windy plugin API exposes low/mid/high
// cloud at arbitrary clicked points is an open question. Until resolved this
// returns an empty list and the panel shows its "Forecast data unavailable
// for this area — try again shortly" state (AC-F001-02).
export async function fetchPointForecast(
  _lat: number,
  _lon: number,
): Promise<PointForecastSample[]> {
  return [];
}
```

- [ ] **Step 2: Verify typecheck**

Run: `npm run typecheck`
Expected: exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/data/windy-adapter.ts
git commit -m "feat(data): stub Windy point-forecast adapter pending API spike"
```

---

### Task 10: UI skeleton components (F-001 panel)

**Files:**
- Create: `src/ui/ForecastPanel.svelte`
- Create: `src/ui/ScoreBadge.svelte`
- Create: `src/ui/LightTimeline.svelte`
- Create: `src/ui/CloudBreakdown.svelte`
- Create: `src/ui/FavoritesList.svelte`
- Modify: `src/plugin.svelte` (replace Task 1 hello-world)

**Interfaces:**
- Consumes: `EpicScore` (Task 6), `LightEvents`/`MoonEvents` (Task 3), `CloudLayers`/`LayerDescription` (Task 4), `FavoritesStore`/`Favorite` (Task 8).
- Produces: panel component tree mounted by `plugin.svelte`. All props optional with placeholder defaults — real data wiring lands with the v1.0 implementation, not the scaffold.

- [ ] **Step 1: Write `src/ui/ScoreBadge.svelte`**

```svelte
<script lang="ts">
  import type { EpicScore } from '../core/score';

  export let score: EpicScore | null = null;
</script>

<div class="score-badge" data-band={score?.band ?? 'none'}>
  {#if score}
    <span class="score-value">{score.score}</span>
    <span class="score-reason">{score.reason}</span>
  {:else}
    <span class="score-placeholder">Epic Score — pick a point on the map</span>
  {/if}
</div>
```

- [ ] **Step 2: Write `src/ui/LightTimeline.svelte`**

```svelte
<script lang="ts">
  import type { LightEvents, MoonEvents } from '../core/ephemeris';

  export let light: LightEvents | null = null;
  export let moon: MoonEvents | null = null;
</script>

<div class="light-timeline">
  {#if light?.sunrise}
    <span>Sunrise {light.sunrise.toLocaleTimeString()}</span>
    <span>Sunset {light.sunset?.toLocaleTimeString()}</span>
  {:else if light}
    <span>No sunset on this date</span>
  {:else}
    <span>Timeline — select a location</span>
  {/if}
  {#if moon && !moon.moonrise}
    <span>No moonrise today</span>
  {/if}
</div>
```

- [ ] **Step 3: Write `src/ui/CloudBreakdown.svelte`**

```svelte
<script lang="ts">
  import { describeLayers, type CloudLayers } from '../core/clouds';

  export let layers: CloudLayers | null = null;
</script>

<div class="cloud-breakdown">
  {#if layers}
    <ul>
      {#each describeLayers(layers) as d}
        <li>{d.layer}: {d.percent === null ? '—' : `${d.percent}%`} — {d.label}</li>
      {/each}
    </ul>
  {:else}
    <span>Cloud layers — select a location</span>
  {/if}
</div>
```

- [ ] **Step 4: Write `src/ui/FavoritesList.svelte`**

```svelte
<script lang="ts">
  import type { Favorite } from '../data/storage';

  export let favorites: Favorite[] = [];
</script>

<div class="favorites-list">
  {#if favorites.length === 0}
    <span>No saved spots yet</span>
  {:else}
    <ul>
      {#each favorites as fav (fav.id)}
        <li>{fav.name} ({fav.lat.toFixed(2)}, {fav.lon.toFixed(2)})</li>
      {/each}
    </ul>
  {/if}
</div>
```

- [ ] **Step 5: Write `src/ui/ForecastPanel.svelte`**

```svelte
<script lang="ts">
  import ScoreBadge from './ScoreBadge.svelte';
  import LightTimeline from './LightTimeline.svelte';
  import CloudBreakdown from './CloudBreakdown.svelte';
  import FavoritesList from './FavoritesList.svelte';
</script>

<section class="epiclight-panel">
  <header>
    <h2>EpicLight</h2>
  </header>
  <ScoreBadge />
  <LightTimeline />
  <CloudBreakdown />
  <FavoritesList />
</section>

<style>
  .epiclight-panel {
    padding: 12px;
    font-family: system-ui, sans-serif;
  }
</style>
```

- [ ] **Step 6: Replace `src/plugin.svelte`**

```svelte
<script context="module" lang="ts">
  // Windy plugin lifecycle hooks (see types/windy.d.ts).
  export const onopen: WindyPluginHooks['onopen'] = _latlon => {
    // Data wiring lands with the v1.0 implementation.
  };
  export const onclose: WindyPluginHooks['onclose'] = () => {};
</script>

<script lang="ts">
  import ForecastPanel from './ui/ForecastPanel.svelte';
</script>

<ForecastPanel />
```

- [ ] **Step 7: Verify build and typecheck**

Run: `npm run build && npm run typecheck`
Expected: `dist/plugin.js` rebuilt without errors; typecheck exit 0.

- [ ] **Step 8: Commit**

```bash
git add src/plugin.svelte src/ui/
git commit -m "feat(ui): add forecast panel skeleton with feature components (F-001)"
```

---

### Task 11: overlay stubs (F-010, F-012)

**Files:**
- Create: `src/overlays/azimuth-overlay.ts`
- Create: `src/overlays/score-heatmap.ts`

**Interfaces:**
- Consumes: `Azimuths`/`getAzimuths` from `core/ephemeris` (Task 3) — referenced in comments only until v2.0.
- Produces: `enableAzimuthOverlay()`/`disableAzimuthOverlay()`, `enableScoreHeatmap()`/`disableScoreHeatmap()` — no-op stubs with documented contracts.

- [ ] **Step 1: Write `src/overlays/azimuth-overlay.ts`**

```ts
// F-010 (v2.0) stub. Will draw sun/moon direction rays from the selected
// point using getAzimuths() from core/ephemeris and Windy's map-layer hooks.
// Contract: enable draws the rays for the current point+time, disable
// removes them and restores the previous map state (AC-F010-01).
export function enableAzimuthOverlay(): void {}
export function disableAzimuthOverlay(): void {}
```

- [ ] **Step 2: Write `src/overlays/score-heatmap.ts`**

```ts
// F-012 (v2.0) stub. Will render a sunrise/sunset Epic Score heatmap layer
// computed from core/score across the visible map area.
// Contract: enable adds the layer without blocking pan/zoom, disable removes
// it and restores the previous layer state (AC-F012-01).
export function enableScoreHeatmap(): void {}
export function disableScoreHeatmap(): void {}
```

- [ ] **Step 3: Verify typecheck**

Run: `npm run typecheck`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/overlays/
git commit -m "feat(overlays): stub azimuth and score heatmap overlays (F-010, F-012)"
```

---

### Task 12: README + final verification

**Files:**
- Modify: `README.md` (replace the "Project structure" section, update Status)

**Interfaces:**
- Consumes: everything above.
- Produces: documentation matching the real tree; all verification gates green.

- [ ] **Step 1: Update `README.md`**

Replace the fenced block under `## Project structure` (lines 60–67) with:

````
```
.
├── plugin.json                 # Windy plugin manifest
├── esbuild.config.mjs          # Bundles src/plugin.svelte → dist/plugin.js
├── src/
│   ├── plugin.svelte           # Plugin entry (Windy lifecycle hooks)
│   ├── core/                   # Pure, tested domain logic (no Windy/DOM imports)
│   │   ├── ephemeris/          # Sun/moon events, golden/blue hour, azimuths (F-002)
│   │   ├── clouds/             # Cloud layer interpretation + labels (F-003)
│   │   ├── fog/                # Fog/inversion probability (F-004)
│   │   ├── score/              # Epic Score engine + shot-type presets (F-005, F-008)
│   │   └── night/              # Night-sky score stub (F-009, v1.1)
│   ├── data/                   # Adapters: Windy fields, KP feed, favorites storage
│   ├── ui/                     # Svelte panel components (F-001…F-006)
│   └── overlays/               # Map overlay stubs (F-010, F-012, v2.0)
├── types/windy.d.ts            # Ambient Windy plugin API types
├── tests/                      # Vitest unit tests for src/core + storage
└── docs/                       # PRD, design specs, implementation plans
```
````

Replace the `## Status` section body with:

```
The project is **scaffolded**: build toolchain, tested core modules (ephemeris,
clouds, fog, Epic Score), adapter stubs, and UI skeletons are in place. Next up
is the Windy API spike (PRD §8 open questions), then v1.0 feature implementation.
Run `npm install && npm run build && npm test` to verify the scaffold.
```

- [ ] **Step 2: Run the full verification gate**

Run: `npm install && npm run build && npm run typecheck && npm test`
Expected: all exit 0; test summary shows 26 passing tests (4 ephemeris + 3 clouds + 5 fog + 6 score + 2 night + 6 storage).

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: document scaffolded project structure"
```

---

## Self-review notes (completed by plan author)

- Spec coverage: every module in design spec §4 maps to Tasks 1–11; §6 build/verification gates are Task 12. F-011 (share card) intentionally has no module per spec §5.
- Placeholder scan: no TBD/TODO steps; `TODO(calibrate)` code comments are intentional scaffold markers, not plan gaps.
- Type consistency: `CloudLayers`, `EpicScore`, `ScoreInputs`, `Favorite`, `StorageLike`, `LightEvents`, `MoonEvents`, `FogEstimate` names match across tasks; `normalizePreset` defined in Task 6 and used only there; test count in Task 12 is computed from task test counts (26).
