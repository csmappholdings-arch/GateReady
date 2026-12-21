// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
// Static Airline Fare Family Definitions for the 76 Allowance Engine Airlines
// Brand rule: Static reference from published airline tables. Never claim live pricing or live availability.
// Default family is each carrier's standard / main cabin fare (not unbundled basic).

import { BaggageRouteRegion, getRouteRegionShortLabel } from './routeRegions';
import { AppLang } from '../i18n/config';

export interface AirlineFareFamilyVariant {
  name?: string;
  includedCheckedBags?: number;
  firstCheckedFee?: number;
  secondCheckedFee?: number;
  carryOnAllowed?: boolean;
  carryOnFee?: number;
  carryOnRestrictionNotice?: string | undefined;
  fareNote?: string;
  checkedWeightCapLbs?: number;
}

export interface AirlineFareFamily {
  id: string; // e.g. 'standard', 'basic', 'flex', 'business'
  name: string; // User-facing label: e.g. "Main Cabin / Standard Economy", "UltraBasic / Basic Economy", "SAS Go Light", "SAS Go"
  isDefault?: boolean; // Default standard fare family
  includedCheckedBags: number; // 0, 1, 2
  firstCheckedFee: number; // fee if not included in fare
  secondCheckedFee: number; // fee for 2nd checked bag
  carryOnAllowed: boolean; // false if overhead carry-on restricted
  carryOnFee: number; // fee if ULCC charges for carry-on
  carryOnRestrictionNotice?: string; // e.g. "No overhead carry-on allowed (under-seat personal item only)"
  fareNote: string; // Explanatory note matching this specific family
  variesByFare?: boolean;
  checkedWeightCapLbs?: number; // Explicit per-bag checked weight cap (defaults to 50 lbs / 23 kg; Business or AC Premium Economy = 70 lbs / 32 kg)
  regionalVariants?: Partial<Record<BaggageRouteRegion, AirlineFareFamilyVariant>>;
}

