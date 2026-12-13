import React, { useMemo, useState } from 'react';
import { PageLayout } from './PageLayout';
import { useLanguage } from '../i18n/LanguageContext';
import { OUTFIT_CALCULATOR_FAQS } from '../data/faqData';
import { OUTFIT_CALCULATOR_FAQS_FR } from '../i18n/faqFr';
import {
  OutfitPackMode,
  OutfitRotationDay,
  OutfitTripType,
  TravelDayWornOptions,
  buildSlotOptions,
  clampNights,
  computeOutfitLadder,
  computeOutfitTravelDayPackSummary,
  computeRotationCounts,
  createDefaultRotationDays,
  formatSlotLabel
} from '../utils/outfitLadder';
import { BAG_VOLUME_PRESETS, CHECKED_VOLUME_PRESETS } from '../types/travel';
import { LBS_TO_KG, round1 } from '../utils/bagWeightAnalysis';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  HelpCircle,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Shirt,
  Sparkles,
  WashingMachine
} from 'lucide-react';

const TRIP_TYPES: Array<{ id: OutfitTripType; en: string; fr: string }> = [
  { id: 'casual', en: 'Casual / Sightseeing', fr: 'Loisirs / Découverte' },
  { id: 'business', en: 'Business / Work', fr: 'Affaires / Travail' },
  { id: 'warm', en: 'Warm Weather / Beach', fr: 'Climat chaud / Plage' },
  { id: 'cool', en: 'Cool Weather / Layering', fr: 'Climat frais / Superposition' }
];

