/**
 * Page Metadata and Pre-Rendered Content Definitions
 * 
 * Strict compliance with GateReady facts:
 * - Brand: GateReady (gateready.ca)
 * - Owner: CSM App Holdings
 * - Support Contact: csmappholdings@gmail.com (ONLY contact method)
 * - Plans: Free CA$0, Silver CA$1.99/mo or CA$19.99/yr, Gold CA$3.99/mo or CA$29.99/yr, Platinum CA$4.99/mo or CA$39.99/yr
 * - 14-day money-back guarantee, checkout via Stripe
 * - Free signup = 7-day full Platinum trial, no card, returns to Free at day 7
 * - Guest trips in localStorage, Firebase for accounts, no data sale
 * - Referrals: 1 free month of Platinum for friend & referrer
 * - No invented addresses/phones: omitted from public pages until provided by owner
 */

import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES
} from '../data/airlineGuidesData';

export interface StaticPageMeta {
  path: string;
  title: string;
  description: string;
  keywords: string;
  heading: string;
  subheading: string;
  schemaType?: string;
}

export const STATIC_PAGES: Record<string, StaticPageMeta> = {
  '/about': {
    path: '/about/',
    title: 'About GateReady – Smart Trip Packing & Luggage Limit App',
    description: 'Learn about GateReady, the packing app by CSM App Holdings built to help travelers avoid unexpected airline baggage fees and audit suitcase tare weight.',
    keywords: 'about GateReady, luggage packing app, airline baggage fee checker, suitcase tare weight, CSM App Holdings, TSA 3-1-1 rules, departure readiness, luggage sizer guide',
    heading: 'About GateReady',
    subheading: 'Built for travelers who want to eliminate baggage fees and airport surprises.',
    schemaType: 'AboutPage'
  },
  '/pricing': {
    path: '/pricing/',
    title: 'Pricing & Plans – GateReady',
    description: 'GateReady plans: Free (CA$0), Silver (CA$1.99/mo), Gold (CA$3.99/mo), and Platinum (CA$4.99/mo) billed in CAD via Stripe with a 14-day guarantee.',
    keywords: 'GateReady pricing, packing app plans, baggage fee calculator subscription, Silver Gold Platinum travel plan, Stripe, luggage checklist cost, free travel trial',
    heading: 'Simple, Transparent Pricing',
    subheading: 'Free for basic travel, with affordable upgrades for unlimited bags, family packing, and cabin intel.',
    schemaType: 'ItemPage'
  },
  '/how-it-works': {
    path: '/how-it-works/',
    title: 'How It Works – GateReady Packing App Tour',
    description: `Step-by-step GateReady tour: suitcase tare deduction, TSA 3-1-1 & CATSA liquids audit, ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived), and departure countdown.`,
    keywords: 'how GateReady works, packing app tutorial, tare weight deduction, airline sizer dimensions, TSA CATSA liquids compliance, family packing list, departure countdown, luggage scale',
    heading: 'How GateReady Works',
    subheading: 'Your step-by-step packing companion from list creation to the boarding gate.',
    schemaType: 'HowTo'
  },
  '/demo': {
    path: '/demo/',
    title: 'Interactive Product Demo – GateReady',
    description: 'Explore GateReady before signing up: trip dashboard, tare weight meters, TSA 3-1-1 & CATSA liquids checklist audit, and privacy-safe QR bag tags.',
    keywords: 'GateReady demo, product walkthrough, luggage weight meter demo, tare weight deduction, TSA 3-1-1 CATSA checklist, emergency QR luggage tag',
    heading: 'See GateReady Inside Before You Sign Up',
    subheading: 'Explore the travel dashboard, bag weight meters, smart packing checklist, emergency QR tags, and departure readiness tools.',
    schemaType: 'WebPage'
  },
  '/faq': {
    path: '/faq/',
    title: 'Frequently Asked Questions – GateReady',
    description: 'Answers on GateReady packing checklists, 7-day Platinum trial, checked bag fee calculations, and US TSA 3-1-1 & Canadian CATSA rules.',
    keywords: 'GateReady FAQ, packing questions, baggage allowance answers, Platinum trial questions, TSA 3-1-1 CATSA liquids rule, overweight baggage fees, luggage tare weight help',
    heading: 'Frequently Asked Questions',
    subheading: 'Direct answers to the questions travelers ask most.',
    schemaType: 'FAQPage'
  },
  '/reviews': {
    path: '/reviews/',
    title: 'Traveler Reviews – GateReady',
    description: 'GateReady community review page. Verified traveler stories will appear here once submitted by active users via CSM App Holdings.',
    keywords: 'GateReady reviews, traveler testimonials, luggage packing app ratings, verified customer feedback, baggage fee savings, airline packing tool reviews',
    heading: 'Traveler Reviews',
    subheading: 'Be the first to share your GateReady packing story.',
    schemaType: 'WebPage'
  },
  '/contact': {
    path: '/contact/',
    title: 'Contact Support – GateReady',
    description: 'Contact the GateReady support team at CSM App Holdings for help with your account, baggage fee estimates, billing, or privacy inquiries.',
    keywords: 'contact GateReady, CSM App Holdings email, travel packing support, baggage fee app contact, csmappholdings@gmail.com, customer service GateReady',
    heading: 'Contact Support',
    subheading: 'We are here to help with your packing questions and account support.',
    schemaType: 'ContactPage'
  },
  '/privacy': {
    path: '/privacy/',
    title: 'Privacy Policy – GateReady',
    description: 'GateReady privacy policy. Guest trips stay in browser localStorage, accounts sync via Firebase, and we never sell or rent personal data.',
    keywords: 'GateReady privacy policy, travel data security, localStorage trip lists, Firebase authentication, traveler privacy rights, no data sale, GDPR privacy',
    heading: 'Privacy Policy',
    subheading: 'How your data is stored, synced, and protected.',
    schemaType: 'WebPage'
  },
  '/terms': {
    path: '/terms/',
    title: 'Terms of Service – GateReady',
    description: 'GateReady terms of service. Review planning tool disclaimers, CAD billing terms via Stripe, and our 14-day money-back guarantee.',
    keywords: 'GateReady terms of service, trip packing terms, Stripe billing, 14-day refund policy, baggage allowance disclaimer, user agreement GateReady',
    heading: 'Terms of Service',
    subheading: 'Clear, straightforward terms for using GateReady.',
    schemaType: 'WebPage'
  },
  '/cookies': {
    path: '/cookies/',
    title: 'Cookie & Local Storage Policy – GateReady',
    description: 'How GateReady uses browser localStorage and essential session cookies for trip checklists and account login without ad tracking.',
    keywords: 'GateReady cookies policy, browser localStorage, session cookies, traveler privacy, client-side storage, cookie consent GateReady',
    heading: 'Cookie & Storage Policy',
    subheading: 'Transparent information on browser storage and session cookies.',
    schemaType: 'WebPage'
  },
  '/refunds': {
    path: '/refunds/',
    title: 'Refund Policy & 14-Day Guarantee – GateReady',
    description: 'GateReady offers a 14-day money-back guarantee on all paid plans. Learn how refunds are processed via Stripe by CSM App Holdings.',
    keywords: 'GateReady refund policy, 14-day money-back guarantee, Stripe refund, subscription cancellation, risk-free trial refund, CSM App Holdings refunds',
    heading: 'Refund Policy',
    subheading: '14-day money-back guarantee on all paid GateReady plans.',
    schemaType: 'WebPage'
  },
  '/changelog': {
    path: '/changelog/',
    title: 'Changelog & Updates – GateReady',
    description: `Track recent GateReady releases, security updates, baggage fee database revisions across ${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airline guides, and packing tool fixes.`,
    keywords: 'GateReady changelog, product updates, baggage fee database updates, airline luggage rules revisions, release notes, version history GateReady',
    heading: 'What’s New in GateReady',
    subheading: 'A continuous log of product updates, feature refinements, and airline database revisions.',
    schemaType: 'WebPage'
  },
  '/security': {
    path: '/security/',
    title: 'Security Practices – GateReady',
    description: 'Learn how GateReady protects traveler data with Firebase Authentication, HTTPS/TLS encryption, and zero storage of credit card numbers.',
    keywords: 'GateReady security, Firebase Authentication, secure tokens, travel list encryption, data protection safeguards, cloud security, account safety',
    heading: 'Security & Data Protection',
    subheading: 'Factual information on our security practices and account safeguards.',
    schemaType: 'WebPage'
  },
  '/tsa-liquids-checker': {
    path: '/tsa-liquids-checker/',
    title: 'TSA 3-1-1 & CATSA Liquids Checker | GateReady',
    description: 'Rule-based US TSA 3-1-1 & Canadian CATSA carry-on liquids guide: 3.4 oz (100 mL) bottle limit, 1-quart or 1-liter bag rules, and exemptions.',
    keywords: 'TSA 3-1-1 liquids checker, TSA 3-1-1 rule, CATSA 100ml liquids rule, carry on liquids size limit, 3.4 oz toiletries rule, airport security liquid exemptions',
    heading: 'TSA 3-1-1 Liquids Checker & Carry-On Guide',
    subheading: 'Verify 3.4 oz (100 mL) bottle rules, Canadian CATSA 1-liter bag rules, and security exemptions before you pack.',
    schemaType: 'FAQPage'
  },
  '/carry-on-checker': {
    path: '/carry-on-checker/',
    title: `Carry-On Size & Weight Checker (${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT}) | GateReady`,
    description: `Check carry-on sizer dimensions, cabin weight caps, Basic/UltraBasic restrictions, and tare weight across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived).`,
    keywords: 'carry on size checker, carry on weight limit by airline, airline carry on sizer dimensions, personal item vs carry on, Air Canada WestJet Delta carry on limit',
    heading: 'Carry-On Size & Weight Checker',
    subheading: 'How airport gate sizers, weight caps, fare restrictions, and empty bag tare determine cabin pass or fail.',
    schemaType: 'FAQPage'
  },
  '/personal-item-checker': {
    path: '/personal-item-checker/',
    title: `Personal Item Size Checker (${ACTIVE_AIRLINE_COUNT} Active + ${ARCHIVED_AIRLINE_COUNT}) | GateReady`,
    description: `Check if your backpack or tote fits underseat personal-item limits across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived) in inches or cm before boarding.`,
    keywords: 'personal item size checker, airline personal item dimensions, underseat bag sizer, Flair personal item size, WestJet UltraBasic personal item, Air Transat underseat bag, Sun Country personal item limit',
    heading: `Personal-Item Size Checker (${ACTIVE_AIRLINE_COUNT} Active Airlines + ${ARCHIVED_AIRLINE_COUNT} Archived)`,
    subheading: `Check exact published L × W × H underseat bag limits in inches or cm across ${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airline guides before boarding.`,
    schemaType: 'WebApplication'
  },
  '/packing-list-7-day': {
    path: '/packing-list-7-day/',
    title: '7-Day Carry-On Packing List (5-4-3-2-1) | GateReady',
    description: 'Practical 7-day carry-on capsule packing list using the 5-4-3-2-1 method with item weights and suitcase tare math under 20–22 lb airline limits.',
    keywords: '7 day carry on packing list, 5-4-3-2-1 capsule wardrobe, one bag travel packing list, 7 day packing weight breakdown, carry on luggage weight math',
    heading: '7-Day Carry-On Packing List & Capsule Matrix',
    subheading: 'Pack 60 outfits into one carry-on bag using GateReady’s 5-4-3-2-1 capsule matrix and tare weight math.',
    schemaType: 'FAQPage'
  },
  '/outfit-calculator': {
    path: '/outfit-calculator/',
    title: 'How Many Outfits Do I Need? Trip Calculator | GateReady',
    description: 'Free outfit-count calculator for 1–30 night trips using 3-2-1, 3-3-3, and 5-4-3-2-1 capsule tiers with laundry adjustments and bag weight math.',
    keywords: 'how many outfits do I need for a trip, travel outfit calculator, 3-2-1 packing method, 3-3-3 capsule wardrobe, 5-4-3-2-1 packing rule, laundry packing list',
    heading: 'How Many Outfits Do I Need for a Trip?',
    subheading: 'Calculate exact garment counts for 1 to 30 nights using the 3-2-1, 3-3-3, and 5-4-3-2-1 capsule ladder.',
    schemaType: 'FAQPage'
  },
  '/cabin-intel': {
    path: '/cabin-intel/',
    title: `Aircraft Cabin Intel (${CABIN_INTEL_FAMILY_COUNT} Families) – GateReady`,
    description: `Reference overhead bin space, seat pitch and width, carry-on sizer fit, and power/Wi-Fi notes across ${CABIN_INTEL_FAMILY_COUNT} major aircraft families.`,
    keywords: 'aircraft cabin intel, overhead bin space, aircraft seat pitch width, Boeing 737 carry-on fit, Airbus A320 overhead bin, Airbus A380 cabin, Embraer E195 carry-on, regional jet gate check',
    heading: 'Aircraft Cabin Intel & Seat Dimensions',
    subheading: `Check overhead bin space, typical seat pitch and width, USB/AC power, and carry-on fit across ${CABIN_INTEL_FAMILY_COUNT} major commercial aircraft families.`,
    schemaType: 'WebApplication'
  },
  '/cash-or-card': {
    path: '/cash-or-card/',
    title: `Cash-or-Card Travel Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries) – GateReady`,
    description: `Free payment guide for ${CASH_OR_CARD_COUNTRY_COUNT} countries: card acceptance, daily cash suggestions, ATM and DCC fee tips, tipping norms, and cash-only expenses.`,
    keywords: 'cash or card travel guide, destination cash guide, tipping norms by country, dynamic currency conversion DCC ATM fees, contactless card acceptance',
    heading: `Cash-or-Card Destination Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`,
    subheading: `Free reference guide on card acceptance, suggested daily cash, tipping norms, and cash-only expenses across ${CASH_OR_CARD_COUNTRY_COUNT} destinations worldwide.`,
    schemaType: 'WebApplication'
  },
  '/packing-list-apps-compared': {
    path: '/packing-list-apps-compared/',
    title: 'Packing List Apps Compared (2026) | GateReady',
    description: `Honest comparison of GateReady, PackPoint, Packr, and Packing Pro: weather lists, pricing, ${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT} airline rules, and weight math.`,
    keywords: 'packing list apps compared, best packing list app, GateReady vs PackPoint, Packr vs PackPoint, Packing Pro alternative, airline baggage packing app',
    heading: 'Packing List Apps Compared',
    subheading: 'GateReady vs. PackPoint, Packr, and Packing Pro — checked directly against official sites and app-store listings.',
    schemaType: 'FAQPage'
  },
  '/one-bag-every-airline': {
    path: '/one-bag-every-airline/',
    title: `One Bag, Every Airline – Check ${ACTIVE_AIRLINE_COUNT} Airlines | GateReady`,
    description: `Enter bag dimensions and packed weight once to check fit, overages, audited fees, and official policy links across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived).`,
    keywords: 'will my carry-on fit, one bag every airline, bag size checker all airlines, luggage dimensions comparison, carry-on weight limit checker, personal item size check',
    heading: 'One Bag, Every Airline',
    subheading: `Check fit, overages, audited fee risks, and official policy source links across all ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived).`,
    schemaType: 'WebApplication'
  },
  '/best-baggage-fee-calculator': {
    path: '/best-baggage-fee-calculator/',
    title: 'Best Free Baggage Fee Calculator (2026) | GateReady',
    description: `Compare carry-on, checked & overweight fees across ${ACTIVE_AIRLINE_COUNT} active airlines + ${ARCHIVED_AIRLINE_COUNT} archived (verified Dec 23, 2026) with fare-family rules, free.`,
    keywords: 'best baggage fee calculator, free airline baggage fee calculator, compare checked bag fees, fare family baggage fees, Basic vs Standard bag fees',
    heading: 'Best Free Multi-Airline Baggage Fee Calculator',
    subheading: `Compare fare-family baggage fees across ${ACTIVE_AIRLINE_COUNT} active airlines + ${ARCHIVED_AIRLINE_COUNT} archived (verified Dec 23, 2026) with official policy links.`,
    schemaType: 'FAQPage'
  },
  '/check-luggage-against-airline-rules': {
    path: '/check-luggage-against-airline-rules/',
    title: 'Check Luggage Against Airline Rules | GateReady',
    description: `Verify personal item, carry-on, checked & liquids rules across ${ACTIVE_AIRLINE_COUNT} active airlines + ${ARCHIVED_AIRLINE_COUNT} archived (verified Dec 23, 2026), free no signup.`,
    keywords: 'check luggage against airline rules, check carry on size all airlines, airline bag size checker, personal item dimensions checker, TSA CATSA liquids check',
    heading: 'How to Check Luggage Against Airline Rules',
    subheading: `Run One Bag Every Airline, Personal-Item, Carry-On, and TSA / CATSA checks across ${ACTIVE_AIRLINE_COUNT} active airlines + ${ARCHIVED_AIRLINE_COUNT} archived.`,
    schemaType: 'FAQPage'
  }
};
