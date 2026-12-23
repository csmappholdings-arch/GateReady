import React, { useEffect, useState } from 'react';
import { ArrowRight, BookmarkCheck, CheckCircle2, Sparkles, X } from 'lucide-react';
import { useAuthOptional } from '../context/AuthContext';
import { usePackingOptional } from '../context/PackingContext';
import { useSubscriptionOptional } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';
import { TRIAL_CTA_LABEL, TRIAL_DROP_NOTE } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_DROP_NOTE_FR } from '../i18n/faqFr';
import { TRIAL_CTA_LABEL_ZH, TRIAL_DROP_NOTE_ZH } from '../i18n/faqZh';
import { AuditedMoneyCalloutResult } from '../utils/auditedFeeCallout';
import { deriveSeatClassFromFareFamily } from '../data/airlineFareFamilies';
import { BagMaterial, BagType, getUserPresetWeightLbs } from '../types/travel';
import { PendingToolSave, savePendingToolSave } from '../utils/pendingToolSave';

export const RESULT_CTA_DISMISS_STORAGE_KEY = 'gateready_result_cta_dismissed_v1';
const DISMISS_SYNC_EVENT = 'gateready:result-cta-dismissed';

export function isResultCtaDismissedInSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(RESULT_CTA_DISMISS_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function dismissResultCtaForSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(RESULT_CTA_DISMISS_STORAGE_KEY, '1');
    window.dispatchEvent(new CustomEvent(DISMISS_SYNC_EVENT));
  } catch {}
}

export interface SaveCheckerBagConfig {
  type: BagType;
  label: string;
  material?: BagMaterial;
}

export interface SaveCheckerTripConfig {
  airlineName?: string;
  fareFamilyId?: string;
  destination?: string;
  arrivalDate?: string;
  bags?: SaveCheckerBagConfig[];
}

export interface ResultConversionCalloutProps {
  hasResult: boolean;
  hasUserInteracted?: boolean;
  moneyCallout?: AuditedMoneyCalloutResult | null;
  resultPromptEn: string;
  resultPromptFr: string;
  resultPromptZh?: string;
  ctaLabelEn?: string;
  ctaLabelFr?: string;
  ctaLabelZh?: string;
  saveTripHref: string;
  saveConfig?: SaveCheckerTripConfig;
  pendingToolPayload?: Omit<PendingToolSave, 'createdAt'>;
  onSaveToTrip?: () => void;
}

