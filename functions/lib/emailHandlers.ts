import firebaseConfig from '../../firebase-applet-config.json';

export interface EmailHandlersEnv {
  RESEND_API_KEY?: string;
  SENDGRID_API_KEY?: string;
  SENDER_EMAIL?: string;
  SENDGRID_FROM_EMAIL?: string;
  FIREBASE_WEB_API_KEY?: string;
  [key: string]: unknown;
}

export const EMAIL_CORS_HEADERS: Record<string, string> = {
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

async function verifyFirebaseIdToken(
  idToken: string,
  apiKey: string
): Promise<{ uid: string; email: string } | null> {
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
  const data = (await resp.json().catch(() => null)) as {
    users?: Array<{ localId?: string; email?: string }>;
  } | null;
  const user = data?.users?.[0];
  if (!user?.localId) return null;
  return {
    uid: String(user.localId),
    email: String(user.email || '').trim().toLowerCase()
  };
}

function buildInviteEmailContent(params: {
  inviteId: string;
  ownerName: string;
  ownerEmail: string;
  inviteeEmail: string;
  lang: 'en-CA' | 'fr-CA';
}) {
  const isFr = params.lang === 'fr-CA';
  const safeOwnerName = escapeHtml(params.ownerName || (isFr ? 'Un voyageur GateReady' : 'A GateReady traveler'));
  const safeOwnerEmail = escapeHtml(params.ownerEmail || '');
  const safeInviteeEmail = escapeHtml(params.inviteeEmail);
  const inviteQuery = `?invite=${encodeURIComponent(params.inviteId)}`;
  const dashboardUrl = isFr
    ? `https://gateready.ca/fr/dashboard/${inviteQuery}`
    : `https://gateready.ca/dashboard/${inviteQuery}`;

  const subject = isFr
    ? `${params.ownerName || 'Un voyageur'} vous invite à collaborer sur un voyage GateReady`
    : `${params.ownerName || 'A traveler'} invited you to collaborate on a GateReady trip`;

  const text = isFr
    ? [
        `${params.ownerName || 'Un voyageur'} (${params.ownerEmail || ''}) vous a invité(e) à synchroniser vos valises et listes de voyage sur GateReady.`,
        '',
        `1. Ouvrez votre lien d'invitation : ${dashboardUrl}`,
        `2. Connectez-vous ou créez votre compte gratuit avec cette adresse exacte : ${params.inviteeEmail}`,
        `3. Cliquez sur « Accepter l'invitation » (ou ouvrez Paramètres -> Compagnons et famille) pour voir le voyage partagé.`,
        '',
        'Vous pourrez ensuite voir le voyage partagé en direct et modifier les bagages et articles avec le groupe.'
      ].join('\n')
    : [
        `${params.ownerName || 'A traveler'} (${params.ownerEmail || ''}) invited you to collaborate on their trips and suitcases in GateReady.`,
        '',
        `1. Open your invitation link: ${dashboardUrl}`,
        `2. Sign in or create a free account using this exact email address: ${params.inviteeEmail}`,
        `3. Click "Accept Invitation" (or open Settings -> Companions & Family) to open the shared trip.`,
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
          <li>Ouvrez votre lien d’invitation sur <a href="${dashboardUrl}" style="color:#6d28d9;font-weight:700;">gateready.ca/fr/dashboard</a>.</li>
          <li>Connectez-vous (ou créez un compte gratuit) avec l’adresse <strong>${safeInviteeEmail}</strong>.</li>
          <li>Cliquez sur <strong>Accepter</strong> sur votre tableau de bord pour synchroniser le voyage partagé.</li>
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
          <li>Open your invitation link on <a href="${dashboardUrl}" style="color:#6d28d9;font-weight:700;">gateready.ca/dashboard</a>.</li>
          <li>Sign in (or create a free account) with <strong>${safeInviteeEmail}</strong>.</li>
          <li>Click <strong>Accept Invitation</strong> on your dashboard to open the shared trip.</li>
        </ol>
        <a href="${dashboardUrl}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#6d28d9;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">Accept Invitation on GateReady</a>
      </div>`;

  return { subject, text, html };
}

export async function handleSendPackingListRequest(params: {
  env: EmailHandlersEnv;
  body: Record<string, unknown>;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const { env, body } = params;

  const email = typeof body.email === 'string' ? body.email : '';
  const tripName = typeof body.tripName === 'string' ? body.tripName : '';
  const formattedText = typeof body.formattedText === 'string' ? body.formattedText : '';
  const formattedHtml = typeof body.formattedHtml === 'string' ? body.formattedHtml : '';

  if (!email || !isValidEmail(email)) {
    return { status: 400, body: { error: 'A valid email address is required.' } };
  }

  const cleanEmail = email.trim();
  const cleanTripName = (tripName || 'Your Travel Trip').trim().slice(0, 160);
  const subject = `Your GateReady Packing List — ${cleanTripName}`;
  const safeText = formattedText || 'Your GateReady Packing List';
  const safeHtml = formattedHtml || `<pre>${escapeHtml(safeText)}</pre>`;
  const sender = env.SENDER_EMAIL || 'GateReady <alerts@gateready.ca>';
  const sendgridFrom = env.SENDGRID_FROM_EMAIL || 'alerts@gateready.ca';

  if (env.RESEND_API_KEY) {
    const resendResp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: sender,
        to: [cleanEmail],
        subject,
        html: safeHtml,
        text: safeText
      })
    });

    if (resendResp.ok) {
      const resendData = (await resendResp.json().catch(() => ({}))) as { id?: string };
      return {
        status: 200,
        body: {
          success: true,
          provider: 'resend',
          id: resendData?.id,
          message: `Packing list sent to ${cleanEmail}`
        }
      };
    }

    const errBody = await resendResp.text();
    console.error(`[SendPackingList] Resend API rejected email status=${resendResp.status} body=${errBody}`);
    return {
      status: 502,
      body: { error: `Email delivery rejected by Resend (${resendResp.status}).` }
    };
  }

  if (env.SENDGRID_API_KEY) {
    const sgResp = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.SENDGRID_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: cleanEmail }] }],
        from: { email: sendgridFrom, name: 'GateReady' },
        subject,
        content: [
          { type: 'text/plain', value: safeText },
          { type: 'text/html', value: safeHtml }
        ]
      })
    });

    if (sgResp.status === 202 || sgResp.ok) {
      return {
        status: 200,
        body: {
          success: true,
          provider: 'sendgrid',
          message: `Packing list sent to ${cleanEmail}`
        }
      };
    }

    const errBody = await sgResp.text();
    console.error(`[SendPackingList] SendGrid API rejected email status=${sgResp.status} body=${errBody}`);
    return {
      status: 502,
      body: { error: `Email delivery rejected by SendGrid (${sgResp.status}).` }
    };
  }

  console.error('[SendPackingList] Missing RESEND_API_KEY / SENDGRID_API_KEY in worker environment.');
  return {
    status: 503,
    body: { error: 'Email service is not configured on this server (missing RESEND_API_KEY).' }
  };
}

export async function handleCompanionInviteEmailRequest(params: {
  env: EmailHandlersEnv;
  body: Record<string, unknown>;
  bearerToken: string | null;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const { env, body, bearerToken } = params;

  if (!bearerToken) {
    return {
      status: 401,
      body: { ok: false, error: 'Authentication required to send companion invitations.' }
    };
  }

  const apiKey = String(env.FIREBASE_WEB_API_KEY || firebaseConfig.apiKey || '').trim();
  const verified = await verifyFirebaseIdToken(bearerToken, apiKey);
  if (!verified) {
    return {
      status: 401,
      body: { ok: false, error: 'Invalid or expired authentication session.' }
    };
  }

  const ownerUid = typeof body.ownerUid === 'string' ? body.ownerUid.trim() : '';
  if (!ownerUid || ownerUid !== verified.uid) {
    return {
      status: 403,
      body: { ok: false, error: 'Forbidden: authenticated user does not match invite owner.' }
    };
  }

  const inviteId = typeof body.inviteId === 'string' ? body.inviteId.trim().slice(0, 160) : '';
  const inviteeEmail = typeof body.inviteeEmail === 'string' ? body.inviteeEmail.trim().toLowerCase().slice(0, 200) : '';
  const ownerName = typeof body.ownerName === 'string' ? body.ownerName.trim().slice(0, 120) : '';
  const ownerEmail =
    verified.email || (typeof body.ownerEmail === 'string' ? body.ownerEmail.trim().toLowerCase().slice(0, 200) : '');
  const lang: 'en-CA' | 'fr-CA' = body.lang === 'fr-CA' ? 'fr-CA' : 'en-CA';

  if (!inviteId) {
    return { status: 400, body: { ok: false, error: 'Missing inviteId.' } };
  }
  if (!inviteeEmail || !isValidEmail(inviteeEmail)) {
    return { status: 400, body: { ok: false, error: 'A valid companion email address is required.' } };
  }
  if (ownerEmail && inviteeEmail === ownerEmail) {
    return { status: 400, body: { ok: false, error: 'You cannot invite your own email address.' } };
  }

  const { subject, text, html } = buildInviteEmailContent({
    inviteId,
    ownerName: ownerName || ownerEmail || 'GateReady Traveler',
    ownerEmail,
    inviteeEmail,
    lang
  });

  const sender = env.SENDER_EMAIL || 'GateReady <alerts@gateready.ca>';
  const sendgridFrom = env.SENDGRID_FROM_EMAIL || 'alerts@gateready.ca';
  const resendKey = typeof env.RESEND_API_KEY === 'string' ? env.RESEND_API_KEY.trim() : '';
  const sendgridKey = typeof env.SENDGRID_API_KEY === 'string' ? env.SENDGRID_API_KEY.trim() : '';

  if (resendKey) {
    const resendResp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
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
      let parsed: { id?: unknown } = {};
      try {
        parsed = JSON.parse(bodyText);
      } catch {}
      const messageId = typeof parsed?.id === 'string' ? parsed.id.trim() : '';
      if (!messageId) {
        console.error(`[CompanionInviteEmail] Resend 2xx missing message ID inviteId=${inviteId} body=${bodyText}`);
        return {
          status: 502,
          body: { ok: false, error: 'Resend did not return a confirmed message ID.' }
        };
      }
      console.log(`[CompanionInviteEmail] Delivered via resend inviteId=${inviteId} id=${messageId}`);
      return {
        status: 200,
        body: { ok: true, provider: 'resend', id: messageId }
      };
    }

    console.error(`[CompanionInviteEmail] Resend rejected status=${resendResp.status} body=${bodyText}`);
    return {
      status: 502,
      body: { ok: false, error: `Invitation email delivery rejected by Resend (${resendResp.status}).` }
    };
  }

  if (sendgridKey) {
    const sgResp = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${sendgridKey}`,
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
      console.log(`[CompanionInviteEmail] Delivered via sendgrid inviteId=${inviteId}`);
      return { status: 200, body: { ok: true, provider: 'sendgrid' } };
    }

    const sgErr = await sgResp.text();
    console.error(`[CompanionInviteEmail] SendGrid rejected status=${sgResp.status} body=${sgErr}`);
    return {
      status: 502,
      body: { ok: false, error: `Invitation email delivery rejected by SendGrid (${sgResp.status}).` }
    };
  }

  console.error('[CompanionInviteEmail] Missing RESEND_API_KEY / SENDGRID_API_KEY in worker environment.');
  return {
    status: 503,
    body: { ok: false, error: 'Email service is not configured on this server (missing RESEND_API_KEY).' }
  };
}
