<script lang="ts">
  import type { LightEvents, MoonEvents } from '../core/ephemeris';

  export let light: LightEvents | null = null;
  export let moon: MoonEvents | null = null;
</script>

<div class="light-timeline">
  {#if light?.sunrise}
    <span>Sunrise {light.sunrise.toLocaleTimeString()}</span>
    <span>Sunset {light.sunset?.toLocaleTimeString()}</span>
  {:else if light}
    <span>No sunset on this date</span>
  {:else}
    <span>Timeline — select a location</span>
  {/if}
  {#if moon && !moon.moonrise}
    <span>No moonrise today</span>
  {/if}
</div>
