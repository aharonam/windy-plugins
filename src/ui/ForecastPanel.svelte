<script lang="ts">
  import ScoreBadge from './ScoreBadge.svelte';
  import LightTimeline from './LightTimeline.svelte';
  import CloudBreakdown from './CloudBreakdown.svelte';
  import FavoritesList from './FavoritesList.svelte';
</script>

<section class="epiclight-panel">
  <header>
    <h2>EpicLight</h2>
  </header>
  <ScoreBadge />
  <LightTimeline />
  <CloudBreakdown />
  <FavoritesList />
</section>

<style>
  .epiclight-panel {
    padding: 12px;
    font-family: system-ui, sans-serif;
  }
</style>
