import React from 'react';
import { 
  Receipt, 
  ShieldCheck, 
  ArrowRight, 
  Plane,
  Scale,
  ExternalLink,
  Wallet
} from 'lucide-react';
import { AdPlacement } from './AdPlacement';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuthOptional } from '../context/AuthContext';
import { useSubscriptionOptional } from '../context/SubscriptionContext';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';

interface LandingQuickCheckersProps {
  onBuildPackingList?: (config: {
    carrier: string;
    seatClass: string;
    checkedCount: number;
    carryOnCount: number;
  }) => void;
  onPlanTrip?: (destinationCity: string) => void;
}

const LandingQuickCheckersComponent: React.FC<LandingQuickCheckersProps> = () => {
  const { isFr, isZh, lPath } = useLanguage();
  const auth = useAuthOptional();
  const sub = useSubscriptionOptional();
  const isPro = sub?.isPro ?? false;
  const isAccountResolving = Boolean(auth?.loading || sub?.isResolvingTier);

  return (
    <section className="w-full max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-6 sm:py-8" id="travel-requirements-hub">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-8 space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-[11px] font-black uppercase tracking-wider">
          <Plane className="w-3.5 h-3.5" />
          <span>
            {isZh
              ? '独立出行查询工具 · 无需注册登录'
              : isFr
                ? 'Vérificateurs de voyage autonomes · Aucun compte requis'
                : 'Standalone Travel Checkers · No Account Needed'}
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? '各航司行李收费、行李额度与出入境要求速查'
            : isFr
              ? 'Frais de bagages par compagnie, franchises et exigences d’entrée'
              : 'Baggage Fees by Airline, Luggage Allowances & Entry Requirements'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {isZh
            ? '无需创建行程，即可立即查询航司公布的托运行李费率与护照有效期规定。'
            : isFr
              ? 'Consultez dès maintenant les frais de bagages enregistrés publiés et les règles de validité de passeport avant de créer un voyage.'
              : 'Look up published airline checked luggage fees and passport validity rules right now before creating a trip.'}
        </p>
      </div>

      {/* Clean 2x2 Card Hub: One click to each standalone tool */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch max-w-5xl mx-auto">
        
        {/* Card 1: Baggage Fee Calculator */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-lg hover:shadow-xl hover:border-purple-400 dark:hover:border-purple-700 transition-all p-6 sm:p-8 flex flex-col justify-between group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/25 group-hover:scale-105 transition-transform">
                <Receipt className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 rounded-full border border-purple-200 dark:border-purple-800">
                {isZh ? `${ACTIVE_AIRLINE_COUNT} 家在营 · ${ARCHIVED_AIRLINE_COUNT} 家归档` : isFr ? `${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée` : `${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived`}
              </span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isZh ? '行李费用计算器' : isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}
              </h3>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5">
                {isZh ? '基于公开航司费率表测算' : isFr ? 'Grilles tarifaires publiées des transporteurs' : 'Published Carrier Fare Tables'}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isZh
                ? `计算 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份归档指南）的托运行李与随身行李收费，对比不同票价等级包含额度并估算总费用。`
                : isFr
                  ? `Calculez les frais de bagages enregistrés et de cabine sur ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée), comparez les classes tarifaires et estimez vos coûts totaux.`
                  : `Calculate checked and carry-on luggage fees across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide), compare fare-family inclusions, and estimate total costs.`}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-purple-100 dark:border-purple-900/40">
            <a
              href={lPath('/baggage-fee-calculator')}
              className="w-full h-11 px-5 rounded-2xl bg-purple-600 hover:bg-purple-700 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-purple-600/20 transition-all cursor-pointer"
            >
              <span>{isZh ? '打开行李费用计算器' : isFr ? 'Ouvrir le calculateur de frais' : 'Open Baggage Fee Calculator'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>

        {/* Card 2: Entry Requirements Quick-Check */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-lg hover:shadow-xl hover:border-purple-400 dark:hover:border-purple-700 transition-all p-6 sm:p-8 flex flex-col justify-between group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/25 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 rounded-full border border-purple-200 dark:border-purple-800">
                {isZh ? '加拿大与美国护照' : isFr ? 'Passeports CA et É.-U.' : 'CA & US Passports'}
              </span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isZh ? '出入境要求快速核查' : isFr ? 'Vérificateur rapide d’exigences d’entrée' : 'Entry Requirements Quick-Check'}
              </h3>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5">
                {isZh ? '官方政府出入境门户' : isFr ? 'Portails gouvernementaux officiels' : 'Official Government Portals'}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isZh
                ? '查询加拿大和美国护照持有人的护照有效期要求、签证或 ETA 规定以及官方政府旅行提醒。'
                : isFr
                  ? 'Vérifiez les règles de validité du passeport, les exigences de visa et les avis gouvernementaux officiels pour les passeports canadiens et américains.'
                  : 'Check passport validity rules, visa requirements, and official government advisories for Canadian and US passport holders.'}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-purple-100 dark:border-purple-900/40">
            <a
              href={lPath('/entry-requirements')}
              className="w-full h-11 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer border border-slate-700/30"
            >
              <span>{isZh ? '查询出入境要求' : isFr ? 'Vérifier les exigences d’entrée' : 'Check Entry Requirements'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>

        {/* Card 3: Aircraft Cabin Intel */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-lg hover:shadow-xl hover:border-purple-400 dark:hover:border-purple-700 transition-all p-6 sm:p-8 flex flex-col justify-between group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-600/25 group-hover:scale-105 transition-transform">
                <Plane className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-full border border-indigo-200 dark:border-indigo-800">
                {isZh ? `${CABIN_INTEL_FAMILY_COUNT} 类主力机型` : isFr ? `${CABIN_INTEL_FAMILY_COUNT} familles d’appareils` : `${CABIN_INTEL_FAMILY_COUNT} Aircraft Families`}
              </span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isZh ? '客舱与机型空间信息' : isFr ? 'Infos cabine d’avion' : 'Aircraft Cabin Intel'}
              </h3>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5">
                {isAccountResolving
                  ? (isZh
                      ? '头顶行李架空间、座椅间距与电源插座'
                      : isFr
                        ? 'Capacité des coffres, sièges et prises'
                        : 'Overhead Bins, Seat Dimensions & Power')
                  : isPro
                    ? (isZh
                        ? `已包含全部 ${CABIN_INTEL_FAMILY_COUNT} 类机型`
                        : isFr
                          ? `Les ${CABIN_INTEL_FAMILY_COUNT} familles incluses`
                          : `All ${CABIN_INTEL_FAMILY_COUNT} families included`)
                    : (isZh
                        ? `Boeing 737 免费体验 · Silver+ 解锁全部 ${CABIN_INTEL_FAMILY_COUNT} 类机型`
                        : isFr
                          ? `Boeing 737 gratuit · ${CABIN_INTEL_FAMILY_COUNT} familles sur Silver+`
                          : `Boeing 737 Free Preview · ${CABIN_INTEL_FAMILY_COUNT} on Silver+`)}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isZh
                ? '查看头顶行李架空间、标准随身箱兼容性（21.5 × 15.5 × 9 in）、常见座椅间距/宽度以及座椅下方 USB/交流电源插座配置。'
                : isFr
                  ? 'Vérifiez l’espace dans les coffres, le format cabine standard (21,5 × 15,5 × 9 po), les dimensions typiques des sièges et les prises électriques.'
                  : 'Check overhead bin space, standard carry-on fit (21.5 × 15.5 × 9 in), typical seat pitch and width, and underseat USB/AC outlets.'}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-purple-100 dark:border-purple-900/40">
            <a
              href={lPath('/cabin-intel')}
              className="w-full h-11 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <span>{isZh ? '查看客舱信息' : isFr ? 'Explorer les infos cabine' : 'Explore Cabin Intel'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>

        {/* Card 5: Cash-or-Card Destination Guides */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-lg hover:shadow-xl hover:border-purple-400 dark:hover:border-purple-700 transition-all p-6 sm:p-8 flex flex-col justify-between group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/25 group-hover:scale-105 transition-transform">
                <Wallet className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                {isZh ? `${CASH_OR_CARD_COUNTRY_COUNT} 个国家/地区 · 免费` : isFr ? `${CASH_OR_CARD_COUNTRY_COUNT} pays · Gratuit` : `${CASH_OR_CARD_COUNTRY_COUNT} Countries · Free`}
              </span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isZh ? '目的地现金还是刷卡指南' : isFr ? 'Argent comptant ou carte' : 'Cash-or-Card Guides'}
              </h3>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5">
                {isZh ? '小费习惯、ATM 取现与 DCC 动态货币转换避坑' : isFr ? 'Pourboires, guichets et frais DCC' : 'Tipping, ATMs & DCC Fee Traps'}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isZh
                ? `提前了解 ${CASH_OR_CARD_COUNTRY_COUNT} 个目的地的非接触刷卡普及度与现金准备建议，含每日现金预算、当地小费规范及 ATM / 汇率陷阱提醒。`
                : isFr
                  ? `Sachez quand payer sans contact ou en espèces dans ${CASH_OR_CARD_COUNTRY_COUNT} destinations, avec budget quotidien conseillé, pourboires et conseils de change.`
                  : `Know when to tap or carry cash across ${CASH_OR_CARD_COUNTRY_COUNT} countries, with suggested daily cash budgets, local tipping norms, and ATM/DCC tips.`}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-purple-100 dark:border-purple-900/40">
            <a
              href={lPath('/cash-or-card')}
              className="w-full h-11 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <span>{isZh ? `浏览 ${CASH_OR_CARD_COUNTRY_COUNT} 国指南` : isFr ? `Consulter les ${CASH_OR_CARD_COUNTRY_COUNT} pays` : `Browse ${CASH_OR_CARD_COUNTRY_COUNT} Country Guides`}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>
      </div>

      {/* Non-intrusive ad placement below the hub */}
      <AdPlacement slotId="ad-slot-landing-fee-checker" format="inline" className="mt-8" />
    </section>
  );
};

export const LandingQuickCheckers = React.memo(LandingQuickCheckersComponent);
