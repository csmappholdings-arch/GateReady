import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  GithubAuthProvider,
  EmailAuthProvider,
  signInWithPopup, 
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  getAdditionalUserInfo,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  ActionCodeSettings,
  deleteUser
} from 'firebase/auth';
import { 
  getFirestore, 
  initializeFirestore,
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  collection, 
  onSnapshot, 
  deleteDoc, 
  getDocFromServer,
  writeBatch,
  addDoc,
  updateDoc,
  increment
} from 'firebase/firestore';
import { getAnalytics, logEvent, isSupported } from 'firebase/analytics';
import { PersonalItem, SharedPackingList, Trip } from '../types/travel';
import { AppLang, detectLangFromPath, pickLang } from '../i18n/config';
import { buildSharedPackingListPayload, isValidShareTokenFormat } from '../utils/sharedListSanitizer';

const getPathLang = (): AppLang =>
  typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA';

export const firebaseConfig = {
  projectId: "gate-ready-prod",
  appId: "1:552388040767:web:949defa48893b1f734808a",
  apiKey: "AIzaSyBb4IgPnw9iHN7bMb16ZT9-E4zGf3ZZOuY",
  authDomain: "gate-ready-prod.firebaseapp.com",
  firestoreDatabaseId: "(default)",
  storageBucket: "gate-ready-prod.firebasestorage.app",
  messagingSenderId: "552388040767",
  measurementId: "G-YXZC4N8L1T",
  oAuthClientId: "",
  recaptchaSiteKey: ""
};

// Initialize Firebase App
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const githubProvider = new GithubAuthProvider();

// Initialize Cloud Firestore (ignoreUndefinedProperties prevents transient nested undefined fields from aborting saves)
export const db = (() => {
  const dbId = (firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)')
    ? firebaseConfig.firestoreDatabaseId
    : undefined;
  try {
    return dbId
      ? initializeFirestore(app, { ignoreUndefinedProperties: true }, dbId)
      : initializeFirestore(app, { ignoreUndefinedProperties: true });
  } catch {
    return dbId ? getFirestore(app, dbId) : getFirestore(app);
  }
})();

export function stripUndefinedDeep<T>(value: T): T {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(value as Record<string, any>)) {
    if (v !== undefined) {
      out[k] = stripUndefinedDeep(v);
    }
  }
  return out as T;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  options?: { rethrow?: boolean }
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  if (options?.rethrow !== false) {
    throw new Error(JSON.stringify(errInfo));
  }
  return errInfo;
}

// Skill Requirement: Validate connection to Firestore on startup
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore client is offline. Operating in offline/cached mode.');
    }
    return false;
  }
}
testConnection();

// Auth Helpers
export async function signInWithGoogle(): Promise<{ user: User; isNewUser: boolean }> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  const isNew = Boolean(getAdditionalUserInfo(result)?.isNewUser);
  await syncUserProfile(user);
  if (isNew) {
    await attributeReferralOnSignup(user.uid, user.email || undefined);
    await getOrCreateAccountReferralCode(user.uid);
  }
  return { user, isNewUser: isNew };
}

export async function signInWithGithub(): Promise<{ user: User; isNewUser: boolean }> {
  const result = await signInWithPopup(auth, githubProvider);
  const user = result.user;
  const isNew = Boolean(getAdditionalUserInfo(result)?.isNewUser);
  await syncUserProfile(user);
  if (isNew) {
    await attributeReferralOnSignup(user.uid, user.email || undefined);
    await getOrCreateAccountReferralCode(user.uid);
  }
  return { user, isNewUser: isNew };
}

async function dispatchBrandedVerificationEmail(
  user: User,
  lang?: AppLang
): Promise<void> {
  const resolvedLang: AppLang = lang || getPathLang();
  const idToken = await user.getIdToken();
  const resp = await fetch('/api/send-verification-email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify({ lang: resolvedLang })
  });
  if (!resp.ok) {
    const payload = (await resp.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error || 'Failed to send verification email.');
  }
}

export async function signUpWithEmail(
  email: string,
  pass: string,
  name?: string,
  lang: AppLang = 'en-CA'
): Promise<User> {
  const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
  const user = userCredential.user;
  if (name && name.trim()) {
    try {
      await updateProfile(user, { displayName: name.trim() });
    } catch (e) {
      console.warn('Could not set displayName on signup:', e);
    }
  }
  try {
    await dispatchBrandedVerificationEmail(user, lang);
  } catch (evErr) {
    console.warn('Branded verification email failed to send:', evErr);
  }
  await syncUserProfile(user);
  await attributeReferralOnSignup(user.uid, user.email || undefined);
  await getOrCreateAccountReferralCode(user.uid);
  return user;
}

