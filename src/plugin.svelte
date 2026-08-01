<script context="module" lang="ts">
  // Windy plugin lifecycle hooks (see types/windy.d.ts).
  export const onopen: WindyPluginHooks['onopen'] = _latlon => {
    // Data wiring lands with the v1.0 implementation.
  };
  export const onclose: WindyPluginHooks['onclose'] = () => {};
</script>

<script lang="ts">
  import ForecastPanel from './ui/ForecastPanel.svelte';
</script>

<ForecastPanel />
