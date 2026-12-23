import { StaticPageMeta } from './pageMetadata';
import { OFFICIAL_SAME_AS } from '../data/socialLinks';
import {
  MAIN_FAQS,
  POPULAR_BAGGAGE_FAQS,
  PERSONAL_ITEM_FAQS,
  TSA_LIQUIDS_FAQS,
  CARRY_ON_FAQS,
  PACKING_LIST_7_DAY_FAQS,
  OUTFIT_CALCULATOR_FAQS,
  PlainFaqItem
} from '../data/faqData';
import { FLAIR_BAGGAGE_FAQS } from '../data/airlineGuideSections';
import {
  ACTIVE_AIRLINE_COUNT,
  getAirlineGuideBySlug,
  getAirlineGuideByCalculatorSlug
} from '../data/airlineGuidesData';
import { getAirlineGuideFaqs } from '../i18n/airlinesFr';
import {
  MAIN_FAQS_FR,
  POPULAR_BAGGAGE_FAQS_FR,
  PERSONAL_ITEM_FAQS_FR,
  TSA_LIQUIDS_FAQS_FR,
  CARRY_ON_FAQS_FR,
  PACKING_LIST_7_DAY_FAQS_FR,
  OUTFIT_CALCULATOR_FAQS_FR,
  FLAIR_BAGGAGE_FAQS_FR
} from '../i18n/faqFr';
import {
  MAIN_FAQS_ZH,
  POPULAR_BAGGAGE_FAQS_ZH,
  PERSONAL_ITEM_FAQS_ZH,
  TSA_LIQUIDS_FAQS_ZH,
  CARRY_ON_FAQS_ZH,
  PACKING_LIST_7_DAY_FAQS_ZH,
  OUTFIT_CALCULATOR_FAQS_ZH,
  FLAIR_BAGGAGE_FAQS_ZH
} from '../i18n/faqZh';
import {
  COMPARISON_FAQS_EN,
  COMPARISON_FAQS_FR,
  COMPARISON_FAQS_ZH
} from '../data/packingComparisonData';
import {
  ONE_BAG_FAQS_EN,
  ONE_BAG_FAQS_FR,
  ONE_BAG_FAQS_ZH
} from '../data/oneBagFaqs';
import {
  BEST_FEE_CALC_FAQS_EN,
  BEST_FEE_CALC_FAQS_FR,
  BEST_FEE_CALC_FAQS_ZH,
  CHECK_RULES_FAQS_EN,
  CHECK_RULES_FAQS_FR,
  CHECK_RULES_FAQS_ZH,
  GEO_FACTS_SENTENCE,
  GEO_VERIFIED_ISO
} from '../data/geoAnswerPagesData';
import {
  AppLang,
  SITE_ORIGIN,
  getCanonicalPathForLang,
  getCanonicalUrlForLang,
  stripLangPrefix
} from '../i18n/config';

export const FAQ_BY_PATH: Record<string, PlainFaqItem[]> = {
  '/faq': [...MAIN_FAQS, ...POPULAR_BAGGAGE_FAQS],
  '/tsa-liquids-checker': TSA_LIQUIDS_FAQS,
  '/carry-on-checker': CARRY_ON_FAQS,
  '/personal-item-checker': PERSONAL_ITEM_FAQS,
  '/packing-list-7-day': PACKING_LIST_7_DAY_FAQS,
  '/outfit-calculator': OUTFIT_CALCULATOR_FAQS,
  '/packing-list-apps-compared': COMPARISON_FAQS_EN,
  '/one-bag-every-airline': ONE_BAG_FAQS_EN,
  '/best-baggage-fee-calculator': BEST_FEE_CALC_FAQS_EN,
  '/check-luggage-against-airline-rules': CHECK_RULES_FAQS_EN,
  '/airlines/flair-airlines-baggage': FLAIR_BAGGAGE_FAQS
};

export const FAQ_BY_PATH_FR: Record<string, PlainFaqItem[]> = {
  '/faq': [...MAIN_FAQS_FR, ...POPULAR_BAGGAGE_FAQS_FR],
  '/tsa-liquids-checker': TSA_LIQUIDS_FAQS_FR,
  '/carry-on-checker': CARRY_ON_FAQS_FR,
  '/personal-item-checker': PERSONAL_ITEM_FAQS_FR,
  '/packing-list-7-day': PACKING_LIST_7_DAY_FAQS_FR,
  '/outfit-calculator': OUTFIT_CALCULATOR_FAQS_FR,
  '/packing-list-apps-compared': COMPARISON_FAQS_FR,
  '/one-bag-every-airline': ONE_BAG_FAQS_FR,
  '/best-baggage-fee-calculator': BEST_FEE_CALC_FAQS_FR,
  '/check-luggage-against-airline-rules': CHECK_RULES_FAQS_FR,
  '/airlines/flair-airlines-baggage': FLAIR_BAGGAGE_FAQS_FR
};

