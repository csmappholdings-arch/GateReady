import React, { useEffect, useMemo, useState } from 'react';
import { PageLayout } from './PageLayout';
import { trackEventOnce } from '../utils/analytics';
import { useLanguage } from '../i18n/LanguageContext';
import { OUTFIT_CALCULATOR_FAQS } from '../data/faqData';
import { OUTFIT_CALCULATOR_FAQS_FR } from '../i18n/faqFr';
import { OUTFIT_CALCULATOR_FAQS_ZH } from '../i18n/faqZh';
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
import { buildAuditedMoneyCallout, resolveAirlineGuideFromParam } from '../utils/auditedFeeCallout';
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

const TRIP_TYPES: Array<{ id: OutfitTripType; en: string; fr: string; zh: string }> = [
  { id: 'casual', en: 'Casual / Sightseeing', fr: 'Loisirs / Découverte', zh: '日常休闲 / 观光' },
  { id: 'business', en: 'Business / Work', fr: 'Affaires / Travail', zh: '商务出差 / 办公' },
  { id: 'warm', en: 'Warm Weather / Beach', fr: 'Climat chaud / Plage', zh: '温暖气候 / 海滩' },
  { id: 'cool', en: 'Cool Weather / Layering', fr: 'Climat frais / Superposition', zh: '凉爽气候 / 多层叠穿' }
];

const OUTFIT_CALC_STORAGE_KEY = 'gateready_outfit_calc_state_v1';

interface StoredCalcState {
  nights: number;
  hasLaundry: boolean;
  tripType: OutfitTripType;
  unit: 'LBS' | 'KG';
  unitExplicit?: boolean;
  packMode: OutfitPackMode;
  carryOnShell: 'HARD_SHELL' | 'FABRIC';
  checkedSize: 'medium' | 'large';
  extrasLiters: ExtrasAllowanceLiters;
  wornOptions: TravelDayWornOptions;
  customDays: OutfitRotationDay[] | null;
  airlineId?: string;
  fareFamilyId?: string;
  routeRegion?: BaggageRouteRegion;
  regionManuallySelected?: boolean;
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
  const { lang, isFr, isZh, lPath } = useLanguage();
  useEffect(() => {
    trackEventOnce(
      'free_tool_opened',
      { tool: 'outfit_calculator', lang },
      'free_tool_opened:outfit_calculator'
    );
  }, [lang]);
  const initialStored = useMemo(() => readStoredCalcState(), []);

