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
