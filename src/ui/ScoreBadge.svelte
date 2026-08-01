<script lang="ts">
  import type { EpicScore } from '../core/score';

  export let score: EpicScore | null = null;
</script>

<div class="score-badge" data-band={score?.band ?? 'none'}>
  {#if score}
    <span class="score-value">{score.score}</span>
    <span class="score-reason">{score.reason}</span>
  {:else}
    <span class="score-placeholder">Epic Score — pick a point on the map</span>
  {/if}
</div>
