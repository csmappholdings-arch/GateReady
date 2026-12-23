import React, { useState } from 'react';
import { 
  Scale, 
  Droplets, 
  Clock, 
  Sparkles, 
  Check, 
  AlertTriangle, 
  Luggage, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  Plane,
  ChevronDown,
  Cloud,
  FileText,
  Users,
  Wallet,
  Calculator,
  QrCode,
  CheckCircle2,
  Lock,
  ExternalLink,
  ChevronRight,
  Shield,
  HelpCircle,
  RefreshCw,
  X,
  Briefcase,
  Shirt,
  CalendarDays,
  GitCompare,
  Globe
} from 'lucide-react';
import { getLiquidsPassLabel } from '../constants/uiLabels';
import { trackEvent, trackEventOnce } from '../utils/analytics';
import {
  PLAN_DEFINITIONS,
  TRIAL_CTA_LABEL,
  TRIAL_DROP_NOTE,
  TRIAL_TERMS_EXACT,
  FEE_MATH_STATEMENT
} from '../data/planEntitlements';
import { SEARCH_STRENGTHENED_GUIDE_LINKS } from '../data/airlineGuideSections';
import { useLanguage } from '../i18n/LanguageContext';
import { getPlanDefinitionsForLang } from '../i18n/appFr';
import {
  TRIAL_CTA_LABEL_FR,
  TRIAL_DROP_NOTE_FR,
  TRIAL_TERMS_EXACT_FR,
  FEE_MATH_STATEMENT_FR
} from '../i18n/faqFr';
import {
  TRIAL_CTA_LABEL_ZH,
  TRIAL_DROP_NOTE_ZH,
  TRIAL_TERMS_EXACT_ZH,
  FEE_MATH_STATEMENT_ZH
} from '../i18n/faqZh';
import { SEARCH_STRENGTHENED_GUIDE_LINKS_FR } from '../i18n/airlinesFr';
import { SEARCH_STRENGTHENED_GUIDE_LINKS_ZH } from '../i18n/airlinesZh';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES
} from '../data/airlineGuidesData';
import { useAuth } from '../context/AuthContext';

