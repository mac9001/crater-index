import type { Impact, ListDef } from '../types';
import {
  countriesMap,
  dataset,
  erasMap,
  formatCoords,
  formatDepth,
  formatDiameter,
  formatEnergy,
  formatImpactorSize,
  formatMass,
  regionsMap,
  structuresMap,
  typesMap,
} from './db';

export const REGION_GUIDES: Record<string, { overview: string; geology: string; discovery: string }> = {
  'north-america': {
    overview:
      'North America preserves one of Earth’s richest and most accessible impact catalogs—spanning ancient Archean shield basins across Canada, buried coastal-shelf trenches beneath Virginia and Nova Scotia, the iconic Chicxulub extinction basin in Yucatan, and Arizona’s textbook Barringer Crater.',
    geology:
      'Long-lived stable crystalline basement inside the Canadian Shield preserved multi-billion-year-old melt sheets and shatter cones long after mountain belts vanished, while arid southwestern plateaus shielded young simple bowls like Barringer and Odessa from heavy chemical weathering.',
    discovery:
      'Systematic aerial surveys launched by the Dominion Observatory of Canada in the 1950s and Eugene Shoemaker’s shock-metamorphism breakthroughs at Meteor Crater transformed North America into the foundational laboratory of modern planetary impact science.',
  },
  'south-america': {
    overview:
      'South America connects Permian-Triassic complex basins carved into Brazilian savanna and flood basalts with high-altitude Andean simple craters, sprawling Argentine metallic strewnfields, and centuries-old iron and pallasite recoveries.',
    geology:
      'Continental flood basalts of the Parana igneous province host two rare medium-sized basalt craters—Vargeao Dome and Vista Alegre—while hyper-arid Atacama volcanic ignimbrites preserve Monturaqui and pristine olivine-rich Imilac pallasite fragments.',
    discovery:
      'Indigenous Qom narratives around Campo del Cielo preserved memory of falling sky-iron centuries before European surveys mapped its 26-crater corridor, while satellite drainage mapping continues uncovering eroded complex domes inside remote interior plateaus.',
  },
  europe: {
    overview:
      'Europe showcases remarkable geological and historical diversity: Fennoscandian impact lakes gouged by Pleistocene ice, Central Europe’s famous Ries–Steinheim binary pair, Arctic submarine shelf craters, Bronze Age Baltic crater fields, and the continent’s oldest witnessed stony fall at Ensisheim.',
    geology:
      'Glaciation stripped loose soil off Sweden and Finland’s Precambrian shield to reveal glistening lake-rimmed structures such as Siljan and Lappajarvi, while young post-Miocene carbonates in southern Germany kept Ries’s suevite breccia and microscopic diamonds extraordinarily intact.',
    discovery:
      'Because Europe combines dense population history with deep university geology networks, its catalog bridges ancient folklore around Saaremaa’s Kaali field, Renaissance records of 1492 Ensisheim, and Apollo astronaut field training inside Nordlinger Ries.',
  },
  africa: {
    overview:
      'Africa hosts Earth’s largest and one of its oldest confirmed impact structures—the colossal 300 km Vredefort dome—alongside buried Mesozoic basins, pristine Sahara and Namib desert bowls, Ghana’s sacred Lake Bosumtwi, the 60-tonne Hoba iron block, and pivotal Martian meteorite falls.',
    geology:
      'Ancient cratons such as the Kaapvaal and West African shields anchor deeply eroded structures billions of years old, while hyper-arid wind-scoured belts across Mauritania, Chad, Egypt, and Namibia freeze young simple rims and rayed micro-craters like Kamil in razor-sharp relief.',
    discovery:
      'Orbital remote sensing revolutionizes African crater discovery: Egyptian expeditions verified the dazzling rayed Kamil crater directly after spotting it on satellite imagery in 2008, while deep diamond and gold drilling revealed Morokweng’s intact asteroid clast beneath Kalahari sand.',
  },
  asia: {
    overview:
      'Asia spans Siberia’s diamond-rich Popigai multi-ring basin, remote high-Arctic climate archive Lake Elgygytgyn, India’s unique basalt-hosted Lonar Lake, East Asia’s young forested craters in China, and the twentieth century’s most dramatic airbursts and iron meteorite showers.',
    geology:
      'Vast permafrost expanses across Siberia prevented dense human modification and allowed unglaciated basins like Elgygytgyn to accumulate uninterrupted multi-million-year climate cores, while Deccan flood basalts in Maharashtra created Earth’s sharpest volcanic-target simple lake.',
    discovery:
      'Because Siberia and central Asia combine immense land area with sparse settlement, remote taiga repeatedly recorded Earth’s headline modern bolides—Tunguska (1908), Sikhote-Alin (1947), Vitim (2002), Chelyabinsk (2013), and the Bering Sea fireball (2018).',
  },
  oceania: {
    overview:
      'Australia dominates Oceania’s cosmic record, safeguarding the oldest precisely dated impact structure on Earth (Yarrabubba, 2.229 Ga), eroded multi-ring scars like Acraman, dramatic red-center central peaks at Gosses Bluff, razor-sharp desert bowls, and the amino-acid-rich Murchison meteorite.',
    geology:
      'Extreme tectonic stability and prolonged arid weathering across the Yilgarn and Pilbara cratons left ancient Archean shock minerals intact at the surface while preserving iron-impact strewnfields like Henbury and Wolfe Creek in dry red quartzite.',
    discovery:
      'Australian planetary geologists pair hydrocarbon seismic reflection lines—uncovering deep buried giants like Tookoonooka and Woodleigh—with Aboriginal Dreamtime oral traditions that preserved eyewitness accounts of cosmic impacts at Tnorala, Kandimalal, and Henbury.',
  },
  'polar-regions': {
    overview:
      'Earth’s polar frontiers act as planetary time capsules: Greenland’s glacial cap conceals the freshly radar-mapped Hiawatha Crater alongside the giant Cape York iron masses, while Antarctica’s blue-ice ablation zones preserve pristine Martian and primordial meteorites unmatched anywhere else.',
    geology:
      'Thick flowing ice sheets act like slow conveyor belts, concentrating fallen meteorites along mountain wind barriers in Victoria Land and Queen Maud Land while keeping samples sterile, frozen, and shielded from terrestrial organic contamination for tens of thousands of years.',
    discovery:
      'Radar sounding across northwestern Greenland revealed Hiawatha’s crisp 31 km subglacial basin beneath nearly a kilometer of ice in 2018, echoing the landmark discovery of ALH 84001 and Yamato 000593 by Antarctic field teams.',
  },
};

