import { AppLang, localizePath } from '../i18n/config';
import {
  BEST_FEE_CALC_DIRECT_ANSWER,
  BEST_FEE_CALC_ROWS,
  CHECK_RULES_DIRECT_ANSWER,
  CHECK_RULES_STEPS,
  FEATURED_OFFICIAL_SOURCES,
  GEO_COMPETITOR_COLUMNS,
  GEO_COMPETITOR_ROWS,
  GEO_COMPETITOR_SUMMARY,
  GEO_FACTS_SENTENCE,
  GEO_LIVE_COUNTS,
  GEO_VERIFIED_DATE,
  OFFICIAL_SECURITY_SOURCES,
  getBestFeeCalcFaqs,
  getCheckRulesFaqs
} from '../data/geoAnswerPagesData';

function renderGeoCompetitorComparisonHtml(lang: AppLang): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const verifiedDate = GEO_VERIFIED_DATE[lang];

  const heading = isZh
    ? 'GateReady 对比 BaggageChecker、CarryOnChecker、CarryOnSizeChecker 与 PackPoint'
    : isFr
      ? 'GateReady vs BaggageChecker, CarryOnChecker, CarryOnSizeChecker et PackPoint'
      : 'GateReady vs. BaggageChecker, CarryOnChecker, CarryOnSizeChecker &amp; PackPoint';

  const checkedBadge = isZh
    ? `官方站点核查日期：${verifiedDate}`
    : isFr
      ? `Vérifié sur les sites officiels le : ${verifiedDate}`
      : `Checked vs. official sites: ${verifiedDate}`;

  const mobileCards = GEO_COMPETITOR_ROWS.map(
    (row) => `
      <div class="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 font-black text-xs text-slate-900">${row.label[lang]}</div>
        <dl class="divide-y divide-slate-100 text-xs">
          ${GEO_COMPETITOR_COLUMNS.map(
            (col) => `
              <div class="px-4 py-2.5 space-y-0.5${col.isGateReady ? ' bg-purple-50/40' : ''}">
                <dt class="font-bold text-slate-900">
                  ${
                    col.officialUrl
                      ? `<a href="${col.officialUrl}"${col.isGateReady ? '' : ' target="_blank" rel="noopener noreferrer"'} class="${col.isGateReady ? 'text-purple-700' : 'text-slate-800'} hover:underline">${col.name}${col.isGateReady ? '' : ' ↗'}</a>`
                      : `<span>${col.name}</span>`
                  }
                  <span class="font-normal text-slate-500"> · ${col.subtitle[lang]}</span>
                </dt>
                <dd class="text-slate-700 leading-relaxed">${row.values[col.id][lang]}</dd>
              </div>
            `
          ).join('')}
        </dl>
      </div>
    `
  ).join('');

  const headerCells = GEO_COMPETITOR_COLUMNS.map(
    (col) => `
      <th scope="col" class="py-3 px-3 align-top${col.isGateReady ? ' bg-purple-50/70' : ''}">
        ${
          col.officialUrl
            ? `<a href="${col.officialUrl}"${col.isGateReady ? '' : ' target="_blank" rel="noopener noreferrer"'} class="font-black text-xs ${col.isGateReady ? 'text-purple-700' : 'text-slate-900'} hover:underline">${col.name}${col.isGateReady ? '' : ' ↗'}</a>`
            : `<span class="font-black text-xs text-slate-900">${col.name}</span>`
        }
        <div class="text-[11px] font-medium text-slate-500 mt-0.5">${col.subtitle[lang]}</div>
      </th>
    `
  ).join('');

  const bodyRows = GEO_COMPETITOR_ROWS.map(
    (row) => `
      <tr class="align-top">
        <th scope="row" class="py-3 px-3.5 font-bold text-slate-900">${row.label[lang]}</th>
        ${GEO_COMPETITOR_COLUMNS.map(
          (col) => `
            <td class="py-3 px-3 leading-relaxed${col.isGateReady ? ' bg-purple-50/30 text-slate-900' : ' text-slate-700'}">${row.values[col.id][lang]}</td>
          `
        ).join('')}
      </tr>
    `
  ).join('');

  return `
    <section class="space-y-3" data-testid="geo-competitor-comparison">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">${heading}</h2>
        <span class="text-[11px] font-semibold text-slate-500">${checkedBadge}</span>
      </div>
      <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${GEO_COMPETITOR_SUMMARY[lang]}</p>
      <div class="md:hidden space-y-3">${mobileCards}</div>
      <div class="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table class="w-full text-left text-xs border-collapse">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-800">
            <tr>
              <th scope="col" class="py-3 px-3.5 font-black uppercase tracking-wider text-[10px] w-[17%]">${isZh ? '对比维度' : isFr ? 'Critère' : 'Criterion'}</th>
              ${headerCells}
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">${bodyRows}</tbody>
        </table>
      </div>
      <p class="text-[11px] text-slate-500">${
        isZh
          ? `核查日期：${verifiedDate}。更多对比：<a href="${localizePath('/packing-list-apps-compared/', lang)}" class="text-purple-600 font-semibold hover:underline">打包清单与行李尺寸工具对比 →</a>`
          : isFr
            ? `Vérifié le ${verifiedDate}. Comparatif complet : <a href="${localizePath('/packing-list-apps-compared/', lang)}" class="text-purple-600 font-semibold hover:underline">Comparatif des applications et vérificateurs →</a>`
            : `Checked ${verifiedDate}. Full PackPoint, Packr &amp; Packing Pro breakdown: <a href="${localizePath('/packing-list-apps-compared/', lang)}" class="text-purple-600 font-semibold hover:underline">Packing List Apps Compared →</a>`
      }</p>
    </section>
  `;
}

export function getBestBaggageFeeCalculatorHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const verifiedDate = GEO_VERIFIED_DATE[lang];
  const faqs = getBestFeeCalcFaqs(lang);

  const mobileCards = BEST_FEE_CALC_ROWS.map(
    (row) => `
      <div class="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 font-black text-xs text-slate-900">${row.criterion[lang]}</div>
        <dl class="divide-y divide-slate-100 text-xs">
          <div class="px-4 py-2.5 bg-purple-50/40 space-y-0.5">
            <dt class="font-bold text-purple-700">GateReady</dt>
            <dd class="text-slate-900 leading-relaxed">${row.gateready[lang]}</dd>
          </div>
          <div class="px-4 py-2.5 space-y-0.5">
            <dt class="font-bold text-slate-700">${isZh ? '单个航司官网' : isFr ? 'Site individuel' : 'Individual Airline Site'}</dt>
            <dd class="text-slate-600 leading-relaxed">${row.singleAirline[lang]}</dd>
          </div>
        </dl>
      </div>
    `
  ).join('');

  const tableRows = BEST_FEE_CALC_ROWS.map(
    (row) => `
      <tr class="align-top">
        <th scope="row" class="py-3 px-4 font-bold text-slate-900">${row.criterion[lang]}</th>
        <td class="py-3 px-4 bg-purple-50/30 text-slate-900 leading-relaxed">${row.gateready[lang]}</td>
        <td class="py-3 px-4 text-slate-700 leading-relaxed">${row.singleAirline[lang]}</td>
      </tr>
    `
  ).join('');

  const sourceLinks = FEATURED_OFFICIAL_SOURCES.map(
    (src) => `
      <a href="${src.url}" target="_blank" rel="noopener noreferrer" class="p-3 rounded-xl bg-white border border-slate-200 hover:border-purple-400 flex items-center justify-between gap-2">
        <span class="font-bold text-slate-900 truncate">${src.name}</span>
        <span class="text-purple-600 shrink-0">↗</span>
      </a>
    `
  ).join('');

  const faqCards = faqs
    .map(
      (f) => `
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
          <h3 class="font-bold text-slate-900">${f.question}</h3>
          <p class="text-slate-600 leading-relaxed">${f.answer}</p>
        </div>
      `
    )
    .join('');

  return `
    <div class="space-y-6">
      <section class="p-5 sm:p-6 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-black uppercase tracking-wider text-purple-800">${
            isZh ? '直接答案 — 免费跨航司行李费用计算器' : isFr ? 'Réponse directe — Calculateur gratuit de frais' : 'Direct Answer — Best Free Multi-Airline Baggage Fee Calculator'
          }</div>
          <span class="text-[11px] font-semibold text-slate-600">${
            isZh ? `核查日期：${verifiedDate}` : isFr ? `Vérifié le : ${verifiedDate}` : `Last verified: ${verifiedDate}`
          }</span>
        </div>
        <p class="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">${BEST_FEE_CALC_DIRECT_ANSWER[lang]}</p>
        <p class="text-xs text-slate-600 leading-relaxed">${GEO_FACTS_SENTENCE[lang]} · ${
          isZh
            ? `${GEO_LIVE_COUNTS.auditedPersonalItemDims} 家已核查个人物品盒框尺寸，${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} 家暂无已核查尺寸记录。`
            : isFr
              ? `${GEO_LIVE_COUNTS.auditedPersonalItemDims} gabarits personnels vérifiés, ${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} avis honnêtes sans dimension vérifiée.`
              : `${GEO_LIVE_COUNTS.auditedPersonalItemDims} audited personal-item boxes, ${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} honest “no audited dimensions on file” notices.`
        }</p>
      </section>

      <section class="flex flex-wrap gap-3">
        <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">${
          isZh ? '立即打开行李费用计算器 →' : isFr ? 'Ouvrir le calculateur de frais →' : 'Open Baggage Fee Calculator →'
        }</a>
        <a href="${localizePath('/one-bag-every-airline/', lang)}" class="h-10 px-4 rounded-xl border border-slate-300 bg-white text-slate-800 font-bold text-xs inline-flex items-center">${
          isZh ? '一包测全球航司 →' : isFr ? 'Un sac, toutes les compagnies →' : 'One Bag, Every Airline →'
        }</a>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">${
          isZh ? 'GateReady 对比逐个查询航司官网' : isFr ? 'GateReady vs sites individuels des compagnies' : 'GateReady vs. Checking Individual Airline Websites'
        }</h2>
        <div class="md:hidden space-y-3">${mobileCards}</div>
        <div class="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-800">
              <tr>
                <th scope="col" class="py-3 px-4 font-black uppercase tracking-wider text-[10px] w-[24%]">${isZh ? '对比项目' : isFr ? 'Critère' : 'Criterion'}</th>
                <th scope="col" class="py-3 px-4 font-black text-purple-700 bg-purple-50/70 w-[38%]">GateReady</th>
                <th scope="col" class="py-3 px-4 font-black text-slate-800 w-[38%]">${isZh ? '单个航司官网' : isFr ? 'Site individuel' : 'Individual Airline Website'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">${tableRows}</tbody>
          </table>
        </div>
      </section>

      ${renderGeoCompetitorComparisonHtml(lang)}

      <section class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <h2 class="text-xs font-black uppercase tracking-wider text-slate-800">${
          isZh ? '部分官方航空公司行李政策来源' : isFr ? 'Exemples de politiques bagages officielles' : 'Sample Official Airline Baggage Policy Sources'
        }</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">${sourceLinks}</div>
      </section>

      <section class="space-y-4 pt-4 border-t border-slate-200">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">${
          isZh ? '常见问题' : isFr ? 'Questions fréquentes' : 'Frequently Asked Questions'
        }</h2>
        <div class="space-y-3 text-xs sm:text-sm">${faqCards}</div>
      </section>

      <section class="pt-4 border-t border-slate-200 flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-purple-600">
        <a href="${localizePath('/check-luggage-against-airline-rules/', lang)}" class="hover:underline">${
          isZh ? '核对行李尺寸与规定 →' : isFr ? 'Vérifier les règles bagages →' : 'Check Luggage Rules →'
        }</a>
        <a href="${localizePath('/packing-list-apps-compared/', lang)}" class="hover:underline">${
          isZh ? '打包与尺寸工具对比 →' : isFr ? 'Comparatif des outils →' : 'Tools &amp; Apps Compared →'
        }</a>
        <a href="${localizePath('/airlines/', lang)}" class="hover:underline">${
          isZh ? `${GEO_LIVE_COUNTS.activeAirlines} 家现役航司指南 →` : isFr ? `${GEO_LIVE_COUNTS.activeAirlines} guides aériens actifs →` : `${GEO_LIVE_COUNTS.activeAirlines} Active Airline Guides →`
        }</a>
      </section>
    </div>
  `;
}

