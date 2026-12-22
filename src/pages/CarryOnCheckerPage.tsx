import React, { useEffect, useMemo, useState } from 'react';
import { PageLayout } from './PageLayout';
import { trackEventOnce } from '../utils/analytics';
import {
  AIRLINE_GUIDES,
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  formatAirlineFee,
  isArchivedAirlineGuide
} from '../data/airlineGuidesData';
import { CARRY_ON_FAQS } from '../data/faqData';
import { CARRY_ON_FAQS_FR } from '../i18n/faqFr';
import { CARRY_ON_FAQS_ZH } from '../i18n/faqZh';
import { formatAirlineFeeFr, getLocalizedAirlineGuide } from '../i18n/airlinesFr';
import { formatAirlineFeeZh } from '../i18n/airlinesZh';
import { useLanguage } from '../i18n/LanguageContext';
import { Luggage, AlertTriangle, CheckCircle2, HelpCircle, ArrowRight } from 'lucide-react';
import { SmartLuggageScalesPanel } from '../components/RealUiShowcases';

const COMPARISON_IDS = [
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

const CARRYON_CHECKER_STORAGE_KEY = 'gateready_carryon_checker_state_v1';

interface StoredCarryOnCheckerState {
  selectedId?: string;
  bagMaterial?: 'FABRIC' | 'HARDSHELL';
  packedItemsWeightLbs?: string;
}

function readStoredCarryOnState(): StoredCarryOnCheckerState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CARRYON_CHECKER_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredCarryOnCheckerState;
  } catch {
    return {};
  }
}

