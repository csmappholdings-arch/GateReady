/**
 * Page Metadata and Pre-Rendered Content Definitions
 * 
 * Strict compliance with GateReady facts:
 * - Brand: GateReady (gateready.ca)
 * - Owner: CSM App Holdings
 * - Support Contact: csmappholdings@gmail.com (ONLY contact method)
 * - Plans: Free $0, Silver $1.99/mo or $19.99/yr, Gold $3.99/mo or $29.99/yr, Platinum $4.99/mo or $39.99/yr
 * - 14-day money-back guarantee, checkout via Lemon Squeezy
 * - Free signup = 7-day full Platinum trial, no card, returns to Free at day 7
 * - Guest trips in localStorage, Firebase for accounts, no data sale
 * - Referrals: 1 free month of Platinum for friend & referrer
 * - No invented addresses/phones: omitted from public pages until provided by owner
 */

import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';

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
    path: '/about',
    title: 'About GateReady – Smart Trip Packing & Luggage Limit App',
    description: 'Learn about GateReady, the packing app by CSM App Holdings built to help travelers avoid unexpected airline baggage fees and audit suitcase tare weight.',
    keywords: 'about GateReady, luggage packing app, airline baggage fee checker, suitcase tare weight, CSM App Holdings, TSA 3-1-1 rules, departure readiness, luggage sizer guide',
    heading: 'About GateReady',
    subheading: 'Built for travelers who want to eliminate baggage fees and airport surprises.',
    schemaType: 'AboutPage'
  },
  '/pricing': {
    path: '/pricing',
    title: 'Pricing & Plans – GateReady',
    description: 'Explore GateReady plans from Free ($0) to Silver ($1.99/mo), Gold ($3.99/mo), and Platinum ($4.99/mo). Includes 14-day money-back guarantee.',
    keywords: 'GateReady pricing, packing app plans, baggage fee calculator subscription, Silver Gold Platinum travel plan, Lemon Squeezy, luggage checklist cost, free travel trial',
    heading: 'Simple, Transparent Pricing',
    subheading: 'Free for basic travel, with affordable upgrades for unlimited bags, family packing, and terminal intel.',
    schemaType: 'ItemPage'
  },
  '/how-it-works': {
    path: '/how-it-works',
    title: 'How It Works – GateReady Packing App Tour',
    description: 'A step-by-step tour of GateReady: tare weight calculation, US TSA 3-1-1 & Canadian CATSA liquids compliance, 56-airline baggage allowance lookup, and departure countdown.',
    keywords: 'how GateReady works, packing app tutorial, tare weight deduction, airline sizer dimensions, TSA CATSA liquids compliance, family packing list, departure countdown, luggage scale',
    heading: 'How GateReady Works',
    subheading: 'Your step-by-step packing companion from list creation to the boarding gate.',
    schemaType: 'HowTo'
  },
  '/demo': {
    path: '/demo',
    title: 'Interactive Product Demo – GateReady',
    description: 'Explore GateReady inside before signing up: interactive trip dashboard, bag weight meters, suitcase tare deduction, TSA 3-1-1 & CATSA liquids checklist audit, and privacy-safe QR bag tags.',
    keywords: 'GateReady demo, product walkthrough, luggage weight meter demo, tare weight deduction, TSA 3-1-1 CATSA checklist, emergency QR luggage tag',
    heading: 'See GateReady Inside Before You Sign Up',
    subheading: 'Explore the travel dashboard, bag weight meters, smart packing checklist, emergency QR tags, and departure readiness tools.',
    schemaType: 'WebPage'
  },
  '/faq': {
    path: '/faq',
    title: 'Frequently Asked Questions – GateReady',
    description: 'Answers to common questions about GateReady packing checklists, 7-day Platinum trial, baggage fee calculations, and US TSA 3-1-1 & Canadian CATSA rules.',
    keywords: 'GateReady FAQ, packing questions, baggage allowance answers, Platinum trial questions, TSA 3-1-1 CATSA liquids rule, overweight baggage fees, luggage tare weight help',
    heading: 'Frequently Asked Questions',
    subheading: 'Direct answers to the questions travelers ask most.',
    schemaType: 'FAQPage'
  },
  '/reviews': {
    path: '/reviews',
    title: 'Traveler Reviews – GateReady',
    description: 'Verified traveler feedback and community reviews for GateReady.',
    keywords: 'GateReady reviews, traveler testimonials, luggage packing app ratings, verified customer feedback, baggage fee savings, airline packing tool reviews',
    heading: 'Traveler Reviews',
    subheading: 'Be the first to share your GateReady packing story.',
    schemaType: 'ItemPage'
  },
  '/contact': {
    path: '/contact',
    title: 'Contact Support – GateReady',
    description: 'Get in touch with the GateReady support team at CSM App Holdings. Email support for account, baggage fee estimate, or technical questions.',
    keywords: 'contact GateReady, CSM App Holdings email, travel packing support, baggage fee app contact, csmappholdings@gmail.com, customer service GateReady',
    heading: 'Contact Support',
    subheading: 'We are here to help with your packing questions and account support.',
    schemaType: 'ContactPage'
  },
  '/privacy': {
    path: '/privacy',
    title: 'Privacy Policy – GateReady',
    description: 'GateReady privacy policy. We store guest lists in your browser, sync accounts via Firebase, and never sell personal information.',
    keywords: 'GateReady privacy policy, travel data security, localStorage trip lists, Firebase authentication, traveler privacy rights, no data sale, GDPR privacy',
    heading: 'Privacy Policy',
    subheading: 'How your data is stored, synced, and protected.',
    schemaType: 'WebPage'
  },
  '/terms': {
    path: '/terms',
    title: 'Terms of Service – GateReady',
    description: 'GateReady terms of service. Review our trip planning tool guidelines, plan billing terms via Lemon Squeezy, and 14-day money-back guarantee.',
    keywords: 'GateReady terms of service, trip packing terms, Lemon Squeezy billing, 14-day refund policy, baggage allowance disclaimer, user agreement GateReady',
    heading: 'Terms of Service',
    subheading: 'Clear, straightforward terms for using GateReady.',
    schemaType: 'WebPage'
  },
  '/cookies': {
    path: '/cookies',
    title: 'Cookie & Local Storage Policy – GateReady',
    description: 'Information about how GateReady uses browser local storage and essential session cookies for trip lists and account authentication.',
    keywords: 'GateReady cookies policy, browser localStorage, session cookies, traveler privacy, client-side storage, cookie consent GateReady',
    heading: 'Cookie & Storage Policy',
    subheading: 'Transparent information on browser storage and session cookies.',
    schemaType: 'WebPage'
  },
  '/refunds': {
    path: '/refunds',
    title: 'Refund Policy & 14-Day Guarantee – GateReady',
    description: 'GateReady 14-day money-back guarantee on all paid plans. Learn how refunds are processed via Lemon Squeezy by CSM App Holdings.',
    keywords: 'GateReady refund policy, 14-day money-back guarantee, Lemon Squeezy refund, subscription cancellation, risk-free trial refund, CSM App Holdings refunds',
    heading: 'Refund Policy',
    subheading: '14-day money-back guarantee on all paid GateReady plans.',
    schemaType: 'WebPage'
  },
  '/changelog': {
    path: '/changelog',
    title: 'Changelog & Updates – GateReady',
    description: 'What is new in GateReady. Track recent releases, bug fixes, baggage fee database updates, and compliance enhancements.',
    keywords: 'GateReady changelog, product updates, baggage fee database updates, airline luggage rules revisions, release notes, version history GateReady',
    heading: 'What’s New in GateReady',
    subheading: 'A continuous log of product updates, feature refinements, and airline database revisions.',
    schemaType: 'WebPage'
  },
  '/security': {
    path: '/security',
    title: 'Security Practices – GateReady',
    description: 'Learn how GateReady protects user information with Firebase Authentication, encrypted token sessions, and zero storage of credit card data.',
    keywords: 'GateReady security, Firebase Authentication, secure tokens, travel list encryption, data protection safeguards, cloud security, account safety',
    heading: 'Security & Data Protection',
    subheading: 'Factual information on our security practices and account safeguards.',
    schemaType: 'WebPage'
  },
  '/tsa-liquids-checker': {
    path: '/tsa-liquids-checker',
    title: 'TSA 3-1-1 Liquids Checker & CATSA Carry-On Rules – GateReady',
    description: 'Rule-based TSA 3-1-1 and Canadian CATSA carry-on liquids guide: 3.4 oz (100 mL) bottle limit, 1 quart or 1 liter bag rule, item table, and medical exemptions.',
    keywords: 'TSA 3-1-1 liquids checker, TSA 3-1-1 rule, CATSA 100ml liquids rule, carry on liquids size limit, 3.4 oz toiletries rule, airport security liquid exemptions',
    heading: 'TSA 3-1-1 Liquids Checker & Carry-On Guide',
    subheading: 'Verify 3.4 oz (100 mL) bottle rules, Canadian CATSA 1-liter bag rules, and security exemptions before you pack.',
    schemaType: 'FAQPage'
  },
  '/carry-on-checker': {
    path: '/carry-on-checker',
    title: 'Carry-On Size & Weight Checker (56 Airlines) – GateReady',
    description: 'Check airline carry-on sizer dimensions, cabin weight caps, Basic/UltraBasic restrictions, and tare weight across US, Canadian, and international airlines.',
    keywords: 'carry on size checker, carry on weight limit by airline, airline carry on sizer dimensions, personal item vs carry on, Air Canada WestJet Delta carry on limit',
    heading: 'Carry-On Size & Weight Checker',
    subheading: 'How airport gate sizers, weight caps, fare restrictions, and empty bag tare determine cabin pass or fail.',
    schemaType: 'FAQPage'
  },
  '/packing-list-7-day': {
    path: '/packing-list-7-day',
    title: '7-Day Carry-On Packing List (5-4-3-2-1 Capsule) – GateReady',
    description: 'Practical 7-day carry-on capsule packing list using the 5-4-3-2-1 method with item weights and suitcase tare math under 20–22 lb airline limits.',
    keywords: '7 day carry on packing list, 5-4-3-2-1 capsule wardrobe, one bag travel packing list, 7 day packing weight breakdown, carry on luggage weight math',
    heading: '7-Day Carry-On Packing List & Capsule Matrix',
    subheading: 'Pack 40 outfits into one carry-on bag using GateReady’s 5-4-3-2-1 capsule matrix and tare weight math.',
    schemaType: 'FAQPage'
  },
  '/terminal-maps': {
    path: '/terminal-maps',
    title: 'Airport Terminal Maps (44 Major Hubs) – GateReady',
    description: 'Static reference airport terminal concourse schematics for 44 major hubs (47 terminals) across North America, Europe, and Asia. Locate water refill stations, accessible restrooms, power outlets, lounges, and transit exits by gate zone. LHR Terminal 5 free preview.',
    keywords: 'airport terminal maps, concourse amenity finder, airport water refill station, accessible airport restrooms, airport power outlets by gate, LHR Terminal 5 map',
    heading: 'Terminal Concourse Reference Maps',
    subheading: 'Static airport terminal schematics for 44 major hubs (47 terminals) across North America, Europe, and Asia — water refill stations, accessible restrooms, power outlets, lounges, and transit exits by gate zone.',
    schemaType: 'WebApplication'
  },
  '/cabin-intel': {
    path: '/cabin-intel',
    title: `Aircraft Cabin Intel & Seat Dimensions (${CABIN_INTEL_FAMILY_COUNT} Families) – GateReady`,
    description: `Static reference overhead bin space, seat pitch and width, carry-on sizer fit (21.5 x 15.5 x 9 in), and underseat outlet/Wi-Fi guides across ${CABIN_INTEL_FAMILY_COUNT} major aircraft families.`,
    keywords: 'aircraft cabin intel, overhead bin space, aircraft seat pitch width, Boeing 737 carry-on fit, Airbus A320 overhead bin, Airbus A380 cabin, Embraer E195 carry-on, regional jet gate check',
    heading: 'Aircraft Cabin Intel & Seat Dimensions',
    subheading: `Check overhead bin space, typical seat pitch and width, USB/AC power, and carry-on fit across ${CABIN_INTEL_FAMILY_COUNT} major commercial aircraft families.`,
    schemaType: 'WebApplication'
  },
  '/cash-or-card': {
    path: '/cash-or-card',
    title: `Global Cash-or-Card Payment Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries) – GateReady`,
    description: `Free destination payment guide across ${CASH_OR_CARD_COUNTRY_COUNT} countries: contactless card acceptance, daily cash budget recommendations, ATM and DCC fee traps, tipping norms, and cash-only items.`,
    keywords: 'cash or card travel guide, destination cash guide, tipping norms by country, dynamic currency conversion DCC ATM fees, contactless card acceptance',
    heading: `Cash-or-Card Destination Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`,
    subheading: `Free reference guide on card acceptance, suggested daily cash, tipping norms, and cash-only expenses across ${CASH_OR_CARD_COUNTRY_COUNT} destinations worldwide.`,
    schemaType: 'WebApplication'
  }
};