export async function resendVerificationEmail(
  user: User,
  lang?: AppLang
): Promise<void> {
  if (!user) {
    const activeLang = lang || getPathLang();
    throw new Error(
      pickLang(
        activeLang,
        'No user is currently signed in.',
        'Aucun utilisateur n’est actuellement connecté.',
        '当前没有已登录的账户。'
      )
    );
  }
  await dispatchBrandedVerificationEmail(user, lang);
}

export async function signInWithEmail(email: string, pass: string): Promise<User> {
  const userCredential = await signInWithEmailAndPassword(auth, email, pass);
  const user = userCredential.user;
  await syncUserProfile(user);
  return user;
}

const AUTHORIZED_AUTH_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  'gateready.ca',
  'www.gateready.ca',
  'gate-ready-prod.firebaseapp.com',
  'gate-ready-prod.web.app'
]);

export async function resetPassword(email: string, lang: AppLang = 'en-CA'): Promise<void> {
  const activeLang = lang || getPathLang();
  const normalizedEmail = (email || '').trim();
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    const invalidErr = new Error(
      pickLang(
        activeLang,
        'Please enter a valid email address.',
        'Veuillez entrer une adresse courriel valide.',
        '请输入有效的电子邮箱地址。'
      )
    );
    (invalidErr as any).code = 'auth/invalid-email';
    throw invalidErr;
  }

  auth.languageCode = activeLang === 'fr-CA' ? 'fr' : activeLang === 'zh-Hans' ? 'zh-CN' : 'en';

  let actionCodeSettings: ActionCodeSettings | undefined;
  if (typeof window !== 'undefined' && AUTHORIZED_AUTH_HOSTS.has(window.location.hostname)) {
    actionCodeSettings = {
      url: `${window.location.origin}${activeLang === 'fr-CA' ? '/fr/' : activeLang === 'zh-Hans' ? '/zh/' : '/'}`,
      handleCodeInApp: false
    };
  }

  try {
    if (actionCodeSettings) {
      await sendPasswordResetEmail(auth, normalizedEmail, actionCodeSettings);
    } else {
      await sendPasswordResetEmail(auth, normalizedEmail);
    }
  } catch (err: any) {
    if (
      actionCodeSettings &&
      (err?.code === 'auth/unauthorized-continue-uri' || err?.code === 'auth/invalid-continue-uri')
    ) {
      await sendPasswordResetEmail(auth, normalizedEmail);
      return;
    }
    throw err;
  }
}

export function getCurrentUserAuthProviders(): string[] {
  const currentUser = auth.currentUser;
  if (!currentUser) return [];
  return (currentUser.providerData || []).map((p) => p.providerId).filter(Boolean);
}

export async function reauthenticateCurrentUser(password?: string): Promise<void> {
  const activeLang = getPathLang();
  const currentUser = auth.currentUser;
  if (!currentUser) {
    const err = new Error(
      pickLang(
        activeLang,
        'No authenticated user session found.',
        'Aucune session authentifiée active n’a été trouvée.',
        '未找到已登录的账户会话。'
      )
    );
    (err as any).code = 'auth/requires-recent-login';
    throw err;
  }

  const providers = getCurrentUserAuthProviders();
  if (providers.includes('password')) {
    if (!currentUser.email) {
      throw new Error(
        pickLang(
          activeLang,
          'Cannot re-authenticate an email/password account without an email address.',
          'Impossible de revérifier un compte courriel sans adresse courriel.',
          '没有电子邮箱地址，无法重新验证邮箱密码账户。'
        )
      );
    }
    if (!password || !password.trim()) {
      const err = new Error(
        pickLang(
          activeLang,
          'Please enter your current password to continue.',
          'Veuillez entrer votre mot de passe actuel pour continuer.',
          '请输入当前密码以继续操作。'
        )
      );
      (err as any).code = 'auth/wrong-password';
      throw err;
    }
    const cred = EmailAuthProvider.credential(currentUser.email, password);
    await reauthenticateWithCredential(currentUser, cred);
    return;
  }

  if (providers.includes('google.com')) {
    await reauthenticateWithPopup(currentUser, googleProvider);
    return;
  }

  if (providers.includes('github.com')) {
    await reauthenticateWithPopup(currentUser, githubProvider);
    return;
  }

  const err = new Error(
    pickLang(
      activeLang,
      'Please sign in again to verify your identity.',
      'Veuillez vous reconnecter pour confirmer votre identité.',
      '请重新登录以验证您的身份。'
    )
  );
  (err as any).code = 'auth/requires-recent-login';
  throw err;
}

