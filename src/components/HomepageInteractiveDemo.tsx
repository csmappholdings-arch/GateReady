import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Droplets,
  Luggage,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  ShieldCheck,
  Undo2
} from 'lucide-react';
import { Bag, PackingItem, Trip } from '../types/travel';
import { createAirCanadaSampleTrip } from '../data/sampleTrip';
import {
  computeBagWeightStatus,
  computeBagVolumeStatus,
  getItemDisplayedWeight,
  getItemDisplayedVolumeLiters
} from '../utils/bagWeightAnalysis';
import { computeRebalanceSuggestions, SuggestedMove } from '../utils/rebalanceAlgorithm';
import { inferDepartureLiquidRegion, scanItemForLiquids } from '../utils/liquidScanner';
import { calculateTravelReadinessScore } from '../utils/readinessScore';
import { markValueMomentReached } from '../utils/valueMoment';
import { trackEventOnce } from '../utils/analytics';
import { useLanguage } from '../i18n/LanguageContext';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';

interface HomepageInteractiveDemoProps {
  onCreateOwnTrip: () => void;
}

export const HomepageInteractiveDemo: React.FC<HomepageInteractiveDemoProps> = ({ onCreateOwnTrip }) => {
  const { lang, isFr, isZh } = useLanguage();
  const [trip, setTrip] = useState<Trip>(() => createAirCanadaSampleTrip('homepage-demo', lang));
  const [appliedHistory, setAppliedHistory] = useState<
    Array<{
      moveId: string;
      sourceBagId: string;
      destBagId: string;
      originalItemId: string;
      movedItemId: string;
      movedQuantity: number;
      description: string;
    }>
  >([]);

  // Recompute real statuses with active items (quantity > 0 contribute to weight meter)
  const effectiveTrip: Trip = useMemo(
    () => ({
      ...trip,
      bags: trip.bags.map((bag) => ({
        ...bag,
        items: bag.items.filter((it) => (it.quantity ?? 1) > 0)
      }))
    }),
    [trip]
  );

  const bagStatuses = useMemo(
    () =>
      effectiveTrip.bags.map((bag) => ({
        bag,
        status: computeBagWeightStatus(bag, 'LBS', effectiveTrip.companyName, effectiveTrip.travelType, lang),
        volumeStatus: computeBagVolumeStatus(bag, lang)
      })),
    [effectiveTrip, lang]
  );

  const rebalanceAnalysis = useMemo(() => computeRebalanceSuggestions(effectiveTrip, lang, 'LBS'), [effectiveTrip, lang]);
  const readiness = useMemo(() => calculateTravelReadinessScore(effectiveTrip, lang, 'LBS'), [effectiveTrip, lang]);

  const handleTogglePacked = (bagId: string, itemId: string) => {
    trackEventOnce('sample_demo_started', { source: 'interactive_demo_pack_toggle' }, 'sample_demo_started');
    let becamePacked = false;
    setTrip((prev) => ({
      ...prev,
      bags: prev.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        return {
          ...bag,
          items: bag.items.map((item) => {
            if (item.id !== itemId) return item;
            if (!item.isPacked) becamePacked = true;
            return { ...item, isPacked: !item.isPacked };
          })
        };
      })
    }));
    if (becamePacked) {
      markValueMomentReached('ITEM_PACKED');
    }
  };

  const handleAdjustQuantity = (bagId: string, itemId: string, delta: number) => {
    trackEventOnce('sample_demo_started', { source: 'interactive_demo_quantity' }, 'sample_demo_started');
    setTrip((prev) => ({
      ...prev,
      bags: prev.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        return {
          ...bag,
          items: bag.items.map((item) => {
            if (item.id !== itemId) return item;
            const current = typeof item.quantity === 'number' ? item.quantity : 1;
            const nextQty = Math.max(0, Math.min(10, current + delta));
            return { ...item, quantity: nextQty };
          })
        };
      })
    }));
  };

  const handleApplySuggestion = (move: SuggestedMove) => {
    trackEventOnce('sample_demo_started', { source: 'interactive_demo_rebalance' }, 'sample_demo_started');
    const movedItemId = `${move.itemId}-moved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let actualMoveQty = move.quantity;

    setTrip((prev) => {
      const sourceBag = prev.bags.find((b) => b.id === move.sourceBagId);
      const sourceItem = sourceBag?.items.find((i) => i.id === move.itemId);
      if (!sourceItem) return prev;

      const sourceQty = typeof sourceItem.quantity === 'number' ? sourceItem.quantity : 1;
      const moveQty = Math.max(1, Math.min(sourceQty, move.quantity));
      const remainingQty = sourceQty - moveQty;
      actualMoveQty = moveQty;

      return {
        ...prev,
        bags: prev.bags.map((bag) => {
          if (bag.id === move.sourceBagId) {
            if (remainingQty <= 0) {
              return {
                ...bag,
                items: bag.items.filter((i) => i.id !== move.itemId)
              };
            }
            return {
              ...bag,
              items: bag.items.map((i) =>
                i.id === move.itemId ? { ...i, quantity: remainingQty } : i
              )
            };
          }
          if (bag.id === move.destBagId) {
            const relocated: PackingItem = {
              ...sourceItem,
              id: movedItemId,
              quantity: moveQty
            };
            return {
              ...bag,
              items: [...bag.items, relocated]
            };
          }
          return bag;
        })
      };
    });

    setAppliedHistory((prev) => [
      ...prev,
      {
        moveId: move.id,
        sourceBagId: move.sourceBagId,
        destBagId: move.destBagId,
        originalItemId: move.itemId,
        movedItemId,
        movedQuantity: actualMoveQty,
        description: isZh
          ? `已移动：${move.itemName}（${move.itemWeightDisplay.toFixed(1)} lb · ~${move.itemVolumeL.toFixed(1)} L）→ ${move.destBagLabel}`
          : isFr
            ? `Déplacé : ${move.itemName} (${move.itemWeightDisplay.toFixed(1)} lb · ~${move.itemVolumeL.toFixed(1)} L) → ${move.destBagLabel}`
            : `Moved ${move.itemName} (${move.itemWeightDisplay.toFixed(1)} lbs · ~${move.itemVolumeL.toFixed(1)} L) → ${move.destBagLabel}`
      }
    ]);
    markValueMomentReached('REBALANCE_APPLIED');
  };

  const handleUndoLast = () => {
    const last = appliedHistory[appliedHistory.length - 1];
    if (!last) return;

    setTrip((prev) => {
      const destBag = prev.bags.find((b) => b.id === last.destBagId);
      const movedItem = destBag?.items.find((i) => i.id === last.movedItemId);
      if (!movedItem) return prev;

      const destQty = typeof movedItem.quantity === 'number' ? movedItem.quantity : 1;
      const qtyToRestore = destQty > 0 ? Math.min(destQty, last.movedQuantity) : 0;
      const remainingDestQty = destQty - qtyToRestore;

      return {
        ...prev,
        bags: prev.bags.map((bag) => {
          if (bag.id === last.destBagId) {
            if (remainingDestQty <= 0) {
              return {
                ...bag,
                items: bag.items.filter((i) => i.id !== last.movedItemId)
              };
            }
            return {
              ...bag,
              items: bag.items.map((i) =>
                i.id === last.movedItemId ? { ...i, quantity: remainingDestQty } : i
              )
            };
          }
          if (bag.id === last.sourceBagId) {
            if (qtyToRestore <= 0) return bag;
            const existingOriginal = bag.items.find((i) => i.id === last.originalItemId);
            if (existingOriginal) {
              const origQty = typeof existingOriginal.quantity === 'number' ? existingOriginal.quantity : 1;
              return {
                ...bag,
                items: bag.items.map((i) =>
                  i.id === last.originalItemId ? { ...i, quantity: origQty + qtyToRestore } : i
                )
              };
            }
            return {
              ...bag,
              items: [...bag.items, { ...movedItem, id: last.originalItemId, quantity: qtyToRestore }]
            };
          }
          return bag;
        })
      };
    });

    setAppliedHistory((prev) => prev.slice(0, -1));
  };

  const handleResetDemo = () => {
    setTrip(createAirCanadaSampleTrip('homepage-demo', lang));
    setAppliedHistory([]);
  };

  const primarySuggestion = rebalanceAnalysis.suggestedMoves[0];

  return (
    <section
      id="see-it-in-action"
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8"
      aria-labelledby="see-it-in-action-heading"
    >
      <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-slate-900 shadow-lg shadow-purple-950/5 overflow-hidden">
        {/* Top Demo Header Bar */}
        <div className="px-5 sm:px-7 py-4 bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-400 text-purple-950">
                {isZh ? '示例行程' : isFr ? 'Voyage exemple' : 'Sample trip'}
              </span>
              <h2 id="see-it-in-action-heading" className="text-lg sm:text-xl font-black tracking-tight text-white">
                {isZh
                  ? '实时体验：Air Canada · 多伦多 (YYZ) → 伦敦 (LHR)'
                  : isFr
                    ? 'Voyez-le à l’œuvre : Air Canada · Toronto (YYZ) → Londres (LHR)'
                    : 'See it in action: Air Canada · Toronto (YYZ) → London (LHR)'}
              </h2>
            </div>
            <p className="text-xs text-purple-200/90">
              {isZh
                ? '勾选已打包物品、加减数量，或试用先确认再执行的智能分包建议 — 无需注册账号。'
                : isFr
                  ? 'Cochez des articles, ajustez les quantités ou appliquez la suggestion de rééquilibrage avec confirmation — sans compte requis.'
                  : 'Toggle packed checkboxes, adjust quantities, or apply the suggest-first rebalance proposal — no account needed.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold tabular-nums flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>
                {isZh ? `出发准备度：${readiness.totalScore}/100 分` : isFr ? `Préparation : ${readiness.totalScore}/100 pts` : `Readiness: ${readiness.totalScore}/100 pts`}
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetDemo}
              className="h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
              title={isZh ? '重置示例行程' : isFr ? 'Réinitialiser le voyage exemple' : 'Reset sample trip'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isZh ? '重置' : isFr ? 'Réinitialiser' : 'Reset'}</span>
            </button>
          </div>
        </div>

        {/* Suggest-First Rebalance Strip */}
        {appliedHistory.length > 0 && primarySuggestion && (
          <div className="px-5 sm:px-7 py-2.5 border-b bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{appliedHistory[appliedHistory.length - 1]?.description}</span>
            </div>
            <button
              type="button"
              onClick={handleUndoLast}
              className="h-8 px-3 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-200 font-bold text-xs inline-flex items-center gap-1 hover:bg-emerald-100/50 transition-colors cursor-pointer shrink-0"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>{isZh ? '撤销' : isFr ? 'Annuler' : 'Undo'}</span>
            </button>
          </div>
        )}

        {(primarySuggestion || appliedHistory.length > 0) && (
          <div
            className={`px-5 sm:px-7 py-3.5 border-b text-xs flex flex-col md:flex-row md:items-center justify-between gap-3 ${
              primarySuggestion
                ? 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800/70'
                : 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70'
            }`}
          >
            {primarySuggestion ? (
              <>
                <div className="flex items-start gap-2.5 min-w-0">
                  <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="font-black text-slate-900 dark:text-white">
                      {isZh ? (
                        <>
                          智能分包建议：将{' '}
                          <span className="text-purple-700 dark:text-purple-300">{primarySuggestion.itemName}</span>（
                          {primarySuggestion.itemWeightDisplay.toFixed(1)} lb）从 {primarySuggestion.sourceBagLabel} 移至{' '}
                          {primarySuggestion.destBagLabel}
                        </>
                      ) : isFr ? (
                        <>
                          Proposition de rééquilibrage : déplacer{' '}
                          <span className="text-purple-700 dark:text-purple-300">{primarySuggestion.itemName}</span> (
                          {primarySuggestion.itemWeightDisplay.toFixed(1)} lb) de {primarySuggestion.sourceBagLabel} vers{' '}
                          {primarySuggestion.destBagLabel}
                        </>
                      ) : (
                        <>
                          Suggest-first Rebalance proposal: Move{' '}
                          <span className="text-purple-700 dark:text-purple-300">{primarySuggestion.itemName}</span> (
                          {primarySuggestion.itemWeightDisplay.toFixed(1)} lbs) from {primarySuggestion.sourceBagLabel} to{' '}
                          {primarySuggestion.destBagLabel}
                        </>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                      {isZh ? (
                        <>
                          托运行李重量由 {primarySuggestion.sourceBeforeDisplay.toFixed(1)} lb 降至{' '}
                          <strong>{primarySuggestion.sourceAfterDisplay.toFixed(1)} lb</strong>（低于 50.0 lb 上限）· 点击“应用”前不会自动移动任何物品。
                        </>
                      ) : isFr ? (
                        <>
                          Le bagage enregistré passe de {primarySuggestion.sourceBeforeDisplay.toFixed(1)} lb à{' '}
                          <strong>{primarySuggestion.sourceAfterDisplay.toFixed(1)} lb</strong> (sous le plafond de 50,0 lb) · Aucun article n’est déplacé avant de cliquer sur Appliquer.
                        </>
                      ) : (
                        <>
                          Checked drops from {primarySuggestion.sourceBeforeDisplay.toFixed(1)} lbs to{' '}
                          <strong>{primarySuggestion.sourceAfterDisplay.toFixed(1)} lbs</strong> (under 50.0 lb limit) · Items never move until you click Apply.
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleApplySuggestion(primarySuggestion)}
                    className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isZh ? '应用' : isFr ? 'Appliquer' : 'Apply'}</span>
                  </button>
                  {appliedHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={handleUndoLast}
                      className="h-9 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>{isZh ? '撤销' : isFr ? 'Annuler' : 'Undo'}</span>
                    </button>
                  )}
                </div>
              </>
            ) : rebalanceAnalysis.allBagsBalanced ? (
              <>
                <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isZh
                      ? '所有行李均符合 Air Canada 限重。'
                      : isFr
                        ? 'Tous les bagages respectent les limites Air Canada. '
                        : 'All bags within Air Canada weight limits. '}
                    {appliedHistory[appliedHistory.length - 1]?.description}
                  </span>
                </div>
                {appliedHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={handleUndoLast}
                    className="h-9 px-3.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-200 font-bold text-xs inline-flex items-center gap-1.5 hover:bg-emerald-100/50 transition-colors cursor-pointer shrink-0"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>{isZh ? '撤销移动' : isFr ? 'Annuler le déplacement' : 'Undo move'}</span>
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-rose-900 dark:text-rose-200 font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    {rebalanceAnalysis.noSafeMoveReason ||
                      (isZh
                        ? '未找到安全的转移方案 — 请移除一件物品或重置示例行程。'
                        : isFr
                          ? 'Aucun déplacement sécuritaire trouvé — retirez un article ou réinitialisez le voyage exemple.'
                          : 'No safe move found — remove an item or reset the sample trip.')}
                  </span>
                </div>
                {appliedHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={handleUndoLast}
                    className="h-9 px-3.5 rounded-xl border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-800 text-rose-800 dark:text-rose-200 font-bold text-xs inline-flex items-center gap-1.5 hover:bg-rose-100/50 transition-colors cursor-pointer shrink-0"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>{isZh ? '撤销移动' : isFr ? 'Annuler le déplacement' : 'Undo move'}</span>
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* Interactive Multi-Bag Split Workspace */}
        <div
          className={`p-5 sm:p-6 grid grid-cols-1 gap-4 ${
            bagStatuses.length >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          }`}
        >
          {bagStatuses.map(({ bag, status, volumeStatus }) => {
            const rawBag = trip.bags.find((b) => b.id === bag.id) || bag;
            const packedCount = rawBag.items.filter((i) => i.isPacked).length;
            const totalCount = rawBag.items.length;
            const progressWidth = status.hasNoWeightLimit
              ? Math.min(Math.round((status.displayedWeightLbs / 25) * 100), 100)
              : Math.min(status.pct, 100);
            const volWidth = Math.min(volumeStatus.pct, 100);

            return (
              <div
                key={bag.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${
                  status.isOverweight || volumeStatus.isOverCapacity
                    ? 'border-rose-300 dark:border-rose-800/80 bg-rose-50/30 dark:bg-rose-950/15'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30'
                }`}
              >
                {/* Bag Header + Real computeBagWeightStatus & computeBagVolumeStatus Meters */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/70 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0">
                        <Luggage className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">{bag.label}</h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {isZh
                            ? `${packedCount}/${totalCount} 已打包 · 空箱自重（皮重） ${status.displayTareNumber.toFixed(1)} lb`
                            : isFr
                              ? `${packedCount}/${totalCount} préparés · Tare ${status.displayTareNumber.toFixed(1)} lb`
                              : `${packedCount}/${totalCount} packed · Tare ${status.displayTareNumber.toFixed(1)} lbs`}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg shrink-0 ${
                        volumeStatus.isOverCapacity
                          ? 'bg-rose-600 text-white'
                          : status.hasNoWeightLimit
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                            : status.isOverweight
                              ? 'bg-rose-600 text-white'
                              : status.isNearLimit
                                ? 'bg-amber-500 text-white'
                                : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {volumeStatus.isOverCapacity
                        ? (isZh ? '超出容积' : isFr ? 'Volume dépassé' : 'Over volume')
                        : status.hasNoWeightLimit
                          ? (isZh ? '无固定限重' : isFr ? 'Sans limite de poids' : 'No weight limit')
                          : status.isOverweight
                            ? (isZh ? '超出 50 lb' : isFr ? 'Dépasse 50 lb' : 'Over 50 lb limit')
                            : status.isNearLimit
                              ? (isZh ? '接近上限' : isFr ? 'Près de la limite' : 'Near limit')
                              : (isZh ? '未超重' : isFr ? 'Sous la limite' : 'Within limit')}
                    </span>
                  </div>

                  {/* Weight + Volume Meter Box */}
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-black text-slate-900 dark:text-white text-sm tabular-nums">
                          {status.displayWeightNumber.toFixed(1)} {isZh ? 'lb 预估' : isFr ? 'lb est.' : 'lbs est.'}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                          {status.hasNoWeightLimit
                            ? (isZh
                                ? `${status.displayTareNumber.toFixed(1)} 空箱 + ${status.displayItemsNumber.toFixed(1)} 物品`
                                : isFr
                                  ? `${status.displayTareNumber.toFixed(1)} tare + ${status.displayItemsNumber.toFixed(1)} articles`
                                  : `${status.displayTareNumber.toFixed(1)} tare + ${status.displayItemsNumber.toFixed(1)} items`)
                            : `/ ${status.limitLbs?.toFixed(0)} ${isZh ? 'lb 上限' : isFr ? 'lb max' : 'lb max'} (${status.pct.toFixed(0)}%)`}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            status.isOverweight
                              ? 'bg-rose-500'
                              : status.isNearLimit
                                ? 'bg-amber-500'
                                : 'bg-purple-600'
                          }`}
                          style={{ width: `${progressWidth}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 space-y-1">
                      <div className="flex items-baseline justify-between gap-2 text-[11px] tabular-nums">
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                          {isZh ? '预估已装容积' : isFr ? 'Volume emballé est.' : 'Est. packed volume'}
                        </span>
                        <span
                          className={`font-black ${
                            volumeStatus.isOverCapacity
                              ? 'text-rose-600 dark:text-rose-400'
                              : volumeStatus.isNearCapacity
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          ~{volumeStatus.packedLiters.toFixed(1)} L / {volumeStatus.capacityLiters} L ({Math.round(volumeStatus.pct)}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            volumeStatus.isOverCapacity
                              ? 'bg-rose-500'
                              : volumeStatus.isNearCapacity
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                          }`}
                          style={{ width: `${volWidth}%` }}
                        />
                      </div>
                      {volumeStatus.isOverCapacity && (
                        <p className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                          {isZh ? '超出容积 — 可能无法合上拉链' : isFr ? 'Capacité dépassée — risque de ne pas fermer' : 'Over capacity — likely won’t close'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Interactive Item Rows */}
                  <div className="space-y-1.5">
                    {rawBag.items.map((item) => {
                      const qty = typeof item.quantity === 'number' ? item.quantity : 1;
                      const lineWt = getItemDisplayedWeight(item, 'LBS').toFixed(1);
                      const lineVol = getItemDisplayedVolumeLiters(item).toFixed(1);
                      const liquidScan = scanItemForLiquids(
                        item.name,
                        bag.type,
                        inferDepartureLiquidRegion(trip.originCity),
                        lang
                      );
                      const showTsaWarn = liquidScan.status === 'NON_COMPLIANT' && qty > 0;
                      const showTsaPass = liquidScan.status === 'COMPLIANT' && qty > 0;

                      return (
                        <div
                          key={item.id}
                          className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 transition-colors ${
                            qty === 0
                              ? 'bg-slate-100/70 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-700 opacity-65'
                              : showTsaWarn
                                ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/70'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => handleTogglePacked(bag.id, item.id)}
                              aria-label={
                                isZh
                                  ? `将 ${item.name} 标记为${item.isPacked ? '未打包' : '已打包'}`
                                  : isFr
                                    ? `Marquer ${item.name} comme ${item.isPacked ? 'non emballé' : 'emballé'}`
                                    : `Mark ${item.name} as ${item.isPacked ? 'unpacked' : 'packed'}`
                              }
                              className={`mt-0.5 w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                item.isPacked
                                  ? 'bg-purple-600 border-purple-600 text-white'
                                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-transparent'
                              }`}
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`font-semibold ${
                                    item.isPacked
                                      ? 'text-slate-900 dark:text-white'
                                      : 'text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {item.name}
                                </span>
                                {showTsaWarn && liquidScan.badgeLabel && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold">
                                    <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                                    <span>{liquidScan.badgeLabel}</span>
                                  </span>
                                )}
                                {showTsaPass && liquidScan.badgeLabel && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                                    <Droplets className="w-2.5 h-2.5 shrink-0" />
                                    <span>{liquidScan.badgeLabel}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Quantity stepper updating real weight + estimated volume */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 tabular-nums text-right leading-tight">
                              <span className="block">{lineWt} lb</span>
                              <span className="block text-slate-400 font-medium">~{lineVol} L</span>
                            </span>
                            <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                              <button
                                type="button"
                                onClick={() => handleAdjustQuantity(bag.id, item.id, -1)}
                                disabled={qty === 0}
                                aria-label={isZh ? `减少 ${item.name} 数量` : isFr ? `Diminuer la quantité de ${item.name}` : `Decrease ${item.name} quantity`}
                                className="w-6 h-6 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-purple-600 disabled:opacity-35 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-5 text-center text-[11px] font-bold tabular-nums text-slate-900 dark:text-white">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAdjustQuantity(bag.id, item.id, 1)}
                                aria-label={isZh ? `增加 ${item.name} 数量` : isFr ? `Augmenter la quantité de ${item.name}` : `Increase ${item.name} quantity`}
                                className="w-6 h-6 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-purple-600 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer CTA inside interactive demo */}
        <div className="px-5 sm:px-7 py-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {isZh
              ? `数据来源于 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份历史归档）公开费率表，结合空箱自重（皮重）扣除、TSA 3-1-1 / CATSA 液体安检规定与先确认后移动的分包平衡。`
              : isFr
                ? `Propulsé par les barèmes publiés de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé), la déduction du poids à vide (tare), les règles liquides TSA 3-1-1 / ACSTA et le rééquilibrage avec confirmation.`
                : `Powered by GateReady's published tables across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide), suitcase tare deduction, TSA 3-1-1 & CATSA liquid rules, and suggest-first bag balancing.`}
          </p>
          <button
            type="button"
            onClick={onCreateOwnTrip}
            className="w-full sm:w-auto h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer shrink-0"
          >
            <span>{isZh ? '免费创建我的行程' : isFr ? 'Créer votre voyage gratuitement' : 'Create Your Own Trip Free'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default HomepageInteractiveDemo;
