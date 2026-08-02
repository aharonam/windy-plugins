/**
 * Compact UTC time label shared by the panel components. Point-local timezone
 * handling lands in Phase 4 (F-002 timeline); until then everything is UTC.
 */
export const fmtTimeUTC = (d: Date): string => `${d.toISOString().slice(11, 16)} UTC`;
