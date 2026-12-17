// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
import {
  StripeWorkerEnv,
  extractBearerTokenFromHeaders,
  handleCheckoutSessionStatus,
  handleCreateCheckoutSession,
  handleCreatePortalSession,
  handleStripeWebhookRequest,
  jsonResponse,
  resolveAppOrigin
} from '../functions/lib/stripeWorker';
import {
  CORS_HEADERS as ALERTS_CORS_HEADERS,
  DepartureAlertsEnv,
  extractBearerToken,
  handleStatusAlertsRequest,
  handleSyncAlertsRequest,
  processAllDueSubscribers
} from '../functions/lib/departureAlertsEngine';
import {
  EmailHandlersEnv,
  handleCompanionInviteEmailRequest,
  handleSendPackingListRequest,
  handleSendVerificationEmailRequest
} from '../functions/lib/emailHandlers';
import {
  isSuspiciousProbePath,
  resolveSingleHopCanonicalRedirect
} from './utils/canonicalRedirects';
import { detectLangFromPath } from './i18n/config';

export interface AssetsFetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

export interface ExecutionContextLike {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException?(): void;
}

export interface WorkerEnv extends StripeWorkerEnv, DepartureAlertsEnv, EmailHandlersEnv {
  ASSETS: AssetsFetcher;
}

const API_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, Stripe-Signature, X-Cron-Secret',
  'Content-Type': 'application/json'
};

function apiJson(payload: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: extraHeaders ? { ...API_CORS_HEADERS, ...extraHeaders } : API_CORS_HEADERS
  });
}

function methodNotAllowed(allowedMethods: string[]): Response {
  return apiJson(
    { error: `Method not allowed. Expected ${allowedMethods.join(' or ')}.` },
    405,
    { Allow: allowedMethods.join(', ') }
  );
}

async function parseJsonBody(
  request: Request
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; response: Response }> {
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: true, data: {} };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, response: apiJson({ error: 'Invalid JSON request body.' }, 400) };
  }
}

