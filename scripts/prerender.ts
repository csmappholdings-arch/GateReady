import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { STATIC_PAGES, StaticPageMeta } from '../src/pages/pageMetadata';
import {
  AIRLINE_GUIDES,
  getAirlineCalculatorBaseSlug,
  getAirlineCalculatorPath,
  getAirlineCalculatorSlug
} from '../src/data/airlineGuidesData';
import { getPageHtmlContent, getNotFoundPageHtml } from '../src/pages/serverPagesHtml';
import { buildStructuredDataGraph, getCanonicalUrl } from '../src/pages/structuredData';
import { AppLang, buildHreflangHtml, localizePath } from '../src/i18n/config';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../src/data/cashOrCardData';
import { CABIN_INTEL_FAMILY_COUNT } from '../src/data/aircraftData';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

function escapeAttr(val: string): string {
  return val.replace(/"/g, '&quot;');
}

function writeRedirectHtml(targetDir: string, targetUrl: string, title: string, linkLabel: string, lang: AppLang) {
  fs.mkdirSync(targetDir, { recursive: true });
  const redirectHtml = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <meta http-equiv="refresh" content="0; url=${targetUrl}">
  <link rel="canonical" href="${targetUrl}">
  <script>window.location.replace("${targetUrl}");</script>
</head>
<body>
  <p>${lang === 'fr-CA' ? 'Redirection vers' : 'Redirecting to'} <a href="${targetUrl}">${linkLabel}</a>...</p>
</body>
</html>`;
  fs.writeFileSync(path.join(targetDir, 'index.html'), redirectHtml, 'utf-8');
}

function renderTemplatedHtml(
  baseHtml: string,
  meta: StaticPageMeta,
  bodyHtml: string | null,
  lang: AppLang,
  robotsDirective?: string
): string {
  const isFr = lang === 'fr-CA';
  let html = baseHtml;

  html = html.replace(/<html\s+lang="[^"]*">/, `<html lang="${lang}">`);
  html = html.replace(
    /<meta\s+property="og:locale"\s+content=".*?"\s*\/?>/,
    `<meta property="og:locale" content="${isFr ? 'fr_CA' : 'en_CA'}" />`
  );

  html = html.replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content=".*?"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="keywords"\s+content=".*?"\s*\/?>/,
    `<meta name="keywords" content="${escapeAttr(meta.keywords)}" />`
  );

  if (robotsDirective) {
    if (/<meta\s+name="robots"\s+content=".*?"\s*\/?>/i.test(html)) {
      html = html.replace(
        /<meta\s+name="robots"\s+content=".*?"\s*\/?>/i,
        `<meta name="robots" content="${robotsDirective}" />`
      );
    } else {
      html = html.replace('</head>', `    <meta name="robots" content="${robotsDirective}" />\n  </head>`);
    }
  }

  html = html.replace(
    /<meta\s+property="og:title"\s+content=".*?"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
  );
  const canonicalUrl = getCanonicalUrl(meta.path, lang);
  html = html.replace(
    /<meta\s+property="og:url"\s+content=".*?"\s*\/?>/,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content=".*?"\s*\/?>/,
    `<meta property="og:image" content="https://gateready.ca/thumbnail.jpg" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content=".*?"\s*\/?>/,
    `<meta name="twitter:image" content="https://gateready.ca/thumbnail.jpg" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href=".*?"\s*\/?>/,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );

  const localizedRoute = localizePath(meta.path, lang);
  const hreflangTags = buildHreflangHtml(localizedRoute);
  if (/<!-- HREFLANG_START -->[\s\S]*?<!-- HREFLANG_END -->/.test(html)) {
    html = html.replace(
      /<!-- HREFLANG_START -->[\s\S]*?<!-- HREFLANG_END -->/,
      `<!-- HREFLANG_START -->\n    ${hreflangTags}\n    <!-- HREFLANG_END -->`
    );
  } else {
    html = html.replace('</head>', `    ${hreflangTags}\n  </head>`);
  }

  const jsonLdScript = `<script id="gateready-jsonld" type="application/ld+json">${JSON.stringify(
    buildStructuredDataGraph(meta, lang)
  )}</script>`;
  if (/<!-- JSONLD_START -->[\s\S]*?<!-- JSONLD_END -->/.test(html)) {
    html = html.replace(
      /<!-- JSONLD_START -->[\s\S]*?<!-- JSONLD_END -->/,
      `<!-- JSONLD_START -->\n    ${jsonLdScript}\n    <!-- JSONLD_END -->`
    );
  } else {
    html = html.replace('</head>', `${jsonLdScript}\n  </head>`);
  }

  if (bodyHtml !== null) {
    if (/<!-- ROOT_CONTENT_START -->[\s\S]*?<!-- ROOT_CONTENT_END -->/.test(html)) {
      html = html.replace(
        /<!-- ROOT_CONTENT_START -->[\s\S]*?<!-- ROOT_CONTENT_END -->/,
        `<!-- ROOT_CONTENT_START -->${bodyHtml}<!-- ROOT_CONTENT_END -->`
      );
    } else {
      html = html.replace(
        /<div id="root">[\s\S]*?<\/div>/,
        `<div id="root"><!-- ROOT_CONTENT_START -->${bodyHtml}<!-- ROOT_CONTENT_END --></div>`
      );
    }
  }

  return html;
}

async function prerender() {
  const baseIndexPath = path.resolve(distDir, 'index.html');
  if (!fs.existsSync(baseIndexPath)) {
    console.warn('[Prerender] dist/index.html does not exist yet. Run vite build first.');
    return;
  }

  const baseHtml = fs.readFileSync(baseIndexPath, 'utf-8');

  // Collect all canonical routes (matches sitemap-en.xml and sitemap-fr.xml)
  const baseRoutes: string[] = [
    '/',
    ...Object.keys(STATIC_PAGES),
    '/airlines/',
    '/baggage-fee-calculator/',
    '/tare-weight/',
    '/entry-requirements/',
    '/requirements/',
    ...AIRLINE_GUIDES.map((g) => g.canonicalPath),
    ...AIRLINE_GUIDES.map((g) => getAirlineCalculatorPath(g))
  ];

  const langs: AppLang[] = ['en-CA', 'fr-CA'];
  console.log(
    `[Prerender] Generating static semantic HTML for ${baseRoutes.length} routes x ${langs.length} languages (${baseRoutes.length * langs.length} pages)...`
  );

  let successCount = 0;

  for (const lang of langs) {
    for (const baseRoute of baseRoutes) {
      const localizedRoute = localizePath(baseRoute, lang);
      const pageData = getPageHtmlContent(localizedRoute, lang);
      if (!pageData) {
        console.warn(`[Prerender] Skipping route without server HTML content: ${localizedRoute}`);
        continue;
      }

      const html = renderTemplatedHtml(baseHtml, pageData.meta, pageData.bodyHtml, lang);

      // Determine target directory and write index.html
      const cleanRouteDir = localizedRoute.replace(/^\/|\/$/g, '');
      const targetDir = cleanRouteDir ? path.join(distDir, cleanRouteDir) : distDir;
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
      successCount++;
    }

    // Generate clean noindex SPA shell for /dashboard and /fr/dashboard so dist/404.html does not break dashboard navigation
    const dashboardMeta: StaticPageMeta = {
      path: '/dashboard',
      title: lang === 'fr-CA' ? 'Tableau de bord de voyage – GateReady' : 'Trip Dashboard – GateReady',
      description:
        lang === 'fr-CA'
          ? 'Gérez vos voyages, bagages et listes de vérification dans GateReady.'
          : 'Manage your trips, bags, and packing checklists inside GateReady.',
      keywords: 'GateReady dashboard',
      heading: lang === 'fr-CA' ? 'Tableau de bord de voyage' : 'Trip Dashboard',
      subheading: '',
      schemaType: 'WebPage'
    };
    const dashboardLoadingHtml =
      lang === 'fr-CA'
        ? '<main class="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center"><p class="text-sm font-semibold text-slate-600">Chargement du tableau de bord GateReady…</p></main>'
        : '<main class="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center"><p class="text-sm font-semibold text-slate-600">Loading GateReady Dashboard…</p></main>';
    const dashboardHtml = renderTemplatedHtml(baseHtml, dashboardMeta, dashboardLoadingHtml, lang, 'noindex, nofollow');
    const dashboardDir = lang === 'fr-CA' ? path.join(distDir, 'fr', 'dashboard') : path.join(distDir, 'dashboard');
    fs.mkdirSync(dashboardDir, { recursive: true });
    fs.writeFileSync(path.join(dashboardDir, 'index.html'), dashboardHtml, 'utf-8');

    const returnMeta: StaticPageMeta = {
      path: '/return',
      title: lang === 'fr-CA' ? 'Confirmation de paiement – GateReady' : 'Checkout Confirmation – GateReady',
      description:
        lang === 'fr-CA'
          ? 'Confirmation de votre abonnement GateReady.'
          : 'Confirming your GateReady subscription.',
      keywords: 'GateReady checkout confirmation',
      heading: lang === 'fr-CA' ? 'Confirmation de paiement' : 'Checkout Confirmation',
      subheading: '',
      schemaType: 'WebPage'
    };
    const returnLoadingHtml =
      lang === 'fr-CA'
        ? '<main class="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center"><p class="text-sm font-semibold text-slate-600">Vérification de votre paiement GateReady…</p></main>'
        : '<main class="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center"><p class="text-sm font-semibold text-slate-600">Confirming your GateReady checkout…</p></main>';
    const returnHtml = renderTemplatedHtml(baseHtml, returnMeta, returnLoadingHtml, lang, 'noindex, nofollow');
    const returnDir = lang === 'fr-CA' ? path.join(distDir, 'fr', 'return') : path.join(distDir, 'return');
    fs.mkdirSync(returnDir, { recursive: true });
    fs.writeFileSync(path.join(returnDir, 'index.html'), returnHtml, 'utf-8');
  }

  // Generate dist/404.html (Cloudflare Pages native 404 handler) and dist/fr/404.html
  const notFoundEn = getNotFoundPageHtml('/404', 'en-CA');
  fs.writeFileSync(
    path.join(distDir, '404.html'),
    renderTemplatedHtml(baseHtml, notFoundEn.meta, notFoundEn.bodyHtml, 'en-CA', 'noindex, nofollow'),
    'utf-8'
  );
  const notFoundFr = getNotFoundPageHtml('/fr/404', 'fr-CA');
  fs.mkdirSync(path.join(distDir, 'fr'), { recursive: true });
  fs.writeFileSync(
    path.join(distDir, 'fr', '404.html'),
    renderTemplatedHtml(baseHtml, notFoundFr.meta, notFoundFr.bodyHtml, 'fr-CA', 'noindex, nofollow'),
    'utf-8'
  );

  // Generate static redirect files for alias URLs in both EN and FR
  for (const guide of AIRLINE_GUIDES) {
    const guideAliases = new Set<string>([
      ...guide.aliases,
      `${guide.id}-baggage`
    ]);
    guideAliases.delete(guide.slug);

    for (const alias of guideAliases) {
      writeRedirectHtml(
        path.join(distDir, 'airlines', alias),
        getCanonicalUrl(guide.canonicalPath, 'en-CA'),
        `Redirect: ${guide.name}`,
        `${guide.name} Baggage Allowance`,
        'en-CA'
      );
      writeRedirectHtml(
        path.join(distDir, 'fr', 'airlines', alias),
        getCanonicalUrl(guide.canonicalPath, 'fr-CA'),
        `Redirection : ${guide.name}`,
        `Franchise de bagages ${guide.name}`,
        'fr-CA'
      );
    }

    const calcSlug = getAirlineCalculatorSlug(guide);
    const calcBase = getAirlineCalculatorBaseSlug(guide);
    const calcPath = getAirlineCalculatorPath(guide);
    const calcAliases = new Set<string>([
      `${guide.id}-baggage-calculator`,
      `${guide.slug}-calculator`,
      `${calcBase}-calculator`,
      ...guide.aliases.flatMap((al) => [
        `${al.replace(/-baggage$/, '')}-baggage-calculator`,
        `${al}-calculator`
      ])
    ]);
    calcAliases.delete(calcSlug);

    for (const calcAlias of calcAliases) {
      writeRedirectHtml(
        path.join(distDir, 'airlines', calcAlias),
        getCanonicalUrl(calcPath, 'en-CA'),
        `Redirect: ${guide.name} Calculator`,
        `${guide.name} Baggage Fee Calculator`,
        'en-CA'
      );
      writeRedirectHtml(
        path.join(distDir, 'fr', 'airlines', calcAlias),
        getCanonicalUrl(calcPath, 'fr-CA'),
        `Redirection : Calculateur ${guide.name}`,
        `Calculateur de frais ${guide.name}`,
        'fr-CA'
      );
    }
  }

  // Deprecated / alias static redirects (EN & FR)
  writeRedirectHtml(
    path.join(distDir, 'feedback'),
    'https://gateready.ca/contact/',
    'Redirecting to Contact Support – GateReady',
    'Contact Support',
    'en-CA'
  );
  writeRedirectHtml(
    path.join(distDir, 'fr', 'feedback'),
    'https://gateready.ca/fr/contact/',
    'Redirection vers Contacter le soutien – GateReady',
    'Contacter le soutien',
    'fr-CA'
  );

  writeRedirectHtml(
    path.join(distDir, 'fee-calculator'),
    'https://gateready.ca/baggage-fee-calculator/',
    'Redirecting to Baggage Fee Calculator – GateReady',
    'Baggage Fee Calculator',
    'en-CA'
  );
  writeRedirectHtml(
    path.join(distDir, 'fr', 'fee-calculator'),
    'https://gateready.ca/fr/baggage-fee-calculator/',
    'Redirection vers le Calculateur de frais de bagages – GateReady',
    'Calculateur de frais de bagages',
    'fr-CA'
  );

  writeRedirectHtml(
    path.join(distDir, 'airline-guides'),
    'https://gateready.ca/airlines/',
    'Redirecting to Airline Baggage Guides – GateReady',
    'Airline Baggage Guides',
    'en-CA'
  );
  writeRedirectHtml(
    path.join(distDir, 'fr', 'airline-guides'),
    'https://gateready.ca/fr/airlines/',
    'Redirection vers les Guides de bagages aériens – GateReady',
    'Guides des franchises de bagages',
    'fr-CA'
  );

  writeRedirectHtml(
    path.join(distDir, 'plans'),
    'https://gateready.ca/pricing/',
    'Redirect: Plans & Pricing – GateReady',
    'Plans & Pricing',
    'en-CA'
  );
  writeRedirectHtml(
    path.join(distDir, 'fr', 'plans'),
    'https://gateready.ca/fr/pricing/',
    'Redirection : Tarifs et forfaits – GateReady',
    'Tarifs et forfaits',
    'fr-CA'
  );

  writeRedirectHtml(
    path.join(distDir, 'checkout'),
    'https://gateready.ca/pricing/',
    'Redirect: Plans & Checkout – GateReady',
    'Plans & Pricing',
    'en-CA'
  );
  writeRedirectHtml(
    path.join(distDir, 'fr', 'checkout'),
    'https://gateready.ca/fr/pricing/',
    'Redirection : Tarifs et paiement – GateReady',
    'Tarifs et forfaits',
    'fr-CA'
  );

  // Sync llms.txt Cash-or-Card country count & Cabin Intel counts dynamically in dist/llms.txt
  const publicLlmsPath = path.resolve(__dirname, '..', 'public', 'llms.txt');
  const distLlmsPath = path.join(distDir, 'llms.txt');
  if (fs.existsSync(publicLlmsPath)) {
    const llmsContent = fs
      .readFileSync(publicLlmsPath, 'utf-8')
      .replace(/Cash-or-Card Destination Guides \(\d+ Countries\)/g, `Cash-or-Card Destination Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`)
      .replace(/payment guides across \d+ countries/g, `payment guides across ${CASH_OR_CARD_COUNTRY_COUNT} countries`)
      .replace(
        /across \d+ major aircraft families \(Boeing 737 free preview; all \d+ unlocked/g,
        `across ${CABIN_INTEL_FAMILY_COUNT} major aircraft families (Boeing 737 free preview; all ${CABIN_INTEL_FAMILY_COUNT} unlocked`
      )
      .replace(/\d+ commercial aircraft families/g, `${CABIN_INTEL_FAMILY_COUNT} commercial aircraft families`)
      .replace(/and \d+ countries; cash budgets/g, `and ${CASH_OR_CARD_COUNTRY_COUNT} countries; cash budgets`);
    fs.writeFileSync(distLlmsPath, llmsContent, 'utf-8');
  }

  console.log(
    `[Prerender] Successfully generated ${successCount} prerendered pages (${baseRoutes.length} EN + ${baseRoutes.length} FR) and bilingual alias redirects.`
  );
}

prerender().catch((err) => {
  console.error('[Prerender Error]', err);
  process.exit(1);
});
