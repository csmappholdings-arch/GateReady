import { getAnalytics, logEvent, isSupported } from 'firebase/analytics';
import { app, hasAnalyticsConsent } from '../lib/firebase';

// GA4 & Conversion Funnel Events
export const FUNNEL_EVENT_NAMES = [
  'homepage_view',
  'sample_demo_started',
  'registration_started',
  'registration_completed',
  'first_trip_created',
  'pricing_page_viewed',
  'trial_started',
  'subscription_started',
  'payment_succeeded',
  'subscription_cancelled'
] as const;

export type FunnelEventName = (typeof FUNNEL_EVENT_NAMES)[number];

export type AnalyticsEventType =
  | FunnelEventName
  | 'primary_cta_click'
  | 'secondary_cta_click'
  | 'trip_preview_started'
  | 'trip_preview_completed'
  | 'trip_updated'
  | 'first_suitcase_added'
  | 'first_packing_checklist_created'
  | 'subscription_plan_selected'
  | 'subscription_upgrade_completed'
  // Engagement & Retention Events
  | 'dashboard_view'
  | 'trip_workspace_open'
  | 'readiness_score_view'
  | 'packing_template_applied'
  | 'personal_template_saved'
  | 'luggage_profile_saved'
  | 'luggage_profile_applied'
  | 'document_checklist_toggle'
  | 'reminder_notification_click'
  | 'traveler_category_set'
  | 'trip_share_invite_create'
  | 'suitcase_weight_updated'
  // User Experience & Onboarding Events
  | 'onboarding_started'
  | 'onboarding_completed'
  | 'onboarding_skipped'
  | 'dashboard_feature_clicked'
  | 'premium_feature_clicked'
  | 'upgrade_page_viewed'
  | 'upgrade_button_clicked'
  // Free Tool & Guide Discovery Events
  | 'free_tool_opened'
  | 'airline_guide_viewed'
  // Interactive Product Showcase Events
  | 'product_showcase_tab_selected'
  | 'product_showcase_cta_click'
  | 'showcase_global_cta_start_trip'
  | 'showcase_global_cta_pricing';

export interface AnalyticsEventParams {
  [key: string]: string | number | boolean | undefined;
}

export type FunnelCounterMap = Record<FunnelEventName, number>;

export const FUNNEL_COUNTERS_STORAGE_KEY = 'gateready_funnel_counters_v1';
const DEDUPE_STORAGE_PREFIX = 'gateready_evt_once:';
const inMemoryDedupeKeys = new Set<string>();

const SENSITIVE_KEY_PATTERN =
  /(email|mail|pass(word)?|pwd|secret|token|auth|passport|card|cvv|cvc|iban|ssn|sin|phone|tel|uid|user_?id|customer_?name|display_?name|full_?name|address|street|postal|zip|dob|birth|ip_?address)/i;

const EMAIL_VALUE_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const JWT_VALUE_PATTERN = /^eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/;
const CARD_DIGITS_PATTERN = /\b\d{13,19}\b/;

let analyticsInstance: ReturnType<typeof getAnalytics> | null = null;
let analyticsInitAttempted = false;

function ensureAnalyticsInstance(): ReturnType<typeof getAnalytics> | null {
  if (typeof window === 'undefined' || !hasAnalyticsConsent()) {
    return null;
  }
  if (!analyticsInitAttempted) {
    analyticsInitAttempted = true;
    isSupported()
      .then((supported) => {
        if (supported && hasAnalyticsConsent()) {
          analyticsInstance = getAnalytics(app);
        }
      })
      .catch(() => null);
  }
  return analyticsInstance;
}

if (typeof window !== 'undefined' && hasAnalyticsConsent()) {
  ensureAnalyticsInstance();
}

export function createEmptyFunnelCounters(): FunnelCounterMap {
  return {
    homepage_view: 0,
    sample_demo_started: 0,
    registration_started: 0,
    registration_completed: 0,
    first_trip_created: 0,
    pricing_page_viewed: 0,
    trial_started: 0,
    subscription_started: 0,
    payment_succeeded: 0,
    subscription_cancelled: 0
  };
}

/**
 * Strips any PII, auth credentials, passport numbers, payment details, or free-text identifiers.
 */
