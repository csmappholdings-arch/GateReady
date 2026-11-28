import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSubscription, BillingCycle, PaidTier } from '../context/SubscriptionContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { getPlanDefinitionsForLang } from '../i18n/appFr';
import { openLemonCheckout, buildLemonCheckoutUrl } from '../lib/lemonSqueezy';
import { trackEvent } from '../utils/analytics';
import {
  TRIAL_CTA_LABEL,
  TRIAL_SECONDARY_CTA_LABEL,
  TRIAL_DROP_NOTE,
  TRIAL_TERMS_EXACT,
  FEE_MATH_STATEMENT
} from '../data/planEntitlements';
import {
  TRIAL_CTA_LABEL_FR,
  TRIAL_SECONDARY_CTA_LABEL_FR,
  TRIAL_DROP_NOTE_FR,
  TRIAL_TERMS_EXACT_FR,
  FEE_MATH_STATEMENT_FR
} from '../i18n/faqFr';
import { 
  Crown, 
  Check, 
  X, 
  Sparkles, 
  ShieldCheck, 
  CreditCard,
  Zap,
  Key,
  Users,
  Luggage,
  Cloud,
  CheckCircle2,
  Gift,
  ArrowRight
} from 'lucide-react';

export const SubscriptionModal: React.FC = () => {
  const { 
    isPaywallOpen, 
    closePaywall, 
    upgradeToTier, 
    paywallReason,
    paywallContext,
    paywallDefaultShowPlans,
    tier,
    isTrialExpired,
    applyLicenseKey 
  } = useSubscription();
  const { user } = useAuth();
  const { lang, isFr } = useLanguage();
  const plans = getPlanDefinitionsForLang(lang);
  const trialCta = isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const trialSecondaryCta = isFr ? TRIAL_SECONDARY_CTA_LABEL_FR : TRIAL_SECONDARY_CTA_LABEL;
  const trialDropNote = isFr ? TRIAL_DROP_NOTE_FR : TRIAL_DROP_NOTE;
  const trialTermsExact = isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;
  const feeMathStmt = isFr ? FEE_MATH_STATEMENT_FR : FEE_MATH_STATEMENT;
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('yearly');
  const [processingTier, setProcessingTier] = useState<PaidTier | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [showPlansGrid, setShowPlansGrid] = useState<boolean>(true);
  const [trialUsedNotice, setTrialUsedNotice] = useState(false);

  const [showLicenseEntry, setShowLicenseEntry] = useState(false);
  const [licenseInput, setLicenseInput] = useState('');
  const [licenseError, setLicenseError] = useState('');
  const [licenseSuccessMsg, setLicenseSuccessMsg] = useState('');

  useEffect(() => {
    if (isPaywallOpen) {
      setShowPlansGrid(tier !== 'FREE' || paywallDefaultShowPlans);
      setTrialUsedNotice(false);
      trackEvent('upgrade_page_viewed', { reason: paywallReason || undefined, current_tier: tier });
      if (typeof window !== 'undefined' && window.createLemonSqueezy) {
        window.createLemonSqueezy();
      }
    }
  }, [isPaywallOpen, paywallReason, paywallDefaultShowPlans, tier]);

  if (!isPaywallOpen) return null;
  if (typeof document === 'undefined') return null;

  const handleStartFreeTrial = () => {
    trackEvent('registration_started', { origin: 'paywall_modal', reason: paywallReason || 'pricing' });
    if (user && isTrialExpired) {
      setTrialUsedNotice(true);
      setShowPlansGrid(true);
      setTimeout(() => {
        document.getElementById('subscription-plans-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    closePaywall();
    if (!user && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('gateready:open-account-sync', {
          detail: { mode: 'signup', origin: 'save_gate' }
        })
      );
    }
  };

  const handleSeePlansClick = () => {
    setShowPlansGrid(true);
    setTimeout(() => {
      document.getElementById('subscription-plans-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleChooseTier = (chosenTier: PaidTier, cycleOverride?: BillingCycle) => {
    const effectiveCycle = cycleOverride ?? selectedCycle;
    trackEvent('upgrade_button_clicked', { tier: chosenTier, billing_cycle: effectiveCycle, source: 'modal' });
    trackEvent('subscription_started', { tier: chosenTier, billing_cycle: effectiveCycle, gateway: 'lemonsqueezy' });
    setProcessingTier(chosenTier);

    openLemonCheckout({
      tier: chosenTier,
      cycle: effectiveCycle,
      user: user,
      onSuccess: async (purchasedTier, cycle) => {
        await upgradeToTier(purchasedTier, cycle);
        setProcessingTier(null);
        setPaymentSuccess(true);
        setTimeout(() => {
          setPaymentSuccess(false);
          closePaywall();
        }, 1500);
      },
      onClose: () => {
        setProcessingTier(null);
      }
    });

    setTimeout(() => {
      setProcessingTier(null);
    }, 4000);
  };

  const alternateCycle: BillingCycle = selectedCycle === 'monthly' ? 'yearly' : 'monthly';
  const silverCheckoutUrl = buildLemonCheckoutUrl('SILVER', selectedCycle, user);
  const silverAltUrl = buildLemonCheckoutUrl('SILVER', alternateCycle, user);
  const goldCheckoutUrl = buildLemonCheckoutUrl('GOLD', selectedCycle, user);
  const goldAltUrl = buildLemonCheckoutUrl('GOLD', alternateCycle, user);
  const platinumCheckoutUrl = buildLemonCheckoutUrl('PLATINUM', selectedCycle, user);
  const platinumAltUrl = buildLemonCheckoutUrl('PLATINUM', alternateCycle, user);

  const contextualCopy = (() => {
    switch (paywallContext) {
      case 'second_trip':
        return tier === 'SILVER'
          ? isFr
            ? {
                badge: 'Voyages illimités',
                heading: 'Ajoutez plus de voyages actifs',
                subtitle:
                  'Votre forfait Silver comprend 2 voyages actifs. Passez à Gold (3,99 $/mois ou 29,99 $/an) ou Platinum (4,99 $/mois ou 39,99 $/an) pour suivre un nombre illimité de voyages actifs en parallèle.',
                reasonTitle: 'Débloquez des voyages actifs illimités',
                reasonCopy:
                  paywallReason ||
                  'Suivez trois voyages actifs ou plus simultanément avec leurs propres franchises aériennes, poids à vide (tare) et listes de vérification de départ.'
              }
            : {
                badge: 'Unlimited Trips Unlock',
                heading: 'Add More Active Trips',
                subtitle:
                  'Your Silver plan includes 2 active trips. Upgrade to Gold ($3.99/mo or $29.99/yr) or Platinum ($4.99/mo or $39.99/yr) to track unlimited active trips side by side.',
                reasonTitle: 'Unlock Unlimited Active Trips',
                reasonCopy:
                  paywallReason ||
                  'Track three or more active trips simultaneously with separate airline allowances, bag tare weights, and departure checklists.'
              }
          : isFr
            ? {
                badge: 'Débloquez le 2e voyage',
                heading: 'Débloquez votre deuxième voyage actif',
                subtitle:
                  'Votre forfait Free comprend 1 voyage actif. Débloquez un deuxième voyage actif avec Silver (1,99 $/mois ou 19,99 $/an), des voyages illimités avec Gold (3,99 $/mois ou 29,99 $/an) et Platinum (4,99 $/mois ou 39,99 $/an), ou commencez votre essai Platinum complet de 7 jours.',
                reasonTitle: 'Ce que débloque un deuxième voyage',
                reasonCopy:
                  'Gérez votre deuxième voyage actif aux côtés du premier — avec ses propres limites de bagages aériennes, calculs du poids à vide (tare), vérifications 3-1-1 de la TSA et indice de préparation. Silver débloque 2 voyages actifs et des bagages illimités ; Gold et Platinum débloquent des voyages illimités.'
              }
            : {
                badge: 'Second Trip Unlock',
                heading: 'Unlock Your Second Active Trip',
                subtitle:
                  'Your Free plan includes 1 active trip. Unlock a second active trip on Silver ($1.99/mo or $19.99/yr), unlimited trips on Gold ($3.99/mo or $29.99/yr) and Platinum ($4.99/mo or $39.99/yr), or start your 7-day full Platinum trial.',
                reasonTitle: 'What Adding a Second Trip Unlocks',
                reasonCopy:
                  'Manage your second active trip alongside your first — with its own airline baggage limits, empty suitcase tare math, TSA 3-1-1 checks, and packing readiness score. Silver unlocks 2 active trips & unlimited bags; Gold and Platinum unlock unlimited trips.'
              };
      case 'bag_limit':
        return isFr
          ? {
              badge: 'Bagages multiples',
              heading: 'Débloquez les bagages illimités par voyage',
              subtitle:
                'Votre forfait Free comprend jusqu’à 2 bagages par voyage (max 1 bagage enregistré). Silver (1,99 $/mois), Gold (3,99 $/mois) et Platinum (4,99 $/mois) débloquent les bagages illimités.',
              reasonTitle: 'Ajoutez 3+ bagages et valises enregistrées',
              reasonCopy:
                paywallReason ||
                'Préparez plusieurs valises enregistrées, bagages de cabine et articles personnels avec déduction du poids à vide (tare) et suggestions de rééquilibrage.'
            }
          : {
              badge: 'Multi-Bag Packing',
              heading: 'Unlock Unlimited Bags Per Trip',
              subtitle:
                'Your Free plan includes up to 2 bags per trip (max 1 checked bag). Silver ($1.99/mo), Gold ($3.99/mo), and Platinum ($4.99/mo) unlock unlimited bags.',
              reasonTitle: 'Add 3+ Bags & Extra Checked Luggage',
              reasonCopy:
                paywallReason ||
                'Pack multiple checked suitcases, carry-ons, and personal items with per-bag tare deduction and overweight balance suggestions.'
            };
      case 'traveler_limit':
        return isFr
          ? {
              badge: 'Voyageurs multiples',
              heading: 'Ajoutez des accompagnateurs et votre famille',
              subtitle:
                'Votre forfait Free prend en charge 1 voyageur. Gold débloque 2 voyageurs et Platinum débloque des voyageurs illimités avec attribution des bagages par personne.',
              reasonTitle: 'Préparez pour plusieurs voyageurs',
              reasonCopy:
                paywallReason ||
                'Attribuez des valises et des listes de vérification par voyageur pour les couples ou les voyages en famille.'
            }
          : {
              badge: 'Multi-Traveler Packing',
              heading: 'Add Companions & Family Travelers',
              subtitle:
                'Your Free plan supports 1 traveler. Gold unlocks 2 travelers and Platinum unlocks unlimited travelers with per-person bag assignment.',
              reasonTitle: 'Pack for Multiple Travelers',
              reasonCopy:
                paywallReason ||
                'Assign suitcases and packing checklists per traveler across couples or family trips.'
            };
      case 'return_tracking':
        return isFr
          ? {
              badge: 'Suivi aller-retour',
              heading: 'Débloquez le suivi et le compte à rebours du retour',
              subtitle:
                'Suivez les dates de retour, les franchises aller-retour et les listes du jour de retour avec Silver (1,99 $/mois), Gold (3,99 $/mois) et Platinum (4,99 $/mois).',
              reasonTitle: 'Suivez les trajets aller et retour ensemble',
              reasonCopy:
                paywallReason ||
                'Conservez horaires de retour, franchises et listes de vérification du retour dans un seul espace de voyage.'
            }
          : {
              badge: 'Round-Trip Tracking',
              heading: 'Unlock Return Trip & Countdown Tracking',
              subtitle:
                'Track return departure dates, two-way baggage allowances, and return-day checklists on Silver ($1.99/mo), Gold ($3.99/mo), and Platinum ($4.99/mo).',
              reasonTitle: 'Track Outbound & Return Journeys Together',
              reasonCopy:
                paywallReason ||
                'Keep return flight schedules, allowances, and return packing lists inside one trip workspace.'
            };
      case 'feature_unlock':
        return isFr
          ? {
              badge: 'Déblocage de fonction',
              heading: 'Débloquez tous les outils d’emballage et de départ',
              subtitle:
                'Commencez votre essai Platinum complet de 7 jours (sans carte requise) ou choisissez un forfait couvert par notre garantie de remboursement de 14 jours.',
              reasonTitle: 'Ce qui est débloqué',
              reasonCopy: paywallReason || ''
            }
          : {
              badge: 'Feature Unlock',
              heading: 'Unlock Full Packing & Departure Tools',
              subtitle:
                'Start your 7-day full Platinum trial (no card required) or choose a plan backed by our 14-day money-back guarantee.',
              reasonTitle: 'What This Unlocks',
              reasonCopy: paywallReason || ''
            };
      case 'plans':
      default:
        return isFr
          ? {
              badge: 'Forfaits et mises à niveau GateReady',
              heading: 'Préparez vos bagages intelligemment avec GateReady',
              subtitle:
                'Choisissez le forfait adapté à votre façon de voyager. Chaque forfait payant comprend notre garantie de remboursement de 14 jours.',
              reasonTitle: 'Débloquez l’accès complet gratuitement pendant 7 jours',
              reasonCopy: paywallReason || ''
            }
          : {
              badge: 'GateReady Plans & Upgrades',
              heading: 'Pack Smarter with GateReady',
              subtitle:
                'Choose the perfect plan for your travel style. Every paid plan includes our 14-day money-back guarantee.',
              reasonTitle: 'Unlock Full Access Free for 7 Days',
              reasonCopy: paywallReason || ''
            };
    }
  })();

  return createPortal(
    <div className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 min-h-screen">
      <div 
        className="w-full max-w-5xl my-auto rounded-3xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 shadow-2xl overflow-hidden flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-150 relative z-[100000]"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Header Banner */}
        <div className="relative bg-gradient-to-br from-purple-800 via-purple-700 to-indigo-900 p-5 sm:p-6 text-white text-center shrink-0">
          <button
            onClick={closePaywall}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={isFr ? 'Fermer' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-11 h-11 mx-auto rounded-2xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shadow-lg shadow-amber-500/20 mb-2.5">
            <Crown className="w-6 h-6 fill-amber-300" />
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-amber-400/25 text-amber-200 border border-amber-300/30 px-3 py-0.5 rounded-full mb-1">
            <Sparkles className="w-3 h-3" /> {contextualCopy.badge}
          </span>

          <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-1">
            {contextualCopy.heading}
          </h3>
          <p className="text-xs text-purple-100/90 mt-1 max-w-xl mx-auto leading-relaxed">
            {contextualCopy.subtitle}
          </p>

          {/* Monthly / Annual Billing Toggle */}
          <div className="mt-4 inline-flex items-center p-1 rounded-2xl bg-black/30 border border-white/15 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setSelectedCycle('monthly')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCycle === 'monthly'
                  ? 'bg-white text-purple-950 shadow-sm'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              {isFr ? 'Facturation mensuelle' : 'Monthly Billing'}
            </button>
            <button
              type="button"
              onClick={() => setSelectedCycle('yearly')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCycle === 'yearly'
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-purple-950 shadow-sm font-black'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              <span>{isFr ? 'Facturation annuelle' : 'Annual Billing'}</span>
              <span className="text-[9px] bg-rose-600 text-white font-extrabold px-1.5 py-0.2 rounded-full uppercase tracking-wider">
                {isFr ? 'Économisez jusqu’à 37 %' : 'Save up to 37%'}
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Primary Trial Unlock Card for Free Plan / Guests */}
          {tier === 'FREE' && (
            <div className="p-5 rounded-3xl bg-gradient-to-br from-purple-50 via-indigo-50 to-amber-50/70 dark:from-purple-950/60 dark:via-indigo-950/40 dark:to-slate-900 border-2 border-purple-300 dark:border-purple-700 shadow-md space-y-4">
              {(paywallReason || paywallContext !== 'plans') && contextualCopy.reasonCopy && (
                <div className="p-3 rounded-2xl bg-white/90 dark:bg-slate-900/80 border border-purple-200 dark:border-purple-800/70 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-purple-950 dark:text-purple-100">
                      {contextualCopy.reasonTitle}
                    </p>
                    <p className="text-[11px] text-purple-900/85 dark:text-purple-200/85 mt-0.5 leading-snug">
                      {contextualCopy.reasonCopy}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                      {isFr ? 'Essai Platinum complet de 7 jours' : '7-Day Full Platinum Trial'}
                    </h4>
                    <span className="text-[10px] font-bold bg-amber-400 text-purple-950 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {isFr ? 'Aucune carte requise' : 'No Card Required'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-relaxed">
                    {trialTermsExact}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isFr
                      ? `Débloque toutes les fonctionnalités pendant 7 jours — voyages illimités, bagages illimités, déduction du poids à vide (tare), optimiseur de rééquilibrage des bagages, plans des aérogares, étiquettes QR d’urgence, manifestes PDF imprimables et synchronisation compagnon. ${trialDropNote}`
                      : `Unlocks every tier feature for 7 days — unlimited trips, unlimited bags, empty suitcase tare deduction, smart bag rebalance optimizer, terminal maps, emergency QR tags, printable PDF manifests, and companion sync. ${trialDropNote}`}
                  </p>
                </div>
              </div>

              {trialUsedNotice && (
                <div className="p-3 rounded-xl bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 text-xs font-semibold text-amber-950 dark:text-amber-200">
                  {isFr
                    ? 'L’essai Platinum complet de 7 jours de votre compte a déjà été utilisé. Choisissez un forfait ci-dessous (garantie de remboursement de 14 jours) pour conserver l’accès complet.'
                    : "Your account's 7-day full Platinum trial has already been used. Pick a plan below (14-day money-back guarantee) to keep full access."}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleStartFreeTrial}
                  className="flex-1 h-11 px-5 rounded-xl bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-98 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{trialCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={handleSeePlansClick}
                  className="h-11 px-5 rounded-xl border-2 border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-700 text-purple-900 dark:text-purple-100 font-bold text-xs sm:text-sm flex items-center justify-center transition-all cursor-pointer shrink-0"
                >
                  {trialSecondaryCta}
                </button>
              </div>
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 text-center sm:text-left">
                {trialDropNote}
              </p>
            </div>
          )}

          {/* Contextual Reason Banner for Paid Users upgrading (e.g., Silver -> Gold) */}
          {tier !== 'FREE' && paywallReason && (
            <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/60 flex items-start gap-3">
              <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <Zap className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-purple-950 dark:text-purple-200">
                  {isFr ? 'Options de mise à niveau' : 'Plan Upgrade Options'}
                </p>
                <p className="text-[11px] text-purple-800/80 dark:text-purple-300/80 mt-0.5 leading-snug">
                  {paywallReason}
                </p>
              </div>
            </div>
          )}

          {/* 4-Column Grid: Free / Silver / Gold / Platinum */}
          {showPlansGrid && (
          <div id="subscription-plans-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 items-stretch">
            {/* COLUMN 1: FREE */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 p-4 flex flex-col justify-between transition-all">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Free
                  </span>
                  {tier === 'FREE' && (
                    <span className="text-[9px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full">
                      {isFr ? 'Forfait actuel' : 'Current Plan'}
                    </span>
                  )}
                </div>

                <div className="mb-3">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">
                      {isFr ? '0 $' : '$0'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {isFr ? '/ mois' : '/ month'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                    {isFr ? 'Forfait de départ gratuit pour toujours' : 'Free forever starter plan'}
                  </p>
                  <div className="mt-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    {isFr ? 'Idéal pour 1 vol occasionnel en solo' : 'Good for 1 occasional solo flight'}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  {plans.FREE.features.map((feat) => (
                    <div key={feat} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="text-slate-700 dark:text-slate-300">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  disabled
                  className="w-full h-10 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold text-xs flex items-center justify-center cursor-default"
                >
                  {tier === 'FREE'
                    ? isFr ? 'Forfait actif' : 'Active Plan'
                    : isFr ? 'Inclus gratuitement' : 'Free Included'}
                </button>
              </div>
            </div>

            {/* COLUMN 2: SILVER */}
            <div className={`rounded-2xl border p-4 flex flex-col justify-between transition-all relative ${
              tier === 'SILVER'
                ? 'border-purple-500 bg-purple-50/40 dark:bg-purple-950/20 shadow-md'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-purple-300 dark:hover:border-purple-700'
            }`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Silver
                  </span>
                  {selectedCycle === 'yearly' && (
                    <span className="text-[9px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 px-2 py-0.5 rounded-full">
                      {isFr ? '2 mois gratuits' : '2 months free'}
                    </span>
                  )}
                </div>

                <div className="mb-3">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">
                      {isFr
                        ? selectedCycle === 'yearly' ? '19,99 $' : '1,99 $'
                        : selectedCycle === 'yearly' ? '$19.99' : '$1.99'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {isFr
                        ? selectedCycle === 'yearly' ? '/ an' : '/ mois'
                        : selectedCycle === 'yearly' ? '/ year' : '/ month'}
                    </span>
                  </div>
                  {selectedCycle === 'yearly' ? (
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                      {isFr ? '1,67 $/mois · 2 mois gratuits' : '$1.67/mo · 2 months free'}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                      {isFr ? 'Facturé mensuellement · Annulez en tout temps' : 'Billed monthly · Cancel anytime'}
                    </p>
                  )}
                  <div className="mt-1 px-2 py-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/50 border border-purple-200/60 dark:border-purple-900/60 text-[10px] text-purple-900 dark:text-purple-200 font-bold leading-snug">
                    {feeMathStmt}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  {plans.SILVER.features.map((feat, idx) => (
                    <div key={feat} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                      <span className={idx < 3 ? 'text-slate-800 dark:text-slate-200 font-semibold' : 'text-slate-700 dark:text-slate-300'}>
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
                <a
                  href={silverCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleChooseTier('SILVER', selectedCycle);
                  }}
                  className="lemonsqueezy-button w-full h-10 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-purple-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer text-center no-underline"
                >
                  {processingTier === 'SILVER' ? (
                    <span className="animate-pulse">{isFr ? 'Ouverture du paiement...' : 'Opening Checkout...'}</span>
                  ) : (
                    <span>
                      {isFr
                        ? selectedCycle === 'yearly' ? 'Choisir Silver (19,99 $/an)' : 'Choisir Silver (1,99 $/mois)'
                        : selectedCycle === 'yearly' ? 'Choose Silver ($19.99/yr)' : 'Choose Silver ($1.99/mo)'}
                    </span>
                  )}
                </a>
                <a
                  href={silverAltUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleChooseTier('SILVER', alternateCycle);
                  }}
                  className="w-full py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-[10px] flex items-center justify-center no-underline"
                >
                  {isFr
                    ? alternateCycle === 'yearly' ? 'Ou opter pour l’annuel (19,99 $/an)' : 'Ou opter pour le mensuel (1,99 $/mois)'
                    : alternateCycle === 'yearly' ? 'Or buy Annual ($19.99/yr)' : 'Or buy Monthly ($1.99/mo)'}
                </a>
                <p className="text-[10px] text-center text-slate-500 dark:text-slate-400">
                  {isFr ? 'Garantie de remboursement de 14 jours via Lemon Squeezy.' : '14-day money-back guarantee via Lemon Squeezy.'}
                </p>
              </div>
            </div>

            {/* COLUMN 3: GOLD (MOST POPULAR - VISUAL DEFAULT CHOICE) */}
            <div className={`rounded-2xl border-2 p-4 flex flex-col justify-between transition-all relative shadow-2xl ring-4 ring-amber-400/50 border-amber-500 scale-[1.02] z-10 ${
              tier === 'GOLD'
                ? 'bg-amber-50/50 dark:bg-amber-950/30'
                : 'bg-gradient-to-b from-amber-500/10 via-white to-amber-500/10 dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900'
            }`}>
              {/* Highlight Badge */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-gradient-to-r from-amber-500 to-amber-600 text-white text-[10px] font-black uppercase tracking-wider px-3 py-0.5 rounded-full shadow-md flex items-center gap-1 whitespace-nowrap">
                  <Crown className="w-3 h-3 fill-white" />
                  {isFr ? 'LE PLUS POPULAIRE' : 'MOST POPULAR'}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1 mt-1">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Gold
                  </span>
                  {selectedCycle === 'yearly' && (
                    <span className="text-[9px] font-black bg-emerald-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {isFr ? 'Économisez 37 %' : 'Save 37%'}
                    </span>
                  )}
                </div>

                <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300 mb-2">
                  {isFr ? 'Meilleur choix pour couples et familles' : 'Best value for couples & families'}
                </p>

                <div className="mb-3">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">
                      {isFr
                        ? selectedCycle === 'yearly' ? '29,99 $' : '3,99 $'
                        : selectedCycle === 'yearly' ? '$29.99' : '$3.99'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {isFr
                        ? selectedCycle === 'yearly' ? '/ an' : '/ mois'
                        : selectedCycle === 'yearly' ? '/ year' : '/ month'}
                    </span>
                  </div>
                  {selectedCycle === 'yearly' ? (
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                      {isFr ? '2,50 $/mois · économisez 37 %' : '$2.50/mo · save 37%'}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                      {isFr ? 'Facturé mensuellement · Annulez en tout temps' : 'Billed monthly · Cancel anytime'}
                    </p>
                  )}
                  <div className="mt-1.5 px-2.5 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/80 border border-amber-300 dark:border-amber-700 text-[10px] text-amber-950 dark:text-amber-200 font-extrabold leading-tight">
                    {isFr
                      ? 'Protection annuelle pour 2 voyageurs (29,99 $/an) — bien inférieur à un seul frais de surpoids de 100 $ à 150 $'
                      : 'Year-round protection for 2 travelers ($29.99/yr) — far below one $100–$150 airport overweight fee'}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <p className="font-bold text-amber-600 dark:text-amber-400 text-[11px] uppercase tracking-wider">
                    {isFr ? 'Tout ce qui est dans Silver, plus :' : 'Everything in Silver, plus:'}
                  </p>
                  {plans.GOLD.features.map((feat, idx) => (
                    <div key={feat} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span className={idx < 3 ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-700 dark:text-slate-300'}>
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
                <a
                  href={goldCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleChooseTier('GOLD', selectedCycle);
                  }}
                  className="lemonsqueezy-button w-full h-10 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/25 transition-all cursor-pointer text-center no-underline active:scale-95"
                >
                  {processingTier === 'GOLD' ? (
                    <span className="animate-pulse">{isFr ? 'Ouverture du paiement...' : 'Opening Checkout...'}</span>
                  ) : (
                    <>
                      <Crown className="w-3.5 h-3.5 fill-white" />
                      <span>
                        {isFr
                          ? selectedCycle === 'yearly' ? 'Choisir Gold (29,99 $/an)' : 'Choisir Gold (3,99 $/mois)'
                          : selectedCycle === 'yearly' ? 'Choose Gold ($29.99/yr)' : 'Choose Gold ($3.99/mo)'}
                      </span>
                    </>
                  )}
                </a>
                <a
                  href={goldAltUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleChooseTier('GOLD', alternateCycle);
                  }}
                  className="w-full py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 font-semibold text-[10px] flex items-center justify-center no-underline"
                >
                  {isFr
                    ? alternateCycle === 'yearly' ? 'Ou opter pour l’annuel (29,99 $/an)' : 'Ou opter pour le mensuel (3,99 $/mois)'
                    : alternateCycle === 'yearly' ? 'Or buy Annual ($29.99/yr)' : 'Or buy Monthly ($3.99/mo)'}
                </a>
                <p className="text-[10px] text-center text-slate-500 dark:text-slate-400">
                  {isFr ? 'Garantie de remboursement de 14 jours via Lemon Squeezy.' : '14-day money-back guarantee via Lemon Squeezy.'}
                </p>
              </div>
            </div>

            {/* COLUMN 4: PLATINUM */}
            <div className={`rounded-2xl border p-4 flex flex-col justify-between transition-all relative ${
              tier === 'PLATINUM'
                ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20 shadow-md'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700'
            }`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                    Platinum
                  </span>
                  <div className="flex items-center gap-1">
                    {selectedCycle === 'yearly' && (
                      <span className="text-[9px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 rounded-full">
                        {isFr ? 'Économisez 33 %' : 'Save 33%'}
                      </span>
                    )}
                    <span className="text-[9px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-700/60 px-1.5 py-0.2 rounded-full">
                      {isFr ? 'Essai 7 jours' : '7-day trial'}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">
                      {isFr
                        ? selectedCycle === 'yearly' ? '39,99 $' : '4,99 $'
                        : selectedCycle === 'yearly' ? '$39.99' : '$4.99'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {isFr
                        ? selectedCycle === 'yearly' ? '/ an' : '/ mois'
                        : selectedCycle === 'yearly' ? '/ year' : '/ month'}
                    </span>
                  </div>
                  {selectedCycle === 'yearly' ? (
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                      {isFr ? '3,33 $/mois · économisez 33 %' : '$3.33/mo · save 33%'}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                      {isFr ? 'Facturé mensuellement · Annulez en tout temps' : 'Billed monthly · Cancel anytime'}
                    </p>
                  )}
                  <div className="mt-1 px-2 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/60 dark:border-indigo-900/60 text-[10px] text-indigo-900 dark:text-indigo-200 font-bold leading-tight">
                    {isFr
                      ? 'Couverture annuelle pour voyageurs illimités (39,99 $/an) — bien sous un seul supplément de 100 $ à 150 $'
                      : 'Year-round coverage for unlimited travelers ($39.99/yr) — well under one $100–$150 overweight fee'}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <p className="font-bold text-indigo-600 dark:text-indigo-400 text-[11px] uppercase tracking-wider">
                    {isFr ? 'Tout ce qui est dans Gold, plus :' : 'Everything in Gold, plus:'}
                  </p>
                  {plans.PLATINUM.features.map((feat, idx) => (
                    <div key={feat} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                      <span className={idx < 2 ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-700 dark:text-slate-300'}>
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
                <a
                  href={platinumCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleChooseTier('PLATINUM', selectedCycle);
                  }}
                  className="lemonsqueezy-button w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer text-center no-underline"
                >
                  {processingTier === 'PLATINUM' ? (
                    <span className="animate-pulse">{isFr ? 'Ouverture du paiement...' : 'Opening Checkout...'}</span>
                  ) : (
                    <span>
                      {isFr
                        ? selectedCycle === 'yearly' ? 'Choisir Platinum (39,99 $/an)' : 'Choisir Platinum (4,99 $/mois)'
                        : selectedCycle === 'yearly' ? 'Choose Platinum ($39.99/yr)' : 'Choose Platinum ($4.99/mo)'}
                    </span>
                  )}
                </a>
                <a
                  href={platinumAltUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleChooseTier('PLATINUM', alternateCycle);
                  }}
                  className="w-full py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 font-semibold text-[10px] flex items-center justify-center no-underline"
                >
                  {isFr
                    ? alternateCycle === 'yearly' ? 'Ou opter pour l’annuel (39,99 $/an)' : 'Ou opter pour le mensuel (4,99 $/mois)'
                    : alternateCycle === 'yearly' ? 'Or buy Annual ($39.99/yr)' : 'Or buy Monthly ($4.99/mo)'}
                </a>
                <p className="text-[10px] text-center text-slate-500 dark:text-slate-400">
                  {isFr ? 'Garantie de remboursement de 14 jours via Lemon Squeezy.' : '14-day money-back guarantee via Lemon Squeezy.'}
                </p>
              </div>
            </div>
          </div>
          )}

          {/* Payment Success state */}
          {paymentSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-600 text-white font-bold text-center flex items-center justify-center gap-2 animate-in zoom-in-90 duration-200">
              <Check className="w-5 h-5 stroke-[3]" />
              <span>{isFr ? 'Abonnement activé ! Bienvenue dans GateReady' : 'Subscription Activated! Welcome to GateReady'}</span>
            </div>
          )}

          {/* Trust and 14-day Guarantee badges */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-center">
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                {isFr ? 'Garantie de remboursement de 14 jours' : '14-day money-back guarantee'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-purple-500" />
                {isFr ? 'Annulez en tout temps' : 'Cancel anytime'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                {isFr ? 'Activation instantanée' : 'Instant activation'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {isFr ? (
                <>Paiement sécurisé via <strong>Lemon Squeezy</strong></>
              ) : (
                <>Processed securely via <strong>Lemon Squeezy</strong></>
              )}
            </p>
          </div>

          {/* Referral Program / Free Month link in pricing dialog */}
          <div className="pt-2 text-center flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                closePaywall();
                window.dispatchEvent(new CustomEvent('gateready:open-referral'));
              }}
              className="text-[11px] font-semibold text-fuchsia-600 dark:text-fuchsia-400 hover:underline flex items-center justify-center gap-1 cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5 text-fuchsia-500" />
              <span>{isFr ? 'Invitez des amis · Obtenez 1 mois gratuit' : 'Invite Friends · Get 1 Month Free'}</span>
            </button>
            <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
            {!showLicenseEntry ? (
              <button
                type="button"
                onClick={() => setShowLicenseEntry(true)}
                className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center justify-center gap-1 cursor-pointer"
              >
                <Key className="w-3 h-3" />
                <span>{isFr ? 'Vous avez une clé de licence ?' : 'Have a license key?'}</span>
              </button>
            ) : null}
          </div>

          {showLicenseEntry && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setLicenseError('');
                setLicenseSuccessMsg('');
                const res = applyLicenseKey(licenseInput);
                if (res.success) {
                  setLicenseSuccessMsg(res.message);
                  setLicenseInput('');
                  setTimeout(() => {
                    closePaywall();
                  }, 2000);
                } else {
                  setLicenseError(res.message);
                }
              }}
              className="max-w-xs mx-auto space-y-2 mt-2"
            >
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={licenseInput}
                  onChange={(e) => setLicenseInput(e.target.value)}
                  placeholder={isFr ? 'Entrez votre clé de licence' : 'Enter License Key'}
                  className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono uppercase text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer transition-colors"
                >
                  {isFr ? 'Activer' : 'Redeem'}
                </button>
              </div>
              {licenseError && (
                <p className="text-[11px] text-rose-500 font-semibold">{licenseError}</p>
              )}
              {licenseSuccessMsg && (
                <p className="text-[11px] text-emerald-500 font-semibold">{licenseSuccessMsg}</p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
