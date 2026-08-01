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
