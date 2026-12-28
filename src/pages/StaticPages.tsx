import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Reference Charter &amp; Methodology</p>
        <h1>About Craters &amp; Meteorites Index</h1>
        <p>
          Craters &amp; Meteorites Index is an open-data planetary reference atlas cataloging{' '}
          <strong>{dataset.counts.impacts} confirmed Earth impact records</strong> across{' '}
          <strong>{dataset.counts.countries} countries and territories</strong> spanning all seven continents. Operated
          as part of the <a href="https://mainindex.fun">mainindex.fun</a> reference network, it unites{' '}
          {dataset.counts.craters} impact craters and crater fields, {dataset.counts.meteorites} recovered iron, stony,
          and pallasite meteorites, and {dataset.counts.airbursts} benchmark atmospheric airbursts inside one
          normalized database.
        </p>

        <h2>Normalized SQLite Schema &amp; Scientific Integrity</h2>
        <p>
          Every entry originates in relational CSV tables compiled via Node 22 <code>node:sqlite</code> with strict
          foreign-key enforcement and numeric range checks. Measurements distinguish rim-to-rim crater diameter (km),
          current apparent depth (m), radiometric or historical age (Ma and display dates), target composition,
          estimated impactor diameter (m), recovered meteorite mass (kg), and approximate kinetic yield (Mt TNT
          equivalent).
        </p>
        <p>
          Where published figures span broad estimates—such as original pre-erosion diameter at Vredefort (160–300 km),
          Sudbury (130–200+ km), or Yarrabubba (30–70 km), or disputed candidate status at Kara-Kul—our geology notes
          explicitly explain the uncertainty rather than masking scholarly debate behind a single label.
        </p>

        <h2>City Scale Overlay &amp; Illustrative Ejecta Model</h2>
        <p>
          Our signature interactive tool, <strong>Drop a Crater Over Your City</strong>, projects confirmed crater
          rims at matched kilometer or mile scale over schematic metropolitan footprints for New York / Manhattan,
          London, Tokyo, Paris, Chicago, Los Angeles, and Sydney. An optional outer dashed ring marks an illustrative
          continuous proximal ejecta blanket radius of roughly 2.5&times; the crater rim diameter. Actual ejecta
          fallout is never perfectly circular; it depends strongly on oblique impact angle, bedrock volatility,
          groundwater, topography, and atmospheric winds.
        </p>

        <h2>Sources, Mapping &amp; Network Links</h2>
        <p>
          Dimensions, mineralogies, ages, and coordinates are synthesized from standard Earth Impact Database
          summaries, peer-reviewed planetary geology literature, NASA CNEOS bolide records, Meteoritical Bulletin
          classifications, and Wikipedia reference entries. Vector world and regional maps render client-side from
          Natural Earth 110m boundaries via <code>d3-geo</code> and <code>topojson-client</code>, linking to
          OpenStreetMap for direct terrain inspection. Cross-links connect key impact sites to Dino Index, Landmark
          Index, Volcano Index, and Mountain Index.
        </p>
        <p>
          Found a newer radiometric age, revised mass measurement, or missing citation? Let us know through the{' '}
          <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Corrections &amp; Data Submissions</p>
        <h1>Contact Craters &amp; Meteorites Index</h1>
        <p>
          We welcome peer-reviewed age updates, revised crater diameter ranges, newly confirmed terrestrial craters,
          corrected specimen masses, broken cross-link reports, and suggestions for underrepresented regions.
        </p>
        <h2>How to Reach Us</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            GitHub Issues:{' '}
            <a href="https://github.com/mac9001/crater-index/issues" target="_blank" rel="noreferrer">
              mac9001/crater-index
            </a>
          </li>
        </ul>
        <h2>What Helps Speed Up Verification</h2>
        <p>
          Because every crater and meteorite dossier generates automatically from normalized CSV seed tables in{' '}
          <code>db/seed/</code>, the quickest way to process a correction is to include the entry URL slug (for
          example, <code>hiawatha-crater</code> or <code>allende-meteorite</code>), the specific field to revise
          (such as <code>diameter_km</code>, <code>age_ma</code>, <code>mass_kg</code>, or coordinates), and a public
          scientific citation—ideally a peer-reviewed journal DOI, Meteoritical Bulletin entry, NASA CNEOS fireball
          log, or Earth Impact Database record.
        </p>
        <h2>Editorial Scope &amp; Inclusion Standards</h2>
        <p>
          Crater Index focuses on confirmed hypervelocity impact craters, crater fields, well-documented atmospheric
          airbursts, and historically or scientifically landmark meteorites. Unverified circular sinkholes, volcanic
          calderas, and unconfirmed anecdotal crater rumors are excluded—or clearly annotated where minor scholarly
          debate persists (such as Kara-Kul).
        </p>
        <h2>How We Review &amp; Prioritize Submissions</h2>
        <p>
          Submissions arrive in batches across the wider <a href="https://mainindex.fun">mainindex.fun</a> reference
          network and are checked against primary scientific repositories rather than secondary blogs. When two
          published estimates disagree—for instance, inner structural ring width versus outer faulted basin width at
          complex craters such as Chesapeake Bay, Sudbury, or Vredefort—we keep the widely cited conservative value in
          the numeric column and document the wider range directly inside the dossier’s geology notes.
        </p>
        <h2>Data Licensing &amp; Educational Reuse</h2>
        <p>
          Both the Crater Index application code and normalized CSV seeds remain openly readable for students,
          educators, science journalists, and amateur astronomers. If you use Crater Index data inside a classroom
          exercise, observatory exhibit, or interactive visualization, a brief citation linking back to the relevant
          dossier page helps readers trace sources and check future radiometric revisions.
        </p>
        <h2>Privacy &amp; Network Inquiries</h2>
        <p>
          Feedback sent by email is used strictly to evaluate corrections and answer your message; we never sell,
          rent, or distribute reader addresses to marketing lists or third-party data brokers. Review our{' '}
          <Link to="/privacy/">Privacy Policy</Link> and <Link to="/terms/">Terms of Use</Link> for full policies,
          explore curated rankings in <Link to="/lists/">Top 10 Lists</Link>, or return to the{' '}
          <Link to="/impacts/">complete directory</Link> across the <a href="https://mainindex.fun">mainindex.fun</a>{' '}
          network.
        </p>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Privacy Policy</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Craters &amp; Meteorites Index is a static informational reference website operated as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. We do not offer user accounts, comment sections,
          payment checkouts, or interactive forms collecting personal information.
        </p>
        <h2>Hosting &amp; Standard Network Logs</h2>
        <p>
          Static HTML, stylesheets, JavaScript bundles, and vector geography assets are served via Cloudflare Workers
          static assets. Like standard web hosts, Cloudflare may temporarily process routine network metadata—such as
          client IP addresses, requested URLs, browser user agents, and timestamps—solely to serve pages reliably,
          mitigate abusive automated traffic, and preserve platform security.
        </p>
        <h2>Analytics &amp; Advertising Integrations</h2>
        <p>
          When configured at build time via optional production environment variables, this website may load Google Tag
          Manager, Google Analytics 4, and Google AdSense. Those third-party services may read browser identifiers or
          set cookies to measure aggregate traffic trends and display advertising under Google’s privacy policies. You
          may disable or clear cookies directly in browser preferences or manage Google ad settings via Google account
          controls.
        </p>
        <h2>External Links &amp; Companion Sites</h2>
        <p>
          Entry dossiers link outward to Wikipedia, OpenStreetMap, and companion mainindex.fun reference sites such as
          Dino Index, Landmark Index, Volcano Index, and Mountain Index. External destinations maintain independent
          privacy practices and terms.
        </p>
        <h2>Local Browser Storage &amp; Interactive Tools</h2>
        <p>
          Interactive widgets—including search and filter controls, the Crater Comparer selector, and the Drop a
          Crater Over Your City scale overlay—run entirely inside your browser against bundled static JSON data. Your
          selected cities, craters, distance units (km/mi), and filter choices never transmit to any backend server,
          analytics form, or remote database operated by Crater Index.
        </p>
        <h2>Children’s Privacy &amp; Regional Rights</h2>
        <p>
          Because Crater Index maintains no user profiles, uploads, or newsletter databases, it does not knowingly
          collect personal data from children or build persistent visitor dossiers. Readers protected by EEA, UK, or
          California privacy statutes (such as GDPR or CCPA/CPRA) can manage third-party cookies directly in browser
          controls, opt out of personalized Google advertising via Google Account settings, or email us to delete any
          voluntary message correspondence sent to our inbox.
        </p>
        <h2>Policy Updates</h2>
        <p>
          We may update this Privacy Policy whenever hosting configurations, Cloudflare security controls, or optional
          analytics integrations change. Any revisions appear on this page accompanied by an updated revision date at
          the top. Questions or data-removal inquiries may be sent through our <Link to="/contact/">Contact page</Link>{' '}
          or reviewed alongside our <Link to="/terms/">Terms of Use</Link> and <Link to="/about/">About page</Link>.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Terms of Use</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Welcome to Craters &amp; Meteorites Index. By browsing or referencing this site, you agree to use its data
          and interactive visualizations solely for lawful educational, scientific, journalistic, and informational
          purposes.
        </p>
        <h2>Informational Nature &amp; Scientific Estimates</h2>
        <p>
          Crater diameters, depths, radiometric ages, impactor size estimates, kinetic TNT equivalents, recovered
          specimen masses, and geological summaries are compiled from published literature for comparative reference.
          Because ancient craters undergo erosion, burial, and ongoing revision through new drilling and dating
          methods, dimensions should be read as best-available scientific estimates rather than engineering surveys.
        </p>
        <h2>Illustrative City Scale Overlay Disclaimer</h2>
        <p>
          The "Drop a Crater Over Your City" tool provides a simplified geometric visualization comparing rim diameter
          and an illustrative ~2.5&times; ejecta blanket radius against schematic city footprints. It is strictly an
          educational scale comparison—not a predictive hazard simulator, blast forecast, or emergency guidance system.
        </p>
        <h2>Field Safety &amp; Protected Sites</h2>
        <p>
          Many cataloged impact sites occupy protected parks, Indigenous sacred lands, active military or mining zones,
          or remote high-altitude and desert wilderness. Always confirm permits, safety precautions, weather hazards,
          and museum hours directly with local authorities before visiting any crater or meteorite site.
        </p>
        <h2>Prohibited Use &amp; Service Availability</h2>
        <p>
          You may link freely to any page, map view, or dossier across Crater Index and cite brief factual excerpts
          with attribution. Automated scraping that degrades Cloudflare Workers edge delivery, misrepresents our
          illustrative city overlay as an official hazard prediction, or removes license notices from redistributed
          repository source code is not permitted. We reserve the right to revise entries, schemas, and visual layouts
          without advance notice as planetary science research evolves.
        </p>
        <h2>Intellectual Property &amp; Liability</h2>
        <p>
          Source code is licensed under the MIT License (Copyright &copy; 2026 Maciej / mac9001). Natural Earth map
          boundaries reside in the public domain, and underlying factual metrics draw upon open planetary literature
          including the Earth Impact Database, Meteoritical Bulletin, and NASA CNEOS bolide logs. The site is
          provided “as is” without warranties of any kind, whether express or implied, including fitness for a
          particular academic, travel, safety, or commercial purpose. Direct questions or correction notices to our{' '}
          <Link to="/contact/">Contact page</Link>, or inspect our <Link to="/about/">About</Link> and{' '}
          <Link to="/privacy/">Privacy Policy</Link> pages.
        </p>
      </article>
    </div>
  );
}
