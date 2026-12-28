import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CITY_FOOTPRINTS,
  dataset,
  formatDiameter,
  formatDiameterShort,
  formatEnergy,
  formatImpactorSize,
} from '../data/db';

interface Props {
  initialCraterId?: string;
  compact?: boolean;
}

const CRATER_PRESETS = [
  ['barringer-crater', 'Barringer (1.2 km)'],
  ['nordlinger-ries', 'Ries (24 km)'],
  ['clearwater-west-crater', 'Clearwater W. (36 km)'],
  ['manicouagan-crater', 'Manicouagan (100 km)'],
  ['chicxulub-crater', 'Chicxulub (180 km)'],
  ['vredefort-impact-structure', 'Vredefort (300 km)'],
];

export function CityOverlayTool({ initialCraterId = 'nordlinger-ries', compact = false }: Props) {
  const uid = useId();
  const craters = useMemo(
    () =>
      dataset.impacts
        .filter((x) => x.diameter_km > 0)
        .sort((a, b) => b.diameter_km - a.diameter_km || a.name.localeCompare(b.name)),
    []
  );

  const validInitial = craters.some((c) => c.id === initialCraterId) ? initialCraterId : 'nordlinger-ries';
  const [craterId, setCraterId] = useState(validInitial);
  const [cityId, setCityId] = useState('new-york');
  const [unit, setUnit] = useState<'km' | 'mi'>('km');
  const [showEjecta, setShowEjecta] = useState(true);

  const crater = craters.find((c) => c.id === craterId) ?? craters[0];
  const city = CITY_FOOTPRINTS.find((c) => c.id === cityId) ?? CITY_FOOTPRINTS[0];

  const rimRadiusKm = crater.diameter_km / 2;
  // Illustrative continuous ejecta blanket radius ~2.5x rim diameter
  const ejectaRadiusKm = crater.diameter_km * 2.5;
  const maxFeatureRadiusKm = showEjecta ? ejectaRadiusKm : rimRadiusKm;

  // Choose SVG half-width in km so both city reference and selected crater/ejecta stay legible
  const baseCityHalfKm = Math.max(city.metroRadiusKm * 1.35, 22);
  const viewHalfKm = Math.max(
    crater.diameter_km < 0.8 ? 3 : crater.diameter_km < 5 ? 12 : baseCityHalfKm,
    maxFeatureRadiusKm * 1.18
  );

  const sizePx = 560;
  const center = sizePx / 2;
  const kmToPx = (km: number) => (km / viewHalfKm) * (sizePx * 0.44);

  const scaleStepKm = useMemo(() => {
    const target = viewHalfKm / 3.2;
    const steps = [0.25, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 150, 200, 250, 500];
    return steps.find((s) => s >= target) ?? 500;
  }, [viewHalfKm]);

  const referenceRings = [scaleStepKm, scaleStepKm * 2, scaleStepKm * 3].filter(
    (r) => r < viewHalfKm * 1.04
  );

  const craterAreaKm2 = Math.PI * rimRadiusKm * rimRadiusKm;
  const craterAreaDisplay =
    unit === 'mi'
      ? `${(craterAreaKm2 * 0.386102).toLocaleString('en-US', { maximumFractionDigits: craterAreaKm2 > 10 ? 0 : 2 })} mi²`
      : `${craterAreaKm2.toLocaleString('en-US', { maximumFractionDigits: craterAreaKm2 > 10 ? 0 : 2 })} km²`;

  const ratioVsMetro = crater.diameter_km / (city.metroRadiusKm * 2);
  const ratioLabel =
    ratioVsMetro >= 1
      ? `${ratioVsMetro.toFixed(1)}× wider than ${city.name.split(' / ')[0]} metro belt`
      : `${(ratioVsMetro * 100).toFixed(ratioVsMetro < 0.1 ? 1 : 0)}% of ${city.name.split(' / ')[0]} metro width`;

  const fmtDist = (km: number) => {
    if (unit === 'mi') {
      const mi = km * 0.621371;
      return `${mi.toLocaleString('en-US', { maximumFractionDigits: mi >= 10 ? 0 : 1 })} mi`;
    }
    return `${km.toLocaleString('en-US', { maximumFractionDigits: km >= 10 ? 0 : 1 })} km`;
  };

  return (
    <section className={`overlay-card ${compact ? 'overlay-compact' : ''}`} aria-labelledby={`${uid}-heading`}>
      <div className="overlay-head">
        <div>
          <p className="eyebrow">Interactive Scale Simulator</p>
          <h2 id={`${uid}-heading`}>Drop a Crater Over Your City</h2>
          <p className="muted">
            Overlay any confirmed impact crater’s rim diameter and illustrative continuous ejecta blanket
            (~2.5&times; diameter) onto schematic metropolitan footprints at matched true scale.
          </p>
        </div>

        <div className="mode-switcher" role="group" aria-label="Distance units">
          <button
            type="button"
            className={`tab-btn ${unit === 'km' ? 'active' : ''}`}
            onClick={() => setUnit('km')}
          >
            km
          </button>
          <button
            type="button"
            className={`tab-btn ${unit === 'mi' ? 'active' : ''}`}
            onClick={() => setUnit('mi')}
          >
            mi
          </button>
        </div>
      </div>

      <div className="pill-rail" aria-label="Crater scale presets">
        {CRATER_PRESETS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`filter-pill ${craterId === id ? 'active' : ''}`}
            onClick={() => setCraterId(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="overlay-controls">
        <div className="picker-field">
          <label htmlFor={`${uid}-crater`}>Impact Crater / Field</label>
          <select
            id={`${uid}-crater`}
            className="select-input"
            value={craterId}
            onChange={(e) => setCraterId(e.target.value)}
          >
            {craters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({formatDiameterShort(c.diameter_km, unit)})
              </option>
            ))}
          </select>
        </div>

        <div className="picker-field">
          <label htmlFor={`${uid}-city`}>Reference City Footprint</label>
          <select
            id={`${uid}-city`}
            className="select-input"
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
          >
            {CITY_FOOTPRINTS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.subtitle}
              </option>
            ))}
          </select>
        </div>

        <label className="checkbox-label overlay-ejecta-toggle" htmlFor={`${uid}-ejecta`}>
          <input
            id={`${uid}-ejecta`}
            type="checkbox"
            checked={showEjecta}
            onChange={(e) => setShowEjecta(e.target.checked)}
          />
          <span>Show illustrative ejecta blanket (~2.5&times; diameter)</span>
        </label>
      </div>

      <div className="overlay-stage">
        <div className="overlay-svg-frame">
          <svg
            viewBox={`0 0 ${sizePx} ${sizePx}`}
            className="overlay-svg"
            role="img"
            aria-label={`Concentric scale overlay comparing ${crater.name} (${formatDiameter(crater.diameter_km, unit)} rim diameter) centered over ${city.name}${showEjecta ? ` with an illustrative ejecta radius of ${fmtDist(ejectaRadiusKm)}` : ''}`}
          >
            <defs>
              <pattern
                id={`${uid}-grid`}
                width={Math.max(12, kmToPx(scaleStepKm / 2))}
                height={Math.max(12, kmToPx(scaleStepKm / 2))}
                patternUnits="userSpaceOnUse"
              >
                <path
                  d={`M ${Math.max(12, kmToPx(scaleStepKm / 2))} 0 L 0 0 0 ${Math.max(12, kmToPx(scaleStepKm / 2))}`}
                  fill="none"
                  stroke="rgba(161, 161, 170, 0.08)"
                  strokeWidth="1"
                />
              </pattern>
              <radialGradient id={`${uid}-crater-fill`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(24, 24, 29, 0.72)" />
                <stop offset="72%" stopColor="rgba(11, 11, 14, 0.56)" />
                <stop offset="94%" stopColor="rgba(212, 212, 216, 0.24)" />
                <stop offset="100%" stopColor="rgba(249, 115, 22, 0.38)" />
              </radialGradient>
              <radialGradient id={`${uid}-ejecta-fill`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(249, 115, 22, 0.14)" />
                <stop offset="75%" stopColor="rgba(249, 115, 22, 0.06)" />
                <stop offset="100%" stopColor="rgba(249, 115, 22, 0)" />
              </radialGradient>
            </defs>

            <rect width={sizePx} height={sizePx} rx="12" fill="#09090c" />
            <rect width={sizePx} height={sizePx} rx="12" fill={`url(#${uid}-grid)`} />

            {/* Reference distance rings */}
            {referenceRings.map((r) => {
              const px = kmToPx(r);
              return (
                <g key={r}>
                  <circle
                    cx={center}
                    cy={center}
                    r={px}
                    fill="none"
                    stroke="rgba(113, 113, 122, 0.28)"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />
                  <text
                    x={center}
                    y={center - px - 4}
                    textAnchor="middle"
                    className="overlay-ring-label"
                  >
                    {fmtDist(r)}
                  </text>
                </g>
              );
            })}

            {/* Schematic city coastline / river */}
            <g transform={`translate(${center}, ${center}) scale(${kmToPx(1)})`}>
              {city.coastPath && (
                <path
                  d={city.coastPath}
                  fill="rgba(39, 39, 48, 0.7)"
                  stroke="rgba(161, 161, 170, 0.22)"
                  strokeWidth={1.2 / kmToPx(1)}
                />
              )}
              {city.riverPath && (
                <path
                  d={city.riverPath}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.45)"
                  strokeWidth={Math.max(1.2, 2.2) / kmToPx(1)}
                  strokeLinecap="round"
                />
              )}
              {/* City metro & core rings */}
              <circle
                cx={0}
                cy={0}
                r={city.metroRadiusKm}
                fill="rgba(161, 161, 170, 0.05)"
                stroke="rgba(161, 161, 170, 0.48)"
                strokeWidth={1.2 / kmToPx(1)}
                strokeDasharray={`${5 / kmToPx(1)} ${4 / kmToPx(1)}`}
              />
              <circle
                cx={0}
                cy={0}
                r={city.coreRadiusKm}
                fill="rgba(212, 212, 216, 0.07)"
                stroke="rgba(212, 212, 216, 0.65)"
                strokeWidth={1.2 / kmToPx(1)}
              />
            </g>

            {/* Illustrative ejecta blanket (~2.5x rim diameter radius) */}
            {showEjecta && (
              <g>
                <circle
                  cx={center}
                  cy={center}
                  r={Math.max(4, kmToPx(ejectaRadiusKm))}
                  fill={`url(#${uid}-ejecta-fill)`}
                  stroke="#f97316"
                  strokeWidth="1.6"
                  strokeDasharray="6 5"
                  strokeOpacity="0.88"
                />
              </g>
            )}

            {/* Crater rim circle */}
            <circle
              cx={center}
              cy={center}
              r={Math.max(3, kmToPx(rimRadiusKm))}
              fill={`url(#${uid}-crater-fill)`}
              stroke="#e4e4e7"
              strokeWidth="2.4"
            />

            {/* Central uplift marker for complex craters */}
            {crater.diameter_km >= 4 && kmToPx(rimRadiusKm) > 16 && (
              <circle
                cx={center}
                cy={center}
                r={Math.max(2.5, kmToPx(rimRadiusKm) * 0.24)}
                fill="none"
                stroke="#f97316"
                strokeOpacity="0.72"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            )}

            {/* City landmark points when legible */}
            {city.landmarks.map((lm) => {
              const px = center + kmToPx(lm.xKm);
              const py = center + kmToPx(lm.yKm);
              if (px < 36 || px > sizePx - 36 || py < 28 || py > sizePx - 28) return null;
              return (
                <g key={lm.name}>
                  <circle cx={px} cy={py} r="2.8" fill="#e4e4e7" />
                  <text x={px + 6} y={py + 3} className="overlay-landmark-label">
                    {lm.name}
                  </text>
                </g>
              );
            })}

            {/* Center crosshair */}
            <line x1={center - 6} y1={center} x2={center + 6} y2={center} stroke="#f97316" strokeWidth="1.3" />
            <line x1={center} y1={center - 6} x2={center} y2={center + 6} stroke="#f97316" strokeWidth="1.3" />

            {/* Rim dimension bar along bottom */}
            <g transform={`translate(${center}, ${sizePx - 24})`}>
              <line
                x1={-Math.min(200, Math.max(10, kmToPx(rimRadiusKm)))}
                y1={0}
                x2={Math.min(200, Math.max(10, kmToPx(rimRadiusKm)))}
                y2={0}
                stroke="#d4d4d8"
                strokeWidth="1.5"
              />
              <text x={0} y={-6} textAnchor="middle" className="overlay-caption-svg">
                {`${crater.name} Rim: ${formatDiameterShort(crater.diameter_km, unit)}`}
              </text>
            </g>
          </svg>
        </div>

        <aside className="overlay-readout">
          <div className="overlay-legend">
            <div>
              <i className="ov-swatch ov-rim" aria-hidden="true" />
              <span>Crater Rim ({formatDiameterShort(crater.diameter_km, unit)})</span>
            </div>
            {showEjecta && (
              <div>
                <i className="ov-swatch ov-ejecta" aria-hidden="true" />
                <span>Illustrative Ejecta Radius (~2.5&times; D = {fmtDist(ejectaRadiusKm)})</span>
              </div>
            )}
            <div>
              <i className="ov-swatch ov-city" aria-hidden="true" />
              <span>{city.name} Metro Belt ({fmtDist(city.metroRadiusKm * 2)} wide)</span>
            </div>
          </div>

          <dl className="overlay-stats">
            <div>
              <dt>Crater Rim Diameter</dt>
              <dd className="mono">{formatDiameter(crater.diameter_km, unit)}</dd>
            </div>
            <div>
              <dt>Footprint Area</dt>
              <dd className="mono">{craterAreaDisplay}</dd>
            </div>
            <div>
              <dt>Illustrative Ejecta Radius</dt>
              <dd className="mono ember-text">{fmtDist(ejectaRadiusKm)}</dd>
            </div>
            <div>
              <dt>City Scale Comparison</dt>
              <dd>{ratioLabel}</dd>
            </div>
            <div>
              <dt>Impactor Estimate</dt>
              <dd className="mono">{formatImpactorSize(crater.impactor_size_m)}</dd>
            </div>
            <div>
              <dt>Kinetic Energy</dt>
              <dd className="mono">{formatEnergy(crater.energy_mt_tnt)}</dd>
            </div>
          </dl>

          <p className="muted overlay-city-note">
            <strong>{city.name}:</strong> {city.note} Ejecta radius (~2.5&times; rim diameter) is a simplified
            illustrative visual guide—real ejecta blankets vary asymmetrically with entry angle, target rock, and
            atmosphere.
          </p>

          <p className="overlay-dossier-link">
            <Link to={`/impacts/${crater.id}/`}>Open full {crater.name} dossier &rarr;</Link>
          </p>
        </aside>
      </div>
    </section>
  );
}
