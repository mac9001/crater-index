import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { formatCoords, formatDiameterShort, formatEnergy, formatMassShort, typesMap } from '../data/db';
import type { Impact } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

function getMarkerRadius(item: Impact): number {
  if (item.diameter_km > 0) {
    // Log-scaled radius: 3.4 px for tiny pits up to ~12.5 px for 300 km Vredefort
    return Math.min(12.5, Math.max(3.4, 3.2 + Math.log10(item.diameter_km * 100 + 1) * 2.05));
  }
  if (item.type_id === 'airburst-event') return 5.2;
  return 4.1;
}

interface Props {
  impacts: Impact[];
  focusImpact?: Impact;
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

export function ImpactMap({
  impacts,
  focusImpact,
  height = 420,
  defaultZoom = Boolean(focusImpact),
  showLocalityStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusImpact);
  const canZoomCollection = !focusImpact && impacts.length > 0 && impacts.length < 100;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `cr-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusImpact) {
      const spanLat = Math.abs(focusImpact.lat) > 62 ? 12 : 18;
      const spanLon = Math.abs(focusImpact.lat) > 62 ? 32 : 30;
      const s = Math.max(-85, focusImpact.lat - spanLat);
      const n = Math.min(85, focusImpact.lat + spanLat);
      const w = Math.max(-178, focusImpact.lon - spanLon);
      const e = Math.min(178, focusImpact.lon + spanLon);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && impacts.length > 0 && canZoomCollection) {
      const lats = impacts.map((x) => x.lat);
      const lons = impacts.map((x) => x.lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      const latSpan = Math.max(...lats) - Math.min(...lats);
      if (lonSpan < 190) {
        const latPad = Math.max(8, latSpan * 0.35);
        const lonPad = Math.max(12, lonSpan * 0.35);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, Math.min(...lons) - lonPad), Math.max(-85, Math.min(...lats) - latPad)],
                [Math.min(178, Math.max(...lons) + lonPad), Math.min(85, Math.max(...lats) + latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusImpact, impacts, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const osmUrl = focusImpact
    ? `https://www.openstreetmap.org/?mlat=${focusImpact.lat}&mlon=${focusImpact.lon}#map=10/${focusImpact.lat}/${focusImpact.lon}`
    : '';

  const focusXY = focusImpact ? project(focusImpact.lon, focusImpact.lat) : null;
  const focusR = focusImpact ? Math.max(8, getMarkerRadius(focusImpact)) : 8;

  // Render larger craters first so small pins remain clickable on top
  const sortedPeers = useMemo(
    () =>
      impacts
        .filter((x) => x.id !== focusImpact?.id)
        .sort((a, b) => b.diameter_km - a.diameter_km || b.mass_kg - a.mass_kg),
    [impacts, focusImpact?.id]
  );

  return (
    <div className="world-map-wrap">
      <div className="map-toolbar">
        {canZoom && (
          <>
            <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
              World view
            </button>
            <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
              Zoom to region
            </button>
          </>
        )}
        <div className="map-legend" aria-label="Map marker legend">
          <span>
            <i className="leg-dot leg-crater" aria-hidden="true" />
            Crater / Basin (sized by diameter)
          </span>
          <span>
            <i className="leg-dot leg-airburst" aria-hidden="true" />
            Airburst
          </span>
          <span>
            <i className="leg-dot leg-meteorite" aria-hidden="true" />
            Meteorite
          </span>
        </div>
        <span className="map-toolbar-meta muted">
          {focusImpact
            ? `Centered on ${focusImpact.name}`
            : `${impacts.length} site${impacts.length === 1 ? '' : 's'} plotted`}
        </span>
      </div>

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusImpact
              ? `Natural Earth location map centered on ${focusImpact.name} in ${focusImpact.country_name}`
              : `Natural Earth world map showing ${impacts.length} impact craters, airbursts, and meteorites`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            <g>
              {sortedPeers.map((x) => {
                const xy = project(x.lon, x.lat);
                if (!xy) return null;
                if (isZoomed && (xy[0] < -20 || xy[0] > W + 20 || xy[1] < -20 || xy[1] > H + 20)) {
                  return null;
                }
                const r = getMarkerRadius(x);
                const isAirburst = x.type_id === 'airburst-event';
                const isMeteorite =
                  x.type_id === 'iron-meteorite' || x.type_id === 'stony-pallasite-meteorite';
                const metric =
                  x.diameter_km > 0
                    ? `${formatDiameterShort(x.diameter_km)} diameter`
                    : x.mass_kg > 0
                      ? `${formatMassShort(x.mass_kg)} recovered`
                      : formatEnergy(x.energy_mt_tnt);
                const typeName = typesMap.get(x.type_id)?.name ?? x.type_id;

                return (
                  <Link key={x.id} to={`/impacts/${x.id}/`}>
                    {isAirburst ? (
                      <polygon
                        className="map-pin-airburst"
                        points={`${xy[0]},${xy[1] - r - 1.5} ${xy[0] + r * 0.4},${xy[1] - r * 0.4} ${xy[0] + r + 1.5},${xy[1]} ${xy[0] + r * 0.4},${xy[1] + r * 0.4} ${xy[0]},${xy[1] + r + 1.5} ${xy[0] - r * 0.4},${xy[1] + r * 0.4} ${xy[0] - r - 1.5},${xy[1]} ${xy[0] - r * 0.4},${xy[1] - r * 0.4}`}
                      >
                        <title>{`${x.name} (${x.country_name}) — ${typeName}, ${metric}`}</title>
                      </polygon>
                    ) : isMeteorite ? (
                      <rect
                        className="map-pin-meteorite"
                        x={xy[0] - r * 0.85}
                        y={xy[1] - r * 0.85}
                        width={r * 1.7}
                        height={r * 1.7}
                        rx={1}
                        transform={`rotate(45 ${xy[0]} ${xy[1]})`}
                      >
                        <title>{`${x.name} (${x.country_name}) — ${typeName}, ${metric}`}</title>
                      </rect>
                    ) : (
                      <circle className="map-pin-crater" cx={xy[0]} cy={xy[1]} r={r}>
                        <title>{`${x.name} (${x.country_name}) — ${typeName}, ${metric}`}</title>
                      </circle>
                    )}
                  </Link>
                );
              })}
            </g>

            {focusImpact && focusXY && (
              <g transform={`translate(${focusXY[0]},${focusXY[1]})`}>
                <circle className="map-pin-halo" r={focusR + 12} />
                <circle className="map-pin-ring" r={focusR + 5} />
                <circle className="map-pin-active" r={Math.max(5.5, focusR * 0.65)}>
                  <title>{`${focusImpact.name} — ${formatCoords(focusImpact.lat, focusImpact.lon)}`}</title>
                </circle>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusImpact && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{focusImpact.name}</strong>
            <span className="muted">
              {' '}
              &middot; {focusImpact.locality}, {focusImpact.country_name}
            </span>
            <span className="map-site-tag">{formatCoords(focusImpact.lat, focusImpact.lon)}</span>
            <p className="muted map-locality-note">
              <span>{focusImpact.region_name}</span>
              <span> &middot; {focusImpact.year_or_age_display}</span>
              <span> &middot; {focusImpact.exposed_status}</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
