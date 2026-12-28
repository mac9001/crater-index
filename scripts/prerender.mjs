import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://craterindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'impacts.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtDiam(km) {
  if (km <= 0) return 'No bedrock crater';
  if (km < 1) return `${Math.round(km * 1000).toLocaleString('en-US')} m`;
  return `${km.toLocaleString('en-US', { maximumFractionDigits: 2 })} km`;
}

function fmtDepth(m) {
  if (m <= 0) return 'Eroded / N/A';
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })} m`;
}

function fmtMass(kg) {
  if (kg <= 0) return '—';
  if (kg >= 1000) return `${(kg / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 })} t (${kg.toLocaleString('en-US')} kg)`;
  return `${kg.toLocaleString('en-US', { maximumFractionDigits: 2 })} kg`;
}

function fmtEnergy(mt) {
  if (mt <= 0) return 'Unmeasured';
  if (mt >= 1_000_000) return `${(mt / 1_000_000).toLocaleString('en-US', { maximumFractionDigits: 1 })}M Mt TNT`;
  if (mt >= 1_000) return `${(mt / 1_000).toLocaleString('en-US', { maximumFractionDigits: 1 })}k Mt TNT`;
  if (mt >= 1) return `${mt.toLocaleString('en-US', { maximumFractionDigits: 1 })} Mt TNT`;
  return `${(mt * 1000).toLocaleString('en-US', { maximumFractionDigits: 1 })} kt TNT`;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const regionsMap = new Map(data.regions.map((r) => [r.id, r]));
const typesMap = new Map(data.types.map((t) => [t.id, t]));
const erasMap = new Map(data.eras.map((e) => [e.id, e]));
const structuresMap = new Map(data.structures.map((s) => [s.id, s]));

const LIST_ROUTES = [
  ['largest-craters', 'Largest Confirmed Impact Craters — Top 10'],
  ['oldest-craters', 'Oldest Surviving Craters — Top 10'],
  ['most-energetic', 'Most Energetic Events & Airbursts — Top 10'],
  ['best-preserved-simple', 'Best-Preserved Simple Craters — Top 10'],
  ['lake-filled-basins', 'Lake-Filled Impact Basins — Top 10'],
  ['largest-meteorites', 'Largest Recovered Meteorites — Top 10'],
  ['stony-and-martian', 'Iconic Stony & Martian Meteorites — Top 10'],
  ['north-american-structures', 'North American Impact Structures — Top 10'],
];

const routes = [
  {
    path: '/',
    title: 'Craters & Meteorites Index — Earth Impact Atlas & City Overlay Tool',
    description: `Explore ${data.counts.impacts} confirmed Earth impact craters, airbursts, and meteorites across ${data.counts.countries} countries and territories with Natural Earth maps and an interactive city overlay tool.`,
  },
  {
    path: '/impacts/',
    title: 'All Impact Craters, Airbursts & Meteorites — Crater Index',
    description: `Filter and sort all ${data.counts.impacts} confirmed craters, crater fields, airburst events, and recovered meteorites by region, type, era, structure, diameter, age, energy, and mass.`,
  },
  {
    path: '/compare/',
    title: 'Compare Craters & Meteorites — Crater Index',
    description: 'Side-by-side concentric rim overlay and metric comparison for any two impact craters, airburst events, or recovered meteorites worldwide.',
  },
  {
    path: '/lists/',
    title: 'Top 10 Crater & Meteorite Lists — Crater Index',
    description: 'Eight curated Top 10 collections spanning Earth’s largest craters, oldest surviving impact structures, airbursts, impact lakes, giant iron meteorites, and Martian falls.',
  },
  {
    path: '/about/',
    title: 'About Craters & Meteorites Index — Methodology & Sources',
    description: 'How Crater Index compiles its normalized global SQLite atlas and illustrative City Scale Overlay.',
  },
  {
    path: '/contact/',
    title: 'Contact Craters & Meteorites Index',
    description: 'Submit peer-reviewed crater age updates, diameter revisions, or meteorite citations for Crater Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Crater Index',
    description: 'Privacy Policy for Craters & Meteorites Index.',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Crater Index',
    description: 'Terms of Use for Craters & Meteorites Index.',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | Crater Index`,
    description: `Explore the ${title} ranking computed directly from Crater Index’s normalized database of ${data.counts.impacts} Earth impacts and meteorites.`,
  });
}

for (const r of data.regions) {
  routes.push({
    path: `/regions/${r.id}/`,
    title: `${r.name} Craters & Meteorites — Crater Index`,
    description: r.description,
  });
}

