/*
 * Swimmy Science — Tide Lab model
 *
 * Simplified equilibrium-tide teaching model for a 30-day lunar month.
 *   - The Moon's tide-making pull is stronger than the Sun's (Sun = 0.42 of Moon).
 *   - Spring tides happen at new and full moon, when Sun and Moon pull in line.
 *   - Neap tides happen at the quarter moons, when the pulls are at right angles.
 *   - Tidal cycle length: semidiurnal 12.42 h (2 highs/lows a day),
 *     diurnal 24.84 h (1 high/low a day), mixed is a blend with unequal highs.
 *   - The local bay is slightly shallow (+6% range) and the tide peaks arrive
 *     about 1.2 h after the ideal (equilibrium) peaks.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TideModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DAYS = 30;
  const HOURS = DAYS * 24;
  const LUNAR_MONTH = 29.5;       // days from new moon to new moon
  const SEMI_PERIOD = 12.42;      // hours, semidiurnal tide (M2)
  const TIDAL_DAY = 24.84;        // hours, lunar day
  const BASE_SPRING_RANGE = 3.2;  // metres at reference coast, bay 100%, mean Moon distance
  const SUN_RATIO = 0.42;         // Sun's tide-making pull compared with the Moon
  const SPRING_MAX = 1 + SUN_RATIO;
  const NEAP_RATIO = (1 - SUN_RATIO) / (1 + SUN_RATIO);
  const MOON_REF_KM = 384400;
  const MOON_MIN_KM = 356000;
  const MOON_MAX_KM = 406000;
  const SHALLOW_BOOST = 1.06;     // shallow bay lifts the measured range 6%
  const LAG_H = 1.2;              // measured tide peaks arrive 1.2 h late
  const DT_H = 0.25;              // sample every 15 minutes
  const STEPS = Math.round(HOURS / DT_H);
  const GRUNION_SPRING_MIN = 0.8; // grunion spawn near spring tides
  const GRUNION_NIGHT_START = 21; // local hour
  const GRUNION_NIGHT_END = 1;    // local hour after midnight

  const PHASES = [
    { id: 'new', name: 'New Moon', short: 'New' },
    { id: 'waxing-crescent', name: 'Waxing crescent', short: 'Waxing crescent' },
    { id: 'first-quarter', name: 'First quarter', short: 'First quarter' },
    { id: 'waxing-gibbous', name: 'Waxing gibbous', short: 'Waxing gibbous' },
    { id: 'full', name: 'Full Moon', short: 'Full' },
    { id: 'waning-gibbous', name: 'Waning gibbous', short: 'Waning gibbous' },
    { id: 'last-quarter', name: 'Last quarter', short: 'Last quarter' },
    { id: 'waning-crescent', name: 'Waning crescent', short: 'Waning crescent' }
  ];

  const PATTERNS = [
    { id: 'semidiurnal', name: 'Semidiurnal', note: 'Two equal highs and two equal lows each lunar day.' },
    { id: 'mixed', name: 'Mixed semidiurnal', note: 'Two highs and two lows each day, but with unequal heights.' },
    { id: 'diurnal', name: 'Diurnal', note: 'One high and one low each lunar day.' }
  ];

  function clamp(value, lo, hi) {
    return Math.min(hi, Math.max(lo, value));
  }

  function phaseIndexAt(p, day) {
    const start = p.moonPhase == null ? 0 : p.moonPhase;
    return (((start + (day / LUNAR_MONTH) * 8) % 8) + 8) % 8;
  }

  /** Sun-Moon elongation angle, radians. 0 = new moon, PI = full moon. */
  function elongationAt(p, tHours) {
    const start = 2 * Math.PI * ((p.moonPhase == null ? 0 : p.moonPhase) / 8);
    return start + (2 * Math.PI * tHours) / (24 * LUNAR_MONTH);
  }

  /** Combined spring/neap amplitude factor: 1 at spring, NEAP_RATIO at neap. */
  function springFactor(theta) {
    const combined = Math.sqrt(1 + SUN_RATIO * SUN_RATIO + 2 * SUN_RATIO * Math.cos(2 * theta));
    return clamp(combined / SPRING_MAX, 0, 1);
  }

  function moonPull(distanceKm) {
    const d = distanceKm == null ? MOON_REF_KM : distanceKm;
    return Math.pow(MOON_REF_KM / d, 3);
  }

  function springRange(p) {
    const bay = clamp(p.bay == null ? 100 : p.bay, 50, 150) / 100;
    return BASE_SPRING_RANGE * bay * moonPull(p.moonDist);
  }

  /** Height shape of the tide (about -1..1) for one pattern, with local lag. */
  function waveShape(tHours, pattern, lagHours) {
    const u = tHours - (lagHours == null ? LAG_H : lagHours);
    if (pattern === 'diurnal') return Math.cos((2 * Math.PI * u) / TIDAL_DAY);
    if (pattern === 'mixed') {
      return (0.72 * Math.cos((2 * Math.PI * u) / SEMI_PERIOD)
        + 0.34 * Math.cos((2 * Math.PI * u) / 23.93 + 0.4)
        + 0.14 * Math.cos((2 * Math.PI * u) / 25.82 + 1.1)) / 1.2;
    }
    return Math.cos((2 * Math.PI * u) / SEMI_PERIOD);
  }

  function normAngle(theta, mod) {
    return ((theta % mod) + mod) % mod;
  }

  /** Days until the next spring (targetMod 0) or neap (targetMod PI/2) alignment. */
  function daysToNext(theta0, targetMod) {
    const mod = Math.PI;
    const offset = normAngle(theta0 - targetMod, mod);
    const wait = offset < 1e-6 ? 0 : mod - offset;
    return ((wait + 1e-9) / (2 * Math.PI)) * LUNAR_MONTH;
  }

  function phaseIndexForDay(p, day) {
    return Math.floor(phaseIndexAt(p, day) + 1e-6) % 8;
  }

  function startTypeFor(factor) {
    if (factor >= 0.85) return 'spring';
    if (factor <= 0.55) return 'neap';
    return 'between';
  }

  /** Closed-form ideal prediction (no local lag, no shallow-water boost). */
  function computeIdeal(p) {
    const theta0 = elongationAt(p, 0);
    const factor0 = springFactor(theta0);
    const spring = springRange(p);
    const neap = spring * NEAP_RATIO;
    const initial = spring * factor0;
    const atSpring = factor0 >= 0.999;
    const springWait = daysToNext(theta0, 0);
    const firstSpring = atSpring ? 0 : (springWait >= LUNAR_MONTH ? 0 : springWait);
    const firstNeap = daysToNext(theta0, Math.PI / 2);
    const highsPerDay = (p.pattern === 'diurnal') ? 1 : 2;
    return {
      springRange: spring,
      neapRange: neap,
      maxRange: spring,
      minRange: neap,
      initialRange: initial,
      factor0: factor0,
      startType: startTypeFor(factor0),
      firstSpringDay: firstSpring,
      firstNeapDay: firstNeap >= LUNAR_MONTH ? null : firstNeap,
      highsPerDay: highsPerDay,
      highsUnequal: p.pattern === 'mixed',
      moonPull: moonPull(p.moonDist),
      moonDistance: p.moonDist == null ? MOON_REF_KM : p.moonDist,
      initialPhase: PHASES[(p.moonPhase == null ? 0 : p.moonPhase) % 8]
    };
  }

  /** Run a full 30-day simulation, sampled every 15 minutes. */
  function simulate(p) {
    const ideal = computeIdeal(p);
    const spring = ideal.springRange;
    const shallowSpring = spring * SHALLOW_BOOST;
    const samples = [];

    for (let i = 0; i <= STEPS; i++) {
      const t = i * DT_H;
      const day = t / 24;
      const theta = elongationAt(p, t);
      const factor = springFactor(theta);
      const half = 0.5 * shallowSpring * factor; // half of the local tidal range, m
      const w = waveShape(t, p.pattern);
      const level = half * w;
      const hour = t % 24;
      const phaseIdx = phaseIndexAt(p, day);
      samples.push({
        t: t,
        day: day,
        hour: hour,
        level: level,
        half: half,
        range: half * 2,
        factor: factor,
        phaseIndex: phaseIdx,
        phaseName: PHASES[Math.floor(phaseIdx + 1e-6) % 8].name
      });
    }

    // High and low tides from local peaks of the water level.
    const highs = [];
    const lows = [];
    for (let i = 1; i < samples.length - 1; i++) {
      const prev = samples[i - 1].level;
      const cur = samples[i].level;
      const next = samples[i + 1].level;
      const s = samples[i];
      if (cur > prev && cur >= next) {
        const night = s.hour >= GRUNION_NIGHT_START || s.hour < GRUNION_NIGHT_END;
        highs.push({
          t: s.t, day: s.day, hour: s.hour, level: cur, range: s.range,
          factor: s.factor, phaseIndex: s.phaseIndex, night: night,
          spawn: s.factor >= GRUNION_SPRING_MIN && night
        });
      } else if (cur < prev && cur <= next) {
        lows.push({ t: s.t, day: s.day, hour: s.hour, level: cur, range: s.range, factor: s.factor });
      }
    }

    let maxLevel = -Infinity;
    let minLevel = Infinity;
    let maxHigh = null;
    let minLow = null;
    highs.forEach(function (h) { if (h.level > maxLevel) { maxLevel = h.level; maxHigh = h; } });
    lows.forEach(function (l) { if (l.level < minLevel) { minLevel = l.level; minLow = l; } });
    if (!maxHigh) maxHigh = { day: 0, hour: 0, level: samples[0].level, t: 0, range: samples[0].range };
    if (!minLow) minLow = { day: 0, hour: 0, level: samples[0].level, t: 0, range: samples[0].range };

    let maxRange = 0;
    let minRange = Infinity;
    samples.forEach(function (s) {
      if (s.range > maxRange) maxRange = s.range;
      if (s.range < minRange) minRange = s.range;
    });

    // High tides in one full lunar day in the middle of the run (day 2).
    const winStart = 24 + 12;
    const winEnd = winStart + TIDAL_DAY;
    const winHighs = highs.filter(function (h) { return h.t >= winStart && h.t < winEnd; });
    let highSpread = 0;
    if (winHighs.length > 1) {
      let hi = -Infinity;
      let lo = Infinity;
      winHighs.forEach(function (h) { if (h.level > hi) hi = h.level; if (h.level < lo) lo = h.level; });
      highSpread = hi - lo;
    }

    const spawns = highs.filter(function (h) { return h.spawn; });
    const peakExposure = clamp(-minLevel / (0.5 * shallowSpring), 0, 1) * 100;

    return {
      params: p,
      samples: samples,
      ideal: ideal,
      highs: highs,
      lows: lows,
      metrics: {
        maxLevel: maxLevel,
        minLevel: minLevel,
        maxHigh: maxHigh,
        minLow: minLow,
        maxRange: maxRange,
        minRange: minRange,
        initialRange: samples[0].range,
        highsPerDayMeasured: winHighs.length,
        highSpread: highSpread,
        unequalHighs: highSpread >= 0.4,
        spawns: spawns,
        spawnCount: spawns.length,
        firstSpawnDay: spawns.length ? spawns[0].day : null,
        peakExposure: peakExposure,
        maxRangeVsIdeal: maxRange - ideal.maxRange
      }
    };
  }

  /** Sampled state at a fractional day for playback. */
  function sampleAt(sim, day) {
    const d = clamp(day, 0, DAYS);
    const pos = d * 24 / DT_H;
    const i = Math.floor(pos);
    const s0 = sim.samples[Math.max(0, Math.min(STEPS, i))];
    const s1 = sim.samples[Math.max(0, Math.min(STEPS, i + 1))];
    const f = pos - i;
    const prev = sim.samples[Math.max(0, Math.min(STEPS, i - 1))];
    const level = s0.level + (s1.level - s0.level) * f;
    const half = s0.half + (s1.half - s0.half) * f;
    const range = half * 2;
    return {
      t: s0.t + DT_H * f,
      day: d,
      hour: (s0.t + DT_H * f) % 24,
      level: level,
      half: half,
      range: range,
      factor: s0.factor + (s1.factor - s0.factor) * f,
      phaseIndex: s0.phaseIndex,
      rising: level >= prev.level
    };
  }

  return {
    DAYS: DAYS,
    HOURS: HOURS,
    LUNAR_MONTH: LUNAR_MONTH,
    SEMI_PERIOD: SEMI_PERIOD,
    TIDAL_DAY: TIDAL_DAY,
    BASE_SPRING_RANGE: BASE_SPRING_RANGE,
    SUN_RATIO: SUN_RATIO,
    NEAP_RATIO: NEAP_RATIO,
    MOON_REF_KM: MOON_REF_KM,
    MOON_MIN_KM: MOON_MIN_KM,
    MOON_MAX_KM: MOON_MAX_KM,
    SHALLOW_BOOST: SHALLOW_BOOST,
    LAG_H: LAG_H,
    GRUNION_SPRING_MIN: GRUNION_SPRING_MIN,
    PHASES: PHASES,
    PATTERNS: PATTERNS,
    clamp: clamp,
    elongationAt: elongationAt,
    springFactor: springFactor,
    moonPull: moonPull,
    springRange: springRange,
    waveShape: waveShape,
    phaseIndexAt: phaseIndexAt,
    phaseIndexForDay: phaseIndexForDay,
    computeIdeal: computeIdeal,
    simulate: simulate,
    sampleAt: sampleAt
  };
});
