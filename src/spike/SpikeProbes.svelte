<!-- SPIKE ONLY — remove after Phase 1 (see plan Phase 1, tasks 1.2–1.4) -->
<section class="spike-probes">
    <h3>SPIKE PROBES — Phase 1, tasks 1.2–1.4 (temporary)</h3>
    <p class="spike-note">
        Diagnostic harness for windy.com/developer-mode. Each button runs its probe once per
        click; results render below and are also logged to the console. Errors are valid results.
    </p>

    <div class="spike-probe">
        <h4>Probe A — point forecast data (task 1.2)</h4>
        <p class="spike-desc">
            Loads <code>forecast</code> for 32.08, 34.78 with <code>gfs</code> then
            <code>iconEu</code> (sequential) and dumps the payload shape + body.
        </p>
        <button type="button" on:click={runA} disabled={busyA}>
            {busyA ? 'Running probe A…' : 'Run probe A (gfs + iconEu)'}
        </button>
        <button type="button" on:click={runA2} disabled={busyA2}>
            {busyA2 ? 'Running probe A2…' : 'Run probe A2 (round-2 discovery)'}
        </button>
        <pre class="spike-output">{outputA}</pre>
        <pre class="spike-output">{outputA2}</pre>
    </div>

    <div class="spike-probe">
        <h4>Probe B — interaction (task 1.3)</h4>
        <p class="spike-desc">
            Shows onopen params, store values (timestamp/product/overlay/level), picker state,
            and whether <code>store.set('timestamp', …)</code> sticks.
        </p>
        <button type="button" on:click={runB}>Read onopen params + store + picker</button>
        <button type="button" on:click={runB3} disabled={busyB3}>
            {busyB3 ? 'Setting…' : 'Set timestamp +1h (moves map time!)'}
        </button>
        <pre class="spike-output">{outputB}</pre>
        <pre class="spike-output">{outputB3}</pre>
    </div>

    <div class="spike-probe">
        <h4>Probe C — external network (task 1.4)</h4>
        <p class="spike-desc">
            Fetches the NOAA planetary K-index forecast feed and reports status / CORS / body.
        </p>
        <button type="button" on:click={runC} disabled={busyC}>
            {busyC ? 'Fetching…' : 'Fetch NOAA KP forecast'}
        </button>
        <pre class="spike-output">{outputC}</pre>
    </div>

    <div class="spike-probe">
        <h4>Probe D — Point Forecast API v2 (needs API key)</h4>
        <p class="spike-desc">
            POSTs to api.windy.com/api/point-forecast/v2 for gfs + iconEu with the full EpicLight
            parameter set. Paste a Point Forecast API key (provision at api.windy.com). The key is
            held in component state only — never logged, stored, or included in copy-all output.
        </p>
        <input
            type="password"
            placeholder="Point Forecast API key"
            bind:value={apiKey}
            autocomplete="off"
        />
        <button type="button" on:click={runD} disabled={busyD}>
            {busyD ? 'Fetching…' : 'Run probe D (gfs + iconEu)'}
        </button>
        <pre class="spike-output">{outputD}</pre>
    </div>

    <button type="button" class="spike-copy" on:click={copyAll}>Copy all results</button>
    <span class="spike-copy-status">{copyStatus}</span>
</section>

<script lang="ts">
    import { runProbeA, runProbeA2, runProbeB, runProbeC, runProbeD, runProbeStoreTimestamp } from './probes';

    let outputA = 'not run yet';
    let outputA2 = 'not run yet';
    let outputB = 'not run yet';
    let outputB3 = 'not run yet';
    let outputC = 'not run yet';
    let outputD = 'not run yet';
    let busyA = false;
    let busyA2 = false;
    let busyB3 = false;
    let busyC = false;
    let busyD = false;
    let apiKey = '';
    let copyStatus = '';

    // Probes are already failure-safe; this is a last-resort net so the
    // diagnostic UI can never take the plugin down.
    const guard = async (fn: () => Promise<string> | string): Promise<string> => {
        try {
            return await fn();
        } catch (err) {
            return `UNCAUGHT PROBE ERROR: ${err instanceof Error ? `${err.name}: ${err.message}` : String(err)}`;
        }
    };

    const runA = async () => {
        busyA = true;
        outputA = 'running…';
        outputA = await guard(runProbeA);
        busyA = false;
    };

    const runA2 = async () => {
        busyA2 = true;
        outputA2 = 'running…';
        outputA2 = await guard(runProbeA2);
        busyA2 = false;
    };

    const runB = async () => {
        outputB = await guard(runProbeB);
    };

    const runB3 = async () => {
        busyB3 = true;
        outputB3 = await guard(runProbeStoreTimestamp);
        busyB3 = false;
    };

    const runC = async () => {
        busyC = true;
        outputC = 'running…';
        outputC = await guard(runProbeC);
        busyC = false;
    };

    const runD = async () => {
        busyD = true;
        outputD = 'running…';
        outputD = await guard(() => runProbeD(apiKey));
        busyD = false;
    };

    const copyAll = async () => {
        const all = [
            '=== EpicLight spike probes (Phase 1, tasks 1.2–1.4) ===',
            '',
            '--- PROBE A (task 1.2) ---',
            outputA,
            '',
            '--- PROBE A2 (round-2 discovery) ---',
            outputA2,
            '',
            '--- PROBE B (task 1.3) ---',
            outputB,
            '',
            '--- PROBE B3 (timestamp set) ---',
            outputB3,
            '',
            '--- PROBE C (task 1.4) ---',
            outputC,
            '',
            '--- PROBE D (Point Forecast API v2) ---',
            outputD,
        ].join('\n');
        try {
            await navigator.clipboard.writeText(all);
            copyStatus = 'copied!';
        } catch (err) {
            copyStatus = 'clipboard failed — full output logged to console';
            console.log(`[spike] copy-all fallback:\n${all}`);
        }
        setTimeout(() => (copyStatus = ''), 3000);
    };
</script>

<style>
    .spike-probes {
        border: 2px dashed #d73a49;
        border-radius: 4px;
        margin: 6px;
        padding: 8px;
        font-size: 12px;
    }
    .spike-probes h3 {
        margin: 0 0 4px;
        color: #d73a49;
        font-size: 13px;
    }
    .spike-probe {
        margin-top: 10px;
    }
    .spike-probe h4 {
        margin: 0 0 4px;
        font-size: 12px;
    }
    .spike-note,
    .spike-desc {
        margin: 2px 0;
        opacity: 0.8;
    }
    .spike-probes button {
        margin: 2px 4px 2px 0;
        cursor: pointer;
    }
    .spike-output {
        max-height: 260px;
        overflow: auto;
        background: rgba(127, 127, 127, 0.15);
        padding: 6px;
        white-space: pre-wrap;
        word-break: break-word;
        font-size: 11px;
    }
    .spike-copy {
        margin-top: 10px;
    }
</style>
