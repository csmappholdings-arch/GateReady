import { AppLang } from './config';
import { FARE_FAMILY_NAME_MAP_FR } from './airlinesFr';
import { FARE_FAMILY_NAME_MAP_ZH } from './airlinesZh';

const EXTRA_FARE_MAP_FR: Record<string, string> = {
  Economy: 'Économie',
  'Economy Standard': 'Économie Standard',
  'Standard Economy': 'Économie Standard',
  'Basic Economy': 'Économie Base',
  'Economy Basic': 'Économie Base',
  'Economy Flex': 'Économie Flex',
  'Premium Economy': 'Économie Privilège',
  'Business Class': 'Classe Affaires',
  'First Class': 'Première Classe',
  Standard: 'Standard',
  Basic: 'Base',
  Flex: 'Flex',
  Latitude: 'Latitude',
  Comfort: 'Confort',
  Business: 'Affaires',
  First: 'Première',
  Premium: 'Privilège'
};

const EXTRA_FARE_MAP_ZH: Record<string, string> = {
  Economy: '经济舱',
  'Economy Standard': '标准经济舱',
  'Standard Economy': '标准经济舱',
  'Basic Economy': '基础经济舱',
  'Economy Basic': '基础经济舱',
  'Economy Flex': '灵活经济舱',
  'Premium Economy': '豪华经济舱',
  'Business Class': '商务舱',
  'First Class': '头等舱',
  Standard: '标准票价',
  Basic: '基础票价',
  Flex: '灵活票价',
  Latitude: '纬度舱',
  Comfort: '舒适舱',
  Business: '商务舱',
  First: '头等舱',
  Premium: '豪华舱'
};

export function localizeFareLabel(raw: string | undefined, lang: AppLang): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed || lang === 'en-CA') return trimmed;

  if (lang === 'fr-CA') {
    return EXTRA_FARE_MAP_FR[trimmed] || FARE_FAMILY_NAME_MAP_FR[trimmed] || trimmed;
  }

  if (EXTRA_FARE_MAP_ZH[trimmed]) return EXTRA_FARE_MAP_ZH[trimmed];
  const mapped = FARE_FAMILY_NAME_MAP_ZH[trimmed];
  if (!mapped) return trimmed;
  return mapped.replace(/\s*（[A-Za-z0-9\s/&+-]+）\s*$/, '').trim() || mapped;
}

/**
 * Localizes canonical demo/sample trip titles if a previously saved demo trip
 * is viewed after switching languages.
 */
export function localizeSampleTripName(
  name: string | undefined,
  isDemo: boolean | undefined,
  lang: AppLang
): string {
  if (!name) return '';
  if (!isDemo) return name;
  const trimmed = name.trim();
  const isLondonSample =
    trimmed === 'Sample trip: London Heathrow' ||
    trimmed === 'Exemple de voyage : Londres Heathrow' ||
    trimmed === '示范行程：伦敦希思罗机场' ||
    trimmed === 'Air Canada to London';
  if (isLondonSample) {
    if (lang === 'fr-CA') return 'Exemple de voyage : Londres Heathrow';
    if (lang === 'zh-Hans') return '示范行程：伦敦希思罗机场';
    return 'Sample trip: London Heathrow';
  }
  return name;
}
