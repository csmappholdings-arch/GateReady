import React from 'react';
import { 
  Receipt, 
  ShieldCheck, 
  ArrowRight, 
  Plane,
  Scale,
  ExternalLink,
  Compass
} from 'lucide-react';
import { AdPlacement } from './AdPlacement';
import { useLanguage } from '../i18n/LanguageContext';

interface LandingQuickCheckersProps {
  onBuildPackingList?: (config: {
    carrier: string;
    seatClass: string;
    checkedCount: number;
    carryOnCount: number;
  }) => void;
  onPlanTrip?: (destinationCity: string) => void;
}

const LandingQuickCheckersComponent: React.FC<LandingQuickCheckersProps> = () => {
  const { isFr, lPath } = useLanguage();

  return (
    <section className="w-full max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-6 sm:py-8" id="travel-requirements-hub">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-8 space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-[11px] font-black uppercase tracking-wider">
          <Plane className="w-3.5 h-3.5" />
          <span>
            {isFr
              ? 'Vérificateurs de voyage autonomes · Aucun compte requis'
              : 'Standalone Travel Checkers · No Account Needed'}
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr
            ? 'Frais de bagages par compagnie, franchises et exigences d’entrée'
            : 'Baggage Fees by Airline, Luggage Allowances & Entry Requirements'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {isFr
            ? 'Consultez dès maintenant les frais de bagages enregistrés publiés et les règles de validité de passeport avant de créer un voyage.'
            : 'Look up published airline checked luggage fees and passport validity rules right now before creating a trip.'}
        </p>
      </div>

      {/* Clean 3-Card Hub: One click to each standalone tool */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch max-w-6xl mx-auto">
        
        {/* Card 1: Baggage Fee Calculator */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-lg hover:shadow-xl hover:border-purple-400 dark:hover:border-purple-700 transition-all p-6 sm:p-8 flex flex-col justify-between group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/25 group-hover:scale-105 transition-transform">
                <Receipt className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 rounded-full border border-purple-200 dark:border-purple-800">
                {isFr ? '56 compagnies vérifiées' : '56 Airlines Audited'}
              </span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}
              </h3>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5">
                {isFr ? 'Grilles tarifaires publiées des transporteurs' : 'Published Carrier Fare Tables'}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isFr
                ? 'Calculez les frais de bagages enregistrés et de cabine sur 56 transporteurs, comparez les classes tarifaires et estimez vos coûts totaux.'
                : 'Calculate checked and carry-on luggage fees across 56 airlines, compare fare-family inclusions, and estimate total costs.'}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-purple-100 dark:border-purple-900/40">
            <a
              href={lPath('/baggage-fee-calculator')}
              className="w-full h-11 px-5 rounded-2xl bg-purple-600 hover:bg-purple-700 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-purple-600/20 transition-all cursor-pointer"
            >
              <span>{isFr ? 'Ouvrir le calculateur de frais' : 'Open Baggage Fee Calculator'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>

        {/* Card 2: Entry Requirements Quick-Check */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-lg hover:shadow-xl hover:border-purple-400 dark:hover:border-purple-700 transition-all p-6 sm:p-8 flex flex-col justify-between group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/25 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 rounded-full border border-purple-200 dark:border-purple-800">
                {isFr ? 'Passeports CA et É.-U.' : 'CA & US Passports'}
              </span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Vérificateur rapide d’exigences d’entrée' : 'Entry Requirements Quick-Check'}
              </h3>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5">
                {isFr ? 'Portails gouvernementaux officiels' : 'Official Government Portals'}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isFr
                ? 'Vérifiez les règles de validité du passeport, les exigences de visa et les avis gouvernementaux officiels pour les passeports canadiens et américains.'
                : 'Check passport validity rules, visa requirements, and official government advisories for Canadian and US passport holders.'}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-purple-100 dark:border-purple-900/40">
            <a
              href={lPath('/entry-requirements')}
              className="w-full h-11 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer border border-slate-700/30"
            >
              <span>{isFr ? 'Vérifier les exigences d’entrée' : 'Check Entry Requirements'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>

        {/* Card 3: Terminal Maps */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-lg hover:shadow-xl hover:border-purple-400 dark:hover:border-purple-700 transition-all p-6 sm:p-8 flex flex-col justify-between group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-cyan-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-cyan-600/25 group-hover:scale-105 transition-transform">
                <Compass className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 px-2.5 py-1 rounded-full border border-cyan-200 dark:border-cyan-800">
                {isFr ? '33 grands aéroports' : '33 Airport Hubs'}
              </span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Plans d’aérogares' : 'Terminal Maps'}
              </h3>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5">
                {isFr ? 'LHR T5 gratuit · 33 hubs sur Silver+' : 'LHR T5 Free Preview · 33 on Silver+'}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isFr
                ? 'Schémas de référence des aérogares : repérez les stations d’eau filtrée, toilettes accessibles et prises électriques par zone de porte.'
                : 'Static reference terminal schematics to locate water refill stations, accessible restrooms, and power outlets by departure gate zone.'}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-purple-100 dark:border-purple-900/40">
            <a
              href={lPath('/terminal-maps')}
              className="w-full h-11 px-5 rounded-2xl bg-cyan-600 hover:bg-cyan-700 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-cyan-600/20 transition-all cursor-pointer"
            >
              <span>{isFr ? 'Explorer les plans d’aérogares' : 'Explore Terminal Maps'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>

      </div>

      {/* Non-intrusive ad placement below the hub */}
      <AdPlacement slotId="ad-slot-landing-fee-checker" format="inline" className="mt-8" />
    </section>
  );
};

export const LandingQuickCheckers = React.memo(LandingQuickCheckersComponent);