export const AIRLINE_FARE_FAMILIES_DATA: Record<string, AirlineFareFamily[]> = {
  // ================= CANADA (5) =================
  aircanada: [
    {
      id: 'standard',
      name: 'Standard Economy',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: 1st checked bag is $45 CAD, 2nd bag is $60 CAD. Includes 1 free overhead carry-on roller + personal item.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 120,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Standard Economy includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $120 CAD.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 120,
          fareNote: 'Canada / US ↔ Asia & Pacific: Standard Economy includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $120 CAD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 120,
          fareNote: 'Canada / US ↔ South America: Standard Economy includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $120 CAD.'
        }
      }
    },
    {
      id: 'basic',
      name: 'Basic Economy',
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 60,
      carryOnAllowed: false,
      carryOnFee: 65,
      carryOnRestrictionNotice: 'No overhead carry-on on North America/Sun flights (personal item only). $65 CAD gate-check fee.',
      fareNote: 'Basic Economy on North America & Sun routes includes personal item only (no overhead carry-on). 1st checked bag $45 CAD, 2nd $60 CAD.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 90,
          secondCheckedFee: 120,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Basic Economy includes a free overhead carry-on + personal item. 1st checked bag is $90 CAD, 2nd bag is $120 CAD.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 90,
          secondCheckedFee: 120,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'Canada / US ↔ Asia & Pacific: Basic Economy includes a free overhead carry-on + personal item. 1st checked bag is $90 CAD, 2nd bag is $120 CAD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 0,
          firstCheckedFee: 90,
          secondCheckedFee: 120,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'Canada / US ↔ South America: Basic Economy includes a free overhead carry-on + personal item. 1st checked bag is $90 CAD, 2nd bag is $120 CAD.'
        }
      }
    },
    {
      id: 'flex',
      name: 'Economy Flex',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: Economy Flex includes 1 free checked bag (50 lbs / 23 kg) + free overhead carry-on. 2nd checked bag is $60 CAD.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 120,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Economy Flex includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $120 CAD.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 120,
          fareNote: 'Canada / US ↔ Asia & Pacific: Economy Flex includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $120 CAD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 120,
          fareNote: 'Canada / US ↔ South America: Economy Flex includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $120 CAD.'
        }
      }
    },
    {
      id: 'latitude',
      name: 'Comfort / Latitude',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Comfort and Latitude fares include 2 free checked bags (up to 50 lbs / 23 kg each) + free carry-on across all route regions.'
    },
    {
      id: 'premium_economy',
      name: 'Premium Economy',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Air Canada Premium Economy includes 2 free checked bags up to 70 lbs (32 kg) each + free carry-on across North America & international routes.'
    },
    {
      id: 'business',
      name: 'Business Class / Signature',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class / Signature Class includes 2 free checked bags up to 70 lbs (32 kg) each + priority baggage across all routes.'
    }
  ],

  westjet: [
    {
      id: 'standard',
      name: 'Econo',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 40,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: Econo includes free overhead carry-on + personal item. 1st checked bag starts around $40 CAD prepaid ($35–$45 prepaid / $50–$59 check-in), 2nd bag ~$60 CAD prepaid.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 45,
          secondCheckedFee: 110,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Econo charges ~$45 CAD prepaid for 1st checked bag ($60 check-in / $70 airport) and $110 CAD prepaid for 2nd bag. Free carry-on included.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 110,
          fareNote: 'Canada / US ↔ Asia (Transpacific): Econo includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $110 CAD prepaid.'
        }
      }
    },
    {
      id: 'econoflex',
      name: 'EconoFlex',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: EconoFlex includes 1 free checked bag (50 lbs / 23 kg) + free overhead carry-on. 2nd checked bag is ~$60 CAD prepaid.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 110,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): EconoFlex includes 1 free checked bag + free carry-on. 2nd checked bag is $110 CAD prepaid.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 110,
          fareNote: 'Canada / US ↔ Asia (Transpacific): EconoFlex includes 1 free checked bag + free carry-on. 2nd checked bag is $110 CAD prepaid.'
        }
      }
    },
    {
      id: 'ultrabasic',
      name: 'UltraBasic',
      includedCheckedBags: 0,
      firstCheckedFee: 50,
      secondCheckedFee: 75,
      carryOnAllowed: false,
      carryOnFee: 65,
      carryOnRestrictionNotice: 'No overhead carry-on allowed on Canada/US/Sun flights (under-seat personal item only).',
      fareNote: 'North America & Sun flights: UltraBasic does NOT include an overhead carry-on (under-seat personal item only). Checked bags $45–$55+ prepaid 1st, $70–$83 2nd.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 80,
          secondCheckedFee: 110,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): UltraBasic includes 1 free overhead carry-on + personal item on transatlantic flights. 1st checked bag is $80 CAD prepaid, 2nd is $110 CAD prepaid.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 80,
          secondCheckedFee: 110,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'Canada / US ↔ Asia (Transpacific): UltraBasic includes 1 free overhead carry-on + personal item on transpacific flights. 1st checked bag is $80 CAD prepaid, 2nd is $110 CAD prepaid.'
        }
      }
    },
    {
      id: 'premium',
      name: 'Premium / Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Premium and Business fares include 2 free checked bags (50 lbs Premium / 70 lbs Business) + free carry-on across all routes.'
    }
  ],

  porter: [
    {
      id: 'standard',
      name: 'PorterClassic Standard',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 35,
      secondCheckedFee: 50,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: PorterClassic Standard includes free overhead carry-on. 1st checked bag $35 CAD online, 2nd $50 CAD.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): PorterClassic Standard includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag CAD $100.'
        }
      }
    },
    {
      id: 'basic',
      name: 'PorterClassic Basic',
      includedCheckedBags: 0,
      firstCheckedFee: 35,
      secondCheckedFee: 50,
      carryOnAllowed: false,
      carryOnFee: 0,
      carryOnRestrictionNotice: 'Overhead carry-on bag is not included (personal under-seat item only). $35 CAD fee to check at gate.',
      fareNote: 'North America & Sun flights: PorterClassic Basic excludes overhead carry-on (personal item only). 1st checked bag $35 CAD online.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 85,
          secondCheckedFee: 100,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): PorterClassic Basic includes 1 overhead carry-on + personal item. 1st checked bag CAD $85 (€60), 2nd checked bag CAD $100.'
        }
      }
    },
    {
      id: 'flexible',
      name: 'PorterClassic Flexible / Freedom',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 50,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'PorterClassic Flexible & Freedom include 1 free checked bag (50 lbs / 23 kg) + free carry-on across North America & Sun routes. 2nd bag ~$50 CAD.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): PorterClassic Flexible & Freedom include 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag CAD $100.'
        }
      }
    },
    {
      id: 'reserve',
      name: 'PorterReserve',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'PorterReserve all-inclusive fare includes 2 checked bags (Included) + free carry-on across all routes.'
    }
  ],

  airtransat: [
    {
      id: 'standard',
      name: 'Eco Standard',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 40,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Canada / US & Sun flights: Eco Standard includes 1 free carry-on (51 x 40 x 23 cm) + personal item. Checked bags ~$40 CAD prepaid online ($62.50 Canada/US / $55 South airport 1st, $78.25–$95 2nd).',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 145,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Eco Standard includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $145 CAD (airport / <24h; lower if prepaid >24h).'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 145,
          fareNote: 'Canada / US ↔ Peru & Brazil (South America): Eco Standard includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $145 CAD.'
        }
      }
    },
    {
      id: 'ecobudget',
      name: 'Eco Budget',
      includedCheckedBags: 0,
      firstCheckedFee: 40,
      secondCheckedFee: 55,
      carryOnAllowed: false,
      carryOnFee: 0,
      carryOnRestrictionNotice: 'Eco Budget excludes overhead carry-on on Canada, US & Sun flights (personal under-seat item only).',
      fareNote: 'Canada / US & Sun flights: Eco Budget includes personal item only (no overhead carry-on) and 0 checked bags (~$40 CAD prepaid online; $62.50 Canada/US / $55 South at airport).',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 100,
          secondCheckedFee: 145,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Eco Budget includes 1 free overhead carry-on + personal item; 0 checked bags included ($100 CAD 1st / $145 CAD 2nd within 24h/airport; cheaper prepaid >24h).'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 0,
          firstCheckedFee: 100,
          secondCheckedFee: 145,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'Canada / US ↔ Peru & Brazil (South America): Eco Budget includes 1 free overhead carry-on; 0 checked bags included ($100 CAD 1st / $145 CAD 2nd within 24h/airport).'
        }
      }
    },
    {
      id: 'ecoflex',
      name: 'Eco Flex',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Eco Flex includes 1 free checked bag (50 lbs / 23 kg) + free carry-on on all Air Transat routes. 2nd bag ~$55 CAD prepaid North America/Sun ($145 CAD Europe/Peru/Brazil).',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 145,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Eco Flex includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $145 CAD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 145,
          fareNote: 'Canada / US ↔ Peru & Brazil (South America): Eco Flex includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $145 CAD.'
        }
      }
    },
    {
      id: 'club',
      name: 'Club Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Club Class includes 2 free checked bags up to 70 lbs (32 kg) each + free carry-on + priority boarding across all routes.'
    }
  ],

  flair: [
    {
      id: 'basic',
      name: 'Bare Fare (Unbundled)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 49,
      secondCheckedFee: 69,
      carryOnAllowed: false,
      carryOnFee: 39,
      carryOnRestrictionNotice: 'ULCC unbundled: Carry-on roller costs ~$39 CAD. Only a small personal item (17 x 13 x 6 in) is free.',
      fareNote: 'Flair Bare Fare: Unbundled ultra-low-cost. Carry-on bag starts at $39 CAD online; 1st checked bag ~$49 CAD, 2nd ~$69 CAD.'
    },
    {
      id: 'bundle',
      name: 'Bundle / Big Forward Seat',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 69,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Flair Bundle packages include 1 carry-on roller + 1 checked bag (Included).'
    }
  ],

  // ================= USA (11) =================
  delta: [
    {
      id: 'standard',
      name: 'Main Cabin',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: Main Cabin charges $45 USD 1st checked bag, $55 USD 2nd checked bag. Free carry-on included.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Europe (Transatlantic): Main Cabin includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Asia & Pacific: Main Cabin includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ South America: Main Cabin includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        }
      }
    },
    {
      id: 'basic',
      name: 'Basic Economy',
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: Delta Basic Economy includes free overhead carry-on + personal item. Checked bags: $45 USD 1st, $55 USD 2nd.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 75,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Europe (Transatlantic): Basic Economy charges $75 USD for 1st checked bag and $100 USD for 2nd checked bag. Free carry-on included.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Asia & Pacific: Basic Economy includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 0,
          firstCheckedFee: 60,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ South America: Basic Economy charges $60 USD for 1st checked bag and $100 USD for 2nd bag. Free carry-on included.'
        }
      }
    },
    {
      id: 'comfort_plus',
      name: 'Delta Comfort+',
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: Delta Comfort+ charges $45 USD 1st checked bag, $55 USD 2nd checked bag. Free carry-on + dedicated bin space.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Europe (Transatlantic): Delta Comfort+ includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Asia & Pacific: Delta Comfort+ includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ South America: Delta Comfort+ includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        }
      }
    },
    {
      id: 'premium_select',
      name: 'Delta Premium Select',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 50,
      fareNote: 'Delta Premium Select includes 2 free checked bags up to 50 lbs (23 kg) each + free carry-on on international long-haul routes.'
    },
    {
      id: 'first',
      name: 'First Class / Delta One',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'First Class & Delta One include 2 free checked bags up to 70 lbs (32 kg) each across all routes.'
    }
  ],

  american: [
    {
      id: 'standard',
      name: 'Main Cabin',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: Main Cabin charges $45 USD 1st bag online ($50 airport), $55 USD 2nd bag online ($60 airport). Free carry-on included.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Europe (Transatlantic): Main Cabin includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Asia & Pacific: Main Cabin includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ South America: Main Cabin includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        }
      }
    },
    {
      id: 'basic',
      name: 'Basic Economy',
      includedCheckedBags: 0,
      firstCheckedFee: 50,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: Basic Economy includes 1 free carry-on + personal item. Checked bags: $50 USD 1st online ($55 airport), $60 USD 2nd.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 85,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Europe (Transatlantic): Basic Economy charges $85 USD for 1st checked bag and $100 USD for 2nd bag. Free carry-on included.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Asia & Pacific: Basic Economy includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 0,
          firstCheckedFee: 70,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ South America: Basic Economy charges $70 USD for 1st checked bag and $100 USD for 2nd bag. Free carry-on included.'
        }
      }
    },
    {
      id: 'premium_economy',
      name: 'Premium Economy',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 50,
      fareNote: 'American Airlines Premium Economy includes 2 free checked bags up to 50 lbs (23 kg) each + free carry-on.'
    },
    {
      id: 'business_first',
      name: 'Business / First Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business and First Class include 2–3 free checked bags up to 70 lbs (32 kg) each across all routes.'
    }
  ],

  united: [
    {
      id: 'standard',
      name: 'Economy / Main Cabin',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America & Sun flights: Economy charges $45 USD 1st bag prepaid ($50 airport), $55 USD 2nd bag prepaid ($60 airport). Free overhead carry-on included.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Europe (Transatlantic): Economy includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ Asia & Pacific: Economy includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'US / Canada ↔ South America: Economy includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $100 USD.'
        }
      }
    },
    {
      id: 'basic',
      name: 'Basic Economy',
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 55,
      carryOnAllowed: false,
      carryOnFee: 75,
      carryOnRestrictionNotice: 'Overhead carry-on roller NOT permitted on domestic US & North America flights (personal under-seat item only; $75 gate-handling fee if brought).',
      fareNote: 'North America & Sun flights: United Basic Economy allows personal item only (no overhead carry-on unless Premier/cardholder). $45 USD 1st checked bag prepaid ($50 airport).',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 75,
          secondCheckedFee: 100,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'US / Canada ↔ Europe (Transatlantic): Basic Economy includes a free overhead carry-on + personal item. 1st checked bag is $75 USD, 2nd bag is $100 USD.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'US / Canada ↔ Asia & Pacific: Basic Economy includes 1 free carry-on and 1 free checked bag on most transpacific routes (exceptions apply to China/Tahiti). 2nd checked bag is $100 USD.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 0,
          firstCheckedFee: 75,
          secondCheckedFee: 100,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'US / Canada ↔ South America: Basic Economy includes a free overhead carry-on + personal item. 1st checked bag is $75 USD, 2nd bag is $100 USD.'
        }
      }
    },
    {
      id: 'premium_plus',
      name: 'United Premium Plus',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 50,
      fareNote: 'United Premium Plus includes 2 free checked bags up to 50 lbs (23 kg) each + free carry-on.'
    },
    {
      id: 'polaris',
      name: 'United Polaris / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'United Polaris and First Class include 2 free checked bags up to 70 lbs (32 kg) each across all routes.'
    }
  ],

  southwest: [
    {
      id: 'standard',
      name: 'Choice / Basic / Choice Preferred',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: '1st checked bag is $45 USD, 2nd bag is $55 USD (Rapid Rewards cardholders, A-List & active-duty military with ID receive checked-bag fee waivers). Free overhead carry-on + personal item included.'
    },
    {
      id: 'choice_extra',
      name: 'Choice Extra',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Choice Extra (and A-List Preferred / active-duty military) include 2+ free checked bags (Included) up to 50 lbs each + free carry-on + personal item.'
    }
  ],

  jetblue: [
    {
      id: 'standard',
      name: 'Blue / Standard',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 50,
      secondCheckedFee: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America, Caribbean & Latin America: Blue dynamic pricing ~$50–$55 USD 1st bag prepaid, ~$70–$85 2nd bag. Free carry-on roller included.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 109,
          fareNote: 'US ↔ Europe (Transatlantic): Blue includes 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd checked bag is $109 USD off-peak ($119 peak).'
        }
      }
    },
    {
      id: 'basic',
      name: 'Blue Basic',
      includedCheckedBags: 0,
      firstCheckedFee: 50,
      secondCheckedFee: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America, Caribbean & Latin America: Blue Basic includes free carry-on + personal item; dynamic checked bag pricing ~$50–$55 1st bag prepaid, ~$70–$85 2nd bag.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 109,
          fareNote: 'US ↔ Europe (Transatlantic): All JetBlue fares including Blue Basic include 1 free checked bag (50 lbs / 23 kg) + free carry-on. 2nd bag is $109 USD off-peak.'
        }
      }
    },
    {
      id: 'blue_extra',
      name: 'Blue Extra',
      includedCheckedBags: 0,
      firstCheckedFee: 50,
      secondCheckedFee: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America, Caribbean & Latin America: Blue Extra adds priority boarding & EvenMore perks; checked bags ~$50–$55 1st prepaid, ~$70–$85 2nd.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 109,
          fareNote: 'US ↔ Europe (Transatlantic): Blue Extra includes 1 free checked bag + free carry-on. 2nd bag is $109 USD off-peak.'
        }
      }
    },
    {
      id: 'blue_plus',
      name: 'Blue Plus',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Blue Plus includes 1 free checked bag (50 lbs / 23 kg) + free carry-on across all routes. 2nd bag ~$70 USD off-peak North America ($109 Transatlantic).',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 109,
          fareNote: 'US ↔ Europe (Transatlantic): Blue Plus includes 1 free checked bag + free carry-on. 2nd bag is $109 USD off-peak.'
        }
      }
    },
    {
      id: 'mint',
      name: 'Mint',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'JetBlue Mint includes 2 free checked bags up to 70 lbs (32 kg) each + free carry-on across all routes.'
    }
  ],

  alaska: [
    {
      id: 'standard',
      name: 'Main Cabin',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 35,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Main: typically $35 USD 1st checked bag, $45 USD 2nd bag (may vary $35–$45 / $45–$55 by route). Free carry-on included.'
    },
    {
      id: 'saver',
      name: 'Saver (Basic)',
      includedCheckedBags: 0,
      firstCheckedFee: 35,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Saver fare includes free carry-on + personal item. 1st checked bag ~$35 USD, 2nd ~$45 USD.'
    },
    {
      id: 'first',
      name: 'First Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'First Class includes 2 free checked bags up to 70 lbs (32 kg) each.'
    }
  ],

  hawaiian: [
    {
      id: 'standard',
      name: 'Main Cabin',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America Mainland flights: Main Cabin charges $45 USD 1st checked bag, $55 USD 2nd bag. Free carry-on (max 25 lbs) included.',
      regionalVariants: {
        DOMESTIC_OTHER: {
          includedCheckedBags: 0,
          firstCheckedFee: 30,
          secondCheckedFee: 40,
          fareNote: 'Neighbor Island Hawaii flights: Main Cabin charges $30 USD 1st checked bag, $40 USD 2nd bag. Free carry-on (max 25 lbs) included.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 2,
          firstCheckedFee: 0,
          secondCheckedFee: 0,
          fareNote: 'International Asia / Oceania (Transpacific): Main Cabin includes 2 free checked bags (50 lbs / 23 kg each) + free carry-on.'
        }
      }
    },
    {
      id: 'first',
      name: 'First / Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'First and Business Class include 2 free checked bags up to 70 lbs (32 kg) each across all routes.'
    }
  ],

  spirit: [
    {
      id: 'basic',
      name: 'Standard (Unbundled)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 55,
      carryOnAllowed: false,
      carryOnFee: 45,
      carryOnRestrictionNotice: 'ULCC unbundled: Carry-on roller requires a fee (~$45 USD). Only a personal item (18 x 14 x 8 in) is free.',
      fareNote: 'Historical Spirit Standard (operations ceased May 2026): Personal item free; carry-on ~$45 USD, 1st checked bag ~$45 USD, 2nd ~$55 USD.'
    },
    {
      id: 'gobig',
      name: 'Go Big / Go Comfy',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Go Big and Go Comfy bundles include 1 carry-on roller and 1 checked bag ($0).'
    }
  ],

  frontier: [
    {
      id: 'basic',
      name: 'Basic (Unbundled)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 49,
      secondCheckedFee: 69,
      carryOnAllowed: false,
      carryOnFee: 49,
      carryOnRestrictionNotice: 'ULCC unbundled: Carry-on roller costs ~$49 USD. Only personal item (18 x 14 x 8 in) is free.',
      fareNote: 'Frontier Basic: Unbundled pricing. Carry-on roller ~$49 USD online; 1st checked bag ~$49 USD, 2nd ~$69 USD.'
    },
    {
      id: 'bundle',
      name: 'Economy / Business Bundle',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 69,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Frontier bundle packages include 1 carry-on roller + 1 checked bag ($0).'
    }
  ],

  allegiant: [
    {
      id: 'basic',
      name: 'Basic (Unbundled)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 35,
      secondCheckedFee: 45,
      carryOnAllowed: false,
      carryOnFee: 35,
      carryOnRestrictionNotice: 'ULCC unbundled: Carry-on roller costs ~$35 USD. Only 1 personal item is free.',
      fareNote: 'Allegiant Basic: Unbundled fees. Carry-on bag is ~$35 USD; 1st checked bag ~$35 USD, 2nd ~$45 USD online.'
    },
    {
      id: 'bundle',
      name: 'Bonus / Total Bundle',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Bonus and Total bundles include carry-on and 1 checked bag ($0).'
    }
  ],

  suncountry: [
    {
      id: 'basic',
      name: 'Standard (Unbundled)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 35,
      secondCheckedFee: 45,
      carryOnAllowed: false,
      carryOnFee: 30,
      carryOnRestrictionNotice: 'ULCC unbundled: Carry-on roller costs ~$30 USD online. Only 1 personal under-seat item is free.',
      fareNote: 'Sun Country Standard: Under-seat bag is free. Carry-on roller is ~$30 USD; 1st checked bag is ~$35 USD online.'
    },
    {
      id: 'bundle',
      name: 'Bundle / Best Fare',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Best Fare bundles include 1 carry-on roller and 1 checked bag ($0).'
    }
  ],

  // ================= EUROPE (13) =================
  britishairways: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 65,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Standard includes 1 free checked bag (50 lbs / 23 kg) + free carry-on + personal item across Europe and long-haul routes. 2nd checked bag is £65.'
    },
    {
      id: 'basic',
      name: 'Economy Basic',
      includedCheckedBags: 0,
      firstCheckedFee: 35,
      secondCheckedFee: 65,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe (Short-Haul): Economy Basic (Hand Baggage Only) starts around £35 online for 1st checked bag (£65 2nd bag). Free carry-on included.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 60,
          secondCheckedFee: 65,
          fareNote: 'Transatlantic (Canada / US ↔ UK/Europe): Economy Basic starts around £60 (~$75 USD) online for 1st checked bag (£65+ 2nd bag). Free carry-on included.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 60,
          secondCheckedFee: 65,
          fareNote: 'Long-Haul Asia & Pacific: Economy Basic starts around £60 (~$75 USD) online for 1st checked bag. Free carry-on included.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 0,
          firstCheckedFee: 60,
          secondCheckedFee: 65,
          fareNote: 'Long-Haul South America: Economy Basic starts around £60 (~$75 USD) online for 1st checked bag. Free carry-on included.'
        }
      }
    },
    {
      id: 'world_traveller_plus',
      name: 'World Traveller Plus (Premium Economy)',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 50,
      fareNote: 'World Traveller Plus (Premium Economy) includes 2 free checked bags up to 50 lbs (23 kg) each + free carry-on.'
    },
    {
      id: 'premium',
      name: 'Club Europe / Club World (Business)',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Club Europe & Club World (Business Class) include 2 free checked bags up to 70 lbs (32 kg) each + free carry-on.'
    }
  ],

  airfrance_klm: [
    {
      id: 'standard',
      name: 'Standard / Classic',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 75,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: Standard Economy includes 1 free checked bag (23 kg) + free carry-on. Additional bag €75.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Standard Economy includes 1 free checked bag (23 kg) + free carry-on. 2nd checked bag is €100.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'Long-Haul Asia & Pacific: Standard Economy includes 1 free checked bag (23 kg) + free carry-on. 2nd checked bag is €100.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'Long-Haul South America: Standard Economy includes 1 free checked bag (23 kg) + free carry-on. 2nd checked bag is €100.'
        }
      }
    },
    {
      id: 'light',
      name: 'Light (Hand Baggage Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 75,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: Economy Light charges €30–€35 online for 1st checked bag (€70 airport). Free carry-on (12 kg) included.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 70,
          secondCheckedFee: 100,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Economy Light charges €70 (~$75 USD / $90 CAD) for 1st checked bag and €100 for 2nd bag. Free carry-on (12 kg) included.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 70,
          secondCheckedFee: 100,
          fareNote: 'Long-Haul Asia & Pacific: Economy Light charges €70 (~$75 USD) for 1st checked bag and €100 for 2nd bag. Free carry-on (12 kg) included.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 0,
          firstCheckedFee: 70,
          secondCheckedFee: 100,
          fareNote: 'Long-Haul South America: Economy Light charges €70 (~$75 USD) for 1st checked bag and €100 for 2nd bag. Free carry-on (12 kg) included.'
        }
      }
    },
    {
      id: 'premium_economy',
      name: 'Premium Economy',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 50,
      fareNote: 'Air France & KLM Premium Economy includes 2 free checked bags up to 50 lbs (23 kg) each + free carry-on.'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 2 free checked bags up to 70 lbs (32 kg) each + priority baggage across all routes.'
    }
  ],

  lufthansa: [
    {
      id: 'standard',
      name: 'Classic / Flex',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 80,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Classic & Flex include 1 free checked bag (50 lbs / 23 kg) + free carry-on (8 kg) across Europe and long-haul routes. 2nd bag €80.'
    },
    {
      id: 'light',
      name: 'Economy Light',
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 80,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: Economy Light unbundled fare charges €30–€35 for 1st checked bag (€65 at gate). Free carry-on included.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 65,
          secondCheckedFee: 80,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Economy Light charges €65 (~$75 USD) for 1st checked bag online and €80 for 2nd bag. Free carry-on (8 kg) included.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 65,
          secondCheckedFee: 80,
          fareNote: 'Long-Haul Asia & Pacific: Economy Light charges €65 (~$75 USD) for 1st checked bag online. Free carry-on (8 kg) included.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 0,
          firstCheckedFee: 65,
          secondCheckedFee: 80,
          fareNote: 'Long-Haul South America: Economy Light charges €65 (~$75 USD) for 1st checked bag online. Free carry-on (8 kg) included.'
        }
      }
    },
    {
      id: 'premium_economy',
      name: 'Premium Economy',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 50,
      fareNote: 'Lufthansa Group Premium Economy (Standard/Basic/Flex) includes 2 free checked bags up to 50 lbs (23 kg) each (PE Light includes 1 free bag).'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 2 checked bags (70 lbs / 32 kg each); First Class includes 3 checked bags (Included).'
    }
  ],

  ryanair: [
    {
      id: 'basic',
      name: 'Basic Fare',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 25,
      secondCheckedFee: 40,
      carryOnAllowed: false,
      carryOnFee: 15,
      carryOnRestrictionNotice: 'Small personal bag ONLY (40 x 30 x 20 cm). Overhead wheelie bag requires Priority fee (€15–€25).',
      fareNote: 'Ryanair Basic: 1 small personal item under seat only. Overhead carry-on wheelie bag starts at €15; 1st checked bag €25, 2nd €40.'
    },
    {
      id: 'regular',
      name: 'Regular / Priority & 2 Cabin Bags',
      includedCheckedBags: 0,
      firstCheckedFee: 25,
      secondCheckedFee: 40,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Priority & 2 Cabin Bags includes 1 small personal bag + 1 10 kg overhead wheelie bag. 1st checked bag (20 kg) is €25.'
    },
    {
      id: 'plus',
      name: 'Plus Fare',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 40,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Plus fare includes 1 small bag, 1 10 kg check-in bag (Included), and 1 20 kg checked bag (Included).'
    }
  ],

  easyjet: [
    {
      id: 'standard',
      name: 'Standard Fare',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 45,
      carryOnAllowed: false,
      carryOnFee: 15,
      carryOnRestrictionNotice: 'Small under-seat bag only (45 x 36 x 20 cm). Large overhead cabin bag requires a fee (£15–£30).',
      fareNote: 'easyJet Standard: 1 small under-seat bag free. Large overhead cabin bag starts around £15–£30; 1st checked bag (23 kg) ~£30 online.'
    },
    {
      id: 'plus',
      name: 'easyJet Plus / Flexi',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'easyJet Plus & Flexi include 1 large overhead cabin bag + 1 23 kg checked bag (Included).'
    }
  ],

  turkish: [
    {
      id: 'standard',
      name: 'Standard / Americas Economy',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'International Americas routes include 2 free checked bags (up to 23 kg each) + 8 kg carry-on.'
    },
    {
      id: 'ecofly',
      name: 'EcoFly (Regional / Domestic)',
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 50,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'EcoFly on select European/regional routes is cabin-baggage-only (8 kg carry-on free; checked bag requires paid upgrade).'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business Class includes 2 free checked bags (up to 32 kg each) + 2 carry-ons.'
    }
  ],

  iberia: [
    {
      id: 'standard',
      name: 'Standard / Optimal',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Standard fares include 1 free checked bag (50 lbs / 23 kg) + free carry-on. Additional bag €45 Europe / higher long-haul.'
    },
    {
      id: 'basic',
      name: 'Basic Fare',
      includedCheckedBags: 0,
      firstCheckedFee: 25,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: Iberia Basic unbundled fare charges €25 online for 1st checked bag (€40 airport). Free carry-on included.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 105,
          secondCheckedFee: 105,
          fareNote: 'Long-Haul Americas (Transatlantic): Iberia Basic excludes checked luggage (starts around €105 online / €170+ at airport). Free carry-on included.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 0,
          firstCheckedFee: 105,
          secondCheckedFee: 105,
          fareNote: 'Long-Haul South America: Iberia Basic excludes checked luggage (starts around €105 online / €170+ at airport). Free carry-on included.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 105,
          secondCheckedFee: 105,
          fareNote: 'Long-Haul Asia / Qatar: Iberia Basic excludes checked luggage (starts around €105 online). Free carry-on included.'
        }
      }
    },
    {
      id: 'premium_economy',
      name: 'Premium Economy',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 50,
      fareNote: 'Iberia Premium Economy includes 2 free checked bags up to 50 lbs (23 kg) each + free carry-on.'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 2–3 free checked bags up to 70 lbs (32 kg) each.'
    }
  ],

  sas: [
    {
      id: 'standard',
      name: 'SAS Go',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: SAS Go / Smart includes 1 free checked bag (23 kg) + free overhead carry-on (8 kg). Additional bag €60.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 109,
          fareNote: 'North America ↔ Europe (Transatlantic): SAS Go Smart includes 1 free checked bag (23 kg) + 8 kg carry-on. 2nd bag is €109 ($125 USD).'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 109,
          fareNote: 'Europe ↔ Asia: SAS Go Smart includes 1 free checked bag (23 kg) + 8 kg carry-on. 2nd bag is €109 ($125 USD).'
        }
      }
    },
    {
      id: 'light',
      name: 'SAS Go Light',
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 60,
      carryOnAllowed: false,
      carryOnFee: 20,
      carryOnRestrictionNotice: 'Within Europe: Under-seat personal item only (40 x 30 x 15 cm). Overhead cabin bag requires paid add-on (~€12–€35+) or SAS Go Smart.',
      fareNote: 'Within Europe: SAS Go Light is under-seat personal item only (~€12–€35+ for overhead bag); 1st checked bag €30+ online.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 109,
          secondCheckedFee: 109,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'North America ↔ Europe (Transatlantic): SAS Go Light includes 1 overhead carry-on (8 kg) on US/Canada routes; checked bag costs €109 ($125 USD) each.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 109,
          secondCheckedFee: 109,
          carryOnAllowed: true,
          carryOnFee: 0,
          carryOnRestrictionNotice: undefined,
          fareNote: 'Europe ↔ Asia: SAS Go Light includes 1 overhead carry-on (8 kg); checked bag costs €109 ($125 USD) each.'
        }
      }
    },
    {
      id: 'plus',
      name: 'SAS Plus / Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'SAS Plus and Business include 2 free checked bags (23 kg Plus / 32 kg Business).'
    }
  ],

  virgin: [
    {
      id: 'standard',
      name: 'Economy Classic / Delight',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 65,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Classic & Delight include 1 free checked bag (50 lbs / 23 kg) + free carry-on. Additional bag £80 ex-UK / $100 USD ex-US / $110 CAD ex-Canada / €85 ex-EU.'
    },
    {
      id: 'light',
      name: 'Economy Light',
      includedCheckedBags: 0,
      firstCheckedFee: 80,
      secondCheckedFee: 80,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Light: hand-baggage-only fare (£80 ex-UK / $100 USD ex-US / $110 CAD ex-CA / €85 ex-EU for 1st checked bag). Free carry-on (10 kg) included.'
    },
    {
      id: 'upper',
      name: 'Premium / Upper Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Premium includes 2 checked bags (23 kg); Upper Class includes 2 bags up to 70 lbs / 32 kg (Included).'
    }
  ],

  ita: [
    {
      id: 'standard',
      name: 'Classic Economy',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Classic Economy includes 1 free checked bag (50 lbs / 23 kg) + 8 kg carry-on across Europe & intercontinental routes.'
    },
    {
      id: 'light',
      name: 'Light Fare',
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: Economy Light charges €30 online for 1st checked bag (€60 airport). Free carry-on (8 kg) included.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 100,
          secondCheckedFee: 100,
          fareNote: 'Canada / US ↔ Europe (Transatlantic): Economy Light charges ~€100 ($120 USD) online for 1st checked bag (higher at airport). Free carry-on (8 kg) included.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 100,
          secondCheckedFee: 100,
          fareNote: 'Long-Haul Asia: Economy Light charges ~€100 ($120 USD) online for checked baggage. Free carry-on (8 kg) included.'
        },
        LATIN_AMERICA: {
          includedCheckedBags: 0,
          firstCheckedFee: 100,
          secondCheckedFee: 100,
          fareNote: 'Long-Haul South America: Economy Light charges ~€100 ($120 USD) online for checked baggage. Free carry-on (8 kg) included.'
        }
      }
    },
    {
      id: 'premium_economy',
      name: 'Premium Economy',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 50,
      fareNote: 'ITA Airways Premium Economy includes 2 free checked bags up to 50 lbs (23 kg) each + 8 kg carry-on.'
    },
    {
      id: 'business',
      name: 'Superior / Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Superior & Business Class include 2 free checked bags up to 70 lbs (32 kg) each.'
    }
  ],

  tap: [
    {
      id: 'standard',
      name: 'Classic / Plus',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Classic & Plus fares include 1 free checked bag (23 kg) + free carry-on (10 kg).'
    },
    {
      id: 'discount',
      name: 'Discount (Hand Baggage Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: Discount fare charges €30+ online for 1st checked bag (€60 at airport). Free carry-on (10 kg) included.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 130,
          secondCheckedFee: 130,
          fareNote: 'North America ↔ Europe (Transatlantic): Discount fare excludes checked bags (prepaid rates start lower online; airport/overweight ~€130 / $160 USD). Free carry-on (10 kg) included.'
        }
      }
    },
    {
      id: 'business',
      name: 'Executive / Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Executive & Business include 2 free checked bags up to 70 lbs (32 kg) each.'
    }
  ],

  finnair: [
    {
      id: 'classic',
      name: 'Classic / Flex',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Classic and Flex fares include 1 free checked bag (50 lbs / 23 kg; 2 bags on Japan routes) + free carry-on (8 kg).',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 105,
          fareNote: 'North America ↔ Europe (Transatlantic): Classic & Flex include 1 free checked bag (23 kg) + 8 kg carry-on. 2nd bag is €105 ($110 USD).'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 105,
          fareNote: 'Europe ↔ Asia: Classic & Flex include 1 free checked bag (23 kg; 2 bags to/from Japan) + 8 kg carry-on.'
        }
      }
    },
    {
      id: 'superlight',
      name: 'Superlight',
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 60,
      carryOnAllowed: false,
      carryOnFee: 15,
      carryOnRestrictionNotice: 'Under-seat personal bag only (40 x 30 x 15 cm). Overhead roller requires Classic fare or extra fee.',
      fareNote: 'Within Europe: Superlight hand-baggage fare includes 1 underseat bag only; 1st checked bag €30 online (€60 airport).',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 90,
          secondCheckedFee: 105,
          fareNote: 'North America ↔ Europe (Transatlantic): Checked bags on unbundled Superlight cost €90 ($90 USD) 1st / €105 ($110 USD) 2nd.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 120,
          secondCheckedFee: 120,
          fareNote: 'Europe ↔ Asia: Checked bags on unbundled Superlight cost €120 at airport (prepaid online cheaper).'
        }
      }
    },
    {
      id: 'light',
      name: 'Light',
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: Economy Light includes overhead carry-on (8 kg); 1st checked bag €30 online, 2nd €60.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 90,
          secondCheckedFee: 105,
          fareNote: 'North America ↔ Europe (Transatlantic): Economy Light includes 8 kg carry-on; checked bags cost €90 ($90 USD) 1st / €105 ($110 USD) 2nd.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 0,
          firstCheckedFee: 120,
          secondCheckedFee: 120,
          fareNote: 'Europe ↔ Asia: Economy Light includes 8 kg carry-on; 1st checked bag starts at €120 airport (lower prepaid online).'
        }
      }
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 2 free checked bags up to 70 lbs (32 kg) each across all routes.'
    }
  ],

  wizzair: [
    {
      id: 'basic',
      name: 'Basic Fare',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 25,
      secondCheckedFee: 45,
      carryOnAllowed: false,
      carryOnFee: 18,
      carryOnRestrictionNotice: 'Small personal bag ONLY (40 x 30 x 20 cm). Overhead trolley bag requires Priority fee (€15–€25).',
      fareNote: 'Wizz Basic: 1 free small personal bag under seat. Trolley carry-on starts around €18; checked bags €25 1st / €45 2nd.'
    },
    {
      id: 'priority',
      name: 'WIZZ Priority / Plus',
      includedCheckedBags: 0,
      firstCheckedFee: 25,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'WIZZ Priority includes 1 free carry-on trolley (55 x 40 x 23 cm) + personal item. 1st checked bag €25, 2nd €45.'
    },
    {
      id: 'plus',
      name: 'WIZZ Smart / All-In',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Smart bundles include 1 trolley carry-on + 1 20 kg checked bag (Included).'
    }
  ],

  // ================= ASIA / PACIFIC (13) =================
  singapore: [
    {
      id: 'standard',
      name: 'Economy Standard / Flexi',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy fares include 2 free checked bags (up to 25–30 kg total) ($0) + free carry-on. No unbundled basic fare.'
    },
    {
      id: 'business',
      name: 'Business / First Suites',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business Class includes 40 kg checked luggage ($0); First/Suites includes 50 kg ($0).'
    }
  ],

  ana: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'ANA Economy includes 2 free checked bags (23 kg / 50 lbs each) + 10 kg carry-on ($0).'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business includes 2 bags (32 kg each); First Class includes 3 bags (32 kg each) ($0).'
    }
  ],

  jal: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'JAL Economy includes 2 free checked bags (23 kg / 50 lbs each) + 10 kg carry-on ($0).'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 3,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business and First Class include 3 free checked bags (32 kg / 70 lbs each) ($0).'
    }
  ],

  cathay: [
    {
      id: 'standard',
      name: 'Economy Essential / Flex',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Essential & Flex include 2 free checked bags (23 kg each) + 7 kg carry-on.'
    },
    {
      id: 'light',
      name: 'Economy Light',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 65,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Light includes 1 free checked bag (23 kg). 2nd bag costs ~$65 USD.'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business Class includes 2 bags (32 kg each); First Class includes 3 bags (32 kg each) ($0).'
    }
  ],

  koreanair: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Americas routes include 2 free checked bags (23 kg / 50 lbs each) + 10 kg carry-on.'
    },
    {
      id: 'prestige',
      name: 'Prestige / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Prestige Business includes 2 bags (32 kg each); First Class includes 3 bags (32 kg each) ($0).'
    }
  ],

  eva: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Transpacific routes include 2 free checked bags (23 kg / 50 lbs each) + 7 kg carry-on.'
    },
    {
      id: 'royal',
      name: 'Royal Laurel / Premium',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Royal Laurel & Premium Laurel include 2 checked bags (32 kg each) ($0).'
    }
  ],

  emirates: [
    {
      id: 'standard',
      name: 'Economy Flex / Standard',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Americas routes include 2 free checked bags (23 kg each) ($0) + 7 kg carry-on.'
    },
    {
      id: 'special',
      name: 'Economy Special',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 75,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Special includes 1 free checked bag (20–23 kg). Additional bag costs ~$75 USD.'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business and First Class include 2 free checked bags (32 kg each) ($0) + 2 carry-ons.'
    }
  ],

  qantas: [
    {
      id: 'standard',
      name: 'Economy Standard (Americas / Transpacific)',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Transpacific flights to/from USA & Canada include 2 FREE checked bags (50 lbs / 23 kg each) + 7 kg carry-on.',
      regionalVariants: {
        DOMESTIC_OTHER: {
          name: 'Economy (Domestic Australia / Trans-Tasman)',
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 70,
          fareNote: 'Domestic Australia & Trans-Tasman: Economy includes 1 free checked bag (23 kg); 2nd bag ~$70 AUD.'
        }
      }
    },
    {
      id: 'domestic',
      name: 'Domestic Australia / Trans-Tasman',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Domestic Australian & Trans-Tasman Economy includes 1 free checked bag (23 kg); 2nd bag ~$70 AUD.'
    },
    {
      id: 'business',
      name: 'Premium Economy / Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Premium Economy and Business include 2–3 free checked bags up to 70 lbs (32 kg) each (Included).'
    }
  ],

  qatar: [
    {
      id: 'standard',
      name: 'Economy Classic / Convenience',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Americas routes include 2 free checked bags (23 kg each) ($0) + 7 kg carry-on.'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business and First Class include 2 free checked bags (32 kg each) ($0) + 2 carry-on bags.'
    }
  ],

  etihad: [
    {
      id: 'standard',
      name: 'Economy Value / Choice',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'US and Canada routes include 2 free checked bags (23 kg each) ($0) + 7 kg carry-on.'
    },
    {
      id: 'basic',
      name: 'Economy Basic (Hand Baggage Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 60,
      secondCheckedFee: 90,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Basic on select regional/European routes includes 7 kg carry-on only; checked baggage costs extra.'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business Class includes 2 bags (32 kg each); First Class includes 2 bags (32 kg each) ($0).'
    }
  ],

  airindia: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Americas routes include 2 free checked bags (23 kg each) ($0) + 7 kg carry-on.'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Executive & First Class include 2 free checked bags (32 kg each) ($0).'
    }
  ],

  asiana: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Americas routes include 2 free checked bags (23 kg each) ($0) + 10 kg carry-on.'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business Class includes 2 free checked bags (32 kg each) ($0).'
    }
  ],

  vietnam: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Long-haul routes include 2 free checked bags (23 kg each) ($0) + 12 kg carry-on.'
    },
    {
      id: 'lite',
      name: 'Economy Lite (Domestic / Short-Haul)',
      includedCheckedBags: 0,
      firstCheckedFee: 25,
      secondCheckedFee: 50,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Lite on select domestic/regional routes excludes free checked luggage (12 kg carry-on included).'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business Class includes 2 free checked bags (32 kg each) ($0) + 2 carry-on items (18 kg total).'
    }
  ],

  ethiopian: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America Piece Concept routes include 2 free checked bags (23 kg each) ($0) + 7 kg carry-on.'
    },
    {
      id: 'business',
      name: 'Cloud Nine Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Cloud Nine Business includes 2–3 free checked bags (32 kg each) ($0) + 2 x 7 kg carry-on bags.'
    }
  ],

  aerlingus: [
    {
      id: 'smart',
      name: 'Smart / Flex (Transatlantic)',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 75,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Transatlantic (Canada / US ↔ Ireland/Europe): Smart & Flex include 1 free checked bag (23 kg) + free 10 kg carry-on. 2nd bag €75.',
      regionalVariants: {
        WITHIN_EUROPE: {
          name: 'Plus / Advantage (Within Europe)',
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 75,
          fareNote: 'Within Europe: Aer Lingus Plus & Advantage include 1 free checked bag (20 kg) + free 10 kg cabin bag.'
        }
      }
    },
    {
      id: 'saver',
      name: 'Saver Fare',
      includedCheckedBags: 0,
      firstCheckedFee: 75,
      secondCheckedFee: 75,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Transatlantic (Canada / US ↔ Europe): Saver includes free 10 kg carry-on bag; 1st checked bag is €75 (~$82 USD).',
      regionalVariants: {
        WITHIN_EUROPE: {
          includedCheckedBags: 0,
          firstCheckedFee: 75,
          secondCheckedFee: 75,
          carryOnAllowed: false,
          carryOnFee: 10,
          carryOnRestrictionNotice: 'Intra-Europe Saver allows under-seat personal item free; 10 kg overhead cabin bag costs €9.99 online (€35 at gate).',
          fareNote: 'Within Europe: Saver includes personal item only (€9.99 online / €35 gate to bring 10 kg overhead bag); checked baggage costs extra.'
        }
      }
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 3,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes up to 3 checked bags up to 70 lbs (32 kg) each ($0).'
    }
  ],

  lot: [
    {
      id: 'standard',
      name: 'Economy Standard / Flex',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Standard & Flex include 1 free checked bag (50 lbs / 23 kg) + 8 kg carry-on across Europe & long-haul routes. 2nd bag €70.'
    },
    {
      id: 'saver',
      name: 'Economy Saver',
      includedCheckedBags: 0,
      firstCheckedFee: 20,
      secondCheckedFee: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe (Short-Haul): Economy Saver includes 8 kg carry-on + 2 kg personal item only; 1st checked bag starts around €20+ online.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 70,
          fareNote: 'North America ↔ Europe (Transatlantic Long-Haul): LOT includes 1 free checked bag (23 kg) on long-haul Economy Saver + 8 kg carry-on.'
        },
        TRANSPACIFIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 70,
          fareNote: 'Long-Haul Asia: LOT includes 1 free checked bag (23 kg) on long-haul Economy Saver + 8 kg carry-on.'
        }
      }
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'LOT Business Class includes 2 free checked bags up to 70 lbs (32 kg) each + 2 x 9 kg carry-on.'
    }
  ],

  icelandair: [
    {
      id: 'standard',
      name: 'Economy Standard / Flex',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Standard & Flex include 1 free checked bag (23 kg) + free 10 kg carry-on. 2nd bag $70.'
    },
    {
      id: 'light',
      name: 'Economy Light',
      includedCheckedBags: 0,
      firstCheckedFee: 60,
      secondCheckedFee: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Light includes a free 10 kg carry-on + personal item; checked bag costs $60 prepaid online ($70 standard).'
    },
    {
      id: 'business',
      name: 'Saga Premium',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Saga Premium includes 2 free checked bags (32 kg each) ($0) + 2 carry-on bags.'
    }
  ],

  philippineairlines: [
    {
      id: 'standard',
      name: 'Economy Saver / Value / Flex',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'USA & Canada flights include 2 free checked bags (23 kg Supersaver/Saver; 25 kg Value/Flex) + 7 kg carry-on.'
    },
    {
      id: 'business',
      name: 'Business Class (Mabuhay)',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business Class includes 2 free checked bags (32 kg each) ($0) + 7 kg carry-on.'
    }
  ],

  aeromexico: [
    {
      id: 'classic',
      name: 'Classic / Basic (US/CA–Mexico)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 45,
      secondCheckedFee: 75,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'US/Canada–Mexico Basic & Classic exclude free checked bags ($45 1st, $75 2nd). Combined cabin cap 10 kg Basic, 15 kg Classic.'
    },
    {
      id: 'amplus',
      name: 'AM Plus / Long-Haul Economy',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 75,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'AM Plus & long-haul Europe/Asia/South America Economy include 1 free checked bag (23 kg) + 15 kg combined cabin.'
    },
    {
      id: 'business',
      name: 'Premier Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Premier Class includes 2 free checked bags (32 kg each) ($0).'
    }
  ],

  copa: [
    {
      id: 'classic',
      name: 'Economy Classic',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Classic includes 1 free checked bag (23 kg) + free 10 kg carry-on. 2nd bag $60.'
    },
    {
      id: 'basic',
      name: 'Economy Basic',
      includedCheckedBags: 0,
      firstCheckedFee: 40,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Basic includes free 10 kg carry-on + personal item; 1st checked bag $40, 2nd bag $60.'
    },
    {
      id: 'full',
      name: 'Economy Full / Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Full (2 x 23 kg) and Business Class (2 x 32 kg) include 2 free checked bags ($0).'
    }
  ],

  latam: [
    {
      id: 'standard',
      name: 'Economy Standard / Full',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 90,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'US/Canada–South America Standard & Full include 1 free checked bag (23 kg) + 12 kg carry-on. 2nd bag ~$90.'
    },
    {
      id: 'light',
      name: 'Economy Light',
      includedCheckedBags: 0,
      firstCheckedFee: 70,
      secondCheckedFee: 90,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Light includes a 12 kg carry-on + 10 kg personal item; 1st checked bag ~$70 online.'
    },
    {
      id: 'basic',
      name: 'Basic Fare (Personal Item Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 70,
      secondCheckedFee: 90,
      carryOnAllowed: false,
      carryOnFee: 35,
      carryOnRestrictionNotice: 'LATAM Basic fares permit a free under-seat personal item only (no overhead carry-on).',
      fareNote: 'Basic includes personal item only (45 x 35 x 20 cm, 10 kg); checked or overhead bag costs extra.'
    },
    {
      id: 'business',
      name: 'Premium Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Premium Business includes 2 free checked bags (23–32 kg) ($0) + 16 kg carry-on.'
    }
  ],

  avianca: [
    {
      id: 'classic',
      name: 'Classic / Flex Fare',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 110,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North–South America Classic & Flex include 1 free checked bag (23 kg) + 10 kg carry-on. 2nd bag ~$110.'
    },
    {
      id: 'light',
      name: 'Basic / Light (Personal Item Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 55,
      secondCheckedFee: 110,
      carryOnAllowed: false,
      carryOnFee: 35,
      carryOnRestrictionNotice: 'Avianca Basic & Light fares include an under-seat personal item only (overhead carry-on requires fee or Classic+).',
      fareNote: 'Basic/Light allow 1 personal item under seat; checked bag ~$55 online, overhead carry-on ~$35.'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business Class includes 2 free checked bags (32 kg each) ($0) + 10 kg carry-on.'
    }
  ],

  airchina: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'North America Piece Concept Economy includes 1–2 free checked bags (23 kg each) ($0) + strict 5 kg carry-on.'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business & First Class include 2 free checked bags (32 kg each) ($0) + 2 x 8 kg carry-on.'
    }
  ],

  chinasouthern: [
    {
      id: 'standard',
      name: 'Economy Standard / Flex',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Standard & Flex North America Economy include 2 free checked bags (23 kg each) ($0) + 8 kg carry-on.'
    },
    {
      id: 'saver',
      name: 'Economy Saver / Light',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 145,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Saver includes 1 free checked bag (Light includes 0 free checked bags); 8 kg carry-on included.'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business & First Class include 2–3 free checked bags (32 kg each) ($0) + 2 x 8 kg carry-on.'
    }
  ],

  chinaeastern: [
    {
      id: 'standard',
      name: 'Economy Standard / Flex',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Standard & Flex North America Economy include 1–2 free checked bags (23 kg each) ($0) + 8 kg carry-on.'
    },
    {
      id: 'basic',
      name: 'Basic Economy',
      includedCheckedBags: 0,
      firstCheckedFee: 145,
      secondCheckedFee: 200,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Basic Economy excludes free checked bags (8 kg carry-on + personal item remain free).'
    },
    {
      id: 'business',
      name: 'Business / First',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business & First Class include 2 free checked bags (32 kg each) ($0) + 2 x 8 kg carry-on.'
    }
  ],

  chinaairlines: [
    {
      id: 'standard',
      name: 'Basic / Standard / Flex',
      isDefault: true,
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'US/Canada/Europe Basic, Standard & Flex Economy include 2 free checked bags (23 kg each) ($0) + 7 kg carry-on.'
    },
    {
      id: 'discount',
      name: 'Discount Fare',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 120,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Discount fares include 1 free checked bag (23 kg) + 7 kg carry-on; 2nd bag ~$120 USD.'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Business Class includes 2 free checked bags (32 kg each) ($0).'
    }
  ],

  indigo: [
    {
      id: 'saver',
      name: 'Saver / Flexi Plus (15 kg Domestic / 20–30 kg Intl)',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 1800,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Weight Concept: India domestic Saver/Flexi includes 15 kg checked; international includes 20–30 kg. Extra piece/weight ₹1,800+ prepaid.'
    },
    {
      id: 'lite',
      name: 'Lite Fare (Cabin Bag Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 1800,
      secondCheckedFee: 3600,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'IndiGo Lite domestic fares include 7 kg carry-on + 3 kg personal bag only; checked bags require prepaid add-on.'
    },
    {
      id: 'super6e',
      name: 'Super 6E / Stretch Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Super 6E includes 25 kg domestic checked weight; Stretch includes 30 kg domestic / 40 kg international.'
    }
  ],

  // ================= DEC 18, 2026 EXPANSION (20 AIRLINES) =================
  airasia: [
    {
      id: 'lowfare',
      name: 'Low Fare (Unbundled)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 140,
      secondCheckedFee: 280,
      checkedWeightCapLbs: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Low Fare includes 7 kg combined carry-on + personal item (0 free checked bags). Prepaid 20 kg international checked baggage starts ~RM 140 (domestic ~RM 45–60).'
    },
    {
      id: 'valuepack',
      name: 'Value Pack (20 kg Included)',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 140,
      checkedWeightCapLbs: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Value Pack includes 1 prepaid 20 kg checked bag + 7 kg combined cabin allowance.'
    },
    {
      id: 'premiumflex',
      name: 'Premium Flex / Flatbed',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 140,
      checkedWeightCapLbs: 70,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Premium Flex includes 20 kg checked baggage (Premium Flatbed 40 kg) + Xtra Carry-On option.'
    }
  ],

  thaiairways: [
    {
      id: 'standard',
      name: 'Economy Saver / Standard',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 150,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Regional & Europe–Thailand Economy Saver/Standard includes 23 kg (50 lbs) checked weight + 7 kg carry-on + 1.5 kg personal item.',
      regionalVariants: {
        NORTH_AMERICA_SUN: {
          includedCheckedBags: 2,
          firstCheckedFee: 0,
          secondCheckedFee: 0,
          fareNote: 'US / Canada ↔ Thailand (Piece Concept): Economy Saver/Standard includes 2 free checked bags (23 kg each).'
        }
      }
    },
    {
      id: 'flex',
      name: 'Economy Flexi / Full Flex',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 150,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Flexi (30 kg) and Full Flex (35 kg) Weight Concept checked allowance + 7 kg carry-on.',
      regionalVariants: {
        NORTH_AMERICA_SUN: {
          includedCheckedBags: 2,
          firstCheckedFee: 0,
          secondCheckedFee: 0,
          fareNote: 'US / Canada routes: Economy Flexi & Full Flex include 2 free checked bags (23 kg each).'
        }
      }
    },
    {
      id: 'business',
      name: 'Royal Silk Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Royal Silk Business includes 40 kg Weight Concept (2 x 32 kg on Piece Concept routes) ($0).'
    }
  ],

  malaysiaairlines: [
    {
      id: 'basic',
      name: 'Economy Basic / Value (20–25 kg)',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 280,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Weight Concept: Economy Basic includes 20 kg (domestic/ASEAN) to 25 kg (international) checked allowance + 7 kg combined carry-on.'
    },
    {
      id: 'lite',
      name: 'Economy Lite (10 kg Checked)',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 280,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Lite includes 10 kg checked baggage + 7 kg combined carry-on + personal item (extra weight prepaid or zone excess ~$280 USD).'
    },
    {
      id: 'flex',
      name: 'Economy Flex (35 kg)',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Flex includes 35 kg Weight Concept checked allowance + 7 kg combined cabin baggage ($0).'
    },
    {
      id: 'business',
      name: 'Business Class (40 kg / 2 x 32 kg)',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 40 kg Weight Concept (up to 32 kg per bag) + 2 x 7 kg cabin bags ($0).'
    }
  ],

  egyptair: [
    {
      id: 'standard',
      name: 'Economy Standard',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 135,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Middle East / Europe routes: Economy includes 1 free checked bag (23 kg) + 8 kg carry-on + personal item. 2nd bag ~$135 USD.',
      regionalVariants: {
        NORTH_AMERICA_SUN: {
          includedCheckedBags: 2,
          firstCheckedFee: 0,
          secondCheckedFee: 0,
          fareNote: 'North America ↔ Cairo (Transatlantic): Economy includes 2 free checked bags (23 kg each) + 8 kg carry-on.'
        },
        TRANSATLANTIC: {
          includedCheckedBags: 2,
          firstCheckedFee: 0,
          secondCheckedFee: 0,
          fareNote: 'North America ↔ Egypt/Africa: Economy includes 2 free checked bags (23 kg each).'
        }
      }
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 2 free checked bags (32 kg / 70 lbs each) + 2 x 8 kg cabin bags ($0).'
    }
  ],

  royalairmaroc: [
    {
      id: 'standard',
      name: 'Economy Classic',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 100,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Europe / Maghreb / Regional: Economy Classic includes 1 free checked bag (23 kg) + 10 kg carry-on + 2 kg personal item. 2nd bag ~€100.',
      regionalVariants: {
        NORTH_AMERICA_SUN: {
          includedCheckedBags: 2,
          firstCheckedFee: 0,
          secondCheckedFee: 0,
          fareNote: 'North America ↔ Casablanca / Africa: Economy Classic includes 2 free checked bags (23 kg each) + 10 kg carry-on.'
        },
        TRANSATLANTIC: {
          includedCheckedBags: 2,
          firstCheckedFee: 0,
          secondCheckedFee: 0,
          fareNote: 'Transatlantic (North America ↔ Morocco): Economy Classic includes 2 free checked bags (23 kg each).'
        }
      }
    },
    {
      id: 'essential',
      name: 'Economy Essential (Carry-On Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 66,
      secondCheckedFee: 100,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Essential includes 10 kg carry-on + 2 kg personal item (0 checked bags; €66 online Europe / €100 airport; €150 long-haul).',
      regionalVariants: {
        TRANSATLANTIC: {
          firstCheckedFee: 150,
          secondCheckedFee: 150,
          fareNote: 'Transatlantic Economy Essential includes 10 kg carry-on + personal item; 1st checked bag is €150.'
        }
      }
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 2 free checked bags (32 kg / 70 lbs each; 3 pcs on select long-haul) ($0).'
    }
  ],

  saudia: [
    {
      id: 'standard',
      name: 'Guest Standard / Flex',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 90,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'International Guest Standard & Flex include 1–2 free checked bags (23 kg) + 7 kg carry-on + personal item.',
      regionalVariants: {
        NORTH_AMERICA_SUN: {
          includedCheckedBags: 2,
          firstCheckedFee: 0,
          secondCheckedFee: 0,
          fareNote: 'US / Canada ↔ Saudi Arabia: Guest Standard & Flex include 2 free checked bags (23 kg each).'
        },
        TRANSATLANTIC: {
          includedCheckedBags: 2,
          firstCheckedFee: 0,
          secondCheckedFee: 0,
          fareNote: 'US / Canada ↔ Middle East: Guest Standard & Flex include 2 free checked bags (23 kg each).'
        }
      }
    },
    {
      id: 'basic',
      name: 'Guest Basic (Promo / Select Routes)',
      includedCheckedBags: 0,
      firstCheckedFee: 90,
      secondCheckedFee: 130,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Select Guest Basic promotional fares include 7 kg carry-on + personal item only (prepaid extra checked bag ~$90 USD).'
    },
    {
      id: 'business',
      name: 'Business / First Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business & First Class include 2 free checked bags (32 kg / 70 lbs each) + 2 x 7 kg cabin bags ($0).'
    }
  ],

  airnewzealand: [
    {
      id: 'standard',
      name: 'Seat+Bag / Economy Standard',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 125,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Canada / US ↔ New Zealand: Economy Standard includes 1 free checked bag (23 kg) + 7 kg carry-on + personal item. 2nd bag CAD $125.',
      regionalVariants: {
        DOMESTIC_OTHER: {
          secondCheckedFee: 70,
          fareNote: 'NZ Domestic & Trans-Tasman Seat+Bag includes 1 free 23 kg checked bag + 7 kg carry-on.'
        }
      }
    },
    {
      id: 'seat',
      name: 'Seat (Carry-On Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 70,
      secondCheckedFee: 125,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Seat fare includes 1 free 7 kg carry-on + personal item (0 free checked bags; 1st bag CAD $70, 2nd bag CAD $125).'
    },
    {
      id: 'theworks',
      name: 'TheWorks / FlexiTime',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 125,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'TheWorks includes 1 free 23 kg checked bag (2 pcs in WorksDeluxe) + 7 kg carry-on.'
    },
    {
      id: 'premium',
      name: 'Premium Economy / Business Premier',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Premium Economy & Business Premier include 2 free checked bags (23 kg each) + 2 x 7 kg cabin bags ($0).'
    }
  ],

  virginaustralia: [
    {
      id: 'standard',
      name: 'Economy Choice / Flex',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 55,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Choice & Flex include 1 free checked bag (23 kg) + 8 kg carry-on + personal item. Extra bag AUD $55 prepaid domestic.'
    },
    {
      id: 'lite',
      name: 'Economy Lite (Carry-On Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 55,
      secondCheckedFee: 110,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Lite includes 8 kg carry-on + personal item only (0 checked bags; AUD $55 prepaid domestic, higher at airport).'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 2 free checked bags (32 kg / 70 lbs each) + 14 kg cabin allowance ($0).'
    }
  ],

  cebupacific: [
    {
      id: 'basic',
      name: 'GO Basic (Unbundled)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 770,
      secondCheckedFee: 1540,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'GO Basic includes 10 kg combined carry-on + personal item only (0 free checked bags; domestic 20 kg prepaid from ₱770, international ~₱2,500).'
    },
    {
      id: 'easy',
      name: 'GO Easy / GO Flexi (20 kg Included)',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 770,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'GO Easy & GO Flexi include 1 prepaid 20 kg checked bag + 10 kg combined carry-on allowance.'
    }
  ],

  norwegian: [
    {
      id: 'lowfare',
      name: 'LowFare (Under-Seat Only)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 21,
      secondCheckedFee: 32,
      carryOnAllowed: false,
      carryOnFee: 13,
      carryOnRestrictionNotice: 'Small under-seat bag ONLY (40 x 30 x 20 cm). Overhead cabin bag costs ~€13+ online.',
      fareNote: 'LowFare includes 1 free under-seat bag (40 x 30 x 20 cm) only. Overhead carry-on starts ~€13 online; 1st 23 kg checked bag starts ~€21 online.'
    },
    {
      id: 'lowfareplus',
      name: 'LowFare+ (Cabin + 23 kg Checked)',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 32,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'LowFare+ includes 1 overhead cabin bag (10 kg combined with under-seat) + 1 free 23 kg checked bag.'
    },
    {
      id: 'flex',
      name: 'Flex (2 x 23 kg Checked)',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Flex includes 15 kg combined cabin allowance + 2 free 23 kg checked bags ($0).'
    }
  ],

  brussels: [
    {
      id: 'standard',
      name: 'Economy Classic / Flex',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 80,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe & Long-Haul: Economy Classic & Flex include 1 free checked bag (23 kg) + 8 kg carry-on + personal item.'
    },
    {
      id: 'light',
      name: 'Economy Light (Carry-On Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 35,
      secondCheckedFee: 80,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: Economy Light includes 8 kg carry-on + personal item (0 checked bags; €35 online / €65 airport).',
      regionalVariants: {
        TRANSATLANTIC: {
          firstCheckedFee: 70,
          secondCheckedFee: 100,
          fareNote: 'Transatlantic Economy Light includes 8 kg carry-on + personal item; 1st checked bag €70.'
        }
      }
    },
    {
      id: 'basic',
      name: 'Economy Basic (Europe Personal Item Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 35,
      secondCheckedFee: 80,
      carryOnAllowed: false,
      carryOnFee: 60,
      carryOnRestrictionNotice: 'Intra-Europe Basic includes under-seat personal item only (40 x 30 x 15 cm); €60 gate fee for overhead bag.',
      fareNote: 'Intra-Europe Basic fares exclude overhead carry-on and checked baggage (under-seat personal item only).'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 2 free checked bags (32 kg each) + 2 x 8 kg cabin bags ($0).'
    }
  ],

  aegean: [
    {
      id: 'standard',
      name: 'Economy Flex',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Flex includes 1 free 8 kg overhead carry-on + 1 personal item (0 free checked bags; 1st 23 kg bag ~€30+ online).'
    },
    {
      id: 'light',
      name: 'Economy Light (1 Cabin Piece Total)',
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Light allows ONLY 1 cabin piece total (either 1 overhead 8 kg bag OR 1 under-seat personal item) + 0 free checked bags.'
    },
    {
      id: 'comfortflex',
      name: 'Economy ComfortFlex',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy ComfortFlex includes 1 overhead carry-on + 1 personal item + 1 free 23 kg checked bag.'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 2 free checked bags (32 kg each) + 8 kg cabin bag + personal item ($0).'
    }
  ],

  pegasus: [
    {
      id: 'light',
      name: 'Light Fare (Under-Seat Only)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 15,
      secondCheckedFee: 35,
      carryOnAllowed: false,
      carryOnFee: 50,
      carryOnRestrictionNotice: 'Pegasus Light allows 1 under-seat bag ONLY (40 x 30 x 15 cm, 3 kg). €50 gate fee for unbooked overhead bag.',
      fareNote: 'Light includes only 1 under-seat bag (40 x 30 x 15 cm, 3 kg). Prepaid 20 kg international checked bag starts ~€15 online; overhead cabin requires Saver+ or add-on.'
    },
    {
      id: 'saver',
      name: 'Saver / Saver Plus',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 35,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Saver & Saver Plus include 1 overhead cabin bag (8 kg) + 1 personal item (3 kg) + 1 checked bag (20 kg international).'
    },
    {
      id: 'comfortflex',
      name: 'Comfort Flex',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 35,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Comfort Flex includes 8 kg overhead carry-on + 3 kg under-seat bag + 20 kg checked baggage.'
    }
  ],

  flydubai: [
    {
      id: 'standard',
      name: 'Economy Value (20 kg)',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 200,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Weight Concept: Economy Value includes 20 kg checked weight (30 kg on select routes) + 7 kg combined carry-on.'
    },
    {
      id: 'lite',
      name: 'Economy Lite (Carry-On Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 200,
      secondCheckedFee: 400,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Lite includes 7 kg combined carry-on + personal item only (0 free checked weight; prepaid 20 kg from ~AED 200).'
    },
    {
      id: 'flex',
      name: 'Economy Flex (30 kg)',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 200,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Flex includes 30 kg Weight Concept checked allowance + 7 kg combined carry-on.'
    },
    {
      id: 'business',
      name: 'Business Class (40 kg)',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 40 kg total checked allowance (max 32 kg/bag) + 14 kg cabin allowance ($0).'
    }
  ],

  airarabia: [
    {
      id: 'basic',
      name: 'Basic Fare (10 kg Cabin Only)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 100,
      secondCheckedFee: 200,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Basic includes 10 kg combined cabin allowance (7 kg overhead + 3 kg under-seat) with 0 free checked baggage (20 kg add-on ~AED 100+).'
    },
    {
      id: 'value',
      name: 'Value Fare (20 kg Included)',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 100,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Value includes 20 kg Weight Concept checked baggage + 10 kg combined cabin allowance.'
    },
    {
      id: 'ultimate',
      name: 'Ultimate Fare (30–40 kg)',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Ultimate includes 30–40 kg Weight Concept checked allowance + 10 kg combined cabin allowance ($0).'
    }
  ],

  gulfair: [
    {
      id: 'standard',
      name: 'Economy Light (1 Free Bag)',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 130,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Light includes 1 free 23 kg checked bag + 6 kg carry-on (45 x 40 x 30 cm) + personal item. 2nd bag $130 USD prepaid.'
    },
    {
      id: 'smart',
      name: 'Economy Smart / Flex (2 Free Bags)',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Smart & Flex include 2 free checked bags (23 kg each) + 6 kg carry-on ($0).'
    },
    {
      id: 'business',
      name: 'Falcon Gold Business',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Falcon Gold Business includes 2 free checked bags (32 kg / 70 lbs each) + 9 kg cabin allowance ($0).'
    }
  ],

  zipair: [
    {
      id: 'standard',
      name: 'Standard (7 kg Cabin Only)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 38,
      secondCheckedFee: 76,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Standard includes 7 kg combined cabin allowance (40 x 25 x 20 cm + 35 x 25 x 20 cm) only. Checked bags up to 30 kg start ~$38 USD regional / ~$60+ transpacific.'
    },
    {
      id: 'value',
      name: 'Value Package (1 x 30 kg Included)',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 38,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 66,
      fareNote: 'Value package includes 1 checked bag up to 30 kg (66 lbs) + 7 kg combined cabin allowance.'
    },
    {
      id: 'flexbiz',
      name: 'Flex Biz (15 kg Cabin + Lounge/Seat)',
      includedCheckedBags: 0,
      firstCheckedFee: 38,
      secondCheckedFee: 76,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Flex Biz boosts combined cabin weight to 15 kg (33 lbs); checked bags up to 30 kg are paid separately.'
    }
  ],

  jetstar: [
    {
      id: 'basic',
      name: 'Starter (7 kg Carry-On Only)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 60,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Starter includes 7 kg combined carry-on + personal item only (0 free checked bags; 15–20 kg prepaid starts ~AUD $30 domestic).'
    },
    {
      id: 'plus',
      name: 'Starter Plus (20 kg Included)',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 30,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Starter Plus includes 20 kg Weight Concept checked baggage + 7 kg combined carry-on.'
    },
    {
      id: 'max',
      name: 'Starter Max / Business (30 kg)',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 30,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Starter Max & Business include 30 kg checked weight (Business includes 14 kg cabin allowance across 2 pcs).'
    }
  ],

  vueling: [
    {
      id: 'basic',
      name: 'Fly Light (Under-Seat Only)',
      isDefault: true,
      includedCheckedBags: 0,
      firstCheckedFee: 30,
      secondCheckedFee: 45,
      carryOnAllowed: false,
      carryOnFee: 25,
      carryOnRestrictionNotice: 'Fly Light includes 1 under-seat bag ONLY (40 x 30 x 20 cm). Overhead 10 kg cabin bag costs ~€10–€59 (€25 avg) online.',
      fareNote: 'Fly Light includes 1 free under-seat bag (40 x 30 x 20 cm) only. Overhead 10 kg cabin bag avg ~€25 online; 1st 20 kg checked bag avg ~€30 online.'
    },
    {
      id: 'optima',
      name: 'Fly / Optima',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Fly / Optima bundles include 10 kg overhead cabin bag + 1 personal item and up to 1 checked bag (25 kg on Optima).'
    },
    {
      id: 'grande',
      name: 'Fly Grande (Cabin + 25 kg Checked)',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 45,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Fly Grande includes 10 kg overhead carry-on + 40 x 30 x 20 cm personal item + 1 x 25 kg checked bag.'
    }
  ],

  condor: [
    {
      id: 'standard',
      name: 'Economy Classic',
      isDefault: true,
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 100,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: Economy Classic includes 1 free 20 kg checked bag + 8 kg combined carry-on + personal item.',
      regionalVariants: {
        TRANSATLANTIC: {
          includedCheckedBags: 1,
          firstCheckedFee: 0,
          secondCheckedFee: 100,
          fareNote: 'Transatlantic (North America ↔ Germany): Economy Classic includes 1 free 23 kg (50 lb) checked bag + 8 kg combined carry-on.'
        }
      }
    },
    {
      id: 'light',
      name: 'Economy Light (Carry-On Only)',
      includedCheckedBags: 0,
      firstCheckedFee: 75,
      secondCheckedFee: 100,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Within Europe: Economy Light includes overhead carry-on + personal item (8 kg combined) with 0 free checked bags (€75 EU / €100 long-haul).',
      regionalVariants: {
        TRANSATLANTIC: {
          firstCheckedFee: 100,
          secondCheckedFee: 120,
          fareNote: 'Transatlantic Economy Light includes 8 kg combined carry-on + personal item; 1st checked bag €100.'
        }
      }
    },
    {
      id: 'flex',
      name: 'Economy Flex',
      includedCheckedBags: 1,
      firstCheckedFee: 0,
      secondCheckedFee: 100,
      carryOnAllowed: true,
      carryOnFee: 0,
      fareNote: 'Economy Flex includes 1 free checked bag (20 kg EU / 23 kg long-haul) + 8 kg combined carry-on.'
    },
    {
      id: 'business',
      name: 'Business Class',
      includedCheckedBags: 2,
      firstCheckedFee: 0,
      secondCheckedFee: 0,
      carryOnAllowed: true,
      carryOnFee: 0,
      checkedWeightCapLbs: 70,
      fareNote: 'Business Class includes 2 free checked bags (32 kg / 70 lbs each) + 16 kg combined cabin allowance ($0).'
    }
  ]
};

