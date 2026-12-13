import React, { useEffect, useMemo } from 'react';
import {
  AirlineGuideItem,
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  getAirlineGuideBySlug,
  getAirlineGuideByAnySlug,
  getAirlineGuideById,
  getAirlineCalculatorPath,
  buildAirlineDirectSummary,
  isArchivedAirlineGuide
} from '../data/airlineGuidesData';
import { getAirlineFareFamilies, getRegionalComparisonSections } from '../data/airlineFareFamilies';
import { getAirlineAuditProfile } from '../data/airlineAuditMetadata';
import {
  Plane,
  ArrowLeft,
  Scale,
  Luggage,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  Calculator,
  ExternalLink,
  ShieldCheck,
  HelpCircle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { SocialLinks } from '../components/SocialLinks';
import { PublicHeader } from '../components/PublicHeader';
import { applySeoHead } from './PageLayout';
import { NotFoundPage } from './NotFoundPage';
import { useLanguage, LanguageSwitcher } from '../i18n/LanguageContext';
import { stripLangPrefix } from '../i18n/config';
import {
  CARRY_ON_WEIGHT_LIMIT_SECTIONS_FR,
  JAL_CABIN_BREAKDOWN_FR,
  PORTER_BASIC_VS_STANDARD_ROWS_FR,
  SINGAPORE_CABIN_BREAKDOWN_FR,
  SPORTS_EQUIPMENT_SECTIONS_FR,
  buildAirlineDirectSummaryFr,
  formatAirlineFeeFr,
  getAirlineGuideFaqs,
  getLocalizedAirlineGuide,
  getLocalizedSplitBagUsdNotes,
  localizeFareFamily
} from '../i18n/airlinesFr';
import {
  CARRY_ON_WEIGHT_LIMIT_SECTIONS,
  JAL_CABIN_BREAKDOWN,
  PORTER_BASIC_VS_STANDARD_ROWS,
  SINGAPORE_CABIN_BREAKDOWN,
  SPORTS_EQUIPMENT_SECTIONS
} from '../data/airlineGuideSections';

interface AirlineGuidePageProps {
  guide?: AirlineGuideItem;
  slug?: string;
  onOpenTripBuilder?: (airlineName: string) => void;
}

export const AirlineGuidePage: React.FC<AirlineGuidePageProps> = ({
  guide: propGuide,
  slug: propSlug,
  onOpenTripBuilder
}) => {
  const { lang, isFr, lPath } = useLanguage();
  const currentSlug =
    propSlug ||
    (typeof window !== 'undefined'
      ? stripLangPrefix(window.location.pathname).replace(/^\/airlines\//, '').replace(/\/$/, '')
      : '');
  const slugMatch = getAirlineGuideByAnySlug(currentSlug);

  useEffect(() => {
    if (typeof window !== 'undefined' && slugMatch && !slugMatch.isCanonical) {
      window.location.replace(lPath(slugMatch.guide.canonicalPath));
    }
  }, [slugMatch, lPath]);

  const rawGuide = propGuide || (slugMatch ? slugMatch.guide : getAirlineGuideBySlug(currentSlug)) || null;
  const guide = useMemo(() => (rawGuide ? getLocalizedAirlineGuide(rawGuide, lang) : null), [rawGuide, lang]);

  useEffect(() => {
    if (!guide) return;
    applySeoHead(
      {
        path: guide.canonicalPath,
        title: guide.title,
        description: guide.metaDescription,
        keywords: guide.keywords,
        heading: guide.h1,
        subheading: isFr
          ? `Dimensions de bagage de cabine publiées, limites de poids et frais de bagages pour les voyageurs ${guide.name}.`
          : `Published carry-on dimensions, weight limits, and baggage fees for ${guide.name} travelers.`,
        schemaType: 'WebPage'
      },
      lang
    );
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [guide, lang, isFr]);

  if (!guide || !rawGuide) {
    return <NotFoundPage />;
  }

  const handleStartTrip = () => {
    if (onOpenTripBuilder) {
      onOpenTripBuilder(guide.name);
    } else {
      window.location.href = lPath(`/?action=new_trip&mode=PLANE&carrier=${encodeURIComponent(guide.name)}`);
    }
  };

  const handleOpenAllAirlinesCalculator = () => {
    window.location.href = lPath('/baggage-fee-calculator/');
  };

  const audit = getAirlineAuditProfile(rawGuide);
  const { firstBagNote, secondBagNote } = getLocalizedSplitBagUsdNotes(rawGuide.fees, lang);
  const fareFamilies = getAirlineFareFamilies(guide.id).map((fam) => localizeFareFamily(fam, guide.id, lang));
  const regionalSections = getRegionalComparisonSections(guide.id, lang).map((sec) => ({
    ...sec,
    families: sec.families.map((fam) => localizeFareFamily(fam, guide.id, lang))
  }));
  const carryOnWeightSection = isFr
    ? CARRY_ON_WEIGHT_LIMIT_SECTIONS_FR[guide.id] || CARRY_ON_WEIGHT_LIMIT_SECTIONS[guide.id]
    : CARRY_ON_WEIGHT_LIMIT_SECTIONS[guide.id];
  const sportsSection = isFr
    ? SPORTS_EQUIPMENT_SECTIONS_FR[guide.id] || SPORTS_EQUIPMENT_SECTIONS[guide.id]
    : SPORTS_EQUIPMENT_SECTIONS[guide.id];
  const cabinBreakdown =
    guide.id === 'singapore'
      ? isFr
        ? SINGAPORE_CABIN_BREAKDOWN_FR
        : SINGAPORE_CABIN_BREAKDOWN
      : guide.id === 'jal'
        ? isFr
          ? JAL_CABIN_BREAKDOWN_FR
          : JAL_CABIN_BREAKDOWN
        : null;
  const porterComparisonRows =
    guide.id === 'porter' ? (isFr ? PORTER_BASIC_VS_STANDARD_ROWS_FR : PORTER_BASIC_VS_STANDARD_ROWS) : null;
  const isFlair = guide.id === 'flair';
  const isTurkish = guide.id === 'turkish';
  const nearMissIds = ['flair', 'airtransat', 'westjet', 'suncountry'];
  const nearMissPeers = nearMissIds.includes(guide.id)
    ? nearMissIds
        .filter((peerId) => peerId !== guide.id)
        .map((peerId) => getAirlineGuideById(peerId))
        .filter((g): g is AirlineGuideItem => Boolean(g))
        .map((g) => getLocalizedAirlineGuide(g, lang))
    : [];
  const airlineFaqs = getAirlineGuideFaqs(rawGuide, lang);

  const formatFeeText = (amt: number) =>
    isFr
      ? formatAirlineFeeFr(amt, guide.fees.currencySymbol, guide.fees.currency)
      : amt === 0
        ? 'FREE ($0)'
        : guide.fees.currencySymbol.includes(guide.fees.currency)
          ? `${guide.fees.currencySymbol}${amt}`
          : `${guide.fees.currencySymbol}${amt} ${guide.fees.currency}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader
        activePath="/airlines/"
        rightAction={
          <div className="flex items-center gap-2">
            <a
              href={lPath('/airlines/')}
              className="text-xs font-bold text-slate-600 hover:text-purple-700 px-2.5 py-1.5 rounded-xl hover:bg-purple-50 transition-colors"
            >
              {isFr
                ? `← ${ACTIVE_AIRLINE_COUNT} actives (+${ARCHIVED_AIRLINE_COUNT} archivée)`
                : `← All ${ACTIVE_AIRLINE_COUNT} Active (+${ARCHIVED_AIRLINE_COUNT} Archived)`}
            </a>
            <button
              type="button"
              onClick={handleStartTrip}
              className="h-9 px-3.5 rounded-xl bg-purple-50 border border-purple-200 hover:bg-purple-100 text-purple-800 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plane className="w-3.5 h-3.5" />
              <span>{isFr ? `Préparer pour ${guide.name}` : `Pack for ${guide.name}`}</span>
            </button>
          </div>
        }
      />

      {/* Hero Banner with Airline Identity */}
      <section className="w-full bg-gradient-to-b from-purple-50 via-white to-slate-50 border-b border-purple-100 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-black uppercase tracking-wider">
            <span className="text-base">{guide.flag}</span>
            <span>
              {guide.countryLabel} · {isFr ? 'Politique de bagages officielle' : 'Official Airline Baggage Policy'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            {guide.h1}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isFr
              ? `Dimensions des gabarits de bagage de cabine, limites de poids, frais de bagages enregistrés et règles pour les voyageurs ${guide.name}.`
              : `Carry-on sizer dimensions, weight limits, checked luggage fees, and baggage rules for ${guide.name} travelers.`}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1 font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {isFr
                  ? `Vérifié le ${guide.fees.lastVerified} · Barèmes publiés · Varie selon liaison/tarif/transporteur exploitant`
                  : `Verified ${guide.fees.lastVerified} · Published Carrier Rules · Varies by route/fare/operating carrier`}
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 flex-1">
        {isArchivedAirlineGuide(rawGuide) && (
          <section className="p-4 sm:p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 space-y-1.5 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                {isFr
                  ? 'Guide historique archivé · Cessation des vols le 2 mai 2026'
                  : 'Archived Historical Policy · Carrier Ceased Operations May 2, 2026'}
              </span>
            </div>
            <p className="text-xs leading-relaxed">
              {isFr
                ? `${guide.name} a cessé ses opérations aériennes le 2 mai 2026 et n’est pas compté parmi les transporteurs actifs de GateReady. Cette page demeure archivée à titre de référence historique uniquement.`
                : `${guide.name} ceased flight operations on May 2, 2026 and is not counted among GateReady’s active carriers. This page is retained solely as a historical reference guide.`}
            </p>
          </section>
        )}

        {/* Direct-Answer Summary & Verification Status */}
        <section className="p-5 sm:p-6 rounded-3xl bg-white border border-purple-200 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-purple-700">
              {isFr ? `Réponse rapide — Politique de bagages ${guide.name}` : `${guide.name} Baggage Policy Quick Answer`}
            </div>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                audit.isArchived
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : audit.pricingModel === 'DYNAMIC_ULCC' || !audit.hasPublishedPersonalDims
                    ? 'bg-amber-50 text-amber-900 border-amber-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
            >
              {isFr ? audit.verificationBadgeFr : audit.verificationBadgeEn}
            </span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {isFr ? buildAirlineDirectSummaryFr(guide) : buildAirlineDirectSummary(rawGuide)}
          </p>
          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 leading-relaxed">
            <strong className="text-slate-800">{isFr ? 'Vérification des données : ' : 'Data Audit Status: '}</strong>
            {isFr ? audit.transparencyNoteFr : audit.transparencyNoteEn}
          </p>
        </section>

        {isTurkish && (
          <section className="p-5 sm:p-6 rounded-3xl bg-purple-50 border-2 border-purple-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-black uppercase tracking-wider text-purple-800">
                {isFr ? 'Calculer vos frais de bagages Turkish Airlines' : 'Calculate Your Turkish Airlines Bag Fee'}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {isFr
                  ? 'Indiquez vos bagages, le nombre de pièces enregistrées et votre tarif pour estimer vos frais Turkish Airlines d’après les barèmes publiés avant le départ.'
                  : 'Enter your bags, checked piece count, and fare tier to estimate your Turkish Airlines baggage fees from published tables before departure.'}
              </p>
            </div>
            <a
              href={lPath('/baggage-fee-calculator/?airline=Turkish%20Airlines')}
              className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>{isFr ? 'Calculateur bagages Turkish Airlines' : 'Turkish Airlines baggage calculator'}</span>
            </a>
          </section>
        )}

        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-3xl bg-white border border-purple-100 shadow-xs hover:border-purple-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mb-3">
                <Calculator className="w-5 h-5" />
              </div>
              <h2 className="text-base font-black text-slate-900">
                {isFr ? `Calculer les frais de bagages ${guide.name}` : `Calculate ${guide.name} Baggage Fees`}
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {isFr
                  ? 'Estimez les frais pour le 1er et le 2e bagage ainsi que les suppléments pour excédent de poids avant d’arriver à l’aérogare.'
                  : 'Estimate 1st bag, 2nd bag, and overweight surcharge costs before arriving at the airport terminal.'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={lPath(getAirlineCalculatorPath(rawGuide))}
                className="flex-1 min-w-[160px] h-10 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{isFr ? `Calculateur ${guide.name}` : `${guide.name} Bag Calculator`}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={lPath('/baggage-fee-calculator/')}
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenAllAirlinesCalculator();
                }}
                className="h-10 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-purple-200"
              >
                <span>{isFr ? 'Tous les tarifs' : 'All Airlines Calculator'}</span>
              </a>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white shadow-md shadow-purple-600/20 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <h2 className="text-base font-black">
                {isFr ? `Préparer avec les limites ${guide.name}` : `Pack with ${guide.name} Limits`}
              </h2>
              <p className="text-xs text-purple-100 mt-1 leading-relaxed">
                {isFr
                  ? `Créez votre liste de vérification avec les dimensions de cabine ${guide.name} et la déduction du poids à vide (tare) chargées automatiquement.`
                  : `Build your trip packing list with ${guide.name} carry-on dimensions and tare weight deduction loaded automatically.`}
              </p>
            </div>
            <button
              onClick={handleStartTrip}
              className="mt-4 w-full h-10 rounded-xl bg-white hover:bg-purple-50 text-purple-950 text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <span>{isFr ? 'Créer le voyage dans GateReady' : 'Build Trip in GateReady'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 1. Carry-On & Personal Item Allowance Card */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Luggage className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {isFr
                  ? `Règles de bagage de cabine et article personnel — ${guide.name}`
                  : `${guide.name} Carry-On & Personal Item Rules`}
              </h2>
              <p className="text-xs text-slate-500">
                {isFr
                  ? 'Bagages en cabine qui voyagent à bord avec vous dans l’appareil.'
                  : 'Cabin luggage that travels on board with you into the aircraft.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Personal Item */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-purple-600" />
                  <span>{isFr ? 'Article personnel' : 'Personal Item'}</span>
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    {isFr ? 'Inclus gratuitement' : 'Included Free'}
                  </span>
                  {!audit.hasPublishedPersonalDims && (
                    <span className="text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full">
                      {isFr ? 'Format L×l×H non publié' : 'L×W×H Not Published'}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {guide.limits.personalLimit}
              </div>
              <div className="text-[11px] font-semibold text-purple-800">
                {isFr ? 'Gabarit vérifié : ' : 'Under-seat audit: '}
                <span className={audit.hasPublishedPersonalDims ? 'text-slate-700' : 'text-amber-800'}>
                  {isFr ? audit.personalDimsSummaryFr : audit.personalDimsSummaryEn}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isFr
                  ? isFlair
                    ? 'Doit entrer complètement sous le siège devant vous (sac personnel, sac à main, petit sac à dos ou sac d’ordinateur).'
                    : 'Doit entrer complètement sous le siège devant vous (sac à main, petit sac à dos ou sac d’ordinateur).'
                  : isFlair
                    ? 'Must fit completely underneath the passenger seat in front of you (personal bag, purse, small backpack, or laptop bag).'
                    : 'Must fit completely underneath the passenger seat in front of you (purse, small backpack, or laptop bag).'}
              </p>
            </div>

            {/* Carry-On Roller Bag */}
            <div className="p-5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                  <Luggage className="w-4 h-4 text-purple-600" />
                  <span>{isFr ? 'Bagage de cabine standard' : 'Standard Carry-On'}</span>
                </span>
                {guide.fees.carryOnFee === 0 ? (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    {isFr ? 'Gratuit / Inclus' : 'Free / Included'}
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    {isFr
                      ? `Frais applicables (${formatFeeText(guide.fees.carryOnFee)})`
                      : `Fee Applies (${guide.fees.currencySymbol}${guide.fees.carryOnFee})`}
                  </span>
                )}
              </div>
              <div className="text-sm font-bold text-slate-900">
                {guide.limits.carryOnLimit}
              </div>
              <div className="text-xs font-semibold text-purple-900 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <span>
                  {isFr ? 'Limite de poids : ' : 'Weight limit: '}
                  <strong>{guide.limits.carryOnWeightLimit}</strong>
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isFr
                  ? 'Doit entrer dans le gabarit de vérification à la porte d’embarquement et dans le coffre à bagages supérieur.'
                  : 'Must fit inside the airport gate sizer box and into the overhead bin compartment.'}
              </p>
            </div>
          </div>

          {guide.limits.notes && (
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{isFr ? 'Note importante sur les bagages en cabine :' : 'Important Cabin Luggage Note:'}</span>
              </div>
              <p className="leading-relaxed">{guide.limits.notes}</p>
            </div>
          )}
        </section>

        {carryOnWeightSection && (
          <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {carryOnWeightSection.heading}
              </h2>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {isFr ? `Vérifié le ${carryOnWeightSection.verifiedDate}` : `Verified ${carryOnWeightSection.verifiedDate}`}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {carryOnWeightSection.officialLimitText}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {carryOnWeightSection.enforcementText}
            </p>
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs text-purple-950 leading-relaxed">
              {carryOnWeightSection.gatereadyTipText}
            </div>
          </section>
        )}

        {/* 2. Checked Baggage Allowances & Fees Card */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {isFr
                  ? `Limites et frais des bagages enregistrés — ${guide.name}`
                  : `${guide.name} Checked Baggage Limits & Fees`}
              </h2>
              <p className="text-xs text-slate-500">
                {isFr
                  ? 'Bagages standards enregistrés remis au comptoir de la compagnie à l’aéroport.'
                  : 'Standard checked bags surrendered at the airport check-in counter.'}
              </p>
            </div>
          </div>

          {/* Published Fees Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">{isFr ? 'Catégorie de bagage' : 'Baggage Tier'}</th>
                  <th className="py-3 px-4">{isFr ? 'Limite de poids standard' : 'Standard Weight Limit'}</th>
                  <th className="py-3 px-4">{isFr ? 'Tarif publié' : 'Published Fee'}</th>
                  <th className="py-3 px-4">{isFr ? 'Notes' : 'Notes'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isFr ? '1er bagage enregistré' : '1st Checked Bag'}
                  </td>
                  <td className="py-3 px-4">{(guide.limits.checkedWeightLimit || (isFr ? '50 lb (23 kg)' : '50 lbs (23 kg)')).split(';')[0]}</td>
                  <td className="py-3 px-4 font-black text-purple-700">
                    {formatFeeText(guide.fees.firstCheckedFee)}
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    {firstBagNote}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isFr ? '2e bagage enregistré' : '2nd Checked Bag'}
                  </td>
                  <td className="py-3 px-4">{(guide.limits.checkedWeightLimit || (isFr ? '50 lb (23 kg)' : '50 lbs (23 kg)')).split(';')[0]}</td>
                  <td className="py-3 px-4 font-black text-purple-700">
                    {formatFeeText(guide.fees.secondCheckedFee)}
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    {secondBagNote}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isFr ? audit.overweightRowLabelFr : audit.overweightRowLabelEn}
                  </td>
                  <td className="py-3 px-4">
                    {isFr ? audit.overweightThresholdFr : audit.overweightThresholdEn}
                  </td>
                  <td className="py-3 px-4 font-black text-rose-600">
                    +{formatFeeText(guide.fees.overweightFee51to70lbs)}
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    {isFr
                      ? 'Facturé par pièce en surpoids au comptoir de l’aéroport'
                      : 'Charged per overweight piece at the airport counter'}
                  </td>
                </tr>
                {guide.fees.oversizeFee && (
                  <tr>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {isFr ? audit.oversizeLabelFr : audit.oversizeLabelEn}
                    </td>
                    <td className="py-3 px-4">
                      {isFr ? audit.oversizeThresholdFr : audit.oversizeThresholdEn}
                    </td>
                    <td className="py-3 px-4 font-black text-rose-600">
                      +{formatFeeText(guide.fees.oversizeFee)}
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-[11px]">
                      {isFr
                        ? 'Dimensions dépassant le format standard publié du transporteur'
                        : 'Dimensions exceeding the carrier’s published standard size limit'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Checked Dimensions Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="block text-slate-900 font-bold mb-1">
                {isFr ? 'Dimensions maximales standards :' : 'Standard Maximum Dimensions:'}
              </strong>
              <p className="text-slate-600">{guide.limits.checkedLimit}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="block text-slate-900 font-bold mb-1">
                {isFr ? 'Paliers de poids par classe de cabine :' : 'Cabin Class Weight Bands:'}
              </strong>
              <p className="text-slate-600">{guide.limits.checkedWeightLimit}</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-950 space-y-1">
            <strong className="block font-bold text-indigo-900">
              {isFr ? 'Résumé de la politique publiée :' : 'Published Policy Summary:'}
            </strong>
            <p className="leading-relaxed">{guide.fees.feeNotes}</p>
          </div>
        </section>

        {cabinBreakdown && (
          <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  {isFr
                    ? `Franchise de bagages ${guide.name} par classe de cabine`
                    : `${guide.name} Baggage Allowance by Cabin Class`}
                </h2>
                <p className="text-xs text-slate-500">
                  {isFr
                    ? 'Limites de bagages de cabine et enregistrés détaillées séparément en classe Économie, Affaires et Première.'
                    : 'Carry-on and checked bag limits broken out separately across Economy, Business, and First Class cabins.'}
                </p>
              </div>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">{isFr ? 'Classe de cabine' : 'Cabin Class'}</th>
                    <th className="py-3 px-4">{isFr ? 'Franchise cabine' : 'Carry-On Allowance'}</th>
                    <th className="py-3 px-4">{isFr ? 'Franchise enregistrée' : 'Checked Baggage Allowance'}</th>
                    <th className="py-3 px-4">{isFr ? 'Limite par pièce et excédent' : 'Single-Piece Limit & Overweight'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {cabinBreakdown.map((row) => (
                    <tr key={row.cabin}>
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">{row.cabin}</td>
                      <td className="py-3 px-4 leading-relaxed">{row.carryOn}</td>
                      <td className="py-3 px-4 leading-relaxed">{row.checkedAllowance}</td>
                      <td className="py-3 px-4 text-slate-500 text-[11px] leading-relaxed">{row.overweightCap}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {porterComparisonRows && (
          <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  {isFr
                    ? 'Comparatif des bagages PorterClassic Basic vs PorterClassic Standard'
                    : 'PorterClassic Basic vs PorterClassic Standard Baggage Comparison'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isFr
                    ? 'Comparaison officielle des bagages de cabine et enregistrés selon le palier tarifaire Porter Airlines.'
                    : 'Official fare-tier carry-on and checked bag comparison for Porter Airlines tickets.'}
                </p>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {isFr ? 'Vérifié le 27 novembre 2026' : 'Verified November 27, 2026'}
              </span>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">{isFr ? 'Tarif Porter' : 'Porter Fare Tier'}</th>
                    <th className="py-3 px-4">{isFr ? 'Article personnel' : 'Personal Item'}</th>
                    <th className="py-3 px-4">{isFr ? 'Bagage de cabine en coffre' : 'Overhead Carry-On'}</th>
                    <th className="py-3 px-4">{isFr ? 'Bagages enregistrés' : 'Checked Baggage'}</th>
                    <th className="py-3 px-4">{isFr ? 'Règle clé' : 'Key Rule'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {porterComparisonRows.map((row) => (
                    <tr key={row.fareName}>
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">{row.fareName}</td>
                      <td className="py-3 px-4 leading-relaxed">{row.personalItem}</td>
                      <td className="py-3 px-4 leading-relaxed font-semibold">{row.carryOn}</td>
                      <td className="py-3 px-4 leading-relaxed">{row.checkedBags}</td>
                      <td className="py-3 px-4 text-slate-500 text-[11px] leading-relaxed">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 3. Fare Family Baggage Comparison Table */}
        {fareFamilies.length > 0 && (
          <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                <Luggage className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  {isFr
                    ? `Comparatif des bagages par famille tarifaire — ${guide.name}`
                    : `${guide.name} Fare Family Baggage Comparison`}
                </h2>
                <p className="text-xs text-slate-500">
                  {regionalSections.length > 1
                    ? isFr
                      ? 'Les franchises varient selon la catégorie de billet et la région de liaison. Voici les différences publiées entre les familles tarifaires par région :'
                      : 'Allowances vary by ticket tier and route region. Here is how carry-on and checked luggage differ across published fare families by region:'
                    : isFr
                      ? 'Les franchises varient selon la catégorie de billet. Voici les différences publiées entre les familles tarifaires :'
                      : 'Allowances vary by ticket tier. Here is how carry-on and checked luggage differ across published fare families:'}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {(regionalSections.length > 1
                ? regionalSections
                : [{ region: null, regionLabel: '', families: fareFamilies }]
              ).map((section, idx) => (
                <div key={section.region || `base-${idx}`} className="space-y-2.5">
                  {section.regionLabel && (
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-purple-900 bg-purple-50 border border-purple-200 px-3 py-1.5 rounded-xl inline-flex items-center gap-2">
                        <span>{section.regionLabel}</span>
                      </h3>
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                        <tr>
                          <th className="py-3 px-4">{isFr ? 'Famille tarifaire' : 'Fare Family'}</th>
                          <th className="py-3 px-4">{isFr ? 'Franchise cabine' : 'Carry-On Allowance'}</th>
                          <th className="py-3 px-4">{isFr ? '1er bagage enregistré' : '1st Checked Bag'}</th>
                          <th className="py-3 px-4">{isFr ? '2e bagage enregistré' : '2nd Checked Bag'}</th>
                          <th className="py-3 px-4">{isFr ? 'Notes tarifaires' : 'Fare Notes'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {section.families.map((fam) => (
                          <tr key={fam.id} className={fam.isDefault ? 'bg-purple-50/40' : ''}>
                            <td className="py-3.5 px-4 font-bold text-slate-900">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span>{fam.name}</span>
                                {fam.isDefault && (
                                  <span className="text-[9px] font-black uppercase tracking-wider bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded">
                                    Standard
                                  </span>
                                )}
                                {fam.checkedWeightCapLbs === 70 && (
                                  <span className="text-[9px] font-bold bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded">
                                    {isFr ? '70 lb / 32 kg' : '70 lbs / 32 kg'}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              {fam.carryOnAllowed ? (
                                <span className="font-semibold text-emerald-700 flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>
                                    {isFr
                                      ? fam.carryOnFee > 0
                                        ? `Inclus (${formatFeeText(fam.carryOnFee)})`
                                        : 'Inclus gratuitement'
                                      : `Included ${fam.carryOnFee > 0 ? `(${guide.fees.currencySymbol}${fam.carryOnFee})` : 'Free'}`}
                                  </span>
                                </span>
                              ) : (
                                <span className="font-semibold text-rose-600">
                                  {fam.carryOnRestrictionNotice || (isFr ? 'Article personnel seulement' : 'Personal Item Only')}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              {fam.includedCheckedBags >= 1 ? (
                                <span className="font-bold text-emerald-700">
                                  {isFr ? 'Inclus gratuitement (1er)' : 'Included Free (1st)'}
                                </span>
                              ) : (
                                <span className="font-semibold text-slate-700">
                                  {fam.firstCheckedFee === 0
                                    ? (isFr ? 'Inclus' : 'Included')
                                    : formatFeeText(fam.firstCheckedFee)}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              {fam.includedCheckedBags >= 2 ? (
                                <span className="font-bold text-emerald-700">
                                  {isFr ? 'Inclus gratuitement (2e)' : 'Included Free (2nd)'}
                                </span>
                              ) : (
                                <span className="font-semibold text-slate-700">
                                  {fam.secondCheckedFee === 0
                                    ? (isFr ? 'Inclus' : 'Included')
                                    : formatFeeText(fam.secondCheckedFee)}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-slate-500 text-[11px] max-w-xs leading-relaxed">
                              {fam.fareNote}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {sportsSection && (
          <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {isFr ? `${sportsSection.heading} — ${guide.name}` : `${guide.name} ${sportsSection.heading}`}
              </h2>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {isFr ? `Vérifié le ${sportsSection.verifiedDate}` : `Verified ${sportsSection.verifiedDate}`}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {sportsSection.intro}
            </p>
            <div className="grid grid-cols-1 gap-3 text-xs">
              {sportsSection.rules.map((rule) => (
                <div key={rule.label} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="font-bold text-slate-900">{rule.label}</div>
                  <p className="text-slate-600 leading-relaxed">{rule.detail}</p>
                </div>
              ))}
            </div>
            <div className="pt-1 text-xs">
              <a
                href={sportsSection.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-purple-700 hover:text-purple-900 font-bold underline"
              >
                <span>{isFr ? `Source officielle : ${sportsSection.sourceLabel}` : `Official Source: ${sportsSection.sourceLabel}`}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>
        )}

        {/* 4. Honest Disclaimer & Official Verification Source */}
        <section className="p-6 rounded-3xl bg-slate-100 border border-slate-200 text-xs text-slate-700 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>
                {isFr
                  ? 'Norme d’intégrité et de vérification des données GateReady'
                  : 'GateReady Data Integrity & Verification Standard'}
              </span>
            </span>
            <span className="text-slate-600 font-bold">
              {isFr ? 'Référence de politique publiée du transporteur' : 'Published carrier policy reference'}
            </span>
          </div>
          <p className="leading-relaxed">
            {isFr
              ? `Toutes les franchises, dimensions de gabarits et frais de bagages ci-dessus sont compilés directement à partir des tableaux publiés par ${guide.name}. Les compagnies aériennes ajustent fréquemment leurs grilles tarifaires, restrictions saisonnières et franchises par classe de cabine. Vérifiez toujours les règles exactes de votre itinéraire sur le site officiel du transporteur avant de vous rendre à l’aéroport.`
              : `All allowances, size sizer limits, and baggage fees shown above are compiled directly from published tables provided by ${guide.name}. Airlines frequently adjust fee structures, seasonal baggage embargoes, and cabin tier allowances. You should always verify your specific itinerary baggage rules on the carrier's website before arriving at the airport.`}
          </p>
          <div className="pt-2 flex items-center justify-between flex-wrap gap-3">
            <a
              href={guide.fees.officialBaggagePageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-purple-700 hover:text-purple-900 font-bold underline cursor-pointer"
            >
              <span>
                {isFr ? `Source : Page officielle des bagages ${guide.name}` : `Source: Official ${guide.name} Baggage Page`}
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={lPath('/contact/')}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-purple-700 font-medium underline cursor-pointer"
            >
              <span>{isFr ? 'Une erreur à signaler ? Contactez-nous' : 'Spotted an error? Contact us'}</span>
            </a>
          </div>
        </section>

        {nearMissPeers.length > 0 && (
          <section className="bg-purple-50/60 rounded-3xl border border-purple-200 p-6 sm:p-8 space-y-4">
            <div className="space-y-1">
              <div className="text-[11px] font-black uppercase tracking-wider text-purple-800">
                {isFr ? 'Comparer des compagnies similaires et outils' : 'Compare Similar Airlines & Tools'}
              </div>
              <h2 className="text-lg font-black text-slate-900">
                {isFr
                  ? `Comparer ${guide.name} avec d’autres transporteurs à bas prix et canadiens`
                  : `Compare ${guide.name} with Canadian & Value Carriers`}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {nearMissPeers.map((peer) => (
                <a
                  key={peer.id}
                  href={lPath(peer.canonicalPath)}
                  className="p-3.5 rounded-2xl bg-white border border-purple-200 hover:border-purple-400 transition-colors space-y-1 block"
                >
                  <div className="font-bold text-slate-900 flex items-center justify-between gap-2">
                    <span>{peer.flag} {peer.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  </div>
                  <div className="text-[11px] text-slate-600">
                    {isFr ? 'Article personnel :' : 'Personal item:'} {peer.limits.personalLimit.split(' — ')[0].split(' - ')[0].trim()}
                  </div>
                </a>
              ))}
              <a
                href={lPath('/personal-item-checker/')}
                className="p-3.5 rounded-2xl bg-white border border-purple-200 hover:border-purple-400 transition-colors space-y-1 block"
              >
                <div className="font-bold text-purple-900 flex items-center justify-between gap-2">
                  <span>{isFr ? 'Vérificateur d’article personnel' : 'Personal-Item Size Checker'}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                </div>
                <div className="text-[11px] text-slate-600">
                  {isFr ? 'Testez votre sac sur 55 compagnies actives (+1 archivée)' : 'Test your bag L × W × H across 55 active (+1 archived) airlines'}
                </div>
              </a>
              <a
                href={lPath(getAirlineCalculatorPath(rawGuide))}
                className="p-3.5 rounded-2xl bg-white border border-purple-200 hover:border-purple-400 transition-colors space-y-1 block"
              >
                <div className="font-bold text-purple-900 flex items-center justify-between gap-2">
                  <span>{isFr ? `Calculateur ${guide.name}` : `${guide.name} Fee Calculator`}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                </div>
                <div className="text-[11px] text-slate-600">
                  {isFr ? 'Estimez 1er, 2e bagage et surpoids' : 'Estimate 1st, 2nd & overweight fees'}
                </div>
              </a>
            </div>
          </section>
        )}

        {/* 4. Frequently Asked Questions about this airline */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <HelpCircle className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-black text-slate-900">
              {isFr ? `Foire aux questions : bagages ${guide.name}` : `Frequently Asked Questions: ${guide.name} Baggage`}
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            {airlineFaqs.map((item) => (
              <div key={item.question} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <h3 className="font-bold text-slate-900 mb-1">{item.question}</h3>
                <p className="text-slate-600 leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contextual Packing Tools, Planning Guides & Plans */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h2 className="text-lg font-black text-slate-900">
              {isFr ? `Outils et guides de préparation pour ${guide.name}` : `Tools & Packing Guides for Your ${guide.name} Trip`}
            </h2>
            <a href={lPath('/pricing/')} className="text-xs font-bold text-purple-700 hover:underline">
              {isFr ? 'Voir les forfaits GateReady →' : 'View GateReady Plans →'}
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <a
              href={lPath(getAirlineCalculatorPath(rawGuide))}
              className="p-3.5 rounded-2xl bg-purple-50/70 hover:bg-purple-100/70 border border-purple-200 transition-colors block space-y-1"
            >
              <div className="font-bold text-purple-900">
                {isFr ? `Calculateur ${guide.name} →` : `${guide.name} Bag Fee Calculator →`}
              </div>
              <div className="text-[11px] text-slate-600">
                {isFr ? 'Comparez votre tarif et région exacts' : 'Price bags by exact fare tier & route'}
              </div>
            </a>
            <a
              href={lPath('/baggage-fee-calculator/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isFr ? 'Calculateur multi-compagnies →' : 'All-Airlines Fee Calculator →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isFr ? 'Comparez 55 compagnies actives (+1 archivée)' : 'Compare 55 active airline fee tables (+1 archived)'}
              </div>
            </a>
            <a
              href={lPath('/packing-list-7-day/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isFr ? 'Liste de bagages cabine 7 jours →' : '7-Day Carry-On Packing Checklist →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isFr ? 'Liste capsule optimisée sous le plafond de poids' : 'Capsule checklist built for cabin weight limits'}
              </div>
            </a>
            <a
              href={lPath('/personal-item-checker/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isFr ? 'Vérificateur article personnel →' : 'Personal-Item Size Checker →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isFr ? 'Comparez 39 formats audités + 17 sans boîte publiée' : 'Check 39 audited box specs & 17 unverified policies'}
              </div>
            </a>
            <a
              href={lPath('/tsa-liquids-checker/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isFr ? 'Vérificateur liquides TSA / ACSTA →' : 'TSA & CATSA Liquids Checker →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isFr ? 'Règle 3-1-1 (100 ml) et batteries au lithium' : '3-1-1 rules (100 ml / 3.4 oz) & lithium safety'}
              </div>
            </a>
            <a
              href={lPath('/tare-weight/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isFr ? 'Guide du poids à vide (tare) →' : 'Suitcase Tare Weight Guide →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isFr ? 'Soustrayez le poids de la valise vide' : 'Budget empty luggage weight before packing'}
              </div>
            </a>
            <a
              href={lPath('/cabin-intel/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isFr ? 'Dimensions des coffres par avion →' : 'Aircraft Cabin & Overhead Bin Intel →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isFr ? 'Comparez les coffres des 10 familles d’appareils' : 'Overhead bin space across 10 aircraft families'}
              </div>
            </a>
            <a
              href={lPath('/carry-on-checker/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isFr ? 'Vérificateur bagage de cabine →' : 'Carry-On Size & Weight Checker →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isFr ? 'Vérifiez si votre valise entre en cabine' : 'Verify sizer dimensions across 56 carrier tables'}
              </div>
            </a>
            <a
              href={lPath('/pricing/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isFr ? 'Forfaits Silver, Gold et Platinum →' : 'GateReady Plans & Multi-Trip Sync →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isFr ? 'Synchronisation infonuagique, balances et alertes' : 'Save trips, track bag weights & sync across devices'}
              </div>
            </a>
          </div>
        </section>

        {/* 5. Bottom Navigation / Directory link */}
        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
          <a 
            href={lPath('/airlines/')} 
            className="text-purple-700 hover:text-purple-900 underline flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {isFr
                ? `Parcourir les ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé)`
                : `Browse All ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide)`}
            </span>
          </a>
          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-500">
            <a href={lPath(getAirlineCalculatorPath(rawGuide))} className="hover:text-purple-700 font-bold text-purple-700">
              {isFr ? `Calculateur ${guide.name}` : `${guide.name} Fee Calculator`}
            </a>
            <span>·</span>
            <a href={lPath('/packing-list-7-day/')} className="hover:text-purple-700">
              {isFr ? 'Liste 7 jours' : '7-Day Checklist'}
            </a>
            <span>·</span>
            <a href={lPath('/personal-item-checker/')} className="hover:text-purple-700">
              {isFr ? 'Article personnel' : 'Personal-Item Checker'}
            </a>
            <span>·</span>
            <a href={lPath('/carry-on-checker/')} className="hover:text-purple-700">
              {isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}
            </a>
            <span>·</span>
            <a href={lPath('/tsa-liquids-checker/')} className="hover:text-purple-700">
              {isFr ? 'Liquides TSA' : 'TSA Liquids Checker'}
            </a>
            <span>·</span>
            <a href={lPath('/pricing/')} className="hover:text-purple-700">
              {isFr ? 'Tarifs' : 'Plans & Pricing'}
            </a>
          </div>
        </div>
      </main>

      {/* Global Brand Footer */}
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
              <a href={lPath('/personal-item-checker/')} className="hover:text-purple-300">{isFr ? 'Article personnel' : 'Personal-Item Checker'}</a>
              <a href={lPath('/tsa-liquids-checker/')} className="hover:text-purple-300">{isFr ? 'Liquides TSA' : 'TSA Liquids'}</a>
              <a href={lPath('/carry-on-checker/')} className="hover:text-purple-300">{isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}</a>
              <a href={lPath('/packing-list-7-day/')} className="hover:text-purple-300">{isFr ? 'Liste 7 jours' : '7-Day Packing'}</a>
              <a href={lPath('/tare-weight/')} className="hover:text-purple-300">{isFr ? 'Poids à vide (tare)' : 'Tare Weight'}</a>
              <a href={lPath('/entry-requirements/')} className="hover:text-purple-300">{isFr ? 'Règles d’entrée' : 'Entry Rules'}</a>
              <a href={lPath('/pricing/')} className="hover:text-purple-300">{isFr ? 'Tarifs' : 'Pricing'}</a>
              <a href={lPath('/faq/')} className="hover:text-purple-300">FAQ</a>
              <a href={lPath('/about/')} className="hover:text-purple-300">{isFr ? 'À propos' : 'About'}</a>
              <a href={lPath('/contact/')} className="hover:text-purple-300">{isFr ? 'Soutien' : 'Contact Support'}</a>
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
