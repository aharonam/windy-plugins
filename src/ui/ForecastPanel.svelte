<script lang="ts">
  import { panelState, retry, type SelectedPoint } from './panel-store';
  import { summarizeDay, type ForecastDay } from '../core/forecast';
  import type { PointForecastSample } from '../data/windy-adapter';
  import { fmtTimeUTC } from './format';

  // Phase 3 keeps child skeletons (LightTimeline/ScoreBadge/FavoritesList)
  // out of the data view; they get wired in their own phases.

  const fmtDate = (d: Date) =>
    d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

  const fmtPoint = (p: SelectedPoint) =>
    `${Math.abs(p.lat).toFixed(2)}° ${p.lat >= 0 ? 'N' : 'S'}, ${Math.abs(p.lon).toFixed(2)}° ${p.lon >= 0 ? 'E' : 'W'}`;

  const pct = (v: number | null) => (v === null ? '—' : `${Math.round(v)}%`);

  function stepTitle(s: PointForecastSample): string {
    return `${fmtTimeUTC(s.time)} — low ${pct(s.cloudLayers.low)}, mid ${pct(s.cloudLayers.mid)}, high ${pct(s.cloudLayers.high)}`;
  }

  // One stacked mini-bar per 3h step: low/mid/high each get up to a third of
  // the strip height, scaled by cover percent.
  const seg = (v: number | null) => `${((v ?? 0) / 100) * 33.3}%`;

  function summary(day: ForecastDay): string {
    return summarizeDay(day).label;
  }
</script>

<!-- Every class is el-* prefixed: Windy's global stylesheet is unscoped, and
     generic names (.legend, .error, .step…) collide with its own rules. -->
<section class="epiclight-panel">
  {#if $panelState.status === 'idle'}
    <p class="el-prompt">Click a point on the map to get its 5-day photo forecast.</p>
  {:else if $panelState.status === 'loading'}
    <div class="el-skeleton" aria-busy="true">
      <div class="el-sk-line el-sk-title"></div>
      <div class="el-sk-card"></div>
      <div class="el-sk-card"></div>
      <div class="el-sk-card"></div>
    </div>
  {:else if $panelState.status === 'error'}
    <div class="el-error">
      <p>Forecast data unavailable for this area — try again shortly</p>
      <button type="button" on:click={retry}>Retry</button>
    </div>
  {:else}
    <p class="el-meta">
      {$panelState.model === 'iconEu' ? 'ICON-EU' : 'GFS'} · {fmtPoint($panelState.point)}
    </p>
    <div class="el-legend" aria-hidden="true">
      <span class="el-key"><span class="el-sw el-low"></span>Low</span>
      <span class="el-key"><span class="el-sw el-mid"></span>Mid</span>
      <span class="el-key"><span class="el-sw el-high"></span>High</span>
      cloud cover per 3 h step
    </div>
    {#each $panelState.days as day (day.date.toISOString())}
      <article class="el-day-card">
        <h3>{fmtDate(day.date)}</h3>
        {#if day.sunrise && day.sunset}
          <p class="el-sun">Sunrise {fmtTimeUTC(day.sunrise)} · Sunset {fmtTimeUTC(day.sunset)}</p>
        {:else}
          <p class="el-sun el-polar">No sunset on this date</p>
        {/if}
        <p class="el-summary">{summary(day)}</p>
        <div
          class="el-cloud-strip"
          role="img"
          aria-label="Cloud cover per 3-hour step; each bar stacks low cloud at the bottom, mid in the middle, high on top"
        >
          {#each day.samples as s (s.time.toISOString())}
            <div class="el-step" title={stepTitle(s)}>
              <div class="el-seg el-high" style:height={seg(s.cloudLayers.high)}></div>
              <div class="el-seg el-mid" style:height={seg(s.cloudLayers.mid)}></div>
              <div class="el-seg el-low" style:height={seg(s.cloudLayers.low)}></div>
            </div>
          {/each}
        </div>
      </article>
    {/each}
  {/if}
</section>

<style>
  /* Windy's rhpane is a dark translucent surface: all neutrals are rgba
     whites so the panel adapts to the exact pane tone behind it. The amber
     h3 color is inherited from Windy's own pane styles on purpose. */
  .epiclight-panel {
    padding: 12px;
    font-family: system-ui, sans-serif;
    font-size: 13px;
    color: #e6e8ea;
  }
  .el-prompt {
    color: #a9b0b8;
  }
  .el-meta {
    margin: 0 0 4px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #a9b0b8;
  }
  .el-legend {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 12px;
    font-size: 11px;
    color: #a9b0b8;
  }
  .el-key {
    display: inline-flex;
    align-items: center;
    gap: 3px;
  }
  .el-sw {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 2px;
    border: 1px solid rgba(255, 255, 255, 0.25);
  }
  .el-sw.el-low {
    background: #6b9bd0;
  }
  .el-sw.el-mid {
    background: #a4c2dc;
  }
  .el-sw.el-high {
    background: #d7e5f2;
  }
  .el-day-card {
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.05);
    padding: 10px 12px 12px;
    margin-bottom: 10px;
  }
  .el-day-card h3 {
    margin: 0 0 5px;
    font-size: 13px;
    font-weight: 600;
  }
  .el-sun {
    margin: 0 0 5px;
    font-size: 12px;
    color: #b7bdc4;
  }
  .el-polar {
    font-style: italic;
  }
  .el-summary {
    margin: 0 0 8px;
    font-size: 12px;
    color: #dde1e5;
  }
  .el-cloud-strip {
    display: flex;
    gap: 3px;
    align-items: flex-end;
    height: 36px;
  }
  .el-step {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    flex: 1;
    min-width: 0;
    /* Partial days (first/last) have few samples: cap the bar width so a
       single step doesn't stretch into a full-width block. */
    max-width: 44px;
    height: 100%;
    background: rgba(255, 255, 255, 0.06);
    border-radius: 3px;
    overflow: hidden;
  }
  .el-seg {
    width: 100%;
  }
  .el-seg.el-low {
    background: #6b9bd0;
  }
  .el-seg.el-mid {
    background: #a4c2dc;
  }
  .el-seg.el-high {
    background: #d7e5f2;
  }
  .el-error p {
    margin: 0 0 8px;
    color: #f0b47e;
  }
  .el-error button {
    padding: 4px 14px;
    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 4px;
    background: transparent;
    color: #e6e8ea;
    cursor: pointer;
  }
  .el-error button:hover {
    background: rgba(255, 255, 255, 0.1);
  }
  .el-error button:focus-visible {
    outline: 2px solid #a4c2dc;
    outline-offset: 1px;
  }
  .el-skeleton .el-sk-line,
  .el-skeleton .el-sk-card {
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.06) 25%,
      rgba(255, 255, 255, 0.14) 50%,
      rgba(255, 255, 255, 0.06) 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.2s infinite;
    border-radius: 4px;
  }
  .el-sk-title {
    height: 14px;
    width: 40%;
    margin-bottom: 8px;
  }
  .el-sk-card {
    height: 112px;
    margin-bottom: 10px;
    border-radius: 6px;
  }
  @keyframes shimmer {
    from {
      background-position: 200% 0;
    }
    to {
      background-position: -200% 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .el-skeleton .el-sk-line,
    .el-skeleton .el-sk-card {
      animation: none;
    }
  }
</style>