export const TYPE_GUIDES: Record<string, { mechanics: string; morphology: string; examplesNote: string }> = {
  'complex-crater': {
    mechanics:
      'When an impact excavates a transient cavity wider than roughly 2 to 4 km in Earth’s gravity (depending on rock strength), gravitational collapse rapidly overtakes outward excavation. Weakened rim walls slump inward along stepped terraces while compressed bedrock beneath the floor rebounds elastically upward in seconds.',
    morphology:
      'The finished structure displays a shallow depth-to-diameter ratio, flat annular breccia or melt-sheet floor, concentric faulted wall terraces, and a central uplift peak—or, in larger basins, a ring of raised hills known as a peak ring.',
    examplesNote:
      'Classic terrestrial complex craters range from miniature transition bowls like Germany’s Steinheim (3.8 km) through iconic exposed uplifts like Gosses Bluff and Sierra Madera up to vast buried shelf structures like Chesapeake Bay (85 km).',
  },
  'simple-crater': {
    mechanics:
      'Small hypervelocity projectiles excavate bowl-shaped transient cavities whose rock walls remain strong enough under Earth’s gravity to stand without catastrophic floor rebound or wide rim-slump collapse.',
    morphology:
      'Expect a clean circular profile with steep interior walls, a raised overturned rim collar, radial ejecta blanket, and a parabolic interior lens of broken breccia rock resting atop relatively undisturbed floor strata—often yielding depth-to-diameter ratios near 1:5 to 1:7.',
    examplesNote:
      'Textbook examples span Arizona’s Barringer Crater (1.186 km), Western Australia’s Wolfe Creek, India’s basalt-rimmed Lonar Lake, Quebec’s ultra-pure Pingualuit, and Egypt’s rayed 45 m Kamil micro-crater.',
  },
  'multi-ring-basin': {
    mechanics:
      'Colossal impacts delivering millions to hundreds of millions of megatons of kinetic energy punch deep into continental crust, generating enormous superheated melt sheets and transient acoustic fluidization that collapses inward in multiple concentric ring faults.',
    morphology:
      'Original rim diameters typically exceed 90 to 100 km, featuring concentric outer fault grabens surrounding a prominent peak ring or deeply eroded crystalline dome packed with shatter cones, shocked zircon, and thick pseudotachylite veins.',
    examplesNote:
      'On Earth, only a handful survive tectonic recycling: Vredefort (300 km), Chicxulub (180 km), Sudbury (130 km), Popigai (100 km), Manicouagan (100 km), and Acraman (90 km).',
  },
  'airburst-event': {
    mechanics:
      'Most stony meteoroids smaller than roughly 50 to 80 m break apart mid-atmosphere before reaching the ground. As hypersonic ram pressure exceeds the body’s internal tensile strength, the asteroid flattens into a pancake cloud, abruptly dumping nearly all kinetic energy into a towering thermal flash and blast wave.',
    morphology:
      'Airbursts excavate no primary crater; instead they leave flattened radial tree-blowdown zones (Tunguska), shattered urban windows (Chelyabinsk), stratospheric dust trails imaged by weather satellites (Bering Sea 2018), and occasional small strewnfields of fusion-crusted fragments.',
    examplesNote:
      'Because Earth’s atmosphere screens frequent meter-scale rocks, airbursts occur far more often than cratering events and form the frontline hazard scenario tracked by modern planetary defense telescopes.',
  },
  'iron-meteorite': {
    mechanics:
      'Originating inside the molten metallic cores of differentiated asteroids shattered during the Solar System’s violent infancy, dense iron-nickel alloys easily resist atmospheric breakup and survive deep deceleration even when stony peers detonate high overhead.',
    morphology:
      'Recovered specimens weigh up to 60 metric tonnes (Hoba) and often display thumbprint-like ablation pits called regmaglypts, metallic dark fusion skin, and interlocking octahedral Widmanstatten crystal lattices visible when sliced and etched with weak acid.',
    examplesNote:
      'Iron meteorites account for nearly all Earth’s heaviest intact recovered masses—including Hoba, Cape York (Ahnighito), El Chaco, Armanty, Gibeon, Bacubirito, Mbosi, Willamette, Chupaderos, and Canyon Diablo.',
  },
  'stony-pallasite-meteorite': {
    mechanics:
      'This diverse family unites undifferentiated primitive chondrites (condensing straight out of the primordial solar nebula), dazzling olivine-iron pallasites from asteroid core-mantle boundaries, and rare achondrites violently blasted off the surface of Mars or the Moon.',
    morphology:
      'Because fragile silicate and carbonaceous minerals weather rapidly in rain and oxygen, prized specimens come from witnessed falls collected immediately (Allende, Murchison, Tissint, Zagami, Nakhla, Ensisheim) or sterile desert and Antarctic blue icefields (Imilac, Fukang, ALH 84001, Yamato 000593).',
    examplesNote:
      'Scientific value frequently eclipses raw size: tiny 1.93 kg ALH 84001 and 100 kg Murchison reshaped astrobiology and early Solar System chronology far more profoundly than multi-tonne iron blocks.',
  },
  'crater-field': {
    mechanics:
      'When a large dense iron-nickel asteroid breaks up during final atmospheric flight only a few kilometers above the surface, cohesive sub-fragments maintain hypervelocity speed and strike tightly together as a shotgun cluster.',
    morphology:
      'Instead of one giant basin, crater fields scatter anywhere from three to over a hundred elliptical or circular pits across an elongated strewnfield ellipse aligned along the incoming fireball trajectory—accompanied by abundant oxidized iron shrapnel.',
    examplesNote:
      'Benchmark metallic crater fields span Argentina’s Campo del Cielo (26+ craters), Australia’s Henbury (12–14 craters), Russia’s witnessed 1947 Sikhote-Alin shower (122 pits), Estonia’s Bronze Age Kaali field, Poland’s Morasko ponds, Texas’s Odessa, and Arabia’s dune-wrapped Wabar.',
  },
};

