/* Swimmy Science — Final Check: a short mixed quiz from every tab */
(function () {
  'use strict';

  const Lab = window.SwimmyScience;
  const root = document.getElementById('finalCheckRoot');
  if (!Lab || !root) return;

  const STORE_KEY = Lab.KEYS.finalCheck;
  const MISSED_KEY = Lab.KEYS.finalCheckMissed;
  const MISTAKES_KEY = Lab.KEYS.mistakes;
  const LETTERS = ['A', 'B', 'C', 'D'];

  const AREAS = [
    { tab: 'reef', name: 'Reef Lab', review: '#learn' },
    { tab: 'wave', name: 'Wave Lab', review: '#waveRoot .learn' },
    { tab: 'tide', name: 'Tide Lab', review: '#tideRoot .learn' },
    { tab: 'dive', name: 'Dive Lab', review: '#diveRoot .learn' },
    { tab: 'microscope', name: 'Microscope', review: '#msLearnTitle' },
    { tab: 'pangea', name: 'Pangea Puzzle', review: '#pangeaRoot .pg-learn-grid' },
    { tab: 'voyage', name: 'Voyage Map', review: '#voyageRoot .vy-learn-grid' },
    { tab: 'roots', name: 'Root Words', review: '#rootsRoot .rt-learn-card' },
    { tab: 'sorter', name: 'Sorter', review: '#sorterStage' }
  ];
  const AREA_BY_TAB = {};
  AREAS.forEach(function (a) { AREA_BY_TAB[a.tab] = a; });
  const DRAW_SIZE = 20;
  const MIN_PER_TAB = 2;
  const PRACTICE_SIZE = 10;

  const QUESTIONS = [
    /* Reef Lab */
    {
      tab: 'reef', line: 'reef-acid', topic: 'Ocean acidification',
      prompt: 'Carbon dioxide dissolves in seawater and forms carbonic acid. What does this do to the pH of seawater?',
      options: ['It lowers the pH, so the water is more acidic', 'It raises the pH, so the water is more basic', 'It does not change the pH at all', 'It removes the salt from the water'],
      answer: 0,
      why: 'CO₂ + H₂O → H₂CO₃. Carbonic acid releases H⁺ ions, so pH drops. The surface ocean is about pH 8.10 today.',
      review: '#acidTitle'
    },
    {
      tab: 'reef', line: 'reef-acid', topic: 'Ocean acidification',
      prompt: 'What happens to carbonate ions when seawater becomes more acidic?',
      options: ['Extra H⁺ grabs carbonate ions and turns them into bicarbonate, so less carbonate is free for shells', 'Extra H⁺ adds carbonate ions, so shells grow faster', 'Carbonate ions turn into salt', 'Carbonate ions turn into oxygen'],
      answer: 0,
      why: 'Extra H⁺ grabs carbonate ions (CO₃²⁻) and turns them into bicarbonate. Less free carbonate means coral, pteropods and clams build shells more slowly.',
      review: '#acidTitle'
    },
    {
      tab: 'reef', line: 'reef-acid', topic: 'Ocean acidification',
      prompt: 'About how much of the carbon dioxide that people have released has the ocean absorbed?',
      options: ['About a quarter', 'About half', 'About one tenth', 'None of it'],
      answer: 0,
      why: 'The ocean has absorbed about a quarter of the CO₂ people have released. That makes the ocean a natural sink, but it also lowers its pH.',
      review: '#acidTitle'
    },
    {
      tab: 'reef', line: 'reef-coral', topic: 'Coral bleaching',
      prompt: 'Corals turn white when they bleach. What do they lose?',
      options: ['Their zooxanthellae, the algae that live in coral tissue', 'Their stony skeleton', 'Their tentacles and mouth', 'The salt in their cells'],
      answer: 0,
      why: 'Zooxanthellae are algae that live inside coral tissue. They give coral its colour and make food. Heat stress makes coral expel them, so the white skeleton shows through.',
      review: '#coralTitle'
    },
    {
      tab: 'reef', line: 'reef-coral', topic: 'Coral bleaching',
      prompt: 'What does SSTA mean?',
      options: ['Sea surface temperature anomaly: how far the water is above its normal summer temperature', 'Sea salt total amount', 'Strong storm track area', 'Sunlight and shade total absorption'],
      answer: 0,
      why: 'SSTA is the sea surface temperature anomaly. It shows how far the water is above its normal summer temperature. The bleaching threshold here is normal + 1.0 °C.',
      review: '#coralTitle'
    },
    {
      tab: 'reef', line: 'reef-coral', topic: 'Coral bleaching',
      prompt: 'A coral turns white when it bleaches. Is it dead?',
      options: ['No, it is still alive and can take algae back if the water cools in time', 'Yes, it dies at once', 'Yes, it turns into bare rock', 'No, it has changed into a different species'],
      answer: 0,
      why: 'Bleached coral is still alive. If the water cools in time, it can take algae back. Too long without algae, and it dies.',
      review: '#coralTitle'
    },
    {
      tab: 'reef', line: 'reef-warming', topic: 'Global warming',
      prompt: 'Which gas traps infrared heat in the atmosphere and warms the planet?',
      options: ['Carbon dioxide', 'Ozone', 'Oxygen', 'Nitrogen'],
      answer: 0,
      why: 'Greenhouse gases such as carbon dioxide, methane and water vapor trap infrared heat. Ozone high in the atmosphere blocks UV rays instead.',
      review: '#atmoTitle'
    },
    {
      tab: 'reef', line: 'reef-warming', topic: 'Global warming',
      prompt: 'What does the ozone layer do?',
      options: ['It blocks harmful ultraviolet (UV) rays from the Sun', 'It traps infrared heat from Earth', 'It makes oxygen for the ocean', 'It stops carbon dioxide from dissolving in seawater'],
      answer: 0,
      why: 'Ozone high in the atmosphere blocks harmful UV rays. Chemicals such as CFCs break ozone and make holes, so more UV reaches the sea and land.',
      review: '#atmoTitle'
    },
    {
      tab: 'reef', line: 'reef-warming', topic: 'Global warming',
      prompt: 'About how much carbon dioxide was in the air in 1900, and about how much is there today?',
      options: ['About 280 ppm in 1900 and about 420 ppm today', 'About 420 ppm in 1900 and about 280 ppm today', 'About 100 ppm in 1900 and about 200 ppm today', 'About 280 ppm in 1900 and about 280 ppm today'],
      answer: 0,
      why: 'In 1900, CO₂ was about 280 ppm. Today it is about 420 ppm. More greenhouse gas traps more heat, so the sea warms.',
      review: '#atmoTitle'
    },

    /* Wave Lab */
    {
      tab: 'wave', line: 'wave-basics', topic: 'Wave parts and types',
      prompt: 'On a wave, what is the distance from one crest to the next crest called?',
      options: ['Wavelength', 'Amplitude', 'Period', 'Frequency'],
      answer: 0,
      why: 'Wavelength is the distance between two crests or two troughs. Amplitude is the height from still water to a crest. Period is the time for one wave to pass.',
      review: '#wavePartsTitle'
    },
    {
      tab: 'wave', line: 'wave-basics', topic: 'Wave parts and types',
      prompt: 'Which type of wave is a tsunami?',
      options: ['A very long wave pushed by a big undersea earthquake or landslide', 'A wind-driven breaker on a gentle shore', 'A wave that travels under the surface between two water layers', 'A tide pulled by the Moon and Sun'],
      answer: 0,
      why: 'A tsunami is a very long wave made by a big undersea earthquake or landslide. It is tiny and fast in deep water, then rises steeply at the coast.',
      review: '#waveRoot .wave-types-table'
    },
    {
      tab: 'wave', line: 'wave-basics', topic: 'Wave parts and types',
      prompt: 'A crest meets a crest and a trough meets a trough. What happens?',
      options: ['Constructive interference makes a taller wave', 'Destructive interference makes a small ripple', 'The waves stop moving', 'The waves turn into a tide'],
      answer: 0,
      why: 'Constructive interference adds the waves into a taller wave. When a crest meets a trough, destructive interference cancels them into a small ripple.',
      review: '#waveInterferenceTitle'
    },
    {
      tab: 'wave', line: 'wave-basics', topic: 'Wave parts and types',
      prompt: 'On a wave, what is the height from the still-water line to a crest called?',
      options: ['Amplitude', 'Wavelength', 'Period', 'Trough'],
      answer: 0,
      why: 'Amplitude is the height from still water to a crest, half the wave height. Wavelength is the distance from crest to crest.',
      review: '#wavePartsTitle'
    },
    {
      tab: 'wave', line: 'wave-basics', topic: 'Wave parts and types',
      prompt: 'Which type of wave travels below the surface along the boundary between two water layers of different density?',
      options: ['An internal wave', 'A tsunami', 'A swell', 'A spilling breaker'],
      answer: 0,
      why: 'Internal waves travel under the surface along the boundary between water layers of different density. You hardly see them at the surface.',
      review: '#waveRoot .wave-types-table'
    },
    {
      tab: 'wave', line: 'wave-basics', topic: 'Wave parts and types',
      prompt: 'Which breaker forms on a gentle shore, with foam spilling down the front of the crest?',
      options: ['A spilling breaker', 'A plunging breaker', 'A surging breaker', 'A tsunami'],
      answer: 0,
      why: 'A spilling breaker forms on a gentle shore (about 6° or less). Foam spills down the front and the wave gives up energy little by little.',
      review: '#waveRoot .wave-types-table'
    },
    {
      tab: 'wave', line: 'wave-basics', topic: 'Wave parts and types',
      prompt: 'Which breaker forms on a steeper shore and curls over into a tube?',
      options: ['A plunging breaker', 'A spilling breaker', 'A surging breaker', 'An internal wave'],
      answer: 0,
      why: 'A plunging breaker forms on a steeper shore (about 6° to 14°). The crest curls over into a tube.',
      review: '#waveRoot .wave-types-table'
    },
    {
      tab: 'wave', line: 'wave-basics', topic: 'Wave parts and types',
      prompt: 'What happens when a wave reaches a very steep shore above 14°?',
      options: ['It surges up the beach with no curling lip', 'It spills foam down the front', 'It curls over into a tube', 'It turns into a tsunami'],
      answer: 0,
      why: 'On a very steep shore, the wave becomes a surging breaker. The water surges up the beach with no curling lip.',
      review: '#waveRoot .wave-types-table'
    },
    {
      tab: 'wave', line: 'wave-energy', topic: 'Wave energy',
      prompt: 'A wave has a frequency of 0.1 Hz and a wavelength of 150 m. What is its speed?',
      options: ['15 m/s', '1.5 m/s', '1500 m/s', '0.15 m/s'],
      answer: 0,
      why: 'Speed = frequency × wavelength = 0.1 Hz × 150 m = 15 m/s.',
      review: '#waveRoot .formula-card'
    },
    {
      tab: 'wave', line: 'wave-energy', topic: 'Wave energy',
      prompt: 'Two waves have the same wavelength, but wave A has twice the amplitude of wave B. How does the energy of wave A compare with wave B?',
      options: ['About four times as much energy', 'About twice as much energy', 'About half as much energy', 'The same energy'],
      answer: 0,
      why: 'Wave energy grows with amplitude squared. Twice the amplitude gives 2² = 4 times the energy.',
      review: '#waveEnergyTitle'
    },
    {
      tab: 'wave', line: 'wave-energy', topic: 'Wave energy',
      prompt: 'A wave has a frequency of 0.1 Hz. What is its period?',
      options: ['10 seconds', '0.1 seconds', '1 second', '100 seconds'],
      answer: 0,
      why: 'Period = 1 ÷ frequency = 1 ÷ 0.1 Hz = 10 seconds. One wave passes every 10 seconds.',
      review: '#waveRoot .formula-card'
    },

    /* Tide Lab */
    {
      tab: 'tide', line: 'tide', topic: 'Spring and neap tides',
      prompt: 'When do spring tides happen?',
      options: ['At new moon and full moon, when the Sun and Moon pull in line', 'At first quarter and third quarter, when the pulls are at right angles', 'Only during the spring season', 'When the Moon is farthest from Earth'],
      answer: 0,
      why: 'At new and full moon, the Sun and Moon pull along the same line. The bulges add up, so the tide range is largest. At the quarters the pulls partly cancel for neap tides.',
      review: '#tideRoot .formula-card'
    },
    {
      tab: 'tide', line: 'tide', topic: 'Spring and neap tides',
      prompt: 'Which tide has the biggest tidal range?',
      options: ['Spring tide', 'Neap tide', 'Ebb tide', 'Mixed tide'],
      answer: 0,
      why: 'Spring tides have the biggest range because the Sun and Moon pull in line. Neap tides have the smallest range, when the two pulls are at right angles.',
      review: '#tideRoot .learn'
    },
    {
      tab: 'tide', line: 'tide', topic: 'Tidal patterns',
      prompt: 'A coast has two high tides and two low tides each day, but the two highs are not equal. Which tidal pattern is this?',
      options: ['Mixed semidiurnal', 'Semidiurnal', 'Diurnal', 'Neap'],
      answer: 0,
      why: 'Semidiurnal has two nearly equal highs and lows each day. Mixed semidiurnal has two unequal highs and lows. Diurnal has one high and one low each day.',
      review: '#tideRoot .learn'
    },
    {
      tab: 'tide', line: 'tide', topic: 'Ebb and flood',
      prompt: 'What is the difference between flood tide and ebb tide?',
      options: ['Flood tide comes in and rises; ebb tide goes out and falls', 'Flood tide goes out and falls; ebb tide comes in and rises', 'Flood tide happens only at full moon; ebb tide only at new moon', 'Flood tide is a spring tide; ebb tide is a neap tide'],
      answer: 0,
      why: 'Flood tide is the water coming in (rising). Ebb tide is the water going out (falling).',
      review: '#tideRoot .learn'
    },
    {
      tab: 'tide', line: 'tide', topic: 'Tides and ocean life',
      prompt: 'When do grunions ride onto sandy beaches to spawn?',
      options: ['On spring high tides at night, just after new and full moons', 'On neap high tides at noon', 'On ebb tides in the middle of the day', 'On the lowest low tide of the month'],
      answer: 0,
      why: 'Grunions ride spring high tides onto sandy beaches at night, just after new and full moons. The next spring tide washes the eggs and hatchlings back out to sea.',
      review: '#tideRoot .learn'
    },
    {
      tab: 'tide', line: 'tide', topic: 'Tides and ocean life',
      prompt: 'Why does high tide arrive about 50 minutes later each day?',
      options: ['A lunar day is 24 hours 50 minutes, about 50 minutes longer than a solar day', 'The Moon moves farther from Earth each day', 'Earth spins faster at high tide', 'The Sun pulls the water back each day'],
      answer: 0,
      why: 'A lunar day is 24 hours 50 minutes. As Earth turns through the two bulges, a coast reaches high tide about 50 minutes later each day.',
      review: '#tideRoot .learn'
    },
    {
      tab: 'tide', line: 'tide', topic: 'Tides and ocean life',
      prompt: 'Barnacles, anemones and starfish live in tide zones on a rocky shore. What must they do at low tide?',
      options: ['Hold in water or tighten up so they do not dry out', 'Swim out to deeper water until the tide returns', 'Bury themselves in the sand', 'Grow faster in the open air'],
      answer: 0,
      why: 'At low tide, rocky shore animals are exposed to air. They hold in water or tighten up to keep from drying out. At high tide they feed underwater.',
      review: '#tideRoot .learn'
    },
    {
      tab: 'tide', line: 'tide', topic: 'Tides and ocean life',
      prompt: 'Why does a spring tide expose more rocky shore than a neap tide?',
      options: ['Spring tides have a bigger range, so low tide falls lower', 'Spring tides happen only at night', 'Spring tides pull the rocks upward', 'Neap tides have no low tide'],
      answer: 0,
      why: 'Spring tides have the biggest tidal range. A lower low tide exposes more of the rocky shore, where barnacles, anemones and starfish live.',
      review: '#tideRoot .learn'
    },

    /* Dive Lab */
    {
      tab: 'dive', line: 'dive-measure', topic: 'Marine measurements',
      prompt: 'How many feet are in one fathom?',
      options: ['6 feet (about 1.83 m)', '3 feet (about 0.91 m)', '10 feet (about 3.05 m)', '60 feet (about 18.3 m)'],
      answer: 0,
      why: 'One fathom is 6 feet, about 1.83 metres. Sailors used it to measure water depth.',
      review: '#diveMeasureTitle'
    },
    {
      tab: 'dive', line: 'dive-measure', topic: 'Marine measurements',
      prompt: 'One knot is a speed of one nautical mile per hour. About how fast is that in kilometres per hour?',
      options: ['1.852 km/h', '1.609 km/h', '3.0 km/h', '0.54 km/h'],
      answer: 0,
      why: 'One knot is 1 nautical mile per hour, about 1.852 km/h. A statute mile is shorter, at 1.609 km.',
      review: '#diveMeasureTitle'
    },
    {
      tab: 'dive', line: 'dive-measure', topic: 'Marine measurements',
      prompt: 'How many nautical miles are in one league?',
      options: ['3 nautical miles (about 5.56 km)', '1 nautical mile (about 1.85 km)', '6 nautical miles (about 11.1 km)', '10 nautical miles (about 18.5 km)'],
      answer: 0,
      why: 'A league is 3 nautical miles, about 5.56 km.',
      review: '#diveMeasureTitle'
    },
    {
      tab: 'dive', line: 'dive-measure', topic: 'Marine measurements',
      prompt: 'What is one atmosphere (atm) in pascals?',
      options: ['101,325 Pa', '1,013 Pa', '10,132 Pa', '6,895 Pa'],
      answer: 0,
      why: 'One atmosphere is 101,325 Pa, about 14.7 psi. At sea level you feel 1 atm.',
      review: '#diveMeasureTitle'
    },
    {
      tab: 'dive', line: 'dive-measure', topic: 'Marine measurements',
      prompt: 'How many pascals is one pound per square inch (psi)?',
      options: ['About 6,895 Pa', 'About 101,325 Pa', 'About 1,852 Pa', 'About 14.7 Pa'],
      answer: 0,
      why: 'One psi is 6,894.76 Pa, about 6,895 Pa. One atmosphere is about 14.7 psi.',
      review: '#diveMeasureTitle'
    },
    {
      tab: 'dive', line: 'dive-density', topic: 'Density',
      prompt: 'A probe has a mass of 10.45 kg and a volume of 0.010 m³. What is its density?',
      options: ['1045 kg/m³', '10.45 kg/m³', '104.5 kg/m³', '0.1045 kg/m³'],
      answer: 0,
      why: 'Density = mass ÷ volume = 10.45 kg ÷ 0.010 m³ = 1045 kg/m³.',
      review: '#diveRoot .formula-card'
    },
    {
      tab: 'dive', line: 'dive-density', topic: 'Density',
      prompt: 'Which sample of water is the densest?',
      options: ['Cold, salty water', 'Warm, fresh water', 'Warm, salty water', 'Cold, fresh water'],
      answer: 0,
      why: 'Cold water contracts and salt adds mass, so cold, salty water is the densest. Warm, fresh water is the least dense.',
      review: '#diveDensityCardTitle'
    },
    {
      tab: 'dive', line: 'dive-density', topic: 'Density',
      prompt: 'A seawater sample has a density of 1024 kg/m³ and a volume of 2 m³. What is its mass?',
      options: ['2048 kg', '512 kg', '1026 kg', '0.002 kg'],
      answer: 0,
      why: 'Mass = density × volume = 1024 kg/m³ × 2 m³ = 2048 kg.',
      review: '#diveRoot .formula-card'
    },
    {
      tab: 'dive', line: 'dive-density', topic: 'Density',
      prompt: 'About how much pressure does every 10 m of seawater add?',
      options: ['1 atm', '10 atm', '0.1 atm', '100 atm'],
      answer: 0,
      why: 'At sea level you feel 1 atm. Every 10 m of seawater adds about 1 more atm.',
      review: '#diveRoot .formula-card'
    },
    {
      tab: 'dive', line: 'dive-currents', topic: 'Ocean currents',
      prompt: 'In the Northern Hemisphere, which way does surface water move compared with the wind?',
      options: ['About 45° to the right of the wind', 'About 45° to the left of the wind', 'Straight in the same direction as the wind', 'About 90° to the left of the wind'],
      answer: 0,
      why: 'Earth turns under the moving water. In the Northern Hemisphere, the surface current moves about 45° to the right of the wind. In the Southern Hemisphere it turns left.',
      review: '#diveMotionTitle'
    },
    {
      tab: 'dive', line: 'dive-currents', topic: 'Upwelling',
      prompt: 'What is upwelling?',
      options: ['Cold, nutrient-rich deep water rises to replace surface water pushed offshore', 'Warm surface water sinks to the sea floor', 'Wind pushes surface water toward the coast', 'Salt water freezes and sinks'],
      answer: 0,
      why: 'When wind pushes surface water offshore, cold deep water rises to replace it. Upwelling brings nutrients up and feeds phytoplankton blooms near the surface.',
      review: '#diveMotionTitle'
    },
    {
      tab: 'dive', line: 'dive-currents', topic: 'Ocean vs land',
      prompt: 'Why does land heat and cool faster than the ocean?',
      options: ['Water holds heat better than land', 'Land is farther from the Sun', 'Water has more salt than land', 'Land has stronger winds'],
      answer: 0,
      why: 'Water holds heat better than land. Land heats and cools faster, so land air gets hotter and colder, while ocean temperatures stay more stable.',
      review: '#diveMotionTitle'
    },
    {
      tab: 'dive', line: 'dive-currents', topic: 'Thermoclines',
      prompt: 'What is a thermocline?',
      options: ['The layer where warm surface water changes quickly to cold deep water', 'A big loop of surface currents', 'The layer of permanent sea ice', 'The boundary between the ocean and the sea floor'],
      answer: 0,
      why: 'A thermocline is the layer where warm surface water changes quickly to cold deep water. It acts like a barrier between ocean layers.',
      review: '#diveMotionTitle'
    },
    {
      tab: 'dive', line: 'dive-currents', topic: 'Ocean currents',
      prompt: 'What causes wind and convection cells in the atmosphere?',
      options: ['The Sun heats the sea and land, so warm air rises and cool air sinks', 'The Moon pulls the air into bulges', 'Salt in the sea makes the air heavier', 'Earth\'s rotation makes air sink at the equator'],
      answer: 0,
      why: 'The Sun heats the sea and land. Warm air rises and cool air sinks, making convection cells. The moving air is wind.',
      review: '#diveMotionTitle'
    },
    {
      tab: 'dive', line: 'dive-currents', topic: 'Ocean currents',
      prompt: 'What is a gyre?',
      options: ['A big loop of ocean currents', 'A layer where warm water meets cold water', 'A strong wind that blows offshore', 'A deep ocean trench'],
      answer: 0,
      why: 'Wind and Earth\'s rotation turn surface water into big loops called gyres.',
      review: '#diveMotionTitle'
    },

    /* Microscope */
    {
      tab: 'microscope', line: 'micro-parts', topic: 'Microscope parts',
      prompt: 'Which part of a compound microscope controls how much light reaches the slide?',
      options: ['Diaphragm', 'Nosepiece', 'Stage clips', 'Ocular lens'],
      answer: 0,
      why: 'The diaphragm sits in the light path under the stage. Open it for more light and close it for less.',
      review: '#msScopeTitle'
    },
    {
      tab: 'microscope', line: 'micro-parts', topic: 'Microscope parts',
      prompt: 'Which part of a compound microscope holds the slide in place?',
      options: ['Stage clips', 'Nosepiece', 'Diaphragm', 'Ocular lens'],
      answer: 0,
      why: 'Stage clips hold the slide on the stage so it does not slide around.',
      review: '#msScopeTitle'
    },
    {
      tab: 'microscope', line: 'micro-parts', topic: 'Microscope parts',
      prompt: 'Which part holds the objective lenses and turns to click a new lens into place?',
      options: ['Nosepiece', 'Stage', 'Diaphragm', 'Ocular lens'],
      answer: 0,
      why: 'The nosepiece holds the objective lenses. Turn it to click a new objective into place.',
      review: '#msScopeTitle'
    },
    {
      tab: 'microscope', line: 'micro-image', topic: 'Flipped image',
      prompt: 'How does the letter "e" look when you view it through a compound microscope?',
      options: ['Upside down and flipped left to right', 'Upright and normal', 'Upside down but not flipped', 'Larger but not flipped'],
      answer: 0,
      why: 'The objective and ocular lenses both bend light. Together they turn the image upside down and flip it left to right.',
      review: '#msViewTitle'
    },
    {
      tab: 'microscope', line: 'micro-image', topic: 'Flipped image',
      prompt: 'You switch from the 40× objective to the 400× objective. What happens to the field of view?',
      options: ['It gets smaller', 'It gets larger', 'It stays the same', 'It turns right side up'],
      answer: 0,
      why: 'Higher magnification zooms in. You see a bigger image of a smaller area of the slide. The field diameter drops from 4.5 mm at 40× to 0.45 mm at 400×.',
      review: '#msViewTitle'
    },
    {
      tab: 'microscope', line: 'micro-image', topic: 'Flipped image',
      prompt: 'With a 10× eyepiece and a 40× objective, what is the total magnification?',
      options: ['400×', '50×', '30×', '4×'],
      answer: 0,
      why: 'Total magnification = eyepiece × objective = 10 × 40 = 400×.',
      review: '#msViewTitle'
    },
    {
      tab: 'microscope', line: 'micro-metric', topic: 'Metric units',
      prompt: 'Which metric prefix means one thousandth (÷ 1000)?',
      options: ['milli-', 'centi-', 'deci-', 'kilo-'],
      answer: 0,
      why: 'milli- means ÷ 1000, so 1000 mm = 1 m. centi- means ÷ 100, deci- means ÷ 10 and kilo- means × 1000.',
      review: '#msMetricTitle'
    },
    {
      tab: 'microscope', line: 'micro-metric', topic: 'Metric units',
      prompt: 'Which metric base unit measures liquid volume?',
      options: ['Litre (L)', 'Metre (m)', 'Gram (g)', 'Second (s)'],
      answer: 0,
      why: 'Volume is measured in litres. Metres measure length, grams measure mass and seconds measure time.',
      review: '#msMetricTitle'
    },
    {
      tab: 'microscope', line: 'micro-metric', topic: 'Metric units',
      prompt: 'Which metric prefix means one hundredth (÷ 100)?',
      options: ['centi-', 'deci-', 'milli-', 'kilo-'],
      answer: 0,
      why: 'centi- means ÷ 100, so 100 cm = 1 m. deci- means ÷ 10, milli- means ÷ 1000 and kilo- means × 1000.',
      review: '#msMetricTitle'
    },
    {
      tab: 'microscope', line: 'micro-metric', topic: 'Metric units',
      prompt: 'Which metric prefix means one thousand times the base unit (× 1000)?',
      options: ['kilo-', 'hecto-', 'deka-', 'milli-'],
      answer: 0,
      why: 'kilo- means × 1000, so 1 km = 1000 m. hecto- means × 100 and deka- means × 10.',
      review: '#msMetricTitle'
    },

    /* Pangea Puzzle */
    {
      tab: 'pangea', line: 'pangea-layers', topic: 'Earth layers',
      prompt: 'Which list gives the three chemical layers of Earth, from outside in?',
      options: ['Crust, mantle, core', 'Lithosphere, asthenosphere, mesosphere', 'Crust, lithosphere, outer core', 'Mantle, crust, inner core'],
      answer: 0,
      why: 'By chemical makeup, Earth has three layers: crust, mantle and core. The five physical layers group rock by how it behaves.',
      review: '#pgLayersTitle'
    },
    {
      tab: 'pangea', line: 'pangea-layers', topic: 'Earth layers',
      prompt: 'Which physical layer of Earth is soft rock that flows slowly and carries the rigid plates above it?',
      options: ['The asthenosphere', 'The lithosphere', 'The inner core', 'The crust'],
      answer: 0,
      why: 'The asthenosphere is soft rock that flows slowly. Heat-driven convection in it drags the rigid lithosphere above.',
      review: '#pgLayersTitle'
    },
    {
      tab: 'pangea', line: 'pangea-layers', topic: 'Earth layers',
      prompt: 'Which physical layer is rigid rock that includes the crust and the top of the mantle?',
      options: ['The lithosphere', 'The asthenosphere', 'The outer core', 'The mesosphere'],
      answer: 0,
      why: 'The lithosphere is the rigid outer layer: the crust plus the top of the mantle. It sits on the soft asthenosphere.',
      review: '#pgLayersTitle'
    },
    {
      tab: 'pangea', line: 'pangea-layers', topic: 'Earth layers',
      prompt: 'Which physical layer of Earth is liquid metal?',
      options: ['The outer core', 'The inner core', 'The mesosphere', 'The lithosphere'],
      answer: 0,
      why: 'The outer core is liquid metal. The inner core is solid metal, and the mesosphere is stiff lower mantle rock.',
      review: '#pgLayersTitle'
    },
    {
      tab: 'pangea', line: 'pangea-drift', topic: 'Pangea and continental drift',
      prompt: 'Which two continents fit together like puzzle pieces along their coastlines?',
      options: ['South America and Africa', 'Asia and Antarctica', 'Europe and Australia', 'North America and India'],
      answer: 0,
      why: 'The east coast of South America fits the west coast of Africa. This geological fit is one piece of evidence for continental drift.',
      review: '#pgPangeaTitle'
    },
    {
      tab: 'pangea', line: 'pangea-drift', topic: 'Pangea and continental drift',
      prompt: 'Fossils of the freshwater reptile Mesosaurus are found in both South America and Africa. What does this suggest?',
      options: ['The two continents were once joined', 'Mesosaurus swam across the Atlantic Ocean', 'The fossils were carried by sailors', 'The two continents are still joined today'],
      answer: 0,
      why: 'Mesosaurus lived in fresh water and could not cross the ocean. Finding its fossils on both continents is evidence that they were once together.',
      review: '#pgPangeaTitle'
    },
    {
      tab: 'pangea', line: 'pangea-drift', topic: 'Pangea and continental drift',
      prompt: 'About when did Pangea begin to split apart?',
      options: ['About 200 million years ago', 'About 20 million years ago', 'About 2 billion years ago', 'About 2,000 years ago'],
      answer: 0,
      why: 'About 200 million years ago, heat from the mantle pulled Pangea apart. Rifts opened and the sea filled the gaps to make the Atlantic Ocean.',
      review: '#pgPangeaTitle'
    },
    {
      tab: 'pangea', line: 'pangea-drift', topic: 'Pangea and continental drift',
      prompt: 'Glossopteris fossils are found across South America, Africa, India, Antarctica and Australia. What was Glossopteris?',
      options: ['A seed fern (plant)', 'A freshwater reptile', 'A land reptile', 'A kind of shark'],
      answer: 0,
      why: 'Glossopteris was a seed fern. Its heavy seeds could not travel far by wind, so the continents must have been joined.',
      review: '#pgPangeaTitle'
    },
    {
      tab: 'pangea', line: 'pangea-boundaries', topic: 'Plate boundaries',
      prompt: 'What happens at a divergent plate boundary?',
      options: ['Plates move apart and new crust forms', 'Plates move together and one sinks', 'Plates slide past each other', 'Plates stop moving'],
      answer: 0,
      why: 'At a divergent boundary, plates pull apart. Magma rises and cools to make new crust, as at the Mid-Atlantic Ridge.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-boundaries', topic: 'Plate boundaries',
      prompt: 'What forms when an oceanic plate sinks under a continental plate?',
      options: ['A trench and volcanoes', 'A rift valley and new sea floor', 'A transform fault only', 'A coral atoll'],
      answer: 0,
      why: 'This is a convergent boundary. The dense ocean plate sinks, making a deep trench, and melted rock rises to form volcanoes.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-boundaries', topic: 'Plate boundaries',
      prompt: 'What happens at a transform plate boundary?',
      options: ['Plates slide past each other and earthquakes happen', 'Plates move apart and new crust forms', 'One plate sinks under another', 'New ocean floor is created'],
      answer: 0,
      why: 'At a transform boundary, plates slide sideways past each other. Crust is not made or destroyed, but earthquakes are common.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-quakes', topic: 'Earthquakes and volcanoes',
      prompt: 'Why do earthquakes and volcanoes often sit at the edges of continents?',
      options: ['Plate boundaries are found along continental edges', 'The edges of continents are closer to the Moon', 'Only edges of continents have mountains', 'The wind is stronger at the coast'],
      answer: 0,
      why: 'Most earthquakes and volcanoes follow plate boundaries. Many plate boundaries run along the edges of continents.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-quakes', topic: 'Earthquakes and volcanoes',
      prompt: 'Why do earthquakes and volcanoes often appear in the same places?',
      options: ['Both follow plate boundaries', 'Both are caused by ocean tides', 'Both need warm surface water', 'Both happen only in deserts'],
      answer: 0,
      why: 'Earthquakes and volcanoes share locations because both follow plate edges, where plates meet, sink or pull apart.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-quakes', topic: 'Earthquakes and volcanoes',
      prompt: 'A map shows many earthquakes and volcanoes along the west coast of South America. What does this most likely show?',
      options: ['A plate boundary runs along that coast', 'The coast is closer to the Moon', 'The wind is stronger at the coast', 'The ocean there is warmer than normal'],
      answer: 0,
      why: 'Earthquakes and volcanoes follow plate edges. A line of them along a coast is a sign of a plate boundary.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-landforms', topic: 'Landforms',
      prompt: 'Which landform is a deep valley that forms where continental crust is pulled apart?',
      options: ['A rift valley', 'A trench', 'A mid-ocean ridge', 'An island arc'],
      answer: 0,
      why: 'A rift valley forms when continental crust is stretched and pulled apart at a divergent boundary.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-landforms', topic: 'Landforms',
      prompt: 'An island arc such as Japan forms mostly at which boundary?',
      options: ['A convergent boundary where oceanic crust sinks', 'A transform boundary', 'A divergent boundary inside a continent', 'A hot desert coast'],
      answer: 0,
      why: 'At some convergent boundaries, the sinking plate melts and magma rises to the sea floor, building volcanic islands.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-landforms', topic: 'Landforms',
      prompt: 'Which landform is an underwater mountain range where new crust forms?',
      options: ['A mid-ocean ridge', 'A rift valley', 'A trench', 'An island arc'],
      answer: 0,
      why: 'A mid-ocean ridge is an underwater mountain range at a divergent boundary. The Mid-Atlantic Ridge is one example.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-landforms', topic: 'Landforms',
      prompt: 'What forms where two continental plates push together?',
      options: ['Mountain ranges', 'Rift valleys', 'Mid-ocean ridges', 'New ocean crust'],
      answer: 0,
      why: 'At a convergent boundary, plates push together. The crust crumples up into mountain ranges.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-spreading', topic: 'Seafloor spreading',
      prompt: 'What is seafloor spreading?',
      options: ['New ocean crust forms at a ridge and moves away from it', 'Ocean waves spread sand across the sea floor', 'The sea floor slides under continents', 'Ocean water freezes and spreads'],
      answer: 0,
      why: 'Seafloor spreading is the slow making of new oceanic crust at a divergent boundary, such as the Mid-Atlantic Ridge.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-spreading', topic: 'Seafloor spreading',
      prompt: 'Where along the Mid-Atlantic Ridge is the newest ocean crust?',
      options: ['At the ridge, where the plates pull apart', 'Far from the ridge, next to the continents', 'Only at the bottom of trenches', 'All along the Atlantic coast'],
      answer: 0,
      why: 'Seafloor spreading makes new crust at the ridge. The crust gets older as it moves away from the ridge.',
      review: '#pgPlatesTitle'
    },
    {
      tab: 'pangea', line: 'pangea-spreading', topic: 'Seafloor spreading',
      prompt: 'Which ocean is widening as the Mid-Atlantic Ridge makes new crust?',
      options: ['The Atlantic Ocean', 'The Pacific Ocean', 'The Indian Ocean', 'The Arctic Ocean'],
      answer: 0,
      why: 'Seafloor spreading at the Mid-Atlantic Ridge pushes the Americas away from Europe and Africa, so the Atlantic Ocean widens.',
      review: '#pgPlatesTitle'
    },

    /* Voyage Map */
    {
      tab: 'voyage', line: 'voyage-coords', topic: 'Latitude and longitude',
      prompt: 'A point is at 20°N, 155°W. How do you get there from the equator and the prime meridian?',
      options: ['North of the equator and west of the prime meridian', 'South of the equator and east of the prime meridian', 'North of the equator and east of the prime meridian', 'South of the equator and west of the prime meridian'],
      answer: 0,
      why: 'N means north of the equator (0° latitude). W means west of the prime meridian (0° longitude). 20°N, 155°W is Hawaii.',
      review: '#voyageRoot .vy-map-panel'
    },
    {
      tab: 'voyage', line: 'voyage-coords', topic: 'Latitude and longitude',
      prompt: 'Which line on a map is at 0° latitude?',
      options: ['The equator', 'The prime meridian', 'The Tropic of Cancer', 'The International Date Line'],
      answer: 0,
      why: 'The equator is 0° latitude. The prime meridian is 0° longitude.',
      review: '#voyageRoot .vy-map-panel'
    },
    {
      tab: 'voyage', line: 'voyage-coords', topic: 'Latitude and longitude',
      prompt: 'Which line on a map is at 0° longitude?',
      options: ['The prime meridian', 'The equator', 'The Tropic of Cancer', 'The International Date Line'],
      answer: 0,
      why: 'The prime meridian is 0° longitude. The equator is 0° latitude.',
      review: '#voyageRoot .vy-map-panel'
    },
    {
      tab: 'voyage', line: 'voyage-coords', topic: 'Latitude and longitude',
      prompt: 'How many degrees of latitude are there from the equator to the North Pole?',
      options: ['90°', '45°', '60°', '180°'],
      answer: 0,
      why: 'Latitude is measured from 0° at the equator to 90° at the poles. The North Pole is 90°N.',
      review: '#voyageRoot .vy-map-panel'
    },
    {
      tab: 'voyage', line: 'voyage-landmarks', topic: 'Geographical landmarks',
      prompt: 'Which ocean is the largest and deepest on Earth?',
      options: ['The Pacific Ocean', 'The Atlantic Ocean', 'The Indian Ocean', 'The Arctic Ocean'],
      answer: 0,
      why: 'The Pacific is the largest and deepest ocean. It holds the Mariana Trench and Hawaii.',
      review: '#voyageRoot .vy-map-panel'
    },
    {
      tab: 'voyage', line: 'voyage-landmarks', topic: 'Geographical landmarks',
      prompt: 'What is the Mariana Trench?',
      options: ['The deepest ocean trench on Earth, in the western Pacific', 'A rift valley in Africa', 'A mid-ocean ridge in the Atlantic', 'A deep bay in the Indian Ocean'],
      answer: 0,
      why: 'The Mariana Trench is the deepest ocean trench. It lies in the western Pacific Ocean.',
      review: '#voyageRoot .vy-map-panel'
    },
    {
      tab: 'voyage', line: 'voyage-landmarks', topic: 'Geographical landmarks',
      prompt: 'Which underwater mountain range runs down the middle of the Atlantic Ocean?',
      options: ['The Mid-Atlantic Ridge', 'The Mariana Trench', 'The Great Barrier Reef', 'The Gulf of Mexico'],
      answer: 0,
      why: 'The Mid-Atlantic Ridge is an underwater mountain range where the Atlantic sea floor is spreading.',
      review: '#voyageRoot .vy-map-panel'
    },
    {
      tab: 'voyage', line: 'voyage-landmarks', topic: 'Geographical landmarks',
      prompt: 'Which ocean is the smallest and coldest, around the North Pole?',
      options: ['The Arctic Ocean', 'The Southern Ocean', 'The Indian Ocean', 'The Atlantic Ocean'],
      answer: 0,
      why: 'The Arctic Ocean is the smallest and coldest ocean. It lies around the North Pole.',
      review: '#voyageRoot .vy-map-panel'
    },
    {
      tab: 'voyage', line: 'voyage-landmarks', topic: 'Geographical landmarks',
      prompt: 'Which sea lies between Europe and Africa?',
      options: ['The Mediterranean Sea', 'The Caribbean Sea', 'The Red Sea', 'The Bay of Bengal'],
      answer: 0,
      why: 'The Mediterranean Sea lies between Europe and Africa.',
      review: '#voyageRoot .vy-map-panel'
    },
    {
      tab: 'voyage', line: 'voyage-landmarks', topic: 'Geographical landmarks',
      prompt: 'Which is the largest island in the world?',
      options: ['Greenland', 'Madagascar', 'Hawaii', 'Japan'],
      answer: 0,
      why: 'Greenland is the largest island in the world. It lies in the North Atlantic and Arctic oceans.',
      review: '#voyageRoot .vy-map-panel'
    },
    {
      tab: 'voyage', line: 'voyage-history', topic: 'History of marine biology',
      prompt: 'Who led the HMS Challenger expedition (1872–1876), the first worldwide deep-sea survey?',
      options: ['Charles Wyville Thomson', 'Charles Darwin', 'James Cook', 'Ferdinand Magellan'],
      answer: 0,
      why: 'Charles Wyville Thomson led HMS Challenger. It was the first worldwide deep-sea survey and found life in the deep ocean.',
      review: '#voyageRoot .vy-learn-grid'
    },
    {
      tab: 'voyage', line: 'voyage-history', topic: 'History of marine biology',
      prompt: 'Who led the first expedition to sail around the world (1519–1522)?',
      options: ['Ferdinand Magellan', 'Christopher Columbus', 'James Cook', 'Charles Darwin'],
      answer: 0,
      why: 'Magellan led the first expedition to sail around the world. Columbus reached the Caribbean in 1492, and Cook made three Pacific voyages.',
      review: '#voyageRoot .vy-learn-grid'
    },
    {
      tab: 'voyage', line: 'voyage-history', topic: 'History of marine biology',
      prompt: 'Who reached the Caribbean in 1492 while sailing west from Spain?',
      options: ['Christopher Columbus', 'Ferdinand Magellan', 'James Cook', 'Charles Darwin'],
      answer: 0,
      why: 'Columbus sailed west from Spain in 1492 and reached the Caribbean. His voyage opened the Atlantic to more exploration.',
      review: '#voyageRoot .vy-learn-grid'
    },
    {
      tab: 'voyage', line: 'voyage-history', topic: 'History of marine biology',
      prompt: 'Who made three voyages across the Pacific and brought naturalists to collect sea life?',
      options: ['James Cook', 'Christopher Columbus', 'Charles Darwin', 'Charles Wyville Thomson'],
      answer: 0,
      why: 'James Cook made three Pacific voyages (1768 to 1779). He charted coasts and brought naturalists who collected many new sea plants and animals.',
      review: '#voyageRoot .vy-learn-grid'
    },

    /* Root Words */
    {
      tab: 'roots', line: 'roots', topic: 'Root meanings',
      prompt: "What does the root 'ichthy-' mean?",
      options: ['Fish', 'Head', 'Green', 'Heat'],
      answer: 0,
      why: 'ichthy- means fish. Ichthyology is the study of fish.',
      review: '#rtMapTitle'
    },
    {
      tab: 'roots', line: 'roots', topic: 'Root meanings',
      prompt: "What does the root 'anemo-' mean?",
      options: ['Wind', 'Water', 'Salt', 'Heat'],
      answer: 0,
      why: 'anemo- means wind. An anemometer is a wind meter.',
      review: '#rtMapTitle'
    },
    {
      tab: 'roots', line: 'roots', topic: 'Word building',
      prompt: "Which roots build the word 'cephalopod' (an octopus or squid)?",
      options: ['cephal- (head) + pod- (foot)', 'gastro- (stomach) + pod- (foot)', 'cephal- (head) + -phyll (leaf)', 'echin- (spiny) + derm- (skin)'],
      answer: 0,
      why: 'cephal- means head and pod- means foot. An octopus has its feet on its head.',
      review: '#rtMapTitle'
    },
    {
      tab: 'roots', line: 'roots', topic: 'Word building',
      prompt: "Which roots build the word 'halophyte' (a plant that lives in salt water)?",
      options: ['halo- (salt) + -phyte (plant)', 'halo- (salt) + -phyll (leaf)', 'hydr- (water) + -phyte (plant)', 'auto- (self) + -troph (food)'],
      answer: 0,
      why: 'halo- means salt and -phyte means plant. Salt marsh plants and mangroves are halophytes.',
      review: '#rtMapTitle'
    },
    {
      tab: 'roots', line: 'roots', topic: 'Root meanings',
      prompt: "What does the root 'arthro-' mean?",
      options: ['Joint', 'Gills', 'Spiny', 'Tooth'],
      answer: 0,
      why: 'arthro- means joint. An arthropod has jointed legs.',
      review: '#rtMapTitle'
    },
    {
      tab: 'roots', line: 'roots', topic: 'Root meanings',
      prompt: "What does the root 'branchi-' mean?",
      options: ['Gills', 'Skin', 'Back', 'Eye'],
      answer: 0,
      why: 'branchi- means gills. Branchial means of the gills.',
      review: '#rtMapTitle'
    },
    {
      tab: 'roots', line: 'roots', topic: 'Root meanings',
      prompt: "What does the root 'echin-' mean?",
      options: ['Spiny', 'Green', 'Large', 'False'],
      answer: 0,
      why: 'echin- means spiny. An echinoderm, such as a sea star, has spiny skin.',
      review: '#rtMapTitle'
    },
    {
      tab: 'roots', line: 'roots', topic: 'Root meanings',
      prompt: "What does the root 'gastro-' mean?",
      options: ['Stomach', 'Head', 'Foot', 'Leaf'],
      answer: 0,
      why: 'gastro- means stomach. A gastropod, such as a snail, is a stomach-foot.',
      review: '#rtMapTitle'
    },
    {
      tab: 'roots', line: 'roots', topic: 'Root meanings',
      prompt: "What does the root 'photo-' mean?",
      options: ['Light', 'Heat', 'Water', 'Salt'],
      answer: 0,
      why: 'photo- means light. Photosynthesis builds food with light.',
      review: '#rtMapTitle'
    },
    {
      tab: 'roots', line: 'roots', topic: 'Root meanings',
      prompt: "What does the root 'therm-' mean?",
      options: ['Heat', 'Cold', 'Wind', 'Middle'],
      answer: 0,
      why: 'therm- means heat. A thermocline is the layer where heat drops fast.',
      review: '#rtMapTitle'
    },

    /* Sorter */
    {
      tab: 'sorter', line: 'sorter-plankton', topic: 'Plankton',
      prompt: 'A crab larva drifts in the plankton, then settles on the sea floor and becomes a crab. What kind of plankton is the larva?',
      options: ['Meroplankton', 'Holoplankton', 'Phytoplankton', 'Krill'],
      answer: 0,
      why: 'Meroplankton spend only part of their life as plankton. Crab, barnacle, fish and sea urchin larvae are meroplankton. Holoplankton drift for their whole life.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-plankton', topic: 'Plankton',
      prompt: 'Which group is made of plant-like plankton that make food by photosynthesis?',
      options: ['Phytoplankton', 'Zooplankton', 'Meroplankton', 'Holoplankton'],
      answer: 0,
      why: 'Phytoplankton are plant-like plankton that make food by photosynthesis, such as diatoms, dinoflagellates and cyanobacteria.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-plankton', topic: 'Plankton',
      prompt: 'Which of these is a zooplankton?',
      options: ['Krill', 'Diatom', 'Dinoflagellate', 'Cyanobacteria'],
      answer: 0,
      why: 'Krill are small shrimp-like crustaceans that filter phytoplankton. They are animal plankton, so they are zooplankton.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-kelp-parts', topic: 'Kelp parts',
      prompt: 'Which part of kelp anchors it to rock?',
      options: ['Holdfast', 'Stipe', 'Blade', 'Air bladder'],
      answer: 0,
      why: 'The holdfast anchors kelp to rock. It is not a root and does not take in water and minerals.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-kelp-parts', topic: 'Kelp parts',
      prompt: 'Which part of kelp is a gas-filled bubble that keeps the blades near the sunlit surface?',
      options: ['Air bladder', 'Holdfast', 'Stipe', 'Thallus'],
      answer: 0,
      why: 'The air bladder is filled with gas. It keeps the blades floating near the surface where sunlight is strong.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-kelp-parts', topic: 'Kelp parts',
      prompt: 'What is the thallus of an alga?',
      options: ['The whole body of the alga', 'The leaf-like part that catches sunlight', 'The stem-like support', 'The root-like anchor'],
      answer: 0,
      why: 'The thallus is the whole body of an alga: holdfast, stipe and blades together.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-plants', topic: 'Marine flowering plants',
      prompt: 'Which feature shows that eelgrass is a marine flowering plant and not an alga?',
      options: ['It has true leaves and makes seeds', 'It has no roots or stems', 'It is a giant brown alga', 'It only drifts with the current'],
      answer: 0,
      why: 'Marine flowering plants have true roots, stems, leaves, flowers and seeds. Eelgrass is a seagrass, so it is a flowering plant.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-plants', topic: 'Marine flowering plants',
      prompt: 'Which marine flowering plant is a salt-tolerant tree with prop roots?',
      options: ['Red mangrove', 'Eelgrass', 'Sea lettuce', 'Kelp'],
      answer: 0,
      why: 'Mangroves are salt-tolerant trees on tropical coasts. Prop roots hold them in soft mud.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-plants', topic: 'Marine flowering plants',
      prompt: 'Where do salt marsh grasses such as cordgrass grow?',
      options: ['In protected, soft-sediment estuaries flooded by tides', 'On dry desert dunes', 'In deep open ocean water', 'On bare rock in the surf zone'],
      answer: 0,
      why: 'Salt marsh grasses grow in protected estuaries. They flood at high tide and dry at low tide.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-kelp-forest', topic: 'Kelp forest',
      prompt: 'Sea otters disappear from a kelp forest. What happens next?',
      options: ['Sea urchins boom and overgraze the kelp', 'Kelp grows thicker because otters eat kelp', 'Sea urchins die and the kelp recovers', 'Nothing changes in the kelp forest'],
      answer: 0,
      why: 'Sea otters eat sea urchins. Without otters, urchins multiply and eat the kelp, turning the forest into an urchin barren.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-kelp-forest', topic: 'Kelp forest',
      prompt: 'How does a sea otter use kelp?',
      options: ['It wraps itself in kelp so it does not drift away while resting', 'It eats kelp blades', 'It builds a nest from kelp roots', 'It hides kelp to eat later'],
      answer: 0,
      why: 'Sea otters wrap themselves in kelp so they do not drift away. Their food is sea urchins, not kelp.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-kelp-forest', topic: 'Kelp forest',
      prompt: 'Which animals eat kelp?',
      options: ['Sea urchins, abalone and kelp snails', 'Sea otters, harbor seals and kelp bass', 'Kelp crabs and rockfish only', 'No animals eat kelp'],
      answer: 0,
      why: 'Sea urchins, abalone and kelp snails eat kelp. Sea otters, kelp bass, rockfish, kelp crabs and harbor seals use kelp for shelter.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-hab', topic: 'Harmful algal blooms',
      prompt: 'Which conditions help a harmful algal bloom (HAB) grow?',
      options: ['Warm water, sunlight, nutrients and calm water', 'Cold water, darkness and fast currents', 'Clear, nutrient-poor water and strong waves', 'Low salt and freezing air'],
      answer: 0,
      why: 'HABs need warm water, sunlight, nutrients from fertilizer and sewage runoff, and calm water. Red tide is a bloom of dinoflagellates such as Karenia brevis.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-hab', topic: 'Harmful algal blooms',
      prompt: 'Which toxin is linked to Florida red tide (Karenia brevis)?',
      options: ['Brevetoxin', 'Saxitoxin', 'Domoic acid', 'Carbonic acid'],
      answer: 0,
      why: 'Karenia brevis makes brevetoxin. It can kill fish and harm people who eat contaminated shellfish.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-hab', topic: 'Harmful algal blooms',
      prompt: 'Why do harmful algal blooms harm marine animals?',
      options: ['Toxins and lost oxygen', 'They make the sea saltier', 'They cause high tides', 'They cool the water too fast'],
      answer: 0,
      why: 'Bloom species make toxins. When the bloom dies, decomposers use up oxygen in the water. Dense algae can also clog gills and block sunlight.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-hab', topic: 'Harmful algal blooms',
      prompt: 'Which toxin causes paralytic shellfish poisoning?',
      options: ['Saxitoxin', 'Brevetoxin', 'Domoic acid', 'Carbonic acid'],
      answer: 0,
      why: 'Saxitoxin is made by Alexandrium dinoflagellates. It blocks nerve signals and causes paralytic shellfish poisoning.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-hab', topic: 'Harmful algal blooms',
      prompt: 'Which toxin causes amnesic shellfish poisoning and damages memory?',
      options: ['Domoic acid', 'Brevetoxin', 'Saxitoxin', 'Carbonic acid'],
      answer: 0,
      why: 'Domoic acid is made by some Pseudo-nitzschia diatoms. It damages memory and causes amnesic shellfish poisoning.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-microbes', topic: 'Microbes',
      prompt: 'Which microbe is a single-celled protozoan that moves with pseudopods (false feet)?',
      options: ['Amoeba', 'Paramecium', 'Copepod', 'Virus'],
      answer: 0,
      why: 'Amoebas move and feed with pseudopods. They surround prey and take it in.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-microbes', topic: 'Microbes',
      prompt: 'Which microbe is a non-living particle that can only reproduce inside a living host cell?',
      options: ['Virus', 'Bacteria', 'Algae', 'Water flea'],
      answer: 0,
      why: 'A virus is not a cell and is not alive on its own. It must use a living host to reproduce.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-microbes', topic: 'Microbes',
      prompt: 'Which microbe is covered in tiny hairlike cilia that beat to swim and sweep in food?',
      options: ['Paramecium', 'Amoeba', 'Bacteria', 'Copepod'],
      answer: 0,
      why: 'A paramecium is covered in cilia. The cilia beat to move it and sweep food into its mouth groove.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-microbes', topic: 'Microbes',
      prompt: 'Which microbe is a plant-like protist that makes its own food by photosynthesis?',
      options: ['Algae', 'Amoeba', 'Bacteria', 'Virus'],
      answer: 0,
      why: 'Algae are plant-like protists. They photosynthesize but have no true roots, stems or leaves.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-microbes', topic: 'Microbes',
      prompt: 'Which microbe is a tiny crustacean with a teardrop body and long antennae?',
      options: ['Copepod', 'Water flea', 'Paramecium', 'Amoeba'],
      answer: 0,
      why: 'Copepods are tiny crustaceans. They use long antennae to sense the water and to swim.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-microbes', topic: 'Microbes',
      prompt: 'Which microbe is a single-celled organism with no nucleus?',
      options: ['Bacteria', 'Algae', 'Paramecium', 'Virus'],
      answer: 0,
      why: 'Bacteria are single-celled organisms without a nucleus. They are prokaryotes. Some cause disease and some decompose dead matter.',
      review: '#sorterStage'
    },
    {
      tab: 'sorter', line: 'sorter-microbes', topic: 'Microbes',
      prompt: 'Which microbe is a small crustacean called Daphnia that swims with jerky jumps?',
      options: ['Water flea', 'Copepod', 'Paramecium', 'Amoeba'],
      answer: 0,
      why: 'Water fleas (Daphnia) are tiny crustaceans. They swim with jerky jumps and filter food with their legs.',
      review: '#sorterStage'
    }
  ];

  const WRONG = window.MarineFinalCheckWrong || {};
  QUESTIONS.forEach(function (q) { q.wrong = WRONG[q.prompt] || []; });
  const QUESTION_BY_PROMPT = {};
  QUESTIONS.forEach(function (q) { QUESTION_BY_PROMPT[q.prompt] = q; });

  const POOL_BY_TAB = {};
  AREAS.forEach(function (a) { POOL_BY_TAB[a.tab] = []; });
  QUESTIONS.forEach(function (q) { POOL_BY_TAB[q.tab].push(q); });
  const LINE_IDS = {};
  QUESTIONS.forEach(function (q) { LINE_IDS[q.line] = true; });

  const state = {
    screen: 'start',
    mode: 'check',
    quiz: [],
    index: 0,
    answers: [],
    answered: false,
    result: null,
    best: loadBest(),
    missed: loadMissed(),
    cards: null
  };

  let bodyEl = null;
  let flashEl = null;
  let flashTimer = null;

  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadBest() {
    const raw = Lab.lsGet(STORE_KEY, null);
    if (!raw || typeof raw !== 'object') return null;
    const rec = raw.best && typeof raw.best === 'object' ? raw.best : raw;
    const ok = typeof rec.correct === 'number' && typeof rec.total === 'number' && typeof rec.pct === 'number' &&
      rec.total > 0 && rec.correct >= 0 && rec.correct <= rec.total && rec.pct >= 0 && rec.pct <= 100;
    if (!ok) return null;
    return { correct: rec.correct, total: rec.total, pct: rec.pct };
  }

  function loadMissed() {
    const raw = Lab.getMissed();
    if (!raw) return null;
    return {
      lines: raw.lines.filter(function (id) { return !!LINE_IDS[id]; }),
      topics: raw.topics.filter(function (t) { return !!AREA_BY_TAB[t.tab]; })
    };
  }

  function saveMissed() {
    const missedPrompts = {};
    state.quiz.forEach(function (item, idx) {
      const ans = state.answers[idx];
      if (!ans || !ans.correct) missedPrompts[item.q.prompt] = true;
    });
    const lines = [];
    const topics = [];
    QUESTIONS.forEach(function (q) {
      if (!missedPrompts[q.prompt]) return;
      if (lines.indexOf(q.line) === -1) lines.push(q.line);
      const dup = topics.some(function (t) { return t.tab === q.tab && t.topic === q.topic; });
      if (!dup) topics.push({ tab: q.tab, topic: q.topic, review: q.review });
    });
    state.missed = { lines: lines, topics: topics };
    Lab.lsSet(MISSED_KEY, state.missed);
  }

  function loadMistakes() {
    const raw = Lab.lsGet(MISTAKES_KEY, null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    Object.keys(raw).forEach(function (prompt) {
      const rec = raw[prompt];
      if (!rec || typeof rec !== 'object' || !QUESTION_BY_PROMPT[prompt]) return;
      out[prompt] = {
        picked: typeof rec.picked === 'string' ? rec.picked : '',
        count: Math.max(1, Math.floor(Number(rec.count) || 1)),
        last: Number(rec.last) || 0
      };
    });
    return out;
  }

  function saveMistakes() {
    const log = loadMistakes();
    const now = Date.now();
    state.quiz.forEach(function (item, idx) {
      const ans = state.answers[idx];
      if (ans && ans.correct) return;
      const q = item.q;
      const pickedOpt = ans ? item.options[ans.picked] : null;
      const prev = log[q.prompt];
      log[q.prompt] = {
        picked: pickedOpt ? pickedOpt.text : (prev ? prev.picked : ''),
        count: (prev ? prev.count : 0) + 1,
        last: now
      };
    });
    Lab.lsSet(MISTAKES_KEY, log);
  }

  function mistakeCount() {
    return Object.keys(loadMistakes()).length;
  }

  function fmtMistakeDate(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) return 'today';
    const y = new Date(now.getTime() - 86400000);
    if (d.toDateString() === y.toDateString()) return 'yesterday';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  }

  function wrongWhy(q, i) {
    if (i === q.answer) return '';
    const idx = i < q.answer ? i : i - 1;
    return (q.wrong && q.wrong[idx]) || '';
  }

  function makeItem(q) {
    const opts = shuffle(q.options.map(function (text, i) {
      return { text: text, correct: i === q.answer, whyWrong: wrongWhy(q, i) };
    }));
    return { q: q, options: opts };
  }

  function buildQuiz() {
    const picked = [];
    const rest = [];
    AREAS.forEach(function (a) {
      const pool = shuffle(POOL_BY_TAB[a.tab]);
      picked.push.apply(picked, pool.slice(0, MIN_PER_TAB));
      rest.push.apply(rest, pool.slice(MIN_PER_TAB));
    });
    const extra = shuffle(rest).slice(0, Math.max(0, DRAW_SIZE - picked.length));
    return shuffle(picked.concat(extra)).map(makeItem);
  }

  function practicePool() {
    const lines = state.missed ? state.missed.lines : [];
    return QUESTIONS.filter(function (q) { return lines.indexOf(q.line) !== -1; });
  }

  function weakPracticePool() {
    const mastery = Lab.getMastery ? Lab.getMastery() : {};
    const ids = {};
    Object.keys(mastery).forEach(function (id) {
      const st = Lab.lineMastery ? Lab.lineMastery(id, mastery) : null;
      if (st && st.key === 'weak') ids[id] = true;
    });
    return QUESTIONS.filter(function (q) { return !!ids[q.line]; });
  }

  /* ---------- flashcards ---------- */

  function weakLines() {
    const lines = {};
    if (state.missed) state.missed.lines.forEach(function (id) { lines[id] = true; });
    const mastery = Lab.getMastery ? Lab.getMastery() : {};
    Object.keys(mastery).forEach(function (id) {
      const st = Lab.lineMastery ? Lab.lineMastery(id, mastery) : null;
      if (st && st.key === 'weak') lines[id] = true;
    });
    return lines;
  }

  function cardPool(kind) {
    if (kind === 'all') return QUESTIONS.slice();
    const lines = weakLines();
    return QUESTIONS.filter(function (q) { return !!lines[q.line]; });
  }

  function startCards(kind) {
    const weak = cardPool('weak');
    const useKind = kind === 'all' || !weak.length ? 'all' : 'weak';
    const list = useKind === 'all' ? QUESTIONS.slice() : weak;
    state.cards = {
      kind: useKind,
      deck: shuffle(list).map(function (q) { return { q: q, flipped: false }; }),
      done: 0,
      again: 0
    };
    state.screen = 'cards';
    renderCards();
    scrollToEl(bodyEl, false);
  }

  function flipCard() {
    if (!state.cards || !state.cards.deck.length) return;
    if (state.cards.deck[0].flipped) return;
    state.cards.deck[0].flipped = true;
    renderCards();
  }

  function cardAgain() {
    if (!state.cards || !state.cards.deck.length) return;
    const card = state.cards.deck.shift();
    if (!card.flipped) { state.cards.deck.unshift(card); return; }
    card.flipped = false;
    state.cards.deck.push(card);
    state.cards.again += 1;
    renderCards();
  }

  function cardGotIt() {
    if (!state.cards || !state.cards.deck.length) return;
    const card = state.cards.deck[0];
    if (!card.flipped) return;
    state.cards.deck.shift();
    state.cards.done += 1;
    renderCards();
  }

  function bindCardEvents() {
    const weakBtn = document.getElementById('fcModeWeak');
    if (weakBtn) weakBtn.addEventListener('click', function () { startCards('weak'); });
    const allBtn = document.getElementById('fcModeAll');
    if (allBtn) allBtn.addEventListener('click', function () { startCards('all'); });
    const showBtn = document.getElementById('fcCardShowBtn');
    if (showBtn) showBtn.addEventListener('click', flipCard);
    const againBtn = document.getElementById('fcCardAgainBtn');
    if (againBtn) againBtn.addEventListener('click', cardAgain);
    const gotBtn = document.getElementById('fcCardGotItBtn');
    if (gotBtn) gotBtn.addEventListener('click', cardGotIt);
    const restartBtn = document.getElementById('fcCardsRestartBtn');
    if (restartBtn) restartBtn.addEventListener('click', function () { startCards(state.cards ? state.cards.kind : 'weak'); });
    const goHome = function () {
      state.screen = 'start';
      state.cards = null;
      renderStart();
      scrollToEl(bodyEl, false);
    };
    const backBtn = document.getElementById('fcCardsBackBtn');
    if (backBtn) backBtn.addEventListener('click', goHome);
  }

  function renderCards() {
    const cards = state.cards;
    if (!cards) return;
    const weakCount = cardPool('weak').length;
    const allCount = QUESTIONS.length;
    const modesHtml =
      '<div class="fc-cards-modes" role="group" aria-label="Choose a flashcard deck">' +
        '<button type="button" class="fc-mode-btn' + (cards.kind === 'weak' ? ' is-active' : '') + '" id="fcModeWeak" aria-pressed="' + (cards.kind === 'weak' ? 'true' : 'false') + '"' + (weakCount ? '' : ' disabled') + '>Weak cards (' + weakCount + ')</button>' +
        '<button type="button" class="fc-mode-btn' + (cards.kind === 'all' ? ' is-active' : '') + '" id="fcModeAll" aria-pressed="' + (cards.kind === 'all' ? 'true' : 'false') + '">All cards (' + allCount + ')</button>' +
      '</div>';

    if (!cards.deck.length) {
      bodyEl.innerHTML =
        '<section class="panel fc-cards" aria-labelledby="fcCardsDoneTitle">' +
          '<div class="fc-cards-top">' + modesHtml + '<button type="button" class="fc-mode-btn" id="fcCardsBackBtn">← Back to start</button></div>' +
          '<div class="fc-cards-done">' +
            '<p class="panel-kicker">FLASHCARDS COMPLETE</p>' +
            '<h2 id="fcCardsDoneTitle" tabindex="-1">Deck complete!</h2>' +
            '<p>You marked ' + cards.done + ' card' + (cards.done === 1 ? '' : 's') + ' as got it' + (cards.again ? ' and sent ' + cards.again + ' back for another look.' : '.') + '</p>' +
            '<div class="fc-card-actions">' +
              '<button type="button" class="btn btn-primary" id="fcCardsRestartBtn">Restart deck</button>' +
            '</div>' +
          '</div>' +
        '</section>';
      bindCardEvents();
      focusEl(document.getElementById('fcCardsDoneTitle'));
      return;
    }

    const card = cards.deck[0];
    const q = card.q;
    const area = AREA_BY_TAB[q.tab];
    const total = cards.done + cards.deck.length;
    const num = cards.done + 1;
    const pct = Math.round((cards.done / total) * 100);
    const wrongOpts = q.options.map(function (text, i) {
      return { text: text, correct: i === q.answer, whyWrong: wrongWhy(q, i) };
    }).filter(function (o) { return !o.correct; });
    const answerHtml = card.flipped
      ? '<div class="fc-card-answer">' +
          '<p class="fc-card-right"><b>Answer:</b> ' + esc(q.options[q.answer]) + '</p>' +
          '<p class="fc-card-why">' + esc(q.why) + '</p>' +
          '<div class="fc-fb-wrongs">' +
            '<p class="fc-fb-label">Why the other options are wrong</p>' +
            '<ul>' + wrongOpts.map(function (o) {
              return '<li><b>' + esc(o.text) + '</b><span>' + esc(o.whyWrong || 'This option is not correct.') + '</span></li>';
            }).join('') + '</ul>' +
          '</div>' +
        '</div>'
      : '';
    const actionsHtml = card.flipped
      ? '<div class="fc-card-actions">' +
          '<button type="button" class="btn" id="fcCardAgainBtn">Again (1)</button>' +
          '<button type="button" class="btn btn-primary" id="fcCardGotItBtn">Got it (2) →</button>' +
        '</div>' +
        '<p class="fc-card-hint">Keys: <kbd>1</kbd> again, <kbd>2</kbd> got it.</p>'
      : '<div class="fc-card-actions">' +
          '<button type="button" class="btn btn-primary" id="fcCardShowBtn">Show answer</button>' +
        '</div>' +
        '<p class="fc-card-hint">Press <kbd>Space</kbd> or <kbd>Enter</kbd> to flip the card.</p>';

    bodyEl.innerHTML =
      '<section class="panel fc-cards" aria-labelledby="fcCardTitle">' +
        '<div class="fc-cards-top">' +
          modesHtml +
          '<span class="fc-cards-progress">Card <b>' + num + '</b> of ' + total + ' · ' + cards.done + ' got it</span>' +
          '<button type="button" class="fc-mode-btn" id="fcCardsBackBtn">← Back to start</button>' +
        '</div>' +
        '<div class="fc-bar" role="progressbar" aria-label="Flashcard progress" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + cards.done + '"><span style="width:' + pct + '%"></span></div>' +
        '<div class="fc-card">' +
          '<div class="fc-card-tags"><span class="fc-tab-chip">' + esc(area.name) + '</span><span class="fc-topic-chip">' + esc(q.topic) + '</span></div>' +
          '<h2 class="fc-card-prompt" id="fcCardTitle" tabindex="-1">' + esc(q.prompt) + '</h2>' +
          answerHtml +
          actionsHtml +
        '</div>' +
      '</section>';
    bindCardEvents();
    focusEl(document.getElementById('fcCardTitle'));
  }

  function openFlashcards() {
    if (state.screen === 'quiz') return;
    startCards(cardPool('weak').length ? 'weak' : 'all');
  }

  function scrollToEl(el, smooth) {
    if (!el) return;
    const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 16);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (smooth && !reduce) {
      window.scrollTo({ top: y, behavior: 'smooth' });
      return;
    }
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    html.style.scrollBehavior = prev;
  }

  function focusEl(el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); }
  }

  /* ---------- screens ---------- */

  function renderStart() {
    const best = state.best;
    const bestLine = best
      ? '<span class="fc-best">Best so far: <b>' + best.correct + ' / ' + best.total + '</b> (' + best.pct + '%)</span>'
      : '';
    const cover = AREAS.map(function (a) {
      return '<li><b>' + esc(a.name) + '</b><span>' + POOL_BY_TAB[a.tab].length + ' in pool</span></li>';
    }).join('');
    const weakCount = cardPool('weak').length;
    const weakRound = Math.min(PRACTICE_SIZE, weakPracticePool().length);
    const mistakesN = mistakeCount();

    let nextHtml = '';
    if (state.missed) {
      if (state.missed.topics.length) {
        const roundSize = Math.min(PRACTICE_SIZE, practicePool().length);
        const rows = state.missed.topics.map(function (t) {
          return '<li>' +
            '<span class="fc-tab-chip">' + esc(AREA_BY_TAB[t.tab].name) + '</span>' +
            '<span class="fc-next-topic">' + esc(t.topic) + '</span>' +
            '<button type="button" class="text-btn fc-review-link" data-tab="' + t.tab + '" data-sel="' + esc(t.review) + '">Review →</button>' +
          '</li>';
        }).join('');
        nextHtml =
          '<div class="fc-next" aria-labelledby="fcNextTitle">' +
            '<div class="fc-next-head">' +
              '<div><p class="panel-kicker">STUDY NEXT</p><h3 id="fcNextTitle">Topics to review from your last Final Check</h3></div>' +
              (roundSize > 0 ? '<button type="button" class="btn btn-primary" id="fcPracticeBtn">Practice missed (' + roundSize + ' question' + (roundSize === 1 ? '' : 's') + ') →</button>' : '') +
            '</div>' +
            '<ul class="fc-next-list">' + rows + '</ul>' +
          '</div>';
      } else {
        nextHtml =
          '<div class="fc-next is-clear">' +
            '<p class="panel-kicker">STUDY NEXT</p>' +
            '<p class="fc-next-clear"><span aria-hidden="true">✓</span> No missed topics from your last Final Check.</p>' +
          '</div>';
      }
    }

    bodyEl.innerHTML =
      '<section class="panel fc-start" aria-labelledby="fcStartTitle">' +
        '<div class="fc-start-grid">' +
          '<div>' +
            '<p class="panel-kicker">READY WHEN YOU ARE</p>' +
            '<h2 id="fcStartTitle">' + DRAW_SIZE + ' questions. Every tab. One short check.</h2>' +
            '<p class="fc-lead">The final check draws ' + DRAW_SIZE + ' random questions from a pool of ' + QUESTIONS.length + ' that covers every study-guide line. Answer one at a time, get an instant explanation for each answer and each wrong option, then see your score by topic with links to the exact sections you should review.</p>' +
            '<ul class="fc-facts">' +
              '<li><b>' + QUESTIONS.length + '</b><span>question pool</span></li>' +
              '<li><b>' + DRAW_SIZE + '</b><span>drawn each time</span></li>' +
              '<li><b>' + AREAS.length + '</b><span>tabs covered</span></li>' +
            '</ul>' +
            '<div class="fc-start-actions">' +
              '<button type="button" class="btn btn-primary" id="fcStartBtn">Start final check →</button>' +
              (weakRound ? '<button type="button" class="btn" id="fcWeakBtn" title="Practice questions from the lines marked Needs work in your Study Map">Practice weak lines (' + weakRound + ')</button>' : '') +
              '<button type="button" class="btn" id="fcCardsBtn" title="Review weak or missed questions as flashcards">Flashcards' + (weakCount ? ' (' + weakCount + ')' : '') + '</button>' +
              '<button type="button" class="btn" id="fcMistakesBtn" title="See every question you missed in Final Checks, practice rounds and retries">My mistakes' + (mistakesN ? ' (' + mistakesN + ')' : '') + '</button>' +
              bestLine +
            '</div>' +
            '<p class="fc-note">Each full check takes at least ' + MIN_PER_TAB + ' questions from every tab. Questions and answer choices shuffle every time. Your best score stays on this device. Missed questions are saved in My mistakes. <a class="fc-inline-link" href="study-sheet.html" target="_blank" rel="noopener">Print study sheet →</a></p>' +
          '</div>' +
          '<aside class="fc-cover" aria-label="Tabs covered by the final check">' +
            '<p class="panel-kicker">COVERS ALL ' + AREAS.length + ' TABS</p>' +
            '<ul class="fc-cover-list">' + cover + '</ul>' +
          '</aside>' +
        '</div>' +
        nextHtml +
      '</section>';

    const btn = document.getElementById('fcStartBtn');
    if (btn) btn.addEventListener('click', startQuiz);
    const weakBtn = document.getElementById('fcWeakBtn');
    if (weakBtn) weakBtn.addEventListener('click', startWeakPractice);
    const cardsBtn = document.getElementById('fcCardsBtn');
    if (cardsBtn) cardsBtn.addEventListener('click', function () { startCards(weakCount ? 'weak' : 'all'); });
    const mistakesBtn = document.getElementById('fcMistakesBtn');
    if (mistakesBtn) mistakesBtn.addEventListener('click', openMistakes);
    const practiceBtn = document.getElementById('fcPracticeBtn');
    if (practiceBtn) practiceBtn.addEventListener('click', startPractice);
    const nextBtns = bodyEl.querySelectorAll('.fc-next-list [data-tab][data-sel]');
    for (let i = 0; i < nextBtns.length; i++) {
      nextBtns[i].addEventListener('click', function () {
        goReview(this.getAttribute('data-tab'), this.getAttribute('data-sel'));
      });
    }
  }

  function renderQuiz() {
    const item = state.quiz[state.index];
    const q = item.q;
    const area = AREA_BY_TAB[q.tab];
    const total = state.quiz.length;
    const num = state.index + 1;
    const correctSoFar = state.answers.filter(function (a) { return a && a.correct; }).length;
    const step = state.index + (state.answered ? 1 : 0);
    const progress = Math.round((step / total) * 100);
    const isLast = state.index === total - 1;

    const optionsHtml = item.options.map(function (opt, i) {
      let cls = 'fc-option';
      let mark = '';
      if (state.answered) {
        const picked = state.answers[state.index].picked;
        if (opt.correct) { cls += ' is-correct'; mark = '✓'; }
        else if (i === picked) { cls += ' is-wrong'; mark = '✕'; }
        else { cls += ' is-dim'; }
      }
      return '<button type="button" class="' + cls + '" data-opt="' + i + '"' + (state.answered ? ' disabled' : '') + '>' +
        '<span class="fc-key">' + LETTERS[i] + '</span>' +
        '<span class="fc-opt-text">' + esc(opt.text) + '</span>' +
        '<span class="fc-mark" aria-hidden="true">' + mark + '</span>' +
      '</button>';
    }).join('');

    let feedbackHtml = '';
    if (state.answered) {
      const ans = state.answers[state.index];
      const correctOpt = item.options.filter(function (o) { return o.correct; })[0];
      const pickedOpt = item.options[ans.picked];
      const wrongOpts = item.options.filter(function (o) { return !o.correct; });
      const listOpts = ans.correct ? wrongOpts : wrongOpts.filter(function (o) { return o !== pickedOpt; });
      const listLabel = 'Why the other options are wrong';
      const pickedHtml = !ans.correct && pickedOpt
        ? '<p class="fc-fb-picked"><b>Your choice:</b> ' + esc(pickedOpt.text) + ' — ' + esc(pickedOpt.whyWrong || 'This option is not correct.') + '</p>'
        : '';
      const wrongList = listOpts.map(function (o) {
        return '<li><b>' + esc(o.text) + '</b><span>' + esc(o.whyWrong || 'This option is not correct.') + '</span></li>';
      }).join('');
      feedbackHtml =
        '<div class="fc-feedback' + (ans.correct ? '' : ' is-bad') + '" id="fcFeedback" role="status">' +
          '<p class="fc-fb-title">' + (ans.correct ? 'Correct!' : 'Not quite. The answer is: ' + esc(correctOpt.text)) + '</p>' +
          pickedHtml +
          '<p class="fc-fb-why"><b>Why the answer is right:</b> ' + esc(q.why) + '</p>' +
          (wrongList ? '<div class="fc-fb-wrongs"><p class="fc-fb-label">' + listLabel + '</p><ul>' + wrongList + '</ul></div>' : '') +
          '<div class="fc-fb-actions">' +
            '<button type="button" class="text-btn fc-review-link" data-tab="' + q.tab + '" data-sel="' + esc(q.review) + '">Review this topic →</button>' +
          '</div>' +
        '</div>';
    }

    bodyEl.innerHTML =
      '<section class="panel fc-quiz" aria-labelledby="fcQTitle">' +
        '<div class="fc-quiz-top">' +
          '<span>' + (state.mode === 'practice' ? 'Practice · ' : state.mode === 'weak' ? 'Weak lines · ' : state.mode === 'mistakes' ? 'Mistake retry · ' : '') + 'Question <b>' + num + '</b> of ' + total + '</span>' +
          '<span>' + correctSoFar + ' correct so far</span>' +
        '</div>' +
        '<div class="fc-bar" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + step + '"><span style="width:' + progress + '%"></span></div>' +
        '<div class="fc-tags"><span class="fc-tab-chip">' + esc(area.name) + '</span><span class="fc-topic-chip">' + esc(q.topic) + '</span></div>' +
        '<h2 class="fc-prompt" id="fcQTitle" tabindex="-1">' + esc(q.prompt) + '</h2>' +
        '<div class="fc-options" id="fcOptions" role="group" aria-labelledby="fcQTitle">' + optionsHtml + '</div>' +
        feedbackHtml +
        '<div class="fc-quiz-foot">' +
          '<span class="fc-hint">Keys: <kbd>1</kbd>–<kbd>4</kbd> to answer, <kbd>Enter</kbd> for next.</span>' +
          '<button type="button" class="btn btn-primary" id="fcNextBtn"' + (state.answered ? '' : ' hidden') + '>' + (isLast ? 'See my results →' : 'Next question →') + '</button>' +
        '</div>' +
      '</section>';

    const optBtns = bodyEl.querySelectorAll('.fc-option');
    for (let i = 0; i < optBtns.length; i++) {
      optBtns[i].addEventListener('click', function () {
        pickOption(Number(this.getAttribute('data-opt')));
      });
    }
    const nextBtn = document.getElementById('fcNextBtn');
    if (nextBtn) nextBtn.addEventListener('click', nextQuestion);
    const revBtn = bodyEl.querySelector('.fc-fb-actions .fc-review-link');
    if (revBtn) {
      revBtn.addEventListener('click', function () {
        goReview(revBtn.getAttribute('data-tab'), revBtn.getAttribute('data-sel'));
      });
    }
    if (state.answered) {
      if (nextBtn) focusEl(nextBtn);
    } else {
      focusEl(document.getElementById('fcQTitle'));
    }
  }

  function renderResults() {
    const res = state.result;
    const isPractice = !!res.practice;
    const isWeak = !!res.weak;
    const isMistakes = !!res.mistakes;
    const missed = [];
    const areaStats = AREAS.map(function (a) {
      const items = [];
      state.quiz.forEach(function (item, idx) {
        if (item.q.tab !== a.tab) return;
        const ans = state.answers[idx];
        const ok = !!(ans && ans.correct);
        items.push({ item: item, correct: ok });
        if (!ok) missed.push({ item: item, ans: ans });
      });
      const correct = items.filter(function (x) { return x.correct; }).length;
      const drawn = {};
      items.forEach(function (x) { drawn[x.item.q.prompt] = true; });
      const topics = [];
      QUESTIONS.forEach(function (q) {
        if (q.tab === a.tab && drawn[q.prompt] && topics.indexOf(q.topic) === -1) topics.push(q.topic);
      });
      return {
        area: a,
        total: items.length,
        correct: correct,
        review: correct < items.length,
        topics: topics
      };
    }).filter(function (s) { return s.total > 0; });

    const reviewAreas = areaStats.filter(function (s) { return s.review; });
    const strongAreas = areaStats.filter(function (s) { return !s.review; });
    const ordered = reviewAreas.concat(strongAreas);

    let headline;
    let sub;
    if (isWeak) {
      if (res.pct === 100) {
        headline = 'Every answer is right.';
        sub = 'These came from the lines marked Needs work in your Study Map. Your Study Map mastery is updated.';
      } else {
        headline = 'Review the ones you missed.';
        sub = 'These came from the lines marked Needs work in your Study Map. Use the review links below, then practice again.';
      }
    } else if (isMistakes) {
      if (res.pct === 100) {
        headline = 'Every answer is right.';
        sub = 'You got every question from your mistakes log right. Go back to the log to review or clear it.';
      } else {
        headline = 'Review the ones you missed.';
        sub = 'These came from your mistakes log. Use the review links below, then retry them again.';
      }
    } else if (isPractice) {
      if (res.pct === 100) {
        headline = 'Every answer is right.';
        sub = 'These came from the topics you missed last time. Retake the full check to see your new score.';
      } else {
        headline = 'Review the ones you missed.';
        sub = 'Use the review links below, then retake the full check when you feel ready.';
      }
    } else if (res.pct === 100) {
      headline = 'Perfect score. Every topic is strong.';
      sub = 'You answered every question correctly. Retake the check any time to keep it fresh.';
    } else if (res.pct >= 80) {
      headline = 'Strong work. You are close to ready.';
      sub = 'Review the ' + reviewAreas.length + ' tab' + (reviewAreas.length === 1 ? '' : 's') + ' marked Review below, then retake the check.';
    } else if (res.pct >= 60) {
      headline = 'Good start. A few topics need another look.';
      sub = 'Use the review links below to jump to the exact sections, then try the check again.';
    } else {
      headline = 'Keep going. Review first, then try again.';
      sub = 'Use the review links below to study each topic, then retake the check when you feel ready.';
    }

    const bestText = isWeak
      ? 'Weak lines practice'
      : isMistakes
        ? 'Mistake retry'
        : isPractice
          ? 'Practice round'
          : res.isNewBest
            ? 'New best score!'
            : 'Best: ' + state.best.correct + ' / ' + state.best.total + ' (' + state.best.pct + '%)';
    const mistakesN = mistakeCount();

    const topicRows = ordered.map(function (s) {
      const status = s.review
        ? '<span class="fc-pill is-review">Review</span>'
        : '<span class="fc-pill is-strong">Strong</span>';
      return '<li class="fc-topic-row' + (s.review ? ' is-review' : '') + '">' +
        '<div class="fc-topic-info"><b>' + esc(s.area.name) + '</b><span>' + esc(s.topics.join(' · ')) + '</span></div>' +
        '<div class="fc-topic-score"><b>' + s.correct + ' / ' + s.total + '</b>' + status + '</div>' +
        '<button type="button" class="btn fc-review-btn" data-tab="' + s.area.tab + '" data-sel="' + esc(s.area.review) + '">' + (s.review ? 'Review →' : 'Open tab →') + '</button>' +
      '</li>';
    }).join('');

    let missedHtml;
    if (!missed.length) {
      missedHtml = '<div class="fc-empty"><span aria-hidden="true">✓</span><div><b>No missed questions.</b> ' + (isMistakes ? 'You got every question from your mistakes log right.' : isWeak ? 'You got every question from your weak lines right.' : 'Every topic is strong. Retake the check any time to keep it sharp.') + '</div></div>';
    } else {
      missedHtml = '<ul class="fc-missed-list">' + missed.map(function (m) {
        const q = m.item.q;
        const area = AREA_BY_TAB[q.tab];
        const pickedOpt = m.item.options[m.ans.picked];
        const pickedText = pickedOpt.text;
        const correctText = m.item.options.filter(function (o) { return o.correct; })[0].text;
        const otherWrong = m.item.options.filter(function (o) { return !o.correct && o !== pickedOpt; });
        const otherHtml = otherWrong.map(function (o) {
          return '<li><b>' + esc(o.text) + '</b><span>' + esc(o.whyWrong || 'This option is not correct.') + '</span></li>';
        }).join('');
        return '<li class="fc-missed-item">' +
          '<div class="fc-missed-head"><span class="fc-tab-chip">' + esc(area.name) + '</span><span class="fc-topic-chip">' + esc(q.topic) + '</span></div>' +
          '<p class="fc-missed-q">' + esc(q.prompt) + '</p>' +
          '<div class="fc-missed-ans">' +
            '<p class="fc-missed-picked"><b>Your answer:</b> ' + esc(pickedText) + ' — ' + esc(pickedOpt.whyWrong || 'This option is not correct.') + '</p>' +
            '<p class="fc-missed-correct"><b>Correct answer:</b> ' + esc(correctText) + ' — ' + esc(q.why) + '</p>' +
          '</div>' +
          (otherHtml ? '<div class="fc-missed-wrongs"><p class="fc-fb-label">Why the other options are wrong</p><ul>' + otherHtml + '</ul></div>' : '') +
          '<button type="button" class="text-btn fc-review-link" data-tab="' + q.tab + '" data-sel="' + esc(q.review) + '">Review ' + esc(q.topic) + ' →</button>' +
        '</li>';
      }).join('') + '</ul>';
    }

    bodyEl.innerHTML =
      '<div class="fc-results">' +
        '<section class="panel fc-score-card" aria-labelledby="fcResTitle">' +
          '<div class="fc-score-main">' +
            '<p class="panel-kicker">' + (isMistakes ? 'MISTAKE RETRY COMPLETE' : (isPractice || isWeak) ? 'PRACTICE COMPLETE' : 'FINAL CHECK COMPLETE') + '</p>' +
            '<h2 id="fcResTitle" tabindex="-1">' + headline + '</h2>' +
            '<p class="fc-res-sub">' + sub + '</p>' +
            '<div class="fc-res-actions">' +
              (isWeak
                ? '<button type="button" class="btn btn-primary" id="fcWeakAgainBtn">Practice weak lines again</button>'
                : isMistakes
                  ? '<button type="button" class="btn btn-primary" id="fcMistakeRetryAgainBtn">Retry these again</button>'
                  : isPractice
                    ? '<button type="button" class="btn btn-primary" id="fcPracticeAgainBtn">Practice again</button>'
                    : '<button type="button" class="btn btn-primary" id="fcRetakeBtn">Retake quiz</button>') +
              (isMistakes
                ? '<button type="button" class="btn" id="fcMistakesBackBtn">Back to mistakes</button>'
                : '<button type="button" class="btn" id="fcResultsMistakesBtn">My mistakes' + (mistakesN ? ' (' + mistakesN + ')' : '') + '</button>') +
              '<button type="button" class="btn" id="fcHomeBtn">Back to start</button>' +
            '</div>' +
          '</div>' +
          '<div class="fc-score-badge">' +
            '<span class="fc-score-num">' + res.correct + '<span>/' + res.total + '</span></span>' +
            '<span class="fc-score-pct">' + res.pct + '%</span>' +
            '<span class="fc-score-best">' + bestText + '</span>' +
          '</div>' +
        '</section>' +
        '<section class="panel fc-topics" aria-labelledby="fcTopicsTitle">' +
          '<div class="panel-head panel-head--tight">' +
            '<div><p class="panel-kicker">SCORE BY TOPIC</p><h2 id="fcTopicsTitle">Where you stand</h2></div>' +
            '<span class="tag tag--ideal">' + strongAreas.length + ' of ' + areaStats.length + ' strong</span>' +
          '</div>' +
          '<ul class="fc-topic-list">' + topicRows + '</ul>' +
        '</section>' +
        '<section class="panel fc-missed" aria-labelledby="fcMissedTitle">' +
          '<div class="panel-head panel-head--tight">' +
            '<div><p class="panel-kicker">TO REVIEW</p><h2 id="fcMissedTitle">' + (missed.length ? 'Topics and questions to review' : 'Nothing to review') + '</h2></div>' +
            '<span class="tag">' + (missed.length ? missed.length + ' missed' : 'All correct') + '</span>' +
          '</div>' +
          missedHtml +
        '</section>' +
      '</div>';

    const retakeBtn = document.getElementById('fcRetakeBtn');
    if (retakeBtn) retakeBtn.addEventListener('click', startQuiz);
    const againBtn = document.getElementById('fcPracticeAgainBtn');
    if (againBtn) againBtn.addEventListener('click', startPractice);
    const weakAgainBtn = document.getElementById('fcWeakAgainBtn');
    if (weakAgainBtn) weakAgainBtn.addEventListener('click', startWeakPractice);
    const retryAgainBtn = document.getElementById('fcMistakeRetryAgainBtn');
    if (retryAgainBtn) retryAgainBtn.addEventListener('click', startMistakeRetry);
    const mistakesBackBtn = document.getElementById('fcMistakesBackBtn');
    if (mistakesBackBtn) mistakesBackBtn.addEventListener('click', openMistakes);
    const resultsMistakesBtn = document.getElementById('fcResultsMistakesBtn');
    if (resultsMistakesBtn) resultsMistakesBtn.addEventListener('click', openMistakes);
    const homeBtn = document.getElementById('fcHomeBtn');
    if (homeBtn) {
      homeBtn.addEventListener('click', function () {
        state.screen = 'start';
        state.result = null;
        renderStart();
        scrollToEl(bodyEl, false);
      });
    }
    const reviewBtns = bodyEl.querySelectorAll('[data-tab][data-sel]');
    for (let i = 0; i < reviewBtns.length; i++) {
      reviewBtns[i].addEventListener('click', function () {
        goReview(this.getAttribute('data-tab'), this.getAttribute('data-sel'));
      });
    }
    focusEl(document.getElementById('fcResTitle'));
  }

  function openMistakes() {
    state.screen = 'mistakes';
    state.result = null;
    renderMistakes();
    scrollToEl(bodyEl, false);
  }

  function renderMistakes() {
    const log = loadMistakes();
    const entries = Object.keys(log).map(function (prompt) {
      const q = QUESTION_BY_PROMPT[prompt];
      if (!q) return null;
      return { q: q, rec: log[prompt] };
    }).filter(Boolean);
    entries.sort(function (a, b) { return (b.rec.last || 0) - (a.rec.last || 0); });
    const count = entries.length;
    const totalMisses = entries.reduce(function (sum, e) { return sum + (e.rec.count || 1); }, 0);

    let listHtml = '';
    if (count) {
      listHtml = '<ul class="fc-missed-list">' + entries.map(function (entry) {
        const q = entry.q;
        const rec = entry.rec;
        const area = AREA_BY_TAB[q.tab];
        const correctText = q.options[q.answer];
        const wrongOpts = q.options.map(function (text, i) {
          return { text: text, correct: i === q.answer, whyWrong: wrongWhy(q, i) };
        }).filter(function (o) { return !o.correct; });
        const pickedOpt = rec.picked ? wrongOpts.filter(function (o) { return o.text === rec.picked; })[0] : null;
        const otherWrong = pickedOpt ? wrongOpts.filter(function (o) { return o !== pickedOpt; }) : wrongOpts;
        const otherHtml = otherWrong.map(function (o) {
          return '<li><b>' + esc(o.text) + '</b><span>' + esc(o.whyWrong || 'This option is not correct.') + '</span></li>';
        }).join('');
        const pickedHtml = rec.picked
          ? '<p class="fc-missed-picked"><b>Your last answer:</b> ' + esc(rec.picked) + (pickedOpt ? ' — ' + esc(pickedOpt.whyWrong || 'This option is not correct.') : '') + '</p>'
          : '';
        const meta = 'Missed ' + rec.count + ' time' + (rec.count === 1 ? '' : 's') + (rec.last ? ' · Last missed ' + fmtMistakeDate(rec.last) : '');
        return '<li class="fc-missed-item">' +
          '<div class="fc-missed-head"><span class="fc-tab-chip">' + esc(area.name) + '</span><span class="fc-topic-chip">' + esc(q.topic) + '</span></div>' +
          '<p class="fc-mistake-meta">' + esc(meta) + '</p>' +
          '<p class="fc-missed-q">' + esc(q.prompt) + '</p>' +
          '<div class="fc-missed-ans">' +
            pickedHtml +
            '<p class="fc-missed-correct"><b>Correct answer:</b> ' + esc(correctText) + ' — ' + esc(q.why) + '</p>' +
          '</div>' +
          (otherHtml ? '<div class="fc-missed-wrongs"><p class="fc-fb-label">Why the other options are wrong</p><ul>' + otherHtml + '</ul></div>' : '') +
          '<button type="button" class="text-btn fc-review-link" data-tab="' + q.tab + '" data-sel="' + esc(q.review) + '">Review ' + esc(q.topic) + ' →</button>' +
        '</li>';
      }).join('') + '</ul>';
    }

    bodyEl.innerHTML =
      '<section class="panel fc-mistakes" aria-labelledby="fcMistakesTitle">' +
        '<div class="fc-mistakes-top">' +
          '<div>' +
            '<p class="panel-kicker">MY MISTAKES</p>' +
            '<h2 id="fcMistakesTitle" tabindex="-1">' + (count ? 'Every question you missed.' : 'No mistakes yet.') + '</h2>' +
            '<p class="fc-lead">' + (count
              ? 'Final Checks, practice rounds and retries add to this list. Each entry shows your last wrong answer, the correct answer and why the other options are wrong.'
              : 'Take a Final Check or a practice round. Any question you miss will show up here with the full explanation.') + '</p>' +
          '</div>' +
          '<div class="fc-mistakes-actions">' +
            (count
              ? '<button type="button" class="btn btn-primary" id="fcMistakeRetryBtn">Retry these (' + count + ')</button>'
              : '<button type="button" class="btn btn-primary" id="fcMistakesStartBtn">Start final check →</button>') +
            '<button type="button" class="btn" id="fcMistakesHomeBtn">Back to start</button>' +
          '</div>' +
        '</div>' +
        (count
          ? '<div class="fc-mistakes-meta"><span><b>' + totalMisses + '</b> total miss' + (totalMisses === 1 ? '' : 'es') + '</span><button type="button" class="text-btn fc-clear-btn" id="fcMistakesClearBtn">Clear log</button></div>'
          : '') +
        listHtml +
      '</section>';

    const retryBtn = document.getElementById('fcMistakeRetryBtn');
    if (retryBtn) retryBtn.addEventListener('click', startMistakeRetry);
    const startBtn = document.getElementById('fcMistakesStartBtn');
    if (startBtn) startBtn.addEventListener('click', startQuiz);
    const homeBtn = document.getElementById('fcMistakesHomeBtn');
    if (homeBtn) {
      homeBtn.addEventListener('click', function () {
        state.screen = 'start';
        renderStart();
        scrollToEl(bodyEl, false);
      });
    }
    const clearBtn = document.getElementById('fcMistakesClearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!window.confirm('Clear all saved mistakes on this device?')) return;
        Lab.lsSet(MISTAKES_KEY, {});
        renderMistakes();
        scrollToEl(bodyEl, false);
      });
    }
    const reviewBtns = bodyEl.querySelectorAll('[data-tab][data-sel]');
    for (let i = 0; i < reviewBtns.length; i++) {
      reviewBtns[i].addEventListener('click', function () {
        goReview(this.getAttribute('data-tab'), this.getAttribute('data-sel'));
      });
    }
    focusEl(document.getElementById('fcMistakesTitle'));
  }

  /* ---------- quiz flow ---------- */

  function startQuiz() {
    state.mode = 'check';
    state.quiz = buildQuiz();
    state.index = 0;
    state.answers = [];
    state.answered = false;
    state.result = null;
    state.screen = 'quiz';
    renderQuiz();
    scrollToEl(bodyEl, false);
  }

  function startPractice() {
    const pool = practicePool();
    if (!pool.length) return;
    state.mode = 'practice';
    state.quiz = shuffle(pool).slice(0, PRACTICE_SIZE).map(makeItem);
    state.index = 0;
    state.answers = [];
    state.answered = false;
    state.result = null;
    state.screen = 'quiz';
    renderQuiz();
    scrollToEl(bodyEl, false);
  }

  function startWeakPractice() {
    const pool = weakPracticePool();
    if (!pool.length) return;
    state.mode = 'weak';
    state.quiz = shuffle(pool).slice(0, PRACTICE_SIZE).map(makeItem);
    state.index = 0;
    state.answers = [];
    state.answered = false;
    state.result = null;
    state.screen = 'quiz';
    renderQuiz();
    scrollToEl(bodyEl, false);
  }

  function openWeakPractice() {
    if (state.screen === 'quiz') return;
    startWeakPractice();
  }

  function startMistakeRetry() {
    const log = loadMistakes();
    const pool = Object.keys(log).map(function (prompt) { return QUESTION_BY_PROMPT[prompt]; }).filter(Boolean);
    if (!pool.length) return;
    state.mode = 'mistakes';
    state.quiz = shuffle(pool).map(makeItem);
    state.index = 0;
    state.answers = [];
    state.answered = false;
    state.result = null;
    state.screen = 'quiz';
    renderQuiz();
    scrollToEl(bodyEl, false);
  }

  function pickOption(i) {
    if (state.answered) return;
    const item = state.quiz[state.index];
    if (!item || i < 0 || i >= item.options.length) return;
    const correct = !!item.options[i].correct;
    state.answers[state.index] = { picked: i, correct: correct };
    if (Lab.recordAnswer) Lab.recordAnswer(item.q.line, correct);
    state.answered = true;
    renderQuiz();
  }

  function nextQuestion() {
    if (!state.answered) return;
    if (state.index >= state.quiz.length - 1) {
      finishQuiz();
      return;
    }
    state.index += 1;
    state.answered = false;
    renderQuiz();
    scrollToEl(bodyEl, false);
  }

  function finishQuiz() {
    const total = state.quiz.length;
    const correct = state.answers.filter(function (a) { return a && a.correct; }).length;
    const pct = Math.round((correct / total) * 100);
    const isPractice = state.mode === 'practice';
    const isWeak = state.mode === 'weak';
    const isMistakes = state.mode === 'mistakes';
    let isNewBest = false;
    if (!isPractice && !isWeak && !isMistakes) {
      isNewBest = !state.best || pct > state.best.pct;
      if (isNewBest) {
        state.best = { correct: correct, total: total, pct: pct };
        Lab.lsSet(STORE_KEY, state.best);
      }
      saveMissed();
    }
    saveMistakes();
    state.result = { correct: correct, total: total, pct: pct, isNewBest: isNewBest, practice: isPractice, weak: isWeak, mistakes: isMistakes };
    state.screen = 'results';
    renderResults();
    scrollToEl(bodyEl, false);
  }

  /* ---------- review links ---------- */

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
      scrollToEl(target, true);
      flashTarget(target);
    }, 60);
  }

  function flashTarget(target) {
    if (flashTimer) window.clearTimeout(flashTimer);
    if (flashEl) flashEl.classList.remove('fc-flash');
    flashEl = target;
    target.classList.remove('fc-flash');
    void target.offsetWidth;
    target.classList.add('fc-flash');
    flashTimer = window.setTimeout(function () {
      target.classList.remove('fc-flash');
      flashEl = null;
      flashTimer = null;
    }, 1900);
  }

  /* ---------- keyboard ---------- */

  document.addEventListener('keydown', function (ev) {
    if (Lab.getActiveTab() !== 'finalcheck') return;
    const map = document.getElementById('studyMap');
    if (map && !map.hidden) return;
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (state.screen === 'cards') {
      if (!state.cards || !state.cards.deck.length) return;
      const card = state.cards.deck[0];
      if (!card.flipped) {
        if (ev.key === ' ' || ev.key === 'Enter') {
          if (tag === 'button' || tag === 'a') return;
          ev.preventDefault();
          flipCard();
        }
      } else if (ev.key === '1') {
        ev.preventDefault();
        cardAgain();
      } else if (ev.key === '2') {
        ev.preventDefault();
        cardGotIt();
      }
      return;
    }

    if (state.screen !== 'quiz') return;

    if (!state.answered) {
      let idx = -1;
      if (ev.key >= '1' && ev.key <= '4') idx = Number(ev.key) - 1;
      else if (ev.key === 'a' || ev.key === 'A') idx = 0;
      else if (ev.key === 'b' || ev.key === 'B') idx = 1;
      else if (ev.key === 'c' || ev.key === 'C') idx = 2;
      else if (ev.key === 'd' || ev.key === 'D') idx = 3;
      if (idx >= 0 && state.quiz[state.index] && idx < state.quiz[state.index].options.length) {
        ev.preventDefault();
        pickOption(idx);
      }
    } else if (ev.key === 'Enter') {
      const t = ev.target;
      if (t && t.tagName === 'BUTTON') return;
      ev.preventDefault();
      nextQuestion();
    }
  });

  /* ---------- styles ---------- */

  const CSS = `
#finalCheckRoot .fc-start { padding: 20px; }
#finalCheckRoot .fc-start-grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr); gap: 20px; align-items: start; }
#finalCheckRoot .fc-start h2,
#finalCheckRoot .fc-quiz h2,
#finalCheckRoot .fc-results h2,
#finalCheckRoot .fc-mistakes h2 { font-family: var(--font-display); font-weight: 400; letter-spacing: -0.025em; line-height: 1.05; }
#finalCheckRoot .fc-start h2 { margin: 0; font-size: clamp(24px, 2.8vw, 34px); }
#finalCheckRoot .fc-lead { max-width: 560px; margin: 10px 0 0; color: var(--ink-2); font-size: 14px; line-height: 1.5; }
#finalCheckRoot .fc-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; max-width: 520px; margin: 16px 0 0; padding: 0; list-style: none; }
#finalCheckRoot .fc-facts li { display: flex; flex-direction: column; padding: 10px 12px; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 12px; }
#finalCheckRoot .fc-facts b { font-family: var(--font-display); font-size: 22px; font-weight: 400; letter-spacing: -0.03em; line-height: 1; }
#finalCheckRoot .fc-facts span { margin-top: 3px; color: var(--muted); font-family: var(--font-mono); font-size: 9px; letter-spacing: 0.05em; text-transform: uppercase; }
#finalCheckRoot .fc-start-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 18px; }
#finalCheckRoot .fc-best { color: var(--ink-2); font-size: 12.5px; }
#finalCheckRoot .fc-best b { font-family: var(--font-mono); font-size: 12px; }
#finalCheckRoot .fc-note { margin: 12px 0 0; color: var(--muted); font-size: 11.5px; line-height: 1.45; }
#finalCheckRoot .fc-cover { padding: 14px; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: var(--radius-lg); }
#finalCheckRoot .fc-cover-list { display: flex; flex-direction: column; gap: 2px; margin: 8px 0 0; padding: 0; list-style: none; }
#finalCheckRoot .fc-cover-list li { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 5px 0; border-bottom: 1px dashed var(--line); }
#finalCheckRoot .fc-cover-list li:last-child { border-bottom: 0; }
#finalCheckRoot .fc-cover-list b { font-size: 12px; }
#finalCheckRoot .fc-cover-list span { color: var(--muted); font-family: var(--font-mono); font-size: 9.5px; letter-spacing: 0.03em; white-space: nowrap; }
#finalCheckRoot .fc-next { margin-top: 18px; padding: 14px; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: var(--radius-lg); }
#finalCheckRoot .fc-next-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
#finalCheckRoot .fc-next h3 { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: 20px; letter-spacing: -0.02em; line-height: 1.1; }
#finalCheckRoot .fc-next-list { display: flex; flex-direction: column; gap: 6px; margin: 10px 0 0; padding: 0; list-style: none; }
#finalCheckRoot .fc-next-list li { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 9px; padding: 7px 9px; background: var(--card); border: 1.5px solid var(--line); border-radius: 10px; }
#finalCheckRoot .fc-next-topic { flex: 1 1 200px; font-size: 12.5px; font-weight: 600; }
#finalCheckRoot .fc-next-list .fc-review-link { margin-top: 0; font-size: 12px; }
#finalCheckRoot .fc-next-clear { display: flex; align-items: center; gap: 8px; margin: 6px 0 0; color: var(--ink-2); font-size: 13px; }
#finalCheckRoot .fc-next-clear span { flex: 0 0 auto; display: inline-grid; place-items: center; width: 22px; height: 22px; color: #FFF8EA; font-weight: 700; background: var(--kelp); border: 1.5px solid var(--ink); border-radius: 50%; }

#finalCheckRoot .fc-quiz { padding: 20px; }
#finalCheckRoot .fc-quiz-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: var(--muted); font-family: var(--font-mono); font-size: 10px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; }
#finalCheckRoot .fc-quiz-top b { color: var(--ink); }
#finalCheckRoot .fc-bar { height: 10px; margin-top: 8px; overflow: hidden; background: var(--paper); border: 1.5px solid var(--ink); border-radius: 99px; }
#finalCheckRoot .fc-bar span { display: block; width: 0; height: 100%; background: var(--coral); border-right: 1.5px solid var(--ink); transition: width 0.25s ease; }
#finalCheckRoot .fc-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 16px; }
#finalCheckRoot .fc-tab-chip,
#finalCheckRoot .fc-topic-chip { display: inline-block; padding: 2px 8px; font-family: var(--font-mono); font-size: 8.5px; font-weight: 500; letter-spacing: 0.07em; text-transform: uppercase; border: 1.5px solid var(--ink); border-radius: 99px; }
#finalCheckRoot .fc-tab-chip { color: #FFF8EA; background: var(--ink); }
#finalCheckRoot .fc-topic-chip { background: var(--sun-soft); }
#finalCheckRoot .fc-prompt { max-width: 760px; margin: 10px 0 0; font-size: clamp(20px, 2.4vw, 28px); }
#finalCheckRoot .fc-prompt:focus { outline: none; }
#finalCheckRoot .fc-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin-top: 16px; }
#finalCheckRoot .fc-option { display: flex; align-items: flex-start; gap: 10px; width: 100%; padding: 11px 12px; color: var(--ink); text-align: left; background: var(--paper-2); border: 2px solid var(--ink); border-radius: 12px; box-shadow: 2px 2px 0 var(--ink); font-size: 13.5px; font-weight: 500; line-height: 1.35; cursor: pointer; transition: background 0.12s ease, transform 0.12s ease, box-shadow 0.12s ease; }
#finalCheckRoot .fc-option:hover:not(:disabled) { background: var(--sun-soft); transform: translate(-1px, -1px); box-shadow: 3px 3px 0 var(--ink); }
#finalCheckRoot .fc-option:active:not(:disabled) { transform: translate(1px, 1px); box-shadow: 1px 1px 0 var(--ink); }
#finalCheckRoot .fc-option:disabled { cursor: default; }
#finalCheckRoot .fc-key { flex: 0 0 auto; display: inline-grid; place-items: center; width: 22px; height: 22px; font-family: var(--font-mono); font-size: 10px; font-weight: 500; background: var(--card); border: 1.5px solid var(--ink); border-radius: 7px; }
#finalCheckRoot .fc-opt-text { flex: 1 1 auto; min-width: 0; }
#finalCheckRoot .fc-mark { flex: 0 0 auto; display: inline-grid; place-items: center; width: 18px; height: 18px; font-family: var(--font-mono); font-size: 11px; font-weight: 500; border-radius: 50%; opacity: 0; }
#finalCheckRoot .fc-option.is-correct { background: var(--kelp-soft); }
#finalCheckRoot .fc-option.is-correct .fc-mark { opacity: 1; color: #FFF8EA; background: var(--kelp); border: 1.5px solid var(--ink); }
#finalCheckRoot .fc-option.is-wrong { background: var(--red-soft); }
#finalCheckRoot .fc-option.is-wrong .fc-mark { opacity: 1; color: #FFF8EA; background: var(--red); border: 1.5px solid var(--ink); }
#finalCheckRoot .fc-option.is-dim { opacity: 0.55; }
#finalCheckRoot .fc-feedback { margin-top: 14px; padding: 12px 14px; background: var(--kelp-soft); border: 2px solid var(--ink); border-radius: 14px; }
#finalCheckRoot .fc-feedback.is-bad { background: var(--red-soft); }
#finalCheckRoot .fc-fb-title { margin: 0; font-family: var(--font-display); font-size: 16px; font-weight: 400; letter-spacing: -0.01em; line-height: 1.2; }
#finalCheckRoot .fc-fb-picked { margin: 7px 0 0; padding: 7px 9px; background: var(--card); border: 1.5px solid var(--ink); border-radius: 9px; font-size: 12.5px; line-height: 1.4; }
#finalCheckRoot .fc-fb-picked b { color: var(--red); }
#finalCheckRoot .fc-fb-why { margin: 6px 0 0; color: var(--ink-2); font-size: 13px; line-height: 1.45; }
#finalCheckRoot .fc-fb-why b { color: var(--ink); }
#finalCheckRoot .fc-fb-wrongs { margin-top: 9px; padding-top: 8px; border-top: 1.5px dashed var(--line); }
#finalCheckRoot .fc-fb-label { margin: 0; color: var(--muted); font-family: var(--font-mono); font-size: 8.5px; font-weight: 500; letter-spacing: 0.05em; text-transform: uppercase; }
#finalCheckRoot .fc-fb-wrongs ul,
#finalCheckRoot .fc-missed-wrongs ul { display: flex; flex-direction: column; gap: 5px; margin: 6px 0 0; padding: 0; list-style: none; }
#finalCheckRoot .fc-fb-wrongs li,
#finalCheckRoot .fc-missed-wrongs li { display: flex; flex-direction: column; gap: 1px; padding: 6px 8px; background: var(--card); border: 1.5px solid var(--line); border-radius: 8px; font-size: 11.5px; line-height: 1.38; }
#finalCheckRoot .fc-fb-wrongs li b,
#finalCheckRoot .fc-missed-wrongs li b { font-size: 11.5px; }
#finalCheckRoot .fc-fb-wrongs li span,
#finalCheckRoot .fc-missed-wrongs li span { color: var(--ink-2); }
#finalCheckRoot .fc-fb-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 8px; }
#finalCheckRoot .fc-quiz-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-top: 14px; }
#finalCheckRoot .fc-hint { color: var(--muted); font-size: 11px; }
#finalCheckRoot .fc-hint kbd { font-size: 9px; }

#finalCheckRoot .fc-results { display: flex; flex-direction: column; gap: 14px; }
#finalCheckRoot .fc-score-card { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; padding: 20px; }
#finalCheckRoot .fc-score-main { flex: 1 1 320px; min-width: 0; }
#finalCheckRoot .fc-score-main h2 { margin: 0; font-size: clamp(24px, 2.8vw, 34px); }
#finalCheckRoot .fc-res-sub { max-width: 560px; margin: 8px 0 0; color: var(--ink-2); font-size: 14px; }
#finalCheckRoot .fc-res-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
#finalCheckRoot .fc-score-badge { flex: 0 0 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 168px; padding: 14px 18px; text-align: center; background: var(--sun-soft); border: 2px solid var(--ink); border-radius: var(--radius-lg); box-shadow: var(--pop); }
#finalCheckRoot .fc-score-num { font-family: var(--font-display); font-size: 46px; font-weight: 400; letter-spacing: -0.04em; line-height: 1; }
#finalCheckRoot .fc-score-num span { color: var(--ink-2); font-size: 20px; letter-spacing: -0.02em; }
#finalCheckRoot .fc-score-pct { margin-top: 4px; font-family: var(--font-mono); font-size: 11px; font-weight: 500; letter-spacing: 0.06em; }
#finalCheckRoot .fc-score-best { margin-top: 6px; padding-top: 6px; color: var(--ink-2); font-size: 10.5px; border-top: 1.5px dashed var(--ink); }
#finalCheckRoot .fc-topics,
#finalCheckRoot .fc-missed,
#finalCheckRoot .fc-mistakes { padding: 18px; }
#finalCheckRoot .fc-topic-list { display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; list-style: none; }
#finalCheckRoot .fc-topic-row { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 10px 14px; padding: 10px 12px; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 12px; }
#finalCheckRoot .fc-topic-row.is-review { background: var(--red-soft); border-color: var(--ink); }
#finalCheckRoot .fc-topic-info { min-width: 0; }
#finalCheckRoot .fc-topic-info b { display: block; font-size: 13.5px; }
#finalCheckRoot .fc-topic-info span { display: block; margin-top: 1px; color: var(--ink-2); font-size: 11px; line-height: 1.35; }
#finalCheckRoot .fc-topic-score { display: flex; align-items: center; gap: 8px; }
#finalCheckRoot .fc-topic-score b { font-family: var(--font-mono); font-size: 12px; font-weight: 500; white-space: nowrap; }
#finalCheckRoot .fc-pill { display: inline-block; padding: 2px 8px; font-family: var(--font-mono); font-size: 8.5px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; border: 1.5px solid var(--ink); border-radius: 99px; }
#finalCheckRoot .fc-pill.is-review { color: #FFF8EA; background: var(--red); }
#finalCheckRoot .fc-pill.is-strong { background: var(--kelp-soft); }
#finalCheckRoot .fc-review-btn { min-height: 36px; padding: 6px 12px; font-size: 12px; white-space: nowrap; }
#finalCheckRoot .fc-missed-list { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 0; list-style: none; }
#finalCheckRoot .fc-missed-item { padding: 12px 14px; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 12px; }
#finalCheckRoot .fc-missed-head { display: flex; flex-wrap: wrap; gap: 6px; }
#finalCheckRoot .fc-missed-q { margin: 8px 0 0; font-size: 13.5px; font-weight: 600; line-height: 1.4; }
#finalCheckRoot .fc-missed-ans { display: flex; flex-direction: column; gap: 5px; margin: 7px 0 0; }
#finalCheckRoot .fc-missed-ans p { margin: 0; color: var(--ink-2); font-size: 12px; line-height: 1.42; }
#finalCheckRoot .fc-missed-ans b { font-weight: 700; }
#finalCheckRoot .fc-missed-ans .fc-missed-picked b { color: var(--red); }
#finalCheckRoot .fc-missed-ans .fc-missed-correct b { color: #1E6B3A; }
#finalCheckRoot .fc-missed-wrongs { margin-top: 8px; padding-top: 7px; border-top: 1.5px dashed var(--line); }
#finalCheckRoot .fc-review-link { margin-top: 6px; color: var(--coral-deep); text-decoration: underline; text-underline-offset: 2px; }
#finalCheckRoot .fc-empty { display: flex; align-items: center; gap: 10px; padding: 14px; font-size: 13px; background: var(--kelp-soft); border: 1.5px solid var(--ink); border-radius: 12px; }
#finalCheckRoot .fc-empty > span { flex: 0 0 auto; display: inline-grid; place-items: center; width: 26px; height: 26px; color: #FFF8EA; font-weight: 700; background: var(--kelp); border: 1.5px solid var(--ink); border-radius: 50%; }
#finalCheckRoot .fc-empty b { font-family: var(--font-display); font-weight: 400; }

#finalCheckRoot .fc-mistakes h2 { margin: 0; font-size: clamp(24px, 2.8vw, 34px); }
#finalCheckRoot .fc-mistakes-top { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 14px; }
#finalCheckRoot .fc-mistakes-top > div:first-child { flex: 1 1 360px; min-width: 0; }
#finalCheckRoot .fc-mistakes-actions { display: flex; flex-wrap: wrap; gap: 10px; }
#finalCheckRoot .fc-mistakes-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; margin: 14px 0 12px; color: var(--ink-2); font-size: 12.5px; }
#finalCheckRoot .fc-mistakes-meta b { font-family: var(--font-mono); font-size: 12px; }
#finalCheckRoot .fc-clear-btn { margin-left: auto; color: var(--coral-deep); text-decoration: underline; text-underline-offset: 2px; }
#finalCheckRoot .fc-mistake-meta { margin: 6px 0 0; color: var(--muted); font-family: var(--font-mono); font-size: 9.5px; letter-spacing: 0.03em; text-transform: uppercase; }

#finalCheckRoot .fc-inline-link { color: var(--coral-deep); font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }

#finalCheckRoot .fc-cards { padding: 20px; }
#finalCheckRoot .fc-cards-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
#finalCheckRoot .fc-cards-modes { display: flex; flex-wrap: wrap; gap: 6px; }
#finalCheckRoot .fc-mode-btn { padding: 4px 10px; color: var(--ink); font-family: var(--font-mono); font-size: 9px; font-weight: 500; letter-spacing: 0.04em; text-transform: uppercase; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: 99px; cursor: pointer; }
#finalCheckRoot .fc-mode-btn.is-active { background: var(--sun); }
#finalCheckRoot .fc-mode-btn:disabled { opacity: 0.45; cursor: default; }
#finalCheckRoot .fc-cards-progress { color: var(--muted); font-family: var(--font-mono); font-size: 10px; letter-spacing: 0.05em; text-transform: uppercase; }
#finalCheckRoot .fc-cards-progress b { color: var(--ink); }
#finalCheckRoot .fc-card { margin-top: 14px; padding: 18px; background: var(--paper-2); border: 2px solid var(--ink); border-radius: var(--radius-lg); box-shadow: var(--pop); }
#finalCheckRoot .fc-card-tags { display: flex; flex-wrap: wrap; gap: 6px; }
#finalCheckRoot .fc-card-prompt { margin: 12px 0 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(20px, 2.4vw, 28px); letter-spacing: -0.02em; line-height: 1.12; }
#finalCheckRoot .fc-card-prompt:focus { outline: none; }
#finalCheckRoot .fc-card-answer { margin-top: 14px; padding-top: 12px; border-top: 1.5px dashed var(--line); }
#finalCheckRoot .fc-card-right { margin: 0; font-size: 14px; font-weight: 600; line-height: 1.4; }
#finalCheckRoot .fc-card-why { margin: 6px 0 0; color: var(--ink-2); font-size: 13px; line-height: 1.45; }
#finalCheckRoot .fc-card-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
#finalCheckRoot .fc-card-actions .btn { min-width: 130px; }
#finalCheckRoot .fc-card-hint { margin: 10px 0 0; color: var(--muted); font-size: 11px; }
#finalCheckRoot .fc-cards-done { padding: 24px 16px; text-align: center; }
#finalCheckRoot .fc-cards-done h2 { margin: 0; font-size: clamp(24px, 2.8vw, 34px); }
#finalCheckRoot .fc-cards-done p { max-width: 520px; margin: 8px auto 0; color: var(--ink-2); font-size: 13.5px; }
#finalCheckRoot .fc-cards-done .fc-card-actions { justify-content: center; }

.fc-flash { animation: fcFlash 1.8s ease; }
@keyframes fcFlash {
  0% { outline: 4px solid var(--sun); outline-offset: 4px; }
  70% { outline: 4px solid var(--sun); outline-offset: 4px; }
  100% { outline: 4px solid transparent; outline-offset: 4px; }
}

@media (max-width: 900px) {
  #finalCheckRoot .fc-start-grid { grid-template-columns: minmax(0, 1fr); }
  #finalCheckRoot .fc-cover-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; }
  #finalCheckRoot .fc-cover-list li { border-bottom: 0; }
}
@media (max-width: 620px) {
  #finalCheckRoot .fc-start,
  #finalCheckRoot .fc-quiz,
  #finalCheckRoot .fc-cards,
  #finalCheckRoot .fc-score-card,
  #finalCheckRoot .fc-topics,
  #finalCheckRoot .fc-missed,
  #finalCheckRoot .fc-mistakes { padding: 14px; }
  #finalCheckRoot .fc-mistakes-actions { width: 100%; }
  #finalCheckRoot .fc-mistakes-actions .btn { flex: 1 1 auto; }
  #finalCheckRoot .fc-card { padding: 14px; }
  #finalCheckRoot .fc-card-actions .btn { flex: 1 1 100%; }
  #finalCheckRoot .fc-options { grid-template-columns: minmax(0, 1fr); }
  #finalCheckRoot .fc-topic-row { grid-template-columns: minmax(0, 1fr) auto; }
  #finalCheckRoot .fc-topic-row .fc-review-btn { grid-column: 1 / -1; justify-self: start; }
  #finalCheckRoot .fc-score-badge { flex-direction: row; flex-wrap: wrap; gap: 4px 12px; width: 100%; padding: 10px 14px; }
  #finalCheckRoot .fc-score-num { font-size: 36px; }
  #finalCheckRoot .fc-score-best { margin: 0; padding: 0 0 0 10px; border-top: 0; border-left: 1.5px dashed var(--ink); }
  #finalCheckRoot .fc-hint { display: none; }
  #finalCheckRoot .fc-next-head .btn { width: 100%; }
  #finalCheckRoot .fc-quiz-foot { justify-content: flex-end; }
  #finalCheckRoot .fc-quiz-foot .btn { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  #finalCheckRoot .fc-bar span { transition: none; }
  .fc-flash { animation: none; outline: 4px solid var(--sun); outline-offset: 4px; }
}
`;

  function injectStyles() {
    if (document.getElementById('finalcheckStyles')) return;
    const style = document.createElement('style');
    style.id = 'finalcheckStyles';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  Lab.openFlashcards = openFlashcards;
  Lab.openWeakPractice = openWeakPractice;

  injectStyles();
  root.innerHTML =
    '<section class="hero">' +
      '<div class="hero-copy">' +
        '<p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> FINAL CHECK · MIXED QUIZ</p>' +
        '<h1 id="finalCheckTitle">Check what you know.<br><span class="highlight">Find what to review.</span></h1>' +
        '<p class="hero-sub">A short mixed quiz that draws ' + DRAW_SIZE + ' random questions from a pool of ' + QUESTIONS.length + ' that covers every tab and every study-guide line. Answer one at a time, see your score by topic, and jump straight to the sections you should review.</p>' +
      '</div>' +
    '</section>' +
    '<div id="fcBody"></div>';
  bodyEl = document.getElementById('fcBody');
  renderStart();
})();
