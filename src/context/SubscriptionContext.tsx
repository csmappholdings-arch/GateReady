import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { doc, getDoc, setDoc, onSnapshot, updateDoc, increment } from 'firebase/firestore';
import { db, getOrCreateAccountReferralCode } from '../lib/firebase';
import { Bag, BagType } from '../types/travel';
import { hasReachedValueMoment } from '../utils/valueMoment';
import { useLanguage } from '../i18n/LanguageContext';
import { clearAccountScopedStorage } from '../utils/accountStorage';
import { trackEventOnce } from '../utils/analytics';

export type SubscriptionTier = 'FREE' | 'SILVER' | 'GOLD' | 'PLATINUM';
export type PaidTier = 'SILVER' | 'GOLD' | 'PLATINUM';
export type BillingCycle = 'monthly' | 'yearly';
export type PaywallContext =
  | 'plans'
  | 'second_trip'
  | 'bag_limit'
  | 'traveler_limit'
  | 'return_tracking'
  | 'feature_unlock';

// Standard 10 hardcoded licenses providing exactly 1 month of access per use
export const HARDCODED_TEST_LICENSES = [
  'GR-Test-2026-1',
  'GR-Test-2026-2',
  'GR-Test-2026-3',
  'GR-Test-2026-4',
  'GR-Test-2026-5',
  'GR-Test-2026-6',
  'GR-Test-2026-7',
  'GR-Test-2026-8',
  'GR-Test-2026-9',
  'GR-Test-2026-10'
];

// Permanent Master License Keys that never expire (for owner use)
export const MASTER_LICENSE_KEYS = [
  'GR-MASTER-LIFETIME-ACCESS',
  'GR-MASTER-CSMAPPHOLDINGS-VIP',
  'GR-MASTER-2026-LIFETIME'
];

export function isMasterLicense(key: string): boolean {
  const norm = key.trim().toUpperCase().replace(/-/g, '');
  return MASTER_LICENSE_KEYS.some((k) => k.toUpperCase().replace(/-/g, '') === norm);
}

export function findMatchingLicense(key: string): { key: string; isMaster: boolean } | null {
  const norm = key.trim().toUpperCase().replace(/-/g, '');
  for (const master of MASTER_LICENSE_KEYS) {
    if (master.toUpperCase().replace(/-/g, '') === norm) {
      return { key: master, isMaster: true };
    }
  }
  for (const standard of HARDCODED_TEST_LICENSES) {
    if (standard.toUpperCase().replace(/-/g, '') === norm) {
      return { key: standard, isMaster: false };
    }
  }
  return null;
}