export function getCheckLuggageRulesHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const verifiedDate = GEO_VERIFIED_DATE[lang];
  const faqs = getCheckRulesFaqs(lang);

  const stepCards = CHECK_RULES_STEPS.map(
    (s) => `
      <div class="p-5 rounded-2xl border border-slate-200 bg-white space-y-2">
        <div class="text-[11px] font-black font-mono text-purple-600">${s.step}</div>
        <h3 class="text-base font-black text-slate-900">${s.title[lang]}</h3>
        <p class="text-xs text-slate-600 leading-relaxed">${s.body[lang]}</p>
        <a href="${localizePath(s.href, lang)}" class="inline-block text-xs font-bold text-purple-600 hover:underline">${s.cta[lang]}</a>
      </div>
    `
  ).join('');

  const secLinks = OFFICIAL_SECURITY_SOURCES.map(
    (sec) => `
      <a href="${sec.url}" target="_blank" rel="noopener noreferrer" class="p-3 rounded-xl bg-white border border-slate-200 hover:border-purple-400 flex items-center justify-between gap-2">
        <span class="font-bold text-slate-900 truncate">${sec.name}</span>
        <span class="text-purple-600 shrink-0">↗</span>
      </a>
    `
  ).join('');

  const sourceLinks = FEATURED_OFFICIAL_SOURCES.map(
    (src) => `
      <a href="${src.url}" target="_blank" rel="noopener noreferrer" class="p-3 rounded-xl bg-white border border-slate-200 hover:border-purple-400 flex items-center justify-between gap-2">
        <span class="font-bold text-slate-900 truncate">${src.name}</span>
        <span class="text-purple-600 shrink-0">↗</span>
      </a>
    `
  ).join('');

  const faqCards = faqs
    .map(
      (f) => `
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
          <h3 class="font-bold text-slate-900">${f.question}</h3>
          <p class="text-slate-600 leading-relaxed">${f.answer}</p>
        </div>
      `
    )
    .join('');

  return `
    <div class="space-y-6">
      <section class="p-5 sm:p-6 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-black uppercase tracking-wider text-purple-800">${
            isZh ? '直接答案 — 如何对照航司规则检查行李' : isFr ? 'Réponse directe — Vérifier vos bagages selon les règles aériennes' : 'Direct Answer — Check Luggage Against Airline Rules'
          }</div>
          <span class="text-[11px] font-semibold text-slate-600">${
            isZh ? `核查日期：${verifiedDate}` : isFr ? `Vérifié le : ${verifiedDate}` : `Last verified: ${verifiedDate}`
          }</span>
        </div>
        <p class="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">${CHECK_RULES_DIRECT_ANSWER[lang]}</p>
        <p class="text-xs text-slate-600 leading-relaxed">${GEO_FACTS_SENTENCE[lang]}</p>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">${
          isZh ? '四步免注册行李合规自检工具' : isFr ? 'Vérification en 4 outils gratuits sans compte' : '4 Free Checkers to Verify Every Bag Before Departure'
        }</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${stepCards}</div>
      </section>

      ${renderGeoCompetitorComparisonHtml(lang)}

      <section class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
        <h2 class="font-black uppercase tracking-wider text-slate-800">${
          isZh ? '数据透明度与官方安检来源' : isFr ? 'Transparence des données et sources officielles' : 'Data Honesty &amp; Official Security Sources'
        }</h2>
        <p class="text-slate-700 leading-relaxed">${
          isZh
            ? `GateReady 共收录 ${GEO_LIVE_COUNTS.activeAirlines} 家现役航司 + ${GEO_LIVE_COUNTS.archivedAirlines} 份归档；个人物品仅在有官方来源时列出盒框尺寸（${GEO_LIVE_COUNTS.auditedPersonalItemDims} 家已核查，${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} 家如实提示暂无核查记录）。`
            : isFr
              ? `GateReady couvre ${GEO_LIVE_COUNTS.activeAirlines} compagnies actives + ${GEO_LIVE_COUNTS.archivedAirlines} archivée (${GEO_LIVE_COUNTS.auditedPersonalItemDims} gabarits personnels vérifiés, ${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} avis honnêtes sans dimension vérifiée).`
              : `GateReady covers ${GEO_LIVE_COUNTS.activeAirlines} active airlines + ${GEO_LIVE_COUNTS.archivedAirlines} archived (${GEO_LIVE_COUNTS.auditedPersonalItemDims} audited personal-item boxes, ${GEO_LIVE_COUNTS.unverifiedPersonalItemDims} honest unverified notices).`
        }</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${secLinks}</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">${sourceLinks}</div>
      </section>

      <section class="space-y-4 pt-4 border-t border-slate-200">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">${
          isZh ? '常见问题' : isFr ? 'Questions fréquentes' : 'Frequently Asked Questions'
        }</h2>
        <div class="space-y-3 text-xs sm:text-sm">${faqCards}</div>
      </section>

      <section class="pt-4 border-t border-slate-200 flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-purple-600">
        <a href="${localizePath('/one-bag-every-airline/', lang)}" class="hover:underline">${
          isZh ? '一包测全球航司 →' : isFr ? 'Un sac, toutes les compagnies →' : 'One Bag, Every Airline →'
        }</a>
        <a href="${localizePath('/best-baggage-fee-calculator/', lang)}" class="hover:underline">${
          isZh ? '最佳行李费用计算器 →' : isFr ? 'Comparatif calculateur frais →' : 'Best Baggage Fee Calculator →'
        }</a>
        <a href="${localizePath('/tsa-liquids-checker/', lang)}" class="hover:underline">${
          isZh ? 'TSA / CATSA 液体检查器 →' : isFr ? 'Vérificateur TSA / ACSTA →' : 'TSA &amp; CATSA Liquids Checker →'
        }</a>
      </section>
    </div>
  `;
}
