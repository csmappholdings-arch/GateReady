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
};

export const CASH_OR_CARD_REGIONS: Array<{
  id: CashOrCardRegion;
  label: string;
  labelFr: string;
}> = [
  { id: 'NORTH_AMERICA', label: 'North America', labelFr: 'Amérique du Nord' },
  { id: 'LATIN_AMERICA_CARIBBEAN', label: 'Latin America & Caribbean', labelFr: 'Amérique latine et Caraïbes' },
  { id: 'EUROPE', label: 'Europe', labelFr: 'Europe' },
  { id: 'ASIA_PACIFIC', label: 'Asia-Pacific', labelFr: 'Asie-Pacifique' },
  { id: 'MIDDLE_EAST', label: 'Middle East', labelFr: 'Moyen-Orient' },
  { id: 'AFRICA', label: 'Africa', labelFr: 'Afrique' },
];

export function getAcceptanceLabel(level: CardAcceptanceLevel, lang: AppLang): string {
  const isFr = lang === 'fr-CA';
  switch (level) {
    case 'CASHLESS_FIRST':
      return isFr ? 'Quasi sans espèces' : 'Nearly Cashless';
    case 'CARDS_WIDELY_ACCEPTED':
      return isFr ? 'Cartes largement acceptées' : 'Cards Widely Accepted';
    case 'MIXED_CASH_RECOMMENDED':
      return isFr ? 'Mixte — espèces recommandées' : 'Mixed — Carry Cash';
    case 'CASH_ESSENTIAL':
      return isFr ? 'Espèces indispensables' : 'Cash Essential';
  }
}
