import { AppLang } from '../i18n/config';

export type OutfitLadderTier = '3-2-1' | '3-3-3' | '5-4-3-2-1';
export type OutfitTripType = 'casual' | 'business' | 'warm' | 'cool';

export interface OutfitLadderInput {
  nights: number;
  hasLaundry: boolean;
  tripType: OutfitTripType;
}

export interface OutfitCounts {
  tops: number;
  bottoms: number;
  layers: number;
  shoes: number;
  extraSets: number;
  underwearAndSocks: number;
}

export interface OutfitRotationDay {
  dayNumber: number;
  topId: string;
  bottomId: string;
  layerId: string | null;
}

export interface OutfitLadderResult {
  tier: OutfitLadderTier;
  tierLabel: string;
  nights: number;
  hasLaundry: boolean;
  tripType: OutfitTripType;
  baseCounts: OutfitCounts;
  counts: OutfitCounts;
  combinationsCount: number;
  totalGarments: number;
  estimatedWeightLbs: number;
  estimatedVolumeLiters: number;
  laundrySavedPieces: number;
  laundrySavedWeightLbs: number;
  laundrySavedVolumeLiters: number;
  getSummaryAnswer: (lang: AppLang) => string;
  getLaundryExplanation: (lang: AppLang) => string;
  getTripTypeNote: (lang: AppLang) => string;
}

export const OUTFIT_ITEM_UNIT_WEIGHTS_LBS = {
  top: 0.45,
  bottom: 1.0,
  layer: 1.15,
  shoes: 1.9,
  extraSet: 0.8,
  underwearAndSocksPair: 0.25
} as const;

export const OUTFIT_ITEM_UNIT_VOLUMES_L = {
  top: 1.2,
  bottom: 1.8,
  layer: 2.2,
  shoes: 3.5,
  extraSet: 1.2,
  underwearAndSocksPair: 0.3
} as const;

export interface TravelDayWornOptions {
  bottom: boolean;
  layer: boolean;
  shoes: boolean;
}

export type OutfitPackMode = 'CARRY_ON_ONLY' | 'CARRY_ON_PLUS_CHECKED';
export type ExtrasAllowanceLiters = 0 | 5 | 10;

export const EXTRAS_ALLOWANCE_WEIGHT_LBS: Record<ExtrasAllowanceLiters, number> = {
  0: 0,
  5: 2.0,
  10: 4.0
};

export interface OutfitPackSummary {
  totalWeightLbs: number;
  wornWeightLbs: number;
  packedWeightLbs: number;
  totalVolumeL: number;
  wornVolumeL: number;
  packedVolumeL: number;
}

export interface TwoBagSplitBagSummary {
  capacityL: number;
  tareLbs: number;
  wardrobeVolumeL: number;
  extrasVolumeL: number;
  packedVolumeL: number;
  remainingVolumeL: number;
  overVolumeL: number;
  fillPct: number;
  contentsWeightLbs: number;
  grossWeightLbs: number;
  topCount: number;
  bottomCount: number;
  layerCount: number;
  shoesCount: number;
  extraSetCount: number;
  underwearCount: number;
}

export interface TwoBagSplitResult {
  carryOn: TwoBagSplitBagSummary;
  checked: TwoBagSplitBagSummary;
  combinedPackedVolumeL: number;
  combinedCapacityL: number;
  combinedContentsWeightLbs: number;
}

