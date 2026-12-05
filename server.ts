import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import Stripe from 'stripe';
import firebaseConfig from './firebase-applet-config.json';
import { getPageHtmlContent, getNotFoundPageHtml } from './src/pages/serverPagesHtml';
import { getAirlineGuideByAnySlug } from './src/data/airlineGuidesData';
import { buildStructuredDataGraph, getCanonicalUrl } from './src/pages/structuredData';
import {
  AppLang,
  buildHreflangHtml,
  detectLangFromPath,
  getCanonicalPathForLang,
  localizePath,
  stripLangPrefix
} from './src/i18n/config';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// Runtime Environment requires dev server on port 3000 (nginx listens on 8080 and proxies to 3000)
const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

const STRIPE_API_VERSION = '2026-03-25.dahlia' as Stripe.LatestApiVersion;

function getStripeClient(): Stripe | null {
  const secretKey = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!secretKey || secretKey === 'sk_test_...' || secretKey === 'sk_live_...') {
    return null;
  }
  return new Stripe(secretKey, {
    apiVersion: STRIPE_API_VERSION
  });
}

const DEFAULT_STRIPE_PRICE_IDS: Record<'SILVER' | 'GOLD' | 'PLATINUM', Record<'monthly' | 'yearly', string>> = {
  SILVER: {
    monthly: 'price_1UjLPnIV450MGegNeYFBbu4r',
    yearly: 'price_1UjLLpIV450MGegNqcDFoz4j'
  },
  GOLD: {
    monthly: 'price_1UjLPIIV450MGegNwNWXZIsX',
    yearly: 'price_1UjLMUIV450MGegNneah8a0C'
  },
  PLATINUM: {
    monthly: 'price_1UjLNjIV450MGegNYRKtsw1A',
    yearly: 'price_1UjLKxIV450MGegNe1e4yZnT'
  }
};

function resolveStripePriceId(tier: 'SILVER' | 'GOLD' | 'PLATINUM', cycle: 'monthly' | 'yearly'): string {
  const envKey = `STRIPE_PRICE_${tier}_${cycle.toUpperCase()}`;
  const specific = String(process.env[envKey] || '').trim();
  if (specific && specific !== 'price_...' && specific.startsWith('price_')) {
    return specific;
  }
  const configuredDefault = DEFAULT_STRIPE_PRICE_IDS[tier]?.[cycle];
  if (configuredDefault) {
    return configuredDefault;
  }
  const fallback = String(process.env.STRIPE_PRICE_ID || '').trim();
  return fallback && fallback.startsWith('price_') ? fallback : 'price_...';
}

function resolveAppDomain(req: Request): string {
  const configured = String(process.env.DOMAIN || process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured && configured !== 'MY_APP_URL') {
    return configured;
  }
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const protocol = forwardedProto || req.protocol || 'http';
  const host = req.get('host') || `localhost:${PORT}`;
  return `${protocol}://${host}`;
}

function resolveMatchingPublishableKey(sessionIsLive: boolean): string | undefined {
  const expectedPrefix = sessionIsLive ? 'pk_live_' : 'pk_test_';
  const candidates: string[] = [];

  const envPub = String(process.env.VITE_STRIPE_PUBLISHABLE_KEY || '').trim();
  if (envPub) candidates.push(envPub);

  try {
    const dotEnvPath = path.resolve(__dirname, '.env');
    if (fs.existsSync(dotEnvPath)) {
      const parsed = dotenv.parse(fs.readFileSync(dotEnvPath, 'utf8'));
      const dotEnvPub = String(parsed.VITE_STRIPE_PUBLISHABLE_KEY || '').trim();
      if (dotEnvPub) candidates.push(dotEnvPub);
    }
  } catch {
    // Ignore .env parse errors
  }

  return candidates.find(
    (k) => k.startsWith(expectedPrefix) && k !== 'pk_live_...' && k !== 'pk_test_...'
  );
}

async function verifyOptionalFirebaseUser(req: Request): Promise<{ uid: string; email?: string } | null> {
  const authHeader = String(req.headers.authorization || '');
  const idToken = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
  if (!idToken) return null;

  const apiKey = process.env.FIREBASE_WEB_API_KEY || firebaseConfig.apiKey || '';
  if (!apiKey) return null;

  try {
    const lookupResp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      }
    );
    if (!lookupResp.ok) return null;
    const lookupData = (await lookupResp.json().catch(() => null)) as {
      users?: Array<{ localId?: string; email?: string }>;
    } | null;
    const verifiedUser = lookupData?.users?.[0];
    if (!verifiedUser?.localId) return null;
    return {
      uid: verifiedUser.localId,
      email: verifiedUser.email
    };
  } catch {
    return null;
  }
}

