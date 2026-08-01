import * as SunCalc from 'suncalc';

export interface TimeRange {
  start: Date;
  end: Date;
}

export interface LightEvents {
  sunrise: Date | null;
  sunset: Date | null;
  /** Civil twilight start (morning) / end (evening). */
  dawn: Date | null;
  dusk: Date | null;
  goldenHourMorning: TimeRange | null;
  goldenHourEvening: TimeRange | null;
  blueHourMorning: TimeRange | null;
  blueHourEvening: TimeRange | null;
}

export interface MoonEvents {
  moonrise: Date | null;
  moonset: Date | null;
  /** Illuminated fraction, 0–1. */
  illumination: number;
}

/** Azimuths in radians, suncalc convention (south = 0, westward positive). */
export interface Azimuths {
  sun: number;
  moon: number;
}

/** suncalc returns Invalid Dates for events that do not occur (polar day/night). */
function valid(d: Date | null | undefined): Date | null {
  return d && !Number.isNaN(d.getTime()) ? d : null;
}

function range(a: Date | null, b: Date | null): TimeRange | null {
  return a && b ? { start: a, end: b } : null;
}

export function getLightEvents(lat: number, lon: number, date: Date): LightEvents {
  const t = SunCalc.getTimes(date, lat, lon);
  const sunrise = valid(t.sunrise);
  const sunset = valid(t.sunset);
  const dawn = valid(t.dawn);
  const dusk = valid(t.dusk);
  // TODO(calibrate): golden/blue hour boundaries use suncalc defaults (-6°);
  // verify against photographer conventions (blue hour ≈ -4° to -8°).
  return {
    sunrise,
    sunset,
    dawn,
    dusk,
    goldenHourMorning: range(sunrise, valid(t.goldenHourEnd)),
    goldenHourEvening: range(valid(t.goldenHour), sunset),
    blueHourMorning: range(dawn, sunrise),
    blueHourEvening: range(sunset, dusk),
  };
}

export function getMoonEvents(lat: number, lon: number, date: Date): MoonEvents {
  const times = SunCalc.getMoonTimes(date, lat, lon);
  const illumination = SunCalc.getMoonIllumination(date);
  return {
    moonrise: valid(times.rise),
    moonset: valid(times.set),
    illumination: illumination.fraction,
  };
}

export function getAzimuths(lat: number, lon: number, time: Date): Azimuths {
  return {
    sun: SunCalc.getPosition(time, lat, lon).azimuth,
    moon: SunCalc.getMoonPosition(time, lat, lon).azimuth,
  };
}
