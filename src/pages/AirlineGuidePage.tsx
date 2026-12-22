import React, { useEffect, useMemo } from 'react';
import {
  AirlineGuideItem,
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  AUDITED_PERSONAL_DIM_COUNT,
  UNVERIFIED_PERSONAL_DIM_COUNT,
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
import { trackEventOnce } from '../utils/analytics';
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
  CARRY_ON_WEIGHT_LIMIT_SECTIONS_ZH,
  JAL_CABIN_BREAKDOWN_ZH,
  PORTER_BASIC_VS_STANDARD_ROWS_ZH,
  SINGAPORE_CABIN_BREAKDOWN_ZH,
  SPORTS_EQUIPMENT_SECTIONS_ZH,
  buildAirlineDirectSummaryZh,
  formatAirlineFeeZh
} from '../i18n/airlinesZh';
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
  const { lang, isFr, isZh, lPath } = useLanguage();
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
        subheading: isZh
          ? `${guide.name} 旅客适用的官方公布随身行李尺寸、限重及托运行李收费详情。`
          : isFr
            ? `Dimensions de bagage de cabine publiées, limites de poids et frais de bagages pour les voyageurs ${guide.name}.`
            : `Published carry-on dimensions, weight limits, and baggage fees for ${guide.name} travelers.`,
        schemaType: 'WebPage'
      },
      lang
    );
    trackEventOnce(
      'airline_guide_viewed',
      { airline_id: rawGuide?.id || guide.id, page_type: 'guide', lang },
      `airline_guide_viewed:guide:${rawGuide?.id || guide.id}`
    );
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [guide, rawGuide, lang, isFr, isZh]);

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
  const carryOnWeightSection = isZh
    ? CARRY_ON_WEIGHT_LIMIT_SECTIONS_ZH[guide.id] || CARRY_ON_WEIGHT_LIMIT_SECTIONS[guide.id]
    : isFr
      ? CARRY_ON_WEIGHT_LIMIT_SECTIONS_FR[guide.id] || CARRY_ON_WEIGHT_LIMIT_SECTIONS[guide.id]
      : CARRY_ON_WEIGHT_LIMIT_SECTIONS[guide.id];
  const sportsSection = isZh
    ? SPORTS_EQUIPMENT_SECTIONS_ZH[guide.id] || SPORTS_EQUIPMENT_SECTIONS[guide.id]
    : isFr
      ? SPORTS_EQUIPMENT_SECTIONS_FR[guide.id] || SPORTS_EQUIPMENT_SECTIONS[guide.id]
      : SPORTS_EQUIPMENT_SECTIONS[guide.id];
  const cabinBreakdown =
    guide.id === 'singapore'
      ? isZh
        ? SINGAPORE_CABIN_BREAKDOWN_ZH
        : isFr
          ? SINGAPORE_CABIN_BREAKDOWN_FR
          : SINGAPORE_CABIN_BREAKDOWN
      : guide.id === 'jal'
        ? isZh
          ? JAL_CABIN_BREAKDOWN_ZH
          : isFr
            ? JAL_CABIN_BREAKDOWN_FR
            : JAL_CABIN_BREAKDOWN
        : null;
  const porterComparisonRows =
    guide.id === 'porter'
      ? isZh
        ? PORTER_BASIC_VS_STANDARD_ROWS_ZH
        : isFr
          ? PORTER_BASIC_VS_STANDARD_ROWS_FR
          : PORTER_BASIC_VS_STANDARD_ROWS
      : null;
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
    isZh
      ? formatAirlineFeeZh(amt, guide.fees.currencySymbol, guide.fees.currency)
      : isFr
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
              {isZh
                ? `← 全部 ${ACTIVE_AIRLINE_COUNT} 家在飞（+${ARCHIVED_AIRLINE_COUNT} 条归档）`
                : isFr
                  ? `← ${ACTIVE_AIRLINE_COUNT} actives (+${ARCHIVED_AIRLINE_COUNT} archivée)`
                  : `← All ${ACTIVE_AIRLINE_COUNT} Active (+${ARCHIVED_AIRLINE_COUNT} Archived)`}
            </a>
            <button
              type="button"
              onClick={handleStartTrip}
              className="h-9 px-3.5 rounded-xl bg-purple-50 border border-purple-200 hover:bg-purple-100 text-purple-800 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plane className="w-3.5 h-3.5" />
              <span>{isZh ? `按 ${guide.name} 规则打包` : isFr ? `Préparer pour ${guide.name}` : `Pack for ${guide.name}`}</span>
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
              {guide.countryLabel} · {isZh ? '官方航司行李政策' : isFr ? 'Politique de bagages officielle' : 'Official Airline Baggage Policy'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            {guide.h1}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isZh
              ? `面向 ${guide.name} 旅客的随身行李测量框尺寸、重量限制、托运行李收费及携带规则详解。`
              : isFr
                ? `Dimensions des gabarits de bagage de cabine, limites de poids, frais de bagages enregistrés et règles pour les voyageurs ${guide.name}.`
                : `Carry-on sizer dimensions, weight limits, checked luggage fees, and baggage rules for ${guide.name} travelers.`}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1 font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {isZh
                  ? `核查日期：${guide.fees.lastVerified} · 航司公开标准 · 具体因航线/票价/实际承运人而异`
                  : isFr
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
                {isZh
                  ? '已归档历史政策 · 航司已于 2026 年 5 月 2 日停止运营'
                  : isFr
                    ? 'Guide historique archivé · Cessation des vols le 2 mai 2026'
                    : 'Archived Historical Policy · Carrier Ceased Operations May 2, 2026'}
              </span>
            </div>
            <p className="text-xs leading-relaxed">
              {isZh
                ? `${guide.name} 已于 2026 年 5 月 2 日停止航班运营，不再计入 GateReady 的在飞航司总数。本页面仅作历史参考保留。`
                : isFr
                  ? `${guide.name} a cessé ses opérations aériennes le 2 mai 2026 et n’est pas compté parmi les transporteurs actifs de GateReady. Cette page demeure archivée à titre de référence historique uniquement.`
                  : `${guide.name} ceased flight operations on May 2, 2026 and is not counted among GateReady’s active carriers. This page is retained solely as a historical reference guide.`}
            </p>
          </section>
        )}

        {/* Direct-Answer Summary & Verification Status */}
        <section className="p-5 sm:p-6 rounded-3xl bg-white border border-purple-200 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-purple-700">
              {isZh ? `快速概览 — ${guide.name} 行李政策` : isFr ? `Réponse rapide — Politique de bagages ${guide.name}` : `${guide.name} Baggage Policy Quick Answer`}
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
              {isZh ? audit.verificationBadgeZh : isFr ? audit.verificationBadgeFr : audit.verificationBadgeEn}
            </span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {isZh ? buildAirlineDirectSummaryZh(guide) : isFr ? buildAirlineDirectSummaryFr(guide) : buildAirlineDirectSummary(rawGuide)}
          </p>
          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 leading-relaxed">
            <strong className="text-slate-800">{isZh ? '数据核查状态：' : isFr ? 'Vérification des données : ' : 'Data Audit Status: '}</strong>
            {isZh ? audit.transparencyNoteZh : isFr ? audit.transparencyNoteFr : audit.transparencyNoteEn}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {guide.fees.officialBaggagePageUrl ? (
                <a
                  href={guide.fees.officialBaggagePageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-purple-700 hover:text-purple-900 font-bold underline"
                >
                  <span>
                    {isZh
                      ? `来源：${guide.name} 官方行李政策 ↗`
                      : isFr
                        ? `Source : politique bagages officielle ${guide.name} ↗`
                        : `Source: ${guide.name} official baggage policy ↗`}
                  </span>
                </a>
              ) : null}
              {guide.fees.lastVerified && (
                <span>
                  {guide.fees.officialBaggagePageUrl ? '· ' : ''}
                  {isZh
                    ? `已核查 ${guide.fees.lastVerified}`
                    : isFr
                      ? `Vérifié le ${guide.fees.lastVerified}`
                      : `Verified ${guide.fees.lastVerified}`}
                </span>
              )}
            </div>
            <a
              href={lPath('/one-bag-every-airline/')}
              className="text-purple-700 hover:text-purple-900 font-bold underline whitespace-nowrap"
            >
              {isZh ? '一包测全球航司 →' : isFr ? 'Tester mon sac sur 75 compagnies →' : 'Test your bag on 75 airlines →'}
            </a>
          </div>
        </section>

        {isTurkish && (
          <section className="p-5 sm:p-6 rounded-3xl bg-purple-50 border-2 border-purple-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-black uppercase tracking-wider text-purple-800">
                {isZh ? '计算 Turkish Airlines 行李费用' : isFr ? 'Calculer vos frais de bagages Turkish Airlines' : 'Calculate Your Turkish Airlines Bag Fee'}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {isZh
                  ? '输入您的行李件数、托运数量与票价类型，在出发前依据航司公开费率表估算 Turkish Airlines 行李费用。'
                  : isFr
                    ? 'Indiquez vos bagages, le nombre de pièces enregistrées et votre tarif pour estimer vos frais Turkish Airlines d’après les barèmes publiés avant le départ.'
                    : 'Enter your bags, checked piece count, and fare tier to estimate your Turkish Airlines baggage fees from published tables before departure.'}
              </p>
            </div>
            <a
              href={lPath('/baggage-fee-calculator/?airline=Turkish%20Airlines')}
              className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>{isZh ? 'Turkish Airlines 行李计算器' : isFr ? 'Calculateur bagages Turkish Airlines' : 'Turkish Airlines baggage calculator'}</span>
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
                {isZh ? `计算 ${guide.name} 行李费用` : isFr ? `Calculer les frais de bagages ${guide.name}` : `Calculate ${guide.name} Baggage Fees`}
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {isZh
                  ? '抵达航站楼前先估算第 1 件、第 2 件托运行李及超重附加费。'
                  : isFr
                    ? 'Estimez les frais pour le 1er et le 2e bagage ainsi que les suppléments pour excédent de poids avant d’arriver à l’aérogare.'
                    : 'Estimate 1st bag, 2nd bag, and overweight surcharge costs before arriving at the airport terminal.'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={lPath(getAirlineCalculatorPath(rawGuide))}
                className="flex-1 min-w-[160px] h-10 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{isZh ? `${guide.name} 费用计算器` : isFr ? `Calculateur ${guide.name}` : `${guide.name} Bag Calculator`}</span>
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
                <span>{isZh ? '全部航司对比' : isFr ? 'Tous les tarifs' : 'All Airlines Calculator'}</span>
              </a>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white shadow-md shadow-purple-600/20 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <h2 className="text-base font-black">
                {isZh ? `按 ${guide.name} 限额打包` : isFr ? `Préparer avec les limites ${guide.name}` : `Pack with ${guide.name} Limits`}
              </h2>
              <p className="text-xs text-purple-100 mt-1 leading-relaxed">
                {isZh
                  ? `自动载入 ${guide.name} 随身行李尺寸与空箱自重（皮重）扣除，快速生成行程打包清单。`
                  : isFr
                    ? `Créez votre liste de vérification avec les dimensions de cabine ${guide.name} et la déduction du poids à vide (tare) chargées automatiquement.`
                    : `Build your trip packing list with ${guide.name} carry-on dimensions and tare weight deduction loaded automatically.`}
              </p>
            </div>
            <button
              onClick={handleStartTrip}
              className="mt-4 w-full h-10 rounded-xl bg-white hover:bg-purple-50 text-purple-950 text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <span>{isZh ? '在 GateReady 中创建行程' : isFr ? 'Créer le voyage dans GateReady' : 'Build Trip in GateReady'}</span>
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
                {isZh
                  ? `${guide.name} 随身行李与个人物品规则`
                  : isFr
                    ? `Règles de bagage de cabine et article personnel — ${guide.name}`
                    : `${guide.name} Carry-On & Personal Item Rules`}
              </h2>
              <p className="text-xs text-slate-500">
                {isZh
                  ? '随身携带进入客舱的行李与个人包袋规定。'
                  : isFr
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
                  <span>{isZh ? '个人物品' : isFr ? 'Article personnel' : 'Personal Item'}</span>
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    {isZh ? '免费包含' : isFr ? 'Inclus gratuitement' : 'Included Free'}
                  </span>
                  {!audit.hasPublishedPersonalDims && (
                    <span className="text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full">
                      {isZh ? '未公布长×宽×高' : isFr ? 'Format L×l×H non publié' : 'L×W×H Not Published'}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {guide.limits.personalLimit}
              </div>
              <div className="text-[11px] font-semibold text-purple-800">
                {isZh ? '座椅下实测标准：' : isFr ? 'Gabarit vérifié : ' : 'Under-seat audit: '}
                <span className={audit.hasPublishedPersonalDims ? 'text-slate-700' : 'text-amber-800'}>
                  {isZh ? audit.personalDimsSummaryZh : isFr ? audit.personalDimsSummaryFr : audit.personalDimsSummaryEn}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isZh
                  ? isFlair
                    ? '必须能完全放入前排乘客座椅下方（如随身包、手袋、小型双肩包或笔记本电脑包）。'
                    : '必须能完全放入前排乘客座椅下方（如手袋、小型双肩包或笔记本电脑包）。'
                  : isFr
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
                  <span>{isZh ? '标准随身行李' : isFr ? 'Bagage de cabine standard' : 'Standard Carry-On'}</span>
                </span>
                {guide.fees.carryOnFee === 0 ? (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    {isZh ? '免费 / 已含' : isFr ? 'Gratuit / Inclus' : 'Free / Included'}
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    {isZh
                      ? `需收费（${formatFeeText(guide.fees.carryOnFee)}）`
                      : isFr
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
                  {isZh ? '限重：' : isFr ? 'Limite de poids : ' : 'Weight limit: '}
                  <strong>{guide.limits.carryOnWeightLimit}</strong>
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isZh
                  ? '须能放入机场登机口行李测量框，并可稳妥放置于头顶行李架内。'
                  : isFr
                    ? 'Doit entrer dans le gabarit de vérification à la porte d’embarquement et dans le coffre à bagages supérieur.'
                    : 'Must fit inside the airport gate sizer box and into the overhead bin compartment.'}
              </p>
            </div>
          </div>

          {guide.limits.notes && (
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{isZh ? '重要随身行李提示：' : isFr ? 'Note importante sur les bagages en cabine :' : 'Important Cabin Luggage Note:'}</span>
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
                {isZh
                  ? `核查于 ${carryOnWeightSection.verifiedDate}`
                  : isFr
                    ? `Vérifié le ${carryOnWeightSection.verifiedDate}`
                    : `Verified ${carryOnWeightSection.verifiedDate}`}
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
                {isZh
                  ? `${guide.name} 托运行李限额与收费标准`
                  : isFr
                    ? `Limites et frais des bagages enregistrés — ${guide.name}`
                    : `${guide.name} Checked Baggage Limits & Fees`}
              </h2>
              <p className="text-xs text-slate-500">
                {isZh
                  ? '在机场值机柜台办理托运的标准货舱行李。'
                  : isFr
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
                  <th className="py-3 px-4">{isZh ? '行李项目' : isFr ? 'Catégorie de bagage' : 'Baggage Tier'}</th>
                  <th className="py-3 px-4">{isZh ? '标准限重' : isFr ? 'Limite de poids standard' : 'Standard Weight Limit'}</th>
                  <th className="py-3 px-4">{isZh ? '官方公布费用' : isFr ? 'Tarif publié' : 'Published Fee'}</th>
                  <th className="py-3 px-4">{isZh ? '说明' : isFr ? 'Notes' : 'Notes'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isZh ? '第 1 件托运行李' : isFr ? '1er bagage enregistré' : '1st Checked Bag'}
                  </td>
                  <td className="py-3 px-4">{(guide.limits.checkedWeightLimit || (isZh ? '50 lb（23 kg）' : isFr ? '50 lb (23 kg)' : '50 lbs (23 kg)')).split(';')[0].split('；')[0]}</td>
                  <td className="py-3 px-4 font-black text-purple-700">
                    {formatFeeText(guide.fees.firstCheckedFee)}
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    {firstBagNote}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isZh ? '第 2 件托运行李' : isFr ? '2e bagage enregistré' : '2nd Checked Bag'}
                  </td>
                  <td className="py-3 px-4">{(guide.limits.checkedWeightLimit || (isZh ? '50 lb（23 kg）' : isFr ? '50 lb (23 kg)' : '50 lbs (23 kg)')).split(';')[0].split('；')[0]}</td>
                  <td className="py-3 px-4 font-black text-purple-700">
                    {formatFeeText(guide.fees.secondCheckedFee)}
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    {secondBagNote}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isZh ? audit.overweightRowLabelZh : isFr ? audit.overweightRowLabelFr : audit.overweightRowLabelEn}
                  </td>
                  <td className="py-3 px-4">
                    {isZh ? audit.overweightThresholdZh : isFr ? audit.overweightThresholdFr : audit.overweightThresholdEn}
                  </td>
                  <td className="py-3 px-4 font-black text-rose-600">
                    +{formatFeeText(guide.fees.overweightFee51to70lbs)}
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    {isZh
                      ? '在机场柜台按每件超重行李加收'
                      : isFr
                        ? 'Facturé par pièce en surpoids au comptoir de l’aéroport'
                        : 'Charged per overweight piece at the airport counter'}
                  </td>
                </tr>
                {guide.fees.oversizeFee && (
                  <tr>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {isZh ? audit.oversizeLabelZh : isFr ? audit.oversizeLabelFr : audit.oversizeLabelEn}
                    </td>
                    <td className="py-3 px-4">
                      {isZh ? audit.oversizeThresholdZh : isFr ? audit.oversizeThresholdFr : audit.oversizeThresholdEn}
                    </td>
                    <td className="py-3 px-4 font-black text-rose-600">
                      +{formatFeeText(guide.fees.oversizeFee)}
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-[11px]">
                      {isZh
                        ? '尺寸超出航空公司公布的标准托运尺寸上限'
                        : isFr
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
                {isZh ? '标准最大外形尺寸：' : isFr ? 'Dimensions maximales standards :' : 'Standard Maximum Dimensions:'}
              </strong>
              <p className="text-slate-600">{guide.limits.checkedLimit}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="block text-slate-900 font-bold mb-1">
                {isZh ? '各舱等限重档位：' : isFr ? 'Paliers de poids par classe de cabine :' : 'Cabin Class Weight Bands:'}
              </strong>
              <p className="text-slate-600">{guide.limits.checkedWeightLimit}</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-950 space-y-1">
            <strong className="block font-bold text-indigo-900">
              {isZh ? '官方公布政策摘要：' : isFr ? 'Résumé de la politique publiée :' : 'Published Policy Summary:'}
            </strong>
            <p className="leading-relaxed">{guide.fees.feeNotes}</p>
          </div>
        </section>

        {cabinBreakdown && (
          <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  {isZh
                    ? `${guide.name} 各舱等行李额度明细`
                    : isFr
                      ? `Franchise de bagages ${guide.name} par classe de cabine`
                      : `${guide.name} Baggage Allowance by Cabin Class`}
                </h2>
                <p className="text-xs text-slate-500">
                  {isZh
                    ? '经济舱、商务舱及头等舱随身与托运行李限额分舱对照。'
                    : isFr
                      ? 'Limites de bagages de cabine et enregistrés détaillées séparément en classe Économie, Affaires et Première.'
                      : 'Carry-on and checked bag limits broken out separately across Economy, Business, and First Class cabins.'}
                </p>
              </div>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">{isZh ? '舱等' : isFr ? 'Classe de cabine' : 'Cabin Class'}</th>
                    <th className="py-3 px-4">{isZh ? '随身行李额度' : isFr ? 'Franchise cabine' : 'Carry-On Allowance'}</th>
                    <th className="py-3 px-4">{isZh ? '托运行李额度' : isFr ? 'Franchise enregistrée' : 'Checked Baggage Allowance'}</th>
                    <th className="py-3 px-4">{isZh ? '单件上限与超重费用' : isFr ? 'Limite par pièce et excédent' : 'Single-Piece Limit & Overweight'}</th>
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
                  {isZh
                    ? 'PorterClassic Basic 与 PorterClassic Standard 行李对比'
                    : isFr
                      ? 'Comparatif des bagages PorterClassic Basic vs PorterClassic Standard'
                      : 'PorterClassic Basic vs PorterClassic Standard Baggage Comparison'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isZh
                    ? 'Porter Airlines 各票价档位的随身与托运行李官方规则对照表。'
                    : isFr
                      ? 'Comparaison officielle des bagages de cabine et enregistrés selon le palier tarifaire Porter Airlines.'
                      : 'Official fare-tier carry-on and checked bag comparison for Porter Airlines tickets.'}
                </p>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {isZh ? '核查于 2026 年 11 月 27 日' : isFr ? 'Vérifié le 27 novembre 2026' : 'Verified November 27, 2026'}
              </span>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">{isZh ? 'Porter 票价档' : isFr ? 'Tarif Porter' : 'Porter Fare Tier'}</th>
                    <th className="py-3 px-4">{isZh ? '个人物品' : isFr ? 'Article personnel' : 'Personal Item'}</th>
                    <th className="py-3 px-4">{isZh ? '头顶随身行李' : isFr ? 'Bagage de cabine en coffre' : 'Overhead Carry-On'}</th>
                    <th className="py-3 px-4">{isZh ? '托运行李' : isFr ? 'Bagages enregistrés' : 'Checked Baggage'}</th>
                    <th className="py-3 px-4">{isZh ? '关键规则' : isFr ? 'Règle clé' : 'Key Rule'}</th>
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
                  {isZh
                    ? `${guide.name} 各票价类型行李额度对比`
                    : isFr
                      ? `Comparatif des bagages par famille tarifaire — ${guide.name}`
                      : `${guide.name} Fare Family Baggage Comparison`}
                </h2>
                <p className="text-xs text-slate-500">
                  {regionalSections.length > 1
                    ? isZh
                      ? '行李额度依机票档位与航线区域而异。以下为航司按区域公布的各票价差异：'
                      : isFr
                        ? 'Les franchises varient selon la catégorie de billet et la région de liaison. Voici les différences publiées entre les familles tarifaires par région :'
                        : 'Allowances vary by ticket tier and route region. Here is how carry-on and checked luggage differ across published fare families by region:'
                    : isZh
                      ? '行李额度随票价类型而变化。以下为各公开票价系列的随身与托运行李差异：'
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
                          <th className="py-3 px-4">{isZh ? '票价系列' : isFr ? 'Famille tarifaire' : 'Fare Family'}</th>
                          <th className="py-3 px-4">{isZh ? '随身行李额度' : isFr ? 'Franchise cabine' : 'Carry-On Allowance'}</th>
                          <th className="py-3 px-4">{isZh ? '第 1 件托运行李' : isFr ? '1er bagage enregistré' : '1st Checked Bag'}</th>
                          <th className="py-3 px-4">{isZh ? '第 2 件托运行李' : isFr ? '2e bagage enregistré' : '2nd Checked Bag'}</th>
                          <th className="py-3 px-4">{isZh ? '票价说明' : isFr ? 'Notes tarifaires' : 'Fare Notes'}</th>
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
                                    {isZh ? '标准' : 'Standard'}
                                  </span>
                                )}
                                {fam.checkedWeightCapLbs === 70 && (
                                  <span className="text-[9px] font-bold bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded">
                                    {isZh ? '70 lb / 32 kg' : isFr ? '70 lb / 32 kg' : '70 lbs / 32 kg'}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              {fam.carryOnAllowed ? (
                                <span className="font-semibold text-emerald-700 flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>
                                    {isZh
                                      ? fam.carryOnFee > 0
                                        ? `允许携带（${formatFeeText(fam.carryOnFee)}）`
                                        : '免费包含'
                                      : isFr
                                        ? fam.carryOnFee > 0
                                          ? `Inclus (${formatFeeText(fam.carryOnFee)})`
                                          : 'Inclus gratuitement'
                                        : `Included ${fam.carryOnFee > 0 ? `(${guide.fees.currencySymbol}${fam.carryOnFee})` : 'Free'}`}
                                  </span>
                                </span>
                              ) : (
                                <span className="font-semibold text-rose-600">
                                  {fam.carryOnRestrictionNotice || (isZh ? '仅限个人物品' : isFr ? 'Article personnel seulement' : 'Personal Item Only')}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              {fam.includedCheckedBags >= 1 ? (
                                <span className="font-bold text-emerald-700">
                                  {isZh ? '免费包含（第 1 件）' : isFr ? 'Inclus gratuitement (1er)' : 'Included Free (1st)'}
                                </span>
                              ) : (
                                <span className="font-semibold text-slate-700">
                                  {fam.firstCheckedFee === 0
                                    ? (isZh ? '已包含' : isFr ? 'Inclus' : 'Included')
                                    : formatFeeText(fam.firstCheckedFee)}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              {fam.includedCheckedBags >= 2 ? (
                                <span className="font-bold text-emerald-700">
                                  {isZh ? '免费包含（第 2 件）' : isFr ? 'Inclus gratuitement (2e)' : 'Included Free (2nd)'}
                                </span>
                              ) : (
                                <span className="font-semibold text-slate-700">
                                  {fam.secondCheckedFee === 0
                                    ? (isZh ? '已包含' : isFr ? 'Inclus' : 'Included')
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
                {isZh
                  ? `${guide.name} ${sportsSection.heading}`
                  : isFr
                    ? `${sportsSection.heading} — ${guide.name}`
                    : `${guide.name} ${sportsSection.heading}`}
              </h2>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {isZh
                  ? `核查于 ${sportsSection.verifiedDate}`
                  : isFr
                    ? `Vérifié le ${sportsSection.verifiedDate}`
                    : `Verified ${sportsSection.verifiedDate}`}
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
                <span>{isZh ? `官方来源：${sportsSection.sourceLabel}` : isFr ? `Source officielle : ${sportsSection.sourceLabel}` : `Official Source: ${sportsSection.sourceLabel}`}</span>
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
                {isZh
                  ? 'GateReady 数据完整性与核查标准'
                  : isFr
                    ? 'Norme d’intégrité et de vérification des données GateReady'
                    : 'GateReady Data Integrity & Verification Standard'}
              </span>
            </span>
            <span className="text-slate-600 font-bold">
              {isZh ? '承运航司官方公布政策参考' : isFr ? 'Référence de politique publiée du transporteur' : 'Published carrier policy reference'}
            </span>
          </div>
          <p className="leading-relaxed">
            {isZh
              ? `以上所有行李额度、测量框尺寸及收费均直接整理自 ${guide.name} 官方公布的费率表。航空公司可能随时调整收费结构、季节性限制或各舱等额度。出发前往机场前，请务必登录承运航司官网核对您机票行程的具体行李规定。`
              : isFr
                ? `Toutes les franchises, dimensions de gabarits et frais de bagages ci-dessus sont compilés directement partir des tableaux publiés par ${guide.name}. Les compagnies aériennes ajustent fréquemment leurs grilles tarifaires, restrictions saisonnières et franchises par classe de cabine. Vérifiez toujours les règles exactes de votre itinéraire sur le site officiel du transporteur avant de vous rendre à l’aéroport.`
                : `All allowances, size sizer limits, and baggage fees shown above are compiled directly from published tables provided by ${guide.name}. Airlines frequently adjust fee structures, seasonal baggage embargoes, and cabin tier allowances. You should always verify your specific itinerary baggage rules on the carrier's website before arriving at the airport.`}
          </p>
          <div className="pt-2 flex items-center justify-between flex-wrap gap-3">
            <div className="inline-flex items-center flex-wrap gap-1.5">
              {guide.fees.officialBaggagePageUrl ? (
                <a
                  href={guide.fees.officialBaggagePageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-purple-700 hover:text-purple-900 font-bold underline cursor-pointer"
                >
                  <span>
                    {isZh
                      ? `来源：${guide.name} 官方行李政策 ↗`
                      : isFr
                        ? `Source : politique bagages officielle ${guide.name} ↗`
                        : `Source: ${guide.name} official baggage policy ↗`}
                  </span>
                </a>
              ) : null}
              {guide.fees.lastVerified && (
                <span className="text-slate-600 font-medium">
                  {guide.fees.officialBaggagePageUrl ? '· ' : ''}
                  {isZh
                    ? `已核查 ${guide.fees.lastVerified}`
                    : isFr
                      ? `Vérifié le ${guide.fees.lastVerified}`
                      : `Verified ${guide.fees.lastVerified}`}
                </span>
              )}
            </div>
            <a
              href={lPath('/contact/')}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-purple-700 font-medium underline cursor-pointer"
            >
              <span>{isZh ? '发现数据有误？联系我们' : isFr ? 'Une erreur à signaler ? Contactez-nous' : 'Spotted an error? Contact us'}</span>
            </a>
          </div>
        </section>

        {nearMissPeers.length > 0 && (
          <section className="bg-purple-50/60 rounded-3xl border border-purple-200 p-6 sm:p-8 space-y-4">
            <div className="space-y-1">
              <div className="text-[11px] font-black uppercase tracking-wider text-purple-800">
                {isZh ? '对比相似航司与工具' : isFr ? 'Comparer des compagnies similaires et outils' : 'Compare Similar Airlines & Tools'}
              </div>
              <h2 className="text-lg font-black text-slate-900">
                {isZh
                  ? `将 ${guide.name} 与其他加拿大及高性价比航司对比`
                  : isFr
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
                    {isZh ? '个人物品：' : isFr ? 'Article personnel :' : 'Personal item:'} {peer.limits.personalLimit.split(' — ')[0].split(' - ')[0].trim()}
                  </div>
                </a>
              ))}
              <a
                href={lPath('/personal-item-checker/')}
                className="p-3.5 rounded-2xl bg-white border border-purple-200 hover:border-purple-400 transition-colors space-y-1 block"
              >
                <div className="font-bold text-purple-900 flex items-center justify-between gap-2">
                  <span>{isZh ? '个人物品尺寸检查器' : isFr ? 'Vérificateur d’article personnel' : 'Personal-Item Size Checker'}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                </div>
                <div className="text-[11px] text-slate-600">
                  {isZh
                    ? `对照 ${ACTIVE_AIRLINE_COUNT} 家在飞（+${ARCHIVED_AIRLINE_COUNT} 条归档）航司实测您的随身包 长 × 宽 × 高`
                    : isFr
                      ? `Testez votre sac sur ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)`
                      : `Test your bag L × W × H across ${ACTIVE_AIRLINE_COUNT} active (+${ARCHIVED_AIRLINE_COUNT} archived) airlines`}
                </div>
              </a>
              <a
                href={lPath(getAirlineCalculatorPath(rawGuide))}
                className="p-3.5 rounded-2xl bg-white border border-purple-200 hover:border-purple-400 transition-colors space-y-1 block"
              >
                <div className="font-bold text-purple-900 flex items-center justify-between gap-2">
                  <span>{isZh ? `${guide.name} 费用计算器` : isFr ? `Calculateur ${guide.name}` : `${guide.name} Fee Calculator`}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                </div>
                <div className="text-[11px] text-slate-600">
                  {isZh ? '估算第 1 件、第 2 件与超重费' : isFr ? 'Estimez 1er, 2e bagage et surpoids' : 'Estimate 1st, 2nd & overweight fees'}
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
              {isZh ? `常见问题：${guide.name} 行李规则` : isFr ? `Foire aux questions : bagages ${guide.name}` : `Frequently Asked Questions: ${guide.name} Baggage`}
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
              {isZh ? `${guide.name} 行程实用工具与打包指南` : isFr ? `Outils et guides de préparation pour ${guide.name}` : `Tools & Packing Guides for Your ${guide.name} Trip`}
            </h2>
            <a href={lPath('/pricing/')} className="text-xs font-bold text-purple-700 hover:underline">
              {isZh ? '查看 GateReady 会员方案 →' : isFr ? 'Voir les forfaits GateReady →' : 'View GateReady Plans →'}
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <a
              href={lPath(getAirlineCalculatorPath(rawGuide))}
              className="p-3.5 rounded-2xl bg-purple-50/70 hover:bg-purple-100/70 border border-purple-200 transition-colors block space-y-1"
            >
              <div className="font-bold text-purple-900">
                {isZh ? `${guide.name} 行李计算器 →` : isFr ? `Calculateur ${guide.name} →` : `${guide.name} Bag Fee Calculator →`}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh ? '按精确票价与航线区域估算费用' : isFr ? 'Comparez votre tarif et région exacts' : 'Price bags by exact fare tier & route'}
              </div>
            </a>
            <a
              href={lPath('/baggage-fee-calculator/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isZh ? '全航司费用计算器 →' : isFr ? 'Calculateur multi-compagnies →' : 'All-Airlines Fee Calculator →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh ? `对比 ${ACTIVE_AIRLINE_COUNT} 家在飞航司收费表（+${ARCHIVED_AIRLINE_COUNT} 条归档）` : isFr ? `Comparez ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `Compare ${ACTIVE_AIRLINE_COUNT} active airline fee tables (+${ARCHIVED_AIRLINE_COUNT} archived)`}
              </div>
            </a>
            <a
              href={lPath('/packing-list-7-day/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isZh ? '7 天随身行李打包清单 →' : isFr ? 'Liste de bagages cabine 7 jours →' : '7-Day Carry-On Packing Checklist →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh ? '专为客舱限重优化的胶囊穿搭清单' : isFr ? 'Liste capsule optimisée sous le plafond de poids' : 'Capsule checklist built for cabin weight limits'}
              </div>
            </a>
            <a
              href={lPath('/personal-item-checker/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isZh ? '个人物品尺寸检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Size Checker →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh ? `核查 ${AUDITED_PERSONAL_DIM_COUNT} 项官方公布尺寸 + ${UNVERIFIED_PERSONAL_DIM_COUNT} 项未公布提示` : isFr ? `Comparez ${AUDITED_PERSONAL_DIM_COUNT} formats audités + ${UNVERIFIED_PERSONAL_DIM_COUNT} sans boîte publiée` : `Check ${AUDITED_PERSONAL_DIM_COUNT} audited box specs & ${UNVERIFIED_PERSONAL_DIM_COUNT} unverified policies`}
              </div>
            </a>
            <a
              href={lPath('/tsa-liquids-checker/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isZh ? 'TSA / CATSA 液体检查器 →' : isFr ? 'Vérificateur liquides TSA / ACSTA →' : 'TSA & CATSA Liquids Checker →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh ? '3-1-1（100 ml / 3.4 oz）规则与锂电池安规' : isFr ? 'Règle 3-1-1 (100 ml) et batteries au lithium' : '3-1-1 rules (100 ml / 3.4 oz) & lithium safety'}
              </div>
            </a>
            <a
              href={lPath('/tare-weight/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isZh ? '空箱自重（皮重）指南 →' : isFr ? 'Guide du poids à vide (tare) →' : 'Suitcase Tare Weight Guide →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh ? '打包前先计入空箱自重预算' : isFr ? 'Soustrayez le poids de la valise vide' : 'Budget empty luggage weight before packing'}
              </div>
            </a>
            <a
              href={lPath('/cabin-intel/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isZh ? '机型客舱与头顶行李架情报 →' : isFr ? 'Dimensions des coffres par avion →' : 'Aircraft Cabin & Overhead Bin Intel →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh ? '对比 10 大常见客机系列的头顶行李架空间' : isFr ? 'Comparez les coffres des 10 familles d’appareils' : 'Overhead bin space across 10 aircraft families'}
              </div>
            </a>
            <a
              href={lPath('/carry-on-checker/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isZh ? '随身行李尺寸与限重检查 →' : isFr ? 'Vérificateur bagage de cabine →' : 'Carry-On Size & Weight Checker →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh ? `对照 ${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 份归档航司核验尺寸` : isFr ? 'Vérifiez si votre valise entre en cabine' : `Verify sizer dimensions (${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived)`}
              </div>
            </a>
            <a
              href={lPath('/pricing/')}
              className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
            >
              <div className="font-bold text-slate-900">
                {isZh ? 'GateReady 方案与多行程同步 →' : isFr ? 'Forfaits Silver, Gold et Platinum →' : 'GateReady Plans & Multi-Trip Sync →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh ? '云端保存行程、测算行李重量并多端同步' : isFr ? 'Synchronisation infonuagique, balances et alertes' : 'Save trips, track bag weights & sync across devices'}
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
              {isZh
                ? `浏览全部 ${ACTIVE_AIRLINE_COUNT} 家在飞航司（+${ARCHIVED_AIRLINE_COUNT} 条归档指南）`
                : isFr
                  ? `Parcourir les ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé)`
                  : `Browse All ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide)`}
            </span>
          </a>
          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-500">
            <a href={lPath(getAirlineCalculatorPath(rawGuide))} className="hover:text-purple-700 font-bold text-purple-700">
              {isZh ? `${guide.name} 费用计算器` : isFr ? `Calculateur ${guide.name}` : `${guide.name} Fee Calculator`}
            </a>
            <span>·</span>
            <a href={lPath('/packing-list-7-day/')} className="hover:text-purple-700">
              {isZh ? '7 天清单' : isFr ? 'Liste 7 jours' : '7-Day Checklist'}
            </a>
            <span>·</span>
            <a href={lPath('/personal-item-checker/')} className="hover:text-purple-700">
              {isZh ? '个人物品检查' : isFr ? 'Article personnel' : 'Personal-Item Checker'}
            </a>
            <span>·</span>
            <a href={lPath('/carry-on-checker/')} className="hover:text-purple-700">
              {isZh ? '随身检查器' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}
            </a>
            <span>·</span>
            <a href={lPath('/tsa-liquids-checker/')} className="hover:text-purple-700">
              {isZh ? 'TSA 液体检查' : isFr ? 'Liquides TSA' : 'TSA Liquids Checker'}
            </a>
            <span>·</span>
            <a href={lPath('/pricing/')} className="hover:text-purple-700">
              {isZh ? '会员方案与定价' : isFr ? 'Tarifs' : 'Plans & Pricing'}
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
                {isZh ? '智能行前打包与行李限额' : isFr ? 'Préparation intelligente et limites de bagages' : 'Smart Trip Packing & Baggage Limits'}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold">
              <a href={lPath('/airlines/')} className="hover:text-purple-300">{isZh ? '航司指南' : isFr ? 'Guides aériens' : 'Airline Guides'}</a>
              <a href={lPath('/baggage-fee-calculator/')} className="hover:text-purple-300">{isZh ? '费用计算器' : isFr ? 'Calculateur de frais' : 'Fee Calculator'}</a>
              <a href={lPath('/personal-item-checker/')} className="hover:text-purple-300">{isZh ? '个人物品检查' : isFr ? 'Article personnel' : 'Personal-Item Checker'}</a>
              <a href={lPath('/tsa-liquids-checker/')} className="hover:text-purple-300">{isZh ? 'TSA 液体规范' : isFr ? 'Liquides TSA' : 'TSA Liquids'}</a>
              <a href={lPath('/carry-on-checker/')} className="hover:text-purple-300">{isZh ? '随身检查器' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}</a>
              <a href={lPath('/packing-list-7-day/')} className="hover:text-purple-300">{isZh ? '7 天清单' : isFr ? 'Liste 7 jours' : '7-Day Packing'}</a>
              <a href={lPath('/tare-weight/')} className="hover:text-purple-300">{isZh ? '空箱皮重' : isFr ? 'Poids à vide (tare)' : 'Tare Weight'}</a>
              <a href={lPath('/entry-requirements/')} className="hover:text-purple-300">{isZh ? '入境要求' : isFr ? 'Règles d’entrée' : 'Entry Rules'}</a>
              <a href={lPath('/pricing/')} className="hover:text-purple-300">{isZh ? '会员方案' : isFr ? 'Tarifs' : 'Pricing'}</a>
              <a href={lPath('/faq/')} className="hover:text-purple-300">{isZh ? '常见问题' : 'FAQ'}</a>
              <a href={lPath('/about/')} className="hover:text-purple-300">{isZh ? '关于我们' : isFr ? 'À propos' : 'About'}</a>
              <a href={lPath('/contact/')} className="hover:text-purple-300">{isZh ? '联系客服' : isFr ? 'Soutien' : 'Contact Support'}</a>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              {isZh
                ? '© CSM App Holdings · GateReady (gateready.ca) · 保留所有权利。'
                : isFr
                  ? '© CSM App Holdings · GateReady (gateready.ca) · Tous droits réservés.'
                  : '© CSM App Holdings · GateReady (gateready.ca) · All rights reserved.'}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span>
                {isZh ? '唯一官方联系邮箱：' : isFr ? 'Soutien officiel unique : ' : 'Sole official contact: '}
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
