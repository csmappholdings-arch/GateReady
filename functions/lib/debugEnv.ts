export const DEBUG_ENV_EXPECTED_KEYS = [
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'STRIPE_PRICE_SILVER_MONTHLY',
  'STRIPE_PRICE_SILVER_YEARLY',
  'STRIPE_PRICE_GOLD_MONTHLY',
  'STRIPE_PRICE_GOLD_YEARLY',
  'STRIPE_PRICE_PLATINUM_MONTHLY',
  'STRIPE_PRICE_PLATINUM_YEARLY',
  'RESEND_API_KEY',
  'FIREBASE_SERVICE_ACCOUNT_JSON',
  'DEPARTURE_ALERTS_KV'
] as const;

export const DEBUG_ENV_OPTIONAL_KEYS = [
  'DEPARTURE_ALERTS_CRON_SECRET',
  'SENDGRID_API_KEY',
  'DOMAIN',
  'APP_URL',
  'FIREBASE_PROJECT_ID',
  'ASSETS'
] as const;

function timingSafeStringEqual(a: string, b: string): boolean {
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i++) {
    const ba = i < aBytes.length ? aBytes[i] : 0;
    const bb = i < bBytes.length ? bBytes[i] : 0;
    diff |= ba ^ bb;
  }
  return diff === 0;
}

function hasConfiguredBinding(rawEnv: Record<string, unknown>, key: string): boolean {
  const val = rawEnv[key];
  if (typeof val === 'string') {
    return val.trim().length > 0;
  }
  return Boolean(val);
}

function hasKeyPresent(rawEnv: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(rawEnv, key) || key in rawEnv;
}

export function handleDebugEnvRequest(params: {
  env: unknown;
  cronSecretHeader?: string | null;
  bearerToken?: string | null;
}): { status: number; body: Record<string, unknown> } {
  const rawEnv: Record<string, unknown> =
    params.env && typeof params.env === 'object' ? (params.env as Record<string, unknown>) : {};

  const configuredCronSecret =
    typeof rawEnv.DEPARTURE_ALERTS_CRON_SECRET === 'string'
      ? rawEnv.DEPARTURE_ALERTS_CRON_SECRET.trim()
      : '';

  if (configuredCronSecret) {
    const candidate = (params.cronSecretHeader || params.bearerToken || '').trim();
    if (!candidate || !timingSafeStringEqual(candidate, configuredCronSecret)) {
      return {
        status: 401,
        body: {
          ok: false,
          error: 'Unauthorized: valid X-Cron-Secret header is required.'
        }
      };
    }
  }

  const expected: Record<string, boolean> = {};
  const expectedKeyInEnv: Record<string, boolean> = {};
  for (const key of DEBUG_ENV_EXPECTED_KEYS) {
    expected[key] = hasConfiguredBinding(rawEnv, key);
    expectedKeyInEnv[key] = hasKeyPresent(rawEnv, key);
  }

  const optional: Record<string, boolean> = {};
  for (const key of DEBUG_ENV_OPTIONAL_KEYS) {
    optional[key] = hasConfiguredBinding(rawEnv, key);
  }

  return {
    status: 200,
    body: {
      ok: true,
      protectedByCronSecret: Boolean(configuredCronSecret),
      expected,
      expectedKeyInEnv,
      optional,
      envKeys: Object.keys(rawEnv).sort()
    }
  };
}
