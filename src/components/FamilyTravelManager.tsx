import React, { useEffect, useState } from 'react';
import { CompanionRecord, Trip, TravelerCategory } from '../types/travel';
import { 
  Users, 
  UserPlus, 
  Baby, 
  User, 
  Luggage, 
  Share2, 
  Copy, 
  Check, 
  Crown, 
  X,
  Mail,
  ArrowRight,
  AlertCircle,
  Trash2,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { usePacking } from '../context/PackingContext';
import { useLanguage } from '../i18n/LanguageContext';
import { trackEvent } from '../utils/analytics';
import {
  inviteCompanion,
  revokeCompanion,
  subscribeToOwnerCompanions,
  normalizeCompanionEmail
} from '../lib/companions';

interface FamilyTravelManagerProps {
  trip: Trip;
  onAddFamilyMember: (tripId: string, name: string) => void;
  onRemoveFamilyMember: (tripId: string, name: string) => void;
  onUpdateTripDetails: (tripId: string, updates: Partial<Trip>) => Promise<Trip> | void;
  onOpenPricing?: () => void;
  onFilterByTraveler?: (travelerName: string) => void;
}

export const FamilyTravelManager: React.FC<FamilyTravelManagerProps> = ({
  trip,
  onAddFamilyMember,
  onRemoveFamilyMember,
  onUpdateTripDetails,
  onFilterByTraveler
}) => {
  const { user } = useAuth();
  const { tier, isPro, isMasterKey, isTrialActive, isReferralPlatinumActive, canAddTraveler, openPaywall } = useSubscription();
  const { trips } = usePacking();
  const { lang, isFr, lPath } = useLanguage();
  const [newTravelerName, setNewTravelerName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TravelerCategory>('ADULT');
  const [showShareModal, setShowShareModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'VIEWER' | 'EDITOR'>('EDITOR');
  const [copiedLink, setCopiedLink] = useState(false);
  const [invitedNotice, setInvitedNotice] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSubmitting, setInviteSubmitting] = useState(false);
  const [revokingSlotId, setRevokingSlotId] = useState<string | null>(null);
  const [companions, setCompanions] = useState<CompanionRecord[]>([]);
  const [travelerLimitError, setTravelerLimitError] = useState<string | null>(null);

  const hasPlatinum = Boolean(
    tier === 'PLATINUM' || isMasterKey || isTrialActive || isReferralPlatinumActive
  );
  const hasGold = Boolean(!hasPlatinum && tier === 'GOLD');
  const canInviteCompanions = hasPlatinum || hasGold;
  const isSharedMemberViewing = Boolean(trip.ownerUid && user && trip.ownerUid !== user.uid);

  useEffect(() => {
    if (!user || isSharedMemberViewing) {
      setCompanions([]);
      return;
    }
    const unsub = subscribeToOwnerCompanions(user.uid, setCompanions);
    return () => unsub();
  }, [user, isSharedMemberViewing]);

  const primaryTravelerFallback = isFr ? 'Voyageur principal (Vous)' : 'Primary Traveler (You)';

  const travelers = trip.familyMembers && trip.familyMembers.length > 0
    ? trip.familyMembers
    : [primaryTravelerFallback];

  const allItems = trip.bags.flatMap((b) => b.items);

  // Compute individual packing stats for each traveler
  const travelerStats = travelers.map((name) => {
    const lower = name.toLowerCase();
    let cat: TravelerCategory = 'ADULT';
    if (lower.includes('child') || lower.includes('kid') || lower.includes('enfant')) cat = 'CHILD';
    if (
      lower.includes('infant') ||
      lower.includes('baby') ||
      lower.includes('toddler') ||
      lower.includes('bébé') ||
      lower.includes('nourrisson')
    ) {
      cat = 'INFANT';
    }

    const items = allItems.filter((i) => i.packedFor === name);
    const packedCount = items.filter((i) => i.isPacked).length;
    const totalCount = items.length;
    const percent = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;
    const assignedBags = trip.bags.filter((b) => b.assignedTo === name);

    return {
      name,
      category: cat,
      itemsCount: totalCount,
      packedCount,
      percent,
      assignedBags
    };
  });

  const getCategoryLabel = (cat: TravelerCategory) => {
    if (!isFr) return cat;
    if (cat === 'CHILD') return 'Enfant';
    if (cat === 'INFANT') return 'Bébé';
    return 'Adulte';
  };

  const handleAddTraveler = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTravelerName.trim()) return;

    // Check plan limits
    const check = canAddTraveler(travelers.length);
    if (!check.allowed) {
      if (isPro) {
        setTravelerLimitError(
          check.reason ||
            (isFr
              ? 'Limite de voyageurs atteinte pour votre forfait actuel.'
              : 'Traveler limit reached for your current plan.')
        );
        return;
      }
      if (openPaywall) {
        openPaywall(
          check.reason ||
            (isFr
              ? 'Passez à Gold (2 voyageurs) ou Platinum (illimité) pour préparer les bagages des membres de votre famille.'
              : 'Upgrade to Gold (2 travelers) or Platinum (unlimited) to pack for family members.')
        );
      }
      return;
    }

    setTravelerLimitError(null);
    const tag =
      selectedCategory === 'CHILD'
        ? isFr ? ' (Enfant)' : ' (Child)'
        : selectedCategory === 'INFANT'
          ? isFr ? ' (Bébé)' : ' (Infant)'
          : '';
    const formattedName = `${newTravelerName.trim()}${tag}`;
    onAddFamilyMember(trip.id, formattedName);
    setNewTravelerName('');
    trackEvent('traveler_category_set', { category: selectedCategory });
  };

  const handleCreateShareInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = normalizeCompanionEmail(inviteEmail);
    if (!cleanEmail) return;
    setInviteError(null);
    setInvitedNotice(false);

    if (!user) {
      setInviteError(
        isFr
          ? 'Connectez-vous à votre compte GateReady pour envoyer une invitation synchronisée.'
          : 'Please sign in to your GateReady account to send a cloud-synced collaboration invite.'
      );
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('gateready:open-account-sync', {
            detail: { mode: 'signin', origin: 'workspace_banner' }
          })
        );
      }
      return;
    }

    if (isSharedMemberViewing) {
      setInviteError(
        isFr
          ? 'Seul le propriétaire du voyage peut inviter ou gérer les compagnons.'
          : 'Only the trip owner can invite or manage collaborators.'
      );
      return;
    }

    if (!canInviteCompanions) {
      if (openPaywall) {
        openPaywall(
          isFr
            ? 'La collaboration familiale et avec vos compagnons de voyage est débloquée avec Gold (3,99 $ CA/mois) et Platinum.'
            : 'Family & companion trip collaboration is unlocked with Gold (CA$3.99/mo) and Platinum.',
          { bypassValueMoment: true, context: 'traveler_limit', defaultShowPlans: true }
        );
      }
      return;
    }

    setInviteSubmitting(true);
    try {
      const ownerTripIds = Array.from(
        new Set(
          [
            trip.id,
            ...trips
              .filter((t) => !t.isDemo && !t.id.startsWith('trip-demo-') && (!t.ownerUid || t.ownerUid === user.uid))
              .map((t) => t.id)
          ].filter(Boolean)
        )
      );

      const createdInvite = await inviteCompanion({
        ownerUid: user.uid,
        ownerEmail: user.email || '',
        ownerName: user.displayName || user.email || 'Traveler',
        inviteeEmail: cleanEmail,
        hasPlatinum,
        hasGold,
        existingCompanions: companions,
        ownerTripIds
      });

      let emailErrorMsg = '';
      let emailProvider = '';
      let emailMessageId = '';
      try {
        const idToken = await user.getIdToken();
        const resp = await fetch('/api/companion-invite-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`
          },
          body: JSON.stringify({
            inviteId: createdInvite.id,
            ownerUid: user.uid,
            ownerName: createdInvite.ownerName,
            ownerEmail: createdInvite.ownerEmail,
            inviteeEmail: createdInvite.inviteeEmail,
            lang
          })
        });
        const respJson = (await resp.json().catch(() => ({}))) as {
          ok?: boolean;
          provider?: string;
          id?: string;
          error?: string;
        };
        const provider = typeof respJson?.provider === 'string' ? respJson.provider : '';
        const messageId = typeof respJson?.id === 'string' ? respJson.id.trim() : '';
        const hasVerifiedDelivery =
          resp.ok &&
          respJson?.ok === true &&
          ((provider === 'resend' && Boolean(messageId)) || provider === 'sendgrid');

        if (!hasVerifiedDelivery) {
          emailErrorMsg = respJson?.error || `Unverified email delivery (HTTP ${resp.status})`;
        } else {
          emailProvider = provider;
          emailMessageId = messageId;
        }
      } catch (emailErr: any) {
        emailErrorMsg = emailErr?.message || 'Network error';
      }

      if (emailErrorMsg) {
        console.error('[FamilyTravelManager] Companion invite email failed:', emailErrorMsg);
        // Roll back pending companion slot so no un-emailed Pending invite remains
        await revokeCompanion({
          ownerUid: user.uid,
          companion: {
            slotId: createdInvite.slotId,
            inviteId: createdInvite.id,
            ownerUid: user.uid,
            inviteeEmail: createdInvite.inviteeEmail,
            status: 'PENDING',
            createdAt: createdInvite.createdAt,
            updatedAt: createdInvite.updatedAt || createdInvite.createdAt
          }
        }).catch(() => {});
        throw new Error(`EMAIL_DELIVERY_FAILED:${emailErrorMsg}`);
      }

      console.log('[FamilyTravelManager] Companion invite email dispatched:', {
        inviteId: createdInvite.id,
        provider: emailProvider,
        id: emailMessageId
      });

      const existingShares = (trip.sharedWith || []).filter(
        (s) => normalizeCompanionEmail(s.email) !== cleanEmail
      );
      const updatedShares = [
        ...existingShares,
        {
          email: cleanEmail,
          role: inviteRole,
          invitedAt: new Date().toISOString()
        }
      ];

      await onUpdateTripDetails(trip.id, { sharedWith: updatedShares });
      setInviteEmail('');
      setInvitedNotice(true);
      setTimeout(() => setInvitedNotice(false), 5000);
      trackEvent('trip_share_invite_create', { role: inviteRole });
    } catch (err: any) {
      const code = err?.message || '';
      let msg = isFr
        ? 'Impossible d’enregistrer l’invitation sur le serveur. Veuillez réessayer.'
        : 'Unable to save the collaboration invite to the server. Please try again.';
      if (code === 'INVALID_EMAIL') {
        msg = isFr ? 'Veuillez entrer une adresse courriel valide.' : 'Please enter a valid email address.';
      } else if (code === 'SELF_INVITE') {
        msg = isFr ? 'Vous ne pouvez pas vous inviter vous-même.' : 'You cannot invite your own email address.';
      } else if (code === 'ALREADY_INVITED') {
        msg = isFr
          ? 'Cette adresse courriel possède déjà une invitation active.'
          : 'This email address already has an active invitation.';
      } else if (code === 'GOLD_LIMIT_REACHED') {
        msg = isFr
          ? 'Votre forfait Gold comprend 1 place de compagnon. Passez à Platinum pour en ajouter davantage.'
          : 'Your Gold plan includes 1 companion slot. Upgrade to Platinum for unlimited companions.';
      } else if (code === 'PLAN_REQUIRED') {
        msg = isFr
          ? 'Passez à Gold ou Platinum pour inviter des compagnons.'
          : 'Upgrade to Gold or Platinum to invite companions.';
      } else if (code === 'INVITE_PERSISTENCE_FAILED') {
        msg = isFr
          ? 'La sauvegarde serveur de l’invitation a échoué. Veuillez réessayer.'
          : 'Server confirmation for the invitation failed. Please try again.';
      } else if (code.startsWith('EMAIL_DELIVERY_FAILED:')) {
        msg = isFr
          ? 'Le courriel d’invitation n’a pas pu être envoyé. L’invitation n’a pas été conservée — veuillez vérifier l’adresse ou réessayer.'
          : 'The invitation email could not be delivered, so the invitation was not saved. Please verify the email address and try again.';
      }
      setInviteError(msg);
    } finally {
      setInviteSubmitting(false);
    }
  };

  const handleRevokeCollaborator = async (companion: CompanionRecord) => {
    if (!user) return;
    setRevokingSlotId(companion.slotId);
    setInviteError(null);
    try {
      await revokeCompanion({ ownerUid: user.uid, companion });
      const cleanEmail = normalizeCompanionEmail(companion.inviteeEmail);
      const remainingShares = (trip.sharedWith || []).filter(
        (s) => normalizeCompanionEmail(s.email) !== cleanEmail
      );
      await onUpdateTripDetails(trip.id, { sharedWith: remainingShares });
    } catch {
      setInviteError(
        isFr
          ? 'Erreur lors de la révocation de l’accès du compagnon.'
          : 'Failed to revoke companion access.'
      );
    } finally {
      setRevokingSlotId(null);
    }
  };

  const handleCopyShareLink = () => {
    if (typeof window !== 'undefined') {
      const targetOwnerUid = trip.ownerUid || user?.uid || '';
      const shareUrl = targetOwnerUid
        ? `${window.location.origin}${lPath('/dashboard')}?trip=${encodeURIComponent(trip.id)}&owner=${encodeURIComponent(targetOwnerUid)}`
        : `${window.location.origin}${lPath('/dashboard')}?tripId=${encodeURIComponent(trip.id)}&share=family`;
      navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-purple-500/30 border border-purple-400/40 text-purple-300 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
            <span className="text-xs font-black uppercase tracking-wider text-purple-300">
              {isFr ? 'Espace voyage en famille et en groupe' : 'Family & Group Travel Workspace'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            {isFr ? 'Préparation des voyageurs et bagages partagés' : 'Traveller Preparation & Shared Packing'}
          </h2>
          <p className="text-xs text-purple-100/90 leading-relaxed">
            {isFr
              ? 'Gérez la garde-robe de chaque adulte, enfant et bébé. Suivez qui est prêt pour le départ.'
              : 'Manage individual wardrobes for adults, children, and infants. Track who is ready to depart.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setInviteError(null);
              setInvitedNotice(false);
              setShowShareModal(true);
            }}
            className="h-10 px-4 rounded-xl bg-white hover:bg-purple-50 text-purple-950 font-black text-xs flex items-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-purple-600" />
            <span>{isFr ? 'Inviter un membre de la famille' : 'Invite Family Member'}</span>
          </button>
        </div>
      </div>

      {/* Add New Traveler Form */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <form onSubmit={handleAddTraveler} className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
              {isFr ? 'Ajouter un voyageur au voyage' : 'Add Traveler to Trip'}
            </span>
            {tier === 'FREE' && travelers.length >= 1 && (
              <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Crown className="w-3 h-3" />{' '}
                {isFr
                  ? 'Gold débloque 2 voyageurs · Platinum débloque l’illimité'
                  : 'Gold unlocks 2 travelers · Platinum unlocks unlimited'}
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              required
              value={newTravelerName}
              onChange={(e) => setNewTravelerName(e.target.value)}
              placeholder={isFr ? 'ex. Sarah, Liam, Mamie Rose' : 'e.g. Sarah, Liam, Grandma Rose'}
              className="flex-1 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
            />

            {/* Category Selector */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setSelectedCategory('ADULT')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  selectedCategory === 'ADULT'
                    ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>{isFr ? 'Adulte' : 'Adult'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('CHILD')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  selectedCategory === 'CHILD'
                    ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>{isFr ? 'Enfant' : 'Child'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('INFANT')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  selectedCategory === 'INFANT'
                    ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Baby className="w-3.5 h-3.5" />
                <span>{isFr ? 'Bébé' : 'Infant'}</span>
              </button>
            </div>

            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 shadow-sm cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isFr ? 'Ajouter un voyageur' : 'Add Traveler'}</span>
            </button>
          </div>
          {travelerLimitError && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-semibold">
              {travelerLimitError}
            </p>
          )}
        </form>
      </div>

      {/* Live Collaborators & Companion Account Sync Status */}
      {isSharedMemberViewing ? (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Check className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-emerald-900 dark:text-emerald-200">
                {isFr ? 'Compte synchronisé avec le voyage partagé' : 'Account Linked to Shared Trip'}
              </p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300 truncate">
                {isFr
                  ? `Partagé en direct par ${trip.ownerName || trip.ownerEmail || 'le propriétaire du voyage'}`
                  : `Live collaboration with ${trip.ownerName || trip.ownerEmail || 'trip owner'}`}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-[10px] font-black uppercase">
            {isFr ? 'Synchronisé' : 'Linked'}
          </span>
        </div>
      ) : companions.filter((c) => c.status === 'PENDING' || c.status === 'ACCEPTED').length > 0 ? (
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-purple-600" />
              <span className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                {isFr ? 'Compagnons et état de synchronisation' : 'Collaborators & Sync Status'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setInviteError(null);
                setInvitedNotice(false);
                setShowShareModal(true);
              }}
              className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
            >
              {isFr ? '+ Inviter un compagnon' : '+ Invite Companion'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {companions
              .filter((c) => c.status === 'PENDING' || c.status === 'ACCEPTED')
              .map((c) => {
                const isAccepted = c.status === 'ACCEPTED';
                const isBusy = revokingSlotId === c.slotId;
                return (
                  <div
                    key={`inline-${c.slotId}`}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 ${
                      isAccepted
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                        : 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/60'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {c.inviteeName || c.inviteeEmail}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isAccepted
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {isAccepted ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          <span>
                            {isAccepted
                              ? (isFr ? 'Accepté · Synchronisé' : 'Accepted · Linked')
                              : (isFr ? 'En attente' : 'Pending')}
                          </span>
                        </span>
                      </div>
                      {c.inviteeName && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {c.inviteeEmail}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRevokeCollaborator(c)}
                      className="px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold text-[11px] shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? (isFr ? 'Révocation…' : 'Revoking…') : (isFr ? 'Révoquer' : 'Revoke')}
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      ) : null}

      {/* Traveler Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {travelerStats.map((stat) => (
          <div
            key={stat.name}
            className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-white shadow-xs ${
                    stat.category === 'INFANT' 
                      ? 'bg-pink-500' 
                      : stat.category === 'CHILD' 
                        ? 'bg-amber-500' 
                        : 'bg-purple-600'
                  }`}>
                    {stat.category === 'INFANT' ? <Baby className="w-5 h-5" /> : stat.name[0].toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {stat.name}
                    </h3>
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      {getCategoryLabel(stat.category)}
                    </span>
                  </div>
                </div>

                {travelers.length > 1 &&
                  stat.name !== 'Primary Traveler (You)' &&
                  stat.name !== 'Voyageur principal (Vous)' && (
                  <button
                    type="button"
                    onClick={() => onRemoveFamilyMember(trip.id, stat.name)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    title={isFr ? `Retirer ${stat.name}` : `Remove ${stat.name}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Packing Progress */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">
                    {isFr ? 'Préparation des bagages' : 'Packing Readiness'}
                  </span>
                  <span className="font-black text-slate-900 dark:text-white">
                    {isFr ? `${stat.percent} %` : `${stat.percent}%`}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      stat.percent === 100 ? 'bg-emerald-500' : 'bg-purple-600'
                    }`}
                    style={{ width: `${stat.percent}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  {stat.itemsCount === 0 
                    ? (isFr ? 'Aucun article assigné pour l’instant' : 'No packing items assigned yet')
                    : isFr
                      ? `${stat.packedCount} sur ${stat.itemsCount} ${stat.itemsCount === 1 ? 'article emballé' : 'articles emballés'}`
                      : `${stat.packedCount} of ${stat.itemsCount} ${stat.itemsCount === 1 ? 'item' : 'items'} packed`}
                </p>
              </div>

              {/* Assigned Luggage */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  {isFr ? 'Bagages assignés :' : 'Assigned Bags:'}
                </span>
                {stat.assignedBags.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px]">
                    {isFr ? 'Aucun bagage assigné en particulier' : 'No bags specifically assigned'}
                  </p>
                ) : (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {stat.assignedBags.map((b) => (
                      <span
                        key={b.id}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
                      >
                        <Luggage className="w-3 h-3" />
                        <span>{b.label}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Filter Button */}
            {onFilterByTraveler && (
              <button
                type="button"
                onClick={() => onFilterByTraveler(stat.name)}
                className="w-full py-2 rounded-xl bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/60 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <span>
                  {isFr
                    ? `Voir la liste de ${stat.name}`
                    : `View ${stat.name}'s Checklist`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Share / Invite Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-purple-200 dark:border-purple-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2 className="w-4 h-4 text-purple-600" />
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  {isFr ? 'Collaborer sur ce voyage' : 'Collaborate on Trip'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                aria-label={isFr ? 'Fermer' : 'Close'}
                className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isFr
                ? 'Invitez un compagnon de voyage ou un membre de votre famille à cocher des articles et coordonner les valises.'
                : 'Invite a travel companion or family member to check off items and coordinate suitcases.'}
            </p>

            <form onSubmit={handleCreateShareInvite} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  {isFr ? 'Adresse courriel du compagnon' : 'Companion Email Address'}
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder={isFr ? 'compagnon@exemple.com' : 'companion@example.com'}
                  className="w-full h-10 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  {isFr ? 'Niveau d’accès' : 'Access Level'}
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as 'VIEWER' | 'EDITOR')}
                  className="w-full h-10 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="EDITOR">
                    {isFr ? 'Éditeur (Peut cocher les articles et ajouter des bagages)' : 'Editor (Can check off items & add luggage)'}
                  </option>
                  <option value="VIEWER">
                    {isFr ? 'Lecteur (Itinéraire et liste en lecture seule)' : 'Viewer (Read-only itinerary & checklist)'}
                  </option>
                </select>
              </div>

              <button
                type="submit"
                disabled={inviteSubmitting}
                className="w-full h-10 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>
                  {inviteSubmitting
                    ? (isFr ? 'Enregistrement de l’invitation…' : 'Sending invitation…')
                    : (isFr ? 'Envoyer l’invitation de collaboration' : 'Send Collaboration Invite')}
                </span>
              </button>
            </form>

            {inviteError && (
              <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <span>{inviteError}</span>
              </div>
            )}

            {invitedNotice && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {isFr
                    ? 'Invitation enregistrée et courriel envoyé ! Votre compagnon verra ce voyage dès sa connexion.'
                    : 'Invitation saved and email sent! Your companion will see this shared trip when they sign in.'}
                </span>
              </div>
            )}

            {!isSharedMemberViewing && companions.filter((c) => c.status === 'PENDING' || c.status === 'ACCEPTED').length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isFr ? 'Compagnons actifs et en attente' : 'Active & Pending Collaborators'}
                </p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {companions
                    .filter((c) => c.status === 'PENDING' || c.status === 'ACCEPTED')
                    .map((c) => {
                      const isAccepted = c.status === 'ACCEPTED';
                      const isBusy = revokingSlotId === c.slotId;
                      return (
                        <div
                          key={c.slotId}
                          className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 dark:text-slate-100 truncate">
                              {c.inviteeName ? `${c.inviteeName} (${c.inviteeEmail})` : c.inviteeEmail}
                            </p>
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-bold mt-0.5 ${
                                isAccepted ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                              }`}
                            >
                              {isAccepted ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                              <span>{isAccepted ? (isFr ? 'Accepté · Synchronisé' : 'Accepted · Linked') : (isFr ? 'En attente' : 'Pending')}</span>
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRevokeCollaborator(c)}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>{isBusy ? (isFr ? 'Révocation…' : 'Revoking…') : (isFr ? 'Révoquer' : 'Revoke')}</span>
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                {isFr ? 'Ou partager un lien direct :' : 'Or share direct trip link:'}
              </span>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>
                  {copiedLink
                    ? (isFr ? 'Lien copié !' : 'Link Copied!')
                    : (isFr ? 'Copier le lien de partage' : 'Copy Share Link')}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
