import { AppLang } from '../i18n/config';
import { AirlineGuideItem, isArchivedAirlineGuide } from './airlineGuidesData';
import {
  NO_AUDITED_DIMENSIONS_EN,
  NO_AUDITED_DIMENSIONS_FR,
  PERSONAL_ITEM_SPEC_BY_ID,
  formatPersonalItemDims
} from '../utils/personalItemChecker';

export type AirlinePricingModel =
  | 'ARCHIVED'
  | 'DYNAMIC_ULCC'
  | 'ROUTE_FARE_DEPENDENT'
  | 'STANDARD_SCHEDULE';

export interface AirlineAuditProfile {
  airlineId: string;
  isArchived: boolean;
  pricingModel: AirlinePricingModel;
  hasPublishedPersonalDims: boolean;
  hasNumericCarryOnWeightCap: boolean;
  isWeightConceptOrTieredChecked: boolean;
  flaggedForDirectVerification: boolean;
  personalDimsSummaryEn: string;
  personalDimsSummaryFr: string;
  oversizeLabelEn: string;
  oversizeLabelFr: string;
  oversizeThresholdEn: string;
  oversizeThresholdFr: string;
  overweightRowLabelEn: string;
  overweightRowLabelFr: string;
  overweightThresholdEn: string;
  overweightThresholdFr: string;
  verificationBadgeEn: string;
  verificationBadgeFr: string;
  transparencyNoteEn: string;
  transparencyNoteFr: string;
}

const DYNAMIC_ULCC_IDS = new Set([
  'flair',
  'frontier',
  'allegiant',
  'suncountry',
  'ryanair',
  'easyjet',
  'wizzair'
]);

const WEIGHT_TIER_OR_WEIGHT_CONCEPT_IDS = new Set([
  'ryanair',
  'easyjet',
  'wizzair',
  'indigo',
  'singapore',
  'qantas'
]);

