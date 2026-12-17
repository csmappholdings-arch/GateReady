import { AIRPORTS_DATABASE } from './airportsData';
import { AppLang } from '../i18n/config';

export type BaggageRouteRegion =
  | 'NORTH_AMERICA_SUN'
  | 'TRANSATLANTIC'
  | 'TRANSPACIFIC'
  | 'LATIN_AMERICA'
  | 'WITHIN_EUROPE'
  | 'DOMESTIC_OTHER';

export const ALL_CALCULATOR_REGIONS: BaggageRouteRegion[] = [
  'NORTH_AMERICA_SUN',
  'TRANSATLANTIC',
  'TRANSPACIFIC',
  'LATIN_AMERICA',
  'WITHIN_EUROPE',
  'DOMESTIC_OTHER'
];

export function getRouteRegionLabel(region: BaggageRouteRegion, lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  switch (region) {
    case 'NORTH_AMERICA_SUN':
      return isFr ? 'Amérique du Nord et Soleil' : isZh ? '北美与阳光航线' : 'North America & Sun';
    case 'TRANSATLANTIC':
      return isFr ? 'Canada/É.-U. ↔ Europe' : isZh ? '加拿大/美国 ↔ 欧洲' : 'Canada/US ↔ Europe';
    case 'TRANSPACIFIC':
      return isFr ? 'Canada/É.-U. ↔ Asie & Pacifique' : isZh ? '加拿大/美国 ↔ 亚太地区' : 'Canada/US ↔ Asia & Pacific';
    case 'LATIN_AMERICA':
      return isFr ? 'Canada/É.-U. ↔ Amérique du Sud' : isZh ? '加拿大/美国 ↔ 南美洲' : 'Canada/US ↔ South America';
    case 'WITHIN_EUROPE':
      return isFr ? 'Intra-Europe (court-courrier)' : isZh ? '欧洲区内（短途）' : 'Within Europe (Short-Haul)';
    case 'DOMESTIC_OTHER':
      return isFr ? 'Régional / court-courrier local' : isZh ? '区域 / 本地短途航线' : 'Regional / Local Short-Haul';
  }
}

export function getRouteRegionShortLabel(region: BaggageRouteRegion, lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  switch (region) {
    case 'NORTH_AMERICA_SUN':
      return isFr ? 'Amérique du Nord et Soleil' : isZh ? '北美与阳光航线' : 'North America & Sun';
    case 'TRANSATLANTIC':
      return isFr ? 'Canada / É.-U. ↔ Europe' : isZh ? '加拿大 / 美国 ↔ 欧洲' : 'Canada / US ↔ Europe';
    case 'TRANSPACIFIC':
      return isFr ? 'Canada / É.-U. ↔ Asie et Pacifique' : isZh ? '加拿大 / 美国 ↔ 亚太地区' : 'Canada / US ↔ Asia & Pacific';
    case 'LATIN_AMERICA':
      return isFr ? 'Canada / É.-U. ↔ Amérique du Sud' : isZh ? '加拿大 / 美国 ↔ 南美洲' : 'Canada / US ↔ South America';
    case 'WITHIN_EUROPE':
      return isFr ? 'Intra-Europe' : isZh ? '欧洲区内' : 'Within Europe';
    case 'DOMESTIC_OTHER':
      return isFr ? 'Régional / Local' : isZh ? '区域 / 本地' : 'Within Region / Local';
  }
}

const NORTH_AMERICA_SUN_COUNTRIES = new Set([
  'CA', 'US', 'MX', 'DO', 'JM', 'BS', 'AW', 'CR', 'PA', 'CU', 'BB', 'PR',
  'TC', 'KY', 'LC', 'AG', 'SX', 'GP', 'MQ', 'BZ', 'GT', 'SV', 'HN', 'NI',
  'BM', 'GD', 'VI', 'VG', 'VC', 'KN', 'TT', 'CW', 'BQ', 'HT'
]);

const EUROPE_COUNTRIES = new Set([
  'GB', 'IE', 'FR', 'NL', 'BE', 'DE', 'IT', 'ES', 'PT', 'CH', 'AT', 'GR',
  'DK', 'SE', 'NO', 'FI', 'IS', 'CZ', 'HU', 'PL', 'TR', 'RO', 'HR', 'BG',
  'SK', 'SI', 'EE', 'LV', 'LT', 'LU', 'MT', 'CY', 'RS', 'BA', 'ME', 'AL', 'MK'
]);

const SOUTH_AMERICA_COUNTRIES = new Set([
  'BR', 'AR', 'CL', 'PE', 'CO', 'EC', 'UY', 'PY', 'BO', 'VE', 'GY', 'SR'
]);

