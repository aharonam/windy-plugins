/**
 * SPIKE ONLY — remove after Phase 1 (see plan Phase 1, tasks 1.2–1.4).
 *
 * Probe logic for the developer-mode spike harness. Framework-free: each
 * probe returns a human-readable report string (also console.log'd) that
 * SpikeProbes.svelte renders into a <pre>. Every probe is failure-safe —
 * a caught and displayed error is a valid diagnostic result.
 *
 * Rate-limit discipline: nothing auto-runs; each function executes one probe
 * per button click, with sequential awaits (well under the ~3 req/s guidance).
 *
 * Data-loader resolution note (task 1.2): the bundled
 * `@windycom/plugin-devtools` types declare NO point-forecast loader module —
 * only `@windy/dataLoader`, which is the TILE loader for the rendering engine
 * (types/client/dataLoader.d.ts). Historical Windy API docs describe
 * `import pluginDataLoader from '@windy/plugins/plugin-data-loader'` where the
 * default export is a factory: `const load = pluginDataLoader({ key, plugin })`
 * and `load('forecast', { lat, lon, model })` → Promise<{ status, data }>.
 * Because the devtools build rewrites static `@windy/*` imports into `W.<mod>`
 * globals, we resolve the loader from the runtime `W` global, trying the
 * documented ids in sequence and reporting the outcome of every attempt.
 */

import store from '@windy/store';

const PROBE_POINT = { lat: 32.08, lon: 34.78 } as const;
const PROBE_MODELS = ['gfs', 'iconEu'] as const;
const KP_FORECAST_URL =
    'https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json';
const MAX_DUMP_CHARS = 30_000;
const MAX_SHAPE_KEYS = 40;

// ---------------------------------------------------------------------------
// onopen params capture (Probe B / task 1.3)
// ---------------------------------------------------------------------------

let onOpenParams: unknown;
let onOpenCallCount = 0;

/** SPIKE ONLY. Called from the exported `onopen` in plugin.svelte. */
export const setOnOpenParams = (params: unknown): void => {
    onOpenParams = params;
    onOpenCallCount += 1;
};

// ---------------------------------------------------------------------------
// reporting helpers
// ---------------------------------------------------------------------------

const errText = (err: unknown): string =>
    err instanceof Error ? `${err.name}: ${err.message}` : String(err);

const safeStringify = (value: unknown, maxChars = MAX_DUMP_CHARS): string => {
    const seen = new WeakSet<object>();
    let out: string | undefined;
    try {
        out = JSON.stringify(
            value,
            (_key, val: unknown) => {
                if (typeof val === 'bigint') {
                    return `${val}n`;
                }
                if (typeof val === 'function') {
                    return `[Function ${(val as { name?: string }).name || 'anonymous'}]`;
                }
                if (typeof val === 'object' && val !== null) {
                    if (seen.has(val)) {
                        return '[Circular]';
                    }
                    seen.add(val);
                }
                return val;
            },
            2,
        );
    } catch (err) {
        return `[stringify failed: ${errText(err)}]`;
    }
    if (out === undefined) {
        return String(value);
    }
    return out.length > maxChars
        ? `${out.slice(0, maxChars)}\n… [truncated at ${maxChars} of ${out.length} chars — full object in console]`
        : out;
};

/** Compact structural summary: types, array lengths, object keys. */
const describeShape = (value: unknown, depth: number): string => {
    if (value === null) {
        return 'null';
    }
    if (value === undefined) {
        return 'undefined';
    }
    if (Array.isArray(value)) {
        if (depth <= 0 || value.length === 0) {
            return `Array(${value.length})`;
        }
        return `Array(${value.length})<${describeShape(value[0], depth - 1)}>`;
    }
    if (typeof value === 'object') {
        if (depth <= 0) {
            return '{…}';
        }
        const record = value as Record<string, unknown>;
        const keys = Object.keys(record);
        const shown = keys
            .slice(0, MAX_SHAPE_KEYS)
            .map(k => `${k}: ${describeShape(record[k], depth - 1)}`)
            .join(', ');
        const more =
            keys.length > MAX_SHAPE_KEYS ? `, … +${keys.length - MAX_SHAPE_KEYS} keys` : '';
        return `{ ${shown}${more} }`;
    }
    return typeof value;
};

