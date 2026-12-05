import { BillingCycle, PaidTier } from '../context/SubscriptionContext';
import { AppLang } from '../i18n/config';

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

export interface HostedCheckoutSessionResponse {
  id: string;
  url: string;
  managed_payments?: {
    enabled: boolean;
  };
}

export async function requestCheckoutSessionInit(params: {
  tier: PaidTier;
  cycle: BillingCycle;
  lang: AppLang;
  idToken: string;
}): Promise<HostedCheckoutSessionResponse> {
  const resp = await fetch('/api/create-checkout-session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.idToken}`
    },
    body: JSON.stringify({
      tier: params.tier,
      cycle: params.cycle,
      lang: params.lang
    })
  });

  const data = (await resp.json().catch(() => null)) as {
    id?: string;
    url?: string;
    managed_payments?: { enabled: boolean };
    error?: string;
  } | null;

  if (!resp.ok || !data?.url) {
    throw new Error(data?.error || 'Failed to initialize Stripe checkout session.');
  }

  return {
    id: data.id || '',
    url: data.url,
    managed_payments: data.managed_payments
  };
}

export interface CustomerPortalResponse {
  id?: string;
  url: string;
}

export async function requestCustomerPortalSession(params: {
  lang: AppLang;
  idToken: string;
  returnPath?: string;
}): Promise<CustomerPortalResponse> {
  const resp = await fetch('/api/create-portal-session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.idToken}`
    },
    body: JSON.stringify({
      lang: params.lang,
      returnPath: params.returnPath
    })
  });

  const data = (await resp.json().catch(() => null)) as {
    id?: string;
    url?: string;
    code?: string;
    error?: string;
  } | null;

  if (!resp.ok || !data?.url) {
    const err = new Error(data?.error || 'Unable to open Stripe billing portal.') as Error & {
      code?: string;
      status?: number;
    };
    err.code = data?.code;
    err.status = resp.status;
    throw err;
  }

  return {
    id: data.id,
    url: data.url
  };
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
