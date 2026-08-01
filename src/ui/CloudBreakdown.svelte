<script lang="ts">
  import { describeLayers, type CloudLayers } from '../core/clouds';

  export let layers: CloudLayers | null = null;
</script>

<div class="cloud-breakdown">
  {#if layers}
    <ul>
      {#each describeLayers(layers) as d}
        <li>{d.layer}: {d.percent === null ? '—' : `${d.percent}%`} — {d.label}</li>
      {/each}
    </ul>
  {:else}
    <span>Cloud layers — select a location</span>
  {/if}
</div>