// ---------------------------------------------------------------------------
// Probe A — point forecast data (task 1.2)
// ---------------------------------------------------------------------------

type LoadFn = (type: string, options: unknown) => Promise<unknown>;

/**
 * Runtime dynamic import that neither rollup nor TS can resolve at build
 * time; resolution happens inside the windy.com runtime. May be blocked by
 * CSP or fail on bare specifiers — that failure is itself a diagnostic.
 */
const runtimeImport = (specifier: string): Promise<unknown> =>
    (new Function('s', 'return import(s)') as (s: string) => Promise<unknown>)(specifier);

const resolveDataLoaderModule = async (log: string[]): Promise<unknown> => {
    const W = typeof window !== 'undefined' ? window.W : undefined;
    if (!W) {
        log.push('✗ global `W` not found — are we really running inside windy.com?');
    } else {
        const wKeys = Object.keys(W);
        log.push(`✓ global \`W\` found (${wKeys.length} keys)`);
        const interesting = wKeys.filter(k => /load|forecast|data/i.test(k));
        log.push(`  W keys matching /load|forecast|data/i: ${interesting.join(', ') || '(none)'}`);

        const attempts: Array<[string, () => unknown]> = [
            ["W.require('plugin-data-loader')", () => W.require?.('plugin-data-loader')],
            ["W['plugin-data-loader']", () => W['plugin-data-loader']],
            ["W['plugins/plugin-data-loader']", () => W['plugins/plugin-data-loader']],
            [
                "W.plugins?.['plugin-data-loader']",
                () => (W.plugins as Record<string, unknown> | undefined)?.['plugin-data-loader'],
            ],
            [
                "W.plugins?.['pluginDataLoader']",
                () => (W.plugins as Record<string, unknown> | undefined)?.['pluginDataLoader'],
            ],
        ];
        for (const [label, attempt] of attempts) {
            try {
                const mod = attempt();
                if (mod) {
                    log.push(`✓ ${label} → ${typeof mod}`);
                    return mod;
                }
                log.push(`✗ ${label} → ${String(mod)}`);
            } catch (err) {
                log.push(`✗ ${label} threw ${errText(err)}`);
            }
        }
    }

    for (const specifier of ['@windy/plugins/plugin-data-loader', '@plugins/plugin-data-loader']) {
        try {
            const mod = await runtimeImport(specifier);
            log.push(`✓ import('${specifier}') → ${typeof mod}`);
            return mod;
        } catch (err) {
            log.push(`✗ import('${specifier}') threw ${errText(err)}`);
        }
    }
    return undefined;
};

const buildLoadFn = (mod: unknown, log: string[]): LoadFn | undefined => {
    const directLoad = (mod as { load?: unknown } | null)?.load;
    const factory =
        typeof mod === 'function'
            ? mod
            : typeof (mod as { default?: unknown } | null)?.default === 'function'
              ? ((mod as { default: unknown }).default as (...args: unknown[]) => unknown)
              : undefined;

    if (!factory) {
        if (typeof directLoad === 'function') {
            log.push('✓ module exposes .load directly — using it');
            return directLoad as LoadFn;
        }
        log.push(`✗ no factory function found on module; shape: ${describeShape(mod, 2)}`);
        return undefined;
    }

    // Documented usage: pluginDataLoader({ key, plugin }) → load.
    // We have no backend API key; an auth failure here is a valid result.
    const factoryArgs: Array<{ label: string; args: unknown[] }> = [
        {
            label: 'factory({ key: "", plugin: "windy-plugin-epiclight" })',
            args: [{ key: '', plugin: 'windy-plugin-epiclight' }],
        },
        { label: 'factory()', args: [] },
    ];
    for (const { label, args } of factoryArgs) {
        try {
            const instance = (factory as (...a: unknown[]) => unknown)(...args);
            if (typeof instance === 'function') {
                log.push(`✓ ${label} returned a load function`);
                return instance as LoadFn;
            }
            const innerLoad = (instance as { load?: unknown } | null)?.load;
            if (typeof innerLoad === 'function') {
                log.push(`✓ ${label} returned an object with .load`);
                return innerLoad as LoadFn;
            }
            log.push(`✗ ${label} returned ${describeShape(instance, 1)}`);
        } catch (err) {
            log.push(`✗ ${label} threw ${errText(err)}`);
        }
    }
    return undefined;
};

