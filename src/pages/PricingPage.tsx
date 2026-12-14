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
import { getPlanDefinitionsForLang } from '../i18n/appFr';
import { useLanguage } from '../i18n/LanguageContext';
import {
  SmartLuggageScalesPanel,
  DepartureReadinessShowcasePanel
} from '../components/RealUiShowcases';

export const PricingPage: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [checkoutTarget, setCheckoutTarget] = useState<{ tier: PaidTier; cycle: BillingCycle } | null>(null);
  const { lang, isFr, lPath } = useLanguage();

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

  const trialCta = isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const trialDropNote = isFr ? TRIAL_DROP_NOTE_FR : TRIAL_DROP_NOTE;
  const trialTermsExact = isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;
  const feeMathStmt = isFr ? FEE_MATH_STATEMENT_FR : FEE_MATH_STATEMENT;
  const feeMathFrame = isFr ? FEE_MATH_YEARLY_FRAME_FR : FEE_MATH_YEARLY_FRAME;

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
  const guaranteeNote = isFr
    ? 'Garantie de remboursement de 14 jours via Stripe.'
    : '14-day money-back guarantee via Stripe.';

  return (
    <PageLayout pathname="/pricing">
      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 text-xs font-black uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
          <span>
            {isFr ? 'Tarifs simples et transparents · Aucuns frais cachés' : 'Simple, Honest Pricing · No Hidden Fees'}
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'Des forfaits clairs pour chaque voyageur' : 'Transparent Plans for Every Type of Traveler'}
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
            {isFr ? 'Facturation mensuelle' : 'Monthly Billing'}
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
            <span>{isFr ? 'Facturation annuelle' : 'Annual Billing'}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-black">
              {isFr ? 'Économisez jusqu’à 37 %' : 'Save up to 37%'}
            </span>
          </button>
        </div>
        <p className="text-xs font-bold text-purple-800 dark:text-purple-300">
          {isFr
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
                {isFr ? 'Départ' : 'Starter'}
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tabular-nums">
                {plans.FREE.formattedMonthly}
              </span>
              <span className="text-xs text-slate-500">{isFr ? '/ pour toujours' : '/ forever'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              {isFr
                ? `Idéal pour les voyageurs occasionnels qui préparent leurs bagages de base. ${trialDropNote}`
                : `Ideal for occasional travelers organizing basic trip preparation. ${trialDropNote}`}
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
                {billingCycle === 'monthly' ? (isFr ? '/ mois' : '/ month') : (isFr ? '/ an' : '/ year')}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              {plans.SILVER.tagline}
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
              {isFr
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
              {isFr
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
            <span>{isFr ? 'LE PLUS POPULAIRE' : 'MOST POPULAR'}</span>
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
                {billingCycle === 'monthly' ? (isFr ? '/ mois' : '/ month') : (isFr ? '/ an' : '/ year')}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 font-semibold leading-snug">
              {isFr
                ? 'Préparez vos valises à deux sans doublons — 2 voyageurs synchronisés en direct et voyages illimités.'
                : 'Pack the same trip together — 2 travelers with live companion sync and unlimited active trips.'}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {plans.GOLD.tagline}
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
              {isFr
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
              {isFr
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
                {billingCycle === 'monthly' ? (isFr ? '/ mois' : '/ month') : (isFr ? '/ an' : '/ year')}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 font-semibold leading-snug">
              {isFr
                ? 'Partage familial complet — voyageurs illimités et tous les membres de la famille sur chaque appareil.'
                : 'Unlimited travelers & family sharing across devices — pack and rebalance everyone’s bags together.'}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {plans.PLATINUM.tagline}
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
              {isFr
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
              {isFr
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
            {isFr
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
            {isFr ? `Obtenir Silver (${plans.SILVER.formattedYearly}/an)` : `Get Silver (${plans.SILVER.formattedYearly}/yr)`}
          </button>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 text-center sm:text-right">
            {guaranteeNote}
          </span>
        </div>
      </section>

      <section className="pt-8 space-y-4">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <span className="text-[11px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
            {isFr ? 'Dans l’espace de travail GateReady' : 'Inside the GateReady Workspace'}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {isFr ? 'Les outils utilisés avant chaque départ' : 'What You Use Before Every Trip'}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SmartLuggageScalesPanel
            linkHref={lPath('/carry-on-checker')}
            linkLabel={isFr ? 'Explorer le vérificateur cabine' : 'Explore Carry-On Size Checker'}
          />
          <DepartureReadinessShowcasePanel
            linkHref={lPath('/?action=new_trip')}
            linkLabel={isFr ? 'Créer votre voyage gratuit' : 'Start your free trip'}
          />
        </div>
      </section>

      <section className="pt-8 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {isFr ? 'Comparaison détaillée des fonctionnalités' : 'Detailed Plan Feature Comparison'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {isFr
              ? 'Comparez toutes les fonctions et limites comprises dans chaque forfait GateReady.'
              : 'Compare all features and limits available across each GateReady tier.'}
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto shadow-sm">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                <th className="p-4 font-bold text-slate-900 dark:text-white">
                  {isFr ? 'Fonctionnalité' : 'Feature'}
                </th>
                <th className="p-4 font-bold text-slate-700 dark:text-slate-300">
                  Free
                </th>
                <th className="p-4 font-bold text-purple-700 dark:text-purple-300">
                  {isFr
                    ? `Silver (${plans.SILVER.formattedMonthly}/mois · ${plans.SILVER.formattedYearly}/an)`
                    : `Silver (${plans.SILVER.formattedMonthly}/mo · ${plans.SILVER.formattedYearly}/yr)`}
                </th>
                <th className="p-4 font-bold text-amber-700 dark:text-amber-300">
                  {isFr
                    ? `Gold (${plans.GOLD.formattedMonthly}/mois · ${plans.GOLD.formattedYearly}/an)`
                    : `Gold (${plans.GOLD.formattedMonthly}/mo · ${plans.GOLD.formattedYearly}/yr)`}
                </th>
                <th className="p-4 font-bold text-indigo-700 dark:text-indigo-300">
                  {isFr
                    ? `Platinum (${plans.PLATINUM.formattedMonthly}/mois · ${plans.PLATINUM.formattedYearly}/an)`
                    : `Platinum (${plans.PLATINUM.formattedMonthly}/mo · ${plans.PLATINUM.formattedYearly}/yr)`}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Voyageurs par voyage' : 'Travelers per trip'}</td>
                <td className="p-4">{isFr ? '1 voyageur' : '1 traveler'}</td>
                <td className="p-4">{isFr ? '1 voyageur' : '1 traveler'}</td>
                <td className="p-4 font-bold text-amber-600">{isFr ? '2 voyageurs' : '2 travelers'}</td>
                <td className="p-4 font-bold text-indigo-600">{isFr ? 'Voyageurs illimités' : 'Unlimited travelers'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Voyages actifs enregistrés' : 'Active saved trips'}</td>
                <td className="p-4">{isFr ? '1 voyage actif' : '1 active trip'}</td>
                <td className="p-4">{isFr ? '2 voyages actifs' : '2 active trips'}</td>
                <td className="p-4 font-bold text-amber-600">{isFr ? 'Illimité' : 'Unlimited'}</td>
                <td className="p-4 font-bold text-indigo-600">{isFr ? 'Illimité' : 'Unlimited'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Bagages autorisés' : 'Bags allowed'}</td>
                <td className="p-4">{isFr ? '2 bagages (max 1 enregistré)' : '2 bags (max 1 checked)'}</td>
                <td className="p-4 font-bold text-purple-600">{isFr ? 'Bagages illimités' : 'Unlimited bags'}</td>
                <td className="p-4 font-bold text-amber-600">{isFr ? 'Bagages illimités' : 'Unlimited bags'}</td>
                <td className="p-4 font-bold text-indigo-600">{isFr ? 'Bagages illimités' : 'Unlimited bags'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Déduction du poids à vide (tare)' : 'Suitcase Tare Weight Deduction'}</td>
                <td className="p-4 text-slate-400">—</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Rééquilibrer les bagages (sur suggestion uniquement)' : 'Smart Bag Rebalance Optimizer'}</td>
                <td className="p-4 text-slate-400">—</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Vérification liquides règle 3-1-1 TSA / ACSTA' : 'TSA 3-1-1 & CATSA Liquids Compliance'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Règles et frais de 55 compagnies actives (+1 archivée)' : '55 Active Airline Rules & Fees (+1 Archived)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Infos cabine d’avion (10 familles)' : 'Aircraft Cabin Intelligence (10 Families)'}</td>
                <td className="p-4 text-slate-500">{isFr ? 'Aperçu (Boeing 737)' : 'Preview (Boeing 737)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Accès complet' : '✓ Full Cabin Intel'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Accès complet' : '✓ Full Cabin Intel'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Accès complet' : '✓ Full Cabin Intel'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Portefeuille de voyage (fidélité et codes PNR)' : 'Travel Wallet (Loyalty Numbers & PNR Codes)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Listes PDF imprimables' : 'Printable PDF Packing Manifests'}</td>
                <td className="p-4 text-slate-500">{isFr ? 'Aperçu / Filigrane' : 'Preview / Watermarked'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ PDF sans filigrane' : '✓ Clean Unwatermarked'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ PDF sans filigrane' : '✓ Clean Unwatermarked'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ PDF sans filigrane' : '✓ Clean Unwatermarked'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Étiquettes de récupération QR d’urgence' : 'Emergency QR Luggage Recovery Tags'}</td>
                <td className="p-4 text-slate-500">{isFr ? 'Aperçu / Filigrane' : 'Preview / Watermarked'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Étiquettes complètes' : '✓ Full Printable Tags'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Étiquettes complètes' : '✓ Full Printable Tags'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Étiquettes complètes' : '✓ Full Printable Tags'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Synchronisation infonuagique personnelle (tous vos appareils)' : 'Personal Cloud Sync (All Your Devices)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Inclus' : '✓ Included'}</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold">{isFr ? 'Synchronisation compagnons et famille' : 'Companion & Family Member Sync'}</td>
                <td className="p-4">{isFr ? '1 voyageur (vous)' : '1 traveler (self)'}</td>
                <td className="p-4">{isFr ? '1 voyageur (vous)' : '1 traveler (self)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ 2 voyageurs (Couples)' : '✓ 2 Travelers (Couples)'}</td>
                <td className="p-4 text-emerald-600 font-bold">{isFr ? '✓ Famille illimitée' : '✓ Unlimited Family'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
            {isFr ? 'Essai gratuit, remboursements et annulation' : 'Trial, Refund & Cancellation Facts'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isFr
              ? 'Des réponses franches avant de commencer ou de passer à un forfait payant — aucun renouvellement surprise, aucune carte requise pour l’essai.'
              : 'Plain answers before you start or upgrade — no hidden renewals, no card required for trials.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-white">
              {isFr ? 'Que se passe-t-il au jour 7 de l’essai gratuit ?' : 'What happens on day 7 of the free trial?'}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong>{trialDropNote}</strong>{' '}
              {isFr
                ? 'Aucune carte de crédit n’est demandée pour créer un compte gratuit. Tous vos voyages, bagages et listes restent sauvegardés sur le forfait Free.'
                : 'No credit card is collected when you create a free account. All trips, bags, and packing lists you created remain saved and readable on the Free tier.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-white">
              {isFr ? 'Comment fonctionne le remboursement sous 14 jours ?' : 'How do 14-day refunds work?'}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {isFr ? (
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
              {isFr ? 'Comment annuler un abonnement ?' : 'How does cancellation work?'}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {isFr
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
              {isFr ? 'Essai complet Platinum de 7 jours' : '7-Day Full Platinum Trial'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {trialTermsExact}{' '}
              {isFr
                ? 'Tous vos voyages et listes de vérification restent sauvegardés.'
                : 'All your trips and packing lists stay safely preserved.'}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-3">
          <Shield className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-emerald-900 dark:text-emerald-200 text-xs">
              {isFr ? 'Garantie de remboursement de 14 jours' : '14-Day Money-Back Guarantee'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isFr
                ? 'Chaque paiement est couvert par notre garantie de remboursement de 14 jours via Stripe. Écrivez à csmappholdings@gmail.com.'
                : 'Every paid checkout is covered by our 14-day money-back guarantee via Stripe. Email csmappholdings@gmail.com for a full refund.'}
            </p>
          </div>
        </div>
      </section>

      <section className="text-center pt-4 pb-6 space-y-2">
        <p className="text-xs text-slate-500">
          {isFr ? 'Des questions sur les forfaits ou la facturation ?' : 'Have questions about plan limits or billing?'}
        </p>
        <a
          href="mailto:csmappholdings@gmail.com"
          className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>{isFr ? 'Écrire à csmappholdings@gmail.com' : 'Email csmappholdings@gmail.com'}</span>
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

