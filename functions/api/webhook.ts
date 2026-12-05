import {
  STRIPE_CORS_HEADERS,
  StripeWorkerEnv,
  handleStripeWebhookRequest,
  jsonResponse
} from '../lib/stripeWorker';

export const onRequestOptions = async () => {
  return new Response(null, { status: 204, headers: STRIPE_CORS_HEADERS });
};

export const onRequestPost = async (context: { request: Request; env: StripeWorkerEnv }) => {
  const { request, env } = context;
  const rawBody = await request.text();
  const signatureHeader = request.headers.get('stripe-signature');

  const result = await handleStripeWebhookRequest({
    env,
    rawBody,
    signatureHeader
  });

  return jsonResponse(result.body, result.status);
};
