/* Swimmy Science — Root-Word Builder quick tool
 * Covers every root word from the study guide with a 6-question arcade round:
 * root -> meaning, meaning -> root, and build-the-word questions.
 * Renders into #rootsRoot and injects its own scoped CSS.
 */
(function () {
  'use strict';

  const Lab = window.SwimmyScience;
  const root = document.getElementById('rootsRoot');
  if (!root) return;

  /* ------------------------------------------------------------------ */
  /* Root data (study-guide order)                                      */
  /* ------------------------------------------------------------------ */

  const ROOTS = [
    { id: 'anemo', root: 'anemo-', meaning: 'wind', example: 'anemometer (a wind meter)' },
    { id: 'arthro', root: 'arthro-', meaning: 'joint', example: 'arthropod (jointed foot)' },
    { id: 'aqua', root: 'aqua-', meaning: 'water', example: 'aquaculture (growing life in water)', shared: true },
    { id: 'archaeo', root: 'archaeo-', meaning: 'ancient', example: 'archaeology (study of ancient things)' },
    { id: 'auto', root: 'auto-', meaning: 'self', example: 'autotroph (self-feeder)' },
    { id: 'branchi', root: 'branchi-', meaning: 'gills', example: 'branchial (of the gills)' },
    { id: 'cephal', root: 'cephal-', meaning: 'head', example: 'cephalopod (head-foot, like an octopus)' },
    { id: 'chem', root: 'chem-', meaning: 'chemical', example: 'chemosynthesis (making food with chemicals)' },
    { id: 'chlor', root: 'chlor-', meaning: 'green', example: 'chlorophyll (green leaf pigment)' },
    { id: 'dent', root: 'dent-', meaning: 'tooth', example: 'denticle (a small tooth-like scale)' },
    { id: 'derm', root: 'derm-', meaning: 'skin', example: 'dermis (a skin layer)' },
    { id: 'dors', root: 'dors-', meaning: 'back', example: 'dorsal fin (back fin)' },
    { id: 'echin', root: 'echin-', meaning: 'spiny', example: 'echinoderm (spiny skin, like a sea star)' },
    { id: 'ect', root: 'ect-', meaning: 'outside', example: 'ectotherm (an animal that gets heat from outside)', shared: true },
    { id: 'ex', root: 'ex-', meaning: 'out', example: 'exhale (breathe out)', shared: true },
    { id: 'extra', root: 'extra-', meaning: 'outside, beyond', example: 'extracellular (outside the cell)', shared: true },
    { id: 'en', root: 'en-', meaning: 'in, inside', example: 'encyst (enclose inside a cyst)', shared: true },
    { id: 'inter', root: 'inter-', meaning: 'between', example: 'intertidal (between the tides)' },
    { id: 'intra', root: 'intra-', meaning: 'within', example: 'intracellular (within the cell)', shared: true },
    { id: 'epi', root: 'epi-', meaning: 'upon, on top', example: 'epipelagic (top layer of the open ocean)' },
    { id: 'gastro', root: 'gastro-', meaning: 'stomach', example: 'gastropod (stomach-foot, like a snail)' },
    { id: 'halo', root: 'halo-', meaning: 'salt', example: 'halophyte (salt plant)' },
    { id: 'hydr', root: 'hydr-', meaning: 'water', example: 'hydrothermal (hot water vent)', shared: true },
    { id: 'ichthy', root: 'ichthy-', meaning: 'fish', example: 'ichthyology (study of fish)' },
    { id: 'macro', root: 'macro-', meaning: 'large', example: 'macroalgae (large algae, like kelp)' },
    { id: 'mes', root: 'mes-', meaning: 'middle', example: 'mesopelagic (middle layer of the open ocean)' },
    { id: 'met', root: 'met-', meaning: 'change', example: 'metamorphosis (change of form)', shared: true },
    { id: 'meta', root: 'meta-', meaning: 'change, after', example: 'metabolism (the body\u2019s chemical changes)', shared: true },
    { id: 'nemat', root: 'nemat-', meaning: 'thread', example: 'nematocyst (thread cell in a jellyfish stinger)' },
    { id: 'ocul', root: 'ocul-', meaning: 'eye', example: 'ocular lens (the eye lens of a microscope)' },
    { id: 'omni', root: 'omni-', meaning: 'all', example: 'omnivore (eats everything)' },
    { id: 'phago', root: 'phago-', meaning: 'eat', example: 'phagocytosis (cell eating)' },
    { id: 'photo', root: 'photo-', meaning: 'light', example: 'photosynthesis (build food with light)' },
    { id: 'phyll', root: '-phyll', meaning: 'leaf', example: 'chlorophyll (green leaf pigment)' },
    { id: 'phyte', root: '-phyte', meaning: 'plant', example: 'halophyte (salt plant)', shared: true },
    { id: 'phyt', root: '-phyt', meaning: 'plant', example: 'phytoplankton (plant plankton)', shared: true },
    { id: 'plasm', root: '-plasm', meaning: 'formed material, cell material', example: 'cytoplasm (cell material)', shared: true },
    { id: 'plast', root: '-plast', meaning: 'formed body, cell part', example: 'chloroplast (cell part that holds chlorophyll)', shared: true },
    { id: 'pod', root: 'pod-', meaning: 'foot', example: 'gastropod (stomach-foot)' },
    { id: 'pseud', root: 'pseud-', meaning: 'false', example: 'pseudopod (false foot)' },
    { id: 'therm', root: 'therm-', meaning: 'heat', example: 'thermocline (layer where heat drops fast)' },
    { id: 'troph', root: '-troph', meaning: 'food, nourishment', example: 'autotroph (self-feeder)' }
  ];
  const ROOT_BY_ID = {};
  ROOTS.forEach(function (r) { ROOT_BY_ID[r.id] = r; });

  const BUILD_POOL = [
    { q: 'Which roots build the word "gastropod" (a snail or slug)?', correct: 'gastro- (stomach) + pod- (foot)', wrong: ['gastro- (stomach) + -phyll (leaf)', 'cephal- (head) + pod- (foot)', 'echin- (spiny) + derm- (skin)'], why: 'gastro- = stomach and pod- = foot. A gastropod is a stomach-foot!', roots: ['gastro', 'pod'] },
    { q: 'Which roots build the word "cephalopod" (an octopus or squid)?', correct: 'cephal- (head) + pod- (foot)', wrong: ['cephal- (head) + -troph (food)', 'gastro- (stomach) + pod- (foot)', 'arthro- (joint) + pod- (foot)'], why: 'cephal- = head and pod- = foot. An octopus has its feet on its head!', roots: ['cephal', 'pod'] },
    { q: 'Which roots build the word "chlorophyll"?', correct: 'chlor- (green) + -phyll (leaf)', wrong: ['chlor- (green) + -plast (cell part)', 'photo- (light) + -phyll (leaf)', 'chlor- (green) + -phyte (plant)'], why: 'chlor- = green and -phyll = leaf. Chlorophyll is the green pigment in plants and algae.', roots: ['chlor', 'phyll'] },
    { q: 'Which roots build the word "echinoderm" (a sea star or sea urchin)?', correct: 'echin- (spiny) + derm- (skin)', wrong: ['echin- (spiny) + dent- (tooth)', 'ect- (outside) + derm- (skin)', 'echin- (spiny) + pod- (foot)'], why: 'echin- = spiny and derm- = skin. Sea stars and sea urchins have spiny skin.', roots: ['echin', 'derm'] },
    { q: 'Which roots build the word "arthropod" (a crab or shrimp)?', correct: 'arthro- (joint) + pod- (foot)', wrong: ['arthro- (joint) + derm- (skin)', 'auto- (self) + pod- (foot)', 'arthro- (joint) + -troph (food)'], why: 'arthro- = joint and pod- = foot. Crabs and shrimp have jointed legs.', roots: ['arthro', 'pod'] },
    { q: 'Which roots build the word "autotroph" (a plant or alga that makes its own food)?', correct: 'auto- (self) + -troph (food)', wrong: ['auto- (self) + photo- (light)', 'auto- (self) + -phyte (plant)', 'halo- (salt) + -troph (food)'], why: 'auto- = self and -troph = food. An autotroph feeds itself.', roots: ['auto', 'troph'] },
    { q: 'Which roots build the word "halophyte" (a plant that lives in salt water)?', correct: 'halo- (salt) + -phyte (plant)', wrong: ['halo- (salt) + -phyll (leaf)', 'hydr- (water) + -phyte (plant)', 'halo- (salt) + -plast (cell part)'], why: 'halo- = salt and -phyte = plant. Salt marsh plants and mangroves are halophytes.', roots: ['halo', 'phyte'] },
    { q: 'Which roots build the word "pseudopod" (the false foot an amoeba moves with)?', correct: 'pseud- (false) + pod- (foot)', wrong: ['pseud- (false) + -phyll (leaf)', 'pseud- (false) + -troph (food)', 'pod- (foot) + -plast (cell part)'], why: 'pseud- = false and pod- = foot. An amoeba pushes out a false foot to move and feed.', roots: ['pseud', 'pod'] },
    { q: 'Which roots build the word "hydrothermal" (a hot water vent on the sea floor)?', correct: 'hydr- (water) + therm- (heat)', wrong: ['halo- (salt) + therm- (heat)', 'hydr- (water) + -troph (food)', 'hydr- (water) + -phyll (leaf)'], why: 'hydr- = water and therm- = heat. Hydrothermal vents release hot water full of minerals.', roots: ['hydr', 'therm'] },
    { q: 'Which roots build the word "ichthyology" (the study of fish)?', correct: 'ichthy- (fish) + -logy (study of)', wrong: ['ichthy- (fish) + -troph (food)', 'hydro- (water) + -logy (study of)', 'branchi- (gills) + -logy (study of)'], why: 'ichthy- = fish. Ichthyology is the study of fish.', roots: ['ichthy'] },
    { q: 'Which roots build the word "omnivore" (an animal that eats plants and animals)?', correct: 'omni- (all) + -vore (eater)', wrong: ['omni- (all) + -troph (food)', 'auto- (self) + -vore (eater)', 'macro- (large) + -vore (eater)'], why: 'omni- = all. An omnivore eats all kinds of food.', roots: ['omni'] },
    { q: 'Which roots build the word "extracellular" (outside the cell)?', correct: 'extra- (outside) + cellular (of a cell)', wrong: ['intra- (within) + cellular (of a cell)', 'inter- (between) + cellular (of a cell)', 'extra- (outside) + -plast (cell part)'], why: 'extra- = outside and cellular = of a cell. Extracellular fluid is outside the cells.', roots: ['extra'] },
    { q: 'Which roots build the word "intracellular" (within the cell)?', correct: 'intra- (within) + cellular (of a cell)', wrong: ['extra- (outside) + cellular (of a cell)', 'inter- (between) + cellular (of a cell)', 'intra- (within) + -plasm (cell material)'], why: 'intra- = within and cellular = of a cell. Intracellular means inside the cell.', roots: ['intra'] },
    { q: 'Which roots build the word "intertidal" (the zone between high and low tide)?', correct: 'inter- (between) + tidal (of the tide)', wrong: ['intra- (within) + tidal (of the tide)', 'extra- (outside) + tidal (of the tide)', 'epi- (upon) + tidal (of the tide)'], why: 'inter- = between. The intertidal zone lies between high and low tide.', roots: ['inter'] },
    { q: 'Which roots build the word "epipelagic" (the top layer of the open ocean)?', correct: 'epi- (upon, on top) + pelagic (open ocean)', wrong: ['mes- (middle) + pelagic (open ocean)', 'epi- (upon, on top) + -phyll (leaf)', 'ect- (outside) + pelagic (open ocean)'], why: 'epi- = upon or on top. The epipelagic zone is the sunlit top layer of the open ocean.', roots: ['epi'] },
    { q: 'Which roots build the word "mesopelagic" (the middle layer of the open ocean)?', correct: 'mes- (middle) + pelagic (open ocean)', wrong: ['epi- (upon, on top) + pelagic (open ocean)', 'meta- (after) + pelagic (open ocean)', 'mes- (middle) + -plast (cell part)'], why: 'mes- = middle. The mesopelagic zone is the twilight middle layer.', roots: ['mes'] },
    { q: 'Which roots build the word "macroalgae" (large algae such as kelp)?', correct: 'macro- (large) + algae', wrong: ['micro- (small) + algae', 'macro- (large) + -phyll (leaf)', 'halo- (salt) + algae'], why: 'macro- = large. Macroalgae are large algae, like kelp and seaweed.', roots: ['macro'] },
    { q: 'Which roots build the word "phagocytosis" (cell eating)?', correct: 'phago- (eat) + cytosis (cell process)', wrong: ['photo- (light) + cytosis (cell process)', 'phago- (eat) + -troph (food)', 'pseud- (false) + cytosis (cell process)'], why: 'phago- = eat. Phagocytosis is how a cell engulfs and eats particles.', roots: ['phago'] },
    { q: 'Which roots build the word "photosynthesis" (building food with light)?', correct: 'photo- (light) + synthesis (putting together)', wrong: ['photo- (light) + -troph (food)', 'chem- (chemical) + synthesis (putting together)', 'photo- (light) + -phyll (leaf)'], why: 'photo- = light and synthesis = putting together. Plants and algae use light to build food.', roots: ['photo'] },
    { q: 'Which roots build the word "metamorphosis" (a change of form, like a tadpole to a frog)?', correct: 'meta- (change) + morphosis (form)', wrong: ['mes- (middle) + morphosis (form)', 'meta- (change) + -plasm (cell material)', 'arthro- (joint) + morphosis (form)'], why: 'meta- = change and morph = form. Metamorphosis is a change of body form.', roots: ['meta'] },
    { q: 'Which root builds the word "dorsal fin" (the fin on an animal\u2019s back)?', correct: 'dors- (back)', wrong: ['dent- (tooth)', 'derm- (skin)', 'dors- (belly)'], why: 'dors- = back. A shark\u2019s dorsal fin sits on its back.', roots: ['dors'] },
    { q: 'Which root builds the word "ocular lens" (the lens you look through)?', correct: 'ocul- (eye)', wrong: ['omni- (all)', 'ocul- (ear)', 'opt- (light)'], why: 'ocul- = eye. The ocular lens is the eyepiece you look into.', roots: ['ocul'] },
    { q: 'Which roots build the word "thermocline" (the layer where ocean temperature drops fast)?', correct: 'therm- (heat) + cline (slope, layer)', wrong: ['therm- (heat) + -phyll (leaf)', 'hydr- (water) + cline (slope, layer)', 'mes- (middle) + cline (slope, layer)'], why: 'therm- = heat. A thermocline is a layer where temperature falls quickly with depth.', roots: ['therm'] }
  ];

  /* ------------------------------------------------------------------ */
  /* State                                                              */
  /* ------------------------------------------------------------------ */

  const state = {
    round: null,
    rootQueue: [],
    buildQueue: [],
    best: null,
    roundsPlayed: 0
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
    return all.roots && typeof all.roots === 'object' ? all.roots : {};
  }

  function writeBest(score) {
    if (!Lab || !Lab.lsSet) return;
    const all = Lab.lsGet(Lab.KEYS.toolsBests, {});
    const base = all && typeof all === 'object' && !Array.isArray(all) ? all : {};
    const cur = base.roots && typeof base.roots === 'object' ? base.roots : {};
    base.roots = Object.assign({}, cur, { best: score, rounds: (cur.rounds || 0) + 1 });
    Lab.lsSet(Lab.KEYS.toolsBests, base);
    state.best = score;
    const el = document.getElementById('rtBest');
    if (el) el.textContent = score + ' / 6';
  }

  function markUsed() {
    if (Lab && Lab.markVisited) Lab.markVisited('roots');
  }

  /* ------------------------------------------------------------------ */
  /* CSS                                                                */
  /* ------------------------------------------------------------------ */

  function injectStyles() {
    if (document.getElementById('rootsStyles')) return;
    const style = document.createElement('style');
    style.id = 'rootsStyles';
    style.textContent = [
      '#rootsRoot .rt-layout { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr); gap: 14px; margin-top: 16px; align-items: start; }',
      '#rootsRoot .rt-card { padding: 16px; }',
      '#rootsRoot .rt-type { display: inline-block; padding: 2px 8px; font-family: var(--font-mono); font-size: 8.5px; font-weight: 500; letter-spacing: 0.06em; border: 1.5px solid var(--ink); border-radius: 99px; background: var(--sun-soft); }',
      '#rootsRoot .rt-type--build { background: var(--lagoon-soft); }',
      '#rootsRoot .rt-type--find { background: var(--coral-soft); }',
      '#rootsRoot .rt-scorebar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin: 10px 0 6px; font-family: var(--font-mono); font-size: 10px; color: var(--muted); }',
      '#rootsRoot .rt-scorebar b { color: var(--ink); font-weight: 500; }',
      '#rootsRoot .rt-scorebar .rt-best { margin-left: auto; padding: 2px 7px; background: var(--sun-soft); border: 1.5px solid var(--ink); border-radius: 99px; color: var(--ink); }',
      '#rootsRoot .rt-prompt { margin: 10px 0 10px; min-height: 56px; font-size: 17px; font-weight: 700; line-height: 1.3; }',
      '#rootsRoot .rt-prompt .rt-big { color: var(--coral-deep); font-family: var(--font-mono); font-size: 19px; font-weight: 500; }',
      '#rootsRoot .rt-options { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }',
      '#rootsRoot .rt-option { min-height: 52px; padding: 9px 11px; text-align: left; font-size: 13px; font-weight: 600; line-height: 1.25; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 12px; cursor: pointer; transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.12s ease; }',
      '#rootsRoot .rt-option:hover:not(:disabled) { transform: translate(-1px, -1px); box-shadow: 2.5px 2.5px 0 var(--ink); }',
      '#rootsRoot .rt-option:disabled { cursor: default; opacity: 0.94; }',
      '#rootsRoot .rt-option.is-correct { background: var(--lagoon-soft); box-shadow: 2px 2px 0 var(--ink); }',
      '#rootsRoot .rt-option.is-wrong { background: var(--coral-soft); }',
      '#rootsRoot .rt-feedback { margin-top: 10px; padding: 10px 11px; min-height: 46px; font-size: 12px; line-height: 1.42; border: 1.5px solid var(--line); border-radius: 12px; background: var(--paper-2); color: var(--ink-2); }',
      '#rootsRoot .rt-feedback.is-right { background: var(--lagoon-soft); border-color: var(--ink); }',
      '#rootsRoot .rt-feedback.is-wrong { background: var(--coral-soft); border-color: var(--ink); }',
      '#rootsRoot .rt-feedback b { color: var(--ink); }',
      '#rootsRoot .rt-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 11px; }',
      '#rootsRoot .rt-actions .btn { min-height: 38px; padding: 7px 13px; font-size: 12.5px; border-radius: 10px; box-shadow: 2px 2px 0 var(--ink); }',
      '#rootsRoot .rt-new { min-height: 30px; padding: 4px 9px; font-family: var(--font-mono); font-size: 9.5px; font-weight: 500; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 8px; cursor: pointer; }',
      '#rootsRoot .rt-new:hover { background: var(--sun-soft); }',
      '#rootsRoot .rt-map-note { margin: 0 0 9px; color: var(--ink-2); font-size: 11.5px; line-height: 1.4; }',
      '#rootsRoot .rt-map { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; max-height: 470px; overflow-y: auto; padding: 2px 4px 2px 2px; }',
      '#rootsRoot .rt-map-item { display: flex; align-items: baseline; gap: 6px; padding: 5px 7px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 8px; transition: background 0.15s ease, border-color 0.15s ease; }',
      '#rootsRoot .rt-map-item b { flex: 0 0 auto; color: var(--ink); font-family: var(--font-mono); font-size: 10.5px; font-weight: 500; }',
      '#rootsRoot .rt-map-item span { color: var(--ink-2); font-size: 10.5px; line-height: 1.25; }',
      '#rootsRoot .rt-map-item.is-focus { background: var(--sun-soft); border-color: var(--ink); box-shadow: 2px 2px 0 var(--ink); }',
      '#rootsRoot .rt-learn-card { margin-top: 14px; padding: 16px; }',
      '#rootsRoot .rt-learn-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 10px; }',
      '#rootsRoot .rt-learn-item { padding: 10px 11px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 12px; }',
      '#rootsRoot .rt-learn-item b { display: block; margin-bottom: 3px; font-size: 12.5px; }',
      '#rootsRoot .rt-learn-item p { margin: 0; color: var(--ink-2); font-size: 11.5px; line-height: 1.42; }',
      '#rootsRoot .rt-example { margin: 9px 0 0; padding: 9px 10px; background: var(--lagoon-soft); border: 1.5px solid var(--ink); border-radius: 11px; color: var(--ink-2); font-size: 11.5px; line-height: 1.4; }',
      '#rootsRoot .rt-example b { color: var(--ink); }',
      '@media (max-width: 980px) { #rootsRoot .rt-layout { grid-template-columns: minmax(0, 1fr); } #rootsRoot .rt-map { max-height: 320px; } #rootsRoot .rt-learn-grid { grid-template-columns: minmax(0, 1fr); } }',
      '@media (max-width: 560px) { #rootsRoot .rt-options { grid-template-columns: minmax(0, 1fr); } #rootsRoot .rt-map { grid-template-columns: minmax(0, 1fr); } }'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* ------------------------------------------------------------------ */
  /* Markup                                                             */
  /* ------------------------------------------------------------------ */

  function buildMarkup() {
    const mapItems = ROOTS.map(function (r) {
      return '<div class="rt-map-item" data-root-id="' + r.id + '"><b>' + r.root + '</b><span>' + r.meaning + '</span></div>';
    }).join('');

    root.innerHTML = '' +
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> Root-Word Builder · word roots · v0.1</p>' +
          '<h1>Build the word.<br><span class="highlight">Read the reef.</span></h1>' +
          '<p class="hero-sub">Most marine biology words are built from a few Greek and Latin roots. Play a 6-question round: roots to meanings, meanings to roots, and whole words built from parts.</p>' +
        '</div>' +
        '<ol class="howto" aria-label="How to use the Root-Word Builder">' +
          '<li><span class="howto-num">01</span><span><b>Read the clue</b><small>It shows a root, a meaning or a word.</small></span></li>' +
          '<li><span class="howto-num">02</span><span><b>Pick the best match</b><small>Four choices. One is right.</small></span></li>' +
          '<li><span class="howto-num">03</span><span><b>Use the root map</b><small>Every root from the study guide is on the right.</small></span></li>' +
        '</ol>' +
      '</section>' +

      '<div class="rt-layout">' +
        '<section class="panel rt-card" aria-labelledby="rtGameTitle">' +
          '<div class="panel-head panel-head--tight">' +
            '<div><p class="panel-kicker">ROUND · 6 QUESTIONS</p><h2 id="rtGameTitle">Root-word game</h2></div>' +
            '<button type="button" class="rt-new" data-rt="restart" title="Start a fresh round of 6 questions">New round</button>' +
          '</div>' +
          '<div class="rt-scorebar"><span>Score <b id="rtScore">0 / 6</b></span><span>Streak <b id="rtStreak">0</b></span><span class="rt-best">Best <span id="rtBest">—</span></span></div>' +
          '<span class="rt-type" id="rtType">ROOT → MEANING</span>' +
          '<p class="rt-prompt" id="rtPrompt" aria-live="polite"></p>' +
          '<div class="rt-options" id="rtOptions"></div>' +
          '<div class="rt-feedback" id="rtFeedback" aria-live="polite">Pick the best match.</div>' +
          '<div class="rt-actions"><span class="micro-label" id="rtProgress">Question 1 of 6</span><button type="button" class="btn btn-primary" id="rtNext" data-rt="next">Next question</button></div>' +
          '<p class="rt-example"><b>Study tip:</b> Break a new word into its roots. For example, <i>echinoderm</i> = echin- (spiny) + derm- (skin). Say the parts out loud to remember them.</p>' +
        '</section>' +

        '<section class="panel rt-card" aria-labelledby="rtMapTitle">' +
          '<div class="panel-head panel-head--tight"><div><p class="panel-kicker">STUDY GUIDE · ALL ROOTS</p><h2 id="rtMapTitle">Root map</h2></div><span class="tag tag--ideal">' + ROOTS.length + ' ROOTS</span></div>' +
          '<p class="rt-map-note">Every root from the study guide. Roots used in the current question light up in yellow after you answer.</p>' +
          '<div class="rt-map" id="rtMap" role="list" aria-label="Root words and meanings">' + mapItems + '</div>' +
        '</section>' +
      '</div>' +

      '<section class="panel rt-learn-card" aria-labelledby="rtLearnTitle">' +
        '<p class="panel-kicker">WHY IT MATTERS</p>' +
        '<h2 id="rtLearnTitle">Roots unlock new words on the final</h2>' +
        '<div class="rt-learn-grid">' +
          '<div class="rt-learn-item"><b>1 · Learn one root, read ten words</b><p>If you know <i>ichthy-</i> means fish, you can read ichthyology, ichthyoplankton and ichthyosaur. The same goes for <i>chlor-</i> (green), <i>photo-</i> (light) and <i>therm-</i> (heat).</p></div>' +
          '<div class="rt-learn-item"><b>2 · Position matters</b><p>Roots at the front are prefixes (cephal-, gastro-, pseudo-). Roots at the end are suffixes (-phyll, -phyte, -troph, -plasm). Prefixes come first in the word: cephalopod = cephal + pod.</p></div>' +
          '<div class="rt-learn-item"><b>3 · Tricky pairs</b><p><i>aqua-</i> and <i>hydr-</i> both mean water. <i>-phyte</i> and <i>-phyt</i> both mean plant. <i>met-</i> and <i>meta-</i> both point to change. Keep the example word next to each root in your notes.</p></div>' +
        '</div>' +
      '</section>';
  }

  /* ------------------------------------------------------------------ */
  /* Question building                                                  */
  /* ------------------------------------------------------------------ */

  function refillRootQueue() {
    if (state.rootQueue.length >= 4) return;
    state.rootQueue = state.rootQueue.concat(shuffle(ROOTS.map(function (r) { return r.id; })));
  }

  function pickRootId() {
    refillRootQueue();
    return state.rootQueue.shift();
  }

  function pickBuildItem() {
    if (!state.buildQueue || state.buildQueue.length === 0) {
      state.buildQueue = shuffle(BUILD_POOL.map(function (_, i) { return i; }));
    }
    return BUILD_POOL[state.buildQueue.shift()];
  }

  function makeMeaningQuestion(rootId) {
    const r = ROOT_BY_ID[rootId];
    const pool = shuffle(ROOTS.filter(function (o) { return o.id !== r.id && o.meaning !== r.meaning; }));
    const picked = [];
    const used = {};
    used[r.meaning] = true;
    for (let i = 0; i < pool.length && picked.length < 3; i++) {
      if (used[pool[i].meaning]) continue;
      used[pool[i].meaning] = true;
      picked.push(pool[i].meaning);
    }
    const options = shuffle([{ text: r.meaning, correct: true }].concat(picked.map(function (m) { return { text: m, correct: false }; })));
    return {
      type: 'ROOT → MEANING',
      typeClass: '',
      promptHtml: 'What does the root <span class="rt-big">' + r.root + '</span> mean?',
      promptText: 'What does the root ' + r.root + ' mean?',
      options: options,
      why: r.root + ' means "' + r.meaning + '". Example: ' + r.example + '.',
      roots: [r.id]
    };
  }

  function makeFindQuestion(rootId) {
    const r = ROOT_BY_ID[rootId];
    const pool = shuffle(ROOTS.filter(function (o) { return o.id !== r.id && o.meaning !== r.meaning; }));
    const picked = [];
    const usedMeaning = {};
    usedMeaning[r.meaning] = true;
    for (let i = 0; i < pool.length && picked.length < 3; i++) {
      if (usedMeaning[pool[i].meaning]) continue;
      usedMeaning[pool[i].meaning] = true;
      picked.push(pool[i]);
    }
    const options = shuffle([{ text: r.root + ' — ' + r.example.split(' (')[0], correct: true }].concat(
      picked.map(function (o) { return { text: o.root + ' — ' + o.example.split(' (')[0], correct: false }; })
    ));
    return {
      type: 'MEANING → ROOT',
      typeClass: 'rt-type--find',
      promptHtml: 'Which root means <span class="rt-big">' + r.meaning + '</span>?',
      promptText: 'Which root means ' + r.meaning + '?',
      options: options,
      why: r.root + ' means "' + r.meaning + '". Example: ' + r.example + '.',
      roots: [r.id]
    };
  }

  function makeBuildQuestion(item) {
    const options = shuffle([{ text: item.correct, correct: true }].concat(item.wrong.map(function (w) { return { text: w, correct: false }; })));
    return {
      type: 'BUILD THE WORD',
      typeClass: 'rt-type--build',
      promptHtml: item.q,
      promptText: item.q,
      options: options,
      why: item.why,
      roots: item.roots.slice()
    };
  }

  function buildRoundQuestions() {
    const qs = [];
    // 2 root -> meaning, 2 meaning -> root, 2 build-the-word
    qs.push(makeMeaningQuestion(pickRootId()));
    qs.push(makeBuildQuestion(pickBuildItem()));
    qs.push(makeFindQuestion(pickFindUnique()));
    qs.push(makeMeaningQuestion(pickRootId()));
    qs.push(makeBuildQuestion(pickBuildItem()));
    qs.push(makeFindQuestion(pickFindUnique()));
    return shuffle(qs);
  }

  function pickFindUnique() {
    // Find questions must have one clear answer, so skip roots that share a meaning.
    for (let tries = 0; tries < 60; tries++) {
      refillRootQueue();
      const idx = state.rootQueue.findIndex(function (id) { return !ROOT_BY_ID[id].shared; });
      if (idx === -1) continue;
      const id = state.rootQueue.splice(idx, 1)[0];
      return id;
    }
    return 'cephal';
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                          */
  /* ------------------------------------------------------------------ */

  function highlightRoots(ids) {
    const items = root.querySelectorAll('.rt-map-item');
    for (let i = 0; i < items.length; i++) {
      items[i].classList.toggle('is-focus', ids.indexOf(items[i].getAttribute('data-root-id')) !== -1);
    }
  }

  function startRound() {
    const questions = buildRoundQuestions();
    state.round = { questions: questions, index: 0, correct: 0, streak: 0, streakCarry: 0, answered: false, chosen: -1, done: false };
    renderRound();
  }

  function renderRound() {
    const round = state.round;
    if (!round) return;
    const promptEl = document.getElementById('rtPrompt');
    const optEl = document.getElementById('rtOptions');
    const fbEl = document.getElementById('rtFeedback');
    const typeEl = document.getElementById('rtType');
    const scoreEl = document.getElementById('rtScore');
    const streakEl = document.getElementById('rtStreak');
    const progEl = document.getElementById('rtProgress');
    const nextBtn = document.getElementById('rtNext');
    if (!promptEl || !optEl) return;

    if (scoreEl) scoreEl.textContent = round.correct + ' / 6';
    if (streakEl) streakEl.textContent = String(round.streak);

    if (round.done) {
      if (typeEl) {
        typeEl.textContent = 'ROUND COMPLETE';
        typeEl.className = 'rt-type';
      }
      promptEl.textContent = round.correct === 6 ? 'Perfect round! 6 out of 6.' : 'Round complete: ' + round.correct + ' out of 6.';
      optEl.innerHTML = '';
      fbEl.className = 'rt-feedback ' + (round.correct >= 5 ? 'is-right' : '');
      fbEl.innerHTML = '';
      const b = document.createElement('b');
      b.textContent = round.correct >= 5 ? 'Great work. ' : 'Good practice. ';
      fbEl.appendChild(b);
      fbEl.appendChild(document.createTextNode('Check the root map for any root you missed. Press New round for six fresh questions.'));
      if (progEl) progEl.textContent = 'Round complete';
      if (nextBtn) nextBtn.textContent = 'New round';
      highlightRoots([]);
      return;
    }

    const item = round.questions[round.index];
    if (typeEl) {
      typeEl.textContent = item.type;
      typeEl.className = 'rt-type ' + item.typeClass;
    }
    if (progEl) progEl.textContent = 'Question ' + (round.index + 1) + ' of 6';
    if (nextBtn) {
      nextBtn.textContent = 'Next question';
      nextBtn.style.visibility = round.answered ? 'visible' : 'hidden';
    }
    promptEl.innerHTML = item.promptHtml;
    optEl.innerHTML = '';
    item.options.forEach(function (opt, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rt-option';
      btn.setAttribute('data-rt', 'answer');
      btn.setAttribute('data-index', String(i));
      btn.textContent = opt.text;
      if (round.answered) {
        btn.disabled = true;
        if (opt.correct) btn.classList.add('is-correct');
        else if (i === round.chosen) btn.classList.add('is-wrong');
      }
      optEl.appendChild(btn);
    });
    if (!round.answered) {
      fbEl.className = 'rt-feedback';
      fbEl.textContent = 'Pick the best match.';
      highlightRoots([]);
    } else {
      highlightRoots(item.roots);
    }
  }

  function answerRound(index) {
    const round = state.round;
    if (!round || round.done || round.answered) return;
    const item = round.questions[round.index];
    const chosen = item.options[index];
    if (!chosen) return;
    round.answered = true;
    round.chosen = index;
    if (chosen.correct) {
      round.correct += 1;
      round.streak += 1;
    } else {
      round.streak = 0;
    }
    if (Lab && Lab.recordAnswer) Lab.recordAnswer('roots', chosen.correct);
    markUsed();
    if (round.index === round.questions.length - 1) {
      round.done = true;
      if (round.correct > 0 && (state.best == null || round.correct > state.best)) {
        writeBest(round.correct);
      } else if (state.round && round.correct > 0) {
        // Count the finished round even when it did not beat the best.
        if (Lab && Lab.lsSet) {
          const all = Lab.lsGet(Lab.KEYS.toolsBests, {});
          const base = all && typeof all === 'object' && !Array.isArray(all) ? all : {};
          const cur = base.roots && typeof base.roots === 'object' ? base.roots : {};
          base.roots = Object.assign({}, cur, { rounds: (cur.rounds || 0) + 1 });
          Lab.lsSet(Lab.KEYS.toolsBests, base);
        }
      }
    }
    const fbEl = document.getElementById('rtFeedback');
    if (fbEl) {
      fbEl.className = 'rt-feedback ' + (chosen.correct ? 'is-right' : 'is-wrong');
      fbEl.innerHTML = '';
      const b = document.createElement('b');
      b.textContent = chosen.correct ? 'Correct. ' : 'Not quite. ';
      fbEl.appendChild(b);
      fbEl.appendChild(document.createTextNode(item.why));
    }
    renderRound();
  }

  function nextQuestion() {
    const round = state.round;
    if (!round) return;
    if (round.done) {
      startRound();
      return;
    }
    if (!round.answered) return;
    round.index += 1;
    round.answered = false;
    round.chosen = -1;
    if (round.index >= round.questions.length) {
      round.done = true;
      if (round.correct > 0 && (state.best == null || round.correct > state.best)) writeBest(round.correct);
    }
    renderRound();
  }

  /* ------------------------------------------------------------------ */
  /* Events + init                                                      */
  /* ------------------------------------------------------------------ */

  function init() {
    injectStyles();
    const stored = readBests();
    state.best = typeof stored.best === 'number' ? stored.best : null;
    buildMarkup();

    root.addEventListener('click', function (ev) {
      const target = ev.target && ev.target.closest ? ev.target.closest('[data-rt]') : null;
      if (!target || !root.contains(target)) return;
      const action = target.getAttribute('data-rt');
      if (action === 'answer') {
        answerRound(Number(target.getAttribute('data-index')));
      } else if (action === 'next') {
        nextQuestion();
      } else if (action === 'restart') {
        startRound();
      }
    });

    const bestEl = document.getElementById('rtBest');
    if (bestEl) bestEl.textContent = state.best == null ? '—' : state.best + ' / 6';

    startRound();
  }

  init();
})();
