// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
import firebaseConfig from '../../firebase-applet-config.json';

export type PaidTier = 'SILVER' | 'GOLD' | 'PLATINUM';
export type BillingCycle = 'monthly' | 'yearly';
export type AppLang = 'en-CA' | 'fr-CA' | 'zh-Hans';

export interface StripeWorkerEnv {
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  STRIPE_PRICE_SILVER_MONTHLY?: string;
  STRIPE_PRICE_SILVER_YEARLY?: string;
  STRIPE_PRICE_GOLD_MONTHLY?: string;
  STRIPE_PRICE_GOLD_YEARLY?: string;
  STRIPE_PRICE_PLATINUM_MONTHLY?: string;
  STRIPE_PRICE_PLATINUM_YEARLY?: string;
  DOMAIN?: string;
  APP_URL?: string;
  FIREBASE_SERVICE_ACCOUNT_JSON?: string;
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_WEB_API_KEY?: string;
  [key: string]: unknown;
}

export const STRIPE_API_VERSION = '2026-03-25.dahlia';
const DEFAULT_FIREBASE_PROJECT = firebaseConfig.projectId || 'gate-ready-prod';
const DEFAULT_FIREBASE_API_KEY = firebaseConfig.apiKey || '';

export const STRIPE_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, Stripe-Signature',
  'Content-Type': 'application/json'
};

export const STRIPE_PRICE_ENV_NAMES: Record<PaidTier, Record<BillingCycle, keyof StripeWorkerEnv>> = {
  SILVER: {
    monthly: 'STRIPE_PRICE_SILVER_MONTHLY',
    yearly: 'STRIPE_PRICE_SILVER_YEARLY'
  },
  GOLD: {
    monthly: 'STRIPE_PRICE_GOLD_MONTHLY',
    yearly: 'STRIPE_PRICE_GOLD_YEARLY'
  },
  PLATINUM: {
    monthly: 'STRIPE_PRICE_PLATINUM_MONTHLY',
    yearly: 'STRIPE_PRICE_PLATINUM_YEARLY'
  }
};

export function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: STRIPE_CORS_HEADERS
  });
}

export function normalizePaidTier(raw: unknown, fallback: PaidTier = 'GOLD'): PaidTier {
  const upper = typeof raw === 'string' ? raw.trim().toUpperCase() : '';
  if (upper === 'SILVER' || upper === 'GOLD' || upper === 'PLATINUM') {
    return upper;
  }
  if (upper === 'PRO') {
    return 'PLATINUM';
  }
  return fallback;
}

export function normalizeBillingCycle(raw: unknown, fallback: BillingCycle = 'yearly'): BillingCycle {
  const lower = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (lower === 'monthly' || lower === 'month') return 'monthly';
  if (lower === 'yearly' || lower === 'year' || lower === 'annual') return 'yearly';
  return fallback;
}

export function normalizeAppLang(raw: unknown): AppLang {
  const lower = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (lower === 'fr' || lower === 'fr-ca' || lower.startsWith('fr-')) return 'fr-CA';
  if (lower === 'zh' || lower === 'zh-hans' || lower === 'zh-cn' || lower.startsWith('zh-')) return 'zh-Hans';
  return 'en-CA';
}

export function getStripeSecretKey(env: StripeWorkerEnv): string | null {
  const secret = String(env.STRIPE_SECRET_KEY || '').trim();
  const isPlaceholder =
    secret === 'sk_test_...' ||
    secret === 'sk_live_...' ||
    secret === 'rk_test_...' ||
    secret === 'rk_live_...';
  if (!secret || isPlaceholder || (!secret.startsWith('sk_') && !secret.startsWith('rk_'))) {
    return null;
  }
  return secret;
}

export function getStripeWebhookSecret(env: StripeWorkerEnv): string | null {
  const secret = String(env.STRIPE_WEBHOOK_SECRET || '').trim();
  if (!secret || secret === 'whsec_...') {
    return null;
  }
  return secret;
}

export function resolveStripePriceFromEnv(
  env: StripeWorkerEnv,
  tier: PaidTier,
  cycle: BillingCycle
): { priceId: string | null; envVarName: string } {
  const envVarName = String(STRIPE_PRICE_ENV_NAMES[tier][cycle]);
  const raw = String(env[envVarName] || '').trim();
  if (!raw || raw === 'price_...' || !raw.startsWith('price_')) {
    return { priceId: null, envVarName };
  }
  return { priceId: raw, envVarName };
}

export function resolveTierAndCycleFromPriceId(
  env: StripeWorkerEnv,
  priceId?: string | null
): { tier: PaidTier; cycle: BillingCycle } | null {
  if (!priceId) return null;
  const trimmed = priceId.trim();
  const tiers: PaidTier[] = ['SILVER', 'GOLD', 'PLATINUM'];
  const cycles: BillingCycle[] = ['monthly', 'yearly'];
  for (const tier of tiers) {
    for (const cycle of cycles) {
      const envName = STRIPE_PRICE_ENV_NAMES[tier][cycle];
      const val = String(env[envName] || '').trim();
      if (val && val === trimmed) {
        return { tier, cycle };
      }
    }
  }
  return null;
}

export function resolveAppOrigin(params: {
  env: StripeWorkerEnv;
  requestUrl?: string;
  forwardedProto?: string | null;
  hostHeader?: string | null;
}): string {
  const configured = String(params.env.DOMAIN || params.env.APP_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const isConfiguredLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured);
  const requestIsRemote =
    Boolean(params.hostHeader) && !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(String(params.hostHeader));

  if (
    configured &&
    configured !== 'MY_APP_URL' &&
    /^https?:\/\//i.test(configured) &&
    !(isConfiguredLocal && requestIsRemote)
  ) {
    return configured;
  }
  if (params.hostHeader) {
    const proto = String(params.forwardedProto || '').split(',')[0].trim() || 'https';
    return `${proto}://${params.hostHeader}`;
  }
  if (params.requestUrl) {
    try {
      return new URL(params.requestUrl).origin;
    } catch {
      // Fallback below
    }
  }
  return 'https://gateready.ca';
}

