export type AppLang = 'en-CA' | 'fr-CA';

export const SITE_ORIGIN = 'https://gateready.ca';
export const LANG_STORAGE_KEY = 'gateready_lang';

/**
 * Canonical Quebec / North American French (fr-CA) terminology glossary.
 * Used consistently across public pages, SSR HTML, 56 airline guides, and the web app.
 */
export const FR_CA_GLOSSARY = {
  checkedBag: 'bagage enregistré',
  carryOn: 'bagage de cabine',
  personalItem: 'article personnel',
  baggageAllowance: 'franchise de bagages',
  overweightFee: 'supplément pour excédent de poids',
  tareWeight: 'poids à vide (tare)',
  readinessScore: 'indice de préparation',
  packingList: 'liste de vérification des bagages',
  departureCountdown: 'compte à rebours avant le départ',
  tsaCatsaRule: 'règle 3-1-1 de la TSA / ACSTA',
  rebalanceBags: 'rééquilibrer les bagages',
  qrTags: 'étiquettes de récupération QR',
  travelWallet: 'Portefeuille de voyage',
  cloudSync: 'synchronisation infonuagique',
  guestAccountCta: 'Se connecter / Créer un compte'
} as const;

export function detectLangFromPath(pathname: string | undefined): AppLang {
  if (!pathname) return 'en-CA';
  const clean = pathname.split('?')[0].split('#')[0].toLowerCase();
  if (clean === '/fr' || clean.startsWith('/fr/')) {
    return 'fr-CA';
  }
  return 'en-CA';
}

export function stripLangPrefix(rawPath: string): string {
  if (!rawPath) return '/';
  const [pathOnly] = rawPath.split('?');
  const [cleanPath] = pathOnly.split('#');
  const lower = cleanPath.toLowerCase();
  if (lower === '/fr' || lower === '/fr/') {
    return '/';
  }
  if (lower.startsWith('/fr/')) {
    return cleanPath.slice(3) || '/';
  }
  return cleanPath || '/';
}

/**
 * Normalizes any route (EN or FR) to its canonical English base path matching sitemap-en.xml.
 * Every non-root canonical path ends with a trailing slash (`/` -> `/`, `/about/` -> `/about/`).
 */
export function getCanonicalBasePath(rawPath: string): string {
  const withoutLang = stripLangPrefix(rawPath);
  const normalized = (withoutLang.replace(/\/+$/, '') || '/').toLowerCase();
  if (normalized === '/') return '/';
  if (normalized === '/airlines' || normalized === '/airline-guides' || normalized === '/guides') return '/airlines/';
  if (normalized === '/baggage-fee-calculator' || normalized === '/fee-calculator') {
    return '/baggage-fee-calculator/';
  }
  if (normalized === '/plans' || normalized === '/checkout' || normalized === '/pricing') {
    return '/pricing/';
  }
  if (normalized === '/feedback') return '/contact/';
  if (normalized.startsWith('/terminal-maps/') || normalized === '/terminal-maps') return '/';
  return `${normalized}/`;
}

/**
 * Converts any internal URL (with optional query string and hash) to the requested language,
 * preserving site-wide trailing slash canonicals (`/` -> `/fr/`, `/pricing/` -> `/fr/pricing/`,
 * `/airlines/` -> `/fr/airlines/`, `/baggage-fee-calculator/` -> `/fr/baggage-fee-calculator/`).
 */
export function localizePath(rawUrlOrPath: string, lang: AppLang): string {
  if (!rawUrlOrPath) return lang === 'fr-CA' ? '/fr/' : '/';
  if (/^(https?:|mailto:|tel:|#)/i.test(rawUrlOrPath)) {
    return rawUrlOrPath;
  }

  let pathPart = rawUrlOrPath;
  let hashPart = '';
  const hashIdx = pathPart.indexOf('#');
  if (hashIdx >= 0) {
    hashPart = pathPart.slice(hashIdx);
    pathPart = pathPart.slice(0, hashIdx);
  }

  let searchPart = '';
  const qIdx = pathPart.indexOf('?');
  if (qIdx >= 0) {
    searchPart = pathPart.slice(qIdx);
    pathPart = pathPart.slice(0, qIdx);
  }

  const base = getCanonicalBasePath(pathPart);
  const localizedBase =
    lang === 'fr-CA' ? (base === '/' ? '/fr/' : `/fr${base}`) : base;

  return `${localizedBase}${searchPart}${hashPart}`;
}

export function ensureTrailingSlash(pathStr: string): string {
  if (!pathStr || pathStr === '/') return '/';
  return pathStr.endsWith('/') ? pathStr : `${pathStr}/`;
}

export function getCanonicalPathForLang(rawPath: string, lang?: AppLang): string {
  const effectiveLang = lang ?? detectLangFromPath(rawPath);
  return ensureTrailingSlash(localizePath(getCanonicalBasePath(rawPath), effectiveLang));
}

export function getCanonicalUrlForLang(rawPath: string, lang?: AppLang): string {
  return `${SITE_ORIGIN}${getCanonicalPathForLang(rawPath, lang)}`;
}

export function getAlternateUrls(rawPath: string): {
  enUrl: string;
  frUrl: string;
  xDefaultUrl: string;
} {
  const base = getCanonicalBasePath(rawPath);
  const enPath = ensureTrailingSlash(localizePath(base, 'en-CA'));
  const frPath = ensureTrailingSlash(localizePath(base, 'fr-CA'));
  const enUrl = `${SITE_ORIGIN}${enPath}`;
  const frUrl = `${SITE_ORIGIN}${frPath}`;
  return {
    enUrl,
    frUrl,
    xDefaultUrl: enUrl
  };
}

export function buildHreflangHtml(rawPath: string): string {
  const { enUrl, frUrl, xDefaultUrl } = getAlternateUrls(rawPath);
  return [
    `<link rel="alternate" hreflang="en-CA" href="${enUrl}" />`,
    `<link rel="alternate" hreflang="fr-CA" href="${frUrl}" />`,
    `<link rel="alternate" hreflang="x-default" href="${xDefaultUrl}" />`
  ].join('\n    ');
}
