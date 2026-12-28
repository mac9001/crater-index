import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  dataset,
  erasMap,
  formatDepth,
  formatDiameter,
  formatDiameterShort,
  formatEnergy,
  formatImpactorSize,
  formatMass,
  impactsMap,
  structuresMap,
  typesMap,
} from '../data/db';

interface Props {
  initialLeftId?: string;
  initialRightId?: string;
}

const PRESETS = [
  ['vredefort-impact-structure', 'chicxulub-crater', 'Vredefort vs. Chicxulub'],
  ['manicouagan-crater', 'nordlinger-ries', 'Manicouagan vs. Ries'],
  ['barringer-crater', 'wolfe-creek-crater', 'Barringer vs. Wolfe Creek'],
  ['tunguska-event', 'chelyabinsk-meteor', 'Tunguska vs. Chelyabinsk'],
  ['hoba-meteorite', 'cape-york-meteorite', 'Hoba vs. Cape York'],
];

export function CraterComparer({
  initialLeftId = 'chicxulub-crater',
  initialRightId = 'barringer-crater',
}: Props) {
  const uid = useId();
  const [leftId, setLeftId] = useState(
    impactsMap.has(initialLeftId) ? initialLeftId : dataset.impacts[0].id
  );
  const [rightId, setRightId] = useState(
    impactsMap.has(initialRightId) ? initialRightId : dataset.impacts[1].id
  );

  const left = impactsMap.get(leftId) ?? dataset.impacts[0];
  const right = impactsMap.get(rightId) ?? dataset.impacts[1];
  const sorted = [...dataset.impacts].sort((a, b) => a.name.localeCompare(b.name));

  const maxDiam = Math.max(left.diameter_km, right.diameter_km, 0.001);
  const hasCraters = left.diameter_km > 0 || right.diameter_km > 0;
  const leftR = left.diameter_km > 0 ? Math.max(6, (left.diameter_km / maxDiam) * 96) : 0;
  const rightR = right.diameter_km > 0 ? Math.max(6, (right.diameter_km / maxDiam) * 96) : 0;

  // Draw larger circle first so smaller one remains crisply visible inside
  const largerFirst = leftR >= rightR
    ? [
        { side: 'a', r: leftR, name: left.name, d: left.diameter_km, stroke: '#d4d4d8', fill: 'rgba(212,212,216,0.08)' },
        { side: 'b', r: rightR, name: right.name, d: right.diameter_km, stroke: '#f97316', fill: 'rgba(249,115,22,0.14)' },
      ]
    : [
        { side: 'b', r: rightR, name: right.name, d: right.diameter_km, stroke: '#f97316', fill: 'rgba(249,115,22,0.12)' },
        { side: 'a', r: leftR, name: left.name, d: left.diameter_km, stroke: '#d4d4d8', fill: 'rgba(212,212,216,0.14)' },
      ];

  const maxEnergy = Math.max(left.energy_mt_tnt, right.energy_mt_tnt, 0);
  const maxMass = Math.max(left.mass_kg, right.mass_kg, 0);
  const maxImpactor = Math.max(left.impactor_size_m, right.impactor_size_m, 1);

  return (
    <div className="comparer-card">
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Side-by-Side Analysis</p>
          <h2>Crater &amp; Meteorite Comparer</h2>
          <p className="muted">
            Select any two entries from the 100-site catalog to stack concentric rim diameters, impactor sizes,
            depths, ages, recovered masses, and estimated kinetic energies side by side.
          </p>
        </div>

        <div className="pill-rail" aria-label="Comparison presets">
          {PRESETS.map(([a, b, label]) => (
            <button
              key={label}
              type="button"
              className={`filter-pill ${leftId === a && rightId === b ? 'active' : ''}`}
              onClick={() => {
                setLeftId(a);
                setRightId(b);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="comparer-pickers">
        <div className="picker-field">
          <label htmlFor={`${uid}-left`}>Entry A (Silver Ring)</label>
          <select
            id={`${uid}-left`}
            className="select-input"
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
          >
            {sorted.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} ({x.country_name})
              </option>
            ))}
          </select>
        </div>

        <div className="picker-field">
          <label htmlFor={`${uid}-right`}>Entry B (Ember Ring)</label>
          <select
            id={`${uid}-right`}
            className="select-input"
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
          >
            {sorted.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} ({x.country_name})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="comparer-summary-grid">
        <article className="cmp-entity cmp-a">
          <div className="card-top">
            <span className="rank-badge">#{left.rank}</span>
            <span className="tier-pill">{typesMap.get(left.type_id)?.name}</span>
          </div>
          <h3>
            <Link to={`/impacts/${left.id}/`}>{left.name}</Link>
          </h3>
          <p className="muted">
            {left.locality}, {left.country_name}
          </p>
          <p className="cmp-big-score mono">
            {left.diameter_km > 0 ? formatDiameterShort(left.diameter_km) : left.mass_kg > 0 ? formatMass(left.mass_kg) : formatEnergy(left.energy_mt_tnt)}
          </p>
          <dl className="cmp-specs">
            <div><dt>Diameter</dt><dd>{formatDiameter(left.diameter_km)}</dd></div>
            <div><dt>Depth</dt><dd>{formatDepth(left.depth_m)}</dd></div>
            <div><dt>Age / Date</dt><dd>{left.year_or_age_display}</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(left.era_id)?.name}</dd></div>
            <div><dt>Impactor</dt><dd>{formatImpactorSize(left.impactor_size_m)}</dd></div>
            <div><dt>Energy</dt><dd>{formatEnergy(left.energy_mt_tnt)}</dd></div>
            <div><dt>Mass</dt><dd>{formatMass(left.mass_kg)}</dd></div>
            <div><dt>Structure</dt><dd>{structuresMap.get(left.structure_id)?.name}</dd></div>
          </dl>
        </article>

        <article className="cmp-entity cmp-b">
          <div className="card-top">
            <span className="rank-badge rank-ember">#{right.rank}</span>
            <span className="tier-pill tier-airburst">{typesMap.get(right.type_id)?.name}</span>
          </div>
          <h3>
            <Link to={`/impacts/${right.id}/`}>{right.name}</Link>
          </h3>
          <p className="muted">
            {right.locality}, {right.country_name}
          </p>
          <p className="cmp-big-score mono ember-text">
            {right.diameter_km > 0 ? formatDiameterShort(right.diameter_km) : right.mass_kg > 0 ? formatMass(right.mass_kg) : formatEnergy(right.energy_mt_tnt)}
          </p>
          <dl className="cmp-specs">
            <div><dt>Diameter</dt><dd>{formatDiameter(right.diameter_km)}</dd></div>
            <div><dt>Depth</dt><dd>{formatDepth(right.depth_m)}</dd></div>
            <div><dt>Age / Date</dt><dd>{right.year_or_age_display}</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(right.era_id)?.name}</dd></div>
            <div><dt>Impactor</dt><dd>{formatImpactorSize(right.impactor_size_m)}</dd></div>
            <div><dt>Energy</dt><dd>{formatEnergy(right.energy_mt_tnt)}</dd></div>
            <div><dt>Mass</dt><dd>{formatMass(right.mass_kg)}</dd></div>
            <div><dt>Structure</dt><dd>{structuresMap.get(right.structure_id)?.name}</dd></div>
          </dl>
        </article>
      </div>

      {hasCraters ? (
        <section className="cmp-height-box" aria-label="Concentric crater rim diameter overlay">
          <h3>Concentric Rim Diameter Overlay</h3>
          <svg
            viewBox="0 0 640 240"
            className="comparer-svg"
            role="img"
            aria-label={`Concentric circle comparison of ${left.name} (${formatDiameterShort(left.diameter_km)}) and ${right.name} (${formatDiameterShort(right.diameter_km)})`}
          >
            <line x1="20" y1="120" x2="620" y2="120" stroke="rgba(161,161,170,0.12)" strokeDasharray="4 4" />
            {largerFirst.map((c) =>
              c.r > 0 ? (
                <circle
                  key={c.side}
                  cx="320"
                  cy="120"
                  r={c.r}
                  fill={c.fill}
                  stroke={c.stroke}
                  strokeWidth="2.2"
                >
                  <title>{`${c.name}: ${formatDiameterShort(c.d)}`}</title>
                </circle>
              ) : null
            )}
            <circle cx="320" cy="120" r="2.5" fill="#f97316" />
            <text x="150" y="114" textAnchor="end" className="cmp-val">
              {left.name.slice(0, 24)}
            </text>
            <text x="150" y="132" textAnchor="end" className="cmp-axis">
              {formatDiameterShort(left.diameter_km)}
            </text>
            <text x="490" y="114" textAnchor="start" className="cmp-val">
              {right.name.slice(0, 24)}
            </text>
            <text x="490" y="132" textAnchor="start" className="cmp-axis">
              {formatDiameterShort(right.diameter_km)}
            </text>
          </svg>
        </section>
      ) : null}

      <section className="cmp-axes" aria-label="Proportional magnitude bars">
        <h3>Scale Comparison Bars</h3>
        <div className="cmp-axis-row">
          <div className="cmp-axis-meta">
            <span className="mono silver-text">{formatImpactorSize(left.impactor_size_m).split(' (')[0]}</span>
            <strong>Impactor / Specimen Size</strong>
            <span className="mono ember-text">{formatImpactorSize(right.impactor_size_m).split(' (')[0]}</span>
          </div>
          <div className="cmp-axis-bars">
            <progress max={maxImpactor} value={left.impactor_size_m} className="metric-progress progress-zinc">
              {left.name}
            </progress>
            <progress max={maxImpactor} value={right.impactor_size_m} className="metric-progress progress-ember">
              {right.name}
            </progress>
          </div>
        </div>

        {maxEnergy > 0 && (
          <div className="cmp-axis-row">
            <div className="cmp-axis-meta">
              <span className="mono silver-text">{formatEnergy(left.energy_mt_tnt)}</span>
              <strong>Estimated Energy (linear)</strong>
              <span className="mono ember-text">{formatEnergy(right.energy_mt_tnt)}</span>
            </div>
            <div className="cmp-axis-bars">
              <progress max={maxEnergy} value={left.energy_mt_tnt} className="metric-progress progress-zinc">
                {left.name}
              </progress>
              <progress max={maxEnergy} value={right.energy_mt_tnt} className="metric-progress progress-ember">
                {right.name}
              </progress>
            </div>
          </div>
        )}

        {maxMass > 0 && (
          <div className="cmp-axis-row">
            <div className="cmp-axis-meta">
              <span className="mono silver-text">{formatMass(left.mass_kg).split(' (')[0]}</span>
              <strong>Recovered Meteorite Mass</strong>
              <span className="mono ember-text">{formatMass(right.mass_kg).split(' (')[0]}</span>
            </div>
            <div className="cmp-axis-bars">
              <progress max={maxMass} value={left.mass_kg} className="metric-progress progress-zinc">
                {left.name}
              </progress>
              <progress max={maxMass} value={right.mass_kg} className="metric-progress progress-ember">
                {right.name}
              </progress>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
