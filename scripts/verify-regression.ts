import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { airlineLimits } from '../src/data/allowances';
import { AIRLINE_BAGGAGE_FEES } from '../src/data/baggageFeeData';
import { AIRLINE_FARE_FAMILIES_DATA } from '../src/data/airlineFareFamilies';
import {
  ONE_BAG_AIRLINE_ENTRIES,
  ONE_BAG_ACTIVE_COUNT,
  ONE_BAG_SOURCE_URL_COUNT,
  ONE_BAG_MISSING_SOURCE_AIRLINES,
  getAuditedDimensionCountForType,
  evaluateBagAgainstAirline,
  encodeBagQueryParams,
  decodeBagQueryParams
} from '../src/utils/oneBagChecker';
import { getOneBagEveryAirlineHtml } from '../src/pages/serverOneBagHtml';
import {
  ACTIVE_AIRLINE_COUNT,
  AIRLINE_GUIDES,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  buildAirlineDirectSummary,
  getAirlineGuideById,
  getBaselineFirstBagContext
} from '../src/data/airlineGuidesData';
import {
  buildAirlineDirectSummaryFr,
  getLocalizedAirlineGuide,
  getLocalizedSplitBagUsdNotes
} from '../src/i18n/airlinesFr';
import {
  buildAirlineDirectSummaryZh,
  getLocalizedAirlineGuideZh,
  getLocalizedSplitBagUsdNotesZh
} from '../src/i18n/airlinesZh';
import { getAirlineAuditProfile } from '../src/data/airlineAuditMetadata';
import {
  computeMarksForSubscriber,
  isDepartureMarkDueInActiveWindow,
  type DepartureTrigger,
  type SubscriberAlertRecord
} from '../functions/lib/departureAlertsEngine';
import {
  STRIPE_PRICE_ENV_NAMES
} from '../functions/lib/stripeWorker';
import {
  CLOUD_SYNC_LABEL,
  LIQUIDS_PASS_LABEL,
  getLiquidsPassLabel
} from '../src/constants/uiLabels';
import {
  computeBagWeightStatus,
  computeBagVolumeStatus,
  computeTripVolumeStatus,
  computeCombinedCabinWeightStatus,
  getBagWeightBreakdown,
  getBagVolumeBreakdown,
  getCarrierCarryOnPolicy
} from '../src/utils/bagWeightAnalysis';
import {
  computeOutfitLadder,
  createDefaultRotationDays,
  computeRotationCounts,
  buildCapsuleBagEntries,
  buildSlotOptions,
  estimateOutfitCountsWeightLbs,
  estimateOutfitCountsVolumeLiters,
  computeOutfitTravelDayPackSummary,
  computeTwoBagSplitSummary,
  EXTRAS_ALLOWANCE_WEIGHT_LBS
} from '../src/utils/outfitLadder';
import { createAirCanadaSampleTrip } from '../src/data/sampleTrip';
import {
  buildSharedPackingListPayload,
  generateShareToken,
  isValidShareTokenFormat
} from '../src/utils/sharedListSanitizer';
import { computeRebalanceSuggestions } from '../src/utils/rebalanceAlgorithm';
import { buildAuditedMoneyCallout, resolveAirlineGuideFromParam } from '../src/utils/auditedFeeCallout';
import { ALL_CALCULATOR_REGIONS, getRouteRegionLabel } from '../src/data/routeRegions';
import { getAirlineCalculatorPageHtml, getAirlinePageHtml, getEntryRequirementsHtml } from '../src/pages/serverGuidesHtml';
import {
  ENTRY_FORMS_REGISTRY,
  ENTRY_FORMS_SCAM_GUARD,
  computeFilingWindowState,
  getEntryFormsForCountry,
  resolveEntryFormCountries
} from '../src/data/entryFormsData';
import { scanItemForLiquids } from '../src/utils/liquidScanner';
import { FLAIR_BAGGAGE_FAQS } from '../src/data/airlineGuideSections';
import { MAIN_FAQS, POPULAR_BAGGAGE_FAQS } from '../src/data/faqData';
import { FLAIR_BAGGAGE_FAQS_FR, MAIN_FAQS_FR, POPULAR_BAGGAGE_FAQS_FR } from '../src/i18n/faqFr';
import {
  FLAIR_BAGGAGE_FAQS_ZH,
  MAIN_FAQS_ZH,
  OUTFIT_CALCULATOR_FAQS_ZH,
  POPULAR_BAGGAGE_FAQS_ZH,
  FEE_MATH_STATEMENT_ZH
} from '../src/i18n/faqZh';
import {
  AUDITED_DIMENSION_AIRLINE_COUNT,
  NO_AUDITED_DIMENSIONS_EN,
  NO_AUDITED_DIMENSIONS_FR,
  NO_AUDITED_DIMENSIONS_ZH,
  PERSONAL_ITEM_SPECS,
  UNVERIFIED_DIMENSION_AIRLINE_COUNT,
  checkPersonalBagFit
} from '../src/utils/personalItemChecker';
import { getAirlineCalculatorPath, getAirlineGuideByCalculatorSlug } from '../src/data/airlineGuidesData';
import { getPageHtmlContent } from '../src/pages/serverPagesHtml';
import { STATIC_PAGES } from '../src/pages/pageMetadata';
import {
  ZH_HANS_GLOSSARY,
  buildHreflangHtml,
  localizePath,
  stripLangPrefix,
  getAlternateUrls,
  type AppLang
} from '../src/i18n/config';
import { PLAN_DEFINITIONS, FEE_MATH_STATEMENT } from '../src/data/planEntitlements';
import { PLAN_DEFINITIONS_FR } from '../src/i18n/appFr';
import { PLAN_DEFINITIONS_ZH } from '../src/i18n/appZh';
import { FEE_MATH_STATEMENT_FR } from '../src/i18n/faqFr';
import { resolveSingleHopCanonicalRedirect } from '../src/utils/canonicalRedirects';
import { buildStructuredDataGraph, getCanonicalUrl } from '../src/pages/structuredData';
import { ADS_CONFIG } from '../src/config/adsConfig';
import { auditRedirectsContent } from './checkRedirects';
import { getDaysUntilDeparture } from '../src/utils/countdown';
import { computeCountdown } from '../src/utils/countdownUtils';
import type { Bag, Trip } from '../src/types/travel';
import { FUNNEL_EVENT_NAMES, sanitizeAnalyticsParams } from '../src/utils/analytics';
import { computeConversionFunnelReport } from '../src/utils/conversionReport';
import {
  getRemindersHeaderStatus,
  localizeAndDedupeNotifications,
  resolveNotificationDisplayStatus
} from '../src/components/NotificationsModal';
import type { ScheduledDepartureAlert } from '../src/utils/notifications';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function listAllSourceFiles(dirRel: string, exts: string[]): string[] {
  const results: string[] = [];
  const walk = (absDir: string, relBase: string) => {
    for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
      const abs = path.join(absDir, entry.name);
      const rel = path.join(relBase, entry.name);
      if (entry.isDirectory()) {
        walk(abs, rel);
      } else if (exts.some((ext) => entry.name.endsWith(ext))) {
        results.push(rel);
      }
    }
  };
  walk(path.join(ROOT, dirRel), dirRel);
  return results;
}

const checks: Array<{ name: string; fn: () => void }> = [];
function check(name: string, fn: () => void) {
  checks.push({ name, fn });
}

// 1. 76-Airline Consistency + BA 50 lbs + Frontier/Spirit 41-70 lbs + Allegiant no limit
check('76-airline counts & allowance consistency (BA 50 lbs, Frontier/Spirit 41-70 lbs, Allegiant no-limit, EN+FR parity)', () => {
  const planeAllowances = airlineLimits.filter((a) => a.type === 'PLANE');
  assert.equal(planeAllowances.length, 76, `Expected 76 PLANE entries in allowances.ts, got ${planeAllowances.length}`);
  assert.equal(AIRLINE_BAGGAGE_FEES.length, 76, `Expected 76 fee entries, got ${AIRLINE_BAGGAGE_FEES.length}`);
  assert.equal(Object.keys(AIRLINE_FARE_FAMILIES_DATA).length, 76, 'Expected 76 fare family entries');
  assert.equal(TOTAL_AIRLINE_POLICY_ENTRIES, 76, 'Expected 76 total airline guides');
  assert.equal(ACTIVE_AIRLINE_COUNT, 75, 'Expected 75 active airlines');
  assert.equal(ARCHIVED_AIRLINE_COUNT, 1, 'Expected 1 archived airline (Spirit)');

  const baEn = getAirlineGuideById('britishairways');
  assert.ok(baEn, 'British Airways guide missing');
  assert.ok((baEn.limits.checkedWeightLimit ?? '').includes('50 lbs (23 kg)'), `BA checkedWeightLimit must use 50 lbs (23 kg), got ${baEn.limits.checkedWeightLimit}`);
  assert.ok(baEn.limits.checkedLimit.includes('50 lbs (23 kg)'), `BA checkedLimit must use 50 lbs (23 kg), got ${baEn.limits.checkedLimit}`);
  assert.ok(!baEn.metaDescription.includes('51 lb'), `BA EN metaDescription must not mention 51 lb`);
  const baSummaryEn = buildAirlineDirectSummary(baEn);
  assert.ok(baSummaryEn.includes('50 lbs (23 kg)'), 'BA EN direct summary must state 50 lbs (23 kg)');
  assert.ok(!baSummaryEn.includes('51 lb'), 'BA EN direct summary must not mention 51 lb');

  const baFr = getLocalizedAirlineGuide(baEn, 'fr-CA');
  assert.ok((baFr.limits.checkedWeightLimit ?? '').includes('50 lb (23 kg)'), `BA FR checkedWeightLimit must use 50 lb (23 kg), got ${baFr.limits.checkedWeightLimit}`);
  const baSummaryFr = buildAirlineDirectSummaryFr(baFr);
  assert.ok(baSummaryFr.includes('50 lb (23 kg)'), 'BA FR direct summary must state 50 lb (23 kg)');
  assert.ok(!baSummaryFr.includes('51 lb'), 'BA FR direct summary must not mention 51 lb');

  const frontier = getAirlineGuideById('frontier');
  assert.ok(frontier, 'Frontier guide missing');
  const frontierSummaryEn = buildAirlineDirectSummary(frontier);
  assert.ok(frontierSummaryEn.includes('41–70 lbs'), `Frontier EN summary must show 41–70 lbs tier, got: ${frontierSummaryEn}`);
  const frontierSummaryFr = buildAirlineDirectSummaryFr(getLocalizedAirlineGuide(frontier, 'fr-CA'));
  assert.ok(frontierSummaryFr.includes('41–70 lb'), `Frontier FR summary must show 41–70 lb tier, got: ${frontierSummaryFr}`);

  const guidePageSrc = readRepoFile('src/pages/AirlineGuidePage.tsx');
  const guideHtmlSrc = readRepoFile('src/pages/serverGuidesHtml.ts');
  const frontierAudit = getAirlineAuditProfile(frontier);
  const frontierEnPage = getPageHtmlContent('/airlines/frontier-airlines-baggage/', 'en-CA');
  const frontierFrPage = getPageHtmlContent('/fr/airlines/frontier-airlines-baggage/', 'fr-CA');
  assert.ok(frontierAudit.overweightRowLabelEn.includes('41–70 lbs'), 'Frontier audit profile must output 41–70 lbs overweight label');
  assert.ok(frontierEnPage?.bodyHtml.includes('41–70 lbs'), 'Frontier EN guide HTML must render 41–70 lbs overweight label');
  assert.ok(frontierFrPage?.bodyHtml.includes('41–70 lb'), 'Frontier FR guide HTML must render 41–70 lb overweight label');
  assert.ok(guidePageSrc.includes('audit.overweightRowLabelEn'), 'AirlineGuidePage must render dynamic carrier-aware overweight label');
  assert.ok(guideHtmlSrc.includes('audit.overweightRowLabelEn'), 'serverGuidesHtml must render dynamic carrier-aware overweight label');

  const allegiant = getAirlineGuideById('allegiant');
  assert.ok(allegiant, 'Allegiant guide missing');
  const allegiantSummaryEn = buildAirlineDirectSummary(allegiant);
  assert.ok(/has no (?:fixed |strict |numeric )?carry-on weight limit/i.test(allegiantSummaryEn), `Allegiant EN direct summary must reflect no fixed carry-on weight limit, got: ${allegiantSummaryEn}`);
  const allegiantSummaryFr = buildAirlineDirectSummaryFr(getLocalizedAirlineGuide(allegiant, 'fr-CA'));
  assert.ok(/aucune limite de poids fixe/i.test(allegiantSummaryFr), `Allegiant FR direct summary must reflect no fixed carry-on weight limit, got: ${allegiantSummaryFr}`);
  const allegiantPolicyEn = getCarrierCarryOnPolicy('Allegiant Air', 'PLANE', 'en-CA');
  assert.equal(allegiantPolicyEn.hasNoWeightLimit, true, 'Allegiant carry-on policy must resolve to hasNoWeightLimit=true');
  const allegiantPolicyFr = getCarrierCarryOnPolicy('Allegiant Air', 'PLANE', 'fr-CA');
  assert.equal(allegiantPolicyFr.hasNoWeightLimit, true, 'Allegiant FR carry-on policy must resolve to hasNoWeightLimit=true');

  // Verify no BA 51 lb divergence anywhere in airline data
  const allowancesSrc = readRepoFile('src/data/allowances.ts');
  const airlinesFrSrc = readRepoFile('src/i18n/airlinesFr.ts');
  assert.ok(!/britishairways[\s\S]{0,600}51\s*lb/i.test(allowancesSrc), 'Found stale 51 lb in britishairways allowance');
  assert.ok(!/britishairways[\s\S]{0,600}51\s*lb/i.test(airlinesFrSrc), 'Found stale 51 lb in french britishairways allowance');
});

// 2. Departure Alerts Exact Calendar-Day Timing & Demo Exclusion
check('Departure alert active windows (98d/15d/13d silent, 14d/7d/3d/24h exact) & demo exclusion', () => {
  const refNow = Date.UTC(2026, 11, 7, 15, 0, 0); // Dec 7, 2026 15:00 UTC
  const allTriggers: DepartureTrigger[] = ['14_DAYS', '7_DAYS', '3_DAYS', '24_HOURS'];

  const activeTriggersForDate = (depDate: string) =>
    allTriggers.filter((trigger) =>
      isDepartureMarkDueInActiveWindow({
        departureDate: depDate,
        departureTime: '18:00',
        trigger,
        tzOffsetMinutes: 0,
        nowMs: refNow
      })
    );

  // 98 days away (2027-03-15): 0 triggers
  assert.deepEqual(activeTriggersForDate('2027-03-15'), [], '98d before departure must trigger nothing');
  // 15 days away (2026-12-22): 0 triggers
  assert.deepEqual(activeTriggersForDate('2026-12-22'), [], '15d before departure must trigger nothing');
  // 13 days away (2026-12-20): 0 triggers
  assert.deepEqual(activeTriggersForDate('2026-12-20'), [], '13d before departure must trigger nothing');
  // Exact 14 days (2026-12-21): ONLY 14_DAYS
  assert.deepEqual(activeTriggersForDate('2026-12-21'), ['14_DAYS'], '14d before departure must trigger only 14_DAYS');
  // Exact 7 days (2026-12-14): ONLY 7_DAYS
  assert.deepEqual(activeTriggersForDate('2026-12-14'), ['7_DAYS'], '7d before departure must trigger only 7_DAYS');
  // Exact 3 days (2026-12-10): ONLY 3_DAYS
  assert.deepEqual(activeTriggersForDate('2026-12-10'), ['3_DAYS'], '3d before departure must trigger only 3_DAYS');
  // Exact 1 day / 24h (2026-12-08): ONLY 24_HOURS
  assert.deepEqual(activeTriggersForDate('2026-12-08'), ['24_HOURS'], '1d before departure must trigger only 24_HOURS');
  // Already departed (today earlier 09:00 vs now 15:00, or yesterday): 0 triggers
  assert.equal(
    isDepartureMarkDueInActiveWindow({
      departureDate: '2026-12-07',
      departureTime: '09:00',
      trigger: '24_HOURS',
      tzOffsetMinutes: 0,
      nowMs: refNow
    }),
    false,
    'Departed trip must not trigger alert'
  );

  // Demo trips excluded in computeMarksForSubscriber and client sync
  const record: SubscriberAlertRecord = {
    subscriberKey: 'verify-user',
    email: 'traveler@example.com',
    lang: 'en-CA',
    tzOffsetMinutes: 0,
    prefs: {
      enabled: true,
      fourteenDaysNotice: true,
      sevenDaysNotice: true,
      threeDaysNotice: true,
      twentyFourHoursNotice: true
    },
    trips: [
      { id: 'demo-paris-london', name: 'Paris & London', departureDate: '2026-12-08', isDemo: true },
      { id: 'demo-2', name: 'Demo Id Only', departureDate: '2026-12-14' }
    ],
    marks: [],
    sentMarks: {},
    updatedAt: new Date(refNow).toISOString()
  };
  assert.equal(computeMarksForSubscriber(record, refNow).length, 0, 'Demo trips must generate 0 alert marks');

  const appSrc = readRepoFile('src/App.tsx');
  assert.ok(appSrc.includes('!t.isDemo'), 'src/App.tsx must exclude demo trips before syncing alerts');
});

// 3. Stripe CAD Checkout Lock & All 6 SKUs
check('Stripe Checkout CAD lock and all 6 paid SKUs preserved', () => {
  const stripeWorkerSrc = readRepoFile('functions/lib/stripeWorker.ts');
  assert.ok(!stripeWorkerSrc.includes("managed_payments[enabled]"), 'stripeWorker.ts must not pass managed_payments[enabled]');
  assert.ok(stripeWorkerSrc.includes("form.set('currency', 'cad')") || stripeWorkerSrc.includes("currency: 'cad'"), 'stripeWorker.ts must lock checkout currency to cad');

  assert.equal(STRIPE_PRICE_ENV_NAMES.SILVER.monthly, 'STRIPE_PRICE_SILVER_MONTHLY');
  assert.equal(STRIPE_PRICE_ENV_NAMES.SILVER.yearly, 'STRIPE_PRICE_SILVER_YEARLY');
  assert.equal(STRIPE_PRICE_ENV_NAMES.GOLD.monthly, 'STRIPE_PRICE_GOLD_MONTHLY');
  assert.equal(STRIPE_PRICE_ENV_NAMES.GOLD.yearly, 'STRIPE_PRICE_GOLD_YEARLY');
  assert.equal(STRIPE_PRICE_ENV_NAMES.PLATINUM.monthly, 'STRIPE_PRICE_PLATINUM_MONTHLY');
  assert.equal(STRIPE_PRICE_ENV_NAMES.PLATINUM.yearly, 'STRIPE_PRICE_PLATINUM_YEARLY');
});

// 4. Canonical UI Labels & Email Avatar Labeling
check('Canonical Liquids Pass, Cloud Sync labels & non-Google avatar protection', () => {
  assert.equal(LIQUIDS_PASS_LABEL.en, 'Liquids Pass');
  assert.equal(LIQUIDS_PASS_LABEL.fr, 'Liquides conformes');
  assert.equal(CLOUD_SYNC_LABEL.en, 'Cloud Sync');
  assert.equal(CLOUD_SYNC_LABEL.fr, 'Synchro infonuagique');
  assert.equal(getLiquidsPassLabel(false, '3.4 oz'), 'Liquids Pass');
  assert.equal(getLiquidsPassLabel(true, '100 ml'), 'Liquides conformes');

  const srcFiles = listAllSourceFiles('src', ['.ts', '.tsx']);
  for (const rel of srcFiles) {
    const content = readRepoFile(rel);
    assert.equal(
      /Liquids certified/i.test(content),
      false,
      `Found banned label "Liquids certified" in ${rel}`
    );
    assert.equal(
      /Multi-Device Cloud Sync Included/i.test(content),
      false,
      `Found drifted label "Multi-Device Cloud Sync Included" in ${rel}`
    );
  }

  const headerSrc = readRepoFile('src/components/Header.tsx');
  assert.ok(headerSrc.includes("providerId === 'google.com'"), 'Header.tsx must gate "Google Account" strictly by google.com provider');
  assert.ok(
    headerSrc.includes('getCloudSyncStatusLabel(cloudSyncStatus as CloudSyncStatusKey, lang)') ||
      headerSrc.includes('getCloudSyncStatusLabel(cloudSyncStatus as CloudSyncStatusKey, isFr)'),
    'Header.tsx must use canonical cloud sync status label instead of raw Synced fallback'
  );

  const dashSrc = readRepoFile('src/components/TravelDashboard.tsx');
  assert.ok(
    dashSrc.includes("getCloudSyncLabel(lang)} · {getCloudSyncStatusLabel('synced', lang)}") &&
      dashSrc.includes("getCloudSyncStatusLabel('guest', lang)") &&
      !dashSrc.includes("getCloudSyncStatusLabel(user ? 'synced' : 'guest', lang)"),
    'TravelDashboard.tsx must show canonical Cloud Sync · status when signed in and standalone Local Only for guests'
  );
});

// 5. ANA / JAL Combined 22 lb / 10 kg Cabin Pool
check('ANA / JAL 22 lb (10 kg) combined cabin pool behavior & UI copy parity', () => {
  const sampleCarryOn: Bag = {
    id: 'b-carryon',
    type: 'CARRY_ON',
    label: 'Carry-On',
    emptyBagWeightLbs: 5.5,
    items: [{ id: 'i1', name: 'Jackets', customWeightLbs: 4.0, quantity: 1, category: 'Clothing', location: 'Main', isPacked: true }]
  };
  const samplePersonal: Bag = {
    id: 'b-personal',
    type: 'PERSONAL',
    label: 'Personal Backpack',
    emptyBagWeightLbs: 1.5,
    items: []
  };

  for (const carrier of ['All Nippon Airways (ANA)', 'Japan Airlines (JAL)']) {
    const carryStatus = computeBagWeightStatus(sampleCarryOn, 'LBS', carrier, 'PLANE', 'en-CA');
    const personalStatus = computeBagWeightStatus(samplePersonal, 'LBS', carrier, 'PLANE', 'en-CA');
    assert.equal(carryStatus.isCombinedCabinCap, true, `${carrier} carry-on must flag isCombinedCabinCap=true`);
    assert.equal(personalStatus.isCombinedCabinCap, true, `${carrier} personal item must flag isCombinedCabinCap=true`);
    assert.equal(personalStatus.limitLbs, 22, `${carrier} combined cabin limit must be 22 lbs`);

    const combined = computeCombinedCabinWeightStatus([sampleCarryOn, samplePersonal], 'LBS', carrier, 'PLANE', 'en-CA');
    assert.ok(combined, `${carrier} must return combinedCabinStatus`);
    assert.equal(combined.displayTotalWeight, '11.0 lbs');
    assert.equal(combined.displayLimit, '22 lbs');
  }

  for (const uiFile of [
    'src/components/BaggageScreen.tsx',
    'src/components/GateReadyChecklistScreen.tsx',
    'src/components/PackingChecklistScreen.tsx',
    'src/components/PrintPackingListModal.tsx'
  ]) {
    const src = readRepoFile(uiFile);
    assert.ok(src.includes('isCombinedCabinCap'), `${uiFile} must handle isCombinedCabinCap explicitly`);
    assert.ok(src.includes('combined cabin pool'), `${uiFile} must render unified "combined cabin pool" wording`);
  }
});

// 6. /guides 301 Redirect & /api/debug-env 404 Closure
check('/guides 301 redirect in worker/server/_redirects and /api/debug-env closed (404)', () => {
  const workerSrc = readRepoFile('src/worker.ts');
  const serverSrc = readRepoFile('server.ts');
  const redirectsSrc = readRepoFile('public/_redirects');
  const appSrc = readRepoFile('src/App.tsx');
  const configSrc = readRepoFile('src/i18n/config.ts');

  const workerFetchIdx = workerSrc.indexOf('async fetch(');
  const workerAssetsIdx = workerSrc.indexOf('env.ASSETS.fetch(request)');
  const workerGuidesIdx = workerSrc.indexOf("pathname === '/guides'");
  assert.ok(workerGuidesIdx > workerFetchIdx && workerGuidesIdx < workerAssetsIdx, 'worker.ts must 301 redirect /guides before env.ASSETS.fetch');
  assert.ok(workerSrc.includes("pathname === '/fr/guides'"), 'worker.ts must 301 redirect /fr/guides before env.ASSETS.fetch');
  assert.ok(!workerSrc.includes('/api/debug-env'), 'worker.ts must NOT expose /api/debug-env');

  assert.ok(serverSrc.includes("'/guides'") && serverSrc.includes("res.redirect(301, '/airlines/')"), 'server.ts must 301 redirect /guides');
  assert.ok(serverSrc.includes("'/fr/guides'") && serverSrc.includes("res.redirect(301, '/fr/airlines/')"), 'server.ts must 301 redirect /fr/guides');
  assert.ok(redirectsSrc.includes('/guides /airlines/ 301') && redirectsSrc.includes('/fr/guides /fr/airlines/ 301'), 'public/_redirects must include /guides & /fr/guides 301 rules');
  assert.ok(appSrc.includes("normalized === '/guides'"), 'App.tsx must normalize /guides client-side');
  assert.ok(configSrc.includes("normalized === '/guides'"), 'i18n config must normalize /guides');
});

// 7. GateReady-Branded Verification Email Dispatch
check('GateReady-branded verification emails wired via /api/send-verification-email (no project-552388040767 fallback)', () => {
  const emailHandlersSrc = readRepoFile('functions/lib/emailHandlers.ts');
  const firebaseSrc = readRepoFile('src/lib/firebase.ts');
  const workerSrc = readRepoFile('src/worker.ts');
  const serverSrc = readRepoFile('server.ts');

  assert.ok(emailHandlersSrc.includes('handleSendVerificationEmailRequest'), 'emailHandlers.ts missing handleSendVerificationEmailRequest');
  assert.ok(emailHandlersSrc.includes('Verify your email for GateReady'), 'emailHandlers.ts missing EN verification subject');
  assert.ok(emailHandlersSrc.includes('Vérifiez votre courriel pour GateReady'), 'emailHandlers.ts missing FR verification subject');
  assert.ok(emailHandlersSrc.includes('returnOobLink: true'), 'emailHandlers.ts must request returnOobLink from Identity Toolkit');
  assert.ok(!emailHandlersSrc.includes('project-552388040767'), 'emailHandlers.ts must not reference project-552388040767');
  assert.ok(workerSrc.includes("case '/api/send-verification-email'"), 'worker.ts must wire /api/send-verification-email');
  assert.ok(serverSrc.includes("app.post('/api/send-verification-email'"), 'server.ts must wire /api/send-verification-email');
  assert.ok(firebaseSrc.includes('/api/send-verification-email'), 'firebase.ts must call /api/send-verification-email');
  assert.ok(!firebaseSrc.includes('sendEmailVerification('), 'firebase.ts must not call default Firebase sendEmailVerification()');
});