export const ERA_GUIDES: Record<string, string> = {
  precambrian:
    'Precambrian impact structures (>541 million years old) predate complex animal fossils and survive almost exclusively inside Earth’s oldest, most stable continental cratons. Billions of years of wind, ice, and plate tectonics stripped away every surface rim, leaving geologists to reconstruct Vredefort, Sudbury, Yarrabubba, Acraman, and Shoemaker from shatter cones, deep melt sheets, and shocked minerals.',
  paleozoic:
    'Paleozoic craters (541–252 Ma) span marine diversification, early land forests, and the catastrophic Permian-Triassic boundary. Structures such as Charlevoix, Siljan Ring, Woodleigh, Araguainha, and Clearwater East record repeated impacts into ancient epicontinental seas, Devonian reefs, and crystalline shields long before Atlantic rifting separated today’s continents.',
  mesozoic:
    'Mesozoic impact structures (252–66 Ma) bookend the Age of Dinosaurs—opening near the Late Triassic with Quebec’s annular Manicouagan basin and ending abruptly 66 million years ago when the Chicxulub multi-ring impact triggered the global Cretaceous-Paleogene mass extinction. Notable peers include Morokweng, Kara, Mjolnir, Boltysh, Gosses Bluff, and Sierra Madera.',
  cenozoic:
    'Cenozoic craters (66 Ma to 11.7 ka) preserve the sharpest morphological detail on Earth because limited erosion has not yet erased uplifted rim walls, glassy tektite layers, or continuous lake-floor paleoclimate cores. Landmark examples span Popigai, Chesapeake Bay, Hiawatha, Nordlinger Ries, Haughton, Elgygytgyn, Bosumtwi, Lonar, Barringer, and Wolfe Creek.',
  'historical-modern':
    'Historical and modern entries cover Holocene crater fields younger than 11,700 years, witnessed superbolide airbursts, and notable recovered meteorite falls and finds. Together they bridge oral tradition and space-age satellite monitoring—from Campo del Cielo, Kaali, and Ensisheim (1492) through Tunguska (1908), Sikhote-Alin (1947), Allende (1969), Carancas (2007), and Chelyabinsk (2013).',
};

