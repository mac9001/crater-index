import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ImpactCard } from '../components/ImpactCard';
import { ImpactMap } from '../components/ImpactMap';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  countriesMap,
  dataset,
  erasMap,
  formatDiameterShort,
  formatEnergy,
  formatMassShort,
  regionsMap,
  structuresMap,
  typesMap,
} from '../data/db';
import { buildGroupEditorial, buildGroupFaqs, buildGroupStats } from '../data/prose';

export type GroupKind = 'region' | 'type' | 'era' | 'structure' | 'country';

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();

  let title = '';
  let eyebrow = '';
  let description = '';
  let items = dataset.impacts;
  let peers: Array<{ id: string; name: string; href: string }> = [];
  let parentRegion: { id: string; name: string } | undefined;

  if (kind === 'region') {
    const r = id ? regionsMap.get(id) : undefined;
    if (!r) return <NotFound label="region" id={id} />;
    title = r.name;
    eyebrow = 'Regional Impact Atlas';
    description = r.description;
    items = dataset.impacts.filter((x) => x.region_id === r.id);
    peers = dataset.regions
      .filter((x) => x.id !== r.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/regions/${x.id}/` }));
  } else if (kind === 'type') {
    const t = id ? typesMap.get(id) : undefined;
    if (!t) return <NotFound label="impact type" id={id} />;
    title = t.name;
    eyebrow = 'Impact Classification';
    description = t.description;
    items = dataset.impacts.filter((x) => x.type_id === t.id);
    peers = dataset.types
      .filter((x) => x.id !== t.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/types/${x.id}/` }));
  } else if (kind === 'era') {
    const e = id ? erasMap.get(id) : undefined;
    if (!e) return <NotFound label="geologic era" id={id} />;
    title = e.name;
    eyebrow = 'Geologic Era';
    description = e.description;
    items = dataset.impacts.filter((x) => x.era_id === e.id);
    peers = dataset.eras
      .filter((x) => x.id !== e.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/eras/${x.id}/` }));
  } else if (kind === 'structure') {
    const st = id ? structuresMap.get(id) : undefined;
    if (!st) return <NotFound label="preservation structure" id={id} />;
    title = st.name;
    eyebrow = 'Structural Expression';
    description = st.description;
    items = dataset.impacts.filter((x) => x.structure_id === st.id);
    peers = dataset.structures
      .filter((x) => x.id !== st.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/structures/${x.id}/` }));
  } else {
    const c = id ? countriesMap.get(id) : undefined;
    if (!c) return <NotFound label="country" id={id} />;
    title = c.name;
    parentRegion = regionsMap.get(c.region_id);
    eyebrow = `Country Profile · ${parentRegion?.name ?? c.region_id}`;
    description = `Confirmed impact craters, crater fields, atmospheric airbursts, and notable meteorites located in ${c.name}, complete with coordinates, ages, dimensions, and geological notes.`;
    items = dataset.impacts.filter((x) => x.country_id === c.id);
    peers = dataset.countries
      .filter((x) => x.region_id === c.region_id && x.id !== c.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/countries/${x.id}/` }));
  }

  const sortedItems = [...items].sort(
    (a, b) => b.diameter_km - a.diameter_km || b.mass_kg - a.mass_kg || a.rank - b.rank
  );
  const stats = buildGroupStats(sortedItems);
  const paragraphs = buildGroupEditorial(kind, id ?? '', title, sortedItems);
  const faqs = buildGroupFaqs(kind, title, sortedItems);
  const mapImpacts =
    kind === 'country' && parentRegion
      ? dataset.impacts.filter((x) => x.region_id === parentRegion.id)
      : sortedItems;

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Crater Index</Link>
        <span aria-hidden="true">/</span>
        {parentRegion ? (
          <>
            <Link to={`/regions/${parentRegion.id}/`}>{parentRegion.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        ) : (
          <>
            <Link to="/impacts/">Impacts</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title} — Craters &amp; Meteorites</h1>
        <p className="hero-lead">{description}</p>
        <dl className="hero-stats">
          <div>
            <dt>Entries</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Craters / Fields</dt>
            <dd>{stats.craterCount}</dd>
          </div>
          <div>
            <dt>Meteorites</dt>
            <dd>{stats.meteoriteCount}</dd>
          </div>
          <div>
            <dt>Airbursts</dt>
            <dd>{stats.airburstCount}</dd>
          </div>
          <div>
            <dt>Largest / Heaviest</dt>
            <dd>
              {stats.largest
                ? formatDiameterShort(stats.largest.diameter_km)
                : stats.heaviest
                  ? formatMassShort(stats.heaviest.mass_kg)
                  : stats.maxEnergy
                    ? formatEnergy(stats.maxEnergy.energy_mt_tnt)
                    : '—'}
            </dd>
          </div>
        </dl>
      </header>

      <section className="section-block">
        <ImpactMap
          impacts={mapImpacts}
          focusImpact={kind === 'country' && sortedItems.length === 1 ? sortedItems[0] : undefined}
          defaultZoom
          height={380}
        />
      </section>

      <section className="impact-grid">
        {sortedItems.map((x) => (
          <ImpactCard key={x.id} impact={x} />
        ))}
      </section>

      <ResponsiveTable
        caption={`${title} craters, airbursts, and meteorites`}
        headers={['Entry', 'Country', 'Type', 'Era', 'Structure', 'Diameter', 'Energy / Mass']}
        rows={sortedItems.map((x) => ({
          key: x.id,
          header: <Link to={`/impacts/${x.id}/`}>{x.name}</Link>,
          numericIndices: [5, 6],
          cells: [
            <Link key="country" to={`/countries/${x.country_id}/`}>{x.country_name}</Link>,
            typesMap.get(x.type_id)?.name ?? x.type_id,
            erasMap.get(x.era_id)?.name ?? x.era_id,
            structuresMap.get(x.structure_id)?.name ?? x.structure_id,
            <span key="d" className="mono">{formatDiameterShort(x.diameter_km)}</span>,
            <span key="em" className="mono">
              {x.mass_kg > 0 ? formatMassShort(x.mass_kg) : formatEnergy(x.energy_mt_tnt)}
            </span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Geological &amp; Historical Overview</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={faqs} />

      {peers.length > 0 && (
        <section className="section-block">
          <h2>Explore Related {kind === 'country' ? 'Countries in Region' : 'Categories'}</h2>
          <div className="pill-rail">
            {peers.map((p) => (
              <Link key={p.id} to={p.href} className="pill-tag link-pill">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NotFound({ label, id }: { label: string; id?: string }) {
  return (
    <div className="container page-flow">
      <div className="not-found">
        <h1>Category Not Found</h1>
        <p className="muted">No {label} matched “{id}” in Crater Index.</p>
        <Link to="/impacts/" className="btn-primary">
          Browse All Entries
        </Link>
      </div>
    </div>
  );
}
