/* Swimmy Science — Wave Lab app: dials, wave playback, readouts, presets, challenges, saves, learn */
(function () {
  'use strict';

  const P = window.WaveModel;
  const Lab = window.SwimmyScience;
  const Scene = window.WaveScene;
  const root = document.getElementById('waveRoot');

  if (!P || !Lab || !Scene || !root) {
    console.error('Swimmy Science: Wave Lab files did not load.');
    return;
  }

  const qf = Lab.qf;
  const PLAY_SECONDS = 6; // playback length at 1x for the whole tank
  const REDUCED_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const ICON_PLAY = '<svg viewBox="0 0 12 12"><path d="M2.4 1.2 10.4 6l-8 4.8z" fill="currentColor"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 12 12"><rect x="2" y="1.5" width="3" height="9" rx="0.8" fill="currentColor"/><rect x="7" y="1.5" width="3" height="9" rx="0.8" fill="currentColor"/></svg>';

  const DEFAULTS = { height: P.DEFAULTS.height, frequency: P.DEFAULTS.frequency, wind: P.DEFAULTS.wind, slope: P.DEFAULTS.slope, paddles: 'one' };
  const DIAL_DEFS = {
    height: { min: 0.5, max: 4.0, step: 0.1, decimals: 1, id: 'waveHeight' },
    frequency: { min: 0.05, max: 0.25, step: 0.005, decimals: 3, id: 'waveFreq' },
    wind: { min: 0, max: 20, step: 1, decimals: 0, id: 'waveWind' },
    slope: { min: 1, max: 18, step: 0.5, decimals: 1, id: 'waveSlope' }
  };
  const DIAL_KEYS = ['height', 'frequency', 'wind', 'slope'];
  const PADDLES = ['one', 'constructive', 'destructive'];
  const PADDLE_TEXT = { one: 'One paddle', constructive: 'Two · in step', destructive: 'Two · out of step' };

  const PRESETS = [
    {
      id: 'fair', name: 'Fair swell',
      rig: { height: 1.6, frequency: 0.1, wind: 6, slope: 4, paddles: 'one' },
      note: 'a gentle 1.6 m swell on a 4° shore. Wind adds a little height, so the measured breaker is above the ideal rule.'
    },
    {
      id: 'plunge', name: 'Plunging shore break',
      rig: { height: 2.0, frequency: 0.12, wind: 5, slope: 9, paddles: 'one' },
      note: 'a steeper 9° shore turns the swell into a plunging breaker. Watch the lip curl over.'
    },
    {
      id: 'storm', name: 'Storm wind',
      rig: { height: 2.6, frequency: 0.09, wind: 18, slope: 7, paddles: 'one' },
      note: 'strong wind pumps extra energy into a long, tall swell. The measured breaker is far taller than the ideal rule.'
    },
    {
      id: 'textbook', name: 'Textbook check',
      rig: { height: 1.6, frequency: 0.1, wind: 0, slope: 4, paddles: 'one' },
      note: 'wind is calm and one paddle is on, so extra factors are off. The measured breaker height should match the ideal rule exactly.'
    },
    {
      id: 'twins', name: 'Twin paddles in step',
      rig: { height: 1.2, frequency: 0.11, wind: 4, slope: 12, paddles: 'constructive' },
      note: 'two paddles moving in step add their waves: constructive interference makes a taller plunging breaker.'
    }
  ];
  const PRESET_BY_ID = {};
  PRESETS.forEach(function (p) { PRESET_BY_ID[p.id] = p; });

  const CHALLENGES = [
    {
      id: 'spilling', name: 'Spilling breaker',
      goal: 'Make a spilling breaker that is 1.8 m or taller when it breaks.',
      rig: { height: 1.0, frequency: 0.1, wind: 0, slope: 10, paddles: 'one' },
      evaluate: function (sim) {
        const passed = sim.breakerType === 'spilling' && sim.breakerHeight >= 1.8;
        return {
          passed: passed,
          text: P.BREAKER_NAME[sim.breakerType] + ' at ' + qf(sim.breakerHeight, 2) + ' m — need spilling and 1.8 m or more.'
        };
      }
    },
    {
      id: 'plunging', name: 'Plunging breaker',
      goal: 'Make a plunging breaker with steepness (H ÷ λ) at 0.02 or more.',
      rig: { height: 1.2, frequency: 0.15, wind: 4, slope: 4, paddles: 'one' },
      evaluate: function (sim) {
        const passed = sim.breakerType === 'plunging' && sim.steepness >= 0.02;
        return {
          passed: passed,
          text: P.BREAKER_NAME[sim.breakerType] + ' · steepness ' + sim.steepness.toFixed(3) + ' — need plunging and 0.02 or more.'
        };
      }
    },
    {
      id: 'double', name: 'Double the energy',
      goal: 'Double the wave energy of the starting 0.8 m wave. Energy grows with amplitude squared.',
      rig: { height: 0.8, frequency: 0.1, wind: 0, slope: 5, paddles: 'one' },
      startEnergy: 0,
      evaluate: function (sim) {
        const need = 2 * this.startEnergy;
        const passed = sim.energyDensity >= need - 1e-6;
        return {
          passed: passed,
          text: 'Energy ' + qf(sim.energyDensity / 1000, 2) + ' kJ/m² — need ' + qf(need / 1000, 2) + ' kJ/m² or more.'
        };
      }
    },
    {
      id: 'calm', name: 'Calm the crossing',
      goal: 'Use two paddles out of step so the waves cancel before the shore.',
      rig: { height: 2.0, frequency: 0.1, wind: 8, slope: 8, paddles: 'one' },
      evaluate: function (sim) {
        const passed = sim.breakerType === 'cancelled';
        return {
          passed: passed,
          text: P.BREAKER_NAME[sim.breakerType] + ' at ' + qf(sim.breakerHeight, 2) + ' m — need two paddles out of step to cancel.'
        };
      }
    }
  ];
  const CHALLENGE_BY_ID = {};
  CHALLENGES.forEach(function (c) { CHALLENGE_BY_ID[c.id] = c; });
  CHALLENGES[2].startEnergy = P.simulate(CHALLENGES[2].rig).energyDensity;

  const DEFAULT_PRESET_NOTE = 'Pick a preset, then press Send this wave. Change a dial or switch preset to keep this run for comparison.';

  /* ------------------------------------------------------------------ */
  /* Template                                                           */
  /* ------------------------------------------------------------------ */

  function presetButtonsHtml() {
    return PRESETS.map(function (p) {
      return '<button type="button" class="preset-btn" data-preset="' + p.id + '" aria-pressed="false">' + p.name + '</button>';
    }).join('');
  }

  const TEMPLATE = `
    <section class="hero" aria-labelledby="waveHeroTitle">
      <div class="hero-copy">
        <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> Wave Lab · waves + energy · v0.1</p>
        <h1 id="waveHeroTitle">Send a wave.<br><span class="highlight">See it break.</span></h1>
        <p class="hero-sub">Set wave height, frequency, wind and shore slope. Predict the breaker with v = f × λ — then watch the wave cross the tank, steepen, shoal and break with extra factors added in.</p>
      </div>
      <ol class="howto" aria-label="How to use Wave Lab">
        <li><span class="howto-num">01</span><span><b>Shape the wave</b><small>Tune height, frequency, wind and shore.</small></span></li>
        <li><span class="howto-num">02</span><span><b>Send it</b><small>Watch it steepen, shoal and break.</small></span></li>
        <li><span class="howto-num">03</span><span><b>Compare ideal vs measured</b><small>See what wind and paddles change.</small></span></li>
      </ol>
    </section>

    <section class="dashboard" aria-label="Wave simulation">
      <aside class="panel setup" aria-labelledby="waveSetupTitle">
        <div class="panel-head">
          <div>
            <p class="panel-kicker">YOUR TANK</p>
            <h2 id="waveSetupTitle">Wave setup</h2>
          </div>
          <button type="button" class="text-btn" id="waveResetDialsBtn" title="Restore the starting dials">Reset dials</button>
        </div>

        <div class="controls">
          <div class="control">
            <div class="control-head">
              <label for="waveHeightRange">Wave height <span class="label-note">trough to crest</span></label>
              <div class="value-field">
                <input id="waveHeightNumber" type="number" inputmode="decimal" min="0.5" max="4" step="0.1" value="1.6" aria-label="Wave height in metres">
                <span>m</span>
              </div>
            </div>
            <input id="waveHeightRange" class="range" type="range" min="0.5" max="4" step="0.1" value="1.6">
            <div class="control-hint"><span>0.5 m</span><span class="calc-hint">Amplitude A = <b id="waveHeightHint">0.80 m</b></span><span>4.0 m</span></div>
          </div>

          <div class="control">
            <div class="control-head">
              <label for="waveFreqRange">Frequency <span class="label-note">waves per second</span></label>
              <div class="value-field">
                <input id="waveFreqNumber" type="number" inputmode="decimal" min="0.05" max="0.25" step="0.005" value="0.100" aria-label="Wave frequency in hertz">
                <span>Hz</span>
              </div>
            </div>
            <input id="waveFreqRange" class="range" type="range" min="0.05" max="0.25" step="0.005" value="0.10">
            <div class="control-hint"><span>0.05 Hz</span><span class="calc-hint">Period T = <b id="wavePeriodHint">10.0 s</b></span><span>0.25 Hz</span></div>
          </div>

          <div class="control">
            <div class="control-head">
              <label for="waveWindRange">Wind speed <span class="label-note">adds energy</span></label>
              <div class="value-field">
                <input id="waveWindNumber" type="number" inputmode="decimal" min="0" max="20" step="1" value="6" aria-label="Wind speed in metres per second">
                <span>m/s</span>
              </div>
            </div>
            <input id="waveWindRange" class="range" type="range" min="0" max="20" step="1" value="6">
            <div class="control-hint"><span>Calm</span><span class="calc-hint">Height gain <b id="waveWindHint">1.09×</b></span><span>20 m/s</span></div>
          </div>

          <div class="control">
            <div class="control-head">
              <label for="waveSlopeRange">Shore slope <span class="label-note">beach angle</span></label>
              <div class="value-field">
                <input id="waveSlopeNumber" type="number" inputmode="decimal" min="1" max="18" step="0.5" value="4" aria-label="Shore slope in degrees">
                <span>°</span>
              </div>
            </div>
            <input id="waveSlopeRange" class="range" type="range" min="1" max="18" step="0.5" value="4">
            <div class="control-hint"><span>1° gentle</span><span class="calc-hint">Breaker shape <b id="waveSlopeHint">spilling</b></span><span>18° steep</span></div>
          </div>

          <div class="control">
            <div class="control-head">
              <span class="control-label-fix" style="font-size:13px;font-weight:700;letter-spacing:-0.01em">Wave paddles <span class="label-note">interference</span></span>
              <span class="calc-hint" id="wavePaddleState">1 paddle</span>
            </div>
            <div class="wave-paddles" role="group" aria-label="Wave paddles">
              <button type="button" class="wave-paddle-btn is-active" data-paddles="one" aria-pressed="true">One paddle</button>
              <button type="button" class="wave-paddle-btn" data-paddles="constructive" aria-pressed="false">Two · in step</button>
              <button type="button" class="wave-paddle-btn" data-paddles="destructive" aria-pressed="false">Two · out of step</button>
            </div>
            <div class="control-hint"><span>In step adds waves</span><span>Out of step cancels</span></div>
          </div>
        </div>

        <div class="setup-note">
          <span class="setup-note-icon" aria-hidden="true">→</span>
          <p><b id="waveSetupMain">1.6 m wave · 0.100 Hz · spilling breaker.</b><span id="waveSetupSub">Wavelength 156 m · speed 15.6 m/s · ideal breaker height 1.86 m.</span></p>
        </div>

        <div class="setup-actions">
          <button type="button" class="btn btn-primary" id="waveRunBtn">
            <span id="waveRunLabel">Send a wave</span>
            <span class="btn-icon" aria-hidden="true">↓</span>
          </button>
          <button type="button" class="btn btn-icon-only" id="waveResetBtn" aria-label="Reset the wave" title="Reset the wave (R)">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M4 4.5v5h5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
        <button type="button" class="btn btn-share" id="waveShareBtn" title="Copy a link with these dials and the result summary">
          <span class="share-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M10.2 13.8a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11.5 6.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M13.8 10.2a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.3-1.3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></span>
          <span>Share this wave</span>
        </button>
        <p class="share-status" id="waveShareStatus" role="status">Link + short result summary.</p>
        <p class="key-hint"><kbd>Space</kbd> send / replay <span>·</span> <kbd>R</kbd> reset</p>
      </aside>

      <section class="stage-card" id="waveStage" aria-label="Wave tank scene">
        <canvas id="waveCanvas" role="img" aria-label="Animated wave tank with water, wave paddles and a sloping beach."></canvas>
        <div class="stage-hud stage-hud--top">
          <div class="hud-left">
            <span class="hud-chip hud-chip--place"><i class="dot" aria-hidden="true"></i>WAVE TANK</span>
            <span class="hud-chip hud-chip--status" id="waveStatusChip" data-mode="ready">READY</span>
          </div>
          <div class="hud-chip hud-chip--time" aria-label="Elapsed wave time">
            <span class="time-label">T+</span><span id="waveTimeReadout">0.0</span><span class="time-unit">s</span>
          </div>
        </div>
        <div class="impact-banner" id="waveBanner" role="status" hidden>
          <span class="impact-word" id="waveBannerWord">SPILLING!</span>
          <span class="impact-sub" id="waveBannerSub">Foam spills down the gentle shore.</span>
        </div>
        <div class="stage-hud stage-hud--bottom">
          <span class="hud-hint" id="waveHudHint">Press Send a wave to start</span>
          <div class="stage-controls">
            <button type="button" class="hud-btn" id="wavePauseBtn" aria-label="Start the wave" title="Play / pause"><span id="wavePauseIcon" aria-hidden="true"></span></button>
            <div class="speed-group" role="group" aria-label="Playback speed">
              <button type="button" class="speed-btn" data-speed="0.25" aria-pressed="false">¼×</button>
              <button type="button" class="speed-btn" data-speed="0.5" aria-pressed="false">½×</button>
              <button type="button" class="speed-btn is-active" data-speed="1" aria-pressed="true">1×</button>
              <button type="button" class="speed-btn" data-speed="2" aria-pressed="false">2×</button>
            </div>
          </div>
        </div>
      </section>

      <aside class="side-col" aria-label="Live measurements and results">
        <section class="panel telemetry" aria-labelledby="waveTelemetryTitle">
          <div class="panel-head panel-head--tight">
            <div>
              <p class="panel-kicker">RIGHT NOW</p>
              <h2 id="waveTelemetryTitle">Live wave</h2>
            </div>
            <span class="coral-chip" id="waveChip" data-mode="spilling"><i aria-hidden="true"></i><span id="waveChipText">SWELL</span></span>
          </div>
          <div class="depth-row">
            <div>
              <p class="micro-label">Wave height</p>
              <p class="depth-value"><span id="waveHeightValue">1.6</span><span class="unit">m</span></p>
            </div>
            <div class="depth-side">
              <span class="micro-label">Amplitude <b id="waveAmpValue">0.80 m</b></span>
              <span class="micro-label">Wavelength <b id="waveLenValue">156 m</b></span>
            </div>
          </div>
          <div class="mini-stats">
            <div class="mini-stat">
              <span class="mini-label">Wave speed</span>
              <span class="mini-value"><span id="waveSpeedValue">15.6</span><small> m/s</small></span>
              <span class="mini-sub">v = f × λ</span>
            </div>
            <div class="mini-stat">
              <span class="mini-label">Frequency</span>
              <span class="mini-value"><span id="waveFreqValue">0.100</span><small> Hz</small></span>
              <span class="mini-sub">period = 1 ÷ f</span>
            </div>
            <div class="mini-stat">
              <span class="mini-label">Energy flux</span>
              <span class="mini-value"><span id="wavePowerValue">25.1</span><small> kW/m</small></span>
              <span class="mini-sub">power per m of crest</span>
            </div>
            <div class="mini-stat">
              <span class="mini-label">Steepness</span>
              <span class="mini-value"><span id="waveSteepValue">0.010</span></span>
              <span class="mini-sub">H ÷ λ · breaks at 1/7 ≈ 0.143</span>
            </div>
          </div>
        </section>

        <section class="panel results" aria-labelledby="waveResultsTitle">
          <div class="panel-head panel-head--tight">
            <div>
              <p class="panel-kicker">THE BOTTOM LINE</p>
              <h2 id="waveResultsTitle">Wave results</h2>
            </div>
            <span class="result-time" id="waveResultTime">Not sent yet</span>
          </div>
          <div class="low-hero">
            <div class="low-head">
              <span class="micro-label">Breaker height</span>
              <span class="tag tag--predicted" id="waveLowTag">PREDICTED</span>
            </div>
            <div class="low-value"><span id="waveLowValue">1.86</span><span class="unit">m</span></div>
            <p class="low-sub" id="waveLowSub">ideal estimate · no wind, one paddle</p>
          </div>
          <div class="status-strip status-strip--spilling" id="waveStatusStrip">
            <span class="safety-icon" id="waveStatusIcon" aria-hidden="true">≈</span>
            <div class="safety-copy">
              <b id="waveStatusTitle">Ideal: spilling breaker</b>
              <span id="waveStatusSub">Breaks at the shore at 1.86 m on a gentle 4° beach.</span>
            </div>
            <span class="safety-badge" id="waveStatusBadge">IDEAL</span>
          </div>
          <dl class="facts">
            <div><dt>Wavelength</dt><dd id="waveFactLen">156 m</dd></div>
            <div><dt>Wave speed</dt><dd id="waveFactSpeed">15.6 m/s</dd></div>
            <div><dt>Breaker type</dt><dd id="waveFactType">Spilling</dd></div>
            <div><dt>Breaks</dt><dd id="waveFactPoint">At the shore</dd></div>
            <div><dt>Energy density</dt><dd id="waveFactEnergy">3.22 kJ/m²</dd></div>
            <div><dt>Energy flux</dt><dd id="waveFactPower">25.1 kW/m</dd></div>
          </dl>
          <p class="results-foot" id="waveResultsFoot">Change a dial to update the prediction.</p>
          <button type="button" class="btn btn-save-jump" id="waveSaveBtn" title="Finish a wave to save the result" disabled>Save this wave</button>
          <p class="result-save-note" id="waveSaveNote" role="status">Finish a wave to save the result.</p>
        </section>
      </aside>
    </section>

    <section class="challenges" aria-labelledby="waveChallengesTitle">
      <div class="challenges-head">
        <div>
          <p class="eyebrow">SHORT CHALLENGES</p>
          <h2 id="waveChallengesTitle">Pick a goal. <em>Beat your best.</em></h2>
        </div>
        <div class="challenges-side">
          <p class="challenges-intro">Each challenge loads a starting rig. Send one full wave to get a pass or miss. Your best result is saved on this device.</p>
          <button type="button" class="text-btn challenge-clear-btn" id="waveClearBestsBtn" title="Remove all saved wave challenge bests from this device" disabled>Clear saved bests</button>
        </div>
      </div>
      <div class="challenge-grid" id="waveChallengeGrid"></div>
    </section>

    <section class="saved-jumps panel" aria-labelledby="waveSavedTitle">
      <div class="saved-jumps-head">
        <div>
          <p class="panel-kicker">YOUR DATA</p>
          <h2 id="waveSavedTitle">Saved waves</h2>
        </div>
        <div class="saved-jumps-actions">
          <button type="button" class="btn saved-import-btn" id="waveImportBtn" title="Load saved runs from a downloaded Swimmy Science JSON data file">Import data</button>
          <button type="button" class="btn saved-download-btn" id="waveDownloadBtn" title="No saved waves to download" disabled>Download data</button>
          <button type="button" class="text-btn saved-clear-btn" id="waveClearBtn" title="No saved waves to clear" disabled>Clear all</button>
          <input type="file" id="waveImportInput" accept=".json,application/json" aria-label="Choose a Swimmy Science JSON data file to import" hidden>
        </div>
      </div>
      <p class="saved-jumps-intro">Saved waves stay in this browser on this device. Download a JSON data file to keep a copy. Import a Swimmy Science JSON file to bring saved data back on another device.</p>
      <p class="saved-jumps-meta" id="waveSavedMeta">No saved waves yet. Send a wave, then choose Save this wave.</p>
      <p class="saved-jumps-status" id="waveSavedStatus" role="status"></p>
      <ul class="saved-jumps-list" id="waveSavedList"></ul>
    </section>

    <section class="timeline" aria-labelledby="waveTimelineTitle">
      <div class="panel experiment-bar">
        <div class="experiment-head">
          <div>
            <p class="panel-kicker">ONE-CLICK EXPERIMENTS</p>
            <h2 class="experiment-title">Load a setup and compare</h2>
          </div>
          <p class="experiment-hint">Each preset loads a known rig. Press Send this wave to play it here, or Run all presets to compare every preset at once. Your next wave keeps the last one as a faint dashed line and a small numbers comparison.</p>
        </div>
        <div class="preset-row">
          <div class="preset-list" role="group" aria-label="Wave presets">${presetButtonsHtml()}</div>
          <button type="button" class="preset-btn run-all-btn" id="waveRunAllBtn" title="Simulate every preset and compare the numbers">Run all presets</button>
          <div class="experiment-actions">
            <div class="experiment-playback" role="group" aria-label="Wave playback controls">
              <button type="button" class="hud-btn" id="waveBarPauseBtn" aria-label="Start the wave" title="Play / pause"><span id="waveBarPauseIcon" aria-hidden="true"></span></button>
              <div class="speed-group" role="group" aria-label="Playback speed">
                <button type="button" class="speed-btn" data-speed="0.25" aria-pressed="false">¼×</button>
                <button type="button" class="speed-btn" data-speed="0.5" aria-pressed="false">½×</button>
                <button type="button" class="speed-btn is-active" data-speed="1" aria-pressed="true">1×</button>
                <button type="button" class="speed-btn" data-speed="2" aria-pressed="false">2×</button>
              </div>
            </div>
            <button type="button" class="drop-rig-btn" id="waveDropBtn" title="Send the current wave without scrolling up">
              <span id="waveDropLabel">Send this wave</span>
              <span class="drop-rig-icon" aria-hidden="true">↓</span>
            </button>
          </div>
        </div>
        <p class="preset-note" id="wavePresetNote">Pick a preset, then press Send this wave. Change a dial or switch preset to keep this run for comparison.</p>

        <section class="all-presets" id="waveAllPresets" hidden>
          <div class="all-presets-head">
            <p class="panel-kicker">All presets</p>
            <p class="all-presets-hint">Ideal ignores wind and a second paddle. The measured columns come from the full wave simulation.</p>
          </div>
          <div class="all-presets-table-wrap">
            <table class="all-presets-table">
              <caption class="sr-only">Simulated results for every Wave Lab preset</caption>
              <thead>
                <tr>
                  <th scope="col">Preset</th>
                  <th scope="col">Breaker height <small>m</small></th>
                  <th scope="col">Ideal breaker <small>m</small></th>
                  <th scope="col">Breaker type</th>
                  <th scope="col">Wavelength <small>m</small></th>
                  <th scope="col">Speed <small>m/s</small></th>
                  <th scope="col">Energy flux <small>kW/m</small></th>
                </tr>
              </thead>
              <tbody id="waveAllPresetsBody"></tbody>
            </table>
          </div>
          <p class="table-scroll-hint">Swipe the table sideways to see more columns →</p>
        </section>

        <section class="run-compare" id="waveCompare" hidden>
          <div class="run-compare-head">
            <p class="panel-kicker">This wave vs previous</p>
            <p class="run-compare-hint" id="waveCompareHint">Send this wave to fill in this run.</p>
          </div>
          <table class="run-compare-table">
            <caption class="sr-only">Numbers for this wave compared with the previous wave</caption>
            <thead><tr><th scope="col">Metric</th><th scope="col">This wave</th><th scope="col">Previous</th></tr></thead>
            <tbody>
              <tr><th scope="row">Breaker height</th><td id="waveCmpHeightNow">—</td><td id="waveCmpHeightPrev">—</td></tr>
              <tr><th scope="row">Wavelength</th><td id="waveCmpLenNow">—</td><td id="waveCmpLenPrev">—</td></tr>
              <tr><th scope="row">Energy flux</th><td id="waveCmpPowerNow">—</td><td id="waveCmpPowerPrev">—</td></tr>
            </tbody>
          </table>
        </section>
      </div>

      <article class="panel timeline-card">
        <div class="timeline-head">
          <div>
            <p class="panel-kicker">WAVE TIMELINE</p>
            <h2 id="waveTimelineTitle">How the wave crosses the tank</h2>
            <p class="timeline-sub">Wave height and wave speed share one time axis. The wave slows and grows taller as it shoals toward the beach.</p>
          </div>
          <span class="timeline-status" id="waveTimelineStatus" data-mode="ready">READY</span>
        </div>
        <div class="timeline-series-legend">
          <span class="series-key"><i class="series-swatch wave-swatch--height"></i>Wave height <small>m</small></span>
          <span class="series-key"><i class="series-swatch wave-swatch--speed"></i>Wave speed <small>m/s</small></span>
          <span class="series-key" id="wavePreviousKey" hidden><i class="series-swatch series-swatch--previous"></i>Previous wave <small>faint</small></span>
        </div>
        <div class="timeline-canvas-wrap">
          <canvas id="waveTimelineCanvas" class="timeline-canvas" role="img" aria-label="Wave height and wave speed over time"></canvas>
        </div>
        <section class="timeline-readout" aria-label="Selected timeline values">
          <div class="timeline-readout-head">
            <div class="timeline-readout-title"><p class="panel-kicker">TIMELINE READOUT</p></div>
            <p id="waveReadoutHint">Hover or tap the graph to inspect the wave on its way to shore.</p>
          </div>
          <dl class="timeline-readout-grid">
            <div><dt>Time <small>s</small></dt><dd id="waveReadoutTime">—</dd></div>
            <div><dt>Height <small>m</small></dt><dd id="waveReadoutHeight">—</dd></div>
            <div><dt>Speed <small>m/s</small></dt><dd id="waveReadoutSpeed">—</dd></div>
            <div><dt>Steepness <small>H÷L</small></dt><dd id="waveReadoutSteep">—</dd></div>
            <div><dt>To shore <small>m</small></dt><dd id="waveReadoutDist">—</dd></div>
          </dl>
        </section>
        <div class="timeline-events" aria-label="Key moments of the wave">
          <span class="event-key is-reached" data-wave-event="paddle"><i class="event-line event-line--release" aria-hidden="true"></i><b>Leaves paddle</b><span id="waveEventPaddle">0.0 s</span></span>
          <span class="event-key" data-wave-event="break"><i class="event-line event-line--low" aria-hidden="true"></i><b>Breaks</b><span id="waveEventBreak">—</span></span>
          <span class="event-key" data-wave-event="shore"><i class="event-line event-line--impact" aria-hidden="true"></i><b>Reaches shore</b><span id="waveEventShore">—</span></span>
          <span class="event-key" data-wave-event="t3"><i class="event-line event-line--taut" aria-hidden="true"></i><b>Breaker type</b><span id="waveEventType">—</span></span>
        </div>
        <div class="key-table-block">
          <div class="key-table-head">
            <p class="panel-kicker">THE WAVE AT KEY MOMENTS</p>
            <p class="key-table-note">Steepness = H ÷ λ. A wave breaks when steepness reaches 1/7 (about 0.143).</p>
          </div>
          <table class="key-table">
            <caption class="sr-only">Wave height, steepness, speed and distance to shore at key moments</caption>
            <thead><tr><th scope="col">Moment</th><th scope="col">Height <small>m</small></th><th scope="col">Steepness</th><th scope="col">Speed <small>m/s</small></th><th scope="col">To shore <small>m</small></th></tr></thead>
            <tbody id="waveKeyTableBody"><tr><td colspan="5">Send a wave to fill the numbers at key moments.</td></tr></tbody>
          </table>
        </div>
        <p class="table-scroll-hint">Swipe the table sideways to see more columns →</p>
      </article>
    </section>

    <section class="learn" aria-labelledby="waveLearnTitle">
      <div class="learn-head">
        <div>
          <p class="eyebrow">THE SCIENCE</p>
          <h2 id="waveLearnTitle">What makes a wave <em>break?</em></h2>
        </div>
        <p class="learn-intro">Frequency and wavelength set the wave speed. Wave height and wavelength set the steepness. When steepness reaches 1/7 — or the water gets shallow — the wave breaks. The live numbers below follow your rig.</p>
      </div>

      <div class="learn-grid">
        <article class="panel formula-card" aria-labelledby="waveFormulaTitle">
          <div class="formula-top">
            <div>
              <p class="panel-kicker">LIVE FORMULA</p>
              <h3 id="waveFormulaTitle">Wave speed: v = f × λ</h3>
            </div>
            <span class="tag tag--ideal">IDEAL MODEL · DEEP WATER</span>
          </div>
          <p class="formula-lede">For a deep-water surface wave, gravity sets the wavelength from the frequency: <b>λ = g ÷ (2πf²)</b>. Frequency times wavelength gives the wave speed.</p>
          <div class="equation" aria-label="Wave speed equals frequency times wavelength. Wavelength equals g divided by two pi f squared.">
            <span><i>v</i> = <i>f</i> × <i>λ</i></span>
            <span class="eq-op">·</span>
            <span><i>λ</i> = <i>g</i> ÷ (2π<i>f</i>²)</span>
            <span class="eq-answer">→&nbsp; <span id="waveEqResult">v = 15.6 m/s · λ = 156 m</span></span>
          </div>
          <div class="math-steps">
            <div class="math-step"><span class="step-num">1</span><div><p class="step-title">Find the wavelength from the frequency</p><p class="step-line" id="waveMathLen">λ = 9.81 ÷ (2π × 0.100²) = 156.1 m</p></div></div>
            <div class="math-step"><span class="step-num">2</span><div><p class="step-title">Multiply frequency by wavelength to get speed</p><p class="step-line" id="waveMathSpeed">v = 0.100 × 156.1 = 15.6 m/s</p></div></div>
            <div class="math-step"><span class="step-num">3</span><div><p class="step-title">Check steepness and the breaker shape</p><p class="step-line" id="waveMathSteep">H ÷ λ = 1.6 ÷ 156.1 = 0.010 · spilling on a 4.0° shore</p></div></div>
            <div class="math-step"><span class="step-num">4</span><div><p class="step-title">Find the energy and the energy flux</p><p class="step-line" id="waveMathEnergy">E = ½ × 1025 × 9.81 × 0.80² = 3.22 kJ/m² · flux = E × v ÷ 2 = 25.1 kW/m</p></div></div>
          </div>
          <dl class="symbol-key" aria-label="What the symbols mean">
            <div><dt>f</dt><dd>frequency (Hz): waves passing each second</dd></div>
            <div><dt>λ</dt><dd>wavelength (m): distance from crest to crest</dd></div>
            <div><dt>v</dt><dd>wave speed (m/s): v = f × λ</dd></div>
            <div><dt>H</dt><dd>wave height (m): trough to crest</dd></div>
            <div><dt>A</dt><dd>amplitude (m): half the wave height</dd></div>
            <div><dt>E</dt><dd>wave energy per square metre of sea surface</dd></div>
          </dl>
          <div class="formula-foot">
            <span class="formula-foot-dot" aria-hidden="true"></span>
            <p id="waveFormulaCompare">Ideal breaker height: 1.86 m. Send a wave to compare it with the measured breaker.</p>
          </div>
        </article>

        <div class="learn-side">
          <article class="panel effects-card" aria-labelledby="waveEffectsTitle">
            <p class="panel-kicker">PLAY WITH IT</p>
            <h3 id="waveEffectsTitle">Four dials, four effects</h3>
            <ul class="effects-list">
              <li><span class="effect-icon effect-icon--mass" aria-hidden="true">H</span><p><b>Taller wave</b>Amplitude is half the wave height. Energy grows with amplitude <strong>squared</strong>: a wave twice as tall carries four times the energy.</p></li>
              <li><span class="effect-icon effect-icon--co2" aria-hidden="true">f</span><p><b>Higher frequency</b>More waves each second means a <strong>shorter wavelength</strong> and a slower deep-water speed, because v = g ÷ (2πf).</p></li>
              <li><span class="effect-icon effect-icon--sun" aria-hidden="true">W</span><p><b>More wind</b>Wind adds energy and raises wave height. That pushes the measured breaker <strong>above</strong> the ideal rule.</p></li>
              <li><span class="effect-icon effect-icon--flow" aria-hidden="true">°</span><p><b>Shore slope</b>Gentle shore: <strong>spilling</strong>. Medium slope: <strong>plunging</strong>. Steep slope: <strong>surging</strong>, with no curling lip.</p></li>
            </ul>
            <p class="effects-tip"><b>Try it:</b> load the <b>Textbook check</b> preset. Wind is calm and one paddle is on, so the measured breaker height matches the ideal formula exactly.</p>
          </article>

          <article class="panel reality-card" aria-labelledby="waveRealityTitle">
            <p class="panel-kicker">REALITY CHECK</p>
            <h3 id="waveRealityTitle">Why the measured wave differs</h3>
            <p>The ideal rule reads the offshore wave with calm air and one paddle. The simulation adds wind energy, shoaling near shore, and a second paddle that can add or cancel the wave. That is why the measured breaker can land above or below the ideal height.</p>
            <p class="reality-model"><b>Model limits:</b> two-dimensional slice, one wave train, flat seabed shelf and a straight beach. Deep-water formulas are applied all the way in; real surf zones are more complex. Numbers are tuned for study.</p>
            <p class="safety-note"><b>Study tool only.</b> Simplified for practice, not for real surf or tsunami forecasts.</p>
          </article>
        </div>
      </div>

      <div class="chem-grid">
        <article class="panel chem-card" aria-labelledby="wavePartsTitle">
          <p class="panel-kicker">WAVE PARTS</p>
          <h3 id="wavePartsTitle">Crest, trough, wavelength, amplitude</h3>
          <p>The <b>crest</b> is the highest point of a wave. The <b>trough</b> is the lowest point. <b>Wavelength (λ)</b> is the distance from one crest to the next. <b>Amplitude (A)</b> is the height from the still-water line to a crest — half the wave height.</p>
          <p>The two main groups in this course are <b>wind-driven surface waves</b> (swell and breakers) and <b>long waves</b> made by other forces, such as tsunamis from undersea earthquakes and tides pulled by gravity. <b>Internal waves</b> travel below the surface along the boundary between water layers of different density.</p>
          <p class="chem-note">Water in a wave mostly moves in circles; the wave shape and its energy travel forward.</p>
        </article>

        <article class="panel chem-card" aria-labelledby="waveEnergyTitle">
          <p class="panel-kicker">WAVE ENERGY</p>
          <h3 id="waveEnergyTitle">Energy follows amplitude and frequency</h3>
          <p>Wave energy per square metre of sea surface is <code>E = ½ρgA²</code>. Double the amplitude and the energy becomes <b>four times</b> larger. Energy flux (power per metre of crest) is <code>P = E × v ÷ 2</code>, because a deep-water wave's group speed is half its wave speed.</p>
          <p>Frequency sets the wavelength and the speed: <code>λ = g ÷ (2πf²)</code> and <code>v = f × λ</code>. Higher frequency means shorter wavelength and slower speed in deep water.</p>
          <p class="chem-note">Useful unit link: 1 hertz = 1 wave per second. Period T = 1 ÷ f, so f = 0.1 Hz means one wave every 10 seconds.</p>
        </article>

        <article class="panel chem-card" aria-labelledby="waveInterferenceTitle">
          <p class="panel-kicker">INTERFERENCE</p>
          <h3 id="waveInterferenceTitle">Waves add or cancel</h3>
          <p><b>Constructive interference:</b> crest meets crest and trough meets trough. The waves add into a <b>taller</b> wave. In this tank that is about 1.6× the height, so the energy grows a lot.</p>
          <p><b>Destructive interference:</b> crest meets trough. The waves cancel, leaving only a <b>small ripple</b> that reaches the beach.</p>
          <p class="chem-note" id="waveInterferenceLive">One paddle now: a single wave.</p>
        </article>
      </div>

      <article class="panel" style="margin-top:14px">
        <p class="panel-kicker">FIVE WAVE TYPES TO KNOW</p>
        <h3>How swell, breakers, tsunamis and internal waves differ</h3>
        <div class="all-presets-table-wrap">
          <table class="all-presets-table wave-types-table">
            <caption class="sr-only">Wave types and how they differ</caption>
            <thead><tr><th scope="col">Type</th><th scope="col">What it is</th><th scope="col">Key fact</th></tr></thead>
            <tbody>
              <tr><td>Swell</td><td>Long, smooth waves that left a storm and travel across open ocean.</td><td>Long wavelength, long period; they travel far with little loss of energy.</td></tr>
              <tr><td>Spilling breaker</td><td>Breaks on a gentle shore. Foam spills down the front of the crest.</td><td>Gentle slope (here 6° or less) and lower steepness give up energy little by little.</td></tr>
              <tr><td>Plunging breaker</td><td>Breaks on a steeper shore. The crest curls over into a tube.</td><td>Medium slope (here 6–14°) and steeper waves make a curling lip.</td></tr>
              <tr><td>Tsunami</td><td>A very long wave pushed by a big undersea earthquake or landslide.</td><td>Huge wavelength; tiny and fast in deep water, then it rises steeply at the coast.</td></tr>
              <tr><td>Internal wave</td><td>A wave under the surface, along the border of two water layers of different density.</td><td>Can be large, but you hardly see it on the surface. Moves fast and mixes layers.</td></tr>
            </tbody>
          </table>
        </div>
        <p class="key-table-note" style="text-align:left;margin-top:8px">In this tank a very steep shore (above 14°) gives a surging breaker: the water just surges up the beach with no curling lip.</p>
      </article>
    </section>
  `;

  const CSS = `
    #waveRoot #waveCanvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    #waveRoot .wave-paddles { display: flex; flex-wrap: wrap; gap: 5px; }
    #waveRoot .wave-paddle-btn { flex: 1 1 auto; min-height: 32px; padding: 5px 8px; font-size: 11.5px; font-weight: 700; color: var(--ink); background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 9px; cursor: pointer; transition: transform 0.12s ease, background 0.12s ease; }
    #waveRoot .wave-paddle-btn:hover { transform: translate(-1px, -1px); box-shadow: 2px 2px 0 var(--ink); }
    #waveRoot .wave-paddle-btn.is-active { color: #FFF8EA; background: var(--ink); box-shadow: 2px 2px 0 var(--coral); }
    #waveRoot .status-strip--spilling, #waveRoot .status-strip--ideal { background: var(--lagoon-soft); }
    #waveRoot .status-strip--plunging { background: var(--coral-soft); }
    #waveRoot .status-strip--surging { background: var(--sun-soft); }
    #waveRoot .status-strip--cancelled { background: var(--kelp-soft); }
    #waveRoot .coral-chip[data-mode="spilling"] { background: var(--lagoon-soft); }
    #waveRoot .coral-chip[data-mode="plunging"] { background: var(--sun-soft); }
    #waveRoot .coral-chip[data-mode="plunging"] i { background: var(--sun); }
    #waveRoot .coral-chip[data-mode="surging"] { background: var(--coral-soft); }
    #waveRoot .coral-chip[data-mode="surging"] i { background: var(--coral); }
    #waveRoot .coral-chip[data-mode="cancelled"] { background: var(--kelp-soft); }
    #waveRoot .coral-chip[data-mode="cancelled"] i { background: var(--kelp); }
    #waveRoot .wave-swatch--height { background: #FF5E3A; }
    #waveRoot .wave-swatch--speed { background: #17A6A0; }
    #waveRoot .wave-types-table th:nth-child(2), #waveRoot .wave-types-table td:nth-child(2) { white-space: normal; text-align: left; }
    #waveRoot .wave-types-table th:nth-child(3), #waveRoot .wave-types-table td:nth-child(3) { white-space: normal; text-align: left; }
    #waveRoot .wave-types-table td { vertical-align: top; font-size: 11.5px; }
    @media (max-width: 980px) {
      #waveRoot .wave-paddles { flex-direction: column; }
    }
  `;

  function injectStyles() {
    if (document.getElementById('waveStyles')) return;
    const style = document.createElement('style');
    style.id = 'waveStyles';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  /* ------------------------------------------------------------------ */
  /* State helpers                                                      */
  /* ------------------------------------------------------------------ */

  function copy(obj) {
    const out = {};
    Object.keys(obj).forEach(function (k) { out[k] = obj[k]; });
    return out;
  }

  let el = {};
  const IDS = [
    'waveHeightRange', 'waveHeightNumber', 'waveHeightHint', 'waveFreqRange', 'waveFreqNumber',
    'wavePeriodHint', 'waveWindRange', 'waveWindNumber', 'waveWindHint', 'waveSlopeRange',
    'waveSlopeNumber', 'waveSlopeHint', 'wavePaddleState', 'waveSetupMain', 'waveSetupSub',
    'waveResetDialsBtn', 'waveRunBtn', 'waveRunLabel', 'waveResetBtn', 'waveShareBtn', 'waveShareStatus',
    'waveCanvas', 'waveStage', 'waveStatusChip', 'waveTimeReadout', 'waveBanner', 'waveBannerWord',
    'waveBannerSub', 'waveHudHint', 'wavePauseBtn', 'wavePauseIcon', 'waveBarPauseBtn', 'waveBarPauseIcon',
    'waveChip', 'waveChipText', 'waveHeightValue', 'waveAmpValue', 'waveLenValue', 'waveSpeedValue',
    'waveFreqValue', 'wavePowerValue', 'waveSteepValue', 'waveResultTime', 'waveLowTag', 'waveLowValue',
    'waveLowSub', 'waveStatusStrip', 'waveStatusIcon', 'waveStatusTitle', 'waveStatusSub', 'waveStatusBadge',
    'waveFactLen', 'waveFactSpeed', 'waveFactType', 'waveFactPoint', 'waveFactEnergy', 'waveFactPower',
    'waveResultsFoot', 'waveSaveBtn', 'waveSaveNote', 'waveChallengeGrid', 'waveClearBestsBtn',
    'waveImportBtn', 'waveDownloadBtn', 'waveClearBtn', 'waveImportInput', 'waveSavedMeta', 'waveSavedStatus',
    'waveSavedList', 'waveRunAllBtn', 'waveDropBtn', 'waveDropLabel', 'wavePresetNote', 'waveAllPresets',
    'waveAllPresetsBody', 'waveCompare', 'waveCompareHint', 'waveCmpHeightNow', 'waveCmpHeightPrev',
    'waveCmpLenNow', 'waveCmpLenPrev', 'waveCmpPowerNow', 'waveCmpPowerPrev', 'waveTimelineTitle',
    'waveTimelineStatus', 'waveTimelineCanvas', 'wavePreviousKey', 'waveReadoutHint', 'waveReadoutTime',
    'waveReadoutHeight', 'waveReadoutSpeed', 'waveReadoutSteep', 'waveReadoutDist', 'waveEventPaddle',
    'waveEventBreak', 'waveEventShore', 'waveEventType', 'waveKeyTableBody', 'waveEqResult', 'waveMathLen',
    'waveMathSpeed', 'waveMathSteep', 'waveMathEnergy', 'waveFormulaCompare', 'waveInterferenceLive'
  ];

  let scene = null;
  let ctxGraph = null;

  let dials = copy(DEFAULTS);
  let speed = 1;
  let state = 'ready'; // ready | running | paused | done
  let playing = false;
  let sim = null;
  let prevSim = null;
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
  let cursorT = null;
  let graphCanvas = null;
  let graphCtx = null;
  let graphLayout = { padL: 44, padR: 48, padT: 16, padB: 28, plotW: 10, plotH: 10, tMax: 10 };

  /* ------------------------------------------------------------------ */
  /* Dial helpers                                                       */
  /* ------------------------------------------------------------------ */

  function clampDial(key, raw) {
    const d = DIAL_DEFS[key];
    const n = Number(raw);
    if (!isFinite(n)) return dials[key];
    const v = Math.min(d.max, Math.max(d.min, Math.round((n - d.min) / d.step) * d.step + d.min));
    return Number(v.toFixed(d.decimals));
  }

  function formatDial(key, value) {
    return qf(value, DIAL_DEFS[key].decimals);
  }

  function syncDialsUI() {
    DIAL_KEYS.forEach(function (key) {
      const def = DIAL_DEFS[key];
      const range = el[def.id + 'Range'];
      const num = el[def.id + 'Number'];
      if (range) range.value = String(dials[key]);
      if (num) num.value = formatDial(key, dials[key]);
    });
    updatePaddlesUI();
  }

  function updatePaddlesUI() {
    const btns = root.querySelectorAll('.wave-paddle-btn');
    for (let i = 0; i < btns.length; i++) {
      const on = btns[i].getAttribute('data-paddles') === dials.paddles;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (el.wavePaddleState) {
      el.wavePaddleState.textContent = dials.paddles === 'one' ? '1 paddle' : dials.paddles === 'constructive' ? '2 in step' : '2 out of step';
    }
  }

  function applyDial(key, raw) {
    const next = clampDial(key, raw);
    if (next === dials[key]) {
      syncDialsUI();
      return;
    }
    dials = copy(dials);
    dials[key] = next;
    syncDialsUI();
    activePreset = null;
    updatePresetButtons();
    resetToReady();
    el.wavePresetNote.textContent = DEFAULT_PRESET_NOTE;
  }

  function bindDial(key) {
    const def = DIAL_DEFS[key];
    const range = el[def.id + 'Range'];
    const num = el[def.id + 'Number'];
    if (range) range.addEventListener('input', function () { applyDial(key, range.value); });
    if (num) {
      function commit() {
        const next = clampDial(key, num.value);
        num.value = formatDial(key, next);
        if (next !== dials[key]) applyDial(key, next);
      }
      num.addEventListener('change', commit);
      num.addEventListener('blur', commit);
      num.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
      });
    }
  }

  function setPaddles(value) {
    if (PADDLES.indexOf(value) === -1 || value === dials.paddles) return;
    dials = copy(dials);
    dials.paddles = value;
    updatePaddlesUI();
    activePreset = null;
    updatePresetButtons();
    resetToReady();
    el.wavePresetNote.textContent = DEFAULT_PRESET_NOTE;
  }

  /* ------------------------------------------------------------------ */
  /* Texts + learn                                                      */
  /* ------------------------------------------------------------------ */

  function pointText(point, breakX) {
    if (point === 'cancelled') return 'cancels before the shore';
    if (point === 'paddle') return 'breaks at the paddle';
    if (point === 'early') return 'breaks early, ' + qf(breakX == null ? 0 : breakX, 0) + ' m from the paddle';
    return 'breaks at the shore';
  }

  function breakPointNote(ideal) {
    if (ideal.breakPoint === 'early') return ' Steepness H ÷ λ reaches 1/7 before the shore, so it breaks early.';
    if (ideal.breakPoint === 'paddle') return ' Steepness H ÷ λ is already above 1/7, so it breaks at once.';
    return '';
  }

  function idealCopy(ideal) {
    const h = qf(ideal.breakerHeight, 2) + ' m';
    const slope = qf(dials.slope, 1) + '°';
    let title;
    let sub;
    if (ideal.breakerType === 'plunging') {
      title = 'Ideal: plunging breaker';
      sub = 'Breaks at the shore at ' + h + ' on a ' + slope + ' slope. The lip curls over.';
    } else if (ideal.breakerType === 'surging') {
      title = 'Ideal: surging breaker';
      sub = 'Surges up the steep ' + slope + ' beach at ' + h + '. No curling lip.';
    } else {
      title = 'Ideal: spilling breaker';
      sub = 'Breaks at the shore at ' + h + ' on a gentle ' + slope + ' beach.';
    }
    return { icon: ideal.breakerType === 'surging' ? '↑' : '≈', title: title, sub: sub + breakPointNote(ideal) };
  }

  function doneCopy(run) {
    const h = qf(run.breakerHeight, 2) + ' m';
    const slope = qf(run.params.slope, 1) + '°';
    if (run.breakerType === 'cancelled') {
      return {
        icon: '✕',
        title: 'Waves cancelled at the crossing',
        sub: 'Crest met trough. Only a ' + h + ' ripple reached the beach.'
      };
    }
    if (run.breakerType === 'surging') {
      return {
        icon: '↑',
        title: 'Surging breaker at ' + h,
        sub: 'No curling lip: the wave surges up the steep ' + slope + ' beach.'
      };
    }
    if (run.breakerType === 'plunging') {
      return {
        icon: '!',
        title: 'Plunging breaker at ' + h,
        sub: 'The crest curls over into a tube on the ' + slope + ' shore.'
      };
    }
    return {
      icon: '≈',
      title: 'Spilling breaker at ' + h,
      sub: 'Foam spills down the gentle ' + slope + ' shore.'
    };
  }

  function updateLearn(ideal, run) {
    const f = ideal.frequency;
    const lambda = ideal.wavelength;
    const v = ideal.speed;
    el.waveEqResult.textContent = 'v = ' + qf(v, 1) + ' m/s · λ = ' + qf(lambda, 0) + ' m';
    el.waveMathLen.textContent = 'λ = 9.81 ÷ (2π × ' + qf(f, 3) + '²) = ' + qf(lambda, 1) + ' m';
    el.waveMathSpeed.textContent = 'v = ' + qf(f, 3) + ' × ' + qf(lambda, 1) + ' = ' + qf(v, 1) + ' m/s';
    el.waveMathSteep.textContent = 'H ÷ λ = ' + qf(dials.height, 1) + ' ÷ ' + qf(lambda, 1) + ' = '
      + (dials.height / lambda).toFixed(3) + ' · ' + P.BREAKER_NAME[ideal.breakerType].toLowerCase()
      + ' on a ' + qf(dials.slope, 1) + '° shore';
    el.waveMathEnergy.textContent = 'A = ' + qf(dials.height / 2, 2) + ' m → E = ½ × 1025 × 9.81 × A² = '
      + qf(ideal.energyDensity / 1000, 2) + ' kJ/m² · flux = E × v ÷ 2 = ' + qf(ideal.energyFlux / 1000, 1) + ' kW/m';

    if (state === 'done' && sim) {
      const gap = sim.breakerHeight - sim.ideal.breakerHeight;
      let gapText;
      if (gap > 0.02) gapText = 'measured is ' + qf(gap, 2) + ' m above ideal';
      else if (gap < -0.02) gapText = 'measured is ' + qf(-gap, 2) + ' m below ideal';
      else gapText = 'they match';
      el.waveFormulaCompare.textContent = 'Ideal breaker height: ' + qf(sim.ideal.breakerHeight, 2) + ' m. Measured: '
        + qf(sim.breakerHeight, 2) + ' m — ' + gapText + '.';
    } else {
      el.waveFormulaCompare.textContent = 'Ideal breaker height: ' + qf(ideal.breakerHeight, 2) + ' m. Send a wave to compare it with the measured breaker.';
    }

    let liveText;
    if (dials.paddles === 'constructive') liveText = 'Two paddles in step now: crests meet crests and add (constructive interference). Model factor ×1.60.';
    else if (dials.paddles === 'destructive') liveText = 'Two paddles out of step now: crest meets trough and cancels (destructive interference). Model factor ×0.15.';
    else liveText = 'One paddle now: a single wave. Switch to two paddles in step or out of step to see interference.';
    el.waveInterferenceLive.textContent = liveText;
  }

  function updateDialHints(ideal) {
    el.waveHeightHint.textContent = qf(dials.height / 2, 2) + ' m';
    el.wavePeriodHint.textContent = qf(1 / dials.frequency, 2) + ' s';
    el.waveWindHint.textContent = qf(P.windFactor(dials.wind), 2) + '×';
    el.waveSlopeHint.textContent = ideal.breakerType;
    el.waveSetupMain.textContent = qf(dials.height, 1) + ' m wave · ' + qf(dials.frequency, 3) + ' Hz · '
      + P.BREAKER_NAME[ideal.breakerType].toLowerCase() + '.';
    let sub = 'Wavelength ' + qf(ideal.wavelength, 0) + ' m · speed ' + qf(ideal.speed, 1)
      + ' m/s · ideal breaker height ' + qf(ideal.breakerHeight, 2) + ' m.';
    if (dials.paddles === 'one') sub += dials.wind > 0 ? ' Wind adds ×' + qf(P.windFactor(dials.wind), 2) + ' height.' : ' Calm wind: no wind gain.';
    else if (dials.paddles === 'constructive') sub += ' Twin paddles in step: ×1.60 height.';
    else sub += ' Twin paddles out of step cancel the wave.';
    el.waveSetupSub.textContent = sub;
  }

  /* ------------------------------------------------------------------ */
  /* Ready state                                                        */
  /* ------------------------------------------------------------------ */

  function updateReadyUI() {
    const ideal = P.computeIdeal(dials);
    const strip = idealCopy(ideal);

    updateDialHints(ideal);
    updateLearn(ideal, null);

    el.waveHeightValue.textContent = qf(dials.height, 1);
    el.waveAmpValue.textContent = qf(dials.height / 2, 2) + ' m';
    el.waveLenValue.textContent = qf(ideal.wavelength, 0) + ' m';
    el.waveSpeedValue.textContent = qf(ideal.speed, 1);
    el.waveFreqValue.textContent = qf(dials.frequency, 3);
    el.wavePowerValue.textContent = qf(ideal.energyFlux / 1000, 1);
    el.waveSteepValue.textContent = (dials.height / ideal.wavelength).toFixed(3);
    el.waveChip.setAttribute('data-mode', 'spilling');
    el.waveChipText.textContent = 'SWELL';

    el.waveResultTime.textContent = 'Not sent yet';
    el.waveLowTag.textContent = 'PREDICTED';
    el.waveLowTag.className = 'tag tag--predicted';
    el.waveLowValue.textContent = qf(ideal.breakerHeight, 2);
    el.waveLowSub.textContent = 'ideal estimate · no wind, one paddle';
    el.waveStatusStrip.className = 'status-strip status-strip--' + ideal.breakerType;
    el.waveStatusIcon.textContent = strip.icon;
    el.waveStatusTitle.textContent = strip.title;
    el.waveStatusSub.textContent = strip.sub;
    el.waveStatusBadge.textContent = 'IDEAL';
    el.waveFactLen.textContent = qf(ideal.wavelength, 1) + ' m';
    el.waveFactSpeed.textContent = qf(ideal.speed, 1) + ' m/s';
    el.waveFactType.textContent = P.BREAKER_NAME[ideal.breakerType];
    el.waveFactPoint.textContent = ideal.breakPoint === 'early' ? 'Early, before shore' : ideal.breakPoint === 'paddle' ? 'At the paddle' : 'At the shore';
    el.waveFactEnergy.textContent = qf(ideal.energyDensity / 1000, 2) + ' kJ/m²';
    el.waveFactPower.textContent = qf(ideal.energyFlux / 1000, 1) + ' kW/m';
    el.waveResultsFoot.textContent = 'Change a dial to update the prediction.';
    el.waveSaveBtn.disabled = true;
    el.waveSaveNote.textContent = 'Finish a wave to save the result.';
    el.waveSaveNote.className = 'result-save-note';

    el.waveTimeReadout.textContent = '0.0';
    el.waveRunLabel.textContent = 'Send a wave';
    el.waveDropLabel.textContent = 'Send this wave';
  }

  function resetTimelineReady() {
    el.waveTimelineStatus.textContent = 'READY';
    el.waveTimelineStatus.setAttribute('data-mode', 'ready');
    el.waveEventPaddle.textContent = '0.0 s';
    el.waveEventBreak.textContent = '—';
    el.waveEventShore.textContent = '—';
    el.waveEventType.textContent = '—';
    ['break', 'shore'].forEach(function (name) {
      const node = root.querySelector('.event-key[data-wave-event="' + name + '"]');
      if (node) node.classList.remove('is-reached');
    });
    el.wavePreviousKey.hidden = true;
    el.waveKeyTableBody.innerHTML = '<tr><td colspan="5">Send a wave to fill the numbers at key moments.</td></tr>';
    clearReadout();
  }

  function clearReadout() {
    el.waveReadoutTime.textContent = '—';
    el.waveReadoutHeight.textContent = '—';
    el.waveReadoutSpeed.textContent = '—';
    el.waveReadoutSteep.textContent = '—';
    el.waveReadoutDist.textContent = '—';
    cursorT = null;
  }

  function clearBanner() {
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = null;
    el.waveBanner.hidden = true;
  }

  function resetToReady() {
    state = 'ready';
    playing = false;
    sim = null;
    playT = 0;
    anchorT = 0;
    challengeAttempt = null;
    clearBanner();
    updateReadyUI();
    updateHudState();
    updateControlIcons();
    renderChallenges();
    resetTimelineReady();
    el.waveCompare.hidden = true;
    drawGraph();
  }

  /* ------------------------------------------------------------------ */
  /* Run: start, advance, finish                                        */
  /* ------------------------------------------------------------------ */

  function startRun() {
    prevSim = lastCompleted;
    sim = P.simulate(copy(dials));
    state = 'running';
    playing = true;
    playT = 0;
    anchorT = 0;
    startedAt = performance.now();
    challengeAttempt = null;

    clearBanner();
    el.waveSaveBtn.disabled = true;
    el.waveSaveNote.textContent = 'Finish the wave to save the result.';
    el.waveSaveNote.className = 'result-save-note';
    el.waveRunLabel.textContent = 'Restart wave';
    el.waveDropLabel.textContent = 'Restart wave';
    el.waveResultTime.textContent = 'Running…';
    el.waveCompare.hidden = true;
    el.wavePreviousKey.hidden = !prevSim;

    updateControlIcons();
    updateHudState();
    setTimelineStatus('RUNNING', 'running');
    renderChallenges();
    updateLiveSample(P.sampleAt(sim, 0));
    el.waveLowTag.textContent = 'MEASURED';
    el.waveLowTag.className = 'tag tag--measured';
    el.waveLowValue.textContent = qf(dials.height, 2);
    el.waveLowSub.textContent = 'wave height now · ideal breaker ' + qf(sim.ideal.breakerHeight, 2) + ' m';

    if (activeChallenge) el.wavePresetNote.textContent = activeChallenge.name + ': send the whole wave to score this challenge.';
    else el.wavePresetNote.textContent = 'Sending the wave…';
  }

  function advance(now) {
    if (state !== 'running' || !playing || !sim) return;
    const elapsed = ((now - startedAt) / 1000) * speed;
    playT = anchorT + (elapsed / PLAY_SECONDS) * sim.arrivalTime;
    if (playT >= sim.arrivalTime) {
      playT = sim.arrivalTime;
      finishRun();
      return;
    }
    const sample = P.sampleAt(sim, playT);
    updateLiveSample(sample);
    el.waveTimeReadout.textContent = qf(playT, 1);
    el.waveHudHint.textContent = 'T+ ' + qf(playT, 1) + ' s · height ' + qf(sample.height, 2) + ' m · ' + qf(P.TANK_LENGTH - sample.x, 0) + ' m to shore';
    drawGraph();
  }

  function finishRun() {
    playing = false;
    state = 'done';
    playT = sim.arrivalTime;
    const last = sim.samples[sim.samples.length - 1];
    updateLiveSample(last);
    updateControlIcons();
    updateHudState();
    updateResultsDone();
    updateLearn(P.computeIdeal(dials), last);
    setTimelineStatus('FINISHED', 'done');
    updateKeyMoments();
    updateCompare();

    if (activeChallenge) {
      const res = activeChallenge.evaluate(sim);
      challengeAttempt = { challengeId: activeChallenge.id, title: activeChallenge.name, passed: res.passed, text: res.text };
      recordBest(activeChallenge.id, res.passed, res.text);
      if (res.passed && Lab && Lab.recordAnswer) {
        const lineMap = { spilling: ['wave-basics'], plunging: ['wave-basics'], double: ['wave-energy'] };
        (lineMap[activeChallenge.id] || []).forEach(function (id) { Lab.recordAnswer(id, true); });
      }
      renderChallenges();
      el.wavePresetNote.textContent = activeChallenge.name + ': ' + (res.passed ? 'PASS' : 'MISS') + ' — ' + res.text;
    } else {
      el.wavePresetNote.textContent = 'Wave finished. Change a dial or switch preset to keep this run for comparison.';
    }

    lastCompleted = sim;
    el.waveSaveBtn.disabled = false;
    el.waveSaveNote.textContent = 'Result ready. Choose Save this wave to keep a copy.';
    el.waveSaveNote.className = 'result-save-note';
    el.waveRunLabel.textContent = 'Send again';
    el.waveDropLabel.textContent = 'Send this wave';

    Lab.markVisited('wave', challengeAttempt && challengeAttempt.passed ? { challenge: true } : undefined);
    showBanner(sim);
  }

  function showBanner(run) {
    if (bannerTimer) clearTimeout(bannerTimer);
    let word;
    let sub;
    if (run.breakerType === 'cancelled') {
      word = 'CANCELLED!';
      sub = 'Two paddles out of step cancelled the wave. Only a small ripple reached the beach.';
    } else if (run.breakerType === 'plunging') {
      word = 'PLUNGING!';
      sub = 'The crest curled over into a tube on the ' + qf(run.params.slope, 1) + '° shore.';
    } else if (run.breakerType === 'surging') {
      word = 'SURGING!';
      sub = 'The wave surged up the steep ' + qf(run.params.slope, 1) + '° beach with no curling lip.';
    } else {
      word = 'SPILLING!';
      sub = 'Foam spilled down the gentle ' + qf(run.params.slope, 1) + '° shore.';
    }
    el.waveBanner.hidden = false;
    el.waveBanner.setAttribute('data-status', run.breakerType);
    el.waveBannerWord.textContent = word;
    el.waveBannerSub.textContent = sub;
    bannerTimer = setTimeout(function () {
      el.waveBanner.hidden = true;
      bannerTimer = null;
    }, 3200);
  }

  function updateResultsDone() {
    const ideal = sim.ideal;
    const copyRes = doneCopy(sim);
    el.waveResultTime.textContent = 'Breaks at ' + (sim.breakTime == null ? 'the crossing' : 'T+ ' + qf(sim.breakTime, 1) + ' s');
    el.waveLowTag.textContent = 'MEASURED';
    el.waveLowTag.className = 'tag tag--measured';
    el.waveLowValue.textContent = qf(sim.breakerHeight, 2);
    el.waveLowSub.textContent = 'measured, ' + pointText(sim.breakPoint, sim.breakX) + ' · ideal was ' + qf(ideal.breakerHeight, 2) + ' m';
    el.waveStatusStrip.className = 'status-strip status-strip--' + sim.breakerType;
    el.waveStatusIcon.textContent = copyRes.icon;
    el.waveStatusTitle.textContent = copyRes.title;
    el.waveStatusSub.textContent = copyRes.sub;
    el.waveStatusBadge.textContent = 'MEASURED';

    el.waveFactLen.textContent = qf(sim.wavelength, 1) + ' m';
    el.waveFactSpeed.textContent = qf(sim.speed, 1) + ' m/s';
    el.waveFactType.textContent = P.BREAKER_NAME[sim.breakerType];
    el.waveFactPoint.textContent = sim.breakPoint === 'early' ? 'Early, ' + qf(sim.breakX, 0) + ' m out'
      : sim.breakPoint === 'paddle' ? 'At the paddle'
        : sim.breakPoint === 'cancelled' ? 'Cancelled before shore' : 'At the shore';
    el.waveFactEnergy.textContent = qf(sim.energyDensity / 1000, 2) + ' kJ/m²';
    el.waveFactPower.textContent = qf(sim.energyFlux / 1000, 1) + ' kW/m';

    const gap = sim.breakerHeight - ideal.breakerHeight;
    if (gap > 0.02) {
      el.waveResultsFoot.textContent = 'Wind and extra paddles added energy: measured breaker height is ' + qf(gap, 2) + ' m above the ideal rule.';
    } else if (gap < -0.02) {
      el.waveResultsFoot.textContent = 'Wave cancellation removed energy: measured breaker height is ' + qf(-gap, 2) + ' m below the ideal rule.';
    } else {
      el.waveResultsFoot.textContent = 'Measured breaker height matches the ideal rule: wind is calm and one paddle is on.';
    }
  }

  function updateLiveSample(sample) {
    if (!sample) return;
    const run = sim;
    if (run && state !== 'ready') {
      el.waveHeightValue.textContent = qf(sample.height, 2);
      el.waveSteepValue.textContent = sample.steepness.toFixed(3);
      el.waveLowValue.textContent = qf(sample.height, 2);
      el.waveLowSub.textContent = 'wave height now · ideal breaker ' + qf(run.ideal.breakerHeight, 2) + ' m';
      let mode = 'spilling';
      let text = 'SWELL';
      if (state === 'done' || sample.broken) {
        mode = run.breakerType;
        text = P.BREAKER_LABEL[run.breakerType];
      }
      el.waveChip.setAttribute('data-mode', mode);
      el.waveChipText.textContent = text;
      el.waveTimeReadout.textContent = qf(sample.t, 1);
    }
    el.waveAmpValue.textContent = qf(dials.height / 2, 2) + ' m';
    el.waveLenValue.textContent = qf(run ? run.wavelength : P.wavelength(dials.frequency), 0) + ' m';
    el.waveSpeedValue.textContent = qf(run ? run.speed : P.waveSpeed(dials.frequency), 1);
    el.waveFreqValue.textContent = qf(run ? run.frequency : dials.frequency, 3);
    el.wavePowerValue.textContent = qf((run ? run.energyFlux : P.computeIdeal(dials).energyFlux) / 1000, 1);
  }

  /* ------------------------------------------------------------------ */
  /* Playback + HUD                                                     */
  /* ------------------------------------------------------------------ */

  function updateControlIcons() {
    const running = state === 'running';
    const icon = running ? ICON_PAUSE : ICON_PLAY;
    if (el.wavePauseIcon) el.wavePauseIcon.innerHTML = icon;
    if (el.waveBarPauseIcon) el.waveBarPauseIcon.innerHTML = icon;
    const label = running ? 'Pause the wave' : state === 'paused' ? 'Continue the wave' : state === 'done' ? 'Send the wave again' : 'Start the wave';
    if (el.wavePauseBtn) el.wavePauseBtn.setAttribute('aria-label', label);
    if (el.waveBarPauseBtn) el.waveBarPauseBtn.setAttribute('aria-label', label);
  }

  function updateSpeedUI() {
    const buttons = root.querySelectorAll('.speed-btn');
    for (let i = 0; i < buttons.length; i++) {
      const on = Number(buttons[i].getAttribute('data-speed')) === speed;
      buttons[i].classList.toggle('is-active', on);
      buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function updateHudState() {
    const chip = el.waveStatusChip;
    if (state === 'ready') {
      chip.setAttribute('data-mode', 'ready');
      chip.textContent = 'READY';
      el.waveHudHint.textContent = 'Press Send a wave to start';
    } else if (state === 'running') {
      chip.setAttribute('data-mode', 'running');
      chip.textContent = 'RUNNING';
    } else if (state === 'paused') {
      chip.setAttribute('data-mode', 'paused');
      chip.textContent = 'PAUSED';
      el.waveHudHint.textContent = 'Paused · press play to continue';
    } else if (state === 'done') {
      chip.setAttribute('data-mode', 'done');
      chip.textContent = 'FINISHED';
      if (sim) el.waveHudHint.textContent = 'Wave finished · ' + P.BREAKER_NAME[sim.breakerType].toLowerCase();
    }
  }

  function setTimelineStatus(text, mode) {
    el.waveTimelineStatus.textContent = text;
    el.waveTimelineStatus.setAttribute('data-mode', mode);
  }

  function togglePlay() {
    if (state === 'ready' || state === 'done') { startRun(); return; }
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
    el.wavePresetNote.textContent = DEFAULT_PRESET_NOTE;
  }

  /* ------------------------------------------------------------------ */
  /* Timeline graph                                                     */
  /* ------------------------------------------------------------------ */

  function niceMax(value) {
    if (!(value > 0)) return 1;
    const exp = Math.floor(Math.log10(value));
    const base = Math.pow(10, exp);
    const f = value / base;
    let n;
    if (f <= 1) n = 1;
    else if (f <= 2) n = 2;
    else if (f <= 2.5) n = 2.5;
    else if (f <= 5) n = 5;
    else n = 10;
    return n * base;
  }

  function graphTimeAtX(clientX) {
    if (!graphCanvas) return 0;
    const rect = graphCanvas.getBoundingClientRect();
    if (!rect.width) return 0;
    const x = clientX - rect.left;
    const ratio = P.clamp((x - graphLayout.padL) / graphLayout.plotW, 0, 1);
    const tMax = sim ? sim.arrivalTime : 1;
    return ratio * tMax;
  }

  function graphSampleAt(time) {
    if (!sim) return null;
    return P.sampleAt(sim, P.clamp(time, 0, sim.arrivalTime));
  }

  function updateReadoutFromCursor() {
    if (!sim || cursorT == null) {
      clearReadout();
      return;
    }
    const s = P.sampleAt(sim, cursorT);
    el.waveReadoutTime.textContent = qf(cursorT, 1) + ' s';
    el.waveReadoutHeight.textContent = qf(s.height, 2) + ' m';
    el.waveReadoutSpeed.textContent = qf(s.speed, 1) + ' m/s';
    el.waveReadoutSteep.textContent = s.steepness.toFixed(3);
    el.waveReadoutDist.textContent = qf(P.TANK_LENGTH - s.x, 0) + ' m';
  }

  function drawGraph() {
    if (!graphCtx) return;
    const canvas = graphCanvas;
    const ctx = graphCtx;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const padL = w < 520 ? 36 : 44;
    const padR = w < 520 ? 38 : 48;
    const padT = 16;
    const padB = 34;
    const plotW = Math.max(10, w - padL - padR);
    const plotH = Math.max(10, h - padT - padB);
    const x1 = padL + plotW;
    const y1 = padT + plotH;

    if (!sim) {
      graphLayout = { padL: padL, padR: padR, padT: padT, padB: padB, plotW: plotW, plotH: plotH };
      ctx.fillStyle = '#5C6F79';
      ctx.font = '500 12px "DM Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Send a wave to draw the timeline.', padL + plotW / 2, padT + plotH / 2 - 6);
      ctx.font = '500 10.5px "Space Grotesk", Arial, sans-serif';
      ctx.fillText('Wave height and speed will appear here as it crosses the tank.', padL + plotW / 2, padT + plotH / 2 + 13);
      ctx.textAlign = 'left';
      return;
    }

    const tMax = sim.arrivalTime;
    let maxH = 0;
    let maxV = 0;
    sim.samples.forEach(function (s) { if (s.height > maxH) maxH = s.height; if (s.speed > maxV) maxV = s.speed; });
    const hMax = niceMax(Math.max(maxH, 0.5) * 1.05);
    const vMax = niceMax(Math.max(maxV, 1) * 1.05);
    graphLayout = { padL: padL, padR: padR, padT: padT, padB: padB, plotW: plotW, plotH: plotH, tMax: tMax };

    function xFor(t) { return padL + P.clamp(t / tMax, 0, 1) * plotW; }
    function yForH(v) { return y1 - P.clamp(v, 0, hMax) / hMax * plotH; }
    function yForV(v) { return y1 - P.clamp(v, 0, vMax) / vMax * plotH; }

    // background
    ctx.fillStyle = 'rgba(255, 253, 246, 0.6)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(padL, padT, plotW, plotH, 8); else ctx.rect(padL, padT, plotW, plotH);
    ctx.fill();

    // horizontal grid + left labels (height)
    ctx.font = '500 9.5px "DM Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 2; i++) {
      const v = hMax * i / 2;
      const y = yForH(v);
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.10)';
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(x1, y); ctx.stroke();
      ctx.fillStyle = '#5C6F79';
      ctx.textAlign = 'right';
      ctx.fillText(qf(v, v >= 10 ? 0 : 1), padL - 6, y);
    }
    // right labels (speed)
    ctx.textAlign = 'left';
    for (let i = 0; i <= 2; i++) {
      const v = vMax * i / 2;
      ctx.fillStyle = '#5C6F79';
      ctx.fillText(qf(v, v >= 10 ? 0 : 1), x1 + 7, yForV(v));
    }
    // axis titles
    ctx.font = '500 8.5px "DM Mono", ui-monospace, monospace';
    ctx.fillStyle = '#5C6F79';
    ctx.textAlign = 'left';
    ctx.fillText('m', 6, padT - 4);
    ctx.fillText('SECONDS', 6, y1 + 26);
    ctx.textAlign = 'right';
    ctx.fillText('m/s', w - 6, y1 + 26);

    // vertical grid + time labels
    ctx.textAlign = 'center';
    for (let i = 0; i <= 4; i++) {
      const t = tMax * i / 4;
      const x = xFor(t);
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.10)';
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, y1); ctx.stroke();
      ctx.fillStyle = '#5C6F79';
      ctx.fillText(qf(t, 0), x, y1 + 13);
    }

    function drawLine(samples, yFn, key, color, width, dashed) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const x = xFor(samples[i].t);
        const y = yFn(samples[i][key]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (dashed) ctx.setLineDash(dashed);
      ctx.stroke();
      ctx.restore();
    }

    // previous run faint
    if (prevSim) {
      drawLine(prevSim.samples, yForH, 'height', '#9AA3A8', 1.5, [4, 4]);
      drawLine(prevSim.samples, yForV, 'speed', '#9AA3A8', 1.4, [4, 4]);
    }

    // area under height
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(xFor(0), y1);
    sim.samples.forEach(function (s) { ctx.lineTo(xFor(s.t), yForH(s.height)); });
    ctx.lineTo(xFor(tMax), y1);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, padT, 0, y1);
    grad.addColorStop(0, 'rgba(255, 94, 58, 0.22)');
    grad.addColorStop(1, 'rgba(255, 94, 58, 0.03)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    drawLine(sim.samples, yForV, 'speed', '#17A6A0', 2.2, null);
    drawLine(sim.samples, yForH, 'height', '#FF5E3A', 2.8, null);

    // breaker marker
    if (sim.breakTime != null) {
      const bx = xFor(sim.breakTime);
      ctx.save();
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(bx, padT); ctx.lineTo(bx, y1); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#0E2A3A';
      ctx.font = '500 8.5px "DM Mono", ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(sim.breakerType === 'cancelled' ? 'CANCELS' : 'BREAKS', Math.min(bx + 4, x1 - 40), padT + 9);
    }

    // playhead
    if (state !== 'ready' && (playT > 0.01 || state === 'done')) {
      const pT = state === 'done' ? tMax : P.clamp(playT, 0, tMax);
      const px = xFor(pT);
      const s = P.sampleAt(sim, pT);
      ctx.save();
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px, padT); ctx.lineTo(px, y1); ctx.stroke();
      circleDot(px, yForH(s.height), 4.5, '#FF5E3A');
      ctx.restore();
    }

    // cursor
    if (cursorT != null) {
      const cx = xFor(cursorT);
      const s = P.sampleAt(sim, cursorT);
      ctx.save();
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx, padT); ctx.lineTo(cx, y1); ctx.stroke();
      circleDot(cx, yForH(s.height), 4, '#FF5E3A');
      circleDot(cx, yForV(s.speed), 3.6, '#17A6A0');
      ctx.restore();
    }
  }

  function circleDot(x, y, r, color) {
    if (!graphCtx) return;
    graphCtx.beginPath();
    graphCtx.arc(x, y, r, 0, Math.PI * 2);
    graphCtx.fillStyle = color;
    graphCtx.fill();
    graphCtx.strokeStyle = '#FFFDF6';
    graphCtx.lineWidth = 1.5;
    graphCtx.stroke();
  }

  function bindGraph() {
    if (!graphCanvas) return;
    graphCanvas.addEventListener('pointermove', function (ev) {
      if (!sim) return;
      cursorT = graphTimeAtX(ev.clientX);
      updateReadoutFromCursor();
      drawGraph();
    });
    graphCanvas.addEventListener('pointerdown', function (ev) {
      if (!sim) return;
      cursorT = graphTimeAtX(ev.clientX);
      updateReadoutFromCursor();
      drawGraph();
    });
    graphCanvas.addEventListener('pointerleave', function () {
      if (cursorT == null) return;
      clearReadout();
      drawGraph();
    });
  }

  function updateKeyMoments() {
    if (!sim) return;
    const rows = [];
    function push(label, s, highlight) { rows.push({ label: label, s: s, highlight: !!highlight }); }
    push('Leaves paddle', sim.samples[0], false);
    if (sim.breakTime != null) {
      push('Breaks', P.sampleAt(sim, sim.breakTime), true);
    }
    push('Reaches shore', sim.samples[sim.samples.length - 1], sim.breakTime == null);

    el.waveKeyTableBody.innerHTML = '';
    rows.forEach(function (row) {
      const tr = document.createElement('tr');
      if (row.highlight) tr.className = 'is-highlight';
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = row.label + ' · T+ ' + qf(row.s.t, 1) + ' s';
      tr.appendChild(th);
      [qf(row.s.height, 2) + ' m', row.s.steepness.toFixed(3), qf(row.s.speed, 1) + ' m/s', qf(P.TANK_LENGTH - row.s.x, 0) + ' m'].forEach(function (txt) {
        const td = document.createElement('td');
        td.textContent = txt;
        tr.appendChild(td);
      });
      el.waveKeyTableBody.appendChild(tr);
    });

    el.waveEventPaddle.textContent = '0.0 s';
    el.waveEventBreak.textContent = sim.breakTime != null ? 'T+ ' + qf(sim.breakTime, 1) + ' s' : '—';
    el.waveEventShore.textContent = 'T+ ' + qf(sim.arrivalTime, 1) + ' s';
    el.waveEventType.textContent = P.BREAKER_NAME[sim.breakerType];
    setWaveEventReached('paddle', true);
    setWaveEventReached('break', sim.breakTime != null);
    setWaveEventReached('shore', true);
  }

  function setWaveEventReached(name, on) {
    const node = root.querySelector('.event-key[data-wave-event="' + name + '"]');
    if (node) node.classList.toggle('is-reached', !!on);
  }

  function updateCompare() {
    if (!sim) return;
    el.waveCmpHeightNow.textContent = qf(sim.breakerHeight, 2) + ' m';
    el.waveCmpLenNow.textContent = qf(sim.wavelength, 1) + ' m';
    el.waveCmpPowerNow.textContent = qf(sim.energyFlux / 1000, 1) + ' kW/m';
    if (prevSim) {
      el.waveCmpHeightPrev.textContent = qf(prevSim.breakerHeight, 2) + ' m';
      el.waveCmpLenPrev.textContent = qf(prevSim.wavelength, 1) + ' m';
      el.waveCmpPowerPrev.textContent = qf(prevSim.energyFlux / 1000, 1) + ' kW/m';
      el.waveCompareHint.textContent = 'Compared with your previous finished wave.';
    } else {
      el.waveCmpHeightPrev.textContent = '—';
      el.waveCmpLenPrev.textContent = '—';
      el.waveCmpPowerPrev.textContent = '—';
      el.waveCompareHint.textContent = 'No earlier wave yet. This wave is the one to compare with next time.';
    }
    el.waveCompare.hidden = false;
  }

  /* ------------------------------------------------------------------ */
  /* Presets                                                            */
  /* ------------------------------------------------------------------ */

  function updatePresetButtons() {
    const buttons = root.querySelectorAll('.preset-btn[data-preset]');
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
    syncDialsUI();
    updatePresetButtons();
    resetToReady();
    el.wavePresetNote.textContent = preset.name + ': ' + preset.note;
  }

  function runAllPresets() {
    el.waveAllPresets.hidden = false;
    el.waveAllPresetsBody.innerHTML = '';
    PRESETS.forEach(function (preset) {
      const run = P.simulate(preset.rig);
      const tr = document.createElement('tr');
      const cells = [
        preset.name,
        qf(run.breakerHeight, 2),
        qf(run.ideal.breakerHeight, 2),
        P.BREAKER_NAME[run.breakerType],
        qf(run.wavelength, 0),
        qf(run.speed, 1),
        qf(run.energyFlux / 1000, 1)
      ];
      cells.forEach(function (txt, idx) {
        const td = document.createElement('td');
        if (idx === 3) {
          const pill = document.createElement('span');
          pill.className = 'status-pill status-pill--' + (run.breakerType === 'cancelled' ? 'stressed' : run.breakerType === 'plunging' ? 'bleached' : 'thriving');
          pill.textContent = txt;
          td.appendChild(pill);
        } else {
          td.textContent = txt;
        }
        tr.appendChild(td);
      });
      el.waveAllPresetsBody.appendChild(tr);
    });
    el.wavePresetNote.textContent = 'All presets compared below. Pick a preset and press Send this wave to watch one.';
  }

  /* ------------------------------------------------------------------ */
  /* Challenges                                                         */
  /* ------------------------------------------------------------------ */

  function loadChallenge(ch) {
    activeChallenge = ch;
    activePreset = null;
    dials = copy(ch.rig);
    syncDialsUI();
    updatePresetButtons();
    resetToReady();
    el.wavePresetNote.textContent = ch.name + ' rig loaded. Tune the dials if you like, then press Send a wave.';
    const stage = el.waveStage;
    if (stage && stage.scrollIntoView) stage.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'center' });
  }

  function recordBest(challengeId, passed, text) {
    const cur = bests[challengeId];
    if (cur && cur.passed && !passed) return;
    bests[challengeId] = { passed: !!passed, text: text, at: new Date().toISOString() };
    Lab.lsSet(Lab.KEYS.waveBests, bests);
  }

  function renderChallenges() {
    const grid = el.waveChallengeGrid;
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
      rig.textContent = 'Start: ' + qf(ch.rig.height, 1) + ' m · ' + qf(ch.rig.frequency, 3) + ' Hz · wind ' + ch.rig.wind + ' m/s · ' + qf(ch.rig.slope, 1) + '°';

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
    el.waveClearBestsBtn.disabled = Object.keys(bests).length === 0;
  }

  function clearChallengeBests() {
    if (!Object.keys(bests).length) return;
    if (!window.confirm('Clear all saved wave challenge bests on this device?')) return;
    bests = {};
    Lab.lsRemove(Lab.KEYS.waveBests);
    const visited = Lab.getVisited();
    if (visited.wave && typeof visited.wave === 'object') delete visited.wave.challenge;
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
    const storedSaves = Lab.lsGet(Lab.KEYS.waveSaves, []);
    savedRuns = Array.isArray(storedSaves) ? storedSaves.filter(isValidSave) : [];
    const storedBests = Lab.lsGet(Lab.KEYS.waveBests, {});
    bests = storedBests && typeof storedBests === 'object' && !Array.isArray(storedBests) ? storedBests : {};
  }

  function persistSaves() {
    return Lab.lsSet(Lab.KEYS.waveSaves, savedRuns);
  }

  function setSavedStatus(text, kind) {
    el.waveSavedStatus.textContent = text || '';
    el.waveSavedStatus.classList.toggle('is-success', kind === 'success');
    el.waveSavedStatus.classList.toggle('is-error', kind === 'error');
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
        const def = DIAL_DEFS[key];
        out[key] = Number(Math.min(def.max, Math.max(def.min, n)).toFixed(def.decimals));
      }
    });
    if (PADDLES.indexOf(raw.paddles) !== -1) out.paddles = raw.paddles;
    return out;
  }

  function buildSaveRecord() {
    return {
      id: 'wave-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      savedAt: new Date().toISOString(),
      setup: copy(dials),
      results: {
        breakerType: sim.breakerType,
        breakerHeight: sim.breakerHeight,
        wavelength: sim.wavelength,
        speed: sim.speed,
        energyFlux: sim.energyFlux,
        energyDensity: sim.energyDensity,
        idealHeight: sim.ideal.breakerHeight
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
    el.waveSaveNote.textContent = ok ? 'Saved. It is listed under Saved waves.' : 'Saved for this visit only. Browser storage is blocked.';
    el.waveSaveNote.className = 'result-save-note ' + (ok ? 'is-success' : 'is-error');
    setSavedStatus(ok ? 'Wave saved on this device.' : 'Browser storage is blocked.', ok ? 'success' : 'error');
  }

  function removeSavedRun(id) {
    savedRuns = savedRuns.filter(function (r) { return r.id !== id; });
    persistSaves();
    renderSaved();
    setSavedStatus('Saved wave removed.', 'success');
  }

  function loadSavedSetup(id) {
    const run = savedRuns.filter(function (r) { return r.id === id; })[0];
    if (!run) return;
    dials = sanitizeSetup(run.setup);
    activePreset = null;
    activeChallenge = null;
    syncDialsUI();
    updatePresetButtons();
    resetToReady();
    el.wavePresetNote.textContent = 'Saved rig loaded. Press Send a wave to replay it.';
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  }

  function formatSavedResult(run) {
    const r = run.results;
    return P.BREAKER_NAME[r.breakerType] + ' at ' + qf(r.breakerHeight, 2) + ' m'
      + ' · wavelength ' + qf(r.wavelength, 0) + ' m'
      + ' · speed ' + qf(r.speed, 1) + ' m/s'
      + ' · flux ' + qf(r.energyFlux / 1000, 1) + ' kW/m';
  }

  function formatSavedSetup(run) {
    const s = run.setup;
    return qf(s.height, 1) + ' m · ' + qf(s.frequency, 3) + ' Hz · wind ' + qf(s.wind, 0) + ' m/s · shore ' + qf(s.slope, 1) + '° · ' + PADDLE_TEXT[s.paddles || 'one'];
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
    name.textContent = 'Wave run';
    top.appendChild(name);
    const date = document.createElement('span');
    date.className = 'saved-jump-date';
    date.textContent = formatSavedDate(run.savedAt);
    top.appendChild(date);
    const tag = document.createElement('span');
    tag.className = 'saved-jump-tag' + (run.results.breakerType === 'cancelled' ? ' is-miss' : '');
    tag.textContent = P.BREAKER_LABEL[run.results.breakerType] || 'WAVE';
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
    loadBtn.title = 'Load this saved rig into Wave Lab';
    loadBtn.addEventListener('click', function () { loadSavedSetup(run.id); });
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'text-btn';
    removeBtn.textContent = 'Remove';
    removeBtn.title = 'Remove this saved wave from this device';
    removeBtn.addEventListener('click', function () { removeSavedRun(run.id); });
    actions.appendChild(loadBtn);
    actions.appendChild(removeBtn);
    item.appendChild(actions);
    return item;
  }

  function renderSaved() {
    const count = savedRuns.length;
    el.waveSavedMeta.textContent = count
      ? count + (count === 1 ? ' saved wave' : ' saved waves') + ' on this device.'
      : 'No saved waves yet. Send a wave, then choose Save this wave.';
    el.waveDownloadBtn.disabled = count === 0;
    el.waveClearBtn.disabled = count === 0;
    el.waveSavedList.innerHTML = '';
    savedRuns.forEach(function (run) { el.waveSavedList.appendChild(buildSavedItem(run)); });
  }

  function downloadData() {
    const data = Lab.exportAll();
    data.data[Lab.KEYS.waveSaves] = savedRuns;
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'swimmy-science-wave-data.json';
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
      try { parsed = JSON.parse(String(reader.result)); } catch (err) { setSavedStatus('That file is not valid JSON.', 'error'); return; }
      const res = Lab.importAll(parsed);
      if (!res.ok) { setSavedStatus(res.error, 'error'); return; }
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
    if (!window.confirm('Clear all saved waves on this device?')) return;
    savedRuns = [];
    Lab.lsRemove(Lab.KEYS.waveSaves);
    renderSaved();
    setSavedStatus('All saved waves removed.', 'success');
  }

  /* ------------------------------------------------------------------ */
  /* Share link                                                         */
  /* ------------------------------------------------------------------ */

  function buildShareUrl() {
    const parts = [
      'height=' + dials.height,
      'frequency=' + dials.frequency,
      'wind=' + dials.wind,
      'slope=' + dials.slope,
      'paddles=' + dials.paddles
    ];
    if (state === 'done' && sim) {
      parts.push('res=' + encodeURIComponent(P.BREAKER_LABEL[sim.breakerType] + ', breaker ' + qf(sim.breakerHeight, 2) + ' m'));
    }
    return window.location.origin + window.location.pathname + '#wave&' + parts.join('&');
  }

  function shareWave() {
    const url = buildShareUrl();
    function ok() {
      el.waveShareStatus.textContent = 'Link copied. It opens this wave rig' + (state === 'done' && sim ? ' with the result summary.' : '.');
      el.waveShareStatus.className = 'share-status is-success';
    }
    function fail() {
      el.waveShareStatus.textContent = url;
      el.waveShareStatus.className = 'share-status';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(ok, fail);
    } else fail();
  }

  function applyHashParams() {
    const raw = String(window.location.hash || '').replace(/^#/, '');
    const parts = raw.split('&');
    if (parts[0] !== 'wave') return;
    let changed = false;
    let sharedRes = null;
    parts.slice(1).forEach(function (piece) {
      const idx = piece.indexOf('=');
      if (idx < 0) return;
      const key = piece.slice(0, idx);
      const value = decodeURIComponent(piece.slice(idx + 1));
      if (DIAL_DEFS[key]) { dials[key] = clampDial(key, value); changed = true; }
      else if (key === 'paddles' && PADDLES.indexOf(value) !== -1) { dials.paddles = value; changed = true; }
      else if (key === 'res') { sharedRes = value; }
    });
    if (!changed && !sharedRes) return;
    if (changed) {
      syncDialsUI();
      activePreset = null;
      activeChallenge = null;
      updatePresetButtons();
      resetToReady();
      el.wavePresetNote.textContent = DEFAULT_PRESET_NOTE;
    }
    el.waveShareStatus.textContent = sharedRes ? 'Shared rig loaded. Shared result: ' + sharedRes + '.' : 'Shared rig loaded.';
    el.waveShareStatus.className = 'share-status is-success';
  }

  /* ------------------------------------------------------------------ */
  /* Frame loop                                                         */
  /* ------------------------------------------------------------------ */

  function currentFrame() {
    if (!sim) {
      const ideal = P.computeIdeal(dials);
      const pf = P.PADDLE_FACTOR[dials.paddles] || 1;
      return {
        progress: -1,
        heightNow: dials.height * pf * P.windFactor(dials.wind),
        broken: false,
        breakerType: ideal.breakerType,
        breakProgress: 0,
        simTime: null,
        showLabels: dials.paddles === 'one',
        swash: 0,
        interferenceLabel: dials.paddles === 'constructive' ? 'In step: crests add up'
          : dials.paddles === 'destructive' ? 'Out of step: waves cancel' : null
      };
    }
    const sample = state === 'done' ? sim.samples[sim.samples.length - 1] : P.sampleAt(sim, playT);
    const progress = P.clamp(sample.x / P.TANK_LENGTH, 0, 1);
    const breakProgress = sim.breakX / P.TANK_LENGTH;
    const swashBase = sample.broken ? P.clamp((progress - breakProgress) / Math.max(0.05, 1 - breakProgress), 0, 1) : 0;
    return {
      progress: progress,
      heightNow: sample.height,
      broken: sample.broken,
      breakerType: sim.breakerType,
      breakProgress: breakProgress,
      simTime: sample.t,
      showLabels: false,
      swash: state === 'done' && !sim.cancelled ? 1 : swashBase,
      interferenceLabel: sim.cancelled ? 'Out of step: waves cancel'
        : sim.params.paddles === 'constructive' ? 'In step: waves add up' : null
    };
  }

  function loop(now) {
    window.requestAnimationFrame(loop);
    if (Lab.getActiveTab() !== 'wave') return;
    advance(now);
    const frame = currentFrame();
    scene.draw(frame, {
      height: dials.height,
      frequency: dials.frequency,
      wavelength: sim ? sim.wavelength : P.wavelength(dials.frequency),
      wind: dials.wind,
      slope: dials.slope,
      paddles: dials.paddles
    }, now / 1000);
    drawGraph();
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                               */
  /* ------------------------------------------------------------------ */

  function init() {
    injectStyles();
    root.innerHTML = TEMPLATE;
    el = {};
    IDS.forEach(function (id) { el[id] = document.getElementById(id); });

    scene = Scene.create(el.waveCanvas);
    graphCanvas = el.waveTimelineCanvas;
    graphCtx = graphCanvas ? graphCanvas.getContext('2d') : null;
    bindGraph();

    DIAL_KEYS.forEach(bindDial);

    const paddleBtns = root.querySelectorAll('.wave-paddle-btn');
    for (let i = 0; i < paddleBtns.length; i++) {
      paddleBtns[i].addEventListener('click', function () {
        setPaddles(paddleBtns[i].getAttribute('data-paddles'));
      });
    }

    el.waveRunBtn.addEventListener('click', startRun);
    el.waveDropBtn.addEventListener('click', startRun);
    el.waveResetBtn.addEventListener('click', resetRun);
    el.waveResetDialsBtn.addEventListener('click', function () {
      dials = copy(DEFAULTS);
      activePreset = null;
      activeChallenge = null;
      syncDialsUI();
      updatePresetButtons();
      resetToReady();
      el.wavePresetNote.textContent = 'Dials reset to the fair swell start.';
    });
    el.wavePauseBtn.addEventListener('click', togglePlay);
    el.waveBarPauseBtn.addEventListener('click', togglePlay);
    el.waveShareBtn.addEventListener('click', shareWave);
    el.waveSaveBtn.addEventListener('click', saveCurrentRun);
    el.waveRunAllBtn.addEventListener('click', runAllPresets);
    el.waveClearBestsBtn.addEventListener('click', clearChallengeBests);

    const speedBtns = root.querySelectorAll('.speed-btn');
    for (let i = 0; i < speedBtns.length; i++) {
      speedBtns[i].addEventListener('click', function () {
        speed = Number(speedBtns[i].getAttribute('data-speed')) || 1;
        if (state === 'running' && playing) {
          anchorT = playT;
          startedAt = performance.now();
        }
        updateSpeedUI();
      });
    }

    const presetBtns = root.querySelectorAll('.preset-btn[data-preset]');
    for (let i = 0; i < presetBtns.length; i++) {
      presetBtns[i].addEventListener('click', function () {
        const preset = PRESET_BY_ID[presetBtns[i].getAttribute('data-preset')];
        if (preset) loadPreset(preset);
      });
    }

    el.waveImportBtn.addEventListener('click', function () {
      el.waveImportInput.value = '';
      el.waveImportInput.click();
    });
    el.waveImportInput.addEventListener('change', function () {
      handleImportFile(el.waveImportInput.files && el.waveImportInput.files[0]);
    });
    el.waveDownloadBtn.addEventListener('click', downloadData);
    el.waveClearBtn.addEventListener('click', clearSaved);

    window.addEventListener('hashchange', function () {
      if (String(window.location.hash || '').indexOf('wave&') !== -1) applyHashParams();
    });

    document.addEventListener('keydown', function (ev) {
      if (Lab.getActiveTab() !== 'wave') return;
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

    loadStored();
    applyHashParams();
    syncDialsUI();
    updateSpeedUI();
    renderSaved();
    resetToReady();
    updatePresetButtons();
    updateControlIcons();
    window.requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
