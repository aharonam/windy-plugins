<div class="plugin__mobile-header">
    {title}
</div>
<section class="plugin__content">
    <div class="plugin__title plugin__title--chevron-back" on:click={() => bcast.emit('rqstOpen', 'menu')}>
        {title}
    </div>
    <!-- SPIKE ONLY — remove after Phase 1 (see plan Phase 1) -->
    <SpikeProbes />
    <!-- /SPIKE ONLY -->
    <ForecastPanel />
</section>

<script lang="ts">
    import bcast from '@windy/broadcast';
    import { onDestroy, onMount } from 'svelte';

    import config from './pluginConfig';
    import { POINT_FORECAST_API_KEY } from './data/windy-api-key';
    // SPIKE ONLY — remove after Phase 1 (see plan Phase 1)
    import SpikeProbes from './spike/SpikeProbes.svelte';
    import { setOnOpenParams } from './spike/probes';
    // /SPIKE ONLY
    import ForecastPanel from './ui/ForecastPanel.svelte';

    const { title } = config;

    export const onopen = (params: unknown) => {
        // Opened with URL params (routerPath) or a LatLon from the map context menu.
        // Data wiring lands with the v1.0 implementation.
        // SPIKE ONLY: capture params for Probe B (task 1.3).
        setOnOpenParams(params);
    };

    onMount(() => {
        // Developer-mode diagnostic: confirms the build-time key injection worked.
        const keySet =
            POINT_FORECAST_API_KEY && POINT_FORECAST_API_KEY !== '__POINT_FORECAST_API_KEY__';
        console.log(
            `EpicLight: Point Forecast API key ${keySet ? 'configured' : 'NOT configured (see README)'}`,
        );
    });

    onDestroy(() => {
        // Plugin destroyed.
    });
</script>
