/* Swimmy Science — Voyage Map quick tool */
(function () {
  'use strict';

  const Lab = window.SwimmyScience;
  const root = document.getElementById('voyageRoot');
  if (!root || !Lab) return;

  const CSS = `
#voyageRoot .vy-wrap { display: flex; flex-direction: column; gap: 14px; }
#voyageRoot .vy-layout { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(0, 0.8fr); gap: 14px; align-items: start; }
#voyageRoot .vy-map-panel { padding: 14px; }
#voyageRoot .vy-map-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
#voyageRoot .vy-modes { display: flex; flex-wrap: wrap; gap: 6px; }
#voyageRoot .vy-mode-btn { min-height: 34px; padding: 6px 11px; font-size: 12px; font-weight: 700; color: var(--ink); background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 10px; cursor: pointer; transition: transform .12s ease, box-shadow .12s ease, background .12s ease; }
#voyageRoot .vy-mode-btn:hover { transform: translate(-1px, -1px); box-shadow: 2.5px 2.5px 0 var(--ink); }
#voyageRoot .vy-mode-btn.is-active { color: #FFF8EA; background: var(--ink); box-shadow: 2.5px 2.5px 0 var(--coral); }
#voyageRoot .vy-map-wrap { overflow-x: auto; background: #BFE4EC; border: 2px solid var(--ink); border-radius: 15px; box-shadow: var(--pop); padding: 4px; }
#voyageRoot #vyMap { display: block; width: 100%; min-width: 560px; height: auto; border-radius: 11px; cursor: crosshair; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
#voyageRoot #vyMap text { font-family: var(--font-mono); }
#voyageRoot #vyMap .vy-clabel { font-size: 8.5px; }
#voyageRoot #vyMap .vy-alabel { font-size: 8.5px; }
#voyageRoot .vy-readout { margin: 10px 0 0; padding: 8px 11px; min-height: 34px; font-family: var(--font-mono); font-size: 11px; font-weight: 500; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 11px; }
#voyageRoot .vy-key { margin: 8px 0 0; color: var(--ink-2); font-size: 11.5px; line-height: 1.45; }
#voyageRoot .vy-key b { color: var(--ink); }
#voyageRoot .vy-task { padding: 16px; }
#voyageRoot .vy-prompt { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(19px, 2.2vw, 25px); letter-spacing: -0.02em; line-height: 1.12; }
#voyageRoot .vy-hint { margin: 7px 0 0; color: var(--muted); font-size: 11.5px; line-height: 1.4; }
#voyageRoot .vy-options { display: flex; flex-direction: column; gap: 7px; margin-top: 11px; }
#voyageRoot .vy-option { padding: 10px 11px; text-align: left; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 11px; font-size: 12.5px; font-weight: 600; line-height: 1.3; cursor: pointer; transition: transform .12s ease, box-shadow .12s ease, background .12s ease; }
#voyageRoot .vy-option:hover:not(:disabled) { transform: translate(-1px, -1px); box-shadow: 2.5px 2.5px 0 var(--ink); }
#voyageRoot .vy-option:disabled { cursor: default; }
#voyageRoot .vy-option.is-correct { background: var(--lagoon-soft); border-color: var(--ink); box-shadow: 2.5px 2.5px 0 var(--ink); }
#voyageRoot .vy-option.is-wrong { background: var(--coral-soft); }
#voyageRoot .vy-plot-form { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 11px; padding: 9px 10px; background: var(--paper-2); border: 1.5px dashed rgba(14,42,58,0.45); border-radius: 11px; }
#voyageRoot .vy-plot-form label { display: inline-flex; align-items: center; gap: 4px; font-family: var(--font-mono); font-size: 10px; font-weight: 500; }
#voyageRoot .vy-plot-form input { width: 62px; padding: 4px 6px; font-family: var(--font-mono); font-size: 12px; background: var(--card); border: 1.5px solid var(--ink); border-radius: 7px; }
#voyageRoot .vy-plot-form .btn { min-height: 32px; padding: 5px 10px; font-size: 11.5px; border-radius: 9px; }
#voyageRoot .vy-feedback { margin: 10px 0 0; padding: 9px 11px; min-height: 44px; font-size: 12px; line-height: 1.42; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 11px; }
#voyageRoot .vy-feedback.is-good { background: var(--lagoon-soft); border-color: var(--ink); }
#voyageRoot .vy-feedback.is-bad { background: var(--coral-soft); border-color: var(--ink); }
#voyageRoot .vy-task-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 11px; }
#voyageRoot .vy-chips { display: flex; flex-wrap: wrap; gap: 5px; }
#voyageRoot .vy-chip { padding: 3px 8px; font-family: var(--font-mono); font-size: 9.5px; font-weight: 500; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 99px; white-space: nowrap; }
#voyageRoot .vy-chip b { color: var(--coral-deep); }
#voyageRoot .vy-task-foot .btn { min-height: 36px; padding: 7px 13px; font-size: 12.5px; border-radius: 10px; }
#voyageRoot .vy-learn-grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr); gap: 14px; align-items: start; }
#voyageRoot .vy-history { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin: 10px 0 0; padding: 0; list-style: none; }
#voyageRoot .vy-history li { padding: 8px 9px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 10px; font-size: 11px; line-height: 1.4; color: var(--ink-2); }
#voyageRoot .vy-history b { display: block; color: var(--ink); font-size: 11.5px; margin-bottom: 1px; }
#voyageRoot .vy-learn-card p { margin: 8px 0 0; color: var(--ink-2); font-size: 12px; line-height: 1.42; }
#voyageRoot .vy-learn-card h3 { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: 18px; }
#voyageRoot .vy-list { margin: 9px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: var(--ink-2); line-height: 1.4; }
#voyageRoot .vy-list b { color: var(--ink); }
#voyageRoot .vy-pulse { transform-box: fill-box; transform-origin: center; animation: vy-pulse 1.7s ease-out infinite; }
@keyframes vy-pulse { 0% { transform: scale(.55); opacity: .95; } 100% { transform: scale(1.5); opacity: 0; } }
@media (max-width: 1100px) {
  #voyageRoot .vy-layout, #voyageRoot .vy-learn-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 620px) {
  #voyageRoot .vy-history { grid-template-columns: minmax(0, 1fr); }
  #voyageRoot .vy-map-wrap { overflow-x: visible; }
  #voyageRoot #vyMap { min-width: 0; width: 100%; }
  #voyageRoot #vyMap .vy-clabel { font-size: 13px; }
  #voyageRoot #vyMap .vy-alabel { font-size: 9.5px; }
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

  function buildMapSvg() {
    let s = '';
    s += '<defs>';
    s += '<clipPath id="vyClip"><rect x="' + PAD_X + '" y="' + PAD_Y + '" width="' + MAP_W + '" height="' + MAP_H + '" rx="6"/></clipPath>';
    s += '<linearGradient id="vyOcean" x1="0" y1="0" x2="0" y2="1">';
    s += '<stop offset="0" stop-color="#B9E6EE"/><stop offset="1" stop-color="#3F9FB8"/>';
    s += '</linearGradient>';
    s += '</defs>';

    // ocean
    s += '<rect x="' + PAD_X + '" y="' + PAD_Y + '" width="' + MAP_W + '" height="' + MAP_H + '" rx="6" fill="url(#vyOcean)" stroke="#0E2A3A" stroke-width="2"/>';

    s += '<g clip-path="url(#vyClip)">';

    // graticule every 30 degrees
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
    // equator + prime meridian
    s += '<line x1="' + PAD_X + '" y1="' + py(0) + '" x2="' + (PAD_X + MAP_W) + '" y2="' + py(0) + '" stroke="rgba(14,42,58,0.55)" stroke-width="1.6" stroke-dasharray="7 5"/>';
    s += '<line x1="' + px(0) + '" y1="' + PAD_Y + '" x2="' + px(0) + '" y2="' + (PAD_Y + MAP_H) + '" stroke="rgba(14,42,58,0.55)" stroke-width="1.6" stroke-dasharray="7 5"/>';

    // continents
    CONTINENT_SHAPES.forEach(function (c) {
      s += '<polygon points="' + poly(c.points) + '" fill="#F6E8C6" stroke="#0E2A3A" stroke-width="1.6" stroke-linejoin="round" pointer-events="none"/>';
    });

    // continent labels
    CONTINENT_SHAPES.forEach(function (c) {
      if (!c.label) return;
      const cx = px(c.label[0]).toFixed(1);
      if (c.name === 'South America') {
        const cy = py(c.label[1]);
        s += '<text class="vy-clabel" x="' + cx + '" text-anchor="middle" fill="rgba(14,42,58,0.72)" pointer-events="none"><tspan x="' + cx + '" y="' + (cy - 1).toFixed(1) + '">South</tspan><tspan x="' + cx + '" y="' + (cy + 9).toFixed(1) + '">America</tspan></text>';
        return;
      }
      s += '<text class="vy-clabel" x="' + cx + '" y="' + (py(c.label[1]) + 3).toFixed(1) + '" text-anchor="middle" fill="rgba(14,42,58,0.68)" pointer-events="none">' + c.name + '</text>';
    });

    // latitude labels (left inside map)
    const latLabels = [[60, '60°N'], [30, '30°N'], [0, '0°'], [-30, '30°S'], [-60, '60°S']];
    latLabels.forEach(function (item) {
      s += '<text class="vy-alabel" x="' + (PAD_X + 4) + '" y="' + (py(item[0]) - 3).toFixed(1) + '" fill="rgba(14,42,58,0.72)" pointer-events="none">' + item[1] + '</text>';
    });

    s += '</g>';

    // longitude labels (outside the clipped map, in the bottom margin)
    const lonLabels = [[-150, '150°W'], [-120, '120°W'], [-60, '60°W'], [0, '0°'], [60, '60°E'], [120, '120°E'], [180, '180°']];
    lonLabels.forEach(function (item) {
      s += '<text class="vy-alabel" x="' + px(item[0]).toFixed(1) + '" y="' + (PAD_Y + MAP_H + 17) + '" text-anchor="middle" fill="rgba(14,42,58,0.78)" pointer-events="none">' + item[1] + '</text>';
    });

    // dynamic layers (clipped to map)
    s += '<g clip-path="url(#vyClip)">';
    s += '<g id="vyRoute"></g>';
    s += '<g id="vyPins"></g>';
    s += '<g id="vyMarker"></g>';
    s += '</g>';

    return s;
  }

  /* ---------- content ---------- */

  const EXPLORER_ROUTES = [
    {
      name: 'Phoenicians',
      route: [[35, 33], [26, 35], [15, 36], [5, 37], [-5, 36], [-9, 38]],
      fact: 'Phoenicians were early seafarers and traders. They sailed the Mediterranean Sea, North Africa and beyond, using coastlines and the stars.'
    },
    {
      name: 'Christopher Columbus',
      route: [[-6, 37], [-16, 28], [-40, 25], [-60, 25], [-75, 24]],
      fact: 'In 1492, Columbus sailed west from Spain looking for Asia and reached the Caribbean islands instead. His voyage opened the Atlantic to more exploration.'
    },
    {
      name: 'Ferdinand Magellan',
      route: [[-6, 37], [-20, 0], [-45, -30], [-72, -52], [-120, -30], [-160, 10], [125, 12], [120, -5], [20, -35], [-6, 37]],
      fact: 'Magellan led the first expedition to sail around the world (1519 to 1522). The voyage showed that all the oceans are connected.'
    },
    {
      name: 'James Cook',
      route: [[-4, 50], [-20, -20], [-70, -55], [-150, -18], [-180, -40], [175, -40], [150, -30], [110, -30], [20, -35], [-4, 50]],
      fact: 'James Cook made three voyages across the Pacific Ocean. He charted coasts and took naturalists who collected many new sea plants and animals.'
    },
    {
      name: 'Charles Darwin',
      route: [[-4, 50], [-25, 10], [-40, -20], [-65, -50], [-90, -2], [-140, -10], [175, -40], [150, -35], [120, -35], [20, -35], [-4, 50]],
      fact: 'Darwin sailed on HMS Beagle (1831 to 1836). He studied coral reefs and barnacles, and his ideas about atolls came from this voyage.'
    },
    {
      name: 'Charles Wilkes',
      route: [[-4, 50], [-50, -10], [-75, -60], [-150, -68], [-180, -66], [150, -66], [140, -35], [100, 10], [-20, -35], [-4, 50]],
      fact: 'Wilkes led the US Exploring Expedition (1838 to 1842). It surveyed the Pacific Ocean and confirmed that Antarctica is a continent.'
    },
    {
      name: 'Charles Wyville Thomson',
      route: [[-4, 50], [-30, 20], [-20, -30], [18, -35], [60, -25], [110, -35], [170, -35], [180, 10], [60, 10], [20, 0], [-4, 50]],
      fact: 'Thomson led the HMS Challenger expedition (1872 to 1876). It was the first worldwide deep-sea survey and found life in the deep ocean.'
    },
    {
      name: 'Edward Forbes',
      route: [[23, 38], [25, 36], [27, 37], [24, 40]],
      fact: 'Forbes dredged the sea floor in the Aegean Sea in the 1840s. He thought deep water had no life, but later deep-sea work proved him wrong.'
    }
  ];

  const PLOT_TARGETS = [
    { name: 'Hawaii', lon: -155, lat: 20, tol: 8, fact: 'Hawaii sits in the North Pacific Ocean, far from any continent. It formed from volcanoes over a hot spot.' },
    { name: 'Galapagos Islands', lon: -91, lat: 0, tol: 8, fact: 'The Galapagos Islands lie on the equator in the Pacific Ocean, about 1,000 km west of South America.' },
    { name: 'Great Barrier Reef', lon: 147, lat: -18, tol: 8, fact: 'The Great Barrier Reef lies in the Coral Sea, off the northeast coast of Australia, in the Southern Hemisphere.' },
    { name: 'Mariana Trench', lon: 142, lat: 11, tol: 8, fact: 'The Mariana Trench is in the western Pacific Ocean. It is the deepest ocean trench on Earth.' },
    { name: 'Stazione Zoologica, Naples', lon: 14, lat: 41, tol: 6, fact: 'The Stazione Zoologica is in Naples, Italy, on the Mediterranean Sea. It is one of the oldest marine research stations.' },
    { name: 'Marine Biological Laboratory, Woods Hole', lon: -70.7, lat: 41.5, tol: 6, fact: 'The Marine Biological Laboratory is in Woods Hole, Massachusetts, on the Atlantic coast of North America.' },
    { name: 'Mid-Atlantic Ridge', lon: -30, lat: 35, tol: 10, fact: 'The Mid-Atlantic Ridge runs down the middle of the Atlantic Ocean. It is where new ocean crust forms.' },
    { name: 'Madagascar', lon: 47, lat: -19, tol: 6, fact: 'Madagascar is a large island in the Indian Ocean, off the east coast of Africa, in the Southern Hemisphere.' }
  ];

  const LANDMARKS = [
    { name: 'Pacific Ocean', lon: -150, lat: 0, fact: 'The Pacific is the largest and deepest ocean. It holds the Mariana Trench and Hawaii.' },
    { name: 'Atlantic Ocean', lon: -25, lat: 15, fact: 'The Atlantic Ocean lies between the Americas on the west and Europe and Africa on the east. The Mid-Atlantic Ridge runs down its middle.' },
    { name: 'Indian Ocean', lon: 75, lat: -25, fact: 'The Indian Ocean lies between Africa, Asia, Australia and Antarctica.' },
    { name: 'Arctic Ocean', lon: 0, lat: 82, fact: 'The Arctic Ocean is the smallest and coldest ocean, around the North Pole.' },
    { name: 'Southern Ocean', lon: 60, lat: -65, fact: 'The Southern Ocean surrounds Antarctica.' },
    { name: 'Mariana Trench', lon: 142, lat: 11, fact: 'The Mariana Trench is the deepest ocean trench, in the western Pacific Ocean.' },
    { name: 'Mid-Atlantic Ridge', lon: -30, lat: 38, fact: 'The Mid-Atlantic Ridge is an underwater mountain range where the Atlantic sea floor is spreading.' },
    { name: 'Mediterranean Sea', lon: 18, lat: 35, fact: 'The Mediterranean Sea lies between Europe and Africa.' },
    { name: 'Caribbean Sea', lon: -75, lat: 15, fact: 'The Caribbean Sea lies between Central America and the islands of the West Indies.' },
    { name: 'Gulf of Mexico', lon: -90, lat: 25, fact: 'The Gulf of Mexico is a large gulf south of the United States and east of Mexico.' },
    { name: 'Bay of Bengal', lon: 88, lat: 15, fact: 'The Bay of Bengal is a large bay of the Indian Ocean, between India and Southeast Asia.' },
    { name: 'Red Sea', lon: 38, lat: 20, fact: 'The Red Sea lies between Africa and the Arabian Peninsula.' },
    { name: 'Hawaii', lon: -155, lat: 20, fact: 'Hawaii is an island chain in the North Pacific Ocean.' },
    { name: 'Greenland', lon: -42, lat: 72, fact: 'Greenland is the largest island in the world. It lies in the North Atlantic and Arctic oceans.' },
    { name: 'Madagascar', lon: 47, lat: -19, fact: 'Madagascar is a large island in the Indian Ocean near Africa.' },
    { name: 'Japan', lon: 138, lat: 36, fact: 'Japan is an island arc in the North Pacific Ocean, east of Asia.' }
  ];

  const HISTORY = [
    ['Stone Age', 'Coastal people gathered shellfish and fish. Piles of shells called shell middens show early use of the sea.'],
    ['Phoenicians', 'Skilled sailors and traders (about 1200 to 800 BCE). They sailed the Mediterranean Sea and beyond.'],
    ['Aristotle', 'Greek thinker (384 to 322 BCE) who described and grouped many sea animals.'],
    ['Christopher Columbus', 'Sailed west from Spain in 1492 and reached the Caribbean. He opened the Atlantic to more voyages.'],
    ['Ferdinand Magellan', 'Led the first expedition to sail around the world (1519 to 1522).'],
    ['James Cook', 'Made three Pacific voyages (1768 to 1779). He charted coasts and brought naturalists to collect sea life.'],
    ['Charles Darwin', 'Sailed on HMS Beagle (1831 to 1836). He studied coral reefs and barnacles.'],
    ['Charles Wilkes', 'Led the US Exploring Expedition (1838 to 1842). It confirmed that Antarctica is a continent.'],
    ['Edward Forbes', 'Dredged the Aegean Sea floor in the 1840s and proposed the azoic (no life) deep zone.'],
    ['Charles Wyville Thomson', 'Led the HMS Challenger expedition (1872 to 1876), the first worldwide deep-sea survey.'],
    ['Stazione Zoologica', 'Marine research station in Naples, Italy (founded 1872). One of the first stations for studying sea life at the shore.'],
    ['Marine Biological Laboratory', 'Marine lab in Woods Hole, Massachusetts (founded 1888). Famous for summer research and teaching.']
  ];

  /* ---------- markup ---------- */

  root.innerHTML = `
    <style id="voyageStyles">${CSS}</style>
    <div class="vy-wrap">
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> Quick tool · Voyage map + history</p>
          <h1>Read the map. <span class="highlight">Find the voyage.</span></h1>
          <p class="hero-sub">Plot latitude and longitude pins on a world map, match dashed routes to famous explorers, and name oceans, trenches, ridges, seas, gulfs and islands. Every answer comes with a short fact for your final.</p>
        </div>
      </section>

      <div class="vy-layout">
        <section class="panel vy-map-panel" aria-label="World map">
          <div class="vy-map-head">
            <div>
              <p class="panel-kicker">WORLD MAP</p>
              <h2>Latitude and longitude</h2>
            </div>
            <div class="vy-modes" role="group" aria-label="Choose a map activity">
              <button type="button" class="vy-mode-btn is-active" data-mode="plot" aria-pressed="true">Plot a pin</button>
              <button type="button" class="vy-mode-btn" data-mode="route" aria-pressed="false">Explorer routes</button>
              <button type="button" class="vy-mode-btn" data-mode="landmark" aria-pressed="false">Landmarks</button>
            </div>
          </div>
          <div class="vy-map-wrap">
            <svg id="vyMap" viewBox="0 0 760 420" role="img" aria-label="World map with latitude and longitude grid. Click the map to read coordinates.">${buildMapSvg()}</svg>
          </div>
          <p class="vy-readout" id="vyCursor" role="status">Move over the map to read latitude and longitude. Click the map to use a point.</p>
          <p class="vy-key"><b>Latitude</b> runs east-west and is measured north (N) or south (S) of the equator (0°). <b>Longitude</b> runs north-south and is measured east (E) or west (W) of the prime meridian (0°).</p>
        </section>

        <aside class="panel vy-task" aria-label="Your task">
          <p class="panel-kicker">YOUR TASK</p>
          <h2 class="vy-prompt" id="vyPrompt">Loading…</h2>
          <p class="vy-hint" id="vyHint"></p>
          <div class="vy-options" id="vyOptions"></div>
          <div class="vy-plot-form" id="vyPlotForm" hidden>
            <label for="vyLatInput">Lat <input id="vyLatInput" type="number" min="-90" max="90" step="1" inputmode="decimal" aria-label="Latitude in degrees. North is positive, south is negative."></label>
            <label for="vyLonInput">Lon <input id="vyLonInput" type="number" min="-180" max="180" step="1" inputmode="decimal" aria-label="Longitude in degrees. East is positive, west is negative."></label>
            <button type="button" class="btn btn-primary" id="vyPlotBtn">Plot point</button>
          </div>
          <p class="vy-feedback" id="vyFeedback" role="status">Pick an activity, then answer on the map or choose an option.</p>
          <div class="vy-task-foot">
            <div class="vy-chips" aria-live="polite">
              <span class="vy-chip">Score <b id="vyScore">0</b></span>
              <span class="vy-chip">Streak <b id="vyStreak">0</b></span>
              <span class="vy-chip">Best <b id="vyBest">0</b></span>
            </div>
            <button type="button" class="btn btn-primary" id="vyNext" disabled>Next</button>
          </div>
        </aside>
      </div>

      <div class="vy-learn-grid">
        <article class="panel vy-learn-card" aria-labelledby="vyHistoryTitle">
          <p class="panel-kicker">REFERENCE</p>
          <h3 id="vyHistoryTitle">History of marine biology</h3>
          <ul class="vy-history">
            ${HISTORY.map(function (h) { return '<li><b>' + h[0] + '</b>' + h[1] + '</li>'; }).join('')}
          </ul>
        </article>

        <div style="display:flex; flex-direction:column; gap:14px;">
          <article class="panel vy-learn-card" aria-labelledby="vyPlacesTitle">
            <p class="panel-kicker">REFERENCE</p>
            <h3 id="vyPlacesTitle">Landmarks to know</h3>
            <ul class="vy-list">
              <li><b>Oceans:</b> Pacific (largest and deepest), Atlantic, Indian, Arctic, Southern.</li>
              <li><b>Mariana Trench:</b> deepest ocean trench, in the western Pacific Ocean.</li>
              <li><b>Mid-Atlantic Ridge:</b> underwater mountain range in the middle of the Atlantic, where new crust forms.</li>
              <li><b>Seas:</b> Mediterranean (between Europe and Africa), Caribbean (by Central America), Red Sea (between Africa and Arabia).</li>
              <li><b>Bay:</b> Bay of Bengal (northeast Indian Ocean). <b>Gulf:</b> Gulf of Mexico.</li>
              <li><b>Islands:</b> Greenland (largest island), Hawaii (Pacific), Madagascar (Indian Ocean), Japan (Pacific), Galapagos (Pacific, on the equator).</li>
            </ul>
          </article>

          <article class="panel vy-learn-card" aria-labelledby="vyPlotTitle">
            <p class="panel-kicker">HOW TO</p>
            <h3 id="vyPlotTitle">Plot a point in two steps</h3>
            <p><b>1. Latitude first.</b> Start at the equator and move north (N) or south (S). For example, 20°N is about a fifth of the way from the equator to the North Pole.</p>
            <p><b>2. Longitude second.</b> Start at the prime meridian and move east (E) or west (W). For example, 155°W is in the Pacific Ocean, west of North America.</p>
            <p>So 20°N, 155°W is Hawaii. In the coordinate box, north and east are positive numbers; south and west are negative.</p>
          </article>
        </div>
      </div>
    </div>
  `;

  const byId = function (id) { return document.getElementById(id); };
  const svg = byId('vyMap');
  const routeLayer = byId('vyRoute');
  const pinsLayer = byId('vyPins');
  const markerLayer = byId('vyMarker');
  const cursorEl = byId('vyCursor');
  const promptEl = byId('vyPrompt');
  const hintEl = byId('vyHint');
  const optionsEl = byId('vyOptions');
  const formEl = byId('vyPlotForm');
  const latInput = byId('vyLatInput');
  const lonInput = byId('vyLonInput');
  const feedbackEl = byId('vyFeedback');
  const nextBtn = byId('vyNext');
  const scoreEl = byId('vyScore');
  const streakEl = byId('vyStreak');
  const bestEl = byId('vyBest');

  const state = {
    mode: 'plot',
    answered: false,
    score: 0,
    streak: 0,
    best: 0,
    bestScore: 0,
    plot: { queue: [], current: null, pin: null },
    route: { queue: [], current: null },
    landmark: { queue: [], current: null }
  };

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

  function fmtCoord(lat, lon) {
    const la = Math.round(lat);
    const lo = Math.round(lon);
    const latTxt = la === 0 ? '0°' : Math.abs(la) + '°' + (la > 0 ? 'N' : 'S');
    const lonTxt = lo === 0 ? '0°' : Math.abs(lo) + '°' + (lo > 0 ? 'E' : 'W');
    return latTxt + ', ' + lonTxt;
  }

  function angularDistance(lat1, lon1, lat2, lon2) {
    const rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad;
    const dLon = (lon2 - lon1) * rad;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * Math.asin(Math.min(1, Math.sqrt(a))) / rad;
  }

  function loadBests() {
    const all = Lab.lsGet(Lab.KEYS.toolsBests, {});
    return all && typeof all === 'object' && all.voyage ? all.voyage : {};
  }

  function saveBests() {
    const all = Lab.lsGet(Lab.KEYS.toolsBests, {});
    const next = all && typeof all === 'object' && !Array.isArray(all) ? all : {};
    next.voyage = {
      bestStreak: Math.max(state.best, (next.voyage && next.voyage.bestStreak) || 0),
      bestScore: Math.max(state.score, (next.voyage && next.voyage.bestScore) || 0)
    };
    Lab.lsSet(Lab.KEYS.toolsBests, next);
  }

  function updateChips() {
    scoreEl.textContent = String(state.score);
    streakEl.textContent = String(state.streak);
    bestEl.textContent = String(state.best);
  }

  function setFeedback(text, kind) {
    feedbackEl.textContent = text;
    feedbackEl.className = 'vy-feedback' + (kind ? ' is-' + kind : '');
  }

  function recordAnswer(correct, text) {
    state.answered = true;
    const line = state.mode === 'plot' ? 'voyage-coords' : state.mode === 'route' ? 'voyage-history' : 'voyage-landmarks';
    if (Lab && Lab.recordAnswer) Lab.recordAnswer(line, correct);
    if (correct) {
      state.score += 1;
      state.streak += 1;
      if (state.streak > state.best) state.best = state.streak;
    } else {
      state.streak = 0;
    }
    saveBests();
    updateChips();
    setFeedback(text, correct ? 'good' : 'bad');
    nextBtn.disabled = false;
    Lab.markVisited('voyage');
  }

  function clearRoutes() { routeLayer.innerHTML = ''; }
  function clearPins() { pinsLayer.innerHTML = ''; markerLayer.innerHTML = ''; }

  function drawRoute(points) {
    clearRoutes();
    let d = '';
    let prevLon = null;
    points.forEach(function (p, idx) {
      let lon = p[0];
      if (prevLon != null) {
        while (lon - prevLon > 180) lon -= 360;
        while (lon - prevLon < -180) lon += 360;
      }
      prevLon = lon;
      const x = px(lon);
      const y = py(p[1]);
      d += (idx === 0 ? 'M' : ' L') + x.toFixed(1) + ' ' + y.toFixed(1);
    });
    let html = '<path d="' + d + '" fill="none" stroke="#FF5E3A" stroke-width="3.4" stroke-dasharray="9 6" stroke-linecap="round" stroke-linejoin="round"/>';
    const first = points[0];
    html += '<circle cx="' + px(first[0]).toFixed(1) + '" cy="' + py(first[1]).toFixed(1) + '" r="5" fill="#FFC83D" stroke="#0E2A3A" stroke-width="2"/>';
    const last = points[points.length - 1];
    html += '<circle cx="' + px(last[0]).toFixed(1) + '" cy="' + py(last[1]).toFixed(1) + '" r="4" fill="#FF5E3A" stroke="#0E2A3A" stroke-width="2"/>';
    routeLayer.innerHTML = html;
  }

  function markerHtml(lon, lat, color) {
    const x = px(lon);
    const y = py(lat);
    const c = color || '#FF5E3A';
    return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')">' +
      '<circle class="vy-pulse" r="13" fill="rgba(255,94,58,0.25)" stroke="' + c + '" stroke-width="2.4"/>' +
      '<circle r="6" fill="' + c + '" stroke="#0E2A3A" stroke-width="2"/>' +
      '</g>';
  }

  function addPin(lon, lat, color, title) {
    pinsLayer.insertAdjacentHTML('beforeend', '<g>' + markerHtmlPlain(lon, lat, color, title) + '</g>');
  }

  function markerHtmlPlain(lon, lat, color, title) {
    const x = px(lon);
    const y = py(lat);
    return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6.5" fill="' + color + '" stroke="#0E2A3A" stroke-width="2"><title>' + title + '</title></circle>';
  }

  /* ---------- queues / questions ---------- */

  function drawFromQueue(pool, bucket) {
    if (!bucket.queue.length) {
      bucket.queue = shuffle(pool.map(function (_, i) { return i; }));
    }
    const idx = bucket.queue.shift();
    return pool[idx];
  }

  function optionsHtml(names, correctName, kind) {
    optionsEl.innerHTML = '';
    names.forEach(function (name) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vy-option';
      btn.textContent = name;
      btn.addEventListener('click', function () {
        if (state.answered) return;
        const correct = name === correctName;
        let text;
        if (kind === 'route') {
          const ex = state.route.current;
          text = (correct ? 'Correct! ' : 'Not quite. ') + 'This is the route of ' + ex.name + '. ' + ex.fact;
        } else {
          const lm = state.landmark.current;
          text = (correct ? 'Correct! ' : 'Not quite. ') + 'The marker is at ' + lm.name + '. ' + lm.fact;
        }
        const all = optionsEl.querySelectorAll('.vy-option');
        for (let i = 0; i < all.length; i++) {
          all[i].disabled = true;
          if (all[i].textContent === correctName) all[i].classList.add('is-correct');
        }
        if (!correct) btn.classList.add('is-wrong');
        recordAnswer(correct, text);
      });
      optionsEl.appendChild(btn);
    });
  }

  function pickChoiceNames(correctName, poolNames) {
    const others = shuffle(poolNames.filter(function (n) { return n !== correctName; })).slice(0, 3);
    return shuffle(others.concat([correctName]));
  }

  function newQuestion(mode) {
    state.mode = mode;
    state.answered = false;
    nextBtn.disabled = true;
    nextBtn.textContent = 'Next';
    routeLayer.innerHTML = '';
    pinsLayer.innerHTML = '';
    markerLayer.innerHTML = '';
    optionsEl.innerHTML = '';

    const modeButtons = root.querySelectorAll('.vy-mode-btn');
    for (let i = 0; i < modeButtons.length; i++) {
      const on = modeButtons[i].getAttribute('data-mode') === mode;
      modeButtons[i].classList.toggle('is-active', on);
      modeButtons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    if (mode === 'plot') {
      formEl.hidden = false;
      const t = drawFromQueue(PLOT_TARGETS, state.plot);
      state.plot.current = t;
      promptEl.textContent = 'Plot ' + t.name + ' at ' + fmtCoord(t.lat, t.lon) + '.';
      hintEl.textContent = 'Click the map at those coordinates, or type the latitude and longitude in the box. North is positive latitude, west is negative longitude.';
      setFeedback('Waiting for your point on the map.', '');
      nextBtn.textContent = 'Next target';
      return;
    }

    formEl.hidden = true;

    if (mode === 'route') {
      const ex = drawFromQueue(EXPLORER_ROUTES, state.route);
      state.route.current = ex;
      drawRoute(ex.route);
      promptEl.textContent = 'Whose voyage is shown by the dashed route?';
      hintEl.textContent = 'Look at the continents and oceans the route visits. The history card below lists everyone.';
      setFeedback('Choose the explorer or group that sailed this route.', '');
      optionsHtml(pickChoiceNames(ex.name, EXPLORER_ROUTES.map(function (e) { return e.name; })), ex.name, 'route');
      nextBtn.textContent = 'Next route';
      return;
    }

    const lm = drawFromQueue(LANDMARKS, state.landmark);
    state.landmark.current = lm;
    markerLayer.innerHTML = markerHtml(lm.lon, lm.lat);
    promptEl.textContent = 'What is at the pulsing marker?';
    hintEl.textContent = 'Use the latitude and longitude grid to help. The landmark card below lists the choices.';
    setFeedback('Choose the name of the place at the marker.', '');
    optionsHtml(pickChoiceNames(lm.name, LANDMARKS.map(function (l) { return l.name; })), lm.name, 'landmark');
    nextBtn.textContent = 'Next landmark';
  }

  /* ---------- map pointer handling ---------- */

  function svgPointFromEvent(ev) {
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = ev.clientX;
    pt.y = ev.clientY;
    const p = pt.matrixTransform(ctm.inverse());
    const lon = (p.x - PAD_X) / 2 - 180;
    const lat = 90 - (p.y - PAD_Y) / 2;
    const inside = p.x >= PAD_X && p.x <= PAD_X + MAP_W && p.y >= PAD_Y && p.y <= PAD_Y + MAP_H;
    return { lon: lon, lat: lat, inside: inside };
  }

  function clampLat(v) { return Math.max(-90, Math.min(90, v)); }
  function clampLon(v) { return Math.max(-180, Math.min(180, v)); }

  function answerPlot(lat, lon) {
    const t = state.plot.current;
    const dist = angularDistance(lat, lon, t.lat, t.lon);
    const correct = dist <= t.tol;
    pinsLayer.innerHTML = '';
    addPin(clampLon(lon), clampLat(lat), correct ? '#17A6A0' : '#FF5E3A', 'Your point');
    addPin(t.lon, t.lat, '#FFC83D', 'Target');
    let text = 'You plotted ' + fmtCoord(lat, lon) + '. ' + t.name + ' sits at ' + fmtCoord(t.lat, t.lon) + ' — about ' + Math.round(dist) + '° away on the globe. ' + t.fact;
    if (correct) text = 'Hit! ' + text;
    else text = 'Close try. ' + text;
    recordAnswer(correct, text);
    cursorEl.textContent = 'Your point: ' + fmtCoord(lat, lon) + '. Target: ' + fmtCoord(t.lat, t.lon) + ' (' + t.name + ').';
  }

  svg.addEventListener('pointermove', function (ev) {
    const p = svgPointFromEvent(ev);
    if (!p) return;
    if (p.inside) {
      cursorEl.textContent = 'Cursor: ' + fmtCoord(p.lat, p.lon) + ' (latitude, longitude)';
    } else {
      cursorEl.textContent = 'Outside the map. Move inside the map box to read coordinates.';
    }
  });

  svg.addEventListener('pointerleave', function () {
    if (state.answered && state.mode === 'plot' && state.plot.current) {
      cursorEl.textContent = 'Target: ' + fmtCoord(state.plot.current.lat, state.plot.current.lon) + ' (' + state.plot.current.name + ').';
    } else {
      cursorEl.textContent = 'Move over the map to read latitude and longitude. Click the map to use a point.';
    }
  });

  svg.addEventListener('click', function (ev) {
    const p = svgPointFromEvent(ev);
    if (!p) return;
    if (!p.inside) {
      cursorEl.textContent = 'Outside the map. Click inside the map box.';
      return;
    }
    const lat = clampLat(p.lat);
    const lon = clampLon(p.lon);
    if (state.mode === 'plot') {
      if (state.answered) {
        cursorEl.textContent = 'You clicked ' + fmtCoord(lat, lon) + '. Press Next target to try another place.';
        return;
      }
      answerPlot(lat, lon);
    } else {
      cursorEl.textContent = 'You clicked ' + fmtCoord(lat, lon) + '. Switch to Plot a pin to check a coordinate, or answer the question.';
    }
  });

  byId('vyPlotBtn').addEventListener('click', function () {
    if (state.mode !== 'plot' || state.answered) return;
    const latRaw = latInput.value.trim();
    const lonRaw = lonInput.value.trim();
    if (latRaw === '' || lonRaw === '') {
      setFeedback('Type a latitude and a longitude first, or click the map.', 'bad');
      return;
    }
    const lat = clampLat(Number(latRaw));
    const lon = clampLon(Number(lonRaw));
    if (!isFinite(lat) || !isFinite(lon)) {
      setFeedback('Use numbers for latitude (-90 to 90) and longitude (-180 to 180).', 'bad');
      return;
    }
    answerPlot(lat, lon);
  });

  const modeButtons = root.querySelectorAll('.vy-mode-btn');
  for (let i = 0; i < modeButtons.length; i++) {
    modeButtons[i].addEventListener('click', function () {
      newQuestion(modeButtons[i].getAttribute('data-mode'));
    });
  }

  nextBtn.addEventListener('click', function () {
    newQuestion(state.mode);
  });

  /* ---------- start ---------- */

  state.best = loadBests().bestStreak || 0;
  updateChips();
  newQuestion('plot');
})();
