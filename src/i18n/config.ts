export type AppLang = 'en-CA' | 'fr-CA' | 'zh-Hans';

export const SITE_ORIGIN = 'https://gateready.ca';
export const LANG_STORAGE_KEY = 'gateready_lang';

/**
 * Canonical Quebec / North American French (fr-CA) terminology glossary.
 * Used consistently across public pages, SSR HTML, 75 active airline guides (+1 archived), and the web app.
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

/**
 * Fixed Mainland Simplified Chinese (zh-Hans) terminology glossary.
 * Enforced consistently across public pages, SSR HTML, 75 active airline guides (+1 archived), and the web app.
 */
export const ZH_HANS_GLOSSARY = {
  checkedBag: '托运行李',
  carryOn: '随身行李',
  personalItem: '个人物品',
  baggageAllowance: '行李额度',
  overweightFee: '超重费',
  gateCheckFee: '登机口托运费',
  fareFamily: '票价类型',
  packingList: '行李打包清单',
  readinessScore: '出发准备度',
  tareWeight: '空箱自重（皮重）',
  rebalanceBags: '重新分配行李',
  qrTags: '行李防丢二维码标签',
  travelWallet: '旅行证件夹',
  cloudSync: '云端同步',
  departureCountdown: '出发倒计时',
  tsaCatsaRule: 'TSA / CATSA 3-1-1 液体规则',
  guestAccountCta: '登录 / 创建账户'
} as const;

export function pickLang<T>(lang: AppLang, en: T, fr: T, zh: T): T {
  if (lang === 'fr-CA') return fr;
  if (lang === 'zh-Hans') return zh;
  return en;
}

export function detectLangFromPath(pathname: string | undefined): AppLang {
  if (!pathname) return 'en-CA';
  const clean = pathname.split('?')[0].split('#')[0].toLowerCase();
  if (clean === '/fr' || clean.startsWith('/fr/')) {
    return 'fr-CA';
  }
  if (clean === '/zh' || clean.startsWith('/zh/')) {
    return 'zh-Hans';
  }
  return 'en-CA';
}

export function stripLangPrefix(rawPath: string): string {
  if (!rawPath) return '/';
  const [pathOnly] = rawPath.split('?');
  const [cleanPath] = pathOnly.split('#');
  const lower = cleanPath.toLowerCase();
  if (lower === '/fr' || lower === '/fr/' || lower === '/zh' || lower === '/zh/') {
    return '/';
  }
  if (lower.startsWith('/fr/') || lower.startsWith('/zh/')) {
    return cleanPath.slice(3) || '/';
  }
  return cleanPath || '/';
}

/**
 * Normalizes any route (EN, FR, or ZH) to its canonical English base path matching sitemap-en.xml.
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
 * preserving site-wide trailing slash canonicals (`/` -> `/fr/` or `/zh/`, `/pricing/` -> `/fr/pricing/` or `/zh/pricing/`).
 */
export function localizePath(rawUrlOrPath: string, lang: AppLang): string {
  if (!rawUrlOrPath) {
    if (lang === 'fr-CA') return '/fr/';
    if (lang === 'zh-Hans') return '/zh/';
    return '/';
  }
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
    lang === 'fr-CA'
      ? (base === '/' ? '/fr/' : `/fr${base}`)
      : lang === 'zh-Hans'
        ? (base === '/' ? '/zh/' : `/zh${base}`)
        : base;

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
  zhUrl: string;
  xDefaultUrl: string;
} {
  const base = getCanonicalBasePath(rawPath);
  const enPath = ensureTrailingSlash(localizePath(base, 'en-CA'));
  const frPath = ensureTrailingSlash(localizePath(base, 'fr-CA'));
  const zhPath = ensureTrailingSlash(localizePath(base, 'zh-Hans'));
  const enUrl = `${SITE_ORIGIN}${enPath}`;
  const frUrl = `${SITE_ORIGIN}${frPath}`;
  const zhUrl = `${SITE_ORIGIN}${zhPath}`;
  return {
    enUrl,
    frUrl,
    zhUrl,
    xDefaultUrl: enUrl
  };
}

export function buildHreflangHtml(rawPath: string): string {
  const { enUrl, frUrl, zhUrl, xDefaultUrl } = getAlternateUrls(rawPath);
  return [
    `<link rel="alternate" hreflang="en-CA" href="${enUrl}" />`,
    `<link rel="alternate" hreflang="fr-CA" href="${frUrl}" />`,
    `<link rel="alternate" hreflang="zh-Hans" href="${zhUrl}" />`,
    `<link rel="alternate" hreflang="x-default" href="${xDefaultUrl}" />`
  ].join('\n    ');
}
