import React from 'react';
import { createPortal } from 'react-dom';
import { useSubscription } from '../context/SubscriptionContext';
import { hasReachedValueMoment } from '../utils/valueMoment';
import { useLanguage } from '../i18n/LanguageContext';
import { 
  Lock, 
  Crown, 
  Check, 
  X, 
  Sparkles, 
  ShieldCheck, 
  Users, 
  Luggage, 
  ArrowRight,
  Printer
} from 'lucide-react';

export const TrialExpiredModal: React.FC = () => {
  const { 
    isTrialExpired, 
    hasDismissedTrialExpiredNotice, 
    dismissTrialExpiredNotice, 
    openPaywall,
    tier 
  } = useSubscription();
  const { isFr, isZh } = useLanguage();
  const pick = <T,>(en: T, fr: T, zh: T): T => (isZh ? zh : isFr ? fr : en);

  if (!isTrialExpired || hasDismissedTrialExpiredNotice || tier !== 'FREE' || !hasReachedValueMoment()) {
    return null;
  }

  const handleSelectTier = (chosenTier: 'SILVER' | 'GOLD') => {
    dismissTrialExpiredNotice();
    openPaywall(
      chosenTier === 'SILVER'
        ? pick(
            'Unlock unlimited bags and printable packing manifests with Silver (CA$1.99/mo).',
            'Débloquez les bagages illimités et les manifestes d’emballage imprimables avec Silver (1,99 $ CA/mois).',
            '通过 Silver 方案解锁不限行李数量与可打印行李清单（CA$1.99/月）。'
          )
        : pick(
            'Unlock multi-traveler sync, unlimited trips, and cloud backup with Gold (CA$3.99/mo).',
            'Débloquez la synchronisation multi-voyageurs, les voyages illimités et la sauvegarde infonuagique avec Gold (3,99 $ CA/mois).',
            '通过 Gold 方案解锁双人同步、不限行程与云端备份（CA$3.99/月）。'
          )
    );
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200 min-h-screen cursor-pointer"
      onClick={dismissTrialExpiredNotice}
    >
      <div 
        className="w-full max-w-lg my-auto bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-purple-200 dark:border-purple-800 overflow-hidden flex flex-col relative z-[100000] cursor-default animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-6 text-center relative">
          <button
            type="button"
            onClick={dismissTrialExpiredNotice}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={pick('Close', 'Fermer', '关闭')}
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shadow-lg mb-2.5">
            <Crown className="w-6 h-6 fill-amber-300" />
          </div>

          <span className="text-[10px] font-black uppercase tracking-wider bg-purple-500/40 text-purple-200 px-3 py-0.5 rounded-full inline-block mb-1">
            {pick('7-Day Platinum Trial Concluded', 'Essai Platinum de 7 jours terminé', '7 天 Platinum 试用已结束')}
          </span>

          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {pick('Your Packed Items Are 100% Safe', 'Vos articles emballés sont 100 % en sécurité', '您的已打包物品 100% 安全保留')}
          </h3>
          <p className="text-xs text-purple-200/90 mt-1 max-w-sm mx-auto leading-relaxed">
            {isZh ? (
              <>
                您的 7 天 Platinum 试用已结束。系统已为您无缝切换至{' '}
                <strong>Free 免费基础版</strong>。
              </>
            ) : isFr ? (
              <>
                Votre essai Platinum de 7 jours est terminé. Vous êtes passé en toute transparence au{' '}
                <strong>forfait Free de départ</strong>.
              </>
            ) : (
              <>
                Your 7-day Platinum trial has ended. You have been seamlessly transitioned to the{' '}
                <strong>Free Starter Plan</strong>.
              </>
            )}
          </p>
        </div>

        {/* Feature Lock Summary */}
        <div className="p-6 space-y-4 text-xs">
          <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">
            {pick('What changed on the Free Plan:', 'Ce qui change avec le forfait Free :', '切换至 Free 免费版后的权益变化：')}
          </p>

          <div className="space-y-2.5">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {pick('Multi-Traveler Packing', 'Emballage multi-voyageurs', '多人同行打包')}
                  </span>
                  <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold">Gold / Platinum</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {pick(
                    'Free plan is set to 1 traveler. Family & group assignment unlocked on Gold.',
                    'Le forfait Free est configuré pour 1 voyageur. L’assignation familiale et de groupe est débloquée avec Gold.',
                    'Free 免费版仅支持 1 位旅客。双人同行及家庭成员行李分配需升级至 Gold 或以上方案。'
                  )}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {pick('Unlimited Luggage & Trips', 'Bagages et voyages illimités', '不限行李与行程数量')}
                  </span>
                  <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold">Silver / Gold</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {pick(
                    'Free plan includes up to 2 bags and 1 active trip. Unlimited bags unlocked on Silver.',
                    'Le forfait Free inclut jusqu’à 2 bagages et 1 voyage actif. Les bagages illimités sont débloqués avec Silver.',
                    'Free 免费版最多支持 2 件行李与 1 个进行中行程。升级至 Silver 即可解锁不限行李件数。'
                  )}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {pick('Unwatermarked PDF & QR Tags', 'PDF sans filigrane et étiquettes QR', '无水印 PDF 清单与防丢二维码标签')}
                  </span>
                  <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold">
                    {pick('Silver (CA$1.99/mo)', 'Silver (1,99 $ CA/mois)', 'Silver (CA$1.99/月)')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {pick(
                    'Printable manifests & luggage tags show a preview watermark on Free.',
                    'Les manifestes imprimables et étiquettes de bagages affichent un filigrane d’aperçu sur le forfait Free.',
                    'Free 免费版导出的可打印行李清单与行李标签将带有预览水印。'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* One-Tap Upgrade Actions */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={() => handleSelectTier('GOLD')}
              className="w-full h-11 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-400 hover:to-amber-500 active:scale-98 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition-all cursor-pointer border border-amber-300/40"
            >
              <Crown className="w-4 h-4 fill-white" />
              <span>
                {pick(
                  'Unlock Gold — CA$3.99/mo (Most Popular)',
                  'Débloquer Gold — 3,99 $ CA/mois (Le plus populaire)',
                  '解锁 Gold — CA$3.99/月（最受欢迎）'
                )}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleSelectTier('SILVER')}
              className="w-full h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <span>
                {pick(
                  'Unlock Silver — CA$1.99/mo (Solo Traveler)',
                  'Débloquer Silver — 1,99 $ CA/mois (Voyageur solo)',
                  '解锁 Silver — CA$1.99/月（单人出行）'
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={dismissTrialExpiredNotice}
              className="w-full h-9 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white font-semibold text-xs flex items-center justify-center transition-colors cursor-pointer"
            >
              {pick('Continue on Free Starter Plan', 'Continuer avec le forfait Free', '继续使用 Free 免费基础版')}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
