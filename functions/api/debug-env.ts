import {
  STRIPE_CORS_HEADERS,
  extractBearerTokenFromHeaders,
  jsonResponse
} from '../lib/stripeWorker';
import { handleDebugEnvRequest } from '../lib/debugEnv';

export const onRequestOptions = async () => {
  return new Response(null, { status: 204, headers: STRIPE_CORS_HEADERS });
};

export const onRequestGet = async (context: { request: Request; env: unknown }) => {
  const { request, env } = context;
  const result = handleDebugEnvRequest({
    env,
    cronSecretHeader: request.headers.get('X-Cron-Secret'),
    bearerToken: extractBearerTokenFromHeaders((name) => request.headers.get(name))
  });

  const resp = jsonResponse(result.body, result.status);
  resp.headers.set('Cache-Control', 'no-store');
  return resp;
};
