import type { AppLang } from '../i18n/config';

export type AirlineAllianceId = 'STAR_ALLIANCE' | 'ONEWORLD' | 'SKYTEAM' | 'INDEPENDENT';

/**
 * Verified global airline alliance memberships (Star Alliance, oneworld, SkyTeam).
 * Carriers not confirmed as full members of one of the three alliances default to
 * 'INDEPENDENT' so we never misattribute membership.
 */
export const AIRLINE_ALLIANCE_BY_ID: Record<string, AirlineAllianceId> = {
  // Star Alliance
  aircanada: 'STAR_ALLIANCE',
  united: 'STAR_ALLIANCE',
  lufthansa: 'STAR_ALLIANCE',
  turkish: 'STAR_ALLIANCE',
  tap: 'STAR_ALLIANCE',
  singapore: 'STAR_ALLIANCE',
  ana: 'STAR_ALLIANCE',
  eva: 'STAR_ALLIANCE',
  airindia: 'STAR_ALLIANCE',
  asiana: 'STAR_ALLIANCE',
  ethiopian: 'STAR_ALLIANCE',
  lot: 'STAR_ALLIANCE',
  copa: 'STAR_ALLIANCE',
  avianca: 'STAR_ALLIANCE',
  airchina: 'STAR_ALLIANCE',
  thaiairways: 'STAR_ALLIANCE',
  egyptair: 'STAR_ALLIANCE',
  airnewzealand: 'STAR_ALLIANCE',
  brussels: 'STAR_ALLIANCE',
  aegean: 'STAR_ALLIANCE',

  // oneworld
  american: 'ONEWORLD',
  alaska: 'ONEWORLD',
  britishairways: 'ONEWORLD',
  iberia: 'ONEWORLD',
  finnair: 'ONEWORLD',
  jal: 'ONEWORLD',
  cathay: 'ONEWORLD',
  qantas: 'ONEWORLD',
  qatar: 'ONEWORLD',
  royalairmaroc: 'ONEWORLD',
  malaysiaairlines: 'ONEWORLD',

  // SkyTeam
  delta: 'SKYTEAM',
  airfrance_klm: 'SKYTEAM',
  sas: 'SKYTEAM', // Joined SkyTeam Sept 2024
  virgin: 'SKYTEAM', // Joined SkyTeam Mar 2023
  ita: 'SKYTEAM',
  koreanair: 'SKYTEAM',
  vietnam: 'SKYTEAM',
  aeromexico: 'SKYTEAM',
  chinaeastern: 'SKYTEAM',
  chinaairlines: 'SKYTEAM',
  saudia: 'SKYTEAM'
};

export function getAirlineAlliance(airlineId: string): AirlineAllianceId {
  return AIRLINE_ALLIANCE_BY_ID[airlineId] ?? 'INDEPENDENT';
}

export const ALLIANCE_OPTIONS: AirlineAllianceId[] = [
  'STAR_ALLIANCE',
  'ONEWORLD',
  'SKYTEAM',
  'INDEPENDENT'
];

export function getAllianceLabel(alliance: AirlineAllianceId | 'ALL', lang: AppLang): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  switch (alliance) {
    case 'ALL':
      return isZh ? '全部联盟' : isFr ? 'Toutes les alliances' : 'All alliances';
    case 'STAR_ALLIANCE':
      return isZh ? '星空联盟 (Star Alliance)' : 'Star Alliance';
    case 'ONEWORLD':
      return isZh ? '寰宇一家 (oneworld)' : 'oneworld';
    case 'SKYTEAM':
      return isZh ? '天合联盟 (SkyTeam)' : 'SkyTeam';
    case 'INDEPENDENT':
      return isZh ? '非联盟 / 低成本航司' : isFr ? 'Indépendant / Bas prix' : 'Independent / LCC';
  }
}
