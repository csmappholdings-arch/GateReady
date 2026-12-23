import React, { useState, useMemo, useEffect } from 'react';
import { 
  AIRLINE_BAGGAGE_FEES, 
  calculateTripBaggageFees, 
  BagFeeCalculationResult 
} from '../data/baggageFeeData';
import { getAirlineFareFamilies, getAirlineBaseRegion } from '../data/airlineFareFamilies';
import {
  BaggageRouteRegion,
  ALL_CALCULATOR_REGIONS,
  getRouteRegionLabel,
  getRouteRegionShortLabel
} from '../data/routeRegions';
import {
  AIRLINE_GUIDES,
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  formatAirlineFee,
  getAirlineCalculatorPath,
  getBaselineFirstBagContext,
  isArchivedAirlineGuide
} from '../data/airlineGuidesData';
import { CALCULATOR_INTRO_COPY, SEARCH_STRENGTHENED_GUIDE_LINKS } from '../data/airlineGuideSections';
import { SocialLinks } from '../components/SocialLinks';
import { PublicHeader } from '../components/PublicHeader';
import { applySeoHead } from './PageLayout';
import { useLanguage, LanguageSwitcher } from '../i18n/LanguageContext';
import { getPageMetaForLang } from '../i18n/pagesFr';
import { trackEventOnce } from '../utils/analytics';
import {
  CALCULATOR_INTRO_COPY_FR,
  SEARCH_STRENGTHENED_GUIDE_LINKS_FR,
  formatAirlineFeeFr,
  getLocalizedAirlineGuide,
  localizeFareFamily,
  translateBagFeeResult
} from '../i18n/airlinesFr';
import {
  CALCULATOR_INTRO_COPY_ZH,
  SEARCH_STRENGTHENED_GUIDE_LINKS_ZH,
  formatAirlineFeeZh
} from '../i18n/airlinesZh';
import { 
  Receipt, 
  Calculator, 
  Plane, 
  Luggage, 
  AlertTriangle, 
  CheckCircle2, 
  ExternalLink, 
  ArrowRight,
  ShieldCheck,
  HelpCircle,
  Info
} from 'lucide-react';
import { BagType } from '../types/travel';
import { buildAuditedMoneyCallout, resolveAirlineGuideFromParam } from '../utils/auditedFeeCallout';
import { ResultConversionCallout } from '../components/ResultConversionCallout';
import { savePendingToolSave } from '../utils/pendingToolSave';

export interface InteractiveBaggageCalculatorCardProps {
  initialAirlineName?: string;
  navigateOnAirlineChange?: boolean;
  initialCheckedCount?: number;
  initialCarryOnCount?: number;
  onOpenTripBuilder?: (carrier: string, checkedCount: number, carryOnCount: number) => void;
}

const FEE_CALC_STORAGE_KEY = 'gateready_fee_calculator_state_v1';

interface StoredFeeCalcState {
  selectedAirlineName?: string;
  selectedRouteRegion?: BaggageRouteRegion;
  regionManuallySelected?: boolean;
  selectedFareFamilyId?: string;
  checkedCount?: number;
  carryOnCount?: number;
}

function getFeeCalcStorageKey(initialAirlineName?: string): string {
  if (initialAirlineName) {
    const slug = initialAirlineName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return `${FEE_CALC_STORAGE_KEY}_${slug}`;
  }
  return FEE_CALC_STORAGE_KEY;
}

function readStoredFeeCalcState(initialAirlineName?: string): StoredFeeCalcState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getFeeCalcStorageKey(initialAirlineName));
    if (!raw) return {};
    return JSON.parse(raw) as StoredFeeCalcState;
  } catch {
    return {};
  }
}

