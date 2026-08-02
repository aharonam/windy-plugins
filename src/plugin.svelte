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
    import { singleclick } from '@windy/singleclick';
    import { onDestroy, onMount } from 'svelte';

    import config from './pluginConfig';
    import { POINT_FORECAST_API_KEY } from './data/windy-api-key';
    import ForecastPanel from './ui/ForecastPanel.svelte';
    import { loadPoint } from './ui/panel-store';

    const { title } = config;

    // Singleclick payload extends LatLon with pixel coords + source; we only
    // need the coordinates.
    const handleMapClick = (ev: { lat: number; lon: number }) => {
        void loadPoint(ev.lat, ev.lon);
    };

    export const onopen = (params: unknown) => {
        // Context-menu open carries a LatLon-like object → load the same forecast.
        const p = params as { lat?: unknown; lon?: unknown } | null | undefined;
        if (p && typeof p.lat === 'number' && typeof p.lon === 'number') {
            void loadPoint(p.lat, p.lon);
        }
    };

    onMount(() => {
        // Developer-mode diagnostic: confirms the build-time key injection worked.
        const keySet =
            POINT_FORECAST_API_KEY && POINT_FORECAST_API_KEY !== '__POINT_FORECAST_API_KEY__';
        console.log(
            `EpicLight: Point Forecast API key ${keySet ? 'configured' : 'NOT configured (see README)'}`,
        );
        // Map clicks route to the opened plugin under its ident (spike §3).
        singleclick.on('windy-plugin-epiclight', handleMapClick);
    });

    onDestroy(() => {
        singleclick.off('windy-plugin-epiclight', handleMapClick);
    });
</script>
