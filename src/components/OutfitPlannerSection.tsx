import React, { useMemo, useState, useEffect } from 'react';
import { Trip, TripOutfitPlan } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  OutfitTripType,
  OutfitRotationDay,
  OutfitPackMode,
  ExtrasAllowanceLiters,
  EXTRAS_ALLOWANCE_WEIGHT_LBS,
  TravelDayWornOptions,
  computeOutfitLadder,
  createDefaultRotationDays,
  computeRotationCounts,
  buildSlotOptions,
  formatSlotLabel,
  buildCapsuleBagEntries,
  computeOutfitTravelDayPackSummary,
  computeTwoBagSplitSummary,
  sumOutfitPieces
} from '../utils/outfitLadder';
import { BAG_VOLUME_PRESETS, CHECKED_VOLUME_PRESETS } from '../types/travel';
import { round1, LBS_TO_KG } from '../utils/bagWeightAnalysis';
import {
  Shirt,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  PackageCheck,
  Droplets,
  Calendar,
  AlertTriangle
} from 'lucide-react';

interface OutfitPlannerSectionProps {
  trip: Trip;
  targetBagId?: string | null;
  compactDefault?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}

const TRIP_OUTFIT_STORAGE_PREFIX = 'gateready_trip_outfit_prefs_v1_';

interface StoredTripOutfitPrefs {
  nights: number;
  hasLaundry: boolean;
  tripType: OutfitTripType;
  packMode: OutfitPackMode;
  carryOnShell: 'HARD_SHELL' | 'FABRIC';
  checkedSize: 'medium' | 'large';
  extrasLiters: ExtrasAllowanceLiters;
  wornOptions: TravelDayWornOptions;
  days?: OutfitRotationDay[];
}

function readStoredTripOutfitPrefs(trip: Trip): Partial<StoredTripOutfitPrefs> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(`${TRIP_OUTFIT_STORAGE_PREFIX}${trip.id}`);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<StoredTripOutfitPrefs>;
  } catch {
    return {};
  }
}

