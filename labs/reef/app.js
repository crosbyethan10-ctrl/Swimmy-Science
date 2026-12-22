/* Swimmy Science — Reef Lab app: dials, simulation loop, readouts, challenges, saves, learn */
(function () {
  'use strict';

  const P = window.ReefModel;
  const Lab = window.SwimmyScience;
  const Graph = window.ReefGraph;
  const Scene = window.ReefScene;

  if (!P || !Lab || !Graph || !Scene) {
    console.error('Swimmy Science: Reef Lab files did not load.');
    return;
  }

  const qf = Lab.qf;
  const SEASON_SECONDS = 9; // 8 weeks at 1x playback
  const REDUCED_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const ICON_PLAY = '<svg viewBox="0 0 12 12"><path d="M2.4 1.2 10.4 6l-8 4.8z" fill="currentColor"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 12 12"><rect x="2" y="1.5" width="3" height="9" rx="0.8" fill="currentColor"/><rect x="7" y="1.5" width="3" height="9" rx="0.8" fill="currentColor"/></svg>';

  const DEFAULTS = { temp: 27, co2: 420, sun: 100, flow: 70, food: 100, runoff: 20 };
  const DIAL_KEYS = ['temp', 'co2', 'sun', 'flow', 'food', 'runoff'];
  const DIAL_DEFS = {
    temp: { min: 26.5, max: 32, step: 0.5 },
    co2: { min: 280, max: 1200, step: 10 },
    sun: { min: 60, max: 140, step: 5 },
    flow: { min: 0, max: 100, step: 5 },
    food: { min: 0, max: 150, step: 5 },
    runoff: { min: 0, max: 100, step: 5 }
  };

  const PRESETS = [
    {
      id: 'healthy', name: 'Healthy summer',
      rig: { temp: 27, co2: 420, sun: 100, flow: 70, food: 100, runoff: 20 },
      note: 'normal summer at 27 °C with today\'s carbon dioxide. No heat stress, but calcification is already below pre-industrial.'
    },
    {
      id: 'heatwave', name: 'Marine heatwave',
      rig: { temp: 29, co2: 420, sun: 100, flow: 70, food: 100, runoff: 20 },
      note: 'sea 2 °C above normal all summer. The ideal rule says the reef dies by week 8. With flow cooling, it bleaches but hangs on.'
    },
    {
      id: 'preindustrial', name: 'Pre-industrial ocean',
      rig: { temp: 27, co2: 280, sun: 100, flow: 70, food: 100, runoff: 20 },
      note: 'pre-industrial ocean at 280 ppm CO₂. Healthy coral at full calcification.'
    },
    {
      id: 'highco2', name: 'High-CO₂ future',
      rig: { temp: 27, co2: 900, sun: 100, flow: 70, food: 100, runoff: 20 },
      note: 'CO₂ at 900 ppm with normal temperature. The reef stays colourful, but shells and calcification suffer.'
    },
    {
      id: 'hotbright', name: 'Hot and bright',
      rig: { temp: 29, co2: 420, sun: 130, flow: 30, food: 100, runoff: 20 },
      note: 'hot, bright, slow water. Light stress and weak cooling push the reef past saving.'
    },
    {
      id: 'textbook', name: 'Textbook check',
      rig: { temp: 29.5, co2: 420, sun: 100, flow: 0, food: 100, runoff: 0 },
      note: 'extra factors are off: still water, normal light, no runoff. The measured low should match the ideal formula.'
    }
  ];
  const PRESET_BY_ID = {};
  PRESETS.forEach(function (p) { PRESET_BY_ID[p.id] = p; });

  const CHALLENGES = [
    {
      id: 'colourful', name: 'Keep it colourful',
      goal: 'Finish with zooxanthellae at 70% or more.',
      rig: { temp: 29, co2: 420, sun: 120, flow: 20, food: 100, runoff: 20 },
      evaluate: function (sim) {
        const passed = sim.minZ >= 70;
        return { passed: passed, text: 'Lowest zooxanthellae ' + qf(sim.minZ, 0) + '% — ' + (passed ? 'stayed at 70% or more.' : 'need 70% or more.') };
      }
    },
    {
      id: 'tight', name: 'Tight margin',
      goal: 'End the season with zooxanthellae between 50% and 65%.',
      rig: { temp: 28.5, co2: 420, sun: 100, flow: 40, food: 100, runoff: 0 },
      evaluate: function (sim) {
        const passed = sim.endZ >= 50 && sim.endZ <= 65;
        return { passed: passed, text: 'Season-end zooxanthellae ' + qf(sim.endZ, 1) + '% — need 50% to 65%.' };
      }
    },
    {
      id: 'future', name: 'Future ocean',
      goal: 'Keep end calcification at 80% or more while the reef stays alive.',
      rig: { temp: 27, co2: 900, sun: 100, flow: 70, food: 100, runoff: 20 },
      evaluate: function (sim) {
        const passed = sim.status !== 'dead' && sim.endCalc >= 80;
        return { passed: passed, text: 'End calcification ' + qf(sim.endCalc, 0) + '% — need 80% or more.' };
      }
    },
    {
      id: 'save', name: 'Save the reef',
      goal: 'Finish alive with zooxanthellae at 50% or more and calcification at 40% or more.',
      rig: { temp: 29.2, co2: 800, sun: 120, flow: 20, food: 100, runoff: 60 },
      evaluate: function (sim) {
        const alive = sim.status !== 'dead';
        const passed = alive && sim.endZ >= 50 && sim.endCalc >= 40;
        return {
          passed: passed,
          text: 'End zoox ' + qf(sim.endZ, 0) + '% · calc ' + qf(sim.endCalc, 0) + '% — need alive, zoox 50%+, calc 40%+.'
        };
      }
    }
  ];
  const CHALLENGE_BY_ID = {};
  CHALLENGES.forEach(function (c) { CHALLENGE_BY_ID[c.id] = c; });

  const IDS = [
    'tempRange', 'tempNumber', 'sstaHint', 'co2Range', 'co2Number', 'phHint',
    'sunRange', 'sunNumber', 'lightHint', 'flowRange', 'flowNumber', 'flowHint',
    'advancedBox', 'advancedSummary', 'foodRange', 'foodNumber', 'runoffRange', 'runoffNumber',
    'setupNoteMain', 'setupNoteSub', 'runBtn', 'runBtnLabel', 'resetDialsBtn', 'resetBtn',
    'shareBtn', 'shareStatus', 'reefCanvas', 'statusChip', 'weekReadout', 'reefBanner',
    'bannerWord', 'bannerSub', 'hudHint', 'pauseBtn', 'pauseIcon', 'barPauseBtn', 'barPauseIcon',
    'coralChip', 'coralChipText', 'zooxValue', 'coverValue', 'shellValue', 'sstaValue',
    'dhwValue', 'phValue', 'calcValue', 'resultTime', 'lowTag', 'lowValue', 'lowSub',
    'statusStrip', 'statusIcon', 'statusTitle', 'statusSub', 'statusBadge',
    'factThreshold', 'factIdeal', 'factDhw', 'factPh', 'factCalc', 'factCover',
    'resultsFoot', 'saveBtn', 'saveNote', 'challengeGrid', 'clearChallengeBestsBtn',
    'importJumpsBtn', 'downloadJumpsBtn', 'clearSavedJumpsBtn', 'importJumpsInput',
    'savedMeta', 'savedStatus', 'savedList', 'runAllPresetsBtn', 'dropRigBtn', 'dropRigLabel',
    'presetNote', 'allPresetsResults', 'allPresetsBody', 'runCompare', 'runCompareHint',
    'cmpLowNow', 'cmpLowPrev', 'cmpEndNow', 'cmpEndPrev', 'cmpDhwNow', 'cmpDhwPrev',
    'cmpCalcNow', 'cmpCalcPrev', 'timelineStatus', 'timelineCanvas', 'timelineReadoutHint',
    'timelineReadoutClear', 'timelineReadoutTime', 'timelineReadoutZ', 'timelineReadoutCalc',
    'timelineReadoutDhw', 'timelineReadoutSsta', 'eventRelease', 'eventThreshold', 'eventLow',
    'eventEnd', 'keyTableBody', 'previousKey', 'eqResult', 'mathSsta', 'mathDhw', 'mathLow',
    'mathCalc', 'formulaCompare', 'acidCo2', 'acidPh', 'acidCalc', 'acidShell', 'acidShell2',
    'coralSsta', 'coralZ', 'atmoCanvas', 'atmoOzoneBtn', 'atmoGhRange', 'atmoUvValue',
    'atmoHeatValue', 'atmoNote'
  ];
  const el = {};
  IDS.forEach(function (id) { el[id] = document.getElementById(id); });

  const DEFAULT_PRESET_NOTE = 'Pick a preset, then press Run this rig. Change a dial or switch preset to keep this run for comparison.';
  const SPEED_DEFAULT = 1;

  let scene = null;
  let graph = null;

  let dials = copy(DEFAULTS);
  let speed = SPEED_DEFAULT;
  let state = 'ready'; // ready | running | paused | done
  let playing = false;
  let sim = null;
  let prevSim = null;
  let lastCompleted = null;
  let playDay = 0;
  let anchorDay = 0;
  let startedAt = 0;
  let activePreset = null;
  let liveMinZ = 100;
  let activeChallenge = null;
  let challengeAttempt = null;
  let bannerTimer = null;

  let savedRuns = [];
  let bests = {};

  let atmoOzone = true;
  let atmoGh = 35;

  function copy(obj) {
    const out = {};
    Object.keys(obj).forEach(function (k) { out[k] = obj[k]; });
    return out;
  }

  function signed(value, digits) {
    const d = digits == null ? 1 : digits;
    if (Math.abs(value) < Math.pow(10, -(d + 1))) return qf(0, d);
    return (value > 0 ? '+' : '−') + qf(Math.abs(value), d);
  }

  function formatDialValue(key, value) {
    return key === 'temp' ? qf(value, 1) : String(Math.round(value));
  }

  function rigText(r) {
    return qf(r.temp, 1) + ' °C · ' + qf(r.co2, 0) + ' ppm · sun ' + qf(r.sun, 0) + '% · flow ' + qf(r.flow, 0) + '%';
  }

  /* ------------------------------------------------------------------ */
  /* Dials                                                              */
  /* ------------------------------------------------------------------ */

  function clampDial(key, raw) {
    const d = DIAL_DEFS[key];
    const n = Number(raw);
    if (!isFinite(n)) return dials[key];
    let v = n;
    if (d.step) v = Math.round((v - d.min) / d.step) * d.step + d.min;
    v = Math.min(d.max, Math.max(d.min, v));
    return Number(v.toFixed(d.step < 1 ? 1 : 0));
  }

  function syncDialInputs() {
    DIAL_KEYS.forEach(function (key) {
      const val = formatDialValue(key, dials[key]);
      if (el[key + 'Range']) el[key + 'Range'].value = String(dials[key]);
      if (el[key + 'Number']) el[key + 'Number'].value = val;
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
    updatePresetButtons();
    resetToReady();
    el.presetNote.textContent = DEFAULT_PRESET_NOTE;
  }

  function bindDial(key) {
    const range = el[key + 'Range'];
    const num = el[key + 'Number'];
    if (range) {
      range.addEventListener('input', function () { applyDial(key, range.value); });
    }
    if (num) {
      function commitNumber() {
        const next = clampDial(key, num.value);
        num.value = formatDialValue(key, next);
        if (next !== dials[key]) applyDial(key, next);
      }
      num.addEventListener('change', commitNumber);
      num.addEventListener('blur', commitNumber);
      num.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          commitNumber();
        }
      });
    }
  }

  function resetDials() {
    dials = copy(DEFAULTS);
    activePreset = null;
    activeChallenge = null;
    syncDialInputs();
    updatePresetButtons();
    resetToReady();
    el.presetNote.textContent = 'Dials reset to the healthy summer start.';
  }

  /* ------------------------------------------------------------------ */
  /* Live prediction + learn text                                       */
  /* ------------------------------------------------------------------ */

  function idealStripCopy(ideal) {
    const st = ideal.status;
    if (st === 'thriving') {
      return {
        icon: '✓',
        title: 'Ideal: reef stays colourful',
        sub: ideal.ssta <= 1
          ? 'No heat stress above the bleaching threshold.'
          : 'Ideal heat stress ' + qf(ideal.dhwEnd, 1) + ' DHW — under the bleaching point.'
      };
    }
    if (st === 'stressed') {
      return {
        icon: '~',
        title: 'Ideal: reef loses some algae',
        sub: 'Ideal heat stress ' + qf(ideal.dhwEnd, 1) + ' DHW · lowest zooxanthellae ' + qf(ideal.minZ, 0) + '%.'
      };
    }
    if (st === 'bleached') {
      return {
        icon: '!',
        title: 'Ideal: coral bleaches in week ' + qf(ideal.bleachWeek, 1),
        sub: 'Heat stress reaches ' + qf(ideal.dhwEnd, 1) + ' DHW by week 8.'
      };
    }
    return {
      icon: '✕',
      title: 'Ideal: reef dies in week ' + qf(ideal.deathWeek, 1),
      sub: 'Heat stress reaches ' + qf(ideal.dhwEnd, 1) + ' DHW. Coral loses all its zooxanthellae.'
    };
  }

  function updateDialHints(ideal) {
    const ssta = ideal.ssta;
    el.sstaHint.textContent = ssta <= 0 ? qf(0, 1) + ' °C' : signed(ssta, 1) + ' °C';
    el.phHint.textContent = ideal.ph.toFixed(2);
    el.lightHint.textContent = qf(P.lightFactor(dials.sun), 2) + '×';
    el.flowHint.textContent = qf(P.FLOW_RELIEF_MAX * dials.flow / 100, 2) + ' °C';
    el.advancedSummary.textContent = 'Food ' + qf(dials.food, 0) + '% · Runoff ' + qf(dials.runoff, 0) + '%';
    el.setupNoteMain.textContent = '8-week summer at ' + qf(dials.temp, 1) + ' °C (SSTA ' + signed(ssta, 1) + ' °C).';

    let sub = 'Bleaching threshold: 28.0 °C (normal + 1.0 °C). ';
    if (ideal.bleachWeek != null) {
      sub += 'Ideal first bleaching: week ' + qf(ideal.bleachWeek, 1);
      sub += ideal.deathWeek != null ? '; ideal death: week ' + qf(ideal.deathWeek, 1) + '.' : '.';
    } else if (ssta > 1) {
      sub += 'Ideal bleaching falls after week 8.';
    } else {
      sub += 'Ideal rule: no bleaching this summer.';
    }
    if (dials.flow > 0) sub += ' Flow cooling removes ' + qf(P.FLOW_RELIEF_MAX * dials.flow / 100, 2) + ' °C before stress starts.';
    else sub += ' Still water: no flow cooling.';
    el.setupNoteSub.textContent = sub;
  }

  function updateLearn(ideal, sample) {
    const ssta = ideal.ssta;
    const excess = Math.max(0, ssta - 1);

    if (ideal.bleachWeek != null) el.eqResult.textContent = 'first bleach: week ' + qf(ideal.bleachWeek, 1);
    else if (excess > 0) el.eqResult.textContent = 'first bleach: after week 8';
    else el.eqResult.textContent = 'none this summer';

    el.mathSsta.textContent = 'SSTA = ' + qf(dials.temp, 1) + ' − 27.0 = ' + signed(ssta, 1) + ' °C';
    el.mathDhw.textContent = 'DHW = 8 × max(0, ' + qf(ssta, 1) + ' − 1.0) = ' + qf(ideal.dhwEnd, 1);
    let lowLine = 'Lowest zoox = 100 − 12.5 × ' + qf(ideal.dhwEnd, 1) + ' = ' + qf(ideal.minZ, 0) + '%';
    if (ideal.bleachWeek != null) lowLine += ' · first bleach week = 4 ÷ ' + qf(excess, 1) + ' = ' + qf(ideal.bleachWeek, 1);
    else lowLine += ' · no bleaching in 8 weeks';
    el.mathLow.textContent = lowLine;
    el.mathCalc.textContent = 'pH = ' + ideal.ph.toFixed(2) + ' → calcification = ' + qf(ideal.calc, 0) + '% of pre-industrial · shell ' + qf(ideal.shell, 0) + '%';

    if (state === 'done' && sim) {
      const gap = sim.minZ - ideal.minZ;
      let gapText;
      if (gap > 0.4) gapText = 'measured is ' + qf(gap, 0) + ' points above ideal';
      else if (gap < -0.4) gapText = 'measured is ' + qf(-gap, 0) + ' points below ideal';
      else gapText = 'they match';
      el.formulaCompare.textContent = 'Ideal low: ' + qf(ideal.minZ, 0) + '%. Measured low: ' + qf(sim.minZ, 0) + '% — ' + gapText + '.';
    } else {
      el.formulaCompare.textContent = 'Ideal estimate: ' + qf(ideal.minZ, 0) + '% zooxanthellae. Run the summer to compare it with the measured low.';
    }

    el.acidCo2.textContent = qf(dials.co2, 0);
    el.acidPh.textContent = ideal.ph.toFixed(2);
    el.acidCalc.textContent = qf(ideal.calc, 0);
    el.acidShell.textContent = qf(ideal.shell, 0);
    el.acidShell2.textContent = qf(ideal.shell, 0);
    el.coralSsta.textContent = 'SSTA ' + signed(ssta, 1) + ' °C';
    el.coralZ.textContent = sample ? qf(sample.z, 0) + '% zooxanthellae' : '100% zooxanthellae';
  }

  /* ------------------------------------------------------------------ */
  /* Ready state                                                        */
  /* ------------------------------------------------------------------ */

  function updateReadyUI() {
    const ideal = P.computeIdeal(dials);
    const strip = idealStripCopy(ideal);

    updateDialHints(ideal);
    updateLearn(ideal, null);

    // telemetry preview
    el.zooxValue.textContent = '100';
    el.coverValue.textContent = '100%';
    el.shellValue.textContent = qf(ideal.shell, 0) + '%';
    el.sstaValue.textContent = ideal.ssta <= 0 ? qf(0, 1) : signed(ideal.ssta, 1);
    el.dhwValue.textContent = '0.00';
    el.phValue.textContent = ideal.ph.toFixed(2);
    el.calcValue.textContent = qf(ideal.calc, 0);
    el.coralChip.setAttribute('data-mode', 'thriving');
    el.coralChipText.textContent = 'COLOURFUL';

    // results preview (ideal)
    el.resultTime.textContent = 'Not run yet';
    el.lowTag.textContent = 'PREDICTED';
    el.lowTag.className = 'tag tag--predicted';
    el.lowValue.textContent = qf(ideal.minZ, 1);
    el.lowSub.textContent = 'ideal estimate · SSTA ' + signed(ideal.ssta, 1) + ' °C · no extra factors';
    el.statusStrip.className = 'status-strip status-strip--' + ideal.status;
    el.statusIcon.textContent = strip.icon;
    el.statusTitle.textContent = strip.title;
    el.statusSub.textContent = strip.sub;
    el.statusBadge.textContent = 'IDEAL';
    el.factThreshold.textContent = '28.0 °C';
    el.factIdeal.textContent = qf(ideal.minZ, 1) + '%';
    el.factDhw.textContent = '—';
    el.factPh.textContent = ideal.ph.toFixed(2);
    el.factCalc.textContent = qf(ideal.calc, 0) + '%';
    el.factCover.textContent = '—';
    el.resultsFoot.textContent = 'Change a dial to update the prediction.';
    el.saveBtn.disabled = true;
    el.saveNote.textContent = 'Finish a run to save the result.';
    el.saveNote.className = 'result-save-note';

    // stage HUD
    el.weekReadout.textContent = '0.0';
    el.runBtnLabel.textContent = 'Run the summer';
    el.dropRigLabel.textContent = 'Run this rig';
  }

  function resetTimelineReady() {
    el.timelineStatus.textContent = 'READY';
    el.timelineStatus.setAttribute('data-mode', 'ready');
    el.eventRelease.textContent = '0.00 wk';
    el.eventThreshold.textContent = '—';
    el.eventLow.textContent = '—';
    el.eventEnd.textContent = '8.00 wk';
    ['threshold', 'low'].forEach(function (name) {
      const node = document.querySelector('.event-key[data-event="' + name + '"]');
      if (node) node.classList.remove('is-reached');
    });
    ['release', 'end'].forEach(function (name) {
      const node = document.querySelector('.event-key[data-event="' + name + '"]');
      if (node) node.classList.add('is-reached');
    });
    el.previousKey.hidden = true;
    el.keyTableBody.innerHTML = '<tr><td colspan="5">Run the summer to fill the reef numbers at key moments.</td></tr>';
  }

  function clearBanner() {
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = null;
    el.reefBanner.hidden = true;
  }

  function resetToReady() {
    state = 'ready';
    playing = false;
    sim = null;
    playDay = 0;
    anchorDay = 0;
    challengeAttempt = null;
    clearBanner();
    updateReadyUI();
    updateHudState();
    updateControlIcons();
    renderChallenges();
    graph.setData(null, prevSim);
    graph.setPlayDay(0);
    graph.draw();
    resetTimelineReady();
    el.runCompare.hidden = true;
  }

  /* ------------------------------------------------------------------ */
  /* Run: start, advance, finish                                        */
  /* ------------------------------------------------------------------ */

  function startRun() {
    prevSim = lastCompleted;
    sim = P.simulate(copy(dials));
    state = 'running';
    playing = true;
    playDay = 0;
    anchorDay = 0;
    startedAt = performance.now();
    challengeAttempt = null;

    clearBanner();
    el.saveBtn.disabled = true;
    el.saveNote.textContent = 'Finish the summer to save the result.';
    el.saveNote.className = 'result-save-note';
    el.runBtnLabel.textContent = 'Restart summer';
    el.dropRigLabel.textContent = 'Restart rig';
    el.resultTime.textContent = 'Running…';
    el.runCompare.hidden = true;

    graph.setData(sim, prevSim);
    graph.setPlayDay(0);
    el.previousKey.hidden = !prevSim;

    updateControlIcons();
    updateHudState();
    setTimelineStatus('RUNNING', 'running');
    renderChallenges();
    updateLiveSample(sim.samples[0]);
    el.lowTag.textContent = 'MEASURED';
    el.lowTag.className = 'tag tag--measured';
    liveMinZ = 100;
    el.lowValue.textContent = '100.0';
    el.lowSub.textContent = 'running… ideal was ' + qf(sim.ideal.minZ, 1) + '%';

    if (activeChallenge) {
      el.presetNote.textContent = activeChallenge.name + ': run the whole summer to score this challenge.';
    } else {
      el.presetNote.textContent = 'Running the summer…';
    }
  }

  function advance(now) {
    if (state !== 'running' || !playing || !sim) return;
    const elapsed = ((now - startedAt) / 1000) * speed;
    playDay = anchorDay + (elapsed / SEASON_SECONDS) * P.DAYS;
    if (playDay >= P.DAYS) {
      playDay = P.DAYS;
      finishRun();
      return;
    }
    const sample = P.sampleAt(sim, playDay);
    updateLiveSample(sample);
    el.weekReadout.textContent = qf(playDay / 7, 1);
    el.hudHint.textContent = 'Week ' + qf(playDay / 7, 1) + ' · zooxanthellae ' + qf(sample.z, 0) + '%';
    graph.setPlayDay(playDay);
  }

  function finishRun() {
    playing = false;
    state = 'done';
    playDay = P.DAYS;
    const last = sim.samples[P.DAYS];
    updateLiveSample(last);
    updateControlIcons();
    updateHudState();
    updateResultsDone();
    updateLearn(P.computeIdeal(dials), last);
    setTimelineStatus('FINISHED', 'done');
    updateKeyMoments();
    updateCompareTable();

    if (activeChallenge) {
      const res = activeChallenge.evaluate(sim);
      challengeAttempt = { challengeId: activeChallenge.id, title: activeChallenge.name, passed: res.passed, text: res.text };
      recordBest(activeChallenge.id, res.passed, res.text);
      if (res.passed && Lab && Lab.recordAnswer) {
        const lineMap = { colourful: ['reef-coral'], tight: ['reef-coral'], future: ['reef-acid'], save: ['reef-coral', 'reef-acid'] };
        (lineMap[activeChallenge.id] || []).forEach(function (id) { Lab.recordAnswer(id, true); });
      }
      renderChallenges();
      el.presetNote.textContent = activeChallenge.name + ': ' + (res.passed ? 'PASS' : 'MISS') + ' — ' + res.text;
    } else {
      el.presetNote.textContent = 'Summer finished. Change a dial or switch preset to keep this run for comparison.';
    }

    lastCompleted = sim;

    el.saveBtn.disabled = false;
    el.saveNote.textContent = 'Result ready. Choose Save this run to keep a copy.';
    el.saveNote.className = 'result-save-note';
    el.runBtnLabel.textContent = 'Run again';
    el.dropRigLabel.textContent = 'Run this rig';

    Lab.markVisited('reef', challengeAttempt && challengeAttempt.passed ? { challenge: true } : undefined);

    if (sim.status === 'bleached' || sim.status === 'dead') showBanner(sim);
  }

  function showBanner(run) {
    if (bannerTimer) clearTimeout(bannerTimer);
    el.reefBanner.hidden = false;
    el.reefBanner.setAttribute('data-status', run.status);
    if (run.status === 'dead') {
      el.bannerWord.textContent = 'DEAD!';
      el.bannerSub.textContent = 'The coral lost all its zooxanthellae in week ' + qf(run.deathDay / 7, 1) + '.';
    } else {
      el.bannerWord.textContent = 'BLEACHED!';
      el.bannerSub.textContent = 'Coral lost half its zooxanthellae by week ' + qf(run.bleachDay / 7, 1) + ', but it is still alive.';
    }
    bannerTimer = setTimeout(function () {
      el.reefBanner.hidden = true;
      bannerTimer = null;
    }, 3400);
  }

  function updateResultsDone() {
    const ideal = P.computeIdeal(dials);
    const st = sim.status;
    let title;
    let sub;
    if (st === 'thriving') {
      title = 'Reef stayed colourful all summer';
      sub = 'Zooxanthellae never fell below 70%. Peak heat stress ' + qf(sim.peakDhw, 1) + ' DHW.';
    } else if (st === 'stressed') {
      title = 'Reef held on, but lost algae';
      sub = 'Lowest zooxanthellae ' + qf(sim.minZ, 0) + '% in week ' + qf(sim.minZDay / 7, 1) + '. Peak heat stress ' + qf(sim.peakDhw, 1) + ' DHW.';
    } else if (st === 'bleached') {
      title = 'Coral bleached in week ' + qf(sim.bleachDay / 7, 1);
      sub = 'Lowest zooxanthellae ' + qf(sim.minZ, 0) + '%. It is still alive. Peak heat stress ' + qf(sim.peakDhw, 1) + ' DHW.';
    } else {
      title = 'Reef died in week ' + qf(sim.deathDay / 7, 1);
      sub = 'It lost all its zooxanthellae. Peak heat stress ' + qf(sim.peakDhw, 1) + ' DHW.';
    }

    el.resultTime.textContent = 'Low in week ' + qf(sim.minZDay / 7, 2);
    el.lowTag.textContent = 'MEASURED';
    el.lowTag.className = 'tag tag--measured';
    el.lowValue.textContent = qf(sim.minZ, 1);
    el.lowSub.textContent = 'lowest in week ' + qf(sim.minZDay / 7, 1) + ' · ideal was ' + qf(ideal.minZ, 1) + '%';
    el.statusStrip.className = 'status-strip status-strip--' + st;
    el.statusIcon.textContent = st === 'thriving' ? '✓' : st === 'stressed' ? '~' : st === 'bleached' ? '!' : '✕';
    el.statusTitle.textContent = title;
    el.statusSub.textContent = sub;
    el.statusBadge.textContent = 'MEASURED';

    el.factThreshold.textContent = '28.0 °C';
    el.factIdeal.textContent = qf(ideal.minZ, 1) + '%';
    el.factDhw.textContent = qf(sim.peakDhw, 2) + ' DHW';
    el.factPh.textContent = sim.ph.toFixed(2);
    el.factCalc.textContent = qf(sim.endCalc, 0) + '%';
    el.factCover.textContent = qf(sim.endCover, 0) + '%';

    const gap = sim.minZ - ideal.minZ;
    if (gap > 0.4) {
      el.resultsFoot.textContent = 'Flow cooling and gentle light kept the lowest zooxanthellae ' + qf(gap, 0) + ' points above the ideal rule.';
    } else if (gap < -0.4) {
      el.resultsFoot.textContent = 'Extra heat loss from bright sunlight pushed the lowest zooxanthellae ' + qf(-gap, 0) + ' points below the ideal rule.';
    } else {
      el.resultsFoot.textContent = 'Measured low matches the ideal rule: extra factors are off or neutral on this rig.';
    }
  }

  function updateLiveSample(sample) {
    if (sim && state !== 'ready') {
      if (sample.z < liveMinZ) liveMinZ = sample.z;
      el.lowValue.textContent = qf(liveMinZ, 1);
      el.lowSub.textContent = 'running… ideal was ' + qf(sim.ideal.minZ, 1) + '%';
    }
    el.zooxValue.textContent = qf(sample.z, 0);
    el.coverValue.textContent = qf(sample.cover, 0) + '%';
    el.shellValue.textContent = qf(sample.shell, 0) + '%';
    el.sstaValue.textContent = sample.ssta <= 0 ? qf(0, 1) : signed(sample.ssta, 1);
    el.dhwValue.textContent = qf(sample.dhw, 2);
    el.phValue.textContent = sample.ph.toFixed(2);
    el.calcValue.textContent = qf(sample.calc, 0);
    el.coralZ.textContent = qf(sample.z, 0) + '% zooxanthellae';

    let mode = 'thriving';
    let text = 'COLOURFUL';
    if (sample.dead) { mode = 'dead'; text = 'DEAD'; }
    else if (sample.z <= P.BLEACH_Z) { mode = 'bleached'; text = 'BLEACHED'; }
    else if (sample.z < P.STRESS_Z) { mode = 'stressed'; text = 'PALE'; }
    el.coralChip.setAttribute('data-mode', mode);
    el.coralChipText.textContent = text;
    el.weekReadout.textContent = qf(sample.day / 7, 1);
  }

  /* ------------------------------------------------------------------ */
  /* Playback controls + HUD                                            */
  /* ------------------------------------------------------------------ */

  function updateControlIcons() {
    const running = state === 'running';
    const icon = running ? ICON_PAUSE : ICON_PLAY;
    if (el.pauseIcon) el.pauseIcon.innerHTML = icon;
    if (el.barPauseIcon) el.barPauseIcon.innerHTML = icon;
    const label = running ? 'Pause the season' : state === 'paused' ? 'Continue the season' : state === 'done' ? 'Replay the summer' : 'Start the season';
    if (el.pauseBtn) el.pauseBtn.setAttribute('aria-label', label);
    if (el.barPauseBtn) el.barPauseBtn.setAttribute('aria-label', label);
  }

  function updateSpeedUI() {
    const buttons = document.querySelectorAll('.speed-btn');
    for (let i = 0; i < buttons.length; i++) {
      const on = Number(buttons[i].getAttribute('data-speed')) === speed;
      buttons[i].classList.toggle('is-active', on);
      buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function updateHudState() {
    const chip = el.statusChip;
    if (state === 'ready') {
      chip.setAttribute('data-mode', 'ready');
      chip.textContent = 'READY';
      el.hudHint.textContent = 'Press Run the summer to start';
    } else if (state === 'running') {
      chip.setAttribute('data-mode', 'running');
      chip.textContent = 'RUNNING';
    } else if (state === 'paused') {
      chip.setAttribute('data-mode', 'paused');
      chip.textContent = 'PAUSED';
      el.hudHint.textContent = 'Paused · press play to continue';
    } else if (state === 'done') {
      chip.setAttribute('data-mode', 'done');
      chip.textContent = 'FINISHED';
      if (sim) {
        const label = P.STATUS_LABEL[sim.status] || 'DONE';
        el.hudHint.textContent = 'Summer finished · ' + label.toLowerCase();
      }
    }
  }

  function setTimelineStatus(text, mode) {
    el.timelineStatus.textContent = text;
    el.timelineStatus.setAttribute('data-mode', mode);
  }

  function togglePlay() {
    if (state === 'ready' || state === 'done') {
      startRun();
      return;
    }
    if (state === 'running') {
      anchorDay = playDay;
      playing = false;
      state = 'paused';
      setTimelineStatus('PAUSED', 'paused');
    } else if (state === 'paused') {
      startedAt = performance.now();
      anchorDay = playDay;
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
    el.presetNote.textContent = DEFAULT_PRESET_NOTE;
  }

  /* ------------------------------------------------------------------ */
  /* Timeline details                                                   */
  /* ------------------------------------------------------------------ */

  function onGraphCursor(day) {
    if (day == null || !sim) {
      el.timelineReadoutTime.textContent = '—';
      el.timelineReadoutZ.textContent = '—';
      el.timelineReadoutCalc.textContent = '—';
      el.timelineReadoutDhw.textContent = '—';
      el.timelineReadoutSsta.textContent = '—';
      el.timelineReadoutClear.hidden = true;
      return;
    }
    const s = P.sampleAt(sim, day);
    el.timelineReadoutTime.textContent = qf(day / 7, 2) + ' wk';
    el.timelineReadoutZ.textContent = qf(s.z, 1) + '%';
    el.timelineReadoutCalc.textContent = qf(s.calc, 1) + '%';
    el.timelineReadoutDhw.textContent = qf(s.dhw, 2);
    el.timelineReadoutSsta.textContent = signed(s.ssta, 1) + ' °C';
    el.timelineReadoutClear.hidden = false;
  }

  function updateKeyMoments() {
    if (!sim) return;
    const rows = [];
    function push(label, day, highlight) {
      const idx = Math.max(0, Math.min(P.DAYS, Math.ceil(day)));
      rows.push({ label: label, week: day / 7, s: sim.samples[idx], highlight: !!highlight });
    }
    push('Season start', 0, false);
    if (sim.bleachDay != null && sim.bleachDay > 0 && sim.deathDay == null) push('Bleaching starts', sim.bleachDay, false);
    if (sim.deathDay != null) push('Reef dies', sim.deathDay, true);
    if (sim.minZDay > 0 && sim.minZDay < P.DAYS && (sim.deathDay == null || Math.abs(sim.minZDay - sim.deathDay) > 1e-6)) {
      push('Lowest zooxanthellae', sim.minZDay, true);
    }
    push('Season end', P.DAYS, sim.minZDay >= P.DAYS);

    el.keyTableBody.innerHTML = '';
    rows.forEach(function (row) {
      const tr = document.createElement('tr');
      if (row.highlight) tr.className = 'is-highlight';
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = row.label + ' · wk ' + qf(row.week, 2);
      tr.appendChild(th);
      [qf(row.s.z, 1) + '%', qf(row.s.calc, 1) + '%', qf(row.s.dhw, 2), row.s.ph.toFixed(2)].forEach(function (txt) {
        const td = document.createElement('td');
        td.textContent = txt;
        tr.appendChild(td);
      });
      el.keyTableBody.appendChild(tr);
    });

    el.eventRelease.textContent = '0.00 wk';
    el.eventThreshold.textContent = sim.bleachDay != null ? 'wk ' + qf(sim.bleachDay / 7, 2) : '—';
    el.eventLow.textContent = 'wk ' + qf(sim.minZDay / 7, 2);
    el.eventEnd.textContent = '8.00 wk';
    setEventReached('release', true);
    setEventReached('threshold', sim.bleachDay != null);
    setEventReached('low', true);
    setEventReached('end', true);
  }

  function setEventReached(name, on) {
    const node = document.querySelector('.event-key[data-event="' + name + '"]');
    if (node) node.classList.toggle('is-reached', !!on);
  }

  function updateCompareTable() {
    if (!sim) return;
    el.cmpLowNow.textContent = qf(sim.minZ, 1) + '%';
    el.cmpEndNow.textContent = qf(sim.endZ, 1) + '%';
    el.cmpDhwNow.textContent = qf(sim.peakDhw, 2);
    el.cmpCalcNow.textContent = qf(sim.endCalc, 0) + '%';
    if (prevSim) {
      el.cmpLowPrev.textContent = qf(prevSim.minZ, 1) + '%';
      el.cmpEndPrev.textContent = qf(prevSim.endZ, 1) + '%';
      el.cmpDhwPrev.textContent = qf(prevSim.peakDhw, 2);
      el.cmpCalcPrev.textContent = qf(prevSim.endCalc, 0) + '%';
      el.runCompareHint.textContent = 'Compared with your previous finished summer.';
    } else {
      el.cmpLowPrev.textContent = '—';
      el.cmpEndPrev.textContent = '—';
      el.cmpDhwPrev.textContent = '—';
      el.cmpCalcPrev.textContent = '—';
      el.runCompareHint.textContent = 'No earlier run yet. This run is the one to compare with next time.';
    }
    el.runCompare.hidden = false;
  }

  /* ------------------------------------------------------------------ */
  /* Presets                                                            */
  /* ------------------------------------------------------------------ */

  function updatePresetButtons() {
    const buttons = document.querySelectorAll('.preset-btn[data-preset]');
    for (let i = 0; i < buttons.length; i++) {
      const on = buttons[i].getAttribute('data-preset') === activePreset;
      buttons[i].classList.toggle('is-active', on);
      buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function loadPreset(preset) {
    dials = copy(preset.rig);
    activePreset = preset.id;
    activeChallenge = null;
    syncDialInputs();
    updatePresetButtons();
    resetToReady();
    el.presetNote.textContent = preset.name + ': ' + preset.note;
  }

  function runAllPresets() {
    el.allPresetsResults.hidden = false;
    el.allPresetsBody.innerHTML = '';
    PRESETS.forEach(function (preset) {
      const run = P.simulate(preset.rig);
      const tr = document.createElement('tr');

      const name = document.createElement('td');
      name.textContent = preset.name;
      tr.appendChild(name);

      const measured = document.createElement('td');
      measured.textContent = qf(run.minZ, 1);
      tr.appendChild(measured);

      const ideal = document.createElement('td');
      ideal.textContent = qf(run.ideal.minZ, 1);
      tr.appendChild(ideal);

      const status = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = 'status-pill status-pill--' + run.status;
      pill.textContent = P.STATUS_LABEL[run.status];
      status.appendChild(pill);
      tr.appendChild(status);

      const dhw = document.createElement('td');
      dhw.textContent = qf(run.peakDhw, 1);
      tr.appendChild(dhw);

      const ph = document.createElement('td');
      ph.textContent = run.ph.toFixed(2);
      tr.appendChild(ph);

      const calc = document.createElement('td');
      calc.textContent = qf(run.endCalc, 0);
      tr.appendChild(calc);

      el.allPresetsBody.appendChild(tr);
    });
    el.presetNote.textContent = 'All presets compared below. Pick a preset and press Run this rig to watch one.';
  }

  /* ------------------------------------------------------------------ */
  /* Challenges                                                         */
  /* ------------------------------------------------------------------ */

  function updateChallengesUI() {
    renderChallenges();
  }

  function loadChallenge(ch) {
    activeChallenge = ch;
    activePreset = null;
    dials = copy(ch.rig);
    syncDialInputs();
    updatePresetButtons();
    resetToReady();
    el.presetNote.textContent = ch.name + ' rig loaded. Tune the dials if you like, then press Run the summer.';
    const stage = document.getElementById('stageCard');
    if (stage && stage.scrollIntoView) {
      stage.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'center' });
    }
  }

  function recordBest(challengeId, passed, text) {
    const cur = bests[challengeId];
    if (cur && cur.passed && !passed) return; // keep an older pass
    bests[challengeId] = { passed: !!passed, text: text, at: new Date().toISOString() };
    Lab.lsSet(Lab.KEYS.reefBests, bests);
  }

  function renderChallenges() {
    const grid = el.challengeGrid;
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
      kicker.textContent = 'Challenge ' + (idx + 1);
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
    el.clearChallengeBestsBtn.disabled = Object.keys(bests).length === 0;
  }

  function clearChallengeBests() {
    const any = Object.keys(bests).length > 0;
    if (!any) return;
    if (!window.confirm('Clear all saved challenge bests on this device?')) return;
    bests = {};
    Lab.lsRemove(Lab.KEYS.reefBests);
    // Challenge flags on the Study Map go back to "Practiced".
    const visited = Lab.getVisited();
    Object.keys(visited).forEach(function (tab) {
      if (visited[tab] && typeof visited[tab] === 'object') delete visited[tab].challenge;
    });
    Lab.lsSet(Lab.KEYS.visited, visited);
    Lab.renderStudyMap();
    renderChallenges();
  }

  /* ------------------------------------------------------------------ */
  /* Saved runs + import / export                                       */
  /* ------------------------------------------------------------------ */

  function isValidSave(raw) {
    return !!raw && typeof raw === 'object'
      && typeof raw.id === 'string' && raw.id
      && raw.setup && typeof raw.setup === 'object'
      && raw.results && typeof raw.results === 'object';
  }

  function loadStored() {
    const storedSaves = Lab.lsGet(Lab.KEYS.reefSaves, []);
    savedRuns = Array.isArray(storedSaves) ? storedSaves.filter(isValidSave) : [];
    const storedBests = Lab.lsGet(Lab.KEYS.reefBests, {});
    bests = storedBests && typeof storedBests === 'object' && !Array.isArray(storedBests) ? storedBests : {};
  }

  function persistSaves() {
    return Lab.lsSet(Lab.KEYS.reefSaves, savedRuns);
  }

  function setSavedStatus(text, kind) {
    el.savedStatus.textContent = text || '';
    el.savedStatus.classList.toggle('is-success', kind === 'success');
    el.savedStatus.classList.toggle('is-error', kind === 'error');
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
      const n = Number(raw[key]);
      if (isFinite(n)) {
        const d = DIAL_DEFS[key];
        out[key] = Number(Math.min(d.max, Math.max(d.min, n)).toFixed(d.step < 1 ? 1 : 0));
      }
    });
    return out;
  }

  function buildSaveRecord() {
    const ideal = P.computeIdeal(dials);
    return {
      id: 'run-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      savedAt: new Date().toISOString(),
      setup: copy(dials),
      results: {
        status: sim.status,
        minZ: sim.minZ,
        minZDay: sim.minZDay,
        endZ: sim.endZ,
        endCalc: sim.endCalc,
        peakDhw: sim.peakDhw,
        ph: sim.ph,
        idealMinZ: ideal.minZ
      },
      challenge: challengeAttempt ? { title: challengeAttempt.title, passed: !!challengeAttempt.passed, text: challengeAttempt.text } : null
    };
  }

  function saveCurrentRun() {
    if (state !== 'done' || !sim) return;
    const record = buildSaveRecord();
    savedRuns.unshift(record);
    const ok = persistSaves();
    renderSaved();
    el.saveNote.textContent = ok ? 'Saved. It is listed under Saved runs.' : 'Saved for this visit only. Browser storage is blocked.';
    el.saveNote.className = 'result-save-note ' + (ok ? 'is-success' : 'is-error');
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
    activePreset = null;
    activeChallenge = null;
    syncDialInputs();
    updatePresetButtons();
    resetToReady();
    el.presetNote.textContent = 'Saved rig loaded. Press Run the summer to replay it.';
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  }

  function formatSavedResult(run) {
    const r = run.results;
    const label = P.STATUS_LABEL[r.status] || 'DONE';
    return 'Lowest zooxanthellae ' + qf(r.minZ, 1) + '% in week ' + qf(r.minZDay / 7, 1)
      + ' · ' + label
      + ' · end zoox ' + qf(r.endZ, 0) + '%'
      + ' · end calc ' + qf(r.endCalc, 0) + '%'
      + ' · peak ' + qf(r.peakDhw, 1) + ' DHW';
  }

  function formatSavedSetup(run) {
    const s = run.setup;
    return rigText(s) + ' · food ' + qf(s.food, 0) + '% · runoff ' + qf(s.runoff, 0) + '%';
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
    name.textContent = 'Reef summer';
    top.appendChild(name);

    const date = document.createElement('span');
    date.className = 'saved-jump-date';
    date.textContent = formatSavedDate(run.savedAt);
    top.appendChild(date);

    const tag = document.createElement('span');
    tag.className = 'saved-jump-tag' + (run.results.status === 'dead' ? ' is-dead' : '');
    tag.textContent = P.STATUS_LABEL[run.results.status] || 'DONE';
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
    loadBtn.title = 'Load this saved rig into Reef Lab';
    loadBtn.addEventListener('click', function () { loadSavedSetup(run.id); });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'text-btn';
    removeBtn.textContent = 'Remove';
    removeBtn.title = 'Remove this saved run from this device';
    removeBtn.addEventListener('click', function () { removeSavedRun(run.id); });

    actions.appendChild(loadBtn);
    actions.appendChild(removeBtn);
    item.appendChild(actions);
    return item;
  }

  function renderSaved() {
    const count = savedRuns.length;
    el.savedMeta.textContent = count
      ? count + (count === 1 ? ' saved run' : ' saved runs') + ' on this device.'
      : 'No saved runs yet. Run a summer, then choose Save this run.';
    el.downloadJumpsBtn.disabled = count === 0;
    el.clearSavedJumpsBtn.disabled = count === 0;
    el.downloadJumpsBtn.title = count ? 'Download all Swimmy Science data as a JSON file' : 'No saved runs to download';
    el.clearSavedJumpsBtn.title = count ? 'Remove all saved runs from this device' : 'No saved runs to clear';
    el.savedList.innerHTML = '';
    savedRuns.forEach(function (run) {
      el.savedList.appendChild(buildSavedItem(run));
    });
  }

  function downloadData() {
    const data = Lab.exportAll();
    data.data[Lab.KEYS.reefSaves] = savedRuns;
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
    if (!window.confirm('Clear all saved runs on this device?')) return;
    savedRuns = [];
    Lab.lsRemove(Lab.KEYS.reefSaves);
    renderSaved();
    setSavedStatus('All saved runs removed.', 'success');
  }

  /* ------------------------------------------------------------------ */
  /* Share link                                                         */
  /* ------------------------------------------------------------------ */

  function buildShareUrl() {
    const parts = [
      'temp=' + dials.temp,
      'co2=' + dials.co2,
      'sun=' + dials.sun,
      'flow=' + dials.flow,
      'food=' + dials.food,
      'runoff=' + dials.runoff
    ];
    if (state === 'done' && sim) {
      parts.push('res=' + encodeURIComponent((P.STATUS_LABEL[sim.status] || 'DONE') + ', low zoox ' + qf(sim.minZ, 0) + '%'));
    }
    return window.location.origin + window.location.pathname + '#reef&' + parts.join('&');
  }

  function shareReef() {
    const url = buildShareUrl();
    function ok() {
      el.shareStatus.textContent = 'Link copied. It opens this reef rig' + (state === 'done' && sim ? ' with the result summary.' : '.');
      el.shareStatus.className = 'share-status is-success';
    }
    function fail() {
      el.shareStatus.textContent = url;
      el.shareStatus.className = 'share-status';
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
    if (parts[0] !== 'reef') return;
    let changed = false;
    let sharedRes = null;
    parts.slice(1).forEach(function (piece) {
      const idx = piece.indexOf('=');
      if (idx < 0) return;
      const key = piece.slice(0, idx);
      const value = decodeURIComponent(piece.slice(idx + 1));
      if (DIAL_DEFS[key]) {
        dials[key] = clampDial(key, value);
        changed = true;
      } else if (key === 'res') {
        sharedRes = value;
      }
    });
    if (!changed && !sharedRes) return;
    if (changed) {
      syncDialInputs();
      activePreset = null;
      activeChallenge = null;
      updatePresetButtons();
      resetToReady();
      el.presetNote.textContent = DEFAULT_PRESET_NOTE;
    }
    el.shareStatus.textContent = sharedRes ? 'Shared rig loaded. Shared result: ' + sharedRes + '.' : 'Shared rig loaded.';
    el.shareStatus.className = 'share-status is-success';
  }

  /* ------------------------------------------------------------------ */
  /* Atmosphere mini-widget                                             */
  /* ------------------------------------------------------------------ */

  function updateAtmoUI() {
    const trapped = atmoGh;
    el.atmoOzoneBtn.textContent = 'Ozone layer: ' + (atmoOzone ? 'ON' : 'OFF (hole)');
    el.atmoOzoneBtn.classList.toggle('is-on', atmoOzone);
    el.atmoOzoneBtn.setAttribute('aria-pressed', atmoOzone ? 'true' : 'false');
    el.atmoUvValue.textContent = 'UV at surface: ' + (atmoOzone ? 'low' : 'high');
    el.atmoHeatValue.textContent = 'Heat trapped: ' + (trapped < 25 ? 'low' : trapped < 60 ? 'medium' : 'high');

    let note;
    if (!atmoOzone) {
      note = 'Ozone hole: more UV reaches the sea and land, harming plankton and coral.';
      note += trapped < 25 ? ' Thin greenhouse layer: little infrared is trapped.' : ' Greenhouse layer: infrared heat is trapped, so the sea warms.';
    } else if (trapped < 25) {
      note = 'Ozone blocks UV. Thin greenhouse layer traps little heat: the sea stays cooler.';
    } else if (trapped < 60) {
      note = 'Ozone blocks UV. The greenhouse layer traps infrared heat, so the sea warms: SSTA rises.';
    } else {
      note = 'Ozone blocks UV. A thick greenhouse layer traps a lot of infrared heat: the sea warms a lot.';
    }
    el.atmoNote.textContent = note;
  }

  function drawAtmosphere() {
    const canvas = el.atmoCanvas;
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
    ctx.clearRect(0, 0, w, h);

    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#6FC3E2');
    sky.addColorStop(0.72, '#C7E9EA');
    sky.addColorStop(0.8, '#F6E7BC');
    sky.addColorStop(1, '#1B8E9B');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const seaY = h * 0.8;
    const ozoneY = h * 0.24;
    const ghBase = h * 0.56;
    const ghThick = (h * 0.16) * (0.25 + atmoGh / 100 * 0.75);

    // sea
    ctx.fillStyle = '#1B8E9B';
    ctx.fillRect(0, seaY, w, h - seaY);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const y = seaY + Math.sin(x * 0.06) * 2;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // ozone layer band
    ctx.save();
    ctx.fillStyle = atmoOzone ? 'rgba(23, 166, 160, 0.32)' : 'rgba(23, 166, 160, 0.08)';
    ctx.strokeStyle = atmoOzone ? 'rgba(14, 42, 58, 0.55)' : 'rgba(14, 42, 58, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash(atmoOzone ? [] : [6, 5]);
    ctx.beginPath();
    ctx.rect(0, ozoneY - 9, w, 18);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // greenhouse layer band
    ctx.save();
    const ghAlpha = 0.14 + (atmoGh / 100) * 0.55;
    ctx.fillStyle = 'rgba(255, 138, 76, ' + ghAlpha + ')';
    ctx.fillRect(0, ghBase - ghThick / 2, w, ghThick);
    ctx.strokeStyle = 'rgba(200, 80, 30, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(0, ghBase - ghThick / 2);
    ctx.lineTo(w, ghBase - ghThick / 2);
    ctx.moveTo(0, ghBase + ghThick / 2);
    ctx.lineTo(w, ghBase + ghThick / 2);
    ctx.stroke();
    ctx.restore();

    // sun
    const sunX = 34;
    const sunY = 30;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD24A';
    ctx.fill();
    ctx.strokeStyle = '#0E2A3A';
    ctx.lineWidth = 2;
    ctx.stroke();

    // visible light: sun -> sea
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 224, 100, 0.95)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    [0.55, 0.68, 0.82].forEach(function (ratio) {
      ctx.beginPath();
      ctx.moveTo(sunX + 16, sunY + 6);
      ctx.lineTo(w * ratio, seaY);
      ctx.stroke();
    });
    ctx.restore();

    // UV rays
    ctx.save();
    ctx.lineWidth = 2.4;
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#7A3EC8';
    ctx.lineCap = 'round';
    [0.28, 0.4].forEach(function (ratio) {
      const endY = atmoOzone ? ozoneY - 9 : seaY;
      ctx.beginPath();
      ctx.moveTo(sunX + 8, sunY + 16);
      ctx.lineTo(w * ratio, endY);
      ctx.stroke();
      if (atmoOzone) {
        // blocked mark at the ozone layer
        const bx = w * ratio;
        const by = endY;
        ctx.setLineDash([]);
        ctx.strokeStyle = '#0E2A3A';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(bx - 5, by - 5);
        ctx.lineTo(bx + 5, by + 5);
        ctx.moveTo(bx + 5, by - 5);
        ctx.lineTo(bx - 5, by + 5);
        ctx.stroke();
        ctx.strokeStyle = '#7A3EC8';
        ctx.setLineDash([5, 4]);
      }
    });
    ctx.restore();

    // infrared arrows from the sea
    ctx.save();
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    const arrowCount = 5;
    const trappedCount = Math.round((atmoGh / 100) * arrowCount);
    for (let i = 0; i < arrowCount; i++) {
      const ax = w * (0.56 + i * 0.085);
      const startY = seaY - 3;
      ctx.strokeStyle = '#D8412A';
      ctx.fillStyle = '#D8412A';
      if (i < trappedCount) {
        // rises to the greenhouse layer, bounces back down
        const topY = ghBase + ghThick / 2 + 4;
        ctx.beginPath();
        ctx.moveTo(ax, startY);
        ctx.lineTo(ax, topY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ax - 4, topY + 7);
        ctx.lineTo(ax, topY);
        ctx.lineTo(ax + 4, topY + 7);
        ctx.stroke();
      } else {
        const topY = 12 + (i % 2) * 8;
        ctx.beginPath();
        ctx.moveTo(ax, startY);
        ctx.lineTo(ax, topY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ax - 4, topY + 7);
        ctx.lineTo(ax, topY);
        ctx.lineTo(ax + 4, topY + 7);
        ctx.stroke();
      }
    }
    ctx.restore();

    // labels
    ctx.font = '600 9.5px "DM Mono", ui-monospace, monospace';
    ctx.fillStyle = '#0E2A3A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('OZONE LAYER', 58, ozoneY - 22);
    ctx.fillText('GREENHOUSE LAYER', 8, ghBase - ghThick / 2 - 10);
    ctx.fillStyle = '#B3301E';
    ctx.textAlign = 'right';
    ctx.fillText('IR heat', w * 0.56 - 8, seaY - 12);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5A2AAB';
    ctx.fillText('UV', w * 0.27, ozoneY - 34);
  }

  /* ------------------------------------------------------------------ */
  /* Frame loop                                                         */
  /* ------------------------------------------------------------------ */

  function currentFrame() {
    if (!sim) {
      const ideal = P.computeIdeal(dials);
      return { z: 100, cover: 100, dead: false, shell: ideal.shell, turf: 5, day: 0, week: 0 };
    }
    if (state === 'done') return sim.samples[P.DAYS];
    return P.sampleAt(sim, playDay);
  }

  function loop(now) {
    window.requestAnimationFrame(loop);
    if (Lab.getActiveTab() !== 'reef') return;
    advance(now);
    const sample = currentFrame();
    scene.draw(sample, {
      sun: dials.sun,
      flow: dials.flow,
      runoff: dials.runoff,
      co2: dials.co2,
      temp: dials.temp,
      ssta: dials.temp - P.NORMAL_TEMP
    }, now / 1000);
    graph.setPlayDay(playDay);
    graph.draw();
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                               */
  /* ------------------------------------------------------------------ */

  function init() {
    scene = Scene.create(el.reefCanvas);
    graph = Graph.create(el.timelineCanvas, { onCursor: onGraphCursor });

    DIAL_KEYS.forEach(bindDial);

    el.runBtn.addEventListener('click', startRun);
    el.resetBtn.addEventListener('click', resetRun);
    el.resetDialsBtn.addEventListener('click', resetDials);
    el.dropRigBtn.addEventListener('click', startRun);
    if (el.pauseBtn) el.pauseBtn.addEventListener('click', togglePlay);
    if (el.barPauseBtn) el.barPauseBtn.addEventListener('click', togglePlay);
    el.shareBtn.addEventListener('click', shareReef);
    el.saveBtn.addEventListener('click', saveCurrentRun);
    el.runAllPresetsBtn.addEventListener('click', runAllPresets);
    el.clearChallengeBestsBtn.addEventListener('click', clearChallengeBests);
    el.timelineReadoutClear.addEventListener('click', function () { graph.clearCursor(); });

    const speedBtns = document.querySelectorAll('.speed-btn');
    for (let i = 0; i < speedBtns.length; i++) {
      speedBtns[i].addEventListener('click', function () {
        speed = Number(speedBtns[i].getAttribute('data-speed')) || 1;
        if (state === 'running' && playing) {
          // Re-anchor so speed changes do not jump the playhead.
          anchorDay = playDay;
          startedAt = performance.now();
        }
        updateSpeedUI();
      });
    }

    const presetBtns = document.querySelectorAll('.preset-btn[data-preset]');
    for (let i = 0; i < presetBtns.length; i++) {
      presetBtns[i].addEventListener('click', function () {
        const preset = PRESET_BY_ID[presetBtns[i].getAttribute('data-preset')];
        if (preset) loadPreset(preset);
      });
    }

    el.importJumpsBtn.addEventListener('click', function () {
      el.importJumpsInput.value = '';
      el.importJumpsInput.click();
    });
    el.importJumpsInput.addEventListener('change', function () {
      handleImportFile(el.importJumpsInput.files && el.importJumpsInput.files[0]);
    });
    el.downloadJumpsBtn.addEventListener('click', downloadData);
    el.clearSavedJumpsBtn.addEventListener('click', clearSaved);

    el.atmoOzoneBtn.addEventListener('click', function () {
      atmoOzone = !atmoOzone;
      updateAtmoUI();
      drawAtmosphere();
    });
    el.atmoGhRange.addEventListener('input', function () {
      atmoGh = Number(el.atmoGhRange.value) || 0;
      updateAtmoUI();
      drawAtmosphere();
    });
    let atmoResizeTimer = null;
    window.addEventListener('resize', function () {
      if (atmoResizeTimer) clearTimeout(atmoResizeTimer);
      atmoResizeTimer = setTimeout(drawAtmosphere, 120);
    });

    document.addEventListener('keydown', function (ev) {
      if (Lab.getActiveTab() !== 'reef') return;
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

    loadStored();
    applyHashParams();
    syncDialInputs();
    updateSpeedUI();
    renderSaved();
    updateAtmoUI();
    resetToReady();
    updatePresetButtons();
    updateControlIcons();
    drawAtmosphere();
    window.requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
