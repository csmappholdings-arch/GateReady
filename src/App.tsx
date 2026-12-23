import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SubscriptionProvider, useSubscription } from './context/SubscriptionContext';
import { PackingProvider, usePacking } from './context/PackingContext';
import { auth, syncUserLuggageLibraryToCloud } from './lib/firebase';
import { hasPendingIncomingInvitesForEmail } from './lib/companions';
import { Header } from './components/Header';
import { SaveGateModal } from './components/SaveGateModal';
import { MobileSyncBanner } from './components/MobileSyncBanner';
import { SubscriptionModal } from './components/SubscriptionModal';
import { BaggageScreen } from './components/BaggageScreen';
import { TripPrepChecklistScreen } from './components/TripPrepChecklistScreen';
import { AllowancesScreen } from './components/AllowancesScreen';
import { GateReadyChecklistScreen } from './components/GateReadyChecklistScreen';
import { CabinIntelScreen } from './components/CabinIntelScreen';
import { TravelWalletModal } from './components/TravelWalletModal';
import { TravelWalletProvider } from './context/TravelWalletContext';
import { AddTripDialog } from './components/AddTripDialog';
import { AddItemDialog } from './components/AddItemDialog';
import { AddBagDialog } from './components/AddBagDialog';
import { TripBanner } from './components/TripBanner';
import { WalkthroughVideoModal } from './components/WalkthroughVideoModal';
import { AccountSyncModal } from './components/AccountSyncModal';
import { TransitNetworkHub } from './components/TransitNetworkHub';
import { LandingHero } from './components/LandingHero';
import {
  SmartLuggageScalesPanel,
  TsaCheckerShowcasePanel,
  DepartureReadinessShowcasePanel
} from './components/RealUiShowcases';
import { InteractiveTripPreview, TripPreviewConfig } from './components/InteractiveTripPreview';

const HomepageInteractiveDemo = React.lazy(() =>
  import('./components/HomepageInteractiveDemo').then((m) => ({
    default: m.HomepageInteractiveDemo
  }))
);
import { TravelDashboard } from './components/TravelDashboard';
import { TripWorkspace, WorkspaceTab } from './components/TripWorkspace';
import { NotificationsModal, localizeAndDedupeNotifications } from './components/NotificationsModal';
import { LuggageLibraryModal } from './components/LuggageLibraryModal';
import { OnboardingModal, isOnboardingCompleted, setOnboardingCompleted, saveUserPreferences } from './components/OnboardingModal';
import { InAppNotification, LuggageProfile } from './types/travel';
import {
  generateTripNotifications,
  getNotificationPreferences,
  SentDepartureMarkInfo,
  FailedDepartureMarkInfo,
  syncDepartureAlertsToServer
} from './utils/notifications';
import { trackEvent, trackEventOnce } from './utils/analytics';
import { VALUE_MOMENT_EVENT } from './utils/valueMoment';
import { AppFooter } from './components/AppFooter';
import { MobileBottomNav } from './components/MobileBottomNav';
import { TrialNudgeBanner } from './components/TrialNudgeBanner';
import { TrialExpiredModal } from './components/TrialExpiredModal';
import { ReferralModal } from './components/ReferralModal';
import { AirlineGuidesModal } from './components/AirlineGuidesModal';
import { FreeLimitCheckerModal } from './components/FreeLimitCheckerModal';
import { AdPlacement } from './components/AdPlacement';
import { TravelType, BagType, BagMaterial, getUserPresetWeightLbs } from './types/travel';
import { deriveSeatClassFromFareFamily } from './data/airlineFareFamilies';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES
} from './data/airlineGuidesData';
import { resolveAirlineGuideFromParam } from './utils/auditedFeeCallout';
import {
  clearPendingToolSave,
  readPendingToolSave,
  savePendingToolSave
} from './utils/pendingToolSave';
import { getLuggageLibrary, saveLuggageProfile } from './utils/luggageLibrary';
import { AboutPage } from './pages/AboutPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { PricingPage } from './pages/PricingPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { CookiesPage } from './pages/CookiesPage';
import { RefundsPage } from './pages/RefundsPage';
import { ChangelogPage } from './pages/ChangelogPage';
import { SecurityPage } from './pages/SecurityPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { AirlineGuidePage } from './pages/AirlineGuidePage';
import { AirlineIndexPage } from './pages/AirlineIndexPage';
import { BaggageFeeCalculatorPage } from './pages/BaggageFeeCalculatorPage';
import { TareWeightPage } from './pages/TareWeightPage';
import { EntryRequirementsPage } from './pages/EntryRequirementsPage';
import { RequirementsPage } from './pages/RequirementsPage';
import { DemoPage } from './pages/DemoPage';
import { TsaLiquidsCheckerPage } from './pages/TsaLiquidsCheckerPage';
import { CarryOnCheckerPage } from './pages/CarryOnCheckerPage';
import { PersonalItemCheckerPage } from './pages/PersonalItemCheckerPage';
import { AirlineFeeCalculatorPage } from './pages/AirlineFeeCalculatorPage';
import { PackingList7DayPage } from './pages/PackingList7DayPage';
import { OutfitCalculatorPage } from './pages/OutfitCalculatorPage';
import { PackingListAppsComparedPage } from './pages/PackingListAppsComparedPage';
import { OneBagEveryAirlinePage } from './pages/OneBagEveryAirlinePage';
import { BestBaggageFeeCalculatorPage } from './pages/BestBaggageFeeCalculatorPage';
import { CheckLuggageRulesPage } from './pages/CheckLuggageRulesPage';
import { CabinIntelPage } from './pages/CabinIntelPage';
import { CashOrCardPage } from './pages/CashOrCardPage';
import { ReturnPage } from './pages/ReturnPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SharedPackingListView } from './components/SharedPackingListView';
import { applySeoHead } from './pages/PageLayout';
import { getPageMetaForLang } from './i18n/pagesFr';
import { getAirlineGuideByCalculatorSlug } from './data/airlineGuidesData';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { getCanonicalBasePath, localizePath, stripLangPrefix } from './i18n/config';
import { 
  CheckCircle2, 
  Info, 
  PlaneTakeoff, 
  Train,
  Car,
  Ship,
  Bus,
  Plus, 
  Luggage,
  Users,
  Zap,
  Sparkles,
  CloudSun,
  Crown,
  Play,
  Mail,
  Gift,
  X
} from 'lucide-react';

