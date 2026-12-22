/* Swimmy Science — Plankton & Kelp Sorter quick tool
 * Four card-sort decks: plankton, plants & algae, kelp forest, microbes & HABs.
 * Renders into #sorterRoot and injects its own scoped styles.
 */
(function () {
  'use strict';

  const Lab = window.SwimmyScience;
  const root = document.getElementById('sorterRoot');
  if (!Lab || !root) {
    console.error('Swimmy Science: sorter could not start.');
    return;
  }

  const STYLE_ID = 'sorterStyles';
  const TAB_ID = 'sorter';

  /* ------------------------------------------------------------------ */
  /* Decks                                                              */
  /* ------------------------------------------------------------------ */

  const DECKS = [
    {
      id: 'plankton',
      kicker: 'DECK 1 · PLANKTON',
      name: 'Plankton',
      accent: '#17A6A0',
      desc: 'Sort phytoplankton from zooplankton, and holoplankton from meroplankton.',
      learn: {
        title: 'Plankton: drifters that run the food web',
        facts: [
          'Plankton are organisms that drift. They cannot swim strongly against a current.',
          'Phytoplankton are plant-like plankton that make food by photosynthesis: diatoms, dinoflagellates and cyanobacteria.',
          'Zooplankton are animal plankton: copepods, krill, jellyfish and many larvae.',
          'Phytoplankton make a large share of Earth\'s oxygen and are the base of the ocean food web.',
          'Holoplankton spend their whole life as plankton (copepods, krill, diatoms). Meroplankton spend only part of their life as plankton (crab, barnacle, fish and sea urchin larvae).'
        ],
        guide: 'Covers: what plankton is, phytoplankton vs zooplankton, holoplankton vs meroplankton, and examples of each.'
      },
      rounds: [
        {
          title: 'Phyto or zoo?',
          prompt: 'Is this plankton a plant-like producer or an animal consumer?',
          categories: [
            { id: 'phyto', label: 'Phytoplankton' },
            { id: 'zoo', label: 'Zooplankton' }
          ],
          cards: [
            { name: 'Diatom', answer: 'phyto', reason: 'A diatom is a single-celled alga with a glassy silica shell. It makes its own food by photosynthesis.' },
            { name: 'Dinoflagellate', answer: 'phyto', reason: 'A dinoflagellate is a plant-like protist that photosynthesizes. Some kinds cause red tides.' },
            { name: 'Cyanobacteria', answer: 'phyto', reason: 'Cyanobacteria are photosynthetic bacteria. They are among the oldest oxygen-makers on Earth.' },
            { name: 'Copepod', answer: 'zoo', reason: 'A copepod is a tiny crustacean that grazes on phytoplankton. It is key food for fish and whales.' },
            { name: 'Krill', answer: 'zoo', reason: 'Krill are small shrimp-like crustaceans that filter phytoplankton and are eaten by whales, fish and seabirds.' },
            { name: 'Jellyfish', answer: 'zoo', reason: 'A jellyfish is a drifting animal that stings and eats plankton with its tentacles.' }
          ]
        },
        {
          title: 'Holo or mero?',
          prompt: 'Does it spend its whole life as a drifter, or only part of its life?',
          categories: [
            { id: 'holo', label: 'Holoplankton' },
            { id: 'mero', label: 'Meroplankton' }
          ],
          cards: [
            { name: 'Copepod', answer: 'holo', reason: 'A copepod stays in the plankton for its whole life.' },
            { name: 'Krill', answer: 'holo', reason: 'Krill live their whole lives drifting in the water column.' },
            { name: 'Diatom', answer: 'holo', reason: 'A diatom is a single-celled alga that drifts for its whole life.' },
            { name: 'Jellyfish', answer: 'holo', reason: 'A jellyfish spends its whole life in the plankton, drifting and stinging.' },
            { name: 'Crab larva', answer: 'mero', reason: 'A crab drifts as a tiny larva, then settles and grows into a bottom-dwelling crab.' },
            { name: 'Barnacle larva', answer: 'mero', reason: 'A barnacle swims as a larva, then glues itself to rock and becomes a filter-feeding adult.' },
            { name: 'Fish larva', answer: 'mero', reason: 'A fish drifts as a larva, then grows into a strong-swimming fish.' },
            { name: 'Sea urchin larva', answer: 'mero', reason: 'A sea urchin larva drifts, then settles on the seafloor and becomes an urchin.' }
          ]
        }
      ]
    },
    {
      id: 'plants',
      kicker: 'DECK 2 · PLANTS & ALGAE',
      name: 'Plants & Algae',
      accent: '#3E9B57',
      desc: 'Tell algae from flowering plants, place marine plants, and match kelp parts to their jobs.',
      learn: {
        title: 'Algae vs marine flowering plants',
        facts: [
          'Algae are simple. They have no true roots, stems, leaves, flowers or seeds. Kelp is a giant brown alga.',
          'Marine flowering plants have true roots, stems, leaves, flowers and seeds.',
          'Seagrasses grow fully underwater (eelgrass, turtle grass). Mangroves are salt-tolerant trees with prop roots. Salt marsh grasses grow in protected estuaries and are flooded by tides.',
          'Kelp parts: the holdfast anchors (it is not a root), the stipe supports, the blade catches sunlight, the air bladder keeps blades near the surface, and the thallus is the whole body.'
        ],
        guide: 'Covers: the difference between algae and flowering plants; seagrasses, mangroves and salt marsh plants; the main parts of kelp and their functions.'
      },
      rounds: [
        {
          title: 'Alga or flowering plant?',
          prompt: 'Look for true roots, leaves, flowers and seeds. Is it an alga or a flowering plant?',
          categories: [
            { id: 'alga', label: 'Alga' },
            { id: 'plant', label: 'Flowering plant' }
          ],
          cards: [
            { name: 'Kelp', answer: 'alga', reason: 'Kelp is a giant brown alga. It has no true roots, stems, leaves, flowers or seeds.' },
            { name: 'Sea lettuce', answer: 'alga', reason: 'Sea lettuce is a green alga that grows as a thin, ruffled sheet. It has no true roots or leaves.' },
            { name: 'Eelgrass', answer: 'plant', reason: 'Eelgrass is a seagrass. It has true leaves and makes seeds, so it is a flowering plant.' },
            { name: 'Turtle grass', answer: 'plant', reason: 'Turtle grass is a seagrass that flowers underwater and makes seeds.' },
            { name: 'Red mangrove', answer: 'plant', reason: 'A red mangrove is a salt-tolerant tree with true roots, stems, leaves and seeds.' },
            { name: 'Salt marsh cordgrass', answer: 'plant', reason: 'Cordgrass is a true grass. It flowers and makes seeds in a salty marsh.' }
          ]
        },
        {
          title: 'Where does it live?',
          prompt: 'Where does this marine flowering plant grow?',
          categories: [
            { id: 'seagrass', label: 'Seagrass' },
            { id: 'mangrove', label: 'Mangrove' },
            { id: 'marsh', label: 'Salt marsh' }
          ],
          cards: [
            { name: 'Eelgrass', answer: 'seagrass', reason: 'Seagrasses such as eelgrass grow fully underwater in shallow coastal water.' },
            { name: 'Turtle grass', answer: 'seagrass', reason: 'Turtle grass forms underwater meadows in warm, shallow water.' },
            { name: 'Red mangrove', answer: 'mangrove', reason: 'Mangroves are salt-tolerant trees on tropical coasts. Prop roots hold them in soft mud.' },
            { name: 'Cordgrass', answer: 'marsh', reason: 'Salt marsh grasses grow in protected, soft-sediment estuaries. They flood at high tide and dry at low tide.' }
          ]
        },
        {
          title: 'Name the kelp part',
          prompt: 'Which part of the kelp is described?',
          categories: [
            { id: 'holdfast', label: 'Holdfast' },
            { id: 'stipe', label: 'Stipe' },
            { id: 'blade', label: 'Blade' },
            { id: 'airbladder', label: 'Air bladder' },
            { id: 'thallus', label: 'Thallus' }
          ],
          cards: [
            { name: 'It anchors the kelp to rock. It is not a root.', answer: 'holdfast', reason: 'The holdfast anchors the alga to rock. Unlike a root, it does not take in water and minerals.' },
            { name: 'Stem-like part that holds the blades up toward the light.', answer: 'stipe', reason: 'The stipe is a flexible, stem-like support for the blades.' },
            { name: 'Leaf-like part where photosynthesis happens.', answer: 'blade', reason: 'The blade is leaf-like. It catches sunlight for photosynthesis.' },
            { name: 'Gas-filled bubble that keeps blades near the sunlit surface.', answer: 'airbladder', reason: 'The air bladder is filled with gas. It keeps the blades floating near the surface where sunlight is strong.' },
            { name: 'The whole body of the alga.', answer: 'thallus', reason: 'The thallus is the whole body of an alga: holdfast, stipe and blades together.' }
          ]
        }
      ]
    },
    {
      id: 'kelpforest',
      kicker: 'DECK 3 · KELP FOREST',
      name: 'Kelp Forest',
      accent: '#C98A00',
      desc: 'Who eats kelp, who hides in it, and how otters, urchins and kelp form a trophic cascade.',
      learn: {
        title: 'Kelp forests: food, shelter and a trophic cascade',
        facts: [
          'Kelp forests give food and shelter. Sea urchins, abalone and kelp snails eat kelp. Fish, crabs, harbor seals and sea otters use kelp to hide or rest.',
          'Sea otters wrap themselves in kelp so they do not drift away. They eat sea urchins, not kelp.',
          'Trophic cascade: sea otters eat sea urchins; sea urchins eat kelp. Remove the otters and urchins boom, overgraze the kelp and make an urchin barren. When otters return, kelp recovers.',
          'Sea otters are a keystone predator in the kelp forest.'
        ],
        guide: 'Covers: organisms that live in kelp forests, how each one uses kelp, trophic cascade, and the role of sea otters.',
        note: 'The exact kelp-forest organism list can differ by class. Check your class notes for the examples your teacher used.',
        flag: true
      },
      rounds: [
        {
          title: 'Food or shelter?',
          prompt: 'Does this organism eat kelp, or use kelp for shelter and rest?',
          categories: [
            { id: 'food', label: 'Eats kelp' },
            { id: 'shelter', label: 'Uses kelp for shelter' }
          ],
          cards: [
            { name: 'Sea urchin', answer: 'food', reason: 'Sea urchins graze on kelp holdfasts and blades. Too many urchins strip a kelp forest bare.' },
            { name: 'Abalone', answer: 'food', reason: 'Abalone are shelled snails that graze on kelp and other algae.' },
            { name: 'Kelp snail', answer: 'food', reason: 'Kelp snails graze on kelp blades.' },
            { name: 'Sea otter', answer: 'shelter', reason: 'Sea otters wrap themselves in kelp so they do not drift away while resting. Their food is sea urchins, not kelp.' },
            { name: 'Kelp bass', answer: 'shelter', reason: 'Kelp bass hide among kelp blades to ambush prey and avoid larger predators.' },
            { name: 'Rockfish', answer: 'shelter', reason: 'Rockfish use the kelp forest as a safe hiding place.' },
            { name: 'Kelp crab', answer: 'shelter', reason: 'Kelp crabs climb on kelp to hide from predators and look for food.' },
            { name: 'Harbor seal', answer: 'shelter', reason: 'Harbor seals rest and forage around the kelp canopy.' }
          ]
        },
        {
          title: 'Who eats whom?',
          prompt: 'Pick the role in the kelp forest cascade.',
          categories: [
            { id: 'otter', label: 'Sea otter' },
            { id: 'urchin', label: 'Sea urchin' },
            { id: 'kelp', label: 'Kelp' }
          ],
          cards: [
            { name: 'Eats sea urchins and keeps urchin numbers down.', answer: 'otter', reason: 'Sea otters eat sea urchins. This lets kelp grow thick and tall.' },
            { name: 'Eats kelp holdfasts and blades. Too many make an urchin barren.', answer: 'urchin', reason: 'Sea urchins graze on kelp. When otters are missing, urchins overgraze the kelp.' },
            { name: 'Grows into a dense forest when urchins are kept in check.', answer: 'kelp', reason: 'Kelp grows into a dense forest when urchins do not overgraze it.' },
            { name: 'People hunted this animal for its fur. Without it, urchins overgrazed kelp.', answer: 'otter', reason: 'Sea otters were hunted in the past. Their loss caused urchin barrens along the coast.' }
          ]
        },
        {
          title: 'Predict the cascade',
          prompt: 'Use the otter-urchin-kelp cascade to predict what happens next.',
          categories: [
            { id: 'barren', label: 'Urchins boom, kelp shrinks' },
            { id: 'recover', label: 'Urchins fall, kelp recovers' },
            { id: 'same', label: 'No change' }
          ],
          cards: [
            { name: 'What happens when sea otters disappear from a kelp forest?', answer: 'barren', reason: 'Without sea otters, sea urchins boom and overgraze kelp. The forest becomes an urchin barren.' },
            { name: 'What happens when sea otters return to an urchin barren?', answer: 'recover', reason: 'Otters eat urchins, urchin numbers fall, and kelp forests recover.' },
            { name: 'What happens when sea otters stay common and healthy?', answer: 'recover', reason: 'Otters keep urchins in check, so kelp stays thick and healthy.' }
          ]
        }
      ]
    },
    {
      id: 'microbes',
      kicker: 'DECK 4 · MICROBES & HABs',
      name: 'Microbes & HABs',
      accent: '#FF5E3A',
      desc: 'Name the microbe, spot harmful algal bloom conditions, and link red tide to its toxins.',
      learn: {
        title: 'Microbes, harmful algal blooms and red tide',
        facts: [
          'Microbes: amoeba (protozoan that moves with pseudopods), algae (plant-like protist), copepod (tiny crustacean), paramecium (ciliate protozoan), bacteria (single-celled, no nucleus), virus (non-living, needs a host), water flea (Daphnia, tiny crustacean).',
          'Harmful algal blooms (HABs) need warm water, sunlight, nutrients (fertilizer and sewage runoff) and calm water. They are fast growths of phytoplankton, often dinoflagellates.',
          'Red tide is a bloom of Karenia brevis. The water looks reddish-brown. Its toxin is brevetoxin.',
          'HABs harm animals with toxins and by robbing oxygen: when the bloom dies, decomposers use up dissolved oxygen. Dense algae can also clog gills and block sunlight.',
          'Phytoplankton benefits: they make oxygen, feed the food web and take in carbon dioxide. Drawbacks: HABs and oxygen loss when blooms die and decay.',
          'Other HAB toxins: saxitoxin (paralytic shellfish poisoning) and domoic acid (amnesic shellfish poisoning).'
        ],
        guide: 'Covers: microbes (amoeba, algae, copepod, paramecium, bacteria, virus, water flea); phytoplankton; harmful algal blooms; red tide and its toxins.',
        note: 'Brevetoxin is the Florida red tide (Karenia brevis) toxin. Saxitoxin and domoic acid come from other HAB species. Check your class notes for the exact toxin list your teacher gave.',
        flag: true
      },
      rounds: [
        {
          title: 'Name that microbe',
          prompt: 'Read the description. Which microbe is it?',
          categories: [
            { id: 'amoeba', label: 'Amoeba' },
            { id: 'algae', label: 'Algae' },
            { id: 'copepod', label: 'Copepod' },
            { id: 'paramecium', label: 'Paramecium' },
            { id: 'bacteria', label: 'Bacteria' },
            { id: 'virus', label: 'Virus' },
            { id: 'waterflea', label: 'Water flea' }
          ],
          cards: [
            { name: 'Single-celled protozoan that moves by pushing out pseudopods (false feet) and surrounds its food.', answer: 'amoeba', reason: 'Amoebas move and feed with pseudopods. They surround prey and take it in.' },
            { name: 'Plant-like protist that makes its own food by photosynthesis.', answer: 'algae', reason: 'Algae are plant-like protists. They photosynthesize but have no true roots, stems or leaves.' },
            { name: 'Tiny crustacean zooplankton with a teardrop body and long antennae.', answer: 'copepod', reason: 'Copepods are tiny crustaceans. They use long antennae to sense the water and to swim.' },
            { name: 'Protozoan covered in tiny hairlike cilia that beat to swim and sweep in food.', answer: 'paramecium', reason: 'A paramecium is covered in cilia. The cilia beat to move it and sweep food into its mouth groove.' },
            { name: 'Single-celled prokaryote with no nucleus. Some cause disease; some decompose dead matter.', answer: 'bacteria', reason: 'Bacteria are single-celled organisms without a nucleus. They are prokaryotes.' },
            { name: 'Non-living infectious particle that can only reproduce inside a living host cell.', answer: 'virus', reason: 'A virus is not a cell and is not alive on its own. It must use a living host to reproduce.' },
            { name: 'Small crustacean, Daphnia, that swims with jerky jumps. Also called the water flea.', answer: 'waterflea', reason: 'Water fleas (Daphnia) are tiny crustaceans. They swim with jerky jumps and filter food with their legs.' }
          ]
        },
        {
          title: 'HAB conditions',
          prompt: 'Which conditions help a harmful algal bloom (HAB)?',
          categories: [
            { id: 'hab', label: 'Helps a HAB' },
            { id: 'no', label: 'Does not help' }
          ],
          cards: [
            { name: 'Warm water', answer: 'hab', reason: 'Warm water speeds up phytoplankton growth.' },
            { name: 'Plenty of sunlight', answer: 'hab', reason: 'Sunlight powers photosynthesis, so algae can grow fast.' },
            { name: 'Fertilizer and sewage runoff', answer: 'hab', reason: 'Runoff adds nutrients such as nitrogen and phosphorus, which feed the algae.' },
            { name: 'Calm, slow-moving water', answer: 'hab', reason: 'Still water lets algae gather near the sunlit surface.' },
            { name: 'Freezing cold water', answer: 'no', reason: 'Cold slows the growth of most bloom-forming algae.' },
            { name: 'Fast, clear, nutrient-poor water', answer: 'no', reason: 'Blooms need nutrients. Fast water spreads the cells and mixes in oxygen.' }
          ]
        },
        {
          title: 'Red tide and toxins',
          prompt: 'Pick the best answer for each question.',
          categories: [],
          cards: [
            {
              name: 'What is red tide?',
              answer: 'a',
              options: [
                { id: 'a', label: 'A bloom of dinoflagellates' },
                { id: 'b', label: 'A bloom of green seaweed' },
                { id: 'c', label: 'A bloom of krill' }
              ],
              reason: 'Red tide is a bloom of dinoflagellates, often Karenia brevis. Dense cells turn the water reddish-brown.'
            },
            {
              name: 'Why do HABs harm marine animals?',
              answer: 'a',
              options: [
                { id: 'a', label: 'Toxins and lost oxygen' },
                { id: 'b', label: 'They make the sea saltier' },
                { id: 'c', label: 'They cause high tides' }
              ],
              reason: 'Bloom species make toxins. When the bloom dies, decomposers use up oxygen in the water. Dense algae can also clog gills and block sunlight.'
            },
            {
              name: 'Which toxin is linked to Florida red tide (Karenia brevis)?',
              answer: 'brevetoxin',
              options: [
                { id: 'brevetoxin', label: 'Brevetoxin' },
                { id: 'saxitoxin', label: 'Saxitoxin' },
                { id: 'domoic', label: 'Domoic acid' }
              ],
              reason: 'Karenia brevis makes brevetoxin. It can kill fish and harm people who eat contaminated shellfish.'
            },
            {
              name: 'Which toxin causes paralytic shellfish poisoning?',
              answer: 'saxitoxin',
              options: [
                { id: 'saxitoxin', label: 'Saxitoxin' },
                { id: 'brevetoxin', label: 'Brevetoxin' },
                { id: 'domoic', label: 'Domoic acid' }
              ],
              reason: 'Saxitoxin is made by Alexandrium dinoflagellates. It blocks nerve signals and causes paralytic shellfish poisoning.'
            },
            {
              name: 'Which toxin causes amnesic shellfish poisoning?',
              answer: 'domoic',
              options: [
                { id: 'domoic', label: 'Domoic acid' },
                { id: 'saxitoxin', label: 'Saxitoxin' },
                { id: 'brevetoxin', label: 'Brevetoxin' }
              ],
              reason: 'Domoic acid is made by some Pseudo-nitzschia diatoms. It damages memory, causing amnesic shellfish poisoning.'
            },
            {
              name: 'How does red tide water look different from normal ocean water?',
              answer: 'a',
              options: [
                { id: 'a', label: 'Reddish-brown from dense algae' },
                { id: 'b', label: 'Crystal clear and pale blue' },
                { id: 'c', label: 'Milky white from salt' }
              ],
              reason: 'Dense Karenia brevis cells contain reddish-brown pigments, so the water looks like rust. Normal ocean water is usually blue-green.'
            },
            {
              name: 'Which is a benefit of phytoplankton?',
              answer: 'a',
              options: [
                { id: 'a', label: 'They make oxygen and feed the food web' },
                { id: 'b', label: 'They cause the tides' },
                { id: 'c', label: 'They add salt to the sea' }
              ],
              reason: 'Phytoplankton produce a large share of Earth\'s oxygen and are the base of the marine food web.'
            }
          ]
        }
      ]
    }
  ];

  const DECK_BY_ID = {};
  DECKS.forEach(function (deck) { DECK_BY_ID[deck.id] = deck; });

  /* ------------------------------------------------------------------ */
  /* Styles                                                             */
  /* ------------------------------------------------------------------ */

  const CSS = `
#sorterRoot { --sorter-accent: #17A6A0; }
#sorterRoot .sorter-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 344px;
  gap: 14px;
  align-items: start;
}
#sorterRoot .sorter-main { min-width: 0; }
#sorterRoot .sorter-side { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
#sorterRoot .sorter-stage { display: flex; flex-direction: column; min-height: 540px; padding: 18px; }
#sorterRoot .sorter-runhead,
#sorterRoot .sorter-picker-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
#sorterRoot .sorter-picker-head h2,
#sorterRoot .sorter-runhead h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(20px, 2.3vw, 28px);
  font-weight: 400;
  letter-spacing: -0.025em;
  line-height: 1.05;
}
#sorterRoot .sorter-runhead .text-btn { flex: 0 0 auto; white-space: nowrap; }
#sorterRoot .sorter-progress-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
#sorterRoot .sorter-bar {
  height: 10px;
  margin-top: 5px;
  overflow: hidden;
  background: var(--paper);
  border: 1.5px solid var(--ink);
  border-radius: 99px;
}
#sorterRoot .sorter-bar span {
  display: block;
  height: 100%;
  background: var(--sorter-accent);
  border-right: 1.5px solid var(--ink);
  border-radius: 99px;
  transition: width 0.22s ease;
}
#sorterRoot .sorter-prompt {
  margin: 14px 0 0;
  color: var(--ink-2);
  font-size: 12.5px;
  font-weight: 600;
}
#sorterRoot .sorter-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 170px;
  margin-top: 10px;
  padding: 20px 16px 18px;
  text-align: center;
  background: var(--paper-2);
  border: 2px solid var(--ink);
  border-radius: 16px;
  box-shadow: var(--pop);
}
#sorterRoot .sorter-card-tag {
  padding: 2px 8px;
  color: #FFF8EA;
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 500;
  letter-spacing: 0.1em;
  background: var(--sorter-accent);
  border: 1.5px solid var(--ink);
  border-radius: 99px;
}
#sorterRoot .sorter-card-name {
  max-width: 640px;
  font-family: var(--font-display);
  font-size: clamp(22px, 2.6vw, 32px);
  font-weight: 400;
  letter-spacing: -0.025em;
  line-height: 1.08;
  text-wrap: balance;
}
#sorterRoot .sorter-card.is-long .sorter-card-name {
  font-family: var(--font-ui);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.35;
}
#sorterRoot .sorter-cats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 8px;
  margin-top: 12px;
}
#sorterRoot .sorter-cat {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 52px;
  padding: 9px 12px;
  color: var(--ink);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
  text-align: left;
  background: var(--card);
  border: 2px solid var(--ink);
  border-radius: 13px;
  box-shadow: var(--pop-sm);
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.12s ease;
}
#sorterRoot .sorter-cat:hover:not(:disabled) {
  transform: translate(-1px, -1px);
  box-shadow: 4px 4px 0 var(--ink);
}
#sorterRoot .sorter-cat:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow: 1px 1px 0 var(--ink);
}
#sorterRoot .sorter-cat:disabled { cursor: default; }
#sorterRoot .sorter-cat-key {
  display: inline-grid;
  place-items: center;
  flex: 0 0 22px;
  width: 22px;
  height: 22px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  background: var(--paper);
  border: 1.5px solid var(--ink);
  border-radius: 6px;
}
#sorterRoot .sorter-cat.is-correct { background: var(--kelp-soft); }
#sorterRoot .sorter-cat.is-correct .sorter-cat-key { color: #FFF8EA; background: var(--kelp); }
#sorterRoot .sorter-cat.is-wrong { background: var(--coral-soft); }
#sorterRoot .sorter-cat.is-wrong .sorter-cat-key { color: #FFF8EA; background: var(--coral); }
#sorterRoot .sorter-cat.is-muted { opacity: 0.45; box-shadow: none; }
#sorterRoot .sorter-feedback {
  margin-top: 13px;
  padding: 12px 13px;
  background: var(--kelp-soft);
  border: 1.5px solid var(--ink);
  border-radius: 13px;
}
#sorterRoot .sorter-feedback.is-bad { background: var(--coral-soft); }
#sorterRoot .sorter-feedback-title { font-size: 13.5px; font-weight: 700; }
#sorterRoot .sorter-feedback-reason {
  margin: 5px 0 0;
  color: var(--ink-2);
  font-size: 12.5px;
  line-height: 1.45;
}
#sorterRoot .sorter-feedback .btn { margin-top: 10px; min-height: 40px; padding: 8px 14px; font-size: 13px; }
#sorterRoot .sorter-hint { margin: 12px 0 0; color: var(--muted); font-size: 11.5px; }
#sorterRoot .sorter-finish {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 4px;
}
#sorterRoot .sorter-finish h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(24px, 3vw, 36px);
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.04;
}
#sorterRoot .sorter-finish-sub { margin: 0; max-width: 560px; color: var(--ink-2); font-size: 12.5px; line-height: 1.45; }
#sorterRoot .sorter-done-score {
  margin-top: 4px;
  font-family: var(--font-display);
  font-size: 56px;
  letter-spacing: -0.04em;
  line-height: 1;
}
#sorterRoot .sorter-done-score small {
  margin-left: 5px;
  color: var(--muted);
  font-family: var(--font-ui);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0;
}
#sorterRoot .sorter-finish-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
#sorterRoot .sorter-newbest {
  display: inline-block;
  padding: 3px 9px;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.08em;
  background: var(--sun);
  border: 1.5px solid var(--ink);
  border-radius: 99px;
}
#sorterRoot .sorter-newbest.is-kept { background: var(--lagoon-soft); }
#sorterRoot .sorter-deck-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
}
#sorterRoot .sorter-deck-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 12px;
  background: var(--paper-2);
  border: 2px solid var(--ink);
  border-top: 6px solid var(--deck-accent, var(--lagoon));
  border-radius: 14px;
  box-shadow: var(--pop-sm);
}
#sorterRoot .sorter-deck-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
#sorterRoot .sorter-deck-kicker {
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 500;
  letter-spacing: 0.09em;
}
#sorterRoot .sorter-deck-badge {
  padding: 2px 6px;
  font-family: var(--font-mono);
  font-size: 8px;
  font-weight: 500;
  white-space: nowrap;
  background: var(--card);
  border: 1.5px solid var(--ink);
  border-radius: 99px;
}
#sorterRoot .sorter-deck-card h3 {
  margin: 2px 0 0;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.1;
}
#sorterRoot .sorter-deck-desc { margin: 0; color: var(--ink-2); font-size: 11.5px; line-height: 1.4; }
#sorterRoot .sorter-deck-meta {
  margin: 0;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 9px;
  line-height: 1.45;
}
#sorterRoot .sorter-deck-best { margin: 0; color: var(--ink-2); font-size: 10.5px; font-weight: 600; }
#sorterRoot .sorter-deck-card .btn { margin-top: auto; min-height: 38px; padding: 7px 11px; font-size: 12px; }
#sorterRoot .sorter-side .panel { padding: 15px; }
#sorterRoot .sorter-side .panel h2 { font-size: 19px; }
#sorterRoot .sorter-side .panel h3 { font-size: 16px; line-height: 1.15; }
#sorterRoot .sorter-side-note { margin: 8px 0 0; color: var(--ink-2); font-size: 11.5px; line-height: 1.4; }
#sorterRoot .sorter-best-list { display: flex; flex-direction: column; margin: 10px 0 0; padding: 0; list-style: none; }
#sorterRoot .sorter-best-list li {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 0;
  font-size: 12px;
  border-bottom: 1px dashed var(--line);
}
#sorterRoot .sorter-best-list b { font-family: var(--font-mono); font-size: 11.5px; }
#sorterRoot .sorter-clear-btn { margin-top: 10px; }
#sorterRoot .sorter-score-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
  margin-top: 10px;
}
#sorterRoot .sorter-score-cell {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 8px 9px;
  background: var(--paper-2);
  border: 1.5px solid var(--line);
  border-radius: 11px;
}
#sorterRoot .sorter-score-cell span {
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
#sorterRoot .sorter-score-cell b {
  font-family: var(--font-display);
  font-size: 19px;
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.15;
}
#sorterRoot .sorter-side-best {
  margin: 10px 0 0;
  padding: 8px 9px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.35;
  background: var(--sun-soft);
  border: 1.5px solid var(--ink);
  border-radius: 10px;
}
#sorterRoot .sorter-learn-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 9px 0 0;
  padding: 0 0 0 16px;
  color: var(--ink-2);
  font-size: 11.5px;
  line-height: 1.45;
}
#sorterRoot .sorter-learn-note {
  margin: 10px 0 0;
  padding: 8px 9px;
  color: var(--ink-2);
  font-size: 10.5px;
  line-height: 1.4;
  background: var(--paper-2);
  border: 1.5px solid var(--line);
  border-radius: 10px;
}
#sorterRoot .sorter-learn-note.is-flag { background: var(--coral-soft); border-color: var(--ink); }
#sorterRoot .sorter-learn-note b { color: var(--ink); }
@media (max-width: 980px) {
  #sorterRoot .sorter-layout { grid-template-columns: minmax(0, 1fr); }
  #sorterRoot .sorter-stage { min-height: 0; }
}
@media (max-width: 620px) {
  #sorterRoot .sorter-stage { padding: 14px; }
  #sorterRoot .sorter-deck-grid { grid-template-columns: minmax(0, 1fr); }
  #sorterRoot .sorter-cats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
  #sorterRoot .sorter-cat { min-height: 48px; padding: 8px 9px; font-size: 12px; }
  #sorterRoot .sorter-card { min-height: 140px; padding: 16px 12px 14px; }
  #sorterRoot .sorter-card-name { font-size: 24px; }
  #sorterRoot .sorter-card.is-long .sorter-card-name { font-size: 15px; }
  #sorterRoot .sorter-done-score { font-size: 44px; }
}
@media (prefers-reduced-motion: reduce) {
  #sorterRoot .sorter-bar span { transition: none; }
}
`;

  /* ------------------------------------------------------------------ */
  /* State + storage                                                    */
  /* ------------------------------------------------------------------ */

  let bests = {};
  let stageEl = null;
  let scoreEl = null;
  let learnEl = null;
  let liveEl = null;

  const state = {
    deckId: null,
    phase: 'choose', // choose | playing | feedback | roundDone | done
    roundIndex: 0,
    cards: [],
    cardIndex: 0,
    correct: 0,
    answered: 0,
    total: 0,
    streak: 0,
    maxStreak: 0,
    last: null,
    newBest: false,
    focusSel: null
  };

  function loadAllBests() {
    const raw = Lab.lsGet(Lab.KEYS.toolsBests, {});
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  }

  function loadSorterBests() {
    const all = loadAllBests();
    const mine = all.sorter;
    if (!mine || typeof mine !== 'object' || !mine.decks || typeof mine.decks !== 'object') return {};
    const out = {};
    Object.keys(mine.decks).forEach(function (id) {
      const rec = mine.decks[id];
      if (rec && typeof rec === 'object' && isFinite(rec.correct) && isFinite(rec.total) && rec.total > 0) out[id] = rec;
    });
    return out;
  }

  function saveDeckBest(deckId, record) {
    const all = loadAllBests();
    const mine = all.sorter && typeof all.sorter === 'object' ? all.sorter : {};
    const decks = mine.decks && typeof mine.decks === 'object' ? mine.decks : {};
    decks[deckId] = record;
    mine.decks = decks;
    mine.updatedAt = new Date().toISOString();
    all.sorter = mine;
    Lab.lsSet(Lab.KEYS.toolsBests, all);
  }

  function clearAllBests() {
    if (!window.confirm('Clear the Plankton & Kelp Sorter bests on this device?')) return;
    const all = loadAllBests();
    if (all.sorter) {
      delete all.sorter;
      Lab.lsSet(Lab.KEYS.toolsBests, all);
    }
    bests = {};
    render();
  }

  /* ------------------------------------------------------------------ */
  /* Helpers                                                            */
  /* ------------------------------------------------------------------ */

  function shuffle(items) {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function deckCardCount(deck) {
    let n = 0;
    deck.rounds.forEach(function (r) { n += r.cards.length; });
    return n;
  }

  function activeOptions(round, card) {
    if (card && Array.isArray(card.options) && card.options.length) return card.options;
    return round.categories || [];
  }

  function bestLine(deck) {
    const b = bests[deck.id];
    if (!b || !b.total) return 'No saved best yet.';
    const pct = Math.round((b.correct / b.total) * 100);
    return 'Best: ' + b.correct + ' / ' + b.total + ' (' + pct + '%) · best streak ' + (b.streak || 0);
  }

  function activeDeck() {
    return state.deckId ? DECK_BY_ID[state.deckId] : null;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  /* ------------------------------------------------------------------ */
  /* Actions                                                            */
  /* ------------------------------------------------------------------ */

  function showPicker() {
    state.deckId = null;
    state.phase = 'choose';
    state.cards = [];
    state.cardIndex = 0;
    state.roundIndex = 0;
    state.last = null;
    state.newBest = false;
    state.focusSel = null;
    render();
  }

  function startDeck(deckId) {
    const deck = DECK_BY_ID[deckId];
    if (!deck) return;
    state.deckId = deck.id;
    state.roundIndex = 0;
    state.correct = 0;
    state.answered = 0;
    state.streak = 0;
    state.maxStreak = 0;
    state.last = null;
    state.newBest = false;
    state.total = deckCardCount(deck);
    loadRound(0);
  }

  function loadRound(roundIndex) {
    const deck = activeDeck();
    if (!deck || !deck.rounds[roundIndex]) return;
    state.roundIndex = roundIndex;
    state.cards = shuffle(deck.rounds[roundIndex].cards);
    state.cardIndex = 0;
    state.last = null;
    state.phase = 'playing';
    state.focusSel = '[data-action="answer"]';
    render();
  }

  function answer(catId) {
    if (state.phase !== 'playing') return;
    const deck = activeDeck();
    if (!deck) return;
    const round = deck.rounds[state.roundIndex];
    const card = state.cards[state.cardIndex];
    if (!card) return;
    const opts = activeOptions(round, card);
    const chosen = opts.filter(function (o) { return o.id === catId; })[0];
    if (!chosen) return;
    const correct = card.answer === catId;
    let line = 'sorter-plankton';
    if (deck.id === 'plants') line = state.roundIndex === 2 ? 'sorter-kelp-parts' : 'sorter-plants';
    else if (deck.id === 'kelpforest') line = 'sorter-kelp-forest';
    else if (deck.id === 'microbes') line = state.roundIndex === 0 ? 'sorter-microbes' : 'sorter-hab';
    if (Lab && Lab.recordAnswer) Lab.recordAnswer(line, correct);
    state.last = { card: card, chosenId: catId, correct: correct };
    state.answered += 1;
    if (correct) {
      state.correct += 1;
      state.streak += 1;
      if (state.streak > state.maxStreak) state.maxStreak = state.streak;
    } else {
      state.streak = 0;
    }
    state.phase = 'feedback';
    state.focusSel = '[data-action="next"]';
    if (liveEl) {
      const correctOpt = opts.filter(function (o) { return o.id === card.answer; })[0];
      const correctLabel = correctOpt ? correctOpt.label : card.answer;
      liveEl.textContent = (correct ? 'Correct. ' : 'Not quite. The answer is ' + correctLabel + '. ') + card.reason;
    }
    render();
  }

  function nextCard() {
    if (state.phase !== 'feedback') return;
    const deck = activeDeck();
    if (!deck) return;
    if (state.cardIndex + 1 < state.cards.length) {
      state.cardIndex += 1;
      state.phase = 'playing';
      state.last = null;
      state.focusSel = '[data-action="answer"]';
      render();
      return;
    }
    // End of round.
    Lab.markVisited(TAB_ID);
    if (state.roundIndex + 1 < deck.rounds.length) {
      state.phase = 'roundDone';
      state.focusSel = '[data-action="next-round"]';
      render();
    } else {
      finishDeck(deck);
    }
  }

  function finishDeck(deck) {
    const total = state.total || deckCardCount(deck);
    const prev = bests[deck.id];
    const better = !prev
      || state.correct > prev.correct
      || (state.correct === prev.correct && state.maxStreak > (prev.streak || 0));
    if (better) {
      const rec = {
        correct: state.correct,
        total: total,
        streak: state.maxStreak,
        at: new Date().toISOString()
      };
      bests[deck.id] = rec;
      saveDeckBest(deck.id, rec);
    }
    state.newBest = !!better;
    state.phase = 'done';
    state.focusSel = '[data-action="replay"]';
    Lab.markVisited(TAB_ID);
    if (liveEl) {
      const pct = total ? Math.round((state.correct / total) * 100) : 0;
      liveEl.textContent = 'Deck complete. ' + state.correct + ' of ' + total + ' correct, ' + pct + ' percent. Best streak ' + state.maxStreak + '.';
    }
    render();
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                          */
  /* ------------------------------------------------------------------ */

  function render() {
    const deck = activeDeck();
    root.style.setProperty('--sorter-accent', deck ? deck.accent : '#17A6A0');
    if (stageEl) stageEl.innerHTML = renderStage(deck);
    if (scoreEl) scoreEl.innerHTML = renderScore(deck);
    if (learnEl) learnEl.innerHTML = renderLearn(deck);
    applyFocus();
  }

  function renderStage(deck) {
    if (state.phase === 'choose' || !deck) return renderPicker();
    const round = deck.rounds[state.roundIndex];
    if (state.phase === 'roundDone') return renderRoundDone(deck);
    if (state.phase === 'done') return renderDone(deck);
    return renderCard(deck, round);
  }

  function renderPicker() {
    const cards = DECKS.map(function (deck) {
      const total = deckCardCount(deck);
      const b = bests[deck.id];
      const pct = b && b.total ? Math.round((b.correct / b.total) * 100) : null;
      return `
        <article class="sorter-deck-card" style="--deck-accent:${deck.accent}">
          <div class="sorter-deck-top">
            <span class="sorter-deck-kicker">${deck.kicker}</span>
            <span class="sorter-deck-badge">${total} cards · ${deck.rounds.length} round${deck.rounds.length === 1 ? '' : 's'}</span>
          </div>
          <h3>${deck.name}</h3>
          <p class="sorter-deck-desc">${deck.desc}</p>
          <p class="sorter-deck-meta">${deck.rounds.map(function (r) { return r.title; }).join(' · ')}</p>
          <p class="sorter-deck-best">${b && b.total ? 'Best: ' + b.correct + '/' + b.total + ' (' + pct + '%) · streak ' + (b.streak || 0) : 'No saved best yet.'}</p>
          <button type="button" class="btn btn-primary" data-action="pick-deck" data-deck="${deck.id}">Start deck</button>
        </article>`;
    }).join('');

    return `
      <div class="sorter-picker-head">
        <div>
          <p class="panel-kicker">PICK A DECK</p>
          <h2>Four decks. One card at a time.</h2>
        </div>
      </div>
      <p class="sorter-hint">Tap <b>Start deck</b>. Read the card, then pick the group that fits. Every answer gives a short reason, so a miss still teaches you.</p>
      <div class="sorter-deck-grid">${cards}</div>`;
  }

  function renderCard(deck, round) {
    const card = state.cards[state.cardIndex];
    if (!card) return '';
    const opts = activeOptions(round, card);
    const feedback = state.phase === 'feedback' && state.last;
    const correctOpt = opts.filter(function (o) { return o.id === card.answer; })[0];
    const correctLabel = correctOpt ? correctOpt.label : card.answer;
    const chosenOpt = feedback ? opts.filter(function (o) { return o.id === state.last.chosenId; })[0] : null;

    const progressPct = state.total ? Math.min(100, Math.round((state.answered / state.total) * 100)) : 0;
    const roundCardLabel = 'Round ' + (state.roundIndex + 1) + ' of ' + deck.rounds.length + ' · Card ' + (state.cardIndex + 1) + ' of ' + state.cards.length;

    const catButtons = opts.map(function (opt, i) {
      let cls = 'sorter-cat';
      let suffix = '';
      if (feedback) {
        if (opt.id === card.answer) {
          cls += ' is-correct';
          suffix = ' <span aria-hidden="true">✓</span>';
        } else if (opt.id === state.last.chosenId) {
          cls += ' is-wrong';
          suffix = ' <span aria-hidden="true">✗</span>';
        } else {
          cls += ' is-muted';
        }
      }
      return '<button type="button" class="' + cls + '" data-action="answer" data-cat="' + opt.id + '"' + (feedback ? ' disabled' : '') + '>'
        + '<span class="sorter-cat-key" aria-hidden="true">' + (i + 1) + '</span>'
        + '<span>' + opt.label + '</span>' + suffix + '</button>';
    }).join('');

    let below = '';
    if (feedback) {
      const isLast = state.cardIndex + 1 >= state.cards.length;
      const nextLabel = !isLast
        ? 'Next card'
        : (state.roundIndex + 1 < deck.rounds.length ? 'Finish round' : 'See your score');
      let title;
      if (feedback.correct) {
        title = 'Correct! ' + correctLabel + '.';
      } else {
        title = 'Not quite. The answer is ' + correctLabel + (chosenOpt ? ' (you picked ' + chosenOpt.label + ')' : '') + '.';
      }
      below = `
        <div class="sorter-feedback ${feedback.correct ? 'is-ok' : 'is-bad'}" role="status">
          <div class="sorter-feedback-title">${title}</div>
          <p class="sorter-feedback-reason">${card.reason}</p>
          <button type="button" class="btn btn-primary" data-action="next">${nextLabel}</button>
        </div>`;
    } else {
      below = '<p class="sorter-hint">Tap a group above, or press its number key (1–' + opts.length + ').</p>';
    }

    return `
      <div class="sorter-runhead">
        <div>
          <p class="panel-kicker">${deck.kicker} · ROUND ${state.roundIndex + 1} OF ${deck.rounds.length}</p>
          <h2>${round.title}</h2>
        </div>
        <button type="button" class="text-btn" data-action="change-deck">Change deck</button>
      </div>
      <div class="sorter-progress-row"><span>${roundCardLabel}</span><span>${state.answered} / ${state.total} answered</span></div>
      <div class="sorter-bar" role="progressbar" aria-label="Deck progress" aria-valuemin="0" aria-valuemax="${state.total}" aria-valuenow="${state.answered}"><span style="width:${progressPct}%"></span></div>
      <p class="sorter-prompt">${round.prompt}</p>
      <div class="sorter-card${card.name.length > 44 ? ' is-long' : ''}">
        <span class="sorter-card-tag">SORT THIS CARD</span>
        <span class="sorter-card-name">${card.name}</span>
      </div>
      <div class="sorter-cats" role="group" aria-label="Choose a group for this card">${catButtons}</div>
      ${below}`;
  }

  function renderRoundDone(deck) {
    const nextRound = deck.rounds[state.roundIndex + 1];
    return `
      <div class="sorter-finish">
        <p class="panel-kicker">ROUND ${state.roundIndex + 1} COMPLETE</p>
        <h2>${deck.rounds[state.roundIndex].title} done!</h2>
        <p class="sorter-finish-sub">Correct so far: <b>${state.correct}</b> of <b>${state.answered}</b>. Best streak: <b>${state.maxStreak}</b>.</p>
        <p class="sorter-finish-sub">Next up: <b>Round ${state.roundIndex + 2} — ${nextRound.title}</b>. ${nextRound.prompt}</p>
        <div class="sorter-finish-actions">
          <button type="button" class="btn btn-primary" data-action="next-round">Start round ${state.roundIndex + 2}</button>
          <button type="button" class="btn" data-action="change-deck">Pick another deck</button>
        </div>
      </div>`;
  }

  function renderDone(deck) {
    const total = state.total || deckCardCount(deck);
    const pct = total ? Math.round((state.correct / total) * 100) : 0;
    const b = bests[deck.id];
    return `
      <div class="sorter-finish">
        <p class="panel-kicker">DECK COMPLETE</p>
        <h2>${deck.name}: ${pct}% correct</h2>
        <div class="sorter-done-score"><span>${state.correct}</span><small>/ ${total} cards</small></div>
        <span class="sorter-newbest${state.newBest ? '' : ' is-kept'}">${state.newBest ? 'NEW BEST!' : 'BEST KEPT'}</span>
        <p class="sorter-finish-sub">Best streak this run: <b>${state.maxStreak}</b>. ${b && b.total ? 'Saved best: <b>' + b.correct + ' / ' + b.total + '</b> (' + Math.round((b.correct / b.total) * 100) + '%) · streak ' + (b.streak || 0) + '.' : ''}</p>
        <div class="sorter-finish-actions">
          <button type="button" class="btn btn-primary" data-action="replay">Play this deck again</button>
          <button type="button" class="btn" data-action="change-deck">Pick another deck</button>
        </div>
      </div>`;
  }

  function renderScore(deck) {
    if (!deck || state.phase === 'choose') {
      const played = DECKS.filter(function (d) { return bests[d.id]; }).length;
      const rows = DECKS.map(function (d) {
        const b = bests[d.id];
        return '<li><span>' + d.name + '</span><b>' + (b && b.total ? b.correct + ' / ' + b.total : '—') + '</b></li>';
      }).join('');
      return `
        <p class="panel-kicker">SAVED BESTS</p>
        <h2>Your deck records</h2>
        <p class="sorter-side-note">Decks played: ${played} of ${DECKS.length}. Bests stay on this device.</p>
        <ul class="sorter-best-list">${rows}</ul>
        <button type="button" class="text-btn sorter-clear-btn" data-action="clear-bests"${played ? '' : ' disabled'} title="Remove all Plankton &amp; Kelp Sorter bests from this device">Clear saved bests</button>`;
    }

    const remaining = Math.max(0, state.total - state.answered);
    const cells = [
      ['Correct', state.correct + ' / ' + state.answered],
      ['Streak', String(state.streak)],
      ['Best streak', String(state.maxStreak)],
      ['Cards left', String(remaining)]
    ].map(function (pair) {
      return '<div class="sorter-score-cell"><span>' + pair[0] + '</span><b>' + pair[1] + '</b></div>';
    }).join('');

    return `
      <p class="panel-kicker">RUN SCORE</p>
      <h2>${deck.name}</h2>
      <div class="sorter-score-grid">${cells}</div>
      <p class="sorter-side-best">${bests[deck.id] ? bestLine(deck) : 'No saved best yet for this deck. Finish all rounds to set one.'}</p>`;
  }

  function renderLearn(deck) {
    if (!deck) {
      return `
        <p class="panel-kicker">HOW IT WORKS</p>
        <h2>Why sorting works</h2>
        <ul class="sorter-learn-list">
          <li>You see one card at a time and choose the group it belongs to.</li>
          <li>Every answer gives a one-line reason, so a wrong guess still teaches you.</li>
          <li>Your best score and best streak for each deck stay on this device.</li>
        </ul>
        <p class="sorter-learn-note"><b>Covers the study guide:</b> plankton (phyto vs zoo, holo vs mero), kelp parts, marine flowering plants, kelp forest and trophic cascade, phytoplankton and harmful algal blooms, red tide, and microbes.</p>`;
    }
    const facts = deck.learn.facts.map(function (fact) { return '<li>' + fact + '</li>'; }).join('');
    let notes = '<p class="sorter-learn-note"><b>Guide link:</b> ' + deck.learn.guide + '</p>';
    if (deck.learn.note) {
      notes += '<p class="sorter-learn-note' + (deck.learn.flag ? ' is-flag' : '') + '"><b>Check with your notes:</b> ' + deck.learn.note + '</p>';
    }
    return `
      <p class="panel-kicker">WHY IT MATTERS</p>
      <h3>${deck.learn.title}</h3>
      <ul class="sorter-learn-list">${facts}</ul>
      ${notes}`;
  }

  function applyFocus() {
    const sel = state.focusSel;
    if (!sel) return;
    if (Lab.getActiveTab() !== TAB_ID) {
      state.focusSel = null;
      return;
    }
    state.focusSel = null;
    const target = root.querySelector(sel);
    if (target && typeof target.focus === 'function') {
      try {
        target.focus({ preventScroll: true });
      } catch (err) {
        target.focus();
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                             */
  /* ------------------------------------------------------------------ */

  function handleClick(ev) {
    const target = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!target || !root.contains(target)) return;
    const action = target.getAttribute('data-action');
    if (action === 'pick-deck') {
      startDeck(target.getAttribute('data-deck'));
    } else if (action === 'change-deck') {
      showPicker();
    } else if (action === 'answer') {
      answer(target.getAttribute('data-cat'));
    } else if (action === 'next') {
      nextCard();
    } else if (action === 'next-round') {
      loadRound(state.roundIndex + 1);
    } else if (action === 'replay') {
      if (state.deckId) startDeck(state.deckId);
    } else if (action === 'clear-bests') {
      clearAllBests();
    }
  }

  function handleKeydown(ev) {
    if (Lab.getActiveTab() !== TAB_ID) return;
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const target = ev.target;
    const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (target && target.isContentEditable)) return;

    if (state.phase === 'playing') {
      if (ev.key && ev.key.length === 1 && ev.key >= '1' && ev.key <= '9') {
        const deck = activeDeck();
        if (!deck) return;
        const round = deck.rounds[state.roundIndex];
        const card = state.cards[state.cardIndex];
        if (!card) return;
        const opts = activeOptions(round, card);
        const idx = Number(ev.key) - 1;
        if (idx >= 0 && idx < opts.length) {
          ev.preventDefault();
          answer(opts[idx].id);
        }
      }
      return;
    }
    if (state.phase === 'feedback' && ev.key === 'Enter') {
      // A focused button handles Enter itself. Only catch Enter elsewhere.
      if (tag === 'button' || tag === 'a') return;
      ev.preventDefault();
      nextCard();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                               */
  /* ------------------------------------------------------------------ */

  function init() {
    injectStyles();
    root.innerHTML = `
      <section class="hero sorter-hero" aria-labelledby="sorterTitle">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span> QUICK TOOL · PLANKTON, KELP &amp; HABS</p>
          <h1 id="sorterTitle">Sort it fast.<br><span class="highlight">Remember it longer.</span></h1>
          <p class="hero-sub">Read one card. Pick the group it belongs to. Get an instant reason for every answer. Four short decks cover plankton, marine plants and kelp parts, the kelp-forest cascade, microbes and harmful algal blooms.</p>
        </div>
        <ol class="howto" aria-label="How to play the sorter">
          <li><span class="howto-num">01</span><span><b>Pick a deck</b><small>Plankton, plants, kelp forest or microbes.</small></span></li>
          <li><span class="howto-num">02</span><span><b>Sort each card</b><small>Tap a group or press its number key.</small></span></li>
          <li><span class="howto-num">03</span><span><b>Read the reason</b><small>Every answer explains the science.</small></span></li>
        </ol>
      </section>
      <section class="sorter-layout" aria-label="Plankton and kelp sorter game">
        <div class="sorter-main">
          <div class="panel sorter-stage" id="sorterStage"></div>
        </div>
        <aside class="sorter-side" aria-label="Score and study notes">
          <div class="panel" id="sorterScore"></div>
          <div class="panel" id="sorterLearn"></div>
        </aside>
      </section>
      <p class="sr-only" id="sorterLive" role="status" aria-live="polite"></p>`;

    stageEl = document.getElementById('sorterStage');
    scoreEl = document.getElementById('sorterScore');
    learnEl = document.getElementById('sorterLearn');
    liveEl = document.getElementById('sorterLive');
    if (!stageEl || !scoreEl || !learnEl) {
      console.error('Swimmy Science: sorter root markup is missing.');
      return;
    }

    bests = loadSorterBests();
    root.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeydown);
    render();
  }

  init();
})();
