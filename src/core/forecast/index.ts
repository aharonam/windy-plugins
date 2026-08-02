import { describeLayers } from '../clouds';
import { getLightEvents } from '../ephemeris';
// Type-only import: core purity is a runtime constraint; importing the type
// from the data layer adds no runtime dependency.
import type { PointForecastSample } from '../../data/windy-adapter';

/** One calendar day of forecast samples plus the day's sun events. */
export interface ForecastDay {
  /** UTC calendar day at 00:00Z. */
  date: Date;
  samples: PointForecastSample[];
  /** Null during polar day/night (AC-F001-03). */
  sunrise: Date | null;
  sunset: Date | null;
}

/**
 * Group the API's 3-hourly samples into UTC calendar days (Map preserves
 * chronological insertion order). Sunrise/sunset come from the ephemeris
 * evaluated at the day's UTC noon at the clicked point, so polar day/night
 * is detected per day and yields null events rather than breaking grouping.
 *
 * NOTE: grouping is UTC-based for now; point-local timezone handling lands
 * in Phase 4 (F-002 timeline).
 */
export function groupSamplesByDay(
  samples: PointForecastSample[],
  lat: number,
  lon: number,
): ForecastDay[] {
  const byDay = new Map<string, PointForecastSample[]>();
  for (const s of samples) {
    const key = s.time.toISOString().slice(0, 10);
    const bucket = byDay.get(key);
    if (bucket) {
      bucket.push(s);
    } else {
      byDay.set(key, [s]);
    }
  }

  const days: ForecastDay[] = [];
  for (const [key, daySamples] of byDay) {
    const light = getLightEvents(lat, lon, new Date(`${key}T12:00:00Z`));
    days.push({
      date: new Date(`${key}T00:00:00Z`),
      samples: daySamples,
      sunrise: light.sunrise,
      sunset: light.sunset,
    });
  }
  return days;
}

/**
 * One-line cloud summary for a day, from the sample nearest UTC noon:
 * the dominant (total-cover) description from core/clouds.
 */
export function summarizeDay(day: ForecastDay): { label: string } {
  if (day.samples.length === 0) return { label: 'No data' };

  const noonUtc = day.date.getTime() + 12 * 3600_000;
  const midday = day.samples.reduce((best, s) =>
    Math.abs(s.time.getTime() - noonUtc) < Math.abs(best.time.getTime() - noonUtc) ? s : best,
  );
  const total = describeLayers(midday.cloudLayers).find(d => d.layer === 'total');
  return { label: total?.label ?? 'No data' };
}