function round1(val: number): number {
  const rounded = Math.round((val + (val >= 0 ? 1e-9 : -1e-9)) * 10) / 10;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function clampNights(nights: number): number {
  if (!Number.isFinite(nights)) return 3;
  return Math.max(1, Math.min(30, Math.round(nights)));
}

export function getLadderTierForNights(nights: number): OutfitLadderTier {
  const n = clampNights(nights);
  if (n <= 3) return '3-2-1';
  if (n <= 5) return '3-3-3';
  return '5-4-3-2-1';
}

export function estimateOutfitCountsWeightLbs(counts: OutfitCounts): number {
  const total =
    counts.tops * OUTFIT_ITEM_UNIT_WEIGHTS_LBS.top +
    counts.bottoms * OUTFIT_ITEM_UNIT_WEIGHTS_LBS.bottom +
    counts.layers * OUTFIT_ITEM_UNIT_WEIGHTS_LBS.layer +
    counts.shoes * OUTFIT_ITEM_UNIT_WEIGHTS_LBS.shoes +
    counts.extraSets * OUTFIT_ITEM_UNIT_WEIGHTS_LBS.extraSet +
    counts.underwearAndSocks * OUTFIT_ITEM_UNIT_WEIGHTS_LBS.underwearAndSocksPair;
  return round1(total);
}

export function estimateOutfitCountsVolumeLiters(counts: OutfitCounts): number {
  const lineTotals = [
    round1(counts.tops * OUTFIT_ITEM_UNIT_VOLUMES_L.top),
    round1(counts.bottoms * OUTFIT_ITEM_UNIT_VOLUMES_L.bottom),
    round1(counts.layers * OUTFIT_ITEM_UNIT_VOLUMES_L.layer),
    round1(counts.shoes * OUTFIT_ITEM_UNIT_VOLUMES_L.shoes),
    round1(counts.extraSets * OUTFIT_ITEM_UNIT_VOLUMES_L.extraSet),
    round1(counts.underwearAndSocks * OUTFIT_ITEM_UNIT_VOLUMES_L.underwearAndSocksPair)
  ];
  return round1(lineTotals.reduce((acc, v) => acc + v, 0));
}

export function computeOutfitTravelDayPackSummary(
  counts: OutfitCounts,
  worn: TravelDayWornOptions = { bottom: true, layer: true, shoes: true }
): OutfitPackSummary {
  const packedCounts: OutfitCounts = {
    ...counts,
    bottoms: worn.bottom && counts.bottoms > 0 ? counts.bottoms - 1 : counts.bottoms,
    layers: worn.layer && counts.layers > 0 ? counts.layers - 1 : counts.layers,
    shoes: worn.shoes && counts.shoes > 0 ? counts.shoes - 1 : counts.shoes
  };
  const totalWeightLbs = estimateOutfitCountsWeightLbs(counts);
  const packedWeightLbs = estimateOutfitCountsWeightLbs(packedCounts);
  const wornWeightLbs = Math.max(0, round1(totalWeightLbs - packedWeightLbs));

  const totalVolumeL = estimateOutfitCountsVolumeLiters(counts);
  const packedVolumeL = estimateOutfitCountsVolumeLiters(packedCounts);
  const wornVolumeL = Math.max(0, round1(totalVolumeL - packedVolumeL));

  return {
    totalWeightLbs,
    wornWeightLbs,
    packedWeightLbs,
    totalVolumeL,
    wornVolumeL,
    packedVolumeL
  };
}

export function computeTwoBagSplitSummary(
  counts: OutfitCounts,
  worn: TravelDayWornOptions,
  carryOnCapL: number,
  carryOnTareLbs: number,
  checkedCapL: number,
  checkedTareLbs: number,
  extrasLiters: ExtrasAllowanceLiters = 0
): TwoBagSplitResult {
  const packedCounts: OutfitCounts = {
    tops: counts.tops,
    bottoms: worn.bottom && counts.bottoms > 0 ? counts.bottoms - 1 : counts.bottoms,
    layers: worn.layer && counts.layers > 0 ? counts.layers - 1 : counts.layers,
    shoes: worn.shoes && counts.shoes > 0 ? counts.shoes - 1 : counts.shoes,
    extraSets: counts.extraSets,
    underwearAndSocks: counts.underwearAndSocks
  };

  // Keep day-1 spare outfit + essentials in Carry-On; bulkier items + rest go into Checked
  const carryTops = Math.min(1, packedCounts.tops);
  const carryBottoms = 0;
  const carryLayers = Math.min(1, packedCounts.layers);
  const carryShoes = 0;
  const carryExtraSets = 0;
  const carryUnderwear = Math.min(2, packedCounts.underwearAndSocks);

  const carryCounts: OutfitCounts = {
    tops: carryTops,
    bottoms: carryBottoms,
    layers: carryLayers,
    shoes: carryShoes,
    extraSets: carryExtraSets,
    underwearAndSocks: carryUnderwear
  };

  const checkedCounts: OutfitCounts = {
    tops: Math.max(0, packedCounts.tops - carryTops),
    bottoms: Math.max(0, packedCounts.bottoms - carryBottoms),
    layers: Math.max(0, packedCounts.layers - carryLayers),
    shoes: Math.max(0, packedCounts.shoes - carryShoes),
    extraSets: Math.max(0, packedCounts.extraSets - carryExtraSets),
    underwearAndSocks: Math.max(0, packedCounts.underwearAndSocks - carryUnderwear)
  };

  const carryExtrasL = Math.min(extrasLiters, 5);
  const checkedExtrasL = Math.max(0, extrasLiters - carryExtrasL);
  const totalExtrasWeightLbs = EXTRAS_ALLOWANCE_WEIGHT_LBS[extrasLiters] || 0;
  const carryExtrasWeightLbs = extrasLiters > 0 ? round1(totalExtrasWeightLbs * (carryExtrasL / extrasLiters)) : 0;
  const checkedExtrasWeightLbs = round1(totalExtrasWeightLbs - carryExtrasWeightLbs);

  const carryWardrobeL = estimateOutfitCountsVolumeLiters(carryCounts);
  const carryWardrobeWeightLbs = estimateOutfitCountsWeightLbs(carryCounts);
  const carryPackedL = round1(carryWardrobeL + carryExtrasL);
  const carryContentsLbs = round1(carryWardrobeWeightLbs + carryExtrasWeightLbs);

  const checkedWardrobeL = estimateOutfitCountsVolumeLiters(checkedCounts);
  const checkedWardrobeWeightLbs = estimateOutfitCountsWeightLbs(checkedCounts);
  const checkedPackedL = round1(checkedWardrobeL + checkedExtrasL);
  const checkedContentsLbs = round1(checkedWardrobeWeightLbs + checkedExtrasWeightLbs);

  return {
    carryOn: {
      capacityL: carryOnCapL,
      tareLbs: carryOnTareLbs,
      wardrobeVolumeL: carryWardrobeL,
      extrasVolumeL: carryExtrasL,
      packedVolumeL: carryPackedL,
      remainingVolumeL: Math.max(0, round1(carryOnCapL - carryPackedL)),
      overVolumeL: Math.max(0, round1(carryPackedL - carryOnCapL)),
      fillPct: carryOnCapL > 0 ? Math.round((carryPackedL / carryOnCapL) * 100) : 0,
      contentsWeightLbs: carryContentsLbs,
      grossWeightLbs: round1(carryOnTareLbs + carryContentsLbs),
      topCount: carryCounts.tops,
      bottomCount: carryCounts.bottoms,
      layerCount: carryCounts.layers,
      shoesCount: carryCounts.shoes,
      extraSetCount: carryCounts.extraSets,
      underwearCount: carryCounts.underwearAndSocks
    },
    checked: {
      capacityL: checkedCapL,
      tareLbs: checkedTareLbs,
      wardrobeVolumeL: checkedWardrobeL,
      extrasVolumeL: checkedExtrasL,
      packedVolumeL: checkedPackedL,
      remainingVolumeL: Math.max(0, round1(checkedCapL - checkedPackedL)),
      overVolumeL: Math.max(0, round1(checkedPackedL - checkedCapL)),
      fillPct: checkedCapL > 0 ? Math.round((checkedPackedL / checkedCapL) * 100) : 0,
      contentsWeightLbs: checkedContentsLbs,
      grossWeightLbs: round1(checkedTareLbs + checkedContentsLbs),
      topCount: checkedCounts.tops,
      bottomCount: checkedCounts.bottoms,
      layerCount: checkedCounts.layers,
      shoesCount: checkedCounts.shoes,
      extraSetCount: checkedCounts.extraSets,
      underwearCount: checkedCounts.underwearAndSocks
    },
    combinedPackedVolumeL: round1(carryPackedL + checkedPackedL),
    combinedCapacityL: round1(carryOnCapL + checkedCapL),
    combinedContentsWeightLbs: round1(carryContentsLbs + checkedContentsLbs)
  };
}

export function sumOutfitPieces(counts: OutfitCounts): number {
  return (
    counts.tops +
    counts.bottoms +
    counts.layers +
    counts.shoes +
    counts.extraSets +
    counts.underwearAndSocks
  );
}

export function computeOutfitLadder(input: OutfitLadderInput): OutfitLadderResult {
  const nights = clampNights(input.nights);
  const tier = getLadderTierForNights(nights);
  const tripType: OutfitTripType = input.tripType || 'casual';
  const hasLaundry = Boolean(input.hasLaundry);

  // 1. Canonical ladder tier baseline before laundry reduction
  let base: OutfitCounts;
  if (tier === '3-2-1') {
    base = {
      tops: 3,
      bottoms: 2,
      layers: 1,
      shoes: nights === 1 ? 1 : 2,
      extraSets: 0,
      underwearAndSocks: nights + 1
    };
  } else if (tier === '3-3-3') {
    base = {
      tops: 3,
      bottoms: 3,
      layers: 3,
      shoes: 2,
      extraSets: 0,
      underwearAndSocks: nights + 1
    };
  } else {
    base = {
      tops: 5,
      bottoms: 4,
      layers: 3,
      shoes: 2,
      extraSets: 1,
      underwearAndSocks: Math.min(10, nights + 1)
    };
  }

  // 2. Trip-type adaptation applied cleanly to baseline
  if (tripType === 'warm') {
    base = {
      ...base,
      layers: Math.max(1, base.layers - 1),
      extraSets: Math.max(1, base.extraSets)
    };
  } else if (tripType === 'cool') {
    base = {
      ...base,
      layers: Math.min(4, base.layers + 1)
    };
  } else if (tripType === 'business') {
    base = {
      ...base,
      extraSets: Math.max(1, base.extraSets)
    };
  }

  // 3. Laundry-aware reduction
  let counts: OutfitCounts = { ...base };
  if (hasLaundry) {
    if (tier === '3-2-1') {
      counts = {
        ...base,
        tops: Math.max(2, base.tops - 1),
        underwearAndSocks: Math.max(2, base.underwearAndSocks - 1)
      };
    } else if (tier === '3-3-3') {
      counts = {
        ...base,
        tops: 2,
        bottoms: 2,
        layers: Math.max(1, base.layers - 1),
        underwearAndSocks: Math.max(3, Math.ceil((nights + 1) / 2))
      };
    } else {
      counts = {
        ...base,
        tops: 3,
        bottoms: 2,
        layers: Math.max(1, base.layers - 1),
        underwearAndSocks: Math.min(5, Math.max(4, Math.ceil((nights + 1) / 2)))
      };
    }
  }

  const combinationsCount = counts.tops * counts.bottoms * Math.max(1, counts.layers);
  const baseWeight = estimateOutfitCountsWeightLbs(base);
  const finalWeight = estimateOutfitCountsWeightLbs(counts);
  const baseVolumeL = estimateOutfitCountsVolumeLiters(base);
  const finalVolumeL = estimateOutfitCountsVolumeLiters(counts);
  const baseTotal = sumOutfitPieces(base);
  const finalTotal = sumOutfitPieces(counts);
  const laundrySavedPieces = Math.max(0, baseTotal - finalTotal);
  const laundrySavedWeightLbs = Math.max(0, round1(baseWeight - finalWeight));
  const laundrySavedVolumeLiters = Math.max(0, round1(baseVolumeL - finalVolumeL));

  const tierLabel = tier === '3-2-1'
    ? '3-2-1 Short Stay'
    : tier === '3-3-3'
      ? '3-3-3 Mid-Week'
      : '5-4-3-2-1 Capsule';

  const getSummaryAnswer = (lang: AppLang): string => {
    const isFr = lang === 'fr-CA';
    const isZh = lang === 'zh-Hans';
    if (isZh) {
      const piecesListZh = `${counts.tops} 件上衣、${counts.bottoms} 件下装、${counts.layers} 件外搭层、${counts.shoes} 双鞋${counts.extraSets > 0 ? `、${counts.extraSets} 套正装/泳衣` : ''}及 ${counts.underwearAndSocks} 套内衣袜`;
      return `针对 ${nights} 晚行程${hasLaundry ? '（含中途洗衣）' : ''}，建议采用 ${tier} 穿搭法则：${piecesListZh} — 共可组合 ${combinationsCount} 套日常穿搭（未计登机当日身穿衣物前约重 ~${finalWeight.toFixed(1)} lb / 约 ~${finalVolumeL.toFixed(1)} L）。`;
    }
    const piecesList = isFr
      ? `${counts.tops} hauts, ${counts.bottoms} bas, ${counts.layers} ${counts.layers <= 1 ? 'couche' : 'couches'}, ${counts.shoes} ${counts.shoes <= 1 ? 'paire' : 'paires'} de chaussures${counts.extraSets > 0 ? `, ${counts.extraSets} tenue habillée/maillot` : ''} et ${counts.underwearAndSocks} paires de sous-vêtements/chaussettes`
      : `${counts.tops} tops, ${counts.bottoms} bottoms, ${counts.layers} ${counts.layers === 1 ? 'layer' : 'layers'}, ${counts.shoes} ${counts.shoes === 1 ? 'pair' : 'pairs'} of shoes${counts.extraSets > 0 ? `, ${counts.extraSets} dress/swim set` : ''}, and ${counts.underwearAndSocks} pairs of underwear & socks`;

    if (isFr) {
      return `Pour ${nights} ${nights <= 1 ? 'nuit' : 'nuits'}${hasLaundry ? ' avec accès à la lessive' : ''}, utilisez la formule ${tier} : ${piecesList} — soit ${combinationsCount} combinaisons de tenues possibles (est. ~${finalWeight.toFixed(1)} lb / ~${finalVolumeL.toFixed(1)} L avant les vêtements portés à bord).`;
    }
    return `For ${nights} ${nights === 1 ? 'night' : 'nights'}${hasLaundry ? ' with laundry access' : ''}, pack the ${tier} ladder: ${piecesList} — unlocking up to ${combinationsCount} outfit combinations (est. ~${finalWeight.toFixed(1)} lbs / ~${finalVolumeL.toFixed(1)} L before clothes worn on travel day).`;
  };

  const getLaundryExplanation = (lang: AppLang): string => {
    const isFr = lang === 'fr-CA';
    const isZh = lang === 'zh-Hans';
    if (!hasLaundry) {
      if (isZh) {
        return '未勾选途中使用洗衣服务：按当前阶梯完整件数打包即可覆盖全程每日穿搭。';
      }
      return isFr
        ? 'Sans lessive sur place : les quantités complètes du palier couvrent tout le séjour sans lavage intermédiaire.'
        : 'No mid-trip laundry selected: full tier quantities cover every day of your trip without washing.';
    }
    const diffs: string[] = [];
    if (base.tops > counts.tops) {
      diffs.push(isZh ? `上衣 ${base.tops} → ${counts.tops}` : isFr ? `hauts ${base.tops} → ${counts.tops}` : `tops ${base.tops} → ${counts.tops}`);
    }
    if (base.bottoms > counts.bottoms) {
      diffs.push(isZh ? `下装 ${base.bottoms} → ${counts.bottoms}` : isFr ? `bas ${base.bottoms} → ${counts.bottoms}` : `bottoms ${base.bottoms} → ${counts.bottoms}`);
    }
    if (base.layers > counts.layers) {
      diffs.push(isZh ? `外搭层 ${base.layers} → ${counts.layers}` : isFr ? `couches ${base.layers} → ${counts.layers}` : `layers ${base.layers} → ${counts.layers}`);
    }
    if (base.underwearAndSocks > counts.underwearAndSocks) {
      diffs.push(
        isZh
          ? `内衣袜 ${base.underwearAndSocks} → ${counts.underwearAndSocks}`
          : isFr
            ? `sous-vêtements/chaussettes ${base.underwearAndSocks} → ${counts.underwearAndSocks}`
            : `underwear & socks ${base.underwearAndSocks} → ${counts.underwearAndSocks}`
      );
    }
    const joined = diffs.join(isZh ? '、' : ', ');
    if (isZh) {
      return `已开启中途洗衣省件：行程中段洗一次衣物即可精简 ${joined}，累计减少 ${laundrySavedPieces} 件衣物（约省下 ~${laundrySavedWeightLbs.toFixed(1)} lb 与 ~${laundrySavedVolumeLiters.toFixed(1)} L 空间）。`;
    }
    if (isFr) {
      return `Lessive à mi-parcours activée : une seule lessive en milieu de séjour réduit ${joined}, soit ${laundrySavedPieces} articles en moins (est. ~${laundrySavedWeightLbs.toFixed(1)} lb et ~${laundrySavedVolumeLiters.toFixed(1)} L économisés).`;
    }
    return `Mid-trip laundry enabled: washing once halfway through trims ${joined}, cutting ${laundrySavedPieces} items (est. ~${laundrySavedWeightLbs.toFixed(1)} lbs & ~${laundrySavedVolumeLiters.toFixed(1)} L saved).`;
  };

  const getTripTypeNote = (lang: AppLang): string => {
    const isFr = lang === 'fr-CA';
    const isZh = lang === 'zh-Hans';
    switch (tripType) {
      case 'business':
        return isZh
          ? '商务出行：额外预留 1 套正装或西装外套，同时保持中性色下装便于互相百搭。'
          : isFr
            ? 'Mode affaires : inclut 1 tenue habillée/blazer dédiée en gardant vos bas neutres interchangeables.'
            : 'Business trip: reserves 1 tailored blazer/dress set while keeping bottoms neutral and mixable.';
      case 'warm':
        return isZh
          ? '温暖气候：减少 1 件厚重外套，并预留 1 套泳衣或夏夜轻便服装。'
          : isFr
            ? 'Climat chaud : retire 1 couche épaisse et ajoute 1 maillot de bain ou ensemble léger.'
            : 'Warm weather: drops 1 heavy outer layer and keeps 1 swimwear or warm-evening set.';
      case 'cool':
        return isZh
          ? '偏冷气候：增加 1 件保暖外搭层，配合轻薄内搭进行叠穿，减轻整箱负担。'
          : isFr
            ? 'Climat frais : ajoute 1 couche isolante supplémentaire pour superposer sans alourdir.'
            : 'Cool weather: adds +1 insulating layering piece so tops stay light underneath.';
      default:
        return isZh
          ? '休闲出行：在轻便随身打包容量与每日新鲜穿搭组合之间取得理想平衡。'
          : isFr
            ? 'Voyage polyvalent : équilibre optimal entre légèreté en cabine et variété quotidienne.'
            : 'Casual travel: balanced carry-on capsule with everyday re-wear flexibility.';
    }
  };

  return {
    tier,
    tierLabel,
    nights,
    hasLaundry,
    tripType,
    baseCounts: base,
    counts,
    combinationsCount,
    totalGarments: finalTotal,
    estimatedWeightLbs: finalWeight,
    estimatedVolumeLiters: finalVolumeL,
    laundrySavedPieces,
    laundrySavedWeightLbs,
    laundrySavedVolumeLiters,
    getSummaryAnswer,
    getLaundryExplanation,
    getTripTypeNote
  };
}

export function buildSlotOptions(
  prefix: 'top' | 'bottom' | 'layer',
  count: number,
  extraSelectable: number = 0
): string[] {
  const total = Math.max(1, count + extraSelectable);
  return Array.from({ length: total }, (_, idx) => `${prefix}-${idx + 1}`);
}

export function formatSlotLabel(slotId: string | null, lang: AppLang): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  if (!slotId) return isZh ? '无外搭' : isFr ? 'Aucune couche' : 'No layer';
  const [kind, numStr] = slotId.split('-');
  const num = Number(numStr) || 1;
  if (kind === 'top') return isZh ? `上衣 ${num}` : isFr ? `Haut ${num}` : `Top ${num}`;
  if (kind === 'bottom') return isZh ? `下装 ${num}` : isFr ? `Bas ${num}` : `Bottom ${num}`;
  if (kind === 'layer') return isZh ? `外搭 ${num}` : isFr ? `Couche ${num}` : `Layer ${num}`;
  return slotId;
}

