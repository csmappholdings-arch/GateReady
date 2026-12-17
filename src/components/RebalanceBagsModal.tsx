import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Trip, BagType } from '../types/travel';
import {
  computeRebalanceSuggestions,
  SuggestedMove,
  BagWeightSnapshot
} from '../utils/rebalanceAlgorithm';
import { usePacking } from '../context/PackingContext';
import { useLanguage } from '../i18n/LanguageContext';
import { markValueMomentReached } from '../utils/valueMoment';
import {
  Scale,
  X,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
  Check,
  Luggage,
  Briefcase
} from 'lucide-react';

interface RebalanceBagsModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: Trip;
}

interface AppliedMoveRecord {
  moveId: string;
  itemId: string;
  mergeBackIntoItemId?: string;
  quantityMoved: number;
  itemName: string;
  sourceBagId: string;
  destBagId: string;
}

export const RebalanceBagsModal: React.FC<RebalanceBagsModalProps> = ({
  isOpen,
  onClose,
  trip
}) => {
  const { weightUnit, moveItemBetweenBags } = usePacking();
  const { lang, isFr, isZh } = useLanguage();
  const [appliedMoves, setAppliedMoves] = useState<AppliedMoveRecord[]>([]);

  // Compute live rebalance analysis based on the current trip state & weight unit
  const analysis = useMemo(() => {
    return computeRebalanceSuggestions(trip, lang, weightUnit);
  }, [trip, lang, weightUnit]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const formatDisplayWeight = (val: number | null | undefined, isLimit = false): string => {
    if (val === null || val === undefined) return isFr ? 'Sans limite' : isZh ? '无限制' : 'No limit';
    const unitStr = weightUnit === 'KG' ? 'kg' : isFr || isZh ? 'lb' : 'lbs';
    const numStr = isLimit && Number.isInteger(val) ? val.toFixed(0) : val.toFixed(1);
    return `${numStr} ${unitStr}`;
  };

  const getBagIcon = (type: BagType) => {
    switch (type) {
      case 'PERSONAL':
        return <Briefcase className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      case 'CARRY_ON':
        return <Luggage className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
      case 'CHECKED':
        return <Luggage className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      default:
        return <Luggage className="w-4 h-4 text-purple-600" />;
    }
  };

  const executeSuggestedMove = (move: SuggestedMove, idxSuffix = 0): AppliedMoveRecord => {
    const sourceBag = trip.bags.find((b) => b.id === move.sourceBagId);
    const origItem = sourceBag?.items.find((i) => i.id === move.itemId);
    const origQty = origItem && typeof origItem.quantity === 'number' && origItem.quantity > 0 ? origItem.quantity : 1;
    const isPartialSplit = origQty > move.quantity;

    if (isPartialSplit) {
      const splitId = `split-${move.itemId}-${Date.now()}-${idxSuffix}-${Math.random().toString(36).slice(2, 6)}`;
      moveItemBetweenBags(trip.id, move.sourceBagId, move.destBagId, move.itemId, move.quantity, splitId);
      return {
        moveId: move.id,
        itemId: splitId,
        mergeBackIntoItemId: move.itemId,
        quantityMoved: move.quantity,
        itemName: move.itemName,
        sourceBagId: move.sourceBagId,
        destBagId: move.destBagId
      };
    }

    moveItemBetweenBags(trip.id, move.sourceBagId, move.destBagId, move.itemId);
    return {
      moveId: move.id,
      itemId: move.itemId,
      quantityMoved: move.quantity,
      itemName: move.itemName,
      sourceBagId: move.sourceBagId,
      destBagId: move.destBagId
    };
  };

  // Handle applying a single suggested move
  const handleApplyMove = (move: SuggestedMove) => {
    const rec = executeSuggestedMove(move);
    setAppliedMoves((prev) => [...prev, rec]);
    markValueMomentReached('REBALANCE_APPLIED');
  };

  // Handle undoing a specific applied move
  const handleUndoMove = (applied: AppliedMoveRecord) => {
    moveItemBetweenBags(
      trip.id,
      applied.destBagId,
      applied.sourceBagId,
      applied.itemId,
      applied.quantityMoved,
      undefined,
      applied.mergeBackIntoItemId
    );
    setAppliedMoves((prev) => prev.filter((m) => m.moveId !== applied.moveId));
  };

  // Handle applying all remaining suggestions
  const handleApplyAll = () => {
    const newRecords: AppliedMoveRecord[] = analysis.suggestedMoves.map((move, idx) =>
      executeSuggestedMove(move, idx)
    );
    setAppliedMoves((prev) => [...prev, ...newRecords]);
    if (newRecords.length > 0) {
      markValueMomentReached('REBALANCE_APPLIED');
    }
  };

  // Handle undoing all moves applied in this modal session
  const handleUndoAll = () => {
    [...appliedMoves].reverse().forEach((record) => {
      moveItemBetweenBags(
        trip.id,
        record.destBagId,
        record.sourceBagId,
        record.itemId,
        record.quantityMoved,
        undefined,
        record.mergeBackIntoItemId
      );
    });
    setAppliedMoves([]);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rebalance-bags-title"
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 shadow-2xl overflow-hidden text-left my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800/80 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
              <Scale className="w-5 h-5 text-purple-600 dark:text-purple-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
                  {isFr ? 'Optimiseur de bagages' : isZh ? '行李配重优化器' : 'Luggage Optimizer'}
                </span>
                <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  {isFr ? 'Fonction Silver+' : isZh ? 'Silver+ 功能' : 'Silver+ Feature'}
                </span>
              </div>
              <h2 id="rebalance-bags-title" className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Rééquilibrer les bagages' : isZh ? '智能重新分配行李' : 'Rebalance Bags'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label={isFr ? 'Fermer la fenêtre' : isZh ? '关闭弹窗' : 'Close dialog'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Introductory notice */}
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {isFr ? (
              <>
                Passez en revue les déplacements suggérés ci-dessous pour ramener les bagages lourds sous les limites.{' '}
                <strong>Vos articles ne sont jamais déplacés sans votre confirmation.</strong>
              </>
            ) : isZh ? (
              <>
                请查看以下建议的物品调整方案，以将超重行李降至限重以内。{' '}
                <strong>系统绝不会在未经您确认的情况下移动任何物品。</strong>
              </>
            ) : (
              <>
                Review proposed item shifts below to bring heavy bags under limits.{' '}
                <strong>Items are never moved without your confirmation.</strong>
              </>
            )}
          </p>

          {/* Combined Cabin Pool Card (ANA / JAL 22 lb / 10 kg rule) */}
          {analysis.combinedCabinStatus && (
            <div className={`p-3 rounded-2xl border text-xs flex items-center justify-between gap-2 ${
              analysis.combinedCabinStatus.isOverweight
                ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                : analysis.combinedCabinStatus.isNearLimit
                  ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200'
                  : 'bg-purple-50/80 dark:bg-purple-950/30 border-purple-200 dark:border-purple-900/60 text-purple-900 dark:text-purple-200'
            }`}>
              <div className="min-w-0">
                <p className="font-extrabold">
                  {isFr
                    ? `Pool cabine combiné (${analysis.combinedCabinStatus.policy.airlineLabel}) : ${analysis.combinedCabinStatus.displayTotalWeight} / ${analysis.combinedCabinStatus.displayLimit}`
                    : isZh
                      ? `客舱合并限重池 (${analysis.combinedCabinStatus.policy.airlineLabel})：${analysis.combinedCabinStatus.displayTotalWeight} / ${analysis.combinedCabinStatus.displayLimit}`
                      : `Combined Cabin Pool (${analysis.combinedCabinStatus.policy.airlineLabel}): ${analysis.combinedCabinStatus.displayTotalWeight} / ${analysis.combinedCabinStatus.displayLimit}`}
                </p>
                <p className="text-[10px] opacity-85">
                  {analysis.combinedCabinStatus.policy.note}
                </p>
              </div>
              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md shrink-0 ${
                analysis.combinedCabinStatus.isOverweight
                  ? 'bg-rose-600 text-white'
                  : analysis.combinedCabinStatus.isNearLimit
                    ? 'bg-amber-500 text-white'
                    : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
              }`}>
                {analysis.combinedCabinStatus.formattedPct}
              </span>
            </div>
          )}

          {/* Bag Weights & Estimated Volume Overview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isFr ? 'Poids et volume estimé actuels' : isZh ? '当前重量与估算体积' : 'Current Weights & Estimated Volumes'}
              </span>
              <span className="text-[10px] font-bold text-slate-400">
                {isFr
                  ? `Limites ${trip.companyName || (trip.travelType === 'PLANE' ? 'de la compagnie aérienne' : 'du transporteur')}`
                  : isZh
                    ? `${trip.companyName || (trip.travelType === 'PLANE' ? '航空公司' : '承运商')}${trip.travelType === 'PLANE' ? '限额' : '额度'}`
                    : `${trip.companyName || (trip.travelType === 'PLANE' ? 'Airline' : 'Carrier')} ${trip.travelType === 'PLANE' ? 'Limits' : 'Allowance'}`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {analysis.snapshots.map((snap: BagWeightSnapshot) => {
                const isOver = snap.isOverweight || snap.isOverVolume;
                const isNear = !isOver && (snap.isNearLimit || snap.isNearVolumeLimit);
                const statusBadgeLabel = isFr
                  ? (snap.isOverweight && snap.isOverVolume
                      ? 'Poids et volume dépassés'
                      : snap.isOverVolume
                        ? 'Capacité dépassée'
                        : snap.isOverweight
                          ? 'Au-dessus de la limite'
                          : snap.hasNoLimit && !isNear
                            ? 'Aucune limite de poids'
                            : isNear
                              ? '85 %+ de la limite'
                              : 'Dans la limite')
                  : isZh
                    ? (snap.isOverweight && snap.isOverVolume
                        ? '超重且超容'
                        : snap.isOverVolume
                          ? '超出容量'
                          : snap.isOverweight
                            ? '超出限重'
                            : snap.hasNoLimit && !isNear
                              ? '无限重'
                              : isNear
                                ? '已达 85%+'
                                : '在限额内')
                    : (snap.isOverweight && snap.isOverVolume
                        ? 'Over Weight & Volume'
                        : snap.isOverVolume
                          ? 'Over Volume'
                          : snap.isOverweight
                            ? 'Over Limit'
                            : snap.hasNoLimit && !isNear
                              ? 'No Weight Limit'
                              : isNear
                                ? '85%+ Limit'
                                : 'Within Limit');
                return (
                  <div
                    key={snap.bagId}
                    className={`p-3 rounded-2xl border text-xs flex flex-col justify-between transition-colors ${
                      isOver
                        ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60'
                        : isNear
                          ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60'
                          : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {getBagIcon(snap.type)}
                        <span className="font-extrabold text-slate-900 dark:text-white truncate">
                          {snap.label}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md shrink-0 ${
                          isOver
                            ? 'bg-rose-600 text-white'
                            : isNear
                              ? 'bg-amber-500 text-white'
                              : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {statusBadgeLabel}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between text-[11px]">
                      <span className="font-black text-slate-800 dark:text-slate-200">
                        {formatDisplayWeight(snap.displayTotal)}
                        {!snap.hasNoLimit && snap.displayLimit !== null && (
                          <span className="font-normal text-slate-500 dark:text-slate-400 ml-1">
                            / {formatDisplayWeight(snap.displayLimit, true)}{' '}
                            {snap.isCombinedCabinCap
                              ? (isFr ? 'pool cabine combiné' : isZh ? '客舱合并限重' : 'combined cabin pool')
                              : 'max'}
                          </span>
                        )}
                        {snap.hasNoLimit && (
                          <span className="font-normal text-emerald-600 dark:text-emerald-400 ml-1">
                            {isFr ? '(Aucune limite de poids)' : isZh ? '(航司无限重)' : '(No airline weight limit)'}
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {isFr ? 'Tare :' : isZh ? '自重：' : 'Tare:'} {formatDisplayWeight(snap.displayTare)}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>
                        {isFr ? 'Volume est. :' : isZh ? '估算体积：' : 'Est. volume:'}{' '}
                        <strong className={snap.isOverVolume ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'}>
                          {snap.volumeL.toFixed(1)} L
                        </strong>{' '}
                        / {snap.volumeCapL.toFixed(0)} L
                      </span>
                      <span className={snap.isOverVolume ? 'text-rose-600 dark:text-rose-400 font-bold' : ''}>
                        {snap.volumePct.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Unweighted Items Disclaimer */}
          {analysis.unweightedItemsCount > 0 && (
            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed text-[11px]">
                {isFr
                  ? `Les articles sans poids enregistré ne peuvent pas être suggérés (${analysis.unweightedItemsCount} ${analysis.unweightedItemsCount === 1 ? "article n'a" : "articles n'ont"} aucun poids). Ajoutez un poids dans la liste pour les inclure.`
                  : isZh
                    ? `未记录重量的物品无法参与重新分配建议（共有 ${analysis.unweightedItemsCount} 件物品未填重量）。请在打包清单中添加重量以纳入计算。`
                    : `Items without a weight can't be suggested (${analysis.unweightedItemsCount} ${analysis.unweightedItemsCount === 1 ? 'item has' : 'items have'} no recorded weight). Add weights to your items in the checklist to include them.`}
              </p>
            </div>
          )}

          {/* Suggestions List Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isFr ? 'Déplacements suggérés' : isZh ? '建议调整方案' : 'Suggested Moves'}
              </span>

              {analysis.suggestedMoves.length > 1 && (
                <button
                  type="button"
                  onClick={handleApplyAll}
                  className="text-xs font-black text-purple-700 dark:text-purple-300 hover:text-purple-800 underline decoration-purple-300 underline-offset-2 cursor-pointer"
                >
                  {isFr
                    ? `Tout appliquer (${analysis.suggestedMoves.length})`
                    : isZh
                      ? `全部应用 (${analysis.suggestedMoves.length})`
                      : `Apply All (${analysis.suggestedMoves.length})`}
                </button>
              )}
            </div>

            {/* Case A: Single bag only */}
            {analysis.singleBagOnly && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <p className="font-bold">
                  {isFr ? 'Ajoutez un deuxième bagage pour activer le rééquilibrage' : isZh ? '再添加一件行李即可启用重量平衡优化' : 'Add a second bag to enable rebalancing'}
                </p>
                <p className="text-[11px] text-amber-800/90 dark:text-amber-300/90">
                  {isFr
                    ? 'Rééquilibrer les bagages répartit le poids entre 2 bagages ou plus. Ajoutez un autre bagage de cabine, un article personnel ou une valise.'
                    : isZh
                      ? '“智能重新分配行李”会在 2 件或更多行李之间分配重量。请再添加一件登机箱、个人随身物品或托运行李箱以转移物品。'
                      : 'Rebalance Bags distributes weight between 2 or more bags. Add another carry-on, personal item, or suitcase to shift items.'}
                </p>
              </div>
            )}

            {/* Case B: All bags safely balanced within limits and no pending suggestions */}
            {!analysis.singleBagOnly &&
              analysis.suggestedMoves.length === 0 &&
              (analysis.allBagsBalanced ||
                (!analysis.snapshots.some((s) => s.isOverweight || s.isOverVolume) &&
                  !analysis.combinedCabinStatus?.isOverweight)) && (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-950 dark:text-emerald-200 space-y-0.5">
                  <p className="font-black">
                    {appliedMoves.length > 0
                      ? isFr
                        ? 'Tout est en ordre — chaque bagage respecte ses limites.'
                        : isZh
                          ? '全部调整就绪 — 每件行李均在限额以内。'
                          : 'All set — every bag is within its limit.'
                      : isFr
                        ? 'Tous vos bagages respectent les limites de poids !'
                        : isZh
                          ? '您的所有行李均安全合规，未超出限重！'
                          : 'All bags are safely balanced within limits!'}
                  </p>
                  <p className="text-[11px] text-emerald-800/90 dark:text-emerald-300/90">
                    {isFr
                      ? 'Aucun bagage ne dépasse les limites de poids du transporteur ni le volume estimé.'
                      : isZh
                        ? '没有任何行李超出承运商重量上限或估算容积限制。'
                        : 'No bag exceeds carrier weight caps or estimated volume limits.'}
                  </p>
                </div>
              </div>
            )}

            {/* Case C: No safe move could be found while at least one bag still exceeds its limit */}
            {!analysis.singleBagOnly &&
              !analysis.allBagsBalanced &&
              analysis.suggestedMoves.length === 0 &&
              (analysis.snapshots.some((s) => s.isOverweight || s.isOverVolume) ||
                Boolean(analysis.combinedCabinStatus?.isOverweight)) && (
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-950 dark:text-rose-200 space-y-1">
                  <p className="font-black">
                    {isFr
                      ? 'Aucun déplacement sécuritaire trouvé — retirez un article ou réorganisez manuellement.'
                      : isZh
                        ? '未找到安全的转移方案 — 请移除部分物品或手动重新整理。'
                        : 'No safe move found — remove an item or repack by hand.'}
                  </p>
                  <p className="text-[11px] text-rose-800/90 dark:text-rose-300/90 leading-relaxed">
                    {analysis.noSafeMoveReason || (isFr
                      ? 'Les articles dans le bagage en surpoids sont soit protégés (passeports, médicaments ou appareils électroniques interdits en soute), soit feraient dépasser la limite aux autres bagages.'
                      : isZh
                        ? '超重行李中的物品要么属于受保护的随身必需品（如护照、药品或严禁托运的电子设备），要么转移后会导致目标行李超限。'
                        : 'Items in the over-limit bag are either protected essentials (like passports, medications, or electronics that cannot be checked) or would push destination bags over their limits.')}
                  </p>
                </div>
              </div>
            )}

            {/* Case D: List of suggested moves */}
            {analysis.suggestedMoves.map((move: SuggestedMove) => (
              <div
                key={move.id}
                className="p-3.5 sm:p-4 rounded-2xl border border-purple-200 dark:border-purple-800/80 bg-white dark:bg-slate-800/70 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                      {move.itemName}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 tabular-nums">
                      {formatDisplayWeight(move.itemWeightDisplay)} · {move.itemVolumeL.toFixed(1)} L {isZh ? '估算' : 'est.'}
                      {move.quantity > 1 && (
                        <span className="ml-1 text-[10px] font-normal text-purple-600/80 dark:text-purple-300/80">
                          ({formatDisplayWeight(move.unitWeightDisplay)} / {move.unitVolumeL.toFixed(1)} L {isFr ? 'chacun' : isZh ? '每件' : 'each'})
                        </span>
                      )}
                    </span>
                    {move.isEssential && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> {isFr ? 'Protégé en cabine' : isZh ? '随身优先保护' : 'Carry-On Safe'}
                      </span>
                    )}
                  </div>

                  {/* Transition display (Weight & Volume) */}
                  <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 flex-wrap tabular-nums">
                    <span className="font-semibold text-rose-700 dark:text-rose-300">
                      {move.sourceBagLabel}: {formatDisplayWeight(move.sourceBeforeDisplay)} → {formatDisplayWeight(move.sourceAfterDisplay)} ({move.sourceBeforeVolumeL.toFixed(1)} L → {move.sourceAfterVolumeL.toFixed(1)} L)
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                      {move.destBagLabel}: {formatDisplayWeight(move.destBeforeDisplay)} → {formatDisplayWeight(move.destAfterDisplay)} ({move.destBeforeVolumeL.toFixed(1)} L → {move.destAfterVolumeL.toFixed(1)} L)
                    </span>
                  </div>
                </div>

                <div className="shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleApplyMove(move)}
                    className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>{isFr ? 'Appliquer' : isZh ? '确认移动' : 'Apply Move'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Applied Moves & Undo History Section */}
          {appliedMoves.length > 0 && (
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {isFr
                    ? `Appliqués dans cette séance (${appliedMoves.length})`
                    : isZh
                      ? `本次已应用 (${appliedMoves.length})`
                      : `Applied in This Session (${appliedMoves.length})`}
                </span>
                <button
                  type="button"
                  onClick={handleUndoAll}
                  className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isFr ? 'Annuler tout' : isZh ? '全部撤销' : 'Undo All'}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                {appliedMoves.map((rec) => (
                  <div
                    key={rec.moveId}
                    className="flex items-center justify-between text-xs py-1 px-2.5 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-purple-100 dark:border-purple-900/40"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {isFr ? `Déplacé : « ${rec.itemName} »` : isZh ? `已移动：“${rec.itemName}”` : `Moved “${rec.itemName}”`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUndoMove(rec)}
                      className="text-[11px] font-bold text-purple-700 dark:text-purple-300 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{isFr ? 'Annuler' : isZh ? '撤销' : 'Undo'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/60 flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {isFr
              ? 'Les articles et leur statut d’emballage sont entièrement conservés.'
              : isZh
                ? '清单物品及已打包状态均会完整保留。'
                : 'Checklist items and packed states are fully preserved.'}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs transition-colors cursor-pointer"
          >
            {isFr ? 'Terminé' : isZh ? '完成' : 'Done'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
