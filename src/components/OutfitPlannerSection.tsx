import React, { useMemo, useState, useEffect } from 'react';
import { Trip, TripOutfitPlan } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  OutfitTripType,
  OutfitRotationDay,
  OutfitPackMode,
  TravelDayWornOptions,
  computeOutfitLadder,
  createDefaultRotationDays,
  computeRotationCounts,
  buildSlotOptions,
  formatSlotLabel,
  buildCapsuleBagEntries,
  computeOutfitTravelDayPackSummary,
  sumOutfitPieces
} from '../utils/outfitLadder';
import { BAG_VOLUME_PRESETS, CHECKED_VOLUME_PRESETS } from '../types/travel';
import { round1, LBS_TO_KG } from '../utils/bagWeightAnalysis';
import { Shirt, ChevronDown, ChevronUp, RotateCcw, PackageCheck, Droplets, Calendar } from 'lucide-react';

interface OutfitPlannerSectionProps {
  trip: Trip;
  targetBagId?: string | null;
  compactDefault?: boolean;
}

function inferTripNights(trip: Trip): number {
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
  compactDefault = false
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
  const { lang, isFr } = useLanguage();

  const [isExpanded, setIsExpanded] = useState(!compactDefault);
  const [nights, setNights] = useState<number>(() => inferTripNights(trip));
  const [hasLaundry, setHasLaundry] = useState<boolean>(() => Boolean(trip.outfitPlan?.hasLaundry));
  const [tripType, setTripType] = useState<OutfitTripType>(() => trip.outfitPlan?.tripType || 'casual');
  const [packMode, setPackMode] = useState<OutfitPackMode>('CARRY_ON_ONLY');
  const [wornOptions, setWornOptions] = useState<TravelDayWornOptions>({
    bottom: true,
    layer: true,
    shoes: true
  });
  const [rotationDays, setRotationDays] = useState<OutfitRotationDay[]>(() => {
    if (trip.outfitPlan?.days && trip.outfitPlan.days.length > 0) {
      return trip.outfitPlan.days;
    }
    const initLadder = computeOutfitLadder({
      nights: inferTripNights(trip),
      hasLaundry: Boolean(trip.outfitPlan?.hasLaundry),
      tripType: trip.outfitPlan?.tripType || 'casual'
    });
    return createDefaultRotationDays(inferTripNights(trip), initLadder.counts);
  });
  const [packedFeedback, setPackedFeedback] = useState(false);

  // Sync local state when switching trips
  useEffect(() => {
    const inferredNights = inferTripNights(trip);
    const nextLaundry = Boolean(trip.outfitPlan?.hasLaundry);
    const nextType: OutfitTripType = trip.outfitPlan?.tripType || 'casual';
    setNights(inferredNights);
    setHasLaundry(nextLaundry);
    setTripType(nextType);
    if (trip.outfitPlan?.days && trip.outfitPlan.days.length > 0) {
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

  const rotationWeightLbs = packSummary.totalWeightLbs;
  const rotationVolumeL = packSummary.totalVolumeL;

  const rotationCombinations = useMemo(
    () => rotationCounts.tops * rotationCounts.bottoms * Math.max(1, rotationCounts.layers),
    [rotationCounts]
  );

  const formatWeight = (lbs: number) => {
    const val = weightUnit === 'KG' ? round1(lbs * LBS_TO_KG) : round1(lbs);
    const unit = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : 'lbs';
    return `${val.toFixed(1)} ${unit}`;
  };

  const persistPlan = (
    nextNights: number,
    nextLaundry: boolean,
    nextType: OutfitTripType,
    nextDays: OutfitRotationDay[]
  ) => {
    const plan: TripOutfitPlan = {
      nights: nextNights,
      hasLaundry: nextLaundry,
      tripType: nextType,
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
    const compartment = isFr ? 'Compartiment principal' : 'Main Compartment';
    const targetPacker =
      activePackerFilter !== 'ALL'
        ? activePackerFilter
        : resolvedBag.assignedTo || trip.familyMembers?.[0] || (isFr ? 'Voyageur 1' : 'Traveler 1');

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

  const topOptions = buildSlotOptions('top', maxUsedTopIdx, 1);
  const bottomOptions = buildSlotOptions('bottom', maxUsedBottomIdx, 1);
  const layerOptions = buildSlotOptions('layer', Math.max(1, maxUsedLayerIdx), 1);

  const tripTypes: Array<{ id: OutfitTripType; labelEn: string; labelFr: string }> = [
    { id: 'casual', labelEn: 'Casual / City', labelFr: 'Ville / Détente' },
    { id: 'business', labelEn: 'Business', labelFr: 'Affaires' },
    { id: 'warm', labelEn: 'Warm Weather', labelFr: 'Climat chaud' },
    { id: 'cool', labelEn: 'Cool Weather', labelFr: 'Climat frais' }
  ];

  const isRotatedDifferentFromLadder =
    rotationCounts.tops !== ladder.counts.tops ||
    rotationCounts.bottoms !== ladder.counts.bottoms ||
    rotationCounts.layers !== ladder.counts.layers;

  return (
    <section
      aria-label={isFr ? 'Échelle de tenues et rotation par jour' : 'Outfit Ladder & Per-Day Rotation'}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
    >
      {/* Header Row */}
      <div className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          className="flex items-center gap-3 text-left cursor-pointer group min-w-0 flex-1"
        >
          <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200/80 dark:border-purple-800/70 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Shirt className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight truncate">
              {isFr ? 'Planificateur de tenues et rotation' : 'Outfit Ladder & Daily Rotation'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
              {ladder.tier} · {nights} {isFr ? (nights <= 1 ? 'nuit' : 'nuits') : nights === 1 ? 'night' : 'nights'} ·{' '}
              {rotationCounts.tops} {isFr ? 'hauts' : 'tops'} / {rotationCounts.bottoms} {isFr ? 'bas' : 'bottoms'} /{' '}
              {rotationCounts.layers} {isFr ? 'couches' : 'layers'} (~{formatWeight(rotationWeightLbs)} · ~{rotationVolumeL.toFixed(1)} L {isFr ? 'est.' : 'est.'})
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
            className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <PackageCheck className="w-3.5 h-3.5" />
            <span>
              {packedFeedback
                ? isFr ? 'Ajouté au bagage !' : 'Synced to Bag!'
                : isFr ? `Emballer dans ${resolvedBag.label}` : `Pack into ${resolvedBag.label}`}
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
                  {isFr ? 'Durée du séjour' : 'Trip Length'}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isFr ? `Palier ${ladder.tier}` : `Tier: ${ladder.tier}`}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5">
                <button
                  type="button"
                  aria-label={isFr ? 'Réduire les nuits' : 'Decrease nights'}
                  onClick={() => handleUpdateLadderParams(nights - 1, hasLaundry, tripType)}
                  className="w-7 h-7 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  -
                </button>
                <span className="px-2 font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                  {nights} {isFr ? (nights <= 1 ? 'nuit' : 'nuits') : nights === 1 ? 'night' : 'nights'}
                </span>
                <button
                  type="button"
                  aria-label={isFr ? 'Augmenter les nuits' : 'Increase nights'}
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
                {isFr ? 'Type de voyage' : 'Trip Type'}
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
                    {isFr ? tt.labelFr : tt.labelEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Laundry Toggle */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                  <Droplets className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>{isFr ? 'Accès à une lessive' : 'Laundry Access'}</span>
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
                  {hasLaundry ? (isFr ? 'Activée' : 'Yes — Wash mid-trip') : (isFr ? 'Aucune' : 'No laundry')}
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
              { label: isFr ? 'Hauts' : 'Tops', val: rotationCounts.tops },
              { label: isFr ? 'Bas' : 'Bottoms', val: rotationCounts.bottoms },
              { label: isFr ? 'Couches' : 'Layers', val: rotationCounts.layers },
              { label: isFr ? 'Chaussures' : 'Shoes', val: rotationCounts.shoes },
              { label: isFr ? 'Tenue + / maillot' : 'Dress / Swim', val: rotationCounts.extraSets },
              { label: isFr ? 'Sous-vêt. / chaus.' : 'Undergarments', val: rotationCounts.underwearAndSocks }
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
            const targetCapL =
              packMode === 'CARRY_ON_ONLY'
                ? BAG_VOLUME_PRESETS.CARRY_ON.HARD_SHELL
                : CHECKED_VOLUME_PRESETS.medium;
            const fillPct = targetCapL > 0 ? Math.round((packSummary.packedVolumeL / targetCapL) * 100) : 0;
            const isOverCap = packSummary.packedVolumeL > targetCapL;
            return (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-100 block">
                      {isFr ? 'Poids et volume estimés vs bagage' : 'Estimated Wardrobe Load & Bag Fit'}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isFr
                        ? 'Les vêtements portés à l’embarquement libèrent du poids et du volume dans le sac.'
                        : 'Items worn on travel day reduce packed weight and bag volume.'}
                    </span>
                  </div>
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
                    <button
                      type="button"
                      onClick={() => setPackMode('CARRY_ON_ONLY')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        packMode === 'CARRY_ON_ONLY'
                          ? 'bg-purple-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isFr ? 'Cabine seule (35–38 L)' : 'Carry-on only (35–38 L)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPackMode('CARRY_ON_PLUS_CHECKED')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        packMode === 'CARRY_ON_PLUS_CHECKED'
                          ? 'bg-purple-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isFr ? 'Cabine + enregistrée (65 L)' : 'Carry-on + checked (65 L)'}
                    </button>
                  </div>
                </div>

                {/* Worn on travel day toggles */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mr-1">
                    {isFr ? 'Portés le jour du vol :' : 'Worn on travel day:'}
                  </span>
                  {[
                    { key: 'bottom' as const, labelEn: '1 Bottom (−1.8 L)', labelFr: '1 Bas (−1,8 L)', disabled: rotationCounts.bottoms === 0 },
                    { key: 'layer' as const, labelEn: '1 Layer (−2.2 L)', labelFr: '1 Couche (−2,2 L)', disabled: rotationCounts.layers === 0 },
                    { key: 'shoes' as const, labelEn: '1 Pair Shoes (−3.5 L)', labelFr: '1 Chaussures (−3,5 L)', disabled: rotationCounts.shoes === 0 }
                  ].map((item) => {
                    const active = wornOptions[item.key] && !item.disabled;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        disabled={item.disabled}
                        onClick={() => setWornOptions((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer disabled:opacity-40 ${
                          active
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isFr ? item.labelFr : item.labelEn}
                      </button>
                    );
                  })}
                </div>

                {/* Total / Worn / Packed metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] tabular-nums">
                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400 block">
                      {isFr ? 'Total garde-robe (est.)' : 'Total Wardrobe (est.)'}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      ~{formatWeight(packSummary.totalWeightLbs)} · ~{packSummary.totalVolumeL.toFixed(1)} L
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400 block">
                      {isFr ? 'Portés à bord (est.)' : 'Worn on Travel Day (est.)'}
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      −{formatWeight(packSummary.wornWeightLbs)} · −{packSummary.wornVolumeL.toFixed(1)} L
                    </span>
                  </div>
                  <div className={`p-2.5 rounded-lg border ${isOverCap ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
                    <span className="text-slate-500 dark:text-slate-400 block">
                      {isFr ? `Dans le sac / ${targetCapL} L (est.)` : `Packed in Bag / ${targetCapL} L (est.)`}
                    </span>
                    <span className={`font-bold ${isOverCap ? 'text-rose-700 dark:text-rose-300' : 'text-purple-700 dark:text-purple-300'}`}>
                      ~{formatWeight(packSummary.packedWeightLbs)} · ~{packSummary.packedVolumeL.toFixed(1)} L ({fillPct}%)
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Per-Day Rotation Planner */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {isFr ? 'Rotation quotidienne des tenues' : 'Per-Day Outfit Rotation'}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  · {sumOutfitPieces(rotationCounts)} {isFr ? 'pièces totales' : 'total pieces'} ·{' '}
                  {rotationCombinations} {isFr ? 'combinaisons' : 'combinations'}
                  {isRotatedDifferentFromLadder && (
                    <> · {isFr ? 'Comptes mis à jour depuis la rotation' : 'Counts updated from rotation'}</>
                  )}
                </span>
              </div>

              <button
                type="button"
                onClick={handleResetRotation}
                className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isFr ? 'Réinitialiser la rotation' : 'Reset rotation'}</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="py-2 px-3">{isFr ? 'Jour' : 'Day'}</th>
                    <th className="py-2 px-3">{isFr ? 'Haut' : 'Top'}</th>
                    <th className="py-2 px-3">{isFr ? 'Bas' : 'Bottom'}</th>
                    <th className="py-2 px-3">{isFr ? 'Couche' : 'Layer'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {rotationDays.map((day) => (
                    <tr key={day.dayNumber} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2 px-3 font-semibold text-slate-800 dark:text-slate-200 tabular-nums whitespace-nowrap">
                        {isFr ? `Jour ${day.dayNumber}` : `Day ${day.dayNumber}`}
                      </td>
                      <td className="py-1.5 px-3">
                        <select
                          aria-label={isFr ? `Haut Jour ${day.dayNumber}` : `Day ${day.dayNumber} Top`}
                          value={day.topId}
                          onChange={(e) => handleDayAssignmentChange(day.dayNumber, 'topId', e.target.value)}
                          className="h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer"
                        >
                          {topOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {formatSlotLabel(opt, lang)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-1.5 px-3">
                        <select
                          aria-label={isFr ? `Bas Jour ${day.dayNumber}` : `Day ${day.dayNumber} Bottom`}
                          value={day.bottomId}
                          onChange={(e) => handleDayAssignmentChange(day.dayNumber, 'bottomId', e.target.value)}
                          className="h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer"
                        >
                          {bottomOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {formatSlotLabel(opt, lang)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-1.5 px-3">
                        <select
                          aria-label={isFr ? `Couche Jour ${day.dayNumber}` : `Day ${day.dayNumber} Layer`}
                          value={day.layerId || ''}
                          onChange={(e) =>
                            handleDayAssignmentChange(day.dayNumber, 'layerId', e.target.value || null)
                          }
                          className="h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer"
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
              {isFr
                ? 'Réattribuez un jour à un haut ou bas déjà utilisé pour réduire automatiquement vos quantités à emballer. Tous les vêtements ajoutés passent par la balance et les vérifications TSA/ACSTA du bagage sélectionné.'
                : 'Reassign any day to reuse fewer tops or bottoms and your packing list counts update automatically. Added outfit pieces feed directly into your bag weight scale and TSA/CATSA checks.'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
