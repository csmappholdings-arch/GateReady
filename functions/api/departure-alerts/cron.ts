import {
  CORS_HEADERS,
  DepartureAlertsEnv,
  extractBearerToken,
  processAllDueSubscribers
} from '../../lib/departureAlertsEngine';

export const onRequestOptions = async () => {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
};

async function handleCron(context: { request: Request; env: DepartureAlertsEnv }) {
  const secret = context.env.DEPARTURE_ALERTS_CRON_SECRET;
  const providedHeader =
    context.request.headers.get('X-Cron-Secret') || extractBearerToken(context.request) || '';

  if (!secret) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: 'DEPARTURE_ALERTS_CRON_SECRET is not configured in Cloudflare environment.'
      }),
      { status: 503, headers: CORS_HEADERS }
    );
  }

  if (providedHeader !== secret) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Unauthorized cron request.' }),
      { status: 401, headers: CORS_HEADERS }
    );
  }

  const summary = await processAllDueSubscribers(context.env);
  return new Response(
    JSON.stringify({
      ok: true,
      ...summary,
      ranAt: new Date().toISOString()
    }),
    { status: 200, headers: CORS_HEADERS }
  );
}

export const onRequestPost = handleCron;
export const onRequestGet = handleCron;