// Stripe Webhook MUST be registered before express.json() so signature verification receives the raw request body
app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req: Request, res: Response) => {
  const stripe = getStripeClient();
  if (!stripe) {
    return res.status(503).json({ error: 'Stripe secret key is not configured.' });
  }

  const sig = req.headers['stripe-signature'];
  const webhookSecret = String(process.env.STRIPE_WEBHOOK_SECRET || '').trim();
  if (!webhookSecret || webhookSecret === 'whsec_...') {
    return res.status(503).json({ error: 'Stripe webhook secret is not configured.' });
  }
  if (!sig || typeof sig !== 'string') {
    return res.status(400).send('Missing stripe-signature header.');
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: any) {
    console.error('[StripeWebhook] Signature verification failed:', err?.message || err);
    return res.status(400).send(`Webhook Error: ${err?.message || 'Invalid signature'}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const consent = (session as unknown as {
          consent?: { terms_of_service?: string; promotions?: string };
        }).consent;
        console.log('[StripeWebhook] checkout.session.completed', {
          sessionId: session.id,
          paymentStatus: session.payment_status,
          tier: session.metadata?.tier || null,
          cycle: session.metadata?.cycle || null,
          uid: session.client_reference_id || session.metadata?.uid || null,
          termsConsent: consent?.terms_of_service || null,
          promotionsConsent: consent?.promotions || null
        });
        break;
      }
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('[StripeWebhook] customer.subscription.updated', {
          subscriptionId: subscription.id,
          status: subscription.status
        });
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('[StripeWebhook] customer.subscription.deleted', {
          subscriptionId: subscription.id,
          status: subscription.status
        });
        break;
      }
      default:
        break;
    }
    return res.json({ received: true });
  } catch (err: any) {
    console.error('[StripeWebhook] Event processing failed:', err);
    return res.status(500).json({ error: 'Webhook handler failed.' });
  }
});

app.use(express.json({ limit: '10mb' }));

// Enable CORS and preflight handling for all API endpoints
app.use((req: Request, res: Response, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// Cached reusable test account for Ethereal fallback when no live SMTP / Resend key is provided
let cachedTestAccount: any = null;

async function getTestTransporter() {
  if (!cachedTestAccount) {
    cachedTestAccount = await nodemailer.createTestAccount();
    console.log('[EmailService] Created test mailbox:', cachedTestAccount.user);
  }
  return nodemailer.createTransport({
    host: cachedTestAccount.smtp.host,
    port: cachedTestAccount.smtp.port,
    secure: cachedTestAccount.smtp.secure,
    auth: {
      user: cachedTestAccount.user,
      pass: cachedTestAccount.pass
    }
  });
}

function escapeHtml(val: string): string {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface EmailDispatchResult {
  success: boolean;
  provider: 'resend' | 'sendgrid' | 'smtp' | 'test-delivery';
  id?: string;
  messageId?: string;
  previewUrl?: string;
}

async function dispatchTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey?: string;
}): Promise<EmailDispatchResult> {
  const cleanEmail = params.to.trim();
  const sender = process.env.SENDER_EMAIL || 'GateReady <alerts@gateready.ca>';
  const sendgridFrom = process.env.SENDGRID_FROM_EMAIL || 'alerts@gateready.ca';

  // 1. Check for Resend API Key — never silently fall back to Ethereal if Resend fails
  if (process.env.RESEND_API_KEY) {
    const headers: Record<string, string> = {
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    };
    if (params.idempotencyKey) {
      headers['Idempotency-Key'] = params.idempotencyKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 200);
    }

    const resendResp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        from: sender,
        to: [cleanEmail],
        subject: params.subject,
        html: params.html,
        text: params.text
      })
    });

    const bodyText = await resendResp.text();
    if (!resendResp.ok) {
      console.error(`[Resend API Error] status=${resendResp.status} to=${cleanEmail} body=${bodyText}`);
      throw Object.assign(new Error(`Resend API error (${resendResp.status}): ${bodyText}`), {
        statusCode: resendResp.status,
        provider: 'resend'
      });
    }

    let resendData: any = {};
    try {
      resendData = JSON.parse(bodyText);
    } catch {}
    console.log(`[Resend] Response status=${resendResp.status} id=${resendData?.id || 'n/a'} to=${cleanEmail}`);
    return {
      success: true,
      provider: 'resend',
      id: resendData?.id
    };
  }

  // 2. Check for SendGrid API Key
  if (process.env.SENDGRID_API_KEY) {
    const sgResp = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: cleanEmail }] }],
        from: { email: sendgridFrom, name: 'GateReady' },
        subject: params.subject,
        content: [
          { type: 'text/plain', value: params.text },
          { type: 'text/html', value: params.html }
        ]
      })
    });

    if (sgResp.status === 202 || sgResp.ok) {
      return {
        success: true,
        provider: 'sendgrid'
      };
    }

    const sgErr = await sgResp.text();
    console.error(`[SendGrid API Error] status=${sgResp.status} body=${sgErr}`);
    throw new Error(`SendGrid API error (${sgResp.status}): ${sgErr}`);
  }

  // 3. Check for Custom SMTP Host
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const info = await transporter.sendMail({
      from: sender,
      to: cleanEmail,
      subject: params.subject,
      text: params.text,
      html: params.html
    });

    return {
      success: true,
      provider: 'smtp',
      messageId: info.messageId
    };
  }

  if (isProduction) {
    console.error('[DepartureAlerts] Missing RESEND_API_KEY / SENDGRID_API_KEY / SMTP_HOST in production.');
    throw new Error('No email provider configured in production environment.');
  }

  // 4. Local Dev Test Mailer (Ethereal Email) when running unconfigured locally
  const testTransporter = await getTestTransporter();
  const info = await testTransporter.sendMail({
    from: sender,
    to: cleanEmail,
    subject: params.subject,
    text: params.text,
    html: params.html
  });

  const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
  console.log(`[Email Sent (Dev Ethereal)] Message ID: ${info.messageId}`);
  if (previewUrl) {
    console.log(`[Email Delivered Viewable URL]: ${previewUrl}`);
  }

  return {
    success: true,
    provider: 'test-delivery',
    messageId: info.messageId,
    previewUrl
  };
}

// --- Departure Alerts Store & 60s Background Scheduler ---
type DepartureTrigger = '14_DAYS' | '7_DAYS' | '3_DAYS' | '24_HOURS';

interface ServerNotificationPrefs {
  enabled: boolean;
  fourteenDaysNotice: boolean;
  sevenDaysNotice: boolean;
  threeDaysNotice: boolean;
  twentyFourHoursNotice: boolean;
}

interface ServerAlertTripInput {
  id: string;
  name: string;
  destinationCity?: string;
  companyName?: string;
  travelType?: string;
  departureDate: string;
  departureTime?: string;
  isArchived?: boolean;
}

interface SentMarkRecord {
  sentAt: string;
  provider: string;
  previewUrl?: string;
}

interface FailedMarkRecord {
  failedAt: string;
  reason: string;
  provider?: string;
  statusCode?: number;
}

interface DepartureMarkState {
  markKey: string;
  tripId: string;
  tripName: string;
  destination: string;
  trigger: DepartureTrigger;
  departureAt: string;
  scheduledAt: string;
  status: 'SENT' | 'FAILED' | 'SCHEDULED' | 'MISSED' | 'DISABLED' | 'NO_EMAIL' | 'PAST';
  sentAt?: string;
  failedAt?: string;
  failureReason?: string;
}

interface SubscriberAlertRecord {
  subscriberKey: string;
  email: string;
  lang: AppLang;
  tzOffsetMinutes?: number;
  prefs: ServerNotificationPrefs;
  trips: ServerAlertTripInput[];
  marks: DepartureMarkState[];
  sentMarks: Record<string, SentMarkRecord>;
  failedMarks?: Record<string, FailedMarkRecord>;
  updatedAt: string;
}

interface DepartureAlertsStore {
  subscribers: Record<string, SubscriberAlertRecord>;
}

const DEPARTURE_ALERTS_STORE_PATH = path.resolve(__dirname, '.gateready-departure-alerts.json');
const MILESTONE_OFFSETS_MS: Array<{
  trigger: DepartureTrigger;
  offsetMs: number;
  prefKey: keyof ServerNotificationPrefs;
}> = [
  { trigger: '14_DAYS', offsetMs: 14 * 24 * 60 * 60 * 1000, prefKey: 'fourteenDaysNotice' },
  { trigger: '7_DAYS', offsetMs: 7 * 24 * 60 * 60 * 1000, prefKey: 'sevenDaysNotice' },
  { trigger: '3_DAYS', offsetMs: 3 * 24 * 60 * 60 * 1000, prefKey: 'threeDaysNotice' },
  { trigger: '24_HOURS', offsetMs: 24 * 60 * 60 * 1000, prefKey: 'twentyFourHoursNotice' }
];

let lastDepartureCheckAt = new Date().toISOString();
let nextDepartureCheckAt = new Date(Date.now() + 60 * 1000).toISOString();
let isProcessingAlerts = false;

function readDepartureAlertsStore(): DepartureAlertsStore {
  try {
    if (fs.existsSync(DEPARTURE_ALERTS_STORE_PATH)) {
      const raw = fs.readFileSync(DEPARTURE_ALERTS_STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.subscribers && typeof parsed.subscribers === 'object') {
        return { subscribers: parsed.subscribers };
      }
    }
  } catch (err) {
    console.warn('[DepartureAlerts] Failed reading store, resetting empty:', err);
  }
  return { subscribers: {} };
}

function writeDepartureAlertsStore(store: DepartureAlertsStore): void {
  try {
    fs.writeFileSync(DEPARTURE_ALERTS_STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[DepartureAlerts] Failed writing store:', err);
  }
}

function parseDepartureTimestampMs(
  departureDate?: string,
  departureTime?: string,
  tzOffsetMinutes?: number
): number | null {
  if (!departureDate || typeof departureDate !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(departureDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  let hours = 9;
  let minutes = 0;
  if (departureTime && /^\d{1,2}:\d{2}$/.test(departureTime.trim())) {
    const [hStr, mStr] = departureTime.trim().split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      hours = h;
      minutes = m;
    }
  }
  if (typeof tzOffsetMinutes === 'number' && Number.isFinite(tzOffsetMinutes)) {
    const safeOffset = Math.max(-840, Math.min(840, Math.round(tzOffsetMinutes)));
    const utcMs = Date.UTC(year, month - 1, day, hours, minutes, 0, 0) + safeOffset * 60 * 1000;
    return Number.isNaN(utcMs) ? null : utcMs;
  }
  const dt = new Date(year, month - 1, day, hours, minutes, 0, 0);
  return Number.isNaN(dt.getTime()) ? null : dt.getTime();
}

const MILESTONE_PREF_MAP: Record<DepartureTrigger, keyof ServerNotificationPrefs> = {
  '14_DAYS': 'fourteenDaysNotice',
  '7_DAYS': 'sevenDaysNotice',
  '3_DAYS': 'threeDaysNotice',
  '24_HOURS': 'twentyFourHoursNotice'
};

function toPlainLanguageFailureReason(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err || 'Unknown delivery error');
  const lower = msg.toLowerCase();
  if (lower.includes('missing resend_api_key') || lower.includes('no email provider') || lower.includes('not configured')) {
    return 'Email delivery is not configured on the server (missing RESEND_API_KEY).';
  }
  if (lower.includes('(401)') || lower.includes('(403)') || lower.includes('unauthorized') || lower.includes('forbidden')) {
    return 'Email provider rejected the server API key (unauthorized).';
  }
  if (lower.includes('(422)') || lower.includes('validation')) {
    return 'Email provider rejected the sender or recipient address format.';
  }
  if (lower.includes('(429)') || lower.includes('rate limit')) {
    return 'Email provider rate limit reached; delivery will retry automatically.';
  }
  if (/\(5\d\d\)/.test(lower)) {
    return 'Email provider experienced a temporary server error; delivery will retry automatically.';
  }
  return msg.slice(0, 180);
}

function computeMarksForSubscriber(record: SubscriberAlertRecord, nowMs = Date.now()): DepartureMarkState[] {
  const hasEmail = Boolean(record.email && record.email.includes('@'));
  const sentMarks = record.sentMarks || {};
  const failedMarks = record.failedMarks || {};
  const marks: DepartureMarkState[] = [];

  for (const trip of record.trips) {
    if (!trip || trip.isArchived || !trip.departureDate) continue;
    const departureMs = parseDepartureTimestampMs(
      trip.departureDate,
      trip.departureTime,
      record.tzOffsetMinutes
    );
    if (departureMs === null) continue;

    for (const milestone of MILESTONE_OFFSETS_MS) {
      const scheduledMs = departureMs - milestone.offsetMs;
      const markKey = `${trip.id}::${trip.departureDate}::${milestone.trigger}`;
      const sentInfo = sentMarks[markKey];
      const failedInfo = failedMarks[markKey];
      const toggleOn = Boolean(record.prefs.enabled && record.prefs[milestone.prefKey]);

      let status: DepartureMarkState['status'];
      if (sentInfo) {
        status = 'SENT';
      } else if (!hasEmail) {
        status = 'NO_EMAIL';
      } else if (!toggleOn) {
        status = 'DISABLED';
      } else if (failedInfo) {
        status = 'FAILED';
      } else if (departureMs <= nowMs) {
        status = 'PAST';
      } else if (scheduledMs <= nowMs) {
        status = 'MISSED';
      } else {
        status = 'SCHEDULED';
      }

      marks.push({
        markKey,
        tripId: trip.id,
        tripName: trip.name,
        destination: trip.destinationCity || trip.name,
        trigger: milestone.trigger,
        departureAt: new Date(departureMs).toISOString(),
        scheduledAt: new Date(scheduledMs).toISOString(),
        status,
        sentAt: sentInfo?.sentAt,
        failedAt: !sentInfo ? failedInfo?.failedAt : undefined,
        failureReason: !sentInfo ? failedInfo?.reason : undefined
      });
    }
  }

  return marks.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
}

function buildDepartureAlertEmailContent(params: {
  lang: AppLang;
  trip: ServerAlertTripInput;
  trigger: DepartureTrigger;
}): { subject: string; html: string; text: string } {
  const isFr = params.lang === 'fr-CA';
  const tripName = params.trip.name || (isFr ? 'Votre voyage' : 'Your Trip');
  const destination = params.trip.destinationCity || tripName;
  const carrier = params.trip.companyName || (isFr ? 'votre transporteur' : 'your carrier');
  const depDate = params.trip.departureDate;
  const depTime = params.trip.departureTime || '09:00';
  const appLink = `https://gateready.ca${isFr ? '/fr/dashboard' : '/dashboard'}`;

  const copyMap: Record<
    DepartureTrigger,
    {
      en: { tag: string; title: string; lead: string; bullets: string[] };
      fr: { tag: string; title: string; lead: string; bullets: string[] };
    }
  > = {
    '14_DAYS': {
      en: {
        tag: '14 Days Before Departure',
        title: `2 weeks until ${destination}`,
        lead: `Your trip "${tripName}" departs on ${depDate} at ${depTime}. Now is the best time to confirm baggage limits with ${carrier} and start your checklist.`,
        bullets: [
          `Verify carry-on and checked bag allowances for ${carrier}.`,
          'Check passport validity and destination entry requirements.',
          'Begin building your bag manifests inside GateReady.'
        ]
      },
      fr: {
        tag: '14 jours avant le départ',
        title: `2 semaines avant ${destination}`,
        lead: `Votre voyage « ${tripName} » part le ${depDate} à ${depTime}. C’est le moment idéal pour confirmer les limites de bagages avec ${carrier} et amorcer votre liste.`,
        bullets: [
          `Vérifiez les franchises cabine et soute auprès de ${carrier}.`,
          'Validez la durée de votre passeport et les exigences d’entrée.',
          'Commencez à répartir vos articles par bagage dans GateReady.'
        ]
      }
    },
    '7_DAYS': {
      en: {
        tag: '7 Days Before Departure',
        title: `1 week until ${destination}`,
        lead: `One week left before "${tripName}" departs (${depDate} at ${depTime}). Tighten up weights and dimensions now.`,
        bullets: [
          'Confirm empty bag tare weights and per-bag weight margins.',
          'Review weather at your destination and adjust clothing counts.',
          'Double-check cabin power and electronics rules.'
        ]
      },
      fr: {
        tag: '7 jours avant le départ',
        title: `1 semaine avant ${destination}`,
        lead: `Il reste une semaine avant le départ de « ${tripName} » (${depDate} à ${depTime}). Vérifiez vos poids et dimensions dès maintenant.`,
        bullets: [
          'Confirmez le poids à vide de vos valises et votre marge restante.',
          'Vérifiez la météo prévue à destination et ajustez vos vêtements.',
          'Passez en revue les règles d’électronique et de cabine.'
        ]
      }
    },
    '3_DAYS': {
      en: {
        tag: '3 Days Before Departure',
        title: `3 days left — finalize ${destination}`,
        lead: `Departure for "${tripName}" is just 3 days away (${depDate} at ${depTime}). Complete your packing checklist now.`,
        bullets: [
          'Verify all 3-1-1 liquids fit in a single 1 L / 1 qt clear bag.',
          'Keep lithium batteries and power banks in carry-on luggage only.',
          'Print or save your QR bag tags in case a bag needs identification.'
        ]
      },
      fr: {
        tag: '3 jours avant le départ',
        title: `Plus que 3 jours — finalisez ${destination}`,
        lead: `Le départ pour « ${tripName} » est dans 3 jours (${depDate} à ${depTime}). Complétez votre liste de vérification dès maintenant.`,
        bullets: [
          'Vérifiez que tous vos liquides 3-1-1 tiennent dans un sac transparent de 1 L.',
          'Gardez les piles au lithium et batteries externes en cabine uniquement.',
          'Imprimez ou enregistrez vos étiquettes de bagages QR.'
        ]
      }
    },
    '24_HOURS': {
      en: {
        tag: '24 Hours Before Departure',
        title: `Final departure check: ${destination}`,
        lead: `You depart tomorrow (${depDate} at ${depTime}) for "${tripName}". Run through your final gate readiness check.`,
        bullets: [
          'Weigh packed bags and confirm carry-on sizing.',
          'Pack boarding passes, photo ID, passport, and cash/card essentials.',
          'Review your Gate Clearance Checklist inside GateReady.'
        ]
      },
      fr: {
        tag: '24 heures avant le départ',
        title: `Vérification finale avant le départ : ${destination}`,
        lead: `Vous partez demain (${depDate} à ${depTime}) pour « ${tripName} ». Effectuez votre dernière vérification avant l’embarquement.`,
        bullets: [
          'Pesez vos bagages remplis et confirmez le gabarit cabine.',
          'Préparez cartes d’embarquement, pièce d’identité, passeport et moyens de paiement.',
          'Passez en revue la liste de contrôle à la porte dans GateReady.'
        ]
      }
    }
  };

  const localized = isFr ? copyMap[params.trigger].fr : copyMap[params.trigger].en;
  const subject = `GateReady · ${localized.tag}: ${destination}`;
  const ctaLabel = isFr ? 'Ouvrir mon voyage dans GateReady' : 'Open My Trip in GateReady';
  const footerNote = isFr
    ? 'Vous recevez ce courriel car les alertes de départ GateReady sont activées pour votre compte.'
    : 'You are receiving this email because GateReady departure reminders are enabled for your account.';

  const bulletHtml = localized.bullets
    .map((b) => `<li style="margin:6px 0;color:#334155;">${escapeHtml(b)}</li>`)
    .join('');

  const html = `<!doctype html>
<html lang="${isFr ? 'fr-CA' : 'en-CA'}">
<body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#4c1d95,#312e81);padding:20px 24px;color:#ffffff;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#fde68a;">${escapeHtml(localized.tag)}</p>
      <h1 style="margin:0;font-size:20px;line-height:1.3;">${escapeHtml(localized.title)}</h1>
    </div>
    <div style="padding:24px;">
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(localized.lead)}</p>
      <ul style="margin:0 0 20px;padding-left:20px;font-size:14px;line-height:1.5;">${bulletHtml}</ul>
      <a href="${appLink}" style="display:inline-block;padding:11px 18px;background:#7c3aed;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;font-size:13px;">${escapeHtml(ctaLabel)}</a>
    </div>
    <div style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;">
      ${escapeHtml(footerNote)}
    </div>
  </div>
</body>
</html>`;

  const text = `${localized.tag}\n${localized.title}\n\n${localized.lead}\n\n${localized.bullets
    .map((b) => `- ${b}`)
    .join('\n')}\n\n${ctaLabel}: ${appLink}`;

  return { subject, html, text };
}

async function processDueDepartureAlerts(): Promise<number> {
  if (isProcessingAlerts) return 0;
  isProcessingAlerts = true;
  let checkedSubscribers = 0;
  let dueMarksCount = 0;
  let attemptedCount = 0;
  let sentCount = 0;
  let failedCount = 0;

  try {
    const nowMs = Date.now();
    const ranAt = new Date(nowMs).toISOString();
    lastDepartureCheckAt = ranAt;
    nextDepartureCheckAt = new Date(nowMs + 60 * 1000).toISOString();

    if (isProduction && !process.env.RESEND_API_KEY && !process.env.SENDGRID_API_KEY) {
      console.error('[DepartureAlertsSweep] Missing RESEND_API_KEY (and SENDGRID_API_KEY) runtime environment variable.');
    }

    const store = readDepartureAlertsStore();
    const emailProviderConfigured = Boolean(process.env.RESEND_API_KEY || process.env.SENDGRID_API_KEY);
    let dirty = false;

    for (const subKey of Object.keys(store.subscribers)) {
      const record = store.subscribers[subKey];
      if (!record) continue;
      record.sentMarks = record.sentMarks || {};
      record.failedMarks = record.failedMarks || {};
      checkedSubscribers += 1;

      if (!record.email || !record.email.includes('@')) {
        record.marks = computeMarksForSubscriber(record, nowMs);
        continue;
      }

      let recordDirty = false;
      const marks = computeMarksForSubscriber(record, nowMs);
      for (const mark of marks) {
        const toggleOn = Boolean(record.prefs?.enabled && record.prefs?.[MILESTONE_PREF_MAP[mark.trigger]]);
        if (!toggleOn) continue;
        if (record.sentMarks[mark.markKey]) continue;

        const scheduledMs = new Date(mark.scheduledAt).getTime();
        const departureMs = new Date(mark.departureAt).getTime();
        if (!(scheduledMs <= nowMs && nowMs < departureMs)) continue;

        dueMarksCount += 1;

        const existingFailure = record.failedMarks[mark.markKey];
        if (existingFailure?.failedAt) {
          const msSinceFailure = nowMs - new Date(existingFailure.failedAt).getTime();
          const wasMissingProviderNowConfigured =
            emailProviderConfigured && existingFailure.reason.toLowerCase().includes('missing resend_api_key');
          if (!wasMissingProviderNowConfigured && msSinceFailure < 2 * 60 * 1000) {
            continue;
          }
        }

        const trip = record.trips.find((t) => t.id === mark.tripId);
        if (!trip) continue;

        attemptedCount += 1;
        try {
          const emailPayload = buildDepartureAlertEmailContent({
            lang: record.lang,
            trip,
            trigger: mark.trigger
          });
          const dispatched = await dispatchTransactionalEmail({
            to: record.email,
            subject: emailPayload.subject,
            html: emailPayload.html,
            text: emailPayload.text,
            idempotencyKey: `gateready_${subKey}_${mark.markKey}`
          });
          record.sentMarks[mark.markKey] = {
            sentAt: new Date().toISOString(),
            provider: dispatched.provider,
            previewUrl: dispatched.previewUrl
          };
          if (record.failedMarks[mark.markKey]) {
            delete record.failedMarks[mark.markKey];
          }
          sentCount += 1;
          dirty = true;
          recordDirty = true;
        } catch (err: any) {
          const reason = toPlainLanguageFailureReason(err);
          record.failedMarks[mark.markKey] = {
            failedAt: new Date().toISOString(),
            reason,
            ...(typeof err?.provider === 'string' ? { provider: err.provider } : {}),
            ...(typeof err?.statusCode === 'number' ? { statusCode: err.statusCode } : {})
          };
          failedCount += 1;
          dirty = true;
          recordDirty = true;
          console.error(`[DepartureAlertsSweep] Failed sending ${mark.markKey} to ${record.email}:`, err?.message || err);
        }
      }

      record.marks = computeMarksForSubscriber(record, Date.now());
      if (recordDirty) {
        record.updatedAt = new Date().toISOString();
      }
    }

    if (dirty) {
      writeDepartureAlertsStore(store);
    }

    if (checkedSubscribers > 0 || dueMarksCount > 0 || failedCount > 0) {
      console.log(
        '[DepartureAlertsSweep]',
        JSON.stringify({ ranAt, checkedSubscribers, dueMarksCount, attemptedCount, sentCount, failedCount })
      );
    }
  } finally {
    isProcessingAlerts = false;
  }

  return sentCount;
}

// API Route: Sync Departure Alerts Schedule & Preferences
app.post('/api/departure-alerts/sync', async (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    const rawKey = typeof body.subscriberKey === 'string' ? body.subscriberKey.trim() : 'default';
    const subscriberKey = (rawKey || 'default').slice(0, 128);
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 200) : '';
    const lang: AppLang = body.lang === 'fr-CA' ? 'fr-CA' : 'en-CA';
    const tzOffsetMinutes =
      typeof body.tzOffsetMinutes === 'number' && Number.isFinite(body.tzOffsetMinutes)
        ? Math.max(-840, Math.min(840, Math.round(body.tzOffsetMinutes)))
        : undefined;

    const rawPrefs = body.prefs && typeof body.prefs === 'object' ? body.prefs : {};
    const prefs: ServerNotificationPrefs = {
      enabled: rawPrefs.enabled !== false,
      fourteenDaysNotice: rawPrefs.fourteenDaysNotice !== false,
      sevenDaysNotice: rawPrefs.sevenDaysNotice !== false,
      threeDaysNotice: rawPrefs.threeDaysNotice !== false,
      twentyFourHoursNotice: rawPrefs.twentyFourHoursNotice !== false
    };

    const rawTrips = Array.isArray(body.trips) ? body.trips.slice(0, 50) : [];
    const trips: ServerAlertTripInput[] = rawTrips
      .filter((t: any) => t && typeof t === 'object' && typeof t.id === 'string' && typeof t.departureDate === 'string')
      .map((t: any) => ({
        id: String(t.id).slice(0, 128),
        name: String(t.name || 'Trip').slice(0, 140),
        destinationCity: typeof t.destinationCity === 'string' ? t.destinationCity.slice(0, 120) : undefined,
        companyName: typeof t.companyName === 'string' ? t.companyName.slice(0, 120) : undefined,
        travelType: typeof t.travelType === 'string' ? t.travelType.slice(0, 32) : undefined,
        departureDate: String(t.departureDate).slice(0, 20),
        departureTime: typeof t.departureTime === 'string' ? t.departureTime.slice(0, 16) : undefined,
        isArchived: Boolean(t.isArchived)
      }));

    const store = readDepartureAlertsStore();
    const existing = store.subscribers[subscriberKey];
    const existingSentMarks = existing?.sentMarks ? { ...existing.sentMarks } : {};
    const existingFailedMarks: Record<string, FailedMarkRecord> = {};
    if (existing?.failedMarks) {
      for (const [k, v] of Object.entries(existing.failedMarks)) {
        if (!existingSentMarks[k]) {
          existingFailedMarks[k] = v;
        }
      }
    }

    const record: SubscriberAlertRecord = {
      subscriberKey,
      email,
      lang,
      tzOffsetMinutes,
      prefs,
      trips,
      marks: [],
      sentMarks: existingSentMarks,
      failedMarks: existingFailedMarks,
      updatedAt: new Date().toISOString()
    };
    record.marks = computeMarksForSubscriber(record);
    store.subscribers[subscriberKey] = record;
    writeDepartureAlertsStore(store);

    // Check immediately if a milestone became due upon sync
    await processDueDepartureAlerts();

    const freshStore = readDepartureAlertsStore();
    const freshRecord = freshStore.subscribers[subscriberKey] || record;

    return res.json({
      ok: true,
      subscriberKey,
      email: freshRecord.email,
      marks: freshRecord.marks,
      sentMarks: freshRecord.sentMarks,
      failedMarks: freshRecord.failedMarks || {},
      updatedAt: freshRecord.updatedAt,
      lastCheckAt: lastDepartureCheckAt,
      nextCheckAt: nextDepartureCheckAt,
      serverTime: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('[DepartureAlerts] Sync error:', error);
    return res.status(500).json({ error: error.message || 'Failed to sync departure alerts' });
  }
});

// API Route: Get Departure Alerts Status
app.get('/api/departure-alerts/status', (req: Request, res: Response) => {
  try {
    const rawKey = typeof req.query.subscriberKey === 'string' ? req.query.subscriberKey.trim() : 'default';
    const subscriberKey = (rawKey || 'default').slice(0, 128);
    const store = readDepartureAlertsStore();
    const record = store.subscribers[subscriberKey];

    return res.json({
      ok: true,
      subscriberKey,
      email: record?.email || '',
      marks: record ? computeMarksForSubscriber(record) : [],
      sentMarks: record?.sentMarks || {},
      failedMarks: record?.failedMarks || {},
      updatedAt: record?.updatedAt || null,
      lastCheckAt: lastDepartureCheckAt,
      nextCheckAt: nextDepartureCheckAt,
      serverTime: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('[DepartureAlerts] Status error:', error);
    return res.status(500).json({ error: error.message || 'Failed to read departure alert status' });
  }
});

// API Route: Send Packing List
app.post('/api/send-packing-list', async (req: Request, res: Response) => {
  try {
    const { email, tripName, formattedText, formattedHtml } = req.body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }

    const cleanEmail = email.trim();
    const cleanTripName = (tripName || 'Your Travel Trip').trim();
    const subject = `Your GateReady Packing List — ${cleanTripName}`;
    const text = formattedText || 'Your GateReady Packing List';
    const html = formattedHtml || `<pre>${escapeHtml(text)}</pre>`;

    const result = await dispatchTransactionalEmail({
      to: cleanEmail,
      subject,
      html,
      text
    });

    return res.json({
      success: true,
      provider: result.provider,
      id: result.id,
      messageId: result.messageId,
      previewUrl: result.previewUrl,
      message: `Packing list sent to ${cleanEmail}`
    });
  } catch (error: any) {
    console.error('Failed to dispatch email:', error);
    return res.status(500).json({
      error: error.message || 'Failed to send packing list email'
    });
  }
});

// API Route: Send Companion Invite Email (requires verified Firebase ID token matching ownerUid)
app.post('/api/companion-invite-email', async (req: Request, res: Response) => {
  try {
    const authHeader = String(req.headers.authorization || '');
    const idToken = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
    if (!idToken) {
      return res.status(401).json({ ok: false, error: 'Authentication required to send companion invitations.' });
    }

    const apiKey = process.env.FIREBASE_WEB_API_KEY || firebaseConfig.apiKey || '';
    if (!apiKey) {
      return res.status(500).json({ ok: false, error: 'Firebase authentication verification key is not configured.' });
    }

    const lookupResp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      }
    );
    if (!lookupResp.ok) {
      return res.status(401).json({ ok: false, error: 'Invalid or expired authentication session.' });
    }
    const lookupData = (await lookupResp.json().catch(() => null)) as {
      users?: Array<{ localId?: string; email?: string }>;
    } | null;
    const verifiedUser = lookupData?.users?.[0];
    if (!verifiedUser?.localId) {
      return res.status(401).json({ ok: false, error: 'Invalid authentication session.' });
    }

    const body = req.body || {};
    const ownerUid = typeof body.ownerUid === 'string' ? body.ownerUid.trim() : '';
    if (!ownerUid || ownerUid !== verifiedUser.localId) {
      return res.status(403).json({ ok: false, error: 'Forbidden: authenticated user does not match invite owner.' });
    }

    const inviteId = typeof body.inviteId === 'string' ? body.inviteId.trim().slice(0, 160) : '';
    const inviteeEmail = typeof body.inviteeEmail === 'string' ? body.inviteeEmail.trim().toLowerCase().slice(0, 200) : '';
    const ownerName = typeof body.ownerName === 'string' ? body.ownerName.trim().slice(0, 120) : '';
    const ownerEmail = String(verifiedUser.email || body.ownerEmail || '').trim().toLowerCase().slice(0, 200);
    const lang: AppLang = body.lang === 'fr-CA' ? 'fr-CA' : 'en-CA';

    if (!inviteId) {
      return res.status(400).json({ ok: false, error: 'Missing inviteId.' });
    }
    if (!inviteeEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteeEmail)) {
      return res.status(400).json({ ok: false, error: 'A valid companion email address is required.' });
    }
    if (ownerEmail && inviteeEmail === ownerEmail) {
      return res.status(400).json({ ok: false, error: 'You cannot invite your own email address.' });
    }

    const isFr = lang === 'fr-CA';
    const resolvedOwnerName = ownerName || ownerEmail || (isFr ? 'Un voyageur GateReady' : 'A GateReady traveler');
    const safeOwnerName = escapeHtml(resolvedOwnerName);
    const safeOwnerEmail = escapeHtml(ownerEmail);
    const safeInviteeEmail = escapeHtml(inviteeEmail);
    const dashboardUrl = isFr ? 'https://gateready.ca/fr/dashboard' : 'https://gateready.ca/dashboard';

    const subject = isFr
      ? `${resolvedOwnerName} vous invite à collaborer sur un voyage GateReady`
      : `${resolvedOwnerName} invited you to collaborate on a GateReady trip`;

    const text = isFr
      ? [
          `${resolvedOwnerName} (${ownerEmail}) vous a invité(e) à synchroniser vos valises et listes de voyage sur GateReady.`,
          '',
          `1. Ouvrez ${dashboardUrl}`,
          `2. Connectez-vous ou créez votre compte gratuit avec cette adresse : ${inviteeEmail}`,
          `3. Ouvrez Paramètres -> Compagnons et famille (ou l'icône Compagnons dans la barre du haut) et cliquez sur Accepter.`,
          '',
          'Vous pourrez ensuite voir le voyage partagé en direct et modifier les bagages et articles avec le groupe.'
        ].join('\n')
      : [
          `${resolvedOwnerName} (${ownerEmail}) invited you to collaborate on their trips and suitcases in GateReady.`,
          '',
          `1. Visit ${dashboardUrl}`,
          `2. Sign in or create a free account using this exact email address: ${inviteeEmail}`,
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

    const result = await dispatchTransactionalEmail({
      to: inviteeEmail,
      subject,
      html,
      text,
      idempotencyKey: `companion-invite-${inviteId}`
    });

    return res.json({
      ok: true,
      provider: result.provider,
      id: result.id,
      messageId: result.messageId,
      previewUrl: result.previewUrl
    });
  } catch (error: any) {
    console.error('[CompanionInviteEmail] Failed to dispatch invite email:', error);
    const status = typeof error?.statusCode === 'number' && error.statusCode >= 400 ? 502 : 500;
    return res.status(status).json({
      ok: false,
      error: error?.message || 'Failed to send companion invitation email.'
    });
  }
});

// Stripe Checkout Embedded Form: Create Checkout Session
app.post('/api/create-checkout-session', async (req: Request, res: Response) => {
  try {
    const stripe = getStripeClient();
    if (!stripe) {
      return res.status(503).json({
        error: 'Stripe is not configured on the server. Set STRIPE_SECRET_KEY in your environment variables.'
      });
    }

    const body = req.body || {};
    const rawTier = typeof body.tier === 'string' ? body.tier.trim().toUpperCase() : 'GOLD';
    const tier: 'SILVER' | 'GOLD' | 'PLATINUM' =
      rawTier === 'SILVER' || rawTier === 'GOLD' || rawTier === 'PLATINUM' ? rawTier : 'GOLD';
    const cycle: 'monthly' | 'yearly' = body.cycle === 'monthly' ? 'monthly' : 'yearly';
    const lang: AppLang = body.lang === 'fr-CA' ? 'fr-CA' : 'en-CA';

    const priceId = resolveStripePriceId(tier, cycle);
    if (!priceId || priceId === 'price_...') {
      return res.status(400).json({
        error: `Missing Stripe Price ID for ${tier} (${cycle}). Set STRIPE_PRICE_${tier}_${cycle.toUpperCase()} or STRIPE_PRICE_ID.`
      });
    }

    const verifiedUser = await verifyOptionalFirebaseUser(req);
    const domain = resolveAppDomain(req);
    const mode = 'subscription' as const;
    const returnPrefix = lang === 'fr-CA' ? '/fr' : '';
    const returnUrl = `${domain}${returnPrefix}/return?session_id={CHECKOUT_SESSION_ID}&tier=${tier}&cycle=${cycle}`;

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      ui_mode: 'form',
      mode,
      line_items: [
        {
          price: priceId,
          quantity: 1
        }
      ],
      return_url: returnUrl,
      billing_address_collection: 'auto',
      phone_number_collection: { enabled: false },
      automatic_tax: { enabled: true },
      ...(mode === 'subscription' ? { payment_method_collection: 'always' as const } : {}),
      submit_type: 'auto',
      name_collection: {
        individual: { enabled: true },
        business: { enabled: true, optional: true }
      },
      saved_payment_method_options: {
        payment_method_save: 'enabled'
      },
      integration_identifier: 'custom_embedded_web_0001',
      metadata: {
        tier,
        cycle,
        lang,
        ...(verifiedUser?.uid ? { uid: verifiedUser.uid } : {})
      },
      ...(verifiedUser?.uid ? { client_reference_id: verifiedUser.uid } : {}),
      ...(verifiedUser?.email ? { customer_email: verifiedUser.email } : {})
    };

    let session: Stripe.Checkout.Session;
    try {
      session = await stripe.checkout.sessions.create(sessionParams);
    } catch (createErr: any) {
      const msg = String(createErr?.message || '');
      if (
        createErr?.type === 'StripeInvalidRequestError' &&
        (/managed\s+payments/i.test(msg) || /managed_payments/i.test(msg))
      ) {
        session = await stripe.checkout.sessions.create({
          ...sessionParams,
          managed_payments: { enabled: false }
        });
      } else {
        throw createErr;
      }
    }
    const sessionIsLive =
      String(session.client_secret || '').startsWith('cs_live_') ||
      String(process.env.STRIPE_SECRET_KEY || '').trim().startsWith('sk_live_');
    const matchingPublishableKey = resolveMatchingPublishableKey(sessionIsLive);
    return res.json({
      client_secret: session.client_secret,
      ...(matchingPublishableKey ? { publishable_key: matchingPublishableKey } : {})
    });
  } catch (err: any) {
    const rawMsg = String(err?.message || 'Unable to create Stripe checkout session.');
    const isResourceMissing = err?.code === 'resource_missing' || /no such price/i.test(rawMsg);
    if (isResourceMissing) {
      const secretKey = String(process.env.STRIPE_SECRET_KEY || '').trim();
      const serverMode = secretKey.startsWith('sk_live_')
        ? 'live'
        : secretKey.startsWith('sk_test_')
          ? 'test'
          : 'configured';
      console.warn(`[StripeCheckout] Price not found in ${serverMode} Stripe account:`, rawMsg);
      return res.status(400).json({
        error: `Configured Stripe Price ID was not found under your server STRIPE_SECRET_KEY (${serverMode} mode). Update STRIPE_SECRET_KEY in AI Studio Secrets to the secret key from the same Stripe account that owns your Price IDs.`
      });
    }
    if (err?.type === 'StripeInvalidRequestError') {
      console.warn('[StripeCheckout] Invalid Stripe request:', rawMsg);
      return res.status(400).json({ error: rawMsg });
    }
    console.error('[StripeCheckout] Failed to create checkout session:', rawMsg);
    return res.status(500).json({
      error: rawMsg
    });
  }
});