export function getAirlineAuditProfile(guide: AirlineGuideItem): AirlineAuditProfile {
  const id = guide.id;
  const isArchived = isArchivedAirlineGuide(guide);
  const spec = PERSONAL_ITEM_SPEC_BY_ID[id];
  const hasPublishedPersonalDims = Boolean(spec?.hasDimensions);
  const hasNumericCarryOnWeightCap = !/no\s+(?:strict\s+|official\s+|maximum\s+|numeric\s+)?(?:weight\s+limit|numeric)/i.test(
    guide.limits.carryOnWeightLimit || ''
  );
  const isDynamicUlcc = DYNAMIC_ULCC_IDS.has(id);
  const isRouteDependent =
    !isArchived &&
    !isDynamicUlcc &&
    (/varies|depending|concept|light|basic|ultrabasic|saver|tier/i.test(guide.fees.feeNotes || '') ||
      Boolean(guide.fees.firstCheckedUsdNote));

  const pricingModel: AirlinePricingModel = isArchived
    ? 'ARCHIVED'
    : isDynamicUlcc
      ? 'DYNAMIC_ULCC'
      : isRouteDependent
        ? 'ROUTE_FARE_DEPENDENT'
        : 'STANDARD_SCHEDULE';

  const isWeightConceptOrTieredChecked = WEIGHT_TIER_OR_WEIGHT_CONCEPT_IDS.has(id);
  const isNov26 =
    guide.fees.lastVerified === 'November 26, 2026' || guide.fees.lastVerified === '26 novembre 2026';
  const flaggedForDirectVerification = !isArchived && (!hasPublishedPersonalDims || isDynamicUlcc || isNov26);

  const personalDimsSummaryEn = hasPublishedPersonalDims
    ? `${formatPersonalItemDims(spec, 'IN', 'en-CA')} (${formatPersonalItemDims(spec, 'CM', 'en-CA')})`
    : NO_AUDITED_DIMENSIONS_EN;
  const personalDimsSummaryFr = hasPublishedPersonalDims
    ? `${formatPersonalItemDims(spec, 'IN', 'fr-CA')} (${formatPersonalItemDims(spec, 'CM', 'fr-CA')})`
    : NO_AUDITED_DIMENSIONS_FR;

  // Derive accurate oversize threshold directly from each airline's published checkedLimit
  let oversizeLabelEn = 'Oversize Bag (>62 linear in)';
  let oversizeLabelFr = 'Bagage hors format (>62 po linéaires)';
  let oversizeThresholdEn = '>62 linear in (158 cm)';
  let oversizeThresholdFr = '>62 po linéaires (158 cm)';

  if (id === 'allegiant') {
    oversizeLabelEn = 'Oversize Bag (>80 linear in)';
    oversizeLabelFr = 'Bagage hors format (>80 po linéaires)';
    oversizeThresholdEn = '>80 linear in (203 cm)';
    oversizeThresholdFr = '>80 po linéaires (203 cm)';
  } else if (id === 'easyjet') {
    oversizeLabelEn = 'Oversize Bag (>108 linear in)';
    oversizeLabelFr = 'Bagage hors format (>108 po linéaires)';
    oversizeThresholdEn = '>108 linear in (275 cm)';
    oversizeThresholdFr = '>108 po linéaires (275 cm)';
  } else if (id === 'britishairways') {
    oversizeLabelEn = 'Oversize Bag (>90 x 75 x 43 cm)';
    oversizeLabelFr = 'Bagage hors format (>90 x 75 x 43 cm)';
    oversizeThresholdEn = '>35.5 x 29.5 x 16 in (90 x 75 x 43 cm)';
    oversizeThresholdFr = '>35,5 x 29,5 x 16 po (90 x 75 x 43 cm)';
  } else if (id === 'virgin') {
    oversizeLabelEn = 'Oversize Bag (>90 x 75 x 43 cm)';
    oversizeLabelFr = 'Bagage hors format (>90 x 75 x 43 cm)';
    oversizeThresholdEn = '>35.5 x 29.5 x 17 in (90 x 75 x 43 cm)';
    oversizeThresholdFr = '>35,5 x 29,5 x 17 po (90 x 75 x 43 cm)';
  } else if (id === 'ryanair') {
    oversizeLabelEn = 'Oversize Bag (>81 x 119 x 119 cm)';
    oversizeLabelFr = 'Bagage hors format (>81 x 119 x 119 cm)';
    oversizeThresholdEn = '>31.8 x 47 x 47 in (max checked dims)';
    oversizeThresholdFr = '>31,8 x 47 x 47 po (format max soute)';
  } else if (id === 'wizzair') {
    oversizeLabelEn = 'Oversize Bag (>149 x 119 x 171 cm)';
    oversizeLabelFr = 'Bagage hors format (>149 x 119 x 171 cm)';
    oversizeThresholdEn = '>58 x 46 x 67 in (max hold dims)';
    oversizeThresholdFr = '>58 x 46 x 67 po (format max soute)';
  } else if (id === 'jal') {
    oversizeLabelEn = 'Oversize Bag (>80 linear in)';
    oversizeLabelFr = 'Bagage hors format (>80 po linéaires)';
    oversizeThresholdEn = '>80 linear in (203 cm)';
    oversizeThresholdFr = '>80 po linéaires (203 cm)';
  }

  // Derive accurate overweight surcharge label matching carrier weight limits
  const is40LbCarrier = /^40\s*lbs?/i.test(guide.limits.checkedWeightLimit || '');
  let overweightRowLabelEn = is40LbCarrier
    ? 'Overweight Surcharge (41–70 lbs)'
    : 'Overweight Surcharge (51–70 lbs)';
  let overweightRowLabelFr = is40LbCarrier
    ? 'Supplément excédent de poids (41–70 lb)'
    : 'Supplément excédent de poids (51–70 lb)';
  let overweightThresholdEn = is40LbCarrier
    ? '41 to 70 lbs (19–32 kg)'
    : '51 to 70 lbs (24–32 kg)';
  let overweightThresholdFr = is40LbCarrier
    ? '41 à 70 lb (19–32 kg)'
    : '51 à 70 lb (24–32 kg)';

  if (id === 'ryanair') {
    overweightRowLabelEn = 'Overweight Surcharge (Exceeding Booked 10/20 kg Tier)';
    overweightRowLabelFr = 'Supplément excédent (au-delà du forfait 10/20 kg)';
    overweightThresholdEn = 'Exceeding booked 10 kg or 20 kg tier (max 32 kg / 70 lbs)';
    overweightThresholdFr = 'Au-delà du palier réservé de 10 kg ou 20 kg (max 32 kg)';
  } else if (id === 'wizzair') {
    overweightRowLabelEn = 'Overweight Surcharge (Exceeding Booked kg Tier)';
    overweightRowLabelFr = 'Supplément excédent (au-delà du palier réservé)';
    overweightThresholdEn = 'Exceeding booked 10 / 20 / 26 kg tier (max 32 kg / 70 lbs)';
    overweightThresholdFr = 'Au-delà du palier de 10 / 20 / 26 kg (max 32 kg)';
  } else if (id === 'easyjet') {
    overweightRowLabelEn = 'Overweight Surcharge (Exceeding 15 / 23 kg Tier)';
    overweightRowLabelFr = 'Supplément excédent (au-delà de 15 / 23 kg)';
    overweightThresholdEn = 'Exceeding booked 15 kg or 23 kg allowance (max 32 kg)';
    overweightThresholdFr = 'Au-delà de la franchise réservée 15 kg ou 23 kg (max 32 kg)';
  } else if (id === 'indigo') {
    overweightRowLabelEn = 'Excess Weight Fee (Weight Concept)';
    overweightRowLabelFr = 'Supplément de poids (Concept au poids)';
    overweightThresholdEn = 'Exceeding 15 kg domestic / 20–30 kg international cap (max 32 kg/bag)';
    overweightThresholdFr = 'Au-delà de 15 kg intérieur / 20–30 kg international (max 32 kg/sac)';
  }

  let verificationBadgeEn = 'Published Carrier Schedule · Verified';
  let verificationBadgeFr = 'Barème officiel publié · Vérifié';

  if (isArchived) {
    verificationBadgeEn = 'Archived Historical Policy · Ceased May 2, 2026';
    verificationBadgeFr = 'Politique archivée · Vols cessés le 2 mai 2026';
  } else if (pricingModel === 'DYNAMIC_ULCC') {
    verificationBadgeEn = 'Dynamic / Unbundled Pricing · Confirm Pre-Flight';
    verificationBadgeFr = 'Tarification dynamique sans options · Vérifier avant vol';
  } else if (!hasPublishedPersonalDims) {
    verificationBadgeEn = 'Under-Seat Box Not Published by Carrier';
    verificationBadgeFr = 'Dimensions sous le siège non publiées par le transporteur';
  } else if (pricingModel === 'ROUTE_FARE_DEPENDENT') {
    verificationBadgeEn = 'Route & Fare-Family Dependent · Verified';
    verificationBadgeFr = 'Selon liaison et famille tarifaire · Vérifié';
  }

  const notePartsEn: string[] = [];
  const notePartsFr: string[] = [];

  if (isArchived) {
    notePartsEn.push('Operations ceased May 2, 2026; values remain for historical comparison only.');
    notePartsFr.push('Activités cessées le 2 mai 2026 ; données conservées à titre historique uniquement.');
  } else {
    if (!hasPublishedPersonalDims) {
      notePartsEn.push(
        `${guide.name} does not publish fixed numeric L × W × H box dimensions for under-seat personal items—verify clearances directly with the airline rather than relying on estimates.`
      );
      notePartsFr.push(
        `${guide.name} ne publie pas de dimensions L × l × H fixes pour l’article personnel sous le siège — confirmez le gabarit directement auprès du transporteur.`
      );
    } else {
      notePartsEn.push(`Audited personal-item box dimensions: ${personalDimsSummaryEn}.`);
      notePartsFr.push(`Dimensions vérifiées de l’article personnel : ${personalDimsSummaryFr}.`);
    }

    if (!hasNumericCarryOnWeightCap) {
      notePartsEn.push(
        'No fixed numeric carry-on weight limit is published on mainline routes—you must still lift your bag overhead unassisted.'
      );
      notePartsFr.push(
        'Aucun plafond numérique fixe en cabine sur les liaisons principales — vous devez toutefois pouvoir hisser votre bagage seul.'
      );
    }

    if (pricingModel === 'DYNAMIC_ULCC') {
      notePartsEn.push(
        'Ultra-low-cost carrier fees use dynamic pricing by route, booking channel, and travel date—displayed figures reflect baseline online estimates and are flagged for live checkout verification.'
      );
      notePartsFr.push(
        'Transporteur à très bas prix utilisant une tarification dynamique selon la liaison, le canal d’achat et la date — les montants indiqués sont des références de base en ligne à confirmer avant le paiement.'
      );
    } else if (pricingModel === 'ROUTE_FARE_DEPENDENT') {
      notePartsEn.push(
        'Carry-on and checked bag allowances depend on ticket fare family (Basic/Light vs. Standard/Flex) and route region—confirm your exact booking tier.'
      );
      notePartsFr.push(
        'Les franchises cabine et soute varient selon la famille tarifaire (Basic/Light vs Standard/Flex) et la région de vol — vérifiez votre billet.'
      );
    }
  }

  return {
    airlineId: id,
    isArchived,
    pricingModel,
    hasPublishedPersonalDims,
    hasNumericCarryOnWeightCap,
    isWeightConceptOrTieredChecked,
    flaggedForDirectVerification,
    personalDimsSummaryEn,
    personalDimsSummaryFr,
    oversizeLabelEn,
    oversizeLabelFr,
    oversizeThresholdEn,
    oversizeThresholdFr,
    overweightRowLabelEn,
    overweightRowLabelFr,
    overweightThresholdEn,
    overweightThresholdFr,
    verificationBadgeEn,
    verificationBadgeFr,
    transparencyNoteEn: notePartsEn.join(' '),
    transparencyNoteFr: notePartsFr.join(' ')
  };
}

export function getAuditCountsSummary() {
  return {
    weightConceptOrTieredCount: WEIGHT_TIER_OR_WEIGHT_CONCEPT_IDS.size,
    dynamicUlccCount: DYNAMIC_ULCC_IDS.size
  };
}