export const STRUCTURE_GUIDES: Record<string, string> = {
  'exposed-surface':
    'Exposed surface craters allow direct ground-level inspection of upturned rim strata, radial ejecta blankets, central uplift hills, and shock-fractured bedrock. Dry deserts (Barringer, Wolfe Creek, Kamil, Tenoumer, Roter Kamm), polar deserts (Haughton), and resistant sandstone ridges (Gosses Bluff, Serra da Cangalha) maintain exceptional surface fidelity.',
  'lake-filled':
    'Water-filled impact basins seal fragile glassy melt rock and laminated paleoclimate muds beneath calm freshwater or saline lakes. From the dramatic annular reservoir of Manicouagan and Sweden’s Siljan crescent to unglaciated Arctic climate archives like Elgygytgyn and pristine simple bowls like Pingualuit, Lonar, and Bosumtwi, crater lakes rank among Earth’s premier natural laboratories.',
  'buried-subsurface':
    'Roughly a third of Earth’s largest confirmed craters lie hidden beneath ocean water, coastal plains, desert dunes, farmland, or kilometer-thick glacial ice. Geophysical anomalies—circular gravity lows, sharp magnetic rings, seismic reflection profiles, and deep exploration boreholes—reveal giants such as Chicxulub, Chesapeake Bay, Hiawatha, Mjolnir, Manson, Morokweng, and Tookoonooka.',
  'eroded-remnant':
    'Eroded remnants have lost their original topographic bowl rim to hundreds of millions or billions of years of glaciation, river incision, and tectonic mountain-building. Yet high-pressure shock signatures embedded deep below the original crater floor—shatter cones, shocked quartz planes, coesite, and thick igneous melt complexes—unmistakably confirm their cosmic origin at Vredefort, Sudbury, Acraman, Charlevoix, and Yarrabubba.',
  'specimen-event':
    'This category tracks witnessed or satellite-monitored atmospheric airbursts alongside recovered iron, stony, and pallasite meteorite specimens housed in museums, university archives, or in-situ national monuments. Studying these intact cosmic materials directly calibrates projectile density, solar system chronology, organic chemistry, and planetary defense modeling.',
};

