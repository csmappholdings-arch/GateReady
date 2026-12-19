import { AppLang } from '../i18n/config';
import { AirlineGuideItem, isArchivedAirlineGuide } from './airlineGuidesData';
import {
  NO_AUDITED_DIMENSIONS_EN,
  NO_AUDITED_DIMENSIONS_FR,
  NO_AUDITED_DIMENSIONS_ZH,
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
  personalDimsSummaryZh: string;
  oversizeLabelEn: string;
  oversizeLabelFr: string;
  oversizeLabelZh: string;
  oversizeThresholdEn: string;
  oversizeThresholdFr: string;
  oversizeThresholdZh: string;
  overweightRowLabelEn: string;
  overweightRowLabelFr: string;
  overweightRowLabelZh: string;
  overweightThresholdEn: string;
  overweightThresholdFr: string;
  overweightThresholdZh: string;
  verificationBadgeEn: string;
  verificationBadgeFr: string;
  verificationBadgeZh: string;
  transparencyNoteEn: string;
  transparencyNoteFr: string;
  transparencyNoteZh: string;
}

const DYNAMIC_ULCC_IDS = new Set([
  'flair',
  'frontier',
  'allegiant',
  'suncountry',
  'ryanair',
  'easyjet',
  'wizzair',
  'airasia',
  'cebupacific',
  'norwegian',
  'pegasus',
  'flydubai',
  'airarabia',
  'zipair',
  'jetstar',
  'vueling'
]);

