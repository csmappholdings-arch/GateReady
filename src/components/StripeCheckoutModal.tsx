import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { BillingCycle, PaidTier } from '../context/SubscriptionContext';
import { useAuthOptional } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  STRIPE_APPEARANCE,
  STRIPE_PLAN_METADATA,
  ensureStripeLoaded,
  getStripePublishableKey,
  requestCheckoutSessionInit,
  StripeCheckoutFormInstance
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

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const mountedFormRef = useRef<StripeCheckoutFormInstance | null>(null);
  const mountNodeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const cleanupForm = () => {
      if (mountedFormRef.current) {
        try {
          mountedFormRef.current.destroy?.();
          mountedFormRef.current.unmount?.();
        } catch {}
        mountedFormRef.current = null;
      }
      if (mountNodeRef.current) {
        mountNodeRef.current.innerHTML = '';
      }
    };

    const mountCheckout = async () => {
      setLoading(true);
      setErrorMsg(null);
      cleanupForm();

      try {
        const idToken = user ? await user.getIdToken().catch(() => null) : null;
        const [StripeFn, sessionInit] = await Promise.all([
          ensureStripeLoaded(),
          requestCheckoutSessionInit({ tier, cycle, lang, idToken })
        ]);

        if (cancelled) return;

        const { clientSecret, publishableKey: serverPublishableKey } = sessionInit;
        const clientIsLive = clientSecret.startsWith('cs_live_');
        const expectedPkPrefix = clientIsLive ? 'pk_live_' : 'pk_test_';
        const envPublishableKey = getStripePublishableKey();
        const publishableKey =
          envPublishableKey && envPublishableKey.startsWith(expectedPkPrefix)
            ? envPublishableKey
            : serverPublishableKey && serverPublishableKey.startsWith(expectedPkPrefix)
              ? serverPublishableKey
              : envPublishableKey || serverPublishableKey || '';

        if (!publishableKey) {
          throw new Error(
            isFr
              ? 'La clé publique Stripe (VITE_STRIPE_PUBLISHABLE_KEY) n’est pas encore configurée dans votre environnement.'
              : 'Stripe publishable key (VITE_STRIPE_PUBLISHABLE_KEY) is not configured yet.'
          );
        }

        if (!publishableKey.startsWith(expectedPkPrefix)) {
          throw new Error(
            isFr
              ? `Incompatibilité de mode Stripe : la session serveur est en mode ${clientIsLive ? 'production (live)' : 'test'}, alors que VITE_STRIPE_PUBLISHABLE_KEY est configurée en mode ${clientIsLive ? 'test' : 'production'}.`
              : `Stripe key mismatch: server created a ${clientIsLive ? 'live' : 'test'} checkout session, but VITE_STRIPE_PUBLISHABLE_KEY is a ${clientIsLive ? 'test' : 'live'} key.`
          );
        }

        const stripe = StripeFn(publishableKey);
        const checkout = stripe.initCheckoutFormSdk({
          clientSecret,
          appearance: STRIPE_APPEARANCE
        });

        const form = checkout.createForm({ layout: 'expanded' });
        mountedFormRef.current = form;

        form.on('loaderror', (ev: unknown) => {
          if (cancelled) return;
          const loadErr = ev as { error?: { message?: string } } | null;
          setErrorMsg(
            loadErr?.error?.message ||
              (isFr ? 'Impossible de charger le formulaire Stripe.' : 'Unable to load the Stripe checkout form.')
          );
          setLoading(false);
        });

        if (!mountNodeRef.current) {
          throw new Error('Checkout container unavailable.');
        }

        form.mount('#checkout-form');

        const loadActionsResult = await checkout.loadActions();
        if (cancelled) return;

        if (loadActionsResult.type === 'error' || !loadActionsResult.actions) {
          throw new Error(
            loadActionsResult.error?.message ||
              (isFr ? 'Impossible d’initialiser le paiement Stripe.' : 'Unable to initialize Stripe payment actions.')
          );
        }

        form.on('confirm', async (event) => {
          setErrorMsg(null);
          const result = await loadActionsResult.actions!.confirm({
            formConfirmEvent: event
          });
          if (result && result.type === 'error' && result.error?.message) {
            setErrorMsg(result.error.message);
          }
        });

        setLoading(false);
      } catch (err: unknown) {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : isFr
              ? 'Une erreur est survenue lors du chargement du paiement.'
              : 'Failed to load Stripe checkout.';
        setErrorMsg(message);
        setLoading(false);
      }
    };

    mountCheckout();

    return () => {
      cancelled = true;
      cleanupForm();
    };
  }, [isOpen, tier, cycle, lang, user, isFr]);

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
    <div className="fixed inset-0 z-[100010] overflow-y-auto flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl my-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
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

        <div className="p-5 overflow-y-auto flex-1 space-y-4 bg-white">
          {loading && !errorMsg && (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
              <p className="text-xs font-semibold">
                {isFr ? 'Chargement du formulaire Stripe sécurisé…' : 'Loading secure Stripe checkout form…'}
              </p>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <div className="space-y-1">
                <p className="font-bold">
                  {isFr ? 'Paiement momentanément indisponible' : 'Checkout Unavailable'}
                </p>
                <p className="leading-relaxed">{errorMsg}</p>
              </div>
            </div>
          )}

          <div id="checkout-form" ref={mountNodeRef} className={loading || errorMsg ? 'min-h-[1px]' : 'min-h-[260px]'} />
        </div>

        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            {isFr ? 'Garantie de remboursement de 14 jours' : '14-day money-back guarantee'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Lock className="w-3 h-3" />
            {isFr ? 'Chiffrement PCI-DSS via Stripe' : 'PCI-DSS encrypted via Stripe'}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
};
