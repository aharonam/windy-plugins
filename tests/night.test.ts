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
