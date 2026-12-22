/* Swimmy Science — Microscope Viewer quick tool
 * Interactive compound microscope, field-of-view viewer, quiz, metric conversions.
 * Renders into #microscopeRoot and injects its own scoped CSS.
 */
(function () {
  'use strict';

  const Lab = window.SwimmyScience;
  const qf = Lab && Lab.qf ? Lab.qf : function (v, d) { return Number(v).toFixed(d == null ? 1 : d); };

  const root = document.getElementById('microscopeRoot');
  if (!root) return;

  /* ------------------------------------------------------------------ */
  /* Data                                                               */
  /* ------------------------------------------------------------------ */

  const PARTS = {
    ocular: {
      name: 'Ocular lens (eyepiece)',
      where: 'Top of the microscope. You look through it.',
      job: 'The lens you look through. It magnifies the image again. On this scope it is 10×.',
      tip: 'Total magnification = ocular magnification × objective magnification.'
    },
    objectives: {
      name: 'Objective lenses (40×, 100×, 400×)',
      where: 'Hanging from the nosepiece, just above the stage.',
      job: 'The main lenses that magnify the specimen. This scope carries 40×, 100× and 400× objectives.',
      tip: 'Shortest lens = lowest power. Longest lens = highest power and the smallest field of view.'
    },
    arm: {
      name: 'Arm',
      where: 'The curved back that joins the tube to the base.',
      job: 'The part you hold when carrying the microscope. It supports the eyepiece tube and stage.',
      tip: 'Carry a microscope with one hand on the arm and one under the base.'
    },
    base: {
      name: 'Base',
      where: 'The bottom of the microscope.',
      job: 'Holds the microscope steady on the table. It also holds the illuminator.',
      tip: 'A steady base prevents a blurry image and protects the slides.'
    },
    diaphragm: {
      name: 'Diaphragm',
      where: 'Under the stage, in the path of the light.',
      job: 'Controls how much light reaches the specimen. Open it for bright light, close it for dim light.',
      tip: 'Too much light washes out the image. Too little makes it dark.'
    },
    nosepiece: {
      name: 'Nosepiece',
      where: 'The rotating disc under the eyepiece tube.',
      job: 'Holds the objective lenses. Turn it to click a new objective into place.',
      tip: 'Turn the nosepiece until you hear or feel the lens click into place.'
    },
    illuminator: {
      name: 'Illuminator (lamp)',
      where: 'On top of the base, under the stage.',
      job: 'The light source. It shines light up through the stage, slide and lens.',
      tip: 'If the field is black, check that the illuminator is on.'
    },
    stage: {
      name: 'Stage',
      where: 'The flat platform below the objectives.',
      job: 'The platform that holds the slide.',
      tip: 'Keep the stage flat and clean so the image stays sharp.'
    },
    stageClips: {
      name: 'Stage clips',
      where: 'On top of the stage.',
      job: 'Hold the slide in place so it does not slide around while you look.',
      tip: 'There are usually two clips. Move them aside to place a new slide.'
    },
    eyepieceTube: {
      name: 'Eyepiece tube',
      where: 'Between the eyepiece and the nosepiece.',
      job: 'Connects the ocular lens to the nosepiece and lines up the light path.',
      tip: 'The eyepiece sits at the top of the tube and the nosepiece at the bottom.'
    },
    coarseFocus: {
      name: 'Coarse focus',
      where: 'The large knob on the side of the arm.',
      job: 'Moves the stage or tube a lot, up and down. Use it first to bring the specimen into view.',
      tip: 'Use the coarse focus only on low power (40×). Then sharpen with the fine focus.'
    },
    fineFocus: {
      name: 'Fine focus',
      where: 'The small knob near the coarse focus knob.',
      job: 'Moves the lens a tiny amount. It sharpens the image after the coarse focus finds it.',
      tip: 'When you switch to 100× or 400×, use only the fine focus.'
    }
  };
  const PART_ORDER = ['ocular', 'eyepieceTube', 'objectives', 'nosepiece', 'arm', 'stage', 'stageClips', 'diaphragm', 'illuminator', 'coarseFocus', 'fineFocus', 'base'];

  const OBJECTIVES = [40, 100, 400];
  const FIELD_MM = { 40: 4.5, 100: 1.8, 400: 0.45 };
  const FOCUS_TARGET = { 40: 52, 100: 48, 400: 43 };

  const PREFIXES = [
    { sym: 'k', name: 'kilo', exp: 3, step: '×1000' },
    { sym: 'h', name: 'hecto', exp: 2, step: '×100' },
    { sym: 'da', name: 'deka', exp: 1, step: '×10' },
    { sym: '', name: 'base', exp: 0, step: '1' },
    { sym: 'd', name: 'deci', exp: -1, step: '÷10' },
    { sym: 'c', name: 'centi', exp: -2, step: '÷100' },
    { sym: 'm', name: 'milli', exp: -3, step: '÷1000' }
  ];
  const BASES = [
    { id: 'm', unit: 'm', label: 'length', base: 'metre' },
    { id: 'g', unit: 'g', label: 'mass', base: 'gram' },
    { id: 'L', unit: 'L', label: 'volume', base: 'litre' },
    { id: 's', unit: 's', label: 'time', base: 'second' }
  ];

  const QUIZ_POOL = [
    { q: 'Which part holds the slide?', options: ['Stage', 'Diaphragm', 'Arm', 'Base'], answer: 0, why: 'The stage is the flat platform under the objectives.' },
    { q: 'Which part holds the slide in place on the stage?', options: ['Stage clips', 'Nosepiece', 'Fine focus', 'Ocular lens'], answer: 0, why: 'Stage clips stop the slide from sliding around.' },
    { q: 'Which part controls how much light reaches the slide?', options: ['Diaphragm', 'Nosepiece', 'Stage clips', 'Arm'], answer: 0, why: 'The diaphragm opens and closes in the light path under the stage.' },
    { q: 'Which part is the light source?', options: ['Illuminator', 'Ocular lens', 'Eyepiece tube', 'Nosepiece'], answer: 0, why: 'The illuminator sits on the base and shines light up through the slide.' },
    { q: 'Which lens do you look through?', options: ['The ocular lens (eyepiece)', 'The 40× objective', 'The diaphragm', 'The stage'], answer: 0, why: 'The ocular lens is the eyepiece at the top of the microscope.' },
    { q: 'What changes when you turn the nosepiece?', options: ['The objective lens in use', 'The eyepiece', 'The base', 'The stage clips'], answer: 0, why: 'The nosepiece holds the objective lenses and clicks a new one into place.' },
    { q: 'Which objective gives the widest field of view?', options: ['40×', '100×', '400×', 'All are equal'], answer: 0, why: 'Lower magnification shows a wider field. 400× shows the smallest field.' },
    { q: 'Which objective makes the specimen look largest?', options: ['400×', '100×', '40×', 'The ocular lens'], answer: 0, why: 'Higher magnification makes the image larger and the field of view smaller.' },
    { q: 'With a 10× eyepiece and a 40× objective, what is the total magnification?', options: ['400×', '50×', '30×', '4×'], answer: 0, why: 'Total magnification = 10 × 40 = 400×.' },
    { q: 'How does the letter "e" look under a compound microscope?', options: ['Upside down and flipped left to right', 'Upright and normal', 'Upside down but not flipped', 'Larger but not flipped'], answer: 0, why: 'The lenses invert the image: it appears upside down and flipped left to right.' },
    { q: 'Which focus knob do you use first to bring the slide into view?', options: ['Coarse focus', 'Fine focus', 'Stage clips', 'Nosepiece'], answer: 0, why: 'Use coarse focus on low power to find the specimen, then fine focus to sharpen it.' },
    { q: 'Which knob sharpens the image after the specimen is found?', options: ['Fine focus', 'Coarse focus', 'Diaphragm', 'Illuminator'], answer: 0, why: 'Fine focus moves the lens only a tiny amount to sharpen the image.' },
    { q: 'When you switch from 40× to 400×, what happens to the field of view?', options: ['It gets smaller', 'It gets larger', 'It stays the same', 'It turns upside down'], answer: 0, why: 'Higher magnification zooms in, so you see a smaller area of the slide.' },
    { q: 'Which part supports the whole microscope?', options: ['Base', 'Arm', 'Stage', 'Eyepiece tube'], answer: 0, why: 'The base sits on the table and holds the microscope steady.' },
    { q: 'Which part connects the eyepiece to the nosepiece?', options: ['Eyepiece tube', 'Arm', 'Stage', 'Diaphragm'], answer: 0, why: 'The eyepiece tube links the ocular lens at the top to the nosepiece below.' }
  ];

  const QUIZ_LINES = {
    'Which objective gives the widest field of view?': 'micro-image',
    'Which objective makes the specimen look largest?': 'micro-image',
    'With a 10× eyepiece and a 40× objective, what is the total magnification?': 'micro-image',
    'How does the letter "e" look under a compound microscope?': 'micro-image',
    'When you switch from 40× to 400×, what happens to the field of view?': 'micro-image'
  };
  QUIZ_POOL.forEach(function (q) { q.line = QUIZ_LINES[q.q] || 'micro-parts'; });

  const METRIC_CONCEPTS = [
    { q: 'Which base unit measures length?', options: ['Metre (m)', 'Gram (g)', 'Litre (L)', 'Second (s)'], answer: 0, why: 'Length is measured in metres. Mass uses grams, volume uses litres and time uses seconds.' },
    { q: 'Which base unit measures liquid volume?', options: ['Litre (L)', 'Metre (m)', 'Gram (g)', 'Second (s)'], answer: 0, why: 'Volume is measured in litres. Mass uses grams and length uses metres.' },
    { q: 'Which base unit measures mass?', options: ['Gram (g)', 'Metre (m)', 'Litre (L)', 'Second (s)'], answer: 0, why: 'Mass is measured in grams. Do not mix it up with weight or volume.' },
    { q: 'Which base unit measures time?', options: ['Second (s)', 'Metre (m)', 'Litre (L)', 'Gram (g)'], answer: 0, why: 'Time is measured in seconds, the base unit of time in the metric system.' },
    { q: 'Which prefix means 1000 times the base unit?', options: ['kilo-', 'hecto-', 'deka-', 'milli-'], answer: 0, why: 'kilo- means ×1000. For example, 1 km = 1000 m.' },
    { q: 'Which prefix means one hundredth (1/100)?', options: ['centi-', 'deci-', 'milli-', 'kilo-'], answer: 0, why: 'centi- means ÷100. For example, 100 cm = 1 m.' },
    { q: 'Which prefix means one thousandth (1/1000)?', options: ['milli-', 'centi-', 'deci-', 'deka-'], answer: 0, why: 'milli- means ÷1000. For example, 1000 mm = 1 m.' },
    { q: 'Which prefix means ten times the base unit?', options: ['deka-', 'deci-', 'hecto-', 'kilo-'], answer: 0, why: 'deka- means ×10. hecto- means ×100 and deci- means ÷10.' }
  ];

  /* ------------------------------------------------------------------ */
  /* State                                                              */
  /* ------------------------------------------------------------------ */

  const state = {
    part: null,
    visitedParts: {},
    objective: 40,
    specimen: 'e',
    coarse: 25,
    fine: 0,
    lamp: true,
    diaphragm: 3,
    quiz: null,
    metric: null,
    bests: {}
  };

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function readBests() {
    const all = Lab && Lab.lsGet ? Lab.lsGet(Lab.KEYS.toolsBests, {}) : {};
    if (!all || typeof all !== 'object' || Array.isArray(all)) return {};
    const mine = all.microscope;
    return mine && typeof mine === 'object' ? mine : {};
  }

  function writeBests(patch) {
    if (!Lab || !Lab.lsSet) return;
    const all = Lab.lsGet(Lab.KEYS.toolsBests, {});
    const base = all && typeof all === 'object' && !Array.isArray(all) ? all : {};
    const cur = base.microscope && typeof base.microscope === 'object' ? base.microscope : {};
    base.microscope = Object.assign({}, cur, patch);
    Lab.lsSet(Lab.KEYS.toolsBests, base);
    state.bests = base.microscope;
    renderBests();
  }

  function markUsed() {
    if (Lab && Lab.markVisited) Lab.markVisited('microscope');
  }

  /* ------------------------------------------------------------------ */
  /* CSS                                                                */
  /* ------------------------------------------------------------------ */

  function injectStyles() {
    if (document.getElementById('microscopeStyles')) return;
    const style = document.createElement('style');
    style.id = 'microscopeStyles';
    style.textContent = [
      '#microscopeRoot .ms-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; margin-top: 16px; align-items: start; }',
      '#microscopeRoot .ms-layout--lower { align-items: stretch; }',
      '#microscopeRoot .ms-card { padding: 16px; }',
      '#microscopeRoot .ms-scope-svg { display: block; width: 100%; max-width: 380px; height: auto; margin: 0 auto; }',
      '#microscopeRoot .ms-scope-svg .ms-part { cursor: pointer; outline: none; }',
      '#microscopeRoot .ms-scope-svg .ms-part:hover { filter: brightness(1.06); }',
      '#microscopeRoot .ms-scope-svg .ms-part:focus-visible { filter: drop-shadow(0 0 5px rgba(255, 94, 58, 0.9)); }',
      '#microscopeRoot .ms-scope-svg .ms-halo { fill: rgba(255, 94, 58, 0.1); stroke: #FF5E3A; stroke-width: 3; stroke-dasharray: 6 5; opacity: 0; pointer-events: none; }',
      '#microscopeRoot .ms-scope-svg .ms-part.is-active .ms-halo,',
      '#microscopeRoot .ms-scope-svg .ms-part:hover .ms-halo { opacity: 1; }',
      '#microscopeRoot .ms-scope-svg .ms-part.is-active { filter: drop-shadow(0 0 5px rgba(255, 94, 58, 0.9)); }',
      '#microscopeRoot .ms-scope-svg .ms-svg-label { font-family: var(--font-mono); font-size: 9px; font-weight: 500; fill: #0E2A3A; pointer-events: none; }',
      '#microscopeRoot .ms-scope-svg text { user-select: none; }',
      '#microscopeRoot .ms-scope-svg[data-objective="40"] .ms-obj-40 .ms-lens,',
      '#microscopeRoot .ms-scope-svg[data-objective="100"] .ms-obj-100 .ms-lens,',
      '#microscopeRoot .ms-scope-svg[data-objective="400"] .ms-obj-400 .ms-lens { fill: #FFDACF; stroke: #FF5E3A; stroke-width: 4; }',
      '#microscopeRoot .ms-part-list { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 10px; }',
      '#microscopeRoot .ms-part-btn { display: flex; align-items: center; gap: 6px; min-height: 36px; padding: 6px 9px; text-align: left; font-size: 11.5px; font-weight: 700; line-height: 1.2; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 9px; cursor: pointer; transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.12s ease; }',
      '#microscopeRoot .ms-part-btn:hover { transform: translate(-1px, -1px); box-shadow: 2px 2px 0 var(--ink); }',
      '#microscopeRoot .ms-part-btn.is-active { background: var(--sun-soft); box-shadow: 2px 2px 0 var(--ink); }',
      '#microscopeRoot .ms-part-btn.is-seen::after { content: "✓"; margin-left: auto; color: var(--lagoon-deep); font-family: var(--font-mono); font-size: 10px; }',
      '#microscopeRoot .ms-part-info { display: flex; flex-direction: column; gap: 3px; margin-top: 10px; padding: 10px 11px; min-height: 86px; background: var(--lagoon-soft); border: 1.5px solid var(--ink); border-radius: 12px; }',
      '#microscopeRoot .ms-part-info b { font-size: 13px; }',
      '#microscopeRoot .ms-part-info .ms-job { color: var(--ink-2); font-size: 11.5px; line-height: 1.38; }',
      '#microscopeRoot .ms-part-info .ms-where { color: var(--ink-2); font-family: var(--font-mono); font-size: 9.5px; line-height: 1.4; }',
      '#microscopeRoot .ms-progress { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 9px; color: var(--muted); font-family: var(--font-mono); font-size: 9.5px; }',
      '#microscopeRoot .ms-progress b { color: var(--ink); font-weight: 500; }',
      '#microscopeRoot .ms-fov-wrap { position: relative; display: flex; justify-content: center; margin-top: 4px; }',
      '#microscopeRoot #msFovCanvas { display: block; width: 100%; max-width: 400px; aspect-ratio: 1 / 1; height: auto; border-radius: 50%; transition: filter 0.12s linear; }',
      '#microscopeRoot .ms-readout { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 14px; margin-top: 8px; color: var(--ink-2); font-family: var(--font-mono); font-size: 10px; text-align: center; }',
      '#microscopeRoot .ms-readout b { color: var(--ink); font-weight: 500; }',
      '#microscopeRoot .ms-controls { display: flex; flex-direction: column; gap: 11px; margin-top: 12px; }',
      '#microscopeRoot .ms-control-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 10px; }',
      '#microscopeRoot .ms-control-label { font-size: 12px; font-weight: 700; }',
      '#microscopeRoot .ms-control-label small { display: block; color: var(--muted); font-family: var(--font-mono); font-size: 9px; font-weight: 400; }',
      '#microscopeRoot .ms-seg { display: inline-flex; gap: 4px; padding: 3px; background: var(--paper); border: 1.5px solid var(--ink); border-radius: 10px; }',
      '#microscopeRoot .ms-seg-btn { min-height: 30px; padding: 4px 10px; font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; background: transparent; border: 1.5px solid transparent; border-radius: 7px; cursor: pointer; }',
      '#microscopeRoot .ms-seg-btn:hover { border-color: rgba(14, 42, 58, 0.35); }',
      '#microscopeRoot .ms-seg-btn.is-on { background: var(--ink); color: #FFF8EA; border-color: var(--ink); }',
      '#microscopeRoot .ms-slider-row { display: flex; align-items: center; gap: 8px; }',
      '#microscopeRoot .ms-slider-row input[type="range"] { flex: 1 1 auto; min-width: 90px; accent-color: var(--coral); }',
      '#microscopeRoot .ms-slider-val { flex: 0 0 auto; min-width: 44px; text-align: right; font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; }',
      '#microscopeRoot .ms-toggle { min-height: 32px; padding: 4px 10px; font-family: var(--font-mono); font-size: 10px; font-weight: 500; border: 1.5px solid var(--ink); border-radius: 9px; box-shadow: 2px 2px 0 var(--ink); background: var(--lagoon-soft); cursor: pointer; }',
      '#microscopeRoot .ms-toggle.is-off { background: var(--coral-soft); }',
      '#microscopeRoot .ms-chip { display: inline-block; padding: 3px 8px; font-family: var(--font-mono); font-size: 9px; font-weight: 500; letter-spacing: 0.05em; border: 1.5px solid var(--ink); border-radius: 99px; background: var(--sun-soft); white-space: nowrap; }',
      '#microscopeRoot .ms-chip.is-focus { background: var(--lagoon-soft); }',
      '#microscopeRoot .ms-chip.is-blur { background: var(--coral-soft); }',
      '#microscopeRoot .ms-concept { margin-top: 10px; padding: 9px 10px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 11px; color: var(--ink-2); font-size: 11px; line-height: 1.4; }',
      '#microscopeRoot .ms-concept b { color: var(--ink); }',
      '#microscopeRoot .ms-note { margin: 9px 0 0; color: var(--muted); font-size: 10.5px; line-height: 1.4; }',
      '#microscopeRoot .ms-scorebar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin: 8px 0 10px; font-family: var(--font-mono); font-size: 10px; color: var(--muted); }',
      '#microscopeRoot .ms-scorebar b { color: var(--ink); font-weight: 500; }',
      '#microscopeRoot .ms-scorebar .ms-best { margin-left: auto; padding: 2px 7px; background: var(--sun-soft); border: 1.5px solid var(--ink); border-radius: 99px; color: var(--ink); }',
      '#microscopeRoot .ms-question { margin: 0 0 9px; font-size: 14px; font-weight: 700; line-height: 1.3; min-height: 36px; }',
      '#microscopeRoot .ms-options { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }',
      '#microscopeRoot .ms-option { min-height: 46px; padding: 8px 10px; text-align: left; font-size: 12px; font-weight: 600; line-height: 1.25; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 11px; cursor: pointer; transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.12s ease; }',
      '#microscopeRoot .ms-option:hover:not(:disabled) { transform: translate(-1px, -1px); box-shadow: 2.5px 2.5px 0 var(--ink); }',
      '#microscopeRoot .ms-option:disabled { cursor: default; opacity: 0.92; }',
      '#microscopeRoot .ms-option.is-correct { background: var(--lagoon-soft); box-shadow: 2px 2px 0 var(--ink); }',
      '#microscopeRoot .ms-option.is-wrong { background: var(--coral-soft); }',
      '#microscopeRoot .ms-feedback { margin-top: 9px; padding: 9px 10px; min-height: 42px; font-size: 11.5px; line-height: 1.38; border: 1.5px solid var(--line); border-radius: 11px; background: var(--paper-2); color: var(--ink-2); }',
      '#microscopeRoot .ms-feedback.is-right { background: var(--lagoon-soft); border-color: var(--ink); }',
      '#microscopeRoot .ms-feedback.is-wrong { background: var(--coral-soft); border-color: var(--ink); }',
      '#microscopeRoot .ms-feedback b { color: var(--ink); }',
      '#microscopeRoot .ms-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; }',
      '#microscopeRoot .ms-actions .btn { min-height: 36px; padding: 6px 12px; font-size: 12px; border-radius: 10px; box-shadow: 2px 2px 0 var(--ink); }',
      '#microscopeRoot .ms-ladder { display: flex; flex-wrap: wrap; align-items: stretch; gap: 4px; margin: 8px 0 2px; padding: 8px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 11px; }',
      '#microscopeRoot .ms-step { display: flex; flex-direction: column; align-items: center; gap: 1px; flex: 1 1 52px; padding: 5px 3px; background: var(--card); border: 1.5px solid var(--line); border-radius: 8px; text-align: center; }',
      '#microscopeRoot .ms-step b { font-family: var(--font-mono); font-size: 10px; font-weight: 500; }',
      '#microscopeRoot .ms-step span { color: var(--muted); font-size: 8.5px; line-height: 1.1; }',
      '#microscopeRoot .ms-step em { color: var(--coral-deep); font-family: var(--font-mono); font-size: 8.5px; font-style: normal; }',
      '#microscopeRoot .ms-learn-card { margin-top: 14px; padding: 16px; }',
      '#microscopeRoot .ms-learn-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 10px; }',
      '#microscopeRoot .ms-learn-item { padding: 10px 11px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 12px; }',
      '#microscopeRoot .ms-learn-item b { display: block; margin-bottom: 3px; font-size: 12.5px; }',
      '#microscopeRoot .ms-learn-item p { margin: 0; color: var(--ink-2); font-size: 11.5px; line-height: 1.4; }',
      '@media (max-width: 980px) { #microscopeRoot .ms-layout { grid-template-columns: minmax(0, 1fr); } #microscopeRoot .ms-learn-grid { grid-template-columns: minmax(0, 1fr); } }',
      '@media (max-width: 560px) { #microscopeRoot .ms-part-list { grid-template-columns: minmax(0, 1fr); } #microscopeRoot .ms-options { grid-template-columns: minmax(0, 1fr); } }'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* ------------------------------------------------------------------ */
  /* Markup                                                             */
  /* ------------------------------------------------------------------ */

  function microscopeSvg() {
    return '' +
      '<svg class="ms-scope-svg" id="msScopeSvg" data-objective="40" viewBox="0 0 420 520" role="group" aria-label="Compound microscope diagram with clickable parts">' +
      // arm
      '<g class="ms-part" data-ms="part" data-part="arm" tabindex="0" role="button" aria-label="Arm">' +
      '<rect class="ms-halo" x="266" y="100" width="86" height="352" rx="24"></rect>' +
      '<path d="M286 452 C 352 380, 350 232, 300 106 L 268 118 C 302 232, 304 366, 252 450 Z" fill="#FFC83D" stroke="#0E2A3A" stroke-width="4" stroke-linejoin="round"></path>' +
      '</g>' +
      // coarse focus knob
      '<g class="ms-part" data-ms="part" data-part="coarseFocus" tabindex="0" role="button" aria-label="Coarse focus knob">' +
      '<rect class="ms-halo" x="296" y="316" width="62" height="54" rx="16"></rect>' +
      '<circle cx="327" cy="343" r="22" fill="#FF5E3A" stroke="#0E2A3A" stroke-width="4"></circle>' +
      '<path d="M327 327v32M311 343h32" stroke="#0E2A3A" stroke-width="2.5" stroke-linecap="round"></path>' +
      '</g>' +
      // fine focus knob
      '<g class="ms-part" data-ms="part" data-part="fineFocus" tabindex="0" role="button" aria-label="Fine focus knob">' +
      '<rect class="ms-halo" x="312" y="392" width="42" height="42" rx="13"></rect>' +
      '<circle cx="333" cy="413" r="14" fill="#FF5E3A" stroke="#0E2A3A" stroke-width="3.5"></circle>' +
      '<circle cx="333" cy="413" r="4" fill="#0E2A3A"></circle>' +
      '</g>' +
      // base
      '<g class="ms-part" data-ms="part" data-part="base" tabindex="0" role="button" aria-label="Base">' +
      '<rect class="ms-halo" x="58" y="442" width="298" height="64" rx="24"></rect>' +
      '<rect x="64" y="448" width="292" height="52" rx="19" fill="#FFC83D" stroke="#0E2A3A" stroke-width="4"></rect>' +
      '<rect x="104" y="494" width="54" height="10" rx="5" fill="#0E2A3A"></rect>' +
      '<rect x="262" y="494" width="54" height="10" rx="5" fill="#0E2A3A"></rect>' +
      '</g>' +
      // illuminator
      '<g class="ms-part" data-ms="part" data-part="illuminator" tabindex="0" role="button" aria-label="Illuminator lamp">' +
      '<rect class="ms-halo" x="170" y="404" width="62" height="46" rx="14"></rect>' +
      '<circle cx="201" cy="430" r="17" fill="#FFF0C4" stroke="#0E2A3A" stroke-width="3.5"></circle>' +
      '<circle cx="201" cy="430" r="9" fill="#FF5E3A"></circle>' +
      '<path d="M201 404v-9M183 412l-6-6M219 412l6-6" stroke="#FFC83D" stroke-width="3" stroke-linecap="round"></path>' +
      '</g>' +
      // eyepiece tube
      '<g class="ms-part" data-ms="part" data-part="eyepieceTube" tabindex="0" role="button" aria-label="Eyepiece tube">' +
      '<rect class="ms-halo" x="172" y="48" width="58" height="64" rx="12"></rect>' +
      '<rect x="181" y="50" width="40" height="60" rx="6" fill="#FFC83D" stroke="#0E2A3A" stroke-width="3.5"></rect>' +
      '<path d="M188 60v40M214 60v40" stroke="#0E2A3A" stroke-width="2" stroke-linecap="round" opacity="0.5"></path>' +
      '</g>' +
      // ocular
      '<g class="ms-part" data-ms="part" data-part="ocular" tabindex="0" role="button" aria-label="Ocular lens eyepiece">' +
      '<rect class="ms-halo" x="164" y="8" width="74" height="48" rx="14"></rect>' +
      '<rect x="174" y="24" width="54" height="28" rx="8" fill="#FF5E3A" stroke="#0E2A3A" stroke-width="3.5"></rect>' +
      '<ellipse cx="201" cy="21" rx="21" ry="6" fill="#CFEEEA" stroke="#0E2A3A" stroke-width="3"></ellipse>' +
      '<text class="ms-svg-label" x="234" y="42">10×</text>' +
      '</g>' +
      // nosepiece
      '<g class="ms-part" data-ms="part" data-part="nosepiece" tabindex="0" role="button" aria-label="Nosepiece">' +
      '<rect class="ms-halo" x="140" y="124" width="124" height="52" rx="22"></rect>' +
      '<ellipse cx="201" cy="148" rx="56" ry="23" fill="#17A6A0" stroke="#0E2A3A" stroke-width="3.5"></ellipse>' +
      '<circle cx="201" cy="148" r="9" fill="#0E2A3A"></circle>' +
      '</g>' +
      // objectives
      '<g class="ms-part ms-obj ms-obj-40" data-ms="objective-part" data-objective="40" data-part="objectives" tabindex="0" role="button" aria-label="40x objective lens">' +
      '<rect class="ms-halo" x="152" y="160" width="40" height="52" rx="12"></rect>' +
      '<rect class="ms-lens" x="160" y="164" width="25" height="42" rx="7" fill="#E6EDF0" stroke="#0E2A3A" stroke-width="3"></rect>' +
      '<text class="ms-svg-label" x="172.5" y="189" text-anchor="middle">40×</text>' +
      '</g>' +
      '<g class="ms-part ms-obj ms-obj-100" data-ms="objective-part" data-objective="100" data-part="objectives" tabindex="0" role="button" aria-label="100x objective lens">' +
      '<rect class="ms-halo" x="182" y="164" width="40" height="68" rx="12"></rect>' +
      '<rect class="ms-lens" x="189" y="168" width="27" height="57" rx="8" fill="#E6EDF0" stroke="#0E2A3A" stroke-width="3"></rect>' +
      '<text class="ms-svg-label" x="202.5" y="199" text-anchor="middle">100×</text>' +
      '</g>' +
      '<g class="ms-part ms-obj ms-obj-400" data-ms="objective-part" data-objective="400" data-part="objectives" tabindex="0" role="button" aria-label="400x objective lens">' +
      '<rect class="ms-halo" x="213" y="164" width="42" height="86" rx="12"></rect>' +
      '<rect class="ms-lens" x="220" y="168" width="28" height="76" rx="8" fill="#E6EDF0" stroke="#0E2A3A" stroke-width="3"></rect>' +
      '<text class="ms-svg-label" x="234" y="209" text-anchor="middle">400×</text>' +
      '</g>' +
      // stage clips
      '<g class="ms-part" data-ms="part" data-part="stageClips" tabindex="0" role="button" aria-label="Stage clips">' +
      '<rect class="ms-halo" x="112" y="242" width="178" height="22" rx="8"></rect>' +
      '<rect x="118" y="250" width="46" height="11" rx="5" fill="#FF5E3A" stroke="#0E2A3A" stroke-width="3"></rect>' +
      '<rect x="238" y="250" width="46" height="11" rx="5" fill="#FF5E3A" stroke="#0E2A3A" stroke-width="3"></rect>' +
      '</g>' +
      // stage
      '<g class="ms-part" data-ms="part" data-part="stage" tabindex="0" role="button" aria-label="Stage">' +
      '<rect class="ms-halo" x="82" y="256" width="232" height="28" rx="10"></rect>' +
      '<rect x="88" y="262" width="220" height="17" rx="6" fill="#17A6A0" stroke="#0E2A3A" stroke-width="3.5"></rect>' +
      '</g>' +
      // diaphragm
      '<g class="ms-part" data-ms="part" data-part="diaphragm" tabindex="0" role="button" aria-label="Diaphragm">' +
      '<rect class="ms-halo" x="158" y="282" width="114" height="34" rx="12"></rect>' +
      '<ellipse cx="201" cy="298" rx="38" ry="11" fill="#0E2A3A" stroke="#0E2A3A" stroke-width="2"></ellipse>' +
      '<ellipse cx="201" cy="298" rx="14" ry="4" fill="#FFC83D"></ellipse>' +
      '<path d="M239 298h22" stroke="#0E2A3A" stroke-width="4" stroke-linecap="round"></path>' +
      '</g>' +
      '</svg>';
  }

  function buildMarkup() {
    const partButtons = PART_ORDER.map(function (id) {
      return '<button type="button" class="ms-part-btn" data-ms="part" data-part="' + id + '">' + PARTS[id].name + '</button>';
    }).join('');
    const ladder = PREFIXES.map(function (p) {
      return '<div class="ms-step"><b>' + (p.sym || 'unit') + '</b><span>' + p.name + '</span><em>' + p.step + '</em></div>';
    }).join('');
    const objButtons = OBJECTIVES.map(function (n) {
      return '<button type="button" class="ms-seg-btn' + (n === state.objective ? ' is-on' : '') + '" data-ms="objective" data-objective="' + n + '" aria-pressed="' + (n === state.objective) + '">' + n + '×</button>';
    }).join('');

    root.innerHTML = '' +
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> Microscope Viewer · tools of science · v0.1</p>' +
          '<h1>Look closer.<br><span class="highlight">It turns and flips.</span></h1>' +
          '<p class="hero-sub">Click the parts of a compound microscope. Turn the nosepiece from 40× to 400×, focus the field, then test yourself on the microscope and the metric ladder.</p>' +
        '</div>' +
        '<ol class="howto" aria-label="How to use the Microscope Viewer">' +
          '<li><span class="howto-num">01</span><span><b>Tap the parts</b><small>Learn each name and its job.</small></span></li>' +
          '<li><span class="howto-num">02</span><span><b>Focus the field</b><small>Change objective, light and focus.</small></span></li>' +
          '<li><span class="howto-num">03</span><span><b>Beat the rounds</b><small>Score the quiz and metric rounds.</small></span></li>' +
        '</ol>' +
      '</section>' +

      '<div class="ms-layout">' +
        '<section class="panel ms-card" aria-labelledby="msScopeTitle">' +
          '<div class="panel-head panel-head--tight"><div><p class="panel-kicker">COMPOUND MICROSCOPE</p><h2 id="msScopeTitle">Parts and jobs</h2></div><span class="ms-chip" id="msPartsChip">0 / 12 explored</span></div>' +
          microscopeSvg() +
          '<div class="ms-part-list" role="group" aria-label="Microscope parts">' + partButtons + '</div>' +
          '<div class="ms-part-info" id="msPartInfo" role="status" aria-live="polite">' +
            '<b>Tap a part of the microscope</b>' +
            '<span class="ms-job">Pick a part on the drawing or from the list. You will see its name, where it is and what it does.</span>' +
          '</div>' +
          '<div class="ms-progress"><span>Parts explored</span><b id="msPartCount">0 / 12</b></div>' +
        '</section>' +

        '<section class="panel ms-card" aria-labelledby="msViewTitle">' +
          '<div class="panel-head panel-head--tight"><div><p class="panel-kicker">THE FIELD OF VIEW</p><h2 id="msViewTitle">What the lens sees</h2></div><span class="ms-chip is-blur" id="msFocusChip">BLURRY</span></div>' +
          '<div class="ms-fov-wrap"><canvas id="msFovCanvas" width="1120" height="1120" role="img" aria-label="Circular microscope field of view with a specimen that looks upside down and flipped"></canvas></div>' +
          '<div class="ms-readout" aria-live="polite"><span>Total magnification <b id="msTotalMag">400×</b></span><span>Field of view <b id="msFieldMm">4.5 mm</b></span><span>Image <b>upside down and flipped</b></span></div>' +
          '<div class="ms-controls">' +
            '<div class="ms-control-row"><span class="ms-control-label">Objective lens <small>the eyepiece is 10×, so total = 10 × objective</small></span><div class="ms-seg" role="group" aria-label="Objective lens">' + objButtons + '</div></div>' +
            '<div class="ms-control-row"><span class="ms-control-label">Specimen <small>what is on the slide</small></span><div class="ms-seg" role="group" aria-label="Specimen"><button type="button" class="ms-seg-btn is-on" data-ms="specimen" data-specimen="e" aria-pressed="true">Letter e</button><button type="button" class="ms-seg-btn" data-ms="specimen" data-specimen="paramecium" aria-pressed="false">Paramecium</button></div></div>' +
            '<div class="ms-control-row"><span class="ms-control-label">Coarse focus <small>move the lens a lot to find the specimen</small></span><div class="ms-slider-row"><input type="range" id="msCoarse" data-ms="coarse" min="0" max="100" step="1" value="' + state.coarse + '" aria-label="Coarse focus"><span class="ms-slider-val" id="msCoarseVal">' + state.coarse + '</span></div></div>' +
            '<div class="ms-control-row"><span class="ms-control-label">Fine focus <small>sharpen the image a little</small></span><div class="ms-slider-row"><input type="range" id="msFine" data-ms="fine" min="-8" max="8" step="0.5" value="' + state.fine + '" aria-label="Fine focus"><span class="ms-slider-val" id="msFineVal">' + qf(state.fine, 1) + '</span></div></div>' +
            '<div class="ms-control-row"><span class="ms-control-label">Light <small>illuminator and diaphragm</small></span><div class="ms-slider-row"><button type="button" class="ms-toggle" id="msLampBtn" data-ms="lamp" aria-pressed="' + state.lamp + '">Illuminator: ON</button><input type="range" id="msDiaphragm" data-ms="diaphragm" min="1" max="5" step="1" value="' + state.diaphragm + '" aria-label="Diaphragm opening"><span class="ms-slider-val" id="msDiaphragmVal">' + state.diaphragm + ' / 5</span></div></div>' +
          '</div>' +
          '<p class="ms-concept"><b>Why is the image flipped?</b> The objective lens and the ocular lens both bend the light. Together they turn the image upside down and flip it left to right. That is why you move the slide the <b>opposite</b> way to centre something in the field.</p>' +
          '<p class="ms-note">Field diameter: 4.5 mm at 40×, 1.8 mm at 100×, 0.45 mm at 400×. A letter e is about 1.6 mm tall. A paramecium is about 0.25 mm long.</p>' +
        '</section>' +
      '</div>' +

      '<div class="ms-layout ms-layout--lower">' +
        '<section class="panel ms-card" aria-labelledby="msQuizTitle">' +
          '<div class="panel-head panel-head--tight"><div><p class="panel-kicker">QUIZ · 5 QUESTIONS</p><h2 id="msQuizTitle">Know your microscope</h2></div><span class="tag tag--ideal">MICROSCOPE</span></div>' +
          '<div class="ms-scorebar"><span>Score <b id="msQuizScore">0 / 5</b></span><span>Streak <b id="msQuizStreak">0</b></span><span class="ms-best">Best <span id="msQuizBest">—</span></span></div>' +
          '<p class="ms-question" id="msQuizQuestion" aria-live="polite"></p>' +
          '<div class="ms-options" id="msQuizOptions"></div>' +
          '<div class="ms-feedback" id="msQuizFeedback" aria-live="polite">Pick the best answer.</div>' +
          '<div class="ms-actions"><span class="micro-label" id="msQuizProgress">Question 1 of 5</span><button type="button" class="btn btn-primary" id="msQuizNext" data-ms="quiz-next">Next question</button></div>' +
        '</section>' +

        '<section class="panel ms-card" aria-labelledby="msMetricTitle">' +
          '<div class="panel-head panel-head--tight"><div><p class="panel-kicker">METRIC LADDER · 5 QUESTIONS</p><h2 id="msMetricTitle">Convert like a scientist</h2></div><span class="tag tag--ideal">METRIC</span></div>' +
          '<div class="ms-ladder" aria-label="Metric prefixes from kilo to milli">' + ladder + '</div>' +
          '<div class="ms-scorebar"><span>Score <b id="msMetricScore">0 / 5</b></span><span>Streak <b id="msMetricStreak">0</b></span><span class="ms-best">Best <span id="msMetricBest">—</span></span></div>' +
          '<p class="ms-question" id="msMetricQuestion" aria-live="polite"></p>' +
          '<div class="ms-options" id="msMetricOptions"></div>' +
          '<div class="ms-feedback" id="msMetricFeedback" aria-live="polite">Pick the best answer.</div>' +
          '<div class="ms-actions"><span class="micro-label" id="msMetricProgress">Question 1 of 5</span><button type="button" class="btn btn-primary" id="msMetricNext" data-ms="metric-next">Next question</button></div>' +
        '</section>' +
      '</div>' +

      '<section class="panel ms-learn-card" aria-labelledby="msLearnTitle">' +
        '<p class="panel-kicker">WHY IT MATTERS</p>' +
        '<h2 id="msLearnTitle">The right tool, the right unit</h2>' +
        '<div class="ms-learn-grid">' +
          '<div class="ms-learn-item"><b>1 · Magnify and focus</b><p>Marine biologists use microscopes to see plankton, microbes and cells. Total magnification is the eyepiece times the objective. Higher power gives a bigger image and a smaller field of view.</p></div>' +
          '<div class="ms-learn-item"><b>2 · The image is flipped</b><p>The lenses invert the image: it looks upside down and flipped left to right. That is a favourite final question.</p></div>' +
          '<div class="ms-learn-item"><b>3 · Metric makes sense</b><p>Kilo- means ×1000, centi- means ÷100 and milli- means ÷1000. Base units: metre for length, gram for mass, litre for volume, second for time.</p></div>' +
        '</div>' +
      '</section>';
  }

  /* ------------------------------------------------------------------ */
  /* Field of view canvas                                               */
  /* ------------------------------------------------------------------ */

  function focusInfo() {
    const target = FOCUS_TARGET[state.objective];
    const effective = state.coarse + state.fine;
    const diff = Math.abs(effective - target);
    const sharpness = Math.max(0, 1 - Math.min(1, diff / 18));
    return { effective: effective, target: target, diff: diff, sharpness: sharpness, inFocus: diff <= 3, almost: diff <= 10 };
  }

  function drawParamecium(ctx, len) {
    const w = len * 0.34;
    // cilia
    ctx.save();
    ctx.strokeStyle = 'rgba(36, 69, 86, 0.65)';
    ctx.lineWidth = Math.max(1, len * 0.006);
    ctx.lineCap = 'round';
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      const rx = len * 0.44;
      const ry = w * 0.5;
      const px = Math.cos(a) * rx;
      const py = Math.sin(a) * ry;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a) * len * 0.035, py + Math.sin(a) * len * 0.035);
      ctx.stroke();
    }
    ctx.restore();
    // body
    ctx.beginPath();
    ctx.moveTo(-len * 0.46, 0);
    ctx.bezierCurveTo(-len * 0.46, -w * 0.62, -len * 0.12, -w * 0.74, len * 0.16, -w * 0.46);
    ctx.bezierCurveTo(len * 0.32, -w * 0.34, len * 0.46, -w * 0.22, len * 0.46, 0);
    ctx.bezierCurveTo(len * 0.46, w * 0.26, len * 0.28, w * 0.52, 0, w * 0.64);
    ctx.bezierCurveTo(-len * 0.28, w * 0.7, -len * 0.46, w * 0.5, -len * 0.46, 0);
    ctx.closePath();
    ctx.fillStyle = '#A7DDCB';
    ctx.fill();
    ctx.strokeStyle = '#0E2A3A';
    ctx.lineWidth = Math.max(2, len * 0.014);
    ctx.stroke();
    // oral groove
    ctx.beginPath();
    ctx.moveTo(-len * 0.1, w * 0.16);
    ctx.quadraticCurveTo(len * 0.08, w * 0.02, len * 0.2, -w * 0.24);
    ctx.strokeStyle = 'rgba(14, 42, 58, 0.55)';
    ctx.lineWidth = Math.max(1.5, len * 0.01);
    ctx.stroke();
    // nucleus
    ctx.beginPath();
    ctx.ellipse(-len * 0.08, -w * 0.1, len * 0.1, w * 0.2, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#17A6A0';
    ctx.fill();
    ctx.strokeStyle = '#0E2A3A';
    ctx.lineWidth = Math.max(1.5, len * 0.008);
    ctx.stroke();
    // vacuoles
    [[len * 0.24, -w * 0.06, len * 0.055], [-len * 0.28, w * 0.12, len * 0.045]].forEach(function (v) {
      ctx.beginPath();
      ctx.arc(v[0], v[1], v[2], 0, Math.PI * 2);
      ctx.fillStyle = '#FFF8EA';
      ctx.fill();
      ctx.strokeStyle = '#0E2A3A';
      ctx.lineWidth = Math.max(1.5, len * 0.007);
      ctx.stroke();
    });
  }

  function drawFov() {
    const canvas = document.getElementById('msFovCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const S = 560; // logical size
    const C = S / 2;
    const R = 246;
    const info = focusInfo();
    const fieldMm = FIELD_MM[state.objective];
    const pxPerMm = (R - 16) / (fieldMm / 2);

    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, S, S);

    // outer bezel
    ctx.beginPath();
    ctx.arc(C, C, R + 10, 0, Math.PI * 2);
    ctx.fillStyle = '#0E2A3A';
    ctx.fill();

    // field circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(C, C, R, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#F8F4E8';
    ctx.fillRect(0, 0, S, S);

    // faint slide grid for a sense of scale
    ctx.save();
    ctx.strokeStyle = 'rgba(14, 42, 58, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= S; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, S);
      ctx.stroke();
    }
    for (let y = 0; y <= S; y += 46) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(S, y);
      ctx.stroke();
    }
    ctx.restore();

    // specimen: rotated 180 degrees (upside down AND flipped left to right)
    ctx.save();
    ctx.translate(C, C);
    ctx.rotate(Math.PI);
    if (state.specimen === 'e') {
      const fontPx = 1.8 * pxPerMm;
      ctx.font = '700 ' + fontPx + 'px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#16303F';
      ctx.fillText('e', 0, fontPx * 0.04);
    } else {
      drawParamecium(ctx, 0.25 * pxPerMm);
    }
    ctx.restore();

    // warm light pool
    const glow = ctx.createRadialGradient(C, C, 20, C, C, R);
    glow.addColorStop(0, 'rgba(255, 248, 214, 0.32)');
    glow.addColorStop(0.7, 'rgba(255, 248, 214, 0.08)');
    glow.addColorStop(1, 'rgba(255, 248, 214, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, S, S);

    // brightness
    const light = state.lamp ? (0.35 + (state.diaphragm / 5) * 0.65) : 0.06;
    ctx.fillStyle = 'rgba(8, 35, 54, ' + (1 - light).toFixed(3) + ')';
    ctx.fillRect(0, 0, S, S);

    if (!state.lamp) {
      ctx.fillStyle = 'rgba(255, 248, 234, 0.94)';
      ctx.font = '500 18px "DM Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LAMP OFF', C, C + 52);
    }
    ctx.restore();

    // rim
    ctx.beginPath();
    ctx.arc(C, C, R, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(14, 42, 58, 0.9)';
    ctx.lineWidth = 5;
    ctx.stroke();

    // focus blur on the canvas element
    const blur = (1 - info.sharpness) * 7;
    canvas.style.filter = blur > 0.15 ? 'blur(' + blur.toFixed(2) + 'px)' : 'none';

    const chip = document.getElementById('msFocusChip');
    if (chip) {
      chip.textContent = info.inFocus ? 'IN FOCUS' : (info.almost ? 'GETTING CLOSE' : 'BLURRY');
      chip.className = 'ms-chip ' + (info.inFocus ? 'is-focus' : 'is-blur');
    }
  }

  function renderViewReadouts() {
    const magEl = document.getElementById('msTotalMag');
    const fieldEl = document.getElementById('msFieldMm');
    if (magEl) magEl.textContent = (state.objective * 10) + '×';
    if (fieldEl) fieldEl.textContent = FIELD_MM[state.objective] + ' mm';
    const coarseVal = document.getElementById('msCoarseVal');
    const fineVal = document.getElementById('msFineVal');
    const diaVal = document.getElementById('msDiaphragmVal');
    if (coarseVal) coarseVal.textContent = String(state.coarse);
    if (fineVal) fineVal.textContent = qf(state.fine, 1);
    if (diaVal) diaVal.textContent = state.diaphragm + ' / 5';

    const lampBtn = document.getElementById('msLampBtn');
    if (lampBtn) {
      lampBtn.textContent = 'Illuminator: ' + (state.lamp ? 'ON' : 'OFF');
      lampBtn.classList.toggle('is-off', !state.lamp);
      lampBtn.setAttribute('aria-pressed', state.lamp ? 'true' : 'false');
    }

    const svg = document.getElementById('msScopeSvg');
    if (svg) svg.setAttribute('data-objective', String(state.objective));

    const objBtns = root.querySelectorAll('[data-ms="objective"]');
    for (let i = 0; i < objBtns.length; i++) {
      const on = Number(objBtns[i].getAttribute('data-objective')) === state.objective;
      objBtns[i].classList.toggle('is-on', on);
      objBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    const specBtns = root.querySelectorAll('[data-ms="specimen"]');
    for (let i = 0; i < specBtns.length; i++) {
      const on = specBtns[i].getAttribute('data-specimen') === state.specimen;
      specBtns[i].classList.toggle('is-on', on);
      specBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Parts explorer                                                     */
  /* ------------------------------------------------------------------ */

  function selectPart(id) {
    if (!PARTS[id]) return;
    state.part = id;
    state.visitedParts[id] = true;
    markUsed();

    const seen = Object.keys(state.visitedParts).length;
    const countEl = document.getElementById('msPartCount');
    const chipEl = document.getElementById('msPartsChip');
    if (countEl) countEl.textContent = seen + ' / ' + PART_ORDER.length;
    if (chipEl) chipEl.textContent = seen + ' / ' + PART_ORDER.length + ' explored';

    const info = document.getElementById('msPartInfo');
    if (info) {
      const p = PARTS[id];
      info.innerHTML = '';
      const b = document.createElement('b');
      b.textContent = p.name;
      const job = document.createElement('span');
      job.className = 'ms-job';
      job.textContent = p.job;
      const where = document.createElement('span');
      where.className = 'ms-where';
      where.textContent = 'Where: ' + p.where + ' Tip: ' + p.tip;
      info.appendChild(b);
      info.appendChild(job);
      info.appendChild(where);
    }

    const svgParts = root.querySelectorAll('.ms-part-list [data-part]');
    for (let i = 0; i < svgParts.length; i++) {
      const idAttr = svgParts[i].getAttribute('data-part');
      svgParts[i].classList.toggle('is-active', idAttr === id);
      svgParts[i].classList.toggle('is-seen', !!state.visitedParts[idAttr]);
    }
    const groups = root.querySelectorAll('#msScopeSvg .ms-part');
    for (let i = 0; i < groups.length; i++) {
      groups[i].classList.toggle('is-active', groups[i].getAttribute('data-part') === id);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Quiz engine (shared shape for both rounds)                         */
  /* ------------------------------------------------------------------ */

  function buildOptionsWithShuffle(q, options, answer) {
    const tagged = options.map(function (text, i) { return { text: text, correct: i === answer }; });
    return shuffle(tagged);
  }

  /* ---------- microscope quiz ---------- */

  function startQuiz() {
    const picked = shuffle(QUIZ_POOL).slice(0, 5).map(function (q) {
      return { q: q.q, options: buildOptionsWithShuffle(q, q.options, q.answer), why: q.why, line: q.line };
    });
    state.quiz = { questions: picked, index: 0, correct: 0, streak: 0, answered: false, chosen: -1, done: false };
    renderQuiz();
  }

  function renderQuiz() {
    const quiz = state.quiz;
    if (!quiz) return;
    const qEl = document.getElementById('msQuizQuestion');
    const optEl = document.getElementById('msQuizOptions');
    const fbEl = document.getElementById('msQuizFeedback');
    const scoreEl = document.getElementById('msQuizScore');
    const streakEl = document.getElementById('msQuizStreak');
    const bestEl = document.getElementById('msQuizBest');
    const progEl = document.getElementById('msQuizProgress');
    const nextBtn = document.getElementById('msQuizNext');
    if (!qEl || !optEl) return;

    if (scoreEl) scoreEl.textContent = quiz.correct + ' / 5';
    if (streakEl) streakEl.textContent = String(quiz.streak);
    if (bestEl) bestEl.textContent = typeof state.bests.quizBest === 'number' ? state.bests.quizBest + ' / 5' : '—';

    if (quiz.done) {
      const all = quiz.correct === 5;
      qEl.textContent = all ? 'Perfect round! 5 out of 5.' : 'Round complete: ' + quiz.correct + ' out of 5.';
      optEl.innerHTML = '';
      fbEl.className = 'ms-feedback ' + (quiz.correct >= 4 ? 'is-right' : '');
      fbEl.innerHTML = '';
      const b = document.createElement('b');
      b.textContent = quiz.correct >= 4 ? 'Strong work. ' : 'Keep going. ';
      fbEl.appendChild(b);
      fbEl.appendChild(document.createTextNode('Every answer comes with a reason so the facts stick. Press New round to play again.'));
      if (progEl) progEl.textContent = 'Round complete';
      if (nextBtn) nextBtn.textContent = 'New round';
      return;
    }

    const item = quiz.questions[quiz.index];
    if (progEl) progEl.textContent = 'Question ' + (quiz.index + 1) + ' of 5';
    if (nextBtn) {
      nextBtn.textContent = 'Next question';
      nextBtn.style.visibility = quiz.answered ? 'visible' : 'hidden';
    }
    qEl.textContent = item.q;
    optEl.innerHTML = '';
    item.options.forEach(function (opt, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ms-option';
      btn.setAttribute('data-ms', 'quiz-answer');
      btn.setAttribute('data-index', String(i));
      btn.textContent = opt.text;
      if (quiz.answered) {
        btn.disabled = true;
        if (opt.correct) btn.classList.add('is-correct');
        else if (i === quiz.chosen) btn.classList.add('is-wrong');
      }
      optEl.appendChild(btn);
    });
    if (!quiz.answered) {
      fbEl.className = 'ms-feedback';
      fbEl.textContent = 'Pick the best answer.';
    }
  }

  function answerQuiz(index) {
    const quiz = state.quiz;
    if (!quiz || quiz.done || quiz.answered) return;
    const item = quiz.questions[quiz.index];
    const chosen = item.options[index];
    if (!chosen) return;
    quiz.answered = true;
    quiz.chosen = index;
    if (chosen.correct) {
      quiz.correct += 1;
      quiz.streak += 1;
    } else {
      quiz.streak = 0;
    }
    if (Lab && Lab.recordAnswer) Lab.recordAnswer(item.line || 'micro-parts', chosen.correct);
    markUsed();
    if (quiz.index === quiz.questions.length - 1) {
      quiz.done = true;
      if (!state.bests || typeof state.bests.quizBest !== 'number' || quiz.correct > state.bests.quizBest) {
        writeBests({ quizBest: quiz.correct });
      }
    }
    const fbEl = document.getElementById('msQuizFeedback');
    if (fbEl) {
      fbEl.className = 'ms-feedback ' + (chosen.correct ? 'is-right' : 'is-wrong');
      fbEl.innerHTML = '';
      const b = document.createElement('b');
      b.textContent = chosen.correct ? 'Correct. ' : 'Not quite. ';
      fbEl.appendChild(b);
      fbEl.appendChild(document.createTextNode(item.why));
    }
    renderQuiz();
  }

  function nextQuiz() {
    const quiz = state.quiz;
    if (!quiz) return;
    if (quiz.done) {
      startQuiz();
      return;
    }
    if (!quiz.answered) return;
    quiz.index += 1;
    quiz.answered = false;
    quiz.chosen = -1;
    if (quiz.index >= quiz.questions.length) {
      quiz.done = true;
      if (!state.bests || typeof state.bests.quizBest !== 'number' || quiz.correct > state.bests.quizBest) {
        writeBests({ quizBest: quiz.correct });
      }
    }
    renderQuiz();
  }

  /* ---------- metric ladder ---------- */

  function fmtNumber(n) {
    if (!isFinite(n)) return '—';
    if (n === 0) return '0';
    const abs = Math.abs(n);
    if (abs >= 0.0001 && abs < 100000000) {
      let s = String(Number(n.toPrecision(6)));
      if (s.indexOf('e') !== -1) s = n.toFixed(8).replace(/0+$/, '').replace(/\.$/, '');
      return s;
    }
    return n.toExponential(2);
  }

  function makeConversionQuestion() {
    const base = BASES[Math.floor(Math.random() * BASES.length)];
    const fromIdx = Math.floor(Math.random() * PREFIXES.length);
    let toIdx = Math.floor(Math.random() * PREFIXES.length);
    if (toIdx === fromIdx) toIdx = (toIdx + 1 + Math.floor(Math.random() * 5)) % PREFIXES.length;
    const from = PREFIXES[fromIdx];
    const to = PREFIXES[toIdx];
    const startValues = [1, 2, 2.5, 3, 3.5, 4, 5, 6, 7.5, 8, 12, 15, 20, 25, 40, 45, 50, 75, 120, 150, 250, 350, 500, 750, 1200, 2500];
    const value = startValues[Math.floor(Math.random() * startValues.length)];
    const factor = Math.pow(10, from.exp - to.exp);
    const result = Number((value * factor).toPrecision(10));
    const fromLabel = from.sym + base.unit;
    const toLabel = to.sym + base.unit;
    const question = fmtNumber(value) + ' ' + fromLabel + ' = ? ' + toLabel;

    const candidates = [result, result * 10, result / 10, result * 100, result / 100, result * 1000, result / 1000];
    const seen = {};
    const numbers = [];
    for (let i = 0; i < candidates.length && numbers.length < 4; i++) {
      const c = Number(candidates[i].toPrecision(10));
      if (!(c > 0) || seen[fmtNumber(c)]) continue;
      seen[fmtNumber(c)] = true;
      numbers.push(c);
    }
    const opts = shuffle(numbers).map(function (n) {
      return { text: fmtNumber(n) + ' ' + toLabel, correct: Math.abs(n - result) < Math.abs(result) * 1e-9 };
    });

    const diff = from.exp - to.exp;
    const dir = diff > 0 ? 'right' : 'left';
    const places = Math.abs(diff);
    const stepPhrase = places === 1 ? 'one place' : places === 2 ? 'two places' : 'three places';
    const fromPhrase = from.name === 'base' ? 'The base unit is 10^0' : from.name + '- is 10^' + from.exp;
    const toPhrase = to.name === 'base' ? 'the base unit is 10^0' : to.name + '- is 10^' + to.exp;
    const why = fromPhrase + ' and ' + toPhrase + '. Moving from ' + fromLabel + ' to ' + toLabel + ' means multiplying by ' + fmtNumber(Math.pow(10, diff)) + ', so move the decimal ' + stepPhrase + ' to the ' + dir + '. ' + fmtNumber(value) + ' × ' + fmtNumber(Math.pow(10, diff)) + ' = ' + fmtNumber(result) + ' ' + toLabel + '.';
    return { q: question, options: opts, why: why };
  }

  function makeConceptQuestion() {
    const c = METRIC_CONCEPTS[Math.floor(Math.random() * METRIC_CONCEPTS.length)];
    return { q: c.q, options: buildOptionsWithShuffle(c, c.options, c.answer), why: c.why };
  }

  function startMetric() {
    const picked = [makeConversionQuestion(), makeConceptQuestion(), makeConversionQuestion(), makeConversionQuestion(), makeConceptQuestion()];
    state.metric = { questions: picked, index: 0, correct: 0, streak: 0, answered: false, chosen: -1, done: false };
    renderMetric();
  }

  function renderMetric() {
    const metric = state.metric;
    if (!metric) return;
    const qEl = document.getElementById('msMetricQuestion');
    const optEl = document.getElementById('msMetricOptions');
    const fbEl = document.getElementById('msMetricFeedback');
    const scoreEl = document.getElementById('msMetricScore');
    const streakEl = document.getElementById('msMetricStreak');
    const bestEl = document.getElementById('msMetricBest');
    const progEl = document.getElementById('msMetricProgress');
    const nextBtn = document.getElementById('msMetricNext');
    if (!qEl || !optEl) return;

    if (scoreEl) scoreEl.textContent = metric.correct + ' / 5';
    if (streakEl) streakEl.textContent = String(metric.streak);
    if (bestEl) bestEl.textContent = typeof state.bests.metricBest === 'number' ? state.bests.metricBest + ' / 5' : '—';

    if (metric.done) {
      qEl.textContent = metric.correct === 5 ? 'Perfect round! 5 out of 5.' : 'Round complete: ' + metric.correct + ' out of 5.';
      optEl.innerHTML = '';
      fbEl.className = 'ms-feedback ' + (metric.correct >= 4 ? 'is-right' : '');
      fbEl.innerHTML = '';
      const b = document.createElement('b');
      b.textContent = metric.correct >= 4 ? 'Strong work. ' : 'Keep going. ';
      fbEl.appendChild(b);
      fbEl.appendChild(document.createTextNode('Move the decimal one place for each step on the ladder. Press New round to play again.'));
      if (progEl) progEl.textContent = 'Round complete';
      if (nextBtn) nextBtn.textContent = 'New round';
      return;
    }

    const item = metric.questions[metric.index];
    if (progEl) progEl.textContent = 'Question ' + (metric.index + 1) + ' of 5';
    if (nextBtn) {
      nextBtn.textContent = 'Next question';
      nextBtn.style.visibility = metric.answered ? 'visible' : 'hidden';
    }
    qEl.textContent = item.q;
    optEl.innerHTML = '';
    item.options.forEach(function (opt, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ms-option';
      btn.setAttribute('data-ms', 'metric-answer');
      btn.setAttribute('data-index', String(i));
      btn.textContent = opt.text;
      if (metric.answered) {
        btn.disabled = true;
        if (opt.correct) btn.classList.add('is-correct');
        else if (i === metric.chosen) btn.classList.add('is-wrong');
      }
      optEl.appendChild(btn);
    });
    if (!metric.answered) {
      fbEl.className = 'ms-feedback';
      fbEl.textContent = 'Pick the best answer.';
    }
  }

  function answerMetric(index) {
    const metric = state.metric;
    if (!metric || metric.done || metric.answered) return;
    const item = metric.questions[metric.index];
    const chosen = item.options[index];
    if (!chosen) return;
    metric.answered = true;
    metric.chosen = index;
    if (chosen.correct) {
      metric.correct += 1;
      metric.streak += 1;
    } else {
      metric.streak = 0;
    }
    if (Lab && Lab.recordAnswer) Lab.recordAnswer('micro-metric', chosen.correct);
    markUsed();
    if (metric.index === metric.questions.length - 1) {
      metric.done = true;
      if (!state.bests || typeof state.bests.metricBest !== 'number' || metric.correct > state.bests.metricBest) {
        writeBests({ metricBest: metric.correct });
      }
    }
    const fbEl = document.getElementById('msMetricFeedback');
    if (fbEl) {
      fbEl.className = 'ms-feedback ' + (chosen.correct ? 'is-right' : 'is-wrong');
      fbEl.innerHTML = '';
      const b = document.createElement('b');
      b.textContent = chosen.correct ? 'Correct. ' : 'Not quite. ';
      fbEl.appendChild(b);
      fbEl.appendChild(document.createTextNode(item.why));
    }
    renderMetric();
  }

  function nextMetric() {
    const metric = state.metric;
    if (!metric) return;
    if (metric.done) {
      startMetric();
      return;
    }
    if (!metric.answered) return;
    metric.index += 1;
    metric.answered = false;
    metric.chosen = -1;
    if (metric.index >= metric.questions.length) {
      metric.done = true;
      if (!state.bests || typeof state.bests.metricBest !== 'number' || metric.correct > state.bests.metricBest) {
        writeBests({ metricBest: metric.correct });
      }
    }
    renderMetric();
  }

  function renderBests() {
    const qb = document.getElementById('msQuizBest');
    const mb = document.getElementById('msMetricBest');
    if (qb) qb.textContent = typeof state.bests.quizBest === 'number' ? state.bests.quizBest + ' / 5' : '—';
    if (mb) mb.textContent = typeof state.bests.metricBest === 'number' ? state.bests.metricBest + ' / 5' : '—';
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                             */
  /* ------------------------------------------------------------------ */

  function handleAction(target) {
    const action = target.getAttribute('data-ms');
    if (action === 'part') {
      selectPart(target.getAttribute('data-part'));
      return;
    }
    if (action === 'objective-part') {
      const obj = Number(target.getAttribute('data-objective'));
      if (OBJECTIVES.indexOf(obj) !== -1) state.objective = obj;
      renderViewReadouts();
      drawFov();
      selectPart('objectives');
      markUsed();
      return;
    }
    if (action === 'objective') {
      const obj = Number(target.getAttribute('data-objective'));
      if (OBJECTIVES.indexOf(obj) !== -1) {
        state.objective = obj;
        renderViewReadouts();
        drawFov();
        markUsed();
      }
      return;
    }
    if (action === 'specimen') {
      const spec = target.getAttribute('data-specimen');
      if (spec === 'e' || spec === 'paramecium') {
        state.specimen = spec;
        renderViewReadouts();
        drawFov();
        markUsed();
      }
      return;
    }
    if (action === 'lamp') {
      state.lamp = !state.lamp;
      renderViewReadouts();
      drawFov();
      markUsed();
      return;
    }
    if (action === 'quiz-answer') {
      answerQuiz(Number(target.getAttribute('data-index')));
      return;
    }
    if (action === 'quiz-next') {
      nextQuiz();
      return;
    }
    if (action === 'metric-answer') {
      answerMetric(Number(target.getAttribute('data-index')));
      return;
    }
    if (action === 'metric-next') {
      nextMetric();
    }
  }

  function bindEvents() {
    root.addEventListener('click', function (ev) {
      const target = ev.target && ev.target.closest ? ev.target.closest('[data-ms]') : null;
      if (!target || !root.contains(target)) return;
      handleAction(target);
    });

    root.addEventListener('keydown', function (ev) {
      const target = ev.target;
      if (!target || !target.getAttribute) return;
      if ((ev.key === 'Enter' || ev.key === ' ') && target.getAttribute('data-ms')) {
        const tag = target.tagName.toLowerCase();
        if (tag === 'button' || tag === 'input') return;
        if (target.closest('#msFovCanvas')) return;
        ev.preventDefault();
        handleAction(target);
      }
    });

    root.addEventListener('input', function (ev) {
      const target = ev.target;
      if (!target || !target.getAttribute) return;
      const action = target.getAttribute('data-ms');
      if (action === 'coarse') {
        state.coarse = Number(target.value);
        renderViewReadouts();
        drawFov();
      } else if (action === 'fine') {
        state.fine = Number(target.value);
        renderViewReadouts();
        drawFov();
      } else if (action === 'diaphragm') {
        state.diaphragm = Number(target.value);
        renderViewReadouts();
        drawFov();
        markUsed();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                               */
  /* ------------------------------------------------------------------ */

  function init() {
    injectStyles();
    state.bests = readBests();
    buildMarkup();
    bindEvents();
    renderViewReadouts();
    drawFov();
    startQuiz();
    startMetric();
    renderBests();
  }

  init();
})();
