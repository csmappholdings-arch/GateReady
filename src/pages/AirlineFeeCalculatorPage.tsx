import React, { useEffect, useMemo } from 'react';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  formatAirlineFee,
  getAirlineCalculatorPath,
  getAirlineGuideByCalculatorSlug,
  getAirlineGuideById,
  getBaselineFirstBagContext,
  getRelatedAirlineGuidesByRegion,
  isArchivedAirlineGuide
} from '../data/airlineGuidesData';
import { getAirlineFareFamilies, getRegionalComparisonSections } from '../data/airlineFareFamilies';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calculator,
  ExternalLink,
  HelpCircle,
  Luggage,
  Plane,
  Scale,
  ShieldCheck
} from 'lucide-react';
import { PublicHeader } from '../components/PublicHeader';
import { SocialLinks } from '../components/SocialLinks';
import { applySeoHead } from './PageLayout';
import { NotFoundPage } from './NotFoundPage';
import { getAirlineCalculatorPageMeta } from './airlineCalculatorMeta';
import { InteractiveBaggageCalculatorCard } from './BaggageFeeCalculatorPage';
import { useLanguage, LanguageSwitcher } from '../i18n/LanguageContext';
import { stripLangPrefix } from '../i18n/config';
import { trackEventOnce } from '../utils/analytics';
import {
  formatAirlineFeeFr,
  getAirlineGuideFaqs,
  getLocalizedAirlineGuide,
  localizeFareFamily
} from '../i18n/airlinesFr';
import { formatAirlineFeeZh } from '../i18n/airlinesZh';
import {
  NO_AUDITED_DIMENSIONS_EN,
  NO_AUDITED_DIMENSIONS_FR,
  NO_AUDITED_DIMENSIONS_ZH,
  PERSONAL_ITEM_SPEC_BY_ID,
  formatPersonalItemDims
} from '../utils/personalItemChecker';

interface AirlineFeeCalculatorPageProps {
  slug?: string;
  onOpenTripBuilder?: (carrier: string, checkedCount?: number, carryOnCount?: number) => void;
}