const ASIA_PACIFIC_COUNTRIES = new Set([
  'JP', 'KR', 'TW', 'HK', 'MO', 'CN', 'SG', 'TH', 'ID', 'MY', 'PH', 'VN',
  'IN', 'AE', 'QA', 'IL', 'SA', 'AU', 'NZ', 'FJ', 'OM', 'BH', 'KW', 'JO',
  'LK', 'PK', 'BD', 'KH', 'LA', 'MM', 'MN', 'MV', 'PF', 'PG', 'NC', 'GU'
]);

const AFRICA_COUNTRIES = new Set([
  'MA', 'EG', 'ZA', 'KE', 'ET', 'NG', 'GH', 'TN', 'DZ', 'SN', 'CI', 'TZ', 'UG', 'MU'
]);

const HAWAII_AIRPORT_CODES = new Set(['HNL', 'OGG', 'KOA', 'LIH', 'ITO', 'LNY', 'MKK']);

const COUNTRY_NAME_TO_CODE: Record<string, string> = {
  canada: 'CA',
  'united states': 'US',
  'united states of america': 'US',
  us: 'US',
  usa: 'US',
  'u.s.': 'US',
  'états-unis': 'US',
  mexico: 'MX',
  mexique: 'MX',
  'dominican republic': 'DO',
  'république dominicaine': 'DO',
  jamaica: 'JM',
  jamaïque: 'JM',
  bahamas: 'BS',
  aruba: 'AW',
  'costa rica': 'CR',
  panama: 'PA',
  cuba: 'CU',
  barbados: 'BB',
  barbade: 'BB',
  'united kingdom': 'GB',
  'great britain': 'GB',
  uk: 'GB',
  gb: 'GB',
  'royaume-uni': 'GB',
  england: 'GB',
  angleterre: 'GB',
  scotland: 'GB',
  écosse: 'GB',
  ireland: 'IE',
  irlande: 'IE',
  france: 'FR',
  netherlands: 'NL',
  'pays-bas': 'NL',
  belgium: 'BE',
  belgique: 'BE',
  germany: 'DE',
  allemagne: 'DE',
  italy: 'IT',
  italie: 'IT',
  spain: 'ES',
  espagne: 'ES',
  portugal: 'PT',
  switzerland: 'CH',
  suisse: 'CH',
  austria: 'AT',
  autriche: 'AT',
  greece: 'GR',
  grèce: 'GR',
  denmark: 'DK',
  danemark: 'DK',
  sweden: 'SE',
  suède: 'SE',
  norway: 'NO',
  norvège: 'NO',
  finland: 'FI',
  finlande: 'FI',
  iceland: 'IS',
  islande: 'IS',
  'czech republic': 'CZ',
  czechia: 'CZ',
  tchéquie: 'CZ',
  hungary: 'HU',
  hongrie: 'HU',
  poland: 'PL',
  pologne: 'PL',
  turkey: 'TR',
  türkiye: 'TR',
  turquie: 'TR',
  japan: 'JP',
  japon: 'JP',
  'south korea': 'KR',
  'corée du sud': 'KR',
  korea: 'KR',
  taiwan: 'TW',
  taïwan: 'TW',
  'hong kong': 'HK',
  china: 'CN',
  chine: 'CN',
  singapore: 'SG',
  singapour: 'SG',
  thailand: 'TH',
  thaïlande: 'TH',
  indonesia: 'ID',
  indonésie: 'ID',
  malaysia: 'MY',
  malaisie: 'MY',
  philippines: 'PH',
  vietnam: 'VN',
  'viêt nam': 'VN',
  india: 'IN',
  inde: 'IN',
  'united arab emirates': 'AE',
  uae: 'AE',
  'émirats arabes unis': 'AE',
  qatar: 'QA',
  israel: 'IL',
  israël: 'IL',
  'saudi arabia': 'SA',
  'arabie saoudite': 'SA',
  australia: 'AU',
  australie: 'AU',
  'new zealand': 'NZ',
  'nouvelle-zélande': 'NZ',
  fiji: 'FJ',
  fidji: 'FJ',
  brazil: 'BR',
  brasil: 'BR',
  brésil: 'BR',
  argentina: 'AR',
  argentine: 'AR',
  chile: 'CL',
  chili: 'CL',
  peru: 'PE',
  pérou: 'PE',
  colombia: 'CO',
  colombie: 'CO',
  ecuador: 'EC',
  équateur: 'EC',
  egypt: 'EG',
  égypte: 'EG',
  'south africa': 'ZA',
  'afrique du sud': 'ZA',
  morocco: 'MA',
  maroc: 'MA',
  kenya: 'KE',
  ethiopia: 'ET',
  éthiopie: 'ET'
};

