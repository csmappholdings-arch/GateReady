import { PlainFaqItem } from './faqData';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES
} from './airlineGuidesData';

export interface GuideInternalLink {
  href: string;
  anchorText: string;
  summary: string;
}

export interface CarryOnWeightSectionData {
  heading: string;
  verifiedDate: string;
  officialLimitText: string;
  enforcementText: string;
  gatereadyTipText: string;
}

export interface SportsEquipmentRuleItem {
  label: string;
  detail: string;
}

export interface SportsEquipmentSectionData {
  heading: string;
  verifiedDate: string;
  intro: string;
  rules: SportsEquipmentRuleItem[];
  sourceUrl: string;
  sourceLabel: string;
}

export interface CabinBreakdownRow {
  cabin: string;
  carryOn: string;
  checkedAllowance: string;
  overweightCap: string;
}

export interface PorterFareComparisonRow {
  fareName: string;
  personalItem: string;
  carryOn: string;
  checkedBags: string;
  notes: string;
}

export const CALCULATOR_INTRO_COPY =
  `Calculate estimated checked bag fees, carry-on charges, and overweight surcharges across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide, ${TOTAL_AIRLINE_POLICY_ENTRIES} policy entries total) — completely free, with no account needed. Compare published baggage tables for Turkish Airlines, Air Canada, WestJet, Flair Airlines, and ${ACTIVE_AIRLINE_COUNT - 4} more active carriers before you pack.`;

export const SEARCH_STRENGTHENED_GUIDE_LINKS: GuideInternalLink[] = [
  {
    href: '/airlines/flair-airlines-baggage/',
    anchorText: 'Flair Airlines personal item size & baggage fees',
    summary: 'Free 17 x 13 x 6 in (43 x 33 x 15 cm) personal bag; Bare Fare, Canada/US/Sun online from CAD $39 carry-on & CAD $49 checked.'
  },
  {
    href: '/airlines/air-transat-baggage/',
    anchorText: 'Air Transat baggage fees, carry-on weight & personal item size',
    summary: '17 x 12 x 5 in personal item, 51 x 40 x 23 cm carry-on; Eco Budget Canada/US/Sun exclusions & CAD $40 1st checked.'
  },
  {
    href: '/airlines/westjet-baggage/',
    anchorText: 'WestJet baggage fees, UltraBasic rules & personal item size',
    summary: '16 x 13 x 6 in personal bag, UltraBasic rules, 22 x 14 x 9 in carry-on, and Econo prepaid on Canada/US/Sun from CAD $40 checked.'
  },
  {
    href: '/airlines/sun-country-airlines-baggage/',
    anchorText: 'Sun Country baggage fees, carry-on cost & personal item size',
    summary: 'Free 17 x 13 x 9 in (43 x 33 x 23 cm) personal item; US domestic/leisure online from ~$30 USD carry-on & ~$35 USD checked.'
  },
  {
    href: '/airlines/porter-airlines-baggage/',
    anchorText: 'Porter Airlines carry-on size & Basic vs Standard fares',
    summary: '21.5 x 15.5 x 9 in overhead carry-on rules, PorterClassic Basic exclusions, and PorterClassic Standard Canada/US CAD $35 checked.'
  },
  {
    href: '/airlines/finnair-baggage/',
    anchorText: 'Finnair baggage policy & 8 kg carry-on limit',
    summary: 'Combined 17.6 lbs (8 kg) cabin weight cap, Superlight vs Classic bags, and special sports gear rules.'
  },
  {
    href: '/airlines/singapore-airlines-baggage/',
    anchorText: 'Singapore Airlines baggage rules & 7 kg allowance',
    summary: 'Economy vs Business cabin-class baggage tables, 15.4 lbs (7 kg) carry-on cap, and sports equipment.'
  },
  {
    href: '/airlines/turkish-airlines-baggage/',
    anchorText: 'Turkish Airlines baggage policy & checked bag guide',
    summary: '17.6 lbs (8 kg) carry-on cap, 2 free 23 kg Americas bags, sports equipment rules, and fee calculator.'
  }
];

