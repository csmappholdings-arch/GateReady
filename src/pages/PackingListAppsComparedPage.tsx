import React from 'react';
import { ExternalLink, CheckCircle2, Info, ArrowRight, HelpCircle, Scale } from 'lucide-react';
import { PageLayout } from './PageLayout';
import { useLanguage } from '../i18n/LanguageContext';
import {
  BAG_CHECKER_ROWS,
  BAG_CHECKER_SUMMARY,
  BAG_CHECKER_TOOLS,
  COMPARISON_CHECKED_DATE,
  COMPARISON_DIRECT_ANSWER,
  COMPARISON_LIVE_COUNTS,
  COMPARISON_ROWS,
  COMPARISON_TOOLS,
  TOOL_PROFILES,
  getComparisonFaqs
} from '../data/packingComparisonData';

function renderFaqText(answer: string): React.ReactNode {
  const tokenRe = /(\/(?:fr\/|zh\/)?(?:personal-item-checker|baggage-fee-calculator|outfit-calculator|tare-weight|tsa-liquids-checker|pricing|faq)\/)/g;
  const parts = answer.split(tokenRe);
  return (
    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
      {parts.map((part, idx) =>
        part.startsWith('/') && part.endsWith('/') ? (
          <a key={idx} href={part} className="font-bold underline text-purple-600 dark:text-purple-400">
            {part}
          </a>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </p>
  );
}

export const PackingListAppsComparedPage: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const checkedDate = COMPARISON_CHECKED_DATE[lang];
  const faqs = getComparisonFaqs(lang);

  return (
    <PageLayout pathname="/packing-list-apps-compared/" fullWidthContent>
      {/* Answer-first summary */}
      <section className="p-5 sm:p-6 rounded-2xl bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
            <Scale className="w-4 h-4" />
            <span>
              {isZh
                ? '直接结论 — 四款打包清单应用怎么选'
                : isFr
                  ? 'Réponse directe — Quelle application choisir'
                  : 'Direct Answer — Which Packing-List App Fits Best'}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {isZh
              ? `核查日期：${checkedDate}`
              : isFr
                ? `Vérifié le : ${checkedDate}`
                : `Checked ${checkedDate}`}
          </span>
        </div>
        <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
          {COMPARISON_DIRECT_ANSWER[lang]}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {isZh
            ? `说明：每项竞品信息均于 ${checkedDate} 直接核查自官方站点或官方应用商店页面；未在官方页面明示的功能一律如实标注“官网未提及”。GateReady 当前覆盖 ${COMPARISON_LIVE_COUNTS.activeAirlines} 家现役航空公司 + ${COMPARISON_LIVE_COUNTS.archivedAirlines} 份归档（${COMPARISON_LIVE_COUNTS.auditedPersonalItemDims} 家已核查个人物品盒框尺寸，${COMPARISON_LIVE_COUNTS.unverifiedPersonalItemDims} 家暂无已核查尺寸记录）。`
            : isFr
              ? `Méthode : chaque fait concurrent a été vérifié le ${checkedDate} directement sur le site officiel ou la fiche de boutique ; tout élément non précisé est indiqué honnêtement. GateReady couvre actuellement ${COMPARISON_LIVE_COUNTS.activeAirlines} compagnies actives + ${COMPARISON_LIVE_COUNTS.archivedAirlines} archivée (${COMPARISON_LIVE_COUNTS.auditedPersonalItemDims} gabarits personnels vérifiés, ${COMPARISON_LIVE_COUNTS.unverifiedPersonalItemDims} avis sans dimension vérifiée).`
              : `Methodology: every competitor fact was checked on ${checkedDate} directly against each product’s official website or app-store listing; unstated facts are marked plainly rather than guessed. GateReady currently covers ${COMPARISON_LIVE_COUNTS.activeAirlines} active airlines + ${COMPARISON_LIVE_COUNTS.archivedAirlines} archived (${COMPARISON_LIVE_COUNTS.auditedPersonalItemDims} audited personal-item boxes, ${COMPARISON_LIVE_COUNTS.unverifiedPersonalItemDims} “no audited dimensions on file” notices).`}
        </p>
      </section>

      {/* Side-by-side comparison: stacked cards on narrow screens (no horizontal scroll at 390px), table on md+ */}
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? '核心功能与定价对比表'
            : isFr
              ? 'Tableau comparatif des fonctions et tarifs'
              : 'Side-by-Side Feature & Pricing Table'}
        </h2>

        {/* Mobile stacked cards (< md) */}
        <div className="md:hidden space-y-3">
          {COMPARISON_ROWS.map((row) => (
            <div
              key={row.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-black text-xs text-slate-900 dark:text-white">
                {row.label[lang]}
              </div>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {COMPARISON_TOOLS.map((tool) => (
                  <div
                    key={tool.id}
                    className={`px-4 py-2.5 space-y-0.5 ${
                      tool.isGateReady ? 'bg-purple-50/40 dark:bg-purple-950/20' : ''
                    }`}
                  >
                    <dt className="font-bold text-purple-700 dark:text-purple-300">
                      <a
                        href={tool.officialUrl}
                        target={tool.isGateReady ? undefined : '_blank'}
                        rel={tool.isGateReady ? undefined : 'noopener noreferrer'}
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        <span>{tool.name}</span>
                        {!tool.isGateReady && <ExternalLink className="w-3 h-3 shrink-0" />}
                      </a>
                    </dt>
                    <dd
                      className={`leading-relaxed break-words ${
                        tool.isGateReady
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {row.values[tool.id][lang]}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        {/* Desktop side-by-side table (md+) */}
        <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full min-w-[680px] text-left text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-10 bg-slate-50 dark:bg-slate-800 py-3.5 px-3.5 font-black uppercase tracking-wider text-[10px] min-w-[128px] w-[148px] border-r border-slate-200/80 dark:border-slate-700"
                >
                  {isZh ? '对比项目' : isFr ? 'Critère' : 'Feature'}
                </th>
                {COMPARISON_TOOLS.map((tool) => (
                  <th
                    key={tool.id}
                    scope="col"
                    className={`py-3.5 px-3.5 align-top min-w-[140px] ${
                      tool.isGateReady ? 'bg-purple-50/70 dark:bg-purple-950/30' : ''
                    }`}
                  >
                    <a
                      href={tool.officialUrl}
                      target={tool.isGateReady ? undefined : '_blank'}
                      rel={tool.isGateReady ? undefined : 'noopener noreferrer'}
                      className="inline-flex items-center gap-1 font-black text-sm text-purple-700 dark:text-purple-300 hover:underline whitespace-nowrap"
                    >
                      <span>{tool.name}</span>
                      {!tool.isGateReady && <ExternalLink className="w-3 h-3 shrink-0" />}
                    </a>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {tool.subtitle[lang]}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.id} className="align-top">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-white dark:bg-slate-900 py-3.5 px-3.5 font-bold text-slate-900 dark:text-white border-r border-slate-200/80 dark:border-slate-800 leading-snug"
                  >
                    {row.label[lang]}
                  </th>
                  {COMPARISON_TOOLS.map((tool) => (
                    <td
                      key={tool.id}
                      className={`py-3.5 px-3.5 leading-relaxed break-words ${
                        tool.isGateReady ? 'bg-purple-50/30 dark:bg-purple-950/10 text-slate-900 dark:text-slate-100' : ''
                      }`}
                    >
                      {row.values[tool.id][lang]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {isZh
            ? `来源：各产品官方网站与官方应用商店页面，核查日期 ${checkedDate}。竞品价格与功能可能随时调整，请以其官方页面为准。`
            : isFr
              ? `Sources : sites officiels et fiches de boutique vérifiés le ${checkedDate}. Les prix et fonctionnalités des concurrents peuvent évoluer.`
              : `Sources: each product’s official website and app-store listing, checked ${checkedDate}. Competitor pricing and features may change at any time.`}
        </p>
      </section>

      {/* Per-tool honest breakdown */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? '各工具优缺点简评'
            : isFr
              ? 'Points forts et limites par outil'
              : 'Where Each Tool Is Stronger (and Where It Isn’t)'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOOL_PROFILES.map((tool) => {
            const isGr = tool.id === 'gateready';
            return (
              <div
                key={tool.id}
                className={`p-5 rounded-2xl border space-y-3 ${
                  isGr
                    ? 'bg-purple-50/50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/60'
                    : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">{tool.name}</h3>
                  <a
                    href={tool.officialUrl}
                    target={isGr ? undefined : '_blank'}
                    rel={isGr ? undefined : 'noopener noreferrer'}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:underline shrink-0"
                  >
                    <span>{tool.officialLabel[lang]}</span>
                    {!isGr && <ExternalLink className="w-3 h-3" />}
                  </a>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {tool.summary[lang]}
                </p>
                <div className="space-y-2 pt-1 text-xs">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {isZh ? '优势：' : isFr ? 'Points forts : ' : 'Strongest at: '}
                      </span>
                      <span className="text-slate-700 dark:text-slate-300">{tool.strongestAt[lang]}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {isZh ? '局限：' : isFr ? 'Limites : ' : 'Trade-offs: '}
                      </span>
                      <span className="text-slate-700 dark:text-slate-300">{tool.tradeOffs[lang]}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* GateReady vs. Standalone Bag-Size Checkers (GEO strike 2) */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isZh
                ? 'GateReady 对比独立行李尺寸检查器'
                : isFr
                  ? 'GateReady vs vérificateurs de dimensions autonomes'
                  : 'GateReady vs. Standalone Bag-Size Checkers'}
            </h2>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {isZh
                ? `核查日期：${checkedDate}`
                : isFr
                  ? `Vérifié le : ${checkedDate}`
                  : `Checked ${checkedDate}`}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {BAG_CHECKER_SUMMARY[lang]}
          </p>
        </div>

        {/* Mobile stacked cards */}
        <div className="md:hidden space-y-3">
          {BAG_CHECKER_ROWS.map((row) => (
            <div
              key={row.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-black text-xs text-slate-900 dark:text-white">
                {row.label[lang]}
              </div>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {BAG_CHECKER_TOOLS.map((tool) => (
                  <div
                    key={tool.id}
                    className={`px-4 py-2.5 space-y-0.5 ${
                      tool.isGateReady ? 'bg-purple-50/40 dark:bg-purple-950/20' : ''
                    }`}
                  >
                    <dt className="font-bold text-purple-700 dark:text-purple-300">
                      {tool.officialUrl ? (
                        <a
                          href={tool.officialUrl}
                          target={tool.isGateReady ? undefined : '_blank'}
                          rel={tool.isGateReady ? undefined : 'noopener noreferrer'}
                          className="inline-flex items-center gap-1 hover:underline"
                        >
                          <span>{tool.name}</span>
                          {!tool.isGateReady && <ExternalLink className="w-3 h-3 shrink-0" />}
                        </a>
                      ) : (
                        <span>{tool.name}</span>
                      )}
                    </dt>
                    <dd
                      className={`leading-relaxed break-words ${
                        tool.isGateReady
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {row.values[tool.id][lang]}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full min-w-[680px] text-left text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-10 bg-slate-50 dark:bg-slate-800 py-3.5 px-3.5 font-black uppercase tracking-wider text-[10px] min-w-[128px] w-[156px] border-r border-slate-200/80 dark:border-slate-700"
                >
                  {isZh ? '对比项目' : isFr ? 'Critère' : 'Criterion'}
                </th>
                {BAG_CHECKER_TOOLS.map((tool) => (
                  <th
                    key={tool.id}
                    scope="col"
                    className={`py-3.5 px-3.5 align-top min-w-[140px] ${
                      tool.isGateReady ? 'bg-purple-50/70 dark:bg-purple-950/30' : ''
                    }`}
                  >
                    {tool.officialUrl ? (
                      <a
                        href={tool.officialUrl}
                        target={tool.isGateReady ? undefined : '_blank'}
                        rel={tool.isGateReady ? undefined : 'noopener noreferrer'}
                        className="inline-flex items-center gap-1 font-black text-sm text-purple-700 dark:text-purple-300 hover:underline whitespace-nowrap"
                      >
                        <span>{tool.name}</span>
                        {!tool.isGateReady && <ExternalLink className="w-3 h-3 shrink-0" />}
                      </a>
                    ) : (
                      <span className="font-black text-sm text-slate-800 dark:text-slate-200">{tool.name}</span>
                    )}
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {tool.subtitle[lang]}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {BAG_CHECKER_ROWS.map((row) => (
                <tr key={row.id} className="align-top">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-white dark:bg-slate-900 py-3.5 px-3.5 font-bold text-slate-900 dark:text-white border-r border-slate-200/80 dark:border-slate-800 leading-snug"
                  >
                    {row.label[lang]}
                  </th>
                  {BAG_CHECKER_TOOLS.map((tool) => (
                    <td
                      key={tool.id}
                      className={`py-3.5 px-3.5 leading-relaxed break-words ${
                        tool.isGateReady
                          ? 'bg-purple-50/30 dark:bg-purple-950/10 text-slate-900 dark:text-slate-100'
                          : ''
                      }`}
                    >
                      {row.values[tool.id][lang]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Short FAQ */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-purple-600 shrink-0" />
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {isZh
              ? '常见问题'
              : isFr
                ? 'Questions fréquentes'
                : 'Frequently Asked Questions'}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 text-xs sm:text-sm">
          {faqs.map((faq) => (
            <div
              key={faq.question}
              className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <h3 className="font-bold text-slate-900 dark:text-white">{faq.question}</h3>
              {renderFaqText(faq.answer)}
            </div>
          ))}
        </div>
      </section>

      {/* Standalone baggage-checker context + Internal Links */}
      <section className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-sm font-black text-slate-900 dark:text-white">
          {isZh
            ? '需要的是行李费用与尺寸检查器，而非纯打包清单？'
            : isFr
              ? 'Vous cherchez un vérificateur de bagages plutôt qu’une simple liste ?'
              : 'Comparing Packing-List Apps vs. Standalone Baggage Checkers'}
        </h2>
        <p>
          {isZh
            ? `一般的行程规划或天气清单应用侧重“要带什么衣服”。GateReady 同时把重点放在“能不能登机、会不会加收行李费”：免注册即可使用覆盖 ${COMPARISON_LIVE_COUNTS.activeAirlines} 家现役航司（+${COMPARISON_LIVE_COUNTS.archivedAirlines} 份归档）的行李费用计算器、随身行李尺寸检查器、个人物品尺寸检查器以及 TSA / CATSA 液体规则核查工具。`
            : isFr
              ? `Les applications de voyage ou de météo vous aident surtout à savoir quoi emporter. GateReady complète cela avec la conformité aérienne : vérifiez sans compte les frais enregistrés, les gabarits cabine et d’article personnel (${COMPARISON_LIVE_COUNTS.activeAirlines} compagnies actives + ${COMPARISON_LIVE_COUNTS.archivedAirlines} archivée) ainsi que les règles TSA / ACSTA.`
              : `Weather-based packing apps focus on what to bring; trip organizers focus on itineraries. GateReady focuses on whether your bags clear airline limits before you leave home — with free, no-account tools covering ${COMPARISON_LIVE_COUNTS.activeAirlines} active airlines (+${COMPARISON_LIVE_COUNTS.archivedAirlines} archived), carry-on size and weight limits, audited personal-item boxes, checked bag fees, and TSA / CATSA liquids rules.`}
        </p>
      </section>

      <section className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-purple-600 dark:text-purple-400">
          <a href={lPath('/personal-item-checker/')} className="hover:underline">
            {isZh ? '个人物品尺寸检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Checker →'}
          </a>
          <a href={lPath('/one-bag-every-airline/')} className="hover:underline">
            {isZh ? '一包测全球航司 →' : isFr ? 'Un sac, toutes les compagnies →' : 'One Bag, Every Airline →'}
          </a>
          <a href={lPath('/carry-on-checker/')} className="hover:underline">
            {isZh ? '随身行李尺寸检查器 →' : isFr ? 'Vérificateur bagage cabine →' : 'Carry-On Size Checker →'}
          </a>
          <a href={lPath('/baggage-fee-calculator/')} className="hover:underline">
            {isZh ? '行李费用计算器 →' : isFr ? 'Calculateur de frais →' : 'Baggage Fee Calculator →'}
          </a>
          <a href={lPath('/airlines/')} className="hover:underline">
            {isZh
              ? `全部 ${COMPARISON_LIVE_COUNTS.activeAirlines} 家现役航司指南 →`
              : isFr
                ? `${COMPARISON_LIVE_COUNTS.activeAirlines} guides aériens actifs →`
                : `${COMPARISON_LIVE_COUNTS.activeAirlines} Active Airline Guides →`}
          </a>
          <a href={lPath('/tsa-liquids-checker/')} className="hover:underline">
            {isZh ? 'TSA / CATSA 液体检查器 →' : isFr ? 'Vérificateur TSA / ACSTA →' : 'TSA & CATSA Liquids Checker →'}
          </a>
          <a href={lPath('/pricing/')} className="hover:underline">
            {isZh ? '方案与定价 →' : isFr ? 'Tarifs et forfaits →' : 'Pricing & Plans →'}
          </a>
          <a href={lPath('/faq/')} className="hover:underline">
            {isZh ? '全部常见问题 →' : isFr ? 'FAQ complète →' : 'Full FAQ →'}
          </a>
        </div>
        <a
          href={lPath('/?action=new_trip&mode=PLANE')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{isZh ? '免费试用 GateReady' : isFr ? 'Essayer GateReady gratuitement' : 'Try GateReady Free'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </section>
    </PageLayout>
  );
};
