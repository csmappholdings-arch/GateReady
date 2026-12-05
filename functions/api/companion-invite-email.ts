import firebaseConfig from '../../firebase-applet-config.json';

interface Env {
  RESEND_API_KEY?: string;
  SENDGRID_API_KEY?: string;
  SENDER_EMAIL?: string;
  SENDGRID_FROM_EMAIL?: string;
  FIREBASE_WEB_API_KEY?: string;
  [key: string]: any;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  'Content-Type': 'application/json'
};

function escapeHtml(val: string): string {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

async function verifyFirebaseIdToken(idToken: string, apiKey: string): Promise<{ uid: string; email: string } | null> {
  if (!idToken || !apiKey) return null;
  const resp = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    }
  );
  if (!resp.ok) return null;
  const data = (await resp.json().catch(() => null)) as { users?: Array<{ localId?: string; email?: string }> } | null;
  const user = data?.users?.[0];
  if (!user?.localId) return null;
  return {
    uid: String(user.localId),
    email: String(user.email || '').trim().toLowerCase()
  };
}

function buildInviteEmailContent(params: {
  ownerName: string;
  ownerEmail: string;
  inviteeEmail: string;
  lang: 'en-CA' | 'fr-CA';
}) {
  const isFr = params.lang === 'fr-CA';
  const safeOwnerName = escapeHtml(params.ownerName || (isFr ? 'Un voyageur GateReady' : 'A GateReady traveler'));
  const safeOwnerEmail = escapeHtml(params.ownerEmail || '');
  const safeInviteeEmail = escapeHtml(params.inviteeEmail);
  const dashboardUrl = isFr ? 'https://gateready.ca/fr/dashboard' : 'https://gateready.ca/dashboard';

  const subject = isFr
    ? `${params.ownerName || 'Un voyageur'} vous invite à collaborer sur un voyage GateReady`
    : `${params.ownerName || 'A traveler'} invited you to collaborate on a GateReady trip`;

  const text = isFr
    ? [
        `${params.ownerName || 'Un voyageur'} (${params.ownerEmail || ''}) vous a invité(e) à synchroniser vos valises et listes de voyage sur GateReady.`,
        '',
        `1. Ouvrez ${dashboardUrl}`,
        `2. Connectez-vous ou créez votre compte gratuit avec cette adresse : ${params.inviteeEmail}`,
        `3. Ouvrez Paramètres -> Compagnons et famille (ou l'icône Compagnons dans la barre du haut) et cliquez sur Accepter.`,
        '',
        'Vous pourrez ensuite voir le voyage partagé en direct et modifier les bagages et articles avec le groupe.'
      ].join('\n')
    : [
        `${params.ownerName || 'A traveler'} (${params.ownerEmail || ''}) invited you to collaborate on their trips and suitcases in GateReady.`,
        '',
        `1. Visit ${dashboardUrl}`,
        `2. Sign in or create a free account using this exact email address: ${params.inviteeEmail}`,
        `3. Open Settings -> Companions & Family (or the Companions button in the header) and click Accept.`,
        '',
        'Once accepted, shared trips appear on your dashboard immediately and changes sync live.'
      ].join('\n');

  const html = isFr
    ? `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;">
        <div style="font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#6d28d9;margin-bottom:8px;">GateReady · Synchronisation familiale</div>
        <h1 style="font-size:20px;font-weight:800;margin:0 0 12px 0;color:#0f172a;">Invitation à un voyage partagé</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 14px 0;color:#334155;">
          <strong>${safeOwnerName}</strong>${safeOwnerEmail ? ` (${safeOwnerEmail})` : ''} vous invite à collaborer en temps réel sur ses voyages, valises et listes d’articles sur GateReady.
        </p>
        <ol style="font-size:14px;line-height:1.65;color:#334155;padding-left:20px;margin:0 0 18px 0;">
          <li>Rendez-vous sur <a href="${dashboardUrl}" style="color:#6d28d9;font-weight:700;">gateready.ca/fr/dashboard</a>.</li>
          <li>Connectez-vous (ou créez un compte gratuit) avec l’adresse <strong>${safeInviteeEmail}</strong>.</li>
          <li>Ouvrez <strong>Paramètres → Compagnons et famille</strong> puis cliquez sur <strong>Accepter</strong>.</li>
        </ol>
        <a href="${dashboardUrl}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#6d28d9;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">Accepter l’invitation sur GateReady</a>
      </div>`
    : `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;">
        <div style="font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#6d28d9;margin-bottom:8px;">GateReady · Family &amp; Companion Sync</div>
        <h1 style="font-size:20px;font-weight:800;margin:0 0 12px 0;color:#0f172a;">You’re invited to share a trip</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 14px 0;color:#334155;">
          <strong>${safeOwnerName}</strong>${safeOwnerEmail ? ` (${safeOwnerEmail})` : ''} invited you to collaborate live on their GateReady trips, suitcases, and packing checklists.
        </p>
        <ol style="font-size:14px;line-height:1.65;color:#334155;padding-left:20px;margin:0 0 18px 0;">
          <li>Open <a href="${dashboardUrl}" style="color:#6d28d9;font-weight:700;">gateready.ca/dashboard</a>.</li>
          <li>Sign in (or create a free account) with <strong>${safeInviteeEmail}</strong>.</li>
          <li>Open <strong>Settings → Companions &amp; Family</strong> and click <strong>Accept</strong>.</li>
        </ol>
        <a href="${dashboardUrl}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#6d28d9;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">Accept Invitation on GateReady</a>
      </div>`;

  return { subject, text, html };
}