export const OutfitCalculatorPage: React.FC = () => {
  const { lang, isFr, lPath } = useLanguage();
  const [nights, setNights] = useState<number>(4);
  const [hasLaundry, setHasLaundry] = useState<boolean>(false);
  const [tripType, setTripType] = useState<OutfitTripType>('casual');
  const [unit, setUnit] = useState<'LBS' | 'KG'>('LBS');
  const [packMode, setPackMode] = useState<OutfitPackMode>('CARRY_ON_ONLY');
  const [wornOptions, setWornOptions] = useState<TravelDayWornOptions>({
    bottom: true,
    layer: true,
    shoes: true
  });
  const [customDays, setCustomDays] = useState<OutfitRotationDay[] | null>(null);

  const ladder = useMemo(
    () => computeOutfitLadder({ nights, hasLaundry, tripType }),
    [nights, hasLaundry, tripType]
  );

  const rotationDays = useMemo(() => {
    if (customDays && customDays.length === nights + 1) {
      return customDays;
    }
    return createDefaultRotationDays(nights, ladder.counts);
  }, [customDays, nights, ladder.counts]);

  const effectiveCounts = useMemo(() => {
    if (!customDays) return ladder.counts;
    return computeRotationCounts(rotationDays, ladder.counts);
  }, [customDays, rotationDays, ladder.counts]);

  const packSummary = useMemo(
    () => computeOutfitTravelDayPackSummary(effectiveCounts, wornOptions),
    [effectiveCounts, wornOptions]
  );

  const effectiveWeightLbs = packSummary.totalWeightLbs;
  const effectiveVolumeL = packSummary.totalVolumeL;

  const formatWeight = (lbs: number) => {
    if (unit === 'KG') {
      return `${round1(lbs * LBS_TO_KG).toFixed(1)} kg`;
    }
    return `${round1(lbs).toFixed(1)} ${isFr ? 'lb' : 'lbs'}`;
  };

  const handleSetNights = (next: number) => {
    setNights(clampNights(next));
    setCustomDays(null);
  };

  const handleToggleLaundry = (val: boolean) => {
    setHasLaundry(val);
    setCustomDays(null);
  };

  const handleSetTripType = (nextType: OutfitTripType) => {
    setTripType(nextType);
    setCustomDays(null);
  };

  const handleDayChange = (
    dayNumber: number,
    field: 'topId' | 'bottomId' | 'layerId',
    value: string | null
  ) => {
    const nextDays = rotationDays.map((day) =>
      day.dayNumber === dayNumber ? { ...day, [field]: value } : day
    );
    setCustomDays(nextDays);
  };

  const topOptions = useMemo(
    () => buildSlotOptions('top', Math.max(ladder.counts.tops, effectiveCounts.tops), 1),
    [ladder.counts.tops, effectiveCounts.tops]
  );
  const bottomOptions = useMemo(
    () => buildSlotOptions('bottom', Math.max(ladder.counts.bottoms, effectiveCounts.bottoms), 1),
    [ladder.counts.bottoms, effectiveCounts.bottoms]
  );
  const layerOptions = useMemo(
    () => buildSlotOptions('layer', Math.max(ladder.counts.layers, effectiveCounts.layers), 1),
    [ladder.counts.layers, effectiveCounts.layers]
  );

  const tierReferenceRows = useMemo(() => {
    const samples: Array<{ nights: number; label: string; enRange: string; frRange: string }> = [
      { nights: 2, label: '3-2-1', enRange: '1–3 nights', frRange: '1 à 3 nuits' },
      { nights: 4, label: '3-3-3', enRange: '4–5 nights', frRange: '4 à 5 nuits' },
      { nights: 7, label: '5-4-3-2-1', enRange: '6+ nights', frRange: '6 nuits et +' }
    ];
    return samples.map((s) => ({
      ...s,
      noLaundry: computeOutfitLadder({ nights: s.nights, hasLaundry: false, tripType }),
      withLaundry: computeOutfitLadder({ nights: s.nights, hasLaundry: true, tripType })
    }));
  }, [tripType]);

  const faqs = isFr ? OUTFIT_CALCULATOR_FAQS_FR : OUTFIT_CALCULATOR_FAQS;

  return (
    <PageLayout pathname="/outfit-calculator/">
      {/* Direct Answer Block immediately below Hero H1 */}
      <section className="p-5 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-2">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
          <Shirt className="w-4 h-4 text-purple-600 shrink-0" />
          <span>
            {isFr
              ? `Réponse directe — Formule ${ladder.tier} (${nights} ${nights <= 1 ? 'nuit' : 'nuits'})`
              : `Direct Answer — ${ladder.tier} Formula (${nights} ${nights === 1 ? 'Night' : 'Nights'})`}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
          {ladder.getSummaryAnswer(lang)}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {isFr
            ? 'GateReady ajuste l’échelle complète automatiquement selon la durée : 3-2-1 pour 1 à 3 nuits, 3-3-3 pour 4 à 5 nuits et 5-4-3-2-1 pour 6 nuits ou plus. Activez la lessive à mi-parcours pour réduire la garde-robe tout en couvrant chaque journée.'
            : 'GateReady scales automatically by trip length: 3-2-1 for 1–3 nights, 3-3-3 for 4–5 nights, and 5-4-3-2-1 for 6+ nights. Toggle mid-trip laundry access below to cut garment weight without repeating stale tops.'}
        </p>
      </section>

      {/* Interactive Calculator Controls + Output Grid */}
      <section className="p-5 sm:p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
              {isFr ? 'Calculateur interactif de tenues par durée' : 'Interactive Trip Outfit Calculator'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Réglez le nombre de nuits, l’accès à la lessive et le type de séjour pour obtenir vos quantités exactes.'
                : 'Adjust nights, laundry access, and trip type to compute exact mix-and-match garment counts and weight.'}
            </p>
          </div>
          <div className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700 self-start">
            <button
              type="button"
              onClick={() => setUnit('LBS')}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors duration-150 ${
                unit === 'LBS' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              lbs
            </button>
            <button
              type="button"
              onClick={() => setUnit('KG')}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors duration-150 ${
                unit === 'KG' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              kg
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Nights Input */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <label
              htmlFor="outfit-calc-nights"
              className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 block"
            >
              {isFr ? 'Nombre de nuits (1–30)' : 'Trip Length in Nights (1–30)'}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={isFr ? 'Diminuer les nuits' : 'Decrease nights'}
                onClick={() => handleSetNights(nights - 1)}
                disabled={nights <= 1}
                className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                id="outfit-calc-nights"
                type="number"
                min={1}
                max={30}
                value={nights}
                onChange={(e) => handleSetNights(Number(e.target.value) || 1)}
                className="w-20 h-9 text-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-black text-sm tabular-nums"
              />
              <button
                type="button"
                aria-label={isFr ? 'Augmenter les nuits' : 'Increase nights'}
                onClick={() => handleSetNights(nights + 1)}
                disabled={nights >= 30}
                className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[2, 4, 7, 10].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleSetNights(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors duration-150 tabular-nums ${
                    nights === preset
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-300'
                  }`}
                >
                  {preset} {isFr ? 'nuits' : 'nights'}
                </button>
              ))}
            </div>
          </div>

          {/* Laundry Toggle */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <WashingMachine className="w-3.5 h-3.5 text-purple-600" />
              <span>{isFr ? 'Accès à la lessive' : 'Mid-Trip Laundry Access'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleToggleLaundry(false)}
                className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer transition-colors duration-150 ${
                  !hasLaundry
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isFr ? 'Sans lessive' : 'No Laundry'}
              </button>
              <button
                type="button"
                onClick={() => handleToggleLaundry(true)}
                className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer transition-colors duration-150 ${
                  hasLaundry
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isFr ? 'Avec lessive' : 'Laundry Available'}
              </button>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {ladder.getLaundryExplanation(lang)}
            </p>
          </div>

          {/* Trip Type Selector */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>{isFr ? 'Type de voyage' : 'Trip Type & Climate'}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {TRIP_TYPES.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSetTripType(opt.id)}
                  className={`py-1.5 px-2.5 rounded-xl text-[11px] font-bold border text-left cursor-pointer transition-colors duration-150 ${
                    tripType === opt.id
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-300'
                  }`}
                >
                  {isFr ? opt.fr : opt.en}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {ladder.getTripTypeNote(lang)}
            </p>
          </div>
        </div>

        {/* Recommended Counts Output Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isFr ? 'Hauts' : 'Tops'}
            </span>
            <span className="text-2xl font-black text-purple-700 dark:text-purple-400 tabular-nums">
              {effectiveCounts.tops}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isFr ? 'Bas' : 'Bottoms'}
            </span>
            <span className="text-2xl font-black text-purple-700 dark:text-purple-400 tabular-nums">
              {effectiveCounts.bottoms}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isFr ? 'Couches' : 'Layers'}
            </span>
            <span className="text-2xl font-black text-purple-700 dark:text-purple-400 tabular-nums">
              {effectiveCounts.layers}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isFr ? 'Chaussures' : 'Shoes'}
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {effectiveCounts.shoes}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isFr ? 'Sous-vêt. / chaus.' : 'Undergarments'}
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {effectiveCounts.underwearAndSocks}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">
              {isFr ? 'Poids vêtements est.' : 'Est. Clothing Weight'}
            </span>
            <span className="text-xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
              ~{formatWeight(effectiveWeightLbs)}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
            <span className="text-[10px] font-bold uppercase text-purple-700 dark:text-purple-300 block">
              {isFr ? 'Volume emballé est.' : 'Est. Clothing Volume'}
            </span>
            <span className="text-xl font-black text-purple-700 dark:text-purple-300 tabular-nums">
              ~{effectiveVolumeL.toFixed(1)} L
            </span>
          </div>
        </div>

        {/* Travel-Day Worn vs Packed Bag Fit Breakdown */}
        {(() => {
          const targetCapL =
            packMode === 'CARRY_ON_ONLY'
              ? BAG_VOLUME_PRESETS.CARRY_ON.HARD_SHELL
              : CHECKED_VOLUME_PRESETS.medium;
          const fillPct = targetCapL > 0 ? Math.round((packSummary.packedVolumeL / targetCapL) * 100) : 0;
          const isOver = packSummary.packedVolumeL > targetCapL;
          return (
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    {isFr ? 'Total vs porté à bord vs emballé dans le sac' : 'Total vs. Worn on Travel Day vs. Packed in Bag'}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFr
                      ? 'Estimations basées sur des volumes standards de garde-robe — comparez un départ en cabine seule ou avec bagage enregistré.'
                      : 'Estimates based on typical folded garment volumes — compare carry-on only vs. carry-on + checked.'}
                  </p>
                </div>
                <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => setPackMode('CARRY_ON_ONLY')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      packMode === 'CARRY_ON_ONLY' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isFr ? 'Cabine seule (35–38 L)' : 'Carry-on only (35–38 L)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPackMode('CARRY_ON_PLUS_CHECKED')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      packMode === 'CARRY_ON_PLUS_CHECKED' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isFr ? 'Cabine + enregistrée (65 L)' : 'Carry-on + checked (65 L)'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-semibold text-slate-600 dark:text-slate-300 mr-1">
                  {isFr ? 'Portés à l’embarquement :' : 'Worn at boarding:'}
                </span>
                {[
                  { key: 'bottom' as const, en: '1 Bottom (−1.8 L)', fr: '1 Bas (−1,8 L)', disabled: effectiveCounts.bottoms === 0 },
                  { key: 'layer' as const, en: '1 Layer (−2.2 L)', fr: '1 Couche (−2,2 L)', disabled: effectiveCounts.layers === 0 },
                  { key: 'shoes' as const, en: '1 Pair Shoes (−3.5 L)', fr: '1 Chaussures (−3,5 L)', disabled: effectiveCounts.shoes === 0 }
                ].map((opt) => {
                  const active = wornOptions[opt.key] && !opt.disabled;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => setWornOptions((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }))}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer disabled:opacity-40 ${
                        active
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      {isFr ? opt.fr : opt.en}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    {isFr ? 'Total (est.)' : 'Total (est.)'}
                  </span>
                  <span className="font-black text-slate-900 dark:text-white">
                    ~{formatWeight(packSummary.totalWeightLbs)} · ~{packSummary.totalVolumeL.toFixed(1)} L
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">
                    {isFr ? 'Portés le jour du vol (est.)' : 'Worn Travel Day (est.)'}
                  </span>
                  <span className="font-black text-emerald-700 dark:text-emerald-300">
                    −{formatWeight(packSummary.wornWeightLbs)} · −{packSummary.wornVolumeL.toFixed(1)} L
                  </span>
                </div>
                <div className={`p-3 rounded-xl border ${isOver ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-700' : 'bg-purple-50/70 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800'}`}>
                  <span className={`text-[10px] font-bold uppercase block ${isOver ? 'text-rose-700 dark:text-rose-300' : 'text-purple-700 dark:text-purple-300'}`}>
                    {isFr ? `Emballé / ${targetCapL} L utile (est.)` : `Packed / ${targetCapL} L Usable (est.)`}
                  </span>
                  <span className={`font-black ${isOver ? 'text-rose-700 dark:text-rose-300' : 'text-purple-700 dark:text-purple-300'}`}>
                    ~{formatWeight(packSummary.packedWeightLbs)} · ~{packSummary.packedVolumeL.toFixed(1)} L ({fillPct}%)
                  </span>
                </div>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${isOver ? 'bg-rose-500' : fillPct >= 85 ? 'bg-amber-500' : 'bg-purple-600'}`}
                  style={{ width: `${Math.min(fillPct, 100)}%` }}
                />
              </div>
            </div>
          );
        })()}
      </section>

      {/* Per-Day Interactive Rotation Schedule */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-purple-600" />
              <span>{isFr ? 'Rotation quotidienne des tenues' : 'Per-Day Outfit Rotation Preview'}</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Réattribuez un haut, un bas ou une couche à n’importe quelle journée : les compteurs ci-dessus s’ajustent automatiquement.'
                : 'Reassign tops, bottoms, or layers for any day and the required garment totals above update automatically.'}
            </p>
          </div>
          {customDays && (
            <button
              type="button"
              onClick={() => setCustomDays(null)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isFr ? 'Réinitialiser la rotation' : 'Reset Rotation'}</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-3">{isFr ? 'Jour' : 'Day'}</th>
                <th className="py-2.5 px-3">{isFr ? 'Haut' : 'Top'}</th>
                <th className="py-2.5 px-3">{isFr ? 'Bas' : 'Bottom'}</th>
                <th className="py-2.5 px-3">{isFr ? 'Couche' : 'Layer'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {rotationDays.map((day) => (
                <tr key={day.dayNumber}>
                  <td className="py-2 px-3 font-bold text-purple-700 dark:text-purple-400 tabular-nums whitespace-nowrap">
                    {isFr ? `Jour ${day.dayNumber}` : `Day ${day.dayNumber}`}
                  </td>
                  <td className="py-2 px-3">
                    <select
                      aria-label={isFr ? `Haut Jour ${day.dayNumber}` : `Day ${day.dayNumber} Top`}
                      value={day.topId}
                      onChange={(e) => handleDayChange(day.dayNumber, 'topId', e.target.value)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-100"
                    >
                      {topOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {formatSlotLabel(opt, lang)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-3">
                    <select
                      aria-label={isFr ? `Bas Jour ${day.dayNumber}` : `Day ${day.dayNumber} Bottom`}
                      value={day.bottomId}
                      onChange={(e) => handleDayChange(day.dayNumber, 'bottomId', e.target.value)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-100"
                    >
                      {bottomOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {formatSlotLabel(opt, lang)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-3">
                    <select
                      aria-label={isFr ? `Couche Jour ${day.dayNumber}` : `Day ${day.dayNumber} Layer`}
                      value={day.layerId || ''}
                      onChange={(e) =>
                        handleDayChange(day.dayNumber, 'layerId', e.target.value ? e.target.value : null)
                      }
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-100"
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
      </section>

      {/* Complete 3-Tier Capsule Ladder Reference Table */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Layers className="w-5 h-5 text-purple-600" />
          <span>
            {isFr
              ? 'Tableau de référence : paliers 3-2-1, 3-3-3 et 5-4-3-2-1'
              : 'Outfit-Count Ladder: 3-2-1, 3-3-3 & 5-4-3-2-1 Reference Table'}
          </span>
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">{isFr ? 'Palier' : 'Ladder Tier'}</th>
                <th className="py-3 px-4">{isFr ? 'Durée' : 'Stay Length'}</th>
                <th className="py-3 px-4">{isFr ? 'Sans lessive (H / B / C)' : 'Standard (Tops / Bottoms / Layers)'}</th>
                <th className="py-3 px-4">{isFr ? 'Avec lessive (H / B / C)' : 'With Laundry (Tops / Bottoms / Layers)'}</th>
                <th className="py-3 px-4">{isFr ? 'Économie lessive' : 'Laundry Weight Saved'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {tierReferenceRows.map((row) => (
                <tr key={row.label} className={ladder.tier === row.label ? 'bg-purple-50/50 dark:bg-purple-950/30' : ''}>
                  <td className="py-3 px-4 font-black text-purple-700 dark:text-purple-400">{row.label}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                    {isFr ? row.frRange : row.enRange}
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    {row.noLaundry.counts.tops} / {row.noLaundry.counts.bottoms} / {row.noLaundry.counts.layers} (~{formatWeight(row.noLaundry.estimatedWeightLbs)} · ~{row.noLaundry.estimatedVolumeLiters.toFixed(1)} L est.)
                  </td>
                  <td className="py-3 px-4 tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                    {row.withLaundry.counts.tops} / {row.withLaundry.counts.bottoms} / {row.withLaundry.counts.layers} (~{formatWeight(row.withLaundry.estimatedWeightLbs)} · ~{row.withLaundry.estimatedVolumeLiters.toFixed(1)} L est.)
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    −{row.withLaundry.laundrySavedPieces} {isFr ? 'articles' : 'items'} (~{formatWeight(row.withLaundry.laundrySavedWeightLbs)} · ~{row.withLaundry.laundrySavedVolumeLiters.toFixed(1)} L est.)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs flex items-start gap-2.5 text-slate-600 dark:text-slate-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            {isFr
              ? 'Dans votre espace voyage GateReady, chaque pièce générée s’ajoute directement à vos balances à bagages avec déduction du poids à vide (tare) et vérification de conformité.'
              : 'Inside any GateReady trip workspace, outfit items pack directly into your selected bag and feed real bag weight scales, tare deduction, and carrier limits.'}
          </span>
        </div>
      </section>

      {/* Verbatim FAQs */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            {isFr ? 'FAQ — Calculateur du nombre de tenues' : 'Trip Outfit Calculator FAQs'}
          </h2>
        </div>

        <div className="space-y-3 text-xs">
          {faqs.map((faq) => (
            <div
              key={faq.question}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1"
            >
              <h3 className="font-bold text-slate-900 dark:text-white">{faq.question}</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cross-links & Action CTA */}
      <section className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3 text-xs font-bold text-purple-600 dark:text-purple-400">
          <a href={lPath('/packing-list-7-day/')} className="hover:underline">
            {isFr ? 'Liste de bagages 7 jours →' : '7-Day Packing List →'}
          </a>
          <a href={lPath('/carry-on-checker/')} className="hover:underline">
            {isFr ? 'Vérificateur format cabine →' : 'Carry-On Checker →'}
          </a>
          <a href={lPath('/tsa-liquids-checker/')} className="hover:underline">
            {isFr ? 'Vérificateur liquides TSA / ACSTA →' : 'TSA Liquids Checker →'}
          </a>
          <a href={lPath('/tare-weight/')} className="hover:underline">
            {isFr ? 'Guide du poids à vide (tare) →' : 'Tare Weight Guide →'}
          </a>
        </div>
        <a
          href={lPath('/?action=new_trip')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{isFr ? 'Planifier mon voyage avec ces tenues' : 'Start a Trip With This Outfit Plan'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </section>
    </PageLayout>
  );
};
