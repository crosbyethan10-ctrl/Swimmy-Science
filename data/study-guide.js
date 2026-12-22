/* Swimmy Science — Semester 1 final study guide map
 * Each item is one line of the study guide, mapped to the tab that teaches it.
 * The id matches the line id used by the Final Check question bank.
 */
window.MarineStudyGuide = {
  title: 'Semester 1 Final Study Guide',
  groups: [
    {
      name: 'Tools of Science',
      items: [
        { id: 'micro-parts', text: 'Microscope parts, location and function', tab: 'microscope' },
        { id: 'micro-image', text: 'How an image looks under a microscope (flipped and zoomed)', tab: 'microscope' },
        { id: 'micro-metric', text: 'Metric base units and prefixes (kilo to milli)', tab: 'microscope' },
        { id: 'dive-measure', text: 'Marine measurements (fathom, knot, nautical mile, league, atm, psi)', tab: 'dive' },
        { id: 'roots', text: 'Root words (anemo- to -troph)', tab: 'roots' }
      ]
    },
    {
      name: 'History and Maps',
      items: [
        { id: 'voyage-history', text: 'History of marine biology (Stone Age to the Marine Biological Laboratory)', tab: 'voyage' },
        { id: 'voyage-coords', text: 'Plotting voyages: latitude and longitude on a map', tab: 'voyage' },
        { id: 'voyage-landmarks', text: 'Geographical landmarks: oceans, Mariana Trench, Mid-Atlantic Ridge, seas, bays, gulfs, islands', tab: 'voyage' }
      ]
    },
    {
      name: 'Earth and Plate Tectonics',
      items: [
        { id: 'dive-density', text: 'Density: find density, mass and volume', tab: 'dive' },
        { id: 'pangea-layers', text: 'Layers of the Earth: three chemical layers, five physical layers, how they interact', tab: 'pangea' },
        { id: 'pangea-drift', text: 'Pangea and continental drift: split, evidence, matching continents', tab: 'pangea' },
        { id: 'pangea-boundaries', text: 'Three plate boundaries: what they form and what happens to the crust', tab: 'pangea' },
        { id: 'pangea-quakes', text: 'Earthquakes and volcanoes: why they share locations and sit at continent edges', tab: 'pangea' },
        { id: 'pangea-landforms', text: 'Landforms: earthquakes, mountains, rifts, volcanoes, islands, trenches, Mid-Atlantic Ridge', tab: 'pangea' },
        { id: 'pangea-spreading', text: 'Seafloor spreading and new vs old ocean crust', tab: 'pangea' }
      ]
    },
    {
      name: 'Water in Motion',
      items: [
        { id: 'wave-basics', text: 'Waves: main types, four parts of a wave, frequency and wavelength, interference', tab: 'wave' },
        { id: 'wave-energy', text: 'Wave energy: amplitude, frequency, and v = f x wavelength', tab: 'wave' },
        { id: 'tide', text: 'Tides: spring vs neap, Moon and Sun, range, patterns, ebb and flood, grunions and rocky shore life', tab: 'tide' },
        { id: 'dive-currents', text: 'Currents: solar heating, convection, Ekman spiral, gyres, upwelling, thermoclines, ocean vs land', tab: 'dive' }
      ]
    },
    {
      name: 'Ocean Chemistry and Climate',
      items: [
        { id: 'reef-acid', text: 'Ocean acidification: air, CO2 past vs now, sinks, carbonic acid, pH, carbonate, shells, calcification', tab: 'reef' },
        { id: 'reef-coral', text: 'Coral bleaching: causes, coral and zooxanthellae, SSTA', tab: 'reef' },
        { id: 'reef-warming', text: 'Global warming: ozone layer and UV, greenhouse layer and infrared, build-up, examples', tab: 'reef' }
      ]
    },
    {
      name: 'Life in the Ocean',
      items: [
        { id: 'sorter-kelp-parts', text: 'Kelp parts: holdfast, stipe, blade, air bladder, thallus', tab: 'sorter' },
        { id: 'sorter-plants', text: 'Marine flowering plants: algae vs plants; seagrass, mangroves, salt marsh', tab: 'sorter' },
        { id: 'sorter-kelp-forest', text: 'Kelp forest: organisms, how they use kelp, trophic cascade and otters', tab: 'sorter' },
        { id: 'sorter-hab', text: 'Phytoplankton and harmful algal blooms: conditions, toxins, red tide', tab: 'sorter' },
        { id: 'sorter-microbes', text: 'Microbes: amoeba, algae, copepod, paramecium, bacteria, virus, water flea', tab: 'sorter' },
        { id: 'sorter-plankton', text: 'Plankton: phytoplankton vs zooplankton, holoplankton vs meroplankton', tab: 'sorter' }
      ]
    }
  ]
};
