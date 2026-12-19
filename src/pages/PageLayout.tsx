import React, { useEffect } from 'react';
import { Plane } from 'lucide-react';
import { AppFooter } from '../components/AppFooter';
import { PublicHeader } from '../components/PublicHeader';
import { StaticPageMeta } from './pageMetadata';
import { buildStructuredDataGraph, getCanonicalUrl } from './structuredData';
import {
  AppLang,
  detectLangFromPath,
  getAlternateUrls,
  stripLangPrefix
} from '../i18n/config';
import { useLanguage } from '../i18n/LanguageContext';
import { getPageMetaForLang } from '../i18n/pagesFr';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';

export function applySeoHead(
  meta: Pick<StaticPageMeta, 'path' | 'title' | 'description' | 'keywords' | 'heading' | 'subheading' | 'schemaType'> & {
    robots?: string;
  },
  lang?: AppLang
) {
  if (typeof document === 'undefined') return;
  const effectiveLang: AppLang =
    lang ??
    detectLangFromPath(
      typeof window !== 'undefined' ? window.location.pathname : meta.path
    );
  const canonicalUrl = getCanonicalUrl(meta.path, effectiveLang);
  const { enUrl, frUrl, zhUrl, xDefaultUrl } = getAlternateUrls(meta.path);

  document.documentElement.lang = effectiveLang;
  document.title = meta.title;

  const setMetaTag = (attrName: string, attrVal: string, content: string) => {
    let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, attrVal);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMetaTag('name', 'robots', meta.robots || 'index, follow');
  setMetaTag('name', 'description', meta.description);
  setMetaTag('name', 'keywords', meta.keywords || 'GateReady, baggage fees, travel packing');
  setMetaTag(
    'property',
    'og:locale',
    effectiveLang === 'fr-CA' ? 'fr_CA' : effectiveLang === 'zh-Hans' ? 'zh_CN' : 'en_CA'
  );
  setMetaTag('property', 'og:title', meta.title);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('name', 'twitter:title', meta.title);
  setMetaTag('name', 'twitter:description', meta.description);

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  const setHreflangLink = (hreflang: string, href: string) => {
    let el = document.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
    if (!el) {
      el = document.createElement('link');
      el.setAttribute('rel', 'alternate');
      el.setAttribute('hreflang', hreflang);
      document.head.appendChild(el);
    }
    el.setAttribute('href', href);
  };

  setHreflangLink('en-CA', enUrl);
  setHreflangLink('fr-CA', frUrl);
  setHreflangLink('zh-Hans', zhUrl);
  setHreflangLink('x-default', xDefaultUrl);

  let jsonLdScript = document.getElementById('gateready-jsonld') as HTMLScriptElement | null;
  if (!jsonLdScript) {
    jsonLdScript = document.querySelector('script[type="application/ld+json"]') as HTMLScriptElement | null;
    if (jsonLdScript) {
      jsonLdScript.id = 'gateready-jsonld';
    } else {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'gateready-jsonld';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }
  }
  jsonLdScript.textContent = JSON.stringify(
    buildStructuredDataGraph(
      {
        path: meta.path,
        title: meta.title,
        description: meta.description,
        keywords: meta.keywords,
        heading: meta.heading,
        subheading: meta.subheading,
        schemaType: meta.schemaType
      },
      effectiveLang
    )
  );
}

interface PageLayoutProps {
  pathname: string;
  children: React.ReactNode;
  fullWidthContent?: boolean;
  metaOverride?: StaticPageMeta & { robots?: string };
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  pathname,
  children,
  fullWidthContent = false,
  metaOverride
}) => {
  const { lang, pick } = useLanguage();
  const basePath = stripLangPrefix(pathname).replace(/\/+$/, '') || '/';

  const meta = metaOverride || getPageMetaForLang(basePath, lang) || {
    path: basePath,
    title: pick(
      'GateReady – Smart Trip Packing & Luggage Limit App',
      'GateReady – Préparation intelligente des bagages et limites aériennes',
      'GateReady – 智能行李打包清单与航空额度计算应用'
    ),
    description: pick(
      'Smart trip packing checklist, calibrated luggage weight scale, and airline baggage allowance guide.',
      `Liste de vérification des bagages, balance avec tare et guide des franchises de ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée).`,
      `智能行李打包清单、空箱自重（皮重）扣除与 ${ACTIVE_AIRLINE_COUNT} 家在飞航空公司（+${ARCHIVED_AIRLINE_COUNT} 家已归档）行李额度指南。`
    ),
    keywords: 'GateReady, baggage fees, travel packing',
    heading: pick('GateReady Information', 'Renseignements GateReady', 'GateReady 出行资讯'),
    subheading: pick(
      'Travel smart with verified baggage limits and tare-deducted packing.',
      'Voyagez intelligemment avec des limites vérifiées et le calcul du poids à vide (tare).',
      '结合已核验的航空行李额度与空箱自重（皮重）扣除，轻松打包出发。'
    )
  };

  useEffect(() => {
    applySeoHead(
      {
        ...meta,
        path: meta.path || basePath
      },
      lang
    );
    window.scrollTo(0, 0);
  }, [meta, basePath, lang]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <PublicHeader activePath={basePath} />

      {/* Hero Header for Document */}
      <section className="w-full bg-gradient-to-b from-purple-950/15 via-purple-900/5 to-transparent border-b border-purple-100/60 dark:border-purple-950/60 py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-[11px] font-black uppercase tracking-wider">
            <Plane className="w-3.5 h-3.5" />
            <span>
              {pick(
                'GateReady Travel Guide & Policy Reference',
                'Référence de voyage et politiques GateReady',
                'GateReady 出行指南与政策参考'
              )}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            {meta.heading}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {meta.subheading}
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <main className={`flex-1 w-full mx-auto ${fullWidthContent ? 'max-w-[1600px] py-4 sm:py-6' : 'max-w-4xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12'}`}>
        {fullWidthContent ? (
          children
        ) : (
          <article className="bg-white dark:bg-slate-900 rounded-3xl border border-purple-100 dark:border-slate-800 shadow-sm p-6 sm:p-10 space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
            {children}
          </article>
        )}
      </main>

      {/* Global Footer */}
      <AppFooter />
    </div>
  );
};
