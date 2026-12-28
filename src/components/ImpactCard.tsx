import { Link } from 'react-router-dom';
import {
  formatEnergy,
  formatMassShort,
  getImpactBadgeLabel,
  structuresMap,
  typesMap,
} from '../data/db';
import type { Impact } from '../types';

interface Props {
  impact: Impact;
  showMetricBadge?: string;
}

export function ImpactCard({ impact, showMetricBadge }: Props) {
  const typeName = typesMap.get(impact.type_id)?.name ?? impact.type_id;
  const structureName = structuresMap.get(impact.structure_id)?.name ?? impact.structure_id;
  const isAirburst = impact.type_id === 'airburst-event';
  const isMeteorite =
    impact.type_id === 'iron-meteorite' || impact.type_id === 'stony-pallasite-meteorite';

  return (
    <Link to={`/impacts/${impact.id}/`} className="impact-card">
      <div className="card-top">
        <span className={`rank-badge ${isAirburst ? 'rank-ember' : ''}`}>
          {showMetricBadge ?? `#${impact.rank}`}
        </span>
        <span className={`tier-pill ${isAirburst ? 'tier-airburst' : isMeteorite ? 'tier-meteorite' : 'tier-crater'}`}>
          {getImpactBadgeLabel(impact)}
        </span>
      </div>

      <div className="card-body">
        <h3 className="card-title">{impact.name}</h3>
        <p className="card-location">
          {impact.locality}, {impact.country_name}
        </p>
        <p className="card-subtitle">
          {typeName} &middot; {structureName}
        </p>
      </div>

      <dl className="card-metrics">
        <div>
          <dt>Age / Date</dt>
          <dd>{impact.year_or_age_display}</dd>
        </div>
        <div>
          <dt>{isMeteorite ? 'Mass' : 'Energy'}</dt>
          <dd>{isMeteorite ? formatMassShort(impact.mass_kg) : formatEnergy(impact.energy_mt_tnt)}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{impact.exposed_status.split(' ')[0]}</dd>
        </div>
      </dl>
    </Link>
  );
}
