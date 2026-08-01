export interface FogInputs {
  /** Relative humidity 0–100 %. */
  humidity: number;
  /** Temperature minus dewpoint, °C. */
  dewpointSpread: number;
  /** Wind speed, m/s. */
  windSpeed: number;
  /** Elevation variance around the point, meters. */
  terrainVariance: number;
  /** True when the model's humidity field is too coarse to trust (AC-F004-03). */
  humidityResolutionCoarse?: boolean;
}

export type FogKind = 'inversion' | 'ground-fog';

export interface FogEstimate {
  /** 0–100. */
  probability: number;
  kind: FogKind;
  confidence: 'high' | 'low';
  /** One-line driver explanation, e.g. "calm wind + dewpoint spread < 1°C". */
  reason: string;
}

/** Below this surrounding elevation variance, never claim an inversion (AC-F004-02). */
export const INVERSION_TERRAIN_THRESHOLD_M = 100;

// TODO(calibrate): all weights below are scaffold placeholders pending
// validation against real fog/inversion events.
export function fogProbability(inputs: FogInputs): FogEstimate {
  const { humidity, dewpointSpread, windSpeed, terrainVariance } = inputs;

  let probability: number;
  if (dewpointSpread <= 1) probability = 70;
  else if (dewpointSpread <= 2) probability = 50;
  else if (dewpointSpread <= 4) probability = 25;
  else probability = 5;

  if (humidity >= 90) probability += 15;
  else if (humidity < 60) probability -= 15;

  if (windSpeed > 5) probability = Math.round(probability / 2);
  if (windSpeed > 8) probability = Math.min(probability, 10);

  probability = Math.max(0, Math.min(100, probability));

  let confidence: 'high' | 'low' = 'high';
  if (inputs.humidityResolutionCoarse) {
    confidence = 'low';
    probability = Math.round(probability / 10) * 10;
  }

  const kind: FogKind =
    terrainVariance >= INVERSION_TERRAIN_THRESHOLD_M ? 'inversion' : 'ground-fog';

  const drivers: string[] = [];
  if (dewpointSpread <= 1) drivers.push('dewpoint spread < 1°C');
  else drivers.push(`dewpoint spread ${dewpointSpread}°C`);
  drivers.push(windSpeed <= 2 ? 'calm wind' : `wind ${windSpeed} m/s`);

  return { probability, kind, confidence, reason: drivers.join(' + ') };
}
