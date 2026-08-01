// Minimal ambient types for the Windy plugin runtime.
// Best-effort scaffold: expand once the API spike (PRD §8 open questions)
// confirms which hooks and model fields are actually exposed.

/** Lifecycle hooks the Windy plugin loader calls on the plugin module. */
interface WindyPluginHooks {
  /** Called when the user opens the plugin pane. */
  onopen?(latlon: { lat: number; lon: number }): void;
  /** Called when the plugin pane is closed. */
  onclose?(): void;
}

/** Windy runtime namespace injected by windy.com. */
declare const W: {
  plugins?: Record<string, unknown>;
};
