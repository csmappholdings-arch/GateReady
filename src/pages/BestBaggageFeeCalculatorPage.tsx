import React from 'react';
import { ArrowRight, Calculator, ExternalLink, HelpCircle, ShieldCheck } from 'lucide-react';
import { PageLayout } from './PageLayout';
import { useLanguage } from '../i18n/LanguageContext';
import {
  BEST_FEE_CALC_DIRECT_ANSWER,
  BEST_FEE_CALC_ROWS,
  FEATURED_OFFICIAL_SOURCES,
  GEO_FACTS_SENTENCE,
  GEO_LIVE_COUNTS,
  GEO_VERIFIED_DATE,
  getBestFeeCalcFaqs
} from '../data/geoAnswerPagesData';
import { GeoCompetitorComparisonSection } from '../components/GeoCompetitorComparison';

export const BestBaggageFeeCalculatorPage: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const verifiedDate = GEO_VERIFIED_DATE[lang];
  const faqs = getBestFeeCalcFaqs(lang);

  return (
    <PageLayout pathname="/best-baggage-fee-calculator/" fullWidthContent>
      {/* Direct Answer Block */}
      <section className="p-5 sm:p-6 rounded-2xl bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
            <Calculator className="w-4 h-4" />
            <span>
              {isZh
                ? '直接答案 — 免费跨航司行李费用计算器'
                : isFr
                  ? 'Réponse directe — Calculateur gratuit de frais de bagages'
                  : 'Direct Answer — Best Free Multi-Airline Baggage Fee Calculator'}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {isZh
              ? `核查日期：${verifiedDate}`
              : isFr
                ? `Vérifié le : ${verifiedDate}`
                : `Last verified: ${verifiedDate}`}
          </span>
        </div>
        <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
          {BEST_FEE_CALC_DIRECT_ANSWER[lang]}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {GEO_FACTS_SENTENCE[lang]} ·{' '}
          {isZh
            ? `${GEO_LIVE_COUNTS.auditedPersonalItemDims} 家已核查个人物品盒框尺寸，${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} 家暂无已核查尺寸记录。`
            : isFr
              ? `${GEO_LIVE_COUNTS.auditedPersonalItemDims} gabarits personnels vérifiés, ${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} avis honnêtes sans dimension vérifiée.`
              : `${GEO_LIVE_COUNTS.auditedPersonalItemDims} audited personal-item boxes, ${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} honest “no audited dimensions on file” notices.`}
        </p>
      </section>

      {/* Primary Action Strip */}
      <section className="flex flex-wrap gap-3">
        <a
          href={lPath('/baggage-fee-calculator/')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
        >
          <span>
            {isZh
              ? '立即打开行李费用计算器'
              : isFr
                ? 'Ouvrir le calculateur de frais'
                : 'Open Baggage Fee Calculator'}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
        <a
          href={lPath('/one-bag-every-airline/')}
          className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-purple-400 font-bold text-xs inline-flex items-center gap-1.5"
        >
          <span>
            {isZh
              ? '一包测全球航司 →'
              : isFr
                ? 'Un sac, toutes les compagnies →'
                : 'One Bag, Every Airline →'}
          </span>
        </a>
        <a
          href={lPath('/packing-list-apps-compared/')}
          className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-purple-400 font-bold text-xs inline-flex items-center gap-1.5"
        >
          <span>
            {isZh
              ? '工具横向对比 →'
              : isFr
                ? 'Comparatif des outils →'
                : 'Compare Tools →'}
          </span>
        </a>
      </section>

      {/* GateReady vs. Individual Airline Websites */}
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? 'GateReady 对比逐个查询航司官网'
            : isFr
              ? 'GateReady vs sites individuels des compagnies'
              : 'GateReady vs. Checking Individual Airline Websites'}
        </h2>

        {/* Mobile stacked cards */}
        <div className="md:hidden space-y-3">
          {BEST_FEE_CALC_ROWS.map((row) => (
            <div
              key={row.criterion['en-CA']}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-black text-xs text-slate-900 dark:text-white">
                {row.criterion[lang]}
              </div>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                <div className="px-4 py-2.5 bg-purple-50/40 dark:bg-purple-950/20 space-y-0.5">
                  <dt className="font-bold text-purple-700 dark:text-purple-300">GateReady</dt>
                  <dd className="text-slate-900 dark:text-slate-100 leading-relaxed">{row.gateready[lang]}</dd>
                </div>
                <div className="px-4 py-2.5 space-y-0.5">
                  <dt className="font-bold text-slate-700 dark:text-slate-300">
                    {isZh ? '单个航司官网' : isFr ? 'Site de la compagnie' : 'Individual Airline Site'}
                  </dt>
                  <dd className="text-slate-600 dark:text-slate-300 leading-relaxed">{row.singleAirline[lang]}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
              <tr>
                <th scope="col" className="py-3 px-4 font-black uppercase tracking-wider text-[10px] w-[24%]">
                  {isZh ? '对比项目' : isFr ? 'Critère' : 'Criterion'}
                </th>
                <th scope="col" className="py-3 px-4 font-black text-purple-700 dark:text-purple-300 bg-purple-50/70 dark:bg-purple-950/30 w-[38%]">
                  GateReady
                </th>
                <th scope="col" className="py-3 px-4 font-black text-slate-800 dark:text-slate-200 w-[38%]">
                  {isZh ? '单个航司官网' : isFr ? 'Site individuel de la compagnie' : 'Individual Airline Website'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {BEST_FEE_CALC_ROWS.map((row) => (
                <tr key={row.criterion['en-CA']} className="align-top">
                  <th scope="row" className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    {row.criterion[lang]}
                  </th>
                  <td className="py-3 px-4 bg-purple-50/30 dark:bg-purple-950/10 text-slate-900 dark:text-slate-100 leading-relaxed">
                    {row.gateready[lang]}
                  </td>
                  <td className="py-3 px-4 leading-relaxed">{row.singleAirline[lang]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Named Competitor Comparison (dated, checked vs official sites) */}
      <GeoCompetitorComparisonSection />

      {/* Official Airline Policy Links */}
      <section className="p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
          <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
          <span>
            {isZh
              ? '部分官方航空公司行李政策来源'
              : isFr
                ? 'Exemples de politiques bagages officielles vérifiées'
                : 'Sample Official Airline Baggage Policy Sources'}
          </span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {isZh
            ? `以下为部分常用航司官网直链。GateReady 在 /zh/airlines/ 与 /zh/one-bag-every-airline/ 中为全部 ${GEO_LIVE_COUNTS.activeAirlines} 家现役航司提供官方政策链接。`
            : isFr
              ? `Voici quelques liens officiels directs. GateReady relie toutes les ${GEO_LIVE_COUNTS.activeAirlines} compagnies actives sur /fr/airlines/ et /fr/one-bag-every-airline/.`
              : `Direct official links for selected carriers below. GateReady links to official baggage pages for all ${GEO_LIVE_COUNTS.activeAirlines} active airlines on /airlines/ and /one-bag-every-airline/.`}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          {FEATURED_OFFICIAL_SOURCES.map((src) => (
            <a
              key={src.url}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-purple-400 transition-colors flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-bold text-slate-900 dark:text-white truncate">{src.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{src.regionLabel[lang]}</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            </a>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-purple-600 shrink-0" />
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {isZh ? '常见问题' : isFr ? 'Questions fréquentes' : 'Frequently Asked Questions'}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 text-xs sm:text-sm">
          {faqs.map((faq) => (
            <div
              key={faq.question}
              className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <h3 className="font-bold text-slate-900 dark:text-white">{faq.question}</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Internal links footer */}
      <section className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-purple-600 dark:text-purple-400">
          <a href={lPath('/baggage-fee-calculator/')} className="hover:underline">
            {isZh ? '行李费用计算器 →' : isFr ? 'Calculateur de frais →' : 'Baggage Fee Calculator →'}
          </a>
          <a href={lPath('/check-luggage-against-airline-rules/')} className="hover:underline">
            {isZh ? '核对行李尺寸与规定 →' : isFr ? 'Vérifier les règles bagages →' : 'Check Luggage Rules →'}
          </a>
          <a href={lPath('/airlines/')} className="hover:underline">
            {isZh
              ? `${GEO_LIVE_COUNTS.activeAirlines} 家现役航司指南 →`
              : isFr
                ? `${GEO_LIVE_COUNTS.activeAirlines} guides aériens actifs →`
                : `${GEO_LIVE_COUNTS.activeAirlines} Active Airline Guides →`}
          </a>
          <a href={lPath('/tare-weight/')} className="hover:underline">
            {isZh ? '空箱皮重指南 →' : isFr ? 'Guide du poids à vide (tare) →' : 'Tare Weight Guide →'}
          </a>
        </div>
        <a
          href={lPath('/?action=new_trip&mode=PLANE')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{isZh ? '免费创建行程' : isFr ? 'Créer un voyage gratuit' : 'Start a Free Trip'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </section>
    </PageLayout>
  );
};
