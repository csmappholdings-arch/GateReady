import React, { useState, useRef } from 'react';
import {
  LayoutDashboard,
  Scale,
  CheckSquare,
  QrCode,
  ShieldCheck,
  ArrowRight,
  Plane,
  Luggage,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Sparkles,
  Phone,
  Clock,
  RefreshCw,
  Crown
} from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import { useLanguage } from '../i18n/LanguageContext';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';
import { AppLang } from '../i18n/config';
import { getLiquidsPassLabel } from '../constants/uiLabels';

export type ShowcaseTabId = 'dashboard' | 'baggage' | 'packing' | 'qr-tags' | 'readiness';

interface ProductShowcaseProps {
  onStartTrip: () => void;
  onExploreBaggage?: () => void;
  onExplorePacking?: () => void;
  onOpenPricing?: () => void;
  isStandaloneDemoPage?: boolean;
}

interface ShowcaseFeatureSpec {
  id: ShowcaseTabId;
  tabLabel: string;
  badge: string;
  headline: string;
  summary: string;
  highlights: string[];
  ctaLabel: string;
  screenshotSrc: string;
  screenshotAlt: string;
  secondaryScreenshotSrc?: string;
  secondaryScreenshotAlt?: string;
  secondaryLabel?: string;
  primaryLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
}

