import { describe, expect, it } from 'vitest';
import {
  CITY_FOOTPRINTS,
  countriesMap,
  dataset,
  erasMap,
  formatCoords,
  formatDiameter,
  formatEnergy,
  formatMass,
  impactsMap,
  LIST_DEFS,
  regionsMap,
  structuresMap,
  typesMap,
} from './db';

const REQUIRED_ENTRIES = [
  'chicxulub-crater',
  'vredefort-impact-structure',
  'sudbury-basin',
  'popigai-crater',
  'manicouagan-crater',
  'acraman-crater',
  'chesapeake-bay-impact-crater',
  'kara-crater',
  'morokweng-crater',
  'woodleigh-crater',
  'nordlinger-ries',
  'hiawatha-crater',
  'siljan-ring',
  'charlevoix-crater',
  'beaverhead-crater',
  'manson-crater',
  'montagnais-crater',
  'mistastin-crater',
  'clearwater-west-crater',
  'clearwater-east-crater',
  'bosumtwi-crater',
  'lonar-crater',
  'barringer-crater',
  'wolfe-creek-crater',
  'henbury-craters',
  'gosses-bluff',
  'shoemaker-crater',
  'tenoumer-crater',
  'aorounga-crater',
  'kamil-crater',
  'wabar-craters',
  'kaali-craters',
  'roter-kamm-crater',
  'tswaing-crater',
  'upheaval-dome',
  'wetumpka-crater',
  'sierra-madera-crater',
  'rochechouart-crater',
  'zhamanshin-crater',
  'elgygytgyn-crater',
  'pingualuit-crater',
  'brent-crater',
  'slate-islands-crater',
  'wanapitei-crater',
  'lake-saint-martin-crater',
  'carswell-crater',
  'haughton-crater',
  'strangways-crater',
  'yarrabubba-crater',
  'tookoonooka-crater',
  'araguainha-crater',
  'serra-da-cangalha',
  'vargeao-dome',
  'vista-alegre-crater',
  'kara-kul-crater',
  'tunguska-event',
  'chelyabinsk-meteor',
  'sikhote-alin',
  'hoba-meteorite',
  'willamette-meteorite',
  'cape-york-meteorite',
  'campo-del-cielo',
  'brenham-pallasite',
  'fukang-pallasite',
  'canyon-diablo-meteorite',
  'allende-meteorite',
  'murchison-meteorite',
  'tissint-meteorite',
  'zagami-meteorite',
  'nakhla-meteorite',
  'ensisheim-meteorite',
  'gibeon-meteorite',
  'bacubirito-meteorite',
  'el-chaco-meteorite',
];

describe('Crater Index normalized dataset', () => {
  it('contains exactly 100 unique entries ranked 1..100', () => {
    expect(dataset.impacts).toHaveLength(100);
    expect(dataset.counts.impacts).toBe(100);
    const ids = new Set(dataset.impacts.map((x) => x.id));
    expect(ids.size).toBe(100);
    const ranks = dataset.impacts.map((x) => x.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('includes all requested benchmark craters, events, and meteorites', () => {
    for (const id of REQUIRED_ENTRIES) {
      expect(impactsMap.has(id), `Missing required entry: ${id}`).toBe(true);
    }
  });

  it('covers 7 regions (all 7 continents), 7 types, 5 eras, 5 structures with zero unused lookups', () => {
    expect(dataset.regions).toHaveLength(7);
    expect(dataset.types).toHaveLength(7);
    expect(dataset.eras).toHaveLength(5);
    expect(dataset.structures).toHaveLength(5);
    expect(dataset.countries.length).toBeGreaterThanOrEqual(30);

    expect(new Set(dataset.impacts.map((x) => x.country_id)).size).toBe(dataset.countries.length);
    expect(new Set(dataset.impacts.map((x) => x.region_id)).size).toBe(7);
    expect(new Set(dataset.impacts.map((x) => x.type_id)).size).toBe(7);
    expect(new Set(dataset.impacts.map((x) => x.era_id)).size).toBe(5);
    expect(new Set(dataset.impacts.map((x) => x.structure_id)).size).toBe(5);
  });

  it('enforces valid foreign keys, numeric bounds, coordinates, and Wikipedia slugs', () => {
    for (const x of dataset.impacts) {
      expect(countriesMap.has(x.country_id), `${x.id} invalid country_id`).toBe(true);
      expect(regionsMap.has(x.region_id), `${x.id} invalid region_id`).toBe(true);
      expect(typesMap.has(x.type_id), `${x.id} invalid type_id`).toBe(true);
      expect(erasMap.has(x.era_id), `${x.id} invalid era_id`).toBe(true);
      expect(structuresMap.has(x.structure_id), `${x.id} invalid structure_id`).toBe(true);

      expect(x.lat).toBeGreaterThanOrEqual(-90);
      expect(x.lat).toBeLessThanOrEqual(90);
      expect(x.lon).toBeGreaterThanOrEqual(-180);
      expect(x.lon).toBeLessThanOrEqual(180);
      expect(x.diameter_km).toBeGreaterThanOrEqual(0);
      expect(x.depth_m).toBeGreaterThanOrEqual(0);
      expect(x.age_ma).toBeGreaterThanOrEqual(0);
      expect(x.impactor_size_m).toBeGreaterThanOrEqual(0);
      expect(x.mass_kg).toBeGreaterThanOrEqual(0);
      expect(x.energy_mt_tnt).toBeGreaterThanOrEqual(0);
      expect(x.wikipedia_slug.length).toBeGreaterThan(0);
      expect(x.summary.length).toBeGreaterThan(40);
      expect(x.geology_note.length).toBeGreaterThan(40);
      expect(x.significance_note.length).toBeGreaterThan(40);
    }
  });

  it('produces 8 curated Top 10 lists with 10 unique entries each', () => {
    expect(LIST_DEFS).toHaveLength(8);
    for (const def of LIST_DEFS) {
      const items = def.filterSort(dataset.impacts);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      const unique = new Set(items.map((x) => x.id));
      expect(unique.size, `List ${def.id} uniqueness`).toBe(10);
    }
  });

  it('includes 7 major city footprints for the overlay tool', () => {
    expect(CITY_FOOTPRINTS).toHaveLength(7);
    const ids = new Set(CITY_FOOTPRINTS.map((c) => c.id));
    for (const city of ['new-york', 'london', 'tokyo', 'paris', 'chicago', 'los-angeles', 'sydney']) {
      expect(ids.has(city), `Missing city footprint: ${city}`).toBe(true);
    }
  });

  it('formats measurements and coordinates cleanly', () => {
    expect(formatDiameter(180, 'km')).toContain('180 km');
    expect(formatDiameter(180, 'mi')).toContain('111.8 mi');
    expect(formatDiameter(0.045, 'km')).toContain('45 m');
    expect(formatEnergy(100000000)).toBe('100M Mt TNT');
    expect(formatEnergy(0.44)).toBe('440 kt TNT');
    expect(formatMass(60000)).toContain('60 t');
    expect(formatCoords(21.4, -89.517)).toBe('21.400° N, 89.517° W');
    expect(formatCoords(-76.717, 159.667)).toBe('76.717° S, 159.667° E');
  });
});