// Stripe Checkout Return Verification: Retrieve session status safely server-side
app.get('/api/checkout-session-status', async (req: Request, res: Response) => {
  try {
    const stripe = getStripeClient();
    if (!stripe) {
      return res.status(503).json({
        error: 'Stripe is not configured on the server.'
      });
    }

    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id.trim() : '';
    if (!sessionId || !sessionId.startsWith('cs_') || sessionId.length > 200) {
      return res.status(400).json({ error: 'A valid Stripe Checkout session_id is required.' });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const metaTier = String(session.metadata?.tier || 'GOLD').toUpperCase();
    const tier: 'SILVER' | 'GOLD' | 'PLATINUM' =
      metaTier === 'SILVER' || metaTier === 'GOLD' || metaTier === 'PLATINUM' ? metaTier : 'GOLD';
    const cycle: 'monthly' | 'yearly' = session.metadata?.cycle === 'monthly' ? 'monthly' : 'yearly';

    return res.json({
      status: session.status,
      payment_status: session.payment_status,
      tier,
      cycle,
      customer_email: session.customer_details?.email || session.customer_email || null
    });
  } catch (err: any) {
    const rawMsg = String(err?.message || 'Unable to verify Stripe checkout session.');
    if (err?.type === 'StripeInvalidRequestError') {
      console.warn('[StripeCheckout] Invalid session status lookup:', rawMsg);
      return res.status(400).json({ error: rawMsg });
    }
    console.error('[StripeCheckout] Failed to retrieve session status:', rawMsg);
    return res.status(500).json({
      error: rawMsg
    });
  }
});

// 301 Permanent Redirects: deprecated/alias routes (EN & FR)
app.get(['/feedback', '/feedback/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/contact/');
});
app.get(['/fr/feedback', '/fr/feedback/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/fr/contact/');
});

