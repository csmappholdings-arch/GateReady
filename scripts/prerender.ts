import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { STATIC_PAGES } from '../src/pages/pageMetadata';
import { AIRLINE_GUIDES } from '../src/data/airlineGuidesData';
import { getPageHtmlContent } from '../src/pages/serverPagesHtml';
import { buildStructuredDataGraph, getCanonicalUrl } from '../src/pages/structuredData';
import { AppLang, buildHreflangHtml, localizePath } from '../src/i18n/config';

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

async function prerender() {
  const baseIndexPath = path.resolve(distDir, 'index.html');
  if (!fs.existsSync(baseIndexPath)) {
    console.warn('[Prerender] dist/index.html does not exist yet. Run vite build first.');
    return;
  }

  const baseHtml = fs.readFileSync(baseIndexPath, 'utf-8');

  // Collect all 64 canonical routes (matches sitemap-en.xml and sitemap-fr.xml)
  const baseRoutes: string[] = [
    '/',
    ...Object.keys(STATIC_PAGES),
    '/airlines/',
    '/baggage-fee-calculator/',
    '/tare-weight',
    '/entry-requirements',
    '/requirements',
    ...AIRLINE_GUIDES.map((g) => g.canonicalPath)
  ];

  const langs: AppLang[] = ['en-CA', 'fr-CA'];
  console.log(
    `[Prerender] Generating static semantic HTML for ${baseRoutes.length} routes x ${langs.length} languages (${baseRoutes.length * langs.length} pages)...`
  );

  let successCount = 0;

  for (const lang of langs) {
    const isFr = lang === 'fr-CA';
    for (const baseRoute of baseRoutes) {
      const localizedRoute = localizePath(baseRoute, lang);
      const pageData = getPageHtmlContent(localizedRoute, lang);
      if (!pageData) {
        console.warn(`[Prerender] Skipping route without server HTML content: ${localizedRoute}`);
        continue;
      }

      const { meta, bodyHtml } = pageData;
      let html = baseHtml;

      // Set document language and og:locale
      html = html.replace(/<html\s+lang="[^"]*">/, `<html lang="${lang}">`);
      html = html.replace(
        /<meta\s+property="og:locale"\s+content=".*?"\s*\/?>/,
        `<meta property="og:locale" content="${isFr ? 'fr_CA' : 'en_CA'}" />`
      );

      // Inject title & meta
      html = html.replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`);
      html = html.replace(
        /<meta\s+name="description"\s+content=".*?"\s*\/?>/,
        `<meta name="description" content="${escapeAttr(meta.description)}" />`
      );
      html = html.replace(
        /<meta\s+name="keywords"\s+content=".*?"\s*\/?>/,
        `<meta name="keywords" content="${escapeAttr(meta.keywords)}" />`
      );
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

      // Inject reciprocal hreflang links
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

      // Inject semantic body content into #root while keeping markers intact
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

      // Determine target directory and write index.html
      const cleanRouteDir = localizedRoute.replace(/^\/|\/$/g, '');
      const targetDir = cleanRouteDir ? path.join(distDir, cleanRouteDir) : distDir;
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
      successCount++;
    }
  }

  // Generate static redirect files for alias URLs in both EN and FR
  for (const guide of AIRLINE_GUIDES) {
    for (const alias of guide.aliases) {
      writeRedirectHtml(
        path.join(distDir, 'airlines', alias),
        getCanonicalUrl(guide.canonicalPath, 'en-CA'),
        `Redirecting to ${guide.title}...`,
        `${guide.name} Baggage Allowance`,
        'en-CA'
      );
      writeRedirectHtml(
        path.join(distDir, 'fr', 'airlines', alias),
        getCanonicalUrl(guide.canonicalPath, 'fr-CA'),
        `Redirection vers ${guide.name} – GateReady...`,
        `Franchise de bagages ${guide.name}`,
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

  console.log(
    `[Prerender] Successfully generated ${successCount} prerendered pages (${baseRoutes.length} EN + ${baseRoutes.length} FR) and bilingual alias redirects.`
  );
}

prerender().catch((err) => {
  console.error('[Prerender Error]', err);
  process.exit(1);
});
