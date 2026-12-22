/*
 * Swimmy Science — Dive Lab model
 *
 * Two stages share one pure teaching model:
 *   1. Density dive: a 10 L probe with hull + ballast sinks through a two-layer
 *      ocean (warm mixed layer, thermocline, cold deep water). Water density and
 *      pressure are computed from temperature, salinity and depth.
 *   2. Currents: wind, hemisphere and coast shape Ekman transport, upwelling,
 *      downwelling and a phytoplankton bloom over 24 hours.
 *
 * Simplified for study, not for real dive planning.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DiveModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const G = 9.81;                    // m/s^2
  const P0 = 101325;                 // Pa, 1 atm
  const ATM_PA = 101325;             // Pa per atm
  const PSI_PA = 6894.757;           // Pa per psi
  const HULL_MASS = 9.8;             // kg, probe hull with no ballast
  const PROBE_VOLUME = 0.010;        // m^3 = 10 L
  const THERMO_WIDTH = 60;           // m, thickness of the thermocline
  const DEEP_TEMP = 4;               // °C, deep ocean water
  const MAX_T = 45;                  // s of dive time simulated
  const DT = 0.05;                   // s per physics step
  const TAU = 0.8;                   // s, velocity follows terminal speed
  const SPEED_K = 2.2;               // (m/s) per (kg/m^3) density difference, arcade scale
  const SAMPLE_DT = 0.25;            // s between timeline samples

  const CURRENT_HOURS = 24;
  const CURRENT_RAMP = 5;            // h, how fast upwelling builds
  const START_SST = 26;              // °C, starting sea surface temperature
  const UPWELL_COOL = 6;             // °C drop at full upwelling
  const DOWNWELL_WARM = 1.5;         // °C rise at full downwelling
  const CURRENT_PCT = 0.03;          // surface current is about 3% of wind speed

  const DENSITY_DEFAULTS = { stage: 'density', temp: 20, sal: 35, ballast: 0.65, floor: 250, thermo: 60 };
  const CURRENTS_DEFAULTS = { stage: 'currents', wind: 12, hemisphere: 'north', coast: 'west', toward: 'south' };

  const OUTCOME_LABEL = {
    floor: 'FLOOR REACHED',
    hover: 'HELD MID-WATER',
    surface: 'FLOATED',
    still: 'STILL SINKING',
    upwelling: 'UPWELLING',
    downwelling: 'DOWNWELLING',
    calm: 'CALM'
  };

  function clamp(value, lo, hi) {
    return Math.min(hi, Math.max(lo, value));
  }

  /* ---------- density dive ---------- */

  /** Simple seawater density: about 1000 + 0.8 * salinity - 0.25 * (T - 4) kg/m^3. */
  function waterDensity(temp, salinity) {
    return 1000 + 0.8 * salinity - 0.25 * (temp - 4);
  }

  /** Temperature at a depth: warm mixed layer, thermocline, cold deep water. */
  function tempAtDepth(depth, tempSurface, thermoTop) {
    if (depth <= thermoTop) return tempSurface;
    if (depth >= thermoTop + THERMO_WIDTH) return DEEP_TEMP;
    const f = (depth - thermoTop) / THERMO_WIDTH;
    return tempSurface + (DEEP_TEMP - tempSurface) * f;
  }

  function waterDensityAt(depth, p) {
    return waterDensity(tempAtDepth(Math.max(0, depth), p.temp, p.thermo), p.sal);
  }

  /** Absolute pressure in Pa at a depth: P0 + g * integral of density dy. */
  function pressureAt(depth, p) {
    const d = Math.max(0, depth);
    const steps = Math.max(1, Math.ceil(d));
    const h = d / steps;
    let integral = 0;
    for (let i = 0; i < steps; i++) {
      integral += waterDensityAt((i + 0.5) * h, p) * h;
    }
    return P0 + G * integral;
  }

  function paToAtm(pa) {
    return pa / ATM_PA;
  }

  function paToPsi(pa) {
    return pa / PSI_PA;
  }

  /** Ideal prediction: ignores the colder, denser deep layer. */
  function computeIdeal(p) {
    const probeMass = HULL_MASS + p.ballast;
    const probeDensity = probeMass / PROBE_VOLUME;
    const rhoSurface = waterDensity(p.temp, p.sal);
    const rhoDeep = waterDensity(DEEP_TEMP, p.sal);
    const diff = probeDensity - rhoSurface;
    const outcome = diff > 0.5 ? 'floor' : 'surface';
    const depth = outcome === 'floor' ? p.floor : 0;
    const idealPa = P0 + rhoSurface * G * p.floor;
    const idealDepthPa = P0 + rhoSurface * G * depth;
    return {
      probeMass: probeMass,
      probeDensity: probeDensity,
      rhoSurface: rhoSurface,
      rhoDeep: rhoDeep,
      outcome: outcome,
      depth: depth,
      reachesFloor: outcome === 'floor',
      pressureAtm: idealDepthPa / ATM_PA,
      pressurePsi: idealDepthPa / PSI_PA,
      floorPressureAtm: idealPa / ATM_PA,
      floorPressurePsi: idealPa / PSI_PA
    };
  }

  /** Full dive simulation with buoyancy, drag and the density profile. */
  function simulateDive(p) {
    const ideal = computeIdeal(p);
    const probeDensity = ideal.probeDensity;
    const floor = p.floor;
    const samples = [];
    let y = 0;
    let v = 0;
    let t = 0;
    let outcome = null;
    let settle = 0;
    let maxDepth = 0;
    let nextSample = SAMPLE_DT;

    function snap() {
      const yy = Math.max(0, Math.min(floor, y));
      const rhoW = waterDensityAt(yy, p);
      const pa = pressureAt(yy, p);
      samples.push({
        t: t,
        y: yy,
        v: v,
        rhoW: rhoW,
        pressureAtm: paToAtm(pa),
        pressurePsi: paToPsi(pa)
      });
    }

    snap();

    while (t < MAX_T - 1e-9) {
      const yy = Math.max(0, Math.min(floor, y));
      const rhoW = waterDensityAt(yy, p);
      let diff = probeDensity - rhoW;
      if (Math.abs(diff) < 0.22) diff = 0; // neutral band: the probe holds its depth
      const vTerm = SPEED_K * diff;
      v += (vTerm - v) * (DT / TAU);
      y += v * DT;
      t += DT;

      if (y <= 0) {
        y = 0;
        if (v < 0) v = 0;
      }
      if (y > maxDepth) maxDepth = y;

      if (y >= floor) {
        y = floor;
        v = 0;
        outcome = 'floor';
        snap();
        break;
      }

      if (t > 2 && maxDepth < 0.5) {
        outcome = 'surface';
        y = 0;
        v = 0;
        snap();
        break;
      }

      if (y > 0.5 && t > 3 && Math.abs(v) < 0.12) settle += DT;
      else settle = 0;
      if (settle >= 1.5) {
        outcome = 'hover';
        snap();
        break;
      }

      if (t >= nextSample) {
        snap();
        nextSample += SAMPLE_DT;
      }
    }

    if (!outcome) {
      outcome = maxDepth < 0.6 ? 'surface' : 'still';
      snap();
    }

    const finalDepth = Math.max(0, Math.min(floor, y));
    const paFinal = pressureAt(finalDepth, p);
    const rhoFinal = waterDensityAt(finalDepth, p);
    let peakSpeed = 0;
    for (let i = 0; i < samples.length; i++) {
      if (Math.abs(samples[i].v) > peakSpeed) peakSpeed = Math.abs(samples[i].v);
    }
    const thermoLo = Math.min(p.thermo, floor);
    const thermoHi = Math.min(p.thermo + THERMO_WIDTH, floor);
    const inThermoBand = finalDepth >= thermoLo - 1 && finalDepth <= thermoHi + 1;

    return {
      dials: p,
      ideal: ideal,
      samples: samples,
      outcome: outcome,
      finalDepth: finalDepth,
      maxDepth: maxDepth,
      arrivalTime: t,
      peakSpeed: peakSpeed,
      probeMass: ideal.probeMass,
      probeDensity: probeDensity,
      rhoSurface: ideal.rhoSurface,
      rhoDeep: ideal.rhoDeep,
      rhoFinal: rhoFinal,
      pressurePa: paFinal,
      pressureAtm: paToAtm(paFinal),
      pressurePsi: paToPsi(paFinal),
      thermoLo: thermoLo,
      thermoHi: thermoHi,
      inThermoBand: inThermoBand
    };
  }

  /** Smooth value at time t from dive samples. */
  function sampleAt(samples, t) {
    if (!samples || !samples.length) return null;
    const last = samples[samples.length - 1];
    const tt = clamp(t, samples[0].t, last.t);
    let lo = 0;
    let hi = samples.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].t <= tt) lo = mid;
      else hi = mid;
    }
    const a = samples[lo];
    const b = samples[hi];
    const span = b.t - a.t;
    const f = span > 1e-9 ? (tt - a.t) / span : 0;
    return {
      t: tt,
      y: a.y + (b.y - a.y) * f,
      v: a.v + (b.v - a.v) * f,
      rhoW: a.rhoW + (b.rhoW - a.rhoW) * f,
      pressureAtm: a.pressureAtm + (b.pressureAtm - a.pressureAtm) * f,
      pressurePsi: a.pressurePsi + (b.pressurePsi - a.pressurePsi) * f
    };
  }

  /* ---------- currents ---------- */

  function computeCurrentsIdeal(p) {
    const c = Math.SQRT1_2;
    const wy = p.toward === 'north' ? 1 : -1;
    // Surface current turns 45 degrees to the right in the north, left in the south.
    const cx = p.hemisphere === 'south' ? -wy * c : wy * c;
    const cy = wy * c;
    const offshoreX = p.coast === 'east' ? 1 : -1;
    const offshoreComponent = cx * offshoreX;
    const upwellingIndex = clamp((p.wind / 20) * (Math.max(0, offshoreComponent) / c) * 100, 0, 100);
    const downwellingIndex = clamp((p.wind / 20) * (Math.max(0, -offshoreComponent) / c) * 100, 0, 100);
    const outcome = upwellingIndex >= 25 ? 'upwelling' : downwellingIndex >= 25 ? 'downwelling' : 'calm';
    const surfaceCurrent = CURRENT_PCT * p.wind;
    const sst = START_SST - UPWELL_COOL * (upwellingIndex / 100) + DOWNWELL_WARM * (downwellingIndex / 100);
    return {
      cx: cx,
      cy: cy,
      offshoreComponent: offshoreComponent,
      upwellingIndex: upwellingIndex,
      downwellingIndex: downwellingIndex,
      outcome: outcome,
      surfaceCurrent: surfaceCurrent,
      angleDeg: 45,
      turn: p.hemisphere === 'south' ? 'left' : 'right',
      sst: sst,
      bloom: upwellingIndex
    };
  }

  function simulateCurrents(p) {
    const ideal = computeCurrentsIdeal(p);
    const samples = [];
    const steps = Math.round(CURRENT_HOURS / SAMPLE_DT);
    for (let i = 0; i <= steps; i++) {
      const t = i * SAMPLE_DT;
      const ramp = 1 - Math.exp(-t / CURRENT_RAMP);
      const upwell = ideal.upwellingIndex * ramp;
      const downwell = ideal.downwellingIndex * ramp;
      const sst = START_SST - UPWELL_COOL * (upwell / 100) + DOWNWELL_WARM * (downwell / 100);
      const bloom = upwell; // phytoplankton bloom index follows upwelling
      const nutrients = 10 + 90 * (upwell / 100);
      samples.push({
        t: t,
        upwell: upwell,
        downwell: downwell,
        bloom: bloom,
        nutrients: nutrients,
        sst: sst,
        currentSpeed: ideal.surfaceCurrent
      });
    }
    const last = samples[samples.length - 1];
    return {
      dials: p,
      ideal: ideal,
      samples: samples,
      outcome: ideal.outcome,
      endUpwell: last.upwell,
      endDownwell: last.downwell,
      endBloom: last.bloom,
      endSst: last.sst,
      endNutrients: last.nutrients,
      surfaceCurrent: ideal.surfaceCurrent,
      angleDeg: ideal.angleDeg,
      turn: ideal.turn
    };
  }

  function sampleCurrentsAt(sim, t) {
    const samples = sim.samples;
    if (!samples || !samples.length) return null;
    const tt = clamp(t, 0, CURRENT_HOURS);
    const f = tt / SAMPLE_DT;
    const i = Math.min(samples.length - 2, Math.floor(f));
    const k = f - i;
    const a = samples[i];
    const b = samples[i + 1];
    return {
      t: tt,
      upwell: a.upwell + (b.upwell - a.upwell) * k,
      downwell: a.downwell + (b.downwell - a.downwell) * k,
      bloom: a.bloom + (b.bloom - a.bloom) * k,
      nutrients: a.nutrients + (b.nutrients - a.nutrients) * k,
      sst: a.sst + (b.sst - a.sst) * k,
      currentSpeed: a.currentSpeed
    };
  }

  /** Zone name for a depth in metres. */
  function zoneAt(depth) {
    if (depth < 200) return 'SUNLIGHT ZONE';
    if (depth < 1000) return 'TWILIGHT ZONE';
    return 'MIDNIGHT ZONE';
  }

  return {
    G: G,
    P0: P0,
    ATM_PA: ATM_PA,
    PSI_PA: PSI_PA,
    HULL_MASS: HULL_MASS,
    PROBE_VOLUME: PROBE_VOLUME,
    THERMO_WIDTH: THERMO_WIDTH,
    DEEP_TEMP: DEEP_TEMP,
    MAX_T: MAX_T,
    SPEED_K: SPEED_K,
    CURRENT_HOURS: CURRENT_HOURS,
    CURRENT_RAMP: CURRENT_RAMP,
    START_SST: START_SST,
    UPWELL_COOL: UPWELL_COOL,
    CURRENT_PCT: CURRENT_PCT,
    DENSITY_DEFAULTS: DENSITY_DEFAULTS,
    CURRENTS_DEFAULTS: CURRENTS_DEFAULTS,
    OUTCOME_LABEL: OUTCOME_LABEL,
    clamp: clamp,
    waterDensity: waterDensity,
    tempAtDepth: tempAtDepth,
    waterDensityAt: waterDensityAt,
    pressureAt: pressureAt,
    paToAtm: paToAtm,
    paToPsi: paToPsi,
    computeIdeal: computeIdeal,
    simulateDive: simulateDive,
    sampleAt: sampleAt,
    computeCurrentsIdeal: computeCurrentsIdeal,
    simulateCurrents: simulateCurrents,
    sampleCurrentsAt: sampleCurrentsAt,
    zoneAt: zoneAt
  };
});
