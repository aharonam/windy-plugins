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