export const HOME_FAQS = [
  {
    q: 'How many confirmed Earth impact craters, events, and meteorites are in Crater Index?',
    a: 'Crater Index catalogs exactly 100 factually verified, globally diverse entries across all seven continents and 33 countries/territories: 71 impact craters and crater fields, 24 recovered iron, stony, and pallasite meteorites, and 5 benchmark atmospheric airburst events.',
  },
  {
    q: 'How does the "Drop a Crater Over Your City" scale overlay work?',
    a: 'The interactive overlay projects any crater’s documented rim diameter directly at matched kilometer or mile scale on top of schematic footprints for New York / Manhattan, London, Tokyo, Paris, Chicago, Los Angeles, and Sydney. An optional dashed outer ring shows an illustrative continuous ejecta blanket radius estimated at ~2.5× the crater rim diameter for visual context—actual ejecta distribution depends heavily on impact angle, bedrock composition, and atmosphere.',
  },
  {
    q: 'Why does Earth show far fewer impact craters than the Moon or Mars?',
    a: 'Earth was battered at least as heavily as the Moon during early Solar System history, but active plate tectonics, ocean subduction covering 71% of the planet, continuous water and wind erosion, and dense vegetation rapidly recycle or bury most ancient scars within millions of years. Only Earth’s oldest stable cratonic shields and arid deserts preserve multi-hundred-million-year impact structures.',
  },
  {
    q: 'What is the difference between a simple crater, a complex crater, and a multi-ring basin?',
    a: 'Simple craters (generally under 2–4 km on Earth, such as Barringer Crater) hold smooth bowl profiles with steep walls. Complex craters (roughly 4–90 km, such as Nordlinger Ries or Clearwater West) collapse gravitationally during formation to produce slumped wall terraces and central rebound uplifts. Multi-ring basins (typically 90–300+ km, such as Vredefort, Chicxulub, or Sudbury) develop multiple concentric outer fault rings and thick superheated melt sheets.',
  },
  {
    q: 'Which crater is the largest confirmed impact structure on Earth?',
    a: 'South Africa’s Vredefort Impact Structure (~2.023 billion years old) is the largest confirmed impact structure on Earth, with an estimated original outer rim diameter near 300 km (eroded today to its ~70–160 km inner dome). Mexico’s Chicxulub Crater (~180 km) and Canada’s Sudbury Basin (~130 km surviving, 200+ km original) follow closely behind.',
  },
  {
    q: 'Do airburst events like Tunguska and Chelyabinsk leave craters?',
    a: 'No main crater forms when aerodynamic ram pressure shatters a fragile stony meteoroid high in the atmosphere. Tunguska (1908, ~12 Mt TNT) flattened roughly 80 million trees from 5–10 km altitude without excavating a crater, while Chelyabinsk (2013, ~440 kt TNT) burst at 29.7 km altitude—yet still dropped intact fragments including a 654 kg mass into Lake Chebarkul.',
  },
];

export function buildImpactEditorial(impact: Impact) {
  const typeObj = typesMap.get(impact.type_id);
  const eraObj = erasMap.get(impact.era_id);
  const structureObj = structuresMap.get(impact.structure_id);
  const regionObj = regionsMap.get(impact.region_id);
  const countryObj = countriesMap.get(impact.country_id);

  const typeGuide = TYPE_GUIDES[impact.type_id] ?? TYPE_GUIDES['complex-crater'];
  const eraGuide = ERA_GUIDES[impact.era_id] ?? ERA_GUIDES.cenozoic;
  const structureGuide = STRUCTURE_GUIDES[impact.structure_id] ?? STRUCTURE_GUIDES['exposed-surface'];
  const regionGuide = REGION_GUIDES[impact.region_id] ?? REGION_GUIDES['north-america'];

  const scaleNarrative =
    impact.diameter_km > 0
      ? `At an estimated diameter of ${formatDiameter(impact.diameter_km)}${impact.depth_m > 0 ? ` and depth of ${formatDepth(impact.depth_m)}` : ''}, ${impact.name} places #${impact.diameter_rank} by diameter among the ${dataset.counts.craters} craters and crater fields tracked in Crater Index. Using the illustrative ~2.5× rim-diameter heuristic for continuous proximal ejecta fallout, surrounding surface disruption could reach roughly ${(impact.diameter_km * 2.5).toLocaleString('en-US', { maximumFractionDigits: 1 })} km radially from ground zero.`
      : impact.mass_kg > 0
        ? `With a cataloged recovered mass of ${formatMass(impact.mass_kg)}, ${impact.name} ranks #${impact.mass_rank} by mass across the recovered meteorites and major witnessed falls documented in Crater Index. ${impact.energy_mt_tnt > 0 ? `Its atmospheric entry released roughly ${formatEnergy(impact.energy_mt_tnt)}.` : 'Because no surviving crater cavity remains, mineralogical preservation and historical recovery provenance define its planetary importance.'}`
        : `Delivering an estimated atmospheric blast energy of ${formatEnergy(impact.energy_mt_tnt)} from an incoming body roughly ${formatImpactorSize(impact.impactor_size_m)} across, ${impact.name} ranks #${impact.energy_rank} among energy-quantified impacts and bolide airbursts in Crater Index without excavating a permanent bedrock crater.`;

  const ageNarrative = `Dated to ${impact.year_or_age_display} (${impact.era_id === 'historical-modern' ? 'inside the Holocene and historical observational record' : `${impact.age_ma.toLocaleString('en-US', { maximumFractionDigits: 3 })} Ma`}), ${impact.name} stands #${impact.age_rank} oldest-to-newest across our 100-entry catalog. Located in ${impact.locality}, ${countryObj?.name ?? impact.country_name} (${formatCoords(impact.lat, impact.lon)}), its target record preserves ${impact.composition} mineralogy classified structurally as ${structureObj?.name ?? impact.structure_id}.`;

  return {
    labels: {
      type: typeObj?.name ?? impact.type_id,
      era: eraObj?.name ?? impact.era_id,
      structure: structureObj?.name ?? impact.structure_id,
      region: regionObj?.name ?? impact.region_name,
      country: countryObj?.name ?? impact.country_name,
    },
    scaleNarrative,
    ageNarrative,
    typeGuide,
    eraGuide,
    structureGuide,
    regionGuide,
  };
}

