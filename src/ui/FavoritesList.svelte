<script lang="ts">
  import type { Favorite } from '../data/storage';

  export let favorites: Favorite[] = [];
</script>

<div class="favorites-list">
  {#if favorites.length === 0}
    <span>No saved spots yet</span>
  {:else}
    <ul>
      {#each favorites as fav (fav.id)}
        <li>{fav.name} ({fav.lat.toFixed(2)}, {fav.lon.toFixed(2)})</li>
      {/each}
    </ul>
  {/if}
</div>