function PackingAppContent() {
  const { 
    currentTrip, 
    trips, 
    sharedAccessRevoked,
    isVerifyingSharedTrip,
    clearSharedAccessRevoked,
    verifyAndOpenSharedTrip,
    selectedBagId, 
    setSelectedBagId, 
    addTrip, 
    loadDemoTrip, 
    refreshActiveTrip,
    selectTrip,
    deleteTrip,
    updateTripDetails
  } = usePacking();
  const { isPro, isTrialActive, isPaywallOpen, canAddTrip, openPaywall, hasPendingReferralCode, clearPendingReferralCode } = useSubscription();
  const { user, loading: authLoading, resendVerificationEmail } = useAuth();
  const [resentEmailNotice, setResentEmailNotice] = useState(false);
  const [dismissedEmailVerify, setDismissedEmailVerify] = useState(() => {
    try {
      return localStorage.getItem('gateready_email_verify_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  const handleDismissEmailVerify = () => {
    setDismissedEmailVerify(true);
    try {
      localStorage.setItem('gateready_email_verify_dismissed', 'true');
    } catch {}
  };

  const [currentScreen, setCurrentScreen] = useState<'Bags' | 'Checklist' | 'CabinIntel' | 'Allowances' | 'GateReady'>('Bags');
  const [showAddTripModal, setShowAddTripModal] = useState(false);
  const [selectedTravelTypeForAdd, setSelectedTravelTypeForAdd] = useState<TravelType | undefined>(undefined);
  const [selectedDestinationForAdd, setSelectedDestinationForAdd] = useState<string | undefined>(undefined);
  const [addTripPreFill, setAddTripPreFill] = useState<{
    carrier?: string;
    seatClass?: string;
    fareFamily?: string;
    originCity?: string;
    departureDate?: string;
    travelers?: string[];
    bags?: Array<{
      type: BagType;
      label: string;
      assignedTo?: string;
      material?: BagMaterial;
      emptyBagWeightLbs?: number;
    }>;
  } | null>(null);
  const [editingTripId, setEditingTripId] = useState<string | undefined>(undefined);
  const [addTripKey, setAddTripKey] = useState(0);
  const [pendingCheckerConfig, setPendingCheckerConfig] = useState<{
    carrier: string;
    seatClass: string;
    checkedCount: number;
    carryOnCount: number;
  } | null>(null);
  const [tripNotice, setTripNotice] = useState<{ tripId: string; message: string } | null>(null);
  const [dismissedNoticeTripIds, setDismissedNoticeTripIds] = useState<Set<string>>(new Set());
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showAddBagModal, setShowAddBagModal] = useState(false);
  const [showTourModal, setShowTourModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accountModalOrigin, setAccountModalOrigin] = useState<'save_gate' | 'header' | 'referral' | 'workspace_banner'>('header');
  const [accountModalMode, setAccountModalMode] = useState<'signin' | 'signup' | undefined>(undefined);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [showAirlineGuidesModal, setShowAirlineGuidesModal] = useState(false);
  const [targetBagId, setTargetBagId] = useState<string>('');

  // Feature 1: Save Gate state
  const [showSaveGateModal, setShowSaveGateModal] = useState(false);

  const { lang, isFr, isZh, lPath } = useLanguage();

  const [sharedLinkTarget, setSharedLinkTarget] = useState<{ tripId: string; ownerUid: string } | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const params = new URLSearchParams(window.location.search);
        const tripId = params.get('trip') || params.get('tripId');
        const ownerUid = params.get('owner');
        if (tripId && ownerUid) {
          return { tripId, ownerUid };
        }
      } catch {}
    }
    return null;
  });

  const PENDING_INVITE_STORAGE_KEY = 'gateready_pending_invite_id';
  const [pendingInviteId, setPendingInviteId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlInvite = params.get('invite')?.trim() || '';
      if (urlInvite) {
        try {
          localStorage.setItem(PENDING_INVITE_STORAGE_KEY, urlInvite);
        } catch {}
        return urlInvite;
      }
      const base = getCanonicalBasePath(window.location.pathname);
      if (base === '/dashboard/') {
        const saved = localStorage.getItem(PENDING_INVITE_STORAGE_KEY)?.trim() || '';
        return saved || null;
      }
    } catch {}
    return null;
  });

  const clearPendingInvite = useCallback(() => {
    setPendingInviteId(null);
    try {
      localStorage.removeItem(PENDING_INVITE_STORAGE_KEY);
    } catch {}
    if (typeof window !== 'undefined' && window.location.search) {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has('invite')) {
          url.searchParams.delete('invite');
          const nextSearch = url.searchParams.toString();
          window.history.replaceState({}, '', `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}`);
        }
      } catch {}
    }
  }, []);

  const [pendingOwnedTripId, setPendingOwnedTripId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const params = new URLSearchParams(window.location.search);
        const tripId = params.get('trip') || params.get('tripId');
        const ownerUid = params.get('owner');
        if (tripId && !ownerUid) {
          return tripId;
        }
      } catch {}
    }
    return null;
  });

  // Phase 2: Personalized Travel Dashboard & Workspace State
  // Root path (/) or (/fr/) MUST always render the public homepage, even for authenticated or returning users,
  // unless an invite link or shared/owned trip deep-link is active.
  const [appView, setAppView] = useState<'dashboard' | 'workspace' | 'home'>(() => {
    if (typeof window !== 'undefined') {
      const base = getCanonicalBasePath(window.location.pathname);
      const params = new URLSearchParams(window.location.search);
      if (params.get('trip') || params.get('tripId')) return 'workspace';
      if (params.get('invite')?.trim()) return 'dashboard';
      if (base === '/dashboard/') return 'dashboard';
    }
    return 'home';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncViewFromLocation = () => {
      const base = getCanonicalBasePath(window.location.pathname);
      const params = new URLSearchParams(window.location.search);
      const tripId = params.get('trip') || params.get('tripId');
      const ownerUid = params.get('owner');
      const urlInvite = params.get('invite')?.trim() || '';
      if (urlInvite) {
        try {
          localStorage.setItem(PENDING_INVITE_STORAGE_KEY, urlInvite);
        } catch {}
        setPendingInviteId(urlInvite);
      }
      if (tripId && ownerUid) {
        setPendingOwnedTripId(null);
        setSharedLinkTarget({ tripId, ownerUid });
        setAppView('workspace');
      } else if (tripId && !ownerUid) {
        setSharedLinkTarget(null);
        setPendingOwnedTripId(tripId);
        setAppView('workspace');
      } else if (urlInvite || base === '/dashboard/') {
        setSharedLinkTarget(null);
        setPendingOwnedTripId(null);
        setAppView('dashboard');
      } else if (base === '/') {
        setSharedLinkTarget(null);
        setPendingOwnedTripId(null);
        setAppView('home');
      }
    };
    window.addEventListener('popstate', syncViewFromLocation);
    return () => window.removeEventListener('popstate', syncViewFromLocation);
  }, []);

  // Verify shared-trip bookmark/URL directly against Firestore server after auth resolves
  useEffect(() => {
    if (!sharedLinkTarget || authLoading) return;
    if (!user) return;
    let cancelled = false;
    verifyAndOpenSharedTrip(sharedLinkTarget.ownerUid, sharedLinkTarget.tripId).then((allowed) => {
      if (cancelled) return;
      if (allowed) {
        setAppView('workspace');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [sharedLinkTarget, authLoading, user, verifyAndOpenSharedTrip]);

  // Auto-select owned or local trip deep-linked via /dashboard?trip=<id>
  useEffect(() => {
    if (!pendingOwnedTripId) return;
    const match = trips.find((t) => t.id === pendingOwnedTripId);
    if (match) {
      selectTrip(match);
      setAppView('workspace');
      setPendingOwnedTripId(null);
    }
  }, [pendingOwnedTripId, trips, selectTrip]);

  useEffect(() => {
    if (appView === 'home') {
      const homeMeta = getPageMetaForLang('/', lang) ?? {
        path: '/',
        title: 'Pack Smart. Fly Prepared. Avoid Surprise Baggage Fees.',
        description:
          `Check baggage allowances for ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived), model suitcase tare weight, and calculate checked bag fees before leaving home.`,
        keywords:
          'airline baggage allowance, carry-on baggage restrictions, airline baggage fees, luggage weight calculator, carry-on size checker, travel packing checklist, checked baggage allowance, avoid overweight baggage fees',
        heading: 'Pack Smart. Fly Prepared. Avoid Surprise Baggage Fees.',
        subheading:
          'Understand your baggage allowances, estimate luggage weight and check potential airline fees before you leave home.',
        schemaType: 'WebApplication'
      };
      applySeoHead({ ...homeMeta, path: '/', robots: 'index, follow' }, lang);
      return;
    }
    applySeoHead(
      {
        path: '/dashboard/',
        title: isZh ? '行程控制台 – GateReady' : isFr ? 'Tableau de bord de voyage – GateReady' : 'Trip Dashboard – GateReady',
        description: isZh
          ? '在 GateReady 中管理您的行程、行李箱和打包清单。'
          : isFr
            ? 'Gérez vos voyages, bagages et listes de vérification dans GateReady.'
            : 'Manage your trips, bags, and packing checklists inside GateReady.',
        keywords: 'GateReady dashboard',
        heading: isZh ? '行程控制台' : isFr ? 'Tableau de bord de voyage' : 'Trip Dashboard',
        subheading: '',
        schemaType: 'WebPage',
        robots: 'noindex, nofollow'
      },
      lang
    );
  }, [appView, lang, isFr, isZh]);

  const handleGoHome = () => {
    clearSharedAccessRevoked();
    setSharedLinkTarget(null);
    setAppView('home');
    const targetHome = lPath('/');
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== targetHome || window.location.search) {
        try {
          window.history.pushState({}, '', targetHome);
        } catch {}
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenDashboard = () => {
    clearSharedAccessRevoked();
    setSharedLinkTarget(null);
    setAppView('dashboard');
    const targetDash = lPath('/dashboard');
    const nextUrl = pendingInviteId
      ? `${lPath('/dashboard/')}?invite=${encodeURIComponent(pendingInviteId)}`
      : targetDash;
    if (typeof window !== 'undefined' && `${window.location.pathname}${window.location.search}` !== nextUrl) {
      try {
        window.history.pushState({}, '', nextUrl);
      } catch {}
    }
  };
  const [workspaceInitialTab, setWorkspaceInitialTab] = useState<WorkspaceTab>('Overview');
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showLuggageLibraryModal, setShowLuggageLibraryModal] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState<boolean>(false);
  const [softLimitNotice, setSoftLimitNotice] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<InAppNotification[]>(() => generateTripNotifications(trips, lang));
  const [sentDepartureMarks, setSentDepartureMarks] = useState<Record<string, SentDepartureMarkInfo>>({});
  const [failedDepartureMarks, setFailedDepartureMarks] = useState<Record<string, FailedDepartureMarkInfo>>({});
  const [notifPrefsTick, setNotifPrefsTick] = useState(0);

  useEffect(() => {
    setSentDepartureMarks({});
    setFailedDepartureMarks({});
  }, [user?.uid]);

  useEffect(() => {
    const handlePrefsChanged = () => setNotifPrefsTick((t) => t + 1);
    window.addEventListener('gateready:notif-prefs-changed', handlePrefsChanged);
    return () => window.removeEventListener('gateready:notif-prefs-changed', handlePrefsChanged);
  }, []);

  useEffect(() => {
    const datedTrips = trips.filter(
      (t) => !t.isArchived && !t.isDemo && !t.id.startsWith('demo-') && Boolean(t.departureDate)
    );
    if (datedTrips.length === 0 && !user?.email) {
      return;
    }
    let cancelled = false;
    const subscriberKey = user?.uid || 'guest';
    const runSync = () => {
      const prefs = getNotificationPreferences();
      syncDepartureAlertsToServer({
        subscriberKey,
        email: user?.email || '',
        lang,
        prefs,
        trips: datedTrips
      }).then((res) => {
        if (!cancelled && res) {
          setSentDepartureMarks(res.sentMarks || {});
          setFailedDepartureMarks(res.failedMarks || {});
        }
      });
    };
    runSync();
    const pollInterval = window.setInterval(runSync, 5 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(pollInterval);
    };
  }, [trips, user?.uid, user?.email, lang, notifPrefsTick, showNotificationsModal]);

  useEffect(() => {
    const handleSoftNotice = (evt: Event) => {
      const detail = (evt as CustomEvent<{ message?: string }>).detail;
      if (detail?.message) {
        setSoftLimitNotice(detail.message);
      }
    };
    const handleClearSoftNotice = () => setSoftLimitNotice(null);
    window.addEventListener('gateready:soft-limit-notice', handleSoftNotice);
    window.addEventListener('gateready:clear-soft-limit-notice', handleClearSoftNotice);
    window.addEventListener(VALUE_MOMENT_EVENT, handleClearSoftNotice);
    return () => {
      window.removeEventListener('gateready:soft-limit-notice', handleSoftNotice);
      window.removeEventListener('gateready:clear-soft-limit-notice', handleClearSoftNotice);
      window.removeEventListener(VALUE_MOMENT_EVENT, handleClearSoftNotice);
    };
  }, []);

  useEffect(() => {
    if (isPro) {
      setSoftLimitNotice(null);
    }
  }, [isPro]);

  // Auto-launch guided onboarding for first-time visitors on home/dashboard (suppressed during companion invite flows)
  useEffect(() => {
    if (pendingInviteId) {
      return;
    }
    if (typeof window !== 'undefined') {
      const base = getCanonicalBasePath(window.location.pathname);
      // Suppress if user already has trips created (returning user)
      if (trips.length > 0) {
        if (!isOnboardingCompleted()) {
          setOnboardingCompleted(true);
        }
        return;
      }
      if (base === '/dashboard/' && !isOnboardingCompleted()) {
        try {
          if (sessionStorage.getItem('gateready_onboarding_shown_session') === 'true') {
            return;
          }
        } catch {}
        const timer = setTimeout(() => {
          try {
            if (sessionStorage.getItem('gateready_onboarding_shown_session') === 'true') return;
            sessionStorage.setItem('gateready_onboarding_shown_session', 'true');
          } catch {}
          setShowOnboardingModal(true);
        }, 900);
        return () => clearTimeout(timer);
      }
    }
  }, [trips.length, pendingInviteId]);

  useEffect(() => {
    setNotifications(generateTripNotifications(trips, lang));
  }, [trips, lang, notifPrefsTick]);

  const displayedNotifications = useMemo(
    () => localizeAndDedupeNotifications(notifications, trips, lang),
    [notifications, trips, lang]
  );

  const unreadNotificationsCount = displayedNotifications.filter((n) => !n.isRead).length;

  const handleLoadDemo = () => {
    trackEventOnce('sample_demo_started', { source: 'load_demo_workspace' }, 'sample_demo_started');
    const demo = loadDemoTrip();
    if (demo) {
      selectTrip(demo);
      setAppView('workspace');
    }
  };

  const prevTripsCountRef = useRef(trips.length);

  // Guest last-trip deletion immediately returns to homepage and resets URL to localized root
  useEffect(() => {
    if (!user && prevTripsCountRef.current > 0 && trips.length === 0) {
      setAppView('home');
      const targetHome = lPath('/');
      if (typeof window !== 'undefined' && window.location.pathname !== targetHome) {
        try {
          window.history.replaceState({}, '', targetHome);
        } catch {}
      }
    }
    prevTripsCountRef.current = trips.length;
  }, [user, trips.length, lPath]);

  useEffect(() => {
    if (sharedAccessRevoked || isVerifyingSharedTrip || sharedLinkTarget) {
      return;
    }
    if (appView === 'workspace' && !currentTrip) {
      if (trips.length > 0) {
        selectTrip(trips[0]);
      } else if (!user) {
        setAppView('home');
        const targetHome = lPath('/');
        if (typeof window !== 'undefined' && window.location.pathname !== targetHome) {
          try {
            window.history.replaceState({}, '', targetHome);
          } catch {}
        }
      } else {
        setAppView('dashboard');
      }
    }
  }, [appView, currentTrip, trips, selectTrip, user, lPath, sharedAccessRevoked, isVerifyingSharedTrip, sharedLinkTarget]);

  // Track separate browser homepage visits in localStorage & privacy-safe analytics
  useEffect(() => {
    if (typeof window !== 'undefined' && getCanonicalBasePath(window.location.pathname) === '/') {
      trackEventOnce('homepage_view', { lang }, 'homepage_view');
    }
    const SESSION_VISIT_KEY = 'gateready_session_visit_counted';
    const VISIT_COUNT_KEY = 'gateready_visit_count';
    try {
      if (!sessionStorage.getItem(SESSION_VISIT_KEY)) {
        sessionStorage.setItem(SESSION_VISIT_KEY, 'true');
        const currentVisits = parseInt(localStorage.getItem(VISIT_COUNT_KEY) || '0', 10);
        localStorage.setItem(VISIT_COUNT_KEY, String(currentVisits + 1));
      }
    } catch {}
  }, [lang]);

  // Feature 3: Catch anonymous referral parameter from landing URL (?ref=... or ?referral=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const refCode = params.get('ref') || params.get('referral');
      if (refCode && refCode.trim()) {
        localStorage.setItem('gateready_referred_by_code', refCode.trim().toUpperCase());
      }

      // Feature: Allow deep links from Airline Guides or Standalone Calculators/Checkers to start a prefilled trip
      if (params.get('action') === 'new_trip') {
        const modeParam = (params.get('mode') || 'PLANE').toUpperCase();
        const validModes: TravelType[] = ['PLANE', 'CAR', 'TRAIN', 'CRUISE', 'BUS'];
        const mode: TravelType = validModes.includes(modeParam as TravelType) ? (modeParam as TravelType) : 'PLANE';
        const rawCarrier = params.get('carrier')?.trim() || '';
        const resolvedCarrier = rawCarrier
          ? (resolveAirlineGuideFromParam(rawCarrier)?.name || rawCarrier)
          : undefined;
        const destination = params.get('destination')?.trim() || undefined;
        const fare = params.get('fare')?.trim() || undefined;
        const hasBagParams = params.has('checked') || params.has('carryon');
        const checkedRaw = Number.parseInt(params.get('checked') || '0', 10);
        const carryOnRaw = Number.parseInt(params.get('carryon') || '0', 10);
        const checkedCount = Number.isFinite(checkedRaw) ? Math.max(0, Math.min(3, checkedRaw)) : 0;
        const carryOnCount = Number.isFinite(carryOnRaw) ? Math.max(0, Math.min(2, carryOnRaw)) : 0;

        setSelectedTravelTypeForAdd(mode);
        if (destination) {
          setSelectedDestinationForAdd(destination);
        }

        const defaultTraveler = user?.displayName ? user.displayName.split(' ')[0] : (isZh ? '我' : isFr ? 'Moi' : 'Me');
        const prefilledBags: Array<{
          type: BagType;
          label: string;
          assignedTo?: string;
          material?: BagMaterial;
          emptyBagWeightLbs?: number;
        }> = [];
        if (hasBagParams) {
          for (let i = 0; i < checkedCount; i++) {
            prefilledBags.push({
              type: 'CHECKED',
              label: isZh
                ? (checkedCount === 1 ? '托运行李' : `托运行李 ${i + 1}`)
                : isFr
                  ? (checkedCount === 1 ? 'Bagage enregistré' : `Bagage enregistré ${i + 1}`)
                  : (checkedCount === 1 ? 'Checked Bag' : `Checked Bag ${i + 1}`),
              assignedTo: defaultTraveler,
              material: 'HARD_SHELL',
              emptyBagWeightLbs: getUserPresetWeightLbs('CHECKED', 'HARD_SHELL')
            });
          }
          for (let i = 0; i < carryOnCount; i++) {
            prefilledBags.push({
              type: 'CARRY_ON',
              label: isZh
                ? (carryOnCount === 1 ? '登机拉杆箱' : `随身行李 ${i + 1}`)
                : isFr
                  ? (carryOnCount === 1 ? 'Valise de cabine' : `Bagage de cabine ${i + 1}`)
                  : (carryOnCount === 1 ? 'Carry-On Roller' : `Carry-On ${i + 1}`),
              assignedTo: defaultTraveler,
              material: 'HARD_SHELL',
              emptyBagWeightLbs: getUserPresetWeightLbs('CARRY_ON', 'HARD_SHELL')
            });
          }
          if (prefilledBags.length === 0) {
            prefilledBags.push({
              type: 'PERSONAL',
              label: isZh ? '个人背包' : isFr ? 'Sac à dos personnel' : 'Personal Backpack',
              assignedTo: defaultTraveler,
              material: 'FABRIC',
              emptyBagWeightLbs: getUserPresetWeightLbs('PERSONAL', 'FABRIC')
            });
          }
        }

        const nextPreFill: NonNullable<typeof addTripPreFill> = {};
        if (resolvedCarrier) nextPreFill.carrier = resolvedCarrier;
        if (fare) {
          nextPreFill.fareFamily = fare;
          nextPreFill.seatClass = deriveSeatClassFromFareFamily(fare);
        }
        if (prefilledBags.length > 0) {
          nextPreFill.bags = prefilledBags;
        }
        setAddTripPreFill(Object.keys(nextPreFill).length > 0 ? nextPreFill : null);
        const wantsSignup = params.get('signup') === '1';
        if (wantsSignup && !user && !auth.currentUser) {
          const existingPending = readPendingToolSave();
          if (!existingPending) {
            savePendingToolSave({
              tool: 'fee_calculator',
              mode,
              carrier: resolvedCarrier,
              fareFamily: fare,
              destination,
              bags: prefilledBags.length > 0 ? prefilledBags : undefined
            });
          }
          setAccountModalOrigin('save_gate');
          setAccountModalMode('signup');
          setShowAccountModal(true);
        } else {
          setAddTripKey((prev) => prev + 1);
          setShowAddTripModal(true);
        }
        // Clean query parameters so modal dismissal doesn't re-trigger
        window.history.replaceState({}, '', window.location.pathname);
      } else if (params.get('action') === 'login') {
        setAccountModalOrigin('header');
        setAccountModalMode('signin');
        setShowAccountModal(true);
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch {}
  }, []);

  // Listen for open referral modal, shared trip workspace & trial signup modal events from paywalls / Header / CompanionsModal
  useEffect(() => {
    const handleOpenReferralEvent = () => setShowReferralModal(true);
    const handleOpenAccountSyncEvent = (evt: Event) => {
      const detail = (evt as CustomEvent<{ mode?: 'signin' | 'signup'; origin?: 'save_gate' | 'header' | 'referral' | 'workspace_banner' }>).detail;
      setAccountModalOrigin(detail?.origin || 'save_gate');
      setAccountModalMode(detail?.mode || 'signup');
      setShowAccountModal(true);
    };
    const handleOpenSharedTripEvent = (evt: Event) => {
      const detail = (evt as CustomEvent<{ tripId?: string; ownerUid?: string }>).detail;
      if (detail?.tripId && detail?.ownerUid) {
        setSharedLinkTarget({ tripId: detail.tripId, ownerUid: detail.ownerUid });
        setWorkspaceInitialTab('Overview');
        setAppView('workspace');
        if (typeof window !== 'undefined') {
          const targetUrl = `${lPath('/dashboard')}?trip=${encodeURIComponent(detail.tripId)}&owner=${encodeURIComponent(detail.ownerUid)}`;
          try {
            window.history.pushState({}, '', targetUrl);
          } catch {}
        }
      }
    };
    window.addEventListener('gateready:open-referral', handleOpenReferralEvent);
    window.addEventListener('gateready:open-account-sync', handleOpenAccountSyncEvent);
    window.addEventListener('gateready:open-shared-trip', handleOpenSharedTripEvent);
    return () => {
      window.removeEventListener('gateready:open-referral', handleOpenReferralEvent);
      window.removeEventListener('gateready:open-account-sync', handleOpenAccountSyncEvent);
      window.removeEventListener('gateready:open-shared-trip', handleOpenSharedTripEvent);
    };
  }, [lPath]);

  const totalBags = currentTrip?.bags.length ?? 0;
  const totalItems = currentTrip?.bags.reduce((acc, b) => acc + b.items.length, 0) ?? 0;
  const packedItems = currentTrip?.bags.reduce((acc, b) => acc + b.items.filter((i) => i.isPacked).length, 0) ?? 0;
  const isAllPacked = totalItems > 0 && packedItems === totalItems;

  const currentTravelType: TravelType = currentTrip?.travelType || 'PLANE';
  const isFlight = (currentTravelType === 'PLANE' || !currentTravelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(currentTravelType || '');
  const isCar = currentTravelType === 'CAR';
  const isTrain = currentTravelType === 'TRAIN';
  const isCruise = currentTravelType === 'CRUISE';
  const isBus = currentTravelType === 'BUS';

  const tab1Title = isZh
    ? (isCar ? '行李与后备箱清单' : '行李箱与打包清单')
    : isFr
      ? (isCar ? 'Bagages et coffre' : 'Bagages et liste d’emballage')
      : (isCar ? 'Luggage & Trunk Manifest' : 'Luggage & Packing Manifest');
  const tab2Title = isZh
    ? (isTrain ? '车站与铁路情报' : isBus ? '客运站与巴士情报' : isCruise ? '港口与邮轮情报' : isCar ? '路线与自驾情报' : '机场与行程情报')
    : isFr
      ? (isTrain ? 'Gares et infos train' : isBus ? 'Terminus et infos autocar' : isCruise ? 'Ports et croisière' : isCar ? 'Trajet et route' : 'Aéroport et voyage')
      : (isTrain ? 'Station & Rail Intel' : isBus ? 'Terminal & Bus Intel' : isCruise ? 'Port & Cruise Intel' : isCar ? 'Route & Road Trip Intel' : 'Airport & Trip Intel');
  const tab3Title = isZh
    ? (isTrain ? '车厢与座位电源' : isBus ? '客车座位与设施' : isCruise ? '客舱与邮轮设施' : isCar ? '车载空间与 12V 电源' : '机型客舱与座椅电源')
    : isFr
      ? (isTrain ? 'Voitures et prises au siège' : isBus ? 'Sièges et commodités' : isCruise ? 'Cabine et navire' : isCar ? 'Coffre et alimentation 12 V' : 'Cabine avion et prises')
      : (isTrain ? 'Train Coach & In-Seat Power' : isBus ? 'Bus Seating & Amenities' : isCruise ? 'Stateroom & Ship Amenities' : isCar ? 'Vehicle Cargo & 12V Power' : 'Aircraft Cabin & In-Seat Power');
  const tab4Title = isZh
    ? (isTrain ? '铁路行李规定' : isBus ? '巴士行李规定' : isCruise ? '邮轮行李政策' : isCar ? '自驾打包指南' : `航司额度（${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT}）`)
    : isFr
      ? (isTrain ? 'Règles bagages train' : isBus ? 'Règles bagages autocar' : isCruise ? 'Règles bagages croisière' : isCar ? 'Guide voiture' : `Franchises (${ACTIVE_AIRLINE_COUNT} actives +${ARCHIVED_AIRLINE_COUNT})`)
      : (isTrain ? 'Rail Baggage Guidelines' : isBus ? 'Bus Luggage Guidelines' : isCruise ? 'Cruise Baggage Policies' : isCar ? 'Road Trip Packing Guide' : `Airline Allowances (${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT})`);
  const tab5Title = isZh
    ? (isTrain ? '乘车出发清单' : isBus ? '乘车出发清单' : isCruise ? '登船准备清单' : isCar ? '自驾出发清单' : '登机口安检准备清单')
    : isFr
      ? (isTrain ? 'Liste départ train' : isBus ? 'Liste départ autocar' : isCruise ? 'Liste d’embarquement' : isCar ? 'Liste départ route' : 'Contrôle à la porte')
      : (isTrain ? 'Train Departure Checklist' : isBus ? 'Bus Departure Checklist' : isCruise ? 'Embarkation Checklist' : isCar ? 'Road Departure Checklist' : 'Gate Clearance Checklist');

  const tab5MobileLabel = isZh
    ? (isCruise ? '登船' : isFlight ? '登机准备' : '出发')
    : isFr
      ? (isCruise ? 'Embarq.' : isFlight ? 'Prêt porte' : 'Départ')
      : (isCruise ? 'Embark' : isFlight ? 'Gate Ready' : 'Departure');
  const Tab5IconComponent = isTrain ? Train : isBus ? Bus : isCruise ? Ship : isCar ? Car : PlaneTakeoff;

  // Fix 1: Plan-limit notice must die with its trip. Deleting a trip clears its notice immediately.
  useEffect(() => {
    if (tripNotice) {
      const tripStillExists = trips.some((t) => t.id === tripNotice.tripId);
      if (!tripStillExists) {
        setTripNotice(null);
      }
    }
  }, [trips, tripNotice]);

  // Trigger Guest Save-Your-Work prompt only after adding at least 1 packing item; persist dismissal durably
  useEffect(() => {
    if (user) {
      setShowSaveGateModal(false);
      return;
    }

    if (!currentTrip || currentTrip.id.startsWith('trip-demo-') || totalItems < 1) {
      return;
    }

    if (showAddTripModal || showOnboardingModal || isPaywallOpen || showAccountModal || pendingCheckerConfig !== null) {
      return;
    }

    const isSaveGateDismissed = (() => {
      try {
        return (
          localStorage.getItem('gateready_save_gate_dismissed') === 'true' ||
          sessionStorage.getItem('gateready_save_gate_session_dismissed') === 'true'
        );
      } catch {
        return false;
      }
    })();

    if (isSaveGateDismissed) {
      return;
    }

    const timer = setTimeout(() => {
      let stillDismissed = false;
      try {
        stillDismissed =
          localStorage.getItem('gateready_save_gate_dismissed') === 'true' ||
          sessionStorage.getItem('gateready_save_gate_session_dismissed') === 'true';
      } catch {}
      if (!stillDismissed && !user && totalItems >= 1 && !showAddTripModal && !showAccountModal && !isPaywallOpen) {
        setShowSaveGateModal(true);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [user, currentTrip?.id, totalItems, showAddTripModal, showOnboardingModal, isPaywallOpen, showAccountModal, pendingCheckerConfig]);

  const handleDismissSaveGate = () => {
    setShowSaveGateModal(false);
    try {
      localStorage.setItem('gateready_save_gate_dismissed', 'true');
      sessionStorage.setItem('gateready_save_gate_session_dismissed', 'true');
    } catch {}
  };

  const handleSaveFromSaveGate = () => {
    setShowSaveGateModal(false);
    try {
      localStorage.setItem('gateready_save_gate_dismissed', 'true');
      sessionStorage.setItem('gateready_save_gate_session_dismissed', 'true');
    } catch {}
    setAccountModalOrigin('save_gate');
    setAccountModalMode('signup');
    setShowAccountModal(true);
  };

  const handleRegistrationSuccess = useCallback(async () => {
    setOnboardingCompleted(true);
    try {
      sessionStorage.setItem('gateready_onboarding_shown_session', 'true');
    } catch {}
    setShowOnboardingModal(false);
    setShowSaveGateModal(false);
    setEditingTripId(undefined);
    setAddTripPreFill(null);
    setSelectedTravelTypeForAdd(undefined);
    setSelectedDestinationForAdd(undefined);
    setAppView('dashboard');

    let storedInviteId: string | null = null;
    try {
      storedInviteId = localStorage.getItem(PENDING_INVITE_STORAGE_KEY)?.trim() || null;
    } catch {}
    const urlInviteId =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('invite')?.trim() || null
        : null;
    const activeInviteId = urlInviteId || pendingInviteId || storedInviteId;

    const targetDash = lPath('/dashboard');
    if (typeof window !== 'undefined') {
      const nextUrl = activeInviteId
        ? `${lPath('/dashboard/')}?invite=${encodeURIComponent(activeInviteId)}`
        : targetDash;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        try {
          window.history.pushState({}, '', nextUrl);
        } catch {}
      }
    }

    if (activeInviteId) {
      return;
    }

    const signedInEmail = auth.currentUser?.email || '';
    if (signedInEmail) {
      const hasIncoming = await hasPendingIncomingInvitesForEmail(signedInEmail).catch(() => false);
      if (hasIncoming) {
        return;
      }
    }

    const pendingTool = readPendingToolSave();
    if (pendingTool?.bagProfile) {
      try {
        saveLuggageProfile({
          ...pendingTool.bagProfile,
          isDemo: false
        });
        const signedInUid = auth.currentUser?.uid;
        if (signedInUid) {
          syncUserLuggageLibraryToCloud(signedInUid, getLuggageLibrary(lang)).catch(() => {});
        }
      } catch {}
    }

    if (pendingTool) {
      setSelectedTravelTypeForAdd(pendingTool.mode || 'PLANE');
      setSelectedDestinationForAdd(pendingTool.destination || undefined);
      const restoredPreFill: NonNullable<typeof addTripPreFill> = {};
      if (pendingTool.carrier) restoredPreFill.carrier = pendingTool.carrier;
      if (pendingTool.fareFamily) {
        restoredPreFill.fareFamily = pendingTool.fareFamily;
        restoredPreFill.seatClass = deriveSeatClassFromFareFamily(pendingTool.fareFamily);
      }
      if (pendingTool.bags && pendingTool.bags.length > 0) {
        const defaultTraveler = auth.currentUser?.displayName
          ? auth.currentUser.displayName.split(' ')[0]
          : isZh
            ? '我'
            : isFr
              ? 'Moi'
              : 'Me';
        restoredPreFill.bags = pendingTool.bags.map((b) => ({
          type: b.type,
          label: b.label,
          assignedTo: defaultTraveler,
          material: b.material || (b.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL'),
          emptyBagWeightLbs:
            b.emptyBagWeightLbs ??
            getUserPresetWeightLbs(b.type, b.material || (b.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL'))
        }));
      }
      setAddTripPreFill(Object.keys(restoredPreFill).length > 0 ? restoredPreFill : null);
      clearPendingToolSave();
    }

    setAddTripKey((prev) => prev + 1);
    setShowAddTripModal(true);
  }, [lPath, pendingInviteId, lang, isFr, isZh]);

  const regSuccessRef = useRef(handleRegistrationSuccess);
  useEffect(() => {
    regSuccessRef.current = handleRegistrationSuccess;
  }, [handleRegistrationSuccess]);

  useEffect(() => {
    const onRegSuccessEvent = () => {
      void regSuccessRef.current();
    };
    window.addEventListener('gateready:registration-success', onRegSuccessEvent);
    return () => window.removeEventListener('gateready:registration-success', onRegSuccessEvent);
  }, []);

  const handleOpenAddTrip = (
    travelType?: TravelType, 
    destinationCity?: string,
    prefillCarrier?: string,
    prefillOriginCity?: string
  ) => {
    refreshActiveTrip();
    const safeTravelType = typeof travelType === 'string' ? travelType : undefined;
    const safeDest = typeof destinationCity === 'string' ? destinationCity : undefined;
    const tripCheck = canAddTrip(trips.length);
    if (!tripCheck.allowed) {
      openPaywall(tripCheck.reason, {
        context: 'second_trip',
        preValueNotice: isZh
          ? '请先完成当前行程打包——第二个行程需升级方案后解锁。'
          : isFr
            ? 'Terminez d’abord de préparer ce voyage — votre deuxième voyage se débloque avec un forfait.'
            : 'Finish packing this trip first — your second trip unlocks with a plan.'
      });
      return;
    }
    setSelectedTravelTypeForAdd(safeTravelType);
    setSelectedDestinationForAdd(safeDest);
    setEditingTripId(undefined);
    if (prefillCarrier || prefillOriginCity) {
      setAddTripPreFill({
        carrier: prefillCarrier,
        originCity: prefillOriginCity
      });
    } else {
      setAddTripPreFill(null);
    }
    setAddTripKey((prev) => prev + 1);
    setShowAddTripModal(true);
  };

  const handleLaunchTripFromPreview = (config: TripPreviewConfig, openAccountFirst = false) => {
    refreshActiveTrip();
    const tripCheck = canAddTrip(trips.length);
    if (!tripCheck.allowed) {
      openPaywall(tripCheck.reason, {
        context: 'second_trip',
        preValueNotice: isZh
          ? '请先完成当前行程打包——第二个行程需升级方案后解锁。'
          : isFr
            ? 'Terminez d’abord de préparer ce voyage — votre deuxième voyage se débloque avec un forfait.'
            : 'Finish packing this trip first — your second trip unlocks with a plan.'
      });
      return;
    }

    const defaultUser = user?.displayName ? user.displayName.split(' ')[0] : (isZh ? '我' : isFr ? 'Moi' : 'Me');
    
    // Construct prefilled bags from the preview
    const prefilledBags: Array<{
      type: BagType;
      label: string;
      assignedTo?: string;
      material?: BagMaterial;
      emptyBagWeightLbs?: number;
    }> = [];

    for (let i = 0; i < config.checkedCount; i++) {
      prefilledBags.push({
        type: 'CHECKED',
        label: isZh
          ? (config.checkedCount === 1 ? '托运行李' : `托运行李 ${i + 1}`)
          : isFr
            ? (config.checkedCount === 1 ? 'Bagage enregistré' : `Bagage enregistré ${i + 1}`)
            : (config.checkedCount === 1 ? 'Checked Bag' : `Checked Bag ${i + 1}`),
        assignedTo: defaultUser,
        material: 'HARD_SHELL',
        emptyBagWeightLbs: getUserPresetWeightLbs('CHECKED', 'HARD_SHELL')
      });
    }

    for (let i = 0; i < config.carryOnCount; i++) {
      prefilledBags.push({
        type: 'CARRY_ON',
        label: isZh
          ? (config.carryOnCount === 1 ? '登机拉杆箱' : `随身行李 ${i + 1}`)
          : isFr
            ? (config.carryOnCount === 1 ? 'Valise de cabine' : `Bagage de cabine ${i + 1}`)
            : (config.carryOnCount === 1 ? 'Carry-On Roller' : `Carry-On ${i + 1}`),
        assignedTo: defaultUser,
        material: 'HARD_SHELL',
        emptyBagWeightLbs: getUserPresetWeightLbs('CARRY_ON', 'HARD_SHELL')
      });
    }

    if (prefilledBags.length === 0) {
      prefilledBags.push({
        type: 'CARRY_ON',
        label: isZh ? '登机拉杆箱' : isFr ? 'Valise de cabine' : 'Carry-On Roller',
        assignedTo: defaultUser,
        material: 'HARD_SHELL',
        emptyBagWeightLbs: getUserPresetWeightLbs('CARRY_ON', 'HARD_SHELL')
      });
    }

    const travelers = [defaultUser];
    for (let t = 2; t <= Math.min(config.travelersCount, 4); t++) {
      travelers.push(isZh ? `同行旅客 ${t}` : isFr ? `Voyageur ${t}` : `Traveler ${t}`);
    }

    setSelectedTravelTypeForAdd('PLANE');
    setSelectedDestinationForAdd(config.destinationCity);
    setAddTripPreFill({
      originCity: config.originCity,
      carrier: config.airline,
      fareFamily: config.fareFamilyId,
      departureDate: config.departureDate,
      travelers,
      bags: prefilledBags
    });
    setAddTripKey((prev) => prev + 1);

    if (openAccountFirst && !user) {
      setAccountModalOrigin('save_gate');
      setShowAccountModal(true);
    } else {
      setShowAddTripModal(true);
    }
  };

  const handleBuildPackingListFromChecker = (config: {
    carrier: string;
    seatClass: string;
    checkedCount: number;
    carryOnCount: number;
  }) => {
    const tripCheck = canAddTrip(trips.length);
    if (!tripCheck.allowed) {
      openPaywall(tripCheck.reason, {
        context: 'second_trip',
        preValueNotice: isZh
          ? '请先完成当前行程打包——第二个行程需升级方案后解锁。'
          : isFr
            ? 'Terminez d’abord de préparer ce voyage — votre deuxième voyage se débloque avec un forfait.'
            : 'Finish packing this trip first — your second trip unlocks with a plan.'
      });
      return;
    }

    // Hard free-plan bag limit enforcement: max 1 checked bag, max 2 bags total
    if (!isPro && (config.checkedCount > 1 || (config.checkedCount + config.carryOnCount) > 2)) {
      setPendingCheckerConfig(config);
      return;
    }

    const defaultUser = user?.displayName ? user.displayName.split(' ')[0] : (isZh ? '我' : isFr ? 'Moi' : 'Me');
    const prefilledBags: Array<{
      type: BagType;
      label: string;
      assignedTo?: string;
      material?: BagMaterial;
      emptyBagWeightLbs?: number;
    }> = [];

    for (let i = 0; i < config.checkedCount; i++) {
      prefilledBags.push({
        type: 'CHECKED',
        label: isZh
          ? (config.checkedCount === 1 ? '托运行李' : `托运行李 ${i + 1}`)
          : isFr
            ? (config.checkedCount === 1 ? 'Bagage enregistré' : `Bagage enregistré ${i + 1}`)
            : (config.checkedCount === 1 ? 'Checked Bag' : `Checked Bag ${i + 1}`),
        assignedTo: defaultUser,
        material: 'HARD_SHELL',
        emptyBagWeightLbs: getUserPresetWeightLbs('CHECKED', 'HARD_SHELL')
      });
    }

    for (let i = 0; i < config.carryOnCount; i++) {
      prefilledBags.push({
        type: 'CARRY_ON',
        label: isZh
          ? (config.carryOnCount === 1 ? '登机拉杆箱' : `随身行李 ${i + 1}`)
          : isFr
            ? (config.carryOnCount === 1 ? 'Valise de cabine' : `Bagage de cabine ${i + 1}`)
            : (config.carryOnCount === 1 ? 'Carry-On Roller' : `Carry-On ${i + 1}`),
        assignedTo: defaultUser,
        material: 'HARD_SHELL',
        emptyBagWeightLbs: getUserPresetWeightLbs('CARRY_ON', 'HARD_SHELL')
      });
    }

    if (prefilledBags.length === 0) {
      prefilledBags.push({
        type: 'PERSONAL',
        label: isZh ? '个人背包' : isFr ? 'Sac à dos personnel' : 'Personal Backpack',
        assignedTo: defaultUser,
        material: 'FABRIC',
        emptyBagWeightLbs: getUserPresetWeightLbs('PERSONAL', 'FABRIC')
      });
    }

    const tripTitle = isZh ? `${config.carrier} 行程` : isFr ? `Voyage ${config.carrier}` : `${config.carrier} Journey`;
    addTrip(
      tripTitle,
      'PLANE',
      config.carrier,
      config.seatClass,
      prefilledBags,
      [defaultUser],
      {}
    );
    trackEventOnce(
      'first_trip_created',
      { carrier: config.carrier, travelType: 'PLANE' },
      'funnel:first_trip_created',
      { persist: true }
    );
    handleOpenDashboard();
  };

  const handleContinueWithTwoBagsFree = (
    allowedBags: Array<{
      type: BagType;
      label: string;
      assignedTo?: string;
      material?: BagMaterial;
      emptyBagWeightLbs?: number;
    }>,
    leftOutNote: string
  ) => {
    if (!pendingCheckerConfig) return;
    const defaultUser = user?.displayName ? user.displayName.split(' ')[0] : (isZh ? '我' : isFr ? 'Moi' : 'Me');
    const finalBags = allowedBags.map((b) => ({ ...b, assignedTo: defaultUser }));
    const tripTitle = isZh ? `${pendingCheckerConfig.carrier} 行程` : isFr ? `Voyage ${pendingCheckerConfig.carrier}` : `${pendingCheckerConfig.carrier} Journey`;
    const createdTrip = addTrip(
      tripTitle,
      'PLANE',
      pendingCheckerConfig.carrier,
      pendingCheckerConfig.seatClass,
      finalBags,
      [defaultUser],
      {}
    );
    trackEventOnce(
      'first_trip_created',
      { carrier: pendingCheckerConfig.carrier, travelType: 'PLANE' },
      'funnel:first_trip_created',
      { persist: true }
    );
    if (createdTrip && createdTrip.id) {
      setTripNotice({ tripId: createdTrip.id, message: leftOutNote });
    }
    setPendingCheckerConfig(null);
    handleOpenDashboard();
  };

  const handlePlanTripFromChecker = (destinationCity: string) => {
    const tripCheck = canAddTrip(trips.length);
    if (!tripCheck.allowed) {
      openPaywall(tripCheck.reason, {
        context: 'second_trip',
        preValueNotice: isZh
          ? '请先完成当前行程打包——第二个行程需升级方案后解锁。'
          : isFr
            ? 'Terminez d’abord de préparer ce voyage — votre deuxième voyage se débloque avec un forfait.'
            : 'Finish packing this trip first — your second trip unlocks with a plan.'
      });
      return;
    }
    setSelectedTravelTypeForAdd('PLANE');
    setSelectedDestinationForAdd(destinationCity);
    setAddTripPreFill(null);
    setAddTripKey((prev) => prev + 1);
    setShowAddTripModal(true);
  };

  const handleOpenAddItem = (bagId: string) => {
    setTargetBagId(bagId);
    setShowAddItemModal(true);
  };

  const currentBag = currentTrip?.bags.find((b) => b.id === (targetBagId || selectedBagId)) || currentTrip?.bags[0];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors pb-16 md:pb-0">
      {/* 7-Day Platinum Trial Expiry Warning Banner (Days 6-7) */}
      <TrialNudgeBanner />

      {/* Top App Bar with Purple Branding */}
      <Header
        onOpenAddTrip={handleOpenAddTrip}
        onOpenAddBag={() => setShowAddBagModal(true)}
        onOpenTour={() => setShowTourModal(true)}
        onOpenAccountSync={(mode) => {
          setAccountModalOrigin('header');
          setAccountModalMode(mode);
          setShowAccountModal(true);
        }}
        onOpenReferral={() => setShowReferralModal(true)}
        onOpenDashboard={handleOpenDashboard}
        onGoHome={handleGoHome}
        onOpenNotifications={() => setShowNotificationsModal(true)}
        unreadNotificationsCount={unreadNotificationsCount}
        currentView={appView}
        onOpenOnboarding={() => setShowOnboardingModal(true)}
      />

      {/* C4: Non-blocking neutral inline note before first value moment */}
      {softLimitNotice && (
        <div role="status" className="bg-slate-900 text-white px-4 py-2.5 shadow-md flex items-center justify-between gap-3 text-xs border-b border-slate-700/80 relative z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <Info className="w-4 h-4 text-slate-300 shrink-0" />
            <p className="text-slate-100 leading-snug">
              {softLimitNotice}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSoftLimitNotice(null)}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            aria-label={isZh ? '关闭提示' : isFr ? 'Fermer l’avis' : 'Dismiss notice'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Free Plan Bag Limit Trip Notice (strictly scoped to currentTrip and Free/guest tier; never on landing or other trips) */}
      {!isPro && tripNotice && currentTrip && tripNotice.tripId === currentTrip.id && !dismissedNoticeTripIds.has(tripNotice.tripId) && (
        <div className="bg-purple-950 text-white px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-xs border-b border-purple-800 relative z-30 animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-amber-400 text-purple-950 flex items-center justify-center shrink-0 font-bold shadow-xs">
              <Info className="w-3.5 h-3.5" />
            </div>
            <p className="font-semibold text-purple-100 leading-snug">
              {tripNotice.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDismissedNoticeTripIds((prev) => new Set(prev).add(tripNotice.tripId));
              setTripNotice(null);
            }}
            className="p-1 rounded-lg text-purple-300 hover:text-white hover:bg-purple-900 transition-colors cursor-pointer shrink-0"
            aria-label={isZh ? '关闭提示' : isFr ? 'Fermer l’avis' : 'Dismiss notice'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Pending Referral Link Announcement for Anonymous Visitors */}
      {hasPendingReferralCode && (
        <div className="bg-gradient-to-r from-fuchsia-700 via-purple-700 to-indigo-800 text-white px-4 py-2.5 shadow-md flex items-center justify-between gap-3 text-xs flex-wrap relative z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-amber-400 text-purple-950 flex items-center justify-center shrink-0 font-bold shadow-xs">
              <Gift className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-black text-amber-200">
                {isZh ? '🎁 已检测到好友推荐奖励！' : isFr ? '🎁 Prime de parrainage détectée !' : '🎁 Referral Bonus Detected!'}
              </p>
              <p className="text-purple-100 text-[11px] leading-tight">
                {isZh ? (
                  <>创建账户并登录即可领取 <strong>1 个月免费 Platinum 会员</strong>（价值 CA$4.99）。需登录后激活。</>
                ) : isFr ? (
                  <>Créez un compte et connectez-vous pour activer votre <strong>1 mois gratuit de Platinum</strong> (valeur de 4,99 $ CA). Obligatoire pour l’activation.</>
                ) : (
                  <>Create an account &amp; sign in to apply your <strong>1 Free Month of Platinum</strong> (CA$4.99 value). Mandatory to activate.</>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setAccountModalOrigin('referral');
                setShowAccountModal(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-xs transition-all cursor-pointer shadow-sm active:scale-95"
            >
              {isZh ? '领取 1 个月 Platinum' : isFr ? 'Réclamer 1 mois Platinum' : 'Claim 1-Mo Platinum'}
            </button>
            <button
              type="button"
              onClick={clearPendingReferralCode}
              className="w-7 h-7 rounded-lg hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
              title={isZh ? '关闭推荐优惠' : isFr ? 'Ignorer l’offre de parrainage' : 'Dismiss referral offer'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Item 10: Non-blocking email verification prompt */}
      {user && !user.emailVerified && !isTrialActive && !dismissedEmailVerify && user.providerData.some((p) => p.providerId === 'password') && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 text-amber-900 dark:text-amber-200 px-4 py-2 text-xs flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="truncate">
              {isZh ? (
                <>请验证您的电子邮箱（<strong>{user.email}</strong>）。确认链接已发送至您的收件箱。</>
              ) : isFr ? (
                <>Veuillez vérifier votre adresse courriel (<strong>{user.email}</strong>). Un lien de confirmation a été envoyé à votre boîte de réception.</>
              ) : (
                <>Please verify your email address (<strong>{user.email}</strong>). We sent a verification link to your inbox.</>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                try {
                  await resendVerificationEmail();
                  setResentEmailNotice(true);
                  setTimeout(() => setResentEmailNotice(false), 5000);
                } catch {}
              }}
              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] transition-colors cursor-pointer shrink-0"
            >
              {resentEmailNotice
                ? (isZh ? '验证链接已发送！' : isFr ? 'Lien envoyé !' : 'Verification link sent!')
                : (isZh ? '重新发送链接' : isFr ? 'Renvoyer le lien' : 'Resend link')}
            </button>
            <button
              type="button"
              onClick={handleDismissEmailVerify}
              className="p-1 rounded-lg hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 transition-colors cursor-pointer"
              title={isZh ? '关闭验证提醒' : isFr ? 'Masquer le rappel' : 'Dismiss verification reminder'}
              aria-label={isZh ? '关闭邮箱验证横幅' : isFr ? 'Masquer le rappel de vérification' : 'Dismiss verification banner'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Sync with Google prompt banner when signed out */}
      <MobileSyncBanner onOpenAccountModal={() => {
        setAccountModalOrigin('header');
        setShowAccountModal(true);
      }} />

      {/* Main Content Area */}
      <main className="flex-1 w-full pb-20 sm:pb-12 relative overflow-x-hidden">
        {/* Overall Ambient Blueprint Grid for main page */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-5 dark:opacity-10" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(#c084fc_1px,transparent_1px)] [background-size:32px_32px]" />
        </div>

        {sharedAccessRevoked ? (
          <div className="max-w-lg mx-auto my-12 px-4">
            <div
              role="alert"
              className="rounded-3xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 p-8 text-center shadow-xl space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
                <Info className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white">
                {isZh ? '您已无权访问此行程' : isFr ? 'Vous n’avez plus accès à ce voyage' : 'You no longer have access to this trip'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isZh
                  ? '此共享行程已无法从您的账户访问，行程所有者已撤销权限或已停止共享。'
                  : isFr
                    ? 'Ce voyage partagé n’est plus accessible depuis votre compte. L’accès a été révoqué par son propriétaire ou le partage a pris fin.'
                    : 'This shared trip is no longer available to your account. Access was revoked by the owner or sharing has ended.'}
              </p>
              <div className="pt-2 flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleOpenDashboard}
                  className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  {isZh ? '返回控制台' : isFr ? 'Retour au tableau de bord' : 'Return to Dashboard'}
                </button>
              </div>
            </div>
          </div>
        ) : sharedLinkTarget && !authLoading && !user ? (
          <div className="max-w-lg mx-auto my-12 px-4">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-900/60 p-8 text-center shadow-xl space-y-4">
              <h1 className="text-xl font-black text-slate-900 dark:text-white">
                {isZh ? '登录以访问此共享行程' : isFr ? 'Connexion requise pour ce voyage partagé' : 'Sign in to access this shared trip'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isZh
                  ? '请使用受邀的同行旅客账户登录以验证访问权限。'
                  : isFr
                    ? 'Connectez-vous avec le compte compagnon invité pour vérifier votre accès.'
                    : 'Sign in with your invited companion account to verify access.'}
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAccountModalOrigin('header');
                    setAccountModalMode('signin');
                    setShowAccountModal(true);
                  }}
                  className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  {isZh ? '登录' : isFr ? 'Se connecter' : 'Log In'}
                </button>
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer"
                >
                  {isZh ? '首页' : isFr ? 'Accueil' : 'Home'}
                </button>
              </div>
            </div>
          </div>
        ) : sharedLinkTarget && (authLoading || isVerifyingSharedTrip) && !currentTrip ? (
          <div className="max-w-lg mx-auto my-16 px-4">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center shadow-sm space-y-2">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {isZh ? '正在验证共享行程权限…' : isFr ? 'Vérification de l’accès au voyage partagé…' : 'Verifying shared trip access…'}
              </p>
            </div>
          </div>
        ) : appView === 'workspace' && currentTrip ? (
          <TripWorkspace
            trip={currentTrip}
            initialTab={workspaceInitialTab}
            onBackToDashboard={handleOpenDashboard}
            onOpenAddBag={() => setShowAddBagModal(true)}
            onOpenAddItem={(bagId) => {
              setTargetBagId(bagId);
              setShowAddItemModal(true);
            }}
            onOpenTripEdit={() => {
              setEditingTripId(currentTrip.id);
              setAddTripPreFill({
                originCity: currentTrip.originCity,
                carrier: currentTrip.companyName,
                seatClass: currentTrip.seatClassOrCarSize,
                departureDate: currentTrip.departureDate,
                travelers: currentTrip.familyMembers,
                bags: currentTrip.bags.map((b) => ({
                  type: b.type,
                  label: b.label,
                  assignedTo: b.assignedTo,
                  material: b.material,
                  emptyBagWeightLbs: b.emptyBagWeightLbs
                }))
              });
              setSelectedTravelTypeForAdd(currentTrip.travelType);
              setSelectedDestinationForAdd(currentTrip.destinationCity);
              setAddTripKey((prev) => prev + 1);
              setShowAddTripModal(true);
            }}
            onOpenReferral={() => setShowReferralModal(true)}
          />
        ) : appView === 'dashboard' ? (
          <>
            {pendingInviteId && !authLoading && !user && (
              <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6">
                <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white shadow-xl border border-purple-500/40 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[11px] font-black uppercase tracking-wider text-amber-200">
                      <Users className="w-3.5 h-3.5" />
                      <span>{isZh ? '共享行程邀请已就绪' : isFr ? 'Invitation à un voyage partagé' : 'Shared Trip Invitation Ready'}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                      {isZh
                        ? '登录或创建免费账户即可接受共享行程邀请'
                        : isFr
                          ? 'Connectez-vous ou créez un compte gratuit pour accepter votre invitation'
                          : 'Sign in or create a free account to accept your shared trip invitation'}
                    </h2>
                    <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
                      {isZh
                        ? '请使用收到邀请邮件的同一邮箱登录。登录后即可一键接受并打开共享行程。'
                        : isFr
                          ? 'Utilisez l’adresse courriel exacte qui a reçu le courriel d’invitation. Dès votre connexion, vous pourrez accepter et ouvrir le voyage partagé en un clic.'
                          : 'Use the exact email address your invitation was sent to. Once signed in, you can accept and open the shared trip in one click.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountModalOrigin('header');
                        setAccountModalMode('signin');
                        setShowAccountModal(true);
                      }}
                      className="h-10 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-xs sm:text-sm shadow-md active:scale-95 transition-all cursor-pointer"
                    >
                      {isZh ? '登录以接受邀请' : isFr ? 'Se connecter pour accepter' : 'Log In to Accept'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountModalOrigin('header');
                        setAccountModalMode('signup');
                        setShowAccountModal(true);
                      }}
                      className="h-10 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm border border-white/25 transition-colors cursor-pointer"
                    >
                      {isZh ? '创建免费账户' : isFr ? 'Créer un compte gratuit' : 'Create Free Account'}
                    </button>
                    <button
                      type="button"
                      onClick={clearPendingInvite}
                      className="p-2 rounded-xl text-purple-200 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                      aria-label={isZh ? '忽略邀请' : isFr ? 'Ignorer l’invitation' : 'Dismiss invitation'}
                      title={isZh ? '忽略邀请' : isFr ? 'Ignorer l’invitation' : 'Dismiss invitation'}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
            <TravelDashboard
              trips={trips}
              pendingInviteId={pendingInviteId}
              onClearPendingInvite={clearPendingInvite}
              onOpenSwitchAccount={() => {
                setAccountModalOrigin('header');
                setAccountModalMode('signin');
                setShowAccountModal(true);
              }}
              onOpenTripWorkspace={(trip, initialTab) => {
                selectTrip(trip);
                if (initialTab) {
                  setWorkspaceInitialTab(initialTab as WorkspaceTab);
                } else {
                  setWorkspaceInitialTab('Overview');
                }
                const isShared = Boolean(trip.ownerUid && user && trip.ownerUid !== user.uid);
                if (isShared && trip.ownerUid) {
                  setSharedLinkTarget({ tripId: trip.id, ownerUid: trip.ownerUid });
                  if (typeof window !== 'undefined') {
                    const targetUrl = `${lPath('/dashboard')}?trip=${encodeURIComponent(trip.id)}&owner=${encodeURIComponent(trip.ownerUid)}`;
                    try {
                      window.history.pushState({}, '', targetUrl);
                    } catch {}
                  }
                } else {
                  setSharedLinkTarget(null);
                  if (typeof window !== 'undefined' && window.location.search) {
                    try {
                      window.history.replaceState({}, '', lPath('/dashboard'));
                    } catch {}
                  }
                }
                setAppView('workspace');
              }}
              onOpenNewTripModal={() => handleOpenAddTrip()}
              onDeleteTrip={deleteTrip}
              onOpenLuggageLibrary={() => setShowLuggageLibraryModal(true)}
              onOpenNotifications={() => setShowNotificationsModal(true)}
              unreadNotificationsCount={unreadNotificationsCount}
              onOpenOnboarding={() => setShowOnboardingModal(true)}
              onLoadDemoTrip={handleLoadDemo}
            />
          </>
        ) : (
          <div className="flex flex-col">
            {/* Conversion Marketing Hero (Above interactive product showcase) */}
            <LandingHero
              hasCreatedTrips={trips.some((t) => !t.isDemo && !t.id.startsWith('trip-demo-') && !t.name.includes('Paris & London'))}
              isPro={isPro}
              onOpenAddTrip={() => handleOpenAddTrip()}
              onLoadDemo={handleLoadDemo}
              onOpenPricing={() => {
                let reached = false;
                try {
                  reached = Boolean(typeof window !== 'undefined' && sessionStorage.getItem('gateready_value_moment_v1'));
                } catch {}
                if (!reached && typeof window !== 'undefined') {
                  window.location.href = lPath('/pricing');
                  return;
                }
                openPaywall(undefined, { userInitiated: true });
              }}
              onOpenAirlineGuides={() => setShowAirlineGuidesModal(true)}
              onOpenAccountSync={(mode) => {
                setAccountModalOrigin('header');
                setAccountModalMode(mode || 'signup');
                setShowAccountModal(true);
              }}
              onExploreTools={() => {
                const el = document.getElementById('travel-tools-index');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />

            {/* B1: Interactive Real-UI Product Demo (Signed-out & Signed-in) */}
            <React.Suspense
              fallback={
                <section className="w-full max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-8">
                  <div className="h-96 rounded-3xl bg-slate-100 dark:bg-slate-900 animate-pulse border border-slate-200 dark:border-slate-800" />
                </section>
              }
            >
              <HomepageInteractiveDemo onCreateOwnTrip={() => handleOpenAddTrip()} />
            </React.Suspense>

            {/* B2: Three Real-UI Component Showcases (Scales, TSA 3-1-1, Readiness) */}
            <section className="w-full max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    {isZh ? '真实可用 GateReady 计算工具' : isFr ? 'Calculateurs GateReady authentiques' : 'Real GateReady Calculators'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                    {isZh
                      ? '重量、液体与准备度 — 均按航司与安检公开规则实时计算'
                      : isFr
                        ? 'Poids, liquides et préparation — calculés selon les règles publiées'
                        : 'Weights, Liquids & Readiness — Computed From Published Rules'}
                  </h2>
                </div>
                <a
                  href={lPath('/airlines/')}
                  className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline shrink-0"
                >
                  {isZh
                    ? `浏览 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份归档指南）→`
                    : isFr
                      ? `Parcourir ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé) →`
                      : `Browse ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide) →`}
                </a>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <SmartLuggageScalesPanel
                  linkHref={lPath('/carry-on-checker')}
                  linkLabel={isZh ? '查看随身行李尺寸检查器' : isFr ? 'Explorer le vérificateur de format cabine' : 'Explore Carry-On Size Checker'}
                />
                <TsaCheckerShowcasePanel
                  linkHref={lPath('/tsa-liquids-checker')}
                  linkLabel={isZh ? '试用 TSA 3-1-1 液体检查器' : isFr ? 'Essayer le vérificateur TSA / ACSTA 3-1-1' : 'Try the TSA 3-1-1 Checker'}
                />
                <DepartureReadinessShowcasePanel
                  onAction={() => handleOpenAddTrip()}
                  actionLabel={isZh ? '创建免费行程' : isFr ? 'Créer votre voyage gratuit' : 'Create your free trip'}
                />
              </div>
            </section>

            {/* Interactive Trip Preview Tool (Prominent on homepage) */}
            <InteractiveTripPreview
              onSaveAndCreateAccount={(cfg) => handleLaunchTripFromPreview(cfg, true)}
              onOpenTripCreator={(cfg) => handleLaunchTripFromPreview(cfg, false)}
            />

            {/* Immediately usable trip creator directly below */}
            <TransitNetworkHub
              onOpenAddTrip={handleOpenAddTrip}
              onOpenTour={() => setShowTourModal(true)}
              onLoadDemo={handleLoadDemo}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      <AddTripDialog
        key={addTripKey}
        isOpen={showAddTripModal}
        onClose={() => {
          setShowAddTripModal(false);
          setEditingTripId(undefined);
        }}
        onTripCreated={handleOpenDashboard}
        onSampleTripLoaded={handleLoadDemo}
        editingTripId={editingTripId}
        initialTripTitle={editingTripId && currentTrip ? currentTrip.name : undefined}
        initialTravelType={selectedTravelTypeForAdd}
        initialDestinationCity={selectedDestinationForAdd}
        initialOriginCity={addTripPreFill?.originCity}
        initialCarrier={addTripPreFill?.carrier}
        initialSeatClass={addTripPreFill?.seatClass}
        initialFareFamily={addTripPreFill?.fareFamily || (editingTripId && currentTrip ? currentTrip.fareFamily : undefined)}
        initialDepartureDate={addTripPreFill?.departureDate}
        initialDepartureTime={editingTripId && currentTrip ? currentTrip.departureTime : undefined}
        initialReturnTripDate={editingTripId && currentTrip ? currentTrip.returnTripDate : undefined}
        initialReturnTripTime={editingTripId && currentTrip ? currentTrip.returnTripTime : undefined}
        initialAircraftType={editingTripId && currentTrip ? currentTrip.aircraftType : undefined}
        initialPassportExpiryDate={editingTripId && currentTrip ? currentTrip.passportExpiryDate : undefined}
        initialTravelers={addTripPreFill?.travelers}
        isOnboarding={trips.length === 0}
        initialBags={addTripPreFill?.bags}
      />

      {showAddItemModal && currentTrip && currentBag && (
        <AddItemDialog
          isOpen={showAddItemModal}
          bag={currentBag}
          trip={currentTrip}
          onClose={() => setShowAddItemModal(false)}
        />
      )}

      {showAddBagModal && currentTrip && (
        <AddBagDialog
          isOpen={showAddBagModal}
          trip={currentTrip}
          onClose={() => setShowAddBagModal(false)}
        />
      )}

      {/* Interactive Video Tour & Walkthrough Guide Modal */}
      <WalkthroughVideoModal
        isOpen={showTourModal}
        onClose={() => setShowTourModal(false)}
        onOpenTripDialog={handleOpenAddTrip}
      />

      {/* Universal Cross-Device Account Sync Modal */}
      <AccountSyncModal
        isOpen={showAccountModal}
        onClose={() => {
          setShowAccountModal(false);
          setAccountModalMode(undefined);
        }}
        origin={accountModalOrigin}
        initialMode={accountModalMode}
        onRegistrationSuccess={handleRegistrationSuccess}
      />

      {/* Feature 1: First-run & 3rd Visit Save Gate Modal */}
      <SaveGateModal
        isOpen={showSaveGateModal}
        trip={currentTrip}
        onSave={handleSaveFromSaveGate}
        onDismiss={handleDismissSaveGate}
      />

      {/* 7-Day Platinum Trial Graceful Downgrade Modal */}
      <TrialExpiredModal />

      {/* Collaborative Referral Program Modal */}
      <ReferralModal
        isOpen={showReferralModal}
        onClose={() => setShowReferralModal(false)}
        onOpenAccountSync={() => {
          setAccountModalOrigin('referral');
          setShowAccountModal(true);
        }}
      />

      {/* Dynamic Airline Allowance Intel Directory Modal */}
      <AirlineGuidesModal
        isOpen={showAirlineGuidesModal}
        onClose={() => setShowAirlineGuidesModal(false)}
        onSelectAirline={(name) => handleOpenAddTrip('PLANE', name)}
      />

      {/* Free Plan Hard Bag Limit Modal for Landing Fee Checker */}
      <FreeLimitCheckerModal
        isOpen={pendingCheckerConfig !== null}
        onClose={() => setPendingCheckerConfig(null)}
        config={pendingCheckerConfig}
        onContinueFree={handleContinueWithTwoBagsFree}
        onSeePlans={() => {
          setPendingCheckerConfig(null);
          openPaywall(
            isZh
              ? '免费方案每个行程支持 1 件托运行李（总计最多 2 件行李）。免费试用全功能 7 天——注册免费账户即自动开启 7 天完整 Platinum 试用，无需信用卡，第 7 天自动恢复为 Free 方案。'
              : isFr
                ? 'Le forfait Free autorise 1 bagage enregistré par voyage (jusqu’à 2 bagages au total). Essayez tout gratuitement pendant 7 jours — l’essai complet Platinum de 7 jours s’active automatiquement à l’inscription gratuite, sans carte requise, puis revient à Free le 7e jour.'
                : 'Free plan allows 1 Checked Bag per trip (up to 2 bags total). Try everything free for 7 days — the 7-day full Platinum trial auto-activates on free signup, no card, drops back to Free at day 7.',
            { defaultShowPlans: true, context: 'bag_limit' }
          );
        }}
      />

      {/* Phase 2: Departure Reminders & In-App Notification Center */}
      <NotificationsModal
        isOpen={showNotificationsModal}
        onClose={() => setShowNotificationsModal(false)}
        notifications={displayedNotifications}
        trips={trips}
        userEmail={user?.email || ''}
        sentMarks={sentDepartureMarks}
        failedMarks={failedDepartureMarks}
        onRefreshNotifications={() => setNotifications(generateTripNotifications(trips, lang))}
        onRefreshSchedule={() => setNotifPrefsTick((t) => t + 1)}
        onSelectNotificationAction={(notif) => {
          setShowNotificationsModal(false);
          if (notif.tripId) {
            const targetTrip = trips.find((t) => t.id === notif.tripId);
            if (targetTrip) {
              selectTrip(targetTrip);
              if (notif.targetTab) {
                setWorkspaceInitialTab(notif.targetTab);
              } else {
                setWorkspaceInitialTab('Overview');
              }
              setAppView('workspace');
            }
          }
        }}
      />

      {/* Phase 2: Personal Luggage Library Modal */}
      <LuggageLibraryModal
        isOpen={showLuggageLibraryModal}
        onClose={() => setShowLuggageLibraryModal(false)}
        currentTrip={currentTrip || undefined}
      />

      {/* Phase 2: Customer Guided Onboarding Modal (5-Step) */}
      <OnboardingModal
        isOpen={showOnboardingModal}
        onClose={() => setShowOnboardingModal(false)}
        onStartTripCreation={(prefill) => {
          setShowOnboardingModal(false);
          handleOpenAddTrip(prefill?.travelType, undefined, prefill?.carrier, prefill?.originCity);
        }}
        onExploreTools={() => {
          setShowOnboardingModal(false);
          setAppView('dashboard');
          const targetDash = lPath('/dashboard');
          if (typeof window !== 'undefined' && window.location.pathname !== targetDash) {
            try {
              window.history.pushState({}, '', targetDash);
            } catch {}
          }
        }}
      />

      {/* Non-intrusive ad placement slot above footer on guest landing page */}
      {!currentTrip && (
        <AdPlacement slotId="ad-slot-landing-footer" format="footer" className="px-4 mb-4" />
      )}

      {/* Conversion Marketing & Navigation Footer */}
      <AppFooter
        onOpenPricing={() => {
          let reached = false;
          try {
            reached = Boolean(typeof window !== 'undefined' && sessionStorage.getItem('gateready_value_moment_v1'));
          } catch {}
          if (!reached && typeof window !== 'undefined') {
            window.location.href = lPath('/pricing');
            return;
          }
          openPaywall(undefined, { userInitiated: true });
        }}
        onOpenReferral={() => setShowReferralModal(true)}
        onOpenAirlineGuides={() => setShowAirlineGuidesModal(true)}
      />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        currentView={appView === 'home' ? 'landing' : appView}
        onOpenHome={() => {
          setAppView('home');
          if (typeof window !== 'undefined') {
            window.history.pushState({}, '', lPath('/'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onOpenTrips={() => {
          setAppView('dashboard');
          if (typeof window !== 'undefined') {
            window.history.pushState({}, '', lPath('/dashboard/'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onOpenWallet={() => {
          if (typeof window !== 'undefined') {
            window.location.href = lPath('/dashboard/?open=wallet');
          }
        }}
        onOpenAccount={() => {
          setAccountModalOrigin('header');
          setAccountModalMode(user ? undefined : 'signin');
          setShowAccountModal(true);
        }}
      />
    </div>
  );
}

function AppRouter() {
  const { lang } = useLanguage();
  const [pathname, setPathname] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname;
    }
    return '/';
  });
  const [sharedListToken, setSharedListToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('shared_list')?.trim() || null;
    }
    return null;
  });

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
      setSharedListToken(new URLSearchParams(window.location.search).get('shared_list')?.trim() || null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (sharedListToken) {
    return <SharedPackingListView token={sharedListToken} />;
  }

  const withoutLang = stripLangPrefix(pathname);
  const normalized = (withoutLang.replace(/\/+$/, '') || '/').toLowerCase();

  if (normalized === '/about') return <AboutPage />;
  if (normalized === '/privacy') return <PrivacyPage />;
  if (normalized === '/terms') return <TermsPage />;
  if (normalized === '/contact') return <ContactPage />;
  if (normalized === '/faq') return <FaqPage />;
  if (normalized === '/plans' || normalized === '/checkout') {
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', `${localizePath('/pricing/', lang)}${window.location.search || ''}`);
    }
    return <PricingPage />;
  }
  if (normalized === '/pricing') {
    return <PricingPage />;
  }
  if (normalized === '/return') {
    return <ReturnPage />;
  }
  if (normalized === '/how-it-works') return <HowItWorksPage />;
  if (normalized === '/demo') return <DemoPage />;
  if (normalized === '/cookies') return <CookiesPage />;
  if (normalized === '/refunds') return <RefundsPage />;
  if (normalized === '/changelog') return <ChangelogPage />;
  if (normalized === '/security') return <SecurityPage />;
  if (normalized === '/reviews') return <ReviewsPage />;
  if (normalized === '/airline-guides' || normalized === '/guides') {
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', localizePath('/airlines/', lang));
    }
    return <AirlineIndexPage />;
  }
  if (normalized === '/airlines') return <AirlineIndexPage />;
  if (normalized.startsWith('/airlines/')) {
    const airlineSlug = normalized.replace(/^\/airlines\//, '');
    if (getAirlineGuideByCalculatorSlug(airlineSlug)) {
      return <AirlineFeeCalculatorPage />;
    }
    return <AirlineGuidePage />;
  }
  if (normalized === '/baggage-fee-calculator') return <BaggageFeeCalculatorPage />;
  if (normalized === '/fee-calculator') {
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', localizePath('/baggage-fee-calculator/', lang));
    }
    return <BaggageFeeCalculatorPage />;
  }
  if (normalized === '/tare-weight') return <TareWeightPage />;
  if (normalized === '/entry-requirements') return <EntryRequirementsPage />;
  if (normalized === '/requirements') return <RequirementsPage />;
  if (normalized === '/tsa-liquids-checker') return <TsaLiquidsCheckerPage />;
  if (normalized === '/carry-on-checker') return <CarryOnCheckerPage />;
  if (normalized === '/personal-item-checker') return <PersonalItemCheckerPage />;
  if (normalized === '/packing-list-7-day') return <PackingList7DayPage />;
  if (normalized === '/outfit-calculator') return <OutfitCalculatorPage />;
  if (normalized === '/packing-list-apps-compared') return <PackingListAppsComparedPage />;
  if (normalized === '/one-bag-every-airline') return <OneBagEveryAirlinePage />;
  if (normalized === '/best-baggage-fee-calculator') return <BestBaggageFeeCalculatorPage />;
  if (normalized === '/check-luggage-against-airline-rules') return <CheckLuggageRulesPage />;
  if (normalized === '/terminal-maps' || normalized.startsWith('/terminal-maps/')) {
    if (typeof window !== 'undefined') {
      window.location.replace(localizePath('/', lang));
    }
    return null;
  }
  if (normalized === '/cabin-intel') {
    return (
      <>
        <CabinIntelPage />
        <SubscriptionModal />
      </>
    );
  }
  if (normalized === '/cash-or-card') {
    return (
      <>
        <CashOrCardPage />
        <SubscriptionModal />
      </>
    );
  }
  if (normalized === '/feedback') {
    if (typeof window !== 'undefined') {
      window.location.replace(localizePath('/contact', lang));
    }
    return <ContactPage />;
  }

  if (normalized === '/' || normalized === '/dashboard') {
    return (
      <>
        <PackingAppContent />
        <SubscriptionModal />
        <TravelWalletModal />
      </>
    );
  }

  return <NotFoundPage />;
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <SubscriptionProvider>
          <TravelWalletProvider>
            <PackingProvider>
              <AppRouter />
            </PackingProvider>
          </TravelWalletProvider>
        </SubscriptionProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