export function sanitizeAnalyticsParams(
  params: AnalyticsEventParams = {}
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};

  for (const [key, rawVal] of Object.entries(params)) {
    if (rawVal === undefined || rawVal === null) continue;
    if (SENSITIVE_KEY_PATTERN.test(key)) continue;

    if (typeof rawVal === 'boolean') {
      clean[key] = rawVal;
      continue;
    }

    if (typeof rawVal === 'number') {
      if (Number.isFinite(rawVal)) {
        clean[key] = rawVal;
      }
      continue;
    }

    if (typeof rawVal === 'string') {
      const trimmed = rawVal.trim();
      if (!trimmed) continue;
      if (
        EMAIL_VALUE_PATTERN.test(trimmed) ||
        JWT_VALUE_PATTERN.test(trimmed) ||
        CARD_DIGITS_PATTERN.test(trimmed)
      ) {
        continue;
      }
      clean[key] = trimmed.length > 120 ? trimmed.slice(0, 120) : trimmed;
    }
  }

  return clean;
}

export function isFunnelEventName(name: AnalyticsEventType): name is FunnelEventName {
  return (FUNNEL_EVENT_NAMES as readonly string[]).includes(name);
}

export function getRecordedFunnelCounters(): FunnelCounterMap {
  const base = createEmptyFunnelCounters();
  if (typeof window === 'undefined') return base;
  try {
    const raw = localStorage.getItem(FUNNEL_COUNTERS_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<Record<string, unknown>>;
    for (const evt of FUNNEL_EVENT_NAMES) {
      const val = parsed[evt];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        base[evt] = Math.floor(val);
      }
    }
  } catch {
    return createEmptyFunnelCounters();
  }
  return base;
}

export function resetRecordedFunnelCounters(): void {
  inMemoryDedupeKeys.clear();
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(FUNNEL_COUNTERS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function incrementFunnelCounterIfConsented(eventName: FunnelEventName): void {
  if (typeof window === 'undefined' || !hasAnalyticsConsent()) return;
  try {
    const current = getRecordedFunnelCounters();
    current[eventName] = (current[eventName] ?? 0) + 1;
    localStorage.setItem(FUNNEL_COUNTERS_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Privacy-conscious, consent-gated event tracking for GateReady.
 * Never transmits PII, passwords, payment credentials, or passport numbers,
 * and never logs analytics cookies/events when explicit consent is absent.
 */
export function trackEvent(eventName: AnalyticsEventType, params: AnalyticsEventParams = {}): boolean {
  try {
    if (!hasAnalyticsConsent()) {
      return false;
    }

    const sanitizedParams = {
      ...sanitizeAnalyticsParams(params),
      timestamp: new Date().toISOString()
    };

    const instance = ensureAnalyticsInstance();
    if (instance) {
      logEvent(instance, eventName, sanitizedParams);
    }

    if (typeof window !== 'undefined' && Array.isArray((window as unknown as { dataLayer?: unknown[] }).dataLayer)) {
      (window as unknown as { dataLayer: unknown[] }).dataLayer.push({
        event: eventName,
        ...sanitizedParams
      });
    }

    if (typeof window !== 'undefined' && typeof (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag === 'function') {
      (window as unknown as { gtag: (...args: unknown[]) => void }).gtag('event', eventName, sanitizedParams);
    }

    if (isFunnelEventName(eventName)) {
      incrementFunnelCounterIfConsented(eventName);
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Fires an analytics event at most once per dedupeKey in the current session
 * (or persistently across sessions when persist=true).
 * Respects analytics consent; never marks deduplicated if consent was not granted.
 */
export function trackEventOnce(
  eventName: AnalyticsEventType,
  params: AnalyticsEventParams = {},
  dedupeKey: string = eventName,
  options?: { persist?: boolean }
): boolean {
  if (!hasAnalyticsConsent()) {
    return false;
  }

  const normalizedKey = `${DEDUPE_STORAGE_PREFIX}${dedupeKey}`;
  if (inMemoryDedupeKeys.has(normalizedKey)) {
    return false;
  }

  if (typeof window !== 'undefined') {
    try {
      const storage = options?.persist ? window.localStorage : window.sessionStorage;
      if (storage.getItem(normalizedKey) === '1') {
        inMemoryDedupeKeys.add(normalizedKey);
        return false;
      }
      storage.setItem(normalizedKey, '1');
    } catch {
      // Fallback to in-memory set only
    }
  }

  inMemoryDedupeKeys.add(normalizedKey);
  return trackEvent(eventName, params);
}
