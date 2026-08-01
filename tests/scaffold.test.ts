import { describe, it, expect } from 'vitest';
import * as SunCalc from 'suncalc';

describe('toolchain scaffold', () => {
  it('vitest runs and suncalc types resolve', () => {
    const times = SunCalc.getTimes(new Date(2026, 0, 1), 32.0, 34.8);
    expect(times.sunrise).toBeInstanceOf(Date);
  });
});