  const [nights, setNights] = useState<number>(() =>
    typeof initialStored.nights === 'number' ? clampNights(initialStored.nights) : 4
  );
  const [hasLaundry, setHasLaundry] = useState<boolean>(() => Boolean(initialStored.hasLaundry));
  const [tripType, setTripType] = useState<OutfitTripType>(() => initialStored.tripType || 'casual');
  const [unit, setUnit] = useState<'LBS' | 'KG'>(() => {
    if (initialStored.unitExplicit && initialStored.unit) return initialStored.unit;
    if (typeof window !== 'undefined') {
      try {
        const savedWeight = localStorage.getItem('gateready_weight_unit');
        if (savedWeight === 'KG' || savedWeight === 'LBS') return savedWeight;
        const rawPrefs = localStorage.getItem('gateready_user_preferences');
        if (rawPrefs) {
          const parsed = JSON.parse(rawPrefs);
          if (parsed?.weightUnit === 'KG' || parsed?.weightUnit === 'LBS') return parsed.weightUnit;
        }
      } catch {}
    }
    if (initialStored.unit) return initialStored.unit;
    return isZh ? 'KG' : 'LBS';
  });
  const [unitExplicit, setUnitExplicit] = useState<boolean>(() => Boolean(initialStored.unitExplicit));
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
  const urlParamsInit = useMemo(() => {
    if (typeof window === 'undefined') {
      return { airlineId: undefined as string | undefined, region: undefined as BaggageRouteRegion | undefined };
    }
    const params = new URLSearchParams(window.location.search);
    const rawAirline = params.get('airline');
    const matchedGuide = rawAirline ? resolveAirlineGuideFromParam(rawAirline) : undefined;
    const validGuide = matchedGuide && !isArchivedAirlineGuide(matchedGuide) ? matchedGuide : undefined;
    const rawRegion = params.get('region') as BaggageRouteRegion | null;
    const validRegion = rawRegion && ALL_CALCULATOR_REGIONS.includes(rawRegion) ? rawRegion : undefined;
    return {
      airlineId: validGuide?.id,
      region: validRegion
    };
  }, []);

  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  const [airlineId, setAirlineId] = useState<string>(() =>
    urlParamsInit.airlineId
      ? urlParamsInit.airlineId
      : typeof initialStored.airlineId === 'string'
        ? initialStored.airlineId
        : 'westjet'
  );
  const [routeRegion, setRouteRegion] = useState<BaggageRouteRegion>(() => {
    if (urlParamsInit.region) return urlParamsInit.region;
    if (urlParamsInit.airlineId) return getAirlineBaseRegion(urlParamsInit.airlineId);
    return initialStored.routeRegion && ALL_CALCULATOR_REGIONS.includes(initialStored.routeRegion)
      ? initialStored.routeRegion
      : getAirlineBaseRegion(
          typeof initialStored.airlineId === 'string' && initialStored.airlineId
            ? initialStored.airlineId
            : 'westjet'
        );
  });
  const [regionManuallySelected, setRegionManuallySelected] = useState<boolean>(
    () => Boolean(urlParamsInit.region || initialStored.regionManuallySelected)
  );
  const [fareFamilyId, setFareFamilyId] = useState<string>(() =>
    urlParamsInit.airlineId ? '' : initialStored.fareFamilyId || ''
  );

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
    setHasInteracted(true);
    setAirlineId(nextId);
    setFareFamilyId('');
    if (!regionManuallySelected && nextId) {
      setRouteRegion(getAirlineBaseRegion(nextId));
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!hasInteracted && !initialStored.unit) return;
    try {
      const payload: StoredCalcState = {
        nights,
        hasLaundry,
        tripType,
        unit,
        unitExplicit,
        packMode,
        carryOnShell,
        checkedSize,
        extrasLiters,
        wornOptions,
        customDays,
        airlineId,
        fareFamilyId,
        routeRegion,
        regionManuallySelected
      };
      localStorage.setItem(OUTFIT_CALC_STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }, [
    hasInteracted,
    initialStored.unit,
    unitExplicit,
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
    routeRegion,
    regionManuallySelected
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
    return `${round1(lbs).toFixed(1)} ${isZh || isFr ? 'lb' : 'lbs'}`;
  };

  const handleSetNights = (next: number) => {
    setHasInteracted(true);
    setNights(clampNights(next));
    setCustomDays(null);
  };

  const handleToggleLaundry = (val: boolean) => {
    setHasInteracted(true);
    setHasLaundry(val);
    setCustomDays(null);
  };

  const handleSetTripType = (nextType: OutfitTripType) => {
    setHasInteracted(true);
    setTripType(nextType);
    setCustomDays(null);
  };

  const handleDayChange = (
    dayNumber: number,
    field: 'topId' | 'bottomId' | 'layerId',
    value: string | null
  ) => {
    setHasInteracted(true);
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
    const samples: Array<{ nights: number; label: string; enRange: string; frRange: string; zhRange: string }> = [
      { nights: 2, label: '3-2-1', enRange: '1–3 nights', frRange: '1 à 3 nuits', zhRange: '1–3 晚' },
      { nights: 4, label: '3-3-3', enRange: '4–5 nights', frRange: '4 à 5 nuits', zhRange: '4–5 晚' },
      { nights: 7, label: '5-4-3-2-1', enRange: '6+ nights', frRange: '6 nuits et +', zhRange: '6 晚及以上' }
    ];
    return samples.map((s) => ({
      ...s,
      noLaundry: computeOutfitLadder({ nights: s.nights, hasLaundry: false, tripType }),
      withLaundry: computeOutfitLadder({ nights: s.nights, hasLaundry: true, tripType })
    }));
  }, [tripType]);

  const faqs = isZh ? OUTFIT_CALCULATOR_FAQS_ZH : isFr ? OUTFIT_CALCULATOR_FAQS_FR : OUTFIT_CALCULATOR_FAQS;

