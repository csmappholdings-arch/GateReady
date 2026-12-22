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
  ARCHIVED_AIRLINE_COUNT
} from '../data/airlineGuidesData';
import { NAV_PILLAR_GROUPS } from '../data/navPillars';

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
                ? `校准空箱自重（皮重）称重仪表、美加 TSA / CATSA 3-1-1 液体合规检查与航司政策指南（${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 份已归档）。`
                : isFr
                  ? `Balances à bagages calibrées avec poids à vide (tare), conformité TSA / ACSTA 3-1-1 et guides bagages (${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée).`
                  : `Calibrated luggage tare weight meters, US TSA 3-1-1 & Canadian CATSA compliance, and airline policy guides (${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived).`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {onOpenReferral && (
              <button
                type="button"
                onClick={onOpenReferral}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5 text-purple-100" />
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

        {/* Middle: Pillar-Aligned Site Directory Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 pt-2 pb-2 text-xs">
          {/* Pillar 1: Baggage Checks */}
          {(() => {
            const baggageGroup = NAV_PILLAR_GROUPS.find((g) => g.id === 'baggage');
            if (!baggageGroup) return null;
            return (
              <div className="space-y-2">
                <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-purple-700 dark:text-purple-400">
                  {isZh ? baggageGroup.label.zh : isFr ? baggageGroup.label.fr : baggageGroup.label.en}
                </h3>
                <ul className="space-y-1.5 font-medium text-slate-600 dark:text-slate-300 text-[11px] sm:text-xs">
                  {baggageGroup.items.map((item) => (
                    <li key={item.id}>
                      <a href={lPath(item.href || '/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                        {isZh ? item.label.zh : isFr ? item.label.fr : item.label.en}
                      </a>
                    </li>
                  ))}
                  {onOpenAirlineGuides && (
                    <li>
                      <button
                        type="button"
                        onClick={onOpenAirlineGuides}
                        className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors cursor-pointer text-purple-700 dark:text-purple-400 font-bold"
                      >
                        {isZh ? '快速航司限额弹窗' : isFr ? 'Aperçu rapide des franchises' : 'Quick Intel Modal'}
                      </button>
                    </li>
                  )}
                </ul>
              </div>
            );
          })()}

          {/* Pillar 2 & 3: Customs & Entry + Money (Cash or No Cash) */}
          <div className="space-y-5">
            {(() => {
              const entryGroup = NAV_PILLAR_GROUPS.find((g) => g.id === 'entry');
              if (!entryGroup) return null;
              return (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-purple-700 dark:text-purple-400">
                    {isZh ? entryGroup.label.zh : isFr ? entryGroup.label.fr : entryGroup.label.en}
                  </h3>
                  <ul className="space-y-1.5 font-medium text-slate-600 dark:text-slate-300 text-[11px] sm:text-xs">
                    {entryGroup.items.map((item) => (
                      <li key={item.id}>
                        <a href={lPath(item.href || '/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                          {isZh ? item.label.zh : isFr ? item.label.fr : item.label.en}
                        </a>
                      </li>
                    ))}
                    <li>
                      <a href={lPath('/requirements/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                        {isZh ? '旅行规则中心' : isFr ? 'Centre des exigences de voyage' : 'Requirements Hub'}
                      </a>
                    </li>
                  </ul>
                </div>
              );
            })()}
            {(() => {
              const moneyGroup = NAV_PILLAR_GROUPS.find((g) => g.id === 'money');
              if (!moneyGroup) return null;
              return (
                <div className="space-y-2">
                  <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-purple-700 dark:text-purple-400">
                    {isZh ? moneyGroup.label.zh : isFr ? moneyGroup.label.fr : moneyGroup.label.en}
                  </h3>
                  <ul className="space-y-1.5 font-medium text-slate-600 dark:text-slate-300 text-[11px] sm:text-xs">
                    {moneyGroup.items.map((item) => (
                      <li key={item.id}>
                        <a href={lPath(item.href || '/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                          {isZh
                            ? `现金或刷卡指南（${CASH_OR_CARD_COUNTRY_COUNT} 国/地区）`
                            : isFr
                              ? `Guides argent ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)`
                              : `Cash-or-Card Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })()}
          </div>

          {/* Pillar 4: Plan My Trip */}
          {(() => {
            const planGroup = NAV_PILLAR_GROUPS.find((g) => g.id === 'plan');
            if (!planGroup) return null;
            return (
              <div className="space-y-2">
                <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-purple-700 dark:text-purple-400">
                  {isZh ? planGroup.label.zh : isFr ? planGroup.label.fr : planGroup.label.en}
                </h3>
                <ul className="space-y-1.5 font-medium text-slate-600 dark:text-slate-300 text-[11px] sm:text-xs">
                  {planGroup.items.map((item) => (
                    <li key={item.id}>
                      <a href={lPath(item.href || '/')} className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                        {isZh ? item.label.zh : isFr ? item.label.fr : item.label.en}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })()}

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