export function buildImpactFaqs(impact: Impact) {
  const typeName = typesMap.get(impact.type_id)?.name ?? impact.type_id;
  const eraName = erasMap.get(impact.era_id)?.name ?? impact.era_id;
  const structureName = structuresMap.get(impact.structure_id)?.name ?? impact.structure_id;

  return [
    {
      q: `Where is ${impact.name} located?`,
      a: `${impact.name} is located in ${impact.locality}, ${impact.country_name} (${impact.region_name}), centered at ${formatCoords(impact.lat, impact.lon)}. Its current surface condition is cataloged as ${impact.exposed_status} (${structureName}).`,
    },
    {
      q: `How large or massive is ${impact.name}?`,
      a:
        impact.diameter_km > 0
          ? `${impact.name} measures approximately ${formatDiameter(impact.diameter_km)}${impact.depth_m > 0 ? ` with a depth of roughly ${formatDepth(impact.depth_m)}` : ''}, ranking #${impact.diameter_rank} among confirmed craters and crater fields in Crater Index. The parent impactor is estimated at ${formatImpactorSize(impact.impactor_size_m)}.`
          : `${impact.name} did not carve a lasting bedrock crater. ${impact.mass_kg > 0 ? `Its cataloged recovered mass is ${formatMass(impact.mass_kg)}.` : ''} ${impact.impactor_size_m > 0 ? `The incoming body measured approximately ${formatImpactorSize(impact.impactor_size_m)} across.` : ''}`.trim(),
    },
    {
      q: `How old is ${impact.name} and what era does it belong to?`,
      a: `${impact.name} dates to ${impact.year_or_age_display}, placing it in the ${eraName} interval and ranking #${impact.age_rank} from oldest to youngest across our 100 global entries.`,
    },
    {
      q: `What kind of impactor or meteorite composition formed ${impact.name}?`,
      a: `Geochemical and petrographic studies classify the source material as ${impact.composition}. ${impact.geology_note}`,
    },
    {
      q: `How much energy did ${impact.name} release?`,
      a:
        impact.energy_mt_tnt > 0
          ? `Models estimate ${impact.name} released roughly ${formatEnergy(impact.energy_mt_tnt)} of kinetic energy upon impact or midair disruption, ranking #${impact.energy_rank} among energy-quantified entries in Crater Index.`
          : `No definitive kinetic detonation yield is listed for ${impact.name}, typically because it represents an uncratered recovered meteorite fragment or an ancient low-velocity metallic fall.`,
    },
    {
      q: `Why is ${impact.name} scientifically significant?`,
      a: `Classified as a ${typeName}, ${impact.significance_note}`,
    },
  ];
}

export function buildGroupStats(items: Impact[]) {
  const craters = items.filter((x) => x.diameter_km > 0);
  const largest = [...craters].sort((a, b) => b.diameter_km - a.diameter_km)[0];
  const heaviest = [...items].filter((x) => x.mass_kg > 0).sort((a, b) => b.mass_kg - a.mass_kg)[0];
  const oldest = [...items].sort((a, b) => b.age_ma - a.age_ma)[0];
  const maxEnergy = [...items].filter((x) => x.energy_mt_tnt > 0).sort((a, b) => b.energy_mt_tnt - a.energy_mt_tnt)[0];

  return {
    count: items.length,
    craterCount: craters.length,
    meteoriteCount: items.filter(
      (x) => x.type_id === 'iron-meteorite' || x.type_id === 'stony-pallasite-meteorite'
    ).length,
    airburstCount: items.filter((x) => x.type_id === 'airburst-event').length,
    largest,
    heaviest,
    oldest,
    maxEnergy,
  };
}