async function handleApiRequest(request: Request, env: WorkerEnv, pathname: string): Promise<Response> {
  const method = request.method.toUpperCase();
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        ...ALERTS_CORS_HEADERS,
        ...API_CORS_HEADERS
      }
    });
  }

  const origin = resolveAppOrigin({
    env,
    requestUrl: request.url,
    forwardedProto: request.headers.get('x-forwarded-proto'),
    hostHeader: request.headers.get('host')
  });

  let response: Response;

  switch (normalizedPath) {
    case '/api/create-checkout-session': {
      if (method !== 'POST') {
        response = methodNotAllowed(['POST', 'OPTIONS']);
        break;
      }
      const parsed = await parseJsonBody(request);
      if (!parsed.ok) {
        response = parsed.response;
        break;
      }
      const bearerToken = extractBearerTokenFromHeaders((name) => request.headers.get(name));
      const result = await handleCreateCheckoutSession({
        env,
        body: parsed.data,
        origin,
        bearerToken
      });
      response = jsonResponse(result.body, result.status);
      break;
    }

    case '/api/webhook': {
      if (method !== 'POST') {
        response = methodNotAllowed(['POST', 'OPTIONS']);
        break;
      }
      const rawBody = await request.text();
      const signatureHeader = request.headers.get('stripe-signature');
      const result = await handleStripeWebhookRequest({
        env,
        rawBody,
        signatureHeader
      });
      response = jsonResponse(result.body, result.status);
      break;
    }

    case '/api/create-portal-session': {
      if (method !== 'POST') {
        response = methodNotAllowed(['POST', 'OPTIONS']);
        break;
      }
      const parsed = await parseJsonBody(request);
      const body = parsed.ok ? parsed.data : {};
      const bearerToken = extractBearerTokenFromHeaders((name) => request.headers.get(name));
      const result = await handleCreatePortalSession({
        env,
        body,
        origin,
        bearerToken
      });
      response = jsonResponse(result.body, result.status);
      break;
    }

    case '/api/checkout-session-status': {
      if (method !== 'GET') {
        response = methodNotAllowed(['GET', 'OPTIONS']);
        break;
      }
      const url = new URL(request.url);
      const sessionId = url.searchParams.get('session_id') || '';
      const result = await handleCheckoutSessionStatus({ env, sessionId });
      response = jsonResponse(result.body, result.status);
      break;
    }

    case '/api/departure-alerts/sync': {
      if (method !== 'POST') {
        response = methodNotAllowed(['POST', 'OPTIONS']);
        break;
      }
      const parsed = await parseJsonBody(request);
      if (!parsed.ok) {
        response = apiJson({ ok: false, error: 'Invalid JSON request body.' }, 400);
        break;
      }
      try {
        const bearer = extractBearerToken(request);
        const result = await handleSyncAlertsRequest(env, parsed.data, bearer);
        response = apiJson(result, 200);
      } catch (err: any) {
        console.error('[Worker /api/departure-alerts/sync] Error:', err);
        response = apiJson(
          { ok: false, error: err?.message || 'Failed to sync departure alerts' },
          500
        );
      }
      break;
    }

    case '/api/departure-alerts/status': {
      if (method !== 'GET') {
        response = methodNotAllowed(['GET', 'OPTIONS']);
        break;
      }
      try {
        const url = new URL(request.url);
        const subscriberKey = url.searchParams.get('subscriberKey') || 'default';
        const bearer = extractBearerToken(request);
        const result = await handleStatusAlertsRequest(env, subscriberKey, bearer);
        response = apiJson(result, 200);
      } catch (err: any) {
        console.error('[Worker /api/departure-alerts/status] Error:', err);
        response = apiJson(
          { ok: false, error: err?.message || 'Failed to read departure alert status' },
          500
        );
      }
      break;
    }

    case '/api/departure-alerts/cron': {
      if (method !== 'POST' && method !== 'GET') {
        response = methodNotAllowed(['GET', 'POST', 'OPTIONS']);
        break;
      }
      const secret = env.DEPARTURE_ALERTS_CRON_SECRET;
      const providedHeader =
        request.headers.get('X-Cron-Secret') || extractBearerToken(request) || '';

      if (!secret) {
        console.error('[Worker /api/departure-alerts/cron] Missing DEPARTURE_ALERTS_CRON_SECRET runtime secret.');
        response = apiJson(
          {
            ok: false,
            error: 'DEPARTURE_ALERTS_CRON_SECRET is not configured in Cloudflare environment.'
          },
          503
        );
        break;
      }

      if (providedHeader !== secret) {
        console.error('[Worker /api/departure-alerts/cron] Rejected unauthorized cron request.');
        response = apiJson({ ok: false, error: 'Unauthorized cron request.' }, 401);
        break;
      }

      const summary = await processAllDueSubscribers(env);
      response = apiJson(
        {
          ok: summary.errors.length === 0 || summary.sentCount > 0,
          ...summary
        },
        200
      );
      break;
    }

    case '/api/send-packing-list': {
      if (method !== 'POST') {
        response = methodNotAllowed(['POST', 'OPTIONS']);
        break;
      }
      const parsed = await parseJsonBody(request);
      if (!parsed.ok) {
        response = parsed.response;
        break;
      }
      try {
        const result = await handleSendPackingListRequest({ env, body: parsed.data });
        response = apiJson(result.body, result.status);
      } catch (err: any) {
        console.error('[Worker /api/send-packing-list] Error:', err);
        response = apiJson({ error: err?.message || 'Failed to dispatch email.' }, 500);
      }
      break;
    }

    case '/api/companion-invite-email': {
      if (method !== 'POST') {
        response = methodNotAllowed(['POST', 'OPTIONS']);
        break;
      }
      const parsed = await parseJsonBody(request);
      if (!parsed.ok) {
        response = apiJson({ ok: false, error: 'Invalid JSON request body.' }, 400);
        break;
      }
      try {
        const bearerToken = extractBearerToken(request) || null;
        const result = await handleCompanionInviteEmailRequest({
          env,
          body: parsed.data,
          bearerToken
        });
        response = apiJson(result.body, result.status);
      } catch (err: any) {
        console.error('[Worker /api/companion-invite-email] Error:', err);
        response = apiJson(
          { ok: false, error: err?.message || 'Failed to dispatch invitation email.' },
          500
        );
      }
      break;
    }

    case '/api/send-verification-email': {
      if (method !== 'POST') {
        response = methodNotAllowed(['POST', 'OPTIONS']);
        break;
      }
      const parsed = await parseJsonBody(request);
      if (!parsed.ok) {
        response = apiJson({ ok: false, error: 'Invalid JSON request body.' }, 400);
        break;
      }
      try {
        const bearerToken = extractBearerToken(request) || null;
        const result = await handleSendVerificationEmailRequest({
          env,
          body: parsed.data,
          bearerToken
        });
        response = apiJson(result.body, result.status);
      } catch (err: any) {
        console.error('[Worker /api/send-verification-email] Error:', err);
        response = apiJson(
          { ok: false, error: err?.message || 'Failed to dispatch verification email.' },
          500
        );
      }
      break;
    }

    default: {
      response = apiJson({ error: 'API endpoint not found.' }, 404);
      break;
    }
  }

  console.log(
    JSON.stringify({
      worker: 'gateready',
      method,
      path: normalizedPath,
      status: response.status
    })
  );

  return response;
}

