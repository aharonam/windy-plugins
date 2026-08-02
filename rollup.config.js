import { readFileSync } from 'node:fs';

import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import terser from '@rollup/plugin-terser';

import serve from 'rollup-plugin-serve';
import rollupSvelte from 'rollup-plugin-svelte';
import rollupSwc from 'rollup-plugin-swc3';
import rollupCleanup from 'rollup-plugin-cleanup';

import { less } from 'svelte-preprocess-less';
import sveltePreprocess from 'svelte-preprocess';

import { transformCodeToESMPlugin, keyPEM, certificatePEM } from '@windycom/plugin-devtools';

const useSourceMaps = true;

// --- Point Forecast API key injection -------------------------------------
// The key comes from the POINT_FORECAST_API_KEY environment variable, or from
// a gitignored `.env` file at the repo root (`POINT_FORECAST_API_KEY=...`).
// It is baked into the bundle at build time; it never lives in a tracked file.
// Watch mode reads the key once at startup — restart `npm start` after
// changing it.
const loadApiKey = () => {
    if (process.env.POINT_FORECAST_API_KEY) {
        return process.env.POINT_FORECAST_API_KEY;
    }
    try {
        const envFile = readFileSync('.env', 'utf8'); // cwd is the repo root under npm scripts
        const line = envFile.split('\n').find(l => l.startsWith('POINT_FORECAST_API_KEY='));
        return line ? line.slice('POINT_FORECAST_API_KEY='.length).trim() : '';
    } catch {
        return '';
    }
};

const apiKey = loadApiKey();
console.log(
    apiKey
        ? `EpicLight build: POINT_FORECAST_API_KEY loaded (${apiKey.length} chars)`
        : 'EpicLight build: no POINT_FORECAST_API_KEY in env or .env — the bundle will ship the placeholder (API calls disabled).',
);

const injectApiKeyPlugin = () => ({
    name: 'inject-api-key',
    transform(code, id) {
        if (id.endsWith('windy-api-key.ts')) {
            return {
                code: code.replace(
                    /(["'])__POINT_FORECAST_API_KEY__\1/,
                    JSON.stringify(apiKey),
                ),
                map: null,
            };
        }
        return null;
    },
});
// ---------------------------------------------------------------------------

export default {
    input: 'src/plugin.svelte',
    output: [
        {
            file: 'dist/plugin.js',
            format: 'module',
            sourcemap: true,
        },
        {
            file: 'dist/plugin.min.js',
            format: 'module',
            plugins: [rollupCleanup({ comments: 'none', extensions: ['ts'] }), terser()],
        },
    ],

    onwarn: () => {
        /* We disable all warning messages */
    },
    external: id => id.startsWith('@windy/'),
    watch: {
        include: ['src/**'],
        exclude: 'node_modules/**',
        clearScreen: false,
    },
    plugins: [
        rollupSvelte({
            emitCss: false,
            preprocess: {
                style: less({
                    sourceMap: false,
                    math: 'always',
                }),
                script: data => {
                    const preprocessed = sveltePreprocess({ sourceMap: useSourceMaps });
                    return preprocessed.script(data);
                },
            },
        }),
        rollupSwc({
            include: ['**/*.ts', '**/*.svelte'],
            sourceMaps: useSourceMaps,
        }),
        resolve({
            browser: true,
            mainFields: ['module', 'jsnext:main', 'main'],
            preferBuiltins: false,
            dedupe: ['svelte'],
        }),
        commonjs(),
        injectApiKeyPlugin(),
        transformCodeToESMPlugin(),
        process.env.SERVE !== 'false' &&
            serve({
                contentBase: 'dist',
                host: '0.0.0.0',
                port: 9999,
                headers: {
                    'Access-Control-Allow-Origin': '*',
                },
                https: {
                    key: keyPEM,
                    cert: certificatePEM,
                },
            }),
    ],
};
