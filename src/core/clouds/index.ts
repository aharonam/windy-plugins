export interface CloudLayers {
  /** Cover percentage 0–100, or null when the model does not provide the layer. */
  low: number | null;
  mid: number | null;
  high: number | null;
  total: number | null;
}

export type CloudLayerName = 'low' | 'mid' | 'high' | 'total';

export interface LayerDescription {
  layer: CloudLayerName;
  percent: number | null;
  label: string;
}

const UNAVAILABLE = 'Not available from this model';

// TODO(calibrate): label thresholds are scaffold values; refine with
// photographer feedback per PRD risk "score perceived as inaccurate".
function highLabel(p: number): string {
  if (p < 20) return 'Little color potential';
  if (p <= 60) return 'Some color potential at sunrise/sunset';
  if (p <= 85) return 'Good color potential';
  return 'Overcast aloft — may block light';
}

function midLabel(p: number): string {
  if (p < 20) return 'Clear mid-level sky';
  if (p <= 60) return 'Scattered mid-level clouds';
  return 'Mid-level deck may dull the light';
}

function lowLabel(p: number): string {
  if (p < 20) return 'Clear low sky';
  if (p <= 50) return 'Scattered low clouds';
  return 'Low clouds may block horizon light';
}

function totalLabel(p: number): string {
  if (p < 20) return 'Mostly clear';
  if (p < 50) return 'Partly cloudy';
  if (p < 85) return 'Mostly cloudy';
  return 'Overcast';
}

const LABELS: Record<CloudLayerName, (p: number) => string> = {
  low: lowLabel,
  mid: midLabel,
  high: highLabel,
  total: totalLabel,
};

export function describeLayers(layers: CloudLayers): LayerDescription[] {
  return (['low', 'mid', 'high', 'total'] as const).map(layer => {
    const percent = layers[layer];
    return {
      layer,
      percent,
      label: percent === null ? UNAVAILABLE : LABELS[layer](percent),
    };
  });
}
