import React from 'react';
import {
  Gift,
  Crown
} from 'lucide-react';
import { SocialLinks } from './SocialLinks';
import { useSubscriptionOptional } from '../context/SubscriptionContext';
import { useLanguage, LanguageSwitcher } from '../i18n/LanguageContext';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES
} from '../data/airlineGuidesData';

interface AppFooterProps {
  onOpenPricing?: () => void;
  onOpenReferral?: () => void;
  onOpenAirlineGuides?: () => void;
}

export const AppFooter: React.FC<AppFooterProps> = ({
  onOpenPricing,
  onOpenReferral,
  onOpenAirlineGuides
}) => {
  const subscription = useSubscriptionOptional();
  const { isFr, isZh, lPath } = useLanguage();
  const isPro = subscription?.isPro ?? false;

  return (
    <footer className="w-full mt-auto border-t border-purple-100 dark:border-purple-950/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md py-8 px-4 sm:px-6 lg:px-8 xl:px-10 text-xs text-slate-500 dark:text-slate-400">
      <div className="w-full max-w-[1600px] mx-auto space-y-6">

        {/* Top: Brand info & Mission */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-4 border-b border-purple-100/70 dark:border-slate-800/80">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
            <a
              href={lPath('/')}
              aria-label={
                isZh
                  ? 'GateReady – 返回首页'
                  : isFr
                    ? 'GateReady – Retour à la page d’accueil'
                    : 'GateReady – Return to homepage'
              }
              className="flex items-center gap-1.5 hover:opacity-90 transition-opacity rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            >
              <span className="font-black text-sm text-slate-900 dark:text-white">
                Gate<span className="text-purple-600 dark:text-purple-400">Ready</span>.ca
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-1.5 py-0.2 rounded">
                2026
              </span>
            </a>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isZh
                ? `校准空箱自重（皮重）称重仪表、美加 TSA / CATSA 3-1-1 液体合规检查与 ${TOTAL_AIRLINE_POLICY_ENTRIES} 份航司政策指南（${ACTIVE_AIRLINE_COUNT} 家在营航司，${ARCHIVED_AIRLINE_COUNT} 份已归档指南）。`
                : isFr
                  ? `Balances à bagages calibrées avec poids à vide (tare), conformité TSA / ACSTA 3-1-1 et ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes (${ACTIVE_AIRLINE_COUNT} actives, ${ARCHIVED_AIRLINE_COUNT} archivée).`
                  : `Calibrated luggage tare weight meters, US TSA 3-1-1 & Canadian CATSA compliance, and ${TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries (${ACTIVE_AIRLINE_COUNT} active carriers, ${ARCHIVED_AIRLINE_COUNT} archived guide).`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {onOpenReferral && (
              <button
                type="button"
                onClick={onOpenReferral}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold text-xs hover:from-purple-600 hover:to-indigo-700 transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <Gift className="w-3.5 h-3.5 text-amber-200" />
                <span>
                  {isZh ? '推荐好友（赠 1 个月会员）' : isFr ? 'Parrainer un ami (1 mois gratuit)' : 'Refer a Friend (Get 1 Mo Free)'}
                </span>
              </button>
            )}

            {!isPro && (onOpenPricing ? (
              <button
                type="button"
                onClick={onOpenPricing}
                className="text-purple-600 dark:text-purple-400 font-bold hover:underline cursor-pointer flex items-center gap-1"
              >
                <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>
                  {isZh ? '方案 CA$1.99/月起' : isFr ? 'Forfaits dès 1,99 $ CA/mois' : 'Plans from CA$1.99/mo'}
                </span>
              </button>
            ) : (
              <a
                href={lPath('/pricing/')}
                className="text-purple-600 dark:text-purple-400 font-bold hover:underline flex items-center gap-1"
              >
                <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>
                  {isZh ? '方案 CA$1.99/月起' : isFr ? 'Forfaits dès 1,99 $ CA/mois' : 'Plans from CA$1.99/mo'}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Middle: Consolidated Site Directory Links (3 Columns) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 pb-2 text-xs">
          {/* Column 1: Tools */}
          <div className="space-y-2">
            <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-purple-700 dark:text-purple-400">
              {isZh ? '实用工具' : isFr ? 'Outils' : 'Tools'}
            </h3>
            <ul className="space-y-1.5 font-medium text-slate-600 dark:text-slate-300 text-[11px] sm:text-xs">
              <li>
                <a href={lPath('/airlines/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '航空公司行李指南' : isFr ? 'Guides des bagages par compagnie' : 'Airline Baggage Guides'}
                </a>
              </li>
              <li>
                <a href={lPath('/baggage-fee-calculator/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '行李费用计算器' : isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}
                </a>
              </li>
              <li>
                <a href={lPath('/tsa-liquids-checker/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? 'TSA / CATSA 液体安检检查器' : isFr ? 'Vérificateur de liquides TSA / ACSTA' : 'TSA & CATSA Liquids Checker'}
                </a>
              </li>
              <li>
                <a href={lPath('/carry-on-checker/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '随身行李尺寸检查器' : isFr ? 'Vérificateur de gabarit cabine' : 'Carry-On Size Checker'}
                </a>
              </li>
              <li>
                <a href={lPath('/personal-item-checker/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '个人物品尺寸检查器' : isFr ? 'Vérificateur article personnel' : 'Personal-Item Size Checker'}
                </a>
              </li>
              <li>
                <a href={lPath('/one-bag-every-airline/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '一包测全球航司' : isFr ? 'Un sac, toutes les compagnies' : 'One Bag, Every Airline'}
                </a>
              </li>
              <li>
                <a href={lPath('/packing-list-7-day/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '7 天打包清单' : isFr ? 'Liste de vérification 7 jours' : '7-Day Packing List'}
                </a>
              </li>
              <li>
                <a href={lPath('/outfit-calculator/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '穿搭计算器' : isFr ? 'Calculateur de tenues' : 'Outfit Calculator'}
                </a>
              </li>
              <li>
                <a href={lPath('/packing-list-apps-compared/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '打包清单应用对比' : isFr ? 'Comparatif applis bagages' : 'Packing List Apps Compared'}
                </a>
              </li>
              <li>
                <a href={lPath('/tare-weight/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '空箱自重（皮重）指南' : isFr ? 'Guide du poids à vide (tare)' : 'Tare Weight Guide'}
                </a>
              </li>
              <li>
                <a href={lPath('/entry-requirements/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '入境要求与护照有效期' : isFr ? 'Exigences d’entrée et passeport' : 'Entry Requirements'}
                </a>
              </li>
              <li>
                <a href={lPath('/requirements/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '旅行规则中心' : isFr ? 'Centre des exigences de voyage' : 'Requirements Hub'}
                </a>
              </li>
              <li>
                <a href={lPath('/cabin-intel/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '机型客舱情报' : isFr ? 'Infos cabine d’avion' : 'Aircraft Cabin Intel'}
                </a>
              </li>
              <li>
                <a href={lPath('/cash-or-card/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh
                    ? `现金或刷卡指南（${CASH_OR_CARD_COUNTRY_COUNT} 国/地区）`
                    : isFr
                      ? `Guides argent ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)`
                      : `Cash-or-Card Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`}
                </a>
              </li>
              {onOpenAirlineGuides && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenAirlineGuides}
                    className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors cursor-pointer text-purple-600 dark:text-purple-400 font-bold"
                  >
                    {isZh ? '快速航司限额弹窗' : isFr ? 'Aperçu rapide des franchises' : 'Quick Intel Modal'}
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Column 2: Product */}
          <div className="space-y-2">
            <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-purple-700 dark:text-purple-400">
              {isZh ? '产品' : isFr ? 'Produit' : 'Product'}
            </h3>
            <ul className="space-y-1.5 font-medium text-slate-600 dark:text-slate-300 text-[11px] sm:text-xs">
              {!isPro && (
                <li>
                  <a href={lPath('/pricing/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                    {isZh ? '方案与定价' : isFr ? 'Tarifs et forfaits' : 'Pricing & Plans'}
                  </a>
                </li>
              )}
              <li>
                <a href={lPath('/how-it-works/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '工作原理' : isFr ? 'Comment ça fonctionne' : 'How It Works'}
                </a>
              </li>
              <li>
                <a href={lPath('/demo/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '交互演示' : isFr ? 'Démo interactive' : 'Interactive Demo'}
                </a>
              </li>
              <li>
                <a href={lPath('/about/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '关于我们' : isFr ? 'À propos' : 'About'}
                </a>
              </li>
              <li>
                <a href={lPath('/faq/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '常见问题（FAQ）' : isFr ? 'Foire aux questions (FAQ)' : 'FAQ'}
                </a>
              </li>
              <li>
                <a href={lPath('/changelog/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '更新日志' : isFr ? 'Nouveautés' : 'Changelog'}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Support & Legal */}
          <div className="space-y-2">
            <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-purple-700 dark:text-purple-400">
              {isZh ? '支持与法律声明' : isFr ? 'Soutien et mentions légales' : 'Support & Legal'}
            </h3>
            <ul className="space-y-1.5 font-medium text-slate-600 dark:text-slate-300 text-[11px] sm:text-xs">
              <li>
                <a href={lPath('/contact/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-semibold text-purple-700 dark:text-purple-300">
                  {isZh ? '联系客服支持' : isFr ? 'Contacter le soutien' : 'Contact Support'}
                </a>
              </li>
              <li>
                <a href={lPath('/privacy/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '隐私政策' : isFr ? 'Politique de confidentialité' : 'Privacy Policy'}
                </a>
              </li>
              <li>
                <a href={lPath('/terms/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '服务条款' : isFr ? 'Conditions d’utilisation' : 'Terms of Service'}
                </a>
              </li>
              <li>
                <a href={lPath('/cookies/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? 'Cookie 与本地存储' : isFr ? 'Témoins et stockage' : 'Cookies & Storage'}
                </a>
              </li>
              <li>
                <a href={lPath('/refunds/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '14 天退款政策' : isFr ? 'Remboursements 14 jours' : '14-Day Refunds'}
                </a>
              </li>
              <li>
                <a href={lPath('/security/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                  {isZh ? '数据安全保障' : isFr ? 'Sécurité des données' : 'Security Safeguards'}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright line: © CSM App Holdings */}
        <div className="pt-3 text-center text-[10px] text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-900">
          <span>
            {isZh
              ? '© CSM App Holdings · GateReady (gateready.ca) · 保留所有权利。'
              : isFr
                ? '© CSM App Holdings · GateReady (gateready.ca) · Tous droits réservés.'
                : '© CSM App Holdings · GateReady (gateready.ca) · All rights reserved.'}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>
              {isZh ? '唯一官方支持邮箱：' : isFr ? 'Soutien officiel unique : ' : 'Sole official support contact: '}
              <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 hover:underline">
                csmappholdings@gmail.com
              </a>
            </span>
            <LanguageSwitcher variant="footer" />
            <SocialLinks variant="footer" />
          </div>
        </div>
      </div>
    </footer>
  );
};