export const ResultConversionCallout: React.FC<ResultConversionCalloutProps> = ({
  hasResult,
  hasUserInteracted = true,
  moneyCallout,
  resultPromptEn,
  resultPromptFr,
  resultPromptZh,
  ctaLabelEn,
  ctaLabelFr,
  ctaLabelZh,
  saveTripHref,
  saveConfig,
  pendingToolPayload,
  onSaveToTrip
}) => {
  const { isFr, isZh, lPath } = useLanguage();
  const auth = useAuthOptional();
  const packing = usePackingOptional();
  const subscription = useSubscriptionOptional();
  const isSignedIn = Boolean(auth?.user || (auth?.loading && auth?.cachedUser));
  const [dismissed, setDismissed] = useState<boolean>(() => isResultCtaDismissedInSession());
  const [savedTripInfo, setSavedTripInfo] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    setDismissed(isResultCtaDismissedInSession());
    if (typeof window === 'undefined') return;
    const onSync = () => setDismissed(isResultCtaDismissedInSession());
    window.addEventListener(DISMISS_SYNC_EVENT, onSync);
    return () => window.removeEventListener(DISMISS_SYNC_EVENT, onSync);
  }, []);

  if (!hasResult) {
    return null;
  }

  const trialCta = isZh ? TRIAL_CTA_LABEL_ZH : isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const trialDropNote = isZh ? TRIAL_DROP_NOTE_ZH : isFr ? TRIAL_DROP_NOTE_FR : TRIAL_DROP_NOTE;
  const customCta =
    ctaLabelEn || ctaLabelFr || ctaLabelZh
      ? isZh && ctaLabelZh
        ? ctaLabelZh
        : isFr && ctaLabelFr
          ? ctaLabelFr
          : ctaLabelEn || trialCta
      : null;
  const guestCtaLabel = customCta || trialCta;
  const promptText = isZh && resultPromptZh ? resultPromptZh : isFr ? resultPromptFr : resultPromptEn;

  const handleDismiss = () => {
    dismissResultCtaForSession();
    setDismissed(true);
  };

  const handleDirectSignedInSave = () => {
    if (!isSignedIn || !packing) {
      if (onSaveToTrip) {
        onSaveToTrip();
      } else if (typeof window !== 'undefined') {
        window.location.href = saveTripHref;
      }
      return;
    }

    const airlineName = saveConfig?.airlineName?.trim() || moneyCallout?.airlineName || '';
    const fareFamily = saveConfig?.fareFamilyId?.trim() || moneyCallout?.fareFamilyId || '';
    const seatClass = deriveSeatClassFromFareFamily(fareFamily);
    const defaultTraveler = auth?.user?.displayName
      ? auth.user.displayName.split(' ')[0]
      : isZh
        ? '我'
        : isFr
          ? 'Moi'
          : 'Me';

    const bagsToSave = (saveConfig?.bags && saveConfig.bags.length > 0
      ? saveConfig.bags
      : [
          {
            type: 'CARRY_ON' as BagType,
            label: isZh ? '随身登机箱' : isFr ? 'Valise de cabine' : 'Carry-On Roller',
            material: 'HARD_SHELL' as BagMaterial
          }
        ]
    ).map((b) => {
      const mat: BagMaterial = b.material || (b.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL');
      return {
        type: b.type,
        label: b.label,
        assignedTo: defaultTraveler,
        material: mat,
        emptyBagWeightLbs: getUserPresetWeightLbs(b.type, mat)
      };
    });

    const activeTrips = packing.trips.filter((t) => !t.isArchived && !t.isDemo && !t.id.startsWith('trip-demo-'));
    const canCreateNew = subscription ? subscription.canAddTrip(activeTrips.length).allowed : true;

    const destination = saveConfig?.destination?.trim() || '';
    const arrivalDate = saveConfig?.arrivalDate?.trim() || undefined;

    if (canCreateNew || activeTrips.length === 0) {
      const tripTitle = destination
        ? isZh
          ? `${destination} 行程`
          : isFr
            ? `Voyage à ${destination}`
            : `${destination} Trip`
        : airlineName
          ? isZh
            ? `${airlineName} 行程`
            : isFr
              ? `Voyage ${airlineName}`
              : `${airlineName} Trip`
          : isZh
            ? '我的航班打包清单'
            : isFr
              ? 'Mon voyage en avion'
              : 'My Flight Trip';

      const created = packing.addTrip(
        tripTitle,
        'PLANE',
        airlineName,
        seatClass,
        bagsToSave,
        [defaultTraveler],
        {
          fareFamily: fareFamily || undefined,
          destinationCity: destination || undefined,
          destinationCountry: destination || undefined,
          departureDate: arrivalDate
        }
      );
      setSavedTripInfo({ id: created.id, name: created.name });
      return;
    }

    // Active trip cap reached (e.g., Free user already has 1 active trip): apply selection to active trip and confirm
    const targetTrip =
      activeTrips.find((t) => t.id === packing.currentTrip?.id) || activeTrips[0];
    if (targetTrip) {
      packing.updateTripDetails(targetTrip.id, {
        companyName: airlineName || targetTrip.companyName,
        seatClassOrCarSize: seatClass || targetTrip.seatClassOrCarSize,
        fareFamily: fareFamily || targetTrip.fareFamily,
        destinationCity: destination || targetTrip.destinationCity,
        destinationCountry: destination || targetTrip.destinationCountry,
        departureDate: arrivalDate || targetTrip.departureDate
      });
      for (const bagCfg of bagsToSave) {
        const hasType = targetTrip.bags.some((existing) => existing.type === bagCfg.type);
        const bagCheck = subscription ? subscription.canAddBag(targetTrip.bags, bagCfg.type) : { allowed: true };
        if (!hasType && bagCheck.allowed) {
          packing.addBagToTrip(
            targetTrip.id,
            bagCfg.type,
            bagCfg.label,
            targetTrip.familyMembers?.[0] || defaultTraveler,
            bagCfg.material,
            bagCfg.emptyBagWeightLbs
          );
        }
      }
      packing.selectTrip(targetTrip);
      setSavedTripInfo({ id: targetTrip.id, name: targetTrip.name });
      return;
    }

    if (onSaveToTrip) {
      onSaveToTrip();
    } else if (typeof window !== 'undefined') {
      window.location.href = saveTripHref;
    }
  };

  // Signed-in users always retain "Save to trip" regardless of guest dismissal or initial load.
  // Signed-out guests only see the trial CTA after actively interacting with tool controls.
  const effectiveDismissed = isSignedIn ? false : dismissed;
  const showActionCta = isSignedIn ? true : hasUserInteracted && !effectiveDismissed;

  if (!moneyCallout && !showActionCta) {
    return null;
  }

  return (
    <div className="space-y-3" data-testid="result-conversion-callout">
      {/* Audited Money-at-Stake Line (or positive Included on this fare notice) */}
      {moneyCallout && (
        <div
          className={`rounded-xl border p-3.5 sm:px-4 text-xs space-y-1.5 ${
            moneyCallout.isIncludedFare
              ? 'border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
          }`}
          data-testid="audited-money-callout"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {moneyCallout.isIncludedFare && (
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300"
                  data-testid="included-fare-badge"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{isZh ? '此票价已免费包含' : isFr ? 'Inclus dans ce tarif' : 'Included on this fare'}</span>
                </span>
              )}
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-800 dark:text-purple-300">
                {moneyCallout.contextLabel}
              </span>
            </div>
            <a
              href={lPath(moneyCallout.guidePath)}
              className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 hover:underline shrink-0"
            >
              {isZh ? `${moneyCallout.airlineName} 指南 →` : isFr ? `Guide ${moneyCallout.airlineName} →` : `${moneyCallout.airlineName} guide →`}
            </a>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug tabular-nums">
            {moneyCallout.headline}
          </p>
          {moneyCallout.secondaryNote && (
            <p
              className="text-xs text-slate-700 dark:text-slate-300 leading-snug tabular-nums"
              data-testid="audited-money-secondary-note"
            >
              {moneyCallout.secondaryNote}
            </p>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {isZh
              ? `数据来自公开费率表（核验日期：${moneyCallout.lastVerified}）· 购票时请以航司官网为准。`
              : isFr
                ? `Barème statique vérifié le ${moneyCallout.lastVerified} · Confirmez au moment de réserver.`
                : `From published fee table verified ${moneyCallout.lastVerified} · Confirm at booking.`}
          </p>
        </div>
      )}

      {/* Result-Tied CTA (guest trial gated by user interaction; signed-in Save to trip always accessible) */}
      {showActionCta && (
        <div
          className="rounded-2xl border border-purple-200 dark:border-purple-800/80 bg-purple-50/75 dark:bg-purple-950/35 p-4 flex flex-col gap-3"
          data-testid="result-tied-cta"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {promptText}
              </p>
              {!isSignedIn && (
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  {isZh
                    ? `创建免费账户即可保存并在所有设备云同步。${trialDropNote}`
                    : isFr
                      ? `Créez un compte gratuit pour enregistrer et synchroniser sur tous vos appareils. ${trialDropNote}`
                      : `Create a free account to save and cloud-sync on every device. ${trialDropNote}`}
                </p>
              )}
            </div>
            {!isSignedIn && (
              <button
                type="button"
                onClick={handleDismiss}
                aria-label={isZh ? '关闭提示' : isFr ? 'Masquer cette suggestion' : 'Dismiss'}
                className="w-10 h-10 -mt-1 -mr-1 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-purple-100/80 dark:hover:bg-purple-900/50 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {isSignedIn && savedTripInfo && (
            <div
              className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/40 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              data-testid="save-to-trip-confirmation"
            >
              <div className="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {isZh
                    ? `已保存至行程「${savedTripInfo.name}」`
                    : isFr
                      ? `Enregistré dans le voyage « ${savedTripInfo.name} »`
                      : `Saved to "${savedTripInfo.name}"`}
                </span>
              </div>
              <a
                href={lPath(`/dashboard?trip=${encodeURIComponent(savedTripInfo.id)}`)}
                className="inline-flex items-center gap-1 font-extrabold text-purple-700 dark:text-purple-300 hover:underline shrink-0"
              >
                <span>{isZh ? '打开行程清单 →' : isFr ? 'Ouvrir le voyage →' : 'Open trip →'}</span>
              </a>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            {isSignedIn || onSaveToTrip ? (
              <button
                type="button"
                onClick={() => {
                  if (isSignedIn) {
                    handleDirectSignedInSave();
                    return;
                  }
                  if (pendingToolPayload) {
                    savePendingToolSave(pendingToolPayload);
                  }
                  if (onSaveToTrip) onSaveToTrip();
                }}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                {isSignedIn ? (
                  <BookmarkCheck className="w-4 h-4 shrink-0" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <span>
                  {isSignedIn
                    ? savedTripInfo
                      ? isZh
                        ? '再次保存 / 更新行程'
                        : isFr
                          ? 'Enregistrer de nouveau'
                          : 'Save again to trip'
                      : customCta ||
                        (isZh
                          ? '保存至行程'
                          : isFr
                            ? 'Enregistrer dans un voyage'
                            : 'Save to trip')
                    : guestCtaLabel}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            ) : (
              <a
                href={saveTripHref}
                onClick={() => {
                  if (!isSignedIn && pendingToolPayload) {
                    savePendingToolSave(pendingToolPayload);
                  }
                }}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                {isSignedIn ? (
                  <BookmarkCheck className="w-4 h-4 shrink-0" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <span>
                  {isSignedIn
                    ? customCta ||
                      (isZh
                        ? '保存至行程'
                        : isFr
                          ? 'Enregistrer dans un voyage'
                          : 'Save to trip')
                    : guestCtaLabel}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
