// Builds db/impacts.sqlite (foreign keys + CHECK constraints enforced) and src/data/impacts.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/impacts.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE structures (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT NOT NULL UNIQUE,
  region_id TEXT NOT NULL REFERENCES regions(id)
);
CREATE TABLE impacts (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  country_id TEXT NOT NULL REFERENCES countries(id),
  locality TEXT NOT NULL,
  type_id TEXT NOT NULL REFERENCES types(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  structure_id TEXT NOT NULL REFERENCES structures(id),
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  diameter_km REAL NOT NULL CHECK (diameter_km >= 0),
  depth_m REAL NOT NULL CHECK (depth_m >= 0),
  age_ma REAL NOT NULL CHECK (age_ma >= 0),
  year_or_age_display TEXT NOT NULL,
  composition TEXT NOT NULL,
  impactor_size_m REAL NOT NULL CHECK (impactor_size_m >= 0),
  mass_kg REAL NOT NULL CHECK (mass_kg >= 0),
  energy_mt_tnt REAL NOT NULL CHECK (energy_mt_tnt >= 0),
  exposed_status TEXT NOT NULL,
  wikipedia_slug TEXT NOT NULL,
  summary TEXT NOT NULL,
  geology_note TEXT NOT NULL,
  significance_note TEXT NOT NULL
);
CREATE TABLE impact_crosslinks (
  impact_id TEXT NOT NULL REFERENCES impacts(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('dino', 'landmark', 'volcano', 'mountain')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (impact_id, target_site, target_slug)
);
`);

const tables = ['regions', 'types', 'eras', 'structures', 'countries', 'impacts', 'impact_crosslinks'];
db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const regions = all('SELECT * FROM regions ORDER BY sort_order');
const types = all('SELECT * FROM types ORDER BY sort_order');
const eras = all('SELECT * FROM eras ORDER BY sort_order');
const structures = all('SELECT * FROM structures ORDER BY sort_order');
const countries = all('SELECT * FROM countries ORDER BY name');
const countryById = new Map(countries.map((c) => [c.id, c]));
const regionById = new Map(regions.map((r) => [r.id, r]));
const impactRows = all('SELECT * FROM impacts ORDER BY rank');
const crossRows = all('SELECT * FROM impact_crosslinks ORDER BY impact_id, target_site, target_name');

if (impactRows.length !== 100) {
  throw new Error(`Expected exactly 100 impacts, got ${impactRows.length}`);
}

const byDiameter = [...impactRows].sort((a, b) => b.diameter_km - a.diameter_km || a.rank - b.rank);
const diameterRank = new Map(byDiameter.map((x, i) => [x.id, x.diameter_km > 0 ? i + 1 : null]));

const byAge = [...impactRows].sort((a, b) => b.age_ma - a.age_ma || a.rank - b.rank);
const ageRank = new Map(byAge.map((x, i) => [x.id, i + 1]));

const byEnergy = [...impactRows].sort((a, b) => b.energy_mt_tnt - a.energy_mt_tnt || a.rank - b.rank);
const energyRank = new Map(byEnergy.map((x, i) => [x.id, x.energy_mt_tnt > 0 ? i + 1 : null]));

const byMass = [...impactRows].sort((a, b) => b.mass_kg - a.mass_kg || a.rank - b.rank);
const massRank = new Map(byMass.map((x, i) => [x.id, x.mass_kg > 0 ? i + 1 : null]));

const impacts = impactRows.map((x) => {
  const country = countryById.get(x.country_id);
  const regionId = country?.region_id ?? 'north-america';
  const region = regionById.get(regionId);
  const crosslinks = crossRows
    .filter((c) => c.impact_id === x.id)
    .map((c) => ({
      target_site: c.target_site,
      target_slug: c.target_slug,
      target_name: c.target_name,
      relation_note: c.relation_note,
    }));

  return {
    ...x,
    country_name: country?.name ?? x.country_id,
    country_iso2: country?.iso2 ?? x.country_id.toUpperCase(),
    region_id: regionId,
    region_name: region?.name ?? regionId,
    diameter_rank: diameterRank.get(x.id) ?? null,
    age_rank: ageRank.get(x.id) ?? 1,
    energy_rank: energyRank.get(x.id) ?? null,
    mass_rank: massRank.get(x.id) ?? null,
    crosslinks,
  };
});

// Verify zero unused lookups
const checkUsed = (lookup, field, label) => {
  const used = new Set(impacts.map((x) => x[field]));
  const unused = lookup.filter((item) => !used.has(item.id)).map((item) => item.id);
  if (unused.length > 0) {
    throw new Error(`Unused ${label}: ${unused.join(', ')}`);
  }
};

checkUsed(countries, 'country_id', 'countries');
checkUsed(regions, 'region_id', 'regions');
checkUsed(types, 'type_id', 'types');
checkUsed(eras, 'era_id', 'eras');
checkUsed(structures, 'structure_id', 'structures');

const craterCount = impacts.filter((x) => x.diameter_km > 0).length;
const meteoriteCount = impacts.filter(
  (x) => x.type_id === 'iron-meteorite' || x.type_id === 'stony-pallasite-meteorite'
).length;
const airburstCount = impacts.filter((x) => x.type_id === 'airburst-event').length;

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    impacts: impacts.length,
    craters: craterCount,
    meteorites: meteoriteCount,
    airbursts: airburstCount,
    regions: regions.length,
    types: types.length,
    eras: eras.length,
    structures: structures.length,
    countries: countries.length,
    crosslinks: crossRows.length,
  },
  regions,
  types,
  eras,
  structures,
  countries,
  impacts,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/impacts.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/impacts.sqlite and src/data/impacts.json: ${impacts.length} entries (${craterCount} craters/fields, ${meteoriteCount} meteorites, ${airburstCount} airbursts) across ${countries.length} countries and ${regions.length} regions, ${crossRows.length} crosslinks.`
);
