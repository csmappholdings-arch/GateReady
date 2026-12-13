import { Trip, Bag, PackingItem, BagType } from '../types/travel';
import { DefaultSuggestions } from '../data/suggestions';
import {
  LBS_TO_KG,
  round1,
  getBagWeightBreakdown,
  getBagVolumeBreakdown,
  getItemDisplayedVolumeLiters,
  computeBagWeightStatus,
  computeBagVolumeStatus,
  computeCombinedCabinWeightStatus,
  CombinedCabinWeightStatus
} from './bagWeightAnalysis';
import { scanItemForLiquids } from './liquidScanner';
import { AppLang, detectLangFromPath } from '../i18n/config';

export interface BagWeightSnapshot {
  bagId: string;
  label: string;
  type: BagType;
  weightUnit: 'LBS' | 'KG';
  emptyLbs: number;
  itemsLbs: number;
  totalLbs: number;
  limitLbs: number | null;
  isCombinedCabinCap?: boolean;
  displayTare: number;
  displayContents: number;
  displayTotal: number;
  displayLimit: number | null;
  hasNoLimit: boolean;
  isOverweight: boolean;
  isNearLimit: boolean;
  headroomPct: number;
  volumeL: number;
  volumeCapL: number;
  volumePct: number;
  isOverVolume: boolean;
  isNearVolumeLimit: boolean;
}

export interface SuggestedMove {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  weightUnit: 'LBS' | 'KG';
  unitWeightLbs: number;
  itemWeightLbs: number;
  unitWeightDisplay: number;
  itemWeightDisplay: number;
  unitVolumeL: number;
  itemVolumeL: number;
  sourceBagId: string;
  sourceBagLabel: string;
  sourceBagType: BagType;
  sourceBeforeLbs: number;
  sourceAfterLbs: number;
  sourceLimitLbs: number | null;
  sourceBeforeDisplay: number;
  sourceAfterDisplay: number;
  sourceLimitDisplay: number | null;
  sourceBeforeVolumeL: number;
  sourceAfterVolumeL: number;
  sourceVolumeCapL: number;
  destBagId: string;
  destBagLabel: string;
  destBagType: BagType;
  destBeforeLbs: number;
  destAfterLbs: number;
  destLimitLbs: number | null;
  destBeforeDisplay: number;
  destAfterDisplay: number;
  destLimitDisplay: number | null;
  destBeforeVolumeL: number;
  destAfterVolumeL: number;
  destVolumeCapL: number;
  isEssential: boolean;
}

export interface RebalanceComputationResult {
  weightUnit: 'LBS' | 'KG';
  snapshots: BagWeightSnapshot[];
  combinedCabinStatus: CombinedCabinWeightStatus | null;
  suggestedMoves: SuggestedMove[];
  allBagsBalanced: boolean;
  singleBagOnly: boolean;
  unweightedItemsCount: number;
  noSafeMoveReason: string | null;
}

/**
 * Verified Essential Item Detection:
 * NEVER suggest moving an essential item into a checked bag:
 * passport/ID, documents, medication, valuables, electronics, keys, lithium batteries.
 * Essentials may ONLY be suggested between cabin/carry-on bags (e.g. Carry-On <-> Personal Item).
 */