export const runProbeA = async (): Promise<string> => {
    const log: string[] = [
        `PROBE A — point forecast data (task 1.2) @ ${new Date().toISOString()}`,
        `point: lat ${PROBE_POINT.lat}, lon ${PROBE_POINT.lon}; models: ${PROBE_MODELS.join(', ')} (sequential awaits)`,
        '',
        '-- resolving plugin-data-loader --',
    ];
    try {
        const mod = await resolveDataLoaderModule(log);
        if (!mod) {
            log.push('', 'RESULT: data-loader module NOT FOUND via any known path.');
        } else {
            log.push('', '-- building load() --');
            const load = buildLoadFn(mod, log);
            if (!load) {
                log.push('RESULT: module found, but no usable load() — see shape above.');
            } else {
                for (const model of PROBE_MODELS) {
                    log.push('', `-- load('forecast', { lat, lon, model: '${model}' }) --`);
                    try {
                        const result = (await load('forecast', {
                            ...PROBE_POINT,
                            model,
                        })) as { status?: unknown; data?: unknown };
                        console.log(`[spike probe A] ${model} FULL result:`, result);
                        log.push(`status: ${safeStringify(result?.status)}`);
                        log.push(`shape: ${describeShape(result, 4)}`);
                        log.push('payload dump (truncated; FULL object in console):');
                        log.push(safeStringify(result));
                    } catch (err) {
                        console.warn(`[spike probe A] ${model} load failed:`, err);
                        log.push(`✗ ${model} load failed: ${errText(err)}`);
                        const responseText = (err as { responseText?: unknown } | null)
                            ?.responseText;
                        if (responseText) {
                            log.push(`  responseText: ${String(responseText).slice(0, 500)}`);
                        }
                    }
                }
            }
        }
    } catch (err) {
        log.push(`✗ unexpected probe failure: ${errText(err)}`);
    }
    const report = log.join('\n');
    console.log(`[spike probe A] report:\n${report}`);
    return report;
};

// ---------------------------------------------------------------------------
// Probe B — interaction (task 1.3)
// ---------------------------------------------------------------------------

interface PickerDotLike {
    lat?: number | null;
    lon?: number | null;
    getLatLon?: () => unknown;
}

