import { describe, it, expect } from 'vitest';
import { describeLayers, deriveTotalCloud } from '../src/core/clouds';

describe('deriveTotalCloud', () => {
  it('returns null when all layers are null', () => {
    expect(deriveTotalCloud(null, null, null)).toBeNull();
  });

  it('applies the overlap approximation (50/50/0 → 75)', () => {
    expect(deriveTotalCloud(50, 50, 0)).toBe(75);
  });

  it('passes through a single provided layer', () => {
    expect(deriveTotalCloud(40, null, null)).toBe(40);
    expect(deriveTotalCloud(null, 63.4, null)).toBe(63.4);
  });

  it('combines three layers and rounds to 1 decimal', () => {
    // 100 * (1 - 0.45 * 0.6 * 0.9) = 75.7
    expect(deriveTotalCloud(55, 40, 10)).toBe(75.7);
  });

  it('saturates at 100 when any layer is 100', () => {
    expect(deriveTotalCloud(100, 20, 30)).toBe(100);
  });
});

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
