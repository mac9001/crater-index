import { Link } from 'react-router-dom';
import { CityOverlayTool } from '../components/CityOverlayTool';
import { FaqAccordion } from '../components/FaqAccordion';
import { ImpactCard } from '../components/ImpactCard';
import { ImpactMap } from '../components/ImpactMap';
import { dataset, formatDiameterShort, formatMassShort, LIST_DEFS } from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function HomePage() {
  const featured = dataset.impacts.slice(0, 9);
  const largest = [...dataset.impacts]
    .filter((x) => x.diameter_km > 0)
    .sort((a, b) => b.diameter_km - a.diameter_km || a.rank - b.rank)
    .slice(0, 5);
  const heaviest = [...dataset.impacts]
    .filter((x) => x.mass_kg > 0)
    .sort((a, b) => b.mass_kg - a.mass_kg || a.rank - b.rank)
    .slice(0, 5);

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Global Planetary Impact Atlas &middot; 100 Confirmed Records</p>
        <h1>Craters &amp; Meteorites Index</h1>
        <p className="hero-lead">
          Explore 100 confirmed Earth impact craters, multi-ring basins, catastrophic airburst events, and iconic
          recovered meteorites spanning all seven continents and {dataset.counts.countries} countries and territories.
          Drop any crater directly over major cities at matched scale, inspect Natural Earth distribution maps, and
          compare impacts side by side.
        </p>
        <div className="hero-actions">
          <Link to="/impacts/" className="btn-primary">
            Browse All 100 Entries
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Compare Two Impacts
          </Link>
          <Link to="/lists/" className="btn-secondary">
            Explore Top 10 Lists
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Total Entries</dt>
            <dd>{dataset.counts.impacts}</dd>
          </div>
          <div>
            <dt>Craters &amp; Fields</dt>
            <dd>{dataset.counts.craters}</dd>
          </div>
          <div>
            <dt>Meteorites</dt>
            <dd>{dataset.counts.meteorites}</dd>
          </div>
          <div>
            <dt>Airbursts</dt>
            <dd>{dataset.counts.airbursts}</dd>
          </div>
          <div>
            <dt>Countries</dt>
            <dd>{dataset.counts.countries}</dd>
          </div>
        </dl>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive World Map</p>
            <h2>Global Distribution of Craters, Airbursts &amp; Meteorites</h2>
          </div>
          <p className="muted">
            Circle markers scale logarithmically by crater rim diameter. Click any marker to open its dossier.
          </p>
        </div>
        <ImpactMap impacts={dataset.impacts} height={440} defaultZoom={false} />
      </section>

      <CityOverlayTool initialCraterId="nordlinger-ries" />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Featured Structures</p>
            <h2>Giant Multi-Ring Basins &amp; Complex Craters</h2>
          </div>
          <Link to="/impacts/">View full directory &rarr;</Link>
        </div>
        <div className="impact-grid">
          {featured.map((x) => (
            <ImpactCard key={x.id} impact={x} />
          ))}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Largest Scars</p>
          <h2>Widest Confirmed Impact Craters</h2>
          <ol className="rank-list">
            {largest.map((x) => (
              <li key={x.id}>
                <Link to={`/impacts/${x.id}/`}>{x.name}</Link>
                <span className="mono silver-text">{formatDiameterShort(x.diameter_km)}</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/largest-craters/">Open full Top 10 Largest Craters list &rarr;</Link>
          </p>
        </div>

        <div className="panel-card">
          <p className="eyebrow">Heavy Metal</p>
          <h2>Heaviest Recovered Meteorites</h2>
          <ol className="rank-list">
            {heaviest.map((x) => (
              <li key={x.id}>
                <Link to={`/impacts/${x.id}/`}>{x.name}</Link>
                <span className="mono ember-text">{formatMassShort(x.mass_kg)}</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/largest-meteorites/">Open full Top 10 Largest Meteorites list &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Rankings</p>
            <h2>Eight Top 10 Impact &amp; Meteorite Lists</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Geography</p>
        <h2>Seven World Regions Across All Seven Continents</h2>
        <div className="taxonomy-grid">
          {dataset.regions.map((r) => {
            const count = dataset.impacts.filter((x) => x.region_id === r.id).length;
            return (
              <Link key={r.id} to={`/regions/${r.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} entries</span>
                <h3>{r.name}</h3>
                <p className="muted">{r.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Classification</p>
        <h2>Seven Crater, Airburst &amp; Meteorite Types</h2>
        <div className="taxonomy-grid">
          {dataset.types.map((t) => {
            const count = dataset.impacts.filter((x) => x.type_id === t.id).length;
            return (
              <Link key={t.id} to={`/types/${t.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} entries</span>
                <h3>{t.name}</h3>
                <p className="muted">{t.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Deep Time</p>
          <h2>Browse By Geologic Era</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.eras.map((e) => {
              const count = dataset.impacts.filter((x) => x.era_id === e.id).length;
              return (
                <Link key={e.id} to={`/eras/${e.id}/`} className="pill-tag link-pill">
                  {e.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>

        <div className="panel-card">
          <p className="eyebrow">Surface Expression</p>
          <h2>Browse By Preservation Structure</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.structures.map((st) => {
              const count = dataset.impacts.filter((x) => x.structure_id === st.id).length;
              return (
                <Link key={st.id} to={`/structures/${st.id}/`} className="pill-tag link-pill">
                  {st.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Planetary Geology Context</p>
        <h2>Why Earth’s Impact Record Is Rare, Fragmented &amp; Scientifically Vital</h2>
        <p>
          Unlike the airless Moon or dusty Mars, Earth actively erases its cosmic scars. Ocean subduction recycles
          roughly two-thirds of the planetary crust every few hundred million years, while rain, rivers, glaciation,
          and forest cover soften surface rims within millennia. Consequently, only stable Precambrian cratons,
          hyper-arid deserts, young volcanic plateaus, and polar blue-ice fields consistently retain confirmed impact
          evidence—from the 2.229-billion-year-old Yarrabubba core and colossal 300 km Vredefort dome to razor-fresh
          Holocene craters like Kamil and witnessed airbursts like Chelyabinsk.
        </p>
        <p>
          Crater Index brings these scattered records together inside one normalized SQLite atlas pairing verified
          coordinates, rim diameters, depths, ages, impactor estimates, kinetic yields, and recovered specimen masses.
          Use the interactive City Overlay tool above to visualize cosmic dimensions directly against human scale, or
          explore companion cross-links tying Chicxulub to Dino Index, flood-basalt craters to Volcano Index, and
          Andean and Pamir impact sites to Mountain Index.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