for (const t of data.types) {
  routes.push({
    path: `/types/${t.id}/`,
    title: `${t.name} Records — Crater Index`,
    description: t.description,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} Impacts & Craters — Crater Index`,
    description: e.description,
  });
}

for (const st of data.structures) {
  routes.push({
    path: `/structures/${st.id}/`,
    title: `${st.name} Craters & Meteorites — Crater Index`,
    description: st.description,
  });
}

for (const co of data.countries) {
  routes.push({
    path: `/countries/${co.id}/`,
    title: `${co.name} Craters & Meteorites — Crater Index`,
    description: `Confirmed impact craters, crater fields, atmospheric airbursts, and recovered meteorites located in ${co.name}.`,
  });
}

for (const x of data.impacts) {
  const region = regionsMap.get(x.region_id);
  const typeObj = typesMap.get(x.type_id);
  const eraObj = erasMap.get(x.era_id);
  const structureObj = structuresMap.get(x.structure_id);
  const isSpecimenOrEvent = x.structure_id === 'specimen-event';

  const faqEntities = [
    {
      '@type': 'Question',
      name: `Where is ${x.name} located?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${x.name} is located in ${x.locality}, ${x.country_name} (${region?.name ?? x.region_name}), centered at ${x.lat.toFixed(3)}°, ${x.lon.toFixed(3)}°. Its surface condition is ${x.exposed_status} (${structureObj?.name ?? x.structure_id}).`,
      },
    },
    {
      '@type': 'Question',
      name: `How large or massive is ${x.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text:
          x.diameter_km > 0
            ? `${x.name} measures approximately ${fmtDiam(x.diameter_km)} across with depth ${fmtDepth(x.depth_m)}, ranking #${x.diameter_rank} among craters and fields in Crater Index.`
            : `${x.name} did not excavate a lasting bedrock crater. Recovered mass: ${fmtMass(x.mass_kg)}.`,
      },
    },
    {
      '@type': 'Question',
      name: `How old is ${x.name} and what era does it belong to?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${x.name} dates to ${x.year_or_age_display}, placing it in the ${eraObj?.name ?? x.era_id} interval and ranking #${x.age_rank} oldest to youngest.`,
      },
    },
    {
      '@type': 'Question',
      name: `What kind of impactor or meteorite composition formed ${x.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Source composition: ${x.composition}. ${x.geology_note}`,
      },
    },
    {
      '@type': 'Question',
      name: `How much energy did ${x.name} release?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text:
          x.energy_mt_tnt > 0
            ? `Estimated kinetic yield: ${fmtEnergy(x.energy_mt_tnt)} (ranking #${x.energy_rank} among energy-quantified entries).`
            : `No definitive explosive detonation yield is recorded for this meteorite specimen or ancient fall.`,
      },
    },
    {
      '@type': 'Question',
      name: `Why is ${x.name} scientifically significant?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${typeObj?.name ?? x.type_id}: ${x.significance_note}`,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Crater Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: region?.name ?? x.region_name, item: `${SITE_URL}/regions/${x.region_id}/` },
    { '@type': 'ListItem', position: 3, name: x.country_name, item: `${SITE_URL}/countries/${x.country_id}/` },
    { '@type': 'ListItem', position: 4, name: x.name, item: `${SITE_URL}/impacts/${x.id}/` },
  ];

  const primaryEntity = isSpecimenOrEvent
    ? {
        '@type': 'Article',
        headline: x.name,
        description: x.summary,
        url: `${SITE_URL}/impacts/${x.id}/`,
        sameAs: x.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${x.wikipedia_slug}`] : undefined,
        author: { '@type': 'Organization', name: 'Craters & Meteorites Index' },
        about: {
          '@type': 'Place',
          name: `${x.locality}, ${x.country_name}`,
          geo: { '@type': 'GeoCoordinates', latitude: x.lat, longitude: x.lon },
        },
      }
    : {
        '@type': 'Place',
        name: x.name,
        description: x.summary,
        url: `${SITE_URL}/impacts/${x.id}/`,
        geo: { '@type': 'GeoCoordinates', latitude: x.lat, longitude: x.lon },
        sameAs: x.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${x.wikipedia_slug}`] : undefined,
      };

  const leadStat = x.diameter_km > 0 ? fmtDiam(x.diameter_km) : x.mass_kg > 0 ? fmtMass(x.mass_kg) : fmtEnergy(x.energy_mt_tnt);

  routes.push({
    path: `/impacts/${x.id}/`,
    title: `${x.name} — Size, Age, Geology & City Overlay | Crater Index`,
    description: `${x.name} (${x.country_name}): ${typeObj?.name ?? x.type_id}, ${leadStat}, ${x.year_or_age_display}. ${x.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          primaryEntity,
          { '@type': 'FAQPage', mainEntity: faqEntities },
          { '@type': 'BreadcrumbList', itemListElement: breadcrumbItems },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