export function buildGroupEditorial(
  kind: 'region' | 'type' | 'era' | 'structure' | 'country',
  id: string,
  title: string,
  items: Impact[]
): string[] {
  const stats = buildGroupStats(items);
  const leadNames = items
    .slice(0, 4)
    .map((x) => x.name)
    .join(', ');

  const p1 = `${title} brings together ${stats.count} cataloged ${stats.count === 1 ? 'entry' : 'entries'} inside Crater Index—comprising ${stats.craterCount} impact ${stats.craterCount === 1 ? 'crater or field' : 'craters and fields'}, ${stats.meteoriteCount} recovered ${stats.meteoriteCount === 1 ? 'meteorite' : 'meteorites'}, and ${stats.airburstCount} atmospheric ${stats.airburstCount === 1 ? 'airburst' : 'airbursts'}. Key highlights include ${leadNames || title}.`;

  let p2 = '';
  let p3 = '';

  if (kind === 'region') {
    const g = REGION_GUIDES[id] ?? REGION_GUIDES['north-america'];
    p2 = `${g.overview} ${g.geology}`;
    p3 = g.discovery;
  } else if (kind === 'type') {
    const g = TYPE_GUIDES[id] ?? TYPE_GUIDES['complex-crater'];
    p2 = `${g.mechanics} ${g.morphology}`;
    p3 = g.examplesNote;
  } else if (kind === 'era') {
    p2 = ERA_GUIDES[id] ?? ERA_GUIDES.cenozoic;
    p3 =
      'Comparing age distributions across eras highlights Earth’s dramatic preservation bias: young Cenozoic and Holocene landscapes retain delicate simple rims and witnessed showers, whereas Archean and Proterozoic rock retains almost exclusively colossal deeply eroded multi-ring cores sealed inside stable cratonic shields.';
  } else if (kind === 'structure') {
    p2 = STRUCTURE_GUIDES[id] ?? STRUCTURE_GUIDES['exposed-surface'];
    p3 =
      'Modern planetary exploration relies on matching terrestrial structural states directly to orbital reconnaissance across the Moon, Mars, Mercury, and Venus—using buried coastal trenches, arid desert rims, and lake-filled melt sheets to calibrate geophysical detection tools before deep-space drilling.';
  } else {
    const co = countriesMap.get(id);
    const rg = co ? REGION_GUIDES[co.region_id] : undefined;
    p2 = rg
      ? `${rg.overview} Within ${title}, local bedrock stability, climate history, and geological surveying explain which cosmic features remain visible at the surface versus preserved underground or in museum collections.`
      : `${title} contributes documented planetary impact history spanning surface morphology, shock-metamorphism geology, and extraterrestrial material science inside our global atlas.`;
    p3 = stats.largest
      ? `The widest confirmed crater in ${title} listed here is ${stats.largest.name} (${formatDiameter(stats.largest.diameter_km)}), dated to ${stats.largest.year_or_age_display}. Use the interactive City Scale Overlay or Crater Comparer to stack ${stats.largest.name} against major global basins and metropolitan footprints.`
      : `Every entry cataloged under ${title} represents a recovered meteorite mass or atmospheric airburst event, preserving direct laboratory samples or instrumental shockwave data from Earth’s ongoing cosmic environment.`;
  }

  const p4 = `Notice how preservation, target rock, and discovery date shape scientific visibility. ${stats.oldest ? `The oldest documented entry in this group is ${stats.oldest.name} (${stats.oldest.year_or_age_display}). ` : ''}${stats.heaviest ? `The heaviest recovered meteorite mass in this selection is ${stats.heaviest.name} (${formatMass(stats.heaviest.mass_kg)}). ` : ''}${stats.maxEnergy ? `Estimated peak kinetic energy reaches ${formatEnergy(stats.maxEnergy.energy_mt_tnt)} at ${stats.maxEnergy.name}.` : ''}`.trim();

  return [p1, p2, p3, p4].filter(Boolean);
}

