import { AppLang } from '../i18n/config';

export type CashOrCardRegion =
  | 'NORTH_AMERICA'
  | 'LATIN_AMERICA_CARIBBEAN'
  | 'EUROPE'
  | 'ASIA_PACIFIC'
  | 'MIDDLE_EAST'
  | 'AFRICA';

export type CardAcceptanceLevel =
  | 'CASHLESS_FIRST'
  | 'CARDS_WIDELY_ACCEPTED'
  | 'MIXED_CASH_RECOMMENDED'
  | 'CASH_ESSENTIAL';

export interface CashOrCardCountry {
  id: string;
  code: string;
  name: string;
  nameFr: string;
  currencyCode: string;
  currencyName: string;
  currencyNameFr: string;
  region: CashOrCardRegion;
  aliases: string[];
  cardAcceptance: CardAcceptanceLevel;
  digitalScore: number;
  recommendedDailyUsd: number;
  acceptanceSummary: string;
  acceptanceSummaryFr: string;
  cashNeeded: string;
  cashNeededFr: string;
  tippingNorm: string;
  tippingNormFr: string;
  atmGuidance: string;
  atmGuidanceFr: string;
  cashMandatoryFor: string[];
  cashMandatoryForFr: string[];
}

export const CASH_OR_CARD_VERIFIED_STAMP = {
  en: 'Reference data verified December 2026',
  fr: 'Données de référence vérifiées en décembre 2026',
  zh: '参考数据已于 2026 年 12 月核查',
};

export const CASH_OR_CARD_REGIONS: Array<{
  id: CashOrCardRegion;
  label: string;
  labelFr: string;
  labelZh: string;
}> = [
  { id: 'NORTH_AMERICA', label: 'North America', labelFr: 'Amérique du Nord', labelZh: '北美洲' },
  { id: 'LATIN_AMERICA_CARIBBEAN', label: 'Latin America & Caribbean', labelFr: 'Amérique latine et Caraïbes', labelZh: '拉丁美洲与加勒比海' },
  { id: 'EUROPE', label: 'Europe', labelFr: 'Europe', labelZh: '欧洲' },
  { id: 'ASIA_PACIFIC', label: 'Asia-Pacific', labelFr: 'Asie-Pacifique', labelZh: '亚太地区' },
  { id: 'MIDDLE_EAST', label: 'Middle East', labelFr: 'Moyen-Orient', labelZh: '中东地区' },
  { id: 'AFRICA', label: 'Africa', labelFr: 'Afrique', labelZh: '非洲' },
];

export function getAcceptanceLabel(level: CardAcceptanceLevel, lang: AppLang): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  switch (level) {
    case 'CASHLESS_FIRST':
      return isZh ? '几近全无现金' : isFr ? 'Quasi sans espèces' : 'Nearly Cashless';
    case 'CARDS_WIDELY_ACCEPTED':
      return isZh ? '广泛支持刷卡' : isFr ? 'Cartes largement acceptées' : 'Cards Widely Accepted';
    case 'MIXED_CASH_RECOMMENDED':
      return isZh ? '混合支付 — 建议备现金' : isFr ? 'Mixte — espèces recommandées' : 'Mixed — Carry Cash';
    case 'CASH_ESSENTIAL':
      return isZh ? '现金必备' : isFr ? 'Espèces indispensables' : 'Cash Essential';
  }
}
