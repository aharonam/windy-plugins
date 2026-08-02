import { describe, it, expect } from 'vitest';
import { groupSamplesByDay, summarizeDay, type ForecastDay } from '../src/core/forecast';
import type { PointForecastSample } from '../src/data/windy-adapter';
import type { CloudLayers } from '../src/core/clouds';

// 2026-08-10T00:00Z is a Monday.
const START = Date.UTC(2026, 7, 10, 0, 0, 0);

function sample(hoursAfterStart: number, cloud: Partial<CloudLayers> = {}): PointForecastSample {
  return {
    time: new Date(START + hoursAfterStart * 3600_000),
    cloudLayers: { low: 10, mid: 20, high: 30, total: 50, ...cloud },
    humidity: 60,
    dewpointSpread: 5,
    visibilityKm: 20,
    windSpeed: 3,
    windGust: 6,
    precipMm3h: 0,
    ptype: 0,
    cloudBaseM: 1000,
    pressureHPa: 1013,
    humidityResolutionCoarse: false,
  };
}

/** 39 synthetic 3-hourly samples (≈ 5 days), like the API's iconEu series. */
function series39(cloud: Partial<CloudLayers> = {}): PointForecastSample[] {
  return Array.from({ length: 39 }, (_, i) => sample(i * 3, cloud));
}

const MUNICH = { lat: 48.1, lon: 11.6 };

describe('groupSamplesByDay', () => {
  it('groups a 39-sample 3h series into 5 UTC calendar days', () => {
    const days = groupSamplesByDay(series39(), MUNICH.lat, MUNICH.lon);

    expect(days).toHaveLength(5);
    expect(days.map(d => d.samples.length)).toEqual([8, 8, 8, 8, 7]);
    // Sequential UTC calendar days, at 00:00Z.
    expect(days[0].date.toISOString()).toBe('2026-08-10T00:00:00.000Z');
    expect(days[4].date.toISOString()).toBe('2026-08-14T00:00:00.000Z');
  });

  it('attaches sunrise/sunset from the ephemeris for a normal latitude', () => {
    const days = groupSamplesByDay(series39(), MUNICH.lat, MUNICH.lon);

    for (const day of days) {
      expect(day.sunrise).toBeInstanceOf(Date);
      expect(day.sunset).toBeInstanceOf(Date);
      // Munich, August: sunrise before sunset on the same UTC day.
      expect(day.sunrise!.getTime()).toBeLessThan(day.sunset!.getTime());
    }
  });

  it('keeps null sunrise/sunset for polar night without breaking grouping', () => {
    // 85°N in January: sun never rises.
    const polarSamples = Array.from({ length: 39 }, (_, i) => ({
      ...sample(i * 3),
      time: new Date(Date.UTC(2026, 0, 10) + i * 3 * 3600_000),
    }));
    const days = groupSamplesByDay(polarSamples, 85, 0);

    expect(days).toHaveLength(5);
    for (const day of days) {
      expect(day.sunrise).toBeNull();
      expect(day.sunset).toBeNull();
      expect(day.samples.length).toBeGreaterThan(0);
    }
  });

  it('returns an empty array for empty input', () => {
    expect(groupSamplesByDay([], MUNICH.lat, MUNICH.lon)).toEqual([]);
  });
});

describe('summarizeDay', () => {
  function dayWithMiddayCloud(cloud: Partial<CloudLayers>): ForecastDay {
    // Midday (12:00Z) sample carries the given cloud; other hours are different
    // so the test proves the midday sample is the one summarized.
    const samples = Array.from({ length: 8 }, (_, i) =>
      sample(i * 3, { low: 0, mid: 0, high: 0, total: 5 }),
    );
    samples[4] = sample(12, cloud); // 12:00Z sample
    return groupSamplesByDay(samples, MUNICH.lat, MUNICH.lon)[0];
  }

  it('labels a mostly clear day from the midday sample', () => {
    const day = dayWithMiddayCloud({ low: 5, mid: 5, high: 5, total: 10 });
    expect(summarizeDay(day).label).toBe('Mostly clear');
  });

  it('labels an overcast day from the midday sample', () => {
    const day = dayWithMiddayCloud({ low: 90, mid: 90, high: 90, total: 95 });
    expect(summarizeDay(day).label).toBe('Overcast');
  });

  it('reports unavailable cloud data without throwing', () => {
    const day = dayWithMiddayCloud({ low: null, mid: null, high: null, total: null });
    expect(summarizeDay(day).label).toBe('Not available from this model');
  });

  it('handles a day with no samples', () => {
    const day: ForecastDay = {
      date: new Date(START),
      samples: [],
      sunrise: null,
      sunset: null,
    };
    expect(summarizeDay(day).label).toBe('No data');
  });
});
