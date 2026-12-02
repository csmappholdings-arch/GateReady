import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Compass,
  HelpCircle,
  Luggage,
  MapPin,
  Plane,
  ShieldCheck
} from 'lucide-react';
import { PageLayout } from './PageLayout';
import { NotFoundPage } from './NotFoundPage';
import { StaticPageMeta } from './pageMetadata';
import { TerminalMapsTool } from '../components/TerminalMapsTool';
import {
  AMENITY_CATEGORY_META,
  HUB_BASED_AIRLINES,
  TERMINAL_HUB_COUNT,
  buildTerminalFaqs,
  buildTerminalQuickAnswer,
  getNeighbouringTerminalPages,
  getPresentCategories,
  getTerminalPageBySlug
} from '../data/terminalHubsData';
import { useLanguage } from '../i18n/LanguageContext';
import { stripLangPrefix } from '../i18n/config';

interface TerminalMapDetailPageProps {
  slug?: string;
}

export const TerminalMapDetailPage: React.FC<TerminalMapDetailPageProps> = ({ slug: propSlug }) => {
  const { isFr, lPath } = useLanguage();

  const resolvedSlug =
    propSlug ||
    (typeof window !== 'undefined'
      ? stripLangPrefix(window.location.pathname).replace(/^\/terminal-maps\//, '').replace(/\/+$/, '')
      : '');

  const entry = useMemo(() => getTerminalPageBySlug(resolvedSlug), [resolvedSlug]);

  if (!entry) {
    return <NotFoundPage />;
  }

  const { hub, terminal, isFreePreview } = entry;
  const shortTerm = isFr
    ? terminal.terminalNameFr.split(' (')[0]
    : terminal.terminalName.split(' (')[0];

  const meta: StaticPageMeta = {
    path: entry.canonicalPath,
    title: isFr
      ? `Plan ${hub.code} ${shortTerm} — Portes, eau potable et services | GateReady`
      : `${hub.code} ${shortTerm} Terminal Map — Gate Zones, Water & Amenities | GateReady`,
    description: isFr
      ? `Schéma de référence interactif pour ${hub.airportNameFr} (${hub.code}) ${shortTerm} : repérez stations d’eau, toilettes accessibles, prises électriques, salons et sorties ferroviaires par zone de porte.`
      : `Interactive terminal reference schematic for ${hub.airportName} (${hub.code}) ${shortTerm}: locate water refill stations, accessible restrooms, power outlets, lounges, and transit exits by gate zone.`,
    keywords: `${hub.code} terminal map, ${hub.airportName} ${shortTerm}, ${hub.city} airport concourse, water refill station, power outlets, lounges`,
    heading: `${hub.code} — ${isFr ? hub.airportNameFr : hub.airportName} (${shortTerm})`,
    subheading: isFr
      ? `${hub.cityFr}, ${hub.countryFr} · Schéma de référence interactif, distances estimées et répertoire des services`
      : `${hub.city}, ${hub.country} · Interactive reference schematic, estimated walking distances & amenity directory`,
    schemaType: 'WebApplication'
  };

  const quickAnswer = buildTerminalQuickAnswer(entry, isFr ? 'fr' : 'en');
  const faqs = buildTerminalFaqs(entry, isFr ? 'fr' : 'en');
  const presentCategories = getPresentCategories(terminal);
  const basedAirlines = HUB_BASED_AIRLINES[hub.code] || [];
  const neighbouringPages = getNeighbouringTerminalPages(entry, 4);
  const siblingTerminals = hub.terminals.filter((t) => t.id !== terminal.id);

  return (
    <PageLayout pathname={entry.canonicalPath} metaOverride={meta} fullWidthContent>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Breadcrumb, Sibling Terminal Switcher & Verification Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <a
              href={lPath('/terminal-maps')}
              className="inline-flex items-center gap-1.5 text-purple-700 dark:text-purple-400 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {isFr
                  ? `Tous les ${TERMINAL_HUB_COUNT} plans d’aérogares`
                  : `All ${TERMINAL_HUB_COUNT} Terminal Maps`}
              </span>
            </a>
            {siblingTerminals.map((sib) => (
              <a
                key={sib.id}
                href={lPath(`/terminal-maps/${sib.slug}`)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-[11px] hover:bg-purple-100"
              >
                <Compass className="w-3 h-3" />
                <span>
                  {isFr
                    ? `Voir aussi : ${sib.terminalNameFr.split(' (')[0]}`
                    : `Also mapped: ${sib.terminalName.split(' (')[0]}`}
                </span>
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {isFreePreview ? (
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[11px]">
                {isFr ? 'Aperçu gratuit complet' : 'Full Free Preview'}
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-[11px]">
                {isFr ? 'Débloqué avec Silver+' : 'Unlocked with Silver+'}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isFr
                  ? 'Données de référence vérifiées en décembre 2026'
                  : 'Reference data verified December 2026'}
              </span>
            </span>
          </div>
        </div>

        {/* Direct Quick-Answer Summary */}
        <section className="rounded-3xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/60 p-5 sm:p-6 space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400">
            {isFr
              ? `Réponse rapide — ${hub.code} ${shortTerm}`
              : `Quick Answer — ${hub.code} ${shortTerm}`}
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{quickAnswer}</p>
        </section>

        {/* Interactive Terminal Schematic & Proximity Tool */}
        <TerminalMapsTool
          presetHubCode={hub.code}
          presetTerminalId={terminal.id}
          isStandalone
        />

        {/* Complete Static Category-Grouped Amenity Directory */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1 pb-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
              {isFr
                ? `Répertoire des commodités — ${hub.code} ${shortTerm}`
                : `Static Amenity Directory — ${hub.code} ${shortTerm}`}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isFr ? terminal.airsideNoteFr : terminal.airsideNote} ·{' '}
              {isFr
                ? 'Données statiques vérifiées — confirmez avec la signalisation de l’aéroport.'
                : 'Static reference data — verify against airport signage on site.'}
            </p>
          </div>

          <div className="space-y-6">
            {presentCategories.map((cat) => {
              const metaCat = AMENITY_CATEGORY_META[cat];
              const items = terminal.amenities.filter((a) => a.category === cat);
              if (items.length === 0) return null;

              return (
                <div key={cat} className="space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-purple-700 dark:text-purple-400 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>
                      {isFr ? metaCat.labelFr : metaCat.label} ({items.length})
                    </span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {items.map((am) => (
                      <div
                        key={am.id}
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-1"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-bold text-xs text-slate-900 dark:text-white">
                            {isFr ? am.nameFr : am.name}
                          </div>
                          {am.isAccessible && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 shrink-0">
                              {isFr ? 'Accessible' : 'Accessible'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-semibold text-purple-700 dark:text-purple-400">
                          {isFr ? am.zoneLabelFr : am.zoneLabel}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {isFr ? am.locationDescriptionFr : am.locationDescription}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Cross-Links: Based Airlines, Baggage Calculator & Neighbouring Hubs */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Plane className="w-4 h-4 text-purple-600" />
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                {isFr
                  ? `Guides de bagages et outils pour ${hub.code}`
                  : `Airline Baggage Guides & Tools for ${hub.code}`}
              </h2>
            </div>

            {basedAirlines.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {isFr ? 'Principaux transporteurs basés' : 'Major Based Carriers'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {basedAirlines.map((air) => (
                    <a
                      key={air.id}
                      href={lPath(`/airlines/${air.slug}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 text-xs font-bold text-purple-800 dark:text-purple-200 hover:bg-purple-100"
                    >
                      <Luggage className="w-3.5 h-3.5" />
                      <span>
                        {isFr ? `Bagages ${air.nameFr}` : `${air.name} Baggage`}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2.5">
              <a
                href={lPath('/baggage-fee-calculator/')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-purple-600 text-white text-xs font-bold hover:opacity-90"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>
                  {isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}
                </span>
              </a>
              <a
                href={lPath('/carry-on-checker')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-purple-400"
              >
                <span>{isFr ? 'Vérificateur format cabine' : 'Carry-On Size Checker'}</span>
              </a>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-600" />
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                {isFr
                  ? 'Autres plans d’aérogares dans la même région'
                  : 'Other Terminal Maps in This Region'}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {neighbouringPages.map((nbr) => (
                <a
                  key={nbr.slug}
                  href={lPath(`/terminal-maps/${nbr.slug}`)}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-purple-400 transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black text-slate-900 dark:text-white">
                      {nbr.hub.code} — {isFr ? nbr.hub.cityFr : nbr.hub.city}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {isFr
                        ? nbr.terminal.terminalNameFr.split(' (')[0]
                        : nbr.terminal.terminalName.split(' (')[0]}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions (Matches FAQPage JSON-LD) */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <HelpCircle className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              {isFr
                ? `Foire aux questions : ${hub.code} ${shortTerm}`
                : `Frequently Asked Questions: ${hub.code} ${shortTerm}`}
            </h2>
          </div>
          <div className="space-y-3 text-xs">
            {faqs.map((item) => (
              <div
                key={item.q}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-1"
              >
                <h3 className="font-bold text-slate-900 dark:text-white">{item.q}</h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageLayout>
  );
};
