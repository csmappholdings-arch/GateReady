import React from 'react';
import { createPortal } from 'react-dom';
import { BagType, BagMaterial, getUserPresetWeightLbs } from '../types/travel';
import { TRIAL_CTA_LABEL, TRIAL_SECONDARY_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_SECONDARY_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { TRIAL_CTA_LABEL_ZH, TRIAL_SECONDARY_CTA_LABEL_ZH, TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';
import { useLanguage } from '../i18n/LanguageContext';
import { Zap, X, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';

interface FreeLimitCheckerModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: {
    carrier: string;
    seatClass: string;
    checkedCount: number;
    carryOnCount: number;
  } | null;
  onContinueFree: (
    allowedBags: Array<{
      type: BagType;
      label: string;
      assignedTo?: string;
      material?: BagMaterial;
      emptyBagWeightLbs?: number;
    }>,
    leftOutNote: string
  ) => void;
  onSeePlans: () => void;
}

export const FreeLimitCheckerModal: React.FC<FreeLimitCheckerModalProps> = ({
  isOpen,
  onClose,
  config,
  onContinueFree,
  onSeePlans
}) => {
  const { isFr, isZh } = useLanguage();
  if (!isOpen || !config) return null;
  if (typeof document === 'undefined') return null;

  const totalRequested = config.checkedCount + config.carryOnCount;

  // Compute what gets included and what gets left out
  const allowedBags: Array<{
    type: BagType;
    label: string;
    assignedTo?: string;
    material?: BagMaterial;
    emptyBagWeightLbs?: number;
  }> = [];

  const excludedBags: string[] = [];

  // When trimmed to the Free allowance with checked bags, Free allowance is exactly 1 checked + 1 carry-on (2 bags total)
  if (config.checkedCount >= 1) {
    allowedBags.push({
      type: 'CHECKED',
      label: isFr ? 'Bagage enregistré 1' : isZh ? '托运行李 1' : 'Checked Bag 1',
      material: 'HARD_SHELL',
      emptyBagWeightLbs: getUserPresetWeightLbs('CHECKED', 'HARD_SHELL')
    });
    allowedBags.push({
      type: 'CARRY_ON',
      label: isFr ? 'Valise cabine à roulettes' : isZh ? '登机箱' : 'Carry-On Roller',
      material: 'HARD_SHELL',
      emptyBagWeightLbs: getUserPresetWeightLbs('CARRY_ON', 'HARD_SHELL')
    });
  } else {
    // 0 checked bags: up to 2 carry-on / personal
    if (config.carryOnCount >= 1) {
      allowedBags.push({
        type: 'CARRY_ON',
        label: isFr ? 'Valise cabine à roulettes' : isZh ? '登机箱' : 'Carry-On Roller',
        material: 'HARD_SHELL',
        emptyBagWeightLbs: getUserPresetWeightLbs('CARRY_ON', 'HARD_SHELL')
      });
    }
    if (config.carryOnCount >= 2) {
      allowedBags.push({
        type: 'CARRY_ON',
        label: isFr ? 'Cabine #2' : isZh ? '登机箱 #2' : 'Carry-On #2',
        material: 'HARD_SHELL',
        emptyBagWeightLbs: getUserPresetWeightLbs('CARRY_ON', 'HARD_SHELL')
      });
    } else {
      allowedBags.push({
        type: 'PERSONAL',
        label: isFr ? 'Sac à dos personnel' : isZh ? '个人双肩包' : 'Personal Backpack',
        material: 'FABRIC',
        emptyBagWeightLbs: getUserPresetWeightLbs('PERSONAL', 'FABRIC')
      });
    }
  }

  // Any extra checked bags beyond 1 are excluded
  for (let i = 2; i <= config.checkedCount; i++) {
    excludedBags.push(isFr ? `Bagage enregistré ${i}` : isZh ? `托运行李 ${i}` : `Checked Bag ${i}`);
  }
  for (let i = 2; i <= config.carryOnCount; i++) {
    if (config.checkedCount >= 1 || i > 2) {
      excludedBags.push(isFr ? `Bagage de cabine ${i}` : isZh ? `登机箱 ${i}` : `Carry-On ${i}`);
    }
  }

  const excludedText = excludedBags.length > 0
    ? excludedBags.join(isFr ? ' et ' : isZh ? '和 ' : ' and ')
    : (isFr ? 'les bagages supplémentaires' : isZh ? '超出限额的行李' : 'extra bags');

  const leftOutNote = isFr
    ? `${excludedText} ${excludedBags.length > 1 ? 'ont été exclus' : 'a été exclu'} pour respecter les limites du forfait Free (1 bagage enregistré max, 2 bagages au total : 1 enregistré + 1 cabine).`
    : isZh
      ? `为符合 Free 免费版限额（最多 1 件托运行李，总计 2 件行李：1 件托运 + 1 件登机箱），已略过 ${excludedText}。`
      : `${excludedText} was left out to stay within Free plan limits (1 checked bag max, 2 bags total: 1 checked + 1 carry-on).`;

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-150 min-h-screen cursor-pointer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-lg my-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 shadow-2xl border border-purple-200 dark:border-purple-800/80 animate-in zoom-in-95 duration-150 relative z-[100000] cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Zap Badge & Close Button */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
              <Zap className="w-6 h-6 fill-purple-600 dark:fill-purple-300 text-purple-600 dark:text-purple-300" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
                {isFr ? 'Application des limites du forfait' : isZh ? '方案限额提示' : 'Plan Limit Enforcement'}
              </span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Mise à niveau requise' : isZh ? '需要升级方案' : 'Feature Upgrade Required'}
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

        {/* Stated Limit Copy & Exact Trial Promise */}
        <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 mb-4 space-y-1.5">
          <p className="text-xs sm:text-sm font-semibold text-purple-950 dark:text-purple-200 leading-relaxed">
            {isFr
              ? 'Le forfait Free permet 1 bagage enregistré par voyage (jusqu’à 2 bagages au total). Débloquez les bagages illimités grâce à votre essai gratuit de 7 jours ou à tout forfait payant.'
              : isZh
                ? 'Free 免费版每次行程可添加 1 件托运行李（总计最多 2 件行李）。开启 7 天免费试用或订阅任意付费方案即可解锁无限行李件数。'
                : 'Free plan allows 1 Checked Bag per trip (up to 2 bags total). Unlock unlimited bags with your free 7-day trial or any paid plan.'}
          </p>
          <p className="text-[11px] font-bold text-purple-800 dark:text-purple-300 leading-relaxed">
            {isFr ? TRIAL_TERMS_EXACT_FR : isZh ? TRIAL_TERMS_EXACT_ZH : TRIAL_TERMS_EXACT}
          </p>
        </div>

        {/* Clear Explanation of What Will and Won't Be Included */}
        <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2 mb-6 text-xs text-amber-950 dark:text-amber-200">
          <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300">
            <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
            <span>
              {isFr
                ? `Configuré : ${totalRequested} ${totalRequested === 1 ? 'bagage' : 'bagages'} (${config.checkedCount} enregistré(s), ${config.carryOnCount} cabine) avec ${config.carrier}`
                : isZh
                  ? `当前已配置：共 ${totalRequested} 件行李（${config.checkedCount} 件托运，${config.carryOnCount} 件登机箱）· ${config.carrier}`
                  : `Configured: ${totalRequested} ${totalRequested === 1 ? 'bag' : 'bags'} (${config.checkedCount} checked, ${config.carryOnCount} carry-on) on ${config.carrier}`}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-amber-900/90 dark:text-amber-300/90">
            {isFr ? (
              <>
                Si vous continuez avec le <strong>forfait Free</strong>,{' '}
                <strong className="text-rose-600 dark:text-rose-400">{excludedText}</strong>{' '}
                {excludedBags.length > 1 ? 'ne seront pas inclus.' : 'ne sera pas inclus.'}
              </>
            ) : isZh ? (
              <>
                如果您继续使用 <strong>Free 免费版</strong>，
                <strong className="text-rose-600 dark:text-rose-400">{excludedText}</strong> 将不会包含在本次行程中。
              </>
            ) : (
              <>
                If you continue with the <strong>Free Plan</strong>,{' '}
                <strong className="text-rose-600 dark:text-rose-400">{excludedText}</strong> will not be included.
              </>
            )}
          </p>
          <div className="pt-1.5 border-t border-amber-200/80 dark:border-amber-800/50 flex items-center justify-between text-[11px] font-bold">
            <span className="text-emerald-700 dark:text-emerald-300">
              {isFr
                ? `✓ Le voyage Free inclut : ${allowedBags.map((b) => b.label).join(' + ')} (2 bagages au total)`
                : isZh
                  ? `✓ Free 免费版行程包含：${allowedBags.map((b) => b.label).join(' + ')}（共 2 件行李）`
                  : `✓ Free Trip Includes: ${allowedBags.map((b) => b.label).join(' + ')} (2 bags total)`}
            </span>
          </div>
        </div>

        {/* Trial Primary CTA, See Plans Secondary, Continue Free Tertiary */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(
                    new CustomEvent('gateready:open-account-sync', {
                      detail: { mode: 'signup', origin: 'save_gate' }
                    })
                  );
                }
              }}
              className="flex-1 h-11 px-5 rounded-xl bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-98 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md shadow-purple-600/30 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{isFr ? TRIAL_CTA_LABEL_FR : isZh ? TRIAL_CTA_LABEL_ZH : TRIAL_CTA_LABEL}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onSeePlans}
              className="h-11 px-5 rounded-xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-slate-700 text-xs font-bold transition-all cursor-pointer shadow-xs shrink-0"
            >
              {isFr ? TRIAL_SECONDARY_CTA_LABEL_FR : isZh ? TRIAL_SECONDARY_CTA_LABEL_ZH : TRIAL_SECONDARY_CTA_LABEL}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onContinueFree(allowedBags, leftOutNote)}
            className="h-9 px-4 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-all cursor-pointer"
          >
            {isFr ? 'Continuer gratuitement avec 2 bagages' : isZh ? '继续免费使用（2 件行李）' : 'Continue with 2 bags free'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