export const InteractiveBaggageCalculatorCard: React.FC<InteractiveBaggageCalculatorCardProps> = ({
  initialAirlineName,
  navigateOnAirlineChange = false,
  initialCheckedCount = 2,
  initialCarryOnCount = 1,
  onOpenTripBuilder
}) => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const initialStored = useMemo(() => readStoredFeeCalcState(initialAirlineName), [initialAirlineName]);
  const urlParamsInit = useMemo(() => {
    if (typeof window === 'undefined') {
      return { airlineName: undefined as string | undefined, airlineId: undefined as string | undefined, region: undefined as BaggageRouteRegion | undefined };
    }
    const params = new URLSearchParams(window.location.search);
    const urlAirline = params.get('airline');
    const guideMatch = urlAirline ? resolveAirlineGuideFromParam(urlAirline) : undefined;
    const rawRegion = params.get('region') as BaggageRouteRegion | null;
    const validRegion = rawRegion && ALL_CALCULATOR_REGIONS.includes(rawRegion) ? rawRegion : undefined;
    return {
      airlineName: guideMatch?.name,
      airlineId: guideMatch?.id,
      region: validRegion
    };
  }, []);

  // Query param support: ?airline=WestJet or ?airline=flair-airlines; otherwise preserve across locale switch
  const [selectedAirlineName, setSelectedAirlineName] = useState(() => {
    if (initialAirlineName) return initialAirlineName;
    if (urlParamsInit.airlineName) return urlParamsInit.airlineName;
    if (initialStored.selectedAirlineName) {
      const matched = AIRLINE_BAGGAGE_FEES.find(
        (a) => a.airlineName.toLowerCase() === initialStored.selectedAirlineName?.toLowerCase()
      );
      if (matched) return matched.airlineName;
    }
    return 'WestJet'; // Default WestJet to immediately demonstrate published fare families & fees
  });

  const [selectedRouteRegion, setSelectedRouteRegion] = useState<BaggageRouteRegion>(() => {
    if (urlParamsInit.region) return urlParamsInit.region;
    if (initialAirlineName) {
      if (initialStored.selectedRouteRegion && ALL_CALCULATOR_REGIONS.includes(initialStored.selectedRouteRegion)) {
        return initialStored.selectedRouteRegion;
      }
      const matched = AIRLINE_BAGGAGE_FEES.find(
        (a) => a.airlineName.toLowerCase() === initialAirlineName.toLowerCase()
      );
      if (matched) return getAirlineBaseRegion(matched.airlineId);
    }
    if (urlParamsInit.airlineId) return getAirlineBaseRegion(urlParamsInit.airlineId);
    if (initialStored.selectedRouteRegion && ALL_CALCULATOR_REGIONS.includes(initialStored.selectedRouteRegion)) {
      return initialStored.selectedRouteRegion;
    }
    if (initialStored.selectedAirlineName) {
      const matched = AIRLINE_BAGGAGE_FEES.find(
        (a) => a.airlineName.toLowerCase() === initialStored.selectedAirlineName?.toLowerCase()
      );
      if (matched) return getAirlineBaseRegion(matched.airlineId);
    }
    return 'NORTH_AMERICA_SUN';
  });
  const [regionManuallySelected, setRegionManuallySelected] = useState(
    () => Boolean(urlParamsInit.region || initialStored.regionManuallySelected)
  );

  const [selectedCabin] = useState<string>('Main Cabin / Economy');
  const [checkedCount, setCheckedCount] = useState<number>(() =>
    typeof initialStored.checkedCount === 'number' ? initialStored.checkedCount : initialCheckedCount
  );
  const [carryOnCount, setCarryOnCount] = useState<number>(() =>
    typeof initialStored.carryOnCount === 'number' ? initialStored.carryOnCount : initialCarryOnCount
  );
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  const prevInitialAirlineRef = React.useRef(initialAirlineName);
  useEffect(() => {
    if (!initialAirlineName) return;
    const isInitialAirlineChange = prevInitialAirlineRef.current !== initialAirlineName;
    prevInitialAirlineRef.current = initialAirlineName;
    setSelectedAirlineName(initialAirlineName);
    if (isInitialAirlineChange) {
      const storedForNext = readStoredFeeCalcState(initialAirlineName);
      setSelectedFareFamilyId(storedForNext.selectedFareFamilyId || '');
      setRegionManuallySelected(Boolean(storedForNext.regionManuallySelected));
      if (storedForNext.selectedRouteRegion && ALL_CALCULATOR_REGIONS.includes(storedForNext.selectedRouteRegion)) {
        setSelectedRouteRegion(storedForNext.selectedRouteRegion);
      } else {
        const nextRec = AIRLINE_BAGGAGE_FEES.find(
          (a) => a.airlineName.toLowerCase() === initialAirlineName.toLowerCase()
        );
        if (nextRec) {
          setSelectedRouteRegion(getAirlineBaseRegion(nextRec.airlineId));
        }
      }
      if (typeof storedForNext.checkedCount === 'number') setCheckedCount(storedForNext.checkedCount);
      if (typeof storedForNext.carryOnCount === 'number') setCarryOnCount(storedForNext.carryOnCount);
    }
  }, [initialAirlineName]);

  const activeRecord = useMemo(() => {
    return AIRLINE_BAGGAGE_FEES.find((a) => a.airlineName === selectedAirlineName) || AIRLINE_BAGGAGE_FEES[0];
  }, [selectedAirlineName]);

  const airlineFareFamilies = useMemo(() => {
    return getAirlineFareFamilies(activeRecord.airlineId || activeRecord.airlineName, selectedRouteRegion).map((fam) =>
      localizeFareFamily(fam, activeRecord.airlineId, lang)
    );
  }, [activeRecord, selectedRouteRegion, lang]);

  const [selectedFareFamilyId, setSelectedFareFamilyId] = useState<string>(() =>
    urlParamsInit.airlineName ? '' : initialStored.selectedFareFamilyId || ''
  );

  useEffect(() => {
    if (!selectedFareFamilyId || !airlineFareFamilies.some((f) => f.id === selectedFareFamilyId)) {
      const defaultFam = airlineFareFamilies.find((f) => f.isDefault) || airlineFareFamilies[0];
      setSelectedFareFamilyId(defaultFam ? defaultFam.id : '');
    }
  }, [airlineFareFamilies, selectedFareFamilyId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!hasInteracted && !initialStored.selectedAirlineName && !initialStored.selectedFareFamilyId) return;
    try {
      const payload: StoredFeeCalcState = {
        selectedAirlineName: initialAirlineName ? undefined : selectedAirlineName,
        selectedRouteRegion,
        regionManuallySelected,
        selectedFareFamilyId,
        checkedCount,
        carryOnCount
      };
      localStorage.setItem(getFeeCalcStorageKey(initialAirlineName), JSON.stringify(payload));
    } catch {}
  }, [
    hasInteracted,
    initialAirlineName,
    initialStored.selectedAirlineName,
    initialStored.selectedFareFamilyId,
    selectedAirlineName,
    selectedRouteRegion,
    regionManuallySelected,
    selectedFareFamilyId,
    checkedCount,
    carryOnCount
  ]);

  const activeGuide = useMemo(() => {
    return AIRLINE_GUIDES.find((g) => g.name === activeRecord.airlineName);
  }, [activeRecord]);

  const activeFareFamily = useMemo(() => {
    return airlineFareFamilies.find((f) => f.id === selectedFareFamilyId) || airlineFareFamilies.find((f) => f.isDefault) || airlineFareFamilies[0];
  }, [airlineFareFamilies, selectedFareFamilyId]);

  // Build synthetic bag manifest for the fee calculation engine
  const simulatedBags = useMemo(() => {
    const capMatch = activeGuide?.limits.checkedWeightLimit?.match(/(\d+(?:\.\d+)?)\s*lbs/i);
    const defaultCapLbs = capMatch ? parseFloat(capMatch[1]) : 50;
    const checkedCapLbs = activeFareFamily?.checkedWeightCapLbs ?? defaultCapLbs;
    const list: Array<{
      id: string;
      label: string;
      type: BagType;
      currentWeightLbs: number;
      maxWeightLimitLbs?: number;
    }> = [];

    // Checked bags
    for (let i = 0; i < checkedCount; i++) {
      list.push({
        id: `fee-chk-${i + 1}`,
        label: isZh
          ? checkedCount === 1
            ? '托运行李'
            : `第 ${i + 1} 件托运行李`
          : isFr
            ? checkedCount === 1
              ? 'Bagage enregistré'
              : i === 0
                ? '1er bagage enregistré'
                : i === 1
                  ? '2e bagage enregistré'
                  : `${i + 1}e bagage enregistré`
            : checkedCount === 1
              ? 'Checked Bag'
              : i === 0
                ? '1st Checked Bag'
                : i === 1
                  ? '2nd Checked Bag'
                  : `${i + 1}th Checked Bag`,
        type: 'CHECKED',
        currentWeightLbs: Math.min(45, Math.max(checkedCapLbs - 2, 20)),
        maxWeightLimitLbs: checkedCapLbs
      });
    }

    // Carry-on bags
    for (let i = 0; i < carryOnCount; i++) {
      list.push({
        id: `fee-co-${i + 1}`,
        label: isZh
          ? carryOnCount === 1
            ? '头顶随身行李箱'
            : `第 ${i + 1} 件随身行李箱`
          : isFr
            ? carryOnCount === 1
              ? 'Valise de cabine à roulettes'
              : `Valise de cabine n°${i + 1}`
            : carryOnCount === 1
              ? 'Carry-On Roller'
              : `Carry-On #${i + 1}`,
        type: 'CARRY_ON',
        currentWeightLbs: 18,
        maxWeightLimitLbs: 22
      });
    }

    return list;
  }, [checkedCount, carryOnCount, activeGuide, activeFareFamily, isFr, isZh]);

  // Run official published airline calculation with fare family & route region
  const rawFeeResult: BagFeeCalculationResult | null = useMemo(() => {
    return calculateTripBaggageFees(
      activeRecord.airlineName,
      simulatedBags,
      selectedCabin,
      selectedFareFamilyId,
      selectedRouteRegion
    );
  }, [activeRecord.airlineName, simulatedBags, selectedCabin, selectedFareFamilyId, selectedRouteRegion]);

  const feeResult = useMemo(() => translateBagFeeResult(rawFeeResult, lang), [rawFeeResult, lang]);

  // Dynamic USD approximation based on active total fee
  const approxUsd = useMemo(() => {
    if (!feeResult) return null;
    return feeResult.usdEquivalentNote || null;
  }, [feeResult]);

  // Selected bag count summary shown next to estimated total
  const feeSummaryBagCountText = useMemo(() => {
    const parts: string[] = [];
    if (checkedCount > 0) {
      parts.push(
        isZh
          ? `${checkedCount} 件托运行李`
          : isFr
            ? `${checkedCount} ${checkedCount === 1 ? 'bagage enregistré' : 'bagages enregistrés'}`
            : `${checkedCount} ${checkedCount === 1 ? 'checked bag' : 'checked bags'}`
      );
    }
    if (carryOnCount > 0) {
      parts.push(
        isZh
          ? `${carryOnCount} 件随身行李`
          : isFr
            ? `${carryOnCount} ${carryOnCount === 1 ? 'bagage de cabine' : 'bagages de cabine'}`
            : `${carryOnCount} ${carryOnCount === 1 ? 'carry-on' : 'carry-ons'}`
      );
    }
    if (parts.length === 0) {
      return isZh ? '未选择行李' : isFr ? 'aucun bagage sélectionné' : 'no bags selected';
    }
    return parts.join(' + ');
  }, [checkedCount, carryOnCount, isFr, isZh]);

  const sortedAirlines = useMemo(() => {
    return [...AIRLINE_BAGGAGE_FEES].sort((a, b) => a.airlineName.localeCompare(b.airlineName));
  }, []);

  const hasFeeCalcResult = Boolean(feeResult && checkedCount + carryOnCount > 0);
  const feeMoneyCallout = useMemo(() => {
    if (!hasFeeCalcResult) return null;
    return buildAuditedMoneyCallout({
      airlineIdOrName: activeRecord.airlineName,
      fareFamilyId: activeFareFamily?.id,
      routeRegion: selectedRouteRegion,
      context: 'fee-calculator',
      lang,
      hasFeeResult: Boolean(feeResult?.hasFeeData),
      checkedCount,
      carryOnCount
    });
  }, [
    hasFeeCalcResult,
    activeRecord.airlineName,
    activeFareFamily?.id,
    selectedRouteRegion,
    lang,
    feeResult?.hasFeeData,
    checkedCount,
    carryOnCount
  ]);

  const handleStartTripWithBags = () => {
    savePendingToolSave({
      tool: 'fee_calculator',
      mode: 'PLANE',
      carrier: activeRecord.airlineName,
      fareFamily: activeFareFamily?.id || selectedFareFamilyId,
      bags: simulatedBags.map((b) => ({
        type: b.type,
        label: b.label,
        material: b.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL'
      }))
    });
    if (onOpenTripBuilder) {
      onOpenTripBuilder(activeRecord.airlineName, checkedCount, carryOnCount);
    } else {
      window.location.href = lPath(`/?action=new_trip&mode=PLANE&carrier=${encodeURIComponent(activeRecord.airlineName)}&checked=${checkedCount}&carryon=${carryOnCount}&fare=${encodeURIComponent(selectedFareFamilyId)}&signup=1`);
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-purple-200/90 shadow-lg overflow-hidden flex flex-col justify-between">
      <div>
        {/* Card Top Title Bar */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-purple-50/90 via-white to-purple-50/40 border-b border-purple-100">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/25">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-black uppercase tracking-wider text-purple-700">
                    {isZh ? '行李费用查算器' : isFr ? 'Vérificateur de frais de bagages' : 'Baggage Fee Checker'}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-[10px] font-bold text-slate-500">
                    {isZh
                      ? `${ACTIVE_AIRLINE_COUNT} 家现役 (+${ARCHIVED_AIRLINE_COUNT} 份归档)`
                      : isFr
                        ? `${ACTIVE_AIRLINE_COUNT} actives (+${ARCHIVED_AIRLINE_COUNT} archivée)`
                        : `${ACTIVE_AIRLINE_COUNT} Active (+${ARCHIVED_AIRLINE_COUNT} Archived)`}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mt-0.5">
                  {isZh ? '估算航空公司行李费用' : isFr ? 'Estimer les frais de bagages aériens' : 'Estimate Airline Bag Fees'}
                </h2>
              </div>
            </div>

            {feeResult?.officialBaggagePageUrl && (
              <a
                href={feeResult.officialBaggagePageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 px-2.5 rounded-xl border border-purple-200 hover:bg-purple-50 text-purple-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                title={isZh ? '查看航空公司官网公布的行李收费页面' : isFr ? 'Consulter la page officielle des frais de la compagnie' : 'View official published airline fee page'}
              >
                <span>{isZh ? '官方政策页' : isFr ? 'Politique officielle' : 'Official Policy'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Inputs Panel */}
        <div className="p-4 sm:p-5 space-y-4 border-b border-purple-100/70 dark:border-slate-700 bg-purple-50/20 dark:bg-slate-900/60">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Airline Dropdown */}
            <div>
              <label
                htmlFor="fee-calculator-airline-select"
                className="block text-[11px] font-bold uppercase tracking-wider text-purple-950 dark:text-purple-200 mb-1 cursor-pointer select-none"
              >
                {isZh
                  ? `选择航空公司（${ACTIVE_AIRLINE_COUNT} 现役 · ${ARCHIVED_AIRLINE_COUNT} 归档）`
                  : isFr
                    ? `Choisir la compagnie (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)`
                    : `Select Airline (${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived)`}
              </label>
              <select
                id="fee-calculator-airline-select"
                name="airline"
                value={selectedAirlineName}
                onChange={(e) => {
                  setHasInteracted(true);
                  const nextName = e.target.value;
                  if (navigateOnAirlineChange && typeof window !== 'undefined') {
                    const targetGuide = AIRLINE_GUIDES.find((g) => g.name === nextName);
                    if (targetGuide) {
                      window.location.href = lPath(getAirlineCalculatorPath(targetGuide));
                      return;
                    }
                  }
                  setSelectedAirlineName(nextName);
                  setSelectedFareFamilyId('');
                  if (!regionManuallySelected) {
                    const nextRec = AIRLINE_BAGGAGE_FEES.find((a) => a.airlineName === nextName);
                    if (nextRec) {
                      setSelectedRouteRegion(getAirlineBaseRegion(nextRec.airlineId));
                    }
                  }
                }}
                className="w-full min-w-0 h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium focus:outline-hidden focus:border-purple-500 dark:focus:border-purple-400 cursor-pointer shadow-2xs relative z-10 pointer-events-auto [color-scheme:light] dark:[color-scheme:dark]"
              >
                {sortedAirlines.map((airline) => (
                  <option key={airline.airlineId} value={airline.airlineName}>
                    {airline.airlineName} ({airline.currency})
                    {airline.airlineId === 'spirit' ? (isZh ? ' — 已归档' : isFr ? ' — Archivée' : ' — Archived') : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Cabin / Fare Class */}
            <div className="min-w-0">
              <label
                htmlFor="fee-calculator-fare-family-select"
                className="block text-[11px] font-bold uppercase tracking-wider text-purple-950 dark:text-purple-200 mb-1 cursor-pointer select-none"
              >
                {isZh ? '票价等级 / 机票类别' : isFr ? 'Famille tarifaire / catégorie de billet' : 'Fare Family / Ticket Tier'}
              </label>
              <select
                id="fee-calculator-fare-family-select"
                name="fareFamily"
                value={selectedFareFamilyId}
                onChange={(e) => {
                  setHasInteracted(true);
                  setSelectedFareFamilyId(e.target.value);
                }}
                className="w-full min-w-0 h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium focus:outline-hidden focus:border-purple-500 dark:focus:border-purple-400 cursor-pointer shadow-2xs relative z-10 pointer-events-auto [color-scheme:light] dark:[color-scheme:dark]"
              >
                {airlineFareFamilies.map((fam) => (
                  <option key={fam.id} value={fam.id}>
                    {fam.name} {fam.isDefault ? (isZh ? '(标准)' : '(Standard)') : ''} —{' '}
                    {isZh
                      ? fam.includedCheckedBags > 0
                        ? `含 ${fam.includedCheckedBags} 件托运`
                        : '不含免费托运'
                      : isFr
                        ? fam.includedCheckedBags > 0
                          ? `${fam.includedCheckedBags} enregistré${fam.includedCheckedBags > 1 ? 's' : ''} inclus`
                          : '0 enregistré inclus'
                        : fam.includedCheckedBags > 0
                          ? `${fam.includedCheckedBags} checked included`
                          : '0 checked included'}
                  </option>
                ))}
              </select>
            </div>

            {/* Route Region Dropdown */}
            <div className="min-w-0">
              <label
                htmlFor="fee-calculator-region-select"
                className="block text-[11px] font-bold uppercase tracking-wider text-purple-950 dark:text-purple-200 mb-1 cursor-pointer select-none"
              >
                {isZh ? '航线区域 / 行程范围' : isFr ? 'Région de la liaison / itinéraire' : 'Route Region'}
              </label>
              <select
                id="fee-calculator-region-select"
                name="routeRegion"
                value={selectedRouteRegion}
                onChange={(e) => {
                  setHasInteracted(true);
                  setSelectedRouteRegion(e.target.value as BaggageRouteRegion);
                  setRegionManuallySelected(true);
                }}
                className="w-full min-w-0 h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium focus:outline-hidden focus:border-purple-500 dark:focus:border-purple-400 cursor-pointer shadow-2xs relative z-10 pointer-events-auto [color-scheme:light] dark:[color-scheme:dark]"
              >
                {ALL_CALCULATOR_REGIONS.map((reg) => (
                  <option key={reg} value={reg}>
                    {getRouteRegionLabel(reg, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Carry-on restriction banner if active fare family prohibits overhead bags */}
          {feeResult?.carryOnRestrictionNotice && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{feeResult.carryOnRestrictionNotice}</span>
            </div>
          )}

          {/* Bag Count Selectors: Checked Bags (0-3) and Carry-Ons (0-2) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Checked Bags Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-950 mb-1.5 flex items-center justify-between">
                <span>{isZh ? '托运行李（办理托运）' : isFr ? 'Bagages enregistrés (en soute)' : 'Checked Bags (to hold)'}</span>
                <span className="text-[10px] text-purple-600 font-bold">
                  {isZh
                    ? `已选 ${checkedCount} 件`
                    : isFr
                      ? `${checkedCount} sélectionné${checkedCount > 1 ? 's' : ''}`
                      : `${checkedCount} selected`}
                </span>
              </label>
              <div className="grid grid-cols-4 gap-1.5 bg-white p-1 rounded-xl border border-purple-200/80">
                {[0, 1, 2, 3].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setHasInteracted(true);
                      setCheckedCount(num);
                    }}
                    className={`h-8 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                      checkedCount === num
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-purple-50'
                    }`}
                  >
                    {num === 0
                      ? (isZh ? '无' : isFr ? 'Aucun' : 'None')
                      : isZh
                        ? `${num} 件`
                        : isFr
                          ? `${num} bag.`
                          : `${num} ${num === 1 ? 'Bag' : 'Bags'}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Carry-On Bags Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-950 mb-1.5 flex items-center justify-between">
                <span>{isZh ? '头顶随身行李（上方行李架）' : isFr ? 'Bagages de cabine (coffre)' : 'Overhead Carry-On Rollers'}</span>
                <span className="text-[10px] text-purple-600 font-bold">
                  {isZh
                    ? `已选 ${carryOnCount} 件`
                    : isFr
                      ? `${carryOnCount} sélectionné${carryOnCount > 1 ? 's' : ''}`
                      : `${carryOnCount} selected`}
                </span>
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-white p-1 rounded-xl border border-purple-200/80">
                {[0, 1, 2].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setHasInteracted(true);
                      setCarryOnCount(num);
                    }}
                    className={`h-8 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                      carryOnCount === num
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-purple-50'
                    }`}
                  >
                    {num === 0
                      ? (isZh ? '无' : isFr ? 'Aucun' : 'None')
                      : isZh
                        ? `${num} 件`
                        : isFr
                          ? `${num} ${num === 1 ? 'valise' : 'valises'}`
                          : `${num} ${num === 1 ? 'Roller' : 'Rollers'}`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results Display Area */}
        {feeResult && (
          <div className="p-4 sm:p-5 space-y-3.5">
            {/* Active Fare Family & Route Region Context Row */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-bold text-slate-800">{feeResult.airlineName}</span>
              {feeResult.fareFamilyName && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="font-semibold text-purple-800 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">
                    {feeResult.fareFamilyName}
                  </span>
                </>
              )}
              <span className="text-slate-300">·</span>
              <span className="font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                {feeResult.routeRegionLabel || getRouteRegionShortLabel(selectedRouteRegion, lang)}
              </span>
              {feeResult.checkedWeightCapLbs && (
                <span className="text-slate-500 font-medium ml-auto">
                  {isZh
                    ? `托运限重：${feeResult.checkedWeightCapLbs} lb (${Math.round(feeResult.checkedWeightCapLbs * 0.453592)} kg)`
                    : isFr
                      ? `Plafond soute : ${feeResult.checkedWeightCapLbs} lb (${Math.round(feeResult.checkedWeightCapLbs * 0.453592)} kg)`
                      : `Checked cap: ${feeResult.checkedWeightCapLbs} lbs (${Math.round(feeResult.checkedWeightCapLbs * 0.453592)} kg)`}
                </span>
              )}
            </div>

            {/* Total in Large Type */}
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-2 border-b border-slate-100">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight tabular-nums">
                  {feeResult.totalEstimatedFeeFormatted}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {isZh
                    ? `预估总费用 · ${feeSummaryBagCountText}`
                    : isFr
                      ? `total estimé · ${feeSummaryBagCountText}`
                      : `estimated total · ${feeSummaryBagCountText}`}
                </span>
              </div>
              {approxUsd && (
                <span className="text-xs font-bold text-slate-500">
                  ({approxUsd})
                </span>
              )}
            </div>

            {/* Per-Bag Breakdown */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {isZh ? '逐件费用明细：' : isFr ? 'Détail des coûts par bagage :' : 'Per-Bag Cost Breakdown:'}
              </div>
              {feeResult.breakdown.length === 0 ? (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                  {isZh
                    ? '尚未选择任何行李。请在上方选择至少 1 件托运行李或随身行李。'
                    : isFr
                      ? 'Aucun bagage sélectionné. Choisissez 1 bagage enregistré ou de cabine ou plus ci-dessus.'
                      : 'No bags selected. Choose 1 or more checked or carry-on bags above.'}
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
                  {feeResult.breakdown.map((item, idx) => (
                    <div
                      key={item.bagId || idx}
                      className="p-2.5 sm:px-3.5 flex items-center justify-between text-xs hover:bg-slate-100/50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Luggage className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span className="font-bold text-slate-800">
                          {item.bagLabel}
                        </span>
                        <span className="text-[10px] text-slate-400 hidden sm:inline">
                          ({item.bagType === 'CHECKED'
                            ? isZh ? '托运行李' : isFr ? 'Bagage enregistré' : 'Checked Luggage'
                            : isZh ? '头顶随身行李' : isFr ? 'Bagage de cabine (coffre)' : 'Carry-On Overhead'})
                        </span>
                      </div>
                      <span className="font-extrabold text-slate-900 tabular-nums">
                        {item.subtotalFormatted}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Airline Fee Notes / UltraBasic Alert */}
            {feeResult.feeNotes && (
              <p className="text-[11px] text-slate-500 leading-relaxed bg-purple-50/50 p-2.5 rounded-xl border border-purple-100">
                <strong className="text-purple-900">{isZh ? '政策附注：' : isFr ? 'Notes de politique : ' : 'Policy Notes: '}</strong>
                {feeResult.feeNotes}
              </p>
            )}

            {/* Estimate Disclaimer with Last-Verified Date */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="leading-snug">
                {isZh
                  ? '金额依据航空公司公开收费表估算。各航司费率可能动态微调，购票时请以承运航司确认页为准。'
                  : isFr
                    ? 'Estimation d’après les barèmes publiés des compagnies aériennes. Les transporteurs modifient leurs frais — confirmez à la réservation.'
                    : 'Estimate from published airline fee tables. Airlines change fees — confirm at booking.'}
              </span>
            </div>

            <ResultConversionCallout
              hasResult={hasFeeCalcResult}
              hasUserInteracted={true}
              moneyCallout={feeMoneyCallout}
              resultPromptEn={`Lock in ${activeRecord.airlineName} (${activeFareFamily?.name || 'Standard'}) bag fees and weight limits for your ${feeSummaryBagCountText} inside a saved trip.`}
              resultPromptFr={`Enregistrez les frais ${activeRecord.airlineName} (${activeFareFamily?.name || 'Standard'}) et plafonds de poids pour ${feeSummaryBagCountText} dans un voyage.`}
              resultPromptZh={`将 ${activeRecord.airlineName}（${activeFareFamily?.name || '标准'}）对应 ${feeSummaryBagCountText} 的行李费用与限重标准保存至行程工作区。`}
              ctaLabelEn="Save this in GateReady"
              ctaLabelFr="Enregistrer dans GateReady"
              ctaLabelZh="保存到 GateReady"
              saveTripHref={lPath(
                `/?action=new_trip&mode=PLANE&carrier=${encodeURIComponent(activeRecord.airlineName)}&checked=${checkedCount}&carryon=${carryOnCount}&fare=${encodeURIComponent(selectedFareFamilyId)}&signup=1`
              )}
              saveConfig={{
                airlineName: activeRecord.airlineName,
                fareFamilyId: activeFareFamily?.id || selectedFareFamilyId,
                bags: simulatedBags.map((b) => ({
                  type: b.type,
                  label: b.label,
                  material: b.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL'
                }))
              }}
              pendingToolPayload={{
                tool: 'fee_calculator',
                mode: 'PLANE',
                carrier: activeRecord.airlineName,
                fareFamily: activeFareFamily?.id || selectedFareFamilyId,
                bags: simulatedBags.map((b) => ({
                  type: b.type,
                  label: b.label,
                  material: b.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL'
                }))
              }}
              onSaveToTrip={onOpenTripBuilder ? handleStartTripWithBags : undefined}
            />
          </div>
        )}
      </div>

      {/* Bottom Action Footer with secondary utility CTA */}
      <div className="p-4 sm:p-5 bg-slate-50 border-t border-purple-100 flex flex-col sm:flex-row items-center gap-3">
        <button
          type="button"
          onClick={handleStartTripWithBags}
          className="w-full sm:flex-1 h-11 px-5 rounded-2xl bg-purple-600 hover:bg-purple-700 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
        >
          <span>
            {isZh
              ? '用这些行李创建我的完整打包清单 →'
              : isFr
                ? 'Créer ma liste de vérification complète avec ces bagages →'
                : 'Build my full packing list with these bags →'}
          </span>
        </button>
        {activeGuide && (
          <a
            href={lPath(activeGuide.canonicalPath)}
            className="w-full sm:w-auto h-11 px-4 rounded-2xl bg-white hover:bg-purple-50 text-purple-900 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-purple-200"
          >
            <span>
              {isZh ? `查看 ${activeRecord.airlineName} 指南` : isFr ? `Voir le guide ${activeRecord.airlineName}` : `View ${activeRecord.airlineName} Guide`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
};

interface BaggageFeeCalculatorPageProps {
  onOpenTripBuilder?: (carrier: string, checkedCount: number, carryOnCount: number) => void;
}

export const BaggageFeeCalculatorPage: React.FC<BaggageFeeCalculatorPageProps> = ({ onOpenTripBuilder }) => {
  const { lang, isFr, isZh, lPath } = useLanguage();

  useEffect(() => {
    const meta = getPageMetaForLang('/baggage-fee-calculator/', lang);
    applySeoHead(
      meta || {
        path: '/baggage-fee-calculator/',
        title: `Baggage Fee Calculator — Checked Bag Fees for ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived) | GateReady`,
        description: `Free baggage fee calculator — no account needed. Estimate checked bag fees across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide) including Turkish Airlines, Air Canada, WestJet, and Flair.`,
        keywords: 'baggage fee calculator, airline luggage fees, calculate baggage fees by airline, overweight baggage cost, carry on fee calculator, fare families luggage',
        heading: 'Airline Baggage Fee Calculator',
        subheading: `Free airline baggage fee calculator — estimate checked bag fees across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide) before heading to the airport.`,
        schemaType: 'WebApplication'
      },
      lang
    );
    trackEventOnce(
      'free_tool_opened',
      { tool: 'baggage_fee_calculator', lang },
      'free_tool_opened:baggage_fee_calculator'
    );
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [lang]);

  const localizedGuides = useMemo(
    () => AIRLINE_GUIDES.map((g) => getLocalizedAirlineGuide(g, lang)),
    [lang]
  );

  const guideLinks = isZh
    ? SEARCH_STRENGTHENED_GUIDE_LINKS_ZH
    : isFr
      ? SEARCH_STRENGTHENED_GUIDE_LINKS_FR
      : SEARCH_STRENGTHENED_GUIDE_LINKS;

  const handleDefaultStartTrip = () => {
    if (onOpenTripBuilder) {
      onOpenTripBuilder('WestJet', 2, 1);
    } else {
      window.location.href = lPath('/?action=new_trip&mode=PLANE&carrier=WestJet&checked=2&carryon=1');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader
        activePath="/baggage-fee-calculator/"
        rightAction={
          <div className="flex items-center gap-2">
            <a
              href={lPath('/airlines/')}
              className="text-xs font-bold text-purple-700 hover:text-purple-900 px-3 py-1.5 rounded-xl border border-purple-200 hover:bg-purple-50 transition-colors"
            >
              {isZh ? '航司政策指南' : isFr ? 'Guides aériens' : 'Airline Guides'}
            </a>
            <button
              type="button"
              onClick={handleDefaultStartTrip}
              className="h-9 px-3.5 rounded-xl bg-purple-50 border border-purple-200 hover:bg-purple-100 text-purple-800 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plane className="w-3.5 h-3.5" />
              <span>{isZh ? '按此行李规格打包' : isFr ? 'Préparer ces bagages' : 'Pack with These Bags'}</span>
            </button>
          </div>
        }
      />

      {/* Hero Header */}
      <section className="w-full bg-gradient-to-b from-purple-50 via-white to-slate-50 border-b border-purple-100 py-10 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-black uppercase tracking-wider">
            <Receipt className="w-3.5 h-3.5 text-purple-600" />
            <span>
              {isZh
                ? `行李费用计算器 · ${ACTIVE_AIRLINE_COUNT} 家现役 (+${ARCHIVED_AIRLINE_COUNT} 份归档)`
                : isFr
                  ? `CALCULATEUR DE FRAIS · ${ACTIVE_AIRLINE_COUNT} actives (+${ARCHIVED_AIRLINE_COUNT} archivée)`
                  : `BAGGAGE FEE CHECKER · ${ACTIVE_AIRLINE_COUNT} Active (+${ARCHIVED_AIRLINE_COUNT} Archived)`}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            {isZh ? '航空公司行李费用计算器' : isFr ? 'Calculateur de frais de bagages aériens' : 'Airline Baggage Fee Calculator'}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isZh
              ? `使用 GateReady 免费独立费用计算器，在线估算 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司（+${ARCHIVED_AIRLINE_COUNT} 份历史归档指南）的托运行李费、随身行李收费及不同票价等级的包含额度。`
              : isFr
                ? `Estimez les frais de bagage enregistré, les frais de bagage de cabine et les franchises par famille tarifaire sur ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé) avec le calculateur gratuit GateReady.`
                : `Estimate checked bag fees, carry-on charges, and fare-family luggage inclusions across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived historical guide) with GateReady's standalone fee calculator.`}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1 font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {isZh
                  ? '基于各航司公开票价收费表 · 购票时请以承运航司为准'
                  : isFr
                    ? 'Barèmes publiés des transporteurs · Confirmez toujours lors de la réservation'
                    : 'Published Carrier Fare Tables · Always confirm at booking'}
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Interactive Baggage Fee Checker Tool */}
      <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 flex-1">
        <section className="p-5 sm:p-6 rounded-3xl bg-white border border-purple-200 shadow-xs space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-purple-700">
            {isZh
              ? `免费航空行李费用预估器 · ${ACTIVE_AIRLINE_COUNT} 家现役 (+${ARCHIVED_AIRLINE_COUNT} 份归档)`
              : isFr
                ? `Estimateur gratuit des frais de bagages · ${ACTIVE_AIRLINE_COUNT} actives (+${ARCHIVED_AIRLINE_COUNT} archivée)`
                : `Free Airline Baggage Fee Estimator · ${ACTIVE_AIRLINE_COUNT} Active (+${ARCHIVED_AIRLINE_COUNT} Archived)`}
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {isZh ? CALCULATOR_INTRO_COPY_ZH : isFr ? CALCULATOR_INTRO_COPY_FR : CALCULATOR_INTRO_COPY}
          </p>
        </section>

        {/* Direct-Answer Summary */}
        <section className="p-5 sm:p-6 rounded-3xl bg-white border border-purple-200 shadow-xs space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-purple-700">
            {isZh
              ? '航空公司公开费率总览 · 核验区间 2026 年 11 月 26 日 – 12 月 18 日'
              : isFr
                ? 'Résumé des barèmes publiés · Vérifiés du 26 nov. au 18 déc. 2026'
                : 'Published Airline Fee Summary · Verified Nov 26 – Dec 18, 2026'}
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {isZh
              ? '北美多数主流全服务航司对第 1 件托运行李收费 $35–$55（其中 Delta、American、United 与 Southwest Main/Basic 线上预付均价约 $45；相比机场柜台线下缴费通常立省 $5–$15），经济舱普遍实行 50 lb (23 kg) 标准限重并在 51–70 lb 区间加收 $100–$150 固定超重附加费；超低成本航司（如 Frontier、Allegiant、Flair 与 Ryanair，其中 Frontier 托运上限为 40 lb）对头顶随身行李额外收费。以下金额全部摘自各航司公开收费表（逐家核验日期介于 2026 年 11 月 26 日至 12 月 18 日，详见下表）— 实际费用受动态定价、航线、票价组合、会员等级及实际承运航司规则影响，预订时务必以航司确认页面为准。'
              : isFr
                ? 'La plupart des transporteurs nord-américains classiques facturent 35–55 $ pour un 1er bagage enregistré (Delta, American, United et Southwest Main/Basic à 45 $ prépayé en ligne ; rabais de 5–15 $ en ligne par rapport au comptoir), appliquent un plafond de 50 lb (23 kg) en Économie avec suppléments fixes de 100–150 $ pour excédent de poids (51–70 lb), et les transporteurs à très bas prix (Frontier, Allegiant, Flair et Ryanair, avec limite de 40 lb sur Frontier) facturent un supplément pour le bagage de cabine en coffre supérieur. Les montants ci-dessous proviennent de barèmes publiés statiques vérifiés individuellement du 26 novembre au 18 décembre 2026 (dates par compagnie ci-dessous) — la tarification dynamique, la liaison, la famille tarifaire, le statut de fidélité et le transporteur exploitant s’appliquent.'
                : 'Most legacy North American airlines charge $35–$55 for a 1st checked bag (with Delta, American, United, and Southwest Main/Basic at $45 prepaid/online; prepaid savings of $5–$15 online vs. airport counter), enforce a 50 lb (23 kg) weight threshold on Economy tickets with $100–$150 flat overweight surcharges for 51–70 lbs, and require ultra-low-cost carriers (such as Frontier, Allegiant, Flair, and Ryanair, with 40 lb limits on Frontier) to pay extra for overhead carry-on bags. Figures below come from static published airline fee tables verified individually between November 26 and December 18, 2026 (see each carrier’s date in the table below)—dynamic pricing, routes, fare families, loyalty status, and operating carrier rules apply, so always confirm exact itinerary fees with your airline at booking.'}
          </p>
        </section>

        {/* The Complete Standalone Baggage Fee Checker Card */}
        <InteractiveBaggageCalculatorCard onOpenTripBuilder={onOpenTripBuilder} />

        {/* Informative FAQs for Baggage Fees */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <HelpCircle className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-black text-slate-900">
              {isZh ? '行李费用常见问题与省钱技巧' : isFr ? 'FAQ sur les frais de bagages et conseils d’économie' : 'Baggage Fee FAQs & Saving Tips'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <h3 className="font-bold text-slate-900">
                {isZh
                  ? '为什么在线预付行李费和机场现场缴费价格不同？'
                  : isFr
                    ? 'Pourquoi les frais de bagages diffèrent-ils en ligne et à l’aéroport ?'
                    : 'Why do airline baggage fees differ between online and at the airport?'}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '多数航空公司（包括 United、American、Air Canada 和 Frontier）为出发前线上预付行李额的旅客提供每件 $5 至 $15 的优惠。到达机场值机柜台或登机口现场补办通常需按更高的标准收费。'
                  : isFr
                    ? 'La plupart des compagnies aériennes (dont United, American, Air Canada et Frontier) accordent un rabais de 5 $ à 15 $ lorsque vous prépayez vos bagages en ligne avant l’enregistrement. Payer au comptoir de l’aéroport ou à la porte d’embarquement entraîne des tarifs majorés.'
                    : "Most airlines (including United, American, Air Canada, and Frontier) discount baggage by $5 to $15 when prepaid online prior to check-in. Paying at the airport counter or gate incurs higher surcharge rates."}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <h3 className="font-bold text-slate-900">
                {isZh
                  ? '主流航司的托运行李超重附加费是多少？'
                  : isFr
                    ? 'Combien coûte le supplément pour excédent de poids sur les grandes compagnies ?'
                    : 'How much is the overweight baggage fee on major airlines?'}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '常规全服务航司对于重量在 51 至 70 lb (24–32 kg) 之间的托运行李通常加收 $100 到 $150 USD 超重费。即便秤上显示 50.5 lb，也极易触发整档超重附加费。'
                  : isFr
                    ? 'Les bagages enregistrés pesant entre 51 et 70 lb (24–32 kg) entraînent un supplément pour excédent de poids allant de 100 $ à 150 $ USD sur les transporteurs classiques. Même un bagage de 50,5 lb déclenche la totalité du supplément.'
                    : 'Checked bags weighing 51 to 70 lbs (24–32 kg) incur an overweight surcharge ranging from $100 to $150 USD on legacy carriers. Even a bag weighing 50.5 lbs will trigger the full overweight fee.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <h3 className="font-bold text-slate-900">
                {isZh
                  ? '如何避免出行时遭遇意外的行李收费？'
                  : isFr
                    ? 'Comment éviter les frais de bagages imprévus ?'
                    : 'How can I avoid unexpected baggage fees?'}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '将空箱自重（皮重）预先从限额中扣除，把较重的液体洗漱品放入托运行李，使用压缩收纳袋整理衣物，并在出发前逐项核对承运航司的随身尺寸标准。'
                  : isFr
                    ? 'Soustrayez le poids à vide (tare) de votre valise de la franchise, placez les flacons denses dans le bagage enregistré, utilisez des cubes de compression et vérifiez les dimensions de cabine de votre transporteur avant le départ.'
                    : "Deduct empty suitcase tare weight from your allowance, pack dense toiletries in checked bags, use compression cubes, and verify your airline's carry-on dimensions before departure."}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <h3 className="font-bold text-slate-900">
                {isZh
                  ? '这里的行李费用估算金额是 100% 保价的吗？'
                  : isFr
                    ? 'Les estimations de frais de bagages sont-elles garanties ?'
                    : 'Are baggage fee estimates guaranteed?'}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '不是。GateReady 严格基于各家航司公开发布的费率数据计算预估值。由于航空公司会不定期调整费率及票价包含权益，具体应付费用请以出票航司为准。'
                  : isFr
                    ? 'Non. GateReady calcule ses estimations strictement à partir des tableaux tarifaires publiés par les compagnies aériennes. Comme les tarifs et restrictions de billets évoluent fréquemment, vérifiez toujours auprès de votre transporteur.'
                    : 'No. GateReady calculates estimates strictly from published airline fee tables. Because airlines frequently change rates and ticket restrictions, always verify with your carrier.'}
              </p>
            </div>
          </div>
        </section>

        {/* Full Published Fee Table */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <div className="space-y-1 pb-2 border-b border-slate-100">
            <h2 className="text-lg font-black text-slate-900">
              {isZh
                ? `公开行李费率参考总表 — 共 ${TOTAL_AIRLINE_POLICY_ENTRIES} 条（${ACTIVE_AIRLINE_COUNT} 家现役 · ${ARCHIVED_AIRLINE_COUNT} 份归档）`
                : isFr
                  ? `Tableau de référence des frais publiés — ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)`
                  : `Published Baggage Fee Reference Table — ${TOTAL_AIRLINE_POLICY_ENTRIES} Entries (${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived)`}
            </h2>
            <p className="text-xs text-slate-600">
              {isZh
                ? '估算数值来自各航司公开费用表（逐家核验日期介于 2026 年 11 月 26 日至 12 月 18 日，Spirit Airlines 作为历史政策档案保留）。动态票价、Basic/UltraBasic 低价票种、代码共享实际承运方及特定航线规定均可能影响费用 — 订票时请再确认。'
                : isFr
                  ? 'Estimations d’après les barèmes publiés des compagnies vérifiés individuellement du 26 novembre au 18 décembre 2026 (Spirit Airlines figure à titre de fiche historique archivée). La tarification dynamique, les tarifs Basic/UltraBasic, les vols en partage de code et les règles par liaison peuvent modifier les frais — confirmez à la réservation.'
                  : 'Estimates from published airline tables verified individually between November 26 and December 18, 2026 (Spirit Airlines is retained as an archived historical entry). Dynamic pricing, Basic/UltraBasic fares, codeshare operating carriers, and route rules may change fees—confirm at booking.'}
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">{isZh ? '航空公司' : isFr ? 'Compagnie aérienne' : 'Airline'}</th>
                  <th className="py-3 px-4">{isZh ? '随身行李费' : isFr ? 'Frais cabine' : 'Carry-On Fee'}</th>
                  <th className="py-3 px-4">{isZh ? '第 1 件托运行李' : isFr ? '1er bagage enregistré' : '1st Checked Bag'}</th>
                  <th className="py-3 px-4">{isZh ? '第 2 件托运行李' : isFr ? '2e bagage enregistré' : '2nd Checked Bag'}</th>
                  <th className="py-3 px-4">{isZh ? '超重加收费 (51–70 lb)' : isFr ? 'Excédent de poids (51–70 lb)' : 'Overweight Surcharge (51–70 lbs)'}</th>
                  <th className="py-3 px-4">{isZh ? '核验日期' : isFr ? 'Vérifié' : 'Verified'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {localizedGuides.map((g) => (
                  <tr key={g.id} className={`hover:bg-purple-50/40 transition-colors ${isArchivedAirlineGuide(g) ? 'bg-amber-50/30' : ''}`}>
                    <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                      <a href={lPath(g.canonicalPath)} className="hover:text-purple-700 underline">
                        {g.name}
                      </a>
                      {isArchivedAirlineGuide(g) && (
                        <span className="ml-2 inline-block text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                          {isZh ? '已归档' : isFr ? 'Archivée' : 'Archived'}
                        </span>
                      )}
                    </td>
                    <td className={`py-3 px-4 font-bold whitespace-nowrap ${g.fees.carryOnFee === 0 ? 'text-emerald-700' : 'text-amber-800'}`}>
                      {g.fees.carryOnFee === 0
                        ? (isZh ? '免费 ($0)' : isFr ? 'Gratuit (0 $)' : 'Free ($0)')
                        : isZh
                          ? formatAirlineFeeZh(g.fees.carryOnFee, g.fees.currencySymbol, g.fees.currency)
                          : isFr
                            ? formatAirlineFeeFr(g.fees.carryOnFee, g.fees.currencySymbol, g.fees.currency)
                            : formatAirlineFee(g.fees.carryOnFee, g.fees.currencySymbol, g.fees.currency)}
                    </td>
                    <td className="py-3 px-4 font-bold">
                      <div className="whitespace-nowrap">
                        {isZh
                          ? formatAirlineFeeZh(g.fees.firstCheckedFee, g.fees.currencySymbol, g.fees.currency)
                          : isFr
                            ? formatAirlineFeeFr(g.fees.firstCheckedFee, g.fees.currencySymbol, g.fees.currency)
                            : formatAirlineFee(g.fees.firstCheckedFee, g.fees.currencySymbol, g.fees.currency)}
                      </div>
                      <div className="text-[10px] font-normal text-slate-500 whitespace-normal max-w-[230px] leading-snug mt-0.5">
                        {getBaselineFirstBagContext(g.id, lang)}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {isZh
                        ? formatAirlineFeeZh(g.fees.secondCheckedFee, g.fees.currencySymbol, g.fees.currency)
                        : isFr
                          ? formatAirlineFeeFr(g.fees.secondCheckedFee, g.fees.currencySymbol, g.fees.currency)
                          : formatAirlineFee(g.fees.secondCheckedFee, g.fees.currencySymbol, g.fees.currency)}
                    </td>
                    <td className="py-3 px-4 text-rose-600 font-bold whitespace-nowrap">
                      +{isZh
                        ? formatAirlineFeeZh(g.fees.overweightFee51to70lbs, g.fees.currencySymbol, g.fees.currency)
                        : isFr
                          ? formatAirlineFeeFr(g.fees.overweightFee51to70lbs, g.fees.currencySymbol, g.fees.currency)
                          : formatAirlineFee(g.fees.overweightFee51to70lbs, g.fees.currencySymbol, g.fees.currency)}
                    </td>
                    <td className="py-3 px-4 text-emerald-700 font-semibold whitespace-nowrap">
                      {g.fees.lastVerified}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            {isZh ? (
              <>
                <strong>航线区域与票价等级说明：</strong>此参考总表展示主干航线（北美/阳光航线或欧洲区内）的标准经济舱基准费用。实际应付金额随航线区域（如跨大西洋、跨太平洋、南美等）及具体票价组合变化 — 请使用上方{' '}
                <a href="#fee-calculator-airline-select" className="text-purple-700 font-bold underline hover:text-purple-900">
                  交互式行李费用计算器
                </a>{' '}
                选择您的确切航空公司、票价类型与航线区域。
              </>
            ) : isFr ? (
              <>
                <strong>Note sur les régions et familles tarifaires :</strong> Ce tableau de référence présente les frais de base standards en classe Économie sur les liaisons principales (Amérique du Nord et Soleil ou Intra-Europe). Les frais réels varient selon la région d’itinéraire (p. ex. Transatlantique, Transpacifique, Amérique du Sud) et la famille tarifaire du billet — utilisez le{' '}
                <a href="#fee-calculator-airline-select" className="text-purple-700 font-bold underline hover:text-purple-900">
                  calculateur interactif ci-dessus
                </a>{' '}
                pour sélectionner votre compagnie aérienne, famille tarifaire et région de liaison.
              </>
            ) : (
              <>
                <strong>Route Region &amp; Fare Family Note:</strong> This reference table lists baseline Economy rates on primary routes (North America &amp; Sun or Within Europe). Actual fees vary by route region (e.g., Transatlantic, Transpacific, South America) and ticket fare family — use the{' '}
                <a href="#fee-calculator-airline-select" className="text-purple-700 font-bold underline hover:text-purple-900">
                  interactive calculator above
                </a>{' '}
                to select your exact Airline, Fare Family, and Route Region.
              </>
            )}
          </p>
        </section>

        {/* Popular Airline Baggage Policy Guides (Item 7) */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-black text-slate-900">
            {isZh ? '热门航空公司行李政策深度指南' : isFr ? 'Guides populaires de politiques de bagages' : 'Popular Airline Baggage Policy Guides'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {guideLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
              >
                <div className="font-bold text-purple-700 text-xs underline">{link.anchorText} →</div>
                <p className="text-[11px] text-slate-600 leading-snug">{link.summary}</p>
              </a>
            ))}
          </div>
        </section>

        {/* Cross-Link Directory Footer */}
        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
          <a href={lPath('/airlines/')} className="text-purple-700 hover:text-purple-900 underline flex items-center gap-1.5">
            <span>
              {isZh
                ? `← 返回总目录（${ACTIVE_AIRLINE_COUNT} 家现役航司 · ${ARCHIVED_AIRLINE_COUNT} 份归档）`
                : isFr
                  ? `← Répertoire (${ACTIVE_AIRLINE_COUNT} compagnies actives · ${ARCHIVED_AIRLINE_COUNT} guide archivé)`
                  : `← Directory (${ACTIVE_AIRLINE_COUNT} Active Airlines · ${ARCHIVED_AIRLINE_COUNT} Archived Guide)`}
            </span>
          </a>
          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-500">
            <a href={lPath('/carry-on-checker/')} className="hover:text-purple-700">{isZh ? '随身行李检查' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}</a>
            <span>·</span>
            <a href={lPath('/personal-item-checker/')} className="hover:text-purple-700">{isZh ? '个人物品尺寸' : isFr ? 'Article personnel' : 'Personal-Item Checker'}</a>
            <span>·</span>
            <a href={lPath('/tsa-liquids-checker/')} className="hover:text-purple-700">{isZh ? 'TSA 液体检查' : isFr ? 'Liquides TSA' : 'TSA Liquids Checker'}</a>
            <span>·</span>
            <a href={lPath('/packing-list-7-day/')} className="hover:text-purple-700">{isZh ? '7 天打包清单' : isFr ? 'Liste 7 jours' : '7-Day Packing List'}</a>
            <span>·</span>
            <a href={lPath('/tare-weight/')} className="hover:text-purple-700">{isZh ? '空箱皮重指南' : isFr ? 'Guide poids à vide (tare)' : 'Tare Weight Guide'}</a>
          </div>
        </div>
      </main>

      {/* Global Footer */}
      <footer className="w-full bg-slate-900 text-slate-400 py-10 px-4 sm:px-6 lg:px-8 border-t border-slate-800 text-xs mt-12">
        <div className="max-w-[1550px] mx-auto space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="font-black text-lg tracking-tight text-white">Gate<span className="text-purple-400">Ready</span></span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">
                {isZh ? '智能行程打包规划与航司行李限制核查' : isFr ? 'Préparation intelligente et limites de bagages' : 'Smart Trip Packing & Baggage Limits'}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold">
              <a href={lPath('/airlines/')} className="hover:text-purple-300">{isZh ? '航司指南' : isFr ? 'Guides aériens' : 'Airline Guides'}</a>
              <a href={lPath('/baggage-fee-calculator/')} className="hover:text-purple-300">{isZh ? '费用计算器' : isFr ? 'Calculateur de frais' : 'Fee Calculator'}</a>
              <a href={lPath('/tsa-liquids-checker/')} className="hover:text-purple-300">{isZh ? 'TSA 液体' : isFr ? 'Liquides TSA' : 'TSA Liquids'}</a>
              <a href={lPath('/carry-on-checker/')} className="hover:text-purple-300">{isZh ? '随身检查器' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}</a>
              <a href={lPath('/personal-item-checker/')} className="hover:text-purple-300">{isZh ? '个人物品' : isFr ? 'Article personnel' : 'Personal-Item Checker'}</a>
              <a href={lPath('/packing-list-7-day/')} className="hover:text-purple-300">{isZh ? '7 天打包' : isFr ? 'Liste 7 jours' : '7-Day Packing'}</a>
              <a href={lPath('/tare-weight/')} className="hover:text-purple-300">{isZh ? '皮重指南' : isFr ? 'Poids à vide (tare)' : 'Tare Weight'}</a>
              <a href={lPath('/entry-requirements/')} className="hover:text-purple-300">{isZh ? '入境政策' : isFr ? 'Règles d’entrée' : 'Entry Rules'}</a>
              <a href={lPath('/pricing/')} className="hover:text-purple-300">{isZh ? '套餐定价' : isFr ? 'Tarifs' : 'Pricing'}</a>
              <a href={lPath('/faq/')} className="hover:text-purple-300">{isZh ? '常见问题' : 'FAQ'}</a>
              <a href={lPath('/about/')} className="hover:text-purple-300">{isZh ? '关于我们' : isFr ? 'À propos' : 'About'}</a>
              <a href={lPath('/contact/')} className="hover:text-purple-300">{isZh ? '联系支持' : isFr ? 'Soutien' : 'Contact Support'}</a>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              {isZh
                ? '© CSM App Holdings · GateReady (gateready.ca) · 保留所有权利。'
                : isFr
                  ? '© CSM App Holdings · GateReady (gateready.ca) · Tous droits réservés.'
                  : '© CSM App Holdings · GateReady (gateready.ca) · All rights reserved.'}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span>
                {isZh ? '唯一官方支持邮箱：' : isFr ? 'Soutien officiel unique : ' : 'Sole official contact: '}
                <a href="mailto:csmappholdings@gmail.com" className="text-slate-400 hover:text-purple-300 underline">csmappholdings@gmail.com</a>
              </span>
              <LanguageSwitcher variant="footer" />
              <SocialLinks variant="darkFooter" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