interface SubscriptionContextType {
  tier: SubscriptionTier;
  isPro: boolean;
  isStripeSubscribed: boolean;
  billingCycle: BillingCycle;
  subscriptionExpiresAt: string | null;
  manualLicenseKey: string | null;
  isMasterKey: boolean;
  isPaywallOpen: boolean;
  paywallReason: string | null;
  paywallContext: PaywallContext;
  paywallDefaultShowPlans: boolean;
  openPaywall: (
    reason?: string,
    options?: {
      defaultShowPlans?: boolean;
      userInitiated?: boolean;
      context?: PaywallContext;
      preValueNotice?: string;
      bypassValueMoment?: boolean;
    }
  ) => void;
  closePaywall: () => void;
  upgradeToTier: (tier: PaidTier, cycle: BillingCycle) => Promise<void>;
  upgradeToPro: (cycle: BillingCycle) => Promise<void>;
  cancelSubscription: () => Promise<void>;
  applyLicenseKey: (key: string) => { success: boolean; message: string };
  removeLicenseKey: () => void;
  canAddTraveler: (currentCount: number) => { allowed: boolean; reason?: string };
  canAddTrip: (currentCount: number) => { allowed: boolean; reason?: string };
  canAddBag: (existingBags: Bag[], newBagType: BagType) => { allowed: boolean; reason?: string };
  canUseCloudSync: () => boolean;
  // 7-day Platinum trial explicit & expiring (strictly linked to account creation)
  isTrialActive: boolean;
  isTrialExpired: boolean;
  trialExpiresAt: string | null;
  trialDaysRemaining: number;
  trialHoursRemaining: number;
  trialMinutesRemaining: number;
  trialSecondsRemaining: number;
  trialTimeLeftText: string;
  isTrialExpiringSoon: boolean;
  hasDismissedTrialExpiredNotice: boolean;
  dismissTrialExpiredNotice: () => void;
  // 1-month Referral Platinum (strictly linked to account creation & sign in)
  isReferralPlatinumActive: boolean;
  referralExpiresAt: string | null;
  referralTimeLeftText: string;
  referralDaysRemaining: number;
  referralHoursRemaining: number;
  referralMinutesRemaining: number;
  referralSecondsRemaining: number;
  isReferralExpiringSoon: boolean;
  // Pending anonymous referral detection
  hasPendingReferralCode: boolean;
  pendingReferralCode: string | null;
  clearPendingReferralCode: () => void;
  // Collaborative referral program
  referralCode: string;
  referralsCount: number;
  referralCreditsMonths: number;
  claimReferralBonus: () => void;
  // Tier resolution state for zero-flash sign up
  isResolvingTier: boolean;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

const SUBSCRIPTION_STORAGE_KEY = 'gateready_subscription_tier_v1';
const BILLING_STORAGE_KEY = 'gateready_subscription_cycle_v1';
const LICENSE_STORAGE_KEY = 'gateready_manual_license_key_v1';
const EXPIRY_STORAGE_KEY = 'gateready_subscription_expires_at_v1';
const TRIAL_STARTED_KEY = 'gateready_trial_started_at_v1';
const TRIAL_EXPIRES_KEY = 'gateready_trial_expires_at_v1';
const TRIAL_DISMISSED_KEY = 'gateready_trial_expired_dismissed_v1';
const REFERRAL_CODE_KEY = 'gateready_referral_code_v1';
const REFERRALS_COUNT_KEY = 'gateready_referrals_count_v1';
const REFERRAL_CREDITS_KEY = 'gateready_referral_credits_months_v1';
const REFERRAL_EXPIRES_KEY = 'gateready_referral_free_month_expires_at';
const STRIPE_SUBSCRIBED_KEY = 'gateready_stripe_subscribed_v1';

export const MAX_FREE_TRAVELERS = 1;
export const MAX_FREE_BAGS_TOTAL = 2;
export const MAX_FREE_ACTIVE_TRIPS = 1;

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, cachedUser, loading: authLoading, hasCachedAuth } = useAuth();
  const { isFr, isZh, pick } = useLanguage();

  // 7-day Platinum trial state - strictly tied to account creation
  const [trialExpiresAt, setTrialExpiresAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem(TRIAL_EXPIRES_KEY);
    } catch {
      return null;
    }
  });

  // 1-month Referral Platinum state - strictly tied to account creation
  const [referralFreeMonthExpiresAt, setReferralFreeMonthExpiresAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem(REFERRAL_EXPIRES_KEY);
    } catch {
      return null;
    }
  });

  // Track if cloud Firestore profile has loaded
  const [cloudProfileLoaded, setCloudProfileLoaded] = useState<boolean>(false);
  const prevAuthUidRef = useRef<string | null>(null);

  // Pending anonymous referral code in URL waiting for account creation
  const [pendingReferralCode, setPendingReferralCode] = useState<string | null>(() => {
    try {
      return localStorage.getItem('gateready_referred_by_code');
    } catch {
      return null;
    }
  });

  const clearPendingReferralCode = () => {
    try {
      localStorage.removeItem('gateready_referred_by_code');
    } catch {}
    setPendingReferralCode(null);
  };

  const hasPendingReferralCode = Boolean(!user && pendingReferralCode);

  const [hasDismissedTrialExpiredNotice, setHasDismissedTrialExpiredNotice] = useState<boolean>(() => {
    try {
      return localStorage.getItem(TRIAL_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const dismissTrialExpiredNotice = () => {
    setHasDismissedTrialExpiredNotice(true);
    try {
      localStorage.setItem(TRIAL_DISMISSED_KEY, 'true');
    } catch {}
  };

  // Real-time 1-second countdown tick for live countdown timers
  const [nowTick, setNowTick] = useState(Date.now());
  useEffect(() => {
    const interval = setInterval(() => {
      setNowTick(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const [manualLicenseKey, setManualLicenseKey] = useState<string | null>(() => {
    try {
      const savedKey = localStorage.getItem(LICENSE_STORAGE_KEY);
      if (!savedKey) return null;

      const match = findMatchingLicense(savedKey);
      if (!match) {
        localStorage.removeItem(LICENSE_STORAGE_KEY);
        return null;
      }

      if (match.isMaster) {
        return match.key;
      }

      // Check expiry for 1-month standard license
      const savedExpiry = localStorage.getItem(EXPIRY_STORAGE_KEY);
      if (savedExpiry) {
        const expiryTime = new Date(savedExpiry).getTime();
        if (Number.isFinite(expiryTime) && expiryTime <= Date.now()) {
          // Expired
          localStorage.removeItem(LICENSE_STORAGE_KEY);
          localStorage.removeItem(EXPIRY_STORAGE_KEY);
          localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'FREE');
          return null;
        }
      }
      return match.key;
    } catch {
      return null;
    }
  });

  const [subscriptionExpiresAt, setSubscriptionExpiresAt] = useState<string | null>(() => {
    try {
      const savedKey = localStorage.getItem(LICENSE_STORAGE_KEY);
      if (savedKey) {
        const match = findMatchingLicense(savedKey);
        if (match?.isMaster) return null; // Master key never expires
      }
      return localStorage.getItem(EXPIRY_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [isStripeSubscribed, setIsStripeSubscribed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STRIPE_SUBSCRIBED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const isMasterKey = manualLicenseKey ? isMasterLicense(manualLicenseKey) : false;

  const [tier, setTier] = useState<SubscriptionTier>(() => {
    try {
      const savedKey = localStorage.getItem(LICENSE_STORAGE_KEY);
      if (savedKey) {
        const match = findMatchingLicense(savedKey);
        if (match?.isMaster) return 'PLATINUM';

        const savedExpiry = localStorage.getItem(EXPIRY_STORAGE_KEY);
        if (savedExpiry) {
          const expiryTime = new Date(savedExpiry).getTime();
          if (Number.isFinite(expiryTime) && expiryTime <= Date.now()) {
            return 'FREE';
          }
        }
        return 'PLATINUM';
      }

      const saved = localStorage.getItem(SUBSCRIPTION_STORAGE_KEY);
      if (saved === 'SILVER' || saved === 'GOLD' || saved === 'PLATINUM') {
        const savedExpiry = localStorage.getItem(EXPIRY_STORAGE_KEY);
        if (savedExpiry) {
          const expiryTime = new Date(savedExpiry).getTime();
          if (Number.isFinite(expiryTime) && expiryTime <= Date.now()) {
            return 'FREE';
          }
        }
        return saved;
      }
      const cachedTier = localStorage.getItem('gateready_cached_user_tier');
      if (cachedTier === 'PLATINUM' || cachedTier === 'GOLD' || cachedTier === 'SILVER') {
        return cachedTier as SubscriptionTier;
      }
      const trialSaved = localStorage.getItem(TRIAL_EXPIRES_KEY);
      if (trialSaved) {
        const trialTime = new Date(trialSaved).getTime();
        if (Number.isFinite(trialTime) && trialTime > Date.now()) {
          return 'PLATINUM';
        }
      }
      const refSaved = localStorage.getItem(REFERRAL_EXPIRES_KEY);
      if (refSaved) {
        const refTime = new Date(refSaved).getTime();
        if (Number.isFinite(refTime) && refTime > Date.now()) {
          return 'PLATINUM';
        }
      }
      if (saved === 'FREE') return 'FREE';
    } catch {
      // Ignore
    }
    // Default to FREE for all non-subscribed visitors and anonymous guests
    return 'FREE';
  });

  const hasPaidLicense = Boolean(
    isStripeSubscribed ||
    manualLicenseKey ||
    subscriptionExpiresAt ||
    tier === 'SILVER' ||
    tier === 'GOLD' ||
    (tier === 'PLATINUM' && isMasterKey)
  );

  const hasUserAuth = Boolean(user || cachedUser);

  // 1-month Referral Platinum countdown calculation
  const referralDiffMs = (hasUserAuth && referralFreeMonthExpiresAt)
    ? Math.max(0, new Date(referralFreeMonthExpiresAt).getTime() - nowTick)
    : 0;

  const isReferralPlatinumActive = Boolean(
    hasUserAuth &&
    !isStripeSubscribed &&
    !manualLicenseKey &&
    !isMasterKey &&
    referralDiffMs > 0
  );
  const referralDaysRemaining = Math.floor(referralDiffMs / (24 * 60 * 60 * 1000));
  const referralHoursRemaining = Math.floor((referralDiffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const referralMinutesRemaining = Math.floor((referralDiffMs % (60 * 60 * 1000)) / (60 * 1000));
  const referralSecondsRemaining = Math.floor((referralDiffMs % 60000) / 1000);

  const referralTimeLeftText = isFr
    ? (referralDiffMs > 86400000
        ? `${referralDaysRemaining} j ${referralHoursRemaining} h rest.`
        : referralDiffMs > 3600000
          ? `${referralHoursRemaining} h ${referralMinutesRemaining} min`
          : `${referralMinutesRemaining} min ${referralSecondsRemaining} s`)
    : isZh
      ? (referralDiffMs > 86400000
          ? `剩余 ${referralDaysRemaining} 天 ${referralHoursRemaining} 小时`
          : referralDiffMs > 3600000
            ? `剩余 ${referralHoursRemaining} 小时 ${referralMinutesRemaining} 分钟`
            : `剩余 ${referralMinutesRemaining} 分 ${referralSecondsRemaining} 秒`)
      : (referralDiffMs > 86400000
          ? `${referralDaysRemaining}d ${referralHoursRemaining}h left`
          : referralDiffMs > 3600000
            ? `${referralHoursRemaining}h ${referralMinutesRemaining}m left`
            : `${referralMinutesRemaining}m ${referralSecondsRemaining}s left`);

  const isReferralExpiringSoon = isReferralPlatinumActive && referralDiffMs <= 3 * 24 * 60 * 60 * 1000;

  // 7-day Platinum trial countdown calculation (strictly linked to account creation)
  const trialDiffMs = (hasUserAuth && trialExpiresAt)
    ? Math.max(0, new Date(trialExpiresAt).getTime() - nowTick)
    : 0;

  const isTrialActive = Boolean(
    hasUserAuth && 
    !hasPaidLicense && 
    !isReferralPlatinumActive && 
    trialDiffMs > 0
  );
  const isTrialExpired = Boolean(
    hasUserAuth && 
    !hasPaidLicense && 
    !isReferralPlatinumActive && 
    trialExpiresAt !== null && 
    trialDiffMs <= 0
  );

  const trialDaysRemaining = Math.floor(trialDiffMs / (24 * 60 * 60 * 1000));
  const trialHoursRemaining = Math.floor((trialDiffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const trialMinutesRemaining = Math.floor((trialDiffMs % (60 * 60 * 1000)) / (60 * 1000));
  const trialSecondsRemaining = Math.floor((trialDiffMs % 60000) / 1000);

  const trialTimeLeftText = isFr
    ? (trialDiffMs > 86400000
        ? `${trialDaysRemaining} j ${trialHoursRemaining} h rest.`
        : trialDiffMs > 3600000
          ? `${trialHoursRemaining} h ${trialMinutesRemaining} min`
          : `${trialMinutesRemaining} min ${trialSecondsRemaining} s`)
    : isZh
      ? (trialDiffMs > 86400000
          ? `剩余 ${trialDaysRemaining} 天 ${trialHoursRemaining} 小时`
          : trialDiffMs > 3600000
            ? `剩余 ${trialHoursRemaining} 小时 ${trialMinutesRemaining} 分钟`
            : `剩余 ${trialMinutesRemaining} 分 ${trialSecondsRemaining} 秒`)
      : (trialDiffMs > 86400000
          ? `${trialDaysRemaining}d ${trialHoursRemaining}h left`
          : trialDiffMs > 3600000
            ? `${trialHoursRemaining}h ${trialMinutesRemaining}m left`
            : `${trialMinutesRemaining}m ${trialSecondsRemaining}s left`);

  const isTrialExpiringSoon = isTrialActive && trialDiffMs <= 2 * 24 * 60 * 60 * 1000;
  const isResolvingTier = Boolean(
    authLoading || (user && !cloudProfileLoaded && !isTrialActive && !isReferralPlatinumActive && !hasPaidLicense)
  );

  // Active tier arbitration: Paid > Referral Platinum (1 mo) > Account Trial (7 days) > Free
  useEffect(() => {
    if (hasPaidLicense) return;

    if (authLoading && hasCachedAuth) {
      // Hold previously confirmed tier while authentication is actively restoring
      return;
    }

    if (!user) {
      if (!authLoading && !cachedUser) {
        setCloudProfileLoaded(false);
        setTier('FREE');
        setIsStripeSubscribed(false);
        setManualLicenseKey(null);
        setSubscriptionExpiresAt(null);
        setTrialExpiresAt(null);
        setReferralFreeMonthExpiresAt(null);
        try {
          localStorage.removeItem('gateready_cached_user_tier');
          localStorage.removeItem(SUBSCRIPTION_STORAGE_KEY);
          localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
          localStorage.removeItem(LICENSE_STORAGE_KEY);
          localStorage.removeItem(EXPIRY_STORAGE_KEY);
          localStorage.removeItem(TRIAL_EXPIRES_KEY);
          localStorage.removeItem(REFERRAL_EXPIRES_KEY);
          localStorage.removeItem(REFERRAL_CODE_KEY);
        } catch {}
      }
      return;
    }

    if (isReferralPlatinumActive || isTrialActive) {
      setTier('PLATINUM');
      try {
        localStorage.setItem('gateready_cached_user_tier', 'PLATINUM');
        localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'PLATINUM');
      } catch {}
    } else if (!cloudProfileLoaded) {
      // User is authenticated, but cloud profile hasn't loaded yet.
      // Hold cached tier instead of flashing FREE
      const cached = localStorage.getItem('gateready_cached_user_tier');
      if (cached === 'PLATINUM' || cached === 'GOLD' || cached === 'SILVER') {
        setTier(cached as SubscriptionTier);
      } else {
        setTier('FREE');
      }
    } else {
      setTier('FREE');
      try {
        localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'FREE');
        localStorage.setItem('gateready_cached_user_tier', 'FREE');
      } catch {}
    }
  }, [user, cachedUser, authLoading, hasCachedAuth, hasPaidLicense, isReferralPlatinumActive, isTrialActive, cloudProfileLoaded]);

  // Referral program state (Feature 3: tied strictly to authenticated accounts)
  const [referralCode, setReferralCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(REFERRAL_CODE_KEY);
      return saved || '';
    } catch {
      return '';
    }
  });

  const [referralsCount, setReferralsCount] = useState<number>(0);
  const [referralCreditsMonths, setReferralCreditsMonths] = useState<number>(0);

  // Reset subscription & referral state whenever signed-in UID changes
  useEffect(() => {
    const nextUid = user?.uid || null;
    const prevUid = prevAuthUidRef.current;
    if (prevUid && prevUid !== nextUid) {
      setCloudProfileLoaded(false);
      setTier('FREE');
      setIsStripeSubscribed(false);
      setManualLicenseKey(null);
      setSubscriptionExpiresAt(null);
      setTrialExpiresAt(null);
      setReferralFreeMonthExpiresAt(null);
      setReferralCode('');
      setReferralsCount(0);
      setReferralCreditsMonths(0);
      clearAccountScopedStorage({ uidToPurge: prevUid });
    }
    if (nextUid) {
      prevAuthUidRef.current = nextUid;
    } else if (!authLoading) {
      prevAuthUidRef.current = null;
    }
  }, [user?.uid, authLoading]);

  // Sync persistent referral code, stats, trial, and referral credit from Firestore when signed in
  useEffect(() => {
    if (!user) {
      if (!authLoading && !cachedUser) {
        setReferralCode('');
        setReferralsCount(0);
        setReferralCreditsMonths(0);
        setTrialExpiresAt(null);
        setReferralFreeMonthExpiresAt(null);
      }
      return;
    }

    let isMounted = true;
    setCloudProfileLoaded(false);

    // Ensure user has a persistent code registered
    getOrCreateAccountReferralCode(user.uid).then((res) => {
      if (isMounted && res.code) {
        setReferralCode(res.code);
        setReferralsCount(res.referralsCount);
        setReferralCreditsMonths(res.referralCreditsMonths);
        try {
          localStorage.setItem(REFERRAL_CODE_KEY, res.code);
        } catch {}
      }
    }).catch((e) => console.warn('Could not initialize referral code:', e));

    // Listen to real-time user stats, trial, and referral bonus updates
    const userRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (isMounted) {
        setCloudProfileLoaded(true);
      }
      if (snapshot.exists() && isMounted) {
        const data = snapshot.data();

        // Referral stats
        if (data.referralCode) {
          setReferralCode(data.referralCode);
          try { localStorage.setItem(REFERRAL_CODE_KEY, data.referralCode); } catch {}
        }
        if (typeof data.referralsCount === 'number') {
          setReferralsCount(data.referralsCount);
        }
        if (typeof data.referralCreditsMonths === 'number') {
          setReferralCreditsMonths(data.referralCreditsMonths);
        }

        // Referral 1-month Free Platinum tracking
        if (data.referralFreeMonthExpiresAt) {
          setReferralFreeMonthExpiresAt(data.referralFreeMonthExpiresAt);
          try {
            localStorage.setItem(REFERRAL_EXPIRES_KEY, data.referralFreeMonthExpiresAt);
          } catch {}
        } else {
          setReferralFreeMonthExpiresAt(null);
        }

        // Real-time paid subscription sync from Firestore (including Stripe webhook grants and revocations)
        const rawTier = data.subscriptionTier;
        const isMaster = Boolean(
          data.isMasterKey ||
            (data.manualLicenseKey && isMasterLicense(String(data.manualLicenseKey)))
        );
        const expiresAt = typeof data.subscriptionExpiresAt === 'string' ? data.subscriptionExpiresAt : null;

        if (
          data.isSubscribed === true &&
          (rawTier === 'SILVER' || rawTier === 'GOLD' || rawTier === 'PLATINUM' || rawTier === 'PRO')
        ) {
          const mappedTier: PaidTier =
            rawTier === 'SILVER' ? 'SILVER' : rawTier === 'GOLD' ? 'GOLD' : 'PLATINUM';
          if (expiresAt && !isMaster && new Date(expiresAt).getTime() <= Date.now()) {
            setTier('FREE');
            setIsStripeSubscribed(false);
            setManualLicenseKey(null);
            setSubscriptionExpiresAt(null);
            try {
              localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'FREE');
              localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
              localStorage.removeItem(LICENSE_STORAGE_KEY);
              localStorage.removeItem(EXPIRY_STORAGE_KEY);
              localStorage.removeItem('gateready_cached_user_tier');
            } catch {}
          } else {
            const stripeSub = !isMaster && !data.manualLicenseKey;
            setTier(mappedTier);
            setIsStripeSubscribed(stripeSub);
            if (data.subscriptionBillingCycle === 'monthly' || data.subscriptionBillingCycle === 'yearly') {
              setBillingCycle(data.subscriptionBillingCycle);
              try {
                localStorage.setItem(BILLING_STORAGE_KEY, data.subscriptionBillingCycle);
              } catch {}
            }
            setSubscriptionExpiresAt(isMaster ? null : expiresAt);
            if (data.manualLicenseKey) {
              setManualLicenseKey(String(data.manualLicenseKey));
              try {
                localStorage.setItem(LICENSE_STORAGE_KEY, String(data.manualLicenseKey));
              } catch {}
            } else {
              setManualLicenseKey(null);
              try {
                localStorage.removeItem(LICENSE_STORAGE_KEY);
              } catch {}
            }
            if (expiresAt && !isMaster) {
              try {
                localStorage.setItem(EXPIRY_STORAGE_KEY, expiresAt);
              } catch {}
            } else {
              try {
                localStorage.removeItem(EXPIRY_STORAGE_KEY);
              } catch {}
            }
            try {
              localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, mappedTier);
              localStorage.setItem('gateready_cached_user_tier', mappedTier);
              if (stripeSub) {
                localStorage.setItem(STRIPE_SUBSCRIBED_KEY, 'true');
              } else {
                localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
              }
            } catch {}
          }
        } else if (data.isSubscribed === false || (rawTier === 'FREE' && !data.manualLicenseKey && !isMaster)) {
          let wasStripeSubscriber = false;
          try {
            wasStripeSubscriber = localStorage.getItem(STRIPE_SUBSCRIBED_KEY) === 'true';
          } catch {}
          if (wasStripeSubscriber) {
            trackEventOnce(
              'subscription_cancelled',
              { reason: 'stripe_ended' },
              `sub_cancelled:${user.uid}:${String(data.updatedAt || 'stripe')}`,
              { persist: true }
            );
          }
          setIsStripeSubscribed(false);
          setManualLicenseKey(null);
          setSubscriptionExpiresAt(null);
          setTier('FREE');
          try {
            localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
            localStorage.removeItem(LICENSE_STORAGE_KEY);
            localStorage.removeItem(EXPIRY_STORAGE_KEY);
            localStorage.removeItem('gateready_cached_user_tier');
            localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'FREE');
          } catch {}
        }

        // 7-day trial tracking (strictly linked to account creation)
        if (data.trialExpiresAt) {
          setTrialExpiresAt(data.trialExpiresAt);
          try {
            localStorage.setItem(TRIAL_EXPIRES_KEY, data.trialExpiresAt);
          } catch {}
        } else if (!data.trialStartedAt) {
          // Initialize 7-day Platinum trial immediately on account creation
          const now = Date.now();
          const trialExpires = new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString();
          setDoc(userRef, {
            trialStartedAt: new Date(now).toISOString(),
            trialExpiresAt: trialExpires,
            trialUsed: true,
            updatedAt: new Date(now).toISOString()
          }, { merge: true }).catch((err) => console.warn('Failed to initialize account trial:', err));
          setTrialExpiresAt(trialExpires);
          trackEventOnce(
            'trial_started',
            { tier: 'PLATINUM', duration_days: 7 },
            `trial_started:${user.uid}`,
            { persist: true }
          );
        }
      }
    }, (err) => console.warn('Referral snapshot listener warning:', err));

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [user, authLoading, cachedUser]);

  // Live simulator / claim handler: each referral provides 1 month of free Platinum
  const claimReferralBonus = () => {
    if (!user) {
      openPaywall(
        pick(
          'Sign in or create a free account to track and apply referral bonuses to your account.',
          'Connectez-vous ou créez un compte gratuit pour appliquer vos primes de parrainage à votre profil.',
          '请登录或创建免费账户，以记录并将推荐奖励应用至您的个人资料。'
        )
      );
      return;
    }

    const oneMonthMs = 30 * 24 * 60 * 60 * 1000;
    const currentExp = referralFreeMonthExpiresAt ? new Date(referralFreeMonthExpiresAt).getTime() : Date.now();
    const base = Math.max(Date.now(), currentExp);
    const newExp = new Date(base + oneMonthMs).toISOString();

    setReferralsCount((prev) => prev + 1);
    setReferralCreditsMonths((prev) => prev + 1);
    setReferralFreeMonthExpiresAt(newExp);
    try {
      localStorage.setItem(REFERRAL_EXPIRES_KEY, newExp);
      if (!isStripeSubscribed && !isMasterKey && !manualLicenseKey) {
        localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'PLATINUM');
      }
    } catch {}

    const userRef = doc(db, 'users', user.uid);
    const referralPayload: Record<string, unknown> = {
      referralsCount: increment(1),
      referralCreditsMonths: increment(1),
      referralFreeMonthExpiresAt: newExp,
      updatedAt: new Date().toISOString()
    };
    if (!isStripeSubscribed && !isMasterKey && !manualLicenseKey) {
      referralPayload.subscriptionTier = 'PLATINUM';
    }
    updateDoc(userRef, referralPayload).catch((e) => console.warn('Failed to update live referral credit:', e));
  };

  const [billingCycle, setBillingCycle] = useState<BillingCycle>(() => {
    try {
      const saved = localStorage.getItem(BILLING_STORAGE_KEY);
      if (saved === 'yearly' || saved === 'monthly') return saved;
    } catch {
      // Ignore
    }
    return 'yearly';
  });

  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [paywallReason, setPaywallReason] = useState<string | null>(null);
  const [paywallDefaultShowPlans, setPaywallDefaultShowPlans] = useState(false);

  // Sync subscription from Firestore when user signs in
  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    const fetchUserSubscription = async () => {
      try {
        const userRef = doc(db, 'users', user.uid);
        const snapshot = await getDoc(userRef);
        if (isMounted) {
          setCloudProfileLoaded(true);
        }
        if (snapshot.exists()) {
          const data = snapshot.data();
          const rawTier = data.subscriptionTier;
          const isMaster = Boolean(
            data.isMasterKey ||
            (data.manualLicenseKey && isMasterLicense(String(data.manualLicenseKey)))
          );
          if (
            (data.isSubscribed === true || Boolean(data.manualLicenseKey) || isMaster) &&
            (rawTier === 'SILVER' || rawTier === 'GOLD' || rawTier === 'PLATINUM' || rawTier === 'PRO')
          ) {
            const mappedTier: PaidTier = rawTier === 'SILVER' ? 'SILVER' : rawTier === 'GOLD' ? 'GOLD' : 'PLATINUM';
            const expiresAt = typeof data.subscriptionExpiresAt === 'string' ? data.subscriptionExpiresAt : null;

            // Check if standard key expired
            if (expiresAt && !isMaster && new Date(expiresAt).getTime() <= Date.now()) {
              if (isMounted) {
                setTier('FREE');
                setIsStripeSubscribed(false);
                setManualLicenseKey(null);
                setSubscriptionExpiresAt(null);
                try {
                  localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'FREE');
                  localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
                  localStorage.removeItem(LICENSE_STORAGE_KEY);
                  localStorage.removeItem(EXPIRY_STORAGE_KEY);
                } catch {
                  // Ignore
                }
              }
            } else if (isMounted) {
              const stripeSub = Boolean(data.isSubscribed === true && !isMaster && !data.manualLicenseKey);
              setTier(mappedTier);
              setIsStripeSubscribed(stripeSub);
              setBillingCycle(data.subscriptionBillingCycle || 'yearly');
              setSubscriptionExpiresAt(isMaster ? null : (expiresAt || null));
              if (data.manualLicenseKey) {
                setManualLicenseKey(data.manualLicenseKey);
                try {
                  localStorage.setItem(LICENSE_STORAGE_KEY, data.manualLicenseKey);
                } catch {
                  // Ignore
                }
              }
              if (expiresAt && !isMaster) {
                try {
                  localStorage.setItem(EXPIRY_STORAGE_KEY, expiresAt);
                } catch {
                  // Ignore
                }
              }
              try {
                localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, mappedTier);
                if (stripeSub) {
                  localStorage.setItem(STRIPE_SUBSCRIBED_KEY, 'true');
                } else {
                  localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
                }
              } catch {
                // Ignore
              }
            }
          } else if (isMounted && data.isSubscribed === false) {
            setIsStripeSubscribed(false);
            try {
              localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
            } catch {}
          }
        }
      } catch (err) {
        console.warn('Error fetching subscription state from cloud:', err);
      }
    };

    fetchUserSubscription();
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Periodic expiration enforcement for standard 1-month licenses
  useEffect(() => {
    if (!subscriptionExpiresAt || isMasterKey) return;

    const checkExpiration = () => {
      const expiryTime = new Date(subscriptionExpiresAt).getTime();
      if (Number.isFinite(expiryTime) && expiryTime <= Date.now()) {
        setTier('FREE');
        setIsStripeSubscribed(false);
        setManualLicenseKey(null);
        setSubscriptionExpiresAt(null);
        try {
          localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
          localStorage.removeItem(LICENSE_STORAGE_KEY);
          localStorage.removeItem(EXPIRY_STORAGE_KEY);
          localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'FREE');
        } catch {
          // Ignore
        }
      }
    };

    checkExpiration();
    const timer = setInterval(checkExpiration, 60000);
    return () => clearInterval(timer);
  }, [subscriptionExpiresAt, isMasterKey]);

  // Sync effective companionCap ('PLATINUM' | 'GOLD' | 'NONE') to /users/{uid} for Firestore Rules enforcement
  const lastSyncedCompanionCapRef = useRef<string | null>(null);
  useEffect(() => {
    if (!user) {
      lastSyncedCompanionCapRef.current = null;
      return;
    }
    if (!cloudProfileLoaded && !hasPaidLicense) return;

    const effectiveCap: 'PLATINUM' | 'GOLD' | 'NONE' =
      tier === 'PLATINUM' || isMasterKey || isTrialActive || isReferralPlatinumActive
        ? 'PLATINUM'
        : tier === 'GOLD'
          ? 'GOLD'
          : 'NONE';

    const syncKey = `${user.uid}:${effectiveCap}`;
    if (lastSyncedCompanionCapRef.current === syncKey) return;
    lastSyncedCompanionCapRef.current = syncKey;

    setDoc(
      doc(db, 'users', user.uid),
      {
        companionCap: effectiveCap,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    ).catch((err) => {
      console.warn('Failed to sync companionCap to cloud:', err);
    });
  }, [user, cloudProfileLoaded, hasPaidLicense, tier, isMasterKey, isTrialActive, isReferralPlatinumActive]);

  // Persist locally
  useEffect(() => {
    try {
      localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, tier);
      localStorage.setItem(BILLING_STORAGE_KEY, billingCycle);
    } catch {
      // Ignore
    }
  }, [tier, billingCycle]);

  const [paywallContext, setPaywallContext] = useState<PaywallContext>('plans');

  const openPaywall = (
    reason?: string,
    options?: {
      defaultShowPlans?: boolean;
      userInitiated?: boolean;
      context?: PaywallContext;
      preValueNotice?: string;
      bypassValueMoment?: boolean;
    }
  ) => {
    if (!hasReachedValueMoment() && !options?.bypassValueMoment && !options?.userInitiated) {
      if (typeof window !== 'undefined') {
        const neutralNotice =
          options?.preValueNotice ||
          (options?.context === 'second_trip'
            ? pick(
                'Finish packing this trip first — your second trip unlocks with a plan.',
                'Terminez d’abord de préparer ce voyage — votre deuxième voyage se débloque avec un forfait.',
                '请先完成当前行程的打包规划 — 升级会员套餐即可解锁多行程。'
              )
            : pick(
                'Finish packing your current trip first — plan upgrades unlock after your first packed item or readiness check.',
                'Terminez d’abord de préparer votre voyage actuel — les forfaits payants se débloquent après votre premier article emballé ou contrôle de préparation.',
                '请先规划当前行程 — 添加首件物品或完成一次出发准备度检查后即可查看升级方案。'
              ));
        window.dispatchEvent(
          new CustomEvent('gateready:soft-limit-notice', {
            detail: { message: neutralNotice }
          })
        );
      }
      return;
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gateready:clear-soft-limit-notice'));
    }
    const resolvedContext: PaywallContext = options?.context || (reason ? 'feature_unlock' : 'plans');
    const showPlans = options?.defaultShowPlans ?? !reason;
    setPaywallContext(resolvedContext);
    setPaywallReason(reason || null);
    setPaywallDefaultShowPlans(showPlans);
    setIsPaywallOpen(true);
  };

  const closePaywall = () => {
    setIsPaywallOpen(false);
    setPaywallReason(null);
    setPaywallContext('plans');
    setPaywallDefaultShowPlans(false);
  };

  const upgradeToTier = async (newTier: PaidTier, cycle: BillingCycle) => {
    const nextPeriod = new Date();
    if (cycle === 'yearly') {
      nextPeriod.setFullYear(nextPeriod.getFullYear() + 1);
    } else {
      nextPeriod.setMonth(nextPeriod.getMonth() + 1);
    }
    const expiryStr = nextPeriod.toISOString();

    setTier(newTier);
    setIsStripeSubscribed(true);
    setBillingCycle(cycle);
    setSubscriptionExpiresAt(expiryStr);
    closePaywall();

    try {
      localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, newTier);
      localStorage.setItem(STRIPE_SUBSCRIBED_KEY, 'true');
      localStorage.setItem(BILLING_STORAGE_KEY, cycle);
      localStorage.setItem(EXPIRY_STORAGE_KEY, expiryStr);
    } catch {
      // Ignore
    }

    // Persist to Firestore if signed in
    if (user) {
      try {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {
          subscriptionTier: newTier,
          subscriptionBillingCycle: cycle,
          isSubscribed: true,
          isMasterKey: false,
          subscriptionExpiresAt: expiryStr,
          companionCap: newTier === 'PLATINUM' ? 'PLATINUM' : newTier === 'GOLD' ? 'GOLD' : 'NONE',
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.warn('Failed to sync subscription to Firestore:', err);
      }
    }
  };

  const upgradeToPro = async (cycle: BillingCycle) => {
    await upgradeToTier('GOLD', cycle);
  };

  const cancelSubscription = async () => {
    const previousTier = tier;
    trackEventOnce(
      'subscription_cancelled',
      { previous_tier: previousTier, reason: 'user_cancelled' },
      `sub_cancelled:${user?.uid || 'guest'}:${Date.now()}`
    );
    setTier('FREE');
    setIsStripeSubscribed(false);
    setSubscriptionExpiresAt(null);
    setManualLicenseKey(null);

    try {
      localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'FREE');
      localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
      localStorage.removeItem(LICENSE_STORAGE_KEY);
      localStorage.removeItem(EXPIRY_STORAGE_KEY);
    } catch {
      // Ignore
    }

    if (user) {
      try {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {
          subscriptionTier: 'FREE',
          isSubscribed: false,
          isMasterKey: false,
          manualLicenseKey: null,
          subscriptionExpiresAt: null,
          companionCap: isTrialActive || isReferralPlatinumActive ? 'PLATINUM' : 'NONE',
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.warn('Failed to update canceled subscription in cloud:', err);
      }
    }
  };

  const applyLicenseKey = (rawKey: string): { success: boolean; message: string } => {
    const trimmed = rawKey.trim();
    if (!trimmed) {
      return {
        success: false,
        message: pick('Please enter a license key.', 'Veuillez saisir une clé de licence.', '请输入授权码。')
      };
    }

    const match = findMatchingLicense(trimmed);

    if (!match) {
      return {
        success: false,
        message: pick(
          'Invalid license key. Please check your code and try again.',
          'Clé de licence invalide. Vérifiez votre code et réessayez.',
          '授权码无效，请核对后重试。'
        )
      };
    }

    const validKey = match.key;

    // MASTER LICENSE KEY: NEVER EXPIRES
    if (match.isMaster) {
      setManualLicenseKey(validKey);
      setIsStripeSubscribed(false);
      setTier('PLATINUM');
      setSubscriptionExpiresAt(null);

      try {
        localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
        localStorage.setItem(LICENSE_STORAGE_KEY, validKey);
        localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'PLATINUM');
        localStorage.removeItem(EXPIRY_STORAGE_KEY);
      } catch {
        // Ignore
      }

      if (user) {
        const userRef = doc(db, 'users', user.uid);
        setDoc(
          userRef,
          {
            subscriptionTier: 'PLATINUM',
            manualLicenseKey: validKey,
            isSubscribed: true,
            isMasterKey: true,
            subscriptionExpiresAt: null,
            companionCap: 'PLATINUM',
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        ).catch((err) => {
          console.warn('Failed to save master license to cloud:', err);
        });
      }

      return {
        success: true,
        message: pick(
          'Master license verified! Permanent Gate Ready Platinum unlocked with lifetime, non-expiring access.',
          'Licence maître vérifiée ! Accès permanent GateReady Platinum débloqué à vie.',
          '主授权码验证成功！已永久解锁 GateReady Platinum 全享会员权益。'
        )
      };
    }

    // STANDARD LICENSE KEY: EXACTLY 1 MONTH OF ACCESS PER USE
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + 1);
    const expiryStr = expiryDate.toISOString();

    setManualLicenseKey(validKey);
    setIsStripeSubscribed(false);
    setTier('PLATINUM');
    setBillingCycle('monthly');
    setSubscriptionExpiresAt(expiryStr);

    try {
      localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
      localStorage.setItem(LICENSE_STORAGE_KEY, validKey);
      localStorage.setItem(EXPIRY_STORAGE_KEY, expiryStr);
      localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'PLATINUM');
      localStorage.setItem(BILLING_STORAGE_KEY, 'monthly');
    } catch {
      // Ignore
    }

    if (user) {
      const userRef = doc(db, 'users', user.uid);
      setDoc(
        userRef,
        {
          subscriptionTier: 'PLATINUM',
          subscriptionBillingCycle: 'monthly',
          manualLicenseKey: validKey,
          isSubscribed: true,
          isMasterKey: false,
          subscriptionExpiresAt: expiryStr,
          companionCap: 'PLATINUM',
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      ).catch((err) => {
        console.warn('Failed to save manual license to cloud:', err);
      });
    }

    const formattedExpiry = expiryDate.toLocaleDateString(isFr ? 'fr-CA' : isZh ? 'zh-CN' : undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    return {
      success: true,
      message: pick(
        `Pro license verified! 1 month of Gate Ready Platinum activated (valid until ${formattedExpiry}).`,
        `Licence Pro vérifiée ! 1 mois de GateReady Platinum activé (valide jusqu’au ${formattedExpiry}).`,
        `会员授权码验证成功！已激活 1 个月 GateReady Platinum 会员（有效期至 ${formattedExpiry}）。`
      )
    };
  };

  const removeLicenseKey = () => {
    setManualLicenseKey(null);
    setIsStripeSubscribed(false);
    setTier('FREE');
    setSubscriptionExpiresAt(null);

    try {
      localStorage.removeItem(STRIPE_SUBSCRIBED_KEY);
      localStorage.removeItem(LICENSE_STORAGE_KEY);
      localStorage.removeItem(EXPIRY_STORAGE_KEY);
      localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, 'FREE');
    } catch {
      // Ignore
    }

    if (user) {
      const userRef = doc(db, 'users', user.uid);
      setDoc(
        userRef,
        {
          subscriptionTier: 'FREE',
          manualLicenseKey: null,
          isSubscribed: false,
          isMasterKey: false,
          subscriptionExpiresAt: null,
          companionCap: isTrialActive || isReferralPlatinumActive ? 'PLATINUM' : 'NONE',
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      ).catch((err) => {
        console.warn('Failed to clear license key in cloud:', err);
      });
    }
  };

  // Rule 1: Travelers limit
  // Free: 1 traveler
  // Silver: 1 traveler
  // Gold: 2 travelers
  // Platinum: Unlimited travelers
  const canAddTraveler = (currentCount: number) => {
    if (tier === 'PLATINUM' || isMasterKey) {
      return { allowed: true };
    }
    if (tier === 'GOLD') {
      if (currentCount >= 2) {
        return {
          allowed: false,
          reason: pick(
            'Gold plan includes up to 2 travelers. Upgrade to Platinum for unlimited travelers and family sharing.',
            'Le forfait Gold inclut jusqu’à 2 voyageurs. Passez à Platinum pour des voyageurs illimités et le partage familial.',
            'Gold 套餐最多包含 2 位旅客。升级至 Platinum 即可畅享无限旅客人数与家庭共享。'
          )
        };
      }
      return { allowed: true };
    }
    if (tier === 'SILVER') {
      if (currentCount >= 1) {
        return {
          allowed: false,
          reason: pick(
            'Silver plan includes 1 traveler. Upgrade to Gold (2 travelers) or Platinum (unlimited) to pack for companions.',
            'Le forfait Silver inclut 1 voyageur. Passez à Gold (2 voyageurs) ou Platinum (illimité) pour vos accompagnateurs.',
            'Silver 套餐包含 1 位旅客。升级至 Gold（2 位旅客）或 Platinum（无限旅客）即可为同行旅伴规划行李。'
          )
        };
      }
      return { allowed: true };
    }
    // Free plan
    if (currentCount >= MAX_FREE_TRAVELERS) {
      return {
        allowed: false,
        reason: pick(
          'Free plan allows 1 traveler. Try everything free for 7 days — the 7-day full Platinum trial auto-activates on free signup, no card, drops back to Free at day 7 — or see plans for Gold (2 travelers) or Platinum (unlimited).',
          'Le forfait Free autorise 1 voyageur. Essayez tout gratuitement pendant 7 jours — l’essai complet Platinum de 7 jours s’active à l’inscription gratuite, sans carte requise, puis revient à Free le 7e jour — ou consultez Gold (2 voyageurs) et Platinum (illimité).',
          'Free 免费版允许添加 1 位旅客。免费注册即可畅享 7 天完整版 Platinum 试用 — 无需绑定银行卡，第 7 天自动恢复为 Free 免费版 — 或查看 Gold（2 位旅客）与 Platinum（无限旅客）方案。'
        )
      };
    }
    return { allowed: true };
  };

  // Rule 2: Active trips limit
  // Free: 1 active trip
  // Silver: 2 active trips
  // Gold: Unlimited
  // Platinum: Unlimited
  const canAddTrip = (currentCount: number) => {
    if (tier === 'PLATINUM' || tier === 'GOLD' || isMasterKey) {
      return { allowed: true };
    }
    if (tier === 'SILVER') {
      if (currentCount >= 2) {
        return {
          allowed: false,
          reason: pick(
            'Silver plan includes 2 active trips. Upgrade to Gold or Platinum for unlimited active trips.',
            'Le forfait Silver inclut 2 voyages actifs. Passez à Gold ou Platinum pour des voyages actifs illimités.',
            'Silver 套餐包含 2 个当前行程。升级至 Gold 或 Platinum 即可解锁无限当前行程。'
          )
        };
      }
      return { allowed: true };
    }
    // Free plan
    if (currentCount >= MAX_FREE_ACTIVE_TRIPS) {
      return {
        allowed: false,
        reason: pick(
          'Free plan includes 1 active trip. Try everything free for 7 days — the 7-day full Platinum trial auto-activates on free signup, no card, drops back to Free at day 7.',
          'Le forfait Free inclut 1 voyage actif. Essayez tout gratuitement pendant 7 jours — l’essai complet Platinum de 7 jours s’active à l’inscription gratuite, sans carte requise, puis revient à Free le 7e jour.',
          'Free 免费版包含 1 个当前行程。免费注册即可自动激活 7 天完整版 Platinum 试用 — 无需绑定银行卡，第 7 天自动恢复为 Free 免费版。'
        )
      };
    }
    return { allowed: true };
  };

  // Rule 3: Bags limit
  // Free: 2 bags total, max 1 checked bag, 1 of each type
  // Silver, Gold, Platinum: Unlimited bags
  const canAddBag = (existingBags: Bag[], newBagType: BagType) => {
    if (tier === 'SILVER' || tier === 'GOLD' || tier === 'PLATINUM' || isMasterKey) {
      return { allowed: true };
    }

    // 1. Hard checked-bag cap for Free Plan (max 1 checked bag)
    if (newBagType === 'CHECKED' && existingBags.some((b) => b.type === 'CHECKED')) {
      return {
        allowed: false,
        reason: pick(
          'Free plan allows 1 Checked Bag per trip (up to 2 bags total). Try everything free for 7 days — the 7-day full Platinum trial auto-activates on free signup, no card, drops back to Free at day 7.',
          'Le forfait Free autorise 1 bagage enregistré par voyage (jusqu’à 2 bagages au total). Essayez tout gratuitement pendant 7 jours — l’essai complet Platinum s’active à l’inscription gratuite, sans carte requise.',
          'Free 免费版每个行程仅限 1 件托运行李（最多共 2 件行李）。免费注册即可自动激活 7 天完整版 Platinum 试用 — 无需绑定银行卡，第 7 天自动恢复为 Free 免费版。'
        )
      };
    }

    // 2. Hard total bag cap for Free Plan (max 2 bags total)
    if (existingBags.length >= MAX_FREE_BAGS_TOTAL) {
      return {
        allowed: false,
        reason: newBagType === 'CHECKED'
          ? pick(
              'Free plan allows 1 Checked Bag per trip (up to 2 bags total). Try everything free for 7 days — the 7-day full Platinum trial auto-activates on free signup, no card, drops back to Free at day 7.',
              'Le forfait Free autorise 1 bagage enregistré par voyage (jusqu’à 2 bagages au total). Essayez tout gratuitement pendant 7 jours — sans carte requise.',
              'Free 免费版每个行程仅限 1 件托运行李（最多共 2 件行李）。免费注册即可畅享 7 天完整版试用 — 无需绑定银行卡。'
            )
          : pick(
              'Free plan includes up to 2 bags per trip. Try everything free for 7 days — the 7-day full Platinum trial auto-activates on free signup, no card, drops back to Free at day 7.',
              'Le forfait Free inclut jusqu’à 2 bagages par voyage. Essayez tout gratuitement pendant 7 jours — sans carte requise.',
              'Free 免费版每个行程最多包含 2 件行李。免费注册即可畅享 7 天完整版试用 — 无需绑定银行卡。'
            )
      };
    }

    // 3. Max 1 of any bag type on Free Plan
    const hasSameType = existingBags.some((b) => b.type === newBagType);
    if (hasSameType) {
      const bagLabel = pick(
        newBagType === 'PERSONAL' ? 'Personal Item' : newBagType === 'CARRY_ON' ? 'Carry-On' : 'Checked Bag',
        newBagType === 'PERSONAL' ? 'article personnel' : newBagType === 'CARRY_ON' ? 'bagage de cabine' : 'bagage enregistré',
        newBagType === 'PERSONAL' ? '个人物品' : newBagType === 'CARRY_ON' ? '随身行李' : '托运行李'
      );
      return {
        allowed: false,
        reason: pick(
          `Free plan allows 1 ${bagLabel} per trip (up to 2 bags total). Try everything free for 7 days — the 7-day full Platinum trial auto-activates on free signup, no card, drops back to Free at day 7.`,
          `Le forfait Free autorise 1 ${bagLabel} par voyage (jusqu’à 2 bagages au total). Essayez tout gratuitement pendant 7 jours — sans carte requise.`,
          `Free 免费版每个行程限添 1 件${bagLabel}（最多共 2 件行李）。免费注册即可畅享 7 天完整版试用 — 无需绑定银行卡。`
        )
      };
    }

    return { allowed: true };
  };

  // Rule 4: Multi-device cloud sync
  // Free accounts get basic cloud sync of their own lists across their own devices (core signup incentive);
  // Gold/Platinum sync additionally covers family members, multiple travelers, and shared multi-device groups.
  const canUseCloudSync = () => {
    return true; // Basic personal cloud sync is free for all authenticated accounts
  };

  const isPro = tier !== 'FREE';

  return (
    <SubscriptionContext.Provider
      value={{
        tier,
        isPro,
        isStripeSubscribed,
        billingCycle,
        subscriptionExpiresAt,
        manualLicenseKey,
        isMasterKey,
        isPaywallOpen,
        paywallReason,
        paywallContext,
        paywallDefaultShowPlans,
        openPaywall,
        closePaywall,
        upgradeToTier,
        upgradeToPro,
        cancelSubscription,
        applyLicenseKey,
        removeLicenseKey,
        canAddTraveler,
        canAddTrip,
        canAddBag,
        canUseCloudSync,
        isTrialActive,
        isTrialExpired,
        trialExpiresAt,
        trialDaysRemaining,
        trialHoursRemaining,
        trialMinutesRemaining,
        trialSecondsRemaining,
        trialTimeLeftText,
        isTrialExpiringSoon,
        hasDismissedTrialExpiredNotice,
        dismissTrialExpiredNotice,
        isReferralPlatinumActive,
        referralExpiresAt: referralFreeMonthExpiresAt,
        referralTimeLeftText,
        referralDaysRemaining,
        referralHoursRemaining,
        referralMinutesRemaining,
        referralSecondsRemaining,
        isReferralExpiringSoon,
        hasPendingReferralCode,
        pendingReferralCode,
        clearPendingReferralCode,
        referralCode,
        referralsCount,
        referralCreditsMonths,
        claimReferralBonus,
        isResolvingTier
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};

export const useSubscriptionOptional = () => {
  return useContext(SubscriptionContext);
};
