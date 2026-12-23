import React, { useState, useEffect } from 'react';
import { PageLayout } from './PageLayout';
import { Check, Sparkles, Shield, Mail, Zap, Crown, ArrowRight } from 'lucide-react';
import { trackEvent, trackEventOnce } from '../utils/analytics';
import { useAuthOptional } from '../context/AuthContext';
import { PaidTier, BillingCycle } from '../context/SubscriptionContext';
import { StripeCheckoutModal } from '../components/StripeCheckoutModal';
import {
  TRIAL_CTA_LABEL,
  TRIAL_DROP_NOTE,
  TRIAL_TERMS_EXACT,
  FEE_MATH_STATEMENT,
  FEE_MATH_YEARLY_FRAME
} from '../data/planEntitlements';
import {
  TRIAL_CTA_LABEL_FR,
  TRIAL_DROP_NOTE_FR,
  TRIAL_TERMS_EXACT_FR,
  FEE_MATH_STATEMENT_FR,
  FEE_MATH_YEARLY_FRAME_FR
} from '../i18n/faqFr';
import {
  TRIAL_CTA_LABEL_ZH,
  TRIAL_DROP_NOTE_ZH,
  TRIAL_TERMS_EXACT_ZH,
  FEE_MATH_STATEMENT_ZH,
  FEE_MATH_YEARLY_FRAME_ZH
} from '../i18n/faqZh';
import { getPlanDefinitionsForLang } from '../i18n/appFr';
import { useLanguage } from '../i18n/LanguageContext';
import {
  SmartLuggageScalesPanel,
  DepartureReadinessShowcasePanel
} from '../components/RealUiShowcases';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';