export const FAQ_BY_PATH_ZH: Record<string, PlainFaqItem[]> = {
  '/faq': [...MAIN_FAQS_ZH, ...POPULAR_BAGGAGE_FAQS_ZH],
  '/tsa-liquids-checker': TSA_LIQUIDS_FAQS_ZH,
  '/carry-on-checker': CARRY_ON_FAQS_ZH,
  '/personal-item-checker': PERSONAL_ITEM_FAQS_ZH,
  '/packing-list-7-day': PACKING_LIST_7_DAY_FAQS_ZH,
  '/outfit-calculator': OUTFIT_CALCULATOR_FAQS_ZH,
  '/packing-list-apps-compared': COMPARISON_FAQS_ZH,
  '/one-bag-every-airline': ONE_BAG_FAQS_ZH,
  '/best-baggage-fee-calculator': BEST_FEE_CALC_FAQS_ZH,
  '/check-luggage-against-airline-rules': CHECK_RULES_FAQS_ZH,
  '/airlines/flair-airlines-baggage': FLAIR_BAGGAGE_FAQS_ZH
};

/**
 * Normalizes a route path to the canonical URL matching sitemap-en.xml / sitemap-fr.xml.
 * Preserves trailing slash on `/`, `/airlines/`, `/baggage-fee-calculator/` and `/fr/` mirrors.
 */
export function getCanonicalPath(rawPath: string, lang?: AppLang): string {
  return getCanonicalPathForLang(rawPath, lang);
}

export function getCanonicalUrl(rawPath: string, lang?: AppLang): string {
  return getCanonicalUrlForLang(rawPath, lang);
}

/**
 * Builds the single unified Schema.org JSON-LD @graph emitted per page:
 * - Organization + WebSite sitewide
 * - SoftwareApplication (with 4 pricing tiers) on / and /pricing (and /fr/, /fr/pricing)
 * - FAQPage on /faq, /tsa-liquids-checker, /carry-on-checker, /packing-list-7-day, Flair guide
 * - BreadcrumbList on airline guides and intent/detail pages
 */