function getShowcaseFeatures(lang: AppLang): ShowcaseFeatureSpec[] {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  return [
    {
      id: 'dashboard',
      tabLabel: isZh ? '总览工作台' : isFr ? 'Tableau de bord' : 'Dashboard',
      badge: isZh ? '1. 行程总控中心' : isFr ? '1. Centre de commande voyage' : '1. Travel Command Center',
      headline: isZh ? '全部行程详情，一屏清晰掌握。' : isFr ? 'Tout votre voyage. Un tableau de bord clair.' : 'Your Entire Trip. One Clear Dashboard.',
      summary: isZh
        ? '在出门前把即将出发的行程、航司行李额度、打包进度与安全核查集中在一张简洁清晰的面板中。'
        : isFr
          ? 'Gardez vos prochains départs, franchises de bagages, avancement de la préparation et vérifications de voyage organisés dans une vue claire avant de quitter la maison.'
          : 'Keep upcoming departures, luggage allowances, packing progress, and travel readiness checks organized in one uncluttered view before leaving home.',
      highlights: isZh
        ? [
            '支持飞机、火车、长途巴士、邮轮和自驾出行的活动行程卡片与出发倒计时',
            '每件个人物品、随身行李与托运行李的重量状态一目了然',
            '一键直达行程工作区、我的行李箱库与旅行证件夹'
          ]
        : isFr
          ? [
              'Cartes de voyages actifs avec décompte de départ (Avion, Train, Autobus, Croisière, Voiture)',
              'État du poids en un coup d’œil pour chaque sac personnel, de cabine et enregistré',
              'Accès direct à l’espace de voyage, à la bibliothèque de bagages et au portefeuille de voyage'
            ]
          : [
              'Active trip cards with departure countdowns across Air, Rail, Bus, Cruise, and Road trips',
              'At-a-glance weight status across every personal, carry-on, and checked bag',
              'Direct shortcuts into your trip workspace, Luggage Library, and Travel Wallet'
            ],
      ctaLabel: isZh ? '开始规划您的行程' : isFr ? 'Planifier votre voyage' : 'Start Planning Your Trip',
      screenshotSrc: '/screenshots/demo-dashboard.png',
      screenshotAlt: isZh
        ? 'GateReady 行程总览面板：展示即将出发的行程卡片、倒计时、行李重量刻度与出发准备度评分'
        : isFr
          ? 'Tableau de bord GateReady affichant les cartes de voyages, le décompte de départ, les jauges de poids et le score de préparation'
          : 'GateReady Travel Dashboard showing upcoming trip summary cards, departure countdown, bag weight compliance gauges, and readiness score',
      icon: LayoutDashboard
    },
    {
      id: 'baggage',
      tabLabel: isZh ? '行李重量' : isFr ? 'Bagages' : 'Baggage',
      badge: isZh ? '2. 软件秤与空箱自重（皮重）' : isFr ? '2. Balances de poids et tare à vide' : '2. Weight Meters & Empty Bag Tare',
      headline: isZh ? '起飞前心中有数，告别超重焦虑。' : isFr ? 'Connaissez le poids de vos valises avant de partir.' : 'Know Your Bag Weight Before You Fly.',
      summary: isZh
        ? `依据 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份归档参考）公开标准，先计入空箱自重（个人包 1.5–3.0 lb、随身箱 5.5–7.0 lb、托运箱 8.5–10.5 lb），精准测算行李毛重。`
        : isFr
          ? `Modélisez avec précision le poids brut en déduisant le poids à vide de la valise (1,5–3,0 lb personnel, 5,5–7,0 lb cabine, 8,5–10,5 lb enregistré) selon les règles de ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée).`
          : `Model gross packed weight accurately by deducting empty suitcase tare (1.5–3.0 lbs personal, 5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked) against published rules for ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide).`,
      highlights: isZh
        ? [
            '绿（安全）、橙（注意 ≥75%）、红（超重）三色进度条精准对照航司上限',
            '自动扣除箱包空箱自重（皮重），再也不会忽略箱壳本身重量',
            '先确认后移动的智能分包优化（Silver+），支持一键应用与完整撤销'
          ]
        : isFr
          ? [
              'Jauges par couleur Conforme, Attention (≥75 %) et Surpoids calibrées selon les limites aériennes',
              'Déduction automatique du poids à vide de la valise pour ne jamais oublier la coque',
              'Suggestions de rééquilibrage (Silver+) avec confirmation en 1 clic et annulation complète'
            ]
          : [
              'Color-coded Safe, Caution (≥75%), and Overweight headroom bars calibrated to airline caps',
              'Automatic empty suitcase tare deduction so the shell weight is never overlooked',
              'Suggest-first Rebalance Bags recommendations (Silver+) with 1-click confirmation and full undo'
            ],
      ctaLabel: isZh ? '探索行李管理工具' : isFr ? 'Explorer les outils de bagages' : 'Explore Baggage Tools',
      screenshotSrc: '/screenshots/demo-weight-meters.png',
      screenshotAlt: isZh
        ? 'GateReady 行李重量刻度表：展示随身与托运行李相对于航司限重百分比'
        : isFr
          ? 'Jauges de poids GateReady affichant les pourcentages de poids des bagages de cabine et enregistrés par rapport aux limites des compagnies'
          : 'GateReady Packing Weight Meters showing carry-on and checked suitcase weight percentages against published airline limits',
      secondaryScreenshotSrc: '/screenshots/demo-tare-weight.png',
      secondaryScreenshotAlt: isZh
        ? 'GateReady 空箱自重（皮重）选择器：展示硬壳与软布预设及剩余可装空间'
        : isFr
          ? 'Sélecteur de poids à vide (tare) GateReady affichant les préréglages coque rigide et tissu avec la marge disponible'
          : 'GateReady Empty Suitcase Tare Weight Selector showing hard-shell and fabric presets with remaining packing headroom',
      primaryLabel: isZh ? '重量刻度' : isFr ? 'Jauges de poids' : 'Weight Meters',
      secondaryLabel: isZh ? '空箱自重' : isFr ? 'Poids à vide (tare)' : 'Empty Bag Tare',
      icon: Scale
    },
    {
      id: 'packing',
      tabLabel: isZh ? '打包清单' : isFr ? 'Préparation' : 'Packing',
      badge: isZh ? '3. 智能清单与 TSA / CATSA 液体审查' : isFr ? '3. Liste intelligente et liquides TSA / ACSTA' : '3. Smart Packing & TSA / CATSA Liquids Check',
      headline: isZh ? '有序打包不漏带，安检过关更从容。' : isFr ? 'Préparez vos bagages l’esprit tranquille.' : 'Pack With Confidence. Forget Less.',
      summary: isZh
        ? '按箱包与同行人分类整理衣物用品，并通过基于规则的随身安全核查，在过安检前标出超容液体（> 3.4 fl oz / 100 mL）和限带进客舱的电子设备。'
        : isFr
          ? 'Organisez vos articles par valise et par voyageur avec une vérification réglementaire en cabine qui signale les liquides > 3,4 oz liq. (100 mL) et les appareils réservés à la cabine avant le contrôle.'
          : 'Organize items by suitcase and traveler with rule-based carry-on compliance checks that flag oversized liquids (> 3.4 fl oz / 100 mL) and cabin-only electronics before airport screening.',
      highlights: isZh
        ? [
            '每个行李包拥有独立分类清单，实时统计已打包与待打包件数',
            '基于规则核查美国 TSA 3-1-1（1 夸脱透明袋）与加拿大 CATSA（1 升袋，100 mL / 100 g）— 无需摄像头扫描',
            '关键安全提醒：确保钥匙、常用药品和锂电池充电宝留在随身行李中'
          ]
        : isFr
          ? [
              'Listes par catégorie pour chaque valise avec nombre d’articles préparés et restants',
              'Vérification réglementaire TSA 3-1-1 (sac 1 pinte) et ACSTA (sac refermable 1 L, 100 mL / 100 g) — sans lecteur caméra',
              'Rappels de sécurité essentiels pour garder clés, médicaments et batteries au lithium en cabine'
            ]
          : [
              'Per-bag categorized packing lists with packed vs remaining item counts',
              'Rule-based TSA 3-1-1 (1-quart bag) & Canadian CATSA (1-liter resealable bag, 100 mL / 100 g) audit — no camera scan required',
              'Essential safety prompts keeping keys, medications, and lithium power banks out of checked bags'
            ],
      ctaLabel: isZh ? '探索智能打包清单' : isFr ? 'Explorer la liste intelligente' : 'Explore Smart Packing',
      screenshotSrc: '/screenshots/demo-packing-checklist.png',
      screenshotAlt: isZh
        ? 'GateReady 智能打包清单：展示分类物品、勾选状态以及 TSA 3-1-1 和 CATSA 液体合规审查'
        : isFr
          ? 'Liste de vérification GateReady affichant les catégories d’articles, les cases à cocher et les contrôles liquides TSA 3-1-1 et ACSTA'
          : 'GateReady Smart Packing Checklist showing categorized items, completion checkboxes, and rule-based TSA 3-1-1 and CATSA liquid checks',
      icon: CheckSquare
    },
    {
      id: 'qr-tags',
      tabLabel: isZh ? '防丢二维码牌' : isFr ? 'Étiquettes QR' : 'QR Tags',
      badge: isZh ? '4. 隐私安全的应急找回方案' : isFr ? '4. Récupération d’urgence confidentielle' : '4. Privacy-Safe Emergency Recovery',
      headline: isZh ? '不暴露家庭住址，让误送行李更快回家。' : isFr ? 'Aidez vos bagages égarés à revenir plus vite.' : 'Give Lost Luggage a Better Chance of Getting Home.',
      summary: isZh
        ? '生成可打印的应急二维码行李牌，支持电话/WhatsApp 或邮箱直接联系您，同时刻意隐藏您的真实家庭街道住址以保障出行期间家居安全。'
        : isFr
          ? 'Générez des étiquettes QR d’urgence imprimables affichant un contact direct téléphone/WhatsApp ou courriel tout en omettant votre adresse civique.'
          : 'Generate printable emergency QR bag tags displaying direct phone/WhatsApp or email contact while omitting your home street address to protect your vacant residence.',
      highlights: isZh
        ? [
            '行李箱外部零家庭住址暴露，守护隐私安全',
            '内置可扫描 vCard 联系卡片，方便航司行李查询柜台或好心拾获者联系',
            'Free 版提供带水印预览；Silver、Gold 与 Platinum 解锁高清无水印打印'
          ]
        : isFr
          ? [
              'Aucune adresse civique exposée sur l’extérieur de votre valise',
              'Fiche contact vCard numérisable pour les comptoirs bagages ou un trouveur',
              'Aperçu avec filigrane sur Free ; étiquettes haute résolution sans filigrane sur Silver, Gold et Platinum'
            ]
          : [
              'Zero home street address exposed on your suitcase exterior',
              'Scannable vCard contact payload for airline baggage desks or helpful finders',
              'Watermarked preview available on Free; full high-res unwatermarked tags on Silver, Gold & Platinum'
            ],
      ctaLabel: isZh ? '了解二维码行李牌' : isFr ? 'Découvrir les étiquettes QR' : 'Discover QR Luggage Tags',
      screenshotSrc: '/screenshots/demo-qr-tag.png',
      screenshotAlt: isZh
        ? 'GateReady 应急二维码行李恢复牌预览：含可扫描联系二维码与隐私保护信息栏'
        : isFr
          ? 'Aperçu d’étiquette QR d’urgence GateReady avec code QR de contact numérisable et champs confidentiels'
          : 'GateReady Emergency QR Luggage Recovery Tag preview with scannable contact QR code and privacy-safe non-personal fields',
      icon: QrCode
    },
    {
      id: 'readiness',
      tabLabel: isZh ? '出发准备度' : isFr ? 'Préparation départ' : 'Departure Readiness',
      badge: isZh ? '5. 出发前就绪状态审核' : isFr ? '5. État de préparation au départ' : '5. Departure Readiness',
      headline: isZh ? '临行核查无遗漏，胸有成竹去机场。' : isFr ? 'Quittez la maison avec la certitude d’être prêt.' : "Leave Home Knowing You're Prepared.",
      summary: isZh
        ? `在单一出发前审核界面中统一核对护照有效期提示、${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份归档参考）公布费用规则与旅行证件夹订座记录（PNR）。`
        : isFr
          ? `Vérifiez la validité du passeport, les barèmes publiés de ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée) et vos codes PNR dans le Portefeuille de voyage avant le départ.`
          : `Verify passport validity guidelines, ${ACTIVE_AIRLINE_COUNT} active airline published fee tables (+${ARCHIVED_AIRLINE_COUNT} archived guide), and Travel Wallet PNR records in a single pre-departure review.`,
      highlights: isZh
        ? [
            '0–100 出发准备度综合评分，涵盖行李、证件、液体与核心物品',
            '旅行证件夹妥善管理航司常旅客卡号与订座记录（PNR）',
            '行李费用与额度均为根据公开航司费率表测算 — 值机前请以官网及客票为准'
          ]
        : isFr
          ? [
              'Score de préparation 0–100 suivant bagages, documents, liquides et articles essentiels',
              'Stockage PNR et cartes de fidélité dans le Portefeuille de voyage',
              'Les frais et franchises sont des estimations selon les tableaux publiés — vérifiez toujours à l’enregistrement'
            ]
          : [
              '0–100 Departure Readiness score tracking bags, documents, liquids, and essential items',
              'Travel Wallet loyalty numbers & PNR record storage',
              'Baggage fees and allowances are estimates from published airline tables — always confirm at check-in'
            ],
      ctaLabel: isZh ? '探索出发准备度面板' : isFr ? 'Explorer l’état de préparation' : 'Explore Travel Readiness',
      screenshotSrc: '/screenshots/demo-departure-readiness.png',
      screenshotAlt: isZh
        ? 'GateReady 出发准备度总览界面：显示行程准备度综合评分、登机检查清单与航司规则'
        : isFr
          ? 'Écran GateReady État de préparation au départ affichant le score global, la liste de vérification et les règles de la compagnie'
          : 'GateReady Departure Readiness summary screen showing overall trip preparation score, checklist items, and airline rules',
      icon: ShieldCheck
    }
  ];
}