export function extractBearerTokenFromHeaders(getHeader: (name: string) => string | null | undefined): string | null {
  const auth = String(getHeader('authorization') || getHeader('Authorization') || '').trim();
  if (!auth.toLowerCase().startsWith('bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

export async function verifyFirebaseBearerToken(
  idToken: string | null,
  env: StripeWorkerEnv
): Promise<{ uid: string; email: string; displayName?: string } | null> {
  if (!idToken) return null;
  const apiKey = String(env.FIREBASE_WEB_API_KEY || DEFAULT_FIREBASE_API_KEY).trim();
  if (!apiKey) return null;

  try {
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
      email: String(user.email || '').trim(),
      displayName: user.displayName ? String(user.displayName) : undefined
    };
  } catch {
    return null;
  }
}

// --- Stripe REST API Client (fetch-based, 100% Cloudflare Workers & Node compatible) ---

export class StripeApiError extends Error {
  status: number;
  code?: string;
  type?: string;
  param?: string;

  constructor(message: string, status: number, opts?: { code?: string; type?: string; param?: string }) {
    super(message);
    this.name = 'StripeApiError';
    this.status = status;
    this.code = opts?.code;
    this.type = opts?.type;
    this.param = opts?.param;
  }
}

async function stripeRequest<T = any>(params: {
  secretKey: string;
  method: 'GET' | 'POST';
  path: string;
  form?: URLSearchParams;
}): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${params.secretKey}`,
    'Stripe-Version': STRIPE_API_VERSION
  };

  const init: RequestInit = {
    method: params.method,
    headers
  };

  if (params.method === 'POST' && params.form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    init.body = params.form.toString();
  }

  const resp = await fetch(`https://api.stripe.com${params.path}`, init);
  const payload = (await resp.json().catch(() => null)) as any;

  if (!resp.ok) {
    const errObj = payload?.error || {};
    throw new StripeApiError(
      String(errObj.message || `Stripe API error (${resp.status})`),
      resp.status,
      {
        code: typeof errObj.code === 'string' ? errObj.code : undefined,
        type: typeof errObj.type === 'string' ? errObj.type : undefined,
        param: typeof errObj.param === 'string' ? errObj.param : undefined
      }
    );
  }

  return payload as T;
}

// --- Stripe Webhook Signature Verification (Web Crypto HMAC-SHA256) ---

const WEBHOOK_TOLERANCE_SECONDS = 300;

function hexToBytes(hex: string): Uint8Array | null {
  if (!hex || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
    return null;
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  webhookSecret: string
): Promise<{ valid: boolean; reason?: string }> {
  if (!signatureHeader || !webhookSecret) {
    return { valid: false, reason: 'Missing signature header or webhook secret.' };
  }

  const parts = signatureHeader.split(',').map((p) => p.trim());
  let timestampStr = '';
  const v1Signatures: string[] = [];

  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key === 't') timestampStr = val;
    if (key === 'v1' && val) v1Signatures.push(val);
  }

  const timestamp = Number(timestampStr);
  if (!Number.isFinite(timestamp) || timestamp <= 0 || v1Signatures.length === 0) {
    return { valid: false, reason: 'Malformed Stripe-Signature header.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestamp) > WEBHOOK_TOLERANCE_SECONDS) {
    return { valid: false, reason: 'Webhook timestamp outside 5-minute tolerance.' };
  }

  const signedPayload = `${timestampStr}.${rawBody}`;
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(webhookSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const macBuffer = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(signedPayload));
  const expectedBytes = new Uint8Array(macBuffer);

  for (const candidateHex of v1Signatures) {
    const candidateBytes = hexToBytes(candidateHex);
    if (candidateBytes && timingSafeEqualBytes(expectedBytes, candidateBytes)) {
      return { valid: true };
    }
  }

  return { valid: false, reason: 'Signature mismatch.' };
}

// --- Firestore Service Account REST Helpers (Web Crypto RS256) ---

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

let cachedServiceToken: {
  cacheKey: string;
  token: string;
  expiresAtMs: number;
  projectId: string;
} | null = null;

export async function getFirestoreServiceAuth(
  env: StripeWorkerEnv
): Promise<{ token: string; projectId: string } | null> {
  if (!env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return null;
  }

  let sa: { client_email?: string; private_key?: string; project_id?: string };
  try {
    sa = JSON.parse(String(env.FIREBASE_SERVICE_ACCOUNT_JSON));
  } catch (err) {
    console.error('[StripeWorker] Invalid FIREBASE_SERVICE_ACCOUNT_JSON:', err);
    return null;
  }

  if (!sa.client_email || !sa.private_key) {
    console.error('[StripeWorker] FIREBASE_SERVICE_ACCOUNT_JSON missing client_email or private_key.');
    return null;
  }

  const projectId = String(env.FIREBASE_PROJECT_ID || sa.project_id || DEFAULT_FIREBASE_PROJECT).trim();
  const cacheKey = `${sa.client_email}:${projectId}`;
  const nowMs = Date.now();
  if (
    cachedServiceToken &&
    cachedServiceToken.cacheKey === cacheKey &&
    cachedServiceToken.expiresAtMs - 120_000 > nowMs
  ) {
    return { token: cachedServiceToken.token, projectId: cachedServiceToken.projectId };
  }

  const iat = Math.floor(nowMs / 1000);
  const exp = iat + 3600;

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: sa.client_email,
      sub: sa.client_email,
      aud: 'https://oauth2.googleapis.com/token',
      scope: 'https://www.googleapis.com/auth/datastore',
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
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(signingInput));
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
    console.error('[StripeWorker] Failed minting Google access token:', await tokenResp.text());
    return null;
  }

  const tokenData = (await tokenResp.json()) as { access_token?: string; expires_in?: number };
  if (!tokenData.access_token) return null;

  cachedServiceToken = {
    cacheKey,
    token: tokenData.access_token,
    projectId,
    expiresAtMs: nowMs + (tokenData.expires_in || 3600) * 1000
  };
  return { token: cachedServiceToken.token, projectId };
}

