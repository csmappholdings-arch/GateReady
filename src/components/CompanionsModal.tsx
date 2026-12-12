import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Users,
  X,
  Mail,
  UserPlus,
  Check,
  Crown,
  Trash2,
  ArrowRight,
  LogOut,
  ShieldCheck,
  AlertCircle,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { usePacking } from '../context/PackingContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CompanionInvite,
  CompanionRecord,
  JoinedOwner
} from '../types/travel';
import {
  subscribeToOwnerCompanions,
  subscribeToIncomingInvites,
  inviteCompanion,
  acceptCompanionInvite,
  declineCompanionInvite,
  revokeCompanion
} from '../lib/companions';

interface CompanionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSharedTrip?: (tripId: string, ownerUid: string) => void;
}

export const CompanionsModal: React.FC<CompanionsModalProps> = ({
  isOpen,
  onClose,
  onOpenSharedTrip
}) => {
  const { user } = useAuth();
  const {
    tier,
    isMasterKey,
    isTrialActive,
    isReferralPlatinumActive,
    openPaywall
  } = useSubscription();
  const {
    trips,
    sharedTrips,
    joinedOwners,
    selectTrip,
    refreshSharedTrips,
    leaveSharedTripGroup
  } = usePacking();
  const { lang, isFr } = useLanguage();

  const [companions, setCompanions] = useState<CompanionRecord[]>([]);
  const [incomingInvites, setIncomingInvites] = useState<CompanionInvite[]>([]);
  const [emailInput, setEmailInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const hasPlatinum = Boolean(
    tier === 'PLATINUM' || isMasterKey || isTrialActive || isReferralPlatinumActive
  );
  const hasGold = Boolean(!hasPlatinum && tier === 'GOLD');
  const canInvite = hasPlatinum || hasGold;

  useEffect(() => {
    if (!isOpen || !user) {
      return;
    }
    const unsubComp = subscribeToOwnerCompanions(user.uid, setCompanions);
    const unsubInv = subscribeToIncomingInvites(user.email || '', setIncomingInvites);
    return () => {
      unsubComp();
      unsubInv();
    };
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) {
      setFeedback(null);
      setEmailInput('');
    }
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const activeSlots = companions.filter(
    (c) => c.status === 'PENDING' || c.status === 'ACCEPTED'
  );
  const goldLimitReached = hasGold && activeSlots.length >= 1;

  const ownerTripIds = trips
    .filter((t) => !t.isDemo && !t.id.startsWith('trip-demo-'))
    .map((t) => t.id);

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    if (!canInvite) {
      openPaywall(
        isFr
          ? 'La synchronisation famille et compagnons est offerte avec Gold (1 compagnon / 2 voyageurs) et Platinum (compagnons illimités).'
          : 'Family & Companion Sync is included with Gold (1 companion / 2 travelers) and Platinum (unlimited companions).',
        { bypassValueMoment: true, context: 'traveler_limit', defaultShowPlans: true }
      );
      return;
    }

    setSubmitting(true);
    try {
      const createdInvite = await inviteCompanion({
        ownerUid: user.uid,
        ownerEmail: user.email || '',
        ownerName: user.displayName || user.email || 'Traveler',
        inviteeEmail: emailInput,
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
            'Authorization': `Bearer ${idToken}`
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
        console.error('[CompanionsModal] Companion invite email failed:', emailErrorMsg);
        // Roll back the companion slot so no orphaned pending slot blocks retries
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

      console.log('[CompanionsModal] Companion invite email dispatched:', {
        inviteId: createdInvite.id,
        provider: emailProvider,
        id: emailMessageId
      });

      setEmailInput('');
      setFeedback({
        type: 'success',
        message: isFr
          ? 'Invitation enregistrée et courriel envoyé ! Votre compagnon la verra dès sa connexion avec cette adresse courriel.'
          : 'Invitation saved and email sent! Your companion will see it when they sign in with that email address.'
      });
    } catch (err: any) {
      const code = err?.message || '';
      let msg = isFr
        ? 'Impossible d’envoyer l’invitation. Veuillez réessayer.'
        : 'Unable to send invitation. Please try again.';
      if (code === 'INVALID_EMAIL') {
        msg = isFr ? 'Veuillez entrer une adresse courriel valide.' : 'Please enter a valid email address.';
      } else if (code === 'SELF_INVITE') {
        msg = isFr ? 'Vous ne pouvez pas vous inviter vous-même.' : 'You cannot invite your own email address.';
      } else if (code === 'ALREADY_INVITED') {
        msg = isFr ? 'Cette adresse courriel a déjà une invitation active.' : 'This email already has an active invitation.';
      } else if (code === 'GOLD_LIMIT_REACHED') {
        msg = isFr
          ? 'Votre forfait Gold comprend 1 place de compagnon (2 voyageurs au total). Passez à Platinum pour en ajouter plus.'
          : 'Your Gold plan includes 1 companion slot (2 travelers total). Upgrade to Platinum for unlimited companions.';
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
          ? 'Le courriel d’invitation n’a pas pu être envoyé. L’invitation a été annulée — veuillez vérifier l’adresse ou réessayer.'
          : 'The invitation email could not be delivered, so the invite was not kept. Please verify the address and try again.';
      }
      setFeedback({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptInvite = async (invite: CompanionInvite) => {
    if (!user) return;
    setBusyActionId(invite.id);
    setFeedback(null);
    try {
      await acceptCompanionInvite({
        invite,
        userUid: user.uid,
        userEmail: user.email || '',
        userName: user.displayName || user.email || 'Companion'
      });
      await refreshSharedTrips(invite.ownerUid).catch(() => []);
      setFeedback({
        type: 'success',
        message: isFr
          ? `Vous êtes maintenant synchronisé avec ${invite.ownerName || invite.ownerEmail}.`
          : `You are now synced with ${invite.ownerName || invite.ownerEmail}.`
      });
    } catch {
      setFeedback({
        type: 'error',
        message: isFr ? 'Erreur lors de l’acceptation.' : 'Failed to accept invitation.'
      });
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDeclineInvite = async (invite: CompanionInvite) => {
    setBusyActionId(invite.id);
    setFeedback(null);
    try {
      await declineCompanionInvite(invite.id);
    } catch {
      setFeedback({
        type: 'error',
        message: isFr ? 'Erreur lors du refus.' : 'Failed to decline invitation.'
      });
    } finally {
      setBusyActionId(null);
    }
  };

  const handleRevoke = async (companion: CompanionRecord) => {
    if (!user) return;
    setBusyActionId(companion.slotId);
    setFeedback(null);
    try {
      await revokeCompanion({ ownerUid: user.uid, companion });
      setFeedback({
        type: 'success',
        message: isFr ? 'Accès du compagnon révoqué immédiatement.' : 'Companion access revoked immediately.'
      });
    } catch {
      setFeedback({
        type: 'error',
        message: isFr ? 'Erreur lors de la révocation.' : 'Failed to revoke companion.'
      });
    } finally {
      setBusyActionId(null);
    }
  };

  const handleOpenOwnerTrips = async (owner: JoinedOwner) => {
    setBusyActionId(owner.ownerUid);
    setFeedback(null);
    try {
      let ownerTrip = sharedTrips.find((t) => t.ownerUid === owner.ownerUid);
      if (!ownerTrip) {
        const freshTrips = await refreshSharedTrips(owner.ownerUid).catch(() => []);
        ownerTrip = freshTrips.find((t) => t.ownerUid === owner.ownerUid);
      }
      if (ownerTrip) {
        selectTrip(ownerTrip);
        if (typeof window !== 'undefined') {
          try {
            window.dispatchEvent(
              new CustomEvent('gateready:open-shared-trip', {
                detail: { tripId: ownerTrip.id, ownerUid: owner.ownerUid }
              })
            );
          } catch {}
        }
        if (onOpenSharedTrip) {
          onOpenSharedTrip(ownerTrip.id, owner.ownerUid);
        }
        onClose();
      } else {
        setFeedback({
          type: 'error',
          message: isFr
            ? 'Ce voyageur n’a pas encore créé de voyage partagé actif.'
            : 'This traveler does not have any active shared trips yet.'
        });
      }
    } finally {
      setBusyActionId(null);
    }
  };

  const handleLeaveOwner = async (owner: JoinedOwner) => {
    setBusyActionId(owner.ownerUid);
    setFeedback(null);
    try {
      await leaveSharedTripGroup(owner);
    } catch {
      setFeedback({
        type: 'error',
        message: isFr ? 'Impossible de quitter ce groupe partagé.' : 'Unable to leave this shared group.'
      });
    } finally {
      setBusyActionId(null);
    }
  };

  const getStatusBadge = (status: CompanionRecord['status']) => {
    switch (status) {
      case 'ACCEPTED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
            <Check className="w-3 h-3" />
            {isFr ? 'Accepté · Synchronisé' : 'Accepted · Linked'}
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
            <Clock className="w-3 h-3" />
            {isFr ? 'En attente' : 'Pending'}
          </span>
        );
      case 'DECLINED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {isFr ? 'Refusé' : 'Declined'}
          </span>
        );
      case 'LEFT':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {isFr ? 'Quitté' : 'Left'}
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
            {isFr ? 'Révoqué' : 'Revoked'}
          </span>
        );
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label={isFr ? 'Compagnons et synchronisation familiale' : 'Companions & Family Sync'}
    >
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-purple-200 dark:border-purple-900 overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-purple-700 via-purple-600 to-indigo-700 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight truncate">
                {isFr ? 'Compagnons et partage familial' : 'Companions & Family Sync'}
              </h2>
              <p className="text-xs text-purple-100 truncate">
                {isFr
                  ? 'Partagez et préparez vos voyages en temps réel avec vos proches.'
                  : 'Share and pack trips collaboratively with your travel companions.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer shrink-0"
            aria-label={isFr ? 'Fermer' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!user ? (
            <div className="p-5 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-center space-y-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {isFr ? 'Connectez-vous pour synchroniser vos compagnons' : 'Sign in to use Family & Companion Sync'}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {isFr
                  ? 'Créez un compte gratuit ou connectez-vous pour inviter vos proches et partager vos valises.'
                  : 'Sign in or create a free account to invite companions and share live trip workspaces.'}
              </p>
            </div>
          ) : (
            <>
              {/* Entitlement Status Card */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3 flex-wrap">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Crown className={`w-4 h-4 ${hasPlatinum || hasGold ? 'text-amber-500 fill-amber-500' : 'text-slate-400'}`} />
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      {hasPlatinum
                        ? (isFr ? 'Compagnons illimités (Platinum)' : 'Unlimited Companions (Platinum)')
                        : hasGold
                          ? (isFr ? `${activeSlots.length} sur 1 compagnon (2 voyageurs au total)` : `${activeSlots.length} of 1 companion slots (2 travelers total)`)
                          : (isFr ? 'Forfait actuel : 1 voyageur uniquement' : 'Current plan: Solo traveler only')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {hasPlatinum
                      ? (isFr ? 'Invitez toute votre famille et révoquez l’accès à tout moment.' : 'Invite your whole family and revoke access at any time.')
                      : hasGold
                        ? (isFr ? 'Gold inclut 1 compagnon synchronisé. Passez à Platinum pour des compagnons illimités.' : 'Gold includes 1 synced companion. Upgrade to Platinum for unlimited companions.')
                        : (isFr ? 'Passez à Gold (1 compagnon) ou Platinum (illimité) pour inviter vos proches.' : 'Upgrade to Gold (1 companion) or Platinum (unlimited) to invite travel companions.')}
                  </p>
                </div>

                {!hasPlatinum && (
                  <button
                    type="button"
                    onClick={() =>
                      openPaywall(
                        isFr
                          ? 'Débloquez la synchronisation multi-voyageurs avec Gold (1 compagnon) ou Platinum (compagnons illimités).'
                          : 'Unlock multi-traveler Family & Companion Sync with Gold (1 companion) or Platinum (unlimited companions).',
                        { bypassValueMoment: true, context: 'traveler_limit', defaultShowPlans: true }
                      )
                    }
                    className="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
                  >
                    {isFr ? 'Améliorer' : 'Upgrade'}
                  </button>
                )}
              </div>

              {feedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-start gap-2 ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              {/* Invite Form */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {isFr ? 'Inviter un compagnon par courriel' : 'Invite a Companion by Email'}
                </h3>
                {canInvite ? (
                  goldLimitReached ? (
                    <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-between gap-3 flex-wrap">
                      <p className="text-xs text-amber-900 dark:text-amber-200 font-medium">
                        {isFr
                          ? 'Place Gold complète (1 sur 1 utilisée). Révoquez ce compagnon ou passez à Platinum pour en inviter d’autres.'
                          : 'Gold companion slot full (1 of 1 used). Revoke an existing companion or upgrade to Platinum for unlimited companions.'}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          openPaywall(
                            isFr
                              ? 'Passez à Platinum pour inviter un nombre illimité de compagnons.'
                              : 'Upgrade to Platinum for unlimited travel companions.',
                            { bypassValueMoment: true, context: 'traveler_limit', defaultShowPlans: true }
                          )
                        }
                        className="h-8 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-purple-950 font-black text-xs cursor-pointer shrink-0"
                      >
                        {isFr ? 'Passer à Platinum' : 'Upgrade to Platinum'}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleInviteSubmit} className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          placeholder={isFr ? 'courriel@compagnon.ca' : 'companion@email.com'}
                          className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>{submitting ? (isFr ? 'Envoi…' : 'Sending...') : (isFr ? 'Inviter' : 'Send Invite')}</span>
                      </button>
                    </form>
                  )
                ) : (
                  <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 flex items-center justify-between gap-3 flex-wrap">
                    <p className="text-xs text-purple-900 dark:text-purple-200 font-medium">
                      {isFr
                        ? 'Invitez un compagnon avec Gold (3,99 $ CA/mois) ou toute votre famille avec Platinum (4,99 $ CA/mois).'
                        : 'Invite 1 companion with Gold (CA$3.99/mo) or unlimited family with Platinum (CA$4.99/mo).'}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        openPaywall(
                          isFr
                            ? 'Débloquez les invitations compagnons avec Gold ou Platinum.'
                            : 'Unlock companion invitations with Gold or Platinum.',
                          { bypassValueMoment: true, context: 'traveler_limit', defaultShowPlans: true }
                        )
                      }
                      className="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {isFr ? 'Voir les forfaits' : 'See Plans'}
                    </button>
                  </div>
                )}
              </div>

              {/* Incoming Invitations */}
              {incomingInvites.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    {isFr ? `Invitations reçues (${incomingInvites.length})` : `Incoming Invitations (${incomingInvites.length})`}
                  </h3>
                  <div className="space-y-2">
                    {incomingInvites.map((inv) => (
                      <div
                        key={inv.id}
                        className="p-3.5 rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/30 flex items-center justify-between gap-3 flex-wrap"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {inv.ownerName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {inv.ownerEmail}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyActionId === inv.id}
                            onClick={() => handleDeclineInvite(inv)}
                            className="h-8 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {isFr ? 'Refuser' : 'Decline'}
                          </button>
                          <button
                            type="button"
                            disabled={busyActionId === inv.id}
                            onClick={() => handleAcceptInvite(inv)}
                            className="h-8 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{isFr ? 'Accepter' : 'Accept'}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Owner's Sent Companions */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {isFr ? `Vos compagnons (${activeSlots.length})` : `Your Companions (${activeSlots.length})`}
                </h3>
                {companions.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 p-3.5 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center">
                    {isFr
                      ? 'Aucun compagnon invité pour le moment.'
                      : 'No companions invited yet.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {companions.map((comp) => (
                      <div
                        key={comp.slotId}
                        className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 flex-wrap"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {comp.inviteeName || comp.inviteeEmail}
                            </span>
                            {getStatusBadge(comp.status)}
                          </div>
                          {comp.inviteeName && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {comp.inviteeEmail}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={busyActionId === comp.slotId}
                          onClick={() => handleRevoke(comp)}
                          className="h-8 px-3 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{isFr ? 'Révoquer' : 'Revoke'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Joined Shared Owners */}
              {joinedOwners.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isFr ? `Voyages partagés avec vous (${joinedOwners.length})` : `Shared With You (${joinedOwners.length})`}
                  </h3>
                  <div className="space-y-2">
                    {joinedOwners.map((owner) => {
                      const count = sharedTrips.filter((t) => t.ownerUid === owner.ownerUid).length;
                      return (
                        <div
                          key={owner.ownerUid}
                          className="p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 flex items-center justify-between gap-3 flex-wrap"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {owner.ownerName}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {owner.ownerEmail} · {count} {isFr ? (count === 1 ? 'voyage' : 'voyages') : (count === 1 ? 'trip' : 'trips')}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busyActionId === owner.ownerUid}
                              onClick={() => handleLeaveOwner(owner)}
                              className="h-8 px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <LogOut className="w-3 h-3" />
                              <span>{isFr ? 'Quitter' : 'Leave'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyActionId === owner.ownerUid}
                              onClick={() => void handleOpenOwnerTrips(owner)}
                              className="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <span>{isFr ? 'Ouvrir' : 'Open Shared Trips'}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