  return (
    <PageLayout pathname="/outfit-calculator/">
      {/* Direct Answer Block immediately below Hero H1 */}
      <section className="p-5 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-2">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
          <Shirt className="w-4 h-4 text-purple-600 shrink-0" />
          <span>
            {isZh
              ? `直接解答 — ${ladder.tier} 胶囊公式（${nights} 晚）`
              : isFr
                ? `Réponse directe — Formule ${ladder.tier} (${nights} ${nights <= 1 ? 'nuit' : 'nuits'})`
                : `Direct Answer — ${ladder.tier} Formula (${nights} ${nights === 1 ? 'Night' : 'Nights'})`}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
          {ladder.getSummaryAnswer(lang)}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {isZh
            ? 'GateReady 会按入住晚数自动切换配比阶梯：1–3 晚采用 3-2-1、4–5 晚采用 3-3-3、6 晚及以上采用 5-4-3-2-1。开启途中洗衣即可在满足每日穿搭的同时大幅减轻衣物重量。'
            : isFr
              ? 'GateReady ajuste l’échelle complète automatiquement selon la durée : 3-2-1 pour 1 à 3 nuits, 3-3-3 pour 4 à 5 nuits et 5-4-3-2-1 pour 6 nuits ou plus. Activez la lessive à mi-parcours pour réduire la garde-robe tout en couvrant chaque journée.'
              : 'GateReady scales automatically by trip length: 3-2-1 for 1–3 nights, 3-3-3 for 4–5 nights, and 5-4-3-2-1 for 6+ nights. Toggle mid-trip laundry access below to cut garment weight without repeating stale tops.'}
        </p>
      </section>

      {/* Interactive Calculator Controls + Output Grid */}
      <section className="p-5 sm:p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
              {isZh
                ? '交互式旅行穿搭与衣物件数计算器'
                : isFr
                  ? 'Calculateur interactif de tenues par durée'
                  : 'Interactive Trip Outfit Calculator'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isZh
                ? '调整出行晚数、途中洗衣条件与行程气候类型，立即获取可混搭的衣物件数与重量体积预估。'
                : isFr
                  ? 'Réglez le nombre de nuits, l’accès à la lessive et le type de séjour pour obtenir vos quantités exactes.'
                  : 'Adjust nights, laundry access, and trip type to compute exact mix-and-match garment counts and weight.'}
            </p>
          </div>
          <div className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700 self-start">
            <button
              type="button"
              onClick={() => {
                setHasInteracted(true);
                setUnitExplicit(true);
                setUnit('LBS');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors duration-150 ${
                unit === 'LBS' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              lbs
            </button>
            <button
              type="button"
              onClick={() => {
                setHasInteracted(true);
                setUnitExplicit(true);
                setUnit('KG');
              }}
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
              {isZh ? '住宿晚数（1–30 晚）' : isFr ? 'Nombre de nuits (1–30)' : 'Trip Length in Nights (1–30)'}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={isZh ? '减少晚数' : isFr ? 'Diminuer les nuits' : 'Decrease nights'}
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
                aria-label={isZh ? '增加晚数' : isFr ? 'Augmenter les nuits' : 'Increase nights'}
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
                  {preset} {isZh ? '晚' : isFr ? 'nuits' : 'nights'}
                </button>
              ))}
            </div>
          </div>

          {/* Laundry Toggle */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <WashingMachine className="w-3.5 h-3.5 text-purple-600" />
              <span>{isZh ? '途中能否洗衣' : isFr ? 'Accès à la lessive' : 'Mid-Trip Laundry Access'}</span>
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
                {isZh ? '不可洗衣' : isFr ? 'Sans lessive' : 'No Laundry'}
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
                {isZh ? '途中可洗' : isFr ? 'Avec lessive' : 'Laundry Available'}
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
              <span>{isZh ? '行程类型与气候' : isFr ? 'Type de voyage' : 'Trip Type & Climate'}</span>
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
                  {isZh ? opt.zh : isFr ? opt.fr : opt.en}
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
              {isZh ? '上衣' : isFr ? 'Hauts' : 'Tops'}
            </span>
            <span className="text-2xl font-black text-purple-700 dark:text-purple-400 tabular-nums">
              {effectiveCounts.tops}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isZh ? '下装' : isFr ? 'Bas' : 'Bottoms'}
            </span>
            <span className="text-2xl font-black text-purple-700 dark:text-purple-400 tabular-nums">
              {effectiveCounts.bottoms}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isZh ? '外套 / 外搭' : isFr ? 'Couches' : 'Layers'}
            </span>
            <span className="text-2xl font-black text-purple-700 dark:text-purple-400 tabular-nums">
              {effectiveCounts.layers}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isZh ? '鞋子（双）' : isFr ? 'Chaussures' : 'Shoes'}
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {effectiveCounts.shoes}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isZh ? '内衣袜子（套）' : isFr ? 'Sous-vêt. / chaus.' : 'Undergarments'}
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {effectiveCounts.underwearAndSocks}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">
              {isZh ? '衣物重量预估' : isFr ? 'Poids vêtements est.' : 'Est. Clothing Weight'}
            </span>
            <span className="text-xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
              ~{formatWeight(effectiveWeightLbs)}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
            <span className="text-[10px] font-bold uppercase text-purple-700 dark:text-purple-300 block">
              {isZh ? '衣物占用容积' : isFr ? 'Volume emballé est.' : 'Est. Clothing Volume'}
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
                    {isZh
                      ? '总携带量 vs 登机当日穿着 vs 实际装箱容量'
                      : isFr
                        ? 'Total vs porté à bord vs emballé dans le sac'
                        : 'Total vs. Worn on Travel Day vs. Packed in Bag'}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isZh
                      ? '按常规折叠衣物容积估算 — 一键对比「仅随身登机」与「随身 + 托运双包拆分」模式。'
                      : isFr
                        ? 'Estimations basées sur des volumes standards de garde-robe — comparez un départ en cabine seule ou en 2 bagages (cabine + enregistrée).'
                        : 'Estimates based on typical folded garment volumes — compare carry-on only vs. a real 2-bag carry-on + checked split.'}
                  </p>
                </div>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setHasInteracted(true);
                      setPackMode('CARRY_ON_ONLY');
                    }}
                    className={`px-3 py-1.5 sm:py-1 rounded-lg text-[11px] font-bold cursor-pointer text-center ${
                      packMode === 'CARRY_ON_ONLY' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isZh ? '仅随身登机箱 (35–38 L)' : isFr ? 'Cabine seule (35–38 L)' : 'Carry-on only (35–38 L)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHasInteracted(true);
                      setPackMode('CARRY_ON_PLUS_CHECKED');
                    }}
                    className={`px-3 py-1.5 sm:py-1 rounded-lg text-[11px] font-bold cursor-pointer text-center ${
                      packMode === 'CARRY_ON_PLUS_CHECKED' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isZh ? '随身 + 托运双包模式' : isFr ? 'Cabine + enregistrée (2 sacs)' : 'Carry-on + checked (2 bags)'}
                  </button>
                </div>
              </div>

              {/* Bag size presets & "Everything else" allowance */}
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {isZh ? '随身箱：' : isFr ? 'Cabine :' : 'Carry-on:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setHasInteracted(true);
                      setCarryOnShell('HARD_SHELL');
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      carryOnShell === 'HARD_SHELL'
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isZh ? '35 L 硬壳箱' : isFr ? 'Coque rigide 35 L' : '35 L Hard-shell'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHasInteracted(true);
                      setCarryOnShell('FABRIC');
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      carryOnShell === 'FABRIC'
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isZh ? '38 L 软面箱' : isFr ? 'Tissu 38 L' : '38 L Fabric'}
                  </button>
                </div>

                {packMode === 'CARRY_ON_PLUS_CHECKED' && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {isZh ? '托运箱：' : isFr ? 'Enregistrée :' : 'Checked:'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setHasInteracted(true);
                        setCheckedSize('medium');
                      }}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                        checkedSize === 'medium'
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isZh ? '65 L 中号箱' : isFr ? 'Moyenne 65 L' : '65 L Medium'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHasInteracted(true);
                        setCheckedSize('large');
                      }}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                        checkedSize === 'large'
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isZh ? '85 L 大号箱' : isFr ? 'Grande 85 L' : '85 L Large'}
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {isZh ? '其他物品预留（洗漱/数码估计）：' : isFr ? 'Tout le reste (toilette/tech est.) :' : 'Everything else (toiletries/tech est.):'}
                  </span>
                  {([0, 5, 10] as const).map((liters) => (
                    <button
                      key={liters}
                      type="button"
                      onClick={() => {
                        setHasInteracted(true);
                        setExtrasLiters(liters);
                      }}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer tabular-nums ${
                        extrasLiters === liters
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {liters === 0 ? (isZh ? '0 L（仅限衣物）' : isFr ? '0 L (vêt. seuls)' : '0 L (clothes only)') : `+${liters} L`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-semibold text-slate-600 dark:text-slate-300 mr-1">
                  {isZh ? '登机时身上穿着：' : isFr ? 'Portés à l’embarquement :' : 'Worn at boarding:'}
                </span>
                {[
                  { key: 'bottom' as const, en: '1 Bottom (−1.8 L)', fr: '1 Bas (−1,8 L)', zh: '1 条下装 (−1.8 L)', disabled: effectiveCounts.bottoms === 0 },
                  { key: 'layer' as const, en: '1 Layer (−2.2 L)', fr: '1 Couche (−2,2 L)', zh: '1 件外搭 (−2.2 L)', disabled: effectiveCounts.layers === 0 },
                  { key: 'shoes' as const, en: '1 Pair Shoes (−3.5 L)', fr: '1 Chaussures (−3,5 L)', zh: '1 双鞋子 (−3.5 L)', disabled: effectiveCounts.shoes === 0 }
                ].map((opt) => {
                  const active = wornOptions[opt.key] && !opt.disabled;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => {
                        setHasInteracted(true);
                        setWornOptions((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }));
                      }}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer disabled:opacity-40 ${
                        active
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      {isZh ? opt.zh : isFr ? opt.fr : opt.en}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    {isZh ? '衣物 + 预留合计（估）' : isFr ? 'Total + extras (est.)' : 'Total + Extras (est.)'}
                  </span>
                  <span className="font-black text-slate-900 dark:text-white">
                    ~{formatWeight(round1(packSummary.totalWeightLbs + extrasWeightLbs))} · ~{round1(packSummary.totalVolumeL + extrasLiters).toFixed(1)} L
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">
                    {isZh ? '登机穿着减重（估）' : isFr ? 'Portés le jour du vol (est.)' : 'Worn Travel Day (est.)'}
                  </span>
                  <span className="font-black text-emerald-700 dark:text-emerald-300">
                    −{formatWeight(packSummary.wornWeightLbs)} · −{packSummary.wornVolumeL.toFixed(1)} L
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
                  <span className="text-[10px] font-bold uppercase text-purple-700 dark:text-purple-300 block">
                    {isZh ? '实际装入行李净载荷（估）' : isFr ? 'Charge nette emballée (est.)' : 'Net Packed Load (est.)'}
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
                      {isZh
                        ? `随身箱装载度（${carryOnCapL} L 可用 · 空箱皮重 ${formatWeight(carryOnTareLbs)}）`
                        : isFr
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
                        ? isZh
                          ? `超出 +${singleOverL.toFixed(1)} L`
                          : isFr
                            ? `+${singleOverL.toFixed(1)} L au-dessus`
                            : `+${singleOverL.toFixed(1)} L over`
                        : isZh
                          ? `余量约 ${singleRemainingL.toFixed(1)} L`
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
                      title: isZh
                        ? `随身登机箱 (${twoBagSplit.carryOn.capacityL} L)`
                        : isFr
                          ? `Bagage de cabine (${twoBagSplit.carryOn.capacityL} L)`
                          : `Carry-On Bag (${twoBagSplit.carryOn.capacityL} L)`,
                      desc: isZh
                        ? `${twoBagSplit.carryOn.topCount} 备用上衣 · ${twoBagSplit.carryOn.layerCount} 外搭 · ${twoBagSplit.carryOn.underwearCount} 内衣袜${twoBagSplit.carryOn.extrasVolumeL > 0 ? ` · ${twoBagSplit.carryOn.extrasVolumeL} L 洗漱数码` : ''}`
                        : isFr
                          ? `${twoBagSplit.carryOn.topCount} haut · ${twoBagSplit.carryOn.layerCount} couche · ${twoBagSplit.carryOn.underwearCount} sous-vêt.${twoBagSplit.carryOn.extrasVolumeL > 0 ? ` · ${twoBagSplit.carryOn.extrasVolumeL} L trousse/tech` : ''}`
                          : `${twoBagSplit.carryOn.topCount} spare top · ${twoBagSplit.carryOn.layerCount} layer · ${twoBagSplit.carryOn.underwearCount} undergarments${twoBagSplit.carryOn.extrasVolumeL > 0 ? ` · ${twoBagSplit.carryOn.extrasVolumeL} L 3-1-1/tech` : ''}`,
                      bag: twoBagSplit.carryOn
                    },
                    {
                      key: 'checked',
                      title: isZh
                        ? `托运大箱 (${twoBagSplit.checked.capacityL} L)`
                        : isFr
                          ? `Valise enregistrée (${twoBagSplit.checked.capacityL} L)`
                          : `Checked Suitcase (${twoBagSplit.checked.capacityL} L)`,
                      desc: isZh
                        ? `${twoBagSplit.checked.topCount} 上衣 · ${twoBagSplit.checked.bottomCount} 下装 · ${twoBagSplit.checked.layerCount} 外搭 · ${twoBagSplit.checked.shoesCount} 鞋子${twoBagSplit.checked.extraSetCount > 0 ? ` · ${twoBagSplit.checked.extraSetCount} 额外内衣组` : ''}${twoBagSplit.checked.extrasVolumeL > 0 ? ` · ${twoBagSplit.checked.extrasVolumeL} L 其他` : ''}`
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
                              ? isZh
                                ? `超出 +${card.bag.overVolumeL.toFixed(1)} L`
                                : isFr
                                  ? `+${card.bag.overVolumeL.toFixed(1)} L dépassement`
                                  : `+${card.bag.overVolumeL.toFixed(1)} L over`
                              : isZh
                                ? `余量 ~${card.bag.remainingVolumeL.toFixed(1)} L`
                                : isFr
                                  ? `~${card.bag.remainingVolumeL.toFixed(1)} L libres`
                                  : `~${card.bag.remainingVolumeL.toFixed(1)} L left`}
                            {' · '}~{formatWeight(card.bag.grossWeightLbs)} {isZh ? '毛重' : isFr ? 'brut' : 'gross'}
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
                      {isZh
                        ? '箱体可能无法拉上 — 预估容积超出可用容量（> 100%）'
                        : isFr
                          ? 'Ne fermera pas — capacité estimée dépassée (> 100 %)'
                          : "Won't fit — estimated volume exceeds bag capacity (> 100%)"}
                    </span>
                  </div>
                  <ul className="list-disc pl-5 text-[11px] space-y-0.5 text-rose-800 dark:text-rose-200">
                    <li>
                      {isZh
                        ? '登机当天穿着最重的鞋子、长裤与厚外套（立省 7.5 L）。'
                        : isFr
                          ? 'Portez vos chaussures les plus lourdes, votre jean et votre couche extérieure le jour du vol (−7,5 L).'
                          : 'Wear your heaviest shoes, bottom, and outer layer on travel day (−7.5 L saved).'}
                    </li>
                    <li>
                      {isZh
                        ? '开启“途中可洗”减少自带上衣数量，或调低“其他物品预留”体积。'
                        : isFr
                          ? 'Activez la lessive à mi-parcours ou réduisez la marge « Tout le reste ».'
                          : 'Enable mid-trip laundry or trim non-essential extras volume.'}
                    </li>
                    <li>
                      {isZh
                        ? '改选 38 L 软面随身箱，或切换为“随身 + 托运双包模式”。'
                        : isFr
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
                    <strong>
                      {isZh ? '接近满载（90–100%）：' : isFr ? 'Remplissage serré (90–100 %) :' : 'Tight fit (90–100%):'}
                    </strong>{' '}
                    {isZh
                      ? '拉链余量有限，回程采购可能装不下，建议将最厚的外套穿在身上登机。'
                      : isFr
                        ? 'Peu de marge pour les fermetures éclair ou vos achats de retour. Songez à porter votre couche la plus volumineuse à bord.'
                        : 'Very little margin left for zippers or return souvenirs. Consider wearing your heaviest layer on travel day.'}
                  </span>
                </div>
              )}

              {/* Optional Airline / Fare / Route Fee Impact Check */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                  <div className="min-w-0">
                    <label
                      htmlFor="outfit-airline-select"
                      className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      {isZh
                        ? '航空公司（可选 · 查行李费用影响）'
                        : isFr
                          ? 'Compagnie (optionnel · frais bagages)'
                          : 'Airline (optional · bag fee check)'}
                    </label>
                    <select
                      id="outfit-airline-select"
                      value={airlineId}
                      onChange={(e) => handleSelectOutfitAirline(e.target.value)}
                      className="w-full min-w-0 h-9 px-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                    >
                      <option value="">
                        {isZh ? '不选航司（跳过费用测算）' : isFr ? 'Aucune (ignorer la vérif. des frais)' : 'None (skip fee check)'}
                      </option>
                      {AIRLINE_GUIDES.filter((g) => !isArchivedAirlineGuide(g))
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((guide) => (
                          <option key={guide.id} value={guide.id}>
                            {guide.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label
                      htmlFor="outfit-fare-select"
                      className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      {isZh ? '票价等级 / 舱位' : isFr ? 'Famille tarifaire' : 'Fare Tier'}
                    </label>
                    <select
                      id="outfit-fare-select"
                      disabled={outfitFareFamilies.length === 0}
                      value={fareFamilyId}
                      onChange={(e) => {
                        setHasInteracted(true);
                        setFareFamilyId(e.target.value);
                      }}
                      className="w-full min-w-0 h-9 px-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold disabled:opacity-50"
                    >
                      {outfitFareFamilies.length === 0 ? (
                        <option value="">{isZh ? '不适用' : isFr ? 'Non applicable' : 'N/A'}</option>
                      ) : (
                        outfitFareFamilies.map((fam) => (
                          <option key={fam.id} value={fam.id}>
                            {fam.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label
                      htmlFor="outfit-region-select"
                      className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
                    >
                      {isZh ? '航线区域' : isFr ? 'Région de la liaison' : 'Route Region'}
                    </label>
                    <select
                      id="outfit-region-select"
                      disabled={!activeOutfitAirline}
                      value={routeRegion}
                      onChange={(e) => {
                        setHasInteracted(true);
                        setRouteRegion(e.target.value as BaggageRouteRegion);
                        setRegionManuallySelected(true);
                      }}
                      className="w-full min-w-0 h-9 px-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold disabled:opacity-50"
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
                    : `Your ${nights}-night ${ladder.tier} outfit plan (~${formatWeight(effectiveWeightLbs)}) is ready — save it to a live trip checklist with software weight meters & TSA rules.`;
                  const promptFr = showOverWarning
                    ? `Votre garde-robe ${ladder.tier} (${nights} ${nights <= 1 ? 'nuit' : 'nuits'}) dépasse le volume cabine de ${carryOnCapL} L — enregistrez ce plan dans un voyage pour ajuster vos bagages.`
                    : `Votre plan ${ladder.tier} (${nights} ${nights <= 1 ? 'nuit' : 'nuits'}, ~${formatWeight(effectiveWeightLbs)}) est prêt — enregistrez-le dans une liste de voyage avec jauges de poids et TSA.`;
                  const promptZh = showOverWarning
                    ? `您的 ${nights} 晚 ${ladder.tier} 衣物清单已超出 ${carryOnCapL} L 随身箱容量 — 将此计划保存到行程中即可微调行李分配。`
                    : `您的 ${nights} 晚 ${ladder.tier} 穿搭计划（约 ${formatWeight(effectiveWeightLbs)}）已生成 — 保存到行程清单即可同步软件行李秤与 TSA 安检核查。`;

                  const checkedParam = packMode === 'CARRY_ON_PLUS_CHECKED' ? 1 : 0;
                  const fareParam = activeOutfitFareFamily?.id ? `&fare=${encodeURIComponent(activeOutfitFareFamily.id)}` : '';

                  return (
                    <ResultConversionCallout
                      hasResult={true}
                      hasUserInteracted={hasInteracted}
                      moneyCallout={outfitCallout}
                      resultPromptEn={promptEn}
                      resultPromptFr={promptFr}
                      resultPromptZh={promptZh}
                      saveTripHref={lPath(
                        activeOutfitAirline
                          ? `/?action=new_trip&mode=PLANE&carrier=${encodeURIComponent(activeOutfitAirline.name)}&checked=${checkedParam}&carryon=1${fareParam}`
                          : `/?action=new_trip&mode=PLANE&checked=${checkedParam}&carryon=1`
                      )}
                      saveConfig={{
                        airlineName: activeOutfitAirline?.name,
                        fareFamilyId: activeOutfitFareFamily?.id,
                        bags: [
                          {
                            type: 'CARRY_ON',
                            label: isZh ? '随身登机箱' : isFr ? 'Valise de cabine' : 'Carry-On Roller',
                            material: carryOnShell
                          },
                          ...(packMode === 'CARRY_ON_PLUS_CHECKED'
                            ? [
                                {
                                  type: 'CHECKED' as const,
                                  label: isZh ? '托运行李' : isFr ? 'Bagage enregistré' : 'Checked Suitcase',
                                  material: 'HARD_SHELL' as const
                                }
                              ]
                            : [])
                        ]
                      }}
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
              <span>{isZh ? '每日穿搭轮换排期预览' : isFr ? 'Rotation quotidienne des tenues' : 'Per-Day Outfit Rotation Preview'}</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isZh
                ? '可自由更改任意一天的上衣、下装或外搭编号，上方所需的总件数与重量将自动同步更新。'
                : isFr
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
              <span>{isZh ? '重置每日轮换' : isFr ? 'Réinitialiser la rotation' : 'Reset Rotation'}</span>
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
                {isZh ? `第 ${day.dayNumber} 天` : isFr ? `Jour ${day.dayNumber}` : `Day ${day.dayNumber}`}
              </div>
              <div className="space-y-1.5">
                <label className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="w-14 shrink-0 font-bold text-slate-600 dark:text-slate-300">
                    {isZh ? '上衣' : isFr ? 'Haut' : 'Top'}
                  </span>
                  <select
                    aria-label={isZh ? `第 ${day.dayNumber} 天上衣` : isFr ? `Haut Jour ${day.dayNumber}` : `Day ${day.dayNumber} Top`}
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
                    {isZh ? '下装' : isFr ? 'Bas' : 'Bottom'}
                  </span>
                  <select
                    aria-label={isZh ? `第 ${day.dayNumber} 天下装` : isFr ? `Bas Jour ${day.dayNumber}` : `Day ${day.dayNumber} Bottom`}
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
                    {isZh ? '外搭' : isFr ? 'Couche' : 'Layer'}
                  </span>
                  <select
                    aria-label={isZh ? `第 ${day.dayNumber} 天外搭` : isFr ? `Couche Jour ${day.dayNumber}` : `Day ${day.dayNumber} Layer`}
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
                <th className="py-2.5 px-2 sm:px-3 w-14 sm:w-20">{isZh ? '天数' : isFr ? 'Jour' : 'Day'}</th>
                <th className="py-2.5 px-1.5 sm:px-3">{isZh ? '上衣' : isFr ? 'Haut' : 'Top'}</th>
                <th className="py-2.5 px-1.5 sm:px-3">{isZh ? '下装' : isFr ? 'Bas' : 'Bottom'}</th>
                <th className="py-2.5 px-1.5 sm:px-3">{isZh ? '外搭' : isFr ? 'Couche' : 'Layer'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {rotationDays.map((day) => (
                <tr key={day.dayNumber}>
                  <td className="py-2 px-2 sm:px-3 font-bold text-purple-700 dark:text-purple-400 tabular-nums whitespace-nowrap">
                    {isZh ? `第 ${day.dayNumber} 天` : isFr ? `Jour ${day.dayNumber}` : `Day ${day.dayNumber}`}
                  </td>
                  <td className="py-2 px-1.5 sm:px-3">
                    <select
                      aria-label={isZh ? `第 ${day.dayNumber} 天上衣` : isFr ? `Haut Jour ${day.dayNumber}` : `Day ${day.dayNumber} Top`}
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
                      aria-label={isZh ? `第 ${day.dayNumber} 天下装` : isFr ? `Bas Jour ${day.dayNumber}` : `Day ${day.dayNumber} Bottom`}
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
                      aria-label={isZh ? `第 ${day.dayNumber} 天外搭` : isFr ? `Couche Jour ${day.dayNumber}` : `Day ${day.dayNumber} Layer`}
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
            {isZh
              ? '胶囊衣橱公式对照表：3-2-1、3-3-3 与 5-4-3-2-1 阶梯'
              : isFr
                ? 'Tableau de référence : paliers 3-2-1, 3-3-3 et 5-4-3-2-1'
                : 'Outfit-Count Ladder: 3-2-1, 3-3-3 & 5-4-3-2-1 Reference Table'}
          </span>
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">{isZh ? '胶囊公式' : isFr ? 'Palier' : 'Ladder Tier'}</th>
                <th className="py-3 px-4">{isZh ? '适用天数' : isFr ? 'Durée' : 'Stay Length'}</th>
                <th className="py-3 px-4">{isZh ? '不洗衣（上 / 下 / 外）' : isFr ? 'Sans lessive (H / B / C)' : 'Standard (Tops / Bottoms / Layers)'}</th>
                <th className="py-3 px-4">{isZh ? '可洗衣（上 / 下 / 外）' : isFr ? 'Avec lessive (H / B / C)' : 'With Laundry (Tops / Bottoms / Layers)'}</th>
                <th className="py-3 px-4">{isZh ? '洗衣节省空间' : isFr ? 'Économie lessive' : 'Laundry Weight Saved'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {tierReferenceRows.map((row) => (
                <tr key={row.label} className={ladder.tier === row.label ? 'bg-purple-50/50 dark:bg-purple-950/30' : ''}>
                  <td className="py-3 px-4 font-black text-purple-700 dark:text-purple-400">{row.label}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                    {isZh ? row.zhRange : isFr ? row.frRange : row.enRange}
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    {row.noLaundry.counts.tops} / {row.noLaundry.counts.bottoms} / {row.noLaundry.counts.layers} (~{formatWeight(row.noLaundry.estimatedWeightLbs)} · ~{row.noLaundry.estimatedVolumeLiters.toFixed(1)} L {isZh ? '估' : isFr ? 'est.' : 'est.'})
                  </td>
                  <td className="py-3 px-4 tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                    {row.withLaundry.counts.tops} / {row.withLaundry.counts.bottoms} / {row.withLaundry.counts.layers} (~{formatWeight(row.withLaundry.estimatedWeightLbs)} · ~{row.withLaundry.estimatedVolumeLiters.toFixed(1)} L {isZh ? '估' : isFr ? 'est.' : 'est.'})
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    −{row.withLaundry.laundrySavedPieces} {isZh ? '件' : isFr ? 'articles' : 'items'} (~{formatWeight(row.withLaundry.laundrySavedWeightLbs)} · ~{row.withLaundry.laundrySavedVolumeLiters.toFixed(1)} L {isZh ? '估' : isFr ? 'est.' : 'est.'})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs flex items-start gap-2.5 text-slate-600 dark:text-slate-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            {isZh
              ? '在任何 GateReady 行程工作区中，生成的穿搭单品可直接装入您选定的行李箱，实时驱动软件行李秤、皮重扣除和航司限额检查。'
              : isFr
                ? 'Dans votre espace voyage GateReady, chaque pièce générée s’ajoute directement à vos jauges de poids logicielles avec déduction du poids à vide (tare) et vérification de conformité.'
                : 'Inside any GateReady trip workspace, outfit items pack directly into your selected bag and feed software bag weight meters, tare deduction, and carrier limits.'}
          </span>
        </div>
      </section>

      {/* Verbatim FAQs */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            {isZh ? '常见问题 — 旅行穿搭件数计算器' : isFr ? 'FAQ — Calculateur du nombre de tenues' : 'Trip Outfit Calculator FAQs'}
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
            {isZh ? '7 天胶囊打包清单 →' : isFr ? 'Liste de bagages 7 jours →' : '7-Day Packing List →'}
          </a>
          <a href={lPath('/carry-on-checker/')} className="hover:underline">
            {isZh ? '随身行李尺寸检查 →' : isFr ? 'Vérificateur format cabine →' : 'Carry-On Checker →'}
          </a>
          <a href={lPath('/tsa-liquids-checker/')} className="hover:underline">
            {isZh ? 'TSA / CATSA 液体检查 →' : isFr ? 'Vérificateur liquides TSA / ACSTA →' : 'TSA Liquids Checker →'}
          </a>
          <a href={lPath('/tare-weight/')} className="hover:underline">
            {isZh ? '空箱皮重指南 →' : isFr ? 'Guide du poids à vide (tare) →' : 'Tare Weight Guide →'}
          </a>
        </div>
        <a
          href={lPath('/?action=new_trip')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{isZh ? '套用此穿搭创建行程' : isFr ? 'Planifier mon voyage avec ces tenues' : 'Start a Trip With This Outfit Plan'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </section>
    </PageLayout>
  );
};
