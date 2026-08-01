import type { CloudLayers } from '../clouds';

export type ShotPreset =
  | 'default'
  | 'seascape'
  | 'mountain-inversion'
  | 'forest-fog'
  | 'storm'
  | 'astro'
  | 'cityscape';

export interface FactorWeights {
  cloudLayers: number;
  horizonClarity: number;
  visibility: number;
  wind: number;
  precipitation: number;
  fog: number;
}

export interface ScoreInputs {
  cloudLayers: CloudLayers;
  /** Sky clarity toward the horizon at the event azimuth, 0–100. */
  horizonClarity: number;
  visibilityKm: number;
  /** Wind speed, m/s. */
  windSpeed: number;
  /** Precipitation probability, 0–100. */
  precipProbability: number;
  /** Fog/inversion probability, 0–100 (from core/fog). */
  fogProbability: number;
}

export interface FactorContribution {
  factor: keyof FactorWeights;
  /** Points contributed toward the 0–100 total. */
  contribution: number;
}

export type ScoreBand = 'skip' | 'possible' | 'epic';

export interface EpicScore {
  /** 0–100. */
  score: number;
  band: ScoreBand;
  /** One-line plain-language reason citing the top drivers or the blocker. */
  reason: string;
  factors: FactorContribution[];
}

/** Above this precipitation probability the score is capped (AC-F005-02). */
export const PRECIP_BLOCK_THRESHOLD = 60;
export const PRECIP_BLOCK_CAP = 39;
