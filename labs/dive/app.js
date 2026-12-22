/* Swimmy Science — Dive Lab app: density dive + currents stages, readouts, timeline, challenges, saves, learn */
(function () {
  'use strict';

  const M = window.DiveModel;
  const Lab = window.SwimmyScience;
  const Scene = window.DiveScene;

  if (!M || !Lab || !Scene) {
    console.error('Swimmy Science: Dive Lab files did not load.');
    return;
  }

  const qf = Lab.qf;
  const INK = '#0E2A3A';
  const DURATION_SECONDS = 8;
  const REDUCED_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ICON_PLAY = '<svg viewBox="0 0 12 12"><path d="M2.4 1.2 10.4 6l-8 4.8z" fill="currentColor"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 12 12"><rect x="2" y="1.5" width="3" height="9" rx="0.8" fill="currentColor"/><rect x="7" y="1.5" width="3" height="9" rx="0.8" fill="currentColor"/></svg>';
  const DEFAULT_NOTE = 'Pick a preset, then press Run this rig. Change a dial or switch preset to keep this run for comparison.';
  const THERMO_WIDTH = M.THERMO_WIDTH;

  const DEFAULTS = {
    stage: 'density',
    temp: 20, sal: 35, ballast: 0.65, floor: 250, thermo: 60,
    wind: 12, hemisphere: 'north', coast: 'west', toward: 'south'
  };
  const DIAL_DEFS = {
    temp: { min: 4, max: 30, step: 1, decimals: 0 },
    sal: { min: 20, max: 40, step: 1, decimals: 0 },
    ballast: { min: 0, max: 1.2, step: 0.05, decimals: 2 },
    floor: { min: 50, max: 1000, step: 50, decimals: 0 },
    thermo: { min: 20, max: 200, step: 10, decimals: 0 },
    wind: { min: 0, max: 30, step: 1, decimals: 0 }
  };
  const DIAL_KEYS = ['temp', 'sal', 'ballast', 'floor', 'thermo', 'wind'];

  const PRESETS = [
    {
      id: 'deep-dive', name: 'Deep dive', stage: 'density',
      rig: { stage: 'density', temp: 20, sal: 35, ballast: 0.65, floor: 250, thermo: 60 },
      note: 'a 1045 kg/m³ probe in 20 °C seawater. The ideal rule says it sinks to the floor at 250 m. Cold deep water is denser, so real pressure is a little higher.'
    },
    {
      id: 'thermo-trap', name: 'Thermocline trap', stage: 'density',
      rig: { stage: 'density', temp: 25, sal: 35, ballast: 0.45, floor: 250, thermo: 60 },
      note: 'warm surface water is less dense than the probe, so the ideal rule says the floor. But cold water below 60 m is denser and stops the probe inside the thermocline.'
    },
    {
      id: 'float', name: 'Float at the surface', stage: 'density',
      rig: { stage: 'density', temp: 20, sal: 35, ballast: 0.2, floor: 250, thermo: 60 },
      note: 'a light 1000 kg/m³ probe in 1024 kg/m³ seawater. It floats.'
    },
    {
      id: 'cold-salty', name: 'Cold and salty', stage: 'density',
      rig: { stage: 'density', temp: 6, sal: 38, ballast: 0.65, floor: 250, thermo: 60 },
      note: 'cold, salty surface water is dense (1029.9 kg/m³), so pressure at the floor is higher and the water pushes back more.'
    },
    {
      id: 'warm-fresh', name: 'Warm fresh water', stage: 'density',
      rig: { stage: 'density', temp: 28, sal: 22, ballast: 0.5, floor: 250, thermo: 60 },
      note: 'warm, low-salinity surface water is light (1011.6 kg/m³). The 1030 kg/m³ probe sinks easily.'
    },
    {
      id: 'upwelling-coast', name: 'West-coast upwelling', stage: 'currents',
      rig: { stage: 'currents', wind: 12, hemisphere: 'north', coast: 'west', toward: 'south' },
      note: 'a 12 m/s wind blows south along a west coast in the Northern Hemisphere. Ekman transport turns 45° to the right, pushes surface water offshore, and cold nutrients rise.'
    },
    {
      id: 'downwelling-coast', name: 'Onshore drift', stage: 'currents',
      rig: { stage: 'currents', wind: 12, hemisphere: 'north', coast: 'west', toward: 'north' },
      note: 'the same coast, but the wind blows north. Surface water turns onshore and sinks: downwelling, no bloom.'
    },
    {
      id: 'calm-day', name: 'Calm day', stage: 'currents',
      rig: { stage: 'currents', wind: 2, hemisphere: 'north', coast: 'west', toward: 'south' },
      note: 'light wind gives a weak surface current and almost no upwelling.'
    }
  ];
  const PRESET_BY_ID = {};
  PRESETS.forEach(function (p) { PRESET_BY_ID[p.id] = p; });

  const CHALLENGES = [
    {
      id: 'float-surface', name: 'Float at the surface', stage: 'density',
      goal: 'Make the probe float at the surface. It must never sink.',
      rig: { stage: 'density', temp: 20, sal: 35, ballast: 0.6, floor: 250, thermo: 60 },
      evaluate: function (run) {
        const passed = run.stage === 'density' && run.outcome === 'surface';
        return {
          passed: passed,
          text: passed
            ? 'The probe floated at the surface. Probe density ' + qf(run.probeDensity, 0) + ' kg/m³ is below surface water ' + qf(run.rhoSurface, 1) + ' kg/m³.'
            : 'Ended at ' + qf(run.finalDepth, 1) + ' m (' + M.OUTCOME_LABEL[run.outcome] + '). It must float at the surface.'
        };
      }
    },
    {
      id: 'find-thermo', name: 'Find the thermocline', stage: 'density',
      goal: 'Hold the probe inside the thermocline band: from the thermocline top down 60 m.',
      rig: { stage: 'density', temp: 25, sal: 35, ballast: 0.65, floor: 250, thermo: 60 },
      evaluate: function (run) {
        const passed = run.stage === 'density' && run.outcome === 'hover' && run.inThermoBand;
        return {
          passed: passed,
          text: passed
            ? 'Held at ' + qf(run.finalDepth, 1) + ' m inside the thermocline (' + Math.round(run.thermoLo) + '–' + Math.round(run.thermoHi) + ' m).'
            : 'Ended at ' + qf(run.finalDepth, 1) + ' m (' + M.OUTCOME_LABEL[run.outcome] + '). Need to hold between ' + Math.round(run.thermoLo) + ' m and ' + Math.round(run.thermoHi) + ' m.'
        };
      }
    },
    {
      id: 'reach-400', name: 'Reach 400 m', stage: 'density',
      goal: 'Sink the probe to the sea floor at 400 m or deeper.',
      rig: { stage: 'density', temp: 20, sal: 35, ballast: 0.3, floor: 400, thermo: 60 },
      evaluate: function (run) {
        const passed = run.stage === 'density' && run.outcome === 'floor' && run.finalDepth >= 400 - 0.5;
        return {
          passed: passed,
          text: passed
            ? 'Reached the sea floor at ' + qf(run.finalDepth, 0) + ' m in ' + qf(run.arrivalTime, 1) + ' s.'
            : 'Ended at ' + qf(run.finalDepth, 1) + ' m (' + M.OUTCOME_LABEL[run.outcome] + '). Need the sea floor at 400 m or deeper.'
        };
      }
    },
    {
      id: 'trigger-upwelling', name: 'Trigger an upwelling', stage: 'currents',
      goal: 'Change the wind, coast or hemisphere so that cold, nutrient-rich water rises.',
      rig: { stage: 'currents', wind: 12, hemisphere: 'north', coast: 'west', toward: 'north' },
      evaluate: function (run) {
        const passed = run.stage === 'currents' && run.outcome === 'upwelling';
        return {
          passed: passed,
          text: passed
            ? 'Upwelling index ' + qf(run.endUpwell, 0) + ' after 24 h. Surface water moved offshore and cold nutrients rose.'
            : 'Outcome: ' + M.OUTCOME_LABEL[run.outcome] + ' (index ' + qf(run.endUpwell, 0) + '). Need an upwelling outcome.'
        };
      }
    }
  ];

  const CHEMICAL_LAYERS = [
    { name: 'Crust', r: 1.0, color: '#D9C79C', sub: '0–100 km · solid rock', fact: 'Thin outer skin. Least dense layer: about 2.7–3.0 g/cm³. Ocean crust is thinner and denser than continental crust.' },
    { name: 'Mantle', r: 0.93, color: '#FF8A5B', sub: 'to about 2,900 km · hot rock', fact: 'Thickest layer, about 3.3–5.5 g/cm³. Slow convection in the mantle moves the plates above it. The asthenosphere and mesosphere are both parts of the mantle.' },
    { name: 'Core', r: 0.52, color: '#FFC83D', sub: 'to about 6,371 km · iron and nickel', fact: 'Densest layer, about 10.9–12.8 g/cm³. Very hot. The outer core is liquid and the inner core is solid. Its motion makes Earth\'s magnetic field.' }
  ];
  const PHYSICAL_LAYERS = [
    { name: 'Lithosphere', r: 1.0, color: '#D9C79C', sub: 'crust + top of upper mantle', fact: 'Rigid outer shell, about 0–100 km deep. It is broken into plates and rides on the soft asthenosphere below. It spans two chemical layers: crust and the top of the mantle.' },
    { name: 'Asthenosphere', r: 0.93, color: '#FFC88A', sub: 'soft upper mantle', fact: 'Hot rock that flows very slowly, like plastic. The lithospheric plates move on top of it.' },
    { name: 'Mesosphere', r: 0.84, color: '#FF8A5B', sub: 'stiff lower mantle', fact: 'High-pressure rock that is stronger and stiffer than the asthenosphere. It sits between the asthenosphere and the outer core.' },
    { name: 'Outer core', r: 0.52, color: '#FF5E3A', sub: 'liquid iron and nickel', fact: 'Liquid metal layer from about 2,900 km to 5,150 km. Moving liquid iron makes Earth\'s magnetic field.' },
    { name: 'Inner core', r: 0.32, color: '#FFC83D', sub: 'solid iron and nickel', fact: 'Solid because of huge pressure, even though it is about as hot as the surface of the Sun.' }
  ];

  const CSS = `
#diveRoot .dive-seg { display: flex; gap: 4px; padding: 3px; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 12px; }
#diveRoot .dive-seg button { flex: 1 1 0; min-height: 36px; padding: 5px 6px; color: var(--ink); font-size: 11.5px; font-weight: 700; line-height: 1.15; background: transparent; border: 1.5px solid transparent; border-radius: 9px; cursor: pointer; }
#diveRoot .dive-seg button span { display: block; margin-top: 1px; color: var(--muted); font-family: var(--font-mono); font-size: 8.5px; font-weight: 400; }
#diveRoot .dive-seg button.is-active { color: #FFF8EA; background: var(--ink); border-color: var(--ink); box-shadow: 2px 2px 0 var(--coral); }
#diveRoot .dive-seg button.is-active span { color: rgba(255, 248, 234, 0.72); }
#diveRoot .dive-stage-toggle { margin-bottom: 12px; }
#diveRoot .dive-stage-toggle button { padding: 6px 8px; font-size: 12px; }
#diveRoot .dive-seg-label { margin: 10px 0 4px; color: var(--muted); font-family: var(--font-mono); font-size: 9px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; }
#diveRoot .dive-speed-btn { min-width: 34px; height: 30px; padding: 0 6px; color: #FFF8EA; font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; background: transparent; border: 1.5px solid transparent; border-radius: 8px; cursor: pointer; }
#diveRoot .dive-speed-btn:hover { border-color: rgba(255, 248, 234, 0.4); }
#diveRoot .dive-speed-btn.is-active { color: var(--ink); background: var(--sun); border-color: var(--ink); }
#diveRoot .experiment-bar .dive-speed-btn { color: var(--ink-2); }
#diveRoot .experiment-bar .dive-speed-btn:hover { border-color: rgba(14, 42, 58, 0.35); }
#diveRoot .experiment-bar .dive-speed-btn.is-active { color: var(--ink); background: var(--sun); border-color: var(--ink); }
#diveRoot .dive-swatch { display: inline-block; width: 16px; height: 4px; border-radius: 2px; }
#diveRoot .dive-swatch--prev { height: 0; background: none; border-top: 2px dashed #9AA3A8; }
#diveRoot .status-pill--floor, #diveRoot .status-pill--upwelling { background: var(--lagoon-soft); }
#diveRoot .status-pill--hover, #diveRoot .status-pill--downwelling { background: var(--sun-soft); }
#diveRoot .status-pill--surface, #diveRoot .status-pill--calm { background: var(--paper-2); }
#diveRoot .status-pill--still { background: var(--coral-soft); }
#diveRoot .impact-banner[data-tone="good"] .impact-word { color: var(--lagoon-deep); }
#diveRoot .impact-banner[data-tone="warn"] .impact-word { color: #A06B00; }
#diveRoot .impact-banner[data-tone="info"] .impact-word { color: var(--coral-deep); }
#diveRoot .dive-mini-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11.5px; }
#diveRoot .dive-mini-table th, #diveRoot .dive-mini-table td { padding: 5px 6px; text-align: left; border-bottom: 1px solid var(--line); }
#diveRoot .dive-mini-table td { text-align: right; font-family: var(--font-mono); font-weight: 500; white-space: nowrap; }
#diveRoot .dive-mini-table th { color: var(--muted); font-family: var(--font-mono); font-size: 9px; font-weight: 500; letter-spacing: 0.05em; text-transform: uppercase; }
#diveRoot .dive-earth-card { margin-top: 14px; padding: 18px; }
#diveRoot .dive-earth-card > p { max-width: 900px; margin: 8px 0 0; color: var(--ink-2); font-size: 12.5px; line-height: 1.45; }
#diveRoot .dive-earth-grid { display: grid; grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr); gap: 16px; align-items: start; margin-top: 12px; }
#diveRoot .dive-earth-canvas-wrap { overflow: hidden; background: #0B2638; border: 1.5px solid var(--ink); border-radius: 13px; }
#diveRoot #diveEarthCanvas { display: block; width: 100%; height: 270px; }
#diveRoot .dive-layer-list { display: flex; flex-direction: column; gap: 5px; margin-top: 10px; }
#diveRoot .dive-layer-item { display: flex; align-items: flex-start; gap: 8px; width: 100%; padding: 7px 9px; text-align: left; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 10px; cursor: pointer; }
#diveRoot .dive-layer-item:hover { border-color: var(--ink); }
#diveRoot .dive-layer-item.is-active { background: var(--sun-soft); border-color: var(--ink); }
#diveRoot .dive-layer-swatch { flex: 0 0 14px; width: 14px; height: 14px; margin-top: 2px; border: 1.5px solid var(--ink); border-radius: 4px; }
#diveRoot .dive-layer-item b { display: block; font-size: 12px; }
#diveRoot .dive-layer-item small { display: block; color: var(--muted); font-family: var(--font-mono); font-size: 9px; }
#diveRoot .dive-layer-note { margin: 9px 0 0; padding: 8px 10px; color: var(--ink-2); font-size: 11.5px; line-height: 1.4; background: var(--paper-2); border: 1.5px dashed var(--line); border-radius: 10px; }
#diveRoot .dive-live-readouts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
#diveRoot .dive-live-chip { padding: 4px 8px; font-family: var(--font-mono); font-size: 10px; font-weight: 500; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 8px; }
@media (max-width: 980px) {
  #diveRoot .dive-earth-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 620px) {
  #diveRoot .dive-earth-canvas-wrap { min-height: 230px; }
}
`;
  /* ---------- element registry + HTML template ---------- */

  const el = {};
  const ID_KEYS = [
    'StageDensity', 'StageCurrents', 'DensityControls', 'CurrentsControls', 'AdvancedBox', 'AdvancedSummary',
    'ResetDialsBtn', 'TempRange', 'TempNumber', 'SalRange', 'SalNumber', 'BallastRange', 'BallastNumber',
    'FloorRange', 'FloorNumber', 'ThermoRange', 'ThermoNumber', 'WindRange', 'WindNumber',
    'ProbeHint', 'FloorPressureHint', 'WindHint', 'SetupNoteMain', 'SetupNoteSub', 'RunBtn', 'RunBtnLabel', 'ResetBtn',
    'ShareBtn', 'ShareStatus', 'Canvas', 'PlaceChip', 'StatusChip', 'TimeLabel', 'TimeReadout', 'TimeUnit',
    'Banner', 'BannerWord', 'BannerSub', 'HudHint', 'PauseBtn', 'PauseIcon', 'BarPauseBtn', 'BarPauseIcon',
    'TelemetryTitle', 'ModeChip', 'ModeChipText', 'BigLabel', 'BigValue', 'BigUnit', 'Side1Label', 'Side1Value',
    'Side2Label', 'Side2Value', 'ResultTime', 'HeadLabel', 'HeadTag', 'HeadValue', 'HeadUnit', 'HeadSub',
    'StatusStrip', 'StatusIcon', 'StatusTitle', 'StatusSub', 'StatusBadge', 'ResultsFoot', 'SaveBtn', 'SaveNote',
    'ChallengeGrid', 'BestsClearBtn', 'ImportBtn', 'DownloadBtn', 'ClearSavedBtn', 'ImportInput', 'SavedMeta',
    'SavedStatus', 'SavedList', 'PresetList', 'RunAllBtn', 'PresetNote', 'AllPresetsResults', 'AllPresetsTitle',
    'AllPresetsHint', 'AllPresetsHead', 'AllPresetsBody', 'RunCompare', 'CompareHint', 'DropRigBtn', 'DropRigLabel',
    'TimelineTitle', 'TimelineSub', 'TimelineStatus', 'TimelineLegend', 'TimelineCanvas', 'ReadoutHint', 'ReadoutClear',
    'KeyTableHead', 'KeyTableBody', 'FormulaTitle', 'FormulaTag', 'FormulaLede', 'Equation', 'SymbolKey',
    'FormulaCompare', 'DensityEffects', 'CurrentsEffects', 'EffectsTip', 'RealityTitle', 'RealityText',
    'LiveMass', 'LiveDensity', 'DensityNote', 'EarthCanvas', 'LayerChemical', 'LayerPhysical', 'EarthList', 'EarthNote',
    'PreviousKey'
  ];
  ['StatLabel', 'StatValue', 'StatUnit', 'StatSub'].forEach(function (p) { for (let i = 1; i <= 4; i++) ID_KEYS.push(p + i); });
  ['FactLabel', 'FactValue'].forEach(function (p) { for (let i = 1; i <= 6; i++) ID_KEYS.push(p + i); });
  ['CmpLabel', 'CmpNow', 'CmpPrev'].forEach(function (p) { for (let i = 1; i <= 4; i++) ID_KEYS.push(p + i); });
  ['ReadoutLabel', 'ReadoutValue'].forEach(function (p) { for (let i = 1; i <= 5; i++) ID_KEYS.push(p + i); });
  ['MathTitle', 'MathStep'].forEach(function (p) { for (let i = 1; i <= 4; i++) ID_KEYS.push(p + i); });

  function statSlot(i) {
    return '<div class="mini-stat"><span class="mini-label" id="diveStatLabel' + i + '">—</span>' +
      '<span class="mini-value"><span id="diveStatValue' + i + '">—</span><small id="diveStatUnit' + i + '"></small></span>' +
      '<span class="mini-sub" id="diveStatSub' + i + '"></span></div>';
  }
  function factSlot(i) {
    return '<div><dt id="diveFactLabel' + i + '">—</dt><dd id="diveFactValue' + i + '">—</dd></div>';
  }
  function cmpRow(i, label) {
    return '<tr><th scope="row" id="diveCmpLabel' + i + '">' + label + '</th><td id="diveCmpNow' + i + '">—</td><td id="diveCmpPrev' + i + '">—</td></tr>';
  }
  function readoutSlot(i, label) {
    return '<div><dt id="diveReadoutLabel' + i + '">' + label + '</dt><dd id="diveReadoutValue' + i + '">—</dd></div>';
  }
  function mathStep(i) {
    return '<div class="math-step"><span class="step-num">' + i + '</span><div><p class="step-title" id="diveMathTitle' + i + '"></p><p class="step-line" id="diveMathStep' + i + '"></p></div></div>';
  }

  function TEMPLATE() {
    return `
<div class="hero">
  <div class="hero-copy">
    <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> Dive Lab · density, pressure + currents · v0.1</p>
    <h1>Sink the probe.<br><span class="highlight">Read the deep.</span></h1>
    <p class="hero-sub">Set the water, the ballast and the sea floor. Press Dive. Predict density and pressure with the ideal formula, then watch the probe sink, float or hold inside the thermocline. Switch to Currents to see wind, the Ekman spiral and upwelling.</p>
  </div>
  <ol class="howto" aria-label="How to use Dive Lab">
    <li><span class="howto-num">01</span><span><b>Set the water and probe</b><small>Temperature, salinity, ballast and depth.</small></span></li>
    <li><span class="howto-num">02</span><span><b>Press Dive</b><small>Watch depth, pressure and the thermocline.</small></span></li>
    <li><span class="howto-num">03</span><span><b>Compare ideal vs measured</b><small>See what the cold deep layer changes.</small></span></li>
  </ol>
</div>

<section class="dashboard" aria-label="Dive simulation">
  <aside class="panel setup" aria-labelledby="diveSetupTitle">
    <div class="panel-head">
      <div><p class="panel-kicker">YOUR DIVE</p><h2 id="diveSetupTitle">Dive setup</h2></div>
      <button type="button" class="text-btn" id="diveResetDialsBtn" title="Restore the starting dials">Reset dials</button>
    </div>
    <div class="dive-seg dive-stage-toggle" role="group" aria-label="Choose a stage">
      <button type="button" id="diveStageDensity" class="is-active" aria-pressed="true">Density dive<span>density + pressure</span></button>
      <button type="button" id="diveStageCurrents" aria-pressed="false">Currents<span>wind + upwelling</span></button>
    </div>
    <div id="diveDensityControls">
      <div class="controls">
        <div class="control">
          <div class="control-head">
            <label for="diveTempRange">Water temperature <span class="label-note">surface mixed layer</span></label>
            <div class="value-field"><input id="diveTempNumber" type="number" inputmode="decimal" min="4" max="30" step="1" value="20" aria-label="Water temperature in degrees Celsius"><span>°C</span></div>
          </div>
          <input id="diveTempRange" class="range" type="range" min="4" max="30" step="1" value="20">
          <div class="control-hint"><span>4 °C</span><span class="calc-hint">Warm water is less dense</span><span>30 °C</span></div>
        </div>
        <div class="control">
          <div class="control-head">
            <label for="diveSalRange">Salinity <span class="label-note">dissolved salt</span></label>
            <div class="value-field"><input id="diveSalNumber" type="number" inputmode="decimal" min="20" max="40" step="1" value="35" aria-label="Salinity"><span>psu</span></div>
          </div>
          <input id="diveSalRange" class="range" type="range" min="20" max="40" step="1" value="35">
          <div class="control-hint"><span>20 psu</span><span class="calc-hint">Saltier water is denser</span><span>40 psu</span></div>
        </div>
        <div class="control">
          <div class="control-head">
            <label for="diveBallastRange">Ballast <span class="label-note">mass added to the 10 L probe</span></label>
            <div class="value-field"><input id="diveBallastNumber" type="number" inputmode="decimal" min="0" max="1.2" step="0.05" value="0.65" aria-label="Ballast mass in kilograms"><span>kg</span></div>
          </div>
          <input id="diveBallastRange" class="range" type="range" min="0" max="1.2" step="0.05" value="0.65">
          <div class="control-hint"><span>0 kg</span><span class="calc-hint">Probe density = <b id="diveProbeHint">1045 kg/m³</b></span><span>1.2 kg</span></div>
        </div>
        <div class="control">
          <div class="control-head">
            <label for="diveFloorRange">Sea floor depth <span class="label-note">target depth</span></label>
            <div class="value-field"><input id="diveFloorNumber" type="number" inputmode="decimal" min="50" max="1000" step="50" value="250" aria-label="Sea floor depth in metres"><span>m</span></div>
          </div>
          <input id="diveFloorRange" class="range" type="range" min="50" max="1000" step="50" value="250">
          <div class="control-hint"><span>50 m</span><span class="calc-hint">Floor pressure = <b id="diveFloorPressureHint">25.8 atm</b></span><span>1000 m</span></div>
        </div>
        <details class="advanced" id="diveAdvancedBox">
          <summary><span>Advanced</span><span class="advanced-val" id="diveAdvancedSummary">Thermocline top 60 m</span><span class="chev" aria-hidden="true">+</span></summary>
          <div class="advanced-body">
            <div class="control control--compact">
              <div class="control-head">
                <label for="diveThermoRange">Thermocline top <span class="label-note">depth where cold water starts</span></label>
                <div class="value-field"><input id="diveThermoNumber" type="number" inputmode="decimal" min="20" max="200" step="10" value="60" aria-label="Thermocline top depth in metres"><span>m</span></div>
              </div>
              <input id="diveThermoRange" class="range" type="range" min="20" max="200" step="10" value="60">
              <div class="control-hint"><span>20 m</span><span>Thermocline is 60 m thick</span><span>200 m</span></div>
            </div>
          </div>
        </details>
      </div>
    </div>
    <div id="diveCurrentsControls" hidden>
      <div class="controls">
        <div class="control">
          <div class="control-head">
            <label for="diveWindRange">Wind speed <span class="label-note">blowing along the coast</span></label>
            <div class="value-field"><input id="diveWindNumber" type="number" inputmode="decimal" min="0" max="30" step="1" value="12" aria-label="Wind speed in metres per second"><span>m/s</span></div>
          </div>
          <input id="diveWindRange" class="range" type="range" min="0" max="30" step="1" value="12">
          <div class="control-hint"><span>Calm</span><span class="calc-hint">Surface current ≈ <b id="diveWindHint">0.36 m/s</b></span><span>Strong</span></div>
        </div>
        <div>
          <p class="dive-seg-label">Wind blows toward</p>
          <div class="dive-seg" role="group" aria-label="Wind direction">
            <button type="button" data-dive-toward="south" class="is-active" aria-pressed="true">South<span>from the north</span></button>
            <button type="button" data-dive-toward="north" aria-pressed="false">North<span>from the south</span></button>
          </div>
        </div>
        <div>
          <p class="dive-seg-label">Hemisphere</p>
          <div class="dive-seg" role="group" aria-label="Hemisphere">
            <button type="button" data-dive-hemi="north" class="is-active" aria-pressed="true">Northern<span>current turns right</span></button>
            <button type="button" data-dive-hemi="south" aria-pressed="false">Southern<span>current turns left</span></button>
          </div>
        </div>
        <div>
          <p class="dive-seg-label">Coast side</p>
          <div class="dive-seg" role="group" aria-label="Coast side">
            <button type="button" data-dive-coast="west" class="is-active" aria-pressed="true">West coast<span>ocean to the west</span></button>
            <button type="button" data-dive-coast="east" aria-pressed="false">East coast<span>ocean to the east</span></button>
          </div>
        </div>
      </div>
    </div>
    <div class="setup-note" id="diveSetupNote">
      <span class="setup-note-icon" aria-hidden="true">→</span>
      <p><b id="diveSetupNoteMain">10 L probe at the surface.</b><span id="diveSetupNoteSub">Press Dive to start.</span></p>
    </div>
    <div class="setup-actions">
      <button type="button" class="btn btn-primary" id="diveRunBtn"><span id="diveRunBtnLabel">Dive</span><span class="btn-icon" aria-hidden="true">↓</span></button>
      <button type="button" class="btn btn-icon-only" id="diveResetBtn" aria-label="Reset the dive" title="Reset the run (R)"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M4 4.5v5h5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
    <button type="button" class="btn btn-share" id="diveShareBtn" title="Copy a link with these dials and the result summary"><span>Share this dive</span></button>
    <p class="share-status" id="diveShareStatus" role="status">Link + short result summary.</p>
    <p class="key-hint"><kbd>Space</kbd> run / replay <span>·</span> <kbd>R</kbd> reset</p>
  </aside>

  <section class="stage-card" id="diveStageCard" aria-label="Dive scene">
    <canvas id="diveCanvas" role="img" aria-label="Animated ocean scene: a probe dives through the water column, or a coast shows wind, currents and upwelling."></canvas>
    <div class="stage-hud stage-hud--top">
      <div class="hud-left">
        <span class="hud-chip hud-chip--place"><i class="dot" aria-hidden="true"></i><span id="divePlaceChip">WATER COLUMN</span></span>
        <span class="hud-chip hud-chip--status" id="diveStatusChip" data-mode="ready">READY</span>
      </div>
      <div class="hud-chip hud-chip--time" aria-label="Dive time"><span class="time-label" id="diveTimeLabel">T+</span><span id="diveTimeReadout">0.0</span><span class="time-unit" id="diveTimeUnit">s</span></div>
    </div>
    <div class="impact-banner" id="diveBanner" role="status" hidden><span class="impact-word" id="diveBannerWord">SEA FLOOR!</span><span class="impact-sub" id="diveBannerSub"></span></div>
    <div class="stage-hud stage-hud--bottom">
      <span class="hud-hint" id="diveHudHint">Press Dive to start</span>
      <div class="stage-controls">
        <button type="button" class="hud-btn" id="divePauseBtn" aria-label="Start the dive" title="Play / pause"><span id="divePauseIcon" aria-hidden="true"></span></button>
        <div class="speed-group" role="group" aria-label="Playback speed">
          <button type="button" class="dive-speed-btn" data-dive-speed="0.25" aria-pressed="false">¼×</button>
          <button type="button" class="dive-speed-btn" data-dive-speed="0.5" aria-pressed="false">½×</button>
          <button type="button" class="dive-speed-btn is-active" data-dive-speed="1" aria-pressed="true">1×</button>
          <button type="button" class="dive-speed-btn" data-dive-speed="2" aria-pressed="false">2×</button>
        </div>
      </div>
    </div>
  </section>

  <aside class="side-col" aria-label="Live measurements and results">
    <section class="panel telemetry" aria-labelledby="diveTelemetryTitle">
      <div class="panel-head panel-head--tight">
        <div><p class="panel-kicker">RIGHT NOW</p><h2 id="diveTelemetryTitle">Live dive</h2></div>
        <span class="coral-chip" id="diveModeChip"><i aria-hidden="true"></i><span id="diveModeChipText">SUNLIGHT ZONE</span></span>
      </div>
      <div class="depth-row">
        <div><p class="micro-label" id="diveBigLabel">Depth below surface</p><p class="depth-value"><span id="diveBigValue">0</span><span class="unit" id="diveBigUnit">m</span></p></div>
        <div class="depth-side">
          <span class="micro-label"><span id="diveSide1Label">Pressure</span> <b id="diveSide1Value">1.00 atm</b></span>
          <span class="micro-label"><span id="diveSide2Label">Probe density</span> <b id="diveSide2Value">1045 kg/m³</b></span>
        </div>
      </div>
      <div class="mini-stats">${statSlot(1)}${statSlot(2)}${statSlot(3)}${statSlot(4)}</div>
    </section>
    <section class="panel results" aria-labelledby="diveResultsTitle">
      <div class="panel-head panel-head--tight">
        <div><p class="panel-kicker">THE BOTTOM LINE</p><h2 id="diveResultsTitle">Dive results</h2></div>
        <span class="result-time" id="diveResultTime">Not run yet</span>
      </div>
      <div class="low-hero">
        <div class="low-head"><span class="micro-label" id="diveHeadLabel">Deepest point</span><span class="tag tag--predicted" id="diveHeadTag">PREDICTED</span></div>
        <div class="low-value"><span id="diveHeadValue">250</span><span class="unit" id="diveHeadUnit">m</span></div>
        <p class="low-sub" id="diveHeadSub">ideal estimate</p>
      </div>
      <div class="status-strip status-strip--ideal" id="diveStatusStrip">
        <span class="safety-icon" id="diveStatusIcon" aria-hidden="true">↓</span>
        <div class="safety-copy"><b id="diveStatusTitle">Ideal: probe sinks to the floor</b><span id="diveStatusSub">Ideal estimate with surface water density.</span></div>
        <span class="safety-badge" id="diveStatusBadge">IDEAL</span>
      </div>
      <dl class="facts">${factSlot(1)}${factSlot(2)}${factSlot(3)}${factSlot(4)}${factSlot(5)}${factSlot(6)}</dl>
      <p class="results-foot" id="diveResultsFoot">Change a dial to update the prediction.</p>
      <button type="button" class="btn btn-save-jump" id="diveSaveBtn" title="Finish a run to save the result" disabled>Save this run</button>
      <p class="result-save-note" id="diveSaveNote" role="status">Finish a run to save the result.</p>
    </section>
  </aside>
</section>

<section class="challenges" id="diveChallenges" aria-labelledby="diveChallengesTitle">
  <div class="challenges-head">
    <div><p class="eyebrow">SHORT CHALLENGES</p><h2 id="diveChallengesTitle">Pick a goal. <em>Beat your best.</em></h2></div>
    <div class="challenges-side">
      <p class="challenges-intro">Each challenge loads a starting rig. Run one full dive or current to get a pass or miss. Your best result is saved on this device.</p>
      <button type="button" class="text-btn challenge-clear-btn" id="diveBestsClearBtn" title="Remove all saved challenge bests from this device" disabled>Clear saved bests</button>
    </div>
  </div>
  <div class="challenge-grid" id="diveChallengeGrid"></div>
</section>

<section class="saved-jumps panel" id="diveSavedRuns" aria-labelledby="diveSavedTitle">
  <div class="saved-jumps-head">
    <div><p class="panel-kicker">YOUR DATA</p><h2 id="diveSavedTitle">Saved runs</h2></div>
    <div class="saved-jumps-actions">
      <button type="button" class="btn saved-import-btn" id="diveImportBtn" title="Load saved runs from a downloaded Swimmy Science JSON data file">Import data</button>
      <button type="button" class="btn saved-download-btn" id="diveDownloadBtn" title="No saved runs to download" disabled>Download data</button>
      <button type="button" class="text-btn saved-clear-btn" id="diveClearSavedBtn" title="No saved runs to clear" disabled>Clear all</button>
      <input type="file" id="diveImportInput" accept=".json,application/json" aria-label="Choose a Swimmy Science JSON data file to import" hidden>
    </div>
  </div>
  <p class="saved-jumps-intro">Saved runs stay in this browser on this device. Download a JSON data file to keep a copy. Import a Swimmy Science JSON file to bring saved runs back on another device.</p>
  <p class="saved-jumps-meta" id="diveSavedMeta">No saved runs yet. Finish a dive, then choose Save this run.</p>
  <p class="saved-jumps-status" id="diveSavedStatus" role="status"></p>
  <ul class="saved-jumps-list" id="diveSavedList"></ul>
</section>

<section class="timeline" id="diveTimeline" aria-labelledby="diveTimelineTitle">
  <div class="panel experiment-bar" aria-labelledby="diveExperimentsTitle">
    <div class="experiment-head">
      <div><p class="panel-kicker">ONE-CLICK EXPERIMENTS</p><h2 class="experiment-title" id="diveExperimentsTitle">Load a setup and compare</h2></div>
      <p class="experiment-hint">Each preset loads a known rig for this stage. Press Run this rig to play it here, or Run all presets to compare every preset for the stage at once. Your next run keeps the last one as a faint dashed line and a small numbers comparison.</p>
    </div>
    <div class="preset-row">
      <div class="preset-list" id="divePresetList" role="group" aria-label="Experiment presets"></div>
      <button type="button" class="preset-btn run-all-btn" id="diveRunAllBtn" aria-controls="diveAllPresetsResults" title="Simulate every preset for this stage and compare the numbers">Run all presets</button>
      <div class="experiment-actions">
        <div class="experiment-playback" role="group" aria-label="Dive playback controls">
          <button type="button" class="hud-btn" id="diveBarPauseBtn" aria-label="Start the dive" title="Play / pause"><span id="diveBarPauseIcon" aria-hidden="true"></span></button>
          <div class="speed-group" role="group" aria-label="Playback speed">
            <button type="button" class="dive-speed-btn" data-dive-speed="0.25" aria-pressed="false">¼×</button>
            <button type="button" class="dive-speed-btn" data-dive-speed="0.5" aria-pressed="false">½×</button>
            <button type="button" class="dive-speed-btn is-active" data-dive-speed="1" aria-pressed="true">1×</button>
            <button type="button" class="dive-speed-btn" data-dive-speed="2" aria-pressed="false">2×</button>
          </div>
        </div>
        <button type="button" class="drop-rig-btn" id="diveDropRigBtn" title="Run the current setup without scrolling up"><span id="diveDropRigLabel">Run this rig</span><span class="drop-rig-icon" aria-hidden="true">↓</span></button>
      </div>
    </div>
    <p class="preset-note" id="divePresetNote">Pick a preset, then press Run this rig. Change a dial or switch preset to keep this run for comparison.</p>

    <section class="all-presets" id="diveAllPresetsResults" aria-labelledby="diveAllPresetsTitle" hidden>
      <div class="all-presets-head"><p class="panel-kicker" id="diveAllPresetsTitle">All presets</p><p class="all-presets-hint" id="diveAllPresetsHint"></p></div>
      <div class="all-presets-table-wrap">
        <table class="all-presets-table">
          <caption class="sr-only">Simulated results for every preset on this stage</caption>
          <thead id="diveAllPresetsHead"></thead>
          <tbody id="diveAllPresetsBody"></tbody>
        </table>
      </div>
      <p class="table-scroll-hint">Swipe the table sideways to see more columns →</p>
    </section>

    <section class="run-compare" id="diveRunCompare" aria-labelledby="diveRunCompareTitle" hidden>
      <div class="run-compare-head"><p class="panel-kicker" id="diveRunCompareTitle">This run vs previous</p><p class="run-compare-hint" id="diveCompareHint">Run this rig to fill in this run.</p></div>
      <table class="run-compare-table">
        <caption class="sr-only">Numbers for this run compared with the previous run on this stage</caption>
        <thead><tr><th scope="col">Metric</th><th scope="col">This run</th><th scope="col">Previous</th></tr></thead>
        <tbody>${cmpRow(1, 'Result')}${cmpRow(2, 'Second number')}${cmpRow(3, 'Third number')}${cmpRow(4, 'Fourth number')}</tbody>
      </table>
    </section>
  </div>

  <article class="panel timeline-card">
    <div class="timeline-head">
      <div><p class="panel-kicker">DIVE TIMELINE</p><h2 id="diveTimelineTitle">How the dive unfolds</h2><p class="timeline-sub" id="diveTimelineSub">Depth and speed share one time axis.</p></div>
      <span class="timeline-status" id="diveTimelineStatus" data-mode="ready">READY</span>
    </div>
    <div class="timeline-series-legend" id="diveTimelineLegend"></div>
    <div class="timeline-canvas-wrap">
      <canvas id="diveTimelineCanvas" class="timeline-canvas" role="slider" tabindex="0" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" aria-valuetext="No time selected. Hover, tap, or use arrow keys to inspect the run." aria-describedby="diveReadoutHint" aria-label="Dive timeline graph."></canvas>
    </div>
    <section class="timeline-readout" aria-label="Selected timeline values">
      <div class="timeline-readout-head">
        <div class="timeline-readout-title"><p class="panel-kicker">TIMELINE READOUT</p><button type="button" class="text-btn timeline-readout-clear" id="diveReadoutClear" hidden>Clear</button></div>
        <p id="diveReadoutHint">Hover or tap the graph. Focus it and use ←/→, Home, End, or Page Up/Down. Esc clears.</p>
      </div>
      <dl class="timeline-readout-grid">${readoutSlot(1, 'Time')}${readoutSlot(2, 'Depth')}${readoutSlot(3, 'Speed')}${readoutSlot(4, 'Pressure')}${readoutSlot(5, 'Density')}</dl>
    </section>
    <div class="key-table-block">
      <div class="key-table-head"><p class="panel-kicker">NUMBERS AT KEY MOMENTS</p><p class="key-table-note" id="diveKeyTableNote">Milestones from the run.</p></div>
      <table class="key-table">
        <caption class="sr-only">Numbers at key moments of the dive</caption>
        <thead id="diveKeyTableHead"></thead>
        <tbody id="diveKeyTableBody"></tbody>
      </table>
    </div>
    <p class="table-scroll-hint">Swipe the table sideways to see more columns →</p>
  </article>
</section>

<section class="learn" id="diveLearn" aria-labelledby="diveLearnTitle">
  <div class="learn-head">
    <div><p class="eyebrow">THE SCIENCE</p><h2 id="diveLearnTitle">Why does density steer <em>the deep?</em></h2></div>
    <p class="learn-intro">Density is mass divided by volume. Cold, salty water is denser than warm, fresh water. Pressure grows with depth and density: about 1 extra atmosphere for every 10 m. Wind and Earth's rotation then steer currents and upwelling.</p>
  </div>
  <div class="learn-grid">
    <article class="panel formula-card" aria-labelledby="diveFormulaTitle">
      <div class="formula-top"><div><p class="panel-kicker">LIVE FORMULA</p><h3 id="diveFormulaTitle">Find density and pressure</h3></div><span class="tag tag--ideal" id="diveFormulaTag">IDEAL MODEL</span></div>
      <p class="formula-lede" id="diveFormulaLede">Density is mass divided by volume. Pressure under water grows with density and depth.</p>
      <div class="equation" id="diveEquation"></div>
      <div class="math-steps">${mathStep(1)}${mathStep(2)}${mathStep(3)}${mathStep(4)}</div>
      <dl class="symbol-key" id="diveSymbolKey"></dl>
      <div class="formula-foot"><span class="formula-foot-dot" aria-hidden="true"></span><p id="diveFormulaCompare"></p></div>
    </article>
    <div class="learn-side">
      <article class="panel effects-card" aria-labelledby="diveEffectsTitle">
        <p class="panel-kicker">PLAY WITH IT</p><h3 id="diveEffectsTitle">Four dials, four effects</h3>
        <ul class="effects-list" id="diveDensityEffects">
          <li><span class="effect-icon effect-icon--mass" aria-hidden="true">°C</span><p><b>Water temperature</b>Warm water is less dense. In cold water the same probe sinks faster and feels more buoyancy near the floor.</p></li>
          <li><span class="effect-icon effect-icon--co2" aria-hidden="true">psu</span><p><b>Salinity</b>Salt adds mass to each litre. Saltier water is denser, so the probe becomes more buoyant.</p></li>
          <li><span class="effect-icon effect-icon--sun" aria-hidden="true">kg</span><p><b>Ballast</b>Ballast adds mass but not volume, so probe density rises. It decides sink, hover or float.</p></li>
          <li><span class="effect-icon effect-icon--flow" aria-hidden="true">↓</span><p><b>Sea floor depth</b>Pressure grows by about 1 atm per 10 m. Deeper water is colder and denser, so measured pressure is a little higher than the ideal rule.</p></li>
        </ul>
        <ul class="effects-list" id="diveCurrentsEffects" hidden>
          <li><span class="effect-icon effect-icon--flow" aria-hidden="true">≈</span><p><b>Wind speed</b>Faster wind makes a faster surface current and stronger Ekman transport.</p></li>
          <li><span class="effect-icon effect-icon--sun" aria-hidden="true">N/S</span><p><b>Hemisphere</b>Earth's rotation turns the surface current to the right in the Northern Hemisphere and to the left in the Southern Hemisphere.</p></li>
          <li><span class="effect-icon effect-icon--co2" aria-hidden="true">coast</span><p><b>Coast side</b>The same wind can push water offshore (upwelling) or onshore (downwelling), depending on which side the ocean lies.</p></li>
          <li><span class="effect-icon effect-icon--mass" aria-hidden="true">↑</span><p><b>Upwelling</b>Water pushed offshore is replaced by cold, nutrient-rich deep water. Phytoplankton bloom near the surface.</p></li>
        </ul>
        <p class="effects-tip" id="diveEffectsTip">Try it: load the Thermocline trap preset. The ideal rule says the floor, but the probe stops inside the thermocline.</p>
      </article>
      <article class="panel reality-card" aria-labelledby="diveRealityTitle">
        <p class="panel-kicker">REALITY CHECK</p><h3 id="diveRealityTitle">Why the measured dive differs</h3>
        <p id="diveRealityText">The ideal rule uses only surface water density.</p>
        <p class="reality-model"><b>Model limits:</b> simplified two-layer ocean, linear density formula, arcade descent speed, constant wind. The thermocline is 60 m thick and the deep ocean is 4 °C. Tuned for study.</p>
        <p class="safety-note"><b>Study tool only.</b> Simplified density and pressure for practice. Never use this page to plan a real dive.</p>
      </article>
    </div>
  </div>

  <div class="chem-grid">
    <article class="panel chem-card" aria-labelledby="diveDensityCardTitle">
      <p class="panel-kicker">DENSITY CHECK</p><h3 id="diveDensityCardTitle">Mass, volume, density</h3>
      <p>The 10 L probe carries a ballast mass. Its density decides whether it sinks, floats or hovers.</p>
      <dl class="live-list">
        <div><dt>Probe mass (hull + ballast)</dt><dd><span id="diveLiveMass">10.45</span> kg</dd></div>
        <div><dt>Probe volume</dt><dd>10.0 L = 0.010 m³</dd></div>
        <div><dt>Probe density = m ÷ V</dt><dd><span id="diveLiveDensity">1045</span> kg/m³</dd></div>
      </dl>
      <p class="chem-note" id="diveDensityNote">Surface water is 1024 kg/m³. The probe is denser, so it sinks.</p>
    </article>
    <article class="panel chem-card" aria-labelledby="diveMeasureTitle">
      <p class="panel-kicker">MARINE MEASUREMENTS</p><h3 id="diveMeasureTitle">Ways to measure the sea</h3>
      <table class="dive-mini-table">
        <thead><tr><th scope="col">Unit</th><th scope="col">Same as</th></tr></thead>
        <tbody>
          <tr><th scope="row">Fathom</th><td>6 ft ≈ 1.83 m</td></tr>
          <tr><th scope="row">Knot</th><td>1 nautical mile per hour ≈ 1.852 km/h</td></tr>
          <tr><th scope="row">Nautical mile</th><td>1.852 km ≈ 1.151 statute miles</td></tr>
          <tr><th scope="row">League</th><td>3 nautical miles ≈ 5.56 km</td></tr>
          <tr><th scope="row">Statue mile</th><td>1.609 km (land mile)</td></tr>
          <tr><th scope="row">Atmosphere (atm)</th><td>101,325 Pa ≈ 14.7 psi</td></tr>
          <tr><th scope="row">Pounds per sq in (psi)</th><td>6,894.76 Pa</td></tr>
        </tbody>
      </table>
      <p class="chem-note">At sea level you feel 1 atm. Every 10 m of seawater adds about 1 more atm.</p>
    </article>
    <article class="panel chem-card" aria-labelledby="diveMotionTitle">
      <p class="panel-kicker">LAYERS, HEAT AND MOTION</p><h3 id="diveMotionTitle">How the ocean moves</h3>
      <ul class="effects-list">
        <li><span class="effect-icon effect-icon--sun" aria-hidden="true">☀</span><p><b>Sun -> wind -> cells</b>The Sun heats the sea and land. Warm air rises and cool air sinks, making convection cells. The moving air is wind.</p></li>
        <li><span class="effect-icon effect-icon--flow" aria-hidden="true">≈</span><p><b>Ekman spiral and gyres</b>Wind drags surface water. Earth's rotation turns it: about 45° to the right or left of the wind, deeper layers turn more and move slower. Big loops of currents are gyres.</p></li>
        <li><span class="effect-icon effect-icon--mass" aria-hidden="true">↑</span><p><b>Upwelling and layers</b>When wind pushes surface water offshore, cold deep water rises to replace it. This brings nutrients up and mixes the layers.</p></li>
        <li><span class="effect-icon effect-icon--co2" aria-hidden="true">°C</span><p><b>Ocean vs land</b>Water holds heat better than land. Land heats and cools faster, so land air gets hotter and colder. Ocean winds are stronger and steadier, and ocean temperatures are more stable.</p></li>
      </ul>
      <p class="chem-note"><b>Thermocline:</b> the layer where warm surface water changes quickly to cold deep water. It acts like a barrier between ocean layers.</p>
    </article>
  </div>

  <article class="panel dive-earth-card" aria-labelledby="diveEarthTitle">
    <p class="panel-kicker">INSIDE THE EARTH</p>
    <h3 id="diveEarthTitle">Layers by chemistry and by behaviour</h3>
    <p>Earth has three <b>chemical</b> layers (what it is made of) and five <b>physical</b> layers (how it behaves). They are two different ways to divide the same planet, not the same layers. Densities rise inward: crust is lightest, core is densest.</p>
    <div class="dive-earth-grid">
      <div class="dive-earth-canvas-wrap"><canvas id="diveEarthCanvas" role="img" aria-label="Cutaway of Earth showing its layers."></canvas></div>
      <div>
        <div class="dive-seg" role="group" aria-label="Choose a layer view">
          <button type="button" id="diveLayerChemical" class="is-active" aria-pressed="true">Chemical layers<span>crust · mantle · core</span></button>
          <button type="button" id="diveLayerPhysical" aria-pressed="false">Physical layers<span>lithosphere to inner core</span></button>
        </div>
        <div class="dive-layer-list" id="diveEarthList"></div>
        <p class="dive-layer-note" id="diveEarthNote"></p>
      </div>
    </div>
  </article>
</section>
`;
  }

  ID_KEYS.push('KeyTableNote');

  let scene = null;
  let graph = null;
  let dials = copy(DEFAULTS);
  let speed = 1;
  let state = 'ready';
  let playing = false;
  let sim = null;
  let prevRun = null;
  let lastCompleted = null;
  let playT = 0;
  let anchorT = 0;
  let startedAt = 0;
  let activePreset = null;
  let activeChallenge = null;
  let challengeAttempt = null;
  let bannerTimer = null;
  let savedRuns = [];
  let bests = {};
  let earthView = 'chemical';
  let earthSelected = 0;

  function copy(obj) {
    const out = {};
    Object.keys(obj).forEach(function (k) { out[k] = obj[k]; });
    return out;
  }

  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function rigWithDefaults(rig) {
    const out = copy(DEFAULTS);
    Object.keys(rig || {}).forEach(function (k) { out[k] = rig[k]; });
    return out;
  }

  function cap(key) {
    return key.charAt(0).toUpperCase() + key.slice(1);
  }

  function clampDial(key, raw) {
    const d = DIAL_DEFS[key];
    const n = Number(raw);
    if (!isFinite(n)) return dials[key];
    let v = Math.round((n - d.min) / d.step) * d.step + d.min;
    v = Math.min(d.max, Math.max(d.min, v));
    return Number(v.toFixed(d.decimals));
  }

  function formatDial(key, v) {
    return qf(v, DIAL_DEFS[key].decimals);
  }

  function syncDialInputs() {
    DIAL_KEYS.forEach(function (key) {
      const range = el[cap(key) + 'Range'];
      const num = el[cap(key) + 'Number'];
      if (range) range.value = String(dials[key]);
      if (num) num.value = formatDial(key, dials[key]);
    });
  }

  function applyDial(key, raw) {
    const next = clampDial(key, raw);
    if (next === dials[key]) {
      syncDialInputs();
      return;
    }
    dials = copy(dials);
    dials[key] = next;
    syncDialInputs();
    activePreset = null;
    resetToReady();
    el.PresetNote.textContent = DEFAULT_NOTE;
  }

  function bindDial(key) {
    const range = el[cap(key) + 'Range'];
    const num = el[cap(key) + 'Number'];
    if (range) {
      range.addEventListener('input', function () { applyDial(key, range.value); });
    }
    if (num) {
      function commit() {
        const next = clampDial(key, num.value);
        num.value = formatDial(key, next);
        if (next !== dials[key]) applyDial(key, next);
      }
      num.addEventListener('change', commit);
      num.addEventListener('blur', commit);
      num.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          commit();
        }
      });
    }
  }

  function syncSegs() {
    el.StageDensity.classList.toggle('is-active', dials.stage === 'density');
    el.StageDensity.setAttribute('aria-pressed', dials.stage === 'density' ? 'true' : 'false');
    el.StageCurrents.classList.toggle('is-active', dials.stage === 'currents');
    el.StageCurrents.setAttribute('aria-pressed', dials.stage === 'currents' ? 'true' : 'false');
    const groups = [
      ['data-dive-toward', dials.toward],
      ['data-dive-hemi', dials.hemisphere],
      ['data-dive-coast', dials.coast]
    ];
    groups.forEach(function (pair) {
      const nodes = document.querySelectorAll('#diveRoot [' + pair[0] + ']');
      for (let i = 0; i < nodes.length; i++) {
        const on = nodes[i].getAttribute(pair[0]) === pair[1];
        nodes[i].classList.toggle('is-active', on);
        nodes[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    });
  }

  function bindSegGroup(attr, field) {
    const nodes = document.querySelectorAll('#diveRoot [' + attr + ']');
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].addEventListener('click', function () {
        const val = nodes[i].getAttribute(attr);
        if (val === dials[field]) return;
        dials = copy(dials);
        dials[field] = val;
        syncSegs();
        activePreset = null;
        resetToReady();
        el.PresetNote.textContent = DEFAULT_NOTE;
      });
    }
  }

  function setStage(stage) {
    if (dials.stage === stage) return;
    dials = copy(dials);
    dials.stage = stage;
    activePreset = null;
    activeChallenge = null;
    syncSegs();
    resetToReady();
    el.PresetNote.textContent = DEFAULT_NOTE;
  }

  function resetDials() {
    const stage = dials.stage;
    dials = copy(DEFAULTS);
    dials.stage = stage;
    activePreset = null;
    activeChallenge = null;
    syncDialInputs();
    syncSegs();
    resetToReady();
    el.PresetNote.textContent = 'Dials reset to the starting rig.';
  }

  /* ---------- small UI setters ---------- */

  function setStat(i, labelText, value, unit, sub) {
    el['StatLabel' + i].textContent = labelText;
    el['StatValue' + i].textContent = value;
    el['StatUnit' + i].textContent = unit || '';
    el['StatSub' + i].textContent = sub || '';
  }

  function setFact(i, labelText, value) {
    el['FactLabel' + i].textContent = labelText;
    el['FactValue' + i].textContent = value;
  }

  function setStrip(kind, icon, title, sub, badge) {
    el.StatusStrip.className = 'status-strip status-strip--' + kind;
    el.StatusIcon.textContent = icon;
    el.StatusTitle.textContent = title;
    el.StatusSub.textContent = sub;
    el.StatusBadge.textContent = badge;
  }

  function setModeChip(mode, text) {
    if (mode) el.ModeChip.setAttribute('data-mode', mode);
    else el.ModeChip.removeAttribute('data-mode');
    el.ModeChipText.textContent = text;
  }

  function clearBanner() {
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = null;
    el.Banner.hidden = true;
  }

  function updateStageChrome() {
    const density = dials.stage === 'density';
    el.DensityControls.hidden = !density;
    el.CurrentsControls.hidden = density;
    el.PlaceChip.textContent = density ? 'WATER COLUMN' : 'COASTAL OCEAN';
    el.TelemetryTitle.textContent = density ? 'Live dive' : 'Live current';
    el.TimeLabel.textContent = density ? 'T+' : 'HOUR';
    el.TimeUnit.textContent = density ? 's' : 'h';
    el.TimelineTitle.textContent = density ? 'How the dive unfolds' : 'How the upwelling builds';
    el.TimelineSub.textContent = density
      ? 'Depth and speed share one time axis. Higher on the depth line means deeper below the surface.'
      : 'Upwelling, bloom and sea surface temperature over 24 hours.';
    el.DensityEffects.hidden = !density;
    el.CurrentsEffects.hidden = density;
    el.EffectsTip.textContent = density
      ? 'Try it: load the Thermocline trap preset. The ideal rule says the floor, but the probe stops inside the thermocline.'
      : 'Try it: load West-coast upwelling, then flip the wind direction. The outcome changes from upwelling to downwelling.';
    el.RealityText.textContent = density
      ? 'The ideal rule uses only surface water density. In the real dive the probe passes into the thermocline, where cold deep water is denser. A probe that should sink can stop mid-water, and pressure at the floor is a little higher than the ideal value.'
      : 'The ideal rule gives the steady-state surface current and upwelling index. In the 24-hour run, upwelling builds over about 5 hours, so the bloom lags behind the wind. Deeper water turns further and moves slower: that is the Ekman spiral.';

    el.TimelineLegend.innerHTML = density
      ? '<span class="series-key"><i class="dive-swatch" style="background:#FF5E3A"></i>Depth <small>m</small></span><span class="series-key"><i class="dive-swatch" style="background:#C98A00"></i>Speed <small>m/s</small></span><span class="series-key" id="divePreviousKey" hidden><i class="dive-swatch dive-swatch--prev"></i>Previous run <small>faint</small></span>'
      : '<span class="series-key"><i class="dive-swatch" style="background:#FF5E3A"></i>Upwelling index <small>/ 100</small></span><span class="series-key"><i class="dive-swatch" style="background:#3E9B57"></i>Bloom index <small>%</small></span><span class="series-key"><i class="dive-swatch" style="background:#C98A00"></i>SST <small>°C</small></span><span class="series-key" id="divePreviousKey" hidden><i class="dive-swatch dive-swatch--prev"></i>Previous run <small>faint</small></span>';
    el.PreviousKey = document.getElementById('divePreviousKey');

    const readoutLabels = density
      ? ['Time (s)', 'Depth (m)', 'Speed (m/s)', 'Pressure (atm)', 'Water density (kg/m³)']
      : ['Time (h)', 'Upwelling index', 'Bloom index', 'Sea surface temp (°C)', 'Surface current (m/s)'];
    readoutLabels.forEach(function (t, i) { el['ReadoutLabel' + (i + 1)].textContent = t; });

    el.KeyTableHead.innerHTML = density
      ? '<tr><th scope="col">Moment</th><th scope="col">Depth <small>m</small></th><th scope="col">Speed <small>m/s</small></th><th scope="col">Pressure <small>atm</small></th><th scope="col">Water density <small>kg/m³</small></th></tr>'
      : '<tr><th scope="col">Moment</th><th scope="col">Upwelling index</th><th scope="col">Bloom index</th><th scope="col">SST <small>°C</small></th><th scope="col">Surface current <small>m/s</small></th></tr>';
    el.KeyTableNote.textContent = density
      ? 'Depth, speed, pressure and water density at key moments of the dive.'
      : 'Upwelling, bloom and sea surface temperature over the 24-hour run.';

    const cmpLabels = density
      ? ['Deepest point', 'Pressure at end', 'Dive time', 'Peak speed']
      : ['Upwelling index', 'Bloom index', 'Sea surface temp', 'Surface current'];
    cmpLabels.forEach(function (t, i) { el['CmpLabel' + (i + 1)].textContent = t; });
  }

  /* ---------- learn cards (live) ---------- */

  function symbolHtml(items) {
    return items.map(function (it) {
      return '<div><dt>' + it[0] + '</dt><dd>' + it[1] + '</dd></div>';
    }).join('');
  }

  function updateLearnDensity(ideal, run) {
    el.FormulaTitle.textContent = 'Find density and pressure';
    el.FormulaTag.textContent = 'IDEAL MODEL · SURFACE DENSITY';
    el.FormulaLede.textContent = 'Density is mass divided by volume. Pressure under water grows with density and depth: about 1 extra atm for every 10 m.';
    el.Equation.innerHTML = '<span><i>ρ</i> = <i>m</i> ÷ <i>V</i></span> <span class="eq-op">·</span> <span><i>P</i> = <i>P</i><sub>0</sub> + <i>ρ g h</i></span>';
    el.MathTitle1.textContent = 'Find the probe mass';
    el.MathStep1.textContent = 'm = hull 9.8 kg + ballast ' + qf(dials.ballast, 2) + ' kg = ' + qf(ideal.probeMass, 2) + ' kg';
    el.MathTitle2.textContent = 'Find the probe density';
    el.MathStep2.textContent = 'ρ = m ÷ V = ' + qf(ideal.probeMass, 2) + ' kg ÷ 0.010 m³ = ' + qf(ideal.probeDensity, 0) + ' kg/m³';
    el.MathTitle3.textContent = 'Find the surface water density';
    el.MathStep3.textContent = 'ρ = 1000 + 0.8 × ' + qf(dials.sal, 0) + ' − 0.25 × (' + qf(dials.temp, 0) + ' − 4) = ' + qf(ideal.rhoSurface, 1) + ' kg/m³';
    el.MathTitle4.textContent = 'Find the ideal pressure at the floor';
    el.MathStep4.textContent = 'P = 101,325 + ' + qf(ideal.rhoSurface, 1) + ' × 9.81 × ' + qf(dials.floor, 0) + ' = ' + qf(ideal.floorPressureAtm, 2) + ' atm = ' + qf(ideal.floorPressurePsi, 0) + ' psi';
    el.SymbolKey.innerHTML = symbolHtml([
      ['ρ', 'density (kg/m³)'],
      ['m', 'mass (kg)'],
      ['V', 'volume (m³): 10 L = 0.010 m³'],
      ['g', 'gravity, 9.81 m/s²'],
      ['P₀', 'surface pressure: 1 atm = 101,325 Pa'],
      ['h', 'depth below the surface (m)']
    ]);
    if (run) {
      const gap = run.outcome === 'floor' ? run.pressureAtm - ideal.floorPressureAtm : null;
      el.FormulaCompare.textContent = 'Ideal deepest point: ' + qf(ideal.depth, 0) + ' m. Measured deepest point: ' + qf(run.finalDepth, 1) + ' m' +
        (gap != null ? ' · measured pressure is ' + qf(gap, 2) + ' atm above the ideal rule because cold deep water is denser.' : '.');
    } else {
      el.FormulaCompare.textContent = 'Ideal deepest point: ' + qf(ideal.depth, 0) + ' m. Run the dive to compare it with the measured dive.';
    }
  }

  function updateLearnCurrents(ideal, run) {
    el.FormulaTitle.textContent = 'Push water offshore, pull nutrients up';
    el.FormulaTag.textContent = 'IDEAL MODEL · STEADY STATE';
    el.FormulaLede.textContent = 'Wind drags the surface water and Earth\'s rotation turns it: 45° to the right in the Northern Hemisphere, 45° to the left in the Southern Hemisphere. The surface current is about 3% of the wind speed.';
    el.Equation.innerHTML = '<span><i>surface current</i> = 0.03 × <i>wind</i></span> <span class="eq-op">·</span> <span><i>turn</i> = 45° ' + ideal.turn + '</span><span class="eq-answer">→&nbsp; upwelling index = ' + qf(ideal.upwellingIndex, 0) + ' / 100</span>';
    const offshoreShare = qf(Math.max(0, ideal.offshoreComponent) / Math.SQRT1_2 * 100, 0);
    el.MathTitle1.textContent = 'Read the wind';
    el.MathStep1.textContent = 'Wind ' + qf(dials.wind, 0) + ' m/s toward ' + dials.toward + ' on a ' + dials.coast + ' coast (' + dials.hemisphere + ' hemisphere).';
    el.MathTitle2.textContent = 'Turn the surface current';
    el.MathStep2.textContent = 'Ekman spiral: surface water turns 45° to the ' + ideal.turn + ' of the wind → surface current = 0.03 × ' + qf(dials.wind, 0) + ' = ' + qf(ideal.surfaceCurrent, 2) + ' m/s.';
    el.MathTitle3.textContent = 'Find the offshore share';
    el.MathStep3.textContent = 'Offshore share of the current = ' + offshoreShare + '% → upwelling index = 100 × (' + qf(dials.wind, 0) + ' ÷ 20) × ' + qf(Math.max(0, ideal.offshoreComponent) / Math.SQRT1_2, 2) + ' = ' + qf(ideal.upwellingIndex, 0);
    el.MathTitle4.textContent = 'Check downwelling and sea surface temp';
    el.MathStep4.textContent = 'Downwelling index = ' + qf(ideal.downwellingIndex, 0) + ' · ideal sea surface temp = 26 − 6 × ' + qf(ideal.upwellingIndex / 100, 2) + ' + 1.5 × ' + qf(ideal.downwellingIndex / 100, 2) + ' = ' + qf(ideal.sst, 1) + ' °C';
    el.SymbolKey.innerHTML = symbolHtml([
      ['Ekman transport', 'net movement of surface water, 90° from the wind'],
      ['upwelling', 'deep water rises to replace surface water pushed offshore'],
      ['gyre', 'large circle of surface currents in an ocean basin'],
      ['thermocline', 'layer between warm surface water and cold deep water'],
      ['convection cell', 'warm air rises, cool air sinks: this makes wind'],
      ['land vs ocean', 'land heats and cools faster; ocean winds are stronger and steadier']
    ]);
    if (run) {
      el.FormulaCompare.textContent = run.endUpwell > 1
        ? 'Ideal upwelling index: ' + qf(ideal.upwellingIndex, 0) + '. Measured after 24 h: ' + qf(run.endUpwell, 0) + ' — the bloom builds over about 5 hours.'
        : 'Ideal upwelling index: 0. No offshore push means no upwelling and no bloom. Change the wind direction, hemisphere or coast side.';
    } else {
      el.FormulaCompare.textContent = 'Ideal upwelling index: ' + qf(ideal.upwellingIndex, 0) + '. Run the current to compare it with the measured 24-hour result.';
    }
  }

  /* ---------- ready state (ideal prediction) ---------- */

  function updateReadyUI() {
    const density = dials.stage === 'density';
    const dIdeal = M.computeIdeal(dials);

    el.LiveMass.textContent = qf(dIdeal.probeMass, 2);
    el.LiveDensity.textContent = qf(dIdeal.probeDensity, 0);
    el.DensityNote.textContent = dIdeal.outcome === 'floor'
      ? 'Surface water is ' + qf(dIdeal.rhoSurface, 1) + ' kg/m³. The probe is denser, so the ideal rule says it sinks.'
      : 'Surface water is ' + qf(dIdeal.rhoSurface, 1) + ' kg/m³. The probe is lighter, so the ideal rule says it floats.';
    el.ProbeHint.textContent = qf(dIdeal.probeDensity, 0) + ' kg/m³';
    el.FloorPressureHint.textContent = qf(dIdeal.floorPressureAtm, 1) + ' atm';
    el.AdvancedSummary.textContent = 'Thermocline top ' + qf(dials.thermo, 0) + ' m';
    el.WindHint.textContent = qf(M.CURRENT_PCT * dials.wind, 2) + ' m/s';

    if (density) {
      const ideal = dIdeal;
      el.SetupNoteMain.textContent = '10 L probe: ' + qf(ideal.probeMass, 2) + ' kg → ' + qf(ideal.probeDensity, 0) + ' kg/m³.';
      el.SetupNoteSub.textContent = 'Surface water ' + qf(ideal.rhoSurface, 1) + ' kg/m³ · deep water ' + qf(ideal.rhoDeep, 1) + ' kg/m³. Thermocline ' + Math.round(dials.thermo) + '–' + Math.round(dials.thermo + THERMO_WIDTH) + ' m. Ideal floor pressure ' + qf(ideal.floorPressureAtm, 1) + ' atm (' + qf(ideal.floorPressurePsi, 0) + ' psi).';

      el.BigLabel.textContent = 'Depth below surface';
      el.BigValue.textContent = '0';
      el.BigUnit.textContent = 'm';
      el.Side1Label.textContent = 'Pressure';
      el.Side1Value.textContent = '1.00 atm';
      el.Side2Label.textContent = 'Probe density';
      el.Side2Value.textContent = qf(ideal.probeDensity, 0) + ' kg/m³';
      setModeChip('thriving', 'SUNLIGHT ZONE');
      setStat(1, 'Pressure', '1.00', ' atm', '14.7 psi at the surface');
      setStat(2, 'Water density', qf(ideal.rhoSurface, 1), ' kg/m³', qf(dials.temp, 0) + ' °C surface water');
      setStat(3, 'Probe density', qf(ideal.probeDensity, 0), ' kg/m³', 'mass ' + qf(ideal.probeMass, 2) + ' kg ÷ 10 L');
      setStat(4, 'Speed', '0.0', ' m/s', 'not diving yet');

      el.HeadLabel.textContent = 'Deepest point';
      el.HeadTag.textContent = 'PREDICTED';
      el.HeadTag.className = 'tag tag--predicted';
      el.HeadValue.textContent = qf(ideal.depth, 0);
      el.HeadUnit.textContent = 'm';
      el.HeadSub.textContent = ideal.outcome === 'floor'
        ? 'ideal estimate · probe is denser than surface water (' + qf(ideal.rhoSurface, 1) + ' kg/m³)'
        : 'ideal estimate · probe is lighter than surface water (' + qf(ideal.rhoSurface, 1) + ' kg/m³)';
      if (ideal.outcome === 'floor') {
        setStrip('thriving', '↓', 'Ideal: probe sinks to the floor at ' + qf(dials.floor, 0) + ' m', 'Surface water is ' + qf(ideal.rhoSurface, 1) + ' kg/m³. The ideal rule ignores the colder, denser deep layer.', 'IDEAL');
      } else {
        setStrip('ideal', '↑', 'Ideal: probe floats at the surface', 'Probe density ' + qf(ideal.probeDensity, 0) + ' is below surface water ' + qf(ideal.rhoSurface, 1) + ' kg/m³.', 'IDEAL');
      }
      setFact(1, 'Surface water density', qf(ideal.rhoSurface, 1) + ' kg/m³');
      setFact(2, 'Deep water density', qf(ideal.rhoDeep, 1) + ' kg/m³');
      setFact(3, 'Probe density', qf(ideal.probeDensity, 0) + ' kg/m³');
      setFact(4, 'Ideal floor pressure', qf(ideal.floorPressureAtm, 1) + ' atm');
      setFact(5, 'Floor pressure in psi', qf(ideal.floorPressurePsi, 0) + ' psi');
      setFact(6, 'Thermocline band', Math.round(dials.thermo) + '–' + Math.round(dials.thermo + THERMO_WIDTH) + ' m');
      updateLearnDensity(ideal, null);
      el.RunBtnLabel.textContent = 'Dive';
      el.HudHint.textContent = 'Press Dive to start';
    } else {
      const ideal = M.computeCurrentsIdeal(dials);
      el.SetupNoteMain.textContent = 'Wind ' + qf(dials.wind, 0) + ' m/s toward ' + dials.toward + ' on a ' + dials.coast + ' coast (' + dials.hemisphere + ' hemisphere).';
      let sub = 'Surface current turns 45° to the ' + ideal.turn + ' of the wind (Ekman spiral). ';
      if (ideal.outcome === 'upwelling') sub += 'Ekman transport pushes surface water away from the coast: upwelling can start.';
      else if (ideal.outcome === 'downwelling') sub += 'Ekman transport pushes surface water toward the coast: downwelling.';
      else sub += 'Light wind: weak transport, so little upwelling.';
      el.SetupNoteSub.textContent = sub;

      el.BigLabel.textContent = 'Upwelling index';
      el.BigValue.textContent = '0';
      el.BigUnit.textContent = '/ 100';
      el.Side1Label.textContent = 'Surface current';
      el.Side1Value.textContent = qf(ideal.surfaceCurrent, 2) + ' m/s';
      el.Side2Label.textContent = 'Turn from wind';
      el.Side2Value.textContent = '45° ' + ideal.turn;
      setModeChip('', 'CALM');
      setStat(1, 'Wind speed', qf(dials.wind, 0), ' m/s', 'blows ' + dials.toward + ' along the coast');
      setStat(2, 'Bloom index', '0', ' %', 'phytoplankton response');
      setStat(3, 'Sea surface temp', qf(M.START_SST, 0), ' °C', 'starts warm at 26 °C');
      setStat(4, 'Surface current', qf(ideal.surfaceCurrent, 2), ' m/s', 'about 3% of wind speed');

      el.HeadLabel.textContent = 'Upwelling index';
      el.HeadTag.textContent = 'PREDICTED';
      el.HeadTag.className = 'tag tag--predicted';
      el.HeadValue.textContent = qf(ideal.upwellingIndex, 0);
      el.HeadUnit.textContent = '/ 100';
      el.HeadSub.textContent = 'ideal steady state · surface current ' + qf(ideal.surfaceCurrent, 2) + ' m/s, 45° to the ' + ideal.turn + ' of the wind';
      if (ideal.outcome === 'upwelling') {
        setStrip('thriving', '↑', 'Ideal: upwelling brings cold nutrients up', 'Wind pushes surface water away from the ' + dials.coast + ' coast. Cold deep water rises to replace it.', 'IDEAL');
      } else if (ideal.outcome === 'downwelling') {
        setStrip('stressed', '↓', 'Ideal: downwelling pushes water onshore', 'Surface water piles toward the ' + dials.coast + ' coast and sinks. No bloom.', 'IDEAL');
      } else {
        setStrip('ideal', '≈', 'Ideal: calm water, little upwelling', 'Light wind gives a weak surface current and almost no vertical movement.', 'IDEAL');
      }
      setFact(1, 'Wind speed', qf(dials.wind, 0) + ' m/s toward ' + dials.toward);
      setFact(2, 'Surface current (ideal)', qf(ideal.surfaceCurrent, 2) + ' m/s');
      setFact(3, 'Ekman turn', '45° to the ' + ideal.turn + ' of the wind');
      setFact(4, 'Upwelling index', qf(ideal.upwellingIndex, 0) + ' / 100');
      setFact(5, 'Downwelling index', qf(ideal.downwellingIndex, 0) + ' / 100');
      setFact(6, 'Sea surface temp (ideal)', qf(ideal.sst, 1) + ' °C');
      updateLearnCurrents(ideal, null);
      el.RunBtnLabel.textContent = 'Run the current';
      el.HudHint.textContent = 'Press Run the current to start';
    }

    el.ResultTime.textContent = 'Not run yet';
    el.ResultsFoot.textContent = 'Change a dial to update the prediction.';
    el.SaveBtn.disabled = true;
    el.SaveNote.textContent = 'Finish a run to save the result.';
    el.SaveNote.className = 'result-save-note';
    el.DropRigLabel.textContent = 'Run this rig';
    el.TimeReadout.textContent = '0.0';
    renderPresets();
  }

  /* ---------- live telemetry while running ---------- */

  function updateLive(sample) {
    if (!sim || !sample) return;
    if (sim.stage === 'density') {
      const depth = sample.y;
      el.BigValue.textContent = qf(depth, 1);
      el.Side1Value.textContent = qf(sample.pressureAtm, 2) + ' atm';
      el.Side2Value.textContent = qf(sim.probeDensity, 0) + ' kg/m³';
      const zone = M.zoneAt(depth);
      setModeChip(depth < 200 ? 'thriving' : depth < 1000 ? 'stressed' : 'dead', zone);
      setStat(1, 'Pressure', qf(sample.pressureAtm, 2), ' atm', qf(sample.pressurePsi, 0) + ' psi');
      const tempHere = M.tempAtDepth(Math.min(sim.dials.floor, depth), sim.dials.temp, sim.dials.thermo);
      setStat(2, 'Water density', qf(sample.rhoW, 1), ' kg/m³', qf(tempHere, 1) + ' °C at this depth');
      setStat(3, 'Probe density', qf(sim.probeDensity, 0), ' kg/m³', 'mass ' + qf(sim.probeMass, 2) + ' kg ÷ 10 L');
      setStat(4, 'Speed', qf(Math.abs(sample.v), 1), ' m/s', 'dive time ' + qf(sample.t, 1) + ' s');
      el.TimeReadout.textContent = qf(sample.t, 1);
      el.HeadValue.textContent = qf(depth, 1);
      el.HeadSub.textContent = 'live depth · ideal was ' + qf(sim.ideal.depth, 0) + ' m';
      el.HudHint.textContent = 'Depth ' + qf(depth, 0) + ' m · ' + zone.toLowerCase();
    } else {
      el.BigValue.textContent = qf(sample.upwell, 0);
      el.Side1Value.textContent = qf(sim.surfaceCurrent, 2) + ' m/s';
      el.Side2Value.textContent = '45° ' + sim.turn;
      let mode = '';
      let chip = 'CALM';
      if (sample.upwell >= 25) { mode = 'thriving'; chip = 'UPWELLING'; }
      else if (sample.downwell >= 25) { mode = 'stressed'; chip = 'DOWNWELLING'; }
      setModeChip(mode, chip);
      setStat(1, 'Wind speed', qf(dials.wind, 0), ' m/s', 'blows ' + dials.toward + ' along the coast');
      setStat(2, 'Bloom index', qf(sample.bloom, 0), ' %', 'phytoplankton response');
      setStat(3, 'Sea surface temp', qf(sample.sst, 1), ' °C', 'started at ' + M.START_SST + ' °C');
      setStat(4, 'Nutrients', qf(sample.nutrients, 0), ' %', 'upwelled from deep water');
      el.TimeReadout.textContent = qf(sample.t, 1);
      el.HeadValue.textContent = qf(sample.upwell, 0);
      el.HeadSub.textContent = 'live index after ' + qf(sample.t, 1) + ' h · ideal ' + qf(sim.ideal.upwellingIndex, 0);
      el.HudHint.textContent = 'Hour ' + qf(sample.t, 1) + ' · upwelling ' + qf(sample.upwell, 0) + ' / 100';
    }
  }

  /* ---------- HUD, playback controls ---------- */

  function updateControlIcons() {
    const running = state === 'running';
    const icon = running ? ICON_PAUSE : ICON_PLAY;
    if (el.PauseIcon) el.PauseIcon.innerHTML = icon;
    if (el.BarPauseIcon) el.BarPauseIcon.innerHTML = icon;
    const label = running ? 'Pause the run' : state === 'paused' ? 'Continue the run' : state === 'done' ? 'Replay the run' : 'Start the run';
    if (el.PauseBtn) el.PauseBtn.setAttribute('aria-label', label);
    if (el.BarPauseBtn) el.BarPauseBtn.setAttribute('aria-label', label);
  }

  function updateSpeedUI() {
    const nodes = document.querySelectorAll('#diveRoot .dive-speed-btn');
    for (let i = 0; i < nodes.length; i++) {
      const on = Number(nodes[i].getAttribute('data-dive-speed')) === speed;
      nodes[i].classList.toggle('is-active', on);
      nodes[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function updateHudState() {
    const chip = el.StatusChip;
    if (state === 'ready') {
      chip.setAttribute('data-mode', 'ready');
      chip.textContent = 'READY';
    } else if (state === 'running') {
      chip.setAttribute('data-mode', 'running');
      chip.textContent = 'RUNNING';
    } else if (state === 'paused') {
      chip.setAttribute('data-mode', 'paused');
      chip.textContent = 'PAUSED';
      el.HudHint.textContent = 'Paused · press play to continue';
    } else if (state === 'done') {
      chip.setAttribute('data-mode', 'done');
      chip.textContent = 'FINISHED';
      if (sim) el.HudHint.textContent = 'Run finished · ' + (M.OUTCOME_LABEL[sim.outcome] || 'DONE').toLowerCase();
    }
  }

  function setTimelineStatus(text, mode) {
    el.TimelineStatus.textContent = text;
    el.TimelineStatus.setAttribute('data-mode', mode);
  }

  function togglePlay() {
    if (state === 'ready' || state === 'done') {
      startRun();
      return;
    }
    if (state === 'running') {
      anchorT = playT;
      playing = false;
      state = 'paused';
      setTimelineStatus('PAUSED', 'paused');
    } else if (state === 'paused') {
      startedAt = performance.now();
      anchorT = playT;
      playing = true;
      state = 'running';
      setTimelineStatus('RUNNING', 'running');
    }
    updateControlIcons();
    updateHudState();
  }

  function resetRun() {
    clearBanner();
    resetToReady();
    el.PresetNote.textContent = DEFAULT_NOTE;
  }

  /* ---------- timeline graph ---------- */

  function sampleFor(stageName, s, t) {
    return stageName === 'density' ? M.sampleAt(s.samples, t) : M.sampleCurrentsAt(s, t);
  }

  function niceMax(v) {
    if (v <= 4) return 4;
    if (v <= 8) return 8;
    if (v <= 12) return 12;
    if (v <= 20) return 20;
    if (v <= 40) return 40;
    return Math.ceil(v / 10) * 10;
  }

  function onGraphCursor(t) {
    if (t == null || !sim) {
      for (let i = 1; i <= 5; i++) el['ReadoutValue' + i].textContent = '—';
      el.ReadoutClear.hidden = true;
      return;
    }
    const s = sampleFor(sim.stage, sim, t);
    if (!s) return;
    if (sim.stage === 'density') {
      el.ReadoutValue1.textContent = qf(s.t, 2) + ' s';
      el.ReadoutValue2.textContent = qf(s.y, 1) + ' m';
      el.ReadoutValue3.textContent = qf(Math.abs(s.v), 1) + ' m/s';
      el.ReadoutValue4.textContent = qf(s.pressureAtm, 2) + ' atm';
      el.ReadoutValue5.textContent = qf(s.rhoW, 1) + ' kg/m³';
    } else {
      el.ReadoutValue1.textContent = qf(s.t, 2) + ' h';
      el.ReadoutValue2.textContent = qf(s.upwell, 1);
      el.ReadoutValue3.textContent = qf(s.bloom, 1) + '%';
      el.ReadoutValue4.textContent = qf(s.sst, 2) + ' °C';
      el.ReadoutValue5.textContent = qf(s.currentSpeed, 2) + ' m/s';
    }
    el.ReadoutClear.hidden = false;
  }

  function createGraph() {
    const canvas = el.TimelineCanvas;
    if (!canvas) return { setData: function () {}, setPlayT: function () {}, clearCursor: function () {}, draw: function () {} };
    const ctx = canvas.getContext('2d');
    let cssW = 1;
    let cssH = 1;
    let dpr = 1;
    let stageName = 'density';
    let curSim = null;
    let prevSim = null;
    let playHead = 0;
    let cursorT = null;
    let cursorSource = null;
    const L = { x0: 46, y0: 16, plotW: 10, plotH: 10 };

    if (!ctx) return { setData: function () {}, setPlayT: function () {}, clearCursor: function () {}, draw: function () {} };

    function resize() {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const nd = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.max(1, Math.round(w * nd));
      const ph = Math.max(1, Math.round(h * nd));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      cssW = w;
      cssH = h;
      dpr = nd;
    }
    if (window.ResizeObserver && canvas.parentElement) {
      const ro = new ResizeObserver(function () { resize(); draw(); });
      ro.observe(canvas.parentElement);
    }
    window.addEventListener('resize', function () { resize(); draw(); });
    resize();

    function cfg() {
      if (stageName === 'density') {
        const floor = curSim ? curSim.dials.floor : dials.floor;
        const xMax = curSim ? Math.max(1, curSim.samples[curSim.samples.length - 1].t) : M.MAX_T;
        const maxV = curSim ? niceMax(Math.max(4, curSim.peakSpeed * 1.15)) : 40;
        return {
          xMax: xMax,
          xUnit: 's',
          leftMax: Math.max(50, floor),
          leftLabel: 'DEPTH',
          rightMax: maxV,
          rightLabel: 'SPEED',
          series: [
            { get: function (s) { return s.y; }, axis: 'left', color: '#FF5E3A', width: 2.8, area: true },
            { get: function (s) { return Math.abs(s.v); }, axis: 'right', color: '#C98A00', width: 2.2 }
          ],
          prevGet: function (s) { return s.y; }
        };
      }
      return {
        xMax: M.CURRENT_HOURS,
        xUnit: 'h',
        leftMax: 100,
        leftLabel: 'INDEX',
        rightMax: 30,
        rightLabel: 'SST °C',
        series: [
          { get: function (s) { return s.upwell; }, axis: 'left', color: '#FF5E3A', width: 2.8, area: true },
          { get: function (s) { return s.bloom; }, axis: 'left', color: '#3E9B57', width: 2.2 },
          { get: function (s) { return s.sst; }, axis: 'right', color: '#C98A00', width: 2.2 }
        ],
        prevGet: function (s) { return s.bloom; }
      };
    }

    function draw() {
      resize();
      const w = cssW;
      const h = cssH;
      const c = cfg();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      L.x0 = w < 520 ? 38 : 46;
      const padRight = w < 520 ? 40 : 48;
      L.y0 = 28;
      const padBottom = 44;
      L.plotW = Math.max(10, w - L.x0 - padRight);
      L.plotH = Math.max(10, h - L.y0 - padBottom);
      const x1 = L.x0 + L.plotW;
      const y1 = L.y0 + L.plotH;

      fillRound(L.x0, L.y0, L.plotW, L.plotH, 8, 'rgba(255, 253, 246, 0.6)');

      if (!curSim) {
        ctx.fillStyle = '#5C6F79';
        ctx.font = '500 12px "DM Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(stageName === 'density' ? 'Run the dive to draw the timeline.' : 'Run the current to draw the timeline.', L.x0 + L.plotW / 2, L.y0 + L.plotH / 2 - 6);
        ctx.font = '400 10.5px "Space Grotesk", Arial, sans-serif';
        ctx.fillText('Depth, speed and pressure will appear here.', L.x0 + L.plotW / 2, L.y0 + L.plotH / 2 + 13);
        ctx.textAlign = 'left';
        canvas.setAttribute('aria-valuemax', '0');
        canvas.setAttribute('aria-valuenow', '0');
        return;
      }

      function xForT(t) {
        return L.x0 + M.clamp(t / c.xMax, 0, 1) * L.plotW;
      }
      function yFor(v, max) {
        return L.y0 + L.plotH - M.clamp(v / max, 0, 1) * L.plotH;
      }
      function yForSeries(s, series) {
        return series.axis === 'left' ? yFor(s, c.leftMax) : yFor(s, c.rightMax);
      }

      // grid + axes
      ctx.font = '500 9.5px "DM Mono", ui-monospace, monospace';
      ctx.textBaseline = 'middle';
      for (let i = 0; i <= 4; i++) {
        const f = i / 4;
        const y = L.y0 + L.plotH - f * L.plotH;
        ctx.strokeStyle = 'rgba(14, 42, 58, 0.10)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(L.x0, y);
        ctx.lineTo(x1, y);
        ctx.stroke();
        ctx.fillStyle = '#5C6F79';
        ctx.textAlign = 'right';
        ctx.fillText(qf(c.leftMax * f, 0), L.x0 - 6, y);
        ctx.textAlign = 'left';
        ctx.fillText(qf(c.rightMax * f, c.rightMax < 10 ? 1 : 0), x1 + 7, y);
      }
      ctx.font = '500 8.5px "DM Mono", ui-monospace, monospace';
      ctx.fillStyle = '#5C6F79';
      ctx.textAlign = 'left';
      ctx.fillText(c.leftLabel, 6, L.y0 - 14);
      ctx.fillText('TIME ' + c.xUnit, L.x0, y1 + 32);
      ctx.textAlign = 'right';
      ctx.fillText(c.rightLabel, w - 6, L.y0 - 14);
      ctx.textAlign = 'center';
      for (let i = 0; i <= 4; i++) {
        const t = c.xMax * i / 4;
        const x = xForT(t);
        ctx.strokeStyle = 'rgba(14, 42, 58, 0.10)';
        ctx.beginPath();
        ctx.moveTo(x, L.y0);
        ctx.lineTo(x, y1);
        ctx.stroke();
        ctx.fillStyle = '#5C6F79';
        ctx.fillText(qf(t, c.xMax < 10 ? 1 : 0), x, y1 + 14);
      }

      // area under first series
      const first = c.series[0];
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(xForT(0), y1);
      curSim.samples.forEach(function (s) {
        ctx.lineTo(xForT(s.t), yForSeries(first.get(s), first));
      });
      ctx.lineTo(xForT(c.xMax), y1);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, L.y0, 0, y1);
      grad.addColorStop(0, 'rgba(255, 94, 58, 0.22)');
      grad.addColorStop(1, 'rgba(255, 94, 58, 0.03)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();

      // previous run (faint dashed)
      if (prevSim) {
        ctx.save();
        ctx.strokeStyle = '#9AA3A8';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        prevSim.samples.forEach(function (s, i) {
          const x = xForT(s.t);
          const y = yForSeries(c.prevGet(s), first);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.restore();
      }

      // series lines
      c.series.forEach(function (series) {
        ctx.save();
        ctx.beginPath();
        curSim.samples.forEach(function (s, i) {
          const x = xForT(s.t);
          const y = yForSeries(series.get(s), series);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = series.color;
        ctx.lineWidth = series.width;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      });

      function dot(x, y, r, col) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = '#FFFDF6';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // playhead
      if (playHead > 0.001) {
        const px = xForT(playHead);
        ctx.save();
        ctx.strokeStyle = 'rgba(14, 42, 58, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, L.y0);
        ctx.lineTo(px, y1);
        ctx.stroke();
        const ps = sampleFor(stageName, curSim, Math.min(playHead, c.xMax));
        if (ps) dot(px, yForSeries(first.get(ps), first), 4.5, first.color);
        ctx.restore();
      }

      // cursor
      if (cursorT != null) {
        const cx = xForT(cursorT);
        ctx.save();
        ctx.strokeStyle = 'rgba(14, 42, 58, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, L.y0);
        ctx.lineTo(cx, y1);
        ctx.stroke();
        const cs = sampleFor(stageName, curSim, cursorT);
        if (cs) {
          c.series.forEach(function (series) {
            dot(cx, yForSeries(series.get(cs), series), 3.8, series.color);
          });
        }
        ctx.restore();
      }
    }

    function fillRound(x, y, w, h, r, fill) {
      const rr = Math.max(0, Math.min(r, w / 2, h / 2));
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }

    function emitCursor() {
      if (cursorT == null) {
        canvas.setAttribute('aria-valuenow', '0');
        canvas.setAttribute('aria-valuetext', 'No time selected.');
        onGraphCursor(null);
        return;
      }
      const c = cfg();
      canvas.setAttribute('aria-valuenow', qf(cursorT, 2));
      canvas.setAttribute('aria-valuetext', 'Time ' + qf(cursorT, 2) + ' ' + c.xUnit + ' selected.');
      onGraphCursor(cursorT);
    }

    function timeAtClientX(clientX) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return 0;
      const c = cfg();
      const ratio = M.clamp(((clientX - rect.left) - L.x0) / L.plotW, 0, 1);
      return ratio * c.xMax;
    }

    canvas.addEventListener('pointermove', function (ev) {
      if (!curSim) return;
      cursorT = timeAtClientX(ev.clientX);
      cursorSource = 'pointer';
      emitCursor();
      draw();
    });
    canvas.addEventListener('pointerdown', function (ev) {
      if (!curSim) return;
      cursorT = timeAtClientX(ev.clientX);
      cursorSource = 'pointer';
      emitCursor();
      draw();
    });
    canvas.addEventListener('pointerleave', function () {
      if (cursorSource !== 'pointer') return;
      cursorT = null;
      cursorSource = null;
      emitCursor();
      draw();
    });
    canvas.addEventListener('keydown', function (ev) {
      if (!curSim) return;
      const c = cfg();
      const step = c.xMax / 32;
      let next = cursorT == null ? (playHead || c.xMax) : cursorT;
      let handled = true;
      if (ev.key === 'ArrowLeft') next -= step;
      else if (ev.key === 'ArrowRight') next += step;
      else if (ev.key === 'PageUp') next -= c.xMax / 8;
      else if (ev.key === 'PageDown') next += c.xMax / 8;
      else if (ev.key === 'Home') next = 0;
      else if (ev.key === 'End') next = c.xMax;
      else if (ev.key === 'Escape') {
        cursorT = null;
        cursorSource = null;
        emitCursor();
        draw();
        return;
      } else handled = false;
      if (!handled) return;
      ev.preventDefault();
      cursorT = M.clamp(next, 0, c.xMax);
      cursorSource = 'key';
      emitCursor();
      draw();
    });

    return {
      draw: draw,
      setData: function (nextStage, nextSim, nextPrev) {
        stageName = nextStage;
        curSim = nextSim || null;
        prevSim = nextPrev || null;
        playHead = 0;
        if (!curSim) {
          cursorT = null;
          cursorSource = null;
          emitCursor();
        }
        canvas.setAttribute('aria-valuemax', curSim ? qf(cfg().xMax, 0) : '0');
        draw();
      },
      setPlayT: function (t) {
        playHead = t;
      },
      clearCursor: function () {
        cursorT = null;
        cursorSource = null;
        emitCursor();
        draw();
      }
    };
  }

  /* ---------- run control ---------- */

  function durationOf(runSim) {
    if (!runSim) return 1;
    if (runSim.stage === 'density') {
      return Math.max(0.1, runSim.samples[runSim.samples.length - 1].t);
    }
    return M.CURRENT_HOURS;
  }

  function resetTimelineReadyUI() {
    el.TimelineStatus.textContent = 'READY';
    el.TimelineStatus.setAttribute('data-mode', 'ready');
    el.KeyTableBody.innerHTML = '<tr><td colspan="5">' + (dials.stage === 'density' ? 'Run the dive to fill the numbers at key moments.' : 'Run the current to fill the numbers at key moments.') + '</td></tr>';
    if (el.PreviousKey) el.PreviousKey.hidden = true;
    for (let i = 1; i <= 5; i++) el['ReadoutValue' + i].textContent = '—';
    el.ReadoutClear.hidden = true;
  }

  function resetToReady() {
    state = 'ready';
    playing = false;
    sim = null;
    playT = 0;
    anchorT = 0;
    challengeAttempt = null;
    clearBanner();
    syncSegs();
    updateStageChrome();
    updateReadyUI();
    updateHudState();
    updateControlIcons();
    renderChallenges();
    graph.setData(dials.stage, null, prevRun && prevRun.stage === dials.stage ? prevRun.sim : null);
    graph.setPlayT(0);
    graph.draw();
    resetTimelineReadyUI();
    el.RunCompare.hidden = true;
  }

  function startRun() {
    prevRun = lastCompleted;
    if (dials.stage === 'density') {
      sim = M.simulateDive(copy(dials));
      sim.stage = 'density';
    } else {
      sim = M.simulateCurrents(copy(dials));
      sim.stage = 'currents';
    }
    state = 'running';
    playing = true;
    playT = 0;
    anchorT = 0;
    startedAt = performance.now();
    challengeAttempt = null;
    clearBanner();
    updateStageChrome();
    el.SaveBtn.disabled = true;
    el.SaveNote.textContent = 'Finish the run to save the result.';
    el.SaveNote.className = 'result-save-note';
    el.RunBtnLabel.textContent = dials.stage === 'density' ? 'Restart dive' : 'Restart current';
    el.DropRigLabel.textContent = 'Restart rig';
    el.ResultTime.textContent = 'Running…';
    el.RunCompare.hidden = true;
    el.HeadTag.textContent = 'MEASURED';
    el.HeadTag.className = 'tag tag--measured';
    if (dials.stage === 'density') {
      el.HeadValue.textContent = '0.0';
      el.HeadSub.textContent = 'live depth · ideal was ' + qf(sim.ideal.depth, 0) + ' m';
    } else {
      el.HeadValue.textContent = '0';
      el.HeadSub.textContent = 'live index after 0.0 h · ideal ' + qf(sim.ideal.upwellingIndex, 0);
    }
    const prevSame = prevRun && prevRun.stage === dials.stage ? prevRun.sim : null;
    graph.setData(dials.stage, sim, prevSame);
    graph.setPlayT(0);
    if (el.PreviousKey) el.PreviousKey.hidden = !prevSame;
    updateControlIcons();
    updateHudState();
    setTimelineStatus('RUNNING', 'running');
    renderChallenges();
    renderPresets();
    updateLive(sampleFor(sim.stage, sim, 0));
  }

  function advance(now) {
    if (state !== 'running' || !playing || !sim) return;
    const dur = durationOf(sim);
    const elapsed = ((now - startedAt) / 1000) * speed;
    playT = anchorT + (elapsed / DURATION_SECONDS) * dur;
    if (playT >= dur) {
      playT = dur;
      finishRun();
      return;
    }
    updateLive(sampleFor(sim.stage, sim, playT));
    graph.setPlayT(playT);
  }

  function finishRun() {
    playing = false;
    state = 'done';
    const dur = durationOf(sim);
    playT = dur;
    updateLive(sampleFor(sim.stage, sim, dur));
    updateControlIcons();
    updateHudState();
    if (sim.stage === 'density') updateResultsDoneDensity();
    else updateResultsDoneCurrents();
    setTimelineStatus('FINISHED', 'done');
    updateKeyMoments();
    updateCompare();
    if (activeChallenge) {
      const res = activeChallenge.evaluate(sim);
      challengeAttempt = { challengeId: activeChallenge.id, title: activeChallenge.name, passed: res.passed, text: res.text };
      recordBest(activeChallenge.id, res.passed, res.text);
      if (res.passed && Lab && Lab.recordAnswer) {
        const lineMap = { 'float-surface': ['dive-density'], 'find-thermo': ['dive-density'], 'reach-400': ['dive-density'], 'trigger-upwelling': ['dive-currents'] };
        (lineMap[activeChallenge.id] || []).forEach(function (id) { Lab.recordAnswer(id, true); });
      }
      renderChallenges();
      el.PresetNote.textContent = activeChallenge.name + ': ' + (res.passed ? 'PASS' : 'MISS') + ' — ' + res.text;
    } else {
      el.PresetNote.textContent = 'Run finished. Change a dial or switch preset to keep this run for comparison.';
    }
    lastCompleted = { stage: sim.stage, sim: sim };
    el.SaveBtn.disabled = false;
    el.SaveNote.textContent = 'Result ready. Choose Save this run to keep a copy.';
    el.SaveNote.className = 'result-save-note';
    el.RunBtnLabel.textContent = sim.stage === 'density' ? 'Dive again' : 'Run again';
    el.DropRigLabel.textContent = 'Run this rig';
    Lab.markVisited('dive', challengeAttempt && challengeAttempt.passed ? { challenge: true } : undefined);
    showBannerFor(sim);
  }

  function updateResultsDoneDensity() {
    const run = sim;
    const ideal = run.ideal;
    const st = run.outcome;
    el.ResultTime.textContent = st === 'surface' ? 'Floated in ' + qf(run.arrivalTime, 1) + ' s' : 'Finished at ' + qf(run.arrivalTime, 1) + ' s';
    el.HeadLabel.textContent = 'Deepest point';
    el.HeadTag.textContent = 'MEASURED';
    el.HeadTag.className = 'tag tag--measured';
    el.HeadValue.textContent = qf(run.finalDepth, 1);
    el.HeadUnit.textContent = 'm';
    el.HeadSub.textContent = 'measured in ' + qf(run.arrivalTime, 1) + ' s · ideal was ' + qf(ideal.depth, 0) + ' m';
    if (st === 'floor') {
      setStrip('thriving', '↓', 'Reached the sea floor at ' + qf(run.finalDepth, 0) + ' m', 'Pressure ' + qf(run.pressureAtm, 2) + ' atm (' + qf(run.pressurePsi, 0) + ' psi). Dive time ' + qf(run.arrivalTime, 1) + ' s.', 'MEASURED');
    } else if (st === 'hover') {
      setStrip('stressed', '~', 'Held at ' + qf(run.finalDepth, 1) + ' m', (run.inThermoBand ? 'Stopped inside the thermocline: cold deep water is denser than the probe. ' : 'The probe reached neutral density where water matches it. ') + 'The ideal rule said ' + qf(ideal.depth, 0) + ' m.', 'MEASURED');
    } else if (st === 'surface') {
      setStrip('ideal', '↑', 'Floated at the surface', 'The probe is less dense than surface water, so it never sank.', 'MEASURED');
    } else {
      setStrip('bleached', '!', 'Still sinking at ' + qf(run.finalDepth, 1) + ' m', 'The ' + M.MAX_T + ' s dive limit came first. Add ballast, or make the water warmer or fresher.', 'MEASURED');
    }
    setFact(1, 'Pressure at end', qf(run.pressureAtm, 2) + ' atm');
    setFact(2, 'Pressure in psi', qf(run.pressurePsi, 0) + ' psi');
    setFact(3, 'Water density at end', qf(run.rhoFinal, 1) + ' kg/m³');
    setFact(4, 'Probe density', qf(run.probeDensity, 0) + ' kg/m³');
    setFact(5, 'Peak speed', qf(run.peakSpeed, 1) + ' m/s');
    setFact(6, 'Outcome', M.OUTCOME_LABEL[st]);
    if (st === 'floor') {
      el.ResultsFoot.textContent = 'Cold deep water is denser than the surface layer, so measured pressure is ' + qf(run.pressureAtm - ideal.floorPressureAtm, 2) + ' atm above the ideal rule.';
    } else if (st === 'hover') {
      el.ResultsFoot.textContent = 'The ideal rule uses only surface density and predicts ' + qf(ideal.depth, 0) + ' m. The real dive stopped at ' + qf(run.finalDepth, 1) + ' m because deeper water is denser.';
    } else if (st === 'surface') {
      el.ResultsFoot.textContent = 'Measured and ideal agree: the probe is lighter than surface water.';
    } else {
      el.ResultsFoot.textContent = 'The probe is denser than surface water, but too close to neutral to reach the floor in ' + M.MAX_T + ' s.';
    }
    updateLearnDensity(ideal, run);
  }

  function updateResultsDoneCurrents() {
    const run = sim;
    const ideal = run.ideal;
    const st = run.outcome;
    el.ResultTime.textContent = 'After 24 h';
    el.HeadLabel.textContent = 'Upwelling index';
    el.HeadTag.textContent = 'MEASURED';
    el.HeadTag.className = 'tag tag--measured';
    el.HeadValue.textContent = qf(run.endUpwell, 0);
    el.HeadUnit.textContent = '/ 100';
    el.HeadSub.textContent = 'after 24 h · ideal steady state ' + qf(ideal.upwellingIndex, 0);
    if (st === 'upwelling') {
      setStrip('thriving', '↑', 'Upwelling! Cold, nutrient-rich water rises', 'Ekman transport turns the surface water offshore. Bloom index reached ' + qf(run.endBloom, 0) + '% and sea surface temp fell to ' + qf(run.endSst, 1) + ' °C.', 'MEASURED');
    } else if (st === 'downwelling') {
      setStrip('stressed', '↓', 'Downwelling: warm surface water sinks at the coast', 'The wind pushes surface water onshore. Sea surface temp rose to ' + qf(run.endSst, 1) + ' °C. No bloom.', 'MEASURED');
    } else {
      setStrip('ideal', '≈', 'Calm water: little upwelling', 'Light wind gives weak Ekman transport. Index ' + qf(run.endUpwell, 0) + ' after 24 h.', 'MEASURED');
    }
    setFact(1, 'Upwelling index (24 h)', qf(run.endUpwell, 0) + ' / 100');
    setFact(2, 'Bloom index', qf(run.endBloom, 0) + '%');
    setFact(3, 'Sea surface temp', qf(run.endSst, 1) + ' °C');
    setFact(4, 'Nutrients index', qf(run.endNutrients, 0) + '%');
    setFact(5, 'Surface current', qf(run.surfaceCurrent, 2) + ' m/s');
    setFact(6, 'Ekman turn', '45° ' + run.turn + ' of the wind');
    if (run.endUpwell > 1) {
      el.ResultsFoot.textContent = 'The ideal rule is the steady state. The 24-hour simulation ramps up over about 5 hours, so the measured index reaches ' + qf(run.endUpwell, 0) + ' of 100.';
    } else {
      el.ResultsFoot.textContent = 'No offshore push means no upwelling. Change the wind direction, hemisphere or coast side.';
    }
    updateLearnCurrents(ideal, run);
  }

  /* ---------- key moments + compare + banner ---------- */

  function updateKeyMoments() {
    if (!sim) return;
    const rows = [];
    if (sim.stage === 'density') {
      const samples = sim.samples;
      const last = samples[samples.length - 1];
      rows.push({ label: 'Release at surface · ' + qf(0, 1) + ' s', s: samples[0] });
      const thermoLo = Math.min(sim.dials.thermo, sim.dials.floor);
      if (thermoLo < sim.dials.floor) {
        for (let i = 0; i < samples.length; i++) {
          if (samples[i].y >= thermoLo - 0.5) {
            if (samples[i].t > 0) rows.push({ label: 'Enters thermocline · ' + qf(samples[i].t, 1) + ' s', s: samples[i] });
            break;
          }
        }
      }
      let deep = samples[0];
      for (let i = 0; i < samples.length; i++) if (samples[i].y > deep.y) deep = samples[i];
      rows.push({ label: (deep === last ? 'Deepest point (end) · ' : 'Deepest point · ') + qf(deep.t, 1) + ' s', s: deep, highlight: true });
      if (last !== deep) rows.push({ label: 'End of dive · ' + qf(last.t, 1) + ' s', s: last });
    } else {
      [0, 12, 24].forEach(function (t, i) {
        rows.push({ label: (t === 0 ? 'Start' : t + ' hours') + ' · ' + qf(t, 1) + ' h', s: M.sampleCurrentsAt(sim, t), highlight: i === 2 });
      });
    }
    el.KeyTableBody.innerHTML = '';
    rows.forEach(function (row) {
      const tr = document.createElement('tr');
      if (row.highlight) tr.className = 'is-highlight';
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = row.label;
      tr.appendChild(th);
      let cells;
      if (sim.stage === 'density') {
        cells = [qf(row.s.y, 1) + ' m', qf(Math.abs(row.s.v), 1), qf(row.s.pressureAtm, 2), qf(row.s.rhoW, 1)];
      } else {
        cells = [qf(row.s.upwell, 1), qf(row.s.bloom, 1) + '%', qf(row.s.sst, 2), qf(row.s.currentSpeed, 2)];
      }
      cells.forEach(function (txt) {
        const td = document.createElement('td');
        td.textContent = txt;
        tr.appendChild(td);
      });
      el.KeyTableBody.appendChild(tr);
    });
  }

  function compareValues(run) {
    if (run.stage === 'density') {
      return [qf(run.finalDepth, 1) + ' m', qf(run.pressureAtm, 2) + ' atm', qf(run.arrivalTime, 1) + ' s', qf(run.peakSpeed, 1) + ' m/s'];
    }
    return [qf(run.endUpwell, 0) + ' / 100', qf(run.endBloom, 0) + '%', qf(run.endSst, 1) + ' °C', qf(run.surfaceCurrent, 2) + ' m/s'];
  }

  function updateCompare() {
    if (!sim) return;
    const nowVals = compareValues(sim);
    const samePrev = prevRun && prevRun.stage === sim.stage;
    const prevVals = samePrev ? compareValues(prevRun.sim) : null;
    for (let i = 1; i <= 4; i++) {
      el['CmpNow' + i].textContent = nowVals[i - 1];
      el['CmpPrev' + i].textContent = prevVals ? prevVals[i - 1] : '—';
    }
    el.CompareHint.textContent = samePrev
      ? 'Compared with your previous finished run on this stage.'
      : (prevRun ? 'The previous run used the other stage, so there is nothing to compare yet.' : 'No earlier run yet. This run is the one to compare with next time.');
    el.RunCompare.hidden = false;
  }

  function showBannerFor(run) {
    if (bannerTimer) clearTimeout(bannerTimer);
    let word;
    let sub;
    let tone;
    if (run.stage === 'density') {
      if (run.outcome === 'floor') {
        tone = 'good'; word = 'SEA FLOOR!'; sub = 'Reached ' + qf(run.finalDepth, 0) + ' m at ' + qf(run.pressureAtm, 2) + ' atm (' + qf(run.pressurePsi, 0) + ' psi).';
      } else if (run.outcome === 'hover') {
        tone = 'warn'; word = 'HELD AT DEPTH'; sub = 'Stopped at ' + qf(run.finalDepth, 1) + ' m' + (run.inThermoBand ? ' inside the thermocline.' : '.');
      } else if (run.outcome === 'surface') {
        tone = 'info'; word = 'FLOATED!'; sub = 'Less dense than surface water, so the probe never sank.';
      } else {
        tone = 'info'; word = 'STILL SINKING'; sub = 'Only reached ' + qf(run.finalDepth, 1) + ' m in ' + M.MAX_T + ' s.';
      }
    } else if (run.outcome === 'upwelling') {
      tone = 'good'; word = 'UPWELLING!'; sub = 'Surface water moved offshore. Cold nutrients rise and phytoplankton bloom.';
    } else if (run.outcome === 'downwelling') {
      tone = 'warn'; word = 'DOWNWELLING!'; sub = 'Surface water piles toward the coast and sinks. No bloom.';
    } else {
      tone = 'info'; word = 'CALM WATER'; sub = 'Light wind gives weak Ekman transport.';
    }
    el.Banner.hidden = false;
    el.Banner.setAttribute('data-tone', tone);
    el.BannerWord.textContent = word;
    el.BannerSub.textContent = sub;
    bannerTimer = setTimeout(function () {
      el.Banner.hidden = true;
      bannerTimer = null;
    }, 3400);
  }

  /* ---------- presets ---------- */

  function renderPresets() {
    const list = el.PresetList;
    if (!list) return;
    list.innerHTML = '';
    PRESETS.filter(function (p) { return p.stage === dials.stage; }).forEach(function (preset) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn dive-preset-btn' + (activePreset === preset.id ? ' is-active' : '');
      btn.setAttribute('data-dive-preset', preset.id);
      btn.setAttribute('aria-pressed', activePreset === preset.id ? 'true' : 'false');
      btn.textContent = preset.name;
      btn.title = preset.note;
      btn.addEventListener('click', function () { loadPreset(preset); });
      list.appendChild(btn);
    });
  }

  function loadPreset(preset) {
    dials = rigWithDefaults(preset.rig);
    activePreset = preset.id;
    activeChallenge = null;
    syncDialInputs();
    syncSegs();
    resetToReady();
    el.PresetNote.textContent = preset.name + ': ' + preset.note;
  }

  function outcomePill(outcome) {
    return '<span class="status-pill status-pill--' + outcome + '">' + (M.OUTCOME_LABEL[outcome] || outcome) + '</span>';
  }

  function runAllPresets() {
    const density = dials.stage === 'density';
    const presets = PRESETS.filter(function (p) { return p.stage === dials.stage; });
    el.AllPresetsResults.hidden = false;
    el.AllPresetsTitle.textContent = 'All presets · ' + (density ? 'Density dive' : 'Currents');
    el.AllPresetsHint.textContent = density
      ? 'Ideal uses surface water density only. Measured comes from the full dive simulation.'
      : 'Ideal is the steady state. Measured is the 24-hour simulation.';
    el.AllPresetsHead.innerHTML = density
      ? '<tr><th scope="col">Preset</th><th scope="col">Deepest <small>m</small></th><th scope="col">Ideal <small>m</small></th><th scope="col">Outcome</th><th scope="col">Pressure <small>atm</small></th><th scope="col">Probe <small>kg/m³</small></th></tr>'
      : '<tr><th scope="col">Preset</th><th scope="col">Upwelling</th><th scope="col">Ideal</th><th scope="col">Outcome</th><th scope="col">Current <small>m/s</small></th><th scope="col">End SST <small>°C</small></th></tr>';
    el.AllPresetsBody.innerHTML = '';
    presets.forEach(function (preset) {
      let cells;
      if (density) {
        const run = M.simulateDive(preset.rig);
        cells = [preset.name, qf(run.finalDepth, 1), qf(run.ideal.depth, 0), outcomePill(run.outcome), qf(run.pressureAtm, 2), qf(run.probeDensity, 0)];
      } else {
        const run = M.simulateCurrents(preset.rig);
        cells = [preset.name, qf(run.endUpwell, 0), qf(run.ideal.upwellingIndex, 0), outcomePill(run.outcome), qf(run.surfaceCurrent, 2), qf(run.endSst, 1)];
      }
      const tr = document.createElement('tr');
      cells.forEach(function (txt, idx) {
        const td = document.createElement('td');
        if (idx === 3) td.innerHTML = txt;
        else td.textContent = txt;
        tr.appendChild(td);
      });
      el.AllPresetsBody.appendChild(tr);
    });
    el.PresetNote.textContent = 'All presets for this stage compared below. Pick one and press Run this rig to watch it.';
  }

  /* ---------- challenges ---------- */

  function rigText(rig) {
    if (rig.stage === 'density') {
      return qf(rig.temp, 0) + ' °C · salinity ' + qf(rig.sal, 0) + ' psu · ballast ' + qf(rig.ballast, 2) + ' kg · floor ' + rig.floor + ' m · thermocline top ' + rig.thermo + ' m';
    }
    return 'wind ' + rig.wind + ' m/s toward ' + rig.toward + ' · ' + rig.hemisphere + ' hemisphere · ' + rig.coast + ' coast';
  }

  function loadChallenge(ch) {
    activeChallenge = ch;
    activePreset = null;
    dials = rigWithDefaults(ch.rig);
    syncDialInputs();
    syncSegs();
    resetToReady();
    el.PresetNote.textContent = ch.name + ' rig loaded. Tune the dials if you like, then press Run.';
    const stageCard = document.getElementById('diveStageCard');
    if (stageCard && stageCard.scrollIntoView) {
      stageCard.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'center' });
    }
  }

  function recordBest(challengeId, passed, text) {
    const cur = bests[challengeId];
    if (cur && cur.passed && !passed) return;
    bests[challengeId] = { passed: !!passed, text: text, at: new Date().toISOString() };
    Lab.lsSet(Lab.KEYS.diveBests, bests);
  }

  function renderChallenges() {
    const grid = el.ChallengeGrid;
    if (!grid) return;
    grid.innerHTML = '';
    CHALLENGES.forEach(function (ch, idx) {
      const best = bests[ch.id];
      const isActive = !!(activeChallenge && activeChallenge.id === ch.id);
      const card = document.createElement('article');
      card.className = 'challenge-card' + (isActive ? ' is-active' : '') + (best && best.passed ? ' is-passed' : '');

      const top = document.createElement('div');
      top.className = 'challenge-top';
      const kicker = document.createElement('span');
      kicker.className = 'challenge-kicker';
      kicker.textContent = 'Challenge ' + (idx + 1) + ' · ' + (ch.stage === 'density' ? 'density' : 'currents');
      const badge = document.createElement('span');
      badge.className = 'challenge-badge' + (best ? (best.passed ? ' is-pass' : ' is-miss') : '');
      badge.textContent = best ? (best.passed ? 'BEST · PASS' : 'BEST · MISS') : (isActive ? 'LOADED' : 'OPEN');
      top.appendChild(kicker);
      top.appendChild(badge);

      const name = document.createElement('h3');
      name.className = 'challenge-name';
      name.textContent = ch.name;
      const goal = document.createElement('p');
      goal.className = 'challenge-goal';
      goal.textContent = ch.goal;
      const rig = document.createElement('p');
      rig.className = 'challenge-rig';
      rig.textContent = 'Start: ' + rigText(ch.rig);
      const bestEl = document.createElement('p');
      bestEl.className = 'challenge-best';
      bestEl.textContent = best ? 'Best: ' + best.text : 'No saved result yet.';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn challenge-btn' + (isActive ? '' : ' btn-primary');
      btn.textContent = isActive ? 'Reload this rig' : 'Load this rig';
      btn.addEventListener('click', function () { loadChallenge(ch); });

      card.appendChild(top);
      card.appendChild(name);
      card.appendChild(goal);
      card.appendChild(rig);
      card.appendChild(bestEl);
      card.appendChild(btn);
      grid.appendChild(card);
    });
    el.BestsClearBtn.disabled = Object.keys(bests).length === 0;
  }

  function clearBests() {
    if (!Object.keys(bests).length) return;
    if (!window.confirm('Clear all saved Dive Lab challenge bests on this device?')) return;
    bests = {};
    Lab.lsRemove(Lab.KEYS.diveBests);
    const visited = Lab.getVisited();
    if (visited.dive && typeof visited.dive === 'object') delete visited.dive.challenge;
    Lab.lsSet(Lab.KEYS.visited, visited);
    Lab.renderStudyMap();
    renderChallenges();
  }

  /* ---------- saved runs ---------- */

  function isValidSave(raw) {
    return !!raw && typeof raw === 'object'
      && typeof raw.id === 'string' && raw.id
      && (raw.stage === 'density' || raw.stage === 'currents')
      && raw.setup && typeof raw.setup === 'object'
      && raw.results && typeof raw.results === 'object';
  }

  function loadStored() {
    const stored = Lab.lsGet(Lab.KEYS.diveSaves, []);
    savedRuns = Array.isArray(stored) ? stored.filter(isValidSave) : [];
    const storedBests = Lab.lsGet(Lab.KEYS.diveBests, {});
    bests = storedBests && typeof storedBests === 'object' && !Array.isArray(storedBests) ? storedBests : {};
  }

  function persistSaves() {
    return Lab.lsSet(Lab.KEYS.diveSaves, savedRuns);
  }

  function setSavedStatus(text, kind) {
    el.SavedStatus.textContent = text || '';
    el.SavedStatus.classList.toggle('is-success', kind === 'success');
    el.SavedStatus.classList.toggle('is-error', kind === 'error');
  }

  function formatSavedDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    try {
      return 'Saved ' + date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (err) {
      return 'Saved ' + String(iso).slice(0, 10);
    }
  }

  function sanitizeSetup(raw) {
    const out = copy(DEFAULTS);
    if (!raw || typeof raw !== 'object') return out;
    DIAL_KEYS.forEach(function (key) {
      const d = DIAL_DEFS[key];
      const n = Number(raw[key]);
      if (isFinite(n)) {
        let v = Math.min(d.max, Math.max(d.min, n));
        v = Math.round((v - d.min) / d.step) * d.step + d.min;
        out[key] = Number(v.toFixed(d.decimals));
      }
    });
    if (raw.hemisphere === 'north' || raw.hemisphere === 'south') out.hemisphere = raw.hemisphere;
    if (raw.coast === 'west' || raw.coast === 'east') out.coast = raw.coast;
    if (raw.toward === 'north' || raw.toward === 'south') out.toward = raw.toward;
    return out;
  }

  function buildSaveRecord() {
    let results;
    if (sim.stage === 'density') {
      results = {
        outcome: sim.outcome, finalDepth: sim.finalDepth, pressureAtm: sim.pressureAtm, pressurePsi: sim.pressurePsi,
        arrivalTime: sim.arrivalTime, peakSpeed: sim.peakSpeed, probeDensity: sim.probeDensity, idealDepth: sim.ideal.depth,
        rhoFinal: sim.rhoFinal, inThermoBand: sim.inThermoBand
      };
    } else {
      results = {
        outcome: sim.outcome, endUpwell: sim.endUpwell, endBloom: sim.endBloom, endSst: sim.endSst,
        endNutrients: sim.endNutrients, surfaceCurrent: sim.surfaceCurrent, idealIndex: sim.ideal.upwellingIndex
      };
    }
    return {
      id: 'run-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      savedAt: new Date().toISOString(),
      stage: sim.stage,
      setup: copy(sim.dials),
      results: results,
      challenge: challengeAttempt ? { title: challengeAttempt.title, passed: !!challengeAttempt.passed, text: challengeAttempt.text } : null
    };
  }

  function saveCurrentRun() {
    if (state !== 'done' || !sim) return;
    savedRuns.unshift(buildSaveRecord());
    const ok = persistSaves();
    renderSaved();
    el.SaveNote.textContent = ok ? 'Saved. It is listed under Saved runs.' : 'Saved for this visit only. Browser storage is blocked.';
    el.SaveNote.className = 'result-save-note ' + (ok ? 'is-success' : 'is-error');
    setSavedStatus(ok ? 'Run saved on this device.' : 'Browser storage is blocked.', ok ? 'success' : 'error');
  }

  function removeSavedRun(id) {
    savedRuns = savedRuns.filter(function (r) { return r.id !== id; });
    persistSaves();
    renderSaved();
    setSavedStatus('Saved run removed.', 'success');
  }

  function loadSavedSetup(id) {
    const run = savedRuns.filter(function (r) { return r.id === id; })[0];
    if (!run) return;
    dials = sanitizeSetup(run.setup);
    dials.stage = run.stage;
    activePreset = null;
    activeChallenge = null;
    syncDialInputs();
    syncSegs();
    resetToReady();
    el.PresetNote.textContent = 'Saved rig loaded. Press Run to replay it.';
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  }

  function formatSavedResult(run) {
    const r = run.results;
    const label = M.OUTCOME_LABEL[r.outcome] || 'DONE';
    if (run.stage === 'density') {
      return 'Deepest point ' + qf(r.finalDepth, 1) + ' m · ' + label + ' · pressure ' + qf(r.pressureAtm, 2) + ' atm (' + qf(r.pressurePsi, 0) + ' psi) · dive time ' + qf(r.arrivalTime, 1) + ' s';
    }
    return 'Upwelling index ' + qf(r.endUpwell, 0) + ' / 100 · ' + label + ' · bloom ' + qf(r.endBloom, 0) + '% · SST ' + qf(r.endSst, 1) + ' °C';
  }

  function formatSavedSetup(run) {
    const s = run.setup;
    if (run.stage === 'density') {
      return qf(s.temp, 0) + ' °C · salinity ' + qf(s.sal, 0) + ' psu · ballast ' + qf(s.ballast, 2) + ' kg · floor ' + qf(s.floor, 0) + ' m · thermocline top ' + qf(s.thermo, 0) + ' m';
    }
    return 'wind ' + qf(s.wind, 0) + ' m/s toward ' + s.toward + ' · ' + s.hemisphere + ' hemisphere · ' + s.coast + ' coast';
  }

  function buildSavedItem(run) {
    const item = document.createElement('li');
    item.className = 'saved-jump-item';
    const main = document.createElement('div');
    main.className = 'saved-jump-main';
    const top = document.createElement('div');
    top.className = 'saved-jump-top';
    const name = document.createElement('span');
    name.className = 'saved-jump-name';
    name.textContent = run.stage === 'density' ? 'Density dive' : 'Currents run';
    top.appendChild(name);
    const date = document.createElement('span');
    date.className = 'saved-jump-date';
    date.textContent = formatSavedDate(run.savedAt);
    top.appendChild(date);
    const tag = document.createElement('span');
    tag.className = 'saved-jump-tag' + (run.results.outcome === 'still' ? ' is-miss' : ' is-pass');
    tag.textContent = M.OUTCOME_LABEL[run.results.outcome] || 'DONE';
    top.appendChild(tag);
    if (run.challenge) {
      const chTag = document.createElement('span');
      chTag.className = 'saved-jump-tag ' + (run.challenge.passed ? 'is-pass' : 'is-miss');
      chTag.textContent = String(run.challenge.title || 'Challenge').toUpperCase() + (run.challenge.passed ? ': PASS' : ': MISS');
      top.appendChild(chTag);
    }
    const result = document.createElement('p');
    result.className = 'saved-jump-result';
    result.textContent = formatSavedResult(run);
    const setup = document.createElement('p');
    setup.className = 'saved-jump-setup';
    setup.textContent = formatSavedSetup(run);
    main.appendChild(top);
    main.appendChild(result);
    main.appendChild(setup);
    item.appendChild(main);
    const actions = document.createElement('div');
    actions.className = 'saved-jump-actions';
    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'text-btn';
    loadBtn.textContent = 'Load setup';
    loadBtn.addEventListener('click', function () { loadSavedSetup(run.id); });
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'text-btn';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', function () { removeSavedRun(run.id); });
    actions.appendChild(loadBtn);
    actions.appendChild(removeBtn);
    item.appendChild(actions);
    return item;
  }

  function renderSaved() {
    const count = savedRuns.length;
    el.SavedMeta.textContent = count
      ? count + (count === 1 ? ' saved run' : ' saved runs') + ' on this device.'
      : 'No saved runs yet. Finish a dive, then choose Save this run.';
    el.DownloadBtn.disabled = count === 0;
    el.ClearSavedBtn.disabled = count === 0;
    el.SavedList.innerHTML = '';
    savedRuns.forEach(function (run) { el.SavedList.appendChild(buildSavedItem(run)); });
  }

  function downloadData() {
    const data = Lab.exportAll();
    data.data[Lab.KEYS.diveSaves] = savedRuns;
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'swimmy-science-data.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 600);
      setSavedStatus('Data file downloaded.', 'success');
    } catch (err) {
      setSavedStatus('Could not make the data file.', 'error');
    }
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      let parsed;
      try {
        parsed = JSON.parse(String(reader.result));
      } catch (err) {
        setSavedStatus('That file is not valid JSON.', 'error');
        return;
      }
      const res = Lab.importAll(parsed);
      if (!res.ok) {
        setSavedStatus(res.error, 'error');
        return;
      }
      loadStored();
      renderChallenges();
      renderSaved();
      Lab.renderStudyMap();
      setSavedStatus('Imported data from the file.', 'success');
    };
    reader.onerror = function () { setSavedStatus('Could not read that file.', 'error'); };
    reader.readAsText(file);
  }

  function clearSaved() {
    if (!savedRuns.length) return;
    if (!window.confirm('Clear all saved Dive Lab runs on this device?')) return;
    savedRuns = [];
    Lab.lsRemove(Lab.KEYS.diveSaves);
    renderSaved();
    setSavedStatus('All saved runs removed.', 'success');
  }

  /* ---------- share link ---------- */

  function buildShareUrl() {
    const parts = [
      'stage=' + dials.stage, 'temp=' + dials.temp, 'sal=' + dials.sal, 'ballast=' + dials.ballast,
      'floor=' + dials.floor, 'thermo=' + dials.thermo, 'wind=' + dials.wind,
      'hemisphere=' + dials.hemisphere, 'coast=' + dials.coast, 'toward=' + dials.toward
    ];
    if (state === 'done' && sim) {
      const summary = sim.stage === 'density'
        ? (M.OUTCOME_LABEL[sim.outcome] || 'DONE') + ', deepest ' + qf(sim.finalDepth, 0) + ' m'
        : (M.OUTCOME_LABEL[sim.outcome] || 'DONE') + ', upwelling index ' + qf(sim.endUpwell, 0);
      parts.push('res=' + encodeURIComponent(summary));
    }
    return window.location.origin + window.location.pathname + '#dive&' + parts.join('&');
  }

  function shareDive() {
    const url = buildShareUrl();
    function ok() {
      el.ShareStatus.textContent = 'Link copied. It opens this Dive Lab rig' + (state === 'done' && sim ? ' with the result summary.' : '.');
      el.ShareStatus.className = 'share-status is-success';
    }
    function fail() {
      el.ShareStatus.textContent = url;
      el.ShareStatus.className = 'share-status';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(ok, fail);
    } else {
      fail();
    }
  }

  function applyHashParams() {
    const raw = String(window.location.hash || '').replace(/^#/, '');
    const parts = raw.split('&');
    if (parts[0] !== 'dive') return;
    let changed = false;
    let sharedRes = null;
    const next = copy(dials);
    parts.slice(1).forEach(function (piece) {
      const idx = piece.indexOf('=');
      if (idx < 0) return;
      const key = piece.slice(0, idx);
      const value = decodeURIComponent(piece.slice(idx + 1));
      if (key === 'stage' && (value === 'density' || value === 'currents')) {
        next.stage = value;
        changed = true;
      } else if (DIAL_DEFS[key]) {
        const d = DIAL_DEFS[key];
        const n = Number(value);
        if (isFinite(n)) {
          let v = Math.min(d.max, Math.max(d.min, n));
          v = Math.round((v - d.min) / d.step) * d.step + d.min;
          next[key] = Number(v.toFixed(d.decimals));
          changed = true;
        }
      } else if (key === 'hemisphere' && (value === 'north' || value === 'south')) {
        next.hemisphere = value;
        changed = true;
      } else if (key === 'coast' && (value === 'west' || value === 'east')) {
        next.coast = value;
        changed = true;
      } else if (key === 'toward' && (value === 'north' || value === 'south')) {
        next.toward = value;
        changed = true;
      } else if (key === 'res') {
        sharedRes = value;
      }
    });
    if (!changed && !sharedRes) return;
    if (changed) {
      dials = next;
      activePreset = null;
      activeChallenge = null;
      syncDialInputs();
      syncSegs();
      resetToReady();
      el.PresetNote.textContent = DEFAULT_NOTE;
    }
    el.ShareStatus.textContent = sharedRes ? 'Shared rig loaded. Shared result: ' + sharedRes + '.' : 'Shared rig loaded.';
    el.ShareStatus.className = 'share-status is-success';
  }

  /* ---------- Earth layers card ---------- */

  function earthLayers() {
    return earthView === 'chemical' ? CHEMICAL_LAYERS : PHYSICAL_LAYERS;
  }

  function drawEarthCanvas() {
    const canvas = el.EarthCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0B2638');
    bg.addColorStop(1, '#163C56');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 26; i++) {
      const sx = hash(i + 11) * w;
      const sy = hash(i + 37) * h;
      ctx.fillStyle = 'rgba(255, 248, 234, ' + (0.22 + hash(i + 3) * 0.5) + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, 0.8 + hash(i + 5) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const layers = earthLayers();
    const cx = w * (w < 420 ? 0.31 : 0.33);
    const cy = h * 0.52;
    const R = Math.min(w < 420 ? w * 0.24 : w * 0.27, h * 0.38);

    layers.forEach(function (layer) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * layer.r, 0, Math.PI * 2);
      ctx.fillStyle = layer.color;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    const sel = layers[earthSelected] || layers[0];
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(3, R * sel.r - 3), 0, Math.PI * 2);
    ctx.strokeStyle = '#FFF8EA';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // labels to the right of the cutaway
    const lx = Math.min(w - 96, cx + R + 16);
    const rowGap = layers.length > 3 ? 25 : 32;
    const top = cy - (layers.length - 1) * rowGap / 2;
    layers.forEach(function (layer, i) {
      const y = top + i * rowGap;
      ctx.fillStyle = layer.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.fillRect(lx, y - 6, 12, 12);
      ctx.strokeRect(lx, y - 6, 12, 12);
      ctx.fillStyle = i === earthSelected ? '#FFF8EA' : 'rgba(255, 248, 234, 0.74)';
      ctx.font = (i === earthSelected ? '600' : '500') + ' 10px "DM Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.name, lx + 18, y);
    });
  }

  function renderEarth() {
    const layers = earthLayers();
    if (earthSelected >= layers.length) earthSelected = 0;
    el.LayerChemical.classList.toggle('is-active', earthView === 'chemical');
    el.LayerChemical.setAttribute('aria-pressed', earthView === 'chemical' ? 'true' : 'false');
    el.LayerPhysical.classList.toggle('is-active', earthView === 'physical');
    el.LayerPhysical.setAttribute('aria-pressed', earthView === 'physical' ? 'true' : 'false');
    el.EarthList.innerHTML = '';
    layers.forEach(function (layer, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dive-layer-item' + (i === earthSelected ? ' is-active' : '');
      btn.innerHTML = '<span class="dive-layer-swatch" style="background:' + layer.color + '"></span>' +
        '<span style="display:flex;flex-direction:column;gap:1px"><b>' + layer.name + '</b><small>' + layer.sub + '</small></span>';
      btn.addEventListener('click', function () {
        earthSelected = i;
        renderEarth();
      });
      el.EarthList.appendChild(btn);
    });
    const sel = layers[earthSelected];
    el.EarthNote.textContent = sel.name + ': ' + sel.fact + ' ' + (earthView === 'chemical'
      ? 'These are the three chemical layers: crust, mantle, core.'
      : 'These are the five physical layers. The lithosphere is crust plus the top of the mantle, so the two lists are not the same layers.');
    drawEarthCanvas();
  }

  /* ---------- scene view + frame loop ---------- */

  function sceneView() {
    if (dials.stage === 'density') {
      const dIdeal = M.computeIdeal(dials);
      if (!sim) {
        return {
          stage: 'density', depth: 0, v: 0, pressureAtm: 1, probeDensity: dIdeal.probeDensity, ballast: dials.ballast,
          floor: dials.floor, thermo: dials.thermo, temp: dials.temp, sal: dials.sal, outcome: null
        };
      }
      const s = sampleFor('density', sim, playT) || sim.samples[0];
      return {
        stage: 'density', depth: s.y, v: s.v, pressureAtm: s.pressureAtm, probeDensity: sim.probeDensity, ballast: sim.dials.ballast,
        floor: sim.dials.floor, thermo: sim.dials.thermo, temp: sim.dials.temp, sal: sim.dials.sal,
        outcome: state === 'done' ? sim.outcome : null
      };
    }
    if (!sim) {
      const c = M.computeCurrentsIdeal(dials);
      return {
        stage: 'currents', wind: dials.wind, hemisphere: dials.hemisphere, coast: dials.coast, toward: dials.toward,
        upwell: 0, downwell: 0, bloom: 0, sst: M.START_SST, surfaceCurrent: c.surfaceCurrent, outcome: null
      };
    }
    const s = sampleFor('currents', sim, playT) || sim.samples[0];
    return {
      stage: 'currents', wind: sim.dials.wind, hemisphere: sim.dials.hemisphere, coast: sim.dials.coast, toward: sim.dials.toward,
      upwell: s.upwell, downwell: s.downwell, bloom: s.bloom, sst: s.sst, surfaceCurrent: sim.surfaceCurrent,
      outcome: state === 'done' ? sim.outcome : null
    };
  }

  function loop(now) {
    window.requestAnimationFrame(loop);
    if (Lab.getActiveTab() !== 'dive') return;
    advance(now);
    scene.draw(sceneView(), now / 1000);
    graph.setPlayT(playT);
    graph.draw();
  }

  /* ---------- init ---------- */

  function init() {
    const root = document.getElementById('diveRoot');
    if (!root) return;
    if (!document.getElementById('diveStyles')) {
      const style = document.createElement('style');
      style.id = 'diveStyles';
      style.textContent = CSS;
      document.head.appendChild(style);
    }
    root.innerHTML = TEMPLATE();
    ID_KEYS.forEach(function (k) { el[k] = document.getElementById('dive' + k); });

    scene = Scene.create(el.Canvas);
    graph = createGraph();

    DIAL_KEYS.forEach(bindDial);
    bindSegGroup('data-dive-toward', 'toward');
    bindSegGroup('data-dive-hemi', 'hemisphere');
    bindSegGroup('data-dive-coast', 'coast');

    el.StageDensity.addEventListener('click', function () { setStage('density'); });
    el.StageCurrents.addEventListener('click', function () { setStage('currents'); });
    el.RunBtn.addEventListener('click', startRun);
    el.ResetBtn.addEventListener('click', resetRun);
    el.ResetDialsBtn.addEventListener('click', resetDials);
    el.DropRigBtn.addEventListener('click', startRun);
    el.PauseBtn.addEventListener('click', togglePlay);
    el.BarPauseBtn.addEventListener('click', togglePlay);
    el.ShareBtn.addEventListener('click', shareDive);
    el.SaveBtn.addEventListener('click', saveCurrentRun);
    el.RunAllBtn.addEventListener('click', runAllPresets);
    el.BestsClearBtn.addEventListener('click', clearBests);
    el.ReadoutClear.addEventListener('click', function () { graph.clearCursor(); });
    el.ImportBtn.addEventListener('click', function () {
      el.ImportInput.value = '';
      el.ImportInput.click();
    });
    el.ImportInput.addEventListener('change', function () {
      handleImportFile(el.ImportInput.files && el.ImportInput.files[0]);
    });
    el.DownloadBtn.addEventListener('click', downloadData);
    el.ClearSavedBtn.addEventListener('click', clearSaved);
    el.LayerChemical.addEventListener('click', function () {
      if (earthView !== 'chemical') { earthView = 'chemical'; earthSelected = 0; renderEarth(); }
    });
    el.LayerPhysical.addEventListener('click', function () {
      if (earthView !== 'physical') { earthView = 'physical'; earthSelected = 0; renderEarth(); }
    });

    const speedBtns = root.querySelectorAll('.dive-speed-btn');
    for (let i = 0; i < speedBtns.length; i++) {
      speedBtns[i].addEventListener('click', function () {
        speed = Number(speedBtns[i].getAttribute('data-dive-speed')) || 1;
        if (state === 'running' && playing) {
          anchorT = playT;
          startedAt = performance.now();
        }
        updateSpeedUI();
      });
    }

    document.addEventListener('keydown', function (ev) {
      if (Lab.getActiveTab() !== 'dive') return;
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const target = ev.target;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (target && target.isContentEditable)) return;
      if (ev.code === 'Space' || ev.key === ' ') {
        if (tag === 'button' || tag === 'a' || tag === 'summary') return;
        ev.preventDefault();
        startRun();
      } else if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        resetRun();
      }
    });

    window.addEventListener('hashchange', function () {
      if (String(window.location.hash || '').indexOf('&') !== -1) applyHashParams();
    });

    let earthTimer = null;
    window.addEventListener('resize', function () {
      if (earthTimer) clearTimeout(earthTimer);
      earthTimer = setTimeout(drawEarthCanvas, 120);
    });

    loadStored();
    applyHashParams();
    syncDialInputs();
    syncSegs();
    updateSpeedUI();
    renderSaved();
    renderEarth();
    updateStageChrome();
    resetToReady();
    updateControlIcons();
    window.requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
