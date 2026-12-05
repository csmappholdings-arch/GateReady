import {
  EMAIL_CORS_HEADERS,
  EmailHandlersEnv,
  handleSendPackingListRequest
} from '../lib/emailHandlers';

export const onRequestOptions = async () => {
  return new Response(null, {
    status: 204,
    headers: EMAIL_CORS_HEADERS
  });
};

export const onRequestPost = async (context: { request: Request; env: EmailHandlersEnv }) => {
  const { request, env } = context;
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: EMAIL_CORS_HEADERS
    });
  }

  try {
    const result = await handleSendPackingListRequest({ env, body });
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: EMAIL_CORS_HEADERS
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message || 'Failed to dispatch email.' }), {
      status: 500,
      headers: EMAIL_CORS_HEADERS
    });
  }
};
