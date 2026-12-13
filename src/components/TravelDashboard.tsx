import React, { useState, useMemo, useEffect } from 'react';
import { 
  Trip, 
  Bag, 
  TravelType,
  CompanionInvite
} from '../types/travel';
import { 
  Plane, 
  Train, 
  Car, 
  Ship, 
  Bus, 
  Calendar, 
  Clock, 
  Luggage, 
  Users, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  ArrowRight, 
  Sparkles, 
  Trash2, 
  Edit3, 
  Archive, 
  FileCheck, 
  Scale, 
  ShieldCheck, 
  Check, 
  ChevronRight,
  ExternalLink,
  Flame,
  ChevronDown,
  Layers,
  Compass,
  Wallet,
  Calculator,
  Crown,
  FileText,
  AlertTriangle,
  RotateCcw,
  Zap,
  HelpCircle,
  Mail,
  UserPlus,
  LogOut,
  X,
  Share2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { usePacking } from '../context/PackingContext';
import { useTravelWallet } from '../context/TravelWalletContext';
import { calculateTravelReadinessScore } from '../utils/readinessScore';
import { computeBagWeightStatus } from '../utils/bagWeightAnalysis';
import { computeDepartureCountdown } from '../utils/countdown';
import { trackEvent } from '../utils/analytics';
import { cleanDuplicateCitySuffix, formatLocalizedLocation } from '../data/transitStationsData';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import {
  subscribeToIncomingInvites,
  acceptCompanionInvite,
  declineCompanionInvite,
  inspectPendingInviteStatus,
  PendingInviteInspectionResult
} from '../lib/companions';
import { SharePackingListModal } from './SharePackingListModal';
import { getCloudSyncLabel, getCloudSyncStatusLabel } from '../constants/uiLabels';
import { PersonalItemsModal } from './PersonalItemsModal';

interface TravelDashboardProps {
  trips: Trip[];
  pendingInviteId?: string | null;
  onClearPendingInvite?: () => void;
  onOpenSwitchAccount?: () => void;
  onOpenTripWorkspace: (trip: Trip, initialTab?: string) => void;
  onOpenNewTripModal: () => void;
  onDeleteTrip: (tripId: string) => Promise<void>;
  onOpenLuggageLibrary: () => void;
  onOpenNotifications: () => void;
  unreadNotificationsCount?: number;
  onOpenOnboarding?: () => void;
  onLoadDemoTrip?: () => void;
}

export const TravelDashboard: React.FC<TravelDashboardProps> = ({
  trips,
  pendingInviteId,
  onClearPendingInvite,
  onOpenSwitchAccount,
  onOpenTripWorkspace,
  onOpenNewTripModal,
  onDeleteTrip,
  onOpenLuggageLibrary,
  onOpenNotifications,
  unreadNotificationsCount = 0,
  onOpenOnboarding,
  onLoadDemoTrip
}) => {
  const { user, loading: authLoading, signOut } = useAuth();
  const { 
    tier, 
    isPro, 
    isResolvingTier,
    openPaywall, 
    isTrialActive, 
    trialTimeLeftText,
    isReferralPlatinumActive,
    referralTimeLeftText
  } = useSubscription();
  const isAccountResolving = Boolean(authLoading || isResolvingTier);
  const { clearDemoData, weightUnit, sharedTrips, selectTrip, refreshSharedTrips } = usePacking();
  const { openWalletModal, accounts: walletAccounts } = useTravelWallet();
  const { lang, isFr, lPath } = useLanguage();
  const trialCta = isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const trialTerms = isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;

  const [tripToDelete, setTripToDelete] = useState<Trip | null>(null);
  const [shareModalTrip, setShareModalTrip] = useState<Trip | null>(null);
  const [showPersonalItemsModal, setShowPersonalItemsModal] = useState(false);
  const [showPastTrips, setShowPastTrips] = useState(false);
  const [clearingDemo, setClearingDemo] = useState(false);

  const [incomingInvites, setIncomingInvites] = useState<CompanionInvite[]>([]);
  const [incomingLoadedForEmail, setIncomingLoadedForEmail] = useState<string | null>(null);
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);
  const [inviteBannerMsg, setInviteBannerMsg] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [pendingInspection, setPendingInspection] = useState<PendingInviteInspectionResult | null>(null);

  useEffect(() => {
    const email = user?.email || '';
    if (!user || !email) {
      setIncomingInvites([]);
      setIncomingLoadedForEmail(null);
      return;
    }
    const unsub = subscribeToIncomingInvites(email, (invites) => {
      setIncomingInvites(invites);
      setIncomingLoadedForEmail(email);
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!pendingInviteId || !user?.email || incomingLoadedForEmail !== user.email) {
      setPendingInspection(null);
      return;
    }
    const matched = incomingInvites.some((inv) => inv.id === pendingInviteId);
    if (matched) {
      setPendingInspection(null);
      return;
    }
    let cancelled = false;
    inspectPendingInviteStatus({ inviteId: pendingInviteId, userEmail: user.email }).then((res) => {
      if (!cancelled) {
        setPendingInspection(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pendingInviteId, user?.email, incomingLoadedForEmail, incomingInvites]);

  const handleAcceptIncomingInvite = async (invite: CompanionInvite) => {
    if (!user) return;
    setBusyInviteId(invite.id);
    setInviteBannerMsg(null);
    try {
      await acceptCompanionInvite({
        invite,
        userUid: user.uid,
        userEmail: user.email || '',
        userName: user.displayName || user.email || 'Companion'
      });
      if (pendingInviteId === invite.id) {
        onClearPendingInvite?.();
      }
      const freshTrips = await refreshSharedTrips(invite.ownerUid).catch(() => []);
      const ownerTrip = freshTrips.find((t) => t.ownerUid === invite.ownerUid) || freshTrips[0];
      if (ownerTrip) {
        selectTrip(ownerTrip);
        onOpenTripWorkspace(ownerTrip, 'Overview');
      } else {
        setInviteBannerMsg({
          type: 'success',
          message: isFr
            ? `Invitation acceptée ! Vous êtes maintenant synchronisé(e) avec ${invite.ownerName || invite.ownerEmail}. Ses voyages partagés apparaîtront ci-dessous dès qu’il en créera un.`
            : `Invitation accepted! You are now linked with ${invite.ownerName || invite.ownerEmail}. Their shared trips will appear under Shared Trips automatically.`
        });
      }
    } catch {
      setInviteBannerMsg({
        type: 'error',
        message: isFr
          ? 'Impossible d’accepter l’invitation pour le moment. Veuillez réessayer.'
          : 'Unable to accept this invitation right now. Please try again.'
      });
    } finally {
      setBusyInviteId(null);
    }
  };

  const handleDeclineIncomingInvite = async (invite: CompanionInvite) => {
    setBusyInviteId(invite.id);
    setInviteBannerMsg(null);
    try {
      await declineCompanionInvite(invite.id);
      if (pendingInviteId === invite.id) {
        onClearPendingInvite?.();
      }
    } catch {
      setInviteBannerMsg({
        type: 'error',
        message: isFr ? 'Impossible de refuser l’invitation.' : 'Unable to decline this invitation.'
      });
    } finally {
      setBusyInviteId(null);
    }
  };

  // Classify trips into upcoming vs past
  const now = new Date();

  const { upcomingTrips, pastTrips, hasDemoTrip } = useMemo(() => {
    const upcoming: { trip: Trip; daysRemaining: number; isToday: boolean; isTomorrow: boolean; formattedCountdown: string }[] = [];
    const past: { trip: Trip; daysPassed: number }[] = [];
    let foundDemo = false;

    trips.forEach((trip) => {
      if (trip.isDemo || trip.id.startsWith('trip-demo-') || trip.name.includes('Paris & London')) {
        foundDemo = true;
      }

      if (trip.isArchived) {
        past.push({ trip, daysPassed: 999 });
        return;
      }

      if (!trip.departureDate) {
        upcoming.push({ 
          trip, 
          daysRemaining: 999, 
          isToday: false, 
          isTomorrow: false,
          formattedCountdown: isFr ? 'Brouillon' : 'Draft Trip' 
        });
        return;
      }

      const countdown = computeDepartureCountdown(trip.departureDate, trip.departureTime, lang);

      if (countdown.isPast) {
        past.push({ trip, daysPassed: Math.abs(countdown.daysRemaining) });
      } else {
        upcoming.push({ 
          trip, 
          daysRemaining: Math.max(0, countdown.daysRemaining), 
          isToday: countdown.isToday, 
          isTomorrow: countdown.isTomorrow,
          formattedCountdown: countdown.formattedCountdown
        });
      }
    });

    upcoming.sort((a, b) => a.daysRemaining - b.daysRemaining);
    past.sort((a, b) => a.daysPassed - b.daysPassed);

    return { upcomingTrips: upcoming, pastTrips: past, hasDemoTrip: foundDemo };
  }, [trips, lang, isFr]);

  const primaryTripItem = upcomingTrips[0];
  const primaryTrip = primaryTripItem?.trip;
  const primaryScore = primaryTrip ? calculateTravelReadinessScore(primaryTrip, lang, weightUnit) : null;
  const heroTrip = primaryTrip || (sharedTrips.length > 0 ? sharedTrips[0] : undefined);
  const heroScore = heroTrip ? calculateTravelReadinessScore(heroTrip, lang, weightUnit) : null;
  const heroIsShared = Boolean(!primaryTrip && heroTrip);

  // Single truth for weight compliance across the primary trip
  const primaryTripWeightStatus = useMemo(() => {
    if (!primaryTrip) return null;
    let maxOverweightDisplay = 0;
    let overweightBagCount = 0;
    let nearLimitCount = 0;

    primaryTrip.bags.forEach((bag) => {
      const status = computeBagWeightStatus(bag, weightUnit, primaryTrip.companyName, primaryTrip.travelType, lang);
      if (status.isOverweight) {
        overweightBagCount++;
        const over = status.overweightAmountDisplay;
        if (over > maxOverweightDisplay) maxOverweightDisplay = over;
      } else if (status.isNearLimit) {
        nearLimitCount++;
      }
    });

    return {
      isOverweight: overweightBagCount > 0,
      overweightCount: overweightBagCount,
      maxOverweightAmount: Math.round(maxOverweightDisplay * 10) / 10,
      isNearLimit: nearLimitCount > 0,
      allCompliant: overweightBagCount === 0 && nearLimitCount === 0
    };
  }, [primaryTrip, weightUnit, lang]);

  // Smart greeting rule: decided strictly by created (non-demo) trips or active shared collaborations
  const hasCreatedTrips = useMemo(() => {
    return (
      sharedTrips.length > 0 ||
      trips.some(
        (t) => !t.isDemo && !t.id.startsWith('trip-demo-') && !t.name.includes('Paris & London')
      )
    );
  }, [trips, sharedTrips.length]);

  const handleClearDemo = () => {
    setClearingDemo(true);
    clearDemoData();
    setTimeout(() => setClearingDemo(false), 300);
  };

  const handleQuickCardClick = (feature: string, pathOrAction: (() => void) | string) => {
    trackEvent('dashboard_feature_clicked', { feature });
    if (typeof pathOrAction === 'function') {
      pathOrAction();
    } else {
      window.location.href = pathOrAction;
    }
  };

  const getModeIcon = (type: TravelType) => {
    switch (type) {
      case 'TRAIN': return <Train className="w-4 h-4" />;
      case 'CAR': return <Car className="w-4 h-4" />;
      case 'CRUISE': return <Ship className="w-4 h-4" />;
      case 'BUS': return <Bus className="w-4 h-4" />;
      default: return <Plane className="w-4 h-4" />;
    }
  };

  // Plan limits vs usage
  const activeTripsCount = upcomingTrips.length;
  const totalBagsCount = trips.reduce((acc, t) => acc + t.bags.length, 0);
  const totalTravelersCount = primaryTrip?.familyMembers?.length || 1;

  const planLimits = (isFr
    ? {
        FREE: { travelers: 1, activeTrips: 1, bags: 2, label: 'Forfait Free', nextUpgrade: 'Silver (1,99 $ CA/mois)' },
        SILVER: { travelers: 1, activeTrips: 2, bags: 999, label: 'Forfait Silver', nextUpgrade: 'Gold (3,99 $ CA/mois)' },
        GOLD: { travelers: 2, activeTrips: 999, bags: 999, label: 'Forfait Gold (Le plus populaire)', nextUpgrade: 'Platinum (4,99 $ CA/mois)' },
        PLATINUM: { travelers: 999, activeTrips: 999, bags: 999, label: 'Platinum', nextUpgrade: null }
      }[tier] || { travelers: 1, activeTrips: 1, bags: 2, label: 'Forfait Free', nextUpgrade: 'Silver (1,99 $ CA/mois)' }
    : {
        FREE: { travelers: 1, activeTrips: 1, bags: 2, label: 'Free Plan', nextUpgrade: 'Silver (CA$1.99/mo)' },
        SILVER: { travelers: 1, activeTrips: 2, bags: 999, label: 'Silver Plan', nextUpgrade: 'Gold (CA$3.99/mo)' },
        GOLD: { travelers: 2, activeTrips: 999, bags: 999, label: 'Gold Plan (Most Popular)', nextUpgrade: 'Platinum (CA$4.99/mo)' },
        PLATINUM: { travelers: 999, activeTrips: 999, bags: 999, label: 'Platinum All-Inclusive', nextUpgrade: null }
      }[tier] || { travelers: 1, activeTrips: 1, bags: 2, label: 'Free Plan', nextUpgrade: 'Silver (CA$1.99/mo)' });

  const getRecTabLabel = (tab: string) => {
    if (!isFr) return tab;
    switch (tab) {
      case 'Overview': return 'Aperçu';
      case 'Travellers': return 'Voyageurs';
      case 'Luggage': return 'Bagages';
      case 'Checklist': return 'Liste de bagages';
      case 'AirlineRules': return 'Règles';
      case 'Documents': return 'Documents';
      case 'Summary': return 'Résumé';
      default: return tab;
    }
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 space-y-8 animate-in fade-in duration-200">
      {/* ================= 0. INCOMING COMPANION INVITATIONS & DEEP-LINK DIAGNOSTICS ================= */}
      {user && (incomingInvites.length > 0 || inviteBannerMsg || (pendingInviteId && pendingInspection)) && (
        <section className="space-y-3" aria-label={isFr ? 'Invitations de compagnons' : 'Companion invitations'}>
          {inviteBannerMsg && (
            <div
              role="status"
              className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs font-semibold ${
                inviteBannerMsg.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {inviteBannerMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{inviteBannerMsg.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setInviteBannerMsg(null)}
                className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                aria-label={isFr ? 'Fermer' : 'Dismiss'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {incomingInvites.length > 0 && (
            <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-amber-50 via-purple-50 to-indigo-50 dark:from-amber-950/30 dark:via-purple-950/40 dark:to-indigo-950/30 border-2 border-purple-300 dark:border-purple-700 shadow-md space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{isFr ? 'Invitations de voyage partagé en attente' : 'Pending Shared Trip Invitations'}</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-purple-600 text-white">
                        {incomingInvites.length}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {isFr
                        ? 'Acceptez l’invitation pour ouvrir et synchroniser les bagages du groupe en direct.'
                        : 'Accept an invitation below to open and collaborate live on your companion’s trip.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {incomingInvites.map((inv) => {
                  const isHighlighted = pendingInviteId === inv.id;
                  const isBusy = busyInviteId === inv.id;
                  return (
                    <div
                      key={inv.id}
                      className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isHighlighted
                          ? 'border-purple-500 ring-2 ring-purple-400/30'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-black text-slate-900 dark:text-white">
                            {inv.ownerName || inv.ownerEmail}
                          </span>
                          {inv.ownerEmail && (
                            <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              ({inv.ownerEmail})
                            </span>
                          )}
                          {isHighlighted && (
                            <span className="px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-[10px] font-black uppercase">
                              {isFr ? 'Lien ouvert' : 'From Your Link'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                          <span>
                            {isFr
                              ? `Invitation envoyée à ${inv.inviteeEmail}`
                              : `Invited ${inv.inviteeEmail} to collaborate on shared trips`}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleAcceptIncomingInvite(inv)}
                          disabled={isBusy}
                          className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                        >
                          <Check className="w-4 h-4 stroke-[2.5]" />
                          <span>
                            {isBusy
                              ? (isFr ? 'Synchronisation…' : 'Linking…')
                              : (isFr ? 'Accepter et ouvrir le voyage' : 'Accept & Open Shared Trip')}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeclineIncomingInvite(inv)}
                          disabled={isBusy}
                          className="h-10 px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {isFr ? 'Refuser' : 'Decline'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {pendingInviteId && pendingInspection && !incomingInvites.some((i) => i.id === pendingInviteId) && (
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-100 space-y-1">
                  <p className="font-black">
                    {pendingInspection.state === 'already_accepted'
                      ? (isFr ? 'Invitation déjà acceptée' : 'Invitation already accepted')
                      : pendingInspection.state === 'inactive'
                        ? (isFr ? 'Cette invitation n’est plus active' : 'This invitation is no longer active')
                        : (isFr
                            ? 'Aucune invitation active trouvée pour ce compte'
                            : 'This invitation link does not match your signed-in email')}
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                    {pendingInspection.state === 'already_accepted'
                      ? (isFr
                          ? 'Vos voyages partagés sont déjà disponibles dans la section Voyages partagés ci-dessous.'
                          : 'Your shared trips are already available in the Shared Trips section below.')
                      : pendingInspection.state === 'inactive'
                        ? (isFr
                            ? 'Le propriétaire a annulé ou modifié cette invitation, ou celle-ci a déjà été refusée.'
                            : 'The trip owner revoked this invite or it was already declined.')
                        : (isFr
                            ? `Vous êtes connecté(e) avec ${user.email}. Connectez-vous ou créez un compte avec l’adresse courriel exacte qui a reçu l’invitation.`
                            : `You are signed in as ${user.email}. Please sign in or create an account with the exact email address that received the invitation.`)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {pendingInspection.state !== 'already_accepted' && pendingInspection.state !== 'inactive' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await signOut().catch(() => {});
                      onOpenSwitchAccount?.();
                    }}
                    className="h-9 px-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Changer de compte' : 'Switch Account'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onClearPendingInvite?.()}
                  className="h-9 px-3 rounded-xl border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs font-bold hover:bg-amber-100 dark:hover:bg-amber-900/40 cursor-pointer"
                >
                  {isFr ? 'Fermer' : 'Dismiss'}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
      
      {/* ================= 1. WELCOME SECTION ================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 border border-purple-800/40">
        <div className="space-y-3 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-bold text-purple-200 border border-white/15">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{isFr ? 'Centre de commande voyage' : 'Travel Command Center'}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
            {authLoading
              ? isFr
                ? 'Votre centre de commande voyage GateReady'
                : 'Your GateReady Travel Command Center'
              : isFr
                ? hasCreatedTrips
                  ? `Bon retour sur GateReady${user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''} !`
                  : `Bienvenue sur GateReady${user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''} !`
                : hasCreatedTrips
                  ? `Welcome Back to GateReady${user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}!`
                  : `Welcome to GateReady${user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}!`}
          </h1>

          <p className="text-sm sm:text-base text-purple-100/90 font-medium leading-relaxed">
            {isFr
              ? 'Préparez votre prochain voyage. Suivez les limites de bagages, déduisez le poids à vide (tare) des valises et vérifiez votre état de préparation.'
              : "Let's get your next trip ready. Track baggage limits, deduct empty suitcase tare weight, and monitor departure readiness."}
          </p>

          <div className="pt-2 flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onOpenNewTripModal}
              className="h-10 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-purple-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{isFr ? 'Créer mon prochain voyage' : 'Create My Next Trip'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLuggageLibrary}
              className="h-10 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm flex items-center gap-2 backdrop-blur-md transition-colors cursor-pointer border border-white/20"
            >
              <Luggage className="w-4 h-4 text-purple-200" />
              <span>{isFr ? 'Bibliothèque de bagages' : 'Luggage Library'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPersonalItemsModal(true)}
              className="h-10 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm flex items-center gap-2 backdrop-blur-md transition-colors cursor-pointer border border-white/20"
            >
              <Scale className="w-4 h-4 text-purple-200" />
              <span>{isFr ? 'Mes articles' : 'My items'}</span>
            </button>

            {onOpenOnboarding && (
              <button
                type="button"
                onClick={onOpenOnboarding}
                className="h-10 px-3.5 rounded-xl text-purple-200 hover:text-white hover:bg-white/10 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{isFr ? 'Guide de démarrage' : 'Onboarding Guide'}</span>
              </button>
            )}

            {hasDemoTrip && (
              <button
                type="button"
                onClick={handleClearDemo}
                disabled={clearingDemo}
                className="h-10 px-3.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-rose-400/30"
                title={isFr ? 'Supprimer le voyage exemple et les valises de démonstration' : 'Remove sample demo trip and demo suitcases'}
              >
                <RotateCcw className={`w-3.5 h-3.5 ${clearingDemo ? 'animate-spin' : ''}`} />
                <span>{isFr ? 'Effacer la démo' : 'Clear Demo Data'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Highlight Widget: Next Flight Readiness (owned or shared) or Empty State */}
        {heroTrip && heroScore ? (
          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shrink-0 w-full md:w-80 space-y-3 relative z-10">
            <div className="flex items-center justify-between text-xs">
              <span className="font-black uppercase tracking-wider text-purple-200 text-[10px] flex items-center gap-1.5">
                <span>
                  {heroIsShared
                    ? (isFr ? 'Voyage partagé' : 'Shared Trip')
                    : (isFr ? 'Prochain départ' : 'Next Departure')}
                </span>
                {heroTrip.isDemo && (
                  <span className="px-1.5 py-0.2 rounded bg-amber-400 text-purple-950 font-black text-[9px]">
                    {isFr ? 'DÉMO' : 'DEMO'}
                  </span>
                )}
                {heroIsShared && (
                  <span className="px-1.5 py-0.2 rounded bg-emerald-400 text-emerald-950 font-black text-[9px]">
                    {isFr ? 'PARTAGÉ' : 'SHARED'}
                  </span>
                )}
              </span>
              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${heroScore.statusColor}`}>
                {heroScore.statusLabel}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-white">
                {heroScore.totalScore}
              </span>
              <span className="text-sm font-semibold text-purple-200">/ 100 PTS</span>
            </div>

            <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 rounded-full ${
                  heroScore.totalScore >= 80 ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
                style={{ width: `${heroScore.totalScore}%` }}
              />
            </div>

            <div className="text-[11px] text-purple-100 flex items-center justify-between">
              <span className="truncate">{formatLocalizedLocation(cleanDuplicateCitySuffix(heroTrip.originCity), lang) || (isFr ? 'Départ' : 'Origin')} → {formatLocalizedLocation(cleanDuplicateCitySuffix(heroTrip.destinationCity), lang) || heroTrip.name}</span>
              <button
                type="button"
                onClick={() => onOpenTripWorkspace(heroTrip, 'Overview')}
                className="font-bold text-amber-300 hover:underline flex items-center gap-1 shrink-0 ml-2 cursor-pointer"
              >
                <span>{isFr ? 'Gérer' : 'Manage'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shrink-0 w-full md:w-80 space-y-3 text-center relative z-10">
            <Compass className="w-8 h-8 text-amber-300 mx-auto" />
            <div className="text-xs font-bold text-white">{isFr ? 'Aucun voyage à venir' : 'No Upcoming Trips Planned'}</div>
            <p className="text-[11px] text-purple-200">
              {isFr
                ? 'Créez votre premier voyage pour calculer les frais de bagages et préparer vos listes.'
                : 'Create your first trip to unlock baggage fee calculations and packing checklists.'}
            </p>
            <button
              type="button"
              onClick={onOpenNewTripModal}
              className="w-full h-8 rounded-lg bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-xs flex items-center justify-center gap-1 shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>{isFr ? 'Créer mon premier voyage' : 'Create My First Trip'}</span>
            </button>
          </div>
        )}
      </div>

      {/* ================= 2. SUBSCRIPTION & PLAN CARD (THE ONE PLACE USER SEES PLAN) ================= */}
      <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        {isAccountResolving ? (
          <div aria-busy="true" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                  {isFr ? 'Votre forfait actuel' : 'Your Subscription Plan'}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  <span>{isFr ? 'Vérification du forfait…' : 'Checking plan…'}</span>
                </span>
              </div>
              <div className="h-3.5 w-64 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="h-9 w-36 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0" />
          </div>
        ) : (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                {isFr ? 'Votre forfait actuel' : 'Your Subscription Plan'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>{planLimits.label}</span>
              </span>

              {isTrialActive && (
                <span className="text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <span>⏳ {isFr ? 'Essai Platinum 7 jours' : '7-Day Platinum Trial'} · {trialTimeLeftText}</span>
                </span>
              )}

              {isReferralPlatinumActive && (
                <span className="text-xs font-bold text-fuchsia-700 dark:text-fuchsia-300 bg-fuchsia-50 dark:bg-fuchsia-950/60 border border-fuchsia-200 dark:border-fuchsia-800 px-2.5 py-0.5 rounded-full">
                  🎁 {isFr ? 'Platinum parrainage' : 'Referral Platinum'} · {referralTimeLeftText}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300 pt-1 flex-wrap">
              <span>
                <strong>{isFr ? 'Voyageurs :' : 'Travelers:'}</strong> {totalTravelersCount} / {planLimits.travelers === 999 ? (isFr ? 'Illimité' : 'Unlimited') : planLimits.travelers}
              </span>
              <span>·</span>
              <span>
                <strong>{isFr ? 'Voyages actifs :' : 'Active Trips:'}</strong> {activeTripsCount} / {planLimits.activeTrips === 999 ? (isFr ? 'Illimité' : 'Unlimited') : planLimits.activeTrips}
              </span>
              <span>·</span>
              <span>
                <strong>{isFr ? 'Bagages permis :' : 'Bags Allowed:'}</strong> {totalBagsCount} / {planLimits.bags === 999 ? (isFr ? 'Illimité' : 'Unlimited') : `${planLimits.bags} max`}
              </span>
              <span>·</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                ✓ {getCloudSyncLabel(isFr)} · {getCloudSyncStatusLabel(user ? 'synced' : 'guest', isFr)}
              </span>
            </div>
          </div>

          {(!isPro || Boolean(planLimits.nextUpgrade)) && (
            <div className="flex items-center gap-2 shrink-0">
              {planLimits.nextUpgrade && (
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('premium_feature_clicked', { feature: 'plan_card_upgrade', target_tier: planLimits.nextUpgrade });
                    trackEvent('upgrade_button_clicked', { source: 'dashboard_plan_card' });
                    openPaywall(
                      isFr
                        ? tier === 'FREE'
                          ? `Le forfait Free inclut 1 voyage actif et 2 bagages. ${trialCta} — ${trialTerms}`
                          : `Passez à ${planLimits.nextUpgrade} pour débloquer plus de voyages actifs et le partage de bagages.`
                        : tier === 'FREE'
                          ? `Free plan includes 1 active trip and 2 bags. ${trialCta} — ${trialTerms}`
                          : `Upgrade to ${planLimits.nextUpgrade} for more active trips and companion luggage sharing.`,
                      {
                        context: 'plans',
                        userInitiated: true,
                        defaultShowPlans: true,
                        preValueNotice: isFr
                          ? 'Terminez d’abord de préparer ce voyage — ou consultez tous les forfaits sur la page Tarifs.'
                          : 'Finish packing this trip first — or view all plans on the Pricing page.'
                      }
                    );
                  }}
                  className="h-9 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-purple-600/20 active:scale-95 transition-all cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5 text-amber-300" />
                  <span>{isFr ? (tier === 'FREE' ? 'Essayer 7 jours gratuits' : `Passer à : ${planLimits.nextUpgrade}`) : (tier === 'FREE' ? 'Try 7 days free' : `Upgrade: ${planLimits.nextUpgrade}`)}</span>
                </button>
              )}
              <a
                href={lPath('/pricing')}
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center transition-colors cursor-pointer"
              >
                {isFr ? 'Voir tous les forfaits' : 'View All Plans'}
              </a>
            </div>
          )}
        </div>
        )}
      </section>

      {/* ================= 3. QUICK ACCESS FEATURE CARDS (SECTION 3 & 5) ================= */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
              {isFr ? 'Outils de voyage rapides' : 'Quick Travel Tools'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isFr
                ? 'Accès immédiat aux calculateurs de bagages et outils pratiques de GateReady.'
                : "Immediate access to GateReady's real luggage calculators and travel tools."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Baggage Fee Calculator */}
          <div 
            onClick={() => handleQuickCardClick('baggage_fee_calculator', lPath('/baggage-fee-calculator'))}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                {isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Calculez les frais de bagages de cabine et enregistrés pour 55 compagnies aériennes actives (+1 fiche archivée) selon votre classe tarifaire.'
                  : 'Calculate carry-on and checked luggage fees across 55 active airlines (+1 archived guide) by fare family (Basic Economy, Standard, Flex).'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{isFr ? 'Ouvrir le calculateur' : 'Open Calculator'}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 2: Airline Baggage Guides (55 Active + 1 Archived) */}
          <div 
            onClick={() => handleQuickCardClick('airline_guides', lPath('/airlines'))}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Plane className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                {isFr ? 'Guides de 55 compagnies (+1 archivée)' : '55 Active Airline Guides (+1 Archived)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Consultez les dimensions des gabarits de cabine, les limites de poids et les barèmes publiés 2026.'
                  : 'Check published carry-on sizer box dimensions, weight caps, and static published 2026 fee & allowance tables.'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{isFr ? 'Parcourir les guides' : 'Browse Airline Guides'}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 3: Smart Luggage Library */}
          <div 
            onClick={() => handleQuickCardClick('luggage_library', onOpenLuggageLibrary)}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Luggage className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                {isFr ? 'Bibliothèque de bagages et tare' : 'Luggage Library & Tare Scales'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Soustrayez le poids à vide (tare : 5,5–7,0 lb en cabine, 8,5–10,5 lb enregistré) et calibrez vos valises avant de faire vos bagages.'
                  : 'Subtract empty suitcase tare weight (5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked) and calibrate your bags before packing.'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{isFr ? 'Gérer mes valises' : 'Manage Luggage Profiles'}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 4: Travel Wallet & PNR Storage */}
          <div 
            onClick={() => handleQuickCardClick('travel_wallet', openWalletModal)}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                {isFr ? 'Portefeuille de voyage et PNR' : 'Travel Wallet & PNRs'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Conservez vos codes de réservation, numéros de fidélité aérienne et dates d’expiration de passeport hors ligne.'
                  : 'Store airline reservation codes, frequent flyer accounts, and passport expiry reminders offline.'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>
                {isFr
                  ? `Ouvrir le portefeuille (${walletAccounts.length} enregistré${walletAccounts.length > 1 ? 's' : ''})`
                  : `Open Travel Wallet (${walletAccounts.length} saved)`}
              </span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 5: Carry-on & Entry Checker */}
          <div 
            onClick={() => handleQuickCardClick('entry_requirements', lPath('/entry-requirements'))}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                {isFr ? 'Vérificateur entrée et cabine' : 'Carry-On & Entry Quick-Check'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Vérifiez la règle des 6 mois de passeport, les autorisations AVE/ESTA et les règles 3-1-1 de l’ACSTA/TSA sur les liquides.'
                  : 'Check 6-month passport validity buffers, electronic travel authorizations, and CATSA/TSA liquids rules.'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{isFr ? 'Vérifier les exigences' : 'Check Requirements'}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 6: Packing & Departure Readiness */}
          <div 
            onClick={() => {
              if (primaryTrip) {
                handleQuickCardClick('packing_workspace', () => onOpenTripWorkspace(primaryTrip, 'Checklist'));
              } else {
                onOpenNewTripModal();
              }
            }}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-fuchsia-50 dark:bg-fuchsia-950 text-fuchsia-600 dark:text-fuchsia-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                {isFr ? 'Liste de bagages et préparation' : 'Packing & Departure Checklist'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Listes personnalisées par voyageur et par valise avec déduction du poids à vide (tare) et rééquilibrage des bagages.'
                  : 'Customized checklists organized by traveler and suitcase with tare weight subtraction and bag rebalancing.'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>
                {isFr
                  ? primaryTrip ? 'Ouvrir la liste active' : 'Créer un voyage pour commencer'
                  : primaryTrip ? 'Open Active Checklist' : 'Create Trip to Start Checklist'}
              </span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 7: Aircraft Cabin Intel */}
          <div 
            onClick={() => handleQuickCardClick('cabin_intel', lPath('/cabin-intel'))}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Plane className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                {isFr
                  ? `Infos cabine d’avion (${CABIN_INTEL_FAMILY_COUNT} familles)`
                  : `Aircraft Cabin Intel (${CABIN_INTEL_FAMILY_COUNT} Families)`}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isAccountResolving
                  ? (isFr
                      ? 'Capacité des coffres à bagages, dimensions des sièges et prises USB/CA.'
                      : 'Overhead bin space, seat pitch/width, and USB/AC outlets.')
                  : isPro
                    ? (isFr
                        ? `Les ${CABIN_INTEL_FAMILY_COUNT} familles incluses — capacité des coffres, dimensions des sièges et prises USB/CA.`
                        : `All ${CABIN_INTEL_FAMILY_COUNT} families included — overhead bin space, seat pitch/width, and USB/AC outlets.`)
                    : (isFr
                        ? `Capacité des coffres, dimensions des sièges et prises USB/CA. Boeing 737 gratuit ; ${CABIN_INTEL_FAMILY_COUNT} familles sur Silver+.`
                        : `Overhead bin space, seat pitch/width, and USB/AC outlets. Boeing 737 free preview; all ${CABIN_INTEL_FAMILY_COUNT} on Silver+.`)}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{isFr ? 'Consulter les cabines' : 'Open Cabin Intel'}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 9: Cash-or-Card Guides */}
          <div 
            onClick={() => handleQuickCardClick('cash_or_card', lPath('/cash-or-card'))}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                {isFr
                  ? `Argent comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)`
                  : `Cash-or-Card Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Acceptation des cartes, comptant quotidien conseillé, pourboires et conseils guichet/DCC — gratuit.'
                  : 'Card acceptance, daily cash pocket guides, tipping norms, and ATM/DCC traps — free for everyone.'}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{isFr ? `Voir les ${CASH_OR_CARD_COUNTRY_COUNT} pays` : `Browse ${CASH_OR_CARD_COUNTRY_COUNT} Countries`}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

        </div>
      </section>

      {/* ================= 4B (PRIORITIZED FOR COMPANIONS). SHARED TRIPS WHEN NO PERSONAL TRIPS ================= */}
      {upcomingTrips.length === 0 && sharedTrips.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{isFr ? 'Voyages partagés' : 'Shared Trips'}</span>
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  {sharedTrips.length} {isFr ? (sharedTrips.length === 1 ? 'voyage' : 'voyages') : (sharedTrips.length === 1 ? 'Trip' : 'Trips')}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isFr
                  ? 'Voyages partagés avec vous par vos compagnons pour une préparation en direct.'
                  : 'Collaborative trips shared with you by your companions.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {sharedTrips.map((trip) => {
              const score = calculateTravelReadinessScore(trip, lang, weightUnit);
              const allItems = trip.bags.flatMap((b) => b.items || []);
              const totalItems = allItems.length;
              const packedItems = allItems.filter((i) => i.isPacked).length;
              const packingPercent = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;
              const travelersCount = trip.familyMembers?.length || 1;
              const bagsCount = trip.bags.length;
              const originLabel = formatLocalizedLocation(cleanDuplicateCitySuffix(trip.originCity), lang);
              const destLabel = formatLocalizedLocation(cleanDuplicateCitySuffix(trip.destinationCity), lang);
              const routeText =
                originLabel && destLabel
                  ? `${originLabel} → ${destLabel}`
                  : destLabel || originLabel || '';
              const cardTitle = trip.name?.trim() || routeText || (isFr ? 'Voyage partagé' : 'Shared Trip');
              const ownerLabel = trip.ownerName || trip.ownerEmail || (isFr ? 'Compagnon' : 'Companion');

              return (
                <div
                  key={`shared-top-${trip.ownerUid || 'owner'}-${trip.id}`}
                  className="rounded-3xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative group"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                          {getModeIcon(trip.travelType)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-black text-base text-slate-900 dark:text-white truncate">
                              {cardTitle}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] shrink-0">
                              {isFr ? `Partagé par ${ownerLabel}` : `Shared by ${ownerLabel}`}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                            {routeText && trip.name?.trim() && (
                              <span className="font-medium text-slate-600 dark:text-slate-300">{routeText}</span>
                            )}
                            {routeText && trip.name?.trim() && trip.companyName && <span>·</span>}
                            <span className="font-semibold text-purple-700 dark:text-purple-400">{trip.companyName}</span>
                          </div>
                        </div>
                      </div>

                      {trip.departureDate && (
                        <div className="text-right shrink-0">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            <Calendar className="w-3 h-3" />
                            <span>{trip.departureDate}</span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>
                            {isFr ? 'Avancement :' : 'Packing Progress:'}{' '}
                            {totalItems > 0
                              ? isFr
                                ? `${packedItems} sur ${totalItems} ${totalItems === 1 ? 'article' : 'articles'} (${packingPercent} %)`
                                : `${packedItems} of ${totalItems} ${totalItems === 1 ? 'item' : 'items'} (${packingPercent}%)`
                              : isFr
                                ? 'Aucun article ajouté'
                                : 'No items added yet'}
                          </span>
                        </span>
                        <span className="font-black text-slate-900 dark:text-white">
                          {isFr ? 'Indice :' : 'Score:'} {score.totalScore}/100
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full transition-all duration-300 rounded-full bg-emerald-500"
                          style={{ width: `${packingPercent}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-600 dark:text-slate-300 flex-wrap">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Users className="w-3 h-3 text-emerald-600" />
                          {travelersCount} {isFr ? (travelersCount === 1 ? 'voyageur' : 'voyageurs') : (travelersCount === 1 ? 'Traveler' : 'Travelers')}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Luggage className="w-3 h-3 text-emerald-600" />
                          {bagsCount} {isFr ? (bagsCount === 1 ? 'valise' : 'valises') : (bagsCount === 1 ? 'Suitcase' : 'Suitcases')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Checklist')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {isFr ? 'Liste' : 'Checklist'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Luggage')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {isFr ? 'Bagages' : 'Luggage'} ({trip.bags.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'AirlineRules')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {isFr ? 'Franchises' : 'Allowances'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenTripWorkspace(trip, 'Overview')}
                      className="h-8.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm active:scale-95 transition-all cursor-pointer"
                    >
                      <span>{isFr ? 'Ouvrir l’espace' : 'Open Workspace'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= 4. UPCOMING TRIPS & TRAVEL READINESS ================= */}
      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span>
                {upcomingTrips.length === 0 && sharedTrips.length > 0
                  ? (isFr ? 'Vos voyages personnels' : 'Your Personal Trips')
                  : (isFr ? 'Vos prochains voyages' : 'Your Upcoming Travel')}
              </span>
              {(upcomingTrips.length > 0 || sharedTrips.length === 0) && (
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  {upcomingTrips.length} {isFr ? (upcomingTrips.length === 1 ? 'voyage' : 'voyages') : (upcomingTrips.length === 1 ? 'Trip' : 'Trips')}
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {upcomingTrips.length === 0 && sharedTrips.length > 0
                ? (isFr
                    ? 'Vous pouvez ouvrir vos voyages partagés ci-dessus ou créer votre propre voyage personnel.'
                    : 'Open any shared trip above or create your own personal trip anytime.')
                : (isFr
                    ? 'Sélectionnez un voyage pour ouvrir son espace de préparation dédié.'
                    : 'Select a trip to enter the dedicated preparation workspace.')}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenNewTripModal}
            className="h-8.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{isFr ? 'Ajouter un voyage' : 'Add Trip'}</span>
          </button>
        </div>

        {/* Empty State for Personal Trips */}
        {upcomingTrips.length === 0 ? (
          sharedTrips.length > 0 ? (
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-4 flex-wrap">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {isFr
                  ? 'Aucun voyage personnel pour l’instant. Vous pouvez créer un voyage séparé pour vos propres déplacements.'
                  : 'You have not created a separate personal trip yet. Create one whenever you plan solo travel.'}
              </p>
              <button
                type="button"
                onClick={onOpenNewTripModal}
                className="h-9 px-4 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 text-purple-700 dark:text-purple-300 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isFr ? 'Créer un voyage personnel' : 'Create My Own Trip'}</span>
              </button>
            </div>
          ) : (
            <div className="p-8 sm:p-12 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center space-y-4 bg-white dark:bg-slate-900">
              <div className="w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 mx-auto flex items-center justify-center">
                <Compass className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1.5">
                <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
                  {isFr ? 'Aucun voyage pour l’instant — prêt pour le départ ?' : 'No Trips Yet — Ready for Your Next Adventure?'}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {isFr
                    ? 'Créez votre premier voyage pour organiser vos préparatifs, soustraire le poids à vide des valises et vérifier les franchises des transporteurs.'
                    : 'Create your first trip to start organizing your travel plans, deducting empty suitcase tare, and checking published airline baggage limits.'}
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
                <button
                  type="button"
                  onClick={onOpenNewTripModal}
                  className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isFr ? 'Créer mon premier voyage' : 'Create My First Trip'}</span>
                </button>
                {onLoadDemoTrip && (
                  <button
                    type="button"
                    onClick={onLoadDemoTrip}
                    className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs cursor-pointer"
                  >
                    {isFr ? 'Commencer avec un voyage exemple' : 'Start with a sample trip'}
                  </button>
                )}
              </div>
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {upcomingTrips.map(({ trip, daysRemaining, isToday, isTomorrow, formattedCountdown }) => {
              const score = calculateTravelReadinessScore(trip, lang, weightUnit);
              const allItems = trip.bags.flatMap((b) => b.items);
              const totalItems = allItems.length;
              const packedItems = allItems.filter((i) => i.isPacked).length;
              const packingPercent = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;
              const travelersCount = trip.familyMembers?.length || 1;
              const bagsCount = trip.bags.length;

              // Check weight status
              let hasOverweight = false;
              let hasApproaching = false;
              trip.bags.forEach((bag) => {
                const status = computeBagWeightStatus(bag, weightUnit, trip.companyName, trip.travelType, lang);
                if (status.isOverweight) hasOverweight = true;
                else if (status.isNearLimit) hasApproaching = true;
              });

              return (
                <div
                  key={trip.id}
                  className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative group"
                >
                  <div className="space-y-3.5">
                    {/* Top Row: Route & Single Countdown Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                          {getModeIcon(trip.travelType)}
                        </div>
                        <div className="min-w-0">
                          {(() => {
                            const originLabel = formatLocalizedLocation(cleanDuplicateCitySuffix(trip.originCity), lang);
                            const destLabel = formatLocalizedLocation(cleanDuplicateCitySuffix(trip.destinationCity), lang);
                            const routeText =
                              originLabel && destLabel
                                ? `${originLabel} → ${destLabel}`
                                : destLabel || originLabel || '';
                            const cardTitle = trip.name?.trim() || routeText || (isFr ? 'Voyage sans titre' : 'Untitled Trip');
                            return (
                              <>
                                <div className="flex items-center gap-2">
                                  <h3 className="font-black text-base text-slate-900 dark:text-white truncate">
                                    {cardTitle}
                                  </h3>
                                  {trip.isDemo && (
                                    <span className="px-1.5 py-0.2 rounded bg-amber-400 text-purple-950 font-black text-[9px] shrink-0">
                                      {isFr ? 'Voyage exemple' : 'Sample trip'}
                                    </span>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                                  {routeText && trip.name?.trim() && (
                                    <span className="font-medium text-slate-600 dark:text-slate-300">{routeText}</span>
                                  )}
                                  {routeText && trip.name?.trim() && trip.companyName && <span>·</span>}
                                  <span className="font-semibold text-purple-700 dark:text-purple-400">{trip.companyName}</span>
                                  {(!trip.travelType || trip.travelType === 'PLANE') && trip.flightNumber && <span>· {trip.flightNumber}</span>}
                                  {(!trip.travelType || trip.travelType === 'PLANE') && trip.fareFamily && <span>· {trip.fareFamily}</span>}
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Travel Countdown Badge (Single Truth) */}
                      <div className="text-right shrink-0">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider shadow-2xs ${
                          isToday 
                            ? 'bg-rose-500 text-white' 
                            : isTomorrow 
                              ? 'bg-amber-500 text-purple-950 font-black' 
                              : daysRemaining <= 7
                                ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200'
                                : 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                        }`}>
                          <Clock className="w-3 h-3" />
                          <span>
                            {formattedCountdown}
                          </span>
                        </span>
                        {trip.departureDate && (
                          <p className="text-[10px] text-slate-400 mt-1">
                            {trip.departureDate} {trip.departureTime ? `${isFr ? 'à' : 'at'} ${trip.departureTime}` : ''}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar & Readiness Gauge */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                          <span>
                            {isFr ? 'Avancement :' : 'Packing Progress:'}{' '}
                            {totalItems > 0
                              ? isFr
                                ? `${packedItems} sur ${totalItems} ${totalItems === 1 ? 'article' : 'articles'} (${packingPercent} %)`
                                : `${packedItems} of ${totalItems} ${totalItems === 1 ? 'item' : 'items'} (${packingPercent}%)`
                              : isFr
                                ? 'Aucun article ajouté'
                                : 'No items added yet'}
                          </span>
                        </span>
                        <span className="font-black text-slate-900 dark:text-white">
                          {isFr ? 'Indice :' : 'Score:'} {score.totalScore}/100
                        </span>
                      </div>

                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 rounded-full ${
                            packingPercent === 100 ? 'bg-emerald-500' : 'bg-purple-600'
                          }`}
                          style={{ width: `${packingPercent}%` }}
                        />
                      </div>

                      {/* Reconciled Weight & Travelers Meta */}
                      <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-600 dark:text-slate-300 flex-wrap">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Users className="w-3 h-3 text-purple-600" />
                          {travelersCount} {isFr ? (travelersCount === 1 ? 'voyageur' : 'voyageurs') : (travelersCount === 1 ? 'Traveler' : 'Travelers')}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Luggage className="w-3 h-3 text-purple-600" />
                          {bagsCount} {isFr ? (bagsCount === 1 ? 'valise' : 'valises') : (bagsCount === 1 ? 'Suitcase' : 'Suitcases')}
                        </span>
                        <span>·</span>
                        {hasOverweight ? (
                          <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                            <AlertCircle className="w-3 h-3" /> {isFr ? 'Dépasse la limite de poids' : 'Exceeds Weight Limit'}
                          </span>
                        ) : hasApproaching ? (
                          <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                            <AlertCircle className="w-3 h-3" /> {isFr ? 'Près de la limite' : 'Approaching Limit'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                            <Check className="w-3 h-3" /> {isFr ? 'Tous les bagages conformes' : 'All Bags Within Limits'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Checklist')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {isFr ? 'Liste' : 'Checklist'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Luggage')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {isFr ? 'Bagages' : 'Luggage'} ({trip.bags.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'AirlineRules')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {isFr ? 'Franchises' : 'Allowances'}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShareModalTrip(trip)}
                        data-testid="dashboard-share-trip-btn"
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors cursor-pointer flex items-center gap-1"
                        title={isFr ? 'Partager ou envoyer la liste sans connexion' : 'Share or email list without signing in'}
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{isFr ? 'Partager' : 'Share'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTripToDelete(trip)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title={isFr ? 'Supprimer le voyage' : 'Delete Trip'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Overview')}
                        className="h-8.5 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm active:scale-95 transition-all cursor-pointer"
                      >
                        <span>{isFr ? 'Ouvrir l’espace' : 'Open Workspace'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ================= 4B. SHARED TRIPS FROM COMPANIONS (BELOW OWN TRIPS WHEN USER HAS OWN TRIPS) ================= */}
      {upcomingTrips.length > 0 && sharedTrips.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{isFr ? 'Voyages partagés' : 'Shared Trips'}</span>
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  {sharedTrips.length} {isFr ? (sharedTrips.length === 1 ? 'voyage' : 'voyages') : (sharedTrips.length === 1 ? 'Trip' : 'Trips')}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isFr
                  ? 'Voyages partagés avec vous par vos compagnons pour une préparation en direct.'
                  : 'Collaborative trips shared with you by your companions.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {sharedTrips.map((trip) => {
              const score = calculateTravelReadinessScore(trip, lang, weightUnit);
              const allItems = trip.bags.flatMap((b) => b.items || []);
              const totalItems = allItems.length;
              const packedItems = allItems.filter((i) => i.isPacked).length;
              const packingPercent = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;
              const travelersCount = trip.familyMembers?.length || 1;
              const bagsCount = trip.bags.length;
              const originLabel = formatLocalizedLocation(cleanDuplicateCitySuffix(trip.originCity), lang);
              const destLabel = formatLocalizedLocation(cleanDuplicateCitySuffix(trip.destinationCity), lang);
              const routeText =
                originLabel && destLabel
                  ? `${originLabel} → ${destLabel}`
                  : destLabel || originLabel || '';
              const cardTitle = trip.name?.trim() || routeText || (isFr ? 'Voyage partagé' : 'Shared Trip');
              const ownerLabel = trip.ownerName || trip.ownerEmail || (isFr ? 'Compagnon' : 'Companion');

              return (
                <div
                  key={`shared-${trip.ownerUid || 'owner'}-${trip.id}`}
                  className="rounded-3xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative group"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                          {getModeIcon(trip.travelType)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-black text-base text-slate-900 dark:text-white truncate">
                              {cardTitle}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] shrink-0">
                              {isFr ? `Partagé par ${ownerLabel}` : `Shared by ${ownerLabel}`}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                            {routeText && trip.name?.trim() && (
                              <span className="font-medium text-slate-600 dark:text-slate-300">{routeText}</span>
                            )}
                            {routeText && trip.name?.trim() && trip.companyName && <span>·</span>}
                            <span className="font-semibold text-purple-700 dark:text-purple-400">{trip.companyName}</span>
                          </div>
                        </div>
                      </div>

                      {trip.departureDate && (
                        <div className="text-right shrink-0">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            <Calendar className="w-3 h-3" />
                            <span>{trip.departureDate}</span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>
                            {isFr ? 'Avancement :' : 'Packing Progress:'}{' '}
                            {totalItems > 0
                              ? isFr
                                ? `${packedItems} sur ${totalItems} ${totalItems === 1 ? 'article' : 'articles'} (${packingPercent} %)`
                                : `${packedItems} of ${totalItems} ${totalItems === 1 ? 'item' : 'items'} (${packingPercent}%)`
                              : isFr
                                ? 'Aucun article ajouté'
                                : 'No items added yet'}
                          </span>
                        </span>
                        <span className="font-black text-slate-900 dark:text-white">
                          {isFr ? 'Indice :' : 'Score:'} {score.totalScore}/100
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full transition-all duration-300 rounded-full bg-emerald-500"
                          style={{ width: `${packingPercent}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-600 dark:text-slate-300 flex-wrap">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Users className="w-3 h-3 text-emerald-600" />
                          {travelersCount} {isFr ? (travelersCount === 1 ? 'voyageur' : 'voyageurs') : (travelersCount === 1 ? 'Traveler' : 'Travelers')}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Luggage className="w-3 h-3 text-emerald-600" />
                          {bagsCount} {isFr ? (bagsCount === 1 ? 'valise' : 'valises') : (bagsCount === 1 ? 'Suitcase' : 'Suitcases')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Checklist')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {isFr ? 'Liste' : 'Checklist'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Luggage')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {isFr ? 'Bagages' : 'Luggage'} ({trip.bags.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'AirlineRules')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {isFr ? 'Franchises' : 'Allowances'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenTripWorkspace(trip, 'Overview')}
                      className="h-8.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm active:scale-95 transition-all cursor-pointer"
                    >
                      <span>{isFr ? 'Ouvrir l’espace' : 'Open Workspace'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= 5. RECOMMENDED NEXT ACTIONS ================= */}
      {primaryTrip && primaryScore && primaryScore.recommendedNextActions.length > 0 && (
        <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>
                  {isFr
                    ? `Prochaines actions recommandées pour ${primaryTrip.name}`
                    : `Recommended Next Actions for ${primaryTrip.name}`}
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                {isFr
                  ? 'Complétez ces étapes prioritaires pour porter votre indice de préparation à 100 %.'
                  : 'Complete these high-priority steps to raise your Travel Readiness Score to 100%.'}
              </p>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
              {primaryScore.recommendedNextActions.length} {isFr ? 'en attente' : 'Pending'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {primaryScore.recommendedNextActions.map((rec) => (
              <div
                key={rec.id}
                onClick={() => onOpenTripWorkspace(primaryTrip, rec.targetTab)}
                className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-700 bg-slate-50/50 dark:bg-slate-850 transition-all cursor-pointer flex flex-col justify-between space-y-2.5 group"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.2 rounded ${
                      rec.priority === 'HIGH' ? 'bg-rose-100 text-rose-700' : 'bg-purple-100 text-purple-700'
                    }`}>
                      {isFr
                        ? `Priorité ${rec.priority === 'HIGH' ? 'haute' : rec.priority === 'MEDIUM' ? 'moyenne' : 'basse'}`
                        : `${rec.priority} Priority`}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 group-hover:text-purple-600 transition-colors">
                      {getRecTabLabel(rec.targetTab)}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                    {rec.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {rec.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400">
                  <span>{rec.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= 6. PAST & COMPLETED TRIPS ARCHIVE ================= */}
      {pastTrips.length > 0 && (
        <section className="space-y-3 pt-2">
          <button
            type="button"
            onClick={() => setShowPastTrips(!showPastTrips)}
            className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer select-none"
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${showPastTrips ? 'rotate-180' : ''}`} />
            <span>{isFr ? `Voyages passés (${pastTrips.length})` : `Past Departed Trips (${pastTrips.length})`}</span>
          </button>

          {showPastTrips && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {pastTrips.map(({ trip, daysPassed }) => (
                <div
                  key={trip.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 text-xs space-y-2 opacity-85 hover:opacity-100 transition-opacity"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                      {trip.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {isFr ? `Parti (${trip.departureDate || 'passé'})` : `Departed ${trip.departureDate || 'past'}`}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {trip.companyName} · {trip.bags.length} {isFr ? (trip.bags.length === 1 ? 'bagage' : 'bagages') : (trip.bags.length === 1 ? 'bag' : 'bags')} · {trip.bags.flatMap((b) => b.items).length} {isFr ? (trip.bags.flatMap((b) => b.items).length === 1 ? 'article' : 'articles') : (trip.bags.flatMap((b) => b.items).length === 1 ? 'item' : 'items')}
                  </p>
                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onOpenTripWorkspace(trip, 'Overview')}
                      className="text-purple-600 dark:text-purple-400 font-bold hover:underline"
                    >
                      {isFr ? 'Voir la fiche du voyage' : 'View Trip Record'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTripToDelete(trip)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Delete Confirmation Modal */}
      {tripToDelete && (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-rose-200 dark:border-rose-900 p-5 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950 flex items-center justify-center">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  {isFr ? `Supprimer « ${tripToDelete.name} » ?` : <>Delete &ldquo;{tripToDelete.name}&rdquo;?</>}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {(() => {
                    const allDeleteItems = tripToDelete.bags.flatMap((b) => b.items || []);
                    const packedDeleteCount = allDeleteItems.filter((i) => i.isPacked).length;
                    return isFr ? (
                      <>
                        Ce voyage contient {tripToDelete.bags.length} {tripToDelete.bags.length === 1 ? 'bagage' : 'bagages'} et {packedDeleteCount} {packedDeleteCount === 1 ? 'article emballé' : 'articles emballés'} ({allDeleteItems.length} au total).
                      </>
                    ) : (
                      <>
                        This trip contains {tripToDelete.bags.length} {tripToDelete.bags.length === 1 ? 'bag' : 'bags'} and {packedDeleteCount} {packedDeleteCount === 1 ? 'packed item' : 'packed items'} ({allDeleteItems.length} total).
                      </>
                    );
                  })()}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isFr
                ? 'Voulez-vous vraiment supprimer ce voyage ? Tous les réglages de tare, articles emballés et vérifications de documents pour ce voyage seront supprimés.'
                : 'Are you sure you want to delete this trip? All baggage tare settings, packed items, and travel document checks for this trip will be removed.'}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTripToDelete(null)}
                className="h-9 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                {isFr ? 'Annuler' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = tripToDelete.id;
                  setTripToDelete(null);
                  await onDeleteTrip(id);
                }}
                className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer"
              >
                {isFr ? 'Confirmer la suppression' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {shareModalTrip && (
        <SharePackingListModal
          isOpen={Boolean(shareModalTrip)}
          onClose={() => setShareModalTrip(null)}
          trip={shareModalTrip}
        />
      )}

      <PersonalItemsModal
        isOpen={showPersonalItemsModal}
        onClose={() => setShowPersonalItemsModal(false)}
        trip={trips[0] || null}
      />
    </div>
  );
};
