import React, { useMemo, useState, useEffect } from 'react';
import {
  FileText,
  ExternalLink,
  ShieldAlert,
  Clock,
  CheckCircle2,
  Circle,
  Smartphone,
  Info,
  Layers
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  ENTRY_FORMS_SCAM_GUARD,
  EntryFormRecord,
  computeFilingWindowState,
  getCategoryLabel,
  getEntryFormTypeBadge,
  getEntryFormsForCountry,
  pickLocalized,
  resolveEntryFormCountries
} from '../data/entryFormsData';

interface EntryFormsSectionProps {
  tripId?: string;
  destinationCountry?: string;
  destinationCity?: string;
  /** Optional explicit multi-leg itinerary in arrival order. */
  destinations?: Array<{ country: string; arrivalDate?: string }>;
  /** Trip departure / arrival ISO date (YYYY-MM-DD) used for filing-window date math. */
  arrivalDate?: string;
  /** Persisted filed state keyed by `${countryCode}:${formId}` or `${formId}`. */
  filedForms?: Record<string, boolean>;
  /** Optional trip updater callback; falls back to guest localStorage when omitted. */
  onToggleFormFiled?: (formId: string, nextFiled: boolean) => void;
  /** Hide per-form "Filed ✓" checkboxes on read-only standalone reference pages. */
  showFiledToggle?: boolean;
  className?: string;
}

const GUEST_STORAGE_PREFIX = 'gateready_filed_entry_forms_';