export const CarryOnCheckerPage: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  useEffect(() => {
    trackEventOnce(
      'free_tool_opened',
      { tool: 'carry_on_checker', lang },
      'free_tool_opened:carry_on_checker'
    );
  }, [lang]);
  const initialStored = useMemo(() => readStoredCarryOnState(), []);
  const [selectedId, setSelectedId] = useState<string>(() =>
    initialStored.selectedId && AIRLINE_GUIDES.some((g) => g.id === initialStored.selectedId)
      ? initialStored.selectedId
      : 'aircanada'
  );
  const [bagMaterial, setBagMaterial] = useState<'FABRIC' | 'HARDSHELL'>(() =>
    initialStored.bagMaterial === 'FABRIC' || initialStored.bagMaterial === 'HARDSHELL'
      ? initialStored.bagMaterial
      : 'HARDSHELL'
  );
  const [packedItemsWeightLbs, setPackedItemsWeightLbs] = useState<string>(() =>
    typeof initialStored.packedItemsWeightLbs === 'string' && initialStored.packedItemsWeightLbs !== ''
      ? initialStored.packedItemsWeightLbs
      : '13.0'
  );

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const payload: StoredCarryOnCheckerState = {
        selectedId,
        bagMaterial,
        packedItemsWeightLbs
      };
      localStorage.setItem(CARRYON_CHECKER_STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }, [selectedId, bagMaterial, packedItemsWeightLbs]);

  const featuredGuides = useMemo(() => {
    const map = new Map(AIRLINE_GUIDES.map((g) => [g.id, g]));
    return COMPARISON_IDS.map((id) => map.get(id))
      .filter((g): g is NonNullable<typeof g> => Boolean(g))
      .map((g) => getLocalizedAirlineGuide(g, lang));
  }, [lang]);

  const rawGuide = useMemo(() => {
    return AIRLINE_GUIDES.find((g) => g.id === selectedId) || AIRLINE_GUIDES[0];
  }, [selectedId]);

  const activeGuide = useMemo(() => {
    return getLocalizedAirlineGuide(rawGuide, lang);
  }, [rawGuide, lang]);

  const tareLbs = bagMaterial === 'FABRIC' ? 5.5 : 7.0;
  const parsedPackedLbs = parseFloat(packedItemsWeightLbs);
  const grossLbs = Number.isFinite(parsedPackedLbs) ? Math.round((tareLbs + parsedPackedLbs) * 10) / 10 : tareLbs;

  const capMatch = rawGuide.limits.carryOnWeightLimit?.match(/(\d+(?:\.\d+)?)\s*lbs/i);
  const weightCapLbs = capMatch ? parseFloat(capMatch[1]) : null;
  const isNoLimit = (rawGuide.limits.carryOnWeightLimit || '').toLowerCase().includes('no ');

  const faqs = isZh ? CARRY_ON_FAQS_ZH : isFr ? CARRY_ON_FAQS_FR : CARRY_ON_FAQS;

  return (
    <PageLayout pathname="/carry-on-checker/">
      {/* Direct Answer Block immediately below Hero H1 */}
      <section className="p-5 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-2">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
          <Luggage className="w-4 h-4 text-purple-600" />
          <span>
            {isZh
              ? '直达答案 — 登机口尺寸测量框、客舱限重与空箱自重（皮重）'
              : isFr
                ? 'Réponse directe — Gabarits d’embarquement, limites de poids et tare'
                : 'Direct Answer — Carry-On Gate Sizers, Weight Caps & Tare'}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          {isZh ? (
            <>
              航空公司随身行李尺寸上限始终包含<strong>滑轮、拉杆提手和外凸口袋</strong>，并且必须能顺畅放进登机口金属尺寸测量框（Sizer）内。美国和加拿大主流航司（Air Canada、WestJet、Delta、United、American、Air Transat）通常<strong>不设固定随身行李数字限重</strong>，只需您能自行举起放入头顶行李架；而 Porter（20 lb）、Lufthansa（17.6 lb）与 Qantas / Singapore（15.4 lb / 7 kg）等航司则执行严格限重——一只空置的 <strong>5.5 至 7.0 lb 登机箱</strong>在装衣前就已占用总额度的 25%–45%。
            </>
          ) : isFr ? (
            <>
              Les dimensions maximales du bagage de cabine incluent toujours les <strong>roulettes, poignées et poches extérieures</strong> et le bagage doit glisser facilement dans le gabarit métallique à la porte d’embarquement. Les grands transporteurs canadiens et américains (Air Canada, WestJet, Delta, United, American, Air Transat) n’imposent <strong>aucune limite numérique fixe en cabine</strong> tant que vous pouvez hisser le sac sans aide, tandis que des transporteurs comme Porter (20 lb), Lufthansa (17,6 lb) et Qantas/Singapore (15,4 lb / 7 kg) appliquent des plafonds stricts où une valise vide de <strong>5,5 à 7,0 lb</strong> consomme déjà 25 % à 45 % de votre limite.
            </>
          ) : (
            <>
              Airline carry-on size limits always include <strong>wheels, handles, and exterior pockets</strong> and must drop smoothly inside the departure gate metal sizer box. Major US and Canadian carriers (Air Canada, WestJet, Delta, United, American, Air Transat) set <strong>no strict numeric carry-on weight cap</strong> as long as you can lift the bag unassisted, whereas carriers such as Porter (20 lbs), Lufthansa (17.6 lbs), and Qantas/Singapore (15.4 lbs / 7 kg) enforce strict weight caps where an empty <strong>5.5 to 7.0 lb roller</strong> already uses 25%–45% of your weight limit.
            </>
          )}
        </p>
      </section>

      {/* Interactive Carry-On Rule & Tare Headroom Checker */}
      <section className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            {isZh
              ? '按航司核对随身行李尺寸、限重与空箱自重（皮重）'
              : isFr
                ? 'Vérifier les dimensions, le plafond de poids et la tare par compagnie aérienne'
                : 'Check Carry-On Size, Weight Cap & Tare Math by Airline'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isZh
              ? `从我们的 ${TOTAL_AIRLINE_POLICY_ENTRIES} 条航司政策记录（${ACTIVE_AIRLINE_COUNT} 家现役航司 + ${ARCHIVED_AIRLINE_COUNT} 份历史归档）中任选一家，并利用 GateReady 的软布箱 5.5 lb 或硬壳箱 7.0 lb 空箱自重预设测算实际总重。`
              : isFr
                ? `Choisissez n’importe quelle compagnie dans nos ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches (${ACTIVE_AIRLINE_COUNT} actives, plus ${ARCHIVED_AIRLINE_COUNT} guide archivé) et modélisez le poids brut grâce aux préréglages de tare GateReady (5,5 lb tissu ou 7,0 lb coque rigide).`
                : `Select any carrier from our ${TOTAL_AIRLINE_POLICY_ENTRIES} policy entries (${ACTIVE_AIRLINE_COUNT} active airlines, plus ${ARCHIVED_AIRLINE_COUNT} archived guide) and model gross bag weight using GateReady’s 5.5 lb fabric or 7.0 lb hard-shell tare presets.`}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label htmlFor="carry-on-airline-select" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {isZh
                ? `选择航司（${ACTIVE_AIRLINE_COUNT} 现役 · ${ARCHIVED_AIRLINE_COUNT} 归档）`
                : isFr
                  ? `Compagnie (${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée)`
                  : `Airline (${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived)`}
            </label>
            <select
              id="carry-on-airline-select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            >
              {AIRLINE_GUIDES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                  {isArchivedAirlineGuide(g)
                    ? isZh
                      ? ' — 已归档（2026 年 5 月 2 日）'
                      : isFr
                        ? ' — Archivée (2 mai 2026)'
                        : ' — Archived (May 2, 2026)'
                    : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {isZh ? '随身行李箱材质（空箱自重）' : isFr ? 'Coque du bagage de cabine (tare)' : 'Carry-On Bag Shell (Tare)'}
            </label>
            <div className="grid grid-cols-2 gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setBagMaterial('FABRIC')}
                className={`h-8 rounded-lg text-xs font-bold cursor-pointer ${
                  bagMaterial === 'FABRIC' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isZh ? '软布 (5.5 lb)' : isFr ? 'Tissu (5,5 lb)' : 'Fabric (5.5 lb)'}
              </button>
              <button
                type="button"
                onClick={() => setBagMaterial('HARDSHELL')}
                className={`h-8 rounded-lg text-xs font-bold cursor-pointer ${
                  bagMaterial === 'HARDSHELL' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isZh ? '硬壳 (7.0 lb)' : isFr ? 'Rigide (7,0 lb)' : 'Hard (7.0 lb)'}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="carry-on-packed-lbs" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {isZh ? '箱内物品净重（lb）' : isFr ? 'Effets personnels emballés (lb)' : 'Packed Belongings (lbs)'}
            </label>
            <input
              id="carry-on-packed-lbs"
              type="number"
              min="0"
              step="0.5"
              value={packedItemsWeightLbs}
              onChange={(e) => setPackedItemsWeightLbs(e.target.value)}
              className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isZh ? '随身行李尺寸上限（含滚轮）' : isFr ? 'Gabarit cabine max (roulettes incluses)' : 'Carry-On Sizer Max (with wheels)'}
            </span>
            <span className="font-black text-slate-900 dark:text-white block">{activeGuide.limits.carryOnLimit}</span>
            <span className="text-[11px] text-slate-500 block">
              {isZh ? '个人物品：' : isFr ? 'Article personnel : ' : 'Personal item: '}
              {activeGuide.limits.personalLimit.split(' - ')[0].split(' — ')[0]}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isZh ? `${activeGuide.name} 随身限重政策` : isFr ? `Politique poids cabine ${activeGuide.name}` : `${activeGuide.name} Cabin Weight Policy`}
            </span>
            <span className="font-black text-purple-700 dark:text-purple-400 block">
              {activeGuide.limits.carryOnWeightLimit || (isZh ? '须能自行举放入架' : isFr ? 'À soulever sans aide' : 'Must lift unassisted')}
            </span>
            <span className="text-[11px] text-slate-500 block">
              {isZh ? `核验日期：${activeGuide.fees.lastVerified}` : isFr ? `Vérifié le ${activeGuide.fees.lastVerified}` : `Verified ${activeGuide.fees.lastVerified}`}
            </span>
          </div>

          <div
            className={`p-4 rounded-2xl border space-y-1 ${
              !isNoLimit && weightCapLbs !== null && grossLbs > weightCapLbs
                ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800 text-orange-950 dark:text-orange-200'
                : 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-950 dark:text-blue-200'
            }`}
          >
            <span className="text-[10px] font-bold uppercase opacity-75 block">
              {isZh
                ? `机场秤预估毛重（含 ${tareLbs.toFixed(1)} lb 空箱皮重）`
                : isFr
                  ? `Poids estimé sur balance (tare ${tareLbs.toFixed(1)} lb)`
                  : `Estimated Scale Weight (${tareLbs.toFixed(1)} lb tare)`}
            </span>
            <span className="font-black text-sm flex items-center gap-1.5">
              {!isNoLimit && weightCapLbs !== null && grossLbs > weightCapLbs ? (
                <AlertTriangle className="w-4 h-4 text-orange-700 dark:text-orange-300 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-300 shrink-0" />
              )}
              <span>
                {isZh
                  ? `总重 ${grossLbs.toFixed(1)} lb（${(grossLbs * 0.453592).toFixed(1)} kg）`
                  : isFr
                    ? `${grossLbs.toFixed(1)} lb brut`
                    : `${grossLbs.toFixed(1)} lbs gross`}
              </span>
            </span>
            <span className="text-[11px] block opacity-85">
              {isNoLimit || weightCapLbs === null
                ? isZh
                  ? '无固定数字限重 — 须可安全自行举放。'
                  : isFr
                    ? 'Aucune limite de poids fixe en cabine — doit pouvoir être soulevé.'
                    : 'No fixed carry-on weight cap — must lift safely.'
                : grossLbs > weightCapLbs
                  ? isZh
                    ? `超出 ${weightCapLbs} lb 上限 ${(grossLbs - weightCapLbs).toFixed(1)} lb`
                    : isFr
                      ? `${(grossLbs - weightCapLbs).toFixed(1)} lb au-dessus du plafond de ${weightCapLbs} lb`
                      : `${(grossLbs - weightCapLbs).toFixed(1)} lbs over ${weightCapLbs} lb cap`
                  : isZh
                    ? `距上限还剩 ${(weightCapLbs - grossLbs).toFixed(1)} lb 余量`
                    : isFr
                      ? `${(weightCapLbs - grossLbs).toFixed(1)} lb de marge restante`
                      : `${(weightCapLbs - grossLbs).toFixed(1)} lbs headroom remaining`}
            </span>
          </div>
        </div>

        {activeGuide.limits.notes && (
          <p className="text-[11px] text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
            <strong>{isZh ? '票价与尺寸备注：' : isFr ? 'Note tarif et gabarit :' : 'Fare & Sizer Note:'}</strong> {activeGuide.limits.notes}{' '}
            <a href={lPath(activeGuide.canonicalPath)} className="underline font-bold">
              {isZh ? `查看 ${activeGuide.name} 完整指南 →` : isFr ? `Guide complet ${activeGuide.name} →` : `Full ${activeGuide.name} guide →`}
            </a>
          </p>
        )}
      </section>

      {/* B3: Real App Smart Luggage Scales Preview (22 lb cap) */}
      <section className="space-y-2.5">
        <SmartLuggageScalesPanel
          carryOnCapLbs={weightCapLbs ?? 22}
          airlineName={weightCapLbs ? activeGuide.name : 'Flair Airlines'}
          linkHref={lPath('/?action=new_trip&mode=PLANE')}
          linkLabel={isZh ? '免费测算您自己的随身行李重量' : isFr ? 'Simulez le poids de votre bagage gratuitement' : 'Model your own carry-on weight free'}
        />
      </section>

      {/* Carrier Comparison Table */}
      <section className="space-y-3">
        <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? '主流航司随身行李尺寸与限重对比表（北美及国际）'
            : isFr
              ? 'Comparatif des formats et limites de poids en cabine (grandes compagnies)'
              : 'Carry-On Size & Weight Limit Comparison (Major US, Canadian & Global Airlines)'}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {isZh
            ? '已发布的随身行李尺寸上限、客舱限重与个人物品额度于 2026 年 11 月 26 日核验。'
            : isFr
              ? 'Dimensions de cabine publiées, plafonds de poids en cabine et limites d’article personnel vérifiés le 26 novembre 2026.'
              : 'Published carry-on dimensions, cabin weight caps, and personal-item limits verified November 26, 2026.'}
        </p>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">{isZh ? '航空公司' : isFr ? 'Compagnie aérienne' : 'Airline'}</th>
                <th className="py-3 px-4">{isZh ? '随身尺寸上限' : isFr ? 'Format cabine max' : 'Carry-On Max Size'}</th>
                <th className="py-3 px-4">{isZh ? '客舱限重' : isFr ? 'Plafond de poids' : 'Weight Cap'}</th>
                <th className="py-3 px-4">{isZh ? '个人物品' : isFr ? 'Article personnel' : 'Personal Item'}</th>
                <th className="py-3 px-4">{isZh ? '随身行李费' : isFr ? 'Frais de cabine' : 'Carry-On Fee'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {featuredGuides.map((g) => (
                <tr key={g.id}>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    <a href={lPath(g.canonicalPath)} className="underline hover:text-purple-600">
                      {g.name}
                    </a>
                  </td>
                  <td className="py-3 px-4">{g.limits.carryOnLimit.split('(')[0].trim()}</td>
                  <td className="py-3 px-4 font-semibold">
                    {g.limits.carryOnWeightLimit ? g.limits.carryOnWeightLimit.split(';')[0].trim() : isZh ? '无固定限重' : isFr ? 'Aucune limite' : 'No limit'}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{g.limits.personalLimit.split('(')[0].trim()}</td>
                  <td className="py-3 px-4 font-bold">
                    {g.fees.carryOnFee === 0
                      ? isZh
                        ? '免费 ($0)*'
                        : isFr
                          ? 'Gratuit (0 $)*'
                          : 'Free ($0)*'
                      : isZh
                        ? formatAirlineFeeZh(g.fees.carryOnFee, g.fees.currencySymbol, g.fees.currency)
                        : isFr
                          ? formatAirlineFeeFr(g.fees.carryOnFee, g.fees.currencySymbol, g.fees.currency)
                          : formatAirlineFee(g.fees.carryOnFee, g.fees.currencySymbol, g.fees.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-slate-500">
          {isZh
            ? '*Air Canada Basic（北美及阳光航线）、WestJet UltraBasic（加美线）、United Basic Economy（多数国内线）与 SAS Go Light 仅含座椅下方个人物品，不含头顶大件随身行李。静态公开费率于 2026 年 11 月 26 日核验；具体费用及尺寸会因航线、票价档位和实际承运航司而异 — 出发前请务必向航空公司确认。'
            : isFr
              ? '*Air Canada Base (AN/Soleil), WestJet UltraBasic (Canada/É.-U.), United Basic Economy (majorité des vols intérieurs) et SAS Go Light n’autorisent qu’un article personnel sous le siège et excluent le coffre supérieur. Estimations statiques vérifiées le 26 novembre 2026 ; les frais et dimensions varient selon la liaison, la famille tarifaire et le transporteur exploitant — confirmez toujours avant le départ.'
              : '*Air Canada Basic (NA/Sun), WestJet UltraBasic (Canada/US), United Basic Economy (most domestic), and SAS Go Light allow an under-seat personal item only and exclude overhead carry-on bins. Static published estimates verified November 26, 2026; fees and dimensions vary by route, fare family, and operating carrier—always confirm with your airline before departure.'}
        </p>
      </section>

      {/* Verbatim FAQs */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            {isZh ? '常见问题 — 随身行李测量框与限重规则' : isFr ? 'FAQ — Gabarits et limites de poids en cabine' : 'Carry-On Sizer & Weight Limit FAQs'}
          </h2>
        </div>

        <div className="space-y-3 text-xs">
          {faqs.map((faq) => (
            <div key={faq.question} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
              <h3 className="font-bold text-slate-900 dark:text-white">{faq.question}</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cross links & CTA */}
      <section className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3 text-xs font-bold text-purple-600 dark:text-purple-400">
          <a href={lPath('/personal-item-checker/')} className="hover:underline">
            {isZh ? '个人物品尺寸检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Size Checker →'}
          </a>
          <a href={lPath('/one-bag-every-airline/')} className="hover:underline">
            {isZh ? '一包测全球航司 →' : isFr ? 'Un sac, toutes les compagnies →' : 'One Bag, Every Airline →'}
          </a>
          <a href={lPath('/airlines/')} className="hover:underline">
            {isZh
              ? `${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 份历史归档) →`
              : isFr
                ? `${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivé) →`
                : `${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide) →`}
          </a>
          <a href={lPath('/tare-weight/')} className="hover:underline">
            {isZh ? '空箱自重（皮重）指南 →' : isFr ? 'Guide du poids à vide (tare) →' : 'Tare Weight Guide →'}
          </a>
          <a href={lPath('/tsa-liquids-checker/')} className="hover:underline">
            {isZh ? 'TSA 3-1-1 液体检查器 →' : isFr ? 'Vérificateur de liquides 3-1-1 →' : 'TSA 3-1-1 Liquids Checker →'}
          </a>
          <a href={lPath('/baggage-fee-calculator/')} className="hover:underline">
            {isZh ? '行李费用计算器 →' : isFr ? 'Calculateur de frais de bagages →' : 'Baggage Fee Calculator →'}
          </a>
        </div>
        <a
          href={lPath('/?action=new_trip&mode=PLANE')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{isZh ? '免费测算我的随身行李' : isFr ? 'Simuler mon bagage de cabine' : 'Model My Carry-On Free'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </section>
    </PageLayout>
  );
};
