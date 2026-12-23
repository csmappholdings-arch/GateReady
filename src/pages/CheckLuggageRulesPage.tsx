import React from 'react';
import { ArrowRight, CheckSquare, ExternalLink, HelpCircle, ShieldCheck } from 'lucide-react';
import { PageLayout } from './PageLayout';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CHECK_RULES_DIRECT_ANSWER,
  CHECK_RULES_STEPS,
  FEATURED_OFFICIAL_SOURCES,
  GEO_FACTS_SENTENCE,
  GEO_LIVE_COUNTS,
  GEO_VERIFIED_DATE,
  OFFICIAL_SECURITY_SOURCES,
  getCheckRulesFaqs
} from '../data/geoAnswerPagesData';
import { GeoCompetitorComparisonSection } from '../components/GeoCompetitorComparison';

export const CheckLuggageRulesPage: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const verifiedDate = GEO_VERIFIED_DATE[lang];
  const faqs = getCheckRulesFaqs(lang);

  return (
    <PageLayout pathname="/check-luggage-against-airline-rules/" fullWidthContent>
      {/* Direct Answer Block */}
      <section className="p-5 sm:p-6 rounded-2xl bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
            <CheckSquare className="w-4 h-4" />
            <span>
              {isZh
                ? '直接答案 — 如何对照航司规则检查行李'
                : isFr
                  ? 'Réponse directe — Vérifier vos bagages selon les règles aériennes'
                  : 'Direct Answer — Check Luggage Against Airline Rules'}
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
          {CHECK_RULES_DIRECT_ANSWER[lang]}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {GEO_FACTS_SENTENCE[lang]}
        </p>
      </section>

      {/* 4-Tool Workflow */}
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? '四步免注册行李合规自检工具'
            : isFr
              ? 'Vérification en 4 outils gratuits sans compte'
              : '4 Free Checkers to Verify Every Bag Before Departure'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CHECK_RULES_STEPS.map((step) => (
            <div
              key={step.step}
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="text-[11px] font-black font-mono text-purple-600 dark:text-purple-400">
                  {step.step}
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                  {step.title[lang]}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {step.body[lang]}
                </p>
              </div>
              <a
                href={lPath(step.href)}
                className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1"
              >
                <span>{step.cta[lang]}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Named Competitor Comparison (dated, checked vs official sites) */}
      <GeoCompetitorComparisonSection />

      {/* Honesty / Audit Status Block */}
      <section className="p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
        <div className="flex items-center gap-2 font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
          <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
          <span>
            {isZh
              ? '数据透明度：已核查尺寸 vs. 暂未核查'
              : isFr
                ? 'Transparence des données : dimensions vérifiées vs non vérifiées'
                : 'Data Honesty: Audited Dimensions vs. Unverified Policies'}
          </span>
        </div>
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
          {isZh
            ? `GateReady 共收录 ${GEO_LIVE_COUNTS.activeAirlines} 家现役航空公司与 ${GEO_LIVE_COUNTS.archivedAirlines} 份历史归档（Spirit Airlines，已于 2026年5月2日停飞）。个人物品尺寸方面，仅在有官方依据时公布具体盒框数值（${GEO_LIVE_COUNTS.auditedPersonalItemDims} 家）；对其余 ${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} 家未公布固定盒框的条目，系统明确提示“暂无已核查尺寸记录”，并提供官方政策直链。`
            : isFr
              ? `GateReady couvre ${GEO_LIVE_COUNTS.activeAirlines} compagnies actives et ${GEO_LIVE_COUNTS.archivedAirlines} fiche historique archivée (Spirit Airlines, vols cessés le 2 mai 2026). Pour l’article personnel, seules les dimensions officiellement vérifiées sont publiées (${GEO_LIVE_COUNTS.auditedPersonalItemDims} transporteurs) ; les ${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} autres fiches indiquent clairement « aucune dimension vérifiée au dossier » avec le lien officiel.`
              : `GateReady covers ${GEO_LIVE_COUNTS.activeAirlines} active airlines and ${GEO_LIVE_COUNTS.archivedAirlines} archived historical guide (Spirit Airlines, ceased operations May 2, 2026). For personal items, exact L × W × H boxes are published only when audited from an official carrier source (${GEO_LIVE_COUNTS.auditedPersonalItemDims} carriers); the remaining ${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} entries clearly advise travelers to confirm directly with the airline rather than inventing numbers.`}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {OFFICIAL_SECURITY_SOURCES.map((sec) => (
            <a
              key={sec.url}
              href={sec.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-purple-400 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-bold text-slate-900 dark:text-white truncate">{sec.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{sec.regionLabel[lang]}</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            </a>
          ))}
        </div>
      </section>

      {/* Sample Carrier Sources */}
      <section className="space-y-3">
        <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? '常用航司官方行李政策直链'
            : isFr
              ? 'Liens officiels vers les politiques bagages'
              : 'Selected Official Airline Policy Links'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          {FEATURED_OFFICIAL_SOURCES.map((src) => (
            <a
              key={src.url}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-purple-400 flex items-center justify-between gap-2"
            >
              <span className="font-bold text-slate-900 dark:text-white truncate">{src.name}</span>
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

      {/* Footer CTAs */}
      <section className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-purple-600 dark:text-purple-400">
          <a href={lPath('/best-baggage-fee-calculator/')} className="hover:underline">
            {isZh ? '最佳行李费用计算器 →' : isFr ? 'Comparatif calculateur frais →' : 'Best Baggage Fee Calculator →'}
          </a>
          <a href={lPath('/packing-list-apps-compared/')} className="hover:underline">
            {isZh ? '打包与尺寸工具对比 →' : isFr ? 'Comparatif des outils →' : 'Tools & Apps Compared →'}
          </a>
          <a href={lPath('/airlines/')} className="hover:underline">
            {isZh
              ? `全部 ${GEO_LIVE_COUNTS.activeAirlines} 家现役航司 →`
              : isFr
                ? `${GEO_LIVE_COUNTS.activeAirlines} compagnies actives →`
                : `All ${GEO_LIVE_COUNTS.activeAirlines} Active Airlines →`}
          </a>
        </div>
        <a
          href={lPath('/one-bag-every-airline/')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{isZh ? '立即核查我的行李' : isFr ? 'Vérifier mon bagage' : 'Check My Bag Now'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </section>
    </PageLayout>
  );
};