// 8. wrangler.toml 10 Secrets + PROTECTED.md + Protected Headers
check('wrangler.toml 10 required secrets, keep_vars, PROTECTED.md & protected file headers', () => {
  const wranglerSrc = readRepoFile('wrangler.toml');
  assert.ok(wranglerSrc.includes('keep_vars = true'), 'wrangler.toml must set keep_vars = true');
  assert.ok(wranglerSrc.includes('crons = ["*/5 * * * *"]'), 'wrangler.toml must retain departure alerts cron trigger');

  const requiredSecrets = [
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'STRIPE_PRICE_SILVER_MONTHLY',
    'STRIPE_PRICE_SILVER_YEARLY',
    'STRIPE_PRICE_GOLD_MONTHLY',
    'STRIPE_PRICE_GOLD_YEARLY',
    'STRIPE_PRICE_PLATINUM_MONTHLY',
    'STRIPE_PRICE_PLATINUM_YEARLY',
    'RESEND_API_KEY',
    'FIREBASE_SERVICE_ACCOUNT_JSON'
  ];
  for (const secretName of requiredSecrets) {
    assert.ok(wranglerSrc.includes(`"${secretName}"`), `wrangler.toml missing secret ${secretName} in [secrets].required`);
  }

  const protectedMd = readRepoFile('PROTECTED.md');
  assert.ok(protectedMd.includes('Protected Code Rule'), 'PROTECTED.md must document the Protected Code Rule');

  const protectedFiles = [
    'wrangler.toml',
    'src/worker.ts',
    'functions/lib/departureAlertsEngine.ts',
    'functions/lib/stripeWorker.ts',
    'functions/lib/emailHandlers.ts',
    'src/data/allowances.ts',
    'src/data/baggageFeeData.ts',
    'src/data/airlineFareFamilies.ts',
    'src/data/planEntitlements.ts',
    'src/components/Header.tsx',
    'src/components/PublicHeader.tsx',
    'src/components/TripBanner.tsx'
  ];
  for (const rel of protectedFiles) {
    const firstLine = readRepoFile(rel).split('\n')[0];
    assert.ok(
      firstLine.includes('PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).'),
      `${rel} is missing PROTECTED header comment on line 1`
    );
  }

  // Owner-decided controls intact
  const headerSrc = readRepoFile('src/components/Header.tsx');
  assert.ok(!headerSrc.includes('Free Month pill'), 'Do not restore removed Free Month header pill');
  assert.ok(headerSrc.includes('Log In / Create Account'), 'Header must preserve "Log In / Create Account" label');
});

// 9. Fee Route Region & Fare Family Context Across All 76 Airlines (EN + FR)
check('Route region & fare family context on all 76 airlines across guides, index, calculator, homepage & SSR HTML', () => {
  for (const guide of AIRLINE_GUIDES) {
    const ctxEn = getBaselineFirstBagContext(guide.id, 'en-CA');
    const ctxFr = getBaselineFirstBagContext(guide.id, 'fr-CA');
    assert.ok(!/Standard Economy fare on primary routes/.test(ctxEn), `Airline ${guide.id} fell back to generic EN fee context`);
    assert.ok(!/Tarif Économie standard sur liaisons principales/.test(ctxFr), `Airline ${guide.id} fell back to generic FR fee context`);

    const splitEn = getLocalizedSplitBagUsdNotes(guide.fees, 'en-CA');
    const splitFr = getLocalizedSplitBagUsdNotes(guide.fees, 'fr-CA');
    assert.ok(splitEn.firstBagNote.includes(ctxEn), `${guide.id} EN checked table note missing route+fare context`);
    assert.ok(splitFr.firstBagNote.includes(ctxFr), `${guide.id} FR checked table note missing route+fare context`);
  }

  const acCtx = getBaselineFirstBagContext('aircanada', 'en-CA');
  assert.ok(acCtx.includes('North America & Sun') && acCtx.includes('Transatlantic Basic: CAD $90'), `Air Canada context incomplete: ${acCtx}`);
  const wjCtx = getBaselineFirstBagContext('westjet', 'en-CA');
  assert.ok(wjCtx.includes('Econo prepaid') && wjCtx.includes('Canada, US & Sun') && wjCtx.includes('Transatlantic'), `WestJet context incomplete: ${wjCtx}`);

  const landingSrc = readRepoFile('src/components/LandingHero.tsx');
  assert.ok(landingSrc.includes('Basic/Standard North America & Sun') && landingSrc.includes('Transatlantic Basic: $90 CAD'), 'LandingHero.tsx missing Air Canada route+fare comparison');
  assert.ok(landingSrc.includes('Econo Canada, US & Sun') && landingSrc.includes('Transatlantic Econo: $45 CAD'), 'LandingHero.tsx missing WestJet route+fare comparison');

  const indexSrc = readRepoFile('src/pages/AirlineIndexPage.tsx');
  const calcSrc = readRepoFile('src/pages/BaggageFeeCalculatorPage.tsx');
  const guideHtmlSrc = readRepoFile('src/pages/serverGuidesHtml.ts');
  assert.ok(indexSrc.includes('getBaselineFirstBagContext('), 'AirlineIndexPage must render getBaselineFirstBagContext');
  assert.ok(calcSrc.includes('getBaselineFirstBagContext('), 'BaggageFeeCalculatorPage must render getBaselineFirstBagContext');
  assert.ok(guideHtmlSrc.includes('getBaselineFirstBagContext('), 'serverGuidesHtml must render getBaselineFirstBagContext');

  assert.ok(FLAIR_BAGGAGE_FAQS[0].answer.includes('Canada, US & Sun routes'), 'Flair EN FAQ must state Canada, US & Sun routes');
  assert.ok(FLAIR_BAGGAGE_FAQS_FR[0].answer.includes('vols Canada, É.-U. et Soleil'), 'Flair FR FAQ must state vols Canada, É.-U. et Soleil');
});

// 10. Signed-In Banner Guard & Pricing Currency Clarity (CA$ / CAD)
check('Signed-in MobileSyncBanner guard and CA$ / $ CA pricing currency clarity (EN + FR)', () => {
  const bannerSrc = readRepoFile('src/components/MobileSyncBanner.tsx');
  assert.ok(bannerSrc.includes('cachedUser') && bannerSrc.includes('hasCachedAuth'), 'MobileSyncBanner.tsx must hide on cachedUser / hasCachedAuth as well as user');

  const pricingSrc = readRepoFile('src/pages/PricingPage.tsx');
  const serverPagesSrc = readRepoFile('src/pages/serverPagesHtml.ts');
  const pagesFrSrc = readRepoFile('src/i18n/pagesFr.ts');
  assert.ok(pricingSrc.includes('billed in Canadian dollars (CA$ / CAD)') && pricingSrc.includes('CA$19.99'), 'PricingPage.tsx must clearly state CA$ / CAD billing');
  assert.ok(pricingSrc.includes('facturés en dollars canadiens ($ CA / CAD)'), 'PricingPage.tsx FR must clearly state $ CA / CAD billing');
  assert.ok(serverPagesSrc.includes('CA$19.99') && serverPagesSrc.includes('Canadian dollars (CA$ / CAD)'), 'SSR Pricing HTML must state CA$ / CAD');
  assert.ok(pagesFrSrc.includes('19,99 $ CA') && pagesFrSrc.includes('dollars canadiens ($ CA / CAD)'), 'SSR FR Pricing HTML must state $ CA / CAD');
});

// 11. Homepage Scales/Tariff Wording Honesty & Dec 6 + Dec 8 Bilingual Changelog
check('Homepage software scales & static 2026 table wording, plus Dec 6 & Dec 8 changelogs (EN + FR)', () => {
  const showcasesSrc = readRepoFile('src/components/RealUiShowcases.tsx');
  assert.ok(
    showcasesSrc.includes('Software weight meters') && showcasesSrc.includes('no physical scale required'),
    'RealUiShowcases.tsx must clarify Smart Luggage Scales are software meters with no physical scale required'
  );
  assert.ok(
    showcasesSrc.includes('Jauges de poids logicielles') && showcasesSrc.includes('aucune balance physique requise'),
    'RealUiShowcases.tsx FR must clarify software weight meters require no physical scale'
  );

  const previewSrc = readRepoFile('src/components/InteractiveTripPreview.tsx');
  assert.equal(/Instant allowance lookup/i.test(previewSrc), false, 'InteractiveTripPreview.tsx must not claim Instant allowance lookup live tariff feeds');
  assert.ok(previewSrc.includes('static published 2026 airline baggage tables'), 'InteractiveTripPreview.tsx must describe static published 2026 tables');

  const changelogSrc = readRepoFile('src/pages/ChangelogPage.tsx');
  const serverPagesSrc = readRepoFile('src/pages/serverPagesHtml.ts');
  const pagesFrSrc = readRepoFile('src/i18n/pagesFr.ts');
  for (const label of ['December 8, 2026', 'December 6, 2026']) {
    assert.ok(changelogSrc.includes(label), `ChangelogPage.tsx missing EN entry "${label}"`);
    assert.ok(serverPagesSrc.includes(label), `serverPagesHtml.ts missing EN entry "${label}"`);
  }
  for (const label of ['8 décembre 2026', '6 décembre 2026']) {
    assert.ok(changelogSrc.includes(label), `ChangelogPage.tsx missing FR entry "${label}"`);
    assert.ok(pagesFrSrc.includes(label), `pagesFr.ts missing FR entry "${label}"`);
  }
});

// 12. Narrow Viewport Responsive Guards (540px / 390px / Desktop)
check('Responsive header & trip-creator dialog guards for 540px and 390px viewports', () => {
  const langCtxSrc = readRepoFile('src/i18n/LanguageContext.tsx');
  assert.ok(langCtxSrc.includes('hasDisplayUtility'), 'LanguageSwitcher must not force inline-flex when caller passes responsive display class');

  const headerSrc = readRepoFile('src/components/Header.tsx');
  assert.ok(headerSrc.includes('min-[480px]:inline-flex') && headerSrc.includes('hidden lg:inline'), 'Header.tsx must prevent logo/FR collision at 540px and 390px');
  assert.ok(headerSrc.includes('hidden md:inline') && headerSrc.includes('Log In / Create Account'), 'Header.tsx must keep desktop Log In / Create Account label while adapting compactly below md');

  const dialogSrc = readRepoFile('src/components/AddTripDialog.tsx');
  assert.ok(
    dialogSrc.includes('shrink-0 bg-gradient-to-r') &&
      dialogSrc.includes('shrink-0 bg-slate-50 dark:bg-slate-950/60 border-b') &&
      dialogSrc.includes('shrink-0 bg-slate-50 dark:bg-slate-900/80 border-t') &&
      dialogSrc.includes('min-h-[42px] h-auto py-2'),
    'AddTripDialog.tsx header, tab row, and footer must use shrink-0 and auto height to prevent vertical text clipping'
  );
  assert.ok(!/truncate[\s\S]{0,80}(Existing|Flight|Car|Cruise|Destination|Carrier|Baggage)/i.test(dialogSrc), 'AddTripDialog.tsx tabs must not truncate button labels');
});

// 13. Rebalance Safety Locks (Liquids Lockout, Receiving-Cap, Essentials) & Silent TSA Scanner
check('Rebalance liquids lockout, receiving-cap, essentials protection & silent TSA scanner', () => {
  // Silent TSA for non-liquid, canonical pass badge for compliant <=100mL, warning for >100mL
  const nonLiquid = scanItemForLiquids('Cotton T-Shirt', 'CARRY_ON', 'CA', 'en-CA');
  assert.equal(nonLiquid.isLiquid, false);
  assert.equal(nonLiquid.status, 'NOT_LIQUID');
  assert.equal(nonLiquid.badgeLabel, undefined);

  const okLiquidEn = scanItemForLiquids('Travel Shampoo 3 oz', 'CARRY_ON', 'US', 'en-CA');
  assert.equal(okLiquidEn.status, 'COMPLIANT');
  assert.equal(okLiquidEn.badgeLabel, 'Liquids Pass');

  const okLiquidFr = scanItemForLiquids('Shampooing 90 ml', 'CARRY_ON', 'CA', 'fr-CA');
  assert.equal(okLiquidFr.status, 'COMPLIANT');
  assert.equal(okLiquidFr.badgeLabel, 'Liquides conformes');

  const badLiquid = scanItemForLiquids('Sunscreen 8 oz', 'CARRY_ON', 'CA', 'en-CA');
  assert.equal(badLiquid.status, 'NON_COMPLIANT');

  // Rebalance probe:
  // Checked bag overweight (55 lbs vs 50 lb Air Canada limit) has a 10 lb oversize liquid (Shampoo 8 oz) and a 6 lb Jacket;
  // Carry-on already near cap (20 lbs, or 22 lb Air Canada carry-on benchmark = 2 lb headroom).
  // Wait: Jacket (6 lb) would bust Carry-On headroom (22 lb), and Shampoo 8 oz MUST stay locked out of Carry-On!
  const liquidsTrip: Trip = {
    id: 'probe-rebalance',
    name: 'Probe Trip',
    travelType: 'PLANE',
    companyName: 'Flair Airlines',
    seatClassOrCarSize: 'ECONOMY',
    bags: [
      {
        id: 'checked-1',
        type: 'CHECKED',
        label: 'Checked Bag',
        emptyBagWeightLbs: 9,
        items: [
          { id: 'liq-1', name: 'Shampoo 250 ml Bottle', category: 'TOILETRIES', customWeightLbs: 6, quantity: 1, location: 'Main', isPacked: true },
          { id: 'coat-1', name: 'Heavy Winter Coat', category: 'CLOTHING', customWeightLbs: 40, quantity: 1, location: 'Main', isPacked: true }
        ]
      },
      {
        id: 'carry-1',
        type: 'CARRY_ON',
        label: 'Carry-On',
        emptyBagWeightLbs: 6,
        items: [
          { id: 'passport-1', name: 'Passport', category: 'DOCUMENTS', customWeightLbs: 25, quantity: 1, location: 'Pocket', isPacked: true }
        ]
      }
    ]
  };
  const checkedLiquidRes = computeRebalanceSuggestions(liquidsTrip, 'en-CA', 'LBS');
  assert.equal(
    checkedLiquidRes.suggestedMoves.some((m) => m.itemId === 'liq-1' && m.destBagType !== 'CHECKED'),
    false,
    'Over-100mL liquid must NEVER be suggested to move from Checked to Carry-On'
  );
  // Carry-on is overweight with only Passport (essential) -> must NOT suggest moving Passport to Checked bag
  assert.equal(
    checkedLiquidRes.suggestedMoves.some((m) => m.itemId === 'passport-1' && m.destBagType === 'CHECKED'),
    false,
    'Essential item (Passport) must NEVER be suggested to move into Checked luggage'
  );

  // Receiving-cap enforcement: Overweight Carry-On with Jacket (8 lbs) + Sweater (3 lbs) moving into Checked bag that has only 4 lbs headroom (46/50 lbs)
  const capTrip: Trip = {
    id: 'probe-cap',
    name: 'Cap Probe',
    travelType: 'PLANE',
    companyName: 'Flair Airlines',
    seatClassOrCarSize: 'ECONOMY',
    bags: [
      {
        id: 'carry-over',
        type: 'CARRY_ON',
        label: 'Carry-On',
        emptyBagWeightLbs: 6,
        items: [
          { id: 'jacket-big', name: 'Ski Parka', category: 'CLOTHING', customWeightLbs: 20, quantity: 1, location: 'Main', isPacked: true },
          { id: 'tees', name: 'Cotton Tees', category: 'CLOTHING', customWeightLbs: 3, quantity: 1, location: 'Main', isPacked: true }
        ]
      },
      {
        id: 'checked-near-cap',
        type: 'CHECKED',
        label: 'Checked Bag',
        emptyBagWeightLbs: 10,
        items: [
          { id: 'base-gear', name: 'Suitcase Gear', category: 'CLOTHING', customWeightLbs: 36, quantity: 1, location: 'Main', isPacked: true }
        ]
      }
    ]
  };
  const capRes = computeRebalanceSuggestions(capTrip, 'en-CA', 'LBS');
  for (const move of capRes.suggestedMoves) {
    if (move.destLimitDisplay !== null) {
      assert.ok(
        move.destAfterDisplay <= move.destLimitDisplay,
        `Rebalance move exceeded destination bag limit: ${move.destAfterDisplay} > ${move.destLimitDisplay}`
      );
    }
  }
  assert.equal(
    capRes.suggestedMoves.some((m) => m.itemId === 'jacket-big'),
    false,
    'Receiving-cap must reject 20 lb item when destination bag only has 4 lbs headroom'
  );
  assert.equal(
    capRes.suggestedMoves.some((m) => m.itemId === 'tees'),
    true,
    'Rebalance should still safely move 3 lb Cotton Tees within remaining 4 lb Checked headroom'
  );
});

// 14. SEO Strike: Personal-Item Checker (53 audited / 23 honest), 152 EN+FR Per-Airline Calculators, 27 FAQs, Trailing-Slash Canonicals & 356 EN+FR Sitemap URLs
check('SEO deliverables (53 audited / 23 unverified personal item, 152 EN+FR calculators, 27 FAQs, trailing slashes, 356 EN+FR sitemap URLs)', () => {
  assert.equal(PERSONAL_ITEM_SPECS.length, 76, 'Expected 76 specs in PERSONAL_ITEM_SPECS');
  assert.equal(AUDITED_DIMENSION_AIRLINE_COUNT, 53, 'Expected 53 audited personal-item dimensions');
  assert.equal(UNVERIFIED_DIMENSION_AIRLINE_COUNT, 23, 'Expected 23 honest unverified personal-item entries');

  // Verify honest refusal rather than invented numbers on unverified carrier (e.g., Alaska)
  const alaskaSpec = PERSONAL_ITEM_SPECS.find((s) => s.id === 'alaska');
  assert.ok(alaskaSpec && !alaskaSpec.hasDimensions, 'Alaska must remain marked hasDimensions=false');
  assert.equal(checkPersonalBagFit(alaskaSpec, 17, 13, 6, 'IN').verdict, 'UNVERIFIED');

  // Verify Flair audited fit check (17 x 13 x 6 in)
  const flairSpec = PERSONAL_ITEM_SPECS.find((s) => s.id === 'flair');
  assert.ok(flairSpec && flairSpec.hasDimensions, 'Flair must have audited dimensions');
  assert.equal(checkPersonalBagFit(flairSpec, 17, 13, 6, 'IN').verdict, 'FITS');
  assert.equal(checkPersonalBagFit(flairSpec, 18, 13, 6, 'IN').verdict, 'TOO_BIG');

  // Personal-Item SSR pages EN + FR
  const piEn = getPageHtmlContent('/personal-item-checker/', 'en-CA');
  const piFr = getPageHtmlContent('/fr/personal-item-checker/', 'fr-CA');
  assert.ok(piEn && piEn.bodyHtml.includes(NO_AUDITED_DIMENSIONS_EN), 'EN /personal-item-checker/ must include honest no-audited-dims wording');
  assert.ok(piFr && piFr.bodyHtml.includes(NO_AUDITED_DIMENSIONS_FR), 'FR /fr/personal-item-checker/ must include honest no-audited-dims wording');

  // All 56 EN + 56 FR = 112 per-airline calculators
  for (const guide of AIRLINE_GUIDES) {
    const calcPath = getAirlineCalculatorPath(guide);
    assert.ok(calcPath.startsWith('/airlines/') && calcPath.endsWith('-baggage-calculator/'), `Invalid calculator path: ${calcPath}`);
    const slug = calcPath.replace(/^\/airlines\/|\/$/g, '');
    const resolved = getAirlineGuideByCalculatorSlug(slug);
    assert.ok(resolved && resolved.isCanonical && resolved.guide.id === guide.id, `Failed canonical calculator lookup for ${slug}`);

    const enCalc = getPageHtmlContent(calcPath, 'en-CA');
    const frCalc = getPageHtmlContent(`/fr${calcPath}`, 'fr-CA');
    assert.ok(enCalc && enCalc.bodyHtml.includes(guide.name), `EN calculator SSR missing for ${guide.id}`);
    assert.ok(frCalc && frCalc.bodyHtml.includes(guide.name), `FR calculator SSR missing for ${guide.id}`);
    assert.equal(getCanonicalUrl(enCalc.meta.path, 'en-CA'), `https://gateready.ca${calcPath}`);
    assert.equal(getCanonicalUrl(frCalc.meta.path, 'fr-CA'), `https://gateready.ca/fr${calcPath}`);
  }

  // 27-Q&A FAQ parity & JSON-LD sync
  assert.equal(MAIN_FAQS.length + POPULAR_BAGGAGE_FAQS.length, 27, 'EN FAQ hub must total 27 questions');
  assert.equal(MAIN_FAQS_FR.length + POPULAR_BAGGAGE_FAQS_FR.length, 27, 'FR FAQ hub must total 27 questions');
  const faqEnPage = getPageHtmlContent('/faq/', 'en-CA');
  const faqFrPage = getPageHtmlContent('/fr/faq/', 'fr-CA');
  assert.ok(faqEnPage && faqFrPage, 'FAQ SSR pages must exist');
  const faqGraphEn = buildStructuredDataGraph(faqEnPage.meta, 'en-CA');
  const faqGraphFr = buildStructuredDataGraph(faqFrPage.meta, 'fr-CA');
  const findFaqSchema = (graph: Record<string, unknown>) =>
    (Array.isArray(graph['@graph']) ? graph['@graph'] : []).find(
      (n: unknown) => typeof n === 'object' && n !== null && (n as Record<string, unknown>)['@type'] === 'FAQPage'
    ) as { mainEntity?: unknown[] } | undefined;
  const faqSchemaEn = findFaqSchema(faqGraphEn);
  const faqSchemaFr = findFaqSchema(faqGraphFr);
  assert.equal(faqSchemaEn?.mainEntity?.length, 27, 'EN FAQPage JSON-LD must have 27 questions');
  assert.equal(faqSchemaFr?.mainEntity?.length, 27, 'FR FAQPage JSON-LD must have 27 questions');

  // Sitemaps exact 358 EN+FR trailing-slash URLs
  const enSitemap = readRepoFile('public/sitemap-en.xml');
  const frSitemap = readRepoFile('public/sitemap-fr.xml');
  const extractLocs = (xml: string) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const enLocs = extractLocs(enSitemap);
  const frLocs = extractLocs(frSitemap);
  assert.equal(enLocs.length, 182, `sitemap-en.xml must have 182 URLs, got ${enLocs.length}`);
  assert.equal(frLocs.length, 182, `sitemap-fr.xml must have 182 URLs, got ${frLocs.length}`);
  assert.equal(new Set([...enLocs, ...frLocs]).size, 364, 'Combined EN+FR sitemaps must have 364 unique URLs');
  for (const url of [...enLocs, ...frLocs]) {
    assert.ok(url.endsWith('/'), `Sitemap URL missing trailing slash: ${url}`);
  }
});

// 15. Dec 10 Late Polish & SEO Send-Back Regression Lock
check('Dec 10 polish & SEO send-back (portal calendar, countdown parity, copy cleanups, CA$ footer, Stripe CAD, Flair FAQ #1, /privacy/)', () => {
  // DatePickerInput must portal popup outside scrollable containers
  const datePickerSrc = readRepoFile('src/components/DatePickerInput.tsx');
  assert.ok(datePickerSrc.includes('createPortal'), 'DatePickerInput.tsx must use createPortal for mobile clearance');

  // TripWorkspace uses getDaysUntilDeparture for header countdown parity
  const tripWorkspaceSrc = readRepoFile('src/components/TripWorkspace.tsx');
  assert.ok(tripWorkspaceSrc.includes('getDaysUntilDeparture'), 'TripWorkspace.tsx must use getDaysUntilDeparture');

  // Countdown math parity when departureTime is unset (3 days ahead in local calendar)
  const target = new Date();
  target.setDate(target.getDate() + 3);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(target.getDate()).padStart(2, '0');
  const ymd = `${y}-${m}-${d}`;
  assert.equal(
    computeCountdown(ymd, '').days,
    getDaysUntilDeparture(ymd, ''),
    'computeCountdown and getDaysUntilDeparture must match days when departureTime is omitted'
  );

  // Copy & branding cleanups
  const footerSrc = readRepoFile('src/components/AppFooter.tsx');
  assert.ok(footerSrc.includes('CA$1.99/mo'), 'AppFooter.tsx must show CA$1.99/mo in EN');
  assert.ok(footerSrc.includes('1,99 $ CA/mois'), 'AppFooter.tsx must show 1,99 $ CA/mois in FR');

  const rebalanceSrc = readRepoFile('src/components/RebalanceBagsModal.tsx');
  assert.ok(!rebalanceSrc.includes('fly fee-free'), 'RebalanceBagsModal must not say "fly fee-free"');

  const smartRecSrc = readRepoFile('src/utils/smartRecommendations.ts');
  const templatesSrc = readRepoFile('src/utils/packingTemplates.ts');
  assert.ok(!smartRecSrc.includes('AirTag'), 'smartRecommendations.ts must not suggest trademarked AirTag');
  assert.ok(!templatesSrc.includes('AirTag'), 'packingTemplates.ts must not include trademarked AirTag items');

  // Signed-in CTA guards
  const heroSrc = readRepoFile('src/components/LandingHero.tsx');
  const previewSrc = readRepoFile('src/components/InteractiveTripPreview.tsx');
  assert.ok(heroSrc.includes('useAuth') && heroSrc.includes('!user'), 'LandingHero must guard Create Free Account behind !user');
  assert.ok(previewSrc.includes('useAuth') && previewSrc.includes('user ?'), 'InteractiveTripPreview must hide account signup CTA when user is signed in');

  // Stripe Worker CAD lock + adaptive_pricing disabled
  const stripeWorkerSrc = readRepoFile('functions/lib/stripeWorker.ts');
  assert.ok(stripeWorkerSrc.includes("form.set('currency', 'cad')"), 'stripeWorker.ts must set currency=cad');
  assert.ok(
    stripeWorkerSrc.includes("form.set('adaptive_pricing[enabled]', 'false')"),
    'stripeWorker.ts must disable Stripe adaptive_pricing on CAD checkout'
  );

  // SEO ordering & canonical FAQ privacy links
  assert.equal(POPULAR_BAGGAGE_FAQS[0]?.id, 'flair-personal-item-size', 'EN POPULAR_BAGGAGE_FAQS[0] must be Flair personal item');
  assert.equal(POPULAR_BAGGAGE_FAQS_FR[0]?.id, 'flair-personal-item-size', 'FR POPULAR_BAGGAGE_FAQS_FR[0] must be Flair personal item');

  const deleteFaqEn = MAIN_FAQS.find((f) => f.question.includes('delete'));
  const deleteFaqFr = MAIN_FAQS_FR.find((f) => f.question.includes('supprimer'));
  assert.ok(deleteFaqEn?.answer.includes('(/privacy/)'), 'EN delete account FAQ must link to (/privacy/)');
  assert.ok(deleteFaqFr?.answer.includes('(/fr/privacy/)'), 'FR delete account FAQ must link to (/fr/privacy/)');
});

