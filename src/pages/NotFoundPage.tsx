import React, { useEffect } from 'react';
import { ArrowLeft, Compass, Plane, Search } from 'lucide-react';
import { AppFooter } from '../components/AppFooter';
import { PublicHeader } from '../components/PublicHeader';
import { applySeoHead } from './PageLayout';
import { useLanguage } from '../i18n/LanguageContext';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';

export const NotFoundPage: React.FC = () => {
  const { lang, isFr, isZh, pick, lPath } = useLanguage();
  const pathname =
    typeof window !== 'undefined'
      ? window.location.pathname
      : isZh
        ? '/zh/not-found'
        : isFr
          ? '/fr/non-trouve'
          : '/not-found';

  useEffect(() => {
    try {
      if (localStorage.getItem('gateready_dark_mode') === 'true') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {}

    applySeoHead(
      {
        path: pathname,
        title: pick('Page Not Found (404) – GateReady', 'Page introuvable (404) – GateReady', '页面未找到 (404) – GateReady'),
        description: pick(
          'The requested GateReady page or airline guide could not be found.',
          'La page GateReady ou le guide de compagnie aérienne demandé est introuvable.',
          '未能找到您请求的 GateReady 页面或航空公司行李指南。'
        ),
        keywords: 'GateReady, 404',
        heading: pick('Page not found', 'Page introuvable', '页面未找到'),
        subheading: pick(
          'We could not find the page you requested.',
          'Impossible de trouver la page demandée.',
          '未能找到您要访问的页面。'
        ),
        schemaType: 'WebPage',
        robots: 'noindex, nofollow'
      },
      lang
    );
  }, [pathname, lang, pick]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <PublicHeader activePath={pathname} />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24 flex items-center justify-center">
        <div className="w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-8 sm:p-12 text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-100 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-300 flex items-center justify-center">
            <Compass className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-black uppercase tracking-widest text-purple-600 dark:text-purple-400 tabular-nums">
              {pick('Error 404', 'Erreur 404', '404 错误')}
            </p>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {pick('Page not found', 'Page introuvable', '页面未找到')}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
              {isZh ? (
                <>
                  地址 <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">{pathname}</span> 未匹配到 GateReady 的有效页面或航空公司行李指南。
                </>
              ) : isFr ? (
                <>
                  L’adresse <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">{pathname}</span> ne correspond à aucune page ou aucun guide aérien actif sur GateReady.
                </>
              ) : (
                <>
                  The address <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">{pathname}</span> does not match an active GateReady page or airline baggage guide.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href={lPath('/')}
              className="w-full sm:w-auto h-11 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-purple-600/20 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{pick('Back to GateReady Home', 'Retour à l’accueil GateReady', '返回 GateReady 首页')}</span>
            </a>

            <a
              href={lPath('/airlines/')}
              className="w-full sm:w-auto h-11 px-6 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all"
            >
              <Plane className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>
                {pick(
                  `Browse ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived)`,
                  `Parcourir ${ACTIVE_AIRLINE_COUNT} compagnies (+${ARCHIVED_AIRLINE_COUNT} archivée)`,
                  `浏览 ${ACTIVE_AIRLINE_COUNT} 家在飞航司（+${ARCHIVED_AIRLINE_COUNT} 家已归档）`
                )}
              </span>
            </a>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-purple-600 dark:text-purple-400">
            <a href={lPath('/baggage-fee-calculator/')} className="hover:underline inline-flex items-center gap-1">
              <Search className="w-3.5 h-3.5" />
              <span>{pick('Baggage Fee Calculator', 'Calculateur de frais de bagages', '行李费用计算器')}</span>
            </a>
            <a href={lPath('/tsa-liquids-checker/')} className="hover:underline">
              {pick('TSA & CATSA Liquids Checker', 'Vérificateur liquides TSA / ACSTA', 'TSA / CATSA 液体规则检查器')}
            </a>
            <a href={lPath('/carry-on-checker/')} className="hover:underline">
              {pick('Carry-On Checker', 'Vérificateur bagage de cabine', '随身行李检查器')}
            </a>
            <a href={lPath('/personal-item-checker/')} className="hover:underline">
              {pick('Personal-Item Checker', 'Vérificateur article personnel', '个人物品尺寸检查器')}
            </a>
            <a href={lPath('/pricing/')} className="hover:underline">
              {pick('Plans & Pricing', 'Tarifs et forfaits', '方案与价格')}
            </a>
          </div>
        </div>
      </main>

      <AppFooter />
    </div>
  );
};
