import { Link, useParams } from 'react-router-dom';
import { CityOverlayTool } from '../components/CityOverlayTool';
import { FaqAccordion } from '../components/FaqAccordion';
import { ImpactMap } from '../components/ImpactMap';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  erasMap,
  formatCoords,
  formatDepth,
  formatDiameter,
  formatDiameterShort,
  formatEnergy,
  formatImpactorSize,
  formatMass,
  formatMassShort,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  getImpactBadgeLabel,
  getImpactStandings,
  impactsMap,
  regionsMap,
  structuresMap,
  typesMap,
} from '../data/db';
import { buildImpactEditorial, buildImpactFaqs } from '../data/prose';
import { getImpactMedia } from '../lib/media';

export function ImpactDetailPage() {
  const { id } = useParams();
  const impact = id ? impactsMap.get(id) : undefined;

  if (!impact) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>Entry Not Found</h1>
          <p className="muted">We could not locate a crater, airburst, or meteorite matching “{id}”.</p>
          <Link to="/impacts/" className="btn-primary">
            Return to All Entries
          </Link>
        </div>
      </div>
    );
  }

  const region = regionsMap.get(impact.region_id);
  const typeObj = typesMap.get(impact.type_id);
  const eraObj = erasMap.get(impact.era_id);
  const structureObj = structuresMap.get(impact.structure_id);
  const standings = getImpactStandings(impact);
  const editorial = buildImpactEditorial(impact);
  const faqs = buildImpactFaqs(impact);
  const media = getImpactMedia(impact.id);

  const regionalPeers = dataset.impacts.filter((x) => x.region_id === impact.region_id);
  const typePeers = dataset.impacts
    .filter((x) => x.type_id === impact.type_id && x.id !== impact.id)
    .sort((a, b) => b.diameter_km - a.diameter_km || b.mass_kg - a.mass_kg || a.rank - b.rank)
    .slice(0, 6);

  const isAirburst = impact.type_id === 'airburst-event';
  const isMeteorite =
    impact.type_id === 'iron-meteorite' || impact.type_id === 'stony-pallasite-meteorite';

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Crater Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/regions/${impact.region_id}/`}>{region?.name ?? impact.region_name}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/countries/${impact.country_id}/`}>{impact.country_name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{impact.name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          <span className="detail-rank">#{impact.rank}</span>
          {media ? (
            <img src={media.image640} alt={`${impact.name} visual`} className="detail-media-img" loading="lazy" />
          ) : (
            <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">
              <circle cx="32" cy="34" r="22" fill="#141418" stroke="#a1a1aa" strokeWidth="1.8" />
              {isAirburst ? (
                <>
                  <path d="M32 10 L35 28 L52 32 L35 36 L32 54 L29 36 L12 32 L29 28 Z" fill="#f97316" fillOpacity="0.88" />
                  <circle cx="32" cy="32" r="5" fill="#fed7aa" />
                </>
              ) : isMeteorite ? (
                <>
                  <polygon
                    points="22,20 42,16 50,30 43,48 21,46 14,32"
                    fill="#27272e"
                    stroke="#d4d4d8"
                    strokeWidth="2"
                  />
                  <circle cx="28" cy="30" r="3" fill="#0b0b0e" />
                  <circle cx="38" cy="36" r="3.5" fill="#0b0b0e" />
                  <circle cx="31" cy="40" r="2" fill="#f97316" />
                </>
              ) : (
                <>
                  <ellipse cx="32" cy="35" rx="16" ry="11" fill="#0b0b0e" stroke="#d4d4d8" strokeWidth="1.8" />
                  <ellipse cx="32" cy="35" rx="8" ry="5" fill="#1c1c22" stroke="#f97316" strokeWidth="1.2" />
                </>
              )}
            </svg>
          )}
          <span className={`tier-pill ${isAirburst ? 'tier-airburst' : isMeteorite ? 'tier-meteorite' : 'tier-crater'}`}>
            {getImpactBadgeLabel(impact)}
          </span>
          <span className="pill-tag">{impact.exposed_status}</span>
        </div>

        <div className="detail-main">
          <p className="eyebrow">
            {impact.locality}, {impact.country_name}
          </p>
          <h1>{impact.name}</h1>
          <div className="detail-pills">
            <Link to={`/types/${impact.type_id}/`} className="pill-tag link-pill">
              {typeObj?.name ?? impact.type_id}
            </Link>
            <Link to={`/eras/${impact.era_id}/`} className="pill-tag link-pill">
              {eraObj?.name ?? impact.era_id}
            </Link>
            <Link to={`/structures/${impact.structure_id}/`} className="pill-tag link-pill">
              {structureObj?.name ?? impact.structure_id}
            </Link>
            <Link to={`/regions/${impact.region_id}/`} className="pill-tag link-pill">
              {region?.name ?? impact.region_name}
            </Link>
          </div>
          <p className="detail-lead">{impact.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Crater Diameter</dt>
              <dd className="mono">{formatDiameter(impact.diameter_km)}</dd>
            </div>
            <div>
              <dt>Current Depth</dt>
              <dd className="mono">{formatDepth(impact.depth_m)}</dd>
            </div>
            <div>
              <dt>Age / Date</dt>
              <dd>{impact.year_or_age_display}</dd>
            </div>
            <div>
              <dt>Composition</dt>
              <dd>{impact.composition}</dd>
            </div>
            <div>
              <dt>Impactor / Size</dt>
              <dd className="mono">{formatImpactorSize(impact.impactor_size_m)}</dd>
            </div>
            <div>
              <dt>{impact.mass_kg > 0 ? 'Recovered Mass' : 'Est. Energy'}</dt>
              <dd className="mono">
                {impact.mass_kg > 0 ? formatMass(impact.mass_kg) : formatEnergy(impact.energy_mt_tnt)}
              </dd>
            </div>
            <div>
              <dt>Coordinates</dt>
              <dd className="mono">{formatCoords(impact.lat, impact.lon)}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                <a
                  href={`https://en.wikipedia.org/wiki/${impact.wikipedia_slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikipedia &nearr;
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="standings-grid" aria-label="Global rankings">
        {standings.diameterRank !== null && (
          <Link to="/lists/largest-craters/" className="standing-tile">
            <span>Diameter Rank</span>
            <strong>#{standings.diameterRank}</strong>
            <small>of {standings.totalCraters} craters/fields</small>
          </Link>
        )}
        <Link to="/lists/oldest-craters/" className="standing-tile">
          <span>Age Rank</span>
          <strong>#{standings.ageRank}</strong>
          <small>oldest to youngest</small>
        </Link>
        {standings.energyRank !== null && (
          <Link to="/lists/most-energetic/" className="standing-tile">
            <span>Energy Rank</span>
            <strong>#{standings.energyRank}</strong>
            <small>{formatEnergy(impact.energy_mt_tnt)}</small>
          </Link>
        )}
        {standings.massRank !== null && (
          <Link to="/lists/largest-meteorites/" className="standing-tile">
            <span>Mass Rank</span>
            <strong>#{standings.massRank}</strong>
            <small>{formatMassShort(impact.mass_kg)} recovered</small>
          </Link>
        )}
        <Link to={`/regions/${impact.region_id}/`} className="standing-tile">
          <span>Regional Rank</span>
          <strong>
            #{standings.regionRank}/{standings.regionTotal}
          </strong>
          <small>{region?.name}</small>
        </Link>
        <Link to={`/types/${impact.type_id}/`} className="standing-tile">
          <span>Type Rank</span>
          <strong>
            #{standings.typeRank}/{standings.typeTotal}
          </strong>
          <small>{typeObj?.name}</small>
        </Link>
      </section>

      {impact.diameter_km > 0 && <CityOverlayTool initialCraterId={impact.id} compact />}

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Geographic Position</p>
            <h2>Location &amp; Regional Peers</h2>
          </div>
          <Link to="/compare/">Compare with another entry &rarr;</Link>
        </div>
        <ImpactMap impacts={regionalPeers} focusImpact={impact} defaultZoom showLocalityStrip />
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Scientific &amp; Geological Dossier</p>
        <h2>Geology, Shock Evidence &amp; Planetary Significance</h2>
        <p>{impact.geology_note}</p>
        <p>{impact.significance_note}</p>
        <p>{editorial.scaleNarrative}</p>
        <p>{editorial.ageNarrative}</p>

        <h3>{editorial.labels.type} Mechanics &amp; Morphology</h3>
        <p>{editorial.typeGuide.mechanics}</p>
        <p>{editorial.typeGuide.morphology}</p>
        <p>{editorial.typeGuide.examplesNote}</p>

        <h3>{editorial.labels.era} Context</h3>
        <p>{editorial.eraGuide}</p>

        <h3>Preservation State: {editorial.labels.structure}</h3>
        <p>{editorial.structureGuide}</p>

        <h3>Regional Record: {editorial.labels.region}</h3>
        <p>{editorial.regionGuide.overview}</p>
        <p>{editorial.regionGuide.geology}</p>
        <p>{editorial.regionGuide.discovery}</p>
      </article>

      {typePeers.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Comparative Peers</p>
              <h2>Other {typeObj?.name ?? impact.type_id} Entries</h2>
            </div>
            <Link to={`/types/${impact.type_id}/`}>View all in category &rarr;</Link>
          </div>
          <ResponsiveTable
            caption={`Peer comparison of ${typeObj?.name ?? impact.type_id} entries`}
            headers={['Entry', 'Country', 'Diameter', 'Age / Date', 'Energy', 'Mass']}
            rows={typePeers.map((p) => ({
              key: p.id,
              header: <Link to={`/impacts/${p.id}/`}>{p.name}</Link>,
              numericIndices: [2, 4, 5],
              cells: [
                <Link key="country" to={`/countries/${p.country_id}/`}>{p.country_name}</Link>,
                <span key="d" className="mono">{formatDiameterShort(p.diameter_km)}</span>,
                p.year_or_age_display,
                <span key="e" className="mono">{formatEnergy(p.energy_mt_tnt)}</span>,
                <span key="m" className="mono">{formatMassShort(p.mass_kg)}</span>,
              ],
            }))}
          />
        </section>
      )}

      {impact.crosslinks.length > 0 && (
        <section className="section-block">
          <p className="eyebrow">Network Connections</p>
          <h2>Related Entries Across mainindex.fun</h2>
          <div className="cross-grid">
            {impact.crosslinks.map((x) => (
              <a
                key={`${x.target_site}-${x.target_slug}`}
                href={getCrosslinkUrl(x.target_site, x.target_slug)}
                target="_blank"
                rel="noreferrer"
                className="cross-card"
              >
                <span className="pill-tag">{getCrosslinkSiteLabel(x.target_site)}</span>
                <h3>{x.target_name} &nearr;</h3>
                <p className="muted">{x.relation_note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <FaqAccordion heading={`${impact.name} — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}