export function buildStructuredDataGraph(
  meta: StaticPageMeta,
  lang: AppLang = 'en-CA'
): Record<string, unknown> {
  const normalized = stripLangPrefix(meta.path).replace(/\/+$/, '') || '/';
  const pageUrl = getCanonicalUrl(meta.path, lang);
  const homeUrl = getCanonicalUrl('/', lang);
  const airlinesHubUrl = getCanonicalUrl('/airlines/', lang);
  const isUtilityNoindex = normalized === '/dashboard' || normalized === '/return' || normalized === '/404';
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';

  const organizationNode = {
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: 'GateReady',
    legalName: 'CSM App Holdings',
    url: `${SITE_ORIGIN}/`,
    logo: `${SITE_ORIGIN}/thumbnail.jpg`,
    email: 'csmappholdings@gmail.com',
    sameAs: OFFICIAL_SAME_AS,
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'csmappholdings@gmail.com',
      contactType: isZh ? '客户支持' : isFr ? 'soutien à la clientèle' : 'customer support'
    }
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    name: 'GateReady',
    url: homeUrl,
    inLanguage: lang,
    publisher: {
      '@id': `${SITE_ORIGIN}/#organization`
    }
  };

  const graph: Array<Record<string, unknown>> = [organizationNode, websiteNode];

  if (!isUtilityNoindex && normalized !== '/') {
    const breadcrumbId = `${pageUrl}#breadcrumb`;
    const schemaType = meta.schemaType || 'WebPage';

    if (schemaType === 'Article') {
      graph.push({
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        url: pageUrl,
        headline: meta.heading || meta.title,
        name: meta.title,
        description: meta.description,
        inLanguage: lang,
        image: `${SITE_ORIGIN}/thumbnail.jpg`,
        author: { '@id': `${SITE_ORIGIN}/#organization` },
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl }
      });
    } else if (schemaType === 'HowTo') {
      graph.push({
        '@type': 'HowTo',
        '@id': `${pageUrl}#howto`,
        url: pageUrl,
        name: meta.heading || meta.title,
        description: meta.description,
        inLanguage: lang,
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
        step: isZh
          ? [
              {
                '@type': 'HowToStep',
                position: 1,
                name: '创建行程并设置出发日期',
                text: '输入行程名称、出发日期和目的地，开启专属出发倒计时与行李打包清单工作区。'
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: '选择出行方式与执飞航空公司',
                text: `从 ${ACTIVE_AIRLINE_COUNT} 家现役全球航空公司中选择承运航司与票价类型，自动加载公开尺寸与限重标准。`
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: '添加行李箱并校准空箱自重（皮重）',
                text: '选择空箱自重（皮重）预设或自定义箱包规格，让系统自动扣除行李箱自身重量。'
              },
              {
                '@type': 'HowToStep',
                position: 4,
                name: '软件重量仪表与 TSA / CATSA 3-1-1 液体规则审核',
                text: '添加物品即可实时估算累计重量，并按出发国家规则核对随身行李液体是否合规。'
              },
              {
                '@type': 'HowToStep',
                position: 5,
                name: '查看出发准备度并重新分配行李',
                text: '通过重新分配行李建议解决超重或超容问题，并打印打包清单或行李防丢二维码标签。'
              }
            ]
          : isFr
          ? [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Créez votre voyage et vos dates de départ',
                text: 'Entrez le nom de votre voyage, vos dates et votre destination pour activer le compte à rebours.'
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Choisissez le mode de transport et la compagnie',
                text: `Sélectionnez votre compagnie aérienne parmi ${ACTIVE_AIRLINE_COUNT} transporteurs actifs et votre famille tarifaire pour charger les gabarits et limites de poids publiés.`
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Ajoutez vos bagages et calibrez le poids à vide (tare)',
                text: 'Sélectionnez le poids à vide de vos valises afin que GateReady déduise la tare automatiquement.'
              },
              {
                '@type': 'HowToStep',
                position: 4,
                name: 'Balances à bagages et règle 3-1-1 de la TSA / ACSTA',
                text: 'Ajoutez vos articles pour vérifier le poids cumulatif et la conformité des liquides selon le pays de départ.'
              },
              {
                '@type': 'HowToStep',
                position: 5,
                name: 'Vérifiez votre indice de préparation avant le départ',
                text: 'Consultez les suggestions de rééquilibrage et imprimez vos manifestes ou étiquettes QR.'
              }
            ]
          : [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Create Your Trip & Set Travel Dates',
                text: 'Enter your trip name, departure date, and destination to initialize your preparation workspace.'
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Select Travel Mode & Operating Airline',
                text: `Pick your airline across ${ACTIVE_AIRLINE_COUNT} active global carriers and your booked fare family to load published size and weight limits.`
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Add Luggage & Calibrate Suitcase Tare Weight',
                text: 'Choose empty suitcase tare presets or custom bag specs so empty luggage weight is deducted automatically.'
              },
              {
                '@type': 'HowToStep',
                position: 4,
                name: 'Packing Weight Meters & TSA / CATSA Liquids Audit',
                text: 'Add packed items to track cumulative weight meters and check carry-on liquids against departure rules.'
              },
              {
                '@type': 'HowToStep',
                position: 5,
                name: 'Review Packing & Departure Readiness',
                text: 'Use Rebalance Bags suggestions to resolve overages and print checklists or emergency QR luggage tags.'
              }
            ]
      });
    } else if (schemaType !== 'FAQPage' && schemaType !== 'WebApplication') {
      graph.push({
        '@type': schemaType,
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: meta.heading || meta.title,
        description: meta.description,
        inLanguage: lang,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        breadcrumb: { '@id': breadcrumbId }
      });
    }
  }

  const softwareAppPaths = new Set([
    '/',
    '/pricing',
    '/tsa-liquids-checker',
    '/best-baggage-fee-calculator',
    '/check-luggage-against-airline-rules'
  ]);

  if (softwareAppPaths.has(normalized)) {
    const isHomeOrPricing = normalized === '/' || normalized === '/pricing';
    const factsPrefix = GEO_FACTS_SENTENCE[lang];
    const softwareDescription = meta.description.includes('December 23, 2026') ||
      meta.description.includes('23 décembre 2026') ||
      meta.description.includes('2026年12月23日')
      ? meta.description
      : `${factsPrefix}. ${meta.description}`;
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': isHomeOrPricing ? `${SITE_ORIGIN}/#software` : `${pageUrl}#software`,
      name: isHomeOrPricing ? 'GateReady' : meta.heading || meta.title,
      applicationCategory: 'TravelApplication',
      operatingSystem: 'Web',
      inLanguage: lang,
      url: isHomeOrPricing ? homeUrl : pageUrl,
      dateModified: GEO_VERIFIED_ISO,
      description: softwareDescription,
      publisher: {
        '@id': `${SITE_ORIGIN}/#organization`
      },
      sameAs: OFFICIAL_SAME_AS,
      offers: [
        {
          '@type': 'Offer',
          name: isZh ? 'Free Starter' : isFr ? 'Free' : 'Free Starter',
          price: '0',
          priceCurrency: 'CAD'
        },
        {
          '@type': 'Offer',
          name: isZh ? 'Silver 月度方案' : isFr ? 'Silver mensuel' : 'Silver Monthly',
          price: '1.99',
          priceCurrency: 'CAD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '1.99',
            priceCurrency: 'CAD',
            billingDuration: 'P1M'
          }
        },
        {
          '@type': 'Offer',
          name: isZh ? 'Gold 月度方案' : isFr ? 'Gold mensuel' : 'Gold Monthly',
          price: '3.99',
          priceCurrency: 'CAD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '3.99',
            priceCurrency: 'CAD',
            billingDuration: 'P1M'
          }
        },
        {
          '@type': 'Offer',
          name: isZh ? 'Platinum 月度方案' : isFr ? 'Platinum mensuel' : 'Platinum Monthly',
          price: '4.99',
          priceCurrency: 'CAD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '4.99',
            priceCurrency: 'CAD',
            billingDuration: 'P1M'
          }
        }
      ]
    });
  }

  const isAirlinePath = normalized.startsWith('/airlines/');
  const airlineSlug = isAirlinePath ? normalized.replace(/^\/airlines\//, '') : '';
  const airlineGuide = isAirlinePath && airlineSlug ? getAirlineGuideBySlug(airlineSlug) : undefined;
  const calcMatch =
    isAirlinePath && !airlineGuide && airlineSlug
      ? getAirlineGuideByCalculatorSlug(airlineSlug)
      : undefined;
  const resolvedAirlineGuide = airlineGuide ?? calcMatch?.guide;

  const standaloneToolPaths = new Set([
    '/baggage-fee-calculator',
    '/tsa-liquids-checker',
    '/carry-on-checker',
    '/personal-item-checker',
    '/one-bag-every-airline',
    '/best-baggage-fee-calculator',
    '/check-luggage-against-airline-rules',
    '/outfit-calculator',
    '/entry-requirements',
    '/cabin-intel',
    '/cash-or-card'
  ]);

  if ((calcMatch && resolvedAirlineGuide) || (!isUtilityNoindex && standaloneToolPaths.has(normalized))) {
    graph.push({
      '@type': 'WebApplication',
      '@id': `${pageUrl}#tool`,
      name: meta.heading || meta.title,
      applicationCategory: 'TravelApplication',
      operatingSystem: 'Web',
      inLanguage: lang,
      url: pageUrl,
      description: meta.description,
      isPartOf: {
        '@id': `${SITE_ORIGIN}/#website`
      },
      publisher: {
        '@id': `${SITE_ORIGIN}/#organization`
      }
    });
  }

  const faqs = resolvedAirlineGuide
    ? getAirlineGuideFaqs(resolvedAirlineGuide, lang)
    : isZh
      ? FAQ_BY_PATH_ZH[normalized]
      : isFr
        ? FAQ_BY_PATH_FR[normalized]
        : FAQ_BY_PATH[normalized];
  if (faqs && faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      url: pageUrl,
      inLanguage: lang,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer
        }
      }))
    });
  }

  if (isAirlinePath && !isUtilityNoindex) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: isZh ? '首页' : isFr ? 'Accueil' : 'Home',
          item: homeUrl
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: isZh ? '航空公司' : isFr ? 'Compagnies aériennes' : 'Airlines',
          item: airlinesHubUrl
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: meta.heading || meta.title,
          item: pageUrl
        }
      ]
    });
  } else if (normalized !== '/' && !isUtilityNoindex) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: isZh ? '首页' : isFr ? 'Accueil' : 'Home',
          item: homeUrl
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: meta.heading || meta.title,
          item: pageUrl
        }
      ]
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph
  };
}
