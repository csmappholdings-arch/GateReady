import {
  AIRLINE_GUIDES,
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  AUDITED_PERSONAL_DIM_COUNT,
  UNVERIFIED_PERSONAL_DIM_COUNT,
  AirlineGuideItem,
  buildAirlineDirectSummary,
  formatAirlineFee,
  getAirlineCalculatorPath,
  getAirlineGuideById,
  getBaselineFirstBagContext,
  getRelatedAirlineGuidesByRegion,
  isArchivedAirlineGuide
} from '../data/airlineGuidesData';
import { getAirlineFareFamilies, getRegionalComparisonSections } from '../data/airlineFareFamilies';
import { getAirlineAuditProfile } from '../data/airlineAuditMetadata';
import { PLAN_DEFINITIONS, TRIAL_TERMS_EXACT, FEE_MATH_STATEMENT } from '../data/planEntitlements';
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
import {
  TSA_LIQUIDS_TABLE,
  TSA_LIQUIDS_FAQS,
  CARRY_ON_FAQS,
  PERSONAL_ITEM_FAQS,
  PACKING_7_DAY_CAPSULE,
  PACKING_LIST_7_DAY_FAQS,
  OUTFIT_CALCULATOR_FAQS
} from '../data/faqData';
import {
  CALCULATOR_INTRO_COPY,
  CARRY_ON_WEIGHT_LIMIT_SECTIONS,
  JAL_CABIN_BREAKDOWN,
  PORTER_BASIC_VS_STANDARD_ROWS,
  SEARCH_STRENGTHENED_GUIDE_LINKS,
  SINGAPORE_CABIN_BREAKDOWN,
  SPORTS_EQUIPMENT_SECTIONS
} from '../data/airlineGuideSections';
import { AppLang, localizePath } from '../i18n/config';
import { AIRCRAFT_DATABASE, CABIN_INTEL_FAMILY_COUNT, localizeAircraftInfo } from '../data/aircraftData';
import {
  ALL_CASH_OR_CARD_COUNTRIES,
  CASH_OR_CARD_COUNTRY_COUNT,
  CASH_OR_CARD_REGIONS,
  CASH_OR_CARD_VERIFIED_STAMP,
  localizeCashOrCardCountry
} from '../data/cashOrCardData';
import {
  CALCULATOR_INTRO_COPY_FR,
  CARRY_ON_WEIGHT_LIMIT_SECTIONS_FR,
  JAL_CABIN_BREAKDOWN_FR,
  PORTER_BASIC_VS_STANDARD_ROWS_FR,
  SEARCH_STRENGTHENED_GUIDE_LINKS_FR,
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
  CALCULATOR_INTRO_COPY_ZH,
  CARRY_ON_WEIGHT_LIMIT_SECTIONS_ZH,
  JAL_CABIN_BREAKDOWN_ZH,
  PORTER_BASIC_VS_STANDARD_ROWS_ZH,
  SEARCH_STRENGTHENED_GUIDE_LINKS_ZH,
  SINGAPORE_CABIN_BREAKDOWN_ZH,
  SPORTS_EQUIPMENT_SECTIONS_ZH,
  buildAirlineDirectSummaryZh,
  formatAirlineFeeZh
} from '../i18n/airlinesZh';
import {
  CARRY_ON_FAQS_FR,
  PERSONAL_ITEM_FAQS_FR,
  FEE_MATH_STATEMENT_FR,
  PACKING_7_DAY_CAPSULE_FR,
  PACKING_LIST_7_DAY_FAQS_FR,
  OUTFIT_CALCULATOR_FAQS_FR,
  TRIAL_TERMS_EXACT_FR,
  TSA_LIQUIDS_FAQS_FR,
  TSA_LIQUIDS_TABLE_FR
} from '../i18n/faqFr';
import {
  CARRY_ON_FAQS_ZH,
  PERSONAL_ITEM_FAQS_ZH,
  FEE_MATH_STATEMENT_ZH,
  PACKING_7_DAY_CAPSULE_ZH,
  PACKING_LIST_7_DAY_FAQS_ZH,
  OUTFIT_CALCULATOR_FAQS_ZH,
  TRIAL_TERMS_EXACT_ZH,
  TSA_LIQUIDS_FAQS_ZH,
  TSA_LIQUIDS_TABLE_ZH
} from '../i18n/faqZh';
import { computeOutfitLadder } from '../utils/outfitLadder';
import { getPlanDefinitionsForLang } from '../i18n/appFr';
import {
  AUDITED_DIMENSION_AIRLINE_COUNT,
  NO_AUDITED_DIMENSIONS_EN,
  NO_AUDITED_DIMENSIONS_FR,
  NO_AUDITED_DIMENSIONS_ZH,
  PERSONAL_ITEM_SPECS,
  PERSONAL_ITEM_SPEC_BY_ID,
  UNVERIFIED_DIMENSION_AIRLINE_COUNT,
  formatPersonalItemDims
} from '../utils/personalItemChecker';

function fmtFee(amount: number, symbol: string, currency: string, lang: AppLang): string {
  if (lang === 'zh-Hans') return formatAirlineFeeZh(amount, symbol, currency);
  return lang === 'fr-CA'
    ? formatAirlineFeeFr(amount, symbol, currency)
    : formatAirlineFee(amount, symbol, currency);
}

