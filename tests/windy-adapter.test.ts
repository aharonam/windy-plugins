import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fixture from './fixtures/point-forecast-iconEu.json';

// Control the API key per test: the adapter reads the (live) named import at
// call time, so a getter on the mocked module lets us flip it.
const keyState = vi.hoisted(() => ({ value: 'test-key' }));
vi.mock('../src/data/windy-api-key', () => ({
  get POINT_FORECAST_API_KEY() {
    return keyState.value;
  },
}));

import { fetchPointForecast, _clearCacheForTests } from '../src/data/windy-adapter';

const API_URL = 'https://api.windy.com/api/point-forecast/v2';

function okResponse(payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function fetchMock(payload: unknown = fixture) {
  // Fresh Response per call — a Response body can only be consumed once.
  const fn = vi.fn().mockImplementation(() => Promise.resolve(okResponse(payload)));
  vi.stubGlobal('fetch', fn);
  return fn;
}

function gfsFixture(): Record<string, unknown> {
  // gfs provides no visibility/cbase (spike §2): drop those keys to simulate.
  const clone = JSON.parse(JSON.stringify(fixture)) as Record<string, unknown>;
  delete clone['visibility-surface'];
  delete clone['cbase-surface'];
  const units = clone.units as Record<string, unknown>;
  delete units['visibility-surface'];
  delete units['cbase-surface'];
  return clone;
}

async function requestBody(fetchFn: ReturnType<typeof vi.fn>): Promise<Record<string, unknown>> {
  const [, init] = fetchFn.mock.calls[0] as [string, RequestInit];
  return JSON.parse(init.body as string) as Record<string, unknown>;
}

/** Unwrap the result, asserting the request succeeded. */
async function fetchSamples(lat: number, lon: number) {
  const result = await fetchPointForecast(lat, lon);
  expect(result).not.toBeNull();
  return result!.samples;
}

beforeEach(() => {
  _clearCacheForTests();
  keyState.value = 'test-key';
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fetchPointForecast — mapping', () => {
  it('maps iconEu payload fields with unit conversions', async () => {
    fetchMock();
    const samples = await fetchSamples(48.1, 11.6); // Munich — iconEu

    expect(samples).toHaveLength(6);
    const s = samples[0];
    expect(s.time).toEqual(new Date(1785650400000));
    expect(s.humidity).toBe(69.7); // 69.69 → 1dp
    expect(s.dewpointSpread).toBe(6); // 301.25 − 295.21 = 6.04
    expect(s.visibilityKm).toBe(34); // 34027.81 m / 1000
    expect(s.windSpeed).toBe(2.5); // hypot(2.46, 0.33) = 2.482…
    expect(s.windGust).toBe(7.8);
    expect(s.precipMm3h).toBe(0); // 0 m → 0 mm
    expect(samples[3].precipMm3h).toBe(0.8); // 0.0008 m → 0.8 mm
    expect(s.ptype).toBe(0);
    expect(samples[3].ptype).toBe(1);
    expect(s.cloudBaseM).toBe(15999.8);
    expect(s.pressureHPa).toBe(1010.1); // 101006.43 Pa / 100
    expect(s.humidityResolutionCoarse).toBe(false);
  });

  it('derives total cloud via the overlap approximation', async () => {
    fetchMock();
    const samples = await fetchSamples(48.1, 11.6);
    // Step 2: 38.48 / 4.46 / 0 → 100*(1−0.6152*0.9554*1) = 41.2
    expect(samples[2].cloudLayers).toEqual({ low: 38.5, mid: 4.5, high: 0, total: 41.2 });
    expect(samples[0].cloudLayers.total).toBe(55.2); // 55.15 / 0 / 0
  });

  it('passes nulls through and drops all-null timesteps', async () => {
    const payload = JSON.parse(JSON.stringify(fixture)) as Record<string, unknown>;
    payload['rh-surface'] = [null, 81.41, 65.64, 80.61, 75.84, 57.54];
    // Make timestep 5 entirely null → it must be skipped.
    for (const key of Object.keys(payload)) {
      if (key === 'ts' || key === 'units' || key === 'warning') continue;
      (payload[key] as (number | null)[])[5] = null;
    }
    fetchMock(payload);
    const samples = await fetchSamples(48.1, 11.6);

    expect(samples).toHaveLength(5);
    expect(samples[0].humidity).toBeNull();
  });

  it('maps gfs payload with visibility/cbase null and coarse humidity flag', async () => {
    fetchMock(gfsFixture());
    const samples = await fetchSamples(40.7, -74); // New York — gfs

    const s = samples[0];
    expect(s.visibilityKm).toBeNull();
    expect(s.cloudBaseM).toBeNull();
    expect(s.humidityResolutionCoarse).toBe(true);
    expect(s.humidity).toBe(69.7); // other fields still mapped
    expect(s.windSpeed).toBe(2.5);
  });
});

describe('fetchPointForecast — model selection', () => {
  it('requests iconEu params (incl. visibility/cbase) for a Europe point', async () => {
    const fn = fetchMock();
    const result = await fetchPointForecast(48.1, 11.6);
    const body = await requestBody(fn);

    expect(body.model).toBe('iconEu');
    expect(result?.model).toBe('iconEu');
    expect(body.levels).toEqual(['surface']);
    expect(body.key).toBe('test-key');
    const params = body.parameters as string[];
    expect(params).toContain('visibility');
    expect(params).toContain('cbase');
    expect(params).toContain('rh');
  });

  it('requests gfs params (no visibility/cbase) outside Europe', async () => {
    const fn = fetchMock(gfsFixture());
    const result = await fetchPointForecast(40.7, -74);
    const body = await requestBody(fn);

    expect(body.model).toBe('gfs');
    expect(result?.model).toBe('gfs');
    const params = body.parameters as string[];
    expect(params).not.toContain('visibility');
    expect(params).not.toContain('cbase');
    expect(params).toContain('rh');
  });
});

describe('fetchPointForecast — fallback and failure', () => {
  it('falls back to gfs once when the iconEu request fails', async () => {
    const fn = vi
      .fn()
      .mockResolvedValueOnce(new Response('bad request', { status: 400 }))
      .mockResolvedValueOnce(okResponse(gfsFixture()));
    vi.stubGlobal('fetch', fn);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const result = await fetchPointForecast(48.1, 11.6);
    expect(result).not.toBeNull();
    expect(fn).toHaveBeenCalledTimes(2);
    const [, secondInit] = fn.mock.calls[1] as [string, RequestInit];
    expect(JSON.parse(secondInit.body as string).model).toBe('gfs');
    expect(result!.model).toBe('gfs'); // label reflects the serving model
    expect(result!.samples).toHaveLength(6);
    expect(result!.samples[0].humidityResolutionCoarse).toBe(true);
    expect(warn).toHaveBeenCalled();
  });

  it('returns null when both iconEu and gfs fail', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(fetchPointForecast(48.1, 11.6)).resolves.toBeNull();
  });

  it('returns null when a gfs request fails (no further fallback)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('oops', { status: 500 })));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(fetchPointForecast(40.7, -74)).resolves.toBeNull();
  });
});

describe('fetchPointForecast — cache', () => {
  it('serves a repeat call from cache within the TTL', async () => {
    const fn = fetchMock();
    await fetchPointForecast(48.123456, 11.654321);
    await fetchPointForecast(48.12, 11.65); // same 2dp cache key
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('refetches after the TTL expires', async () => {
    const fn = fetchMock();
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
    await fetchPointForecast(48.1, 11.6);
    clock.mockReturnValue(now + 31 * 60 * 1000);
    await fetchPointForecast(48.1, 11.6);
    clock.mockRestore();
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('caches per model (fallback does not poison the gfs cache)', async () => {
    const fn = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 400 }))
      .mockResolvedValue(okResponse(gfsFixture()));
    vi.stubGlobal('fetch', fn);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await fetchPointForecast(48.1, 11.6); // iconEu fails → gfs fetched + cached
    await fetchPointForecast(40.7, -74); // different coords → gfs fetch again
    expect(fn).toHaveBeenCalledTimes(3);
  });
});

describe('fetchPointForecast — API key', () => {
  it('returns null without fetching when the key is empty', async () => {
    keyState.value = '';
    const fn = fetchMock();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(fetchPointForecast(48.1, 11.6)).resolves.toBeNull();
    expect(fn).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalled();
  });
});