export const AIRLINE_BASE_REGION: Record<string, BaggageRouteRegion> = {
  britishairways: 'WITHIN_EUROPE',
  airfrance_klm: 'WITHIN_EUROPE',
  lufthansa: 'WITHIN_EUROPE',
  iberia: 'WITHIN_EUROPE',
  sas: 'WITHIN_EUROPE',
  ita: 'WITHIN_EUROPE',
  tap: 'WITHIN_EUROPE',
  finnair: 'WITHIN_EUROPE',
  lot: 'WITHIN_EUROPE',
  brussels: 'WITHIN_EUROPE',
  aegean: 'WITHIN_EUROPE',
  norwegian: 'WITHIN_EUROPE',
  pegasus: 'WITHIN_EUROPE',
  vueling: 'WITHIN_EUROPE',
  condor: 'WITHIN_EUROPE',
  royalairmaroc: 'WITHIN_EUROPE',
  egyptair: 'WITHIN_EUROPE',
  saudia: 'DOMESTIC_OTHER',
  thaiairways: 'DOMESTIC_OTHER',
  malaysiaairlines: 'DOMESTIC_OTHER',
  airasia: 'DOMESTIC_OTHER',
  cebupacific: 'DOMESTIC_OTHER',
  flydubai: 'DOMESTIC_OTHER',
  airarabia: 'DOMESTIC_OTHER',
  gulfair: 'DOMESTIC_OTHER',
  zipair: 'TRANSPACIFIC',
  jetstar: 'DOMESTIC_OTHER',
  virginaustralia: 'DOMESTIC_OTHER',
  airnewzealand: 'TRANSPACIFIC',
  aerlingus: 'TRANSATLANTIC',
  qantas: 'TRANSPACIFIC'
};

