// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { usePacking } from '../context/PackingContext';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { TravelType, Trip } from '../types/travel';
import { 
  Plane, 
  Train, 
  Car, 
  Ship, 
  Bus, 
  Settings, 
  ChevronDown, 
  Plus, 
  Sun, 
  Moon, 
  Scale, 
  CheckCheck, 
  RotateCcw, 
  Trash2,
  Luggage,
  Users,
  Cloud,
  RefreshCw,
  LogOut,
  Smartphone,
  CheckCircle,
  WifiOff,
  Crown,
  Sparkles,
  Play,
  Zap,
  Key,
  CreditCard,
  Thermometer,
  X,
  Gift,
  MessageSquare,
  Mail,
  User as UserIcon,
  Bell,
  LayoutDashboard,
  Wallet,
  Calculator,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  FileText,
  Menu,
  ChevronRight,
  Droplets,
  Shirt,
  CalendarDays,
  GitCompare
} from 'lucide-react';
import { useTravelWallet } from '../context/TravelWalletContext';
import { AccountSyncModal } from './AccountSyncModal';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';
import { CompanionsModal } from './CompanionsModal';
import { deleteUserAccountAndData, getCurrentUserAuthProviders } from '../lib/firebase';
import { subscribeToIncomingInvites } from '../lib/companions';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_ZH, TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';
import { hasReachedValueMoment } from '../utils/valueMoment';
import {
  CloudSyncStatusKey,
  getCloudSyncLabel,
  getCloudSyncStatusLabel,
  getGuestCloudSyncExplanation
} from '../constants/uiLabels';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import { useLanguage, LanguageSwitcher } from '../i18n/LanguageContext';
import { clearAccountScopedStorage } from '../utils/accountStorage';
import { requestCustomerPortalSession } from '../lib/stripeCheckout';

