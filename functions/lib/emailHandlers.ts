// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
import firebaseConfig from '../../firebase-applet-config.json';

export interface EmailHandlersEnv {
  RESEND_API_KEY?: string;
  SENDGRID_API_KEY?: string;
  SENDER_EMAIL?: string;
  SENDGRID_FROM_EMAIL?: string;
  FIREBASE_WEB_API_KEY?: string;
  FIREBASE_SERVICE_ACCOUNT_JSON?: string;
  FIREBASE_PROJECT_ID?: string;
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
): Promise<{ uid: string; email: string; displayName?: string } | null> {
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
    users?: Array<{ localId?: string; email?: string; displayName?: string }>;
  } | null;
  const user = data?.users?.[0];
  if (!user?.localId) return null;
  return {
    uid: String(user.localId),
    email: String(user.email || '').trim().toLowerCase(),
    displayName: typeof user.displayName === 'string' && user.displayName.trim() ? user.displayName.trim() : undefined
  };
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const clean = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

let cachedIdentityToolkitToken: { token: string; projectId: string; expiresAtMs: number } | null = null;

async function getIdentityToolkitAccessToken(
  env: EmailHandlersEnv
): Promise<{ token: string; projectId: string } | null> {
  if (!env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    console.error('[VerificationEmail] FIREBASE_SERVICE_ACCOUNT_JSON secret is missing from runtime environment.');
    return null;
  }
  const nowMs = Date.now();
  if (cachedIdentityToolkitToken && cachedIdentityToolkitToken.expiresAtMs - 120_000 > nowMs) {
    return {
      token: cachedIdentityToolkitToken.token,
      projectId: cachedIdentityToolkitToken.projectId
    };
  }

  let sa: { client_email?: string; private_key?: string; project_id?: string };
  try {
    sa = JSON.parse(String(env.FIREBASE_SERVICE_ACCOUNT_JSON));
  } catch (err) {
    console.error('[VerificationEmail] Invalid FIREBASE_SERVICE_ACCOUNT_JSON:', err);
    return null;
  }

  if (!sa.client_email || !sa.private_key) {
    console.error('[VerificationEmail] FIREBASE_SERVICE_ACCOUNT_JSON is missing client_email or private_key.');
    return null;
  }

  const projectId =
    String(env.FIREBASE_PROJECT_ID || sa.project_id || firebaseConfig.projectId || 'gate-ready-prod').trim();
  const iat = Math.floor(nowMs / 1000);
  const exp = iat + 3600;

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: sa.client_email,
      sub: sa.client_email,
      aud: 'https://oauth2.googleapis.com/token',
      scope: 'https://www.googleapis.com/auth/identitytoolkit',
      iat,
      exp
    })
  );
  const signingInput = `${header}.${claim}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(signingInput)
  );
  const jwt = `${signingInput}.${base64UrlEncode(new Uint8Array(sig))}`;

  const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    }).toString()
  });

  if (!tokenResp.ok) {
    console.error('[VerificationEmail] Failed minting Google access token:', await tokenResp.text());
    return null;
  }

  const tokenData = (await tokenResp.json()) as { access_token?: string; expires_in?: number };
  if (!tokenData.access_token) return null;

  cachedIdentityToolkitToken = {
    token: tokenData.access_token,
    projectId,
    expiresAtMs: nowMs + (tokenData.expires_in || 3600) * 1000
  };
  return {
    token: cachedIdentityToolkitToken.token,
    projectId: cachedIdentityToolkitToken.projectId
  };
}

export function buildVerificationEmailContent(params: {
  email: string;
  displayName?: string;
  verificationUrl: string;
  lang: 'en-CA' | 'fr-CA' | 'zh-Hans';
}): { subject: string; text: string; html: string } {
  const isFr = params.lang === 'fr-CA';
  const isZh = params.lang === 'zh-Hans';
  const greetingName = params.displayName || (isFr ? 'voyageur' : isZh ? '旅客' : 'traveler');
  const safeName = escapeHtml(greetingName);
  const safeEmail = escapeHtml(params.email);
  const safeUrl = escapeHtml(params.verificationUrl);

  const subject = isFr
    ? 'Vérifiez votre courriel pour GateReady'
    : isZh
    ? '请验证您的 GateReady 电子邮箱'
    : 'Verify your email for GateReady';

  const text = isFr
    ? [
        `Bonjour ${greetingName},`,
        '',
        'Bienvenue sur GateReady ! Veuillez confirmer votre adresse courriel pour activer pleinement la sauvegarde infonuagique, le partage de voyages et vos alertes de départ.',
        '',
        `Confirmer mon courriel : ${params.verificationUrl}`,
        '',
        `Adresse associée au compte : ${params.email}`,
        'Si vous n’avez pas créé de compte GateReady, vous pouvez ignorer ce message en toute sécurité.',
        '',
        '— L’équipe GateReady (https://gateready.ca)'
      ].join('\n')
    : isZh
    ? [
        `您好 ${greetingName}，`,
        '',
        '欢迎使用 GateReady！请确认您的电子邮箱地址，以便完整启用个人云端同步、行程共享以及出发前电子邮件提醒服务。',
        '',
        `验证电子邮箱：${params.verificationUrl}`,
        '',
        `账户绑定邮箱：${params.email}`,
        '如果您并未注册 GateReady 账户，可安全忽略此邮件。',
        '',
        '— GateReady 团队 (https://gateready.ca/zh/)'
      ].join('\n')
    : [
        `Hi ${greetingName},`,
        '',
        'Welcome to GateReady! Please confirm your email address to verify your account for Cloud Sync, trip sharing, and departure alerts.',
        '',
        `Verify your email: ${params.verificationUrl}`,
        '',
        `Account email: ${params.email}`,
        'If you did not create a GateReady account, you can safely ignore this message.',
        '',
        '— The GateReady Team (https://gateready.ca)'
      ].join('\n');

  const html = isFr
    ? `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;">
        <div style="font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#6d28d9;margin-bottom:8px;">GateReady · Vérification du compte</div>
        <h1 style="font-size:20px;font-weight:800;margin:0 0 12px 0;color:#0f172a;">Vérifiez votre courriel pour GateReady</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 14px 0;color:#334155;">
          Bonjour ${safeName}, merci d’avoir créé un compte GateReady avec l’adresse <strong>${safeEmail}</strong>.
        </p>
        <p style="font-size:14px;line-height:1.6;margin:0 0 20px 0;color:#334155;">
          Cliquez sur le bouton ci-dessous pour confirmer votre adresse courriel et protéger l’accès à vos valises, listes d’emballage et alertes de départ.
        </p>
        <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#6d28d9;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;margin-bottom:18px;">Vérifier mon courriel</a>
        <p style="font-size:12px;line-height:1.5;margin:16px 0 0 0;color:#64748b;">
          Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br />
          <a href="${safeUrl}" style="color:#6d28d9;word-break:break-all;">${safeUrl}</a>
        </p>
        <p style="font-size:11px;line-height:1.5;margin:16px 0 0 0;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:12px;">
          GateReady · Préparez vos bagages selon les règles des transporteurs avant l’embarquement.
        </p>
      </div>`
    : isZh
    ? `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;">
        <div style="font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#6d28d9;margin-bottom:8px;">GateReady · 账户邮箱验证</div>
        <h1 style="font-size:20px;font-weight:800;margin:0 0 12px 0;color:#0f172a;">请验证您的 GateReady 电子邮箱</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 14px 0;color:#334155;">
          您好 ${safeName}，感谢您使用邮箱 <strong>${safeEmail}</strong> 注册 GateReady 账户。
        </p>
        <p style="font-size:14px;line-height:1.6;margin:0 0 20px 0;color:#334155;">
          请点击下方按钮验证您的电子邮箱，以保护您的行李清单、配重数据及出发前电子邮件提醒。
        </p>
        <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#6d28d9;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;margin-bottom:18px;">验证电子邮箱</a>
        <p style="font-size:12px;line-height:1.5;margin:16px 0 0 0;color:#64748b;">
          如果按钮无法点击，请复制以下链接并在浏览器中打开：<br />
          <a href="${safeUrl}" style="color:#6d28d9;word-break:break-all;">${safeUrl}</a>
        </p>
        <p style="font-size:11px;line-height:1.5;margin:16px 0 0 0;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:12px;">
          GateReady · 在出门前核对航司行李限额、尺寸规格与 3-1-1 液体规定。
        </p>
      </div>`
    : `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;">
        <div style="font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#6d28d9;margin-bottom:8px;">GateReady · Account Verification</div>
        <h1 style="font-size:20px;font-weight:800;margin:0 0 12px 0;color:#0f172a;">Verify your email for GateReady</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 14px 0;color:#334155;">
          Hi ${safeName}, thanks for creating your GateReady account with <strong>${safeEmail}</strong>.
        </p>
        <p style="font-size:14px;line-height:1.6;margin:0 0 20px 0;color:#334155;">
          Click the button below to confirm your email address and keep your packing lists, baggage weights, and departure alerts protected.
        </p>
        <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#6d28d9;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;margin-bottom:18px;">Verify Email Address</a>
        <p style="font-size:12px;line-height:1.5;margin:16px 0 0 0;color:#64748b;">
          If the button does not work, copy and paste this link into your browser:<br />
          <a href="${safeUrl}" style="color:#6d28d9;word-break:break-all;">${safeUrl}</a>
        </p>
        <p style="font-size:11px;line-height:1.5;margin:16px 0 0 0;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:12px;">
          GateReady · Gate-check luggage weights, dimensions, and liquids before you fly.
        </p>
      </div>`;

  return { subject, text, html };
}

function buildInviteEmailContent(params: {
  inviteId: string;
  ownerName: string;
  ownerEmail: string;
  inviteeEmail: string;
  lang: 'en-CA' | 'fr-CA' | 'zh-Hans';
}) {
  const isFr = params.lang === 'fr-CA';
  const isZh = params.lang === 'zh-Hans';
  const safeOwnerName = escapeHtml(
    params.ownerName || (isFr ? 'Un voyageur GateReady' : isZh ? '一位 GateReady 旅客' : 'A GateReady traveler')
  );
  const safeOwnerEmail = escapeHtml(params.ownerEmail || '');
  const safeInviteeEmail = escapeHtml(params.inviteeEmail);
  const inviteQuery = `?invite=${encodeURIComponent(params.inviteId)}`;
  const dashboardUrl = isFr
    ? `https://gateready.ca/fr/dashboard/${inviteQuery}`
    : isZh
    ? `https://gateready.ca/zh/dashboard/${inviteQuery}`
    : `https://gateready.ca/dashboard/${inviteQuery}`;

  const subject = isFr
    ? `${params.ownerName || 'Un voyageur'} vous invite à collaborer sur un voyage GateReady`
    : isZh
    ? `${params.ownerName || '一位旅客'} 邀请您在 GateReady 上协作编辑共享行程`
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
    : isZh
    ? [
        `${params.ownerName || '一位旅客'}（${params.ownerEmail || ''}）邀请您在 GateReady 上共享并同步行李箱与行程打包清单。`,
        '',
        `1. 打开邀请链接：${dashboardUrl}`,
        `2. 使用此电子邮箱地址登录或创建免费账户：${params.inviteeEmail}`,
        `3. 在工作台点击“接受邀请”（或打开设置 -> 同行旅伴与家庭共享）即可进入共享行程。`,
        '',
        '接受邀请后，共享行程将立即显示在您的工作台中，行李与物品更改会实时同步。'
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
    : isZh
    ? `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;">
        <div style="font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#6d28d9;margin-bottom:8px;">GateReady · 家庭与旅伴共享同步</div>
        <h1 style="font-size:20px;font-weight:800;margin:0 0 12px 0;color:#0f172a;">您收到一份共享行程邀请</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 14px 0;color:#334155;">
          <strong>${safeOwnerName}</strong>${safeOwnerEmail ? ` (${safeOwnerEmail})` : ''} 邀请您在 GateReady 上共同协作管理行程、行李箱与打包核查清单。
        </p>
        <ol style="font-size:14px;line-height:1.65;color:#334155;padding-left:20px;margin:0 0 18px 0;">
          <li>点击前往您的工作台：<a href="${dashboardUrl}" style="color:#6d28d9;font-weight:700;">gateready.ca/zh/dashboard</a>。</li>
          <li>使用电子邮箱 <strong>${safeInviteeEmail}</strong> 登录（或创建免费账户）。</li>
          <li>在工作台点击<strong>接受邀请</strong>即可同步查看与编辑共享行程。</li>
        </ol>
        <a href="${dashboardUrl}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#6d28d9;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">在 GateReady 中接受邀请</a>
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
  const lang: 'en-CA' | 'fr-CA' | 'zh-Hans' =
    body.lang === 'fr-CA' ? 'fr-CA' : body.lang === 'zh-Hans' ? 'zh-Hans' : 'en-CA';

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

export async function handleSendVerificationEmailRequest(params: {
  env: EmailHandlersEnv;
  body: Record<string, unknown>;
  bearerToken: string | null;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const { env, body, bearerToken } = params;

  if (!bearerToken) {
    return {
      status: 401,
      body: { ok: false, error: 'Authentication required to send verification email.' }
    };
  }

  const apiKey = String(env.FIREBASE_WEB_API_KEY || firebaseConfig.apiKey || '').trim();
  const verified = await verifyFirebaseIdToken(bearerToken, apiKey);
  if (!verified || !verified.email || !isValidEmail(verified.email)) {
    return {
      status: 401,
      body: { ok: false, error: 'Invalid or expired authentication session.' }
    };
  }

  const lang: 'en-CA' | 'fr-CA' | 'zh-Hans' =
    body.lang === 'fr-CA' ? 'fr-CA' : body.lang === 'zh-Hans' ? 'zh-Hans' : 'en-CA';
  const resendKey = typeof env.RESEND_API_KEY === 'string' ? env.RESEND_API_KEY.trim() : '';
  const sendgridKey = typeof env.SENDGRID_API_KEY === 'string' ? env.SENDGRID_API_KEY.trim() : '';

  if (!resendKey && !sendgridKey) {
    console.error('[VerificationEmail] Missing RESEND_API_KEY / SENDGRID_API_KEY in worker environment.');
    return {
      status: 503,
      body: { ok: false, error: 'Email service is not configured on this server (missing RESEND_API_KEY).' }
    };
  }

  const serviceAuth = await getIdentityToolkitAccessToken(env);
  if (!serviceAuth) {
    return {
      status: 503,
      body: {
        ok: false,
        error: 'Verification link generator is not configured on this server (missing FIREBASE_SERVICE_ACCOUNT_JSON).'
      }
    };
  }

  const continueUrl =
    lang === 'fr-CA'
      ? 'https://gateready.ca/fr/dashboard/'
      : lang === 'zh-Hans'
      ? 'https://gateready.ca/zh/dashboard/'
      : 'https://gateready.ca/dashboard/';
  const oobResp = await fetch(
    `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(serviceAuth.projectId)}/accounts:sendOobCode`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceAuth.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        requestType: 'VERIFY_EMAIL',
        email: verified.email,
        returnOobLink: true,
        continueUrl,
        canHandleCodeInApp: false
      })
    }
  );

  const oobRaw = await oobResp.text();
  if (!oobResp.ok) {
    console.error(`[VerificationEmail] Identity Toolkit sendOobCode error status=${oobResp.status} body=${oobRaw}`);
    return {
      status: 502,
      body: { ok: false, error: `Could not generate verification link (${oobResp.status}).` }
    };
  }

  let oobData: { oobLink?: unknown } = {};
  try {
    oobData = JSON.parse(oobRaw);
  } catch {}
  const verificationUrl = typeof oobData?.oobLink === 'string' ? oobData.oobLink.trim() : '';
  if (!verificationUrl) {
    console.error(`[VerificationEmail] Identity Toolkit response missing oobLink body=${oobRaw}`);
    return {
      status: 502,
      body: { ok: false, error: 'Identity service did not return a verification link.' }
    };
  }

  const { subject, text, html } = buildVerificationEmailContent({
    email: verified.email,
    displayName: verified.displayName,
    verificationUrl,
    lang
  });

  const sender = env.SENDER_EMAIL || 'GateReady <alerts@gateready.ca>';
  const sendgridFrom = env.SENDGRID_FROM_EMAIL || 'alerts@gateready.ca';

  if (resendKey) {
    const resendResp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: sender,
        to: [verified.email],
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
      console.log(`[VerificationEmail] Delivered via resend uid=${verified.uid} id=${messageId || 'n/a'}`);
      return {
        status: 200,
        body: { ok: true, provider: 'resend', id: messageId || undefined }
      };
    }

    console.error(`[VerificationEmail] Resend rejected status=${resendResp.status} body=${bodyText}`);
    return {
      status: 502,
      body: { ok: false, error: `Verification email delivery rejected by Resend (${resendResp.status}).` }
    };
  }

  const sgResp = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${sendgridKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: verified.email }] }],
      from: { email: sendgridFrom, name: 'GateReady' },
      subject,
      content: [
        { type: 'text/plain', value: text },
        { type: 'text/html', value: html }
      ]
    })
  });

  if (sgResp.status === 202 || sgResp.ok) {
    console.log(`[VerificationEmail] Delivered via sendgrid uid=${verified.uid}`);
    return { status: 200, body: { ok: true, provider: 'sendgrid' } };
  }

  const sgErr = await sgResp.text();
  console.error(`[VerificationEmail] SendGrid rejected status=${sgResp.status} body=${sgErr}`);
  return {
    status: 502,
    body: { ok: false, error: `Verification email delivery rejected by SendGrid (${sgResp.status}).` }
  };
}
