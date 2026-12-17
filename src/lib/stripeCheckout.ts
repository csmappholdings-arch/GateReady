import { BillingCycle, PaidTier } from '../context/SubscriptionContext';
import { AppLang } from '../i18n/config';

export const STRIPE_PLAN_METADATA: Record<
  PaidTier,
  {
    name: string;
    monthlyEn: string;
    monthlyFr: string;
    monthlyZh: string;
    yearlyEn: string;
    yearlyFr: string;
    yearlyZh: string;
  }
> = {
  SILVER: {
    name: 'Silver',
    monthlyEn: 'CA$1.99 / month',
    monthlyFr: '1,99 $ CA / mois',
    monthlyZh: 'CA$1.99 / 月',
    yearlyEn: 'CA$19.99 / year',
    yearlyFr: '19,99 $ CA / an',
    yearlyZh: 'CA$19.99 / 年'
  },
  GOLD: {
    name: 'Gold',
    monthlyEn: 'CA$3.99 / month',
    monthlyFr: '3,99 $ CA / mois',
    monthlyZh: 'CA$3.99 / 月',
    yearlyEn: 'CA$29.99 / year',
    yearlyFr: '29,99 $ CA / an',
    yearlyZh: 'CA$29.99 / 年'
  },
  PLATINUM: {
    name: 'Platinum',
    monthlyEn: 'CA$4.99 / month',
    monthlyFr: '4,99 $ CA / mois',
    monthlyZh: 'CA$4.99 / 月',
    yearlyEn: 'CA$39.99 / year',
    yearlyFr: '39,99 $ CA / an',
    yearlyZh: 'CA$39.99 / 年'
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
  currency?: string;
}

function localizeStripeError(
  rawError: string | undefined,
  fallbackEn: string,
  fallbackFr: string,
  fallbackZh: string,
  lang?: AppLang
): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const clean = typeof rawError === 'string' ? rawError.trim() : '';
  if (isZh) {
    if (!clean) return fallbackZh;
    const lower = clean.toLowerCase();
    if (lower.includes('no stripe customer') || lower.includes('subscription')) {
      return '未找到此账户的有效 Stripe 订阅记录。';
    }
    if (lower.includes('unauthorized') || lower.includes('authentication') || lower.includes('token')) {
      return '登录会话已过期，请重新登录后再试。';
    }
    if (lower.includes('missing stripe') || lower.includes('not configured') || lower.includes('secret key')) {
      return 'Stripe 结账服务暂时不可用，请稍后再试。';
    }
    if (lower.includes('network') || lower.includes('fetch')) {
      return '连接 Stripe 时发生网络错误，请检查网络连接。';
    }
    if (!/[\u4e00-\u9fff]/.test(clean)) {
      return fallbackZh;
    }
    return clean;
  }
  if (!isFr) {
    return clean || fallbackEn;
  }
  if (!clean) return fallbackFr;
  const lower = clean.toLowerCase();
  if (lower.includes('no stripe customer') || lower.includes('subscription')) {
    return 'Aucun abonnement Stripe actif trouvé pour ce compte.';
  }
  if (lower.includes('unauthorized') || lower.includes('authentication') || lower.includes('token')) {
    return 'Votre session a expiré. Veuillez vous reconnecter puis réessayer.';
  }
  if (lower.includes('missing stripe') || lower.includes('not configured') || lower.includes('secret key')) {
    return 'Le paiement Stripe n’est pas disponible pour le moment. Veuillez réessayer plus tard.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Erreur réseau lors de la communication avec Stripe. Vérifiez votre connexion.';
  }
  // If server returned an ASCII-only English message, prefer clear French fallback
  if (!/[àâçéèêëîïôùûüÿœæ]/i.test(clean)) {
    return fallbackFr;
  }
  return clean;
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
    currency?: string;
    error?: string;
  } | null;

  if (!resp.ok || !data?.url) {
    throw new Error(
      localizeStripeError(
        data?.error,
        'Failed to initialize Stripe checkout session.',
        'Échec de l’initialisation de la session de paiement Stripe.',
        '无法初始化 Stripe 结账会话。',
        params.lang
      )
    );
  }

  return {
    id: data.id || '',
    url: data.url,
    currency: data.currency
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
    const err = new Error(
      localizeStripeError(
        data?.error,
        'Unable to open Stripe billing portal.',
        'Impossible d’ouvrir le portail de facturation Stripe.',
        '无法打开 Stripe 账单管理门户。',
        params.lang
      )
    ) as Error & {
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

export async function fetchCheckoutSessionStatus(
  sessionId: string,
  lang?: AppLang
): Promise<StripeSessionStatusResponse> {
  const resp = await fetch(`/api/checkout-session-status?session_id=${encodeURIComponent(sessionId)}`);
  const data = (await resp.json().catch(() => null)) as
    | (StripeSessionStatusResponse & { error?: string })
    | null;

  if (!resp.ok || !data) {
    throw new Error(
      localizeStripeError(
        data?.error,
        'Unable to verify checkout session.',
        'Impossible de vérifier la session de paiement Stripe.',
        '无法验证 Stripe 结账会话状态。',
        lang
      )
    );
  }

  return data;
}
