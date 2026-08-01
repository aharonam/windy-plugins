import type { FactorWeights, ShotPreset } from './types';

export const SHOT_PRESETS: readonly ShotPreset[] = [
  'default',
  'seascape',
  'mountain-inversion',
  'forest-fog',
  'storm',
  'astro',
  'cityscape',
];

// TODO(calibrate): all preset weights are scaffold placeholders; calibrate
// against photographer feedback per PRD risk register.
export const DEFAULT_WEIGHTS: FactorWeights = {
  cloudLayers: 0.35,
  horizonClarity: 0.25,
  visibility: 0.15,
  wind: 0.15,
  precipitation: 0.10,
  fog: 0.0,
};

export const PRESET_WEIGHTS: Record<ShotPreset, FactorWeights> = {
  default: DEFAULT_WEIGHTS,
  seascape: { ...DEFAULT_WEIGHTS, wind: 0.05, visibility: 0.25 },
  'mountain-inversion': { ...DEFAULT_WEIGHTS, cloudLayers: 0.2, fog: 0.25 },
  'forest-fog': { ...DEFAULT_WEIGHTS, wind: 0.05, fog: 0.3 },
  storm: { ...DEFAULT_WEIGHTS, cloudLayers: 0.3, precipitation: 0.2 },
  astro: { ...DEFAULT_WEIGHTS, cloudLayers: 0.45, horizonClarity: 0.2 },
  cityscape: { ...DEFAULT_WEIGHTS },
};

/** Unknown or corrupted stored values fall back to 'default' (AC-F008-02). */
export function normalizePreset(value: unknown): ShotPreset {
  return SHOT_PRESETS.includes(value as ShotPreset) ? (value as ShotPreset) : 'default';
}
