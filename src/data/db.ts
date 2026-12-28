import rawData from './impacts.json';
import type {
  CityFootprint,
  Country,
  CrosslinkSite,
  Era,
  Impact,
  ImpactsDataset,
  ImpactType,
  ListDef,
  Region,
  Structure,
} from '../types';

export const dataset = rawData as ImpactsDataset;

export const regionsMap = new Map<string, Region>(dataset.regions.map((r) => [r.id, r]));
export const typesMap = new Map<string, ImpactType>(dataset.types.map((t) => [t.id, t]));
export const erasMap = new Map<string, Era>(dataset.eras.map((e) => [e.id, e]));
export const structuresMap = new Map<string, Structure>(dataset.structures.map((s) => [s.id, s]));
export const countriesMap = new Map<string, Country>(dataset.countries.map((c) => [c.id, c]));
export const impactsMap = new Map<string, Impact>(dataset.impacts.map((x) => [x.id, x]));

export const DINO_SITE_URL = (import.meta.env.VITE_DINO_SITE_URL ?? 'https://dinoindex.fun').replace(/\/$/, '');
export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');
export const VOLCANO_SITE_URL = (
  import.meta.env.VITE_VOLCANO_SITE_URL ?? 'https://volcanoindex.mainindex.fun'
).replace(/\/$/, '');
export const MOUNTAIN_SITE_URL = (
  import.meta.env.VITE_MOUNTAIN_SITE_URL ?? 'https://mountainindex.mainindex.fun'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): string {
  if (site === 'dino') return `${DINO_SITE_URL}/dinosaurs/${slug}/`;
  if (site === 'landmark') return `${LANDMARK_SITE_URL}/landmarks/${slug}/`;
  if (site === 'volcano') return `${VOLCANO_SITE_URL}/volcanoes/${slug}/`;
  return `${MOUNTAIN_SITE_URL}/ranges/${slug}/`;
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  if (site === 'dino') return 'Dino Index';
  if (site === 'landmark') return 'Landmark Index';
  if (site === 'volcano') return 'Volcano Index';
  return 'Mountain Index';
}

export function formatDiameter(km: number, unit: 'km' | 'mi' = 'km'): string {
  if (km <= 0) return 'Airburst / No Crater';
  if (unit === 'mi') {
    const mi = km * 0.621371;
    if (km < 1) {
      const ft = Math.round(km * 3280.84);
      return `${ft.toLocaleString('en-US')} ft (${Math.round(km * 1000).toLocaleString('en-US')} m)`;
    }
    return `${mi.toLocaleString('en-US', { maximumFractionDigits: mi >= 10 ? 1 : 2 })} mi (${km.toLocaleString('en-US', { maximumFractionDigits: km >= 10 ? 1 : 2 })} km)`;
  }
  if (km < 1) {
    const m = Math.round(km * 1000);
    return `${m.toLocaleString('en-US')} m (${Math.round(m * 3.28084).toLocaleString('en-US')} ft)`;
  }
  const mi = km * 0.621371;
  return `${km.toLocaleString('en-US', { maximumFractionDigits: km >= 10 ? 1 : 2 })} km (${mi.toLocaleString('en-US', { maximumFractionDigits: mi >= 10 ? 1 : 2 })} mi)`;
}

export function formatDiameterShort(km: number, unit: 'km' | 'mi' = 'km'): string {
  if (km <= 0) return 'No crater';
  if (km < 1) {
    return unit === 'mi'
      ? `${Math.round(km * 3280.84).toLocaleString('en-US')} ft`
      : `${Math.round(km * 1000).toLocaleString('en-US')} m`;
  }
  if (unit === 'mi') {
    const mi = km * 0.621371;
    return `${mi.toLocaleString('en-US', { maximumFractionDigits: mi >= 10 ? 0 : 1 })} mi`;
  }
  return `${km.toLocaleString('en-US', { maximumFractionDigits: km >= 10 ? 0 : 2 })} km`;
}