interface LandingHeroProps {
  onOpenAddTrip: () => void;
  onLoadDemo: () => void;
  onOpenPricing: () => void;
  onOpenAirlineGuides?: () => void;
  onOpenAccountSync?: (mode?: 'signin' | 'signup') => void;
  onExploreTools?: () => void;
  hasCreatedTrips?: boolean;
  isPro?: boolean;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onOpenAddTrip,
  onLoadDemo,
  onOpenPricing,
  onOpenAirlineGuides,
  onOpenAccountSync,
  onExploreTools,
  hasCreatedTrips = false,
  isPro = false
}) => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const { user } = useAuth();
  const planDefs = getPlanDefinitionsForLang(lang);
  const guideLinks = isZh ? SEARCH_STRENGTHENED_GUIDE_LINKS_ZH : isFr ? SEARCH_STRENGTHENED_GUIDE_LINKS_FR : SEARCH_STRENGTHENED_GUIDE_LINKS;
  const trialTermsExact = isZh ? TRIAL_TERMS_EXACT_ZH : isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;
  const trialCtaLabel = isZh ? TRIAL_CTA_LABEL_ZH : isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const trialDropNote = isZh ? TRIAL_DROP_NOTE_ZH : isFr ? TRIAL_DROP_NOTE_FR : TRIAL_DROP_NOTE;
  const feeMathStatement = isZh ? FEE_MATH_STATEMENT_ZH : isFr ? FEE_MATH_STATEMENT_FR : FEE_MATH_STATEMENT;

  const [activeDemoTab, setActiveDemoTab] = useState<'dashboard' | 'meters' | 'tare' | 'checklist' | 'readiness'>('dashboard');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [isReasonsSectionOpen, setIsReasonsSectionOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [announcementDismissed, setAnnouncementDismissed] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem('gateready_onebag_banner_dismissed_v1') === 'true';
    } catch {
      return false;
    }
  });

  const dismissAnnouncement = () => {
    setAnnouncementDismissed(true);
    try {
      localStorage.setItem('gateready_onebag_banner_dismissed_v1', 'true');
    } catch {}
  };

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePrimaryClick = () => {
    trackEvent('primary_cta_click', { location: 'hero_primary' });
    onOpenAddTrip();
  };

  const handleSecondaryClick = () => {
    trackEvent('secondary_cta_click', { location: 'hero_secondary' });
    if (onExploreTools) {
      onExploreTools();
    } else {
      const el = document.getElementById('travel-tools-index');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.location.href = lPath('/one-bag-every-airline/');
      }
    }
  };

  const faqs = isZh
    ? [
        {
          q: 'GateReady 真的可以免费使用吗？',
          a: `是的！GateReady 提供永久免费的 Free Starter 方案。您无需绑定信用卡即可创建 1 个进行中行程、规划最多 2 件行李、查询 ${ACTIVE_AIRLINE_COUNT} 家现役航司（外加 ${ARCHIVED_AIRLINE_COUNT} 份归档参考指南）的行李额度、核查美国 TSA 3-1-1 与加拿大 CATSA 液体规则，并在所有个人设备间安全启用云端同步。`
        },
        {
          q: '7 天 Platinum 试用包含哪些权益？',
          a: `${TRIAL_TERMS_EXACT_ZH} 试用期间可零额外费用体验不限数量行李规划、空箱自重（皮重）扣除、多成员家庭协作打包、PDF 清单导出及防丢二维码标签。`
        },
        {
          q: 'Free 免费版支持云端同步吗？',
          a: '支持的！云端同步完全免费开放，适用于所有方案（Free、Silver、Gold、Platinum）。只要在手机、平板或电脑上登录账号，您的行程、行李箱设置与打包清单即可安全跨设备同步。'
        },
        {
          q: '扣除空箱自重（皮重）如何帮我省钱？',
          a: '只称装好的衣物而不计入空箱自重（皮重），往往会漏算随身箱的 5.5–7.0 lb 与托运箱的 8.5–10.5 lb（个人物品包为 1.5–3.0 lb）。面对严格的 50 lb（23 kg）限重，一只 10.5 lb 的硬壳托运箱在装入任何物品前就占用了 21% 的行李额度！GateReady 会扣除行李箱空重，在出发去机场前提供贴近柜台电子秤的毛重估算。'
        },
        {
          q: '你们的航司行李数据更新及时吗？',
          a: `我们的数据库涵盖北美、欧洲、亚洲、拉美与非洲 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司（外加 ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南，共 ${TOTAL_AIRLINE_POLICY_ENTRIES} 份条目），包括 Air Canada、WestJet、Porter、Delta、United、American、British Airways 和 Lufthansa，均依航司官方公布费率逐票价类型核对行李额度。`
        },
        {
          q: '我可以随时取消或调整订阅方案吗？',
          a: '可以。您随时可以通过 账户菜单 → 管理订阅（Stripe 账单管理门户）、Stripe 电子邮件收据或发送邮件至 csmappholdings@gmail.com 升级、降级或取消订阅。所有付费方案均由 Stripe 安全扣款，并提供 14 天无理由退款保证。'
        }
      ]
    : isFr
    ? [
        {
          q: 'GateReady est-il vraiment gratuit ?',
          a: `Oui ! GateReady propose un forfait Free 100 % gratuit pour toujours. Vous pouvez créer 1 voyage actif, suivre jusqu’à 2 bagages, consulter les limites de ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée), vérifier les liquides TSA 3-1-1 / ACSTA et synchroniser vos données sur vos appareils sans carte de crédit.`
        },
        {
          q: 'Qu’est-ce qui est inclus dans l’essai Platinum de 7 jours ?',
          a: `${TRIAL_TERMS_EXACT_FR} Vous pouvez ainsi tester les bagages illimités, la déduction du poids à vide (tare), la coordination familiale multivoyageurs, l’exportation PDF et les étiquettes de récupération QR d’urgence sans frais cachés.`
        },
        {
          q: 'La synchronisation infonuagique fonctionne-t-elle avec le forfait Free ?',
          a: 'Oui ! La synchronisation infonuagique est offerte sur tous les forfaits (Free, Silver, Gold, Platinum). Lorsque vous vous connectez sur téléphone, tablette ou ordinateur, vos voyages, valises et listes se synchronisent en toute sécurité.'
        },
        {
          q: 'Comment la déduction du poids à vide (tare) aide-t-elle à économiser ?',
          a: 'Peser des bagages sans tenir compte du poids à vide de la valise fait oublier 5,5 à 7,0 lb en cabine et 8,5 à 10,5 lb en soute (1,5 à 3,0 lb pour un article personnel). Sur une limite stricte de 50 lb (23 kg), une valise rigide de 10,5 lb occupe déjà 21 % de votre franchise avant d’y ranger quoi que ce soit ! GateReady intègre la tare afin que vous obteniez une estimation réaliste avant l’aéroport.'
        },
        {
          q: 'Vos données de bagages aériens sont-elles à jour ?',
          a: `Notre base couvre ${ACTIVE_AIRLINE_COUNT} transporteurs actifs (+${ARCHIVED_AIRLINE_COUNT} fiche historique archivée, soit ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches) en Amérique du Nord, en Europe, en Asie, en Amérique latine et en Afrique (Air Canada, WestJet, Porter, Delta, United, American, British Airways, Lufthansa, etc.) avec des franchises vérifiées selon les tarifs publiés.`
        },
        {
          q: 'Puis-je annuler ou modifier mon abonnement en tout temps ?',
          a: 'Oui, vous pouvez changer de forfait ou annuler en tout temps depuis le menu Compte → Gérer l’abonnement (portail de facturation Stripe), votre reçu courriel Stripe ou en écrivant à csmappholdings@gmail.com. Les abonnements payants sont traités de façon sécurisée par Stripe et couverts par une garantie de remboursement de 14 jours.'
        }
      ]
    : [
        {
          q: 'Is GateReady really free to use?',
          a: `Yes! GateReady offers a 100% free starter plan forever. You can create 1 active trip, track up to 2 bags, look up baggage limits across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide), run US TSA 3-1-1 & Canadian CATSA liquids audits, and sync your data securely across all your personal devices with no credit card required.`
        },
        {
          q: 'What is included in the 7-day Platinum trial?',
          a: `${TRIAL_TERMS_EXACT} This lets you test unlimited bags, suitcase tare weight deduction, multi-traveler family coordination, PDF export manifests, and emergency QR luggage tags with zero surprise charges.`
        },
        {
          q: 'Does cloud sync work on the Free plan?',
          a: 'Yes! Cloud sync is completely un-gated and works across every tier (Free, Silver, Gold, Platinum). When you sign in on your phone, tablet, or laptop, your trips, suitcases, and packing checklists sync securely across your devices.'
        },
        {
          q: 'How does empty suitcase tare deduction save money?',
          a: 'Weighing packed bags without deducting empty suitcase weight overlooks 5.5–7.0 lbs for carry-ons and 8.5–10.5 lbs for checked bags (1.5–3.0 lbs for personal items). On a strict 50 lb (23 kg) airline limit, a 10.5 lb hard-shell checked bag consumes 21% of your allowance before anything goes in! GateReady subtracts your bag’s empty tare weight so you see an accurate gross estimate before the airport.'
        },
        {
          q: 'How current is your airline baggage information?',
          a: `Our airline rule database covers ${ACTIVE_AIRLINE_COUNT} active carriers (+${ARCHIVED_AIRLINE_COUNT} archived historical entry, ${TOTAL_AIRLINE_POLICY_ENTRIES} total) across North America, Europe, Asia, Latin America, and Africa (including Air Canada, WestJet, Porter, Delta, United, American, British Airways, and Lufthansa) with verified fare family allowances audited against published airline tariffs.`
        },
        {
          q: 'Can I cancel or upgrade my subscription anytime?',
          a: 'Yes, you can upgrade, downgrade, or cancel anytime from your Account menu → Manage subscription (Stripe Billing Portal), your Stripe email receipt, or by emailing csmappholdings@gmail.com. Paid subscriptions are processed securely by Stripe and backed by an unconditional 14-day money-back guarantee.'
        }
      ];

  return (
    <div className="relative w-full flex flex-col items-center">
      
      {/* Dismissible One Bag Launch Announcement Strip (non-popup) */}
      {!announcementDismissed && (
        <div className="w-full bg-purple-50 dark:bg-purple-950/50 border-b border-purple-200 dark:border-purple-800/70 px-4 py-2.5">
          <div className="max-w-[1550px] mx-auto flex items-center justify-between gap-3 text-xs">
            <a
              href={lPath('/one-bag-every-airline/')}
              className="flex items-center gap-2 text-slate-900 dark:text-slate-100 hover:text-purple-700 dark:hover:text-purple-300 font-bold min-w-0 flex-1"
            >
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300 shrink-0">
                {isZh ? '新功能' : isFr ? 'Nouveau' : 'New'}
              </span>
              <span className="truncate">
                {isZh
                  ? `一包测全球航司：输入一次尺寸与重量，测遍 ${ACTIVE_AIRLINE_COUNT} 家在营 + ${ARCHIVED_AIRLINE_COUNT} 份归档航司`
                  : isFr
                    ? `Un sac, toutes les compagnies : testez votre bagage sur ${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée`
                    : `One Bag, Every Airline — check your bag against ${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airlines`}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-purple-700 dark:text-purple-300 shrink-0 hidden sm:inline" />
            </a>
            <button
              type="button"
              onClick={dismissAnnouncement}
              aria-label={isZh ? '关闭提示' : isFr ? 'Fermer la bannière' : 'Dismiss announcement'}
              className="w-8 h-8 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/50 text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= SECTION 1: HERO SECTION (THREE PILLARS) ================= */}
      <section className="relative w-full pt-8 pb-10 sm:pt-12 sm:pb-14 px-4 sm:px-6 lg:px-8 xl:px-12 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="w-full max-w-[1400px] mx-auto text-center space-y-6 sm:space-y-7">

          {/* Main Headline & Supporting Outcome Copy */}
          <div className="space-y-3.5 w-full max-w-4xl mx-auto">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.08]">
              {isZh
                ? '行李能带吗？要填哪些表？现金还是刷卡？'
                : isFr
                  ? 'Votre sac passe-t-il ? Quels formulaires ? Carte ou comptant ?'
                  : 'Will your bag fit? What forms do you need? Cash or card?'}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
              {isZh
                ? `出发前一站式核对 ${ACTIVE_AIRLINE_COUNT} 家在营 + ${ARCHIVED_AIRLINE_COUNT} 份归档航司行李标准、官方入境申报表与 ${CASH_OR_CARD_COUNTRY_COUNT} 国支付指南。`
                : isFr
                  ? `Vérifiez en un seul endroit les règles bagages de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+ ${ARCHIVED_AIRLINE_COUNT} archivée), les formulaires officiels d’entrée et ${CASH_OR_CARD_COUNTRY_COUNT} guides paiement.`
                  : `Check ${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airlines, official entry forms, and ${CASH_OR_CARD_COUNTRY_COUNT} country cash-or-card guides — all before you leave home.`}
            </p>
          </div>

          {/* Primary and Secondary Call to Action Buttons */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 flex-wrap max-w-3xl mx-auto">
              <a
                href={lPath('/one-bag-every-airline/')}
                onClick={() => trackEvent('primary_cta_click', { location: 'hero_one_bag' })}
                className="w-full sm:w-auto h-12 px-7 rounded-xl bg-purple-700 hover:bg-purple-800 active:scale-98 text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <Luggage className="w-4 h-4 shrink-0" />
                <span>{isZh ? '测遍 75 家航司行李' : isFr ? 'Tester mon sac (75 compagnies)' : 'Check Your Bag Against 75 Airlines'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>

              <button
                type="button"
                onClick={handlePrimaryClick}
                className="w-full sm:w-auto h-12 px-6 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>{isZh ? '创建您的行程' : isFr ? 'Créer votre voyage' : 'Plan My Trip'}</span>
              </button>

              <button
                type="button"
                onClick={handleSecondaryClick}
                className="w-full sm:w-auto h-12 px-5 rounded-xl text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 font-bold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <span>{isZh ? '探索出行工具' : isFr ? 'Explorer les outils voyage' : 'Explore Travel Tools'}</span>
              </button>
            </div>
          </div>

          {/* 3 PILLAR FEATURED CARDS (Above / near fold) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left pt-2">
            {/* Pillar 1: Baggage Checks (One Bag launch card) */}
            <a
              href={lPath('/one-bag-every-airline/')}
              className="group p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-300 dark:border-purple-700 hover:border-purple-500 transition-colors flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-purple-700 text-white flex items-center justify-center shrink-0">
                    <Luggage className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300">
                    {isZh ? '新功能 · 行李核查' : isFr ? 'Nouveau · Bagages' : 'New · Baggage checks'}
                  </span>
                </div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  {isZh
                    ? '一次核对全部 75 家航司'
                    : isFr
                      ? 'Vérifiez votre sac sur 75 compagnies'
                      : 'Check Your Bag Against 75 Airlines'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? '选择行李类型（个人物品、登机箱或托运箱），输入尺寸重量，立即查看哪些航司符合标准、超标多少与官方依据。'
                    : isFr
                      ? 'Choisissez un type de bagage — article personnel, cabine ou soute — entrez sa taille et voyez où il passe.'
                      : 'Pick a bag type — personal item, carry-on, or checked — enter its size, see where it fits.'}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-700 dark:text-purple-300 pt-2 border-t border-purple-200/70 dark:border-purple-800/60">
                <span>{isZh ? `${ACTIVE_AIRLINE_COUNT} 在营 + ${ARCHIVED_AIRLINE_COUNT} 归档` : isFr ? `${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée` : `${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived`}</span>
                <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  {isZh ? '立即检测' : isFr ? 'Tester' : 'Open checker'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </a>

            {/* Pillar 2: Customs & Entry Checks */}
            <a
              href={lPath('/entry-requirements/')}
              className="group p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-400 transition-colors flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isZh ? '入境与海关' : isFr ? 'Entrée et douanes' : 'Customs & entry'}
                  </span>
                </div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  {isZh
                    ? '入境申报表与护照核查'
                    : isFr
                      ? 'Formulaires d’entrée et passeport'
                      : 'Entry Forms & Passport Check'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? '查询目的地必办在线申报表（如 TWAC、TDAC、MDAC、ESTA），查看开放申报时间并直达政府官方网站。'
                    : isFr
                      ? 'Repérez les formulaires officiels requis avant l’arrivée (TWAC, TDAC, MDAC, ESTA) avec liens gouvernementaux directs.'
                      : 'See required arrival cards and travel authorisations (TWAC, TDAC, MDAC, ESTA) with direct links to official government portals.'}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-700 dark:text-purple-300 pt-2 border-t border-slate-200 dark:border-slate-800">
                <span>{isZh ? '纯官方链接直达' : isFr ? 'Liens officiels directs' : 'Official gov links only'}</span>
                <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  {isZh ? '查看要求' : isFr ? 'Vérifier' : 'Check entry'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </a>

            {/* Pillar 3: Cash or No Cash */}
            <a
              href={lPath('/cash-or-card/')}
              className="group p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-400 transition-colors flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isZh ? '当地支付' : isFr ? 'Paiements' : 'Cash or no cash'}
                  </span>
                </div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  {isZh
                    ? `现金还是刷卡（${CASH_OR_CARD_COUNTRY_COUNT} 国）`
                    : isFr
                      ? `Argent comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)`
                      : `Cash-or-Card Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? '落地前掌握当地刷卡接受度、日常现金建议、小费文化与 ATM 动态货币转换 (DCC) 避坑要点。'
                    : isFr
                      ? 'Acceptation des cartes, comptant quotidien conseillé, pourboires et pièges DCC avant d’atterrir.'
                      : 'Know card acceptance, daily cash to carry, tipping norms, and dynamic currency conversion tips before landing.'}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-700 dark:text-purple-300 pt-2 border-t border-slate-200 dark:border-slate-800">
                <span>{isZh ? `覆盖 ${CASH_OR_CARD_COUNTRY_COUNT} 个国家/地区` : isFr ? `${CASH_OR_CARD_COUNTRY_COUNT} pays couverts` : `${CASH_OR_CARD_COUNTRY_COUNT} destinations`}</span>
                <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  {isZh ? '查看指南' : isFr ? 'Explorer' : 'Browse guides'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </a>
          </div>

          {/* Secondary Connecting Layer: Trip Planning */}
          <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              <Globe className="w-4 h-4 text-purple-700 dark:text-purple-300 shrink-0" />
              <span>
                <strong className="text-slate-900 dark:text-white">
                  {isZh ? '行程规划串联一切：' : isFr ? 'Planification de voyage : ' : 'Trip planning ties it together: '}
                </strong>
                {isZh
                  ? '行李能不能带、入境要填什么、箱里已装什么，全部一站式管理。'
                  : isFr
                    ? 'tout sur un seul site : gabarit des bagages, formalités requises et liste emballée.'
                    : 'everything in one site — does it fit, what you need, what you packed.'}
              </span>
            </div>
            <button
              type="button"
              onClick={handlePrimaryClick}
              className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
            >
              <span>{isZh ? '开始创建行程' : isFr ? 'Créer un voyage' : 'Start a trip free'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ================= FREE TRAVEL TOOLS — NO ACCOUNT REQUIRED (#travel-tools-index) ================= */}
      <section
        id="travel-tools-index"
        className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-8 space-y-5 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1 max-w-3xl">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isZh
                ? '免费出行工具 — 无需注册账户'
                : isFr
                  ? 'Outils de voyage gratuits — sans compte requis'
                  : 'Free Travel Tools — No Account Required'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {isZh
                ? '下方所有核查均可以访客身份直接运行，无需登录。创建免费账户仅用于将结果保存到行程（所有方案均含免费云同步）。'
                : isFr
                  ? 'Chaque vérification ci-dessous fonctionne en mode invité, sans inscription. Un compte gratuit sert uniquement à enregistrer vos résultats dans un voyage (synchro infonuagique incluse sur tous les forfaits).'
                  : 'Every check below runs as a guest with no signup. Creating a free account is only for saving results to a trip (cloud sync is free on every plan).'}
            </p>
          </div>
          <a
            href={lPath('/airlines/')}
            className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:underline shrink-0"
          >
            {isZh
              ? `浏览 ${ACTIVE_AIRLINE_COUNT} 在营 + ${ARCHIVED_AIRLINE_COUNT} 归档航司 →`
              : isFr
                ? `${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée →`
                : `Browse ${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airlines →`}
          </a>
        </div>

        {/* 3 Core Guest Check Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {/* Pillar 1: Baggage Checks */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3 flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Luggage className="w-4 h-4 text-purple-700 dark:text-purple-300 shrink-0" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  {isZh ? '行李核查' : isFr ? 'Vérifications bagages' : 'Baggage Checks'}
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isZh ? `${ACTIVE_AIRLINE_COUNT} + ${ARCHIVED_AIRLINE_COUNT}` : `${ACTIVE_AIRLINE_COUNT} + ${ARCHIVED_AIRLINE_COUNT}`}
              </span>
            </div>
            <div className="space-y-1.5 flex-1">
              {[
                {
                  href: '/one-bag-every-airline/',
                  icon: Luggage,
                  title: isZh ? '一包测全球航司' : isFr ? 'Un sac, toutes les compagnies' : 'One Bag, Every Airline',
                  desc: isZh ? `一次测遍 ${ACTIVE_AIRLINE_COUNT} 家在营航司` : isFr ? `Testez votre sac sur ${ACTIVE_AIRLINE_COUNT} compagnies actives` : `Check fit across ${ACTIVE_AIRLINE_COUNT} active airlines`,
                  highlight: true
                },
                {
                  href: '/baggage-fee-calculator/',
                  icon: Calculator,
                  title: isZh ? '行李费用计算器' : isFr ? 'Calculateur de frais' : 'Baggage Fee Calculator',
                  desc: isZh ? '按票价对比随身与托运费用' : isFr ? 'Estimer les frais selon votre tarif' : 'Compare checked & carry-on fees by fare'
                },
                {
                  href: '/carry-on-checker/',
                  icon: Briefcase,
                  title: isZh ? '登机箱尺寸检查器' : isFr ? 'Vérificateur cabine' : 'Carry-On Size Checker',
                  desc: isZh ? '头顶行李架尺寸与重量上限' : isFr ? 'Dimensions des coffres par compagnie' : 'Overhead bin sizes & weight caps'
                },
                {
                  href: '/personal-item-checker/',
                  icon: Briefcase,
                  title: isZh ? '个人物品尺寸检查器' : isFr ? 'Article personnel' : 'Personal-Item Checker',
                  desc: isZh ? '座椅下方随身包尺寸核对' : isFr ? 'Dimensions sous le siège vérifiées' : 'Under-seat bag limits across airlines'
                },
                {
                  href: '/tsa-liquids-checker/',
                  icon: Droplets,
                  title: isZh ? 'TSA / CATSA 液体检查器' : isFr ? 'Liquides TSA / ACSTA' : 'Liquids Checker',
                  desc: isZh ? '100 mL / 3.4 oz 随身安检规则' : isFr ? 'Règle 100 mL / 3,4 oz en cabine' : '100 mL / 3.4 oz security rules'
                },
                {
                  href: '/tare-weight/',
                  icon: Scale,
                  title: isZh ? '行李箱空重（皮重）指南' : isFr ? 'Guide poids à vide (tare)' : 'Tare Weight Guide',
                  desc: isZh ? '参考常见空箱自重（工作区扣除仅限 Silver+）' : isFr ? 'Poids à vide (déduction dans l’appli : Silver+)' : 'Empty bag weights (auto-deduct in app: Silver+)'
                }
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <a
                    key={tool.href}
                    href={lPath(tool.href)}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition-colors ${
                      tool.highlight
                        ? 'bg-purple-50/70 dark:bg-purple-950/35 border-purple-200 dark:border-purple-800 hover:border-purple-400'
                        : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 hover:border-purple-400'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-purple-700 dark:text-purple-300 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-slate-900 dark:text-white">{tool.title}</span>
                        {tool.highlight && (
                          <span className="text-[10px] font-black uppercase text-purple-700 dark:text-purple-300 shrink-0">
                            {isZh ? '推荐' : isFr ? 'Vedette' : 'Featured'}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">{tool.desc}</p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Pillar 2: Customs & Entry Checks */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3 flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-700 dark:text-purple-300 shrink-0" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  {isZh ? '入境与海关核查' : isFr ? 'Douanes et entrée' : 'Customs & Entry Checks'}
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isZh ? '免注册' : isFr ? 'Invité' : 'No signup'}
              </span>
            </div>
            <div className="space-y-2 flex-1">
              <a
                href={lPath('/entry-requirements/')}
                className="flex items-start gap-2.5 p-3 rounded-xl border bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 hover:border-purple-400 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-purple-700 dark:text-purple-300 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs font-black text-slate-900 dark:text-white">
                    {isZh ? '入境要求与申报表' : isFr ? 'Entrée et formulaires' : 'Entry Requirements & Forms'}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                    {isZh
                      ? '免登录查询护照有效期、免签/签证规则以及官方入境卡申报开放时间（TWAC、TDAC、MDAC、ESTA），直连政府官网。'
                      : isFr
                        ? 'Vérifiez validité du passeport, visas et fenêtres de dépôt officielles (TWAC, TDAC, MDAC, ESTA) avec liens gouvernementaux directs.'
                        : 'Check passport validity, visa rules, and official arrival card windows (TWAC, TDAC, MDAC, ESTA) with direct government links.'}
                  </p>
                </div>
              </a>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                {isZh
                  ? '查完后可将目的地与入境日期保存到行程中（免费版含 1 个进行中行程，所有方案含免费云同步）。'
                  : isFr
                    ? 'Enregistrez ensuite votre destination dans un voyage (1 voyage actif gratuit, synchro incluse sur tous les forfaits).'
                    : 'Optionally save your destination to a trip afterward (Free includes 1 active trip, cloud sync included on every plan).'}
              </p>
            </div>
          </div>

          {/* Pillar 3: Cash or No Cash */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3 flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-purple-700 dark:text-purple-300 shrink-0" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  {isZh ? '当地支付（现金/刷卡）' : isFr ? 'Comptant ou carte' : 'Cash or No Cash'}
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isZh ? `${CASH_OR_CARD_COUNTRY_COUNT} 国` : isFr ? `${CASH_OR_CARD_COUNTRY_COUNT} pays` : `${CASH_OR_CARD_COUNTRY_COUNT} countries`}
              </span>
            </div>
            <div className="space-y-2 flex-1">
              <a
                href={lPath('/cash-or-card/')}
                className="flex items-start gap-2.5 p-3 rounded-xl border bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 hover:border-purple-400 transition-colors"
              >
                <Wallet className="w-4 h-4 text-purple-700 dark:text-purple-300 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs font-black text-slate-900 dark:text-white">
                    {isZh ? `现金还是刷卡（${CASH_OR_CARD_COUNTRY_COUNT} 国）` : isFr ? `Comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)` : `Cash or Card (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                    {isZh
                      ? '免登录查询当地刷卡普及度、每日建议现金金额、小费礼仪及 ATM 取现与货币转换 (DCC) 避坑提示。'
                      : isFr
                        ? 'Consultez l’acceptation des cartes, le comptant quotidien conseillé, les pourboires et les conseils GAB / DCC sans inscription.'
                        : 'Check card acceptance, daily cash guidance, tipping norms, and ATM / DCC tips with no account needed.'}
                  </p>
                </div>
              </a>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                {isZh
                  ? '结果完全开放免费查看；点击「保存到 GateReady」仅用于把目的地带入你的行程清单。'
                  : isFr
                    ? 'Tous les guides sont gratuits ; le bouton d’enregistrement sert uniquement à garder la destination dans votre voyage.'
                    : 'Every guide is completely open; saving only moves the destination into your free GateReady trip.'}
              </p>
            </div>
          </div>
        </div>

        {/* Supporting Planning & Comparison Guides */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              href: '/outfit-calculator/',
              icon: Shirt,
              title: isZh ? '穿搭计算器' : isFr ? 'Calculateur de tenues' : 'Outfit Calculator',
              desc: isZh ? '按行程天数与洗衣次数估算衣物' : isFr ? 'Vêtements selon durée et lessive' : 'Estimate tops, bottoms & laundry count'
            },
            {
              href: '/packing-list-7-day/',
              icon: CalendarDays,
              title: isZh ? '7 天登机箱打包清单' : isFr ? 'Liste cabine 7 jours' : '7-Day Packing List',
              desc: isZh ? '一包轻装胶囊衣橱清单参考' : isFr ? 'Garde-robe capsule pour 7 jours' : 'Carry-on capsule packing blueprint'
            },
            {
              href: '/cabin-intel/',
              icon: Plane,
              title: isZh ? '机型客舱情报' : isFr ? 'Infos cabine d’avion' : 'Aircraft Cabin Intel',
              desc: isZh ? '头顶行李架尺寸（Free 预览 · 完整 10 机型 Silver+）' : isFr ? 'Coffres et sièges (aperçu Free · 10 familles Silver+)' : 'Overhead bins (Free preview · all 10 Silver+)'
            },
            {
              href: '/packing-list-apps-compared/',
              icon: GitCompare,
              title: isZh ? '打包应用横向对比' : isFr ? 'Comparatif applis bagages' : 'Packing Apps Compared',
              desc: isZh ? '对比 GateReady 与独立查尺/清单工具' : isFr ? 'GateReady face aux autres outils' : 'Compare features vs standalone checkers'
            }
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <a
                key={tool.href}
                href={lPath(tool.href)}
                className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-400 transition-colors flex items-start gap-2.5"
              >
                <Icon className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{tool.title}</div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">{tool.desc}</p>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Keep remaining hero action strip compact */}
      <section className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pb-6">
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-x-3 gap-y-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
            <button
              type="button"
              onClick={() => {
                trackEventOnce('sample_demo_started', { source: 'hero_sample_btn' }, 'sample_demo_started');
                const demoEl = document.getElementById('see-it-in-action');
                if (demoEl) {
                  demoEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  onLoadDemo();
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-bold hover:bg-amber-100 dark:hover:bg-amber-900/60 cursor-pointer inline-flex items-center gap-1.5 transition-colors min-h-[40px]"
            >
              <Luggage className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0" />
              <span>{isZh ? '体验交互式示例行程（免注册）' : isFr ? 'Essayer le voyage exemple (sans inscription)' : 'Try interactive sample trip (no account)'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => {
                trackEventOnce('sample_demo_started', { source: 'hero_workspace_sample_link' }, 'sample_demo_started');
                onLoadDemo();
              }}
              className="text-purple-700 dark:text-purple-300 font-bold hover:underline cursor-pointer inline-flex items-center gap-0.5 min-h-[40px]"
            >
              <span>{isZh ? '在工作区中打开示例行程 →' : isFr ? 'Ouvrir l’exemple dans l’espace de travail →' : 'Open sample trip workspace →'}</span>
            </button>
          </div>

            <div className="flex items-center justify-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap max-w-4xl mx-auto">
              {onOpenAccountSync && !user && !isPro ? (
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('registration_started', { origin: 'hero_trial_link' });
                    onOpenAccountSync('signup');
                  }}
                  className="text-purple-800 dark:text-purple-200 font-black hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>{trialCtaLabel}</span>
                </button>
              ) : (
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {isZh
                    ? '免费创建您的首个行程，无需绑定信用卡。'
                    : isFr
                      ? 'Créez votre premier voyage gratuitement. Aucune carte requise.'
                      : 'Create your first trip free. No credit card required.'}
                </span>
              )}
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{trialDropNote}</span>
            </div>

            {/* Free vs Paid At-a-Glance Conversion Clarity Strip */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left max-w-4xl mx-auto pt-2">
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white/85 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
                <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {isZh ? '永久免费 (CA$0)' : isFr ? 'Gratuit pour toujours (0 $ CA)' : 'Free Forever (CA$0)'}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? `1 个进行中行程、最多 2 件行李、${ACTIVE_AIRLINE_COUNT} 家现役航司（+${ARCHIVED_AIRLINE_COUNT} 份归档）、行李费用计算器、TSA 3-1-1 与 CATSA 液体审查、旅行证件夹及个人云端同步。`
                    : isFr
                      ? `1 voyage actif, jusqu’à 2 bagages, franchises de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée), calculateur de frais, vérification TSA 3-1-1 / ACSTA et synchronisation infonuagique personnelle.`
                      : `1 active trip, up to 2 bags, ${ACTIVE_AIRLINE_COUNT} active airline rules (+${ARCHIVED_AIRLINE_COUNT} archived), fee calculator, TSA 3-1-1 & CATSA liquids audit, Travel Wallet, and personal cloud sync.`}
                </p>
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-purple-50/90 dark:bg-purple-950/35 border border-purple-200 dark:border-purple-800/70 shadow-2xs flex flex-col justify-between gap-2">
                <div className="space-y-1">
                  <div className="text-[11px] font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
                    {isZh
                      ? `付费方案 ${planDefs.SILVER.formattedMonthly}/月起 · 7 天 Platinum 试用`
                      : isFr
                        ? `Forfaits payants dès ${planDefs.SILVER.formattedMonthly}/mois · Essai Platinum 7 jours`
                        : `Paid Plans from ${planDefs.SILVER.formattedMonthly}/mo · 7-Day Platinum Trial`}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {isZh
                      ? `Silver（${planDefs.SILVER.formattedMonthly}/月 · ${planDefs.SILVER.formattedYearly}/年）：2 个进行中行程、不限行李、皮重扣除、再分配与无水印 PDF。Gold（${planDefs.GOLD.formattedMonthly}/月 · ${planDefs.GOLD.formattedYearly}/年）：2 位同行与不限行程。Platinum（${planDefs.PLATINUM.formattedMonthly}/月 · ${planDefs.PLATINUM.formattedYearly}/年）：不限人数家庭共享。云同步所有方案免费。`
                      : isFr
                        ? `Silver (${planDefs.SILVER.formattedMonthly}/mois · ${planDefs.SILVER.formattedYearly}/an) : 2 voyages actifs, bagages illimités, tare, rééquilibrage, PDF et QR. Gold (${planDefs.GOLD.formattedMonthly}/mois · ${planDefs.GOLD.formattedYearly}/an) : 2 voyageurs et voyages illimités. Platinum (${planDefs.PLATINUM.formattedMonthly}/mois · ${planDefs.PLATINUM.formattedYearly}/an) : famille illimitée. Synchro incluse sur tous les forfaits.`
                        : `Silver (${planDefs.SILVER.formattedMonthly}/mo · ${planDefs.SILVER.formattedYearly}/yr): 2 active trips, unlimited bags, tare deduction, rebalance, clean PDFs & QR tags. Gold (${planDefs.GOLD.formattedMonthly}/mo · ${planDefs.GOLD.formattedYearly}/yr): 2 travelers & unlimited trips. Platinum (${planDefs.PLATINUM.formattedMonthly}/mo · ${planDefs.PLATINUM.formattedYearly}/yr): unlimited travelers & family sharing. Cloud sync is free on every plan.`}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">
                    {isZh ? 'Stripe 14 天退款保证' : isFr ? 'Garantie 14 jours via Stripe' : '14-day refund via Stripe'}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenPricing}
                    className="font-bold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer"
                  >
                    {isZh ? '对比方案 →' : isFr ? 'Comparer les forfaits →' : 'Compare plans →'}
                  </button>
                </div>
              </div>
            </div>

          {/* Value Assurance Badges */}
          <div className="pt-2 flex items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>{isZh ? `${ACTIVE_AIRLINE_COUNT} 家现役航司费率表（+${ARCHIVED_AIRLINE_COUNT} 份归档）` : isFr ? `Barèmes de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `${ACTIVE_AIRLINE_COUNT} Active Airline Tables (+${ARCHIVED_AIRLINE_COUNT} Archived)`}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-purple-500" />
              <span>{isZh ? '空箱自重（皮重）扣除' : isFr ? 'Déduction du poids à vide (tare)' : 'Empty Suitcase Tare Deduction'}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-sky-500" />
              <span>{isZh ? 'TSA 3-1-1 与 CATSA 液体合规' : isFr ? 'Conformité liquides TSA 3-1-1 / ACSTA' : 'TSA 3-1-1 & CATSA Liquids Compliance'}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-amber-500" />
              <span>{isZh ? 'Free Starter 永久免费' : isFr ? 'Forfait Départ gratuit pour toujours' : 'Free Starter Forever'}</span>
            </span>
          </div>

          {/* Direct Guide & Checker Links */}
          <nav aria-label={isZh ? '出行核查工具与指南' : isFr ? 'Vérificateurs et guides de voyage' : 'Travel checkers and guides'} className="pt-1 flex items-center justify-center gap-x-4 gap-y-2 flex-wrap text-xs font-semibold text-purple-700 dark:text-purple-300">
            <a href={lPath('/airlines/')} className="hover:underline">{isZh ? `${ACTIVE_AIRLINE_COUNT} 家现役航司指南（+${ARCHIVED_AIRLINE_COUNT} 份归档）` : isFr ? `${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `${ACTIVE_AIRLINE_COUNT} Active Airline Guides (+${ARCHIVED_AIRLINE_COUNT} Archived)`}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/baggage-fee-calculator/')} className="hover:underline">{isZh ? '行李费用计算器' : isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/tsa-liquids-checker/')} className="hover:underline">{isZh ? 'TSA / CATSA 液体检查器' : isFr ? 'Vérificateur liquides TSA / ACSTA' : 'TSA & CATSA Liquids Checker'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/carry-on-checker/')} className="hover:underline">{isZh ? '随身行李尺寸检查器' : isFr ? 'Vérificateur bagage de cabine' : 'Carry-On Size Checker'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/personal-item-checker/')} className="hover:underline">{isZh ? '个人物品尺寸检查器' : isFr ? 'Vérificateur article personnel' : 'Personal-Item Size Checker'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/packing-list-7-day/')} className="hover:underline">{isZh ? '7 天打包清单' : isFr ? 'Liste de bagages 7 jours' : '7-Day Packing List'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/outfit-calculator/')} className="hover:underline">{isZh ? '穿搭计算器' : isFr ? 'Calculateur de tenues' : 'Outfit Calculator'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/cabin-intel/')} className="hover:underline">{isZh ? '机型客舱情报' : isFr ? 'Infos cabine d’avion' : 'Aircraft Cabin Intel'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/cash-or-card/')} className="hover:underline">
              {isZh ? `现金还是刷卡（${CASH_OR_CARD_COUNTRY_COUNT} 国）` : isFr ? `Argent comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)` : `Cash or Card (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`}
            </a>
          </nav>

          {/* Popular Airline Guide Links (Item 7) */}
          <nav aria-label={isZh ? '热门航空公司行李指南' : isFr ? 'Guides de compagnies aériennes populaires' : 'Popular airline baggage guides'} className="pt-1 flex items-center justify-center gap-x-3 gap-y-1.5 flex-wrap text-xs text-slate-600 dark:text-slate-300">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isZh ? '热门航司行李指南：' : isFr ? 'Guides aériens populaires :' : 'Popular Airline Guides:'}
            </span>
            {guideLinks.map((link, idx) => (
              <React.Fragment key={link.href}>
                {idx > 0 && <span className="text-slate-300 dark:text-slate-700">·</span>}
                <a href={lPath(link.href)} className="font-semibold text-purple-700 dark:text-purple-300 hover:underline">
                  {link.anchorText}
                </a>
              </React.Fragment>
            ))}
          </nav>

        </div>
      </section>

      {/* ================= REASONS TO USE GATEREADY (COLLAPSED BY DEFAULT) ================= */}
      <div className="w-full max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-6 border-t border-slate-200 dark:border-slate-800">
        <section className="rounded-3xl bg-purple-50/50 dark:bg-slate-900/80 border border-purple-200/80 dark:border-purple-900/60 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => setIsReasonsSectionOpen((prev) => !prev)}
            aria-expanded={isReasonsSectionOpen}
            aria-controls="reasons-to-use-gateready-content"
            className="w-full p-5 sm:p-7 text-left flex items-center justify-between gap-4 hover:bg-purple-50/90 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>{isZh ? '旅客指南与功能详解' : isFr ? 'Guides voyageurs et fonctionnalités' : 'Traveler Guides & Feature Breakdown'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {isZh ? '为什么选择 GateReady 规划您的旅程' : isFr ? 'Pourquoi utiliser GateReady pour votre voyage' : 'Reasons to Use GateReady for Your Trip'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {isZh
                  ? `展开了解 GateReady 如何助您规避行李超重费、对比 ${ACTIVE_AIRLINE_COUNT} 家现役航司（+${ARCHIVED_AIRLINE_COUNT} 份归档指南）、扣除空箱自重（皮重）以及查看常见问题。`
                  : isFr
                    ? `Dépliez pour découvrir comment GateReady évite les frais d’excédent de poids, compare ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée), déduit le poids à vide des valises et répond aux questions fréquentes.`
                    : `Expand to explore how GateReady helps avoid overweight bag fees, compare ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide), deduct suitcase tare, and answer common questions.`}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-purple-300 shrink-0 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-800 shadow-2xs">
              <span>
                {isZh
                  ? (isReasonsSectionOpen ? '收起' : '展开指南')
                  : isFr
                    ? (isReasonsSectionOpen ? 'Masquer' : 'Ouvrir les guides')
                    : (isReasonsSectionOpen ? 'Hide' : 'Open Guides')}
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isReasonsSectionOpen ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {isReasonsSectionOpen && (
            <div
              id="reasons-to-use-gateready-content"
              className="px-4 sm:px-6 pb-6 pt-4 border-t border-purple-200/60 dark:border-slate-800 space-y-4 animate-in fade-in duration-200"
            >

        {/* ================= SECTION 2: WHY GATEREADY? (THE REAL TRAVEL PROBLEM) ================= */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleSection('why-gateready')}
            aria-expanded={!!openSections['why-gateready']}
            aria-controls="section-why-gateready"
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="space-y-2 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 text-[11px] font-black uppercase tracking-wider">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                <span>{isZh ? '机场值机真实痛点' : isFr ? 'Le véritable stress à l’aéroport' : 'The Real Airport Stress'}</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isZh
                  ? '为什么那么多旅客会在机场遇上意外状况？'
                  : isFr
                    ? 'Pourquoi tant de voyageurs ont-ils des surprises à l’aéroport ?'
                    : 'Why Do So Many Travelers Get Surprised at the Airport?'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
              <span>{isZh ? (openSections['why-gateready'] ? '收起' : '了解更多') : isFr ? (openSections['why-gateready'] ? 'Masquer' : 'En savoir plus') : (openSections['why-gateready'] ? 'Hide' : 'Read more')}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['why-gateready'] ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {openSections['why-gateready'] && (
            <div id="section-why-gateready" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-200">
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {isZh
                  ? '去年全球航空公司仅附加行李费收入就超过 330 亿美元。各家航司标准各异、基础票价隐藏限制条款，普通体重秤也常在临界重量上误导旅客。'
                  : isFr
                    ? 'Les compagnies aériennes ont généré plus de 33 milliards $ en frais de bagages accessoires l’an dernier. Les règles varient d’un transporteur à l’autre, les classes tarifaires cachent des restrictions et les pèse-personnes induisent souvent en erreur.'
                    : 'Airlines generated over $33 billion in ancillary baggage fees last year. Rules change between carriers, fare classes hide restrictions, and bathroom scales mislead travelers.'}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="w-11 h-11 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {isZh ? '超重费处罚 ($100–$150)' : isFr ? 'Pénalités pour excédent de poids (100 $–150 $)' : 'Overweight Bag Penalties ($100–$150)'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isZh
                      ? '哪怕仅超出 50 lb（23 kg）上限 1.5 lb，值机柜台也可能立刻收取 $100 至 $150 的超重费；而光是一只空行李箱的皮重就已占掉 8.5–10.5 lb。'
                      : isFr
                        ? 'Dépasser la limite de 50 lb (23 kg) d’à peine 1,5 lb peut entraîner des frais de 100 $ à 150 $ au comptoir d’enregistrement. Le poids de la valise vide accapare déjà 8,5 à 10,5 lb.'
                        : 'Exceeding the 50 lb (23 kg) limit by even 1.5 lbs can trigger a punitive $100 to $150 overweight fee at the check-in desk. Empty suitcase weight alone can consume 8.5–10.5 lbs of your allowance before packing.'}
                  </p>
                  <div className="pt-2 text-[11px] font-bold text-orange-700 dark:text-orange-300 flex items-center gap-1">
                    <span>{isZh ? 'GateReady 方案：空箱自重（皮重）扣除' : isFr ? 'Solution GateReady : déduction du poids à vide (tare)' : 'GateReady Solution: Empty suitcase tare deduction'}</span>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center justify-center">
                    <Scale className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {isZh ? '登机口测量框与票价限制' : isFr ? 'Gabarits et restrictions tarifaires cachées' : 'Hidden Sizer & Fare Restrictions'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isZh
                      ? 'United Basic Economy 禁止携带头顶随身行李箱；WestJet、Ryanair 和 easyJet 则严格卡测量框尺寸，超规即在登机口高额收费。'
                      : isFr
                        ? 'United Basic Economy exclut les valises de cabine en coffre supérieur. D’autres transporteurs facturent ou enregistrent d’office en porte d’embarquement si le gabarit est dépassé.'
                        : 'United Basic Economy bans overhead roller bags entirely. WestJet charges if your bag is over 22 lbs. Ryanair and easyJet enforce strict sizer boxes with steep gate-check penalties.'}
                  </p>
                  <div className="pt-2 text-[11px] font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1">
                    <span>{isZh ? `GateReady 方案：${ACTIVE_AIRLINE_COUNT} 家现役航司（+${ARCHIVED_AIRLINE_COUNT} 份归档）票价指南` : isFr ? `Solution GateReady : guides tarifaires pour ${ACTIVE_AIRLINE_COUNT} compagnies (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `GateReady Solution: ${ACTIVE_AIRLINE_COUNT} active airline (+${ARCHIVED_AIRLINE_COUNT} archived) fare guides`}</span>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="w-11 h-11 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                    <Luggage className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {isZh ? '众目睽睽下跪地重打包' : isFr ? 'Réorganisation stressante par terre au comptoir' : 'Frantic Floor Repacking at Check-In'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isZh
                      ? '没有什么比在航站楼长长的队伍面前当众打开行李箱、把鞋子和外套腾挪到另一件包里更尴尬焦虑了。'
                      : isFr
                        ? 'Rien n’est plus pénible que d’ouvrir sa valise sur le plancher de l’aérogare devant la file d’attente pour transférer chaussures et manteaux dans un autre sac.'
                        : 'Nothing is more stressful than opening your personal luggage on the airport terminal floor in front of a long queue to transfer shoes and clothes into another bag.'}
                  </p>
                  <div className="pt-2 text-[11px] font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1">
                    <span>{isZh ? 'GateReady 方案：智能同伴行李重新分配建议' : isFr ? 'Solution GateReady : rééquilibrage suggéré avant le départ' : 'GateReady Solution: Smart companion bag rebalancing'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ================= SECTION 3: HOW GATEREADY WORKS IN 3 STEPS ================= */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleSection('how-it-works')}
            aria-expanded={!!openSections['how-it-works']}
            aria-controls="section-how-it-works"
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="space-y-2 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
                <Zap className="w-3.5 h-3.5 text-purple-600" />
                <span>{isZh ? '高效简洁流程' : isFr ? 'Flux simple et rapide' : 'Effortless Workflow'}</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isZh ? '只需 3 步，轻松上手 GateReady' : isFr ? 'Comment fonctionne GateReady en 3 étapes simples' : 'How GateReady Works in 3 Simple Steps'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
              <span>{isZh ? (openSections['how-it-works'] ? '收起' : '了解更多') : isFr ? (openSections['how-it-works'] ? 'Masquer' : 'En savoir plus') : (openSections['how-it-works'] ? 'Hide' : 'Read more')}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['how-it-works'] ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {openSections['how-it-works'] && (
            <div id="section-how-it-works" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-200">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {isZh
                  ? '从卧室摊开行李箱的那一刻到稳妥走过登机口，全程为您保驾护航。'
                  : isFr
                    ? 'De la valise ouverte dans la chambre jusqu’à l’embarquement à la porte, nous guidons votre préparation.'
                    : 'From packing in your bedroom to boarding at the gate, we guide your travel prep.'}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-purple-200/80 dark:border-purple-900/60 shadow-xs space-y-3 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black flex items-center justify-center text-sm shadow-md shadow-purple-600/30">
                    1
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {isZh ? '选择航空公司与舱位票价' : isFr ? 'Choisir la compagnie et la classe tarifaire' : 'Choose Airline & Fare Class'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isZh
                      ? `从 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司（+${ARCHIVED_AIRLINE_COUNT} 份归档指南）中选择您的航班。GateReady 会立即调取对应机票档位的公开随身尺寸、限重与收费规则。`
                      : isFr
                        ? `Sélectionnez votre vol parmi ${ACTIVE_AIRLINE_COUNT} transporteurs actifs (+${ARCHIVED_AIRLINE_COUNT} fiche archivée). GateReady charge aussitôt les dimensions cabine, limites de poids et frais de bagages publiés pour votre tarif.`
                        : `Select your flight from ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide). GateReady immediately pulls published carry-on dimensions, weight caps, and baggage fees tailored to your ticket tier.`}
                  </p>
                </div>

                <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-purple-200/80 dark:border-purple-900/60 shadow-xs space-y-3 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black flex items-center justify-center text-sm shadow-md shadow-purple-600/30">
                    2
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {isZh ? '打包并扣除空箱自重（皮重）' : isFr ? 'Remplir et déduire la tare de la valise' : 'Pack & Deduct Suitcase Tare'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isZh
                      ? '添加您的行李包与物品。GateReady 会先计算空箱自重（随身箱 5.5–7.0 lb、托运箱 8.5–10.5 lb），同步核验 TSA 3-1-1 / CATSA 液体限制并在接近超重前及时提醒。'
                      : isFr
                        ? 'Ajoutez vos bagages et articles. GateReady déduit le poids à vide (5,5–7,0 lb en cabine, 8,5–10,5 lb en soute), vérifie les liquides TSA 3-1-1 / ACSTA et vous avertit avant tout dépassement.'
                        : 'Add your bags and items. GateReady subtracts empty suitcase tare (5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked), validates TSA 3-1-1 / CATSA liquids, and warns you before you ever get close to airline weight limits.'}
                  </p>
                </div>

                <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-purple-200/80 dark:border-purple-900/60 shadow-xs space-y-3 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black flex items-center justify-center text-sm shadow-md shadow-purple-600/30">
                    3
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {isZh ? '从容自信抵达登机口' : isFr ? 'Arriver à la porte en toute confiance' : 'Arrive at the Gate Confidently'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isZh
                      ? '带着完全合规的行李重量预估、通过安检筛查的液体清单以及井井有条的旅行证件轻松值机，零意外上路。'
                      : isFr
                        ? 'Présentez-vous au comptoir avec des estimations conformes aux limites, des liquides vérifiés pour la sûreté et vos documents organisés. Voyagez prêt, sans surprise.'
                        : 'Walk up to check-in with your baggage estimates within limits, your liquids audited for security, and your documents organized. Travel prepared with zero surprises.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ================= SECTION 4: INTERACTIVE FEATURE SHOWCASE ================= */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleSection('feature-showcase')}
            aria-expanded={!!openSections['feature-showcase']}
            aria-controls="section-feature-showcase"
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="space-y-2 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>{isZh ? '交互式出行平台' : isFr ? 'Plateforme voyage interactive' : 'Interactive Travel Platform'}</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isZh ? '看看 GateReady 如何让行前准备更轻松' : isFr ? 'Voyez comment GateReady simplifie vos préparatifs' : 'See How GateReady Makes Travel Easier'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
              <span>{isZh ? (openSections['feature-showcase'] ? '收起' : '了解更多') : isFr ? (openSections['feature-showcase'] ? 'Masquer' : 'En savoir plus') : (openSections['feature-showcase'] ? 'Hide' : 'Read more')}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['feature-showcase'] ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {openSections['feature-showcase'] && (
            <div id="section-feature-showcase" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-200">
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {isZh
                  ? '点击下方核心功能标签，体验 GateReady 如何协助您打理行前每个环节。'
                  : isFr
                    ? 'Cliquez sur nos outils principaux ci-dessous pour découvrir comment GateReady vous prépare de la chambre à la porte d’embarquement.'
                    : 'Click through our core tools below to see how GateReady equips you with everything required for a seamless travel experience.'}
              </p>

        {/* Feature Demo Tabs */}
        <div className="flex items-center justify-center gap-2 flex-wrap border-b border-slate-200 dark:border-slate-800 pb-3">
          {[
            { id: 'dashboard', label: isZh ? '行程总览面板' : isFr ? 'Tableau de voyage' : 'Trip Dashboard', icon: Plane },
            { id: 'meters', label: isZh ? '校准重量刻度计' : isFr ? 'Jauges de poids calibrées' : 'Calibrated Packing Weight Meters', icon: Scale },
            { id: 'tare', label: isZh ? '空箱自重（皮重）扣除' : isFr ? 'Déduction du poids à vide' : 'Tare Weight Deduction', icon: Luggage },
            { id: 'checklist', label: isZh ? '打包与 TSA / CATSA 液体' : isFr ? 'Bagages et liquides TSA / ACSTA' : 'Packing & TSA / CATSA', icon: CheckCircle2 },
            { id: 'readiness', label: isZh ? '出发准备度' : isFr ? 'Préparation au départ' : 'Departure Readiness', icon: ShieldCheck }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeDemoTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveDemoTab(tab.id as any)}
                className={`h-10 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Demo Content Box */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-xl">
          {activeDemoTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-xs font-bold">
                  <Plane className="w-3.5 h-3.5 text-purple-600" />
                  <span>{isZh ? '集中式行程控制中心' : isFr ? 'Centre de commande du voyage' : 'Central Trip Command Center'}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isZh ? '整趟航班与所有行李状态一览无余' : isFr ? 'Tout votre vol et vos bagages en un coup d’œil' : 'Your Entire Flight & Luggage in One View'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? '从订票那一刻起，GateReady 就为您梳理妥当：航班起飞倒计时、执飞航司行李规定、各包件重量容量进度以及实时出发准备度评分，全部整合在统一工作区内。'
                    : isFr
                      ? 'GateReady organise votre voyage dès la réservation : décompte jusqu’au départ, règles publiées du transporteur, jauges de capacité par sac et score de préparation instantané dans un espace unifié.'
                      : 'GateReady organizes your trip from the moment you book. View flight departure countdowns, operating airline rules, baggage capacity gauges, and your instant readiness score all in a unified workspace.'}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '出发倒计时与机型客舱座位空间情报' : isFr ? 'Compte à rebours de départ et fiche cabine de l’appareil' : 'Departure countdown clock and airline aircraft intel'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '逐件对比公开托运与随身行李额度的重量刻度表' : isFr ? 'Jauges de poids par sac comparées aux franchises publiées' : 'Per-bag weight gauges showing checked and carry-on allowances'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '一键跳转打包清单、行李再平衡与旅行证件夹' : isFr ? 'Accès en un clic aux listes, au rééquilibrage et au portefeuille de voyage' : 'Single-click navigation to checklists, rebalance tools, and travel wallet'}</span>
                  </li>
                </ul>
              </div>

              {/* Realistic Dashboard Preview Card */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3.5 shadow-sm">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-black text-slate-900 dark:text-white">
                      {isZh ? '里斯本夏日之旅' : isFr ? 'Été à Lisbonne' : 'Summer in Lisbon'}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                      Air Canada AC849
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                    {isZh ? '已就绪 85%' : isFr ? '85 % prêt' : '85% Ready'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-400 block">{isZh ? '航线与机型：' : isFr ? 'Itinéraire et appareil :' : 'Route & Aircraft:'}</span>
                    <span className="font-bold text-slate-900 dark:text-white">YYZ → LIS · Boeing 787</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-400 block">{isZh ? '出发日期：' : isFr ? 'Départ :' : 'Departure:'}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{isZh ? '还剩 14 天（5月25日）' : isFr ? 'Dans 14 jours (25 mai)' : '14 days left (May 25)'}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {isZh ? '托运万向轮箱（限重 50 lb）' : isFr ? 'Valise enregistrée (limite 50 lb)' : 'Checked Spinner (50 lb Limit)'}
                    </span>
                    <span className="font-bold text-emerald-600">
                      {isZh ? '42.8 / 50.0 lb（安全）' : isFr ? '42,8 / 50,0 lb (Conforme)' : '42.8 / 50.0 lbs (Safe)'}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85.6%' }} />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-purple-600 text-white shadow-2xs">
                    {isZh ? '打开工作区' : isFr ? 'Ouvrir l’espace' : 'Open Workspace'}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {isZh ? '打包清单' : isFr ? 'Liste d’emballage' : 'Packing Checklist'}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {isZh ? '重新分配行李' : isFr ? 'Rééquilibrer' : 'Rebalance Bags'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeDemoTab === 'meters' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
                  <Scale className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isZh ? '校准重量刻度计' : isFr ? 'Jauges de poids calibrées' : 'Calibrated Packing Weight Meters'}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isZh ? '出门前提前算准每件行李总重' : isFr ? 'Estimez le poids de vos bagages avant de quitter la maison' : 'Estimate Your Luggage Weight Before Leaving Home'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? 'GateReady 会随您打包实时累计重量。校准刻度计直观显示当前距离航司上限还剩多少空间，在超重收费前及时发出预警。'
                    : isFr
                      ? 'GateReady additionne vos articles en temps réel. Les jauges calibrées montrent votre proximité avec le plafond du transporteur et préviennent les surtaxes imprévues.'
                      : 'GateReady computes your luggage weight as you pack. Calibrated Packing Weight Meters show how close you are to the airline limit and warn you before you exceed allowances or trigger unexpected fees.'}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '交互式容量进度条：对比当前估算重量与航司公开额度' : isFr ? 'Jauge de capacité comparant poids estimé et franchise publiée' : 'Interactive capacity meter showing estimated packed weight vs published airline allowance'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '三色风险提示：绿色（安全）、琥珀色（注意 ≥75%）、红色（已超重）' : isFr ? 'Indicateurs visuels : Vert (Sûr), Ambre (Prudence ≥75 %), Rouge (Surpoids)' : 'Color-coded risk indicators: Green (Safe), Amber (Caution ≥75%), Red (Overweight)'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '根据公开费率表测算可避免的超重罚金' : isFr ? 'Estimation des frais d’excédent évités d’après les tarifs publiés' : 'Overweight fee avoidance warning calculated from published carrier tariffs'}</span>
                  </li>
                </ul>
              </div>

              {/* Realistic Meter Preview Card */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs uppercase text-slate-500">
                    {isZh ? '托运硬壳箱 · 限重 50.0 lb' : isFr ? 'Valise rigide enregistrée · Limite 50,0 lb' : 'Checked Hardcase · 50.0 lbs Limit'}
                  </span>
                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    {isZh ? '42.8 lb / 50.0 lb（安全）' : isFr ? '42,8 lb / 50,0 lb (Sûr)' : '42.8 lbs / 50.0 lbs (Safe)'}
                  </span>
                </div>

                <div className="w-full h-3.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden p-0.5">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full w-[85.6%]" />
                </div>

                <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                  <span>{isZh ? '0 lb' : isFr ? '0 lb' : '0 lbs'}</span>
                  <span>{isZh ? '37.5 lb（注意）' : isFr ? '37,5 lb (Prudence)' : '37.5 lbs (Caution)'}</span>
                  <span className="font-bold text-rose-500">{isZh ? '50.0 lb 上限' : isFr ? '50,0 lb Limite' : '50.0 lbs Limit'}</span>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
                  <span className="font-bold">{isZh ? '剩余可用余量：' : isFr ? 'Marge de capacité restante :' : 'Remaining Capacity Buffer:'}</span>
                  <span className="font-black text-sm">{isZh ? '余 7.2 lb（安全）' : isFr ? '7,2 lb libres' : '7.2 lbs Safe'}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-[11px] text-purple-900 dark:text-purple-200">
                  {isZh
                    ? <>💡 <strong>避开罚金：</strong> 控制在 50.0 lb 以内即可避免值机柜台 $100 至 $150 的超重附加费。</>
                    : isFr
                      ? <>💡 <strong>Éviter les frais :</strong> Rester sous 50,0 lb évite un supplément de surpoids de 100 $ à 150 $ au comptoir.</>
                      : <>💡 <strong>Fee Avoidance:</strong> Staying under 50.0 lbs avoids a $100 to $150 airline overweight surcharge at the check-in desk.</>}
                </div>
              </div>
            </div>
          )}

          {activeDemoTab === 'tare' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-xs font-bold">
                    <Luggage className="w-3.5 h-3.5 text-purple-600" />
                    <span>{isZh ? '空箱自重（皮重）扣除' : isFr ? 'Déduction du poids à vide (tare)' : 'Suitcase Tare Weight Deduction'}</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {isZh ? 'Silver+（Free 版不含）' : isFr ? 'Silver+ (non inclus sur Free)' : 'Silver+ (not on Free)'}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isZh ? '自动扣除空箱自重（皮重）' : isFr ? 'Déduisez automatiquement le poids à vide de la valise' : 'Deduct Empty Suitcase Tare Automatically'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? '空置行李箱本身就重达 5.5–7.0 lb（随身行李）或 8.5–10.5 lb（托运行李）。在 50 lb 航司限额中，一只 10.5 lb 的硬壳托运箱在装入第一件衣服前就占用了 21% 的额度！GateReady 会校准箱体空重，让您掌握真实可装重量。'
                    : isFr
                      ? 'Une valise vide pèse déjà de 5,5 à 7,0 lb en cabine ou de 8,5 à 10,5 lb en soute. Sur une franchise de 50 lb, une coque rigide de 10,5 lb consomme 21 % de votre limite avant même le premier vêtement ! GateReady intègre la tare pour révéler votre vraie capacité nette.'
                      : 'Empty suitcases alone weigh 5.5–7.0 lbs (carry-on) or 8.5–10.5 lbs (checked). On a 50 lb airline limit, a 10.5 lb hard-shell checked suitcase consumes 21% of your allowance before packing! GateReady calibrates your bag’s shell weight so you know your true packing capacity.'}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '校准预设：个人物品 1.5–3.0 lb、随身行李 5.5–7.0 lb、托运行李 8.5–10.5 lb' : isFr ? 'Préréglages calibrés : 1,5–3,0 lb personnel, 5,5–7,0 lb cabine, 8,5–10,5 lb soute' : 'Calibrated presets: 1.5–3.0 lbs personal, 5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '自定义皮重校准：自由输入您手中行李箱的精确空箱重量' : isFr ? 'Calibration personnalisée : entrez le poids exact de votre modèle de valise' : "Custom tare calibration: set your exact suitcase model's empty weight"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '净容量精确计算，贴合机场柜台秤的实际读数' : isFr ? 'Calcul de capacité nette fidèle à la balance du comptoir d’enregistrement' : 'Accurate net capacity formula matching airport check-in scale readings'}</span>
                  </li>
                </ul>
              </div>

              {/* Realistic Tare Preview Card */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs uppercase text-slate-500">
                    {isZh ? '托运行李箱 · 皮重预设' : isFr ? 'Valise enregistrée · Préréglage tare' : 'Checked Suitcase · Tare Preset'}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                    {isZh ? '硬壳箱' : isFr ? 'Coque rigide' : 'Hard-Shell'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">{isZh ? '空箱自重（皮重）：' : isFr ? 'Valise vide :' : 'Empty Suitcase Shell:'}</span>
                    <span className="text-base font-black text-purple-600">{isZh ? '10.5 lb' : isFr ? '10,5 lb' : '10.5 lbs'}</span>
                    <span className="text-[10px] text-slate-500 block">{isZh ? '已自动计入扣除' : isFr ? 'Déduit automatiquement' : 'Deducted automatically'}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">{isZh ? '箱内个人物品：' : isFr ? 'Effets personnels :' : 'Packed Belongings:'}</span>
                    <span className="text-base font-black text-slate-900 dark:text-white">{isZh ? '32.3 lb' : isFr ? '32,3 lb' : '32.3 lbs'}</span>
                    <span className="text-[10px] text-slate-500 block">{isZh ? '衣物、鞋履与洗漱用品' : isFr ? 'Vêtements, souliers et trousse' : 'Clothes, shoes & toiletries'}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-300">{isZh ? '机场电子秤预估总重：' : isFr ? 'Total estimé sur balance :' : 'Total Airport Scale Reading:'}</span>
                  <span className="font-black text-sm text-emerald-600">{isZh ? '42.8 lb（剩余 7.2 lb 余量）' : isFr ? '42,8 lb (marge de 7,2 lb)' : '42.8 lbs (7.2 lbs buffer left)'}</span>
                </div>
              </div>
            </div>
          )}

          {activeDemoTab === 'checklist' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-200 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                    <span>{isZh ? '打包清单与 TSA / CATSA 安检审核' : isFr ? 'Liste d’emballage et contrôle TSA / ACSTA' : 'Packing Checklist & TSA / CATSA Audit'}</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {isZh ? 'Free：1 个行程、2 件行李 · Silver：2 个行程、不限行李' : isFr ? 'Free : 1 voyage, 2 bagages · Silver : 2 voyages, bagages illimités' : 'Free: 1 trip, 2 bags · Silver: 2 trips, unlimited bags'}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isZh ? '有条理的打包清单，自动核验液体安检合规性' : isFr ? 'Emballage structuré conforme aux règles de sûreté sur les liquides' : 'Organized Packing with Liquids Security Compliance'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? '按行李箱和同行旅客分门别类管理物品清单。GateReady 会根据出发地安检标准核对随身液体与非固体食品容器（美国 TSA 为 3.4 fl oz / 100 mL 装入 1 夸脱透明袋；加拿大 CATSA 为 100 mL / 100 g 装入 1 L 可封口透明袋——两套规则互不替代），并提示锂电池充电宝只能随身携带等安全规范。'
                    : isFr
                      ? 'Créez des listes par valise et par voyageur. GateReady vérifie chaque contenant selon votre pays de départ (TSA É.-U. 100 mL / 3,4 oz en sac 1 pinte ; ACSTA Canada 100 mL / 100 g en sac 1 L — règles non interchangeables) et rappelle les consignes critiques (comme garder les batteries au lithium en cabine).'
                      : 'Build custom packing lists organized by suitcase and traveler. GateReady checks liquid bottles and non-solid foods against your departure country rules (US TSA 3.4 fl oz / 100 mL in a 1-quart zip bag; Canada CATSA 100 mL / 100 g in a 1 L resealable bag — not interchangeable) and reminds you of safety rules (such as keeping lithium power banks in carry-ons).'}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '按 TSA 3-1-1 与 CATSA 标准核对容器容积（≤ 3.4 fl oz / 100 mL；最终放行以安检官判断为准）' : isFr ? 'Contrôle des contenants selon les limites TSA / ACSTA (≤ 100 mL / 3,4 oz ; décision finale aux agents)' : 'Container volume audit against TSA 3-1-1 & CATSA limits (≤ 3.4 fl oz / 100 mL; officers hold final decision)'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '航空危险品与重要物品提醒（锂电池、处方药、护照）' : isFr ? 'Alertes de sécurité (piles au lithium, médicaments, passeports)' : 'Airline hazardous materials warnings (lithium batteries, medications, passports)'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '预校准物品参考库自带真实重量，快速生成打包清单' : isFr ? 'Catalogue d’articles précalibrés avec poids réalistes pour aller vite' : 'Pre-calibrated item catalog with realistic weights for fast list creation'}</span>
                  </li>
                </ul>
              </div>

              {/* Realistic Checklist & TSA Preview Card */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-1">
                  {isZh ? '打包清单与安检合规提示' : isFr ? 'Liste d’emballage et conformité sûreté' : 'Packing List & Security Compliance'}
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {isZh ? '护照与旅行签证' : isFr ? 'Passeport et visas de voyage' : 'Passport & Travel Visas'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">{isZh ? '0.2 lb · 随身行李' : isFr ? '0,2 lb · Cabine' : '0.2 lbs · Carry-On'}</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {isZh ? '20,000mAh 充电宝（锂电池）' : isFr ? 'Batterie externe 20 000 mAh (lithium)' : '20,000mAh Power Bank (Lithium)'}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-950 px-2 py-0.5 rounded-md">
                      {isZh ? '仅限随身携带' : isFr ? 'Cabine obligatoire' : 'Carry-On Only Rule'}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-emerald-950 dark:text-emerald-200 block">
                        {isZh ? '旅行装洗发水（90 mL / 3.0 fl oz）' : isFr ? 'Shampooing de voyage (90 mL / 3,0 oz)' : 'Travel Shampoo (3.0 fl oz)'}
                      </span>
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-400">
                        {isZh ? '未超过 100 mL / 3.4 fl oz 限额' : isFr ? 'Sous la limite de 100 mL / 3,4 oz' : 'Within 3.4 fl oz / 100 mL limit'}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                      {`✓ ${getLiquidsPassLabel(lang)}`}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-rose-950 dark:text-rose-200 block">
                        {isZh ? '大瓶防晒霜（200 mL / 6.7 fl oz）' : isFr ? 'Crème solaire (200 mL / 6,7 oz)' : 'Sunscreen Lotion (6.7 fl oz)'}
                      </span>
                      <span className="text-[10px] text-rose-700 dark:text-rose-400">
                        {isZh ? '超出随身 100 mL / 3.4 oz 上限' : isFr ? 'Dépasse la limite de 100 mL en cabine' : 'Exceeds 3.4 oz carry-on maximum'}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-800">
                      {isZh ? '⚠ 移入托运行李' : isFr ? '⚠ Mettre en soute' : '⚠ Move to Checked Bag'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeDemoTab === 'readiness' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                  <span>{isZh ? '出发准备度与行李分配优化' : isFr ? 'Préparation au départ et optimisation' : 'Departure Readiness & Luggage Optimization'}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isZh ? '准备就绪再从容出发前往机场' : isFr ? 'Partez pour l’aéroport l’esprit tranquille' : 'Leave for the Airport Completely Prepared'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? '临行前，GateReady 会全面评估您的“出发准备度”。若某件行李超重，重新分配助手会智能建议如何将物品转移到其他较轻行李中；您还能导出清晰 PDF 清单并生成隐藏个人住址的应急防丢二维码牌。'
                    : isFr
                      ? 'Avant de partir, GateReady vérifie votre score de préparation au départ. Si une valise dépasse la limite, l’outil de rééquilibrage suggère des transferts intelligents vers vos autres sacs. Imprimez des manifestes PDF et générez des étiquettes QR confidentielles.'
                      : 'Before you head out, GateReady validates your Departure Readiness Score. If one suitcase is overweight, our Rebalance Bags optimizer suggests intelligent item transfers to bring every bag under limit. Print clean PDF manifests and generate privacy-safe emergency QR recovery tags.'}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>
                      {isZh
                        ? '智能行李再分配：出发前提示可安全移往轻装行李箱的物品（Silver+）'
                        : isFr
                          ? 'Rééquilibrage suggéré : transférez des articles vers un sac plus léger (Silver+)'
                          : 'Smart bag rebalancing: suggest safe transfers to lighter bags (Silver+)'}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>
                      {isZh
                        ? '隐私安全的应急防丢二维码标签，隐藏家庭住址（Free 预览水印 · Silver+ 完整打印）'
                        : isFr
                          ? 'Étiquettes QR confidentielles sans adresse exposée (aperçu Free · complet Silver+)'
                          : 'Privacy-safe emergency QR luggage tags (Free preview · full printable on Silver+)'}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>
                      {isZh
                        ? '旅行证件夹收纳机票预订号（PNR）、TSA PreCheck 与常旅客会员卡号（Free 含此功能）'
                        : isFr
                          ? 'Portefeuille de voyage pour codes PNR, NEXUS/TSA PreCheck et fidélité (inclus sur Free)'
                          : 'Travel wallet storing booking PNR codes, TSA PreCheck & loyalty numbers (included on Free)'}
                    </span>
                  </li>
                </ul>
              </div>

              {/* Realistic Readiness Preview Card */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="font-bold text-xs uppercase text-slate-500">
                    {isZh ? '出发准备度状态' : isFr ? 'État de préparation au départ' : 'Departure Readiness Status'}
                  </span>
                  <span className="text-xs font-black text-purple-600 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full border border-purple-200">
                    {isZh ? '准备度 85%' : isFr ? '85 % prêt' : '85% Prepared'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-purple-100/60 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900 dark:text-purple-200">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    <span>{isZh ? '重新分配行李建议' : isFr ? 'Suggestion pour rééquilibrer les bagages' : 'Rebalance Bags Suggestion'}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    {isZh
                      ? '1 号箱目前 54.2 lb（超重 4.2 lb）。把徒步靴（4.5 lb）移至 2 号箱（32.0 lb），所有行李即可低于 50 lb，直接省下超重费。'
                      : isFr
                        ? 'Le sac 1 est à 54,2 lb (+4,2 lb de surpoids). Déplacez les bottes de randonnée (4,5 lb) vers le sac 2 (32,0 lb) pour rester sous 50 lb et éviter des frais d’excédent.'
                        : 'Bag 1 is 54.2 lbs (4.2 lbs overweight). Move hiking boots (4.5 lbs) to Bag 2 (32.0 lbs) to bring all bags under 50 lbs and avoid excess fees.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">{isZh ? '旅行证件夹：' : isFr ? 'Portefeuille :' : 'Travel Wallet:'}</span>
                      <span className="font-mono font-bold text-[11px]">PNR: 7K2W9Q</span>
                    </div>
                    <span className="text-[10px] text-purple-600 font-bold">{isZh ? '已就绪' : isFr ? 'Prêt' : 'Ready'}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">{isZh ? '防丢二维码牌：' : isFr ? 'Étiquette QR :' : 'QR Bag Tag:'}</span>
                      <span className="font-bold text-[11px]">{isZh ? '吊牌 #GR-8841' : isFr ? 'Étiquette #GR-8841' : 'Tag #GR-8841'}</span>
                    </div>
                    <span className="text-[10px] text-emerald-600 font-bold">{isZh ? '已启用' : isFr ? 'Active' : 'Active'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
            </div>
          )}
      </section>

      {/* ================= SECTION 5: AIRLINE BAGGAGE & FEE CALCULATOR SPOTLIGHT ================= */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('fee-spotlight')}
          aria-expanded={!!openSections['fee-spotlight']}
          aria-controls="section-fee-spotlight"
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
              <Calculator className="w-3.5 h-3.5 text-purple-600" />
              <span>{isZh ? '免费行李情报工具' : isFr ? 'Info bagages gratuite' : 'Free Baggage Intelligence'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isZh ? `对比 ${ACTIVE_AIRLINE_COUNT} 家现役航空（+${ARCHIVED_AIRLINE_COUNT} 份归档指南）并估算行李费用` : isFr ? `Comparez ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée) et calculez vos frais` : `Compare ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived) & Calculate Baggage Fees`}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
            <span>{isZh ? (openSections['fee-spotlight'] ? '收起' : '展开阅读') : isFr ? (openSections['fee-spotlight'] ? 'Masquer' : 'En savoir plus') : (openSections['fee-spotlight'] ? 'Hide' : 'Read more')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['fee-spotlight'] ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {openSections['fee-spotlight'] && (
          <div id="section-fee-spotlight" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? '别等到机场值机柜台才发现托运 2 件行李要多花多少钱。我们的行李费用计算器结合国内与国际航线、会员等级以及票价类型，助您行前精确测算。'
                    : isFr
                      ? 'N’attendez pas au comptoir pour savoir combien coûteront 2 bagages enregistrés sur votre trajet. Notre calculateur tient compte de la liaison intérieure ou internationale, du statut élite et de la classe tarifaire.'
                      : 'Don’t wait until the check-in desk to find out what 2 checked bags will cost on your specific route. Our Baggage Fee Calculator accounts for domestic vs international routes, elite status, and fare classes.'}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={lPath('/baggage-fee-calculator/')}
                    className="h-11 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all"
                  >
                    <Calculator className="w-4 h-4" />
                    <span>{isZh ? '打开行李费用计算器' : isFr ? 'Ouvrir le calculateur de frais' : 'Open Baggage Fee Calculator'}</span>
                  </a>
                  <a
                    href={lPath('/airlines/')}
                    className="h-11 px-6 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-200 dark:border-slate-700 transition-all"
                  >
                    <Plane className="w-4 h-4 text-purple-600" />
                    <span>{isZh ? `浏览 ${ACTIVE_AIRLINE_COUNT} 家现役航司（+${ARCHIVED_AIRLINE_COUNT} 归档）` : isFr ? `Parcourir ${ACTIVE_AIRLINE_COUNT} compagnies (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `Browse ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived)`}</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900 dark:text-white">Air Canada</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">{isZh ? '已公开费率' : isFr ? 'Publié' : 'Published'}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isZh ? '随身：Standard+ 免费 / 北美 Basic 仅限个人物品' : isFr ? 'Cabine : Gratuit (Standard+) / Base AN article personnel seulement' : 'Carry-on: Free (Standard+) / Basic NA personal only'}
                  </div>
                  <div className="text-[11px] font-semibold text-purple-600">
                    {isZh
                      ? '托运：第 1 件 $45 CAD · 第 2 件 $60（北美/阳光 Basic/Standard；跨大西洋 Basic：$90 CAD · Flex+：$0）'
                      : isFr
                        ? 'Enregistré : 45 $ CAD 1er sac · 60 $ CAD 2e (Écono Base/Standard Amérique du Nord et Soleil ; Base Transatlantique : 90 $ CAD · Flex+ : 0 $)'
                        : 'Checked: $45 CAD 1st bag · $60 CAD 2nd (Basic/Standard North America & Sun; Transatlantic Basic: $90 CAD · Flex+: $0)'}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900 dark:text-white">WestJet</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">{isZh ? '已公开费率' : isFr ? 'Publié' : 'Published'}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isZh ? '随身：Econo+ 免费 / UltraBasic 不含' : isFr ? 'Cabine : Gratuit (Écono+) / UltraBase exclu' : 'Carry-on: Free (Econo+) / UltraBasic excluded'}
                  </div>
                  <div className="text-[11px] font-semibold text-purple-600">
                    {isZh
                      ? '托运：预付第 1 件 ~$40 CAD（加拿大/美国/阳光 Econo；跨大西洋 Econo：$45 CAD · EconoFlex 与亚洲线：$0）'
                      : isFr
                        ? 'Enregistré : ~40 $ CAD prépayé 1er sac (Écono Canada, É.-U. et Soleil ; Écono Transatlantique : 45 $ CAD · ÉconoFlex et Asie : 0 $)'
                        : 'Checked: ~$40 CAD prepaid 1st bag (Econo Canada, US & Sun; Transatlantic Econo: $45 CAD · EconoFlex & Asia: $0)'}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900 dark:text-white">United Airlines</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">{isZh ? '已公开费率' : isFr ? 'Publié' : 'Published'}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isZh ? 'Basic Economy：不可携带头顶行李架拉杆箱' : isFr ? 'Économie de base : pas de valise à roulettes en cabine' : 'Basic Economy: No overhead roller'}
                  </div>
                  <div className="text-[11px] font-semibold text-purple-600">
                    {isZh
                      ? '登机口处置费：$75 · 托运预付 $45（美国及北美 Basic/Economy；长途欧洲/亚洲/南美线：$0）'
                      : isFr
                        ? 'Frais à la porte : 75 $ · Enregistré prépayé : 45 $ (Base/Économie É.-U. et Amérique du Nord ; Long-courrier Europe/Asie/Am. du Sud : 0 $)'
                        : 'Gate-handling fee: $75 · Checked $45 prepaid (Basic/Economy US & North America; Long-haul Europe/Asia/SA: $0)'}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900 dark:text-white">Delta Air Lines</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">{isZh ? '已公开费率' : isFr ? 'Publié' : 'Published'}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isZh ? '随身：免费（22 x 14 x 9 in，无数字限重）' : isFr ? 'Cabine : Gratuit (22 x 14 x 9 po, aucune limite de poids)' : 'Carry-on: Free (22 x 14 x 9 in, no weight limit)'}
                  </div>
                  <div className="text-[11px] font-semibold text-purple-600">
                    {isZh
                      ? '托运：第 1 件 $45 · 第 2 件 $55（美国及北美 Basic/Main Cabin；跨大西洋/亚洲 Main Cabin：$0）'
                      : isFr
                        ? 'Enregistré : 45 $ 1er sac · 55 $ 2e (Base/Cabine Principale É.-U. et Amérique du Nord ; Transatlantique/Asie Cabine Principale : 0 $)'
                        : 'Checked: $45 1st bag · $55 2nd (Basic/Main Cabin US & North America; Transatlantic/Asia Main Cabin: $0)'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================= SECTION 6: SMART PACKING & LUGGAGE TARE WEIGHT ================= */}
      <section className="rounded-3xl bg-slate-900 text-white border border-slate-700 shadow-lg overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('smart-tare')}
          aria-expanded={!!openSections['smart-tare']}
          aria-controls="section-smart-tare"
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-white/5 transition-colors cursor-pointer"
        >
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-800/80 border border-purple-400/40 text-[11px] font-black uppercase tracking-wider text-purple-200">
              <Scale className="w-3.5 h-3.5 text-purple-300" />
              <span>{isZh ? '智能空箱自重技术' : isFr ? 'Technologie tare intelligente' : 'Smart Tare Technology'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight">
              {isZh ? '空箱并非没有重量：自动扣除 5.5–10.5 lb 空箱自重（皮重）' : isFr ? 'Une valise vide pèse déjà : déduisez 5,5 à 10,5 lb automatiquement' : 'Empty Suitcases Aren’t Weightless: Deduct 5.5–10.5 lbs Automatically'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-200 shrink-0 px-3 py-1.5 rounded-xl bg-white/10 border border-white/20">
            <span>{isZh ? (openSections['smart-tare'] ? '收起' : '展开阅读') : isFr ? (openSections['smart-tare'] ? 'Masquer' : 'En savoir plus') : (openSections['smart-tare'] ? 'Hide' : 'Read more')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['smart-tare'] ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {openSections['smart-tare'] && (
          <div id="section-smart-tare" className="px-5 sm:px-6 pb-6 sm:pb-8 pt-4 border-t border-white/15 space-y-6 animate-in fade-in duration-200">
            <p className="text-sm sm:text-base text-purple-200 leading-relaxed max-w-3xl">
              {isZh
                ? '航司规定单件限重 50 lb（23 kg）时，连同空箱本身都算在总重之内。常见拉杆箱空箱自重（皮重）预设为：随身箱 5.5–7.0 lb、托运行李箱 8.5–10.5 lb（个人物品包 1.5–3.0 lb）。GateReady 会自动计入箱体空重，让您告别超重罚金。'
                : isFr
                  ? 'Lorsqu’une compagnie fixe la limite à 50 lb (23 kg), le poids de votre valise elle-même est inclus. Les préréglages de tare sont de 5,5 à 7,0 lb en cabine et 8,5 à 10,5 lb en soute (1,5 à 3,0 lb pour un article personnel). GateReady soustrait le poids à vide pour éviter les surprises.'
                  : "When an airline says your bag limit is 50 lbs (23 kg), that includes the weight of your suitcase itself. Standard rolling suitcase tare presets are 5.5–7.0 lbs for carry-ons and 8.5–10.5 lbs for checked suitcases (1.5–3.0 lbs for personal items). GateReady factors in your bag's empty tare weight so you never get caught over the limit."}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2">
                <div className="text-amber-300 font-black text-2xl">{isZh ? '10.5 lb' : isFr ? '10,5 lb' : '10.5 lbs'}</div>
                <div className="text-xs font-bold text-white">{isZh ? '硬壳托运箱' : isFr ? 'Valise rigide enregistrée' : 'Hard-Shell Checked Suitcase'}</div>
                <p className="text-[11px] text-purple-200">
                  {isZh
                    ? '空箱即占 50 lb 托运额度的 21%（软面布包约占 8.5 lb）。'
                    : isFr
                      ? 'Consomme 21 % d’une franchise de 50 lb (8,5 lb pour un sac en tissu).'
                      : 'Consumes 21% of a 50 lb checked allowance (8.5 lbs for fabric checked bags).'}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2">
                <div className="text-emerald-300 font-black text-2xl">{isZh ? '7.0 lb' : isFr ? '7,0 lb' : '7.0 lbs'}</div>
                <div className="text-xs font-bold text-white">{isZh ? '硬壳随身拉杆箱' : isFr ? 'Valise rigide de cabine' : 'Hard-Shell Carry-On Roller'}</div>
                <p className="text-[11px] text-purple-200">
                  {isZh
                    ? '在限重 22 lb 的随身标准下即占 32%（软面布箱约 5.5 lb）。'
                    : isFr
                      ? 'Consomme 32 % d’une limite de 22 lb en cabine (5,5 lb en tissu).'
                      : 'Consumes 32% of a 22 lb carry-on limit on capped airlines (5.5 lbs for fabric).'}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2">
                <div className="text-fuchsia-300 font-black text-2xl">{isZh ? '告别意外收费' : isFr ? '0 frais surprise' : '0 Surprise Fees'}</div>
                <div className="text-xs font-bold text-white">{isZh ? 'GateReady 皮重自动扣除' : isFr ? 'Suivi de tare GateReady' : 'With GateReady Tare Tracking'}</div>
                <p className="text-[11px] text-purple-200">
                  {isZh
                    ? '扣除空箱后精准呈现还能安全装入多少衣物。'
                    : isFr
                      ? 'La déduction automatique révèle la capacité nette restante pour vos effets.'
                      : 'Automatic tare deduction gives you the exact net capacity left for clothes.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================= SECTION 7: FAMILY & MULTI-TRAVELLER BENEFITS ================= */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('family-balance')}
          aria-expanded={!!openSections['family-balance']}
          aria-controls="section-family-balance"
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
              <Users className="w-3.5 h-3.5 text-purple-600" />
              <span>{isZh ? '多人协同打包' : isFr ? 'Coordination multi-voyageurs' : 'Multi-Traveler Coordination'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isZh ? '家庭或结伴出行？多箱重量智能匀重分摊' : isFr ? 'Vous voyagez en famille ou à deux ? Répartissez le poids.' : 'Traveling with Family or Companions? Balance Weight Across Bags.'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
            <span>{isZh ? (openSections['family-balance'] ? '收起' : '展开阅读') : isFr ? (openSections['family-balance'] ? 'Masquer' : 'En savoir plus') : (openSections['family-balance'] ? 'Hide' : 'Read more')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['family-balance'] ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {openSections['family-balance'] && (
          <div id="section-family-balance" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isZh
                    ? '家庭出行时常见大人的行李超重到 54 lb，而孩子的箱子却只有 28 lb。GateReady 将全家的行李汇入同一总览视图，在去机场前就能帮您智能调配重物。'
                    : isFr
                      ? 'En famille, une valise atteint souvent 54 lb (surpoids) tandis qu’une autre ne pèse que 28 lb. GateReady rassemble tous les sacs dans une vue globale et propose un rééquilibrage intelligent avant le départ pour l’aéroport.'
                      : 'Family trips often result in one parent’s bag weighing 54 lbs (overweight) while a child’s suitcase weighs only 28 lbs. GateReady lets you manage all bags in one master view and suggests intelligent rebalancing before leaving for the airport.'}
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '将每件行李箱和个人物品明确分配给对应家庭成员' : isFr ? 'Attribuez chaque valise et article personnel à un membre du groupe' : 'Assign suitcases and personal items to specific family members'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isZh ? '即时重分配建议：将 4 lb 物品挪到 2 号箱即可免除超重罚款' : isFr ? 'Suggestions instantanées : déplacez 4 lb vers le sac 2 pour éviter les pénalités' : 'Instant rebalance suggestions: transfer 4 lbs to Bag 2 to eliminate penalties'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>
                      {isZh
                        ? `Gold 方案支持 2 位旅伴实时协同（${planDefs.GOLD.formattedMonthly}/月 · ${planDefs.GOLD.formattedYearly}/年），Platinum 方案支持不限人数与设备共享（${planDefs.PLATINUM.formattedMonthly}/月 · ${planDefs.PLATINUM.formattedYearly}/年）`
                        : isFr
                          ? `Synchro compagnon en direct pour 2 voyageurs sur Gold (${planDefs.GOLD.formattedMonthly}/mois · ${planDefs.GOLD.formattedYearly}/an) et partage familial illimité sur Platinum (${planDefs.PLATINUM.formattedMonthly}/mois · ${planDefs.PLATINUM.formattedYearly}/an)`
                          : `Live companion sync for 2 travelers on Gold (${planDefs.GOLD.formattedMonthly}/mo · ${planDefs.GOLD.formattedYearly}/yr) and unlimited family sharing across devices on Platinum (${planDefs.PLATINUM.formattedMonthly}/mo · ${planDefs.PLATINUM.formattedYearly}/yr)`}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="text-xs font-black uppercase text-slate-500 tracking-wider">
                  {isZh ? '家庭多箱智能匀重演示' : isFr ? 'Rééquilibrage familial intelligent' : 'Smart Family Bag Balancing'}
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-rose-900 dark:text-rose-200">
                      {isZh ? '1 号箱（爸爸的行李箱）' : isFr ? 'Sac 1 (Valise de papa)' : "Bag 1 (Dad's Spinner)"}
                    </div>
                    <div className="text-[11px] text-rose-700 dark:text-rose-300">
                      {isZh ? '54.2 lb · 超出 50 lb 限额 4.2 lb' : isFr ? '54,2 lb · 4,2 lb au-dessus de 50 lb' : '54.2 lbs · 4.2 lbs over 50 lb limit'}
                    </div>
                  </div>
                  <span className="text-[10px] font-black bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200 px-2 py-1 rounded-md">
                    {isZh ? '⚠ 已超重' : isFr ? '⚠ Surpoids' : '⚠ Overweight'}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      {isZh ? '2 号箱（孩子的行李箱）' : isFr ? 'Sac 2 (Valise des enfants)' : "Bag 2 (Kids' Spinner)"}
                    </div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                      {isZh ? '32.0 lb · 还有 18.0 lb 可用空间' : isFr ? '32,0 lb · 18,0 lb de marge disponible' : '32.0 lbs · 18.0 lbs available capacity'}
                    </div>
                  </div>
                  <span className="text-[10px] font-black bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-2 py-1 rounded-md">
                    {isZh ? '✓ 尚余 18 lb' : isFr ? '✓ 18 lb libres' : '✓ 18 lbs Free'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800 text-xs text-purple-900 dark:text-purple-200 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>
                    {isZh
                      ? <><strong>GateReady 建议：</strong>将冬靴（4.5 lb）从 1 号箱移入 2 号箱，即可直接省下 $100 超重罚金！</>
                      : isFr
                        ? <><strong>Recommandation GateReady :</strong> Déplacez les bottes d’hiver (4,5 lb) du sac 1 vers le sac 2 pour économiser 100 $ en frais d’excédent !</>
                        : <><strong>GateReady Recommendation:</strong> Move heavy winter boots (4.5 lbs) from Bag 1 to Bag 2 to save $100 in excess fees!</>}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================= SECTION 8: SUBSCRIPTION COMPARISON PREVIEW ================= */}
      {!isPro && (
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('plans-preview')}
          aria-expanded={!!openSections['plans-preview']}
          aria-controls="section-plans-preview"
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5 text-purple-600" />
              <span>{isZh ? '公开透明定价' : isFr ? 'Simple et transparent' : 'Honest & Transparent'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isZh ? '为每位旅客量身定制的清晰方案' : isFr ? 'Des forfaits clairs pour chaque type de voyageur' : 'Simple Plans for Every Type of Traveler'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
            <span>{isZh ? (openSections['plans-preview'] ? '收起' : '展开阅读') : isFr ? (openSections['plans-preview'] ? 'Masquer' : 'En savoir plus') : (openSections['plans-preview'] ? 'Hide' : 'Read more')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['plans-preview'] ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {openSections['plans-preview'] && (
          <div id="section-plans-preview" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-200">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {isZh
                ? '100% 免费起步，无需绑定信用卡。需要更多同行旅客或同步行程时随时升级 — 所有付费方案均通过 Stripe 以加元（CA$ / CAD）结算。'
                : isFr
                  ? 'Commencez 100 % gratuitement sans carte bancaire. Passez à un forfait supérieur quand vous ajoutez des voyageurs ou des voyages actifs — tous les forfaits payants sont facturés en dollars canadiens ($ CA / CAD) via Stripe.'
                  : 'Start 100% free with no credit card required. Upgrade whenever you need more travelers or active trips — all paid plans are billed in Canadian dollars (CA$ / CAD) via Stripe.'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <div className="text-xs font-black uppercase text-slate-500">{planDefs.FREE.name}</div>
                <div className="text-3xl font-black text-slate-900 dark:text-white">{planDefs.FREE.formattedMonthly}</div>
                <div className="text-xs text-slate-500">{isZh ? '永久免费 · 无需信用卡' : isFr ? 'Toujours gratuit · Aucune carte requise' : 'Forever · No Card Needed'}</div>
                <ul className="text-xs space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  {planDefs.FREE.features.map((feat) => (
                    <li key={feat}>✓ {feat}</li>
                  ))}
                </ul>
              </div>

              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-900 shadow-md space-y-3">
                <div className="text-xs font-black uppercase text-purple-600">{planDefs.SILVER.name}</div>
                <div className="text-3xl font-black text-slate-900 dark:text-white">{planDefs.SILVER.formattedMonthly} <span className="text-xs text-slate-500">{isZh ? '/月' : isFr ? '/mois' : '/mo'}</span></div>
                <div className="text-xs text-slate-500">{isZh ? `或 ${planDefs.SILVER.formattedYearly} /年` : isFr ? `ou ${planDefs.SILVER.formattedYearly} /an` : `or ${planDefs.SILVER.formattedYearly} /year`}</div>
                <ul className="text-xs space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  {planDefs.SILVER.features.map((feat, idx) => (
                    <li key={feat} className={idx === 2 ? 'font-bold text-slate-900 dark:text-white' : undefined}>
                      ✓ {feat}
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-2">
                  {feeMathStatement}
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-amber-500/10 dark:bg-amber-950/30 border-2 border-amber-500 shadow-xl space-y-3 relative">
                <span className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black uppercase">
                  {isZh ? '热门之选' : isFr ? 'Populaire' : 'Popular'}
                </span>
                <div className="text-xs font-black uppercase text-amber-600">{planDefs.GOLD.name}</div>
                <div className="text-3xl font-black text-slate-900 dark:text-white">{planDefs.GOLD.formattedMonthly} <span className="text-xs text-slate-500">{isZh ? '/月' : isFr ? '/mois' : '/mo'}</span></div>
                <div className="text-xs text-slate-500">{isZh ? `或 ${planDefs.GOLD.formattedYearly} /年` : isFr ? `ou ${planDefs.GOLD.formattedYearly} /an` : `or ${planDefs.GOLD.formattedYearly} /year`}</div>
                <ul className="text-xs space-y-1.5 pt-2 border-t border-amber-200 dark:border-amber-900/60 text-slate-700 dark:text-slate-300">
                  {planDefs.GOLD.features.map((feat, idx) => (
                    <li key={feat} className={idx < 2 ? 'font-bold text-slate-900 dark:text-white' : undefined}>
                      ✓ {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900 shadow-md space-y-3">
                <div className="text-xs font-black uppercase text-indigo-600">{planDefs.PLATINUM.name}</div>
                <div className="text-3xl font-black text-slate-900 dark:text-white">{planDefs.PLATINUM.formattedMonthly} <span className="text-xs text-slate-500">{isZh ? '/月' : isFr ? '/mois' : '/mo'}</span></div>
                <div className="text-xs text-slate-500">{isZh ? `或 ${planDefs.PLATINUM.formattedYearly} /年` : isFr ? `ou ${planDefs.PLATINUM.formattedYearly} /an` : `or ${planDefs.PLATINUM.formattedYearly} /year`}</div>
                <ul className="text-xs space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  {planDefs.PLATINUM.features.map((feat, idx) => (
                    <li key={feat} className={idx === 0 ? 'font-bold text-slate-900 dark:text-white' : undefined}>
                      ✓ {feat}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={onOpenPricing}
                className="text-xs sm:text-sm font-bold text-purple-600 hover:text-purple-700 underline cursor-pointer"
              >
                <span>{isZh ? '查看完整方案对比表与 14 天退款保证详情 →' : isFr ? 'Voir le tableau comparatif complet et la garantie de 14 jours →' : 'View full plan comparison table and 14-day guarantee details →'}</span>
              </button>
            </div>
          </div>
        )}
      </section>
      )}

      {/* ================= SECTION 10: FREQUENTLY ASKED QUESTIONS ================= */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('faqs')}
          aria-expanded={!!openSections['faqs']}
          aria-controls="section-faqs"
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
              <HelpCircle className="w-3.5 h-3.5 text-purple-600" />
              <span>{isZh ? '还有疑问？' : isFr ? 'Des questions ?' : 'Got Questions?'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isZh ? '常见问题解答' : isFr ? 'Foire aux questions' : 'Frequently Asked Questions'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
            <span>{isZh ? (openSections['faqs'] ? '收起' : '展开阅读') : isFr ? (openSections['faqs'] ? 'Masquer' : 'En savoir plus') : (openSections['faqs'] ? 'Hide' : 'Read more')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['faqs'] ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {openSections['faqs'] && (
          <div id="section-faqs" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-200">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {isZh
                ? '关于 GateReady、免费工具以及各订阅方案的详细解答。'
                : isFr
                  ? 'Tout ce qu’il faut savoir sur GateReady, nos outils gratuits et nos forfaits.'
                  : 'Everything you need to know about GateReady, our free tools, and plan tiers.'}
            </p>

            <div className="max-w-3xl mx-auto space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div 
                    key={faq.q}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 overflow-hidden shadow-xs transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full p-4.5 text-left font-bold text-xs sm:text-sm text-slate-900 dark:text-white flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-850"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-purple-600' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-4.5 pb-4.5 pt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

            </div>
          )}
        </section>
      </div>

    </div>
  );
};