export async function signOutUser(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (err) {
    console.warn('Sign-out client warning (e.g. user already deleted):', err);
  }
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!user) return;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const data = snap.exists() ? snap.data() : null;

    const updatePayload: Record<string, any> = {
      userId: user.uid,
      email: user.email || '',
      emailLower: (user.email || '').trim().toLowerCase(),
      displayName: user.displayName || 'Traveler',
      photoURL: user.photoURL || '',
      updatedAt: new Date().toISOString()
    };

    // Free 7-day trial is linked strictly to when an account is created
    if (!data?.trialStartedAt) {
      const now = Date.now();
      updatePayload.trialStartedAt = new Date(now).toISOString();
      updatePayload.trialExpiresAt = new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString();
      updatePayload.trialUsed = true;
    }

    await setDoc(userRef, updatePayload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`, { rethrow: false });
  }
}

export const ANALYTICS_CONSENT_STORAGE_KEY = 'gateready_analytics_consent';

export function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY) === 'granted';
  } catch {
    return false;
  }
}

// Analytics initialization and event helper (gated strictly behind explicit consent; no analytics cookies without consent)
let analyticsInstance: any = null;
if (typeof window !== 'undefined' && hasAnalyticsConsent()) {
  isSupported().then((supported) => {
    if (supported && hasAnalyticsConsent()) {
      analyticsInstance = getAnalytics(app);
    }
  }).catch(() => null);
}

export function trackAccountCreated(method: 'google' | 'github' | 'email', origin: 'save_gate' | 'header' | 'referral' | 'workspace_banner') {
  try {
    if (analyticsInstance && hasAnalyticsConsent()) {
      logEvent(analyticsInstance, 'account_created', {
        method,
        origin,
        timestamp: new Date().toISOString()
      });
    }
  } catch (e) {
    console.warn('Analytics log failed:', e);
  }
}

// Email Capture Helper for Feature 2 ("Email me my list")
export async function recordCapturedEmail(data: {
  email: string;
  tripName?: string;
  totalItems?: number;
  source?: string;
}): Promise<void> {
  try {
    const capturedRef = collection(db, 'captured_emails');
    await addDoc(capturedRef, {
      email: data.email.trim().toLowerCase(),
      tripName: data.tripName || 'Upcoming Trip',
      totalItems: data.totalItems || 0,
      source: data.source || 'print_manifest',
      capturedAt: new Date().toISOString(),
      consentNote: 'User opted into receiving packing list and occasional product updates with 1-click unsubscribe.'
    });
    console.log(`[CapturedEmail] Saved email lead: ${data.email}`);
  } catch (err) {
    console.warn('Failed to record captured email in Firestore:', err);
  }
}

// Persistent Account Referral Helper for Feature 3
export async function getOrCreateAccountReferralCode(userId: string): Promise<{
  code: string;
  referralsCount: number;
  referralCreditsMonths: number;
}> {
  if (!userId) {
    return { code: 'GR-START', referralsCount: 0, referralCreditsMonths: 0 };
  }

  try {
    const userRef = doc(db, 'users', userId);
    const snap = await getDoc(userRef);
    const data = snap.exists() ? snap.data() : null;

    if (data?.referralCode) {
      return {
        code: data.referralCode,
        referralsCount: typeof data.referralsCount === 'number' ? data.referralsCount : 0,
        referralCreditsMonths: typeof data.referralCreditsMonths === 'number' ? data.referralCreditsMonths : 0
      };
    }

    // Generate clean new 6-char alphanumeric code e.g. GR-8K2N9P
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rand = '';
    for (let i = 0; i < 6; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const chosenCode = `GR-${rand}`;

    // Register code in referral_codes collection
    try {
      const codeRef = doc(db, 'referral_codes', chosenCode);
      await setDoc(codeRef, {
        code: chosenCode,
        ownerUid: userId,
        createdAt: new Date().toISOString()
      }, { merge: true });
    } catch (e) {
      console.warn('Error saving code registry:', e);
    }

    // Update user profile with persistent code
    await setDoc(userRef, {
      referralCode: chosenCode,
      referralsCount: 0,
      referralCreditsMonths: 0,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    // Store in localStorage as sync cache
    try {
      localStorage.setItem('gateready_referral_code_v1', chosenCode);
    } catch {}

    return {
      code: chosenCode,
      referralsCount: 0,
      referralCreditsMonths: 0
    };
  } catch (err) {
    console.error('Error in getOrCreateAccountReferralCode:', err);
    return { code: 'GR-START', referralsCount: 0, referralCreditsMonths: 0 };
  }
}

// Attribute referral at signup time
// Grants 1 FREE MONTH of Platinum to the new user AND extends 1 month of Platinum to the referrer
export async function attributeReferralOnSignup(newUserId: string, newUserEmail?: string): Promise<{
  attributed: boolean;
  referrerCode?: string;
  expiresAt?: string;
}> {
  try {
    let refCode = '';
    try {
      refCode = localStorage.getItem('gateready_referred_by_code') || '';
    } catch {}

    if (!refCode || !refCode.trim()) return { attributed: false };
    const cleanCode = refCode.trim().toUpperCase();

    // Look up code owner in referral_codes registry
    const codeRef = doc(db, 'referral_codes', cleanCode);
    const codeSnap = await getDoc(codeRef);
    let ownerUid = codeSnap.exists() ? codeSnap.data()?.ownerUid : null;

    // Do not attribute if self-referral
    if (ownerUid === newUserId) {
      try { localStorage.removeItem('gateready_referred_by_code'); } catch {}
      return { attributed: false };
    }

    const now = Date.now();
    const oneMonthMs = 30 * 24 * 60 * 60 * 1000;
    const newUserExpiresAt = new Date(now + oneMonthMs).toISOString();

    // Mandatory: Apply 1 FREE MONTH of Platinum to the NEW user who created an account
    const newUserRef = doc(db, 'users', newUserId);
    await setDoc(newUserRef, {
      hasClaimedReferralMonth: true,
      referralFreeMonthStartedAt: new Date(now).toISOString(),
      referralFreeMonthExpiresAt: newUserExpiresAt,
      referredByCode: cleanCode,
      subscriptionTier: 'PLATINUM',
      updatedAt: new Date(now).toISOString()
    }, { merge: true });

    try {
      localStorage.setItem('gateready_referral_free_month_expires_at', newUserExpiresAt);
      localStorage.setItem('gateready_subscription_tier_v1', 'PLATINUM');
    } catch {}

    // Record attribution event in referrals collection
    const refEventDoc = doc(collection(db, 'referrals'));
    await setDoc(refEventDoc, {
      referrerCode: cleanCode,
      referrerUid: ownerUid || 'unknown',
      newUserId,
      newUserEmail: newUserEmail || '',
      freeMonthExpiresAt: newUserExpiresAt,
      createdAt: new Date().toISOString()
    });

    // Credit the referrer: Each one provides 1 month of free platinum account
    if (ownerUid) {
      const referrerUserRef = doc(db, 'users', ownerUid);
      try {
        const referrerSnap = await getDoc(referrerUserRef);
        let refExpires = now + oneMonthMs;
        if (referrerSnap.exists()) {
          const refData = referrerSnap.data();
          if (refData?.referralFreeMonthExpiresAt) {
            const existingTime = new Date(refData.referralFreeMonthExpiresAt).getTime();
            if (Number.isFinite(existingTime) && existingTime > now) {
              refExpires = existingTime + oneMonthMs;
            }
          }
        }
        const refExpiresStr = new Date(refExpires).toISOString();
        await updateDoc(referrerUserRef, {
          referralsCount: increment(1),
          referralCreditsMonths: increment(1),
          referralFreeMonthExpiresAt: refExpiresStr,
          updatedAt: new Date().toISOString()
        });
      } catch (e) {
        console.warn('Could not update referrer count:', e);
      }
    }

    console.log(`[Referral] Attributed signup for ${newUserId} to referrer ${cleanCode} with 1 month Platinum valid until ${newUserExpiresAt}`);

    // Clean up stored referral code
    try {
      localStorage.removeItem('gateready_referred_by_code');
    } catch {}

    return {
      attributed: true,
      referrerCode: cleanCode,
      expiresAt: newUserExpiresAt
    };
  } catch (err) {
    console.warn('Failed to attribute referral:', err);
    return { attributed: false };
  }
}

export function mapCloudTripData(
  tripId: string,
  ownerUid: string,
  data: Record<string, any>,
  ownerMeta?: { ownerName?: string; ownerEmail?: string }
): Trip {
  return {
    id: tripId,
    ownerUid: data.userId || ownerUid,
    ...(ownerMeta?.ownerName ? { ownerName: ownerMeta.ownerName } : {}),
    ...(ownerMeta?.ownerEmail ? { ownerEmail: ownerMeta.ownerEmail } : {}),
    memberUids: Array.isArray(data.memberUids) ? data.memberUids : [],
    name: data.name || 'Trip',
    travelType: data.travelType || 'PLANE',
    companyName: data.companyName || '',
    seatClassOrCarSize: data.seatClassOrCarSize || '',
    fareFamily: data.fareFamily || '',
    flightNumber: data.flightNumber || '',
    originCity: data.originCity || '',
    destinationCity: data.destinationCity || '',
    destinationCountry: data.destinationCountry || '',
    departureDate: data.departureDate || '',
    departureTime: data.departureTime || '',
    departureCountdownEnabled: data.departureCountdownEnabled ?? false,
    departureReminders: data.departureReminders || [],
    familyMembers: data.familyMembers || [],
    ...(Array.isArray(data.travelerMembers) ? { travelerMembers: data.travelerMembers } : {}),
    bags: data.bags || [],
    aircraftType: data.aircraftType || '',
    isReturnRepackMode: data.isReturnRepackMode ?? false,
    returnTripDate: data.returnTripDate || '',
    returnTripTime: data.returnTripTime || '',
    souvenirBufferEnabled: data.souvenirBufferEnabled ?? true,
    ...(typeof data.souvenirBufferLbs === 'number' ? { souvenirBufferLbs: data.souvenirBufferLbs } : {}),
    gateChecklist: data.gateChecklist || [],
    luggageTags: data.luggageTags || {},
    passportExpiryDate: data.passportExpiryDate || '',
    modeProfiles: data.modeProfiles || {},
    ...(data.travelDocuments ? { travelDocuments: data.travelDocuments } : {}),
    ...(data.outfitPlan ? { outfitPlan: data.outfitPlan } : {}),
    ...(typeof data.shareToken === 'string' && data.shareToken ? { shareToken: data.shareToken } : {}),
    ...(typeof data.isArchived === 'boolean' ? { isArchived: data.isArchived } : {}),
    ...(Array.isArray(data.sharedWith) ? { sharedWith: data.sharedWith } : {})
  };
}

export function buildCloudTripPayload(userId: string, trip: Trip): Record<string, any> {
  return stripUndefinedDeep({
    id: trip.id,
    userId,
    memberUids: Array.isArray(trip.memberUids) ? trip.memberUids.slice(0, 20) : [],
    name: trip.name,
    travelType: trip.travelType,
    companyName: trip.companyName || '',
    seatClassOrCarSize: trip.seatClassOrCarSize || '',
    fareFamily: trip.fareFamily || '',
    flightNumber: trip.flightNumber || '',
    originCity: trip.originCity || '',
    destinationCity: trip.destinationCity || '',
    destinationCountry: trip.destinationCountry || '',
    departureDate: trip.departureDate || '',
    departureTime: trip.departureTime || '',
    departureCountdownEnabled: trip.departureCountdownEnabled ?? false,
    departureReminders: trip.departureReminders || [],
    familyMembers: trip.familyMembers || [],
    ...(Array.isArray(trip.travelerMembers) ? { travelerMembers: trip.travelerMembers } : {}),
    bags: trip.bags || [],
    aircraftType: trip.aircraftType || '',
    isReturnRepackMode: trip.isReturnRepackMode ?? false,
    returnTripDate: trip.returnTripDate || '',
    returnTripTime: trip.returnTripTime || '',
    souvenirBufferEnabled: trip.souvenirBufferEnabled ?? true,
    ...(typeof trip.souvenirBufferLbs === 'number' ? { souvenirBufferLbs: trip.souvenirBufferLbs } : {}),
    gateChecklist: trip.gateChecklist || [],
    luggageTags: trip.luggageTags || {},
    passportExpiryDate: trip.passportExpiryDate || '',
    modeProfiles: trip.modeProfiles || {},
    ...(trip.travelDocuments ? { travelDocuments: trip.travelDocuments } : {}),
    ...(trip.outfitPlan ? { outfitPlan: trip.outfitPlan } : {}),
    ...(typeof trip.shareToken === 'string' && trip.shareToken ? { shareToken: trip.shareToken } : {}),
    ...(typeof trip.isArchived === 'boolean' ? { isArchived: trip.isArchived } : {}),
    ...(Array.isArray(trip.sharedWith) ? { sharedWith: trip.sharedWith } : {}),
    updatedAt: new Date().toISOString()
  });
}

// Cloud Data Sync Helpers for Trips
export function subscribeToUserTrips(
  userId: string, 
  onSuccess: (trips: Trip[]) => void,
  onError?: (error: Error) => void
) {
  const tripsRef = collection(db, 'users', userId, 'trips');
  return onSnapshot(tripsRef, (snapshot) => {
    const cloudTrips: Trip[] = [];
    snapshot.forEach((d) => {
      const data = d.data();
      const tripId = data.id || d.id;
      // Filter out any legacy preset demo trips
      if (tripId === 'trip-nyc-delta' || tripId === 'trip-1' || tripId === 'trip-orlando' || data.name === 'New York Fall Flight') {
        return;
      }
      cloudTrips.push(mapCloudTripData(tripId, userId, data));
    });
    onSuccess(cloudTrips);
  }, (err) => {
    handleFirestoreError(err, OperationType.LIST, `users/${userId}/trips`, { rethrow: false });
    if (onError) onError(err);
  });
}

export async function saveTripToCloud(userId: string, trip: Trip): Promise<void> {
  if (!userId || !trip.id) return;
  const path = `users/${userId}/trips/${trip.id}`;
  try {
    const tripRef = doc(db, 'users', userId, 'trips', trip.id);
    await setDoc(tripRef, buildCloudTripPayload(userId, trip), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteTripFromCloud(userId: string, tripId: string): Promise<void> {
  if (!userId || !tripId) return;
  const path = `users/${userId}/trips/${tripId}`;
  try {
    const tripRef = doc(db, 'users', userId, 'trips', tripId);
    await deleteDoc(tripRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function syncLocalTripsToCloud(userId: string, localTrips: Trip[]): Promise<void> {
  if (!userId || !localTrips || localTrips.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const trip of localTrips) {
      if (trip.ownerUid && trip.ownerUid !== userId) continue;
      const tripRef = doc(db, 'users', userId, 'trips', trip.id);
      batch.set(tripRef, buildCloudTripPayload(userId, trip), { merge: true });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${userId}/trips`);
  }
}

