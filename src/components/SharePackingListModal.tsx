import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Trip } from '../types/travel';
import {
  X,
  Share2,
  Copy,
  Check,
  MessageSquare,
  Mail,
  Gift,
  ExternalLink,
  RefreshCw,
  Trash2,
  Link2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePacking } from '../context/PackingContext';
import { useLanguage } from '../i18n/LanguageContext';
import { getPlanDefinitionsForLang } from '../i18n/appFr';

interface SharePackingListModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: Trip;
  onOpenReferral?: () => void;
}

export const SharePackingListModal: React.FC<SharePackingListModalProps> = ({
  isOpen,
  onClose,
  trip,
  onOpenReferral
}) => {
  const { user } = useAuth();
  const { createOrRegenerateShareLink, revokeShareLink } = usePacking();
  const { lang, isFr, isZh, lPath } = useLanguage();
  const plans = getPlanDefinitionsForLang(lang);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [busyAction, setBusyAction] = useState<'create' | 'regenerate' | 'revoke' | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const langPrefix = isZh ? '/zh/' : isFr ? '/fr/' : '/';
  const baseUrl =
    typeof window !== 'undefined'
      ? window.location.origin + langPrefix
      : `https://gateready.ca${langPrefix}`;

  const activeShareToken = trip.shareToken || '';
  const readOnlyShareUrl = activeShareToken
    ? `${baseUrl}?shared_list=${encodeURIComponent(activeShareToken)}`
    : '';

  const totalItems = trip.bags.reduce((acc, b) => acc + b.items.length, 0);
  const packedItems = trip.bags.reduce((acc, b) => acc + b.items.filter((i) => i.isPacked).length, 0);

  const itemsText = trip.bags
    .map((bag) => {
      const lines = bag.items.map((it) => `  - [${it.isPacked ? 'x' : ' '}] ${it.name} (x${it.quantity})`);
      return `${bag.label}:\n${lines.length > 0 ? lines.join('\n') : isZh ? '  （暂无物品）' : isFr ? '  (Aucun article)' : '  (No items)'}`;
    })
    .join('\n\n');

  const shareSummaryText = isZh
    ? `GateReady.ca 行李打包清单：${trip.name}${trip.destinationCity ? `（${trip.destinationCity}）` : ''}
打包进度：${packedItems}/${totalItems} 件物品已装入

${itemsText}${readOnlyShareUrl ? `\n\n只读分享链接：${readOnlyShareUrl}` : ''}`
    : isFr
    ? `Liste d’emballage GateReady.ca pour ${trip.name}${trip.destinationCity ? ` (${trip.destinationCity})` : ''}
Progression : ${packedItems}/${totalItems} ${totalItems <= 1 ? 'article emballé' : 'articles emballés'}

${itemsText}${readOnlyShareUrl ? `\n\nLien lecture seule : ${readOnlyShareUrl}` : ''}`
    : `GateReady.ca Packing List for ${trip.name}${trip.destinationCity ? ` (${trip.destinationCity})` : ''}
Progress: ${packedItems}/${totalItems} ${totalItems === 1 ? 'item' : 'items'} packed

${itemsText}${readOnlyShareUrl ? `\n\nRead-only link: ${readOnlyShareUrl}` : ''}`;

  const isTripOwner = Boolean(user && (!trip.ownerUid || trip.ownerUid === user.uid));

  const handleGenerateOrRegenerate = async (regenerate: boolean) => {
    setLinkError(null);
    setBusyAction(regenerate ? 'regenerate' : 'create');
    try {
      await createOrRegenerateShareLink(trip.id, { regenerate });
    } catch (err) {
      console.warn('Share packing list update failed:', err);
      const safeError = !user
        ? (isZh
            ? '请先登录账户，再生成只读分享链接。'
            : isFr
            ? 'Veuillez vous connecter pour créer un lien de partage en lecture seule.'
            : 'Please sign in to create a read-only share link.')
        : !isTripOwner
        ? (isZh
            ? '仅行程创建者可管理此分享链接。'
            : isFr
            ? 'Seul le propriétaire du voyage peut gérer ce lien de partage.'
            : 'Only the trip owner can manage this share link.')
        : (isZh
            ? '暂时无法更新分享链接，请稍后再试。'
            : isFr
            ? 'Impossible de mettre à jour le lien de partage pour le moment. Veuillez réessayer dans un instant.'
            : 'Unable to update the share link right now. Please try again in a moment.');
      setLinkError(safeError);
    } finally {
      setBusyAction(null);
    }
  };

  const handleRevoke = async () => {
    setLinkError(null);
    setBusyAction('revoke');
    try {
      await revokeShareLink(trip.id);
    } catch (err) {
      console.warn('Share packing list revoke failed:', err);
      setLinkError(
        isZh
          ? '暂时无法撤销此分享链接，请稍后再试。'
          : isFr
          ? 'Impossible de révoquer le lien de partage pour le moment. Veuillez réessayer dans un instant.'
          : 'Unable to revoke the share link right now. Please try again in a moment.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyLink = () => {
    if (!readOnlyShareUrl) return;
    navigator.clipboard.writeText(readOnlyShareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleCopySummary = () => {
    navigator.clipboard.writeText(shareSummaryText);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2200);
  };

  const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareSummaryText)}`;
  const emailSubject = encodeURIComponent(
    isZh
      ? `行李打包清单：${trip.name}（${trip.destinationCity || 'GateReady'}）`
      : isFr
      ? `Liste d’emballage : ${trip.name} (${trip.destinationCity || 'GateReady'})`
      : `Packing List: ${trip.name} (${trip.destinationCity || 'GateReady'})`
  );
  const emailBody = encodeURIComponent(shareSummaryText);
  const mailtoUrl = `mailto:?subject=${emailSubject}&body=${emailBody}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md min-h-screen cursor-pointer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-lg my-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col relative z-[100000] cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-5 sm:p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={isZh ? '关闭' : isFr ? 'Fermer' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5 mb-1.5">
            <Share2 className="w-5 h-5 text-purple-200" />
            <span className="text-xs font-bold text-purple-200">
              {isZh ? '只读行李清单链接 · 全版本免费' : isFr ? 'Partage en lecture seule · Tous les forfaits' : 'Read-Only Packing List Link · All Tiers'}
            </span>
          </div>

          <h3 className="text-xl font-bold text-white tracking-tight">
            {isZh ? '分享行李打包清单' : isFr ? 'Partager la liste d’emballage' : 'Share Packing List'}
          </h3>
          <p className="text-xs text-purple-200/90 mt-1 leading-relaxed">
            {isZh
              ? '生成只读分享链接给同行亲友查看行李与物品，对方无需登录即可打开，且不会暴露您的账户或旅行证件夹隐私。'
              : isFr
              ? 'Partagez un lien en lecture seule vers vos bagages et articles — sans connexion requise et sans exposer vos informations personnelles.'
              : 'Share a read-only link to your bags and items that opens without signing in—with zero account, address, or Travel Wallet data exposed.'}
          </p>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 space-y-4 text-xs">
          {/* Trip Summary */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{trip.name}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {trip.destinationCity ? `${trip.destinationCity} · ` : ''}
                {trip.bags.length} {isZh ? '件行李' : isFr ? (trip.bags.length <= 1 ? 'bagage' : 'bagages') : trip.bags.length === 1 ? 'bag' : 'bags'} ·{' '}
                {packedItems}/{totalItems} {isZh ? '已装入' : isFr ? 'emballés' : 'packed'}
              </p>
            </div>
          </div>

          {/* Revocable Read-Only Share Link */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>{isZh ? '可随时撤销的只读链接' : isFr ? 'Lien public en lecture seule' : 'Revocable Read-Only Link'}</span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {isZh ? '仅显示清单' : isFr ? 'Liste uniquement' : 'List only'}
              </span>
            </div>

            {!isTripOwner ? (
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {isZh
                  ? '请使用行程创建者账户登录，即可创建、重置或撤销只读网页分享链接。'
                  : isFr
                  ? 'Connectez-vous en tant que propriétaire du voyage pour créer ou révoquer un lien web en lecture seule.'
                  : 'Sign in as the trip owner to create, regenerate, or revoke a live web read-only packing list link.'}
              </p>
            ) : readOnlyShareUrl ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={readOnlyShareUrl}
                    aria-label={isZh ? '只读分享链接' : isFr ? 'Lien en lecture seule' : 'Read-only share link'}
                    className="flex-1 h-9 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 select-all"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`h-9 px-3.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                      copiedLink
                        ? 'bg-emerald-600 text-white'
                        : 'bg-purple-600 hover:bg-purple-700 text-white'
                    }`}
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? (isZh ? '已复制' : isFr ? 'Copié' : 'Copied') : (isZh ? '复制' : isFr ? 'Copier' : 'Copy')}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => handleGenerateOrRegenerate(true)}
                    className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-[11px] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{isZh ? '重新生成链接' : isFr ? 'Régénérer le lien' : 'Regenerate Link'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={handleRevoke}
                    className="h-8 px-3 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 font-semibold text-[11px] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{isZh ? '立即撤销链接' : isFr ? 'Révoquer immédiatement' : 'Revoke Link'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  {isZh
                    ? '当前尚未启用分享链接。点击下方按钮生成链接，对方无需登录即可只读查看此清单。'
                    : isFr
                    ? 'Aucun lien actif. Générez un lien sécurisé pour permettre la consultation sans compte.'
                    : 'No active share link. Generate a link so anyone with it can view this list without signing in.'}
                </p>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => handleGenerateOrRegenerate(false)}
                  className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>
                    {busyAction === 'create'
                      ? isZh ? '正在生成...' : isFr ? 'Création...' : 'Generating...'
                      : isZh ? '生成只读分享链接' : isFr ? 'Créer le lien lecture seule' : 'Generate Read-Only Link'}
                  </span>
                </button>
              </div>
            )}

            {linkError && (
              <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{linkError}</p>
            )}
          </div>

          {/* Quiet Companion / Family-Sharing Context (Share Links Remain Free on All Tiers) */}
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed px-1">
            {isZh ? (
              <>
                只读分享链接在所有版本中均免费且可随时撤销。需要与同行人协同编辑？{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  Gold（{plans.GOLD.formattedMonthly}/月 · {plans.GOLD.formattedYearly}/年）
                </strong>{' '}
                支持 2 位旅客实时同步，{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  Platinum（{plans.PLATINUM.formattedMonthly}/月 · {plans.PLATINUM.formattedYearly}/年）
                </strong>{' '}
                支持无限旅客与家庭共享。{' '}
                <a href={lPath('/pricing/')} className="text-purple-700 dark:text-purple-300 font-semibold hover:underline">
                  查看套餐 →
                </a>
              </>
            ) : isFr ? (
              <>
                Les liens en lecture seule restent gratuits et révocables sur tous les forfaits. Vous emballez ensemble ?{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  Gold ({plans.GOLD.formattedMonthly}/mois · {plans.GOLD.formattedYearly}/an)
                </strong>{' '}
                synchronise 2 voyageurs en direct et{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  Platinum ({plans.PLATINUM.formattedMonthly}/mois · {plans.PLATINUM.formattedYearly}/an)
                </strong>{' '}
                couvre les voyageurs et la famille sans limite.{' '}
                <a href={lPath('/pricing/')} className="text-purple-700 dark:text-purple-300 font-semibold hover:underline">
                  Voir les forfaits →
                </a>
              </>
            ) : (
              <>
                Read-only share links stay free and revocable on every plan. Packing together?{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  Gold ({plans.GOLD.formattedMonthly}/mo · {plans.GOLD.formattedYearly}/yr)
                </strong>{' '}
                syncs 2 travelers in real time, while{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  Platinum ({plans.PLATINUM.formattedMonthly}/mo · {plans.PLATINUM.formattedYearly}/yr)
                </strong>{' '}
                unlocks unlimited travelers &amp; family sharing.{' '}
                <a href={lPath('/pricing/')} className="text-purple-700 dark:text-purple-300 font-semibold hover:underline">
                  See plans →
                </a>
              </>
            )}
          </p>

          {/* Quick Share Buttons (WhatsApp & Email) */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 font-bold text-xs flex items-center justify-center gap-2 hover:bg-emerald-100 dark:hover:bg-emerald-950/80 transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <span>{isZh ? '通过 WhatsApp 发送' : isFr ? 'Envoyer par WhatsApp' : 'Send via WhatsApp'}</span>
            </a>

            <a
              href={mailtoUrl}
              className="h-9 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200 font-bold text-xs flex items-center justify-center gap-2 hover:bg-indigo-100 dark:hover:bg-indigo-950/80 transition-colors cursor-pointer"
            >
              <Mail className="w-4 h-4 text-indigo-600" />
              <span>{isZh ? '通过邮件发送' : isFr ? 'Envoyer par courriel' : 'Send via Email'}</span>
            </a>
          </div>

          {/* Copy Full Text Summary */}
          <button
            type="button"
            onClick={handleCopySummary}
            className="w-full h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>
              {copiedSummary
                ? (isZh ? '清单文本已复制到剪贴板！' : isFr ? 'Résumé copié dans le presse-papiers !' : 'Copied Packing Summary to Clipboard!')
                : (isZh ? '复制格式化文本清单' : isFr ? 'Copier le résumé texte' : 'Copy Formatted Text Summary')}
            </span>
          </button>

          {/* Referral Callout */}
          {onOpenReferral && (
            <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-start gap-3">
              <Gift className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900 dark:text-white">
                  {isZh ? '推荐好友 · 双方各得 1 个月免费试用' : isFr ? 'Parrainez un ami · 1 mois gratuit chacun' : 'Refer a Friend · Both Get 1 Month Free'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenReferral();
                  }}
                  className="mt-1 text-purple-700 dark:text-purple-300 font-bold text-[11px] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>{isZh ? '查看您的好友推荐面板' : isFr ? 'Voir votre tableau de parrainage' : 'View your referral program dashboard'}</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer"
          >
            {isZh ? '完成' : isFr ? 'Terminé' : 'Done'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
