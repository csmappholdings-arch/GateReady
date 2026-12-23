import { STATIC_PAGES, StaticPageMeta } from './pageMetadata';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  getAirlineGuideBySlug,
  getAirlineGuideByCalculatorSlug
} from '../data/airlineGuidesData';
import { getAirlineCalculatorPageMeta } from './airlineCalculatorMeta';
import {
  getAirlinePageHtml,
  getAirlineCalculatorPageHtml,
  getAirlineIndexPageHtml,
  getBaggageFeeCalculatorHtml,
  getTareWeightHtml,
  getEntryRequirementsHtml,
  getHomepageHtml,
  getRequirementsHubHtml,
  getTsaLiquidsCheckerHtml,
  getCarryOnCheckerHtml,
  getPersonalItemCheckerHtml,
  getPackingList7DayHtml,
  getOutfitCalculatorHtml,
  getPackingListAppsComparedHtml,
  getCabinIntelHtml,
  getCashOrCardHtml
} from './serverGuidesHtml';
import { getOneBagEveryAirlineHtml } from './serverOneBagHtml';
import {
  getBestBaggageFeeCalculatorHtml,
  getCheckLuggageRulesHtml
} from './serverGeoAnswerHtml';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import {
  PLAN_DEFINITIONS,
  TRIAL_CTA_LABEL,
  TRIAL_DROP_NOTE,
  TRIAL_TERMS_EXACT,
  FEE_MATH_STATEMENT,
  FEE_MATH_YEARLY_FRAME
} from '../data/planEntitlements';
import { OFFICIAL_SOCIAL_LINKS, FACEBOOK_SVG_ICON, INSTAGRAM_SVG_ICON } from '../data/socialLinks';
import { MAIN_FAQS, POPULAR_BAGGAGE_FAQS } from '../data/faqData';
import {
  AppLang,
  detectLangFromPath,
  getAlternateUrls,
  localizePath,
  stripLangPrefix
} from '../i18n/config';
import { getLocalizedAirlineGuide } from '../i18n/airlinesFr';
import { getPageMetaForLang, getStaticInnerHtmlFr } from '../i18n/pagesFr';
import { getStaticInnerHtmlZh } from '../i18n/pagesZh';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';