/**
 * Interactive Preview Fallback rendered cleanly only if static PNG assets
 * under /screenshots/demo-*.png have not yet been captured/mounted.
 */
const ShowcaseArchitecturalFallback: React.FC<{
  tabId: ShowcaseTabId;
  subView: 'primary' | 'secondary';
  expectedPath: string;
  lang: AppLang;
}> = ({ tabId, subView, expectedPath, lang }) => {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  return (
    <div className="w-full h-full bg-slate-950 text-slate-100 p-4 sm:p-6 flex flex-col justify-between gap-4 select-none">
      {/* Mock App Window Bar */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
          </div>
          <span className="text-[11px] font-bold text-slate-300 truncate ml-1">
            {isZh ? 'gateready.ca — 互动示例预览' : isFr ? 'gateready.ca — Aperçu interactif d’exemple' : 'gateready.ca — Interactive Sample Preview'}
          </span>
        </div>
        <span className="text-[10px] font-mono text-purple-300 bg-purple-950/80 border border-purple-700/60 px-2 py-0.5 rounded-md shrink-0">
          {isZh ? '示例数据' : isFr ? 'Données exemple' : 'Sample Data'}
        </span>
      </div>

      {/* Realistic UI Preview Body matching actual GateReady modules */}
      {tabId === 'dashboard' && (
        <div className="space-y-3 flex-1 flex flex-col justify-center">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900/90 to-indigo-900/90 border border-purple-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase tracking-wider font-black text-amber-300">
                {isZh ? '示例行程 · Air Canada AC849' : isFr ? 'Voyage exemple · Air Canada AC849' : 'Sample Trip · Air Canada AC849'}
              </div>
              <div className="text-base sm:text-lg font-black text-white mt-0.5">
                {isZh ? '里斯本夏日之旅 (YYZ → LIS)' : isFr ? 'Été à Lisbonne (YYZ → LIS)' : 'Summer in Lisbon (YYZ → LIS)'}
              </div>
              <div className="text-xs text-purple-200 flex items-center gap-2 mt-1">
                <Clock className="w-3.5 h-3.5 text-amber-300" />
                <span>{isZh ? '距离出发 14 天 · 2 位旅客' : isFr ? '14 jours avant le départ · 2 voyageurs' : '14 days until departure · 2 Travelers'}</span>
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-950/60 border border-white/15 text-right shrink-0">
              <div className="text-[10px] text-purple-200 uppercase font-bold">{isZh ? '准备度' : isFr ? 'Préparation' : 'Readiness'}</div>
              <div className="text-xl font-black text-emerald-400 tabular-nums">85/100 {isZh ? '分' : 'pts'}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Luggage className="w-4 h-4 text-purple-400" />
                  {isZh ? '硬壳托运行李箱' : isFr ? 'Valise rigide enregistrée' : 'Checked Hardcase'}
                </span>
                <span className="text-[11px] font-bold text-emerald-400 tabular-nums">42.8 / 50.0 {isFr ? 'lb' : 'lbs'}</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full w-[85.6%]" />
              </div>
              <div className="text-[11px] text-slate-400">
                {isZh ? '剩余 7.2 lb 余量 · 含 10.5 lb 空箱自重' : isFr ? '7,2 lb de marge · Tare de 10,5 lb incluse' : '7.2 lbs headroom · Includes 10.5 lb bag tare'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  {isZh ? '打包进度' : isFr ? 'Avancement' : 'Packing Progress'}
                </span>
                <span className="text-[11px] font-bold text-purple-300 tabular-nums">
                  {isZh ? '25 / 27 件物品' : isFr ? '25 / 27 articles' : '25 / 27 items'}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full w-[93%]" />
              </div>
              <div className="text-[11px] text-slate-400">
                {isZh ? 'TSA / CATSA 通过 · 已存 PNR 订座代码' : isFr ? 'TSA / ACSTA conforme · PNR Portefeuille enregistré' : 'TSA 3-1-1 / CATSA passed · Travel Wallet PNR saved'}
              </div>
            </div>
          </div>
        </div>
      )}

      {tabId === 'baggage' && subView === 'primary' && (
        <div className="space-y-3 flex-1 flex flex-col justify-center">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-black text-white">
                {isZh ? '万向轮托运箱 · Air Canada 经济舱' : isFr ? 'Valise à roulettes enregistrée · Air Canada Économique' : 'Checked Spinner · Air Canada Economy'}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold text-[11px] tabular-nums">
                44.5 / 50.0 {isFr ? 'lb' : 'lbs'} (89%)
              </span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full w-[89%]" />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>{isZh ? '10.5 lb 空箱自重' : isFr ? '10,5 lb tare à vide' : '10.5 lb Empty Tare'}</span>
              <span>{isZh ? '34.0 lb 已装物品' : isFr ? '34,0 lb articles' : '34.0 lb Packed Items'}</span>
              <span className="text-emerald-400 font-bold">{isZh ? '余量 5.5 lb' : isFr ? '5,5 lb de marge' : '5.5 lbs buffer left'}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-950/60 border border-purple-700/50 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <RefreshCw className="w-4 h-4 text-purple-300 shrink-0" />
              <div>
                <div className="font-bold text-white">
                  {isZh ? '智能分包建议（先确认后执行）' : isFr ? 'Suggestion de rééquilibrage (avec confirmation)' : 'Rebalance Suggestion (Suggest-First)'}
                </div>
                <div className="text-[11px] text-purple-200">
                  {isZh
                    ? '将徒步靴（3.5 lb）移至 2 号箱 — 未经确认绝不自动移动'
                    : isFr
                      ? 'Déplacer Bottes de randonnée (3,5 lb) vers le Sac 2 — rien ne bouge sans votre confirmation'
                      : 'Move Hiking Boots (3.5 lbs) to Bag 2 — nothing moves without confirmation'}
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-purple-600 text-white font-bold text-[11px] shrink-0">
              {isZh ? '应用 / 撤销' : isFr ? 'Appliquer / Annuler' : 'Apply / Undo'}
            </span>
          </div>
        </div>
      )}

      {tabId === 'baggage' && subView === 'secondary' && (
        <div className="space-y-3 flex-1 flex flex-col justify-center">
          <div className="text-xs font-bold text-purple-300 uppercase tracking-wider">
            {isZh ? '空箱自重（皮重）校准预设' : isFr ? 'Préréglages du poids à vide (tare)' : 'Empty Suitcase Tare Calibration Presets'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[10px] font-bold uppercase text-slate-400">{isZh ? '个人物品' : isFr ? 'Article personnel' : 'Personal Item'}</div>
              <div className="text-lg font-black text-white tabular-nums">{isFr ? '1,5–3,0 lb' : '1.5–3.0 lbs'}</div>
              <div className="text-[11px] text-slate-400">{isZh ? '座椅下方背包 / 托特包' : isFr ? 'Sac à dos / fourre-tout sous le siège' : 'Under-seat backpack / tote'}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[10px] font-bold uppercase text-purple-300">{isZh ? '随身行李箱' : isFr ? 'Valise de cabine' : 'Carry-On Roller'}</div>
              <div className="text-lg font-black text-white tabular-nums">{isFr ? '5,5–7,0 lb' : '5.5–7.0 lbs'}</div>
              <div className="text-[11px] text-slate-400">{isZh ? '软布 5.5 lb · 硬壳 7.0 lb' : isFr ? 'Tissu 5,5 lb · Coque rigide 7,0 lb' : 'Fabric 5.5 lb · Hard-shell 7.0 lb'}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-purple-500/60 space-y-1">
              <div className="text-[10px] font-bold uppercase text-amber-300">{isZh ? '托运行李箱' : isFr ? 'Valise enregistrée' : 'Checked Suitcase'}</div>
              <div className="text-lg font-black text-amber-300 tabular-nums">{isFr ? '8,5–10,5 lb' : '8.5–10.5 lbs'}</div>
              <div className="text-[11px] text-slate-300">{isZh ? '占 50 lb 额度的 21%' : isFr ? '21 % d’une franchise de 50 lb' : '21% of a 50 lb allowance'}</div>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300">
            {isZh
              ? '空箱自重会自动计入已打包物品总重，使 GateReady 的预估重量更接近机场值机柜台电子秤读数。'
              : isFr
                ? 'Le poids à vide est automatiquement ajouté au poids des articles afin que GateReady corresponde aux balances d’enregistrement à l’aéroport.'
                : 'Tare weight is automatically added to packed item totals so GateReady matches airport check-in scales.'}
          </div>
        </div>
      )}

      {tabId === 'packing' && (
        <div className="space-y-2.5 flex-1 flex flex-col justify-center text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="font-bold text-white">{isZh ? '旅行装洗发水 (3.0 fl oz / 89 mL)' : isFr ? 'Shampoing de voyage (3,0 oz liq. / 89 mL)' : 'Travel Shampoo (3.0 fl oz / 89 ml)'}</div>
                <div className="text-[11px] text-slate-400">{isZh ? '随身行李箱 · 液体分类' : isFr ? 'Valise de cabine · Catégorie Liquides' : 'Carry-On Roller · Liquids Category'}</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
              {getLiquidsPassLabel(lang)}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <div>
                <div className="font-bold text-rose-100">{isZh ? '大瓶防晒霜 (6.7 fl oz / 200 mL)' : isFr ? 'Crème solaire grand format (6,7 oz liq. / 200 mL)' : 'Full-Size Sunscreen (6.7 fl oz / 200 ml)'}</div>
                <div className="text-[11px] text-rose-300">{isZh ? '超出 3.4 oz 随身容器上限 — 规则检查标记' : isFr ? 'Dépasse la limite de 3,4 oz en cabine' : 'Exceeds 3.4 oz cabin limit — rule check'}</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-rose-500/25 text-rose-200 font-bold text-[10px] shrink-0">
              {isZh ? '移至托运' : isFr ? 'En soute' : 'Move to Checked'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Droplets className="w-4 h-4 text-sky-400 shrink-0" />
              <div>
                <div className="font-bold text-white">{isZh ? '20,000 mAh 锂电池充电宝' : isFr ? 'Batterie externe au lithium 20 000 mAh' : '20,000 mAh Lithium Power Bank'}</div>
                <div className="text-[11px] text-slate-400">{isZh ? '航司安全规定：必须置于随身行李中' : isFr ? 'Sécurité aérienne : doit rester en cabine' : 'Airline safety: Must remain in cabin luggage'}</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-200 font-bold text-[10px]">
              {isZh ? '限随身携带' : isFr ? 'Protégé en cabine' : 'Cabin Protected'}
            </span>
          </div>
        </div>
      )}

      {tabId === 'qr-tags' && (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center flex-1">
          <div className="sm:col-span-5 flex flex-col items-center justify-center p-4 rounded-2xl bg-white text-slate-900 border-2 border-purple-400 shadow-md relative overflow-hidden">
            <div className="w-24 h-24 rounded-xl border-2 border-dashed border-purple-400 bg-purple-50 flex flex-col items-center justify-center gap-1">
              <QrCode className="w-12 h-12 text-purple-900" />
              <span className="text-[9px] font-black uppercase tracking-wider text-purple-700">
                {isZh ? '示例 vCard' : isFr ? 'Exemple vCard' : 'Sample vCard'}
              </span>
            </div>
            <div className="text-[10px] font-bold text-slate-600 mt-2 text-center">
              {isZh ? 'Free：水印预览 · Silver+：高清完整打印' : isFr ? 'Free : Aperçu filigrané · Silver+ : Impression complète' : 'Free: Watermarked Preview · Silver+: Full Print'}
            </div>
          </div>

          <div className="sm:col-span-7 space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[10px] font-black uppercase text-amber-300">{isZh ? '示例行李牌数据' : isFr ? 'Exemple de fiche QR' : 'Example Tag Payload'}</div>
              <div className="font-bold text-white">{isZh ? '箱主：示例旅客' : isFr ? 'Propriétaire : Exemple Voyageur' : 'Owner: Traveler Example'}</div>
              <div className="text-slate-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isZh ? '直接联系：+1 (555) 019-2834（示例）' : isFr ? 'Contact direct : +1 (555) 019-2834 (Exemple)' : 'Direct Contact: +1 (555) 019-2834 (Placeholder)'}</span>
              </div>
              <div className="text-slate-300 flex items-center gap-1.5">
                <Plane className="w-3.5 h-3.5 text-purple-400" />
                <span>{isZh ? '行李：哑光黑万向箱 · 航班 AC849' : isFr ? 'Bagage : Valise noire · Vol AC849' : 'Bag: Matte Black Spinner · Flight AC849'}</span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-700/50 text-[11px] text-emerald-200 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{isZh ? '为保护旅客隐私安全，刻意不包含家庭详细住址。' : isFr ? 'Adresse civique omise volontairement pour votre confidentialité.' : 'Home street address intentionally omitted for traveler privacy.'}</span>
            </div>
          </div>
        </div>
      )}

      {tabId === 'readiness' && subView === 'primary' && (
        <div className="space-y-3 flex-1 flex flex-col justify-center text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[10px] uppercase font-bold text-slate-400">{isZh ? '行李合规性' : isFr ? 'Conformité bagages' : 'Bag Compliance'}</div>
              <div className="font-black text-emerald-400">{isZh ? '所有行李均未超出航司上限' : isFr ? 'Tous les bagages sous les limites' : 'All Bags Under Carrier Caps'}</div>
              <div className="text-[11px] text-slate-400">{isZh ? `依据 ${ACTIVE_AIRLINE_COUNT} 家在营航司费率表（+${ARCHIVED_AIRLINE_COUNT} 归档）测算` : isFr ? `Estimations selon ${ACTIVE_AIRLINE_COUNT} barèmes actifs (+${ARCHIVED_AIRLINE_COUNT} archivé)` : `Estimates from ${ACTIVE_AIRLINE_COUNT} active airline tables (+${ARCHIVED_AIRLINE_COUNT} archived)`}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[10px] uppercase font-bold text-slate-400">{isZh ? '旅行证件与证件夹' : isFr ? 'Documents et portefeuille' : 'Travel Documents & Wallet'}</div>
              <div className="font-black text-white">{isZh ? '护照 6 个月以上有效 · PNR 已保存' : isFr ? 'Passeport valide 6 mois · PNR sauvé' : 'Passport 6-Mo Valid · PNR Saved'}</div>
              <div className="text-[11px] text-slate-400">{isZh ? '出入境要求与常旅客会员卡已集中归档' : isFr ? 'Exigences d’entrée et cartes de fidélité organisées' : 'Entry reference & loyalty IDs organized'}</div>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <span className="text-slate-300">{isZh ? '可打印打包清单与登机前核查表' : isFr ? 'Liste d’articles imprimable et bilan d’embarquement' : 'Printable Packing Manifest & Gate Checklist'}</span>
            <span className="px-2.5 py-1 rounded-md bg-purple-600 text-white font-bold text-[10px]">
              {isZh ? '准备就绪' : isFr ? 'Prêt pour le départ' : 'Ready for Departure'}
            </span>
          </div>
        </div>
      )}

      {/* Honest Screenshot Slot Caption */}
      <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 text-[10px] text-slate-400">
        <span>{isZh ? '功能界面交互预览' : isFr ? 'Aperçu interactif des fonctionnalités' : 'Interactive feature preview'}</span>
        <span className="font-mono text-slate-500 truncate">{isZh ? `资源路径：${expectedPath}` : isFr ? `Fichier : ${expectedPath}` : `Asset path: ${expectedPath}`}</span>
      </div>
    </div>
  );
};

export const ProductShowcase: React.FC<ProductShowcaseProps> = ({
  onStartTrip,
  onExploreBaggage,
  onExplorePacking,
  onOpenPricing,
  isStandaloneDemoPage = false
}) => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const features = getShowcaseFeatures(lang);
  const [activeTab, setActiveTab] = useState<ShowcaseTabId>('dashboard');
  const [subView, setSubView] = useState<'primary' | 'secondary'>('primary');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeFeature = features.find((f) => f.id === activeTab) || features[0];

  const handleSelectTab = (id: ShowcaseTabId) => {
    setActiveTab(id);
    setSubView('primary');
    trackEvent('product_showcase_tab_selected', { tab: id });
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % features.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + features.length) % features.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = features.length - 1;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      const target = features[nextIndex];
      handleSelectTab(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const handleFeatureCta = () => {
    trackEvent('product_showcase_cta_click', { tab: activeFeature.id, label: activeFeature.ctaLabel });
    switch (activeFeature.id) {
      case 'dashboard':
        onStartTrip();
        break;
      case 'baggage':
        if (onExploreBaggage) {
          onExploreBaggage();
        } else {
          const el = document.getElementById('interactive-trip-preview');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
          else window.location.href = lPath('/baggage-fee-calculator');
        }
        break;
      case 'packing':
        if (onExplorePacking) {
          onExplorePacking();
        } else {
          onStartTrip();
        }
        break;
      case 'qr-tags':
        if (onOpenPricing) {
          onOpenPricing();
        } else {
          window.location.href = lPath('/pricing');
        }
        break;
      case 'readiness':
        if (isStandaloneDemoPage) {
          window.location.href = lPath('/how-it-works');
        } else {
          onStartTrip();
        }
        break;
    }
  };

  const currentImageSrc =
    subView === 'secondary' && activeFeature.secondaryScreenshotSrc
      ? activeFeature.secondaryScreenshotSrc
      : activeFeature.screenshotSrc;
  const currentImageAlt =
    subView === 'secondary' && activeFeature.secondaryScreenshotAlt
      ? activeFeature.secondaryScreenshotAlt
      : activeFeature.screenshotAlt;

  const isImageMissing = !!failedImages[currentImageSrc];
  const isImageLoaded = !!loadedImages[currentImageSrc];

  const handleImageError = (src: string) => {
    setFailedImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  const handleImageLoad = (src: string) => {
    setLoadedImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  const ActiveIcon = activeFeature.icon;

  return (
    <section
      id="product-demo-showcase"
      aria-labelledby="product-demo-heading"
      className="w-full max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-10 sm:py-14"
    >
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/80 dark:border-purple-900/60 shadow-xl overflow-hidden">
        {/* Section Header */}
        <div className="px-5 sm:px-8 pt-7 sm:pt-9 pb-6 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-b from-purple-50/70 via-white to-white dark:from-purple-950/30 dark:via-slate-900 dark:to-slate-900">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>
                  {isZh
                    ? '交互式产品导览 · 免费开放体验'
                    : isFr
                      ? 'Visite guidée interactive · Accès libre'
                      : 'Interactive Product Walkthrough · Open Access'}
                </span>
              </div>
              <h2
                id="product-demo-heading"
                className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight"
              >
                {isZh
                  ? '注册前先一睹 GateReady 核心工作台界面'
                  : isFr
                    ? 'Découvrez l’intérieur de GateReady avant de vous inscrire'
                    : 'See GateReady Inside Before You Sign Up'}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {isZh
                  ? '抢先体验真实行程总控面板、含空箱自重扣除的重量刻度、美国 TSA 3-1-1 与加拿大 CATSA 液体审查、防丢二维码行李牌以及出发准备度面板 — 无需账户或付费订阅。'
                  : isFr
                    ? 'Explorez le véritable tableau de bord de voyage, les jauges de poids avec déduction de la tare, la vérification des liquides TSA 3-1-1 / ACSTA, les étiquettes QR d’urgence et l’écran de préparation — sans compte ni abonnement requis.'
                    : 'Explore the actual travel dashboard, tare-deducted bag weight meters, US TSA 3-1-1 & Canadian CATSA checklist audit, emergency QR bag tags, and departure readiness screen — no account or subscription required.'}
              </p>
            </div>

            {!isStandaloneDemoPage && (
              <a
                href={lPath('/demo')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-white underline decoration-dotted shrink-0"
              >
                <span>{isZh ? '打开全屏演示页面' : isFr ? 'Ouvrir la page démo plein écran' : 'Open full-screen demo page'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Interactive 5-Tab Bar (Keyboard accessible + horizontally scrollable on mobile) */}
          <div
            role="tablist"
            aria-label={isZh ? 'GateReady 产品功能演示视图' : isFr ? 'Vues de démonstration GateReady' : 'GateReady product demonstration views'}
            className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              const isSelected = activeTab === feature.id;
              return (
                <button
                  key={feature.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={`showcase-tab-${feature.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`showcase-panel-${feature.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => handleSelectTab(feature.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 transition-all motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                    isSelected
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25 border border-purple-500'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{feature.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Demonstration Panel */}
        <div
          id={`showcase-panel-${activeFeature.id}`}
          role="tabpanel"
          aria-labelledby={`showcase-tab-${activeFeature.id}`}
          className="p-5 sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left / Copy & Action Column */}
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-xs font-bold">
                <ActiveIcon className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>{activeFeature.badge}</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                {activeFeature.headline}
              </h3>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeFeature.summary}
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {activeFeature.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {activeFeature.id === 'qr-tags' && (
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
                  <Crown className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    {isZh ? (
                      <>
                        <strong>方案权限说明：</strong>Free 免费版可预览带水印的二维码标签。Silver（CA$1.99/月）、Gold（CA$3.99/月）与 Platinum（CA$4.99/月）均解锁高清无水印可打印标签 — 注册即赠的 7 天 Platinum 试用期内也可免费使用。
                      </>
                    ) : isFr ? (
                      <>
                        <strong>Accès aux forfaits :</strong> Les comptes gratuits peuvent prévisualiser les étiquettes QR avec filigrane. Silver (1,99 $ CA/mois), Gold (3,99 $ CA/mois) et Platinum (4,99 $ CA/mois) débloquent l’impression haute résolution sans filigrane — également inclus dans l’essai gratuit Platinum de 7 jours.
                      </>
                    ) : (
                      <>
                        <strong>Plan access:</strong> Free accounts can preview watermarked QR tags. Silver (CA$1.99/mo), Gold (CA$3.99/mo), and Platinum (CA$4.99/mo) unlock unwatermarked high-resolution printable tags — also included in the 7-day free Platinum trial.
                      </>
                    )}
                  </span>
                </div>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleFeatureCta}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-98 text-white font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow-md shadow-purple-600/25 transition-all motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                >
                  <span>{activeFeature.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right / Visual Screenshot Frame Column */}
            <div className="lg:col-span-7 space-y-3">
              {/* Sub-view switcher when feature has two verified app screens (e.g. Weight Meters + Tare) */}
              {activeFeature.secondaryScreenshotSrc && (
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSubView('primary')}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      subView === 'primary'
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {activeFeature.primaryLabel || (isZh ? '主视图' : isFr ? 'Vue principale' : 'Primary View')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubView('secondary')}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      subView === 'secondary'
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {activeFeature.secondaryLabel || (isZh ? '详细视图' : isFr ? 'Vue détaillée' : 'Detail View')}
                  </button>
                </div>
              )}

              <figure className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-950 shadow-lg overflow-hidden">
                <div className="aspect-[16/10] w-full relative overflow-hidden">
                  {!isImageMissing ? (
                    <>
                      {!isImageLoaded && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-slate-900 animate-pulse flex items-center justify-center text-xs font-semibold text-slate-400"
                        >
                          {isZh
                            ? `正在加载“${activeFeature.tabLabel}”预览…`
                            : isFr
                              ? `Chargement de l’aperçu ${activeFeature.tabLabel}…`
                              : `Loading ${activeFeature.tabLabel} preview…`}
                        </div>
                      )}
                      <img
                        src={currentImageSrc}
                        alt={currentImageAlt}
                        width={1366}
                        height={880}
                        decoding="async"
                        loading={activeTab === 'dashboard' && subView === 'primary' ? 'eager' : 'lazy'}
                        onLoad={() => handleImageLoad(currentImageSrc)}
                        onError={() => handleImageError(currentImageSrc)}
                        className={`w-full h-full object-contain bg-slate-950 transition-opacity duration-200 ${
                          isImageLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    </>
                  ) : (
                    <ShowcaseArchitecturalFallback
                      tabId={activeFeature.id}
                      subView={subView}
                      expectedPath={currentImageSrc}
                      lang={lang}
                    />
                  )}
                </div>
                <figcaption className="px-4 py-2.5 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-300 flex items-center justify-between gap-2 flex-wrap">
                  <span>{currentImageAlt}</span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {activeFeature.tabLabel}
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Thumbnail / Screen Selector Strip covering all 6 product screens */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              {isZh ? '浏览全部 6 个核心产品界面' : isFr ? 'Explorer les 6 écrans du produit' : 'Explore All 6 Product Screens'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { label: isZh ? '总览工作台' : isFr ? 'Tableau de bord' : 'Dashboard', tab: 'dashboard' as ShowcaseTabId, sub: 'primary' as const, path: '/screenshots/demo-dashboard.png' },
                { label: isZh ? '重量刻度' : isFr ? 'Jauges de poids' : 'Weight Meters', tab: 'baggage' as ShowcaseTabId, sub: 'primary' as const, path: '/screenshots/demo-weight-meters.png' },
                { label: isZh ? '空箱自重' : isFr ? 'Poids à vide' : 'Tare Weight', tab: 'baggage' as ShowcaseTabId, sub: 'secondary' as const, path: '/screenshots/demo-tare-weight.png' },
                { label: isZh ? '打包清单' : isFr ? 'Liste bagages' : 'Packing List', tab: 'packing' as ShowcaseTabId, sub: 'primary' as const, path: '/screenshots/demo-packing-checklist.png' },
                { label: isZh ? '防丢二维码' : isFr ? 'Étiquette QR' : 'QR Bag Tag', tab: 'qr-tags' as ShowcaseTabId, sub: 'primary' as const, path: '/screenshots/demo-qr-tag.png' },
                { label: isZh ? '准备度' : isFr ? 'Préparation' : 'Readiness', tab: 'readiness' as ShowcaseTabId, sub: 'primary' as const, path: '/screenshots/demo-departure-readiness.png' }
              ].map((screen) => {
                const isSelected = activeTab === screen.tab && subView === screen.sub;
                return (
                  <button
                    key={screen.path}
                    type="button"
                    onClick={() => {
                      setActiveTab(screen.tab);
                      setSubView(screen.sub);
                    }}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-all motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                      isSelected
                        ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 text-purple-900 dark:text-purple-100 shadow-2xs'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-purple-300 dark:hover:border-purple-700'
                    }`}
                  >
                    <div className="text-xs font-bold truncate">{screen.label}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-mono">
                      {screen.path.replace('/screenshots/', '')}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Global Showcase Conversion Bar */}
        <div className="px-5 sm:px-8 py-5 bg-slate-50 dark:bg-slate-950/70 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left space-y-0.5">
            <div className="text-sm font-black text-slate-900 dark:text-white">
              {isZh ? '准备好在下一趟旅程中试用 GateReady 了吗？' : isFr ? 'Prêt à essayer GateReady pour votre prochain voyage ?' : 'Ready to try GateReady on your upcoming trip?'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isZh
                ? '100% 免费起步，可管理 1 个进行中行程与 2 件行李，无需信用卡或付费订阅。'
                : isFr
                  ? 'Commencez 100 % gratuitement avec 1 voyage actif et 2 bagages. Aucune carte requise.'
                  : 'Start 100% free with 1 active trip & 2 bags. No credit card or subscription required.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                trackEvent('showcase_global_cta_start_trip');
                onStartTrip();
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow-md shadow-purple-600/25 cursor-pointer transition-all motion-reduce:transition-none"
            >
              <Plane className="w-4 h-4" />
              <span>{isZh ? '免费开启您的行程' : isFr ? 'Commencer votre voyage gratuit' : 'Start Your Free Trip'}</span>
            </button>

            {onOpenPricing ? (
              <button
                type="button"
                onClick={() => {
                  trackEvent('showcase_global_cta_pricing');
                  onOpenPricing();
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>{isZh ? '查看方案与价格' : isFr ? 'Voir les forfaits et tarifs' : 'View Plans & Pricing'}</span>
              </button>
            ) : (
              <a
                href={lPath('/pricing')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
              >
                <span>{isZh ? '查看方案与价格' : isFr ? 'Voir les forfaits et tarifs' : 'View Plans & Pricing'}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
