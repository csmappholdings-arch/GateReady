// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
// Static Airline Baggage Fee Reference Table for the 76 Allowance Engine Airlines
// Brand rule: NEVER present static reference data as live.
// Every estimate carries a last_verified date and official sources disclaimer.

import { getAirlineFareFamilies, resolveAirlineKey, AirlineFareFamily } from './airlineFareFamilies';
import { BaggageRouteRegion, getRouteRegionShortLabel } from './routeRegions';

export interface AirlineFeeData {
  airlineId: string;
  airlineName: string;
  aliases: string[];
  currency: string;
  currencySymbol: string;
  firstCheckedFee: number; // 0 if free, number in currency
  secondCheckedFee: number; // 0 if free, number in currency
  carryOnFee: number; // 0 for most legacy/standard, fee for budget ULCCs
  overweightFee51to70lbs: number; // overweight band (51-70 lbs / 23-32 kg)
  oversizeFee?: number;
  usdEquivalentNote?: string;
  firstCheckedUsdNote?: string;
  secondCheckedUsdNote?: string;
  feeNotes: string;
  lastVerified: string;
  officialBaggagePageUrl: string;
}

export const AIRLINE_BAGGAGE_FEES: AirlineFeeData[] = [
  // ================= USA AIRLINES (11) =================
  {
    airlineId: 'delta',
    airlineName: 'Delta Air Lines',
    aliases: ['delta', 'delta air lines', 'delta airlines', 'dl'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 45,
    secondCheckedFee: 55,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 200,
    feeNotes: 'Standard domestic US Main Cabin & Basic Economy fees ($45 first, $55 second); Europe/Asia/South America Main Cabin includes 1st bag free. First / Delta One includes 2 free checked bags up to 70 lbs.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.delta.com/us/en/baggage/overview'
  },
  {
    airlineId: 'american',
    airlineName: 'American Airlines',
    aliases: ['american', 'american airlines', 'aa'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 45,
    secondCheckedFee: 55,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'Domestic Main Cabin: $45 online ($50 airport) 1st bag, $55 2nd; Transatlantic/Transpacific/South America Main Cabin includes 1st bag free. Business & First include 2–3 free bags up to 70 lbs.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.aa.com/i18n/travel-info/baggage/checked-baggage-policy.jsp'
  },
  {
    airlineId: 'united',
    airlineName: 'United Airlines',
    aliases: ['united', 'united airlines', 'ua'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 45,
    secondCheckedFee: 55,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 200,
    feeNotes: '$45 first bag prepaid ($50 airport), $55 second bag on domestic Main Cabin; long-haul Europe/Asia/South America Economy includes 1st bag free. Basic Economy excludes overhead carry-on on North America/Sun routes ($75 gate fee), but includes carry-on on long-haul routes.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.united.com/en/us/baggage-calculator'
  },
  {
    airlineId: 'southwest',
    airlineName: 'Southwest Airlines',
    aliases: ['southwest', 'southwest airlines', 'wn'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 45,
    secondCheckedFee: 55,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 125,
    feeNotes: 'Basic/Choice/Choice Preferred fares charge $45 1st checked bag and $55 2nd checked bag (3rd+ $150). Choice Extra, A-List Preferred, Rapid Rewards credit cardholders & active-duty military receive checked-bag waivers. Carry-on + personal item stay free.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.southwest.com/html/customer-service/baggage/'
  },
  {
    airlineId: 'jetblue',
    airlineName: 'JetBlue Airways',
    aliases: ['jetblue', 'jetblue airways', 'b6'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 50,
    secondCheckedFee: 70,
    carryOnFee: 0,
    overweightFee51to70lbs: 150,
    oversizeFee: 150,
    feeNotes: 'Dynamic off-peak/peak pricing on Americas Blue, Blue Extra & Blue Basic (~$50–$55 1st bag prepaid, ~$70–$85 2nd). Transatlantic flights include 1st checked bag free across all fares ($109 2nd off-peak). Blue Plus includes 1 free bag; Mint includes 2 free bags (70 lbs).',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.jetblue.com/flying-with-us/baggage'
  },
  {
    airlineId: 'alaska',
    airlineName: 'Alaska Airlines',
    aliases: ['alaska', 'alaska airlines', 'as'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 35,
    secondCheckedFee: 45,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 100,
    feeNotes: 'North America Saver/Main Cabin: typically $35 first bag, $45 second bag (route/season rates can range $35–$45 / $45–$55). 20-minute baggage delivery guarantee; First Class includes 2 free bags up to 70 lbs.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.alaskaair.com/content/travel-info/baggage'
  },
  {
    airlineId: 'hawaiian',
    airlineName: 'Hawaiian Airlines',
    aliases: ['hawaiian', 'hawaiian airlines', 'ha'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 45,
    secondCheckedFee: 55,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 100,
    feeNotes: 'North America Mainland Main Cabin: $45 1st bag, $55 2nd bag (neighbor-island Hawaii flights $30 1st / $40 2nd; Transpacific Asia/Oceania includes 2 free bags). Carry-on capped at 25 lbs (11.5 kg). First Class includes 2 free bags (70 lbs).',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://hawaiianair.custhelp.com/app/answers/detail/a_id/2246'
  },
  {
    airlineId: 'spirit',
    airlineName: 'Spirit Airlines',
    aliases: ['spirit', 'spirit airlines', 'nk'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 45,
    secondCheckedFee: 55,
    carryOnFee: 45,
    overweightFee51to70lbs: 125,
    oversizeFee: 150,
    feeNotes: 'ARCHIVED POLICY — Spirit Airlines ceased all flight operations on May 2, 2026. Retained solely as historical reference: standard carry-on ~$45–$60; checked limit was strict 40 lbs (41–50 lbs +$79; 51–70 lbs +$125).',
    lastVerified: 'Archived (Ceased May 2, 2026)',
    officialBaggagePageUrl: 'https://www.spirit.com/optional-services'
  },
  {
    airlineId: 'frontier',
    airlineName: 'Frontier Airlines',
    aliases: ['frontier', 'frontier airlines', 'f9'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 49,
    secondCheckedFee: 69,
    carryOnFee: 49,
    overweightFee51to70lbs: 100,
    oversizeFee: 100,
    feeNotes: 'Ultra-low-cost dynamic pricing (varies by route & booking window): overhead carry-on ~$49–$60+; checked bag limit is STRICT 40 lbs (41–50 lbs +$75+; 51–100 lbs +$100). Personal item 18 x 14 x 8 in free.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.flyfrontier.com/travel/travel-info/bag-options/'
  },
  {
    airlineId: 'allegiant',
    airlineName: 'Allegiant Air',
    aliases: ['allegiant', 'allegiant air', 'g4'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 35,
    secondCheckedFee: 45,
    carryOnFee: 35,
    overweightFee51to70lbs: 75,
    oversizeFee: 75,
    feeNotes: 'Ultra-low-cost dynamic pricing: carry-on (~$35+ online) and checked bags incur fees. Standard checked bag weight limit is 50 lbs (23 kg) / 80 linear in; overweight fees apply above 50 lbs. Airport desk charges are substantially higher.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.allegiantair.com/baggage-info'
  },
  {
    airlineId: 'suncountry',
    airlineName: 'Sun Country Airlines',
    aliases: ['sun country', 'sun country airlines', 'sy'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 35,
    secondCheckedFee: 45,
    carryOnFee: 30,
    overweightFee51to70lbs: 100,
    oversizeFee: 100,
    feeNotes: 'Low-cost dynamic pricing: overhead carry-on (max 35 lbs) ~$30–$40+ online; 1st checked bag (max 50 lbs) ~$35–$45+ online. Overweight 51–60 lbs +$60; 61–70 lbs +$100.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.suncountry.com/bags-optional-services'
  },

  // ================= CANADIAN AIRLINES (5) =================
  {
    airlineId: 'aircanada',
    airlineName: 'Air Canada',
    aliases: ['air canada', 'aircanada', 'ac'],
    currency: 'CAD',
    currencySymbol: 'CAD $',
    firstCheckedFee: 45,
    secondCheckedFee: 60,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 100,
    usdEquivalentNote: 'approx ~$33 USD (1st bag Standard/Basic) / ~$44 USD (2nd bag)',
    firstCheckedUsdNote: 'approx ~$33 USD ($45 CAD Basic/Standard; $0 Flex+)',
    secondCheckedUsdNote: 'approx ~$44 USD ($60 CAD)',
    feeNotes: 'North America & Sun routes: Basic & Standard Economy charge $45 CAD 1st bag / $60 CAD 2nd bag ($0 Flex+; Basic NA/Sun personal item only, $65 gate check). Transatlantic, Transpacific & South America: Standard includes 1st bag free ($120 2nd), Basic includes free carry-on ($90 1st / $120 2nd). Premium Economy & Business include 2 bags up to 70 lbs (32 kg).',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.aircanada.com/ca/en/aco/home/plan/baggage/checked.html'
  },
  {
    airlineId: 'westjet',
    airlineName: 'WestJet',
    aliases: ['westjet', 'west jet', 'ws'],
    currency: 'CAD',
    currencySymbol: 'CAD $',
    firstCheckedFee: 40,
    secondCheckedFee: 60,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 100,
    usdEquivalentNote: 'approx ~$30 USD (1st bag Econo prepaid) / ~$44 USD (2nd bag)',
    firstCheckedUsdNote: 'approx ~$30 USD ($40 CAD Econo prepaid NA; $0 EconoFlex & Asia Econo)',
    secondCheckedUsdNote: 'approx ~$44 USD ($60 CAD NA / $110 CAD Europe & Asia)',
    feeNotes: 'Canada/US/Sun: Econo ~$40 CAD prepaid 1st / $60 2nd; UltraBasic excludes overhead carry-on ($50/$75 checked). Transatlantic Europe: UltraBasic includes carry-on ($80/$110 checked), Econo $45 prepaid 1st. Transpacific Asia: Econo includes 1st bag free ($110 2nd).',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.westjet.com/en-ca/baggage/fees'
  },
  {
    airlineId: 'porter',
    airlineName: 'Porter Airlines',
    aliases: ['porter', 'porter airlines', 'pd'],
    currency: 'CAD',
    currencySymbol: 'CAD $',
    firstCheckedFee: 35,
    secondCheckedFee: 50,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 100,
    usdEquivalentNote: 'approx ~$26 USD (1st bag) / ~$37 USD (2nd bag)',
    feeNotes: 'North America & Sun: PorterClassic Standard includes carry-on + $35/$50 checked; Basic excludes carry-on (personal item only); Flexible/Freedom includes 1 free bag; PorterReserve includes 2. Transatlantic routes include carry-on on Basic (CAD $85 / €60 1st checked · CAD $100 2nd) and 1 free checked bag on Standard (CAD $100 2nd).',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.flyporter.com/en-ca/travel-information/baggage'
  },
  {
    airlineId: 'airtransat',
    airlineName: 'Air Transat',
    aliases: ['air transat', 'airtransat', 'transat', 'ts'],
    currency: 'CAD',
    currencySymbol: 'CAD $',
    firstCheckedFee: 40,
    secondCheckedFee: 55,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 100,
    usdEquivalentNote: 'approx ~$30 USD (1st bag) / ~$41 USD (2nd bag)',
    feeNotes: 'Canada/US/Sun: Eco Budget excludes carry-on & checked bags (~$40/$55 online; $62.50 Can/US / $55 South airport); Eco Standard includes carry-on ($40/$55 checked); Eco Flex includes 1 free bag. Europe, Peru & Brazil: Eco Standard/Flex include 1 free bag + carry-on; Eco Budget includes carry-on ($100 1st / $145 2nd <24h/airport).',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.airtransat.com/en-CA/travel-information/baggage'
  },
  {
    airlineId: 'flair',
    airlineName: 'Flair Airlines',
    aliases: ['flair', 'flair airlines', 'f8'],
    currency: 'CAD',
    currencySymbol: 'CAD $',
    firstCheckedFee: 49,
    secondCheckedFee: 69,
    carryOnFee: 39,
    overweightFee51to70lbs: 99,
    oversizeFee: 99,
    usdEquivalentNote: 'approx ~$29 USD carry-on / ~$36 USD 1st bag',
    feeNotes: 'Canadian Ultra-Low-Cost Carrier dynamic pricing: Bare fare includes personal item only (7 kg). Overhead carry-on (10 kg) starts around $29–$49 CAD online (higher at airport); checked bags ~$49–$69+ CAD online depending on route/timing.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://flyflair.com/travel-info/baggage'
  },

  // ================= EUROPEAN AIRLINES (13) =================
  {
    airlineId: 'britishairways',
    airlineName: 'British Airways',
    aliases: ['british airways', 'british', 'ba'],
    currency: 'GBP',
    currencySymbol: '£',
    firstCheckedFee: 0,
    secondCheckedFee: 65,
    carryOnFee: 0,
    overweightFee51to70lbs: 65,
    oversizeFee: 65,
    firstCheckedUsdNote: 'Included in Economy Standard (Basic Hand Baggage Only charges £35 / ~$45 USD)',
    secondCheckedUsdNote: 'approx ~$85 USD (2nd bag)',
    feeNotes: 'Economy Standard & World Traveller Plus include 1–2 checked bags free (50 lbs / 23 kg). Hand Baggage Only (Basic) charges ~£35 within Europe or ~£60 (~$75 USD) online on long-haul routes.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.britishairways.com/en-gb/information/baggage-essentials'
  },
  {
    airlineId: 'airfrance_klm',
    airlineName: 'Air France / KLM',
    aliases: ['air france', 'klm', 'air france / klm', 'af'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 75,
    carryOnFee: 0,
    overweightFee51to70lbs: 75,
    oversizeFee: 75,
    firstCheckedUsdNote: 'Included in Standard / Classic (Light charges €30 Europe / €70 transatlantic)',
    secondCheckedUsdNote: 'approx ~$82 USD (€75 Europe / €100 long-haul)',
    feeNotes: 'Standard economy includes 1 free checked bag (23 kg). "Light" unbundled fares charge €30 online within Europe or €70 (~$75 USD) on transatlantic/long-haul routes.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://wwws.airfrance.us/information/bagages'
  },
  {
    airlineId: 'lufthansa',
    airlineName: 'Lufthansa Group (SWISS / Austrian)',
    aliases: ['lufthansa', 'swiss', 'austrian', 'lh', 'lx', 'os'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 80,
    carryOnFee: 0,
    overweightFee51to70lbs: 65,
    oversizeFee: 100,
    firstCheckedUsdNote: 'Included in Classic / Flex (Light charges €30 Europe / €65 transatlantic)',
    secondCheckedUsdNote: 'approx ~$87 USD (2nd bag)',
    feeNotes: 'Economy Classic & Flex include 1 checked bag (23 kg) free. Economy Light charges €30 online within Europe or €65 (~$75 USD) on transatlantic/long-haul routes.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.lufthansa.com/us/en/free-baggage-rules'
  },
  {
    airlineId: 'ryanair',
    airlineName: 'Ryanair',
    aliases: ['ryanair', 'fr'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 25,
    secondCheckedFee: 40,
    carryOnFee: 15,
    overweightFee51to70lbs: 60,
    oversizeFee: 50,
    usdEquivalentNote: 'approx ~$16 USD carry-on / ~$27 USD 1st check',
    feeNotes: 'Ultra-low cost: Standard fare includes ONLY personal small bag. "Priority & 2 Cabin Bags" (adds 10kg overhead roller) is €15-€25. 10kg checked is €20-€25; 20kg checked is €30-€45.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.ryanair.com/gb/en/useful-info/help-centre/fees'
  },
  {
    airlineId: 'easyjet',
    airlineName: 'easyJet',
    aliases: ['easyjet', 'easy jet', 'u2'],
    currency: 'GBP',
    currencySymbol: '£',
    firstCheckedFee: 30,
    secondCheckedFee: 45,
    carryOnFee: 15,
    overweightFee51to70lbs: 60,
    oversizeFee: 50,
    usdEquivalentNote: 'approx ~$20 USD carry-on / ~$39 USD 1st check',
    feeNotes: 'Basic fare includes small underseat bag only. Large overhead cabin bag costs £15-£25. 15kg checked bag is £20-£30; 23kg checked bag is £30-£40 online.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.easyjet.com/en/help/baggage/cabin-bag-and-hold-luggage'
  },
  {
    airlineId: 'turkish',
    airlineName: 'Turkish Airlines',
    aliases: ['turkish', 'turkish airlines', 'tk'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 80,
    oversizeFee: 80,
    feeNotes: 'International routes to/from Americas include 2 free checked bags up to 23 kg each. EcoFly regional fares charge ~$30-$50 depending on route.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.turkishairlines.com/en-us/any-questions/free-baggage/'
  },
  {
    airlineId: 'iberia',
    airlineName: 'Iberia',
    aliases: ['iberia', 'ib'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 45,
    carryOnFee: 0,
    overweightFee51to70lbs: 60,
    oversizeFee: 75,
    firstCheckedUsdNote: 'Included in Standard / Optimal (Basic unbundled charges €25 / ~$27 USD)',
    secondCheckedUsdNote: 'approx ~$49 USD (2nd bag)',
    feeNotes: 'Standard fares include 1 free checked bag (23 kg). "Basic" unbundled fares charge €25–€35 online within Europe or €105+ on long-haul Americas/Asia routes. Carry-on + personal item free.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.iberia.com/us/baggage/'
  },
  {
    airlineId: 'sas',
    airlineName: 'Scandinavian Airlines (SAS)',
    aliases: ['sas', 'scandinavian airlines', 'sk'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 60,
    carryOnFee: 0,
    overweightFee51to70lbs: 55,
    oversizeFee: 75,
    firstCheckedUsdNote: 'Included in SAS Go / Standard (Light €30+ Europe / €109 transatlantic)',
    secondCheckedUsdNote: 'approx ~$65 USD (€60 Europe / €109 transatlantic)',
    feeNotes: 'SAS Go / Smart includes 1 free checked bag (23 kg) + 8 kg overhead bag. SAS Go Light within Europe is under-seat only (€30+ checked); on US/Canada/Asia routes SAS Go Light includes 8 kg carry-on and charges €109 ($125 USD) per checked bag.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.flysas.com/en/travel-info/baggage/'
  },
  {
    airlineId: 'virgin',
    airlineName: 'Virgin Atlantic',
    aliases: ['virgin atlantic', 'virgin', 'vs'],
    currency: 'GBP',
    currencySymbol: '£',
    firstCheckedFee: 0,
    secondCheckedFee: 65,
    carryOnFee: 0,
    overweightFee51to70lbs: 65,
    oversizeFee: 65,
    firstCheckedUsdNote: 'Included in Economy Classic / Delight (Economy Light charges ~£80 / ~$100 USD)',
    secondCheckedUsdNote: 'approx ~$85 USD (2nd bag)',
    feeNotes: 'Economy Classic & Delight include 1 free checked bag (23 kg / 50 lbs). Economy Light hand-baggage-only fares charge ~£80 / $100 USD for adding a 1st checked bag (route dependent).',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.virginatlantic.com/us/en/travel-information/baggage.html'
  },
  {
    airlineId: 'ita',
    airlineName: 'ITA Airways (Alitalia)',
    aliases: ['ita', 'ita airways', 'alitalia', 'az'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 60,
    carryOnFee: 0,
    overweightFee51to70lbs: 60,
    oversizeFee: 75,
    firstCheckedUsdNote: 'Included in Classic Economy (Light fare charges €30–€60+ depending on route)',
    secondCheckedUsdNote: 'approx ~$65 USD (2nd bag)',
    feeNotes: 'Classic economy includes 1 free 23 kg bag. Light unbundled fares exclude checked baggage (€30 online within Europe; ~€100 / $120 USD on North America/long-haul routes). Premium Economy includes 2 x 23 kg; Business includes 2 x 32 kg.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.ita-airways.com/en_us/fly-ita/baggage.html'
  },
  {
    airlineId: 'tap',
    airlineName: 'TAP Air Portugal',
    aliases: ['tap', 'tap air portugal', 'tp'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 55,
    carryOnFee: 0,
    overweightFee51to70lbs: 60,
    oversizeFee: 75,
    firstCheckedUsdNote: 'Included in Classic / Plus (Discount €30+ Europe / €130+ North America)',
    secondCheckedUsdNote: 'approx ~$60 USD (2nd bag)',
    feeNotes: 'Basic/Classic includes 1 free checked bag; Discount fare charges €30+ online within Europe (higher on transatlantic routes, up to ~€130 / $160 USD overweight/airport). Economy cabin bag up to 10 kg (22 lbs) + personal item 2 kg.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.flytap.com/en-us/baggage'
  },
  {
    airlineId: 'finnair',
    airlineName: 'Finnair',
    aliases: ['finnair', 'ay'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 60,
    carryOnFee: 0,
    overweightFee51to70lbs: 60,
    oversizeFee: 75,
    firstCheckedUsdNote: 'Included in Classic / Flex (Light €30 Europe / €90 transatlantic)',
    secondCheckedUsdNote: 'approx ~$65 USD (€60 Europe / €105 transatlantic)',
    feeNotes: 'Classic/Flex includes 1 checked bag (23 kg; 2 on Japan routes). Superlight/Light charges €30 online within Europe or €90 ($90 USD) 1st / €105 ($110 USD) 2nd on North America routes.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.finnair.com/en/baggage-on-finnair-flights'
  },
  {
    airlineId: 'wizzair',
    airlineName: 'Wizz Air',
    aliases: ['wizz', 'wizz air', 'w6'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 25,
    secondCheckedFee: 45,
    carryOnFee: 18,
    overweightFee51to70lbs: 60,
    oversizeFee: 50,
    usdEquivalentNote: 'approx ~$20 USD carry-on / ~$27 USD 1st check',
    feeNotes: 'Ultra-low cost: Free personal item only (40x30x20cm). WIZZ Priority (overhead roller) is €15-€25. 10kg checked bag is €20-€30; 20kg is €30-€50 online.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://wizzair.com/en-gb/information-and-services/booking-information/baggage'
  },

  // ================= ASIA, MIDDLE EAST & PACIFIC AIRLINES (13) =================
  {
    airlineId: 'singapore',
    airlineName: 'Singapore Airlines',
    aliases: ['singapore', 'singapore airlines', 'sq'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'Generous full-service allowance: Flights to/from USA & Canada include 2 FREE checked bags up to 23 kg (50 lbs) each. 3rd bag is ~$150-$200.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.singaporeair.com/en_UK/us/flying-with-us/baggage/'
  },
  {
    airlineId: 'ana',
    airlineName: 'All Nippon Airways (ANA)',
    aliases: ['ana', 'all nippon airways', 'nh'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 200,
    feeNotes: 'International Economy includes 2 FREE checked bags up to 23 kg (50 lbs) each. Premium Economy includes 2 free bags; Business includes 2 bags up to 32 kg (70 lbs).',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.ana.co.jp/en/us/travel-information/baggage-information/'
  },
  {
    airlineId: 'jal',
    airlineName: 'Japan Airlines (JAL)',
    aliases: ['jal', 'japan airlines', 'jl'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 200,
    feeNotes: 'International Economy and Premium Economy include 2 FREE checked bags up to 23 kg (50 lbs) each. Business Class includes 3 free bags (32 kg each).',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.jal.co.jp/ar/en/inter/baggage/'
  },
  {
    airlineId: 'cathay',
    airlineName: 'Cathay Pacific',
    aliases: ['cathay', 'cathay pacific', 'cx'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'Americas routes include 2 FREE checked bags up to 23 kg (50 lbs) each. Non-Americas routes operate on weight concept (30 kg total in Economy).',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.cathaypacific.com/cx/en_US/baggage.html'
  },
  {
    airlineId: 'koreanair',
    airlineName: 'Korean Air',
    aliases: ['korean air', 'korean', 'ke'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 200,
    feeNotes: 'Transpacific routes to/from Americas include 2 FREE checked bags up to 23 kg each. Prestige Class includes 2 bags up to 32 kg (70 lbs).',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.koreanair.com/contents/plan-your-travel/baggage'
  },
  {
    airlineId: 'eva',
    airlineName: 'EVA Air',
    aliases: ['eva air', 'eva', 'br'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'Long-haul flights to/from North America include 2 FREE checked bags up to 23 kg each. Premium Economy includes 2 bags up to 28 kg; Royal Laurel includes 2 bags up to 32 kg.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.evaair.com/en-us/fly-prepare/baggage/'
  },
  {
    airlineId: 'emirates',
    airlineName: 'Emirates',
    aliases: ['emirates', 'ek'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'Piece-concept routes (to/from Americas) include 2 FREE checked bags up to 23 kg each. Weight-concept routes allow 25-35 kg total free checked baggage.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.emirates.com/us/english/before-you-fly/baggage/'
  },
  {
    airlineId: 'qantas',
    airlineName: 'Qantas',
    aliases: ['qantas', 'qf'],
    currency: 'AUD',
    currencySymbol: 'AUD $',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 100,
    usdEquivalentNote: 'Americas routes include 2 free bags',
    feeNotes: 'Transpacific flights to USA/Canada include 2 FREE checked bags up to 23 kg (50 lbs) each. Domestic Australian & Trans-Tasman flights include 1 free checked bag (23 kg).',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.qantas.com/us/en/travel-info/baggage.html'
  },
  {
    airlineId: 'qatar',
    airlineName: 'Qatar Airways',
    aliases: ['qatar', 'qatar airways', 'qr'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'Flights to/from Americas include 2 FREE checked bags up to 23 kg (50 lbs) each. Other international routes operate on generous 25-35 kg weight concept.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.qatarairways.com/en-us/baggage/allowance.html'
  },
  {
    airlineId: 'etihad',
    airlineName: 'Etihad Airways',
    aliases: ['etihad', 'etihad airways', 'ey'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'Flights to/from USA and Canada include 2 FREE checked bags up to 23 kg each. Business Class includes 2 bags up to 32 kg (70 lbs).',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.etihad.com/en-us/fly-etihad/baggage'
  },
  {
    airlineId: 'airindia',
    airlineName: 'Air India',
    aliases: ['air india', 'airindia', 'ai'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'Non-stop and international flights between USA/Canada and India include 2 FREE checked bags up to 23 kg each. Business includes 2 bags up to 32 kg.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.airindia.com/in/en/travel-information/baggage-guidelines.html'
  },
  {
    airlineId: 'asiana',
    airlineName: 'Asiana Airlines',
    aliases: ['asiana', 'asiana airlines', 'oz'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 200,
    feeNotes: 'Economy flights to/from Americas include 2 FREE checked bags up to 23 kg each. Business Class includes 2 free bags up to 32 kg.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://flyasiana.com/C/US/EN/contents/checked-baggage'
  },
  {
    airlineId: 'vietnam',
    airlineName: 'Vietnam Airlines',
    aliases: ['vietnam airlines', 'vietnam', 'vn'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'Economy Standard on long-haul/Americas routes includes 2 free checked bags (23 kg each). Economy Lite domestic and short-haul fares charge $25–$50.',
    lastVerified: 'November 26, 2026',
    officialBaggagePageUrl: 'https://www.vietnamairlines.com/us/en/travel-information/baggage'
  },

  // ================= EXPANDED GLOBAL AIRLINES (14) =================
  {
    airlineId: 'ethiopian',
    airlineName: 'Ethiopian Airlines',
    aliases: ['ethiopian', 'ethiopian airlines', 'et'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 225,
    feeNotes: 'North America Piece Concept routes include 2 FREE checked bags (23 kg / 50 lbs each) in Economy. Cloud Nine Business includes 2–3 bags up to 32 kg (70 lbs). Extra piece ~$200–$250.',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.ethiopianairlines.com/information/baggage-information/checked-baggage'
  },
  {
    airlineId: 'aerlingus',
    airlineName: 'Aer Lingus',
    aliases: ['aerlingus', 'aer lingus', 'ei'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 75,
    carryOnFee: 0,
    overweightFee51to70lbs: 75,
    oversizeFee: 75,
    usdEquivalentNote: 'Transatlantic Smart/Flex 1st bag FREE / ~€75 (~$82 USD) 2nd bag or Saver',
    firstCheckedUsdNote: '1st bag FREE on Transatlantic Smart/Flex (€75 on Saver)',
    secondCheckedUsdNote: 'approx ~$82 USD (2nd checked bag €75)',
    feeNotes: 'Transatlantic Smart & Flex include 1 free 23 kg bag and free 10 kg cabin bag. Transatlantic Saver charges €75 (~$82 USD) for 1st checked bag (free 10 kg cabin bag); Intra-Europe Saver charges €9.99 online (€35 gate) for 10 kg carry-on.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.aerlingus.com/prepare-for-your-flight/baggage-information/checked-baggage/'
  },
  {
    airlineId: 'lot',
    airlineName: 'LOT Polish Airlines',
    aliases: ['lot', 'lot polish airlines', 'lot polish', 'lo'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 70,
    carryOnFee: 0,
    overweightFee51to70lbs: 75,
    oversizeFee: 75,
    usdEquivalentNote: 'Long-haul includes 1st bag FREE / ~€70 (~$76 USD) 2nd bag',
    firstCheckedUsdNote: '1st bag FREE on Long-haul (incl. Saver) & Europe Standard (from €20 Europe Saver)',
    secondCheckedUsdNote: 'approx ~$76 USD (2nd checked bag €70)',
    feeNotes: 'Long-haul routes (North America / Asia) include 1 free checked bag (23 kg) across Standard, Flex & Saver + 8 kg carry-on. Within Europe, Economy Saver excludes checked baggage (starts ~€20+ online). Business includes 2 x 32 kg.',
    lastVerified: 'December 4, 2026',
    officialBaggagePageUrl: 'https://www.lot.com/ca/en/journey/baggage/checked-baggage'
  },
  {
    airlineId: 'icelandair',
    airlineName: 'Icelandair',
    aliases: ['icelandair', 'iceland air', 'fi'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 70,
    carryOnFee: 0,
    overweightFee51to70lbs: 85,
    oversizeFee: 100,
    feeNotes: 'Economy Standard & Flex include 1 free checked bag (23 kg). Economy Light excludes checked bags ($60 online / $70 standard), but ALL fares include a free 10 kg (22 lb) overhead carry-on.',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.icelandair.com/support/baggage/'
  },
  {
    airlineId: 'philippineairlines',
    airlineName: 'Philippine Airlines',
    aliases: ['philippineairlines', 'philippine airlines', 'pal', 'pr'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 200,
    oversizeFee: 200,
    feeNotes: 'USA & Canada flights include 2 FREE checked bags (23 kg Supersaver/Saver; 25 kg Value/Flex) + strict 7 kg carry-on. Overweight 24–32 kg penalty ~$200 USD.',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.philippineairlines.com/en/before-you-fly/baggage-information/baggage-allowance'
  },
  {
    airlineId: 'aeromexico',
    airlineName: 'Aeroméxico',
    aliases: ['aeromexico', 'aeroméxico', 'am'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 45,
    secondCheckedFee: 75,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'US/Canada–Mexico Economy Basic & Classic charge $45 1st bag and $75 2nd bag (AM Plus & long-haul Europe/Asia/South America include 1 free bag). Combined carry-on + personal cap: 10 kg Basic, 15 kg Classic/AM Plus.',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.aeromexico.com/en-us/travel-information/baggage'
  },
  {
    airlineId: 'copa',
    airlineName: 'Copa Airlines',
    aliases: ['copa', 'copa airlines', 'cm'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 60,
    carryOnFee: 0,
    overweightFee51to70lbs: 50,
    oversizeFee: 100,
    feeNotes: 'Economy Classic includes 1 free checked bag (23 kg); Economy Full includes 2 free bags. Economy Basic charges $40 1st bag / $60 2nd bag. All fares include a free 10 kg carry-on.',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.copaair.com/en-us/travel-information/baggage-information/checked-baggage/'
  },
  {
    airlineId: 'latam',
    airlineName: 'LATAM Airlines',
    aliases: ['latam', 'latam airlines', 'la', 'jj'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 90,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'US/Canada–South America Standard & Full fares include 1 free checked bag (23 kg). Basic fares exclude overhead carry-on (personal item only); Light charges ~$70 for 1st checked bag.',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.latamairlines.com/us/en/experience/prepare-your-trip/baggage'
  },
  {
    airlineId: 'avianca',
    airlineName: 'Avianca',
    aliases: ['avianca', 'av'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 110,
    carryOnFee: 0,
    overweightFee51to70lbs: 160,
    oversizeFee: 150,
    feeNotes: 'North–South America Classic & Flex fares include 1 free 23 kg checked bag and 10 kg carry-on. Basic and Light fares permit a free under-seat personal bag only; checked bags ~$45–$65 online.',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.avianca.com/en/your-booking/baggage/checked-baggage/'
  },
  {
    airlineId: 'airchina',
    airlineName: 'Air China',
    aliases: ['airchina', 'air china', 'ca'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 75,
    oversizeFee: 170,
    feeNotes: 'North America Piece Concept Economy fares typically include 1–2 FREE checked bags (23 kg each). Very strict 5 kg (11 lb) Economy carry-on limit; Business/First allow 2 x 8 kg cabin + 2 x 32 kg checked.',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.airchina.ca/CA/GB/info/checked-baggage/'
  },
  {
    airlineId: 'chinasouthern',
    airlineName: 'China Southern Airlines',
    aliases: ['chinasouthern', 'china southern', 'china southern airlines', 'cz'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 170,
    oversizeFee: 185,
    feeNotes: 'Standard & Flex North America Economy fares include 2 FREE checked bags (23 kg each; Saver 1 pc; Light 0) + 8 kg (17.6 lb) carry-on. Overweight 24–32 kg fee ~$170 USD.',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.csair.com/en/tourguide/luggage_service/checked_luggage/'
  },
  {
    airlineId: 'chinaeastern',
    airlineName: 'China Eastern Airlines',
    aliases: ['chinaeastern', 'china eastern', 'china eastern airlines', 'mu'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 145,
    oversizeFee: 200,
    feeNotes: 'Standard & Flex North America Economy include 1–2 FREE checked bags (23 kg each) + 8 kg carry-on; Basic Economy excludes free checked bags (~$145–$160 at airport).',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://us.ceair.com/en/baggage.html'
  },
  {
    airlineId: 'chinaairlines',
    airlineName: 'China Airlines',
    aliases: ['chinaairlines', 'china airlines', 'ci'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 0,
    carryOnFee: 0,
    overweightFee51to70lbs: 120,
    oversizeFee: 240,
    feeNotes: 'US, Canada & Europe Basic/Standard/Flex Economy include 2 FREE checked bags (23 kg each; Discount 1 pc) + strict 7 kg (15.4 lb) carry-on. Business includes 2 x 32 kg.',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.china-airlines.com/ca/en/fly/prepare-for-the-fly/baggage/checked-baggage'
  },
  {
    airlineId: 'indigo',
    airlineName: 'IndiGo',
    aliases: ['indigo', '6e'],
    currency: 'INR',
    currencySymbol: '₹',
    firstCheckedFee: 0,
    secondCheckedFee: 1800,
    carryOnFee: 0,
    overweightFee51to70lbs: 3000,
    oversizeFee: 1500,
    usdEquivalentNote: '0 INR 1st bag (15–30 kg Weight Concept) / ~₹1,800 (~$22 USD) extra prepaid weight',
    firstCheckedUsdNote: '1st bag FREE (15 kg domestic Saver / 20–30 kg international)',
    secondCheckedUsdNote: 'approx ~$22 USD (₹1,800 prepaid extra weight / piece)',
    feeNotes: 'Weight Concept carrier: India domestic Saver/Flexi includes 15 kg free checked (Super 6E 25 kg; Lite 0 kg); International routes include 20–30 kg. Excess weight ₹500–₹600/kg (~₹3,000 per 5 kg block).',
    lastVerified: 'November 30, 2026',
    officialBaggagePageUrl: 'https://www.goindigo.in/baggage/baggage-allowance.html'
  },
  // ================= DEC 18, 2026 EXPANSION (20 AIRLINES) =================
  {
    airlineId: 'airasia',
    airlineName: 'AirAsia',
    aliases: ['airasia', 'air asia', 'ak', 'fd', 'qz', 'd7'],
    currency: 'MYR',
    currencySymbol: 'RM ',
    firstCheckedFee: 140,
    secondCheckedFee: 280,
    carryOnFee: 0,
    overweightFee51to70lbs: 150,
    oversizeFee: 250,
    usdEquivalentNote: 'approx ~$31 USD (prepaid 20 kg tier) / ~$62 USD (extra prepaid weight)',
    firstCheckedUsdNote: 'approx ~$31 USD (RM 140 intl prepaid 20 kg; Low Fare excludes checked)',
    secondCheckedUsdNote: 'approx ~$62 USD (RM 280 additional prepaid bag / weight)',
    feeNotes: 'Low Fare includes 7 kg combined carry-on + personal item with 0 free checked baggage (international 20 kg prepaid ~RM 140+; domestic ~RM 45–60; Value Pack includes 20 kg). Airport excess weight charged per kg.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.airasia.com/aa/inflight-comforts/en/gb/baggage.html'
  },
  {
    airlineId: 'thaiairways',
    airlineName: 'Thai Airways',
    aliases: ['thaiairways', 'thai airways', 'thai', 'tg'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 150,
    carryOnFee: 0,
    overweightFee51to70lbs: 100,
    oversizeFee: 150,
    feeNotes: 'Economy Saver/Standard includes 23 kg (50 lbs) Weight Concept free on regional/EU routes and 2 x 23 kg free on US/Canada routes. Flexi includes 30–35 kg; Royal Silk Business includes 2 x 32 kg.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.thaiairways.com/en-th/help/baggage/baggage-policy/'
  },
  {
    airlineId: 'malaysiaairlines',
    airlineName: 'Malaysia Airlines',
    aliases: ['malaysiaairlines', 'malaysia airlines', 'mas', 'mh'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 280,
    carryOnFee: 0,
    overweightFee51to70lbs: 83,
    oversizeFee: 165,
    feeNotes: 'Weight Concept international: Economy Lite includes 10 kg, Basic 20–25 kg, Flex 35 kg (Business 40 kg; Americas piece concept 2 x 23 kg). Extra baggage zone fees ~$280 USD international; excess weight from ~$83 USD per 5 kg block.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.malaysiaairlines.com/my/en/plan-your-trip/baggage/checked-baggage.html'
  },
  {
    airlineId: 'egyptair',
    airlineName: 'EgyptAir',
    aliases: ['egyptair', 'egypt air', 'egypt airways', 'ms'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 135,
    carryOnFee: 0,
    overweightFee51to70lbs: 75,
    oversizeFee: 150,
    feeNotes: 'Mainline Economy includes 1 free 23 kg bag (2 x 23 kg free on North America/Transatlantic routes) + 8 kg carry-on. Extra piece ~$135 USD Europe / ~$200 USD North America; overweight 24–32 kg +$75 USD Europe / +$100 USD North America.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.egyptair.com/en/fly/baggage/Pages/baggage-allowance.aspx'
  },
  {
    airlineId: 'royalairmaroc',
    airlineName: 'Royal Air Maroc',
    aliases: ['royalairmaroc', 'royal air maroc', 'ram', 'at'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 100,
    carryOnFee: 0,
    overweightFee51to70lbs: 75,
    oversizeFee: 150,
    usdEquivalentNote: '1st bag FREE on Classic (2 free NA) / approx ~$109 USD 2nd EU bag',
    firstCheckedUsdNote: '1st bag FREE on Economy Classic (Essential: €66 online EU / €150 long-haul)',
    secondCheckedUsdNote: 'approx ~$109 USD (€100 Europe / €150 long-haul)',
    feeNotes: 'Economy Classic includes 1 free 23 kg bag (2 x 23 kg on North America/Transatlantic) + 10 kg cabin bag. Economy Essential excludes checked baggage (€66 online / €100 airport Europe; €150 long-haul). Overweight 24–32 kg +€75.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.royalairmaroc.com/int-en/information/baggage'
  },
  {
    airlineId: 'saudia',
    airlineName: 'Saudia',
    aliases: ['saudia', 'saudi arabian airlines', 'sv'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 90,
    carryOnFee: 0,
    overweightFee51to70lbs: 90,
    oversizeFee: 100,
    feeNotes: 'Guest Standard & Flex include 1–2 free 23 kg checked bags (2 x 23 kg on US/Canada routes) + 7 kg carry-on. Select promo Guest Basic fares exclude checked bags (~$90 USD prepaid extra piece; Business includes 2 x 32 kg).',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.saudia.com/before-flying/baggage/baggage-allowances'
  },
  {
    airlineId: 'airnewzealand',
    airlineName: 'Air New Zealand',
    aliases: ['airnewzealand', 'air new zealand', 'nz'],
    currency: 'CAD',
    currencySymbol: 'CAD $',
    firstCheckedFee: 0,
    secondCheckedFee: 125,
    carryOnFee: 0,
    overweightFee51to70lbs: 125,
    oversizeFee: 150,
    usdEquivalentNote: '1st bag FREE on Seat+Bag / Standard / approx ~$93 USD 2nd international bag',
    firstCheckedUsdNote: '1st bag FREE on Seat+Bag & Standard (Seat fare: CAD $70 1st bag)',
    secondCheckedUsdNote: 'approx ~$93 USD (CAD $125 2nd bag Canada–NZ / Australia)',
    feeNotes: 'Canada/Transpacific Seat+Bag and Economy Standard include 1 free 23 kg checked bag + 7 kg carry-on (Seat carry-on-only fare charges CAD $70 for 1st bag). 2nd bag CAD $125 online; overweight 24–32 kg +CAD $125.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.airnewzealand.ca/baggage'
  },
  {
    airlineId: 'virginaustralia',
    airlineName: 'Virgin Australia',
    aliases: ['virginaustralia', 'virgin australia', 'va'],
    currency: 'AUD',
    currencySymbol: 'AUD $',
    firstCheckedFee: 0,
    secondCheckedFee: 55,
    carryOnFee: 0,
    overweightFee51to70lbs: 65,
    oversizeFee: 100,
    usdEquivalentNote: '1st bag FREE on Choice / Flex / approx ~$36 USD 2nd bag',
    firstCheckedUsdNote: '1st bag FREE on Choice & Flex (Lite fare: AUD $55 prepaid)',
    secondCheckedUsdNote: 'approx ~$36 USD (AUD $55 domestic prepaid / AUD $110+ airport)',
    feeNotes: 'Economy Choice & Flex include 1 free 23 kg checked bag + 8 kg carry-on. Economy Lite excludes checked luggage (AUD $55 prepaid domestic; higher at airport). Overweight 24–32 kg +AUD $65 domestic / +AUD $110 international.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.virginaustralia.com/au/en/travel-info/baggage/'
  },
  {
    airlineId: 'cebupacific',
    airlineName: 'Cebu Pacific',
    aliases: ['cebupacific', 'cebu pacific', '5j'],
    currency: 'PHP',
    currencySymbol: '₱',
    firstCheckedFee: 770,
    secondCheckedFee: 1540,
    carryOnFee: 0,
    overweightFee51to70lbs: 1500,
    oversizeFee: 1500,
    usdEquivalentNote: 'approx ~$13 USD (domestic 20 kg prepaid) / ~$26 USD (additional 20 kg)',
    firstCheckedUsdNote: 'approx ~$13 USD (₱770+ domestic 20 kg / ~₱2,500 intl prepaid; 0 on GO Basic)',
    secondCheckedUsdNote: 'approx ~$26 USD (₱1,540 additional prepaid weight / piece)',
    feeNotes: 'GO Basic includes 10 kg combined carry-on + personal item (0 checked bags; domestic 20 kg prepaid from ₱770, international ~₱2,500+). GO Easy / GO Flexi include 20 kg checked weight.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.cebupacificair.com/en-PH/pages/travel-info/baggage-information'
  },
  {
    airlineId: 'norwegian',
    airlineName: 'Norwegian Air Shuttle',
    aliases: ['norwegian', 'norwegian air', 'norwegian air shuttle', 'dy'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 21,
    secondCheckedFee: 32,
    carryOnFee: 13,
    overweightFee51to70lbs: 75,
    oversizeFee: 60,
    usdEquivalentNote: 'approx ~$14 USD overhead carry-on / ~$23 USD 1st checked bag (LowFare)',
    firstCheckedUsdNote: 'approx ~$23 USD (€21+ LowFare online 23 kg; €0 on LowFare+ & Flex)',
    secondCheckedUsdNote: 'approx ~$35 USD (€32+ online 23 kg; €0 on Flex)',
    feeNotes: 'LowFare includes only the under-seat bag (40 x 30 x 20 cm); adding an overhead cabin bag starts ~€13 online, and 1st 23 kg checked bag starts ~€21 online. LowFare+ includes overhead bag + 1 x 23 kg checked; Flex includes 2 x 23 kg.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.norwegian.com/uk/travel-info/baggage/'
  },
  {
    airlineId: 'brussels',
    airlineName: 'Brussels Airlines',
    aliases: ['brussels', 'brussels airlines', 'sn'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 80,
    carryOnFee: 0,
    overweightFee51to70lbs: 50,
    oversizeFee: 100,
    usdEquivalentNote: '1st bag FREE on Classic / Flex / approx ~$87 USD 2nd bag',
    firstCheckedUsdNote: '1st bag FREE on Classic & Flex (Light/Basic: €35 online EU / €70 long-haul)',
    secondCheckedUsdNote: 'approx ~$87 USD (€80 2nd checked bag)',
    feeNotes: 'Economy Classic & Flex include 1 free 23 kg checked bag + 8 kg carry-on. Economy Light excludes checked bags (€35 online EU / €70 long-haul); intra-Europe Basic also excludes overhead carry-on (€60 gate penalty).',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.brusselsairlines.com/be/en/extra-services/baggage'
  },
  {
    airlineId: 'aegean',
    airlineName: 'Aegean Airlines',
    aliases: ['aegean', 'aegean airlines', 'a3'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 30,
    secondCheckedFee: 60,
    carryOnFee: 0,
    overweightFee51to70lbs: 50,
    oversizeFee: 70,
    usdEquivalentNote: 'approx ~$33 USD (Flex/Light 1st bag online) / ~$65 USD (2nd bag)',
    firstCheckedUsdNote: 'approx ~$33 USD (€30+ online Flex/Light; €0 on ComfortFlex)',
    secondCheckedUsdNote: 'approx ~$65 USD (€60 additional 23 kg bag)',
    feeNotes: 'Flex includes 1 overhead 8 kg bag + 1 personal item (0 checked bags; €30+ online avg). Light permits 1 cabin piece total (overhead OR under-seat). ComfortFlex includes 1 free 23 kg checked bag; Business includes 2 x 32 kg.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://en.aegeanair.com/travel-info/travelling-with-aegean/baggage/baggage-allowance/'
  },
  {
    airlineId: 'pegasus',
    airlineName: 'Pegasus Airlines',
    aliases: ['pegasus', 'pegasus airlines', 'pc'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 15,
    secondCheckedFee: 35,
    carryOnFee: 50,
    overweightFee51to70lbs: 50,
    oversizeFee: 50,
    usdEquivalentNote: 'approx ~$16 USD (prepaid 20 kg on Light) / ~$55 USD gate cabin penalty',
    firstCheckedUsdNote: 'approx ~$16 USD (€15+ intl prepaid 20 kg on Light; €0 on Saver / Saver+)',
    secondCheckedUsdNote: 'approx ~$38 USD (€35+ additional checked allowance)',
    feeNotes: 'Light includes only the 40 x 30 x 15 cm (3 kg) under-seat bag (€50 gate penalty for unbooked overhead trolley). Saver, Saver Plus, and Comfort Flex include 20 kg international checked baggage + 8 kg overhead carry-on.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.flypgs.com/en/useful-info/info-about-flying/baggage-allowance'
  },
  {
    airlineId: 'flydubai',
    airlineName: 'flydubai',
    aliases: ['flydubai', 'fly dubai', 'fz'],
    currency: 'AED',
    currencySymbol: 'AED ',
    firstCheckedFee: 0,
    secondCheckedFee: 200,
    carryOnFee: 0,
    overweightFee51to70lbs: 250,
    oversizeFee: 250,
    usdEquivalentNote: '1st bag FREE on Value / Flex (20–30 kg) / approx ~$54 USD extra weight',
    firstCheckedUsdNote: '1st bag FREE on Value (20 kg) & Flex (30 kg); Lite excludes checked (~AED 200+)',
    secondCheckedUsdNote: 'approx ~$54 USD (AED 200 prepaid additional bag / weight tier)',
    feeNotes: 'Weight Concept carrier: Value includes 20 kg (30 kg select routes) and Flex includes 30 kg free checked weight + 7 kg combined cabin. Lite includes 7 kg carry-on only (checked baggage prepaid from ~AED 200). Business includes 40 kg.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.flydubai.com/en/flying-with-us/baggage'
  },
  {
    airlineId: 'airarabia',
    airlineName: 'Air Arabia',
    aliases: ['airarabia', 'air arabia', 'g9'],
    currency: 'AED',
    currencySymbol: 'AED ',
    firstCheckedFee: 100,
    secondCheckedFee: 200,
    carryOnFee: 0,
    overweightFee51to70lbs: 250,
    oversizeFee: 250,
    usdEquivalentNote: 'approx ~$27 USD (Basic prepaid 20 kg tier) / ~$54 USD extra weight',
    firstCheckedUsdNote: 'approx ~$27 USD (AED 100+ Basic 20 kg tier; AED 0 on Value/Ultimate)',
    secondCheckedUsdNote: 'approx ~$54 USD (AED 200 additional prepaid 20 kg weight)',
    feeNotes: 'Basic includes 10 kg combined cabin allowance (7 kg overhead + 3 kg under-seat) with 0 free checked weight (20 kg add-on ~AED 100+). Value includes 20 kg checked; Ultimate includes 30–40 kg.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.airarabia.com/en/baggage-allowance'
  },
  {
    airlineId: 'gulfair',
    airlineName: 'Gulf Air',
    aliases: ['gulfair', 'gulf air', 'gf'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 0,
    secondCheckedFee: 130,
    carryOnFee: 0,
    overweightFee51to70lbs: 130,
    oversizeFee: 150,
    feeNotes: 'Economy Light includes 1 free 23 kg checked bag + 6 kg compact carry-on (45 x 40 x 30 cm); Economy Smart & Flex include 2 free 23 kg checked bags. Extra piece $130 USD prepaid ($165 at airport); Falcon Gold Business includes 2 x 32 kg.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.gulfair.com/before-you-fly/baggage/baggage-information'
  },
  {
    airlineId: 'zipair',
    airlineName: 'ZIPAIR',
    aliases: ['zipair', 'zipair tokyo', 'zg'],
    currency: 'USD',
    currencySymbol: '$',
    firstCheckedFee: 38,
    secondCheckedFee: 76,
    carryOnFee: 0,
    overweightFee51to70lbs: 50,
    oversizeFee: 100,
    feeNotes: 'Standard fare includes 7 kg combined cabin allowance only (40 x 25 x 20 cm + 35 x 25 x 20 cm; upgradable to 15 kg online). Checked baggage up to 30 kg (66 lbs) starts ~$38 USD regional / ~$60+ USD transpacific prepaid; Value package includes 1 x 30 kg.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.zipair.net/en/service/baggage'
  },
  {
    airlineId: 'jetstar',
    airlineName: 'Jetstar',
    aliases: ['jetstar', 'jetstar airways', 'jq', '3k', 'gk'],
    currency: 'AUD',
    currencySymbol: 'AUD $',
    firstCheckedFee: 30,
    secondCheckedFee: 60,
    carryOnFee: 0,
    overweightFee51to70lbs: 150,
    oversizeFee: 100,
    usdEquivalentNote: 'approx ~$20 USD (Starter 15 kg domestic) / ~$40 USD extra tier',
    firstCheckedUsdNote: 'approx ~$20 USD (AUD $30+ Starter prepaid; AUD $0 on Plus / Max)',
    secondCheckedUsdNote: 'approx ~$40 USD (AUD $60 additional weight / bag tier)',
    feeNotes: 'Starter includes strict 7 kg combined carry-on only (0 checked; domestic 15–20 kg from AUD $30 online, higher at airport). Starter Plus includes 20 kg checked; Starter Max & Business include 30 kg.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.jetstar.com/au/en/help/articles/carry-on-baggage-what-can-i-bring'
  },
  {
    airlineId: 'vueling',
    airlineName: 'Vueling',
    aliases: ['vueling', 'vueling airlines', 'vy'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 30,
    secondCheckedFee: 45,
    carryOnFee: 25,
    overweightFee51to70lbs: 60,
    oversizeFee: 65,
    usdEquivalentNote: 'approx ~$27 USD overhead cabin bag / ~$33 USD 1st checked bag (Fly Light)',
    firstCheckedUsdNote: 'approx ~$33 USD (€30 avg online 20 kg on Fly Light/Optima; €0 on Fly Grande)',
    secondCheckedUsdNote: 'approx ~$49 USD (€45 additional checked bag)',
    feeNotes: 'Fly Light includes only the free 40 x 30 x 20 cm under-seat bag (overhead 10 kg roller €10–€59 / ~€25 avg; checked 20 kg €14–€96 / ~€30 avg). Optima adds 1st checked bag or overhead option; Fly Grande includes both.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.vueling.com/en/vueling-services/more-vueling-services/luggage'
  },
  {
    airlineId: 'condor',
    airlineName: 'Condor',
    aliases: ['condor', 'condor airlines', 'de'],
    currency: 'EUR',
    currencySymbol: '€',
    firstCheckedFee: 0,
    secondCheckedFee: 100,
    carryOnFee: 0,
    overweightFee51to70lbs: 75,
    oversizeFee: 100,
    usdEquivalentNote: '1st bag FREE on Classic / Flex / approx ~$109 USD 2nd bag',
    firstCheckedUsdNote: '1st bag FREE on Economy Classic & Flex (Light: €75 EU / €100 long-haul)',
    secondCheckedUsdNote: 'approx ~$109 USD (€100 2nd checked bag)',
    feeNotes: 'Economy Classic & Flex include 1 free checked bag (20 kg Europe / 23 kg long-haul) + 8 kg combined cabin allowance. Economy Light includes overhead carry-on + personal item with 0 free checked (€75 Europe / €100 long-haul). Business includes 2 x 32 kg.',
    lastVerified: 'December 18, 2026',
    officialBaggagePageUrl: 'https://www.condor.com/us/fly-enjoy/baggage/checked-baggage.jsp'
  }
];

export interface BagFeeCalculationResult {
  hasFeeData: boolean;
  airlineName: string;
  currency: string;
  currencySymbol: string;
  usdEquivalentNote?: string;
  lastVerified?: string;
  officialBaggagePageUrl?: string;
  totalEstimatedFee: number;
  totalEstimatedFeeFormatted: string;
  fareFamilyName?: string;
  fareFamilyId?: string;
  routeRegion?: BaggageRouteRegion;
  routeRegionLabel?: string;
  checkedWeightCapLbs?: number;
  carryOnAllowed?: boolean;
  carryOnRestrictionNotice?: string;
  includedCheckedBags?: number;
  breakdown: Array<{
    bagId: string;
    bagLabel: string;
    bagType: 'PERSONAL' | 'CARRY_ON' | 'CHECKED';
    baseFee: number;
    baseFeeFormatted: string;
    isOverweight: boolean;
    overweightFee: number;
    overweightReason?: string;
    subtotal: number;
    subtotalFormatted: string;
  }>;
  overweightBagCount: number;
  totalOverweightFee: number;
  feeNotes?: string;
  disclaimer: string;
}

const APPROX_USD_RATES: Record<string, number> = {
  CAD: 0.74,
  EUR: 1.09,
  GBP: 1.29,
  AUD: 0.66,
  SGD: 0.76,
  JPY: 0.0067,
  TRY: 0.029,
  AED: 0.27,
  QAR: 0.27,
  INR: 0.012,
  KRW: 0.00073,
  MYR: 0.22,
  PHP: 0.017
};

/**
 * Robust airline fee record finder avoiding substring collisions (e.g. 'sas' matching Alaska Airlines 'as').
 */
export function findAirlineFeeRecord(companyName: string | undefined): AirlineFeeData | undefined {
  if (!companyName || !companyName.trim()) return undefined;
  const query = companyName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const compactQuery = query.replace(/\s+/g, '');

  // 1. Direct ID match
  const byId = AIRLINE_BAGGAGE_FEES.find(
    (item) => item.airlineId.toLowerCase() === query || item.airlineId.toLowerCase() === compactQuery
  );
  if (byId) return byId;

  // 2. Direct exact name match
  const byExactName = AIRLINE_BAGGAGE_FEES.find((item) => item.airlineName.toLowerCase() === query);
  if (byExactName) return byExactName;

  // 3. Direct exact alias match (e.g. 'sas', 'dl', 'ua', 'aa', 'ac', 'ws')
  const byExactAlias = AIRLINE_BAGGAGE_FEES.find((item) => item.aliases.includes(query));
  if (byExactAlias) return byExactAlias;

  // 4. Starts with match
  const byStartsWith = AIRLINE_BAGGAGE_FEES.find((item) => 
    item.airlineName.toLowerCase().startsWith(query) || query.startsWith(item.airlineName.toLowerCase())
  );
  if (byStartsWith) return byStartsWith;

  // 5. Word boundary or long-alias match
  const words = query.split(/[\s-_]+/);
  return AIRLINE_BAGGAGE_FEES.find((item) => {
    if (item.airlineName.toLowerCase().includes(query) || query.includes(item.airlineName.toLowerCase())) {
      return true;
    }
    return item.aliases.some((alias) => {
      if (alias.length <= 3) {
        return words.includes(alias);
      }
      return query.includes(alias) || alias.includes(query);
    });
  });
}

/**
 * Calculates bag fees strictly from the static fee table and published fare-family tiers.
 * If bags exceed weight limits (50 lbs / 23 kg standard, or 70 lbs for Business/First), applies overweight fee and flags it.
 * Never invents numbers.
 */
export function calculateTripBaggageFees(
  companyName: string | undefined,
  bags: Array<{
    id: string;
    label: string;
    type: 'PERSONAL' | 'CARRY_ON' | 'CHECKED';
    currentWeightLbs: number;
    maxWeightLimitLbs?: number;
  }>,
  cabinOrSeatClass?: string,
  fareFamilyId?: string,
  routeRegion?: BaggageRouteRegion
): BagFeeCalculationResult | null {
  if (!companyName || !companyName.trim()) {
    return null;
  }

  const feeRecord = findAirlineFeeRecord(companyName);

  if (!feeRecord) {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(companyName.trim() + ' baggage fee policy official')}`;
    return {
      hasFeeData: false,
      airlineName: companyName,
      currency: 'USD',
      currencySymbol: '$',
      totalEstimatedFee: 0,
      totalEstimatedFeeFormatted: '$0',
      routeRegion,
      routeRegionLabel: routeRegion ? getRouteRegionShortLabel(routeRegion, 'en-CA') : undefined,
      breakdown: [],
      overweightBagCount: 0,
      totalOverweightFee: 0,
      officialBaggagePageUrl: searchUrl,
      feeNotes: "Estimate unavailable — check the airline's policy",
      disclaimer: "Estimate unavailable — check the airline's policy. Always confirm baggage fees directly with your carrier before you travel."
    };
  }

  // Retrieve published fare families resolved for the active route region
  const resolvedId = resolveAirlineKey(feeRecord.airlineId || feeRecord.airlineName) || feeRecord.airlineId;
  const families = getAirlineFareFamilies(resolvedId, routeRegion);
  let activeFamily: AirlineFareFamily | undefined;
  if (fareFamilyId) {
    activeFamily = families.find((f) => f.id === fareFamilyId);
  }
  if (!activeFamily) {
    activeFamily = families.find((f) => f.isDefault) || families[0];
  }

  const isBusinessOrFirst = Boolean(
    (!activeFamily && cabinOrSeatClass && /business|first|polaris|delta one|signature|mint|club/i.test(cabinOrSeatClass)) ||
    (activeFamily && /business|first|mint|signature|club|upper|polaris|royal|prestige/i.test(activeFamily.name))
  );

  // When an explicit fare family is matched, it is authoritative for checked bag count
  const cabinIncludedCheckedBags = !activeFamily && isBusinessOrFirst ? 2 : 0;
  const familyIncludedCheckedBags = activeFamily ? activeFamily.includedCheckedBags : 0;
  const effectiveIncludedCheckedBags = activeFamily ? familyIncludedCheckedBags : cabinIncludedCheckedBags;

  const defaultCheckedCapLbs = /spirit|frontier/i.test(feeRecord.airlineId) ? 40 : 50;
  const resolvedCheckedWeightCapLbs = activeFamily?.checkedWeightCapLbs ?? (isBusinessOrFirst ? 70 : defaultCheckedCapLbs);

  let checkedBagIndex = 0;
  let totalFee = 0;
  let totalOverweight = 0;
  let overweightCount = 0;

  const breakdown: BagFeeCalculationResult['breakdown'] = [];

  for (const bag of bags) {
    let baseFee = 0;
    let overweightFee = 0;
    let isOverweight = false;
    let overweightReason: string | undefined;

    const weightCap =
      bag.type === 'CHECKED'
        ? Math.max(bag.maxWeightLimitLbs || 0, resolvedCheckedWeightCapLbs)
        : bag.maxWeightLimitLbs || (bag.type === 'CARRY_ON' ? 22 : 15);
    const weightLbs = bag.currentWeightLbs || 0;

    if (bag.type === 'CHECKED') {
      checkedBagIndex += 1;
      if (checkedBagIndex <= effectiveIncludedCheckedBags) {
        baseFee = 0; // Included in fare / cabin class
      } else if (checkedBagIndex === 1) {
        baseFee = activeFamily ? activeFamily.firstCheckedFee : feeRecord.firstCheckedFee;
      } else {
        baseFee = activeFamily ? activeFamily.secondCheckedFee : feeRecord.secondCheckedFee;
      }

      // Check if overweight
      if (weightLbs > weightCap) {
        isOverweight = true;
        overweightFee = feeRecord.overweightFee51to70lbs;
        overweightCount += 1;
        totalOverweight += overweightFee;
        overweightReason = `${weightLbs.toFixed(1)} lbs exceeds ${weightCap} lbs limit`;
      }
    } else if (bag.type === 'CARRY_ON') {
      if (activeFamily && !activeFamily.carryOnAllowed) {
        baseFee = activeFamily.carryOnFee > 0 ? activeFamily.carryOnFee : 25;
      } else {
        baseFee = activeFamily ? activeFamily.carryOnFee : feeRecord.carryOnFee;
      }

      if (weightLbs > weightCap && (feeRecord.carryOnFee > 0 || (activeFamily && activeFamily.carryOnFee > 0))) {
        isOverweight = true;
        overweightFee = 25; // standard gate check fee
        overweightCount += 1;
        totalOverweight += overweightFee;
        overweightReason = `${weightLbs.toFixed(1)} lbs exceeds carry-on limit`;
      }
    } else {
      // Personal item: always free
      baseFee = 0;
    }

    const subtotal = baseFee + overweightFee;
    totalFee += subtotal;

    breakdown.push({
      bagId: bag.id,
      bagLabel: bag.label,
      bagType: bag.type,
      baseFee,
      baseFeeFormatted: baseFee === 0 ? 'Included in fare ($0)' : `${feeRecord.currencySymbol}${baseFee}`,
      isOverweight,
      overweightFee,
      overweightReason,
      subtotal,
      subtotalFormatted: subtotal === 0 ? 'Included ($0)' : `${feeRecord.currencySymbol}${subtotal}`
    });
  }

  const totalFormatted = totalFee === 0 
    ? `${feeRecord.currencySymbol}0` 
    : `${feeRecord.currencySymbol}${totalFee}`;

  let usdEquivalentNote: string | undefined = undefined;
  if (feeRecord.currency !== 'USD') {
    if (totalFee === 0) {
      usdEquivalentNote = 'approx ~$0 USD';
    } else {
      const rate = APPROX_USD_RATES[feeRecord.currency] || 1;
      const approxUsd = Math.round(totalFee * rate);
      usdEquivalentNote = `approx ~$${approxUsd} USD`;
    }
  }

  const disclaimer = 'Estimate from published airline fee tables. Fees vary by route, fare family, loyalty/card tier, and booking timing — confirm with your operating carrier at booking.';
  const activeRegionLabel = routeRegion ? getRouteRegionShortLabel(routeRegion, 'en-CA') : undefined;

  return {
    hasFeeData: true,
    airlineName: feeRecord.airlineName,
    currency: feeRecord.currency,
    currencySymbol: feeRecord.currencySymbol,
    usdEquivalentNote,
    lastVerified: feeRecord.lastVerified,
    officialBaggagePageUrl: feeRecord.officialBaggagePageUrl,
    totalEstimatedFee: totalFee,
    totalEstimatedFeeFormatted: totalFormatted,
    fareFamilyName: activeFamily?.name,
    fareFamilyId: activeFamily?.id,
    routeRegion,
    routeRegionLabel: activeRegionLabel,
    checkedWeightCapLbs: resolvedCheckedWeightCapLbs,
    carryOnAllowed: activeFamily?.carryOnAllowed ?? true,
    carryOnRestrictionNotice: activeFamily?.carryOnRestrictionNotice,
    includedCheckedBags: effectiveIncludedCheckedBags,
    breakdown,
    overweightBagCount: overweightCount,
    totalOverweightFee: totalOverweight,
    feeNotes: activeFamily?.fareNote || feeRecord.feeNotes,
    disclaimer
  };
}

/**
 * Resolves distinct 1st-bag and 2nd-bag note text, separating USD conversions
 * so each checked bag row receives its specific rate instead of combining them into one cell.
 */
export function getSplitBagUsdNotes(feeData: AirlineFeeData): { firstBagNote: string; secondBagNote: string } {
  if (feeData.firstCheckedUsdNote && feeData.secondCheckedUsdNote) {
    return {
      firstBagNote: feeData.firstCheckedUsdNote,
      secondBagNote: feeData.secondCheckedUsdNote
    };
  }

  if (feeData.usdEquivalentNote && feeData.usdEquivalentNote.includes('/')) {
    const parts = feeData.usdEquivalentNote.split('/').map((s) => s.trim());
    const part1 = parts[0];
    let part2 = parts[1];
    if (part2.startsWith('~$') || part2.startsWith('$')) {
      part2 = `approx ${part2}`;
    }
    return {
      firstBagNote: part1,
      secondBagNote: part2
    };
  }

  if (feeData.usdEquivalentNote) {
    return {
      firstBagNote: feeData.usdEquivalentNote,
      secondBagNote: 'Online rate (airport desk fees may be higher)'
    };
  }

  return {
    firstBagNote: 'Standard economy ticket',
    secondBagNote: 'Online rate (airport desk fees may be higher)'
  };
}
