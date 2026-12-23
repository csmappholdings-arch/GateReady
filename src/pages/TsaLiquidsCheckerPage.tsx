import React, { useEffect, useMemo, useState } from 'react';
import { PageLayout } from './PageLayout';
import { trackEventOnce } from '../utils/analytics';
import { TSA_LIQUIDS_TABLE, TSA_LIQUIDS_FAQS } from '../data/faqData';
import { TSA_LIQUIDS_TABLE_FR, TSA_LIQUIDS_FAQS_FR } from '../i18n/faqFr';
import { TSA_LIQUIDS_TABLE_ZH, TSA_LIQUIDS_FAQS_ZH } from '../i18n/faqZh';
import { useLanguage } from '../i18n/LanguageContext';
import {
  Droplets,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { TsaCheckerShowcasePanel } from '../components/RealUiShowcases';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';
import { ResultConversionCallout } from '../components/ResultConversionCallout';

type SecurityAuthority = 'BOTH' | 'US' | 'CA';

export const TsaLiquidsCheckerPage: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  useEffect(() => {
    trackEventOnce(
      'free_tool_opened',
      { tool: 'tsa_liquids_checker', lang },
      'free_tool_opened:tsa_liquids_checker'
    );
  }, [lang]);
  const [authority, setAuthority] = useState<SecurityAuthority>('BOTH');
  const [containerValue, setContainerValue] = useState<string>('3.0');
  const [unit, setUnit] = useState<'OZ' | 'ML'>('OZ');
  const [bagType, setBagType] = useState<'CARRY_ON' | 'CHECKED'>('CARRY_ON');
  const [isMedicalOrInfant, setIsMedicalOrInfant] = useState<boolean>(false);

  const handleAuthorityChange = (next: SecurityAuthority) => {
    setAuthority(next);
    if (next === 'CA' && unit === 'OZ') {
      const parsed = parseFloat(containerValue);
      setUnit('ML');
      if (Number.isFinite(parsed) && parsed > 0) {
        setContainerValue(String(Math.round(parsed * 29.5735)));
      } else {
        setContainerValue('90');
      }
    } else if (next === 'US' && unit === 'ML') {
      const parsed = parseFloat(containerValue);
      setUnit('OZ');
      if (Number.isFinite(parsed) && parsed > 0) {
        setContainerValue((parsed / 29.5735).toFixed(1));
      } else {
        setContainerValue('3.0');
      }
    }
  };

  const ruleVerdict = useMemo(() => {
    const rawVal = parseFloat(containerValue);
    if (!Number.isFinite(rawVal) || rawVal <= 0) {
      return {
        status: 'ENTER_VOLUME',
        label: isZh
          ? `请输入有效的瓶身标称容量（${unit === 'OZ' ? 'fl oz' : 'mL / g'}）进行判断。`
          : isFr
            ? `Entrez un volume imprimé valide (${unit === 'OZ' ? 'oz liq.' : 'mL / g'}) à évaluer.`
            : `Enter a valid printed container volume (${unit === 'OZ' ? 'fl oz' : 'mL / g'}) to evaluate.`,
        detail: isZh
          ? '安检人员一律按容器标签上印刷的额定容量检查，而非瓶内实际剩余用量。'
          : isFr
            ? 'Les agents de contrôle évaluent la capacité imprimée sur l’étiquette du contenant, et non la quantité restante à l’intérieur.'
            : 'Security screeners evaluate the capacity printed on the container label, not how much product remains inside.'
      };
    }

    const ozVal = unit === 'OZ' ? rawVal : rawVal / 29.5735;
    const mlVal = unit === 'ML' ? rawVal : Math.round(rawVal * 29.5735);
    const formattedPair = isFr
      ? `${ozVal.toFixed(1)} oz liq. (${Math.round(mlVal)} mL)`
      : `${ozVal.toFixed(1)} fl oz (${Math.round(mlVal)} mL)`;

    if (bagType === 'CHECKED') {
      return {
        status: 'PASS_CHECKED',
        label: isZh ? '允许放入托运行李' : isFr ? 'Autorisé en bagage enregistré' : 'Permitted in Checked Baggage',
        detail: isZh
          ? `${formattedPair} 放入托运行李可不受随身 100 mL / 3.4 fl oz 单瓶限制。仍须遵守承运航司关于洗漱气雾罐容量上限及危险品的禁运规定。`
          : isFr
            ? `${formattedPair} contourne la limite de 100 mL / 3,4 oz liq. en cabine lorsqu’il est placé en bagage enregistré. Les plafonds d’aérosols de toilette des transporteurs et exclusions de matières dangereuses demeurent applicables.`
            : `${formattedPair} avoids the carry-on 100 mL / 3.4 fl oz container limit when packed in checked luggage. Carrier toiletry aerosol caps and hazardous-material exclusions still apply.`
      };
    }

    if (isMedicalOrInfant) {
      return {
        status: 'EXEMPT',
        label: isZh
          ? '随身行李可豁免（须在安检处单独申报）'
          : isFr
            ? 'Exempté en bagage de cabine (à déclarer au point de contrôle)'
            : 'Exempt in Carry-On (Declare at Screening Checkpoint)',
        detail: isZh
          ? authority === 'CA'
            ? '依据加拿大 CATSA 规定，处方液体药品、必要非处方医疗液体及超过 100 mL / 100 g 的婴儿配方奶、母乳或幼儿食品，只要单独取出接受检查即可随身携带。'
            : authority === 'US'
              ? '依据美国 TSA 规定，超过 3.4 fl oz 的医疗必需液体、隐形眼镜护理液、处方糖浆以及婴儿配方奶或母乳，只要向 TSA 安检员申报即可豁免带入客舱。'
              : '依据美国 TSA 与加拿大 CATSA 规定，超过 3.4 fl oz（100 mL）的医疗必需液体、隐形眼镜护理液、处方糖浆以及婴儿配方奶/母乳，只要向安检员单独申报均可豁免放行。'
          : isFr
            ? authority === 'CA'
              ? 'Selon les règles de l’ACSTA, les médicaments liquides sur ordonnance, liquides médicaux essentiels et préparations/lait pour nourrissons ou aliments pour tout-petits de plus de 100 mL / 100 g sont permis lorsqu’ils sont présentés séparément au contrôle.'
              : authority === 'US'
                ? 'Selon les règles de la TSA, les liquides médicalement nécessaires, la solution pour verres de contact, les sirops sur ordonnance et le lait maternel ou préparation pour nourrissons de plus de 3,4 oz liq. sont exemptés lorsqu’ils sont déclarés à l’agent de la TSA.'
                : 'Les liquides médicalement nécessaires, la solution pour verres de contact, les sirops sur ordonnance et les préparations/lait maternel de plus de 3,4 oz liq. (100 mL) sont exemptés selon la TSA et l’ACSTA lorsqu’ils sont déclarés séparément à l’agent de contrôle.'
            : authority === 'CA'
              ? 'Under CATSA rules, prescription liquid medications, essential non-prescription medical liquids, and baby formula/milk or toddler food over 100 mL / 100 g are permitted when presented separately for screening.'
              : authority === 'US'
                ? 'Under TSA rules, medically necessary liquids, contact lens solution, prescription syrups, and baby formula/breast milk over 3.4 fl oz are exempt when declared to the TSA officer.'
                : 'Medically necessary liquids, contact lens solution, prescription syrups, and baby formula/breast milk over 3.4 fl oz (100 mL) are exempt under both TSA and CATSA rules when declared separately to the screening officer.'
      };
    }

    const passes = unit === 'OZ' ? ozVal <= 3.4 : mlVal <= 100;

    if (passes) {
      if (authority === 'CA') {
        return {
          status: 'PASS_311',
          label: isZh
            ? '符合加拿大 CATSA 100 mL / 100 g 规定'
            : isFr
              ? 'Conforme à la règle canadienne ACSTA 100 mL / 100 g'
              : 'Meets Canadian CATSA 100 mL / 100 g Rule',
          detail: isZh
            ? `${Math.round(mlVal)} mL（上限 100 mL / 100 g）符合 CATSA 对随身液体、气溶胶、凝胶及非固体食品（如酸奶、涂抹酱、枫糖浆）的要求。请装入 1 个最大容量 1 升（1 L）的封闭可重复密封透明塑料袋。仅作行前参考 — 最终以机场安检员判定为准。`
            : isFr
              ? `${Math.round(mlVal)} mL (max 100 mL / 100 g) respecte les limites de l’ACSTA en cabine pour les liquides, aérosols, gels et aliments non solides (yogourt, tartinades, sirop). Emballez dans 1 sac de plastique transparent, fermé et refermable d’une capacité maximale de 1 litre (1 L). Aide à la planification seulement — la décision finale appartient aux agents de contrôle.`
              : `${Math.round(mlVal)} mL (100 mL / 100 g max) fits CATSA carry-on limits for liquids, aerosols, gels, and non-solid foods (such as yogurt, spreads, or syrup). Pack inside 1 clear, closed, resealable plastic bag with a maximum 1 liter (1 L) capacity. Planning check only — checkpoint officers make the final decision.`
        };
      }
      if (authority === 'US') {
        return {
          status: 'PASS_311',
          label: isZh
            ? '符合美国 TSA 3-1-1 规则（≤ 3.4 fl oz）'
            : isFr
              ? 'Conforme à la règle américaine TSA 3-1-1 (≤ 3,4 oz liq.)'
              : 'Meets US TSA 3-1-1 Rule (≤ 3.4 fl oz)',
          detail: isZh
            ? `${formattedPair} 未超过单瓶 3.4 fl oz（100 mL）上限。请装入 1 个 1 夸脱透明拉链密封袋（每人限 1 袋）。仅作行前规划核对 — 最终决定权归 TSA 安检员所有。`
            : isFr
              ? `${formattedPair} respecte le plafond de 3,4 oz liq. (100 mL) par contenant. Emballez dans 1 sac refermable transparent d’une pinte (1 sac par passager). Aide à la planification seulement — les agents de la TSA prennent la décision finale.`
              : `${formattedPair} is at or below the 3.4 fl oz (100 mL) container cap. Pack inside 1 clear, quart-sized zip-top plastic bag (1 bag per passenger). Planning check only — TSA officers make the final checkpoint decision.`
        };
      }
      return {
        status: 'PASS_311',
        label: isZh
          ? '同时符合美国 TSA 3-1-1 与加拿大 CATSA 100 mL 规定'
          : isFr
            ? 'Conforme aux règles TSA 3-1-1 (É.-U.) et ACSTA 100 mL (Canada)'
            : 'Meets US TSA 3-1-1 & Canadian CATSA 100 mL Limits',
        detail: isZh
          ? `${formattedPair} 同时满足美国 TSA 规定（≤ 3.4 fl oz / 100 mL，放入 1 个 1 夸脱透明密封袋）和加拿大 CATSA 规定（≤ 100 mL 或 100 g，放入 1 个 1 升封闭可重复密封透明塑料袋），每人限带 1 袋。`
          : isFr
            ? `${formattedPair} respecte à la fois la limite américaine TSA (≤ 3,4 oz liq. / 100 mL dans 1 sac refermable transparent de 1 pinte) et la limite canadienne ACSTA (≤ 100 mL ou 100 g dans 1 sac de plastique transparent, fermé et refermable de 1 litre), 1 sac par passager.`
            : `${formattedPair} satisfies both the US TSA limit (≤ 3.4 fl oz / 100 mL inside 1 clear quart-sized zip-top bag) and the Canadian CATSA limit (≤ 100 mL or 100 g inside 1 clear, closed, resealable 1-liter plastic bag), 1 bag per passenger.`
      };
    }

    return {
      status: 'OVER_311',
      label: isZh
        ? authority === 'CA'
          ? '超过 CATSA 100 mL / 100 g 上限 — 请改放托运或分装'
          : '超过 3.4 fl oz（100 mL）上限 — 请改放托运或分装'
        : isFr
          ? authority === 'CA'
            ? 'Au-delà de la limite ACSTA de 100 mL / 100 g — Placez en bagage enregistré ou transvidez'
            : 'Au-delà de la limite de 3,4 oz liq. (100 mL) — Placez en bagage enregistré ou transvidez'
          : authority === 'CA'
            ? 'Over 100 mL / 100 g CATSA Limit — Move to Checked Bag or Decant'
            : 'Over 3.4 fl oz (100 mL) Limit — Move to Checked Bag or Decant',
      detail: isZh
        ? `${formattedPair} 已超过${authority === 'CA' ? '加拿大 CATSA 100 mL / 100 g' : '美国 TSA 3-1-1 3.4 fl oz（100 mL）'}随身行李限制。非豁免容器须改放托运行李或分装至 ≤ 100 mL 的旅行装小瓶。`
        : isFr
          ? `${formattedPair} dépasse la limite en cabine de ${authority === 'CA' ? 'l’ACSTA (100 mL / 100 g)' : 'la TSA 3-1-1 (3,4 oz liq. / 100 mL)'}. Les contenants non exemptés doivent voyager en bagage enregistré ou être transférés dans un format ≤ 100 mL.`
          : `${formattedPair} exceeds the ${authority === 'CA' ? 'CATSA 100 mL / 100 g' : 'TSA 3-1-1 3.4 fl oz (100 mL)'} carry-on limit. Non-exempt containers over the limit should move to checked baggage or a travel-sized ≤ 100 mL container.`
    };
  }, [containerValue, unit, bagType, isMedicalOrInfant, authority, isFr, isZh]);

  const liquidsTable = isZh ? TSA_LIQUIDS_TABLE_ZH : isFr ? TSA_LIQUIDS_TABLE_FR : TSA_LIQUIDS_TABLE;
  const liquidsFaqs = isZh ? TSA_LIQUIDS_FAQS_ZH : isFr ? TSA_LIQUIDS_FAQS_FR : TSA_LIQUIDS_FAQS;

  return (
    <PageLayout pathname="/tsa-liquids-checker/">
      {/* Direct Answer Block immediately below Hero H1 */}
      <section className="p-5 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
            <Droplets className="w-4 h-4 text-purple-600" />
            <span>
              {isZh
                ? '直达答案 — 美国 TSA 3-1-1 与加拿大 CATSA 液体规定对比'
                : isFr
                  ? 'Réponse directe — Règle 3-1-1 de la TSA (É.-U.) vs règle de l’ACSTA (Canada)'
                  : 'Direct Answer — US TSA 3-1-1 vs. Canadian CATSA Liquids Rules'}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {isZh
              ? '核查日期：2026年12月23日'
              : isFr
                ? 'Vérifié le : 23 décembre 2026'
                : 'Last verified: December 23, 2026'}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          {isZh ? (
            <>
              随身行李液体限制取决于您出发地机场所在国家的安检机构 — <strong>美国 TSA</strong> 与<strong>加拿大 CATSA</strong> 的规则<strong>不可混用</strong>（例如密封袋规格为 1 夸脱 vs. 1 升，以及 CATSA 明确包含 100 g 非固体食品上限）。GateReady 会在出发前根据您的清单和 <strong>3.4 fl oz（100 mL）</strong> 规则进行条文核验 — 它不是摄像头或条形码扫描仪，仅提供规划指引（机场安检员永远保有最终现场决定权）。
            </>
          ) : isFr ? (
            <>
              Les limites de liquides en bagage de cabine dépendent de l’autorité de sûreté de votre pays de départ — les règles de la <strong>TSA américaine</strong> et de l’<strong>ACSTA canadienne</strong> ne sont <strong>pas interchangeables</strong> (format du sac et plafond de 100 g sur les aliments non solides au Canada). GateReady effectue une vérification fondée sur les règles et votre liste d’articles selon la norme <strong>3,4 oz liq. (100 mL)</strong> avant le départ — ce n’est ni un lecteur de code-barres ni une caméra, et il sert uniquement à la planification (la décision finale appartient toujours aux agents de contrôle à l’aéroport).
            </>
          ) : (
            <>
              Carry-on liquid limits depend on your departure country&apos;s security authority — <strong>US TSA</strong> and <strong>Canadian CATSA</strong> rules are <strong>not interchangeable</strong> (for example, quart zip-top bags vs. 1-liter resealable bags and CATSA&apos;s explicit 100 g non-solid food cap). GateReady performs a rule- and list-based catalog audit against the <strong>3.4 fl oz (100 mL)</strong> standard before departure — it is not a camera or barcode scanner and provides planning guidance only (airport screening officers always make the final decision).
            </>
          )}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
          <div className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border ${authority === 'US' ? 'border-purple-500 ring-2 ring-purple-200 dark:ring-purple-900' : 'border-purple-200 dark:border-slate-700'} space-y-1.5`}>
            <div className="font-black text-slate-900 dark:text-white">
              {isZh ? '🇺🇸 美国 — TSA 3-1-1 规则' : isFr ? '🇺🇸 États-Unis — Règle 3-1-1 de la TSA' : '🇺🇸 United States — TSA 3-1-1 Rule'}
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
              <li>
                <strong>{isZh ? '单瓶上限：' : isFr ? 'Limite par contenant :' : 'Container limit:'}</strong>{' '}
                {isZh
                  ? '每瓶液体、凝胶、气溶胶、乳霜或膏状物 ≤ 3.4 fl oz（100 mL）'
                  : isFr
                    ? '≤ 3,4 oz liq. (100 mL) par liquide, gel, aérosol, crème ou pâte'
                    : '≤ 3.4 fl oz (100 mL) per liquid, gel, aerosol, cream, or paste'}
              </li>
              <li>
                <strong>{isZh ? '密封袋规格：' : isFr ? 'Format de sac exigé :' : 'Bag requirement:'}</strong>{' '}
                {isZh
                  ? '每位旅客限带 1 个 1 夸脱透明拉链塑料袋'
                  : isFr
                    ? '1 sac refermable transparent d’une pinte par passager'
                    : '1 clear, quart-sized zip-top plastic bag per passenger'}
              </li>
              <li>
                <strong>{isZh ? 'TSA 官方指南：' : isFr ? 'Source officielle TSA :' : 'Official TSA guidance:'}</strong>{' '}
                <a
                  href="https://www.tsa.gov/travel/security-screening/liquids-aerosols-gels-rule"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-700 dark:text-purple-400 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>{isZh ? 'tsa.gov 液体、气溶胶与凝胶规则' : isFr ? 'tsa.gov Règle liquides, aérosols et gels' : 'tsa.gov Liquids, Aerosols & Gels Rule'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          <div className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border ${authority === 'CA' ? 'border-purple-500 ring-2 ring-purple-200 dark:ring-purple-900' : 'border-purple-200 dark:border-slate-700'} space-y-1.5`}>
            <div className="font-black text-slate-900 dark:text-white">
              {isZh ? '🇨🇦 加拿大 — CATSA 100 mL / 1 L 规则' : isFr ? '🇨🇦 Canada — Règle ACSTA 100 mL / 1 L' : '🇨🇦 Canada — CATSA 100 mL / 1 L Rule'}
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
              <li>
                <strong>{isZh ? '单瓶上限：' : isFr ? 'Limite par contenant :' : 'Container limit:'}</strong>{' '}
                {isZh
                  ? '液体、气溶胶、凝胶及非固体食品（酸奶、涂抹酱、枫糖浆等）≤ 100 mL（或 100 g）'
                  : isFr
                    ? '≤ 100 mL (ou 100 g) pour liquides, aérosols, gels et aliments non solides (yogourt, tartinades, sirop d’érable)'
                    : '≤ 100 mL (or 100 g) for liquids, aerosols, gels, and non-solid food (e.g., yogurt, spreads, maple syrup)'}
              </li>
              <li>
                <strong>{isZh ? '密封袋规格：' : isFr ? 'Format de sac exigé :' : 'Bag requirement:'}</strong>{' '}
                {isZh
                  ? '每位旅客限带 1 个最大容量 1 升（1 L）封闭可重复密封透明塑料袋'
                  : isFr
                    ? '1 sac de plastique transparent, fermé et refermable jusqu’à 1 litre (1 L) par passager'
                    : '1 clear, closed, resealable plastic bag up to 1 liter (1 L) capacity per passenger'}
              </li>
              <li>
                <strong>{isZh ? 'CATSA 官方指南：' : isFr ? 'Source officielle ACSTA :' : 'Official CATSA guidance:'}</strong>{' '}
                <a
                  href={
                    isFr
                      ? 'https://www.catsa-acsta.gc.ca/fr/ce-que-vous-pouvez-apporter/liquides-aliments-non-solides-articles-personnels'
                      : 'https://www.catsa-acsta.gc.ca/en/what-can-bring/liquids-non-solid-food-personal-items'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-700 dark:text-purple-400 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>{isZh ? 'catsa-acsta.gc.ca 液体与非固体食品' : isFr ? 'catsa-acsta.gc.ca Liquides et aliments non solides' : 'catsa-acsta.gc.ca Liquids & Non-Solid Food'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Rule-Based Interactive Liquids Volume Checker */}
      <section className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
              {isZh ? '随身液体容量快速合规测算' : isFr ? 'Vérification rapide par règle du volume de liquide' : 'Quick Rule-Based Liquid Volume Check'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isZh
                ? '请选择出发机场所在国家的安检机构，并输入瓶身标签上印刷的容量。仅作行前规划测算 — 绝非通关担保。'
                : isFr
                  ? 'Choisissez l’autorité du pays de départ et entrez le volume imprimé sur l’étiquette. Estimation de planification seulement — jamais une garantie de passage au contrôle.'
                  : 'Select your departure country authority and enter the volume printed on your bottle label. Planning estimate only — never a guarantee of screening clearance.'}
            </p>
          </div>

          {/* Departure Country Authority Selector */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shrink-0">
            <button
              type="button"
              onClick={() => handleAuthorityChange('BOTH')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                authority === 'BOTH' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:text-purple-700'
              }`}
            >
              {isZh ? '同时校验（TSA 与 CATSA）' : isFr ? 'Les deux (TSA et ACSTA)' : 'Both (TSA & CATSA)'}
            </button>
            <button
              type="button"
              onClick={() => handleAuthorityChange('US')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                authority === 'US' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:text-purple-700'
              }`}
            >
              {isZh ? '🇺🇸 美国 (TSA)' : isFr ? '🇺🇸 É.-U. (TSA)' : '🇺🇸 US (TSA)'}
            </button>
            <button
              type="button"
              onClick={() => handleAuthorityChange('CA')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                authority === 'CA' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:text-purple-700'
              }`}
            >
              {isZh ? '🇨🇦 加拿大 (CATSA)' : isFr ? '🇨🇦 Canada (ACSTA)' : '🇨🇦 Canada (CATSA)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="tsa-oz-input" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {isZh
                  ? `瓶身标注容量（${unit === 'OZ' ? 'fl oz' : 'mL / g'}）`
                  : isFr
                    ? `Format imprimé (${unit === 'OZ' ? 'oz liq.' : 'mL / g'})`
                    : `Printed Bottle Size (${unit === 'OZ' ? 'fl oz' : 'mL / g'})`}
              </label>
              <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-700 overflow-hidden text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setUnit('OZ')}
                  className={`px-2 py-0.5 cursor-pointer ${unit === 'OZ' ? 'bg-purple-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'}`}
                >
                  {isFr ? 'oz liq.' : 'fl oz'}
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('ML')}
                  className={`px-2 py-0.5 cursor-pointer ${unit === 'ML' ? 'bg-purple-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'}`}
                >
                  mL / g
                </button>
              </div>
            </div>
            <input
              id="tsa-oz-input"
              type="number"
              min="0.1"
              step={unit === 'OZ' ? '0.1' : '5'}
              value={containerValue}
              onChange={(e) => setContainerValue(e.target.value)}
              className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {isZh ? '所选行李存放方式' : isFr ? 'Type de bagage choisi' : 'Selected Bag Type'}
            </label>
            <div className="grid grid-cols-2 gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setBagType('CARRY_ON')}
                className={`h-8 rounded-lg text-xs font-bold cursor-pointer ${
                  bagType === 'CARRY_ON' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isZh ? '随身行李' : isFr ? 'Bagage de cabine' : 'Carry-On'}
              </button>
              <button
                type="button"
                onClick={() => setBagType('CHECKED')}
                className={`h-8 rounded-lg text-xs font-bold cursor-pointer ${
                  bagType === 'CHECKED' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isZh ? '托运行李' : isFr ? 'Bagage enregistré' : 'Checked Bag'}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isMedicalOrInfant}
              onChange={(e) => setIsMedicalOrInfant(e.target.checked)}
              className="rounded text-purple-600"
            />
            <span>{isZh ? '医疗液体或婴儿配方奶/母乳' : isFr ? 'Liquide médical ou préparation bébé' : 'Medical liquid or baby formula'}</span>
          </label>
        </div>

        <div
          className={`p-4 rounded-2xl border text-xs space-y-1 ${
            ruleVerdict.status === 'OVER_311'
              ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800 text-orange-950 dark:text-orange-200'
              : ruleVerdict.status === 'EXEMPT'
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200'
                : 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-950 dark:text-blue-200'
          }`}
        >
          <div className="font-black flex items-center gap-1.5">
            {ruleVerdict.status === 'OVER_311' ? (
              <AlertTriangle className="w-4 h-4 text-orange-700 dark:text-orange-300 shrink-0" />
            ) : ruleVerdict.status === 'EXEMPT' ? (
              <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-300 shrink-0" />
            )}
            <span>{ruleVerdict.label}</span>
          </div>
          <p className="leading-relaxed opacity-90">{ruleVerdict.detail}</p>
        </div>

        <ResultConversionCallout
          hasResult={ruleVerdict.status !== 'ENTER_VOLUME'}
          hasUserInteracted={true}
          resultPromptEn={`Keep your ${bagType === 'CHECKED' ? 'checked bag' : 'carry-on'} liquids audit inside a GateReady packing list before checkpoint day.`}
          resultPromptFr={`Conservez votre vérification des liquides (${bagType === 'CHECKED' ? 'soute' : 'cabine'}) dans une liste de voyage GateReady.`}
          resultPromptZh={`将您的${bagType === 'CHECKED' ? '托运行李' : '随身行李'}液体核查结果保存至 GateReady 打包清单。`}
          ctaLabelEn="Save this in GateReady"
          ctaLabelFr="Enregistrer dans GateReady"
          ctaLabelZh="保存到 GateReady"
          saveTripHref={lPath(
            `/?action=new_trip&mode=PLANE&checked=${bagType === 'CHECKED' ? 1 : 0}&carryon=${bagType === 'CARRY_ON' ? 1 : 0}&signup=1`
          )}
          saveConfig={{
            bags: [
              {
                type: bagType === 'CHECKED' ? 'CHECKED' : 'CARRY_ON',
                label:
                  bagType === 'CHECKED'
                    ? isZh
                      ? '托运行李'
                      : isFr
                        ? 'Bagage enregistré'
                        : 'Checked Bag'
                    : isZh
                      ? '随身行李'
                      : isFr
                        ? 'Valise de cabine'
                        : 'Carry-On Roller',
                material: 'HARD_SHELL'
              }
            ]
          }}
          pendingToolPayload={{
            tool: 'liquids_checker',
            mode: 'PLANE',
            bags: [
              {
                type: bagType === 'CHECKED' ? 'CHECKED' : 'CARRY_ON',
                label:
                  bagType === 'CHECKED'
                    ? isZh
                      ? '托运行李'
                      : isFr
                        ? 'Bagage enregistré'
                        : 'Checked Bag'
                    : isZh
                      ? '随身行李'
                      : isFr
                        ? 'Valise de cabine'
                        : 'Carry-On Roller',
                material: 'HARD_SHELL'
              }
            ]
          }}
        />
      </section>

      {/* B3: Real App Rule Audit Preview */}
      <section className="space-y-2.5">
        <TsaCheckerShowcasePanel
          linkHref={lPath('/?action=new_trip&mode=PLANE')}
          linkLabel={isZh ? '免费检查您自己的随身行李清单' : isFr ? 'Vérifiez votre propre liste de cabine gratuitement' : 'Audit your own carry-on list free'}
        />
      </section>

      {/* Common Liquids & Aerosols Comparison Table */}
      <section className="space-y-3">
        <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? '常见随身液体、凝胶、气溶胶及非固体食品规定表'
            : isFr
              ? 'Tableau des règles pour liquides, gels, aérosols et aliments non solides en cabine'
              : 'Common Carry-On Liquid, Gel, Aerosol & Non-Solid Food Rules Table'}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {isZh
            ? '美国 TSA 与加拿大 CATSA 机场安检对常见瓶装物品的并排核对对照表。'
            : isFr
              ? 'Vérification comparée des formats de contenant selon la TSA (États-Unis) et l’ACSTA (Canada).'
              : 'Side-by-side container size audit across TSA (United States) and CATSA (Canada) airport security guidance.'}
        </p>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">{isZh ? '物品名称' : isFr ? 'Article' : 'Item'}</th>
                <th className="py-3 px-4">{isZh ? '标注规格' : isFr ? 'Format imprimé' : 'Printed Size'}</th>
                <th className="py-3 px-4">{isZh ? '随身携带状态' : isFr ? 'Statut en cabine' : 'Carry-On Status'}</th>
                <th className="py-3 px-4">{isZh ? '安检核验说明' : isFr ? 'Notes de contrôle' : 'Screening Notes'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {liquidsTable.map((row) => {
                const statusText = isZh
                  ? row.carryOnAllowed === 'Yes'
                    ? '允许随身'
                    : row.carryOnAllowed === 'No (Checked Only)'
                      ? '不可随身（须托运）'
                      : '申报后可豁免'
                  : isFr
                    ? row.carryOnAllowed === 'Yes'
                      ? 'Oui'
                      : row.carryOnAllowed === 'No (Checked Only)'
                        ? 'Non (Enregistré uniquement)'
                        : 'Exempté avec déclaration'
                    : row.carryOnAllowed;
                return (
                  <tr key={row.item}>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{row.item}</td>
                    <td className="py-3 px-4 font-mono text-[11px]">{row.size}</td>
                    <td className="py-3 px-4 font-bold">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] ${
                          row.carryOnAllowed === 'Yes'
                            ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-800'
                            : row.carryOnAllowed === 'No (Checked Only)'
                              ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-200 border-orange-200 dark:border-orange-800'
                              : 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800'
                        }`}
                      >
                        {statusText}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">{row.notes}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Exemptions */}
      <section className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2 text-xs">
        <div className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            {isZh
              ? '医疗液体及婴儿食品豁免规定（TSA 与 CATSA）'
              : isFr
                ? 'Exemptions médicales et pour nourrissons (TSA et ACSTA)'
                : 'Medical & Infant Liquid Exemptions (TSA & CATSA)'}
          </span>
        </div>
        <p className="text-amber-950 dark:text-amber-100 leading-relaxed">
          {isZh
            ? '依据美国 TSA 与加拿大 CATSA 规定，处方液体药品、胰岛素及配套冰袋、隐形眼镜生理盐水以及超过 3.4 fl oz（100 mL）的婴儿配方奶、母乳或幼儿泥状辅食，均可在行程合理用量范围内随身携带入客舱。请将其与您的 1 夸脱（TSA）或 1 升（CATSA）普通液体袋分开放置，并在安检传送带处主动向安检员申报。'
            : isFr
              ? 'Les médicaments liquides sur ordonnance, l’insuline/blocs réfrigérants, la solution saline pour verres de contact et les préparations pour nourrissons, le lait maternel ou les purées pour tout-petits de plus de 3,4 oz liq. (100 mL) sont permis en bagage de cabine en quantités raisonnables selon les règles de la TSA américaine et de l’ACSTA canadienne. Séparez-les de votre sac de 1 pinte (TSA) ou 1 litre (ACSTA) et déclarez-les à l’agent au point de contrôle.'
              : 'Prescription liquid medications, insulin/ice packs, saline contact solution, and baby formula, breast milk, or toddler purées over 3.4 fl oz (100 mL) are permitted in carry-on luggage in reasonable trip quantities under both US TSA and Canadian CATSA rules. Separate them from your 1-quart (TSA) or 1-liter (CATSA) bag and declare them to the screening officer at the belt.'}
        </p>
      </section>

      {/* Verbatim FAQs */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            {isZh ? '常见问题 — TSA 3-1-1 与 CATSA 液体规则' : isFr ? 'FAQ — Règle 3-1-1 de la TSA et liquides ACSTA' : 'TSA 3-1-1 & CATSA Liquids FAQs'}
          </h2>
        </div>

        <div className="space-y-3 text-xs">
          {liquidsFaqs.map((faq) => (
            <div key={faq.question} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
              <h3 className="font-bold text-slate-900 dark:text-white">{faq.question}</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Guides & CTA */}
      <section className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3 text-xs font-bold text-purple-600 dark:text-purple-400">
          <a href={lPath('/carry-on-checker/')} className="hover:underline">
            {isZh ? '随身行李尺寸检查器 →' : isFr ? 'Vérificateur de gabarit cabine →' : 'Carry-On Size Checker →'}
          </a>
          <a href={lPath('/personal-item-checker/')} className="hover:underline">
            {isZh ? '个人物品检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Checker →'}
          </a>
          <a href={lPath('/packing-list-7-day/')} className="hover:underline">
            {isZh ? '7 日随身打包清单 →' : isFr ? 'Liste de bagages cabine 7 jours →' : '7-Day Carry-On List →'}
          </a>
          <a href={lPath('/baggage-fee-calculator/')} className="hover:underline">
            {isZh ? '行李费用计算器 →' : isFr ? 'Calculateur de frais de bagages →' : 'Baggage Fee Calculator →'}
          </a>
          <a href={lPath('/airlines/')} className="hover:underline">
            {isZh ? `${ACTIVE_AIRLINE_COUNT} 家现役航司指南 (+${ARCHIVED_AIRLINE_COUNT} 归档) →` : isFr ? `Guides de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivé) →` : `${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide) →`}
          </a>
        </div>
        <a
          href={lPath('/?action=new_trip&mode=PLANE')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{isZh ? '免费核查我的打包清单' : isFr ? 'Vérifier ma liste gratuitement' : 'Audit My Packing List Free'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </section>
    </PageLayout>
  );
};
