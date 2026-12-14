import React, { useEffect, useMemo, useState } from 'react';
import { PageLayout } from './PageLayout';
import { useLanguage } from '../i18n/LanguageContext';
import { OUTFIT_CALCULATOR_FAQS } from '../data/faqData';
import { OUTFIT_CALCULATOR_FAQS_FR } from '../i18n/faqFr';
import {
  EXTRAS_ALLOWANCE_WEIGHT_LBS,
  ExtrasAllowanceLiters,
  OutfitPackMode,
  OutfitRotationDay,
  OutfitTripType,
  TravelDayWornOptions,
  buildSlotOptions,
  clampNights,
  computeOutfitLadder,
  computeOutfitTravelDayPackSummary,
  computeRotationCounts,
  computeTwoBagSplitSummary,
  createDefaultRotationDays,
  formatSlotLabel
} from '../utils/outfitLadder';
import { BAG_VOLUME_PRESETS, CHECKED_VOLUME_PRESETS } from '../types/travel';
import { LBS_TO_KG, round1 } from '../utils/bagWeightAnalysis';
import { AIRLINE_GUIDES, isArchivedAirlineGuide } from '../data/airlineGuidesData';
import { getAirlineBaseRegion, getAirlineFareFamilies } from '../data/airlineFareFamilies';
import { ALL_CALCULATOR_REGIONS, BaggageRouteRegion, getRouteRegionLabel } from '../data/routeRegions';
import { localizeFareFamily } from '../i18n/airlinesFr';
import { buildAuditedMoneyCallout } from '../utils/auditedFeeCallout';
import { ResultConversionCallout } from '../components/ResultConversionCallout';
import {
  AlertTriangle,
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

const OUTFIT_CALC_STORAGE_KEY = 'gateready_outfit_calc_state_v1';

interface StoredCalcState {
  nights: number;
  hasLaundry: boolean;
  tripType: OutfitTripType;
  unit: 'LBS' | 'KG';
  packMode: OutfitPackMode;
  carryOnShell: 'HARD_SHELL' | 'FABRIC';
  checkedSize: 'medium' | 'large';
  extrasLiters: ExtrasAllowanceLiters;
  wornOptions: TravelDayWornOptions;
  customDays: OutfitRotationDay[] | null;
  airlineId?: string;
  fareFamilyId?: string;
  routeRegion?: BaggageRouteRegion;
}

function readStoredCalcState(): Partial<StoredCalcState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(OUTFIT_CALC_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<StoredCalcState>;
  } catch {
    return {};
  }
}

