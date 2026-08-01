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
