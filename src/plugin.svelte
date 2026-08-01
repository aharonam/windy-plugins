<div class="plugin__mobile-header">
    {title}
</div>
<section class="plugin__content">
    <div class="plugin__title plugin__title--chevron-back" on:click={() => bcast.emit('rqstOpen', 'menu')}>
        {title}
    </div>
    <ForecastPanel />
</section>

<script lang="ts">
    import bcast from '@windy/broadcast';
    import { onDestroy, onMount } from 'svelte';

    import config from './pluginConfig';
    import ForecastPanel from './ui/ForecastPanel.svelte';

    const { title } = config;

    export const onopen = (_params: unknown) => {
        // Opened with URL params (routerPath) or a LatLon from the map context menu.
        // Data wiring lands with the v1.0 implementation.
    };

    onMount(() => {
        // Plugin mounted.
    });

    onDestroy(() => {
        // Plugin destroyed.
    });
</script>
