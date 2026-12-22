/*
 * Swimmy Science — Reef Lab model
 *
 * Simplified teaching model for coral bleaching and ocean acidification.
 * A season is 8 weeks, advanced in daily steps.
 * Teacher-friendly rules:
 *   - SSTA = sea temperature - normal summer temperature (27 °C).
 *   - DHW (degree heating weeks) builds when water is more than 1 °C above normal.
 *   - 4 DHW -> about 50% zooxanthellae lost (bleached). 8 DHW -> dead.
 *   - Water flow cools coral a little (up to 0.4 °C at full flow).
 *   - Strong sunlight makes heat loss worse; dim sunlight makes it gentler.
 *   - CO2 lowers pH. Lower pH slows calcification and weakens shells.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ReefModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const NORMAL_TEMP = 27.0;       // normal summer sea temperature, °C
  const BLEACH_THRESHOLD = 1.0;   // °C above normal where heat stress starts
  const WEEKS = 8;
  const DAYS = WEEKS * 7;
  const LOSS_PER_DHW = 12.5;      // % zooxanthellae lost per degree heating week
  const BLEACH_DHW = 4;           // 4 DHW -> 50% lost -> bleached
  const DEATH_DHW = 8;            // 8 DHW -> 100% lost -> dead
  const FLOW_RELIEF_MAX = 0.4;    // °C of heat relief at 100% flow
  const STRESS_Z = 70;            // below this zooxanthellae level -> stressed
  const BLEACH_Z = 50;            // at or below this -> bleached
  const PH_AT_280 = 8.17;         // pH at pre-industrial CO2
  const PH_SLOPE = 0.416;         // pH drop per factor of 10 rise in CO2
  const CALC_PH_ZERO = 7.6;       // pH where calcification stops

  const STATUS_LABEL = {
    thriving: 'THRIVING',
    stressed: 'STRESSED',
    bleached: 'BLEACHED',
    dead: 'DEAD'
  };

  function clamp(value, lo, hi) {
    return Math.min(hi, Math.max(lo, value));
  }

  /** Simple CO2 -> pH curve fitted to 280 ppm -> 8.17, 420 -> 8.10, 1000 -> 7.94. */
  function pHAt(co2) {
    return PH_AT_280 - PH_SLOPE * Math.log10(co2 / 280);
  }

  /** Calcification as a share (0..1) of the pre-industrial healthy rate. */
  function calcFactor(pH) {
    return clamp((pH - CALC_PH_ZERO) / (PH_AT_280 - CALC_PH_ZERO), 0, 1);
  }

  /** Shell condition as a share (0..1). Full at pH 8.10 and above, zero at 7.75. */
  function shellFactor(pH) {
    return clamp((pH - 7.75) / (8.10 - 7.75), 0, 1);
  }

  /** Extra heat loss from sunlight above 100%; gentler loss below 100%. */
  function lightFactor(sun) {
    return sun <= 100 ? 0.75 + 0.25 * sun / 100 : 1 + 0.01 * (sun - 100);
  }

  function statusFor(minZ, dead) {
    if (dead) return 'dead';
    if (minZ <= BLEACH_Z) return 'bleached';
    if (minZ < STRESS_Z) return 'stressed';
    return 'thriving';
  }

  /**
   * Closed-form ideal prediction with no extra factors:
   * no flow relief, no light stress, no recovery.
   */
  function computeIdeal(p) {
    const ssta = p.temp - NORMAL_TEMP;
    const ph = pHAt(p.co2);
    const excess = Math.max(0, ssta - BLEACH_THRESHOLD);
    const dhwEnd = WEEKS * excess;
    const minZ = clamp(100 - LOSS_PER_DHW * dhwEnd, 0, 100);
    const dead = excess > 0 && dhwEnd >= DEATH_DHW;
    const bleachWeek = excess > 0 && BLEACH_DHW / excess <= WEEKS ? BLEACH_DHW / excess : null;
    const deathWeek = excess > 0 && DEATH_DHW / excess <= WEEKS ? DEATH_DHW / excess : null;
    return {
      ssta: ssta,
      ph: ph,
      dhwEnd: dhwEnd,
      minZ: minZ,
      dead: dead,
      bleachWeek: bleachWeek,
      deathWeek: deathWeek,
      calc: calcFactor(ph) * 100,
      shell: shellFactor(ph) * 100,
      status: statusFor(minZ, dead)
    };
  }

  /** Run a full season day by day. */
  function simulate(p) {
    const ssta = p.temp - NORMAL_TEMP;
    const ph = pHAt(p.co2);
    const cb = calcFactor(ph);
    const shell = shellFactor(ph) * 100;
    const flowK = clamp(p.flow, 0, 100) / 100;
    const foodK = clamp(p.food == null ? 100 : p.food, 0, 150) / 100;
    const runoffK = clamp(p.runoff == null ? 0 : p.runoff, 0, 100) / 100;
    const sunK = clamp(p.sun == null ? 100 : p.sun, 0, 200);
    const relief = FLOW_RELIEF_MAX * flowK;
    const sstaEff = ssta - relief;
    const excess = Math.max(0, sstaEff - BLEACH_THRESHOLD);
    const dhwRate = excess / 7;
    const lmul = lightFactor(sunK);
    const stressed = excess > 0;
    const recRate = 1.6 * (0.45 + 0.55 * flowK) * (0.6 + 0.4 * Math.min(foodK, 1.5));

    let z = 100;
    let h = 100;
    let a = 5;
    let dhw = 0;
    let dead = false;
    let deathDay = null;
    let bleachDay = null;
    const samples = [];

    function snapshot(day) {
      const cover = dead ? 0 : h;
      const calc = dead ? 0 : cb * 100 * (z / 100);
      const sample = {
        day: day,
        week: day / 7,
        ssta: ssta,
        sstaEff: sstaEff,
        dhw: dhw,
        z: z,
        h: h,
        cover: cover,
        turf: a,
        calc: calc,
        ph: ph,
        shell: shell,
        dead: dead,
        excess: stressed
      };
      samples.push(sample);
      return sample;
    }

    snapshot(0);

    for (let day = 1; day <= DAYS; day++) {
      dhw += dhwRate;
      if (!dead) {
        if (stressed) {
          const zBefore = z;
          const loss = LOSS_PER_DHW * lmul * dhwRate;
          const prev = z;
          z = Math.max(0, z - loss);
          // Interpolate the moment the coral crosses the bleaching line or dies,
          // so the Textbook preset matches the ideal week exactly.
          if (bleachDay == null && z <= BLEACH_Z && loss > 0) {
            bleachDay = (day - 1) + Math.max(0, (zBefore - BLEACH_Z) / loss);
          }
          if (z <= 0.001 && loss > 0) {
            deathDay = (day - 1) + prev / loss;
            dead = true;
            z = 0;
            h = 0;
          }
        } else {
          const turfSlow = 1 - clamp(a / 250, 0, 0.4);
          z = Math.min(100, z + recRate * turfSlow);
        }
        if (z < 20) h = Math.max(0, h - 8);
        else h = Math.min(100, h + 2);
        if (!dead && h <= 0) {
          dead = true;
          deathDay = day;
          z = 0;
          h = 0;
          if (bleachDay == null) bleachDay = day;
        }
        const open = dead ? 1 : (z < BLEACH_Z ? 0.5 : 0.06);
        a = Math.min(100, a + (0.1 + 0.9 * runoffK) * open * (1 - a / 100));
      } else {
        a = Math.min(100, a + (0.1 + 0.9 * runoffK) * (1 - a / 100));
      }
      snapshot(day);
    }

    let minZ = 100;
    let minZDay = 0;
    for (let i = 0; i < samples.length; i++) {
      if (samples[i].z < minZ) {
        minZ = samples[i].z;
        minZDay = samples[i].day;
      }
    }
    if (dead && deathDay != null) {
      // The coral hits zero at the interpolated death moment.
      minZ = 0;
      minZDay = deathDay;
    }
    const last = samples[samples.length - 1];
    const ideal = computeIdeal(p);

    return {
      params: p,
      samples: samples,
      ideal: ideal,
      minZ: minZ,
      minZDay: minZDay,
      endZ: last.z,
      endCalc: last.calc,
      endCover: last.cover,
      endTurf: last.turf,
      peakDhw: dhw,
      bleachDay: bleachDay,
      deathDay: deathDay,
      status: statusFor(minZ, dead),
      ph: ph,
      shell: shell,
      idealGap: ideal.minZ - minZ
    };
  }

  /** State at a fractional day, interpolated for smooth playback. */
  function sampleAt(sim, day) {
    const d = clamp(day, 0, DAYS);
    const i = Math.floor(d);
    const s0 = sim.samples[i];
    const s1 = sim.samples[Math.min(DAYS, i + 1)];
    const t = d - i;
    if (t === 0 || s0 === s1) return s0;
    return {
      day: d,
      week: d / 7,
      ssta: s0.ssta,
      sstaEff: s0.sstaEff,
      dhw: s0.dhw + (s1.dhw - s0.dhw) * t,
      z: s0.z + (s1.z - s0.z) * t,
      h: s0.h + (s1.h - s0.h) * t,
      cover: s0.cover + (s1.cover - s0.cover) * t,
      turf: s0.turf + (s1.turf - s0.turf) * t,
      calc: s0.calc + (s1.calc - s0.calc) * t,
      ph: s0.ph,
      shell: s0.shell,
      dead: s0.dead,
      excess: s0.excess
    };
  }

  return {
    NORMAL_TEMP: NORMAL_TEMP,
    BLEACH_THRESHOLD: BLEACH_THRESHOLD,
    WEEKS: WEEKS,
    DAYS: DAYS,
    LOSS_PER_DHW: LOSS_PER_DHW,
    BLEACH_DHW: BLEACH_DHW,
    DEATH_DHW: DEATH_DHW,
    FLOW_RELIEF_MAX: FLOW_RELIEF_MAX,
    STRESS_Z: STRESS_Z,
    BLEACH_Z: BLEACH_Z,
    STATUS_LABEL: STATUS_LABEL,
    clamp: clamp,
    pHAt: pHAt,
    calcFactor: calcFactor,
    shellFactor: shellFactor,
    lightFactor: lightFactor,
    statusFor: statusFor,
    computeIdeal: computeIdeal,
    simulate: simulate,
    sampleAt: sampleAt
  };
});