function toFirestoreValue(val: unknown): Record<string, unknown> {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((v) => toFirestoreValue(v)) } };
  }
  if (typeof val === 'object') {
    const fields: Record<string, Record<string, unknown>> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(v: any): any {
  if (!v || typeof v !== 'object') return null;
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return Boolean(v.booleanValue);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('stringValue' in v) return String(v.stringValue);
  if ('arrayValue' in v) {
    const arr = Array.isArray(v.arrayValue?.values) ? v.arrayValue.values : [];
    return arr.map((item: any) => fromFirestoreValue(item));
  }
  if ('mapValue' in v) {
    const fields = v.mapValue?.fields || {};
    const out: Record<string, any> = {};
    for (const [k, fv] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(fv);
    }
    return out;
  }
  return null;
}

function isSafeDocId(id: string): boolean {
  return Boolean(id) && id.length <= 200 && /^[a-zA-Z0-9_.\-:]+$/.test(id);
}

async function getFirestoreDoc(
  auth: { token: string; projectId: string },
  docPath: string
): Promise<Record<string, any> | null> {
  const url = `https://firestore.googleapis.com/v1/projects/${auth.projectId}/databases/(default)/documents/${docPath}`;
  const resp = await fetch(url, {
    headers: { Authorization: `Bearer ${auth.token}` }
  });
  if (resp.status === 404) return null;
  if (!resp.ok) {
    throw new Error(`Firestore GET ${docPath} failed (${resp.status}): ${await resp.text()}`);
  }
  const docJson = (await resp.json()) as { fields?: Record<string, any> };
  if (!docJson?.fields) return null;
  return fromFirestoreValue({ mapValue: { fields: docJson.fields } });
}

async function patchFirestoreDoc(
  auth: { token: string; projectId: string },
  docPath: string,
  data: Record<string, unknown>,
  updateMaskFields?: string[]
): Promise<void> {
  const params = new URLSearchParams();
  if (updateMaskFields && updateMaskFields.length > 0) {
    for (const field of updateMaskFields) {
      params.append('updateMask.fieldPaths', field);
    }
  }
  const query = params.toString();
  const url = `https://firestore.googleapis.com/v1/projects/${auth.projectId}/databases/(default)/documents/${docPath}${
    query ? `?${query}` : ''
  }`;
  const fields: Record<string, Record<string, unknown>> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  const resp = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${auth.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ fields })
  });
  if (!resp.ok) {
    throw new Error(`Firestore PATCH ${docPath} failed (${resp.status}): ${await resp.text()}`);
  }
}

async function createFirestoreDocIfAbsent(
  auth: { token: string; projectId: string },
  collectionPath: string,
  docId: string,
  data: Record<string, unknown>
): Promise<'created' | 'already_exists'> {
  const url = `https://firestore.googleapis.com/v1/projects/${auth.projectId}/databases/(default)/documents/${collectionPath}?documentId=${encodeURIComponent(
    docId
  )}`;
  const fields: Record<string, Record<string, unknown>> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${auth.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ fields })
  });
  if (resp.status === 409) {
    return 'already_exists';
  }
  if (!resp.ok) {
    throw new Error(`Firestore CREATE ${collectionPath}/${docId} failed (${resp.status}): ${await resp.text()}`);
  }
  return 'created';
}

async function deleteFirestoreDoc(
  auth: { token: string; projectId: string },
  docPath: string
): Promise<void> {
  const url = `https://firestore.googleapis.com/v1/projects/${auth.projectId}/databases/(default)/documents/${docPath}`;
  await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${auth.token}` }
  }).catch(() => {});
}

async function findUidByEmailInFirestore(
  auth: { token: string; projectId: string },
  email: string
): Promise<string | null> {
  const lower = email.trim().toLowerCase();
  if (!lower) return null;
  const url = `https://firestore.googleapis.com/v1/projects/${auth.projectId}/databases/(default)/documents:runQuery`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${auth.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'users' }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'emailLower' },
            op: 'EQUAL',
            value: { stringValue: lower }
          }
        },
        limit: 1
      }
    })
  });
  if (!resp.ok) return null;
  const rows = (await resp.json().catch(() => null)) as Array<{ document?: { name?: string } }> | null;
  const docName = rows?.[0]?.document?.name;
  if (!docName) return null;
  const parts = docName.split('/');
  return parts[parts.length - 1] || null;
}

// --- Endpoint Business Handlers ---

