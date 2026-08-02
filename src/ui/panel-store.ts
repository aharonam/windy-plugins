import { get, writable } from 'svelte/store';
import { fetchPointForecast, type ForecastModel } from '../data/windy-adapter';
import { groupSamplesByDay, type ForecastDay } from '../core/forecast';

export interface SelectedPoint {
  lat: number;
  lon: number;
}

/** Panel state machine (F-001): idle → loading → data | error (AC-F001-02). */
export type PanelState =
  | { status: 'idle' }
  | { status: 'loading'; point: SelectedPoint }
  | { status: 'error'; point: SelectedPoint }
  | { status: 'data'; point: SelectedPoint; model: ForecastModel; days: ForecastDay[] };

export const panelState = writable<PanelState>({ status: 'idle' });

// Guards against out-of-order resolution when the user clicks again while a
// previous request is still in flight: only the newest load may write state.
let requestSeq = 0;

/**
 * Load the 5-day forecast for a clicked/opened point into the panel store.
 * Never throws and never touches Windy state — the map must stay interactive
 * even when the load fails (AC-F001-02).
 */
export async function loadPoint(lat: number, lon: number): Promise<void> {
  const seq = ++requestSeq;
  const point: SelectedPoint = { lat, lon };
  panelState.set({ status: 'loading', point });
  // Phase 9 verification hook: click→render budget is < 1.5 s (AC-F001-01 /
  // PRD performance NFR). Read this timing in developer-mode devtools.
  console.time('EpicLight: click→forecast');
  try {
    const result = await fetchPointForecast(lat, lon);
    if (seq !== requestSeq) return; // superseded by a newer click
    if (!result || result.samples.length === 0) {
      panelState.set({ status: 'error', point });
      return;
    }
    panelState.set({
      status: 'data',
      point,
      model: result.model,
      days: groupSamplesByDay(result.samples, lat, lon),
    });
  } catch (err) {
    // Defensive: the adapter never throws by contract, but a panel exception
    // must never break the base map.
    console.warn('EpicLight: forecast load failed:', err);
    if (seq === requestSeq) {
      panelState.set({ status: 'error', point });
    }
  } finally {
    if (seq === requestSeq) {
      console.timeEnd('EpicLight: click→forecast');
    }
  }
}

/** Re-run the load for the point that produced the current error state. */
export function retry(): void {
  const state = get(panelState);
  if (state.status === 'error') {
    void loadPoint(state.point.lat, state.point.lon);
  }
}
