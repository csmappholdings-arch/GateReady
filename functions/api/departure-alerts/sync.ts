import {
  CORS_HEADERS,
  DepartureAlertsEnv,
  extractBearerToken,
  handleSyncAlertsRequest
} from '../../lib/departureAlertsEngine';

export const onRequestOptions = async () => {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
};

export const onRequestPost = async (context: { request: Request; env: DepartureAlertsEnv }) => {
  try {
    let body: any = {};
    try {
      body = await context.request.json();
    } catch {
      return new Response(
        JSON.stringify({ ok: false, error: 'Invalid JSON request body.' }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const bearer = extractBearerToken(context.request);
    const result = await handleSyncAlertsRequest(context.env, body, bearer);
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: CORS_HEADERS
    });
  } catch (err: any) {
    console.error('[Pages /api/departure-alerts/sync] Error:', err);
    return new Response(
      JSON.stringify({ ok: false, error: err?.message || 'Failed to sync departure alerts' }),
      { status: 500, headers: CORS_HEADERS }
    );
  }
};
