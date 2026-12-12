import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight, Crown } from 'lucide-react';
import { PageLayout } from './PageLayout';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuthOptional } from '../context/AuthContext';
import { useSubscriptionOptional, BillingCycle, PaidTier } from '../context/SubscriptionContext';
import { fetchCheckoutSessionStatus, STRIPE_PLAN_METADATA } from '../lib/stripeCheckout';
import { trackEventOnce } from '../utils/analytics';

export const ReturnPage: React.FC = () => {
  const { lang, isFr, lPath } = useLanguage();
  const auth = useAuthOptional();
  const subscription = useSubscriptionOptional();

  const [state, setState] = useState<'loading' | 'complete' | 'open' | 'error'>('loading');
  const [tier, setTier] = useState<PaidTier>('GOLD');
  const [cycle, setCycle] = useState<BillingCycle>('yearly');
  const [customerEmail, setCustomerEmail] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [verifiedCheckout, setVerifiedCheckout] = useState<{ tier: PaidTier; cycle: BillingCycle } | null>(null);
  const syncedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id') || '';

    if (!sessionId) {
      setState('error');
      setErrorMessage(
        isFr
          ? 'Aucun identifiant de session Stripe n’a été trouvé dans l’URL de retour.'
          : 'No Stripe Checkout session ID was found in the return URL.'
      );
      return;
    }

    let cancelled = false;
    fetchCheckoutSessionStatus(sessionId, lang)
      .then((statusRes) => {
        if (cancelled) return;
        setTier(statusRes.tier);
        setCycle(statusRes.cycle);
        setCustomerEmail(statusRes.customer_email);

        const paid = statusRes.payment_status === 'paid' || statusRes.payment_status === 'no_payment_required';
        if (statusRes.status === 'complete' && paid) {
          setVerifiedCheckout({ tier: statusRes.tier, cycle: statusRes.cycle });
          setState('complete');
          trackEventOnce(
            'payment_succeeded',
            { tier: statusRes.tier, billing_cycle: statusRes.cycle, currency: 'CAD', gateway: 'stripe' },
            `stripe_payment_succeeded:${sessionId}`,
            { persist: true }
          );
          trackEventOnce(
            'subscription_upgrade_completed',
            { tier: statusRes.tier, billing_cycle: statusRes.cycle, currency: 'CAD' },
            `stripe_upgrade_completed:${sessionId}`,
            { persist: true }
          );
        } else if (statusRes.status === 'open') {
          setState('open');
        } else {
          setState('error');
          setErrorMessage(
            isFr
              ? 'Cette session de paiement a expiré ou n’a pas été finalisée.'
              : 'This checkout session expired or was not completed.'
          );
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState('error');
        setErrorMessage(
          err instanceof Error
            ? err.message
            : isFr
              ? 'Impossible de vérifier le statut du paiement Stripe.'
              : 'Unable to verify Stripe Checkout session status.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [isFr]);

  useEffect(() => {
    if (!verifiedCheckout || !subscription?.upgradeToTier) return;
    const uidKey = auth?.user?.uid ? `uid:${auth.user.uid}` : 'guest';
    if (syncedKeyRef.current === uidKey) return;
    syncedKeyRef.current = uidKey;
    void subscription.upgradeToTier(verifiedCheckout.tier, verifiedCheckout.cycle);
  }, [verifiedCheckout, auth?.user?.uid, subscription]);

  const planMeta = STRIPE_PLAN_METADATA[tier];

  return (
    <PageLayout
      pathname="/return/"
      metaOverride={{
        path: '/return/',
        title: isFr ? 'Confirmation de paiement – GateReady' : 'Checkout Confirmation – GateReady',
        description: isFr
          ? 'Confirmation de votre abonnement GateReady.'
          : 'Confirming your GateReady subscription.',
        keywords: 'GateReady checkout confirmation',
        heading: isFr ? 'Confirmation de paiement' : 'Checkout Confirmation',
        subheading: isFr
          ? 'Vérification sécurisée de votre paiement Stripe.'
          : 'Securely verifying your Stripe Checkout session.',
        schemaType: 'WebPage',
        robots: 'noindex, nofollow'
      }}
    >
      <div className="max-w-lg mx-auto py-8 sm:py-12">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xl text-center space-y-5">
          {state === 'loading' && (
            <>
              <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center mx-auto">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                {isFr ? 'Confirmation de votre paiement…' : 'Confirming your checkout…'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Nous vérifions votre abonnement auprès de Stripe.'
                  : 'We are verifying your subscription with Stripe.'}
              </p>
            </>
          )}

          {state === 'complete' && (
            <>
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-[11px] font-black uppercase tracking-wider">
                  <Crown className="w-3 h-3" />
                  GateReady {planMeta.name}
                </span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  {isFr ? 'Abonnement activé !' : 'Subscription Activated!'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? `Merci${customerEmail ? ` (${customerEmail})` : ''} ! Votre forfait ${planMeta.name} (${cycle === 'yearly' ? planMeta.yearlyFr : planMeta.monthlyFr}) est maintenant actif.`
                    : `Thank you${customerEmail ? ` (${customerEmail})` : ''}! Your ${planMeta.name} plan (${cycle === 'yearly' ? planMeta.yearlyEn : planMeta.monthlyEn}) is now active.`}
                </p>
              </div>
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
                <a
                  href={lPath('/dashboard')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm transition-colors"
                >
                  <span>{isFr ? 'Ouvrir mon tableau de bord' : 'Open Trip Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={lPath('/')}
                  className="inline-flex items-center justify-center px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-xs transition-colors"
                >
                  {isFr ? 'Accueil GateReady' : 'GateReady Home'}
                </a>
              </div>
            </>
          )}

          {state === 'open' && (
            <>
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                {isFr ? 'Paiement non terminé' : 'Checkout Not Completed'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isFr
                  ? 'Votre session Stripe est toujours ouverte et aucun paiement n’a encore été encaissé.'
                  : 'Your Stripe Checkout session is still open and has not been completed yet.'}
              </p>
              <a
                href={lPath('/pricing')}
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-colors"
              >
                {isFr ? 'Retour aux forfaits' : 'Return to Plans'}
              </a>
            </>
          )}

          {state === 'error' && (
            <>
              <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                {isFr ? 'Impossible de confirmer le paiement' : 'Could Not Confirm Checkout'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{errorMessage}</p>
              <a
                href={lPath('/pricing')}
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-colors"
              >
                {isFr ? 'Voir les forfaits GateReady' : 'View GateReady Plans'}
              </a>
            </>
          )}
        </div>
      </div>
    </PageLayout>
  );
};
