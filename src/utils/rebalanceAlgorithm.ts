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
    /\b[eé]couteurs?\b/,
    /护照/,
    /身份证/,
    /驾驶证/,
    /驾照/,
    /签证/,
    /登机牌/,
    /机票/,
    /行程单/,
    /旅行证件/,
    /处方药|常备药|药品|药物/,
    /吸入器/,
    /胰岛素/,
    /笔记本电脑|电脑/,
    /平板|ipad/,
    /手机|iphone/,
    /相机/,
    /钱包/,
    /信用卡|银行卡/,
    /现金|外币/,
    /珠宝|首饰|戒指|黄金|贵重物品|项链|手表/,
    /钥匙/,
    /充电宝|移动电源|锂电池/,
    /电子烟/,
    /耳机/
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
  const isZh = effectiveLang === 'zh-Hans';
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
        : isZh
          ? '本次行程仅包含 1 件行李。请先添加个人物品或托运行李，再进行行李物品重新分配。'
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

  // If no bag (nor combined cabin pool) exceeds weight or volume limits, every bag is within its limit!
  if (
    overweightBags.length === 0 &&
    overVolumeBags.length === 0 &&
    !combinedCabinStatus?.isOverweight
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
  const getSimulatedCombinedCabinDisplay = (map: Map<string, PackingItem[]> = simulatedBagItems): number => {
    if (!combinedCabinStatus) return 0;
    return round1(
      bags
        .filter((b) => b.type === 'CARRY_ON' || b.type === 'PERSONAL')
        .reduce((sum, b) => {
          const items = map.get(b.id) || b.items || [];
          return sum + calculateBagTotalWeightInUnit({ ...b, items }, weightUnit);
        }, 0)
    );
  };
  const combinedLimitDisplay = combinedCabinStatus ? combinedCabinStatus.displayLimitNumber : null;
  const suggestedMoves: SuggestedMove[] = [];

  const blockerStats = {
    blockedEssentialCount: 0,
    blockedLiquidCount: 0,
    blockedCombinedCount: 0,
    blockedDestWeightCount: 0,
    blockedDestVolumeCount: 0,
    hadDualOverloadUnresolved: false
  };

  interface SolverCandidateItem {
    idx: number;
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
  }

  interface AtomicChoice {
    candIdx: number;
    destIdx: number;
    destBag: Bag;
    destSnap: BagWeightSnapshot;
    moveQty: number;
  }

  interface AppliedSimMove {
    choice: AtomicChoice;
    movedItem: PackingItem;
  }

  const cloneBagMap = (src: Map<string, PackingItem[]>): Map<string, PackingItem[]> => {
    const next = new Map<string, PackingItem[]>();
    src.forEach((items, id) => next.set(id, [...items]));
    return next;
  };

  const applyQtyReduction = (items: PackingItem[], targetId: string, qtyMoved: number): PackingItem[] => {
    const out: PackingItem[] = [];
    for (const entry of items) {
      if (entry.id !== targetId) {
        out.push(entry);
      } else {
        const curQty = typeof entry.quantity === 'number' && entry.quantity > 0 ? entry.quantity : 1;
        const left = curQty - qtyMoved;
        if (left > 0) {
          out.push({ ...entry, quantity: left });
        }
      }
    }
    return out;
  };

  for (const sourceSnapshot of bagsToLighten) {
    const sourceBag = bags.find((b) => b.id === sourceSnapshot.bagId);
    if (!sourceBag) continue;

    const sourceLimitDisplay = sourceSnapshot.displayLimit;
    const sourceLimitLbs = sourceSnapshot.limitLbs;
    const sourceVolumeCapL = sourceSnapshot.volumeCapL;
    if (sourceLimitDisplay === null && !sourceSnapshot.isOverVolume) continue;

    const isSourceCabin = sourceBag.type === 'CARRY_ON' || sourceBag.type === 'PERSONAL';

    const evaluateBagMetrics = (map: Map<string, PackingItem[]>, bagObj: Bag) => {
      const items = map.get(bagObj.id) || [];
      return {
        items,
        displayWeight: calculateBagTotalWeightInUnit({ ...bagObj, items }, weightUnit),
        lbs: calculateBagTotalWeightLbs({ ...bagObj, items }),
        volumeL: getBagVolumeBreakdown({ ...bagObj, items }).packedLiters
      };
    };

    const isSourceResolved = (map: Map<string, PackingItem[]>): boolean => {
      const m = evaluateBagMetrics(map, sourceBag);
      const individualOverWeight =
        sourceLimitDisplay !== null && m.displayWeight > sourceLimitDisplay;
      const individualOverVolume = m.volumeL > sourceVolumeCapL;
      const combinedOver =
        Boolean(combinedCabinStatus) &&
        combinedLimitDisplay !== null &&
        isSourceCabin &&
        getSimulatedCombinedCabinDisplay(map) > combinedLimitDisplay;
      return !individualOverWeight && !individualOverVolume && !combinedOver;
    };

    if (isSourceResolved(simulatedBagItems)) continue;

    const initialMetrics = evaluateBagMetrics(simulatedBagItems, sourceBag);
    const initialOverWeight =
      sourceLimitDisplay !== null && initialMetrics.displayWeight > sourceLimitDisplay;
    const initialOverVolume = initialMetrics.volumeL > sourceVolumeCapL;
    const isDualOverload = initialOverWeight && initialOverVolume;

    const candidateDestBags = snapshots
      .filter((d) => d.bagId !== sourceSnapshot.bagId)
      .sort((a, b) => {
        const aBagObj = bags.find((bag) => bag.id === a.bagId);
        const bBagObj = bags.find((bag) => bag.id === b.bagId);
        const aVolFree = aBagObj ? a.volumeCapL - evaluateBagMetrics(simulatedBagItems, aBagObj).volumeL : 0;
        const bVolFree = bBagObj ? b.volumeCapL - evaluateBagMetrics(simulatedBagItems, bBagObj).volumeL : 0;
        return bVolFree - aVolFree;
      });

    const candidateItems: SolverCandidateItem[] = [];
    for (const item of initialMetrics.items) {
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
        idx: candidateItems.length,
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

    const weightDeficitTotal =
      sourceLimitDisplay !== null ? Math.max(0, round1(initialMetrics.displayWeight - sourceLimitDisplay)) : 0;
    const volumeDeficitTotal = Math.max(0, round1(initialMetrics.volumeL - sourceVolumeCapL));
    const combinedDeficitTotal =
      combinedCabinStatus && combinedLimitDisplay !== null && isSourceCabin
        ? Math.max(0, round1(getSimulatedCombinedCabinDisplay(simulatedBagItems) - combinedLimitDisplay))
        : 0;
    const effectiveWeightTarget = Math.max(weightDeficitTotal, combinedDeficitTotal);

    // Order candidates to inspect the highest multi-constraint contributors first
    candidateItems.sort((a, b) => {
      const scoreA =
        (effectiveWeightTarget > 0 ? a.weightDisplay / effectiveWeightTarget : 0) +
        (volumeDeficitTotal > 0 ? a.volumeL / volumeDeficitTotal : 0);
      const scoreB =
        (effectiveWeightTarget > 0 ? b.weightDisplay / effectiveWeightTarget : 0) +
        (volumeDeficitTotal > 0 ? b.volumeL / volumeDeficitTotal : 0);
      if (Math.abs(scoreB - scoreA) > 1e-6) return scoreB - scoreA;
      return b.weightDisplay + b.volumeL - (a.weightDisplay + a.volumeL);
    });
    candidateItems.forEach((c, i) => {
      c.idx = i;
    });

    const isDestinationLegalForItem = (cand: SolverCandidateItem, destBag: Bag): boolean => {
      const isDestCabin = destBag.type === 'CARRY_ON' || destBag.type === 'PERSONAL';
      if (combinedCabinStatus && isSourceCabin && isDestCabin) {
        blockerStats.blockedCombinedCount++;
        return false;
      }
      if (isDestCabin) {
        const liquidCheck = scanItemForLiquids(cand.item.name, destBag.type, 'INTL', effectiveLang);
        if (liquidCheck.status === 'NON_COMPLIANT') {
          blockerStats.blockedLiquidCount++;
          return false;
        }
      }
      if (destBag.type === 'CHECKED' && cand.isEssential) {
        blockerStats.blockedEssentialCount++;
        return false;
      }
      return true;
    };

    const canFitOneMoreMove = (
      map: Map<string, PackingItem[]>,
      cand: SolverCandidateItem,
      destBag: Bag,
      destSnap: BagWeightSnapshot,
      moveQty: number
    ): { ok: boolean; nextMap?: Map<string, PackingItem[]>; movedItem?: PackingItem } => {
      if (moveQty < 1 || moveQty > cand.quantity) return { ok: false };
      const curDest = evaluateBagMetrics(map, destBag);
      const curCombined = getSimulatedCombinedCabinDisplay(map);
      const isDestCabin = destBag.type === 'CARRY_ON' || destBag.type === 'PERSONAL';

      const movedItem: PackingItem =
        moveQty === cand.originalQuantity ? cand.item : { ...cand.item, quantity: moveQty };
      const nextDestItems = [...curDest.items, movedItem];
      const nextDestDisplay = calculateBagTotalWeightInUnit(
        { ...destBag, items: nextDestItems },
        weightUnit
      );
      const nextDestVolumeL = getBagVolumeBreakdown({
        ...destBag,
        items: nextDestItems
      }).packedLiters;

      if (destSnap.displayLimit !== null && nextDestDisplay > destSnap.displayLimit) {
        blockerStats.blockedDestWeightCount++;
        return { ok: false };
      }
      if (nextDestVolumeL > destSnap.volumeCapL) {
        blockerStats.blockedDestVolumeCount++;
        return { ok: false };
      }
      if (combinedCabinStatus && combinedLimitDisplay !== null && !isSourceCabin && isDestCabin) {
        const deltaDisplay = round1(nextDestDisplay - curDest.displayWeight);
        if (round1(curCombined + deltaDisplay) > combinedLimitDisplay) {
          blockerStats.blockedCombinedCount++;
          return { ok: false };
        }
      }

      const nextMap = cloneBagMap(map);
      const curSourceItems = nextMap.get(sourceBag.id) || [];
      nextMap.set(sourceBag.id, applyQtyReduction(curSourceItems, cand.item.id, moveQty));
      nextMap.set(destBag.id, nextDestItems);
      return { ok: true, nextMap, movedItem };
    };

    const getCandidateQuantities = (cand: SolverCandidateItem, maxFit: number): number[] => {
      if (maxFit <= 0) return [];
      const qSet = new Set<number>();
      if (maxFit <= 4) {
        for (let q = maxFit; q >= 1; q--) qSet.add(q);
      } else {
        qSet.add(maxFit);
        const unitWeightDisp = Math.max(0.1, cand.unitWeightDisplay);
        const unitVol = Math.max(0.1, cand.unitVolumeL);
        if (effectiveWeightTarget > 0) {
          const needW = Math.min(maxFit, Math.max(1, Math.ceil(effectiveWeightTarget / unitWeightDisp)));
          qSet.add(needW);
        }
        if (volumeDeficitTotal > 0) {
          const needV = Math.min(maxFit, Math.max(1, Math.ceil(volumeDeficitTotal / unitVol)));
          qSet.add(needV);
        }
        qSet.add(Math.ceil(maxFit / 2));
        qSet.add(1);
      }
      return Array.from(qSet).sort((a, b) => b - a);
    };

    // Precompute legal destination objects & optimistic remaining capacity bounds
    const legalDestsPerCand: Array<Array<{ destIdx: number; destBag: Bag; destSnap: BagWeightSnapshot }>> =
      candidateItems.map((cand) => {
        const list: Array<{ destIdx: number; destBag: Bag; destSnap: BagWeightSnapshot }> = [];
        candidateDestBags.forEach((destSnap, destIdx) => {
          const destBag = bags.find((b) => b.id === destSnap.bagId);
          if (!destBag) return;
          if (isDestinationLegalForItem(cand, destBag)) {
            list.push({ destIdx, destBag, destSnap });
          }
        });
        return list;
      });

    // Suffix arrays for branch-and-bound pruning
    const suffixMaxWeight: number[] = new Array(candidateItems.length + 1).fill(0);
    const suffixMaxVolume: number[] = new Array(candidateItems.length + 1).fill(0);
    for (let i = candidateItems.length - 1; i >= 0; i--) {
      const movable = legalDestsPerCand[i].length > 0;
      suffixMaxWeight[i] = round1(suffixMaxWeight[i + 1] + (movable ? candidateItems[i].weightDisplay : 0));
      suffixMaxVolume[i] = round1(suffixMaxVolume[i + 1] + (movable ? candidateItems[i].volumeL : 0));
    }

    const scorePlan = (plan: AppliedSimMove[], finalMap: Map<string, PackingItem[]>): number => {
      let minHeadroomPct = 100;
      for (const destSnap of candidateDestBags) {
        const destBag = bags.find((b) => b.id === destSnap.bagId);
        if (!destBag) continue;
        const m = evaluateBagMetrics(finalMap, destBag);
        if (destSnap.displayLimit !== null && destSnap.displayLimit > 0) {
          const wPct = ((destSnap.displayLimit - m.displayWeight) / destSnap.displayLimit) * 100;
          minHeadroomPct = Math.min(minHeadroomPct, wPct);
        }
        if (destSnap.volumeCapL > 0) {
          const vPct = ((destSnap.volumeCapL - m.volumeL) / destSnap.volumeCapL) * 100;
          minHeadroomPct = Math.min(minHeadroomPct, vPct);
        }
      }
      const wholeStackBonus = plan.reduce(
        (acc, step) => acc + (step.choice.moveQty === candidateItems[step.choice.candIdx].originalQuantity ? 2 : 0),
        0
      );
      return minHeadroomPct + wholeStackBonus;
    };

    // Pass 1: Bounded Iterative Deepening DFS for minimum number of moves solving BOTH weight + volume caps
    let winningPlan: AppliedSimMove[] | null = null;
    const maxSearchDepth = Math.min(5, candidateItems.length);
    const NODE_BUDGET = 2800;
    let nodesVisited = 0;

    for (let targetDepth = 1; targetDepth <= maxSearchDepth; targetDepth++) {
      let bestAtDepth: { plan: AppliedSimMove[]; score: number } | null = null;

      const dfs = (
        startCandIdx: number,
        remainingDepth: number,
        curMap: Map<string, PackingItem[]>,
        usedCandIds: Set<number>,
        accPlan: AppliedSimMove[]
      ) => {
        if (nodesVisited >= NODE_BUDGET) return;
        nodesVisited++;

        if (isSourceResolved(curMap)) {
          const sc = scorePlan(accPlan, curMap);
          if (!bestAtDepth || sc > bestAtDepth.score) {
            bestAtDepth = { plan: [...accPlan], score: sc };
          }
          return;
        }

        if (remainingDepth === 0 || startCandIdx >= candidateItems.length) return;

        // Optimistic pruning: if even moving every remaining movable item can't resolve weight or volume, stop branch
        const curSrc = evaluateBagMetrics(curMap, sourceBag);
        const remWeightDef =
          sourceLimitDisplay !== null ? Math.max(0, round1(curSrc.displayWeight - sourceLimitDisplay)) : 0;
        const remVolDef = Math.max(0, round1(curSrc.volumeL - sourceVolumeCapL));
        const remCombinedDef =
          combinedCabinStatus && combinedLimitDisplay !== null && isSourceCabin
            ? Math.max(0, round1(getSimulatedCombinedCabinDisplay(curMap) - combinedLimitDisplay))
            : 0;
        if (
          Math.max(remWeightDef, remCombinedDef) > suffixMaxWeight[startCandIdx] + 0.25 ||
          remVolDef > suffixMaxVolume[startCandIdx] + 0.25
        ) {
          return;
        }

        for (let ci = startCandIdx; ci < candidateItems.length; ci++) {
          if (nodesVisited >= NODE_BUDGET) break;
          if (usedCandIds.has(ci)) continue;
          const cand = candidateItems[ci];
          const legalDests = legalDestsPerCand[ci];
          if (legalDests.length === 0) continue;

          for (const { destIdx, destBag, destSnap } of legalDests) {
            if (nodesVisited >= NODE_BUDGET) break;
            // Compute max single-step qty that fits right now
            const curDest = evaluateBagMetrics(curMap, destBag);
            const isDestCabin = destBag.type === 'CARRY_ON' || destBag.type === 'PERSONAL';
            const stepWeightUnit = Math.max(0.1, cand.unitWeightDisplay);
            const stepVolUnit = Math.max(0.1, cand.unitVolumeL);
            let maxFit = cand.quantity;
            if (destSnap.displayLimit !== null) {
              maxFit = Math.min(
                maxFit,
                Math.floor((destSnap.displayLimit - curDest.displayWeight + 1e-6) / stepWeightUnit)
              );
            }
            maxFit = Math.min(
              maxFit,
              Math.floor((destSnap.volumeCapL - curDest.volumeL + 1e-6) / stepVolUnit)
            );
            if (combinedCabinStatus && combinedLimitDisplay !== null && !isSourceCabin && isDestCabin) {
              maxFit = Math.min(
                maxFit,
                Math.floor((combinedLimitDisplay - getSimulatedCombinedCabinDisplay(curMap) + 1e-6) / stepWeightUnit)
              );
            }
            if (maxFit < 1) {
              // Track accurate blocker when checking root level
              if (accPlan.length === 0) {
                canFitOneMoreMove(curMap, cand, destBag, destSnap, 1);
              }
              continue;
            }

            const qtys = getCandidateQuantities(cand, maxFit);
            for (const q of qtys) {
              if (nodesVisited >= NODE_BUDGET) break;
              const sim = canFitOneMoreMove(curMap, cand, destBag, destSnap, q);
              if (!sim.ok || !sim.nextMap || !sim.movedItem) continue;

              usedCandIds.add(ci);
              accPlan.push({
                choice: { candIdx: ci, destIdx, destBag, destSnap, moveQty: q },
                movedItem: sim.movedItem
              });
              dfs(ci + 1, remainingDepth - 1, sim.nextMap, usedCandIds, accPlan);
              accPlan.pop();
              usedCandIds.delete(ci);
            }
          }
        }
      };

      dfs(0, targetDepth, simulatedBagItems, new Set<number>(), []);
      if (bestAtDepth) {
        winningPlan = (bestAtDepth as { plan: AppliedSimMove[]; score: number }).plan;
        break;
      }
      if (nodesVisited >= NODE_BUDGET) break;
    }

    // Pass 2: Heuristic Multi-Objective Search (handles >5 moves or evaluates partial relief when no full solution exists)
    if (!winningPlan) {
      let workMap = cloneBagMap(simulatedBagItems);
      const workRemainingQty = candidateItems.map((c) => c.quantity);
      const greedyPlan: AppliedSimMove[] = [];

      while (!isSourceResolved(workMap)) {
        const curSrc = evaluateBagMetrics(workMap, sourceBag);
        const remW =
          sourceLimitDisplay !== null ? Math.max(0, round1(curSrc.displayWeight - sourceLimitDisplay)) : 0;
        const remV = Math.max(0, round1(curSrc.volumeL - sourceVolumeCapL));
        const remC =
          combinedCabinStatus && combinedLimitDisplay !== null && isSourceCabin
            ? Math.max(0, round1(getSimulatedCombinedCabinDisplay(workMap) - combinedLimitDisplay))
            : 0;
        const wNeed = Math.max(remW, remC);

        let bestStep: {
          score: number;
          planEntry: AppliedSimMove;
          nextMap: Map<string, PackingItem[]>;
        } | null = null;

        for (let ci = 0; ci < candidateItems.length; ci++) {
          const availQty = workRemainingQty[ci];
          if (availQty <= 0) continue;
          const cand = candidateItems[ci];
          for (const { destIdx, destBag, destSnap } of legalDestsPerCand[ci]) {
            const curDest = evaluateBagMetrics(workMap, destBag);
            const isDestCabin = destBag.type === 'CARRY_ON' || destBag.type === 'PERSONAL';
            const stepWeightUnit = Math.max(0.1, cand.unitWeightDisplay);
            const stepVolUnit = Math.max(0.1, cand.unitVolumeL);

            let maxFit = availQty;
            if (destSnap.displayLimit !== null) {
              maxFit = Math.min(
                maxFit,
                Math.floor((destSnap.displayLimit - curDest.displayWeight + 1e-6) / stepWeightUnit)
              );
            }
            maxFit = Math.min(
              maxFit,
              Math.floor((destSnap.volumeCapL - curDest.volumeL + 1e-6) / stepVolUnit)
            );
            if (combinedCabinStatus && combinedLimitDisplay !== null && !isSourceCabin && isDestCabin) {
              maxFit = Math.min(
                maxFit,
                Math.floor((combinedLimitDisplay - getSimulatedCombinedCabinDisplay(workMap) + 1e-6) / stepWeightUnit)
              );
            }
            if (maxFit < 1) {
              canFitOneMoreMove(workMap, { ...cand, quantity: availQty }, destBag, destSnap, 1);
              continue;
            }

            const neededQtyW = wNeed > 0 ? Math.min(maxFit, Math.ceil(wNeed / stepWeightUnit)) : 0;
            const neededQtyV = remV > 0 ? Math.min(maxFit, Math.ceil(remV / stepVolUnit)) : 0;
            const targetQty = Math.min(maxFit, Math.max(1, neededQtyW, neededQtyV));

            let chosenQty = targetQty;
            let sim = canFitOneMoreMove(workMap, { ...cand, quantity: availQty }, destBag, destSnap, chosenQty);
            while (!sim.ok && chosenQty > 1) {
              chosenQty -= 1;
              sim = canFitOneMoreMove(workMap, { ...cand, quantity: availQty }, destBag, destSnap, chosenQty);
            }
            if (!sim.ok || !sim.nextMap || !sim.movedItem) continue;

            const nextSrc = evaluateBagMetrics(sim.nextMap, sourceBag);
            const nextRemW =
              sourceLimitDisplay !== null ? Math.max(0, round1(nextSrc.displayWeight - sourceLimitDisplay)) : 0;
            const nextRemV = Math.max(0, round1(nextSrc.volumeL - sourceVolumeCapL));
            const wRelieved = Math.min(wNeed, Math.max(0, round1(curSrc.displayWeight - nextSrc.displayWeight)));
            const vRelieved = Math.min(remV, Math.max(0, round1(curSrc.volumeL - nextSrc.volumeL)));
            const destVolHeadroom = destSnap.volumeCapL - evaluateBagMetrics(sim.nextMap, destBag).volumeL;

            const stepScore =
              (wNeed > 0 ? (wRelieved / wNeed) * 100 : 0) +
              (remV > 0 ? (vRelieved / remV) * 100 : 0) +
              (nextRemW === 0 && nextRemV === 0 ? 150 : 0) +
              Math.min(20, Math.max(0, destVolHeadroom));

            if (!bestStep || stepScore > bestStep.score) {
              bestStep = {
                score: stepScore,
                planEntry: {
                  choice: { candIdx: ci, destIdx, destBag, destSnap, moveQty: chosenQty },
                  movedItem: sim.movedItem
                },
                nextMap: sim.nextMap
              };
            }
          }
        }

        if (!bestStep) break;
        workMap = bestStep.nextMap;
        workRemainingQty[bestStep.planEntry.choice.candIdx] -= bestStep.planEntry.choice.moveQty;
        greedyPlan.push(bestStep.planEntry);
      }

      const resolvedBothInGreedy = isSourceResolved(workMap);
      if (resolvedBothInGreedy) {
        winningPlan = greedyPlan;
      } else if (isDualOverload) {
        // When a bag is BOTH overweight AND over-volume and NO safe combination stays within destination caps + rules
        // to resolve both caps, do not leave the bag over either limit with partial futile suggestions.
        winningPlan = null;
        blockerStats.hadDualOverloadUnresolved = true;
      } else if (greedyPlan.length > 0) {
        // Single-constraint overload with valid partial headroom (e.g. partial Checked headroom reducing fee exposure)
        winningPlan = greedyPlan;
      }
    }

    if (!winningPlan || winningPlan.length === 0) {
      continue;
    }

    // Materialize winningPlan into SuggestedMove records while advancing simulatedBagItems sequentially
    for (const step of winningPlan) {
      const cand = candidateItems[step.choice.candIdx];
      const destBag = step.choice.destBag;
      const destSnap = step.choice.destSnap;
      const moveQty = step.choice.moveQty;

      const curSource = evaluateBagMetrics(simulatedBagItems, sourceBag);
      const curDest = evaluateBagMetrics(simulatedBagItems, destBag);

      const nextSourceItems = applyQtyReduction(curSource.items, cand.item.id, moveQty);
      const nextDestItems = [...curDest.items, step.movedItem];

      const nextSourceDisplay = calculateBagTotalWeightInUnit(
        { ...sourceBag, items: nextSourceItems },
        weightUnit
      );
      const nextSourceLbs = calculateBagTotalWeightLbs({
        ...sourceBag,
        items: nextSourceItems
      });
      const nextSourceVolumeL = getBagVolumeBreakdown({
        ...sourceBag,
        items: nextSourceItems
      }).packedLiters;

      const nextDestDisplay = calculateBagTotalWeightInUnit(
        { ...destBag, items: nextDestItems },
        weightUnit
      );
      const nextDestLbs = calculateBagTotalWeightLbs({
        ...destBag,
        items: nextDestItems
      });
      const nextDestVolumeL = getBagVolumeBreakdown({
        ...destBag,
        items: nextDestItems
      }).packedLiters;

      const movedWeightLbs = round1(moveQty * cand.unitWeightLbs);
      const unitWeightDisplay = round1(
        weightUnit === 'KG' ? cand.unitWeightLbs * LBS_TO_KG : cand.unitWeightLbs
      );
      const movedWeightDisplay = round1(moveQty * unitWeightDisplay);
      const movedVolumeL = round1(moveQty * cand.unitVolumeL);

      const displayName =
        moveQty < cand.originalQuantity
          ? isFr
            ? `${moveQty} sur ${cand.originalQuantity} ${cand.item.name}`
            : isZh
              ? `${moveQty}/${cand.originalQuantity} ${cand.item.name}`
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
        sourceBeforeLbs: curSource.lbs,
        sourceAfterLbs: nextSourceLbs,
        sourceLimitLbs,
        sourceBeforeDisplay: curSource.displayWeight,
        sourceAfterDisplay: nextSourceDisplay,
        sourceLimitDisplay,
        sourceBeforeVolumeL: curSource.volumeL,
        sourceAfterVolumeL: nextSourceVolumeL,
        sourceVolumeCapL,
        destBagId: destBag.id,
        destBagLabel: destBag.label,
        destBagType: destBag.type,
        destBeforeLbs: curDest.lbs,
        destAfterLbs: nextDestLbs,
        destLimitLbs: destSnap.limitLbs,
        destBeforeDisplay: curDest.displayWeight,
        destAfterDisplay: nextDestDisplay,
        destLimitDisplay: destSnap.displayLimit,
        destBeforeVolumeL: curDest.volumeL,
        destAfterVolumeL: nextDestVolumeL,
        destVolumeCapL: destSnap.volumeCapL,
        isEssential: cand.isEssential
      });

      cand.quantity -= moveQty;
      cand.weightLbs = round1(cand.quantity * cand.unitWeightLbs);
      cand.weightDisplay = round1(cand.quantity * unitWeightDisplay);
      cand.volumeL = round1(cand.quantity * cand.unitVolumeL);
      simulatedBagItems.set(sourceBag.id, nextSourceItems);
      simulatedBagItems.set(destBag.id, nextDestItems);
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
        : isZh
          ? `${combinedCabinStatus.policy.airlineLabel} 对随身行李与个人物品合并执行 22 lb（10 kg）总重上限。仅在这两个客舱包之间挪动物品无法降低总重——请加购托运行李或精简物品。`
          : `${combinedCabinStatus.policy.airlineLabel} enforces one combined 22 lbs (10 kg) cap across Carry-On + Personal Item. Moving items between cabin bags cannot lower the combined weight — add a Checked Bag or remove items.`;
    } else if (hasOnlyEssentialsLeft) {
      noSafeMoveReason = isFr
        ? 'Les articles restants en excédent incluent des documents essentiels ou des médicaments qui ne doivent pas être mis en bagage enregistré.'
        : isZh
          ? '其余超重物品包含核心证件或日常处方药物，严禁移入托运行李箱。'
          : 'Remaining overweight items include essential documents or medications that cannot be placed into checked luggage.';
    } else if (blockerStats.hadDualOverloadUnresolved) {
      const ruleNotesFr: string[] = [];
      const ruleNotesZh: string[] = [];
      const ruleNotesEn: string[] = [];
      if (blockerStats.blockedDestWeightCount > 0 || blockerStats.blockedDestVolumeCount > 0) {
        ruleNotesFr.push('les autres bagages n’ont pas assez de marge de poids et de volume en litres');
        ruleNotesZh.push('目标行李剩余重量及容积（升）余量不足');
        ruleNotesEn.push('destination bags lack enough remaining weight and litre volume headroom');
      }
      if (blockerStats.blockedEssentialCount > 0) {
        ruleNotesFr.push('certains articles essentiels ou électroniques doivent rester en cabine');
        ruleNotesZh.push('证件、药品或精密电子设备必须留在随身客舱行李内');
        ruleNotesEn.push('essential or electronic items must stay in the cabin');
      }
      if (blockerStats.blockedLiquidCount > 0) {
        ruleNotesFr.push('les liquides de plus de 100 mL sont interdits en cabine');
        ruleNotesZh.push('超过 100 mL 的液体不得转入随身客舱行李');
        ruleNotesEn.push('liquids over 100 mL (3.4 fl oz) are restricted from cabin bags');
      }
      const joinedFr = ruleNotesFr.length > 0 ? ` : ${ruleNotesFr.join(', ')}` : '';
      const joinedZh = ruleNotesZh.length > 0 ? `：${ruleNotesZh.join('、')}` : '';
      const joinedEn = ruleNotesEn.length > 0 ? `: ${ruleNotesEn.join(', ')}` : '';
      noSafeMoveReason = isFr
        ? `Aucune combinaison sécuritaire ne permet de respecter simultanément les plafonds de poids et de volume des bagages sans dépasser les limites de destination${joinedFr}. Retirez un article ou réorganisez manuellement.`
        : isZh
          ? `未找到同时满足重量上限与体积容量且不违反安全规定的安全转移方案${joinedZh}。请精简部分物品或手动调整装箱。`
          : `No safe move combination resolves both weight and volume limits within destination caps and travel rules${joinedEn}. Remove an item or repack manually.`;
    } else if (
      blockerStats.blockedLiquidCount > 0 &&
      blockerStats.blockedDestWeightCount === 0 &&
      blockerStats.blockedDestVolumeCount === 0
    ) {
      noSafeMoveReason = isFr
        ? 'Les articles excédentaires comprennent des liquides de plus de 100 mL (3,4 oz) qui ne peuvent pas être transférés vers les bagages de cabine selon les règles TSA / ACSTA.'
        : isZh
          ? '超载物品包含超过 100 mL（3.4 fl oz）的大瓶液体，依据 TSA / CATSA 液体规则无法移入随身行李。'
          : 'Overload items include liquids over 100 mL (3.4 fl oz) that cannot be moved into cabin bags under TSA/CATSA liquids rules.';
    } else if (blockerStats.blockedDestVolumeCount > 0 || blockerStats.blockedDestWeightCount > 0) {
      const capsFr = [
        blockerStats.blockedDestWeightCount > 0 ? 'poids' : '',
        blockerStats.blockedDestVolumeCount > 0 ? 'volume (L)' : ''
      ]
        .filter(Boolean)
        .join(' et ');
      const capsZh = [
        blockerStats.blockedDestWeightCount > 0 ? '重量' : '',
        blockerStats.blockedDestVolumeCount > 0 ? '体积（L）' : ''
      ]
        .filter(Boolean)
        .join('与');
      const capsEn = [
        blockerStats.blockedDestWeightCount > 0 ? 'weight' : '',
        blockerStats.blockedDestVolumeCount > 0 ? 'volume (L)' : ''
      ]
        .filter(Boolean)
        .join(' and ');
      noSafeMoveReason = isFr
        ? `Aucun déplacement sécuritaire trouvé : les bagages de destination atteignent déjà leur capacité de ${capsFr}${blockerStats.blockedEssentialCount > 0 ? ', ou les articles restants sont protégés en cabine' : ''}${blockerStats.blockedLiquidCount > 0 ? ' (et les liquides > 100 mL restent exclus de la cabine)' : ''}.`
        : isZh
          ? `未找到安全转移方案：目标行李箱已接近${capsZh}上限${blockerStats.blockedEssentialCount > 0 ? '，或其余物品为须留在客舱的重要物品' : ''}${blockerStats.blockedLiquidCount > 0 ? '（且 >100 mL 液体无法放入随身行李）' : ''}。`
          : `No safe move found: destination bags lack sufficient ${capsEn} headroom${blockerStats.blockedEssentialCount > 0 ? ', or remaining items are protected cabin essentials' : ''}${blockerStats.blockedLiquidCount > 0 ? ' (and >100 mL liquids cannot enter cabin bags)' : ''}.`;
    } else if (blockerStats.blockedCombinedCount > 0) {
      noSafeMoveReason = isFr
        ? 'La limite combinée en cabine (22 lb / 10 kg) empêche de transférer davantage de poids vers les bagages de cabine.'
        : isZh
          ? '客舱合并限重（22 lb / 10 kg）导致无法向随身行李及个人物品继续转入重量。'
          : 'Combined cabin weight limit (22 lbs / 10 kg) prevents shifting additional weight into cabin luggage.';
    } else {
      noSafeMoveReason = isFr
        ? 'Aucun déplacement sécuritaire ne permet de réduire les excédents sans enfreindre les limites de poids, de volume ou de sécurité.'
        : isZh
          ? '未找到可在不违反重量限制、容积上限及安检规定前提下削减超载的安全方案。'
          : 'No safe item move can reduce bag excesses without violating weight limits, volume capacity, or safety rules.';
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

