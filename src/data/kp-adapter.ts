// F-009 (v1.1) stub. Will call the NOAA SWPC KP forecast feed.
// Contract: resolves to the KP index (0–9), or null when the feed is
// unreachable, so the Night section shows "Aurora forecast unavailable"
// with a reduced-confidence badge instead of failing (AC-F009-02).
export async function fetchKpIndex(): Promise<number | null> {
  return null;
}