export function createDefaultRotationDays(
  nights: number,
  counts: OutfitCounts
): OutfitRotationDay[] {
  const totalDays = Math.min(31, clampNights(nights) + 1);
  const topsCount = Math.max(1, counts.tops);
  const bottomsCount = Math.max(1, counts.bottoms);
  const layersCount = Math.max(0, counts.layers);

  const days: OutfitRotationDay[] = [];
  for (let i = 0; i < totalDays; i++) {
    const topIdx = (i % topsCount) + 1;
    const bottomIdx = (i % bottomsCount) + 1;
    const layerId =
      layersCount > 0
        ? `layer-${(i % layersCount) + 1}`
        : null;

    days.push({
      dayNumber: i + 1,
      topId: `top-${topIdx}`,
      bottomId: `bottom-${bottomIdx}`,
      layerId
    });
  }
  return days;
}

export function computeRotationCounts(
  days: OutfitRotationDay[],
  baselineCounts: OutfitCounts
): OutfitCounts {
  if (!days || days.length === 0) return baselineCounts;
  const distinctTops = new Set(days.map((d) => d.topId).filter(Boolean));
  const distinctBottoms = new Set(days.map((d) => d.bottomId).filter(Boolean));
  const distinctLayers = new Set(days.map((d) => d.layerId).filter((v): v is string => Boolean(v)));

  return {
    tops: Math.max(1, distinctTops.size),
    bottoms: Math.max(1, distinctBottoms.size),
    layers: distinctLayers.size,
    shoes: baselineCounts.shoes,
    extraSets: baselineCounts.extraSets,
    underwearAndSocks: baselineCounts.underwearAndSocks
  };
}