function writeStoredTripOutfitPrefs(tripId: string, prefs: StoredTripOutfitPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${TRIP_OUTFIT_STORAGE_PREFIX}${tripId}`, JSON.stringify(prefs));
  } catch {}
}

function inferTripNights(trip: Trip, stored?: Partial<StoredTripOutfitPrefs>): number {
  if (stored?.nights && Number.isFinite(stored.nights)) {
    return stored.nights;
  }
  if (trip.outfitPlan?.nights && Number.isFinite(trip.outfitPlan.nights)) {
    return trip.outfitPlan.nights;
  }
  if (trip.departureDate && trip.returnTripDate) {
    const start = Date.parse(trip.departureDate);
    const end = Date.parse(trip.returnTripDate);
    if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
      const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
      return Math.max(1, Math.min(30, diff));
    }
  }
  return 5;
}

export const OutfitPlannerSection: React.FC<OutfitPlannerSectionProps> = ({
  trip,
  targetBagId,
  compactDefault = false,
  onExpandedChange
}) => {
  const {
    weightUnit,
    selectedBagId,
    activePackerFilter,
    addItemToBag,
    updateItemQuantity,
    updateItemCustomVolume,
    updateTripDetails
  } = usePacking();
  const { lang, isFr, isZh, pick } = useLanguage();

  const initPrefs = useMemo(() => readStoredTripOutfitPrefs(trip), [trip.id]);

  const [isExpanded, setIsExpanded] = useState(!compactDefault);

  useEffect(() => {
    onExpandedChange?.(isExpanded);
  }, [isExpanded, onExpandedChange]);
  const [nights, setNights] = useState<number>(() => inferTripNights(trip, initPrefs));
  const [hasLaundry, setHasLaundry] = useState<boolean>(
    () => initPrefs.hasLaundry ?? Boolean(trip.outfitPlan?.hasLaundry)
  );
  const [tripType, setTripType] = useState<OutfitTripType>(
    () => initPrefs.tripType || trip.outfitPlan?.tripType || 'casual'
  );
  const [packMode, setPackMode] = useState<OutfitPackMode>(
    () => initPrefs.packMode || trip.outfitPlan?.packMode || 'CARRY_ON_ONLY'
  );
  const [carryOnShell, setCarryOnShell] = useState<'HARD_SHELL' | 'FABRIC'>(
    () => initPrefs.carryOnShell || trip.outfitPlan?.carryOnShell || 'HARD_SHELL'
  );
  const [checkedSize, setCheckedSize] = useState<'medium' | 'large'>(
    () => initPrefs.checkedSize || trip.outfitPlan?.checkedSize || 'medium'
  );
  const [extrasLiters, setExtrasLiters] = useState<ExtrasAllowanceLiters>(
    () => initPrefs.extrasLiters ?? trip.outfitPlan?.extrasLiters ?? 0
  );
  const [wornOptions, setWornOptions] = useState<TravelDayWornOptions>(
    () =>
      initPrefs.wornOptions ||
      trip.outfitPlan?.wornOptions || {
        bottom: true,
        layer: true,
        shoes: true
      }
  );
  const [rotationDays, setRotationDays] = useState<OutfitRotationDay[]>(() => {
    if (initPrefs.days && initPrefs.days.length > 0) {
      return initPrefs.days;
    }
    if (trip.outfitPlan?.days && trip.outfitPlan.days.length > 0) {
      return trip.outfitPlan.days;
    }
    const initNights = inferTripNights(trip, initPrefs);
    const initLaundry = initPrefs.hasLaundry ?? Boolean(trip.outfitPlan?.hasLaundry);
    const initType: OutfitTripType = initPrefs.tripType || trip.outfitPlan?.tripType || 'casual';
    const initLadder = computeOutfitLadder({
      nights: initNights,
      hasLaundry: initLaundry,
      tripType: initType
    });
    return createDefaultRotationDays(initNights, initLadder.counts);
  });
  const [packedFeedback, setPackedFeedback] = useState(false);

  // Sync local state when switching trips
  useEffect(() => {
    const stored = readStoredTripOutfitPrefs(trip);
    const inferredNights = inferTripNights(trip, stored);
    const nextLaundry = stored.hasLaundry ?? Boolean(trip.outfitPlan?.hasLaundry);
    const nextType: OutfitTripType = stored.tripType || trip.outfitPlan?.tripType || 'casual';
    const nextMode: OutfitPackMode = stored.packMode || trip.outfitPlan?.packMode || 'CARRY_ON_ONLY';
    const nextCarryShell = stored.carryOnShell || trip.outfitPlan?.carryOnShell || 'HARD_SHELL';
    const nextCheckedSize = stored.checkedSize || trip.outfitPlan?.checkedSize || 'medium';
    const nextExtras: ExtrasAllowanceLiters = stored.extrasLiters ?? trip.outfitPlan?.extrasLiters ?? 0;
    const nextWorn: TravelDayWornOptions =
      stored.wornOptions ||
      trip.outfitPlan?.wornOptions || {
        bottom: true,
        layer: true,
        shoes: true
      };

    setNights(inferredNights);
    setHasLaundry(nextLaundry);
    setTripType(nextType);
    setPackMode(nextMode);
    setCarryOnShell(nextCarryShell);
    setCheckedSize(nextCheckedSize);
    setExtrasLiters(nextExtras);
    setWornOptions(nextWorn);
    if (stored.days && stored.days.length > 0) {
      setRotationDays(stored.days);
    } else if (trip.outfitPlan?.days && trip.outfitPlan.days.length > 0) {
      setRotationDays(trip.outfitPlan.days);
    } else {
      const nextLadder = computeOutfitLadder({
        nights: inferredNights,
        hasLaundry: nextLaundry,
        tripType: nextType
      });
      setRotationDays(createDefaultRotationDays(inferredNights, nextLadder.counts));
    }
  }, [trip.id]);

  const ladder = useMemo(
    () => computeOutfitLadder({ nights, hasLaundry, tripType }),
    [nights, hasLaundry, tripType]
  );

  const rotationCounts = useMemo(
    () => computeRotationCounts(rotationDays, ladder.counts),
    [rotationDays, ladder.counts]
  );

  const packSummary = useMemo(
    () => computeOutfitTravelDayPackSummary(rotationCounts, wornOptions),
    [rotationCounts, wornOptions]
  );

  const extrasWeightLbs = EXTRAS_ALLOWANCE_WEIGHT_LBS[extrasLiters] || 0;
  const totalPackedWithExtrasL = round1(packSummary.packedVolumeL + extrasLiters);
  const totalPackedWithExtrasLbs = round1(packSummary.packedWeightLbs + extrasWeightLbs);

  const carryOnCapL =
    carryOnShell === 'FABRIC'
      ? BAG_VOLUME_PRESETS.CARRY_ON.FABRIC
      : BAG_VOLUME_PRESETS.CARRY_ON.HARD_SHELL;
  const carryOnTareLbs = carryOnShell === 'FABRIC' ? 5.5 : 7.0;
  const checkedCapL =
    checkedSize === 'large'
      ? CHECKED_VOLUME_PRESETS.large
      : CHECKED_VOLUME_PRESETS.medium;
  const checkedTareLbs = checkedSize === 'large' ? 10.5 : 8.5;

  const twoBagSplit = useMemo(
    () =>
      computeTwoBagSplitSummary(
        rotationCounts,
        wornOptions,
        carryOnCapL,
        carryOnTareLbs,
        checkedCapL,
        checkedTareLbs,
        extrasLiters
      ),
    [rotationCounts, wornOptions, carryOnCapL, carryOnTareLbs, checkedCapL, checkedTareLbs, extrasLiters]
  );

  const rotationWeightLbs = packSummary.totalWeightLbs;
  const rotationVolumeL = packSummary.totalVolumeL;

  const rotationCombinations = useMemo(
    () => rotationCounts.tops * rotationCounts.bottoms * Math.max(1, rotationCounts.layers),
    [rotationCounts]
  );

  const formatWeight = (lbs: number) => {
    const val = weightUnit === 'KG' ? round1(lbs * LBS_TO_KG) : round1(lbs);
    const unit = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : isZh ? '磅' : 'lbs';
    return `${val.toFixed(1)} ${unit}`;
  };

  const persistPlan = (
    nextNights: number,
    nextLaundry: boolean,
    nextType: OutfitTripType,
    nextDays: OutfitRotationDay[],
    overrides?: Partial<StoredTripOutfitPrefs>
  ) => {
    const nextPackMode = overrides?.packMode ?? packMode;
    const nextCarryShell = overrides?.carryOnShell ?? carryOnShell;
    const nextCheckedSize = overrides?.checkedSize ?? checkedSize;
    const nextExtras = overrides?.extrasLiters ?? extrasLiters;
    const nextWorn = overrides?.wornOptions ?? wornOptions;

    writeStoredTripOutfitPrefs(trip.id, {
      nights: nextNights,
      hasLaundry: nextLaundry,
      tripType: nextType,
      packMode: nextPackMode,
      carryOnShell: nextCarryShell,
      checkedSize: nextCheckedSize,
      extrasLiters: nextExtras,
      wornOptions: nextWorn,
      days: nextDays
    });

    const plan: TripOutfitPlan = {
      nights: nextNights,
      hasLaundry: nextLaundry,
      tripType: nextType,
      packMode: nextPackMode,
      carryOnShell: nextCarryShell,
      checkedSize: nextCheckedSize,
      extrasLiters: nextExtras,
      wornOptions: nextWorn,
      days: nextDays,
      updatedAt: new Date().toISOString()
    };
    updateTripDetails(trip.id, { outfitPlan: plan }).catch(() => {});
  };

  const handleUpdateLadderParams = (
    nextNights: number,
    nextLaundry: boolean,
    nextType: OutfitTripType
  ) => {
    const clamped = Math.max(1, Math.min(30, nextNights));
    const nextLadder = computeOutfitLadder({
      nights: clamped,
      hasLaundry: nextLaundry,
      tripType: nextType
    });
    const nextDays = createDefaultRotationDays(clamped, nextLadder.counts);
    setNights(clamped);
    setHasLaundry(nextLaundry);
    setTripType(nextType);
    setRotationDays(nextDays);
    persistPlan(clamped, nextLaundry, nextType, nextDays);
  };

  const handleDayAssignmentChange = (
    dayNumber: number,
    field: 'topId' | 'bottomId' | 'layerId',
    value: string | null
  ) => {
    const nextDays = rotationDays.map((d) => {
      if (d.dayNumber !== dayNumber) return d;
      if (field === 'layerId') {
        return { ...d, layerId: value || null };
      }
      return { ...d, [field]: value || d[field] };
    });
    setRotationDays(nextDays);
    persistPlan(nights, hasLaundry, tripType, nextDays);
  };

  const handleResetRotation = () => {
    const nextDays = createDefaultRotationDays(nights, ladder.counts);
    setRotationDays(nextDays);
    persistPlan(nights, hasLaundry, tripType, nextDays);
  };

  const resolvedBagId = targetBagId || selectedBagId || trip.bags?.[0]?.id || '';
  const resolvedBag = trip.bags.find((b) => b.id === resolvedBagId) || trip.bags?.[0] || null;

  const handlePackWardrobeIntoBag = () => {
    if (!resolvedBag) return;
    const entries = buildCapsuleBagEntries(rotationCounts, lang);
    const compartment = pick('Main Compartment', 'Compartiment principal', '主隔层');
    const targetPacker =
      activePackerFilter !== 'ALL'
        ? activePackerFilter
        : resolvedBag.assignedTo || trip.familyMembers?.[0] || pick('Traveler 1', 'Voyageur 1', '旅客 1');

    entries.forEach((entry) => {
      const existing = resolvedBag.items.find(
        (it) => it.name.toLowerCase() === entry.name.toLowerCase()
      );
      if (existing) {
        updateItemQuantity(trip.id, resolvedBag.id, existing.id, entry.quantity);
        if (existing.customVolumeLiters == null) {
          updateItemCustomVolume(trip.id, resolvedBag.id, existing.id, entry.unitVolumeL);
        }
      } else {
        addItemToBag(
          trip.id,
          resolvedBag.id,
          entry.name,
          compartment,
          entry.quantity,
          targetPacker,
          entry.unitWeightLbs,
          undefined,
          entry.unitVolumeL
        );
      }
    });

    setPackedFeedback(true);
    setTimeout(() => setPackedFeedback(false), 2600);
  };

  const maxUsedTopIdx = Math.max(
    ladder.counts.tops,
    ...rotationDays.map((d) => Number(d.topId.split('-')[1]) || 1)
  );
  const maxUsedBottomIdx = Math.max(
    ladder.counts.bottoms,
    ...rotationDays.map((d) => Number(d.bottomId.split('-')[1]) || 1)
  );
  const maxUsedLayerIdx = Math.max(
    ladder.counts.layers,
    ...rotationDays.map((d) => (d.layerId ? Number(d.layerId.split('-')[1]) || 1 : 0))
  );

  const topOptions = buildSlotOptions('top', maxUsedTopIdx, 0);
  const bottomOptions = buildSlotOptions('bottom', maxUsedBottomIdx, 0);
  const layerOptions = buildSlotOptions('layer', Math.max(1, maxUsedLayerIdx), 0);

  const tripTypes: Array<{ id: OutfitTripType; labelEn: string; labelFr: string; labelZh: string }> = [
    { id: 'casual', labelEn: 'Casual / City', labelFr: 'Ville / Détente', labelZh: '休闲 / 城市观光' },
    { id: 'business', labelEn: 'Business', labelFr: 'Affaires', labelZh: '商务出差' },
    { id: 'warm', labelEn: 'Warm Weather', labelFr: 'Climat chaud', labelZh: '温暖 / 热带天气' },
    { id: 'cool', labelEn: 'Cool Weather', labelFr: 'Climat frais', labelZh: '凉爽 / 寒冷天气' }
  ];

  const isRotatedDifferentFromLadder =
    rotationCounts.tops !== ladder.counts.tops ||
    rotationCounts.bottoms !== ladder.counts.bottoms ||
    rotationCounts.layers !== ladder.counts.layers;

  return (
    <section
      aria-label={pick('Outfit Ladder & Per-Day Rotation', 'Échelle de tenues et rotation par jour', '胶囊穿搭阶梯与每日搭配规划')}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
    >
      {/* Header Row */}
      <div className="px-4 sm:px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          className="flex items-center gap-3 text-left cursor-pointer group min-w-0 w-full md:w-auto md:flex-1"
        >
          <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200/80 dark:border-purple-800/70 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Shirt className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
              {pick('Outfit Ladder & Daily Rotation', 'Planificateur de tenues et rotation', '穿搭数量阶梯与每日轮换规划')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums leading-snug">
              {ladder.tier} · {nights} {isZh ? '晚' : isFr ? (nights <= 1 ? 'nuit' : 'nuits') : nights === 1 ? 'night' : 'nights'} ·{' '}
              {rotationCounts.tops} {pick('tops', 'hauts', '件上装')} / {rotationCounts.bottoms} {pick('bottoms', 'bas', '条下装')} /{' '}
              {rotationCounts.layers} {pick('layers', 'couches', '件外搭')} (~{formatWeight(rotationWeightLbs)} · ~{rotationVolumeL.toFixed(1)} L {pick('est.', 'est.', '估算')})
            </p>
          </div>
          <span className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors ml-auto shrink-0">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {resolvedBag && (
          <button
            type="button"
            onClick={handlePackWardrobeIntoBag}
            className="min-h-9 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-center w-full md:w-auto shrink-0"
          >
            <PackageCheck className="w-3.5 h-3.5 shrink-0" />
            <span>
              {packedFeedback
                ? pick('Synced to Bag!', 'Ajouté au bagage !', '已同步至行李！')
                : pick(`Pack into ${resolvedBag.label}`, `Emballer dans ${resolvedBag.label}`, `一键装入 ${resolvedBag.label}`)}
            </span>
          </button>
        )}
      </div>

      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-5 text-xs">
          {/* Controls Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Nights */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-200 block">
                  {pick('Trip Length', 'Durée du séjour', '行程天数')}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {pick(`Tier: ${ladder.tier}`, `Palier ${ladder.tier}`, `档位：${ladder.tier}`)}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5">
                <button
                  type="button"
                  aria-label={pick('Decrease nights', 'Réduire les nuits', '减少晚数')}
                  onClick={() => handleUpdateLadderParams(nights - 1, hasLaundry, tripType)}
                  className="w-7 h-7 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  -
                </button>
                <span className="px-2 font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                  {nights} {isZh ? '晚' : isFr ? (nights <= 1 ? 'nuit' : 'nuits') : nights === 1 ? 'night' : 'nights'}
                </span>
                <button
                  type="button"
                  aria-label={pick('Increase nights', 'Augmenter les nuits', '增加晚数')}
                  onClick={() => handleUpdateLadderParams(nights + 1, hasLaundry, tripType)}
                  className="w-7 h-7 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Trip Type */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                {pick('Trip Type', 'Type de voyage', '出行风格与气候')}
              </label>
              <div className="grid grid-cols-2 gap-1">
                {tripTypes.map((tt) => (
                  <button
                    key={tt.id}
                    type="button"
                    onClick={() => handleUpdateLadderParams(nights, hasLaundry, tt.id)}
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                      tripType === tt.id
                        ? 'bg-purple-600 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {pick(tt.labelEn, tt.labelFr, tt.labelZh)}
                  </button>
                ))}
              </div>
            </div>

            {/* Laundry Toggle */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                  <Droplets className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>{pick('Laundry Access', 'Accès à une lessive', '途中有无洗衣条件')}</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={hasLaundry}
                  onClick={() => handleUpdateLadderParams(nights, !hasLaundry, tripType)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    hasLaundry
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {hasLaundry ? pick('Yes — Wash mid-trip', 'Activée', '有 — 途中可洗') : pick('No laundry', 'Aucune', '无洗衣')}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {ladder.getLaundryExplanation(lang)}
              </p>
            </div>
          </div>

          {/* Live Counts Grid fed directly by Rotation Assignments */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {[
              { label: pick('Tops', 'Hauts', '上装'), val: rotationCounts.tops },
              { label: pick('Bottoms', 'Bas', '下装'), val: rotationCounts.bottoms },
              { label: pick('Layers', 'Couches', '外搭/保暖层'), val: rotationCounts.layers },
              { label: pick('Shoes', 'Chaussures', '鞋子'), val: rotationCounts.shoes },
              { label: pick('Dress / Swim', 'Tenue + / maillot', '连衣裙 / 泳衣'), val: rotationCounts.extraSets },
              { label: pick('Undergarments', 'Sous-vêt. / chaus.', '内衣与袜子'), val: rotationCounts.underwearAndSocks }
            ].map((cell) => (
              <div
                key={cell.label}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80"
              >
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                  {cell.label}
                </span>
                <span className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                  {cell.val}
                </span>
              </div>
            ))}
          </div>

          {/* Estimated Volume, Travel-Day Worn Deduction & Bag Fit Mode */}
          {(() => {
            const singleFillPct = carryOnCapL > 0 ? Math.round((totalPackedWithExtrasL / carryOnCapL) * 100) : 0;
            const singleRemainingL = Math.max(0, round1(carryOnCapL - totalPackedWithExtrasL));
            const singleOverL = Math.max(0, round1(totalPackedWithExtrasL - carryOnCapL));
            const singleIsOver = totalPackedWithExtrasL > carryOnCapL;
            const singleIsTight = !singleIsOver && singleFillPct >= 90;

            const anySplitOver = twoBagSplit.carryOn.overVolumeL > 0 || twoBagSplit.checked.overVolumeL > 0;
            const anySplitTight =
              !anySplitOver && (twoBagSplit.carryOn.fillPct >= 90 || twoBagSplit.checked.fillPct >= 90);

            const showOverWarning = packMode === 'CARRY_ON_ONLY' ? singleIsOver : anySplitOver;
            const showTightWarning = packMode === 'CARRY_ON_ONLY' ? singleIsTight : anySplitTight;

            return (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-100 block">
                      {pick('Estimated Wardrobe Load & Bag Fit', 'Poids et volume estimés vs bagage', '预估衣物重量、体积与装箱容量')}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {pick(
                        'Items worn on travel day reduce estimated packed weight and bag litres.',
                        'Les vêtements portés à l’embarquement libèrent du poids et du volume estimés dans le sac.',
                        '出发当天穿在身上的衣物会从箱包预估重量与占用容积中扣除。'
                      )}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 gap-0.5 sm:gap-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPackMode('CARRY_ON_ONLY');
                        persistPlan(nights, hasLaundry, tripType, rotationDays, { packMode: 'CARRY_ON_ONLY' });
                      }}
                      className={`px-2.5 py-1.5 sm:py-1 rounded-md text-[11px] font-bold cursor-pointer text-center ${
                        packMode === 'CARRY_ON_ONLY'
                          ? 'bg-purple-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pick('Carry-on only (35–38 L)', 'Cabine seule (35–38 L)', '仅随身登机箱（35–38 L）')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPackMode('CARRY_ON_PLUS_CHECKED');
                        persistPlan(nights, hasLaundry, tripType, rotationDays, { packMode: 'CARRY_ON_PLUS_CHECKED' });
                      }}
                      className={`px-2.5 py-1.5 sm:py-1 rounded-md text-[11px] font-bold cursor-pointer text-center ${
                        packMode === 'CARRY_ON_PLUS_CHECKED'
                          ? 'bg-purple-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pick('Carry-on + checked (2 bags)', 'Cabine + enregistrée (2 sacs)', '登机箱 + 托运箱（2 件）')}
                    </button>
                  </div>
                </div>

                {/* Bag size presets & "Everything else" allowance */}
                <div className="flex flex-wrap items-center gap-3 text-[11px]">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {pick('Carry-on:', 'Cabine :', '随身箱：')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCarryOnShell('HARD_SHELL');
                        persistPlan(nights, hasLaundry, tripType, rotationDays, { carryOnShell: 'HARD_SHELL' });
                      }}
                      className={`px-2 py-1 rounded-lg font-semibold border cursor-pointer ${
                        carryOnShell === 'HARD_SHELL'
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pick('35 L Hard-shell', 'Coque rigide 35 L', '35 L 硬壳箱')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCarryOnShell('FABRIC');
                        persistPlan(nights, hasLaundry, tripType, rotationDays, { carryOnShell: 'FABRIC' });
                      }}
                      className={`px-2 py-1 rounded-lg font-semibold border cursor-pointer ${
                        carryOnShell === 'FABRIC'
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pick('38 L Fabric', 'Tissu 38 L', '38 L 软包')}
                    </button>
                  </div>

                  {packMode === 'CARRY_ON_PLUS_CHECKED' && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">
                        {pick('Checked:', 'Enregistrée :', '托运箱：')}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCheckedSize('medium');
                          persistPlan(nights, hasLaundry, tripType, rotationDays, { checkedSize: 'medium' });
                        }}
                        className={`px-2 py-1 rounded-lg font-semibold border cursor-pointer ${
                          checkedSize === 'medium'
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {pick('65 L Medium', 'Moyenne 65 L', '65 L 中型')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCheckedSize('large');
                          persistPlan(nights, hasLaundry, tripType, rotationDays, { checkedSize: 'large' });
                        }}
                        className={`px-2 py-1 rounded-lg font-semibold border cursor-pointer ${
                          checkedSize === 'large'
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {pick('85 L Large', 'Grande 85 L', '85 L 大号')}
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {pick('Everything else (toiletries/tech est.):', 'Tout le reste (toilette/tech est.) :', '其余杂物（洗漱/数码预估）：')}
                    </span>
                    {([0, 5, 10] as const).map((liters) => (
                      <button
                        key={liters}
                        type="button"
                        onClick={() => {
                          setExtrasLiters(liters);
                          persistPlan(nights, hasLaundry, tripType, rotationDays, { extrasLiters: liters });
                        }}
                        className={`px-2 py-1 rounded-lg font-semibold border cursor-pointer tabular-nums ${
                          extrasLiters === liters
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {liters === 0 ? pick('0 L (clothes only)', '0 L (vêt. seuls)', '0 L（仅计衣物）') : `+${liters} L`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Worn on travel day toggles */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mr-1">
                    {pick('Worn on travel day:', 'Portés le jour du vol :', '出发当天穿着（不占箱内空间）：')}
                  </span>
                  {[
                    { key: 'bottom' as const, labelEn: '1 Bottom (−1.8 L)', labelFr: '1 Bas (−1,8 L)', labelZh: '1 件下装 (−1.8 L)', disabled: rotationCounts.bottoms === 0 },
                    { key: 'layer' as const, labelEn: '1 Layer (−2.2 L)', labelFr: '1 Couche (−2,2 L)', labelZh: '1 件外套 (−2.2 L)', disabled: rotationCounts.layers === 0 },
                    { key: 'shoes' as const, labelEn: '1 Pair Shoes (−3.5 L)', labelFr: '1 Chaussures (−3,5 L)', labelZh: '1 双鞋 (−3.5 L)', disabled: rotationCounts.shoes === 0 }
                  ].map((item) => {
                    const active = wornOptions[item.key] && !item.disabled;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        disabled={item.disabled}
                        onClick={() => {
                          const nextWorn = { ...wornOptions, [item.key]: !wornOptions[item.key] };
                          setWornOptions(nextWorn);
                          persistPlan(nights, hasLaundry, tripType, rotationDays, { wornOptions: nextWorn });
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer disabled:opacity-40 ${
                          active
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isZh ? item.labelZh : isFr ? item.labelFr : item.labelEn}
                      </button>
                    );
                  })}
                </div>

                {/* Total / Worn / Packed metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] tabular-nums">
                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400 block">
                      {pick('Total Wardrobe + Extras (est.)', 'Total garde-robe + extras (est.)', '衣物 + 杂物总计（估算）')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      ~{formatWeight(round1(packSummary.totalWeightLbs + extrasWeightLbs))} · ~{round1(packSummary.totalVolumeL + extrasLiters).toFixed(1)} L
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400 block">
                      {pick('Worn on Travel Day (est.)', 'Portés à bord (est.)', '出发当天穿着（估算）')}
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      −{formatWeight(packSummary.wornWeightLbs)} · −{packSummary.wornVolumeL.toFixed(1)} L
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400 block">
                      {pick('Net Packed Load (est.)', 'Total emballé (est.)', '实际装箱净负荷（估算）')}
                    </span>
                    <span className="font-bold text-purple-700 dark:text-purple-300">
                      ~{formatWeight(totalPackedWithExtrasLbs)} · ~{totalPackedWithExtrasL.toFixed(1)} L
                    </span>
                  </div>
                </div>

                {packMode === 'CARRY_ON_ONLY' ? (
                  <div className="space-y-1.5 tabular-nums">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-slate-700 dark:text-slate-200">
                        {pick(
                          `Carry-On Fit (${carryOnCapL} L usable · ${formatWeight(carryOnTareLbs)} tare)`,
                          `Cabine (${carryOnCapL} L utile · tare ${formatWeight(carryOnTareLbs)})`,
                          `随身登机箱（可用 ${carryOnCapL} L · 空箱重 ${formatWeight(carryOnTareLbs)}）`
                        )}
                      </span>
                      <span
                        className={`font-black ${
                          singleIsOver
                            ? 'text-rose-700 dark:text-rose-300'
                            : singleIsTight
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-purple-700 dark:text-purple-300'
                        }`}
                      >
                        ~{totalPackedWithExtrasL.toFixed(1)} L / {carryOnCapL} L ({singleFillPct}%) ·{' '}
                        {singleIsOver
                          ? pick(`+${singleOverL.toFixed(1)} L over`, `+${singleOverL.toFixed(1)} L au-dessus`, `超出 +${singleOverL.toFixed(1)} L`)
                          : pick(`~${singleRemainingL.toFixed(1)} L left`, `~${singleRemainingL.toFixed(1)} L libres`, `剩余约 ${singleRemainingL.toFixed(1)} L`)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          singleIsOver ? 'bg-rose-500' : singleIsTight ? 'bg-amber-500' : 'bg-purple-600'
                        }`}
                        style={{ width: `${Math.min(singleFillPct, 100)}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 tabular-nums">
                    {[
                      {
                        key: 'carryon',
                        title: pick(
                          `Carry-On Bag (${twoBagSplit.carryOn.capacityL} L)`,
                          `Bagage de cabine (${twoBagSplit.carryOn.capacityL} L)`,
                          `随身登机箱 (${twoBagSplit.carryOn.capacityL} L)`
                        ),
                        desc: isZh
                          ? `${twoBagSplit.carryOn.topCount} 件备换上装 · ${twoBagSplit.carryOn.layerCount} 件外套 · ${twoBagSplit.carryOn.underwearCount} 套内衣袜${twoBagSplit.carryOn.extrasVolumeL > 0 ? ` · ${twoBagSplit.carryOn.extrasVolumeL} L 洗漱/数码` : ''}`
                          : isFr
                            ? `${twoBagSplit.carryOn.topCount} haut · ${twoBagSplit.carryOn.layerCount} couche · ${twoBagSplit.carryOn.underwearCount} sous-vêt.${twoBagSplit.carryOn.extrasVolumeL > 0 ? ` · ${twoBagSplit.carryOn.extrasVolumeL} L trousse/tech` : ''}`
                            : `${twoBagSplit.carryOn.topCount} spare top · ${twoBagSplit.carryOn.layerCount} layer · ${twoBagSplit.carryOn.underwearCount} undergarments${twoBagSplit.carryOn.extrasVolumeL > 0 ? ` · ${twoBagSplit.carryOn.extrasVolumeL} L 3-1-1/tech` : ''}`,
                        bag: twoBagSplit.carryOn
                      },
                      {
                        key: 'checked',
                        title: pick(
                          `Checked Suitcase (${twoBagSplit.checked.capacityL} L)`,
                          `Valise enregistrée (${twoBagSplit.checked.capacityL} L)`,
                          `托运行李箱 (${twoBagSplit.checked.capacityL} L)`
                        ),
                        desc: isZh
                          ? `${twoBagSplit.checked.topCount} 上装 · ${twoBagSplit.checked.bottomCount} 下装 · ${twoBagSplit.checked.layerCount} 外套 · ${twoBagSplit.checked.shoesCount} 双鞋${twoBagSplit.checked.extraSetCount > 0 ? ` · ${twoBagSplit.checked.extraSetCount} 额外套装` : ''}${twoBagSplit.checked.extrasVolumeL > 0 ? ` · ${twoBagSplit.checked.extrasVolumeL} L 杂物` : ''}`
                          : isFr
                            ? `${twoBagSplit.checked.topCount} hauts · ${twoBagSplit.checked.bottomCount} bas · ${twoBagSplit.checked.layerCount} couches · ${twoBagSplit.checked.shoesCount} chaus.${twoBagSplit.checked.extraSetCount > 0 ? ` · ${twoBagSplit.checked.extraSetCount} tenue +` : ''}${twoBagSplit.checked.extrasVolumeL > 0 ? ` · ${twoBagSplit.checked.extrasVolumeL} L extras` : ''}`
                            : `${twoBagSplit.checked.topCount} tops · ${twoBagSplit.checked.bottomCount} bottoms · ${twoBagSplit.checked.layerCount} layers · ${twoBagSplit.checked.shoesCount} shoes${twoBagSplit.checked.extraSetCount > 0 ? ` · ${twoBagSplit.checked.extraSetCount} extra set` : ''}${twoBagSplit.checked.extrasVolumeL > 0 ? ` · ${twoBagSplit.checked.extrasVolumeL} L extras` : ''}`,
                        bag: twoBagSplit.checked
                      }
                    ].map((card) => {
                      const isOver = card.bag.overVolumeL > 0;
                      const isTight = !isOver && card.bag.fillPct >= 90;
                      return (
                        <div
                          key={card.key}
                          className={`p-3 rounded-xl border space-y-1.5 ${
                            isOver
                              ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-700'
                              : isTight
                                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900 dark:text-white">{card.title}</span>
                            <span
                              className={`font-black ${
                                isOver
                                  ? 'text-rose-700 dark:text-rose-300'
                                  : isTight
                                    ? 'text-amber-700 dark:text-amber-300'
                                    : 'text-purple-700 dark:text-purple-300'
                              }`}
                            >
                              ~{card.bag.packedVolumeL.toFixed(1)} L / {card.bag.capacityL} L ({card.bag.fillPct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isOver ? 'bg-rose-500' : isTight ? 'bg-amber-500' : 'bg-purple-600'
                              }`}
                              style={{ width: `${Math.min(card.bag.fillPct, 100)}%` }}
                            />
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                            <span>{card.desc}</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-200">
                              {isOver
                                ? pick(`+${card.bag.overVolumeL.toFixed(1)} L over`, `+${card.bag.overVolumeL.toFixed(1)} L dépassement`, `超出 +${card.bag.overVolumeL.toFixed(1)} L`)
                                : pick(`~${card.bag.remainingVolumeL.toFixed(1)} L left`, `~${card.bag.remainingVolumeL.toFixed(1)} L libres`, `剩余约 ${card.bag.remainingVolumeL.toFixed(1)} L`)}
                              {' · '}~{formatWeight(card.bag.grossWeightLbs)} {pick('gross', 'brut', '总重')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {showOverWarning && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-100 space-y-1">
                    <div className="flex items-center gap-1.5 font-black text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                      <span>
                        {pick(
                          "Won't fit — estimated volume exceeds bag capacity (> 100%)",
                          'Ne fermera pas — capacité estimée dépassée (> 100 %)',
                          '可能装不下——预估容积已超出箱包容量（> 100%）'
                        )}
                      </span>
                    </div>
                    <ul className="list-disc pl-5 text-[11px] space-y-0.5 text-rose-800 dark:text-rose-200">
                      <li>
                        {pick(
                          'Wear your heaviest shoes, bottom, and outer layer on travel day (−7.5 L saved).',
                          'Portez vos chaussures les plus lourdes, votre jean et votre couche extérieure à l’embarquement (−7,5 L).',
                          '出发当天穿上最重的鞋子、长裤和厚外套（可省约 7.5 L 空间）。'
                        )}
                      </li>
                      <li>
                        {pick(
                          'Enable mid-trip laundry or trim non-essential extras volume.',
                          'Activez la lessive à mi-parcours ou réduisez la marge « Tout le reste ».',
                          '开启行程中途洗衣选项，或减少其余杂物预留容积。'
                        )}
                      </li>
                      <li>
                        {pick(
                          'Switch to a 38 L soft carry-on or split into Carry-on + checked.',
                          'Passez à une valise souple 38 L ou répartissez en mode Cabine + enregistrée.',
                          '改用 38 L 软包随身箱，或切换为“登机箱 + 托运箱”分装。'
                        )}
                      </li>
                    </ul>
                  </div>
                )}

                {!showOverWarning && showTightWarning && (
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-100 flex items-start gap-2 text-[11px]">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>{pick('Tight fit (90–100%):', 'Remplissage serré (90–100 %) :', '空间偏紧（90–100%）：')}</strong>{' '}
                      {pick(
                        'Very little margin left for zippers or return souvenirs. Consider wearing your heaviest layer on travel day.',
                        'Peu de marge pour compresser ou rapporter des achats. Songez à porter votre couche la plus épaisse à bord.',
                        '拉链合箱或返程采购余量较小，建议出发当天将最厚外套穿在身上。'
                      )}
                    </span>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Per-Day Rotation Planner */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                  <Calendar className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>{pick('Per-Day Outfit Rotation', 'Rotation quotidienne des tenues', '每日穿搭轮换表')}</span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  · {sumOutfitPieces(rotationCounts)} {pick('total pieces', 'pièces totales', '件总衣物')} ·{' '}
                  {rotationCombinations} {pick('combinations', 'combinaisons', '种搭配组合')}
                  {isRotatedDifferentFromLadder && (
                    <> · {pick('Counts updated from rotation', 'Comptes mis à jour depuis la rotation', '已按轮换表更新件数')}</>
                  )}
                </span>
              </div>

              <button
                type="button"
                onClick={handleResetRotation}
                className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{pick('Reset rotation', 'Réinitialiser la rotation', '重置穿搭轮换')}</span>
              </button>
            </div>

            {/* Compact mobile cards below 480px (390px phones) */}
            <div className="min-[480px]:hidden space-y-2">
              {rotationDays.map((day) => (
                <div
                  key={`mob-${day.dayNumber}`}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1.5"
                >
                  <div className="font-bold text-slate-800 dark:text-slate-100 text-xs tabular-nums">
                    {pick(`Day ${day.dayNumber}`, `Jour ${day.dayNumber}`, `第 ${day.dayNumber} 天`)}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <label className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="w-14 shrink-0 font-semibold text-slate-600 dark:text-slate-300">
                        {pick('Top', 'Haut', '上装')}
                      </span>
                      <select
                        aria-label={pick(`Day ${day.dayNumber} Top`, `Haut Jour ${day.dayNumber}`, `第 ${day.dayNumber} 天上装`)}
                        value={day.topId}
                        onChange={(e) => handleDayAssignmentChange(day.dayNumber, 'topId', e.target.value)}
                        className="flex-1 min-w-0 h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer"
                      >
                        {topOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {formatSlotLabel(opt, lang)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="w-14 shrink-0 font-semibold text-slate-600 dark:text-slate-300">
                        {pick('Bottom', 'Bas', '下装')}
                      </span>
                      <select
                        aria-label={pick(`Day ${day.dayNumber} Bottom`, `Bas Jour ${day.dayNumber}`, `第 ${day.dayNumber} 天下装`)}
                        value={day.bottomId}
                        onChange={(e) => handleDayAssignmentChange(day.dayNumber, 'bottomId', e.target.value)}
                        className="flex-1 min-w-0 h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer"
                      >
                        {bottomOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {formatSlotLabel(opt, lang)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="w-14 shrink-0 font-semibold text-slate-600 dark:text-slate-300">
                        {pick('Layer', 'Couche', '外套')}
                      </span>
                      <select
                        aria-label={pick(`Day ${day.dayNumber} Layer`, `Couche Jour ${day.dayNumber}`, `第 ${day.dayNumber} 天外套`)}
                        value={day.layerId || ''}
                        onChange={(e) =>
                          handleDayAssignmentChange(day.dayNumber, 'layerId', e.target.value || null)
                        }
                        className="flex-1 min-w-0 h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer"
                      >
                        <option value="">{formatSlotLabel(null, lang)}</option>
                        {layerOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {formatSlotLabel(opt, lang)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              ))}
            </div>

            {/* 540px+ fixed-layout rotation table with zero clipped columns */}
            <div className="hidden min-[480px]:block rounded-xl border border-slate-200 dark:border-slate-700 overflow-x-auto">
              <table className="w-full table-fixed text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="py-2 px-2 sm:px-3 w-14 sm:w-20">{pick('Day', 'Jour', '天数')}</th>
                    <th className="py-2 px-1.5 sm:px-3">{pick('Top', 'Haut', '上装')}</th>
                    <th className="py-2 px-1.5 sm:px-3">{pick('Bottom', 'Bas', '下装')}</th>
                    <th className="py-2 px-1.5 sm:px-3">{pick('Layer', 'Couche', '外套')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {rotationDays.map((day) => (
                    <tr key={day.dayNumber} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2 px-2 sm:px-3 font-semibold text-slate-800 dark:text-slate-200 tabular-nums whitespace-nowrap">
                        {pick(`Day ${day.dayNumber}`, `Jour ${day.dayNumber}`, `第 ${day.dayNumber} 天`)}
                      </td>
                      <td className="py-1.5 px-1.5 sm:px-3">
                        <select
                          aria-label={pick(`Day ${day.dayNumber} Top`, `Haut Jour ${day.dayNumber}`, `第 ${day.dayNumber} 天上装`)}
                          value={day.topId}
                          onChange={(e) => handleDayAssignmentChange(day.dayNumber, 'topId', e.target.value)}
                          className="w-full min-w-0 h-8 px-1.5 sm:px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer"
                        >
                          {topOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {formatSlotLabel(opt, lang)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-1.5 px-1.5 sm:px-3">
                        <select
                          aria-label={pick(`Day ${day.dayNumber} Bottom`, `Bas Jour ${day.dayNumber}`, `第 ${day.dayNumber} 天下装`)}
                          value={day.bottomId}
                          onChange={(e) => handleDayAssignmentChange(day.dayNumber, 'bottomId', e.target.value)}
                          className="w-full min-w-0 h-8 px-1.5 sm:px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer"
                        >
                          {bottomOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {formatSlotLabel(opt, lang)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-1.5 px-1.5 sm:px-3">
                        <select
                          aria-label={pick(`Day ${day.dayNumber} Layer`, `Couche Jour ${day.dayNumber}`, `第 ${day.dayNumber} 天外套`)}
                          value={day.layerId || ''}
                          onChange={(e) =>
                            handleDayAssignmentChange(day.dayNumber, 'layerId', e.target.value || null)
                          }
                          className="w-full min-w-0 h-8 px-1.5 sm:px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer"
                        >
                          <option value="">{formatSlotLabel(null, lang)}</option>
                          {layerOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {formatSlotLabel(opt, lang)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {pick(
                'Reassign any day to reuse fewer tops or bottoms and your packing list counts update automatically. Added outfit pieces feed directly into your bag weight scale and TSA/CATSA checks.',
                'Réattribuez un jour à un haut ou bas déjà utilisé pour réduire automatiquement vos quantités à emballer. Tous les vêtements ajoutés passent par la balance et les vérifications TSA/ACSTA du bagage sélectionné.',
                '在上方任选一天复用同一件上装或下装，系统会自动减少所需携带件数。填入清单的衣物会同步计入所选行李的重量预估与 TSA/CATSA 安检检查。'
              )}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
