import { StaticPageMeta } from './pageMetadata';
import { OFFICIAL_SAME_AS } from '../data/socialLinks';
import {
  MAIN_FAQS,
  TSA_LIQUIDS_FAQS,
  CARRY_ON_FAQS,
  PACKING_LIST_7_DAY_FAQS,
  PlainFaqItem
} from '../data/faqData';
import { FLAIR_BAGGAGE_FAQS } from '../data/airlineGuideSections';
import { getAirlineGuideBySlug } from '../data/airlineGuidesData';
import { getAirlineGuideFaqs } from '../i18n/airlinesFr';
import {
  MAIN_FAQS_FR,
  TSA_LIQUIDS_FAQS_FR,
  CARRY_ON_FAQS_FR,
  PACKING_LIST_7_DAY_FAQS_FR,
  FLAIR_BAGGAGE_FAQS_FR
} from '../i18n/faqFr';
import {
  AppLang,
  SITE_ORIGIN,
  getCanonicalPathForLang,
  getCanonicalUrlForLang,
  stripLangPrefix
} from '../i18n/config';
import {
  buildTerminalFaqs,
  getTerminalPageBySlug
} from '../data/terminalHubsData';

export const FAQ_BY_PATH: Record<string, PlainFaqItem[]> = {
  '/faq': MAIN_FAQS,
  '/tsa-liquids-checker': TSA_LIQUIDS_FAQS,
  '/carry-on-checker': CARRY_ON_FAQS,
  '/packing-list-7-day': PACKING_LIST_7_DAY_FAQS,
  '/airlines/flair-airlines-baggage': FLAIR_BAGGAGE_FAQS
};

export const FAQ_BY_PATH_FR: Record<string, PlainFaqItem[]> = {
  '/faq': MAIN_FAQS_FR,
  '/tsa-liquids-checker': TSA_LIQUIDS_FAQS_FR,
  '/carry-on-checker': CARRY_ON_FAQS_FR,
  '/packing-list-7-day': PACKING_LIST_7_DAY_FAQS_FR,
  '/airlines/flair-airlines-baggage': FLAIR_BAGGAGE_FAQS_FR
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
      contactType: lang === 'fr-CA' ? 'soutien à la clientèle' : 'customer support'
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

  if (normalized === '/' || normalized === '/pricing') {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': `${SITE_ORIGIN}/#software`,
      name: 'GateReady',
      applicationCategory: 'TravelApplication',
      operatingSystem: 'Web',
      inLanguage: lang,
      url: homeUrl,
      description: meta.description,
      publisher: {
        '@id': `${SITE_ORIGIN}/#organization`
      },
      sameAs: OFFICIAL_SAME_AS,
      offers: [
        {
          '@type': 'Offer',
          name: lang === 'fr-CA' ? 'Free' : 'Free Starter',
          price: '0',
          priceCurrency: 'USD'
        },
        {
          '@type': 'Offer',
          name: lang === 'fr-CA' ? 'Silver mensuel' : 'Silver Monthly',
          price: '1.99',
          priceCurrency: 'USD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '1.99',
            priceCurrency: 'USD',
            billingDuration: 'P1M'
          }
        },
        {
          '@type': 'Offer',
          name: lang === 'fr-CA' ? 'Gold mensuel' : 'Gold Monthly',
          price: '3.99',
          priceCurrency: 'USD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '3.99',
            priceCurrency: 'USD',
            billingDuration: 'P1M'
          }
        },
        {
          '@type': 'Offer',
          name: lang === 'fr-CA' ? 'Platinum mensuel' : 'Platinum Monthly',
          price: '4.99',
          priceCurrency: 'USD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '4.99',
            priceCurrency: 'USD',
            billingDuration: 'P1M'
          }
        }
      ]
    });
  }

  const isAirlineGuide = normalized.startsWith('/airlines/');
  const airlineSlug = isAirlineGuide ? normalized.replace(/^\/airlines\//, '') : '';
  const airlineGuide = isAirlineGuide && airlineSlug ? getAirlineGuideBySlug(airlineSlug) : undefined;

  const isTerminalDetail = normalized.startsWith('/terminal-maps/');
  const terminalSlug = isTerminalDetail ? normalized.replace(/^\/terminal-maps\//, '') : '';
  const terminalEntry = isTerminalDetail && terminalSlug ? getTerminalPageBySlug(terminalSlug) : undefined;

  const faqs = airlineGuide
    ? getAirlineGuideFaqs(airlineGuide, lang)
    : terminalEntry
      ? buildTerminalFaqs(terminalEntry, lang === 'fr-CA' ? 'fr' : 'en').map((f) => ({
          question: f.q,
          answer: f.a
        }))
      : lang === 'fr-CA'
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

  const intentBreadcrumbPaths = new Set([
    '/airlines',
    '/baggage-fee-calculator',
    '/tsa-liquids-checker',
    '/carry-on-checker',
    '/packing-list-7-day',
    '/tare-weight',
    '/entry-requirements',
    '/requirements',
    '/terminal-maps',
    '/cabin-intel',
    '/cash-or-card'
  ]);

  if (isAirlineGuide) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: lang === 'fr-CA' ? 'Accueil' : 'Home',
          item: homeUrl
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: lang === 'fr-CA' ? 'Compagnies aériennes' : 'Airlines',
          item: airlinesHubUrl
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: meta.heading,
          item: pageUrl
        }
      ]
    });
  } else if (isTerminalDetail && terminalEntry) {
    const terminalMapsHubUrl = getCanonicalUrl('/terminal-maps', lang);
    const shortTerm =
      lang === 'fr-CA'
        ? terminalEntry.terminal.terminalNameFr.split(' (')[0]
        : terminalEntry.terminal.terminalName.split(' (')[0];
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: lang === 'fr-CA' ? 'Accueil' : 'Home',
          item: homeUrl
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: lang === 'fr-CA' ? 'Plans d’aérogares' : 'Terminal Maps',
          item: terminalMapsHubUrl
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: `${terminalEntry.hub.code} — ${shortTerm}`,
          item: pageUrl
        }
      ]
    });
  } else if (intentBreadcrumbPaths.has(normalized)) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: lang === 'fr-CA' ? 'Accueil' : 'Home',
          item: homeUrl
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: meta.heading,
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
