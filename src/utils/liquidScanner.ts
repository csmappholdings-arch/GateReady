import { BagType } from '../types/travel';
import { AppLang, detectLangFromPath } from '../i18n/config';

export type LiquidStatus = 'COMPLIANT' | 'NON_COMPLIANT' | 'LIQUID_UNSPECIFIED' | 'CHECKED_PERMITTED' | 'NOT_LIQUID';
export type LiquidRuleRegion = 'US' | 'CA' | 'INTL';

export interface ScannedLiquidResult {
  isLiquid: boolean;
  status: LiquidStatus;
  detectedKeyword?: string;
  capacityOz?: number;
  capacityMl?: number;
  badgeLabel?: string;
  alertMessage?: string;
}

const CANADA_ORIGIN_REGEX =
  /\b(?:canada|toronto|yyz|ytz|vancouver|yvr|montreal|montréal|yul|calgary|yyc|edmonton|yeg|ottawa|yow|winnipeg|ywg|halifax|yhz|quebec|québec|yqb|victoria|yyj|kelowna|ylw|saskatoon|yxe|regina|yqr|moncton|yqm|st\.?\s*john'?s|yyt|on|bc|ab|qc|mb|sk|ns|nb|nl|pe)\b/i;

const US_ORIGIN_REGEX =
  /\b(?:united states|états-unis|usa|u\.s\.|new york|jfk|lga|ewr|los angeles|lax|chicago|ord|mdw|miami|mia|dallas|dfw|atlanta|atl|seattle|sea|san francisco|sfo|boston|bos|denver|den|phoenix|phx|las vegas|las|orlando|mco|houston|iah|hou|washington|iad|dca|bwi|honolulu|hnl|charlotte|clt|detroit|dtw|minneapolis|msp|philadelphia|phl|us)\b/i;

export function inferDepartureLiquidRegion(originCity?: string | null): LiquidRuleRegion {
  if (!originCity || !originCity.trim()) return 'INTL';
  if (CANADA_ORIGIN_REGEX.test(originCity)) return 'CA';
  if (US_ORIGIN_REGEX.test(originCity)) return 'US';
  return 'INTL';
}

const LIQUID_KEYWORDS = [
  'shampoo',
  'shampooing',
  'conditioner',
  'revitalisant',
  'lotion',
  'body wash',
  'gel douche',
  'face wash',
  'cleanser',
  'nettoyant',
  'sunscreen',
  'sunblock',
  'crème solaire',
  'creme solaire',
  'toothpaste',
  'dentifrice',
  'perfume',
  'parfum',
  'cologne',
  'eau de cologne',
  'fragrance',
  'mouthwash',
  'rince-bouche',
  'serum',
  'sérum',
  'toner',
  'tonique',
  'moisturizer',
  'hydratant',
  'gel',
  'hair gel',
  'shaving cream',
  'mousse à raser',
  'crème à raser',
  'shaving gel',
  'aerosol',
  'aérosol',
  'hairspray',
  'fixatif',
  'deodorant spray',
  'déodorant',
  'hand sanitizer',
  'désinfectant',
  'sanitizer',
  'contact solution',
  'saline solution',
  'solution saline',
  'eye drops',
  'gouttes',
  'liquid soap',
  'savon liquide',
  'liquid',
  'liquids',
  'liquide',
  'liquides',
  'toiletries',
  'toiletry',
  'articles de toilette',
  'trousse de toilette',
  'dopp kit',
  'water bottle',
  "bouteille d'eau",
  'bouteille d’eau',
  'foundation makeup',
  'fond de teint',
  'mascara',
  'lip gloss',
  'brillant à lèvres',
  'yogurt',
  'yogourt',
  'peanut butter',
  "beurre d'arachide",
  'maple syrup',
  "sirop d'érable",
  'honey',
  'miel'
];

export function scanItemForLiquids(
  itemName: string,
  bagType: BagType = 'CARRY_ON',
  region: LiquidRuleRegion = 'INTL',
  lang?: AppLang
): ScannedLiquidResult {
  if (!itemName) {
    return { isLiquid: false, status: 'NOT_LIQUID' };
  }

  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const isFr = activeLang === 'fr-CA';

  const lower = itemName.toLowerCase();
  const matchedKeyword = LIQUID_KEYWORDS.find((kw) => lower.includes(kw));

  let capacityOz: number | undefined;
  let capacityMl: number | undefined;

  const ozMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:fl\s*oz|oz\s*liq\.?|oz|ounces?|onces?)/);
  if (ozMatch) {
    capacityOz = parseFloat(ozMatch[1].replace(',', '.'));
  }

  const mlMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:ml|milliliters?|millilitres?)/);
  if (mlMatch) {
    capacityMl = parseFloat(mlMatch[1].replace(',', '.'));
    if (capacityOz === undefined) {
      capacityOz = +(capacityMl / 29.5735).toFixed(1);
    }
  }

  const gramMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:g|grams?|grammes?)\b/);
  if (!mlMatch && gramMatch && matchedKeyword) {
    capacityMl = parseFloat(gramMatch[1].replace(',', '.'));
  }

  const isExplicitFullSize = /\b(full[- ]?size|jumbo|family[- ]?size|value[- ]?size|oversized|grand format|format familial)\b/i.test(lower);
  const isExplicitTravelSize = /\b(3-1-1|3\.1\.1|travel[- ]?size|tsa[- ]?approved|catsa[- ]?approved|acsta|format voyage|mini)\b/i.test(lower);
  const hasExplicitNumericSize = capacityOz !== undefined || capacityMl !== undefined;

  if (!matchedKeyword && !hasExplicitNumericSize && !isExplicitFullSize && !isExplicitTravelSize) {
    return { isLiquid: false, status: 'NOT_LIQUID' };
  }

  if (bagType === 'CHECKED') {
    return {
      isLiquid: true,
      status: 'CHECKED_PERMITTED',
      detectedKeyword: matchedKeyword,
      capacityOz,
      capacityMl,
      badgeLabel: isFr ? 'Liquide en bagage enregistré (autorisé)' : 'Checked Luggage Liquid (Permitted)',
      alertMessage: undefined
    };
  }

  const isOverNumericLimit = (capacityOz !== undefined && capacityOz > 3.4) || (capacityMl !== undefined && capacityMl > 100);
  const isOverLimit = isOverNumericLimit || (isExplicitFullSize && !hasExplicitNumericSize && !isExplicitTravelSize);

  if (isOverLimit) {
    const sizeStr = capacityOz
      ? `${capacityOz} ${isFr ? 'oz liq.' : 'oz'}`
      : capacityMl
        ? `${capacityMl} mL`
        : isFr
          ? 'Grand format (>100 mL)'
          : 'Full-size (>100 mL)';
    const ruleName = isFr
      ? region === 'CA'
        ? 'la règle ACSTA 100 mL / 100 g (sac de 1 L) pour bagage de cabine'
        : region === 'US'
          ? 'la règle TSA 3-1-1 de 3,4 oz liq. (100 mL) en bagage de cabine'
          : 'la limite de 100 mL / 3,4 oz liq. (TSA 3-1-1 / ACSTA) en bagage de cabine'
      : region === 'CA'
        ? "Canada's CATSA 100 mL / 100 g (1 L bag) carry-on liquids & non-solid food rule"
        : region === 'US'
          ? 'the US TSA 3-1-1 3.4 fl oz (100 mL) carry-on liquids rule'
          : 'the 100 mL / 3.4 fl oz (TSA 3-1-1 / CATSA) carry-on liquids limit';
    return {
      isLiquid: true,
      status: 'NON_COMPLIANT',
      detectedKeyword: matchedKeyword,
      capacityOz,
      capacityMl,
      badgeLabel: isFr ? 'Dépasse 100 ml — bagages enregistrés seulement' : 'Exceeds 100 mL — checked bags only',
      alertMessage: isFr
        ? `${sizeStr} dépasse ${ruleName}. Conseil de préparation : déplacez en bagage enregistré, utilisez un contenant ≤ 100 ml ou déclarez s’il s’agit d’une exemption médicale/bébé.`
        : `${sizeStr} exceeds ${ruleName}. Planning guidance only — move to Checked Baggage, switch to ≤ 100 mL containers, or declare if medically/infant exempt.`
    };
  }

  if (hasExplicitNumericSize || isExplicitTravelSize) {
    const sizeStr = capacityMl && region === 'CA'
      ? `${capacityMl} mL`
      : capacityOz
        ? `${capacityOz} ${isFr ? 'oz' : 'oz'}`
        : capacityMl
          ? `${capacityMl} mL`
          : '≤100 mL';
    const passLabel = isFr
      ? region === 'CA'
        ? `Conforme ACSTA (${sizeStr})`
        : region === 'US'
          ? `Conforme TSA (${sizeStr})`
          : `Liquides conformes (${sizeStr})`
      : region === 'CA'
        ? `CATSA Pass (${sizeStr})`
        : region === 'US'
          ? `TSA Pass (${sizeStr})`
          : `Liquids Pass (${sizeStr})`;
    return {
      isLiquid: true,
      status: 'COMPLIANT',
      detectedKeyword: matchedKeyword,
      capacityOz,
      capacityMl,
      badgeLabel: passLabel,
      alertMessage: undefined
    };
  }

  const unspecifiedLabel = isFr
    ? region === 'CA'
      ? 'ACSTA : ≤100 mL / 100 g dans sac de 1 L'
      : region === 'US'
        ? 'TSA 3-1-1 (≤3,4 oz / 100 mL)'
        : 'Règle 3-1-1 TSA / ACSTA (≤100 mL)'
    : region === 'CA'
      ? 'CATSA: ≤100 mL / 100 g in 1 L bag'
      : region === 'US'
        ? 'TSA 3-1-1 (≤3.4 oz / 100 mL)'
        : 'TSA 3-1-1 / CATSA (≤100 mL / 3.4 oz)';

  return {
    isLiquid: true,
    status: 'LIQUID_UNSPECIFIED',
    detectedKeyword: matchedKeyword,
    badgeLabel: unspecifiedLabel,
    alertMessage: undefined
  };
}
