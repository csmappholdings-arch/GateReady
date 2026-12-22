import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Luggage,
  Scale,
  ShieldCheck
} from 'lucide-react';
import { Bag } from '../types/travel';
import { computeBagWeightStatus, computeBagVolumeStatus } from '../utils/bagWeightAnalysis';
import { scanItemForLiquids } from '../utils/liquidScanner';
import { calculateTravelReadinessScore } from '../utils/readinessScore';
import { createAirCanadaSampleTrip } from '../data/sampleTrip';
import { PACKING_7_DAY_CAPSULE } from '../data/faqData';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Panel 1: Smart Luggage Scales — mid-pack tare + items visualization powered by computeBagWeightStatus.
 */
export const SmartLuggageScalesPanel: React.FC<{
  carryOnCapLbs?: number | null;
  airlineName?: string;
  linkHref?: string;
  linkLabel?: string;
}> = ({
  carryOnCapLbs = 22,
  airlineName = 'Porter / Standard Cabin',
  linkHref,
  linkLabel
}) => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const resolvedHref = linkHref ?? lPath('/carry-on-checker');
  const resolvedLabel =
    linkLabel ??
    (isZh ? '查看各大航司随身行李限额' : isFr ? 'Vérifier les limites de cabine par compagnie' : 'Check airline carry-on limits');

  const checkedBag: Bag = useMemo(
    () => ({
      id: 'showcase-checked',
      type: 'CHECKED',
      label: isZh ? '托运硬壳拉杆箱' : isFr ? 'Valise enregistrée' : 'Checked Spinner',
      material: 'HARD_SHELL',
      emptyBagWeightLbs: 10.5,
      maxWeightLimitLbs: 50,
      items: [
        { id: 'sc-1', name: isZh ? '外套与衬衫' : isFr ? 'Manteaux et chemises' : 'Outerwear & Shirts', location: 'Main', quantity: 5, isPacked: true, customWeightLbs: 2.8 },
        { id: 'sc-2', name: isZh ? '牛仔长裤' : isFr ? 'Pantalons en denim' : 'Denim Trousers', location: 'Main', quantity: 2, isPacked: true, customWeightLbs: 2.1 },
        { id: 'sc-3', name: isZh ? '运动鞋与短靴' : isFr ? 'Baskets et bottes' : 'Sneakers & Boots', location: 'Shoe Pocket', quantity: 1, isPacked: true, customWeightLbs: 3.5 },
        { id: 'sc-4', name: isZh ? '洗漱包与伴手礼袋' : isFr ? 'Trousse de toilette et cadeaux' : 'Toiletry & Gift Pouch', location: 'Side', quantity: 1, isPacked: true, customWeightLbs: 10.6 }
      ]
    }),
    [isFr, isZh]
  );

  const carryOnBag: Bag = useMemo(
    () => ({
      id: 'showcase-carryon',
      type: 'CARRY_ON',
      label: isZh ? '软面登机随身箱' : isFr ? 'Bagage de cabine en tissu' : 'Fabric Carry-On',
      material: 'FABRIC',
      emptyBagWeightLbs: 5.5,
      maxWeightLimitLbs: carryOnCapLbs ?? 22,
      items: [
        { id: 'sc-c1', name: isZh ? '5 天胶囊上衣与针织衫' : isFr ? 'Garde-robe capsule 5 jours' : '5-Day Capsule Shirts & Knitwear', location: 'Main', quantity: 4, isPacked: true, customWeightLbs: 1.5 },
        { id: 'sc-c2', name: isZh ? '10,000mAh 充电宝与转换头' : isFr ? 'Batterie 10 000 mAh et adaptateur' : '10,000mAh Power Bank & Adapter', location: 'Front', quantity: 1, isPacked: true, customWeightLbs: 1.2 },
        { id: 'sc-c3', name: isZh ? '3-1-1 随身洗漱液体袋' : isFr ? 'Liquides 3-1-1 (sac 1 L / 1 pinte)' : '3-1-1 Quart Toiletries', location: 'Top', quantity: 1, isPacked: true, customWeightLbs: 1.5 },
        { id: 'sc-c4', name: isZh ? '旅行轻便运动鞋' : isFr ? 'Espadrilles de voyage' : 'Travel Sneakers', location: 'Base', quantity: 1, isPacked: true, customWeightLbs: 2.5 }
      ]
    }),
    [carryOnCapLbs, isFr, isZh]
  );

  const checkedStatus = computeBagWeightStatus(checkedBag, 'LBS', airlineName, 'PLANE', lang);
  const carryOnStatus = computeBagWeightStatus(
    carryOnBag,
    'LBS',
    carryOnCapLbs ? undefined : 'Air Canada',
    'PLANE',
    lang
  );

  const renderMeter = (label: string, status: ReturnType<typeof computeBagWeightStatus>, subMeta: string) => {
    const pct = status.hasNoWeightLimit ? 48 : Math.min(status.pct, 100);
    const barClass = status.isOverweight
      ? 'bg-orange-600'
      : status.isNearLimit
        ? 'bg-amber-500'
        : 'bg-blue-600';
    return (
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-900 dark:text-white truncate">{label}</span>
          <span className="font-black text-slate-800 dark:text-slate-100 tabular-nums shrink-0">
            {status.displayedWeightLbs.toFixed(1)} {isZh ? 'lb' : isFr ? 'lb' : 'lbs'}
            {!status.hasNoWeightLimit && status.limitLbs ? (
              <span className="font-medium text-slate-500 dark:text-slate-400">
                {' '}/ {status.limitLbs} {isZh ? 'lb 上限' : isFr ? 'lb max' : 'lb cap'}
              </span>
            ) : (
              <span className="font-medium text-blue-700 dark:text-blue-300">
                {isZh ? ' · 航司不限随身重量' : isFr ? ' · Aucun plafond de poids' : ' · No carrier weight cap'}
              </span>
            )}
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div className={`h-full rounded-full transition-all ${barClass}`} style={{ width: `${pct}%` }} />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          <span>{subMeta}</span>
          <span>
            {status.hasNoWeightLimit
              ? (isZh ? '须能独立举放' : isFr ? 'À soulever seul' : 'Lift unassisted')
              : isZh
                ? `已占额度 ${status.pct.toFixed(0)}%`
                : isFr
                  ? `${status.pct.toFixed(0)} % de la franchise`
                  : `${status.pct.toFixed(0)}% of allowance`}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 shadow-xs">
      <div className="space-y-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/70 text-purple-600 dark:text-purple-300 flex items-center justify-center">
                <Scale className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
                {isZh ? '智能软件行李秤' : isFr ? 'Balances à bagages intelligentes' : 'Smart Luggage Scales'}
              </h3>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isZh ? '已扣除皮重' : isFr ? 'Tare déduite' : 'Tare deducted'}
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 leading-snug">
            {isZh
              ? '根据空箱自重（皮重）与所装物品自动演算重量读数 — 无需实体行李秤。'
              : isFr
                ? 'Jauges de poids logicielles calculées selon le poids à vide de la valise et vos articles — aucune balance physique requise.'
                : 'Software weight meters calculated from your bag tare + packed item weights — no physical scale required.'}
          </p>
        </div>

        <div className="space-y-2.5">
          {renderMeter(
            isZh ? '软面随身行李（打包中）' : isFr ? 'Cabine en tissu (en cours)' : 'Fabric Carry-On (mid-pack)',
            carryOnStatus,
            isZh
              ? `空箱 5.5 lb + 物品 ${carryOnStatus.itemsLbs.toFixed(1)} lb`
              : isFr
                ? `Coque 5,5 lb + ${carryOnStatus.itemsLbs.toFixed(1)} lb d’articles`
                : `5.5 lb shell + ${carryOnStatus.itemsLbs.toFixed(1)} lb items`
          )}
          {renderMeter(
            isZh ? '硬壳托运行李（打包中）' : isFr ? 'Enregistrée coque rigide (en cours)' : 'Hard-Shell Checked (mid-pack)',
            checkedStatus,
            isZh
              ? `空箱 10.5 lb + 物品 ${checkedStatus.itemsLbs.toFixed(1)} lb`
              : isFr
                ? `Coque 10,5 lb + ${checkedStatus.itemsLbs.toFixed(1)} lb d’articles`
                : `10.5 lb shell + ${checkedStatus.itemsLbs.toFixed(1)} lb items`
          )}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {isZh
            ? '自动将空行李箱皮重（5.5–10.5 lb）纳入计算，并实时对照航司官方限重红线。'
            : isFr
              ? 'Soustrait automatiquement le poids à vide de votre valise (5,5–10,5 lb) par rapport aux limites des compagnies.'
              : 'Deducts your empty suitcase shell (5.5–10.5 lbs) automatically against airline weight limits.'}
        </p>
        {resolvedHref && (
          <a
            href={resolvedHref}
            className="inline-flex items-center gap-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
          >
            <span>{resolvedLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
};

/**
 * Panel 2: TSA 3-1-1 Checker — evaluates actual items via scanItemForLiquids().
 */
export const TsaCheckerShowcasePanel: React.FC<{
  linkHref?: string;
  linkLabel?: string;
}> = ({
  linkHref,
  linkLabel
}) => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const resolvedHref = linkHref ?? lPath('/tsa-liquids-checker');
  const resolvedLabel =
    linkLabel ??
    (isZh ? '打开 TSA / CATSA 随身液体检查器' : isFr ? 'Ouvrir le vérificateur de liquides TSA / ACSTA' : 'Open TSA / CATSA liquids checker');

  const sampleItems = useMemo(
    () =>
      isZh
        ? [
            { name: '防晒乳液（200 mL / 6.7 fl oz）', bagType: 'CARRY_ON' as const },
            { name: '旅行装洗发水（89 mL / 3.0 fl oz）', bagType: 'CARRY_ON' as const },
            { name: '隐形眼镜护理液', bagType: 'CARRY_ON' as const }
          ]
        : isFr
          ? [
              { name: 'Crème solaire (200 mL / 6,7 oz liq.)', bagType: 'CARRY_ON' as const },
              { name: 'Shampooing format voyage (89 mL / 3,0 oz)', bagType: 'CARRY_ON' as const },
              { name: 'Solution saline pour lentilles cornéennes', bagType: 'CARRY_ON' as const }
            ]
          : [
              { name: 'Sunscreen Lotion (6.7 fl oz)', bagType: 'CARRY_ON' as const },
              { name: 'Travel Shampoo (3.0 fl oz)', bagType: 'CARRY_ON' as const },
              { name: 'Contact Lens Saline Solution', bagType: 'CARRY_ON' as const }
            ],
    [isFr, isZh]
  );

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 shadow-xs">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-300 flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
              {isZh ? 'TSA 3-1-1 与 CATSA 随身液体检查' : isFr ? 'Vérificateur liquides TSA 3-1-1 & ACSTA' : 'TSA 3-1-1 & CATSA Liquids Checker'}
            </h3>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {isZh ? '规则引擎校验' : isFr ? 'Par règles' : 'Rule-based'}
          </span>
        </div>

        <div className="space-y-2">
          {sampleItems.map((item) => {
            const scan = scanItemForLiquids(item.name, item.bagType, 'INTL', lang);
            const isWarning = scan.status === 'NON_COMPLIANT';
            const isPass = scan.status === 'COMPLIANT';
            return (
              <div
                key={item.name}
                className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                  isWarning
                    ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/70'
                    : isPass
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {isWarning ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {item.name}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                    isWarning
                      ? 'bg-rose-600 text-white'
                      : isPass
                        ? 'bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200'
                        : 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200'
                  }`}
                >
                  {scan.badgeLabel || (isZh ? '已核验' : isFr ? 'Vérifié' : 'Checked')}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {isZh
            ? '自动标出随身行李中超过 100 mL（3.4 fl oz）的液体与非固体食品（限 1 个 1 L CATSA / 1 夸脱 TSA 透明袋）。医药及婴儿饮品豁免；仅供参考。'
            : isFr
              ? 'Signale les liquides et aliments non solides de plus de 100 mL (3,4 oz) en cabine (sac de 1 L ACSTA / 1 pinte TSA). Médicaments et lait pour bébé exemptés ; à titre indicatif.'
              : 'Flags carry-on liquids & non-solid foods over 3.4 fl oz / 100 mL (1-quart TSA or 1-liter CATSA bag). Medical/infant liquids exempt; guidance only.'}
        </p>
        {resolvedHref && (
          <a
            href={resolvedHref}
            className="inline-flex items-center gap-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
          >
            <span>{resolvedLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
};

/**
 * Panel 3: Departure Readiness — powered by calculateTravelReadinessScore() on the sample trip.
 */
export const DepartureReadinessShowcasePanel: React.FC<{
  linkHref?: string;
  linkLabel?: string;
  onAction?: () => void;
  actionLabel?: string;
}> = ({
  linkHref,
  linkLabel,
  onAction,
  actionLabel
}) => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const resolvedHref = linkHref ?? lPath('/how-it-works');
  const resolvedLabel =
    linkLabel ??
    (isZh ? '查看出发准备度评分原理' : isFr ? 'Voir comment fonctionne l’indice de préparation' : 'See how departure readiness works');

  const readiness = useMemo(() => {
    const trip = createAirCanadaSampleTrip('showcase-readiness', lang);
    return calculateTravelReadinessScore(trip, lang);
  }, [lang]);

  const categories = [
    readiness.categories.packing,
    readiness.categories.baggage,
    readiness.categories.travellers,
    readiness.categories.documents,
    readiness.categories.finalReview
  ];

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 shadow-xs">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
              {isZh ? '出发就绪指数' : isFr ? 'Indice de préparation au départ' : 'Departure Readiness'}
            </h3>
          </div>
          <div className="text-right tabular-nums">
            <span className="text-base font-black text-purple-700 dark:text-purple-300">
              {readiness.totalScore}
            </span>
            <span className="text-[11px] font-semibold text-slate-400"> / 100 {isZh ? '分' : 'pts'}</span>
          </div>
        </div>

        <div className="space-y-2">
          {categories.map((cat) => (
            <div key={cat.label} className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">{cat.label}</span>
                <span className="font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                  {cat.score}/{cat.max} {isZh ? '分' : 'pts'}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    cat.percentage >= 90 ? 'bg-blue-600' : cat.percentage >= 60 ? 'bg-purple-600' : 'bg-amber-500'
                  }`}
                  style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {isZh
            ? '跨五个维度实时计算装箱进度、航司重量余量、出入境证件及登机前确认事项。'
            : isFr
              ? 'Suit les bagages emballés, la marge de poids des compagnies, les documents de voyage et les tâches avant le départ.'
              : 'Tracks packed bags, airline weight headroom, travel documents, and departure tasks across five checks.'}
        </p>
        {onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
          >
            <span>{actionLabel || resolvedLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : resolvedHref ? (
          <a
            href={resolvedHref}
            className="inline-flex items-center gap-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
          >
            <span>{resolvedLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        ) : null}
      </div>
    </div>
  );
};

/**
 * B3 Showcase for /packing-list-7-day:
 * Reconciled 5-4-3-2-1 carry-on meter matching A3 numbers (15.2 table - 3.5 worn = 11.7 lbs inside + 5.5 / 7.0 tare = 17.2 / 18.7 lbs).
 */
export const Capsule7DayScaleShowcase: React.FC<{
  bagShell?: 'FABRIC' | 'HARDSHELL';
}> = ({ bagShell = 'FABRIC' }) => {
  const { lang, isFr, isZh } = useLanguage();
  const tareLbs = bagShell === 'FABRIC' ? 5.5 : 7.0;
  const usableCapL = bagShell === 'FABRIC' ? 38 : 35;
  const wardrobeTotalLbs = useMemo(() => {
    const raw = PACKING_7_DAY_CAPSULE.filter((r) => !r.isKit).reduce(
      (acc, row) => acc + Math.round(row.quantity * row.unitWeightLbs * 10) / 10,
      0
    );
    return Math.round(raw * 10) / 10;
  }, []);
  const wardrobeTotalVolL = useMemo(() => {
    const raw = PACKING_7_DAY_CAPSULE.filter((r) => !r.isKit).reduce(
      (acc, row) => acc + Math.round(row.quantity * row.unitVolumeLiters * 10) / 10,
      0
    );
    return Math.round(raw * 10) / 10;
  }, []);
  const kitTotalLbs = useMemo(() => {
    const raw = PACKING_7_DAY_CAPSULE.filter((r) => r.isKit).reduce(
      (acc, row) => acc + Math.round(row.quantity * row.unitWeightLbs * 10) / 10,
      0
    );
    return Math.round(raw * 10) / 10;
  }, []);
  const kitTotalVolL = useMemo(() => {
    const raw = PACKING_7_DAY_CAPSULE.filter((r) => r.isKit).reduce(
      (acc, row) => acc + Math.round(row.quantity * row.unitVolumeLiters * 10) / 10,
      0
    );
    return Math.round(raw * 10) / 10;
  }, []);
  const wornLbs = 3.5;
  const wornVolL = 7.5;
  const wardrobePackedLbs = Math.round((wardrobeTotalLbs - wornLbs) * 10) / 10;
  const wardrobePackedVolL = Math.round((wardrobeTotalVolL - wornVolL) * 10) / 10;
  const packedInsideLbs = Math.round((wardrobePackedLbs + kitTotalLbs) * 10) / 10;
  const packedInsideVolL = Math.round((wardrobePackedVolL + kitTotalVolL) * 10) / 10;

  const simulatedBag: Bag = useMemo(
    () => ({
      id: `capsule-7day-${bagShell}`,
      type: 'CARRY_ON',
      label:
        bagShell === 'FABRIC'
          ? isZh
            ? '软面随身箱（皮重 5.5 lb · 38 L）'
            : isFr
              ? 'Cabine en tissu (tare 5,5 lb · 38 L)'
              : 'Fabric Carry-On (5.5 lb tare · 38 L)'
          : isZh
            ? '硬壳登机箱（皮重 7.0 lb · 35 L）'
            : isFr
              ? 'Cabine rigide (tare 7,0 lb · 35 L)'
              : 'Hard-Shell Spinner (7.0 lb tare · 35 L)',
      material: bagShell === 'FABRIC' ? 'FABRIC' : 'HARD_SHELL',
      emptyBagWeightLbs: tareLbs,
      maxWeightLimitLbs: 22,
      maxVolumeLiters: usableCapL,
      items: [
        {
          id: 'cap-packed-net',
          name: isZh
            ? `装入箱内 5-4-3-2-1 胶囊衣物（${wardrobePackedVolL.toFixed(1)} L 衣物 + ${kitTotalVolL.toFixed(1)} L 洗漱数码）`
            : isFr
              ? `Capsule 5-4-3-2-1 dans le sac (${wardrobePackedVolL.toFixed(1)} L vêtements + ${kitTotalVolL.toFixed(1)} L trousse)`
              : `5-4-3-2-1 Capsule Inside Bag (${wardrobePackedVolL.toFixed(1)} L clothes + ${kitTotalVolL.toFixed(1)} L kit)`,
          location: 'Main Compartment',
          quantity: 1,
          isPacked: true,
          customWeightLbs: packedInsideLbs,
          customVolumeLiters: packedInsideVolL
        }
      ]
    }),
    [bagShell, tareLbs, usableCapL, packedInsideLbs, packedInsideVolL, wardrobePackedVolL, kitTotalVolL, isFr, isZh]
  );

  const status = computeBagWeightStatus(simulatedBag, 'LBS', 'Porter Airlines', 'PLANE', lang);
  const volumeStatus = computeBagVolumeStatus(simulatedBag, lang);

  return (
    <div className="rounded-2xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-xs">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/70 text-purple-600 dark:text-purple-300 flex items-center justify-center">
            <Luggage className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
              {isZh
                ? `5-4-3-2-1 胶囊装箱读数（${bagShell === 'FABRIC' ? '软面 5.5 lb · 38 L' : '硬壳 7.0 lb · 35 L'}）`
                : isFr
                  ? `Jauge capsule 5-4-3-2-1 (${bagShell === 'FABRIC' ? 'Tissu 5,5 lb · 38 L' : 'Coque rigide 7,0 lb · 35 L'})`
                  : `5-4-3-2-1 Capsule Meter (${bagShell === 'FABRIC' ? '5.5 lb Fabric · 38 L' : '7.0 lb Hard-Shell · 35 L'})`}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {isZh
                ? `衣物总计 ${wardrobeTotalVolL.toFixed(1)} L − 登机穿着 ${wornVolL.toFixed(1)} L = 约 ${wardrobePackedVolL.toFixed(1)} L（+${kitTotalVolL.toFixed(1)} L 液体/数码 = 约 ${packedInsideVolL.toFixed(1)} L）`
                : isFr
                  ? `Vêtements ${wardrobeTotalVolL.toFixed(1)} L − ${wornVolL.toFixed(1)} L portés = ${wardrobePackedVolL.toFixed(1)} L est. (+${kitTotalVolL.toFixed(1)} L 3-1-1/tech = ~${packedInsideVolL.toFixed(1)} L)`
                  : `Clothes ${wardrobeTotalVolL.toFixed(1)} L − ${wornVolL.toFixed(1)} L worn = ${wardrobePackedVolL.toFixed(1)} L est. (+${kitTotalVolL.toFixed(1)} L 3-1-1/tech = ~${packedInsideVolL.toFixed(1)} L)`}
            </p>
          </div>
        </div>
        <span className="text-sm font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
          {isZh
            ? `含箱毛重 ${status.displayedWeightLbs.toFixed(1)} lb / 22.0 lb 上限`
            : isFr
              ? `${status.displayedWeightLbs.toFixed(1)} lb brut / plafond 22,0 lb`
              : `${status.displayedWeightLbs.toFixed(1)} lbs gross / 22.0 lb cap`}
        </span>
      </div>

      <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all"
          style={{ width: `${Math.min((status.displayedWeightLbs / 22) * 100, 100)}%` }}
        />
      </div>

      <div className="pt-1 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] tabular-nums">
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            {isZh
              ? '预计已装体积 vs 可用内腔容积'
              : isFr
                ? 'Volume emballé estimé vs capacité utile'
                : 'Est. Packed Volume vs. Usable Capacity'}
          </span>
          <span className="font-black text-purple-700 dark:text-purple-300">
            ~{volumeStatus.packedLiters.toFixed(1)} L / {volumeStatus.capacityLiters} L ({Math.round(volumeStatus.pct)}%)
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div
            className="h-full rounded-full bg-purple-600 transition-all"
            style={{ width: `${Math.min(volumeStatus.pct, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
};
