import { deriveTotalCloud, type CloudLayers } from '../core/clouds';
import { POINT_FORECAST_API_KEY } from './windy-api-key';

/** One forecast-hour sample at a clicked point, as the panel consumes it. */
export interface PointForecastSample {
  time: Date;
  cloudLayers: CloudLayers;
  /** Relative humidity 0–100 %. */
  humidity: number | null;
  /** Temperature minus dewpoint, °C (K diff = °C diff). */
  dewpointSpread: number | null;
  visibilityKm: number | null;
  /** Wind speed, m/s. */
  windSpeed: number | null;
  /** Wind gusts, m/s. */
  windGust: number | null;
  /** Precipitation accumulated over the past 3h, mm (API: meters). */
  precipMm3h: number | null;
  /** Precipitation type code (API ptype), model-specific meaning. */
  ptype: number | null;
  /** Cloud base above ground, m (iconEu only). */
  cloudBaseM: number | null;
  pressureHPa: number | null;
  /** True when the humidity field comes from a coarsely-resolved model (gfs). */
  humidityResolutionCoarse: boolean;
}

export type ForecastModel = 'gfs' | 'iconEu';

type Model = ForecastModel;

/** Successful point-forecast response: the samples plus the model that served them. */
export interface PointForecastResult {
  samples: PointForecastSample[];
  /** The model that actually served the data (after any fallback), for UI labeling. */
  model: ForecastModel;
}

// Per-model parameter sets (spike report §2): requesting an unsupported
// parameter fails the whole request with 400. gfs has NO visibility/cbase;
// iconEu adds them. Everything else is available in both.
const PARAMETERS: Record<Model, string[]> = {
  gfs: [
    'temp',
    'dewpoint',
    'rh',
    'lclouds',
    'mclouds',
    'hclouds',
    'wind',
    'windGust',
    'precip',
    'ptype',
    'cape',
    'pressure',
  ],
  iconEu: [
    'temp',
    'dewpoint',
    'rh',
    'lclouds',
    'mclouds',
    'hclouds',
    'wind',
    'windGust',
    'precip',
    'ptype',
    'cape',
    'pressure',
    'visibility',
    'cbase',
  ],
};

// Rough iconEu coverage bbox (spike report §2): 25–72°N, −12–45°E.
function insideIconEuCoverage(lat: number, lon: number): boolean {
  return lat >= 25 && lat <= 72 && lon >= -12 && lon <= 45;
}

const API_URL = 'https://api.windy.com/api/point-forecast/v2';
const CACHE_TTL_MS = 30 * 60 * 1000;

// In-memory cache keyed by coords rounded to 2dp (the API rounds server-side
// anyway) plus model — spike report "rate-limit discipline" open item.
const cache = new Map<string, { result: PointForecastResult; fetchedAt: number }>();

export function _clearCacheForTests(): void {
  cache.clear();
}

function round1(x: number): number {
  return Math.round(x * 10) / 10;
}

// Payload shape per spike: `ts` (ms epochs) + one array per "{param}-{level}";
// missing values are null, missing param-level keys mean the model never
// provides them.
type Payload = Record<string, (number | null)[] | undefined> & { ts: number[] };

function mapPayload(payload: Payload, model: Model): PointForecastSample[] {
  const n = payload.ts.length;
  const at = (param: string, i: number): number | null => {
    const arr = payload[`${param}-surface`];
    const v = arr?.[i];
    return v === undefined ? null : v;
  };

  const samples: PointForecastSample[] = [];
  for (let i = 0; i < n; i++) {
    const temp = at('temp', i);
    const dewpoint = at('dewpoint', i);
    const humidity = at('rh', i);
    const low = at('lclouds', i);
    const mid = at('mclouds', i);
    const high = at('hclouds', i);
    const u = at('wind_u', i);
    const v = at('wind_v', i);
    const gust = at('gust', i);
    const precip = at('past3hprecip', i);
    const ptype = at('ptype', i);
    const visibility = at('visibility', i);
    const cbase = at('cbase', i);
    const pressure = at('pressure', i);

    // Skip timesteps where ALL values are null.
    if (
      [temp, dewpoint, humidity, low, mid, high, u, v, gust, precip, ptype, visibility, cbase, pressure].every(
        x => x === null,
      )
    ) {
      continue;
    }

    samples.push({
      time: new Date(payload.ts[i]),
      cloudLayers: {
        low: low === null ? null : round1(low),
        mid: mid === null ? null : round1(mid),
        high: high === null ? null : round1(high),
        total: deriveTotalCloud(low, mid, high),
      },
      humidity: humidity === null ? null : round1(humidity),
      dewpointSpread: temp === null || dewpoint === null ? null : round1(temp - dewpoint),
      visibilityKm: visibility === null ? null : round1(visibility / 1000),
      windSpeed: u === null || v === null ? null : round1(Math.hypot(u, v)),
      windGust: gust === null ? null : round1(gust),
      precipMm3h: precip === null ? null : round1(precip * 1000),
      ptype,
      cloudBaseM: cbase === null ? null : round1(cbase),
      pressureHPa: pressure === null ? null : round1(pressure / 100),
      humidityResolutionCoarse: model === 'gfs',
    });
  }
  return samples;
}

async function requestModel(lat: number, lon: number, model: Model): Promise<PointForecastResult> {
  const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)},${model}`;
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.fetchedAt < CACHE_TTL_MS) {
    return hit.result;
  }

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lat,
      lon,
      model,
      parameters: PARAMETERS[model],
      levels: ['surface'],
      key: POINT_FORECAST_API_KEY,
    }),
  });
  if (!res.ok) {
    throw new Error(`Point Forecast API ${model} → HTTP ${res.status}`);
  }
  const payload = (await res.json()) as Payload;
  if (!Array.isArray(payload.ts)) {
    throw new Error('Point Forecast API payload missing ts array');
  }
  const result: PointForecastResult = { samples: mapPayload(payload, model), model };
  cache.set(cacheKey, { result, fetchedAt: Date.now() });
  return result;
}

/**
 * Fetch the point forecast for a map click. Prefers iconEu inside its rough
 * coverage bbox (25–72°N, −12–45°E), else gfs; falls back to gfs once when
 * the preferred model's request fails. Never throws — returns null on total
 * failure so the panel shows its "Forecast data unavailable" state
 * (AC-F001-02). The returned `model` names the model that actually served
 * the data (after fallback), for the panel's model label.
 */
export async function fetchPointForecast(
  lat: number,
  lon: number,
): Promise<PointForecastResult | null> {
  if (!POINT_FORECAST_API_KEY || POINT_FORECAST_API_KEY === '__POINT_FORECAST_API_KEY__') {
    console.warn('EpicLight: no Point Forecast API key configured — skipping request (see README).');
    return null;
  }

  const preferred: Model = insideIconEuCoverage(lat, lon) ? 'iconEu' : 'gfs';
  try {
    return await requestModel(lat, lon, preferred);
  } catch (err) {
    if (preferred === 'gfs') {
      console.warn('EpicLight: gfs point forecast failed:', err);
      return null;
    }
    console.warn(`EpicLight: iconEu point forecast failed (${String(err)}); falling back to gfs.`);
    try {
      return await requestModel(lat, lon, 'gfs');
    } catch (fallbackErr) {
      console.warn('EpicLight: gfs fallback failed:', fallbackErr);
      return null;
    }
  }
}
