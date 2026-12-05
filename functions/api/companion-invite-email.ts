import {
  EMAIL_CORS_HEADERS,
  EmailHandlersEnv,
  handleCompanionInviteEmailRequest
} from '../lib/emailHandlers';

export const onRequestOptions = async () => {
  return new Response(null, { status: 204, headers: EMAIL_CORS_HEADERS });
};

export const onRequestPost = async (context: { request: Request; env: EmailHandlersEnv }) => {
  const { request, env } = context;

  const authHeader = request.headers.get('Authorization') || '';
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : null;

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: EMAIL_CORS_HEADERS
    });
  }

  try {
    const result = await handleCompanionInviteEmailRequest({
      env,
      body,
      bearerToken
    });
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: EMAIL_CORS_HEADERS
    });
  } catch (err: any) {
    console.error('[CompanionInviteEmail] Unexpected error:', err);
    return new Response(
      JSON.stringify({ ok: false, error: err?.message || 'Failed to dispatch invitation email.' }),
      { status: 500, headers: EMAIL_CORS_HEADERS }
    );
  }
};
