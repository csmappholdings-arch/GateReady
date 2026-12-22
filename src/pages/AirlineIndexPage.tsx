import React, { useState, useMemo, useEffect } from 'react';
import {
  AIRLINE_GUIDES,
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  AUDITED_PERSONAL_DIM_COUNT,
  UNVERIFIED_PERSONAL_DIM_COUNT,
  getBaselineFirstBagContext,
  isArchivedAirlineGuide
} from '../data/airlineGuidesData';
import { getAirlineAuditProfile } from '../data/airlineAuditMetadata';
import {
  Plane,
  Search,
  Scale,
  Luggage,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { SocialLinks } from '../components/SocialLinks';
import { PublicHeader } from '../components/PublicHeader';
import { applySeoHead } from './PageLayout';
import { useLanguage, LanguageSwitcher } from '../i18n/LanguageContext';
import { getPageMetaForLang } from '../i18n/pagesFr';
import { formatAirlineFeeFr, getLocalizedAirlineGuide } from '../i18n/airlinesFr';
import { formatAirlineFeeZh } from '../i18n/airlinesZh';

export const AirlineIndexPage: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | 'Canada' | 'USA' | 'Europe' | 'Asia' | 'Latin America' | 'Africa'>('ALL');

  useEffect(() => {
    const meta = getPageMetaForLang('/airlines', lang);
    if (meta) {
      applySeoHead(meta, lang);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [lang]);

  const filteredAirlines = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return AIRLINE_GUIDES.map((raw) => ({
      raw,
      localized: getLocalizedAirlineGuide(raw, lang)
    })).filter(({ raw, localized }) => {
      const matchesSearch =
        !q ||
        raw.name.toLowerCase().includes(q) ||
        raw.countryLabel.toLowerCase().includes(q) ||
        localized.countryLabel.toLowerCase().includes(q) ||
        raw.slug.includes(q);
      const matchesRegion = selectedRegion === 'ALL' || raw.region === selectedRegion;
      return matchesSearch && matchesRegion;
    });
  }, [searchQuery, selectedRegion, lang]);

  const getRegionLabel = (r: 'ALL' | 'Canada' | 'USA' | 'Europe' | 'Asia' | 'Latin America' | 'Africa') => {
    if (isZh) {
      switch (r) {
        case 'ALL':
          return `全部 ${TOTAL_AIRLINE_POLICY_ENTRIES} 条（${ACTIVE_AIRLINE_COUNT} 家在飞 · ${ARCHIVED_AIRLINE_COUNT} 条归档）`;
        case 'Canada':
          return '加拿大';
        case 'USA':
          return '美国';
        case 'Europe':
          return '欧洲';
        case 'Asia':
          return '亚洲与中东';
        case 'Latin America':
          return '拉丁美洲';
        case 'Africa':
          return '非洲';
      }
    }
    if (!isFr) {
      return r === 'ALL'
        ? `All ${TOTAL_AIRLINE_POLICY_ENTRIES} (${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived)`
        : r === 'Asia'
          ? 'Asia & Middle East'
          : r;
    }
    switch (r) {
      case 'ALL':
        return `Toutes (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)`;
      case 'Canada':
        return 'Canada';
      case 'USA':
        return 'États-Unis';
      case 'Europe':
        return 'Europe';
      case 'Asia':
        return 'Asie et Moyen-Orient';
      case 'Latin America':
        return 'Amérique latine';
      case 'Africa':
        return 'Afrique';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader
        activePath="/airlines/"
        rightAction={
          <a
            href={lPath('/baggage-fee-calculator/')}
            className="text-xs font-bold text-purple-700 hover:text-purple-900 px-3 py-1.5 rounded-xl border border-purple-200 hover:bg-purple-50 transition-colors"
          >
            {isZh ? '行李费用计算器' : isFr ? 'Calculateur de frais' : 'Fee Calculator'}
          </a>
        }
      />

      {/* Directory Hero */}
      <section className="w-full bg-gradient-to-b from-purple-50 via-white to-slate-50 border-b border-purple-100 py-10 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-black uppercase tracking-wider">
            <Plane className="w-3.5 h-3.5 text-purple-600" />
            <span>
              {isZh
                ? `官方行李数据库 · ${ACTIVE_AIRLINE_COUNT} 家在飞航司（+${ARCHIVED_AIRLINE_COUNT} 条归档指南）`
                : isFr
                  ? `Base de données · ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé)`
                  : `Official Allowance Database · ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide)`}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            {isZh
              ? '各国航空公司行李额度与收费指南'
              : isFr
                ? 'Guides des franchises et frais de bagages par compagnie'
                : 'Airline Baggage Allowance & Fee Guides'}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isZh
              ? '覆盖北美、欧洲、亚太、拉丁美洲及非洲航司公布的随身行李尺寸、重量上限与托运收费表。'
              : isFr
                ? 'Dimensions publiées en cabine, plafonds de poids et tableaux de frais de bagages enregistrés en Amérique du Nord, en Europe, en Asie, en Amérique latine et en Afrique.'
                : 'Published carry-on dimensions, weight limits, and checked baggage fee tables across North America, Europe, Asia, Latin America, and Africa.'}
          </p>

          {/* Search and Filter Controls */}
          <div className="pt-4 max-w-xl mx-auto space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={
                  isZh
                    ? '搜索航空公司（如 Air Canada、WestJet、Delta、Ryanair）...'
                    : isFr
                      ? 'Rechercher une compagnie (ex. Air Canada, WestJet, Delta, Ryanair)...'
                      : 'Search by airline (e.g. Air Canada, WestJet, Delta, Ryanair)...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-4 text-xs font-semibold rounded-2xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-xs focus:outline-hidden focus:border-purple-600 dark:focus:border-purple-400"
              />
            </div>

            {/* Region Filter Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
              {(['ALL', 'Canada', 'USA', 'Europe', 'Asia', 'Latin America', 'Africa'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setSelectedRegion(r)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    selectedRegion === r
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-purple-300 hover:text-purple-700'
                  }`}
                >
                  {getRegionLabel(r)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Directory Grid */}
      <main className="w-full max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* Direct-Answer Summary */}
        <section className="p-5 sm:p-6 rounded-3xl bg-white border border-purple-200 shadow-xs mb-8 space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-purple-700">
            {isZh
              ? `${TOTAL_AIRLINE_POLICY_ENTRIES} 条航司政策条目（${ACTIVE_AIRLINE_COUNT} 家在飞 · ${ARCHIVED_AIRLINE_COUNT} 条归档）· 截至 2026 年 12 月 18 日核查`
              : isFr
                ? `${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée) · Audits jusqu’au 18 décembre 2026`
                : `${TOTAL_AIRLINE_POLICY_ENTRIES} Policy Entries (${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived) · Audited through December 18, 2026`}
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {isZh
              ? `GateReady 共收录 ${TOTAL_AIRLINE_POLICY_ENTRIES} 条航司行李政策条目，覆盖 ${ACTIVE_AIRLINE_COUNT} 家在飞航空公司及 ${ARCHIVED_AIRLINE_COUNT} 条历史归档指南（Spirit Airlines，已于 2026 年 5 月 2 日停飞），分布于加拿大（5 家）、美国（10 家在飞 + 1 条归档）、欧洲（22 家）、亚太与中东（31 家）、拉丁美洲（4 家）和非洲（3 家）。绝大多数美国和加拿大主流传统航司不设严格数字随身限重（只要您能独立将行李举放入头顶行李架），而欧洲、亚太、拉美及非洲航司普遍执行 11 至 26.4 lb（5–12 kg）随身限重；Basic、UltraBasic 或 Light 基础票通常仅允许免费携带 1 件个人物品（其中 ${AUDITED_PERSONAL_DIM_COUNT} 家航司公布了已核查的 长 × 宽 × 高 尺寸，${UNVERIFIED_PERSONAL_DIM_COUNT} 家未公布固定测量框尺寸 — 明确标注而不凭空编造）。数据已核查至 2026 年 12 月 18 日，出行前请务必向承运航司二次确认。`
              : isFr
                ? `GateReady indexe ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes couvrant ${ACTIVE_AIRLINE_COUNT} transporteurs actifs, ainsi qu’un guide historique archivé (Spirit Airlines, qui a cessé ses vols le 2 mai 2026), réparties entre Canada (5), États-Unis (10 actifs + 1 archivé), Europe (22), Asie-Pacifique et Moyen-Orient (31), Amérique latine (4) et Afrique (3). La majorité des transporteurs classiques canadiens et américains n’imposent aucune limite numérique stricte en cabine tant que vous pouvez soulever le sac seul, tandis que les transporteurs d’Europe, d’Asie-Pacifique, d’Amérique latine et d’Afrique appliquent des plafonds de 11 à 26,4 lb (5–12 kg) et les tarifs Base / UltraBasic / Light se limitent souvent à un article personnel gratuit (${AUDITED_PERSONAL_DIM_COUNT} fiches publient des dimensions L × l × H précises et ${UNVERIFIED_PERSONAL_DIM_COUNT} n’en publient pas — signalé clairement sans rien inventer). Audité jusqu’au 18 décembre 2026 — confirmez toujours auprès de votre compagnie avant le départ.`
                : `GateReady indexes ${TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries covering ${ACTIVE_AIRLINE_COUNT} active carriers, plus one archived historical airline guide (Spirit Airlines, which ceased flight operations May 2, 2026), across Canada (5), the United States (10 active + 1 archived), Europe (22), Asia-Pacific & the Middle East (31), Latin America (4), and Africa (3). Most US and Canadian legacy airlines allow carry-on bags with no strict numeric weight limit as long as you can lift them overhead unassisted, whereas European, Asia-Pacific, Latin American, and African carriers enforce 11 to 26.4 lb (5–12 kg) cabin caps and Basic, UltraBasic, or Light fares often restrict travelers to a free personal item only (${AUDITED_PERSONAL_DIM_COUNT} airlines publish verified L × W × H boxes while ${UNVERIFIED_PERSONAL_DIM_COUNT} omit box dimensions—flagged clearly rather than invented). Audited through December 18, 2026—always confirm with your airline before departure.`}
          </p>
        </section>

        <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-700">
            {isZh
              ? `当前显示 ${filteredAirlines.length} / ${TOTAL_AIRLINE_POLICY_ENTRIES} 条航司政策（${ACTIVE_AIRLINE_COUNT} 家在飞 · ${ARCHIVED_AIRLINE_COUNT} 条归档）`
              : isFr
                ? `Affichage de ${filteredAirlines.length} sur ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)`
                : `Showing ${filteredAirlines.length} of ${TOTAL_AIRLINE_POLICY_ENTRIES} Policy Entries (${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived)`}
          </h2>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isZh ? '官方公布费率表' : isFr ? 'Barèmes publiés' : 'Published Tables'}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAirlines.map(({ raw, localized: item }) => {
            const hasNoCap = (raw.limits.carryOnWeightLimit || '').toLowerCase().includes('no');
            const isArchived = isArchivedAirlineGuide(raw);
            const audit = getAirlineAuditProfile(raw);
            return (
              <article
                key={item.id}
                className={`p-5 rounded-3xl border shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                  isArchived
                    ? 'bg-amber-50/40 border-amber-200 hover:border-amber-300'
                    : 'bg-white border-purple-100 hover:border-purple-300'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{item.flag}</span>
                      <div>
                        <h3 className="text-base font-black text-slate-900 leading-tight flex flex-wrap items-center gap-1.5">
                          <span>{item.name}</span>
                          {isArchived && (
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                              {isZh ? '已归档' : isFr ? 'Archivé' : 'Archived'}
                            </span>
                          )}
                        </h3>
                        <span className="text-[11px] font-semibold text-purple-700">
                          {item.countryLabel}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                      {isZh || isFr ? getRegionLabel(item.region) : item.region}
                    </span>
                  </div>

                  {/* Carry-on and Checked Summary */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-slate-500 flex items-center gap-1 shrink-0">
                        <Luggage className="w-3.5 h-3.5 text-purple-600" />
                        <span>{isZh ? '随身行李：' : isFr ? 'Cabine :' : 'Carry-On:'}</span>
                      </span>
                      <span className="font-bold text-slate-800 text-right truncate">
                        {item.limits.carryOnLimit.split('（')[0].split('(')[0].trim()}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <span className="text-slate-500 flex items-center gap-1 shrink-0">
                        <Scale className="w-3.5 h-3.5 text-purple-600" />
                        <span>{isZh ? '随身限重：' : isFr ? 'Plafond cabine :' : 'Carry-On Cap:'}</span>
                      </span>
                      <span className={`font-bold text-right text-[11px] ${
                        hasNoCap
                          ? 'text-emerald-700'
                          : 'text-purple-900'
                      }`}>
                        {item.limits.carryOnWeightLimit
                          ? (item.limits.carryOnWeightLimit.includes('（')
                              ? item.limits.carryOnWeightLimit.split('（')[0].trim()
                              : item.limits.carryOnWeightLimit.includes('(')
                                ? item.limits.carryOnWeightLimit.split('(')[0].trim()
                                : item.limits.carryOnWeightLimit.split(';')[0].split('；')[0].trim())
                          : isZh
                            ? '适用航司规定'
                            : isFr
                              ? 'Règle applicable'
                              : 'Rule applies'}
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-slate-500 shrink-0">
                          {isZh ? '第 1 件托运：' : isFr ? '1er bagage enregistré :' : '1st Checked Bag:'}
                        </span>
                        <span className="font-black text-purple-700 text-right">
                          {isZh
                            ? item.fees.firstCheckedFee === 0
                              ? '免费 ($0)'
                              : formatAirlineFeeZh(item.fees.firstCheckedFee, item.fees.currencySymbol, item.fees.currency)
                            : isFr
                              ? item.fees.firstCheckedFee === 0
                                ? 'GRATUIT (0 $)'
                                : formatAirlineFeeFr(item.fees.firstCheckedFee, item.fees.currencySymbol, item.fees.currency)
                              : item.fees.firstCheckedFee === 0
                                ? 'FREE ($0)'
                                : item.fees.currencySymbol.includes(item.fees.currency)
                                  ? `${item.fees.currencySymbol}${item.fees.firstCheckedFee}`
                                  : `${item.fees.currencySymbol}${item.fees.firstCheckedFee} ${item.fees.currency}`}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 text-right leading-snug">
                        {getBaselineFirstBagContext(item.id, lang)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Link */}
                <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/70">
                      {isZh
                        ? `核查于 ${item.fees.lastVerified}`
                        : isFr
                          ? `Vérifié le ${item.fees.lastVerified}`
                          : `Verified ${item.fees.lastVerified}`}
                    </span>
                    {!audit.hasPublishedPersonalDims && !isArchived && (
                      <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/70">
                        {isZh ? '座椅下：请向航司核实' : isFr ? 'Sous-siège : voir compagnie' : 'Underseat: Verify Box'}
                      </span>
                    )}
                    {audit.pricingModel === 'DYNAMIC_ULCC' && (
                      <span className="text-[10px] font-semibold text-purple-800 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200/70">
                        {isZh ? '动态收费' : isFr ? 'Tarif dynamique' : 'Dynamic Fees'}
                      </span>
                    )}
                  </div>
                  <a
                    href={lPath(item.canonicalPath)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-purple-600 hover:text-purple-800 group ml-auto"
                  >
                    <span>{isZh ? '查看指南' : isFr ? 'Voir le guide' : 'View Guide'}</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Informative Hub Footer */}
        <section className="mt-12 p-6 sm:p-8 rounded-3xl bg-white border border-purple-100 text-xs text-slate-600 space-y-4">
          <h2 className="text-base font-black text-slate-900">
            {isZh
              ? `关于 GateReady 行李目录（${ACTIVE_AIRLINE_COUNT} 家在飞航司 · ${ARCHIVED_AIRLINE_COUNT} 条归档指南）`
              : isFr
                ? `À propos du répertoire GateReady (${ACTIVE_AIRLINE_COUNT} compagnies actives · ${ARCHIVED_AIRLINE_COUNT} guide archivé)`
                : `About the GateReady Allowance Directory (${ACTIVE_AIRLINE_COUNT} Active Airlines · ${ARCHIVED_AIRLINE_COUNT} Archived Guide)`}
          </h2>
          <p className="leading-relaxed">
            {isZh
              ? '每家航空公司在登机口都会执行各自的行李测量框尺寸与限重规定。GateReady 持续收录北美、欧洲、亚太、拉丁美洲与非洲航司公布的官方标准，所有数据均直接对照航空公司官方收费表核实。'
              : isFr
                ? 'Chaque compagnie aérienne impose ses propres gabarits de dimensionnement et limites de poids à la porte d’embarquement. GateReady répertorie les limites publiées en Amérique du Nord, en Europe, en Asie-Pacifique, en Amérique latine et en Afrique, vérifiées directement d’après les barèmes officiels des transporteurs.'
                : 'Airlines enforce different sizer dimensions and weight allowances at every departure gate. GateReady actively tracks published limits across North America, Europe, Asia-Pacific, Latin America, and Africa. All figures are verified directly from published airline fee schedules.'}
          </p>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-bold">
            <a href={lPath('/baggage-fee-calculator/')} className="text-purple-600 hover:underline">
              {isZh ? '→ 互动行李费用计算器' : isFr ? '→ Calculateur interactif de frais de bagages' : '→ Interactive Baggage Fee Calculator'}
            </a>
            <a href={lPath('/carry-on-checker/')} className="text-purple-600 hover:underline">
              {isZh ? '→ 随身行李尺寸与限重检查器' : isFr ? '→ Vérificateur de gabarit et poids cabine' : '→ Carry-On Size & Weight Checker'}
            </a>
            <a href={lPath('/personal-item-checker/')} className="text-purple-600 hover:underline">
              {isZh ? '→ 座椅下方个人物品尺寸检查器' : isFr ? '→ Vérificateur article personnel sous le siège' : '→ Personal-Item Size Checker'}
            </a>
            <a href={lPath('/tsa-liquids-checker/')} className="text-purple-600 hover:underline">
              {isZh ? '→ TSA / CATSA 3-1-1 液体检查器' : isFr ? '→ Vérificateur de liquides 3-1-1 TSA / ACSTA' : '→ TSA 3-1-1 Liquids Checker'}
            </a>
            <a href={lPath('/packing-list-7-day/')} className="text-purple-600 hover:underline">
              {isZh ? '→ 7 天随身行李打包清单' : isFr ? '→ Liste de bagages cabine 7 jours' : '→ 7-Day Carry-On Packing List'}
            </a>
            <a href={lPath('/tare-weight/')} className="text-purple-600 hover:underline">
              {isZh ? '→ 行李箱空箱自重（皮重）说明' : isFr ? '→ Guide du poids à vide (tare)' : '→ Suitcase Tare Weight Explainer'}
            </a>
            <a href={lPath('/cabin-intel/')} className="text-purple-600 hover:underline">
              {isZh ? '→ 机型客舱与头顶行李架尺寸' : isFr ? '→ Dimensions des coffres avion' : '→ Aircraft Cabin Intel'}
            </a>
            <a href={lPath('/pricing/')} className="text-purple-600 hover:underline">
              {isZh ? '→ GateReady 方案与云端同步' : isFr ? '→ Forfaits et synchronisation GateReady' : '→ GateReady Plans & Sync'}
            </a>
            <a href={lPath('/entry-requirements/')} className="text-purple-600 hover:underline">
              {isZh ? '→ 国际入境签证与护照规则' : isFr ? '→ Exigences d’entrée et passeport' : '→ International Travel Entry Rules'}
            </a>
          </div>
        </section>
      </main>

      {/* Global Footer */}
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
              <a href={lPath('/tsa-liquids-checker/')} className="hover:text-purple-300">{isZh ? 'TSA 液体规范' : isFr ? 'Liquides TSA' : 'TSA Liquids'}</a>
              <a href={lPath('/carry-on-checker/')} className="hover:text-purple-300">{isZh ? '随身检查器' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}</a>
              <a href={lPath('/personal-item-checker/')} className="hover:text-purple-300">{isZh ? '个人物品检查' : isFr ? 'Article personnel' : 'Personal-Item Checker'}</a>
              <a href={lPath('/packing-list-7-day/')} className="hover:underline hover:text-purple-300">{isZh ? '7 天清单' : isFr ? 'Liste 7 jours' : '7-Day Packing'}</a>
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
