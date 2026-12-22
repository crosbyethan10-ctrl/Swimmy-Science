/* Swimmy Science — Searchable Glossary quick tool
 * Every key term from all nine tabs, plus every root word from the study guide.
 * Renders into #glossaryRoot and injects its own scoped CSS.
 */
(function () {
  'use strict';

  const Lab = window.SwimmyScience;
  const root = document.getElementById('glossaryRoot');
  if (!Lab || !root) return;

  const STYLE_ID = 'glossaryStyles';

  const CATS = [
    { id: 'all', name: 'All terms' },
    { id: 'tools', name: 'Tools of Science' },
    { id: 'roots', name: 'Root words' },
    { id: 'history', name: 'History & maps' },
    { id: 'earth', name: 'Earth & plates' },
    { id: 'water', name: 'Water in motion' },
    { id: 'climate', name: 'Climate & chemistry' },
    { id: 'life', name: 'Life in the ocean' }
  ];
  const CAT_NAME = {};
  CATS.forEach(function (c) { CAT_NAME[c.id] = c.name; });

  /* ------------------------------------------------------------------ */
  /* Terms                                                              */
  /* ------------------------------------------------------------------ */

  const TERMS = [
    /* ---------- Tools of Science ---------- */
    { term: 'Microscope', def: "An instrument that uses lenses to magnify small objects.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Ocular lens (eyepiece)', def: "The 10× lens at the top of the microscope that you look through.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle', alias: 'eyepiece' },
    { term: 'Objective lens', def: "A lens on the nosepiece (40×, 100× or 400×) that magnifies the specimen.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Nosepiece', def: "The rotating part that holds the objective lenses. Turn it to click a new lens into place.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Stage', def: "The flat platform that holds the slide.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Stage clips', def: "The metal clips that hold the slide in place on the stage.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Diaphragm', def: "The part under the stage that controls how much light reaches the slide.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Illuminator', def: "The light source on the base of the microscope.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Coarse focus knob', def: "The large knob used first, on low power, to bring the image into view.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Fine focus knob', def: "The small knob that sharpens the image.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Arm', def: "The part of the microscope you hold when carrying it.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Base', def: "The bottom support of the microscope.", cat: 'tools', tab: 'microscope', sel: '#msScopeTitle' },
    { term: 'Field of view', def: "The circle of the specimen you can see. It gets smaller at higher magnification.", cat: 'tools', tab: 'microscope', sel: '#msViewTitle' },
    { term: 'Total magnification', def: "Ocular lens × objective lens. For example, 10× × 40× = 400×.", cat: 'tools', tab: 'microscope', sel: '#msViewTitle' },
    { term: 'Metric base units', def: "Metre (length), gram (mass), litre (volume) and second (time).", cat: 'tools', tab: 'microscope', sel: '#msMetricTitle' },
    { term: 'Metric prefixes (kilo to milli)', def: "kilo ×1000 · hecto ×100 · deka ×10 · deci ÷10 · centi ÷100 · milli ÷1000.", cat: 'tools', tab: 'microscope', sel: '#msMetricTitle', alias: 'kilo hecto deka deci centi milli' },
    { term: 'Fathom', def: "A sea-depth unit equal to 6 feet, about 1.83 m.", cat: 'tools', tab: 'dive', sel: '#diveMeasureTitle' },
    { term: 'Knot', def: "A speed unit equal to 1 nautical mile per hour, about 1.852 km/h.", cat: 'tools', tab: 'dive', sel: '#diveMeasureTitle' },
    { term: 'Nautical mile', def: "A sea-distance unit equal to about 1.852 km.", cat: 'tools', tab: 'dive', sel: '#diveMeasureTitle' },
    { term: 'League', def: "A sea-distance unit equal to 3 nautical miles, about 5.56 km.", cat: 'tools', tab: 'dive', sel: '#diveMeasureTitle' },
    { term: 'Statute mile', def: "A land mile equal to about 1.609 km.", cat: 'tools', tab: 'dive', sel: '#diveMeasureTitle' },
    { term: 'Atmosphere (atm)', def: "A pressure unit. 1 atm = 101,325 Pa ≈ 14.7 psi. Every 10 m of seawater adds about 1 atm.", cat: 'tools', tab: 'dive', sel: '#diveMeasureTitle' },
    { term: 'psi', def: "Pounds per square inch, a pressure unit. 1 psi ≈ 6,895 Pa.", cat: 'tools', tab: 'dive', sel: '#diveMeasureTitle' },
    { term: 'Pascal (Pa)', def: "The SI unit of pressure. 1 atm = 101,325 Pa.", cat: 'tools', tab: 'dive', sel: '#diveMeasureTitle' },

    /* ---------- Root words ---------- */
    { term: 'anemo-', def: "wind (anemometer: a wind meter).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'arthro-', def: "joint (arthropod: jointed foot, like a crab).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'aqua-', def: "water (aquaculture: growing life in water).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'archaeo-', def: "ancient (archaeology: study of ancient things).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'auto-', def: "self (autotroph: self-feeder).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'branchi-', def: "gills (branchial: of the gills).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'cephal-', def: "head (cephalopod: head-foot, like an octopus).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'chem-', def: "chemical (chemosynthesis: making food with chemicals).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'chlor-', def: "green (chlorophyll: green leaf pigment).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'dent-', def: "tooth (denticle: a small tooth-like scale).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'derm-', def: "skin (dermis: a skin layer).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'dors-', def: "back (dorsal fin: back fin).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'echin-', def: "spiny (echinoderm: spiny skin, like a sea star).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'ect-', def: "outside (ectotherm: an animal that gets heat from outside).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'ex-', def: "out (exhale: breathe out).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'extra-', def: "outside, beyond (extracellular: outside the cell).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'en-', def: "in, inside (encyst: enclose inside a cyst).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'inter-', def: "between (intertidal: between the tides).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'intra-', def: "within (intracellular: within the cell).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'epi-', def: "upon, on top (epipelagic: top layer of the open ocean).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'gastro-', def: "stomach (gastropod: stomach-foot, like a snail).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'halo-', def: "salt (halophyte: salt plant).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'hydr-', def: "water (hydrothermal: hot water vent).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'ichthy-', def: "fish (ichthyology: study of fish).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'macro-', def: "large (macroalgae: large algae, like kelp).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'mes-', def: "middle (mesopelagic: middle layer of the open ocean).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'met-', def: "change (metamorphosis: change of form).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'meta-', def: "change, after (metabolism: the body's chemical changes).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'nemat-', def: "thread (nematocyst: thread cell in a jellyfish stinger).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'ocul-', def: "eye (ocular lens: the eye lens of a microscope).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'omni-', def: "all (omnivore: eats everything).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'phago-', def: "eat (phagocytosis: cell eating).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'photo-', def: "light (photosynthesis: build food with light).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: '-phyll', def: "leaf (chlorophyll: green leaf pigment).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: '-phyte', def: "plant (halophyte: salt plant).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: '-phyt', def: "plant (phytoplankton: plant plankton).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: '-plasm', def: "formed material, cell material (cytoplasm).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: '-plast', def: "formed body, cell part (chloroplast).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'pod-', def: "foot (gastropod: stomach-foot).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'pseud-', def: "false (pseudopod: false foot).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: 'therm-', def: "heat (thermocline: layer where heat drops fast).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },
    { term: '-troph', def: "food, nourishment (autotroph: self-feeder).", cat: 'roots', tab: 'roots', sel: '#rtMapTitle' },

    /* ---------- History & maps ---------- */
    { term: 'Latitude', def: "Distance north or south of the equator (0°), measured up to 90° at the poles.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Longitude', def: "Distance east or west of the prime meridian (0°), measured up to 180°.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Equator', def: "The 0° latitude line around the middle of Earth.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Prime meridian', def: "The 0° longitude line.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Phoenicians', def: "Early seafarers who sailed and traded across the Mediterranean.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid' },
    { term: 'Aristotle', def: "Greek thinker who grouped sea animals in his writings.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid' },
    { term: 'Christopher Columbus', def: "Sailed west in 1492 and reached the Caribbean.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid' },
    { term: 'Ferdinand Magellan', def: "Led the first voyage around the world (1519–1522).", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid' },
    { term: 'James Cook', def: "Made three Pacific voyages (1768–1779) with naturalists on board.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid' },
    { term: 'Charles Darwin', def: "Sailed on HMS Beagle (1831–1836) and studied coral reefs and barnacles.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid' },
    { term: 'Charles Wilkes', def: "Led the US Exploring Expedition (1838–1842) to Antarctica.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid' },
    { term: 'Edward Forbes', def: "Dredged the Aegean Sea in the 1840s and proposed the azoic idea.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid' },
    { term: 'HMS Challenger', def: "The 1872–1876 expedition led by Charles Wyville Thomson: the first worldwide deep-sea survey.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid', alias: 'Charles Wyville Thomson' },
    { term: 'Stazione Zoologica', def: "Marine research station founded in Naples in 1872.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid' },
    { term: 'Marine Biological Laboratory (MBL)', def: "Marine lab founded at Woods Hole in 1888.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-learn-grid', alias: 'Woods Hole' },
    { term: 'Pacific Ocean', def: "The largest and deepest ocean.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Atlantic Ocean', def: "The ocean between the Americas and Europe and Africa.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Indian Ocean', def: "The ocean between Africa, Asia, Australia and Antarctica.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Arctic Ocean', def: "The smallest and coldest ocean.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Southern Ocean', def: "The ocean that surrounds Antarctica.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Mariana Trench', def: "The deepest ocean trench, in the western Pacific.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Mid-Atlantic Ridge', def: "The underwater mountain range down the middle of the Atlantic Ocean.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Mediterranean Sea', def: "The sea between Europe and Africa.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Caribbean Sea', def: "The sea between Central America and the West Indies.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Gulf of Mexico', def: "The gulf south of the United States and east of Mexico.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Bay of Bengal', def: "The bay between India and Southeast Asia.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Red Sea', def: "The sea between Africa and the Arabian Peninsula.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Greenland', def: "The largest island in the world.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Madagascar', def: "A large island in the Indian Ocean.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Hawaii', def: "An island chain in the North Pacific.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },
    { term: 'Japan', def: "An island arc in the North Pacific.", cat: 'history', tab: 'voyage', sel: '#voyageRoot .vy-map-panel' },

    /* ---------- Earth & plates ---------- */
    { term: 'Density', def: "Mass ÷ volume. Cold, salty water is densest; warm, fresh water is least dense.", cat: 'earth', tab: 'dive', sel: '#diveRoot .formula-card' },
    { term: 'Mass', def: "The amount of matter in an object. Mass = density × volume.", cat: 'earth', tab: 'dive', sel: '#diveRoot .formula-card' },
    { term: 'Volume', def: "The amount of space an object takes up. Volume = mass ÷ density.", cat: 'earth', tab: 'dive', sel: '#diveRoot .formula-card' },
    { term: 'Pressure', def: "Force per unit area. In the sea: pressure = 101,325 Pa + ρgh.", cat: 'earth', tab: 'dive', sel: '#diveRoot .formula-card' },
    { term: 'Crust', def: "The thin outer chemical layer of Earth.", cat: 'earth', tab: 'pangea', sel: '#pgLayersTitle' },
    { term: 'Mantle', def: "The thick middle chemical layer of Earth.", cat: 'earth', tab: 'pangea', sel: '#pgLayersTitle' },
    { term: 'Core', def: "The center chemical layer of Earth.", cat: 'earth', tab: 'pangea', sel: '#pgLayersTitle' },
    { term: 'Lithosphere', def: "The rigid physical layer made of the crust and the top of the mantle.", cat: 'earth', tab: 'pangea', sel: '#pgLayersTitle' },
    { term: 'Asthenosphere', def: "The soft, slowly flowing layer below the lithosphere.", cat: 'earth', tab: 'pangea', sel: '#pgLayersTitle' },
    { term: 'Mesosphere (Earth layer)', def: "The stiff lower mantle, below the asthenosphere.", cat: 'earth', tab: 'pangea', sel: '#pgLayersTitle' },
    { term: 'Outer core', def: "The liquid metal layer of the core.", cat: 'earth', tab: 'pangea', sel: '#pgLayersTitle' },
    { term: 'Inner core', def: "The solid metal center of Earth.", cat: 'earth', tab: 'pangea', sel: '#pgLayersTitle' },
    { term: 'Convection', def: "Hot rock rises and cool rock sinks. This slow flow in the asthenosphere moves the plates.", cat: 'earth', tab: 'pangea', sel: '#pgLayersTitle' },
    { term: 'Pangea', def: "The supercontinent that began to split about 200 million years ago.", cat: 'earth', tab: 'pangea', sel: '#pgPangeaTitle' },
    { term: 'Continental drift', def: "The slow movement of continents over Earth's surface.", cat: 'earth', tab: 'pangea', sel: '#pgPangeaTitle' },
    { term: 'Mesosaurus', def: "A freshwater reptile fossil found in South America and Africa.", cat: 'earth', tab: 'pangea', sel: '#pgPangeaTitle' },
    { term: 'Glossopteris', def: "A seed fern fossil found on several southern continents.", cat: 'earth', tab: 'pangea', sel: '#pgPangeaTitle' },
    { term: 'Cynognathus', def: "A land reptile fossil found in South America and Africa.", cat: 'earth', tab: 'pangea', sel: '#pgPangeaTitle' },
    { term: 'Lystrosaurus', def: "A land reptile fossil found in Africa, India and Antarctica.", cat: 'earth', tab: 'pangea', sel: '#pgPangeaTitle' },
    { term: 'Divergent boundary', def: "Plates pull apart and new crust forms. Example: the Mid-Atlantic Ridge.", cat: 'earth', tab: 'pangea', sel: '#pgPlatesTitle' },
    { term: 'Convergent boundary', def: "Plates push together and oceanic crust sinks. Forms trenches, volcanoes, mountains and island arcs.", cat: 'earth', tab: 'pangea', sel: '#pgPlatesTitle' },
    { term: 'Transform boundary', def: "Plates slide past each other. Crust is not made or destroyed; earthquakes happen along the fault.", cat: 'earth', tab: 'pangea', sel: '#pgPlatesTitle' },
    { term: 'Rift valley', def: "A deep valley where continental crust is pulled apart.", cat: 'earth', tab: 'pangea', sel: '#pgPlatesTitle' },
    { term: 'Trench', def: "A deep valley where oceanic crust sinks.", cat: 'earth', tab: 'pangea', sel: '#pgPlatesTitle' },
    { term: 'Island arc', def: "A line of volcanic islands at a convergent boundary, such as Japan.", cat: 'earth', tab: 'pangea', sel: '#pgPlatesTitle' },
    { term: 'Mid-ocean ridge', def: "An underwater mountain range where new ocean crust forms.", cat: 'earth', tab: 'pangea', sel: '#pgPlatesTitle' },
    { term: 'Seafloor spreading', def: "New ocean crust forms at a ridge and moves away. The newest crust is at the ridge.", cat: 'earth', tab: 'pangea', sel: '#pgPlatesTitle' },
    { term: 'Earthquake', def: "Shaking when rock along a fault suddenly moves.", cat: 'earth', tab: 'pangea', sel: '#pgPlatesTitle' },
    { term: 'Volcano', def: "An opening where melted rock reaches the surface.", cat: 'earth', tab: 'pangea', sel: '#pgPlatesTitle' },

    /* ---------- Water in motion ---------- */
    { term: 'Crest', def: "The highest point of a wave.", cat: 'water', tab: 'wave', sel: '#wavePartsTitle' },
    { term: 'Trough', def: "The lowest point of a wave.", cat: 'water', tab: 'wave', sel: '#wavePartsTitle' },
    { term: 'Wavelength', def: "The distance from crest to crest.", cat: 'water', tab: 'wave', sel: '#wavePartsTitle' },
    { term: 'Amplitude', def: "The distance from still water to crest, or half the wave height.", cat: 'water', tab: 'wave', sel: '#wavePartsTitle' },
    { term: 'Frequency', def: "The number of waves that pass in one second.", cat: 'water', tab: 'wave', sel: '#wavePartsTitle' },
    { term: 'Wave period', def: "The time for one full wave. T = 1 ÷ f.", cat: 'water', tab: 'wave', sel: '#wavePartsTitle' },
    { term: 'Swell', def: "Long surface waves that travel from a storm.", cat: 'water', tab: 'wave', sel: '#waveRoot .wave-types-table' },
    { term: 'Spilling breaker', def: "A breaker on a gentle shore (≤6°). Foam spills down the front.", cat: 'water', tab: 'wave', sel: '#waveRoot .wave-types-table' },
    { term: 'Plunging breaker', def: "A breaker on a shore of 6–14°. The wave curls into a tube.", cat: 'water', tab: 'wave', sel: '#waveRoot .wave-types-table' },
    { term: 'Surging breaker', def: "A breaker on a steep shore (>14°). The wave surges up with no curling lip.", cat: 'water', tab: 'wave', sel: '#waveRoot .wave-types-table' },
    { term: 'Tsunami', def: "A long wave caused by an undersea earthquake or landslide.", cat: 'water', tab: 'wave', sel: '#waveRoot .wave-types-table' },
    { term: 'Internal wave', def: "A wave below the surface between water layers of different density.", cat: 'water', tab: 'wave', sel: '#waveRoot .wave-types-table' },
    { term: 'Constructive interference', def: "Crest + crest makes a taller wave.", cat: 'water', tab: 'wave', sel: '#waveRoot .wave-types-table' },
    { term: 'Destructive interference', def: "Crest + trough makes a small ripple.", cat: 'water', tab: 'wave', sel: '#waveRoot .wave-types-table' },
    { term: 'Wave energy', def: "E = ½ρgA². Double the amplitude gives 4× the energy.", cat: 'water', tab: 'wave', sel: '#waveRoot .wave-types-table' },
    { term: 'Wave speed', def: "v = f × λ. Wave speed equals frequency times wavelength.", cat: 'water', tab: 'wave', sel: '#waveRoot .wave-types-table' },
    { term: 'Tide', def: "The regular rise and fall of the sea caused by the gravity of the Moon and Sun.", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Spring tide', def: "At new or full moon the pulls line up, giving the biggest tidal range.", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Neap tide', def: "At the quarter moons the pulls are at right angles, giving the smallest tidal range.", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Semidiurnal tide', def: "Two equal high tides and two equal low tides each day.", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Mixed semidiurnal tide', def: "Two unequal high tides and two unequal low tides each day.", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Diurnal tide', def: "One high tide and one low tide each day.", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Flood tide', def: "The tide coming in (water rising).", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Ebb tide', def: "The tide going out (water falling).", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Tidal range', def: "The height difference between high tide and low tide.", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Grunion', def: "A fish that spawns on spring high tides at night, just after new and full moons.", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Intertidal zone', def: "The shore between high tide and low tide.", cat: 'water', tab: 'tide', sel: '#tideRoot .learn' },
    { term: 'Current', def: "A steady flow of ocean water.", cat: 'water', tab: 'dive', sel: '#diveMotionTitle' },
    { term: 'Convection cell', def: "A loop of rising warm air and sinking cool air. The Sun drives these cells.", cat: 'water', tab: 'dive', sel: '#diveMotionTitle' },
    { term: 'Ekman transport', def: "Surface water moves about 45° right of the wind in the Northern Hemisphere, and left in the Southern.", cat: 'water', tab: 'dive', sel: '#diveMotionTitle' },
    { term: 'Gyre', def: "A large loop of ocean currents.", cat: 'water', tab: 'dive', sel: '#diveMotionTitle' },
    { term: 'Upwelling', def: "Offshore wind pushes surface water away, and cold, nutrient-rich deep water rises.", cat: 'water', tab: 'dive', sel: '#diveMotionTitle' },
    { term: 'Thermocline', def: "The layer where warm surface water changes quickly to cold deep water.", cat: 'water', tab: 'dive', sel: '#diveMotionTitle' },

    /* ---------- Climate & chemistry ---------- */
    { term: 'Ocean acidification', def: "The ocean takes in CO₂ from the air and its pH drops.", cat: 'climate', tab: 'reef', sel: '#acidTitle' },
    { term: 'Carbon dioxide (CO₂)', def: "A greenhouse gas absorbed by the ocean. It was about 280 ppm in 1900 and is about 420 ppm today.", cat: 'climate', tab: 'reef', sel: '#acidTitle' },
    { term: 'Carbonic acid (H₂CO₃)', def: "A weak acid formed when CO₂ dissolves in water: CO₂ + H₂O → H₂CO₃.", cat: 'climate', tab: 'reef', sel: '#acidTitle' },
    { term: 'pH', def: "A scale of acidity. The surface ocean is about 8.10 today, and it is falling.", cat: 'climate', tab: 'reef', sel: '#acidTitle' },
    { term: 'Carbonate ion (CO₃²⁻)', def: "The building block that corals and shelled animals use to make shells and skeletons.", cat: 'climate', tab: 'reef', sel: '#acidTitle' },
    { term: 'Calcification', def: "Building shells and skeletons from calcium and carbonate. Extra H⁺ slows it down.", cat: 'climate', tab: 'reef', sel: '#acidTitle' },
    { term: 'Coral bleaching', def: "Heat stress makes coral expel its zooxanthellae, so the white skeleton shows through.", cat: 'climate', tab: 'reef', sel: '#coralTitle' },
    { term: 'Zooxanthellae', def: "Algae that live inside coral tissue. They give coral colour and make food.", cat: 'climate', tab: 'reef', sel: '#coralTitle' },
    { term: 'SSTA', def: "Sea surface temperature anomaly: how far the water is above normal.", cat: 'climate', tab: 'reef', sel: '#coralTitle' },
    { term: 'Degree heating weeks (DHW)', def: "A measure of heat stress on coral over time.", cat: 'climate', tab: 'reef', sel: '#coralTitle' },
    { term: 'Bleaching threshold', def: "The temperature that triggers bleaching. In this lab: normal + 1.0 °C = 28.0 °C.", cat: 'climate', tab: 'reef', sel: '#coralTitle' },
    { term: 'Ozone layer', def: "A high layer of the atmosphere that blocks harmful UV rays.", cat: 'climate', tab: 'reef', sel: '#atmoTitle' },
    { term: 'CFCs', def: "Chlorofluorocarbons: chemicals that break ozone and make holes in the ozone layer.", cat: 'climate', tab: 'reef', sel: '#atmoTitle' },
    { term: 'Greenhouse gas', def: "A gas that traps outgoing infrared heat: CO₂, CH₄, N₂O and H₂O vapor.", cat: 'climate', tab: 'reef', sel: '#atmoTitle' },
    { term: 'Infrared', def: "Heat radiation that greenhouse gases trap in the atmosphere.", cat: 'climate', tab: 'reef', sel: '#atmoTitle' },
    { term: 'Global warming', def: "The rise in Earth's average temperature from extra greenhouse gases.", cat: 'climate', tab: 'reef', sel: '#atmoTitle' },
    { term: 'Nitrogen', def: "About 78% of the air.", cat: 'climate', tab: 'reef', sel: '#atmoTitle' },
    { term: 'Oxygen', def: "About 21% of the air.", cat: 'climate', tab: 'reef', sel: '#atmoTitle' },

    /* ---------- Life in the ocean ---------- */
    { term: 'Holdfast', def: "The part that anchors kelp to rock. It is not a root.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Stipe', def: "The stem-like support of kelp.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Blade', def: "The leaf-like part of kelp that catches sunlight.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Air bladder', def: "A gas-filled bubble that keeps kelp blades near the sunlit surface.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Thallus', def: "The whole body of an alga.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Algae', def: "Plant-like organisms with no true roots, stems, leaves, flowers or seeds. Kelp is a giant brown alga.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Seagrass', def: "A marine flowering plant, such as eelgrass or turtle grass.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Mangrove', def: "A salt-tolerant tree with prop roots that grows along tropical shores.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Salt marsh', def: "A coastal wetland with cordgrass, flooded by tides.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Kelp forest', def: "An underwater forest of giant kelp that shelters many animals.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Sea otter', def: "A keystone predator that eats sea urchins and wraps itself in kelp.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Sea urchin', def: "A grazer that eats kelp. Its numbers boom when sea otters are gone.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Trophic cascade', def: "When a top predator is lost, the whole food web changes. No otters → urchins boom → urchin barren.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Keystone predator', def: "A predator that holds the food web together, like the sea otter.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Urchin barren', def: "A bare seafloor left when too many urchins eat all the kelp.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Phytoplankton', def: "Plant-like plankton that make food by photosynthesis: diatoms, dinoflagellates and cyanobacteria.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Zooplankton', def: "Animal plankton: copepods, krill, jellyfish and many larvae.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Holoplankton', def: "Plankton that spend their whole life drifting, such as copepods, krill and diatoms.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Meroplankton', def: "Plankton that drift for only part of their life, such as crab, barnacle, fish and sea urchin larvae.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Diatom', def: "A single-celled alga with a glassy silica shell.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Dinoflagellate', def: "A plant-like protist that photosynthesizes. Some kinds cause red tides.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Cyanobacteria', def: "Photosynthetic bacteria, among the oldest oxygen-makers on Earth.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Copepod', def: "A tiny crustacean with a teardrop body and long antennae. Key food for fish and whales.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Krill', def: "Small shrimp-like crustaceans that filter phytoplankton and are eaten by whales.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Harmful algal bloom (HAB)', def: "Fast growth of algae that harms animals or people with toxins or oxygen loss.", cat: 'life', tab: 'sorter', sel: '#sorterStage', alias: 'HAB' },
    { term: 'Red tide', def: "A bloom of Karenia brevis that turns the water red and makes brevetoxin.", cat: 'life', tab: 'sorter', sel: '#sorterStage', alias: 'Karenia brevis' },
    { term: 'Brevetoxin', def: "The toxin made by Karenia brevis during a red tide.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Saxitoxin', def: "A toxin that causes paralytic shellfish poisoning.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Domoic acid', def: "A toxin that causes amnesic shellfish poisoning.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Amoeba', def: "A protozoan that moves and feeds with pseudopods.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Paramecium', def: "A ciliate protozoan covered in tiny hairlike cilia.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Bacteria', def: "Single-celled organisms with no nucleus (prokaryotes).", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Virus', def: "A non-living particle that needs a host cell to copy itself.", cat: 'life', tab: 'sorter', sel: '#sorterStage' },
    { term: 'Water flea (Daphnia)', def: "A tiny crustacean that moves with jerky jumps.", cat: 'life', tab: 'sorter', sel: '#sorterStage', alias: 'Daphnia' },
    { term: 'Pseudopod', def: "A false foot that an amoeba pushes out to move and feed.", cat: 'life', tab: 'sorter', sel: '#sorterStage' }
  ];

  TERMS.sort(function (a, b) {
    const an = a.term.replace(/^[^a-z0-9]+/i, '').toLowerCase();
    const bn = b.term.replace(/^[^a-z0-9]+/i, '').toLowerCase();
    return an < bn ? -1 : an > bn ? 1 : 0;
  });

  const state = { query: '', cat: 'all' };

  /* ------------------------------------------------------------------ */
  /* Helpers                                                            */
  /* ------------------------------------------------------------------ */

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function highlight(text, query) {
    const raw = String(text);
    const tokens = String(query || '').split(/\s+/).filter(Boolean).sort(function (a, b) { return b.length - a.length; });
    if (!tokens.length) return esc(raw);
    const safe = tokens.map(function (tok) { return tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|');
    let re;
    try { re = new RegExp(safe, 'ig'); } catch (err) { return esc(raw); }
    let out = '';
    let last = 0;
    let m;
    while ((m = re.exec(raw)) !== null) {
      if (m.index === re.lastIndex) re.lastIndex += 1;
      out += esc(raw.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
      last = m.index + m[0].length;
    }
    out += esc(raw.slice(last));
    return out;
  }

  function searchText(t) {
    return (t.term + ' ' + t.def + ' ' + (t.alias || '') + ' ' + (CAT_NAME[t.cat] || '')).toLowerCase();
  }

  function filtered() {
    const tokens = state.query.toLowerCase().split(/\s+/).filter(Boolean);
    return TERMS.filter(function (t) {
      if (state.cat !== 'all' && t.cat !== state.cat) return false;
      if (!tokens.length) return true;
      const hay = searchText(t);
      return tokens.every(function (tok) { return hay.indexOf(tok) !== -1; });
    });
  }

  function goReview(tab, sel) {
    if (!tab) return;
    Lab.setTab(tab);
    window.setTimeout(function () {
      const panel = document.querySelector('.tab-panel[data-tab-panel="' + tab + '"]');
      let el = null;
      if (panel && sel) {
        try { el = panel.querySelector(sel); } catch (err) { el = null; }
      }
      if (!el && panel) el = panel;
      if (!el) return;
      const target = (el.closest && el.closest('article, section, .panel')) || el;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      target.classList.remove('gl-flash');
      void target.offsetWidth;
      target.classList.add('gl-flash');
      window.setTimeout(function () { target.classList.remove('gl-flash'); }, 1900);
    }, 60);
  }

  /* ------------------------------------------------------------------ */
  /* Styles                                                             */
  /* ------------------------------------------------------------------ */

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
#glossaryRoot .gl-panel { padding: 18px; margin-top: 14px; }
#glossaryRoot .gl-sheet-link { color: var(--coral-deep); font-size: 12px; font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }
#glossaryRoot .gl-search-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
#glossaryRoot .gl-search { flex: 1 1 260px; min-height: 44px; padding: 9px 13px; font-size: 15px; font-weight: 500; color: var(--ink); background: var(--card); border: 2px solid var(--ink); border-radius: 12px; box-shadow: var(--pop-sm); }
#glossaryRoot .gl-search::placeholder { color: var(--muted); font-weight: 400; }
#glossaryRoot .gl-search::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }
#glossaryRoot .gl-clear { min-height: 44px; padding: 8px 14px; font-size: 12.5px; font-weight: 700; color: var(--ink); background: var(--paper-2); border: 2px solid var(--ink); border-radius: 12px; cursor: pointer; }
#glossaryRoot .gl-clear:hover { background: var(--sun-soft); }
#glossaryRoot .gl-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
#glossaryRoot .gl-chip { display: inline-flex; align-items: center; gap: 5px; min-height: 32px; padding: 4px 10px; font-size: 11.5px; font-weight: 600; color: var(--ink); background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 99px; cursor: pointer; transition: background .12s ease, transform .12s ease, box-shadow .12s ease; }
#glossaryRoot .gl-chip:hover { transform: translate(-1px, -1px); box-shadow: 2px 2px 0 var(--ink); }
#glossaryRoot .gl-chip.is-active { color: #FFF8EA; background: var(--ink); box-shadow: 2px 2px 0 var(--coral); }
#glossaryRoot .gl-chip b { font-family: var(--font-mono); font-size: 9.5px; font-weight: 500; opacity: .75; }
#glossaryRoot .gl-count { margin: 12px 0 0; color: var(--muted); font-family: var(--font-mono); font-size: 10.5px; letter-spacing: 0.04em; text-transform: uppercase; }
#glossaryRoot .gl-count b { color: var(--ink); }
#glossaryRoot .gl-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }
#glossaryRoot .gl-item { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 10px 12px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 12px; }
#glossaryRoot .gl-item-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; width: 100%; }
#glossaryRoot .gl-term { margin: 0; font-size: 14px; font-weight: 700; line-height: 1.25; }
#glossaryRoot .gl-item.is-root .gl-term { font-family: var(--font-mono); font-size: 13px; font-weight: 500; }
#glossaryRoot .gl-cat { margin-left: auto; color: var(--muted); font-family: var(--font-mono); font-size: 8.5px; letter-spacing: 0.04em; text-transform: uppercase; white-space: nowrap; }
#glossaryRoot .gl-def { margin: 0; color: var(--ink-2); font-size: 12.5px; line-height: 1.42; }
#glossaryRoot .gl-def mark, #glossaryRoot .gl-term mark { padding: 0 2px; color: var(--ink); background: var(--sun); border-radius: 3px; }
#glossaryRoot .gl-go { margin-top: 2px; padding: 0; color: var(--coral-deep); font-size: 11.5px; font-weight: 600; text-decoration: underline; text-underline-offset: 2px; background: none; border: 0; cursor: pointer; }
#glossaryRoot .gl-go:hover { color: var(--ink); }
#glossaryRoot .gl-empty { margin-top: 12px; padding: 18px; text-align: center; background: var(--paper-2); border: 1.5px dashed var(--line); border-radius: 12px; }
#glossaryRoot .gl-empty b { display: block; font-family: var(--font-display); font-weight: 400; font-size: 18px; }
#glossaryRoot .gl-empty p { margin: 5px 0 0; color: var(--ink-2); font-size: 12.5px; }
#glossaryRoot .gl-empty .btn { margin-top: 10px; }
.gl-flash { animation: glFlash 1.8s ease; }
@keyframes glFlash { 0%, 100% { box-shadow: none; } 15%, 55% { box-shadow: 0 0 0 4px var(--sun), 4px 4px 0 var(--ink); } }
@media (max-width: 900px) { #glossaryRoot .gl-list { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 560px) { #glossaryRoot .gl-panel { padding: 14px; } #glossaryRoot .gl-cat { margin-left: 0; } }
`;
    document.head.appendChild(style);
  }

  /* ------------------------------------------------------------------ */
  /* Markup + render                                                    */
  /* ------------------------------------------------------------------ */

  function buildMarkup() {
    root.innerHTML = '' +
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> Glossary · every term · v0.1</p>' +
          '<h1>Every term.<br><span class="highlight">One search away.</span></h1>' +
          '<p class="hero-sub">Search every key term from all nine tabs: microscope parts, roots, explorers, plate boundaries, waves, tides, currents, climate and ocean life. Each entry links back to the tab that teaches it.</p>' +
        '</div>' +
        '<ol class="howto" aria-label="How to use the Glossary">' +
          '<li><span class="howto-num">01</span><span><b>Type a word</b><small>Search terms and definitions.</small></span></li>' +
          '<li><span class="howto-num">02</span><span><b>Filter a topic</b><small>Pick a category chip.</small></span></li>' +
          '<li><span class="howto-num">03</span><span><b>Jump to the tab</b><small>Press Review to see the lesson.</small></span></li>' +
        '</ol>' +
      '</section>' +
      '<section class="panel gl-panel" aria-labelledby="glTitle">' +
        '<div class="panel-head panel-head--tight">' +
          '<div><p class="panel-kicker">A–Z TERMS</p><h2 id="glTitle">Glossary</h2></div>' +
          '<a class="gl-sheet-link" href="study-sheet.html" target="_blank" rel="noopener">Print study sheet →</a>' +
        '</div>' +
        '<div class="gl-search-row" role="search">' +
          '<label class="sr-only" for="glSearch">Search the glossary</label>' +
          '<input id="glSearch" class="gl-search" type="search" placeholder="Search terms, roots, definitions…" autocomplete="off" spellcheck="false">' +
          '<button type="button" class="gl-clear" id="glClear" hidden>Clear</button>' +
        '</div>' +
        '<div class="gl-chips" id="glChips" role="group" aria-label="Filter by category"></div>' +
        '<p class="gl-count" id="glCount" aria-live="polite"></p>' +
        '<div class="gl-list" id="glList"></div>' +
        '<div class="gl-empty" id="glEmpty" hidden>' +
          '<b>No terms found</b>' +
          '<p id="glEmptyText">Try a shorter word or pick All terms.</p>' +
          '<button type="button" class="btn" id="glEmptyClear">Clear search</button>' +
        '</div>' +
      '</section>';
  }

  function renderChips() {
    const wrap = document.getElementById('glChips');
    if (!wrap) return;
    wrap.innerHTML = CATS.map(function (c) {
      const count = c.id === 'all' ? TERMS.length : TERMS.filter(function (t) { return t.cat === c.id; }).length;
      return '<button type="button" class="gl-chip' + (state.cat === c.id ? ' is-active' : '') + '" data-cat="' + c.id + '" aria-pressed="' + (state.cat === c.id ? 'true' : 'false') + '">' + esc(c.name) + ' <b>' + count + '</b></button>';
    }).join('');
  }

  function renderList() {
    const listEl = document.getElementById('glList');
    const countEl = document.getElementById('glCount');
    const emptyEl = document.getElementById('glEmpty');
    const emptyText = document.getElementById('glEmptyText');
    const clearBtn = document.getElementById('glClear');
    if (!listEl || !countEl || !emptyEl) return;

    const q = state.query.trim();
    const rows = filtered();
    if (clearBtn) clearBtn.hidden = !q;

    const scope = state.cat === 'all' ? 'all terms' : CAT_NAME[state.cat];
    countEl.innerHTML = q
      ? 'Showing <b>' + rows.length + '</b> of ' + TERMS.length + ' terms for “' + esc(q) + '”'
      : 'Showing <b>' + rows.length + '</b> ' + (state.cat === 'all' ? 'terms' : 'terms in ' + esc(scope));

    if (!rows.length) {
      listEl.innerHTML = '';
      listEl.hidden = true;
      emptyEl.hidden = false;
      if (emptyText) {
        emptyText.textContent = 'No term matches “' + q + '”' + (state.cat === 'all' ? '' : ' in ' + CAT_NAME[state.cat]) + '. Try a shorter word or pick All terms.';
      }
      return;
    }

    emptyEl.hidden = true;
    listEl.hidden = false;
    listEl.innerHTML = rows.map(function (t) {
      const tabName = Lab.TAB_NAMES[t.tab] || t.tab;
      return '<article class="gl-item' + (t.cat === 'roots' ? ' is-root' : '') + '">' +
        '<div class="gl-item-head">' +
          '<h3 class="gl-term">' + highlight(t.term, q) + '</h3>' +
          '<span class="gl-cat">' + esc(CAT_NAME[t.cat] || t.cat) + '</span>' +
        '</div>' +
        '<p class="gl-def">' + highlight(t.def, q) + '</p>' +
        '<button type="button" class="gl-go" data-tab="' + t.tab + '" data-sel="' + esc(t.sel) + '">Review in ' + esc(tabName) + ' →</button>' +
      '</article>';
    }).join('');
  }

  function clearSearch() {
    state.query = '';
    const input = document.getElementById('glSearch');
    if (input) {
      input.value = '';
      input.focus();
    }
    renderList();
  }

  function init() {
    injectStyles();
    buildMarkup();
    renderChips();
    renderList();

    const input = document.getElementById('glSearch');
    if (input) {
      input.addEventListener('input', function () {
        state.query = input.value || '';
        renderList();
      });
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && input.value) {
          ev.preventDefault();
          clearSearch();
        }
      });
    }

    const clearBtn = document.getElementById('glClear');
    if (clearBtn) clearBtn.addEventListener('click', clearSearch);
    const emptyClear = document.getElementById('glEmptyClear');
    if (emptyClear) emptyClear.addEventListener('click', clearSearch);

    const chips = document.getElementById('glChips');
    if (chips) {
      chips.addEventListener('click', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('.gl-chip') : null;
        if (!btn) return;
        state.cat = btn.getAttribute('data-cat') || 'all';
        renderChips();
        renderList();
      });
    }

    const listEl = document.getElementById('glList');
    if (listEl) {
      listEl.addEventListener('click', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('.gl-go') : null;
        if (!btn) return;
        goReview(btn.getAttribute('data-tab'), btn.getAttribute('data-sel'));
      });
    }
  }

  init();
})();