export const AirlineFeeCalculatorPage: React.FC<AirlineFeeCalculatorPageProps> = ({
  slug: propSlug,
  onOpenTripBuilder
}) => {
  const { lang, isFr, isZh, lPath } = useLanguage();

  const currentSlug =
    propSlug ||
    (typeof window !== 'undefined'
      ? stripLangPrefix(window.location.pathname).replace(/^\/airlines\//, '').replace(/\/$/, '')
      : '');

  const calcMatch = useMemo(() => getAirlineGuideByCalculatorSlug(currentSlug), [currentSlug]);

  useEffect(() => {
    if (typeof window !== 'undefined' && calcMatch && !calcMatch.isCanonical) {
      window.location.replace(lPath(getAirlineCalculatorPath(calcMatch.guide)));
    }
  }, [calcMatch, lPath]);

  const rawGuide = calcMatch ? calcMatch.guide : null;
  const guide = useMemo(
    () => (rawGuide ? getLocalizedAirlineGuide(rawGuide, lang) : null),
    [rawGuide, lang]
  );

  useEffect(() => {
    if (!rawGuide) return;
    applySeoHead(getAirlineCalculatorPageMeta(rawGuide, lang), lang);
    trackEventOnce(
      'airline_guide_viewed',
      { airline_id: rawGuide.id, page_type: 'calculator', lang },
      `airline_guide_viewed:calculator:${rawGuide.id}`
    );
    trackEventOnce(
      'free_tool_opened',
      { tool: 'airline_baggage_fee_calculator', airline_id: rawGuide.id, lang },
      `free_tool_opened:airline_baggage_fee_calculator:${rawGuide.id}`
    );
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [rawGuide, lang]);

  if (!rawGuide || !guide) {
    return <NotFoundPage />;
  }

  const fmt = (amount: number) =>
    isZh
      ? formatAirlineFeeZh(amount, guide.fees.currencySymbol, guide.fees.currency)
      : isFr
        ? formatAirlineFeeFr(amount, guide.fees.currencySymbol, guide.fees.currency)
        : formatAirlineFee(amount, guide.fees.currencySymbol, guide.fees.currency);

  const isArchived = isArchivedAirlineGuide(rawGuide);
  const canonicalCalcPath = getAirlineCalculatorPath(rawGuide);
  const firstBagContext = getBaselineFirstBagContext(guide.id, lang);
  const fareFamilies = getAirlineFareFamilies(guide.id).map((f) => localizeFareFamily(f, guide.id, lang));
  const regionalSections = getRegionalComparisonSections(guide.id, lang).map((sec) => ({
    ...sec,
    families: sec.families.map((f) => localizeFareFamily(f, guide.id, lang))
  }));
  const airlineFaqs = getAirlineGuideFaqs(rawGuide, lang);
  const regionalPeers = getRelatedAirlineGuidesByRegion(rawGuide, 3);
  const priorityPeers = ['flair', 'airtransat', 'westjet', 'suncountry']
    .map((id) => getAirlineGuideById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .filter((p) => p.id !== rawGuide.id && !regionalPeers.some((r) => r.id === p.id));
  const peerGuides = [...regionalPeers, ...priorityPeers].slice(0, 6).map((p) => ({
    raw: p,
    loc: getLocalizedAirlineGuide(p, lang),
    calcPath: getAirlineCalculatorPath(p)
  }));
  const priorityGuideLinks = ['flair', 'airtransat', 'westjet', 'suncountry']
    .map((id) => getAirlineGuideById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => ({
      raw: p,
      loc: getLocalizedAirlineGuide(p, lang)
    }));
  const personalSpec = PERSONAL_ITEM_SPEC_BY_ID[rawGuide.id];
  const is40Lb = /^40\s*lbs?/i.test(rawGuide.limits.checkedWeightLimit || '');
  const isAirAsia = rawGuide.id === 'airasia';
  const overweightTierLabel = isAirAsia
    ? isZh
      ? '超出已购 20 / 25 / 30 kg 档位（单件上限 70 lb / 32 kg）'
      : isFr
        ? 'Au-delà du palier prépayé 20 / 25 / 30 kg (max 70 lb / 32 kg)'
        : 'Exceeding prepaid 20 / 25 / 30 kg tier (max 70 lbs / 32 kg)'
    : isZh
      ? is40Lb
        ? '41–70 lb（19–32 kg）'
        : '51–70 lb（24–32 kg）'
      : isFr
        ? is40Lb
          ? '41–70 lb (19–32 kg)'
          : '51–70 lb (24–32 kg)'
        : is40Lb
          ? '41–70 lbs (19–32 kg)'
          : '51–70 lbs (24–32 kg)';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader
        activePath={canonicalCalcPath}
        rightAction={
          <div className="flex items-center gap-2">
            <a
              href={lPath(rawGuide.canonicalPath)}
              className="text-xs font-bold text-purple-700 hover:text-purple-900 px-3 py-1.5 rounded-xl border border-purple-200 hover:bg-purple-50 transition-colors"
            >
              {isZh ? `${guide.name} 指南` : isFr ? `Guide ${guide.name}` : `${guide.name} Guide`}
            </a>
            <button
              type="button"
              onClick={() => {
                if (onOpenTripBuilder) {
                  onOpenTripBuilder(rawGuide.name, 1, 1);
                } else {
                  window.location.href = lPath(
                    `/?action=new_trip&mode=PLANE&carrier=${encodeURIComponent(rawGuide.name)}`
                  );
                }
              }}
              className="h-9 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plane className="w-3.5 h-3.5" />
              <span>{isZh ? `按 ${guide.name} 打包` : isFr ? `Préparer (${guide.name})` : `Pack for ${guide.name}`}</span>
            </button>
          </div>
        }
      />

      {/* Hero Header */}
      <section className="w-full bg-gradient-to-b from-purple-50 via-white to-slate-50 border-b border-purple-100 py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <nav className="flex items-center gap-2 text-xs text-slate-500 flex-wrap" aria-label={isZh ? '面包屑导航' : isFr ? 'Fil d’Ariane' : 'Breadcrumb'}>
            <a href={lPath('/')} className="hover:text-purple-700 font-semibold">
              {isZh ? '首页' : isFr ? 'Accueil' : 'Home'}
            </a>
            <span>/</span>
            <a href={lPath('/airlines/')} className="hover:text-purple-700 font-semibold">
              {isZh ? '航空公司' : isFr ? 'Compagnies aériennes' : 'Airlines'}
            </a>
            <span>/</span>
            <a href={lPath(rawGuide.canonicalPath)} className="hover:text-purple-700 font-semibold">
              {guide.name}
            </a>
            <span>/</span>
            <span className="text-slate-800 font-bold">
              {isZh ? '费用计算器' : isFr ? 'Calculateur de frais' : 'Fee Calculator'}
            </span>
          </nav>

          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-3xl">{guide.flag}</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-black uppercase tracking-wider">
              <Calculator className="w-3.5 h-3.5 text-purple-600" />
              <span>
                {guide.countryLabel} ·{' '}
                {isZh
                  ? `核查于 ${guide.fees.lastVerified}`
                  : isFr
                    ? `Vérifié le ${guide.fees.lastVerified}`
                    : `Verified ${guide.fees.lastVerified}`}
              </span>
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {isZh
              ? `${guide.name} 行李费用计算器`
              : isFr
                ? `Calculateur de frais de bagages ${guide.name}`
                : `${guide.name} Baggage Fee Calculator`}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            {isZh
              ? `订票或前往机场前先估算 ${guide.name} 行李费用：第 1 件托运 ${fmt(guide.fees.firstCheckedFee)}（${firstBagContext}），第 2 件 ${fmt(guide.fees.secondCheckedFee)}，${guide.fees.carryOnFee === 0 ? '标准票价免费含随身行李' : `随身行李 ${fmt(guide.fees.carryOnFee)} 起`}，以及 ${overweightTierLabel} 超重费 +${fmt(guide.fees.overweightFee51to70lbs)}。`
              : isFr
                ? `Estimez vos frais ${guide.name} avant de réserver ou de passer à l’aéroport : 1er bagage enregistré ${fmt(guide.fees.firstCheckedFee)} — ${firstBagContext}, 2e bagage ${fmt(guide.fees.secondCheckedFee)}, ${guide.fees.carryOnFee === 0 ? 'cabine incluse sur tarifs standards' : `cabine dès ${fmt(guide.fees.carryOnFee)}`} et supplément excédent +${fmt(guide.fees.overweightFee51to70lbs)} pour ${overweightTierLabel}.`
                : `Calculate ${guide.name} bag costs before booking or heading to the airport: 1st checked bag ${fmt(guide.fees.firstCheckedFee)} — ${firstBagContext}; 2nd checked bag ${fmt(guide.fees.secondCheckedFee)}; ${guide.fees.carryOnFee === 0 ? 'standard carry-on included free' : `carry-on from ${fmt(guide.fees.carryOnFee)}`}; and +${fmt(guide.fees.overweightFee51to70lbs)} overweight fee for ${overweightTierLabel}.`}
          </p>
        </div>
      </section>

      <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 flex-1">
        {isArchived && (
          <section className="p-4 sm:p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-1.5">
            <div className="text-[11px] font-black uppercase tracking-wider text-amber-900">
              {isZh
                ? '已归档历史政策 · 航司已于 2026 年 5 月 2 日停止运营'
                : isFr
                  ? 'Politique historique archivée · Transporteur fermé le 2 mai 2026'
                  : 'Archived Historical Policy · Carrier Ceased Operations May 2, 2026'}
            </div>
            <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
              {isZh
                ? `Spirit Airlines 已于 2026 年 5 月 2 日停止航班运营。本计算器及其费率表仅作为历史参考保留，不计入 GateReady 的 ${ACTIVE_AIRLINE_COUNT} 家在飞航司。`
                : isFr
                  ? `Spirit Airlines a cessé ses vols le 2 mai 2026. Ce calculateur et ces barèmes sont conservés à titre de référence historique uniquement et sont exclus des ${ACTIVE_AIRLINE_COUNT} transporteurs actifs de GateReady.`
                  : `Spirit Airlines ceased flight operations on May 2, 2026. This calculator and its fee tables are retained strictly as an archived historical reference and are excluded from GateReady’s ${ACTIVE_AIRLINE_COUNT} active airline count.`}
            </p>
          </section>
        )}

        {/* Quick 4-Card Allowance & Baseline Fee Summary */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-4 rounded-2xl bg-white border border-purple-200 space-y-1">
            <div className="text-[10px] font-black uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
              <Luggage className="w-3.5 h-3.5" />
              <span>{isZh ? '第 1 件托运行李' : isFr ? '1er bagage enregistré' : '1st Checked Bag'}</span>
            </div>
            <div className="text-xl font-black text-slate-900">{fmt(guide.fees.firstCheckedFee)}</div>
            <div className="text-[11px] text-slate-500 leading-snug">{firstBagContext}</div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-purple-200 space-y-1">
            <div className="text-[10px] font-black uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
              <Luggage className="w-3.5 h-3.5" />
              <span>{isZh ? '第 2 件托运行李' : isFr ? '2e bagage enregistré' : '2nd Checked Bag'}</span>
            </div>
            <div className="text-xl font-black text-slate-900">{fmt(guide.fees.secondCheckedFee)}</div>
            <div className="text-[11px] text-slate-500 leading-snug">
              {guide.limits.checkedWeightLimit?.split(';')[0].split('；')[0] || (isZh ? '上限 50 lb（23 kg）' : isFr ? '50 lb (23 kg) max' : '50 lbs (23 kg) max')}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-purple-200 space-y-1">
            <div className="text-[10px] font-black uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" />
              <span>{isZh ? '随身与个人物品' : isFr ? 'Bagage de cabine' : 'Carry-On & Personal'}</span>
            </div>
            <div className={`text-xl font-black ${guide.fees.carryOnFee === 0 ? 'text-emerald-700' : 'text-amber-800'}`}>
              {guide.fees.carryOnFee === 0
                ? isZh
                  ? '免费 ($0)'
                  : isFr
                    ? '0 $ (inclus)'
                    : 'Free ($0)'
                : fmt(guide.fees.carryOnFee)}
            </div>
            <div className="text-[11px] text-slate-500 leading-snug">
              {personalSpec?.hasDimensions
                ? `${isZh ? '个人物品：' : isFr ? 'Perso :' : 'Personal:'} ${formatPersonalItemDims(personalSpec, 'IN', lang)} (${formatPersonalItemDims(personalSpec, 'CM', lang)})`
                : isZh
                  ? NO_AUDITED_DIMENSIONS_ZH
                  : isFr
                    ? NO_AUDITED_DIMENSIONS_FR
                    : NO_AUDITED_DIMENSIONS_EN}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-purple-200 space-y-1">
            <div className="text-[10px] font-black uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5" />
              <span>{isZh ? '超重附加费' : isFr ? 'Supplément surpoids' : 'Overweight Fee'}</span>
            </div>
            <div className="text-xl font-black text-rose-600">+{fmt(guide.fees.overweightFee51to70lbs)}</div>
            <div className="text-[11px] text-slate-500 leading-snug">{overweightTierLabel}</div>
          </div>
        </section>

        {/* Interactive Calculator Card preselected to this Airline */}
        <InteractiveBaggageCalculatorCard
          initialAirlineName={rawGuide.name}
          navigateOnAirlineChange={true}
          initialCheckedCount={1}
          initialCarryOnCount={1}
          onOpenTripBuilder={onOpenTripBuilder
            ? (carrier, checked, carryon) => onOpenTripBuilder(carrier, checked, carryon)
            : undefined}
        />

        {/* Fare Family Comparison Tables by Region */}
        {fareFamilies.length > 0 && (
          <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <h2 className="text-lg font-black text-slate-900">
                {isZh
                  ? `${guide.name} 各票价类型与航线区域费用表`
                  : isFr
                    ? `Frais ${guide.name} par famille tarifaire et région`
                    : `${guide.name} Baggage Fees by Fare Family & Route`}
              </h2>
              <div className="text-xs text-slate-600 inline-flex items-center flex-wrap gap-1.5">
                {guide.fees.officialBaggagePageUrl ? (
                  <a
                    href={guide.fees.officialBaggagePageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-purple-700 hover:underline inline-flex items-center gap-1"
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
            </div>

            <div className="space-y-4">
              {(regionalSections.length > 1
                ? regionalSections
                : [{ region: null, regionLabel: '', families: fareFamilies }]
              ).map((section, idx) => (
                <div key={idx} className="space-y-2">
                  {section.regionLabel && (
                    <div className="inline-block text-xs font-black uppercase tracking-wider text-purple-900 bg-purple-50 border border-purple-200 px-3 py-1 rounded-xl">
                      {section.regionLabel}
                    </div>
                  )}
                  <div className="overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                        <tr>
                          <th className="py-3 px-4">{isZh ? '票价类型' : isFr ? 'Famille tarifaire' : 'Fare Tier'}</th>
                          <th className="py-3 px-4">{isZh ? '随身行李' : isFr ? 'Cabine' : 'Carry-On'}</th>
                          <th className="py-3 px-4">{isZh ? '第 1 件托运' : isFr ? '1er bagage' : '1st Bag'}</th>
                          <th className="py-3 px-4">{isZh ? '第 2 件托运' : isFr ? '2e bagage' : '2nd Bag'}</th>
                          <th className="py-3 px-4">{isZh ? '说明' : isFr ? 'Notes' : 'Notes'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {section.families.map((fam) => (
                          <tr key={fam.id} className={fam.isDefault ? 'bg-purple-50/40' : ''}>
                            <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                              {fam.name}
                            </td>
                            <td className="py-3 px-4">
                              {fam.carryOnAllowed
                                ? fam.carryOnFee > 0
                                  ? fmt(fam.carryOnFee)
                                  : isZh
                                    ? '免费'
                                    : isFr
                                      ? 'Gratuit'
                                      : 'Free'
                                : fam.carryOnRestrictionNotice ||
                                  (isZh ? '仅限个人物品' : isFr ? 'Article personnel seulement' : 'Personal item only')}
                            </td>
                            <td className="py-3 px-4 font-bold">
                              {fam.includedCheckedBags >= 1
                                ? isZh
                                  ? '免费包含 ($0)'
                                  : isFr
                                    ? 'Inclus (0 $)'
                                    : 'Included ($0)'
                                : fmt(fam.firstCheckedFee)}
                            </td>
                            <td className="py-3 px-4 font-bold">
                              {fam.includedCheckedBags >= 2
                                ? isZh
                                  ? '免费包含 ($0)'
                                  : isFr
                                    ? 'Inclus (0 $)'
                                    : 'Included ($0)'
                                : fmt(fam.secondCheckedFee)}
                            </td>
                            <td className="py-3 px-4 text-[11px] text-slate-500 max-w-xs">{fam.fareNote}</td>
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

        {/* Per-Airline FAQs synced with JSON-LD FAQPage */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <HelpCircle className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-black text-slate-900">
              {isZh
                ? `常见问题 — ${guide.name} 行李规定与收费`
                : isFr
                  ? `FAQ — Frais et franchises de bagages ${guide.name}`
                  : `${guide.name} Baggage Fee FAQs`}
            </h2>
          </div>
          <div className="space-y-3 text-xs">
            {airlineFaqs.map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <h3 className="font-bold text-slate-900">{item.question}</h3>
                <p className="text-slate-600 leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Cross-Links: Full Guide + Regional Peer Calculators + Tools */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h2 className="text-lg font-black text-slate-900">
              {isZh ? '相关计算器与实用工具' : isFr ? 'Guides et calculateurs connexes' : 'Related Calculators & Tools'}
            </h2>
            <a
              href={lPath(rawGuide.canonicalPath)}
              className="text-xs font-bold text-purple-700 hover:underline inline-flex items-center gap-1"
            >
              <span>{isZh ? `查看 ${guide.name} 完整行李指南` : isFr ? `Lire le guide complet ${guide.name}` : `Full ${guide.name} Baggage Guide`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {peerGuides.map((peer) => (
              <a
                key={peer.raw.id}
                href={lPath(peer.calcPath)}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1"
              >
                <div className="font-bold text-slate-900">
                  {peer.loc.flag} {isZh ? `${peer.loc.name} 费用计算器 →` : isFr ? `Calculateur ${peer.loc.name} →` : `${peer.loc.name} Fee Calculator →`}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isZh ? '第 1 件托运：' : isFr ? '1er bagage :' : '1st checked:'}{' '}
                  {isZh
                    ? formatAirlineFeeZh(peer.loc.fees.firstCheckedFee, peer.loc.fees.currencySymbol, peer.loc.fees.currency)
                    : isFr
                      ? formatAirlineFeeFr(peer.loc.fees.firstCheckedFee, peer.loc.fees.currencySymbol, peer.loc.fees.currency)
                      : formatAirlineFee(peer.loc.fees.firstCheckedFee, peer.loc.fees.currencySymbol, peer.loc.fees.currency)}
                </div>
              </a>
            ))}

            <a
              href={lPath('/personal-item-checker/')}
              className="p-3.5 rounded-2xl bg-purple-50/70 hover:bg-purple-100/70 border border-purple-200 transition-colors block space-y-1"
            >
              <div className="font-bold text-purple-900">
                {isZh ? '座椅下方个人物品检查器 →' : isFr ? 'Vérificateur d’article personnel →' : 'Personal-Item Size Checker →'}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh
                  ? `核查 ${ACTIVE_AIRLINE_COUNT} 家在飞航司（+${ARCHIVED_AIRLINE_COUNT} 条归档）座椅下包袋是否合规`
                  : isFr
                    ? `Testez votre sac sur ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)`
                    : `Check underseat bag fit across ${ACTIVE_AIRLINE_COUNT} active (+${ARCHIVED_AIRLINE_COUNT} archived) airlines`}
              </div>
            </a>

            <a
              href={lPath('/baggage-fee-calculator/')}
              className="p-3.5 rounded-2xl bg-purple-50/70 hover:bg-purple-100/70 border border-purple-200 transition-colors block space-y-1"
            >
              <div className="font-bold text-purple-900">
                {isZh ? `对比全部 ${TOTAL_AIRLINE_POLICY_ENTRIES} 条航司费率 →` : isFr ? `Comparer les ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches aériennes →` : `Compare All ${TOTAL_AIRLINE_POLICY_ENTRIES} Policy Entries →`}
              </div>
              <div className="text-[11px] text-slate-600">
                {isZh
                  ? `完整费率表（${ACTIVE_AIRLINE_COUNT} 家在飞 + ${ARCHIVED_AIRLINE_COUNT} 条归档）`
                  : isFr
                    ? `Tableau complet (${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée)`
                    : `Full fee table (${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived)`}
              </div>
            </a>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100 text-xs font-bold text-purple-700">
            <a href={lPath('/carry-on-checker/')} className="hover:underline">
              {isZh ? '随身行李检查器 →' : isFr ? 'Vérificateur cabine →' : 'Carry-On Checker →'}
            </a>
            <a href={lPath('/tsa-liquids-checker/')} className="hover:underline">
              {isZh ? 'TSA / CATSA 液体规范 →' : isFr ? 'Liquides TSA / ACSTA →' : 'TSA 3-1-1 Liquids →'}
            </a>
            <a href={lPath('/packing-list-7-day/')} className="hover:underline">
              {isZh ? '7 天随身打包清单 →' : isFr ? 'Liste bagage 7 jours →' : '7-Day Packing Checklist →'}
            </a>
            <a href={lPath('/tare-weight/')} className="hover:underline">
              {isZh ? '空箱皮重指南 →' : isFr ? 'Poids à vide (tare) →' : 'Tare Weight Guide →'}
            </a>
            <a href={lPath('/cabin-intel/')} className="hover:underline">
              {isZh ? '机型客舱情报 →' : isFr ? 'Coffres par avion →' : 'Aircraft Cabin Intel →'}
            </a>
            <a href={lPath('/pricing/')} className="hover:underline">
              {isZh ? '会员方案与同步 →' : isFr ? 'Forfaits GateReady →' : 'Plans & Sync →'}
            </a>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-purple-800">
              {isZh
                ? '热门航空公司行李指南'
                : isFr
                  ? 'Guides prioritaires — Franchises et frais complets'
                  : 'Popular Airline Baggage Guides'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              {priorityGuideLinks.map((pg) => (
                <a
                  key={pg.raw.id}
                  href={lPath(pg.raw.canonicalPath)}
                  className="p-3 rounded-xl bg-purple-50/60 hover:bg-purple-100/70 border border-purple-200 transition-colors block"
                >
                  <div className="font-bold text-slate-900">
                    {pg.loc.flag} {isZh ? `${pg.loc.name} 指南 →` : isFr ? `Guide ${pg.loc.name} →` : `${pg.loc.name} Guide →`}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {isZh ? '尺寸、票价档与常见问题' : isFr ? 'Dimensions, tarifs et FAQ' : 'Dimensions, fare tiers & FAQs'}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            {isZh
              ? `估算结果源自 ${guide.name} 公布的行李收费表（核查日期：${guide.fees.lastVerified}）。实际收费会因航线、购票渠道与会员等级有所差异 — 订票前请向航司确认。`
              : isFr
                ? `Estimations issues des barèmes publiés ${guide.name} (vérifié le ${guide.fees.lastVerified}). Les tarifs réels dépendent de la liaison, de la date d’achat et de votre statut — confirmez au moment de réserver.`
                : `Estimates derived from published ${guide.name} baggage tables (verified ${guide.fees.lastVerified}). Actual fees vary by route, booking channel, and loyalty tier — confirm with carrier at booking.`}
          </span>
        </div>

        <div className="pt-2 flex items-center justify-between flex-wrap gap-3 text-xs font-bold">
          <a href={lPath(rawGuide.canonicalPath)} className="text-purple-700 hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isZh ? `返回 ${guide.name} 指南` : isFr ? `Retour au guide ${guide.name}` : `Back to ${guide.name} Guide`}</span>
          </a>
          <a href={lPath('/airlines/')} className="text-slate-600 hover:text-purple-700 underline">
            {isZh ? '浏览全部航司目录 →' : isFr ? 'Répertoire complet des compagnies →' : 'All Airline Directories →'}
          </a>
        </div>
      </main>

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
              <a href={lPath('/carry-on-checker/')} className="hover:text-purple-300">{isZh ? '随身检查器' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}</a>
              <a href={lPath('/tsa-liquids-checker/')} className="hover:text-purple-300">{isZh ? 'TSA 液体规范' : isFr ? 'Liquides TSA' : 'TSA Liquids'}</a>
              <a href={lPath('/pricing/')} className="hover:text-purple-300">{isZh ? '会员方案' : isFr ? 'Tarifs' : 'Pricing'}</a>
              <a href={lPath('/faq/')} className="hover:text-purple-300">{isZh ? '常见问题' : 'FAQ'}</a>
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
