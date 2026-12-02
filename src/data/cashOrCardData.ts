import { AppLang } from '../i18n/config';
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
  const exact = ALL_CASH_OR_CARD_COUNTRIES.find(
    (c) =>
      c.code.toLowerCase() === q ||
      c.name.toLowerCase() === q ||
      c.nameFr.toLowerCase() === q ||
      c.currencyCode.toLowerCase() === q
  );
  if (exact) return exact;

  // Alias match (destination city, region, or IATA code)
  const aliasMatch = ALL_CASH_OR_CARD_COUNTRIES.find(
    (c) =>
      c.aliases.some((alias) => q === alias || q.includes(alias) || alias.includes(q)) ||
      q.includes(c.name.toLowerCase()) ||
      q.includes(c.nameFr.toLowerCase())
  );
  return aliasMatch || null;
}

export function localizeCashOrCardCountry(country: CashOrCardCountry, lang: AppLang) {
  const isFr = lang === 'fr-CA';
  return {
    ...country,
    displayName: isFr ? country.nameFr : country.name,
    displayCurrencyName: isFr ? country.currencyNameFr : country.currencyName,
    acceptanceLabel: getAcceptanceLabel(country.cardAcceptance, lang),
    displayAcceptanceSummary: isFr ? country.acceptanceSummaryFr : country.acceptanceSummary,
    displayCashNeeded: isFr ? country.cashNeededFr : country.cashNeeded,
    displayTippingNorm: isFr ? country.tippingNormFr : country.tippingNorm,
    displayAtmGuidance: isFr ? country.atmGuidanceFr : country.atmGuidance,
    displayCashMandatoryFor: isFr ? country.cashMandatoryForFr : country.cashMandatoryFor,
  };
}
