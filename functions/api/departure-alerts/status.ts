import {
  CORS_HEADERS,
  DepartureAlertsEnv,
  extractBearerToken,
  handleStatusAlertsRequest
} from '../../lib/departureAlertsEngine';

export const onRequestOptions = async () => {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
};

export const onRequestGet = async (context: { request: Request; env: DepartureAlertsEnv }) => {
  try {
    const url = new URL(context.request.url);
    const subscriberKey = url.searchParams.get('subscriberKey') || 'default';
    const bearer = extractBearerToken(context.request);
    const result = await handleStatusAlertsRequest(context.env, subscriberKey, bearer);
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: CORS_HEADERS
    });
  } catch (err: any) {
    console.error('[Pages /api/departure-alerts/status] Error:', err);
    return new Response(
      JSON.stringify({ ok: false, error: err?.message || 'Failed to read departure alert status' }),
      { status: 500, headers: CORS_HEADERS }
    );
  }
};
