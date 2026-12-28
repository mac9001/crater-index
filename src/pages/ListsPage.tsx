import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ImpactCard } from '../components/ImpactCard';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  erasMap,
  formatDiameterShort,
  formatEnergy,
  formatMassShort,
  LIST_DEFS,
  listsMap,
  typesMap,
} from '../data/db';
import { buildListEditorial, HOME_FAQS } from '../data/prose';

export function ListsPage() {
  const { id } = useParams();

  if (!id) {
    return (
      <div className="container page-flow">
        <header className="group-header">
          <p className="eyebrow">Curated Rankings &middot; 8 Collections</p>
          <h1>Top 10 Crater &amp; Meteorite Lists</h1>
          <p className="hero-lead">
            Explore eight thematic Top 10 rankings computed straight from Crater Index’s normalized SQLite dataset—from
            Earth’s widest multi-ring basins and oldest Archean scars to airburst events, pristine impact lakes, heavy
            iron blocks, and landmark Martian meteorites.
          </p>
        </header>

        <section className="taxonomy-grid">
          {LIST_DEFS.map((list) => {
            const top = list.filterSort(dataset.impacts)[0];
            return (
              <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
                <span className="eyebrow">{list.eyebrow}</span>
                <h2>{list.title}</h2>
                <p className="muted">{list.description}</p>
                {top && (
                  <p className="tile-leader">
                    #1: <strong>{top.name}</strong> ({list.getMetric(top)})
                  </p>
                )}
              </Link>
            );
          })}
        </section>

        <article className="editorial-card">
          <h2>Why Track Impact Records Across Eight Different Lenses?</h2>
          <p>
            Ranking impact events purely by diameter spotlights ancient giants like Vredefort and Sudbury whose
            surface bowls eroded away billions of years ago. Switching to preservation spotlights young desert bowls
            like Barringer, Wolfe Creek, and Kamil; ranking by energy bridges extinction-scale basins with modern
            planetary defense hazards like Tunguska and Chelyabinsk; and tracking recovered mass reveals dense metal
            asteroid cores alongside lightweight but priceless Martian and carbonaceous chondrite falls.
          </p>
          <p>
            Every collection below updates automatically from our verified relational CSV database. Open any list for
            full cards, a responsive metric comparison table, regional analysis, and methodology FAQs—or compare any
            two entries concentrically inside the <Link to="/compare/">Crater Comparer</Link>.
          </p>
        </article>

        <FaqAccordion items={HOME_FAQS} />
      </div>
    );
  }

  const list = listsMap.get(id);
  if (!list) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>List Not Found</h1>
          <p className="muted">We could not find a curated list matching “{id}”.</p>
          <Link to="/lists/" className="btn-primary">
            View All Top 10 Lists
          </Link>
        </div>
      </div>
    );
  }

  const items = list.filterSort(dataset.impacts);
  const editorial = buildListEditorial(list, items);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Crater Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.shortTitle}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.description}</p>
      </header>

      <section className="impact-grid">
        {items.map((x, idx) => (
          <ImpactCard
            key={x.id}
            impact={x}
            showMetricBadge={`#${idx + 1} · ${list.getMetric(x)}`}
          />
        ))}
      </section>

      <ResponsiveTable
        caption={`${list.title} — ranked metric breakdown`}
        headers={['Entry', 'Country', 'Type', 'Era', list.metricLabel, 'Diameter', 'Energy', 'Mass']}
        rows={items.map((x) => ({
          key: x.id,
          header: <Link to={`/impacts/${x.id}/`}>{x.name}</Link>,
          numericIndices: [4, 5, 6, 7],
          cells: [
            <Link key="country" to={`/countries/${x.country_id}/`}>{x.country_name}</Link>,
            typesMap.get(x.type_id)?.name ?? x.type_id,
            erasMap.get(x.era_id)?.name ?? x.era_id,
            <span key="metric" className="mono ember-text">{list.getMetric(x)}</span>,
            <span key="d" className="mono">{formatDiameterShort(x.diameter_km)}</span>,
            <span key="e" className="mono">{formatEnergy(x.energy_mt_tnt)}</span>,
            <span key="m" className="mono">{formatMassShort(x.mass_kg)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Analysis &amp; Scientific Perspective</h2>
        {editorial.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={editorial.faqs} />

      <section className="section-block">
        <h2>Explore Other Top 10 Lists</h2>
        <div className="pill-rail">
          {LIST_DEFS.filter((l) => l.id !== list.id).map((l) => (
            <Link key={l.id} to={`/lists/${l.id}/`} className="pill-tag link-pill">
              {l.shortTitle}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
