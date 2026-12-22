/* Swimmy Science — Lab Practical Drill: six hands-on stations */
(function () {
  'use strict';

  const Lab = window.SwimmyScience;
  const root = document.getElementById('practicalRoot');
  if (!root || !Lab) return;

  const TAB_ID = 'practical';

  const CSS = `
#practicalRoot .pr-wrap { display: flex; flex-direction: column; gap: 14px; }
#practicalRoot .pr-layout { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 0.75fr); gap: 14px; align-items: start; }
#practicalRoot .pr-stage { padding: 16px; }
#practicalRoot .pr-side { padding: 14px; }
#practicalRoot .pr-picker-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 10px; margin-bottom: 8px; }
#practicalRoot .pr-picker-head h2, #practicalRoot .pr-runhead h2, #practicalRoot .pr-finish h2, #practicalRoot .pr-side h2 { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(19px, 2.2vw, 25px); letter-spacing: -0.02em; line-height: 1.12; }
#practicalRoot .pr-hint { margin: 6px 0 0; color: var(--muted); font-size: 11.5px; line-height: 1.4; }
#practicalRoot .pr-full-best { margin: 8px 0 0; font-family: var(--font-mono); font-size: 10.5px; color: var(--ink-2); }
#practicalRoot .pr-station-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 12px; }
#practicalRoot .pr-station-card { display: flex; flex-direction: column; gap: 6px; padding: 12px; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 13px; box-shadow: 2.5px 2.5px 0 rgba(14,42,58,0.85); }
#practicalRoot .pr-station-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
#practicalRoot .pr-station-num { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: #FFF8EA; background: var(--ink); border-radius: 8px; }
#practicalRoot .pr-station-badge { padding: 2px 7px; font-family: var(--font-mono); font-size: 9px; font-weight: 500; background: var(--sun-soft); border: 1.5px solid var(--ink); border-radius: 99px; }
#practicalRoot .pr-station-card h3 { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: 16px; letter-spacing: -0.01em; }
#practicalRoot .pr-station-desc { margin: 0; color: var(--ink-2); font-size: 11.5px; line-height: 1.4; flex: 1; }
#practicalRoot .pr-station-best { margin: 0; font-family: var(--font-mono); font-size: 9.5px; color: var(--muted); }
#practicalRoot .pr-station-card .btn { align-self: flex-start; min-height: 32px; padding: 5px 10px; font-size: 11.5px; border-radius: 9px; }
#practicalRoot .pr-runhead { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 8px; }
#practicalRoot .pr-progress-row { display: flex; justify-content: space-between; gap: 8px; margin-top: 10px; font-family: var(--font-mono); font-size: 10px; color: var(--ink-2); }
#practicalRoot .pr-bar { height: 8px; margin-top: 5px; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 99px; overflow: hidden; }
#practicalRoot .pr-bar span { display: block; height: 100%; background: var(--lagoon); border-radius: 99px; transition: width .2s ease; }
#practicalRoot .pr-visual { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-top: 12px; padding: 10px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 13px; }
#practicalRoot .pr-svg { display: block; width: 100%; max-width: 520px; height: auto; }
#practicalRoot .pr-svg text { font-family: var(--font-mono); }
#practicalRoot .pr-svg-k { font-size: 9px; font-weight: 500; fill: var(--ink-2); letter-spacing: 0.04em; }
#practicalRoot .pr-svg-v { font-size: 15px; font-weight: 700; fill: var(--ink); }
#practicalRoot .pr-svg-op { font-size: 18px; font-weight: 700; fill: var(--coral-deep); }
#practicalRoot .pr-svg-letter { font-family: Georgia, "Times New Roman", serif; font-size: 112px; font-weight: 700; fill: var(--ink); }
#practicalRoot .pr-tide-readout { margin: 0; padding: 6px 10px; font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; background: var(--card); border: 1.5px solid var(--line); border-radius: 9px; }
#practicalRoot .pr-map-wrap { width: 100%; overflow-x: auto; background: #BFE4EC; border: 2px solid var(--ink); border-radius: 14px; padding: 4px; }
#practicalRoot .pr-map { display: block; width: 100%; max-width: none; min-width: 560px; height: auto; border-radius: 10px; cursor: crosshair; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
#practicalRoot .pr-map.is-static, #practicalRoot .pr-map.is-match { cursor: default; }
#practicalRoot .pr-map-key { margin: 0; color: var(--muted); font-size: 10.5px; line-height: 1.4; text-align: center; }
#practicalRoot .pr-clabel { font-size: 8.5px; }
#practicalRoot .pr-alabel { font-size: 8.5px; }
#practicalRoot .pr-marker { cursor: pointer; }
#practicalRoot .pr-marker:focus { outline: none; }
#practicalRoot .pr-marker:focus-visible circle { stroke: #FF5E3A; stroke-width: 4; }
#practicalRoot .pr-marker-letter { font-family: var(--font-mono); font-size: 11px; font-weight: 700; fill: var(--ink); pointer-events: none; }
#practicalRoot .pr-marker.is-done .pr-marker-letter { fill: #FFF8EA; }
#practicalRoot .pr-marker-name { font-family: var(--font-mono); font-size: 9.5px; font-weight: 700; fill: var(--ink); paint-order: stroke; stroke: #FFF8EA; stroke-width: 3px; stroke-linejoin: round; pointer-events: none; }
#practicalRoot .pr-prompt { margin: 12px 0 0; font-size: 14px; font-weight: 600; line-height: 1.4; }
#practicalRoot .pr-input-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 10px; }
#practicalRoot #prNumber { width: 130px; padding: 8px 10px; font-family: var(--font-mono); font-size: 14px; font-weight: 600; background: var(--card); border: 2px solid var(--ink); border-radius: 10px; }
#practicalRoot .pr-unit { font-family: var(--font-mono); font-size: 12px; font-weight: 600; color: var(--ink-2); }
#practicalRoot .pr-input-row .btn, #practicalRoot .pr-plot-row .btn, #practicalRoot .pr-feedback .btn { min-height: 36px; padding: 7px 13px; font-size: 12.5px; border-radius: 10px; }
#practicalRoot .pr-options { display: flex; flex-direction: column; gap: 7px; margin-top: 10px; }
#practicalRoot .pr-option { display: flex; align-items: center; gap: 8px; padding: 9px 11px; text-align: left; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 11px; font-size: 12.5px; font-weight: 600; line-height: 1.3; cursor: pointer; transition: transform .12s ease, box-shadow .12s ease, background .12s ease; }
#practicalRoot .pr-option:hover:not(:disabled) { transform: translate(-1px, -1px); box-shadow: 2.5px 2.5px 0 var(--ink); }
#practicalRoot .pr-option:disabled { cursor: default; }
#practicalRoot .pr-option.is-correct { background: var(--lagoon-soft); box-shadow: 2.5px 2.5px 0 var(--ink); }
#practicalRoot .pr-option.is-wrong { background: var(--coral-soft); }
#practicalRoot .pr-option.is-muted { opacity: 0.6; }
#practicalRoot .pr-opt-key { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; flex: 0 0 20px; font-family: var(--font-mono); font-size: 10px; font-weight: 700; background: var(--sun-soft); border: 1.5px solid var(--ink); border-radius: 6px; }
#practicalRoot .pr-plot-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; }
#practicalRoot .pr-plot-readout { padding: 6px 10px; font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 9px; }
#practicalRoot .pr-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
#practicalRoot .pr-chip { padding: 7px 10px; font-size: 11.5px; font-weight: 700; color: var(--ink); background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 99px; cursor: pointer; transition: transform .12s ease, box-shadow .12s ease, background .12s ease; }
#practicalRoot .pr-chip:hover:not(:disabled) { transform: translate(-1px, -1px); box-shadow: 2.5px 2.5px 0 var(--ink); }
#practicalRoot .pr-chip.is-selected { color: #FFF8EA; background: var(--ink); box-shadow: 2.5px 2.5px 0 var(--coral); }
#practicalRoot .pr-chip.is-done { color: var(--ink-2); background: var(--lagoon-soft); border-color: var(--line); cursor: default; opacity: 0.75; }
#practicalRoot .pr-feedback { margin-top: 11px; padding: 10px 12px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 11px; }
#practicalRoot .pr-feedback.is-ok { background: var(--lagoon-soft); border-color: var(--ink); }
#practicalRoot .pr-feedback.is-bad { background: var(--coral-soft); border-color: var(--ink); }
#practicalRoot .pr-feedback p { margin: 0; font-size: 12px; line-height: 1.45; }
#practicalRoot .pr-feedback .btn { margin-top: 8px; }
#practicalRoot .pr-finish { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
#practicalRoot .pr-done-score { display: flex; align-items: baseline; gap: 6px; font-family: var(--font-display); font-size: 44px; line-height: 1; }
#practicalRoot .pr-done-score small { font-family: var(--font-mono); font-size: 12px; font-weight: 500; color: var(--muted); }
#practicalRoot .pr-newbest { padding: 3px 9px; font-family: var(--font-mono); font-size: 9.5px; font-weight: 700; background: var(--sun); border: 1.5px solid var(--ink); border-radius: 99px; }
#practicalRoot .pr-newbest.is-kept { background: var(--paper-2); color: var(--muted); }
#practicalRoot .pr-review { width: 100%; margin: 4px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; }
#practicalRoot .pr-review li { display: flex; justify-content: space-between; gap: 10px; padding: 7px 10px; font-size: 11.5px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 9px; }
#practicalRoot .pr-review li.is-ok { border-color: var(--lagoon); }
#practicalRoot .pr-review li.is-bad { border-color: var(--coral); }
#practicalRoot .pr-review b { font-family: var(--font-mono); font-size: 10.5px; white-space: nowrap; }
#practicalRoot .pr-finish-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
#practicalRoot .pr-finish-actions .btn { min-height: 36px; padding: 7px 13px; font-size: 12.5px; border-radius: 10px; }
#practicalRoot .pr-best-list { margin: 9px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; }
#practicalRoot .pr-best-list li { display: flex; justify-content: space-between; gap: 8px; padding: 6px 9px; font-size: 11px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 9px; }
#practicalRoot .pr-best-list b { font-family: var(--font-mono); font-size: 10px; white-space: nowrap; }
#practicalRoot .pr-best-full { border-color: var(--ink) !important; background: var(--sun-soft) !important; }
#practicalRoot .pr-side-note { margin: 8px 0 0; color: var(--muted); font-size: 10.5px; line-height: 1.4; }
@media (max-width: 1100px) {
  #practicalRoot .pr-layout { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 620px) {
  #practicalRoot .pr-station-grid { grid-template-columns: minmax(0, 1fr); }
  #practicalRoot .pr-map-wrap { overflow-x: visible; }
  #practicalRoot .pr-map { min-width: 0; width: 100%; }
  #practicalRoot .pr-clabel { font-size: 13px; }
  #practicalRoot .pr-alabel { font-size: 9.5px; }
  #practicalRoot .pr-marker-name { font-size: 12px; }
}
`;

  /* ---------- map geometry ---------- */

  const PAD_X = 20;
  const PAD_Y = 22;
  const MAP_W = 720;
  const MAP_H = 360;

  function px(lon) { return PAD_X + (lon + 180) * 2; }
  function py(lat) { return PAD_Y + (90 - lat) * 2; }
  function poly(points) {
    return points.map(function (p) { return px(p[0]).toFixed(1) + ',' + py(p[1]).toFixed(1); }).join(' ');
  }

  const CONTINENT_SHAPES = [
    { name: 'North America', label: [-100, 49], points: [[-168, 65], [-140, 70], [-120, 72], [-95, 73], [-75, 68], [-60, 55], [-65, 45], [-80, 25], [-97, 16], [-105, 22], [-115, 30], [-125, 40], [-135, 58], [-150, 60]] },
    { name: 'Greenland', label: null, points: [[-45, 60], [-20, 70], [-25, 82], [-55, 82], [-58, 70]] },
    { name: 'South America', label: [-58, -14], points: [[-81, 12], [-65, 11], [-50, 0], [-35, -6], [-40, -22], [-55, -35], [-68, -52], [-75, -45], [-70, -18], [-80, -5]] },
    { name: 'Europe', label: [15, 52], points: [[-10, 36], [-9, 43], [-5, 48], [2, 51], [5, 58], [12, 55], [20, 60], [30, 60], [40, 48], [30, 40], [20, 38], [12, 44], [0, 38]] },
    { name: 'Africa', label: [20, 10], points: [[-17, 15], [-10, 35], [10, 37], [33, 32], [43, 12], [51, 11], [42, -2], [40, -15], [32, -27], [20, -35], [12, -18], [8, 4], [-8, 5], [-16, 12]] },
    { name: 'Asia', label: [95, 50], points: [[30, 60], [45, 70], [70, 73], [100, 76], [140, 72], [170, 65], [160, 55], [140, 45], [130, 35], [122, 22], [110, 10], [100, 5], [92, 20], [80, 8], [72, 20], [60, 25], [50, 30], [40, 38], [30, 40], [40, 48]] },
    { name: 'India', label: null, points: [[68, 24], [76, 32], [86, 28], [88, 22], [80, 8], [72, 16]] },
    { name: 'Australia', label: [133, -25], points: [[114, -22], [122, -18], [130, -12], [142, -11], [146, -19], [153, -27], [150, -38], [140, -38], [130, -32], [115, -34]] },
    { name: 'Antarctica', label: [0, -80], points: [[-170, -70], [-120, -73], [-60, -63], [0, -70], [60, -66], [120, -66], [170, -70], [170, -86], [-170, -86]] },
    { name: 'Madagascar', label: null, points: [[44, -25], [49, -13], [50, -16], [47, -25]] },
    { name: 'Japan', label: null, points: [[130, 32], [136, 34], [141, 40], [145, 44], [141, 36], [135, 33]] },
    { name: 'New Zealand', label: null, points: [[166, -46], [174, -41], [178, -37], [173, -35], [169, -42]] },
    { name: 'United Kingdom', label: null, points: [[-6, 50], [2, 51], [1, 58], [-5, 58]] }
  ];

  /* ---------- tide curve ---------- */

  function tideHeight(t) {
    if (t <= 3) return 1.5 - 0.3 * Math.cos(Math.PI * t / 3);
    if (t <= 9) return 1.05 + 0.75 * Math.cos(Math.PI * (t - 3) / 6);
    if (t <= 15.5) return 1.1 - 0.8 * Math.cos(Math.PI * (t - 9) / 6.5);
    if (t <= 21.75) return 1.15 + 0.75 * Math.cos(Math.PI * (t - 15.5) / 6.25);
    return 0.75 - 0.35 * Math.cos(Math.PI * (t - 21.75) / 2.25);
  }

  function fmtTime(t) {
    let totalMin = Math.round(t * 60);
    totalMin = ((totalMin % 1440) + 1440) % 1440;
    const h24 = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    const ampm = h24 < 12 ? 'AM' : 'PM';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return h12 + ':' + (m < 10 ? '0' + m : m) + ' ' + ampm;
  }

  /* ---------- stations ---------- */

  const STATIONS = [
    {
      id: 'micro',
      kicker: 'STATION 1 · MICROSCOPE',
      title: 'Read the field',
      desc: 'Find total magnification, cell size, field diameter and image direction.',
      line: 'micro-image',
      tasks: [
        {
          type: 'number', visual: 'micro-mag', short: 'Total magnification',
          prompt: 'You use a 10× eyepiece and a 40× objective. What is the total magnification?',
          unit: '×', answer: 400, tol: 0.5,
          why: 'Total magnification = eyepiece × objective = 10 × 40 = 400×.'
        },
        {
          type: 'number', visual: 'micro-cell', short: 'Cell size',
          prompt: 'The field diameter with the 40× objective is 4.5 mm. One cell spans about 1/5 of the field. About how wide is one cell?',
          unit: 'mm', answer: 0.9, tol: 0.06,
          why: '4.5 mm ÷ 5 = 0.9 mm. The cell is about 0.9 mm wide.'
        },
        {
          type: 'number', visual: 'micro-zoom', short: 'Field diameter at 400×',
          prompt: 'You switch from the 40× objective to the 400× objective. The field diameter with the 40× objective is 4.5 mm. What is the new field diameter?',
          unit: 'mm', answer: 0.45, tol: 0.03,
          why: 'The 400× objective is 10× more magnification than the 40× objective, so the field is 10× smaller: 4.5 mm ÷ 10 = 0.45 mm.'
        },
        {
          type: 'choice', visual: 'micro-letter', short: 'Image direction',
          prompt: 'The slide has a normal letter "e". How does the image look in the field?',
          options: ['Upside down and flipped left to right', 'The same as on the slide', 'Upside down only', 'Flipped left to right only'],
          answer: 0,
          why: 'The lenses flip the image upside down and left to right. That is why you move the slide the opposite way.'
        }
      ]
    },
    {
      id: 'measure',
      kicker: 'STATION 2 · METRIC MEASURE',
      title: 'Measure it',
      desc: 'Read a ruler in cm and mm, read a graduated cylinder, and find volume by displacement.',
      line: 'micro-metric',
      tasks: [
        {
          type: 'number', visual: 'ruler', short: 'Ruler in cm',
          prompt: 'Read the ruler. How long is the shell in centimetres?',
          unit: 'cm', answer: 3.4, tol: 0.06,
          why: 'The shell ends at the 34 mm mark. 34 mm = 3.4 cm.'
        },
        {
          type: 'number', visual: 'ruler', short: 'Ruler in mm',
          prompt: 'The shell is 3.4 cm long. How many millimetres is that?',
          unit: 'mm', answer: 34, tol: 0.5,
          why: '1 cm = 10 mm, so 3.4 cm × 10 = 34 mm.'
        },
        {
          type: 'number', visual: 'cylinder', short: 'Cylinder volume',
          prompt: 'Read the graduated cylinder. What is the volume of water?',
          unit: 'mL', answer: 42, tol: 1,
          why: 'The meniscus sits one small mark above 40 mL. Each small mark is 2 mL, so the volume is 42 mL.'
        },
        {
          type: 'number', visual: 'cylinder-pair', short: 'Shell volume',
          prompt: 'The water starts at 42 mL. After you lower the shell in, the water rises to 55 mL. What is the volume of the shell?',
          unit: 'mL', answer: 13, tol: 1,
          why: 'Volume of the shell = final volume − starting volume = 55 mL − 42 mL = 13 mL. 1 mL = 1 cm³.'
        }
      ]
    },
    {
      id: 'density',
      kicker: 'STATION 3 · DENSITY + PRESSURE',
      title: 'Use the formulas',
      desc: 'Find density, predict float or sink, and use the pressure formula at depth.',
      line: 'dive-density',
      tasks: [
        {
          type: 'number', visual: 'probe-density', short: 'Density',
          prompt: 'A probe has a mass of 12.5 kg and a volume of 0.010 m³. What is its density?',
          unit: 'kg/m³', answer: 1250, tol: 10,
          why: 'Density = mass ÷ volume = 12.5 kg ÷ 0.010 m³ = 1250 kg/m³.'
        },
        {
          type: 'choice', visual: 'probe-float', short: 'Float or sink',
          prompt: 'Seawater has a density of 1025 kg/m³. Will the probe float or sink?',
          options: ['Sink', 'Float'],
          answer: 0,
          why: 'The probe is 1250 kg/m³. That is denser than seawater (1025 kg/m³), so it sinks.'
        },
        {
          type: 'number', visual: 'probe-pressure', short: 'Pressure at 30 m',
          prompt: 'The probe is 30 m below the surface in seawater of density 1025 kg/m³. Use P = 101,325 + ρgh (Pa). What is the pressure in atm? Round to one decimal place.',
          unit: 'atm', answer: 4.0, answerText: '4.0', tol: 0.1,
          why: 'P = 101,325 + 1025 × 9.81 × 30 = 402,983 Pa. Divide by 101,325 Pa per atm: about 4.0 atm.'
        },
        {
          type: 'number', visual: 'probe-mass', short: 'Mass of 2 m³',
          prompt: 'What is the mass of 2 m³ of seawater with a density of 1024 kg/m³?',
          unit: 'kg', answer: 2048, tol: 5,
          why: 'Mass = density × volume = 1024 kg/m³ × 2 m³ = 2048 kg.'
        }
      ]
    },
    {
      id: 'tide',
      kicker: 'STATION 4 · TIDE CHART',
      title: 'Read the tide',
      desc: 'Read high tide times, tidal range, the tide pattern and spring vs neap.',
      line: 'tide',
      tasks: [
        {
          type: 'choice', visual: 'tide', short: 'First high tide',
          prompt: 'Use the chart. At about what time is the first high tide?',
          options: ['3:00 AM', '9:00 AM', '3:30 PM', '9:45 PM'],
          answer: 0,
          why: 'The first peak is at 3:00 AM, at 1.8 m.'
        },
        {
          type: 'number', visual: 'tide', short: 'Tidal range',
          prompt: 'What is the tidal range? (Highest high minus lowest low.)',
          unit: 'm', answer: 1.6, tol: 0.1,
          why: 'Highest high = 1.9 m. Lowest low = 0.3 m. Range = 1.9 − 0.3 = 1.6 m.'
        },
        {
          type: 'choice', visual: 'tide', short: 'Tide pattern',
          prompt: 'This coast has two high tides and two low tides each day, but the highs are not equal and the lows are not equal. What tide pattern is this?',
          options: ['Mixed semidiurnal', 'Semidiurnal', 'Diurnal', 'Spring tide'],
          answer: 0,
          why: 'Two highs and two lows each day is semidiurnal. When the two highs differ and the two lows differ, it is mixed semidiurnal.'
        },
        {
          type: 'choice', visual: 'tide-moon', short: 'Spring or neap',
          prompt: 'The Moon is new. Is this tide a spring tide or a neap tide?',
          options: ['Spring tide', 'Neap tide'],
          answer: 0,
          why: 'At new moon, the Moon and Sun pull in the same line. Their pulls add, so the range is larger: a spring tide.'
        }
      ]
    },
    {
      id: 'plot',
      kicker: 'STATION 5 · MAP PLOTTING',
      title: 'Plot the point',
      desc: 'Plot latitude and longitude on a world map, then read a pin.',
      line: 'voyage-coords',
      tasks: [
        {
          type: 'plot', visual: 'plot-map', short: 'Plot 20°N, 155°W',
          prompt: 'Plot 20°N, 155°W. Click the map to place the pin, then press Check.',
          target: { lat: 20, lon: -155 }, label: 'Hawaii', tol: 6,
          why: '20°N, 155°W is Hawaii, in the Pacific Ocean.'
        },
        {
          type: 'plot', visual: 'plot-map', short: 'Plot 35°S, 150°E',
          prompt: 'Plot 35°S, 150°E. Click the map to place the pin, then press Check.',
          target: { lat: -35, lon: 150 }, label: 'southeast Australia', tol: 6,
          why: '35°S, 150°E is on the southeast coast of Australia, near Sydney.'
        },
        {
          type: 'choice', visual: 'pin-map', short: 'Read the pin',
          prompt: 'A pin is at 35°N, 140°E. Which place is nearest?',
          pin: { lat: 35, lon: 140 },
          options: ['Japan', 'Hawaii', 'Greenland', 'Madagascar'],
          answer: 0,
          why: '35°N, 140°E is Japan, an island arc in the North Pacific.'
        }
      ]
    },
    {
      id: 'landforms',
      kicker: 'STATION 6 · LANDFORMS',
      title: 'Name the landforms',
      desc: 'Match six map markers to the Mariana Trench, Mid-Atlantic Ridge, seas, gulfs and bays.',
      line: 'voyage-landmarks',
      tasks: [
        {
          type: 'match', visual: 'match-map', short: 'Match six landforms',
          prompt: 'Match each name to its marker. Click a name, then click the marker on the map.',
          pairs: [
            { name: 'Mariana Trench', lat: 11, lon: 142, hint: 'Look in the western Pacific, east of the Philippines.', fact: 'The Mariana Trench is the deepest ocean trench, in the western Pacific.' },
            { name: 'Mid-Atlantic Ridge', lat: 5, lon: -30, hint: 'Look down the middle of the Atlantic Ocean.', fact: 'The Mid-Atlantic Ridge is an underwater mountain range down the middle of the Atlantic.' },
            { name: 'Mediterranean Sea', lat: 35, lon: 18, hint: 'Look between Europe and Africa.', fact: 'The Mediterranean Sea lies between Europe and Africa.' },
            { name: 'Gulf of Mexico', lat: 25, lon: -90, hint: 'Look south of the United States.', fact: 'The Gulf of Mexico is a large gulf south of the United States.' },
            { name: 'Red Sea', lat: 20, lon: 38, hint: 'Look between Africa and the Arabian Peninsula.', fact: 'The Red Sea lies between Africa and the Arabian Peninsula.' },
            { name: 'Bay of Bengal', lat: 15, lon: 88, hint: 'Look between India and Southeast Asia.', fact: 'The Bay of Bengal is a large bay of the Indian Ocean, between India and Southeast Asia.' }
          ]
        }
      ]
    }
  ];

  /* ---------- state ---------- */

  const state = {
    screen: 'picker',
    mode: 'station',
    stationIndex: 0,
    taskIndex: 0,
    results: [],
    answered: false,
    feedback: null,
    picked: null,
    inputValue: '',
    plot: null,
    match: null,
    drill: [],
    bests: { stations: {}, full: null },
    newBest: false,
    newFullBest: false
  };

  let stageEl = null;
  let sideEl = null;

  /* ---------- helpers ---------- */

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function escAttr(value) {
    return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  function fmtCoord(lat, lon) {
    const la = Math.round(lat);
    const lo = Math.round(lon);
    const latTxt = la === 0 ? '0°' : Math.abs(la) + '°' + (la > 0 ? 'N' : 'S');
    const lonTxt = lo === 0 ? '0°' : Math.abs(lo) + '°' + (lo > 0 ? 'E' : 'W');
    return latTxt + ', ' + lonTxt;
  }

  function currentStation() { return STATIONS[state.stationIndex] || STATIONS[0]; }
  function currentTask() {
    const st = currentStation();
    return st.tasks[state.taskIndex] || st.tasks[0];
  }

  function stationWeight(st) {
    return st.tasks.reduce(function (sum, t) { return sum + (t.type === 'match' ? t.pairs.length : 1); }, 0);
  }

  function currentScore() {
    const st = currentStation();
    let correct = 0;
    let total = 0;
    st.tasks.forEach(function (task, i) {
      const w = task.type === 'match' ? task.pairs.length : 1;
      total += w;
      if (state.results[i]) correct += state.results[i].correct;
    });
    return { correct: correct, total: total };
  }

  function loadBests() {
    const all = Lab.lsGet(Lab.KEYS.toolsBests, {});
    const p = all && typeof all === 'object' && all.practical ? all.practical : {};
    return {
      stations: p.stations && typeof p.stations === 'object' ? p.stations : {},
      full: p.full && typeof p.full === 'object' ? p.full : null
    };
  }

  function saveBests() {
    const all = Lab.lsGet(Lab.KEYS.toolsBests, {});
    const next = all && typeof all === 'object' && !Array.isArray(all) ? all : {};
    next.practical = { stations: state.bests.stations, full: state.bests.full };
    Lab.lsSet(Lab.KEYS.toolsBests, next);
  }

  /* ---------- SVG visuals ---------- */

  function svgMicroField(mode) {
    const cx = 160;
    const cy = 120;
    const r = 92;
    let inner = '';
    if (mode === 'mag') {
      inner = `
        <rect x="70" y="64" width="80" height="46" rx="10" fill="#FFF8EA" stroke="#0E2A3A" stroke-width="2"/>
        <text x="110" y="83" text-anchor="middle" class="pr-svg-k">EYEPIECE</text>
        <text x="110" y="101" text-anchor="middle" class="pr-svg-v">10×</text>
        <text x="160" y="93" text-anchor="middle" class="pr-svg-op">×</text>
        <rect x="170" y="64" width="80" height="46" rx="10" fill="#FFF8EA" stroke="#0E2A3A" stroke-width="2"/>
        <text x="210" y="83" text-anchor="middle" class="pr-svg-k">OBJECTIVE</text>
        <text x="210" y="101" text-anchor="middle" class="pr-svg-v">40×</text>
        <text x="160" y="150" text-anchor="middle" class="pr-svg-k">TOTAL = ?</text>`;
    } else if (mode === 'cell') {
      const cellW = (r * 2) / 5;
      let cells = '';
      for (let i = 0; i < 5; i++) {
        const x = cx - r + i * cellW + 2;
        cells += '<rect x="' + x.toFixed(1) + '" y="' + (cy - 26) + '" width="' + (cellW - 4).toFixed(1) + '" height="52" rx="9" fill="#DDF0D7" stroke="#0E2A3A" stroke-width="2"/>';
        cells += '<circle cx="' + (x + (cellW - 4) / 2).toFixed(1) + '" cy="' + cy + '" r="5" fill="#3E9B57"/>';
      }
      inner = `
        <g clip-path="url(#prFieldClip)">${cells}</g>
        <line x1="${cx - r}" y1="${cy - 44}" x2="${cx + r}" y2="${cy - 44}" stroke="#0E2A3A" stroke-width="2"/>
        <line x1="${cx - r}" y1="${cy - 50}" x2="${cx - r}" y2="${cy - 38}" stroke="#0E2A3A" stroke-width="2"/>
        <line x1="${cx + r}" y1="${cy - 50}" x2="${cx + r}" y2="${cy - 38}" stroke="#0E2A3A" stroke-width="2"/>
        <text x="${cx}" y="${cy - 54}" text-anchor="middle" class="pr-svg-k">FIELD DIAMETER = 4.5 mm</text>
        <text x="${cx}" y="${cy + 58}" text-anchor="middle" class="pr-svg-k">1 CELL = ?</text>`;
    } else if (mode === 'zoom') {
      inner = `
        <circle cx="88" cy="120" r="52" fill="#F4FBF6" stroke="#0E2A3A" stroke-width="2.5"/>
        <text x="88" y="112" text-anchor="middle" class="pr-svg-k">40×</text>
        <text x="88" y="130" text-anchor="middle" class="pr-svg-v">4.5 mm</text>
        <path d="M150 120h36" stroke="#0E2A3A" stroke-width="3" stroke-linecap="round"/>
        <path d="M180 112l8 8-8 8" fill="none" stroke="#0E2A3A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="232" cy="120" r="52" fill="#F4FBF6" stroke="#0E2A3A" stroke-width="2.5" stroke-dasharray="6 5"/>
        <text x="232" y="112" text-anchor="middle" class="pr-svg-k">400×</text>
        <text x="232" y="130" text-anchor="middle" class="pr-svg-v">? mm</text>`;
    } else if (mode === 'letter') {
      inner = `
        <text x="${cx}" y="${cy + 38}" text-anchor="middle" class="pr-svg-letter" transform="rotate(180 ${cx} ${cy})">e</text>
        <text x="${cx}" y="232" text-anchor="middle" class="pr-svg-k">VIEW IN THE FIELD</text>`;
    }
    return '<svg class="pr-svg" viewBox="0 0 320 240" role="img" aria-label="Microscope field diagram">'
      + '<defs><clipPath id="prFieldClip"><circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 2) + '"/></clipPath></defs>'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#F4FBF6" stroke="#0E2A3A" stroke-width="3"/>'
      + inner + '</svg>';
  }

  function svgRuler() {
    const x0 = 30;
    const y0 = 78;
    const cmPx = 56;
    const lenCm = 5;
    let ticks = '';
    for (let mm = 0; mm <= lenCm * 10; mm++) {
      const x = x0 + mm * (cmPx / 10);
      const h = mm % 10 === 0 ? 20 : (mm % 5 === 0 ? 13 : 8);
      ticks += '<line x1="' + x.toFixed(1) + '" y1="' + y0 + '" x2="' + x.toFixed(1) + '" y2="' + (y0 + h) + '" stroke="#0E2A3A" stroke-width="' + (mm % 10 === 0 ? 2 : 1.2) + '"/>';
      if (mm % 10 === 0) {
        ticks += '<text x="' + x.toFixed(1) + '" y="' + (y0 + 34) + '" text-anchor="middle" class="pr-svg-k">' + (mm / 10) + '</text>';
      }
    }
    const endX = x0 + 3.4 * cmPx;
    return '<svg class="pr-svg" viewBox="0 0 340 130" role="img" aria-label="Ruler with a shell from 0 to 3.4 cm">'
      + '<rect x="' + x0 + '" y="' + y0 + '" width="' + (lenCm * cmPx) + '" height="44" rx="6" fill="#FFF0C4" stroke="#0E2A3A" stroke-width="2.5"/>'
      + ticks
      + '<text x="' + (x0 + lenCm * cmPx) + '" y="' + (y0 - 8) + '" text-anchor="end" class="pr-svg-k">cm</text>'
      + '<path d="M' + x0 + ' ' + (y0 - 8) + ' Q' + (x0 + 40) + ' ' + (y0 - 42) + ' ' + (x0 + 96) + ' ' + (y0 - 36) + ' Q' + (x0 + 150) + ' ' + (y0 - 30) + ' ' + endX.toFixed(1) + ' ' + (y0 - 8) + ' Z" fill="#FFDACF" stroke="#0E2A3A" stroke-width="2.5" stroke-linejoin="round"/>'
      + '<path d="M' + (x0 + 30) + ' ' + (y0 - 14) + ' Q' + (x0 + 46) + ' ' + (y0 - 30) + ' ' + (x0 + 66) + ' ' + (y0 - 34) + ' M' + (x0 + 70) + ' ' + (y0 - 12) + ' Q' + (x0 + 88) + ' ' + (y0 - 28) + ' ' + (x0 + 110) + ' ' + (y0 - 32) + ' M' + (x0 + 112) + ' ' + (y0 - 12) + ' Q' + (x0 + 130) + ' ' + (y0 - 26) + ' ' + (x0 + 152) + ' ' + (y0 - 30) + '" fill="none" stroke="#E5461F" stroke-width="1.6" stroke-linecap="round"/>'
      + '<line x1="' + endX.toFixed(1) + '" y1="' + (y0 - 8) + '" x2="' + endX.toFixed(1) + '" y2="' + y0 + '" stroke="#FF5E3A" stroke-width="2" stroke-dasharray="3 3"/>'
      + '<text x="' + (x0 + 70) + '" y="' + (y0 - 48) + '" text-anchor="middle" class="pr-svg-k">SHELL</text>'
      + '</svg>';
  }

  function cylinderGroup(x, y, w, h, volume, label, showShell) {
    const top = y + 14;
    const bottom = y + h - 8;
    const yFor = function (v) { return bottom - (v / 100) * (bottom - top); };
    let ticks = '';
    for (let v = 0; v <= 100; v += 2) {
      const ty = yFor(v);
      const major = v % 10 === 0;
      const len = major ? 14 : 7;
      ticks += '<line x1="' + (x + w - 4 - len) + '" y1="' + ty.toFixed(1) + '" x2="' + (x + w - 4) + '" y2="' + ty.toFixed(1) + '" stroke="#0E2A3A" stroke-width="' + (major ? 1.8 : 1) + '"/>';
      if (major) {
        ticks += '<text x="' + (x + w + 4) + '" y="' + (ty + 3).toFixed(1) + '" class="pr-svg-k">' + v + '</text>';
      }
    }
    const liqY = yFor(volume);
    const shell = showShell
      ? '<path d="M' + (x + w / 2 - 16) + ' ' + (bottom - 2) + ' Q' + (x + w / 2) + ' ' + (bottom - 22) + ' ' + (x + w / 2 + 16) + ' ' + (bottom - 2) + ' Z" fill="#FFDACF" stroke="#0E2A3A" stroke-width="2"/>'
      : '';
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="#F4FBF6" stroke="#0E2A3A" stroke-width="2.5"/>'
      + '<rect x="' + (x + 4) + '" y="' + liqY.toFixed(1) + '" width="' + (w - 8) + '" height="' + (bottom - liqY).toFixed(1) + '" rx="4" fill="#7FD3E0" opacity="0.85"/>'
      + '<path d="M' + (x + 4) + ' ' + liqY.toFixed(1) + ' Q' + (x + w / 2) + ' ' + (liqY + 6).toFixed(1) + ' ' + (x + w - 4) + ' ' + liqY.toFixed(1) + '" fill="none" stroke="#0E2A3A" stroke-width="2"/>'
      + shell + ticks
      + '<text x="' + (x + w / 2) + '" y="' + (y + h + 16) + '" text-anchor="middle" class="pr-svg-k">' + label + '</text>';
  }

  function svgCylinder() {
    return '<svg class="pr-svg" viewBox="0 0 360 240" role="img" aria-label="Graduated cylinder with water at 42 mL">'
      + cylinderGroup(112, 12, 100, 190, 42, 'WATER', false) + '</svg>';
  }

  function svgCylinderPair() {
    return '<svg class="pr-svg" viewBox="0 0 360 230" role="img" aria-label="Two graduated cylinders: water at 42 mL before the shell, and 55 mL after the shell">'
      + cylinderGroup(30, 10, 78, 172, 42, 'BEFORE', false)
      + cylinderGroup(196, 10, 78, 172, 55, 'AFTER', true) + '</svg>';
  }

  function svgProbe(mode) {
    let body = '';
    if (mode === 'density') {
      body = '<rect x="40" y="34" width="120" height="76" rx="12" fill="#FFF8EA" stroke="#0E2A3A" stroke-width="2"/>'
        + '<text x="100" y="58" text-anchor="middle" class="pr-svg-k">MASS</text>'
        + '<text x="100" y="82" text-anchor="middle" class="pr-svg-v">12.5 kg</text>'
        + '<rect x="200" y="34" width="120" height="76" rx="12" fill="#FFF8EA" stroke="#0E2A3A" stroke-width="2"/>'
        + '<text x="260" y="58" text-anchor="middle" class="pr-svg-k">VOLUME</text>'
        + '<text x="260" y="82" text-anchor="middle" class="pr-svg-v">0.010 m³</text>'
        + '<text x="180" y="136" text-anchor="middle" class="pr-svg-k">DENSITY = MASS ÷ VOLUME = ?</text>';
    } else if (mode === 'float') {
      body = '<rect x="40" y="34" width="120" height="76" rx="12" fill="#FFDACF" stroke="#0E2A3A" stroke-width="2"/>'
        + '<text x="100" y="58" text-anchor="middle" class="pr-svg-k">PROBE</text>'
        + '<text x="100" y="82" text-anchor="middle" class="pr-svg-v">1250 kg/m³</text>'
        + '<rect x="200" y="34" width="120" height="76" rx="12" fill="#CFEEEA" stroke="#0E2A3A" stroke-width="2"/>'
        + '<text x="260" y="58" text-anchor="middle" class="pr-svg-k">SEAWATER</text>'
        + '<text x="260" y="82" text-anchor="middle" class="pr-svg-v">1025 kg/m³</text>'
        + '<text x="180" y="136" text-anchor="middle" class="pr-svg-k">FLOAT OR SINK?</text>';
    } else if (mode === 'pressure') {
      body = '<rect x="40" y="20" width="280" height="110" rx="12" fill="#BFE4EC" stroke="#0E2A3A" stroke-width="2"/>'
        + '<line x1="40" y1="34" x2="320" y2="34" stroke="#0E2A3A" stroke-width="2" stroke-dasharray="6 4"/>'
        + '<text x="52" y="28" class="pr-svg-k">SURFACE</text>'
        + '<rect x="164" y="92" width="32" height="22" rx="8" fill="#FFDACF" stroke="#0E2A3A" stroke-width="2"/>'
        + '<line x1="180" y1="34" x2="180" y2="92" stroke="#0E2A3A" stroke-width="2" stroke-dasharray="4 4"/>'
        + '<text x="190" y="68" class="pr-svg-k">30 m</text>'
        + '<text x="52" y="112" class="pr-svg-k">ρ = 1025 kg/m³ · g = 9.81 m/s²</text>'
        + '<text x="180" y="156" text-anchor="middle" class="pr-svg-k">P = 101,325 + ρgh (Pa) → ? atm</text>';
    } else if (mode === 'mass') {
      body = '<rect x="40" y="34" width="120" height="76" rx="12" fill="#CFEEEA" stroke="#0E2A3A" stroke-width="2"/>'
        + '<text x="100" y="58" text-anchor="middle" class="pr-svg-k">DENSITY</text>'
        + '<text x="100" y="82" text-anchor="middle" class="pr-svg-v">1024 kg/m³</text>'
        + '<rect x="200" y="34" width="120" height="76" rx="12" fill="#FFF8EA" stroke="#0E2A3A" stroke-width="2"/>'
        + '<text x="260" y="58" text-anchor="middle" class="pr-svg-k">VOLUME</text>'
        + '<text x="260" y="82" text-anchor="middle" class="pr-svg-v">2 m³</text>'
        + '<text x="180" y="136" text-anchor="middle" class="pr-svg-k">MASS = DENSITY × VOLUME = ?</text>';
    }
    return '<svg class="pr-svg" viewBox="0 0 360 170" role="img" aria-label="Density and pressure formula diagram">' + body + '</svg>';
  }

  function svgTideChart(mode) {
    const L = 46;
    const R = 506;
    const T = 20;
    const B = 210;
    const xFor = function (t) { return L + (t / 24) * (R - L); };
    const yFor = function (h) { return B - (h / 2.0) * (B - T); };
    let grid = '';
    for (let h = 0; h <= 2.0; h += 0.5) {
      const y = yFor(h);
      grid += '<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + R + '" y2="' + y.toFixed(1) + '" stroke="rgba(14,42,58,0.14)" stroke-width="1"/>';
      grid += '<text x="' + (L - 6) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" class="pr-svg-k">' + h.toFixed(1) + '</text>';
    }
    [0, 3, 6, 9, 12, 15, 18, 21, 24].forEach(function (t) {
      const x = xFor(t);
      grid += '<line x1="' + x.toFixed(1) + '" y1="' + T + '" x2="' + x.toFixed(1) + '" y2="' + B + '" stroke="rgba(14,42,58,0.14)" stroke-width="1"/>';
      const label = t === 0 || t === 24 ? '12 AM' : t === 12 ? '12 PM' : (t < 12 ? t + ' AM' : (t - 12) + ' PM');
      grid += '<text x="' + x.toFixed(1) + '" y="' + (B + 16) + '" text-anchor="middle" class="pr-svg-k">' + label + '</text>';
    });
    let d = '';
    for (let t = 0; t <= 24.001; t += 0.25) {
      const x = xFor(t);
      const y = yFor(tideHeight(t));
      d += (t === 0 ? 'M' : ' L') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    const moon = mode === 'tide-moon' ? '<text x="' + (R - 8) + '" y="' + (T + 16) + '" text-anchor="end" class="pr-svg-k">MOON: NEW</text>' : '';
    return '<svg class="pr-svg pr-tide-svg" id="prTideSvg" viewBox="0 0 520 250" role="img" aria-label="Tide chart for one day">'
      + '<rect x="' + L + '" y="' + T + '" width="' + (R - L) + '" height="' + (B - T) + '" fill="#F4FBF6" stroke="#0E2A3A" stroke-width="2"/>'
      + grid
      + '<path d="' + d + '" fill="none" stroke="#17A6A0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<line id="prTideCursor" x1="0" y1="' + T + '" x2="0" y2="' + B + '" stroke="#FF5E3A" stroke-width="1.8" stroke-dasharray="4 4" visibility="hidden"/>'
      + '<circle id="prTideDot" cx="0" cy="0" r="5" fill="#FF5E3A" stroke="#0E2A3A" stroke-width="2" visibility="hidden"/>'
      + '<text x="' + L + '" y="' + (T - 6) + '" class="pr-svg-k">HEIGHT (m)</text>'
      + moon + '</svg>';
  }

  function svgWorldMap(opts) {
    opts = opts || {};
    let s = '';
    s += '<defs>';
    s += '<clipPath id="prMapClip"><rect x="' + PAD_X + '" y="' + PAD_Y + '" width="' + MAP_W + '" height="' + MAP_H + '" rx="6"/></clipPath>';
    s += '<linearGradient id="prOcean" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9E6EE"/><stop offset="1" stop-color="#3F9FB8"/></linearGradient>';
    s += '</defs>';
    s += '<rect x="' + PAD_X + '" y="' + PAD_Y + '" width="' + MAP_W + '" height="' + MAP_H + '" rx="6" fill="url(#prOcean)" stroke="#0E2A3A" stroke-width="2"/>';
    s += '<g clip-path="url(#prMapClip)">';
    for (let lon = -150; lon <= 180; lon += 30) {
      if (lon === 0) continue;
      const x = px(lon);
      s += '<line x1="' + x + '" y1="' + PAD_Y + '" x2="' + x + '" y2="' + (PAD_Y + MAP_H) + '" stroke="rgba(14,42,58,0.16)" stroke-width="1"/>';
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      if (lat === 0) continue;
      const y = py(lat);
      s += '<line x1="' + PAD_X + '" y1="' + y + '" x2="' + (PAD_X + MAP_W) + '" y2="' + y + '" stroke="rgba(14,42,58,0.16)" stroke-width="1"/>';
    }
    s += '<line x1="' + PAD_X + '" y1="' + py(0) + '" x2="' + (PAD_X + MAP_W) + '" y2="' + py(0) + '" stroke="rgba(14,42,58,0.55)" stroke-width="1.6" stroke-dasharray="7 5"/>';
    s += '<line x1="' + px(0) + '" y1="' + PAD_Y + '" x2="' + px(0) + '" y2="' + (PAD_Y + MAP_H) + '" stroke="rgba(14,42,58,0.55)" stroke-width="1.6" stroke-dasharray="7 5"/>';
    CONTINENT_SHAPES.forEach(function (c) {
      s += '<polygon points="' + poly(c.points) + '" fill="#F6E8C6" stroke="#0E2A3A" stroke-width="1.6" stroke-linejoin="round" pointer-events="none"/>';
    });
    CONTINENT_SHAPES.forEach(function (c) {
      if (!c.label) return;
      const cx = px(c.label[0]).toFixed(1);
      const cy = py(c.label[1]);
      if (c.name === 'South America') {
        s += '<text class="pr-clabel" x="' + cx + '" text-anchor="middle" fill="rgba(14,42,58,0.62)" pointer-events="none"><tspan x="' + cx + '" y="' + (cy - 1).toFixed(1) + '">South</tspan><tspan x="' + cx + '" y="' + (cy + 9).toFixed(1) + '">America</tspan></text>';
        return;
      }
      s += '<text class="pr-clabel" x="' + cx + '" y="' + (cy + 3).toFixed(1) + '" text-anchor="middle" fill="rgba(14,42,58,0.62)" pointer-events="none">' + c.name + '</text>';
    });
    [[60, '60°N'], [30, '30°N'], [0, '0°'], [-30, '30°S'], [-60, '60°S']].forEach(function (item) {
      s += '<text class="pr-alabel" x="' + (PAD_X + 4) + '" y="' + (py(item[0]) - 3).toFixed(1) + '" fill="rgba(14,42,58,0.72)" pointer-events="none">' + item[1] + '</text>';
    });
    s += '</g>';
    [[-150, '150°W'], [-120, '120°W'], [-60, '60°W'], [0, '0°'], [60, '60°E'], [120, '120°E'], [180, '180°']].forEach(function (item) {
      s += '<text class="pr-alabel" x="' + px(item[0]).toFixed(1) + '" y="' + (PAD_Y + MAP_H + 17) + '" text-anchor="middle" fill="rgba(14,42,58,0.78)" pointer-events="none">' + item[1] + '</text>';
    });
    s += '<g clip-path="url(#prMapClip)">' + (opts.layer || '') + '</g>';
    return s;
  }

  function svgPlotMap() {
    const task = currentTask();
    let layer = '';
    if (state.plot) {
      const x = px(state.plot.lon);
      const y = py(state.plot.lat);
      layer += '<line x1="' + x.toFixed(1) + '" y1="' + PAD_Y + '" x2="' + x.toFixed(1) + '" y2="' + (PAD_Y + MAP_H) + '" stroke="#FF5E3A" stroke-width="1.5" stroke-dasharray="4 4"/>';
      layer += '<line x1="' + PAD_X + '" y1="' + y.toFixed(1) + '" x2="' + (PAD_X + MAP_W) + '" y2="' + y.toFixed(1) + '" stroke="#FF5E3A" stroke-width="1.5" stroke-dasharray="4 4"/>';
      layer += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7" fill="#FF5E3A" stroke="#0E2A3A" stroke-width="2.5"/>';
    }
    if (state.answered && task && task.target) {
      const tx = px(task.target.lon);
      const ty = py(task.target.lat);
      layer += '<circle cx="' + tx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" r="10" fill="none" stroke="#3E9B57" stroke-width="3"/>';
      layer += '<circle cx="' + tx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" r="3.5" fill="#3E9B57"/>';
    }
    return '<svg class="pr-svg pr-map" id="prMap" viewBox="0 0 760 420" role="img" aria-label="World map with latitude and longitude grid. Click to place a pin.">'
      + svgWorldMap({ layer: layer }) + '</svg>';
  }

  function svgPinMap() {
    const task = currentTask();
    const x = px(task.pin.lon);
    const y = py(task.pin.lat);
    const layer = '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="8" fill="#FF5E3A" stroke="#0E2A3A" stroke-width="2.5"/>'
      + '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="15" fill="none" stroke="#FF5E3A" stroke-width="2" opacity="0.6"/>';
    const latTxt = Math.abs(task.pin.lat) + ' degrees ' + (task.pin.lat >= 0 ? 'north' : 'south');
    const lonTxt = Math.abs(task.pin.lon) + ' degrees ' + (task.pin.lon >= 0 ? 'east' : 'west');
    return '<svg class="pr-svg pr-map is-static" viewBox="0 0 760 420" role="img" aria-label="World map with a pin at ' + latTxt + ', ' + lonTxt + '">'
      + svgWorldMap({ layer: layer }) + '</svg>';
  }

  function svgMatchMap() {
    const task = currentTask();
    const m = state.match;
    let layer = '';
    task.pairs.forEach(function (pair, i) {
      const x = px(pair.lon);
      const y = py(pair.lat);
      const done = m && m.matched[pair.name];
      const letter = String.fromCharCode(65 + i);
      layer += '<g class="pr-marker' + (done ? ' is-done' : '') + '" data-marker="' + pair.name + '" role="button" tabindex="0" aria-label="Marker ' + letter + '">';
      layer += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="13" fill="' + (done ? '#3E9B57' : '#FFC83D') + '" stroke="#0E2A3A" stroke-width="2.5"/>';
      layer += '<text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" class="pr-marker-letter">' + (done ? '✓' : letter) + '</text>';
      if (done) {
        const leftSide = pair.lon > 100;
        const tx = leftSide ? x - 17 : x + 17;
        layer += '<text x="' + tx.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="' + (leftSide ? 'end' : 'start') + '" class="pr-marker-name">' + pair.name + '</text>';
      }
      layer += '</g>';
    });
    return '<svg class="pr-svg pr-map is-match" id="prMatchMap" viewBox="0 0 760 420" role="img" aria-label="World map with six markers to name">'
      + svgWorldMap({ layer: layer }) + '</svg>';
  }

  function buildVisual(task) {
    switch (task.visual) {
      case 'micro-mag': return svgMicroField('mag');
      case 'micro-cell': return svgMicroField('cell');
      case 'micro-zoom': return svgMicroField('zoom');
      case 'micro-letter': return svgMicroField('letter');
      case 'ruler': return svgRuler();
      case 'cylinder': return svgCylinder();
      case 'cylinder-pair': return svgCylinderPair();
      case 'probe-density': return svgProbe('density');
      case 'probe-float': return svgProbe('float');
      case 'probe-pressure': return svgProbe('pressure');
      case 'probe-mass': return svgProbe('mass');
      case 'tide':
      case 'tide-moon':
        return svgTideChart(task.visual) + '<p class="pr-tide-readout" id="prTideReadout" aria-live="polite">Move over or tap the chart to read the time and height.</p>';
      case 'plot-map':
        return '<div class="pr-map-wrap">' + svgPlotMap() + '</div><p class="pr-map-key">Click the map to place a pin. The grid lines are every 30°.</p>';
      case 'pin-map':
        return '<div class="pr-map-wrap">' + svgPinMap() + '</div><p class="pr-map-key">Read the pin on the map.</p>';
      case 'match-map':
        return '<div class="pr-map-wrap">' + svgMatchMap() + '</div><p class="pr-map-key">Markers A to F are on the map. Click a name below, then click its marker.</p>';
      default: return '';
    }
  }

  /* ---------- task flow ---------- */

  function resetTask() {
    state.answered = false;
    state.feedback = null;
    state.picked = null;
    state.inputValue = '';
    state.plot = null;
    state.match = null;
    const task = currentTask();
    if (task && task.type === 'match') initMatch(task);
  }

  function initMatch(task) {
    const names = task.pairs.map(function (p) { return p.name; });
    state.match = {
      selected: null,
      chipOrder: shuffle(names),
      matched: {},
      firstTry: {},
      correctFirst: 0
    };
  }

  function startStation(index, mode) {
    state.mode = mode;
    state.stationIndex = index;
    state.taskIndex = 0;
    state.results = [];
    if (mode === 'station') state.drill = [];
    state.screen = 'task';
    resetTask();
    Lab.markVisited(TAB_ID);
    render();
  }

  function startFull() {
    state.drill = [];
    startStation(0, 'full');
  }

  function showPicker() {
    state.screen = 'picker';
    state.feedback = null;
    render();
  }

  function checkNumber() {
    const task = currentTask();
    if (!task || task.type !== 'number' || state.answered) return;
    const input = stageEl.querySelector('#prNumber');
    const raw = input ? input.value : state.inputValue;
    const val = parseFloat(String(raw).replace(',', '.'));
    if (!isFinite(val)) {
      state.feedback = { correct: false, title: 'Type a number.', text: 'Enter your answer in the box, then press Check.' };
      render();
      return;
    }
    const correct = Math.abs(val - task.answer) <= task.tol + 1e-9;
    state.inputValue = String(raw);
    state.results[state.taskIndex] = { correct: correct ? 1 : 0, weight: 1 };
    state.answered = true;
    Lab.recordAnswer(currentStation().line, correct);
    const ansText = task.answerText || String(task.answer);
    state.feedback = {
      correct: correct,
      title: correct ? 'Correct!' : 'Not quite.',
      text: correct ? task.why : 'The answer is ' + ansText + ' ' + task.unit + '. ' + task.why
    };
    render();
  }

  function answerChoice(idx) {
    const task = currentTask();
    if (!task || task.type !== 'choice' || state.answered) return;
    if (idx < 0 || idx >= task.options.length) return;
    const correct = idx === task.answer;
    state.picked = idx;
    state.results[state.taskIndex] = { correct: correct ? 1 : 0, weight: 1 };
    state.answered = true;
    Lab.recordAnswer(currentStation().line, correct);
    state.feedback = {
      correct: correct,
      title: correct ? 'Correct!' : 'Not quite.',
      text: correct ? task.why : 'The answer is "' + task.options[task.answer] + '". ' + task.why
    };
    render();
  }

  function checkPlot() {
    const task = currentTask();
    if (!task || task.type !== 'plot' || state.answered) return;
    if (!state.plot) {
      state.feedback = { correct: false, title: 'Place a pin first.', text: 'Click the map to place a pin, then press Check.' };
      render();
      return;
    }
    const dLat = Math.abs(state.plot.lat - task.target.lat);
    const dLon = Math.abs(state.plot.lon - task.target.lon);
    const correct = dLat <= task.tol && dLon <= task.tol;
    state.results[state.taskIndex] = { correct: correct ? 1 : 0, weight: 1 };
    state.answered = true;
    Lab.recordAnswer(currentStation().line, correct);
    state.feedback = {
      correct: correct,
      title: correct ? 'Correct!' : 'Not quite.',
      text: correct
        ? task.why
        : 'You plotted ' + fmtCoord(state.plot.lat, state.plot.lon) + '. The target is ' + fmtCoord(task.target.lat, task.target.lon) + '. ' + task.why
    };
    render();
  }

  function matchChip(name) {
    if (!state.match || state.match.matched[name]) return;
    state.match.selected = name;
    render();
  }

  function matchMarker(name) {
    const task = currentTask();
    const m = state.match;
    if (!task || task.type !== 'match' || !m || m.matched[name]) return;
    if (!m.selected) {
      state.feedback = { correct: false, title: 'Pick a name first.', text: 'Click a name chip, then click its marker on the map.' };
      render();
      return;
    }
    const pair = task.pairs.filter(function (p) { return p.name === name; })[0];
    if (!pair) return;
    const chosen = m.selected;
    if (chosen === name) {
      m.matched[name] = true;
      if (m.firstTry[name] === undefined) {
        m.firstTry[name] = true;
        m.correctFirst += 1;
        Lab.recordAnswer(currentStation().line, true);
      }
      m.selected = null;
      state.feedback = { correct: true, title: 'Correct!', text: pair.fact };
      if (Object.keys(m.matched).length === task.pairs.length) {
        state.answered = true;
        const total = task.pairs.length;
        const correct = m.correctFirst;
        state.results[state.taskIndex] = { correct: correct, weight: total };
        state.feedback = {
          correct: correct === total,
          title: correct === total ? 'Perfect match!' : 'All matched.',
          text: 'First-try matches: ' + correct + ' of ' + total + '.'
        };
      }
    } else {
      if (m.firstTry[name] === undefined) {
        m.firstTry[name] = false;
        Lab.recordAnswer(currentStation().line, false);
      }
      m.selected = null;
      state.feedback = { correct: false, title: 'Not quite.', text: pair.hint };
    }
    render();
  }

  function nextTask() {
    const st = currentStation();
    if (state.taskIndex + 1 < st.tasks.length) {
      state.taskIndex += 1;
      resetTask();
      render();
    } else {
      finishStation();
    }
  }

  function finishStation() {
    const st = currentStation();
    let correct = 0;
    let total = 0;
    st.tasks.forEach(function (task, i) {
      const w = task.type === 'match' ? task.pairs.length : 1;
      total += w;
      const r = state.results[i];
      if (r) correct += r.correct;
    });
    state.drill.push({ id: st.id, correct: correct, total: total });

    const prev = state.bests.stations[st.id];
    const prevPct = prev && prev.total ? prev.correct / prev.total : -1;
    const pct = total ? correct / total : 0;
    state.newBest = false;
    if (pct > prevPct) {
      state.bests.stations[st.id] = { correct: correct, total: total };
      state.newBest = true;
    }

    if (state.mode === 'full' && state.stationIndex + 1 >= STATIONS.length) {
      const drillCorrect = state.drill.reduce(function (sum, r) { return sum + r.correct; }, 0);
      const drillTotal = state.drill.reduce(function (sum, r) { return sum + r.total; }, 0);
      const prevFull = state.bests.full;
      const prevFullPct = prevFull && prevFull.total ? prevFull.correct / prevFull.total : -1;
      state.newFullBest = false;
      if (drillTotal && drillCorrect / drillTotal > prevFullPct) {
        state.bests.full = { correct: drillCorrect, total: drillTotal };
        state.newFullBest = true;
      }
      saveBests();
      state.screen = 'drillDone';
    } else {
      saveBests();
      state.screen = 'stationDone';
    }
    render();
  }

  function nextStation() {
    startStation(state.stationIndex + 1, 'full');
  }

  function replay() {
    if (state.mode === 'full') startFull();
    else startStation(state.stationIndex, 'station');
  }

  /* ---------- rendering ---------- */

  function renderPicker() {
    const cards = STATIONS.map(function (st, i) {
      const b = state.bests.stations[st.id];
      const pct = b && b.total ? Math.round((b.correct / b.total) * 100) : null;
      const badge = st.tasks.length === 1 && st.tasks[0].type === 'match'
        ? st.tasks[0].pairs.length + ' matches'
        : st.tasks.length + ' task' + (st.tasks.length === 1 ? '' : 's');
      return '<article class="pr-station-card">'
        + '<div class="pr-station-top"><span class="pr-station-num">' + (i + 1) + '</span><span class="pr-station-badge">' + badge + '</span></div>'
        + '<h3>' + st.title + '</h3>'
        + '<p class="pr-station-desc">' + st.desc + '</p>'
        + '<p class="pr-station-best">' + (b && b.total ? 'Best: ' + b.correct + ' / ' + b.total + ' (' + pct + '%)' : 'No saved best yet.') + '</p>'
        + '<button type="button" class="btn btn-primary" data-action="start-station" data-station="' + i + '" aria-label="Start station: ' + st.title + '">Start station</button>'
        + '</article>';
    }).join('');
    const full = state.bests.full;
    return '<div class="pr-picker-head">'
      + '<div><p class="panel-kicker">PICK A STATION</p><h2>Six hands-on skills.</h2></div>'
      + '<button type="button" class="btn btn-primary" data-action="start-full">Start full drill</button>'
      + '</div>'
      + '<p class="pr-hint">Start with one station, or run all six in order. Read the tool, answer, and check your work. Each answer gives a short reason.</p>'
      + (full ? '<p class="pr-full-best">Full drill best: <b>' + full.correct + ' / ' + full.total + '</b> (' + Math.round((full.correct / full.total) * 100) + '%)</p>' : '')
      + '<div class="pr-station-grid">' + cards + '</div>';
  }

  function buildInput(task) {
    if (task.type === 'number') {
      return '<div class="pr-input-row">'
        + '<input id="prNumber" type="number" step="any" inputmode="decimal" value="' + escAttr(state.inputValue) + '" placeholder="Type a number" aria-label="Your answer"' + (state.answered ? ' disabled' : '') + '>'
        + '<span class="pr-unit">' + task.unit + '</span>'
        + '<button type="button" class="btn btn-primary" data-action="check-number"' + (state.answered ? ' disabled' : '') + '>Check</button>'
        + '</div>';
    }
    if (task.type === 'choice') {
      const opts = task.options.map(function (opt, i) {
        let cls = 'pr-option';
        let suffix = '';
        if (state.answered) {
          if (i === task.answer) { cls += ' is-correct'; suffix = ' <span aria-hidden="true">✓</span>'; }
          else if (i === state.picked) { cls += ' is-wrong'; suffix = ' <span aria-hidden="true">✗</span>'; }
          else { cls += ' is-muted'; }
        }
        return '<button type="button" class="' + cls + '" data-action="choice" data-index="' + i + '"' + (state.answered ? ' disabled' : '') + '>'
          + '<span class="pr-opt-key" aria-hidden="true">' + (i + 1) + '</span><span>' + opt + '</span>' + suffix + '</button>';
      }).join('');
      return '<div class="pr-options" role="group" aria-label="Choose an answer">' + opts + '</div>';
    }
    if (task.type === 'plot') {
      const readout = state.plot ? 'Pin at ' + fmtCoord(state.plot.lat, state.plot.lon) : 'Click the map to place a pin.';
      return '<div class="pr-plot-row">'
        + '<span class="pr-plot-readout" id="prPlotReadout" aria-live="polite">' + readout + '</span>'
        + '<button type="button" class="btn btn-primary" data-action="check-plot"' + (state.answered || !state.plot ? ' disabled' : '') + '>Check</button>'
        + '</div>';
    }
    if (task.type === 'match') {
      const m = state.match;
      const chips = m.chipOrder.map(function (name) {
        const done = !!m.matched[name];
        const sel = m.selected === name;
        return '<button type="button" class="pr-chip' + (done ? ' is-done' : '') + (sel ? ' is-selected' : '') + '" data-action="chip" data-name="' + name + '"' + (done ? ' disabled' : '') + '>' + (done ? '✓ ' : '') + name + '</button>';
      }).join('');
      const hint = m.selected ? 'Now click the marker for ' + m.selected + ' on the map.' : 'Click a name, then click its marker on the map.';
      return '<div class="pr-chips" role="group" aria-label="Landform names">' + chips + '</div><p class="pr-hint">' + hint + '</p>';
    }
    return '';
  }

  function buildFeedback() {
    const fb = state.feedback;
    if (!fb) return '';
    const nextLabel = state.taskIndex + 1 < currentStation().tasks.length ? 'Next task' : 'Finish station';
    return '<div class="pr-feedback ' + (fb.correct ? 'is-ok' : 'is-bad') + '" role="status">'
      + '<p><b>' + (fb.title || (fb.correct ? 'Correct!' : 'Not quite.')) + '</b> ' + fb.text + '</p>'
      + (state.answered ? '<button type="button" class="btn btn-primary" data-action="next">' + nextLabel + '</button>' : '')
      + '</div>';
  }

  function renderTask() {
    const st = currentStation();
    const task = currentTask();
    const totalTasks = st.tasks.length;
    const doneTasks = state.results.filter(Boolean).length;
    const score = currentScore();
    const isMatch = task.type === 'match';
    const matchTotal = isMatch ? task.pairs.length : 0;
    const matchDone = isMatch && state.match ? Object.keys(state.match.matched).length : 0;
    const liveCorrect = isMatch && state.match ? state.match.correctFirst : score.correct;
    const progressPct = isMatch
      ? Math.round((matchDone / matchTotal) * 100)
      : Math.round((doneTasks / totalTasks) * 100);
    const progressLabel = isMatch ? matchDone + ' / ' + matchTotal + ' matched' : doneTasks + ' / ' + totalTasks + ' tasks done';
    const progressNow = isMatch ? matchDone : doneTasks;
    const progressMax = isMatch ? matchTotal : totalTasks;
    return '<div class="pr-runhead">'
      + '<div><p class="panel-kicker">' + st.kicker + ' · TASK ' + (state.taskIndex + 1) + ' OF ' + totalTasks + '</p><h2>' + st.title + '</h2></div>'
      + '<button type="button" class="text-btn" data-action="picker">All stations</button>'
      + '</div>'
      + '<div class="pr-progress-row"><span>' + progressLabel + '</span><span>Score ' + liveCorrect + ' / ' + score.total + '</span></div>'
      + '<div class="pr-bar" role="progressbar" aria-label="Station progress" aria-valuemin="0" aria-valuemax="' + progressMax + '" aria-valuenow="' + progressNow + '"><span style="width:' + progressPct + '%"></span></div>'
      + '<div class="pr-visual">' + buildVisual(task) + '</div>'
      + '<p class="pr-prompt">' + task.prompt + '</p>'
      + buildInput(task)
      + buildFeedback();
  }

  function renderStationDone() {
    const st = currentStation();
    const res = state.drill[state.drill.length - 1] || { correct: 0, total: stationWeight(st) };
    const pct = res.total ? Math.round((res.correct / res.total) * 100) : 0;
    const next = STATIONS[state.stationIndex + 1];
    const rows = st.tasks.map(function (task, i) {
      const w = task.type === 'match' ? task.pairs.length : 1;
      const r = state.results[i];
      const ok = r && r.correct === w;
      return '<li class="' + (ok ? 'is-ok' : 'is-bad') + '"><span>' + task.short + '</span><b>' + (r ? r.correct + ' / ' + w : '—') + '</b></li>';
    }).join('');
    return '<div class="pr-finish">'
      + '<p class="panel-kicker">STATION ' + (state.stationIndex + 1) + ' COMPLETE</p>'
      + '<h2>' + st.title + ': ' + pct + '%</h2>'
      + '<div class="pr-done-score"><span>' + res.correct + '</span><small>/ ' + res.total + '</small></div>'
      + '<span class="pr-newbest' + (state.newBest ? '' : ' is-kept') + '">' + (state.newBest ? 'NEW BEST!' : 'BEST KEPT') + '</span>'
      + '<ul class="pr-review">' + rows + '</ul>'
      + '<div class="pr-finish-actions">'
      + (state.mode === 'full' && next ? '<button type="button" class="btn btn-primary" data-action="next-station">Next station: ' + next.title + '</button>' : '')
      + '<button type="button" class="btn' + (state.mode === 'full' && next ? '' : ' btn-primary') + '" data-action="replay">' + (state.mode === 'full' ? 'Start full drill again' : 'Try this station again') + '</button>'
      + '<button type="button" class="btn" data-action="picker">Pick another station</button>'
      + '</div></div>';
  }

  function renderDrillDone() {
    const totalCorrect = state.drill.reduce(function (sum, r) { return sum + r.correct; }, 0);
    const total = state.drill.reduce(function (sum, r) { return sum + r.total; }, 0);
    const pct = total ? Math.round((totalCorrect / total) * 100) : 0;
    const rows = state.drill.map(function (r) {
      const st = STATIONS.filter(function (s) { return s.id === r.id; })[0];
      return '<li class="' + (r.correct === r.total ? 'is-ok' : 'is-bad') + '"><span>' + (st ? st.title : r.id) + '</span><b>' + r.correct + ' / ' + r.total + '</b></li>';
    }).join('');
    return '<div class="pr-finish">'
      + '<p class="panel-kicker">FULL DRILL COMPLETE</p>'
      + '<h2>Lab practical: ' + pct + '%</h2>'
      + '<div class="pr-done-score"><span>' + totalCorrect + '</span><small>/ ' + total + '</small></div>'
      + '<span class="pr-newbest' + (state.newFullBest ? '' : ' is-kept') + '">' + (state.newFullBest ? 'NEW BEST!' : 'BEST KEPT') + '</span>'
      + '<ul class="pr-review">' + rows + '</ul>'
      + '<div class="pr-finish-actions">'
      + '<button type="button" class="btn btn-primary" data-action="replay">Start full drill again</button>'
      + '<button type="button" class="btn" data-action="picker">Pick a station</button>'
      + '</div></div>';
  }

  function renderStage() {
    if (!stageEl) return;
    if (state.screen === 'picker') { stageEl.innerHTML = renderPicker(); return; }
    if (state.screen === 'stationDone') { stageEl.innerHTML = renderStationDone(); return; }
    if (state.screen === 'drillDone') { stageEl.innerHTML = renderDrillDone(); return; }
    stageEl.innerHTML = renderTask();
    afterTaskRender();
  }

  function renderSide() {
    if (!sideEl) return;
    const rows = STATIONS.map(function (st) {
      const b = state.bests.stations[st.id];
      return '<li><span>' + st.title + '</span><b>' + (b && b.total ? b.correct + ' / ' + b.total : '—') + '</b></li>';
    }).join('');
    const full = state.bests.full ? state.bests.full.correct + ' / ' + state.bests.full.total : '—';
    sideEl.innerHTML = '<p class="panel-kicker">YOUR RECORD</p>'
      + '<h2>Practical bests</h2>'
      + '<ul class="pr-best-list">' + rows + '<li class="pr-best-full"><span>Full drill</span><b>' + full + '</b></li></ul>'
      + '<p class="pr-side-note">Bests stay on this device. Every answer also updates your Study Map.</p>';
  }

  function render() {
    renderStage();
    renderSide();
  }

  /* ---------- interactions ---------- */

  function afterTaskRender() {
    const svg = stageEl.querySelector('#prTideSvg');
    const readout = stageEl.querySelector('#prTideReadout');
    if (!svg || !readout) return;
    const cursor = svg.querySelector('#prTideCursor');
    const dot = svg.querySelector('#prTideDot');
    const L = 46;
    const R = 506;
    const T = 20;
    const B = 210;
    function move(ev) {
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const x = ((ev.clientX - rect.left) / rect.width) * 520;
      let t = ((x - L) / (R - L)) * 24;
      t = Math.max(0, Math.min(24, t));
      const h = tideHeight(t);
      const sx = L + (t / 24) * (R - L);
      const sy = B - (h / 2.0) * (B - T);
      cursor.setAttribute('x1', sx.toFixed(1));
      cursor.setAttribute('x2', sx.toFixed(1));
      cursor.setAttribute('visibility', 'visible');
      dot.setAttribute('cx', sx.toFixed(1));
      dot.setAttribute('cy', sy.toFixed(1));
      dot.setAttribute('visibility', 'visible');
      readout.textContent = 'Time: ' + fmtTime(t) + ' · Height: ' + h.toFixed(2) + ' m';
    }
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', function () {
      cursor.setAttribute('visibility', 'hidden');
      dot.setAttribute('visibility', 'hidden');
      readout.textContent = 'Move over or tap the chart to read the time and height.';
    });
  }

  function handleClick(ev) {
    const actionEl = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (actionEl && stageEl.contains(actionEl)) {
      const action = actionEl.getAttribute('data-action');
      if (action === 'picker') { showPicker(); return; }
      if (action === 'start-station') { startStation(Number(actionEl.getAttribute('data-station')), 'station'); return; }
      if (action === 'start-full') { startFull(); return; }
      if (action === 'check-number') { checkNumber(); return; }
      if (action === 'choice') { answerChoice(Number(actionEl.getAttribute('data-index'))); return; }
      if (action === 'check-plot') { checkPlot(); return; }
      if (action === 'next') { nextTask(); return; }
      if (action === 'next-station') { nextStation(); return; }
      if (action === 'replay') { replay(); return; }
      if (action === 'chip') { matchChip(actionEl.getAttribute('data-name')); return; }
    }
    const markerEl = ev.target && ev.target.closest ? ev.target.closest('[data-marker]') : null;
    if (markerEl && stageEl.contains(markerEl)) {
      matchMarker(markerEl.getAttribute('data-marker'));
      return;
    }
    const mapEl = ev.target && ev.target.closest ? ev.target.closest('#prMap') : null;
    if (mapEl && stageEl.contains(mapEl) && state.screen === 'task' && !state.answered) {
      const task = currentTask();
      if (task && task.type === 'plot') {
        const rect = mapEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((ev.clientX - rect.left) / rect.width) * 760;
        const y = ((ev.clientY - rect.top) / rect.height) * 420;
        if (x < PAD_X || x > PAD_X + MAP_W || y < PAD_Y || y > PAD_Y + MAP_H) return;
        let lon = (x - PAD_X) / 2 - 180;
        let lat = 90 - (y - PAD_Y) / 2;
        lon = Math.max(-180, Math.min(180, lon));
        lat = Math.max(-90, Math.min(90, lat));
        state.plot = { lat: lat, lon: lon };
        render();
      }
    }
  }

  function handleKeydown(ev) {
    if (Lab.getActiveTab() !== TAB_ID) return;
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const target = ev.target;
    const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
    if (state.screen !== 'task') return;
    const task = currentTask();
    if (!task) return;
    if (!state.answered) {
      if (task.type === 'choice' && ev.key && ev.key.length === 1 && ev.key >= '1' && ev.key <= '9') {
        const idx = Number(ev.key) - 1;
        if (idx < task.options.length) {
          ev.preventDefault();
          answerChoice(idx);
        }
      } else if (task.type === 'number' && ev.key === 'Enter' && tag === 'input') {
        ev.preventDefault();
        checkNumber();
      } else if (task.type === 'match' && (ev.key === 'Enter' || ev.key === ' ') && target && target.getAttribute && target.getAttribute('data-marker')) {
        ev.preventDefault();
        matchMarker(target.getAttribute('data-marker'));
      }
      return;
    }
    if (ev.key === 'Enter' && tag !== 'button' && tag !== 'a' && tag !== 'input') {
      ev.preventDefault();
      nextTask();
    }
  }

  /* ---------- init ---------- */

  function init() {
    root.innerHTML = `
      <style id="practicalStyles">${CSS}</style>
      <div class="pr-wrap">
        <section class="hero" aria-labelledby="practicalTitle">
          <div class="hero-copy">
            <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> Lab practical · hands-on tasks · v0.1</p>
            <h1 id="practicalTitle">Do the lab.<br><span class="highlight">Not just the quiz.</span></h1>
            <p class="hero-sub">Six hands-on stations: read a microscope field, measure with a ruler and graduated cylinder, use the density and pressure formulas, read a tide chart, plot latitude and longitude, and name landforms on a map. Every answer gives a short reason and updates your Study Map.</p>
          </div>
          <ol class="howto" aria-label="How to use the lab practical">
            <li><span class="howto-num">01</span><span><b>Pick a station</b><small>Or run all six in order.</small></span></li>
            <li><span class="howto-num">02</span><span><b>Use the tool</b><small>Read, measure, plot or match.</small></span></li>
            <li><span class="howto-num">03</span><span><b>Check your work</b><small>Get the answer and the reason.</small></span></li>
          </ol>
        </section>
        <div class="pr-layout">
          <section class="panel pr-stage" id="prStage" aria-label="Lab practical station"></section>
          <aside class="panel pr-side" id="prSide" aria-label="Practical record"></aside>
        </div>
      </div>`;

    stageEl = document.getElementById('prStage');
    sideEl = document.getElementById('prSide');
    if (!stageEl || !sideEl) {
      console.error('Swimmy Science: practical root markup is missing.');
      return;
    }
    state.bests = loadBests();
    root.addEventListener('click', handleClick);
    stageEl.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'prNumber') state.inputValue = ev.target.value;
    });
    document.addEventListener('keydown', handleKeydown);
    render();
  }

  init();
})();
