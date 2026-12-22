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
  const { lang, isFr, isZh, pick, lPath } = useLanguage();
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

  const primaryTravelerFallback = pick('Primary Traveler (You)', 'Voyageur principal (Vous)', '主要出行人（本人）');

  const travelers = trip.familyMembers && trip.familyMembers.length > 0
    ? trip.familyMembers
    : [primaryTravelerFallback];

  const allItems = trip.bags.flatMap((b) => b.items);

  // Compute individual packing stats for each traveler
  const travelerStats = travelers.map((name) => {
    const lower = name.toLowerCase();
    let cat: TravelerCategory = 'ADULT';
    if (lower.includes('child') || lower.includes('kid') || lower.includes('enfant') || name.includes('儿童')) cat = 'CHILD';
    if (
      lower.includes('infant') ||
      lower.includes('baby') ||
      lower.includes('toddler') ||
      lower.includes('bébé') ||
      lower.includes('nourrisson') ||
      name.includes('婴儿')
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
    if (cat === 'CHILD') return pick('CHILD', 'Enfant', '儿童');
    if (cat === 'INFANT') return pick('INFANT', 'Bébé', '婴儿');
    return pick('ADULT', 'Adulte', '成人');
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
            pick(
              'Traveler limit reached for your current plan.',
              'Limite de voyageurs atteinte pour votre forfait actuel.',
              '已达到当前方案的同行人数上限。'
            )
        );
        return;
      }
      if (openPaywall) {
        openPaywall(
          check.reason ||
            pick(
              'Upgrade to Gold (2 travelers) or Platinum (unlimited) to pack for family members.',
              'Passez à Gold (2 voyageurs) ou Platinum (illimité) pour préparer les bagages des membres de votre famille.',
              '升级至 Gold（最多 2 位同行人）或 Platinum（不限人数），即可为全家成员分别管理行李。'
            )
        );
      }
      return;
    }

    setTravelerLimitError(null);
    const tag =
      selectedCategory === 'CHILD'
        ? pick(' (Child)', ' (Enfant)', '（儿童）')
        : selectedCategory === 'INFANT'
          ? pick(' (Infant)', ' (Bébé)', '（婴儿）')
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
        pick(
          'Please sign in to your GateReady account to send a cloud-synced collaboration invite.',
          'Connectez-vous à votre compte GateReady pour envoyer une invitation synchronisée.',
          '请先登录您的 GateReady 账户，再发送云端同步的同行协作邀请。'
        )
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
        pick(
          'Only the trip owner can invite or manage collaborators.',
          'Seul le propriétaire du voyage peut inviter ou gérer les compagnons.',
          '仅行程创建者可以邀请或管理同行协作者。'
        )
      );
      return;
    }

    if (!canInviteCompanions) {
      if (openPaywall) {
        openPaywall(
          pick(
            'Family & companion trip collaboration is unlocked with Gold (CA$3.99/mo) and Platinum.',
            'La collaboration familiale et avec vos compagnons de voyage est débloquée avec Gold (3,99 $ CA/mois) et Platinum.',
            '家庭与同行协作功能由 Gold（CA$3.99/月）及 Platinum 方案解锁。'
          ),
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
      let msg = pick(
        'Unable to save the collaboration invite to the server. Please try again.',
        'Impossible d’enregistrer l’invitation sur le serveur. Veuillez réessayer.',
        '无法将协作邀请保存至服务器，请稍后重试。'
      );
      if (code === 'INVALID_EMAIL') {
        msg = pick('Please enter a valid email address.', 'Veuillez entrer une adresse courriel valide.', '请输入有效的电子邮箱地址。');
      } else if (code === 'SELF_INVITE') {
        msg = pick('You cannot invite your own email address.', 'Vous ne pouvez pas vous inviter vous-même.', '不能邀请您自己的邮箱。');
      } else if (code === 'ALREADY_INVITED') {
        msg = pick(
          'This email address already has an active invitation.',
          'Cette adresse courriel possède déjà une invitation active.',
          '该邮箱已有有效邀请，无需重复发送。'
        );
      } else if (code === 'GOLD_LIMIT_REACHED') {
        msg = pick(
          'Your Gold plan includes 1 companion slot. Upgrade to Platinum for unlimited companions.',
          'Votre forfait Gold comprend 1 place de compagnon. Passez à Platinum pour en ajouter davantage.',
          'Gold 方案包含 1 个同行协作名额。升级至 Platinum 即可不限名额邀请。'
        );
      } else if (code === 'PLAN_REQUIRED') {
        msg = pick(
          'Upgrade to Gold or Platinum to invite companions.',
          'Passez à Gold ou Platinum pour inviter des compagnons.',
          '升级至 Gold 或 Platinum 即可邀请同行伙伴。'
        );
      } else if (code === 'INVITE_PERSISTENCE_FAILED') {
        msg = pick(
          'Server confirmation for the invitation failed. Please try again.',
          'La sauvegarde serveur de l’invitation a échoué. Veuillez réessayer.',
          '服务器确认邀请失败，请重试。'
        );
      } else if (code.startsWith('EMAIL_DELIVERY_FAILED:')) {
        msg = pick(
          'The invitation email could not be delivered, so the invitation was not saved. Please verify the email address and try again.',
          'Le courriel d’invitation n’a pas pu être envoyé. L’invitation n’a pas été conservée — veuillez vérifier l’adresse ou réessayer.',
          '邀请邮件未能成功投递，因此系统未保留该邀请。请核对邮箱地址后重试。'
        );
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
        pick(
          'Failed to revoke companion access.',
          'Erreur lors de la révocation de l’accès du compagnon.',
          '取消同行协作权限时出错，请稍后重试。'
        )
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
              {pick('Family & Group Travel Workspace', 'Espace voyage en famille et en groupe', '家庭与多人同行工作区')}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            {pick('Traveller Preparation & Shared Packing', 'Préparation des voyageurs et bagages partagés', '同行人分工与共享行李打包')}
          </h2>
          <p className="text-xs text-purple-100/90 leading-relaxed">
            {pick(
              'Manage individual wardrobes for adults, children, and infants. Track who is ready to depart.',
              'Gérez la garde-robe de chaque adulte, enfant et bébé. Suivez qui est prêt pour le départ.',
              '分别管理成人、儿童与婴儿的个人物品与箱包，随时查看每位成员的打包就绪进度。'
            )}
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
            <span>{pick('Invite Family Member', 'Inviter un membre de la famille', '邀请家人或同行伙伴')}</span>
          </button>
        </div>
      </div>

      {/* Add New Traveler Form */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <form onSubmit={handleAddTraveler} className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
              {pick('Add Traveler to Trip', 'Ajouter un voyageur au voyage', '向本行程添加同行人')}
            </span>
            {tier === 'FREE' && travelers.length >= 1 && (
              <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Crown className="w-3 h-3" />{' '}
                {pick(
                  'Gold unlocks 2 travelers · Platinum unlocks unlimited',
                  'Gold débloque 2 voyageurs · Platinum débloque l’illimité',
                  'Gold 解锁 2 位同行人 · Platinum 不限人数'
                )}
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              required
              value={newTravelerName}
              onChange={(e) => setNewTravelerName(e.target.value)}
              placeholder={pick('e.g. Sarah, Liam, Grandma Rose', 'ex. Sarah, Liam, Mamie Rose', '例如：小明、妈妈、Leo')}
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
                <span>{pick('Adult', 'Adulte', '成人')}</span>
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
                <span>{pick('Child', 'Enfant', '儿童')}</span>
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
                <span>{pick('Infant', 'Bébé', '婴儿')}</span>
              </button>
            </div>

            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 shadow-sm cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{pick('Add Traveler', 'Ajouter un voyageur', '添加同行人')}</span>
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
                {pick('Account Linked to Shared Trip', 'Compte synchronisé avec le voyage partagé', '账户已关联至此共享行程')}
              </p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300 truncate">
                {pick(
                  `Live collaboration with ${trip.ownerName || trip.ownerEmail || 'trip owner'}`,
                  `Partagé en direct par ${trip.ownerName || trip.ownerEmail || 'le propriétaire du voyage'}`,
                  `正在与 ${trip.ownerName || trip.ownerEmail || '行程创建者'} 实时协作`
                )}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-[10px] font-black uppercase">
            {pick('Linked', 'Synchronisé', '已同步')}
          </span>
        </div>
      ) : companions.filter((c) => c.status === 'PENDING' || c.status === 'ACCEPTED').length > 0 ? (
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-purple-600" />
              <span className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                {pick('Collaborators & Sync Status', 'Compagnons et état de synchronisation', '同行协作者与同步状态')}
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
              {pick('+ Invite Companion', '+ Inviter un compagnon', '+ 邀请同行人')}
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
                              ? pick('Accepted · Linked', 'Accepté · Synchronisé', '已接受 · 已同步')
                              : pick('Pending', 'En attente', '待接受')}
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
                      {isBusy ? pick('Revoking…', 'Révocation…', '移除中…') : pick('Revoke', 'Révoquer', '取消协作')}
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
                  stat.name !== 'Voyageur principal (Vous)' &&
                  stat.name !== '主要出行人（本人）' && (
                  <button
                    type="button"
                    onClick={() => onRemoveFamilyMember(trip.id, stat.name)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    title={pick(`Remove ${stat.name}`, `Retirer ${stat.name}`, `移除 ${stat.name}`)}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Packing Progress */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">
                    {pick('Packing Readiness', 'Préparation des bagages', '打包就绪度')}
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
                    ? pick('No packing items assigned yet', 'Aucun article assigné pour l’instant', '暂未分配专属物品')
                    : isZh
                      ? `已打包 ${stat.packedCount} / ${stat.itemsCount} 件物品`
                      : isFr
                        ? `${stat.packedCount} sur ${stat.itemsCount} ${stat.itemsCount === 1 ? 'article emballé' : 'articles emballés'}`
                        : `${stat.packedCount} of ${stat.itemsCount} ${stat.itemsCount === 1 ? 'item' : 'items'} packed`}
                </p>
              </div>

              {/* Assigned Luggage */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  {pick('Assigned Bags:', 'Bagages assignés :', '名下行李：')}
                </span>
                {stat.assignedBags.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px]">
                    {pick('No bags specifically assigned', 'Aucun bagage assigné en particulier', '暂未单独指定行李')}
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
                  {pick(
                    `View ${stat.name}'s Checklist`,
                    `Voir la liste de ${stat.name}`,
                    `查看 ${stat.name} 的物品清单`
                  )}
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
                  {pick('Collaborate on Trip', 'Collaborer sur ce voyage', '共享与协作规划行程')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                aria-label={pick('Close', 'Fermer', '关闭')}
                className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {pick(
                'Invite a travel companion or family member to check off items and coordinate suitcases.',
                'Invitez un compagnon de voyage ou un membre de votre famille à cocher des articles et coordonner les valises.',
                '邀请同行伙伴或家人共同勾选行李物品，协同分配行李箱空间。'
              )}
            </p>

            <form onSubmit={handleCreateShareInvite} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  {pick('Companion Email Address', 'Adresse courriel du compagnon', '同行人电子邮箱')}
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder={pick('companion@example.com', 'compagnon@exemple.com', 'companion@example.com')}
                  className="w-full h-10 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  {pick('Access Level', 'Niveau d’accès', '协作权限')}
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as 'VIEWER' | 'EDITOR')}
                  className="w-full h-10 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 [color-scheme:light] dark:[color-scheme:dark]"
                >
                  <option value="EDITOR">
                    {pick(
                      'Editor (Can check off items & add luggage)',
                      'Éditeur (Peut cocher les articles et ajouter des bagages)',
                      '编辑者（可勾选物品及添加行李）'
                    )}
                  </option>
                  <option value="VIEWER">
                    {pick(
                      'Viewer (Read-only itinerary & checklist)',
                      'Lecteur (Itinéraire et liste en lecture seule)',
                      '查看者（仅查看行程与清单）'
                    )}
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
                    ? pick('Sending invitation…', 'Enregistrement de l’invitation…', '正在发送邀请…')
                    : pick('Send Collaboration Invite', 'Envoyer l’invitation de collaboration', '发送协作邀请')}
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
                  {pick(
                    'Invitation saved and email sent! Your companion will see this shared trip when they sign in.',
                    'Invitation enregistrée et courriel envoyé ! Votre compagnon verra ce voyage dès sa connexion.',
                    '邀请已保存并发送邮件！对方登录 GateReady 后即可看到该共享行程。'
                  )}
                </span>
              </div>
            )}

            {!isSharedMemberViewing && companions.filter((c) => c.status === 'PENDING' || c.status === 'ACCEPTED').length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {pick('Active & Pending Collaborators', 'Compagnons actifs et en attente', '已加入及待接受的协作者')}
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
                              <span>
                                {isAccepted
                                  ? pick('Accepted · Linked', 'Accepté · Synchronisé', '已接受 · 已同步')
                                  : pick('Pending', 'En attente', '待接受')}
                              </span>
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRevokeCollaborator(c)}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>{isBusy ? pick('Revoking…', 'Révocation…', '移除中…') : pick('Revoke', 'Révoquer', '取消协作')}</span>
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                {pick('Or share direct trip link:', 'Ou partager un lien direct :', '或分享直达行程链接：')}
              </span>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>
                  {copiedLink
                    ? pick('Link Copied!', 'Lien copié !', '链接已复制！')
                    : pick('Copy Share Link', 'Copier le lien de partage', '复制分享链接')}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