// Unambiguous Canadian provinces/territories and US states when passed after a comma (e.g. "London, Ontario", "Paris, Texas", "Honolulu, Hawaii")
const SUBNATIONAL_REGION_TO_CODE: Record<string, string> = {
  ontario: 'CA',
  quebec: 'CA',
  québec: 'CA',
  alberta: 'CA',
  'british columbia': 'CA',
  'colombie-britannique': 'CA',
  manitoba: 'CA',
  saskatchewan: 'CA',
  'nova scotia': 'CA',
  'nouvelle-écosse': 'CA',
  'new brunswick': 'CA',
  'nouveau-brunswick': 'CA',
  newfoundland: 'CA',
  'newfoundland and labrador': 'CA',
  'terre-neuve': 'CA',
  'prince edward island': 'CA',
  'île-du-prince-édouard': 'CA',
  yukon: 'CA',
  nunavut: 'CA',
  'northwest territories': 'CA',
  hawaii: 'US',
  hi: 'US',
  california: 'US',
  texas: 'US',
  tx: 'US',
  florida: 'US',
  fl: 'US',
  'new york': 'US',
  ny: 'US',
  illinois: 'US',
  nevada: 'US',
  arizona: 'US',
  colorado: 'US',
  massachusetts: 'US',
  washington: 'US',
  oregon: 'US',
  alaska: 'US',
  ak: 'US',
  'on': 'CA',
  'qc': 'CA',
  'bc': 'CA',
  'ab': 'CA'
};

interface ResolvedLocationInfo {
  iata?: string;
  countryCode?: string;
}

function resolveCountryCodeFromToken(token: string, allowIso2 = false, allowSubnational = false): string | undefined {
  const part = token.trim().toLowerCase();
  if (!part) return undefined;
  if (COUNTRY_NAME_TO_CODE[part]) {
    return COUNTRY_NAME_TO_CODE[part];
  }
  if (allowSubnational && SUBNATIONAL_REGION_TO_CODE[part]) {
    return SUBNATIONAL_REGION_TO_CODE[part];
  }
  const dbCountryMatch = AIRPORTS_DATABASE.find((a) => a.country.toLowerCase() === part);
  if (dbCountryMatch) {
    return dbCountryMatch.countryCode;
  }
  if (allowIso2 && /^[a-z]{2}$/.test(part)) {
    const upper = part.toUpperCase();
    const isoMatch = AIRPORTS_DATABASE.find((a) => a.countryCode === upper);
    if (isoMatch) return isoMatch.countryCode;
  }
  return undefined;
}

function resolveLocationInfo(raw?: string, fallbackCountry?: string): ResolvedLocationInfo {
  const val = (raw || '').trim();
  if (!val && !fallbackCountry) return {};

  // 1. Check for "(XXX)" IATA code in string
  const parenCodeMatch = val.match(/\(([A-Z]{3})\)/i);
  if (parenCodeMatch) {
    const code = parenCodeMatch[1].toUpperCase();
    const match = AIRPORTS_DATABASE.find((a) => a.code === code);
    if (match) return { iata: match.code, countryCode: match.countryCode };
  }

  // 2. Check standalone 3-letter IATA token
  const upperTrim = val.toUpperCase();
  if (/^[A-Z]{3}$/.test(upperTrim)) {
    const match = AIRPORTS_DATABASE.find((a) => a.code === upperTrim);
    if (match) return { iata: match.code, countryCode: match.countryCode };
  }

  // 3. Extract any explicit country (or unambiguous province/state) constraint from fallbackCountry or trailing comma tokens
  const lowerVal = val.toLowerCase();
  const commaParts = lowerVal.split(',').map((p) => p.trim()).filter(Boolean);
  let explicitCountryCode: string | undefined;

  if (fallbackCountry) {
    explicitCountryCode = resolveCountryCodeFromToken(fallbackCountry, true, true);
  }
  if (!explicitCountryCode && commaParts.length > 1) {
    for (const part of [...commaParts.slice(1)].reverse()) {
      const code = resolveCountryCodeFromToken(part, false, true);
      if (code) {
        explicitCountryCode = code;
        break;
      }
    }
  }
  if (!explicitCountryCode) {
    explicitCountryCode = resolveCountryCodeFromToken(lowerVal, false, false);
  }

  // 4. Match by city or airport name against AIRPORTS_DATABASE (scoped by explicitCountryCode when present)
  const cityToken = commaParts[0] || '';
  if (cityToken.length >= 3) {
    const pool = explicitCountryCode
      ? AIRPORTS_DATABASE.filter((a) => a.countryCode === explicitCountryCode)
      : AIRPORTS_DATABASE;

    const exactMatch = pool.find((a) => {
      const aCity = a.city.toLowerCase();
      const baseCity = aCity.replace(/\s*\([^)]*\)/g, '').trim();
      const cityParts = baseCity.split('/').map((s) => s.trim());
      return aCity === cityToken || baseCity === cityToken || cityParts.includes(cityToken);
    });
    if (exactMatch) return { iata: exactMatch.code, countryCode: exactMatch.countryCode };

    const fuzzyMatch = pool.find((a) => {
      const aCity = a.city.toLowerCase();
      const baseCity = aCity.replace(/\s*\([^)]*\)/g, '').trim();
      return lowerVal.includes(baseCity) || a.airportName.toLowerCase().includes(cityToken);
    });
    if (fuzzyMatch) return { iata: fuzzyMatch.code, countryCode: fuzzyMatch.countryCode };
  }

  if (explicitCountryCode) {
    return { countryCode: explicitCountryCode };
  }

  // 5. Substring country scan as final fallback
  for (const [countryName, code] of Object.entries(COUNTRY_NAME_TO_CODE)) {
    if (countryName.length >= 4 && (lowerVal.includes(countryName) || (fallbackCountry || '').toLowerCase().includes(countryName))) {
      return { countryCode: code };
    }
  }

  return {};
}