export const OutfitCalculatorPage: React.FC = () => {
  const { lang, isFr, lPath } = useLanguage();
  const initialStored = useMemo(() => readStoredCalcState(), []);

  const [nights, setNights] = useState<number>(() =>
    typeof initialStored.nights === 'number' ? clampNights(initialStored.nights) : 4
  );
  const [hasLaundry, setHasLaundry] = useState<boolean>(() => Boolean(initialStored.hasLaundry));
  const [tripType, setTripType] = useState<OutfitTripType>(() => initialStored.tripType || 'casual');
  const [unit, setUnit] = useState<'LBS' | 'KG'>(() => initialStored.unit || 'LBS');
  const [packMode, setPackMode] = useState<OutfitPackMode>(
    () => initialStored.packMode || 'CARRY_ON_ONLY'
  );
  const [carryOnShell, setCarryOnShell] = useState<'HARD_SHELL' | 'FABRIC'>(
    () => initialStored.carryOnShell || 'HARD_SHELL'
  );
  const [checkedSize, setCheckedSize] = useState<'medium' | 'large'>(
    () => initialStored.checkedSize || 'medium'
  );
  const [extrasLiters, setExtrasLiters] = useState<ExtrasAllowanceLiters>(
    () => initialStored.extrasLiters ?? 0
  );
  const [wornOptions, setWornOptions] = useState<TravelDayWornOptions>(
    () =>
      initialStored.wornOptions || {
        bottom: true,
        layer: true,
        shoes: true
      }
  );
  const [customDays, setCustomDays] = useState<OutfitRotationDay[] | null>(
    () => initialStored.customDays || null
  );
  const [airlineId, setAirlineId] = useState<string>(() =>
    typeof initialStored.airlineId === 'string' ? initialStored.airlineId : 'westjet'
  );
  const [routeRegion, setRouteRegion] = useState<BaggageRouteRegion>(() =>
    initialStored.routeRegion && ALL_CALCULATOR_REGIONS.includes(initialStored.routeRegion)
      ? initialStored.routeRegion
      : getAirlineBaseRegion(
          typeof initialStored.airlineId === 'string' && initialStored.airlineId
            ? initialStored.airlineId
            : 'westjet'
        )
  );
  const [regionManuallySelected, setRegionManuallySelected] = useState<boolean>(
    () => Boolean(initialStored.routeRegion)
  );
  const [fareFamilyId, setFareFamilyId] = useState<string>(() => initialStored.fareFamilyId || '');

  const activeOutfitAirline = useMemo(
    () => AIRLINE_GUIDES.find((g) => g.id === airlineId && !isArchivedAirlineGuide(g)),
    [airlineId]
  );

  const outfitFareFamilies = useMemo(() => {
    if (!activeOutfitAirline) return [];
    return getAirlineFareFamilies(activeOutfitAirline.id, routeRegion).map((fam) =>
      localizeFareFamily(fam, activeOutfitAirline.id, lang)
    );
  }, [activeOutfitAirline, routeRegion, lang]);

  useEffect(() => {
    if (outfitFareFamilies.length === 0) {
      if (fareFamilyId !== '') setFareFamilyId('');
      return;
    }
    if (!fareFamilyId || !outfitFareFamilies.some((f) => f.id === fareFamilyId)) {
      const def = outfitFareFamilies.find((f) => f.isDefault) || outfitFareFamilies[0];
      setFareFamilyId(def ? def.id : '');
    }
  }, [outfitFareFamilies, fareFamilyId]);

  const activeOutfitFareFamily = useMemo(() => {
    if (outfitFareFamilies.length === 0) return undefined;
    return (
      outfitFareFamilies.find((f) => f.id === fareFamilyId) ||
      outfitFareFamilies.find((f) => f.isDefault) ||
      outfitFareFamilies[0]
    );
  }, [outfitFareFamilies, fareFamilyId]);

  const handleSelectOutfitAirline = (nextId: string) => {
    setAirlineId(nextId);
    setFareFamilyId('');
    if (!regionManuallySelected && nextId) {
      setRouteRegion(getAirlineBaseRegion(nextId));
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const payload: StoredCalcState = {
        nights,
        hasLaundry,
        tripType,
        unit,
        packMode,
        carryOnShell,
        checkedSize,
        extrasLiters,
        wornOptions,
        customDays,
        airlineId,
        fareFamilyId,
        routeRegion
      };
      localStorage.setItem(OUTFIT_CALC_STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }, [
    nights,
    hasLaundry,
    tripType,
    unit,
    packMode,
    carryOnShell,
    checkedSize,
    extrasLiters,
    wornOptions,
    customDays,
    airlineId,
    fareFamilyId,
    routeRegion
  ]);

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
        effectiveCounts,
        wornOptions,
        carryOnCapL,
        carryOnTareLbs,
        checkedCapL,
        checkedTareLbs,
        extrasLiters
      ),
    [effectiveCounts, wornOptions, carryOnCapL, carryOnTareLbs, checkedCapL, checkedTareLbs, extrasLiters]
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
    () => buildSlotOptions('top', Math.max(ladder.counts.tops, effectiveCounts.tops), 0),
    [ladder.counts.tops, effectiveCounts.tops]
  );
  const bottomOptions = useMemo(
    () => buildSlotOptions('bottom', Math.max(ladder.counts.bottoms, effectiveCounts.bottoms), 0),
    [ladder.counts.bottoms, effectiveCounts.bottoms]
  );
  const layerOptions = useMemo(
    () => buildSlotOptions('layer', Math.max(1, Math.max(ladder.counts.layers, effectiveCounts.layers)), 0),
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
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    {isFr ? 'Total vs porté à bord vs emballé dans le sac' : 'Total vs. Worn on Travel Day vs. Packed in Bag'}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFr
                      ? 'Estimations basées sur des volumes standards de garde-robe — comparez un départ en cabine seule ou en 2 bagages (cabine + enregistrée).'
                      : 'Estimates based on typical folded garment volumes — compare carry-on only vs. a real 2-bag carry-on + checked split.'}
                  </p>
                </div>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => setPackMode('CARRY_ON_ONLY')}
                    className={`px-3 py-1.5 sm:py-1 rounded-lg text-[11px] font-bold cursor-pointer text-center ${
                      packMode === 'CARRY_ON_ONLY' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isFr ? 'Cabine seule (35–38 L)' : 'Carry-on only (35–38 L)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPackMode('CARRY_ON_PLUS_CHECKED')}
                    className={`px-3 py-1.5 sm:py-1 rounded-lg text-[11px] font-bold cursor-pointer text-center ${
                      packMode === 'CARRY_ON_PLUS_CHECKED' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isFr ? 'Cabine + enregistrée (2 sacs)' : 'Carry-on + checked (2 bags)'}
                  </button>
                </div>
              </div>

              {/* Bag size presets & "Everything else" allowance */}
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {isFr ? 'Cabine :' : 'Carry-on:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCarryOnShell('HARD_SHELL')}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      carryOnShell === 'HARD_SHELL'
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isFr ? 'Coque rigide 35 L' : '35 L Hard-shell'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCarryOnShell('FABRIC')}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      carryOnShell === 'FABRIC'
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isFr ? 'Tissu 38 L' : '38 L Fabric'}
                  </button>
                </div>

                {packMode === 'CARRY_ON_PLUS_CHECKED' && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {isFr ? 'Enregistrée :' : 'Checked:'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCheckedSize('medium')}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                        checkedSize === 'medium'
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isFr ? 'Moyenne 65 L' : '65 L Medium'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckedSize('large')}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                        checkedSize === 'large'
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isFr ? 'Grande 85 L' : '85 L Large'}
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {isFr ? 'Tout le reste (toilette/tech est.) :' : 'Everything else (toiletries/tech est.):'}
                  </span>
                  {([0, 5, 10] as const).map((liters) => (
                    <button
                      key={liters}
                      type="button"
                      onClick={() => setExtrasLiters(liters)}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer tabular-nums ${
                        extrasLiters === liters
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {liters === 0 ? (isFr ? '0 L (vêt. seuls)' : '0 L (clothes only)') : `+${liters} L`}
                    </button>
                  ))}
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
                    {isFr ? 'Total + extras (est.)' : 'Total + Extras (est.)'}
                  </span>
                  <span className="font-black text-slate-900 dark:text-white">
                    ~{formatWeight(round1(packSummary.totalWeightLbs + extrasWeightLbs))} · ~{round1(packSummary.totalVolumeL + extrasLiters).toFixed(1)} L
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
                <div className="p-3 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
                  <span className="text-[10px] font-bold uppercase text-purple-700 dark:text-purple-300 block">
                    {isFr ? 'Charge nette emballée (est.)' : 'Net Packed Load (est.)'}
                  </span>
                  <span className="font-black text-purple-700 dark:text-purple-300">
                    ~{formatWeight(totalPackedWithExtrasLbs)} · ~{totalPackedWithExtrasL.toFixed(1)} L
                  </span>
                </div>
              </div>

              {packMode === 'CARRY_ON_ONLY' ? (
                <div className="space-y-2 tabular-nums">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      {isFr
                        ? `Cabine (${carryOnCapL} L utile · tare ${formatWeight(carryOnTareLbs)})`
                        : `Carry-On Fit (${carryOnCapL} L usable · ${formatWeight(carryOnTareLbs)} tare)`}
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
                        ? isFr
                          ? `+${singleOverL.toFixed(1)} L au-dessus`
                          : `+${singleOverL.toFixed(1)} L over`
                        : isFr
                          ? `~${singleRemainingL.toFixed(1)} L libres`
                          : `~${singleRemainingL.toFixed(1)} L left`}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        singleIsOver ? 'bg-rose-500' : singleIsTight ? 'bg-amber-500' : 'bg-purple-600'
                      }`}
                      style={{ width: `${Math.min(singleFillPct, 100)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 tabular-nums">
                  {[
                    {
                      key: 'carryon',
                      title: isFr
                        ? `Bagage de cabine (${twoBagSplit.carryOn.capacityL} L)`
                        : `Carry-On Bag (${twoBagSplit.carryOn.capacityL} L)`,
                      desc: isFr
                        ? `${twoBagSplit.carryOn.topCount} haut · ${twoBagSplit.carryOn.layerCount} couche · ${twoBagSplit.carryOn.underwearCount} sous-vêt.${twoBagSplit.carryOn.extrasVolumeL > 0 ? ` · ${twoBagSplit.carryOn.extrasVolumeL} L trousse/tech` : ''}`
                        : `${twoBagSplit.carryOn.topCount} spare top · ${twoBagSplit.carryOn.layerCount} layer · ${twoBagSplit.carryOn.underwearCount} undergarments${twoBagSplit.carryOn.extrasVolumeL > 0 ? ` · ${twoBagSplit.carryOn.extrasVolumeL} L 3-1-1/tech` : ''}`,
                      bag: twoBagSplit.carryOn
                    },
                    {
                      key: 'checked',
                      title: isFr
                        ? `Valise enregistrée (${twoBagSplit.checked.capacityL} L)`
                        : `Checked Suitcase (${twoBagSplit.checked.capacityL} L)`,
                      desc: isFr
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
                        className={`p-3.5 rounded-xl border space-y-2 ${
                          isOver
                            ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-700'
                            : isTight
                              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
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
                        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isOver ? 'bg-rose-500' : isTight ? 'bg-amber-500' : 'bg-purple-600'
                            }`}
                            style={{ width: `${Math.min(card.bag.fillPct, 100)}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-600 dark:text-slate-400">
                          <span>{card.desc}</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            {isOver
                              ? isFr
                                ? `+${card.bag.overVolumeL.toFixed(1)} L dépassement`
                                : `+${card.bag.overVolumeL.toFixed(1)} L over`
                              : isFr
                                ? `~${card.bag.remainingVolumeL.toFixed(1)} L libres`
                                : `~${card.bag.remainingVolumeL.toFixed(1)} L left`}
                            {' · '}~{formatWeight(card.bag.grossWeightLbs)} {isFr ? 'brut' : 'gross'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {showOverWarning && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-100 space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-black">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span>
                      {isFr
                        ? 'Ne fermera pas — capacité estimée dépassée (> 100 %)'
                        : "Won't fit — estimated volume exceeds bag capacity (> 100%)"}
                    </span>
                  </div>
                  <ul className="list-disc pl-5 text-[11px] space-y-0.5 text-rose-800 dark:text-rose-200">
                    <li>
                      {isFr
                        ? 'Portez vos chaussures les plus lourdes, votre jean et votre couche extérieure le jour du vol (−7,5 L).'
                        : 'Wear your heaviest shoes, bottom, and outer layer on travel day (−7.5 L saved).'}
                    </li>
                    <li>
                      {isFr
                        ? 'Activez la lessive à mi-parcours ou réduisez la marge « Tout le reste ».'
                        : 'Enable mid-trip laundry or trim non-essential extras volume.'}
                    </li>
                    <li>
                      {isFr
                        ? 'Passez à une valise souple 38 L ou répartissez en mode Cabine + enregistrée.'
                        : 'Switch to a 38 L soft carry-on or split into Carry-on + checked.'}
                    </li>
                  </ul>
                </div>
              )}

              {!showOverWarning && showTightWarning && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-100 flex items-start gap-2 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{isFr ? 'Remplissage serré (90–100 %) :' : 'Tight fit (90–100%):'}</strong>{' '}
                    {isFr
                      ? 'Peu de marge pour les fermetures éclair ou vos achats de retour. Songez à porter votre couche la plus volumineuse à bord.'
                      : 'Very little margin left for zippers or return souvenirs. Consider wearing your heaviest layer on travel day.'}
                  </span>
                </div>
              )}

              {/* Optional Airline / Fare / Route Fee Impact Check */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                  <div>
                    <label
                      htmlFor="outfit-airline-select"
                      className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      {isFr ? 'Compagnie (optionnel · frais bagages)' : 'Airline (optional · bag fee check)'}
                    </label>
                    <select
                      id="outfit-airline-select"
                      value={airlineId}
                      onChange={(e) => handleSelectOutfitAirline(e.target.value)}
                      className="w-full h-9 px-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                    >
                      <option value="">{isFr ? 'Aucune (ignorer la vérif. des frais)' : 'None (skip fee check)'}</option>
                      {AIRLINE_GUIDES.filter((g) => !isArchivedAirlineGuide(g))
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((guide) => (
                          <option key={guide.id} value={guide.id}>
                            {guide.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="outfit-fare-select"
                      className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      {isFr ? 'Famille tarifaire' : 'Fare Tier'}
                    </label>
                    <select
                      id="outfit-fare-select"
                      disabled={outfitFareFamilies.length === 0}
                      value={fareFamilyId}
                      onChange={(e) => setFareFamilyId(e.target.value)}
                      className="w-full h-9 px-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold disabled:opacity-50"
                    >
                      {outfitFareFamilies.length === 0 ? (
                        <option value="">{isFr ? 'Non applicable' : 'N/A'}</option>
                      ) : (
                        outfitFareFamilies.map((fam) => (
                          <option key={fam.id} value={fam.id}>
                            {fam.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="outfit-region-select"
                      className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      {isFr ? 'Région de la liaison' : 'Route Region'}
                    </label>
                    <select
                      id="outfit-region-select"
                      disabled={!activeOutfitAirline}
                      value={routeRegion}
                      onChange={(e) => {
                        setRouteRegion(e.target.value as BaggageRouteRegion);
                        setRegionManuallySelected(true);
                      }}
                      className="w-full h-9 px-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold disabled:opacity-50"
                    >
                      {ALL_CALCULATOR_REGIONS.map((reg) => (
                        <option key={reg} value={reg}>
                          {getRouteRegionLabel(reg, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {(() => {
                  const outfitCallout = activeOutfitAirline
                    ? buildAuditedMoneyCallout({
                        airlineIdOrName: activeOutfitAirline.id,
                        fareFamilyId: activeOutfitFareFamily?.id,
                        routeRegion,
                        context: 'outfit-calculator',
                        lang,
                        outfitOverVolume: showOverWarning,
                        outfitPackMode:
                          packMode === 'CARRY_ON_PLUS_CHECKED' ? 'TWO_BAG_SPLIT' : 'CARRY_ON_ONLY',
                        outfitGrossCheckedLbs:
                          packMode === 'CARRY_ON_PLUS_CHECKED'
                            ? twoBagSplit.checked.grossWeightLbs
                            : round1(totalPackedWithExtrasLbs + carryOnTareLbs)
                      })
                    : null;

                  const promptEn = showOverWarning
                    ? `Your ${nights}-night ${ladder.tier} wardrobe exceeds ${carryOnCapL} L carry-on space — save this plan to a live trip to tune bags or swaps.`
                    : `Your ${nights}-night ${ladder.tier} outfit plan (~${formatWeight(effectiveWeightLbs)}) is ready — save it to a live trip checklist with weight & TSA rules.`;
                  const promptFr = showOverWarning
                    ? `Votre garde-robe ${ladder.tier} (${nights} ${nights <= 1 ? 'nuit' : 'nuits'}) dépasse le volume cabine de ${carryOnCapL} L — enregistrez ce plan dans un voyage pour ajuster vos bagages.`
                    : `Votre plan ${ladder.tier} (${nights} ${nights <= 1 ? 'nuit' : 'nuits'}, ~${formatWeight(effectiveWeightLbs)}) est prêt — enregistrez-le dans une liste de voyage avec balances et TSA.`;

                  return (
                    <ResultConversionCallout
                      hasResult={true}
                      moneyCallout={outfitCallout}
                      resultPromptEn={promptEn}
                      resultPromptFr={promptFr}
                      saveTripHref={lPath(
                        activeOutfitAirline
                          ? `/?action=new_trip&mode=PLANE&carrier=${encodeURIComponent(activeOutfitAirline.name)}`
                          : '/?action=new_trip&mode=PLANE'
                      )}
                    />
                  );
                })()}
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

        <div className="min-[480px]:hidden space-y-2">
          {rotationDays.map((day) => (
            <div
              key={`calc-mob-${day.dayNumber}`}
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2"
            >
              <div className="font-bold text-purple-700 dark:text-purple-400 text-xs tabular-nums">
                {isFr ? `Jour ${day.dayNumber}` : `Day ${day.dayNumber}`}
              </div>
              <div className="space-y-1.5">
                <label className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="w-14 shrink-0 font-bold text-slate-600 dark:text-slate-300">
                    {isFr ? 'Haut' : 'Top'}
                  </span>
                  <select
                    aria-label={isFr ? `Haut Jour ${day.dayNumber}` : `Day ${day.dayNumber} Top`}
                    value={day.topId}
                    onChange={(e) => handleDayChange(day.dayNumber, 'topId', e.target.value)}
                    className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100"
                  >
                    {topOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {formatSlotLabel(opt, lang)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="w-14 shrink-0 font-bold text-slate-600 dark:text-slate-300">
                    {isFr ? 'Bas' : 'Bottom'}
                  </span>
                  <select
                    aria-label={isFr ? `Bas Jour ${day.dayNumber}` : `Day ${day.dayNumber} Bottom`}
                    value={day.bottomId}
                    onChange={(e) => handleDayChange(day.dayNumber, 'bottomId', e.target.value)}
                    className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100"
                  >
                    {bottomOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {formatSlotLabel(opt, lang)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="w-14 shrink-0 font-bold text-slate-600 dark:text-slate-300">
                    {isFr ? 'Couche' : 'Layer'}
                  </span>
                  <select
                    aria-label={isFr ? `Couche Jour ${day.dayNumber}` : `Day ${day.dayNumber} Layer`}
                    value={day.layerId || ''}
                    onChange={(e) =>
                      handleDayChange(day.dayNumber, 'layerId', e.target.value ? e.target.value : null)
                    }
                    className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100"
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

        <div className="hidden min-[480px]:block overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full table-fixed text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-2 sm:px-3 w-14 sm:w-20">{isFr ? 'Jour' : 'Day'}</th>
                <th className="py-2.5 px-1.5 sm:px-3">{isFr ? 'Haut' : 'Top'}</th>
                <th className="py-2.5 px-1.5 sm:px-3">{isFr ? 'Bas' : 'Bottom'}</th>
                <th className="py-2.5 px-1.5 sm:px-3">{isFr ? 'Couche' : 'Layer'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {rotationDays.map((day) => (
                <tr key={day.dayNumber}>
                  <td className="py-2 px-2 sm:px-3 font-bold text-purple-700 dark:text-purple-400 tabular-nums whitespace-nowrap">
                    {isFr ? `Jour ${day.dayNumber}` : `Day ${day.dayNumber}`}
                  </td>
                  <td className="py-2 px-1.5 sm:px-3">
                    <select
                      aria-label={isFr ? `Haut Jour ${day.dayNumber}` : `Day ${day.dayNumber} Top`}
                      value={day.topId}
                      onChange={(e) => handleDayChange(day.dayNumber, 'topId', e.target.value)}
                      className="w-full min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 sm:px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-100"
                    >
                      {topOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {formatSlotLabel(opt, lang)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-1.5 sm:px-3">
                    <select
                      aria-label={isFr ? `Bas Jour ${day.dayNumber}` : `Day ${day.dayNumber} Bottom`}
                      value={day.bottomId}
                      onChange={(e) => handleDayChange(day.dayNumber, 'bottomId', e.target.value)}
                      className="w-full min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 sm:px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-100"
                    >
                      {bottomOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {formatSlotLabel(opt, lang)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-1.5 sm:px-3">
                    <select
                      aria-label={isFr ? `Couche Jour ${day.dayNumber}` : `Day ${day.dayNumber} Layer`}
                      value={day.layerId || ''}
                      onChange={(e) =>
                        handleDayChange(day.dayNumber, 'layerId', e.target.value ? e.target.value : null)
                      }
                      className="w-full min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 sm:px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-100"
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
