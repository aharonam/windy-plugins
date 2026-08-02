<script lang="ts">
  import type { LightEvents, MoonEvents } from '../core/ephemeris';
  import { fmtTimeUTC } from './format';

  export let light: LightEvents | null = null;
  export let moon: MoonEvents | null = null;

  // Each event renders independently: a missing sunset must not hide sunrise.
  const fmt = (d: Date | null) => (d ? fmtTimeUTC(d) : '—');
</script>

<div class="el-light-timeline">
  {#if light}
    <span>Sunrise {fmt(light.sunrise)}</span>
    <span>Sunset {fmt(light.sunset)}</span>
  {:else}
    <span class="el-placeholder">Timeline — select a location</span>
  {/if}
  {#if moon}
    {#if !moon.moonrise}
      <span>No moonrise today</span>
    {/if}
    {#if !moon.moonset}
      <span>No moonset today</span>
    {/if}
  {/if}
</div>

<style>
  /* Dark translucent Windy pane — see ForecastPanel. el-* prefix avoids
     collisions with Windy's unscoped global stylesheet. */
  .el-light-timeline {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: 12px;
    color: #b7bdc4;
  }
  .el-placeholder {
    color: #a9b0b8;
  }
</style>