export function buildCapsuleBagEntries(
  counts: OutfitCounts,
  lang: AppLang
): Array<{ name: string; quantity: number; unitWeightLbs: number; unitVolumeL: number; category: string }> {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const entries: Array<{ name: string; quantity: number; unitWeightLbs: number; unitVolumeL: number; category: string }> = [
    {
      name: isZh ? '百搭上衣（胶囊衣橱）' : isFr ? 'Hauts interchangeables (capsule)' : 'Mix-and-Match Capsule Tops',
      quantity: counts.tops,
      unitWeightLbs: OUTFIT_ITEM_UNIT_WEIGHTS_LBS.top,
      unitVolumeL: OUTFIT_ITEM_UNIT_VOLUMES_L.top,
      category: 'Clothing'
    },
    {
      name: isZh ? '中性色下装（长裤/裙装）' : isFr ? 'Bas neutres (pantalons / jupes)' : 'Neutral Bottoms (Pants / Skirts)',
      quantity: counts.bottoms,
      unitWeightLbs: OUTFIT_ITEM_UNIT_WEIGHTS_LBS.bottom,
      unitVolumeL: OUTFIT_ITEM_UNIT_VOLUMES_L.bottom,
      category: 'Clothing'
    }
  ];

  if (counts.layers > 0) {
    entries.push({
      name: isZh ? '叠穿外搭衣物（毛衣/外套）' : isFr ? 'Couches superposables (pull / veste)' : 'Versatile Layering Pieces (Sweater / Jacket)',
      quantity: counts.layers,
      unitWeightLbs: OUTFIT_ITEM_UNIT_WEIGHTS_LBS.layer,
      unitVolumeL: OUTFIT_ITEM_UNIT_VOLUMES_L.layer,
      category: 'Clothing'
    });
  }

  entries.push({
    name: isZh ? '旅行鞋履（双）' : isFr ? 'Paires de chaussures de voyage' : 'Pairs Travel Footwear',
    quantity: counts.shoes,
    unitWeightLbs: OUTFIT_ITEM_UNIT_WEIGHTS_LBS.shoes,
    unitVolumeL: OUTFIT_ITEM_UNIT_VOLUMES_L.shoes,
    category: 'Clothing'
  });

  if (counts.extraSets > 0) {
    entries.push({
      name: isZh ? '正装或泳衣套装' : isFr ? 'Tenue habillée / maillot de bain' : 'Dressy Outfit / Swimwear Set',
      quantity: counts.extraSets,
      unitWeightLbs: OUTFIT_ITEM_UNIT_WEIGHTS_LBS.extraSet,
      unitVolumeL: OUTFIT_ITEM_UNIT_VOLUMES_L.extraSet,
      category: 'Clothing'
    });
  }

  entries.push({
    name: isZh ? '内衣与袜子（套）' : isFr ? 'Paires sous-vêtements et chaussettes' : 'Pairs Underwear & Socks',
    quantity: counts.underwearAndSocks,
    unitWeightLbs: OUTFIT_ITEM_UNIT_WEIGHTS_LBS.underwearAndSocksPair,
    unitVolumeL: OUTFIT_ITEM_UNIT_VOLUMES_L.underwearAndSocksPair,
    category: 'Clothing'
  });

  return entries;
}