export const runProbeB = (): string => {
    const log: string[] = [`PROBE B — interaction (task 1.3) @ ${new Date().toISOString()}`, ''];

    log.push('-- 1) params received by plugin onopen --');
    if (onOpenCallCount === 0) {
        log.push(
            'onopen has NOT fired yet. Open the plugin via the map context menu or a /epiclight/:lat/:lon URL, then re-run.',
        );
    } else {
        log.push(`onopen fired ${onOpenCallCount}×; latest params:`);
        log.push(safeStringify(onOpenParams));
    }

    log.push('', '-- 2) @windy/store current values --');
    try {
        const ts = store.get('timestamp');
        log.push(`timestamp: ${ts} (${new Date(ts).toISOString()})`);
    } catch (err) {
        log.push(`✗ store.get('timestamp'): ${errText(err)}`);
    }
    for (const key of ['product', 'overlay', 'level'] as const) {
        try {
            log.push(`${key}: ${safeStringify(store.get(key))}`);
        } catch (err) {
            log.push(`✗ store.get('${key}'): ${errText(err)}`);
        }
    }
    try {
        // getAllowed is documented in the API docs but NOT declared in the
        // bundled store.d.ts — probe for it at runtime.
        const getAllowed = (store as unknown as { getAllowed?: (k: string) => unknown })
            .getAllowed;
        log.push(
            getAllowed
                ? `getAllowed('product'): ${safeStringify(getAllowed.call(store, 'product'))}`
                : "getAllowed: not exposed on store (matches bundled types, which don't declare it)",
        );
    } catch (err) {
        log.push(`✗ getAllowed('product'): ${errText(err)}`);
    }

    log.push('', '-- 3) picker module (via runtime W global) --');
    // NB: the bundled types declare `@windy/picker` with named exports
    // `emitter` and `pickerDot` — no default `picker.getParams()` anymore.
    // Resolved loosely here so a missing module can't crash the plugin.
    const picker = window.W?.picker as Record<string, unknown> | undefined;
    if (!picker) {
        log.push('✗ W.picker not available');
    } else {
        log.push(`W.picker keys: ${Object.keys(picker).join(', ') || '(none)'}`);
        const dot = picker.pickerDot as PickerDotLike | undefined;
        try {
            log.push(`pickerDot.lat / .lon: ${String(dot?.lat)} / ${String(dot?.lon)}`);
            log.push(`pickerDot.getLatLon(): ${safeStringify(dot?.getLatLon?.())}`);
        } catch (err) {
            log.push(`✗ pickerDot read failed: ${errText(err)}`);
        }
    }

    log.push('', '(store.set timestamp check is the separate "+1h" button — it moves the map time.)');
    const report = log.join('\n');
    console.log(`[spike probe B] report:\n${report}`);
    return report;
};

export const runProbeStoreTimestamp = async (): Promise<string> => {
    const log: string[] = [
        `PROBE B3 — store.set('timestamp', +1h) @ ${new Date().toISOString()}`,
    ];
    try {
        const before = store.get('timestamp');
        const target = before + 3_600_000;
        log.push(`before:    ${before} (${new Date(before).toISOString()})`);
        log.push(`setting:   ${target} (${new Date(target).toISOString()})`);
        const ret = await Promise.resolve(store.set('timestamp', target));
        log.push(`set() returned: ${safeStringify(ret)}`);
        const after = store.get('timestamp');
        log.push(`read back: ${after} (${new Date(after).toISOString()})`);
        log.push(
            after === target
                ? '✓ store.set on timestamp WORKS (+1h applied to the map)'
                : '✗ value did not stick — set was rejected or clamped to the dataset range',
        );
    } catch (err) {
        log.push(`✗ failed: ${errText(err)}`);
    }
    const report = log.join('\n');
    console.log(`[spike probe B3] report:\n${report}`);
    return report;
};

// ---------------------------------------------------------------------------
// Probe C — external network (task 1.4)
// ---------------------------------------------------------------------------

export const runProbeC = async (): Promise<string> => {
    const log: string[] = [
        `PROBE C — external network (task 1.4) @ ${new Date().toISOString()}`,
        `GET ${KP_FORECAST_URL}`,
    ];
    try {
        const res = await fetch(KP_FORECAST_URL);
        log.push(`HTTP status: ${res.status} ${res.statusText} (ok: ${res.ok})`);
        log.push(`content-type: ${res.headers.get('content-type')}`);
        log.push('CORS: fetch resolved → the origin allows cross-origin reads from windy.com');
        const text = await res.text();
        log.push(`body length: ${text.length} chars`);
        log.push(`first 200 chars:\n${text.slice(0, 200)}`);
    } catch (err) {
        log.push('✗ fetch threw (likely CORS block or network failure):');
        log.push(errText(err));
    }
    const report = log.join('\n');
    console.log(`[spike probe C] report:\n${report}`);
    return report;
};