function isHawaiiLocation(raw?: string, info?: ResolvedLocationInfo): boolean {
  if (info?.iata && HAWAII_AIRPORT_CODES.has(info.iata)) return true;
  const lower = (raw || '').toLowerCase();
  return /\b(hawaii|honolulu|maui|kahului|kona|lihue|kauai|hilo)\b/i.test(lower);
}

/**
 * Automatically derives the applicable baggage route region from trip origin, destination,
 * and optional destinationCountry without prompting travelers again.
 */
export function deriveRouteRegionFromTrip(
  originCity?: string,
  destinationCity?: string,
  destinationCountry?: string
): BaggageRouteRegion {
  const orig = resolveLocationInfo(originCity);
  const dest = resolveLocationInfo(destinationCity, destinationCountry);

  const origCC = orig.countryCode;
  const destCC = dest.countryCode;

  // Hawaii neighbor-island check (both ends within Hawaii)
  if (isHawaiiLocation(originCity, orig) && isHawaiiLocation(destinationCity, dest)) {
    return 'DOMESTIC_OTHER';
  }

  // Both ends explicitly known in Europe
  if (origCC && destCC && EUROPE_COUNTRIES.has(origCC) && EUROPE_COUNTRIES.has(destCC)) {
    return 'WITHIN_EUROPE';
  }

  // Both ends in Oceania (Australia / New Zealand domestic & Trans-Tasman)
  if (
    origCC &&
    destCC &&
    (origCC === 'AU' || origCC === 'NZ') &&
    (destCC === 'AU' || destCC === 'NZ')
  ) {
    return 'DOMESTIC_OTHER';
  }

  // Same-country domestic flights outside NA & Europe (e.g. Tokyo -> Osaka, Mumbai -> Delhi, São Paulo -> Rio)
  if (origCC && destCC && origCC === destCC && !NORTH_AMERICA_SUN_COUNTRIES.has(origCC)) {
    return 'DOMESTIC_OTHER';
  }

  // Check if either side points to a non-NA macro-region (destination checked first when clear)
  const codes = [destCC, origCC].filter((c): c is string => Boolean(c));

  if (codes.some((c) => SOUTH_AMERICA_COUNTRIES.has(c))) {
    return 'LATIN_AMERICA';
  }

  // If crossing between Asia/Pacific and anywhere else (NA or Europe), prefer TRANSPACIFIC when destination or origin is Asia/Pacific unless one end is Europe & other is North America
  const hasNorthAmerica = codes.some((c) => NORTH_AMERICA_SUN_COUNTRIES.has(c));
  const hasEurope = codes.some((c) => EUROPE_COUNTRIES.has(c));
  const hasAsiaPacific = codes.some((c) => ASIA_PACIFIC_COUNTRIES.has(c));

  if (hasEurope && !hasAsiaPacific) {
    return 'TRANSATLANTIC';
  }

  if (hasAsiaPacific && !hasNorthAmerica && hasEurope) {
    return 'TRANSPACIFIC';
  }

  if (hasAsiaPacific) {
    return 'TRANSPACIFIC';
  }

  if (hasEurope) {
    return 'TRANSATLANTIC';
  }

  // North America <-> Africa (e.g. Casablanca/Marrakech/Cairo/Addis)
  if (codes.some((c) => AFRICA_COUNTRIES.has(c))) {
    return 'TRANSATLANTIC';
  }

  if (hasNorthAmerica) {
    return 'NORTH_AMERICA_SUN';
  }

  return 'NORTH_AMERICA_SUN';
}