// 16. Dec 10 Send-Back: Zero-Redirect FAQ/Guide Links, Air Transat Weight Reconciliation, Metric cm + 4 Priority Guides on 112 Calculators, Changelog Accuracy
check('Dec 10 send-back (canonical FAQ/guide hrefs, Air Transat weight parity, cm units & 4 priority guides on all 112 calculators, changelog accuracy)', () => {
  // 1. No redirecting sun-country-baggage/ links in FAQs or Popular Guides
  for (const rel of [
    'src/data/faqData.ts',
    'src/i18n/faqFr.ts',
    'src/data/airlineGuideSections.ts',
    'src/i18n/airlinesFr.ts'
  ]) {
    const content = readRepoFile(rel);
    assert.equal(content.includes('sun-country-baggage/'), false, `${rel} must link to sun-country-airlines-baggage/, not sun-country-baggage/`);
    // Ensure every /airlines/... reference in FAQ & Guide Section files resolves to a canonical path ending with /
    const canonicalPaths = new Set([
      ...AIRLINE_GUIDES.map((g) => g.canonicalPath),
      ...AIRLINE_GUIDES.map((g) => `/fr${g.canonicalPath}`),
      ...AIRLINE_GUIDES.map((g) => getAirlineCalculatorPath(g)),
      ...AIRLINE_GUIDES.map((g) => `/fr${getAirlineCalculatorPath(g)}`)
    ]);
    const matches = content.match(/(?:\/fr)?\/airlines\/[a-z0-9-]+\/?/g) ?? [];
    for (const href of matches) {
      if (href === '/airlines/' || href === '/fr/airlines/' || href === '/airlines/<airline' || href === '/fr/airlines/<airline') continue;
      if (rel === 'src/i18n/airlinesFr.ts') continue; // airlinesFr stores slug metadata too
      assert.ok(canonicalPaths.has(href), `${rel} contains non-canonical airline path: ${href}`);
    }
  }

  // 2. Air Transat weight policy parity & untouched personal-item dims
  const transatAllow = airlineLimits.find((a) => a.id === 'airtransat');
  assert.ok(transatAllow?.personalLimit.includes('17 x 12 x 5 in (43 x 31 x 13 cm)'), 'Air Transat personal item dimensions must stay 17 x 12 x 5 in (43 x 31 x 13 cm)');
  const transatEn = getCarrierCarryOnPolicy('Air Transat', 'PLANE', 'en-CA');
  const transatFr = getCarrierCarryOnPolicy('Air Transat', 'PLANE', 'fr-CA');
  assert.equal(transatEn.hasNoWeightLimit, true, 'Air Transat EN carry-on policy must resolve to hasNoWeightLimit=true');
  assert.equal(transatEn.limitLbs, null, 'Air Transat EN carry-on policy limitLbs must be null');
  assert.equal(transatFr.hasNoWeightLimit, true, 'Air Transat FR carry-on policy must resolve to hasNoWeightLimit=true');
  assert.equal(transatFr.limitLbs, null, 'Air Transat FR carry-on policy limitLbs must be null');

  const carryCheckerSrc = readRepoFile('src/pages/CarryOnCheckerPage.tsx');
  const faqDataSrc = readRepoFile('src/data/faqData.ts');
  const faqFrSrc = readRepoFile('src/i18n/faqFr.ts');
  assert.equal(/Air Transat\s*\(22\s*lbs?\)/i.test(carryCheckerSrc), false, 'CarryOnCheckerPage must not list Air Transat (22 lbs)');
  assert.equal(carryCheckerSrc.includes(": 'Air Transat'"), false, 'CarryOnCheckerPage scale panel must not use Air Transat as 22 lb fallback');
  assert.equal(/Air Transat\s*\(22\s*lbs?\)/i.test(faqDataSrc), false, 'faqData.ts must not list Air Transat (22 lbs)');
  assert.equal(/appliquent des plafonds stricts[\s\S]{0,120}Air Transat/i.test(faqFrSrc), false, 'faqFr.ts must not list Air Transat among strict weight cap carriers');

  // 3. All 112 calculator pages include metric cm beside inches (where audited) AND direct links to all 4 priority guides
  const priorityGuidePaths = [
    '/airlines/flair-airlines-baggage/',
    '/airlines/air-transat-baggage/',
    '/airlines/westjet-baggage/',
    '/airlines/sun-country-airlines-baggage/'
  ];
  for (const guide of AIRLINE_GUIDES) {
    const calcPath = getAirlineCalculatorPath(guide);
    const enCalc = getPageHtmlContent(calcPath, 'en-CA');
    const frCalc = getPageHtmlContent(`/fr${calcPath}`, 'fr-CA');
    assert.ok(enCalc && frCalc, `Missing calculator SSR for ${guide.id}`);
    for (const pPath of priorityGuidePaths) {
      assert.ok(enCalc.bodyHtml.includes(`href="${pPath}"`), `EN calc ${calcPath} missing direct guide link to ${pPath}`);
      assert.ok(frCalc.bodyHtml.includes(`href="/fr${pPath}"`), `FR calc /fr${calcPath} missing direct guide link to /fr${pPath}`);
    }
    const spec = PERSONAL_ITEM_SPECS.find((s) => s.id === guide.id);
    if (spec?.hasDimensions) {
      assert.ok(/\d+(?:\.\d+)?\s*(?:×|x)\s*\d+(?:\.\d+)?\s*(?:×|x)\s*\d+(?:\.\d+)?\s*cm/i.test(enCalc.bodyHtml), `EN calc ${calcPath} missing cm dimensions`);
      assert.ok(/\d+(?:,\d+)?\s*(?:×|x)\s*\d+(?:,\d+)?\s*(?:×|x)\s*\d+(?:,\d+)?\s*cm/i.test(frCalc.bodyHtml), `FR calc /fr${calcPath} missing cm dimensions`);
    }
  }
  const reactCalcSrc = readRepoFile('src/pages/AirlineFeeCalculatorPage.tsx');
  assert.ok(reactCalcSrc.includes("formatPersonalItemDims(personalSpec, 'CM', lang)"), 'AirlineFeeCalculatorPage.tsx must render cm dimensions');
  assert.ok(reactCalcSrc.includes('priorityGuideLinks.map'), 'AirlineFeeCalculatorPage.tsx must render all 4 priority guide links');

  // 4. Changelog accuracy
  const changelogSrc = readRepoFile('src/pages/ChangelogPage.tsx');
  const serverPagesSrc = readRepoFile('src/pages/serverPagesHtml.ts');
  const pagesFrSrc = readRepoFile('src/i18n/pagesFr.ts');
  assert.equal(changelogSrc.includes('and boosted calculator cross-links'), false, 'Prior Dec 10 changelog entry must not claim unshipped calculator cross-links');
  assert.ok(changelogSrc.includes('December 10, 2026 (Send-Back)') && changelogSrc.includes('10 décembre 2026 (Suivi)'), 'ChangelogPage.tsx must include EN+FR Send-Back entry');
  assert.ok(serverPagesSrc.includes('December 10, 2026 (Send-Back)'), 'serverPagesHtml.ts must include EN Send-Back changelog entry');
  assert.ok(pagesFrSrc.includes('10 décembre 2026 (Suivi)'), 'pagesFr.ts must include FR Send-Back changelog entry');
});

// 17. Phase 1 Cleanup & Consistency: CAD JSON-LD, Orphan Terminal Removal, Stripe-Only & CA$ / $ CA Parity
check('Phase 1 cleanup & consistency (CAD JSON-LD offers, dead terminal data removed, zero Lemon Squeezy, faqFr elision, CA$/CAD billing)', () => {
  // 1. JSON-LD offers must declare priceCurrency CAD (zero USD)
  const indexHtml = readRepoFile('index.html');
  assert.ok(indexHtml.includes('"priceCurrency":"CAD"'), 'index.html JSON-LD must use priceCurrency CAD');
  assert.equal(indexHtml.includes('"priceCurrency":"USD"'), false, 'index.html JSON-LD must not declare priceCurrency USD');

  for (const lang of ['en-CA', 'fr-CA'] as const) {
    for (const p of ['/', '/pricing/']) {
      const graph = buildStructuredDataGraph(
        {
          path: p,
          title: 'GateReady',
          description: 'GateReady pricing',
          keywords: '',
          heading: 'GateReady',
          subheading: ''
        },
        lang
      );
      const serialized = JSON.stringify(graph);
      assert.ok(serialized.includes('"priceCurrency":"CAD"'), `JSON-LD for ${lang} ${p} must declare CAD`);
      assert.equal(serialized.includes('"priceCurrency":"USD"'), false, `JSON-LD for ${lang} ${p} must not declare USD`);
    }
  }

  // 2. Legacy orphaned terminalHubs data files must remain deleted and never enter sitemaps
  for (const deadRel of [
    'src/data/terminalHubsData.ts',
    'src/data/terminalHubsHelpers.ts',
    'src/data/terminalHubsTypes.ts',
    'src/data/terminalOsmLayouts.ts'
  ]) {
    assert.equal(fs.existsSync(path.join(ROOT, deadRel)), false, `Dead legacy file should remain deleted: ${deadRel}`);
  }
  const enSitemap = readRepoFile('public/sitemap-en.xml');
  const frSitemap = readRepoFile('public/sitemap-fr.xml');
  assert.equal(enSitemap.includes('terminal-maps'), false, 'sitemap-en.xml must not list /terminal-maps');
  assert.equal(frSitemap.includes('terminal-maps'), false, 'sitemap-fr.xml must not list /terminal-maps');

  // 3. Zero Lemon Squeezy references across checkout, Terms, and llms.txt; Stripe + CA$/CAD parity
  for (const rel of ['src/pages/TermsPage.tsx', 'src/pages/serverPagesHtml.ts', 'src/i18n/pagesFr.ts', 'public/llms.txt', 'src/lib/stripeCheckout.ts']) {
    const txt = readRepoFile(rel);
    assert.equal(/lemon\s*squeezy/i.test(txt), false, `${rel} must not contain Lemon Squeezy references`);
  }
  assert.ok(readRepoFile('src/lib/stripeCheckout.ts').includes("monthlyEn: 'CA$1.99 / month'"), 'stripeCheckout.ts must show CA$1.99 / month');
  assert.ok(readRepoFile('src/components/SubscriptionModal.tsx').includes('Canadian dollars (CA$ / CAD) via'), 'SubscriptionModal.tsx must clarify CAD Stripe billing');

  // 4. Fixed French elision typo
  assert.ok(readRepoFile('src/i18n/faqFr.ts').includes('Ouvrez l’outil gratuit'), 'faqFr.ts must read "Ouvrez l’outil gratuit"');
  assert.equal(readRepoFile('src/i18n/faqFr.ts').includes('Ouvrez le outil gratuit'), false, 'faqFr.ts must not contain "Ouvrez le outil gratuit"');
});