interface HeaderProps {
  onOpenAddTrip: () => void;
  onOpenAddBag: () => void;
  onOpenTour?: () => void;
  onOpenAccountSync?: (mode?: 'signin' | 'signup') => void;
  onOpenReferral?: () => void;
  onOpenDashboard?: () => void;
  onGoHome?: () => void;
  onOpenNotifications?: () => void;
  unreadNotificationsCount?: number;
  currentView?: 'dashboard' | 'workspace' | 'home';
  onOpenOnboarding?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  onOpenAddTrip, 
  onOpenTour, 
  onOpenAccountSync,
  onOpenReferral,
  onOpenDashboard,
  onGoHome,
  onOpenNotifications,
  unreadNotificationsCount = 0,
  currentView = 'dashboard',
  onOpenOnboarding
}) => {
  const {
    trips,
    currentTrip,
    selectTrip,
    weightUnit,
    toggleWeightUnit,
    tempUnit,
    toggleTempUnit,
    isDarkMode,
    setDarkMode,
    resetAllPacked,
    markAllPacked,
    deleteTrip,
    cloudSyncStatus,
    lastSyncedAt,
    manualSync,
    clearAllTripsLocalAndState
  } = usePacking();

  const { user, signIn, signOut, loading: authLoading, cachedUser, hasCachedAuth, error: authError, clearError, resendVerificationEmail, reauthenticate } = useAuth();
  const [resentVerification, setResentVerification] = useState(false);
  const { 
    isPro, 
    isStripeSubscribed,
    tier, 
    openPaywall, 
    cancelSubscription, 
    billingCycle, 
    subscriptionExpiresAt,
    manualLicenseKey,
    isMasterKey,
    applyLicenseKey,
    removeLicenseKey,
    isTrialActive,
    trialTimeLeftText,
    isReferralPlatinumActive,
    referralTimeLeftText,
    hasPendingReferralCode,
    isResolvingTier
  } = useSubscription();

  const { accounts: walletAccounts, openWalletModal } = useTravelWallet();
  const { lang, isFr, isZh, pick, lPath } = useLanguage();
  const trialCtaLabel = pick(TRIAL_CTA_LABEL, 'Essai gratuit de 7 jours', TRIAL_CTA_LABEL_ZH);
  const trialTermsText = pick(
    TRIAL_TERMS_EXACT,
    'L’essai Platinum complet de 7 jours s’active automatiquement à l’inscription gratuite, sans carte requise, puis revient à Free le 7e jour.',
    TRIAL_TERMS_EXACT_ZH
  );

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [tripMenuOpen, setTripMenuOpen] = useState(false);
  const [accountSyncModalOpen, setAccountSyncModalOpen] = useState(false);
  const [accountSyncModalMode, setAccountSyncModalMode] = useState<'signin' | 'signup'>('signin');
  const [companionsModalOpen, setCompanionsModalOpen] = useState(false);
  const [incomingInvitesCount, setIncomingInvitesCount] = useState(0);
  const [isManualSyncing, setIsManualSyncing] = useState(false);
  const [tripToDeleteFromSettings, setTripToDeleteFromSettings] = useState<Trip | null>(null);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(null);
  const [deleteRequiresReauth, setDeleteRequiresReauth] = useState(false);
  const [deleteReauthPassword, setDeleteReauthPassword] = useState('');
  const [showCancelSubConfirm, setShowCancelSubConfirm] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);

  const canManageStripePortal = Boolean(
    user &&
    !isMasterKey &&
    !manualLicenseKey &&
    (isStripeSubscribed || (isPro && !isTrialActive && !isReferralPlatinumActive))
  );
  const isPaidUpgradable = Boolean(
    isPro &&
    !isTrialActive &&
    !isReferralPlatinumActive &&
    (tier === 'SILVER' || tier === 'GOLD')
  );
  const canShowPlansOrUpgrade = Boolean(
    !isPro || isTrialActive || isReferralPlatinumActive || tier === 'SILVER' || tier === 'GOLD' || !canManageStripePortal
  );

  const openPlansOrUpgrade = () => {
    if (!isPro && !hasReachedValueMoment() && typeof window !== 'undefined') {
      window.location.href = lPath('/pricing');
      return;
    }
    openPaywall(
      isPro && !isPaidUpgradable
        ? pick(
            `${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT} Compare Silver, Gold, and Platinum anytime.`,
            `${trialCtaLabel} — ${trialTermsText} Comparez Silver, Gold et Platinum à tout moment.`,
            `${trialCtaLabel} — ${trialTermsText} 随时对比 Silver、Gold 与 Platinum 方案。`
          )
        : undefined,
      { defaultShowPlans: true, userInitiated: true, bypassValueMoment: true, context: 'plans' }
    );
  };

  const openManageSubscription = async () => {
    if (!user) {
      setAccountSyncModalMode('signin');
      setAccountSyncModalOpen(true);
      return;
    }
    setPortalError(null);
    setPortalLoading(true);
    try {
      const idToken = await user.getIdToken();
      const returnPath = typeof window !== 'undefined' ? window.location.pathname : lPath('/');
      const session = await requestCustomerPortalSession({
        lang,
        idToken,
        returnPath
      });
      if (typeof window !== 'undefined' && session.url) {
        window.location.assign(session.url);
      } else {
        setPortalError(
          pick(
            'Unable to open the Stripe billing portal right now.',
            'Impossible d’ouvrir le portail d’abonnement Stripe pour le moment.',
            '暂时无法打开 Stripe 账单管理门户。'
          )
        );
      }
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === 'NO_STRIPE_CUSTOMER') {
        setPortalError(
          pick(
            'No Stripe billing profile was found for this account.',
            'Aucun profil de facturation Stripe n’est associé à ce compte.',
            '未找到此账户关联的 Stripe 账单资料。'
          )
        );
      } else {
        setPortalError(
          pick(
            'Unable to open the Stripe billing portal right now.',
            'Impossible d’ouvrir le portail d’abonnement Stripe pour le moment.',
            '暂时无法打开 Stripe 账单管理门户。'
          )
        );
      }
    } finally {
      setPortalLoading(false);
    }
  };

  // Manual Pro license input state
  const [licenseInput, setLicenseInput] = useState('');
  const [licenseFeedback, setLicenseFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [showLicenseField, setShowLicenseField] = useState(false);

  const [planMenuOpen, setPlanMenuOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [whyMenuOpen, setWhyMenuOpen] = useState(false);

  // Mobile navigation hamburger drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSections, setMobileSections] = useState<{
    plan: boolean;
    tools: boolean;
    why: boolean;
    settings: boolean;
  }>({
    plan: true,
    tools: true,
    why: false,
    settings: false
  });

  const toggleMobileSection = (key: 'plan' | 'tools' | 'why' | 'settings') => {
    setMobileSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const settingsRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const tripMenuRef = useRef<HTMLDivElement>(null);
  const planMenuRef = useRef<HTMLDivElement>(null);
  const toolsMenuRef = useRef<HTMLDivElement>(null);
  const whyMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (mobileMenuOpen) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (tripMenuRef.current && !tripMenuRef.current.contains(e.target as Node)) {
        setTripMenuOpen(false);
      }
      if (planMenuRef.current && !planMenuRef.current.contains(e.target as Node)) {
        setPlanMenuOpen(false);
      }
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target as Node)) {
        setToolsMenuOpen(false);
      }
      if (whyMenuRef.current && !whyMenuRef.current.contains(e.target as Node)) {
        setWhyMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSettingsOpen(false);
        setUserMenuOpen(false);
        setTripMenuOpen(false);
        setPlanMenuOpen(false);
        setToolsMenuOpen(false);
        setWhyMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    const handleOpenDeleteAccount = () => {
      setUserMenuOpen(false);
      setSettingsOpen(false);
      setMobileMenuOpen(false);
      setShowDeleteAccountModal(true);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('gateready:open-delete-account', handleOpenDeleteAccount);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('gateready:open-delete-account', handleOpenDeleteAccount);
    };
  }, []);

  useEffect(() => {
    if (!user?.email) {
      setIncomingInvitesCount(0);
      return;
    }
    const unsub = subscribeToIncomingInvites(user.email, (invites) => {
      setIncomingInvitesCount(invites.length);
    });
    return () => unsub();
  }, [user?.email]);

  const getTravelIcon = (type?: TravelType) => {
    switch (type) {
      case 'PLANE':
        return <Plane className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      case 'TRAIN':
        return <Train className="w-4 h-4 text-emerald-500" />;
      case 'CAR':
        return <Car className="w-4 h-4 text-amber-500" />;
      case 'CRUISE':
        return <Ship className="w-4 h-4 text-indigo-500" />;
      case 'BUS':
        return <Bus className="w-4 h-4 text-fuchsia-500" />;
      default:
        return <Luggage className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
    }
  };

  // Calculate overall packed statistics for current trip
  const totalItems = currentTrip?.bags.reduce((acc, b) => acc + b.items.length, 0) || 0;
  const packedItems = currentTrip?.bags.reduce(
    (acc, b) => acc + b.items.filter((i) => i.isPacked).length,
    0
  ) || 0;
  const packedPct = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;

  const handleManualSync = async () => {
    setIsManualSyncing(true);
    await manualSync();
    setTimeout(() => setIsManualSyncing(false), 600);
  };

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-500 dark:from-purple-700 dark:via-purple-600 dark:to-indigo-800 text-white border-b border-white/10 shadow-lg shadow-purple-600/20 transition-colors">
      {/* Background blueprint circuit lines accent from branding */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div 
          className="absolute inset-0 opacity-20 dark:opacity-25 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" 
        />
        <div 
          className="absolute -top-16 left-1/3 w-96 h-28 bg-fuchsia-400/25 blur-3xl" 
        />
      </div>

      <div className="w-full max-w-[1600px] mx-auto px-2.5 sm:px-6 lg:px-8 xl:px-10 h-16 flex items-center justify-between gap-1.5 sm:gap-6 relative z-30">
        {/* Left: GateReady.ca Stadium Neon Badge — Always returns to public homepage (/ or /fr/) */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <a
            href={lPath('/')}
            aria-label={pick('GateReady – Return to homepage', 'GateReady – Retour à la page d’accueil', 'GateReady – 返回首页')}
            title={pick('GateReady – Return to homepage', 'GateReady – Retour à la page d’accueil', 'GateReady – 返回首页')}
            onClick={(e) => {
              if (onGoHome && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                onGoHome();
              }
            }}
            className="relative group select-none cursor-pointer active:scale-98 transition-transform rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-purple-900 block shrink-0"
          >
            {/* Outer neon magenta/violet glow blur aura */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-fuchsia-500 via-purple-600 to-indigo-500 rounded-2xl blur-[3px] opacity-75 group-hover:opacity-100 transition duration-300" />

            {/* Stadium Capsule Badge */}
            <div className="relative px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-2xl bg-gradient-to-r from-slate-950 via-purple-950/95 to-slate-950 border-2 border-fuchsia-400 shadow-[0_0_16px_rgba(217,70,239,0.5),inset_0_0_12px_rgba(168,85,247,0.35)] flex items-center gap-1.5 sm:gap-2.5">
              {/* Metallic Purple Carry-On Suitcase with GR Monogram */}
              <div className="relative w-5 h-6 sm:w-7 sm:h-8 rounded-md bg-gradient-to-b from-purple-700 via-indigo-950 to-slate-950 border border-purple-300/40 flex flex-col items-center justify-center shadow-inner shadow-purple-400/20 shrink-0">
                {/* Luggage handle */}
                <div className="absolute -top-1.5 w-2.5 sm:w-3 h-1.5 border-t-2 border-x-2 border-purple-200/90 rounded-t-xs" />
                {/* GR Monogram */}
                <span className="text-[8px] sm:text-[10px] font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-fuchsia-100 via-purple-200 to-indigo-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                  GR
                </span>
                {/* Luggage rib grooves */}
                <div className="w-3 sm:w-4 h-[1px] bg-purple-400/40 rounded-full mt-0.5" />
              </div>

              {/* GateReady.ca Brand Typography */}
              <div className="flex flex-col">
                <div className="flex items-baseline tracking-tight whitespace-nowrap">
                  <span className="font-black text-xs min-[420px]:text-sm sm:text-lg text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    Gate<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-fuchsia-200 to-purple-200">Ready</span>
                  </span>
                  <span className="font-extrabold text-[10px] min-[420px]:text-[11px] sm:text-sm text-fuchsia-400 ml-0.5 drop-shadow-[0_0_8px_rgba(232,121,249,0.9)]">
                    .ca
                  </span>
                </div>
                <span className="hidden lg:inline text-[9px] font-bold text-purple-200/90 tracking-wider uppercase -mt-0.5">
                  {pick('Baggage & Packing Intel', 'Intel bagages et préparation', '行李额度与打包智库')}
                </span>
              </div>
            </div>
          </a>

          {/* Desktop Navigation: 3 Structured Dropdown Groups + Dashboard */}
          <nav className="hidden xl:flex items-center gap-1.5 ml-2" aria-label={pick('Main travel navigation', 'Navigation voyage principale', '主出行导航')}>
            {onOpenDashboard && (
              <button
                type="button"
                onClick={onOpenDashboard}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  currentView === 'dashboard'
                    ? 'bg-white/20 text-white shadow-xs'
                    : 'text-purple-100 hover:text-white hover:bg-white/10'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-amber-300" />
                <span>{pick('Dashboard', 'Tableau de bord', '工作台')}</span>
              </button>
            )}

            {/* 1. PLAN MY TRIP Dropdown */}
            <div className="relative" ref={planMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setPlanMenuOpen(!planMenuOpen);
                  setToolsMenuOpen(false);
                  setWhyMenuOpen(false);
                  setUserMenuOpen(false);
                  setSettingsOpen(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                  planMenuOpen ? 'bg-white/20 text-white' : 'text-purple-100 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>{pick('Plan My Trip', 'Planifier', '规划行程')}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${planMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {planMenuOpen && (
                <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700 p-2 z-[70]">
                  <button
                    type="button"
                    onClick={() => {
                      setPlanMenuOpen(false);
                      onOpenAddTrip();
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-purple-600 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Create a Trip', 'Créer un voyage', '创建行程')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('Plan dates, route & airlines', 'Dates, itinéraire et transporteurs', '规划日期、航线与承运商')}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPlanMenuOpen(false);
                      if (onOpenDashboard) onOpenDashboard();
                      else {
                        const el = document.getElementById('interactive-trip-preview');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Packing Lists & Dashboard', 'Listes et tableau de bord', '打包清单与工作台')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('Tailored packing checklist', 'Liste de bagages sur mesure', '定制打包检查清单')}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPlanMenuOpen(false);
                      openWalletModal();
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <Wallet className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Travel Wallet', 'Portefeuille de voyage', '旅行证件夹')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('PNR codes & loyalty numbers', 'Codes PNR et cartes de fidélité', '预订代码 (PNR) 与会员卡号')}
                      </div>
                    </div>
                  </button>

                  <a
                    href={lPath('/outfit-calculator/')}
                    onClick={() => setPlanMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5"
                  >
                    <Shirt className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Outfit Calculator', 'Calculateur de tenues', '穿搭计算器')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('Estimate tops, bottoms & laundry', 'Estimer vêtements et lessive', '按天数估算衣物数量')}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/packing-list-7-day/')}
                    onClick={() => setPlanMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5"
                  >
                    <CalendarDays className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('7-Day Carry-On List', 'Liste 7 jours en cabine', '7 天登机箱清单')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('One-bag capsule blueprint', 'Garde-robe capsule 7 jours', '7 天胶囊衣橱方案')}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/packing-list-apps-compared/')}
                    onClick={() => setPlanMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5"
                  >
                    <GitCompare className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Packing Apps Compared', 'Comparatif applis', '打包应用对比')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('Compare GateReady vs others', 'GateReady face aux autres', '横向对比主流打包应用')}
                      </div>
                    </div>
                  </a>
                </div>
              )}
            </div>

            {/* 2. BAGGAGE Dropdown (featured tools, One Bag first) */}
            <div className="relative" ref={toolsMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setToolsMenuOpen(!toolsMenuOpen);
                  setPlanMenuOpen(false);
                  setWhyMenuOpen(false);
                  setUserMenuOpen(false);
                  setSettingsOpen(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                  toolsMenuOpen ? 'bg-white/20 text-white' : 'text-purple-100 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>{pick('Baggage', 'Bagages', '行李核查')}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${toolsMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {toolsMenuOpen && (
                <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700 p-2 z-[70]">
                  <a
                    href={lPath('/one-bag-every-airline/')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-950/70 transition-colors flex items-center gap-2.5 mb-1"
                  >
                    <Luggage className="w-4 h-4 text-purple-700 dark:text-purple-300 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span>{pick('One Bag, Every Airline', 'Un sac, toutes les compagnies', '一包测全球航司')}</span>
                        <span className="text-[10px] font-black uppercase text-purple-700 dark:text-purple-300">{pick('New', 'Nouveau', '新')}</span>
                      </div>
                      <div className="text-[10px] text-slate-600 dark:text-slate-300">
                        {pick(`Check ${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airlines`, `${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée`, `测遍 ${ACTIVE_AIRLINE_COUNT} 在营 + ${ARCHIVED_AIRLINE_COUNT} 归档`)}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/baggage-fee-calculator/')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5"
                  >
                    <Calculator className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Baggage Fee Calculator', 'Calculateur de frais', '行李费用计算器')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('Estimate carry-on & checked fees', 'Estimer les frais par tarif', '估算随身与托运费用')}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/carry-on-checker/')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5"
                  >
                    <Luggage className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Carry-On Size Checker', 'Vérificateur cabine', '登机箱尺寸检查器')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('Overhead bin dimensions by airline', 'Dimensions des coffres', '按航司核对头顶行李架尺寸')}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/personal-item-checker/')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5"
                  >
                    <Luggage className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Personal-Item Checker', 'Article personnel', '个人物品尺寸检查器')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('Under-seat bag sizer comparison', 'Comparatif sous le siège', '座椅下方随身包尺寸对比')}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/tsa-liquids-checker/')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5"
                  >
                    <Droplets className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('TSA & CATSA Liquids Checker', 'Liquides TSA / ACSTA', 'TSA / CATSA 液体检查器')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('Check 100 ml / 3.4 oz limits', 'Règle 100 ml / 3,4 oz', '核查 100 ml / 3.4 oz 安检液体规定')}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/airlines/')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5"
                  >
                    <Plane className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Airline Baggage Guides', 'Guides des bagages', '航司行李政策指南')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick(`${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airlines`, `${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée`, `${ACTIVE_AIRLINE_COUNT} 家在营 + ${ARCHIVED_AIRLINE_COUNT} 归档`)}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/tare-weight/')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5"
                  >
                    <Scale className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Tare Weight Guide', 'Guide poids à vide (tare)', '行李箱皮重指南')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick('Empty suitcase shell weights', 'Poids des valises vides', '空箱自重参考表')}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/cabin-intel/')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5"
                  >
                    <Plane className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Aircraft Cabin Intel', 'Infos cabine d’avion', '客舱情报')}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pick(
                          `Overhead bins & seats (${CABIN_INTEL_FAMILY_COUNT} families)`,
                          `Coffres et sièges (${CABIN_INTEL_FAMILY_COUNT} familles)`,
                          `行李架与座椅 (${CABIN_INTEL_FAMILY_COUNT} 机型家族)`
                        )}
                      </div>
                    </div>
                  </a>
                </div>
              )}
            </div>

            {/* 3. Entry & Customs direct pillar link */}
            <a
              href={lPath('/entry-requirements/')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-purple-100 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              {pick('Entry & Customs', 'Entrée et douanes', '入境与海关')}
            </a>

            {/* 4. Money (Cash or Card) direct pillar link */}
            <a
              href={lPath('/cash-or-card/')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-purple-100 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              {pick('Money', 'Argent', '现金与刷卡')}
            </a>

            {/* 3. WHY GATEREADY Dropdown */}
            <div className="relative" ref={whyMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setWhyMenuOpen(!whyMenuOpen);
                  setPlanMenuOpen(false);
                  setToolsMenuOpen(false);
                  setUserMenuOpen(false);
                  setSettingsOpen(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                  whyMenuOpen ? 'bg-white/20 text-white' : 'text-purple-100 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>{pick('Pricing', 'Tarifs', '定价')}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${whyMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {whyMenuOpen && (
                <div className="absolute left-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-purple-100 dark:border-purple-900/60 p-2 z-[70] animate-in fade-in slide-in-from-top-2 duration-150">
                  <a
                    href={lPath('/how-it-works')}
                    onClick={() => setWhyMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block"
                  >
                    <Zap className="w-4 h-4 text-purple-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('How It Works', 'Comment ça fonctionne', '工作原理')}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {pick('3-step travel readiness', 'Indice de préparation en 3 étapes', '3 步完成出行就绪评估')}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/demo')}
                    onClick={() => setWhyMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block"
                  >
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Interactive Demo', 'Démo interactive', '交互演示')}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {pick('Smart scale, tare & TSA/CATSA', 'Balance, tare et TSA / ACSTA', '智能秤、自重扣除与 TSA/CATSA 液体')}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/pricing')}
                    onClick={() => setWhyMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block"
                  >
                    <CreditCard className="w-4 h-4 text-emerald-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {pick('Pricing & Plans', 'Tarifs et forfaits', '方案与定价')}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Free, Silver, Gold, Platinum
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/faq')}
                    onClick={() => setWhyMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block"
                  >
                    <HelpCircle className="w-4 h-4 text-indigo-500" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{pick('FAQ', 'FAQ', '常见问题')}</div>
                      <div className="text-[10px] text-slate-500">
                        {pick('Frequently asked questions', 'Questions fréquentes', '常见问题与解答')}
                      </div>
                    </div>
                  </a>
                </div>
              )}
            </div>
          </nav>

          {/* Pro / Referral / Trial Badge (Desktop row) */}
          {(isReferralPlatinumActive || isTrialActive || hasPendingReferralCode || isPro) && (
            <div className="hidden lg:flex items-center">
              {isReferralPlatinumActive ? (
                <span
                  className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 text-white px-2.5 sm:px-3 py-1 rounded-full shadow-md border border-fuchsia-300/40"
                  title={pick(`Referral 1-Month Free Platinum · ${referralTimeLeftText}`, `Parrainage Platinum 1 mois gratuit · ${referralTimeLeftText}`, `推荐获赠 1 个月免费 Platinum · ${referralTimeLeftText}`)}
                >
                  <Gift className="w-3 h-3 text-amber-300 shrink-0" />
                  <span className="whitespace-nowrap">
                    {pick(`Referral Platinum · ${referralTimeLeftText}`, `Platinum parrainage · ${referralTimeLeftText}`, `推荐赠 Platinum · ${referralTimeLeftText}`)}
                  </span>
                </span>
              ) : isTrialActive ? (
                <span
                  className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black bg-gradient-to-r from-amber-500 via-amber-600 to-purple-600 text-white px-2.5 sm:px-3 py-1 rounded-full shadow-md border border-amber-300/40"
                  title={pick(`Platinum 7-Day Trial Active · ${trialTimeLeftText}`, `Essai Platinum 7 jours actif · ${trialTimeLeftText}`, `7 天 Platinum 试用生效中 · ${trialTimeLeftText}`)}
                >
                  <Crown className="w-3 h-3 fill-amber-200 text-amber-200 shrink-0" />
                  <span className="whitespace-nowrap">
                    {pick(`Platinum trial · ${trialTimeLeftText}`, `Essai Platinum · ${trialTimeLeftText}`, `Platinum 试用 · ${trialTimeLeftText}`)}
                  </span>
                </span>
              ) : hasPendingReferralCode ? (
                <button
                  type="button"
                  onClick={() => {
                    setAccountSyncModalMode('signup');
                    if (onOpenAccountSync) onOpenAccountSync('signup');
                    else setAccountSyncModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black bg-gradient-to-r from-amber-500 via-fuchsia-600 to-purple-600 text-white px-2.5 sm:px-3 py-1 rounded-full shadow-md border border-amber-300/50 cursor-pointer hover:brightness-110 active:scale-95 transition-all animate-pulse"
                  title={pick(
                    'Referral detected · Create a free account & sign in to apply 1 Free Month of Platinum',
                    'Parrainage détecté · Créez un compte gratuit pour obtenir 1 mois Platinum',
                    '检测到好友推荐码 · 注册免费账户并登录即可领取 1 个月免费 Platinum'
                  )}
                >
                  <Gift className="w-3 h-3 text-amber-200 shrink-0" />
                  <span className="whitespace-nowrap">
                    {pick('Claim 1-Mo Platinum', 'Réclamer 1 mois Platinum', '领取 1 个月 Platinum')}
                  </span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2.5 py-1 rounded-full shadow-xs border border-amber-300/40">
                  <Crown className="w-2.5 h-2.5 fill-white" /> {isMasterKey ? pick('VIP Master', 'VIP Maître', 'VIP 至尊版') : tier === 'PLATINUM' ? 'Platinum' : tier === 'GOLD' ? 'Gold' : 'Silver'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Center / Right: Streamlined Action Buttons, Language Switcher, Sync Account & Settings */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <LanguageSwitcher variant="header" className="hidden min-[480px]:inline-flex" />

          {/* Plans / Upgrade Button (Free, guest, trial, referral, Silver, Gold) */}
          {canShowPlansOrUpgrade && (
            <button
              type="button"
              onClick={openPlansOrUpgrade}
              className="h-8 sm:h-9 px-2 sm:px-3 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-[10px] min-[420px]:text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 shadow-md shadow-fuchsia-600/25 active:scale-95 transition-all cursor-pointer border border-fuchsia-400/40 whitespace-nowrap"
              title={
                isPaidUpgradable
                  ? pick('Upgrade your GateReady plan', 'Mettre à niveau votre forfait GateReady', '升级您的 GateReady 方案')
                  : pick('View GateReady Plans', 'Voir les forfaits GateReady', '查看 GateReady 方案')
              }
            >
              <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-300 text-amber-300" />
              <span>
                {isPaidUpgradable
                  ? pick('Upgrade', 'Mettre à niveau', '升级方案')
                  : pick('Plans', 'Forfaits', '方案定价')}
              </span>
            </button>
          )}

          {/* Item 7.5: Departure Reminders & In-App Notification Bell */}
          {onOpenNotifications && (
            <button
              type="button"
              onClick={onOpenNotifications}
              className="relative h-8 sm:h-9 w-8 sm:w-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
              title={pick('Departure Reminders', 'Rappels de départ', '出发提醒通知')}
              aria-label={pick('Departure Reminders', 'Rappels de départ', '出发提醒通知')}
            >
              <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-200" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-amber-400 text-purple-950 font-black text-[9px] flex items-center justify-center shadow-sm">
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </span>
              )}
            </button>
          )}

          {/* Account & Cloud Sync Dropdown */}
          <div className="relative z-50" ref={userRef}>
            {user || (authLoading && cachedUser) ? (() => {
              const isGoogleProvider = Boolean(
                user?.providerData?.some((p) => p.providerId === 'google.com')
              );
              const accountAlt =
                user?.displayName ||
                cachedUser?.displayName ||
                user?.email ||
                cachedUser?.email ||
                (isGoogleProvider
                  ? pick('Google Account', 'Compte Google', 'Google 账户')
                  : pick('Account', 'Compte', '账户'));
              const accountTitle = isGoogleProvider
                ? pick(`Google Account & ${getCloudSyncLabel(lang)}`, `Compte Google et ${getCloudSyncLabel(lang)}`, `Google 账户与${getCloudSyncLabel(lang)}`)
                : pick(`Account & ${getCloudSyncLabel(lang)}`, `Compte et ${getCloudSyncLabel(lang)}`, `账户与${getCloudSyncLabel(lang)}`);

              return (
              <button
                type="button"
                onClick={() => {
                  setPortalError(null);
                  setUserMenuOpen((prev) => !prev);
                  setSettingsOpen(false);
                  setPlanMenuOpen(false);
                  setToolsMenuOpen(false);
                  setWhyMenuOpen(false);
                }}
                className="h-8 sm:h-10 px-1.5 sm:px-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/50 text-emerald-200 flex items-center gap-1.5 sm:gap-2 hover:bg-emerald-900/60 transition-colors cursor-pointer"
                title={accountTitle}
              >
                {(user?.photoURL || cachedUser?.photoURL) ? (
                  <img
                    src={user?.photoURL || cachedUser?.photoURL || ''}
                    alt={accountAlt}
                    className="w-6 h-6 rounded-full border border-emerald-400 shrink-0 object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {((user?.displayName || cachedUser?.displayName || user?.email || cachedUser?.email || 'U')[0]).toUpperCase()}
                  </div>
                )}

                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-[11px] font-bold leading-none truncate max-w-[85px] text-white">
                    {(user?.displayName || cachedUser?.displayName)?.split(' ')[0] || getCloudSyncStatusLabel(cloudSyncStatus as CloudSyncStatusKey, lang)}
                  </span>
                  <span className="text-[9px] text-emerald-400 flex items-center gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                    {getCloudSyncLabel(lang)}
                  </span>
                </div>
                <ChevronDown className="hidden sm:block w-3 h-3 text-emerald-400 shrink-0 ml-0.5" />
              </button>
              );
            })() : authLoading ? (
              <div
                className="h-8 sm:h-10 w-16 sm:w-36 rounded-xl bg-white/10 border border-white/10"
                aria-hidden="true"
              />
            ) : (
              /* Single Combined Guest Action: Gold Log In / Create Account Button */
              <button
                type="button"
                onClick={() => {
                  setAccountSyncModalMode('signup');
                  if (onOpenAccountSync) {
                    onOpenAccountSync('signup');
                  } else {
                    setAccountSyncModalOpen(true);
                  }
                }}
                className="h-8 sm:h-9 px-2 md:px-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:brightness-105 active:scale-95 text-purple-950 font-black text-[11px] sm:text-xs flex items-center gap-1.5 shadow-md shadow-amber-400/25 transition-all cursor-pointer shrink-0"
                title={pick(
                  'Log in or create your free account (includes 7-day Platinum trial)',
                  'Se connecter ou créer un compte gratuit (inclut un essai Platinum de 7 jours)',
                  '登录或创建免费账户（含 7 天免费 Platinum 试用）'
                )}
              >
                <Sparkles className="hidden md:block w-3.5 h-3.5 text-purple-900 shrink-0" />
                <span className="md:hidden whitespace-nowrap">{pick('Log In', 'Connexion', '登录')}</span>
                <span className="hidden md:inline whitespace-nowrap">{pick('Log In / Create Account', 'Se connecter / Créer un compte', '登录 / 创建账户')}</span>
              </button>
            )}

            {/* User Account Popover */}
            {userMenuOpen && (user || cachedUser) && (
              <div className="fixed left-3 right-3 top-[4.25rem] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 w-auto sm:w-80 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-purple-100 dark:border-purple-900/60 p-3.5 z-[70] animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  {(user?.photoURL || cachedUser?.photoURL) ? (
                    <img
                      src={user?.photoURL || cachedUser?.photoURL || ''}
                      alt={
                        user?.displayName ||
                        cachedUser?.displayName ||
                        user?.email ||
                        cachedUser?.email ||
                        (user?.providerData?.some((p) => p.providerId === 'google.com')
                          ? pick('Google Account', 'Compte Google', 'Google 账户')
                          : pick('Account', 'Compte', '账户'))
                      }
                      className="w-11 h-11 rounded-full border-2 border-emerald-400 object-cover"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-sm">
                      {((user?.displayName || cachedUser?.displayName || user?.email || cachedUser?.email || 'U')[0]).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {user?.displayName || cachedUser?.displayName || pick('Traveler', 'Voyageur', '旅客')}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {user?.email || cachedUser?.email}
                    </p>
                    {!user || user.emailVerified ? (
                      <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                        <CheckCircle className="w-3 h-3 text-emerald-500" />
                        {pick('Account Active', 'Compte actif', '账户已激活')}
                      </span>
                    ) : (
                      <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md">
                          {pick('Verify email', 'Vérifier le courriel', '请验证邮箱')}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await resendVerificationEmail();
                              setResentVerification(true);
                              setTimeout(() => setResentVerification(false), 5000);
                            } catch {}
                          }}
                          className="text-[10px] text-purple-700 dark:text-purple-300 hover:underline font-bold cursor-pointer"
                        >
                          {resentVerification ? pick('Link Sent!', 'Lien envoyé !', '已发送链接！') : pick('Resend link', 'Renvoyer le lien', '重发验证邮件')}
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(false)}
                    className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 self-start"
                    aria-label={pick('Close menu', 'Fermer le menu', '关闭菜单')}
                    title={pick('Close', 'Fermer', '关闭')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Subscription Tier Info Card */}
                <div className="py-2.5 border-b border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Crown className={`w-4 h-4 ${isPro ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`} />
                      {pick('Subscription Plan', 'Forfait', '当前订阅方案')}
                    </span>
                    {isPro ? (
                      <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full">
                        {tier} ({billingCycle === 'yearly' ? pick('yearly', 'annuel', '年付') : pick('monthly', 'mensuel', '月付')})
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                        {pick('Free Plan', 'Forfait Free', 'Free 免费版')}
                      </span>
                    )}
                  </div>

                  {isTrialActive ? (
                    <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-xs space-y-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200 text-[11px]">
                          <Crown className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          <span>{pick(`Platinum trial · ${trialTimeLeftText}`, `Essai Platinum · ${trialTimeLeftText}`, `Platinum 试用 · ${trialTimeLeftText}`)}</span>
                        </div>
                        <p className="text-[10px] text-amber-800/90 dark:text-amber-300/90 leading-snug">
                          {pick(
                            'Returns to Free automatically on day 7. No card, no charge.',
                            'Revient automatiquement au forfait Free le 7e jour. Sans carte, sans frais.',
                            '第 7 天结束后将自动降回 Free 免费版。无需信用卡，不会扣费。'
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          openPlansOrUpgrade();
                        }}
                        className="w-full h-7.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Crown className="w-3 h-3 fill-amber-300 text-amber-300" />
                        <span>{pick('Plans', 'Voir les forfaits', '查看方案')}</span>
                      </button>
                    </div>
                  ) : isReferralPlatinumActive ? (
                    <div className="p-2.5 rounded-xl bg-fuchsia-50/70 dark:bg-fuchsia-950/40 border border-fuchsia-200 dark:border-fuchsia-800/80 text-xs space-y-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-fuchsia-900 dark:text-fuchsia-200 text-[11px]">
                          <Gift className="w-3.5 h-3.5 text-fuchsia-500" />
                          <span>{pick(`Referral Platinum · ${referralTimeLeftText}`, `Platinum parrainage · ${referralTimeLeftText}`, `推荐赠 Platinum · ${referralTimeLeftText}`)}</span>
                        </div>
                        <p className="text-[10px] text-fuchsia-800/90 dark:text-fuchsia-300/90 leading-snug">
                          {pick(
                            '1 Month Free Platinum unlocked via referral. No card, no charge.',
                            '1 mois gratuit de Platinum débloqué par parrainage. Sans carte, sans frais.',
                            '已通过推荐有礼解锁 1 个月免费 Platinum。无需信用卡，不会扣费。'
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          openPlansOrUpgrade();
                        }}
                        className="w-full h-7.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Crown className="w-3 h-3 fill-amber-300 text-amber-300" />
                        <span>{pick('Plans', 'Voir les forfaits', '查看方案')}</span>
                      </button>
                    </div>
                  ) : isPro ? (
                    <div className="p-2 rounded-xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs">
                      <p className="font-semibold text-amber-950 dark:text-amber-200 text-[11px]">
                        {pick(
                          tier === 'SILVER'
                            ? 'Silver: 1 Traveler · 2 Active Trips · Unlimited Bags'
                            : tier === 'GOLD'
                              ? 'Gold: 2 Travelers · Unlimited Trips · Cloud Sync'
                              : 'Platinum: Unlimited Travelers & Trips · Family Sharing',
                          tier === 'SILVER'
                            ? 'Silver : 1 voyageur · 2 voyages actifs · Bagages illimités'
                            : tier === 'GOLD'
                              ? 'Gold : 2 voyageurs · Voyages illimités · Synchro infonuagique'
                              : 'Platinum : Voyageurs et voyages illimités · Partage familial',
                          tier === 'SILVER'
                            ? 'Silver：1 位旅客 · 2 个进行中行程 · 行李件数不限'
                            : tier === 'GOLD'
                              ? 'Gold：2 位旅客 · 行程不限 · 个人及双人云端同步'
                              : 'Platinum：旅客与行程均不限 · 家庭成员共享'
                        )}
                      </p>
                      <p className="text-[10px] text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                        {tier === 'SILVER'
                          ? (billingCycle === 'yearly' ? pick('CA$19.99/year', '19,99 $ CA/an', 'CA$19.99/年') : pick('CA$1.99/month', '1,99 $ CA/mois', 'CA$1.99/月'))
                          : tier === 'GOLD'
                            ? (billingCycle === 'yearly' ? pick('CA$29.99/year', '29,99 $ CA/an', 'CA$29.99/年') : pick('CA$3.99/month', '3,99 $ CA/mois', 'CA$3.99/月'))
                            : (billingCycle === 'yearly' ? pick('CA$39.99/year', '39,99 $ CA/an', 'CA$39.99/年') : pick('CA$4.99/month', '4,99 $ CA/mois', 'CA$4.99/月'))} · {pick('Renews automatically', 'Renouvellement automatique', '到期自动续费')}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
                        {isPaidUpgradable && (
                          <button
                            type="button"
                            onClick={() => {
                              setUserMenuOpen(false);
                              openPlansOrUpgrade();
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors cursor-pointer"
                          >
                            <Crown className="w-3 h-3 fill-amber-300 text-amber-300" />
                            <span>{pick('Upgrade', 'Mettre à niveau', '升级方案')}</span>
                          </button>
                        )}
                        {canManageStripePortal ? (
                          <button
                            type="button"
                            disabled={portalLoading}
                            onClick={openManageSubscription}
                            className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white transition-colors cursor-pointer"
                          >
                            <CreditCard className="w-3 h-3" />
                            <span>
                              {portalLoading
                                ? pick('Opening...', 'Ouverture...', '正在打开…')
                                : pick('Manage subscription', 'Gérer l’abonnement', '管理订阅')}
                            </span>
                          </button>
                        ) : manualLicenseKey && !isMasterKey ? (
                          showCancelSubConfirm ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setShowCancelSubConfirm(false);
                                  cancelSubscription();
                                }}
                                className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                              >
                                {pick('Confirm Cancel', 'Confirmer l’annulation', '确认取消')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setShowCancelSubConfirm(false)}
                                className="text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                              >
                                {pick('Keep Plan', 'Conserver', '保留方案')}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setShowCancelSubConfirm(true)}
                              className="text-[10px] text-rose-500 hover:underline cursor-pointer"
                            >
                              {pick('Cancel Subscription', 'Annuler l’abonnement', '取消订阅')}
                            </button>
                          )
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setUserMenuOpen(false);
                              openPlansOrUpgrade();
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors cursor-pointer"
                          >
                            <Crown className="w-3 h-3 fill-amber-300 text-amber-300" />
                            <span>{pick('Plans', 'Voir les forfaits', '查看方案')}</span>
                          </button>
                        )}
                      </div>
                      {portalError && (
                        <p className="text-[10px] text-rose-600 dark:text-rose-400 mt-1.5 leading-snug">
                          {portalError}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 text-xs space-y-2">
                      <p className="text-[11px] text-purple-900 dark:text-purple-200 leading-snug">
                        {isZh ? (
                          <>Free 免费版支持 <strong>1 位旅客</strong>、<strong>1 个进行中行程</strong>及最多 <strong>2 件行李</strong>。</>
                        ) : isFr ? (
                          <>Le forfait Free inclut <strong>1 voyageur</strong>, <strong>1 voyage actif</strong> et jusqu’à <strong>2 bagages</strong>.</>
                        ) : (
                          <>Free Plan allows <strong>1 traveler</strong>, <strong>1 active trip</strong>, and up to <strong>2 bags</strong>.</>
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          openPlansOrUpgrade();
                        }}
                        className="w-full h-8 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm hover:from-purple-700 cursor-pointer"
                      >
                        <Crown className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                        <span>{pick('Plans (from CA$1.99/mo)', 'Voir les forfaits (dès 1,99 $ CA/mois)', '查看方案（低至 CA$1.99/月起）')}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Cloud Sync Status info */}
                <div className="py-2.5 border-b border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Cloud className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      {getCloudSyncLabel(lang)}
                    </span>
                    <span className={`text-[11px] font-bold ${
                      cloudSyncStatus === 'synced' ? 'text-emerald-600 dark:text-emerald-400' :
                      cloudSyncStatus === 'syncing' ? 'text-purple-600 dark:text-purple-400' :
                      'text-rose-600 dark:text-rose-400'
                    }`}>
                      {getCloudSyncStatusLabel(cloudSyncStatus as CloudSyncStatusKey, lang)}
                    </span>
                  </div>

                  <div className="rounded-xl bg-purple-50/60 dark:bg-purple-950/30 p-2 flex items-start gap-2 border border-purple-100 dark:border-purple-900/40">
                    <Smartphone className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      {pick(
                        'Synced across your phone and laptop when traveling.',
                        'Synchronisé sur votre téléphone et ordinateur pendant vos déplacements.',
                        '旅途中手机与电脑实时云端同步。'
                      )}
                    </p>
                  </div>

                  {lastSyncedAt && (
                    <p className="text-[10px] text-slate-400 text-right">
                      {pick('Last synced:', 'Dernière synchro :', '上次同步：')} {lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>

                {/* Actions: Sync Now & Sign Out */}
                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    onClick={handleManualSync}
                    disabled={isManualSyncing}
                    className="flex-1 h-9 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/40 hover:bg-purple-100 text-purple-900 dark:text-purple-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isManualSyncing ? 'animate-spin' : ''}`} />
                    <span>{pick('Sync Now', 'Synchroniser', '立即同步')}</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      signOut();
                    }}
                    className="h-9 px-3 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/30 hover:bg-rose-100 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                    <span>{pick('Sign Out', 'Déconnexion', '退出登录')}</span>
                  </button>
                </div>

                {/* Danger Zone: Delete Account & Erase Cloud Data */}
                <div className="pt-2 border-t border-rose-100 dark:border-rose-950/40">
                  <button
                    type="button"
                    data-testid="avatar-menu-delete-account"
                    onClick={() => {
                      setUserMenuOpen(false);
                      setShowDeleteAccountModal(true);
                    }}
                    className="w-full h-9 px-3 rounded-xl text-left text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{pick('Delete Account & Erase Cloud Data', 'Supprimer le compte et les données', '注销账户并清除云端数据')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Settings Menu Dropdown */}
          <div className="relative z-50" ref={settingsRef}>
            <button
              type="button"
              onClick={() => {
                setPortalError(null);
                setSettingsOpen(!settingsOpen);
                setUserMenuOpen(false);
                setPlanMenuOpen(false);
                setToolsMenuOpen(false);
                setWhyMenuOpen(false);
              }}
              className="hidden sm:flex relative w-10 h-10 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white items-center justify-center transition-colors cursor-pointer"
              aria-label={pick('Settings', 'Paramètres', '设置')}
              title={pick('Settings & Preferences', 'Paramètres et préférences', '设置与偏好')}
            >
              <Settings className="w-4 h-4 text-white" />
              {incomingInvitesCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-emerald-400 text-emerald-950 text-[9px] font-black flex items-center justify-center shadow-xs">
                  {incomingInvitesCount}
                </span>
              )}
            </button>

            {settingsOpen && (
              <div className="fixed left-3 right-3 top-[4.25rem] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 w-auto sm:w-80 max-h-[82vh] sm:max-h-[88vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-purple-100 dark:border-purple-900/60 py-2 pb-8 z-[70] animate-in fade-in slide-in-from-top-2 duration-150 overscroll-contain">
                <div className="px-3.5 py-1.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 z-10">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {pick('Preferences & Settings', 'Préférences et paramètres', '偏好与设置')}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {pick('Settings for GateReady.ca', 'Paramètres de GateReady.ca', 'GateReady.ca 应用设置')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    aria-label={pick('Close settings', 'Fermer les paramètres', '关闭设置')}
                    title={pick('Close', 'Fermer', '关闭')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Item 8: Account Row at Top of Settings */}
                <div className="p-3 border-b border-purple-100 dark:border-purple-900/40 bg-purple-50/70 dark:bg-purple-950/30">
                  {!user ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-purple-200 dark:bg-purple-900 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                          <UserIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-black text-slate-900 dark:text-white">
                            {pick("You're browsing as a guest", 'Mode invité actif', '当前以访客身份浏览')}
                          </p>
                          <p className="text-[10px] text-purple-700 dark:text-purple-300">
                            {getGuestCloudSyncExplanation(lang)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSettingsOpen(false);
                          setAccountSyncModalMode('signin');
                          if (onOpenAccountSync) {
                            onOpenAccountSync('signin');
                          } else {
                            setAccountSyncModalOpen(true);
                          }
                        }}
                        className="w-full h-8 px-3 rounded-lg bg-purple-600 hover:bg-purple-700 active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                      >
                        <Cloud className="w-3.5 h-3.5 text-purple-200" />
                        <span>{pick('Sign in / Create free account', 'Se connecter / Créer un compte', '登录 / 创建免费账户')}</span>
                      </button>

                      {hasPendingReferralCode && (
                        <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 flex items-center justify-between">
                          <span className="font-bold flex items-center gap-1">
                            <Gift className="w-3.5 h-3.5 text-fuchsia-500" />
                            <span>{pick('Referral Bonus Pending:', 'Prime de parrainage :', '待领取推荐奖励：')}</span>
                          </span>
                          <span className="font-black text-purple-700 dark:text-purple-300">
                            {pick('1 Mo Platinum', '1 mois Platinum', '1 个月 Platinum')}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {user.photoURL ? (
                            <img
                              src={user.photoURL}
                              alt=""
                              className="w-8 h-8 rounded-full border border-purple-300 shrink-0 object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                              {(user.displayName || user.email || 'U')[0].toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-black text-slate-900 dark:text-white truncate">
                              {user.displayName || pick('GateReady Traveler', 'Voyageur GateReady', 'GateReady 旅客')}
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              {user.email}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSettingsOpen(false);
                            signOut();
                          }}
                          className="h-7 px-2.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-[11px] font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
                        >
                          {pick('Sign out', 'Déconnexion', '退出登录')}
                        </button>
                      </div>

                      {isReferralPlatinumActive && (
                        <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-700 dark:text-purple-300 flex items-center justify-between">
                          <span className="font-bold flex items-center gap-1">
                            <Gift className="w-3.5 h-3.5 text-fuchsia-500" />
                            <span>{pick('Referral Platinum:', 'Parrainage Platinum :', '推荐赠 Platinum：')}</span>
                          </span>
                          <span className="font-mono font-black text-amber-600 dark:text-amber-400">
                            ⏳ {referralTimeLeftText}
                          </span>
                        </div>
                      )}

                      {isTrialActive && (
                        <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 flex items-center justify-between">
                          <span className="font-bold flex items-center gap-1">
                            <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>{pick('7-Day Account Trial:', 'Essai de 7 jours :', '7 天账户试用：')}</span>
                          </span>
                          <span className="font-mono font-black text-purple-700 dark:text-purple-300">
                            ⏳ {trialTimeLeftText}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* GateReady.ca Brand Blueprint Thumbnail Banner */}
                <div className="p-2.5 border-b border-slate-100 dark:border-slate-800">
                  <div className="relative rounded-xl overflow-hidden border border-purple-500/30 shadow-xs bg-slate-950">
                    <img 
                      src="/thumbnail.jpg" 
                      alt={pick('GateReady.ca Transit & Baggage Intel', 'GateReady.ca — Info transport et bagages', 'GateReady.ca 出行与行李智库')}
                      className="w-full h-24 object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent flex items-end p-2">
                      <span className="text-[10px] font-bold text-white tracking-wide flex items-center gap-1.5 drop-shadow-sm">
                        <Sparkles className="w-3 h-3 text-fuchsia-400" />
                        <span>{pick('GateReady.ca Transit Intel', 'GateReady.ca — Préparation au départ', 'GateReady.ca 登机打包智库')}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Travel Wallet Row in Settings */}
                {onOpenTour && (
                  <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-purple-600 text-white flex items-center justify-center shrink-0">
                        <Play className="w-3 h-3 fill-white ml-0.5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {pick('Product Tour', 'Visite guidée', '功能导览')}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {pick('How GateReady works & feature guide', 'Fonctionnement et guide des outils', '快速了解工作流程与核心工具')}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSettingsOpen(false);
                        onOpenTour();
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 transition-colors cursor-pointer"
                    >
                      {pick('Open', 'Ouvrir', '打开')}
                    </button>
                  </div>
                )}

                {/* Dedicated Cloud Sync Status Row in Settings */}
                <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Cloud className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {getCloudSyncLabel(lang)}
                      </p>
                      <p className={`text-[10px] font-bold truncate ${
                        cloudSyncStatus === 'synced' ? 'text-emerald-600 dark:text-emerald-400' :
                        cloudSyncStatus === 'syncing' ? 'text-purple-600 dark:text-purple-400' :
                        cloudSyncStatus === 'offline' ? 'text-rose-600 dark:text-rose-400' :
                        'text-slate-500 dark:text-slate-400'
                      }`}>
                        {getCloudSyncStatusLabel(cloudSyncStatus as CloudSyncStatusKey, lang)}
                      </p>
                    </div>
                  </div>
                  {user ? (
                    <button
                      type="button"
                      onClick={handleManualSync}
                      disabled={isManualSyncing}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 transition-colors cursor-pointer shrink-0 flex items-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${isManualSyncing ? 'animate-spin' : ''}`} />
                      <span>{pick('Sync', 'Synchroniser', '同步')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        setAccountSyncModalMode('signin');
                        if (onOpenAccountSync) onOpenAccountSync('signin');
                        else setAccountSyncModalOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white transition-colors cursor-pointer shrink-0"
                    >
                      {pick('Sign in', 'Connexion', '登录')}
                    </button>
                  )}
                </div>

                <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {pick('Travel Wallet & Loyalty', 'Portefeuille de voyage et fidélité', '旅行钱包与常旅客卡')}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {walletAccounts.length === 0 
                          ? pick('Frequent flyer, KTN, PNR codes', 'Numéros de fidélité, KTN, codes PNR', '常旅客号、KTN、PNR 预订码')
                          : isZh
                            ? `已保存 ${walletAccounts.length} 项 · ${user ? getCloudSyncLabel(lang) : getCloudSyncStatusLabel('guest', lang)}`
                            : `${walletAccounts.length} ${isFr ? `enregistré${walletAccounts.length > 1 ? 's' : ''}` : 'saved'} · ${user ? getCloudSyncLabel(lang) : getCloudSyncStatusLabel('guest', lang)}`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSettingsOpen(false);
                      openWalletModal();
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white transition-colors cursor-pointer"
                  >
                    {pick('Open', 'Ouvrir', '打开')}
                  </button>
                </div>

                {/* Subscription Row in Settings */}
                <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Crown className={`w-4 h-4 shrink-0 ${isPro ? 'fill-amber-400 text-amber-500' : 'text-purple-600 dark:text-purple-400'}`} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {isPro ? (
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                              {pick(
                                isMasterKey ? 'Master VIP Pass' : tier === 'PLATINUM' ? 'Gate Ready Platinum' : tier === 'GOLD' ? 'Gate Ready Gold' : 'Gate Ready Silver',
                                isMasterKey ? 'Laissez-passer VIP Maître' : tier === 'PLATINUM' ? 'GateReady Platinum' : tier === 'GOLD' ? 'GateReady Gold' : 'GateReady Silver',
                                isMasterKey ? '至尊 VIP 通行证' : tier === 'PLATINUM' ? 'GateReady Platinum' : tier === 'GOLD' ? 'GateReady Gold' : 'GateReady Silver'
                              )}
                            </p>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 dark:text-purple-200 bg-purple-100 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800/60 px-2.5 py-0.5 rounded-full">
                              {pick('Free Plan', 'Forfait Free', 'Free 免费版')}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {pick(
                            tier === 'PLATINUM' || isMasterKey
                              ? 'Unlimited travelers, bags & trips · Family sharing'
                              : tier === 'GOLD'
                              ? `Up to 2 travelers · Unlimited bags & trips · ${getCloudSyncLabel(lang)}`
                              : tier === 'SILVER'
                              ? '1 traveler · Unlimited bags · 2 active trips'
                              : '1 traveler · Up to 2 bags · 1 active trip',
                            tier === 'PLATINUM' || isMasterKey
                              ? 'Voyageurs, bagages et voyages illimités · Partage familial'
                              : tier === 'GOLD'
                              ? `Jusqu’à 2 voyageurs · Bagages et voyages illimités · ${getCloudSyncLabel(lang)}`
                              : tier === 'SILVER'
                              ? '1 voyageur · Bagages illimités · 2 voyages actifs'
                              : '1 voyageur · Max 2 bagages · 1 voyage actif',
                            tier === 'PLATINUM' || isMasterKey
                              ? '旅客、行李与行程均不限 · 家庭成员共享'
                              : tier === 'GOLD'
                              ? `最多 2 位旅客 · 行李与行程不限 · ${getCloudSyncLabel(lang)}`
                              : tier === 'SILVER'
                              ? '1 位旅客 · 行李件数不限 · 2 个进行中行程'
                              : '1 位旅客 · 最多 2 件行李 · 1 个进行中行程'
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                      {canShowPlansOrUpgrade && (
                        <button
                          type="button"
                          onClick={() => {
                            setSettingsOpen(false);
                            openPlansOrUpgrade();
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer bg-purple-600 hover:bg-purple-700 text-white shrink-0"
                        >
                          {isPaidUpgradable ? pick('Upgrade', 'Mettre à niveau', '升级方案') : pick('Plans', 'Forfaits', '查看方案')}
                        </button>
                      )}
                      {canManageStripePortal && (
                        <button
                          type="button"
                          disabled={portalLoading}
                          onClick={openManageSubscription}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white shrink-0"
                        >
                          {portalLoading
                            ? pick('Opening...', 'Ouverture...', '正在打开…')
                            : pick('Manage subscription', 'Gérer l’abonnement', '管理订阅')}
                        </button>
                      )}
                    </div>
                  </div>
                  {portalError && (
                    <p className="text-[10px] text-rose-600 dark:text-rose-400 leading-snug">
                      {portalError}
                    </p>
                  )}
                </div>

                {/* Manual Pro License Key Entry (Backup / Testing) */}
                <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Key className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {pick('Silver+ License Key', 'Clé de licence Silver+', 'Silver+ 授权密钥')}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {manualLicenseKey
                            ? pick(`Active: ${manualLicenseKey}`, `Active : ${manualLicenseKey}`, `已激活：${manualLicenseKey}`)
                            : pick('Redeem a Silver+ key', 'Utiliser une clé Silver+', '兑换 Silver+ 密钥')}
                        </p>
                      </div>
                    </div>

                    {manualLicenseKey ? (
                      <button
                        onClick={() => {
                          removeLicenseKey();
                          setLicenseFeedback({
                            type: 'success',
                            message: pick('License key removed.', 'Clé de licence retirée.', '授权密钥已移除。')
                          });
                        }}
                        className="text-[10px] font-bold text-rose-500 hover:text-rose-600 hover:underline cursor-pointer"
                      >
                        {pick('Remove', 'Retirer', '移除')}
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setShowLicenseField(!showLicenseField);
                          setLicenseFeedback(null);
                        }}
                        className="text-[10px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                      >
                        {showLicenseField ? pick('Cancel', 'Annuler', '取消') : pick('Enter Key', 'Saisir une clé', '输入密钥')}
                      </button>
                    )}
                  </div>

                  {/* Active license state badge */}
                  {manualLicenseKey && (
                    <div className="mt-2 p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between text-[11px] text-emerald-800 dark:text-emerald-200">
                      <div className="min-w-0 pr-2">
                        <span className="flex items-center gap-1.5 font-bold truncate">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{pick('Key:', 'Clé :', '密钥：')} {manualLicenseKey}</span>
                        </span>
                        {subscriptionExpiresAt && !isMasterKey && (
                          <span className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 ml-5 block">
                            {pick('Expires:', 'Expire le :', '到期时间：')} {new Date(subscriptionExpiresAt).toLocaleDateString(isZh ? 'zh-CN' : isFr ? 'fr-CA' : undefined)}
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-200 dark:bg-emerald-900 text-emerald-950 dark:text-emerald-100 px-1.5 py-0.5 rounded-md shrink-0">
                        {pick(
                          isMasterKey ? 'Master VIP' : tier === 'PLATINUM' ? 'Platinum' : tier === 'GOLD' ? 'Gold' : 'Silver 1-Month',
                          isMasterKey ? 'VIP Maître' : tier === 'PLATINUM' ? 'Platinum' : tier === 'GOLD' ? 'Gold' : 'Silver 1 mois',
                          isMasterKey ? '至尊 VIP' : tier === 'PLATINUM' ? 'Platinum' : tier === 'GOLD' ? 'Gold' : 'Silver 1 个月'
                        )}
                      </span>
                    </div>
                  )}

                  {/* License Entry Form */}
                  {!manualLicenseKey && showLicenseField && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const res = applyLicenseKey(licenseInput);
                        if (res.success) {
                          setLicenseFeedback({ type: 'success', message: res.message });
                          setLicenseInput('');
                          setShowLicenseField(false);
                        } else {
                          setLicenseFeedback({ type: 'error', message: res.message });
                        }
                      }}
                      className="mt-2.5 space-y-2"
                    >
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          required
                          autoFocus
                          value={licenseInput}
                          onChange={(e) => {
                            setLicenseInput(e.target.value);
                            setLicenseFeedback(null);
                          }}
                          placeholder={pick('Enter license key', 'Saisir la clé de licence', '输入授权密钥')}
                          className="flex-1 h-8 px-2.5 text-xs uppercase tracking-wider font-bold rounded-lg border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                        />
                        <button
                          type="submit"
                          className="h-8 px-3 rounded-lg bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-xs shadow-xs cursor-pointer transition-all"
                        >
                          {pick('Apply', 'Appliquer', '应用')}
                        </button>
                      </div>
                    </form>
                  )}

                  {licenseFeedback && (
                    <div
                      className={`mt-2 p-2 rounded-xl text-[10px] leading-tight font-medium ${
                        licenseFeedback.type === 'success'
                          ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                      }`}
                    >
                      {licenseFeedback.message}
                    </div>
                  )}
                </div>

                {/* Weight Unit Switch */}
                <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <div>
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {pick('Weight Unit', 'Unité de poids', '重量单位')}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {pick(
                          `Currently: ${weightUnit === 'LBS' ? 'Pounds (lbs)' : 'Kilograms (kg)'}`,
                          `Actuel : ${weightUnit === 'LBS' ? 'Livres (lb)' : 'Kilogrammes (kg)'}`,
                          `当前：${weightUnit === 'LBS' ? '磅 (lb)' : '千克 (kg)'}`
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={toggleWeightUnit}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors cursor-pointer"
                  >
                    {pick(
                      weightUnit === 'LBS' ? 'Switch to KG' : 'Switch to LBS',
                      weightUnit === 'LBS' ? 'Passer en kg' : 'Passer en lb',
                      weightUnit === 'LBS' ? '切换为 kg' : '切换为 lb'
                    )}
                  </button>
                </div>

                {/* Temperature Unit Switch (°F / °C) */}
                <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <div>
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {pick('Temperature Unit', 'Unité de température', '温度单位')}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {pick(
                          `Currently: ${tempUnit === 'F' ? 'Fahrenheit (°F)' : 'Celsius (°C)'}`,
                          `Actuel : ${tempUnit === 'F' ? 'Fahrenheit (°F)' : 'Celsius (°C)'}`,
                          `当前：${tempUnit === 'F' ? '华氏度 (°F)' : '摄氏度 (°C)'}`
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={toggleTempUnit}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors cursor-pointer"
                  >
                    {pick(
                      tempUnit === 'F' ? 'Switch to °C' : 'Switch to °F',
                      tempUnit === 'F' ? 'Passer en °C' : 'Passer en °F',
                      tempUnit === 'F' ? '切换为 °C' : '切换为 °F'
                    )}
                  </button>
                </div>

                {/* Dark Mode Switch */}
                <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    {isDarkMode ? (
                      <Moon className="w-4 h-4 text-purple-400" />
                    ) : (
                      <Sun className="w-4 h-4 text-amber-500" />
                    )}
                    <div>
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {pick('Appearance', 'Apparence', '界面外观')}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {pick(isDarkMode ? 'Dark theme' : 'Light theme', isDarkMode ? 'Thème sombre' : 'Thème clair', isDarkMode ? '深色模式' : '浅色模式')}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setDarkMode(!isDarkMode)}
                    className="w-10 h-6 rounded-full bg-slate-200 dark:bg-purple-600 p-0.5 flex items-center transition-colors cursor-pointer"
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                        isDarkMode ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Refer a Friend / Free Month in Settings */}
                {onOpenReferral && (
                  <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Gift className="w-4 h-4 text-fuchsia-500" />
                      <div>
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {pick('Refer a Friend', 'Parrainer un ami', '推荐好友')}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {pick('Get 1 Month Platinum Free', 'Obtenez 1 mois Platinum gratuit', '双方各获 1 个月免费 Platinum')}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenReferral();
                        setSettingsOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-fuchsia-50 dark:bg-fuchsia-950/60 text-fuchsia-600 dark:text-fuchsia-300 hover:bg-fuchsia-100 dark:hover:bg-fuchsia-900 transition-colors cursor-pointer border border-fuchsia-200 dark:border-fuchsia-800/40"
                    >
                      {pick('Invite & Earn', 'Inviter', '邀请领取')}
                    </button>
                  </div>
                )}

                {/* Family & Companion Sync in Settings */}
                <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <div>
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span>{pick('Companions & Family', 'Compagnons et famille', '同行旅伴与家人')}</span>
                        {incomingInvitesCount > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-emerald-500 text-white">
                            {incomingInvitesCount}
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {pick('Manage invites & shared trips', 'Invitations et voyages partagés', '管理共享邀请与同行行程')}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      setCompanionsModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors cursor-pointer border border-purple-200 dark:border-purple-800/40"
                  >
                    {pick('Manage', 'Gérer', '管理')}
                  </button>
                </div>

                {/* Onboarding Guide in Settings */}
                {onOpenOnboarding && (
                  <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <div>
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {pick('Onboarding Guide', 'Guide de démarrage', '新手引导')}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {pick('Interactive 5-step walkthrough', 'Visite interactive en 5 étapes', '5 步交互式入门引导')}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenOnboarding();
                        setSettingsOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors cursor-pointer border border-purple-200 dark:border-purple-800/40"
                    >
                      {pick('Restart Tour', 'Relancer', '重新开始')}
                    </button>
                  </div>
                )}

                {/* Product & Navigation (Crucial for mobile viewports <1280px) */}
                <div className="py-1 border-b border-slate-100 dark:border-slate-800">
                  <div className="px-3.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {pick('Product & Navigation', 'Produit et navigation', '功能与导航')}
                  </div>
                  {onOpenDashboard && (
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        onOpenDashboard();
                      }}
                      className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <LayoutDashboard className="w-3.5 h-3.5 text-amber-500" />
                        {pick('Travel Dashboard', 'Tableau de bord', '行程工作台')}
                      </span>
                      <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                        {pick('Home Base', 'Accueil', '主页')}
                      </span>
                    </button>
                  )}
                  {canShowPlansOrUpgrade && (
                    <a
                      href={lPath('/pricing')}
                      onClick={() => setSettingsOpen(false)}
                      className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <CreditCard className="w-3.5 h-3.5 text-emerald-500" />
                        {isPaidUpgradable
                          ? pick('Upgrade Plan', 'Mettre à niveau le forfait', '升级方案')
                          : pick('Pricing & Plans', 'Tarifs et forfaits', '方案与定价')}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        {pick('from CA$1.99', 'dès 1,99 $ CA', 'CA$1.99 起')}
                      </span>
                    </a>
                  )}
                  <a
                    href={lPath('/how-it-works')}
                    onClick={() => setSettingsOpen(false)}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      {pick('How It Works', 'Comment ça fonctionne', '工作原理')}
                    </span>
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                      {pick('5 Steps', '5 étapes', '5 个步骤')}
                    </span>
                  </a>
                  <a
                    href={lPath('/faq')}
                    onClick={() => setSettingsOpen(false)}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                      {pick('Frequently Asked Questions', 'Foire aux questions', '常见问题解答')}
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">{pick('FAQ', 'FAQ', '问答')}</span>
                  </a>
                </div>

                {/* Travel Guides & Public Directory Tools */}
                <div className="py-1 border-b border-slate-100 dark:border-slate-800">
                  <div className="px-3.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {pick('Travel Guides & Tools', 'Guides et outils de voyage', '出行指南与实用工具')}
                  </div>
                  <a
                    href={lPath('/airlines/')}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Plane className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      {pick(`${ACTIVE_AIRLINE_COUNT} Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived)`, `${ACTIVE_AIRLINE_COUNT} compagnies (+${ARCHIVED_AIRLINE_COUNT} archivée)`, `${ACTIVE_AIRLINE_COUNT} 家航司 (+${ARCHIVED_AIRLINE_COUNT} 归档)`)}
                    </span>
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                      {pick('Browse', 'Parcourir', '浏览')}
                    </span>
                  </a>
                  <a
                    href={lPath('/baggage-fee-calculator/')}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Scale className="w-3.5 h-3.5 text-amber-500" />
                      {pick('Baggage Fee Calculator', 'Calculateur de frais de bagages', '行李费用计算器')}
                    </span>
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                      {pick('Calc', 'Calculer', '计算')}
                    </span>
                  </a>
                  <a
                    href={lPath('/tare-weight')}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Luggage className="w-3.5 h-3.5 text-indigo-500" />
                      {pick('Tare Weight Luggage Guide', 'Guide du poids à vide (tare)', '行李箱自重（皮重）指南')}
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">{pick('Guide', 'Guide', '指南')}</span>
                  </a>
                  <a
                    href={lPath('/entry-requirements')}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                      {pick('Official Entry Requirements', 'Conditions d’entrée officielles', '官方入境签证要求')}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      {pick('Gov Info', 'Officiel', '官方指引')}
                    </span>
                  </a>
                  <a
                    href={lPath('/contact')}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      {pick('Contact Support', 'Soutien / Contact', '联系支持团队')}
                    </span>
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                      {pick('Support', 'Soutien', '支持')}
                    </span>
                  </a>
                </div>

                {/* Batch Actions for Current Trip */}
                {currentTrip && (
                  <div className="py-1 border-b border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => {
                        markAllPacked(currentTrip.id);
                        setSettingsOpen(false);
                      }}
                      className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{pick('Mark All Items Packed', 'Tout marquer emballé', '全部标记为已打包')}</span>
                    </button>
                    <button
                      onClick={() => {
                        resetAllPacked(currentTrip.id);
                        setSettingsOpen(false);
                      }}
                      className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                      <span>{pick('Uncheck All Items', 'Tout décocher', '全部取消勾选')}</span>
                    </button>
                  </div>
                )}

                {/* Delete Current Trip: owner-only, disabled or hidden if no current trip, uses custom modal */}
                {currentTrip && (!currentTrip.ownerUid || !user || currentTrip.ownerUid === user.uid) && (
                  <div className="p-1.5">
                    <button
                      type="button"
                      disabled={!currentTrip}
                      onClick={() => {
                        if (currentTrip) {
                          setTripToDeleteFromSettings(currentTrip);
                          setSettingsOpen(false);
                        }
                      }}
                      className={`w-full px-3 py-1.5 rounded-lg text-left text-xs font-medium flex items-center gap-2 transition-colors ${
                        currentTrip
                          ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer'
                          : 'text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
                      }`}
                      title={currentTrip ? pick(`Delete ${currentTrip.name}`, `Supprimer ${currentTrip.name}`, `删除 ${currentTrip.name}`) : pick('No active trip to delete', 'Aucun voyage actif', '暂无可删除的当前行程')}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      <span>{pick('Delete Current Trip', 'Supprimer ce voyage', '删除当前行程')}</span>
                    </button>
                  </div>
                )}

                {/* Danger Zone: Delete Account for signed-in users */}
                {user && (
                  <div className="p-1.5 border-t border-rose-100 dark:border-rose-950/40">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDeleteAccountModal(true);
                        setSettingsOpen(false);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg text-left text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center gap-2 transition-colors cursor-pointer"
                      title={pick(
                        'Permanently delete account and erase all cloud data',
                        'Supprimer définitivement le compte et effacer les données infonuagiques',
                        '永久注销账户并清除所有云端数据'
                      )}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      <span>{pick('Delete Account & Erase Cloud Data', 'Supprimer le compte et les données', '注销账户并清除云端数据')}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Hamburger Menu Toggle Button (visible ONLY below xl) */}
          <button
            type="button"
            onClick={() => {
              setPortalError(null);
              setMobileMenuOpen(!mobileMenuOpen);
              setSettingsOpen(false);
              setUserMenuOpen(false);
            }}
            className="relative xl:hidden w-8 sm:w-10 h-8 sm:h-10 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 active:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 ml-0.5"
            aria-label={mobileMenuOpen ? pick('Close navigation menu', 'Fermer le menu', '关闭导航菜单') : pick('Open navigation menu', 'Ouvrir le menu', '打开导航菜单')}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-white" />
            ) : (
              <Menu className="w-5 h-5 text-white" />
            )}
            {incomingInvitesCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-emerald-400 text-emerald-950 text-[9px] font-black flex items-center justify-center shadow-xs">
                {incomingInvitesCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Sub-Header: Dedicated, uncrowded secondary badge row (<lg viewports) */}
      {(isTrialActive || isReferralPlatinumActive || hasPendingReferralCode) && (
        <div className="lg:hidden w-full bg-purple-950/95 border-t border-purple-800/40 px-3 py-1.5 flex items-center justify-between gap-2 z-10 relative">
          <div className="flex items-center gap-1.5 min-w-0">
            {isReferralPlatinumActive ? (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-black bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 text-white px-2.5 py-1 rounded-full shadow-xs border border-fuchsia-300/40 min-h-[32px]"
              >
                <Gift className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="truncate">{pick('Referral Platinum', 'Parrainage Platinum', '推荐赠 Platinum')} · {referralTimeLeftText}</span>
              </span>
            ) : isTrialActive ? (
              <span
                className="inline-flex items-center gap-1.5 text-[11px] font-black bg-gradient-to-r from-amber-500 via-amber-600 to-purple-600 text-white px-2.5 py-1 rounded-full shadow-xs border border-amber-300/40 min-h-[32px]"
              >
                <Crown className="w-3.5 h-3.5 fill-amber-200 text-amber-200 shrink-0" />
                <span className="truncate">{pick('Platinum Trial', 'Essai Platinum', 'Platinum 试用')} · {trialTimeLeftText}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAccountSyncModalMode('signup');
                  if (onOpenAccountSync) onOpenAccountSync('signup');
                  else setAccountSyncModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 text-[11px] font-black bg-gradient-to-r from-amber-500 via-fuchsia-600 to-purple-600 text-white px-2.5 py-1 rounded-full shadow-xs border border-amber-300/50 cursor-pointer min-h-[32px]"
              >
                <Gift className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                <span className="truncate">{pick('Claim 1-Mo Platinum', 'Réclamer 1 mois Platinum', '领取 1 个月 Platinum')}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Cross-Device Universal Account Sync Modal */}
      <AccountSyncModal
        isOpen={accountSyncModalOpen}
        onClose={() => setAccountSyncModalOpen(false)}
        initialMode={accountSyncModalMode}
        origin="header"
      />

      {/* Family & Companion Sync Modal */}
      <CompanionsModal
        isOpen={companionsModalOpen}
        onClose={() => setCompanionsModalOpen(false)}
        onOpenSharedTrip={(tripId, ownerUid) => {
          // On dashboard/app views, CompanionsModal dispatches gateready:open-shared-trip directly;
          // only redirect when triggered from standalone marketing pages without PackingAppContent mounted.
          if (!onOpenDashboard && typeof window !== 'undefined') {
            window.location.href = `${lPath('/dashboard/')}?trip=${encodeURIComponent(tripId)}&owner=${encodeURIComponent(ownerUid)}`;
          }
        }}
      />

      {/* Settings Delete Trip Confirmation Modal */}
      {tripToDeleteFromSettings && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-150 min-h-screen cursor-pointer"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTripToDeleteFromSettings(null);
          }}
        >
          <div 
            className="w-full max-w-md my-auto bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-rose-200 dark:border-rose-900/60 animate-in zoom-in-95 duration-150 relative z-[100000] cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-200 dark:border-rose-900/40">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {pick('Delete Trip?', 'Supprimer ce voyage ?', '确定删除此行程？')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {tripToDeleteFromSettings.name}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-6 bg-rose-50/60 dark:bg-rose-950/20 p-3.5 rounded-2xl border border-rose-100 dark:border-rose-900/40">
              {(() => {
                const allDeleteItems = tripToDeleteFromSettings.bags.flatMap((b) => b.items || []);
                const packedDeleteCount = allDeleteItems.filter((i) => i.isPacked).length;
                return isZh ? (
                  <>
                    确定要删除此行程吗？该行程中的全部 <strong>{tripToDeleteFromSettings.bags.length} 件行李</strong>、<strong>{packedDeleteCount} 件已打包物品</strong>（共 {allDeleteItems.length} 件）及出发提醒设置都将被永久清除，无法撤销。
                  </>
                ) : isFr ? (
                  <>
                    Voulez-vous vraiment supprimer ce voyage ? L’ensemble des <strong>{tripToDeleteFromSettings.bags.length} {tripToDeleteFromSettings.bags.length === 1 ? 'bagage' : 'bagages'}</strong>, <strong>{packedDeleteCount} {packedDeleteCount <= 1 ? 'article emballé' : 'articles emballés'}</strong> ({allDeleteItems.length} au total) et les rappels de départ de ce voyage seront supprimés définitivement. Cette action est irréversible.
                  </>
                ) : (
                  <>
                    Are you sure you want to delete this trip? All <strong>{tripToDeleteFromSettings.bags.length} {tripToDeleteFromSettings.bags.length === 1 ? 'bag' : 'bags'}</strong>, <strong>{packedDeleteCount} {packedDeleteCount === 1 ? 'packed item' : 'packed items'}</strong> ({allDeleteItems.length} total), and departure schedule settings for this trip will be permanently removed. This action cannot be undone.
                  </>
                );
              })()}
            </p>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTripToDeleteFromSettings(null)}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {pick('Keep Trip', 'Conserver', '保留行程')}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTrip(tripToDeleteFromSettings.id);
                  setTripToDeleteFromSettings(null);
                  setSettingsOpen(false);
                }}
                className="h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-rose-600/30 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{pick('Yes, Delete Trip', 'Oui, supprimer', '确认删除')}</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Delete Account Confirmation Modal */}
      {showDeleteAccountModal && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150 min-h-screen cursor-pointer"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeletingAccount) {
              setShowDeleteAccountModal(false);
              setDeleteRequiresReauth(false);
              setDeleteReauthPassword('');
              setDeleteAccountError(null);
            }
          }}
        >
          <div 
            className="w-full max-w-md my-auto bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-rose-200 dark:border-rose-900/60 animate-in zoom-in-95 duration-150 relative z-[100000] cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-200 dark:border-rose-900/40">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {pick('Permanently Delete Account?', 'Supprimer définitivement le compte ?', '确认永久注销账户？')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 text-xs text-rose-900 dark:text-rose-200 space-y-2 mb-5">
              <p className="font-bold">
                {pick('Warning: This action is permanent and cannot be undone.', 'Attention : cette action est irréversible.', '警告：此操作为永久性操作且无法撤销。')}
              </p>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-rose-800 dark:text-rose-300">
                <li>{pick('All trips and luggage checklists in Cloud Firestore will be permanently erased.', 'Tous vos voyages et listes de vérification seront effacés du nuage.', '云端保存的所有行程和行李清单将被永久清除。')}</li>
                <li>{pick('Your user account profile will be permanently deleted.', 'Votre profil de compte utilisateur sera supprimé définitivement.', '您的账户个人资料将被永久删除。')}</li>
                <li>{pick('You will be immediately signed out on this device.', 'Vous serez immédiatement déconnecté sur cet appareil.', '您在此设备上将立即退出登录。')}</li>
              </ul>
            </div>

            {deleteRequiresReauth && (() => {
              const providers = getCurrentUserAuthProviders();
              const hasPasswordProvider = providers.includes('password');
              const hasGoogleProvider = providers.includes('google.com');
              const hasGithubProvider = providers.includes('github.com');
              return (
                <div className="p-3.5 mb-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2.5">
                  <p className="text-xs font-bold text-amber-950 dark:text-amber-200">
                    {pick('Confirm your identity to finish deleting your account', 'Confirmez votre identité pour terminer la suppression', '请验证身份以完成账户注销')}
                  </p>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                    {hasPasswordProvider
                      ? pick(
                          'For your security, please enter your current password below to complete deletion.',
                          'Pour des raisons de sécurité, entrez votre mot de passe actuel ci-dessous puis confirmez.',
                          '为了您的账户安全，请在下方输入当前密码后确认注销。'
                        )
                      : pick(
                          `For your security, click the button below to re-verify via ${hasGoogleProvider ? 'Google' : hasGithubProvider ? 'GitHub' : 'your sign-in provider'} and finish deleting your account.`,
                          `Pour des raisons de sécurité, revalidez votre session ${hasGoogleProvider ? 'Google' : hasGithubProvider ? 'GitHub' : ''} lorsque vous cliquerez sur le bouton de confirmation.`,
                          `为了您的账户安全，点击下方按钮通过 ${hasGoogleProvider ? 'Google' : hasGithubProvider ? 'GitHub' : '登录方式'} 重新验证后即可完成注销。`
                        )}
                  </p>
                  {hasPasswordProvider && (
                    <input
                      type="password"
                      value={deleteReauthPassword}
                      onChange={(e) => setDeleteReauthPassword(e.target.value)}
                      placeholder={pick('Current password', 'Mot de passe actuel', '当前密码')}
                      autoFocus
                      className="w-full h-10 px-3 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  )}
                </div>
              );
            })()}

            {deleteAccountError && (
              <div className="p-3 mb-4 rounded-xl bg-rose-100 dark:bg-rose-950 border border-rose-300 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                {deleteAccountError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeletingAccount}
                onClick={() => {
                  setShowDeleteAccountModal(false);
                  setDeleteRequiresReauth(false);
                  setDeleteReauthPassword('');
                  setDeleteAccountError(null);
                }}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                {pick('Cancel', 'Annuler', '取消')}
              </button>
              <button
                type="button"
                disabled={isDeletingAccount}
                onClick={async () => {
                  if (!user) return;
                  setIsDeletingAccount(true);
                  setDeleteAccountError(null);
                  try {
                    const uid = user.uid;
                    let reauthenticatedNow = false;
                    if (deleteRequiresReauth) {
                      await reauthenticate(deleteReauthPassword);
                      reauthenticatedNow = true;
                    }
                    await deleteUserAccountAndData(uid, { recentlyReauthenticated: reauthenticatedNow });
                    clearAllTripsLocalAndState();
                    clearAccountScopedStorage({
                      uidToPurge: uid,
                      clearGuestWallet: true,
                      clearPendingReferralAttribution: true
                    });
                    await signOut();
                    setDeleteRequiresReauth(false);
                    setDeleteReauthPassword('');
                    setShowDeleteAccountModal(false);
                  } catch (err: any) {
                    console.error('Account deletion error:', err);
                    const isRecentLogin = err?.code === 'auth/requires-recent-login';
                    if (isRecentLogin) {
                      setDeleteRequiresReauth(true);
                      setDeleteAccountError(null);
                    } else {
                      setDeleteAccountError(
                        err?.message || pick(
                          'Failed to delete account. Server deletion could not be completed.',
                          'Échec de la suppression du compte.',
                          '账户注销失败，未能完成服务器端删除。'
                        )
                      );
                    }
                  } finally {
                    setIsDeletingAccount(false);
                  }
                }}
                className="h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-rose-600/30 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>
                  {isDeletingAccount
                    ? pick('Deleting Account...', 'Suppression en cours…', '正在注销…')
                    : deleteRequiresReauth
                      ? pick('Verify & Delete Account', 'Confirmer et supprimer', '验证并注销账户')
                      : pick('Permanently Delete Account', 'Supprimer définitivement', '永久注销账户')}
                </span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Mobile Hamburger Drawer Navigation Portal (visible ONLY below xl) */}
      {mobileMenuOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[99990] xl:hidden flex justify-end animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label={pick('Mobile Navigation and Settings', 'Navigation mobile et paramètres', '移动端导航与设置')}
        >
          {/* Dark Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-[340px] sm:max-w-sm h-full bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl flex flex-col z-10 overflow-hidden animate-in slide-in-from-right duration-250 border-l border-purple-100 dark:border-purple-900/60">
            {/* Drawer Header */}
            <div className="p-4 border-b border-purple-100 dark:border-purple-900/60 bg-gradient-to-r from-purple-700 via-purple-600 to-indigo-700 text-white flex items-center justify-between gap-3 shrink-0 shadow-xs">
              <a
                href={lPath('/')}
                aria-label={pick('GateReady – Return to homepage', 'GateReady – Retour à l’accueil', 'GateReady – 返回首页')}
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  if (onGoHome && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onGoHome();
                  }
                }}
                className="flex items-center gap-2.5 min-w-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-950/80 border border-purple-300/40 flex items-center justify-center text-white shrink-0 shadow-xs">
                  <Luggage className="w-4 h-4 text-purple-200" />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-sm tracking-tight text-white flex items-center">
                    <span>Gate<span className="text-fuchsia-300">Ready</span>.ca</span>
                  </div>
                  <span className="text-[10px] text-purple-200/90 font-medium truncate block">
                    {pick('Travel Navigation & Settings', 'Navigation et paramètres', '出行导航与偏好设置')}
                  </span>
                </div>
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 active:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label={pick('Close menu', 'Fermer le menu', '关闭菜单')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 overscroll-contain">
              {/* Language switcher inside drawer */}
              <LanguageSwitcher variant="mobile" />

              {/* 1. Account & Subscription Card */}
              <div className="rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/50 p-3.5 space-y-3">
                {user || (authLoading && cachedUser) ? (
                  <>
                    <div className="flex items-center gap-3">
                      {(user?.photoURL || cachedUser?.photoURL) ? (
                        <img
                          src={user?.photoURL || cachedUser?.photoURL || ''}
                          alt=""
                          className="w-10 h-10 rounded-full border-2 border-emerald-400 object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
                          {((user?.displayName || cachedUser?.displayName || user?.email || cachedUser?.email || 'U')[0]).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-xs font-black text-slate-900 dark:text-white truncate">
                            {user?.displayName || cachedUser?.displayName || pick('GateReady Traveler', 'Voyageur GateReady', 'GateReady 旅客')}
                          </p>
                          <span className="text-[9px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-1.5 py-0.2 rounded-md shrink-0">
                            {isResolvingTier ? '…' : isMasterKey ? pick('VIP Master', 'VIP Maître', 'VIP 尊享通行证') : tier}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {user?.email || cachedUser?.email}
                        </p>
                        {user ? (
                          user.emailVerified ? (
                            <span className="inline-flex items-center gap-1 mt-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                              <CheckCircle className="w-3 h-3 text-emerald-500" />
                              <span>{pick('Verified', 'Courriel vérifié', '邮箱已验证')}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 mt-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                              <span>{pick('Email unverified', 'Courriel non vérifié', '邮箱未验证')}</span>
                            </span>
                          )
                        ) : null}
                      </div>
                    </div>

                    {/* Trial / Referral timer if active */}
                    {isReferralPlatinumActive && (
                      <div className="p-2 rounded-xl bg-fuchsia-50 dark:bg-fuchsia-950/40 border border-fuchsia-200 dark:border-fuchsia-800 text-[11px] text-fuchsia-800 dark:text-fuchsia-300 flex items-center justify-between">
                        <span className="font-bold flex items-center gap-1">
                          <Gift className="w-3.5 h-3.5 text-fuchsia-500" />
                          <span>{pick('Referral Platinum:', 'Parrainage Platinum :', '推荐赠 Platinum：')}</span>
                        </span>
                        <span className="font-mono font-black text-amber-600 dark:text-amber-400">
                          {referralTimeLeftText}
                        </span>
                      </div>
                    )}
                    {isTrialActive && (
                      <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 flex items-center justify-between">
                        <span className="font-bold flex items-center gap-1">
                          <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span>{pick('Platinum Trial:', 'Essai Platinum :', 'Platinum 试用：')}</span>
                        </span>
                        <span className="font-mono font-black text-purple-700 dark:text-purple-300">
                          {trialTimeLeftText}
                        </span>
                      </div>
                    )}

                    {/* Sync status & actions */}
                    <div className="pt-2 border-t border-purple-200/50 dark:border-purple-900/50 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleManualSync}
                        disabled={isManualSyncing}
                        className="flex-1 h-8 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-purple-900 dark:text-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isManualSyncing ? 'animate-spin' : ''}`} />
                        <span>{pick('Sync Now', 'Synchroniser', '立即同步')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          signOut();
                        }}
                        className="h-8 px-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                      >
                        <LogOut className="w-3.5 h-3.5 text-rose-500" />
                        <span>{pick('Sign Out', 'Déconnexion', '退出登录')}</span>
                      </button>
                    </div>

                    {canManageStripePortal && (
                      <button
                        type="button"
                        disabled={portalLoading}
                        onClick={openManageSubscription}
                        className="w-full h-8.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>
                          {portalLoading
                            ? pick('Opening...', 'Ouverture...', '正在打开…')
                            : pick('Manage subscription', 'Gérer l’abonnement', '管理订阅')}
                        </span>
                      </button>
                    )}

                    {portalError && (
                      <p className="text-[10px] text-rose-600 dark:text-rose-400 leading-snug">
                        {portalError}
                      </p>
                    )}

                    {canShowPlansOrUpgrade && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          openPlansOrUpgrade();
                        }}
                        className="w-full h-8.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all cursor-pointer"
                      >
                        <Crown className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                        <span>
                          {isPaidUpgradable
                            ? pick('Upgrade Plan', 'Mettre à niveau le forfait', '升级方案')
                            : pick('Plans (from CA$1.99/mo)', 'Voir les forfaits (dès 1,99 $ CA/mois)', '查看方案（CA$1.99/月起）')}
                        </span>
                      </button>
                    )}
                  </>
                ) : authLoading ? (
                  <div className="space-y-2.5 py-2 animate-pulse" aria-busy="true">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-purple-200/70 dark:bg-purple-800/50 shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <div className="h-3 w-28 rounded bg-purple-200/70 dark:bg-purple-800/50" />
                        <div className="h-2.5 w-36 rounded bg-purple-200/50 dark:bg-purple-800/40" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-purple-200 dark:bg-purple-900 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 font-bold text-xs">
                          <UserIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-black text-slate-900 dark:text-white">
                            {pick("You're browsing as a guest", 'Mode invité actif', '当前为访客模式')}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">
                            {getGuestCloudSyncExplanation(lang)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setAccountSyncModalMode('signup');
                          if (onOpenAccountSync) onOpenAccountSync('signup');
                          else setAccountSyncModalOpen(true);
                        }}
                        className="w-full h-9 px-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:brightness-105 active:scale-98 text-purple-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-amber-400/25 transition-all cursor-pointer"
                        title={pick('Log in or create your free account (includes 7-day Platinum trial)', 'Connexion ou création de compte gratuit (inclut 7 jours Platinum)', '登录或创建免费账户（含 7 天 Platinum 试用）')}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-purple-900 shrink-0" />
                        <span>{pick('Log In / Create Account', 'Se connecter / Créer un compte', '登录 / 创建账户')}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        if (!hasReachedValueMoment() && typeof window !== 'undefined') {
                          window.location.href = lPath('/pricing');
                          return;
                        }
                        openPaywall(undefined, { userInitiated: true, context: 'plans' });
                      }}
                      className="w-full h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span>{pick('View All Plans & Pricing', 'Voir tous les forfaits et tarifs', '查看全部方案与定价')}</span>
                    </button>
                  </>
                )}
              </div>

              {/* 2. Primary Navigation: Dashboard & Create Trip */}
              <div className="space-y-1.5">
                {onOpenDashboard && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenDashboard();
                    }}
                    className={`w-full p-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      currentView === 'dashboard'
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/60 hover:bg-purple-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <LayoutDashboard className={`w-4 h-4 ${currentView === 'dashboard' ? 'text-amber-300' : 'text-purple-600 dark:text-purple-400'}`} />
                      <span>{pick('Travel Dashboard', 'Tableau de bord', '行程工作台')}</span>
                    </div>
                    {currentView === 'dashboard' && (
                      <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">
                        {pick('Active', 'Actif', '当前')}
                      </span>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAddTrip();
                  }}
                  className="w-full p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/60 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200 font-bold text-xs flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Plus className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span>{pick('Create a Trip', 'Créer un voyage', '创建新行程')}</span>
                  </div>
                  <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                    {pick('New', 'Nouveau', '新建')}
                  </span>
                </button>
              </div>

              {/* 3. Section: PLAN YOUR TRIP Accordion */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
                <button
                  type="button"
                  onClick={() => toggleMobileSection('plan')}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-xs font-black text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <span className="tracking-wider uppercase text-[11px] text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                    <Plane className="w-3.5 h-3.5" />
                    <span>{pick('PLAN YOUR TRIP', 'PLANIFIER VOTRE VOYAGE', '行程规划')}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${mobileSections.plan ? 'rotate-180' : ''}`} />
                </button>

                {mobileSections.plan && (
                  <div className="p-2 space-y-1 divide-y divide-slate-100 dark:divide-slate-800/60">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAddTrip();
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer pt-2"
                    >
                      <Plus className="w-4 h-4 text-purple-600 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Create a Trip', 'Créer un voyage', '创建新行程')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('Plan dates, route & airlines', 'Dates, itinéraire et transporteurs', '规划出行日期、航线与承运商')}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        if (onOpenDashboard) onOpenDashboard();
                        else {
                          const el = document.getElementById('interactive-trip-preview');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer pt-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Packing Lists & Bags', 'Listes et bagages', '行李清单与称重')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('Tailored packing checklist & scale', 'Liste sur mesure et balance intelligente', '定制打包清单与智能估算电子秤')}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openWalletModal();
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer pt-2"
                    >
                      <Wallet className="w-4 h-4 text-amber-500 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Travel Wallet', 'Portefeuille de voyage', '旅行钱包')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('PNR codes & loyalty numbers', 'Codes PNR et cartes de fidélité', '订票编码 (PNR) 与常旅客卡号')}
                        </div>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              {/* 4. Section: TRAVEL TOOLS Accordion */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
                <button
                  type="button"
                  onClick={() => toggleMobileSection('tools')}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-xs font-black text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <span className="tracking-wider uppercase text-[11px] text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                    <Calculator className="w-3.5 h-3.5" />
                    <span>{pick('TRAVEL TOOLS & CALCULATORS', 'OUTILS ET CALCULATEURS', '出行工具与计算器')}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${mobileSections.tools ? 'rotate-180' : ''}`} />
                </button>

                {mobileSections.tools && (
                  <div className="p-2 space-y-1 divide-y divide-slate-100 dark:divide-slate-800/60">
                    <a
                      href={lPath('/one-bag-every-airline/')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-950/70 transition-colors flex items-center gap-2.5"
                    >
                      <Luggage className="w-4 h-4 text-purple-700 dark:text-purple-300 shrink-0" />
                      <div>
                        <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{pick('One Bag, Every Airline', 'Un sac, toutes les compagnies', '一包测全球航司')}</span>
                          <span className="text-[10px] font-black uppercase text-purple-700 dark:text-purple-300">{pick('New', 'Nouveau', '新')}</span>
                        </div>
                        <div className="text-[10px] text-slate-600 dark:text-slate-300">
                          {pick(`Check ${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airlines`, `${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée`, `测遍 ${ACTIVE_AIRLINE_COUNT} 在营 + ${ARCHIVED_AIRLINE_COUNT} 归档`)}
                        </div>
                      </div>
                    </a>

                    <a
                      href={lPath('/carry-on-checker/')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 pt-2"
                    >
                      <Luggage className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Carry-On Size Checker', 'Vérificateur cabine', '登机箱尺寸检查器')}
                        </div>
                        <div className="text-[10px] text-slate-500">{pick('Overhead bin dimensions', 'Dimensions des coffres', '头顶行李架尺寸限制')}</div>
                      </div>
                    </a>

                    <a
                      href={lPath('/personal-item-checker/')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 pt-2"
                    >
                      <Luggage className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Personal-Item Checker', 'Article personnel', '个人物品尺寸检查器')}
                        </div>
                        <div className="text-[10px] text-slate-500">{pick('Under-seat bag sizer limits', 'Dimensions sous le siège', '座椅下方随身包尺寸')}</div>
                      </div>
                    </a>

                    <a
                      href={lPath('/tsa-liquids-checker/')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 pt-2"
                    >
                      <Droplets className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('TSA & CATSA Liquids Checker', 'Liquides TSA / ACSTA', 'TSA / CATSA 液体检查器')}
                        </div>
                        <div className="text-[10px] text-slate-500">{pick('Check 100 ml / 3.4 oz limits', 'Règle 100 ml / 3,4 oz', '核查 100 ml / 3.4 oz 液体规则')}</div>
                      </div>
                    </a>

                    <a
                      href={lPath('/outfit-calculator/')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 pt-2"
                    >
                      <Shirt className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Outfit Calculator', 'Calculateur de tenues', '穿搭计算器')}
                        </div>
                        <div className="text-[10px] text-slate-500">{pick('Estimate outfits & laundry', 'Estimer vêtements et lessive', '估算衣物与洗衣次数')}</div>
                      </div>
                    </a>

                    <a
                      href={lPath('/airlines/')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <Plane className="w-4 h-4 text-purple-600 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Airline Baggage Guides', 'Guides bagages par compagnie', '航司行李规定指南')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick(`${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived)`, `${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)`, `${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份归档）`)}
                        </div>
                      </div>
                    </a>

                    <a
                      href={lPath('/baggage-fee-calculator/')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <Calculator className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Baggage Fee Calculator', 'Calculateur de frais de bagages', '行李费用计算器')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('Calculate total checked fees', 'Estimer le total des bagages enregistrés', '估算托运行李总费用')}
                        </div>
                      </div>
                    </a>

                    <a
                      href={lPath('/entry-requirements')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-sky-500 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Carry-on & Entry Checker', 'Vérificateur cabine et entrée', '随身行李与入境检查器')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('Passport validity & sizer rules', 'Validité du passeport et gabarits', '护照有效期与尺寸测量框规定')}
                        </div>
                      </div>
                    </a>

                    <a
                      href={lPath('/packing-list-7-day')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <Luggage className="w-4 h-4 text-amber-500 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('7-Day Carry-On List', 'Liste 7 jours en cabine', '7 日登机箱打包清单')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('Capsule packing & weight matrix', 'Garde-robe capsule et tableau des poids', '胶囊衣橱搭配与重量对照')}
                        </div>
                      </div>
                    </a>

                    <a
                      href={lPath('/tare-weight')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <Scale className="w-4 h-4 text-purple-600 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Suitcase Tare Weight', 'Poids à vide (tare)', '行李箱自重（皮重）')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('Calibrated empty bag deduction', 'Déduction calibrée du bagage vide', '精准扣除空箱自身重量')}
                        </div>
                      </div>
                    </a>

                    <a
                      href={lPath('/cabin-intel')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <Plane className="w-4 h-4 text-indigo-600 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Aircraft Cabin Intel', 'Infos cabine d’avion', '机型客舱详情')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick(
                            `Overhead bins, seats & power (${CABIN_INTEL_FAMILY_COUNT} families)`,
                            `Coffres, sièges et prises (${CABIN_INTEL_FAMILY_COUNT} familles)`,
                            `头顶行李架、座椅与电源接口（${CABIN_INTEL_FAMILY_COUNT} 个机型系列）`
                          )}
                        </div>
                      </div>
                    </a>

                    <a
                      href={lPath('/cash-or-card')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <Wallet className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick(
                            `Cash-or-Card Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`,
                            `Argent comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)`,
                            `现金与刷卡指南（${CASH_OR_CARD_COUNTRY_COUNT} 个国家/地区）`
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('Cards, daily cash, tipping & DCC tips', 'Cartes, comptant, pourboires et DCC', '刷卡普及度、每日现金、小费及 DCC 防坑提示')}
                        </div>
                      </div>
                    </a>
                  </div>
                )}
              </div>

              {/* 5. Section: WHY GATEREADY Accordion */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
                <button
                  type="button"
                  onClick={() => toggleMobileSection('why')}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-xs font-black text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <span className="tracking-wider uppercase text-[11px] text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{pick('WHY GATEREADY', 'POURQUOI GATEREADY', '了解 GATEREADY')}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${mobileSections.why ? 'rotate-180' : ''}`} />
                </button>

                {mobileSections.why && (
                  <div className="p-2 space-y-1 divide-y divide-slate-100 dark:divide-slate-800/60">
                    <a
                      href={lPath('/how-it-works')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <Zap className="w-4 h-4 text-purple-600 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('How It Works', 'Comment ça fonctionne', '工作原理')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('3-step travel readiness', 'Préparation en 3 étapes', '3 步完成出发准备')}
                        </div>
                      </div>
                    </a>

                    <a
                      href={lPath('/demo')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Interactive Demo', 'Démo interactive', '交互式演示')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('Smart scale, tare & TSA/CATSA', 'Balance, tare et TSA / ACSTA', '智能电子秤、皮重扣减及 TSA/CATSA 安检')}
                        </div>
                      </div>
                    </a>

                    <a
                      href={lPath('/pricing')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <CreditCard className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('Pricing & Plans', 'Tarifs et forfaits', '方案与定价')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Free, Silver, Gold, Platinum
                        </div>
                      </div>
                    </a>

                    <a
                      href={lPath('/faq')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <HelpCircle className="w-4 h-4 text-indigo-500 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {pick('FAQs', 'Foire aux questions', '常见问题解答')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {pick('Frequently asked questions', 'Questions fréquentes', '高频出行与套餐问题')}
                        </div>
                      </div>
                    </a>
                  </div>
                )}
              </div>

              {/* 6. Section: ACCOUNT SETTINGS & PREFERENCES Accordion */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
                <button
                  type="button"
                  onClick={() => toggleMobileSection('settings')}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-xs font-black text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <span className="tracking-wider uppercase text-[11px] text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                    <Settings className="w-3.5 h-3.5" />
                    <span>{pick('ACCOUNT SETTINGS & PREFERENCES', 'PARAMÈTRES ET PRÉFÉRENCES', '账户设置与偏好')}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${mobileSections.settings ? 'rotate-180' : ''}`} />
                </button>

                {mobileSections.settings && (
                  <div className="p-3 space-y-3 text-xs">
                    {/* Subscription / Free Plan Row in Mobile Settings */}
                    <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Crown className={`w-4 h-4 shrink-0 ${isPro ? 'fill-amber-400 text-amber-500' : 'text-purple-600 dark:text-purple-400'}`} />
                          <div className="min-w-0">
                            {isPro ? (
                              <p className="font-bold text-slate-800 dark:text-slate-200">
                                {isMasterKey
                                  ? pick('Master VIP Pass', 'Laissez-passer VIP Maître', 'VIP 尊享主通行证')
                                  : tier === 'PLATINUM'
                                    ? pick('Gate Ready Platinum', 'GateReady Platinum', 'GateReady Platinum')
                                    : tier === 'GOLD'
                                      ? pick('Gate Ready Gold', 'GateReady Gold', 'GateReady Gold')
                                      : pick('Gate Ready Silver', 'GateReady Silver', 'GateReady Silver')}
                              </p>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 dark:text-purple-200 bg-purple-100 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800/60 px-2.5 py-0.5 rounded-full">
                                {pick('Free Plan', 'Forfait Free', 'Free 免费版')}
                              </span>
                            )}
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {isPro
                                ? pick('Active plan', 'Forfait actif', '当前方案已激活')
                                : pick('1 traveler · Up to 2 bags · 1 active trip', '1 voyageur · Max 2 bagages · 1 voyage actif', '1 名旅客 · 最多 2 件行李 · 1 个活跃行程')}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                          {canShowPlansOrUpgrade && (
                            <button
                              type="button"
                              onClick={() => {
                                setMobileMenuOpen(false);
                                openPlansOrUpgrade();
                              }}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer shrink-0"
                            >
                              {isPaidUpgradable ? pick('Upgrade', 'Mettre à niveau', '升级') : pick('Plans', 'Forfaits', '方案')}
                            </button>
                          )}
                          {canManageStripePortal && (
                            <button
                              type="button"
                              disabled={portalLoading}
                              onClick={openManageSubscription}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white cursor-pointer shrink-0"
                            >
                              {portalLoading
                                ? pick('Opening...', 'Ouverture...', '正在打开…')
                                : pick('Manage subscription', 'Gérer l’abonnement', '管理订阅')}
                            </button>
                          )}
                        </div>
                      </div>
                      {portalError && (
                        <p className="text-[10px] text-rose-600 dark:text-rose-400 leading-snug">
                          {portalError}
                        </p>
                      )}
                    </div>

                    {/* Weight Unit */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Scale className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {pick('Weight Unit', 'Unité de poids', '重量单位')}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {pick(
                              `Currently: ${weightUnit === 'LBS' ? 'Pounds (lbs)' : 'Kilograms (kg)'}`,
                              `Actuel : ${weightUnit === 'LBS' ? 'Livres (lb)' : 'Kilogrammes (kg)'}`,
                              `当前：${weightUnit === 'LBS' ? '磅 (lbs)' : '千克 (kg)'}`
                            )}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={toggleWeightUnit}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100 transition-colors cursor-pointer"
                      >
                        {weightUnit === 'LBS'
                          ? pick('Switch to KG', 'Passer en kg', '切换为 kg')
                          : pick('Switch to LBS', 'Passer en lb', '切换为 lbs')}
                      </button>
                    </div>

                    {/* Temperature Unit */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Thermometer className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {pick('Temperature', 'Température', '温度单位')}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {pick(
                              `Currently: ${tempUnit === 'F' ? 'Fahrenheit (°F)' : 'Celsius (°C)'}`,
                              `Actuel : ${tempUnit === 'F' ? 'Fahrenheit (°F)' : 'Celsius (°C)'}`,
                              `当前：${tempUnit === 'F' ? '华氏度 (°F)' : '摄氏度 (°C)'}`
                            )}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={toggleTempUnit}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100 transition-colors cursor-pointer"
                      >
                        {tempUnit === 'F'
                          ? pick('Switch to °C', 'Passer en °C', '切换为 °C')
                          : pick('Switch to °F', 'Passer en °F', '切换为 °F')}
                      </button>
                    </div>

                    {/* Appearance */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        {isDarkMode ? <Moon className="w-4 h-4 text-purple-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {pick('Appearance', 'Apparence', '界面外观')}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {isDarkMode ? pick('Dark theme', 'Thème sombre', '深色模式') : pick('Light theme', 'Thème clair', '浅色模式')}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDarkMode(!isDarkMode)}
                        className="w-10 h-6 rounded-full bg-slate-200 dark:bg-purple-600 p-0.5 flex items-center transition-colors cursor-pointer"
                      >
                        <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${isDarkMode ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    {/* Tour & Guides */}
                    {onOpenTour && (
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <Play className="w-4 h-4 text-purple-600 shrink-0" />
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              {pick('Product Tour', 'Visite guidée', '功能导览')}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {pick('App feature guide', 'Guide des fonctionnalités', '核心功能演示')}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenTour();
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100 cursor-pointer"
                        >
                          {pick('Open', 'Ouvrir', '打开')}
                        </button>
                      </div>
                    )}

                    {onOpenOnboarding && (
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              {pick('Onboarding Guide', 'Guide de démarrage', '新手入门指南')}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {pick('Interactive walkthrough', 'Parcours interactif', '交互式操作引导')}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenOnboarding();
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100 cursor-pointer"
                        >
                          {pick('Start', 'Lancer', '开始')}
                        </button>
                      </div>
                    )}

                    {onOpenReferral && (
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <Gift className="w-4 h-4 text-fuchsia-500 shrink-0" />
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              {pick('Refer a Friend', 'Parrainer un ami', '推荐好友')}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {pick('Get 1 Month Platinum Free', '1 mois Platinum gratuit', '双方各获赠 1 个月 Platinum')}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenReferral();
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-fuchsia-50 dark:bg-fuchsia-950/60 text-fuchsia-600 dark:text-fuchsia-300 cursor-pointer"
                        >
                          {pick('Invite', 'Inviter', '邀请')}
                        </button>
                      </div>
                    )}

                    {onOpenNotifications && (
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-purple-600 shrink-0" />
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              {pick('Departure Reminders', 'Rappels de départ', '出发提醒')}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {unreadNotificationsCount > 0
                                ? pick(
                                    `${unreadNotificationsCount} unread reminder${unreadNotificationsCount > 1 ? 's' : ''}`,
                                    `${unreadNotificationsCount} rappel${unreadNotificationsCount > 1 ? 's' : ''} non lu${unreadNotificationsCount > 1 ? 's' : ''}`,
                                    `${unreadNotificationsCount} 条未读提醒`
                                  )
                                : pick('No unread reminders', 'Aucun rappel non lu', '暂无未读提醒')}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenNotifications();
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 cursor-pointer"
                        >
                          {pick('View', 'Voir', '查看')}
                        </button>
                      </div>
                    )}

                    {/* Companions & Family Sync in Mobile Settings */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-600 shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <span>{pick('Companions & Family', 'Compagnons et famille', '同行人与家庭同步')}</span>
                            {incomingInvitesCount > 0 && (
                              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-emerald-500 text-white">
                                {incomingInvitesCount}
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {pick('Invites & shared trips', 'Invitations et voyages partagés', '邀请通知与共享行程')}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setCompanionsModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 cursor-pointer"
                      >
                        {pick('Manage', 'Gérer', '管理')}
                      </button>
                    </div>

                    {/* Batch Actions for active trip if any */}
                    {currentTrip && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            markAllPacked(currentTrip.id);
                            setMobileMenuOpen(false);
                          }}
                          className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2 cursor-pointer"
                        >
                          <CheckCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="font-semibold">{pick('Mark All Items Packed', 'Tout marquer emballé', '全部标记为已打包')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            resetAllPacked(currentTrip.id);
                            setMobileMenuOpen(false);
                          }}
                          className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="font-semibold">{pick('Uncheck All Items', 'Tout décocher', '全部取消勾选')}</span>
                        </button>
                        {(!currentTrip.ownerUid || !user || currentTrip.ownerUid === user.uid) && (
                          <button
                            type="button"
                            onClick={() => {
                              setTripToDeleteFromSettings(currentTrip);
                              setMobileMenuOpen(false);
                            }}
                            className="w-full text-left p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 transition-colors flex items-center gap-2 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 text-rose-500 shrink-0" />
                            <span className="font-semibold">{pick('Delete Current Trip', 'Supprimer ce voyage', '删除当前行程')}</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Delete account button in mobile settings */}
                    {user && (
                      <div className="pt-2 border-t border-rose-100 dark:border-rose-950/40">
                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            setShowDeleteAccountModal(true);
                          }}
                          className="w-full text-left p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-2 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 text-rose-500 shrink-0" />
                          <span>{pick('Delete Account & Erase Cloud Data', 'Supprimer le compte et les données', '注销账户并清除云端数据')}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 text-center shrink-0">
              <p className="text-[10px] text-slate-400">
                {pick(
                  'GateReady.ca · Smart Trip Packing & Baggage Intel',
                  'GateReady.ca · Préparation de voyage et franchises de bagages',
                  'GateReady.ca · 智能行程打包与行李规定指南'
                )}
              </p>
            </div>
          </div>
        </div>,
        document.body
      )}

    </header>
  );
};
