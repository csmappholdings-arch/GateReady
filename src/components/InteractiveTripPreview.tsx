import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plane, 
  Luggage, 
  Calendar, 
  Users, 
  AlertTriangle, 
  ArrowRight, 
  ShieldCheck, 
  ExternalLink,
  Sparkles,
  Briefcase,
  Globe,
  Ticket
} from 'lucide-react';
import { airlineLimits } from '../data/allowances';
import { 
  AIRLINE_BAGGAGE_FEES, 
  calculateTripBaggageFees,
  BagFeeCalculationResult 
} from '../data/baggageFeeData';
import { getAirlineFareFamilies, getAirlineBaseRegion } from '../data/airlineFareFamilies';
import {
  BaggageRouteRegion,
  ALL_CALCULATOR_REGIONS,
  deriveRouteRegionFromTrip,
  getRouteRegionLabel,
  getRouteRegionShortLabel
} from '../data/routeRegions';
import { AirportCitySearchInput } from './AirportCitySearchInput';
import { BagType } from '../types/travel';
import { trackEvent } from '../utils/analytics';
import { TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { getCarrierCarryOnPolicy } from '../utils/bagWeightAnalysis';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  isArchivedAirlineGuide
} from '../data/airlineGuidesData';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeAllowanceLimit } from '../i18n/appFr';
import { localizeFareFamily, translateBagFeeResult } from '../i18n/airlinesFr';
import { TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';
import { useAuth } from '../context/AuthContext';

export interface TripPreviewConfig {
  originCity: string;
  destinationCity: string;
  airline: string;
  fareFamilyId?: string;
  departureDate: string;
  travelersCount: number;
  checkedCount: number;
  carryOnCount: number;
}

interface InteractiveTripPreviewProps {
  onSaveAndCreateAccount: (preview: TripPreviewConfig) => void;
  onOpenTripCreator: (preview: TripPreviewConfig) => void;
}

export const InteractiveTripPreview: React.FC<InteractiveTripPreviewProps> = ({
  onSaveAndCreateAccount,
  onOpenTripCreator
}) => {
  const { lang, isFr, isZh } = useLanguage();
  const { user } = useAuth();
  // Input fields
  const [originCity, setOriginCity] = useState(isZh ? '多伦多 (YYZ)' : 'Toronto (YYZ)');
  const [destinationCity, setDestinationCity] = useState(isZh ? '伦敦 (LHR)' : isFr ? 'Londres (LHR)' : 'London (LHR)');
  const [destinationCountry, setDestinationCountry] = useState<string | undefined>('United Kingdom');
  const [selectedAirline, setSelectedAirline] = useState('Air Canada');
  const [selectedRouteRegion, setSelectedRouteRegion] = useState<BaggageRouteRegion>(() =>
    deriveRouteRegionFromTrip('Toronto (YYZ)', 'London (LHR)', 'United Kingdom')
  );
  const [selectedFareFamilyId, setSelectedFareFamilyId] = useState<string>('');
  const [departureDate, setDepartureDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [travelersCount, setTravelersCount] = useState<number>(1);
  const [checkedCount, setCheckedCount] = useState<number>(1);
  const [carryOnCount, setCarryOnCount] = useState<number>(1);
  const [hasCalculated, setHasCalculated] = useState<boolean>(true);

  const sortedAirlines = useMemo(() => {
    return [...AIRLINE_BAGGAGE_FEES].sort((a, b) => a.airlineName.localeCompare(b.airlineName));
  }, []);

  // Match airline data against the same 56 audited fee records as /baggage-fee-calculator
  const airlineRecord = useMemo(() => {
    const match = AIRLINE_BAGGAGE_FEES.find(
      (a) => a.airlineName.toLowerCase() === selectedAirline.toLowerCase() ||
             a.airlineId.toLowerCase() === selectedAirline.toLowerCase() ||
             a.aliases.some((alias) => alias.toLowerCase() === selectedAirline.toLowerCase())
    );
    return match || AIRLINE_BAGGAGE_FEES[0];
  }, [selectedAirline]);

  const rawAirlineLimit = useMemo(() => {
    const match = airlineLimits.find(
      (l) => l.company.toLowerCase() === airlineRecord.airlineName.toLowerCase() ||
             airlineRecord.airlineName.toLowerCase().includes(l.company.toLowerCase()) ||
             l.company.toLowerCase().includes(airlineRecord.airlineName.toLowerCase())
    );
    return match || airlineLimits[0];
  }, [airlineRecord.airlineName]);

  const airlineLimit = useMemo(() => localizeAllowanceLimit(rawAirlineLimit, lang), [rawAirlineLimit, lang]);

  const fareFamilies = useMemo(() => {
    return getAirlineFareFamilies(airlineRecord.airlineId || airlineRecord.airlineName, selectedRouteRegion).map((fam) =>
      localizeFareFamily(fam, airlineRecord.airlineId, lang)
    );
  }, [airlineRecord, selectedRouteRegion, lang]);

  useEffect(() => {
    if (!selectedFareFamilyId || !fareFamilies.some((f) => f.id === selectedFareFamilyId)) {
      const defaultFam = fareFamilies.find((f) => f.isDefault) || fareFamilies[0];
      setSelectedFareFamilyId(defaultFam ? defaultFam.id : '');
    }
  }, [fareFamilies, selectedFareFamilyId]);

  const activeFareFamily = useMemo(() => {
    return fareFamilies.find((f) => f.id === selectedFareFamilyId) || fareFamilies.find((f) => f.isDefault) || fareFamilies[0];
  }, [fareFamilies, selectedFareFamilyId]);

  const checkedCapLbs = useMemo(() => {
    if (activeFareFamily?.checkedWeightCapLbs) {
      return activeFareFamily.checkedWeightCapLbs;
    }
    const m = rawAirlineLimit.checkedWeightLimit?.match(/(\d+(?:\.\d+)?)\s*lbs/i);
    return m ? parseFloat(m[1]) : 50;
  }, [activeFareFamily, rawAirlineLimit]);

  const carryOnPolicy = useMemo(() => {
    return getCarrierCarryOnPolicy(rawAirlineLimit.company, 'PLANE', lang);
  }, [rawAirlineLimit, lang]);

  // Compute fees using the exact region + fare family calculation engine as /baggage-fee-calculator
  const rawFeeResult: BagFeeCalculationResult = useMemo(() => {
    const simulatedBags: Array<{
      id: string;
      label: string;
      type: BagType;
      currentWeightLbs: number;
      maxWeightLimitLbs?: number;
    }> = [];

    for (let i = 0; i < checkedCount; i++) {
      simulatedBags.push({
        id: `prev-chk-${i + 1}`,
        label: checkedCount === 1 ? 'Checked Bag' : `Checked Bag ${i + 1}`,
        type: 'CHECKED',
        currentWeightLbs: Math.min(44, Math.max(checkedCapLbs - 4, 20)),
        maxWeightLimitLbs: checkedCapLbs
      });
    }

    const simCarryOnCapLbs = carryOnPolicy.hasNoWeightLimit || !carryOnPolicy.limitLbs ? 22 : carryOnPolicy.limitLbs;
    for (let i = 0; i < carryOnCount; i++) {
      simulatedBags.push({
        id: `prev-co-${i + 1}`,
        label: carryOnCount === 1 ? 'Carry-On Roller' : `Carry-On ${i + 1}`,
        type: 'CARRY_ON',
        currentWeightLbs: Math.min(18, Math.max(simCarryOnCapLbs - 2, 10)),
        maxWeightLimitLbs: simCarryOnCapLbs
      });
    }

    const famId = activeFareFamily ? activeFareFamily.id : selectedFareFamilyId || undefined;
    const computed = calculateTripBaggageFees(
      airlineRecord.airlineName,
      simulatedBags,
      'Main Cabin / Economy',
      famId,
      selectedRouteRegion
    );

    const checkedFallbackFee = checkedCount > 0
      ? airlineRecord.firstCheckedFee + Math.max(0, checkedCount - 1) * airlineRecord.secondCheckedFee
      : 0;
    const totalFee = checkedFallbackFee + (carryOnCount * airlineRecord.carryOnFee);
    const formattedFallback = airlineRecord.currencySymbol.includes(airlineRecord.currency)
      ? `${airlineRecord.currencySymbol}${totalFee}`
      : `${airlineRecord.currencySymbol}${totalFee} ${airlineRecord.currency}`;
    return computed || {
      hasFeeData: true,
      airlineName: airlineRecord.airlineName,
      currency: airlineRecord.currency,
      currencySymbol: airlineRecord.currencySymbol,
      totalEstimatedFee: totalFee,
      totalEstimatedFeeFormatted: formattedFallback,
      routeRegion: selectedRouteRegion,
      routeRegionLabel: getRouteRegionShortLabel(selectedRouteRegion, 'en-CA'),
      breakdown: [],
      overweightBagCount: 0,
      totalOverweightFee: 0,
      feeNotes: airlineRecord.feeNotes,
      lastVerified: airlineRecord.lastVerified,
      officialBaggagePageUrl: airlineRecord.officialBaggagePageUrl,
      disclaimer: 'Estimate from published airline fee tables.'
    };
  }, [airlineRecord, activeFareFamily, selectedFareFamilyId, selectedRouteRegion, checkedCount, carryOnCount, checkedCapLbs, carryOnPolicy]);

  const feeResult = useMemo(() => {
    return translateBagFeeResult(rawFeeResult, lang) || rawFeeResult;
  }, [rawFeeResult, lang]);

  const previewConfig: TripPreviewConfig = {
    originCity,
    destinationCity,
    airline: airlineRecord.airlineName,
    fareFamilyId: activeFareFamily?.id || selectedFareFamilyId || undefined,
    departureDate,
    travelersCount,
    checkedCount,
    carryOnCount
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setHasCalculated(true);
    trackEvent('trip_preview_completed', {
      airline: airlineRecord.airlineName,
      origin: originCity,
      destination: destinationCity,
      route_region: selectedRouteRegion,
      fare_family: activeFareFamily?.id || '',
      travelers: travelersCount,
      checked_bags: checkedCount,
      carryon_bags: carryOnCount
    });
  };

  return (
    <section 
      id="interactive-trip-preview"
      className="relative w-full py-10 sm:py-16 px-4 sm:px-6 lg:px-8 xl:px-12 bg-slate-900 text-white rounded-3xl my-6 shadow-2xl border border-purple-500/30"
    >
      {/* Decorative Aviation Glows */}
      <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto space-y-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-900/60 border border-purple-400/40 text-[11px] font-black uppercase tracking-wider text-purple-200">
            <Sparkles className="w-3.5 h-3.5 text-purple-300" />
            <span>
              {isZh
                ? '互动行程预览 · 注册前先试用'
                : isFr
                  ? 'Aperçu interactif de voyage · Testez avant de vous inscrire'
                  : 'Interactive Trip Preview · Test Before You Sign Up'}
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            {isZh
              ? '即时查看所选航司的行李规定与预估费用'
              : isFr
                ? 'Voyez les règles exactes et les frais estimés de votre compagnie aérienne'
                : "See Your Airline's Exact Baggage Rules & Estimated Fees"}
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {isZh
              ? '在下方输入您的航班信息，即可按 2026 年公开航司费率表立即查询随身行李尺寸、托运行李限额与预估费用。'
              : isFr
                ? 'Entrez les détails de votre vol ci-dessous pour consulter les dimensions de bagage de cabine, les franchises de bagages enregistrés et les frais estimés selon les grilles publiées en 2026.'
                : 'Enter your flight details below to get instant carry-on dimensions, checked luggage allowances, and estimated fees from published 2026 airline tables.'}
          </p>
        </div>

        {/* Input Form Card */}
        <form 
          onSubmit={handleCalculate}
          className="relative z-20 p-5 sm:p-7 rounded-3xl bg-slate-800/90 border border-purple-400/30 shadow-xl backdrop-blur-md space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* 1. Departure */}
            <div>
              <AirportCitySearchInput
                label={isZh ? '出发城市 / 机场' : isFr ? 'Ville / aéroport de départ' : 'Departure City / Airport'}
                placeholder={isZh ? '例如：多伦多 (YYZ)' : isFr ? 'ex. Toronto (YYZ)' : 'e.g. Toronto (YYZ)'}
                value={originCity}
                onChange={(city) => {
                  setOriginCity(city);
                  if (city.trim() || destinationCity.trim()) {
                    setSelectedRouteRegion(deriveRouteRegionFromTrip(city, destinationCity, destinationCountry));
                  }
                  trackEvent('trip_preview_started', { field: 'origin' });
                }}
                iconType="origin"
                inputClassName="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus:border-purple-500"
              />
            </div>

            {/* 2. Destination */}
            <div>
              <AirportCitySearchInput
                label={isZh ? '目的地城市 / 机场' : isFr ? 'Ville / aéroport de destination' : 'Destination City / Airport'}
                placeholder={isZh ? '例如：伦敦 (LHR)' : isFr ? 'ex. Londres (LHR)' : 'e.g. London (LHR)'}
                value={destinationCity}
                countryValue={destinationCountry}
                onChange={(city, country) => {
                  setDestinationCity(city);
                  setDestinationCountry(country);
                  if (originCity.trim() || city.trim()) {
                    setSelectedRouteRegion(deriveRouteRegionFromTrip(originCity, city, country));
                  }
                  trackEvent('trip_preview_started', { field: 'destination' });
                }}
                iconType="destination"
                inputClassName="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus:border-purple-500"
              />
            </div>

            {/* 3. Airline Selector */}
            <div className="min-w-0">
              <label
                htmlFor="preview-airline-select"
                className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5"
              >
                <Plane className="w-3.5 h-3.5 text-purple-400" />
                <span>
                  {isZh
                    ? `航空公司（${ACTIVE_AIRLINE_COUNT} 家在营 · ${ARCHIVED_AIRLINE_COUNT} 家归档）`
                    : isFr
                      ? `Compagnie aérienne (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)`
                      : `Airline (${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived)`}
                </span>
              </label>
              <select
                id="preview-airline-select"
                value={airlineRecord.airlineName}
                onChange={(e) => {
                  const nextName = e.target.value;
                  setSelectedAirline(nextName);
                  setSelectedFareFamilyId('');
                  if (!originCity.trim() && !destinationCity.trim()) {
                    const nextRec = AIRLINE_BAGGAGE_FEES.find((a) => a.airlineName === nextName);
                    if (nextRec) {
                      setSelectedRouteRegion(getAirlineBaseRegion(nextRec.airlineId));
                    }
                  }
                  trackEvent('trip_preview_started', { field: 'airline', value: nextName });
                }}
                className="w-full min-w-0 h-11 px-3.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
              >
                {sortedAirlines.map((a) => (
                  <option key={a.airlineId} value={a.airlineName} className="bg-slate-900 text-white">
                    {a.airlineName} ({a.currency})
                    {isArchivedAirlineGuide({ id: a.airlineId })
                      ? isZh
                        ? ' — 已归档（2026年5月2日）'
                        : isFr
                          ? ' — Archivée (2 mai 2026)'
                          : ' — Archived (May 2, 2026)'
                      : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Fare Family Selector */}
            <div className="min-w-0">
              <label
                htmlFor="preview-fare-family-select"
                className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5"
              >
                <Ticket className="w-3.5 h-3.5 text-purple-400" />
                <span>{isZh ? '票价系列 / 舱位等级' : isFr ? 'Famille tarifaire / catégorie' : 'Fare Family / Ticket Tier'}</span>
              </label>
              <select
                id="preview-fare-family-select"
                value={activeFareFamily?.id || selectedFareFamilyId}
                onChange={(e) => setSelectedFareFamilyId(e.target.value)}
                className="w-full min-w-0 h-11 px-3.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
              >
                {fareFamilies.map((fam) => (
                  <option key={fam.id} value={fam.id} className="bg-slate-900 text-white">
                    {fam.name} {fam.isDefault ? (isZh ? '（标准）' : '(Standard)') : ''} —{' '}
                    {isZh
                      ? fam.includedCheckedBags > 0
                        ? `免费含 ${fam.includedCheckedBags} 件托运`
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

            {/* 5. Route Region Selector */}
            <div className="min-w-0">
              <label
                htmlFor="preview-route-region-select"
                className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-purple-400" />
                <span>{isZh ? '航线区域' : isFr ? 'Région de la liaison' : 'Route Region'}</span>
              </label>
              <select
                id="preview-route-region-select"
                value={selectedRouteRegion}
                onChange={(e) => setSelectedRouteRegion(e.target.value as BaggageRouteRegion)}
                className="w-full min-w-0 h-11 px-3.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
              >
                {ALL_CALCULATOR_REGIONS.map((reg) => (
                  <option key={reg} value={reg} className="bg-slate-900 text-white">
                    {getRouteRegionLabel(reg, lang)}
                  </option>
                ))}
              </select>
            </div>

            {/* 6. Departure Date */}
            <div>
              <label
                htmlFor="preview-departure-date"
                className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                <span>{isZh ? '出发日期' : isFr ? 'Date de départ' : 'Departure Date'}</span>
              </label>
              <input
                id="preview-departure-date"
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {feeResult?.carryOnRestrictionNotice && (
            <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-500/40 flex items-start gap-2 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{feeResult.carryOnRestrictionNotice}</span>
            </div>
          )}

          {/* Row 2: Travelers & Bag Quantities */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-700/80">
            {/* Travelers */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-purple-400" />
                  <span>{isZh ? '旅客人数' : isFr ? 'Nombre de voyageurs' : 'Number of Travellers'}</span>
                </span>
                <span className="text-[11px] text-purple-300 font-mono font-bold">{travelersCount}</span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setTravelersCount(num)}
                    className={`h-9 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      travelersCount === num
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {num === 4 ? '4+' : num}
                  </button>
                ))}
              </div>
            </div>

            {/* Checked Bags */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Luggage className="w-3.5 h-3.5 text-purple-400" />
                  <span>{isZh ? '托运行李件数' : isFr ? 'Valises enregistrées' : 'Checked Suitcases'}</span>
                </span>
                <span className="text-[11px] text-purple-300 font-mono font-bold">{checkedCount}</span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 1, 2, 3].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setCheckedCount(num)}
                    className={`h-9 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      checkedCount === num
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {num === 3 ? '3+' : num}
                  </button>
                ))}
              </div>
            </div>

            {/* Carry-On Rollers */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-purple-400" />
                  <span>{isZh ? '头顶随身行李箱' : isFr ? 'Valises de cabine' : 'Overhead Carry-On Rollers'}</span>
                </span>
                <span className="text-[11px] text-purple-300 font-mono font-bold">{carryOnCount}</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[0, 1, 2].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setCarryOnCount(num)}
                    className={`h-9 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      carryOnCount === num
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
            <span className="text-xs text-slate-400">
              {isZh
                ? '基于 2026 年公开静态航司费率表测算（离线参考 — 非实时联网运价）'
                : isFr
                  ? 'Barèmes publiés de 2026 (tables hors ligne statiques — aucun flux tarifaire en direct)'
                  : 'Built from static published 2026 airline baggage tables (offline reference — no live tariff feed)'}
            </span>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
            >
              <span>{isZh ? '刷新行李额度与费用预览' : isFr ? 'Actualiser les franchises et frais' : 'Refresh Allowance & Fee Preview'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Dynamic Preview Results Card */}
        {hasCalculated && (
          <div className="relative z-10 space-y-6 animate-in fade-in duration-300">
            
            {/* Top Summary Bar */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-900/60 via-slate-800 to-indigo-900/60 border border-purple-400/40 flex items-center justify-between flex-wrap gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center font-black text-lg shadow-md shrink-0">
                  <Plane className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-black text-white">{airlineRecord.airlineName}</span>
                    {feeResult.fareFamilyName && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-purple-950/90 text-purple-200 border border-purple-500/40">
                        {feeResult.fareFamilyName}
                      </span>
                    )}
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-950/90 text-indigo-200 border border-indigo-500/40">
                      {feeResult.routeRegionLabel || getRouteRegionShortLabel(selectedRouteRegion, lang)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300 mt-1 flex-wrap">
                    <span className="font-semibold text-purple-300">
                      {originCity || (isZh ? '出发地' : isFr ? 'Départ' : 'Departure')} → {destinationCity || (isZh ? '目的地' : isFr ? 'Destination' : 'Destination')}
                    </span>
                    <span>·</span>
                    <span>{departureDate || (isZh ? '即将出发' : isFr ? 'À venir' : 'Upcoming')}</span>
                    <span>·</span>
                    <span>
                      {travelersCount}{' '}
                      {isZh
                        ? '位旅客'
                        : isFr
                          ? (travelersCount === 1 ? 'voyageur' : 'voyageurs')
                          : (travelersCount === 1 ? 'Traveler' : 'Travelers')}
                    </span>
                    <span>·</span>
                    <span>
                      {isZh
                        ? `${checkedCount} 件托运，${carryOnCount} 件随身`
                        : isFr
                          ? `${checkedCount} enregistré${checkedCount > 1 ? 's' : ''}, ${carryOnCount} cabine`
                          : `${checkedCount} Checked, ${carryOnCount} Carry-On`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Fee total callout */}
              <div className="text-right">
                <div className="text-[10px] font-black uppercase tracking-wider text-purple-300">
                  {isZh ? '预估行李费用' : isFr ? 'Frais de bagages estimés' : 'Estimated Baggage Fees'}
                </div>
                <div className="text-2xl font-black text-white tabular-nums">
                  {feeResult.totalEstimatedFeeFormatted}
                </div>
                {feeResult.usdEquivalentNote && (
                  <div className="text-[11px] text-slate-300">({feeResult.usdEquivalentNote})</div>
                )}
                <div className="text-[11px] text-slate-400">
                  {feeResult.totalEstimatedFee === 0
                    ? (isZh ? '✓ 所选票价与航线已含' : isFr ? '✓ Inclus dans la franchise du tarif' : '✓ Included in selected fare & route')
                    : (isZh ? '根据公开票价与航线费率估算' : isFr ? 'Selon les frais publiés par liaison et tarif' : 'Based on published fare & route fees')}
                </div>
              </div>
            </div>

            {feeResult.feeNotes && (
              <div className="px-4 py-2.5 rounded-xl bg-slate-800/70 border border-slate-700/80 text-xs text-slate-300">
                <strong className="text-purple-300">{isZh ? '票价与航线说明：' : isFr ? 'Règle tarifaire :' : 'Fare & route rule:'}</strong>{' '}
                {feeResult.feeNotes}
              </div>
            )}

            {/* 3 Allowance Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Carry-On Allowance */}
              <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-purple-400 flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4" /> {isZh ? '随身行李限额' : isFr ? 'Limites en cabine' : 'Carry-On Limits'}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-950 text-purple-300 border border-purple-800 font-bold">
                    {isZh ? '尺寸框规则' : isFr ? 'Gabarit' : 'Sizer Rule'}
                  </span>
                </div>
                <div className="text-base font-black text-white">
                  {airlineLimit.carryOnLimit}
                </div>
                <p className="text-xs text-slate-400">
                  <strong>{isZh ? '限重规定：' : isFr ? 'Limite de poids :' : 'Weight Limit:'}</strong> {airlineLimit.carryOnWeightLimit}
                </p>
                <p className="text-[11px] text-slate-400">
                  <strong>{isZh ? '个人物品：' : isFr ? 'Article personnel :' : 'Personal Item:'}</strong> {airlineLimit.personalLimit}
                </p>
              </div>

              {/* Checked Bag Allowance */}
              <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-purple-400 flex items-center gap-1.5">
                    <Luggage className="w-4 h-4" /> {isZh ? '托运行李限额' : isFr ? 'Bagages enregistrés' : 'Checked Luggage'}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-950 text-purple-300 border border-purple-800 font-bold">
                    {isZh ? '重量上限' : isFr ? 'Plafond poids' : 'Weight Cap'}
                  </span>
                </div>
                <div className="text-base font-black text-white">
                  {checkedCapLbs} {isFr ? 'lb' : 'lbs'} ({Math.round(checkedCapLbs * 0.453592)} kg)
                </div>
                <p className="text-xs text-slate-400">
                  <strong>{isZh ? '最大线性尺寸：' : isFr ? 'Dimensions linéaires max. :' : 'Max Linear Size:'}</strong> {airlineLimit.checkedLimit}
                </p>
                <p className="text-[11px] text-slate-400">
                  {isZh
                    ? `超过 ${checkedCapLbs} lb（${(checkedCapLbs * 0.45359237).toFixed(1)} kg）即产生超重费 — 从 ${checkedCapLbs + 1} lb 起计收。`
                    : isFr
                      ? `Des frais d’excédent s’appliquent au-delà de ${checkedCapLbs} lb (${(checkedCapLbs * 0.45359237).toFixed(1)} kg) — à partir de ${checkedCapLbs + 1} lb.`
                      : `Overweight charge applies above ${checkedCapLbs} lbs (${(checkedCapLbs * 0.45359237).toFixed(1)} kg) — starting at ${checkedCapLbs + 1} lbs.`}
                </p>
              </div>

              {/* Potential Warnings & Notices */}
              <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-amber-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> {isZh ? '登机与安检提示' : isFr ? 'Conseils d’embarquement' : 'Gate Readiness Intel'}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-950 text-amber-300 border border-amber-800 font-bold">
                    {isZh ? '安检规范' : isFr ? 'Contrôle sûreté' : 'Security Guard'}
                  </span>
                </div>
                <ul className="text-xs text-slate-300 space-y-1">
                  <li className="flex items-start gap-1.5">
                    <span className="text-amber-400 font-bold">·</span>
                    <span>
                      {isZh
                        ? '超过 3.4 oz（100 mL）的液体容器须放入托运行李。'
                        : isFr
                          ? 'Les liquides de plus de 3,4 oz liq. (100 mL) doivent voyager en bagage enregistré.'
                          : 'Liquids over 3.4 oz (100ml) must pack in checked luggage.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-amber-400 font-bold">·</span>
                    <span>
                      {isZh
                        ? '空箱自重（皮重）参考：随身箱约 5.5–7.0 lb，托运箱约 8.5–10.5 lb。'
                        : isFr
                          ? 'Le poids à vide (tare) moyen est de 5,5 à 7,0 lb en cabine et 8,5 à 10,5 lb en soute.'
                          : 'Empty suitcase tare averages 5.5–7.0 lbs for carry-ons and 8.5–10.5 lbs for checked bags.'}
                    </span>
                  </li>
                  {airlineLimit.notes && (
                    <li className="flex items-start gap-1.5 text-slate-400 text-[11px]">
                      <span className="text-purple-400 font-bold">·</span>
                      <span>{airlineLimit.notes}</span>
                    </li>
                  )}
                </ul>
              </div>

            </div>

            {/* Verification & Source Badge */}
            <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-400 px-2">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>
                  {isZh
                    ? '基于公开航司费率表 · 订票时请务必向承运航司复核'
                    : isFr
                      ? 'Grilles tarifaires publiées · Vérifiez toujours lors de la réservation'
                      : 'Published airline fee tables · Always confirm at booking'}
                </span>
              </span>
              {airlineRecord.officialBaggagePageUrl && (
                <a
                  href={airlineRecord.officialBaggagePageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 flex items-center gap-1 underline decoration-dotted"
                >
                  <span>
                    {isZh
                      ? `${airlineRecord.airlineName} 官方行李政策`
                      : isFr
                        ? `Politique officielle des bagages — ${airlineRecord.airlineName}`
                        : `Official ${airlineRecord.airlineName} baggage policy`}
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {/* High-Converting Action Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-800 via-indigo-900 to-purple-900 border-2 border-purple-400 shadow-2xl text-center space-y-4">
              {user ? (
                <>
                  <div className="space-y-2 max-w-2xl mx-auto">
                    <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      {isZh ? '保存此行程并开始打包' : isFr ? 'Enregistrez ce voyage et commencez vos bagages' : 'Save This Trip & Start Packing'}
                    </h3>
                    <p className="text-xs sm:text-sm text-purple-200 leading-relaxed">
                      {isZh
                        ? '将此行程导入您的已登录 GateReady 工作台，继续管理每件行李重量、打包清单与出发准备事项。'
                        : isFr
                          ? 'Ouvrez cet itinéraire dans votre espace GateReady connecté pour suivre vos bagages, votre liste d’articles et les règles de départ.'
                          : 'Open this itinerary in your signed-in GateReady workspace to manage luggage weights, your packing checklist, and departure prep.'}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent('primary_cta_click', { source: 'trip_preview_signed_in_creator' });
                        onOpenTripCreator(previewConfig);
                      }}
                      className="w-full sm:w-auto h-12 px-8 rounded-2xl bg-white hover:bg-slate-100 text-purple-900 font-black text-xs sm:text-sm tracking-wide shadow-xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>{isZh ? '在行程创建器中打开' : isFr ? 'Ouvrir dans le créateur de voyage' : 'Open in Trip Creator'}</span>
                      <ArrowRight className="w-4 h-4 text-purple-900" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2 max-w-2xl mx-auto">
                    <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      {isZh ? '保存您的行程，从容做好出行准备' : isFr ? 'Enregistrez votre voyage et préparez-vous' : 'Save Your Trip and Get Travel Ready'}
                    </h3>
                    <p className="text-xs sm:text-sm text-purple-200 leading-relaxed">
                      {isZh
                        ? '创建免费的 GateReady 账户，即可云端保存航司行李额度、称重规划、打包清单与行前检查事项。'
                        : isFr
                          ? 'Créez votre compte gratuit GateReady pour sauvegarder les détails de votre compagnie aérienne, gérer vos bagages, bâtir votre liste d’articles et préparer le départ.'
                          : 'Create your free GateReady account to save your airline information, manage your luggage, build your packing checklist, and prepare for departure.'}
                    </p>
                  </div>

                  {/* 2 Primary Action Buttons */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent('primary_cta_click', { source: 'trip_preview_register' });
                        onSaveAndCreateAccount(previewConfig);
                      }}
                      className="w-full sm:w-auto h-12 px-8 rounded-2xl bg-white hover:bg-slate-100 text-purple-900 font-black text-xs sm:text-sm tracking-wide shadow-xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>{isZh ? '创建我的免费账户' : isFr ? 'CRÉER MON COMPTE GRATUIT' : 'CREATE MY FREE ACCOUNT'}</span>
                      <ArrowRight className="w-4 h-4 text-purple-900" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        trackEvent('primary_cta_click', { source: 'trip_preview_continue_creator' });
                        onOpenTripCreator(previewConfig);
                      }}
                      className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-purple-700/60 hover:bg-purple-700 border border-purple-300/40 text-white font-bold text-xs sm:text-sm tracking-wide shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>
                        {isZh
                          ? '继续前往行程创建器（无需账户）'
                          : isFr
                            ? 'Continuer dans le créateur de voyage (sans compte)'
                            : 'Continue in Trip Creator (No Account Needed)'}
                      </span>
                    </button>
                  </div>

                  <div className="text-[11px] text-purple-200/90 pt-1 flex items-center justify-center gap-3 flex-wrap">
                    <span>✓ {isZh ? TRIAL_TERMS_EXACT_ZH : isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT}</span>
                  </div>
                </>
              )}
            </div>

          </div>
        )}

      </div>
    </section>
  );
};
