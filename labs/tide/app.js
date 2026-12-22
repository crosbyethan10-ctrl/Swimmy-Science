/* Swimmy Science — Tide Lab app: dials, month playback, results, timeline, challenges, saves, learn */
(function () {
  'use strict';

  const P = window.TideModel;
  const Lab = window.SwimmyScience;
  const Scene = window.TideScene;

  if (!P || !Lab || !Scene) {
    console.error('Swimmy Science: Tide Lab files did not load.');
    return;
  }

  const qf = Lab.qf;
  const SEASON_SECONDS = 20; // 30 days at 1x playback
  const REDUCED_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ICON_PLAY = '<svg viewBox="0 0 12 12"><path d="M2.4 1.2 10.4 6l-8 4.8z" fill="currentColor"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 12 12"><rect x="2" y="1.5" width="3" height="9" rx="0.8" fill="currentColor"/><rect x="7" y="1.5" width="3" height="9" rx="0.8" fill="currentColor"/></svg>';
  const SPEEDS = [0.25, 0.5, 1, 2, 4];

  const DEFAULTS = { moonPhase: 0, pattern: 'semidiurnal', bay: 100, moonDist: 384400 };

  const PRESETS = [
    {
      id: 'spring-new', name: 'Spring at new moon',
      rig: { moonPhase: 0, pattern: 'semidiurnal', bay: 100, moonDist: 384400 },
      note: 'new moon: Sun and Moon pull in line, so the month opens at a spring tide with the biggest range. Neap comes around day 7.'
    },
    {
      id: 'neap-quarter', name: 'Neap at first quarter',
      rig: { moonPhase: 2, pattern: 'semidiurnal', bay: 100, moonDist: 384400 },
      note: 'first quarter: Sun and Moon pull at right angles, so the month opens at a neap tide with the smallest range. Spring comes around day 7.'
    },
    {
      id: 'mixed-coast', name: 'Mixed semidiurnal coast',
      rig: { moonPhase: 0, pattern: 'mixed', bay: 100, moonDist: 384400 },
      note: 'a mixed coast has two high tides and two low tides each day, but one high is higher and one low is lower.'
    },
    {
      id: 'diurnal-coast', name: 'Diurnal coast',
      rig: { moonPhase: 0, pattern: 'diurnal', bay: 100, moonDist: 384400 },
      note: 'a diurnal coast gets only one high tide and one low tide each lunar day.'
    },
    {
      id: 'super-spring', name: 'Super spring tide',
      rig: { moonPhase: 4, pattern: 'semidiurnal', bay: 140, moonDist: 356500 },
      note: 'a full moon at perigee (the Moon is closest to Earth) plus a big bay: the pull is strongest and the range is huge.'
    }
  ];
  const PRESET_BY_ID = {};
  PRESETS.forEach(function (p) { PRESET_BY_ID[p.id] = p; });

  const CHALLENGES = [
    {
      id: 'spring-early', name: 'Catch the spring tide',
      goal: 'Have a spring tide in the first 3 days of the month.',
      rig: { moonPhase: 2, pattern: 'semidiurnal', bay: 90, moonDist: 384400 },
      evaluate: function (run) {
        const day = run.ideal.firstSpringDay;
        const passed = day <= 3;
        return { passed: passed, text: 'First spring tide: day ' + qf(day, 1) + ' — need day 3.0 or earlier.' };
      }
    },
    {
      id: 'mixed-up', name: 'Mixed up',
      goal: 'Run a coast with two unequal high tides each day (gap 0.4 m or more).',
      rig: { moonPhase: 0, pattern: 'semidiurnal', bay: 120, moonDist: 384400 },
      evaluate: function (run) {
        const m = run.metrics;
        const passed = m.highsPerDayMeasured === 2 && m.highSpread >= 0.4;
        return { passed: passed, text: 'Daily high-tide gap: ' + qf(m.highSpread, 2) + ' m — need 0.40 m or more.' };
      }
    },
    {
      id: 'small-day', name: 'Gentle day one',
      goal: 'Start with a day-1 tidal range between 0.8 m and 1.4 m.',
      rig: { moonPhase: 2, pattern: 'semidiurnal', bay: 150, moonDist: 384400 },
      evaluate: function (run) {
        const r = run.metrics.initialRange;
        const passed = r >= 0.8 && r <= 1.4;
        return { passed: passed, text: 'Day-1 tidal range: ' + qf(r, 2) + ' m — need 0.80 to 1.40 m.' };
      }
    },
    {
      id: 'super-spring', name: 'Super spring tide',
      goal: 'Reach a measured max tidal range of 4.5 m or more.',
      rig: { moonPhase: 0, pattern: 'semidiurnal', bay: 100, moonDist: 406000 },
      evaluate: function (run) {
        const r = run.metrics.maxRange;
        const passed = r >= 4.5;
        return { passed: passed, text: 'Max measured range: ' + qf(r, 2) + ' m — need 4.50 m or more.' };
      }
    }
  ];
  const CHALLENGE_BY_ID = {};
  CHALLENGES.forEach(function (c) { CHALLENGE_BY_ID[c.id] = c; });

  const CSS = [
    '#tideRoot .t-seg { display:flex; gap:5px; background: var(--paper-2); border:1.5px solid var(--ink); border-radius: 11px; padding: 3px; }',
    '#tideRoot .t-seg-btn { flex:1 1 0; min-height:32px; padding:5px 6px; font-size:11.5px; font-weight:700; line-height:1.15; background:transparent; border:1.5px solid transparent; border-radius:8px; cursor:pointer; }',
    '#tideRoot .t-seg-btn:hover { border-color: rgba(14,42,58,0.3); }',
    '#tideRoot .t-seg-btn.is-active { color:#FFF8EA; background: var(--ink); box-shadow: 2px 2px 0 var(--coral); }',
    '#tideRoot .t-phase-name { min-width: 94px; text-align:right; font-family: var(--font-ui); font-size: 12px; font-weight: 700; }',
    '#tideRoot .t-wide-field input { width: 78px; }',
    '#tideRoot .t-speed-btn { min-width: 34px; height: 30px; padding: 0 6px; color:#FFF8EA; font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; background: transparent; border: 1.5px solid transparent; border-radius: 8px; cursor: pointer; }',
    '#tideRoot .t-speed-btn:hover { border-color: rgba(255,248,234,0.4); }',
    '#tideRoot .t-speed-btn.is-active { color: var(--ink); background: var(--sun); border-color: var(--ink); }',
    '#tideRoot .coral-chip[data-mode="ebb"] { background: var(--sun-soft); }',
    '#tideRoot .coral-chip[data-mode="ebb"] i { background: var(--sun); }',
    '#tideRoot .coral-chip[data-mode="flood"] { background: var(--lagoon-soft); }',
    '#tideRoot .coral-chip[data-mode="flood"] i { background: var(--lagoon); }',
    '#tideRoot .t-mini-text { font-family: var(--font-ui); font-size: 13.5px; font-weight: 700; letter-spacing: -0.01em; }',
    '#tideRoot .t-center-hint { justify-content:center; }',
    '#tideRoot .series-swatch--level { background:#0F8089; }',
    '#tideRoot .series-swatch--env { height:0; background:none; border-top:2px dashed #FF5E3A; }',
    '#tideRoot .series-swatch--spawn { width:9px; height:9px; border-radius:50%; background:#FFC83D; border:1.5px solid var(--ink); }',
    '#tideRoot .tide-stage .hud-hint { max-width: 64%; }',
    '#tideRoot .tide-readout-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }',
    '#tideRoot .timeline-canvas { cursor: crosshair; }',
    '@media (max-width: 980px) { #tideRoot .tide-readout-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }',
    '@media (max-width: 620px) { #tideRoot .tide-readout-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }'
  ].join('\n');

  const TEMPLATE = ''
    + '<section class="hero" aria-labelledby="tideTitle">'
    + '  <div class="hero-copy">'
    + '    <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> Tide Lab · Moon, Sun and the bay · v0.1</p>'
    + '    <h1 id="tideTitle">Move the Moon.<br><span class="highlight">Watch the tide.</span></h1>'
    + '    <p class="hero-sub">Pick the starting Moon phase, the coast pattern and the bay size. Run a 30-day lunar month. Predict spring and neap tides with the ideal rule — then compare it with the measured bay tide.</p>'
    + '  </div>'
    + '  <ol class="howto" aria-label="How to use Tide Lab">'
    + '    <li><span class="howto-num">01</span><span><b>Set the bay</b><small>Moon phase, coast pattern and range.</small></span></li>'
    + '    <li><span class="howto-num">02</span><span><b>Run a lunar month</b><small>Watch spring and neap tides roll in.</small></span></li>'
    + '    <li><span class="howto-num">03</span><span><b>Compare ideal and measured</b><small>See where peaks lag and range grows.</small></span></li>'
    + '  </ol>'
    + '</section>'
    + '<section class="dashboard" aria-label="Tide simulation">'
    + '  <aside class="panel setup" aria-labelledby="tideSetupTitle">'
    + '    <div class="panel-head">'
    + '      <div><p class="panel-kicker">YOUR BAY</p><h2 id="tideSetupTitle">Tidal setup</h2></div>'
    + '      <button type="button" class="text-btn" id="tideResetDialsBtn" title="Restore the starting dials">Reset dials</button>'
    + '    </div>'
    + '    <div class="controls">'
    + '      <div class="control">'
    + '        <div class="control-head">'
    + '          <label for="tideMoonRange">Moon phase at day 0 <span class="label-note">the Moon orbits all month</span></label>'
    + '          <div class="value-field"><span id="tidePhaseName" class="t-phase-name">New Moon</span></div>'
    + '        </div>'
    + '        <input id="tideMoonRange" class="range" type="range" min="0" max="7" step="1" value="0" aria-label="Starting Moon phase, 0 new to 7 waning crescent">'
    + '        <div class="control-hint"><span>New</span><span class="calc-hint">Full Moon is step 4</span><span>Waning</span></div>'
    + '      </div>'
    + '      <div class="control">'
    + '        <div class="control-head">'
    + '          <label>Tidal pattern <span class="label-note">set by the coast</span></label>'
    + '        </div>'
    + '        <div class="t-seg" id="tidePatternGroup" role="group" aria-label="Tidal pattern">'
    + '          <button type="button" class="t-seg-btn is-active" data-pattern="semidiurnal" aria-pressed="true">Semidiurnal</button>'
    + '          <button type="button" class="t-seg-btn" data-pattern="mixed" aria-pressed="false">Mixed</button>'
    + '          <button type="button" class="t-seg-btn" data-pattern="diurnal" aria-pressed="false">Diurnal</button>'
    + '        </div>'
    + '        <div class="control-hint t-center-hint"><span class="calc-hint" id="tidePatternHint">Two equal highs and two equal lows each lunar day.</span></div>'
    + '      </div>'
    + '      <div class="control">'
    + '        <div class="control-head">'
    + '          <label for="tideBayRange">Bay size <span class="label-note">tidal range factor</span></label>'
    + '          <div class="value-field"><input id="tideBayNumber" type="number" inputmode="decimal" min="50" max="150" step="5" value="100" aria-label="Bay tidal range factor in percent"><span>%</span></div>'
    + '        </div>'
    + '        <input id="tideBayRange" class="range" type="range" min="50" max="150" step="5" value="100">'
    + '        <div class="control-hint"><span>50%</span><span class="calc-hint">Range ×<b id="tideBayHint">1.00</b></span><span>150%</span></div>'
    + '      </div>'
    + '      <details class="advanced" id="tideAdvancedBox">'
    + '        <summary><span>Advanced</span><span class="advanced-val" id="tideAdvSummary">Moon distance 384,400 km · pull ×1.00</span><span class="chev" aria-hidden="true">+</span></summary>'
    + '        <div class="advanced-body">'
    + '          <div class="control control--compact">'
    + '            <div class="control-head">'
    + '              <label for="tideDistRange">Moon distance <span class="label-note">closer Moon = bigger pull</span></label>'
    + '              <div class="value-field t-wide-field"><input id="tideDistNumber" type="number" inputmode="decimal" min="356000" max="406000" step="1000" value="384400" aria-label="Moon distance in kilometres"><span>km</span></div>'
    + '            </div>'
    + '            <input id="tideDistRange" class="range" type="range" min="356000" max="406000" step="1000" value="384400">'
    + '            <div class="control-hint"><span>Perigee 356,000</span><span class="calc-hint">Pull <b id="tideDistHint">×1.00</b></span><span>Apogee 406,000</span></div>'
    + '          </div>'
    + '        </div>'
    + '      </details>'
    + '    </div>'
    + '    <div class="setup-note">'
    + '      <span class="setup-note-icon" aria-hidden="true">≈</span>'
    + '      <p><b id="tideNoteMain">30-day lunar month starting on a New Moon.</b><span id="tideNoteSub">Sun and Moon pull in line: the month opens at a spring tide.</span></p>'
    + '    </div>'
    + '    <div class="setup-actions">'
    + '      <button type="button" class="btn btn-primary" id="tideRunBtn"><span id="tideRunBtnLabel">Run a month</span><span class="btn-icon" aria-hidden="true">↓</span></button>'
    + '      <button type="button" class="btn btn-icon-only" id="tideResetBtn" aria-label="Reset the run" title="Reset the run (R)"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M4 4.5v5h5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
    + '    </div>'
    + '    <button type="button" class="btn btn-share" id="tideShareBtn" title="Copy a link with these dials and the result summary"><span class="share-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M10.2 13.8a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11.5 6.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M13.8 10.2a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.3-1.3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></span><span>Share this bay</span></button>'
    + '    <p class="share-status" id="tideShareStatus" role="status">Link + short result summary.</p>'
    + '    <p class="key-hint"><kbd>Space</kbd> run / replay <span>·</span> <kbd>R</kbd> reset</p>'
    + '  </aside>'
    + '  <section class="stage-card tide-stage" aria-label="Tide scene">'
    + '    <canvas id="tideCanvas" role="img" aria-label="Animated bay scene with the Moon, Sun, rocky shore, grunion beach and tide staff."></canvas>'
    + '    <div class="stage-hud stage-hud--top">'
    + '      <div class="hud-left"><span class="hud-chip hud-chip--place"><i class="dot" aria-hidden="true"></i>TIDE BAY</span><span class="hud-chip hud-chip--status" id="tideStatusChip" data-mode="ready">READY</span></div>'
    + '      <div class="hud-chip hud-chip--time" aria-label="Day of the lunar month"><span class="time-label">DAY</span><span id="tideDayReadout">0.0</span><span class="time-unit">/ 30</span></div>'
    + '    </div>'
    + '    <div class="stage-hud stage-hud--bottom">'
    + '      <span class="hud-hint" id="tideHudHint">Press Run a month to start</span>'
    + '      <div class="stage-controls">'
    + '        <button type="button" class="hud-btn" id="tidePauseBtn" aria-label="Start the month" title="Play / pause"><span id="tidePauseIcon" aria-hidden="true"></span></button>'
    + '        <div class="speed-group" role="group" aria-label="Playback speed">'
    + '          <button type="button" class="t-speed-btn" data-tide-speed="0.25" aria-pressed="false">¼×</button>'
    + '          <button type="button" class="t-speed-btn" data-tide-speed="0.5" aria-pressed="false">½×</button>'
    + '          <button type="button" class="t-speed-btn is-active" data-tide-speed="1" aria-pressed="true">1×</button>'
    + '          <button type="button" class="t-speed-btn" data-tide-speed="2" aria-pressed="false">2×</button>'
    + '          <button type="button" class="t-speed-btn" data-tide-speed="4" aria-pressed="false">4×</button>'
    + '        </div>'
    + '      </div>'
    + '    </div>'
    + '  </section>'
    + '  <aside class="side-col" aria-label="Live measurements and results">'
    + '    <section class="panel telemetry" aria-labelledby="tideTelemetryTitle">'
    + '      <div class="panel-head panel-head--tight">'
    + '        <div><p class="panel-kicker">RIGHT NOW</p><h2 id="tideTelemetryTitle">Live tide</h2></div>'
    + '        <span class="coral-chip" id="tideChip" data-mode="flood"><i aria-hidden="true"></i><span id="tideChipText">FLOOD ↑</span></span>'
    + '      </div>'
    + '      <div class="depth-row">'
    + '        <div><p class="micro-label">Water level</p><p class="depth-value"><span id="tideLevelValue">+0.00</span><span class="unit">m</span></p></div>'
    + '        <div class="depth-side"><span class="micro-label">Tidal range <b id="tideRangeValue">3.2 m</b></span><span class="micro-label">Shore exposed <b id="tideShoreValue">0%</b></span></div>'
    + '      </div>'
    + '      <div class="mini-stats">'
    + '        <div class="mini-stat"><span class="mini-label">Spring factor</span><span class="mini-value"><span id="tideMiniSpring">100</span><small> %</small></span><span class="mini-sub">of full spring pull</span></div>'
    + '        <div class="mini-stat"><span class="mini-label">Moon phase</span><span class="mini-value"><span id="tideMiniMoon" class="t-mini-text">New Moon</span></span><span class="mini-sub" id="tideMiniMoonSub">day 0 of 30</span></div>'
    + '        <div class="mini-stat"><span class="mini-label">Next spring</span><span class="mini-value"><span id="tideMiniNext" class="t-mini-text">day 0.0</span></span><span class="mini-sub">from the start</span></div>'
    + '        <div class="mini-stat"><span class="mini-label">High tides / day</span><span class="mini-value"><span id="tideMiniHighs">2</span><small> tides</small></span><span class="mini-sub" id="tideMiniHighsSub">semidiurnal</span></div>'
    + '      </div>'
    + '    </section>'
    + '    <section class="panel results" aria-labelledby="tideResultsTitle">'
    + '      <div class="panel-head panel-head--tight">'
    + '        <div><p class="panel-kicker">THE BOTTOM LINE</p><h2 id="tideResultsTitle">Tide results</h2></div>'
    + '        <span class="result-time" id="tideResultTime">Not run yet</span>'
    + '      </div>'
    + '      <div class="low-hero">'
    + '        <div class="low-head"><span class="micro-label">Max tidal range</span><span class="tag tag--predicted" id="tideLowTag">PREDICTED</span></div>'
    + '        <div class="low-value"><span id="tideLowValue">3.20</span><span class="unit">m</span></div>'
    + '        <p class="low-sub" id="tideLowSub">ideal spring range · bay ×1.00 · Moon pull ×1.00</p>'
    + '      </div>'
    + '      <div class="status-strip status-strip--bleached" id="tideStatusStrip">'
    + '        <span class="safety-icon" id="tideStatusIcon" aria-hidden="true">↑</span>'
    + '        <div class="safety-copy"><b id="tideStatusTitle">Spring tide at the start</b><span id="tideStatusSub">Sun and Moon pull in line.</span></div>'
    + '        <span class="safety-badge" id="tideStatusBadge">IDEAL</span>'
    + '      </div>'
    + '      <dl class="facts">'
    + '        <div><dt>Start of month</dt><dd id="tideFactStart">Spring tide</dd></div>'
    + '        <div><dt>Next spring tide</dt><dd id="tideFactNextSpring">day 0.0</dd></div>'
    + '        <div><dt>Next neap tide</dt><dd id="tideFactNextNeap">day 7.4</dd></div>'
    + '        <div><dt>High tides per day</dt><dd id="tideFactHighs">2 equal</dd></div>'
    + '        <div><dt>Highest high</dt><dd id="tideFactHigh">—</dd></div>'
    + '        <div><dt>Lowest low</dt><dd id="tideFactLow">—</dd></div>'
    + '        <div><dt>Grunion spawn nights</dt><dd id="tideFactGrunion">—</dd></div>'
    + '        <div><dt>Max shore exposed</dt><dd id="tideFactExposure">—</dd></div>'
    + '      </dl>'
    + '      <p class="results-foot" id="tideResultsFoot">Change a dial to update the prediction.</p>'
    + '      <button type="button" class="btn btn-save-jump" id="tideSaveBtn" disabled>Save this run</button>'
    + '      <p class="result-save-note" id="tideSaveNote" role="status">Finish a month to save the result.</p>'
    + '    </section>'
    + '  </aside>'
    + '</section>'
    + '<section class="challenges" aria-labelledby="tideChallengesTitle">'
    + '  <div class="challenges-head">'
    + '    <div><p class="eyebrow">SHORT CHALLENGES</p><h2 id="tideChallengesTitle">Pick a goal. <em>Beat your best.</em></h2></div>'
    + '    <div class="challenges-side"><p class="challenges-intro">Each challenge loads a starting bay. Run one full month to get a pass or miss. Your best result is saved on this device.</p><button type="button" class="text-btn challenge-clear-btn" id="tideClearBestsBtn" disabled>Clear saved bests</button></div>'
    + '  </div>'
    + '  <div class="challenge-grid" id="tideChallengeGrid"></div>'
    + '</section>'
    + '<section class="saved-jumps panel" aria-labelledby="tideSavedTitle">'
    + '  <div class="saved-jumps-head">'
    + '    <div><p class="panel-kicker">YOUR DATA</p><h2 id="tideSavedTitle">Saved runs</h2></div>'
    + '    <div class="saved-jumps-actions">'
    + '      <button type="button" class="btn saved-import-btn" id="tideImportBtn" title="Load saved runs from a Swimmy Science JSON data file">Import data</button>'
    + '      <button type="button" class="btn saved-download-btn" id="tideDownloadBtn" title="No saved runs to download" disabled>Download data</button>'
    + '      <button type="button" class="text-btn saved-clear-btn" id="tideClearSavedBtn" title="No saved runs to clear" disabled>Clear all</button>'
    + '      <input type="file" id="tideImportInput" accept=".json,application/json" aria-label="Choose a Swimmy Science JSON data file to import" hidden>'
    + '    </div>'
    + '  </div>'
    + '  <p class="saved-jumps-intro">Saved runs stay in this browser on this device. Download a JSON data file to keep a copy. Import a Swimmy Science JSON file to bring saved runs back on another device.</p>'
    + '  <p class="saved-jumps-meta" id="tideSavedMeta">No saved runs yet. Run a month, then choose Save this run.</p>'
    + '  <p class="saved-jumps-status" id="tideSavedStatus" role="status"></p>'
    + '  <ul class="saved-jumps-list" id="tideSavedList"></ul>'
    + '</section>'
    + '<section class="timeline" aria-labelledby="tideTimelineTitle">'
    + '  <div class="panel experiment-bar" aria-labelledby="tideExperimentsTitle">'
    + '    <div class="experiment-head"><div><p class="panel-kicker">ONE-CLICK EXPERIMENTS</p><h2 class="experiment-title" id="tideExperimentsTitle">Load a setup and compare</h2></div><p class="experiment-hint">Each preset loads a known bay. Press Run this rig to play it here, or Run all presets to compare every preset at once. Your next run keeps the last one as a faint dashed line.</p></div>'
    + '    <div class="preset-row">'
    + '      <div class="preset-list" role="group" aria-label="Tide presets">'
    + '        <button type="button" class="preset-btn" data-tide-preset="spring-new" aria-pressed="false" title="New moon spring tide with a semidiurnal coast.">Spring at new moon</button>'
    + '        <button type="button" class="preset-btn" data-tide-preset="neap-quarter" aria-pressed="false" title="First-quarter neap tide.">Neap at first quarter</button>'
    + '        <button type="button" class="preset-btn" data-tide-preset="mixed-coast" aria-pressed="false" title="Mixed semidiurnal coast with unequal highs.">Mixed coast</button>'
    + '        <button type="button" class="preset-btn" data-tide-preset="diurnal-coast" aria-pressed="false" title="Diurnal coast: one high and one low a day.">Diurnal coast</button>'
    + '        <button type="button" class="preset-btn" data-tide-preset="super-spring" aria-pressed="false" title="Full moon at perigee in a big bay.">Super spring tide</button>'
    + '      </div>'
    + '      <button type="button" class="preset-btn run-all-btn" id="tideRunAllBtn" aria-controls="tideAllPresets" title="Simulate every preset and compare the numbers">Run all presets</button>'
    + '      <div class="experiment-actions"><button type="button" class="drop-rig-btn" id="tideDropRigBtn" title="Run the current setup without scrolling up"><span id="tideDropRigLabel">Run this rig</span><span class="drop-rig-icon" aria-hidden="true">↓</span></button></div>'
    + '    </div>'
    + '    <p class="preset-note" id="tidePresetNote">Pick a preset, then press Run this rig. Change a dial or switch preset to keep this run for comparison.</p>'
    + '    <section class="all-presets" id="tideAllPresets" aria-labelledby="tideAllPresetsTitle" hidden>'
    + '      <div class="all-presets-head"><p class="panel-kicker" id="tideAllPresetsTitle">All presets</p><p class="all-presets-hint">Ideal ignores the local lag and shallow bay. Measured columns come from the full 30-day simulation.</p></div>'
    + '      <div class="all-presets-table-wrap"><table class="all-presets-table"><caption class="sr-only">Simulated results for every Tide Lab preset</caption><thead><tr><th scope="col">Preset</th><th scope="col">Max range <small>m</small></th><th scope="col">Ideal range <small>m</small></th><th scope="col">Highest high <small>m</small></th><th scope="col">Highs/day</th><th scope="col">Grunion nights</th></tr></thead><tbody id="tideAllPresetsBody"></tbody></table></div>'
    + '      <p class="table-scroll-hint">Swipe the table sideways to see more columns →</p>'
    + '    </section>'
    + '    <section class="run-compare" id="tideCompare" aria-labelledby="tideCompareTitle" hidden>'
    + '      <div class="run-compare-head"><p class="panel-kicker" id="tideCompareTitle">This run vs previous</p><p class="run-compare-hint" id="tideCompareHint">Run this rig to fill in this run.</p></div>'
    + '      <table class="run-compare-table"><caption class="sr-only">Numbers for this run compared with the previous Tide Lab run</caption><thead><tr><th scope="col">Metric</th><th scope="col">This run</th><th scope="col">Previous</th></tr></thead><tbody>'
    + '        <tr><th scope="row">Max tidal range</th><td id="tideCmpRangeNow">—</td><td id="tideCmpRangePrev">—</td></tr>'
    + '        <tr><th scope="row">Highest high</th><td id="tideCmpHighNow">—</td><td id="tideCmpHighPrev">—</td></tr>'
    + '        <tr><th scope="row">Lowest low</th><td id="tideCmpLowNow">—</td><td id="tideCmpLowPrev">—</td></tr>'
    + '        <tr><th scope="row">Grunion spawn nights</th><td id="tideCmpGrunionNow">—</td><td id="tideCmpGrunionPrev">—</td></tr>'
    + '      </tbody></table>'
    + '    </section>'
    + '  </div>'
    + '  <article class="panel timeline-card">'
    + '    <div class="timeline-head"><div><p class="panel-kicker">LUNAR MONTH TIMELINE</p><h2 id="tideTimelineTitle">How the month unfolds</h2><p class="timeline-sub">Water level rises and falls inside the spring–neap envelope. Coral bands mark spring tides; teal bands mark neap tides; gold dots mark grunion spawn highs.</p></div><span class="timeline-status" id="tideTimelineStatus" data-mode="ready">READY</span></div>'
    + '    <div class="timeline-series-legend">'
    + '      <span class="series-key"><i class="series-swatch series-swatch--level"></i>Water level <small>m</small></span>'
    + '      <span class="series-key"><i class="series-swatch series-swatch--env"></i>Spring–neap envelope <small>± m</small></span>'
    + '      <span class="series-key"><i class="series-swatch series-swatch--spawn"></i>Grunion spawn high <small>night</small></span>'
    + '      <span class="series-key series-key--previous" id="tidePrevKey" hidden><i class="series-swatch series-swatch--previous"></i>Previous run <small>faint</small></span>'
    + '    </div>'
    + '    <div class="timeline-canvas-wrap"><canvas id="tideTimelineCanvas" class="timeline-canvas" role="slider" tabindex="0" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" aria-valuetext="No day selected. Hover, tap, or use arrow keys to inspect the month." aria-describedby="tideReadoutHint" aria-label="Tide timeline. Water level, range envelope and grunion spawn highs over a lunar month."></canvas></div>'
    + '    <section class="timeline-readout" aria-label="Selected timeline values">'
    + '      <div class="timeline-readout-head"><div class="timeline-readout-title"><p class="panel-kicker">TIMELINE READOUT</p><button type="button" class="text-btn timeline-readout-clear" id="tideReadoutClear" hidden>Clear</button></div><p id="tideReadoutHint">Hover or tap the graph. Focus it and use ←/→, Home, End, or Page Up/Down. Esc clears.</p></div>'
    + '      <dl class="timeline-readout-grid tide-readout-grid">'
    + '        <div><dt>Day</dt><dd id="tideReadoutDay">—</dd></div>'
    + '        <div><dt>Water level <small>m</small></dt><dd id="tideReadoutLevel">—</dd></div>'
    + '        <div><dt>Tidal range <small>m</small></dt><dd id="tideReadoutRange">—</dd></div>'
    + '        <div><dt>Spring factor <small>%</small></dt><dd id="tideReadoutFactor">—</dd></div>'
    + '        <div><dt>Direction</dt><dd id="tideReadoutDirection">—</dd></div>'
    + '      </dl>'
    + '    </section>'
    + '    <div class="timeline-events" aria-label="Key moments of the lunar month">'
    + '      <span class="event-key is-reached" data-tide-event="release"><i class="event-line event-line--release" aria-hidden="true"></i><b>Start</b><span>0.00 d</span></span>'
    + '      <span class="event-key" data-tide-event="spring"><i class="event-line event-line--low" aria-hidden="true"></i><b>First spring tide</b><span id="tideEventSpring">—</span></span>'
    + '      <span class="event-key" data-tide-event="neap"><i class="event-line event-line--taut" aria-hidden="true"></i><b>First neap tide</b><span id="tideEventNeap">—</span></span>'
    + '      <span class="event-key is-reached" data-tide-event="end"><i class="event-line event-line--impact" aria-hidden="true"></i><b>Month end</b><span>30.00 d</span></span>'
    + '    </div>'
    + '    <div class="key-table-block">'
    + '      <div class="key-table-head"><p class="panel-kicker">THE BAY AT KEY MOMENTS</p><p class="key-table-note">Water level is measured from mean sea level. Spring factor 100% = full spring pull.</p></div>'
    + '      <table class="key-table" id="tideKeyTable"><caption class="sr-only">Water level, tidal range and spring factor at key moments of the month</caption><thead><tr><th scope="col">Moment</th><th scope="col">Day</th><th scope="col">Water level <small>m</small></th><th scope="col">Tidal range <small>m</small></th><th scope="col">Spring factor</th></tr></thead><tbody id="tideKeyTableBody"><tr><td colspan="5">Run a month to fill the bay numbers at key moments.</td></tr></tbody></table>'
    + '    </div>'
    + '    <p class="table-scroll-hint">Swipe the table sideways to see more columns →</p>'
    + '  </article>'
    + '</section>'
    + '<section class="learn" aria-labelledby="tideLearnTitle">'
    + '  <div class="learn-head"><div><p class="eyebrow">THE SCIENCE</p><h2 id="tideLearnTitle">Why do tides rise <em>twice a day?</em></h2></div><p class="learn-intro">Gravity from the Moon and Sun pulls the ocean into two bulges. As Earth turns through them, the bay sees high and low tide. Once a month the two pulls line up for spring tides and cross for neap tides.</p></div>'
    + '  <div class="learn-grid">'
    + '    <article class="panel formula-card" aria-labelledby="tideFormulaTitle">'
    + '      <div class="formula-top"><div><p class="panel-kicker">LIVE FORMULA</p><h3 id="tideFormulaTitle">Build a tide from two pulls</h3></div><span class="tag tag--ideal">IDEAL MODEL · NO LAG</span></div>'
    + '      <p class="formula-lede">The Sun\'s tide-making pull is about 0.42 of the Moon\'s, so the combined spring factor depends on the angle θ between them. In line (new or full) the pulls add to a spring tide; at right angles (quarters) they partly cancel to a neap tide.</p>'
    + '      <div class="equation" aria-label="Spring factor equals the square root of the quantity 1 plus S squared plus 2 S cosine 2 theta, all divided by 1 plus S. Spring range equals 3.2 m times bay factor times the cube of 384400 divided by Moon distance.">'
    + '        <span><i>factor</i> = √(1 + <i>S</i>² + 2<i>S</i> cos 2θ) ÷ (1 + <i>S</i>)</span>'
    + '        <span class="eq-op">·</span>'
    + '        <span><i>range</i> = 3.2 m × <i>bay</i> × (384,400 ÷ <i>d</i>)³</span>'
    + '        <span class="eq-answer">→&nbsp; <span id="tideEqResult">Open with factor 1.00 · max range 3.20 m</span></span>'
    + '      </div>'
    + '      <div class="math-steps">'
    + '        <div class="math-step"><span class="step-num">1</span><div><p class="step-title">Find the Sun–Moon angle at day 0</p><p class="step-line" id="tideMathAngle">θ = 0° (new moon) → cos 2θ = 1</p></div></div>'
    + '        <div class="math-step"><span class="step-num">2</span><div><p class="step-title">Combine the two pulls</p><p class="step-line" id="tideMathSpring">Spring factor = √(1 + 0.42² + 2 × 0.42 × 1) ÷ 1.42 = 1.00 (spring)</p></div></div>'
    + '        <div class="math-step"><span class="step-num">3</span><div><p class="step-title">Scale the range for the bay and the Moon</p><p class="step-line" id="tideMathRange">Spring range = 3.2 × 1.00 × 1.00 = 3.20 m · neap range = 3.20 × 0.41 = 1.31 m</p></div></div>'
    + '        <div class="math-step"><span class="step-num">4</span><div><p class="step-title">Find the next spring and neap tides</p><p class="step-line" id="tideMathNext">Next spring: day 0.0 · next neap: day 7.4</p></div></div>'
    + '      </div>'
    + '      <dl class="symbol-key" aria-label="What the symbols mean">'
    + '        <div><dt>θ</dt><dd>angle from the Sun to the Moon as seen from Earth</dd></div>'
    + '        <div><dt>S</dt><dd>Sun\'s tide-making pull, 0.42 of the Moon\'s</dd></div>'
    + '        <div><dt>factor</dt><dd>1 at spring tide, about 0.41 at neap tide</dd></div>'
    + '        <div><dt>bay</dt><dd>coast and bay factor on the range</dd></div>'
    + '        <div><dt>d</dt><dd>Moon distance in km: pull grows as 1 ÷ d³</dd></div>'
    + '        <div><dt>flood / ebb</dt><dd>flood = tide coming in (rising); ebb = tide going out (falling)</dd></div>'
    + '      </dl>'
    + '      <div class="formula-foot"><span class="formula-foot-dot" aria-hidden="true"></span><p id="tideFormulaCompare">Ideal max range: 3.20 m. Run the month to compare it with the measured bay.</p></div>'
    + '    </article>'
    + '    <div class="learn-side">'
    + '      <article class="panel effects-card" aria-labelledby="tideEffectsTitle">'
    + '        <p class="panel-kicker">PLAY WITH IT</p><h3 id="tideEffectsTitle">Four dials, four effects</h3>'
    + '        <ul class="effects-list">'
    + '          <li><span class="effect-icon effect-icon--mass" aria-hidden="true">☾</span><p><b>Moon phase</b>Sets the Sun–Moon angle. New or full Moon starts the month at a <strong>spring tide</strong>; quarters start at a <strong>neap tide</strong>. The phase also moves on each day.</p></li>'
    + '          <li><span class="effect-icon effect-icon--co2" aria-hidden="true">d</span><p><b>Moon distance</b>Closer Moon (perigee) pulls harder. Tidal pull grows as 1 ÷ d³, so perigee can add about <strong>25%</strong> to the range.</p></li>'
    + '          <li><span class="effect-icon effect-icon--sun" aria-hidden="true">≈</span><p><b>Tidal pattern</b>Semidiurnal has 2 equal highs and lows a day. Mixed has 2 unequal highs. Diurnal has <strong>1</strong> high and 1 low a lunar day.</p></li>'
    + '          <li><span class="effect-icon effect-icon--flow" aria-hidden="true">%</span><p><b>Bay size</b>Coast shape and bay size change the range: a big shallow bay lifts the tide, a narrow or small bay lowers it.</p></li>'
    + '        </ul>'
    + '        <p class="effects-tip"><b>Try it:</b> load <b>Spring at new moon</b>, then compare it with <b>Neap at first quarter</b>. The same bay swings from the biggest range of the month to the smallest.</p>'
    + '      </article>'
    + '      <article class="panel reality-card" aria-labelledby="tideRealityTitle">'
    + '        <p class="panel-kicker">REALITY CHECK</p><h3 id="tideRealityTitle">Why the measured bay differs</h3>'
    + '        <p>The ideal rule is the equilibrium tide: a smooth ocean on a water-covered Earth. The measured bay adds two local effects. It is a little shallow, which lifts the range about 6%, and its peaks arrive about 1.2 hours after the ideal peaks.</p>'
    + '        <p class="reality-model"><b>Model limits:</b> one bay, one 30-day month, circular Moon orbit. Real tides also depend on the Moon\'s tilt, ocean basin shape, Earth\'s rotation and weather. The spring and neap days repeat on a 29.5-day cycle; the Moon sits on a simplified arc in the scene.</p>'
    + '        <p class="safety-note"><b>Study tool only.</b> This is a simplified model for practice, not a real tide table.</p>'
    + '      </article>'
    + '    </div>'
    + '  </div>'
    + '  <div class="chem-grid">'
    + '    <article class="panel chem-card"><p class="panel-kicker">TIDES · 1</p><h3>What is a tide?</h3>'
    + '      <p>A tide is the regular rise and fall of the sea. Gravity pulls on the water. The Moon pulls harder on the near side of Earth than on the far side, making two water bulges. As Earth turns, a coast passes through both bulges, so most coasts get two high tides and two low tides each lunar day.</p>'
    + '      <p>A lunar day is 24 hours 50 minutes, about 50 minutes longer than a solar day. That is why high tide comes about 50 minutes later each day. <b>Flood tide</b> is the water coming in; <b>ebb tide</b> is the water going out.</p>'
    + '      <p class="chem-note">Spring tides happen at new and full moon (Sun, Moon and Earth in line). Neap tides happen at the quarter moons (Sun and Moon pulls at right angles).</p>'
    + '    </article>'
    + '    <article class="panel chem-card"><p class="panel-kicker">TIDES · 2</p><h3>Three tidal patterns</h3>'
    + '      <p><b>Semidiurnal:</b> two high tides and two low tides each lunar day, nearly equal in height. <b>Mixed semidiurnal:</b> two highs and two lows each day, but with unequal heights (one higher high and one lower low). <b>Diurnal:</b> only one high tide and one low tide each lunar day.</p>'
    + '      <p>The pattern depends on the coast and the ocean basin, not on the Moon pulling differently. The Moon\'s tilt (declination) and the shape of the basin turn the two daily tides unequal or merge them into one.</p>'
    + '      <p class="chem-note"><b>Spring</b> tides have the biggest tidal range; <b>neap</b> tides have the smallest. High tidal range exposes more rocky shore at low tide.</p>'
    + '    </article>'
    + '    <article class="panel chem-card"><p class="panel-kicker">TIDES · 3</p><h3>Tides and ocean life</h3>'
    + '      <p><b>Grunion</b> ride spring high tides onto sandy beaches at night, just after new and full moons. Females lay eggs in the wet sand. The next spring tide washes the eggs and hatchlings back out to sea.</p>'
    + '      <p><b>Rocky shore invertebrates</b> such as barnacles, anemones and starfish live in tide zones. At low tide they are exposed to air and must hold in water or tighten up to keep from drying out. At high tide they feed underwater.</p>'
    + '      <p class="chem-note">In this lab, grunion spawn highs are spring high tides that fall at night. Shore exposure rises as the tide falls.</p>'
    + '    </article>'
    + '  </div>'
    + '</section>';

  const IDS = [
    'tideResetDialsBtn', 'tideMoonRange', 'tidePhaseName', 'tidePatternGroup', 'tidePatternHint',
    'tideBayRange', 'tideBayNumber', 'tideBayHint', 'tideAdvancedBox', 'tideAdvSummary',
    'tideDistRange', 'tideDistNumber', 'tideDistHint', 'tideNoteMain', 'tideNoteSub',
    'tideRunBtn', 'tideRunBtnLabel', 'tideResetBtn', 'tideShareBtn', 'tideShareStatus',
    'tideCanvas', 'tideStatusChip', 'tideDayReadout', 'tideHudHint', 'tidePauseBtn', 'tidePauseIcon',
    'tideChip', 'tideChipText', 'tideLevelValue', 'tideRangeValue', 'tideShoreValue',
    'tideMiniSpring', 'tideMiniMoon', 'tideMiniMoonSub', 'tideMiniNext', 'tideMiniHighs', 'tideMiniHighsSub',
    'tideResultTime', 'tideLowTag', 'tideLowValue', 'tideLowSub', 'tideStatusStrip', 'tideStatusIcon',
    'tideStatusTitle', 'tideStatusSub', 'tideStatusBadge', 'tideFactStart', 'tideFactNextSpring',
    'tideFactNextNeap', 'tideFactHighs', 'tideFactHigh', 'tideFactLow', 'tideFactGrunion',
    'tideFactExposure', 'tideResultsFoot', 'tideSaveBtn', 'tideSaveNote',
    'tideChallengeGrid', 'tideClearBestsBtn',
    'tideImportBtn', 'tideDownloadBtn', 'tideClearSavedBtn', 'tideImportInput',
    'tideSavedMeta', 'tideSavedStatus', 'tideSavedList',
    'tideRunAllBtn', 'tideDropRigBtn', 'tideDropRigLabel', 'tidePresetNote', 'tideAllPresets',
    'tideAllPresetsBody', 'tideCompare', 'tideCompareHint', 'tideCmpRangeNow', 'tideCmpRangePrev',
    'tideCmpHighNow', 'tideCmpHighPrev', 'tideCmpLowNow', 'tideCmpLowPrev',
    'tideCmpGrunionNow', 'tideCmpGrunionPrev', 'tideTimelineStatus', 'tideTimelineCanvas',
    'tideReadoutClear', 'tideReadoutDay', 'tideReadoutLevel', 'tideReadoutRange',
    'tideReadoutFactor', 'tideReadoutDirection', 'tideEventSpring', 'tideEventNeap',
    'tideKeyTableBody', 'tidePrevKey',
    'tideEqResult', 'tideMathAngle', 'tideMathSpring', 'tideMathRange', 'tideMathNext',
    'tideFormulaCompare'
  ];

  const DEFAULT_PRESET_NOTE = 'Pick a preset, then press Run this rig. Change a dial or switch preset to keep this run for comparison.';

  let root = null;
  const el = {};
  let scene = null;
  let graphCanvas = null;
  let graphCtx = null;
  let graphCssW = 1;
  let graphCssH = 1;
  let graphDpr = 1;
  let graphLayout = { x0: 46, x1: 100, y0: 20, y1: 200, maxY: 2 };

  let dials = copy(DEFAULTS);
  let speed = 1;
  let state = 'ready';
  let playing = false;
  let sim = null;
  let prevSim = null;
  let lastCompleted = null;
  let previewSim = null;
  let renderDay = 0;
  let anchorDay = 0;
  let startedAt = 0;
  let activePreset = null;
  let activeChallenge = null;
  let challengeAttempt = null;
  let liveMaxRange = 0;
  let savedRuns = [];
  let bests = {};
  let cursorDay = null;
  let cursorSource = null;

  function copy(obj) {
    const out = {};
    Object.keys(obj).forEach(function (k) { out[k] = obj[k]; });
    return out;
  }

  function signed(value, digits) {
    const d = digits == null ? 2 : digits;
    if (Math.abs(value) < Math.pow(10, -(d + 1))) return qf(0, d);
    return (value > 0 ? '+' : '−') + qf(Math.abs(value), d);
  }

  function pretty(v, digits) {
    return String(v).replace(/-/g, '−').replace(/\.0+$/, function (m) { return digits ? m : ''; });
  }

  function startLabel(type) {
    if (type === 'spring') return 'Spring tide';
    if (type === 'neap') return 'Neap tide';
    return 'Between spring and neap';
  }

  function patternLabel(id) {
    if (id === 'mixed') return 'Mixed semidiurnal';
    if (id === 'diurnal') return 'Diurnal';
    return 'Semidiurnal';
  }

  function patternHint(id) {
    if (id === 'mixed') return 'Two highs and two lows each day, with unequal heights.';
    if (id === 'diurnal') return 'One high and one low each lunar day.';
    return 'Two equal highs and two equal lows each lunar day.';
  }

  function highsText(run) {
    const m = run.metrics;
    if (m.highsPerDayMeasured === 1) return '1';
    return m.unequalHighs ? '2 unequal' : '2 equal';
  }

  function measuredSpringHalf(run) {
    return 0.5 * run.ideal.springRange * P.SHALLOW_BOOST;
  }

  /* ------------------------------------------------------------------ */
  /* Dials                                                              */
  /* ------------------------------------------------------------------ */

  function clampDial(key, raw) {
    if (key === 'pattern') return P.PATTERNS.some(function (p) { return p.id === raw; }) ? raw : dials.pattern;
    const n = Number(raw);
    if (!isFinite(n)) return dials[key];
    if (key === 'moonPhase') return Math.min(7, Math.max(0, Math.round(n)));
    if (key === 'bay') {
      const step = Math.round((n - 50) / 5) * 5 + 50;
      return Math.min(150, Math.max(50, step));
    }
    if (key === 'moonDist') {
      const step = Math.round((n - 356000) / 1000) * 1000 + 356000;
      return Math.min(406000, Math.max(356000, step));
    }
    return n;
  }

  function syncDialsUI() {
    el.tideMoonRange.value = String(dials.moonPhase);
    el.tidePhaseName.textContent = P.PHASES[dials.moonPhase % 8].name;
    el.tideBayRange.value = String(dials.bay);
    el.tideBayNumber.value = String(dials.bay);
    el.tideDistRange.value = String(dials.moonDist);
    el.tideDistNumber.value = String(dials.moonDist);
    el.tideBayHint.textContent = qf(dials.bay / 100, 2);
    el.tideDistHint.textContent = '×' + qf(P.moonPull(dials.moonDist), 2);
    el.tideAdvSummary.textContent = 'Moon distance ' + dials.moonDist.toLocaleString('en-US') + ' km · pull ×' + qf(P.moonPull(dials.moonDist), 2);
    el.tidePatternHint.textContent = patternHint(dials.pattern);
    const pBtns = el.tidePatternGroup.querySelectorAll('.t-seg-btn');
    for (let i = 0; i < pBtns.length; i++) {
      const on = pBtns[i].getAttribute('data-pattern') === dials.pattern;
      pBtns[i].classList.toggle('is-active', on);
      pBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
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
    el.tidePresetNote.textContent = DEFAULT_PRESET_NOTE;
  }

  function bindNumber(key, num) {
    function commit() {
      const next = clampDial(key, num.value);
      num.value = String(next);
      if (next !== dials[key]) applyDial(key, next);
    }
    num.addEventListener('change', commit);
    num.addEventListener('blur', commit);
    num.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Prediction + learn                                                 */
  /* ------------------------------------------------------------------ */

  function startStripCopy(ideal) {
    const type = ideal.startType;
    if (type === 'spring') {
      return {
        icon: '↑',
        title: 'Spring tide at the start',
        sub: 'Sun and Moon pull in line. The month opens with the biggest range: ' + qf(ideal.initialRange, 2) + ' m.'
      };
    }
    if (type === 'neap') {
      return {
        icon: '∿',
        title: 'Neap tide at the start',
        sub: 'Sun and Moon pull at right angles. The month opens with the smallest range: ' + qf(ideal.initialRange, 2) + ' m.'
      };
    }
    return {
      icon: '~',
      title: 'Between spring and neap',
      sub: 'The pulls sit at an angle. Next spring tide in ' + qf(ideal.firstSpringDay, 1) + ' days.'
    };
  }

  function updateLearn(ideal, run) {
    const angleDeg = 45 * (dials.moonPhase % 8);
    const cos2 = Math.cos(2 * angleDeg * Math.PI / 180);
    const typeWord = ideal.startType === 'spring' ? 'spring' : ideal.startType === 'neap' ? 'neap' : 'in between';
    el.tideEqResult.textContent = 'Open with factor ' + qf(ideal.factor0, 2) + ' (' + typeWord + ') · max range ' + qf(ideal.maxRange, 2) + ' m';
    el.tideMathAngle.textContent = 'θ = ' + angleDeg + '° (' + P.PHASES[dials.moonPhase % 8].name + ') → cos 2θ = ' + cos2.toFixed(2);
    el.tideMathSpring.textContent = 'Spring factor = √(1 + 0.42² + 2 × 0.42 × ' + cos2.toFixed(2) + ') ÷ 1.42 = ' + qf(ideal.factor0, 2) + ' (' + typeWord + ')';
    el.tideMathRange.textContent = 'Spring range = 3.2 × ' + qf(dials.bay / 100, 2) + ' × ' + qf(ideal.moonPull, 2) + ' = ' + qf(ideal.springRange, 2) + ' m · neap range = ' + qf(ideal.neapRange, 2) + ' m';
    el.tideMathNext.textContent = 'Next spring: day ' + qf(ideal.firstSpringDay, 1) + ' · next neap: ' + (ideal.firstNeapDay == null ? 'after day 30' : 'day ' + qf(ideal.firstNeapDay, 1));
    if (state === 'done' && run) {
      const gap = run.metrics.maxRange - ideal.maxRange;
      const word = gap >= 0 ? 'above' : 'below';
      el.tideFormulaCompare.textContent = 'Ideal max range: ' + qf(ideal.maxRange, 2) + ' m. Measured bay: ' + qf(run.metrics.maxRange, 2) + ' m — measured is ' + qf(Math.abs(gap), 2) + ' m ' + word + ' ideal.';
    } else {
      el.tideFormulaCompare.textContent = 'Ideal max range: ' + qf(ideal.maxRange, 2) + ' m. Run the month to compare it with the measured bay.';
    }
  }

  function updateReadyUI() {
    previewSim = P.simulate(dials);
    const ideal = previewSim.ideal;
    const strip = startStripCopy(ideal);
    const startSample = P.sampleAt(previewSim, 0.05);

    el.tideNoteMain.textContent = '30-day lunar month starting on a ' + P.PHASES[dials.moonPhase % 8].name + '.';
    let sub = '';
    if (ideal.startType === 'spring') sub = 'Sun and Moon pull in line: a spring tide opens the month. Ideal next neap tide: day ' + qf(ideal.firstNeapDay, 1) + '.';
    else if (ideal.startType === 'neap') sub = 'Sun and Moon pull at right angles: a neap tide opens the month. Ideal next spring tide: day ' + qf(ideal.firstSpringDay, 1) + '.';
    else sub = 'Ideal next spring tide: day ' + qf(ideal.firstSpringDay, 1) + ' · next neap tide: day ' + (ideal.firstNeapDay == null ? '—' : qf(ideal.firstNeapDay, 1)) + '.';
    if (dials.pattern === 'mixed') sub += ' Mixed coast: two unequal highs each day.';
    if (dials.pattern === 'diurnal') sub += ' Diurnal coast: one high and one low each day.';
    el.tideNoteSub.textContent = sub;

    updateLearn(ideal, null);

    // telemetry preview
    el.tideLevelValue.textContent = signed(startSample.level, 2);
    el.tideRangeValue.textContent = qf(startSample.range, 2) + ' m';
    el.tideShoreValue.textContent = qf(P.clamp(-startSample.level / measuredSpringHalf(previewSim), 0, 1) * 100, 0) + '%';
    el.tideChip.setAttribute('data-mode', startSample.rising ? 'flood' : 'ebb');
    el.tideChipText.textContent = startSample.rising ? 'FLOOD ↑' : 'EBB ↓';
    el.tideMiniSpring.textContent = qf(startSample.factor * 100, 0);
    el.tideMiniMoon.textContent = P.PHASES[Math.floor(startSample.phaseIndex + 1e-6) % 8].name;
    el.tideMiniMoonSub.textContent = 'day 0 of 30';
    el.tideMiniNext.textContent = ideal.firstSpringDay === 0 ? 'now' : 'day ' + qf(ideal.firstSpringDay, 1);
    el.tideMiniHighs.textContent = ideal.highsPerDay === 1 ? '1' : '2';
    el.tideMiniHighsSub.textContent = dials.pattern === 'diurnal' ? 'diurnal' : dials.pattern === 'mixed' ? 'mixed semidiurnal' : 'semidiurnal';

    // results preview (ideal)
    el.tideResultTime.textContent = 'Not run yet';
    el.tideLowTag.textContent = 'PREDICTED';
    el.tideLowTag.className = 'tag tag--predicted';
    el.tideLowValue.textContent = qf(ideal.maxRange, 2);
    el.tideLowSub.textContent = 'ideal spring range · bay ×' + qf(dials.bay / 100, 2) + ' · Moon pull ×' + qf(ideal.moonPull, 2);
    el.tideStatusStrip.className = 'status-strip status-strip--' + (ideal.startType === 'spring' ? 'bleached' : ideal.startType === 'neap' ? 'thriving' : 'stressed');
    el.tideStatusIcon.textContent = strip.icon;
    el.tideStatusTitle.textContent = strip.title;
    el.tideStatusSub.textContent = strip.sub;
    el.tideStatusBadge.textContent = 'IDEAL';
    el.tideFactStart.textContent = startLabel(ideal.startType);
    el.tideFactNextSpring.textContent = ideal.firstSpringDay === 0 ? 'now' : 'day ' + qf(ideal.firstSpringDay, 1);
    el.tideFactNextNeap.textContent = ideal.firstNeapDay == null ? 'after day 30' : (ideal.firstNeapDay === 0 ? 'now' : 'day ' + qf(ideal.firstNeapDay, 1));
    el.tideFactHighs.textContent = ideal.highsPerDay === 1 ? '1' : (dials.pattern === 'mixed' ? '2 unequal' : '2 equal');
    el.tideFactHigh.textContent = '—';
    el.tideFactLow.textContent = '—';
    el.tideFactGrunion.textContent = '—';
    el.tideFactExposure.textContent = '—';
    el.tideResultsFoot.textContent = 'Change a dial to update the prediction.';
    el.tideSaveBtn.disabled = true;
    el.tideSaveNote.textContent = 'Finish a month to save the result.';
    el.tideSaveNote.className = 'result-save-note';

    el.tideDayReadout.textContent = '0.0';
    el.tideRunBtnLabel.textContent = 'Run a month';
    el.tideDropRigLabel.textContent = 'Run this rig';
    el.tideChip.setAttribute('data-mode', startSample.rising ? 'flood' : 'ebb');
  }

  function resetTimelineReady() {
    el.tideTimelineStatus.textContent = 'READY';
    el.tideTimelineStatus.setAttribute('data-mode', 'ready');
    el.tideEventSpring.textContent = '—';
    el.tideEventNeap.textContent = '—';
    setTideEvent('spring', false);
    setTideEvent('neap', false);
    el.tidePrevKey.hidden = true;
    el.tideKeyTableBody.innerHTML = '<tr><td colspan="5">Run a month to fill the bay numbers at key moments.</td></tr>';
    clearReadout();
  }

  function clearReadout() {
    el.tideReadoutDay.textContent = '—';
    el.tideReadoutLevel.textContent = '—';
    el.tideReadoutRange.textContent = '—';
    el.tideReadoutFactor.textContent = '—';
    el.tideReadoutDirection.textContent = '—';
    el.tideReadoutClear.hidden = true;
  }

  function resetToReady() {
    state = 'ready';
    playing = false;
    sim = null;
    renderDay = 0;
    anchorDay = 0;
    cursorDay = null;
    cursorSource = null;
    challengeAttempt = null;
    updateReadyUI();
    updateHudState();
    updateControlIcons();
    renderChallenges();
    drawGraph();
    resetTimelineReady();
    el.tideCompare.hidden = true;
  }

  /* ------------------------------------------------------------------ */
  /* Run playback                                                       */
  /* ------------------------------------------------------------------ */

  function startRun() {
    prevSim = lastCompleted;
    sim = P.simulate(dials);
    state = 'running';
    playing = true;
    renderDay = 0;
    anchorDay = 0;
    startedAt = performance.now();
    challengeAttempt = null;
    liveMaxRange = 0;
    cursorDay = null;
    cursorSource = null;

    el.tideSaveBtn.disabled = true;
    el.tideSaveNote.textContent = 'Finish the month to save the result.';
    el.tideSaveNote.className = 'result-save-note';
    el.tideRunBtnLabel.textContent = 'Restart the month';
    el.tideDropRigLabel.textContent = 'Restart rig';
    el.tideResultTime.textContent = 'Running…';
    el.tideCompare.hidden = true;
    el.tidePrevKey.hidden = !prevSim;

    updateControlIcons();
    updateHudState();
    setTimelineStatus('RUNNING', 'running');
    renderChallenges();
    updateLiveSample(P.sampleAt(sim, 0), false);
    el.tideLowTag.textContent = 'MEASURED';
    el.tideLowTag.className = 'tag tag--measured';
    el.tideLowValue.textContent = '0.00';
    el.tideLowSub.textContent = 'running… ideal max range ' + qf(sim.ideal.maxRange, 2) + ' m';

    if (activeChallenge) el.tidePresetNote.textContent = activeChallenge.name + ': run the whole month to score this challenge.';
    else el.tidePresetNote.textContent = 'Running the lunar month…';
  }

  function advance(now) {
    if (state !== 'running' || !playing || !sim) return;
    const elapsed = ((now - startedAt) / 1000) * speed;
    renderDay = anchorDay + (elapsed / SEASON_SECONDS) * P.DAYS;
    if (renderDay >= P.DAYS) {
      renderDay = P.DAYS;
      finishRun();
      return;
    }
    const sample = P.sampleAt(sim, renderDay);
    updateLiveSample(sample, true);
    el.tideDayReadout.textContent = qf(renderDay, 1);
    el.tideHudHint.textContent = 'Day ' + qf(renderDay, 1) + ' · ' + (sample.rising ? 'flood (rising)' : 'ebb (falling)') + ' · level ' + signed(sample.level, 2) + ' m';
    updateGraphPlayhead();
  }

  function finishRun() {
    playing = false;
    state = 'done';
    renderDay = P.DAYS;
    const last = P.sampleAt(sim, P.DAYS);
    updateLiveSample(last, true);
    updateControlIcons();
    updateHudState();
    updateResultsDone();
    updateLearn(P.computeIdeal(dials), sim);
    setTimelineStatus('FINISHED', 'done');
    updateKeyMoments();
    updateCompareTable();

    if (activeChallenge) {
      const res = activeChallenge.evaluate(sim);
      challengeAttempt = { challengeId: activeChallenge.id, title: activeChallenge.name, passed: res.passed, text: res.text };
      recordBest(activeChallenge.id, res.passed, res.text);
      if (res.passed && Lab && Lab.recordAnswer) Lab.recordAnswer('tide', true);
      renderChallenges();
      el.tidePresetNote.textContent = activeChallenge.name + ': ' + (res.passed ? 'PASS' : 'MISS') + ' — ' + res.text;
    } else {
      el.tidePresetNote.textContent = 'Month finished. Change a dial or switch preset to keep this run for comparison.';
    }

    lastCompleted = sim;
    el.tideSaveBtn.disabled = false;
    el.tideSaveNote.textContent = 'Result ready. Choose Save this run to keep a copy.';
    el.tideSaveNote.className = 'result-save-note';
    el.tideRunBtnLabel.textContent = 'Run again';
    el.tideDropRigLabel.textContent = 'Run this rig';

    Lab.markVisited('tide', challengeAttempt && challengeAttempt.passed ? { challenge: true } : undefined);
  }

  function updateResultsDone() {
    const ideal = P.computeIdeal(dials);
    const m = sim.metrics;
    const strip = startStripCopy(ideal);
    const label = ideal.startType;

    el.tideResultTime.textContent = 'Peak: day ' + qf(m.maxHigh.day, 1);
    el.tideLowTag.textContent = 'MEASURED';
    el.tideLowTag.className = 'tag tag--measured';
    el.tideLowValue.textContent = qf(m.maxRange, 2);
    el.tideLowSub.textContent = 'measured max range · ideal was ' + qf(ideal.maxRange, 2) + ' m';
    el.tideStatusStrip.className = 'status-strip status-strip--' + (label === 'spring' ? 'bleached' : label === 'neap' ? 'thriving' : 'stressed');
    el.tideStatusIcon.textContent = strip.icon;
    el.tideStatusTitle.textContent = strip.title;
    el.tideStatusSub.textContent = 'Measured max range ' + qf(m.maxRange, 2) + ' m · ' + m.spawnCount + ' grunion spawn night' + (m.spawnCount === 1 ? '' : 's') + ' this month.';
    el.tideStatusBadge.textContent = 'MEASURED';

    el.tideFactStart.textContent = startLabel(label);
    el.tideFactNextSpring.textContent = ideal.firstSpringDay === 0 ? 'now' : 'day ' + qf(ideal.firstSpringDay, 1);
    el.tideFactNextNeap.textContent = ideal.firstNeapDay == null ? 'after day 30' : (ideal.firstNeapDay === 0 ? 'now' : 'day ' + qf(ideal.firstNeapDay, 1));
    el.tideFactHighs.textContent = highsText(sim);
    el.tideFactHigh.textContent = signed(m.maxLevel, 2) + ' m';
    el.tideFactLow.textContent = signed(m.minLevel, 2) + ' m';
    el.tideFactGrunion.textContent = m.spawnCount === 0 ? 'none' : m.spawnCount + (m.spawnCount === 1 ? ' night' : ' nights');
    el.tideFactExposure.textContent = qf(m.peakExposure, 0) + '%';
    el.tideResultsFoot.textContent = 'The shallow bay adds about 6% to the ideal range, and measured highs arrive about ' + P.LAG_H + ' h after the ideal peaks.';
  }

  function updateLiveSample(sample, live) {
    el.tideLevelValue.textContent = signed(sample.level, 2);
    el.tideRangeValue.textContent = qf(sample.range, 2) + ' m';
    const half = 0.5 * (sim || previewSim || P.simulate(dials)).ideal.springRange * P.SHALLOW_BOOST;
    el.tideShoreValue.textContent = qf(P.clamp(-sample.level / half, 0, 1) * 100, 0) + '%';
    const rising = sample.rising;
    el.tideChip.setAttribute('data-mode', rising ? 'flood' : 'ebb');
    el.tideChipText.textContent = rising ? 'FLOOD ↑' : 'EBB ↓';
    el.tideMiniSpring.textContent = qf(sample.factor * 100, 0);
    el.tideMiniMoon.textContent = P.PHASES[Math.floor(sample.phaseIndex + 1e-6) % 8].name;
    el.tideMiniMoonSub.textContent = 'day ' + qf(sample.day, 1) + ' of 30';
    el.tideDayReadout.textContent = qf(sample.day, 1);
    if (live && sim) {
      if (sample.range > liveMaxRange) liveMaxRange = sample.range;
      el.tideLowValue.textContent = qf(liveMaxRange, 2);
      el.tideLowSub.textContent = 'running… ideal max range ' + qf(sim.ideal.maxRange, 2) + ' m';
    }
  }

  /* ------------------------------------------------------------------ */
  /* HUD / controls                                                     */
  /* ------------------------------------------------------------------ */

  function updateControlIcons() {
    const running = state === 'running';
    el.tidePauseIcon.innerHTML = running ? ICON_PAUSE : ICON_PLAY;
    const label = running ? 'Pause the month' : state === 'paused' ? 'Continue the month' : state === 'done' ? 'Replay the month' : 'Start the month';
    el.tidePauseBtn.setAttribute('aria-label', label);
  }

  function updateSpeedUI() {
    const btns = root.querySelectorAll('.t-speed-btn');
    for (let i = 0; i < btns.length; i++) {
      const on = Number(btns[i].getAttribute('data-tide-speed')) === speed;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function updateHudState() {
    const chip = el.tideStatusChip;
    if (state === 'ready') {
      chip.setAttribute('data-mode', 'ready');
      chip.textContent = 'READY';
      el.tideHudHint.textContent = 'Press Run a month to start';
    } else if (state === 'running') {
      chip.setAttribute('data-mode', 'running');
      chip.textContent = 'RUNNING';
    } else if (state === 'paused') {
      chip.setAttribute('data-mode', 'paused');
      chip.textContent = 'PAUSED';
      el.tideHudHint.textContent = 'Paused · press play to continue';
    } else {
      chip.setAttribute('data-mode', 'done');
      chip.textContent = 'FINISHED';
      if (sim) el.tideHudHint.textContent = 'Month finished · max range ' + qf(sim.metrics.maxRange, 2) + ' m · ' + sim.metrics.spawnCount + ' grunion nights';
    }
  }

  function setTimelineStatus(text, mode) {
    el.tideTimelineStatus.textContent = text;
    el.tideTimelineStatus.setAttribute('data-mode', mode);
  }

  function togglePlay() {
    if (state === 'ready' || state === 'done') { startRun(); return; }
    if (state === 'running') {
      anchorDay = renderDay;
      playing = false;
      state = 'paused';
      setTimelineStatus('PAUSED', 'paused');
    } else if (state === 'paused') {
      startedAt = performance.now();
      anchorDay = renderDay;
      playing = true;
      state = 'running';
      setTimelineStatus('RUNNING', 'running');
    }
    updateControlIcons();
    updateHudState();
  }

  function resetRun() {
    resetToReady();
    el.tidePresetNote.textContent = DEFAULT_PRESET_NOTE;
  }

  /* ------------------------------------------------------------------ */
  /* Graph                                                              */
  /* ------------------------------------------------------------------ */

  function resizeGraph() {
    const parent = graphCanvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : graphCanvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(w * dpr));
    const ph = Math.max(1, Math.round(h * dpr));
    if (graphCanvas.width !== pw || graphCanvas.height !== ph) {
      graphCanvas.width = pw;
      graphCanvas.height = ph;
    }
    graphCssW = w;
    graphCssH = h;
    graphDpr = dpr;
  }

  function xForDay(day) {
    return graphLayout.x0 + P.clamp(day / P.DAYS, 0, 1) * (graphLayout.x1 - graphLayout.x0);
  }

  function yForLevel(v) {
    const span = graphLayout.y1 - graphLayout.y0;
    return graphLayout.y0 + ((graphLayout.maxY - v) / (2 * graphLayout.maxY)) * span;
  }

  function drawGraph() {
    if (!graphCtx) return;
    resizeGraph();
    const ctx = graphCtx;
    const w = graphCssW;
    const h = graphCssH;
    ctx.setTransform(graphDpr, 0, 0, graphDpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const x0 = w < 520 ? 40 : 48;
    const x1 = w - (w < 520 ? 12 : 18);
    const y0 = 28;
    const y1 = h - 26;
    graphLayout = { x0: x0, x1: x1, y0: y0, y1: y1, maxY: 2 };

    ctx.fillStyle = 'rgba(255, 253, 246, 0.6)';
    ctx.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));

    if (!sim) {
      ctx.fillStyle = '#5C6F79';
      ctx.font = '500 12px "DM Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Run a month to draw the tides.', x0 + (x1 - x0) / 2, y0 + (y1 - y0) / 2 - 6);
      ctx.font = '400 10.5px "Space Grotesk", Arial, sans-serif';
      ctx.fillText('Water level, spring–neap bands and grunion spawn highs will appear here.', x0 + (x1 - x0) / 2, y0 + (y1 - y0) / 2 + 13);
      ctx.textAlign = 'left';
      graphCanvas.setAttribute('aria-valuemax', '0');
      graphCanvas.setAttribute('aria-valuenow', '0');
      return;
    }

    const m = sim.metrics;
    const peak = Math.max(Math.abs(m.maxLevel), Math.abs(m.minLevel), measuredSpringHalf(sim));
    const maxY = Math.max(1, Math.ceil(peak * 1.12 * 2) / 2);
    graphLayout.maxY = maxY;

    // horizontal grid + labels
    ctx.lineWidth = 1;
    ctx.font = '500 9.5px "DM Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    const step = maxY <= 2 ? 0.5 : 1;
    for (let v = -maxY; v <= maxY + 1e-6; v += step) {
      const y = yForLevel(v);
      ctx.strokeStyle = Math.abs(v) < 1e-6 ? 'rgba(14, 42, 58, 0.4)' : 'rgba(14, 42, 58, 0.1)';
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
      ctx.fillStyle = '#5C6F79';
      ctx.textAlign = 'right';
      ctx.fillText((v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1), x0 - 6, y);
    }
    ctx.fillStyle = '#5C6F79';
    ctx.textAlign = 'left';
    ctx.fillText('METRES', 6, y0 - 14);

    // x grid + day labels
    ctx.textAlign = 'center';
    for (let d = 0; d < P.DAYS; d += 5) {
      const x = xForDay(d);
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.1)';
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y1);
      ctx.stroke();
      ctx.fillStyle = '#5C6F79';
      ctx.fillText(String(d), x, y1 + 13);
    }
    ctx.textAlign = 'right';
    ctx.fillText('DAYS', x1, y1 + 13);

    // spring / neap bands
    const samples = sim.samples;
    let bandStart = null;
    let bandType = null;
    function closeBand(endIdx) {
      if (bandStart == null) return;
      const d0 = samples[bandStart].day;
      const d1 = samples[Math.min(samples.length - 1, endIdx)].day;
      if (d1 - d0 < 0.2) { bandStart = null; bandType = null; return; }
      const bx0 = xForDay(d0);
      const bx1 = xForDay(d1);
      ctx.fillStyle = bandType === 'spring' ? 'rgba(255, 94, 58, 0.08)' : 'rgba(23, 166, 160, 0.08)';
      ctx.fillRect(bx0, y0, bx1 - bx0, y1 - y0);
      ctx.fillStyle = bandType === 'spring' ? 'rgba(255, 94, 58, 0.75)' : 'rgba(23, 166, 160, 0.7)';
      ctx.fillRect(bx0, y0, bx1 - bx0, 4);
      if (bx1 - bx0 > 42) {
        ctx.fillStyle = bandType === 'spring' ? 'rgba(200, 50, 31, 0.85)' : 'rgba(15, 128, 137, 0.9)';
        ctx.font = '600 8px "DM Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(bandType === 'spring' ? 'SPRING' : 'NEAP', (bx0 + bx1) / 2, y0 - 6);
      }
      bandStart = null;
      bandType = null;
    }
    for (let i = 0; i < samples.length; i += 12) {
      const s = samples[i];
      const type = s.factor >= 0.93 ? 'spring' : (s.factor <= 0.5 ? 'neap' : null);
      if (type !== bandType) {
        closeBand(i);
        if (type) { bandStart = i; bandType = type; }
      }
    }
    closeBand(samples.length - 1);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip();

    const stride = Math.max(1, Math.floor(samples.length / Math.max(200, (x1 - x0) * 1.5)));

    // previous run (faint dashed level line)
    if (prevSim) {
      ctx.save();
      ctx.strokeStyle = '#9AA3A8';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      const ps = prevSim.samples;
      for (let i = 0; i < ps.length; i += stride) {
        const x = xForDay(ps[i].day);
        const y = yForLevel(ps[i].level);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // envelope lines (+half and -half)
    ctx.save();
    ctx.strokeStyle = '#FF5E3A';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    [-1, 1].forEach(function (sign) {
      ctx.beginPath();
      for (let i = 0; i < samples.length; i += stride) {
        const x = xForDay(samples[i].day);
        const y = yForLevel(sign * samples[i].half);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    ctx.restore();

    // water level line
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < samples.length; i += stride) {
      const x = xForDay(samples[i].day);
      const y = yForLevel(samples[i].level);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#0F8089';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // high tide dots + grunion spawn highs
    sim.highs.forEach(function (ht) {
      const x = xForDay(ht.day);
      const y = yForLevel(ht.level);
      if (ht.spawn) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#FFC83D';
        ctx.fill();
        ctx.strokeStyle = '#0E2A3A';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(14, 42, 58, 0.5)';
        ctx.fill();
      }
    });

    // playhead
    if (renderDay > 0.01) {
      const px = xForDay(renderDay);
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, y0);
      ctx.lineTo(px, y1);
      ctx.stroke();
      const s = P.sampleAt(sim, renderDay);
      ctx.beginPath();
      ctx.arc(px, yForLevel(s.level), 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#0F8089';
      ctx.fill();
      ctx.strokeStyle = '#FFFDF6';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // cursor
    if (cursorDay != null) {
      const cx = xForDay(cursorDay);
      const s = P.sampleAt(sim, cursorDay);
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, y0);
      ctx.lineTo(cx, y1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, yForLevel(s.level), 4, 0, Math.PI * 2);
      ctx.fillStyle = '#FF5E3A';
      ctx.fill();
      ctx.strokeStyle = '#FFFDF6';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  function updateGraphPlayhead() {
    drawGraph();
  }

  function dayAtClientX(clientX) {
    const rect = graphCanvas.getBoundingClientRect();
    if (!rect.width) return 0;
    const x = clientX - rect.left;
    const ratio = P.clamp((x - graphLayout.x0) / Math.max(1, graphLayout.x1 - graphLayout.x0), 0, 1);
    return ratio * P.DAYS;
  }

  function emitCursor() {
    if (cursorDay == null || !sim) {
      clearReadout();
      graphCanvas.setAttribute('aria-valuenow', '0');
      graphCanvas.setAttribute('aria-valuetext', 'No day selected.');
      return;
    }
    const s = P.sampleAt(sim, cursorDay);
    el.tideReadoutDay.textContent = qf(cursorDay, 2) + ' d';
    el.tideReadoutLevel.textContent = signed(s.level, 2) + ' m';
    el.tideReadoutRange.textContent = qf(s.range, 2) + ' m';
    el.tideReadoutFactor.textContent = qf(s.factor * 100, 0) + '%';
    el.tideReadoutDirection.textContent = s.rising ? 'Flood ↑' : 'Ebb ↓';
    el.tideReadoutClear.hidden = false;
    graphCanvas.setAttribute('aria-valuenow', qf(cursorDay, 2));
    graphCanvas.setAttribute('aria-valuetext', 'Day ' + qf(cursorDay, 2) + ', water level ' + signed(s.level, 2) + ' metres, tidal range ' + qf(s.range, 2) + ' metres, ' + (s.rising ? 'flood tide' : 'ebb tide') + '.');
  }

  function bindGraph() {
    graphCanvas.addEventListener('pointermove', function (ev) {
      if (!sim) return;
      cursorDay = dayAtClientX(ev.clientX);
      cursorSource = 'pointer';
      emitCursor();
      drawGraph();
    });
    graphCanvas.addEventListener('pointerdown', function (ev) {
      if (!sim) return;
      cursorDay = dayAtClientX(ev.clientX);
      cursorSource = 'pointer';
      emitCursor();
      drawGraph();
    });
    graphCanvas.addEventListener('pointerleave', function () {
      if (cursorSource !== 'pointer') return;
      cursorDay = null;
      cursorSource = null;
      emitCursor();
      drawGraph();
    });
    graphCanvas.addEventListener('keydown', function (ev) {
      if (!sim) return;
      let next = cursorDay == null ? renderDay || P.DAYS : cursorDay;
      let handled = true;
      if (ev.key === 'ArrowLeft') next -= 0.5;
      else if (ev.key === 'ArrowRight') next += 0.5;
      else if (ev.key === 'PageUp') next -= 3;
      else if (ev.key === 'PageDown') next += 3;
      else if (ev.key === 'Home') next = 0;
      else if (ev.key === 'End') next = P.DAYS;
      else if (ev.key === 'Escape') {
        cursorDay = null;
        cursorSource = null;
        emitCursor();
        drawGraph();
        return;
      } else handled = false;
      if (!handled) return;
      ev.preventDefault();
      cursorDay = P.clamp(next, 0, P.DAYS);
      cursorSource = 'key';
      emitCursor();
      drawGraph();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Timeline details                                                   */
  /* ------------------------------------------------------------------ */

  function setTideEvent(name, on) {
    const node = root.querySelector('.event-key[data-tide-event="' + name + '"]');
    if (node) node.classList.toggle('is-reached', !!on);
  }

  function updateKeyMoments() {
    if (!sim) return;
    const ideal = P.computeIdeal(dials);
    const m = sim.metrics;
    const rows = [];
    function push(label, day, highlight) {
      rows.push({ label: label, day: day, sample: P.sampleAt(sim, day), highlight: !!highlight });
    }
    push('Start', 0, false);
    if (ideal.firstSpringDay > 0) push('First spring tide', ideal.firstSpringDay, false);
    if (ideal.firstNeapDay != null && ideal.firstNeapDay > 0) push('First neap tide', ideal.firstNeapDay, false);
    push('Highest high', m.maxHigh.day, true);
    push('Lowest low', m.minLow.day, true);
    push('Month end', P.DAYS, false);

    el.tideKeyTableBody.innerHTML = '';
    rows.forEach(function (row) {
      const tr = document.createElement('tr');
      if (row.highlight) tr.className = 'is-highlight';
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = row.label;
      tr.appendChild(th);
      [qf(row.day, 2), signed(row.sample.level, 2), qf(row.sample.range, 2), qf(row.sample.factor * 100, 0) + '%'].forEach(function (txt) {
        const td = document.createElement('td');
        td.textContent = txt;
        tr.appendChild(td);
      });
      el.tideKeyTableBody.appendChild(tr);
    });

    el.tideEventSpring.textContent = ideal.firstSpringDay === 0 ? 'day 0.00 (now)' : 'day ' + qf(ideal.firstSpringDay, 2);
    el.tideEventNeap.textContent = ideal.firstNeapDay == null ? 'after day 30' : (ideal.firstNeapDay === 0 ? 'day 0.00 (now)' : 'day ' + qf(ideal.firstNeapDay, 2));
    setTideEvent('spring', true);
    setTideEvent('neap', ideal.firstNeapDay != null);
  }

  function updateCompareTable() {
    if (!sim) return;
    const m = sim.metrics;
    el.tideCmpRangeNow.textContent = qf(m.maxRange, 2) + ' m';
    el.tideCmpHighNow.textContent = signed(m.maxLevel, 2) + ' m';
    el.tideCmpLowNow.textContent = signed(m.minLevel, 2) + ' m';
    el.tideCmpGrunionNow.textContent = String(m.spawnCount);
    if (prevSim) {
      const pm = prevSim.metrics;
      el.tideCmpRangePrev.textContent = qf(pm.maxRange, 2) + ' m';
      el.tideCmpHighPrev.textContent = signed(pm.maxLevel, 2) + ' m';
      el.tideCmpLowPrev.textContent = signed(pm.minLevel, 2) + ' m';
      el.tideCmpGrunionPrev.textContent = String(pm.spawnCount);
      el.tideCompareHint.textContent = 'Compared with your previous finished month.';
    } else {
      el.tideCmpRangePrev.textContent = '—';
      el.tideCmpHighPrev.textContent = '—';
      el.tideCmpLowPrev.textContent = '—';
      el.tideCmpGrunionPrev.textContent = '—';
      el.tideCompareHint.textContent = 'No earlier month yet. This run is the one to compare with next time.';
    }
    el.tideCompare.hidden = false;
  }

  /* ------------------------------------------------------------------ */
  /* Presets                                                            */
  /* ------------------------------------------------------------------ */

  function updatePresetButtons() {
    const btns = root.querySelectorAll('[data-tide-preset]');
    for (let i = 0; i < btns.length; i++) {
      const on = btns[i].getAttribute('data-tide-preset') === activePreset;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function loadPreset(preset) {
    dials = copy(preset.rig);
    activePreset = preset.id;
    activeChallenge = null;
    syncDialsUI();
    updatePresetButtons();
    resetToReady();
    el.tidePresetNote.textContent = preset.name + ': ' + preset.note;
  }

  function runAllPresets() {
    el.tideAllPresets.hidden = false;
    el.tideAllPresetsBody.innerHTML = '';
    PRESETS.forEach(function (preset) {
      const run = P.simulate(preset.rig);
      const m = run.metrics;
      const tr = document.createElement('tr');
      const cells = [
        preset.name,
        qf(m.maxRange, 2),
        qf(run.ideal.maxRange, 2),
        signed(m.maxLevel, 2),
        m.highsPerDayMeasured === 1 ? '1' : (m.unequalHighs ? '2 unequal' : '2 equal'),
        String(m.spawnCount)
      ];
      cells.forEach(function (txt, idx) {
        const cell = document.createElement(idx === 0 ? 'td' : 'td');
        cell.textContent = txt;
        tr.appendChild(cell);
      });
      el.tideAllPresetsBody.appendChild(tr);
    });
    el.tidePresetNote.textContent = 'All presets compared below. Pick a preset and press Run this rig to watch one.';
  }

  /* ------------------------------------------------------------------ */
  /* Challenges                                                         */
  /* ------------------------------------------------------------------ */

  function recordBest(challengeId, passed, text) {
    const cur = bests[challengeId];
    if (cur && cur.passed && !passed) return;
    bests[challengeId] = { passed: !!passed, text: text, at: new Date().toISOString() };
    Lab.lsSet(Lab.KEYS.tideBests, bests);
  }

  function renderChallenges() {
    const grid = el.tideChallengeGrid;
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
      rig.textContent = 'Start: ' + P.PHASES[ch.rig.moonPhase % 8].name + ' · ' + patternLabel(ch.rig.pattern) + ' · bay ' + ch.rig.bay + '% · Moon ' + Math.round(ch.rig.moonDist / 1000) + 'k km';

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
    el.tideClearBestsBtn.disabled = Object.keys(bests).length === 0;
  }

  function loadChallenge(ch) {
    activeChallenge = ch;
    activePreset = null;
    dials = copy(ch.rig);
    syncDialsUI();
    updatePresetButtons();
    resetToReady();
    el.tidePresetNote.textContent = ch.name + ' bay loaded. Tune the dials if you like, then press Run a month.';
    const stage = root.querySelector('.tide-stage');
    if (stage && stage.scrollIntoView) stage.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'center' });
  }

  function clearChallengeBests() {
    if (!Object.keys(bests).length) return;
    if (!window.confirm('Clear all saved Tide Lab challenge bests on this device?')) return;
    bests = {};
    Lab.lsRemove(Lab.KEYS.tideBests);
    const visited = Lab.getVisited();
    if (visited.tide && typeof visited.tide === 'object' && visited.tide.challenge) {
      delete visited.tide.challenge;
      Lab.lsSet(Lab.KEYS.visited, visited);
      Lab.renderStudyMap();
    }
    renderChallenges();
  }

  /* ------------------------------------------------------------------ */
  /* Saved runs + import / export                                       */
  /* ------------------------------------------------------------------ */

  function isValidSave(raw) {
    return !!raw && typeof raw === 'object' && typeof raw.id === 'string' && raw.id && raw.setup && typeof raw.setup === 'object' && raw.results && typeof raw.results === 'object';
  }

  function loadStored() {
    const storedSaves = Lab.lsGet(Lab.KEYS.tideSaves, []);
    savedRuns = Array.isArray(storedSaves) ? storedSaves.filter(isValidSave) : [];
    const storedBests = Lab.lsGet(Lab.KEYS.tideBests, {});
    bests = storedBests && typeof storedBests === 'object' && !Array.isArray(storedBests) ? storedBests : {};
  }

  function setSavedStatus(text, kind) {
    el.tideSavedStatus.textContent = text || '';
    el.tideSavedStatus.classList.toggle('is-success', kind === 'success');
    el.tideSavedStatus.classList.toggle('is-error', kind === 'error');
  }

  function sanitizeSetup(raw) {
    const out = copy(DEFAULTS);
    if (!raw || typeof raw !== 'object') return out;
    out.moonPhase = clampDial('moonPhase', raw.moonPhase);
    out.pattern = clampDial('pattern', raw.pattern);
    out.bay = clampDial('bay', raw.bay);
    out.moonDist = clampDial('moonDist', raw.moonDist);
    return out;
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

  function buildSaveRecord() {
    const ideal = P.computeIdeal(dials);
    const m = sim.metrics;
    return {
      id: 'tide-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      savedAt: new Date().toISOString(),
      setup: copy(dials),
      results: {
        startType: ideal.startType,
        pattern: dials.pattern,
        maxRange: m.maxRange,
        maxLevel: m.maxLevel,
        minLevel: m.minLevel,
        initialRange: m.initialRange,
        spawnCount: m.spawnCount,
        highsPerDay: m.highsPerDayMeasured,
        unequalHighs: m.unequalHighs,
        idealMaxRange: ideal.maxRange
      },
      challenge: challengeAttempt ? { title: challengeAttempt.title, passed: !!challengeAttempt.passed, text: challengeAttempt.text } : null
    };
  }

  function saveCurrentRun() {
    if (state !== 'done' || !sim) return;
    savedRuns.unshift(buildSaveRecord());
    const ok = Lab.lsSet(Lab.KEYS.tideSaves, savedRuns);
    renderSaved();
    el.tideSaveNote.textContent = ok ? 'Saved. It is listed under Saved runs.' : 'Saved for this visit only. Browser storage is blocked.';
    el.tideSaveNote.className = 'result-save-note ' + (ok ? 'is-success' : 'is-error');
    setSavedStatus(ok ? 'Run saved on this device.' : 'Browser storage is blocked.', ok ? 'success' : 'error');
  }

  function removeSavedRun(id) {
    savedRuns = savedRuns.filter(function (r) { return r.id !== id; });
    Lab.lsSet(Lab.KEYS.tideSaves, savedRuns);
    renderSaved();
    setSavedStatus('Saved run removed.', 'success');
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
    el.tidePresetNote.textContent = 'Saved bay loaded. Press Run a month to replay it.';
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  }

  function formatSavedSetup(run) {
    const s = run.setup;
    return P.PHASES[s.moonPhase % 8].name + ' · ' + patternLabel(s.pattern) + ' · bay ' + s.bay + '% · Moon ' + Math.round(s.moonDist / 1000) + 'k km';
  }

  function formatSavedResult(run) {
    const r = run.results;
    return 'Max range ' + qf(r.maxRange, 2) + ' m · highest ' + signed(r.maxLevel, 2) + ' m · lowest ' + signed(r.minLevel, 2) + ' m · ' + r.highsPerDay + (r.unequalHighs ? ' unequal' : '') + ' high' + (r.highsPerDay === 1 ? '' : 's') + '/day · ' + r.spawnCount + ' grunion night' + (r.spawnCount === 1 ? '' : 's');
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
    name.textContent = 'Tide month';
    top.appendChild(name);

    const date = document.createElement('span');
    date.className = 'saved-jump-date';
    date.textContent = formatSavedDate(run.savedAt);
    top.appendChild(date);

    const tag = document.createElement('span');
    tag.className = 'saved-jump-tag';
    tag.textContent = startLabel(run.results.startType).toUpperCase();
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
    loadBtn.title = 'Load this saved bay into Tide Lab';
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
    el.tideSavedMeta.textContent = count
      ? count + (count === 1 ? ' saved run' : ' saved runs') + ' on this device.'
      : 'No saved runs yet. Run a month, then choose Save this run.';
    el.tideDownloadBtn.disabled = count === 0;
    el.tideClearSavedBtn.disabled = count === 0;
    el.tideDownloadBtn.title = count ? 'Download all Swimmy Science data as a JSON file' : 'No saved runs to download';
    el.tideClearSavedBtn.title = count ? 'Remove all saved runs from this device' : 'No saved runs to clear';
    el.tideSavedList.innerHTML = '';
    savedRuns.forEach(function (run) { el.tideSavedList.appendChild(buildSavedItem(run)); });
  }

  function downloadData() {
    const data = Lab.exportAll();
    data.data[Lab.KEYS.tideSaves] = savedRuns;
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'swimmy-science-tide-data.json';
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
    if (!window.confirm('Clear all saved Tide Lab runs on this device?')) return;
    savedRuns = [];
    Lab.lsRemove(Lab.KEYS.tideSaves);
    renderSaved();
    setSavedStatus('All saved runs removed.', 'success');
  }

  /* ------------------------------------------------------------------ */
  /* Share                                                              */
  /* ------------------------------------------------------------------ */

  function buildShareUrl() {
    const parts = [
      'moon=' + dials.moonPhase,
      'pattern=' + dials.pattern,
      'bay=' + dials.bay,
      'dist=' + dials.moonDist
    ];
    if (state === 'done' && sim) {
      parts.push('res=' + encodeURIComponent(startLabel(sim.ideal.startType).toUpperCase() + ', max range ' + qf(sim.metrics.maxRange, 2) + ' m'));
    }
    return window.location.origin + window.location.pathname + '#tide&' + parts.join('&');
  }

  function shareTide() {
    const url = buildShareUrl();
    function ok() {
      el.tideShareStatus.textContent = 'Link copied. It opens this bay' + (state === 'done' && sim ? ' with the result summary.' : '.');
      el.tideShareStatus.className = 'share-status is-success';
    }
    function fail() {
      el.tideShareStatus.textContent = url;
      el.tideShareStatus.className = 'share-status';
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
    if (parts[0] !== 'tide') return;
    let changed = false;
    let sharedRes = null;
    parts.slice(1).forEach(function (piece) {
      const idx = piece.indexOf('=');
      if (idx < 0) return;
      const key = piece.slice(0, idx);
      const value = decodeURIComponent(piece.slice(idx + 1));
      if (key === 'moon') { dials.moonPhase = clampDial('moonPhase', value); changed = true; }
      else if (key === 'pattern') { dials.pattern = clampDial('pattern', value); changed = true; }
      else if (key === 'bay') { dials.bay = clampDial('bay', value); changed = true; }
      else if (key === 'dist') { dials.moonDist = clampDial('moonDist', value); changed = true; }
      else if (key === 'res') sharedRes = value;
    });
    if (!changed && !sharedRes) return;
    if (changed) {
      syncDialsUI();
      activePreset = null;
      activeChallenge = null;
      updatePresetButtons();
      resetToReady();
      el.tidePresetNote.textContent = DEFAULT_PRESET_NOTE;
    }
    el.tideShareStatus.textContent = sharedRes ? 'Shared bay loaded. Shared result: ' + sharedRes + '.' : 'Shared bay loaded.';
    el.tideShareStatus.className = 'share-status is-success';
  }

  /* ------------------------------------------------------------------ */
  /* Frame loop                                                         */
  /* ------------------------------------------------------------------ */

  function isSpawnNow(run, sample) {
    if (!run || !sample) return false;
    const spawns = run.metrics.spawns;
    for (let i = 0; i < spawns.length; i++) {
      if (Math.abs(spawns[i].t - sample.t) <= 10) return true;
    }
    return false;
  }

  function currentFrame() {
    const activeSim = sim || previewSim;
    if (!activeSim) return null;
    if (!sim) {
      const s = P.sampleAt(previewSim, 0.05);
      return { sample: s, run: previewSim, spawn: false };
    }
    const s = state === 'done' ? sim.samples[sim.samples.length - 1] : P.sampleAt(sim, renderDay);
    const sample = {
      t: s.t, day: s.day, hour: s.hour, level: s.level, half: s.half, range: s.range,
      factor: s.factor, phaseIndex: s.phaseIndex, rising: s.rising == null ? true : s.rising
    };
    return { sample: sample, run: sim, spawn: isSpawnNow(sim, sample) };
  }

  function loop(now) {
    window.requestAnimationFrame(loop);
    if (Lab.getActiveTab() !== 'tide') return;
    advance(now);
    const frameInfo = currentFrame();
    if (!frameInfo) return;
    const s = frameInfo.sample;
    const springHalf = 0.5 * frameInfo.run.ideal.springRange * P.SHALLOW_BOOST;
    scene.draw({
      level: s.level,
      range: s.range,
      factor: s.factor,
      day: s.day,
      phaseIndex: s.phaseIndex,
      rising: s.rising,
      spawn: frameInfo.spawn
    }, {
      springHalf: springHalf,
      pattern: dials.pattern,
      moonStart: dials.moonPhase
    }, now / 1000);
    if (sim) drawGraph();
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                               */
  /* ------------------------------------------------------------------ */

  function init() {
    root = document.getElementById('tideRoot');
    if (!root) return;

    const style = document.createElement('style');
    style.id = 'tideStyles';
    style.textContent = CSS;
    document.head.appendChild(style);

    root.innerHTML = TEMPLATE;
    IDS.forEach(function (id) { el[id] = document.getElementById(id); });

    scene = Scene.create(el.tideCanvas);
    graphCanvas = el.tideTimelineCanvas;
    graphCtx = graphCanvas.getContext('2d');
    bindGraph();
    if (window.ResizeObserver && graphCanvas.parentElement) {
      new ResizeObserver(function () { drawGraph(); }).observe(graphCanvas.parentElement);
    }
    window.addEventListener('resize', function () { drawGraph(); });

    el.tideMoonRange.addEventListener('input', function () { applyDial('moonPhase', el.tideMoonRange.value); });
    el.tideBayRange.addEventListener('input', function () { applyDial('bay', el.tideBayRange.value); });
    bindNumber('bay', el.tideBayNumber);
    el.tideDistRange.addEventListener('input', function () { applyDial('moonDist', el.tideDistRange.value); });
    bindNumber('moonDist', el.tideDistNumber);

    const pBtns = el.tidePatternGroup.querySelectorAll('.t-seg-btn');
    for (let i = 0; i < pBtns.length; i++) {
      pBtns[i].addEventListener('click', function () { applyDial('pattern', pBtns[i].getAttribute('data-pattern')); });
    }

    el.tideRunBtn.addEventListener('click', startRun);
    el.tideResetBtn.addEventListener('click', resetRun);
    el.tideDropRigBtn.addEventListener('click', startRun);
    el.tidePauseBtn.addEventListener('click', togglePlay);
    el.tideResetDialsBtn.addEventListener('click', function () {
      dials = copy(DEFAULTS);
      activePreset = null;
      activeChallenge = null;
      syncDialsUI();
      updatePresetButtons();
      resetToReady();
      el.tidePresetNote.textContent = 'Dials reset to the new-moon start.';
    });
    el.tideShareBtn.addEventListener('click', shareTide);
    el.tideSaveBtn.addEventListener('click', saveCurrentRun);
    el.tideRunAllBtn.addEventListener('click', runAllPresets);
    el.tideClearBestsBtn.addEventListener('click', clearChallengeBests);
    el.tideReadoutClear.addEventListener('click', function () {
      cursorDay = null;
      cursorSource = null;
      emitCursor();
      drawGraph();
    });

    const speedBtns = root.querySelectorAll('.t-speed-btn');
    for (let i = 0; i < speedBtns.length; i++) {
      speedBtns[i].addEventListener('click', function () {
        speed = Number(speedBtns[i].getAttribute('data-tide-speed')) || 1;
        if (state === 'running' && playing) {
          anchorDay = renderDay;
          startedAt = performance.now();
        }
        updateSpeedUI();
      });
    }

    const presetBtns = root.querySelectorAll('[data-tide-preset]');
    for (let i = 0; i < presetBtns.length; i++) {
      presetBtns[i].addEventListener('click', function () {
        const preset = PRESET_BY_ID[presetBtns[i].getAttribute('data-tide-preset')];
        if (preset) loadPreset(preset);
      });
    }

    el.tideImportBtn.addEventListener('click', function () {
      el.tideImportInput.value = '';
      el.tideImportInput.click();
    });
    el.tideImportInput.addEventListener('change', function () {
      handleImportFile(el.tideImportInput.files && el.tideImportInput.files[0]);
    });
    el.tideDownloadBtn.addEventListener('click', downloadData);
    el.tideClearSavedBtn.addEventListener('click', clearSaved);

    window.addEventListener('hashchange', function () {
      if (String(window.location.hash || '').indexOf('&') !== -1) applyHashParams();
    });

    document.addEventListener('keydown', function (ev) {
      if (Lab.getActiveTab() !== 'tide') return;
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
