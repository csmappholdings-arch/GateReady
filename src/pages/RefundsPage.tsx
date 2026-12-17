import React from 'react';
import { PageLayout } from './PageLayout';
import { ShieldCheck, RefreshCw, Mail, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';
import { useLanguage } from '../i18n/LanguageContext';

export const RefundsPage: React.FC = () => {
  const { isFr, isZh, pick } = useLanguage();

  return (
    <PageLayout pathname="/refunds">
      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <Clock className="w-4 h-4 text-purple-600" />
        <span>
          {pick(
            'Last updated: December 7, 2026',
            'Dernière mise à jour : 7 décembre 2026',
            '最近更新：2026年12月7日'
          )}
        </span>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick('14-Day Money-Back Guarantee', 'Garantie de remboursement de 14 jours', '14 天退款保证')}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300">
          {isZh ? (
            <>
              我们希望您能够放心使用 GateReady 规划每一趟旅程。因此，所有付费订阅方案（Silver、Gold 与 Platinum）均享有<strong>全额 14 天退款保证</strong>。
            </>
          ) : isFr ? (
            <>
              Nous voulons que vous planifiiez vos voyages en toute confiance avec GateReady. C’est pourquoi chaque abonnement payant (Silver, Gold et Platinum) est couvert par notre <strong>garantie complète de remboursement de 14 jours</strong>.
            </>
          ) : (
            <>
              We want you to feel completely confident planning your trips with GateReady. That is why every paid subscription (Silver, Gold, and Platinum) is covered by our full <strong>14-day money-back guarantee</strong>.
            </>
          )}
        </p>
      </section>

      {/* How Guarantee Works */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          <span>
            {pick(
              'How Our Refund Policy Works',
              'Comment fonctionne notre politique de remboursement',
              '退款政策说明'
            )}
          </span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>{pick('14-Day Window', 'Délai de 14 jours', '14 天退款窗口')}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'If you purchase a monthly or annual plan and decide within 14 days that GateReady is not right for you, we will issue a 100% refund without hassle.',
                'Si vous achetez un forfait mensuel ou annuel et décidez dans les 14 jours que GateReady ne vous convient pas, nous vous remboursons à 100 % sans tracas.',
                '如果您购买了月度或年度方案，并在 14 天内觉得 GateReady 不符合需求，我们将无条件为您办理 100% 全额退款。'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>{pick('Processed by Stripe', 'Traité par Stripe', '通过 Stripe 原路退回')}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'Refunds are processed back to your original payment card via Stripe, typically arriving in 3 to 5 business days.',
                'Les remboursements sont remis sur votre carte d’origine via Stripe, habituellement en 3 à 5 jours ouvrables.',
                '退款将通过 Stripe 原路退回至您的支付银行卡，通常在 3 至 5 个工作日内到账。'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* How to Request */}
      <section className="p-6 rounded-3xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
        <h3 className="font-bold text-slate-900 dark:text-white text-base">
          {pick('How to Request a Refund', 'Comment demander un remboursement', '如何申请退款')}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {pick(
            'To request a refund under the 14-day guarantee, simply send an email to:',
            'Pour demander un remboursement sous la garantie de 14 jours, envoyez simplement un courriel à :',
            '如需根据 14 天保证申请退款，请发送邮件至：'
          )}
        </p>
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 flex items-center gap-2 font-bold text-purple-600 dark:text-purple-400 text-sm">
          <Mail className="w-4 h-4" />
          <a href="mailto:csmappholdings@gmail.com" className="hover:underline">csmappholdings@gmail.com</a>
        </div>
        <p className="text-xs text-slate-500">
          {isZh ? (
            <>
              请在邮件中附上您的<strong>账户邮箱地址</strong>或 Stripe 付款确认邮件中的<strong>收据编号</strong>。
            </>
          ) : isFr ? (
            <>
              Veuillez indiquer votre <strong>adresse courriel de compte</strong> ou le <strong>numéro de reçu</strong> figurant sur votre confirmation de paiement Stripe.
            </>
          ) : (
            <>
              Please include your <strong>account email address</strong> or the <strong>receipt number</strong> found in your Stripe payment confirmation.
            </>
          )}
        </p>
      </section>

      {/* Subscription Cancellation */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-purple-600" />
          <span>{pick('Subscription Cancellation', 'Annulation d’abonnement', '取消订阅')}</span>
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {pick(
            'You may cancel your recurring subscription at any time from your Account menu → Manage subscription (Stripe Billing Portal), via your Stripe email receipt, or by emailing csmappholdings@gmail.com. When you cancel, you will not be billed for subsequent billing cycles. Your paid tier features remain active through the final day of your already-paid billing period.',
            'Vous pouvez annuler votre renouvellement récurrent à tout moment depuis votre menu Compte → Gérer l’abonnement (portail de facturation Stripe), via votre reçu courriel Stripe ou en écrivant à csmappholdings@gmail.com. Une fois annulé, vous ne serez plus facturé pour les cycles suivants et vos avantages payants restent actifs jusqu’à la fin de la période déjà payée.',
            '您可以随时通过应用内“账户菜单 → 管理订阅（Stripe 账单门户）”、Stripe 收据邮件中的链接或致信 csmappholdings@gmail.com 取消自动续费。取消后，下一计费周期将不再扣款，您的付费方案权益将继续保留至当前已付款周期结束当天。'
          )}
        </p>
      </section>

      {/* 7-Day Trial Note */}
      <section className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 space-y-1">
        <div className="font-bold flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            {pick(
              '7-Day Free Platinum Trial Reminder',
              'Rappel sur l’essai gratuit Platinum de 7 jours',
              '7 天免费 Platinum 试用说明'
            )}
          </span>
        </div>
        <p>
          {isZh
            ? `${TRIAL_TERMS_EXACT_ZH} 试用绝不会在未经您同意的情况下自动扣费或转为付费订阅。`
            : isFr
              ? `${TRIAL_TERMS_EXACT_FR} Il ne vous facturera jamais automatiquement et ne se convertira jamais sans votre accord.`
              : `${TRIAL_TERMS_EXACT} It will never charge you or convert into a paid subscription automatically.`}
        </p>
      </section>
    </PageLayout>
  );
};