export function formatDepth(m: number): string {
  if (m <= 0) return 'Eroded / N/A';
  const ft = Math.round(m * 3.28084);
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })} m (${ft.toLocaleString('en-US')} ft)`;
}

export function formatEnergy(mt: number): string {
  if (mt <= 0) return 'Unmeasured';
  if (mt >= 1_000_000) {
    return `${(mt / 1_000_000).toLocaleString('en-US', { maximumFractionDigits: 1 })}M Mt TNT`;
  }
  if (mt >= 1_000) {
    return `${(mt / 1_000).toLocaleString('en-US', { maximumFractionDigits: 1 })}k Mt TNT`;
  }
  if (mt >= 1) {
    return `${mt.toLocaleString('en-US', { maximumFractionDigits: 1 })} Mt TNT`;
  }
  const kt = mt * 1000;
  if (kt >= 1) {
    return `${kt.toLocaleString('en-US', { maximumFractionDigits: 1 })} kt TNT`;
  }
  return `${Math.round(kt * 1000).toLocaleString('en-US')} t TNT`;
}

export function formatMass(kg: number): string {
  if (kg <= 0) return '—';
  if (kg >= 1000) {
    const tonnes = kg / 1000;
    return `${tonnes.toLocaleString('en-US', { maximumFractionDigits: tonnes >= 10 ? 1 : 2 })} t (${kg.toLocaleString('en-US')} kg)`;
  }
  return `${kg.toLocaleString('en-US', { maximumFractionDigits: 2 })} kg`;
}

export function formatMassShort(kg: number): string {
  if (kg <= 0) return '—';
  if (kg >= 1000) {
    const tonnes = kg / 1000;
    return `${tonnes.toLocaleString('en-US', { maximumFractionDigits: 1 })} t`;
  }
  return `${kg.toLocaleString('en-US', { maximumFractionDigits: 1 })} kg`;
}

export function formatImpactorSize(m: number): string {
  if (m <= 0) return 'Unknown';
  if (m >= 1000) {
    const km = m / 1000;
    return `${km.toLocaleString('en-US', { maximumFractionDigits: 1 })} km (${(km * 0.621371).toLocaleString('en-US', { maximumFractionDigits: 1 })} mi)`;
  }
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 2 })} m (${(m * 3.28084).toLocaleString('en-US', { maximumFractionDigits: 1 })} ft)`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function getImpactBadgeLabel(impact: Impact): string {
  if (impact.diameter_km > 0) return formatDiameterShort(impact.diameter_km);
  if (impact.mass_kg > 0) return formatMassShort(impact.mass_kg);
  if (impact.energy_mt_tnt > 0) return formatEnergy(impact.energy_mt_tnt);
  return 'Event';
}

export function getImpactStandings(impact: Impact) {
  const byRegion = dataset.impacts
    .filter((x) => x.region_id === impact.region_id)
    .sort((a, b) => b.diameter_km - a.diameter_km || b.mass_kg - a.mass_kg || a.rank - b.rank);
  const byType = dataset.impacts
    .filter((x) => x.type_id === impact.type_id)
    .sort((a, b) => b.diameter_km - a.diameter_km || b.mass_kg - a.mass_kg || a.rank - b.rank);

  return {
    diameterRank: impact.diameter_rank,
    totalCraters: dataset.counts.craters,
    ageRank: impact.age_rank,
    energyRank: impact.energy_rank,
    massRank: impact.mass_rank,
    regionRank: byRegion.findIndex((x) => x.id === impact.id) + 1,
    regionTotal: byRegion.length,
    typeRank: byType.findIndex((x) => x.id === impact.id) + 1,
    typeTotal: byType.length,
  };
}

