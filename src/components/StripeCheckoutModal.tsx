import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, Lock, AlertCircle, Loader2, LogIn, RefreshCw } from 'lucide-react';
import { BillingCycle, PaidTier } from '../context/SubscriptionContext';
import { useAuthOptional } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { AccountSyncModal } from './AccountSyncModal';
import {
  STRIPE_PLAN_METADATA,
  requestCheckoutSessionInit
} from '../lib/stripeCheckout';

interface StripeCheckoutModalProps {
  isOpen: boolean;
  tier: PaidTier;
  cycle: BillingCycle;
  onClose: () => void;
}

export const StripeCheckoutModal: React.FC<StripeCheckoutModalProps> = ({
  isOpen,
  tier,
  cycle,
  onClose
}) => {
  const { lang, isFr } = useLanguage();
  const auth = useAuthOptional();
  const user = auth?.user ?? null;
  const authLoading = auth?.loading ?? false;

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const startedCheckoutRef = useRef(false);
  const navigatedToStripeRef = useRef(false);

  const launchHostedCheckout = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const idToken = await user.getIdToken();
      const session = await requestCheckoutSessionInit({
        tier,
        cycle,
        lang,
        idToken
      });
      navigatedToStripeRef.current = true;
      window.location.assign(session.url);
    } catch (err: unknown) {
      navigatedToStripeRef.current = false;
      const message =
        err instanceof Error
          ? err.message
          : isFr
            ? 'Échec de l’initialisation de la session de paiement Stripe.'
            : 'Failed to initialize Stripe checkout session.';
      setErrorMsg(message);
      setLoading(false);
    }
  }, [user, tier, cycle, lang, isFr]);

  useEffect(() => {
    if (!isOpen) {
      startedCheckoutRef.current = false;
      navigatedToStripeRef.current = false;
      setLoading(false);
      setShowAuthModal(false);
      setErrorMsg(null);
      return;
    }

    if (authLoading) {
      setLoading(true);
      return;
    }

    if (!user) {
      setLoading(false);
      startedCheckoutRef.current = false;
      return;
    }

    setShowAuthModal(false);
    if (!startedCheckoutRef.current) {
      startedCheckoutRef.current = true;
      void launchHostedCheckout();
    }
  }, [isOpen, authLoading, user, launchHostedCheckout]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    const resetOnBrowserReturn = () => {
      navigatedToStripeRef.current = false;
      startedCheckoutRef.current = false;
      setLoading(false);
      setErrorMsg(null);
      onClose();
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted || navigatedToStripeRef.current) {
        resetOnBrowserReturn();
      }
    };

    const handlePopState = () => {
      if (navigatedToStripeRef.current || startedCheckoutRef.current) {
        resetOnBrowserReturn();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && navigatedToStripeRef.current) {
        resetOnBrowserReturn();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('popstate', handlePopState);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const meta = STRIPE_PLAN_METADATA[tier];
  const priceLabel = isFr
    ? cycle === 'yearly'
      ? meta.yearlyFr
      : meta.monthlyFr
    : cycle === 'yearly'
      ? meta.yearlyEn
      : meta.monthlyEn;

  return createPortal(
    <>
      <div className="fixed inset-0 z-[100010] overflow-y-auto flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
        <div
          className="w-full max-w-md my-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stripe-checkout-modal-title"
        >
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                {isFr ? 'Paiement sécurisé Stripe' : 'Secure Stripe Checkout'}
              </p>
              <h2
                id="stripe-checkout-modal-title"
                className="text-base sm:text-lg font-black text-slate-900 dark:text-white"
              >
                GateReady {meta.name} · {priceLabel}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-200/70 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
              aria-label={isFr ? 'Fermer le paiement' : 'Close checkout'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-4 bg-white dark:bg-slate-900">
            {!user && !authLoading && !errorMsg && (
              <div className="space-y-4 text-center py-2">
                <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-300 flex items-center justify-center mx-auto">
                  <LogIn className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    {isFr ? 'Connectez-vous pour continuer' : 'Sign in to continue to checkout'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isFr
                      ? 'Votre abonnement GateReady est lié directement à votre compte afin de synchroniser votre forfait et vos voyages sur tous vos appareils.'
                      : 'Your GateReady subscription links directly to your account so your plan and trips sync across all your devices.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAuthModal(true)}
                  className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  <span>
                    {isFr ? 'Se connecter ou créer un compte gratuit' : 'Sign in or Create Free Account'}
                  </span>
                </button>
              </div>
            )}

            {(loading || authLoading) && !errorMsg && (
              <div className="py-10 flex flex-col items-center justify-center gap-2.5 text-slate-600 dark:text-slate-300">
                <Loader2 className="w-7 h-7 animate-spin text-purple-600" />
                <p className="text-xs font-semibold text-center">
                  {isFr
                    ? 'Redirection vers la page de paiement sécurisée Stripe…'
                    : 'Redirecting to secure Stripe Checkout…'}
                </p>
              </div>
            )}

            {errorMsg && (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <div className="space-y-1">
                    <p className="font-bold">
                      {isFr ? 'Paiement momentanément indisponible' : 'Checkout Unavailable'}
                    </p>
                    <p className="leading-relaxed">{errorMsg}</p>
                  </div>
                </div>
                {user && (
                  <button
                    type="button"
                    onClick={() => void launchHostedCheckout()}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Réessayer' : 'Try Again'}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              {isFr ? 'Garantie de remboursement de 14 jours' : '14-day money-back guarantee'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Lock className="w-3 h-3" />
              {isFr ? 'Paiement hébergé via Stripe' : 'Hosted checkout via Stripe'}
            </span>
          </div>
        </div>
      </div>

      {showAuthModal && (
        <AccountSyncModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          initialMode="signin"
          origin="header"
        />
      )}
    </>,
    document.body
  );
};
