import { BillingCycle, PaidTier } from '../context/SubscriptionContext';
import { AppLang } from '../i18n/config';

export interface StripeCheckoutFormInstance {
  mount: (selector: string | HTMLElement) => void;
  unmount?: () => void;
  destroy?: () => void;
  on: (
    eventName: 'confirm' | 'ready' | 'change' | 'loaderror',
    handler: (event: unknown) => void | Promise<void>
  ) => void;
}

export interface StripeLoadActionsResult {
  type: 'success' | 'error';
  actions?: {
    confirm: (params: {
      formConfirmEvent: unknown;
      returnUrl?: string;
    }) => Promise<{ type?: string; error?: { message?: string } } | void>;
  };
  error?: { message?: string };
}

export interface StripeCheckoutFormSdk {
  createForm: (options?: { layout?: 'expanded' | 'compact' }) => StripeCheckoutFormInstance;
  loadActions: () => Promise<StripeLoadActionsResult>;
}

export interface StripeDahliaClient {
  initCheckoutFormSdk: (options: {
    clientSecret: string | Promise<string>;
    appearance?: typeof STRIPE_APPEARANCE;
  }) => StripeCheckoutFormSdk;
}

declare global {
  interface Window {
    Stripe?: (publishableKey: string) => StripeDahliaClient;
  }
}

export const STRIPE_APPEARANCE = {
  theme: 'stripe' as const,
  labels: 'auto' as const,
  inputs: 'spaced' as const,
  variables: {
    colorPrimary: '#7c3aed',
    colorBackground: '#ffffff',
    colorText: '#0f172a',
    colorDanger: '#e11d48',
    fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    spacingUnit: '4px',
    borderRadius: '10px'
  }
};

export const STRIPE_PLAN_METADATA: Record<
  PaidTier,
  {
    name: string;
    monthlyEn: string;
    monthlyFr: string;
    yearlyEn: string;
    yearlyFr: string;
  }
> = {
  SILVER: {
    name: 'Silver',
    monthlyEn: '$1.99 / month',
    monthlyFr: '1,99 $ / mois',
    yearlyEn: '$19.99 / year',
    yearlyFr: '19,99 $ / an'
  },
  GOLD: {
    name: 'Gold',
    monthlyEn: '$3.99 / month',
    monthlyFr: '3,99 $ / mois',
    yearlyEn: '$29.99 / year',
    yearlyFr: '29,99 $ / an'
  },
  PLATINUM: {
    name: 'Platinum',
    monthlyEn: '$4.99 / month',
    monthlyFr: '4,99 $ / mois',
    yearlyEn: '$39.99 / year',
    yearlyFr: '39,99 $ / an'
  }
};

export function getStripePublishableKey(): string {
  try {
    const key = String(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '').trim();
    if (!key || key === 'pk_test_...' || key === 'pk_live_...') {
      return '';
    }
    return key;
  } catch {
    return '';
  }
}

export async function ensureStripeLoaded(timeoutMs = 8000): Promise<NonNullable<Window['Stripe']>> {
  if (typeof window === 'undefined') {
    throw new Error('Stripe Checkout can only run in a browser.');
  }
  if (typeof window.Stripe === 'function') {
    return window.Stripe;
  }

  const existingScript = document.querySelector<HTMLScriptElement>(
    'script[src*="js.stripe.com/dahlia/stripe.js"]'
  );
  if (!existingScript) {
    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/dahlia/stripe.js';
    script.async = true;
    document.head.appendChild(script);
  }

  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    if (typeof window.Stripe === 'function') {
      return window.Stripe;
    }
    await new Promise((resolve) => setTimeout(resolve, 60));
  }

  throw new Error('Unable to load Stripe Checkout SDK.');
}

export async function requestCheckoutSessionInit(params: {
  tier: PaidTier;
  cycle: BillingCycle;
  lang: AppLang;
  idToken?: string | null;
}): Promise<{ clientSecret: string; publishableKey?: string }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (params.idToken) {
    headers.Authorization = `Bearer ${params.idToken}`;
  }

  const resp = await fetch('/api/create-checkout-session', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      tier: params.tier,
      cycle: params.cycle,
      lang: params.lang
    })
  });

  const data = (await resp.json().catch(() => null)) as {
    client_secret?: string;
    publishable_key?: string;
    error?: string;
  } | null;

  if (!resp.ok || !data?.client_secret) {
    throw new Error(data?.error || 'Failed to initialize Stripe checkout session.');
  }

  return {
    clientSecret: data.client_secret,
    publishableKey:
      typeof data.publishable_key === 'string' && data.publishable_key.startsWith('pk_')
        ? data.publishable_key
        : undefined
  };
}

export async function requestCheckoutClientSecret(params: {
  tier: PaidTier;
  cycle: BillingCycle;
  lang: AppLang;
  idToken?: string | null;
}): Promise<string> {
  const res = await requestCheckoutSessionInit(params);
  return res.clientSecret;
}

export interface StripeSessionStatusResponse {
  status: 'open' | 'complete' | 'expired' | null;
  payment_status: 'paid' | 'unpaid' | 'no_payment_required' | null;
  tier: PaidTier;
  cycle: BillingCycle;
  customer_email: string | null;
}

export async function fetchCheckoutSessionStatus(sessionId: string): Promise<StripeSessionStatusResponse> {
  const resp = await fetch(`/api/checkout-session-status?session_id=${encodeURIComponent(sessionId)}`);
  const data = (await resp.json().catch(() => null)) as
    | (StripeSessionStatusResponse & { error?: string })
    | null;

  if (!resp.ok || !data) {
    throw new Error(data?.error || 'Unable to verify checkout session.');
  }

  return data;
}