export const PricingPage: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [checkoutTarget, setCheckoutTarget] = useState<{ tier: PaidTier; cycle: BillingCycle } | null>(null);
  const { lang, isFr, isZh, lPath } = useLanguage();

  useEffect(() => {
    trackEventOnce('pricing_page_viewed', { lang }, 'pricing_page_viewed');
    trackEventOnce('upgrade_page_viewed', { source: 'pricing_page' }, 'upgrade_page_viewed:pricing_page');

    if (typeof window === 'undefined') return;
    try {
      const currentUrl = new URL(window.location.href);
      let cleaned = false;
      for (const param of ['checkout', 'canceled', 'session_id', 'plan', 'tier']) {
        if (currentUrl.searchParams.has(param)) {
          currentUrl.searchParams.delete(param);
          cleaned = true;
        }
      }
      if (cleaned) {
        const cleanTarget = `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`;
        window.history.replaceState(null, '', cleanTarget);
      }
    } catch {}

    const handleReturnFromCheckout = (event?: PageTransitionEvent) => {
      if (!event || event.persisted) {
        setCheckoutTarget(null);
      }
    };
    const handlePopState = () => {
      setCheckoutTarget(null);
    };

    window.addEventListener('pageshow', handleReturnFromCheckout);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('pageshow', handleReturnFromCheckout);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useAuthOptional();
  const plans = getPlanDefinitionsForLang(lang);

  const trialCta = isZh ? TRIAL_CTA_LABEL_ZH : isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const trialDropNote = isZh ? TRIAL_DROP_NOTE_ZH : isFr ? TRIAL_DROP_NOTE_FR : TRIAL_DROP_NOTE;
  const trialTermsExact = isZh ? TRIAL_TERMS_EXACT_ZH : isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;
  const feeMathStmt = isZh ? FEE_MATH_STATEMENT_ZH : isFr ? FEE_MATH_STATEMENT_FR : FEE_MATH_STATEMENT;
  const feeMathFrame = isZh ? FEE_MATH_YEARLY_FRAME_ZH : isFr ? FEE_MATH_YEARLY_FRAME_FR : FEE_MATH_YEARLY_FRAME;

  const handleSelectPlan = (plan: string) => {
    trackEvent('subscription_plan_selected', { plan, billing_cycle: billingCycle });
    trackEvent('upgrade_button_clicked', { tier: plan, billing_cycle: billingCycle, source: 'pricing_page' });
  };

  const handlePaidCheckout = (
    tier: 'SILVER' | 'GOLD' | 'PLATINUM',
    cycleOverride?: 'monthly' | 'yearly'
  ) => {
    const effectiveCycle = cycleOverride ?? billingCycle;
    trackEvent('subscription_plan_selected', { plan: tier, billing_cycle: effectiveCycle });
    trackEvent('upgrade_button_clicked', { tier, billing_cycle: effectiveCycle, source: 'pricing_page' });
    trackEvent('subscription_started', { tier, billing_cycle: effectiveCycle, gateway: 'stripe' });
    setCheckoutTarget({ tier, cycle: effectiveCycle });
  };

  const alternateCycle = billingCycle === 'monthly' ? 'yearly' : 'monthly';
  const guaranteeNote = isZh
    ? '通过 Stripe 提供 14 天无理由退款保证。'
    : isFr
      ? 'Garantie de remboursement de 14 jours via Stripe.'
      : '14-day money-back guarantee via Stripe.';

  return (
    <PageLayout pathname="/pricing">
      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 text-xs font-black uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
          <span>
            {isZh
              ? '方案清晰透明 · 绝无隐藏费用'
              : isFr
                ? 'Tarifs simples et transparents · Aucuns frais cachés'
                : 'Simple, Honest Pricing · No Hidden Fees'}
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? '为每位旅行者量身定制的透明方案'
            : isFr
              ? 'Des forfaits clairs pour chaque voyageur'
              : 'Transparent Plans for Every Type of Traveler'}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
          {trialTermsExact}
        </p>

        <div className="flex flex-col items-center gap-2 pt-1">
          <a
            href={lPath('/?action=new_trip')}
            onClick={() => handleSelectPlan('TRIAL_SIGNUP')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-700 hover:from-purple-500 hover:to-indigo-600 text-white font-black text-xs sm:text-sm shadow-md transition-all"
          >
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{trialCta}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </a>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {trialDropNote}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            {isZh ? '按月计费' : isFr ? 'Facturation mensuelle' : 'Monthly Billing'}
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('yearly')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              billingCycle === 'yearly'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <span>{isZh ? '按年计费' : isFr ? 'Facturation annuelle' : 'Annual Billing'}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-black">
              {isZh ? '省最高 37%' : isFr ? 'Économisez jusqu’à 37 %' : 'Save up to 37%'}
            </span>
          </button>
        </div>
        <p className="text-xs font-bold text-purple-800 dark:text-purple-300">
          {isZh
            ? '所有付费方案均通过 Stripe 以加元 (CA$ / CAD) 结算 — 起步仅 CA$1.99/月或 CA$19.99/年。'
            : isFr
              ? 'Tous les forfaits payants sont facturés en dollars canadiens ($ CA / CAD) via Stripe — dès 1,99 $ CA/mois ou 19,99 $ CA/an.'
              : 'All paid plans are billed in Canadian dollars (CA$ / CAD) via Stripe — starting at CA$1.99/mo or CA$19.99/yr.'}
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 items-stretch">
        {/* FREE */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider">
                Free
              </span>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                {isZh ? '入门' : isFr ? 'Départ' : 'Starter'}
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tabular-nums">
                {plans.FREE.formattedMonthly}
              </span>
              <span className="text-xs text-slate-500">{isZh ? '/ 永久免费' : isFr ? '/ pour toujours' : '/ forever'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              {isZh
                ? `适合偶尔出行、整理基础行李的旅客。${trialDropNote}`
                : isFr
                  ? `Idéal pour les voyageurs occasionnels qui préparent leurs bagages de base. ${trialDropNote}`
                  : `Ideal for occasional travelers organizing basic trip preparation. ${trialDropNote}`}
            </p>
            <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 rounded-lg px-2.5 py-1.5">
              {isZh
                ? '1 位旅客 · 1 个进行中行程 · 2 件行李 · 免费云同步'
                : isFr
                  ? '1 voyageur · 1 voyage actif · 2 bagages · Synchro gratuite'
                  : '1 traveler · 1 active trip · 2 bags · Free cloud sync'}
            </p>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              {plans.FREE.features.map((feat) => (
                <div key={feat} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <a
              href={lPath('/')}
              onClick={() => handleSelectPlan('FREE')}
              className="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs text-center block transition-colors cursor-pointer"
            >
              {trialCta}
            </a>
            <p className="text-[10px] text-center text-slate-500 dark:text-slate-400">
              {trialDropNote}
            </p>
          </div>
        </div>

        {/* SILVER */}
        <div className="rounded-3xl border border-purple-200 dark:border-purple-900/60 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-4 shadow-md hover:shadow-lg transition-shadow">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                Silver
              </span>
              <span className="text-[10px] font-bold text-purple-600 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full">
                {plans.SILVER.badge}
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tabular-nums">
                {billingCycle === 'monthly' ? plans.SILVER.formattedMonthly : plans.SILVER.formattedYearly}
              </span>
              <span className="text-xs text-slate-500">
                {billingCycle === 'monthly'
                  ? (isZh ? '/ 月' : isFr ? '/ mois' : '/ month')
                  : (isZh ? '/ 年' : isFr ? '/ an' : '/ year')}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              {plans.SILVER.tagline}
            </p>
            <p className="text-[11px] font-bold text-purple-900 dark:text-purple-200 bg-purple-50 dark:bg-purple-950/60 rounded-lg px-2.5 py-1.5">
              {isZh
                ? '1 位旅客 · 2 个进行中行程 · 不限行李 · 免费云同步'
                : isFr
                  ? '1 voyageur · 2 voyages actifs · Bagages illimités · Synchro gratuite'
                  : '1 traveler · 2 active trips · Unlimited bags · Free cloud sync'}
            </p>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              {plans.SILVER.features.map((feat, idx) => (
                <div
                  key={feat}
                  className={`flex items-center gap-2 ${idx === 2 ? 'font-bold text-purple-950 dark:text-purple-200' : ''}`}
                >
                  <Check className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handlePaidCheckout('SILVER', billingCycle)}
              className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs text-center block transition-colors cursor-pointer"
            >
              {isZh
                ? billingCycle === 'monthly'
                  ? `选择 Silver 按月方案 (${plans.SILVER.formattedMonthly}/月)`
                  : `选择 Silver 按年方案 (${plans.SILVER.formattedYearly}/年)`
                : isFr
                  ? billingCycle === 'monthly'
                    ? `Choisir Silver mensuel (${plans.SILVER.formattedMonthly}/mois)`
                    : `Choisir Silver annuel (${plans.SILVER.formattedYearly}/an)`
                  : billingCycle === 'monthly'
                    ? `Choose Silver Monthly (${plans.SILVER.formattedMonthly}/mo)`
                    : `Choose Silver Annual (${plans.SILVER.formattedYearly}/yr)`}
            </button>
            <button
              type="button"
              onClick={() => handlePaidCheckout('SILVER', alternateCycle)}
              className="w-full py-2 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/30 hover:bg-purple-100 dark:hover:bg-purple-950/60 text-purple-800 dark:text-purple-200 font-semibold text-[11px] text-center block transition-colors cursor-pointer"
            >
              {isZh
                ? alternateCycle === 'yearly'
                  ? `或选按年订阅 (${plans.SILVER.formattedYearly}/年)`
                  : `或选按月订阅 (${plans.SILVER.formattedMonthly}/月)`
                : isFr
                  ? alternateCycle === 'yearly'
                    ? `Ou opter pour l’annuel (${plans.SILVER.formattedYearly}/an)`
                    : `Ou opter pour le mensuel (${plans.SILVER.formattedMonthly}/mois)`
                  : alternateCycle === 'yearly'
                    ? `Or buy Annual (${plans.SILVER.formattedYearly}/yr)`
                    : `Or buy Monthly (${plans.SILVER.formattedMonthly}/mo)`}
            </button>
            <p className="text-[10px] text-center text-slate-500 dark:text-slate-400">
              {guaranteeNote}
            </p>
          </div>
        </div>

        {/* GOLD (MOST POPULAR) */}
        <div className="rounded-3xl border-2 border-amber-500 dark:border-amber-500 bg-gradient-to-b from-amber-500/10 via-white to-amber-500/10 dark:from-amber-950/40 dark:via-slate-900 dark:to-amber-950/20 p-6 flex flex-col justify-between space-y-4 relative shadow-xl ring-4 ring-amber-400/30 scale-[1.02] z-10">
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white text-[10px] font-black uppercase tracking-wider shadow-md flex items-center gap-1 whitespace-nowrap">
            <Crown className="w-3 h-3 fill-white" />
            <span>{isZh ? '最受欢迎' : isFr ? 'LE PLUS POPULAIRE' : 'MOST POPULAR'}</span>
          </div>
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                Gold
              </span>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-100 dark:bg-amber-950 px-2 py-0.5 rounded-full">
                {plans.GOLD.badge}
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tabular-nums">
                {billingCycle === 'monthly' ? plans.GOLD.formattedMonthly : plans.GOLD.formattedYearly}
              </span>
              <span className="text-xs text-slate-500">
                {billingCycle === 'monthly'
                  ? (isZh ? '/ 月' : isFr ? '/ mois' : '/ month')
                  : (isZh ? '/ 年' : isFr ? '/ an' : '/ year')}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 font-semibold leading-snug">
              {isZh
                ? '同游两人合装打包，告别重复携带 — 2 位同行人实时协作与无限进行中行程。'
                : isFr
                  ? 'Préparez vos valises à deux sans doublons — 2 voyageurs synchronisés en direct et voyages illimités.'
                  : 'Pack the same trip together — 2 travelers with live companion sync and unlimited active trips.'}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {plans.GOLD.tagline}
            </p>
            <p className="text-[11px] font-bold text-amber-900 dark:text-amber-200 bg-amber-100/70 dark:bg-amber-950/60 rounded-lg px-2.5 py-1.5">
              {isZh
                ? '2 位旅客 · 不限行程与行李 · 免费云同步'
                : isFr
                  ? '2 voyageurs · Voyages et bagages illimités · Synchro gratuite'
                  : '2 travelers · Unlimited trips & bags · Free cloud sync'}
            </p>
            <div className="pt-3 border-t border-amber-200 dark:border-amber-900/60 space-y-2 text-xs">
              {plans.GOLD.features.map((feat, idx) => (
                <div
                  key={feat}
                  className={`flex items-center gap-2 ${idx < 3 ? 'font-bold text-slate-900 dark:text-white' : ''}`}
                >
                  <Check className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handlePaidCheckout('GOLD', billingCycle)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-xs text-center block shadow-md shadow-amber-500/25 transition-all cursor-pointer"
            >
              {isZh
                ? billingCycle === 'monthly'
                  ? `选择 Gold 按月方案 (${plans.GOLD.formattedMonthly}/月)`
                  : `选择 Gold 按年方案 (${plans.GOLD.formattedYearly}/年)`
                : isFr
                  ? billingCycle === 'monthly'
                    ? `Choisir Gold mensuel (${plans.GOLD.formattedMonthly}/mois)`
                    : `Choisir Gold annuel (${plans.GOLD.formattedYearly}/an)`
                  : billingCycle === 'monthly'
                    ? `Choose Gold Monthly (${plans.GOLD.formattedMonthly}/mo)`
                    : `Choose Gold Annual (${plans.GOLD.formattedYearly}/yr)`}
            </button>
            <button
              type="button"
              onClick={() => handlePaidCheckout('GOLD', alternateCycle)}
              className="w-full py-2 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/60 text-amber-800 dark:text-amber-200 font-semibold text-[11px] text-center block transition-colors cursor-pointer"
            >
              {isZh
                ? alternateCycle === 'yearly'
                  ? `或选按年订阅 (${plans.GOLD.formattedYearly}/年)`
                  : `或选按月订阅 (${plans.GOLD.formattedMonthly}/月)`
                : isFr
                  ? alternateCycle === 'yearly'
                    ? `Ou opter pour l’annuel (${plans.GOLD.formattedYearly}/an)`
                    : `Ou opter pour le mensuel (${plans.GOLD.formattedMonthly}/mois)`
                  : alternateCycle === 'yearly'
                    ? `Or buy Annual (${plans.GOLD.formattedYearly}/yr)`
                    : `Or buy Monthly (${plans.GOLD.formattedMonthly}/mo)`}
            </button>
            <p className="text-[10px] text-center text-slate-500 dark:text-slate-400">
              {guaranteeNote}
            </p>
          </div>
        </div>

        {/* PLATINUM */}
        <div className="rounded-3xl border border-indigo-200 dark:border-indigo-900/60 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-4 shadow-md hover:shadow-lg transition-shadow">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">Platinum</span>
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-full">
                {plans.PLATINUM.badge}
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tabular-nums">
                {billingCycle === 'monthly' ? plans.PLATINUM.formattedMonthly : plans.PLATINUM.formattedYearly}
              </span>
              <span className="text-xs text-slate-500">
                {billingCycle === 'monthly'
                  ? (isZh ? '/ 月' : isFr ? '/ mois' : '/ month')
                  : (isZh ? '/ 年' : isFr ? '/ an' : '/ year')}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 font-semibold leading-snug">
              {isZh
                ? '全家及多人团队跨设备协同打包 — 不限同行人数，统一优化全员行李分配。'
                : isFr
                  ? 'Partage familial complet — voyageurs illimités et tous les membres de la famille sur chaque appareil.'
                  : 'Unlimited travelers & family sharing across devices — pack and rebalance everyone’s bags together.'}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {plans.PLATINUM.tagline}
            </p>
            <p className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/60 rounded-lg px-2.5 py-1.5">
              {isZh
                ? '不限旅客、行程与行李 · 免费云同步'
                : isFr
                  ? 'Voyageurs, voyages et bagages illimités · Synchro gratuite'
                  : 'Unlimited travelers, trips & bags · Free cloud sync'}
            </p>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              {plans.PLATINUM.features.map((feat, idx) => (
                <div
                  key={feat}
                  className={`flex items-center gap-2 ${idx < 3 ? 'font-bold text-slate-900 dark:text-white' : ''}`}
                >
                  {idx < 3 ? (
                    <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                  ) : (
                    <Check className="w-4 h-4 text-indigo-600 shrink-0" />
                  )}
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handlePaidCheckout('PLATINUM', billingCycle)}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs text-center block shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
            >
              {isZh
                ? billingCycle === 'monthly'
                  ? `选择 Platinum 按月方案 (${plans.PLATINUM.formattedMonthly}/月)`
                  : `选择 Platinum 按年方案 (${plans.PLATINUM.formattedYearly}/年)`
                : isFr
                  ? billingCycle === 'monthly'
                    ? `Choisir Platinum mensuel (${plans.PLATINUM.formattedMonthly}/mois)`
                    : `Choisir Platinum annuel (${plans.PLATINUM.formattedYearly}/an)`
                  : billingCycle === 'monthly'
                    ? `Choose Platinum Monthly (${plans.PLATINUM.formattedMonthly}/mo)`
                    : `Choose Platinum Annual (${plans.PLATINUM.formattedYearly}/yr)`}
            </button>
            <button
              type="button"
              onClick={() => handlePaidCheckout('PLATINUM', alternateCycle)}
              className="w-full py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 font-semibold text-[11px] text-center block transition-colors cursor-pointer"
            >
              {isZh
                ? alternateCycle === 'yearly'
                  ? `或选按年订阅 (${plans.PLATINUM.formattedYearly}/年)`
                  : `或选按月订阅 (${plans.PLATINUM.formattedMonthly}/月)`
                : isFr
                  ? alternateCycle === 'yearly'
                    ? `Ou opter pour l’annuel (${plans.PLATINUM.formattedYearly}/an)`
                    : `Ou opter pour le mensuel (${plans.PLATINUM.formattedMonthly}/mois)`
                  : alternateCycle === 'yearly'
                    ? `Or buy Annual (${plans.PLATINUM.formattedYearly}/yr)`
                    : `Or buy Monthly (${plans.PLATINUM.formattedMonthly}/mo)`}
            </button>
            <p className="text-[10px] text-center text-slate-500 dark:text-slate-400">
              {guaranteeNote}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/30 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            {isZh
              ? '一年只坐一两次飞机？把 Silver 当作全年行李防超重保障'
              : isFr
                ? 'Vous ne voyagez qu’une fois par an ? Voyez Silver comme une assurance bagages annuelle'
                : 'Only travel once a year? Think of Silver as annual baggage insurance'}
          </div>
          <p className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
            {feeMathStmt}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {feeMathFrame}
          </p>
        </div>
        <div className="flex flex-col items-stretch sm:items-end gap-1 shrink-0">
          <button
            type="button"
            onClick={() => handlePaidCheckout('SILVER', 'yearly')}
            className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:whitespace-nowrap text-center shadow-sm transition-colors cursor-pointer"
          >
            {isZh
              ? `订阅 Silver 年付方案 (${plans.SILVER.formattedYearly}/年)`
              : isFr
                ? `Obtenir Silver (${plans.SILVER.formattedYearly}/an)`
                : `Get Silver (${plans.SILVER.formattedYearly}/yr)`}
          </button>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 text-center sm:text-right">
            {guaranteeNote}
          </span>
        </div>
      </section>

      <section className="pt-8 space-y-4">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <span className="text-[11px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
            {isZh ? 'GateReady 工作区核心功能' : isFr ? 'Dans l’espace de travail GateReady' : 'Inside the GateReady Workspace'}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {isZh ? '每次出发前都会用到的实用工具' : isFr ? 'Les outils utilisés avant chaque départ' : 'What You Use Before Every Trip'}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <SmartLuggageScalesPanel
              linkHref={lPath('/carry-on-checker')}
              linkLabel={isZh ? '体验随身行李尺寸与重量检查器' : isFr ? 'Explorer le vérificateur cabine' : 'Explore Carry-On Size Checker'}
            />
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 px-1">
              {isZh
                ? '限额：Free（2 件行李，不含皮重扣除）· Silver+（不限行李，含皮重扣除）'
                : isFr
                  ? 'Limites : Free (2 bagages, sans tare) · Silver+ (illimité, avec déduction de tare)'
                  : 'Limits: Free (2 bags, no tare deduction) · Silver+ (unlimited bags + tare deduction)'}
            </p>
          </div>
          <div className="space-y-1.5">
            <DepartureReadinessShowcasePanel
              linkHref={lPath('/?action=new_trip')}
              linkLabel={isZh ? '免费创建您的第一个行程' : isFr ? 'Créer votre voyage gratuit' : 'Start your free trip'}
            />
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 px-1">
              {isZh
                ? '限额：Free（1 个进行中行程）· Silver（2 个行程）· Gold / Platinum（不限行程，免费云同步全方案包含）'
                : isFr
                  ? 'Limites : Free (1 voyage actif) · Silver (2 voyages) · Gold / Platinum (illimité ; synchro gratuite sur tous)'
                  : 'Limits: Free (1 active trip) · Silver (2 active trips) · Gold / Platinum (unlimited; cloud sync free on all)'}
            </p>
          </div>
        </div>
      </section>

      <section className="pt-8 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {isZh ? '各方案详细功能对比' : isFr ? 'Comparaison détaillée des fonctionnalités' : 'Detailed Plan Feature Comparison'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {isZh
              ? '对比 GateReady 各个方案中包含的所有核心功能与权益上限。'
              : isFr
                ? 'Comparez toutes les fonctions et limites comprises dans chaque forfait GateReady.'
                : 'Compare all features and limits available across each GateReady tier.'}
          </p>
        </div>

        {/* Mobile stacked comparison cards (no horizontal swipe) */}
        <div className="md:hidden space-y-3">
          {[
            {
              feature: isZh ? '单次行程同行人数' : isFr ? 'Voyageurs par voyage' : 'Travelers per trip',
              free: isZh ? '1 位旅客' : isFr ? '1 voyageur' : '1 traveler',
              silver: isZh ? '1 位旅客' : isFr ? '1 voyageur' : '1 traveler',
              gold: isZh ? '2 位旅客' : isFr ? '2 voyageurs' : '2 travelers',
              platinum: isZh ? '不限旅客人数' : isFr ? 'Voyageurs illimités' : 'Unlimited travelers'
            },
            {
              feature: isZh ? '可保存的进行中行程' : isFr ? 'Voyages actifs enregistrés' : 'Active saved trips',
              free: isZh ? '1 个进行中行程' : isFr ? '1 voyage actif' : '1 active trip',
              silver: isZh ? '2 个进行中行程' : isFr ? '2 voyages actifs' : '2 active trips',
              gold: isZh ? '不限数量' : isFr ? 'Illimité' : 'Unlimited',
              platinum: isZh ? '不限数量' : isFr ? 'Illimité' : 'Unlimited'
            },
            {
              feature: isZh ? '可添加行李件数' : isFr ? 'Bagages autorisés' : 'Bags allowed',
              free: isZh ? '2 件（最多 1 件托运）' : isFr ? '2 bagages (max 1 enregistré)' : '2 bags (max 1 checked)',
              silver: isZh ? '不限行李件数' : isFr ? 'Bagages illimités' : 'Unlimited bags',
              gold: isZh ? '不限行李件数' : isFr ? 'Bagages illimités' : 'Unlimited bags',
              platinum: isZh ? '不限行李件数' : isFr ? 'Bagages illimités' : 'Unlimited bags'
            },
            {
              feature: isZh ? '空箱自重（皮重）扣除' : isFr ? 'Déduction du poids à vide (tare)' : 'Suitcase Tare Weight Deduction',
              free: '—',
              silver: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              gold: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              platinum: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'
            },
            {
              feature: isZh ? '重新分配行李智能优化' : isFr ? 'Rééquilibrer les bagages (sur suggestion uniquement)' : 'Smart Bag Rebalance Optimizer',
              free: '—',
              silver: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              gold: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              platinum: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'
            },
            {
              feature: isZh ? 'TSA / CATSA 3-1-1 液体规则核查' : isFr ? 'Vérification liquides règle 3-1-1 TSA / ACSTA' : 'TSA 3-1-1 & CATSA Liquids Compliance',
              free: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              silver: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              gold: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              platinum: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'
            },
            {
              feature: isZh ? `${ACTIVE_AIRLINE_COUNT} 家现役航司规则与费率（+${ARCHIVED_AIRLINE_COUNT} 归档参考）` : isFr ? `Règles et frais de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `${ACTIVE_AIRLINE_COUNT} Active Airline Rules & Fees (+${ARCHIVED_AIRLINE_COUNT} Archived)`,
              free: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              silver: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              gold: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              platinum: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'
            },
            {
              feature: isZh ? '机舱行李架信息（10 大主流机型系列）' : isFr ? 'Infos cabine d’avion (10 familles)' : 'Aircraft Cabin Intelligence (10 Families)',
              free: isZh ? '预览（Boeing 737）' : isFr ? 'Aperçu (Boeing 737)' : 'Preview (Boeing 737)',
              silver: isZh ? '✓ 全部机型' : isFr ? '✓ Accès complet' : '✓ Full Cabin Intel',
              gold: isZh ? '✓ 全部机型' : isFr ? '✓ Accès complet' : '✓ Full Cabin Intel',
              platinum: isZh ? '✓ 全部机型' : isFr ? '✓ Accès complet' : '✓ Full Cabin Intel'
            },
            {
              feature: isZh ? '旅行证件夹（常旅客号与预订号 PNR）' : isFr ? 'Portefeuille de voyage (fidélité et codes PNR)' : 'Travel Wallet (Loyalty Numbers & PNR Codes)',
              free: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              silver: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              gold: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              platinum: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'
            },
            {
              feature: isZh ? '可打印 PDF 行李打包清单' : isFr ? 'Listes PDF imprimables' : 'Printable PDF Packing Manifests',
              free: isZh ? '预览（带水印）' : isFr ? 'Aperçu / Filigrane' : 'Preview / Watermarked',
              silver: isZh ? '✓ 无水印纯净导出' : isFr ? '✓ PDF sans filigrane' : '✓ Clean Unwatermarked',
              gold: isZh ? '✓ 无水印纯净导出' : isFr ? '✓ PDF sans filigrane' : '✓ Clean Unwatermarked',
              platinum: isZh ? '✓ 无水印纯净导出' : isFr ? '✓ PDF sans filigrane' : '✓ Clean Unwatermarked'
            },
            {
              feature: isZh ? '行李防丢二维码标签（紧急联络卡）' : isFr ? 'Étiquettes de récupération QR d’urgence' : 'Emergency QR Luggage Recovery Tags',
              free: isZh ? '预览（带水印）' : isFr ? 'Aperçu / Filigrane' : 'Preview / Watermarked',
              silver: isZh ? '✓ 完整可打印标签' : isFr ? '✓ Étiquettes complètes' : '✓ Full Printable Tags',
              gold: isZh ? '✓ 完整可打印标签' : isFr ? '✓ Étiquettes complètes' : '✓ Full Printable Tags',
              platinum: isZh ? '✓ 完整可打印标签' : isFr ? '✓ Étiquettes complètes' : '✓ Full Printable Tags'
            },
            {
              feature: isZh ? '个人云端同步（跨所有设备）' : isFr ? 'Synchronisation infonuagique personnelle (tous vos appareils)' : 'Personal Cloud Sync (All Your Devices)',
              free: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              silver: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              gold: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included',
              platinum: isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'
            },
            {
              feature: isZh ? '同行人与家庭成员实时协同' : isFr ? 'Synchronisation compagnons et famille' : 'Companion & Family Member Sync',
              free: isZh ? '1 位旅客（仅限本人）' : isFr ? '1 voyageur (vous)' : '1 traveler (self)',
              silver: isZh ? '1 位旅客（仅限本人）' : isFr ? '1 voyageur (vous)' : '1 traveler (self)',
              gold: isZh ? '✓ 2 位旅客（双人）' : isFr ? '✓ 2 voyageurs (Couples)' : '✓ 2 Travelers (Couples)',
              platinum: isZh ? '✓ 不限家庭人数' : isFr ? '✓ Famille illimitée' : '✓ Unlimited Family'
            }
          ].map((row) => (
            <div
              key={row.feature}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 shadow-2xs"
            >
              <h3 className="text-xs font-black text-slate-900 dark:text-white leading-snug">
                {row.feature}
              </h3>
              <dl className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 px-2.5 py-2">
                  <dt className="font-bold text-slate-500 dark:text-slate-400">
                    {isZh ? '免费版' : isFr ? 'Gratuit' : 'Free'}
                  </dt>
                  <dd className={`mt-0.5 font-semibold ${row.free.startsWith('✓') ? 'text-blue-700 dark:text-blue-300' : row.free === '—' ? 'text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                    {row.free}
                  </dd>
                </div>
                <div className="rounded-xl bg-purple-50/70 dark:bg-purple-950/40 px-2.5 py-2">
                  <dt className="font-bold text-purple-700 dark:text-purple-300">
                    Silver · {plans.SILVER.formattedMonthly}
                  </dt>
                  <dd className={`mt-0.5 font-semibold ${row.silver.startsWith('✓') ? 'text-blue-700 dark:text-blue-300' : 'text-slate-800 dark:text-slate-200'}`}>
                    {row.silver}
                  </dd>
                </div>
                <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 px-2.5 py-2">
                  <dt className="font-bold text-amber-800 dark:text-amber-300">
                    Gold · {plans.GOLD.formattedMonthly}
                  </dt>
                  <dd className={`mt-0.5 font-semibold ${row.gold.startsWith('✓') ? 'text-blue-700 dark:text-blue-300' : 'text-slate-800 dark:text-slate-200'}`}>
                    {row.gold}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-100 dark:bg-slate-800 px-2.5 py-2">
                  <dt className="font-bold text-slate-700 dark:text-slate-200">
                    Platinum · {plans.PLATINUM.formattedMonthly}
                  </dt>
                  <dd className={`mt-0.5 font-semibold ${row.platinum.startsWith('✓') ? 'text-blue-700 dark:text-blue-300' : 'text-slate-800 dark:text-slate-200'}`}>
                    {row.platinum}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        {/* Desktop comparison table */}
        <div className="hidden md:block rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto shadow-sm">
          <table className="w-full min-w-[640px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                <th className="sticky left-0 z-10 bg-slate-50 dark:bg-slate-800 p-3.5 sm:p-4 font-bold text-slate-900 dark:text-white border-r border-slate-200/80 dark:border-slate-700 min-w-[140px]">
                  {isZh ? '功能特性' : isFr ? 'Fonctionnalité' : 'Feature'}
                </th>
                <th className="p-4 font-bold text-slate-700 dark:text-slate-300">
                  {isZh ? '免费版' : isFr ? 'Gratuit' : 'Free'}
                </th>
                <th className="p-4 font-bold text-purple-700 dark:text-purple-300">
                  {isZh
                    ? `Silver (${plans.SILVER.formattedMonthly}/月 · ${plans.SILVER.formattedYearly}/年)`
                    : isFr
                      ? `Silver (${plans.SILVER.formattedMonthly}/mois · ${plans.SILVER.formattedYearly}/an)`
                      : `Silver (${plans.SILVER.formattedMonthly}/mo · ${plans.SILVER.formattedYearly}/yr)`}
                </th>
                <th className="p-4 font-bold text-amber-700 dark:text-amber-300">
                  {isZh
                    ? `Gold (${plans.GOLD.formattedMonthly}/月 · ${plans.GOLD.formattedYearly}/年)`
                    : isFr
                      ? `Gold (${plans.GOLD.formattedMonthly}/mois · ${plans.GOLD.formattedYearly}/an)`
                      : `Gold (${plans.GOLD.formattedMonthly}/mo · ${plans.GOLD.formattedYearly}/yr)`}
                </th>
                <th className="p-4 font-bold text-indigo-700 dark:text-indigo-300">
                  {isZh
                    ? `Platinum (${plans.PLATINUM.formattedMonthly}/月 · ${plans.PLATINUM.formattedYearly}/年)`
                    : isFr
                      ? `Platinum (${plans.PLATINUM.formattedMonthly}/mois · ${plans.PLATINUM.formattedYearly}/an)`
                      : `Platinum (${plans.PLATINUM.formattedMonthly}/mo · ${plans.PLATINUM.formattedYearly}/yr)`}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '单次行程同行人数' : isFr ? 'Voyageurs par voyage' : 'Travelers per trip'}</td>
                <td className="p-4">{isZh ? '1 位旅客' : isFr ? '1 voyageur' : '1 traveler'}</td>
                <td className="p-4">{isZh ? '1 位旅客' : isFr ? '1 voyageur' : '1 traveler'}</td>
                <td className="p-4 font-bold text-amber-600">{isZh ? '2 位旅客' : isFr ? '2 voyageurs' : '2 travelers'}</td>
                <td className="p-4 font-bold text-indigo-600">{isZh ? '不限旅客人数' : isFr ? 'Voyageurs illimités' : 'Unlimited travelers'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '可保存的进行中行程' : isFr ? 'Voyages actifs enregistrés' : 'Active saved trips'}</td>
                <td className="p-4">{isZh ? '1 个进行中行程' : isFr ? '1 voyage actif' : '1 active trip'}</td>
                <td className="p-4">{isZh ? '2 个进行中行程' : isFr ? '2 voyages actifs' : '2 active trips'}</td>
                <td className="p-4 font-bold text-amber-600">{isZh ? '不限数量' : isFr ? 'Illimité' : 'Unlimited'}</td>
                <td className="p-4 font-bold text-indigo-600">{isZh ? '不限数量' : isFr ? 'Illimité' : 'Unlimited'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '可添加行李件数' : isFr ? 'Bagages autorisés' : 'Bags allowed'}</td>
                <td className="p-4">{isZh ? '2 件（最多 1 件托运）' : isFr ? '2 bagages (max 1 enregistré)' : '2 bags (max 1 checked)'}</td>
                <td className="p-4 font-bold text-purple-600">{isZh ? '不限行李件数' : isFr ? 'Bagages illimités' : 'Unlimited bags'}</td>
                <td className="p-4 font-bold text-amber-600">{isZh ? '不限行李件数' : isFr ? 'Bagages illimités' : 'Unlimited bags'}</td>
                <td className="p-4 font-bold text-indigo-600">{isZh ? '不限行李件数' : isFr ? 'Bagages illimités' : 'Unlimited bags'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '空箱自重（皮重）扣除' : isFr ? 'Déduction du poids à vide (tare)' : 'Suitcase Tare Weight Deduction'}</td>
                <td className="p-4 text-slate-400">—</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '重新分配行李智能优化' : isFr ? 'Rééquilibrer les bagages (sur suggestion uniquement)' : 'Smart Bag Rebalance Optimizer'}</td>
                <td className="p-4 text-slate-400">—</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? 'TSA / CATSA 3-1-1 液体规则核查' : isFr ? 'Vérification liquides règle 3-1-1 TSA / ACSTA' : 'TSA 3-1-1 & CATSA Liquids Compliance'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? `${ACTIVE_AIRLINE_COUNT} 家现役航司规则与费率（+${ARCHIVED_AIRLINE_COUNT} 归档参考）` : isFr ? `Règles et frais de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `${ACTIVE_AIRLINE_COUNT} Active Airline Rules & Fees (+${ARCHIVED_AIRLINE_COUNT} Archived)`}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '机舱行李架信息（10 大主流机型系列）' : isFr ? 'Infos cabine d’avion (10 familles)' : 'Aircraft Cabin Intelligence (10 Families)'}</td>
                <td className="p-4 text-slate-500">{isZh ? '预览（Boeing 737）' : isFr ? 'Aperçu (Boeing 737)' : 'Preview (Boeing 737)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 全部机型' : isFr ? '✓ Accès complet' : '✓ Full Cabin Intel'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 全部机型' : isFr ? '✓ Accès complet' : '✓ Full Cabin Intel'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 全部机型' : isFr ? '✓ Accès complet' : '✓ Full Cabin Intel'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '旅行证件夹（常旅客号与预订号 PNR）' : isFr ? 'Portefeuille de voyage (fidélité et codes PNR)' : 'Travel Wallet (Loyalty Numbers & PNR Codes)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '可打印 PDF 行李打包清单' : isFr ? 'Listes PDF imprimables' : 'Printable PDF Packing Manifests'}</td>
                <td className="p-4 text-slate-500">{isZh ? '预览（带水印）' : isFr ? 'Aperçu / Filigrane' : 'Preview / Watermarked'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 无水印纯净导出' : isFr ? '✓ PDF sans filigrane' : '✓ Clean Unwatermarked'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 无水印纯净导出' : isFr ? '✓ PDF sans filigrane' : '✓ Clean Unwatermarked'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 无水印纯净导出' : isFr ? '✓ PDF sans filigrane' : '✓ Clean Unwatermarked'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '行李防丢二维码标签（紧急联络卡）' : isFr ? 'Étiquettes de récupération QR d’urgence' : 'Emergency QR Luggage Recovery Tags'}</td>
                <td className="p-4 text-slate-500">{isZh ? '预览（带水印）' : isFr ? 'Aperçu / Filigrane' : 'Preview / Watermarked'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 完整可打印标签' : isFr ? '✓ Étiquettes complètes' : '✓ Full Printable Tags'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 完整可打印标签' : isFr ? '✓ Étiquettes complètes' : '✓ Full Printable Tags'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 完整可打印标签' : isFr ? '✓ Étiquettes complètes' : '✓ Full Printable Tags'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '个人云端同步（跨所有设备）' : isFr ? 'Synchronisation infonuagique personnelle (tous vos appareils)' : 'Personal Cloud Sync (All Your Devices)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 已包含' : isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 font-semibold">{isZh ? '同行人与家庭成员实时协同' : isFr ? 'Synchronisation compagnons et famille' : 'Companion & Family Member Sync'}</td>
                <td className="p-4">{isZh ? '1 位旅客（仅限本人）' : isFr ? '1 voyageur (vous)' : '1 traveler (self)'}</td>
                <td className="p-4">{isZh ? '1 位旅客（仅限本人）' : isFr ? '1 voyageur (vous)' : '1 traveler (self)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 2 位旅客（双人）' : isFr ? '✓ 2 voyageurs (Couples)' : '✓ 2 Travelers (Couples)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isZh ? '✓ 不限家庭人数' : isFr ? '✓ Famille illimitée' : '✓ Unlimited Family'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
            {isZh ? '免费试用、退款与取消规则' : isFr ? 'Essai gratuit, remboursements et annulation' : 'Trial, Refund & Cancellation Facts'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isZh
              ? '开始或升级前先了解透明规则 — 试用无需银行卡，绝无隐藏自动续费。'
              : isFr
                ? 'Des réponses franches avant de commencer ou de passer à un forfait payant — aucun renouvellement surprise, aucune carte requise pour l’essai.'
                : 'Plain answers before you start or upgrade — no hidden renewals, no card required for trials.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-white">
              {isZh ? '7 天免费试用结束时会发生什么？' : isFr ? 'Que se passe-t-il au jour 7 de l’essai gratuit ?' : 'What happens on day 7 of the free trial?'}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong>{trialDropNote}</strong>{' '}
              {isZh
                ? '创建免费账户时无需填写任何银行卡信息。您创建的所有行程、行李与清单都会完整保留在 Free 免费版中。'
                : isFr
                  ? 'Aucune carte de crédit n’est demandée pour créer un compte gratuit. Tous vos voyages, bagages et listes restent sauvegardés sur le forfait Free.'
                  : 'No credit card is collected when you create a free account. All trips, bags, and packing lists you created remain saved and readable on the Free tier.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-white">
              {isZh ? '14 天无理由退款如何运作？' : isFr ? 'Comment fonctionne le remboursement sous 14 jours ?' : 'How do 14-day refunds work?'}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {isZh ? (
                <>
                  所有 Silver、Gold 或 Platinum 付费订单均享有 <strong>Stripe 14 天退款保证</strong>。付款后 14 天内附上账户邮箱或 Stripe 收据发送至{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                    csmappholdings@gmail.com
                  </a>{' '}
                  即可办理 100% 全额退款（3–5 个工作日到账）。
                </>
              ) : isFr ? (
                <>
                  Chaque achat Silver, Gold ou Platinum est couvert par une <strong>garantie de remboursement de 14 jours via Stripe</strong>. Écrivez à{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                    csmappholdings@gmail.com
                  </a>{' '}
                  dans les 14 jours pour un remboursement complet en 3 à 5 jours ouvrables.
                </>
              ) : (
                <>
                  Every paid Silver, Gold, or Platinum checkout is covered by a <strong>14-day money-back guarantee via Stripe</strong>. Email{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                    csmappholdings@gmail.com
                  </a>{' '}
                  with your account email or Stripe receipt within 14 days for a 100% refund processed in 3–5 business days.
                </>
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-white">
              {isZh ? '如何取消订阅？' : isFr ? 'Comment annuler un abonnement ?' : 'How does cancellation work?'}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {isZh
                ? '您可随时前往 账户菜单 → 管理订阅（Stripe 账单门户）、Stripe 收据页面或致信 csmappholdings@gmail.com 取消订阅。续费立即终止，原有清单数据完整保留。'
                : isFr
                  ? 'Annulez en tout temps depuis votre menu Compte → Gérer l’abonnement (portail de facturation Stripe), votre reçu Stripe ou via csmappholdings@gmail.com. Les renouvellements cessent immédiatement et vos listes restent intactes.'
                  : 'Cancel anytime from your Account menu → Manage subscription (Stripe Billing Portal), your Stripe billing receipt, or by emailing csmappholdings@gmail.com. Renewals stop immediately, and your saved lists stay intact.'}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
        <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3">
          <Zap className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-amber-900 dark:text-amber-200 text-xs">
              {isZh ? '7 天完整 Platinum 体验试用' : isFr ? 'Essai complet Platinum de 7 jours' : '7-Day Full Platinum Trial'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {trialTermsExact}{' '}
              {isZh
                ? '您保存的所有行程与打包清单均安全保留。'
                : isFr
                  ? 'Tous vos voyages et listes de vérification restent sauvegardés.'
                  : 'All your trips and packing lists stay safely preserved.'}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-3">
          <Shield className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-emerald-900 dark:text-emerald-200 text-xs">
              {isZh ? '14 天无理由退款保证' : isFr ? 'Garantie de remboursement de 14 jours' : '14-Day Money-Back Guarantee'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isZh
                ? '每笔付费订单均享 Stripe 14 天无理由退款保证。联系 csmappholdings@gmail.com 即可申请全额退款。'
                : isFr
                  ? 'Chaque paiement est couvert par notre garantie de remboursement de 14 jours via Stripe. Écrivez à csmappholdings@gmail.com.'
                  : 'Every paid checkout is covered by our 14-day money-back guarantee via Stripe. Email csmappholdings@gmail.com for a full refund.'}
            </p>
          </div>
        </div>
      </section>

      <section className="text-center pt-4 pb-6 space-y-2">
        <p className="text-xs text-slate-500">
          {isZh ? '对方案权益或计费仍有疑问？' : isFr ? 'Des questions sur les forfaits ou la facturation ?' : 'Have questions about plan limits or billing?'}
        </p>
        <a
          href="mailto:csmappholdings@gmail.com"
          className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>{isZh ? '发送邮件至 csmappholdings@gmail.com' : isFr ? 'Écrire à csmappholdings@gmail.com' : 'Email csmappholdings@gmail.com'}</span>
        </a>
      </section>

      {checkoutTarget && (
        <StripeCheckoutModal
          isOpen={true}
          tier={checkoutTarget.tier}
          cycle={checkoutTarget.cycle}
          onClose={() => setCheckoutTarget(null)}
        />
      )}
    </PageLayout>
  );
};

