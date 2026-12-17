import React, { useEffect, useState } from 'react';
import { ArrowRight, BookmarkCheck, CheckCircle2, Sparkles, X } from 'lucide-react';
import { useAuthOptional } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { TRIAL_CTA_LABEL, TRIAL_DROP_NOTE } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_DROP_NOTE_FR } from '../i18n/faqFr';
import { TRIAL_CTA_LABEL_ZH, TRIAL_DROP_NOTE_ZH } from '../i18n/faqZh';
import { AuditedMoneyCalloutResult } from '../utils/auditedFeeCallout';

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

export interface ResultConversionCalloutProps {
  hasResult: boolean;
  hasUserInteracted?: boolean;
  moneyCallout?: AuditedMoneyCalloutResult | null;
  resultPromptEn: string;
  resultPromptFr: string;
  resultPromptZh?: string;
  saveTripHref: string;
  onSaveToTrip?: () => void;
}

export const ResultConversionCallout: React.FC<ResultConversionCalloutProps> = ({
  hasResult,
  hasUserInteracted = true,
  moneyCallout,
  resultPromptEn,
  resultPromptFr,
  resultPromptZh,
  saveTripHref,
  onSaveToTrip
}) => {
  const { isFr, isZh, lPath } = useLanguage();
  const auth = useAuthOptional();
  const isSignedIn = Boolean(auth?.user);
  const [dismissed, setDismissed] = useState<boolean>(() => isResultCtaDismissedInSession());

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
  const promptText = isZh && resultPromptZh ? resultPromptZh : isFr ? resultPromptFr : resultPromptEn;

  const handleDismiss = () => {
    dismissResultCtaForSession();
    setDismissed(true);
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
                  {trialDropNote}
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

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            {onSaveToTrip ? (
              <button
                type="button"
                onClick={onSaveToTrip}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                {isSignedIn ? (
                  <BookmarkCheck className="w-4 h-4 shrink-0" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <span>
                  {isSignedIn
                    ? isZh
                      ? '保存至行程'
                      : isFr
                        ? 'Enregistrer dans un voyage'
                        : 'Save to trip'
                    : trialCta}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            ) : (
              <a
                href={saveTripHref}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                {isSignedIn ? (
                  <BookmarkCheck className="w-4 h-4 shrink-0" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <span>
                  {isSignedIn
                    ? isZh
                      ? '保存至行程'
                      : isFr
                        ? 'Enregistrer dans un voyage'
                        : 'Save to trip'
                    : trialCta}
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