export const CITY_FOOTPRINTS: CityFootprint[] = [
  {
    id: 'new-york',
    name: 'New York / Manhattan',
    subtitle: 'Tri-State Metro & Hudson Corridor',
    widthKm: 44,
    heightKm: 44,
    metroRadiusKm: 18,
    coreRadiusKm: 6,
    riverPath: 'M -2,-26 L -1,-10 L 0,2 L 1.5,14 L -3,28 M 1.5,14 L 12,18 L 28,15 M 0,2 L 8,-2 L 12,-14',
    landmarks: [
      { name: 'Manhattan Core', xKm: 0, yKm: 0 },
      { name: 'Brooklyn', xKm: 4.5, yKm: 8 },
      { name: 'Newark', xKm: -13, yKm: 5 },
      { name: 'Queens', xKm: 10, yKm: -2 },
    ],
    note: 'Manhattan Island spans roughly 21.5 km north-to-south by 3.7 km wide, making it a sharp benchmark against medium craters like Barringer (1.2 km) or Nordlinger Ries (24 km).',
  },
  {
    id: 'london',
    name: 'London',
    subtitle: 'Greater London & M25 Orbital Belt',
    widthKm: 52,
    heightKm: 52,
    metroRadiusKm: 22,
    coreRadiusKm: 7,
    riverPath: 'M -30,4 Q -16,0 -8,2 Q -2,4 2,0 Q 8,-2 16,3 Q 24,5 30,2',
    landmarks: [
      { name: 'City / Westminster', xKm: 0, yKm: 0 },
      { name: 'Heathrow', xKm: -22, yKm: 2 },
      { name: 'Croydon', xKm: 2, yKm: 16 },
      { name: 'Greenwich', xKm: 9, yKm: 2 },
    ],
    note: 'The M25 ring road encircles Greater London roughly 22–26 km from Trafalgar Square—comparable to the outer rim width of Nordlinger Ries or Haughton Crater.',
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    subtitle: '23 Wards & Tokyo Bay Basin',
    widthKm: 50,
    heightKm: 50,
    metroRadiusKm: 20,
    coreRadiusKm: 8,
    coastPath: 'M 4,28 L 3,12 L 5,4 L 11,0 L 18,4 L 22,16 L 24,28 Z',
    riverPath: 'M -24,-10 Q -8,-6 2,1 L 7,4 M -8,-24 Q -2,-10 5,-2 L 10,0',
    landmarks: [
      { name: 'Imperial Palace', xKm: 0, yKm: 0 },
      { name: 'Shinjuku', xKm: -5.5, yKm: -1 },
      { name: 'Yokohama', xKm: -11, yKm: 20 },
      { name: 'Haneda', xKm: 3, yKm: 14 },
    ],
    note: 'Tokyo’s 23 special wards occupy roughly 627 km² (~28 km across), fitting comfortably inside the Clearwater West or Hiawatha crater basins.',
  },
  {
    id: 'paris',
    name: 'Paris',
    subtitle: 'Boulevard Périphérique & Île-de-France',
    widthKm: 34,
    heightKm: 34,
    metroRadiusKm: 14,
    coreRadiusKm: 5.5,
    riverPath: 'M -20,-4 Q -10,-8 -4,-1 Q 2,2 8,-1 Q 14,-4 20,4',
    landmarks: [
      { name: 'Notre-Dame', xKm: 0, yKm: 0 },
      { name: 'La Défense', xKm: -7, yKm: -2 },
      { name: 'Orly', xKm: 1, yKm: 13 },
      { name: 'Versailles', xKm: -15, yKm: 5 },
    ],
    note: 'The historic city of Paris inside the Périphérique spans ~11 km east–west, almost matching the entire rim diameter of Ghana’s Lake Bosumtwi (10.5 km).',
  },
  {
    id: 'chicago',
    name: 'Chicago',
    subtitle: 'Loop, Lake Michigan Shore & Collar Belt',
    widthKm: 48,
    heightKm: 48,
    metroRadiusKm: 20,
    coreRadiusKm: 7,
    coastPath: 'M 1,-28 L 0,-12 L 2,0 L 5,14 L 12,26 L 30,26 L 30,-28 Z',
    riverPath: 'M -20,-4 L -4,-1 L 2,0 M -1,-18 L -1,-1',
    landmarks: [
      { name: 'The Loop', xKm: 0, yKm: 0 },
      { name: 'O’Hare', xKm: -21, yKm: -12 },
      { name: 'Evanston', xKm: -2, yKm: -17 },
      { name: 'Midway', xKm: -10, yKm: 11 },
    ],
    note: 'Greater Chicago stretches roughly 40 km north-to-south along Lake Michigan—nearly matching the inner basin of Araguainha or Chesapeake Bay.',
  },
  {
    id: 'los-angeles',
    name: 'Los Angeles',
    subtitle: 'LA Basin, Hollywood & San Fernando',
    widthKm: 58,
    heightKm: 58,
    metroRadiusKm: 25,
    coreRadiusKm: 9,
    coastPath: 'M -34,-8 L -20,-2 L -14,8 L -10,16 L -12,26 L -34,26 Z',
    riverPath: 'M -18,-14 L -4,-8 L 0,2 L 0,24',
    landmarks: [
      { name: 'Downtown LA', xKm: 0, yKm: 0 },
      { name: 'Santa Monica', xKm: -18, yKm: 2 },
      { name: 'LAX Airport', xKm: -14, yKm: 14 },
      { name: 'Pasadena', xKm: 10, yKm: -11 },
    ],
    note: 'The vast Los Angeles coastal basin spans ~50 km across, roughly the size of the Siljan Ring or Charlevoix impact structure.',
  },
  {
    id: 'sydney',
    name: 'Sydney',
    subtitle: 'Sydney Harbour, CBD & Western Suburbs',
    widthKm: 48,
    heightKm: 48,
    metroRadiusKm: 20,
    coreRadiusKm: 7,
    coastPath: 'M 10,-28 L 8,-10 L 6,-1 L 9,2 L 8,14 L 5,28 L 30,28 L 30,-28 Z',
    riverPath: 'M -20,1 L -6,2 L 4,0 L 8,-1',
    landmarks: [
      { name: 'Sydney CBD', xKm: 0, yKm: 0 },
      { name: 'Bondi', xKm: 6, yKm: 2 },
      { name: 'Parramatta', xKm: -18, yKm: -2 },
      { name: 'Botany Bay', xKm: 2, yKm: 11 },
    ],
    note: 'From Bondi Beach west to Parramatta spans ~24 km—almost identical to the diameter of Germany’s Nordlinger Ries crater.',
  },
];

