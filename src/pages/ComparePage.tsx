import { Link } from 'react-router-dom';
import { CraterComparer } from '../components/CraterComparer';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { dataset, formatDiameterShort, formatEnergy, formatMassShort, typesMap } from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function ComparePage() {
  const benchmarkIds = [
    'vredefort-impact-structure',
    'chicxulub-crater',
    'manicouagan-crater',
    'nordlinger-ries',
    'barringer-crater',
    'tunguska-event',
    'chelyabinsk-meteor',
    'hoba-meteorite',
  ];
  const benchmarks = benchmarkIds
    .map((id) => dataset.impacts.find((x) => x.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Scale Benchmark Tool</p>
        <h1>Compare Craters, Airbursts &amp; Meteorites</h1>
        <p className="hero-lead">
          Stack any two entries from the 100-record global atlas side by side. Visualize concentric rim diameters,
          impactor sizes, kinetic energy release, depths, ages, and recovered iron or stony meteorite masses directly.
        </p>
      </header>

      <CraterComparer />

      <section className="section-block">
        <h2>Iconic Cross-Scale Benchmarks</h2>
        <ResponsiveTable
          caption="Reference benchmarks spanning Earth's largest basins, airbursts, and mega-meteorites"
          headers={['Entry', 'Type', 'Diameter', 'Age / Date', 'Energy', 'Mass']}
          rows={benchmarks.map((x) => ({
            key: x.id,
            header: <Link to={`/impacts/${x.id}/`}>{x.name}</Link>,
            numericIndices: [2, 4, 5],
            cells: [
              typesMap.get(x.type_id)?.name ?? x.type_id,
              <span key="d" className="mono">{formatDiameterShort(x.diameter_km)}</span>,
              x.year_or_age_display,
              <span key="e" className="mono">{formatEnergy(x.energy_mt_tnt)}</span>,
              <span key="m" className="mono">{formatMassShort(x.mass_kg)}</span>,
            ],
          }))}
        />
      </section>

      <article className="editorial-card">
        <h2>Understanding Orders of Magnitude in Planetary Impacts</h2>
        <p>
          Impact energy scales roughly with the cube of projectile diameter times velocity squared, meaning tiny jumps
          in asteroid width unleash enormous leaps in destructive yield. Doubling an incoming stony body multiplies
          its mass—and explosive TNT equivalent—by roughly eight times. That nonlinear physics explains why a 10 km
          asteroid at Chicxulub released on the order of 100 million megatons of TNT, dwarfing the 1908 Tunguska
          airburst (~12 Mt) by nearly seven orders of magnitude.
        </p>
        <p>
          Meanwhile, Earth’s atmosphere filters out small fragile rocks completely while letting dense metallic iron
          masses like Hoba (60 tonnes) or Cape York (30.8 tonnes) punch deep toward ground level. Switch presets above
          to inspect giant basin rings beside young desert bowls, or jump to any crater’s dossier page to project its
          footprint directly across New York, London, Tokyo, Paris, Chicago, Los Angeles, or Sydney.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