// 18. Phase 2 Technical SEO Lock: Case-Insensitive Single-Hop Redirects, 274 Title/Desc Bounds, Schema Nodes & Internal Link Hygiene
check('Phase 2 technical SEO (single-hop case-insensitive 301s, 274 unique titles <=65 & descs <=160, schema nodes, mobile viewport, robots, zero non-canonical SSR links)', () => {
  // 1. Single-hop canonical redirects
  assert.equal(resolveSingleHopCanonicalRedirect('/ABOUT'), '/about/');
  assert.equal(resolveSingleHopCanonicalRedirect('/FR'), '/fr/');
  assert.equal(resolveSingleHopCanonicalRedirect('/FR/Pricing'), '/fr/pricing/');
  assert.equal(resolveSingleHopCanonicalRedirect('/Guides'), '/airlines/');
  assert.equal(resolveSingleHopCanonicalRedirect('/plans'), '/pricing/');
  assert.equal(resolveSingleHopCanonicalRedirect('/PLANS/'), '/pricing/');
  assert.equal(resolveSingleHopCanonicalRedirect('/fr/plans'), '/fr/pricing/');
  assert.equal(resolveSingleHopCanonicalRedirect('/checkout'), '/pricing/');
  assert.equal(resolveSingleHopCanonicalRedirect('/fr/checkout', '?tier=GOLD'), '/fr/pricing/?tier=GOLD');
  assert.equal(resolveSingleHopCanonicalRedirect('/Airlines/Air-Canada-Baggage'), '/airlines/air-canada-baggage/');
  assert.equal(
    resolveSingleHopCanonicalRedirect('/AIRLINES/FLAIR-AIRLINES-BAGGAGE-CALCULATOR', '?foo=bar'),
    '/airlines/flair-airlines-baggage-calculator/?foo=bar'
  );
  assert.equal(resolveSingleHopCanonicalRedirect('/airlines/air-canada-baggage/'), null);
  assert.equal(resolveSingleHopCanonicalRedirect('/fr/pricing/'), null);

  const enPricingSsr = getPageHtmlContent('/pricing/', 'en-CA');
  assert.ok(enPricingSsr, 'Missing EN /pricing/ SSR');
  assert.ok(enPricingSsr.bodyHtml.includes('Free (CA$0)'), 'EN /pricing/ SSR must render Free (CA$0)');
  assert.ok(enPricingSsr.bodyHtml.includes('Silver (CA$1.99/mo · CA$19.99/yr)'), 'EN /pricing/ SSR must render Silver CA$1.99');
  assert.ok(enPricingSsr.bodyHtml.includes('Gold (CA$3.99/mo · CA$29.99/yr)'), 'EN /pricing/ SSR must render Gold CA$3.99');
  assert.ok(enPricingSsr.bodyHtml.includes('Platinum (CA$4.99/mo · CA$39.99/yr)'), 'EN /pricing/ SSR must render Platinum CA$4.99');
  assert.equal(/\(CA\d/.test(enPricingSsr.bodyHtml), false, 'EN /pricing/ SSR must never strip $ after CA');

  // 2. Mobile viewport & image dimensions & robots.txt
  const indexHtml = readRepoFile('index.html');
  assert.equal(/user-scalable\s*=\s*no|maximum-scale\s*=\s*1/i.test(indexHtml), false, 'index.html viewport must allow user pinch zoom');

  const robotsTxt = readRepoFile('public/robots.txt');
  assert.ok(robotsTxt.includes('Disallow: /api/'), 'public/robots.txt must disallow /api/');
  assert.ok(robotsTxt.includes('Sitemap: https://gateready.ca/sitemap.xml'), 'public/robots.txt must declare sitemap.xml');

  const showcaseSrc = readRepoFile('src/components/ProductShowcase.tsx');
  assert.ok(showcaseSrc.includes('width={1366}') && showcaseSrc.includes('height={880}'), 'ProductShowcase image must declare explicit intrinsic dimensions');

  // 3. Full 274-route metadata, structured data & internal SSR link audit
  const baseRoutes = [
    '/',
    ...Object.keys(STATIC_PAGES),
    '/airlines/',
    '/baggage-fee-calculator/',
    '/tare-weight/',
    '/entry-requirements/',
    '/requirements/',
    ...AIRLINE_GUIDES.map((g) => g.canonicalPath),
    ...AIRLINE_GUIDES.map((g) => getAirlineCalculatorPath(g))
  ];
  assert.equal(baseRoutes.length, 182, `Expected 182 base routes, got ${baseRoutes.length}`);

  const canonicalUrlPaths = new Set<string>();
  for (const l of ['en-CA', 'fr-CA', 'zh-Hans'] as AppLang[]) {
    for (const r of baseRoutes) {
      canonicalUrlPaths.add(localizePath(r, l));
    }
  }

  for (const lang of ['en-CA', 'fr-CA'] as AppLang[]) {
    const titles = new Set<string>();
    const descs = new Set<string>();
    for (const base of baseRoutes) {
      const loc = localizePath(base, lang);
      const page = getPageHtmlContent(loc, lang);
      assert.ok(page, `Missing SSR content for ${lang} ${loc}`);
      assert.ok(page.meta.path.endsWith('/'), `meta.path missing trailing slash: ${page.meta.path}`);
      assert.ok(page.meta.title.length >= 20 && page.meta.title.length <= 65, `Title length out of bounds (${page.meta.title.length}) on ${loc}: ${page.meta.title}`);
      assert.ok(page.meta.description.length >= 110 && page.meta.description.length <= 160, `Description length out of bounds (${page.meta.description.length}) on ${loc}: ${page.meta.description}`);
      assert.equal(titles.has(page.meta.title), false, `Duplicate ${lang} title on ${loc}: ${page.meta.title}`);
      assert.equal(descs.has(page.meta.description), false, `Duplicate ${lang} description on ${loc}: ${page.meta.description}`);
      titles.add(page.meta.title);
      descs.add(page.meta.description);

      const graph = buildStructuredDataGraph(page.meta, lang);
      const nodes = Array.isArray(graph['@graph']) ? (graph['@graph'] as Array<Record<string, unknown>>) : [];
      const serialized = JSON.stringify(graph);
      assert.equal(/"@type"\s*:\s*"(?:AggregateRating|Review)"/i.test(serialized), false, `Forbidden Review/AggregateRating schema on ${loc}`);
      assert.equal(serialized.includes('terminal-maps'), false, `Legacy terminal-maps URL in JSON-LD on ${loc}`);
      if (base !== '/') {
        assert.ok(nodes.some((n) => n['@type'] === 'BreadcrumbList'), `Missing BreadcrumbList JSON-LD on ${loc}`);
      }
      if (base === '/how-it-works') {
        const howTo = nodes.find((n) => n['@type'] === 'HowTo') as { step?: unknown[] } | undefined;
        assert.equal(howTo?.step?.length, 5, `HowTo schema on ${loc} must have 5 steps`);
      }

      // Check internal SSR hrefs resolve directly to canonical paths with trailing slashes
      for (const m of page.bodyHtml.matchAll(/href="(\/[^"#?]*)"/g)) {
        const href = m[1];
        if (href === '/favicon.ico') continue;
        assert.ok(canonicalUrlPaths.has(href), `Non-canonical or broken SSR href="${href}" inside ${loc}`);
      }
    }
  }

  // 4. Bing scan2 title-length lock (EN homepage + suffix-free calculator titles)
  const enRootPage = getPageHtmlContent('/', 'en-CA');
  assert.equal(enRootPage?.meta.title, 'Pack Smart. Fly Prepared. Avoid Surprise Baggage Fees.');
  const lufthansaEnCalc = getPageHtmlContent('/airlines/lufthansa-baggage-calculator/', 'en-CA');
  const lufthansaFrCalc = getPageHtmlContent('/fr/airlines/lufthansa-baggage-calculator/', 'fr-CA');
  assert.equal(lufthansaEnCalc?.meta.title, 'Lufthansa Group (SWISS / Austrian) Baggage Fee Calculator');
  assert.equal(lufthansaFrCalc?.meta.title, 'Calculateur frais bagages Lufthansa Group (SWISS / Austrian)');
});

// 19. Phase 3 Airline Database Quality, Audit Flags, Oversize Accuracy & Internal Links (75 Active + 1 Archived)
check('Phase 3 airline DB audit (75 active + 1 archived, honest unverified personal-item flags, carrier oversize accuracy, EN/FR contextual links on all 304 guide & calculator pages)', () => {
  assert.equal(AIRLINE_GUIDES.length, 76, 'Database must retain all 76 airline records');
  assert.equal(ACTIVE_AIRLINE_COUNT, 75, 'Active airline count must be 75');
  assert.equal(ARCHIVED_AIRLINE_COUNT, 1, 'Archived airline count must be 1 (Spirit)');

  const extractNums = (s: string | undefined) => (s || '').match(/\d+(?:[.,]\d+)?/g)?.map((n) => n.replace(',', '.')) || [];
  const requiredGuideTools = [
    '/baggage-fee-calculator/',
    '/packing-list-7-day/',
    '/personal-item-checker/',
    '/carry-on-checker/',
    '/tsa-liquids-checker/',
    '/tare-weight/',
    '/cabin-intel/',
    '/pricing/',
    '/airlines/'
  ];

  let unpublishedCount = 0;
  let dynamicUlccCount = 0;

  for (const guide of AIRLINE_GUIDES) {
    const audit = getAirlineAuditProfile(guide);
    if (!audit.hasPublishedPersonalDims) unpublishedCount++;
    if (audit.pricingModel === 'DYNAMIC_ULCC') dynamicUlccCount++;

    // Verify EN vs FR numeric parity across all limits
    const fr = getLocalizedAirlineGuide(guide, 'fr-CA');
    for (const key of ['personalLimit', 'carryOnLimit', 'checkedLimit', 'carryOnWeightLimit', 'checkedWeightLimit'] as const) {
      assert.deepEqual(
        extractNums(fr.limits[key]),
        extractNums(guide.limits[key]),
        `Numeric mismatch EN vs FR on ${guide.id}.${key}`
      );
    }

    // Verify Allegiant & easyJet do NOT display conflicting >62 linear in oversize row
    const enGuide = getPageHtmlContent(guide.canonicalPath, 'en-CA');
    const frGuide = getPageHtmlContent(`/fr${guide.canonicalPath}`, 'fr-CA');
    assert.ok(enGuide && frGuide, `Missing SSR airline guide for ${guide.id}`);

    if (guide.id === 'allegiant') {
      assert.ok(enGuide.bodyHtml.includes('Oversize Bag (&gt;80 linear in)') || enGuide.bodyHtml.includes('Oversize Bag (>80 linear in)'), 'Allegiant EN must show >80 linear in oversize threshold');
      assert.equal(enGuide.bodyHtml.includes('Oversize Bag (>62 linear in)'), false, 'Allegiant EN must not show >62 linear in oversize threshold');
    }
    if (guide.id === 'easyjet') {
      assert.ok(enGuide.bodyHtml.includes('>108 linear in') || enGuide.bodyHtml.includes('&gt;108 linear in'), 'easyJet EN must show >108 linear in oversize threshold');
    }

    // Check contextual tool, checklist, and pricing links + audit banner across all 112 guide pages
    for (const reqPath of requiredGuideTools) {
      assert.ok(enGuide.bodyHtml.includes(`href="${reqPath}"`), `EN airline guide ${guide.id} missing link ${reqPath}`);
      assert.ok(frGuide.bodyHtml.includes(`href="/fr${reqPath}"`), `FR airline guide ${guide.id} missing link /fr${reqPath}`);
    }
    assert.ok(enGuide.bodyHtml.includes(audit.verificationBadgeEn), `EN airline guide ${guide.id} missing verification badge`);
    assert.ok(frGuide.bodyHtml.includes(audit.verificationBadgeFr), `FR airline guide ${guide.id} missing verification badge`);

    // Check calculator pages also include full contextual tool & pricing links
    const calcPath = getAirlineCalculatorPath(guide);
    const enCalc = getPageHtmlContent(calcPath, 'en-CA');
    const frCalc = getPageHtmlContent(`/fr${calcPath}`, 'fr-CA');
    assert.ok(enCalc && frCalc, `Missing calculator SSR for ${guide.id}`);
    for (const calcToolPath of ['/baggage-fee-calculator/', '/carry-on-checker/', '/tsa-liquids-checker/', '/packing-list-7-day/', '/tare-weight/', '/cabin-intel/', '/pricing/']) {
      assert.ok(enCalc.bodyHtml.includes(`href="${calcToolPath}"`), `EN calc ${guide.id} missing link ${calcToolPath}`);
      assert.ok(frCalc.bodyHtml.includes(`href="/fr${calcToolPath}"`), `FR calc ${guide.id} missing link /fr${calcToolPath}`);
    }
  }

  assert.equal(unpublishedCount, 23, 'Expected exactly 23 airlines flagged as unpublished personal-item dimensions');
  assert.equal(dynamicUlccCount, 16, 'Expected 16 ULCC carriers flagged for dynamic fee pricing');

  // Ensure AirlineGuidePage React Secondary Button links to /baggage-fee-calculator/, not self-calculator
  const reactGuideSrc = readRepoFile('src/pages/AirlineGuidePage.tsx');
  assert.ok(reactGuideSrc.includes("href={lPath('/baggage-fee-calculator/')}"), 'AirlineGuidePage must link secondary calculator button to /baggage-fee-calculator/');
  assert.ok(reactGuideSrc.includes('getAirlineAuditProfile(rawGuide)'), 'AirlineGuidePage must use getAirlineAuditProfile');
});

// 20. Phase 4 Complete English & French Language Parity, Canadian Localization, Auth/Stripe FR Errors & Route Switching
check('Phase 4 EN/FR parity (PLAN_DEFINITIONS CAD/FR parity, route switcher round-trip, localized Auth/Stripe/ARIA/tare/dates, zero EN pricing leaks)', () => {
  // 1. Subscription plan pricing, limits & feature counts parity
  for (const tier of ['FREE', 'SILVER', 'GOLD', 'PLATINUM'] as const) {
    const en = PLAN_DEFINITIONS[tier];
    const fr = PLAN_DEFINITIONS_FR[tier];
    assert.equal(fr.name, en.name, `Tier name parity mismatch for ${tier}`);
    assert.equal(fr.monthlyPrice, en.monthlyPrice, `Monthly price mismatch for ${tier}`);
    assert.equal(fr.yearlyPrice, en.yearlyPrice, `Yearly price mismatch for ${tier}`);
    assert.equal(fr.travelersCount, en.travelersCount, `Max travelers mismatch for ${tier}`);
    assert.equal(fr.activeTripsCount, en.activeTripsCount, `Max active trips mismatch for ${tier}`);
    assert.equal(fr.maxBags, en.maxBags, `Max bags mismatch for ${tier}`);
    assert.equal(fr.features.length, en.features.length, `Feature count mismatch for ${tier}`);
    assert.ok(fr.formattedMonthly.includes('$ CA'), `FR formattedMonthly for ${tier} must use "$ CA": ${fr.formattedMonthly}`);
    assert.ok(fr.formattedYearly.includes('$ CA'), `FR formattedYearly for ${tier} must use "$ CA": ${fr.formattedYearly}`);
  }

  // 2. Bilingual route-switching round-trip parity & reciprocal hreflang across all 137 routes
  const baseRoutes = [
    '/',
    ...Object.keys(STATIC_PAGES),
    '/airlines/',
    '/baggage-fee-calculator/',
    '/tare-weight/',
    '/entry-requirements/',
    '/requirements/',
    ...AIRLINE_GUIDES.map((g) => g.canonicalPath),
    ...AIRLINE_GUIDES.map((g) => getAirlineCalculatorPath(g))
  ];
  for (const base of baseRoutes) {
    const enPath = localizePath(base, 'en-CA');
    const frPath = localizePath(base, 'fr-CA');
    assert.equal(localizePath(`${stripLangPrefix(enPath)}?trip=1#summary`, 'fr-CA'), `${frPath}?trip=1#summary`);
    assert.equal(localizePath(`${stripLangPrefix(frPath)}?trip=1#summary`, 'en-CA'), `${enPath}?trip=1#summary`);

    const alts = getAlternateUrls(enPath);
    assert.equal(alts.enUrl, `https://gateready.ca${enPath}`);
    assert.equal(alts.frUrl, `https://gateready.ca${frPath}`);
    assert.equal(alts.xDefaultUrl, alts.enUrl);
  }

  // 3. Static HTML parity checks (social aria-labels, tare decimal commas, FR pricing table & zero leaked $0 / $1.99)
  const frHome = getPageHtmlContent('/fr/', 'fr-CA');
  assert.ok(frHome, 'Missing FR homepage SSR');
  assert.equal(/Free \(\$0\)|Silver \(\$1\.99|Gold \(\$3\.99|Platinum \(\$4\.99|\(\$19\.99\/an\)/.test(frHome.bodyHtml), false, 'FR homepage must not leak US/EN pricing symbols');
  assert.equal(frHome.bodyHtml.includes('GateReady on Facebook'), false, 'FR footer must not contain English Facebook aria-label');
  assert.equal(frHome.bodyHtml.includes('GateReady on Instagram'), false, 'FR footer must not contain English Instagram aria-label');

  const frTare = getPageHtmlContent('/fr/tare-weight/', 'fr-CA');
  assert.ok(frTare, 'Missing FR tare-weight SSR');
  assert.ok(frTare.bodyHtml.includes('1,5 lb (0,7 kg)'), 'FR tare-weight table must use French decimal commas');
  assert.equal(frTare.bodyHtml.includes('1.5 lbs (0.7 kg)'), false, 'FR tare-weight table must not keep English dot decimals');

  // 4. Component/utility source localization assertions
  assert.ok(readRepoFile('src/context/AuthContext.tsx').includes('localizeFirebaseAuthError'), 'AuthContext.tsx must localize Firebase Auth errors');
  assert.ok(
    readRepoFile('src/lib/firebase.ts').includes('getPathLang') || readRepoFile('src/lib/firebase.ts').includes('isFrPath'),
    'firebase.ts must localize validation and reauthentication errors'
  );
  assert.ok(readRepoFile('src/lib/stripeCheckout.ts').includes('localizeStripeError'), 'stripeCheckout.ts must localize Stripe error messages');
  assert.ok(readRepoFile('src/pages/ReturnPage.tsx').includes('fetchCheckoutSessionStatus(sessionId, lang)'), 'ReturnPage.tsx must pass lang to fetchCheckoutSessionStatus');
  const dpSrc = readRepoFile('src/components/DatePickerInput.tsx');
  assert.ok(dpSrc.includes('normalizedPlaceholder') && dpSrc.includes("'AAAA-MM-JJ'") && dpSrc.includes("'YYYY-MM-DD'"), 'DatePickerInput.tsx must normalize date placeholders by language');
  assert.ok(readRepoFile('src/pages/AirlineFeeCalculatorPage.tsx').includes("isFr ? 'Fil d’Ariane' : 'Breadcrumb'"), 'AirlineFeeCalculatorPage.tsx must localize Breadcrumb aria-label');
  assert.ok(
    readRepoFile('src/components/AirlineSearchInput.tsx').includes("pick('Flag', 'Drapeau', '国旗')") ||
      readRepoFile('src/components/AirlineSearchInput.tsx').includes("isFr ? 'Drapeau' : 'Flag'"),
    'AirlineSearchInput.tsx must localize flag aria-label'
  );
  assert.ok(
    readRepoFile('src/components/CarrierSearchInput.tsx').includes("pick('Flag', 'Drapeau', '国旗')") ||
      readRepoFile('src/components/CarrierSearchInput.tsx').includes("isFr ? 'Drapeau' : 'Flag'"),
    'CarrierSearchInput.tsx must localize flag aria-label'
  );
  assert.ok(readRepoFile('src/components/NotificationsModal.tsx').includes('Échec temporaire de l’envoi du courriel'), 'NotificationsModal.tsx must guard against raw English failure strings');
  assert.ok(readRepoFile('src/components/PrintPackingListModal.tsx').includes('1,99 $ CA/MOIS'), 'PrintPackingListModal.tsx must use CAD watermark formatting');
  assert.ok(
    readRepoFile('src/components/LuggageQrTagModal.tsx').includes("isFr ? 'nom@exemple.com'") &&
      readRepoFile('src/components/LuggageQrTagModal.tsx').includes("'name@example.com'"),
    'LuggageQrTagModal.tsx must localize email placeholder'
  );

  // 5. No remaining en-US locale formatting across src/
  const srcFiles = listAllSourceFiles('src', ['.ts', '.tsx']);
  for (const rel of srcFiles) {
    const content = readRepoFile(rel);
    assert.equal(content.includes("'en-US'"), false, `${rel} must use 'en-CA' instead of 'en-US'`);
  }
});

// 21. Phase 5 Customer Acquisition, Conversion, Onboarding & Privacy-Safe Funnel Analytics
check('Phase 5 conversion optimization (all 10 funnel events, PII scrubbing, null-safe observed rates, non-intrusive `/` homepage, always-visible plans, yearly PricingPage default, Stripe CAD flow)', () => {
  // 1. All 10 required conversion funnel events
  const requiredEvents = [
    'homepage_view',
    'sample_demo_started',
    'registration_started',
    'registration_completed',
    'first_trip_created',
    'pricing_page_viewed',
    'trial_started',
    'subscription_started',
    'payment_succeeded',
    'subscription_cancelled'
  ] as const;
  for (const evt of requiredEvents) {
    assert.ok((FUNNEL_EVENT_NAMES as readonly string[]).includes(evt), `FUNNEL_EVENT_NAMES missing ${evt}`);
  }

  // 2. Privacy & PII scrubbing
  const sanitized = sanitizeAnalyticsParams({
    email: 'traveler@example.com',
    customer_email: 'buyer@example.com',
    password: 'secret-password',
    passport_number: 'AB123456',
    card_number: '4242424242424242',
    phone: '555-123-4567',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signature',
    uid: 'firebase-uid-123',
    note: 'reach me at leaky@example.com',
    tier: 'GOLD',
    billing_cycle: 'yearly',
    currency: 'CAD',
    lang: 'fr-CA',
    duration_days: 7
  });
  for (const forbidden of ['email', 'customer_email', 'password', 'passport_number', 'card_number', 'phone', 'token', 'uid', 'note']) {
    assert.equal(forbidden in sanitized, false, `sanitizeAnalyticsParams leaked sensitive key/value: ${forbidden}`);
  }
  assert.equal(sanitized.tier, 'GOLD');
  assert.equal(sanitized.billing_cycle, 'yearly');
  assert.equal(sanitized.currency, 'CAD');
  assert.equal(sanitized.lang, 'fr-CA');
  assert.equal(sanitized.duration_days, 7);

  // 3. Observed conversion report (zero fabricated numbers on empty data; accurate rates on real data)
  const emptyReport = computeConversionFunnelReport();
  assert.equal(emptyReport.totalRecordedEvents, 0);
  for (const metric of Object.values(emptyReport.metrics)) {
    assert.equal(metric.ratePct, null, 'Empty funnel metric ratePct must be null, never fabricated');
    assert.equal(metric.status, 'insufficient_data');
  }

  const measuredReport = computeConversionFunnelReport({
    homepage_view: 200,
    sample_demo_started: 60,
    registration_started: 30,
    registration_completed: 20,
    first_trip_created: 16,
    pricing_page_viewed: 25,
    trial_started: 12,
    subscription_started: 6,
    payment_succeeded: 3,
    subscription_cancelled: 1
  });
  assert.equal(measuredReport.metrics.visitorToRegistrationRate.ratePct, 10);
  assert.equal(measuredReport.metrics.registrationToTripRate.ratePct, 80);
  assert.equal(measuredReport.metrics.freeToPaidRate.ratePct, 15);
  assert.equal(measuredReport.metrics.trialToPaidRate.ratePct, 25);
  assert.equal(measuredReport.metrics.cancellationRate.ratePct, 33.33);

  // 4. Analytics gating, deduplication & funnel wiring
  const analyticsSrc = readRepoFile('src/utils/analytics.ts');
  assert.ok(analyticsSrc.includes('hasAnalyticsConsent()'), 'analytics.ts must enforce hasAnalyticsConsent()');
  assert.ok(analyticsSrc.includes('trackEventOnce'), 'analytics.ts must export trackEventOnce deduplication helper');

  const appSrc = readRepoFile('src/App.tsx');
  assert.ok(appSrc.includes("base === '/dashboard/' && !isOnboardingCompleted()"), 'App.tsx must not auto-launch OnboardingModal on homepage /');
  assert.ok(appSrc.includes("getCanonicalBasePath(window.location.pathname) === '/'"), 'App.tsx must fire homepage_view only on /');
  assert.ok(appSrc.includes("trackEventOnce('sample_demo_started'"), 'App.tsx must track sample_demo_started');

  const heroSrc = readRepoFile('src/components/LandingHero.tsx');
  assert.ok(heroSrc.includes('Free Forever (CA$0)') && heroSrc.includes('Gratuit pour toujours (0 $ CA)'), 'LandingHero.tsx must summarize Free Forever tier EN+FR');
  assert.ok(heroSrc.includes('Try interactive sample trip') && heroSrc.includes('Essayer le voyage exemple'), 'LandingHero.tsx must prominently surface interactive sample trip EN+FR');

  const enHome = getPageHtmlContent('/', 'en-CA');
  const frHome = getPageHtmlContent('/fr/', 'fr-CA');
  assert.ok(enHome?.bodyHtml.includes('href="/demo/"'), 'EN SSR homepage must link directly to /demo/');
  assert.ok(frHome?.bodyHtml.includes('href="/fr/demo/"'), 'FR SSR homepage must link directly to /fr/demo/');

  const accSyncSrc = readRepoFile('src/components/AccountSyncModal.tsx');
  assert.ok(accSyncSrc.includes("trackAccountCreated('github'"), 'AccountSyncModal must track GitHub registrations');
  assert.ok(accSyncSrc.includes("trackEvent('registration_started'"), 'AccountSyncModal must track registration_started');
  assert.ok(accSyncSrc.includes("trackEvent('registration_completed'"), 'AccountSyncModal must track registration_completed');

  const subModalSrc = readRepoFile('src/components/SubscriptionModal.tsx');
  assert.ok(subModalSrc.includes('setShowPlansGrid(true);'), 'SubscriptionModal must always render 4-tier comparison grid');
  assert.ok(subModalSrc.includes("everything in silver|tout ce qui est dans silver"), 'SubscriptionModal must deduplicate trailing Everything in Silver feature row');

  const pricingSrc = readRepoFile('src/pages/PricingPage.tsx');
  assert.ok(pricingSrc.includes("useState<'monthly' | 'yearly'>('yearly')"), 'PricingPage.tsx must default billingCycle to yearly');
  assert.ok(pricingSrc.includes("trackEventOnce('pricing_page_viewed'"), 'PricingPage.tsx must deduplicate pricing_page_viewed');

  const baggageSrc = readRepoFile('src/components/BaggageScreen.tsx');
  assert.ok(baggageSrc.includes('Silver (CA$1.99/mo or CA$19.99/yr)') && baggageSrc.includes('Silver (1,99 $ CA/mois ou 19,99 $ CA/an)'), 'BaggageScreen.tsx must include explicit CA$ currency prefix on Silver prompt');

  const subCtxSrc = readRepoFile('src/context/SubscriptionContext.tsx');
  assert.ok(subCtxSrc.includes("trackEventOnce(\n            'trial_started'") || subCtxSrc.includes("'trial_started'"), 'SubscriptionContext must emit trial_started when initializing 7-day trial');
  assert.ok(subCtxSrc.includes("'subscription_cancelled'"), 'SubscriptionContext must emit subscription_cancelled on cancellation/revocation');

  const returnSrc = readRepoFile('src/pages/ReturnPage.tsx');
  assert.ok(returnSrc.includes("'payment_succeeded'") && returnSrc.includes("currency: 'CAD'"), 'ReturnPage must emit payment_succeeded in CAD without PII');
});

check('Dec 12 alerts bell wording, past-window display status & changelog parity', () => {
  const nowMs = Date.parse('2026-12-12T12:00:00.000Z');
  const makeAlert = (overrides: Partial<ScheduledDepartureAlert>): ScheduledDepartureAlert => ({
    markKey: 't1::2026-12-30::14_DAYS',
    tripId: 't1',
    tripName: 'Montreal Winter Trip',
    destination: 'Montreal',
    departureIso: '2026-12-30T14:00:00.000Z',
    trigger: '14_DAYS',
    scheduledAtIso: '2026-12-16T14:00:00.000Z',
    channel: 'EMAIL',
    status: 'SCHEDULED',
    ...overrides
  });

  // 1. Scheduled email alerts present -> header counts them and never claims "All caught up"
  const activeAlerts = [
    makeAlert({ trigger: '14_DAYS', scheduledAtIso: '2026-12-16T14:00:00.000Z', status: 'SCHEDULED' }),
    makeAlert({ trigger: '7_DAYS', scheduledAtIso: '2026-12-23T14:00:00.000Z', status: 'SCHEDULED' }),
    makeAlert({ trigger: '3_DAYS', scheduledAtIso: '2026-12-27T14:00:00.000Z', status: 'SCHEDULED' }),
    makeAlert({ trigger: '24_HOURS', scheduledAtIso: '2026-12-29T14:00:00.000Z', status: 'SCHEDULED' })
  ];
  const enScheduledHeader = getRemindersHeaderStatus({
    isFr: false,
    unreadCount: 0,
    notificationsCount: 0,
    scheduledAlerts: activeAlerts
  });
  assert.ok(enScheduledHeader.includes('4 scheduled email alerts'), `Expected count in EN header, got: ${enScheduledHeader}`);
  assert.ok(!enScheduledHeader.includes('All caught up'), 'EN header must not claim All caught up when scheduled alerts exist');

  const frScheduledHeader = getRemindersHeaderStatus({
    isFr: true,
    unreadCount: 0,
    notificationsCount: 0,
    scheduledAlerts: activeAlerts
  });
  assert.ok(frScheduledHeader.includes('4 alertes courriel planifiées'), `Expected count in FR header, got: ${frScheduledHeader}`);
  assert.ok(!frScheduledHeader.includes('à jour'), 'FR header must not claim à jour when scheduled alerts exist');

  // 2. Empty in-app + empty scheduled -> "All caught up" wording allowed
  const enEmptyHeader = getRemindersHeaderStatus({
    isFr: false,
    unreadCount: 0,
    notificationsCount: 0,
    scheduledAlerts: []
  });
  assert.equal(enEmptyHeader, 'All caught up on departure reminders');
  const frEmptyHeader = getRemindersHeaderStatus({
    isFr: true,
    unreadCount: 0,
    notificationsCount: 0,
    scheduledAlerts: []
  });
  assert.equal(frEmptyHeader, 'Tous vos rappels de départ sont à jour');

  // 3. Signed-out state with upcoming NO_EMAIL alerts -> sign-in required clarity without claiming empty
  const signedOutAlerts = [makeAlert({ status: 'NO_EMAIL', scheduledAtIso: '2026-12-16T14:00:00.000Z' })];
  const enSignedOutHeader = getRemindersHeaderStatus({
    isFr: false,
    unreadCount: 0,
    notificationsCount: 0,
    scheduledAlerts: signedOutAlerts
  });
  assert.ok(enSignedOutHeader.toLowerCase().includes('sign in'), `Expected sign-in prompt in EN signed-out header, got: ${enSignedOutHeader}`);
  assert.ok(!enSignedOutHeader.includes('All caught up'));
  const frSignedOutHeader = getRemindersHeaderStatus({
    isFr: true,
    unreadCount: 0,
    notificationsCount: 0,
    scheduledAlerts: signedOutAlerts
  });
  assert.ok(frSignedOutHeader.toLowerCase().includes('connectez-vous'), `Expected sign-in prompt in FR signed-out header, got: ${frSignedOutHeader}`);

  // 4. Past-due alerts resolve to MISSED ("Past window"), never SCHEDULED or NO_EMAIL
  assert.equal(
    resolveNotificationDisplayStatus(
      makeAlert({ status: 'SCHEDULED', scheduledAtIso: '2026-12-12T10:00:00.000Z', departureIso: '2026-12-26T10:00:00.000Z' }),
      nowMs
    ),
    'MISSED'
  );
  assert.equal(
    resolveNotificationDisplayStatus(
      makeAlert({ status: 'NO_EMAIL', scheduledAtIso: '2026-12-10T10:00:00.000Z', departureIso: '2026-12-11T10:00:00.000Z' }),
      nowMs
    ),
    'MISSED'
  );
  assert.equal(
    resolveNotificationDisplayStatus(
      makeAlert({ status: 'SCHEDULED', scheduledAtIso: '2026-12-16T10:00:00.000Z', departureIso: '2026-12-30T10:00:00.000Z' }),
      nowMs
    ),
    'SCHEDULED'
  );
  assert.equal(
    resolveNotificationDisplayStatus(
      makeAlert({ status: 'SENT', scheduledAtIso: '2026-12-01T10:00:00.000Z', sentAt: '2026-12-01T10:02:00.000Z' }),
      nowMs
    ),
    'SENT'
  );

  // 5. NotificationsModal empty-state guard & Dec 12 changelog parity
  const modalSrc = readRepoFile('src/components/NotificationsModal.tsx');
  assert.ok(modalSrc.includes('{!hasAnyListItems && ('), 'NotificationsModal must guard No active departure reminders behind !hasAnyListItems');
  assert.ok(modalSrc.includes("'Past window'") && modalSrc.includes("'Fenêtre passée'"), 'NotificationsModal must localize past-window badge EN+FR');

  const changelogSrc = readRepoFile('src/pages/ChangelogPage.tsx');
  assert.ok(changelogSrc.includes('December 12, 2026') && changelogSrc.includes('12 décembre 2026'), 'ChangelogPage must include Dec 12 EN+FR entries');

  const enChangelogHtml = getPageHtmlContent('/changelog/', 'en-CA');
  const frChangelogHtml = getPageHtmlContent('/fr/changelog/', 'fr-CA');
  assert.ok(enChangelogHtml?.bodyHtml.includes('December 12, 2026'), 'SSR EN changelog must include Dec 12 entry');
  assert.ok(frChangelogHtml?.bodyHtml.includes('12 décembre 2026'), 'SSR FR changelog must include Dec 12 entry');
});

check('Dec 12 JetKit gap planning-layer features (outfit ladder, /outfit-calculator/, personal items, revocable share links, changelog)', () => {
  // 1. Outfit-count ladder tiers, laundry reduction & daily rotation sync
  const shortStay = computeOutfitLadder({ nights: 2, hasLaundry: false, tripType: 'casual' });
  assert.equal(shortStay.tier, '3-2-1');
  assert.equal(shortStay.counts.tops, 3);
  assert.equal(shortStay.counts.bottoms, 2);
  assert.equal(shortStay.counts.layers, 1);

  const midStay = computeOutfitLadder({ nights: 4, hasLaundry: false, tripType: 'casual' });
  assert.equal(midStay.tier, '3-3-3');
  assert.equal(midStay.counts.tops, 3);
  assert.equal(midStay.counts.bottoms, 3);
  assert.equal(midStay.counts.layers, 3);

  const midStayLaundry = computeOutfitLadder({ nights: 4, hasLaundry: true, tripType: 'casual' });
  assert.equal(midStayLaundry.tier, '3-3-3');
  assert.ok(midStayLaundry.laundrySavedPieces > 0, 'Laundry access must reduce garment count');
  assert.ok(midStayLaundry.counts.tops < midStay.counts.tops, 'Laundry access must reduce tops count');
  assert.ok(midStayLaundry.getLaundryExplanation('en-CA').toLowerCase().includes('laundry'));
  assert.ok(midStayLaundry.getLaundryExplanation('fr-CA').toLowerCase().includes('lessive'));

  const longStay = computeOutfitLadder({ nights: 7, hasLaundry: false, tripType: 'casual' });
  assert.equal(longStay.tier, '5-4-3-2-1');
  assert.equal(longStay.counts.tops, 5);
  assert.equal(longStay.counts.bottoms, 4);

  const defaultDays = createDefaultRotationDays(4, midStay.counts);
  assert.equal(defaultDays.length, 5, '4-night trip generates 5 travel days in rotation');
  const collapsedDays = defaultDays.map((d) => ({ ...d, topId: 'top-1', bottomId: 'bottom-1', layerId: null }));
  const updatedCounts = computeRotationCounts(collapsedDays, midStay.counts);
  assert.equal(updatedCounts.tops, 1);
  assert.equal(updatedCounts.bottoms, 1);
  assert.equal(updatedCounts.layers, 0);
  const bagEntries = buildCapsuleBagEntries(updatedCounts, 'en-CA');
  assert.equal(bagEntries[0]?.quantity, 1, 'Capsule bag entries must reflect rotation counts');

  // 2. Public /outfit-calculator/ (EN + FR) SEO, SSR, FAQPage JSON-LD & internal links
  const enCalcPage = getPageHtmlContent('/outfit-calculator/', 'en-CA');
  const frCalcPage = getPageHtmlContent('/fr/outfit-calculator/', 'fr-CA');
  assert.ok(enCalcPage && frCalcPage, 'Missing /outfit-calculator/ EN or FR SSR');
  assert.ok(enCalcPage.meta.title.length <= 65 && frCalcPage.meta.title.length <= 65, 'Outfit calculator titles must stay <= 65 chars');
  assert.ok(enCalcPage.bodyHtml.includes('3-3-3') && frCalcPage.bodyHtml.includes('3-3-3'), 'Outfit calculator direct answer must reference 3-3-3 tier');
  const enCalcGraph = buildStructuredDataGraph(enCalcPage.meta, 'en-CA');
  const enCalcTypes = ((enCalcGraph['@graph'] || []) as Array<{ '@type'?: string }>).map((n) => n['@type']);
  assert.ok(enCalcTypes.includes('FAQPage') && enCalcTypes.includes('WebApplication'), 'Outfit calculator must emit FAQPage & WebApplication JSON-LD');

  assert.ok(readRepoFile('public/sitemap-en.xml').includes('https://gateready.ca/outfit-calculator/'));
  assert.ok(readRepoFile('public/sitemap-fr.xml').includes('https://gateready.ca/fr/outfit-calculator/'));
  assert.ok(readRepoFile('public/llms.txt').includes('https://gateready.ca/outfit-calculator/'));
  assert.ok(readRepoFile('src/components/LandingHero.tsx').includes("'/outfit-calculator/'"));
  assert.ok(readRepoFile('src/data/faqData.ts').includes('/outfit-calculator/'));
  assert.ok(readRepoFile('src/i18n/faqFr.ts').includes('/fr/outfit-calculator/'));

  // 3. Personal item custom weight accuracy & honest manual wording
  const bagWithCustomItem: Bag = {
    id: 'b-custom',
    type: 'CARRY_ON',
    label: 'Carry-On Roller',
    material: 'FABRIC',
    emptyBagWeightLbs: 5.5,
    items: [
      {
        id: 'i-1',
        name: 'Mirrorless Camera Kit',
        quantity: 1,
        location: 'Main',
        isPacked: false,
        customWeightLbs: 3.4,
        personalItemId: 'pi-camera'
      }
    ]
  };
  const breakdownLbs = getBagWeightBreakdown(bagWithCustomItem, 'LBS', 'en-CA');
  assert.equal(breakdownLbs.contents, 3.4);
  assert.equal(breakdownLbs.total, 8.9);
  const personalModalSrc = readRepoFile('src/components/PersonalItemsModal.tsx');
  assert.ok(personalModalSrc.includes('manual entry') && personalModalSrc.includes('no camera or AI scanning'));

  // 4. Read-only share link sanitizer, zero PII leak, all-tier availability & Firestore rules
  const token = generateShareToken();
  assert.equal(isValidShareTokenFormat(token), true);
  assert.equal(isValidShareTokenFormat('bad'), false);
  const leakyTrip = {
    id: 'trip-share-1',
    name: 'Paris Spring',
    travelType: 'PLANE',
    companyName: 'Air Canada',
    destinationCity: 'Paris',
    departureDate: '2026-05-01',
    memberUids: ['uid-owner', 'uid-companion'],
    luggageTags: [{ email: 'secret@example.com', phone: '555-9999' }],
    passportExpiryDate: '2030-01-01',
    travelDocuments: [{ id: 'doc1', title: 'Passport', number: 'P999999' }],
    bags: [bagWithCustomItem]
  } as unknown as Trip;
  const sanitizedSnapshot = buildSharedPackingListPayload(token, 'uid-owner', leakyTrip);
  const snapJson = JSON.stringify(sanitizedSnapshot);
  assert.equal(snapJson.includes('secret@example.com'), false, 'Share snapshot must omit owner/tag email');
  assert.equal(snapJson.includes('555-9999'), false, 'Share snapshot must omit tag phone');
  assert.equal(snapJson.includes('P999999'), false, 'Share snapshot must omit travel documents');
  assert.equal(snapJson.includes('uid-companion'), false, 'Share snapshot must omit memberUids');
  assert.equal(sanitizedSnapshot.bags[0]?.items[0]?.name, 'Mirrorless Camera Kit');

  const rulesSrc = readRepoFile('firestore.rules');
  assert.ok(rulesSrc.includes('match /shared_packing_lists/{shareToken}'), 'firestore.rules must cover shared_packing_lists');
  assert.ok(rulesSrc.includes('match /personal_items/{itemId}'), 'firestore.rules must cover users personal_items');
  assert.ok(readRepoFile('src/components/SharePackingListModal.tsx').includes('createOrRegenerateShareLink'));

  // 5. Dec 12 changelog includes both JetKit planning features and alerts bell fix
  const enChangelogHtml = getPageHtmlContent('/changelog/', 'en-CA');
  const frChangelogHtml = getPageHtmlContent('/fr/changelog/', 'fr-CA');
  assert.ok(enChangelogHtml?.bodyHtml.includes('Outfit-Count Ladder') && enChangelogHtml?.bodyHtml.includes('/outfit-calculator/'));
  assert.ok(frChangelogHtml?.bodyHtml.includes('/fr/outfit-calculator/') && frChangelogHtml?.bodyHtml.includes('Mes articles'));
});

// 25. Final Production Polish: CA$ / $ CA Pricing Clarity, Airline Count Wording, Redirects & CAD JSON-LD
check('Final production polish (CA$ EN / $ CA FR pricing clarity, 55+1 airline wording, legacy redirects & CAD JSON-LD)', () => {
  // 1. Authoritative PLAN_DEFINITIONS (EN) and PLAN_DEFINITIONS_FR (FR)
  assert.equal(PLAN_DEFINITIONS.FREE.formattedMonthly, 'CA$0');
  assert.equal(PLAN_DEFINITIONS.FREE.formattedYearly, 'CA$0');
  assert.equal(PLAN_DEFINITIONS.SILVER.formattedMonthly, 'CA$1.99');
  assert.equal(PLAN_DEFINITIONS.SILVER.formattedYearly, 'CA$19.99');
  assert.equal(PLAN_DEFINITIONS.GOLD.formattedMonthly, 'CA$3.99');
  assert.equal(PLAN_DEFINITIONS.GOLD.formattedYearly, 'CA$29.99');
  assert.equal(PLAN_DEFINITIONS.PLATINUM.formattedMonthly, 'CA$4.99');
  assert.equal(PLAN_DEFINITIONS.PLATINUM.formattedYearly, 'CA$39.99');
  assert.ok(FEE_MATH_STATEMENT.includes('CA$19.99/year'));

  assert.equal(PLAN_DEFINITIONS_FR.FREE.formattedMonthly, '0 $ CA');
  assert.equal(PLAN_DEFINITIONS_FR.SILVER.formattedMonthly, '1,99 $ CA');
  assert.equal(PLAN_DEFINITIONS_FR.SILVER.formattedYearly, '19,99 $ CA');
  assert.equal(PLAN_DEFINITIONS_FR.GOLD.formattedMonthly, '3,99 $ CA');
  assert.equal(PLAN_DEFINITIONS_FR.GOLD.formattedYearly, '29,99 $ CA');
  assert.equal(PLAN_DEFINITIONS_FR.PLATINUM.formattedMonthly, '4,99 $ CA');
  assert.equal(PLAN_DEFINITIONS_FR.PLATINUM.formattedYearly, '39,99 $ CA');
  assert.ok(FEE_MATH_STATEMENT_FR.includes('19,99 $ CA/an'));

  // 2. SSR EN pages (/, /pricing/, /terms/, /faq/) must use CA$ cleanly with zero CA$CA$ or missing-$ CA1.99
  for (const route of ['/', '/pricing/', '/terms/', '/faq/']) {
    const html = getPageHtmlContent(route, 'en-CA');
    assert.ok(html, `Missing EN SSR HTML for ${route}`);
    assert.equal(html.bodyHtml.includes('CA$CA$'), false, `${route} contains duplicated CA$CA$`);
    assert.equal(/\bCA\d/.test(html.bodyHtml), false, `${route} contains malformed CA<digit> pricing`);
    const text = html.bodyHtml.replace(/<[^>]+>/g, ' ');
    assert.equal(
      /(?<!CA)\$(?:1\.99|19\.99|3\.99|29\.99|4\.99|39\.99)\b/.test(text),
      false,
      `${route} contains bare EN subscription price without CA$`
    );
  }
  const enPricing = getPageHtmlContent('/pricing/', 'en-CA')!;
  const enHome = getPageHtmlContent('/', 'en-CA')!;
  for (const expectedPrice of ['CA$0', 'CA$1.99', 'CA$19.99', 'CA$3.99', 'CA$29.99', 'CA$4.99', 'CA$39.99']) {
    assert.ok(enPricing.bodyHtml.includes(expectedPrice), `/pricing/ missing ${expectedPrice}`);
    assert.ok(enHome.bodyHtml.includes(expectedPrice), `/ missing ${expectedPrice}`);
  }

  // 3. SSR FR pages (/fr/, /fr/pricing/, /fr/terms/, /fr/faq/) must use $ CA cleanly
  for (const route of ['/fr/', '/fr/pricing/', '/fr/terms/', '/fr/faq/']) {
    const html = getPageHtmlContent(route, 'fr-CA');
    assert.ok(html, `Missing FR SSR HTML for ${route}`);
    const text = html.bodyHtml.replace(/<[^>]+>/g, ' ');
    assert.equal(
      /(?:1,99|19,99|3,99|29,99|4,99|39,99) \$(?!\s*CA)/.test(text),
      false,
      `${route} contains FR subscription price without $ CA`
    );
  }
  const frPricing = getPageHtmlContent('/fr/pricing/', 'fr-CA')!;
  const frHome = getPageHtmlContent('/fr/', 'fr-CA')!;
  for (const expectedFrPrice of ['0 $ CA', '1,99 $ CA', '19,99 $ CA', '3,99 $ CA', '29,99 $ CA', '4,99 $ CA', '39,99 $ CA']) {
    assert.ok(frPricing.bodyHtml.includes(expectedFrPrice), `/fr/pricing/ missing ${expectedFrPrice}`);
    assert.ok(frHome.bodyHtml.includes(expectedFrPrice), `/fr/ missing ${expectedFrPrice}`);
  }

  // 4. Key EN/FR TSX pricing & referral components must not emit bare subscription prices
  const pricingUiFiles = [
    'src/components/Header.tsx',
    'src/components/TravelDashboard.tsx',
    'src/components/BaggageScreen.tsx',
    'src/components/WalkthroughVideoModal.tsx',
    'src/components/ReferralModal.tsx',
    'src/components/AccountSyncModal.tsx',
    'src/components/SubscriptionModal.tsx',
    'src/pages/PricingPage.tsx',
    'src/pages/TermsPage.tsx',
    'src/App.tsx'
  ];
  for (const filePath of pricingUiFiles) {
    const src = readRepoFile(filePath);
    assert.equal(
      /(?<!CA)\$(?:1\.99|19\.99|3\.99|29\.99|4\.99|39\.99)\b/.test(src),
      false,
      `${filePath} still contains bare subscription/referral price without CA$`
    );
    assert.equal(
      /(?:1,99|19,99|3,99|29,99|4,99|39,99) \$(?!\s*CA)/.test(src),
      false,
      `${filePath} still contains FR subscription/referral price without $ CA`
    );
  }

  // 5. Airline count wording consistency (75 active + 1 archived, zero misleading active "56 airlines" / "76 airlines")
  assert.equal(ACTIVE_AIRLINE_COUNT, 75);
  assert.equal(ARCHIVED_AIRLINE_COUNT, 1);
  for (const filePath of [
    'public/llms.txt',
    'src/pages/PersonalItemCheckerPage.tsx',
    'src/pages/serverGuidesHtml.ts',
    'src/pages/AirlineGuidePage.tsx',
    'src/pages/pageMetadata.ts',
    'src/i18n/pagesFr.ts'
  ]) {
    const src = readRepoFile(filePath);
    assert.equal(
      /across 56 airlines\b|Across All 56 Airlines|Personal Item Size Checker \(56 Airlines\)|Comparez 56 compagnies/i.test(src),
      false,
      `${filePath} still implies 56 active airlines`
    );
  }

  // 6. Legacy /plans & /checkout redirects (single-hop + query preservation)
  const expectedRedirects: Array<[string, string | undefined, string]> = [
    ['/plans', undefined, '/pricing/'],
    ['/plans/', undefined, '/pricing/'],
    ['/PLANS/', undefined, '/pricing/'],
    ['/checkout', undefined, '/pricing/'],
    ['/checkout/', undefined, '/pricing/'],
    ['/checkout', '?tier=GOLD', '/pricing/?tier=GOLD'],
    ['/fr/plans', undefined, '/fr/pricing/'],
    ['/fr/plans/', undefined, '/fr/pricing/'],
    ['/fr/checkout', undefined, '/fr/pricing/'],
    ['/fr/checkout/', undefined, '/fr/pricing/']
  ];
  for (const [pathname, search, to] of expectedRedirects) {
    assert.equal(resolveSingleHopCanonicalRedirect(pathname, search), to, `Redirect mismatch for ${pathname}${search || ''}`);
  }
  const redirectsFile = readRepoFile('public/_redirects');
  assert.ok(redirectsFile.includes('/plans /pricing/ 301'));
  assert.ok(redirectsFile.includes('/checkout /pricing/ 301'));
  assert.ok(redirectsFile.includes('/fr/plans /fr/pricing/ 301'));
  assert.ok(redirectsFile.includes('/fr/checkout /fr/pricing/ 301'));

  // 7. Structured data JSON-LD offers are CAD only (zero USD)
  for (const [pathKey, lang] of [
    ['/', 'en-CA'],
    ['/pricing', 'en-CA'],
    ['/pricing', 'fr-CA']
  ] as const) {
    const graph = buildStructuredDataGraph(STATIC_PAGES[pathKey] || {
      path: '/',
      title: 'GateReady',
      description: 'GateReady',
      keywords: '',
      heading: '',
      subheading: ''
    }, lang);
    const json = JSON.stringify(graph);
    assert.equal(json.includes('"USD"'), false, `JSON-LD for ${lang} ${pathKey} must not emit USD`);
    if (pathKey === '/pricing') {
      assert.ok(json.includes('"priceCurrency":"CAD"'), `JSON-LD for ${lang} /pricing must declare CAD`);
    }
  }
});

// 17. Outfit Ladder Layer 3 Rotation Parity, Site-Wide Litre Volume Model, YYZ->LHR Sample Trip, Share/Alerts & Flair Polish
check('Layer 3 rotation parity, volume model (L) + rebalance headroom, YYZ->LHR demo, Share/Alerts, Flair & Dec 13 changelog', () => {
  // A. Outfit ladder Layer 3 rotation & public/in-app parity across 2, 4, 5, and 7 nights
  for (const nights of [2, 4, 5, 7]) {
    const res = computeOutfitLadder({ nights, hasLaundry: false, tripType: 'casual' });
    const rotation = createDefaultRotationDays(nights, res.counts);
    const derived = computeRotationCounts(rotation, res.counts);
    assert.deepEqual(derived, res.counts, `Rotation derived counts must match ladder counts at ${nights} nights`);
    assert.equal(estimateOutfitCountsWeightLbs(derived), estimateOutfitCountsWeightLbs(res.counts));
    assert.equal(estimateOutfitCountsVolumeLiters(derived), estimateOutfitCountsVolumeLiters(res.counts));
  }
  const sevenNight = computeOutfitLadder({ nights: 7, hasLaundry: false, tripType: 'casual' });
  assert.equal(sevenNight.tier, '5-4-3-2-1');
  assert.equal(sevenNight.combinationsCount, 60, '5 tops x 4 bottoms x 3 layers must equal 60 combinations');
  const sevenPackSummary = computeOutfitTravelDayPackSummary(sevenNight.counts);
  assert.equal(sevenPackSummary.totalVolumeL, 30.4);
  assert.equal(sevenPackSummary.wornVolumeL, 7.5);
  assert.equal(sevenPackSummary.packedVolumeL, 22.9);

  // Check SSR /outfit-calculator/ & /fr/outfit-calculator/ emit 60 combinations
  const outfitCalcEn = getPageHtmlContent('/outfit-calculator', 'en-CA');
  const outfitCalcFr = getPageHtmlContent('/outfit-calculator', 'fr-CA');
  assert.ok(outfitCalcEn?.bodyHtml.includes('60'), 'SSR EN /outfit-calculator/ must render 60 combinations');
  assert.ok(outfitCalcFr?.bodyHtml.includes('60'), 'SSR FR /outfit-calculator/ must render 60 combinations');

  // Check SSR /packing-list-7-day/ & /fr/packing-list-7-day/ emit 30.4 L / 7.5 L / 22.9 L clothing packed (& 24.9 L with kit)
  const capsule7En = getPageHtmlContent('/packing-list-7-day', 'en-CA');
  const capsule7Fr = getPageHtmlContent('/packing-list-7-day', 'fr-CA');
  assert.ok(
    capsule7En?.bodyHtml.includes('30.4') &&
      capsule7En.bodyHtml.includes('7.5') &&
      capsule7En.bodyHtml.includes('22.9') &&
      capsule7En.bodyHtml.includes('24.9'),
    'SSR EN /packing-list-7-day/ must show 30.4 L total, 7.5 L worn, 22.9 L clothing packed, and 24.9 L with 2 L kit'
  );
  assert.ok(
    capsule7Fr?.bodyHtml.includes('30,4') &&
      capsule7Fr.bodyHtml.includes('7,5') &&
      capsule7Fr.bodyHtml.includes('22,9') &&
      capsule7Fr.bodyHtml.includes('24,9'),
    'SSR FR /packing-list-7-day/ must show 30,4 L total, 7,5 L worn, 22,9 L clothing packed, and 24,9 L with 2 L kit'
  );

  // B. Volume status & rebalance headroom lockout
  const tightCarryOn: Bag = {
    id: 'carry-tight',
    type: 'CARRY_ON',
    label: 'Carry-On Roller',
    material: 'HARD_SHELL',
    emptyBagWeightLbs: 7.0,
    maxWeightLimitLbs: 35,
    maxVolumeLiters: 35,
    items: [
      { id: 'heavy-coat', name: 'Winter Coat', location: 'Main', quantity: 1, isPacked: true, customWeightLbs: 15, customVolumeLiters: 34, category: 'Clothing' }
    ]
  };
  const checkedOverweight: Bag = {
    id: 'checked-heavy',
    type: 'CHECKED',
    label: 'Checked Bag',
    material: 'HARD_SHELL',
    emptyBagWeightLbs: 10.5,
    maxWeightLimitLbs: 50,
    maxVolumeLiters: 85,
    items: [
      { id: 'boots', name: 'Hiking Boots', location: 'Base', quantity: 1, isPacked: true, customWeightLbs: 42, customVolumeLiters: 8.0, category: 'Footwear' }
    ]
  };
  const tightCarryVol = computeBagVolumeStatus(tightCarryOn, 'en-CA');
  assert.equal(tightCarryVol.packedLiters, 34);
  assert.equal(tightCarryVol.capacityLiters, 35);
  const volumeLockedTrip: Trip = {
    ...createAirCanadaSampleTrip('vol-lock-trip', 'en-CA'),
    name: 'Volume Headroom Test',
    bags: [tightCarryOn, checkedOverweight]
  };
  const blockedResult = computeRebalanceSuggestions(volumeLockedTrip, 'en-CA');
  const moveIntoTightCarry = blockedResult.suggestedMoves.find((s) => s.destBagId === 'carry-tight');
  assert.equal(moveIntoTightCarry, undefined, 'Rebalance must never suggest moving an 8 L item into a carry-on with only 1 L remaining volume');

  // C. Canonical YYZ -> LHR 3-bag Sample Trip (EN + FR)
  const sampleEn = createAirCanadaSampleTrip('test-demo', 'en-CA');
  const sampleFr = createAirCanadaSampleTrip('test-demo', 'fr-CA');
  assert.ok((sampleEn.destinationCity || '').includes('London (LHR)'), 'Sample trip EN destination must be London (LHR)');
  assert.ok((sampleFr.destinationCity || '').includes('Londres (LHR)'), 'Sample trip FR destination must be Londres (LHR)');
  assert.equal(sampleEn.bags.length, 3, 'Sample trip must include 3 realistic bags (Carry-On, Checked, Personal Item)');
  const roller = sampleEn.bags.find((b) => b.type === 'CARRY_ON')!;
  assert.equal(roller.emptyBagWeightLbs, 7.0);
  const rollerVol = computeBagVolumeStatus(roller, 'en-CA');
  assert.ok(rollerVol.packedLiters <= 35, 'Sample trip Carry-On volume must fit within 35 L');
  const sampleVolSummary = computeTripVolumeStatus(sampleEn, 'en-CA');
  assert.ok(sampleVolSummary.totalPackedLiters > 0 && sampleVolSummary.bagVolumes.length === 3);

  // D. Share dialog error sanitization, Firestore personal item volumeLiters, and Alerts Bell separation
  const shareSrc = readRepoFile('src/components/SharePackingListModal.tsx');
  assert.equal(/err\?\.message/.test(shareSrc), false, 'SharePackingListModal must never surface raw err?.message in UI');
  const firebaseSrc = readRepoFile('src/lib/firebase.ts');
  assert.ok(firebaseSrc.includes('volumeLiters'), 'firebase.ts must persist optional volumeLiters on PersonalItem');
  const notifSrc = readRepoFile('src/components/NotificationsModal.tsx');
  assert.ok(notifSrc.includes('14-day alert') && notifSrc.includes('Rappel 14 j'), 'NotificationsModal must use clean EN/FR cadence labels');
  assert.ok(notifSrc.includes('activeScheduledAlerts') && notifSrc.includes('historyScheduledAlerts'), 'NotificationsModal must separate active vs past-window alerts');

  // E. Flair EN/FR cleanups (zero double parens, consistent verified date, accurate 1st/2nd bag USD notes)
  const flair = getAirlineGuideById('flair')!;
  const flairGuideEn = getPageHtmlContent(flair.canonicalPath, 'en-CA');
  const flairGuideFr = getPageHtmlContent(flair.canonicalPath, 'fr-CA');
  const flairCalcEn = getPageHtmlContent(getAirlineCalculatorPath(flair), 'en-CA');
  const flairCalcFr = getPageHtmlContent(getAirlineCalculatorPath(flair), 'fr-CA');
  for (const [label, page] of [
    ['Flair EN guide', flairGuideEn],
    ['Flair FR guide', flairGuideFr],
    ['Flair EN calc', flairCalcEn],
    ['Flair FR calc', flairCalcFr]
  ] as const) {
    assert.ok(page, `${label} SSR HTML missing`);
    assert.equal(/\)\)/.test(page!.bodyHtml), false, `${label} must not emit double closing parens`);
  }
  assert.equal(flairGuideEn!.bodyHtml.includes('November 27, 2026'), false, 'Flair EN guide must consistently show November 26, 2026');
  assert.equal(flairGuideFr!.bodyHtml.includes('27 novembre 2026'), false, 'Flair FR guide must consistently show 26 novembre 2026');
  const flairSplitEn = getLocalizedSplitBagUsdNotes(flair.fees, 'en-CA');
  const flairSplitFr = getLocalizedSplitBagUsdNotes(flair.fees, 'fr-CA');
  assert.equal(flairSplitEn.firstBagNote.includes('carry-on'), false, 'Flair 1st checked bag note must not mention carry-on');
  assert.ok(flairSplitEn.secondBagNote.includes('2nd bag'), 'Flair 2nd checked bag EN note must describe 2nd bag');
  assert.ok(flairSplitFr.secondBagNote.includes('2e bagage'), 'Flair 2nd checked bag FR note must describe 2e bagage');

  // F. Dec 13 Changelog present in React & SSR EN + FR
  const changelogSrc = readRepoFile('src/pages/ChangelogPage.tsx');
  assert.ok(changelogSrc.includes('December 13, 2026') && changelogSrc.includes('13 décembre 2026'), 'ChangelogPage must include Dec 13 EN+FR entries');
  const enChangelog = getPageHtmlContent('/changelog', 'en-CA');
  const frChangelog = getPageHtmlContent('/changelog', 'fr-CA');
  assert.ok(enChangelog?.bodyHtml.includes('December 13, 2026'), 'SSR EN changelog must include Dec 13 entry');
  assert.ok(frChangelog?.bodyHtml.includes('13 décembre 2026'), 'SSR FR changelog must include Dec 13 entry');
});

// 18. Dec 13 Send-Back: True 2-Bag Split, Everything Else Capacity Warnings, Sample Trip Hygiene, Alerts Bell Sync & Dual-Limit Rebalance
check('Dec 13 send-back (2-bag split, extras warnings, 3-2-1 slot fix, sample qty <=3, alerts sync & dual weight+volume rebalance)', () => {
  // A. True 2-bag split calculation
  const sevenNightCounts = computeOutfitLadder({ nights: 7, hasLaundry: false, tripType: 'casual' }).counts;
  const split7 = computeTwoBagSplitSummary(
    sevenNightCounts,
    { bottom: true, layer: true, shoes: true },
    35,
    7.0,
    85,
    10.5,
    5
  );
  assert.equal(split7.carryOn.capacityL, 35);
  assert.equal(split7.checked.capacityL, 85);
  assert.equal(split7.combinedCapacityL, 120);
  assert.ok(split7.carryOn.packedVolumeL > 0 && split7.checked.packedVolumeL > 0, 'Split mode must place items into both Carry-On and Checked');
  assert.equal(split7.carryOn.remainingVolumeL, Number((35 - split7.carryOn.packedVolumeL).toFixed(1)));
  assert.equal(split7.checked.remainingVolumeL, Number((85 - split7.checked.packedVolumeL).toFixed(1)));
  assert.equal(split7.combinedPackedVolumeL, Number((split7.carryOn.packedVolumeL + split7.checked.packedVolumeL).toFixed(1)));

  // B. 14 nights cool + nothing worn + 5 L Everything else triggers >100% hard-shell & fabric warning
  const fourteenCool = computeOutfitLadder({ nights: 14, hasLaundry: false, tripType: 'cool' });
  const nothingWornSummary = computeOutfitTravelDayPackSummary(fourteenCool.counts, {
    bottom: false,
    layer: false,
    shoes: false
  });
  assert.equal(nothingWornSummary.packedVolumeL, 33.2);
  const packedWith5L = Number((nothingWornSummary.packedVolumeL + 5).toFixed(1));
  assert.equal(packedWith5L, 38.2, '14 nights cool + nothing worn + 5 L extras must equal 38.2 L');
  assert.ok(packedWith5L > 35 && packedWith5L > 38, '38.2 L must trigger >100% over-capacity on both 35 L hard-shell and 38 L fabric');
  assert.equal(EXTRAS_ALLOWANCE_WEIGHT_LBS[5], 2.0);
  assert.equal(EXTRAS_ALLOWANCE_WEIGHT_LBS[10], 4.0);

  // C. No phantom 4th slot in 3-2-1 mode
  const threeTopOptions = buildSlotOptions('top', 3);
  assert.equal(threeTopOptions.length, 3, '3-2-1 tier must expose exactly 3 top slots (no phantom 4th slot)');
  assert.equal(threeTopOptions.includes('top-4'), false);

  // D. Persistence, FAB clearance, and header text wrapping in planner/checklist/calculator
  const plannerSrc = readRepoFile('src/components/OutfitPlannerSection.tsx');
  const calcPageSrc = readRepoFile('src/pages/OutfitCalculatorPage.tsx');
  const checklistSrc = readRepoFile('src/components/PackingChecklistScreen.tsx');
  assert.ok(plannerSrc.includes('gateready_trip_outfit_prefs_v1_'), 'OutfitPlannerSection must persist trip planner preferences');
  assert.ok(calcPageSrc.includes('gateready_outfit_calc_state_v1'), 'OutfitCalculatorPage must persist inputs across EN/FR reloads');
  assert.ok(checklistSrc.includes('pb-40'), 'PackingChecklistScreen must provide bottom padding clearing floating Add Item FAB');
  assert.ok(plannerSrc.includes('<h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight leading-snug">'), 'OutfitPlannerSection h3 must wrap cleanly without truncate');
  assert.equal(/<h3[^>]*truncate/.test(plannerSrc), false, 'OutfitPlannerSection heading must never truncate on narrow screens');

  // E. Sample Trip YYZ -> LHR qty <= 3, camera in Carry-On, demo de-dupe in PackingContext
  const demo = createAirCanadaSampleTrip('demo-check', 'en-CA');
  for (const bag of demo.bags) {
    for (const item of bag.items) {
      assert.ok(item.quantity <= 3, `Sample item "${item.name}" has quantity ${item.quantity} > 3`);
    }
  }
  const demoCarryOn = demo.bags.find((b) => b.type === 'CARRY_ON')!;
  const demoChecked = demo.bags.find((b) => b.type === 'CHECKED')!;
  assert.ok(demoCarryOn.items.some((i) => i.name.includes('Mirrorless Camera')), 'Camera must be inside Carry-On');
  assert.equal(demoChecked.items.some((i) => i.name.includes('Mirrorless Camera')), false, 'Camera must NOT be inside Checked Bag');
  const demoCarryWeight = computeBagWeightStatus(demoCarryOn, 'LBS', demo.companyName, demo.travelType);
  const demoCheckedWeight = computeBagWeightStatus(demoChecked, 'LBS', demo.companyName, demo.travelType);
  const demoCheckedVol = computeBagVolumeStatus(demoChecked, 'en-CA');
  assert.ok(demoCarryWeight.displayedWeightLbs <= 22 && demoCarryWeight.displayedWeightLbs > 15, 'Sample Carry-On must stay under 22 lb');
  assert.ok(demoCheckedWeight.isOverweight && demoCheckedWeight.displayedWeightLbs > 50, 'Sample Checked Bag must trigger Air Canada >50 lb overweight');
  assert.ok(!demoCheckedVol.isOverCapacity && demoCheckedVol.packedLiters < 85, 'Sample Checked Bag must stay under 85 L');
  const contextSrc = readRepoFile('src/context/PackingContext.tsx');
  assert.ok(contextSrc.includes('deleteTripFromCloud') && contextSrc.includes('const nonDemo = prev.filter'), 'loadDemoTrip must replace prior demo trips rather than duplicating them');

  // F. Alerts bell display-layer localization, dedupe & badge parity
  const tomorrowIso = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const demoTripA: Trip = { ...demo, id: 'demo-a', name: 'Toronto (YYZ) → London (LHR)', departureDate: tomorrowIso, isDemo: true };
  const demoTripB: Trip = { ...demo, id: 'demo-b', name: 'Toronto (YYZ) → London (LHR)', departureDate: tomorrowIso, isDemo: true };
  const staleRawNotifs = [
    {
      id: 'n1',
      tripId: 'demo-a',
      tripName: 'Toronto (YYZ) → London (LHR)',
      trigger: '14_DAYS' as const,
      title: '10 Days Until Departure: London (LHR)',
      message: 'Your departure is 10 days away.',
      scheduledDate: new Date().toISOString(),
      isRead: false,
      actionLabel: 'Review My Trip',
      targetTab: 'Overview' as const,
      createdAt: new Date().toISOString()
    },
    {
      id: 'n2',
      tripId: 'demo-b',
      tripName: 'Toronto (YYZ) → London (LHR)',
      trigger: '14_DAYS' as const,
      title: '10 Days Until Departure: London (LHR)',
      message: 'Your departure is 10 days away.',
      scheduledDate: new Date().toISOString(),
      isRead: false,
      actionLabel: 'Review My Trip',
      targetTab: 'Overview' as const,
      createdAt: new Date().toISOString()
    }
  ];
  const dedupedFr = localizeAndDedupeNotifications(staleRawNotifs, [demoTripA, demoTripB], 'fr-CA');
  assert.equal(dedupedFr.length, 1, 'Duplicate YYZ -> LHR route alerts must deduplicate into 1 entry');
  assert.ok(dedupedFr[0].title.includes('avant le départ') && dedupedFr[0].actionLabel === 'Revoir mon voyage', 'Stored EN notification must dynamically render in FR on fr-CA');
  assert.equal(dedupedFr[0].duplicateIds?.length, 2, 'Deduplicated notification must track underlying IDs for clean dismiss/read');
  const modalSrc = readRepoFile('src/components/NotificationsModal.tsx');
  assert.ok(modalSrc.includes('departs in') && modalSrc.includes('départ dans'), 'NotificationsModal trigger badges must show departure day context');

  // G. Stressed rebalance: dual overweight + over-volume solver & impossibility reason
  const dualTrip: Trip = {
    ...demo,
    id: 'dual-stress',
    companyName: 'Flair Airlines', // Carry-on 22 lb / 35 L, Checked 50 lb / 85 L
    bags: [
      {
        id: 'carry-dual',
        type: 'CARRY_ON',
        label: 'Carry-On',
        material: 'HARD_SHELL',
        emptyBagWeightLbs: 6,
        maxWeightLimitLbs: 22,
        maxVolumeLiters: 35,
        items: [
          // Total weight = 6 + 6 + 5 + 3 + 4 = 24 lbs (over 22 by 2 lbs), Total vol = 1 + 12 + 12 + 12 = 37 L (over 35 by 2 L)
          { id: 'heavy-brick', name: 'Tripod Stand', location: 'Main', quantity: 1, isPacked: true, customWeightLbs: 6, customVolumeLiters: 1, category: 'Tech' },
          { id: 'coat-dual', name: 'Down Parka', location: 'Main', quantity: 1, isPacked: true, customWeightLbs: 5, customVolumeLiters: 12, category: 'Clothing' },
          { id: 'hoodie-dual', name: 'Wool Hoodie', location: 'Main', quantity: 1, isPacked: true, customWeightLbs: 3, customVolumeLiters: 12, category: 'Clothing' },
          { id: 'boots-dual', name: 'Boots Pair', location: 'Main', quantity: 1, isPacked: true, customWeightLbs: 4, customVolumeLiters: 12, category: 'Footwear' }
        ]
      },
      {
        id: 'checked-tight',
        type: 'CHECKED',
        label: 'Checked Bag',
        material: 'HARD_SHELL',
        emptyBagWeightLbs: 10,
        maxWeightLimitLbs: 50,
        maxVolumeLiters: 85,
        items: [
          // 44 lbs / 50 lbs -> 6 lbs free; 72 L / 85 L -> 13 L free. Moving heavy-brick (6 lbs, 1 L) would starve weight headroom!
          { id: 'base-tight', name: 'Base Gear', location: 'Main', quantity: 1, isPacked: true, customWeightLbs: 34, customVolumeLiters: 72, category: 'Clothing' }
        ]
      }
    ]
  };
  const dualSolved = computeRebalanceSuggestions(dualTrip, 'en-CA', 'LBS');
  assert.ok(dualSolved.suggestedMoves.length > 0, 'Dual overload with valid safe solution must emit resolving move(s)');
  const finalCarryWeight = dualSolved.suggestedMoves[dualSolved.suggestedMoves.length - 1].sourceAfterDisplay;
  const finalCarryVol = dualSolved.suggestedMoves[dualSolved.suggestedMoves.length - 1].sourceAfterVolumeL;
  assert.ok(finalCarryWeight <= 22 && finalCarryVol <= 35, `Dual overload must finish under BOTH caps (got ${finalCarryWeight} lbs, ${finalCarryVol} L)`);

  const impossibleDualTrip: Trip = {
    ...dualTrip,
    id: 'dual-impossible',
    bags: [
      dualTrip.bags[0],
      {
        id: 'checked-full',
        type: 'CHECKED',
        label: 'Checked Bag',
        material: 'HARD_SHELL',
        emptyBagWeightLbs: 10,
        maxWeightLimitLbs: 50,
        maxVolumeLiters: 85,
        items: [
          // 49 lbs / 50 lbs (only 1 lb free), 83 L / 85 L (only 2 L free)
          { id: 'base-full', name: 'Base Gear', location: 'Main', quantity: 1, isPacked: true, customWeightLbs: 39, customVolumeLiters: 83, category: 'Clothing' }
        ]
      }
    ]
  };
  const impossibleEn = computeRebalanceSuggestions(impossibleDualTrip, 'en-CA', 'LBS');
  const impossibleFr = computeRebalanceSuggestions(impossibleDualTrip, 'fr-CA', 'LBS');
  assert.equal(impossibleEn.suggestedMoves.length, 0, 'Impossible dual overload must return 0 suggestions');
  assert.ok(impossibleEn.noSafeMoveReason && impossibleEn.noSafeMoveReason.length > 10, 'Impossible overload must include clear EN noSafeMoveReason');
  assert.ok(impossibleFr.noSafeMoveReason && impossibleFr.noSafeMoveReason.length > 10, 'Impossible overload must include clear FR noSafeMoveReason');

  // H. Dec 14 Changelog present in React & SSR EN + FR
  const changelogSrc = readRepoFile('src/pages/ChangelogPage.tsx');
  assert.ok(changelogSrc.includes('December 14, 2026') && changelogSrc.includes('14 décembre 2026'), 'ChangelogPage must include Dec 14 EN+FR entries');
  const enChangelog14 = getPageHtmlContent('/changelog', 'en-CA');
  const frChangelog14 = getPageHtmlContent('/changelog', 'fr-CA');
  assert.ok(enChangelog14?.bodyHtml.includes('December 14, 2026'), 'SSR EN changelog must include Dec 14 entry');
  assert.ok(frChangelog14?.bodyHtml.includes('14 décembre 2026'), 'SSR FR changelog must include Dec 14 entry');
});

// 27. Dec 13 Conversion Build (audited fee callouts, zero invented figures, result-tied dismissible CTAs, Gold companion/family hooks)
check('Dec 13 Conversion Build (audited money-at-stake callouts EN+FR, null guards, result CTA wiring, Gold companion hooks)', () => {
  // A. Audited fee figures match baggage/fare tables identically in EN and FR
  for (const [airlineId, fareFamilyId, region] of [
    ['flair', undefined, 'NORTH_AMERICA_SUN'],
    ['westjet', undefined, 'NORTH_AMERICA_SUN'],
    ['airtransat', undefined, 'NORTH_AMERICA_SUN'],
    ['airtransat', 'ecobudget', 'TRANSATLANTIC'],
    ['suncountry', undefined, 'NORTH_AMERICA_SUN'],
    ['aircanada', 'basic', 'TRANSATLANTIC']
  ] as const) {
    const enOversize = buildAuditedMoneyCallout({
      airlineIdOrName: airlineId,
      fareFamilyId,
      routeRegion: region,
      context: 'personal-item-oversize',
      lang: 'en-CA',
      personalItemHasDims: true
    });
    const frOversize = buildAuditedMoneyCallout({
      airlineIdOrName: airlineId,
      fareFamilyId,
      routeRegion: region,
      context: 'personal-item-oversize',
      lang: 'fr-CA',
      personalItemHasDims: true
    });
    assert.ok(enOversize && frOversize, `Expected audited oversize callout for ${airlineId} (${region})`);
    assert.deepEqual(enOversize.numbers, frOversize.numbers, `EN/FR money numbers must match identically for ${airlineId} (${region})`);
    assert.ok(enOversize.numbers.length > 0 && enOversize.lastVerified.length > 0, `Audited callout must include numbers & lastVerified for ${airlineId}`);
  }

  // Zero-fee fare/route combinations must render a positive "Included on this fare" verdict with zero fee numbers (never null, never invented amounts)
  const airTransatStdTransatlantic = buildAuditedMoneyCallout({
    airlineIdOrName: 'airtransat',
    fareFamilyId: 'standard',
    routeRegion: 'TRANSATLANTIC',
    context: 'personal-item-oversize',
    lang: 'en-CA',
    personalItemHasDims: true
  });
  assert.ok(airTransatStdTransatlantic, 'Air Transat Eco Standard Transatlantic must return an included-fare verdict');
  assert.equal(airTransatStdTransatlantic.isIncludedFare, true, 'Air Transat Eco Standard Transatlantic must set isIncludedFare=true');
  assert.deepEqual(airTransatStdTransatlantic.numbers, [], 'Included-fare verdict must not attach invented fee numbers');
  assert.ok(airTransatStdTransatlantic.headline.includes('Included on this fare') && airTransatStdTransatlantic.headline.includes('Air Transat'));

  // Specific table-matched checks: Flair Base Fare (39 carry-on, 49 1st checked, 99 overweight) & Air Transat Transatlantic
  const flairEn = buildAuditedMoneyCallout({
    airlineIdOrName: 'flair',
    context: 'personal-item-oversize',
    lang: 'en-CA',
    personalItemHasDims: true
  });
  assert.deepEqual(flairEn?.numbers, [39, 49, 99], 'Flair personal-item oversize callout must cite audited 39/49/99 fees');

  // Changing fare family or route region updates callout values dynamically
  const wjEcono = buildAuditedMoneyCallout({
    airlineIdOrName: 'westjet',
    fareFamilyId: 'econo',
    routeRegion: 'NORTH_AMERICA_SUN',
    context: 'personal-item-oversize',
    lang: 'en-CA',
    personalItemHasDims: true
  });
  const wjUltra = buildAuditedMoneyCallout({
    airlineIdOrName: 'westjet',
    fareFamilyId: 'ultrabasic',
    routeRegion: 'NORTH_AMERICA_SUN',
    context: 'personal-item-oversize',
    lang: 'en-CA',
    personalItemHasDims: true
  });
  const wjTransatlantic = buildAuditedMoneyCallout({
    airlineIdOrName: 'westjet',
    fareFamilyId: 'ultrabasic',
    routeRegion: 'TRANSATLANTIC',
    context: 'personal-item-oversize',
    lang: 'en-CA',
    personalItemHasDims: true
  });
  const wjTranspacific = buildAuditedMoneyCallout({
    airlineIdOrName: 'westjet',
    fareFamilyId: 'econo',
    routeRegion: 'TRANSPACIFIC',
    context: 'personal-item-oversize',
    lang: 'en-CA',
    personalItemHasDims: true
  });
  assert.ok(wjEcono && wjUltra && wjTransatlantic, 'WestJet fare/region variants must return audited fee callouts when fees apply');
  assert.notEqual(wjUltra.headline, wjEcono.headline, 'Switching WestJet fare family must update callout headline');
  assert.notEqual(wjTransatlantic.headline, wjUltra.headline, 'Switching WestJet route region must update callout headline');
  assert.ok(wjTranspacific, 'WestJet Econo Transpacific (0 carry-on, 0 1st checked) must return an included-fare verdict');
  assert.equal(wjTranspacific.isIncludedFare, true, 'WestJet Econo Transpacific must set isIncludedFare=true');
  assert.deepEqual(wjTranspacific.numbers, [], 'WestJet Econo Transpacific included-fare verdict must have zero fee figures');

  // B. Strict null-safety (unverified dims, unknown airline, archived carrier, no result, zero bags)
  assert.equal(
    buildAuditedMoneyCallout({
      airlineIdOrName: 'alaska',
      context: 'personal-item-oversize',
      lang: 'en-CA'
    }),
    null,
    'Unverified personal-item carrier (alaska) must return null'
  );
  assert.equal(
    buildAuditedMoneyCallout({
      airlineIdOrName: 'turkish',
      context: 'personal-item-oversize',
      lang: 'en-CA',
      personalItemHasDims: false
    }),
    null,
    'Explicit personalItemHasDims=false must return null even if carrier has default dimensions'
  );
  assert.equal(
    buildAuditedMoneyCallout({
      airlineIdOrName: 'spirit',
      context: 'personal-item-oversize',
      lang: 'en-CA',
      personalItemHasDims: true
    }),
    null,
    'Archived carrier (spirit) must return null'
  );
  assert.equal(
    buildAuditedMoneyCallout({
      airlineIdOrName: 'NonExistentAirlines',
      context: 'fee-calculator',
      lang: 'en-CA',
      hasFeeResult: true,
      checkedCount: 1,
      carryOnCount: 1
    }),
    null,
    'Unknown carrier must return null'
  );
  assert.equal(
    buildAuditedMoneyCallout({
      airlineIdOrName: 'westjet',
      context: 'fee-calculator',
      lang: 'en-CA',
      hasFeeResult: false,
      checkedCount: 1,
      carryOnCount: 1
    }),
    null,
    'Fee calculator with hasFeeResult=false must return null'
  );
  assert.equal(
    buildAuditedMoneyCallout({
      airlineIdOrName: 'westjet',
      context: 'fee-calculator',
      lang: 'en-CA',
      hasFeeResult: true,
      checkedCount: 0,
      carryOnCount: 0
    }),
    null,
    'Fee calculator with zero bags selected must return null'
  );

  // C. ResultConversionCallout compliance & wiring on all 4 tool surfaces
  const ctaSrc = readRepoFile('src/components/ResultConversionCallout.tsx');
  assert.ok(
    ctaSrc.includes('TRIAL_CTA_LABEL') && ctaSrc.includes('TRIAL_DROP_NOTE'),
    'ResultConversionCallout must source trial labels directly from planEntitlements/faqFr'
  );
  assert.ok(
    ctaSrc.includes('gateready_result_cta_dismissed_v1') && ctaSrc.includes('sessionStorage'),
    'ResultConversionCallout must persist dismissal across pages in sessionStorage'
  );
  assert.ok(
    ctaSrc.includes('Save to trip') && ctaSrc.includes('Enregistrer dans un voyage') && ctaSrc.includes('useAuthOptional'),
    'ResultConversionCallout must show Save to trip for signed-in users via useAuthOptional'
  );
  assert.equal(/trackEvent|trackEventOnce|setInterval|setTimeout/.test(ctaSrc), false, 'ResultConversionCallout must NOT fire analytics events or timers');
  assert.equal(/most travelers/i.test(ctaSrc), false, 'ResultConversionCallout must NOT use invented social-proof copy');

  for (const toolFile of [
    'src/pages/PersonalItemCheckerPage.tsx',
    'src/pages/OutfitCalculatorPage.tsx',
    'src/pages/BaggageFeeCalculatorPage.tsx'
  ]) {
    const src = readRepoFile(toolFile);
    assert.ok(src.includes('<ResultConversionCallout'), `${toolFile} must render <ResultConversionCallout>`);
    assert.ok(src.includes('buildAuditedMoneyCallout'), `${toolFile} must compute fee impact via buildAuditedMoneyCallout`);
  }
  assert.ok(
    readRepoFile('src/pages/AirlineFeeCalculatorPage.tsx').includes('<InteractiveBaggageCalculatorCard'),
    'AirlineFeeCalculatorPage must render InteractiveBaggageCalculatorCard'
  );

  // D. Gold companion sync + Platinum family sharing hooks (React + SSR EN/FR), share links remain free & revocable
  const shareSrc = readRepoFile('src/components/SharePackingListModal.tsx');
  assert.ok(shareSrc.includes('plans.GOLD.formattedMonthly') && shareSrc.includes('plans.PLATINUM.formattedMonthly'), 'SharePackingListModal must show Gold & Platinum family/companion sync context from plan definitions');
  assert.equal(/isPro|subscriptionStatus.*disabled/i.test(shareSrc), false, 'SharePackingListModal must keep read-only share links un-gated and free');

  const pricingSrc = readRepoFile('src/pages/PricingPage.tsx');
  assert.ok(pricingSrc.includes('plans.GOLD.formattedMonthly') && pricingSrc.includes('plans.PLATINUM.formattedYearly'), 'PricingPage must pull Gold/Platinum prices dynamically from plans');
  assert.ok(pricingSrc.includes('live companion sync') && pricingSrc.includes('2 voyageurs synchronisés en direct'), 'PricingPage must highlight Gold 2-traveler companion sync in EN and FR');

  const heroSrc = readRepoFile('src/components/LandingHero.tsx');
  assert.ok(heroSrc.includes('planDefs.GOLD.formattedMonthly') && heroSrc.includes('planDefs.PLATINUM.formattedMonthly'), 'LandingHero must connect companion/family sync copy directly to Gold & Platinum pricing');

  const enPricing = getPageHtmlContent('/pricing', 'en-CA');
  const frPricing = getPageHtmlContent('/fr/pricing', 'fr-CA');
  const enHomeSsr = getPageHtmlContent('/', 'en-CA');
  const frHomeSsr = getPageHtmlContent('/fr/', 'fr-CA');
  assert.ok(enPricing?.bodyHtml.includes('2 travelers with live companion sync'), 'SSR EN /pricing must state Gold 2-traveler companion sync');
  assert.ok(frPricing?.bodyHtml.includes('2 voyageurs synchronisés en direct'), 'SSR FR /pricing must state Gold 2-traveler companion sync');
  assert.ok(enHomeSsr?.bodyHtml.includes('2-traveler companion sync on Gold') && enHomeSsr?.bodyHtml.includes('unlimited family sharing on Platinum'), 'SSR EN homepage must surface Gold companion sync & Platinum family sharing');
  assert.ok(frHomeSsr?.bodyHtml.includes('synchro compagnon 2 voyageurs sur Gold') && frHomeSsr?.bodyHtml.includes('partage familial illimité sur Platinum'), 'SSR FR homepage must surface Gold companion sync & Platinum family sharing');

  // E. Dec 14 Conversion Build changelog presence in React + SSR EN + FR
  const changelogSrc = readRepoFile('src/pages/ChangelogPage.tsx');
  assert.ok(
    changelogSrc.includes('December 14, 2026 (Conversion Build)') && changelogSrc.includes('14 décembre 2026 (Optimisation)'),
    'ChangelogPage must include Dec 14 Conversion Build EN+FR entries'
  );
  const enChangelogSsr = getPageHtmlContent('/changelog', 'en-CA');
  const frChangelogSsr = getPageHtmlContent('/fr/changelog', 'fr-CA');
  assert.ok(enChangelogSsr?.bodyHtml.includes('December 14, 2026 (Conversion Build)'), 'SSR EN changelog must include Dec 14 Conversion Build entry');
  assert.ok(frChangelogSsr?.bodyHtml.includes('14 décembre 2026 (Optimisation)'), 'SSR FR changelog must include Dec 14 Conversion Build entry');

  // F. Section 4: Narrow-layout (540px/390px) outfit planner header, full rotation columns, FAB clearance & post-rebalance state parity
  const plannerSrc = readRepoFile('src/components/OutfitPlannerSection.tsx');
  assert.ok(
    plannerSrc.includes('flex-col md:flex-row') && plannerSrc.includes('table-fixed') && plannerSrc.includes('min-[480px]:hidden'),
    'OutfitPlannerSection must stack header below md, size rotation columns with table-fixed at 540px+, and adapt below 480px'
  );
  const checklistSrc = readRepoFile('src/components/PackingChecklistScreen.tsx');
  assert.ok(
    checklistSrc.includes('onExpandedChange={setIsOutfitPlannerExpanded}') &&
      checklistSrc.includes('{currentBag && !isOutfitPlannerExpanded && ('),
    'PackingChecklistScreen must hide floating + Add Item FAB while OutfitPlannerSection is expanded'
  );
  const rebalanceModalSrc = readRepoFile('src/components/RebalanceBagsModal.tsx');
  assert.ok(
    rebalanceModalSrc.includes('All set — every bag is within its limit.') &&
      rebalanceModalSrc.includes('analysis.snapshots.some((s) => s.isOverweight || s.isOverVolume)'),
    'RebalanceBagsModal must gate balanced vs no-safe-move banners on actual over-limit state without contradiction'
  );
  // Simulate applying suggested moves on canonical Air Canada sample trip -> post-rebalance state must report balanced & null noSafeMoveReason
  const sampleBefore = createAirCanadaSampleTrip('rebalance-post-check', 'en-CA');
  const initialPlan = computeRebalanceSuggestions(sampleBefore, 'en-CA', 'LBS');
  assert.ok(initialPlan.suggestedMoves.length >= 1, 'Canonical sample trip must yield initial rebalance suggestion');
  let postBags = sampleBefore.bags.map((b) => ({ ...b, items: [...b.items] }));
  for (const mv of initialPlan.suggestedMoves) {
    const src = postBags.find((b) => b.id === mv.sourceBagId)!;
    const dst = postBags.find((b) => b.id === mv.destBagId)!;
    const itemIdx = src.items.findIndex((i) => i.id === mv.itemId);
    if (itemIdx >= 0) {
      const orig = src.items[itemIdx];
      const origQty = typeof orig.quantity === 'number' && orig.quantity > 0 ? orig.quantity : 1;
      if (mv.quantity >= origQty) {
        src.items.splice(itemIdx, 1);
      } else {
        src.items[itemIdx] = { ...orig, quantity: origQty - mv.quantity };
      }
      dst.items.push({ ...orig, id: `${orig.id}-moved`, quantity: mv.quantity });
    }
  }
  const postPlan = computeRebalanceSuggestions({ ...sampleBefore, bags: postBags }, 'en-CA', 'LBS');
  assert.equal(postPlan.allBagsBalanced, true, 'Post-rebalance trip with all bags within carrier limits must report allBagsBalanced=true');
  assert.equal(postPlan.noSafeMoveReason, null, 'Post-rebalance balanced trip must NOT emit a noSafeMoveReason warning');
});

check('28. Dec 15 Send-Back: included fares, CTA gating, ?airline= resolution, software scales, UK ETA & Add Item toolbar', () => {
  // A. Included-fare verdicts EN + FR across contexts (Flair Bundle, personal-item-fits, fee-calculator)
  const flairBundleEn = buildAuditedMoneyCallout({
    airlineIdOrName: 'flair',
    fareFamilyId: 'bundle',
    routeRegion: 'NORTH_AMERICA_SUN',
    context: 'fee-calculator',
    lang: 'en-CA',
    hasFeeResult: true,
    carryOnCount: 1,
    checkedCount: 1
  });
  const flairBundleFr = buildAuditedMoneyCallout({
    airlineIdOrName: 'flair',
    fareFamilyId: 'bundle',
    routeRegion: 'NORTH_AMERICA_SUN',
    context: 'fee-calculator',
    lang: 'fr-CA',
    hasFeeResult: true,
    carryOnCount: 1,
    checkedCount: 1
  });
  assert.ok(flairBundleEn?.isIncludedFare && flairBundleFr?.isIncludedFare, 'Flair Bundle fee-calculator verdict must be flagged as included fare in EN and FR');
  assert.deepEqual(flairBundleEn.numbers, [], 'Flair Bundle included-fare verdict must have zero numbers');
  assert.deepEqual(flairBundleFr.numbers, [], 'Flair Bundle FR included-fare verdict must have zero numbers');
  assert.ok(flairBundleEn.headline.includes('Included on this fare') && flairBundleEn.headline.includes('Bundle'));
  assert.ok(flairBundleFr.headline.includes('Inclus dans ce tarif') && flairBundleFr.headline.includes('Bundle'));

  const transatFits = buildAuditedMoneyCallout({
    airlineIdOrName: 'airtransat',
    fareFamilyId: 'standard',
    routeRegion: 'TRANSATLANTIC',
    context: 'personal-item-fits',
    lang: 'en-CA',
    personalItemHasDims: true
  });
  assert.ok(transatFits?.isIncludedFare && transatFits.numbers.length === 0, 'personal-item-fits on zero-fee fare must also surface included-fare verdict');

  // B. Result CTA interaction gating & signed-in Save to trip bypass
  const ctaSrc = readRepoFile('src/components/ResultConversionCallout.tsx');
  assert.ok(
    ctaSrc.includes('hasUserInteracted = true') &&
      ctaSrc.includes('const showActionCta = isSignedIn ? true : hasUserInteracted && !effectiveDismissed;') &&
      ctaSrc.includes('included-fare-badge'),
    'ResultConversionCallout must gate guest trial CTA behind hasUserInteracted and keep Save to trip always visible when signed in'
  );

  // C. ?action=new_trip hydration & ?airline= resolution across all 3 tools
  assert.equal(resolveAirlineGuideFromParam('flair-airlines')?.id, 'flair', 'flair-airlines slug must resolve to Flair');
  assert.equal(resolveAirlineGuideFromParam('air-transat-baggage')?.id, 'airtransat', 'air-transat-baggage slug must resolve to Air Transat');
  assert.equal(resolveAirlineGuideFromParam('sun-country')?.id, 'suncountry', 'sun-country alias must resolve to Sun Country');

  const appSrc = readRepoFile('src/App.tsx');
  assert.ok(
    appSrc.includes('resolveAirlineGuideFromParam') &&
      appSrc.includes("params.get('fare')") &&
      appSrc.includes("params.get('checked')") &&
      appSrc.includes("params.get('carryon')"),
    'App.tsx ?action=new_trip handler must hydrate carrier slug, fare, checked, and carryon query params'
  );
  for (const pagePath of [
    'src/pages/PersonalItemCheckerPage.tsx',
    'src/pages/OutfitCalculatorPage.tsx'
  ]) {
    const src = readRepoFile(pagePath);
    assert.ok(
      src.includes('resolveAirlineGuideFromParam') && src.includes('hasUserInteracted={hasInteracted}'),
      `${pagePath} must resolve ?airline= slugs via resolveAirlineGuideFromParam and pass hasUserInteracted`
    );
  }
  const calcSrcForSave = readRepoFile('src/pages/BaggageFeeCalculatorPage.tsx');
  assert.ok(
    calcSrcForSave.includes('resolveAirlineGuideFromParam') &&
      calcSrcForSave.includes('hasUserInteracted={true}') &&
      calcSrcForSave.includes('ctaLabelEn="Save this in GateReady"') &&
      calcSrcForSave.includes("tool: 'fee_calculator'"),
    'BaggageFeeCalculatorPage must resolve ?airline= slugs and show Save this in GateReady after result with fee_calculator context'
  );

  // D. Honest software weight meter wording EN + FR
  for (const rel of [
    'src/data/airlineGuideSections.ts',
    'src/i18n/airlinesFr.ts',
    'src/pages/PersonalItemCheckerPage.tsx',
    'src/pages/OutfitCalculatorPage.tsx'
  ]) {
    const content = readRepoFile(rel);
    assert.equal(
      /at-home scales|balances maison|balances GateReady/i.test(content),
      false,
      `${rel} must use honest software weight meter wording rather than at-home/balances claims`
    );
  }

  // E. UK ETA across Entry Requirements, Travel Documents Checklist, and SSR EN/FR
  const entryPageSrc = readRepoFile('src/pages/EntryRequirementsPage.tsx');
  const docsChecklistSrc = readRepoFile('src/components/TravelDocumentsChecklist.tsx');
  assert.ok(entryPageSrc.includes('UK ETA:') && entryPageSrc.includes('ETA (Royaume-Uni)'), 'EntryRequirementsPage must display UK ETA card in EN and FR');
  assert.ok(docsChecklistSrc.includes('UK ETA'), 'TravelDocumentsChecklist must include UK ETA');
  assert.ok(getEntryRequirementsHtml('en-CA').includes('UK ETA'), 'SSR EN Entry Requirements must include UK ETA');
  assert.ok(getEntryRequirementsHtml('fr-CA').includes('UK ETA'), 'SSR FR Entry Requirements must include UK ETA');

  // F. Compact route-region labels & 540px min-w-0 select wrappers + normalized packed counts
  for (const reg of ALL_CALCULATOR_REGIONS) {
    assert.ok(getRouteRegionLabel(reg, 'en-CA').length <= 28, `EN route label too long for 540px select: ${reg}`);
    assert.ok(getRouteRegionLabel(reg, 'fr-CA').length <= 32, `FR route label too long for 540px select: ${reg}`);
  }
  const baggageSrc = readRepoFile('src/components/BaggageScreen.tsx');
  assert.ok(baggageSrc.includes('packed in this bag`') && !baggageSrc.includes("activeBag.items.length}{' '}"), 'BaggageScreen must use template literal packed counts without 0of1item adjacency risks');

  // G. Explicit + Add Item toolbar button alongside FAB guard & Dec 15 changelog
  const checklistSrc = readRepoFile('src/components/PackingChecklistScreen.tsx');
  assert.ok(
    checklistSrc.includes('data-testid="checklist-add-item-btn"') &&
      checklistSrc.includes('{currentBag && !isOutfitPlannerExpanded && ('),
    'PackingChecklistScreen must render explicit toolbar Add Item button even while outfit planner hides the floating FAB'
  );
  assert.ok(
    readRepoFile('src/pages/ChangelogPage.tsx').includes('December 15, 2026 (Send-Back)') &&
      getPageHtmlContent('/changelog', 'en-CA')?.bodyHtml.includes('December 15, 2026 (Send-Back)') &&
      getPageHtmlContent('/fr/changelog', 'fr-CA')?.bodyHtml.includes('15 décembre 2026 (Suivi)'),
    'ChangelogPage and SSR EN/FR changelogs must include Dec 15 send-back entries'
  );

  // H. Porter Airlines Transatlantic one-number parity across tables, callout, and EN/FR guides
  const porterNaBasic = buildAuditedMoneyCallout({
    airlineIdOrName: 'porter',
    fareFamilyId: 'basic',
    routeRegion: 'NORTH_AMERICA_SUN',
    context: 'fee-calculator',
    lang: 'en-CA',
    hasFeeResult: true,
    checkedCount: 2,
    carryOnCount: 1
  });
  const porterTaBasicEn = buildAuditedMoneyCallout({
    airlineIdOrName: 'porter',
    fareFamilyId: 'basic',
    routeRegion: 'TRANSATLANTIC',
    context: 'fee-calculator',
    lang: 'en-CA',
    hasFeeResult: true,
    checkedCount: 2,
    carryOnCount: 1
  });
  const porterTaBasicFr = buildAuditedMoneyCallout({
    airlineIdOrName: 'porter',
    fareFamilyId: 'basic',
    routeRegion: 'TRANSATLANTIC',
    context: 'fee-calculator',
    lang: 'fr-CA',
    hasFeeResult: true,
    checkedCount: 2,
    carryOnCount: 1
  });
  assert.ok(porterNaBasic && porterTaBasicEn && porterTaBasicFr, 'Porter North America and Transatlantic callouts must resolve');
  assert.deepEqual(porterNaBasic.numbers, [35, 50, 100], 'Porter North America Basic 2-bag callout must cite 35/50/100');
  assert.deepEqual(porterTaBasicEn.numbers, [85, 100, 100], 'Porter Transatlantic Basic 2-bag callout must cite audited 85/100 + 100 overweight');
  assert.deepEqual(porterTaBasicFr.numbers, porterTaBasicEn.numbers, 'Porter Transatlantic Basic numbers must match identically in EN and FR');
});

// 29. Dec 15 Simplified Chinese (/zh/ / zh-Hans) Parity, Sitemap, Unit Defaults, Ads-Off & Backend Lock
check('Dec 15 Simplified Chinese (/zh/ / zh-Hans) parity, 534-URL sitemap, glossary, CAD pricing, unit defaults & backend handlers', () => {
  // A. Fixed Mainland Simplified Chinese glossary & UI labels
  assert.ok(Object.keys(ZH_HANS_GLOSSARY).length >= 16, 'ZH_HANS_GLOSSARY must define canonical terminology');
  assert.equal(ZH_HANS_GLOSSARY.checkedBag, '托运行李');
  assert.equal(ZH_HANS_GLOSSARY.carryOn, '随身行李');
  assert.equal(ZH_HANS_GLOSSARY.personalItem, '个人物品');
  assert.equal(getLiquidsPassLabel('zh-Hans'), '液体符合规定');

  // B. Currency stays CAD only across PLAN_DEFINITIONS_ZH, FEE_MATH_STATEMENT_ZH, and JSON-LD
  assert.equal(PLAN_DEFINITIONS_ZH.FREE.formattedMonthly, 'CA$0');
  assert.equal(PLAN_DEFINITIONS_ZH.SILVER.formattedMonthly, 'CA$1.99');
  assert.equal(PLAN_DEFINITIONS_ZH.SILVER.formattedYearly, 'CA$19.99');
  assert.equal(PLAN_DEFINITIONS_ZH.GOLD.formattedMonthly, 'CA$3.99');
  assert.equal(PLAN_DEFINITIONS_ZH.GOLD.formattedYearly, 'CA$29.99');
  assert.equal(PLAN_DEFINITIONS_ZH.PLATINUM.formattedMonthly, 'CA$4.99');
  assert.equal(PLAN_DEFINITIONS_ZH.PLATINUM.formattedYearly, 'CA$39.99');
  assert.ok(FEE_MATH_STATEMENT_ZH.includes('CA$19.99'), 'FEE_MATH_STATEMENT_ZH must quote CA$19.99');

  const pricingZhPage = getPageHtmlContent('/zh/pricing/', 'zh-Hans');
  assert.ok(pricingZhPage, 'SSR /zh/pricing/ page must exist');
  const pricingZhGraph = buildStructuredDataGraph(pricingZhPage.meta, 'zh-Hans');
  const softwareNode = (pricingZhGraph['@graph'] as Array<Record<string, unknown>>).find((n) => n['@type'] === 'SoftwareApplication') as
    | { offers?: Array<{ price?: string; priceCurrency?: string }> }
    | undefined;
  assert.ok(softwareNode?.offers && softwareNode.offers.length === 4, 'Pricing ZH SoftwareApplication must have 4 offers');
  for (const offer of softwareNode.offers) {
    assert.equal(offer.priceCurrency, 'CAD', 'All ZH JSON-LD offers must remain CAD');
  }

  // C. Sitemaps & reciprocal hreflang across EN (179) + FR (179) + ZH (179) = 537 URLs
  const extractLocs = (xml: string) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const enLocs = extractLocs(readRepoFile('public/sitemap-en.xml'));
  const frLocs = extractLocs(readRepoFile('public/sitemap-fr.xml'));
  const zhLocs = extractLocs(readRepoFile('public/sitemap-zh.xml'));
  assert.equal(enLocs.length, 182, `sitemap-en.xml must have 182 URLs, got ${enLocs.length}`);
  assert.equal(frLocs.length, 182, `sitemap-fr.xml must have 182 URLs, got ${frLocs.length}`);
  assert.equal(zhLocs.length, 182, `sitemap-zh.xml must have 182 URLs, got ${zhLocs.length}`);
  assert.equal(new Set([...enLocs, ...frLocs, ...zhLocs]).size, 546, 'Combined EN+FR+ZH sitemaps must have 546 unique URLs');
  for (const url of zhLocs) {
    assert.ok(url.startsWith('https://gateready.ca/zh/') && url.endsWith('/'), `ZH sitemap URL must start with /zh/ and end with /: ${url}`);
  }
  const expectedZhFromEn = enLocs.map((u) => u.replace('https://gateready.ca/', 'https://gateready.ca/zh/'));
  assert.deepEqual(zhLocs, expectedZhFromEn, 'sitemap-zh.xml must 1:1 mirror sitemap-en.xml');
  assert.ok(readRepoFile('public/sitemap.xml').includes('https://gateready.ca/sitemap-zh.xml'), 'sitemap.xml index must reference sitemap-zh.xml');

  for (const checkPath of ['/', '/pricing/', '/airlines/air-canada-baggage/']) {
    const alts = getAlternateUrls(checkPath);
    const hreflang = buildHreflangHtml(checkPath);
    assert.ok(alts.zhUrl.includes('/zh/'), `getAlternateUrls zhUrl missing /zh/ for ${checkPath}`);
    assert.ok(
      hreflang.includes('hreflang="en-CA"') &&
        hreflang.includes('hreflang="fr-CA"') &&
        hreflang.includes('hreflang="zh-Hans"') &&
        hreflang.includes('hreflang="x-default"'),
      `Reciprocal hreflang missing one of en-CA/fr-CA/zh-Hans/x-default on ${checkPath}`
    );
  }

  // D. Zero ads rendered, zero /es/, zero Lemon Squeezy, and zero Traditional-only CJK characters
  assert.equal(ADS_CONFIG.publisherId, '', 'ADS_CONFIG.publisherId must remain empty in zh build (no AdSense)');
  assert.equal(ADS_CONFIG.showPlaceholderFrames, false, 'ADS_CONFIG.showPlaceholderFrames must remain false (no blank ad boxes)');

  const scanFiles = [...listAllSourceFiles('src', ['.ts', '.tsx']), ...listAllSourceFiles('functions', ['.ts'])];
  // Use strict Traditional-only subset that never overlaps Simplified forms:
  const strictTraditionalRe = /[體國機萬與專業東兩嚴個豐舉義樂亂亞產親億僅從優會傳傷倫偽餘來俠侶偵側僑僕儲兒黨蘭關興養內冊寫軍農決況凍淨準涼減處擊創刪劑劍勳勵勞勝區]/;
  for (const rel of scanFiles) {
    const text = readRepoFile(rel);
    assert.equal(/\/es\/|lemon\s*squeezy|googlesyndication/i.test(text), false, `Forbidden /es/, Lemon Squeezy, or AdSense reference in ${rel}`);
    // Skip checking English/French files with zero CJK, and check zh/CJK lines for strict Traditional characters
    const cjkLines = text.split('\n').filter((l) => /[\u4e00-\u9fff]/.test(l) && !/Traditional|繁体|繁體/.test(l));
    for (const line of cjkLines) {
      // Allow legitimate Simplified words like 化繁为简 or 频繁 if 繁/處 etc. are not in strictTraditionalRe
      const match = line.match(strictTraditionalRe);
      assert.equal(match, null, `Strict Traditional Chinese character "${match?.[0]}" found in ${rel}: ${line.trim().slice(0, 100)}`);
    }
  }

  // E. 27-FAQ ZH parity & full 138-route ZH SSR HTML / title / link parity
  assert.equal(MAIN_FAQS_ZH.length + POPULAR_BAGGAGE_FAQS_ZH.length, 27, 'ZH FAQ hub must total 27 questions');
  assert.equal(FLAIR_BAGGAGE_FAQS_ZH.length, FLAIR_BAGGAGE_FAQS.length, 'Flair ZH FAQs count must match EN');
  assert.equal(OUTFIT_CALCULATOR_FAQS_ZH.length, 3, 'Outfit Calculator ZH FAQs must mirror 3 questions');
  const faqZhPage = getPageHtmlContent('/zh/faq/', 'zh-Hans');
  assert.ok(faqZhPage, 'SSR /zh/faq/ page must exist');
  const faqZhGraph = buildStructuredDataGraph(faqZhPage.meta, 'zh-Hans');
  const faqZhSchema = (faqZhGraph['@graph'] as Array<Record<string, unknown>>).find((n) => n['@type'] === 'FAQPage') as
    | { mainEntity?: unknown[] }
    | undefined;
  assert.equal(faqZhSchema?.mainEntity?.length, 27, 'ZH FAQPage JSON-LD must contain 27 questions');

  const zhBaseRoutes = [
    '/',
    ...Object.keys(STATIC_PAGES),
    '/airlines/',
    '/baggage-fee-calculator/',
    '/tare-weight/',
    '/entry-requirements/',
    '/requirements/',
    ...AIRLINE_GUIDES.map((g) => g.canonicalPath),
    ...AIRLINE_GUIDES.map((g) => getAirlineCalculatorPath(g))
  ];
  assert.equal(zhBaseRoutes.length, 182, 'Expected 182 base routes for ZH mirror');
  const zhCanonicalSet = new Set(zhLocs.map((u) => new URL(u).pathname));
  const zhTitles = new Set<string>();
  for (const base of zhBaseRoutes) {
    const loc = localizePath(base, 'zh-Hans');
    const page = getPageHtmlContent(loc, 'zh-Hans');
    assert.ok(page, `Missing ZH SSR content for ${loc}`);
    assert.ok(page.meta.path.endsWith('/') && getCanonicalUrl(page.meta.path, 'zh-Hans').includes('/zh/'), `ZH meta.path/canonical invalid: ${page.meta.path}`);
    assert.ok(page.meta.title.length >= 8 && page.meta.title.length <= 70, `ZH title length out of bounds (${page.meta.title.length}) on ${loc}: ${page.meta.title}`);
    assert.ok(page.meta.description.length >= 30, `ZH description too short on ${loc}`);
    assert.equal(zhTitles.has(page.meta.title), false, `Duplicate ZH title on ${loc}: ${page.meta.title}`);
    zhTitles.add(page.meta.title);
    for (const m of page.bodyHtml.matchAll(/href="(\/zh\/[^"#?]*)"/g)) {
      assert.ok(zhCanonicalSet.has(m[1]), `Non-canonical or broken ZH SSR href="${m[1]}" inside ${loc}`);
    }
  }

  // F. All 76 ZH airline guides + 76 ZH calculators render & match audited figures
  assert.equal(AIRLINE_GUIDES.length, 76);
  for (const g of AIRLINE_GUIDES) {
    const loc = getLocalizedAirlineGuideZh(g);
    assert.ok(loc.title.length > 0 && loc.h1.length > 0, `ZH localized guide missing title/h1 for ${g.id}`);
    const guideHtml = getAirlinePageHtml(g, 'zh-Hans');
    const calcHtml = getAirlineCalculatorPageHtml(g, 'zh-Hans');
    assert.ok(guideHtml.includes('/zh/airlines/'), `ZH SSR airline page missing /zh/ link for ${g.id}`);
    assert.ok(calcHtml.includes('/zh/airlines/'), `ZH SSR calculator page missing /zh/ link for ${g.id}`);
    assert.ok(buildAirlineDirectSummaryZh(g).length > 20, `ZH direct summary empty for ${g.id}`);
  }
  const porterFeeRecord = AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'porter');
  assert.ok(porterFeeRecord, 'Porter fee record must exist in AIRLINE_BAGGAGE_FEES');
  const porterSplitNotesZh = getLocalizedSplitBagUsdNotesZh(porterFeeRecord);
  assert.ok(porterSplitNotesZh.firstBagNote.length > 0, 'getLocalizedSplitBagUsdNotesZh must return localized firstBagNote');

  // Porter Transatlantic Basic & NA Basic callout parity in zh-Hans + Flair Bundle + UK ETA
  const porterTaZh = buildAuditedMoneyCallout({
    airlineIdOrName: 'porter',
    fareFamilyId: 'basic',
    routeRegion: 'TRANSATLANTIC',
    context: 'fee-calculator',
    lang: 'zh-Hans',
    hasFeeResult: true,
    checkedCount: 2,
    carryOnCount: 1
  });
  assert.ok(porterTaZh, 'Porter Transatlantic callout must resolve for zh-Hans');
  assert.deepEqual(porterTaZh.numbers, [85, 100, 100], 'Porter Transatlantic Basic numbers must match 85/100/100 in zh-Hans');

  const flairBundleZh = buildAuditedMoneyCallout({
    airlineIdOrName: 'flair',
    fareFamilyId: 'bundle',
    routeRegion: 'NORTH_AMERICA_SUN',
    context: 'fee-calculator',
    lang: 'zh-Hans',
    hasFeeResult: true,
    carryOnCount: 1,
    checkedCount: 1
  });
  assert.ok(flairBundleZh?.isIncludedFare && flairBundleZh.numbers.length === 0, 'Flair Bundle included-fare verdict must resolve in zh-Hans with zero numbers');
  assert.ok(getEntryRequirementsHtml('zh-Hans').includes('UK ETA'), 'SSR ZH Entry Requirements must include UK ETA');
  assert.equal(AUDITED_DIMENSION_AIRLINE_COUNT, 53, 'Personal item checker audited count must be 53');
  assert.equal(UNVERIFIED_DIMENSION_AIRLINE_COUNT, 23, 'Personal item checker unverified count must be 23');
  assert.ok(NO_AUDITED_DIMENSIONS_ZH.includes('暂无已核查尺寸记录'), 'NO_AUDITED_DIMENSIONS_ZH must provide Simplified Chinese no-audited-dimensions notice');
  const picZhBody = getPageHtmlContent('/zh/personal-item-checker/', 'zh-Hans')?.bodyHtml || '';
  assert.ok(picZhBody.includes('53') && picZhBody.includes('23'), 'SSR /zh/personal-item-checker/ must display 53 audited and 23 unverified counts');

  // G. ZH default units (KG / CM / C) & saved preference preservation across locale switches
  const packingCtxSrc = readRepoFile('src/context/PackingContext.tsx');
  assert.ok(
    packingCtxSrc.includes('readSavedWeightUnit') &&
      packingCtxSrc.includes("lang === 'zh-Hans' ? 'KG' : 'LBS'") &&
      packingCtxSrc.includes("lang === 'zh-Hans' ? 'C' : 'F'"),
    'PackingContext must default weightUnit to KG and tempUnit to C for zh-Hans when unsaved without overwriting explicit preferences'
  );
  const personalCheckerSrc = readRepoFile('src/pages/PersonalItemCheckerPage.tsx');
  assert.ok(
    personalCheckerSrc.includes('PERSONAL_CHECKER_UNIT_KEY') &&
      personalCheckerSrc.includes('getInitialPersonalCheckerUnit(isZh, initialStored)'),
    'PersonalItemCheckerPage must default to CM on zh-Hans while honoring saved preference across locale switches'
  );
  const outfitCalcSrc = readRepoFile('src/pages/OutfitCalculatorPage.tsx');
  assert.ok(
    outfitCalcSrc.includes("isZh ? 'KG' : 'LBS'") &&
      outfitCalcSrc.includes('!hasInteracted && !initialStored.unit'),
    'OutfitCalculatorPage must default to KG on zh-Hans and preserve explicit unit choice'
  );

  // H. Backend Workers zh-Hans localization (Email, Stripe Checkout/Portal, Departure Alerts)
  const emailHandlersSrc = readRepoFile('functions/lib/emailHandlers.ts');
  const stripeWorkerSrc = readRepoFile('functions/lib/stripeWorker.ts');
  const alertsEngineSrc = readRepoFile('functions/lib/departureAlertsEngine.ts');
  assert.ok(
    emailHandlersSrc.includes("'zh-Hans'") && emailHandlersSrc.includes('/zh/dashboard'),
    'emailHandlers.ts must support zh-Hans subjects/bodies and /zh/dashboard links'
  );
  assert.ok(
    stripeWorkerSrc.includes("lang === 'zh-Hans'") &&
      stripeWorkerSrc.includes("lang === 'zh-Hans' ? 'zh'") &&
      stripeWorkerSrc.includes("lang === 'zh-Hans' ? '/zh'") &&
      stripeWorkerSrc.includes("form.set('currency', 'cad')"),
    'stripeWorker.ts must support zh-Hans Checkout/Portal locale & /zh URLs while preserving CAD currency'
  );
  assert.ok(
    alertsEngineSrc.includes("'zh-Hans'") && alertsEngineSrc.includes("isZh ? 'zh-Hans'"),
    'departureAlertsEngine.ts must render zh-Hans alert emails'
  );
});

// 30. Dec 17 Cloudflare _redirects Dynamic-Rule Guard, Static-First Ordering & Spot-Checks
check('Dec 17 Cloudflare _redirects dynamic-rule limit guard (<=90), static-first ordering, zero loops & Dec 17 changelog parity', () => {
  const redirectsSrc = readRepoFile('public/_redirects');
  const audit = auditRedirectsContent(redirectsSrc, 'public/_redirects');
  assert.equal(audit.totalRules, 134, `Expected 134 total _redirects rules preserved, got ${audit.totalRules}`);
  assert.equal(audit.staticRules, 131, `Expected 131 static rules, got ${audit.staticRules}`);
  assert.equal(audit.syntaxDynamicRules, 3, `Expected 3 wildcard (*) rules, got ${audit.syntaxDynamicRules}`);
  assert.equal(audit.effectiveDynamicRules, 3, `Expected 3 Cloudflare-effective dynamic rules, got ${audit.effectiveDynamicRules}`);
  assert.equal(audit.misplacedStaticAfterDynamic.length, 0, 'Zero static rules may follow dynamic rules');
  assert.ok(audit.effectiveDynamicRules <= 40, 'Effective dynamic rule count should remain <= 40 target');

  // Guard must fail on static-after-dynamic overflow AND on > 90 dynamic rules
  const misplacedFixture = `/a/* / 301\n${Array.from({ length: 91 }, (_, i) => `/r${i} /target/ 301`).join('\n')}`;
  assert.throws(() => auditRedirectsContent(misplacedFixture, 'fixture-misplaced'), /static rule\(s\) appear after a dynamic rule|exceed local limit/);
  const over90Fixture = Array.from({ length: 91 }, (_, i) => `/d${i}/* /target/ 301`).join('\n');
  assert.throws(() => auditRedirectsContent(over90Fixture, 'fixture-over90'), /exceed local limit of 90/);

  // Zero redirect loops across canonical pages, guides & calculators
  const noLoopPaths = [
    '/',
    '/fr/',
    '/zh/',
    '/pricing/',
    '/fr/pricing/',
    '/zh/pricing/',
    '/airlines/air-canada-baggage/',
    '/fr/airlines/air-canada-baggage/',
    '/zh/airlines/air-canada-baggage/',
    '/airlines/porter-airlines-baggage-calculator/',
    '/fr/airlines/porter-airlines-baggage-calculator/',
    '/zh/airlines/porter-airlines-baggage-calculator/'
  ];
  for (const p of noLoopPaths) {
    assert.equal(resolveSingleHopCanonicalRedirect(p), null, `Canonical route ${p} must not redirect (loop guard)`);
  }

  // Spot-check legacy + dynamic/localized redirects (both _redirects & single-hop canonical handler)
  const spotChecks: Array<[string, string | null]> = [
    ['/terminal-maps/yyz', '/'],
    ['/fr/terminal-maps/yyz', '/fr/'],
    ['/zh/terminal-maps/pek', '/zh/'],
    ['/guides', '/airlines/'],
    ['/fr/guides', '/fr/airlines/'],
    ['/zh/guides', '/zh/airlines/'],
    ['/plans', '/pricing/'],
    ['/zh/checkout', '/zh/pricing/'],
    ['/airlines/flair-baggage', '/airlines/flair-airlines-baggage/'],
    ['/fr/airlines/flair-baggage', '/fr/airlines/flair-airlines-baggage/'],
    ['/zh/airlines/flair-baggage', '/zh/airlines/flair-airlines-baggage/'],
    ['/zh/airlines/air-canada-calculator', '/zh/airlines/air-canada-baggage-calculator/']
  ];
  for (const [src, dest] of spotChecks) {
    assert.equal(resolveSingleHopCanonicalRedirect(src), dest, `Redirect spot-check mismatch for ${src}`);
  }
  const bySource = new Map(audit.rules.map((r) => [r.source, r]));
  assert.equal(bySource.get('/terminal-maps/*')?.target, '/');
  assert.equal(bySource.get('/fr/terminal-maps/*')?.target, '/fr/');
  assert.equal(bySource.get('/zh/terminal-maps/*')?.target, '/zh/');
  assert.equal(bySource.get('/zh/guides')?.target, '/zh/airlines/');
  assert.equal(bySource.get('/fr/checkout')?.target, '/fr/pricing/');

  // Changelog parity across React + EN/FR/ZH SSR
  assert.ok(readRepoFile('src/pages/ChangelogPage.tsx').includes('December 17, 2026'), 'ChangelogPage missing EN Dec 17 entry');
  assert.ok(readRepoFile('src/pages/ChangelogPage.tsx').includes('17 décembre 2026'), 'ChangelogPage missing FR Dec 17 entry');
  assert.ok(readRepoFile('src/pages/ChangelogPage.tsx').includes('2026年12月17日'), 'ChangelogPage missing ZH Dec 17 entry');
  assert.ok(getPageHtmlContent('/changelog/', 'en-CA')?.bodyHtml.includes('December 17, 2026'), 'SSR EN changelog missing Dec 17');
  assert.ok(getPageHtmlContent('/fr/changelog/', 'fr-CA')?.bodyHtml.includes('17 décembre 2026'), 'SSR FR changelog missing Dec 17');
  assert.ok(getPageHtmlContent('/zh/changelog/', 'zh-Hans')?.bodyHtml.includes('2026 年 12 月 17 日'), 'SSR ZH changelog missing Dec 17');
});

// 31. Dec 18 Send-Back Fixes + 20-Airline Coverage Expansion (56 -> 76)
check('Dec 18 send-back & 76-airline expansion (Transat Eco Standard verdict, Save-to-Trip after guest dismissal, locale-persisted checker state, Delete Account menu, ZH copy, llms.txt, changelogs & 20 new carriers)', () => {
  // 1. Generalized included-fare verdict for carry-on-included / checked-paid fares (Transat Eco Standard + spot-check Air Canada NA Standard)
  for (const lang of ['en-CA', 'fr-CA', 'zh-Hans'] as AppLang[]) {
    const transatNa = buildAuditedMoneyCallout({
      airlineIdOrName: 'airtransat',
      fareFamilyId: 'standard',
      routeRegion: 'NORTH_AMERICA_SUN',
      context: 'personal-item-oversize',
      lang,
      personalItemHasDims: true
    });
    assert.ok(transatNa?.isIncludedFare, `Air Transat Eco Standard NA (${lang}) must return included-fare verdict card`);
    assert.ok(transatNa.secondaryNote && transatNa.secondaryNote.includes('40') && transatNa.secondaryNote.includes('100'), `Air Transat Eco Standard NA (${lang}) secondaryNote must list CAD $40 / +CAD $100`);

    const acNa = buildAuditedMoneyCallout({
      airlineIdOrName: 'aircanada',
      fareFamilyId: 'standard',
      routeRegion: 'NORTH_AMERICA_SUN',
      context: 'personal-item-oversize',
      lang,
      personalItemHasDims: true
    });
    assert.ok(acNa?.isIncludedFare, `Air Canada Standard NA (${lang}) must also return carry-on-included verdict card`);
    assert.ok(acNa.secondaryNote && acNa.secondaryNote.includes('45'), `Air Canada Standard NA (${lang}) secondaryNote must include checked fee`);

    const flairBare = buildAuditedMoneyCallout({
      airlineIdOrName: 'flair',
      fareFamilyId: 'bare',
      routeRegion: 'NORTH_AMERICA_SUN',
      context: 'personal-item-oversize',
      lang,
      personalItemHasDims: true
    });
    assert.ok(flairBare && !flairBare.isIncludedFare, `Flair Bare (${lang}) must retain headline money line`);
    assert.deepEqual(flairBare.numbers, [39, 49, 99], `Flair Bare (${lang}) audited numbers 39/49/99 must stay unchanged`);
  }

  // 2. Signed-in Save-to-Trip never suppressed by guest dismissal + confirms with link to trip
  const ctaSrc = readRepoFile('src/components/ResultConversionCallout.tsx');
  assert.ok(ctaSrc.includes('const effectiveDismissed = isSignedIn ? false : dismissed;'), 'Guest dismissal must never suppress signed-in Save to trip');
  assert.ok(ctaSrc.includes('save-to-trip-confirmation') && ctaSrc.includes('/dashboard?trip='), 'Save to trip must render visible confirmation with trip link');

  // 3. Checker & calculator state persistence across EN/FR/ZH locale switches
  assert.ok(readRepoFile('src/pages/PersonalItemCheckerPage.tsx').includes('gateready_personal_checker_state_v1'), 'PersonalItemCheckerPage must persist state across locales');
  assert.ok(readRepoFile('src/pages/BaggageFeeCalculatorPage.tsx').includes('gateready_fee_calculator_state_v1'), 'BaggageFeeCalculatorPage must persist state across locales');
  assert.ok(readRepoFile('src/pages/OutfitCalculatorPage.tsx').includes('gateready_outfit_calc_state_v1'), 'OutfitCalculatorPage must persist state across locales');
  assert.ok(readRepoFile('src/pages/CarryOnCheckerPage.tsx').includes('gateready_carryon_checker_state_v1'), 'CarryOnCheckerPage must persist state across locales');

  // 4. Delete Account & Erase Cloud Data surfaced in Header & TravelDashboard
  assert.ok(readRepoFile('src/components/Header.tsx').includes('Delete Account & Erase Cloud Data'), 'Header.tsx must expose Delete Account & Erase Cloud Data');
  assert.ok(readRepoFile('src/components/TravelDashboard.tsx').includes('Delete Account & Erase Cloud Data'), 'TravelDashboard.tsx must expose Delete Account & Erase Cloud Data');

  // 5. llms.txt reflects /zh/ mirror, 76 entries (75 active + 1 archived), 53 audited / 23 unverified, and Dec 18 date
  const llms = readRepoFile('public/llms.txt');
  for (const token of ['/zh/', 'zh-Hans', '/sitemap-zh.xml', '76 airline policy entries', '75 active carriers', '53 carriers with audited', '23 carriers without audited', 'December 18, 2026', 'December 23, 2026', '182 prerendered URLs', '/packing-list-apps-compared/', '/one-bag-every-airline/', '/best-baggage-fee-calculator/', '/check-luggage-against-airline-rules/']) {
    assert.ok(llms.includes(token), `public/llms.txt missing "${token}"`);
  }

  // 6. Changelogs (React + SSR EN/FR/ZH) include Dec 18 entry, 20 new carriers, skipped Scoot/Oman Air, and Porter official URL
  const changelogSrc = readRepoFile('src/pages/ChangelogPage.tsx');
  const enCl = getPageHtmlContent('/changelog/', 'en-CA')?.bodyHtml || '';
  const frCl = getPageHtmlContent('/fr/changelog/', 'fr-CA')?.bodyHtml || '';
  const zhCl = getPageHtmlContent('/zh/changelog/', 'zh-Hans')?.bodyHtml || '';
  for (const [label, body] of [
    ['ChangelogPage.tsx', changelogSrc],
    ['SSR EN changelog', enCl],
    ['SSR FR changelog', frCl],
    ['SSR ZH changelog', zhCl]
  ] as const) {
    assert.ok(body.includes('flyporter.com/en-ca/travel-information/baggage'), `${label} missing Porter official baggage URL`);
    assert.ok(body.includes('Scoot') && body.includes('Oman Air'), `${label} missing skipped candidate notes`);
    assert.ok(body.includes('AirAsia') && body.includes('Condor') && body.includes('ZIPAIR'), `${label} missing added carrier names`);
  }
  assert.ok(changelogSrc.includes('December 18, 2026') && changelogSrc.includes('18 décembre 2026') && changelogSrc.includes('2026年12月18日'));

  // 7. All 20 new carriers exist in EN/FR/ZH guides, calculators, and sitemaps
  const newSlugs = [
    'airasia-baggage', 'thai-airways-baggage', 'malaysia-airlines-baggage', 'egyptair-baggage',
    'royal-air-maroc-baggage', 'saudia-baggage', 'air-new-zealand-baggage', 'virgin-australia-baggage',
    'cebu-pacific-baggage', 'norwegian-air-baggage', 'brussels-airlines-baggage', 'aegean-airlines-baggage',
    'pegasus-airlines-baggage', 'flydubai-baggage', 'air-arabia-baggage', 'gulf-air-baggage',
    'zipair-baggage', 'jetstar-baggage', 'vueling-baggage', 'condor-baggage'
  ];
  const enSm = readRepoFile('public/sitemap-en.xml');
  const frSm = readRepoFile('public/sitemap-fr.xml');
  const zhSm = readRepoFile('public/sitemap-zh.xml');
  for (const slug of newSlugs) {
    assert.ok(getPageHtmlContent(`/airlines/${slug}/`, 'en-CA'), `Missing EN guide for ${slug}`);
    assert.ok(getPageHtmlContent(`/fr/airlines/${slug}/`, 'fr-CA'), `Missing FR guide for ${slug}`);
    assert.ok(getPageHtmlContent(`/zh/airlines/${slug}/`, 'zh-Hans'), `Missing ZH guide for ${slug}`);
    assert.ok(getPageHtmlContent(`/airlines/${slug}-calculator/`, 'en-CA'), `Missing EN calc for ${slug}`);
    assert.ok(getPageHtmlContent(`/fr/airlines/${slug}-calculator/`, 'fr-CA'), `Missing FR calc for ${slug}`);
    assert.ok(getPageHtmlContent(`/zh/airlines/${slug}-calculator/`, 'zh-Hans'), `Missing ZH calc for ${slug}`);
    assert.ok(enSm.includes(`/airlines/${slug}/`) && enSm.includes(`/airlines/${slug}-calculator/`), `EN sitemap missing ${slug}`);
    assert.ok(frSm.includes(`/fr/airlines/${slug}/`) && frSm.includes(`/fr/airlines/${slug}-calculator/`), `FR sitemap missing ${slug}`);
    assert.ok(zhSm.includes(`/zh/airlines/${slug}/`) && zhSm.includes(`/zh/airlines/${slug}-calculator/`), `ZH sitemap missing ${slug}`);
  }
});

// 32. Dec 19 IndexNow + trilingual packing-list comparison page (/packing-list-apps-compared/)
check('Dec 19 IndexNow key/script & trilingual packing-list comparison page (live counts, official links, banned claims, internal links)', () => {
  // 1. Public IndexNow hex key file exists and contains only the key
  const pubFiles = fs.readdirSync(path.join(ROOT, 'public'));
  const keyFile = pubFiles.find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  assert.ok(keyFile, 'Missing public/<32-hex>.txt IndexNow key file');
  const keyContent = readRepoFile(`public/${keyFile}`);
  assert.equal(keyContent, keyFile.replace(/\.txt$/, ''), 'IndexNow key file must contain only the key');

  // 2. Non-blocking deploy ping wired into deploy-worker.mjs & submit-indexnow.ts
  const deploySrc = readRepoFile('scripts/deploy-worker.mjs');
  const indexNowSrc = readRepoFile('scripts/submit-indexnow.ts');
  assert.ok(deploySrc.includes('submit-indexnow.ts') && deploySrc.includes('--non-blocking'), 'deploy-worker.mjs must run non-blocking IndexNow ping');
  assert.ok(indexNowSrc.includes('https://api.indexnow.org/indexnow') && indexNowSrc.includes('--first-submission'), 'submit-indexnow.ts must support IndexNow API and --first-submission');

  // 3. Comparison page EN/FR/ZH SSR, reciprocal hreflang, FAQPage JSON-LD, live counts, official links, zero banned claims
  const bannedPatterns = /most travelers|la plupart des voyageurs|大多数旅客|gate-change alert|boarding alert|connected to scale|camera scan|live flight data/i;
  for (const [lang, loc, checkedDate] of [
    ['en-CA', '/packing-list-apps-compared/', 'December 23, 2026'],
    ['fr-CA', '/fr/packing-list-apps-compared/', '23 décembre 2026'],
    ['zh-Hans', '/zh/packing-list-apps-compared/', '2026年12月23日']
  ] as const) {
    const page = getPageHtmlContent(loc, lang);
    assert.ok(page, `Missing SSR page for ${loc}`);
    const body = page.bodyHtml;
    assert.ok(body.includes(checkedDate), `${loc} missing checked date ${checkedDate}`);
    assert.ok(body.includes('https://www.packpnt.com/') && body.includes('https://packr.app/') && body.includes('https://www.quinnscape.com/PackingPro/'), `${loc} missing official competitor links`);
    assert.ok(body.includes(String(ACTIVE_AIRLINE_COUNT)) && body.includes(String(ARCHIVED_AIRLINE_COUNT)), `${loc} missing live airline counts`);
    assert.ok(body.includes('53') && body.includes('23'), `${loc} missing live personal-item dim counts`);
    assert.equal(bannedPatterns.test(body), false, `${loc} contains banned claim phrasing`);
    const hreflang = buildHreflangHtml(loc);
    assert.ok(
      hreflang.includes('hreflang="en-CA"') &&
        hreflang.includes('hreflang="fr-CA"') &&
        hreflang.includes('hreflang="zh-Hans"') &&
        hreflang.includes('hreflang="x-default"'),
      `${loc} missing reciprocal hreflang`
    );
    const graph = buildStructuredDataGraph(page.meta, lang);
    const faqNode = (graph['@graph'] as Array<Record<string, unknown>>).find((n) => n['@type'] === 'FAQPage') as
      | { mainEntity?: unknown[] }
      | undefined;
    assert.equal(faqNode?.mainEntity?.length, 4, `${loc} FAQPage JSON-LD must have 4 questions`);
  }

  // 4. Internal links from FAQ hub & Personal-Item Checker (EN/FR/ZH)
  for (const [lang, faqPath, picPath, expectedHref] of [
    ['en-CA', '/faq/', '/personal-item-checker/', '/packing-list-apps-compared/'],
    ['fr-CA', '/fr/faq/', '/fr/personal-item-checker/', '/fr/packing-list-apps-compared/'],
    ['zh-Hans', '/zh/faq/', '/zh/personal-item-checker/', '/zh/packing-list-apps-compared/']
  ] as const) {
    assert.ok(getPageHtmlContent(faqPath, lang)?.bodyHtml.includes(expectedHref), `${faqPath} missing link to ${expectedHref}`);
    assert.ok(getPageHtmlContent(picPath, lang)?.bodyHtml.includes(expectedHref), `${picPath} missing link to ${expectedHref}`);
  }
  assert.ok(readRepoFile('src/pages/FaqPage.tsx').includes('/packing-list-apps-compared/'), 'FaqPage.tsx missing link');
  assert.ok(readRepoFile('src/pages/PersonalItemCheckerPage.tsx').includes('/packing-list-apps-compared/'), 'PersonalItemCheckerPage.tsx missing link');

  // 5. Static non-slash 301 rules in _redirects keep dynamic rule count <= 40
  const redirects = readRepoFile('public/_redirects');
  assert.ok(redirects.includes('/packing-list-apps-compared /packing-list-apps-compared/ 301'));
  assert.ok(redirects.includes('/fr/packing-list-apps-compared /fr/packing-list-apps-compared/ 301'));
  assert.ok(redirects.includes('/zh/packing-list-apps-compared /zh/packing-list-apps-compared/ 301'));
});

check('33. Entry Forms registry: official gov URLs, timing math, multi-leg, EN/FR/ZH parity, no ETIAS', () => {
  // 1. Official gov domains only, https only, no ETIAS
  const allowedHostPattern = /(\.gov\.tw|\.go\.th|\.gov\.my|\.gov\.sg|\.go\.id|\.gov\.ph|\.go\.kr|\.go\.jp|\.gov\.kh|gov\.uk|cbp\.dhs\.gov|canada\.ca|homeaffairs\.gov\.au|immigration\.govt\.nz)$/;
  assert.ok(ENTRY_FORMS_REGISTRY.length >= 16, 'Expected all V1 arrival cards + travel authorisations');
  for (const form of ENTRY_FORMS_REGISTRY) {
    assert.ok(!/etias/i.test(form.id) && !/etias/i.test(form.formName), `ETIAS must never be listed in Entry Forms registry: ${form.id}`);
    const parsed = new URL(form.officialUrl);
    assert.equal(parsed.protocol, 'https:', `${form.id} must use https://`);
    assert.ok(allowedHostPattern.test(parsed.hostname), `${form.id} host ${parsed.hostname} is not an approved official government domain`);
    assert.ok(form.lastVerified && /^\d{4}-\d{2}-\d{2}$/.test(form.lastVerified), `${form.id} missing ISO lastVerified`);
    assert.ok(form.whoMustFile.en && form.whoMustFile.fr && form.whoMustFile.zh, `${form.id} missing trilingual whoMustFile`);
    assert.ok(form.filingWindow.en && form.filingWindow.fr && form.filingWindow.zh, `${form.id} missing trilingual filingWindow`);
    assert.ok(form.fee.en && form.fee.fr && form.fee.zh, `${form.id} missing trilingual fee`);
    if (form.isAuthorisation) {
      assert.ok(/does not guarantee entry/i.test(form.notes?.en || ''), `${form.id} authorisation must state approval does not guarantee entry`);
      assert.ok(/ne garantit pas l’entrée/i.test(form.notes?.fr || ''), `${form.id} FR authorisation must state approval does not guarantee entry`);
      assert.ok((form.notes?.zh || '').includes('不保证一定准予入境'), `${form.id} ZH authorisation must state approval does not guarantee entry`);
    }
    const combinedText = JSON.stringify(form);
    assert.equal(/we file for you|guaranteed entry|guarantee entry(?!\.)/i.test(combinedText.replace(/does not guarantee entry/gi, '')), false, `${form.id} contains banned claim wording`);
  }

  // 2. Taiwan TWAC 7-day filing window math
  const twForms = getEntryFormsForCountry('Taiwan');
  assert.equal(twForms.length, 1);
  assert.equal(twForms[0].formName, 'TWAC');
  assert.equal(twForms[0].windowDaysBefore, 7);
  assert.equal(twForms[0].isFree, true);
  const twFuture = computeFilingWindowState(twForms[0], '2027-01-10', 'en-CA', '2026-12-21');
  assert.equal(twFuture.state, 'OPENS_FUTURE');
  if (twFuture.state === 'OPENS_FUTURE') {
    assert.equal(twFuture.opensDateIso, '2027-01-03');
    assert.ok(twFuture.label.includes('Filing opens'), `Unexpected label: ${twFuture.label}`);
  }
  const twOpen = computeFilingWindowState(twForms[0], '2027-01-10', 'en-CA', '2027-01-06');
  assert.equal(twOpen.state, 'OPEN_NOW');
  assert.equal(computeFilingWindowState(twForms[0], undefined, 'en-CA', '2026-12-21').state, 'NO_DATE');

  // 3. Japan Visit Japan Web optional & combined
  const jpForms = getEntryFormsForCountry('Japan');
  assert.equal(jpForms.length, 1);
  assert.equal(jpForms[0].formName, 'Visit Japan Web');
  assert.equal(jpForms[0].isRequired, false);
  assert.ok(jpForms[0].coversCategories.includes('IMMIGRATION') && jpForms[0].coversCategories.includes('CUSTOMS'));

  // 4. South Korea e-Arrival Card + K-ETA with CHECK_EXEMPTION badge & exemption-check wording (no hard-coded end date)
  const krForms = getEntryFormsForCountry('South Korea');
  assert.equal(krForms.length, 2);
  const kEta = krForms.find((f) => f.formName === 'K-ETA');
  assert.ok(kEta, 'Missing South Korea K-ETA');
  assert.equal(kEta.requirementStatus, 'CHECK_EXEMPTION', 'K-ETA must use CHECK_EXEMPTION badge instead of REQUIRED');
  assert.equal(kEta.isRequired, false, 'K-ETA must not be flagged unconditionally required');
  assert.ok(kEta.fee.en.includes('KRW 10,000'), 'K-ETA fee must display KRW 10,000');
  assert.ok(kEta.whoMustFile.en.toLowerCase().includes('check whether your passport is currently exempt'));
  assert.equal(/dec(?:ember)?\s+31,\s*202[67]/i.test(JSON.stringify(kEta)), false, 'K-ETA must not hard-code exemption end date');

  // 4b. Jan 20, 2027 Taipei trip (city-only, as created by AddTripDialog) -> TWAC, "Filing opens Jan 13, 2027"
  const taipeiLegs = resolveEntryFormCountries({ destinationCity: 'Taipei', defaultArrivalDate: '2027-01-20' });
  assert.deepEqual(taipeiLegs.map((l) => l.country), ['Taiwan']);
  const taipeiWindow = computeFilingWindowState(twForms[0], taipeiLegs[0].arrivalDate, 'en-CA', '2026-12-21');
  assert.equal(taipeiWindow.state, 'OPENS_FUTURE');
  if (taipeiWindow.state === 'OPENS_FUTURE') {
    assert.equal(taipeiWindow.opensDateIso, '2027-01-13');
    assert.ok(taipeiWindow.label.includes('Jan 13, 2027'), `Unexpected Taipei filing-opens label: ${taipeiWindow.label}`);
  }

  // 5. UK ETA £20, US ESTA US$40.62, Canada eTA CAD 7, Cambodia e-Arrival verified 7 days
  assert.ok(getEntryFormsForCountry('United Kingdom')[0].fee.en.includes('£20'));
  assert.ok(getEntryFormsForCountry('United States')[0].fee.en.includes('US$40.62'));
  assert.ok(getEntryFormsForCountry('Canada')[0].fee.en.includes('CAD 7'));
  const khForms = getEntryFormsForCountry('Cambodia');
  assert.equal(khForms.length, 1);
  assert.equal(khForms[0].officialUrl, 'https://arrival.gov.kh/');
  assert.equal(khForms[0].isFree, true);

  // 6. Empty state for countries without online arrival form + multi-leg itinerary order
  assert.equal(getEntryFormsForCountry('France').length, 0);
  assert.equal(getEntryFormsForCountry('Peru').length, 0);
  const multiLeg = resolveEntryFormCountries({ destinationCountry: 'Taipei, Taiwan → Tokyo, Japan → Seoul, South Korea' });
  assert.deepEqual(multiLeg.map((l) => l.country), ['Taiwan', 'Japan', 'South Korea']);

  // 7. Scam guard, workspace Travel Documents wiring, Quick-Check query params, K-ETA labels & zero ETIAS under Entry Forms
  assert.ok(ENTRY_FORMS_SCAM_GUARD.en.includes('Arrival cards are free'));
  assert.ok(ENTRY_FORMS_SCAM_GUARD.fr.includes('gratuites'));
  assert.ok(ENTRY_FORMS_SCAM_GUARD.zh.includes('一律免费'));
  const cardSrc = readRepoFile('src/components/EntryRequirementsCard.tsx');
  assert.ok(cardSrc.includes('EntryFormsSection') && cardSrc.includes("params.set('destination'"));
  const docsSrc = readRepoFile('src/components/TravelDocumentsChecklist.tsx');
  assert.ok(
    docsSrc.includes('EntryFormsSection') &&
      docsSrc.includes("params.set('destination', dest)") &&
      docsSrc.includes("params.set('date', trip.departureDate.trim())"),
    'TravelDocumentsChecklist must render EntryFormsSection and pass destination/date query params'
  );
  const formsSrc = readRepoFile('src/components/EntryFormsSection.tsx');
  assert.ok(formsSrc.includes('No online arrival form found for'));
  assert.ok(formsSrc.includes('Check exemption') && formsSrc.includes('Vérifier l’exemption') && formsSrc.includes('核查豁免'));
  assert.equal(/ETIAS/i.test(formsSrc), false, 'EntryFormsSection must contain no ETIAS text');
  const epSrc = readRepoFile('src/pages/EntryRequirementsPage.tsx');
  assert.ok(
    epSrc.includes('EntryFormsSection') &&
      epSrc.includes("sp.get('destination')") &&
      epSrc.includes('arrivalDate={arrivalDate || undefined}') &&
      epSrc.includes('not yet in operation'),
    'EntryRequirementsPage must read destination/date query params and pass arrivalDate to EntryFormsSection'
  );
  const entryDbSrc = readRepoFile('src/data/entryRequirementsData.ts');
  assert.ok(entryDbSrc.includes('£20 fee'));
  assert.equal(entryDbSrc.includes('£10 fee'), false);
  assert.equal(/ETIAS/i.test(entryDbSrc), false, 'France Traveler Notice directly under Entry Forms must not contain ETIAS');
  assert.ok(readRepoFile('src/i18n/appFr.ts').includes('20 £'));
  assert.ok(readRepoFile('src/i18n/appZh.ts').includes('£20'));
  assert.equal(/ETIAS/i.test(readRepoFile('src/i18n/appFr.ts')), false, 'appFr France Traveler Notice must not contain ETIAS');
  assert.equal(/ETIAS/i.test(readRepoFile('src/i18n/appZh.ts')), false, 'appZh France Traveler Notice must not contain ETIAS');
  assert.ok(getEntryRequirementsHtml('en-CA').includes('ETIAS is not yet in operation'));
  assert.ok(getEntryRequirementsHtml('fr-CA').includes('n’est pas encore en vigueur'));
  assert.ok(getEntryRequirementsHtml('zh-Hans').includes('ETIAS 尚未启用'));
});

// 34. One Bag, Every Airline checker + official source transparency (75/75 active)
check('One Bag Every Airline checker & source transparency (75/75 official links, 53/23 personal honesty, AirAsia 70 lb / Air Canada 50 lb, EN/FR/ZH parity)', () => {
  assert.equal(ONE_BAG_ACTIVE_COUNT, 75, 'Expected 75 active airlines');
  assert.equal(ONE_BAG_SOURCE_URL_COUNT, 75, `Expected 75/75 active official source URLs, got ${ONE_BAG_SOURCE_URL_COUNT}`);
  assert.deepEqual(ONE_BAG_MISSING_SOURCE_AIRLINES, [], 'Expected zero active airlines missing official URL');

  const pCounts = getAuditedDimensionCountForType('PERSONAL');
  assert.equal(pCounts.audited, 53, 'Personal item audited count must stay 53');
  assert.equal(pCounts.unverified, 23, 'Personal item unverified count must stay 23');

  // Verify every unverified personal-item airline produces NOT_AUDITED (never guessed)
  for (const e of ONE_BAG_AIRLINE_ENTRIES.filter((x) => x.specs.PERSONAL.dimensionMode === 'NONE')) {
    const res = evaluateBagAgainstAirline(e, {
      bagType: 'PERSONAL', length: 40, width: 30, height: 15, packedWeight: 4, tareWeight: 0.7, dimensionUnit: 'CM', weightUnit: 'KG'
    });
    assert.equal(res.verdict, 'NOT_AUDITED', `${e.id} personal item must be NOT_AUDITED`);
  }

  // Spot-check AirAsia 70 lb checked cap vs Air Canada 50 lb Economy cap
  const airasia = ONE_BAG_AIRLINE_ENTRIES.find((x) => x.id === 'airasia')!;
  assert.equal(airasia.specs.CHECKED.weightCapLb, 70, 'AirAsia checked cap must be 70 lb');
  assert.equal(
    evaluateBagAgainstAirline(airasia, {
      bagType: 'CHECKED', length: 68, width: 45, height: 28, packedWeight: 28, tareWeight: 4, dimensionUnit: 'CM', weightUnit: 'KG'
    }).verdict,
    'FITS'
  );
  const aircanada = ONE_BAG_AIRLINE_ENTRIES.find((x) => x.id === 'aircanada')!;
  assert.equal(aircanada.specs.CHECKED.weightCapLb, 50, 'Air Canada Economy checked cap must be 50 lb');
  assert.equal(
    evaluateBagAgainstAirline(aircanada, {
      bagType: 'CHECKED', length: 68, width: 45, height: 28, packedWeight: 28, tareWeight: 4, dimensionUnit: 'CM', weightUnit: 'KG'
    }).verdict,
    'OVER'
  );
  assert.equal(
    evaluateBagAgainstAirline(aircanada, {
      bagType: 'CARRY_ON', length: 55, width: 36, height: 23, packedWeight: 8, tareWeight: 3, dimensionUnit: 'CM', weightUnit: 'KG'
    }).verdict,
    'FIT_WITH_CAVEAT'
  );

  // Spot-check Ryanair carry-on over by 3 cm depth (23 vs 20 cm)
  const ryanair = ONE_BAG_AIRLINE_ENTRIES.find((x) => x.id === 'ryanair')!;
  const ryRes = evaluateBagAgainstAirline(ryanair, {
    bagType: 'CARRY_ON', length: 55, width: 36, height: 23, packedWeight: 8, tareWeight: 3, dimensionUnit: 'CM', weightUnit: 'KG'
  });
  assert.equal(ryRes.verdict, 'GATE_CHECK_RISK');
  assert.equal(ryRes.dimOverByCm, 3);

  // Spot-check archived Spirit
  const spirit = ONE_BAG_AIRLINE_ENTRIES.find((x) => x.id === 'spirit')!;
  assert.equal(
    evaluateBagAgainstAirline(spirit, {
      bagType: 'CARRY_ON', length: 50, width: 35, height: 20, packedWeight: 6, tareWeight: 2, dimensionUnit: 'CM', weightUnit: 'KG'
    }).verdict,
    'ARCHIVED'
  );

  // URL param encode/decode round-trip
  const qs = encodeBagQueryParams({
    bagType: 'CARRY_ON', length: 55, width: 36, height: 23, packedWeight: 8.5, tareWeight: 3.1, dimensionUnit: 'CM', weightUnit: 'KG'
  }, 'Away Carry-On');
  const decoded = decodeBagQueryParams(`?${qs}`, 'en-CA');
  assert.ok(decoded && decoded.input.length === 55 && decoded.input.packedWeight === 8.5 && decoded.bagName === 'Away Carry-On');

  // EN/FR/ZH sitemaps + SSR + firestore.rules sync allowlist
  assert.ok(readRepoFile('public/sitemap-en.xml').includes('https://gateready.ca/one-bag-every-airline/'));
  assert.ok(readRepoFile('public/sitemap-fr.xml').includes('https://gateready.ca/fr/one-bag-every-airline/'));
  assert.ok(readRepoFile('public/sitemap-zh.xml').includes('https://gateready.ca/zh/one-bag-every-airline/'));
  assert.ok(getOneBagEveryAirlineHtml('en-CA').includes('official baggage policy ↗'));
  assert.ok(getOneBagEveryAirlineHtml('fr-CA').includes('politique bagages officielle'));
  assert.ok(getOneBagEveryAirlineHtml('zh-Hans').includes('官方行李政策'));
  const rulesSrc = readRepoFile('firestore.rules');
  assert.ok(rulesSrc.includes("'luggageLibrary'") && rulesSrc.includes("'unitPrefs'"));
});

check('35. GEO strike 2: index.html facts block, answer pages, TSA schema+CATSA, bag-size checker comparison, sitemaps, IndexNow', () => {
  // 1. index.html free of stale 42/55/56/Lynx counts & includes Dec 23 2026 facts block
  const indexHtml = readRepoFile('index.html');
  assert.equal(/55 active|42 airlines|56 airlines|lynx/i.test(indexHtml), false, 'index.html still contains stale airline count or Lynx');
  assert.ok(indexHtml.includes('75 active airlines + 1 archived'), 'index.html missing 75 active airlines + 1 archived');
  assert.ok(indexHtml.includes('December 23, 2026'), 'index.html JSON-LD missing December 23, 2026');

  // 2. Answer pages & TSA liquids checker emit BOTH FAQPage + SoftwareApplication (EN/FR/ZH)
  for (const [lang, paths, expectedDate] of [
    ['en-CA', ['/best-baggage-fee-calculator/', '/check-luggage-against-airline-rules/', '/tsa-liquids-checker/'], 'December 23, 2026'],
    ['fr-CA', ['/fr/best-baggage-fee-calculator/', '/fr/check-luggage-against-airline-rules/', '/fr/tsa-liquids-checker/'], '23 décembre 2026'],
    ['zh-Hans', ['/zh/best-baggage-fee-calculator/', '/zh/check-luggage-against-airline-rules/', '/zh/tsa-liquids-checker/'], '2026年12月23日']
  ] as const) {
    for (const p of paths) {
      const page = getPageHtmlContent(p, lang);
      assert.ok(page, `Missing SSR page for ${p}`);
      assert.ok(page.bodyHtml.includes(expectedDate), `${p} missing verified date ${expectedDate}`);
      const graph = buildStructuredDataGraph(page.meta, lang)['@graph'] as Array<Record<string, unknown>>;
      const types = new Set(graph.map((n) => n['@type']));
      assert.ok(types.has('FAQPage'), `${p} missing FAQPage schema`);
      assert.ok(types.has('SoftwareApplication'), `${p} missing SoftwareApplication schema`);
      const sw = graph.find((n) => n['@type'] === 'SoftwareApplication');
      assert.equal(sw?.dateModified, '2026-12-23', `${p} SoftwareApplication dateModified must be 2026-12-23`);
    }
    const tsaPath = lang === 'fr-CA' ? '/fr/tsa-liquids-checker/' : lang === 'zh-Hans' ? '/zh/tsa-liquids-checker/' : '/tsa-liquids-checker/';
    const tsaBody = getPageHtmlContent(tsaPath, lang)?.bodyHtml || '';
    assert.ok(/CATSA|ACSTA/.test(tsaBody) && /TSA/.test(tsaBody), `${tsaPath} missing TSA vs CATSA distinction`);
  }

  // 3. Standalone bag-size checker comparison + named competitor comparison on BOTH GEO answer pages (EN/FR/ZH)
  for (const [lang, loc] of [
    ['en-CA', '/packing-list-apps-compared/'],
    ['fr-CA', '/fr/packing-list-apps-compared/'],
    ['zh-Hans', '/zh/packing-list-apps-compared/']
  ] as const) {
    const body = getPageHtmlContent(loc, lang)?.bodyHtml || '';
    assert.ok(body.includes('https://carryonchecker.net/') && body.includes('79'), `${loc} missing CarryOnChecker (79)`);
    assert.ok(body.includes('https://carryonsizechecker.com/') && body.includes('195'), `${loc} missing CarryOnSizeChecker (195)`);
    assert.ok(body.includes('BaggageChecker'), `${loc} missing honest BaggageChecker note`);
  }

  for (const [lang, paths, expectedDate] of [
    ['en-CA', ['/best-baggage-fee-calculator/', '/check-luggage-against-airline-rules/'], 'December 23, 2026'],
    ['fr-CA', ['/fr/best-baggage-fee-calculator/', '/fr/check-luggage-against-airline-rules/'], '23 décembre 2026'],
    ['zh-Hans', ['/zh/best-baggage-fee-calculator/', '/zh/check-luggage-against-airline-rules/'], '2026年12月23日']
  ] as const) {
    for (const loc of paths) {
      const body = getPageHtmlContent(loc, lang)?.bodyHtml || '';
      assert.ok(body.includes('geo-competitor-comparison'), `${loc} missing geo-competitor-comparison section`);
      assert.ok(body.includes('BaggageChecker'), `${loc} missing BaggageChecker comparison`);
      assert.ok(body.includes('https://carryonchecker.net/') && body.includes('79'), `${loc} missing CarryOnChecker (79)`);
      assert.ok(body.includes('https://carryonsizechecker.com/') && body.includes('195'), `${loc} missing CarryOnSizeChecker (195)`);
      assert.ok(body.includes('https://www.packpnt.com/') && body.includes('PackPoint'), `${loc} missing PackPoint comparison`);
      assert.ok(body.includes(expectedDate), `${loc} missing comparison verified date ${expectedDate}`);
    }
  }

  // 4. Fee calculator immediate Save this in GateReady route (EN/FR/ZH + signup context)
  const feeCalcSrc = readRepoFile('src/pages/BaggageFeeCalculatorPage.tsx');
  assert.ok(feeCalcSrc.includes('ctaLabelEn="Save this in GateReady"'), 'BaggageFeeCalculatorPage missing EN Save this in GateReady');
  assert.ok(feeCalcSrc.includes('ctaLabelFr="Enregistrer dans GateReady"'), 'BaggageFeeCalculatorPage missing FR Save this in GateReady');
  assert.ok(feeCalcSrc.includes('ctaLabelZh="保存到 GateReady"'), 'BaggageFeeCalculatorPage missing ZH Save this in GateReady');
  assert.ok(feeCalcSrc.includes('hasUserInteracted={true}'), 'BaggageFeeCalculatorPage must show Save this in GateReady whenever a result is shown');
  assert.ok(feeCalcSrc.includes("tool: 'fee_calculator'") && feeCalcSrc.includes('savePendingToolSave('), 'BaggageFeeCalculatorPage must persist fee_calculator context across signup');

  // 5. Sitemaps + _redirects + IndexNow --geo-strike-2
  const redirects = readRepoFile('public/_redirects');
  for (const slug of ['best-baggage-fee-calculator', 'check-luggage-against-airline-rules']) {
    assert.ok(readRepoFile('public/sitemap-en.xml').includes(`https://gateready.ca/${slug}/`), `sitemap-en missing ${slug}`);
    assert.ok(readRepoFile('public/sitemap-fr.xml').includes(`https://gateready.ca/fr/${slug}/`), `sitemap-fr missing ${slug}`);
    assert.ok(readRepoFile('public/sitemap-zh.xml').includes(`https://gateready.ca/zh/${slug}/`), `sitemap-zh missing ${slug}`);
    assert.ok(redirects.includes(`/${slug} /${slug}/ 301`), `_redirects missing /${slug}`);
    assert.ok(redirects.includes(`/fr/${slug} /fr/${slug}/ 301`), `_redirects missing /fr/${slug}`);
    assert.ok(redirects.includes(`/zh/${slug} /zh/${slug}/ 301`), `_redirects missing /zh/${slug}`);
  }
  const indexNowSrc = readRepoFile('scripts/submit-indexnow.ts');
  assert.ok(indexNowSrc.includes('--geo-strike-2') && indexNowSrc.includes('/baggage-fee-calculator/'), 'submit-indexnow.ts missing --geo-strike-2 or /baggage-fee-calculator/');
});

let failed = 0;
for (const c of checks) {
  try {
    c.fn();
    console.log(`PASS: ${c.name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL: ${c.name}`);
    console.error(err);
  }
}

console.log(`\nVerification Summary: ${checks.length - failed}/${checks.length} checks passed.`);
if (failed > 0) {
  process.exit(1);
}