app.get(['/fee-calculator', '/fee-calculator/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/baggage-fee-calculator/');
});
app.get(['/fr/fee-calculator', '/fr/fee-calculator/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/fr/baggage-fee-calculator/');
});

app.get(['/airline-guides', '/airline-guides/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/airlines/');
});
app.get(['/fr/airline-guides', '/fr/airline-guides/'], (_req: Request, res: Response) => {
  return res.redirect(301, '/fr/airlines/');
});

app.get(['/fr/terminal-maps', '/fr/terminal-maps/*'], (_req: Request, res: Response) => {
  return res.redirect(301, '/fr/');
});
app.get(['/terminal-maps', '/terminal-maps/*'], (_req: Request, res: Response) => {
  return res.redirect(301, '/');
});

// Helper to resolve XML/text static files from public/ or dist/
function servePublicOrDistFile(res: Response, filename: string, contentType: string) {
  const publicPath = path.resolve(__dirname, 'public', filename);
  const distPath = path.resolve(__dirname, 'dist', filename);
  const resolved = fs.existsSync(publicPath) ? publicPath : distPath;
  if (fs.existsSync(resolved)) {
    res.setHeader('Content-Type', contentType);
    return res.sendFile(resolved);
  }
  return res.status(404).type('text/plain').send('Not Found');
}

