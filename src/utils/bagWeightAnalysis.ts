import { Bag, PackingItem, Trip, getBagEmptyWeightLbs, getBagVolumeCapacityLiters } from '../types/travel';
import { DefaultSuggestions } from '../data/suggestions';
import { airlineLimits } from '../data/allowances';
import { AppLang, detectLangFromPath } from '../i18n/config';
import { localizeAllowanceLimit } from '../i18n/appFr';

export const LBS_TO_KG = 0.45359237;

export function round1(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const rounded = Math.round((value + (value >= 0 ? 1e-9 : -1e-9)) * 10) / 10;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function resolveLang(lang?: AppLang): AppLang {
  if (lang) return lang;
  if (typeof window !== 'undefined') return detectLangFromPath(window.location.pathname);
  return 'en-CA';
}

export function getItemLineWeightLbs(item: PackingItem): number {
  const unitLbs =
    typeof item.customWeightLbs === 'number' && Number.isFinite(item.customWeightLbs)
      ? item.customWeightLbs
      : DefaultSuggestions.getEstimatedWeightLbs(item.name);
  const qty = typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1;
  return unitLbs * qty;
}

export function getItemDisplayedWeight(
  item: PackingItem,
  weightUnit: 'LBS' | 'KG' = 'LBS'
): number {
  const lineLbs = getItemLineWeightLbs(item);
  return round1(weightUnit === 'KG' ? lineLbs * LBS_TO_KG : lineLbs);
}

export interface BagWeightBreakdown {
  tare: number;
  contents: number;
  total: number;
  unitLabel: string;
}

export function getBagWeightBreakdown(
  bag: Bag,
  weightUnit: 'LBS' | 'KG' = 'LBS',
  lang?: AppLang
): BagWeightBreakdown {
  const activeLang = resolveLang(lang);
  const isFr = activeLang === 'fr-CA';
  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : 'lbs';

  const rawTareLbs = getBagEmptyWeightLbs(bag);
  const tare = round1(weightUnit === 'KG' ? rawTareLbs * LBS_TO_KG : rawTareLbs);

  const contents = round1(
    (bag.items || []).reduce((sum, item) => sum + getItemDisplayedWeight(item, weightUnit), 0)
  );

  const total = round1(tare + contents);

  return { tare, contents, total, unitLabel };
}

export function getItemLineVolumeLiters(item: PackingItem): number {
  const unitLiters =
    typeof item.customVolumeLiters === 'number' && Number.isFinite(item.customVolumeLiters) && item.customVolumeLiters >= 0
      ? item.customVolumeLiters
      : DefaultSuggestions.getEstimatedVolumeLiters(item.name);
  const qty = typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1;
  return unitLiters * qty;
}

export function getItemDisplayedVolumeLiters(item: PackingItem): number {
  return round1(getItemLineVolumeLiters(item));
}

export interface BagVolumeStatus {
  bag: Bag;
  packedLiters: number;
  capacityLiters: number;
  headroomLiters: number;
  overCapacityLiters: number;
  pct: number;
  formattedPct: string;
  isOverCapacity: boolean;
  isNearCapacity: boolean;
  displayPackedVolume: string;
  displayCapacityVolume: string;
  statusWarning: string | null;
}

export function getBagVolumeBreakdown(bag: Bag): {
  packedLiters: number;
  capacityLiters: number;
} {
  const packedLiters = round1(
    (bag.items || []).reduce((sum, item) => sum + getItemDisplayedVolumeLiters(item), 0)
  );
  const capacityLiters = round1(getBagVolumeCapacityLiters(bag));
  return { packedLiters, capacityLiters };
}

export function computeBagVolumeStatus(bag: Bag, lang?: AppLang): BagVolumeStatus {
  const activeLang = resolveLang(lang);
  const isFr = activeLang === 'fr-CA';
  const isZh = activeLang === 'zh-Hans';
  const { packedLiters, capacityLiters } = getBagVolumeBreakdown(bag);
  const pct = capacityLiters > 0 ? round1((packedLiters / capacityLiters) * 100) : 0;
  const isOverCapacity = packedLiters > capacityLiters;
  const isNearCapacity = !isOverCapacity && packedLiters >= round1(capacityLiters * 0.85);
  const headroomLiters = isOverCapacity ? 0 : round1(Math.max(0, capacityLiters - packedLiters));
  const overCapacityLiters = isOverCapacity ? round1(Math.max(0, packedLiters - capacityLiters)) : 0;
  const statusWarning = isOverCapacity
    ? (isZh ? '超出容积上限 — 可能无法拉上拉链合箱' : isFr ? 'Capacité dépassée — risque de ne pas fermer' : "Over capacity — likely won't close")
    : isNearCapacity
      ? (isZh ? '已装满 85%+ — 空间较紧张' : isFr ? 'Rempli à 85 %+ — marge étroite' : 'Tight fit (85%+ capacity)')
      : null;

  return {
    bag,
    packedLiters,
    capacityLiters,
    headroomLiters,
    overCapacityLiters,
    pct,
    formattedPct: `${pct.toFixed(0)}%`,
    isOverCapacity,
    isNearCapacity,
    displayPackedVolume: `${packedLiters.toFixed(1)} L`,
    displayCapacityVolume: `${capacityLiters.toFixed(0)} L`,
    statusWarning
  };
}

export interface TripVolumeSummary {
  bagVolumes: BagVolumeStatus[];
  hasOverCapacityBag: boolean;
  hasNearCapacityBag: boolean;
  totalPackedLiters: number;
  totalCapacityLiters: number;
  displayTotalPackedVolume: string;
}

export function computeTripVolumeStatus(trip: Trip, lang?: AppLang): TripVolumeSummary {
  const activeLang = resolveLang(lang);
  const bagVolumes = (trip.bags || []).map((b) => computeBagVolumeStatus(b, activeLang));
  const totalPackedLiters = round1(bagVolumes.reduce((acc, v) => acc + v.packedLiters, 0));
  const totalCapacityLiters = round1(bagVolumes.reduce((acc, v) => acc + v.capacityLiters, 0));
  return {
    bagVolumes,
    hasOverCapacityBag: bagVolumes.some((v) => v.isOverCapacity),
    hasNearCapacityBag: bagVolumes.some((v) => v.isNearCapacity),
    totalPackedLiters,
    totalCapacityLiters,
    displayTotalPackedVolume: `${totalPackedLiters.toFixed(1)} L`
  };
}

export function getDisplayLimitNumber(
  limitLbs: number | null,
  weightUnit: 'LBS' | 'KG' = 'LBS'
): number | null {
  if (limitLbs === null) return null;
  return weightUnit === 'KG' ? Math.round(limitLbs * LBS_TO_KG) : round1(limitLbs);
}

export interface BagWeightStatus {
  bag: Bag;
  weightUnit: 'LBS' | 'KG';
  unitLabel: string;
  emptyLbs: number;
  itemsLbs: number;
  totalWeightLbs: number;
  displayedWeightLbs: number;
  limitLbs: number | null;
  isCombinedCabinCap?: boolean;
  displayTareNumber: number;
  displayItemsNumber: number;
  displayWeightNumber: number;
  displayLimitNumber: number | null;
  hasNoWeightLimit: boolean;
  pct: number;
  isOverweight: boolean;
  isNearLimit: boolean;
  overweightAmountLbs: number;
  overweightAmountDisplay: number;
  displayTotalWeight: string;
  displayLimit: string;
  formattedPct: string;
}

export interface CombinedCabinWeightPolicy {
  isCombined: boolean;
  limitLbs: number;
  limitKg: number;
  airlineLabel: string;
  note: string;
}

export interface CombinedCabinWeightStatus {
  policy: CombinedCabinWeightPolicy;
  weightUnit: 'LBS' | 'KG';
  unitLabel: string;
  cabinBags: Bag[];
  combinedWeightLbs: number;
  combinedDisplayWeight: number;
  limitLbs: number;
  displayLimitNumber: number;
  pct: number;
  formattedPct: string;
  isOverweight: boolean;
  isNearLimit: boolean;
  overweightAmountLbs: number;
  overweightAmountDisplay: number;
  displayTotalWeight: string;
  displayLimit: string;
}

export interface TripWeightSummary {
  bagStatuses: BagWeightStatus[];
  combinedCabinStatus: CombinedCabinWeightStatus | null;
  weightUnit: 'LBS' | 'KG';
  hasOverweightBag: boolean;
  hasNearLimitBag: boolean;
  overweightBags: BagWeightStatus[];
  nearLimitBags: BagWeightStatus[];
  totalTripWeightLbs: number;
  totalTripWeightDisplay: number;
  displayTotalTripWeight: string;
}

/**
 * Detects carriers whose cabin baggage limit is a SINGLE combined ceiling across Carry-On + Personal Item
 * (specifically All Nippon Airways (ANA) and Japan Airlines (JAL): 22 lbs / 10 kg combined).
 */
export function getCombinedCabinWeightPolicy(
  companyName?: string,
  travelType?: string,
  lang?: AppLang
): CombinedCabinWeightPolicy | null {
  const activeLang = resolveLang(lang);
  const isFr = activeLang === 'fr-CA';
  const isZh = activeLang === 'zh-Hans';

  if (travelType && travelType !== 'PLANE') {
    return null;
  }

  const raw = (companyName || '').trim();
  if (!raw) return null;
  const lower = raw.toLowerCase();

  const isAna = lower.includes('all nippon') || /\bana\b/i.test(lower);
  const isJal = lower.includes('japan airlines') || /\bjal\b/i.test(lower);

  if (!isAna && !isJal) {
    return null;
  }

  const airlineLabel = isAna ? 'All Nippon Airways (ANA)' : 'Japan Airlines (JAL)';
  return {
    isCombined: true,
    limitLbs: 22,
    limitKg: 10,
    airlineLabel,
    note: isZh
      ? `${airlineLabel} 对“随身行李 + 个人物品”实行合并总计 22 lb (10 kg) 的客舱限重上限。`
      : isFr
        ? `${airlineLabel} applique une limite combinée de 22 lb (10 kg) au total pour votre bagage de cabine + votre article personnel réunis.`
        : `${airlineLabel} enforces one combined 22 lbs (10 kg) total cap across Carry-On + Personal Item together.`
  };
}

/**
 * Computes combined Carry-On + Personal Item weight against a combined cabin ceiling (ANA / JAL 22 lb / 10 kg).
 */
export function computeCombinedCabinWeightStatus(
  bags: Bag[],
  weightUnit: 'LBS' | 'KG' = 'LBS',
  companyName?: string,
  travelType: string = 'PLANE',
  lang?: AppLang
): CombinedCabinWeightStatus | null {
  const activeLang = resolveLang(lang);
  const isFr = activeLang === 'fr-CA';
  const policy = getCombinedCabinWeightPolicy(companyName, travelType, activeLang);
  if (!policy) return null;

  const cabinBags = (bags || []).filter((b) => b.type === 'CARRY_ON' || b.type === 'PERSONAL');
  if (cabinBags.length === 0) return null;

  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : 'lbs';
  const displayLimitNumber = weightUnit === 'KG' ? policy.limitKg : policy.limitLbs;

  let combinedWeightLbs = 0;
  let combinedDisplayWeight = 0;
  for (const bag of cabinBags) {
    const lbs = getBagWeightBreakdown(bag, 'LBS', activeLang).total;
    const disp = weightUnit === 'LBS' ? lbs : getBagWeightBreakdown(bag, 'KG', activeLang).total;
    combinedWeightLbs = round1(combinedWeightLbs + lbs);
    combinedDisplayWeight = round1(combinedDisplayWeight + disp);
  }

  const pct = displayLimitNumber > 0 ? round1((combinedDisplayWeight / displayLimitNumber) * 100) : 0;
  const isOverweight = combinedDisplayWeight > displayLimitNumber;
  const isNearLimit = !isOverweight && combinedDisplayWeight >= round1(displayLimitNumber * 0.85);
  const overweightAmountDisplay = isOverweight
    ? round1(Math.max(0, combinedDisplayWeight - displayLimitNumber))
    : 0;
  const overweightAmountLbs =
    weightUnit === 'KG'
      ? combinedWeightLbs > policy.limitLbs
        ? round1(combinedWeightLbs - policy.limitLbs)
        : round1(overweightAmountDisplay / LBS_TO_KG)
      : overweightAmountDisplay;

  return {
    policy,
    weightUnit,
    unitLabel,
    cabinBags,
    combinedWeightLbs,
    combinedDisplayWeight,
    limitLbs: policy.limitLbs,
    displayLimitNumber,
    pct,
    formattedPct: `${pct.toFixed(1)}%`,
    isOverweight,
    isNearLimit,
    overweightAmountLbs,
    overweightAmountDisplay,
    displayTotalWeight: `${combinedDisplayWeight.toFixed(1)} ${unitLabel}`,
    displayLimit: `${displayLimitNumber} ${unitLabel}`
  };
}

/**
 * Resolves the carrier's carry-on weight policy for a given airline or travel mode.
 */
export function getCarrierCarryOnPolicy(companyName?: string, travelType?: string, lang?: AppLang) {
  const activeLang = resolveLang(lang);
  const isFr = activeLang === 'fr-CA';
  const isZh = activeLang === 'zh-Hans';

  if (travelType && travelType !== 'PLANE') {
    if (travelType === 'CAR') {
      return {
        hasNoWeightLimit: true,
        limitLbs: null,
        label: isZh ? '无车辆限重' : isFr ? 'Aucune limite véhicule' : 'No vehicle limit',
        dimensions: isZh ? '车辆后备箱容积空间' : isFr ? 'Espace coffre du véhicule' : 'Vehicle cargo space',
        note: null,
        isDefault: false
      };
    }
    if (travelType === 'TRAIN') {
      return {
        hasNoWeightLimit: true,
        limitLbs: null,
        label: isZh ? '无铁路限重（车厢）' : isFr ? 'Aucune limite ferroviaire (Voiture)' : 'No rail limit (Rail Coach)',
        dimensions: isZh ? '标准头顶行李架' : isFr ? 'Porte-bagages supérieur standard' : 'Standard overhead rack',
        note: isZh ? '火车随身行李（通常上限 50 lb）' : isFr ? 'Bagage à main ferroviaire (jusqu’à 50 lb)' : 'Rail coach carry-on (up to 50 lbs)',
        isDefault: false
      };
    }
    if (travelType === 'CRUISE') {
      return {
        hasNoWeightLimit: true,
        limitLbs: null,
        label: isZh ? '无邮轮限重（客舱）' : isFr ? 'Aucune limite croisière (Cabine)' : 'No cruise limit (Cruise Stateroom)',
        dimensions: isZh ? '码头安检扫描仪通道尺寸' : isFr ? 'Gabarit du scanner de sûreté portuaire' : 'Terminal security clearance sizer',
        note: null,
        isDefault: false
      };
    }
    if (travelType === 'BUS') {
      return {
        hasNoWeightLimit: true,
        limitLbs: null,
        label: isZh ? '无巴士限重（座椅下 / 行李舱）' : isFr ? 'Aucune limite autocar (Sous le siège / soute)' : 'No bus limit (Under-seat / cargo hold)',
        dimensions: isZh ? '座椅下方或车厢下方行李舱' : isFr ? 'Rangement sous le siège ou soute' : 'Under-seat or cargo hold storage',
        note: null,
        isDefault: false
      };
    }
  }

  if (!companyName || !companyName.trim()) {
    return {
      hasNoWeightLimit: false,
      limitLbs: 22,
      label: isZh ? '22 lb 标准限重' : isFr ? 'Limite de 22 lb (standard)' : '22 lbs limit (standard)',
      dimensions: isZh ? '22 x 14 x 9 英寸' : isFr ? '22 x 14 x 9 po' : '22 x 14 x 9 in',
      note: null,
      isDefault: true
    };
  }

  const cleanCompany = companyName.toLowerCase().trim();
  const match = airlineLimits.find(
    (a) =>
      a.company.toLowerCase() === cleanCompany ||
      cleanCompany.includes(a.company.toLowerCase()) ||
      a.company.toLowerCase().includes(cleanCompany)
  );

  if (!match) {
    return {
      hasNoWeightLimit: false,
      limitLbs: 22,
      label: isZh ? '22 lb 标准限重' : isFr ? 'Limite de 22 lb (standard)' : '22 lbs limit (standard)',
      dimensions: isZh ? '22 x 14 x 9 英寸' : isFr ? '22 x 14 x 9 po' : '22 x 14 x 9 in',
      note: null,
      isDefault: true
    };
  }

  const localizedMatch = localizeAllowanceLimit(match, activeLang);
  const weightNote = (match.carryOnWeightLimit || '').toLowerCase();
  const hasNoLimit =
    weightNote.includes('no weight limit') ||
    weightNote.includes('no maximum weight limit') ||
    weightNote.includes('no strict weight limit') ||
    weightNote.includes('no strict numeric limit') ||
    weightNote.includes('no official weight limit') ||
    /no\s+(?:maximum\s+|strict\s+|official\s+|numeric\s+|strict\s+numeric\s+)?(?:carry-on\s+|cabin\s+)?weight\s+limit/i.test(weightNote) ||
    /no\s+strict\s+numeric\s+limit/i.test(weightNote);

  if (hasNoLimit) {
    return {
      hasNoWeightLimit: true,
      limitLbs: null,
      label: isZh ? `无固定航司限重 (${match.company})` : isFr ? `Aucune limite de poids (${match.company})` : `No airline limit (${match.company})`,
      dimensions: localizedMatch.carryOnLimit || (isZh ? '21.5 x 15.5 x 9 英寸' : isFr ? '21,5 x 15,5 x 9 po' : '21.5 x 15.5 x 9 in'),
      note: localizedMatch.carryOnWeightLimit,
      isDefault: false
    };
  }

  const matchNumber = (match.carryOnWeightLimit || '').match(/(\d+(\.\d+)?)\s*lbs?/i);
  const lbs = matchNumber ? parseFloat(matchNumber[1]) : 22;

  return {
    hasNoWeightLimit: false,
    limitLbs: lbs,
    label: isZh ? `${lbs} lb 限重 (${match.company})` : isFr ? `Limite de ${lbs} lb (${match.company})` : `${lbs} lbs limit (${match.company})`,
    dimensions: localizedMatch.carryOnLimit || (isZh ? '22 x 14 x 9 英寸' : isFr ? '22 x 14 x 9 po' : '22 x 14 x 9 in'),
    note: localizedMatch.carryOnWeightLimit,
    isDefault: false
  };
}

/**
 * Single Source of Truth for computing a bag's weight vs carrier limit.
 * Every weight component (item, contents, tare, total) is rounded to 1 decimal place
 * in the active display unit first, and limits are judged against that exact displayed total.
 */
export function computeBagWeightStatus(
  bag: Bag,
  weightUnit: 'LBS' | 'KG' = 'LBS',
  companyName?: string,
  travelType: string = 'PLANE',
  lang?: AppLang
): BagWeightStatus {
  const activeLang = resolveLang(lang);
  const isFr = activeLang === 'fr-CA';
  const isZh = activeLang === 'zh-Hans';
  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : 'lbs';

  const lbsBreakdown = getBagWeightBreakdown(bag, 'LBS', activeLang);
  const activeBreakdown =
    weightUnit === 'LBS' ? lbsBreakdown : getBagWeightBreakdown(bag, 'KG', activeLang);

  const emptyLbs = lbsBreakdown.tare;
  const itemsLbs = lbsBreakdown.contents;
  const displayedWeightLbs = lbsBreakdown.total;
  const totalWeightLbs = displayedWeightLbs;

  const displayTareNumber = activeBreakdown.tare;
  const displayItemsNumber = activeBreakdown.contents;
  const displayWeightNumber = activeBreakdown.total;

  const isCar = travelType === 'CAR';
  const isTrain = travelType === 'TRAIN';
  const isCruise = travelType === 'CRUISE';
  const isBus = travelType === 'BUS';
  const isFlight = !isCar && !isTrain && !isCruise && !isBus;

  const isCarryOn = bag.type === 'CARRY_ON';
  const isPersonal = bag.type === 'PERSONAL';
  const combinedPolicy = getCombinedCabinWeightPolicy(companyName, travelType, activeLang);
  const isCombinedCabinCap = Boolean(combinedPolicy && (isCarryOn || isPersonal));
  const carryOnPolicy = isCarryOn ? getCarrierCarryOnPolicy(companyName, travelType, activeLang) : null;
  const hasNoWeightLimit =
    isCar ||
    (isCarryOn && Boolean(carryOnPolicy?.hasNoWeightLimit)) ||
    (!isFlight && bag.type !== 'CHECKED');

  let limitLbs: number | null = null;
  if (hasNoWeightLimit || isCar) {
    limitLbs = null;
  } else if (isCombinedCabinCap && combinedPolicy) {
    limitLbs = combinedPolicy.limitLbs;
  } else if (isCarryOn) {
    limitLbs =
      carryOnPolicy?.limitLbs ??
      (isFlight ? (bag.maxWeightLimitLbs || 22) : (bag.maxWeightLimitLbs || 50));
  } else if (bag.type === 'CHECKED') {
    limitLbs = bag.maxWeightLimitLbs || 50;
  } else {
    const safePersonalMax = bag.maxWeightLimitLbs && bag.maxWeightLimitLbs < 40 ? bag.maxWeightLimitLbs : 15;
    limitLbs = isFlight ? safePersonalMax : (bag.maxWeightLimitLbs || 50);
  }

  const displayLimitNumber = getDisplayLimitNumber(limitLbs, weightUnit);

  let pct = 0;
  let formattedPct = '0%';
  let isOverweight = false;
  let isNearLimit = false;
  let overweightAmountLbs = 0;
  let overweightAmountDisplay = 0;
  let displayLimit = '';

  if (hasNoWeightLimit || limitLbs === null || displayLimitNumber === null) {
    pct = 0;
    formattedPct = isCar
      ? (isZh ? '无车辆限重' : isFr ? 'Aucune limite véhicule' : 'No vehicle limit')
      : (isZh ? '无限重' : isFr ? 'Aucune limite' : 'No limit');
    isOverweight = false;
    isNearLimit = false;
    overweightAmountLbs = 0;
    overweightAmountDisplay = 0;
    displayLimit = isZh
      ? isCar
        ? '无车辆限重'
        : isTrain
          ? '无铁路限重'
          : isCruise
            ? '无邮轮限重'
            : isBus
              ? '无巴士限重'
              : '无航司限重'
      : isFr
        ? isCar
          ? 'Aucune limite véhicule'
          : isTrain
            ? 'Aucune limite ferroviaire'
            : isCruise
              ? 'Aucune limite croisière'
              : isBus
                ? 'Aucune limite autocar'
                : 'Aucune limite aérienne'
        : isCar
          ? 'No vehicle limit'
          : isTrain
            ? 'No rail limit'
            : isCruise
              ? 'No cruise limit'
              : isBus
                ? 'No bus limit'
                : 'No airline limit';
  } else {
    const rawPct = displayLimitNumber > 0 ? (displayWeightNumber / displayLimitNumber) * 100 : 0;
    pct = round1(rawPct);
    formattedPct = `${pct.toFixed(1)}%`;
    isOverweight = displayWeightNumber > displayLimitNumber;
    isNearLimit = !isOverweight && displayWeightNumber >= round1(displayLimitNumber * 0.85);
    overweightAmountDisplay = isOverweight
      ? round1(Math.max(0, displayWeightNumber - displayLimitNumber))
      : 0;
    overweightAmountLbs =
      weightUnit === 'KG'
        ? displayedWeightLbs > limitLbs
          ? round1(displayedWeightLbs - limitLbs)
          : round1(overweightAmountDisplay / LBS_TO_KG)
        : overweightAmountDisplay;
    displayLimit = `${displayLimitNumber} ${unitLabel}`;
  }

  const displayTotalWeight = `${displayWeightNumber.toFixed(1)} ${unitLabel}`;

  return {
    bag,
    weightUnit,
    unitLabel,
    emptyLbs,
    itemsLbs,
    totalWeightLbs,
    displayedWeightLbs,
    limitLbs,
    isCombinedCabinCap,
    displayTareNumber,
    displayItemsNumber,
    displayWeightNumber,
    displayLimitNumber,
    hasNoWeightLimit,
    pct,
    isOverweight,
    isNearLimit,
    overweightAmountLbs,
    overweightAmountDisplay,
    displayTotalWeight,
    displayLimit,
    formattedPct
  };
}

/**
 * Single Source of Truth for computing the entire trip's bag weights and overweight status.
 * Trip totals strictly equal the sum of displayed rounded bag totals in the active unit.
 */
export function computeTripWeightStatus(
  trip: Trip,
  weightUnit: 'LBS' | 'KG' = 'LBS',
  lang?: AppLang
): TripWeightSummary {
  const activeLang = resolveLang(lang);
  const isFr = activeLang === 'fr-CA';
  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : 'lbs';
  const bags = trip.bags || [];
  const bagStatuses = bags.map((b) =>
    computeBagWeightStatus(b, weightUnit, trip.companyName, trip.travelType, activeLang)
  );
  const combinedCabinStatus = computeCombinedCabinWeightStatus(
    bags,
    weightUnit,
    trip.companyName,
    trip.travelType,
    activeLang
  );

  const overweightBags = bagStatuses.filter((b) => b.isOverweight);
  const nearLimitBags = bagStatuses.filter((b) => b.isNearLimit);
  const hasOverweightBag = overweightBags.length > 0 || Boolean(combinedCabinStatus?.isOverweight);
  const hasNearLimitBag = nearLimitBags.length > 0 || Boolean(combinedCabinStatus?.isNearLimit);

  const totalTripWeightLbs = round1(
    bagStatuses.reduce((acc, b) => acc + b.displayedWeightLbs, 0)
  );
  const totalTripWeightDisplay = round1(
    bagStatuses.reduce((acc, b) => acc + b.displayWeightNumber, 0)
  );
  const displayTotalTripWeight = `${totalTripWeightDisplay.toFixed(1)} ${unitLabel}`;

  return {
    bagStatuses,
    combinedCabinStatus,
    weightUnit,
    hasOverweightBag,
    hasNearLimitBag,
    overweightBags,
    nearLimitBags,
    totalTripWeightLbs,
    totalTripWeightDisplay,
    displayTotalTripWeight
  };
}