export function getAirlineBaseRegion(airlineId: string): BaggageRouteRegion {
  return AIRLINE_BASE_REGION[airlineId] || 'NORTH_AMERICA_SUN';
}

export function resolveAirlineKey(airlineKeyOrName: string): string | null {
  if (!airlineKeyOrName || !airlineKeyOrName.trim()) return null;

  const clean = airlineKeyOrName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const compactClean = clean.replace(/\s+/g, '');
  if (AIRLINE_FARE_FAMILIES_DATA[compactClean]) {
    return compactClean;
  }
  if (AIRLINE_FARE_FAMILIES_DATA[clean]) {
    return clean;
  }

  const keyMap: Record<string, string> = {
    'air canada': 'aircanada',
    'ac': 'aircanada',
    'westjet': 'westjet',
    'west jet': 'westjet',
    'ws': 'westjet',
    'porter': 'porter',
    'porter airlines': 'porter',
    'pd': 'porter',
    'air transat': 'airtransat',
    'transat': 'airtransat',
    'ts': 'airtransat',
    'flair': 'flair',
    'flair airlines': 'flair',
    'f8': 'flair',
    'delta': 'delta',
    'delta air lines': 'delta',
    'delta airlines': 'delta',
    'dl': 'delta',
    'american': 'american',
    'american airlines': 'american',
    'aa': 'american',
    'united': 'united',
    'united airlines': 'united',
    'ua': 'united',
    'southwest': 'southwest',
    'southwest airlines': 'southwest',
    'wn': 'southwest',
    'jetblue': 'jetblue',
    'jetblue airways': 'jetblue',
    'b6': 'jetblue',
    'alaska': 'alaska',
    'alaska airlines': 'alaska',
    'as': 'alaska',
    'hawaiian': 'hawaiian',
    'hawaiian airlines': 'hawaiian',
    'ha': 'hawaiian',
    'spirit': 'spirit',
    'spirit airlines': 'spirit',
    'nk': 'spirit',
    'frontier': 'frontier',
    'frontier airlines': 'frontier',
    'f9': 'frontier',
    'allegiant': 'allegiant',
    'allegiant air': 'allegiant',
    'g4': 'allegiant',
    'sun country': 'suncountry',
    'sun country airlines': 'suncountry',
    'sy': 'suncountry',
    'british airways': 'britishairways',
    'ba': 'britishairways',
    'airfrance': 'airfrance_klm',
    'air france': 'airfrance_klm',
    'klm': 'airfrance_klm',
    'air france klm': 'airfrance_klm',
    'air france / klm': 'airfrance_klm',
    'af': 'airfrance_klm',
    'lufthansa': 'lufthansa',
    'lufthansa group': 'lufthansa',
    'lufthansa group (swiss / austrian)': 'lufthansa',
    'lh': 'lufthansa',
    'ryanair': 'ryanair',
    'fr': 'ryanair',
    'easyjet': 'easyjet',
    'u2': 'easyjet',
    'turkish': 'turkish',
    'turkish airlines': 'turkish',
    'tk': 'turkish',
    'iberia': 'iberia',
    'ib': 'iberia',
    'sas': 'sas',
    'scandinavian airlines': 'sas',
    'scandinavian airlines (sas)': 'sas',
    'sk': 'sas',
    'virgin': 'virgin',
    'virginatlantic': 'virgin',
    'virgin atlantic': 'virgin',
    'vs': 'virgin',
    'ita': 'ita',
    'itaairways': 'ita',
    'ita airways': 'ita',
    'ita airways (alitalia)': 'ita',
    'az': 'ita',
    'tap': 'tap',
    'tap air portugal': 'tap',
    'tp': 'tap',
    'finnair': 'finnair',
    'ay': 'finnair',
    'wizz': 'wizzair',
    'wizz air': 'wizzair',
    'w6': 'wizzair',
    'singapore': 'singapore',
    'singapore airlines': 'singapore',
    'sq': 'singapore',
    'ana': 'ana',
    'all nippon airways': 'ana',
    'all nippon airways (ana)': 'ana',
    'nh': 'ana',
    'jal': 'jal',
    'japanairlines': 'jal',
    'japan airlines': 'jal',
    'japan airlines (jal)': 'jal',
    'jl': 'jal',
    'cathay': 'cathay',
    'cathaypacific': 'cathay',
    'cathay pacific': 'cathay',
    'cx': 'cathay',
    'korean air': 'koreanair',
    'ke': 'koreanair',
    'eva': 'eva',
    'evaair': 'eva',
    'eva air': 'eva',
    'br': 'eva',
    'emirates': 'emirates',
    'ek': 'emirates',
    'qantas': 'qantas',
    'qf': 'qantas',
    'qatar': 'qatar',
    'qatarairways': 'qatar',
    'qatar airways': 'qatar',
    'qr': 'qatar',
    'etihad': 'etihad',
    'etihad airways': 'etihad',
    'ey': 'etihad',
    'air india': 'airindia',
    'ai': 'airindia',
    'asiana': 'asiana',
    'asiana airlines': 'asiana',
    'oz': 'asiana',
    'vietnam': 'vietnam',
    'vietnamairlines': 'vietnam',
    'vietnam airlines': 'vietnam',
    'vn': 'vietnam',
    'ethiopian': 'ethiopian',
    'ethiopian airlines': 'ethiopian',
    'et': 'ethiopian',
    'aerlingus': 'aerlingus',
    'aer lingus': 'aerlingus',
    'ei': 'aerlingus',
    'lot': 'lot',
    'lot polish': 'lot',
    'lot polish airlines': 'lot',
    'lo': 'lot',
    'icelandair': 'icelandair',
    'iceland air': 'icelandair',
    'fi': 'icelandair',
    'philippineairlines': 'philippineairlines',
    'philippine airlines': 'philippineairlines',
    'pal': 'philippineairlines',
    'pr': 'philippineairlines',
    'aeromexico': 'aeromexico',
    'am': 'aeromexico',
    'copa': 'copa',
    'copa airlines': 'copa',
    'cm': 'copa',
    'latam': 'latam',
    'latam airlines': 'latam',
    'la': 'latam',
    'avianca': 'avianca',
    'av': 'avianca',
    'airchina': 'airchina',
    'air china': 'airchina',
    'ca': 'airchina',
    'chinasouthern': 'chinasouthern',
    'china southern': 'chinasouthern',
    'china southern airlines': 'chinasouthern',
    'cz': 'chinasouthern',
    'chinaeastern': 'chinaeastern',
    'china eastern': 'chinaeastern',
    'china eastern airlines': 'chinaeastern',
    'mu': 'chinaeastern',
    'chinaairlines': 'chinaairlines',
    'china airlines': 'chinaairlines',
    'ci': 'chinaairlines',
    'indigo': 'indigo',
    '6e': 'indigo',
    'airasia': 'airasia',
    'air asia': 'airasia',
    'ak': 'airasia',
    'thai': 'thaiairways',
    'thaiairways': 'thaiairways',
    'thai airways': 'thaiairways',
    'tg': 'thaiairways',
    'malaysia': 'malaysiaairlines',
    'malaysiaairlines': 'malaysiaairlines',
    'malaysia airlines': 'malaysiaairlines',
    'mh': 'malaysiaairlines',
    'egyptair': 'egyptair',
    'egypt air': 'egyptair',
    'egypt airways': 'egyptair',
    'ms': 'egyptair',
    'royalairmaroc': 'royalairmaroc',
    'royal air maroc': 'royalairmaroc',
    'at': 'royalairmaroc',
    'saudia': 'saudia',
    'saudi arabian airlines': 'saudia',
    'sv': 'saudia',
    'airnewzealand': 'airnewzealand',
    'air new zealand': 'airnewzealand',
    'nz': 'airnewzealand',
    'virginaustralia': 'virginaustralia',
    'virgin australia': 'virginaustralia',
    'va': 'virginaustralia',
    'cebupacific': 'cebupacific',
    'cebu pacific': 'cebupacific',
    '5j': 'cebupacific',
    'norwegian': 'norwegian',
    'norwegian air': 'norwegian',
    'norwegian air shuttle': 'norwegian',
    'dy': 'norwegian',
    'brussels': 'brussels',
    'brussels airlines': 'brussels',
    'sn': 'brussels',
    'aegean': 'aegean',
    'aegean airlines': 'aegean',
    'a3': 'aegean',
    'pegasus': 'pegasus',
    'pegasus airlines': 'pegasus',
    'pc': 'pegasus',
    'flydubai': 'flydubai',
    'fly dubai': 'flydubai',
    'fz': 'flydubai',
    'airarabia': 'airarabia',
    'air arabia': 'airarabia',
    'g9': 'airarabia',
    'gulfair': 'gulfair',
    'gulf air': 'gulfair',
    'gf': 'gulfair',
    'zipair': 'zipair',
    'zipair tokyo': 'zipair',
    'zg': 'zipair',
    'jetstar': 'jetstar',
    'jetstar airways': 'jetstar',
    'jq': 'jetstar',
    'vueling': 'vueling',
    'vueling airlines': 'vueling',
    'vy': 'vueling',
    'condor': 'condor',
    'condor airlines': 'condor',
    'de': 'condor'
  };

  const matchedId = keyMap[clean] || keyMap[compactClean];
  if (matchedId && AIRLINE_FARE_FAMILIES_DATA[matchedId]) {
    return matchedId;
  }

  const cleanWords = clean.split(' ');
  for (const [key, id] of Object.entries(keyMap)) {
    if (key.length <= 3) {
      if (cleanWords.includes(key) && AIRLINE_FARE_FAMILIES_DATA[id]) {
        return id;
      }
    } else if (clean.includes(key) || key.includes(clean)) {
      if (AIRLINE_FARE_FAMILIES_DATA[id]) {
        return id;
      }
    }
  }

  return null;
}