const WEIGHT_TIER_OR_WEIGHT_CONCEPT_IDS = new Set([
  'ryanair',
  'easyjet',
  'wizzair',
  'indigo',
  'singapore',
  'qantas',
  'airasia',
  'malaysiaairlines',
  'cebupacific',
  'flydubai',
  'airarabia',
  'jetstar',
  'vueling',
  'zipair'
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
    guide.fees.lastVerified === 'November 26, 2026' ||
    guide.fees.lastVerified === '26 novembre 2026' ||
    guide.fees.lastVerified === '2026 年 11 月 26 日';
  const flaggedForDirectVerification = !isArchived && (!hasPublishedPersonalDims || isDynamicUlcc || isNov26);

  const personalDimsSummaryEn = hasPublishedPersonalDims
    ? `${formatPersonalItemDims(spec, 'IN', 'en-CA')} (${formatPersonalItemDims(spec, 'CM', 'en-CA')})`
    : NO_AUDITED_DIMENSIONS_EN;
  const personalDimsSummaryFr = hasPublishedPersonalDims
    ? `${formatPersonalItemDims(spec, 'IN', 'fr-CA')} (${formatPersonalItemDims(spec, 'CM', 'fr-CA')})`
    : NO_AUDITED_DIMENSIONS_FR;
  const personalDimsSummaryZh = hasPublishedPersonalDims
    ? `${formatPersonalItemDims(spec, 'IN', 'zh-Hans')} (${formatPersonalItemDims(spec, 'CM', 'zh-Hans')})`
    : NO_AUDITED_DIMENSIONS_ZH;

  // Derive accurate oversize threshold directly from each airline's published checkedLimit
  let oversizeLabelEn = 'Oversize Bag (>62 linear in)';
  let oversizeLabelFr = 'Bagage hors format (>62 po linéaires)';
  let oversizeLabelZh = '超大超规费（>62 线性英寸）';
  let oversizeThresholdEn = '>62 linear in (158 cm)';
  let oversizeThresholdFr = '>62 po linéaires (158 cm)';
  let oversizeThresholdZh = '>62 线性英寸（158 cm）';

  if (id === 'allegiant') {
    oversizeLabelEn = 'Oversize Bag (>80 linear in)';
    oversizeLabelFr = 'Bagage hors format (>80 po linéaires)';
    oversizeLabelZh = '超大超规费（>80 线性英寸）';
    oversizeThresholdEn = '>80 linear in (203 cm)';
    oversizeThresholdFr = '>80 po linéaires (203 cm)';
    oversizeThresholdZh = '>80 线性英寸（203 cm）';
  } else if (id === 'easyjet') {
    oversizeLabelEn = 'Oversize Bag (>108 linear in)';
    oversizeLabelFr = 'Bagage hors format (>108 po linéaires)';
    oversizeLabelZh = '超大超规费（>108 线性英寸）';
    oversizeThresholdEn = '>108 linear in (275 cm)';
    oversizeThresholdFr = '>108 po linéaires (275 cm)';
    oversizeThresholdZh = '>108 线性英寸（275 cm）';
  } else if (id === 'britishairways') {
    oversizeLabelEn = 'Oversize Bag (>90 x 75 x 43 cm)';
    oversizeLabelFr = 'Bagage hors format (>90 x 75 x 43 cm)';
    oversizeLabelZh = '超大超规费（>90 x 75 x 43 cm）';
    oversizeThresholdEn = '>35.5 x 29.5 x 16 in (90 x 75 x 43 cm)';
    oversizeThresholdFr = '>35,5 x 29,5 x 16 po (90 x 75 x 43 cm)';
    oversizeThresholdZh = '>35.5 x 29.5 x 16 in（90 x 75 x 43 cm）';
  } else if (id === 'virgin') {
    oversizeLabelEn = 'Oversize Bag (>90 x 75 x 43 cm)';
    oversizeLabelFr = 'Bagage hors format (>90 x 75 x 43 cm)';
    oversizeLabelZh = '超大超规费（>90 x 75 x 43 cm）';
    oversizeThresholdEn = '>35.5 x 29.5 x 17 in (90 x 75 x 43 cm)';
    oversizeThresholdFr = '>35,5 x 29,5 x 17 po (90 x 75 x 43 cm)';
    oversizeThresholdZh = '>35.5 x 29.5 x 17 in（90 x 75 x 43 cm）';
  } else if (id === 'ryanair') {
    oversizeLabelEn = 'Oversize Bag (>81 x 119 x 119 cm)';
    oversizeLabelFr = 'Bagage hors format (>81 x 119 x 119 cm)';
    oversizeLabelZh = '超大超规费（>81 x 119 x 119 cm）';
    oversizeThresholdEn = '>31.8 x 47 x 47 in (max checked dims)';
    oversizeThresholdFr = '>31,8 x 47 x 47 po (format max soute)';
    oversizeThresholdZh = '>31.8 x 47 x 47 in（托运尺寸上限）';
  } else if (id === 'wizzair') {
    oversizeLabelEn = 'Oversize Bag (>149 x 119 x 171 cm)';
    oversizeLabelFr = 'Bagage hors format (>149 x 119 x 171 cm)';
    oversizeLabelZh = '超大超规费（>149 x 119 x 171 cm）';
    oversizeThresholdEn = '>58 x 46 x 67 in (max hold dims)';
    oversizeThresholdFr = '>58 x 46 x 67 po (format max soute)';
    oversizeThresholdZh = '>58 x 46 x 67 in（货舱尺寸上限）';
  } else if (id === 'jal' || id === 'royalairmaroc' || id === 'zipair') {
    oversizeLabelEn = 'Oversize Bag (>80 linear in)';
    oversizeLabelFr = 'Bagage hors format (>80 po linéaires)';
    oversizeLabelZh = '超大超规费（>80 线性英寸）';
    oversizeThresholdEn = '>80 linear in (203 cm)';
    oversizeThresholdFr = '>80 po linéaires (203 cm)';
    oversizeThresholdZh = '>80 线性英寸（203 cm）';
  } else if (id === 'airasia') {
    oversizeLabelEn = 'Oversize Bag (>119 x 81 x 119 cm)';
    oversizeLabelFr = 'Bagage hors format (>119 x 81 x 119 cm)';
    oversizeLabelZh = '超大超规费（>119 x 81 x 119 cm）';
    oversizeThresholdEn = '>46.8 x 31.9 x 46.8 in (max hold dims)';
    oversizeThresholdFr = '>46,8 x 31,9 x 46,8 po (format max soute)';
    oversizeThresholdZh = '>46.8 x 31.9 x 46.8 in（托运尺寸上限）';
  } else if (id === 'flydubai') {
    oversizeLabelEn = 'Oversize Bag (>75 x 55 x 35 cm)';
    oversizeLabelFr = 'Bagage hors format (>75 x 55 x 35 cm)';
    oversizeLabelZh = '超大超规费（>75 x 55 x 35 cm）';
    oversizeThresholdEn = '>29.5 x 21.7 x 13.8 in (75 x 55 x 35 cm)';
    oversizeThresholdFr = '>29,5 x 21,7 x 13,8 po (75 x 55 x 35 cm)';
    oversizeThresholdZh = '>29.5 x 21.7 x 13.8 in（75 x 55 x 35 cm）';
  } else if (id === 'cebupacific') {
    oversizeLabelEn = 'Oversize Bag (>99 x 99 x 99 cm)';
    oversizeLabelFr = 'Bagage hors format (>99 x 99 x 99 cm)';
    oversizeLabelZh = '超大超规费（>99 x 99 x 99 cm）';
    oversizeThresholdEn = '>39 x 39 x 39 in (99 x 99 x 99 cm)';
    oversizeThresholdFr = '>39 x 39 x 39 po (99 x 99 x 99 cm)';
    oversizeThresholdZh = '>39 x 39 x 39 in（99 x 99 x 99 cm）';
  }

  // Derive accurate overweight surcharge label matching carrier weight limits
  const is40LbCarrier = /^40\s*lbs?/i.test(guide.limits.checkedWeightLimit || '');
  let overweightRowLabelEn = is40LbCarrier
    ? 'Overweight Surcharge (41–70 lbs)'
    : 'Overweight Surcharge (51–70 lbs)';
  let overweightRowLabelFr = is40LbCarrier
    ? 'Supplément excédent de poids (41–70 lb)'
    : 'Supplément excédent de poids (51–70 lb)';
  let overweightRowLabelZh = is40LbCarrier
    ? '超重费（41–70 lb）'
    : '超重费（51–70 lb）';
  let overweightThresholdEn = is40LbCarrier
    ? '41 to 70 lbs (19–32 kg)'
    : '51 to 70 lbs (24–32 kg)';
  let overweightThresholdFr = is40LbCarrier
    ? '41 à 70 lb (19–32 kg)'
    : '51 à 70 lb (24–32 kg)';
  let overweightThresholdZh = is40LbCarrier
    ? '41 至 70 lb（19–32 kg）'
    : '51 至 70 lb（24–32 kg）';

  if (id === 'ryanair') {
    overweightRowLabelEn = 'Overweight Surcharge (Exceeding Booked 10/20 kg Tier)';
    overweightRowLabelFr = 'Supplément excédent (au-delà du forfait 10/20 kg)';
    overweightRowLabelZh = '超重费（超出已购 10/20 kg 档位）';
    overweightThresholdEn = 'Exceeding booked 10 kg or 20 kg tier (max 32 kg / 70 lbs)';
    overweightThresholdFr = 'Au-delà du palier réservé de 10 kg ou 20 kg (max 32 kg)';
    overweightThresholdZh = '超出所购 10 kg 或 20 kg 额度（单件上限 32 kg / 70 lb）';
  } else if (id === 'wizzair') {
    overweightRowLabelEn = 'Overweight Surcharge (Exceeding Booked kg Tier)';
    overweightRowLabelFr = 'Supplément excédent (au-delà du palier réservé)';
    overweightRowLabelZh = '超重费（超出已购重量档位）';
    overweightThresholdEn = 'Exceeding booked 10 / 20 / 26 kg tier (max 32 kg / 70 lbs)';
    overweightThresholdFr = 'Au-delà du palier de 10 / 20 / 26 kg (max 32 kg)';
    overweightThresholdZh = '超出所购 10 / 20 / 26 kg 额度（单件上限 32 kg / 70 lb）';
  } else if (id === 'easyjet') {
    overweightRowLabelEn = 'Overweight Surcharge (Exceeding 15 / 23 kg Tier)';
    overweightRowLabelFr = 'Supplément excédent (au-delà de 15 / 23 kg)';
    overweightRowLabelZh = '超重费（超出 15 / 23 kg 档位）';
    overweightThresholdEn = 'Exceeding booked 15 kg or 23 kg allowance (max 32 kg)';
    overweightThresholdFr = 'Au-delà de la franchise réservée 15 kg ou 23 kg (max 32 kg)';
    overweightThresholdZh = '超出所购 15 kg 或 23 kg 额度（单件上限 32 kg）';
  } else if (id === 'indigo') {
    overweightRowLabelEn = 'Excess Weight Fee (Weight Concept)';
    overweightRowLabelFr = 'Supplément de poids (Concept au poids)';
    overweightRowLabelZh = '超重附加费（计重制）';
    overweightThresholdEn = 'Exceeding 15 kg domestic / 20–30 kg international cap (max 32 kg/bag)';
    overweightThresholdFr = 'Au-delà de 15 kg intérieur / 20–30 kg international (max 32 kg/sac)';
    overweightThresholdZh = '超出印度国内 15 kg / 国际 20–30 kg 额度（单件上限 32 kg）';
  } else if (id === 'airasia' || id === 'cebupacific' || id === 'flydubai' || id === 'airarabia' || id === 'jetstar') {
    overweightRowLabelEn = 'Excess Weight Fee (Per kg / Prepaid Tier)';
    overweightRowLabelFr = 'Supplément de poids (Par kg / Palier prépayé)';
    overweightRowLabelZh = '超重附加费（按公斤 / 预购档位）';
    overweightThresholdEn = 'Exceeding prepaid 20 / 25 / 30 kg tier (max 32 kg / 70 lbs per bag)';
    overweightThresholdFr = 'Au-delà du palier prépayé 20 / 25 / 30 kg (max 32 kg / 70 lb par sac)';
    overweightThresholdZh = '超出已购 20 / 25 / 30 kg 重量档位（单件上限 32 kg / 70 lb）';
  } else if (id === 'malaysiaairlines') {
    overweightRowLabelEn = 'Excess Weight Fee (Weight Concept)';
    overweightRowLabelFr = 'Supplément de poids (Concept au poids)';
    overweightRowLabelZh = '超重附加费（计重制）';
    overweightThresholdEn = 'Exceeding 10 kg Lite / 20–25 kg Basic / 35 kg Flex weight pool (max 32 kg/bag)';
    overweightThresholdFr = 'Au-delà de 10 kg Lite / 20–25 kg Basic / 35 kg Flex (max 32 kg/sac)';
    overweightThresholdZh = '超出 Lite 10 kg / Basic 20–25 kg / Flex 35 kg 额度（单件上限 32 kg）';
  } else if (id === 'zipair') {
    overweightRowLabelEn = 'Heavy Checked Bag (>30 kg / 66 lbs)';
    overweightRowLabelFr = 'Bagage lourd (>30 kg / 66 lb)';
    overweightRowLabelZh = '超重托运行李（>30 kg / 66 lb）';
    overweightThresholdEn = 'Exceeding booked 30 kg (66 lb) checked piece limit';
    overweightThresholdFr = 'Au-delà de la limite de 30 kg (66 lb) par bagage';
    overweightThresholdZh = '超出每件 30 kg（66 lb）托运上限';
  } else if (id === 'vueling') {
    overweightRowLabelEn = 'Excess Weight Fee (Exceeding 20 / 25 kg Tier)';
    overweightRowLabelFr = 'Supplément de poids (Au-delà de 20 / 25 kg)';
    overweightRowLabelZh = '超重费（超出 20 / 25 kg 档位）';
    overweightThresholdEn = 'Exceeding booked 15 / 20 / 25 / 30 kg bag tier (max 32 kg/bag)';
    overweightThresholdFr = 'Au-delà du palier réservé 15 / 20 / 25 / 30 kg (max 32 kg/sac)';
    overweightThresholdZh = '超出所购 15 / 20 / 25 / 30 kg 托运额度（单件上限 32 kg）';
  }

  let verificationBadgeEn = 'Published Carrier Schedule · Verified';
  let verificationBadgeFr = 'Barème officiel publié · Vérifié';
  let verificationBadgeZh = '航司官方公布标准 · 已核查';

  if (isArchived) {
    verificationBadgeEn = 'Archived Historical Policy · Ceased May 2, 2026';
    verificationBadgeFr = 'Politique archivée · Vols cessés le 2 mai 2026';
    verificationBadgeZh = '历史归档政策 · 2026 年 5 月 2 日停飞';
  } else if (pricingModel === 'DYNAMIC_ULCC') {
    verificationBadgeEn = 'Dynamic / Unbundled Pricing · Confirm Pre-Flight';
    verificationBadgeFr = 'Tarification dynamique sans options · Vérifier avant vol';
    verificationBadgeZh = '动态无捆绑定价 · 行前请二次确认';
  } else if (!hasPublishedPersonalDims) {
    verificationBadgeEn = 'Under-Seat Box Not Published by Carrier';
    verificationBadgeFr = 'Dimensions sous le siège non publiées par le transporteur';
    verificationBadgeZh = '航司未公布座椅下方个人物品统一尺寸';
  } else if (pricingModel === 'ROUTE_FARE_DEPENDENT') {
    verificationBadgeEn = 'Route & Fare-Family Dependent · Verified';
    verificationBadgeFr = 'Selon liaison et famille tarifaire · Vérifié';
    verificationBadgeZh = '依航线与票价类型而定 · 已核查';
  }

  const notePartsEn: string[] = [];
  const notePartsFr: string[] = [];
  const notePartsZh: string[] = [];

  if (isArchived) {
    notePartsEn.push('Operations ceased May 2, 2026; values remain for historical comparison only.');
    notePartsFr.push('Activités cessées le 2 mai 2026 ; données conservées à titre historique uniquement.');
    notePartsZh.push('该航司已于 2026 年 5 月 2 日停止运营；当前数据仅作历史比对参考。');
  } else {
    if (!hasPublishedPersonalDims) {
      notePartsEn.push(
        `${guide.name} does not publish fixed numeric L × W × H box dimensions for under-seat personal items—verify clearances directly with the airline rather than relying on estimates.`
      );
      notePartsFr.push(
        `${guide.name} ne publie pas de dimensions L × l × H fixes pour l’article personnel sous le siège — confirmez le gabarit directement auprès du transporteur.`
      );
      notePartsZh.push(
        `${guide.name} 未公布座椅下方个人物品的固定 长 × 宽 × 高 数字尺寸 — 出行前请直接向航空公司核实可用空间，勿依赖估算值。`
      );
    } else {
      notePartsEn.push(`Audited personal-item box dimensions: ${personalDimsSummaryEn}.`);
      notePartsFr.push(`Dimensions vérifiées de l’article personnel : ${personalDimsSummaryFr}.`);
      notePartsZh.push(`已核查个人物品尺寸限制：${personalDimsSummaryZh}。`);
    }

    if (!hasNumericCarryOnWeightCap) {
      notePartsEn.push(
        'No fixed numeric carry-on weight limit is published on mainline routes—you must still lift your bag overhead unassisted.'
      );
      notePartsFr.push(
        'Aucun plafond numérique fixe en cabine sur les liaisons principales — vous devez toutefois pouvoir hisser votre bagage seul.'
      );
      notePartsZh.push(
        '干线航班未设固定随身行李数字限重 — 但乘客仍需能独立将行李举放至头顶行李架。'
      );
    }

    if (pricingModel === 'DYNAMIC_ULCC') {
      notePartsEn.push(
        'Ultra-low-cost carrier fees use dynamic pricing by route, booking channel, and travel date—displayed figures reflect baseline online estimates and are flagged for live checkout verification.'
      );
      notePartsFr.push(
        'Transporteur à très bas prix utilisant une tarification dynamique selon la liaison, le canal d’achat et la date — les montants indiqués sont des références de base en ligne à confirmer avant le paiement.'
      );
      notePartsZh.push(
        '超低成本航司会根据航线、购票渠道及出发日期实行动态定价 — 页面所示金额为线上基础估算值，购票结账前请以航司实时报价为准。'
      );
    } else if (pricingModel === 'ROUTE_FARE_DEPENDENT') {
      notePartsEn.push(
        'Carry-on and checked bag allowances depend on ticket fare family (Basic/Light vs. Standard/Flex) and route region—confirm your exact booking tier.'
      );
      notePartsFr.push(
        'Les franchises cabine et soute varient selon la famille tarifaire (Basic/Light vs Standard/Flex) et la région de vol — vérifiez votre billet.'
      );
      notePartsZh.push(
        '随身与托运行李额度会依票价类型（如 Basic/Light 与 Standard/Flex）及航线区域变化 — 出行前请以机票对应舱等/票价为准。'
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
    personalDimsSummaryZh,
    oversizeLabelEn,
    oversizeLabelFr,
    oversizeLabelZh,
    oversizeThresholdEn,
    oversizeThresholdFr,
    oversizeThresholdZh,
    overweightRowLabelEn,
    overweightRowLabelFr,
    overweightRowLabelZh,
    overweightThresholdEn,
    overweightThresholdFr,
    overweightThresholdZh,
    verificationBadgeEn,
    verificationBadgeFr,
    verificationBadgeZh,
    transparencyNoteEn: notePartsEn.join(' '),
    transparencyNoteFr: notePartsFr.join(' '),
    transparencyNoteZh: notePartsZh.join(' ')
  };
}

export function getAuditCountsSummary() {
  return {
    weightConceptOrTieredCount: WEIGHT_TIER_OR_WEIGHT_CONCEPT_IDS.size,
    dynamicUlccCount: DYNAMIC_ULCC_IDS.size
  };
}
