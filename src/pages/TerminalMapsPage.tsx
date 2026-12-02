import React from 'react';
import { PageLayout } from './PageLayout';
import { TerminalMapsTool } from '../components/TerminalMapsTool';
import {
  ALL_TERMINAL_HUBS,
  HUB_REGIONS,
  TERMINAL_COUNT,
  TERMINAL_HUB_COUNT,
  isTerminalFreePreview
} from '../data/terminalHubsData';
import { useLanguage } from '../i18n/LanguageContext';
import { ArrowRight, Compass, ShieldCheck } from 'lucide-react';

export const TerminalMapsPage: React.FC = () => {
  const { isFr, lPath } = useLanguage();

  return (
    <PageLayout pathname="/terminal-maps" fullWidthContent>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <TerminalMapsTool isStandalone />

        {/* Static Reference Hub Directory Linking to All 47 Per-Terminal Pages */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  {isFr
                    ? `Couverture des ${TERMINAL_HUB_COUNT} grands aéroports mondiaux (${TERMINAL_COUNT} aérogares)`
                    : `${TERMINAL_HUB_COUNT} Major Airport Hubs (${TERMINAL_COUNT} Dedicated Terminal Maps)`}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isFr
                    ? `Londres Heathrow (LHR) Aérogare 5 est inclus gratuitement pour tous les voyageurs ; Silver, Gold et Platinum débloquent les ${TERMINAL_HUB_COUNT} aéroports.`
                    : `London Heathrow (LHR) Terminal 5 is open as a full free preview; Silver, Gold & Platinum unlock all ${TERMINAL_HUB_COUNT} hubs.`}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isFr
                  ? 'Données de référence vérifiées en décembre 2026'
                  : 'Reference data verified December 2026'}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HUB_REGIONS.map((region) => {
              const regionHubs = ALL_TERMINAL_HUBS.filter((h) => h.region === region.id);
              return (
                <div key={region.id} className="space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-purple-700 dark:text-purple-400">
                    {isFr ? region.labelFr : region.label} ({regionHubs.length})
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    {regionHubs.map((hub) =>
                      hub.terminals.map((term) => {
                        const isFree = isTerminalFreePreview(hub, term);
                        return (
                          <li key={term.id}>
                            <a
                              href={lPath(`/terminal-maps/${term.slug}`)}
                              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-600 transition-colors flex items-center justify-between gap-2 group"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono font-black text-slate-900 dark:text-white">
                                    {hub.code}
                                  </span>
                                  <span className="font-semibold group-hover:text-purple-700 dark:group-hover:text-purple-300 truncate">
                                    {isFr ? hub.cityFr : hub.city}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {isFr ? term.terminalNameFr : term.terminalName}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {isFree && (
                                  <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                                    {isFr ? 'Gratuit' : 'Free'}
                                  </span>
                                )}
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600 transition-colors" />
                              </div>
                            </a>
                          </li>
                        );
                      })
                    )}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PageLayout>
  );
};
