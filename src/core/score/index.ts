import type {
  EpicScore,
  FactorContribution,
  FactorWeights,
  ScoreBand,
  ScoreInputs,
  ShotPreset,
} from './types';
import { PRECIP_BLOCK_CAP, PRECIP_BLOCK_THRESHOLD } from './types';
import { PRESET_WEIGHTS, normalizePreset } from './presets';

export * from './types';
export { PRESET_WEIGHTS, DEFAULT_WEIGHTS, SHOT_PRESETS, normalizePreset } from './presets';

// TODO(calibrate): subscore heuristics are scaffold placeholders.

/** High cloud in the 20–80% sweet spot scores best; solid overcast kills it. */
function cloudSubscore(inputs: ScoreInputs): number {
  const { high, total } = inputs.cloudLayers;
  let score = high === null ? 50 : high >= 20 && high <= 80 ? 90 : 30;
  if (total !== null && total > 90) score = Math.min(score, 30);
  return score;
}

function visibilitySubscore(km: number): number {
  return Math.min(100, km * 5);
}

function windSubscore(ms: number): number {
  if (ms <= 2) return 100;
  if (ms >= 15) return 0;
  return Math.round(100 * (1 - (ms - 2) / 13));
}

const FACTOR_PHRASES: Record<keyof FactorWeights, string> = {
  cloudLayers: 'high-cloud color potential',
  horizonClarity: 'clear horizon',
  visibility: 'good visibility',
  wind: 'calm wind',
  precipitation: 'low precipitation risk',
  fog: 'fog/inversion setup',
};

export function computeEpicScore(inputs: ScoreInputs, preset: ShotPreset): EpicScore {
  const weights = PRESET_WEIGHTS[normalizePreset(preset)];
  const weightSum = Object.values(weights).reduce((a, b) => a + b, 0);

  const subscores: Record<keyof FactorWeights, number> = {
    cloudLayers: cloudSubscore(inputs),
    horizonClarity: inputs.horizonClarity,
    visibility: visibilitySubscore(inputs.visibilityKm),
    wind: windSubscore(inputs.windSpeed),
    precipitation: 100 - inputs.precipProbability,
    fog: inputs.fogProbability,
  };

  const factors: FactorContribution[] = (
    Object.entries(subscores) as [keyof FactorWeights, number][]
  ).map(([factor, sub]) => ({
    factor,
    contribution: Math.round((weights[factor] / weightSum) * sub),
  }));

  let score = Math.max(0, Math.min(100, factors.reduce((a, f) => a + f.contribution, 0)));

  let reason: string;
  if (inputs.precipProbability > PRECIP_BLOCK_THRESHOLD) {
    score = Math.min(score, PRECIP_BLOCK_CAP);
    reason = `Precipitation likely (${inputs.precipProbability}%) — blocks the shot`;
  } else {
    const top = [...factors]
      .filter(f => f.contribution > 0)
      .sort((a, b) => b.contribution - a.contribution)
      .slice(0, 2)
      .map(f => FACTOR_PHRASES[f.factor]);
    reason = top.length > 0 ? top.join(' + ') : 'No standout factors';
  }

  const band: ScoreBand = score >= 70 ? 'epic' : score >= 40 ? 'possible' : 'skip';
  return { score, band, reason, factors };
}