export function applyRegionalVariant(
  fam: AirlineFareFamily,
  routeRegion?: BaggageRouteRegion
): AirlineFareFamily {
  if (!routeRegion || !fam.regionalVariants || !fam.regionalVariants[routeRegion]) {
    return fam;
  }
  const variant = fam.regionalVariants[routeRegion]!;
  return {
    ...fam,
    ...variant,
    carryOnRestrictionNotice:
      'carryOnRestrictionNotice' in variant
        ? variant.carryOnRestrictionNotice
        : fam.carryOnRestrictionNotice
  };
}

export function airlineHasRegionalVariants(airlineKeyOrName: string): boolean {
  const id = resolveAirlineKey(airlineKeyOrName);
  if (!id) return false;
  const fams = AIRLINE_FARE_FAMILIES_DATA[id] || [];
  return fams.some((f) => f.regionalVariants && Object.keys(f.regionalVariants).length > 0);
}

export function getAirlineDefinedRegions(airlineKeyOrName: string): BaggageRouteRegion[] {
  const id = resolveAirlineKey(airlineKeyOrName);
  if (!id) return [];
  const fams = AIRLINE_FARE_FAMILIES_DATA[id] || [];
  const regions = new Set<BaggageRouteRegion>();
  if (fams.some((f) => f.regionalVariants && Object.keys(f.regionalVariants).length > 0)) {
    regions.add(getAirlineBaseRegion(id));
  }
  fams.forEach((f) => {
    if (f.regionalVariants) {
      (Object.keys(f.regionalVariants) as BaggageRouteRegion[]).forEach((r) => regions.add(r));
    }
  });
  const order: BaggageRouteRegion[] = [
    'NORTH_AMERICA_SUN',
    'WITHIN_EUROPE',
    'TRANSATLANTIC',
    'TRANSPACIFIC',
    'LATIN_AMERICA',
    'DOMESTIC_OTHER'
  ];
  return order.filter((r) => regions.has(r));
}

