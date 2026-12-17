import React from 'react';
import { createPortal } from 'react-dom';
import { Scale, X, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  TRIAL_CTA_LABEL,
  TRIAL_SECONDARY_CTA_LABEL,
  TRIAL_TERMS_EXACT,
  FEE_MATH_STATEMENT,
  FEE_MATH_YEARLY_FRAME
} from '../data/planEntitlements';
import {
  TRIAL_CTA_LABEL_FR,
  TRIAL_SECONDARY_CTA_LABEL_FR,
  TRIAL_TERMS_EXACT_FR,
  FEE_MATH_STATEMENT_FR,
  FEE_MATH_YEARLY_FRAME_FR
} from '../i18n/faqFr';
import {
  TRIAL_CTA_LABEL_ZH,
  TRIAL_SECONDARY_CTA_LABEL_ZH,
  TRIAL_TERMS_EXACT_ZH,
  FEE_MATH_STATEMENT_ZH,
  FEE_MATH_YEARLY_FRAME_ZH
} from '../i18n/faqZh';

interface RebalanceUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSeePlans: () => void;
}

export const RebalanceUpgradeModal: React.FC<RebalanceUpgradeModalProps> = ({
  isOpen,
  onClose,
  onSeePlans
}) => {
  const { isFr, isZh } = useLanguage();

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const trialCtaLabel = isFr ? TRIAL_CTA_LABEL_FR : isZh ? TRIAL_CTA_LABEL_ZH : TRIAL_CTA_LABEL;
  const trialSecondaryCtaLabel = isFr ? TRIAL_SECONDARY_CTA_LABEL_FR : isZh ? TRIAL_SECONDARY_CTA_LABEL_ZH : TRIAL_SECONDARY_CTA_LABEL;
  const trialTermsExact = isFr ? TRIAL_TERMS_EXACT_FR : isZh ? TRIAL_TERMS_EXACT_ZH : TRIAL_TERMS_EXACT;
  const feeMathStatement = isFr ? FEE_MATH_STATEMENT_FR : isZh ? FEE_MATH_STATEMENT_ZH : FEE_MATH_STATEMENT;
  const feeMathYearlyFrame = isFr ? FEE_MATH_YEARLY_FRAME_FR : isZh ? FEE_MATH_YEARLY_FRAME_ZH : FEE_MATH_YEARLY_FRAME;

  const handleStartTrial = () => {
    onClose();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('gateready:open-account-sync', {
          detail: { mode: 'signup', origin: 'save_gate' }
        })
      );
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rebalance-upgrade-title"
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 shadow-2xl p-6 sm:p-7 overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
              <Scale className="w-6 h-6 text-purple-600 dark:text-purple-300" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
                {isFr ? 'Fonctionnalité payante · Rééquilibrer les bagages' : isZh ? '付费功能 · 智能重新分配行李' : 'Plan Feature · Rebalance Bags'}
              </span>
              <h3 id="rebalance-upgrade-title" className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Débloquez le rééquilibrage pendant 7 jours' : isZh ? '免费试用 7 天“智能重新分配行李”' : 'Unlock Rebalance Bags Free for 7 Days'}
              </h3>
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

        {/* Feature Overview */}
        <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 mb-3.5">
          <p className="text-xs sm:text-sm font-semibold text-purple-950 dark:text-purple-200 leading-relaxed">
            {isFr
              ? 'Rééquilibrer les bagages calcule les meilleurs transferts d’articles entre vos bagages pour ramener ceux qui sont trop lourds sous les limites et éviter les frais de surpoids.'
              : isZh
                ? '“智能重新分配行李”会为您计算跨行李箱的最优物品调整建议，将超重箱包降至航司限重以内，帮您避开高额超重行李费。'
                : 'Rebalance Bags calculates optimal item shifts across your luggage to bring heavy bags under airline limits and avoid overweight baggage fees.'}
          </p>
        </div>

        {/* Fee Math Box */}
        <div className="p-4 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 mb-3.5 space-y-1">
          <p className="text-xs font-black text-emerald-950 dark:text-emerald-200 leading-snug">
            {feeMathStatement}
          </p>
          <p className="text-[11px] text-emerald-900/90 dark:text-emerald-300/90 leading-relaxed">
            {feeMathYearlyFrame}
          </p>
        </div>

        {/* Trial Promise + Rules */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2.5 mb-5 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex items-start gap-2 text-purple-900 dark:text-purple-200 font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{trialTermsExact}</span>
          </div>
          <ul className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 space-y-1.5 list-disc pl-5">
            {isFr ? (
              <>
                <li>Ne déplace jamais vos articles sans votre accord : vous examinez chaque déplacement avec les poids avant et après.</li>
                <li>Protège vos essentiels : les documents, médicaments, objets de valeur et appareils électroniques ne sont jamais suggérés en soute.</li>
                <li>Annulation instantanée pour un seul déplacement ou tout un lot.</li>
              </>
            ) : isZh ? (
              <>
                <li>绝不私自移动物品：您可先查看每项建议调整前后的重量变化，再决定是否确认。</li>
                <li>保护重要随身物品：证件、药品、贵重物品和电子设备绝不会被建议放入托运行李。</li>
                <li>支持单次或批量调整即时撤销。</li>
              </>
            ) : (
              <>
                <li>Never moves items silently: you review every proposed move with before &amp; after weights.</li>
                <li>Protects essential items: documents, medication, valuables, and electronics are never suggested into checked bags.</li>
                <li>Instant undo for any move or batch of moves.</li>
              </>
            )}
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={handleStartTrial}
              className="flex-1 h-11 px-5 rounded-xl bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-98 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md shadow-purple-600/30 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{trialCtaLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onSeePlans();
              }}
              className="h-11 px-5 rounded-xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-slate-700 text-xs font-bold transition-all cursor-pointer shadow-xs shrink-0"
            >
              {trialSecondaryCtaLabel}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            {isFr ? 'Continuer manuellement' : isZh ? '继续手动调整' : 'Continue manually'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
