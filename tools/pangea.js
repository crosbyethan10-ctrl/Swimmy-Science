/* Swimmy Science — Pangea Puzzle quick tool */
(function () {
  'use strict';

  const Lab = window.SwimmyScience;
  const root = document.getElementById('pangeaRoot');
  if (!root || !Lab) return;

  const CSS = `
#pangeaRoot .pg-wrap { display: flex; flex-direction: column; gap: 14px; }
#pangeaRoot .pg-layout { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 0.85fr); gap: 14px; align-items: start; }
#pangeaRoot .pg-board-panel { padding: 14px; }
#pangeaRoot .pg-board { position: relative; width: 100%; aspect-ratio: 4 / 3; min-height: 310px; overflow: hidden; border: 2px solid var(--ink); border-radius: 15px; background:
  linear-gradient(rgba(255, 253, 246, 0.12) 1px, transparent 1px) 0 0 / 10% 10%,
  linear-gradient(90deg, rgba(255, 253, 246, 0.12) 1px, transparent 1px) 0 0 / 10% 10%,
  radial-gradient(circle at 70% 20%, #8FD8DC 0%, #45AAB8 45%, #14617B 100%);
  touch-action: none; user-select: none; -webkit-user-select: none; }
#pangeaRoot .pg-zone { position: absolute; left: 17%; top: 7%; width: 61%; height: 60%; border: 2px dashed rgba(255, 253, 246, 0.72); border-radius: 44% 46% 42% 48%; pointer-events: none; transition: border-color .25s ease, background .25s ease; }
#pangeaRoot .pg-zone::before { content: "PANGEA"; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(-12deg); color: rgba(255, 253, 246, 0.42); font-family: var(--font-display); font-size: clamp(14px, 2.2vw, 24px); letter-spacing: 0.1em; white-space: nowrap; pointer-events: none; }
#pangeaRoot .pg-board.is-complete .pg-zone { border-color: rgba(255, 240, 196, 0.9); background: rgba(255, 240, 196, 0.08); }
#pangeaRoot .pg-board.is-split .pg-zone { border-color: rgba(255, 253, 246, 0.25); background: transparent; }
#pangeaRoot .pg-fossil-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: 0; transition: opacity .6s ease; }
#pangeaRoot .pg-board.is-complete .pg-fossil-lines { opacity: 1; }
#pangeaRoot .pg-fossil-lines path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
#pangeaRoot .pg-cont { position: absolute; aspect-ratio: 1 / 1; padding: 0; margin: 0; background: transparent; border: 0; cursor: grab; touch-action: none; transform: translate(-50%, -50%); z-index: 2; line-height: 0; }
#pangeaRoot .pg-cont svg { display: block; width: 100%; height: 100%; overflow: visible; }
#pangeaRoot .pg-cont path { fill: var(--c); stroke: var(--ink); stroke-width: 4; stroke-linejoin: round; transition: fill .2s ease; }
#pangeaRoot .pg-cont.is-selected { z-index: 6; }
#pangeaRoot .pg-cont.is-selected path { stroke: var(--sun); stroke-width: 6; }
#pangeaRoot .pg-cont.is-dragging { transition: none !important; cursor: grabbing; z-index: 20; filter: drop-shadow(4px 6px 0 rgba(14, 42, 58, 0.4)); }
#pangeaRoot .pg-cont.is-locked path { stroke: var(--ink); stroke-width: 4; }
#pangeaRoot .pg-cont.is-locked { cursor: default; }
#pangeaRoot .pg-cont.is-snapping { transition: left .25s ease, top .25s ease; }
#pangeaRoot .pg-cont.is-wrong { animation: pg-shake .32s ease; }
@keyframes pg-shake { 0%,100% { margin-left: 0; } 25% { margin-left: -6px; } 75% { margin-left: 6px; } }
#pangeaRoot .pg-board.is-split .pg-cont { transition: left 1.8s ease, top 1.8s ease; }
#pangeaRoot .pg-name { position: absolute; left: 50%; bottom: 0; transform: translate(-50%, 105%); padding: 1px 6px; color: var(--ink); background: rgba(255, 253, 246, 0.94); border: 1.5px solid var(--ink); border-radius: 99px; font-family: var(--font-mono); font-size: 8.5px; font-weight: 500; line-height: 1.4; white-space: nowrap; pointer-events: none; }
#pangeaRoot .pg-cont.is-selected .pg-name { background: var(--sun); }
#pangeaRoot .pg-fossils { position: absolute; right: 4%; top: 4%; display: flex; gap: 2px; line-height: 1; pointer-events: none; }
#pangeaRoot .pg-fossils i { width: 7px; height: 7px; border: 1.5px solid var(--ink); border-radius: 50%; display: block; }
#pangeaRoot .pg-ghost { position: absolute; left: 0; top: 0; z-index: 1; padding: 2px 7px; color: var(--ink); background: rgba(255, 240, 196, 0.95); border: 2px dashed var(--ink); border-radius: 99px; font-family: var(--font-mono); font-size: 9px; font-weight: 500; transform: translate(-50%, -50%); opacity: 0; pointer-events: none; transition: opacity .2s ease; white-space: nowrap; }
#pangeaRoot .pg-ghost.is-visible { opacity: 1; }
#pangeaRoot .pg-board-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; }
#pangeaRoot .pg-progress { font-family: var(--font-mono); font-size: 11px; font-weight: 500; }
#pangeaRoot .pg-progress b { font-family: var(--font-display); font-weight: 400; font-size: 14px; letter-spacing: -0.02em; }
#pangeaRoot .pg-board-actions { display: flex; flex-wrap: wrap; gap: 6px; }
#pangeaRoot .pg-board-actions .btn { min-height: 34px; padding: 6px 11px; font-size: 12px; border-radius: 10px; }
#pangeaRoot .pg-split-btn { background: var(--sun); }
#pangeaRoot .pg-feedback { margin: 9px 0 0; padding: 9px 11px; min-height: 40px; font-size: 12px; line-height: 1.4; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 11px; }
#pangeaRoot .pg-feedback.is-good { background: var(--lagoon-soft); border-color: var(--ink); }
#pangeaRoot .pg-feedback.is-bad { background: var(--coral-soft); border-color: var(--ink); }
#pangeaRoot .pg-feedback.is-win { background: var(--sun-soft); border-color: var(--ink); font-weight: 600; }
#pangeaRoot .pg-side { display: flex; flex-direction: column; gap: 14px; }
#pangeaRoot .pg-fitted-list { display: flex; flex-wrap: wrap; gap: 5px; margin: 10px 0 0; padding: 0; list-style: none; }
#pangeaRoot .pg-fitted-list li { padding: 3px 8px; font-family: var(--font-mono); font-size: 9.5px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 99px; color: var(--muted); }
#pangeaRoot .pg-fitted-list li.is-on { color: var(--ink); background: var(--lagoon-soft); border-color: var(--ink); }
#pangeaRoot .pg-fossil-legend { display: flex; flex-direction: column; gap: 6px; margin: 9px 0 0; padding: 0; list-style: none; }
#pangeaRoot .pg-fossil-legend li { display: flex; align-items: flex-start; gap: 8px; font-size: 11.5px; color: var(--ink-2); line-height: 1.35; }
#pangeaRoot .pg-fossil-legend i { flex: 0 0 10px; width: 10px; height: 10px; margin-top: 3px; border: 1.5px solid var(--ink); border-radius: 50%; display: block; }
#pangeaRoot .pg-fossil-legend b { color: var(--ink); }
#pangeaRoot .pg-tip { margin: 9px 0 0; color: var(--muted); font-size: 11px; line-height: 1.4; }
#pangeaRoot .pg-quiz-panel { padding: 16px; }
#pangeaRoot .pg-quiz-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
#pangeaRoot .pg-quiz-score { display: flex; flex-wrap: wrap; gap: 6px; }
#pangeaRoot .pg-chip { padding: 4px 9px; font-family: var(--font-mono); font-size: 9.5px; font-weight: 500; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 99px; white-space: nowrap; }
#pangeaRoot .pg-chip b { color: var(--coral-deep); }
#pangeaRoot .pg-question { margin: 12px 0 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(17px, 2vw, 23px); letter-spacing: -0.02em; line-height: 1.15; }
#pangeaRoot .pg-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-top: 11px; }
#pangeaRoot .pg-option { padding: 10px 11px; text-align: left; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 11px; font-size: 12.5px; font-weight: 600; line-height: 1.3; cursor: pointer; transition: transform .12s ease, box-shadow .12s ease, background .12s ease; }
#pangeaRoot .pg-option:hover:not(:disabled) { transform: translate(-1px, -1px); box-shadow: 2.5px 2.5px 0 var(--ink); }
#pangeaRoot .pg-option:disabled { cursor: default; }
#pangeaRoot .pg-option.is-correct { background: var(--lagoon-soft); border-color: var(--ink); box-shadow: 2.5px 2.5px 0 var(--ink); }
#pangeaRoot .pg-option.is-wrong { background: var(--coral-soft); }
#pangeaRoot .pg-quiz-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 11px; }
#pangeaRoot .pg-quiz-foot .btn { min-height: 36px; padding: 7px 13px; font-size: 12.5px; border-radius: 10px; }
#pangeaRoot .pg-learn-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
#pangeaRoot .pg-layer-bars { display: flex; flex-direction: column; gap: 5px; margin-top: 10px; }
#pangeaRoot .pg-layer-bar { display: flex; align-items: center; gap: 7px; padding: 5px 8px; border: 1.5px solid var(--ink); border-radius: 9px; font-size: 11px; font-weight: 700; line-height: 1.2; }
#pangeaRoot .pg-layer-bar small { display: block; color: var(--ink-2); font-weight: 500; font-size: 9.5px; }
#pangeaRoot .pg-layer-bar span { flex: 1 1 auto; }
#pangeaRoot .pg-layer-bar em { font-family: var(--font-mono); font-style: normal; font-size: 9px; font-weight: 500; }
#pangeaRoot .pg-kv { margin: 9px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: var(--ink-2); line-height: 1.4; }
#pangeaRoot .pg-kv b { color: var(--ink); }
#pangeaRoot .pg-learn-card p { margin: 8px 0 0; color: var(--ink-2); font-size: 12px; line-height: 1.42; }
#pangeaRoot .pg-learn-card h3 { margin: 0; }
@media (max-width: 1100px) {
  #pangeaRoot .pg-layout { grid-template-columns: minmax(0, 1fr); }
  #pangeaRoot .pg-learn-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 620px) {
  #pangeaRoot .pg-options { grid-template-columns: minmax(0, 1fr); }
  #pangeaRoot .pg-name { font-size: 7.5px; padding: 0 4px; }
  #pangeaRoot .pg-board { min-height: 250px; }
}
`;

  const FOSSILS = {
    gloss: { name: 'Glossopteris', color: '#3E9B57', kind: 'seed fern (plant)' },
    meso: { name: 'Mesosaurus', color: '#2F7FD6', kind: 'freshwater reptile' },
    cyno: { name: 'Cynognathus', color: '#FF8A3C', kind: 'land reptile' },
    lyst: { name: 'Lystrosaurus', color: '#9B5DE5', kind: 'land reptile' }
  };

  const CONTINENTS = [
    {
      id: 'na', name: 'North America', color: '#FFC283', size: 12,
      scatter: [12, 17], target: [26, 22], today: [17, 21],
      shape: 'M12 22 L38 8 L62 14 L58 34 L70 42 L52 52 L58 72 L42 88 L30 66 L20 54 L26 38 L14 34 Z',
      fossils: [],
      snap: 'North America fits against Europe and northwest Africa. The old mountains on both sides of the Atlantic match.'
    },
    {
      id: 'eu', name: 'Europe', color: '#FFE08A', size: 9.5,
      scatter: [35, 11], target: [44, 16], today: [48, 17],
      shape: 'M18 26 L30 10 L54 12 L70 22 L64 40 L46 52 L34 42 L20 40 Z',
      fossils: [],
      snap: 'Europe snapped in beside North America. Their coastlines fit like puzzle pieces.'
    },
    {
      id: 'as', name: 'Asia', color: '#FFB067', size: 17,
      scatter: [84, 23], target: [66, 20], today: [70, 22],
      shape: 'M10 34 L16 14 L42 8 L74 12 L90 24 L84 42 L66 52 L52 44 L38 56 L24 48 L12 46 Z',
      fossils: [],
      snap: 'Asia joined Europe on the east side of Pangea.'
    },
    {
      id: 'sa', name: 'South America', color: '#FF9E7A', size: 9.5,
      scatter: [12, 55], target: [31, 42], today: [26, 43],
      shape: 'M32 8 L58 14 L66 30 L54 46 L48 62 L42 88 L32 66 L28 44 L22 30 Z',
      fossils: ['gloss', 'meso', 'cyno'],
      snap: 'South America fits Africa like a puzzle piece. They share Mesosaurus, Cynognathus and Glossopteris fossils.'
    },
    {
      id: 'af', name: 'Africa', color: '#A8D979', size: 11.5,
      scatter: [86, 61], target: [46, 41], today: [48, 41],
      shape: 'M22 8 L62 10 L72 26 L64 44 L52 58 L46 88 L36 62 L24 44 L16 26 Z',
      fossils: ['gloss', 'meso', 'cyno', 'lyst'],
      snap: 'Africa sits in the middle of Pangea. Its west coast matches South America, and its fossils link it to four other continents.'
    },
    {
      id: 'in', name: 'India', color: '#FFF1A8', size: 7,
      scatter: [60, 76], target: [56, 39], today: [63, 38],
      shape: 'M28 8 L72 10 L64 34 L50 56 L38 36 L30 24 Z',
      fossils: ['gloss', 'lyst'],
      snap: 'India tucked between Africa, Antarctica and Australia. Glossopteris and Lystrosaurus fossils link it to them.'
    },
    {
      id: 'an', name: 'Antarctica', color: '#EAF4F2', size: 12,
      scatter: [89, 43], target: [46, 56], today: [50, 58],
      shape: 'M8 40 L22 22 L44 14 L68 20 L88 36 L80 58 L56 68 L30 62 L12 54 Z',
      fossils: ['gloss', 'lyst'],
      snap: 'Antarctica joined the south of Pangea. Glossopteris fossils show it once had a warmer climate with forests.'
    },
    {
      id: 'au', name: 'Australia', color: '#F6C98F', size: 9,
      scatter: [12, 36], target: [67, 52], today: [78, 50],
      shape: 'M16 32 L32 14 L58 16 L78 30 L82 50 L62 64 L38 60 L20 48 Z',
      fossils: ['gloss'],
      snap: 'Australia fit against Antarctica and India. Glossopteris fossils are found across all three.'
    }
  ];

  const QUIZ = [
    { q: 'What is continental drift?', options: ['Continents slowly move across Earth over millions of years', 'Continents stay in one place forever', 'Ocean tides push continents a few metres each day', 'Continents drift only when a volcano erupts'], answer: 0, why: 'Continental drift means the continents move slowly on Earth\'s surface over millions of years.' },
    { q: 'Which two continents fit together like puzzle pieces by their coastlines?', options: ['South America and Africa', 'Asia and Antarctica', 'Europe and Australia', 'North America and India'], answer: 0, why: 'The east coast of South America fits the west coast of Africa. This is called geological fit.' },
    { q: 'Fossils of Mesosaurus are found in South America and Africa. What does this suggest?', options: ['The two continents were once joined', 'Mesosaurus swam across the Atlantic Ocean', 'The fossils were carried by sailors', 'The two continents are still joined today'], answer: 0, why: 'Mesosaurus lived in fresh water, so it could not cross the ocean. Finding it on both continents is evidence they were once together.' },
    { q: 'Glossopteris fossils are found across South America, Africa, India, Antarctica and Australia. What was Glossopteris?', options: ['A seed fern (plant)', 'A freshwater reptile', 'A land reptile', 'A kind of shark'], answer: 0, why: 'Glossopteris was a seed fern. Its heavy seeds could not travel far by wind, so the continents must have been joined.' },
    { q: 'Why do the continents look different from their Pangea shapes today?', options: ['Erosion, sea level change and moving plates changed the coastlines', 'The continents were stretched by tides', 'The continents melted and froze again', 'Human ships moved pieces of land'], answer: 0, why: 'Over millions of years, erosion, rising and falling sea level, and plate motion changed the shapes and positions of continents.' },
    { q: 'What happens at a divergent plate boundary?', options: ['Plates move apart and new crust forms', 'Plates move together and crust sinks', 'Plates slide past each other', 'Plates stop moving completely'], answer: 0, why: 'At a divergent boundary, plates pull apart. Magma rises and cools to make new crust, such as at the Mid-Atlantic Ridge.' },
    { q: 'What forms when an oceanic plate sinks under a continental plate?', options: ['A trench and volcanoes', 'A rift valley and new sea floor', 'A transform fault only', 'A coral atoll'], answer: 0, why: 'This is a convergent boundary. The dense ocean plate sinks, making a deep trench, and melted rock rises to form volcanoes.' },
    { q: 'What happens at a transform boundary?', options: ['Plates slide past each other and earthquakes happen', 'Plates move apart and new crust forms', 'One plate sinks under another', 'New ocean floor is created'], answer: 0, why: 'At a transform boundary, plates slide sideways past each other. Crust is not made or destroyed, but earthquakes are common.' },
    { q: 'Where along the Mid-Atlantic Ridge is the newest ocean crust?', options: ['At the ridge, where the plates pull apart', 'Far from the ridge, next to the continents', 'Only at the bottom of trenches', 'All along the Atlantic coast'], answer: 0, why: 'Seafloor spreading makes new crust at the ridge. The crust gets older as it moves away from the ridge.' },
    { q: 'What is seafloor spreading?', options: ['New ocean crust forms at a ridge and moves away from it', 'Ocean waves spread sand across the sea floor', 'The sea floor slides under continents', 'Ocean water freezes and spreads'], answer: 0, why: 'Seafloor spreading is the slow making of new oceanic crust at a divergent boundary, such as the Mid-Atlantic Ridge.' },
    { q: 'Why do earthquakes and volcanoes often sit at the edges of continents?', options: ['Plate boundaries are found along continental edges', 'The edges of continents are closer to the Moon', 'Only edges of continents have mountains', 'The wind is stronger at the coast'], answer: 0, why: 'Most earthquakes and volcanoes follow plate boundaries. Many plate boundaries run along the edges of continents.' },
    { q: 'Which landform is a deep valley that forms where continental crust is pulled apart?', options: ['A rift', 'A trench', 'A mid-ocean ridge', 'A volcano'], answer: 0, why: 'A rift (rift valley) forms when continental crust is stretched and pulled apart at a divergent boundary.' },
    { q: 'The Mariana Trench is an example of which landform?', options: ['A deep ocean trench', 'A rift valley', 'A mountain range', 'A mid-ocean ridge'], answer: 0, why: 'The Mariana Trench formed where one oceanic plate sinks under another plate at a convergent boundary.' },
    { q: 'An island arc, such as Japan, forms mostly at which boundary?', options: ['A convergent boundary where oceanic crust sinks', 'A transform boundary', 'A divergent boundary inside a continent', 'A hot desert coast'], answer: 0, why: 'At some convergent boundaries, the sinking plate melts and magma rises to the sea floor, building volcanic islands.' },
    { q: 'What are the three chemical layers of the Earth, from outside in?', options: ['Crust, mantle, core', 'Lithosphere, asthenosphere, mesosphere', 'Crust, lithosphere, core', 'Mantle, crust, outer core'], answer: 0, why: 'By chemical makeup, the Earth has three layers: crust, mantle and core.' },
    { q: 'Which list gives the five physical layers of the Earth from outside in?', options: ['Lithosphere, asthenosphere, mesosphere, outer core, inner core', 'Crust, mantle, outer core, inner core, crust', 'Atmosphere, hydrosphere, lithosphere, mantle, core', 'Lithosphere, crust, mantle, core, mesosphere'], answer: 0, why: 'The five physical layers are the lithosphere (rigid), asthenosphere (soft, flowing), mesosphere (stiff lower mantle), outer core (liquid) and inner core (solid).' },
    { q: 'Which statement about Earth\'s chemical and physical layers is correct?', options: ['They are different groupings of the same Earth', 'They are exactly the same layers', 'Only the chemical layers include the core', 'The physical layers are all liquid'], answer: 0, why: 'Chemical layers (crust, mantle, core) group rock by makeup. Physical layers group rock by how it behaves. The crust, for example, is part of the lithosphere.' },
    { q: 'Which layer is liquid metal and helps make Earth\'s magnetic field?', options: ['The outer core', 'The lithosphere', 'The asthenosphere', 'The crust'], answer: 0, why: 'The outer core is liquid metal. Its motion helps make the Earth\'s magnetic field.' },
    { q: 'What drives the slow motion of tectonic plates?', options: ['Convection currents in the mantle', 'Ocean tides', 'Prevailing winds', 'The Moon\'s gravity'], answer: 0, why: 'Heat inside the Earth makes mantle rock flow in convection currents. These currents drag the plates above.' }
  ];

  const QUIZ_LINES = {
    'What is continental drift?': 'pangea-drift',
    'Which two continents fit together like puzzle pieces by their coastlines?': 'pangea-drift',
    'Fossils of Mesosaurus are found in South America and Africa. What does this suggest?': 'pangea-drift',
    'Glossopteris fossils are found across South America, Africa, India, Antarctica and Australia. What was Glossopteris?': 'pangea-drift',
    'Why do the continents look different from their Pangea shapes today?': 'pangea-drift',
    'What happens at a divergent plate boundary?': 'pangea-boundaries',
    'What forms when an oceanic plate sinks under a continental plate?': 'pangea-boundaries',
    'What happens at a transform boundary?': 'pangea-boundaries',
    'Where along the Mid-Atlantic Ridge is the newest ocean crust?': 'pangea-spreading',
    'What is seafloor spreading?': 'pangea-spreading',
    'Why do earthquakes and volcanoes often sit at the edges of continents?': 'pangea-quakes',
    'Which landform is a deep valley that forms where continental crust is pulled apart?': 'pangea-landforms',
    'The Mariana Trench is an example of which landform?': 'pangea-landforms',
    'An island arc, such as Japan, forms mostly at which boundary?': 'pangea-landforms',
    'What are the three chemical layers of the Earth, from outside in?': 'pangea-layers',
    'Which list gives the five physical layers of the Earth from outside in?': 'pangea-layers',
    'Which statement about Earth\'s chemical and physical layers is correct?': 'pangea-layers',
    'Which layer is liquid metal and helps make Earth\'s magnetic field?': 'pangea-layers',
    'What drives the slow motion of tectonic plates?': 'pangea-layers'
  };
  QUIZ.forEach(function (q) { q.line = QUIZ_LINES[q.q] || 'pangea-layers'; });

  /* ---------- markup ---------- */

  root.innerHTML = `
    <style id="pangeaStyles">${CSS}</style>
    <div class="pg-wrap">
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> Quick tool · Pangea + plate tectonics</p>
          <h1>Fit the world back <span class="highlight">together.</span></h1>
          <p class="hero-sub">Drag each continent into the dashed Pangea outline. If it fits, it snaps in and shows its fossil links. Then press Split to watch Pangea break into today's world. Finish with arcade rounds on plate boundaries, landforms and Earth's layers.</p>
        </div>
      </section>

      <div class="pg-layout">
        <section class="panel pg-board-panel" aria-label="Pangea puzzle">
          <div class="pg-board" id="pgBoard" aria-label="Pangea puzzle board. Drag the continents into the dashed outline in the middle.">
            <div class="pg-zone" aria-hidden="true"></div>
            <svg class="pg-fossil-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M31 42 L46 41 L56 39" stroke="#3E9B57" stroke-width="5" />
              <path d="M46 43 L47 56 L67 52" stroke="#3E9B57" stroke-width="5" />
              <path d="M29 39 L44 37" stroke="#2F7FD6" stroke-width="5" />
              <path d="M30 47 L44 46" stroke="#FF8A3C" stroke-width="5" />
              <path d="M47 42 L47 55" stroke="#9B5DE5" stroke-width="5" />
            </svg>
            <span class="pg-ghost" id="pgGhost"></span>
          </div>
          <div class="pg-board-bar">
            <p class="pg-progress" style="margin:0;">Fitted <b id="pgProgress">0 / 8</b> continents</p>
            <div class="pg-board-actions">
              <button type="button" class="btn" id="pgHintBtn" title="Show where the selected continent belongs">Hint</button>
              <button type="button" class="btn pg-split-btn" id="pgSplitBtn" disabled title="Fit all continents first">Split Pangea</button>
              <button type="button" class="btn" id="pgResetBtn" title="Scatter the continents again">Reset puzzle</button>
            </div>
          </div>
          <p class="pg-feedback" id="pgFeedback" role="status">Pick a continent and drag it into the dashed PANGEA outline. On a touch screen, tap a continent, then tap inside the outline.</p>
        </section>

        <aside class="pg-side">
          <section class="panel">
            <div class="panel-head panel-head--tight">
              <div>
                <p class="panel-kicker">YOUR PUZZLE</p>
                <h2>Build Pangea</h2>
              </div>
            </div>
            <ul class="pg-fitted-list" id="pgFittedList"></ul>
            <ul class="pg-fossil-legend" aria-label="Fossil evidence for Pangea">
              <li><i style="background:#3E9B57"></i><span><b>Glossopteris</b> (seed fern) — South America, Africa, India, Antarctica, Australia</span></li>
              <li><i style="background:#2F7FD6"></i><span><b>Mesosaurus</b> (freshwater reptile) — South America, Africa</span></li>
              <li><i style="background:#FF8A3C"></i><span><b>Cynognathus</b> (land reptile) — South America, Africa</span></li>
              <li><i style="background:#9B5DE5"></i><span><b>Lystrosaurus</b> (land reptile) — Africa, Antarctica, India</span></li>
            </ul>
            <p class="pg-tip">A continent snaps in when it is close to its Pangea spot. With a continent selected, the arrow keys can also nudge it.</p>
          </section>

          <section class="panel">
            <p class="panel-kicker">GEOLOGICAL FIT</p>
            <h3 style="margin:0; font-family: var(--font-display); font-weight:400; font-size:18px;">Why the pieces fit</h3>
            <p style="margin:8px 0 0; color:var(--ink-2); font-size:12px; line-height:1.45;">Look at the coastlines. South America's east coast matches Africa's west coast. Fossils of the same plants and animals are found on continents that are now far apart. If the continents were once joined, those fossils form one band across Pangea.</p>
          </section>
        </aside>
      </div>

      <section class="panel pg-quiz-panel" aria-labelledby="pgQuizTitle">
        <div class="pg-quiz-top">
          <div>
            <p class="panel-kicker">ARCADE ROUNDS</p>
            <h2 id="pgQuizTitle">Plates, landforms and Earth layers</h2>
          </div>
          <div class="pg-quiz-score" aria-live="polite">
            <span class="pg-chip">Score <b id="pgQuizScore">0</b></span>
            <span class="pg-chip">Streak <b id="pgQuizStreak">0</b></span>
            <span class="pg-chip">Best streak <b id="pgQuizBest">0</b></span>
          </div>
        </div>
        <p class="pg-question" id="pgQuizQuestion">Loading question…</p>
        <div class="pg-options" id="pgQuizOptions"></div>
        <p class="pg-feedback" id="pgQuizFeedback" role="status">Pick the best answer. A short reason follows each choice.</p>
        <div class="pg-quiz-foot">
          <span class="pg-chip" id="pgQuizCount">Question 1</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="pgQuizNext" disabled>Next question</button>
            <button type="button" class="btn" id="pgQuizNew" title="Shuffle questions and start again">New round</button>
          </div>
        </div>
      </section>

      <div class="pg-learn-grid">
        <article class="panel pg-learn-card" aria-labelledby="pgLayersTitle">
          <p class="panel-kicker">REFERENCE</p>
          <h3 id="pgLayersTitle">Earth's layers: chemical vs physical</h3>
          <div class="pg-layer-bars" aria-label="Three chemical layers from outside in">
            <div class="pg-layer-bar" style="background:var(--coral-soft)"><span>1. Crust <small>thin rocky outside layer</small></span><em>CHEMICAL</em></div>
            <div class="pg-layer-bar" style="background:var(--sun-soft)"><span>2. Mantle <small>thick hot rock</small></span><em>CHEMICAL</em></div>
            <div class="pg-layer-bar" style="background:var(--lagoon-soft)"><span>3. Core <small>mostly metal (iron and nickel)</small></span><em>CHEMICAL</em></div>
          </div>
          <ul class="pg-kv">
            <li><b>Physical layers, outside in:</b> lithosphere (crust + top rigid mantle), asthenosphere (soft, slowly flowing), mesosphere (stiff lower mantle), outer core (liquid metal), inner core (solid metal).</li>
            <li><b>Compare:</b> these are two ways to group the same Earth. The crust is part of the lithosphere. The mantle spreads across the lithosphere, asthenosphere and mesosphere.</li>
            <li><b>How they interact:</b> heat from the core and mantle drives convection in the asthenosphere, and that moving rock drags the rigid lithosphere above it.</li>
          </ul>
        </article>

        <article class="panel pg-learn-card" aria-labelledby="pgPlatesTitle">
          <p class="panel-kicker">REFERENCE</p>
          <h3 id="pgPlatesTitle">Boundaries and landforms</h3>
          <ul class="pg-kv">
            <li><b>Divergent (plates pull apart):</b> new crust forms. Seafloor spreading makes the Mid-Atlantic Ridge. On land it makes a rift valley.</li>
            <li><b>Convergent (plates push together):</b> oceanic crust sinks under the other plate. Forms trenches, volcanoes, mountain ranges and island arcs.</li>
            <li><b>Transform (plates slide past):</b> crust is not made or destroyed. Earthquakes happen along the fault.</li>
            <li><b>Why quakes and volcanoes share places:</b> both follow plate edges. At continent edges, plates meet, sink or pull apart.</li>
            <li><b>Mid-Atlantic Ridge:</b> new crust forms at the ridge. Older crust lies farther from it, nearer the continents.</li>
          </ul>
        </article>

        <article class="panel pg-learn-card" aria-labelledby="pgPangeaTitle">
          <p class="panel-kicker">BIG PICTURE</p>
          <h3 id="pgPangeaTitle">Pangea and continental drift</h3>
          <p><b>Continental drift:</b> continents move slowly over Earth's surface across millions of years.</p>
          <p><b>How Pangea split:</b> about 200 million years ago, heat from the mantle pulled Pangea apart. Rifts opened. The sea filled the new gaps during seafloor spreading and made the Atlantic Ocean.</p>
          <p><b>Evidence:</b> coastlines fit like puzzle pieces (geological fit), matching rock layers and mountain belts line up, and fossils of the same plants and animals sit across now-separate continents.</p>
          <p><b>Why shapes changed:</b> erosion, rising and falling sea level, ice sheets and moving plates reshaped the coastlines after the split.</p>
        </article>
      </div>
    </div>
  `;

  const byId = function (id) { return document.getElementById(id); };
  const board = byId('pgBoard');
  const zone = board.querySelector('.pg-zone');
  const ghost = byId('pgGhost');
  const progressEl = byId('pgProgress');
  const feedbackEl = byId('pgFeedback');
  const fittedList = byId('pgFittedList');
  const hintBtn = byId('pgHintBtn');
  const splitBtn = byId('pgSplitBtn');
  const resetBtn = byId('pgResetBtn');

  const contById = {};
  const buttons = {};
  CONTINENTS.forEach(function (c) {
    contById[c.id] = c;
    c.x = c.scatter[0];
    c.y = c.scatter[1];
    c.locked = false;
  });

  function setFeedback(text, kind) {
    feedbackEl.textContent = text;
    feedbackEl.className = 'pg-feedback' + (kind ? ' is-' + kind : '');
  }

  function setBoardStatus() {
    let fitted = 0;
    CONTINENTS.forEach(function (c) { if (c.locked) fitted += 1; });
    progressEl.textContent = fitted + ' / ' + CONTINENTS.length;
    fittedList.innerHTML = '';
    CONTINENTS.forEach(function (c) {
      const li = document.createElement('li');
      li.textContent = c.name + (c.locked ? ' ✓' : '');
      if (c.locked) li.className = 'is-on';
      fittedList.appendChild(li);
    });
    return fitted;
  }

  function placeContinent(c, x, y, animate) {
    c.x = x;
    c.y = y;
    const btn = buttons[c.id];
    if (!btn) return;
    if (animate) {
      btn.classList.add('is-snapping');
      window.setTimeout(function () { btn.classList.remove('is-snapping'); }, 300);
    }
    btn.style.left = x + '%';
    btn.style.top = y + '%';
  }

  function buildBoard() {
    CONTINENTS.forEach(function (c) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pg-cont';
      btn.setAttribute('data-id', c.id);
      btn.setAttribute('aria-label', c.name + ' continent. Drag it into Pangea, or select it and press arrow keys.');
      btn.style.width = c.size + '%';
      btn.style.left = c.x + '%';
      btn.style.top = c.y + '%';
      btn.title = 'Drag ' + c.name + ' into the PANGEA outline';
      btn.innerHTML =
        '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + c.shape + '" /></svg>' +
        '<span class="pg-name">' + c.name + '</span>' +
        '<span class="pg-fossils" aria-hidden="true"></span>';
      btn.style.setProperty('--c', c.color);

      attachDrag(btn, c);
      board.appendChild(btn);
      buttons[c.id] = btn;
    });
  }

  function updateFossils(c) {
    const box = buttons[c.id].querySelector('.pg-fossils');
    box.innerHTML = '';
    c.fossils.forEach(function (key) {
      const i = document.createElement('i');
      i.style.background = FOSSILS[key].color;
      i.title = FOSSILS[key].name;
      box.appendChild(i);
    });
  }

  let selectedId = null;
  let complete = false;
  let split = false;
  let drag = null;

  function select(id) {
    selectedId = id;
    Object.keys(buttons).forEach(function (key) {
      buttons[key].classList.toggle('is-selected', key === id);
    });
  }

  function showGhost(c) {
    ghost.textContent = c.name + ' goes here';
    ghost.style.left = c.target[0] + '%';
    ghost.style.top = c.target[1] + '%';
    ghost.classList.add('is-visible');
    window.clearTimeout(showGhost.timer);
    showGhost.timer = window.setTimeout(function () { ghost.classList.remove('is-visible'); }, 2600);
  }

  function tryPlace(c, x, y) {
    if (c.locked || complete) return false;
    const dx = Math.abs(x - c.target[0]);
    const dy = Math.abs(y - c.target[1]);
    if (dx <= 8 && dy <= 9) {
      snap(c);
      return true;
    }
    const btn = buttons[c.id];
    btn.classList.remove('is-wrong');
    void btn.offsetWidth;
    btn.classList.add('is-wrong');
    window.setTimeout(function () { btn.classList.remove('is-wrong'); }, 360);
    setFeedback(c.name + ' is not in place yet. Move it closer to the dashed PANGEA outline. Press Hint if you want help.', 'bad');
    return false;
  }

  function snap(c) {
    c.locked = true;
    const btn = buttons[c.id];
    btn.classList.remove('is-wrong');
    btn.classList.add('is-locked');
    placeContinent(c, c.target[0], c.target[1], true);
    updateFossils(c);
    const fitted = setBoardStatus();
    setFeedback(c.snap + ' (' + fitted + ' of ' + CONTINENTS.length + ' fitted.)', 'good');
    if (fitted === CONTINENTS.length) finishPuzzle();
  }

  function finishPuzzle() {
    complete = true;
    split = false;
    board.classList.add('is-complete');
    selectedId = null;
    Object.keys(buttons).forEach(function (key) { buttons[key].classList.remove('is-selected'); });
    splitBtn.disabled = false;
    setFeedback('Pangea is whole! Look at the fossil bands that line up across the joined continents. Now press Split Pangea to see the break-up.', 'win');
    Lab.markVisited('pangea');
  }

  function splitPangea() {
    if (!complete || split) return;
    split = true;
    board.classList.add('is-split');
    board.classList.remove('is-complete');
    splitBtn.disabled = true;
    CONTINENTS.forEach(function (c) {
      placeContinent(c, c.today[0], c.today[1], false);
    });
    setFeedback('The continents drifted apart over millions of years and the Atlantic Ocean opened. Their shapes also changed because of erosion, sea level change and ice. Press Reset puzzle to build Pangea again.', 'win');
  }

  function resetPuzzle() {
    complete = false;
    split = false;
    selectedId = null;
    board.classList.remove('is-complete', 'is-split');
    ghost.classList.remove('is-visible');
    splitBtn.disabled = true;
    CONTINENTS.forEach(function (c) {
      c.locked = false;
      const btn = buttons[c.id];
      btn.classList.remove('is-selected', 'is-locked', 'is-wrong', 'is-snapping');
      btn.querySelector('.pg-fossils').innerHTML = '';
      placeContinent(c, c.scatter[0], c.scatter[1], false);
    });
    setBoardStatus();
    setFeedback('Pick a continent and drag it into the dashed PANGEA outline. On a touch screen, tap a continent, then tap inside the outline.', '');
  }

  function boardPointFromEvent(ev) {
    const rect = board.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * 100,
      y: ((ev.clientY - rect.top) / rect.height) * 100,
      rect: rect
    };
  }

  function attachDrag(btn, c) {
    btn.addEventListener('pointerdown', function (ev) {
      if (complete || split || c.locked) return;
      if (drag) return;
      ev.preventDefault();
      select(c.id);
      try { btn.setPointerCapture(ev.pointerId); } catch (err) { /* fine */ }
      drag = {
        id: c.id,
        pointerId: ev.pointerId,
        btn: btn,
        startX: ev.clientX,
        startY: ev.clientY,
        origX: c.x,
        origY: c.y,
        moved: false,
        rect: board.getBoundingClientRect()
      };
      btn.classList.add('is-dragging');
    });

    btn.addEventListener('pointermove', function (ev) {
      if (!drag || drag.pointerId !== ev.pointerId) return;
      const dx = ev.clientX - drag.startX;
      const dy = ev.clientY - drag.startY;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      drag.moved = true;
      const nx = Math.max(5, Math.min(95, drag.origX + (dx / drag.rect.width) * 100));
      const ny = Math.max(6, Math.min(93, drag.origY + (dy / drag.rect.height) * 100));
      placeContinent(c, nx, ny, false);
    });

    function endDrag(ev) {
      if (!drag || drag.pointerId !== ev.pointerId) return;
      const d = drag;
      drag = null;
      d.btn.classList.remove('is-dragging');
      try { d.btn.releasePointerCapture(ev.pointerId); } catch (err) { /* fine */ }
      if (!d.moved) return; // a simple click just selects the continent
      tryPlace(c, c.x, c.y);
    }
    btn.addEventListener('pointerup', endDrag);
    btn.addEventListener('pointercancel', function (ev) {
      if (!drag || drag.pointerId !== ev.pointerId) return;
      drag.btn.classList.remove('is-dragging');
      placeContinent(c, drag.origX, drag.origY, false);
      drag = null;
    });

    btn.addEventListener('keydown', function (ev) {
      if (complete || split || c.locked) return;
      const step = 2.5;
      let nx = c.x;
      let ny = c.y;
      if (ev.key === 'ArrowLeft') nx -= step;
      else if (ev.key === 'ArrowRight') nx += step;
      else if (ev.key === 'ArrowUp') ny -= step * 0.8;
      else if (ev.key === 'ArrowDown') ny += step * 0.8;
      else return;
      ev.preventDefault();
      select(c.id);
      nx = Math.max(5, Math.min(95, nx));
      ny = Math.max(6, Math.min(93, ny));
      placeContinent(c, nx, ny, false);
      tryPlace(c, nx, ny);
    });
  }

  board.addEventListener('click', function (ev) {
    if (complete || split) return;
    if (ev.target !== board) return;
    if (!selectedId) {
      setFeedback('Pick a continent first: click or tap one, or drag it straight into the PANGEA outline.', '');
      return;
    }
    const c = contById[selectedId];
    if (c.locked) return;
    const pt = boardPointFromEvent(ev);
    const nx = Math.max(5, Math.min(95, pt.x));
    const ny = Math.max(6, Math.min(93, pt.y));
    placeContinent(c, nx, ny, false);
    tryPlace(c, nx, ny);
  });

  hintBtn.addEventListener('click', function () {
    if (complete || split) {
      setFeedback('Pangea is already fitted. Press Split Pangea, or Reset puzzle to try again.', '');
      return;
    }
    if (!selectedId) {
      setFeedback('Select a continent first, then press Hint to see its Pangea spot.', '');
      return;
    }
    const c = contById[selectedId];
    if (c.locked) {
      setFeedback(c.name + ' is already in place.', '');
      return;
    }
    showGhost(c);
    setFeedback('Pale label shows where ' + c.name + ' belongs. Drag it there, or select it and use the arrow keys.', '');
  });

  splitBtn.addEventListener('click', splitPangea);
  resetBtn.addEventListener('click', resetPuzzle);

  /* ---------- quiz ---------- */

  const quiz = { order: [], index: 0, score: 0, streak: 0, best: 0, answered: false };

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

  function loadBests() {
    const all = Lab.lsGet(Lab.KEYS.toolsBests, {});
    return all && typeof all === 'object' && all.pangea ? all.pangea : { bestStreak: 0, bestScore: 0 };
  }

  function saveBests() {
    const all = Lab.lsGet(Lab.KEYS.toolsBests, {});
    const next = all && typeof all === 'object' && !Array.isArray(all) ? all : {};
    next.pangea = {
      bestStreak: Math.max(quiz.best, (next.pangea && next.pangea.bestStreak) || 0),
      bestScore: Math.max(quiz.score, (next.pangea && next.pangea.bestScore) || 0)
    };
    Lab.lsSet(Lab.KEYS.toolsBests, next);
  }

  const quizEls = {
    question: byId('pgQuizQuestion'),
    options: byId('pgQuizOptions'),
    feedback: byId('pgQuizFeedback'),
    next: byId('pgQuizNext'),
    fresh: byId('pgQuizNew'),
    score: byId('pgQuizScore'),
    streak: byId('pgQuizStreak'),
    best: byId('pgQuizBest'),
    count: byId('pgQuizCount')
  };

  function updateQuizScore() {
    quizEls.score.textContent = String(quiz.score);
    quizEls.streak.textContent = String(quiz.streak);
    quizEls.best.textContent = String(quiz.best);
  }

  function renderQuiz() {
    const item = QUIZ[quiz.order[quiz.index]];
    quiz.answered = false;
    quizEls.question.textContent = item.q;
    quizEls.count.textContent = 'Question ' + (quiz.index + 1) + ' of ' + quiz.order.length;
    quizEls.options.innerHTML = '';
    item.options.forEach(function (text, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pg-option';
      btn.textContent = text;
      btn.addEventListener('click', function () { answerQuiz(idx, btn); });
      quizEls.options.appendChild(btn);
    });
    quizEls.feedback.textContent = 'Pick the best answer. A short reason follows each choice.';
    quizEls.feedback.className = 'pg-feedback';
    quizEls.next.disabled = true;
    quizEls.next.textContent = quiz.index === quiz.order.length - 1 ? 'Finish round' : 'Next question';
    updateQuizScore();
  }

  function answerQuiz(choice, clickedBtn) {
    if (quiz.answered) return;
    quiz.answered = true;
    const item = QUIZ[quiz.order[quiz.index]];
    const correct = choice === item.answer;
    if (Lab && Lab.recordAnswer) Lab.recordAnswer(item.line || 'pangea-layers', correct);
    const optionBtns = quizEls.options.querySelectorAll('.pg-option');
    for (let i = 0; i < optionBtns.length; i++) {
      optionBtns[i].disabled = true;
      if (i === item.answer) optionBtns[i].classList.add('is-correct');
    }
    if (!correct) clickedBtn.classList.add('is-wrong');
    if (correct) {
      quiz.score += 1;
      quiz.streak += 1;
      if (quiz.streak > quiz.best) quiz.best = quiz.streak;
      quizEls.feedback.textContent = 'Correct! ' + item.why;
      quizEls.feedback.className = 'pg-feedback is-good';
    } else {
      quiz.streak = 0;
      quizEls.feedback.textContent = 'Not quite. ' + item.why;
      quizEls.feedback.className = 'pg-feedback is-bad';
    }
    saveBests();
    updateQuizScore();
    quizEls.next.disabled = false;
    Lab.markVisited('pangea');
  }

  function nextQuiz() {
    if (!quiz.answered) return;
    if (quiz.index >= quiz.order.length - 1) {
      const total = quiz.order.length;
      quizEls.question.textContent = 'Round complete — ' + quiz.score + ' of ' + total + ' correct!';
      quizEls.options.innerHTML = '';
      quizEls.feedback.textContent = 'Best streak so far: ' + quiz.best + '. Press New round to shuffle the questions and play again.';
      quizEls.feedback.className = 'pg-feedback is-win';
      quizEls.next.disabled = true;
      quizEls.count.textContent = 'Round complete';
      return;
    }
    quiz.index += 1;
    renderQuiz();
  }

  function newRound() {
    quiz.order = shuffle(QUIZ.map(function (_, i) { return i; })).slice(0, 8);
    quiz.index = 0;
    quiz.score = 0;
    quiz.streak = 0;
    quiz.best = Math.max(quiz.best, loadBests().bestStreak || 0);
    renderQuiz();
  }

  quizEls.next.addEventListener('click', nextQuiz);
  quizEls.fresh.addEventListener('click', newRound);

  /* ---------- start ---------- */

  buildBoard();
  setBoardStatus();
  quiz.best = loadBests().bestStreak || 0;
  newRound();
})();