export async function deleteUserAccountAndData(
  userId: string,
  options?: { recentlyReauthenticated?: boolean }
): Promise<void> {
  if (!userId) return;

  const activeLang = getPathLang();
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== userId) {
    throw new Error(
      pickLang(
        activeLang,
        'Authentication mismatch: Cannot delete account without an active authenticated session.',
        'Incohérence d’authentification : impossible de supprimer le compte sans session active.',
        '身份验证不匹配：没有活动登录会话时无法删除账户。'
      )
    );
  }

  // Enforce recent authentication BEFORE wiping Firestore data so partial deletions never leave an active Auth user
  if (!options?.recentlyReauthenticated) {
    const lastSignInMs = currentUser.metadata?.lastSignInTime
      ? Date.parse(currentUser.metadata.lastSignInTime)
      : NaN;
    if (!Number.isFinite(lastSignInMs) || Date.now() - lastSignInMs > 4 * 60 * 1000) {
      const recentErr = new Error(
        pickLang(
          activeLang,
          'Recent authentication is required before deleting your account.',
          'Une reconnexion récente est requise avant de supprimer votre compte.',
          '删除账户前需要近期重新登录验证。'
        )
      );
      (recentErr as any).code = 'auth/requires-recent-login';
      throw recentErr;
    }
  }

  // 1. Inspect user doc to capture registered referral code before removing
  const userDocRef = doc(db, 'users', userId);
  let referralCodeToDelete: string | null = null;
  try {
    const userSnap = await getDoc(userDocRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      if (data?.referralCode) {
        referralCodeToDelete = data.referralCode;
      }
    }
  } catch (refErr) {
    console.warn('Could not inspect referral code before deletion:', refErr);
  }

  // 2. If this user joined any owners as a companion, remove their membership from each owner's shared_members
  try {
    const joinedSnap = await getDocs(collection(db, 'users', userId, 'joined_owners'));
    for (const joinedDoc of joinedSnap.docs) {
      const ownerUid = joinedDoc.data()?.ownerUid || joinedDoc.id;
      if (ownerUid) {
        await deleteDoc(doc(db, 'users', ownerUid, 'shared_members', userId)).catch(() => {});
      }
    }
  } catch (joinedErr) {
    console.warn('Could not inspect joined_owners before deletion:', joinedErr);
  }

  // 3. Collect all user-owned docs across subcollections + root user doc
  const subcollections = ['trips', 'personal_items', 'companions', 'shared_members', 'joined_owners', 'shared_index', 'departure_alerts'] as const;
  const refsToDelete = [];
  const sharedTokensToDelete: string[] = [];
  for (const sub of subcollections) {
    const snap = await getDocs(collection(db, 'users', userId, sub));
    snap.forEach((docSnap) => {
      if (sub === 'trips') {
        const tok = docSnap.data()?.shareToken;
        if (typeof tok === 'string' && isValidShareTokenFormat(tok)) {
          sharedTokensToDelete.push(tok);
        }
      }
      refsToDelete.push(docSnap.ref);
    });
  }
  refsToDelete.push(userDocRef);

  // Clean up any read-only shared packing lists created by this user before removing trips
  for (const tok of sharedTokensToDelete) {
    try {
      await deleteDoc(doc(db, 'shared_packing_lists', tok));
    } catch (shareErr) {
      console.warn('Could not delete shared_packing_lists document:', shareErr);
    }
  }

  // Commit deletions in Firestore-safe batches (max 450 ops per batch)
  for (let i = 0; i < refsToDelete.length; i += 450) {
    const batch = writeBatch(db);
    for (const ref of refsToDelete.slice(i, i + 450)) {
      batch.delete(ref);
    }
    await batch.commit();
  }

  // Try cleaning up the referral code registry entry
  if (referralCodeToDelete) {
    try {
      await deleteDoc(doc(db, 'referral_codes', referralCodeToDelete));
    } catch (codeErr) {
      console.warn('Could not delete referral_codes document:', codeErr);
    }
  }

  // 4. Delete Firebase Auth user account - DO NOT swallow error
  await currentUser.getIdToken(true);
  await deleteUser(currentUser);
}

