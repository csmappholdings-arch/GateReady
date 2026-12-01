import React from 'react';
import { PageLayout } from './PageLayout';
import { TerminalMapsTool } from '../components/TerminalMapsTool';
import { ALL_TERMINAL_HUBS, HUB_REGIONS } from '../data/terminalHubsData';
import { useLanguage } from '../i18n/LanguageContext';
import { Compass, ShieldCheck } from 'lucide-react';

export const TerminalMapsPage: React.FC = () => {
  const { isFr } = useLanguage();

  return (
    <PageLayout pathname="/terminal-maps" fullWidthContent>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <TerminalMapsTool isStandalone />

        {/* Static Reference Hub Directory Summary */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  {isFr
                    ? 'Couverture des 33 grands aéroports mondiaux'
                    : '33 Major Airport Hubs Covered (Reference Edition)'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isFr
                    ? 'Londres Heathrow (LHR) Aérogare 5 est inclus gratuitement pour tous les voyageurs; Silver+ débloque les 33 aérogares.'
                    : 'London Heathrow (LHR) Terminal 5 is open as a full free preview; Silver, Gold & Platinum unlock all 33 hubs.'}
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
                    {regionHubs.map((hub) => (
                      <li
                        key={hub.code}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="font-mono font-black text-slate-900 dark:text-white mr-1.5">
                            {hub.code}
                          </span>
                          <span className="font-semibold">
                            {isFr ? hub.cityFr : hub.city}
                          </span>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {isFr ? hub.terminals[0].terminalNameFr : hub.terminals[0].terminalName}
                          </div>
                        </div>
                        {hub.isFreePreview && (
                          <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 shrink-0">
                            {isFr ? 'Gratuit' : 'Free'}
                          </span>
                        )}
                      </li>
                    ))}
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