export async function handleCreateCheckoutSession(params: {
  env: StripeWorkerEnv;
  body: Record<string, unknown>;
  origin: string;
  bearerToken: string | null;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const { env, body, origin, bearerToken } = params;

  const secretKey = getStripeSecretKey(env);
  if (!secretKey) {
    return {
      status: 503,
      body: { error: 'Stripe is not configured on the server (missing STRIPE_SECRET_KEY).' }
    };
  }

  const verifiedUser = await verifyFirebaseBearerToken(bearerToken, env);
  if (!verifiedUser) {
    return {
      status: 401,
      body: { error: 'Please sign in to your GateReady account before starting checkout.' }
    };
  }

  const tier = normalizePaidTier(body.tier, 'GOLD');
  const cycle = normalizeBillingCycle(body.cycle, 'yearly');
  const lang = normalizeAppLang(body.lang);

  const { priceId, envVarName } = resolveStripePriceFromEnv(env, tier, cycle);
  if (!priceId) {
    return {
      status: 503,
      body: {
        error: `Stripe price is not configured for ${tier} (${cycle}). Expected environment variable ${envVarName}.`
      }
    };
  }

  const langPrefix = lang === 'fr-CA' ? '/fr' : lang === 'zh-Hans' ? '/zh' : '';
  const successUrl = `${origin}${langPrefix}/return/?session_id={CHECKOUT_SESSION_ID}&tier=${tier}&cycle=${cycle}`;
  const cancelUrl = `${origin}${langPrefix}/pricing/`;

  // Check if user already has a persisted Stripe Customer ID on file
  let existingCustomerId: string | null = null;
  try {
    const fsAuth = await getFirestoreServiceAuth(env);
    if (fsAuth && isSafeDocId(verifiedUser.uid)) {
      const billingDoc = await getFirestoreDoc(fsAuth, `users/${verifiedUser.uid}/billing/stripe`);
      if (typeof billingDoc?.stripeCustomerId === 'string' && billingDoc.stripeCustomerId.startsWith('cus_')) {
        existingCustomerId = billingDoc.stripeCustomerId;
      }
    }
  } catch (err) {
    console.warn('[StripeCheckout] Optional customer lookup skipped:', err);
  }

  const buildSessionParams = (customerId: string | null, forceCad = true): URLSearchParams => {
    const form = new URLSearchParams();
    form.set('mode', 'subscription');
    form.set('ui_mode', 'hosted_page');
    form.set('line_items[0][price]', priceId);
    form.set('line_items[0][quantity]', '1');
    form.set('success_url', successUrl);
    form.set('cancel_url', cancelUrl);
    form.set('locale', lang === 'fr-CA' ? 'fr-CA' : lang === 'zh-Hans' ? 'zh' : 'en');
    form.set('client_reference_id', verifiedUser.uid);

    if (forceCad) {
      form.set('currency', 'cad');
      form.set('adaptive_pricing[enabled]', 'false');
    }

    form.set('metadata[uid]', verifiedUser.uid);
    form.set('metadata[tier]', tier);
    form.set('metadata[cycle]', cycle);
    form.set('metadata[lang]', lang);

    form.set('subscription_data[metadata][uid]', verifiedUser.uid);
    form.set('subscription_data[metadata][tier]', tier);
    form.set('subscription_data[metadata][cycle]', cycle);
    form.set('subscription_data[metadata][lang]', lang);

    if (customerId) {
      form.set('customer', customerId);
    } else if (verifiedUser.email) {
      form.set('customer_email', verifiedUser.email);
    }
    return form;
  };

  const createSessionWithFallback = async (customerId: string | null): Promise<any> => {
    try {
      return await stripeRequest({
        secretKey,
        method: 'POST',
        path: '/v1/checkout/sessions',
        form: buildSessionParams(customerId, true)
      });
    } catch (cadErr) {
      if (
        cadErr instanceof StripeApiError &&
        /currency|adaptive_pricing/i.test(`${cadErr.param || ''} ${cadErr.message}`)
      ) {
        console.warn(
          `[StripeCheckout] Price ${priceId} rejected currency=cad / adaptive_pricing[enabled]=false (${cadErr.message}); retrying with Dashboard Price default currency. Ensure CAD currency is enabled on the Stripe Dashboard Price SKU.`
        );
        return await stripeRequest({
          secretKey,
          method: 'POST',
          path: '/v1/checkout/sessions',
          form: buildSessionParams(customerId, false)
        });
      }
      throw cadErr;
    }
  };

  try {
    let session: any;
    try {
      session = await createSessionWithFallback(existingCustomerId);
    } catch (firstErr) {
      if (
        existingCustomerId &&
        firstErr instanceof StripeApiError &&
        (firstErr.code === 'resource_missing' || /no such customer/i.test(firstErr.message))
      ) {
        session = await createSessionWithFallback(null);
      } else {
        throw firstErr;
      }
    }

    if (!session?.url) {
      return {
        status: 502,
        body: { error: 'Stripe Checkout session did not return a redirect URL.' }
      };
    }

    console.log(
      JSON.stringify({
        event: 'checkout_session_created',
        sessionId: session.id,
        uid: verifiedUser.uid,
        tier,
        cycle,
        lang,
        currency: 'cad'
      })
    );

    return {
      status: 200,
      body: {
        id: session.id,
        url: session.url,
        currency: 'cad'
      }
    };
  } catch (err: any) {
    if (err instanceof StripeApiError) {
      console.warn(`[StripeCheckout] Stripe API rejected request (${err.status}): ${err.message}`);
      return {
        status: err.status >= 400 && err.status < 500 ? 400 : 502,
        body: { error: err.message }
      };
    }
    console.error('[StripeCheckout] Unexpected error:', err);
    return {
      status: 500,
      body: { error: err?.message || 'Unable to create Stripe checkout session.' }
    };
  }
}

export async function handleCheckoutSessionStatus(params: {
  env: StripeWorkerEnv;
  sessionId: string;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const { env, sessionId } = params;
  const secretKey = getStripeSecretKey(env);
  if (!secretKey) {
    return { status: 503, body: { error: 'Stripe is not configured on the server.' } };
  }

  const trimmed = sessionId.trim();
  if (!trimmed || !trimmed.startsWith('cs_') || trimmed.length > 200) {
    return { status: 400, body: { error: 'A valid Stripe Checkout session_id is required.' } };
  }

  try {
    const session = await stripeRequest<any>({
      secretKey,
      method: 'GET',
      path: `/v1/checkout/sessions/${encodeURIComponent(trimmed)}`
    });

    const tier = normalizePaidTier(session?.metadata?.tier, 'GOLD');
    const cycle = normalizeBillingCycle(session?.metadata?.cycle, 'yearly');

    return {
      status: 200,
      body: {
        status: session.status ?? null,
        payment_status: session.payment_status ?? null,
        tier,
        cycle,
        customer_email: session.customer_details?.email || session.customer_email || null,
        currency: session.currency || 'cad'
      }
    };
  } catch (err: any) {
    if (err instanceof StripeApiError) {
      return {
        status: err.status >= 400 && err.status < 500 ? 400 : 502,
        body: { error: err.message }
      };
    }
    return {
      status: 500,
      body: { error: err?.message || 'Unable to verify Stripe checkout session.' }
    };
  }
}

async function resolveStripeCustomerIdForUser(params: {
  env: StripeWorkerEnv;
  secretKey: string;
  user: { uid: string; email: string };
}): Promise<string | null> {
  const { env, secretKey, user } = params;

  // 1. Check persisted Firestore billing document first
  try {
    const fsAuth = await getFirestoreServiceAuth(env);
    if (fsAuth && isSafeDocId(user.uid)) {
      const billingDoc = await getFirestoreDoc(fsAuth, `users/${user.uid}/billing/stripe`);
      const storedCid = typeof billingDoc?.stripeCustomerId === 'string' ? billingDoc.stripeCustomerId.trim() : '';
      if (storedCid.startsWith('cus_')) {
        try {
          const customer = await stripeRequest<any>({
            secretKey,
            method: 'GET',
            path: `/v1/customers/${encodeURIComponent(storedCid)}`
          });
          if (customer && !customer.deleted) {
            return customer.id;
          }
        } catch {
          // Fall through to Stripe search
        }
      }
    }
  } catch (err) {
    console.warn('[StripePortal] Firestore billing lookup warning:', err);
  }

  // 2. Search Stripe Customers by metadata['uid']
  try {
    const escapedUid = user.uid.replace(/[^a-zA-Z0-9_-]/g, '');
    if (escapedUid) {
      const searchResp = await stripeRequest<{ data?: any[] }>({
        secretKey,
        method: 'GET',
        path: `/v1/customers/search?query=${encodeURIComponent(`metadata['uid']:'${escapedUid}'`)}`
      });
      const match = searchResp?.data?.find((c) => c?.id && !c.deleted);
      if (match?.id) return String(match.id);
    }
  } catch (err) {
    console.warn('[StripePortal] Customer metadata search warning:', err);
  }

  // 3. Fallback search by verified email
  if (user.email) {
    try {
      const listResp = await stripeRequest<{ data?: any[] }>({
        secretKey,
        method: 'GET',
        path: `/v1/customers?email=${encodeURIComponent(user.email)}&limit=10`
      });
      const customers = (listResp?.data || []).filter((c) => c?.id && !c.deleted);
      if (customers.length > 0) {
        const uidMatched = customers.find((c) => c?.metadata?.uid === user.uid);
        return String((uidMatched || customers[0]).id);
      }
    } catch (err) {
      console.warn('[StripePortal] Customer email search warning:', err);
    }
  }

  return null;
}

export async function handleCreatePortalSession(params: {
  env: StripeWorkerEnv;
  body: Record<string, unknown>;
  origin: string;
  bearerToken: string | null;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const { env, body, origin, bearerToken } = params;

  const secretKey = getStripeSecretKey(env);
  if (!secretKey) {
    return { status: 503, body: { error: 'Stripe is not configured on the server.' } };
  }

  const verifiedUser = await verifyFirebaseBearerToken(bearerToken, env);
  if (!verifiedUser) {
    return { status: 401, body: { error: 'Authentication required to manage your subscription.' } };
  }

  const lang = normalizeAppLang(body.lang);
  const langPrefix = lang === 'fr-CA' ? '/fr' : lang === 'zh-Hans' ? '/zh' : '';

  const rawReturnPath = typeof body.returnPath === 'string' ? body.returnPath.trim() : '';
  const normalizedReturnPath =
    rawReturnPath.startsWith('/') && !rawReturnPath.startsWith('//')
      ? (rawReturnPath === '/' || rawReturnPath.includes('?') || rawReturnPath.endsWith('/')
          ? rawReturnPath
          : `${rawReturnPath}/`)
      : `${langPrefix}/dashboard/`;
  const returnUrl = `${origin}${normalizedReturnPath}`;

  const customerId = await resolveStripeCustomerIdForUser({
    env,
    secretKey,
    user: verifiedUser
  });

  if (!customerId) {
    return {
      status: 404,
      body: {
        code: 'NO_STRIPE_CUSTOMER',
        error: 'No Stripe billing customer record was found for this account.'
      }
    };
  }

  try {
    const form = new URLSearchParams();
    form.set('customer', customerId);
    form.set('return_url', returnUrl);
    form.set('locale', lang === 'fr-CA' ? 'fr-CA' : lang === 'zh-Hans' ? 'zh' : 'en');

    const portalSession = await stripeRequest<{ id?: string; url?: string }>({
      secretKey,
      method: 'POST',
      path: '/v1/billing_portal/sessions',
      form
    });

    if (!portalSession?.url) {
      return { status: 502, body: { error: 'Stripe Billing Portal did not return a session URL.' } };
    }

    return {
      status: 200,
      body: {
        id: portalSession.id,
        url: portalSession.url
      }
    };
  } catch (err: any) {
    if (err instanceof StripeApiError) {
      return {
        status: err.status >= 400 && err.status < 500 ? 400 : 502,
        body: { error: err.message }
      };
    }
    return {
      status: 500,
      body: { error: err?.message || 'Unable to create Stripe Customer Portal session.' }
    };
  }
}

// --- Webhook Event Processing (Idempotent & Audited) ---

function getCompanionCapForTier(tier: PaidTier | 'FREE'): 'PLATINUM' | 'GOLD' | 'NONE' {
  if (tier === 'PLATINUM') return 'PLATINUM';
  if (tier === 'GOLD') return 'GOLD';
  return 'NONE';
}

function getPeriodEndIso(subscription: any, cycleFallback: BillingCycle): string {
  const itemPeriodEnd = Number(subscription?.items?.data?.[0]?.current_period_end);
  const topPeriodEnd = Number(subscription?.current_period_end);
  const tsSec = Number.isFinite(itemPeriodEnd) && itemPeriodEnd > 0
    ? itemPeriodEnd
    : Number.isFinite(topPeriodEnd) && topPeriodEnd > 0
      ? topPeriodEnd
      : 0;

  if (tsSec > 0) {
    return new Date(tsSec * 1000).toISOString();
  }
  const fallbackDate = new Date();
  if (cycleFallback === 'yearly') fallbackDate.setFullYear(fallbackDate.getFullYear() + 1);
  else fallbackDate.setMonth(fallbackDate.getMonth() + 1);
  return fallbackDate.toISOString();
}

async function resolveUidFromStripeIdentifiers(params: {
  env: StripeWorkerEnv;
  fsAuth: { token: string; projectId: string };
  secretKey: string;
  explicitUid?: string | null;
  customerId?: string | null;
  subscription?: any;
  emailHint?: string | null;
}): Promise<string | null> {
  const { env, fsAuth, secretKey, explicitUid, customerId, subscription, emailHint } = params;

  const candidates = [explicitUid, subscription?.metadata?.uid];
  for (const cand of candidates) {
    if (typeof cand === 'string' && cand.trim() && isSafeDocId(cand.trim())) {
      return cand.trim();
    }
  }

  if (customerId && isSafeDocId(customerId)) {
    const idxDoc = await getFirestoreDoc(fsAuth, `stripe_customers/${customerId}`);
    if (typeof idxDoc?.uid === 'string' && isSafeDocId(idxDoc.uid)) {
      return idxDoc.uid;
    }

    try {
      const cust = await stripeRequest<any>({
        secretKey,
        method: 'GET',
        path: `/v1/customers/${encodeURIComponent(customerId)}`
      });
      if (typeof cust?.metadata?.uid === 'string' && isSafeDocId(cust.metadata.uid)) {
        return cust.metadata.uid.trim();
      }
      if (typeof cust?.email === 'string' && cust.email.includes('@')) {
        const foundUid = await findUidByEmailInFirestore(fsAuth, cust.email);
        if (foundUid) return foundUid;
      }
    } catch {
      // Continue to emailHint fallback
    }
  }

  if (emailHint && emailHint.includes('@')) {
    const foundUid = await findUidByEmailInFirestore(fsAuth, emailHint);
    if (foundUid) return foundUid;
  }

  // Write UID onto customer metadata if we retrieved email/customer separately
  void env;
  return null;
}

async function grantSubscriptionInFirestore(params: {
  fsAuth: { token: string; projectId: string };
  uid: string;
  tier: PaidTier;
  cycle: BillingCycle;
  expiresAtIso: string;
  customerId: string | null;
  subscriptionId: string | null;
  subscriptionStatus: string;
  priceId: string | null;
  cancelAtPeriodEnd: boolean;
  email?: string | null;
  eventId: string;
  eventType: string;
}) {
  const nowIso = new Date().toISOString();
  const cap = getCompanionCapForTier(params.tier);

  await patchFirestoreDoc(
    params.fsAuth,
    `users/${params.uid}`,
    {
      subscriptionTier: params.tier,
      companionCap: cap,
      subscriptionBillingCycle: params.cycle,
      isSubscribed: true,
      isMasterKey: false,
      subscriptionExpiresAt: params.expiresAtIso,
      updatedAt: nowIso
    },
    [
      'subscriptionTier',
      'companionCap',
      'subscriptionBillingCycle',
      'isSubscribed',
      'isMasterKey',
      'subscriptionExpiresAt',
      'updatedAt'
    ]
  );

  await patchFirestoreDoc(params.fsAuth, `users/${params.uid}/billing/stripe`, {
    uid: params.uid,
    stripeCustomerId: params.customerId,
    stripeSubscriptionId: params.subscriptionId,
    stripeSubscriptionStatus: params.subscriptionStatus,
    tier: params.tier,
    cycle: params.cycle,
    priceId: params.priceId,
    currentPeriodEnd: params.expiresAtIso,
    cancelAtPeriodEnd: params.cancelAtPeriodEnd,
    lastEventId: params.eventId,
    lastEventType: params.eventType,
    updatedAt: nowIso
  });

  if (params.customerId && isSafeDocId(params.customerId)) {
    await patchFirestoreDoc(params.fsAuth, `stripe_customers/${params.customerId}`, {
      uid: params.uid,
      customerId: params.customerId,
      subscriptionId: params.subscriptionId,
      email: params.email || null,
      updatedAt: nowIso
    });
  }
}

async function revokeSubscriptionInFirestore(params: {
  fsAuth: { token: string; projectId: string };
  uid: string;
  customerId: string | null;
  subscriptionId: string | null;
  subscriptionStatus: string;
  eventId: string;
  eventType: string;
}) {
  const nowIso = new Date().toISOString();

  await patchFirestoreDoc(
    params.fsAuth,
    `users/${params.uid}`,
    {
      subscriptionTier: 'FREE',
      companionCap: 'NONE',
      isSubscribed: false,
      isMasterKey: false,
      subscriptionExpiresAt: null,
      updatedAt: nowIso
    },
    [
      'subscriptionTier',
      'companionCap',
      'isSubscribed',
      'isMasterKey',
      'subscriptionExpiresAt',
      'updatedAt'
    ]
  );

  await patchFirestoreDoc(params.fsAuth, `users/${params.uid}/billing/stripe`, {
    uid: params.uid,
    stripeCustomerId: params.customerId,
    stripeSubscriptionId: params.subscriptionId,
    stripeSubscriptionStatus: params.subscriptionStatus,
    tier: 'FREE',
    cancelAtPeriodEnd: false,
    lastEventId: params.eventId,
    lastEventType: params.eventType,
    updatedAt: nowIso
  });
}

export async function handleStripeWebhookRequest(params: {
  env: StripeWorkerEnv;
  rawBody: string;
  signatureHeader: string | null;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const { env, rawBody, signatureHeader } = params;

  const secretKey = getStripeSecretKey(env);
  if (!secretKey) {
    console.error('[StripeWebhook] Rejected: missing STRIPE_SECRET_KEY.');
    return { status: 503, body: { error: 'Stripe secret key is not configured.' } };
  }

  const webhookSecret = getStripeWebhookSecret(env);
  if (!webhookSecret) {
    console.error('[StripeWebhook] Rejected: missing STRIPE_WEBHOOK_SECRET.');
    return { status: 503, body: { error: 'Stripe webhook secret is not configured.' } };
  }

  if (!signatureHeader) {
    console.warn('[StripeWebhook] Rejected: missing Stripe-Signature header.');
    return { status: 400, body: { error: 'Missing Stripe-Signature header.' } };
  }

  const sigCheck = await verifyStripeWebhookSignature(rawBody, signatureHeader, webhookSecret);
  if (!sigCheck.valid) {
    console.warn('[StripeWebhook] Signature verification failed:', sigCheck.reason);
    return { status: 400, body: { error: `Webhook signature verification failed: ${sigCheck.reason}` } };
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return { status: 400, body: { error: 'Invalid JSON webhook payload.' } };
  }

  const eventId = typeof event?.id === 'string' ? event.id.trim() : '';
  const eventType = typeof event?.type === 'string' ? event.type.trim() : '';
  if (!eventId || !eventType || !isSafeDocId(eventId)) {
    return { status: 400, body: { error: 'Malformed Stripe event payload.' } };
  }

  console.log(JSON.stringify({ stage: 'received', eventId, eventType }));

  const fsAuth = await getFirestoreServiceAuth(env);
  if (!fsAuth) {
    console.error(
      JSON.stringify({
        stage: 'error',
        eventId,
        eventType,
        outcome: 'missing_firebase_service_account',
        message: 'FIREBASE_SERVICE_ACCOUNT_JSON is required on the worker to fulfill Stripe webhooks.'
      })
    );
    return {
      status: 500,
      body: { error: 'Webhook persistence is not configured (missing FIREBASE_SERVICE_ACCOUNT_JSON).' }
    };
  }

  // Idempotency claim: atomic POST ?documentId=<eventId>
  const claim = await createFirestoreDocIfAbsent(fsAuth, 'stripe_webhook_events', eventId, {
    eventId,
    type: eventType,
    status: 'processing',
    receivedAt: new Date().toISOString()
  });

  if (claim === 'already_exists') {
    const existing = await getFirestoreDoc(fsAuth, `stripe_webhook_events/${eventId}`);
    if (existing?.status && existing.status !== 'failed') {
      console.log(
        JSON.stringify({
          stage: 'completed',
          eventId,
          eventType,
          outcome: 'duplicate_skipped',
          previousOutcome: existing.outcome || existing.status
        })
      );
      return { status: 200, body: { received: true, duplicate: true, outcome: 'duplicate_skipped' } };
    }
  }

  let outcome = 'ignored_unhandled_type';
  let resolvedUid: string | null = null;
  let customerId: string | null = null;
  let subscriptionId: string | null = null;

  try {
    switch (eventType) {
      case 'checkout.session.completed': {
        const session = event.data?.object || {};
        customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id || null;
        subscriptionId =
          typeof session.subscription === 'string' ? session.subscription : session.subscription?.id || null;

        let subObj: any = null;
        if (subscriptionId) {
          subObj = await stripeRequest<any>({
            secretKey,
            method: 'GET',
            path: `/v1/subscriptions/${encodeURIComponent(subscriptionId)}`
          }).catch(() => null);
        }

        const priceId = subObj?.items?.data?.[0]?.price?.id || null;
        const resolvedFromPrice = resolveTierAndCycleFromPriceId(env, priceId);
        const tier = resolvedFromPrice?.tier ?? normalizePaidTier(session.metadata?.tier || subObj?.metadata?.tier, 'GOLD');
        const cycle =
          resolvedFromPrice?.cycle ?? normalizeBillingCycle(session.metadata?.cycle || subObj?.metadata?.cycle, 'yearly');

        resolvedUid = await resolveUidFromStripeIdentifiers({
          env,
          fsAuth,
          secretKey,
          explicitUid: session.client_reference_id || session.metadata?.uid || null,
          customerId,
          subscription: subObj,
          emailHint: session.customer_details?.email || session.customer_email || null
        });

        const isPaid =
          session.payment_status === 'paid' ||
          session.payment_status === 'no_payment_required' ||
          subObj?.status === 'active' ||
          subObj?.status === 'trialing';

        if (!resolvedUid) {
          outcome = 'unmapped_user';
          break;
        }

        if (!isPaid) {
          outcome = `awaiting_payment_${String(session.payment_status || 'unknown')}`;
          break;
        }

        const expiresAtIso = getPeriodEndIso(subObj, cycle);
        await grantSubscriptionInFirestore({
          fsAuth,
          uid: resolvedUid,
          tier,
          cycle,
          expiresAtIso,
          customerId,
          subscriptionId,
          subscriptionStatus: String(subObj?.status || 'active'),
          priceId,
          cancelAtPeriodEnd: Boolean(subObj?.cancel_at_period_end),
          email: session.customer_details?.email || session.customer_email || null,
          eventId,
          eventType
        });

        // Stamp customer metadata with uid so future billing events always carry uid
        if (customerId) {
          const custMeta = new URLSearchParams();
          custMeta.set('metadata[uid]', resolvedUid);
          await stripeRequest({
            secretKey,
            method: 'POST',
            path: `/v1/customers/${encodeURIComponent(customerId)}`,
            form: custMeta
          }).catch(() => {});
        }

        outcome = `granted_${tier}_${cycle}`;
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data?.object || {};
        subscriptionId = typeof subscription.id === 'string' ? subscription.id : null;
        customerId =
          typeof subscription.customer === 'string' ? subscription.customer : subscription.customer?.id || null;

        resolvedUid = await resolveUidFromStripeIdentifiers({
          env,
          fsAuth,
          secretKey,
          customerId,
          subscription
        });

        if (!resolvedUid) {
          outcome = 'unmapped_user';
          break;
        }

        const status = String(subscription.status || '').toLowerCase();
        const priceId = subscription.items?.data?.[0]?.price?.id || null;
        const resolvedFromPrice = resolveTierAndCycleFromPriceId(env, priceId);
        const tier = resolvedFromPrice?.tier ?? normalizePaidTier(subscription.metadata?.tier, 'GOLD');
        const cycle = resolvedFromPrice?.cycle ?? normalizeBillingCycle(subscription.metadata?.cycle, 'yearly');

        if (status === 'active' || status === 'trialing') {
          const expiresAtIso = getPeriodEndIso(subscription, cycle);
          await grantSubscriptionInFirestore({
            fsAuth,
            uid: resolvedUid,
            tier,
            cycle,
            expiresAtIso,
            customerId,
            subscriptionId,
            subscriptionStatus: status,
            priceId,
            cancelAtPeriodEnd: Boolean(subscription.cancel_at_period_end),
            eventId,
            eventType
          });
          outcome = `synced_${tier}_${cycle}_${status}`;
        } else if (status === 'canceled' || status === 'unpaid' || status === 'incomplete_expired') {
          await revokeSubscriptionInFirestore({
            fsAuth,
            uid: resolvedUid,
            customerId,
            subscriptionId,
            subscriptionStatus: status,
            eventId,
            eventType
          });
          outcome = `revoked_status_${status}`;
        } else {
          // past_due / paused / incomplete — persist billing status without silent drop
          await patchFirestoreDoc(fsAuth, `users/${resolvedUid}/billing/stripe`, {
            uid: resolvedUid,
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscriptionId,
            stripeSubscriptionStatus: status || 'unknown',
            cancelAtPeriodEnd: Boolean(subscription.cancel_at_period_end),
            lastEventId: eventId,
            lastEventType: eventType,
            updatedAt: new Date().toISOString()
          });
          outcome = `recorded_status_${status}`;
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data?.object || {};
        subscriptionId = typeof subscription.id === 'string' ? subscription.id : null;
        customerId =
          typeof subscription.customer === 'string' ? subscription.customer : subscription.customer?.id || null;

        resolvedUid = await resolveUidFromStripeIdentifiers({
          env,
          fsAuth,
          secretKey,
          customerId,
          subscription
        });

        if (!resolvedUid) {
          outcome = 'unmapped_user';
          break;
        }

        await revokeSubscriptionInFirestore({
          fsAuth,
          uid: resolvedUid,
          customerId,
          subscriptionId,
          subscriptionStatus: String(subscription.status || 'canceled'),
          eventId,
          eventType
        });
        outcome = 'revoked_subscription_deleted';
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data?.object || {};
        customerId = typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id || null;
        const parentSub = invoice.parent?.subscription_details?.subscription;
        const rawSub = invoice.subscription || parentSub;
        subscriptionId = typeof rawSub === 'string' ? rawSub : rawSub?.id || null;

        let subObj: any = null;
        if (subscriptionId) {
          subObj = await stripeRequest<any>({
            secretKey,
            method: 'GET',
            path: `/v1/subscriptions/${encodeURIComponent(subscriptionId)}`
          }).catch(() => null);
        }

        resolvedUid = await resolveUidFromStripeIdentifiers({
          env,
          fsAuth,
          secretKey,
          customerId,
          subscription: subObj,
          emailHint: invoice.customer_email || null
        });

        if (!resolvedUid) {
          outcome = 'unmapped_user';
          break;
        }

        const subStatus = String(subObj?.status || 'past_due').toLowerCase();
        const noMoreRetries = invoice.next_payment_attempt === null;
        const shouldRevoke = subStatus === 'canceled' || subStatus === 'unpaid' || noMoreRetries;

        if (shouldRevoke) {
          await revokeSubscriptionInFirestore({
            fsAuth,
            uid: resolvedUid,
            customerId,
            subscriptionId,
            subscriptionStatus: noMoreRetries && subStatus === 'past_due' ? 'past_due_unpaid' : subStatus,
            eventId,
            eventType
          });
          outcome = `revoked_payment_failed_${subStatus}`;
        } else {
          await patchFirestoreDoc(fsAuth, `users/${resolvedUid}/billing/stripe`, {
            uid: resolvedUid,
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscriptionId,
            stripeSubscriptionStatus: subStatus || 'past_due',
            lastPaymentFailedAt: new Date().toISOString(),
            lastEventId: eventId,
            lastEventType: eventType,
            updatedAt: new Date().toISOString()
          });
          outcome = `marked_past_due_${subStatus}`;
        }
        break;
      }

      default:
        outcome = 'ignored_unsubscribed_event';
        break;
    }

    await patchFirestoreDoc(fsAuth, `stripe_webhook_events/${eventId}`, {
      eventId,
      type: eventType,
      status: 'processed',
      outcome,
      uid: resolvedUid,
      customerId,
      subscriptionId,
      processedAt: new Date().toISOString()
    });

    console.log(
      JSON.stringify({
        stage: 'completed',
        eventId,
        eventType,
        uid: resolvedUid,
        customerId,
        subscriptionId,
        outcome
      })
    );

    return {
      status: 200,
      body: { received: true, eventId, type: eventType, outcome }
    };
  } catch (err: any) {
    const errMessage = err instanceof Error ? err.message : String(err || 'Webhook processing error');
    console.error(
      JSON.stringify({
        stage: 'failed',
        eventId,
        eventType,
        uid: resolvedUid,
        customerId,
        subscriptionId,
        error: errMessage
      })
    );

    await patchFirestoreDoc(fsAuth, `stripe_webhook_events/${eventId}`, {
      eventId,
      type: eventType,
      status: 'failed',
      outcome: 'error',
      error: errMessage.slice(0, 500),
      updatedAt: new Date().toISOString()
    }).catch(async () => {
      await deleteFirestoreDoc(fsAuth, `stripe_webhook_events/${eventId}`);
    });

    return {
      status: 500,
      body: { error: 'Webhook handler failed.' }
    };
  }
}