export function getPageHtmlContent(
  pathname: string,
  langOverride?: AppLang
): { meta: StaticPageMeta; bodyHtml: string } | null {
  const lang = langOverride ?? detectLangFromPath(pathname);
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const normalizedPath = stripLangPrefix(pathname).replace(/\/+$/, '') || '/';

  // 0. Check if path is Homepage (/ or /fr/ or /zh/)
  if (normalizedPath === '/') {
    const meta: StaticPageMeta = isZh || isFr
      ? getPageMetaForLang('/', lang)!
      : {
          path: '/',
          title: 'Pack Smart. Fly Prepared. Avoid Surprise Baggage Fees.',
          description: `Check baggage allowances for ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived), model suitcase tare weight, and calculate checked bag fees before leaving home.`,
          keywords: 'airline baggage allowance, carry-on baggage restrictions, airline baggage fees, luggage weight calculator, carry-on size checker, travel packing checklist, checked baggage allowance, avoid overweight baggage fees',
          heading: 'Pack Smart. Fly Prepared. Avoid Surprise Baggage Fees.',
          subheading: 'Understand your baggage allowances, estimate luggage weight and check potential airline fees before you leave home.',
          schemaType: 'WebApplication'
        };

    const innerContentHtml = getHomepageHtml(lang);
    const bodyHtml = renderPageShell(meta, innerContentHtml, lang);
    return { meta, bodyHtml };
  }

  // 1. Check if path is an airline guide (e.g. /airlines/westjet-baggage or /fr/... or /zh/...)
  if (normalizedPath.startsWith('/airlines/')) {
    const slug = normalizedPath.replace(/^\/airlines\//, '');
    const rawGuide = getAirlineGuideBySlug(slug);
    if (rawGuide) {
      const guide = getLocalizedAirlineGuide(rawGuide, lang);
      const meta: StaticPageMeta = {
        path: guide.canonicalPath,
        title: guide.title,
        description: guide.metaDescription,
        keywords: guide.keywords,
        heading: guide.h1,
        subheading: isZh
          ? `适用 ${guide.name} 旅客的公开随身行李尺寸、客舱限重及托运收费标准。`
          : isFr
            ? `Dimensions de bagage de cabine publiées, limites de poids et frais de bagages pour les voyageurs ${guide.name}.`
            : `Published carry-on dimensions, weight limits, and baggage fees for ${guide.name} travelers.`,
        schemaType: 'WebPage'
      };

      const innerContentHtml = getAirlinePageHtml(rawGuide, lang);
      const bodyHtml = renderPageShell(meta, innerContentHtml, lang);
      return { meta, bodyHtml };
    }
    const calcMatch = getAirlineGuideByCalculatorSlug(slug);
    if (calcMatch) {
      const meta = getAirlineCalculatorPageMeta(calcMatch.guide, lang);
      const innerContentHtml = getAirlineCalculatorPageHtml(calcMatch.guide, lang);
      const bodyHtml = renderPageShell(meta, innerContentHtml, lang);
      return { meta, bodyHtml };
    }
  }

  // 2. Check if path is the Airline Directory Index (/airlines/, /fr/airlines/, /zh/airlines/)
  if (normalizedPath === '/airlines') {
    const meta: StaticPageMeta = isZh || isFr
      ? getPageMetaForLang('/airlines', lang)!
      : {
          path: '/airlines/',
          title: `Airline Baggage Guides (${ACTIVE_AIRLINE_COUNT} Active + ${ARCHIVED_AIRLINE_COUNT} Archived) | GateReady`,
          description: `Published carry-on sizes, weight caps, and checked bag fee tables for ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived) across North America, Europe, and Asia.`,
          keywords: 'airline baggage allowance, carry on dimensions by airline, checked baggage fees by airline, airline baggage limits 2026, luggage scale',
          heading: 'Airline Baggage Allowance & Fee Directory',
          subheading: `Published carry-on sizers, weight caps, and baggage fees for ${ACTIVE_AIRLINE_COUNT} active global airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide).`,
          schemaType: 'CollectionPage'
        };

    const innerContentHtml = getAirlineIndexPageHtml(lang);
    const bodyHtml = renderPageShell(meta, innerContentHtml, lang);
    return { meta, bodyHtml };
  }

  // 3. Intent Page: Baggage Fee Calculator (/baggage-fee-calculator/ or /fr/ or /zh/)
  if (normalizedPath === '/baggage-fee-calculator') {
    const meta: StaticPageMeta = isZh || isFr
      ? getPageMetaForLang('/baggage-fee-calculator', lang)!
      : {
          path: '/baggage-fee-calculator/',
          title: `Baggage Fee Calculator (${ACTIVE_AIRLINE_COUNT} Active Airlines) | GateReady`,
          description: `Free baggage fee calculator — no account needed. Estimate checked bag, carry-on, and overweight fees for ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived).`,
          keywords: 'baggage fee calculator, airline luggage fees, calculate baggage fees by airline, overweight baggage cost, carry on fee calculator, fare families luggage',
          heading: 'Airline Baggage Fee Calculator',
          subheading: `Free airline baggage fee calculator — estimate checked bag fees across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide) before heading to the airport.`,
          schemaType: 'WebApplication'
        };

    const innerContentHtml = getBaggageFeeCalculatorHtml(lang);
    const bodyHtml = renderPageShell(meta, innerContentHtml, lang);
    return { meta, bodyHtml };
  }

  // 4. Intent Page: Tare Weight Explainer
  if (normalizedPath === '/tare-weight') {
    const meta: StaticPageMeta = isZh || isFr
      ? getPageMetaForLang('/tare-weight', lang)!
      : {
          path: '/tare-weight/',
          title: 'What is Tare Weight? Empty Suitcase Guide – GateReady',
          description: 'Learn what luggage tare weight is, why empty bags consume up to 21% of checked allowances (or 32% in cabin), and how to avoid overweight fees.',
          keywords: 'what is tare weight, luggage tare weight, empty suitcase weight, baggage weight scale, overweight luggage fee prevention',
          heading: 'What is Tare Weight in Luggage & Travel?',
          subheading: 'Why your empty suitcase consumes up to 21% of checked allowances (or 32% of carry-on caps).',
          schemaType: 'Article'
        };

    const innerContentHtml = getTareWeightHtml(lang);
    const bodyHtml = renderPageShell(meta, innerContentHtml, lang);
    return { meta, bodyHtml };
  }

  // 5. Intent Page: Entry Requirements Hub
  if (normalizedPath === '/entry-requirements') {
    const meta: StaticPageMeta = isZh || isFr
      ? getPageMetaForLang('/entry-requirements', lang)!
      : {
          path: '/entry-requirements/',
          title: 'Entry Requirements & Passport Rules — GateReady',
          description: 'Check passport validity standards, 6-month entry rules, eTA/ESTA/UK ETA/ETIAS summaries, and official government advisories before departure.',
          keywords: 'entry requirements quick-check, passport validity rules, 6 month passport rule, ESTA eTA UK ETA requirements, international travel advisories, visa requirements',
          heading: 'Entry Requirements Quick-Check – Passport & Visa Rules',
          subheading: 'Official government intelligence and cross-border checklist rules before departure.',
          schemaType: 'WebPage'
        };

    const innerContentHtml = getEntryRequirementsHtml(lang);
    const bodyHtml = renderPageShell(meta, innerContentHtml, lang);
    return { meta, bodyHtml };
  }

  // 6. Intent Page: Requirements Hub
  if (normalizedPath === '/requirements') {
    const meta: StaticPageMeta = isZh || isFr
      ? getPageMetaForLang('/requirements', lang)!
      : {
          path: '/requirements/',
          title: 'Travel Requirements Hub — GateReady',
          description: `Look up published airline checked bag fees across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived) and passport validity rules before creating a trip.`,
          keywords: `travel requirements hub, baggage fee calculator, entry requirements quick-check, passport validity rules, ${ACTIVE_AIRLINE_COUNT} airlines baggage`,
          heading: 'Baggage Fees by Airline, Luggage Allowances & Entry Requirements',
          subheading: 'Look up published airline checked luggage fees and passport validity rules right now before creating a trip.',
          schemaType: 'CollectionPage'
        };

    const innerContentHtml = getRequirementsHubHtml(lang);
    const bodyHtml = renderPageShell(meta, innerContentHtml, lang);
    return { meta, bodyHtml };
  }

  // 7. Check if path is one of the static pages
  const meta = getPageMetaForLang(normalizedPath, lang) ?? STATIC_PAGES[normalizedPath];
  if (!meta) return null;

  if (normalizedPath === '/tsa-liquids-checker') {
    return { meta, bodyHtml: renderPageShell(meta, getTsaLiquidsCheckerHtml(lang), lang) };
  }
  if (normalizedPath === '/carry-on-checker') {
    return { meta, bodyHtml: renderPageShell(meta, getCarryOnCheckerHtml(lang), lang) };
  }
  if (normalizedPath === '/personal-item-checker') {
    return { meta, bodyHtml: renderPageShell(meta, getPersonalItemCheckerHtml(lang), lang) };
  }
  if (normalizedPath === '/packing-list-7-day') {
    return { meta, bodyHtml: renderPageShell(meta, getPackingList7DayHtml(lang), lang) };
  }
  if (normalizedPath === '/outfit-calculator') {
    return { meta, bodyHtml: renderPageShell(meta, getOutfitCalculatorHtml(lang), lang) };
  }
  if (normalizedPath === '/packing-list-apps-compared') {
    return { meta, bodyHtml: renderPageShell(meta, getPackingListAppsComparedHtml(lang), lang) };
  }
  if (normalizedPath === '/one-bag-every-airline') {
    return { meta, bodyHtml: renderPageShell(meta, getOneBagEveryAirlineHtml(lang), lang) };
  }
  if (normalizedPath === '/best-baggage-fee-calculator') {
    return { meta, bodyHtml: renderPageShell(meta, getBestBaggageFeeCalculatorHtml(lang), lang) };
  }
  if (normalizedPath === '/check-luggage-against-airline-rules') {
    return { meta, bodyHtml: renderPageShell(meta, getCheckLuggageRulesHtml(lang), lang) };
  }
  if (normalizedPath === '/cabin-intel') {
    return { meta, bodyHtml: renderPageShell(meta, getCabinIntelHtml(lang), lang) };
  }
  if (normalizedPath === '/cash-or-card') {
    return { meta, bodyHtml: renderPageShell(meta, getCashOrCardHtml(lang), lang) };
  }

  if (isZh) {
    const zhHtml = getStaticInnerHtmlZh(normalizedPath);
    if (zhHtml !== null) {
      return { meta, bodyHtml: renderPageShell(meta, zhHtml, lang) };
    }
  }

  if (isFr) {
    const frHtml = getStaticInnerHtmlFr(normalizedPath);
    if (frHtml !== null) {
      return { meta, bodyHtml: renderPageShell(meta, frHtml, lang) };
    }
  }

  let innerContentHtml = '';

  if (normalizedPath === '/about') {
    innerContentHtml = `
      <section class="space-y-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Who GateReady Is For</h2>
        <p class="text-base text-slate-700 leading-relaxed">
          GateReady (<strong>gateready.ca</strong>) is a dedicated trip packing app built for travelers who want to eliminate overweight baggage fees, avoid US TSA and Canadian CATSA security confiscations, and prevent surprises at the boarding gate.
        </p>
        <p class="text-slate-700 leading-relaxed">
          Whether you are flying on a budget carrier with strict 15-lb carry-on restrictions, embarking on an international family vacation with multiple checked suitcases, or taking a weekend trip with only a personal backpack, GateReady gives you structured luggage confidence before you leave home.
        </p>
      </section>

      <section class="space-y-4 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">What GateReady Does (In Plain Language)</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Per-Bag Weight Meters & Tare Deduction</h3>
            <p class="text-xs text-slate-600 mt-1">Accounts for empty luggage shell weight (e.g. 7.0 lbs carry-on, 10.5 lbs checked hardcase) plus individual packed items to model actual airport scale readings.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">US TSA 3-1-1 &amp; Canadian CATSA Liquids Compliance</h3>
            <p class="text-xs text-slate-600 mt-1">Evaluates toiletry bottles and non-solid food sizes against departure-country limits (US TSA ≤ 3.4 fl oz / 100 mL in 1 quart zip bag; Canada CATSA ≤ 100 mL / 100 g in 1 L resealable bag). Final clearance rests with checkpoint officers.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">${TOTAL_AIRLINE_POLICY_ENTRIES}-Entry Airline Baggage Reference (${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived)</h3>
            <p class="text-xs text-slate-600 mt-1">Pre-calibrated carry-on sizer dimensions (inches &amp; cm) and checked weight caps for ${ACTIVE_AIRLINE_COUNT} active global carriers (including Air Canada, WestJet, Delta, United, and British Airways), plus ${ARCHIVED_AIRLINE_COUNT} archived historical guide (Spirit Airlines, ceased operations May 2, 2026).</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Departure Readiness Tracking</h3>
            <p class="text-xs text-slate-600 mt-1">Item-by-item packing checklists, gate-check safety reminders (power banks, IDs, medications), and departure countdown schedules.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Rebalance Bags Luggage Optimizer (Silver+)</h3>
            <p class="text-xs text-slate-600 mt-1">Suggests safe item relocations across your bags when a suitcase is overweight. Strictly suggest-first with 1-click apply and complete undo. Enforces airline safety guardrails (never moving keys, medications, or lithium power banks into checked luggage) and gives an honest notice if no safe move exists.</p>
          </div>
        </div>
      </section>

      <section class="p-6 rounded-3xl bg-amber-50 border border-amber-200 space-y-3 mt-6">
        <h2 class="font-black text-lg text-amber-900">What GateReady Does NOT Do (Honesty Policy)</h2>
        <p class="text-xs text-amber-900 leading-relaxed">We believe software should never make false promises. GateReady is a self-service planning tool:</p>
        <ul class="space-y-1.5 text-xs text-amber-950 list-disc list-inside">
          <li><strong>No gate-change or boarding alerts:</strong> GateReady does not monitor air traffic control or live airport PA systems.</li>
          <li><strong>No live flight or gate data:</strong> We do not stream live telemetry or tail numbers.</li>
          <li><strong>No GPS bag tracking:</strong> GateReady is not an Apple AirTag or physical hardware beacon.</li>
          <li><strong>No camera scanning:</strong> We do not scan bags through your camera; luggage weights and items are selected by the user.</li>
          <li><strong>No physical scale hardware:</strong> The app models and estimates luggage weight based on tare benchmarks and item catalog baselines.</li>
          <li><strong>Fees are estimates:</strong> All baggage fee calculations are calculated from published airline fee tables. Because airlines frequently change rates and seat-tier terms, you should always verify with your airline prior to departure.</li>
        </ul>
      </section>

      <section class="space-y-3 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">How Airline Policies Are Researched &amp; Maintained</h2>
        <p class="text-sm text-slate-700 leading-relaxed">Each of our ${TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries (${ACTIVE_AIRLINE_COUNT} active carriers plus ${ARCHIVED_AIRLINE_COUNT} archived historical guide) is researched directly from published airline baggage pages, checked against fare-family rules, and stamped with its actual last-verified date. When a carrier ceases operations, its guide is moved to archived historical reference rather than counted as active. When an airline does not publish an audited L &times; W &times; H personal-item box size, GateReady says so plainly instead of guessing. Because airlines revise fees and rules without notice, always confirm final allowances on your ticket before departure.</p>
      </section>

      <section class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-200">
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
          <h2 class="text-base font-black text-slate-900">Language Availability</h2>
          <p class="text-xs text-slate-600 leading-relaxed">GateReady is available in English (en-CA), French (fr-CA), and Simplified Chinese (zh-Hans) across public guides, baggage calculators, and the trip workspace. Airline fees are displayed in each carrier’s published currency, while GateReady subscriptions are billed in Canadian dollars (CA$ / CAD).</p>
        </div>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
          <h2 class="text-base font-black text-slate-900">Free Tools &amp; Paid Plans</h2>
          <p class="text-xs text-slate-600 leading-relaxed">All airline guides, baggage fee calculators, carry-on and personal-item checkers, and the TSA / CATSA liquids checker are free to use without an account. Free accounts start at CA$0 (1 active trip, 2 bags, personal cloud sync) and include a 7-day full Platinum trial with no card required. Paid plans — Silver (CA$1.99/mo or CA$19.99/yr), Gold (CA$3.99/mo or CA$29.99/yr), and Platinum (CA$4.99/mo or CA$39.99/yr) — are billed in CAD via Stripe with a 14-day money-back guarantee.</p>
        </div>
      </section>

      <section class="p-5 rounded-3xl bg-purple-50 border border-purple-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-6">
        <div class="space-y-1">
          <h2 class="text-base font-black text-slate-900">Try GateReady’s Free Packing Tools</h2>
          <p class="text-xs text-slate-600">Check airline baggage fees, sizer dimensions, and TSA / CATSA liquids rules before your next flight — no account required.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <a href="/baggage-fee-calculator/" class="h-9 px-4 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">Baggage Fee Calculator</a>
          <a href="/carry-on-checker/" class="h-9 px-4 rounded-xl border border-purple-300 bg-white text-purple-800 font-bold text-xs inline-flex items-center">Carry-On Checker</a>
          <a href="/pricing/" class="h-9 px-3 text-purple-700 font-bold text-xs inline-flex items-center underline">View Plans &rarr;</a>
        </div>
      </section>

      <section class="space-y-3 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Who Makes GateReady</h2>
        <p class="text-slate-700">GateReady is developed and operated by <strong>CSM App Holdings</strong>.</p>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between flex-wrap gap-3">
          <div>
            <div class="font-bold text-slate-900 text-xs">CSM App Holdings</div>
            <div class="text-[11px] text-slate-600">Sole Support Contact: <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a></div>
          </div>
          <div class="flex items-center gap-2.5">
            <a href="${OFFICIAL_SOCIAL_LINKS.facebook}" target="_blank" rel="noopener noreferrer" aria-label="GateReady on Facebook" title="Follow GateReady on Facebook" class="w-8 h-8 rounded-xl border border-purple-200 bg-white text-slate-600 hover:text-purple-700 hover:border-purple-400 hover:bg-purple-50 inline-flex items-center justify-center transition-colors">${FACEBOOK_SVG_ICON}</a>
            <a href="${OFFICIAL_SOCIAL_LINKS.instagram}" target="_blank" rel="noopener noreferrer" aria-label="GateReady on Instagram" title="Follow GateReady on Instagram" class="w-8 h-8 rounded-xl border border-purple-200 bg-white text-slate-600 hover:text-purple-700 hover:border-purple-400 hover:bg-purple-50 inline-flex items-center justify-center transition-colors">${INSTAGRAM_SVG_ICON}</a>
            <a href="/contact/" class="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5">Contact Team</a>
          </div>
        </div>
      </section>
    `;
  } else if (normalizedPath === '/privacy') {
    innerContentHtml = `
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 text-xs text-slate-500 font-medium">
        <span>Last updated: December 4, 2026</span>
        <span class="font-semibold text-purple-700">CSM App Holdings</span>
      </div>
      <section class="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-2.5 mt-4">
        <h2 class="text-sm sm:text-base font-black text-purple-950">Privacy at a Glance</h2>
        <ul class="list-disc list-inside space-y-1 text-xs text-slate-700">
          <li><strong>Guest mode:</strong> Without an account, your trips, bag weights, and checklists remain strictly in your browser&apos;s local storage.</li>
          <li><strong>Accounts &amp; sharing:</strong> Signed-in accounts sync trips, Travel Wallet entries, and companion-shared trips via Google Firebase.</li>
          <li><strong>No data selling:</strong> GateReady never sells, rents, or monetizes your personal information.</li>
          <li><strong>Transactional emails only:</strong> When active, departure reminders are sent from alerts@gateready.ca via Resend — never marketing blasts.</li>
          <li><strong>Your rights:</strong> Request access, correction, or a portable copy via csmappholdings@gmail.com (answered within 30 days), or permanently delete your account anytime in Settings.</li>
        </ul>
      </section>
      <section class="space-y-3 mt-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">1. Overview &amp; Data Philosophy</h2>
        <p class="text-slate-700 leading-relaxed">
          GateReady (<strong>gateready.ca</strong>), operated by <strong>CSM App Holdings</strong>, is built with a privacy-first approach. We believe travelers should be able to plan trips without handing over unnecessary personal details.
        </p>
        <p class="text-xs font-semibold text-emerald-700">GateReady does not sell, rent, or monetize your personal data.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">2. What Data We Collect &amp; Where It Lives</h3>
        <p class="text-xs text-slate-600"><strong>Guest Visitors (Without an Account):</strong> When you use GateReady without creating an account, all of your trip data, baggage manifests, item weights, and departure schedules are stored exclusively in your own web browser using HTML5 <strong>localStorage</strong>. Guest trips are <strong>not</strong> backed up to the cloud or transmitted to any server.</p>
        <p class="text-xs text-slate-600"><strong>Registered Account Holders:</strong> When you create a free GateReady account to sync across devices, we collect your email address and display name. Your saved trips and packing lists are securely synced via Google Firebase Cloud Firestore. We enforce email verification on password accounts to protect account integrity.</p>
        <p class="text-xs text-slate-600"><strong>Travel Wallet Entries (Saved by You):</strong> If you use the Travel Wallet, the details you choose to save—such as loyalty program numbers, Known Traveller / TSA PreCheck / NEXUS numbers, hotel and car rental accounts, passport identifiers or expiry dates, and booking references (PNRs)—are stored in your Google Firebase Cloud Firestore account and account-scoped browser localStorage when signed in, or strictly in your browser&apos;s localStorage as a guest.</p>
        <p class="text-xs text-slate-600"><strong>Family &amp; Companion Trip Sharing:</strong> When you invite a family member or travel companion by email and they accept, we store the invitation record (member emails and account IDs) and the shared trip record in Cloud Firestore so both you and your accepted companions can view and edit your shared trips. Removing a companion immediately revokes their shared access.</p>
        <p class="text-xs text-slate-600"><strong>Paid Subscriptions &amp; Payment Information:</strong> All payment processing, plan subscriptions, and invoices are handled securely via <strong>Stripe</strong>. GateReady and CSM App Holdings never receive, process, or store your credit card numbers or banking credentials.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">3. Local Storage &amp; Session State</h3>
        <p class="text-xs text-slate-600">GateReady relies on local browser storage rather than advertising tracking cookies to remember your packed items, bag tare weights, weight/temperature units (lbs/kg, °F/°C), theme preference, and referral attribution code.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">4. Third-Party Service Providers</h3>
        <ul class="list-disc list-inside space-y-1.5 text-xs text-slate-600">
          <li><strong>Google Firebase:</strong> User authentication, secure session token handling, and Cloud Firestore database storage for synced trips, Travel Wallet entries, and companion sharing.</li>
          <li><strong>Stripe:</strong> Payment processing, embedded checkout, subscription billing, and tax calculation.</li>
          <li><strong>Cloudflare:</strong> Hosts the GateReady website and application routes and runs the scheduled departure-reminder service; processes technical request data (such as IP addresses and HTTP request metadata) needed to deliver the service securely and reliably.</li>
          <li><strong>Resend:</strong> Sends transactional departure-reminder emails (and packing list emails you request); receives your recipient email address and the trip departure details needed to compose and deliver those emails.</li>
        </ul>
        <div class="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-xs text-purple-900">
          <strong>Notice on Future Advertising:</strong> If display advertising is introduced in the future, this policy will be updated prior to deployment to disclose third-party advertising cookies, network tracking, and opt-out options.
        </div>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">5. Transactional &amp; Departure-Reminder Emails</h3>
        <p class="text-xs text-slate-600 leading-relaxed">When email departure reminders are active for a signed-in account with dated trips, GateReady sends strictly <strong>transactional</strong> emails from <strong>alerts@gateready.ca</strong> via <strong>Resend</strong> at scheduled milestones before departure (<strong>14 days, 7 days, 3 days, and 24 hours</strong> before departure). These messages contain only your trip readiness and baggage reminders—we never send marketing blasts or promotional newsletters through departure reminders.</p>
        <p class="text-xs text-slate-600 leading-relaxed"><strong>How to stop them:</strong> You can stop departure-reminder emails at any time by turning off email reminders in <strong>Travel Departure Reminders &rarr; Preferences</strong> (the bell icon in the app header), by archiving or deleting the trip, or by deleting your account. If you write to <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>, we use your email address to respond to and resolve your support, refund, or privacy request.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">6. Your Rights &amp; Data Deletion</h3>
        <ul class="list-disc list-inside space-y-1.5 text-xs text-slate-600">
          <li><strong>Access, Correction &amp; Portable Copy:</strong> You may request access to, correction of, or a portable copy of the personal information we hold about you by emailing <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline font-bold">csmappholdings@gmail.com</a> from your registered account email. We answer privacy requests within <strong>30 days</strong>.</li>
          <li><strong>Deleting Trips:</strong> You can delete any trip at any time directly inside the app (&ldquo;Delete Trip&rdquo;), which removes it locally and from Cloud Firestore.</li>
          <li><strong>Account Deletion:</strong> You can permanently delete your account and erase all associated cloud data directly within the app at any time via <strong>Settings &rarr; Preferences &rarr; &ldquo;Delete Account &amp; Erase Cloud Data&rdquo;</strong>, which immediately and permanently deletes your user profile, cloud trips, Travel Wallet entries, and checklists in Cloud Firestore, and permanently deletes your authentication record. Alternatively, email <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a> from your registered email address as a fallback.</li>
        </ul>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">7. Retention</h3>
        <p class="text-xs text-slate-600 leading-relaxed">We keep account data only for as long as your account exists or as needed to provide the GateReady service and respond to your requests. Guest data lives exclusively in your own browser and is never stored on GateReady servers. Deleting a trip or deleting your account removes that data from active systems immediately and permanently.</p>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">8. Location</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady does not track, collect, or store your device&apos;s geographic location.</p>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">9. Cross-Border Processing</h3>
        <p class="text-xs text-slate-600 leading-relaxed">Our named service providers (Google Firebase, Stripe, Cloudflare, and Resend) process and store personal information in Canada and/or the United States (and across their global network infrastructure where required to route requests). When personal information is processed outside your home province, territory, or country, it may be subject to the laws of that jurisdiction, including lawful access by courts or authorities there.</p>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">10. Children&apos;s Privacy</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady is a general-audience travel utility and is not directed at or intended for children under the age of 13. In Quebec, a user under the age of 14 must have a parent or guardian&apos;s consent before providing personal information or creating an account. We do not knowingly collect personal information from children below these thresholds without required consent; if we learn that we have inadvertently collected personal information from a child without required consent, we will promptly delete it upon notice to <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">11. Privacy Officer &amp; Contact</h3>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
          <div class="font-bold text-slate-900">Privacy Officer — the person responsible for personal information at CSM App Holdings</div>
          <div>Owner: CSM App Holdings</div>
          <div class="font-mono">Privacy &amp; Support Email: <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline font-bold">csmappholdings@gmail.com</a></div>
        </div>
      </section>
    `;
  } else if (normalizedPath === '/terms') {
    innerContentHtml = `
      <div class="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500 font-medium">
        <span>Last updated: December 7, 2026</span>
        <span class="font-semibold text-purple-700">CSM App Holdings</span>
      </div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">1. Agreement to Terms</h2>
        <p class="text-slate-700 leading-relaxed">
          These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of <strong>GateReady</strong> (accessible at <strong>gateready.ca</strong>), provided by <strong>CSM App Holdings</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;). By accessing or using GateReady, you agree to be bound by these Terms. If you disagree with any part of these Terms, you must discontinue use of the service.
        </p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">2. Planning Estimates &amp; Official Carrier Authority</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady is provided strictly as a self-service personal packing, weight modeling, and travel-readiness planning tool. Baggage fees, carry-on sizer dimensions, weight thresholds, tare weight deductions, passport buffer notices, and US TSA / Canadian CATSA liquids rule checks displayed within GateReady are planning estimates derived from published airline fee tables and public airport security guidance. Our airline reference directory covers <strong>${TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries spanning ${ACTIVE_AIRLINE_COUNT} active carriers plus ${ARCHIVED_AIRLINE_COUNT} archived historical airline guide (Spirit Airlines, which ceased flight operations May 2, 2026)</strong>, preserved strictly for historical reference. Airlines modify luggage allowances, fare-family fees, route/seasonal pricing, and codeshare operating-carrier rules without notice, and airport security screening officers exercise sole authority over screening clearance. GateReady does not guarantee carrier fee totals, airport check-in acceptance, or security screening clearance. You remain solely responsible for verifying current rules directly with your operating carrier and official screening authorities prior to departure.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">3. Plans, Subscriptions, 7-Day Free Trial &amp; Refunds</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady offers: Free Starter (${PLAN_DEFINITIONS.FREE.formattedMonthly}; ${PLAN_DEFINITIONS.FREE.features.join(', ').toLowerCase()}, 63-country Cash-or-Card guides, Boeing 737 Cabin Intel preview, watermarked QR/PDF previews); Silver (${PLAN_DEFINITIONS.SILVER.formattedMonthly}/mo or ${PLAN_DEFINITIONS.SILVER.formattedYearly}/yr; ${PLAN_DEFINITIONS.SILVER.features.join(', ').toLowerCase()}, Return Trip Repack, Packing Presets, clean unwatermarked QR/PDF exports); Gold (${PLAN_DEFINITIONS.GOLD.formattedMonthly}/mo or ${PLAN_DEFINITIONS.GOLD.formattedYearly}/yr; ${PLAN_DEFINITIONS.GOLD.features.join(', ').toLowerCase()}); Platinum (${PLAN_DEFINITIONS.PLATINUM.formattedMonthly}/mo or ${PLAN_DEFINITIONS.PLATINUM.formattedYearly}/yr; ${PLAN_DEFINITIONS.PLATINUM.features.join(', ').toLowerCase()}). ${TRIAL_TERMS_EXACT} Because no payment card is collected to begin a free account or trial, you will never be charged automatically at trial end; ${TRIAL_DROP_NOTE} All trips, bags, and packing checklists you created remain stored in your account. Paid subscriptions are billed in Canadian dollars (CA$ / CAD), processed securely via <strong>Stripe</strong>, renew automatically until canceled anytime from your Account menu &rarr; Manage subscription (Stripe Billing Portal), via your Stripe email receipt, or by emailing <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>, and include a full 14-day money-back guarantee (email <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a> for a 100% refund within 3–5 business days; see our <a href="/refunds/" class="text-purple-600 underline">Refund Policy</a>).</p>
        <p class="text-xs text-slate-600 leading-relaxed"><strong>Account Suspension &amp; Termination:</strong> CSM App Holdings may suspend or terminate an account that breaches these Terms or abuses the service (such as automated scraping, fraud, or circumventing security or plan safeguards). Your right to delete your own account at any time remains unchanged under Section 4 and our Privacy Policy.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">4. Guest Local Storage vs. Cloud Account Sync</h3>
        <p class="text-xs text-slate-600 leading-relaxed">Guest trip lists are stored exclusively in your browser's localStorage and are not backed up to cloud servers; clearing browser storage or cookies, using private browsing windows, or switching devices permanently erases un-synced guest data, and CSM App Holdings is not responsible for loss of guest-only browser data. Creating a free GateReady account enables personal cloud synchronization via Google Firebase Cloud Firestore and instant permanent erasure at any time under Settings &rarr; Preferences &rarr; Delete Account &amp; Erase Cloud Data (see <a href="/privacy/" class="text-purple-600 underline">Privacy Policy</a>).</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">5. Emergency QR Recovery Tags &amp; Feature Limitations</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady allows eligible users to generate printable Emergency QR luggage tags encoding contact information (phone/WhatsApp or email) designed to omit your home street address. Free accounts face watermarked preview limitations, while Silver, Gold, and Platinum unlock unwatermarked high-resolution printable tags. You are solely responsible for verifying contact details printed on luggage tags. GateReady and CSM App Holdings do not provide GPS tracking, baggage insurance, or guaranteed recovery of lost luggage.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">6. Referral Program Terms</h3>
        <p class="text-xs text-slate-600 leading-relaxed">When you invite a friend using your unique referral link, your friend receives 1 free month of the Platinum Plan (CA$4.99 value) upon verified account creation, and you receive 1 free month of Platinum automatically upon their qualifying signup. Neither party needs to enter a payment card. We reserve the right to void or revoke referral credits earned through duplicate accounts, automated bots, or self-referrals.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">7. Acceptable Use &amp; Intellectual Property</h3>
        <p class="text-xs text-slate-600 leading-relaxed">All GateReady software, UI designs, branding, and curated reference compilations remain the property of CSM App Holdings. You agree not to misuse GateReady, including scraping or bulk-crawling luggage datasets beyond standard search indexing, circumventing tier limits or authentication safeguards, reverse engineering or redistributing proprietary code or visual assets, or using the service for unlawful or fraudulent purposes.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">8. Disclaimer &amp; Limitation of Liability</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, or non-infringement. To the maximum extent permitted by applicable law, CSM App Holdings shall not be liable for any direct, indirect, incidental, special, consequential, or punitive damages—including airline baggage fees, overweight/oversize surcharges, denied boarding, lost or damaged luggage, confiscated items at security screening, missed connections, or loss of locally stored browser data.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">9. Governing Law</h3>
        <p class="text-xs text-slate-600 leading-relaxed">These Terms and any dispute arising out of or relating to GateReady or these Terms are governed by the laws of the Province of Ontario and the applicable federal laws of Canada, without regard to conflict-of-law principles. Any disputes are subject to the jurisdiction of the courts of Ontario, Canada.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">10. Changes to Terms &amp; Contact</h3>
        <p class="text-xs text-slate-600 leading-relaxed">We may update these Terms periodically and will revise the &ldquo;Last updated&rdquo; date above when changes take effect; continued use after posting constitutes acceptance. Questions regarding these Terms? Contact CSM App Holdings at our sole official support address: <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>.</p>
      </section>
    `;
  } else if (normalizedPath === '/contact') {
    innerContentHtml = `
      <div class="text-xs text-slate-500 font-medium">Last updated: December 4, 2026</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Contact GateReady Support</h2>
        <p class="text-slate-700 leading-relaxed">We are here to help with your trip lists, airline baggage calculations, and account support.</p>
      </section>
      <section class="p-6 rounded-3xl bg-purple-50 border border-purple-200 space-y-3 mt-4">
        <div class="text-xs font-bold text-purple-700 uppercase">Sole Official Support Email</div>
        <a href="mailto:csmappholdings@gmail.com" class="text-base font-bold text-purple-700 underline block">csmappholdings@gmail.com</a>
        <div class="text-xs text-slate-600">Expected response: We aim to reply to all inquiries within a few business days. (We do not offer 24/7 support).</div>
      </section>
      <section class="space-y-2 pt-6 border-t border-slate-200 text-xs text-slate-600">
        <h3 class="font-bold text-slate-900 text-sm">Company Information:</h3>
        <div><strong>Operating Company:</strong> CSM App Holdings · gateready.ca</div>
        <div><strong>Support Email:</strong> csmappholdings@gmail.com</div>
        <div><strong>Privacy Officer:</strong> Privacy Officer — the person responsible for personal information at CSM App Holdings (<a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline font-semibold">csmappholdings@gmail.com</a>)</div>
      </section>
    `;
  } else if (normalizedPath === '/faq') {
    const formatFaqAnswerHtml = (raw: string): string =>
      raw
        .replace(
          /csmappholdings@gmail\.com/g,
          '<a href="mailto:csmappholdings@gmail.com" class="font-bold underline text-purple-600">csmappholdings@gmail.com</a>'
        )
        .replace(
          /Privacy Policy \(\/privacy\/?\)/g,
          '<a href="/privacy/" class="font-bold underline text-purple-600">Privacy Policy</a>'
        )
        .replace(
          /(\/(?:airlines\/[a-z0-9-]+|personal-item-checker|baggage-fee-calculator|carry-on-checker|tsa-liquids-checker|tare-weight|outfit-calculator|packing-list-7-day)\/)/g,
          '<a href="$1" class="font-bold underline text-purple-600">$1</a>'
        );
    const faqCards = MAIN_FAQS.map((item) => `
      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <h3 class="font-bold text-slate-900">${item.question}</h3>
        <p class="text-xs text-slate-600 mt-1 leading-relaxed">${formatFaqAnswerHtml(item.answer)}</p>
      </div>
    `).join('');
    const popularCards = POPULAR_BAGGAGE_FAQS.map((item) => `
      <div${item.id ? ` id="${item.id}"` : ''} class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <h3 class="font-bold text-slate-900">${item.question}</h3>
        <p class="text-xs text-slate-600 mt-1 leading-relaxed">${formatFaqAnswerHtml(item.answer)}</p>
      </div>
    `).join('');
    innerContentHtml = `
      <div class="text-xs text-slate-500 font-medium">Last updated: December 9, 2026</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Frequently Asked Questions</h2>
        <div class="space-y-4 pt-3">
          ${faqCards}
        </div>
      </section>
      <section class="space-y-3 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Baggage questions people actually ask</h2>
        <div class="space-y-4 pt-2">
          ${popularCards}
        </div>
      </section>
      <section class="mt-6 p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs text-slate-700">
        <strong class="text-slate-900">Comparing packing-list apps?</strong> Read our <a href="/packing-list-apps-compared/" class="font-bold text-purple-700 underline">side-by-side comparison of GateReady, PackPoint, Packr, and Packing Pro →</a>
      </section>
    `;
  } else if (normalizedPath === '/pricing') {
    innerContentHtml = `
      <section class="space-y-6">
        <div class="space-y-3 text-center max-w-3xl mx-auto">
          <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Transparent Plans for Every Type of Traveler</h2>
          <p class="text-slate-700 leading-relaxed">${TRIAL_TERMS_EXACT}</p>
          <div class="pt-1 space-y-1">
            <a href="/?action=new_trip" class="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-purple-600 text-white font-black text-xs">${TRIAL_CTA_LABEL}</a>
            <div class="text-xs font-semibold text-slate-600">${TRIAL_DROP_NOTE}</div>
          </div>
        </div>
        <div class="text-center">
          <span class="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold">All paid plans are billed in Canadian dollars (CA$ / CAD) via Stripe — starting at CA$1.99/mo or CA$19.99/yr.</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <h3 class="font-bold text-slate-900">Free (${PLAN_DEFINITIONS.FREE.formattedMonthly})</h3>
              <p class="text-[11px] font-semibold text-slate-500">${PLAN_DEFINITIONS.FREE.tagline} ${TRIAL_DROP_NOTE}</p>
              <p class="text-xs text-slate-600 mt-1">${PLAN_DEFINITIONS.FREE.features.join(', ')}.</p>
            </div>
            <a href="/" class="block text-center py-2 rounded-xl border border-slate-300 text-slate-900 font-bold text-xs">${TRIAL_CTA_LABEL}</a>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <h3 class="font-bold text-purple-900">Silver (${PLAN_DEFINITIONS.SILVER.formattedMonthly}/mo · ${PLAN_DEFINITIONS.SILVER.formattedYearly}/yr)</h3>
              <p class="text-[11px] font-semibold text-purple-700">${PLAN_DEFINITIONS.SILVER.tagline}</p>
              <p class="text-xs text-slate-600 mt-1">${PLAN_DEFINITIONS.SILVER.features.join(', ')}.</p>
            </div>
            <div class="space-y-1.5 pt-2">
              <a href="/pricing/" class="block text-center py-2 rounded-xl bg-purple-600 text-white font-bold text-xs">Choose Silver Monthly (${PLAN_DEFINITIONS.SILVER.formattedMonthly}/mo)</a>
              <a href="/pricing/" class="block text-center py-1.5 rounded-xl border border-purple-300 text-purple-800 font-semibold text-[11px]">Or buy Annual (${PLAN_DEFINITIONS.SILVER.formattedYearly}/yr)</a>
              <div class="text-[10px] text-center text-slate-500">14-day money-back guarantee via Stripe.</div>
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-amber-50 border-2 border-amber-500 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <div class="text-[10px] font-black uppercase tracking-wider text-amber-700">MOST POPULAR</div>
              <h3 class="font-bold text-slate-900 mt-0.5">Gold (${PLAN_DEFINITIONS.GOLD.formattedMonthly}/mo · ${PLAN_DEFINITIONS.GOLD.formattedYearly}/yr)</h3>
              <p class="text-[11px] font-semibold text-amber-900">Pack the same trip together — 2 travelers with live companion sync and unlimited active trips.</p>
              <p class="text-[11px] text-amber-800">${PLAN_DEFINITIONS.GOLD.tagline}</p>
              <p class="text-xs text-slate-600 mt-1">${PLAN_DEFINITIONS.GOLD.features.join(', ')}.</p>
            </div>
            <div class="space-y-1.5 pt-2">
              <a href="/pricing/" class="block text-center py-2 rounded-xl bg-amber-500 text-white font-black text-xs">Choose Gold Monthly (${PLAN_DEFINITIONS.GOLD.formattedMonthly}/mo)</a>
              <a href="/pricing/" class="block text-center py-1.5 rounded-xl border border-amber-300 text-amber-900 font-semibold text-[11px]">Or buy Annual (${PLAN_DEFINITIONS.GOLD.formattedYearly}/yr)</a>
              <div class="text-[10px] text-center text-slate-500">14-day money-back guarantee via Stripe.</div>
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <h3 class="font-bold text-indigo-900">Platinum (${PLAN_DEFINITIONS.PLATINUM.formattedMonthly}/mo · ${PLAN_DEFINITIONS.PLATINUM.formattedYearly}/yr)</h3>
              <p class="text-[11px] font-semibold text-indigo-800">Unlimited travelers &amp; family sharing across devices — pack and rebalance everyone’s bags together.</p>
              <p class="text-[11px] text-indigo-700">${PLAN_DEFINITIONS.PLATINUM.tagline}</p>
              <p class="text-xs text-slate-600 mt-1">${PLAN_DEFINITIONS.PLATINUM.features.join(', ')}.</p>
            </div>
            <div class="space-y-1.5 pt-2">
              <a href="/pricing/" class="block text-center py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs">Choose Platinum Monthly (${PLAN_DEFINITIONS.PLATINUM.formattedMonthly}/mo)</a>
              <a href="/pricing/" class="block text-center py-1.5 rounded-xl border border-indigo-300 text-indigo-800 font-semibold text-[11px]">Or buy Annual (${PLAN_DEFINITIONS.PLATINUM.formattedYearly}/yr)</a>
              <div class="text-[10px] text-center text-slate-500">14-day money-back guarantee via Stripe.</div>
            </div>
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
          <div class="font-black uppercase tracking-wider text-[11px] text-emerald-700">Only travel once a year? Annual baggage insurance math</div>
          <div class="font-bold text-sm text-slate-900">${FEE_MATH_STATEMENT}</div>
          <div>${FEE_MATH_YEARLY_FRAME}</div>
        </div>
        <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 class="text-base font-black text-slate-900">Trial, Refund &amp; Cancellation Facts</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700">
            <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900">What happens on day 7 of the free trial?</div>
              <p><strong>${TRIAL_DROP_NOTE}</strong> No credit card is required to sign up, and all created trips and lists remain saved on Free.</p>
            </div>
            <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900">How do 14-day refunds work?</div>
              <p>Email csmappholdings@gmail.com with your account email or Stripe receipt within 14 days for a full refund in 3–5 business days.</p>
            </div>
            <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900">How does cancellation work?</div>
              <p>Cancel anytime from your Account menu &rarr; Manage subscription (Stripe Billing Portal), your Stripe email receipt, or by emailing csmappholdings@gmail.com.</p>
            </div>
          </div>
        </div>
      </section>
    `;
  } else if (normalizedPath === '/how-it-works') {
    innerContentHtml = `
      <section class="space-y-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">How GateReady Works in 5 Steps</h2>
        <div class="space-y-3 pt-2">
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">1. Create Your Trip &amp; Set Travel Dates</h3>
            <p class="text-xs text-slate-600 mt-1">Enter your destination, departure countdown, and travel dates to activate your personalized travel preparation workspace.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">2. Select Travel Mode &amp; Operating Airline</h3>
            <p class="text-xs text-slate-600 mt-1">Choose from ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide) and fare families to load published carry-on sizer dimensions and checked luggage weight limits.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">3. Add Luggage &amp; Calibrate Suitcase Tare Weight</h3>
            <p class="text-xs text-slate-600 mt-1">Deduct empty bag shell weight (5.5–7.0 lbs for carry-ons, 8.5–10.5 lbs for checked suitcases, or 1.5–3.0 lbs for personal items) to ensure packed belongings remain strictly within airline allowances.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">4. Packing Weight Meters &amp; TSA / CATSA Liquids Audit</h3>
            <p class="text-xs text-slate-600 mt-1">Monitor Packing Weight Meters as you pack and audit carry-on liquids against departure-country rules (US TSA 3-1-1 ≤ 3.4 fl oz / 100 mL in a 1-quart zip bag; Canada CATSA ≤ 100 mL / 100 g in a 1-liter resealable bag) — planning guidance only.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">5. Review Departure Readiness, Rebalance &amp; Print Manifests</h3>
            <p class="text-xs text-slate-600 mt-1">Check your 0–100% Departure Readiness Score, rebalance overweight bags with 1 click, and generate emergency QR luggage tags.</p>
          </div>
        </div>
      </section>
    `;
  } else if (normalizedPath === '/demo') {
    innerContentHtml = `
      <section class="space-y-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Interactive Product Walkthrough</h2>
        <p class="text-slate-700 leading-relaxed">Explore the GateReady workflow without creating an account or subscribing: Travel Dashboard, Packing Weight Meters &amp; Empty Bag Tare Deduction (1.5–3.0 lbs personal, 5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked), rule-based US TSA 3-1-1 &amp; Canadian CATSA Liquids Checklist, privacy-safe Emergency QR Luggage Tags, and Departure Readiness reviews.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Your Entire Trip. One Clear Dashboard.</h3>
            <p class="text-xs text-slate-600 mt-1">Active trip cards, departure countdowns, bag weight compliance gauges, and instant access to Luggage Library and Travel Wallet.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Know Your Bag Weight Before You Fly.</h3>
            <p class="text-xs text-slate-600 mt-1">Safe, Caution, and Overweight headroom bars calibrated across ${ACTIVE_AIRLINE_COUNT} active airline tables (+${ARCHIVED_AIRLINE_COUNT} archived guide) with empty suitcase tare deduction.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Pack With Confidence. Forget Less.</h3>
            <p class="text-xs text-slate-600 mt-1">Categorized per-bag checklists with rule-based US TSA 3-1-1 &amp; Canadian CATSA carry-on liquids checks (≤ 3.4 fl oz / 100 mL).</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Give Lost Luggage a Better Chance of Getting Home.</h3>
            <p class="text-xs text-slate-600 mt-1">Privacy-safe QR contact tags omitting your home street address (watermarked preview on Free; full unwatermarked tags on Silver+).</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-3 pt-4">
          <a href="/" class="h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">Start Your Free Trip</a>
          <a href="/pricing/" class="h-10 px-5 rounded-xl border border-slate-300 text-slate-800 font-bold text-xs inline-flex items-center">View Plans &amp; Pricing</a>
        </div>
      </section>
    `;
  } else if (normalizedPath === '/cookies') {
    innerContentHtml = `
      <div class="text-xs text-slate-500 font-medium">Last updated: December 4, 2026</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Cookie & Storage Policy</h2>
        <p class="text-slate-700 leading-relaxed">GateReady (gateready.ca) operated by CSM App Holdings uses browser localStorage for trips (gateready_trips_data_v2) and user preferences (lbs/kg, °C/°F). Authentication sessions are handled via essential Firebase tokens, and subscription payments are handled via Stripe secure checkout storage and essential fraud-prevention cookies. GateReady sets no analytics or advertising cookies today (no behavioral ad networks or analytics tracking cookies are active without your consent). If analytics or advertising is ever introduced in the future, we will update this policy and have a consent mechanism in place before any such cookie is set.</p>
        <p class="text-xs text-slate-600">Questions? Contact <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>.</p>
      </section>
    `;
  } else if (normalizedPath === '/refunds') {
    innerContentHtml = `
      <div class="text-xs text-slate-500 font-medium">Last updated: December 7, 2026</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Refund Policy &amp; 14-Day Guarantee</h2>
        <p class="text-slate-700 leading-relaxed">All paid GateReady plans (Silver, Gold, Platinum) carry a full 14-day money-back guarantee. If unsatisfied, email <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a> with your email or Stripe receipt reference for a 100% refund processed via Stripe in 3 to 5 business days.</p>
        <p class="text-xs text-slate-600">Cancel renewals anytime from your Account menu &rarr; Manage subscription (Stripe Billing Portal), via your Stripe email receipt, or by emailing csmappholdings@gmail.com. ${TRIAL_TERMS_EXACT} It will never bill automatically.</p>
      </section>
    `;
  } else if (normalizedPath === '/changelog') {
    innerContentHtml = `
      <section class="space-y-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">GateReady Product Changelog</h2>
        <div class="space-y-4 pt-2">
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-600">
            <div class="font-bold text-purple-900 text-sm">December 18, 2026 — Send-Back Fixes &amp; 76-Airline Coverage Expansion (56 → 76)</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>20 New Global Airlines (75 Active + 1 Archived):</strong> Added audited EN/FR/ZH guides, fee tables, and 60 new per-airline calculators for AirAsia, Thai Airways, Malaysia Airlines, EgyptAir, Royal Air Maroc, Saudia, Air New Zealand, Virgin Australia, Cebu Pacific, Norwegian, Brussels Airlines, Aegean Airlines, Pegasus Airlines, flydubai, Air Arabia, Gulf Air, ZIPAIR Tokyo, Jetstar Airways, Vueling, and Condor (178 URLs per locale / 534 total; 53 audited underseat box dims, 23 honestly unmarked). Skipped <em>Scoot</em> and <em>Oman Air</em> pending consistent fare-family fee breakdown without guesswork.</li>
              <li><strong>Carry-On-Included Verdicts &amp; Signed-In Save-to-Trip:</strong> Shows the &ldquo;Included on this fare&rdquo; verdict card on every fare with free overhead carry-on (including Air Transat Eco Standard, listing CAD $40 checked / +CAD $100 overweight as secondary details without a headline money line; Flair Bundle, Flair Bare CAD $39/$49, and Porter unchanged), keeps &ldquo;Save to trip&rdquo; visible for signed-in users even after guest CTA dismissal, preserves checker inputs across EN/FR/中文 switches, and surfaces &ldquo;Delete Account &amp; Erase Cloud Data&rdquo; in the avatar menu and dashboard.</li>
              <li><strong>Porter Transatlantic Source &amp; /llms.txt Sync:</strong> Confirmed Porter Airlines Transatlantic checked fees (<code>PorterClassic Basic</code>: CAD $85 1st / CAD $100 2nd; <code>PorterClassic Standard</code>: Included ($0) 1st / CAD $100 2nd; source: <a href="https://www.flyporter.com/en-ca/travel-information/baggage" class="underline font-semibold" rel="noopener noreferrer">flyporter.com</a>), tightened Simplified Chinese luggage copy, and updated <code>/llms.txt</code> for <code>/zh/</code> and 76 policy entries.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">December 17, 2026 — Cloudflare _redirects Consolidation (No User-Facing Change)</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Static-First _redirects &amp; Build Guard:</strong> Ordered all 119 static exact-match 301 rules before the 3 wildcard (<code>*</code>) dynamic rules (reducing Cloudflare’s counted dynamic rules from 120 to 3 with zero target or status changes) and added a local build check failing above 90 dynamic rules.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-500">
            <div class="font-bold text-purple-900 text-sm">December 15, 2026 — Simplified Chinese /zh/ (zh-Hans) Launch</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Complete 138-Page /zh/ Mirror:</strong> Launched full Simplified Chinese localization across all 138 public routes (homepage, calculators, checkers, informational pages, directory, and all 56 airline guides + 56 per-airline calculators) with reciprocal <code>hreflang="zh-Hans"</code> and <code>/sitemap-zh.xml</code>.</li>
              <li><strong>EN / FR / 中文 Switcher &amp; Trilingual App + Emails:</strong> Translated app workspaces, checklists, modals, verification emails, and departure alerts into Mainland Simplified Chinese, defaulting <code>/zh/</code> sessions to metric <code>kg</code> and <code>cm</code> without overriding saved user preferences while keeping GateReady plans billed in CAD.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-400">
            <div class="font-bold text-purple-900 text-sm">December 15, 2026 (Send-Back) — Included-Fare Verdicts, Result CTA Timing, ?airline= Routing &amp; UK ETA</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Included-Fare Verdicts &amp; CTA Gating:</strong> Surfaces explicit &ldquo;Included on this fare&rdquo; badges when carry-on and 1st checked bags are CA$0 (zero invented numbers), holds guest trial CTAs until user interaction (with signed-in &ldquo;Save to trip&rdquo; on standalone checker/calculator results fully restored Dec 18 even after prior guest CTA dismissal), and hydrates full carrier/fare/region/bag selections on <code>/?action=new_trip</code>.</li>
              <li><strong>?airline= Slug Resolution &amp; Narrow-Viewport Controls:</strong> Resolves <code>?airline=&lt;slug&gt;</code> links across <a href="/baggage-fee-calculator/" class="underline font-semibold">/baggage-fee-calculator/</a>, <a href="/personal-item-checker/" class="underline font-semibold">/personal-item-checker/</a>, and <a href="/outfit-calculator/" class="underline font-semibold">/outfit-calculator/</a>, shortens route-region selector labels so 540px mobile selects never truncate, keeps an accessible <code>+ Add Item</code> button inside the checklist toolbar, and normalizes packed-count strings.</li>
              <li><strong>UK ETA &amp; Software Weight Meter Copy:</strong> Added <strong>UK ETA</strong> alongside ESTA, Canada eTA, and ETIAS across <a href="/entry-requirements/" class="underline font-semibold">/entry-requirements/</a> and the travel documents checklist, and clarified software weight meters across guides and tools.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">December 14, 2026 (Conversion Build) — Audited Money-at-Stake Fee Callouts, Result-Tied Trial CTAs &amp; Gold Companion Sync Framing</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Audited Fee-Impact Callouts (Zero Invented Figures):</strong> Added live airline, fare-family, and route-region fee callouts pulled directly from audited baggage tables on <a href="/personal-item-checker/" class="underline font-semibold">/personal-item-checker/</a>, <a href="/outfit-calculator/" class="underline font-semibold">/outfit-calculator/</a>, <a href="/baggage-fee-calculator/" class="underline font-semibold">/baggage-fee-calculator/</a>, and all 112 per-airline calculators (omitting money lines whenever an airline has no audited dims or zero applicable fees).</li>
              <li><strong>Result-Tied Dismissible Trial &amp; Save-to-Trip CTAs:</strong> Rendered contextual actions only after a user calculates a result (dismissible once across sessions, showing &ldquo;Save to trip&rdquo; when signed in) without blocking direct answers.</li>
              <li><strong>Gold Companion Sync &amp; Platinum Family Sharing Clarity:</strong> Highlighted live 2-traveler companion sync on Gold (${PLAN_DEFINITIONS.GOLD.formattedMonthly}/mo) and unlimited family sharing on Platinum (${PLAN_DEFINITIONS.PLATINUM.formattedMonthly}/mo) across Pricing, Homepage, and Share modals while keeping read-only share links free and revocable on all tiers.</li>
              <li><strong>Narrow-Viewport Planner &amp; Rebalance Status Polish:</strong> Stacked the outfit planner header cleanly below medium breakpoints, fitted all 4 daily rotation columns without clipping at 540px/390px, hid the floating &ldquo;+ Add Item&rdquo; button while the planner is expanded, and removed contradictory post-rebalance notices once every bag is within limits.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-300">
            <div class="font-bold text-purple-900 text-sm">December 14, 2026 — True 2-Bag Split Mode, &ldquo;Everything Else&rdquo; Allowance, 22.9 L 7-Day Reconciliation, Alerts Bell Sync &amp; Dual-Constraint Rebalance</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>True 2-Bag Split Mode &amp; Capacity Alerts:</strong> Split mode shows separate Carry-On (35 L / 38 L) and Checked (65 L / 85 L) cards with remaining litres across <a href="/outfit-calculator/" class="underline font-semibold">/outfit-calculator/</a> and workspace planners, removes phantom 3-2-1 slots, persists inputs across EN/FR reloads, and adds a 0 L / +5 L / +10 L &ldquo;Everything else&rdquo; selector with &ge;90% tight-fit and &gt;100% won&rsquo;t-fit guidance.</li>
              <li><strong>7-Day Volume Parity, Demo Hygiene &amp; Alerts Bell:</strong> Reconciled <a href="/packing-list-7-day/" class="underline font-semibold">/packing-list-7-day/</a> to match the 7-night capsule (30.4 L wardrobe &minus; 7.5 L worn = 22.9 L clothing packed; +2.0 L kit = 24.9 L total), kept sample trip quantities &le;3 with camera gear in Carry-On without duplicate reloads, and fixed Alerts Bell EN/FR translation sync, row deduplication, badge parity, and departure-days chips.</li>
              <li><strong>Dual-Constraint Weight &amp; Volume Rebalance Solver:</strong> Finds minimum-move safe combinations resolving bags over both weight and litre capacity while upholding destination caps, &gt;100 mL liquids lockouts, and cabin essentials, or returns an explicit blocker explanation.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">December 13, 2026 — Litre Volume Model, 3rd-Layer Rotation Parity, YYZ &rarr; LHR Demo, Share Links &amp; Flair Polish</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Site-Wide Estimated Volume (L) &amp; Volume-Aware Rebalance:</strong> Added estimated packing volume in litres across hard-shell vs soft bags, items, My Items, and travel-day worn deductions on the 7-day capsule (30.9 L total &minus; 7.5 L worn = 23.4 L packed), with rebalance checking receiving bag volume headroom alongside weight caps and liquids rules.</li>
              <li><strong>Outfit Ladder 3rd-Layer Parity &amp; YYZ &rarr; LHR Sample Trip:</strong> Cycled all tiers including Layer 3 in daily rotation (60 combinations for 5-4-3-2-1, matching <a href="/outfit-calculator/" class="underline font-semibold">/outfit-calculator/</a> EN + FR across 2, 4, 5, and 7 nights) and overhauled the 3-bag Toronto YYZ &rarr; London LHR homepage demo with a 7.0 lb roller tare weight.</li>
              <li><strong>Share-Link Race Fix, Alerts Bell Sections &amp; Flair Guide Cleanups:</strong> Eliminated concurrent write timestamp mismatches on read-only share links with friendly error copy, separated active alerts (&ldquo;14-day alert&rdquo;) from past-window history in Departure Reminders, and aligned Flair Airlines verified dates, nested parentheses, and checked-bag USD row notes.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">December 12, 2026 — Outfit Ladder Planner, Outfit Calculator, Personal Item Library, Revocable Share Links &amp; Alerts Bell Clarity</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>3-Tier Outfit-Count Ladder &amp; Daily Rotation:</strong> Extended the capsule planner with <code>3-2-1</code> (&le;3 nights), <code>3-3-3</code> (4–5 nights), and <code>5-4-3-2-1</code> (6+ nights) tiers, laundry-aware garment reductions, and per-day outfit rotation that updates bag packing totals directly.</li>
              <li><strong>Public Outfit Calculator (<a href="/outfit-calculator/" class="underline font-semibold">/outfit-calculator/</a>):</strong> Launched a bilingual EN/FR outfit-count calculator with nights, laundry, trip type, daily rotation preview, and weight math.</li>
              <li><strong>Personal Item Library &amp; Revocable Read-Only Share Links:</strong> Signed-in travelers can save custom-weight manual items once and reuse them across trips, and every tier (Free through Platinum) can create or revoke read-only packing list share links (with zero PII or Travel Wallet exposure).</li>
              <li><strong>Departure Reminders Bell Wording &amp; Past-Window Display (EN + FR):</strong> Departure Reminders modal header counts active scheduled email alerts when present and marks past send times as &ldquo;Past window&rdquo; instead of &ldquo;Scheduled&rdquo; or &ldquo;Email needed&rdquo;.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">December 10, 2026 (Send-Back) — Zero-Redirect FAQ Links, Air Transat Weight Alignment, Metric cm &amp; Guide Links Across 112 Calculators</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Canonical FAQ Links &amp; Air Transat Weight Consistency:</strong> Updated Sun Country links in FAQ &amp; Popular Guides directly to <code>/airlines/sun-country-airlines-baggage/</code> (zero 301 links) and aligned Air Transat carry-on wording (no strict numeric cap — lift unassisted) across checkers, FAQs, and bag weight analysis (personal item unchanged at 17 &times; 12 &times; 5 in / 43 &times; 31 &times; 13 cm).</li>
              <li><strong>Calculator cm Units &amp; Priority Guide Links:</strong> Added metric <code>cm</code> beside inches on per-airline calculator summary cards and added direct guide links for Flair Airlines, Air Transat, WestJet, and Sun Country across all 112 calculator pages (EN + FR).</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">December 10, 2026 — Mobile Layout Polish, Print Wrapping, Countdown Parity, CA$ Footer &amp; SEO Refinement</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Mobile &amp; Print Ergonomics + Countdown Alignment:</strong> Portaled date picker outside scrollable panels, removed 390 px / 540 px badge/tab/tile clipping, fixed print table wrapping, synchronized Dashboard vs Workspace countdown days, and localized Gate Ready checklist items on <code>/fr/</code>.</li>
              <li><strong>Fee Context, CA$ Footer, Stripe CAD Session Lock &amp; SEO Polish:</strong> Added route/fare context on Popular Guides, prefixed <code>CA$1.99/mo</code> footer pricing, hid signup prompts for signed-in users, set <code>currency=cad</code> + disabled Adaptive Pricing in Stripe Checkout sessions, promoted Flair FAQ first, and updated FAQ privacy link to <code>/privacy/</code>.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">December 9, 2026 — Personal-Item Checker, 112 Per-Airline Fee Calculators, 27-Q&amp;A FAQ Hub &amp; Canonical Trailing Slashes</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Personal-Item Size Checker &amp; 112 Programmatic Calculator Pages:</strong> Launched <code>/personal-item-checker/</code> (and <code>/fr/personal-item-checker/</code>) covering all 56 airline policy entries (39 with audited L &times; W &times; H dimensions and 17 honestly marked without invented dimensions) plus 112 EN+FR per-airline calculator pages at <code>/airlines/&lt;airline&gt;-baggage-calculator/</code>.</li>
              <li><strong>Near-Miss Guide Refreshes, 27-Q&amp;A FAQ Hub &amp; Trailing-Slash Canonicals:</strong> Refreshed Flair Airlines, Air Transat, WestJet, and Sun Country guides with underseat/calculator cross-links, expanded <code>/faq/</code> from 10 to 27 questions matching FAQPage JSON-LD, and standardized trailing-slash canonical URLs site-wide.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">December 8, 2026 — Route/Fare Fee Context, CA$ Pricing Clarity, Unified Labels &amp; Narrow Viewports</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Route &amp; Fare Context + CA$ Display:</strong> Added explicit route region and fare-family context on all 56 airline fee summaries, index cards, calculator rows, FAQs, and homepage previews (including Air Canada NA/Sun $45 CAD vs Transatlantic Basic $90 CAD and WestJet Econo prepaid ~$40 CAD), plus clear CA$ / CAD billing labels on /pricing and honest software Smart Luggage Scale &amp; static 2026 table copy.</li>
              <li><strong>Unified Labels, Signed-In Banner Guard &amp; 540 px / 390 px Layouts:</strong> Standardized &ldquo;Liquids Pass&rdquo; and &ldquo;Cloud Sync&rdquo; everywhere, stopped email/password avatars from showing &ldquo;Google Account&rdquo;, hid guest sync banners cleanly when signed in, and fixed 540 px / 390 px header and Add Trip dialog spacing.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">December 7, 2026 — 56-Airline Accuracy, Branded Verification Emails, Alert Windows &amp; CAD Checkout Lock</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>56-Airline Consistency &amp; ANA / JAL Combined Cabin Pool:</strong> Standardized British Airways checked baggage to 50 lbs (23 kg), corrected Frontier &amp; Spirit overweight tiers to 41–70 lbs, aligned Allegiant carry-on messaging, and unified ANA &amp; JAL 22 lb (10 kg) combined cabin pool labels across Luggage, Checklists, Summaries, and Print Manifests.</li>
              <li><strong>Exact Departure Alert Windows &amp; Branded Verification Emails:</strong> Locked alert cron sweeps strictly to each milestone’s calendar-day window (14d, 7d, 3d, 24h) while excluding demo trips, and replaced default auth verification emails with GateReady-branded emails sent from alerts@gateready.ca.</li>
              <li><strong>CAD Stripe Lock, Mobile Popover Fixes, /guides 301 &amp; Guest Sharing:</strong> Locked Stripe Checkout to CAD across all 6 Silver/Gold/Platinum SKUs, fixed narrow-viewport (&le;600 px) header popovers, added 301 /guides &rarr; /airlines/ redirects, and surfaced instant packing list sharing for guests without login.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">December 6, 2026 — Companion Invite Emails, Account Linking &amp; Permanent Secret Bindings</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Companion Invites &amp; Account Linking:</strong> Restored live Resend delivery for companion invitation emails and completed end-to-end invitee account linking plus Manage Subscription (Stripe Billing Portal) inside Account settings.</li>
              <li><strong>Permanent Cloudflare Worker Secret Bindings &amp; Alert Delivery:</strong> Bound all 10 production secrets permanently via wrangler configuration and verified live scheduled departure alert emails.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">November 30, 2026 — Exact Displayed Weight Sums, French Diacritics &amp; 56-Airline Global Expansion</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>14 Global Airlines Added (42 → 56):</strong> Bilingual EN/FR baggage guides, fee tables, FAQPage JSON-LD, and fee calculator support for Ethiopian Airlines, Aer Lingus, LOT Polish Airlines, Icelandair, Philippine Airlines, Aeroméxico, Copa Airlines, LATAM Airlines, Avianca, Air China, China Southern Airlines, China Eastern Airlines, China Airlines, and IndiGo.</li>
              <li><strong>Displayed Weight Consistency &amp; Montréal / Québec Diacritics:</strong> Rounded-first item arithmetic across all views in lbs and kg (including exact-limit badges at 50.0 lbs / 23.0 kg, bag rebalancing, and surcharge detection), plus proper French diacritics on /fr/ with accent-insensitive search.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">November 27, 2026 — Quebec French (fr-CA) Localization, Search-Strengthening &amp; Official Airline Policy Expansion</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Complete Quebec / North American French (fr-CA) Launch:</strong> Mirrored all 64 indexable pages under /fr/… with reciprocal hreflang (en-CA, fr-CA, x-default), bilingual sitemap index, full HTML prerendering, EN/FR language switcher, all 42 airline guides, and complete French app UI across all 5 travel modes.</li>
              <li><strong>Flair Airlines FAQ &amp; Query Matching:</strong> Updated title, meta description, quick answer, and personal-bag terminology on Flair Airlines, and emitted exact 3-item FAQPage JSON-LD matching the rendered on-page Q&amp;A word-for-word.</li>
              <li><strong>Official Carry-On Weight Limits (7 Airlines):</strong> Added dedicated carry-on weight limit sections (verified November 27, 2026) across Flair Airlines, Finnair, Singapore Airlines, Porter Airlines, Turkish Airlines, Japan Airlines (JAL), and JetBlue Airways.</li>
              <li><strong>Sports Equipment &amp; Cabin / Fare Tables:</strong> Added official Sports Equipment rules (verified November 27, 2026) on Finnair, Singapore Airlines, Turkish Airlines, and Japan Airlines (JAL); separated Economy, Business, and First Class tables on Singapore Airlines and JAL; added PorterClassic Basic vs Standard fare comparison (verified November 27, 2026).</li>
              <li><strong>Baggage Fee Calculator &amp; Cross-Links:</strong> Updated the Baggage Fee Calculator title, meta description, and intro paragraph, surfaced a Turkish Airlines calculator callout on its guide, and added descriptive internal airline guide links across the homepage and calculator.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">November 26, 2026 — Production Consistency Pass: Unified Public Header, Live App Screenshots, TSA vs. CATSA Rules &amp; 42-Airline Verification</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Unified Public Navigation &amp; Brand Home Routing:</strong> Replaced legacy "Back to App" public headers across all React and pre-rendered pages with unified navigation (Home, How It Works, Interactive Demo, Pricing, Help / FAQ, Log In / Open App), where clicking GateReady always returns to the public homepage (/).</li>
              <li><strong>Genuine UI Screenshots, TSA vs. CATSA Guidance &amp; Terms Update:</strong> Captured real GateReady interface screenshots for the Interactive Demo &amp; showcase, added explicit departure-aware US TSA 3-1-1 vs. Canadian CATSA 100 mL / 1 L resealable bag guidance with official agency links, and updated Terms of Service to November 26, 2026.</li>
              <li><strong>42-Airline Baggage Data &amp; Spirit Shutdown Verification:</strong> Updated all 42 carrier fee and allowance records to November 26, 2026 (including Delta/American/United $45/$55 bag tiers, Allegiant 50 lb cap, SAS Go Light carry-on restriction, and Spirit's archived May 2, 2026 shutdown status), and reinforced route, fare-family, and operating-carrier disclaimers.</li>
              <li><strong>Interactive Real-UI Demo, 6 Checkout Variants &amp; Value-Moment Gating:</strong> Live homepage interactive demo with exact partial-quantity Rebalance Apply/Undo, all 6 monthly/annual checkout variants, direct post-signup trip creation, and value-moment Add Trip gating.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">November 24, 2026 — AI Search Discoverability, Structured Data, Answer-Ready Carrier Summaries &amp; Intent Guides</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Machine-Readable /llms.txt, AI Crawler Allowance &amp; Unified JSON-LD:</strong> Published a plain markdown index at /llms.txt, opened /robots.txt explicitly to major AI search crawlers, standardized unified Organization/WebSite/SoftwareApplication/FAQPage/BreadcrumbList JSON-LD graphs, synchronized trailing-slash canonical URLs with sitemap.xml, and deduplicated the /pricing Silver callout.</li>
              <li><strong>Direct-Answer Airline Summaries &amp; Full 42-Airline Calculator Table:</strong> Added concise plain-text direct-answer summaries directly beneath H1 headings on all 42 airline baggage guides, /airlines/, and /baggage-fee-calculator/, expanded the pre-rendered calculator fee table to include all 42 airlines verified November 4, 2026, and standardized airline meta descriptions.</li>
              <li><strong>Three Dedicated Intent Guides (/tsa-liquids-checker, /carry-on-checker, /packing-list-7-day):</strong> Launched pre-rendered, FAQPage-annotated guides for TSA 3-1-1 &amp; Canadian CATSA liquid rules, airline carry-on gate sizer &amp; weight cap comparisons, and a 7-day 5-4-3-2-1 carry-on capsule packing weight matrix.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">November 23, 2026 — Content Route Recovery, Weight Cap Parity, Route Heading &amp; Delete Count Fixes</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>/pricing, /changelog &amp; /faq Recovery + Theme-Aware Error Fallback:</strong> Fixed a shared footer context dependency that caused /pricing, /changelog, /faq, and other standalone informational pages to trigger the error fallback outside the workspace provider, and updated the ErrorBoundary screen to follow your active light or dark theme.</li>
              <li><strong>Carry-On Decimal Cap Parity &amp; Accurate Delete Counts:</strong> Aligned carry-on weight limit labels across Packing Checklist, Trip Summary, Luggage view, and Print Manifests to preserve carrier decimal limits (e.g., 26.4 lbs cap on Air France instead of truncating to 26 lbs), and updated trip delete confirmations to report true packed item counts separately from total items.</li>
              <li><strong>Rail &amp; Cruise Route Heading Deduplication:</strong> Eliminated duplicate parenthetical city names on Rail, Cruise, and Bus hubs while keeping airport IATA codes intact on Flight headings.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">November 22, 2026 — Mode-Aware Workspaces, Guest Save-Gate Timing, Carrier Verification &amp; UI Clarity</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Save-Gate Timing &amp; Last-Trip Navigation:</strong> Fired the guest save prompt only after packing items are added, kept dismissals durable across reloads until saved or signed in, renamed secondary button to "Maybe Later", and returned guests to the homepage after deleting their final trip.</li>
              <li><strong>Mode-Aware Non-Flight Workspaces:</strong> Eliminated flight/airport/TSA terminology from Cruise, Train, Bus, and Road Trip workspaces and scoped baggage directories by mode.</li>
              <li><strong>Carrier Accuracy, Destination Ranking &amp; Watermark Readability:</strong> Added Southwest active-duty military checked-bag exemptions, added dated Verified stamps to all 42 airline guides, updated UK entry badges to ETA, prioritized London Heathrow (LHR), synced bag labels with bag types, added /airline-guides redirect to /airlines/, and softened the free print watermark behind text.</li>
              <li><strong>Zero-Flash Header, Input Contrast &amp; Honest Copy:</strong> Displayed the Free Plan badge for guests without pulse placeholders, fixed homepage preview input contrast, fixed singular grammar, and removed overstated live/alert labels on static rule tables.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">November 11, 2026 — Dedicated /pricing Route Reliability Fix</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li>Resolved a client-side error boundary failure when navigating directly to /pricing, with resilient authentication context fallbacks across guest and signed-in sessions.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">November 2, 2026 — Rebalance Bags Luggage Optimizer, Server-Side Account Deletion, Fare-Family Single Source of Truth & Settings Reachability</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Rebalance Bags Luggage Optimizer (Silver+):</strong> When any suitcase exceeds weight limits, Rebalance evaluates your packed items to suggest safe transfers to lighter bags. Strictly suggest-first with 1-click apply and complete undo. Rigidly enforces airline safety rules (never moving keys, medications, or lithium power banks into checked luggage) and displays an honest notice when no safe move exists.</li>
              <li><strong>Permanent Server-Side Account Deletion & Local Purge:</strong> Deleting an account enforces complete server-side deletion of Cloud Firestore user profile, all synced trip records, and the Firebase Auth user record before reporting completion. Local device trip state is completely wiped at deletion time, preventing any resurrected trips or subsequent logins with the same credentials.</li>
              <li><strong>Fare-Family Single Source of Truth:</strong> Eliminated cloud-sync race conditions when changing fare families. Trip updates write through with server confirmation and re-read the fresh saved fare whenever switching trips or opening the New Trip dialog.</li>
              <li><strong>Settings Modal Layout & Delete Account Button Visibility:</strong> Optimized vertical scrolling and sticky header in Settings & Preferences (max-h-[85vh]), ensuring "Delete Account & Erase Cloud Data" is visible and clickable by mouse/touch on all screen heights.</li>
              <li><strong>Weight Math Unification:</strong> Unified simulation and applied luggage weight math into a single formula, eliminating 0.1 lb prediction discrepancies.</li>
              <li><strong>USD Guide Note Splitting:</strong> Separated 1st-bag and 2nd-bag USD conversion notes onto individual rows for Air Canada and WestJet guides.</li>
              <li><strong>Unified Support Channel & Streamlined Navigation:</strong> Consolidated all customer communications into our single official Contact Support channel (csmappholdings@gmail.com) and organized site-wide navigation into compact, mobile-responsive footer columns.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">November 1, 2026 — Complete Plan Zero-Flash, Privacy Policy §5 In-App Deletion Synchronization & Multi-Modal Refinements</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Complete Plan Pill & Tier Badge Zero-Flash:</strong> Synchronized trial expiration timestamps and subscription tier states from local cache on initial render, ensuring the header immediately displays the user's trial countdown and tier without flashing "Free Plan", "Upgrade PLANS", blank pills, or pulse skeletons on reload or new tabs.</li>
              <li><strong>Cruise Stateroom Storage Copy Cleanup:</strong> Updated cruise carry-on dimensional guidance to use verified cruise-appropriate wording ("Terminal security clearance sizer · must fit through terminal screening sizer and stow in stateroom"), eliminating bus/coach terminology on cruise itineraries.</li>
              <li><strong>Privacy Policy §5 In-App Deletion Synchronization:</strong> Updated Privacy Policy §5 (User Rights & Data Deletion) to document the in-app "Delete Account & Erase Cloud Data" control as the primary instant deletion mechanism, with email support as the fallback route.</li>
              <li><strong>Airline Currency Formatting & USD Equivalence Clarity:</strong> Removed duplicate currency codes across airline guides and search index cards (clean "CAD $35"). Explicitly labelled all USD approximation figures across Canadian and European carrier guides with "(1st bag) / (2nd bag)".</li>
              <li><strong>Dismissible Email Verification Banner & Trip Header Placeholders:</strong> Made email verification banners dismissible with persistence and avoided nagging active trial accounts. Removed raw "Not set" labels on optional trip banner fields in favor of clean, neutral prompts.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">October 31, 2026 — Head-Tag Verification, Search Architecture & Multi-Modal Mode Integrity Audit</div>
            <div class="text-xs text-slate-700 mt-2 space-y-2">
              <p>Verified live head tags (canonical URLs, unique meta descriptions, absolute og:image and twitter:image URLs) across 6 sampled routes:</p>
              <div class="overflow-x-auto">
                <table class="w-full text-left text-[11px] border border-purple-200 rounded-lg">
                  <thead class="bg-purple-100 font-bold text-purple-950">
                    <tr>
                      <th class="p-1.5 border-b border-purple-200">Route</th>
                      <th class="p-1.5 border-b border-purple-200">Canonical Tag</th>
                      <th class="p-1.5 border-b border-purple-200">Meta Description</th>
                      <th class="p-1.5 border-b border-purple-200">Social Images</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-purple-100 text-[10px]">
                    <tr>
                      <td class="p-1.5 font-mono font-bold">/</td>
                      <td class="p-1.5 font-mono">https://gateready.ca/</td>
                      <td class="p-1.5">Calculate baggage fees, tare luggage weight, check TSA 3-1-1 rules, and reference baggage policies for 42 airlines with GateReady.</td>
                      <td class="p-1.5 font-mono text-emerald-700">https://gateready.ca/thumbnail.jpg</td>
                    </tr>
                    <tr>
                      <td class="p-1.5 font-mono font-bold">/airlines/westjet-baggage</td>
                      <td class="p-1.5 font-mono">https://gateready.ca/airlines/westjet-baggage</td>
                      <td class="p-1.5">Verified WestJet baggage rules: carry-on dimensions (21 x 15 x 9 in), no maximum carry-on weight limit (must lift unassisted), checked fees ($35 CAD 1st, $50 CAD 2nd).</td>
                      <td class="p-1.5 font-mono text-emerald-700">https://gateready.ca/thumbnail.jpg</td>
                    </tr>
                    <tr>
                      <td class="p-1.5 font-mono font-bold">/airlines/porter-airlines-baggage</td>
                      <td class="p-1.5 font-mono">https://gateready.ca/airlines/porter-airlines-baggage</td>
                      <td class="p-1.5">Porter Airlines baggage rules: carry-on size (21.5 x 15.5 x 9 in, max 20 lbs / 9 kg), personal item allowances, PorterClassic Basic vs Standard carry-on, and checked fees.</td>
                      <td class="p-1.5 font-mono text-emerald-700">https://gateready.ca/thumbnail.jpg</td>
                    </tr>
                    <tr>
                      <td class="p-1.5 font-mono font-bold">/airlines/delta-baggage</td>
                      <td class="p-1.5 font-mono">https://gateready.ca/airlines/delta-air-lines-baggage (301 target)</td>
                      <td class="p-1.5">Delta Air Lines baggage limits: carry-on dimensions (22 x 14 x 9 in), no maximum carry-on weight on domestic routes, $35 first checked bag fee, and Delta One allowances.</td>
                      <td class="p-1.5 font-mono text-emerald-700">https://gateready.ca/thumbnail.jpg</td>
                    </tr>
                    <tr>
                      <td class="p-1.5 font-mono font-bold">/baggage-fee-calculator</td>
                      <td class="p-1.5 font-mono">https://gateready.ca/baggage-fee-calculator</td>
                      <td class="p-1.5">Calculate checked bag fees, carry-on charges, and overweight surcharges across 42 global airlines with our standalone baggage fee calculator.</td>
                      <td class="p-1.5 font-mono text-emerald-700">https://gateready.ca/thumbnail.jpg</td>
                    </tr>
                    <tr>
                      <td class="p-1.5 font-mono font-bold">/entry-requirements</td>
                      <td class="p-1.5 font-mono">https://gateready.ca/entry-requirements</td>
                      <td class="p-1.5">Essential passport validity rules, 6-month rule, electronic travel authorizations (ESTA, eTA), and direct links to official government entry portals.</td>
                      <td class="p-1.5 font-mono text-emerald-700">https://gateready.ca/thumbnail.jpg</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <ul class="space-y-1 list-disc list-inside mt-2">
                <li>Mode-aware entry notices: Road Trip, Train, and Bus itineraries display transport-accurate border rules without "by air" claims.</li>
                <li>Bus storage wording: updated bus bag subtitles to "Under-seat / cargo hold" and "No bus limit" without "overhead" phrasing.</li>
                <li>Silver feature list parity: synchronized the 8-item feature list identically across the plans dialog and /pricing page.</li>
                <li>Post-reload authenticated state: eliminated guest header/banner flash on reload for signed-in accounts.</li>
              </ul>
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">October 28, 2026 — Multi-Modal Travel Integrity & Stability Release</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li>Trip editor save stability: resolved hook order in baggage fee calculators so switching modes (Train, Bus, Cruise, Road Trip) or carriers (e.g. Air Canada) saves and persists with zero ErrorBoundary crashes.</li>
              <li>Strict mode value isolation: airline values and aircraft types are never carried over into rail/bus/cruise/car itineraries, and empty seat/cabin classes show "Not set" rather than defaulting to "Standard Main Cabin".</li>
              <li>Mode-aware allowance headers: allowance titles reflect the travel mode ("Rail Carry-On Allowance:", "Bus Luggage Allowance:", "Cruise Baggage Allowance:", "Vehicle Cargo Allowance:").</li>
              <li>Residual flight terminology clearance: removed flight wording on non-flight itineraries (countdown prompts use "track departure", transit hub descriptions omit airport-only notes, and TSA 3-1-1 liquids rule is flight-only).</li>
              <li>No-limit carrier bag spec editor: for carriers with no strict carry-on weight limit (e.g. Air Canada), the bag editor no longer pre-fills 22 lbs and displays an "Ignored / No Limit" indicator.</li>
              <li>Save-gate trigger scope confirmation: verified anonymous user save-gate trigger as strictly once-per-session (sessionStorage).</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">October 26, 2026</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li>Overweight warning typography: verified "Surcharges may apply" across all alert and banner strings.</li>
              <li>Canonical plan limits alignment: synchronized /pricing with in-app dialog (Gold MOST POPULAR, Silver unlimited bags, Gold unlimited active trips).</li>
              <li>Displayed weight percentage synchronization: headroom percentage is computed directly from displayed rounded weight (21.9 / 22 lbs shows 99.5%, 22.5 / 22 lbs shows 102.3%).</li>
              <li>Carrier limits in readiness: Air Canada carry-on bags (no weight limit) are never flagged as overweight.</li>
              <li>Mobile header optimization: eliminated crowding and pill overlap on narrow phone screens (~390px).</li>
              <li>Public policy cleanup: removed unconfigured owner placeholder text and removed landing testimonials.</li>
              <li>TSA 3-1-1 "Checker" terminology audit: standardized rule-based liquids audit naming across all app views.</li>
              <li>Unset departure time handling: trips without an entered time display date only or "time not set" without defaulting to 09:00.</li>
              <li>Hidden ad placeholders: ad placement slots render zero visible markup until an ad network ID is configured.</li>
              <li>FAQ multi-open accordion & CTA hierarchy: multiple FAQ items can expand simultaneously; primary hero CTA is prominent over secondary tools.</li>
              <li>Bing scan & SEO alignment: shortened title to 44 characters, added server-rendered H1 tag, and optimized search metadata.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">October 24, 2026</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li>Plan-limit notice trip scoping: limit notices clear immediately when trips are deleted.</li>
              <li>Air Canada limit synchronization: list card unified with detail view ("No airline weight limit · Air Canada").</li>
              <li>Climate no-date state: clear placeholder guidance before travel dates are picked.</li>
              <li>Full trust & compliance center: 12 dedicated pages for About, Privacy, Terms, Contact, FAQ, Pricing, How It Works, Cookies, Refunds, Changelog, Security, and Reviews standby.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">Earlier October 2026</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li>Strict Free plan enforcement (1 traveler, 2 bags max, max 1 checked).</li>
              <li>Referral program transparency (CA$4.99 value labeled).</li>
              <li>Per-airline fee calculation matrix for 42 carriers.</li>
              <li>Standardized luggage tare weight presets.</li>
              <li>Overweight warning percentages and carrier carry-on limits.</li>
            </ul>
          </div>
        </div>
      </section>
    `;
  } else if (normalizedPath === '/security') {
    innerContentHtml = `
      <div class="text-xs text-slate-500 font-medium">Last updated: October 24, 2026</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Security & Safeguards</h2>
        <p class="text-slate-700 leading-relaxed">GateReady is designed with client-side isolation, data minimalism, and encrypted authentication.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>Guest Storage Isolation:</strong> Guest packing lists remain in browser localStorage and never touch cloud databases.
          </div>
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>Firebase Authentication:</strong> Encrypted HTTPS/TLS sessions and email verification for user accounts.
          </div>
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>Stripe Payments:</strong> PCI-DSS compliant embedded checkout; GateReady never stores credit card details.
          </div>
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>No Data Selling:</strong> We do not sell or rent traveler data to brokers or marketers.
          </div>
        </div>
        <div class="pt-2 text-xs text-slate-600">Report vulnerabilities to <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>.</div>
      </section>
    `;
  } else if (normalizedPath === '/reviews') {
    // STANDBY ONLY - EXACT COPY - ZERO FAKE REVIEWS
    innerContentHtml = `
      <section class="text-center py-8 space-y-4 max-w-xl mx-auto">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Traveler Reviews</h2>
        <div class="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-slate-700 text-sm leading-relaxed">
          Reviews from real travelers will appear here once GateReady has enough verified users. Want to be one of the first? Create a free trip and tell us what you think at <a href="mailto:csmappholdings@gmail.com" class="font-bold text-purple-600 underline">csmappholdings@gmail.com</a>.
        </div>
      </section>
    `;
  }
  const bodyHtml = renderPageShell(meta, innerContentHtml, lang);
  return { meta, bodyHtml };
}

export function renderPageShell(
  meta: StaticPageMeta,
  innerContentHtml: string,
  lang: AppLang = 'en-CA'
): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const { enUrl, frUrl, zhUrl } = getAlternateUrls(meta.path);
  const enHref = enUrl.replace('https://gateready.ca', '') || '/';
  const frHref = frUrl.replace('https://gateready.ca', '') || '/fr/';
  const zhHref = zhUrl.replace('https://gateready.ca', '') || '/zh/';

  const footerLinksHtml = `
    <footer class="w-full bg-slate-900 text-slate-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800 text-xs">
      <div class="max-w-[1550px] mx-auto space-y-8">
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div class="flex items-center gap-3">
            <span class="font-black text-lg tracking-tight text-white">Gate<span class="text-purple-400">Ready</span></span>
            <span class="text-slate-600">|</span>
            <span class="text-slate-400">${isZh ? '智能行前打包与航司行李额度查询' : isFr ? 'Préparation intelligente et limites de bagages' : 'Smart Trip Packing & Baggage Limits'}</span>
          </div>
          <div class="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1 text-[11px] font-bold">
            <a href="${enHref}" hreflang="en-CA" lang="en-CA" class="${lang === 'en-CA' ? 'text-white underline' : 'text-slate-300 hover:text-purple-300'}">English</a>
            <span class="text-slate-600">/</span>
            <a href="${frHref}" hreflang="fr-CA" lang="fr-CA" class="${isFr ? 'text-white underline' : 'text-slate-300 hover:text-purple-300'}">Français</a>
            <span class="text-slate-600">/</span>
            <a href="${zhHref}" hreflang="zh-Hans" lang="zh-Hans" class="${isZh ? 'text-white underline' : 'text-slate-300 hover:text-purple-300'}">简体中文</a>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-8 text-xs pb-4">
          <!-- Column 1: Tools -->
          <div class="space-y-2.5">
            <h3 class="font-bold text-[11px] uppercase tracking-wider text-purple-400">${isZh ? '实用工具' : isFr ? 'Outils' : 'Tools'}</h3>
            <ul class="space-y-2 text-slate-400">
              <li><a href="${localizePath('/airlines/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '航空公司行李指南' : isFr ? 'Guides de bagages aériens' : 'Airline Baggage Guides'}</a></li>
              <li><a href="${localizePath('/baggage-fee-calculator/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '行李费用计算器' : isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}</a></li>
              <li><a href="${localizePath('/tsa-liquids-checker/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? 'TSA / CATSA 3-1-1 液体规则检查器' : isFr ? 'Vérificateur liquides TSA / ACSTA' : 'TSA &amp; CATSA Liquids Checker'}</a></li>
              <li><a href="${localizePath('/carry-on-checker/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '随身行李尺寸检查器' : isFr ? 'Vérificateur bagage de cabine' : 'Carry-On Size Checker'}</a></li>
              <li><a href="${localizePath('/personal-item-checker/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '个人物品尺寸检查器' : isFr ? 'Vérificateur article personnel' : 'Personal-Item Size Checker'}</a></li>
              <li><a href="${localizePath('/one-bag-every-airline/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '一包测全球航司' : isFr ? 'Un sac, toutes les compagnies' : 'One Bag, Every Airline'}</a></li>
              <li><a href="${localizePath('/packing-list-7-day/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '7 天轻装打包清单' : isFr ? 'Liste de bagages 7 jours' : '7-Day Packing List'}</a></li>
              <li><a href="${localizePath('/outfit-calculator/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '衣物数量与体积计算器' : isFr ? 'Calculateur de tenues' : 'Outfit Calculator'}</a></li>
              <li><a href="${localizePath('/packing-list-apps-compared/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '打包清单应用对比' : isFr ? 'Comparatif applis bagages' : 'Packing List Apps Compared'}</a></li>
              <li><a href="${localizePath('/tare-weight/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '空箱自重（皮重）指南' : isFr ? 'Guide poids à vide (tare)' : 'Tare Weight Guide'}</a></li>
              <li><a href="${localizePath('/entry-requirements/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '入境要求查询' : isFr ? 'Exigences d’entrée' : 'Entry Requirements'}</a></li>
              <li><a href="${localizePath('/cabin-intel/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? `机型客舱情报 (${CABIN_INTEL_FAMILY_COUNT} 款机型)` : isFr ? `Infos cabine d’avion (${CABIN_INTEL_FAMILY_COUNT} familles)` : `Aircraft Cabin Intel (${CABIN_INTEL_FAMILY_COUNT} Families)`}</a></li>
              <li><a href="${localizePath('/cash-or-card/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? `现金还是刷卡指南 (${CASH_OR_CARD_COUNTRY_COUNT} 国)` : isFr ? `Guides argent ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)` : `Cash-or-Card Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`}</a></li>
            </ul>
          </div>
          <!-- Column 2: Product -->
          <div class="space-y-2.5">
            <h3 class="font-bold text-[11px] uppercase tracking-wider text-purple-400">${isZh ? '产品与定价' : isFr ? 'Produit' : 'Product'}</h3>
            <ul class="space-y-2 text-slate-400">
              <li><a href="${localizePath('/pricing/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '方案与定价' : isFr ? 'Tarifs et forfaits' : 'Pricing & Plans'}</a></li>
              <li><a href="${localizePath('/how-it-works/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '使用指南' : isFr ? 'Comment ça fonctionne' : 'How It Works'}</a></li>
              <li><a href="${localizePath('/demo/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '产品交互演示' : isFr ? 'Démonstration interactive' : 'Interactive Demo'}</a></li>
              <li><a href="${localizePath('/about/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '关于我们' : isFr ? 'À propos' : 'About'}</a></li>
              <li><a href="${localizePath('/faq/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '常见问题' : isFr ? 'FAQ' : 'FAQ'}</a></li>
              <li><a href="${localizePath('/changelog/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '更新日志' : isFr ? 'Nouveautés' : 'Changelog'}</a></li>
            </ul>
          </div>
          <!-- Column 3: Support & Legal -->
          <div class="space-y-2.5">
            <h3 class="font-bold text-[11px] uppercase tracking-wider text-purple-400">${isZh ? '支持与法律条款' : isFr ? 'Soutien et mentions légales' : 'Support & Legal'}</h3>
            <ul class="space-y-2 text-slate-400">
              <li><a href="${localizePath('/contact/', lang)}" class="hover:text-purple-300 transition-colors text-purple-300 font-medium">${isZh ? '联系支持' : isFr ? 'Contacter le soutien' : 'Contact Support'}</a></li>
              <li><a href="${localizePath('/privacy/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '隐私政策' : isFr ? 'Politique de confidentialité' : 'Privacy Policy'}</a></li>
              <li><a href="${localizePath('/terms/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '服务条款' : isFr ? 'Conditions d’utilisation' : 'Terms of Service'}</a></li>
              <li><a href="${localizePath('/cookies/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? 'Cookie 与存储' : isFr ? 'Témoins et stockage' : 'Cookies & Storage'}</a></li>
              <li><a href="${localizePath('/refunds/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '14 天退款保证' : isFr ? 'Remboursements (14 jours)' : '14-Day Refunds'}</a></li>
              <li><a href="${localizePath('/security/', lang)}" class="hover:text-purple-300 transition-colors">${isZh ? '数据安全措施' : isFr ? 'Sécurité des données' : 'Security Safeguards'}</a></li>
            </ul>
          </div>
        </div>
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 pt-4 border-t border-slate-800/80">
          <div>${isZh ? '© CSM App Holdings · GateReady (gateready.ca) · 保留所有权利。' : isFr ? '© CSM App Holdings · GateReady (gateready.ca) · Tous droits réservés.' : '© CSM App Holdings · GateReady (gateready.ca) · All rights reserved.'}</div>
          <div class="flex flex-wrap items-center justify-center gap-3">
            <span>${isZh ? '唯一官方联系邮箱：' : isFr ? 'Seul contact officiel :' : 'Sole official contact:'} <a href="mailto:csmappholdings@gmail.com" class="text-slate-400 hover:text-purple-300 underline">csmappholdings@gmail.com</a></span>
            <span class="inline-flex items-center gap-2">
              <a href="${OFFICIAL_SOCIAL_LINKS.facebook}" target="_blank" rel="noopener noreferrer" aria-label="${isZh ? 'GateReady Facebook' : isFr ? 'GateReady sur Facebook' : 'GateReady on Facebook'}" title="${isZh ? '关注 GateReady Facebook' : isFr ? 'Suivre GateReady sur Facebook' : 'Follow GateReady on Facebook'}" class="w-8 h-8 rounded-xl border border-slate-700/80 bg-slate-800/70 text-slate-400 hover:text-purple-300 hover:border-purple-500/60 hover:bg-slate-800 inline-flex items-center justify-center transition-colors">${FACEBOOK_SVG_ICON}</a>
              <a href="${OFFICIAL_SOCIAL_LINKS.instagram}" target="_blank" rel="noopener noreferrer" aria-label="${isZh ? 'GateReady Instagram' : isFr ? 'GateReady sur Instagram' : 'GateReady on Instagram'}" title="${isZh ? '关注 GateReady Instagram' : isFr ? 'Suivre GateReady sur Instagram' : 'Follow GateReady on Instagram'}" class="w-8 h-8 rounded-xl border border-slate-700/80 bg-slate-800/70 text-slate-400 hover:text-purple-300 hover:border-purple-500/60 hover:bg-slate-800 inline-flex items-center justify-center transition-colors">${INSTAGRAM_SVG_ICON}</a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  `;

  return `
    <header class="sticky top-0 z-40 w-full bg-white/95 border-b border-purple-100 shadow-2xs px-3 sm:px-6 lg:px-8">
      <div class="max-w-[1550px] mx-auto h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div class="flex items-center gap-4 sm:gap-6 min-w-0">
          <a href="${localizePath('/', lang)}" aria-label="${isZh ? 'GateReady – 公开首页' : isFr ? 'GateReady – Page d’accueil publique' : 'GateReady – Public homepage'}" class="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span class="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-600 inline-flex items-center justify-center text-white font-black text-xs shadow-xs">GR</span>
            <span class="flex items-baseline tracking-tight">
              <span class="font-black text-sm sm:text-lg text-slate-900">Gate<span class="text-purple-600">Ready</span></span>
              <span class="font-extrabold text-[11px] sm:text-xs text-purple-600 ml-0.5">.ca</span>
            </span>
          </a>
          <nav class="hidden lg:flex items-center gap-1" aria-label="${isZh ? '全站主导航' : isFr ? 'Navigation du site public' : 'Public site navigation'}">
            <a href="${localizePath('/', lang)}" class="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-purple-700 hover:bg-purple-50 whitespace-nowrap">${isZh ? '首页' : isFr ? 'Accueil' : 'Home'}</a>
            <a href="${localizePath('/how-it-works', lang)}" class="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-purple-700 hover:bg-purple-50 whitespace-nowrap">${isZh ? '使用指南' : isFr ? 'Fonctionnement' : 'How It Works'}</a>
            <a href="${localizePath('/demo', lang)}" class="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-purple-700 hover:bg-purple-50 whitespace-nowrap">${isZh ? '交互演示' : isFr ? 'Démo interactive' : 'Interactive Demo'}</a>
            <a href="${localizePath('/pricing', lang)}" class="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-purple-700 hover:bg-purple-50 whitespace-nowrap">${isZh ? '方案' : isFr ? 'Tarifs' : 'Pricing'}</a>
            <a href="${localizePath('/faq', lang)}" class="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-purple-700 hover:bg-purple-50 whitespace-nowrap">${isZh ? '常见问题' : isFr ? 'FAQ / Aide' : 'FAQ / Help'}</a>
          </nav>
        </div>
        <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div class="inline-flex items-center rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] font-extrabold shrink-0" aria-label="${isZh ? '切换语言' : isFr ? 'Changer de langue' : 'Switch language'}">
            <a href="${enHref}" hreflang="en-CA" lang="en-CA" class="px-2 py-1 rounded-lg ${lang === 'en-CA' ? 'bg-purple-600 text-white' : 'text-slate-600 hover:text-purple-700'}">EN</a>
            <a href="${frHref}" hreflang="fr-CA" lang="fr-CA" class="px-2 py-1 rounded-lg ${isFr ? 'bg-purple-600 text-white' : 'text-slate-600 hover:text-purple-700'}">FR</a>
            <a href="${zhHref}" hreflang="zh-Hans" lang="zh-Hans" class="px-2 py-1 rounded-lg ${isZh ? 'bg-purple-600 text-white' : 'text-slate-600 hover:text-purple-700'}">中文</a>
          </div>
          <a href="${localizePath('/?action=login', lang)}" class="hidden sm:inline-flex h-9 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:text-purple-700 font-bold text-xs items-center whitespace-nowrap">${isZh ? '登录' : isFr ? 'Connexion' : 'Log In'}</a>
          <a href="${localizePath('/?action=new_trip&mode=PLANE', lang)}" class="h-8.5 sm:h-9 px-3 sm:px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center justify-center whitespace-nowrap">${isZh ? '打开应用' : isFr ? 'Ouvrir l’appli' : 'Open App'}</a>
        </div>
      </div>
    </header>
    <section class="w-full bg-purple-50/50 border-b border-purple-100/60 py-10 px-4 sm:px-6 lg:px-8 text-center">
      <div class="max-w-4xl mx-auto space-y-2">
        <div class="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-[11px] font-black uppercase tracking-wider">${isZh ? 'GateReady 出行指南与行李政策参考' : isFr ? 'Référence de voyage et politiques GateReady' : 'GateReady Travel Guide & Policy Reference'}</div>
        <h1 class="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">${meta.heading}</h1>
        <p class="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">${meta.subheading}</p>
      </div>
    </section>
    <main class="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <article class="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-10 text-slate-700 text-sm leading-relaxed space-y-6">
        ${innerContentHtml}
      </article>
    </main>
    ${footerLinksHtml}
  `;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getNotFoundPageHtml(
  requestPath = '/',
  langOverride?: AppLang
): { meta: StaticPageMeta; bodyHtml: string } {
  const lang = langOverride ?? detectLangFromPath(requestPath);
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const safePath = escapeHtml(requestPath || '/');
  const meta: StaticPageMeta = isZh || isFr
    ? getPageMetaForLang('/404', lang)!
    : {
        path: '/404',
        title: 'Page Not Found (404) – GateReady',
        description: 'The requested GateReady page or airline guide could not be found.',
        keywords: 'GateReady, page not found, 404',
        heading: 'Page not found',
        subheading: 'We could not find the page or airline baggage guide you requested.',
        schemaType: 'WebPage'
      };

  const innerContentHtml = `
    <section class="text-center py-6 space-y-5 max-w-lg mx-auto">
      <div class="text-xs font-black uppercase tracking-widest text-purple-600">${isZh ? '404 错误' : isFr ? 'Erreur 404' : 'Error 404'}</div>
      <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">${isZh ? '页面未找到' : isFr ? 'Page introuvable' : 'Page not found'}</h2>
      <p class="text-sm text-slate-600 leading-relaxed">
        ${isZh
          ? `您访问的地址 <code class="px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">${safePath}</code> 未匹配任何有效的 GateReady 页面或航空公司行李指南。`
          : isFr
            ? `L’adresse <code class="px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">${safePath}</code> ne correspond à aucune page ou guide de compagnie aérienne GateReady actif.`
            : `The address <code class="px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">${safePath}</code> does not match an active GateReady page or airline baggage guide.`}
      </p>
      <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <a href="${localizePath('/', lang)}" class="w-full sm:w-auto h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center justify-center">
          ${isZh ? '返回 GateReady 首页' : isFr ? 'Retour à l’accueil GateReady' : 'Back to GateReady Home'}
        </a>
        <a href="${localizePath('/airlines/', lang)}" class="w-full sm:w-auto h-10 px-5 rounded-xl border border-slate-300 bg-white text-slate-800 font-bold text-xs inline-flex items-center justify-center">
          ${isZh ? `浏览 ${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 归档)` : isFr ? `Parcourir ${ACTIVE_AIRLINE_COUNT} compagnies (+${ARCHIVED_AIRLINE_COUNT} archivée)` : `Browse ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived)`}
        </a>
      </div>
    </section>
  `;

  return {
    meta,
    bodyHtml: renderPageShell(meta, innerContentHtml, lang)
  };
}


