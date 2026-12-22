/*
 * Swimmy Science — Wave Lab model
 *
 * Simplified teaching model for ocean surface waves.
 * Units are SI: metres, seconds, hertz, m/s, joules, watts.
 *
 * Core rules (deep-water waves, surface gravity waves):
 *   - Deep-water wavelength: lambda = g / (2 * pi * f^2)
 *   - Deep-water wave speed: v = g / (2 * pi * f) = f * lambda
 *   - Wave steepness = wave height / wavelength. Waves break when H / L >= 1/7.
 *   - Energy per square metre of sea surface: E = 0.5 * rho * g * A^2 (A = amplitude = H / 2)
 *   - Energy flux (power per metre of wave crest): P = E * v / 2  (group speed = v / 2)
 *
 * Extra factors added by the simulation (not in the ideal rule):
 *   - Wind adds energy: measured height grows by a factor 1 + 0.015 * wind.
 *   - Shoaling near shore: the wave slows and grows taller as it reaches shallow water.
 *     shoal factor = 1 + 0.2 * (1 - slope / 20). Gentle shores shoal more gradually.
 *   - Two paddles: in step adds (constructive, factor 1.6), out of step cancels
 *     (destructive, factor 0.15).
 *   - Breaker type comes from the shore slope:
 *     slope <= 6 degrees -> spilling, 6..14 -> plunging, above 14 -> surging.
 *
 * The wave travels along a 600 m tank from the paddle to the shoreline.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.WaveModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const G = 9.81;
  const RHO = 1025;
  const TANK_LENGTH = 600;       // metres from paddle to shoreline
  const DT = 0.25;               // simulation step, seconds
  const BREAK_STEEPNESS = 1 / 7; // waves break when H / L reaches 1/7
  const WIND_GAIN_PER_MS = 0.015;
  const SHOAL_GAIN_MAX = 0.2;
  const PADDLE_FACTOR = { one: 1, constructive: 1.6, destructive: 0.15 };

  const DEFAULTS = { height: 1.6, frequency: 0.1, wind: 6, slope: 4, paddles: 'one' };

  const BREAKER_LABEL = {
    spilling: 'SPILLING',
    plunging: 'PLUNGING',
    surging: 'SURGING',
    cancelled: 'CANCELLED'
  };

  const BREAKER_NAME = {
    spilling: 'Spilling breaker',
    plunging: 'Plunging breaker',
    surging: 'Surging breaker',
    cancelled: 'Cancelled ripple'
  };

  function clamp(value, lo, hi) {
    return Math.min(hi, Math.max(lo, value));
  }

  function breakerTypeForSlope(slope) {
    if (slope <= 6) return 'spilling';
    if (slope <= 14) return 'plunging';
    return 'surging';
  }

  function shoalFactor(slope) {
    return 1 + SHOAL_GAIN_MAX * (1 - clamp(slope, 1, 20) / 20);
  }

  function windFactor(wind) {
    return 1 + WIND_GAIN_PER_MS * clamp(wind, 0, 30);
  }

  /** Deep-water phase speed, m/s (v = g / (2 pi f)). */
  function waveSpeed(frequency) {
    return G / (2 * Math.PI * frequency);
  }

  /** Deep-water wavelength, m (lambda = g / (2 pi f^2)). */
  function wavelength(frequency) {
    return G / (2 * Math.PI * frequency * frequency);
  }

  function breakerHeightFor(h0, lambda, shoal) {
    const maxH = lambda * BREAK_STEEPNESS;
    if (h0 >= maxH) return h0;           // already too steep: breaks at once
    if (h0 * shoal <= maxH) return h0 * shoal; // breaks at the shore
    return maxH;                         // breaks early where H / L reaches 1/7
  }

  /**
   * Closed-form ideal prediction: one paddle, no wind.
   * Shoaling is kept because it follows from the shore slope.
   */
  function computeIdeal(p) {
    const f = clamp(p.frequency, 0.04, 0.3);
    const slope = clamp(p.slope, 1, 20);
    const v = waveSpeed(f);
    const lambda = wavelength(f);
    const shoal = shoalFactor(slope);
    const amplitude = p.height / 2;
    const energyDensity = 0.5 * RHO * G * amplitude * amplitude; // J / m^2
    const energyFlux = energyDensity * v / 2;                     // W / m of crest
    const breakerType = breakerTypeForSlope(slope);
    const breakerHeight = breakerHeightFor(p.height, lambda, shoal);
    const maxH = lambda * BREAK_STEEPNESS;
    let breakPoint = 'shore';
    if (p.height >= maxH) breakPoint = 'paddle';
    else if (p.height * shoal > maxH) breakPoint = 'early';

    return {
      frequency: f,
      wavelength: lambda,
      speed: v,
      amplitude: amplitude,
      steepness: p.height / lambda,
      energyDensity: energyDensity,
      energyFlux: energyFlux,
      breakerType: breakerType,
      breakerHeight: breakerHeight,
      breakPoint: breakPoint,
      shoal: shoal
    };
  }

  /** Full day-ish simulation: integrate the wave's run from paddle to shore. */
  function simulate(p) {
    const f = clamp(p.frequency, 0.04, 0.3);
    const slope = clamp(p.slope, 1, 20);
    const height = clamp(p.height, 0.1, 10);
    const wind = clamp(p.wind == null ? 0 : p.wind, 0, 30);
    const paddles = p.paddles === 'constructive' || p.paddles === 'destructive' ? p.paddles : 'one';

    const vDeep = waveSpeed(f);
    const lambda = wavelength(f);
    const shoal = shoalFactor(slope);
    const wf = windFactor(wind);
    const pf = PADDLE_FACTOR[paddles];
    const maxH = lambda * BREAK_STEEPNESS;

    const baseType = breakerTypeForSlope(slope);
    const cancelled = paddles === 'destructive';
    const breakerType = cancelled ? 'cancelled' : baseType;

    const h0 = height * wf * pf;

    // Where does it break?
    let breakX = TANK_LENGTH;
    let breakPoint = 'shore';
    if (cancelled) {
      breakX = TANK_LENGTH;
      breakPoint = 'cancelled';
    } else if (h0 >= maxH) {
      breakX = 0;
      breakPoint = 'paddle';
    } else if (h0 * shoal > maxH) {
      const ratio = (maxH / h0 - 1) / (shoal - 1);
      breakX = TANK_LENGTH * Math.sqrt(clamp(ratio, 0, 1));
      breakPoint = 'early';
    }

    function heightAt(x) {
      const r = clamp(x / TANK_LENGTH, 0, 1);
      return h0 * (1 + (shoal - 1) * r * r);
    }

    function speedAt(x) {
      const r = clamp(x / TANK_LENGTH, 0, 1);
      return vDeep * (1 - 0.3 * r * r);
    }

    const samples = [];
    let t = 0;
    let x = 0;
    let breakTime = null;
    let guard = 0;

    function pushSample() {
      const h = heightAt(x);
      samples.push({
        t: t,
        x: x,
        height: h,
        speed: speedAt(x),
        steepness: h / lambda,
        broken: !cancelled && x >= breakX
      });
    }

    pushSample();
    while (x < TANK_LENGTH && guard < 60000) {
      guard += 1;
      const prevX = x;
      const vNow = speedAt(x);
      x = Math.min(TANK_LENGTH, x + vNow * DT);
      if (!cancelled && breakTime == null && prevX <= breakX && x >= breakX) {
        breakTime = t + ((breakX - prevX) / Math.max(1e-9, x - prevX)) * DT;
      }
      t += DT;
      pushSample();
    }
    const arrivalTime = t;
    if (breakTime == null) breakTime = cancelled ? null : arrivalTime;

    const breakerHeight = cancelled ? heightAt(TANK_LENGTH) : heightAt(breakX);
    const amplitude = height / 2;
    const energyDensity = 0.5 * RHO * G * amplitude * amplitude;
    const energyFlux = energyDensity * vDeep / 2;
    const ideal = computeIdeal({ height: height, frequency: f, wind: wind, slope: slope, paddles: paddles });

    return {
      params: { height: height, frequency: f, wind: wind, slope: slope, paddles: paddles },
      samples: samples,
      dt: DT,
      arrivalTime: arrivalTime,
      breakTime: breakTime,
      breakX: breakX,
      breakPoint: breakPoint,
      breakerHeight: breakerHeight,
      breakerType: breakerType,
      baseType: baseType,
      cancelled: cancelled,
      wavelength: lambda,
      speed: vDeep,
      frequency: f,
      amplitude: amplitude,
      steepness: h0 / lambda,
      energyDensity: energyDensity,
      energyFlux: energyFlux,
      h0: h0,
      windFactor: wf,
      paddleFactor: pf,
      shoalFactor: shoal,
      ideal: ideal,
      idealGap: breakerHeight - ideal.breakerHeight
    };
  }

  /** Interpolated state at a playback time t (seconds), for smooth animation. */
  function sampleAt(sim, time) {
    if (!sim || !sim.samples.length) return null;
    const idx = clamp(time / sim.dt, 0, sim.samples.length - 1);
    const i0 = Math.floor(idx);
    const i1 = Math.min(sim.samples.length - 1, i0 + 1);
    const k = idx - i0;
    const a = sim.samples[i0];
    const b = sim.samples[i1];
    if (a === b || k === 0) return a;
    return {
      t: time,
      x: a.x + (b.x - a.x) * k,
      height: a.height + (b.height - a.height) * k,
      speed: a.speed + (b.speed - a.speed) * k,
      steepness: a.steepness + (b.steepness - a.steepness) * k,
      broken: a.broken
    };
  }

  return {
    G: G,
    RHO: RHO,
    TANK_LENGTH: TANK_LENGTH,
    DT: DT,
    BREAK_STEEPNESS: BREAK_STEEPNESS,
    DEFAULTS: DEFAULTS,
    BREAKER_LABEL: BREAKER_LABEL,
    BREAKER_NAME: BREAKER_NAME,
    PADDLE_FACTOR: PADDLE_FACTOR,
    clamp: clamp,
    breakerTypeForSlope: breakerTypeForSlope,
    shoalFactor: shoalFactor,
    windFactor: windFactor,
    waveSpeed: waveSpeed,
    wavelength: wavelength,
    computeIdeal: computeIdeal,
    simulate: simulate,
    sampleAt: sampleAt
  };
});
