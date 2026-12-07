import React, { useEffect } from 'react';
import {
  Receipt,
  ShieldCheck,
  ArrowRight,
  Plane
} from 'lucide-react';
import { SocialLinks } from '../components/SocialLinks';
import { PublicHeader } from '../components/PublicHeader';
import { applySeoHead } from './PageLayout';
import { useLanguage, LanguageSwitcher } from '../i18n/LanguageContext';
import { getPageMetaForLang } from '../i18n/pagesFr';

export const RequirementsPage: React.FC = () => {
  const { lang, isFr, lPath } = useLanguage();

  useEffect(() => {
    const meta = getPageMetaForLang('/requirements', lang);
    if (meta) {
      applySeoHead(meta, lang);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [lang]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader
        activePath="/requirements"
        rightAction={
          <a
            href={lPath('/airlines/')}
            className="text-xs font-bold text-purple-700 hover:text-purple-900 px-3 py-1.5 rounded-xl border border-purple-200 hover:bg-purple-50 transition-colors"
          >
            {isFr ? 'Guides aériens' : 'Airline Guides'}
          </a>
        }
      />

      {/* Main Hub Content: Short 2-Card Hub */}
      <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex-1 flex flex-col justify-center">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-black uppercase tracking-wider">
            <Plane className="w-3.5 h-3.5 text-purple-600" />
            <span>
              {isFr ? 'Vérificateurs autonomes · Aucun compte requis' : 'Standalone Travel Checkers · No Account Needed'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            {isFr
              ? 'Frais de bagages par compagnie, franchises et exigences d’entrée'
              : 'Baggage Fees by Airline, Luggage Allowances & Entry Requirements'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isFr
              ? 'Consultez dès maintenant les frais publiés pour bagages enregistrés et les règles de validité du passeport avant de créer votre voyage.'
              : 'Look up published airline checked luggage fees and passport validity rules right now before creating a trip.'}
          </p>
        </div>

        {/* The Two Working Cards — Nothing Else on the Hub */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Card 1: Baggage Fee Calculator */}
          <div className="rounded-3xl bg-white border border-purple-200/90 shadow-lg hover:shadow-xl hover:border-purple-400 transition-all p-6 sm:p-8 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/25 group-hover:scale-105 transition-transform">
                  <Receipt className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
                  {isFr ? '55 actives · 1 archivée' : '55 Active · 1 Archived'}
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}
                </h2>
                <p className="text-xs font-semibold text-slate-400 mt-0.5">
                  {isFr
                    ? 'Barèmes publiés par les transporteurs · Confirmez à la réservation'
                    : 'Published Carrier Fare Tables · Confirm at booking'}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {isFr
                  ? 'Calculez les frais de bagage enregistré et de bagage de cabine sur 56 fiches de politiques aériennes (55 compagnies actives, plus 1 guide archivé), comparez les franchises des familles tarifaires et estimez le coût total.'
                  : 'Calculate checked and carry-on luggage fees across 56 airline policy entries (55 active carriers plus 1 archived guide), compare fare-family inclusions, and estimate total costs.'}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-purple-100">
              <a
                href={lPath('/baggage-fee-calculator/')}
                className="w-full h-11 px-5 rounded-2xl bg-purple-600 hover:bg-purple-700 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-purple-600/20 transition-all cursor-pointer"
              >
                <span>{isFr ? 'Ouvrir le calculateur de frais' : 'Open Baggage Fee Calculator'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </div>

          {/* Card 2: Entry Requirements Quick-Check */}
          <div className="rounded-3xl bg-white border border-purple-200/90 shadow-lg hover:shadow-xl hover:border-purple-400 transition-all p-6 sm:p-8 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/25 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
                  {isFr ? 'Passeports CA et É.-U.' : 'CA & US Passports'}
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {isFr ? 'Vérification des exigences d’entrée' : 'Entry Requirements Quick-Check'}
                </h2>
                <p className="text-xs font-semibold text-slate-400 mt-0.5">
                  {isFr ? 'Portails gouvernementaux officiels · Résumé de référence' : 'Official Government Portals · Reference summary'}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {isFr
                  ? 'Vérifiez les règles de validité du passeport, les visas requis et les avis gouvernementaux officiels pour les voyageurs canadiens et américains.'
                  : 'Check passport validity rules, visa requirements, and official government advisories for Canadian and US passport holders.'}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-purple-100">
              <a
                href={lPath('/entry-requirements')}
                className="w-full h-11 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer border border-slate-700/30"
              >
                <span>{isFr ? 'Vérifier les exigences d’entrée' : 'Check Entry Requirements'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* Global Footer */}
      <footer className="w-full bg-slate-900 text-slate-400 py-10 px-4 sm:px-6 lg:px-8 border-t border-slate-800 text-xs mt-12">
        <div className="max-w-[1550px] mx-auto space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="font-black text-lg tracking-tight text-white">Gate<span className="text-purple-400">Ready</span></span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">
                {isFr ? 'Préparation intelligente et limites de bagages' : 'Smart Trip Packing & Baggage Limits'}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold">
              <a href={lPath('/airlines/')} className="hover:text-purple-300">{isFr ? 'Guides aériens' : 'Airline Guides'}</a>
              <a href={lPath('/baggage-fee-calculator/')} className="hover:text-purple-300">{isFr ? 'Calculateur de frais' : 'Fee Calculator'}</a>
              <a href={lPath('/tsa-liquids-checker')} className="hover:text-purple-300">{isFr ? 'Liquides TSA' : 'TSA Liquids'}</a>
              <a href={lPath('/carry-on-checker')} className="hover:text-purple-300">{isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}</a>
              <a href={lPath('/packing-list-7-day')} className="hover:text-purple-300">{isFr ? 'Liste 7 jours' : '7-Day Packing'}</a>
              <a href={lPath('/tare-weight')} className="hover:text-purple-300">{isFr ? 'Poids à vide (tare)' : 'Tare Weight'}</a>
              <a href={lPath('/entry-requirements')} className="hover:text-purple-300">{isFr ? 'Règles d’entrée' : 'Entry Rules'}</a>
              <a href={lPath('/pricing')} className="hover:text-purple-300">{isFr ? 'Tarifs' : 'Pricing'}</a>
              <a href={lPath('/faq')} className="hover:text-purple-300">FAQ</a>
              <a href={lPath('/about')} className="hover:text-purple-300">{isFr ? 'À propos' : 'About'}</a>
              <a href={lPath('/contact')} className="hover:text-purple-300">{isFr ? 'Soutien' : 'Contact Support'}</a>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              {isFr
                ? '© CSM App Holdings · GateReady (gateready.ca) · Tous droits réservés.'
                : '© CSM App Holdings · GateReady (gateready.ca) · All rights reserved.'}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span>
                {isFr ? 'Soutien officiel unique : ' : 'Sole official contact: '}
                <a href="mailto:csmappholdings@gmail.com" className="text-slate-400 hover:text-purple-300 underline">csmappholdings@gmail.com</a>
              </span>
              <LanguageSwitcher variant="footer" />
              <SocialLinks variant="darkFooter" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
