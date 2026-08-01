export interface NightInputs {
  /** KP index 0–9, or null when the KP feed is unavailable. */
  kp: number | null;
  /** Total cloud cover, 0–100. */
  cloudCover: number;
  /** Moon illuminated fraction, 0–1. */
  moonIllumination: number;
}

export interface NightScore {
  /** 0–100. */
  score: number;
  /** 'reduced' when the KP component is missing (AC-F009-02). */
  confidence: 'full' | 'reduced';
}

// v1.1 stub: returns null until the aurora/night-sky module is implemented.
export function computeNightScore(_inputs: NightInputs): NightScore | null {
  return null;
}
