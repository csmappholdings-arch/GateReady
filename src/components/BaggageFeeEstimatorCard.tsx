import React, { useState, useMemo } from 'react';
import { Trip } from '../types/travel';
import { calculateTripBaggageFees, BagFeeCalculationResult } from '../data/baggageFeeData';
import { getBagWeightBreakdown } from '../utils/bagWeightAnalysis';
import { useLanguage } from '../i18n/LanguageContext';
import { translateBagFeeResult, formatFeeAmountFr } from '../i18n/airlinesFr';
import { deriveRouteRegionFromTrip } from '../data/routeRegions';
import { 
  Receipt, 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle, 
  CheckCircle2, 
  ExternalLink,
  Info,
  Luggage,
  Sparkles
} from 'lucide-react';

interface BaggageFeeEstimatorCardProps {
  trip: Trip;
  onOpenTripSettings?: () => void;
  className?: string;
}

export const BaggageFeeEstimatorCard: React.FC<BaggageFeeEstimatorCardProps> = ({
  trip,
  onOpenTripSettings,
  className = ''
}) => {
  const { lang, isFr, isZh } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(false);

  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');
  const airlineName = trip.companyName?.trim() || '';
  const hasAirline = Boolean(airlineName && airlineName.length > 1);

  // Calculate weights for each bag using single rounded display rule
  const bagsWithWeights = useMemo(() => {
    return (trip.bags || []).map((bag) => {
      const currentWeightLbs = getBagWeightBreakdown(bag, 'LBS', lang).total;
      return {
        id: bag.id,
        label: bag.label,
        type: bag.type,
        currentWeightLbs,
        maxWeightLimitLbs: bag.maxWeightLimitLbs
      };
    });
  }, [trip.bags, lang]);

  const derivedRouteRegion = useMemo(() => {
    if (!isFlight) return undefined;
    return deriveRouteRegionFromTrip(trip.originCity, trip.destinationCity, trip.destinationCountry);
  }, [isFlight, trip.originCity, trip.destinationCity, trip.destinationCountry]);

  // Fee calculation from static published fee table
  const rawFeeResult: BagFeeCalculationResult | null = useMemo(() => {
    if (!isFlight || !hasAirline) return null;
    return calculateTripBaggageFees(airlineName, bagsWithWeights, trip.seatClassOrCarSize, trip.fareFamily, derivedRouteRegion);
  }, [isFlight, hasAirline, airlineName, bagsWithWeights, trip.seatClassOrCarSize, trip.fareFamily, derivedRouteRegion]);

  const feeResult: BagFeeCalculationResult | null = useMemo(() => {
    return translateBagFeeResult(rawFeeResult, lang);
  }, [rawFeeResult, lang]);

  // Dynamic USD approximation calculated directly from the active total fee
  const approxUsd = useMemo(() => {
    if (!feeResult || feeResult.currency === 'USD') return null;
    return feeResult.usdEquivalentNote || null;
  }, [feeResult]);

  // Accurate bag-count breakdown across all bags configured for the trip
  const checkedBagsCount = useMemo(
    () => (feeResult ? feeResult.breakdown.filter((b) => b.bagType === 'CHECKED').length : 0),
    [feeResult]
  );
  const carryOnBagsCount = useMemo(
    () => (feeResult ? feeResult.breakdown.filter((b) => b.bagType === 'CARRY_ON').length : 0),
    [feeResult]
  );
  const personalBagsCount = useMemo(
    () => (feeResult ? feeResult.breakdown.filter((b) => b.bagType === 'PERSONAL').length : 0),
    [feeResult]
  );

  const feeSummaryBagCountText = useMemo(() => {
    const parts: string[] = [];
    if (checkedBagsCount > 0) {
      parts.push(
        isZh
          ? `${checkedBagsCount} 件托运行李`
          : isFr
            ? `${checkedBagsCount} ${checkedBagsCount === 1 ? 'bagage enregistré' : 'bagages enregistrés'}`
            : `${checkedBagsCount} ${checkedBagsCount === 1 ? 'checked bag' : 'checked bags'}`
      );
    }
    if (carryOnBagsCount > 0) {
      parts.push(
        isZh
          ? `${carryOnBagsCount} 件随身行李`
          : isFr
            ? `${carryOnBagsCount} ${carryOnBagsCount === 1 ? 'bagage de cabine' : 'bagages de cabine'}`
            : `${carryOnBagsCount} ${carryOnBagsCount === 1 ? 'carry-on' : 'carry-ons'}`
      );
    }
    if (personalBagsCount > 0) {
      parts.push(
        isZh
          ? `${personalBagsCount} 件个人物品`
          : isFr
            ? `${personalBagsCount} ${personalBagsCount === 1 ? 'article personnel' : 'articles personnels'}`
            : `${personalBagsCount} ${personalBagsCount === 1 ? 'personal item' : 'personal items'}`
      );
    }
    if (parts.length === 0) {
      return isZh ? '暂未配置行李' : isFr ? 'aucun bagage configuré' : 'no bags configured';
    }
    return parts.join(' + ');
  }, [checkedBagsCount, carryOnBagsCount, personalBagsCount, isFr, isZh]);

  // Non-flight trips (Train, Bus, Cruise, Car) do not have airline baggage fees
  if (!isFlight) {
    return null;
  }

  // If no airline has been selected yet
  if (!hasAirline) {
    return (
      <div className={`rounded-2xl bg-white dark:bg-slate-900 border border-purple-200/80 dark:border-purple-900/60 p-4 sm:p-5 shadow-xs transition-all ${className}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400 block">
                {isZh ? '行李费用估算' : isFr ? 'Estimation des frais de bagages' : 'Bag Fee Estimate'}
              </span>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {isZh ? '选择您的航空公司以估算行李费用' : isFr ? 'Sélectionnez votre compagnie aérienne pour estimer les frais de bagages' : 'Select your airline to estimate baggage fees'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {isZh
                  ? '提前测算第 1 件与第 2 件托运行李费用及超重罚金，避免机场柜台产生意外支出。'
                  : isFr
                    ? 'Calculez les frais estimés des 1er et 2e bagages enregistrés et les suppléments pour surpoids afin d’éviter les surprises au comptoir.'
                    : 'Calculate estimated 1st & 2nd checked bag costs, overweight fees, and avoid unexpected airport counter charges.'}
              </p>
            </div>
          </div>

          {onOpenTripSettings && (
            <button
              type="button"
              onClick={onOpenTripSettings}
              className="h-8.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shrink-0 shadow-xs"
            >
              <span>{isZh ? '选择航司' : isFr ? 'Choisir la compagnie' : 'Set Airline'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // If airline exists but has no fee table entry or calculation unavailable
  if (feeResult && !feeResult.hasFeeData) {
    return (
      <div className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs ${className}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {isZh ? '行李费用估算' : isFr ? 'Estimation des frais de bagages' : 'Bag Fee Estimate'} · {airlineName}
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {isZh ? '暂无法提供费用估算 — 请以航空公司官网政策为准' : isFr ? 'Estimation non disponible — vérifiez la politique de la compagnie aérienne' : "Estimate unavailable — check the airline's policy"}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isZh
                  ? `我们从不捏造费率。${airlineName} 针对该航线的公开托运收费暂无法自动估算。`
                  : isFr
                    ? `Nous n’inventons jamais de tarifs. Les frais publiés officiellement pour ${airlineName} n’ont pas pu être estimés pour cette liaison.`
                    : `We never invent fee numbers. Official published baggage fees for ${airlineName} could not be estimated for this route.`}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2">
                {feeResult.disclaimer}
              </p>
            </div>
          </div>

          {feeResult.officialBaggagePageUrl && (
            <a
              href={feeResult.officialBaggagePageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-8.5 px-3 rounded-xl border border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-slate-800 text-purple-700 dark:text-purple-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <span>{isZh ? '官网行李政策' : isFr ? 'Politique officielle' : 'Official Policy'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    );
  }

  if (!feeResult) return null;

  const checkedBags = feeResult.breakdown.filter((b) => b.bagType === 'CHECKED');
  const carryOnBags = feeResult.breakdown.filter((b) => b.bagType === 'CARRY_ON');
  const personalBags = feeResult.breakdown.filter((b) => b.bagType === 'PERSONAL');

  return (
    <div className={`rounded-2xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-sm overflow-hidden transition-all ${className}`}>
      {/* Top Header Row with Total in Large Type */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-purple-50/90 via-white to-purple-50/40 dark:from-purple-950/30 dark:via-slate-900 dark:to-slate-900 border-b border-purple-100 dark:border-purple-900/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/20 mt-0.5">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400">
                  {isZh ? '行李费用估算' : isFr ? 'Estimation des frais de bagages' : 'Bag Fee Estimate'}
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {feeResult.airlineName}
                </span>
                {feeResult.fareFamilyName && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-300">
                      {feeResult.fareFamilyName}
                    </span>
                  </>
                )}
                {feeResult.routeRegionLabel && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                      {feeResult.routeRegionLabel}
                    </span>
                  </>
                )}
                {approxUsd && (
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    ({approxUsd})
                  </span>
                )}
              </div>

              {/* Total in Large Type */}
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums">
                  {feeResult.totalEstimatedFeeFormatted}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {isZh ? '预估合计' : isFr ? 'total estimé' : 'estimated total'} · {feeSummaryBagCountText}
                </span>
              </div>

              {/* Carry-on restriction banner if any */}
              {feeResult.carryOnRestrictionNotice && (
                <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-900/60">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                  <span>{feeResult.carryOnRestrictionNotice}</span>
                </div>
              )}

              {/* Overweight flag if any */}
              {feeResult.overweightBagCount > 0 && (
                <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-900/60">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isZh
                      ? `${feeResult.overweightBagCount} 件行李超重 → +${feeResult.currencySymbol}${feeResult.totalOverweightFee}`
                      : isFr
                        ? `${feeResult.overweightBagCount} ${feeResult.overweightBagCount === 1 ? 'bagage en surpoids' : 'bagages en surpoids'} → +${formatFeeAmountFr(feeResult.totalOverweightFee, feeResult.currencySymbol, feeResult.currency)}`
                        : `${feeResult.overweightBagCount} ${feeResult.overweightBagCount === 1 ? 'bag' : 'bags'} overweight → +${feeResult.currencySymbol}${feeResult.totalOverweightFee}`}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            {feeResult.officialBaggagePageUrl && (
              <a
                href={feeResult.officialBaggagePageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8.5 px-3 rounded-xl border border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-slate-800 text-purple-700 dark:text-purple-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                title={isZh ? '前往航空公司官方行李费率页面' : isFr ? 'Voir la page officielle des frais de la compagnie' : 'View official published airline fee page'}
              >
                <span>{isZh ? '官网政策' : isFr ? 'Politique officielle' : 'Official Policy'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-8.5 px-3 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900/80 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>
                {isExpanded
                  ? (isZh ? '收起明细' : isFr ? 'Masquer le détail' : 'Hide Breakdown')
                  : (isZh ? '逐件费用明细' : isFr ? 'Détail par bagage' : 'Per-Bag Breakdown')}
              </span>
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {feeResult.feeNotes && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
            {feeResult.feeNotes}
          </p>
        )}
      </div>

      {/* Expandable Per-Bag Breakdown */}
      {isExpanded && (
        <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border-b border-purple-100 dark:border-purple-900/40 space-y-3 animate-in fade-in duration-150">
          <div className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {isZh
              ? `各件行李费用明细（共 ${trip.bags.length} 件）：`
              : isFr
                ? `Détail des coûts par bagage (${trip.bags.length} ${trip.bags.length === 1 ? 'configuré' : 'configurés'}) :`
                : `Per-Bag Cost Breakdown (${trip.bags.length} configured):`}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {feeResult.breakdown.map((item, idx) => (
              <div 
                key={item.bagId || idx}
                className="p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    item.bagType === 'CHECKED' 
                      ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                      : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                  }`}>
                    <Luggage className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 dark:text-white truncate">
                      {item.bagLabel}
                    </p>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {item.bagType === 'CHECKED'
                        ? (isZh ? '托运行李' : isFr ? 'Bagage enregistré' : 'Checked Luggage')
                        : item.bagType === 'CARRY_ON'
                        ? (isZh ? '随身行李（头顶架）' : isFr ? 'Bagage de cabine' : 'Carry-On Overhead')
                        : (isZh ? '个人物品' : isFr ? 'Article personnel' : 'Personal Item')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="text-right">
                    <span className="font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {item.subtotalFormatted}
                    </span>
                    {item.isOverweight && (
                      <p className="text-[10px] text-rose-600 dark:text-rose-400 font-bold">
                        {isZh
                          ? `+${feeResult.currencySymbol}${item.overweightFee} 超重附加费（${item.overweightReason}）`
                          : isFr
                            ? `+${formatFeeAmountFr(item.overweightFee, feeResult.currencySymbol, feeResult.currency)} frais d’excédent de poids (${item.overweightReason})`
                            : `+${feeResult.currencySymbol}${item.overweightFee} overweight fee (${item.overweightReason})`}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick summary inline */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
            <span>
              {isZh
                ? `托运行李：${checkedBags.length} · 随身行李：${carryOnBags.length}${personalBags.length > 0 ? ` · 个人物品：${personalBags.length}` : ''} · 超重附加费：${feeResult.currencySymbol}${feeResult.totalOverweightFee}`
                : isFr
                  ? `Enregistrés : ${checkedBags.length} · Cabine : ${carryOnBags.length}${personalBags.length > 0 ? ` · Pers. : ${personalBags.length}` : ''} · Supplément surpoids : ${formatFeeAmountFr(feeResult.totalOverweightFee, feeResult.currencySymbol, feeResult.currency)}`
                  : `Checked: ${checkedBags.length} · Carry-ons: ${carryOnBags.length}${personalBags.length > 0 ? ` · Personal: ${personalBags.length}` : ''} · Overweight penalty: ${feeResult.currencySymbol}${feeResult.totalOverweightFee}`}
            </span>
            <span className="font-bold text-purple-700 dark:text-purple-300">
              {isZh ? '预估合计费用：' : isFr ? 'Total estimé :' : 'Total estimated fee:'} {feeResult.totalEstimatedFeeFormatted}
            </span>
          </div>
        </div>
      )}

      {/* Mandatory Disclaimer Footer (Brand Rule: Never Present as Live) */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="leading-snug">
          {feeResult.disclaimer}
        </span>
      </div>
    </div>
  );
};