export function buildGroupFaqs(
  kind: 'region' | 'type' | 'era' | 'structure' | 'country',
  title: string,
  items: Impact[]
) {
  const stats = buildGroupStats(items);
  const label = kind === 'type' ? 'classification' : kind === 'structure' ? 'structural category' : kind;

  return [
    {
      q: `How many ${title} entries are profiled in Crater Index?`,
      a: `Crater Index currently lists ${stats.count} verified ${title} ${stats.count === 1 ? 'record' : 'records'} (${stats.craterCount} craters/fields, ${stats.meteoriteCount} recovered meteorites, and ${stats.airburstCount} airburst events) drawn from our normalized 100-entry SQLite atlas.`,
    },
    {
      q: `Which ${title} crater is the largest by rim diameter?`,
      a: stats.largest
        ? `${stats.largest.name} leads this ${label} at approximately ${formatDiameter(stats.largest.diameter_km)}, dated to ${stats.largest.year_or_age_display} in ${stats.largest.country_name}.`
        : `None of the entries currently grouped under ${title} excavated a permanent surface crater; they represent recovered meteorites or atmospheric airburst events.`,
    },
    {
      q: `What is the oldest record in the ${title} group?`,
      a: stats.oldest
        ? `${stats.oldest.name} is the oldest entry in ${title}, dated to ${stats.oldest.year_or_age_display} (${stats.oldest.country_name}).`
        : `All entries in ${title} date to the recent observational or Holocene record.`,
    },
    {
      q: `How are entries categorized across Crater Index?`,
      a: `Each record maps cleanly to five normalized dimensions: world region, impact type (Complex Crater, Simple Crater, Multi-Ring Basin, Airburst Event, Iron Meteorite, Stony/Pallasite Meteorite, or Crater Field), geologic era, preservation structure, and country/territory.`,
    },
  ];
}

export function buildListEditorial(list: ListDef, items: Impact[]) {
  const top = items[0];
  const regions = new Set(items.map((x) => x.region_name));
  const countries = new Set(items.map((x) => x.country_name));

  const paragraphs = [
    `${list.title} highlights ten standout benchmarks selected directly from Crater Index’s normalized SQLite dataset of ${dataset.counts.impacts} verified Earth impact craters, atmospheric airbursts, and notable meteorites. Entries in this collection span ${regions.size} geographic ${regions.size === 1 ? 'region' : 'regions'} and ${countries.size} ${countries.size === 1 ? 'country' : 'countries'}, led by ${top?.name ?? 'its top-ranked site'} (${top ? list.getMetric(top) : ''}).`,
    `Reading a curated Top 10 slice alongside the full global directory clarifies physical scale quickly. Giant Archean and Mesozoic basins dwarf human metropolises by tens to hundreds of kilometers, whereas tiny young craters like Kamil, Whitecourt, and Carancas—or witnessed stony falls like Murchison and Tissint—deliver unmatched freshness, direct projectile chemistry, and observable airburst physics.`,
    `Every entry below links to its full dossier featuring Natural Earth vector geography, interactive City Scale Overlay comparisons, target-rock geology, estimated impactor dimensions, cross-links to companion mainindex.fun atlases, and structured FAQs. Open the Crater Comparer to match any two entries side by side on diameter, depth, age, impactor size, energy, and recovered mass.`,
  ];

  const faqs = [
    {
      q: `Which entry ranks #1 on ${list.title}?`,
      a: top
        ? `${top.name} (${top.country_name}) ranks #1 on this list with ${list.metricLabel.toLowerCase()} ${list.getMetric(top)}, dated to ${top.year_or_age_display}.`
        : 'Entries are ranked directly from the normalized dataset.',
    },
    {
      q: `How are ties or mixed categories handled in ${list.title}?`,
      a: `Rankings compute straight from db/impacts.sqlite using standardized SI units (kilometers for diameter, meters for depth and impactor size, megatons TNT for energy, kilograms for recovered mass, and millions of years for age), breaking rare ties by featured atlas rank.`,
    },
    {
      q: 'Can I compare items on this list visually against real cities?',
      a: 'Yes. Every crater with a measurable rim diameter opens directly inside our interactive "Drop a Crater Over Your City" concentric SVG overlay tool against New York / Manhattan, London, Tokyo, Paris, Chicago, Los Angeles, and Sydney.',
    },
  ];

  return { paragraphs, faqs };
}
