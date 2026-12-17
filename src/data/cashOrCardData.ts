import { AppLang } from '../i18n/config';
import { CASH_OR_CARD_ZH } from '../i18n/cashOrCardZh';
import { CASH_OR_CARD_PART_1 } from './cashOrCardPart1';
import { CASH_OR_CARD_PART_2 } from './cashOrCardPart2';
import {
  CashOrCardCountry,
  CashOrCardRegion,
  CardAcceptanceLevel,
  CASH_OR_CARD_REGIONS,
  CASH_OR_CARD_VERIFIED_STAMP,
  getAcceptanceLabel
} from './cashOrCardTypes';

export type { CashOrCardCountry, CashOrCardRegion, CardAcceptanceLevel };
export { CASH_OR_CARD_REGIONS, CASH_OR_CARD_VERIFIED_STAMP, getAcceptanceLabel };

export const ALL_CASH_OR_CARD_COUNTRIES: CashOrCardCountry[] = [
  ...CASH_OR_CARD_PART_1,
  ...CASH_OR_CARD_PART_2,
];

export const CASH_OR_CARD_COUNTRY_COUNT = ALL_CASH_OR_CARD_COUNTRIES.length;

export function findCashOrCardByDestination(query: string): CashOrCardCountry | null {
  if (!query || !query.trim()) return null;
  const q = query.trim().toLowerCase();

  // Direct exact code or name match
  const exact = ALL_CASH_OR_CARD_COUNTRIES.find((c) => {
    const zh = CASH_OR_CARD_ZH[c.id];
    return (
      c.code.toLowerCase() === q ||
      c.name.toLowerCase() === q ||
      c.nameFr.toLowerCase() === q ||
      (zh && zh.nameZh.toLowerCase() === q) ||
      c.currencyCode.toLowerCase() === q
    );
  });
  if (exact) return exact;

  // Alias match (destination city, region, or IATA code)
  const aliasMatch = ALL_CASH_OR_CARD_COUNTRIES.find((c) => {
    const zh = CASH_OR_CARD_ZH[c.id];
    const allAliases = zh ? [...c.aliases, ...zh.aliasesZh] : c.aliases;
    return (
      allAliases.some((alias) => q === alias || q.includes(alias) || alias.includes(q)) ||
      q.includes(c.name.toLowerCase()) ||
      q.includes(c.nameFr.toLowerCase()) ||
      (zh ? q.includes(zh.nameZh.toLowerCase()) : false)
    );
  });
  return aliasMatch || null;
}

export function localizeCashOrCardCountry(country: CashOrCardCountry, lang: AppLang) {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const zh = isZh ? CASH_OR_CARD_ZH[country.id] : undefined;
  return {
    ...country,
    displayName: zh ? zh.nameZh : isFr ? country.nameFr : country.name,
    displayCurrencyName: zh ? zh.currencyNameZh : isFr ? country.currencyNameFr : country.currencyName,
    acceptanceLabel: getAcceptanceLabel(country.cardAcceptance, lang),
    displayAcceptanceSummary: zh
      ? zh.acceptanceSummaryZh
      : isFr
        ? country.acceptanceSummaryFr
        : country.acceptanceSummary,
    displayCashNeeded: zh ? zh.cashNeededZh : isFr ? country.cashNeededFr : country.cashNeeded,
    displayTippingNorm: zh ? zh.tippingNormZh : isFr ? country.tippingNormFr : country.tippingNorm,
    displayAtmGuidance: zh ? zh.atmGuidanceZh : isFr ? country.atmGuidanceFr : country.atmGuidance,
    displayCashMandatoryFor: zh
      ? zh.cashMandatoryForZh
      : isFr
        ? country.cashMandatoryForFr
        : country.cashMandatoryFor,
  };
}