const MOST_ENERGETIC_IDS = [
  'vredefort-impact-structure',
  'sudbury-basin',
  'chicxulub-crater',
  'yarrabubba-crater',
  'popigai-crater',
  'tunguska-event',
  'chelyabinsk-meteor',
  'bering-sea-bolide',
  'curuca-river-event',
  'sikhote-alin',
];

const BEST_SIMPLE_IDS = [
  'barringer-crater',
  'wolfe-creek-crater',
  'lonar-crater',
  'pingualuit-crater',
  'tswaing-crater',
  'tenoumer-crater',
  'roter-kamm-crater',
  'kamil-crater',
  'whitecourt-crater',
  'carancas-crater',
];

const STONY_MARTIAN_IDS = [
  'allende-meteorite',
  'murchison-meteorite',
  'alh-84001',
  'tissint-meteorite',
  'zagami-meteorite',
  'nakhla-meteorite',
  'yamato-000593',
  'ensisheim-meteorite',
  'fukang-pallasite',
  'brenham-pallasite',
];

function pickByIds(ids: string[], all: Impact[]): Impact[] {
  const byId = new Map(all.map((x) => [x.id, x]));
  return ids.map((id) => byId.get(id)).filter((x): x is Impact => Boolean(x));
}

export const LIST_DEFS: ListDef[] = [
  {
    id: 'largest-craters',
    title: 'Largest Confirmed Impact Craters',
    shortTitle: 'Largest Craters',
    eyebrow: 'Top 10 By Diameter',
    description:
      'The ten widest confirmed Earth impact structures and multi-ring basins ranked by estimated original rim-to-rim diameter in kilometers.',
    metricLabel: 'Diameter',
    getMetric: (x) => formatDiameterShort(x.diameter_km),
    filterSort: (impacts) =>
      impacts
        .filter((x) => x.diameter_km > 0)
        .sort((a, b) => b.diameter_km - a.diameter_km || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'oldest-craters',
    title: 'Oldest Surviving Craters',
    shortTitle: 'Oldest Craters',
    eyebrow: 'Top 10 Deep Time Scars',
    description:
      'Earth’s oldest surviving impact structures ranked by age in millions and billions of years—anchored inside stable Archean and Proterozoic shields.',
    metricLabel: 'Age',
    getMetric: (x) => x.year_or_age_display,
    filterSort: (impacts) =>
      impacts
        .filter((x) => x.diameter_km >= 1)
        .sort((a, b) => b.age_ma - a.age_ma || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'most-energetic',
    title: 'Most Energetic Events & Airbursts',
    shortTitle: 'Events & Airbursts',
    eyebrow: 'Cross-Scale Energy',
    description:
      'Five civilization-resetting giant basin impacts contrasted straight beside five benchmark modern airbursts and witnessed meteorite showers.',
    metricLabel: 'Energy',
    getMetric: (x) => formatEnergy(x.energy_mt_tnt),
    filterSort: (impacts) => pickByIds(MOST_ENERGETIC_IDS, impacts),
  },
  {
    id: 'best-preserved-simple',
    title: 'Best-Preserved Simple Craters',
    shortTitle: 'Simple Bowls',
    eyebrow: 'Top 10 Textbook Bowls',
    description:
      'Iconic young bowl-shaped simple craters from Arizona and Australia to Egypt, Peru, and Quebec where rims, ejecta, and steep walls remain crisp.',
    metricLabel: 'Diameter',
    getMetric: (x) => formatDiameterShort(x.diameter_km),
    filterSort: (impacts) => pickByIds(BEST_SIMPLE_IDS, impacts),
  },
  {
    id: 'lake-filled-basins',
    title: 'Lake-Filled Impact Basins',
    shortTitle: 'Impact Lakes',
    eyebrow: 'Top 10 Circular Waters',
    description:
      'The ten widest water-filled impact craters worldwide—ring-shaped reservoirs, twin shield lakes, Arctic climate archives, and volcanic-basalt craters.',
    metricLabel: 'Diameter',
    getMetric: (x) => formatDiameterShort(x.diameter_km),
    filterSort: (impacts) =>
      impacts
        .filter((x) => x.structure_id === 'lake-filled')
        .sort((a, b) => b.diameter_km - a.diameter_km || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'largest-meteorites',
    title: 'Largest Recovered Meteorites',
    shortTitle: 'Largest Meteorites',
    eyebrow: 'Top 10 By Mass',
    description:
      'The ten heaviest metallic iron meteorite masses recovered on Earth—led by Namibia’s 60-tonne Hoba block, Greenland’s Ahnighito, and Argentina’s El Chaco.',
    metricLabel: 'Mass',
    getMetric: (x) => formatMassShort(x.mass_kg),
    filterSort: (impacts) =>
      impacts
        .filter((x) => x.type_id === 'iron-meteorite' || x.type_id === 'stony-pallasite-meteorite')
        .sort((a, b) => b.mass_kg - a.mass_kg || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'stony-and-martian',
    title: 'Iconic Stony & Martian Meteorites',
    shortTitle: 'Stony & Martian',
    eyebrow: 'Top 10 Science Rocks',
    description:
      'Primordial carbonaceous chondrites, gem-studded pallasites, Europe’s oldest witnessed fall, and five landmark meteorites blasted straight off Mars.',
    metricLabel: 'Mass',
    getMetric: (x) => formatMassShort(x.mass_kg),
    filterSort: (impacts) => pickByIds(STONY_MARTIAN_IDS, impacts),
  },
  {
    id: 'north-american-structures',
    title: 'North American Impact Structures',
    shortTitle: 'North America',
    eyebrow: 'Top 10 Continental Craters',
    description:
      'The ten widest confirmed impact structures spanning Canada, the United States, and Mexico—from buried Chicxulub and Sudbury to Clearwater West.',
    metricLabel: 'Diameter',
    getMetric: (x) => formatDiameterShort(x.diameter_km),
    filterSort: (impacts) =>
      impacts
        .filter((x) => x.region_id === 'north-america' && x.diameter_km >= 1)
        .sort((a, b) => b.diameter_km - a.diameter_km || a.rank - b.rank)
        .slice(0, 10),
  },
];

export const listsMap = new Map<string, ListDef>(LIST_DEFS.map((l) => [l.id, l]));