function escapeAttr(val: string): string {
  return val.replace(/"/g, '&quot;');
}

// Setup Vite middleware in dev or static files in production
async function startServer() {
  let viteDevServer: any = null;

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    viteDevServer = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
  }

  // Explicit route for llms.txt (plain text/markdown, never SPA fallback)
  app.get('/llms.txt', (_req: Request, res: Response) => {
    return servePublicOrDistFile(res, 'llms.txt', 'text/plain; charset=utf-8');
  });

  // Explicit route for robots.txt
  app.get('/robots.txt', (_req: Request, res: Response) => {
    const publicRobotsPath = path.resolve(__dirname, 'public', 'robots.txt');
    const distRobotsPath = path.resolve(__dirname, 'dist', 'robots.txt');
    const robotsPath = fs.existsSync(publicRobotsPath) ? publicRobotsPath : distRobotsPath;
    if (fs.existsSync(robotsPath)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.sendFile(robotsPath);
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(
      'User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: Claude-User\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Perplexity-User\nAllow: /\n\nUser-agent: Google-Extended\nAllow: /\n\nUser-agent: CCBot\nAllow: /\n\nUser-agent: Applebot-Extended\nAllow: /\n\nSitemap: https://gateready.ca/sitemap.xml\n'
    );
  });

  // Explicit routes for sitemap index and EN/FR sub-sitemaps
  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    return servePublicOrDistFile(res, 'sitemap.xml', 'application/xml; charset=utf-8');
  });
  app.get('/sitemap-en.xml', (_req: Request, res: Response) => {
    return servePublicOrDistFile(res, 'sitemap-en.xml', 'application/xml; charset=utf-8');
  });
  app.get('/sitemap-fr.xml', (_req: Request, res: Response) => {
    return servePublicOrDistFile(res, 'sitemap-fr.xml', 'application/xml; charset=utf-8');
  });

  async function sendTemplatedPage(
    req: Request,
    res: Response,
    meta: ReturnType<typeof getNotFoundPageHtml>['meta'],
    bodyHtml: string,
    statusCode: number,
    robotsDirective?: string,
    lang: AppLang = 'en-CA'
  ): Promise<boolean> {
    const isFr = lang === 'fr-CA';
    const indexPath = isProduction
      ? path.resolve(__dirname, 'dist', 'index.html')
      : path.resolve(__dirname, 'index.html');

    if (!fs.existsSync(indexPath)) {
      return false;
    }

    let template = fs.readFileSync(indexPath, 'utf-8');

    template = template.replace(/<html\s+lang="[^"]*">/, `<html lang="${lang}">`);
    template = template.replace(
      /<meta\s+property="og:locale"\s+content=".*?"\s*\/?>/,
      `<meta property="og:locale" content="${isFr ? 'fr_CA' : 'en_CA'}" />`
    );

    template = template.replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`);
    template = template.replace(
      /<meta\s+name="description"\s+content=".*?"\s*\/?>/,
      `<meta name="description" content="${escapeAttr(meta.description)}" />`
    );
    template = template.replace(
      /<meta\s+name="keywords"\s+content=".*?"\s*\/?>/,
      `<meta name="keywords" content="${escapeAttr(meta.keywords)}" />`
    );
    if (robotsDirective) {
      if (/<meta\s+name="robots"\s+content=".*?"\s*\/?>/i.test(template)) {
        template = template.replace(
          /<meta\s+name="robots"\s+content=".*?"\s*\/?>/i,
          `<meta name="robots" content="${robotsDirective}" />`
        );
      } else {
        template = template.replace('</head>', `<meta name="robots" content="${robotsDirective}" />\n  </head>`);
      }
    }
    template = template.replace(
      /<meta\s+property="og:title"\s+content=".*?"\s*\/?>/,
      `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
    );
    template = template.replace(
      /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/,
      `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
    );
    const canonicalUrl = getCanonicalUrl(meta.path, lang);
    template = template.replace(
      /<meta\s+property="og:url"\s+content=".*?"\s*\/?>/,
      `<meta property="og:url" content="${canonicalUrl}" />`
    );
    template = template.replace(
      /<meta\s+property="og:image"\s+content=".*?"\s*\/?>/,
      `<meta property="og:image" content="https://gateready.ca/thumbnail.jpg" />`
    );
    template = template.replace(
      /<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/,
      `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
    );
    template = template.replace(
      /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/,
      `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
    );
    template = template.replace(
      /<meta\s+name="twitter:image"\s+content=".*?"\s*\/?>/,
      `<meta name="twitter:image" content="https://gateready.ca/thumbnail.jpg" />`
    );
    template = template.replace(
      /<link\s+rel="canonical"\s+href=".*?"\s*\/?>/,
      `<link rel="canonical" href="${canonicalUrl}" />`
    );

    const localizedRoute = localizePath(meta.path, lang);
    const hreflangTags = buildHreflangHtml(localizedRoute);
    if (/<!-- HREFLANG_START -->[\s\S]*?<!-- HREFLANG_END -->/.test(template)) {
      template = template.replace(
        /<!-- HREFLANG_START -->[\s\S]*?<!-- HREFLANG_END -->/,
        `<!-- HREFLANG_START -->\n    ${hreflangTags}\n    <!-- HREFLANG_END -->`
      );
    } else {
      template = template.replace('</head>', `    ${hreflangTags}\n  </head>`);
    }

    const jsonLdScript = `<script id="gateready-jsonld" type="application/ld+json">${JSON.stringify(
      buildStructuredDataGraph(meta, lang)
    )}</script>`;
    if (/<!-- JSONLD_START -->[\s\S]*?<!-- JSONLD_END -->/.test(template)) {
      template = template.replace(
        /<!-- JSONLD_START -->[\s\S]*?<!-- JSONLD_END -->/,
        `<!-- JSONLD_START -->\n    ${jsonLdScript}\n    <!-- JSONLD_END -->`
      );
    } else {
      template = template.replace('</head>', `${jsonLdScript}\n  </head>`);
    }

    if (/<!-- ROOT_CONTENT_START -->[\s\S]*?<!-- ROOT_CONTENT_END -->/.test(template)) {
      template = template.replace(
        /<!-- ROOT_CONTENT_START -->[\s\S]*?<!-- ROOT_CONTENT_END -->/,
        `<!-- ROOT_CONTENT_START -->${bodyHtml}<!-- ROOT_CONTENT_END -->`
      );
    } else {
      template = template.replace(
        /<div id="root">[\s\S]*?<\/div>/,
        `<div id="root"><!-- ROOT_CONTENT_START -->${bodyHtml}<!-- ROOT_CONTENT_END --></div>`
      );
    }

    if (!isProduction && viteDevServer) {
      template = await viteDevServer.transformIndexHtml(req.originalUrl, template);
    }

    if (robotsDirective) {
      res.setHeader('X-Robots-Tag', robotsDirective);
    }
    res.status(statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).send(template);
    return true;
  }

  function hasRealStaticFile(pathname: string): boolean {
    if (!pathname || pathname === '/' || pathname.endsWith('.php')) {
      return false;
    }
    const rel = pathname.replace(/^\/+/, '');
    if (!rel || rel.includes('..') || rel.startsWith('cache/') || rel.startsWith('storage/')) {
      return false;
    }
    const candidates = [
      path.resolve(__dirname, 'public', rel),
      path.resolve(__dirname, 'dist', rel)
    ];
    for (const candidate of candidates) {
      const publicRoot = path.resolve(__dirname, 'public');
      const distRoot = path.resolve(__dirname, 'dist');
      if (
        (candidate.startsWith(publicRoot + path.sep) || candidate.startsWith(distRoot + path.sep)) &&
        fs.existsSync(candidate) &&
        fs.statSync(candidate).isFile()
      ) {
        return true;
      }
    }
    return false;
  }

  // Pre-rendered HTML routes for all EN + FR informational pages, 56 airline guides, intent hubs, and true HTTP 404
  app.get('*', async (req: Request, res: Response, next) => {
    const pathname = req.path.replace(/\/+$/, '') || '/';
    if (
      pathname.startsWith('/api') ||
      pathname.startsWith('/@') ||
      pathname.startsWith('/__vite') ||
      pathname.startsWith('/src/') ||
      pathname.startsWith('/node_modules/') ||
      pathname.startsWith('/assets/') ||
      hasRealStaticFile(pathname)
    ) {
      return next();
    }

    const lang = detectLangFromPath(pathname);
    const basePath = stripLangPrefix(pathname).replace(/\/+$/, '') || '/';

    // Known app workspace & checkout return routes (/dashboard, /return, /fr/dashboard, /fr/return): serve SPA shell cleanly (200 OK, noindex)
    if (basePath === '/dashboard' || basePath === '/return') {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      return next();
    }

    // Explicitly reject bogus/legacy dotted paths (e.g. .php), /cache/*, /storage/* as HTTP 404
    const isSuspiciousOrMissingAsset =
      pathname.includes('.') ||
      pathname === '/cache' ||
      pathname.startsWith('/cache/') ||
      pathname === '/storage' ||
      pathname.startsWith('/storage/');

    if (!isSuspiciousOrMissingAsset && basePath.startsWith('/airlines/')) {
      // 301 Permanent Redirect for non-canonical airline guide URLs / aliases (both EN and FR)
      const slug = basePath.replace(/^\/airlines\//, '');
      if (slug) {
        const match = getAirlineGuideByAnySlug(slug);
        if (match && !match.isCanonical) {
          return res.redirect(301, getCanonicalPathForLang(match.guide.canonicalPath, lang));
        }
      }
    }

    const pageData = isSuspiciousOrMissingAsset ? null : getPageHtmlContent(basePath, lang);
    try {
      if (pageData) {
        const sent = await sendTemplatedPage(req, res, pageData.meta, pageData.bodyHtml, 200, undefined, lang);
        if (sent) return;
        return next();
      }

      // Unrecognized path (including .php probes, /cache/*, /storage/*, unknown /fr/... or /airlines/<unknown> slugs): return true HTTP 404 + noindex, nofollow
      const notFound = getNotFoundPageHtml(req.path, lang);
      const sent = await sendTemplatedPage(
        req,
        res,
        notFound.meta,
        notFound.bodyHtml,
        404,
        'noindex, nofollow',
        lang
      );
      if (sent) return;
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      return res.status(404).type('text/html').send(lang === 'fr-CA' ? '<h1>Page introuvable</h1>' : '<h1>Page not found</h1>');
    } catch (e) {
      next(e);
    }
  });

  if (!isProduction && viteDevServer) {
    app.use(viteDevServer.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', async (req: Request, res: Response) => {
      const pathname = req.path.replace(/\/+$/, '') || '/';
      const lang = detectLangFromPath(pathname);
      const basePath = stripLangPrefix(pathname).replace(/\/+$/, '') || '/';
      if (!pathname.includes('.') && (basePath === '/' || basePath === '/dashboard' || basePath === '/return')) {
        if (basePath === '/dashboard' || basePath === '/return') {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
          const subDir = basePath === '/return' ? 'return' : 'dashboard';
          const shellPath =
            lang === 'fr-CA'
              ? path.resolve(__dirname, 'dist', 'fr', subDir, 'index.html')
              : path.resolve(__dirname, 'dist', subDir, 'index.html');
          if (fs.existsSync(shellPath)) {
            return res.sendFile(shellPath);
          }
        }
        const frIndex = path.resolve(__dirname, 'dist', 'fr', 'index.html');
        if (lang === 'fr-CA' && fs.existsSync(frIndex)) {
          return res.sendFile(frIndex);
        }
        return res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
      }
      const notFound = getNotFoundPageHtml(req.path, lang);
      const sent = await sendTemplatedPage(
        req,
        res,
        notFound.meta,
        notFound.bodyHtml,
        404,
        'noindex, nofollow',
        lang
      );
      if (!sent) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        const static404 = path.resolve(__dirname, 'dist', '404.html');
        if (fs.existsSync(static404)) {
          return res.status(404).sendFile(static404);
        }
        res.status(404).type('text/html').send('<h1>Page not found</h1>');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GateReady server running on http://0.0.0.0:${PORT}`);
    setTimeout(() => {
      processDueDepartureAlerts().catch((err) => {
        console.warn('[DepartureAlerts] Initial check failed:', err);
      });
    }, 5000);
    setInterval(() => {
      processDueDepartureAlerts().catch((err) => {
        console.warn('[DepartureAlerts] Periodic check failed:', err);
      });
    }, 60 * 1000);
  });
}

startServer().catch((err) => {
  console.error('Failed to start GateReady server:', err);
  process.exit(1);
});