function readGuestFiledState(tripKey: string): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(`${GUEST_STORAGE_PREFIX}${tripKey}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const EntryFormsSection: React.FC<EntryFormsSectionProps> = ({
  tripId,
  destinationCountry,
  destinationCity,
  destinations,
  arrivalDate,
  filedForms,
  onToggleFormFiled,
  showFiledToggle = true,
  className = ''
}) => {
  const { lang, isFr, isZh } = useLanguage();
  const guestKey = tripId || 'quick-check';

  const [localFiled, setLocalFiled] = useState<Record<string, boolean>>(() =>
    filedForms ?? readGuestFiledState(guestKey)
  );

  useEffect(() => {
    if (filedForms) {
      setLocalFiled(filedForms);
    } else {
      setLocalFiled(readGuestFiledState(guestKey));
    }
  }, [filedForms, guestKey]);

  const resolvedLegs = useMemo(
    () =>
      resolveEntryFormCountries({
        destinationCountry,
        destinationCity,
        defaultArrivalDate: arrivalDate,
        destinations,
        lang
      }),
    [destinationCountry, destinationCity, arrivalDate, destinations, lang]
  );

  const handleToggle = (formId: string) => {
    const current = Boolean((filedForms ?? localFiled)[formId]);
    const next = !current;
    if (onToggleFormFiled) {
      onToggleFormFiled(formId, next);
      setLocalFiled((prev) => ({ ...prev, [formId]: next }));
      return;
    }
    setLocalFiled((prev) => {
      const updated = { ...prev, [formId]: next };
      try {
        localStorage.setItem(`${GUEST_STORAGE_PREFIX}${guestKey}`, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  if (resolvedLegs.length === 0) {
    return null;
  }

  const getTypeBadgeClasses = (form: EntryFormRecord) => {
    if (form.type === 'TRAVEL_AUTHORISATION') {
      return 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800';
    }
    if (form.type === 'CUSTOMS_DECLARATION') {
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800';
    }
    return 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800';
  };

  const renderFormCard = (form: EntryFormRecord, legArrivalDate?: string) => {
    const isFiled = Boolean((filedForms ?? localFiled)[form.id]);
    const windowState = computeFilingWindowState(form, legArrivalDate, lang);
    const isCombined = form.coversCategories.length > 1;
    const combinedSummary = form.coversCategories
      .map((cat) => getCategoryLabel(cat, lang))
      .join(isZh ? ' + ' : ' + ');

    const ctaLabel = isZh
      ? '前往官网填报 ↗'
      : isFr
        ? 'Remplir sur le site officiel ↗'
        : 'File on the official site ↗';

    const verifiedLabel = isZh
      ? `核实日期：${form.lastVerified}`
      : isFr
        ? `Vérifié le ${form.lastVerified}`
        : `Verified ${form.lastVerified}`;

    return (
      <article
        key={form.id}
        data-entry-form-id={form.id}
        className={`rounded-2xl border p-4 transition-all flex flex-col gap-3 min-w-0 ${
          isFiled
            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/70'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700/80'
        }`}
      >
        {/* Top Row: Form Name + Badges + Optional Filed Checkbox */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h5 className="text-sm sm:text-base font-black text-slate-900 dark:text-white tracking-tight">
                {form.formName}
              </h5>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getTypeBadgeClasses(form)}`}
              >
                {getEntryFormTypeBadge(form.type, lang)}
              </span>
              {isCombined && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800">
                  <Layers className="w-3 h-3 shrink-0" />
                  <span>{combinedSummary}</span>
                </span>
              )}
              {(() => {
                const reqStatus = form.requirementStatus ?? (form.isRequired ? 'REQUIRED' : 'OPTIONAL');
                const badgeClass =
                  reqStatus === 'CHECK_EXEMPTION'
                    ? 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800'
                    : reqStatus === 'OPTIONAL'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';
                const badgeLabel =
                  reqStatus === 'CHECK_EXEMPTION'
                    ? isZh
                      ? '核查豁免'
                      : isFr
                        ? 'Vérifier l’exemption'
                        : 'Check exemption'
                    : reqStatus === 'OPTIONAL'
                      ? isZh
                        ? '选填'
                        : isFr
                          ? 'Facultatif'
                          : 'Optional'
                      : isZh
                        ? '必需'
                        : isFr
                          ? 'Requis'
                          : 'Required';
                return (
                  <span
                    data-requirement-status={reqStatus}
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${badgeClass}`}
                  >
                    {badgeLabel}
                  </span>
                );
              })()}
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong className="text-slate-900 dark:text-white">
                {isZh ? '适用人群：' : isFr ? 'Qui doit remplir : ' : 'Who must file: '}
              </strong>
              {pickLocalized(form.whoMustFile, lang)}
            </p>
          </div>

          {showFiledToggle && (
            <button
              type="button"
              onClick={() => handleToggle(form.id)}
              aria-pressed={isFiled}
              className={`self-start shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                isFiled
                  ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-purple-400'
              }`}
            >
              {isFiled ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              )}
              <span>
                {isFiled
                  ? isZh
                    ? '已填报 ✓'
                    : isFr
                      ? 'Déposé ✓'
                      : 'Filed ✓'
                  : isZh
                    ? '标记已填报'
                    : isFr
                      ? 'Marquer déposé'
                      : 'Mark filed'}
              </span>
            </button>
          )}
        </div>

        {/* Metadata Grid: Window / Fee / Validity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 px-3 py-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              {isZh ? '填报时间窗口' : isFr ? 'Fenêtre de dépôt' : 'Filing Window'}
            </span>
            <span className="font-semibold text-slate-900 dark:text-white block mt-0.5 leading-snug">
              {pickLocalized(form.filingWindow, lang)}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 px-3 py-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              {isZh ? '官方费用' : isFr ? 'Frais officiels' : 'Official Fee'}
            </span>
            <span
              className={`font-bold block mt-0.5 leading-snug ${
                form.isFree ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-900 dark:text-white'
              }`}
            >
              {pickLocalized(form.fee, lang)}
            </span>
          </div>

          {form.validity && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 px-3 py-2 sm:col-span-2 lg:col-span-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                {isZh ? '有效期' : isFr ? 'Validité' : 'Validity'}
              </span>
              <span className="font-semibold text-slate-900 dark:text-white block mt-0.5 leading-snug">
                {pickLocalized(form.validity, lang)}
              </span>
            </div>
          )}
        </div>

        {/* Live Timing State Badge (only when trip has a departure/arrival date) */}
        {(windowState.state === 'OPENS_FUTURE' ||
          windowState.state === 'OPEN_NOW' ||
          windowState.state === 'PAST') && (
          <div
            data-filing-window-state={windowState.state}
            className={`inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
              windowState.state === 'OPEN_NOW'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800'
                : windowState.state === 'OPENS_FUTURE'
                  ? 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800'
                  : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>{windowState.label}</span>
          </div>
        )}

        {/* Notes & Official App Info */}
        {(form.notes || form.officialAppName) && (
          <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            {form.notes && <p>{pickLocalized(form.notes, lang)}</p>}
            {form.officialAppName && (
              <p className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
                <Smartphone className="w-3.5 h-3.5 shrink-0 text-purple-600 dark:text-purple-400" />
                <span>
                  {isZh
                    ? `官方应用：${form.officialAppName}`
                    : isFr
                      ? `Application officielle : ${form.officialAppName}`
                      : `Official app: ${form.officialAppName}`}
                </span>
              </p>
            )}
          </div>
        )}

        {/* Action Row: Full-width button on mobile, clean host + verified date */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 min-w-0 truncate">
            <span>{new URL(form.officialUrl).hostname}</span>
            <span className="mx-1.5">·</span>
            <span>{verifiedLabel}</span>
          </div>

          <a
            href={form.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors shadow-xs shrink-0"
          >
            <span>{ctaLabel}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 sr-only" aria-hidden="true" />
          </a>
        </div>
      </article>
    );
  };

  return (
    <section
      id="entry-forms"
      data-testid="entry-forms-section"
      className={`border-t border-purple-100 dark:border-purple-900/50 bg-slate-50/70 dark:bg-slate-950/30 p-4 sm:p-5 space-y-4 ${className}`}
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
              {isZh ? '入境申报表（官方直链）' : isFr ? 'Formulaires d’entrée officiels' : 'Entry Forms'}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isZh
                ? '仅提供政府官方网站直达链接 — GateReady 不收集护照号码，也不代为提交申请。'
                : isFr
                  ? 'Liens directs uniquement — GateReady ne recueille pas vos numéros de passeport et ne soumet aucun formulaire.'
                  : 'Official government links only — GateReady never collects passport numbers or files forms on your behalf.'}
            </p>
          </div>
        </div>
      </div>

      {/* Mandatory Scam Guard Notice */}
      <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/70 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-100 leading-snug">
        <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p>{pickLocalized(ENTRY_FORMS_SCAM_GUARD, lang)}</p>
      </div>

      {/* Destination-grouped Entry Forms (in itinerary order for multi-leg trips) */}
      <div className="space-y-4">
        {resolvedLegs.map((leg, idx) => {
          const forms = getEntryFormsForCountry(leg.country);
          const showLegHeading = resolvedLegs.length > 1;
          return (
            <div key={`${leg.country}-${idx}`} className="space-y-2.5">
              {showLegHeading && (
                <div className="text-[11px] font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
                  {isZh
                    ? `第 ${idx + 1} 站 · ${leg.displayLabel}`
                    : isFr
                      ? `Étape ${idx + 1} · ${leg.displayLabel}`
                      : `Stop ${idx + 1} · ${leg.displayLabel}`}
                </div>
              )}

              {forms.length > 0 ? (
                <div className="space-y-2.5">
                  {forms.map((form) => renderFormCard(form, leg.arrivalDate))}
                </div>
              ) : (
                <div
                  data-testid="entry-forms-empty-state"
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-4 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <p>
                    {isZh
                      ? `未找到 ${leg.displayLabel} 的在线入境表 — 出行前请查阅目的地政府官方网站核实最新要求。`
                      : isFr
                        ? `Aucun formulaire d’arrivée en ligne trouvé pour ${leg.displayLabel} — consultez le site du gouvernement de destination avant votre voyage.`
                        : `No online arrival form found for ${leg.displayLabel} — check the destination government's site before you travel.`}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
