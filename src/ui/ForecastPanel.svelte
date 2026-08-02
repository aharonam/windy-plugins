<script lang="ts">
  import { panelState, retry } from './panel-store';
  import { summarizeDay, type ForecastDay } from '../core/forecast';
  import type { PointForecastSample } from '../data/windy-adapter';

  // Phase 3 keeps child skeletons (LightTimeline/ScoreBadge/FavoritesList)
  // out of the data view; they get wired in their own phases.

  // Times are shown in UTC for now; point-local timezone lands in Phase 4.
  const fmtTime = (d: Date) => `${d.toISOString().slice(11, 16)} UTC`;
  const fmtDate = (d: Date) =>
    d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

  const pct = (v: number | null) => (v === null ? '—' : `${Math.round(v)}%`);

  function stepTitle(s: PointForecastSample): string {
    return `${fmtTime(s.time)} — low ${pct(s.cloudLayers.low)}, mid ${pct(s.cloudLayers.mid)}, high ${pct(s.cloudLayers.high)}`;
  }

  // One stacked mini-bar per 3h step: low/mid/high each get up to a third of
  // the strip height, scaled by cover percent.
  const seg = (v: number | null) => `${((v ?? 0) / 100) * 33.3}%`;

  function summary(day: ForecastDay): string {
    return summarizeDay(day).label;
  }
</script>

<section class="epiclight-panel">
  <header>
    <h2>EpicLight</h2>
  </header>

  {#if $panelState.status === 'idle'}
    <p class="prompt">Click a point on the map to get its 5-day photo forecast.</p>
  {:else if $panelState.status === 'loading'}
    <div class="skeleton" aria-busy="true">
      <div class="sk-line sk-title"></div>
      <div class="sk-card"></div>
      <div class="sk-card"></div>
      <div class="sk-card"></div>
    </div>
  {:else if $panelState.status === 'error'}
    <div class="error">
      <p>Forecast data unavailable for this area — try again shortly</p>
      <button type="button" on:click={retry}>Retry</button>
    </div>
  {:else}
    <p class="model">Model: {$panelState.model === 'iconEu' ? 'ICON-EU' : 'GFS'}</p>
    {#each $panelState.days as day (day.date.toISOString())}
      <article class="day-card">
        <h3>{fmtDate(day.date)}</h3>
        {#if day.sunrise && day.sunset}
          <p class="sun">Sunrise {fmtTime(day.sunrise)} · Sunset {fmtTime(day.sunset)}</p>
        {:else}
          <p class="sun polar">No sunset on this date</p>
        {/if}
        <p class="summary">{summary(day)}</p>
        <div class="cloud-strip" aria-label="Cloud cover per 3-hour step (low/mid/high)">
          {#each day.samples as s (s.time.toISOString())}
            <div class="step" title={stepTitle(s)}>
              <div class="seg high" style:height={seg(s.cloudLayers.high)}></div>
              <div class="seg mid" style:height={seg(s.cloudLayers.mid)}></div>
              <div class="seg low" style:height={seg(s.cloudLayers.low)}></div>
            </div>
          {/each}
        </div>
      </article>
    {/each}
  {/if}
</section>

<style>
  .epiclight-panel {
    padding: 12px;
    font-family: system-ui, sans-serif;
    font-size: 13px;
    color: #333;
  }
  h2 {
    margin: 0 0 8px;
    font-size: 15px;
  }
  .prompt {
    color: #666;
  }
  .model {
    margin: 0 0 8px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #888;
  }
  .day-card {
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    padding: 8px 10px;
    margin-bottom: 8px;
  }
  .day-card h3 {
    margin: 0 0 4px;
    font-size: 13px;
  }
  .sun {
    margin: 0 0 4px;
    font-size: 12px;
    color: #555;
  }
  .polar {
    font-style: italic;
  }
  .summary {
    margin: 0 0 6px;
    font-size: 12px;
  }
  .cloud-strip {
    display: flex;
    gap: 2px;
    align-items: flex-end;
    height: 30px;
  }
  .step {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    width: 12px;
    height: 100%;
    background: #f4f7fb;
    border-radius: 2px;
    overflow: hidden;
  }
  .seg {
    width: 100%;
  }
  .seg.low {
    background: #5b7fa6;
  }
  .seg.mid {
    background: #9db8d2;
  }
  .seg.high {
    background: #d4e2f0;
  }
  .error p {
    margin: 0 0 8px;
    color: #8a4b00;
  }
  .error button {
    padding: 4px 14px;
    border: 1px solid #bbb;
    border-radius: 4px;
    background: #fff;
    cursor: pointer;
  }
  .skeleton .sk-line,
  .skeleton .sk-card {
    background: linear-gradient(90deg, #eee 25%, #f7f7f7 50%, #eee 75%);
    background-size: 200% 100%;
    animation: shimmer 1.2s infinite;
    border-radius: 4px;
  }
  .sk-title {
    height: 14px;
    width: 40%;
    margin-bottom: 8px;
  }
  .sk-card {
    height: 64px;
    margin-bottom: 8px;
  }
  @keyframes shimmer {
    from {
      background-position: 200% 0;
    }
    to {
      background-position: -200% 0;
    }
  }
</style>