export function isEssentialItem(item: PackingItem): boolean {
  if (
    item.category === 'DOCUMENTS' ||
    item.category === 'VALUABLES' ||
    item.category === 'MEDICINE' ||
    item.category === 'ESSENTIALS'
  ) {
    return true;
  }

  const name = item.name.toLowerCase().trim();
  const essentialPatterns = [
    /\bpassports?\b/,
    /\b(?:government\s+)?id\b/,
    /\bidentification\b/,
    /\bdriver(?:'?s)?\s*licen[sc]e\b/,
    /\bvisas?\b/,
    /\bboarding\s*pass\b/,
    /\btickets?\b/,
    /\btravel\s*docs?\b/,
    /\bbirth\s*cert\b/,
    /\bgreen\s*card\b/,
    /\bnexus\b/,
    /\bglobal\s*entry\b/,
    /\bmedic(?:ation|ine)s?\b/,
    /\bprescriptions?\b/,
    /\binhalers?\b/,
    /\binsulin\b/,
    /\bepi-?pens?\b/,
    /\bpills?\b/,
    /\blaptops?\b/,
    /\bmacbooks?\b/,
    /\bipads?\b/,
    /\btablets?\b/,
    /\bphones?\b/,
    /\biphones?\b/,
    /\bcameras?\b/,
    /\bwallets?\b/,
    /\bcredit\s*cards?\b/,
    /\bcash\b/,
    /\bcurrency\b/,
    /\bjewel(?:ry|lery)\b/,
    /\brings?\b/,
    /\bdiamonds?\b/,
    /\bgold\b/,
    /\bvaluables?\b/,
    /\bnecklace\b/,
    /\bwatch(?:es)?\b/,
    /\bhouse\s*keys?\b/,
    /\bcar\s*keys?\b/,
    /\bkeys\b/,
    /\bpower\s*banks?\b/,
    /\bportable\s*chargers?\b/,
    /\blithium\b/,
    /\bvapes?\b/,
    /\be-?cigs?\b/,
    /\bairpods?\b/,
    /\bheadphones?\b/,
    /\bpasseports?\b/,
    /\bpi[eè]ce\s*d['’]identit[eé]\b/,
    /\bpermis\s*de\s*conduire\b/,
    /\bcarte\s*d['’]embarquement\b/,
    /\bbillets?\b/,
    /\bdocuments?\s*de\s*voyage\b/,
    /\bm[eé]dicaments?\b/,
    /\bordonnances?\b/,
    /\binhalateurs?\b/,
    /\binsuline\b/,
    /\bordinateurs?\b/,
    /\btablettes?\b/,
    /\bt[eé]l[eé]phones?\b/,
    /\bappareils?\s*photo\b/,
    /\bportefeuilles?\b/,
    /\bcartes?\s*de\s*cr[eé]dit\b/,
    /\bargent\b/,
    /\bdevises?\b/,
    /\bbijoux\b/,
    /\bbagues?\b/,
    /\bmontres?\b/,
    /\bcl[eé]s?\b/,
    /\bbatteries?\s*(?:externes?|portatives?)\b/,
    /\bchargeurs?\s*portatifs?\b/,
    /\b[eé]couteurs?\b/
  ];

  return essentialPatterns.some((pattern) => pattern.test(name));
}

/**
 * Single unit weight in lbs without quantity multiplier.
 */
export function getItemUnitWeightLbs(item: PackingItem): number | null {
  if (typeof item.customWeightLbs === 'number' && Number.isFinite(item.customWeightLbs) && item.customWeightLbs > 0) {
    return item.customWeightLbs;
  }
  const estimated = DefaultSuggestions.getEstimatedWeightLbs(item.name);
  if (typeof estimated === 'number' && Number.isFinite(estimated) && estimated > 0) {
    return estimated;
  }
  return null;
}

export function getItemUnitVolumeLiters(item: PackingItem): number {
  if (typeof item.customVolumeLiters === 'number' && Number.isFinite(item.customVolumeLiters) && item.customVolumeLiters > 0) {
    return item.customVolumeLiters;
  }
  return DefaultSuggestions.getEstimatedVolumeLiters(item.name);
}

/**
 * Total item entry weight in lbs rounded to 1 decimal. Returns null if item has no valid weight.
 */
export function getItemWeightLbs(item: PackingItem): number | null {
  const unit = getItemUnitWeightLbs(item);
  if (unit === null) return null;
  const qty = typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1;
  return round1(unit * qty);
}

/**
 * Get effective weight cap for a bag on a trip using the single source of truth (computeBagWeightStatus).
 */
export function getBagWeightCapLbs(
  bag: Bag,
  companyName: string | undefined,
  travelType: Trip['travelType'],
  weightUnit: 'LBS' | 'KG' = 'LBS'
): { limitLbs: number | null; displayLimit: number | null; hasNoLimit: boolean } {
  const status = computeBagWeightStatus(bag, weightUnit, companyName, travelType || 'PLANE');
  return {
    limitLbs: status.limitLbs,
    displayLimit: status.displayLimitNumber,
    hasNoLimit: status.hasNoWeightLimit
  };
}

export function calculateBagTotalWeightLbs(bag: Bag): number {
  return getBagWeightBreakdown(bag, 'LBS').total;
}

export function calculateBagTotalWeightInUnit(bag: Bag, weightUnit: 'LBS' | 'KG' = 'LBS'): number {
  return getBagWeightBreakdown(bag, weightUnit).total;
}

/**
 * Compute snapshot for a bag using the shared computeBagWeightStatus analysis.
 */
export function computeBagSnapshot(
  bag: Bag,
  companyName: string | undefined,
  travelType: Trip['travelType'],
  weightUnit: 'LBS' | 'KG' = 'LBS',
  lang?: AppLang
): BagWeightSnapshot {
  const status = computeBagWeightStatus(bag, weightUnit, companyName, travelType || 'PLANE', lang);
  const volStatus = computeBagVolumeStatus(bag, lang);

  return {
    bagId: bag.id,
    label: bag.label,
    type: bag.type,
    weightUnit,
    emptyLbs: status.emptyLbs,
    itemsLbs: status.itemsLbs,
    totalLbs: status.displayedWeightLbs,
    limitLbs: status.limitLbs,
    isCombinedCabinCap: status.isCombinedCabinCap,
    displayTare: status.displayTareNumber,
    displayContents: status.displayItemsNumber,
    displayTotal: status.displayWeightNumber,
    displayLimit: status.displayLimitNumber,
    hasNoLimit: status.hasNoWeightLimit,
    isOverweight: status.isOverweight,
    isNearLimit: status.isNearLimit,
    headroomPct: status.pct,
    volumeL: volStatus.packedLiters,
    volumeCapL: volStatus.capacityLiters,
    volumePct: volStatus.pct,
    isOverVolume: volStatus.isOverCapacity,
    isNearVolumeLimit: volStatus.isNearCapacity
  };
}

/**
 * Core Algorithm: Rebalance Bags
 * Computes suggested item moves using the exact same 1-decimal-first rounded weights shown on screen.
 */
export function computeRebalanceSuggestions(
  trip: Trip,
  lang?: AppLang,
  weightUnit: 'LBS' | 'KG' = 'LBS'
): RebalanceComputationResult {
  const effectiveLang: AppLang =
    lang ?? (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const isFr = effectiveLang === 'fr-CA';
  const bags = trip.bags || [];

  const combinedCabinStatus = computeCombinedCabinWeightStatus(
    bags,
    weightUnit,
    trip.companyName,
    trip.travelType,
    effectiveLang
  );

  if (bags.length <= 1) {
    const singleSnapshot = bags.map((b) =>
      computeBagSnapshot(b, trip.companyName, trip.travelType, weightUnit, effectiveLang)
    );
    return {
      weightUnit,
      snapshots: singleSnapshot,
      combinedCabinStatus,
      suggestedMoves: [],
      allBagsBalanced:
        !singleSnapshot.some((s) => s.isOverweight || s.isOverVolume) &&
        !combinedCabinStatus?.isOverweight,
      singleBagOnly: true,
      unweightedItemsCount: 0,
      noSafeMoveReason: isFr
        ? 'Ce voyage ne contient qu’un seul bagage. Ajoutez un article personnel ou un bagage enregistré pour rééquilibrer vos effets.'
        : 'Trip contains only 1 bag. Add a Personal Item or Checked Bag to rebalance items between luggage.'
    };
  }

  // Calculate current snapshots for all bags in active display unit
  const snapshots = bags.map((b) =>
    computeBagSnapshot(b, trip.companyName, trip.travelType, weightUnit, effectiveLang)
  );
  const overweightBags = snapshots.filter((s) => s.isOverweight);
  const overVolumeBags = snapshots.filter((s) => s.isOverVolume);
  const nearLimitBags = snapshots.filter(
    (s) => (s.isNearLimit || s.isNearVolumeLimit) && !s.isOverweight && !s.isOverVolume
  );
  const combinedCabinTriggered = Boolean(
    combinedCabinStatus && (combinedCabinStatus.isOverweight || combinedCabinStatus.isNearLimit)
  );

  // If no bag (nor combined cabin pool) is overweight, over capacity, or near limit, bags are balanced!
  if (
    overweightBags.length === 0 &&
    overVolumeBags.length === 0 &&
    nearLimitBags.length === 0 &&
    !combinedCabinTriggered
  ) {
    return {
      weightUnit,
      snapshots,
      combinedCabinStatus,
      suggestedMoves: [],
      allBagsBalanced: true,
      singleBagOnly: false,
      unweightedItemsCount: 0,
      noSafeMoveReason: null
    };
  }

  let unweightedItemsCount = 0;
  const bagsToLightenMap = new Map<string, BagWeightSnapshot>();
  const urgentBags =
    overweightBags.length > 0 || overVolumeBags.length > 0
      ? [...overweightBags, ...overVolumeBags]
      : nearLimitBags;
  for (const s of urgentBags) {
    bagsToLightenMap.set(s.bagId, s);
  }
  if (combinedCabinStatus && (combinedCabinStatus.isOverweight || (overweightBags.length === 0 && combinedCabinStatus.isNearLimit))) {
    const cabinSnaps = snapshots
      .filter((s) => s.type === 'CARRY_ON' || s.type === 'PERSONAL')
      .sort((a, b) => b.displayTotal - a.displayTotal);
    for (const s of cabinSnaps) {
      bagsToLightenMap.set(s.bagId, s);
    }
  }
  const bagsToLighten = Array.from(bagsToLightenMap.values());

  // Track simulated items in each bag so predictions and post-apply displayed weights match 1:1
  const simulatedBagItems = new Map<string, PackingItem[]>(
    bags.map((b) => [b.id, [...(b.items || [])]])
  );
  const getSimulatedCombinedCabinDisplay = (): number => {
    if (!combinedCabinStatus) return 0;
    return round1(
      bags
        .filter((b) => b.type === 'CARRY_ON' || b.type === 'PERSONAL')
        .reduce((sum, b) => {
          const items = simulatedBagItems.get(b.id) || b.items || [];
          return sum + calculateBagTotalWeightInUnit({ ...b, items }, weightUnit);
        }, 0)
    );
  };
  const combinedLimitDisplay = combinedCabinStatus ? combinedCabinStatus.displayLimitNumber : null;
  const suggestedMoves: SuggestedMove[] = [];

  for (const sourceSnapshot of bagsToLighten) {
    const sourceBag = bags.find((b) => b.id === sourceSnapshot.bagId);
    if (!sourceBag) continue;

    const sourceLimitDisplay = sourceSnapshot.displayLimit;
    const sourceLimitLbs = sourceSnapshot.limitLbs;
    const sourceVolumeCapL = sourceSnapshot.volumeCapL;
    if (sourceLimitDisplay === null && !sourceSnapshot.isOverVolume) continue;

    const isSourceCabin = sourceBag.type === 'CARRY_ON' || sourceBag.type === 'PERSONAL';
    let currentSourceItems = simulatedBagItems.get(sourceBag.id) || [...sourceBag.items];
    let currentSourceDisplay = calculateBagTotalWeightInUnit(
      { ...sourceBag, items: currentSourceItems },
      weightUnit
    );
    let currentSourceLbs = calculateBagTotalWeightLbs({ ...sourceBag, items: currentSourceItems });
    let currentSourceVolumeL = getBagVolumeBreakdown({ ...sourceBag, items: currentSourceItems }).packedLiters;

    const needsLightening = () => {
      const individualOverWeight =
        sourceLimitDisplay !== null && currentSourceDisplay > sourceLimitDisplay;
      const individualOverVolume = currentSourceVolumeL > sourceVolumeCapL;
      const combinedOver =
        Boolean(combinedCabinStatus) &&
        combinedLimitDisplay !== null &&
        isSourceCabin &&
        getSimulatedCombinedCabinDisplay() > combinedLimitDisplay;
      return individualOverWeight || individualOverVolume || combinedOver;
    };

    if (!needsLightening()) continue;

    // Sort candidate receiving bags so those with greater volume headroom & lower fill are considered first
    const candidateDestBags = snapshots
      .filter((d) => d.bagId !== sourceSnapshot.bagId)
      .sort((a, b) => {
        const aItems = simulatedBagItems.get(a.bagId) || [];
        const bItems = simulatedBagItems.get(b.bagId) || [];
        const aBagObj = bags.find((bag) => bag.id === a.bagId);
        const bBagObj = bags.find((bag) => bag.id === b.bagId);
        const aVolFree = aBagObj ? a.volumeCapL - getBagVolumeBreakdown({ ...aBagObj, items: aItems }).packedLiters : 0;
        const bVolFree = bBagObj ? b.volumeCapL - getBagVolumeBreakdown({ ...bBagObj, items: bItems }).packedLiters : 0;
        return bVolFree - aVolFree;
      });

    const candidateItems: Array<{
      item: PackingItem;
      weightDisplay: number;
      unitWeightDisplay: number;
      weightLbs: number;
      unitWeightLbs: number;
      unitVolumeL: number;
      volumeL: number;
      quantity: number;
      originalQuantity: number;
      isEssential: boolean;
    }> = [];

    for (const item of currentSourceItems) {
      const wLbs = getItemWeightLbs(item);
      const unitLbs = getItemUnitWeightLbs(item);
      if (wLbs === null || wLbs <= 0 || unitLbs === null) {
        unweightedItemsCount++;
        continue;
      }
      const quantity = typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1;
      const unitDisp = weightUnit === 'KG' ? unitLbs * LBS_TO_KG : unitLbs;
      const wDisplay = round1(unitDisp * quantity);
      const unitVolL = round1(getItemUnitVolumeLiters(item));
      const volL = getItemDisplayedVolumeLiters(item);
      candidateItems.push({
        item,
        weightDisplay: wDisplay,
        unitWeightDisplay: round1(unitDisp),
        weightLbs: wLbs,
        unitWeightLbs: unitLbs,
        unitVolumeL: unitVolL,
        volumeL: volL,
        quantity,
        originalQuantity: quantity,
        isEssential: isEssentialItem(item)
      });
    }

    const sortOverVolumeOnly =
      currentSourceVolumeL > sourceVolumeCapL &&
      (sourceLimitDisplay === null || currentSourceDisplay <= sourceLimitDisplay);
    candidateItems.sort((a, b) =>
      sortOverVolumeOnly ? b.volumeL - a.volumeL : b.weightDisplay - a.weightDisplay
    );

    for (const cand of candidateItems) {
      if (!needsLightening()) break;

      for (const destSnapshot of candidateDestBags) {
        if (!needsLightening() || cand.quantity <= 0) break;

        const destBag = bags.find((b) => b.id === destSnapshot.bagId);
        if (!destBag) continue;

        const isDestCabin = destBag.type === 'CARRY_ON' || destBag.type === 'PERSONAL';

        // Combined cabin cap (ANA/JAL 22 lb / 10 kg): shifting between Carry-On and Personal Item
        // does not reduce combined cabin weight and cannot bypass the combined cabin ceiling.
        if (combinedCabinStatus && isSourceCabin && isDestCabin) {
          continue;
        }

        const currentDestItems = simulatedBagItems.get(destBag.id) || [...destBag.items];
        const currentDestDisplay = calculateBagTotalWeightInUnit(
          { ...destBag, items: currentDestItems },
          weightUnit
        );
        const currentDestLbs = calculateBagTotalWeightLbs({ ...destBag, items: currentDestItems });
        const currentDestVolumeL = getBagVolumeBreakdown({ ...destBag, items: currentDestItems }).packedLiters;
        const destLimitDisplay = destSnapshot.displayLimit;
        const destLimitLbs = destSnapshot.limitLbs;
        const destVolumeCapL = destSnapshot.volumeCapL;

        // RULE 1: Prohibited cabin liquids (> 100 ml / 3.4 oz) MUST NEVER move into CARRY_ON or PERSONAL bags!
        if (destBag.type === 'CARRY_ON' || destBag.type === 'PERSONAL') {
          const liquidCheck = scanItemForLiquids(cand.item.name, destBag.type, 'INTL', effectiveLang);
          if (liquidCheck.status === 'NON_COMPLIANT') {
            continue;
          }
        }

        // RULE 3: NEVER suggest an essential item into a CHECKED bag!
        if (destBag.type === 'CHECKED' && cand.isEssential) {
          continue;
        }

        const currentCombinedDisplay = getSimulatedCombinedCabinDisplay();
        const combinedExcess =
          combinedCabinStatus && combinedLimitDisplay !== null && isSourceCabin
            ? Math.max(0, round1(currentCombinedDisplay - combinedLimitDisplay))
            : 0;
        const individualExcess =
          sourceLimitDisplay !== null ? Math.max(0, round1(currentSourceDisplay - sourceLimitDisplay)) : 0;
        const excessDisplay = Math.max(individualExcess, combinedExcess);
        const excessVolumeL = Math.max(0, round1(currentSourceVolumeL - sourceVolumeCapL));

        const stepUnitDisplay = Math.max(
          0.1,
          round1(weightUnit === 'KG' ? cand.unitWeightLbs * LBS_TO_KG : cand.unitWeightLbs)
        );
        const stepUnitVolumeL = Math.max(0.1, cand.unitVolumeL);
        const unitsForWeight =
          excessDisplay > 0 ? Math.max(1, Math.ceil(excessDisplay / stepUnitDisplay)) : 0;
        const unitsForVolume =
          excessVolumeL > 0 ? Math.max(1, Math.ceil(excessVolumeL / stepUnitVolumeL)) : 0;
        const unitsNeeded =
          cand.quantity > 1 ? Math.max(1, unitsForWeight, unitsForVolume) : 1;

        let maxDestUnitsWeight =
          destLimitDisplay === null
            ? cand.quantity
            : Math.floor((destLimitDisplay - currentDestDisplay + 1e-6) / stepUnitDisplay);
        const maxDestUnitsVolume =
          Math.floor((destVolumeCapL - currentDestVolumeL + 1e-6) / stepUnitVolumeL);
        let maxDestUnits = Math.min(maxDestUnitsWeight, maxDestUnitsVolume);

        // If moving from CHECKED into a cabin bag under ANA/JAL combined rule, enforce combined cabin headroom
        if (combinedCabinStatus && combinedLimitDisplay !== null && !isSourceCabin && isDestCabin) {
          const combinedHeadroomUnits = Math.floor(
            (combinedLimitDisplay - currentCombinedDisplay + 1e-6) / stepUnitDisplay
          );
          maxDestUnits = Math.min(maxDestUnits, combinedHeadroomUnits);
        }

        if (maxDestUnits < 1) {
          continue;
        }

        let moveQty = Math.min(cand.quantity, unitsNeeded, maxDestUnits);
        let movedItem: PackingItem =
          moveQty === cand.originalQuantity && cand.quantity === cand.originalQuantity
            ? cand.item
            : { ...cand.item, quantity: moveQty };

        let prospectiveDestItems = [...currentDestItems, movedItem];
        let prospectiveDestDisplay = calculateBagTotalWeightInUnit(
          { ...destBag, items: prospectiveDestItems },
          weightUnit
        );
        let prospectiveDestVolumeL = getBagVolumeBreakdown({
          ...destBag,
          items: prospectiveDestItems
        }).packedLiters;

        const exceedsDestOrCombined = () => {
          if (destLimitDisplay !== null && prospectiveDestDisplay > destLimitDisplay) {
            return true;
          }
          if (prospectiveDestVolumeL > destVolumeCapL) {
            return true;
          }
          if (combinedCabinStatus && combinedLimitDisplay !== null && !isSourceCabin && isDestCabin) {
            const deltaDisplay = round1(prospectiveDestDisplay - currentDestDisplay);
            if (round1(currentCombinedDisplay + deltaDisplay) > combinedLimitDisplay) {
              return true;
            }
          }
          return false;
        };

        while (exceedsDestOrCombined() && moveQty > 1) {
          moveQty -= 1;
          movedItem = { ...cand.item, quantity: moveQty };
          prospectiveDestItems = [...currentDestItems, movedItem];
          prospectiveDestDisplay = calculateBagTotalWeightInUnit(
            { ...destBag, items: prospectiveDestItems },
            weightUnit
          );
          prospectiveDestVolumeL = getBagVolumeBreakdown({
            ...destBag,
            items: prospectiveDestItems
          }).packedLiters;
        }

        if (exceedsDestOrCombined()) {
          continue;
        }

        const remainingQty = cand.quantity - moveQty;
        const prospectiveSourceItems =
          remainingQty <= 0
            ? currentSourceItems.filter((i) => i.id !== cand.item.id)
            : currentSourceItems.map((i) =>
                i.id === cand.item.id ? { ...i, quantity: remainingQty } : i
              );
        const prospectiveSourceDisplay = calculateBagTotalWeightInUnit(
          { ...sourceBag, items: prospectiveSourceItems },
          weightUnit
        );
        const prospectiveSourceLbs = calculateBagTotalWeightLbs({
          ...sourceBag,
          items: prospectiveSourceItems
        });
        const prospectiveSourceVolumeL = getBagVolumeBreakdown({
          ...sourceBag,
          items: prospectiveSourceItems
        }).packedLiters;
        const prospectiveDestLbs = calculateBagTotalWeightLbs({
          ...destBag,
          items: prospectiveDestItems
        });

        const movedWeightLbs = round1(moveQty * cand.unitWeightLbs);
        const movedWeightDisplay = round1(
          moveQty * (weightUnit === 'KG' ? cand.unitWeightLbs * LBS_TO_KG : cand.unitWeightLbs)
        );
        const unitWeightDisplay = round1(
          weightUnit === 'KG' ? cand.unitWeightLbs * LBS_TO_KG : cand.unitWeightLbs
        );
        const movedVolumeL = round1(moveQty * cand.unitVolumeL);

        const displayName =
          moveQty < cand.originalQuantity
            ? isFr
              ? `${moveQty} sur ${cand.originalQuantity} ${cand.item.name}`
              : `${moveQty} of ${cand.originalQuantity} ${cand.item.name}`
            : cand.originalQuantity > 1
              ? `${moveQty}x ${cand.item.name}`
              : cand.item.name;

        suggestedMoves.push({
          id: `move-${sourceBag.id}-${destBag.id}-${cand.item.id}-${moveQty}`,
          itemId: cand.item.id,
          itemName: displayName,
          quantity: moveQty,
          weightUnit,
          unitWeightLbs: cand.unitWeightLbs,
          itemWeightLbs: movedWeightLbs,
          unitWeightDisplay,
          itemWeightDisplay: movedWeightDisplay,
          unitVolumeL: cand.unitVolumeL,
          itemVolumeL: movedVolumeL,
          sourceBagId: sourceBag.id,
          sourceBagLabel: sourceBag.label,
          sourceBagType: sourceBag.type,
          sourceBeforeLbs: currentSourceLbs,
          sourceAfterLbs: prospectiveSourceLbs,
          sourceLimitLbs,
          sourceBeforeDisplay: currentSourceDisplay,
          sourceAfterDisplay: prospectiveSourceDisplay,
          sourceLimitDisplay,
          sourceBeforeVolumeL: currentSourceVolumeL,
          sourceAfterVolumeL: prospectiveSourceVolumeL,
          sourceVolumeCapL,
          destBagId: destBag.id,
          destBagLabel: destBag.label,
          destBagType: destBag.type,
          destBeforeLbs: currentDestLbs,
          destAfterLbs: prospectiveDestLbs,
          destLimitLbs,
          destBeforeDisplay: currentDestDisplay,
          destAfterDisplay: prospectiveDestDisplay,
          destLimitDisplay,
          destBeforeVolumeL: currentDestVolumeL,
          destAfterVolumeL: prospectiveDestVolumeL,
          destVolumeCapL,
          isEssential: cand.isEssential
        });

        cand.quantity = remainingQty;
        cand.weightLbs = round1(remainingQty * cand.unitWeightLbs);
        cand.weightDisplay = round1(
          remainingQty * (weightUnit === 'KG' ? cand.unitWeightLbs * LBS_TO_KG : cand.unitWeightLbs)
        );
        cand.volumeL = round1(remainingQty * cand.unitVolumeL);
        currentSourceItems = prospectiveSourceItems;
        currentSourceDisplay = prospectiveSourceDisplay;
        currentSourceLbs = prospectiveSourceLbs;
        currentSourceVolumeL = prospectiveSourceVolumeL;
        simulatedBagItems.set(sourceBag.id, prospectiveSourceItems);
        simulatedBagItems.set(destBag.id, prospectiveDestItems);

        if (!needsLightening() || cand.quantity <= 0) {
          break;
        }
      }
    }
  }

  let noSafeMoveReason: string | null = null;
  if (suggestedMoves.length === 0) {
    const hasOnlyEssentialsLeft = bagsToLighten.some((s) => {
      const b = bags.find((bag) => bag.id === s.bagId);
      return b && b.items.length > 0 && b.items.every((i) => isEssentialItem(i));
    });
    const hasCheckedBag = bags.some((b) => b.type === 'CHECKED');

    if (combinedCabinStatus?.isOverweight && !hasCheckedBag) {
      noSafeMoveReason = isFr
        ? `${combinedCabinStatus.policy.airlineLabel} applique une limite combinée de 22 lb (10 kg) pour le bagage de cabine et l’article personnel réunis. Déplacer des articles entre ces deux sacs ne réduit pas le poids total en cabine — ajoutez un bagage enregistré ou retirez des articles.`
        : `${combinedCabinStatus.policy.airlineLabel} enforces one combined 22 lbs (10 kg) cap across Carry-On + Personal Item. Moving items between cabin bags cannot lower the combined weight — add a Checked Bag or remove items.`;
    } else if (hasOnlyEssentialsLeft) {
      noSafeMoveReason = isFr
        ? 'Les articles restants en excédent incluent des documents essentiels ou des médicaments qui ne doivent pas être mis en bagage enregistré.'
        : 'Remaining overweight items include essential documents or medications that cannot be placed into checked luggage.';
    } else {
      noSafeMoveReason = null;
    }
  }

  return {
    weightUnit,
    snapshots,
    combinedCabinStatus,
    suggestedMoves,
    allBagsBalanced: false,
    singleBagOnly: false,
    unweightedItemsCount,
    noSafeMoveReason
  };
}

