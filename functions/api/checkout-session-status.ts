import {
  STRIPE_CORS_HEADERS,
  StripeWorkerEnv,
  handleCheckoutSessionStatus,
  jsonResponse
} from '../lib/stripeWorker';

export const onRequestOptions = async () => {
  return new Response(null, { status: 204, headers: STRIPE_CORS_HEADERS });
};

export const onRequestGet = async (context: { request: Request; env: StripeWorkerEnv }) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const sessionId = url.searchParams.get('session_id') || '';

  const result = await handleCheckoutSessionStatus({
    env,
    sessionId
  });

  return jsonResponse(result.body, result.status);
};