export interface ScheduledControllerLike {
  cron?: string;
  scheduledTime?: number;
}

export default {
  async fetch(request: Request, env: WorkerEnv, _ctx: ExecutionContextLike): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname === '/api' || pathname.startsWith('/api/')) {
      return handleApiRequest(request, env, pathname);
    }

    if (pathname === '/guides' || pathname === '/guides/' || pathname === '/airline-guides' || pathname === '/airline-guides/') {
      return Response.redirect(new URL(`/airlines/${url.search}`, url.origin).toString(), 301);
    }
    if (pathname === '/fr/guides' || pathname === '/fr/guides/' || pathname === '/fr/airline-guides' || pathname === '/fr/airline-guides/') {
      return Response.redirect(new URL(`/fr/airlines/${url.search}`, url.origin).toString(), 301);
    }
    if (pathname === '/zh/guides' || pathname === '/zh/guides/' || pathname === '/zh/airline-guides' || pathname === '/zh/airline-guides/') {
      return Response.redirect(new URL(`/zh/airlines/${url.search}`, url.origin).toString(), 301);
    }

    if (request.method === 'GET' || request.method === 'HEAD') {
      const redirectTarget = resolveSingleHopCanonicalRedirect(pathname, url.search);
      if (redirectTarget) {
        return Response.redirect(new URL(redirectTarget, url.origin).toString(), 301);
      }
    }

    if (!env?.ASSETS || typeof env.ASSETS.fetch !== 'function') {
      return new Response('Static assets binding (ASSETS) is not configured.', { status: 500 });
    }

    if (isSuspiciousProbePath(pathname)) {
      const detectedLang = detectLangFromPath(pathname);
      const fallbackUrl = new URL(
        detectedLang === 'fr-CA' ? '/fr/404.html' : detectedLang === 'zh-Hans' ? '/zh/404.html' : '/404.html',
        url.origin
      );
      const notFoundAsset = await env.ASSETS.fetch(new Request(fallbackUrl.toString()));
      const headers = new Headers(notFoundAsset.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(notFoundAsset.body, { status: 404, headers });
    }

    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status === 404 && !pathname.includes('.')) {
      const detectedLang = detectLangFromPath(pathname);
      const fallbackUrl = new URL(
        detectedLang === 'fr-CA' ? '/fr/404.html' : detectedLang === 'zh-Hans' ? '/zh/404.html' : '/404.html',
        url.origin
      );
      const notFoundAsset = await env.ASSETS.fetch(new Request(fallbackUrl.toString()));
      if (notFoundAsset.ok) {
        const headers = new Headers(notFoundAsset.headers);
        headers.set('X-Robots-Tag', 'noindex, nofollow');
        return new Response(notFoundAsset.body, { status: 404, headers });
      }
    }

    return assetResponse;
  },

  async scheduled(
    controller: ScheduledControllerLike,
    env: WorkerEnv,
    ctx: ExecutionContextLike
  ): Promise<void> {
    const runSweep = async () => {
      try {
        const summary = await processAllDueSubscribers(env);
        console.log(
          '[DepartureAlertsCron] Sweep complete:',
          JSON.stringify({
            cron: controller?.cron || '*/5 * * * *',
            scheduledTime: controller?.scheduledTime || Date.now(),
            ranAt: summary.ranAt,
            checkedSubscribers: summary.checkedSubscribers,
            dueMarksCount: summary.dueMarksCount,
            attemptedCount: summary.attemptedCount,
            sentCount: summary.sentCount,
            failedCount: summary.failedCount,
            errorsCount: summary.errors.length,
            errors: summary.errors
          })
        );
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('[DepartureAlertsCron] Unhandled sweep error:', message);
      }
    };

    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(runSweep());
    } else {
      await runSweep();
    }
  }
};
