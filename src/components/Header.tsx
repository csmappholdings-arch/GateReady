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
  ChevronRight
} from 'lucide-react';
import { useTravelWallet } from '../context/TravelWalletContext';
import { AccountSyncModal } from './AccountSyncModal';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import { CompanionsModal } from './CompanionsModal';
import { deleteUserAccountAndData, getCurrentUserAuthProviders } from '../lib/firebase';
import { subscribeToIncomingInvites } from '../lib/companions';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { hasReachedValueMoment } from '../utils/valueMoment';
import {
  CloudSyncStatusKey,
  getCloudSyncLabel,
  getCloudSyncStatusLabel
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
  const { isFr, lPath } = useLanguage();
  const trialCtaLabel = isFr ? 'Essai gratuit de 7 jours' : TRIAL_CTA_LABEL;
  const trialTermsText = isFr
    ? 'L’essai Platinum complet de 7 jours s’active automatiquement à l’inscription gratuite, sans carte requise, puis revient à Free le 7e jour.'
    : TRIAL_TERMS_EXACT;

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
        ? isFr
          ? `${trialCtaLabel} — ${trialTermsText} Comparez Silver, Gold et Platinum à tout moment.`
          : `${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT} Compare Silver, Gold, and Platinum anytime.`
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
        lang: isFr ? 'fr-CA' : 'en-CA',
        idToken,
        returnPath
      });
      if (typeof window !== 'undefined' && session.url) {
        window.location.assign(session.url);
      } else {
        setPortalError(
          isFr
            ? 'Impossible d’ouvrir le portail d’abonnement Stripe pour le moment.'
            : 'Unable to open the Stripe billing portal right now.'
        );
      }
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === 'NO_STRIPE_CUSTOMER') {
        setPortalError(
          isFr
            ? 'Aucun profil de facturation Stripe n’est associé à ce compte.'
            : 'No Stripe billing profile was found for this account.'
        );
      } else {
        setPortalError(
          isFr
            ? 'Impossible d’ouvrir le portail d’abonnement Stripe pour le moment.'
            : 'Unable to open the Stripe billing portal right now.'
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
    tools: false,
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

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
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
            aria-label={isFr ? 'GateReady – Retour à la page d’accueil' : 'GateReady – Return to homepage'}
            title={isFr ? 'GateReady – Retour à la page d’accueil' : 'GateReady – Return to homepage'}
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
                  {isFr ? 'Intel bagages et préparation' : 'Baggage & Packing Intel'}
                </span>
              </div>
            </div>
          </a>

          {/* Desktop Navigation: 3 Structured Dropdown Groups + Dashboard */}
          <nav className="hidden xl:flex items-center gap-1.5 ml-2" aria-label={isFr ? 'Navigation voyage principale' : 'Main travel navigation'}>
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
                <span>{isFr ? 'Tableau de bord' : 'Dashboard'}</span>
              </button>
            )}

            {/* 1. PLAN YOUR TRIP Dropdown */}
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
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                  planMenuOpen ? 'bg-white/20 text-white' : 'text-purple-100 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>{isFr ? 'PLANIFIER' : 'PLAN YOUR TRIP'}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${planMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {planMenuOpen && (
                <div className="absolute left-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-purple-100 dark:border-purple-900/60 p-2 z-[70] animate-in fade-in slide-in-from-top-2 duration-150">
                  <button
                    type="button"
                    onClick={() => {
                      setPlanMenuOpen(false);
                      onOpenAddTrip();
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-purple-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isFr ? 'Créer un voyage' : 'Create a Trip'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Dates, itinéraire et transporteurs' : 'Plan dates, route & airlines'}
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
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isFr ? 'Listes de vérification' : 'Packing Lists'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Liste de bagages sur mesure' : 'Tailored packing checklist'}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPlanMenuOpen(false);
                      openWalletModal();
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <Wallet className="w-4 h-4 text-amber-500" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isFr ? 'Portefeuille de voyage' : 'Travel Wallet'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Codes PNR et cartes de fidélité' : 'PNR codes & loyalty numbers'}
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* 2. TRAVEL TOOLS Dropdown */}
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
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                  toolsMenuOpen ? 'bg-white/20 text-white' : 'text-purple-100 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>{isFr ? 'OUTILS' : 'TRAVEL TOOLS'}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${toolsMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {toolsMenuOpen && (
                <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-purple-100 dark:border-purple-900/60 p-2 z-[70] animate-in fade-in slide-in-from-top-2 duration-150">
                  <a
                    href={lPath('/airlines/')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block"
                  >
                    <Plane className="w-4 h-4 text-purple-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isFr ? 'Guides des bagages' : 'Airline Baggage Guides'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? '55 compagnies actives (+1 archivée)' : '55 active airlines (+1 archived)'}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/baggage-fee-calculator/')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block"
                  >
                    <Calculator className="w-4 h-4 text-emerald-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isFr ? 'Calculateur de frais' : 'Baggage Fee Calculator'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Estimer le coût des bagages enregistrés' : 'Calculate total checked fees'}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/entry-requirements')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block"
                  >
                    <ShieldCheck className="w-4 h-4 text-sky-500" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isFr ? 'Gabarit cabine et entrée' : 'Carry-on & Entry Checker'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Validité passeport et dimensions' : 'Passport validity & sizer rules'}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/packing-list-7-day')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block"
                  >
                    <Luggage className="w-4 h-4 text-amber-500" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isFr ? 'Liste de vérification 7 jours' : '7-Day Carry-On List'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Garde-robe capsule et matrice de poids' : 'Capsule packing & weight matrix'}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/cabin-intel')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block"
                  >
                    <Plane className="w-4 h-4 text-indigo-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isFr ? 'Infos cabine d’avion' : 'Aircraft Cabin Intel'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr
                          ? `Coffres, sièges et prises (${CABIN_INTEL_FAMILY_COUNT} familles)`
                          : `Overhead bins, seats & power (${CABIN_INTEL_FAMILY_COUNT} families)`}
                      </div>
                    </div>
                  </a>

                  <a
                    href={lPath('/cash-or-card')}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block"
                  >
                    <Wallet className="w-4 h-4 text-emerald-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isFr
                          ? `Argent comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)`
                          : `Cash-or-Card Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Cartes, comptant, pourboires et DCC' : 'Cards, daily cash, tipping & DCC tips'}
                      </div>
                    </div>
                  </a>
                </div>
              )}
            </div>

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
                <span>{isFr ? 'POURQUOI GATEREADY' : 'WHY GATEREADY'}</span>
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
                        {isFr ? 'Comment ça fonctionne' : 'How It Works'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Indice de préparation en 3 étapes' : '3-step travel readiness'}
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
                        {isFr ? 'Démo interactive' : 'Interactive Demo'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Balance, tare et TSA / ACSTA' : 'Smart scale, tare & TSA/CATSA'}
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
                        {isFr ? 'Tarifs et forfaits' : 'Pricing & Plans'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Free, Silver, Gold, Platinum' : 'Free, Silver, Gold, Platinum'}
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
                      <div className="text-xs font-bold text-slate-900 dark:text-white">FAQ</div>
                      <div className="text-[10px] text-slate-500">
                        {isFr ? 'Questions fréquentes' : 'Frequently asked questions'}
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
                  title={isFr ? `Parrainage Platinum 1 mois gratuit · ${referralTimeLeftText}` : `Referral 1-Month Free Platinum · ${referralTimeLeftText}`}
                >
                  <Gift className="w-3 h-3 text-amber-300 shrink-0" />
                  <span className="whitespace-nowrap">
                    {isFr ? `Platinum parrainage · ${referralTimeLeftText}` : `Referral Platinum · ${referralTimeLeftText}`}
                  </span>
                </span>
              ) : isTrialActive ? (
                <span
                  className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black bg-gradient-to-r from-amber-500 via-amber-600 to-purple-600 text-white px-2.5 sm:px-3 py-1 rounded-full shadow-md border border-amber-300/40"
                  title={isFr ? `Essai Platinum 7 jours actif · ${trialTimeLeftText}` : `Platinum 7-Day Trial Active · ${trialTimeLeftText}`}
                >
                  <Crown className="w-3 h-3 fill-amber-200 text-amber-200 shrink-0" />
                  <span className="whitespace-nowrap">
                    {isFr ? `Essai Platinum · ${trialTimeLeftText}` : `Platinum trial · ${trialTimeLeftText}`}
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
                  title={isFr ? 'Parrainage détecté · Créez un compte gratuit pour obtenir 1 mois Platinum' : 'Referral detected · Create a free account & sign in to apply 1 Free Month of Platinum'}
                >
                  <Gift className="w-3 h-3 text-amber-200 shrink-0" />
                  <span className="whitespace-nowrap">
                    {isFr ? 'Réclamer 1 mois Platinum' : 'Claim 1-Mo Platinum'}
                  </span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2.5 py-1 rounded-full shadow-xs border border-amber-300/40">
                  <Crown className="w-2.5 h-2.5 fill-white" /> {isMasterKey ? (isFr ? 'VIP Maître' : 'VIP Master') : tier === 'PLATINUM' ? 'Platinum' : tier === 'GOLD' ? 'Gold' : 'Silver'}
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
                  ? (isFr ? 'Mettre à niveau votre forfait GateReady' : 'Upgrade your GateReady plan')
                  : (isFr ? 'Voir les forfaits GateReady' : 'View GateReady Plans')
              }
            >
              <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-300 text-amber-300" />
              <span>
                {isPaidUpgradable
                  ? (isFr ? 'Mettre à niveau' : 'Upgrade')
                  : (isFr ? 'Forfaits' : 'Plans')}
              </span>
            </button>
          )}

          {/* Item 7.5: Departure Reminders & In-App Notification Bell */}
          {onOpenNotifications && (
            <button
              type="button"
              onClick={onOpenNotifications}
              className="relative h-8 sm:h-9 w-8 sm:w-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
              title={isFr ? 'Rappels de départ' : 'Departure Reminders'}
              aria-label={isFr ? 'Rappels de départ' : 'Departure Reminders'}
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
                  ? (isFr ? 'Compte Google' : 'Google Account')
                  : (isFr ? 'Compte' : 'Account'));
              const accountTitle = isGoogleProvider
                ? (isFr ? `Compte Google et ${getCloudSyncLabel(true)}` : `Google Account & ${getCloudSyncLabel(false)}`)
                : (isFr ? `Compte et ${getCloudSyncLabel(true)}` : `Account & ${getCloudSyncLabel(false)}`);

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
                    {(user?.displayName || cachedUser?.displayName)?.split(' ')[0] || getCloudSyncStatusLabel(cloudSyncStatus as CloudSyncStatusKey, isFr)}
                  </span>
                  <span className="text-[9px] text-emerald-400 flex items-center gap-0.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
                    {getCloudSyncLabel(isFr)}
                  </span>
                </div>
                <ChevronDown className="hidden sm:block w-3 h-3 text-emerald-400 shrink-0 ml-0.5" />
              </button>
              );
            })() : authLoading ? (
              <div
                className="h-8 sm:h-10 w-20 sm:w-36 rounded-xl bg-white/10 border border-white/15 animate-pulse"
                aria-busy="true"
                aria-label={isFr ? 'Vérification du compte…' : 'Checking account…'}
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
                title={isFr ? 'Se connecter ou créer un compte gratuit (inclut un essai Platinum de 7 jours)' : 'Log in or create your free account (includes 7-day Platinum trial)'}
              >
                <Sparkles className="hidden md:block w-3.5 h-3.5 text-purple-900 shrink-0" />
                <span className="md:hidden whitespace-nowrap">{isFr ? 'Connexion' : 'Log In'}</span>
                <span className="hidden md:inline whitespace-nowrap">{isFr ? 'Se connecter / Créer un compte' : 'Log In / Create Account'}</span>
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
                          ? (isFr ? 'Compte Google' : 'Google Account')
                          : (isFr ? 'Compte' : 'Account'))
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
                      {user?.displayName || cachedUser?.displayName || (isFr ? 'Voyageur' : 'Traveler')}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {user?.email || cachedUser?.email}
                    </p>
                    {!user || user.emailVerified ? (
                      <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                        <CheckCircle className="w-3 h-3 text-emerald-500" />
                        {isFr ? 'Compte actif' : 'Account Active'}
                      </span>
                    ) : (
                      <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md">
                          {isFr ? 'Vérifier le courriel' : 'Verify email'}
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
                          {resentVerification ? (isFr ? 'Lien envoyé !' : 'Link Sent!') : (isFr ? 'Renvoyer le lien' : 'Resend link')}
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(false)}
                    className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 self-start"
                    aria-label={isFr ? 'Fermer le menu' : 'Close menu'}
                    title={isFr ? 'Fermer' : 'Close'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Subscription Tier Info Card */}
                <div className="py-2.5 border-b border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Crown className={`w-4 h-4 ${isPro ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`} />
                      {isFr ? 'Forfait' : 'Subscription Plan'}
                    </span>
                    {isPro ? (
                      <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full">
                        {tier} ({isFr ? (billingCycle === 'yearly' ? 'annuel' : 'mensuel') : billingCycle})
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                        {isFr ? 'Forfait Free' : 'Free Plan'}
                      </span>
                    )}
                  </div>

                  {isTrialActive ? (
                    <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-xs space-y-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200 text-[11px]">
                          <Crown className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          <span>{isFr ? `Essai Platinum · ${trialTimeLeftText}` : `Platinum trial · ${trialTimeLeftText}`}</span>
                        </div>
                        <p className="text-[10px] text-amber-800/90 dark:text-amber-300/90 leading-snug">
                          {isFr
                            ? 'Revient automatiquement au forfait Free le 7e jour. Sans carte, sans frais.'
                            : 'Returns to Free automatically on day 7. No card, no charge.'}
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
                        <span>{isFr ? 'Voir les forfaits' : 'Plans'}</span>
                      </button>
                    </div>
                  ) : isReferralPlatinumActive ? (
                    <div className="p-2.5 rounded-xl bg-fuchsia-50/70 dark:bg-fuchsia-950/40 border border-fuchsia-200 dark:border-fuchsia-800/80 text-xs space-y-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-fuchsia-900 dark:text-fuchsia-200 text-[11px]">
                          <Gift className="w-3.5 h-3.5 text-fuchsia-500" />
                          <span>{isFr ? `Platinum parrainage · ${referralTimeLeftText}` : `Referral Platinum · ${referralTimeLeftText}`}</span>
                        </div>
                        <p className="text-[10px] text-fuchsia-800/90 dark:text-fuchsia-300/90 leading-snug">
                          {isFr
                            ? '1 mois gratuit de Platinum débloqué par parrainage. Sans carte, sans frais.'
                            : '1 Month Free Platinum unlocked via referral. No card, no charge.'}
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
                        <span>{isFr ? 'Voir les forfaits' : 'Plans'}</span>
                      </button>
                    </div>
                  ) : isPro ? (
                    <div className="p-2 rounded-xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs">
                      <p className="font-semibold text-amber-950 dark:text-amber-200 text-[11px]">
                        {isFr
                          ? tier === 'SILVER'
                            ? 'Silver : 1 voyageur · 2 voyages actifs · Bagages illimités'
                            : tier === 'GOLD'
                              ? 'Gold : 2 voyageurs · Voyages illimités · Synchro infonuagique'
                              : 'Platinum : Voyageurs et voyages illimités · Partage familial'
                          : tier === 'SILVER'
                            ? 'Silver: 1 Traveler · 2 Active Trips · Unlimited Bags'
                            : tier === 'GOLD'
                              ? 'Gold: 2 Travelers · Unlimited Trips · Cloud Sync'
                              : 'Platinum: Unlimited Travelers & Trips · Family Sharing'}
                      </p>
                      <p className="text-[10px] text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                        {tier === 'SILVER'
                          ? (billingCycle === 'yearly' ? (isFr ? '19,99 $ CA/an' : 'CA$19.99/year') : (isFr ? '1,99 $ CA/mois' : 'CA$1.99/month'))
                          : tier === 'GOLD'
                            ? (billingCycle === 'yearly' ? (isFr ? '29,99 $ CA/an' : 'CA$29.99/year') : (isFr ? '3,99 $ CA/mois' : 'CA$3.99/month'))
                            : (billingCycle === 'yearly' ? (isFr ? '39,99 $ CA/an' : 'CA$39.99/year') : (isFr ? '4,99 $ CA/mois' : 'CA$4.99/month'))} · {isFr ? 'Renouvellement automatique' : 'Renews automatically'}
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
                            <span>{isFr ? 'Mettre à niveau' : 'Upgrade'}</span>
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
                                ? (isFr ? 'Ouverture...' : 'Opening...')
                                : (isFr ? 'Gérer l’abonnement' : 'Manage subscription')}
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
                                {isFr ? 'Confirmer l’annulation' : 'Confirm Cancel'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setShowCancelSubConfirm(false)}
                                className="text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                              >
                                {isFr ? 'Conserver' : 'Keep Plan'}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setShowCancelSubConfirm(true)}
                              className="text-[10px] text-rose-500 hover:underline cursor-pointer"
                            >
                              {isFr ? 'Annuler l’abonnement' : 'Cancel Subscription'}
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
                            <span>{isFr ? 'Voir les forfaits' : 'Plans'}</span>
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
                        {isFr ? (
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
                        <span>{isFr ? 'Voir les forfaits (dès 1,99 $ CA/mois)' : 'Plans (from CA$1.99/mo)'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Cloud Sync Status info */}
                <div className="py-2.5 border-b border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Cloud className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      {getCloudSyncLabel(isFr)}
                    </span>
                    <span className={`text-[11px] font-bold ${
                      cloudSyncStatus === 'synced' ? 'text-emerald-600 dark:text-emerald-400' :
                      cloudSyncStatus === 'syncing' ? 'text-purple-600 dark:text-purple-400' :
                      'text-rose-600 dark:text-rose-400'
                    }`}>
                      {getCloudSyncStatusLabel(cloudSyncStatus as CloudSyncStatusKey, isFr)}
                    </span>
                  </div>

                  <div className="rounded-xl bg-purple-50/60 dark:bg-purple-950/30 p-2 flex items-start gap-2 border border-purple-100 dark:border-purple-900/40">
                    <Smartphone className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      {isFr
                        ? 'Synchronisé sur votre téléphone et ordinateur pendant vos déplacements.'
                        : 'Synced across your phone and laptop when traveling.'}
                    </p>
                  </div>

                  {lastSyncedAt && (
                    <p className="text-[10px] text-slate-400 text-right">
                      {isFr ? 'Dernière synchro :' : 'Last synced:'} {lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                    <span>{isFr ? 'Synchroniser' : 'Sync Now'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      signOut();
                    }}
                    className="h-9 px-3 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/30 hover:bg-rose-100 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                    <span>{isFr ? 'Déconnexion' : 'Sign Out'}</span>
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
              className="relative w-8 sm:w-10 h-8 sm:h-10 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label={isFr ? 'Paramètres' : 'Settings'}
              title={isFr ? 'Paramètres et préférences' : 'Settings & Preferences'}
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
                      {isFr ? 'Préférences et paramètres' : 'Preferences & Settings'}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {isFr ? 'Paramètres de GateReady.ca' : 'Settings for GateReady.ca'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    aria-label={isFr ? 'Fermer les paramètres' : 'Close settings'}
                    title={isFr ? 'Fermer' : 'Close'}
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
                            {isFr ? 'Mode invité actif' : "You're browsing as a guest"}
                          </p>
                          <p className="text-[10px] text-purple-700 dark:text-purple-300">
                            {isFr ? 'Listes enregistrées localement · Non sauvegardées dans le nuage' : 'Lists saved locally · Not backed up to cloud'}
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
                        <span>{isFr ? 'Se connecter / Créer un compte' : 'Sign in / Create free account'}</span>
                      </button>

                      {hasPendingReferralCode && (
                        <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 flex items-center justify-between">
                          <span className="font-bold flex items-center gap-1">
                            <Gift className="w-3.5 h-3.5 text-fuchsia-500" />
                            <span>{isFr ? 'Prime de parrainage :' : 'Referral Bonus Pending:'}</span>
                          </span>
                          <span className="font-black text-purple-700 dark:text-purple-300">
                            {isFr ? '1 mois Platinum' : '1 Mo Platinum'}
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
                              {user.displayName || (isFr ? 'Voyageur GateReady' : 'GateReady Traveler')}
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
                          {isFr ? 'Déconnexion' : 'Sign out'}
                        </button>
                      </div>

                      {isReferralPlatinumActive && (
                        <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-700 dark:text-purple-300 flex items-center justify-between">
                          <span className="font-bold flex items-center gap-1">
                            <Gift className="w-3.5 h-3.5 text-fuchsia-500" />
                            <span>{isFr ? 'Parrainage Platinum :' : 'Referral Platinum:'}</span>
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
                            <span>{isFr ? 'Essai de 7 jours :' : '7-Day Account Trial:'}</span>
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
                      alt={isFr ? 'GateReady.ca — Info transport et bagages' : 'GateReady.ca Transit & Baggage Intel'}
                      className="w-full h-24 object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent flex items-end p-2">
                      <span className="text-[10px] font-bold text-white tracking-wide flex items-center gap-1.5 drop-shadow-sm">
                        <Sparkles className="w-3 h-3 text-fuchsia-400" />
                        <span>{isFr ? 'GateReady.ca — Préparation au départ' : 'GateReady.ca Transit Intel'}</span>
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
                          {isFr ? 'Visite guidée vidéo' : 'Video Walkthrough Tour'}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {isFr ? 'Fonctionnement et guide des outils' : 'How Gate Ready works & feature guide'}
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
                      {isFr ? 'Voir' : 'Watch'}
                    </button>
                  </div>
                )}

                {/* Dedicated Cloud Sync Status Row in Settings */}
                <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Cloud className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {getCloudSyncLabel(isFr)}
                      </p>
                      <p className={`text-[10px] font-bold truncate ${
                        cloudSyncStatus === 'synced' ? 'text-emerald-600 dark:text-emerald-400' :
                        cloudSyncStatus === 'syncing' ? 'text-purple-600 dark:text-purple-400' :
                        cloudSyncStatus === 'offline' ? 'text-rose-600 dark:text-rose-400' :
                        'text-slate-500 dark:text-slate-400'
                      }`}>
                        {getCloudSyncStatusLabel(cloudSyncStatus as CloudSyncStatusKey, isFr)}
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
                      <span>{isFr ? 'Synchroniser' : 'Sync'}</span>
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
                      {isFr ? 'Connexion' : 'Sign in'}
                    </button>
                  )}
                </div>

                <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {isFr ? 'Portefeuille de voyage et fidélité' : 'Travel Wallet & Loyalty'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {walletAccounts.length === 0 
                          ? (isFr ? 'Numéros de fidélité, KTN, codes PNR' : 'Frequent flyer, KTN, PNR codes')
                          : `${walletAccounts.length} ${isFr ? `enregistré${walletAccounts.length > 1 ? 's' : ''}` : 'saved'} · ${user ? getCloudSyncLabel(isFr) : getCloudSyncStatusLabel('guest', isFr)}`}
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
                    {isFr ? 'Ouvrir' : 'Open'}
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
                              {isFr
                                ? (isMasterKey ? 'Laissez-passer VIP Maître' : tier === 'PLATINUM' ? 'GateReady Platinum' : tier === 'GOLD' ? 'GateReady Gold' : 'GateReady Silver')
                                : (isMasterKey ? 'Master VIP Pass' : tier === 'PLATINUM' ? 'Gate Ready Platinum' : tier === 'GOLD' ? 'Gate Ready Gold' : 'Gate Ready Silver')}
                            </p>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 dark:text-purple-200 bg-purple-100 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800/60 px-2.5 py-0.5 rounded-full">
                              {isFr ? 'Forfait Free' : 'Free Plan'}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {isFr
                            ? (tier === 'PLATINUM' || isMasterKey
                                ? 'Voyageurs, bagages et voyages illimités · Partage familial'
                                : tier === 'GOLD'
                                ? `Jusqu’à 2 voyageurs · Bagages et voyages illimités · ${getCloudSyncLabel(true)}`
                                : tier === 'SILVER'
                                ? '1 voyageur · Bagages illimités · 2 voyages actifs'
                                : '1 voyageur · Max 2 bagages · 1 voyage actif')
                            : (tier === 'PLATINUM' || isMasterKey
                                ? 'Unlimited travelers, bags & trips · Family sharing'
                                : tier === 'GOLD'
                                ? `Up to 2 travelers · Unlimited bags & trips · ${getCloudSyncLabel(false)}`
                                : tier === 'SILVER'
                                ? '1 traveler · Unlimited bags · 2 active trips'
                                : '1 traveler · Up to 2 bags · 1 active trip')}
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
                          {isPaidUpgradable ? (isFr ? 'Mettre à niveau' : 'Upgrade') : (isFr ? 'Forfaits' : 'Plans')}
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
                            ? (isFr ? 'Ouverture...' : 'Opening...')
                            : (isFr ? 'Gérer l’abonnement' : 'Manage subscription')}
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
                          {isFr ? 'Clé de licence Silver+' : 'Silver+ License Key'}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {manualLicenseKey
                            ? (isFr ? `Active : ${manualLicenseKey}` : `Active: ${manualLicenseKey}`)
                            : (isFr ? 'Utiliser une clé Silver+' : 'Redeem a Silver+ key')}
                        </p>
                      </div>
                    </div>

                    {manualLicenseKey ? (
                      <button
                        onClick={() => {
                          removeLicenseKey();
                          setLicenseFeedback({
                            type: 'success',
                            message: isFr ? 'Clé de licence retirée.' : 'License key removed.'
                          });
                        }}
                        className="text-[10px] font-bold text-rose-500 hover:text-rose-600 hover:underline cursor-pointer"
                      >
                        {isFr ? 'Retirer' : 'Remove'}
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setShowLicenseField(!showLicenseField);
                          setLicenseFeedback(null);
                        }}
                        className="text-[10px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                      >
                        {showLicenseField ? (isFr ? 'Annuler' : 'Cancel') : (isFr ? 'Saisir une clé' : 'Enter Key')}
                      </button>
                    )}
                  </div>

                  {/* Active license state badge */}
                  {manualLicenseKey && (
                    <div className="mt-2 p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between text-[11px] text-emerald-800 dark:text-emerald-200">
                      <div className="min-w-0 pr-2">
                        <span className="flex items-center gap-1.5 font-bold truncate">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{isFr ? 'Clé :' : 'Key:'} {manualLicenseKey}</span>
                        </span>
                        {subscriptionExpiresAt && !isMasterKey && (
                          <span className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 ml-5 block">
                            {isFr ? 'Expire le :' : 'Expires:'} {new Date(subscriptionExpiresAt).toLocaleDateString(isFr ? 'fr-CA' : undefined)}
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-200 dark:bg-emerald-900 text-emerald-950 dark:text-emerald-100 px-1.5 py-0.5 rounded-md shrink-0">
                        {isFr
                          ? (isMasterKey ? 'VIP Maître' : tier === 'PLATINUM' ? 'Platinum' : tier === 'GOLD' ? 'Gold' : 'Silver 1 mois')
                          : (isMasterKey ? 'Master VIP' : tier === 'PLATINUM' ? 'Platinum' : tier === 'GOLD' ? 'Gold' : 'Silver 1-Month')}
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
                          placeholder={isFr ? 'Saisir la clé de licence' : 'Enter license key'}
                          className="flex-1 h-8 px-2.5 text-xs uppercase tracking-wider font-bold rounded-lg border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                        />
                        <button
                          type="submit"
                          className="h-8 px-3 rounded-lg bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-xs shadow-xs cursor-pointer transition-all"
                        >
                          {isFr ? 'Appliquer' : 'Apply'}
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
                        {isFr ? 'Unité de poids' : 'Weight Unit'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {isFr
                          ? `Actuel : ${weightUnit === 'LBS' ? 'Livres (lb)' : 'Kilogrammes (kg)'}`
                          : `Currently: ${weightUnit === 'LBS' ? 'Pounds (lbs)' : 'Kilograms (kg)'}`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={toggleWeightUnit}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors cursor-pointer"
                  >
                    {isFr
                      ? (weightUnit === 'LBS' ? 'Passer en kg' : 'Passer en lb')
                      : (weightUnit === 'LBS' ? 'Switch to KG' : 'Switch to LBS')}
                  </button>
                </div>

                {/* Temperature Unit Switch (°F / °C) */}
                <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <div>
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {isFr ? 'Unité de température' : 'Temperature Unit'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {isFr
                          ? `Actuel : ${tempUnit === 'F' ? 'Fahrenheit (°F)' : 'Celsius (°C)'}`
                          : `Currently: ${tempUnit === 'F' ? 'Fahrenheit (°F)' : 'Celsius (°C)'}`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={toggleTempUnit}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors cursor-pointer"
                  >
                    {isFr
                      ? (tempUnit === 'F' ? 'Passer en °C' : 'Passer en °F')
                      : (tempUnit === 'F' ? 'Switch to °C' : 'Switch to °F')}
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
                        {isFr ? 'Apparence' : 'Appearance'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {isFr ? (isDarkMode ? 'Thème sombre' : 'Thème clair') : (isDarkMode ? 'Dark theme' : 'Light theme')}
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
                          {isFr ? 'Parrainer un ami' : 'Refer a Friend'}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {isFr ? 'Obtenez 1 mois Platinum gratuit' : 'Get 1 Month Platinum Free'}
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
                      {isFr ? 'Inviter' : 'Invite & Earn'}
                    </button>
                  </div>
                )}

                {/* Family & Companion Sync in Settings */}
                <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <div>
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span>{isFr ? 'Compagnons et famille' : 'Companions & Family'}</span>
                        {incomingInvitesCount > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-emerald-500 text-white">
                            {incomingInvitesCount}
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {isFr ? 'Invitations et voyages partagés' : 'Manage invites & shared trips'}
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
                    {isFr ? 'Gérer' : 'Manage'}
                  </button>
                </div>

                {/* Onboarding Guide in Settings */}
                {onOpenOnboarding && (
                  <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <div>
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {isFr ? 'Guide de démarrage' : 'Onboarding Guide'}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {isFr ? 'Visite interactive en 5 étapes' : 'Interactive 5-step walkthrough'}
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
                      {isFr ? 'Relancer' : 'Restart Tour'}
                    </button>
                  </div>
                )}

                {/* Product & Navigation (Crucial for mobile viewports <1280px) */}
                <div className="py-1 border-b border-slate-100 dark:border-slate-800">
                  <div className="px-3.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {isFr ? 'Produit et navigation' : 'Product & Navigation'}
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
                        {isFr ? 'Tableau de bord' : 'Travel Dashboard'}
                      </span>
                      <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                        {isFr ? 'Accueil' : 'Home Base'}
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
                          ? (isFr ? 'Mettre à niveau le forfait' : 'Upgrade Plan')
                          : (isFr ? 'Tarifs et forfaits' : 'Pricing & Plans')}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        {isFr ? 'dès 1,99 $ CA' : 'from CA$1.99'}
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
                      {isFr ? 'Comment ça fonctionne' : 'How It Works'}
                    </span>
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                      {isFr ? '5 étapes' : '5 Steps'}
                    </span>
                  </a>
                  <a
                    href={lPath('/faq')}
                    onClick={() => setSettingsOpen(false)}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                      {isFr ? 'Foire aux questions' : 'Frequently Asked Questions'}
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">FAQ</span>
                  </a>
                </div>

                {/* Travel Guides & Public Directory Tools */}
                <div className="py-1 border-b border-slate-100 dark:border-slate-800">
                  <div className="px-3.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {isFr ? 'Guides et outils de voyage' : 'Travel Guides & Tools'}
                  </div>
                  <a
                    href={lPath('/airlines/')}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Plane className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      {isFr ? '55 compagnies (+1 archivée)' : '55 Airlines (+1 Archived)'}
                    </span>
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                      {isFr ? 'Parcourir' : 'Browse'}
                    </span>
                  </a>
                  <a
                    href={lPath('/baggage-fee-calculator/')}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Scale className="w-3.5 h-3.5 text-amber-500" />
                      {isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}
                    </span>
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                      {isFr ? 'Calculer' : 'Calc'}
                    </span>
                  </a>
                  <a
                    href={lPath('/tare-weight')}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Luggage className="w-3.5 h-3.5 text-indigo-500" />
                      {isFr ? 'Guide du poids à vide (tare)' : 'Tare Weight Luggage Guide'}
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">Guide</span>
                  </a>
                  <a
                    href={lPath('/entry-requirements')}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                      {isFr ? 'Conditions d’entrée officielles' : 'Official Entry Requirements'}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      {isFr ? 'Officiel' : 'Gov Info'}
                    </span>
                  </a>
                  <a
                    href={lPath('/contact')}
                    className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      {isFr ? 'Soutien / Contact' : 'Contact Support'}
                    </span>
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                      {isFr ? 'Soutien' : 'Support'}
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
                      <span>{isFr ? 'Tout marquer emballé' : 'Mark All Items Packed'}</span>
                    </button>
                    <button
                      onClick={() => {
                        resetAllPacked(currentTrip.id);
                        setSettingsOpen(false);
                      }}
                      className="w-full px-3.5 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                      <span>{isFr ? 'Tout décocher' : 'Uncheck All Items'}</span>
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
                      title={currentTrip ? (isFr ? `Supprimer ${currentTrip.name}` : `Delete ${currentTrip.name}`) : (isFr ? 'Aucun voyage actif' : 'No active trip to delete')}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      <span>{isFr ? 'Supprimer ce voyage' : 'Delete Current Trip'}</span>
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
                      title={isFr ? 'Supprimer définitivement le compte et effacer les données infonuagiques' : 'Permanently delete account and erase all cloud data'}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      <span>{isFr ? 'Supprimer le compte et les données' : 'Delete Account & Erase Cloud Data'}</span>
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
            aria-label={mobileMenuOpen ? (isFr ? 'Fermer le menu' : 'Close navigation menu') : (isFr ? 'Ouvrir le menu' : 'Open navigation menu')}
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
                <span className="truncate">{isFr ? 'Parrainage Platinum' : 'Referral Platinum'} · {referralTimeLeftText}</span>
              </span>
            ) : isTrialActive ? (
              <span
                className="inline-flex items-center gap-1.5 text-[11px] font-black bg-gradient-to-r from-amber-500 via-amber-600 to-purple-600 text-white px-2.5 py-1 rounded-full shadow-xs border border-amber-300/40 min-h-[32px]"
              >
                <Crown className="w-3.5 h-3.5 fill-amber-200 text-amber-200 shrink-0" />
                <span className="truncate">{isFr ? 'Essai Platinum' : 'Platinum Trial'} · {trialTimeLeftText}</span>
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
                <span className="truncate">{isFr ? 'Réclamer 1 mois Platinum' : 'Claim 1-Mo Platinum'}</span>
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
                  {isFr ? 'Supprimer ce voyage ?' : 'Delete Trip?'}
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
                return isFr ? (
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
                {isFr ? 'Conserver' : 'Keep Trip'}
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
                <span>{isFr ? 'Oui, supprimer' : 'Yes, Delete Trip'}</span>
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
                  {isFr ? 'Supprimer définitivement le compte ?' : 'Permanently Delete Account?'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 text-xs text-rose-900 dark:text-rose-200 space-y-2 mb-5">
              <p className="font-bold">
                {isFr ? 'Attention : cette action est irréversible.' : 'Warning: This action is permanent and cannot be undone.'}
              </p>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-rose-800 dark:text-rose-300">
                <li>{isFr ? 'Tous vos voyages et listes de vérification seront effacés du nuage.' : 'All trips and luggage checklists in Cloud Firestore will be permanently erased.'}</li>
                <li>{isFr ? 'Votre profil de compte utilisateur sera supprimé définitivement.' : 'Your user account profile will be permanently deleted.'}</li>
                <li>{isFr ? 'Vous serez immédiatement déconnecté sur cet appareil.' : 'You will be immediately signed out on this device.'}</li>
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
                    {isFr ? 'Confirmez votre identité pour terminer la suppression' : 'Confirm your identity to finish deleting your account'}
                  </p>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                    {hasPasswordProvider
                      ? (isFr
                          ? 'Pour des raisons de sécurité, entrez votre mot de passe actuel ci-dessous puis confirmez.'
                          : 'For your security, please enter your current password below to complete deletion.')
                      : (isFr
                          ? `Pour des raisons de sécurité, revalidez votre session ${hasGoogleProvider ? 'Google' : hasGithubProvider ? 'GitHub' : ''} lorsque vous cliquerez sur le bouton de confirmation.`
                          : `For your security, click the button below to re-verify via ${hasGoogleProvider ? 'Google' : hasGithubProvider ? 'GitHub' : 'your sign-in provider'} and finish deleting your account.`)}
                  </p>
                  {hasPasswordProvider && (
                    <input
                      type="password"
                      value={deleteReauthPassword}
                      onChange={(e) => setDeleteReauthPassword(e.target.value)}
                      placeholder={isFr ? 'Mot de passe actuel' : 'Current password'}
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
                {isFr ? 'Annuler' : 'Cancel'}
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
                        err?.message || (isFr ? 'Échec de la suppression du compte.' : 'Failed to delete account. Server deletion could not be completed.')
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
                    ? (isFr ? 'Suppression en cours…' : 'Deleting Account...')
                    : deleteRequiresReauth
                      ? (isFr ? 'Confirmer et supprimer' : 'Verify & Delete Account')
                      : (isFr ? 'Supprimer définitivement' : 'Permanently Delete Account')}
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
          aria-label={isFr ? 'Navigation mobile et paramètres' : 'Mobile Navigation and Settings'}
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
                aria-label={isFr ? 'GateReady – Retour à l’accueil' : 'GateReady – Return to homepage'}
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
                    {isFr ? 'Navigation et paramètres' : 'Travel Navigation & Settings'}
                  </span>
                </div>
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 active:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label={isFr ? 'Fermer le menu' : 'Close menu'}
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
                            {user?.displayName || cachedUser?.displayName || (isFr ? 'Voyageur GateReady' : 'GateReady Traveler')}
                          </p>
                          <span className="text-[9px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-1.5 py-0.2 rounded-md shrink-0">
                            {isResolvingTier ? '…' : isMasterKey ? (isFr ? 'VIP Maître' : 'VIP Master') : tier}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {user?.email || cachedUser?.email}
                        </p>
                        {user ? (
                          user.emailVerified ? (
                            <span className="inline-flex items-center gap-1 mt-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                              <CheckCircle className="w-3 h-3 text-emerald-500" />
                              <span>{isFr ? 'Courriel vérifié' : 'Verified'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 mt-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                              <span>{isFr ? 'Courriel non vérifié' : 'Email unverified'}</span>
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
                          <span>{isFr ? 'Parrainage Platinum :' : 'Referral Platinum:'}</span>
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
                          <span>{isFr ? 'Essai Platinum :' : 'Platinum Trial:'}</span>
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
                        <span>{isFr ? 'Synchroniser' : 'Sync Now'}</span>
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
                        <span>{isFr ? 'Déconnexion' : 'Sign Out'}</span>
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
                            ? (isFr ? 'Ouverture...' : 'Opening...')
                            : (isFr ? 'Gérer l’abonnement' : 'Manage subscription')}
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
                            ? (isFr ? 'Mettre à niveau le forfait' : 'Upgrade Plan')
                            : (isFr ? 'Voir les forfaits (dès 1,99 $ CA/mois)' : 'Plans (from CA$1.99/mo)')}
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
                            {isFr ? 'Mode invité actif' : "You're browsing as a guest"}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">
                            {isFr ? 'Sauvegardé localement · Connectez-vous pour la synchro infonuagique' : 'Saved locally · Sign in for free cloud sync'}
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
                        title={isFr ? 'Connexion ou création de compte gratuit (inclut 7 jours Platinum)' : 'Log in or create your free account (includes 7-day Platinum trial)'}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-purple-900 shrink-0" />
                        <span>{isFr ? 'Se connecter / Créer un compte' : 'Log In / Create Account'}</span>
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
                      <span>{isFr ? 'Voir tous les forfaits et tarifs' : 'View All Plans & Pricing'}</span>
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
                      <span>{isFr ? 'Tableau de bord' : 'Travel Dashboard'}</span>
                    </div>
                    {currentView === 'dashboard' && (
                      <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">
                        {isFr ? 'Actif' : 'Active'}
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
                    <span>{isFr ? 'Créer un voyage' : 'Create a Trip'}</span>
                  </div>
                  <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                    {isFr ? 'Nouveau' : 'New'}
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
                    <span>{isFr ? 'PLANIFIER VOTRE VOYAGE' : 'PLAN YOUR TRIP'}</span>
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
                          {isFr ? 'Créer un voyage' : 'Create a Trip'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Dates, itinéraire et transporteurs' : 'Plan dates, route & airlines'}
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
                          {isFr ? 'Listes et bagages' : 'Packing Lists & Bags'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Liste sur mesure et balance intelligente' : 'Tailored packing checklist & scale'}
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
                          {isFr ? 'Portefeuille de voyage' : 'Travel Wallet'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Codes PNR et cartes de fidélité' : 'PNR codes & loyalty numbers'}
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
                    <span>{isFr ? 'OUTILS ET CALCULATEURS' : 'TRAVEL TOOLS & CALCULATORS'}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${mobileSections.tools ? 'rotate-180' : ''}`} />
                </button>

                {mobileSections.tools && (
                  <div className="p-2 space-y-1 divide-y divide-slate-100 dark:divide-slate-800/60">
                    <a
                      href={lPath('/airlines/')}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2.5 block pt-2"
                    >
                      <Plane className="w-4 h-4 text-purple-600 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {isFr ? 'Guides bagages par compagnie' : 'Airline Baggage Guides'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? '55 compagnies actives (+1 archivée)' : '55 active airlines (+1 archived)'}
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
                          {isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Estimer le total des bagages enregistrés' : 'Calculate total checked fees'}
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
                          {isFr ? 'Vérificateur cabine et entrée' : 'Carry-on & Entry Checker'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Validité du passeport et gabarits' : 'Passport validity & sizer rules'}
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
                          {isFr ? 'Liste 7 jours en cabine' : '7-Day Carry-On List'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Garde-robe capsule et tableau des poids' : 'Capsule packing & weight matrix'}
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
                          {isFr ? 'Poids à vide (tare)' : 'Suitcase Tare Weight'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Déduction calibrée du bagage vide' : 'Calibrated empty bag deduction'}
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
                          {isFr ? 'Infos cabine d’avion' : 'Aircraft Cabin Intel'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr
                            ? `Coffres, sièges et prises (${CABIN_INTEL_FAMILY_COUNT} familles)`
                            : `Overhead bins, seats & power (${CABIN_INTEL_FAMILY_COUNT} families)`}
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
                          {isFr
                            ? `Argent comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)`
                            : `Cash-or-Card Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Cartes, comptant, pourboires et DCC' : 'Cards, daily cash, tipping & DCC tips'}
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
                    <span>{isFr ? 'POURQUOI GATEREADY' : 'WHY GATEREADY'}</span>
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
                          {isFr ? 'Comment ça fonctionne' : 'How It Works'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Préparation en 3 étapes' : '3-step travel readiness'}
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
                          {isFr ? 'Démo interactive' : 'Interactive Demo'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Balance, tare et TSA / ACSTA' : 'Smart scale, tare & TSA/CATSA'}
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
                          {isFr ? 'Tarifs et forfaits' : 'Pricing & Plans'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Free, Silver, Gold, Platinum' : 'Free, Silver, Gold, Platinum'}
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
                          {isFr ? 'Foire aux questions' : 'FAQs'}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {isFr ? 'Questions fréquentes' : 'Frequently asked questions'}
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
                    <span>{isFr ? 'PARAMÈTRES ET PRÉFÉRENCES' : 'ACCOUNT SETTINGS & PREFERENCES'}</span>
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
                                {isFr
                                  ? (isMasterKey ? 'Laissez-passer VIP Maître' : tier === 'PLATINUM' ? 'GateReady Platinum' : tier === 'GOLD' ? 'GateReady Gold' : 'GateReady Silver')
                                  : (isMasterKey ? 'Master VIP Pass' : tier === 'PLATINUM' ? 'Gate Ready Platinum' : tier === 'GOLD' ? 'Gate Ready Gold' : 'Gate Ready Silver')}
                              </p>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 dark:text-purple-200 bg-purple-100 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800/60 px-2.5 py-0.5 rounded-full">
                                {isFr ? 'Forfait Free' : 'Free Plan'}
                              </span>
                            )}
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {isFr
                                ? (isPro ? 'Forfait actif' : '1 voyageur · Max 2 bagages · 1 voyage actif')
                                : (isPro ? 'Active plan' : '1 traveler · Up to 2 bags · 1 active trip')}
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
                              {isPaidUpgradable ? (isFr ? 'Mettre à niveau' : 'Upgrade') : (isFr ? 'Forfaits' : 'Plans')}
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
                                ? (isFr ? 'Ouverture...' : 'Opening...')
                                : (isFr ? 'Gérer l’abonnement' : 'Manage subscription')}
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
                            {isFr ? 'Unité de poids' : 'Weight Unit'}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {isFr
                              ? `Actuel : ${weightUnit === 'LBS' ? 'Livres (lb)' : 'Kilogrammes (kg)'}`
                              : `Currently: ${weightUnit === 'LBS' ? 'Pounds (lbs)' : 'Kilograms (kg)'}`}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={toggleWeightUnit}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100 transition-colors cursor-pointer"
                      >
                        {isFr
                          ? (weightUnit === 'LBS' ? 'Passer en kg' : 'Passer en lb')
                          : (weightUnit === 'LBS' ? 'Switch to KG' : 'Switch to LBS')}
                      </button>
                    </div>

                    {/* Temperature Unit */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Thermometer className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {isFr ? 'Température' : 'Temperature'}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {isFr
                              ? `Actuel : ${tempUnit === 'F' ? 'Fahrenheit (°F)' : 'Celsius (°C)'}`
                              : `Currently: ${tempUnit === 'F' ? 'Fahrenheit (°F)' : 'Celsius (°C)'}`}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={toggleTempUnit}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 hover:bg-purple-100 transition-colors cursor-pointer"
                      >
                        {isFr
                          ? (tempUnit === 'F' ? 'Passer en °C' : 'Passer en °F')
                          : (tempUnit === 'F' ? 'Switch to °C' : 'Switch to °F')}
                      </button>
                    </div>

                    {/* Appearance */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        {isDarkMode ? <Moon className="w-4 h-4 text-purple-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {isFr ? 'Apparence' : 'Appearance'}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {isFr ? (isDarkMode ? 'Thème sombre' : 'Thème clair') : (isDarkMode ? 'Dark theme' : 'Light theme')}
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
                              {isFr ? 'Visite guidée vidéo' : 'Video Walkthrough'}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {isFr ? 'Guide des fonctionnalités' : 'App feature guide'}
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
                          {isFr ? 'Voir' : 'Watch'}
                        </button>
                      </div>
                    )}

                    {onOpenOnboarding && (
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              {isFr ? 'Guide de démarrage' : 'Onboarding Guide'}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {isFr ? 'Parcours interactif' : 'Interactive walkthrough'}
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
                          {isFr ? 'Lancer' : 'Start'}
                        </button>
                      </div>
                    )}

                    {onOpenReferral && (
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <Gift className="w-4 h-4 text-fuchsia-500 shrink-0" />
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              {isFr ? 'Parrainer un ami' : 'Refer a Friend'}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {isFr ? '1 mois Platinum gratuit' : 'Get 1 Month Platinum Free'}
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
                          {isFr ? 'Inviter' : 'Invite'}
                        </button>
                      </div>
                    )}

                    {onOpenNotifications && (
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-purple-600 shrink-0" />
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              {isFr ? 'Rappels de départ' : 'Departure Reminders'}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {isFr
                                ? (unreadNotificationsCount > 0 ? `${unreadNotificationsCount} rappel${unreadNotificationsCount > 1 ? 's' : ''} non lu${unreadNotificationsCount > 1 ? 's' : ''}` : 'Aucun rappel non lu')
                                : (unreadNotificationsCount > 0 ? `${unreadNotificationsCount} unread reminder${unreadNotificationsCount > 1 ? 's' : ''}` : 'No unread reminders')}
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
                          {isFr ? 'Voir' : 'View'}
                        </button>
                      </div>
                    )}

                    {/* Companions & Family Sync in Mobile Settings */}
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-600 shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <span>{isFr ? 'Compagnons et famille' : 'Companions & Family'}</span>
                            {incomingInvitesCount > 0 && (
                              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-emerald-500 text-white">
                                {incomingInvitesCount}
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {isFr ? 'Invitations et voyages partagés' : 'Invites & shared trips'}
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
                        {isFr ? 'Gérer' : 'Manage'}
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
                          <span className="font-semibold">{isFr ? 'Tout marquer emballé' : 'Mark All Items Packed'}</span>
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
                          <span className="font-semibold">{isFr ? 'Tout décocher' : 'Uncheck All Items'}</span>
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
                            <span className="font-semibold">{isFr ? 'Supprimer ce voyage' : 'Delete Current Trip'}</span>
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
                          <span>{isFr ? 'Supprimer le compte et les données' : 'Delete Account & Erase Cloud Data'}</span>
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
                {isFr
                  ? 'GateReady.ca · Préparation de voyage et franchises de bagages'
                  : 'GateReady.ca · Smart Trip Packing & Baggage Intel'}
              </p>
            </div>
          </div>
        </div>,
        document.body
      )}

    </header>
  );
};
