import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ImpactCard } from '../components/ImpactCard';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  erasMap,
  formatDiameterShort,
  formatEnergy,
  formatMassShort,
  structuresMap,
  typesMap,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

type SortKey = 'rank' | 'diameter' | 'oldest' | 'youngest' | 'energy' | 'mass' | 'name';

export function ImpactsPage() {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [regionId, setRegionId] = useState('all');
  const [typeId, setTypeId] = useState('all');
  const [eraId, setEraId] = useState('all');
  const [structureId, setStructureId] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dataset.impacts.filter((x) => {
      if (regionId !== 'all' && x.region_id !== regionId) return false;
      if (typeId !== 'all' && x.type_id !== typeId) return false;
      if (eraId !== 'all' && x.era_id !== eraId) return false;
      if (structureId !== 'all' && x.structure_id !== structureId) return false;
      if (q) {
        const hay = `${x.name} ${x.country_name} ${x.locality} ${x.composition} ${x.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'diameter') return b.diameter_km - a.diameter_km || a.rank - b.rank;
      if (sortBy === 'oldest') return b.age_ma - a.age_ma || a.rank - b.rank;
      if (sortBy === 'youngest') return a.age_ma - b.age_ma || a.rank - b.rank;
      if (sortBy === 'energy') return b.energy_mt_tnt - a.energy_mt_tnt || a.rank - b.rank;
      if (sortBy === 'mass') return b.mass_kg - a.mass_kg || a.rank - b.rank;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.rank - b.rank;
    });
  }, [query, regionId, typeId, eraId, structureId, sortBy]);

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Complete Directory &middot; {dataset.counts.impacts} Records</p>
        <h1>All Impact Craters, Airbursts &amp; Meteorites</h1>
        <p className="hero-lead">
          Filter all 100 verified Earth impact structures, crater fields, atmospheric bolide airbursts, and notable
          recovered iron, stony, and pallasite meteorites across seven continents—switching freely between visual
          cards and a responsive sortable data table.
        </p>
      </header>

      <section className="filter-panel" aria-label="Filter impacts and meteorites">
        <div className="search-toolbar">
          <label htmlFor={`${uid}-q`} className="visually-hidden">
            Search impacts and meteorites
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            className="search-input"
            placeholder="Search name, country, region, composition..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <label htmlFor={`${uid}-sort`} className="visually-hidden">
            Sort results
          </label>
          <select
            id={`${uid}-sort`}
            className="select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="rank">Sort: Atlas Rank</option>
            <option value="diameter">Sort: Largest Diameter</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="youngest">Sort: Youngest First</option>
            <option value="energy">Sort: Highest Energy</option>
            <option value="mass">Sort: Heaviest Specimen</option>
            <option value="name">Sort: A–Z Name</option>
          </select>

          <div className="mode-switcher" role="group" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              Cards
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>

        <div className="filter-row">
          <select
            aria-label="Filter by region"
            className="select-input"
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
          >
            <option value="all">All Regions (7)</option>
            {dataset.regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by impact type"
            className="select-input"
            value={typeId}
            onChange={(e) => setTypeId(e.target.value)}
          >
            <option value="all">All Types (7)</option>
            {dataset.types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by geologic era"
            className="select-input"
            value={eraId}
            onChange={(e) => setEraId(e.target.value)}
          >
            <option value="all">All Eras (5)</option>
            {dataset.eras.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by structural expression"
            className="select-input"
            value={structureId}
            onChange={(e) => setStructureId(e.target.value)}
          >
            <option value="all">All Structures (5)</option>
            {dataset.structures.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>
        </div>

        <p className="results-meta">
          Showing <strong>{filtered.length}</strong> of {dataset.counts.impacts} records.
        </p>
      </section>

      {viewMode === 'grid' ? (
        <section className="impact-grid" aria-label="Filtered impacts grid">
          {filtered.map((x) => (
            <ImpactCard key={x.id} impact={x} />
          ))}
        </section>
      ) : (
        <ResponsiveTable
          caption={`Filtered directory showing ${filtered.length} craters, airbursts, and meteorites`}
          headers={['Name', 'Country', 'Type', 'Era', 'Structure', 'Diameter', 'Age / Date', 'Energy / Mass']}
          rows={filtered.map((x) => ({
            key: x.id,
            header: <Link to={`/impacts/${x.id}/`}>{x.name}</Link>,
            numericIndices: [5, 7],
            cells: [
              <Link key="country" to={`/countries/${x.country_id}/`}>{x.country_name}</Link>,
              typesMap.get(x.type_id)?.name ?? x.type_id,
              erasMap.get(x.era_id)?.name ?? x.era_id,
              structuresMap.get(x.structure_id)?.name ?? x.structure_id,
              <span key="d" className="mono">{formatDiameterShort(x.diameter_km)}</span>,
              x.year_or_age_display,
              <span key="em" className="mono">
                {x.mass_kg > 0 ? formatMassShort(x.mass_kg) : formatEnergy(x.energy_mt_tnt)}
              </span>,
            ],
          }))}
        />
      )}

      <article className="editorial-card">
        <h2>Navigating Earth’s Impact &amp; Meteorite Taxonomy</h2>
        <p>
          Every record above originates inside normalized relational CSV tables compiled with strict foreign-key and
          numeric range checks into SQLite. Use the classification selector to isolate giant multi-ring basins from
          razor-sharp simple bowls, airburst events lacking craters, or dense metallic iron and Martian meteorite
          specimens. Filter by structural state to compare buried marine-shelf craters imaged by seismic reflection
          against exposed desert rims and lake-filled paleoclimate archives.
        </p>
        <p>
          Want to see how a real crater stacks up visually against human geography? Open the{' '}
          <Link to="/compare/">Crater Comparer</Link> to overlay any two records concentrically, visit any crater
          dossier to drop its rim straight onto New York, London, Tokyo, Paris, Chicago, Los Angeles, or Sydney, or
          explore our eight curated <Link to="/lists/">Top 10 Lists</Link>.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