export function getAirlineFareFamilies(
  airlineKeyOrName: string,
  routeRegion?: BaggageRouteRegion
): AirlineFareFamily[] {
  const id = resolveAirlineKey(airlineKeyOrName);
  if (!id) {
    return [
      {
        id: 'standard',
        name: 'Standard / Published Policy',
        isDefault: true,
        includedCheckedBags: 0,
        firstCheckedFee: 35,
        secondCheckedFee: 50,
        carryOnAllowed: true,
        carryOnFee: 0,
        fareNote: 'Estimate from published airline fee tables. Airlines change fees — confirm at booking.'
      }
    ];
  }

  const baseFamilies = AIRLINE_FARE_FAMILIES_DATA[id];
  if (!routeRegion) return baseFamilies;
  return baseFamilies.map((f) => applyRegionalVariant(f, routeRegion));
}

export function getRegionalComparisonSections(
  airlineKeyOrName: string,
  lang: AppLang = 'en-CA'
): Array<{
  region: BaggageRouteRegion;
  regionLabel: string;
  families: AirlineFareFamily[];
}> {
  const id = resolveAirlineKey(airlineKeyOrName);
  if (!id) return [];
  const regions = getAirlineDefinedRegions(id);
  if (regions.length <= 1) {
    return [];
  }
  return regions.map((region) => ({
    region,
    regionLabel: getRouteRegionShortLabel(region, lang),
    families: getAirlineFareFamilies(id, region)
  }));
}

export function deriveSeatClassFromFareFamily(fareFamilyId?: string, fareFamilyName?: string): string {
  const combined = `${fareFamilyId || ''} ${fareFamilyName || ''}`.toLowerCase();
  if (/business|first|polaris|mint|club|upper|royal|prestige|executive|stretch|saga|signature|mabuhay|cloud[_ ]?nine/.test(combined)) {
    return 'Business / First Class';
  }
  if (/premium|world[_ ]?traveller[_ ]?plus|comfort|extra[_ ]?legroom/.test(combined)) {
    return 'Comfort+ / Extra Legroom';
  }
  if (/basic|ultrabasic|eco[_ ]?budget|\blight\b|_light\b|superlight|\bsaver\b|\bdiscount\b|\blite\b|ecofly|\bbare\b/.test(combined)) {
    return 'Basic Economy';
  }
  return 'Main Cabin';
}