// =========================================================================
// Feature 3: Personal Item Library ("My items") Firestore Helpers
// =========================================================================

export function subscribeToPersonalItems(
  userId: string,
  onSuccess: (items: PersonalItem[]) => void,
  onError?: (error: Error) => void
) {
  const itemsRef = collection(db, 'users', userId, 'personal_items');
  return onSnapshot(
    itemsRef,
    (snapshot) => {
      const list: PersonalItem[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (!d?.name || typeof d.weightLbs !== 'number') return;
        list.push({
          id: d.id || docSnap.id,
          userId: d.userId || userId,
          name: String(d.name),
          weightLbs: Number(d.weightLbs),
          ...(typeof d.volumeLiters === 'number' && Number.isFinite(d.volumeLiters) && d.volumeLiters >= 0
            ? { volumeLiters: Math.round(d.volumeLiters * 10) / 10 }
            : {}),
          ...(d.category ? { category: String(d.category) } : {}),
          ...(d.notes ? { notes: String(d.notes) } : {}),
          createdAt: String(d.createdAt || ''),
          updatedAt: String(d.updatedAt || '')
        });
      });
      list.sort((a, b) => a.name.localeCompare(b.name));
      onSuccess(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${userId}/personal_items`, { rethrow: false });
      if (onError) onError(err);
    }
  );
}

export async function savePersonalItemToCloud(userId: string, item: PersonalItem): Promise<void> {
  if (!userId || !item.id) return;
  const path = `users/${userId}/personal_items/${item.id}`;
  try {
    const itemRef = doc(db, 'users', userId, 'personal_items', item.id);
    const cleanVolume =
      typeof item.volumeLiters === 'number' && Number.isFinite(item.volumeLiters) && item.volumeLiters >= 0
        ? Math.max(0, Math.min(500, Math.round(item.volumeLiters * 10) / 10))
        : undefined;
    const payload = stripUndefinedDeep({
      id: item.id,
      userId,
      name: item.name.trim().slice(0, 160),
      weightLbs: Math.max(0, Math.min(500, Number(item.weightLbs) || 0)),
      ...(cleanVolume !== undefined ? { volumeLiters: cleanVolume } : {}),
      ...(item.category ? { category: item.category.trim().slice(0, 80) } : {}),
      ...(item.notes ? { notes: item.notes.trim().slice(0, 400) } : {}),
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: item.updatedAt || new Date().toISOString()
    });
    await setDoc(itemRef, payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deletePersonalItemFromCloud(userId: string, itemId: string): Promise<void> {
  if (!userId || !itemId) return;
  const path = `users/${userId}/personal_items/${itemId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'personal_items', itemId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// =========================================================================
// Feature 4: Read-Only Shareable Packing List Helpers (Any Tier)
// =========================================================================

export async function publishSharedPackingList(
  token: string,
  ownerUid: string,
  trip: Trip,
  createdAt?: string
): Promise<SharedPackingList> {
  if (!ownerUid || !isValidShareTokenFormat(token)) {
    throw new Error('Unable to publish shared packing list.');
  }
  const path = `shared_packing_lists/${token}`;
  const shareRef = doc(db, 'shared_packing_lists', token);
  let preservedCreatedAt = createdAt;
  if (!preservedCreatedAt) {
    try {
      const existingSnap = await getDocFromServer(shareRef).catch(() => getDoc(shareRef));
      if (existingSnap.exists()) {
        const existingData = existingSnap.data();
        if (typeof existingData?.createdAt === 'string' && existingData.createdAt.trim()) {
          preservedCreatedAt = existingData.createdAt;
        }
      }
    } catch {
      // Proceed with fresh createdAt if doc does not exist yet
    }
  }
  const payload = buildSharedPackingListPayload(token, ownerUid, trip, preservedCreatedAt);
  try {
    await setDoc(shareRef, stripUndefinedDeep(payload));
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path, { rethrow: false });
    throw new Error('Unable to publish shared packing list.');
  }
}

export async function fetchSharedPackingListByToken(token: string): Promise<SharedPackingList | null> {
  if (!isValidShareTokenFormat(token)) return null;
  try {
    const snap = await getDocFromServer(doc(db, 'shared_packing_lists', token)).catch(() =>
      getDoc(doc(db, 'shared_packing_lists', token))
    );
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      token: String(d.token || token),
      ownerUid: String(d.ownerUid || ''),
      tripId: String(d.tripId || ''),
      tripName: String(d.tripName || 'Packing List'),
      travelType: d.travelType || 'PLANE',
      companyName: String(d.companyName || ''),
      ...(d.destinationCity ? { destinationCity: String(d.destinationCity) } : {}),
      ...(d.departureDate ? { departureDate: String(d.departureDate) } : {}),
      bags: Array.isArray(d.bags) ? d.bags : [],
      createdAt: String(d.createdAt || ''),
      updatedAt: String(d.updatedAt || '')
    };
  } catch {
    return null;
  }
}

export async function revokeSharedPackingList(token: string): Promise<void> {
  if (!isValidShareTokenFormat(token)) return;
  const path = `shared_packing_lists/${token}`;
  const shareRef = doc(db, 'shared_packing_lists', token);
  try {
    const snap = await getDocFromServer(shareRef).catch(() => getDoc(shareRef)).catch(() => null);
    if (snap && !snap.exists()) {
      return;
    }
    await deleteDoc(shareRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path, { rethrow: false });
  }
}

export async function syncUserUnitPrefsToCloud(
  userId: string,
  unitPrefs: { dimensionUnit: 'CM' | 'IN'; weightUnit: 'KG' | 'LB' }
): Promise<void> {
  if (!userId) return;
  try {
    await setDoc(
      doc(db, 'users', userId),
      { unitPrefs, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${userId}`, { rethrow: false });
  }
}

export async function syncUserLuggageLibraryToCloud(
  userId: string,
  luggageLibrary: any[]
): Promise<void> {
  if (!userId || !Array.isArray(luggageLibrary)) return;
  try {
    await setDoc(
      doc(db, 'users', userId),
      {
        luggageLibrary: stripUndefinedDeep(luggageLibrary.slice(0, 50)),
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${userId}`, { rethrow: false });
  }
}

export async function loadUserBagPrefsFromCloud(userId: string): Promise<{
  unitPrefs?: { dimensionUnit: 'CM' | 'IN'; weightUnit: 'KG' | 'LB' };
  luggageLibrary?: any[];
} | null> {
  if (!userId) return null;
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) return null;
    const d = snap.data();
    const out: {
      unitPrefs?: { dimensionUnit: 'CM' | 'IN'; weightUnit: 'KG' | 'LB' };
      luggageLibrary?: any[];
    } = {};
    if (d?.unitPrefs && (d.unitPrefs.dimensionUnit === 'CM' || d.unitPrefs.dimensionUnit === 'IN') && (d.unitPrefs.weightUnit === 'KG' || d.unitPrefs.weightUnit === 'LB')) {
      out.unitPrefs = {
        dimensionUnit: d.unitPrefs.dimensionUnit,
        weightUnit: d.unitPrefs.weightUnit
      };
    }
    if (Array.isArray(d?.luggageLibrary)) {
      out.luggageLibrary = d.luggageLibrary;
    }
    return out;
  } catch {
    return null;
  }
}

