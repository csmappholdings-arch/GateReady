import {
  getAirlineCalculatorPath,
  getAirlineGuideByAnySlug,
  getAirlineGuideByCalculatorSlug
} from '../data/airlineGuidesData';
import { AppLang, detectLangFromPath, localizePath, stripLangPrefix } from '../i18n/config';

export const KNOWN_STATIC_BASE_ROUTES = new Set<string>([
  '/',
  '/about',
  '/privacy',
  '/terms',
  '/contact',
  '/faq',
  '/pricing',
  '/return',
  '/how-it-works',
  '/demo',
  '/cookies',
  '/refunds',
  '/changelog',
  '/security',
  '/reviews',
  '/airlines',
  '/baggage-fee-calculator',
  '/personal-item-checker',
  '/tare-weight',
  '/entry-requirements',
  '/requirements',
  '/tsa-liquids-checker',
  '/carry-on-checker',
  '/packing-list-7-day',
  '/outfit-calculator',
  '/cabin-intel',
  '/cash-or-card',
  '/dashboard'
]);

const SKIPPED_PREFIXES = ['/api', '/@', '/__vite', '/src/', '/node_modules/', '/assets/'];

export function isSuspiciousProbePath(pathname: string): boolean {
  if (!pathname) return false;
  const lower = pathname.toLowerCase();
  return (
    lower.endsWith('.php') ||
    lower.includes('.php/') ||
    lower === '/cache' ||
    lower.startsWith('/cache/') ||
    lower === '/storage' ||
    lower.startsWith('/storage/')
  );
}

/**
 * Resolves any non-canonical EN/FR URL (missing trailing slash, legacy alias,
 * or non-canonical airline guide/calculator alias) directly to its final
 * trailing-slash canonical URL in a single HTTP 301 hop, preserving query params.
 * Returns null if the URL is already canonical, static/API, or an unknown 404 route.
 */
export function resolveSingleHopCanonicalRedirect(pathname: string, search = ''): string | null {
  if (!pathname || pathname === '/') return null;

  const lowerPath = pathname.toLowerCase();
  if (
    SKIPPED_PREFIXES.some((prefix) => lowerPath === prefix || lowerPath.startsWith(prefix)) ||
    isSuspiciousProbePath(pathname)
  ) {
    return null;
  }

  const normalizedSearch = search && search !== '?' ? (search.startsWith('?') ? search : `?${search}`) : '';
  const withoutTrailing = pathname.replace(/\/+$/, '') || '/';
  const lowerWithoutTrailing = withoutTrailing.toLowerCase();

  // Skip explicit error pages & static dotted asset filenames
  if (
    lowerWithoutTrailing === '/404' ||
    lowerWithoutTrailing === '/fr/404' ||
    lowerWithoutTrailing === '/zh/404' ||
    lowerWithoutTrailing === '/404.html' ||
    lowerWithoutTrailing === '/fr/404.html' ||
    lowerWithoutTrailing === '/zh/404.html'
  ) {
    return null;
  }

  const lastSegment = withoutTrailing.split('/').pop() || '';
  if (lastSegment.includes('.')) {
    return null;
  }

  const lang: AppLang = detectLangFromPath(pathname);
  const rawBase = stripLangPrefix(withoutTrailing);
  const base = (rawBase.replace(/\/+$/, '') || '/').toLowerCase();

  const withSearch = (targetPath: string): string | null => {
    if (pathname === targetPath) return null;
    return `${targetPath}${normalizedSearch}`;
  };

  // Legacy aliases -> single hop directly to final trailing-slash canonical
  if (
    base === '/guides' ||
    base === '/airline-guides' ||
    base === '/plans' ||
    base === '/checkout' ||
    base === '/fee-calculator' ||
    base === '/feedback' ||
    base === '/terminal-maps' ||
    base.startsWith('/terminal-maps/')
  ) {
    const canonicalTarget = localizePath(
      base === '/fee-calculator'
        ? '/baggage-fee-calculator/'
        : base === '/feedback'
          ? '/contact/'
          : base === '/plans' || base === '/checkout'
            ? '/pricing/'
            : base.startsWith('/terminal-maps')
              ? '/'
              : '/airlines/',
      lang
    );
    return withSearch(canonicalTarget);
  }

  // /fr, /FR, /FR/ -> /fr/ and /zh, /ZH, /ZH/ -> /zh/
  if (base === '/') {
    const target = lang === 'fr-CA' ? '/fr/' : lang === 'zh-Hans' ? '/zh/' : '/';
    return withSearch(target);
  }

  // Known static page routes (must be lowercase and end with trailing slash)
  if (KNOWN_STATIC_BASE_ROUTES.has(base)) {
    const target = localizePath(`${base}/`, lang);
    return withSearch(target);
  }

  // Dynamic airline guide & per-airline calculator routes
  if (base.startsWith('/airlines/')) {
    const slug = base.slice('/airlines/'.length);
    if (!slug || slug.includes('/')) {
      return null;
    }

    if (slug.endsWith('-calculator')) {
      const calcMatch = getAirlineGuideByCalculatorSlug(slug);
      if (!calcMatch) return null;
      const target = localizePath(getAirlineCalculatorPath(calcMatch.guide), lang);
      return withSearch(target);
    }

    const guideMatch = getAirlineGuideByAnySlug(slug);
    if (!guideMatch) return null;
    const target = localizePath(guideMatch.guide.canonicalPath, lang);
    return withSearch(target);
  }

  return null;
}
