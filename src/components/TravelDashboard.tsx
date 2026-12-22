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
  Share2,
  Droplets,
  Shirt
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { TRIAL_CTA_LABEL_ZH, TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';
import { usePacking } from '../context/PackingContext';
import { useTravelWallet } from '../context/TravelWalletContext';
import { calculateTravelReadinessScore } from '../utils/readinessScore';
import { computeBagWeightStatus } from '../utils/bagWeightAnalysis';
import { computeDepartureCountdown } from '../utils/countdown';
import { trackEvent } from '../utils/analytics';
import { cleanDuplicateCitySuffix, formatLocalizedLocation } from '../data/transitStationsData';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import { localizeFareLabel, localizeSampleTripName } from '../i18n/fareLabel';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';
import {
  subscribeToIncomingInvites,
  acceptCompanionInvite,
  declineCompanionInvite,
  inspectPendingInviteStatus,
  PendingInviteInspectionResult
} from '../lib/companions';
import { SharePackingListModal } from './SharePackingListModal';
import { getCloudSyncLabel, getCloudSyncStatusLabel, getSignedInFreeSyncLabel } from '../constants/uiLabels';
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
  const { lang, isFr, isZh, pick, lPath } = useLanguage();
  const trialCta = pick(TRIAL_CTA_LABEL, TRIAL_CTA_LABEL_FR, TRIAL_CTA_LABEL_ZH);
  const trialTerms = pick(TRIAL_TERMS_EXACT, TRIAL_TERMS_EXACT_FR, TRIAL_TERMS_EXACT_ZH);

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
          message: pick(
            `Invitation accepted! You are now linked with ${invite.ownerName || invite.ownerEmail}. Their shared trips will appear under Shared Trips automatically.`,
            `Invitation acceptée ! Vous êtes maintenant synchronisé(e) avec ${invite.ownerName || invite.ownerEmail}. Ses voyages partagés apparaîtront ci-dessous dès qu’il en créera un.`,
            `已接受邀请！您已与 ${invite.ownerName || invite.ownerEmail} 建立关联，其共享行程创建后将自动显示在下方“共享行程”中。`
          )
        });
      }
    } catch {
      setInviteBannerMsg({
        type: 'error',
        message: pick(
          'Unable to accept this invitation right now. Please try again.',
          'Impossible d’accepter l’invitation pour le moment. Veuillez réessayer.',
          '暂时无法接受此邀请，请重试。'
        )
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
        message: pick(
          'Unable to decline this invitation.',
          'Impossible de refuser l’invitation.',
          '无法拒绝此邀请。'
        )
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
          formattedCountdown: pick('Draft Trip', 'Brouillon', '行程草稿')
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
  }, [trips, lang, isFr, isZh]);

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

  const planLimits = (isZh
    ? {
        FREE: { travelers: 1, activeTrips: 1, bags: 2, label: 'Free 免费版', nextUpgrade: 'Silver（CA$1.99/月）' },
        SILVER: { travelers: 1, activeTrips: 2, bags: 999, label: 'Silver 方案', nextUpgrade: 'Gold（CA$3.99/月）' },
        GOLD: { travelers: 2, activeTrips: 999, bags: 999, label: 'Gold 方案（最受欢迎）', nextUpgrade: 'Platinum（CA$4.99/月）' },
        PLATINUM: { travelers: 999, activeTrips: 999, bags: 999, label: 'Platinum All-Inclusive', nextUpgrade: null }
      }[tier] || { travelers: 1, activeTrips: 1, bags: 2, label: 'Free 免费版', nextUpgrade: 'Silver（CA$1.99/月）' }
    : isFr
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
    if (!isFr && !isZh) return tab;
    switch (tab) {
      case 'Overview': return pick('Overview', 'Aperçu', '概览');
      case 'Travellers': return pick('Travellers', 'Voyageurs', '同行人');
      case 'Luggage': return pick('Luggage', 'Bagages', '行李箱');
      case 'Checklist': return pick('Checklist', 'Liste de bagages', '打包清单');
      case 'AirlineRules': return pick('AirlineRules', 'Règles', '航司规定');
      case 'Documents': return pick('Documents', 'Documents', '旅行证件');
      case 'Summary': return pick('Summary', 'Résumé', '总结');
      default: return tab;
    }
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 space-y-8 animate-in fade-in duration-200">
      {/* ================= 0. INCOMING COMPANION INVITATIONS & DEEP-LINK DIAGNOSTICS ================= */}
      {user && (incomingInvites.length > 0 || inviteBannerMsg || (pendingInviteId && pendingInspection)) && (
        <section className="space-y-3" aria-label={pick('Companion invitations', 'Invitations de compagnons', '同行伙伴邀请')}>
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
                aria-label={pick('Dismiss', 'Fermer', '关闭')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {incomingInvites.length > 0 && (
            <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{pick('Pending Shared Trip Invitations', 'Invitations de voyage partagé en attente', '待处理的共享行程邀请')}</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-purple-600 text-white">
                        {incomingInvites.length}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {pick(
                        'Accept an invitation below to open and collaborate live on your companion’s trip.',
                        'Acceptez l’invitation pour ouvrir et synchroniser les bagages du groupe en direct.',
                        '接受下方邀请，即可打开并与同行伙伴实时协同管理行程行李。'
                      )}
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
                              {pick('From Your Link', 'Lien ouvert', '来自您的链接')}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                          <span>
                            {pick(
                              `Invited ${inv.inviteeEmail} to collaborate on shared trips`,
                              `Invitation envoyée à ${inv.inviteeEmail}`,
                              `已邀请 ${inv.inviteeEmail} 协同管理共享行程`
                            )}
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
                              ? pick('Linking…', 'Synchronisation…', '关联中…')
                              : pick('Accept & Open Shared Trip', 'Accepter et ouvrir le voyage', '接受并打开共享行程')}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeclineIncomingInvite(inv)}
                          disabled={isBusy}
                          className="h-10 px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {pick('Decline', 'Refuser', '拒绝')}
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
                      ? pick('Invitation already accepted', 'Invitation déjà acceptée', '邀请已接受')
                      : pendingInspection.state === 'inactive'
                        ? pick('This invitation is no longer active', 'Cette invitation n’est plus active', '此邀请已失效')
                        : pick(
                            'This invitation link does not match your signed-in email',
                            'Aucune invitation active trouvée pour ce compte',
                            '该邀请链接与您当前登录的邮箱不匹配'
                          )}
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                    {pendingInspection.state === 'already_accepted'
                      ? pick(
                          'Your shared trips are already available in the Shared Trips section below.',
                          'Vos voyages partagés sont déjà disponibles dans la section Voyages partagés ci-dessous.',
                          '您的共享行程已显示在下方的“共享行程”栏目中。'
                        )
                      : pendingInspection.state === 'inactive'
                        ? pick(
                            'The trip owner revoked this invite or it was already declined.',
                            'Le propriétaire a annulé ou modifié cette invitation, ou celle-ci a déjà été refusée.',
                            '行程创建者已撤销此邀请，或您此前已拒绝该邀请。'
                          )
                        : pick(
                            `You are signed in as ${user.email}. Please sign in or create an account with the exact email address that received the invitation.`,
                            `Vous êtes connecté(e) avec ${user.email}. Connectez-vous ou créez un compte avec l’adresse courriel exacte qui a reçu l’invitation.`,
                            `您当前登录的邮箱为 ${user.email}。请使用收到邀请的准确邮箱登录或创建账户。`
                          )}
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
                    <span>{pick('Switch Account', 'Changer de compte', '切换账户')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onClearPendingInvite?.()}
                  className="h-9 px-3 rounded-xl border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs font-bold hover:bg-amber-100 dark:hover:bg-amber-900/40 cursor-pointer"
                >
                  {pick('Dismiss', 'Fermer', '关闭')}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
      
      {/* ================= 1. WELCOME SECTION ================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-200 dark:border-slate-800">
        <div className="space-y-3 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
            <Sparkles className="w-3.5 h-3.5 text-purple-700 dark:text-purple-400" />
            <span>{pick('Travel Command Center', 'Centre de commande voyage', '出行指挥中心')}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
            {authLoading
              ? pick(
                  'Your GateReady Travel Command Center',
                  'Votre centre de commande voyage GateReady',
                  '您的 GateReady 出行指挥中心'
                )
              : pick(
                  hasCreatedTrips
                    ? `Welcome Back to GateReady${user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}!`
                    : `Welcome to GateReady${user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}!`,
                  hasCreatedTrips
                    ? `Bon retour sur GateReady${user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''} !`
                    : `Bienvenue sur GateReady${user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''} !`,
                  hasCreatedTrips
                    ? `欢迎回到 GateReady${user?.displayName ? `，${user.displayName.split(' ')[0]}` : ''}！`
                    : `欢迎来到 GateReady${user?.displayName ? `，${user.displayName.split(' ')[0]}` : ''}！`
                )}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
            {pick(
              "Let's get your next trip ready. Track baggage limits, deduct empty suitcase tare weight, and monitor departure readiness.",
              'Préparez votre prochain voyage. Suivez les limites de bagages, déduisez le poids à vide (tare) des valises et vérifiez votre état de préparation.',
              '开始规划您的下一段旅程。核查行李限额、扣除空箱自重（皮重）并实时掌握登机准备就绪度。'
            )}
          </p>

          <div className="pt-2 flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={onOpenNewTripModal}
              className="h-10 px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xs active:scale-95 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{pick('Create My Next Trip', 'Créer mon prochain voyage', '创建下一个行程')}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLuggageLibrary}
              className="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <Luggage className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <span>{pick('Luggage Library', 'Bibliothèque de bagages', '行李箱库')}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPersonalItemsModal(true)}
              className="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <Scale className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <span>{pick('My items', 'Mes articles', '我的物品')}</span>
            </button>

            {onOpenOnboarding && (
              <button
                type="button"
                onClick={onOpenOnboarding}
                className="h-10 px-3.5 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{pick('Onboarding Guide', 'Guide de démarrage', '新手引导')}</span>
              </button>
            )}

            {hasDemoTrip && (
              <button
                type="button"
                onClick={handleClearDemo}
                disabled={clearingDemo}
                className="h-10 px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-950/80 text-rose-700 dark:text-rose-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-rose-200 dark:border-rose-800"
                title={pick('Remove sample demo trip and demo suitcases', 'Supprimer le voyage exemple et les valises de démonstration', '移除示例行程与演示行李箱')}
              >
                <RotateCcw className={`w-3.5 h-3.5 ${clearingDemo ? 'animate-spin' : ''}`} />
                <span>{pick('Clear Demo Data', 'Effacer la démo', '清除演示数据')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Highlight Widget: Next Flight Readiness (owned or shared) or Empty State */}
        {heroTrip && heroScore ? (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 shrink-0 w-full md:w-80 space-y-3 relative z-10">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 text-[10px] flex items-center gap-1.5">
                <span>
                  {heroIsShared
                    ? pick('Shared Trip', 'Voyage partagé', '共享行程')
                    : pick('Next Departure', 'Prochain départ', '即将出发')}
                </span>
                {heroTrip.isDemo && (
                  <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[9px]">
                    {pick('DEMO', 'DÉMO', '示例')}
                  </span>
                )}
                {heroIsShared && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 font-bold text-[9px]">
                    {pick('SHARED', 'PARTAGÉ', '已共享')}
                  </span>
                )}
              </span>
              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${heroScore.statusColor}`}>
                {heroScore.statusLabel}
              </span>
            </div>

            <div className="flex items-baseline gap-1 tabular-nums">
              <span className="text-4xl font-black text-slate-900 dark:text-white">
                {heroScore.totalScore}
              </span>
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                /100 {pick('pts', 'pts', '分')}
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  heroScore.totalScore >= 95
                    ? 'bg-blue-600'
                    : heroScore.totalScore >= 80
                      ? 'bg-purple-700'
                      : heroScore.totalScore >= 50
                        ? 'bg-amber-500'
                        : 'bg-orange-500'
                }`}
                style={{ width: `${heroScore.totalScore}%` }}
              />
            </div>

            <div className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center justify-between">
              <span className="truncate">
                {formatLocalizedLocation(cleanDuplicateCitySuffix(heroTrip.originCity), lang) || pick('Origin', 'Départ', '出发地')} → {formatLocalizedLocation(cleanDuplicateCitySuffix(heroTrip.destinationCity), lang) || localizeSampleTripName(heroTrip.name, heroTrip.isDemo, lang)}
              </span>
              <button
                type="button"
                onClick={() => onOpenTripWorkspace(heroTrip, 'Overview')}
                className="font-bold text-purple-700 dark:text-purple-300 hover:underline flex items-center gap-1 shrink-0 ml-2 cursor-pointer"
              >
                <span>{pick('Manage', 'Gérer', '管理')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 shrink-0 w-full md:w-80 space-y-3 text-center relative z-10">
            <Compass className="w-8 h-8 text-purple-700 dark:text-purple-400 mx-auto" />
            <div className="text-xs font-bold text-slate-900 dark:text-white">{pick('No Upcoming Trips Planned', 'Aucun voyage à venir', '暂无即将出发的行程')}</div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              {pick(
                'Create your first trip to unlock baggage fee calculations and packing checklists.',
                'Créez votre premier voyage pour calculer les frais de bagages et préparer vos listes.',
                '创建您的第一个行程，即可使用行李费用估算与打包清单功能。'
              )}
            </p>
            <button
              type="button"
              onClick={onOpenNewTripModal}
              className="w-full h-9 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{pick('Create My First Trip', 'Créer mon premier voyage', '创建第一个行程')}</span>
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
                  {pick('Your Subscription Plan', 'Votre forfait actuel', '您当前的方案')}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  <span>{pick('Checking plan…', 'Vérification du forfait…', '正在核验方案…')}</span>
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
                {pick('Your Subscription Plan', 'Votre forfait actuel', '您当前的方案')}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>{planLimits.label}</span>
              </span>

              {isTrialActive && (
                <span className="text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <span>⏳ {pick('7-Day Platinum Trial', 'Essai Platinum 7 jours', '7 天 Platinum 试用')} · {trialTimeLeftText}</span>
                </span>
              )}

              {isReferralPlatinumActive && (
                <span className="text-xs font-bold text-fuchsia-700 dark:text-fuchsia-300 bg-fuchsia-50 dark:bg-fuchsia-950/60 border border-fuchsia-200 dark:border-fuchsia-800 px-2.5 py-0.5 rounded-full">
                  🎁 {pick('Referral Platinum', 'Platinum parrainage', '推荐奖励 Platinum')} · {referralTimeLeftText}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300 pt-1 flex-wrap">
              <span>
                <strong>{pick('Travelers:', 'Voyageurs :', '出行人数：')}</strong> {totalTravelersCount} / {planLimits.travelers === 999 ? pick('Unlimited', 'Illimité', '不限') : planLimits.travelers}
              </span>
              <span>·</span>
              <span>
                <strong>{pick('Active Trips:', 'Voyages actifs :', '进行中行程：')}</strong> {activeTripsCount} / {planLimits.activeTrips === 999 ? pick('Unlimited', 'Illimité', '不限') : planLimits.activeTrips}
              </span>
              <span>·</span>
              <span>
                <strong>{pick('Bags Allowed:', 'Bagages permis :', '可添加行李：')}</strong> {totalBagsCount} / {planLimits.bags === 999 ? pick('Unlimited', 'Illimité', '不限') : pick(`${planLimits.bags} max`, `${planLimits.bags} max`, `最多 ${planLimits.bags} 件`)}
              </span>
              <span>·</span>
              {user ? (
                <span className="text-blue-700 dark:text-blue-300 font-semibold">
                  ✓ {getCloudSyncLabel(lang)} · {getCloudSyncStatusLabel('synced', lang)}
                  {tier === 'FREE' ? ` · ${getSignedInFreeSyncLabel(lang)}` : ''}
                </span>
              ) : (
                <span className="text-slate-600 dark:text-slate-300 font-semibold">
                  {getCloudSyncStatusLabel('guest', lang)} — {pick('create a free account for cloud sync on every plan', 'créez un compte gratuit pour la synchro sur tous les forfaits', '创建免费账户即可在所有方案启用云端同步')}
                </span>
              )}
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
                      pick(
                        tier === 'FREE'
                          ? `Free plan includes 1 active trip and 2 bags. ${trialCta} — ${trialTerms}`
                          : `Upgrade to ${planLimits.nextUpgrade} for more active trips and companion luggage sharing.`,
                        tier === 'FREE'
                          ? `Le forfait Free inclut 1 voyage actif et 2 bagages. ${trialCta} — ${trialTerms}`
                          : `Passez à ${planLimits.nextUpgrade} pour débloquer plus de voyages actifs et le partage de bagages.`,
                        tier === 'FREE'
                          ? `Free 免费版包含 1 个进行中行程和 2 件行李。${trialCta} — ${trialTerms}`
                          : `升级至 ${planLimits.nextUpgrade}，解锁更多进行中行程及同行伙伴行李共享。`
                      ),
                      {
                        context: 'plans',
                        userInitiated: true,
                        defaultShowPlans: true,
                        preValueNotice: pick(
                          'Finish packing this trip first — or view all plans on the Pricing page.',
                          'Terminez d’abord de préparer ce voyage — ou consultez tous les forfaits sur la page Tarifs.',
                          '您可以先完成当前行程打包 — 或前往价格页面查看全部方案。'
                        )
                      }
                    );
                  }}
                  className="h-9 px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs active:scale-95 transition-colors cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {pick(
                      tier === 'FREE' ? 'Try 7 days free' : `Upgrade: ${planLimits.nextUpgrade}`,
                      tier === 'FREE' ? 'Essayer 7 jours gratuits' : `Passer à : ${planLimits.nextUpgrade}`,
                      tier === 'FREE' ? '免费试用 7 天' : `升级：${planLimits.nextUpgrade}`
                    )}
                  </span>
                </button>
              )}
              <a
                href={lPath('/pricing')}
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center transition-colors cursor-pointer"
              >
                {pick('View All Plans', 'Voir tous les forfaits', '查看全部方案')}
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
              {pick('Quick Travel Tools', 'Outils de voyage rapides', '实用出行工具')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {pick(
                "Immediate access to GateReady's real luggage calculators and travel tools.",
                'Accès immédiat aux calculateurs de bagages et outils pratiques de GateReady.',
                '快速直达 GateReady 真实行李计算器与行前工具箱。'
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Featured Card 0: One Bag, Every Airline */}
          <div
            onClick={() => handleQuickCardClick('one_bag_every_airline', lPath('/one-bag-every-airline/'))}
            className="p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-300 dark:border-purple-700 shadow-xs hover:shadow-md hover:border-purple-500 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-purple-700 text-white flex items-center justify-center shrink-0">
                  <Luggage className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300">
                  {pick('New', 'Nouveau', '新功能')}
                </span>
              </div>
              <h3 className="font-black text-sm text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                {pick('One Bag, Every Airline', 'Un sac, toutes les compagnies', '一包测全球航司')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {pick(
                  `Will your bag fit? Enter size & weight once to check ${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airlines.`,
                  `Votre sac passe-t-il ? Saisissez taille et poids une fois pour ${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée.`,
                  `行李能带吗？输入一次尺寸与重量，测遍 ${ACTIVE_AIRLINE_COUNT} 家在营 + ${ARCHIVED_AIRLINE_COUNT} 份归档航司。`
                )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-700 dark:text-purple-300 border-t border-purple-200/80 dark:border-purple-800/70">
              <span>{pick('Check My Bag', 'Tester mon bagage', '立即检测')}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 1: Baggage Fee Calculator */}
          <div 
            onClick={() => handleQuickCardClick('baggage_fee_calculator', lPath('/baggage-fee-calculator'))}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                {pick('Baggage Fee Calculator', 'Calculateur de frais de bagages', '行李费用计算器')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {pick(
                  `Calculate carry-on and checked luggage fees across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide) by fare family (Basic Economy, Standard, Flex).`,
                  `Calculez les frais de bagages de cabine et enregistrés pour ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée) selon votre classe tarifaire.`,
                  `按舱位票价类型（如基础经济舱、标准经济舱、灵活经济舱）估算 ${ACTIVE_AIRLINE_COUNT} 家现役航司（另含 ${ARCHIVED_AIRLINE_COUNT} 份归档参考指南）的随身及托运行李费用。`
                )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{pick('Open Calculator', 'Ouvrir le calculateur', '打开计算器')}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 2: Airline Baggage Guides */}
          <div 
            onClick={() => handleQuickCardClick('airline_guides', lPath('/airlines'))}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Plane className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                {pick(`${ACTIVE_AIRLINE_COUNT} Active Airline Guides (+${ARCHIVED_AIRLINE_COUNT} Archived)`, `Guides de ${ACTIVE_AIRLINE_COUNT} compagnies (+${ARCHIVED_AIRLINE_COUNT} archivée)`, `${ACTIVE_AIRLINE_COUNT} 家现役航司指南（+${ARCHIVED_AIRLINE_COUNT} 归档参考）`)}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {pick(
                  'Check published carry-on sizer box dimensions, weight caps, and static published 2026 fee & allowance tables.',
                  'Consultez les dimensions des gabarits de cabine, les limites de poids et les barèmes publiés 2026.',
                  '查询公开登机箱测量架尺寸、重量上限及 2026 年公布的行李费用与额度表。'
                )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{pick('Browse Airline Guides', 'Parcourir les guides', '浏览航司指南')}</span>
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
                {pick('Luggage Library & Tare Scales', 'Bibliothèque de bagages et tare', '行李箱库与空箱自重设置')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {pick(
                  'Subtract empty suitcase tare weight (5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked) and calibrate your bags before packing.',
                  'Soustrayez le poids à vide (tare : 5,5–7,0 lb en cabine, 8,5–10,5 lb enregistré) et calibrez vos valises avant de faire vos bagages.',
                  '在打包前扣除空箱自重（皮重：登机箱 5.5–7.0 磅 / 2.5–3.2 公斤，托运箱 8.5–10.5 磅 / 3.9–4.8 公斤），精准校准每件行李。'
                )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{pick('Manage Luggage Profiles', 'Gérer mes valises', '管理我的行李箱档案')}</span>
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
                {pick('Travel Wallet & PNRs', 'Portefeuille de voyage et PNR', '出行卡包与预订编号')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {pick(
                  'Store airline reservation codes, frequent flyer accounts, and passport expiry reminders offline.',
                  'Conservez vos codes de réservation, numéros de fidélité aérienne et dates d’expiration de passeport hors ligne.',
                  '离线保存航司预订编号（PNR）、常旅客卡号及护照有效期提醒。'
                )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>
                {pick(
                  `Open Travel Wallet (${walletAccounts.length} saved)`,
                  `Ouvrir le portefeuille (${walletAccounts.length} enregistré${walletAccounts.length > 1 ? 's' : ''})`,
                  `打开出行卡包（已存 ${walletAccounts.length} 项）`
                )}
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
                {pick('Carry-On & Entry Quick-Check', 'Vérificateur entrée et cabine', '随身液体与入境速查')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {pick(
                  'Check 6-month passport validity buffers, electronic travel authorizations, and CATSA/TSA liquids rules.',
                  'Vérifiez la règle des 6 mois de passeport, les autorisations AVE/ESTA et les règles 3-1-1 de l’ACSTA/TSA sur les liquides.',
                  '核查 6 个月护照有效期要求、电子旅行许可（eTA / ESTA / UK ETA）及 CATSA / TSA 液体 3-1-1 规则。'
                )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{pick('Check Requirements', 'Vérifier les exigences', '核查入境与携带规定')}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 5b: TSA & CATSA Liquids Checker */}
          <div
            onClick={() => handleQuickCardClick('liquids_checker', lPath('/tsa-liquids-checker/'))}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center">
                <Droplets className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                {pick('Liquids Checker (TSA / CATSA)', 'Vérificateur liquides TSA / ACSTA', 'TSA / CATSA 液体检查器')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {pick(
                  'Check 100 ml / 3.4 oz carry-on security rules before packing your toiletry pouch.',
                  'Vérifiez la règle 100 ml / 3,4 oz avant de préparer votre trousse de toilette.',
                  '打包洗漱包前核查 100 ml / 3.4 oz 安检液体随身规定。'
                )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-700 dark:text-purple-300 border-t border-slate-100 dark:border-slate-800">
              <span>{pick('Check Liquids', 'Vérifier mes liquides', '核查液体')}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 5c: Outfit Calculator */}
          <div
            onClick={() => handleQuickCardClick('outfit_calculator', lPath('/outfit-calculator/'))}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center">
                <Shirt className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                {pick('Outfit Calculator', 'Calculateur de tenues', '穿搭计算器')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {pick(
                  'Right-size tops, bottoms, and shoes for trip length and laundry plans.',
                  'Calculez le juste nombre de vêtements selon la durée et la lessive prévue.',
                  '根据行程天数与洗衣安排精准计算衣物与鞋履数量。'
                )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-700 dark:text-purple-300 border-t border-slate-100 dark:border-slate-800">
              <span>{pick('Plan Outfits', 'Planifier mes tenues', '估算穿搭')}</span>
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
                {pick('Packing & Departure Checklist', 'Liste de bagages et préparation', '打包与行前准备清单')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {pick(
                  'Customized checklists organized by traveler and suitcase with tare weight subtraction and bag rebalancing.',
                  'Listes personnalisées par voyageur et par valise avec déduction du poids à vide (tare) et rééquilibrage des bagages.',
                  '按同行人与行李箱分类的定制清单，支持空箱皮重扣除与行李配重平衡建议。'
                )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>
                {pick(
                  primaryTrip ? 'Open Active Checklist' : 'Create Trip to Start Checklist',
                  primaryTrip ? 'Ouvrir la liste active' : 'Créer un voyage pour commencer',
                  primaryTrip ? '打开当前清单' : '创建行程以开始打包'
                )}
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
                {pick(
                  `Aircraft Cabin Intel (${CABIN_INTEL_FAMILY_COUNT} Families)`,
                  `Infos cabine d’avion (${CABIN_INTEL_FAMILY_COUNT} familles)`,
                  `客舱机型空间指南（${CABIN_INTEL_FAMILY_COUNT} 类机型）`
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isAccountResolving
                  ? pick(
                      'Overhead bin space, seat pitch/width, and USB/AC outlets.',
                      'Capacité des coffres à bagages, dimensions des sièges et prises USB/CA.',
                      '头顶行李架空间、座椅间距/宽度及 USB/AC 充电接口信息。'
                    )
                  : isPro
                    ? pick(
                        `All ${CABIN_INTEL_FAMILY_COUNT} families included — overhead bin space, seat pitch/width, and USB/AC outlets.`,
                        `Les ${CABIN_INTEL_FAMILY_COUNT} familles incluses — capacité des coffres, dimensions des sièges et prises USB/CA.`,
                        `全部 ${CABIN_INTEL_FAMILY_COUNT} 类机型均已包含 — 头顶行李架空间、座椅间距/宽度与电源接口详情。`
                      )
                    : pick(
                        `Overhead bin space, seat pitch/width, and USB/AC outlets. Boeing 737 free preview; all ${CABIN_INTEL_FAMILY_COUNT} on Silver+.`,
                        `Capacité des coffres, dimensions des sièges et prises USB/CA. Boeing 737 gratuit ; ${CABIN_INTEL_FAMILY_COUNT} familles sur Silver+.`,
                        `头顶行李架空间、座椅尺寸与电源插座。Boeing 737 免费开放；Silver 及以上方案可查全部 ${CABIN_INTEL_FAMILY_COUNT} 类机型。`
                      )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{pick('Open Cabin Intel', 'Consulter les cabines', '查看客舱信息')}</span>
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
                {pick(
                  `Cash-or-Card Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`,
                  `Argent comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)`,
                  `现金与刷卡指南（${CASH_OR_CARD_COUNTRY_COUNT} 个国家/地区）`
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {pick(
                  'Card acceptance, daily cash pocket guides, tipping norms, and ATM/DCC traps — free for everyone.',
                  'Acceptation des cartes, comptant quotidien conseillé, pourboires et conseils guichet/DCC — gratuit.',
                  '银行卡受理情况、每日备用现金建议、小费习惯及 ATM/DCC 动态货币转换避坑提示 — 免费开放。'
                )}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 border-t border-slate-100 dark:border-slate-800">
              <span>{pick(`Browse ${CASH_OR_CARD_COUNTRY_COUNT} Countries`, `Voir les ${CASH_OR_CARD_COUNTRY_COUNT} pays`, `浏览 ${CASH_OR_CARD_COUNTRY_COUNT} 个国家/地区`)}</span>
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
                <span>{pick('Shared Trips', 'Voyages partagés', '共享行程')}</span>
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  {sharedTrips.length} {pick(sharedTrips.length === 1 ? 'Trip' : 'Trips', sharedTrips.length === 1 ? 'voyage' : 'voyages', '个行程')}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {pick(
                  'Collaborative trips shared with you by your companions.',
                  'Voyages partagés avec vous par vos compagnons pour une préparation en direct.',
                  '同行伙伴与您共享的协作行程，可实时同步打包进度。'
                )}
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
              const cardTitle = trip.name?.trim() || routeText || pick('Shared Trip', 'Voyage partagé', '共享行程');
              const ownerLabel = trip.ownerName || trip.ownerEmail || pick('Companion', 'Compagnon', '同行伙伴');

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
                              {pick(`Shared by ${ownerLabel}`, `Partagé par ${ownerLabel}`, `由 ${ownerLabel} 共享`)}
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
                            {pick('Packing Progress:', 'Avancement :', '打包进度：')}{' '}
                            {totalItems > 0
                              ? pick(
                                  `${packedItems} of ${totalItems} ${totalItems === 1 ? 'item' : 'items'} (${packingPercent}%)`,
                                  `${packedItems} sur ${totalItems} ${totalItems === 1 ? 'article' : 'articles'} (${packingPercent} %)`,
                                  `已打包 ${packedItems} / ${totalItems} 项（${packingPercent}%）`
                                )
                              : pick('No items added yet', 'Aucun article ajouté', '暂未添加物品')}
                          </span>
                        </span>
                        <span className="font-black text-slate-900 dark:text-white tabular-nums">
                          {pick('Score:', 'Indice :', '评分：')} {score.totalScore}/100 {pick('pts', 'pts', '分')}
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
                          {travelersCount} {pick(travelersCount === 1 ? 'Traveler' : 'Travelers', travelersCount === 1 ? 'voyageur' : 'voyageurs', '位同行人')}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Luggage className="w-3 h-3 text-emerald-600" />
                          {bagsCount} {pick(bagsCount === 1 ? 'Suitcase' : 'Suitcases', bagsCount === 1 ? 'valise' : 'valises', '件行李箱')}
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
                        {pick('Checklist', 'Liste', '清单')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Luggage')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {pick('Luggage', 'Bagages', '行李箱')} ({trip.bags.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'AirlineRules')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {pick('Allowances', 'Franchises', '限额')}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenTripWorkspace(trip, 'Overview')}
                      className="h-8.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm active:scale-95 transition-all cursor-pointer"
                    >
                      <span>{pick('Open Workspace', 'Ouvrir l’espace', '进入工作台')}</span>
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
                  ? pick('Your Personal Trips', 'Vos voyages personnels', '您的个人行程')
                  : pick('Your Upcoming Travel', 'Vos prochains voyages', '您即将出发的行程')}
              </span>
              {(upcomingTrips.length > 0 || sharedTrips.length === 0) && (
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  {upcomingTrips.length} {pick(upcomingTrips.length === 1 ? 'Trip' : 'Trips', upcomingTrips.length === 1 ? 'voyage' : 'voyages', '个行程')}
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {upcomingTrips.length === 0 && sharedTrips.length > 0
                ? pick(
                    'Open any shared trip above or create your own personal trip anytime.',
                    'Vous pouvez ouvrir vos voyages partagés ci-dessus ou créer votre propre voyage personnel.',
                    '您可以随时打开上方的共享行程，或创建自己的个人行程。'
                  )
                : pick(
                    'Select a trip to enter the dedicated preparation workspace.',
                    'Sélectionnez un voyage pour ouvrir son espace de préparation dédié.',
                    '选择一个行程进入专属行前准备空间。'
                  )}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenNewTripModal}
            className="h-8.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{pick('Add Trip', 'Ajouter un voyage', '添加行程')}</span>
          </button>
        </div>

        {/* Empty State for Personal Trips */}
        {upcomingTrips.length === 0 ? (
          sharedTrips.length > 0 ? (
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-4 flex-wrap">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {pick(
                  'You have not created a separate personal trip yet. Create one whenever you plan solo travel.',
                  'Aucun voyage personnel pour l’instant. Vous pouvez créer un voyage séparé pour vos propres déplacements.',
                  '您尚未创建单独的个人行程。计划独自出行时可随时新建。'
                )}
              </p>
              <button
                type="button"
                onClick={onOpenNewTripModal}
                className="h-9 px-4 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 text-purple-700 dark:text-purple-300 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{pick('Create My Own Trip', 'Créer un voyage personnel', '创建我的行程')}</span>
              </button>
            </div>
          ) : (
            <div className="p-8 sm:p-12 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center space-y-4 bg-white dark:bg-slate-900">
              <div className="w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 mx-auto flex items-center justify-center">
                <Compass className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1.5">
                <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
                  {pick('No Trips Yet — Ready for Your Next Adventure?', 'Aucun voyage pour l’instant — prêt pour le départ ?', '暂无行程 — 准备好规划下一趟旅程了吗？')}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {pick(
                    'Create your first trip to start organizing your travel plans, deducting empty suitcase tare, and checking published airline baggage limits.',
                    'Créez votre premier voyage pour organiser vos préparatifs, soustraire le poids à vide des valises et vérifier les franchises des transporteurs.',
                    '创建您的第一个行程，开始整理行装、扣除空箱皮重并查询公布的航司行李限额。'
                  )}
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
                <button
                  type="button"
                  onClick={onOpenNewTripModal}
                  className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>{pick('Create My First Trip', 'Créer mon premier voyage', '创建第一个行程')}</span>
                </button>
                {onLoadDemoTrip && (
                  <button
                    type="button"
                    onClick={onLoadDemoTrip}
                    className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs cursor-pointer"
                  >
                    {pick('Start with a sample trip', 'Commencer avec un voyage exemple', '先体验示例行程')}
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
                            const localizedTitle = localizeSampleTripName(trip.name?.trim(), trip.isDemo, lang);
                            const cardTitle = localizedTitle || routeText || pick('Untitled Trip', 'Voyage sans titre', '未命名行程');
                            const localizedFare = localizeFareLabel(trip.fareFamily, lang);
                            return (
                              <>
                                <div className="flex items-center gap-2">
                                  <h3 className="font-black text-base text-slate-900 dark:text-white truncate">
                                    {cardTitle}
                                  </h3>
                                  {trip.isDemo && (
                                    <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[9px] shrink-0">
                                      {pick('Sample trip', 'Voyage exemple', '示例行程')}
                                    </span>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                                  {routeText && localizedTitle && (
                                    <span className="font-medium text-slate-600 dark:text-slate-300">{routeText}</span>
                                  )}
                                  {routeText && localizedTitle && trip.companyName && <span>·</span>}
                                  <span className="font-semibold text-purple-700 dark:text-purple-400">{trip.companyName}</span>
                                  {(!trip.travelType || trip.travelType === 'PLANE') && trip.flightNumber && <span>· {trip.flightNumber}</span>}
                                  {(!trip.travelType || trip.travelType === 'PLANE') && localizedFare && <span>· {localizedFare}</span>}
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
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-100 border border-amber-300 dark:border-amber-700' 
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
                            {trip.departureDate} {trip.departureTime ? `${pick('at', 'à', '')} ${trip.departureTime}` : ''}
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
                            {pick('Packing Progress:', 'Avancement :', '打包进度：')}{' '}
                            {totalItems > 0
                              ? pick(
                                  `${packedItems} of ${totalItems} ${totalItems === 1 ? 'item' : 'items'} (${packingPercent}%)`,
                                  `${packedItems} sur ${totalItems} ${totalItems === 1 ? 'article' : 'articles'} (${packingPercent} %)`,
                                  `已打包 ${packedItems} / ${totalItems} 项（${packingPercent}%）`
                                )
                              : pick('No items added yet', 'Aucun article ajouté', '暂未添加物品')}
                          </span>
                        </span>
                        <span className="font-black text-slate-900 dark:text-white tabular-nums">
                          {pick('Score:', 'Indice :', '评分：')} {score.totalScore}/100 {pick('pts', 'pts', '分')}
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
                          {travelersCount} {pick(travelersCount === 1 ? 'Traveler' : 'Travelers', travelersCount === 1 ? 'voyageur' : 'voyageurs', '位同行人')}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Luggage className="w-3 h-3 text-purple-600" />
                          {bagsCount} {pick(bagsCount === 1 ? 'Suitcase' : 'Suitcases', bagsCount === 1 ? 'valise' : 'valises', '件行李箱')}
                        </span>
                        <span>·</span>
                        {hasOverweight ? (
                          <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                            <AlertCircle className="w-3 h-3" /> {pick('Exceeds Weight Limit', 'Dépasse la limite de poids', '超出重量限额')}
                          </span>
                        ) : hasApproaching ? (
                          <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                            <AlertCircle className="w-3 h-3" /> {pick('Approaching Limit', 'Près de la limite', '接近重量上限')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                            <Check className="w-3 h-3" /> {pick('All Bags Within Limits', 'Tous les bagages conformes', '全部行李均未超重')}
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
                        {pick('Checklist', 'Liste', '清单')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Luggage')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {pick('Luggage', 'Bagages', '行李箱')} ({trip.bags.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'AirlineRules')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {pick('Allowances', 'Franchises', '限额')}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShareModalTrip(trip)}
                        data-testid="dashboard-share-trip-btn"
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors cursor-pointer flex items-center gap-1"
                        title={pick('Share or email list without signing in', 'Partager ou envoyer la liste sans connexion', '无需登录即可分享或通过邮件发送清单')}
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{pick('Share', 'Partager', '分享')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTripToDelete(trip)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title={pick('Delete Trip', 'Supprimer le voyage', '删除行程')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Overview')}
                        className="h-8.5 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm active:scale-95 transition-all cursor-pointer"
                      >
                        <span>{pick('Open Workspace', 'Ouvrir l’espace', '进入工作台')}</span>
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
                <span>{pick('Shared Trips', 'Voyages partagés', '共享行程')}</span>
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  {sharedTrips.length} {pick(sharedTrips.length === 1 ? 'Trip' : 'Trips', sharedTrips.length === 1 ? 'voyage' : 'voyages', '个行程')}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {pick(
                  'Collaborative trips shared with you by your companions.',
                  'Voyages partagés avec vous par vos compagnons pour une préparation en direct.',
                  '同行伙伴与您共享的协作行程，可实时同步打包进度。'
                )}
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
              const cardTitle = trip.name?.trim() || routeText || pick('Shared Trip', 'Voyage partagé', '共享行程');
              const ownerLabel = trip.ownerName || trip.ownerEmail || pick('Companion', 'Compagnon', '同行伙伴');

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
                              {pick(`Shared by ${ownerLabel}`, `Partagé par ${ownerLabel}`, `由 ${ownerLabel} 共享`)}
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
                            {pick('Packing Progress:', 'Avancement :', '打包进度：')}{' '}
                            {totalItems > 0
                              ? pick(
                                  `${packedItems} of ${totalItems} ${totalItems === 1 ? 'item' : 'items'} (${packingPercent}%)`,
                                  `${packedItems} sur ${totalItems} ${totalItems === 1 ? 'article' : 'articles'} (${packingPercent} %)`,
                                  `已打包 ${packedItems} / ${totalItems} 项（${packingPercent}%）`
                                )
                              : pick('No items added yet', 'Aucun article ajouté', '暂未添加物品')}
                          </span>
                        </span>
                        <span className="font-black text-slate-900 dark:text-white tabular-nums">
                          {pick('Score:', 'Indice :', '评分：')} {score.totalScore}/100 {pick('pts', 'pts', '分')}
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
                          {travelersCount} {pick(travelersCount === 1 ? 'Traveler' : 'Travelers', travelersCount === 1 ? 'voyageur' : 'voyageurs', '位同行人')}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Luggage className="w-3 h-3 text-emerald-600" />
                          {bagsCount} {pick(bagsCount === 1 ? 'Suitcase' : 'Suitcases', bagsCount === 1 ? 'valise' : 'valises', '件行李箱')}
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
                        {pick('Checklist', 'Liste', '清单')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'Luggage')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {pick('Luggage', 'Bagages', '行李箱')} ({trip.bags.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTripWorkspace(trip, 'AirlineRules')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors cursor-pointer"
                      >
                        {pick('Allowances', 'Franchises', '限额')}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenTripWorkspace(trip, 'Overview')}
                      className="h-8.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm active:scale-95 transition-all cursor-pointer"
                    >
                      <span>{pick('Open Workspace', 'Ouvrir l’espace', '进入工作台')}</span>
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
                  {(() => {
                    const primaryName = localizeSampleTripName(primaryTrip.name, primaryTrip.isDemo, lang);
                    return pick(
                      `Recommended Next Actions for ${primaryName}`,
                      `Prochaines actions recommandées pour ${primaryName}`,
                      `“${primaryName}”的推荐下一步操作`
                    );
                  })()}
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                {pick(
                  'Complete these high-priority steps to raise your Travel Readiness Score to 100%.',
                  'Complétez ces étapes prioritaires pour porter votre indice de préparation à 100 %.',
                  '完成这些高优先级步骤，将您的出行准备就绪度提升至 100%。'
                )}
              </p>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
              {primaryScore.recommendedNextActions.length} {pick('Pending', 'en attente', '项待处理')}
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
                      {pick(
                        `${rec.priority} Priority`,
                        `Priorité ${rec.priority === 'HIGH' ? 'haute' : rec.priority === 'MEDIUM' ? 'moyenne' : 'basse'}`,
                        `${rec.priority === 'HIGH' ? '高' : rec.priority === 'MEDIUM' ? '中' : '低'}优先级`
                      )}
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
            <span>
              {pick(
                `Past Departed Trips (${pastTrips.length})`,
                `Voyages passés (${pastTrips.length})`,
                `已出发 / 历史行程（${pastTrips.length}）`
              )}
            </span>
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
                      {pick(
                        `Departed ${trip.departureDate || 'past'}`,
                        `Parti (${trip.departureDate || 'passé'})`,
                        `已出发（${trip.departureDate || '已结束'}）`
                      )}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {trip.companyName} · {trip.bags.length}{' '}
                    {pick(trip.bags.length === 1 ? 'bag' : 'bags', trip.bags.length === 1 ? 'bagage' : 'bagages', '件行李')} ·{' '}
                    {trip.bags.flatMap((b) => b.items).length}{' '}
                    {pick(
                      trip.bags.flatMap((b) => b.items).length === 1 ? 'item' : 'items',
                      trip.bags.flatMap((b) => b.items).length === 1 ? 'article' : 'articles',
                      '项物品'
                    )}
                  </p>
                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onOpenTripWorkspace(trip, 'Overview')}
                      className="text-purple-600 dark:text-purple-400 font-bold hover:underline"
                    >
                      {pick('View Trip Record', 'Voir la fiche du voyage', '查看行程记录')}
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

      {/* ================= 7. ACCOUNT DATA & PERMANENT DELETION (Signed-in Users) ================= */}
      {user && (
        <section
          data-testid="dashboard-account-deletion-section"
          className="rounded-3xl border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/20 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-1 min-w-0">
            <h3 className="text-xs font-black uppercase tracking-wider text-rose-800 dark:text-rose-300">
              {pick('Account Data & Deletion', 'Données du compte et suppression', '账户数据与注销')}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {pick(
                `Signed in as ${user.email || 'your account'}. Permanently delete your GateReady account and erase all synced trips, checklists, and Travel Wallet records from Cloud Firestore at any time.`,
                `Connecté en tant que ${user.email || 'votre compte'}. Supprimez définitivement votre compte GateReady et effacez tous vos voyages, listes et documents Cloud Firestore à tout moment.`,
                `当前登录账号：${user.email || '您的账户'}。您可随时永久注销 GateReady 账户并立即清除 Cloud Firestore 中保存的所有行程、清单与出行证件库数据。`
              )}
            </p>
          </div>
          <button
            type="button"
            data-testid="dashboard-delete-account-btn"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('gateready:open-delete-account'));
              }
            }}
            className="h-9 px-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 hover:bg-rose-600 hover:text-white dark:hover:bg-rose-600 text-rose-700 dark:text-rose-300 text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{pick('Delete Account & Erase Cloud Data', 'Supprimer le compte et les données', '注销账户并清除云端数据')}</span>
          </button>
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
                  {pick(
                    <>Delete &ldquo;{tripToDelete.name}&rdquo;?</>,
                    <>Supprimer « {tripToDelete.name} » ?</>,
                    <>确认删除“{tripToDelete.name}”吗？</>
                  )}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {(() => {
                    const allDeleteItems = tripToDelete.bags.flatMap((b) => b.items || []);
                    const packedDeleteCount = allDeleteItems.filter((i) => i.isPacked).length;
                    return pick(
                      <>
                        This trip contains {tripToDelete.bags.length} {tripToDelete.bags.length === 1 ? 'bag' : 'bags'} and {packedDeleteCount} {packedDeleteCount === 1 ? 'packed item' : 'packed items'} ({allDeleteItems.length} total).
                      </>,
                      <>
                        Ce voyage contient {tripToDelete.bags.length} {tripToDelete.bags.length === 1 ? 'bagage' : 'bagages'} et {packedDeleteCount} {packedDeleteCount === 1 ? 'article emballé' : 'articles emballés'} ({allDeleteItems.length} au total).
                      </>,
                      <>
                        此行程包含 {tripToDelete.bags.length} 件行李及 {packedDeleteCount} 项已打包物品（共 {allDeleteItems.length} 项）。
                      </>
                    );
                  })()}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {pick(
                'Are you sure you want to delete this trip? All baggage tare settings, packed items, and travel document checks for this trip will be removed.',
                'Voulez-vous vraiment supprimer ce voyage ? Tous les réglages de tare, articles emballés et vérifications de documents pour ce voyage seront supprimés.',
                '确定要删除此行程吗？该行程下的所有行李皮重设置、已打包物品与旅行证件核查记录将被永久清除。'
              )}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTripToDelete(null)}
                className="h-9 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                {pick('Cancel', 'Annuler', '取消')}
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
                {pick('Confirm Delete', 'Confirmer la suppression', '确认删除')}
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
