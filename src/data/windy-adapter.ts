import type { CloudLayers } from '../core/clouds';

/** One forecast-hour sample at a clicked point, as the panel consumes it. */
export interface PointForecastSample {
  time: Date;
  cloudLayers: CloudLayers;
  /** Relative humidity 0–100 %. */
  humidity: number;
  /** Temperature minus dewpoint, °C. */
  dewpointSpread: number;
  visibilityKm: number;
  /** Wind speed, m/s. */
  windSpeed: number;
  /** Precipitation probability 0–100. */
  precipProbability: number;
}

// Spike-dependent (PRD §8): whether the Windy plugin API exposes low/mid/high
// cloud at arbitrary clicked points is an open question. Until resolved this
// returns an empty list and the panel shows its "Forecast data unavailable
// for this area — try again shortly" state (AC-F001-02).
export async function fetchPointForecast(
  _lat: number,
  _lon: number,
): Promise<PointForecastSample[]> {
  return [];
}