export const FLAIR_BAGGAGE_FAQS: PlainFaqItem[] = [
  {
    question: 'How much does Flair charge for a checked bag?',
    answer:
      'On unbundled Flair Bare Fare tickets on Canada, US & Sun routes, a 1st checked bag (up to 50 lbs / 23 kg and 62 linear in / 158 cm) starts at CAD $49 online, and a 2nd checked bag starts at CAD $69 online (higher at the airport). Checked bags weighing 51–70 lbs or exceeding 62 linear in incur a +CAD $99 overweight or oversize fee. Checked baggage may be included with Flair Bundle packages.'
  },
  {
    question: "What is Flair's personal item size?",
    answer:
      "Flair Airlines' maximum personal item size (personal bag) is 17 x 13 x 6 in (43 x 33 x 15 cm), with a weight limit of 15.5 lbs (7 kg). Every ticket includes one free personal item that fits completely underneath the seat in front of you."
  },
  {
    question: 'Does a personal bag count as carry-on on Flair?',
    answer:
      'No — on Flair Airlines, an under-seat personal bag (17 x 13 x 6 in / 43 x 33 x 15 cm, max 15.5 lbs / 7 kg) is separate from an overhead carry-on bag (21.5 x 15.5 x 9 in / 55 x 40 x 23 cm, max 22 lbs / 10 kg). Every Flair ticket includes one free personal item under the seat, whereas an overhead carry-on starts at CAD $39 online on Bare Fare tickets (included with Flair Bundle packages). If a personal bag exceeds 17 x 13 x 6 in or does not fit the gate sizer, agents require it to be paid for as a carry-on or checked bag at airport rates.'
  }
];

export const PORTER_BASIC_VS_STANDARD_ROWS: PorterFareComparisonRow[] = [
  {
    fareName: 'PorterClassic Basic',
    personalItem: '1 free personal item (17 x 13 x 6 in / 43 x 33 x 16 cm, under seat)',
    carryOn: 'Not included on Canada/US/Sun flights (CAD $35 gate fee); included on transatlantic flights',
    checkedBags: 'Canada/US: CAD $35 1st · CAD $50 2nd | Transatlantic: CAD $85 (€60) 1st · CAD $100 2nd (max 50 lbs / 23 kg)',
    notes: 'Personal item only on North America & Sun routes; overhead carry-on is included on Canada–Europe transatlantic flights.'
  },
  {
    fareName: 'PorterClassic Standard',
    personalItem: '1 free personal item (17 x 13 x 6 in / 43 x 33 x 16 cm, under seat)',
    carryOn: 'Included free (21.5 x 15.5 x 9 in / 55 x 40 x 23 cm, approx 20 lbs / 9 kg)',
    checkedBags: 'Canada/US: CAD $35 1st · CAD $50 2nd | Transatlantic: 1st bag included free · CAD $100 2nd (max 50 lbs / 23 kg)',
    notes: 'Includes both a personal item and an overhead carry-on bag across all routes, plus 1st checked bag free transatlantic.'
  },
  {
    fareName: 'PorterReserve',
    personalItem: '1 free personal item (17 x 13 x 6 in / 43 x 33 x 16 cm, under seat)',
    carryOn: 'Included free (21.5 x 15.5 x 9 in / 55 x 40 x 23 cm, approx 20 lbs / 9 kg)',
    checkedBags: '2 checked bags included free (max 50 lbs / 23 kg each)',
    notes: 'All-inclusive fare with overhead carry-on and 2 free checked bags across all routes.'
  }
];

export const SINGAPORE_CABIN_BREAKDOWN: CabinBreakdownRow[] = [
  {
    cabin: 'Economy Class',
    carryOn: '1 piece · max 15.4 lbs (7 kg) · up to 45.2 in (115 cm) total dimensions + 1 personal item (40 x 30 x 10 cm)',
    checkedAllowance: '25–30 kg (55–66 lbs) on weight-concept routes · 2 free bags up to 23 kg (50 lbs) each to/from USA & Canada',
    overweightCap: 'Max 32 kg (70 lbs) per single bag; +$100 overweight fee (51–70 lbs) on piece routes'
  },
  {
    cabin: 'Business Class',
    carryOn: '2 pieces · max 15.4 lbs (7 kg) each · up to 45.2 in (115 cm) each + 1 personal item',
    checkedAllowance: '40 kg (88 lbs) on weight-concept routes · 2 free bags up to 32 kg (70 lbs) each on USA & Canada routes',
    overweightCap: 'Max 32 kg (70 lbs) single-piece occupational safety limit'
  },
  {
    cabin: 'First Class / Suites',
    carryOn: '2 pieces · max 15.4 lbs (7 kg) each · up to 45.2 in (115 cm) each + 1 personal item',
    checkedAllowance: '50 kg on weight-concept routes · 2 free bags up to 32 kg (70 lbs) each on piece routes',
    overweightCap: 'Max 32 kg (70 lbs) single-piece occupational safety limit'
  }
];

