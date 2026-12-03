/**
 * Centralized helpers for scoping and clearing account-specific browser storage
 * so signing out, switching accounts, or deleting an account never leaks data
 * between accounts in the same browser.
 */

export const LAST_AUTH_UID_KEY = 'gateready_last_auth_uid_v1';
export const CACHED_AUTH_KEY = 'gateready_cached_auth_state';
export const CACHED_USER_TIER_KEY = 'gateready_cached_user_tier';

export const WALLET_STORAGE_PREFIX = 'gateready_travel_wallet_v1';

export const SIGNED_IN_CLEARABLE_LOCAL_KEYS = [
  CACHED_AUTH_KEY,
  CACHED_USER_TIER_KEY,
  'gateready_trips_data_v2',
  'gateready_trips_data_v1',
  'gateready_trips_v1',
  'gateready_deleted_trip_ids_v1',
  'gateready_deleted_trip_ids',
  'gateready_active_trip_id',
  'gateready_trips_history_v1',
  'gateready_luggage_library_v1',
  'gateready_demo_luggage_cleared',
  'gateready_custom_templates_v1',
  'gateready_in_app_notifications_v1',
  'gateready_notification_prefs_v1',
  'gateready_subscription_tier_v1',
  'gateready_subscription_cycle_v1',
  'gateready_manual_license_key_v1',
  'gateready_subscription_expires_at_v1',
  'gateready_trial_started_at_v1',
  'gateready_trial_expires_at_v1',
  'gateready_trial_expires_at',
  'gateready_trial_expired_dismissed_v1',
  'gateready_referral_code_v1',
  'gateready_referral_code',
  'gateready_referrals_count_v1',
  'gateready_referral_credits_months_v1',
  'gateready_referral_free_month_expires_at',
  'gateready_email_verify_dismissed',
  'gateready_save_gate_dismissed'
] as const;

export const SIGNED_IN_CLEARABLE_SESSION_KEYS = [
  'gateready_active_shared_trip_v1',
  'gateready_value_moment_v1',
  'gateready_save_gate_session_dismissed'
] as const;

export function getWalletStorageKey(uid?: string | null): string {
  return uid ? `${WALLET_STORAGE_PREFIX}:${uid}` : `${WALLET_STORAGE_PREFIX}:guest`;
}

export function getLastAuthUid(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(LAST_AUTH_UID_KEY);
  } catch {
    return null;
  }
}

export function setLastAuthUid(uid: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (uid) {
      localStorage.setItem(LAST_AUTH_UID_KEY, uid);
    } else {
      localStorage.removeItem(LAST_AUTH_UID_KEY);
    }
  } catch {}
}

/**
 * Clears all account-specific caches in localStorage and sessionStorage.
 * Preserves non-sensitive global display preferences (theme, weight/temp units)
 * unless explicitly requested, while ensuring zero leakage of trips, wallet,
 * subscription, referrals, notifications, or luggage library between users.
 */
export function clearAccountScopedStorage(options?: {
  uidToPurge?: string | null;
  clearGuestWallet?: boolean;
  clearPendingReferralAttribution?: boolean;
}): void {
  if (typeof window === 'undefined') return;
  try {
    for (const key of SIGNED_IN_CLEARABLE_LOCAL_KEYS) {
      localStorage.removeItem(key);
    }
    // Remove legacy unscoped wallet key so it can never merge into another account
    localStorage.removeItem(WALLET_STORAGE_PREFIX);
    if (options?.uidToPurge) {
      localStorage.removeItem(getWalletStorageKey(options.uidToPurge));
    }
    if (options?.clearGuestWallet) {
      localStorage.removeItem(getWalletStorageKey(null));
    }
    if (options?.clearPendingReferralAttribution) {
      localStorage.removeItem('gateready_referred_by_code');
    }
    localStorage.removeItem(LAST_AUTH_KEY_COMPAT);
  } catch {}

  try {
    for (const key of SIGNED_IN_CLEARABLE_SESSION_KEYS) {
      sessionStorage.removeItem(key);
    }
  } catch {}
}

const LAST_AUTH_KEY_COMPAT = LAST_AUTH_UID_KEY;
