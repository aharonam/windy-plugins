/**
 * SPIKE ONLY — remove after Phase 1 (see plan Phase 1).
 *
 * Minimal declarations for Windy runtime globals that the bundled
 * `@windycom/plugin-devtools` types do NOT declare.
 *
 * The devtools build (`transformCodeToESMPlugin`) rewrites static
 * `import x from '@windy/<mod>'` into `const x = W.<mod>`, so a global `W`
 * exists at runtime on windy.com. The point-forecast `plugin-data-loader`
 * module is not declared anywhere in the bundled types (only the tile
 * `dataLoader` is), so Probe A resolves it from `W` at runtime.
 */

interface WindyRuntimeGlobal {
    /** Windy's DI accessor documented in the historical API docs: `W.require('map')`. */
    require?: (moduleId: string) => unknown;
    [moduleId: string]: unknown;
}

interface Window {
    W?: WindyRuntimeGlobal;
}