export const JAL_CABIN_BREAKDOWN: CabinBreakdownRow[] = [
  {
    cabin: 'Economy / Premium Economy',
    carryOn: '1 carry-on bag (22 x 16 x 10 in / 55 x 40 x 25 cm) + 1 personal item · 22 lbs (10 kg) combined max',
    checkedAllowance: '2 free checked bags up to 50 lbs (23 kg) each (max 80 in / 203 cm total dimensions)',
    overweightCap: '+$100 overweight surcharge (51–70 lbs) on exceeded bags'
  },
  {
    cabin: 'Business / First Class',
    carryOn: '1 carry-on bag (22 x 16 x 10 in / 55 x 40 x 25 cm) + 1 personal item · 22 lbs (10 kg) combined max',
    checkedAllowance: '3 free checked bags up to 70 lbs (32 kg) each (max 80 in / 203 cm total dimensions)',
    overweightCap: 'Each bag capped at 70 lbs (32 kg) standard Business allowance'
  }
];

export const CARRY_ON_WEIGHT_LIMIT_SECTIONS: Record<string, CarryOnWeightSectionData> = {
  flair: {
    heading: 'Flair Airlines Carry-On Weight Limit',
    verifiedDate: 'November 26, 2026',
    officialLimitText:
      'Flair Airlines enforces a strict 22 lbs (10 kg) weight limit on paid overhead carry-on bags (up to 21.5 x 15.5 x 9 in / 55 x 40 x 23 cm) and a 15.5 lbs (7 kg) weight limit on your free under-seat personal bag / personal item (17 x 13 x 6 in / 43 x 33 x 15 cm).',
    enforcementText:
      'Airlines can weigh carry-on bags at check-in and at the gate; bags over the limit may need to be checked for an added fee.',
    gatereadyTipText:
      "GateReady's software weight meters add empty suitcase tare weight plus your packed items (no physical scale needed) so your personal bag stays under 15.5 lbs (7 kg) and your carry-on stays under 22 lbs (10 kg) before departure."
  },
  finnair: {
    heading: 'Finnair Carry-On Weight Limit',
    verifiedDate: 'November 27, 2026',
    officialLimitText:
      'Finnair caps carry-on weight at a combined 17.6 lbs (8 kg) across your overhead bag (21.6 x 15.7 x 9 in / 55 x 40 x 23 cm) and under-seat personal item (15.7 x 11.8 x 5.9 in / 40 x 30 x 15 cm) on Superlight and Classic fares (Superlight tickets permit only the under-seat personal bag unless a carry-on is added).',
    enforcementText:
      'Airlines can weigh carry-on bags at check-in and at the gate; bags over the limit may need to be checked for an added fee.',
    gatereadyTipText:
      "Use GateReady's software weight meters with bag tare weight enabled to estimate your roller and under-seat bag combined under Finnair's 17.6 lbs (8 kg) cap."
  },
  singapore: {
    heading: 'Singapore Airlines Carry-On Weight Limit',
    verifiedDate: 'November 27, 2026',
    officialLimitText:
      'Singapore Airlines enforces a strict 15.4 lbs (7 kg) carry-on weight limit per piece (45.2 in / 115 cm total dimensions): 1 carry-on piece in Economy and Premium Economy, and 2 pieces up to 15.4 lbs (7 kg) each in Business, First Class, and Suites, plus a small personal item (40 x 30 x 10 cm).',
    enforcementText:
      'Airlines can weigh carry-on bags at check-in and at the gate; bags over the limit may need to be checked for an added fee.',
    gatereadyTipText:
      "GateReady's software weight meters include empty roller tare weight automatically so heavy electronics or toiletries never push you past Singapore Airlines' 7 kg ceiling."
  },
  porter: {
    heading: 'Porter Airlines Carry-On Weight Limit',
    verifiedDate: 'November 27, 2026',
    officialLimitText:
      'Porter Airlines sets an approximate 20 lbs (9 kg) carry-on weight guideline on PorterClassic Standard and PorterReserve fares (21.5 x 15.5 x 9 in / 55 x 40 x 23 cm) and requires you to be able to lift your carry-on safely into the overhead bin unassisted. PorterClassic Basic allows a personal item only (17 x 13 x 6 in / 43 x 33 x 16 cm).',
    enforcementText:
      'Airlines can weigh carry-on bags at check-in and at the gate; bags over the limit may need to be checked for an added fee.',
    gatereadyTipText:
      "Tracking your packed bag on GateReady's software weight meters before leaving home helps confirm your overhead carry-on stays comfortable to lift within 20 lbs (9 kg)."
  },
  turkish: {
    heading: 'Turkish Airlines Carry-On Weight Limit',
    verifiedDate: 'November 27, 2026',
    officialLimitText:
      'Turkish Airlines limits cabin baggage to 17.6 lbs (8 kg) per piece (21.6 x 15.7 x 9 in / 55 x 40 x 23 cm): 1 piece in Economy Class and 2 pieces of 8 kg each in Business Class, alongside 1 under-seat personal item up to 8.8 lbs (4 kg) (15.7 x 11.8 x 5.9 in / 40 x 30 x 15 cm).',
    enforcementText:
      'Airlines can weigh carry-on bags at check-in and at the gate; bags over the limit may need to be checked for an added fee.',
    gatereadyTipText:
      "GateReady's software weight meters help you balance heavier items between your 8 kg cabin roller and checked bag before arriving at the check-in desk."
  },
  jal: {
    heading: 'Japan Airlines (JAL) Carry-On Weight Limit',
    verifiedDate: 'November 27, 2026',
    officialLimitText:
      'Japan Airlines (JAL) caps international cabin baggage at a combined 22 lbs (10 kg) for 1 overhead carry-on bag (22 x 16 x 10 in / 55 x 40 x 25 cm, max 115 cm / 45 in total dimensions) plus 1 under-seat personal item.',
    enforcementText:
      'Airlines can weigh carry-on bags at check-in and at the gate; bags over the limit may need to be checked for an added fee.',
    gatereadyTipText:
      "Calculate your empty suitcase tare weight and clothing totals with GateReady's software weight meters to keep your carry-on and personal item combined under 22 lbs (10 kg)."
  },
  jetblue: {
    heading: 'JetBlue Airways Carry-On Weight Limit',
    verifiedDate: 'November 27, 2026',
    officialLimitText:
      'JetBlue Airways currently has no weight limit published on carry-on bags (up to 22 x 14 x 9 in / 55.88 x 35.56 x 22.86 cm), provided you can lift your bag into the overhead compartment without assistance. Every fare including Blue Basic includes 1 carry-on and 1 personal item (17 x 13 x 8 in / 43.2 x 33 x 20.32 cm), though Blue Basic overhead space is subject to gate bin availability.',
    enforcementText:
      'Airlines can weigh carry-on bags at check-in and at the gate; bags over the limit may need to be checked for an added fee.',
    gatereadyTipText:
      "Even without a cabin weight cap on JetBlue, GateReady's software weight meters help ensure your checked suitcase stays under 50 lbs (22.68 kg) and that connecting partner flights do not catch an overweight cabin bag."
  }
};

