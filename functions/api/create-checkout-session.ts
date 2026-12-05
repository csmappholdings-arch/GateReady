import {
  STRIPE_CORS_HEADERS,
  StripeWorkerEnv,
  extractBearerTokenFromHeaders,
  handleCreateCheckoutSession,
  jsonResponse,
  resolveAppOrigin
} from '../lib/stripeWorker';

export const onRequestOptions = async () => {
  return new Response(null, { status: 204, headers: STRIPE_CORS_HEADERS });
};

export const onRequestPost = async (context: { request: Request; env: StripeWorkerEnv }) => {
  const { request, env } = context;

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const bearerToken = extractBearerTokenFromHeaders((name) => request.headers.get(name));
  const origin = resolveAppOrigin({
    env,
    requestUrl: request.url,
    forwardedProto: request.headers.get('x-forwarded-proto'),
    hostHeader: request.headers.get('host')
  });

  const result = await handleCreateCheckoutSession({
    env,
    body,
    origin,
    bearerToken
  });

  return jsonResponse(result.body, result.status);
};
