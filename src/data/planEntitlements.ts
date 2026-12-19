// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from './airlineGuidesData';
export const TRIAL_CTA_LABEL = 'Start free — 7 days of Platinum, no card';
export const TRIAL_SECONDARY_CTA_LABEL = 'See plans';
export const TRIAL_DROP_NOTE = 'After day 7 you drop to Free — nothing is charged.';
export const TRIAL_TERMS_EXACT =
  '7-day full Platinum trial auto-activates on free signup, no card. After day 7 you drop to Free — nothing is charged.';
export const FEE_MATH_STATEMENT =
  'One overweight bag fee is $100–$150. Silver is CA$19.99/year — one avoided fee pays for 5+ years of Silver.';
export const FEE_MATH_YEARLY_FRAME =
  'Even if you only travel once a year, year-round Silver coverage pays for itself the moment it prevents one $100–$150 overweight bag fee.';

export interface PlanDefinition {
  id: 'FREE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  name: string;
  badge: string;
  monthlyPrice: number;
  yearlyPrice: number;
  formattedMonthly: string;
  formattedYearly: string;
  travelersCount: number; // 999 for unlimited
  activeTripsCount: number; // 999 for unlimited
  maxBags: number; // 999 for unlimited
  tagline: string;
  features: string[];
  popular?: boolean;
}

export const PLAN_DEFINITIONS: Record<'FREE' | 'SILVER' | 'GOLD' | 'PLATINUM', PlanDefinition> = {
  FREE: {
    id: 'FREE',
    name: 'Free Starter',
    badge: 'Starter',
    monthlyPrice: 0,
    yearlyPrice: 0,
    formattedMonthly: 'CA$0',
    formattedYearly: 'CA$0',
    travelersCount: 1,
    activeTripsCount: 1,
    maxBags: 2,
    tagline: 'Ideal for occasional travelers organizing basic trip preparation.',
    features: [
      '1 traveler',
      '1 active trip',
      '2 bags max (1 checked + 1 carry-on)',
      'Smart Luggage Scales',
      'TSA 3-1-1 liquids checker',
      `${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide) baggage lookup`,
      'Personal cloud sync (all your devices)'
    ]
  },
  SILVER: {
    id: 'SILVER',
    name: 'Silver',
    badge: 'Individual Travelers',
    monthlyPrice: 1.99,
    yearlyPrice: 19.99,
    formattedMonthly: 'CA$1.99',
    formattedYearly: 'CA$19.99',
    travelersCount: 1,
    activeTripsCount: 2,
    maxBags: 999,
    tagline: 'For solo flyers and business travelers who want unlimited bags, tare subtraction, and luggage tools.',
    features: [
      '1 traveler',
      '2 active trips',
      'Unlimited bags & scales',
      'Suitcase tare weight deduction',
      'Smart bag rebalance optimizer',
      'Emergency QR luggage recovery tags',
      'Aircraft cabin intelligence (10 aircraft families)',
      'Travel wallet (loyalty numbers & PNR codes)',
      'Printable PDF packing manifests',
      'Personal cloud sync (all your devices)'
    ]
  },
  GOLD: {
    id: 'GOLD',
    name: 'Gold',
    badge: 'Couples & Small Families',
    monthlyPrice: 3.99,
    yearlyPrice: 29.99,
    formattedMonthly: 'CA$3.99',
    formattedYearly: 'CA$29.99',
    travelersCount: 2,
    activeTripsCount: 999,
    maxBags: 999,
    tagline: 'For couples and small families who want unlimited trips and multi-traveler companion sync.',
    popular: true,
    features: [
      '2 travelers (couples & companions)',
      'Unlimited active trips',
      'Unlimited bags & luggage scales',
      'Companion sync (2 travelers)',
      'Everything in Silver included'
    ]
  },
  PLATINUM: {
    id: 'PLATINUM',
    name: 'Platinum All-Inclusive',
    badge: 'All-Inclusive',
    monthlyPrice: 4.99,
    yearlyPrice: 39.99,
    formattedMonthly: 'CA$4.99',
    formattedYearly: 'CA$39.99',
    travelersCount: 999,
    activeTripsCount: 999,
    maxBags: 999,
    tagline: 'For frequent flyers and large families who want total travel peace of mind.',
    features: [
      'Unlimited travelers & family members',
      'Unlimited active trips',
      'Unlimited bags & luggage scales',
      'Family sharing across unlimited devices',
      'Everything in Gold included'
    ]
  }
};