export function getAirlinePageHtml(rawGuide: AirlineGuideItem, lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const guide = getLocalizedAirlineGuide(rawGuide, lang);
  const { firstBagNote, secondBagNote } = getLocalizedSplitBagUsdNotes(guide.fees, lang);
  const fareFamilies = getAirlineFareFamilies(guide.id).map((f) => localizeFareFamily(f, guide.id, lang));
  const regionalSections = getRegionalComparisonSections(guide.id, lang).map((sec) => ({
    ...sec,
    families: sec.families.map((f) => localizeFareFamily(f, guide.id, lang))
  }));
  const carryOnWeightSection = isZh
    ? CARRY_ON_WEIGHT_LIMIT_SECTIONS_ZH[guide.id]
    : isFr
      ? CARRY_ON_WEIGHT_LIMIT_SECTIONS_FR[guide.id]
      : CARRY_ON_WEIGHT_LIMIT_SECTIONS[guide.id];
  const sportsSection = isZh
    ? SPORTS_EQUIPMENT_SECTIONS_ZH[guide.id]
    : isFr
      ? SPORTS_EQUIPMENT_SECTIONS_FR[guide.id]
      : SPORTS_EQUIPMENT_SECTIONS[guide.id];
  const cabinBreakdown = isZh
    ? (guide.id === 'singapore' ? SINGAPORE_CABIN_BREAKDOWN_ZH : guide.id === 'jal' ? JAL_CABIN_BREAKDOWN_ZH : null)
    : isFr
      ? (guide.id === 'singapore' ? SINGAPORE_CABIN_BREAKDOWN_FR : guide.id === 'jal' ? JAL_CABIN_BREAKDOWN_FR : null)
      : (guide.id === 'singapore' ? SINGAPORE_CABIN_BREAKDOWN : guide.id === 'jal' ? JAL_CABIN_BREAKDOWN : null);
  const porterComparisonRows =
    guide.id === 'porter'
      ? (isZh ? PORTER_BASIC_VS_STANDARD_ROWS_ZH : isFr ? PORTER_BASIC_VS_STANDARD_ROWS_FR : PORTER_BASIC_VS_STANDARD_ROWS)
      : null;
  const isFlair = guide.id === 'flair';
  const isTurkish = guide.id === 'turkish';
  const isArchived = isArchivedAirlineGuide(rawGuide);
  const audit = getAirlineAuditProfile(rawGuide);
  const airlineFaqs = getAirlineGuideFaqs(rawGuide, lang);
  const directSummary = isZh
    ? buildAirlineDirectSummaryZh(guide)
    : isFr
      ? buildAirlineDirectSummaryFr(guide)
      : buildAirlineDirectSummary(rawGuide);

  const nearMissIds = ['flair', 'airtransat', 'westjet', 'suncountry'];
  const nearMissPeers = nearMissIds.includes(guide.id)
    ? nearMissIds
        .filter((peerId) => peerId !== guide.id)
        .map((peerId) => getAirlineGuideById(peerId))
        .filter((g): g is AirlineGuideItem => Boolean(g))
        .map((g) => getLocalizedAirlineGuide(g, lang))
    : [];

  const auditBadgeClass = audit.isArchived
    ? 'bg-amber-100 text-amber-900 border-amber-300'
    : audit.pricingModel === 'DYNAMIC_ULCC' || !audit.hasPublishedPersonalDims
      ? 'bg-amber-50 text-amber-900 border-amber-200'
      : 'bg-emerald-50 text-emerald-800 border-emerald-200';

  return `
    <div class="space-y-8">
      <!-- Quick Action Badges -->
      <div class="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-purple-50/70 border border-purple-200">
        <div class="flex items-center gap-2">
          <span class="text-2xl">${guide.flag}</span>
          <div>
            <div class="font-black text-slate-900 text-sm">${
              isZh
                ? `${guide.name} 行李规定核查`
                : isFr
                  ? `Vérification des bagages ${guide.name}`
                  : `${guide.name} Baggage Verification`
            }</div>
            <div class="text-[11px] text-purple-700 font-semibold">${guide.countryLabel} · ${
              isZh ? '航司公开规则' : isFr ? 'Règles publiées du transporteur' : 'Published Carrier Rules'
            } · ${isZh ? `已核查 ${guide.fees.lastVerified}` : isFr ? `Vérifié le ${guide.fees.lastVerified}` : `Verified ${guide.fees.lastVerified}`}</div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <a href="${localizePath(getAirlineCalculatorPath(rawGuide), lang)}" class="h-8 px-3 rounded-xl bg-white border border-purple-200 text-purple-900 text-xs font-bold inline-flex items-center gap-1 hover:bg-purple-100">
            ${isZh ? `${guide.name} 费用计算器 →` : isFr ? `Calculateur ${guide.name} →` : `${guide.name} Fee Calculator →`}
          </a>
          <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="h-8 px-3 rounded-xl bg-white border border-purple-200 text-purple-800 text-xs font-semibold inline-flex items-center gap-1 hover:bg-purple-100">
            ${isZh ? '全部航司计算器' : isFr ? 'Tous les tarifs' : 'All Airlines Calculator'}
          </a>
          <a href="${localizePath(`/?action=new_trip&mode=PLANE&carrier=${encodeURIComponent(guide.name)}`, lang)}" class="h-8 px-3 rounded-xl bg-purple-600 text-white text-xs font-bold inline-flex items-center gap-1 hover:bg-purple-700">
            ${isZh ? `按 ${guide.name} 标准打包` : isFr ? `Préparer pour ${guide.name}` : `Pack for ${guide.name}`}
          </a>
        </div>
      </div>

      ${isArchived ? `
        <section class="p-4 sm:p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-1.5">
          <div class="text-[11px] font-black uppercase tracking-wider text-amber-900">${
            isZh
              ? '已归档历史政策 · 航司已于 2026 年 5 月 2 日停飞'
              : isFr
                ? 'Politique historique archivée · Transporteur fermé le 2 mai 2026'
                : 'Archived Historical Policy · Carrier Ceased Operations May 2, 2026'
          }</div>
          <p class="text-xs sm:text-sm text-amber-950 leading-relaxed">${
            isZh
              ? `Spirit Airlines 已于 2026 年 5 月 2 日停止航班运营。本页面仅作为历史参考档案保留，不计入 GateReady 的 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司名录。`
              : isFr
                ? `Spirit Airlines a cessé ses vols le 2 mai 2026. Cette fiche reste archivée à titre de référence historique uniquement et n’est plus incluse dans les ${ACTIVE_AIRLINE_COUNT} transporteurs actifs de GateReady.`
                : `Spirit Airlines ceased flight operations on May 2, 2026. This page is retained strictly as an archived historical reference and is excluded from GateReady’s ${ACTIVE_AIRLINE_COUNT} active airline count.`
          }</p>
        </section>
      ` : ''}

      <!-- Direct Answer Summary & Verification Audit -->
      <section class="p-4 sm:p-5 rounded-2xl bg-white border border-purple-200 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-[11px] font-black uppercase tracking-wider text-purple-700">${
            isZh ? `快速结论 — ${guide.name} 行李政策` : isFr ? `Réponse rapide — Politique de bagages ${guide.name}` : `${guide.name} Baggage Policy Quick Answer`
          }</div>
          <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${auditBadgeClass}">${
            isZh ? audit.verificationBadgeZh : isFr ? audit.verificationBadgeFr : audit.verificationBadgeEn
          }</span>
        </div>
        <p class="text-sm text-slate-700 leading-relaxed">${directSummary}</p>
        <p class="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 leading-relaxed">
          <strong class="text-slate-800">${isZh ? '数据核查状态：' : isFr ? 'Vérification des données : ' : 'Data Audit Status: '}</strong>${
            isZh ? audit.transparencyNoteZh : isFr ? audit.transparencyNoteFr : audit.transparencyNoteEn
          }
        </p>
      </section>

      ${isTurkish ? `
        <section class="p-4 sm:p-5 rounded-2xl bg-purple-50 border-2 border-purple-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="text-[11px] font-black uppercase tracking-wider text-purple-800">${
              isZh ? '计算您的 Turkish Airlines 行李费用' : isFr ? 'Calculez vos frais de bagages Turkish Airlines' : 'Calculate Your Turkish Airlines Bag Fee'
            }</div>
            <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${
              isZh
                ? '输入您的行李箱数量、托运件数与票价类型，出发前即可依据公开费率表估算 Turkish Airlines 行李费用。'
                : isFr
                  ? 'Entrez vos bagages, le nombre de pièces enregistrées et votre catégorie tarifaire pour estimer vos frais Turkish Airlines selon les barèmes publiés avant le départ.'
                  : 'Enter your bags, checked piece count, and fare tier to estimate your Turkish Airlines baggage fees from published tables before departure.'
            }</p>
          </div>
          <a href="${localizePath('/baggage-fee-calculator/?airline=Turkish%20Airlines', lang)}" class="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black inline-flex items-center gap-1.5 shrink-0">
            ${isZh ? 'Turkish Airlines 行李费用计算器' : isFr ? 'Calculateur de bagages Turkish Airlines' : 'Turkish Airlines baggage calculator'}
          </a>
        </section>
      ` : ''}

      <!-- Section 1: Carry-On Allowance -->
      <section class="space-y-3">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '1. 随身行李与个人物品行李额度' : isFr ? '1. Franchise bagage de cabine et article personnel' : '1. Carry-On & Personal Item Allowance'
        }</h2>
        <p class="text-xs text-slate-600">${
          isZh
            ? '标准票价下可免费携带或按规则带入客舱的物品：'
            : isFr
              ? 'Articles admis en cabine gratuitement ou sur les tarifs standards :'
              : 'Items permitted into the aircraft cabin free or on standard fares:'
        }</p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div class="flex items-center justify-between gap-1.5 flex-wrap">
              <span class="text-xs font-black uppercase tracking-wider text-slate-700">${
                isZh ? '个人物品' : isFr ? 'Article personnel' : 'Personal Item'
              }</span>
              <div class="flex items-center gap-1 flex-wrap">
                <span class="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">${
                  isZh ? '免费包含' : isFr ? 'Inclus gratuitement' : 'Included Free'
                }</span>
                ${!audit.hasPublishedPersonalDims ? `<span class="text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full">${isZh ? '未公布长×宽×高' : isFr ? 'Format L×l×H non publié' : 'L×W×H Not Published'}</span>` : ''}
              </div>
            </div>
            <div class="text-sm font-bold text-slate-900">${guide.limits.personalLimit}</div>
            <div class="text-[11px] font-semibold text-purple-800">${
              isZh ? '座椅下方尺寸核查：' : isFr ? 'Gabarit vérifié : ' : 'Under-seat audit: '
            }<span class="${audit.hasPublishedPersonalDims ? 'text-slate-700' : 'text-amber-800'}">${
              isZh ? audit.personalDimsSummaryZh : isFr ? audit.personalDimsSummaryFr : audit.personalDimsSummaryEn
            }</span></div>
            <p class="text-xs text-slate-600">${
              isZh
                ? isFlair
                  ? '必须能够完全放入前方座椅下方（随身小包、手提包、小型双肩包或电脑包）。'
                  : '必须能够完全放入前方乘客座椅下方。'
                : isFr
                  ? isFlair
                    ? 'Doit entrer complètement sous le siège devant vous (sac personnel, sac à main, petit sac à dos ou sac d’ordinateur).'
                    : 'Doit entrer complètement sous le siège devant vous.'
                  : isFlair
                    ? 'Must fit completely under the passenger seat in front of you (personal bag, purse, small backpack, or laptop bag).'
                    : 'Must fit completely under the passenger seat in front of you.'
            }</p>
          </div>

          <div class="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase tracking-wider text-purple-900">${
                isZh ? '标准随身行李' : isFr ? 'Bagage de cabine standard' : 'Standard Carry-On Roller'
              }</span>
              ${guide.fees.carryOnFee === 0
                ? `<span class="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">${isZh ? '标准票价免费包含' : isFr ? 'Inclus sur tarifs standards' : 'Included on Standard Fares'}</span>`
                : `<span class="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">${isZh ? `需额外付费（${fmtFee(guide.fees.carryOnFee, guide.fees.currencySymbol, guide.fees.currency, lang)}）` : isFr ? `Frais applicables (${fmtFee(guide.fees.carryOnFee, guide.fees.currencySymbol, guide.fees.currency, lang)})` : `Fee Applies (${guide.fees.currencySymbol}${guide.fees.carryOnFee})`}</span>`}
            </div>
            <div class="text-sm font-bold text-slate-900">${guide.limits.carryOnLimit}</div>
            <div class="text-xs font-semibold text-purple-900">
              ${isZh ? '限重标准：' : isFr ? 'Limite de poids :' : 'Weight Allowance:'} <strong>${guide.limits.carryOnWeightLimit}</strong>
            </div>
            <p class="text-xs text-slate-600">${
              isZh
                ? '须能顺利放入登机口行李测量框，并可由旅客自行举放进客舱头顶行李舱。'
                : isFr
                  ? 'Doit entrer dans le gabarit de contrôle à la porte d’embarquement et être rangé dans le coffre supérieur sans aide.'
                  : 'Must fit inside airport gate sizer bins and into overhead lockers unassisted.'
            }</p>
          </div>
        </div>

        ${guide.limits.notes ? `
          <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
            <strong>${isZh ? '重要政策提示：' : isFr ? 'Note de politique importante :' : 'Important Policy Note:'}</strong> ${guide.limits.notes}
          </div>
        ` : ''}
      </section>

      ${carryOnWeightSection ? `
        <section class="p-5 rounded-2xl bg-white border border-purple-200 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h2 class="text-lg font-black text-slate-900 tracking-tight">${carryOnWeightSection.heading}</h2>
            <span class="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">${
              isZh ? `已核查 ${carryOnWeightSection.verifiedDate}` : isFr ? `Vérifié le ${carryOnWeightSection.verifiedDate}` : `Verified ${carryOnWeightSection.verifiedDate}`
            }</span>
          </div>
          <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${carryOnWeightSection.officialLimitText}</p>
          <p class="text-xs text-slate-600 leading-relaxed">${carryOnWeightSection.enforcementText}</p>
          <div class="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 text-xs text-purple-950 leading-relaxed">${carryOnWeightSection.gatereadyTipText}</div>
        </section>
      ` : ''}

      <!-- Section 2: Checked Baggage Allowance & Fee Table -->
      <section class="space-y-3 pt-4 border-t border-slate-100">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '2. 托运行李限制与公开收费标准' : isFr ? '2. Limites de bagage enregistré et frais publiés' : '2. Checked Baggage Limits & Published Fees'
        }</h2>
        <p class="text-xs text-slate-600">${
          isZh
            ? '机场航站楼柜台托运的标准行李箱：'
            : isFr
              ? 'Valises standards enregistrées au comptoir de l’aéroport :'
              : 'Standard checked suitcases checked at the airport terminal counter:'
        }</p>

        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th class="py-3 px-4">${isZh ? '行李档位' : isFr ? 'Catégorie de bagage' : 'Luggage Tier'}</th>
                <th class="py-3 px-4">${isZh ? '标准限重' : isFr ? 'Limite de poids standard' : 'Standard Weight Limit'}</th>
                <th class="py-3 px-4">${isZh ? '公开费用' : isFr ? 'Frais publiés' : 'Published Fee'}</th>
                <th class="py-3 px-4">${isZh ? '说明' : isFr ? 'Notes' : 'Notes'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td class="py-3 px-4 font-bold text-slate-900">${isZh ? '第 1 件托运行李' : isFr ? '1er bagage enregistré' : '1st Checked Suitcase'}</td>
                <td class="py-3 px-4">${(guide.limits.checkedWeightLimit || (isZh || isFr ? '50 lb (23 kg)' : '50 lbs (23 kg)')).split(/[;；]/)[0]}</td>
                <td class="py-3 px-4 font-black text-purple-700">
                  ${fmtFee(guide.fees.firstCheckedFee, guide.fees.currencySymbol, guide.fees.currency, lang)}
                </td>
                <td class="py-3 px-4 text-slate-500 text-[11px]">${firstBagNote}</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-bold text-slate-900">${isZh ? '第 2 件托运行李' : isFr ? '2e bagage enregistré' : '2nd Checked Suitcase'}</td>
                <td class="py-3 px-4">${(guide.limits.checkedWeightLimit || (isZh || isFr ? '50 lb (23 kg)' : '50 lbs (23 kg)')).split(/[;；]/)[0]}</td>
                <td class="py-3 px-4 font-black text-purple-700">
                  ${fmtFee(guide.fees.secondCheckedFee, guide.fees.currencySymbol, guide.fees.currency, lang)}
                </td>
                <td class="py-3 px-4 text-slate-500 text-[11px]">${secondBagNote}</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-bold text-slate-900">${isZh ? audit.overweightRowLabelZh : isFr ? audit.overweightRowLabelFr : audit.overweightRowLabelEn}</td>
                <td class="py-3 px-4">${isZh ? audit.overweightThresholdZh : isFr ? audit.overweightThresholdFr : audit.overweightThresholdEn}</td>
                <td class="py-3 px-4 font-black text-rose-600">
                  +${fmtFee(guide.fees.overweightFee51to70lbs, guide.fees.currencySymbol, guide.fees.currency, lang)}
                </td>
                <td class="py-3 px-4 text-slate-500 text-[11px]">${isZh ? '机场柜台按每件超重行李加收' : isFr ? 'Facturé par bagage en surpoids au comptoir d’aéroport' : 'Charged per overweight piece at the airport counter'}</td>
              </tr>
              ${guide.fees.oversizeFee ? `
                <tr>
                  <td class="py-3 px-4 font-bold text-slate-900">${isZh ? audit.oversizeLabelZh : isFr ? audit.oversizeLabelFr : audit.oversizeLabelEn}</td>
                  <td class="py-3 px-4">${isZh ? audit.oversizeThresholdZh : isFr ? audit.oversizeThresholdFr : audit.oversizeThresholdEn}</td>
                  <td class="py-3 px-4 font-black text-rose-600">
                    +${fmtFee(guide.fees.oversizeFee, guide.fees.currencySymbol, guide.fees.currency, lang)}
                  </td>
                  <td class="py-3 px-4 text-slate-500 text-[11px]">${isZh ? '尺寸超出航空公司公布的标准行李尺寸上限' : isFr ? 'Dimensions dépassant le format standard publié du transporteur' : 'Dimensions exceeding the carrier’s published standard size limit'}</td>
                </tr>
              ` : ''}
            </tbody>
          </table>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <strong class="block text-slate-900 font-bold mb-1">${isZh ? '标准最大尺寸限制：' : isFr ? 'Dimensions maximales standards :' : 'Standard Maximum Dimensions:'}</strong>
            <p class="text-slate-600">${guide.limits.checkedLimit}</p>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <strong class="block text-slate-900 font-bold mb-1">${isZh ? '重量分档标准：' : isFr ? 'Tranches de poids autorisées :' : 'Weight Allowance Bands:'}</strong>
            <p class="text-slate-600">${guide.limits.checkedWeightLimit}</p>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-950 space-y-1">
          <strong class="block font-bold text-indigo-900">${isZh ? '收费规则与细节说明：' : isFr ? 'Règles de tarification et précisions :' : 'Fee Rules & Details:'}</strong>
          <p class="leading-relaxed">${guide.fees.feeNotes}</p>
        </div>
      </section>

      ${cabinBreakdown ? `
        <section class="space-y-3 pt-4 border-t border-slate-100">
          <h2 class="text-xl font-black text-slate-900 tracking-tight">${
            isZh ? `${guide.name} 各舱位行李额度明细` : isFr ? `Franchise de bagages ${guide.name} par classe de cabine` : `${guide.name} Baggage Allowance by Cabin Class`
          }</h2>
          <p class="text-xs text-slate-600">${
            isZh
              ? '按经济舱、商务舱与头等舱分别列出的随身行李与托运行李额度。'
              : isFr
                ? 'Limites distinctes en cabine et en soute pour les classes Économie, Affaires et Première Classe.'
                : 'Carry-on and checked bag limits broken out separately across Economy, Business, and First Class cabins.'
          }</p>
          <div class="overflow-x-auto rounded-2xl border border-slate-200">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                <tr>
                  <th class="py-3 px-4">${isZh ? '客舱舱位' : isFr ? 'Classe de cabine' : 'Cabin Class'}</th>
                  <th class="py-3 px-4">${isZh ? '随身行李额度' : isFr ? 'Franchise bagage de cabine' : 'Carry-On Allowance'}</th>
                  <th class="py-3 px-4">${isZh ? '托运行李额度' : isFr ? 'Franchise bagage enregistré' : 'Checked Baggage Allowance'}</th>
                  <th class="py-3 px-4">${isZh ? '单件上限与超重费' : isFr ? 'Plafond par pièce et surpoids' : 'Single-Piece Limit &amp; Overweight'}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${cabinBreakdown.map(row => `
                  <tr>
                    <td class="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">${row.cabin}</td>
                    <td class="py-3 px-4 leading-relaxed">${row.carryOn}</td>
                    <td class="py-3 px-4 leading-relaxed">${row.checkedAllowance}</td>
                    <td class="py-3 px-4 text-slate-500 text-[11px] leading-relaxed">${row.overweightCap}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      ` : ''}

      ${porterComparisonRows ? `
        <section class="space-y-3 pt-4 border-t border-slate-100">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-xl font-black text-slate-900 tracking-tight">${
                isZh ? 'PorterClassic Basic 与 PorterClassic Standard 行李规定对比' : isFr ? 'Comparatif des bagages PorterClassic Basic vs PorterClassic Standard' : 'PorterClassic Basic vs PorterClassic Standard Baggage Comparison'
              }</h2>
              <p class="text-xs text-slate-600">${
                isZh ? 'Porter Airlines 各票价类型随身行李与托运行李额度官方对比。' : isFr ? 'Comparaison officielle des franchises cabine et soute par famille tarifaire Porter Airlines.' : 'Official fare-tier carry-on and checked bag comparison for Porter Airlines tickets.'
              }</p>
            </div>
            <span class="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">${
              isZh ? '已核查 2026 年 11 月 27 日' : isFr ? 'Vérifié le 27 novembre 2026' : 'Verified November 27, 2026'
            }</span>
          </div>
          <div class="overflow-x-auto rounded-2xl border border-slate-200">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                <tr>
                  <th class="py-3 px-4">${isZh ? 'Porter 票价档位' : isFr ? 'Tarif Porter' : 'Porter Fare Tier'}</th>
                  <th class="py-3 px-4">${isZh ? '个人物品' : isFr ? 'Article personnel' : 'Personal Item'}</th>
                  <th class="py-3 px-4">${isZh ? '头顶随身行李' : isFr ? 'Bagage de cabine en coffre' : 'Overhead Carry-On'}</th>
                  <th class="py-3 px-4">${isZh ? '托运行李' : isFr ? 'Bagage enregistré' : 'Checked Baggage'}</th>
                  <th class="py-3 px-4">${isZh ? '核心规则' : isFr ? 'Règle clé' : 'Key Rule'}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${porterComparisonRows.map(row => `
                  <tr>
                    <td class="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">${row.fareName}</td>
                    <td class="py-3 px-4 leading-relaxed">${row.personalItem}</td>
                    <td class="py-3 px-4 leading-relaxed font-semibold">${row.carryOn}</td>
                    <td class="py-3 px-4 leading-relaxed">${row.checkedBags}</td>
                    <td class="py-3 px-4 text-slate-500 text-[11px] leading-relaxed">${row.notes}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      ` : ''}

      <!-- Section 3: Fare Family Baggage Comparison Table -->
      ${fareFamilies.length > 0 ? `
        <section class="space-y-4 pt-4 border-t border-slate-100">
          <h2 class="text-xl font-black text-slate-900 tracking-tight">${
            isZh ? `3. ${guide.name} 票价类型行李额度对比` : isFr ? `3. Comparatif des familles tarifaires ${guide.name}` : `3. ${guide.name} Fare Family Baggage Comparison`
          }</h2>
          <p class="text-xs text-slate-600">${
            regionalSections.length > 1
              ? isZh
                ? '不同票价类型与航线区域的行李额度有所差异。以下是各区域公开票价类型的随身行李与托运行李对比：'
                : isFr
                  ? 'Les franchises varient selon la catégorie de billet et la région de liaison. Voici les différences publiées entre les familles tarifaires par région :'
                  : 'Allowances vary by ticket tier and route region. Here is how carry-on and checked luggage differ across published fare families by region:'
              : isZh
                ? '行李额度会随票价类型而变化。以下是不同票价的随身行李与托运行李差异：'
                : isFr
                  ? 'Les franchises varient selon la catégorie de billet. Voici comment diffèrent les bagages de cabine et enregistrés :'
                  : 'Allowances vary by ticket tier. Here is how carry-on and checked luggage differ across published fare families:'
          }</p>

          <div class="space-y-5">
            ${(regionalSections.length > 1
              ? regionalSections
              : [{ region: null, regionLabel: '', families: fareFamilies }]
            ).map(section => `
              <div class="space-y-2">
                ${section.regionLabel ? `
                  <h3 class="text-xs sm:text-sm font-black uppercase tracking-wider text-purple-900 bg-purple-50 border border-purple-200 px-3 py-1.5 rounded-xl inline-block">${section.regionLabel}</h3>
                ` : ''}
                <div class="overflow-x-auto rounded-2xl border border-slate-200">
                  <table class="w-full text-left text-xs">
                    <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                      <tr>
                        <th class="py-3 px-4">${isZh ? '票价类型' : isFr ? 'Famille tarifaire' : 'Fare Family'}</th>
                        <th class="py-3 px-4">${isZh ? '随身行李额度' : isFr ? 'Bagage de cabine' : 'Carry-On Allowance'}</th>
                        <th class="py-3 px-4">${isZh ? '第 1 件托运行李' : isFr ? '1er bagage enregistré' : '1st Checked Bag'}</th>
                        <th class="py-3 px-4">${isZh ? '第 2 件托运行李' : isFr ? '2e bagage enregistré' : '2nd Checked Bag'}</th>
                        <th class="py-3 px-4">${isZh ? '票价说明' : isFr ? 'Notes tarifaires' : 'Fare Notes'}</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-slate-700">
                      ${section.families.map(fam => `
                        <tr class="${fam.isDefault ? 'bg-purple-50/40' : ''}">
                          <td class="py-3.5 px-4 font-bold text-slate-900">
                            ${fam.name} ${fam.isDefault ? `<span class="text-[9px] font-black uppercase bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded">${isZh ? '标准' : isFr ? 'Standard' : 'Standard'}</span>` : ''} ${fam.checkedWeightCapLbs === 70 ? `<span class="text-[9px] font-bold bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded">${isZh || isFr ? '70 lb / 32 kg' : '70 lbs / 32 kg'}</span>` : ''}
                          </td>
                          <td class="py-3.5 px-4">
                            ${fam.carryOnAllowed
                              ? `<span class="font-semibold text-emerald-700">${isZh ? '已包含' : isFr ? 'Inclus' : 'Included'} ${fam.carryOnFee > 0 ? `(${fmtFee(fam.carryOnFee, guide.fees.currencySymbol, guide.fees.currency, lang)})` : (isZh ? '免费' : isFr ? 'Gratuit' : 'Free')}</span>`
                              : `<span class="font-semibold text-rose-600">${fam.carryOnRestrictionNotice || (isZh ? '仅限个人物品' : isFr ? 'Article personnel seulement' : 'Personal Item Only')}</span>`}
                          </td>
                          <td class="py-3.5 px-4">
                            ${fam.includedCheckedBags >= 1
                              ? `<span class="font-bold text-emerald-700">${isZh ? '免费包含（第 1 件）' : isFr ? 'Inclus gratuit (1er)' : 'Included Free (1st)'}</span>`
                              : `<span class="font-semibold text-slate-700">${fam.firstCheckedFee === 0 ? (isZh ? '已包含' : isFr ? 'Inclus' : 'Included') : fmtFee(fam.firstCheckedFee, guide.fees.currencySymbol, guide.fees.currency, lang)}</span>`}
                          </td>
                          <td class="py-3.5 px-4">
                            ${fam.includedCheckedBags >= 2
                              ? `<span class="font-bold text-emerald-700">${isZh ? '免费包含（第 2 件）' : isFr ? 'Inclus gratuit (2e)' : 'Included Free (2nd)'}</span>`
                              : `<span class="font-semibold text-slate-700">${fam.secondCheckedFee === 0 ? (isZh ? '已包含' : isFr ? 'Inclus' : 'Included') : fmtFee(fam.secondCheckedFee, guide.fees.currencySymbol, guide.fees.currency, lang)}</span>`}
                          </td>
                          <td class="py-3.5 px-4 text-slate-500 text-[11px] max-w-xs leading-relaxed">
                            ${fam.fareNote}
                          </td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}

      ${sportsSection ? `
        <section class="space-y-3 pt-4 border-t border-slate-100">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-xl font-black text-slate-900 tracking-tight">${guide.name} — ${sportsSection.heading}</h2>
            <span class="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">${
              isZh ? `已核查 ${sportsSection.verifiedDate}` : isFr ? `Vérifié le ${sportsSection.verifiedDate}` : `Verified ${sportsSection.verifiedDate}`
            }</span>
          </div>
          <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${sportsSection.intro}</p>
          <div class="grid grid-cols-1 gap-2.5 text-xs">
            ${sportsSection.rules.map(rule => `
              <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div class="font-bold text-slate-900">${rule.label}</div>
                <p class="text-slate-600 leading-relaxed">${rule.detail}</p>
              </div>
            `).join('')}
          </div>
          <div class="text-xs">
            <a href="${sportsSection.sourceUrl}" target="_blank" rel="noopener noreferrer" class="text-purple-700 hover:text-purple-900 font-bold underline">
              ${isZh ? '官方来源：' : isFr ? 'Source officielle :' : 'Official Source:'} ${sportsSection.sourceLabel} ↗
            </a>
          </div>
        </section>
      ` : ''}

      <section class="space-y-3 pt-4 border-t border-slate-100">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? `常见问题：${guide.name} 行李规定` : isFr ? `Foire aux questions : Bagages ${guide.name}` : `Frequently Asked Questions: ${guide.name} Baggage`
        }</h2>
        <div class="space-y-3 text-xs">
          ${airlineFaqs.map(item => `
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <h3 class="font-bold text-slate-900">${item.question}</h3>
              <p class="text-slate-600 leading-relaxed">${item.answer}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Section 4: Data Integrity Disclaimer & Trust Standards -->
      <section class="p-5 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700 space-y-2">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <strong class="text-slate-900 font-bold">${
            isZh ? 'GateReady 官方数据参考标准' : isFr ? 'Norme de source officielle GateReady' : 'GateReady Policy Source Standard'
          }</strong>
          <span class="text-emerald-700 font-bold">${
            isZh ? `已核查 ${guide.fees.lastVerified}` : isFr ? `Vérifié le ${guide.fees.lastVerified}` : `Verified ${guide.fees.lastVerified}`
          }</span>
        </div>
        <p class="leading-relaxed">
          ${isZh
            ? '费用数据为根据航司公开费率表整理的估算值。动态定价、票价类型、季节性航线规定、常旅客会籍及代码共享实际承运方规则均可能不同 — 订票前请务必在航司官网最终确认。'
            : isFr
              ? 'Estimation tirée des barèmes publiés par les compagnies aériennes. La tarification dynamique, les familles tarifaires, les liaisons saisonnières, le statut de fidélité et les vols en partage de code varient — confirmez toujours au moment de réserver ou sur le site officiel du transporteur.'
              : "Estimate from published airline fee tables. Dynamic pricing, fare families, route/seasonal rules, loyalty status, and codeshare operating-carrier terms vary — always confirm at booking or on the carrier's official website."}
        </p>
        <div class="pt-1 flex items-center justify-between flex-wrap gap-3">
          <span class="inline-flex items-center flex-wrap gap-1.5">
            ${
              guide.fees.officialBaggagePageUrl
                ? `<a href="${guide.fees.officialBaggagePageUrl}" target="_blank" rel="noopener noreferrer" class="text-purple-700 hover:text-purple-900 font-bold underline">${
                    isZh
                      ? `来源：${guide.name} 官方行李政策 ↗`
                      : isFr
                        ? `Source : politique bagages officielle ${guide.name} ↗`
                        : `Source: ${guide.name} official baggage policy ↗`
                  }</a>`
                : ''
            }
            ${
              guide.fees.lastVerified
                ? `<span class="text-slate-600">${guide.fees.officialBaggagePageUrl ? '· ' : ''}${
                    isZh
                      ? `已核查 ${guide.fees.lastVerified}`
                      : isFr
                        ? `Vérifié le ${guide.fees.lastVerified}`
                        : `Verified ${guide.fees.lastVerified}`
                  }</span>`
                : ''
            }
          </span>
          <a href="${localizePath('/contact/', lang)}" class="text-slate-600 hover:text-purple-700 font-medium underline">
            ${isZh ? '发现数据有误？联系我们' : isFr ? 'Signaler une erreur ? Contactez-nous' : 'Spotted an error? Contact us'}
          </a>
        </div>
      </section>

      <!-- Section 5: Interactive Tools & Contextual Packing Links -->
      <section class="p-6 rounded-3xl bg-purple-600 text-white space-y-3">
        <h3 class="text-lg font-black tracking-tight">${
          isZh ? `为您的 ${guide.name} 航班从容打包` : isFr ? `Préparez vos valises avec confiance pour votre vol ${guide.name}` : `Pack with Confidence for Your ${guide.name} Flight`
        }</h3>
        <p class="text-xs text-purple-100 leading-relaxed max-w-xl">
          ${isZh
            ? `GateReady 会预填 ${guide.name} 的精确随身行李尺寸标准，自动扣除空箱自重（皮重），并核对液体安检合规性。`
            : isFr
              ? `GateReady précalibre les dimensions exactes de bagage de cabine chez ${guide.name}, déduit le poids à vide (tare) et vérifie la règle 3-1-1 sur les liquides.`
              : `GateReady pre-calibrates ${guide.name}'s exact carry-on dimensions, deducts suitcase tare weight, and verifies liquid compliance.`}
        </p>
        <div class="flex flex-wrap gap-2.5 pt-2">
          <a href="${localizePath(`/?action=new_trip&mode=PLANE&carrier=${encodeURIComponent(guide.name)}`, lang)}" class="h-9 px-4 rounded-xl bg-white text-purple-950 font-black text-xs inline-flex items-center justify-center hover:bg-purple-50">
            ${isZh ? `创建 ${guide.name} 行程` : isFr ? `Créer un voyage ${guide.name}` : `Create Trip with ${guide.name}`}
          </a>
          <a href="${localizePath(getAirlineCalculatorPath(rawGuide), lang)}" class="h-9 px-4 rounded-xl bg-purple-800 text-white font-bold text-xs inline-flex items-center justify-center hover:bg-purple-900">
            ${isZh ? `${guide.name} 费用计算器` : isFr ? `Calculateur ${guide.name}` : `${guide.name} Fee Calculator`}
          </a>
          <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/80 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? `全部航司计算器 (${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT})` : isFr ? `Tous les tarifs (${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT})` : 'All-Airlines Calculator'}
          </a>
          <a href="${localizePath('/packing-list-7-day/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/80 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? '7 天行李打包清单' : isFr ? 'Liste bagage 7 jours' : '7-Day Packing Checklist'}
          </a>
          <a href="${localizePath('/carry-on-checker/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/80 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? '随身行李检查器' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}
          </a>
          <a href="${localizePath('/personal-item-checker/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/80 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? '个人物品检查器' : isFr ? 'Article personnel' : 'Personal-Item Checker'}
          </a>
          <a href="${localizePath('/tsa-liquids-checker/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/80 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? 'TSA / CATSA 液体检查' : isFr ? 'Liquides TSA / ACSTA' : 'TSA 3-1-1 Checker'}
          </a>
          <a href="${localizePath('/tare-weight/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/70 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? '空箱自重（皮重）指南' : isFr ? 'Guide poids tare' : 'Tare Weight Guide'}
          </a>
          <a href="${localizePath('/cabin-intel/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/70 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? '客舱行李舱指南' : isFr ? 'Dimensions coffres avion' : 'Aircraft Cabin Intel'}
          </a>
          <a href="${localizePath('/pricing/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/70 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? '方案与云端同步' : isFr ? 'Forfaits GateReady' : 'Plans & Sync'}
          </a>
          <a href="${localizePath('/airlines/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/60 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? `全部 ${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 家已归档)` : isFr ? `Toutes les ${ACTIVE_AIRLINE_COUNT} compagnies (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `All ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived)`}
          </a>
        </div>
      </section>

      ${nearMissPeers.length > 0 ? `
        <section class="p-5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-3">
          <div class="text-[11px] font-black uppercase tracking-wider text-purple-800">${
            isZh ? '对比相似航空公司与工具' : isFr ? 'Comparer des compagnies similaires et outils' : 'Compare Similar Airlines & Tools'
          }</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            ${nearMissPeers.map(peer => `
              <a href="${localizePath(peer.canonicalPath, lang)}" class="p-3 rounded-xl bg-white border border-purple-200 hover:border-purple-400 block space-y-1">
                <div class="font-bold text-slate-900">${peer.flag} ${peer.name} →</div>
                <div class="text-[11px] text-slate-600">${isZh ? '个人物品：' : isFr ? 'Article personnel :' : 'Personal item:'} ${peer.limits.personalLimit.split(' — ')[0].split(' - ')[0].trim()}</div>
              </a>
            `).join('')}
            <a href="${localizePath('/personal-item-checker/', lang)}" class="p-3 rounded-xl bg-white border border-purple-200 hover:border-purple-400 block space-y-1">
              <div class="font-bold text-purple-900">${isZh ? '个人物品尺寸检查器 →' : isFr ? 'Vérificateur d’article personnel →' : 'Personal-Item Size Checker →'}</div>
              <div class="text-[11px] text-slate-600">${isZh ? `对比 ${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 家已归档)` : isFr ? `Comparez ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `Check L × W × H across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived)`}</div>
            </a>
            <a href="${localizePath(getAirlineCalculatorPath(rawGuide), lang)}" class="p-3 rounded-xl bg-white border border-purple-200 hover:border-purple-400 block space-y-1">
              <div class="font-bold text-purple-900">${isZh ? `${guide.name} 费用计算器 →` : isFr ? `Calculateur ${guide.name} →` : `${guide.name} Fee Calculator →`}</div>
              <div class="text-[11px] text-slate-600">${isZh ? '估算第 1 件、第 2 件及超重费' : isFr ? 'Estimez vos frais exacts' : 'Estimate 1st, 2nd & overweight fees'}</div>
            </a>
          </div>
        </section>
      ` : ''}
    </div>
  `;
}

export function getAirlineIndexPageHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const regionOrder: Array<'Canada' | 'USA' | 'Europe' | 'Asia' | 'Latin America' | 'Africa'> = [
    'Canada',
    'USA',
    'Europe',
    'Asia',
    'Latin America',
    'Africa'
  ];
  const regionTitles: Record<string, string> = isZh
    ? {
        Canada: '加拿大航空公司（5 家现役航司）',
        USA: '美国航空公司（10 家现役 · 1 家已归档）',
        Europe: '欧洲航空公司（22 家现役航司）',
        Asia: '亚洲、中东与太平洋航空公司（31 家现役航司）',
        'Latin America': '拉丁美洲航空公司（4 家现役航司）',
        Africa: '非洲航空公司（3 家现役航司）'
      }
    : isFr
      ? {
          Canada: 'Compagnies aériennes canadiennes (5 transporteurs actifs)',
          USA: 'Compagnies aériennes américaines (10 actives · 1 archivée)',
          Europe: 'Compagnies aériennes européennes (22 transporteurs actifs)',
          Asia: 'Compagnies d’Asie, Moyen-Orient et Pacifique (31 transporteurs actifs)',
          'Latin America': 'Compagnies d’Amérique latine (4 transporteurs actifs)',
          Africa: 'Compagnies d’Afrique (3 transporteurs actifs)'
        }
      : {
          Canada: 'Canadian Airlines (5 Active Carriers)',
          USA: 'United States Airlines (10 Active · 1 Archived)',
          Europe: 'European Airlines (22 Active Carriers)',
          Asia: 'Asia, Middle East & Pacific Airlines (31 Active Carriers)',
          'Latin America': 'Latin American Airlines (4 Active Carriers)',
          Africa: 'African Airlines (3 Active Carriers)'
        };

  const localizedGuides = AIRLINE_GUIDES.map((g) => getLocalizedAirlineGuide(g, lang));

  const sectionsHtml = regionOrder.map((region) => {
    const airlines = localizedGuides.filter((a) => a.region === region);
    const rows = airlines.map((a) => {
      const isArchived = isArchivedAirlineGuide(a);
      return `
      <tr class="${isArchived ? 'bg-amber-50/70 hover:bg-amber-50' : 'hover:bg-purple-50/40'} transition-colors">
        <td class="py-3 px-4 font-bold text-slate-900 flex items-center gap-2 flex-wrap">
          <span class="text-lg">${a.flag}</span>
          <a href="${localizePath(a.canonicalPath, lang)}" class="hover:text-purple-600 underline">${a.name}</a>
          ${isArchived ? `<span class="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">${isZh ? '已归档' : isFr ? 'Archivée' : 'Archived'}</span>` : ''}
        </td>
        <td class="py-3 px-4 text-slate-600">${a.limits.carryOnLimit.split(/[（(]/)[0].trim()}</td>
        <td class="py-3 px-4 font-bold ${/no|aucune|无固定/i.test(a.limits.carryOnWeightLimit || '') ? 'text-emerald-700' : 'text-purple-900'}">
          ${a.limits.carryOnWeightLimit
            ? (/[（(]/.test(a.limits.carryOnWeightLimit) ? a.limits.carryOnWeightLimit.split(/[（(]/)[0].trim() : a.limits.carryOnWeightLimit.split(/[;；]/)[0].trim())
            : (isZh ? '按航司规则执行' : isFr ? 'Règle applicable' : 'Rule applies')}
        </td>
        <td class="py-3 px-4 font-black text-purple-700">
          <div>${fmtFee(a.fees.firstCheckedFee, a.fees.currencySymbol, a.fees.currency, lang)}</div>
          <div class="text-[10px] font-normal text-slate-500 whitespace-normal max-w-[220px] leading-snug mt-0.5">${getBaselineFirstBagContext(a.id, lang)}</div>
        </td>
        <td class="py-3 px-4 text-emerald-700 font-semibold whitespace-nowrap">${
          isZh ? `已核查 ${a.fees.lastVerified}` : isFr ? `Vérifié le ${a.fees.lastVerified}` : `Verified ${a.fees.lastVerified}`
        }</td>
        <td class="py-3 px-4 text-right">
          <a href="${localizePath(a.canonicalPath, lang)}" class="text-xs font-bold text-purple-600 hover:text-purple-800">
            ${isZh ? '查看指南 →' : isFr ? 'Voir le guide →' : 'View Guide →'}
          </a>
        </td>
      </tr>
    `;
    }).join('');

    return `
      <section class="space-y-3 pt-4">
        <h2 class="text-lg font-black text-slate-900 tracking-tight">${regionTitles[region]}</h2>
        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th class="py-3 px-4">${isZh ? '航空公司' : isFr ? 'Compagnie aérienne' : 'Airline'}</th>
                <th class="py-3 px-4">${isZh ? '随身行李尺寸' : isFr ? 'Format bagage de cabine' : 'Carry-On Size'}</th>
                <th class="py-3 px-4">${isZh ? '随身行李限重' : isFr ? 'Plafond poids cabine' : 'Carry-On Weight Cap'}</th>
                <th class="py-3 px-4">${isZh ? '第 1 件托运行李' : isFr ? '1er bagage enregistré' : '1st Checked Bag'}</th>
                <th class="py-3 px-4">${isZh ? '政策核查' : isFr ? 'Vérification' : 'Policy Verified'}</th>
                <th class="py-3 px-4 text-right">${isZh ? '详情' : isFr ? 'Détails' : 'Details'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${rows}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }).join('');

  return `
    <div class="space-y-6">
      <div class="p-5 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs sm:text-sm text-purple-950 leading-relaxed space-y-1">
        <div class="text-[11px] font-black uppercase tracking-wider text-purple-700">${
          isZh
            ? `${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 份归档 · 核查至 2026 年 12 月 18 日`
            : isFr
              ? `${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée · Audits jusqu’au 18 décembre 2026`
              : `${ACTIVE_AIRLINE_COUNT} Active + ${ARCHIVED_AIRLINE_COUNT} Archived · Audited through December 18, 2026`
        }</div>
        <p>${
          isZh
            ? `GateReady 收录了 <strong>${ACTIVE_AIRLINE_COUNT} 家现役航空公司 + ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南</strong>（Spirit Airlines，已于 2026 年 5 月 2 日停飞）：加拿大（5）、美国（10 家现役 + 1 家归档）、欧洲（22）、亚太与中东（31）、拉丁美洲（4）及非洲（3）。绝大多数美加传统航司不设固定随身行李重量上限（前提是您能自行将其举入头顶行李舱），而欧洲、亚太、拉美及非洲航司通常严格执行 11 至 26.4 lb（5–12 kg）限重，且 Basic、UltraBasic 或 Light 票价往往仅允许携带座椅下方个人物品（${AUDITED_PERSONAL_DIM_COUNT} 家航司公布了明确的长 × 宽 × 高尺寸，${UNVERIFIED_PERSONAL_DIM_COUNT} 家未公布尺寸框数据——我们会如实标明，绝不凭空编造）。数据核查至 2026 年 12 月 18 日 — 订票前请务必结合具体航线、票价类型和实际承运航司规则最终确认。`
            : isFr
              ? `GateReady répertorie les dimensions publiées des gabarits de bagage de cabine, plafonds de poids et frais de bagages enregistrés pour <strong>${ACTIVE_AIRLINE_COUNT} transporteurs actifs + ${ARCHIVED_AIRLINE_COUNT} guide historique archivé</strong> (Spirit Airlines, qui a cessé ses vols le 2 mai 2026) : Canada (5), États-Unis (10 actives + 1 archivée), Europe (22), Asie-Pacifique / Moyen-Orient (31), Amérique latine (4) et Afrique (3). La majorité des grands transporteurs canadiens et américains n’imposent aucune limite de poids fixe en cabine (il faut pouvoir hisser le sac seul), tandis que l’Europe, l’Asie, l’Amérique latine et l’Afrique appliquent souvent 11 à 26,4 lb (5–12 kg) et les tarifs Base/UltraBasic/Light limitent souvent à l’article personnel sous le siège (${AUDITED_PERSONAL_DIM_COUNT} fiches publient des dimensions L × l × H précises, tandis que ${UNVERIFIED_PERSONAL_DIM_COUNT} n’en publient pas — signalé clairement sans rien inventer). Audité jusqu’au 18 décembre 2026 — confirmez toujours votre liaison, famille tarifaire et transporteur exploitant.`
              : `GateReady indexes published carry-on sizer dimensions, weight limits, and checked bag fees across <strong>${ACTIVE_AIRLINE_COUNT} active carriers + ${ARCHIVED_AIRLINE_COUNT} archived historical guide</strong> (Spirit Airlines, which ceased flight operations May 2, 2026): Canada (5), the United States (10 active + 1 archived), Europe (22), Asia-Pacific &amp; the Middle East (31), Latin America (4), and Africa (3). Most US and Canadian legacy carriers allow carry-on bags with no fixed weight cap (provided you can lift them overhead unassisted), whereas European, Asia-Pacific, Latin American, and African carriers enforce 11 to 26.4 lb (5–12 kg) limits and Basic, UltraBasic, or Light fares often permit an under-seat personal item only (${AUDITED_PERSONAL_DIM_COUNT} airlines publish verified L × W × H boxes while ${UNVERIFIED_PERSONAL_DIM_COUNT} omit box dimensions—flagged clearly rather than invented). Audited through December 18, 2026 — always confirm route, fare family, and operating carrier rules at booking.`
        }</p>
      </div>

      ${sectionsHtml}

      <div class="pt-6 border-t border-slate-200 flex flex-wrap gap-4 text-xs font-bold">
        <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="text-purple-600 hover:underline">${isZh ? '→ 交互式行李费用计算器' : isFr ? '→ Calculateur interactif de frais de bagages' : '→ Interactive Baggage Fee Calculator'}</a>
        <a href="${localizePath('/carry-on-checker/', lang)}" class="text-purple-600 hover:underline">${isZh ? '→ 随身行李尺寸与限重检查器' : isFr ? '→ Vérificateur format et poids cabine' : '→ Carry-On Size &amp; Weight Checker'}</a>
        <a href="${localizePath('/personal-item-checker/', lang)}" class="text-purple-600 hover:underline">${isZh ? '→ 座椅下方个人物品尺寸检查器' : isFr ? '→ Vérificateur article personnel sous le siège' : '→ Personal-Item Size Checker'}</a>
        <a href="${localizePath('/tsa-liquids-checker/', lang)}" class="text-purple-600 hover:underline">${isZh ? '→ TSA / CATSA 3-1-1 液体规则检查器' : isFr ? '→ Vérificateur de liquides TSA / ACSTA' : '→ TSA 3-1-1 Liquids Checker'}</a>
        <a href="${localizePath('/packing-list-7-day/', lang)}" class="text-purple-600 hover:underline">${isZh ? '→ 7 天随身行李打包清单' : isFr ? '→ Liste de bagages cabine 7 jours' : '→ 7-Day Carry-On Packing List'}</a>
        <a href="${localizePath('/tare-weight/', lang)}" class="text-purple-600 hover:underline">${isZh ? '→ 什么是行李箱空箱自重（皮重）？' : isFr ? '→ Qu’est-ce que le poids à vide (tare) ?' : '→ What is Luggage Tare Weight?'}</a>
        <a href="${localizePath('/cabin-intel/', lang)}" class="text-purple-600 hover:underline">${isZh ? '→ 机型客舱与行李舱情报' : isFr ? '→ Dimensions des coffres avion' : '→ Aircraft Cabin Intel'}</a>
        <a href="${localizePath('/pricing/', lang)}" class="text-purple-600 hover:underline">${isZh ? '→ GateReady 方案与云端同步' : isFr ? '→ Forfaits et synchronisation GateReady' : '→ GateReady Plans &amp; Sync'}</a>
        <a href="${localizePath('/entry-requirements/', lang)}" class="text-purple-600 hover:underline">${isZh ? '→ 国际入境规定与护照要求' : isFr ? '→ Exigences d’entrée et passeport' : '→ International Travel Entry Rules'}</a>
      </div>
    </div>
  `;
}

export function getBaggageFeeCalculatorHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const localizedGuides = AIRLINE_GUIDES.map((g) => getLocalizedAirlineGuide(g, lang));

  const allPolicyRows = localizedGuides.map((g) => {
    const isArchived = isArchivedAirlineGuide(g);
    return `
    <tr class="${isArchived ? 'bg-amber-50/70' : ''}">
      <td class="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
        <a href="${localizePath(g.canonicalPath, lang)}" class="underline hover:text-purple-700">${g.name}</a>
        ${isArchived ? `<span class="ml-1.5 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">${isZh ? '已归档' : isFr ? 'Archivée' : 'Archived'}</span>` : ''}
      </td>
      <td class="py-3 px-4 ${g.fees.carryOnFee === 0 ? 'text-emerald-700' : 'text-amber-800'} font-bold whitespace-nowrap">${fmtFee(g.fees.carryOnFee, g.fees.currencySymbol, g.fees.currency, lang)}</td>
      <td class="py-3 px-4 font-bold">
        <div class="whitespace-nowrap">${fmtFee(g.fees.firstCheckedFee, g.fees.currencySymbol, g.fees.currency, lang)}</div>
        <div class="text-[10px] font-normal text-slate-500 whitespace-normal max-w-[220px] leading-snug mt-0.5">${getBaselineFirstBagContext(g.id, lang)}</div>
      </td>
      <td class="py-3 px-4 whitespace-nowrap">${fmtFee(g.fees.secondCheckedFee, g.fees.currencySymbol, g.fees.currency, lang)}</td>
      <td class="py-3 px-4 text-rose-600 font-bold whitespace-nowrap">+${fmtFee(g.fees.overweightFee51to70lbs, g.fees.currencySymbol, g.fees.currency, lang)}</td>
      <td class="py-3 px-4 text-emerald-700 font-semibold whitespace-nowrap">${g.fees.lastVerified}</td>
    </tr>
  `;
  }).join('');

  const guideLinks = isZh
    ? SEARCH_STRENGTHENED_GUIDE_LINKS_ZH
    : isFr
      ? SEARCH_STRENGTHENED_GUIDE_LINKS_FR
      : SEARCH_STRENGTHENED_GUIDE_LINKS;
  const popularGuideLinksHtml = guideLinks.map((link) => `
    <a href="${localizePath(link.href, lang)}" class="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 transition-colors block space-y-1">
      <div class="font-bold text-purple-700 text-xs underline">${link.anchorText} →</div>
      <p class="text-[11px] text-slate-600 leading-snug">${link.summary}</p>
    </a>
  `).join('');

  return `
    <div class="space-y-6">
      <section class="p-5 rounded-2xl bg-white border border-purple-200 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2">
        <div class="text-[11px] font-black uppercase tracking-wider text-purple-700">${
          isZh
            ? `免费航司行李费用估算器 · ${ACTIVE_AIRLINE_COUNT} 家现役航空公司 (+${ARCHIVED_AIRLINE_COUNT} 家已归档)`
            : isFr
              ? `Estimateur gratuit de frais de bagages · ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)`
              : `Free Airline Baggage Fee Estimator · ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived)`
        }</div>
        <p>${isZh ? CALCULATOR_INTRO_COPY_ZH : isFr ? CALCULATOR_INTRO_COPY_FR : CALCULATOR_INTRO_COPY}</p>
      </section>

      <div class="p-5 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs sm:text-sm text-purple-950 leading-relaxed space-y-1">
        <div class="text-[11px] font-black uppercase tracking-wider text-purple-700">${
          isZh ? '公开航司费用摘要 · 核查区间 2026 年 11 月 26 日 – 12 月 18 日' : isFr ? 'Résumé des frais publiés · Vérifiés du 26 nov. au 18 déc. 2026' : 'Published Airline Fee Summary · Verified Nov 26 – Dec 18, 2026'
        }</div>
        <p>${
          isZh
            ? '<strong>独立行李费用计算器：</strong> 众多北美传统航司对第 1 件托运行李收取线上预付 $35–$45（机场柜台 $40–$55），标准经济舱单件上限通常为 50 lb（23 kg），51–70 lb 超重费为 $100–$150；而超低成本航司（ULCC）或受限的 Basic / Light 票价会对头顶随身行李额外收费。下表数值均取自各航司公开费率表（逐家核查日期介于 2026 年 11 月 26 日至 12 月 18 日，见下表“已核查”列）— 实际费用随航线、票价类型、购票渠道、会员等级与实际承运方而异，请以预订页为准。'
            : isFr
              ? '<strong>Calculateur autonome de frais de bagages :</strong> Plusieurs grands transporteurs nord-américains facturent de 35 $ à 45 $ prépayés (40 $ à 55 $ au comptoir) pour un 1er bagage enregistré, plafonnent les bagages Économie à 50 lb (23 kg) avec un supplément pour excédent de poids de 100 $ à 150 $ pour 51–70 lb, et facturent le bagage de cabine en coffre sur les transporteurs à très bas prix ou tarifs Base/Light. Tous les montants proviennent de barèmes publiés vérifiés individuellement du 26 novembre au 18 décembre 2026 (dates par compagnie ci-dessous) — confirmez toujours au moment de réserver.'
              : '<strong>Standalone Baggage Fee Calculator:</strong> Many legacy North American airlines charge $35–$45 prepaid ($40–$55 airport counter) for a 1st checked bag, cap standard Economy bags at 50 lbs (23 kg) with $100–$150 overweight surcharges for 51–70 lbs, and apply extra overhead carry-on fees on ultra-low-cost carriers or restricted Light/Basic fares. All figures below reflect static published carrier fee tables verified individually between November 26 and December 18, 2026 (per-carrier dates shown in table below) — fees vary dynamically by route, fare family, booking channel, loyalty status, and operating carrier; confirm at booking.'
        }</p>
      </div>

      <section class="space-y-3">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '航空公司行李费用如何计费' : isFr ? 'Comment fonctionnent les frais de bagages des compagnies aériennes' : 'How Airline Baggage Fees Work'
        }</h2>
        <p class="text-xs text-slate-600 leading-relaxed">
          ${isZh
            ? '大多数商业航司按阶梯收取托运费用：第 1 件托运行李（线上预付 vs 机场值机约 $35–$55）、第 2 件托运行李（$45–$65）以及第 3 件及以上（$100–$150）。超低成本航司对头顶随身行李也会单独收费；Basic、UltraBasic 或 Light 票价则通常只允许带一件座椅下方个人物品。'
            : isFr
              ? 'La plupart des compagnies commerciales appliquent une tarification progressive : 1er bagage enregistré (35 $–55 $ selon l’achat en ligne ou au comptoir), 2e bagage (45 $–65 $) et 3e+ bagage (100 $–150 $). Les transporteurs à très bas prix facturent aussi le bagage de cabine en coffre supérieur, et les tarifs Base, UltraBasic ou Light n’autorisent que l’article personnel sous le siège.'
              : 'Most commercial airlines charge for checked bags on a tiered scale: 1st checked bag ($35–$55 depending on prepaid vs. airport check-in), 2nd checked bag ($45–$65), and 3rd+ bag ($100–$150). Ultra-low-cost carriers also charge for overhead carry-on bags, and Basic, UltraBasic, or Light fares limit you to an under-seat personal item.'}
        </p>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <strong class="block text-slate-900 font-bold">${isZh ? '线上预付省钱技巧：' : isFr ? 'Économies en ligne (prépayé) :' : 'Prepaid Online Savings:'}</strong>
            <p class="text-slate-600">${isZh ? '在网上值机时提前购买托运行李，通常比到机场柜台现场付费每件节省 $5 至 $15。' : isFr ? 'Payer vos bagages lors de l’enregistrement en ligne économise de 5 $ à 15 $ par bagage comparé au comptoir de l’aéroport.' : 'Prepaying bags during online check-in saves $5 to $15 per bag compared to paying at the airport counter.'}</p>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <strong class="block text-slate-900 font-bold">${isZh ? '超重风险（50 lb / ULCC 40 lb）：' : isFr ? 'Risque de surpoids (50 lb / 40 lb ULCC) :' : 'Overweight Risk (50 lbs / 40 lbs ULCC):'}</strong>
            <p class="text-slate-600">${isZh ? '北美主流航司（含 Allegiant）标准经济舱托运限重为 50 lb（23 kg），Frontier 为 40 lb（18 kg）。重量落入 51 至 70 lb 将直接触发 $100–$150 超重费。' : isFr ? 'Les bagages enregistrés Économie sont plafonnés à 50 lb (23 kg) chez la plupart des transporteurs (dont Allegiant), ou 40 lb (18 kg) chez Frontier. De 51 à 70 lb, comptez de 100 $ à 150 $ de supplément.' : 'Standard Economy checked bags are capped at 50 lbs (23 kg) across most North American carriers (including Allegiant), or 40 lbs (18 kg) on Frontier. Bags from 51 to 70 lbs incur a flat $100–$150 surcharge.'}</p>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <strong class="block text-slate-900 font-bold">${isZh ? 'Basic 基础经济舱限制：' : isFr ? 'Restrictions Base / UltraBasic :' : 'Basic Economy Limits:'}</strong>
            <p class="text-slate-600">${isZh ? 'United Basic Economy（违规带随身行李到登机口需另加收 $75 登机口托运费）、Air Canada Basic（北美/阳光航线）与 WestJet UltraBasic 均不含头顶随身行李，仅限座椅下方小包。' : isFr ? 'United Basic Economy (frais de 75 $ à la porte), Air Canada Base (AN/Soleil) et WestJet UltraBasic excluent le bagage de cabine en coffre et ne permettent qu’un sac sous le siège.' : 'United Basic Economy (with a $75 gate handling fee for unpermitted carry-ons), Air Canada Basic (NA/Sun), and WestJet UltraBasic exclude overhead carry-ons, permitting an under-seat bag only.'}</p>
          </div>
        </div>
      </section>

      <section class="space-y-3 pt-4 border-t border-slate-100">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh
            ? `${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 份归档费率总表`
            : isFr
              ? `Tableau de référence des frais (${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée)`
              : `Fee Table (${ACTIVE_AIRLINE_COUNT} Active + ${ARCHIVED_AIRLINE_COUNT} Archived)`
        }</h2>
        <p class="text-xs text-slate-600">${
          isZh
            ? `以下为 GateReady 跟踪的 ${ACTIVE_AIRLINE_COUNT} 家现役航司 + ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南（逐家核查于 2026 年 11 月 26 日至 12 月 18 日）的公开标准经济舱费用参考表：`
            : isFr
              ? `Tableau complet des frais standards Économie (${ACTIVE_AIRLINE_COUNT} transporteurs actifs + ${ARCHIVED_AIRLINE_COUNT} guide historique archivé — vérifiés individuellement du 26 nov. au 18 déc. 2026) :`
              : `Complete static published standard economy fee table (${ACTIVE_AIRLINE_COUNT} active carriers + ${ARCHIVED_AIRLINE_COUNT} archived historical airline guide — verified individually Nov 26 – Dec 18, 2026):`
        }</p>

        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th class="py-3 px-4">${isZh ? '航空公司' : isFr ? 'Compagnie aérienne' : 'Airline'}</th>
                <th class="py-3 px-4">${isZh ? '随身行李费' : isFr ? 'Frais bagage cabine' : 'Carry-On Fee'}</th>
                <th class="py-3 px-4">${isZh ? '第 1 件托运行李' : isFr ? '1er bagage enregistré' : '1st Checked Bag'}</th>
                <th class="py-3 px-4">${isZh ? '第 2 件托运行李' : isFr ? '2e bagage enregistré' : '2nd Checked Bag'}</th>
                <th class="py-3 px-4">${isZh ? '超重费 (51–70 lb)' : isFr ? 'Supplément surpoids (51–70 lb)' : 'Overweight Surcharge (51–70 lbs)'}</th>
                <th class="py-3 px-4">${isZh ? '已核查' : isFr ? 'Vérifié' : 'Verified'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${allPolicyRows}
            </tbody>
          </table>
        </div>
        <p class="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-3.5">${
          isZh
            ? '<strong>航线区域与票价类型说明：</strong> 本参考表展示主要航线（北美与阳光航线或欧洲境内线）的基准经济舱费率。实际收费随航线区域（如跨大西洋、跨太平洋、南美洲）及机票票价类型而异 — 请使用上方的<a href="#fee-calculator-airline-select" class="text-purple-700 font-bold underline hover:text-purple-900">交互式计算器</a>选择具体航空公司、票价类型与航线区域。'
            : isFr
              ? '<strong>Note sur les régions et familles tarifaires :</strong> Ce tableau de référence présente les frais de base standards en classe Économie sur les liaisons principales (Amérique du Nord et Soleil ou Intra-Europe). Les frais réels varient selon la région d’itinéraire (p. ex. Transatlantique, Transpacifique, Amérique du Sud) et la famille tarifaire du billet — utilisez le <a href="#fee-calculator-airline-select" class="text-purple-700 font-bold underline hover:text-purple-900">calculateur interactif ci-dessus</a> pour sélectionner votre compagnie aérienne, famille tarifaire et région de liaison.'
              : '<strong>Route Region &amp; Fare Family Note:</strong> This reference table lists baseline Economy rates on primary routes (North America &amp; Sun or Within Europe). Actual fees vary by route region (e.g., Transatlantic, Transpacific, South America) and ticket fare family — use the <a href="#fee-calculator-airline-select" class="text-purple-700 font-bold underline hover:text-purple-900">interactive calculator above</a> to select your exact Airline, Fare Family, and Route Region.'
        }</p>
        <p class="text-[11px] text-slate-500">${
          isZh
            ? '*Air Canada Basic（北美/阳光航线）与 WestJet UltraBasic（加/美航线）不包含头顶随身行李。费用根据航司公开费率表估算；航司可能调整费用，请以预订时为准。'
            : isFr
              ? '*Air Canada Base (AN/Soleil) et WestJet UltraBasic (Canada/É.-U.) excluent le bagage de cabine en coffre supérieur. Estimations tirées de barèmes publiés — confirmez à la réservation.'
              : '*Air Canada Basic (NA/Sun routes) and WestJet UltraBasic (Canada/US routes) exclude overhead carry-on bags. Estimate from published airline fee tables. Airlines change fees — confirm at booking.'
        }</p>
      </section>

      <section class="space-y-3 pt-4 border-t border-slate-100">
        <h2 class="text-lg font-black text-slate-900 tracking-tight">${
          isZh ? '热门航空公司行李政策指南' : isFr ? 'Guides populaires de politiques de bagages' : 'Popular Airline Baggage Policy Guides'
        }</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${popularGuideLinksHtml}
        </div>
      </section>

      <section class="p-5 rounded-2xl bg-purple-600 text-white space-y-3">
        <h3 class="text-base font-black">${
          isZh ? '在 GateReady 中实时模拟您的行李重量与费用' : isFr ? 'Simulez vos calculs de bagages dans GateReady' : 'Run Interactive Baggage Calculations in GateReady'
        }</h3>
        <p class="text-xs text-purple-100">
          ${isZh
            ? '打开交互式行程规划器添加行李箱、模拟物品重量、扣除空箱自重（皮重），在出发前预防超重和额外费用。'
            : isFr
              ? 'Ouvrez l’outil interactif pour ajouter vos valises, simuler le poids de chaque article, déduire le poids à vide (tare) et éviter les frais avant le départ.'
              : 'Open our interactive builder to add suitcases, simulate item weights, deduct suitcase tare weight, and prevent fees before departure.'}
        </p>
        <div class="flex flex-wrap gap-3">
          <a href="${localizePath('/', lang)}" class="h-9 px-4 rounded-xl bg-white text-purple-950 font-black text-xs inline-flex items-center justify-center hover:bg-purple-50">
            ${isZh ? '免费创建行程' : isFr ? 'Créer un voyage gratuit' : 'Create Free Trip'}
          </a>
          <a href="${localizePath('/airlines/', lang)}" class="h-9 px-4 rounded-xl bg-purple-800 text-white font-bold text-xs inline-flex items-center justify-center hover:bg-purple-900">
            ${isZh ? `浏览 ${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 家已归档)` : isFr ? `Explorer ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivé)` : `Explore ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived)`}
          </a>
          <a href="${localizePath('/carry-on-checker/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/80 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? '随身行李尺寸检查器' : isFr ? 'Vérificateur bagage de cabine' : 'Carry-On Size Checker'}
          </a>
          <a href="${localizePath('/personal-item-checker/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/80 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? '个人物品尺寸检查器' : isFr ? 'Vérificateur article personnel' : 'Personal-Item Checker'}
          </a>
          <a href="${localizePath('/tsa-liquids-checker/', lang)}" class="h-9 px-4 rounded-xl bg-purple-700/80 text-white font-semibold text-xs inline-flex items-center justify-center hover:bg-purple-700">
            ${isZh ? 'TSA / CATSA 3-1-1 检查器' : isFr ? 'Vérificateur liquides TSA / ACSTA' : 'TSA 3-1-1 Checker'}
          </a>
        </div>
      </section>
    </div>
  `;
}

export function getTareWeightHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  return `
    <div class="space-y-6">
      <section class="space-y-3">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '行李箱“空箱自重（皮重）”的定义' : isFr ? 'Définition du poids à vide (tare) d’un bagage' : 'The Definition of Tare Weight in Luggage'
        }</h2>
        <p class="text-sm text-slate-700 leading-relaxed">
          ${isZh
            ? '在出行与打包规划中，<strong>空箱自重（皮重）</strong>指的是行李箱、双肩包或旅行袋在放入任何物品之前的完全空箱重量。'
            : isFr
              ? 'En voyage, le <strong>poids à vide (tare)</strong> correspond au poids de votre valise, sac à dos ou fourre-tout complètement vide, avant d’y ranger le moindre article.'
              : 'In travel and packing, <strong>tare weight</strong> is the empty weight of your suitcase, backpack, or duffel before anything is packed inside it.'}
        </p>
        <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-xs text-purple-950 font-bold">
          ${isZh
            ? '机场秤显示重量 = 行李箱空箱自重（皮重） + 箱内衣物与物品重量'
            : isFr
              ? 'Lecture sur la balance d’aéroport = Poids à vide (tare) de la valise + Poids des vêtements et articles emballés'
              : 'Airport Scale Reading = Empty Suitcase Tare Weight + Weight of Packed Clothes & Items'}
        </div>
        <p class="text-xs text-slate-600 leading-relaxed">
          ${isZh
            ? '由于机场值机柜台的电子秤会直接称量整件行李，一只自重 10.5 lb 的硬壳托运行李箱还没装东西，就已经消耗了航空公司 50 lb（23 kg）限额的 21%。'
            : isFr
              ? 'Comme les balances au comptoir d’enregistrement pèsent le bagage complet, une valise rigide vide de 10,5 lb accapare d’emblée 21 % de votre franchise aérienne de 50 lb (23 kg).'
              : "Because airport check-in scales weigh the entire bag as a unit, a 10.5 lb empty hard-shell suitcase immediately consumes 21% of your airline's 50 lb (23 kg) allowance."}
        </p>
      </section>

      <section class="space-y-3 pt-4 border-t border-slate-100">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '按箱包材质分类的空箱自重（皮重）参考标准' : isFr ? 'Repères de poids à vide (tare) selon le matériau' : 'Tare Weight Benchmarks by Luggage Material'
        }</h2>
        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th class="py-3 px-4">${isZh ? '行李类型' : isFr ? 'Type de bagage' : 'Bag Type'}</th>
                <th class="py-3 px-4">${isZh ? '箱体材质' : isFr ? 'Matériau' : 'Material'}</th>
                <th class="py-3 px-4">${isZh ? '预设空箱自重（皮重）' : isFr ? 'Poids à vide (tare)' : 'Preset Tare Weight'}</th>
                <th class="py-3 px-4">${isZh ? '对总限额的影响' : isFr ? 'Impact sur la limite' : 'Impact on Limit'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td class="py-3 px-4 font-bold text-slate-900">${isZh ? '个人物品双肩包（16–18 英寸）' : isFr ? 'Sac à dos personnel (16–18 po)' : 'Personal Item Backpack (16–18")'}</td>
                <td class="py-3 px-4">${isZh ? '软布 / 涤纶材质' : isFr ? 'Tissu souple / Polyester' : 'Soft Fabric / Polyester'}</td>
                <td class="py-3 px-4 font-bold text-purple-700">${isZh ? '1.5 lb (0.7 kg)' : isFr ? '1,5 lb (0,7 kg)' : '1.5 lbs (0.7 kg)'}</td>
                <td class="py-3 px-4 text-slate-500">${isZh ? '占 15 lb 个人物品参考限额的 10%' : isFr ? '10 % d’un guide personnel de 15 lb' : '10% of 15-lb personal guide'}</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-bold text-slate-900">${isZh ? '定型个人物品随身包' : isFr ? 'Étui personnel structuré' : 'Personal Item Structured Case'}</td>
                <td class="py-3 px-4">${isZh ? '硬壳 / 定型框架' : isFr ? 'Coque rigide / Armature' : 'Hard-Shell / Rigid Trim'}</td>
                <td class="py-3 px-4 font-bold text-purple-700">${isZh ? '3.0 lb (1.4 kg)' : isFr ? '3,0 lb (1,4 kg)' : '3.0 lbs (1.4 kg)'}</td>
                <td class="py-3 px-4 text-slate-500">${isZh ? '占 15 lb 个人物品参考限额的 20%' : isFr ? '20 % d’un guide personnel de 15 lb' : '20% of 15-lb personal guide'}</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-bold text-slate-900">${isZh ? '软壳登机箱（21–22 英寸）' : isFr ? 'Bagage de cabine souple (21–22 po)' : 'Carry-On Roller (21–22")'}</td>
                <td class="py-3 px-4">${isZh ? '软布 / 弹道尼龙' : isFr ? 'Tissu souple / Nylon balistique' : 'Soft Fabric / Ballistic Nylon'}</td>
                <td class="py-3 px-4 font-bold text-purple-700">${isZh ? '5.5 lb (2.5 kg)' : isFr ? '5,5 lb (2,5 kg)' : '5.5 lbs (2.5 kg)'}</td>
                <td class="py-3 px-4 text-slate-500">${isZh ? '占 22 lb 随身限重的 25%' : isFr ? '25 % d’un plafond cabine de 22 lb' : '25% of 22-lb cabin cap'}</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-bold text-slate-900">${isZh ? '硬壳万向轮登机箱（21–22 英寸）' : isFr ? 'Bagage de cabine rigide (21–22 po)' : 'Carry-On Spinner (21–22")'}</td>
                <td class="py-3 px-4">${isZh ? '聚碳酸酯（PC）/ ABS 硬壳' : isFr ? 'Coque rigide polycarbonate / ABS' : 'Hard-Shell Polycarbonate / ABS'}</td>
                <td class="py-3 px-4 font-bold text-purple-700">${isZh ? '7.0 lb (3.2 kg)' : isFr ? '7,0 lb (3,2 kg)' : '7.0 lbs (3.2 kg)'}</td>
                <td class="py-3 px-4 text-slate-500">${isZh ? '占 22 lb 随身限重的 32%' : isFr ? '32 % d’un plafond cabine de 22 lb' : '32% of 22-lb cabin cap'}</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-bold text-slate-900">${isZh ? '软布托运行李箱' : isFr ? 'Bagage enregistré (Tissu)' : 'Checked Suitcase (Fabric)'}</td>
                <td class="py-3 px-4">${isZh ? '软布 / 尼龙' : isFr ? 'Tissu souple / Nylon' : 'Soft Fabric / Nylon'}</td>
                <td class="py-3 px-4 font-bold text-purple-700">${isZh ? '8.5 lb (3.9 kg)' : isFr ? '8,5 lb (3,9 kg)' : '8.5 lbs (3.9 kg)'}</td>
                <td class="py-3 px-4 text-slate-500">${isZh ? '占 50 lb 限重的 17%' : isFr ? '17 % de la franchise de 50 lb' : '17% of 50-lb allowance'}</td>
              </tr>
              <tr>
                <td class="py-3 px-4 font-bold text-slate-900">${isZh ? '硬壳托运行李箱' : isFr ? 'Bagage enregistré (Coque rigide)' : 'Checked Suitcase (Hard-Shell)'}</td>
                <td class="py-3 px-4">${isZh ? '聚碳酸酯（PC）/ ABS 硬壳' : isFr ? 'Coque rigide polycarbonate / ABS' : 'Hard-Shell Polycarbonate / ABS'}</td>
                <td class="py-3 px-4 font-bold text-rose-600">${isZh ? '10.5 lb (4.8 kg)' : isFr ? '10,5 lb (4,8 kg)' : '10.5 lbs (4.8 kg)'}</td>
                <td class="py-3 px-4 text-rose-600 font-bold">${isZh ? '占 50 lb 限重的 21%' : isFr ? '21 % de la franchise de 50 lb' : '21% of 50-lb allowance'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="space-y-3 pt-4 border-t border-slate-100">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? 'GateReady 如何精准扣除空箱自重（皮重）' : isFr ? 'Comment GateReady intègre le poids à vide (tare)' : 'How GateReady Accounts for Suitcase Tare'
        }</h2>
        <p class="text-xs text-slate-600 leading-relaxed">
          ${isZh
            ? 'GateReady 支持您按 0.1 lb（约 0.05 kg）精度自定义每件行李箱的材质和空箱自重。当您逐项勾选衬衫、洗漱用品与鞋履时，算法会实时扣除皮重并计算剩余可用承重空间，避免抵达机场才发现超重到 50.8 lb。'
            : isFr
              ? 'GateReady permet de régler le matériau et le poids à vide de chaque valise à 0,1 lb près. Au fil de votre préparation, la jauge calcule la marge exacte restante pour éviter d’arriver à l’aéroport avec une valise de 50,8 lb.'
              : 'GateReady lets travelers configure bag shell materials and tare weights down to 0.1 lbs. As you pack shirts, toiletries, and shoes, our algorithm calculates remaining scale headroom so you never arrive at the airport with a 50.8 lb suitcase.'}
        </p>
        <div class="pt-2">
          <a href="${localizePath('/', lang)}" class="h-9 px-4 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center gap-1.5 hover:bg-purple-700">
            ${isZh ? '免费试用 GateReady 皮重计算器' : isFr ? 'Essayer gratuitement le calculateur de tare GateReady' : 'Try GateReady Tare Weight Calculator Free'}
          </a>
        </div>
      </section>
    </div>
  `;
}

export function getEntryRequirementsHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  return `
    <div class="space-y-6">
      <div class="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs text-purple-950 leading-relaxed">
        ${isZh
          ? '<strong>国际入境参考中心：</strong> 快速查阅护照有效期标准、6 个月有效期规则、电子旅行授权（ESTA、eTA、UK ETA、ETIAS）以及官方国家出入境查询门户。'
          : isFr
            ? '<strong>Carrefour des règles d’entrée internationales :</strong> Consultez les normes de validité du passeport, la règle des 6 mois, les autorisations électroniques (ESTA, AVE, UK ETA, ETIAS) et les liens directs vers les portails officiels.'
            : '<strong>International Entry Reference Hub:</strong> Review passport validity standards, 6-month validity rules, electronic travel authorizations (ESTA, eTA, UK ETA, ETIAS), and direct links to official national travel advisory portals.'}
      </div>

      <section class="space-y-3">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '官方政府出入境门户' : isFr ? 'Portails gouvernementaux officiels' : 'Official Government Travel Portals'
        }</h2>
        <p class="text-xs text-slate-600 leading-relaxed">
          ${isZh
            ? '出发前请务必通过目的地及中转国官方政府出入境与边检部门网站核实最新要求：'
            : isFr
              ? 'Vérifiez toujours les services frontaliers et d’immigration gouvernementaux avant le départ :'
              : 'Always check official government immigration and border services prior to departure:'}
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <strong class="block text-slate-900 font-bold">🇨🇦 ${isZh ? '加拿大：travel.gc.ca' : isFr ? 'Canada : voyage.gc.ca' : 'Canada: travel.gc.ca'}</strong>
            <p class="text-slate-600">${isZh ? '加拿大政府官方旅行建议、入境规定、eTA 资格及护照要求。' : isFr ? 'Conseils aux voyageurs du gouvernement du Canada, exigences d’entrée, admissibilité à l’AVE et règles de passeport.' : 'Official Government of Canada travel advisories, entry requirements, eTA eligibility, and passport rules.'}</p>
            <a href="${isFr ? 'https://voyage.gc.ca' : 'https://travel.gc.ca'}" target="_blank" rel="noopener noreferrer" class="text-purple-600 underline font-semibold block pt-1">${isZh ? '访问 travel.gc.ca ↗' : isFr ? 'Visiter voyage.gc.ca ↗' : 'Visit travel.gc.ca ↗'}</a>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <strong class="block text-slate-900 font-bold">🇺🇸 ${isZh ? '美国：travel.state.gov' : isFr ? 'États-Unis : travel.state.gov' : 'United States: travel.state.gov'}</strong>
            <p class="text-slate-600">${isZh ? '美国国务院各国旅行信息、ESTA 免签核验及护照有效期指引。' : isFr ? 'Renseignements par pays du Département d’État américain, exemption de visa ESTA et validité de passeport.' : 'U.S. Department of State country information, ESTA visa waiver verification, and passport validity advisories.'}</p>
            <a href="https://travel.state.gov" target="_blank" rel="noopener noreferrer" class="text-purple-600 underline font-semibold block pt-1">${isZh ? '访问 travel.state.gov ↗' : isFr ? 'Visiter travel.state.gov ↗' : 'Visit travel.state.gov ↗'}</a>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <strong class="block text-slate-900 font-bold">🇬🇧 ${isZh ? '英国：gov.uk/foreign-travel-advice' : isFr ? 'Royaume-Uni : gov.uk/foreign-travel-advice' : 'United Kingdom: gov.uk/foreign-travel-advice'}</strong>
            <p class="text-slate-600">${isZh ? '英国外交发展部（FCDO）覆盖 226 个国家/地区的旅行建议、UK ETA、入境许可与过境规则。' : isFr ? 'Avis aux voyageurs britanniques (FCDO) pour 226 pays, autorisation ETA et règles de transit.' : 'FCDO foreign travel advice for 226 countries, UK ETA, entry clearance, and transit requirements.'}</p>
            <a href="https://www.gov.uk/foreign-travel-advice" target="_blank" rel="noopener noreferrer" class="text-purple-600 underline font-semibold block pt-1">${isZh ? '访问 gov.uk ↗' : isFr ? 'Visiter gov.uk ↗' : 'Visit gov.uk ↗'}</a>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <strong class="block text-slate-900 font-bold">🇪🇺 ${isZh ? '欧盟：europa.eu/youreurope' : isFr ? 'Union européenne : europa.eu/youreurope' : 'European Union: europa.eu/youreurope'}</strong>
            <p class="text-slate-600">${isZh ? '申根区出入境规范与 180 天内最多停留 90 天规则（ETIAS 尚未启用）。' : isFr ? 'Règles d’entrée dans l’espace Schengen et séjours de 90/180 jours (ETIAS n’est pas encore en vigueur).' : 'Schengen entry/exit regulations and short-stay 90/180-day limits (ETIAS is not yet in operation).'}</p>
            <a href="https://europa.eu/youreurope" target="_blank" rel="noopener noreferrer" class="text-purple-600 underline font-semibold block pt-1">${isZh ? '访问 europa.eu ↗' : isFr ? 'Visiter europa.eu ↗' : 'Visit europa.eu ↗'}</a>
          </div>
        </div>
      </section>

      <section class="space-y-3 pt-4 border-t border-slate-100">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '6 个月护照有效期规则' : isFr ? 'La règle des 6 mois de validité du passeport' : 'The 6-Month Passport Validity Rule'
        }</h2>
        <p class="text-xs text-slate-600 leading-relaxed">
          ${isZh
            ? '许多国家要求护照有效期必须在您计划离开该国日期之后仍有至少 6 个月以上。航空公司在值机柜台会严格核查此规定以免除承运罚款。如果您的护照剩余有效期不足六个月，请务必在出行前及时换发。'
            : isFr
              ? 'De nombreux pays exigent que votre passeport demeure valide au moins 6 mois après la date prévue de votre départ du pays visité. Les compagnies aériennes vérifient strictement cette règle à l’enregistrement.'
              : 'Many countries require that your passport be valid for at least 6 months beyond your departure date from that country. Airlines strictly enforce this rule at the check-in gate to avoid fines. If your passport expires within six months, renew it before traveling.'}
        </p>
      </section>

      <section class="space-y-3 pt-4 border-t border-slate-100">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '美国 TSA 3-1-1 与加拿大 CATSA 随身液体规则' : isFr ? 'Règles TSA 3-1-1 (É.-U.) et ACSTA (Canada) sur les liquides' : 'US TSA 3-1-1 &amp; Canadian CATSA Carry-On Liquids Rules'
        }</h2>
        <p class="text-xs text-slate-600 leading-relaxed">
          ${isZh
            ? '从美国机场出发适用 <strong>TSA 3-1-1 液体规则</strong>（单瓶容器 ≤ 3.4 fl oz / 100 mL，统一装入每位旅客 1 个 1 夸脱透明拉链密封袋）。从加拿大机场出发适用 <strong>CATSA 规则</strong>（液体、气溶胶、凝胶及非固体食品 ≤ 100 mL / 100 g，统一装入每位旅客 1 个最大 1 升封闭可重复密封透明袋）。两项规则按实际出发国分别执行，互不替代；超容量的非豁免瓶装用品须放入托运行李，最终能否携带由安检官员现场裁定。'
            : isFr
              ? 'Les départs des États-Unis suivent la <strong>règle 3-1-1 de la TSA</strong> (contenants ≤ 3,4 oz liq. / 100 mL dans 1 sac refermable transparent de 1 pinte par passager). Les départs du Canada suivent les <strong>règles de l’ACSTA</strong> (liquides, aérosols, gels et aliments non solides ≤ 100 mL / 100 g dans 1 sac refermable transparent d’au plus 1 litre par passager). Ces règles dépendent du pays de départ, ne sont pas interchangeables, et les agents de contrôle ont toujours le dernier mot.'
              : 'Departures from the United States follow the <strong>TSA 3-1-1 rule</strong> (containers ≤ 3.4 fl oz / 100 mL inside 1 clear quart-sized zip-top bag per passenger). Departures from Canada follow <strong>CATSA rules</strong> (liquids, aerosols, gels, and non-solid foods ≤ 100 mL / 100 g inside 1 clear, closed, resealable plastic bag up to 1 liter per passenger). Rules depend on departure country and are not interchangeable; larger non-exempt bottles belong in checked luggage, and checkpoint officers make final decisions.'}
        </p>
      </section>

      <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500">
        ${isZh
          ? '仅供参考 — 出入境政策可能随时调整。出行前请务必通过官方政府渠道核实。'
          : isFr
            ? 'À titre indicatif uniquement — les règles d’entrée évoluent. Confirmez toujours auprès des sources gouvernementales officielles avant de voyager.'
            : 'Reference only — entry rules change. Always confirm with official government sources before you travel.'}
      </div>
    </div>
  `;
}

export function getHomepageHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const plans = getPlanDefinitionsForLang(lang);
  const guideLinks = isZh
    ? SEARCH_STRENGTHENED_GUIDE_LINKS_ZH
    : isFr
      ? SEARCH_STRENGTHENED_GUIDE_LINKS_FR
      : SEARCH_STRENGTHENED_GUIDE_LINKS;

  const airlineLinks = AIRLINE_GUIDES.map((g) => {
    const isArchived = isArchivedAirlineGuide(g);
    return `
    <a href="${localizePath(g.canonicalPath, lang)}" class="p-3 rounded-xl ${isArchived ? 'bg-amber-50/70 hover:bg-amber-50 border-amber-200' : 'bg-slate-50 hover:bg-purple-50 border-slate-200 hover:border-purple-300'} border transition-colors flex items-center justify-between text-xs gap-2">
      <div class="flex items-center gap-2 min-w-0">
        <span class="text-lg shrink-0">${g.flag}</span>
        <span class="font-bold text-slate-900 truncate">${g.name}</span>
        ${isArchived ? `<span class="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 shrink-0">${isZh ? '已归档' : isFr ? 'Archivée' : 'Archived'}</span>` : ''}
      </div>
      <span class="text-purple-600 font-semibold text-[11px] shrink-0">${isZh ? '查看规则 →' : isFr ? 'Voir règles →' : 'View Rules →'}</span>
    </a>
  `;
  }).join('');

  return `
    <div class="space-y-8">
      <!-- Hero Intro -->
      <section class="space-y-4">
        <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">${
          isZh ? '聪明打包，从容登机，告别意外行李费。' : isFr ? 'Préparez vos bagages intelligemment. Évitez les frais surprises.' : 'Pack Smart. Fly Prepared. Avoid Surprise Baggage Fees.'
        }</h2>
        <p class="text-base text-slate-700 leading-relaxed">
          ${isZh
            ? `出发前即可掌握您的行李额度、估算箱包实际总重并核对潜在航司收费。GateReady 会自动计算行李箱空箱自重（皮重），按美国 TSA 3-1-1 与加拿大 CATSA 液体规则核查随身液体，并对照 ${TOTAL_AIRLINE_POLICY_ENTRIES} 份航司政策记录（${ACTIVE_AIRLINE_COUNT} 家现役航空公司及 ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南）校验随身行李尺寸框合规性。`
            : isFr
              ? `Comprenez vos franchises de bagages, estimez le poids réel de vos valises et vérifiez les frais aériens avant le départ. GateReady calcule le poids à vide (tare), vérifie chaque liquide selon la règle 3-1-1 de la TSA / ACSTA et valide le format en cabine pour ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes (${ACTIVE_AIRLINE_COUNT} transporteurs actifs, plus ${ARCHIVED_AIRLINE_COUNT} guide historique archivé).`
              : `Understand your baggage allowances, estimate luggage weight and check potential airline fees before you leave home. GateReady calculates real empty-luggage tare weight, checks carry-on liquids against US TSA 3-1-1 &amp; Canadian CATSA rules, and validates carry-on sizer compliance across ${TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries (${ACTIVE_AIRLINE_COUNT} active carriers, plus ${ARCHIVED_AIRLINE_COUNT} archived historical guide).`}
        </p>
        <div class="flex flex-wrap gap-3 pt-2">
          <a href="${localizePath('/demo/', lang)}" class="h-10 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-xs inline-flex items-center gap-2 shadow-xs transition-colors">
            ${isZh ? '体验交互式示例行程 →' : isFr ? 'Essayer le voyage exemple →' : 'Try Interactive Sample Trip →'}
          </a>
          <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-2 shadow-xs transition-colors">
            ${isZh ? '计算行李费用 →' : isFr ? 'Calculer les frais de bagages →' : 'Calculate Baggage Fees →'}
          </a>
          <a href="${localizePath('/airlines/', lang)}" class="h-10 px-4 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 font-bold text-xs inline-flex items-center gap-2 transition-colors">
            ${isZh ? `浏览 ${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 家已归档)` : isFr ? `${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `Browse ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived)`}
          </a>
          <a href="${localizePath('/tsa-liquids-checker/', lang)}" class="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-2 transition-colors">
            ${isZh ? 'TSA / CATSA 液体规则检查器' : isFr ? 'Vérificateur liquides TSA / ACSTA' : 'TSA &amp; CATSA Liquids Checker'}
          </a>
          <a href="${localizePath('/carry-on-checker/', lang)}" class="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-2 transition-colors">
            ${isZh ? '随身行李尺寸检查器' : isFr ? 'Vérificateur bagage de cabine' : 'Carry-On Size Checker'}
          </a>
          <a href="${localizePath('/personal-item-checker/', lang)}" class="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-2 transition-colors">
            ${isZh ? '个人物品尺寸检查器' : isFr ? 'Vérificateur article personnel' : 'Personal-Item Checker'}
          </a>
          <a href="${localizePath('/packing-list-7-day/', lang)}" class="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-2 transition-colors">
            ${isZh ? '7 天打包清单' : isFr ? 'Liste de bagages 7 jours' : '7-Day Packing List'}
          </a>
          <a href="${localizePath('/outfit-calculator/', lang)}" class="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-2 transition-colors">
            ${isZh ? '衣物数量计算器' : isFr ? 'Calculateur de tenues' : 'Outfit Calculator'}
          </a>
          <a href="${localizePath('/tare-weight/', lang)}" class="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-2 transition-colors">
            ${isZh ? '空箱自重（皮重）指南' : isFr ? 'Guide du poids à vide (tare)' : 'Tare Weight Guide'}
          </a>
          <a href="${localizePath('/entry-requirements/', lang)}" class="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-2 transition-colors">
            ${isZh ? '入境要求指南' : isFr ? 'Exigences d’entrée' : 'Entry Requirements'}
          </a>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
          <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <strong class="block text-emerald-800 uppercase tracking-wider text-[11px]">${isZh ? `永久免费起步 (${plans.FREE.formattedMonthly})` : isFr ? `Gratuit pour toujours (${plans.FREE.formattedMonthly})` : `Free Forever (${plans.FREE.formattedMonthly})`}</strong>
            <p class="text-slate-700">${isZh ? `1 个进行中行程、最多 2 件行李、${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 家已归档) 规则查询、TSA 3-1-1 与 CATSA 液体检查，以及个人云端同步。` : isFr ? `1 voyage actif, jusqu’à 2 bagages, limites de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée), vérificateur TSA 3-1-1 / ACSTA et synchronisation personnelle.` : `1 active trip, up to 2 bags, ${ACTIVE_AIRLINE_COUNT} active airline rules (+${ARCHIVED_AIRLINE_COUNT} archived), TSA 3-1-1 &amp; CATSA check, and personal cloud sync.`}</p>
          </div>
          <div class="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 space-y-1">
            <strong class="block text-purple-900 uppercase tracking-wider text-[11px]">${isZh ? `${plans.SILVER.formattedMonthly}/月 起 · 7 天 Platinum 试用` : isFr ? `Dès ${plans.SILVER.formattedMonthly}/mois · Essai Platinum 7 jours` : `From ${plans.SILVER.formattedMonthly}/mo · 7-Day Platinum Trial`}</strong>
            <p class="text-slate-700">${isZh ? `不限行李件数、皮重扣除、重新分配行李、无水印 PDF — Gold (${plans.GOLD.formattedMonthly}/月) 支持 2 位同行人协同，Platinum (${plans.PLATINUM.formattedMonthly}/月) 支持不限人数家庭共享。` : isFr ? `Bagages illimités, déduction de tare, rééquilibrage, PDF sans filigrane — synchro compagnon 2 voyageurs sur Gold (${plans.GOLD.formattedMonthly}/mois) et partage familial illimité sur Platinum (${plans.PLATINUM.formattedMonthly}/mois). ` : `Unlimited bags, tare deduction, bag rebalance, clean PDFs — plus 2-traveler companion sync on Gold (${plans.GOLD.formattedMonthly}/mo) and unlimited family sharing on Platinum (${plans.PLATINUM.formattedMonthly}/mo). `}<a href="${localizePath('/pricing/', lang)}" class="text-purple-700 underline font-bold">${isZh ? '查看方案价格 →' : isFr ? 'Voir les tarifs →' : 'View pricing →'}</a></p>
          </div>
        </div>
        <div class="pt-3 border-t border-slate-200/80 space-y-2">
          <div class="text-[11px] font-black uppercase tracking-wider text-slate-500">${
            isZh ? '热门航空公司行李指南' : isFr ? 'Guides de bagages les plus consultés' : 'Popular Airline Baggage Guides'
          }</div>
          <div class="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-purple-700">
            ${guideLinks.map((link) => `<a href="${localizePath(link.href, lang)}" class="hover:underline">${link.anchorText}</a>`).join('<span class="text-slate-300">·</span>')}
          </div>
        </div>
      </section>

      <!-- Airline Directory Links -->
      <section class="space-y-4 pt-6 border-t border-slate-200">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-black text-slate-900 tracking-tight">${
            isZh
              ? `航司政策目录（${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 份归档）`
              : isFr
                ? `Répertoire des franchises (${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée)`
                : `Airline Policy Directory (${ACTIVE_AIRLINE_COUNT} Active + ${ARCHIVED_AIRLINE_COUNT} Archived)`
          }</h2>
          <a href="${localizePath('/airlines/', lang)}" class="text-xs font-bold text-purple-600 hover:text-purple-800">${
            isZh ? '查看完整目录 →' : isFr ? 'Voir tout le répertoire →' : 'View Full Directory →'
          }</a>
        </div>
        <p class="text-xs text-slate-600">${
          isZh
            ? '点击下方任意航空公司即可查看精准随身行李尺寸、头顶测量框要求、托运行李费率及各票价类型差异：'
            : isFr
              ? 'Choisissez une compagnie ci-dessous pour consulter les dimensions exactes en cabine, limites de coffre, tarifs en soute et familles tarifaires :'
              : 'Select any airline below to view exact carry-on dimensions, overhead sizer limits, checked baggage rates, and fare families:'
        }</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${airlineLinks}
        </div>
      </section>

      <!-- Core Features -->
      <section class="space-y-4 pt-6 border-t border-slate-200">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '核心打包与行李测算功能' : isFr ? 'Fonctions principales de préparation et calcul de bagages' : 'Key Packing & Baggage Capabilities'
        }</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h3 class="font-bold text-slate-900 text-sm">${
              isZh ? '单箱重量仪表盘与皮重校准' : isFr ? 'Jauges de poids avec déduction du poids à vide (tare)' : 'Per-Bag Weight Meters with Tare Calibration'
            }</h3>
            <p class="text-xs text-slate-600 mt-1">${
              isZh
                ? '自动计入空箱自重（皮重，如登机箱 5.5–7.0 lb，托运箱 8.5–10.5 lb），精准对齐机场值机电子秤读数。'
                : isFr
                  ? 'Déduit le poids à vide de la valise (p. ex. 5,5–7,0 lb en cabine, 8,5–10,5 lb en soute) pour refléter le poids exact à l’aéroport.'
                  : 'Deduct empty bag shell weight (e.g., 5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked roller) to track true airline scale totals.'
            }</p>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h3 class="font-bold text-slate-900 text-sm">${
              isZh ? '美国 TSA 3-1-1 与加拿大 CATSA 液体合规检查' : isFr ? 'Vérification règle 3-1-1 de la TSA / ACSTA' : 'US TSA 3-1-1 &amp; Canadian CATSA Liquids Compliance'
            }</h3>
            <p class="text-xs text-slate-600 mt-1">${
              isZh
                ? '对照实际出发国规定核查洗漱液与非固体食品（美国 TSA 限 ≤ 3.4 fl oz / 100 mL 入 1 夸脱透明袋；加拿大 CATSA 限 ≤ 100 mL / 100 g 入 1 升透明密封袋）。'
                : isFr
                  ? 'Vérifie vos articles de toilette et aliments non solides selon votre pays de départ (TSA É.-U. 3,4 oz liq. / 100 mL en sac 1 pinte ; ACSTA Canada 100 mL / 100 g en sac 1 L).'
                  : 'Checks carry-on toiletries and non-solid foods against departure-country rules (US TSA 3.4 fl oz / 100 mL in a 1-quart zip bag; Canada CATSA 100 mL / 100 g in a 1-liter resealable bag).'
            }</p>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h3 class="font-bold text-slate-900 text-sm">${
              isZh ? '支持 5 种出行方式' : isFr ? 'Prise en charge de 5 modes de voyage' : 'Multi-Mode Travel Support'
            }</h3>
            <p class="text-xs text-slate-600 mt-1">${
              isZh
                ? '为飞机、火车、大巴、邮轮与自驾行程提供专属行李限额参考与打包清单建议。'
                : isFr
                  ? 'Préparez un voyage en Avion, Train, Autobus, Croisière ou Voiture avec des franchises et conseils adaptés à chaque transport.'
                  : 'Configure trips for Flight, Train, Bus, Cruise, or Road Trip with tailored vehicle allowances and baggage guidance.'
            }</p>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h3 class="font-bold text-slate-900 text-sm">${
              isZh ? '旅行证件夹与出发准备度' : isFr ? 'Portefeuille de voyage et indice de préparation' : 'Travel Wallet & Departure Readiness'
            }</h3>
            <p class="text-xs text-slate-600 mt-1">${
              isZh
                ? '安全保存常旅客卡号、TSA PreCheck / NEXUS、订票确认号（PNR）、出发倒计时以及可打印 PDF 行李清单。'
                : isFr
                  ? 'Conservez vos numéros de fidélité, NEXUS/TSA PreCheck, dossiers PNR, compte à rebours avant le départ et listes PDF imprimables.'
                  : 'Store loyalty numbers, TSA PreCheck, PNRs, departure countdowns, and printable PDF packing manifests.'
            }</p>
          </div>
        </div>
      </section>

      <!-- Pricing Summary -->
      <section class="space-y-4 pt-6 border-t border-slate-200">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '简单透明的方案定价' : isFr ? 'Tarification simple et transparente' : 'Simple, Transparent Pricing'
        }</h2>
        <p class="text-xs text-slate-600">${
          isZh
            ? '永久免费入门版配超值升级方案，所有付费方案通过 Stripe 结账并享 14 天退款保证。'
            : isFr
              ? 'Forfait de départ gratuit pour toujours et options abordables. Garantie de remboursement de 14 jours via Stripe.'
              : 'Free forever starter tier with affordable upgrades. 14-day money-back guarantee on all paid plans via Stripe.'
        }</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="text-xs font-bold text-slate-500 uppercase">${isZh ? '免费起步' : isFr ? 'Départ' : 'Starter'}</div>
            <h3 class="font-black text-lg text-slate-900">${plans.FREE.name} (${plans.FREE.formattedMonthly})</h3>
            <p class="text-xs text-slate-600 mt-1">${plans.FREE.features.join(isZh ? '、' : ', ')}${isZh ? '。' : '.'}</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="text-xs font-bold text-purple-700 uppercase">${isZh ? '个人专业版' : isFr ? 'Solo Pro' : 'Solo Pro'}</div>
            <h3 class="font-black text-lg text-purple-900">${plans.SILVER.name} (${plans.SILVER.formattedMonthly}/${isZh ? '月' : isFr ? 'mois' : 'mo'})</h3>
            <p class="text-xs text-slate-600 mt-1">${plans.SILVER.features.join(isZh ? '、' : ', ')} (${plans.SILVER.formattedYearly}/${isZh ? '年' : isFr ? 'an' : 'yr'}).</p>
            <p class="text-[11px] font-bold text-emerald-900 mt-2">${isZh ? FEE_MATH_STATEMENT_ZH : isFr ? FEE_MATH_STATEMENT_FR : FEE_MATH_STATEMENT}</p>
          </div>
          <div class="p-4 rounded-2xl bg-amber-50 border-2 border-amber-500">
            <div class="text-[10px] font-black uppercase text-amber-800">${isZh ? '最受欢迎' : isFr ? 'LE PLUS POPULAIRE' : 'MOST POPULAR'}</div>
            <h3 class="font-black text-lg text-slate-900">${plans.GOLD.name} (${plans.GOLD.formattedMonthly}/${isZh ? '月' : isFr ? 'mois' : 'mo'})</h3>
            <p class="text-xs text-slate-600 mt-1">${plans.GOLD.features.join(isZh ? '、' : ', ')} (${plans.GOLD.formattedYearly}/${isZh ? '年' : isFr ? 'an' : 'yr'}).</p>
          </div>
          <div class="p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
            <div class="text-xs font-bold text-indigo-700 uppercase">${isZh ? '家庭与常旅客' : isFr ? 'Famille et grands voyageurs' : 'Family & Frequent'}</div>
            <h3 class="font-black text-lg text-indigo-900">${plans.PLATINUM.name} (${plans.PLATINUM.formattedMonthly}/${isZh ? '月' : isFr ? 'mois' : 'mo'})</h3>
            <p class="text-xs text-slate-600 mt-1">${plans.PLATINUM.features.join(isZh ? '、' : ', ')} (${plans.PLATINUM.formattedYearly}/${isZh ? '年' : isFr ? 'an' : 'yr'}).</p>
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-purple-50/50 border border-purple-200 text-xs text-purple-950 space-y-1">
          <div><strong>${isZh ? '7 天免费 Platinum 试用：' : isFr ? 'Essai gratuit Platinum de 7 jours :' : '7-Day Free Platinum Trial:'}</strong> ${isZh ? TRIAL_TERMS_EXACT_ZH : isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT}</div>
          <div><strong>${isZh ? '14 天退款保证：' : isFr ? 'Garantie de remboursement de 14 jours :' : '14-Day Refund Guarantee:'}</strong> ${
            isZh ? '所有付费方案均享 100% 退款保证。' : isFr ? 'Garantie satisfait ou remboursé à 100 % sur tous les forfaits payants.' : '100% money-back guarantee on all paid plans.'
          } ${isZh ? '客服邮箱：' : isFr ? 'Contact :' : 'Contact'} <a href="mailto:csmappholdings@gmail.com" class="text-purple-700 underline font-semibold">csmappholdings@gmail.com</a>.</div>
        </div>
      </section>

      <!-- FAQ -->
      <section class="space-y-4 pt-6 border-t border-slate-200">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '常见问题解答' : isFr ? 'Foire aux questions' : 'Frequently Asked Questions'
        }</h2>
        <div class="space-y-3">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h3 class="font-bold text-slate-900 text-sm">${
              isZh ? '7 天免费试用如何运作？' : isFr ? 'Comment fonctionne l’essai gratuit de 7 jours ?' : 'How does the 7-day free trial work?'
            }</h3>
            <p class="text-xs text-slate-600 mt-1">${
              isZh
                ? `${TRIAL_TERMS_EXACT_ZH} 您保存的行程与行李打包清单会完整保留。`
                : isFr
                  ? `${TRIAL_TERMS_EXACT_FR} Tous vos voyages et listes de vérification demeurent sauvegardés.`
                  : `${TRIAL_TERMS_EXACT} All your saved trips and packing lists stay intact.`
            }</p>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h3 class="font-bold text-slate-900 text-sm">${
              isZh ? '显示的行李费用是否保证与现场一致？' : isFr ? 'Les frais de bagages affichés sont-ils garantis ?' : 'Are baggage fees guaranteed?'
            }</h3>
            <p class="text-xs text-slate-600 mt-1">${
              isZh
                ? '行李费用为根据航司公开费率表整理的估算金额。由于航司会因航线、票价类型与购票渠道动态调整价格，出行前请务必向实际承运航空公司最终确认。'
                : isFr
                  ? 'Les frais sont des estimations tirées des barèmes publiés par les compagnies aériennes. Puisque les tarifs varient selon la liaison, la famille tarifaire et le canal d’achat, confirmez toujours auprès du transporteur exploitant.'
                  : 'Baggage fees are estimates derived from published airline baggage tables. Because carriers adjust fees dynamically by route, fare family, and booking channel, always confirm with your operating airline prior to travel.'
            }</p>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h3 class="font-bold text-slate-900 text-sm">${
              isZh ? '什么是空箱自重（皮重），为什么重要？' : isFr ? 'Qu’est-ce que le poids à vide (tare) et pourquoi est-ce important ?' : 'What is tare weight and why does it matter?'
            }</h3>
            <p class="text-xs text-slate-600 mt-1">${
              isZh
                ? '空箱自重（皮重）即空行李箱本身的重量。托运行李箱默认约 8.5 lb（软布）或 10.5 lb（硬壳，已占去标准 50 lb 限重的 21%），登机箱默认约 5.5 lb（软布）或 7.0 lb（硬壳）。'
                : isFr
                  ? 'Le poids à vide (tare) est le poids d’une valise vide. Une valise enregistrée pèse par défaut 8,5 lb (tissu) ou 10,5 lb (rigide, soit 21 % d’une franchise de 50 lb), et un bagage de cabine 5,5 lb (tissu) ou 7,0 lb (rigide).'
                  : 'Tare weight is the weight of an empty suitcase. Checked suitcases default to 8.5 lbs fabric or 10.5 lbs hard-shell (consuming 21% of a standard 50-lb allowance), while carry-ons default to 5.5 lbs fabric or 7.0 lbs hard-shell.'
            }</p>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h3 class="font-bold text-slate-900 text-sm">${
              isZh ? 'TSA / CATSA 3-1-1 液体规则检查器如何工作？' : isFr ? 'Comment fonctionne le vérificateur règle 3-1-1 de la TSA / ACSTA ?' : 'How does the TSA 3-1-1 &amp; CATSA checker work?'
            }</h3>
            <p class="text-xs text-slate-600 mt-1">${
              isZh
                ? '该检查器基于清单条款进行规则比对，对照实际出发国法规（美国 TSA 3-1-1 与加拿大 CATSA 规定，互不通用）核查随身洗漱液体及非固体食品。它并非摄像头或物理扫描仪，最终能否携带登机一律由机场安检人员现场决定。'
                : isFr
                  ? 'Le vérificateur est un contrôle fondé sur votre liste d’articles qui compare vos articles de toilette et aliments non solides aux règles du pays de départ (TSA É.-U. vs ACSTA Canada, qui ne sont pas interchangeables). Il ne s’agit ni d’un balayage par caméra ni d’une garantie — les agents de contrôle décident toujours.'
                  : 'The checker is a list-based rule reference comparing carry-on toiletries and non-solid foods against departure-country rules (US TSA 3-1-1 vs. Canadian CATSA, which are not interchangeable). It is not an optical or hardware scanner, and airport screening officers make the final decision.'
            }</p>
          </div>
        </div>
      </section>

      <!-- Verified Truths Notice -->
      <section class="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1.5">
        <strong class="font-bold block text-sm text-amber-900">${
          isZh ? 'GateReady 诚信说明与免责声明：' : isFr ? 'Politique de transparence et avis GateReady :' : 'GateReady Honesty Policy & Disclaimers:'
        }</strong>
        <p>${
          isZh
            ? 'GateReady 是一款行前打包与行程规划工具。显示的行李费用数据均为依据公开费率表整理的估算值，并非承运方报价保证。TSA 与 CATSA 液体检查基于列表规则比对，非X光或硬件扫描仪（最终解释权与裁定权归机场安检人员）。GateReady 不提供实时航班动态遥测、登机口变更提醒、GPS 行李定位或电子秤硬件测重。'
            : isFr
              ? 'GateReady est un outil de planification de voyage. Les montants de frais sont des estimations tirées de tableaux publiés, sans garantie. Le vérificateur TSA / ACSTA est basé sur des règles textuelles, non un lecteur optique (la décision finale revient aux agents de contrôle). GateReady ne fournit ni télémétrie de vol en direct, ni alertes de porte, ni suivi GPS, ni balance matérielle.'
              : 'GateReady is a trip planning assistant. Baggage fee figures are estimates based on published tables, not carrier guarantees. The TSA &amp; CATSA liquids checker is rule-based, not an x-ray or hardware scanner, and screening officers hold final authority. GateReady does not provide real-time flight telemetry, gate change alerts, GPS bag beacons, or hardware scales.'
        }</p>
        <p>${isZh ? '运营主体：' : isFr ? 'Exploité par' : 'Operated by'} <strong>CSM App Holdings</strong> · ${
          isZh ? '唯一官方支持邮箱：' : isFr ? 'Seul courriel officiel :' : 'Sole official support contact:'
        } <a href="mailto:csmappholdings@gmail.com" class="font-semibold underline">csmappholdings@gmail.com</a>.</p>
      </section>
    </div>
  `;
}

export function getRequirementsHubHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  return `
    <div class="space-y-8 max-w-4xl mx-auto py-6">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">${
          isZh
            ? '航空公司行李费用、行李额度与国际入境规定'
            : isFr
              ? 'Frais de bagages par compagnie, franchises et exigences d’entrée'
              : 'Baggage Fees by Airline, Luggage Allowances & Entry Requirements'
        }</h2>
        <p class="text-sm text-slate-600 leading-relaxed">
          ${isZh
            ? '创建行程前即可直接查询各航司公开托运行李费率及护照有效期规则。'
            : isFr
              ? 'Consultez immédiatement les frais de bagages publiés et les règles de validité du passeport avant de créer votre voyage.'
              : 'Look up published airline checked luggage fees and passport validity rules right now before creating a trip.'}
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch pt-2">
        <div class="p-6 sm:p-8 rounded-3xl bg-white border border-purple-200 shadow-md flex flex-col justify-between space-y-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-purple-700 uppercase tracking-wider bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">${
                isZh ? '行李信息' : isFr ? 'Info bagages' : 'Baggage Intel'
              }</span>
              <span class="text-[11px] font-bold text-slate-400">${isZh ? `${ACTIVE_AIRLINE_COUNT} 家现役 · ${ARCHIVED_AIRLINE_COUNT} 家已归档` : isFr ? `${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée` : `${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived`}</span>
            </div>
            <h3 class="text-xl font-black text-slate-900">${isZh ? '行李费用计算器' : isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              ${isZh
                ? `支持查询 ${ACTIVE_AIRLINE_COUNT} 家现役航司 + ${ARCHIVED_AIRLINE_COUNT} 份已归档指南，对比不同票价类型的随身与托运行李费用，预估出行开销。`
                : isFr
                  ? `Estimez les frais de bagages enregistrés et de cabine (${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée), comparez les familles tarifaires et anticipez votre budget.`
                  : `Calculate checked and carry-on luggage fees (${ACTIVE_AIRLINE_COUNT} active carriers + ${ARCHIVED_AIRLINE_COUNT} archived guide), compare fare-family inclusions, and estimate total costs.`}
            </p>
            <p class="text-[11px] text-slate-400">${
              isZh ? '依据航司公开费率表 · 订票时请再次确认' : isFr ? 'Barèmes publiés par les transporteurs · Confirmer à la réservation' : 'Published Carrier Fare Tables · Confirm at booking'
            }</p>
          </div>
          <div class="pt-4 border-t border-purple-100">
            <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="w-full h-11 px-5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-xs transition-colors">
              ${isZh ? '打开行李费用计算器 →' : isFr ? 'Ouvrir le calculateur de frais →' : 'Open Baggage Fee Calculator →'}
            </a>
          </div>
        </div>

        <div class="p-6 sm:p-8 rounded-3xl bg-white border border-purple-200 shadow-md flex flex-col justify-between space-y-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-purple-700 uppercase tracking-wider bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">${
                isZh ? '跨境规则' : isFr ? 'Règles frontalières' : 'Cross-Border Rules'
              }</span>
              <span class="text-[11px] font-bold text-slate-400">${isZh ? '加/美等护照适用' : isFr ? 'Passeports CA et É.-U.' : 'CA &amp; US Passports'}</span>
            </div>
            <h3 class="text-xl font-black text-slate-900">${isZh ? '入境要求快速查询' : isFr ? 'Vérification rapide des exigences d’entrée' : 'Entry Requirements Quick-Check'}</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              ${isZh
                ? '快速核查目的地护照有效期规定、签证及电子授权（UK ETA、ESTA、eTA、ETIAS）与官方政府旅行建议链接。'
                : isFr
                  ? 'Vérifiez la validité requise du passeport, les exigences de visa et les avis gouvernementaux officiels pour passeports canadiens et américains.'
                  : 'Check passport validity rules, visa requirements, and official government advisories for Canadian and US passport holders.'}
            </p>
            <p class="text-[11px] text-slate-400">${
              isZh ? '政府官方出入境门户 · 行前参考摘要' : isFr ? 'Portails gouvernementaux officiels · Résumé indicatif' : 'Official Government Portals · Reference summary'
            }</p>
          </div>
          <div class="pt-4 border-t border-purple-100">
            <a href="${localizePath('/entry-requirements/', lang)}" class="w-full h-11 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-xs transition-colors">
              ${isZh ? '查询入境要求 →' : isFr ? 'Vérifier les exigences d’entrée →' : 'Check Entry Requirements →'}
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function getTsaLiquidsCheckerHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const rowsData = isZh ? TSA_LIQUIDS_TABLE_ZH : isFr ? TSA_LIQUIDS_TABLE_FR : TSA_LIQUIDS_TABLE;
  const faqsData = isZh ? TSA_LIQUIDS_FAQS_ZH : isFr ? TSA_LIQUIDS_FAQS_FR : TSA_LIQUIDS_FAQS;

  const translateStatus = (status: string) => {
    if (isZh) {
      if (status === 'Yes') return '可以携带';
      if (status === 'No (Checked Only)') return '不可（仅限托运）';
      if (status === 'Exempt with Declaration') return '申报后豁免';
      return status;
    }
    if (!isFr) return status;
    if (status === 'Yes') return 'Oui';
    if (status === 'No (Checked Only)') return 'Non (Soute seulement)';
    if (status === 'Exempt with Declaration') return 'Exempté sur déclaration';
    return status;
  };

  const tableRows = rowsData.map((row) => `
    <tr>
      <td class="py-3 px-4 font-bold text-slate-900">${row.item}</td>
      <td class="py-3 px-4 font-mono text-[11px]">${row.size}</td>
      <td class="py-3 px-4 font-bold">
        <span class="inline-block px-2 py-0.5 rounded-md text-[11px] ${
          row.carryOnAllowed === 'Yes'
            ? 'bg-emerald-100 text-emerald-800'
            : row.carryOnAllowed === 'No (Checked Only)'
              ? 'bg-rose-100 text-rose-800'
              : 'bg-amber-100 text-amber-800'
        }">${translateStatus(row.carryOnAllowed)}</span>
      </td>
      <td class="py-3 px-4 text-slate-600 text-[11px] leading-relaxed">${row.notes}</td>
    </tr>
  `).join('');

  const faqCards = faqsData.map((faq) => `
    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
      <h3 class="font-bold text-slate-900">${faq.question}</h3>
      <p class="text-slate-600 leading-relaxed">${faq.answer}</p>
    </div>
  `).join('');

  return `
    <div class="space-y-6">
      <section class="p-5 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-black uppercase tracking-wider text-purple-800">${
            isZh
              ? '直接结论 — 美国 TSA 3-1-1 与加拿大 CATSA 液体规则对比'
              : isFr
                ? 'Réponse directe — Règle 3-1-1 de la TSA (É.-U.) vs règle ACSTA (Canada)'
                : 'Direct Answer — US TSA 3-1-1 vs. Canadian CATSA Liquids Rules'
          }</div>
          <span class="text-[11px] font-semibold text-slate-600">${
            isZh ? '核查日期：2026年12月23日' : isFr ? 'Vérifié le : 23 décembre 2026' : 'Last verified: December 23, 2026'
          }</span>
        </div>
        <p class="text-xs sm:text-sm text-slate-800 leading-relaxed">
          ${isZh
            ? '随身行李中的液体安检规定取决于您实际出发机场所在国家/地区的安检机构 — <strong>美国 TSA</strong> 与<strong>加拿大 CATSA</strong> 规则<strong>并不互通</strong>（例如 1 夸脱拉链袋 vs 1 升密封袋，以及 CATSA 对非固体食品的 100 g 上限）。GateReady 会在出发前依据清单和规则对照 <strong>3.4 fl oz（100 mL）</strong> 阈值核查您的液体条目 — 本工具非摄像头扫描仪，仅作行前参考（最终是否放行由现场安检人员裁定）。'
            : isFr
              ? 'Les règles sur les liquides en bagage de cabine dépendent de l’autorité de votre aéroport de départ — les règles de la <strong>TSA américaine</strong> et de l’<strong>ACSTA canadienne</strong> ne sont <strong>pas interchangeables</strong> (format du sac et limite de 100 g pour aliments non solides au Canada). GateReady effectue une vérification basée sur votre liste d’articles par rapport au seuil de <strong>3,4 oz liq. (100 mL)</strong> avant le départ — il ne s’agit pas d’une caméra et le résultat demeure indicatif (la décision finale appartient aux agents de contrôle à l’aéroport).'
              : 'Carry-on liquid security rules depend on your departure airport authority — <strong>US TSA</strong> and <strong>Canadian CATSA</strong> rules are <strong>not interchangeable</strong> (e.g., 1-quart zip bag vs. 1-liter resealable bag and CATSA’s 100 g non-solid food limit). GateReady performs a rule- and list-based catalog audit against the <strong>3.4 fl oz (100 mL)</strong> threshold before departure — it is not a camera scanner and provides planning guidance only (checkpoint screening officers always make the final decision).'}
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
          <div class="p-4 rounded-2xl bg-white border border-purple-200 space-y-1.5">
            <div class="font-black text-slate-900">🇺🇸 ${isZh ? '美国 — TSA 3-1-1 规则' : isFr ? 'États-Unis — Règle 3-1-1 de la TSA' : 'United States — TSA 3-1-1 Rule'}</div>
            <ul class="list-disc list-inside space-y-1 text-slate-700">
              <li><strong>${isZh ? '单瓶上限：' : isFr ? 'Limite par contenant :' : 'Container limit:'}</strong> ${isZh ? '每种液体、凝胶、气溶胶、乳霜或膏状物 ≤ 3.4 fl oz (100 mL)' : isFr ? '≤ 3,4 oz liq. (100 mL) par liquide, gel, aérosol, crème ou pâte' : '≤ 3.4 fl oz (100 mL) per liquid, gel, aerosol, cream, or paste'}</li>
              <li><strong>${isZh ? '塑料袋上限：' : isFr ? 'Limite de sac :' : 'Bag limit:'}</strong> ${isZh ? '每位乘客限带 1 个透明 1 夸脱（quart）自封塑料袋' : isFr ? '1 sac refermable transparent de 1 pinte (1 quart) par passager' : '1 clear, quart-sized zip-top plastic bag per passenger'}</li>
              <li><strong>${isZh ? '官方来源：' : isFr ? 'Source officielle :' : 'Official source:'}</strong> <a href="https://www.tsa.gov/travel/security-screening/liquids-aerosols-gels-rule" target="_blank" rel="noopener noreferrer" class="text-purple-700 underline font-semibold">${isZh ? 'TSA 液体、气溶胶与凝胶规则 ↗' : isFr ? 'Règle TSA liquides, aérosols et gels ↗' : 'TSA Liquids, Aerosols &amp; Gels Rule ↗'}</a></li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-white border border-purple-200 space-y-1.5">
            <div class="font-black text-slate-900">🇨🇦 ${isZh ? '加拿大 — CATSA 100 mL / 1 L 规则' : isFr ? 'Canada — Règle 100 mL / 1 L de l’ACSTA' : 'Canada — CATSA 100 mL / 1 L Rule'}</div>
            <ul class="list-disc list-inside space-y-1 text-slate-700">
              <li><strong>${isZh ? '单瓶上限：' : isFr ? 'Limite par contenant :' : 'Container limit:'}</strong> ${isZh ? '液体、气溶胶、凝胶及非固体食品（如酸奶、抹酱、糖浆）≤ 100 mL（或 100 g）' : isFr ? '≤ 100 mL (ou 100 g) pour liquides, aérosols, gels et aliments non solides (yogourt, tartinades, sirop)' : '≤ 100 mL (or 100 g) for liquids, aerosols, gels, and non-solid food (e.g., yogurt, spreads, syrup)'}</li>
              <li><strong>${isZh ? '塑料袋上限：' : isFr ? 'Limite de sac :' : 'Bag limit:'}</strong> ${isZh ? '每位乘客限带 1 个最大容量 1 升（1 L）的透明封闭可重复密封塑料袋' : isFr ? '1 sac en plastique transparent, fermé et refermable d’une capacité maximale de 1 litre (1 L) par passager' : '1 clear, closed, resealable plastic bag with maximum capacity of 1 liter (1 L) per passenger'}</li>
              <li><strong>${isZh ? '官方来源：' : isFr ? 'Source officielle :' : 'Official source:'}</strong> <a href="${
                isFr
                  ? 'https://www.catsa-acsta.gc.ca/fr/ce-que-vous-pouvez-apporter/liquides-aliments-non-solides-articles-personnels'
                  : 'https://www.catsa-acsta.gc.ca/en/what-can-bring/liquids-non-solid-food-personal-items'
              }" target="_blank" rel="noopener noreferrer" class="text-purple-700 underline font-semibold">${
                isZh ? 'CATSA 液体与非固体食品官方指南 ↗' : isFr ? 'Guide ACSTA liquides et aliments non solides ↗' : 'CATSA Liquids &amp; Non-Solid Food Guide ↗'
              }</a></li>
            </ul>
          </div>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh
            ? '常见随身液体、凝胶、气溶胶及非固体食品规定对照表'
            : isFr
              ? 'Tableau des liquides, gels, aérosols et aliments non solides courants en cabine'
              : 'Common Carry-On Liquid, Gel, Aerosol &amp; Non-Solid Food Rules Table'
        }</h2>
        <p class="text-xs text-slate-600">${
          isZh
            ? '美国 TSA 与加拿大 CATSA 常见容器规格对照核查表，安检时请始终配合现场安检人员指引。'
            : isFr
              ? 'Comparaison des formats courants selon les règles TSA (États-Unis) et ACSTA (Canada). Suivez toujours les directives des agents au contrôle.'
              : 'Side-by-side container size audit across TSA (United States) and CATSA (Canada) airport security rules. Always follow screening officer direction at the checkpoint.'
        }</p>
        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th class="py-3 px-4">${isZh ? '物品' : isFr ? 'Article' : 'Item'}</th>
                <th class="py-3 px-4">${isZh ? '瓶身标称容量' : isFr ? 'Format indiqué' : 'Printed Size'}</th>
                <th class="py-3 px-4">${isZh ? '随身携带状态' : isFr ? 'Statut en cabine' : 'Carry-On Status'}</th>
                <th class="py-3 px-4">${isZh ? '安检说明' : isFr ? 'Notes de contrôle' : 'Screening Notes'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${tableRows}
            </tbody>
          </table>
        </div>
      </section>

      <section class="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs">
        <div class="font-bold text-amber-900">${isZh ? '医疗与婴幼儿液体豁免规则' : isFr ? 'Exemptions médicales et pour nourrissons' : 'Medical &amp; Infant Liquid Exemptions'}</div>
        <p class="text-amber-950 leading-relaxed">
          ${isZh
            ? '依据 TSA 与 CATSA 规定，合理行程用量的液体处方药、胰岛素及冰袋、隐形眼镜护理液，以及超过 3.4 fl oz（100 mL）的婴儿配方奶、母乳或婴幼儿果泥均可在随身行李中携带。过安检时请将其与 1 夸脱（TSA）或 1 升（CATSA）液体袋分开，并主动向安检人员申报。'
            : isFr
              ? 'Les médicaments liquides sur ordonnance, l’insuline et blocs réfrigérants, la solution saline pour lentilles ainsi que le lait maternel, préparation pour nourrissons ou purées pour tout-petits de plus de 3,4 oz liq. (100 mL) sont permis en cabine en quantités raisonnables selon la TSA et l’ACSTA. Présentez-les séparément de votre sac de 1 pinte / 1 litre.'
              : 'Prescription liquid medications, insulin/ice packs, saline contact solution, and baby formula, breast milk, or toddler purées over 3.4 fl oz (100 mL) are permitted in carry-on luggage in reasonable quantities under both TSA and CATSA rules. Separate them from your 1-quart (TSA) or 1-liter (CATSA) bag and declare them to the screening officer at the checkpoint.'}
        </p>
      </section>

      <section class="space-y-4 pt-4 border-t border-slate-100">
        <h2 class="text-lg font-black text-slate-900 tracking-tight">${
          isZh ? 'TSA 3-1-1 与 CATSA 液体规则常见问题' : isFr ? 'FAQ sur la règle 3-1-1 TSA et ACSTA' : 'TSA 3-1-1 &amp; CATSA Liquids FAQs'
        }</h2>
        <div class="space-y-3 text-xs">
          ${faqCards}
        </div>
      </section>

      <section class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap gap-3 text-xs font-bold text-purple-600">
          <a href="${localizePath('/carry-on-checker/', lang)}" class="hover:underline">${isZh ? '随身行李尺寸检查器 →' : isFr ? 'Vérificateur format cabine →' : 'Carry-On Size Checker →'}</a>
          <a href="${localizePath('/personal-item-checker/', lang)}" class="hover:underline">${isZh ? '个人物品尺寸检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Checker →'}</a>
          <a href="${localizePath('/packing-list-7-day/', lang)}" class="hover:underline">${isZh ? '7 天随身打包清单 →' : isFr ? 'Liste cabine 7 jours →' : '7-Day Carry-On List →'}</a>
          <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="hover:underline">${isZh ? '行李费用计算器 →' : isFr ? 'Calculateur de frais →' : 'Baggage Fee Calculator →'}</a>
          <a href="${localizePath('/airlines/', lang)}" class="hover:underline">${isZh ? `${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 家已归档) →` : isFr ? `${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivé) →` : `${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide) →`}</a>
        </div>
        <a href="${localizePath('/?action=new_trip&mode=PLANE', lang)}" class="h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">
          ${isZh ? '免费检查我的打包清单 →' : isFr ? 'Vérifier ma liste gratuitement →' : 'Audit My Packing List Free →'}
        </a>
      </section>
    </div>
  `;
}

export function getCarryOnCheckerHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const featuredIds = [
    'aircanada',
    'westjet',
    'porter',
    'airtransat',
    'flair',
    'delta',
    'american',
    'united',
    'southwest',
    'jetblue',
    'alaska',
    'frontier',
    'britishairways',
    'lufthansa',
    'ryanair',
    'singapore'
  ];
  const map = new Map(AIRLINE_GUIDES.map((g) => [g.id, getLocalizedAirlineGuide(g, lang)]));
  const rows = featuredIds
    .map((id) => map.get(id))
    .filter((g): g is AirlineGuideItem => Boolean(g))
    .map((g) => `
      <tr>
        <td class="py-3 px-4 font-bold text-slate-900"><a href="${localizePath(g.canonicalPath, lang)}" class="underline hover:text-purple-600">${g.name}</a></td>
        <td class="py-3 px-4">${g.limits.carryOnLimit.split(/[（(]/)[0].trim()}</td>
        <td class="py-3 px-4 font-semibold">${g.limits.carryOnWeightLimit ? g.limits.carryOnWeightLimit.split(/[;；]/)[0].trim() : (isZh ? '无固定限重' : isFr ? 'Aucune limite' : 'No limit')}</td>
        <td class="py-3 px-4 text-slate-600">${g.limits.personalLimit.split(/[（(]/)[0].trim()}</td>
        <td class="py-3 px-4 font-bold">${g.fees.carryOnFee === 0 ? (isZh ? '免费 ($0)*' : isFr ? 'Gratuit (0 $)*' : 'Free ($0)*') : fmtFee(g.fees.carryOnFee, g.fees.currencySymbol, g.fees.currency, lang)}</td>
      </tr>
    `)
    .join('');

  const faqCards = (isZh ? CARRY_ON_FAQS_ZH : isFr ? CARRY_ON_FAQS_FR : CARRY_ON_FAQS).map((faq) => `
    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
      <h3 class="font-bold text-slate-900">${faq.question}</h3>
      <p class="text-slate-600 leading-relaxed">${faq.answer}</p>
    </div>
  `).join('');

  return `
    <div class="space-y-6">
      <section class="p-5 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-2">
        <div class="text-xs font-black uppercase tracking-wider text-purple-800">${
          isZh ? '直接结论 — 登机口行李框、客舱限重与空箱自重（皮重）' : isFr ? 'Réponse directe — Gabarits de porte, limites de poids et tare' : 'Direct Answer — Carry-On Gate Sizers, Weight Caps &amp; Tare'
        }</div>
        <p class="text-xs sm:text-sm text-slate-800 leading-relaxed">
          ${isZh
            ? '航空公司随身行李尺寸上限始终包含<strong>滚轮、提手与外侧口袋</strong>，并须能顺利放入登机口金属行李测量框。北美主流航司（Air Canada、WestJet、Delta、United、American、Air Transat）对头顶随身行李<strong>不设固定数字限重</strong>（只要求能自行举起放入头顶行李舱），而 Porter（20 lb）、Lufthansa（17.6 lb）与 Qantas / Singapore（15.4 lb / 7 kg）则执行严格称重，其中一只<strong>5.5 至 7.0 lb 的空登机箱</strong>就会占去限重额度的 25%–45%。'
            : isFr
              ? 'Les dimensions du bagage de cabine incluent toujours les <strong>roulettes, poignées et poches extérieures</strong> et la valise doit glisser sans forcer dans le gabarit de mesure à la porte. Les grands transporteurs canadiens et américains (Air Canada, WestJet, Delta, United, American, Air Transat) n’imposent <strong>aucun plafond de poids fixe</strong> tant que vous hissez la valise seul, alors que Porter (20 lb), Lufthansa (17,6 lb) et Qantas/Singapore (15,4 lb / 7 kg) appliquent des plafonds stricts où une <strong>valise vide de 5,5 à 7,0 lb</strong> représente déjà 25 %–45 % de la limite.'
              : 'Airline carry-on size limits always include <strong>wheels, handles, and exterior pockets</strong> and must drop smoothly inside the departure gate metal sizer box. Major US and Canadian carriers (Air Canada, WestJet, Delta, United, American, Air Transat) set <strong>no strict numeric carry-on weight cap</strong> as long as you can lift the bag unassisted, whereas carriers such as Porter (20 lbs), Lufthansa (17.6 lbs), and Qantas/Singapore (15.4 lbs / 7 kg) enforce strict weight caps where an empty <strong>5.5 to 7.0 lb roller</strong> already uses 25%–45% of your weight limit.'}
        </p>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh
            ? '随身行李尺寸与限重对比（美、加及全球主流航空公司）'
            : isFr
              ? 'Comparatif format et poids du bagage de cabine (grandes compagnies)'
              : 'Carry-On Size &amp; Weight Limit Comparison (Major US, Canadian &amp; Global Airlines)'
        }</h2>
        <p class="text-xs text-slate-600">${
          isZh
            ? '以下公开随身行李尺寸、客舱限重与个人物品标准核查至 2026 年 11 月 26 日。'
            : isFr
              ? 'Dimensions publiées en cabine, plafonds de poids et limites d’article personnel vérifiés le 26 novembre 2026.'
              : 'Published carry-on dimensions, cabin weight caps, and personal-item limits verified November 26, 2026.'
        }</p>
        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th class="py-3 px-4">${isZh ? '航空公司' : isFr ? 'Compagnie aérienne' : 'Airline'}</th>
                <th class="py-3 px-4">${isZh ? '随身行李最大尺寸' : isFr ? 'Format max cabine' : 'Carry-On Max Size'}</th>
                <th class="py-3 px-4">${isZh ? '限重' : isFr ? 'Limite de poids' : 'Weight Cap'}</th>
                <th class="py-3 px-4">${isZh ? '个人物品' : isFr ? 'Article personnel' : 'Personal Item'}</th>
                <th class="py-3 px-4">${isZh ? '随身行李费' : isFr ? 'Frais cabine' : 'Carry-On Fee'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${rows}
            </tbody>
          </table>
        </div>
        <p class="text-[11px] text-slate-500">
          ${isZh
            ? '*Air Canada Basic（北美/阳光航线）、WestJet UltraBasic（加/美航线）、United Basic Economy（多数国内线）与 SAS Go Light 仅包含座椅下方个人物品，不含头顶随身行李。数据核查至 2026 年 11 月 26 日；具体以航线、票价类型、会员等级及实际承运方规则为准，出发前请再次确认。'
            : isFr
              ? '*Air Canada Base (AN/Soleil), WestJet UltraBasic (Canada/É.-U.), United Basic Economy (majorité des vols intérieurs) et SAS Go Light autorisent seulement l’article personnel sous le siège sans coffre supérieur. Données vérifiées le 26 novembre 2026 — confirmez avant le départ.'
              : '*Air Canada Basic (NA/Sun), WestJet UltraBasic (Canada/US), United Basic Economy (most domestic), and SAS Go Light allow an under-seat personal item only and exclude overhead carry-on bins. Static published estimates verified November 26, 2026; route, fare family, loyalty status, and operating carrier rules apply — always confirm before departure.'}
        </p>
      </section>

      <section class="space-y-4 pt-4 border-t border-slate-100">
        <h2 class="text-lg font-black text-slate-900 tracking-tight">${
          isZh ? '随身行李测量框与限重常见问题' : isFr ? 'FAQ — Gabarits et poids limite en cabine' : 'Carry-On Sizer &amp; Weight Limit FAQs'
        }</h2>
        <div class="space-y-3 text-xs">
          ${faqCards}
        </div>
      </section>

      <section class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap gap-3 text-xs font-bold text-purple-600">
          <a href="${localizePath('/personal-item-checker/', lang)}" class="hover:underline">${isZh ? '个人物品尺寸检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Size Checker →'}</a>
          <a href="${localizePath('/airlines/', lang)}" class="hover:underline">${isZh ? `${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 家已归档) →` : isFr ? `${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivé) →` : `${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide) →`}</a>
          <a href="${localizePath('/tare-weight/', lang)}" class="hover:underline">${isZh ? '空箱自重（皮重）指南 →' : isFr ? 'Guide poids à vide (tare) →' : 'Tare Weight Guide →'}</a>
          <a href="${localizePath('/tsa-liquids-checker/', lang)}" class="hover:underline">${isZh ? 'TSA / CATSA 液体检查器 →' : isFr ? 'Vérificateur liquides TSA / ACSTA →' : 'TSA 3-1-1 Liquids Checker →'}</a>
          <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="hover:underline">${isZh ? '行李费用计算器 →' : isFr ? 'Calculateur de frais →' : 'Baggage Fee Calculator →'}</a>
        </div>
        <a href="${localizePath('/?action=new_trip&mode=PLANE', lang)}" class="h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">
          ${isZh ? '免费测算我的随身行李 →' : isFr ? 'Modéliser mon bagage gratuitement →' : 'Model My Carry-On Free →'}
        </a>
      </section>
    </div>
  `;
}

export function getPackingList7DayHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const capsuleData = isZh ? PACKING_7_DAY_CAPSULE_ZH : isFr ? PACKING_7_DAY_CAPSULE_FR : PACKING_7_DAY_CAPSULE;
  const faqData = isZh ? PACKING_LIST_7_DAY_FAQS_ZH : isFr ? PACKING_LIST_7_DAY_FAQS_FR : PACKING_LIST_7_DAY_FAQS;

  const wardrobeTotalLbs = Math.round(
    capsuleData.filter((r) => !r.isKit).reduce((acc, row) => acc + Math.round(row.quantity * row.unitWeightLbs * 10) / 10, 0) * 10
  ) / 10;
  const wardrobeTotalVolL = Math.round(
    capsuleData.filter((r) => !r.isKit).reduce((acc, row) => acc + Math.round(row.quantity * row.unitVolumeLiters * 10) / 10, 0) * 10
  ) / 10;
  const kitTotalLbs = Math.round(
    capsuleData.filter((r) => r.isKit).reduce((acc, row) => acc + Math.round(row.quantity * row.unitWeightLbs * 10) / 10, 0) * 10
  ) / 10;
  const kitTotalVolL = Math.round(
    capsuleData.filter((r) => r.isKit).reduce((acc, row) => acc + Math.round(row.quantity * row.unitVolumeLiters * 10) / 10, 0) * 10
  ) / 10;
  const wornTravelDayLbs = 3.5;
  const wornTravelDayVolL = 7.5;
  const wardrobePackedVolL = Math.round((wardrobeTotalVolL - wornTravelDayVolL) * 10) / 10;
  const packedContentsLbs = Math.round((wardrobeTotalLbs - wornTravelDayLbs + kitTotalLbs) * 10) / 10;
  const packedContentsVolL = Math.round((wardrobePackedVolL + kitTotalVolL) * 10) / 10;

  const rows = capsuleData.map((row) => {
    const lineWt = (Math.round(row.quantity * row.unitWeightLbs * 10) / 10).toFixed(1);
    const lineVol = (Math.round(row.quantity * row.unitVolumeLiters * 10) / 10).toFixed(1);
    return `
    <tr>
      <td class="py-3 px-4 font-bold text-purple-700 whitespace-nowrap">${row.category}</td>
      <td class="py-3 px-4 font-semibold text-slate-900">${row.item}</td>
      <td class="py-3 px-4 font-mono">${row.quantity}</td>
      <td class="py-3 px-4 font-mono">${row.unitWeightLbs.toFixed(2)} lb</td>
      <td class="py-3 px-4 font-bold">${lineWt} lb</td>
      <td class="py-3 px-4 font-bold text-purple-700">~${lineVol} L</td>
      <td class="py-3 px-4 text-slate-500 text-[11px]">${row.notes}</td>
    </tr>
  `;
  }).join('');

  const faqCards = faqData.map((faq) => `
    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
      <h3 class="font-bold text-slate-900">${faq.question}</h3>
      <p class="text-slate-600 leading-relaxed">${faq.answer}</p>
    </div>
  `).join('');

  return `
    <div class="space-y-6">
      <section class="p-5 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-2">
        <div class="text-xs font-black uppercase tracking-wider text-purple-800">${
          isZh ? '直接结论 — 7 天只带随身行李的 5-4-3-2-1 胶囊打包公式' : isFr ? 'Réponse directe — La formule capsule 5-4-3-2-1 pour 7 jours en cabine' : 'Direct Answer — The 5-4-3-2-1 7-Day Carry-On Formula'
        }</div>
        <p class="text-xs sm:text-sm text-slate-800 leading-relaxed">
          ${isZh
            ? `如果 7 天出行只想装进一个随身登机箱，GateReady 推荐<strong>5-4-3-2-1 胶囊搭配法</strong>：<strong>5 件上装、4 条下装、3 件外层/外套、2 双鞋、1 套泳衣或正装</strong>（外加 8 套贴身内衣袜）。整套衣物估算共约 <strong>${wardrobeTotalLbs.toFixed(1)} lb</strong>、<strong>${wardrobeTotalVolL.toFixed(1)} L</strong>；出发当天将最重的一双运动鞋、牛仔裤和外层穿在身上即可减少 <strong>~${wornTravelDayLbs.toFixed(1)} lb</strong> 与 <strong>~${wornTravelDayVolL.toFixed(1)} L</strong>，箱内衣物仅占约 <strong>~${wardrobePackedVolL.toFixed(1)} L</strong> — 加上 <strong>${kitTotalVolL.toFixed(1)} L</strong> 的 TSA 3-1-1 与电子配件包，内装总重约 <strong>~${packedContentsLbs.toFixed(1)} lb</strong>、<strong>~${packedContentsVolL.toFixed(1)} L 估算体积</strong>（<strong>38 L 软布箱毛重 18.0 lb · 容积占比 ~66%</strong> 或 <strong>35 L 硬壳箱毛重 19.5 lb · 容积占比 ~71%</strong>），轻松低于 20–22 lb 航司随身限重。`
            : isFr
              ? `Pour partir 7 jours avec un seul bagage de cabine, GateReady recommande la <strong>matrice capsule 5-4-3-2-1</strong> : <strong>5 hauts, 4 bas, 3 couches, 2 paires de chaussures, 1 maillot ou tenue habillée</strong> (plus 8 paires de sous-vêtements/chaussettes). La garde-robe totalise <strong>~${wardrobeTotalLbs.toFixed(1)} lb</strong> et <strong>~${wardrobeTotalVolL.toFixed(1)} L estimés</strong> ; porter vos espadrilles, jeans et manteau dans l’avion retire <strong>~${wornTravelDayLbs.toFixed(1)} lb</strong> et <strong>~${wornTravelDayVolL.toFixed(1)} L</strong>, soit <strong>~${wardrobePackedVolL.toFixed(1)} L est. de vêtements</strong> — ou <strong>~${packedContentsLbs.toFixed(1)} lb</strong> et <strong>~${packedContentsVolL.toFixed(1)} L estimés</strong> avec la trousse TSA 3-1-1 et tech de <strong>${kitTotalVolL.toFixed(1)} L</strong> (<strong>18,0 lb brut · ~66 % d’un 38 L souple</strong> ou <strong>19,5 lb brut · ~71 % d’un 35 L rigide</strong>), bien sous les limites de 20–22 lb.`
              : `To pack 7 days cleanly inside one carry-on suitcase, GateReady recommends the <strong>5-4-3-2-1 capsule matrix</strong>: <strong>5 tops, 4 bottoms, 3 layers, 2 pairs of shoes, 1 swimwear/dressy set</strong> (plus 8 pairs of underwear and socks). The clothing capsule totals an estimated <strong>${wardrobeTotalLbs.toFixed(1)} lbs</strong> and <strong>${wardrobeTotalVolL.toFixed(1)} L</strong>; wearing your heaviest sneakers, jeans, and outerwear on travel day saves <strong>~${wornTravelDayLbs.toFixed(1)} lbs</strong> and <strong>~${wornTravelDayVolL.toFixed(1)} L</strong>, leaving <strong>~${wardrobePackedVolL.toFixed(1)} L est.</strong> of packed clothes—or <strong>~${packedContentsLbs.toFixed(1)} lbs</strong> and <strong>~${packedContentsVolL.toFixed(1)} L est.</strong> with the <strong>${kitTotalVolL.toFixed(1)} L</strong> TSA 3-1-1 &amp; tech kit (<strong>18.0 lbs gross · ~66% of a 38 L fabric bag</strong> or <strong>19.5 lbs gross · ~71% of a 35 L hard-shell</strong>), safely under 20–22 lb airline carry-on limits.`}
        </p>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '7 天 5-4-3-2-1 胶囊打包清单明细表' : isFr ? 'Tableau de préparation capsule 5-4-3-2-1 sur 7 jours' : '7-Day 5-4-3-2-1 Capsule Packing Table'
        }</h2>
        <p class="text-xs text-slate-600">${
          isZh
            ? '每一行均列出标准单件重量与估算体积（未扣除登机当天穿在身上的运动鞋、牛仔裤和外层，后者可省出约 ~3.5 lb 与 ~7.5 L 空间）。'
            : isFr
              ? 'Chaque ligne inclut le poids et le volume unitaires estimatifs avant les vêtements portés à l’embarquement (~3,5 lb et ~7,5 L économisés en portant espadrilles, jeans et veste).'
              : 'Every line includes catalog unit weight and estimated packed volume before travel-day worn items (wearing your heaviest sneakers, jeans, and outerwear onto the plane shaves ~3.5 lbs and ~7.5 L off bag space).'
        }</p>
        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th class="py-3 px-4">${isZh ? '类别' : isFr ? 'Catégorie' : 'Slot'}</th>
                <th class="py-3 px-4">${isZh ? '物品' : isFr ? 'Article' : 'Item'}</th>
                <th class="py-3 px-4">${isZh ? '数量' : isFr ? 'Qté' : 'Qty'}</th>
                <th class="py-3 px-4">${isZh ? '单件估重' : isFr ? 'Est. unitaire' : 'Unit Wt Est.'}</th>
                <th class="py-3 px-4">${isZh ? '小计估重' : isFr ? 'Poids total est.' : 'Line Wt Est.'}</th>
                <th class="py-3 px-4">${isZh ? '小计体积' : isFr ? 'Volume est.' : 'Line Vol Est.'}</th>
                <th class="py-3 px-4">${isZh ? '打包说明' : isFr ? 'Note de préparation' : 'Packing Note'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${rows}
            </tbody>
          </table>
        </div>
      </section>

      <section class="space-y-4 pt-4 border-t border-slate-100">
        <h2 class="text-lg font-black text-slate-900 tracking-tight">${
          isZh ? '7 天随身行李打包常见问题' : isFr ? 'FAQ — Bagage de cabine 7 jours' : '7-Day Carry-On Packing FAQs'
        }</h2>
        <div class="space-y-3 text-xs">
          ${faqCards}
        </div>
      </section>

      <section class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap gap-3 text-xs font-bold text-purple-600">
          <a href="${localizePath('/outfit-calculator/', lang)}" class="hover:underline">${isZh ? '衣物数量计算器 →' : isFr ? 'Calculateur de tenues →' : 'Outfit Calculator →'}</a>
          <a href="${localizePath('/carry-on-checker/', lang)}" class="hover:underline">${isZh ? '随身行李检查器 →' : isFr ? 'Vérificateur format cabine →' : 'Carry-On Checker →'}</a>
          <a href="${localizePath('/personal-item-checker/', lang)}" class="hover:underline">${isZh ? '个人物品检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Checker →'}</a>
          <a href="${localizePath('/tsa-liquids-checker/', lang)}" class="hover:underline">${isZh ? 'TSA / CATSA 液体检查器 →' : isFr ? 'Vérificateur liquides TSA / ACSTA →' : 'TSA 3-1-1 Liquids Checker →'}</a>
          <a href="${localizePath('/tare-weight/', lang)}" class="hover:underline">${isZh ? '空箱自重（皮重）指南 →' : isFr ? 'Guide poids à vide (tare) →' : 'Tare Weight Guide →'}</a>
          <a href="${localizePath('/airlines/', lang)}" class="hover:underline">${isZh ? `${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 家已归档) →` : isFr ? `${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivé) →` : `${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide) →`}</a>
        </div>
        <a href="${localizePath('/?action=new_trip', lang)}" class="h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">
          ${isZh ? '生成我的 7 天胶囊行程 →' : isFr ? 'Créer ma liste capsule 7 jours →' : 'Build My 7-Day Capsule Trip →'}
        </a>
      </section>
    </div>
  `;
}

export function getOutfitCalculatorHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const sampleDefault = computeOutfitLadder({ nights: 4, hasLaundry: false, tripType: 'casual' });
  const tierSamples = [
    { nights: 2, label: '3-2-1', range: isZh ? '1–3 晚' : isFr ? '1 à 3 nuits' : '1–3 nights' },
    { nights: 4, label: '3-3-3', range: isZh ? '4–5 晚' : isFr ? '4 à 5 nuits' : '4–5 nights' },
    { nights: 7, label: '5-4-3-2-1', range: isZh ? '6 晚及以上' : isFr ? '6 nuits et +' : '6+ nights' }
  ].map((s) => ({
    ...s,
    noLaundry: computeOutfitLadder({ nights: s.nights, hasLaundry: false, tripType: 'casual' }),
    withLaundry: computeOutfitLadder({ nights: s.nights, hasLaundry: true, tripType: 'casual' })
  }));
  const faqData = isZh ? OUTFIT_CALCULATOR_FAQS_ZH : isFr ? OUTFIT_CALCULATOR_FAQS_FR : OUTFIT_CALCULATOR_FAQS;

  return `
    <div class="space-y-6">
      <section class="p-5 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-2">
        <div class="text-xs font-black uppercase tracking-wider text-purple-800">${
          isZh ? '直接结论 — 按行程天数阶梯套用胶囊打包公式' : isFr ? 'Réponse directe — Formule capsule selon la durée' : 'Direct Answer — Capsule Formula by Trip Length'
        }</div>
        <p class="text-xs sm:text-sm text-slate-800 leading-relaxed">${sampleDefault.getSummaryAnswer(lang)}</p>
        <p class="text-xs text-slate-600 leading-relaxed">${
          isZh
            ? 'GateReady 依据行程天数依次套用 3-2-1（1–3 晚）、3-3-3（4–5 晚）与 5-4-3-2-1（6 晚及以上）胶囊配比；如安排中途洗衣则自动减量，并扣除登机当天穿在身上的衣物（1 条下装、1 件外层、1 双鞋 ≈ 省出 7.5 L 空间）。'
            : isFr
              ? 'GateReady applique l’échelle progressive 3-2-1 (1–3 nuits), 3-3-3 (4–5 nuits) et 5-4-3-2-1 (6+ nuits), avec réduction automatique si vous prévoyez une lessive à mi-parcours et une déduction des vêtements portés le jour du vol (1 bas, 1 couche, 1 paire de chaussures ≈ 7,5 L économisés).'
              : 'GateReady uses the 3-2-1 ladder for 1–3 nights, 3-3-3 for 4–5 nights, and 5-4-3-2-1 for 6+ nights, trimming garment counts cleanly with mid-trip laundry and deducting travel-day worn items (1 bottom, 1 layer, 1 pair of shoes ≈ 7.5 L saved).'
        }</p>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? '衣物数量阶梯参考表：3-2-1、3-3-3 与 5-4-3-2-1' : isFr ? 'Tableau de référence : paliers 3-2-1, 3-3-3 et 5-4-3-2-1' : 'Outfit-Count Ladder: 3-2-1, 3-3-3 &amp; 5-4-3-2-1 Reference'
        }</h2>
        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th class="py-3 px-4">${isZh ? '阶梯档位' : isFr ? 'Palier' : 'Ladder Tier'}</th>
                <th class="py-3 px-4">${isZh ? '行程晚数' : isFr ? 'Durée' : 'Stay Length'}</th>
                <th class="py-3 px-4">${isZh ? '不洗衣（上装 / 下装 / 外层）' : isFr ? 'Sans lessive (H / B / C)' : 'Standard (Tops / Bottoms / Layers)'}</th>
                <th class="py-3 px-4">${isZh ? '中途洗衣（上装 / 下装 / 外层）' : isFr ? 'Avec lessive (H / B / C)' : 'With Laundry (Tops / Bottoms / Layers)'}</th>
                <th class="py-3 px-4">${isZh ? '洗衣可省空间（估算）' : isFr ? 'Économie lessive (est.)' : 'Laundry Saved (est.)'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${tierSamples.map((row) => `
                <tr>
                  <td class="py-3 px-4 font-black text-purple-700">${row.label}</td>
                  <td class="py-3 px-4 font-semibold text-slate-900">${row.range}</td>
                  <td class="py-3 px-4 tabular-nums">${row.noLaundry.counts.tops} / ${row.noLaundry.counts.bottoms} / ${row.noLaundry.counts.layers} (~${row.noLaundry.estimatedWeightLbs.toFixed(1)} ${isZh || isFr ? 'lb' : 'lbs'} · ~${row.noLaundry.estimatedVolumeLiters.toFixed(1)} L ${isZh ? '估算' : 'est.'})</td>
                  <td class="py-3 px-4 tabular-nums font-semibold text-emerald-700">${row.withLaundry.counts.tops} / ${row.withLaundry.counts.bottoms} / ${row.withLaundry.counts.layers} (~${row.withLaundry.estimatedWeightLbs.toFixed(1)} ${isZh || isFr ? 'lb' : 'lbs'} · ~${row.withLaundry.estimatedVolumeLiters.toFixed(1)} L ${isZh ? '估算' : 'est.'})</td>
                  <td class="py-3 px-4 tabular-nums">−${row.withLaundry.laundrySavedPieces} ${isZh ? '件' : isFr ? 'articles' : 'items'} (~${row.withLaundry.laundrySavedWeightLbs.toFixed(1)} ${isZh || isFr ? 'lb' : 'lbs'} · ~${row.withLaundry.laundrySavedVolumeLiters.toFixed(1)} L ${isZh ? '估算' : 'est.'})</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="space-y-4 pt-4 border-t border-slate-100">
        <h2 class="text-lg font-black text-slate-900 tracking-tight">${
          isZh ? '出行衣物计算器常见问题' : isFr ? 'FAQ — Calculateur du nombre de tenues' : 'Trip Outfit Calculator FAQs'
        }</h2>
        <div class="space-y-3 text-xs">
          ${faqData.map((faq) => `
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <h3 class="font-bold text-slate-900">${faq.question}</h3>
              <p class="text-slate-600 leading-relaxed">${faq.answer}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap gap-3 text-xs font-bold text-purple-600">
          <a href="${localizePath('/packing-list-7-day/', lang)}" class="hover:underline">${isZh ? '7 天打包清单 →' : isFr ? 'Liste de bagages 7 jours →' : '7-Day Packing List →'}</a>
          <a href="${localizePath('/carry-on-checker/', lang)}" class="hover:underline">${isZh ? '随身行李检查器 →' : isFr ? 'Vérificateur format cabine →' : 'Carry-On Checker →'}</a>
          <a href="${localizePath('/tsa-liquids-checker/', lang)}" class="hover:underline">${isZh ? 'TSA / CATSA 液体检查器 →' : isFr ? 'Vérificateur liquides TSA / ACSTA →' : 'TSA 3-1-1 Liquids Checker →'}</a>
          <a href="${localizePath('/tare-weight/', lang)}" class="hover:underline">${isZh ? '空箱自重（皮重）指南 →' : isFr ? 'Guide poids à vide (tare) →' : 'Tare Weight Guide →'}</a>
        </div>
        <a href="${localizePath('/?action=new_trip', lang)}" class="h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">
          ${isZh ? '用这套搭配创建行程 →' : isFr ? 'Planifier mon voyage →' : 'Start a Trip With This Plan →'}
        </a>
      </section>
    </div>
  `;
}

export function getCabinIntelHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const rows = AIRCRAFT_DATABASE
    .map((ac) => {
      const loc = localizeAircraftInfo(ac, lang);
      const isFree = ac.id === 'b737';
      return `
        <tr class="border-t border-slate-100">
          <td class="py-3 px-4 font-bold text-slate-900">
            ${loc.name}
            ${isFree ? `<span class="ml-2 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">${isZh ? '免费预览' : isFr ? 'Aperçu gratuit' : 'Free Preview'}</span>` : ''}
          </td>
          <td class="py-3 px-4 text-slate-700">${loc.seatSpecs.economyPitch} / ${loc.seatSpecs.economyWidth}</td>
          <td class="py-3 px-4 text-slate-700">${loc.seatSpecs.seatLayout}</td>
          <td class="py-3 px-4 text-slate-700">${loc.overheadBins.standardCarryOnVerdict}</td>
          <td class="py-3 px-4 text-slate-600">${loc.inSeatPower.economy}</td>
        </tr>
      `;
    })
    .join('');

  return `
    <div class="space-y-8">
      <section class="space-y-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">${
          isZh
            ? `客舱情报与典型座椅尺寸 — ${CABIN_INTEL_FAMILY_COUNT} 大商用机型系列`
            : isFr
              ? `Infos cabine et dimensions typiques des sièges — ${CABIN_INTEL_FAMILY_COUNT} familles d’appareils`
              : `Aircraft Cabin Intel & Typical Seat Dimensions — ${CABIN_INTEL_FAMILY_COUNT} Commercial Families`
        }</h2>
        <p class="text-sm text-slate-700 leading-relaxed">
          ${
            isZh
              ? `横跨 ${CABIN_INTEL_FAMILY_COUNT} 个主流商用机型系列对比头顶行李舱容量、标准登机箱适配度（21.5 × 15.5 × 9 in）、经济舱典型座椅间距/宽度及 USB/AC 电源插座情况。Boeing 737 系列免费开放预览；Silver、Gold 与 Platinum 解锁全部 ${CABIN_INTEL_FAMILY_COUNT} 个机型系列。`
              : isFr
                ? `Comparez l’espace dans les coffres à bagages, le format cabine standard (21,5 × 15,5 × 9 po), l’espacement et la largeur typiques des sièges, et la disponibilité des prises USB/CA sur ${CABIN_INTEL_FAMILY_COUNT} grandes familles d’avions commerciaux. La famille Boeing 737 est ouverte gratuitement ; Silver, Gold et Platinum débloquent les ${CABIN_INTEL_FAMILY_COUNT} familles.`
                : `Compare overhead bin capacity, standard carry-on fit (21.5 × 15.5 × 9 in), typical seat pitch and width, and USB/AC outlet availability across ${CABIN_INTEL_FAMILY_COUNT} major commercial aircraft families. Boeing 737 is open as a free preview; Silver, Gold, and Platinum unlock all ${CABIN_INTEL_FAMILY_COUNT} families.`
          }
        </p>
        <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
          ${
            isZh
              ? '参考数据核查于 2026 年 12 月 — 座椅尺寸与电源规格为典型区间，具体因执飞航司及客舱布局而异。'
              : isFr
                ? 'Données de référence vérifiées en décembre 2026 — les dimensions des sièges et prises sont typiques et varient selon la compagnie aérienne et la configuration de cabine.'
                : 'Reference data verified December 2026 — seat dimensions and power specs are typical ranges and vary by airline and cabin configuration.'
          }
        </div>
      </section>

      <section class="overflow-x-auto rounded-2xl border border-slate-200">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 text-slate-700 uppercase font-black tracking-wider text-[10px]">
            <tr>
              <th class="py-3 px-4">${isZh ? '机型系列' : isFr ? 'Appareil' : 'Aircraft Family'}</th>
              <th class="py-3 px-4">${isZh ? '经济舱（间距 / 宽度）' : isFr ? 'Économie (pas / largeur)' : 'Economy Pitch / Width'}</th>
              <th class="py-3 px-4">${isZh ? '座位排列' : isFr ? 'Configuration' : 'Layout'}</th>
              <th class="py-3 px-4">${isZh ? '标准 21.5×15.5×9 in 随身行李舱容纳情况' : isFr ? 'Bagage cabine 21,5×15,5×9 po' : 'Standard Carry-On Fit'}</th>
              <th class="py-3 px-4">${isZh ? '电源插座' : isFr ? 'Prises électriques' : 'Power Outlets'}</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </section>
    </div>
  `;
}

export function getCashOrCardHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const regionMap = new Map<string, typeof ALL_CASH_OR_CARD_COUNTRIES>();
  for (const country of ALL_CASH_OR_CARD_COUNTRIES) {
    const loc = localizeCashOrCardCountry(country, lang);
    const list = regionMap.get(loc.region) ?? [];
    list.push(country);
    regionMap.set(loc.region, list);
  }

  const sections = Array.from(regionMap.entries())
    .map(([region, countries]) => {
      const regionMeta = CASH_OR_CARD_REGIONS.find((r) => r.id === region);
      const regionLabel = isZh ? (regionMeta?.labelZh ?? region) : region;
      const items = countries
        .map((c) => {
          const loc = localizeCashOrCardCountry(c, lang);
          return `
            <li class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <strong class="text-slate-900">${loc.displayName} (${c.currencyCode})</strong>
                <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-800">${loc.acceptanceLabel}</span>
              </div>
              <div class="text-[11px] text-slate-600">${loc.displayCashNeeded}</div>
            </li>
          `;
        })
        .join('');
      return `
        <div class="space-y-3">
          <h3 class="text-sm font-black uppercase tracking-wider text-purple-700">${regionLabel} (${countries.length})</h3>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">${items}</ul>
        </div>
      `;
    })
    .join('');

  const stamp = isZh ? CASH_OR_CARD_VERIFIED_STAMP.zh : isFr ? CASH_OR_CARD_VERIFIED_STAMP.fr : CASH_OR_CARD_VERIFIED_STAMP.en;

  return `
    <div class="space-y-8">
      <section class="space-y-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">${
          isZh
            ? `全球“现金还是刷卡”支付指南 — 覆盖 ${CASH_OR_CARD_COUNTRY_COUNT} 个目的地（全部免费）`
            : isFr
              ? `Guides Argent comptant ou carte — ${CASH_OR_CARD_COUNTRY_COUNT} destinations mondiales (gratuit)`
              : `Global Cash-or-Card Guides — ${CASH_OR_CARD_COUNTRY_COUNT} Destinations (Free for Everyone)`
        }</h2>
        <p class="text-sm text-slate-700 leading-relaxed">
          ${
            isZh
              ? `行前了解全球 ${CASH_OR_CARD_COUNTRY_COUNT} 个国家/地区的非接刷卡普及度、每日随身现金参考金额、当地小费习惯、ATM 取现与动态货币转换（DCC）陷阱以及仅收现金的常见场景。`
              : isFr
                ? `Vérifiez l’acceptation des cartes sans contact, le montant d’argent comptant quotidien conseillé, les normes de pourboire, les frais de guichet automatique et conversion dynamique (DCC) et les achats exigeant des espèces dans ${CASH_OR_CARD_COUNTRY_COUNT} pays.`
                : `Review contactless card acceptance, suggested daily cash pocket budgets, local tipping norms, ATM & dynamic currency conversion (DCC) traps, and cash-only expenses across ${CASH_OR_CARD_COUNTRY_COUNT} destinations worldwide.`
          }
        </p>
        <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
          ${stamp}
        </div>
      </section>

      <section class="space-y-6">
        ${sections}
      </section>
    </div>
  `;
}

export function getPersonalItemCheckerHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const quickAnswerIds = ['flair', 'westjet', 'airtransat', 'suncountry', 'porter', 'aircanada'];
  const byId = new Map(PERSONAL_ITEM_SPECS.map((s) => [s.id, s]));
  const quickSpecs = quickAnswerIds
    .map((id) => byId.get(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const quickCards = quickSpecs
    .map(
      (spec) => `
      <div class="p-3 rounded-xl bg-white border border-purple-200 space-y-1">
        <div>
          <a href="${localizePath(spec.canonicalPath, lang)}" class="font-black text-slate-900 underline hover:text-purple-700">${spec.flag} ${spec.name}</a>
        </div>
        <div class="font-bold text-purple-700">${formatPersonalItemDims(spec, 'IN', lang)} <span class="font-normal text-slate-500">(${formatPersonalItemDims(spec, 'CM', lang)})</span></div>
        <div class="text-[11px] text-slate-600">${isZh ? spec.weightLabelZh : isFr ? spec.weightLabelFr : spec.weightLabelEn}</div>
      </div>
    `
    )
    .join('');

  const rowsHtml = PERSONAL_ITEM_SPECS.map(
    (spec) => `
    <tr>
      <td class="py-3 px-4 font-bold text-slate-900">
        <a href="${localizePath(spec.canonicalPath, lang)}" class="underline hover:text-purple-600">${spec.flag} ${spec.name}</a>
        ${spec.isArchived ? `<span class="ml-1.5 inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black uppercase">${isZh ? '已归档' : isFr ? 'Archivée' : 'Archived'}</span>` : ''}
      </td>
      <td class="py-3 px-4">
        ${
          spec.hasDimensions
            ? `<span class="font-bold text-slate-900">${formatPersonalItemDims(spec, 'IN', lang)}</span> <span class="text-slate-500">(${formatPersonalItemDims(spec, 'CM', lang)})</span>`
            : `<span class="text-amber-800 text-[11px] font-medium">${isZh ? NO_AUDITED_DIMENSIONS_ZH : isFr ? NO_AUDITED_DIMENSIONS_FR : NO_AUDITED_DIMENSIONS_EN}</span>`
        }
      </td>
      <td class="py-3 px-4 text-[11px] text-slate-600">${isZh ? spec.weightLabelZh : isFr ? spec.weightLabelFr : spec.weightLabelEn}</td>
    </tr>
  `
  ).join('');

  const faqCards = (isZh ? PERSONAL_ITEM_FAQS_ZH : isFr ? PERSONAL_ITEM_FAQS_FR : PERSONAL_ITEM_FAQS)
    .map(
      (faq) => `
    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
      <h3 class="font-bold text-slate-900">${faq.question}</h3>
      <p class="text-slate-600 leading-relaxed">${faq.answer}</p>
    </div>
  `
    )
    .join('');

  return `
    <div class="space-y-6">
      <section class="p-5 sm:p-6 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-4">
        <div class="text-xs font-black uppercase tracking-wider text-purple-800">${
          isZh
            ? '直接结论 — 热门航空公司个人物品尺寸限制（座椅下方）'
            : isFr
              ? 'Réponse directe — Tailles d’article personnel populaires (sous le siège)'
              : 'Direct Answer — Popular Airline Personal-Item Size Limits (Underseat)'
        }</div>
        <p class="text-xs sm:text-sm text-slate-800 leading-relaxed">
          ${
            isZh
              ? `几乎所有 Basic 与 UltraBasic 机票依然免费允许带 1 件座椅下方个人物品，但各航司登机口测量框尺寸差异很大。本检查器共涵盖 <strong>${TOTAL_AIRLINE_POLICY_ENTRIES} 份航司政策条目</strong>（${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 家已归档）：其中 <strong>${AUDITED_DIMENSION_AIRLINE_COUNT} 家航司</strong>公布了经过核查的长 × 宽 × 高尺寸框，另有 <strong>${UNVERIFIED_DIMENSION_AIRLINE_COUNT} 家航司</strong>未公开固定数字尺寸（我们会如实标明，绝不臆测填数）。`
              : isFr
                ? `Sur la plupart des billets canadiens et américains (y compris Basic et UltraBasic), l’article personnel sous le siège reste gratuit, mais chaque transporteur applique son propre gabarit. Nos tables couvrent les <strong>${TOTAL_AIRLINE_POLICY_ENTRIES} fiches aériennes</strong> (${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée) : <strong>${AUDITED_DIMENSION_AIRLINE_COUNT} compagnies</strong> publient des dimensions L × l × H vérifiées et <strong>${UNVERIFIED_DIMENSION_AIRLINE_COUNT} compagnies</strong> ne publient pas de boîte dimensionnelle uniforme (nous l’indiquons honnêtement sans jamais inventer de chiffres).`
                : `Underseat personal items stay free on nearly every Basic and UltraBasic ticket, but gate sizers vary sharply by airline. This checker covers all <strong>${TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries</strong> (${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived): <strong>${AUDITED_DIMENSION_AIRLINE_COUNT} airlines</strong> publish audited L × W × H boxes and <strong>${UNVERIFIED_DIMENSION_AIRLINE_COUNT} airlines</strong> omit numeric box dimensions (stated plainly rather than invented).`
          }
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          ${quickCards}
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh
            ? `完整个人物品尺寸汇总表（${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 家已归档）`
            : isFr
              ? `Tableau complet des dimensions d’article personnel (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)`
              : `Complete Personal-Item Size Table (${ACTIVE_AIRLINE_COUNT} Active Airlines + ${ARCHIVED_AIRLINE_COUNT} Archived)`
        }</h2>
        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th class="py-3 px-4">${isZh ? '航空公司' : isFr ? 'Compagnie aérienne' : 'Airline'}</th>
                <th class="py-3 px-4">${isZh ? '个人物品最大尺寸' : isFr ? 'Article personnel max (po / cm)' : 'Max Personal-Item Size'}</th>
                <th class="py-3 px-4">${isZh ? '限重政策' : isFr ? 'Limite de poids' : 'Weight Policy'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </section>

      <section class="space-y-4 pt-4 border-t border-slate-100">
        <h2 class="text-lg font-black text-slate-900 tracking-tight">${
          isZh ? '个人物品尺寸与登机口测量框常见问题' : isFr ? 'FAQ — Dimensions et limites des articles personnels' : 'Personal-Item Size &amp; Gate Sizer FAQs'
        }</h2>
        <div class="space-y-3 text-xs">
          ${faqCards}
        </div>
      </section>

      <section class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap gap-3 text-xs font-bold text-purple-600">
          <a href="${localizePath('/carry-on-checker/', lang)}" class="hover:underline">${isZh ? '随身行李尺寸检查器 →' : isFr ? 'Vérificateur format cabine →' : 'Carry-On Size Checker →'}</a>
          <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="hover:underline">${isZh ? '行李费用计算器 →' : isFr ? 'Calculateur de frais →' : 'Baggage Fee Calculator →'}</a>
          <a href="${localizePath('/airlines/flair-airlines-baggage/', lang)}" class="hover:underline">${isZh ? 'Flair Airlines 行李指南 →' : isFr ? 'Guide Flair Airlines →' : 'Flair Airlines Guide →'}</a>
          <a href="${localizePath('/airlines/westjet-baggage/', lang)}" class="hover:underline">${isZh ? 'WestJet 行李指南 →' : isFr ? 'Guide WestJet →' : 'WestJet Guide →'}</a>
          <a href="${localizePath('/airlines/', lang)}" class="hover:underline">${isZh ? `全部指南（${ACTIVE_AIRLINE_COUNT} 现役 + ${ARCHIVED_AIRLINE_COUNT} 归档）→` : isFr ? `Guides (${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée) →` : `All Guides (${ACTIVE_AIRLINE_COUNT} Active + ${ARCHIVED_AIRLINE_COUNT} Archived) →`}</a>
          <a href="${localizePath('/packing-list-apps-compared/', lang)}" class="hover:underline">${isZh ? '打包清单应用对比 →' : isFr ? 'Comparatif applis bagages →' : 'Packing List Apps Compared →'}</a>
        </div>
        <a href="${localizePath('/?action=new_trip&mode=PLANE', lang)}" class="h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">
          ${isZh ? '免费规划我的行李 →' : isFr ? 'Planifier mon bagage gratuitement →' : 'Plan My Bags Free →'}
        </a>
      </section>
    </div>
  `;
}

export function getAirlineCalculatorPageHtml(rawGuide: AirlineGuideItem, lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const guide = getLocalizedAirlineGuide(rawGuide, lang);
  const isArchived = isArchivedAirlineGuide(rawGuide);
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
  const overweightBand = isAirAsia
    ? isZh
      ? '超出已购 20 / 25 / 30 kg 档位（单件上限 70 lb / 32 kg）'
      : isFr
        ? 'Au-delà du palier prépayé 20 / 25 / 30 kg (max 70 lb / 32 kg)'
        : 'Exceeding prepaid 20 / 25 / 30 kg tier (max 70 lbs / 32 kg)'
    : isZh || isFr
      ? is40Lb
        ? '41–70 lb (19–32 kg)'
        : '51–70 lb (24–32 kg)'
      : is40Lb
        ? '41–70 lbs (19–32 kg)'
        : '51–70 lbs (24–32 kg)';

  const firstBagStr = fmtFee(guide.fees.firstCheckedFee, guide.fees.currencySymbol, guide.fees.currency, lang);
  const secondBagStr = fmtFee(guide.fees.secondCheckedFee, guide.fees.currencySymbol, guide.fees.currency, lang);
  const carryOnStr =
    guide.fees.carryOnFee === 0
      ? isZh
        ? '免费 ($0)'
        : isFr
          ? '0 $ (inclus)'
          : 'Free ($0)'
      : fmtFee(guide.fees.carryOnFee, guide.fees.currencySymbol, guide.fees.currency, lang);
  const overweightStr = fmtFee(guide.fees.overweightFee51to70lbs, guide.fees.currencySymbol, guide.fees.currency, lang);

  return `
    <div class="space-y-8">
      <!-- Quick Header Actions -->
      <div class="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-purple-50/70 border border-purple-200">
        <div class="flex items-center gap-2">
          <span class="text-2xl">${guide.flag}</span>
          <div>
            <div class="font-black text-slate-900 text-sm">${
              isZh ? `${guide.name} 行李费用估算器` : isFr ? `Calculateur de frais ${guide.name}` : `${guide.name} Fee Estimator`
            }</div>
            <div class="text-[11px] text-purple-700 font-semibold">${guide.countryLabel} · ${
              isZh ? `已核查 ${guide.fees.lastVerified}` : isFr ? `Vérifié le ${guide.fees.lastVerified}` : `Verified ${guide.fees.lastVerified}`
            }</div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <a href="${localizePath(rawGuide.canonicalPath, lang)}" class="h-8 px-3 rounded-xl bg-white border border-purple-200 text-purple-900 text-xs font-bold inline-flex items-center hover:bg-purple-100">
            ${isZh ? `${guide.name} 完整行李指南` : isFr ? `Guide complet ${guide.name}` : `${guide.name} Baggage Guide`}
          </a>
          <a href="${localizePath(`/baggage-fee-calculator/?airline=${encodeURIComponent(rawGuide.name)}`, lang)}" class="h-8 px-3 rounded-xl bg-purple-600 text-white text-xs font-bold inline-flex items-center hover:bg-purple-700">
            ${isZh ? `打开 ${guide.name} 计算器 →` : isFr ? `Ouvrir le calculateur ${guide.name} →` : `Open ${guide.name} Calculator →`}
          </a>
        </div>
      </div>

      ${isArchived ? `
        <section class="p-4 sm:p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-1.5">
          <div class="text-[11px] font-black uppercase tracking-wider text-amber-900">${
            isZh
              ? '已归档历史政策 · 航司已于 2026 年 5 月 2 日停飞'
              : isFr
                ? 'Politique historique archivée · Transporteur fermé le 2 mai 2026'
                : 'Archived Historical Policy · Carrier Ceased Operations May 2, 2026'
          }</div>
          <p class="text-xs sm:text-sm text-amber-950 leading-relaxed">${
            isZh
              ? `Spirit Airlines 已于 2026 年 5 月 2 日停止航班运营。本计算器及其费率表仅作为历史参考档案保留，不计入 GateReady 的 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司名录。`
              : isFr
                ? `Spirit Airlines a cessé ses vols le 2 mai 2026. Ce calculateur et ces barèmes restent archivés à titre de référence historique uniquement et sont exclus des ${ACTIVE_AIRLINE_COUNT} transporteurs actifs de GateReady.`
                : `Spirit Airlines ceased flight operations on May 2, 2026. This calculator and its fee tables are retained strictly as an archived historical reference and are excluded from GateReady’s ${ACTIVE_AIRLINE_COUNT} active airline count.`
          }</p>
        </section>
      ` : ''}

      <!-- Direct Answer Summary -->
      <section class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-purple-200 space-y-2">
        <div class="text-[11px] font-black uppercase tracking-wider text-purple-700">${
          isZh ? `直接结论 — ${guide.name} 行李费用摘要` : isFr ? `Réponse rapide — Frais de bagages ${guide.name}` : `Direct Answer — ${guide.name} Baggage Fee Summary`
        }</div>
        <p class="text-sm text-slate-700 leading-relaxed">${
          isZh
            ? `乘坐 ${guide.name}，第 1 件托运行李费用为 <strong>${firstBagStr}</strong>（${firstBagContext}），第 2 件托运行李为 <strong>${secondBagStr}</strong>，${guide.fees.carryOnFee === 0 ? '标准票价<strong>免费包含头顶随身行李</strong>' : `头顶随身行李收费<strong>${carryOnStr} 起</strong>`}，${overweightBand} 区间超重费加收 <strong>+${overweightStr}</strong>。`
            : isFr
              ? `Sur ${guide.name}, le 1er bagage enregistré coûte <strong>${firstBagStr}</strong> — ${firstBagContext}, le 2e bagage coûte <strong>${secondBagStr}</strong>, ${guide.fees.carryOnFee === 0 ? 'le bagage de cabine est <strong>inclus sur les tarifs standards</strong>' : `le bagage de cabine en coffre coûte <strong>dès ${carryOnStr}</strong>`} et le supplément pour excédent de poids est de <strong>+${overweightStr}</strong> pour ${overweightBand}.`
              : `On ${guide.name}, the 1st checked bag fee is <strong>${firstBagStr}</strong> — ${firstBagContext}; the 2nd checked bag is <strong>${secondBagStr}</strong>; ${guide.fees.carryOnFee === 0 ? 'a standard overhead carry-on is <strong>included free on standard fares</strong>' : `an overhead carry-on costs <strong>from ${carryOnStr}</strong>`}; and the overweight surcharge is <strong>+${overweightStr}</strong> for ${overweightBand}.`
        }</p>
      </section>

      <!-- 4 Quick Stat Boxes -->
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="text-[10px] font-black uppercase tracking-wider text-purple-700">${isZh ? '第 1 件托运行李' : isFr ? '1er bagage enregistré' : '1st Checked Bag'}</div>
          <div class="text-lg font-black text-slate-900">${firstBagStr}</div>
          <div class="text-[11px] text-slate-600">${firstBagContext}</div>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="text-[10px] font-black uppercase tracking-wider text-purple-700">${isZh ? '第 2 件托运行李' : isFr ? '2e bagage enregistré' : '2nd Checked Bag'}</div>
          <div class="text-lg font-black text-slate-900">${secondBagStr}</div>
          <div class="text-[11px] text-slate-600">${guide.limits.checkedWeightLimit?.split(/[;；]/)[0] || (isZh || isFr ? '50 lb (23 kg)' : '50 lbs (23 kg)')}</div>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="text-[10px] font-black uppercase tracking-wider text-purple-700">${isZh ? '随身行李与个人物品' : isFr ? 'Cabine et personnel' : 'Carry-On &amp; Personal'}</div>
          <div class="text-lg font-black text-slate-900">${carryOnStr}</div>
          <div class="text-[11px] text-slate-600">${
            personalSpec?.hasDimensions
              ? `${isZh ? '个人物品：' : isFr ? 'Perso :' : 'Personal:'} ${formatPersonalItemDims(personalSpec, 'IN', lang)} (${formatPersonalItemDims(personalSpec, 'CM', lang)})`
              : isZh
                ? NO_AUDITED_DIMENSIONS_ZH
                : isFr
                  ? NO_AUDITED_DIMENSIONS_FR
                  : NO_AUDITED_DIMENSIONS_EN
          }</div>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="text-[10px] font-black uppercase tracking-wider text-rose-700">${isZh ? '超重费' : isFr ? 'Excédent de poids' : 'Overweight Fee'}</div>
          <div class="text-lg font-black text-rose-600">+${overweightStr}</div>
          <div class="text-[11px] text-slate-600">${overweightBand}</div>
        </div>
      </section>

      <!-- Fare Family Fee Matrix -->
      ${fareFamilies.length > 0 ? `
        <section class="space-y-4 pt-4 border-t border-slate-100">
          <h2 class="text-xl font-black text-slate-900 tracking-tight">${
            isZh ? `${guide.name} 各票价类型与航线区域行李费用` : isFr ? `Frais ${guide.name} par famille tarifaire et liaison` : `${guide.name} Fees by Fare Family &amp; Route`
          }</h2>
          <div class="space-y-4">
            ${(regionalSections.length > 1
              ? regionalSections
              : [{ region: null, regionLabel: '', families: fareFamilies }]
            ).map(section => `
              <div class="space-y-2">
                ${section.regionLabel ? `<h3 class="text-xs font-black uppercase tracking-wider text-purple-900 bg-purple-50 border border-purple-200 px-3 py-1 rounded-xl inline-block">${section.regionLabel}</h3>` : ''}
                <div class="overflow-x-auto rounded-2xl border border-slate-200">
                  <table class="w-full text-left text-xs">
                    <thead class="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                      <tr>
                        <th class="py-3 px-4">${isZh ? '票价类型' : isFr ? 'Famille tarifaire' : 'Fare Tier'}</th>
                        <th class="py-3 px-4">${isZh ? '随身行李' : isFr ? 'Cabine' : 'Carry-On'}</th>
                        <th class="py-3 px-4">${isZh ? '第 1 件托运' : isFr ? '1er bagage' : '1st Bag'}</th>
                        <th class="py-3 px-4">${isZh ? '第 2 件托运' : isFr ? '2e bagage' : '2nd Bag'}</th>
                        <th class="py-3 px-4">${isZh ? '说明' : isFr ? 'Notes' : 'Notes'}</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-slate-700">
                      ${section.families.map(fam => `
                        <tr class="${fam.isDefault ? 'bg-purple-50/40' : ''}">
                          <td class="py-3 px-4 font-bold text-slate-900">${fam.name}</td>
                          <td class="py-3 px-4">${
                            fam.carryOnAllowed
                              ? fam.carryOnFee > 0
                                ? fmtFee(fam.carryOnFee, guide.fees.currencySymbol, guide.fees.currency, lang)
                                : (isZh ? '免费' : isFr ? 'Gratuit' : 'Free')
                              : (fam.carryOnRestrictionNotice || (isZh ? '仅限个人物品' : isFr ? 'Article personnel seulement' : 'Personal item only'))
                          }</td>
                          <td class="py-3 px-4 font-bold">${
                            fam.includedCheckedBags >= 1
                              ? (isZh ? '免费包含 ($0)' : isFr ? 'Inclus (0 $)' : 'Included ($0)')
                              : fmtFee(fam.firstCheckedFee, guide.fees.currencySymbol, guide.fees.currency, lang)
                          }</td>
                          <td class="py-3 px-4 font-bold">${
                            fam.includedCheckedBags >= 2
                              ? (isZh ? '免费包含 ($0)' : isFr ? 'Inclus (0 $)' : 'Included ($0)')
                              : fmtFee(fam.secondCheckedFee, guide.fees.currencySymbol, guide.fees.currency, lang)
                          }</td>
                          <td class="py-3 px-4 text-[11px] text-slate-500 max-w-xs">${fam.fareNote}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}

      <!-- Per-Airline FAQs -->
      <section class="space-y-3 pt-4 border-t border-slate-100">
        <h2 class="text-xl font-black text-slate-900 tracking-tight">${
          isZh ? `${guide.name} 行李费用常见问题` : isFr ? `FAQ — Frais et franchises de bagages ${guide.name}` : `${guide.name} Baggage Fee FAQs`
        }</h2>
        <div class="space-y-3 text-xs">
          ${airlineFaqs.map(item => `
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <h3 class="font-bold text-slate-900">${item.question}</h3>
              <p class="text-slate-600 leading-relaxed">${item.answer}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Regional Peer Calculators & Tools -->
      <section class="p-5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-3">
        <div class="text-[11px] font-black uppercase tracking-wider text-purple-800">${
          isZh ? '同区域航司费用计算器与相关工具' : isFr ? 'Autres calculateurs et outils connexes' : 'Related Airline Calculators &amp; Tools'
        }</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          ${peerGuides.map(peer => `
            <a href="${localizePath(peer.calcPath, lang)}" class="p-3 rounded-xl bg-white border border-purple-200 hover:border-purple-400 block space-y-1">
              <div class="font-bold text-slate-900">${peer.loc.flag} ${isZh ? `${peer.loc.name} 费用计算器 →` : isFr ? `Calculateur ${peer.loc.name} →` : `${peer.loc.name} Fee Calculator →`}</div>
              <div class="text-[11px] text-slate-600">${isZh ? '第 1 件托运：' : isFr ? '1er bagage :' : '1st checked:'} ${fmtFee(peer.loc.fees.firstCheckedFee, peer.loc.fees.currencySymbol, peer.loc.fees.currency, lang)}</div>
            </a>
          `).join('')}
          <a href="${localizePath('/personal-item-checker/', lang)}" class="p-3 rounded-xl bg-white border border-purple-200 hover:border-purple-400 block space-y-1">
            <div class="font-bold text-purple-900">${isZh ? '个人物品尺寸检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Size Checker →'}</div>
            <div class="text-[11px] text-slate-600">${isZh ? `对比 ${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 家已归档) 座椅下尺寸` : isFr ? `${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `Check underseat sizes across ${ACTIVE_AIRLINE_COUNT} active (+${ARCHIVED_AIRLINE_COUNT} archived) airlines`}</div>
          </a>
          <a href="${localizePath(rawGuide.canonicalPath, lang)}" class="p-3 rounded-xl bg-white border border-purple-200 hover:border-purple-400 block space-y-1">
            <div class="font-bold text-purple-900">${isZh ? `${guide.name} 完整行李指南 →` : isFr ? `Guide complet ${guide.name} →` : `${guide.name} Full Guide →`}</div>
            <div class="text-[11px] text-slate-600">${isZh ? '随身行李尺寸、限重与详细规定' : isFr ? 'Dimensions cabine, poids et règles' : 'Carry-on dimensions, weight &amp; rules'}</div>
          </a>
        </div>
        <div class="flex flex-wrap gap-3 pt-2 border-t border-purple-200/70 text-xs font-bold text-purple-700">
          <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="hover:underline">${isZh ? '全部航司费用计算器 →' : isFr ? 'Calculateur multi-compagnies →' : 'All-Airlines Fee Calculator →'}</a>
          <a href="${localizePath('/carry-on-checker/', lang)}" class="hover:underline">${isZh ? '随身行李检查器 →' : isFr ? 'Vérificateur cabine →' : 'Carry-On Checker →'}</a>
          <a href="${localizePath('/tsa-liquids-checker/', lang)}" class="hover:underline">${isZh ? 'TSA / CATSA 液体检查 →' : isFr ? 'Liquides TSA / ACSTA →' : 'TSA 3-1-1 Liquids →'}</a>
          <a href="${localizePath('/packing-list-7-day/', lang)}" class="hover:underline">${isZh ? '7 天打包清单 →' : isFr ? 'Liste bagage 7 jours →' : '7-Day Packing Checklist →'}</a>
          <a href="${localizePath('/tare-weight/', lang)}" class="hover:underline">${isZh ? '空箱自重（皮重）指南 →' : isFr ? 'Poids à vide (tare) →' : 'Tare Weight Guide →'}</a>
          <a href="${localizePath('/cabin-intel/', lang)}" class="hover:underline">${isZh ? '客舱行李舱指南 →' : isFr ? 'Coffre avion →' : 'Aircraft Cabin Intel →'}</a>
          <a href="${localizePath('/pricing/', lang)}" class="hover:underline">${isZh ? '方案与云端同步 →' : isFr ? 'Forfaits GateReady →' : 'Plans &amp; Sync →'}</a>
        </div>
        <div class="pt-3 border-t border-purple-200/70 space-y-2">
          <div class="text-[11px] font-black uppercase tracking-wider text-purple-800">${
            isZh ? '热门航空公司行李指南' : isFr ? 'Guides prioritaires — Franchises et frais complets' : 'Popular Airline Baggage Guides'
          }</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            ${priorityGuideLinks
              .map(
                (pg) => `
              <a href="${localizePath(pg.raw.canonicalPath, lang)}" class="p-3 rounded-xl bg-white border border-purple-200 hover:border-purple-400 block">
                <div class="font-bold text-slate-900">${pg.loc.flag} ${isZh ? `${pg.loc.name} 指南 →` : isFr ? `Guide ${pg.loc.name} →` : `${pg.loc.name} Guide →`}</div>
                <div class="text-[11px] text-slate-600 mt-0.5">${isZh ? '尺寸限制、票价档位与 FAQ' : isFr ? 'Dimensions, tarifs et FAQ' : 'Dimensions, fare tiers &amp; FAQs'}</div>
              </a>
            `
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- Source Standard -->
      <section class="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-center justify-between flex-wrap gap-2">
        <span class="inline-flex items-center flex-wrap gap-1.5">
          ${
            guide.fees.officialBaggagePageUrl
              ? `<a href="${guide.fees.officialBaggagePageUrl}" target="_blank" rel="noopener noreferrer" class="text-purple-700 font-bold underline">${
                  isZh
                    ? `来源：${guide.name} 官方行李政策 ↗`
                    : isFr
                      ? `Source : politique bagages officielle ${guide.name} ↗`
                      : `Source: ${guide.name} official baggage policy ↗`
                }</a>`
              : ''
          }
          ${
            guide.fees.lastVerified
              ? `<span>${guide.fees.officialBaggagePageUrl ? '· ' : ''}${
                  isZh
                    ? `已核查 ${guide.fees.lastVerified}`
                    : isFr
                      ? `Vérifié le ${guide.fees.lastVerified}`
                      : `Verified ${guide.fees.lastVerified}`
                }</span>`
              : ''
          }
        </span>
        <a href="${localizePath('/one-bag-every-airline/', lang)}" class="text-purple-700 font-bold underline whitespace-nowrap">
          ${isZh ? '一包测全球航司 →' : isFr ? 'Tester mon sac sur 75 compagnies →' : 'Test one bag across 75 airlines →'}
        </a>
      </section>
    </div>
  `;
}

export function getPackingListAppsComparedHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const checkedDate = COMPARISON_CHECKED_DATE[lang];
  const faqs = getComparisonFaqs(lang);

  const linkifyAnswer = (answer: string): string =>
    answer.replace(
      /(\/(?:fr\/|zh\/)?(?:personal-item-checker|baggage-fee-calculator|outfit-calculator|tare-weight|tsa-liquids-checker|pricing|faq)\/)/g,
      '<a href="$1" class="font-bold underline text-purple-600">$1</a>'
    );

  const headerCells = COMPARISON_TOOLS.map(
    (tool) => `
      <th scope="col" class="py-3.5 px-3.5 align-top min-w-[140px] ${tool.isGateReady ? 'bg-purple-50/70' : ''}">
        <a href="${tool.officialUrl}" ${tool.isGateReady ? '' : 'target="_blank" rel="noopener noreferrer"'} class="font-black text-sm text-purple-700 hover:underline whitespace-nowrap">${tool.name}${tool.isGateReady ? '' : ' ↗'}</a>
        <div class="text-[11px] font-medium text-slate-500 mt-0.5 leading-snug">${tool.subtitle[lang]}</div>
      </th>
    `
  ).join('');

  const bodyRows = COMPARISON_ROWS.map(
    (row) => `
      <tr class="align-top">
        <th scope="row" class="sticky left-0 z-10 bg-white py-3.5 px-3.5 font-bold text-slate-900 border-r border-slate-200 leading-snug">${row.label[lang]}</th>
        ${COMPARISON_TOOLS.map(
          (tool) => `<td class="py-3.5 px-3.5 leading-relaxed break-words ${tool.isGateReady ? 'bg-purple-50/30 text-slate-900' : 'text-slate-700'}">${row.values[tool.id][lang]}</td>`
        ).join('')}
      </tr>
    `
  ).join('');

  const mobileComparisonCards = COMPARISON_ROWS.map(
    (row) => `
      <div class="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 font-black text-xs text-slate-900">${row.label[lang]}</div>
        <dl class="divide-y divide-slate-100 text-xs">
          ${COMPARISON_TOOLS.map(
            (tool) => `
              <div class="px-4 py-2.5 space-y-0.5 ${tool.isGateReady ? 'bg-purple-50/40' : ''}">
                <dt class="font-bold text-purple-700">
                  <a href="${tool.officialUrl}" ${tool.isGateReady ? '' : 'target="_blank" rel="noopener noreferrer"'} class="hover:underline">${tool.name}${tool.isGateReady ? '' : ' ↗'}</a>
                </dt>
                <dd class="leading-relaxed break-words ${tool.isGateReady ? 'text-slate-900' : 'text-slate-700'}">${row.values[tool.id][lang]}</dd>
              </div>
            `
          ).join('')}
        </dl>
      </div>
    `
  ).join('');

  const profileCards = TOOL_PROFILES.map((tool) => {
    const isGr = tool.id === 'gateready';
    return `
      <div class="p-5 rounded-2xl border space-y-2.5 ${isGr ? 'bg-purple-50/50 border-purple-200' : 'bg-slate-50/80 border-slate-200'}">
        <div class="flex items-start justify-between gap-3">
          <h3 class="text-lg font-black text-slate-900">${tool.name}</h3>
          <a href="${tool.officialUrl}" ${isGr ? '' : 'target="_blank" rel="noopener noreferrer"'} class="text-[11px] font-bold text-purple-600 hover:underline shrink-0">${tool.officialLabel[lang]}${isGr ? '' : ' ↗'}</a>
        </div>
        <p class="text-xs text-slate-700 leading-relaxed">${tool.summary[lang]}</p>
        <p class="text-xs text-slate-700 leading-relaxed"><strong class="text-slate-900">${isZh ? '优势：' : isFr ? 'Points forts : ' : 'Strongest at: '}</strong>${tool.strongestAt[lang]}</p>
        <p class="text-xs text-slate-700 leading-relaxed"><strong class="text-slate-900">${isZh ? '局限：' : isFr ? 'Limites : ' : 'Trade-offs: '}</strong>${tool.tradeOffs[lang]}</p>
      </div>
    `;
  }).join('');

  const bagCheckerHeaderCells = BAG_CHECKER_TOOLS.map(
    (tool) => `
      <th scope="col" class="py-3.5 px-3.5 align-top min-w-[140px] ${tool.isGateReady ? 'bg-purple-50/70' : ''}">
        ${
          tool.officialUrl
            ? `<a href="${tool.officialUrl}" ${tool.isGateReady ? '' : 'target="_blank" rel="noopener noreferrer"'} class="font-black text-sm text-purple-700 hover:underline whitespace-nowrap">${tool.name}${tool.isGateReady ? '' : ' ↗'}</a>`
            : `<span class="font-black text-sm text-slate-800">${tool.name}</span>`
        }
        <div class="text-[11px] font-medium text-slate-500 mt-0.5 leading-snug">${tool.subtitle[lang]}</div>
      </th>
    `
  ).join('');

  const bagCheckerBodyRows = BAG_CHECKER_ROWS.map(
    (row) => `
      <tr class="align-top">
        <th scope="row" class="sticky left-0 z-10 bg-white py-3.5 px-3.5 font-bold text-slate-900 border-r border-slate-200 leading-snug">${row.label[lang]}</th>
        ${BAG_CHECKER_TOOLS.map(
          (tool) => `<td class="py-3.5 px-3.5 leading-relaxed break-words ${tool.isGateReady ? 'bg-purple-50/30 text-slate-900' : 'text-slate-700'}">${row.values[tool.id][lang]}</td>`
        ).join('')}
      </tr>
    `
  ).join('');

  const bagCheckerMobileCards = BAG_CHECKER_ROWS.map(
    (row) => `
      <div class="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 font-black text-xs text-slate-900">${row.label[lang]}</div>
        <dl class="divide-y divide-slate-100 text-xs">
          ${BAG_CHECKER_TOOLS.map(
            (tool) => `
              <div class="px-4 py-2.5 space-y-0.5 ${tool.isGateReady ? 'bg-purple-50/40' : ''}">
                <dt class="font-bold text-purple-700">
                  ${
                    tool.officialUrl
                      ? `<a href="${tool.officialUrl}" ${tool.isGateReady ? '' : 'target="_blank" rel="noopener noreferrer"'} class="hover:underline">${tool.name}${tool.isGateReady ? '' : ' ↗'}</a>`
                      : `<span>${tool.name}</span>`
                  }
                </dt>
                <dd class="leading-relaxed break-words ${tool.isGateReady ? 'text-slate-900' : 'text-slate-700'}">${row.values[tool.id][lang]}</dd>
              </div>
            `
          ).join('')}
        </dl>
      </div>
    `
  ).join('');

  const faqCards = faqs
    .map(
      (faq) => `
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-1.5">
          <h3 class="font-bold text-slate-900">${faq.question}</h3>
          <p class="text-slate-600 leading-relaxed">${linkifyAnswer(faq.answer)}</p>
        </div>
      `
    )
    .join('');

  return `
    <div class="space-y-6">
      <section class="p-5 sm:p-6 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-black uppercase tracking-wider text-purple-800">${
            isZh ? '直接结论 — 四款打包清单应用怎么选' : isFr ? 'Réponse directe — Quelle application choisir' : 'Direct Answer — Which Packing-List App Fits Best'
          }</div>
          <span class="text-[11px] font-semibold text-slate-600">${
            isZh ? `核查日期：${checkedDate}` : isFr ? `Vérifié le : ${checkedDate}` : `Checked ${checkedDate}`
          }</span>
        </div>
        <p class="text-sm text-slate-800 leading-relaxed font-medium">${COMPARISON_DIRECT_ANSWER[lang]}</p>
        <p class="text-xs text-slate-600 leading-relaxed">${
          isZh
            ? `说明：每项竞品信息均于 ${checkedDate} 直接核查自官方站点或官方应用商店页面；未在官方页面明示的功能一律如实标注“官网未提及”。GateReady 当前覆盖 ${COMPARISON_LIVE_COUNTS.activeAirlines} 家现役航空公司 + ${COMPARISON_LIVE_COUNTS.archivedAirlines} 份归档（${COMPARISON_LIVE_COUNTS.auditedPersonalItemDims} 家已核查个人物品盒框尺寸，${COMPARISON_LIVE_COUNTS.unverifiedPersonalItemDims} 家暂无已核查尺寸记录）。`
            : isFr
              ? `Méthode : chaque fait concurrent a été vérifié le ${checkedDate} directement sur le site officiel ou la fiche de boutique ; tout élément non précisé est indiqué honnêtement. GateReady couvre actuellement ${COMPARISON_LIVE_COUNTS.activeAirlines} compagnies actives + ${COMPARISON_LIVE_COUNTS.archivedAirlines} archivée (${COMPARISON_LIVE_COUNTS.auditedPersonalItemDims} gabarits personnels vérifiés, ${COMPARISON_LIVE_COUNTS.unverifiedPersonalItemDims} avis sans dimension vérifiée).`
              : `Methodology: every competitor fact was checked on ${checkedDate} directly against each product’s official website or app-store listing; unstated facts are marked plainly rather than guessed. GateReady currently covers ${COMPARISON_LIVE_COUNTS.activeAirlines} active airlines + ${COMPARISON_LIVE_COUNTS.archivedAirlines} archived (${COMPARISON_LIVE_COUNTS.auditedPersonalItemDims} audited personal-item boxes, ${COMPARISON_LIVE_COUNTS.unverifiedPersonalItemDims} “no audited dimensions on file” notices).`
        }</p>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">${
          isZh ? '核心功能与定价对比表' : isFr ? 'Tableau comparatif des fonctions et tarifs' : 'Side-by-Side Feature &amp; Pricing Table'
        }</h2>
        <div class="md:hidden space-y-3">
          ${mobileComparisonCards}
        </div>
        <div class="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table class="w-full min-w-[680px] text-left text-xs border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-800">
              <tr>
                <th scope="col" class="sticky left-0 z-10 bg-slate-50 py-3.5 px-3.5 font-black uppercase tracking-wider text-[10px] min-w-[128px] w-[148px] border-r border-slate-200">${
                  isZh ? '对比项目' : isFr ? 'Critère' : 'Feature'
                }</th>
                ${headerCells}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              ${bodyRows}
            </tbody>
          </table>
        </div>
        <p class="text-[11px] text-slate-500">${
          isZh
            ? `来源：各产品官方网站与官方应用商店页面，核查日期 ${checkedDate}。竞品价格与功能可能随时调整，请以其官方页面为准。`
            : isFr
              ? `Sources : sites officiels et fiches de boutique vérifiés le ${checkedDate}. Les prix et fonctionnalités des concurrents peuvent évoluer.`
              : `Sources: each product’s official website and app-store listing, checked ${checkedDate}. Competitor pricing and features may change at any time.`
        }</p>
      </section>

      <section class="space-y-4">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">${
          isZh ? '各工具优缺点简评' : isFr ? 'Points forts et limites par outil' : 'Where Each Tool Is Stronger (and Where It Isn’t)'
        }</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${profileCards}
        </div>
      </section>

      <section class="space-y-4 pt-4 border-t border-slate-200">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">${
              isZh
                ? 'GateReady 对比独立行李尺寸检查器'
                : isFr
                  ? 'GateReady vs vérificateurs de dimensions autonomes'
                  : 'GateReady vs. Standalone Bag-Size Checkers'
            }</h2>
            <span class="text-[11px] font-semibold text-slate-500">${
              isZh ? `核查日期：${checkedDate}` : isFr ? `Vérifié le : ${checkedDate}` : `Checked ${checkedDate}`
            }</span>
          </div>
          <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${BAG_CHECKER_SUMMARY[lang]}</p>
        </div>
        <div class="md:hidden space-y-3">${bagCheckerMobileCards}</div>
        <div class="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table class="w-full min-w-[680px] text-left text-xs border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-800">
              <tr>
                <th scope="col" class="sticky left-0 z-10 bg-slate-50 py-3.5 px-3.5 font-black uppercase tracking-wider text-[10px] min-w-[128px] w-[156px] border-r border-slate-200">${
                  isZh ? '对比项目' : isFr ? 'Critère' : 'Criterion'
                }</th>
                ${bagCheckerHeaderCells}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">${bagCheckerBodyRows}</tbody>
          </table>
        </div>
      </section>

      <section class="space-y-4 pt-4 border-t border-slate-200">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">${
          isZh ? '常见问题' : isFr ? 'Questions fréquentes' : 'Frequently Asked Questions'
        }</h2>
        <div class="space-y-3 text-xs sm:text-sm">
          ${faqCards}
        </div>
      </section>

      <section class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700 leading-relaxed">
        <h2 class="text-sm font-black text-slate-900">${
          isZh
            ? '需要的是行李费用与尺寸检查器，而非纯打包清单？'
            : isFr
              ? 'Vous cherchez un vérificateur de bagages plutôt qu’une simple liste ?'
              : 'Comparing Packing-List Apps vs. Standalone Baggage Checkers'
        }</h2>
        <p>${
          isZh
            ? `一般的行程规划或天气清单应用侧重“要带什么衣服”。GateReady 同时把重点放在“能不能登机、会不会加收行李费”：免注册即可使用覆盖 ${COMPARISON_LIVE_COUNTS.activeAirlines} 家现役航司（+${COMPARISON_LIVE_COUNTS.archivedAirlines} 份归档）的行李费用计算器、随身行李尺寸检查器、个人物品尺寸检查器以及 TSA / CATSA 液体规则核查工具。`
            : isFr
              ? `Les applications de voyage ou de météo vous aident surtout à savoir quoi emporter. GateReady complète cela avec la conformité aérienne : vérifiez sans compte les frais enregistrés, les gabarits cabine et d’article personnel (${COMPARISON_LIVE_COUNTS.activeAirlines} compagnies actives + ${COMPARISON_LIVE_COUNTS.archivedAirlines} archivée) ainsi que les règles TSA / ACSTA.`
              : `Weather-based packing apps focus on what to bring; trip organizers focus on itineraries. GateReady focuses on whether your bags clear airline limits before you leave home — with free, no-account tools covering ${COMPARISON_LIVE_COUNTS.activeAirlines} active airlines (+${COMPARISON_LIVE_COUNTS.archivedAirlines} archived), carry-on size and weight limits, audited personal-item boxes, checked bag fees, and TSA / CATSA liquids rules.`
        }</p>
      </section>
      <section class="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-purple-600">
          <a href="${localizePath('/personal-item-checker/', lang)}" class="hover:underline">${isZh ? '个人物品尺寸检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Checker →'}</a>
          <a href="${localizePath('/carry-on-checker/', lang)}" class="hover:underline">${isZh ? '随身行李尺寸检查器 →' : isFr ? 'Vérificateur bagage cabine →' : 'Carry-On Size Checker →'}</a>
          <a href="${localizePath('/baggage-fee-calculator/', lang)}" class="hover:underline">${isZh ? '行李费用计算器 →' : isFr ? 'Calculateur de frais →' : 'Baggage Fee Calculator →'}</a>
          <a href="${localizePath('/airlines/', lang)}" class="hover:underline">${isZh ? `全部 ${COMPARISON_LIVE_COUNTS.activeAirlines} 家现役航司指南 →` : isFr ? `${COMPARISON_LIVE_COUNTS.activeAirlines} guides aériens actifs →` : `${COMPARISON_LIVE_COUNTS.activeAirlines} Active Airline Guides →`}</a>
          <a href="${localizePath('/tsa-liquids-checker/', lang)}" class="hover:underline">${isZh ? 'TSA / CATSA 液体检查器 →' : isFr ? 'Vérificateur TSA / ACSTA →' : 'TSA &amp; CATSA Liquids Checker →'}</a>
          <a href="${localizePath('/pricing/', lang)}" class="hover:underline">${isZh ? '方案与定价 →' : isFr ? 'Tarifs et forfaits →' : 'Pricing &amp; Plans →'}</a>
          <a href="${localizePath('/faq/', lang)}" class="hover:underline">${isZh ? '全部常见问题 →' : isFr ? 'FAQ complète →' : 'Full FAQ →'}</a>
        </div>
        <a href="${localizePath('/?action=new_trip&mode=PLANE', lang)}" class="h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">
          ${isZh ? '免费试用 GateReady →' : isFr ? 'Essayer GateReady gratuitement →' : 'Try GateReady Free →'}
        </a>
      </section>
    </div>
  `;
}