export const SPORTS_EQUIPMENT_SECTIONS: Record<string, SportsEquipmentSectionData> = {
  singapore: {
    heading: 'Sports Equipment Rules',
    verifiedDate: 'November 27, 2026',
    intro:
      'Singapore Airlines accepts sports gear as checked baggage under its Non-Standard Baggage rules. Large equipment (such as golf bags, skis, surfboards, and bicycles) cannot go into the aircraft cabin as standard carry-on luggage.',
    rules: [
      {
        label: 'Free Checked Allowance Inclusion',
        detail:
          'Sporting equipment counts toward your ticket’s standard free checked baggage allowance (by weight on weight-concept routes or piece count on USA/Canada routes, where most sports equipment counts as 1 piece; canoes and kayaks count as 2 pieces).'
      },
      {
        label: 'Weight & Safety Limit',
        detail:
          'No single checked bag or sports item may exceed 32 kg (70 lbs) due to occupational health and safety limits. Standard excess baggage charges apply if your equipment pushes you past your ticket’s weight or piece allowance.'
      },
      {
        label: 'Packaging & Advance Notice',
        detail:
          'Equipment must be packed securely in a protective hard case or padded bag. Motorized or electrical kayak/canoe components are prohibited on passenger flights, and items exceeding 240 cm in length require advance notice to Singapore Airlines.'
      }
    ],
    sourceUrl: 'https://www.singaporeair.com/en_UK/us/flying-with-us/baggage/non-standard-baggage/',
    sourceLabel: 'Singapore Airlines Non-Standard Baggage Policy'
  },
  finnair: {
    heading: 'Sports Equipment Rules',
    verifiedDate: 'November 27, 2026',
    intro:
      'Finnair classifies skis, snowboards, golf clubs, and bicycles as special baggage, which are generally excluded from standard checked baggage allowances and require a separate extra-bag fee when pre-booked or checked at the airport.',
    rules: [
      {
        label: 'Skiing & Snowboard Equipment',
        detail:
          'A single ski bag holds one pair of skis or a snowboard plus poles, boots, and a helmet up to a standard 23 kg (50 lbs) limit. Skis longer than 220 cm (or 200 cm on ATR aircraft) require prior airline approval and oversized handling charges.'
      },
      {
        label: 'Golf Equipment',
        detail:
          'One golf bag containing clubs and golf shoes counts as special baggage up to 23 kg (50 lbs); items over 23 kg incur heavy-bag surcharges at the airport.'
      },
      {
        label: 'Bicycles & Pre-Booking',
        detail:
          'Bicycles must be dismantled and packed in a protective case or box, require prior Finnair approval due to aircraft capacity limits, and exclude restricted e-bikes with lithium batteries. Booking special baggage online via Manage Booking is less expensive than paying at the airport; Finnair Plus Platinum and Platinum Lumo members receive 1 free ski, golf, or diving set.'
      }
    ],
    sourceUrl: 'https://www.finnair.com/en/baggage-on-finnair-flights/special-baggage',
    sourceLabel: 'Finnair Special Baggage Policy'
  },
  turkish: {
    heading: 'Sports Equipment Rules',
    verifiedDate: 'November 27, 2026',
    intro:
      'Turkish Airlines carries sports equipment only as checked baggage in the cargo hold. Each sports set must be packed separately from regular clothing in a protective bag or case, capped at 23 kg per set, and registered at booking up to 2 hours before departure.',
    rules: [
      {
        label: 'Golf & Ski / Snowboard Equipment',
        detail:
          'Under published Turkish Airlines promotions running through December 31, 2026, one set of golf equipment or one set of ski/snowboard equipment (packed cleanly without personal clothing, max 23 kg) is transported free of charge on international flights; domestic routes or additional sets incur special sports fees.'
      },
      {
        label: 'Bicycles',
        detail:
          'Bicycles must be packed in sturdy boxes or cases with handlebars turned lengthwise, pedals removed, saddle lowered, and tires deflated if needed; battery-powered/motorized bikes are prohibited due to lithium-battery dangerous goods rules. Promotional free bicycle transport applies on eligible arrivals/departures for select Turkish destinations (through December 31, 2026).'
      },
      {
        label: 'Stopovers & Overweight Sets',
        detail:
          'Sets exceeding 23 kg are treated as additional equipment sets subject to special fees. Stopovers outside Türkiye incur an added EUR 30 handling fee per sports equipment item.'
      }
    ],
    sourceUrl: 'https://www.turkishairlines.com/en-us/any-questions/sports-equipment/',
    sourceLabel: 'Turkish Airlines Sports Equipment Policy'
  },
  jal: {
    heading: 'Sports Equipment Rules',
    verifiedDate: 'November 27, 2026',
    intro:
      'On Japan Airlines (JAL) international flights, most sports equipment (such as golf bags, skis, snowboards, bicycles, and diving gear) must be checked into the cargo hold in protective cases and counts toward your free checked baggage allowance.',
    rules: [
      {
        label: 'Allowance & Dimension Limits',
        detail:
          'Sports equipment fitting within your piece allowance (2 pieces up to 50 lbs / 23 kg each in Economy/Premium Economy; 3 pieces up to 70 lbs / 32 kg each in Business/First) and within 203 cm (80 in) total linear dimensions travels at no extra charge; oversized or extra pieces incur standard excess fees.'
      },
      {
        label: 'Surfboards & Windsurfing Boards',
        detail:
          'Surfboards and windsurfing equipment generally cannot be included in the standard free baggage allowance and require special handling fees.'
      },
      {
        label: 'International Japan-Bound Waiver Campaign',
        detail:
          'Through March 31, 2027, JAL exempts the excess baggage fee for 1 extra piece of eligible ski/snowboard, golf, cycling, or diving equipment on qualifying Japan-bound itineraries issued outside Japan when registered by contacting JAL at least 1 day prior to departure (standard class weight caps still apply).'
      }
    ],
    sourceUrl: 'https://www.jal.co.jp/jp/en/inter/baggage/checked/sporting/',
    sourceLabel: 'Japan Airlines Sporting Goods Policy'
  }
};