export const onRequestOptions = async () => {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
};

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;

  try {
    const authHeader = request.headers.get('Authorization') || '';
    const idToken = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
    if (!idToken) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Authentication required to send companion invitations.' }),
        { status: 401, headers: CORS_HEADERS }
      );
    }

    const apiKey = env?.FIREBASE_WEB_API_KEY || firebaseConfig.apiKey || '';
    const verified = await verifyFirebaseIdToken(idToken, apiKey);
    if (!verified) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Invalid or expired authentication session.' }),
        { status: 401, headers: CORS_HEADERS }
      );
    }

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return new Response(
        JSON.stringify({ ok: false, error: 'Invalid JSON request body.' }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const ownerUid = typeof body.ownerUid === 'string' ? body.ownerUid.trim() : '';
    if (!ownerUid || ownerUid !== verified.uid) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Forbidden: authenticated user does not match invite owner.' }),
        { status: 403, headers: CORS_HEADERS }
      );
    }

    const inviteId = typeof body.inviteId === 'string' ? body.inviteId.trim().slice(0, 160) : '';
    const inviteeEmail = typeof body.inviteeEmail === 'string' ? body.inviteeEmail.trim().toLowerCase().slice(0, 200) : '';
    const ownerName = typeof body.ownerName === 'string' ? body.ownerName.trim().slice(0, 120) : '';
    const ownerEmail = verified.email || (typeof body.ownerEmail === 'string' ? body.ownerEmail.trim().toLowerCase().slice(0, 200) : '');
    const lang: 'en-CA' | 'fr-CA' = body.lang === 'fr-CA' ? 'fr-CA' : 'en-CA';

    if (!inviteId) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Missing inviteId.' }),
        { status: 400, headers: CORS_HEADERS }
      );
    }
    if (!inviteeEmail || !isValidEmail(inviteeEmail)) {
      return new Response(
        JSON.stringify({ ok: false, error: 'A valid companion email address is required.' }),
        { status: 400, headers: CORS_HEADERS }
      );
    }
    if (ownerEmail && inviteeEmail === ownerEmail) {
      return new Response(
        JSON.stringify({ ok: false, error: 'You cannot invite your own email address.' }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const { subject, text, html } = buildInviteEmailContent({
      ownerName: ownerName || ownerEmail || 'GateReady Traveler',
      ownerEmail,
      inviteeEmail,
      lang
    });

    const sender = env?.SENDER_EMAIL || 'GateReady <alerts@gateready.ca>';
    const sendgridFrom = env?.SENDGRID_FROM_EMAIL || 'alerts@gateready.ca';

    if (env?.RESEND_API_KEY) {
      const resendResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': `companion-invite-${inviteId}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 200)
        },
        body: JSON.stringify({
          from: sender,
          to: [inviteeEmail],
          subject,
          html,
          text
        })
      });

      const bodyText = await resendResp.text();
      if (resendResp.ok) {
        let parsed: any = {};
        try {
          parsed = JSON.parse(bodyText);
        } catch {}
        return new Response(
          JSON.stringify({ ok: true, provider: 'resend', id: parsed?.id }),
          { status: 200, headers: CORS_HEADERS }
        );
      }

      console.error(`[CompanionInviteEmail] Resend rejected status=${resendResp.status} body=${bodyText}`);
      return new Response(
        JSON.stringify({ ok: false, error: `Invitation email delivery rejected by Resend (${resendResp.status}).` }),
        { status: 502, headers: CORS_HEADERS }
      );
    }

    if (env?.SENDGRID_API_KEY) {
      const sgResp = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.SENDGRID_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: inviteeEmail }] }],
          from: { email: sendgridFrom, name: 'GateReady' },
          subject,
          content: [
            { type: 'text/plain', value: text },
            { type: 'text/html', value: html }
          ]
        })
      });

      if (sgResp.status === 202 || sgResp.ok) {
        return new Response(
          JSON.stringify({ ok: true, provider: 'sendgrid' }),
          { status: 200, headers: CORS_HEADERS }
        );
      }

      const sgErr = await sgResp.text();
      console.error(`[CompanionInviteEmail] SendGrid rejected status=${sgResp.status} body=${sgErr}`);
      return new Response(
        JSON.stringify({ ok: false, error: `Invitation email delivery rejected by SendGrid (${sgResp.status}).` }),
        { status: 502, headers: CORS_HEADERS }
      );
    }

    console.error('[CompanionInviteEmail] Missing RESEND_API_KEY / SENDGRID_API_KEY in Cloudflare Pages environment.');
    return new Response(
      JSON.stringify({ ok: false, error: 'Email service is not configured on this server (missing RESEND_API_KEY).' }),
      { status: 503, headers: CORS_HEADERS }
    );
  } catch (err: any) {
    console.error('[CompanionInviteEmail] Unexpected error:', err);
    return new Response(
      JSON.stringify({ ok: false, error: err?.message || 'Failed to dispatch invitation email.' }),
      { status: 500, headers: CORS_HEADERS }
    );
  }
};
