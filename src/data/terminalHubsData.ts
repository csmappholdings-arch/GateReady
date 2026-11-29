import { AIRPORTS_DATABASE, AirportCity } from './airportsData';
import { TRANSIT_HUBS_DATABASE, TransitHub } from './transitStationsData';
import { AppLang } from '../i18n/config';
import { COUNTRY_NAME_FR } from '../i18n/appFr';

export type HubMode = 'FLIGHT' | 'RAIL' | 'CRUISE';
export type FacilityFilter = 'ALL' | 'WATER' | 'RESTROOM' | 'POWER' | 'FOOD';

export interface FacilityPOI {
  id: string;
  type: 'WATER' | 'RESTROOM' | 'POWER' | 'FOOD';
  name: string;
  locationNear: string;
  xPercent: number; // 20 to 92
  yPercent: number; // 28 to 72
  details: string;
  isAccessible?: boolean;
  hasBabyChanging?: boolean;
  isColdFiltered?: boolean;
}

export interface TerminalHubData {
  id: string;
  hubMode: HubMode;
  code: string;
  name: string;
  terminalName: string;
  city: string;
  country: string;
  securityWaitAvgMin: number;
  liquidsStrategyTip: string;
  gates: string[];
  facilities: FacilityPOI[];
  isCustomGenerated?: boolean;
}

// ============================================================================
// CURATED MASTER WORLDWIDE HUBS (MAJOR INTERNATIONAL AIRPORTS, RAIL & CRUISE)
// ============================================================================
export const CURATED_TERMINAL_DATA: Record<string, TerminalHubData> = {
  // ----------------------------------------------------
  // FLIGHTS & MAJOR AIRPORTS
  // ----------------------------------------------------
  'JFK-T4': {
    id: 'JFK-T4',
    hubMode: 'FLIGHT',
    code: 'JFK',
    name: 'New York John F. Kennedy International',
    terminalName: 'Terminal 4 (Concourse B Gates B20-B45)',
    city: 'New York, USA',
    country: 'United States',
    securityWaitAvgMin: 18,
    liquidsStrategyTip: 'TSA strictly enforces the 3-1-1 liquids rule (≤3.4oz/100ml per bottle in 1-quart bag). Bring an EMPTY reusable bottle through security. Immediately after the checkpoint exit, free chilled Elkay bottle refill stations are located at Gate B23, B31, and B38.',
    gates: ['B20', 'B22', 'B24', 'B26', 'B28', 'B30', 'B32', 'B34', 'B38', 'B42'],
    facilities: [
      { id: 'jfk-w1', type: 'WATER', name: 'Rapid Chilled Bottle Refill', locationNear: 'Opposite Gate B23', xPercent: 28, yPercent: 38, details: 'Touchless sensor-activated, chilled filtered water with digital bottle counter. Refills standard 24oz bottle in 7 seconds.', isColdFiltered: true },
      { id: 'jfk-w2', type: 'WATER', name: 'Concourse Central Hydration Bar', locationNear: 'Near Gate B31 Food Court', xPercent: 54, yPercent: 42, details: 'Dual drinking fountain plus high-flow stainless bottle refill nozzle.', isColdFiltered: true },
      { id: 'jfk-w3', type: 'WATER', name: 'East Wing Bottle Refill Station', locationNear: 'Between Gates B38 & B40', xPercent: 82, yPercent: 42, details: 'Ultra-cold filtered dispenser adjacent to accessible restrooms.', isColdFiltered: true },
      { id: 'jfk-r1', type: 'RESTROOM', name: 'Concourse Restroom Complex A', locationNear: 'Adjacent to Gate B22', xPercent: 25, yPercent: 62, details: 'Spacious all-gender accessible stalls, touch-free faucets, baby nursing suite.', isAccessible: true, hasBabyChanging: true },
      { id: 'jfk-r2', type: 'RESTROOM', name: 'Mid-Concourse Restrooms B', locationNear: 'Across Gate B30', xPercent: 52, yPercent: 62, details: 'Full ADA accessible facilities with low-sensory baby changing room.', isAccessible: true, hasBabyChanging: true },
      { id: 'jfk-r3', type: 'RESTROOM', name: 'Gate B42 Family Restrooms', locationNear: 'Near Gate B42 Seating', xPercent: 86, yPercent: 62, details: 'Single-occupant accessible family restroom with attendant.', isAccessible: true, hasBabyChanging: true },
      { id: 'jfk-p1', type: 'POWER', name: 'High-Power Charging Island', locationNear: 'Gate B26 Seating', xPercent: 38, yPercent: 30, details: '65W USB-C Power Delivery and universal 110V AC sockets at every seat.' },
      { id: 'jfk-p2', type: 'POWER', name: 'Workstation Tech Bar', locationNear: 'Gate B34 Work Lounge', xPercent: 68, yPercent: 30, details: 'High-top work counter with wireless charging pads and dual AC plugs.' },
      { id: 'jfk-f1', type: 'FOOD', name: 'Post-Security Fresh Market', locationNear: 'Across Gate B28', xPercent: 46, yPercent: 65, details: 'Sealed grab-and-go salads, electrolyte beverages, artisan coffee.' }
    ]
  },
  'LHR-T5': {
    id: 'LHR-T5',
    hubMode: 'FLIGHT',
    code: 'LHR',
    name: 'London Heathrow Airport',
    terminalName: 'Terminal 5 (A Gates Airside Concourse)',
    city: 'London, UK',
    country: 'United Kingdom',
    securityWaitAvgMin: 14,
    liquidsStrategyTip: 'UK Aviation security strictly confiscates liquid containers over 100ml. Once cleared through metal detectors into World Duty Free, complimentary chilled British tap water fountains are located near Gates A8, A15, and A22.',
    gates: ['A5', 'A8', 'A10', 'A12', 'A15', 'A18', 'A20', 'A22'],
    facilities: [
      { id: 'lhr-w1', type: 'WATER', name: 'Free Chilled Refill Fountain', locationNear: 'Beside Gate A8 Entrance', xPercent: 30, yPercent: 38, details: 'Pristine chilled UK tap water dispenser designed for reusable thermos containers.', isColdFiltered: true },
      { id: 'lhr-w2', type: 'WATER', name: 'Central Concourse Water Point', locationNear: 'Opposite Gate A15 Hub', xPercent: 56, yPercent: 42, details: 'High-flow push-button station with high-volume filter.', isColdFiltered: true },
      { id: 'lhr-w3', type: 'WATER', name: 'Gate A22 Refill Station', locationNear: 'Near Gate A22 Restrooms', xPercent: 78, yPercent: 42, details: 'Cold drinking water fountain with bottle filler recess.', isColdFiltered: true },
      { id: 'lhr-r1', type: 'RESTROOM', name: 'Terminal 5 Central Lavatories', locationNear: 'Behind Gate A10', xPercent: 36, yPercent: 62, details: 'Fully wheelchair accessible, infant changing table, family amenities.', isAccessible: true, hasBabyChanging: true },
      { id: 'lhr-r2', type: 'RESTROOM', name: 'Gate A18 Restrooms', locationNear: 'Opposite Gate A18 Waiting Hall', xPercent: 66, yPercent: 62, details: 'Spacious accessible stalls with warm water sinks and baby changing.', isAccessible: true, hasBabyChanging: true },
      { id: 'lhr-p1', type: 'POWER', name: 'Universal UK/EU/US Power Bench', locationNear: 'Gate A12 Lounge Area', xPercent: 44, yPercent: 30, details: 'Universal multi-socket outlets accommodating UK 3-pin, Euro 2-pin, and US plugs.' }
    ]
  },
  'CDG-T2E': {
    id: 'CDG-T2E',
    hubMode: 'FLIGHT',
    code: 'CDG',
    name: 'Paris Charles de Gaulle International',
    terminalName: 'Terminal 2E (Hall K International)',
    city: 'Paris, France',
    country: 'France',
    securityWaitAvgMin: 16,
    liquidsStrategyTip: 'French border police & airport security strictly regulate liquids over 100ml. Once inside Hall K past passport control, free potable water taps (eau potable) are located near Gate K32 and K44.',
    gates: ['K30', 'K32', 'K36', 'K40', 'K44', 'K48'],
    facilities: [
      { id: 'cdg-w1', type: 'WATER', name: 'Fontaine Eau Potable (Chilled Water)', locationNear: 'Opposite Gate K32', xPercent: 35, yPercent: 38, details: 'Fresh Parisian potable drinking water with tall bottle filling neck.', isColdFiltered: true },
      { id: 'cdg-w2', type: 'WATER', name: 'Concourse K East Water Tap', locationNear: 'Near Gate K44', xPercent: 70, yPercent: 42, details: 'Sensor-activated chilled hydration fountain.', isColdFiltered: true },
      { id: 'cdg-r1', type: 'RESTROOM', name: 'Hall K Restroom Complex', locationNear: 'Mid-Hall across Gate K36', xPercent: 50, yPercent: 62, details: 'PMR accessible restrooms with dedicated infant changing facilities.', isAccessible: true, hasBabyChanging: true },
      { id: 'cdg-p1', type: 'POWER', name: 'Espace Travail USB Outlets', locationNear: 'Gate K40 Workspace', xPercent: 62, yPercent: 30, details: 'Euro 230V plugs and dual USB-C charging stations.' }
    ]
  },
  'HND-T3': {
    id: 'HND-T3',
    hubMode: 'FLIGHT',
    code: 'HND',
    name: 'Tokyo Haneda International',
    terminalName: 'Terminal 3 (International Concourse)',
    city: 'Tokyo, Japan',
    country: 'Japan',
    securityWaitAvgMin: 10,
    liquidsStrategyTip: 'Japan Security screening checks liquid bottles with electronic scanners. After security, pristine cold and ambient purified water bars are positioned adjacent to all Japanese washlet restroom hubs.',
    gates: ['105', '108', '111', '114', '118', '122'],
    facilities: [
      { id: 'hnd-w1', type: 'WATER', name: 'Purified Water Bar (Cold & Ambient)', locationNear: 'Beside Gate 108', xPercent: 32, yPercent: 38, details: 'Multi-stage Japanese filtration dispenser with hands-free optical sensor.', isColdFiltered: true },
      { id: 'hnd-w2', type: 'WATER', name: 'Central Hydration Point', locationNear: 'Gate 114 Plaza', xPercent: 62, yPercent: 42, details: 'Ultra-clean chilled drinking water station with paper cone cups.', isColdFiltered: true },
      { id: 'hnd-r1', type: 'RESTROOM', name: 'Multi-Function Washlet Suites', locationNear: 'Adjacent to Gate 111', xPercent: 45, yPercent: 62, details: 'Toto Washlet bidet toilets, heated seats, ostomate sink, baby bed.', isAccessible: true, hasBabyChanging: true },
      { id: 'hnd-p1', type: 'POWER', name: 'High-Speed Charging Counter', locationNear: 'Gate 114 Waiting Hall', xPercent: 58, yPercent: 30, details: 'USB-A and USB-C 45W high-speed charging sockets at every workspace.' }
    ]
  },
  'LAX-TBIT': {
    id: 'LAX-TBIT',
    hubMode: 'FLIGHT',
    code: 'LAX',
    name: 'Los Angeles International Airport',
    terminalName: 'Tom Bradley International Terminal (TBIT)',
    city: 'Los Angeles, USA',
    country: 'United States',
    securityWaitAvgMin: 22,
    liquidsStrategyTip: 'TSA screening lines can be busy. Dump all liquids prior to the security queue. Once in the Great Hall, find rapid bottle fill stations near Gates 130 and 148.',
    gates: ['130', '134', '138', '142', '146', '150'],
    facilities: [
      { id: 'lax-w1', type: 'WATER', name: 'TBIT Hydration Hub North', locationNear: 'Near Gate 130', xPercent: 30, yPercent: 38, details: 'Chilled reverse-osmosis filtered water dispenser.', isColdFiltered: true },
      { id: 'lax-w2', type: 'WATER', name: 'Great Hall Refill Station', locationNear: 'Near Gate 142 Food Pavilion', xPercent: 55, yPercent: 42, details: 'Touch-free high-speed bottle filler with LED counter.', isColdFiltered: true },
      { id: 'lax-r1', type: 'RESTROOM', name: 'Great Hall Restrooms', locationNear: 'Opposite Gate 134', xPercent: 40, yPercent: 62, details: 'ADA compliant, family rest suites, baby nursing pods.', isAccessible: true, hasBabyChanging: true }
    ]
  },
  'ORD-T5': {
    id: 'ORD-T5',
    hubMode: 'FLIGHT',
    code: 'ORD',
    name: "Chicago O'Hare International",
    terminalName: 'Terminal 5 (International Concourse M)',
    city: 'Chicago, USA',
    country: 'United States',
    securityWaitAvgMin: 20,
    liquidsStrategyTip: 'All carry-on liquids must be under 3.4oz. Once past security checkpoint, Chicago tap water stations are available at Gates M10, M20, and M32.',
    gates: ['M8', 'M12', 'M16', 'M20', 'M24', 'M28', 'M32'],
    facilities: [
      { id: 'ord-w1', type: 'WATER', name: 'Terminal 5 Rapid Bottle Filler', locationNear: 'Gate M12 Central', xPercent: 34, yPercent: 38, details: 'High-speed touchless chilled water dispenser.', isColdFiltered: true },
      { id: 'ord-w2', type: 'WATER', name: 'Concourse M East Refill Station', locationNear: 'Opposite Gate M24', xPercent: 68, yPercent: 42, details: 'Chilled water dispenser with filter status indicator.', isColdFiltered: true },
      { id: 'ord-r1', type: 'RESTROOM', name: 'Concourse M Restroom Core', locationNear: 'Mid-Concourse at Gate M16', xPercent: 48, yPercent: 62, details: 'Spacious family restroom with baby changing facilities.', isAccessible: true, hasBabyChanging: true }
    ]
  },
  'SIN-T3': {
    id: 'SIN-T3',
    hubMode: 'FLIGHT',
    code: 'SIN',
    name: 'Singapore Changi Airport',
    terminalName: 'Terminal 3 (Departure Transit Concourse B)',
    city: 'Singapore',
    country: 'Singapore',
    securityWaitAvgMin: 8,
    liquidsStrategyTip: 'At Changi, baggage security is conducted at the individual boarding gate! Liquids purchased in the central transit mall cannot be brought into the gate lounge unless sealed in STEB bags. Water stations inside the gate holding rooms allow refilling empty bottles immediately before boarding.',
    gates: ['B1', 'B3', 'B5', 'B7', 'B9', 'B10'],
    facilities: [
      { id: 'sin-w1', type: 'WATER', name: 'Hot & Chilled Drinking Water Fountain', locationNear: 'Transit Mall near Gate B3', xPercent: 36, yPercent: 38, details: 'Offers ice-cold water and 85°C hot water for tea/infant formula.', isColdFiltered: true },
      { id: 'sin-w2', type: 'WATER', name: 'Gate Holding Area Refill Tap', locationNear: 'Gate B7 Boarding Lounge', xPercent: 72, yPercent: 42, details: 'Inside secure gate room past gate-level bag X-ray.', isColdFiltered: true },
      { id: 'sin-r1', type: 'RESTROOM', name: 'Butterfly Garden Luxury Restrooms', locationNear: 'Central Transit Mezzanine', xPercent: 54, yPercent: 62, details: 'Full powder room, nursing rooms, touchless bidet fixtures.', isAccessible: true, hasBabyChanging: true }
    ]
  },
  'AMS-LOUNGE1': {
    id: 'AMS-LOUNGE1',
    hubMode: 'FLIGHT',
    code: 'AMS',
    name: 'Amsterdam Airport Schiphol',
    terminalName: 'Departures Lounge 1 (Schengen Concourses B/C)',
    city: 'Amsterdam, Netherlands',
    country: 'Netherlands',
    securityWaitAvgMin: 12,
    liquidsStrategyTip: 'Schiphol uses advanced CT scanners allowing liquids to remain in bags, but size rules still apply for destinations outside EU. Once airside, high-purity Dutch drinking tap water fountains are located near all B and C gate entrances.',
    gates: ['B15', 'B20', 'B28', 'C5', 'C10', 'C18'],
    facilities: [
      { id: 'ams-w1', type: 'WATER', name: 'Water Tap by Dopper Refill', locationNear: 'Concourse B Entrance', xPercent: 32, yPercent: 38, details: 'Cold natural Dutch tap water with dedicated bottle filling neck.', isColdFiltered: true },
      { id: 'ams-w2', type: 'WATER', name: 'Lounge 1 Central Water Point', locationNear: 'Opposite Gate C5', xPercent: 64, yPercent: 42, details: 'Touchless filtered water dispenser.', isColdFiltered: true },
      { id: 'ams-r1', type: 'RESTROOM', name: 'Schiphol Lounge Restrooms', locationNear: 'Between Concourse B & C', xPercent: 48, yPercent: 62, details: 'Wheelchair accessible, child changing stations, silent hand dryers.', isAccessible: true, hasBabyChanging: true }
    ]
  },
  'SYD-T1': {
    id: 'SYD-T1',
    hubMode: 'FLIGHT',
    code: 'SYD',
    name: 'Sydney Kingsford Smith Airport',
    terminalName: 'Terminal 1 (International Concourse Gates 10-34)',
    city: 'Sydney, Australia',
    country: 'Australia',
    securityWaitAvgMin: 15,
    liquidsStrategyTip: 'Australian border force enforces strict 100ml liquid limits for international flights. Free chilled Australian spring tap water stations are located right after passport control and near Gate 24.',
    gates: ['10', '14', '20', '24', '30', '34'],
    facilities: [
      { id: 'syd-w1', type: 'WATER', name: 'Sydney Pure Water Station', locationNear: 'Near Gate 14', xPercent: 35, yPercent: 38, details: 'Chilled filtered water dispenser for international departures.', isColdFiltered: true },
      { id: 'syd-w2', type: 'WATER', name: 'Concourse South Refill Fountain', locationNear: 'Opposite Gate 30', xPercent: 72, yPercent: 42, details: 'Rapid bottle fill fountain.', isColdFiltered: true },
      { id: 'syd-r1', type: 'RESTROOM', name: 'Terminal 1 Departures Amenities', locationNear: 'Mid-Concourse Gate 20', xPercent: 52, yPercent: 62, details: 'Full accessible family amenities and parenting rooms.', isAccessible: true, hasBabyChanging: true }
    ]
  },

  // ----------------------------------------------------
  // HIGH-SPEED RAIL STATIONS
  // ----------------------------------------------------
  'ST-PANCRAS': {
    id: 'ST-PANCRAS',
    hubMode: 'RAIL',
    code: 'STP',
    name: 'London St Pancras International',
    terminalName: 'Eurostar Departure Lounge (Post-Security & Passport)',
    city: 'London / Paris High-Speed Rail',
    country: 'United Kingdom',
    securityWaitAvgMin: 12,
    liquidsStrategyTip: 'Unlike airlines, Eurostar permits liquids and hot drinks through baggage security! However, security screening is mandatory. In the lower departure lounge, a free water refill tap is located by the departure café.',
    gates: ['Platform 5', 'Platform 6', 'Platform 7', 'Platform 8', 'Platform 9', 'Platform 10'],
    facilities: [
      { id: 'stp-w1', type: 'WATER', name: 'Eurostar Departures Refill Tap', locationNear: 'Central Lounge by Pret', xPercent: 45, yPercent: 38, details: 'Free chilled water bottle refill station for passengers waiting for boarding call.', isColdFiltered: true },
      { id: 'stp-w2', type: 'WATER', name: 'Platform Access Refill Station', locationNear: 'Near Platform 7-8 Escalator', xPercent: 70, yPercent: 42, details: 'Direct tap water dispenser with bottle filler.', isColdFiltered: true },
      { id: 'stp-r1', type: 'RESTROOM', name: 'Secure Departures Restrooms', locationNear: 'Lower Concourse West', xPercent: 32, yPercent: 62, details: 'Full accessible facilities, baby changing tables, luggage-friendly wide stalls.', isAccessible: true, hasBabyChanging: true },
      { id: 'stp-p1', type: 'POWER', name: 'Rail Passenger Work Benches', locationNear: 'Platform 5 Waiting Zone', xPercent: 58, yPercent: 30, details: 'UK 3-pin and European 2-pin power sockets for laptops and phones.' }
    ]
  },
  'GARE-DE-LYON': {
    id: 'GARE-DE-LYON',
    hubMode: 'RAIL',
    code: 'GDL',
    name: 'Paris Gare de Lyon',
    terminalName: 'Hall 1 & 2 TGV InOui / Lyria Departure Concourse',
    city: 'Paris, France',
    country: 'France',
    securityWaitAvgMin: 5,
    liquidsStrategyTip: 'Baggage tickets are scanned at platform access barriers 20 minutes prior to departure. Free water fountains and modern 2theloo clean restrooms are located in Hall 1 near the platform entrance.',
    gates: ['Voie A', 'Voie C', 'Voie E', 'Voie G', 'Voie I', 'Voie K'],
    facilities: [
      { id: 'gdl-w1', type: 'WATER', name: 'Fontaine Eau de Paris', locationNear: 'Hall 1 near Voie C', xPercent: 35, yPercent: 38, details: 'Paris municipal filtered tap water with chilled dispenser.', isColdFiltered: true },
      { id: 'gdl-w2', type: 'WATER', name: 'Platform Hall 2 Refill Station', locationNear: 'Hall 2 Ticket Gate', xPercent: 68, yPercent: 42, details: 'Push button bottle filling point.', isColdFiltered: true },
      { id: 'gdl-r1', type: 'RESTROOM', name: '2theloo Station Restroom Complex', locationNear: 'Hall 1 Mezzanine', xPercent: 50, yPercent: 62, details: 'Ultra-clean attended restrooms, disabled access, baby care suite.', isAccessible: true, hasBabyChanging: true }
    ]
  },
  'TOKYO-STA': {
    id: 'TOKYO-STA',
    hubMode: 'RAIL',
    code: 'TYO-RAIL',
    name: 'Tokyo Central Station',
    terminalName: 'Tokaido Shinkansen Secure Gate Concourse',
    city: 'Tokyo, Japan',
    country: 'Japan',
    securityWaitAvgMin: 4,
    liquidsStrategyTip: 'Shinkansen ticket gates require valid IC/QR ticket scan. Inside the bullet train concourse, purified water stations and spotless Japanese washlet restrooms are situated next to Track 14-19 escalators.',
    gates: ['Track 14', 'Track 15', 'Track 16', 'Track 17', 'Track 18', 'Track 19'],
    facilities: [
      { id: 'tyo-w1', type: 'WATER', name: 'Shinkansen Purified Water Server', locationNear: 'Track 15-16 Waiting Area', xPercent: 40, yPercent: 38, details: 'Free chilled water dispenser for bullet train travelers.', isColdFiltered: true },
      { id: 'tyo-r1', type: 'RESTROOM', name: 'Shinkansen Concourse Restrooms', locationNear: 'Adjacent to Track 17 Stairwell', xPercent: 55, yPercent: 62, details: 'Advanced Toto Washlets, baby crib, spacious wheelchair access.', isAccessible: true, hasBabyChanging: true },
      { id: 'tyo-f1', type: 'FOOD', name: 'Ekiben Bento Box Market', locationNear: 'Central Waiting Concourse', xPercent: 70, yPercent: 32, details: 'Over 200 regional Japanese bento boxes and green tea for train journeys.' }
    ]
  },
  'MOYNIHAN-NY': {
    id: 'MOYNIHAN-NY',
    hubMode: 'RAIL',
    code: 'NYP',
    name: 'New York Moynihan Train Hall',
    terminalName: 'Amtrak Acela & Empire Service Concourse',
    city: 'New York, USA',
    country: 'United States',
    securityWaitAvgMin: 5,
    liquidsStrategyTip: 'Amtrak passengers have no liquid restriction limits on train cars! Inside the luminous skylit Moynihan Train Hall, high-flow Elkay filtered water bottle filling stations are positioned adjacent to Tracks 7-12 boarding stairwells.',
    gates: ['Track 5-6', 'Track 7-8', 'Track 9-10', 'Track 11-12', 'Track 13-14', 'Track 15-16'],
    facilities: [
      { id: 'nyp-w1', type: 'WATER', name: 'Moynihan Skylight Bottle Filler', locationNear: 'Near Track 9 Escalators', xPercent: 36, yPercent: 38, details: 'Rapid sensor bottle refill counter with ice-cold filtered water.', isColdFiltered: true },
      { id: 'nyp-w2', type: 'WATER', name: 'West Concourse Refill Station', locationNear: 'Track 13 Waiting Lounge', xPercent: 72, yPercent: 42, details: 'Dual drinking fountain and high-flow sports bottle filler.', isColdFiltered: true },
      { id: 'nyp-r1', type: 'RESTROOM', name: 'Main Concourse Luxury Restrooms', locationNear: 'Mid-Hall opposite Amtrak Customer Service', xPercent: 52, yPercent: 62, details: 'All-gender ADA accessible stalls, touchless fixtures, infant nursing room.', isAccessible: true, hasBabyChanging: true },
      { id: 'nyp-p1', type: 'POWER', name: 'Amtrak Ticketed Seating Outlets', locationNear: 'Ticketed Passenger Lounge', xPercent: 60, yPercent: 30, details: 'Dedicated AC plugs and USB charging at every waiting seat.' }
    ]
  },

  // ----------------------------------------------------
  // CRUISE SEA TERMINALS
  // ----------------------------------------------------
  'PORT-MIAMI': {
    id: 'PORT-MIAMI',
    hubMode: 'CRUISE',
    code: 'POM',
    name: 'PortMiami Cruise Terminal',
    terminalName: 'Terminal A (Crown of Miami - Gangway Concourse)',
    city: 'Miami, USA',
    country: 'United States',
    securityWaitAvgMin: 15,
    liquidsStrategyTip: 'Cruise port security strictly scans all luggage through X-Ray scanners for unauthorized alcohol or heating appliances. Free chilled water and lemonade dispensers are provided post-security before boarding the gangway.',
    gates: ['Gangway Forward 2A', 'Gangway Midship 2B', 'Gangway Aft 2C', 'Suite Priority Boarding'],
    facilities: [
      { id: 'mia-cw1', type: 'WATER', name: 'Embarkation Hydration Station', locationNear: 'Pre-Boarding Gangway 2A', xPercent: 32, yPercent: 38, details: 'Chilled iced water dispenser with continuous filtration for cruise guests.', isColdFiltered: true },
      { id: 'mia-cw2', type: 'WATER', name: 'Aft Waiting Lounge Refill', locationNear: 'Gangway 2C Queue', xPercent: 70, yPercent: 42, details: 'Touch-free sensor bottle filler.', isColdFiltered: true },
      { id: 'mia-cr1', type: 'RESTROOM', name: 'Terminal Boarding Restrooms', locationNear: 'Main Concourse East', xPercent: 50, yPercent: 62, details: 'Spacious accessible restrooms for family embarkation with luggage.', isAccessible: true, hasBabyChanging: true },
      { id: 'mia-cp1', type: 'POWER', name: 'Embarkation Mobile Charge Hub', locationNear: 'Seating Section 4', xPercent: 60, yPercent: 30, details: 'Multi-cable USB-C fast charging stations while awaiting boarding call.' }
    ]
  },
  'PORT-EVERGLADES': {
    id: 'PORT-EVERGLADES',
    hubMode: 'CRUISE',
    code: 'PEV',
    name: 'Port Everglades Cruise Terminal',
    terminalName: 'Terminal 2 (Ocean Medallion Embarkation Concourse)',
    city: 'Fort Lauderdale, USA',
    country: 'United States',
    securityWaitAvgMin: 12,
    liquidsStrategyTip: 'After screening baggage, the climate-controlled embarkation hall provides free chilled water stations before you walk the bridge onto the ship.',
    gates: ['Boarding Bridge A (Decks 4-5)', 'Boarding Bridge B (Decks 6-7)', 'VIP Captains Lounge'],
    facilities: [
      { id: 'fll-cw1', type: 'WATER', name: 'Ocean Medallion Refill Oasis', locationNear: 'Bridge A Entrance', xPercent: 38, yPercent: 38, details: 'Chilled water dispenser with reusable bottle spout.', isColdFiltered: true },
      { id: 'fll-cr1', type: 'RESTROOM', name: 'Embarkation Hall Restrooms', locationNear: 'Mid-Terminal Hall', xPercent: 52, yPercent: 62, details: 'Full ADA accessible family stalls with baby diaper changing stations.', isAccessible: true, hasBabyChanging: true }
    ]
  },
  'SOUTHAMPTON-OCEAN': {
    id: 'SOUTHAMPTON-OCEAN',
    hubMode: 'CRUISE',
    code: 'SOU',
    name: 'Port of Southampton Ocean Cruise Terminal',
    terminalName: 'Ocean Terminal Berth 46 (Departures Concourse)',
    city: 'Southampton, UK',
    country: 'United Kingdom',
    securityWaitAvgMin: 14,
    liquidsStrategyTip: 'Security checks are thorough. Once past physical luggage screening, free drinking fountains are situated next to the boarding bridge queuing zone.',
    gates: ['Boarding Concourse 1', 'Boarding Concourse 2', 'Priority Deck Access'],
    facilities: [
      { id: 'sou-cw1', type: 'WATER', name: 'Ocean Terminal Refill Tap', locationNear: 'Boarding Gate 1 Queue', xPercent: 35, yPercent: 38, details: 'Fresh chilled tap water dispenser with high-flow spout.', isColdFiltered: true },
      { id: 'sou-cr1', type: 'RESTROOM', name: 'Ocean Terminal Restroom Complex', locationNear: 'Passenger Waiting Hall', xPercent: 55, yPercent: 62, details: 'Accessible wheelchair access, baby changing, assisted facilities.', isAccessible: true, hasBabyChanging: true }
    ]
  },
  'BARCELONA-PORT': {
    id: 'BARCELONA-PORT',
    hubMode: 'CRUISE',
    code: 'BCN-PORT',
    name: 'Port of Barcelona Cruise Terminal',
    terminalName: 'Moll Adossat Terminal E (Helix Cruise Center)',
    city: 'Barcelona, Spain',
    country: 'Spain',
    securityWaitAvgMin: 15,
    liquidsStrategyTip: 'Carry-on bags pass through X-Ray detection. Inside the modern Helix cruise hall, filtered drinking fountains and family restrooms are accessible before boarding the ship gangway.',
    gates: ['Gangway Gate 1', 'Gangway Gate 2', 'Suite Concierge Lounge'],
    facilities: [
      { id: 'bcn-cw1', type: 'WATER', name: 'Helix Chilled Water Fountain', locationNear: 'Gate 1 Boarding Queue', xPercent: 36, yPercent: 38, details: 'Chilled filtered water fountain for Mediterranean cruisers.', isColdFiltered: true },
      { id: 'bcn-cr1', type: 'RESTROOM', name: 'Terminal E Restroom Suite', locationNear: 'Main Concourse Center', xPercent: 54, yPercent: 62, details: 'Spacious accessible restrooms with baby changing table.', isAccessible: true, hasBabyChanging: true }
    ]
  },
  'VANCOUVER-PORT': {
    id: 'VANCOUVER-PORT',
    hubMode: 'CRUISE',
    code: 'YVR-PORT',
    name: 'Vancouver Canada Place Cruise Terminal',
    terminalName: 'Canada Place Pier (Alaska Cruise Terminal)',
    city: 'Vancouver, Canada',
    country: 'Canada',
    securityWaitAvgMin: 18,
    liquidsStrategyTip: 'US Customs & Border Protection pre-clearance operates at Canada Place for Alaska cruises. Empty all liquid bottles before US security. Chilled British Columbia mountain tap water dispensers are located in the secure boarding hall.',
    gates: ['North Berth (Gangway 1)', 'West Berth (Gangway 2)', 'East Berth (Gangway 3)'],
    facilities: [
      { id: 'yvr-cw1', type: 'WATER', name: 'BC Mountain Fresh Refill Station', locationNear: 'West Berth Entrance', xPercent: 38, yPercent: 38, details: 'Pure chilled British Columbia tap water dispenser.', isColdFiltered: true },
      { id: 'yvr-cr1', type: 'RESTROOM', name: 'Canada Place Secure Restrooms', locationNear: 'Pre-Boarding Hall Center', xPercent: 55, yPercent: 62, details: 'Full wheelchair accessibility, luggage space, family washrooms.', isAccessible: true, hasBabyChanging: true }
    ]
  }
};

// ============================================================================
// DYNAMIC HUB RESOLVER & GENERATOR FOR WORLDWIDE HUBS
// ============================================================================
export function resolveTerminalHub(
  locationQuery: string,
  mode: HubMode = 'FLIGHT',
  fallbackDefaultId?: string,
  lang: AppLang = 'en-CA'
): TerminalHubData {
  const clean = (locationQuery || '').trim();
  const lower = clean.toLowerCase();

  const finalize = (hub: TerminalHubData) => localizeTerminalHub(hub, lang);

  // 1. Direct key match
  if (CURATED_TERMINAL_DATA[clean]) {
    return finalize(CURATED_TERMINAL_DATA[clean]);
  }

  // 2. Search curated database by code, city, or name in same mode
  const modeCurated = Object.values(CURATED_TERMINAL_DATA).filter((h) => h.hubMode === mode);
  for (const hub of modeCurated) {
    if (
      hub.code.toLowerCase() === lower ||
      hub.city.toLowerCase().includes(lower) ||
      lower.includes(hub.city.toLowerCase().split(',')[0].toLowerCase()) ||
      lower.includes(hub.code.toLowerCase()) ||
      hub.name.toLowerCase().includes(lower)
    ) {
      return finalize(hub);
    }
  }

  // 3. Match against the comprehensive AIRPORTS_DATABASE (for flights)
  if (mode === 'FLIGHT') {
    const airportMatch = AIRPORTS_DATABASE.find(
      (a) =>
        a.code.toLowerCase() === lower ||
        a.city.toLowerCase().includes(lower) ||
        lower.includes(a.city.toLowerCase()) ||
        lower.includes(a.code.toLowerCase())
    );

    if (airportMatch) {
      return finalize(generateDynamicAirportHub(airportMatch));
    }
  }

  // 4. Match against the TRANSIT_HUBS_DATABASE (for rail and cruise)
  const transitType = mode === 'RAIL' ? 'TRAIN' : mode === 'CRUISE' ? 'PORT' : 'BUS';
  const transitMatch = TRANSIT_HUBS_DATABASE.find(
    (t) =>
      t.type === transitType &&
      (t.city.toLowerCase().includes(lower) ||
        lower.includes(t.city.toLowerCase()) ||
        (t.code && lower.includes(t.code.toLowerCase())) ||
        t.name.toLowerCase().includes(lower))
  );

  if (transitMatch) {
    return finalize(generateDynamicTransitHub(transitMatch, mode));
  }

  // 5. If query contains a recognizable city name, procedurally build an authentic hub
  if (clean.length > 2) {
    return finalize(generateProceduralHub(clean, mode));
  }

  // 6. Final fallback
  if (fallbackDefaultId && CURATED_TERMINAL_DATA[fallbackDefaultId]) {
    return finalize(CURATED_TERMINAL_DATA[fallbackDefaultId]);
  }
  return finalize(
    mode === 'RAIL'
      ? CURATED_TERMINAL_DATA['ST-PANCRAS']
      : mode === 'CRUISE'
      ? CURATED_TERMINAL_DATA['PORT-MIAMI']
      : CURATED_TERMINAL_DATA['JFK-T4']
  );
}

function generateDynamicAirportHub(airport: AirportCity): TerminalHubData {
  const gates = ['A1', 'A3', 'A5', 'A7', 'B2', 'B4', 'B6', 'B8'];
  return {
    id: `dyn-air-${airport.code}`,
    hubMode: 'FLIGHT',
    code: airport.code,
    name: `${airport.city} ${airport.airportName}`,
    terminalName: `Main International Concourse (Gates A1-B8)`,
    city: `${airport.city}, ${airport.country}`,
    country: airport.country,
    securityWaitAvgMin: 15,
    liquidsStrategyTip: `TSA / ICAO liquids protocol strictly enforces ≤100ml (3.4oz) in carry-ons. Take your empty reusable container through the security checkpoint. Directly post-security in ${airport.code}, multiple chilled purified water bottle refill stations and family restrooms are available.`,
    gates,
    facilities: [
      {
        id: `${airport.code}-w1`,
        type: 'WATER',
        name: `${airport.code} Airside Rapid Refill Station`,
        locationNear: 'Opposite Gate A3',
        xPercent: 32,
        yPercent: 38,
        details: 'Chilled sensor-activated filtered water station with bottle count sensor.',
        isColdFiltered: true
      },
      {
        id: `${airport.code}-w2`,
        type: 'WATER',
        name: 'Central Concourse Hydration Fountain',
        locationNear: 'Near Gate B4 Dining Court',
        xPercent: 68,
        yPercent: 42,
        details: 'Ultra-pure chilled water dispenser for passenger tumblers.',
        isColdFiltered: true
      },
      {
        id: `${airport.code}-r1`,
        type: 'RESTROOM',
        name: 'Central Concourse Restroom Suite',
        locationNear: 'Mid-Concourse across Gate A5',
        xPercent: 48,
        yPercent: 62,
        details: 'Full ADA accessible family restroom, infant changing station, touchless fixtures.',
        isAccessible: true,
        hasBabyChanging: true
      },
      {
        id: `${airport.code}-p1`,
        type: 'POWER',
        name: 'Fast-Charge Power Outlets',
        locationNear: 'Gate A7 Seating Hub',
        xPercent: 60,
        yPercent: 30,
        details: `Standard ${airport.voltage || '120V'} and USB-C 45W charging ports.`
      },
      {
        id: `${airport.code}-f1`,
        type: 'FOOD',
        name: 'Post-Security Market & Café',
        locationNear: 'Near Gate B2',
        xPercent: 42,
        yPercent: 65,
        details: 'Bottled beverages, fresh fruit, artisan sandwiches and snacks.'
      }
    ],
    isCustomGenerated: true
  };
}

function generateDynamicTransitHub(hub: TransitHub, mode: HubMode): TerminalHubData {
  const isRail = mode === 'RAIL';
  const gates = isRail
    ? ['Platform 1', 'Platform 2', 'Platform 3', 'Platform 4', 'Platform 5', 'Platform 6']
    : ['Gangway Bridge 1', 'Gangway Bridge 2', 'Gangway Bridge 3', 'Suite Priority Access'];

  return {
    id: `dyn-trn-${hub.id}`,
    hubMode: mode,
    code: hub.code || hub.city.substring(0, 3).toUpperCase(),
    name: hub.name,
    terminalName: isRail ? 'Departure Concourse & Boarding Platforms' : 'Embarkation Terminal & Gangways',
    city: `${hub.city}, ${hub.country}`,
    country: hub.country,
    securityWaitAvgMin: isRail ? 8 : 14,
    liquidsStrategyTip: isRail
      ? 'Liquid containers and beverages are permitted through station access gates! Free chilled water bottle refill fountains and accessible restrooms are situated along the main platform concourse.'
      : 'Cruise port security screens all luggage for unauthorized electrical appliances or alcohol. Chilled water refill points and modern family restrooms are located in the waiting hall prior to the ship boarding bridge.',
    gates,
    facilities: [
      {
        id: `${hub.id}-w1`,
        type: 'WATER',
        name: `${hub.city} Concourse Water Refill`,
        locationNear: isRail ? 'Near Platform 2 Access' : 'Pre-Boarding Gangway 1',
        xPercent: 35,
        yPercent: 38,
        details: 'Free filtered water dispenser for reusable containers.',
        isColdFiltered: true
      },
      {
        id: `${hub.id}-w2`,
        type: 'WATER',
        name: 'Departure Waiting Hall Water Fountain',
        locationNear: isRail ? 'Platform 4 Escalators' : 'Gangway 2 Queue',
        xPercent: 70,
        yPercent: 42,
        details: 'Chilled drinking water fountain with high-flow bottle spout.',
        isColdFiltered: true
      },
      {
        id: `${hub.id}-r1`,
        type: 'RESTROOM',
        name: 'Main Concourse Restrooms',
        locationNear: 'Passenger Waiting Hall Center',
        xPercent: 52,
        yPercent: 62,
        details: 'Accessible wheelchair access, baby diaper changing, luggage-friendly stalls.',
        isAccessible: true,
        hasBabyChanging: true
      },
      {
        id: `${hub.id}-p1`,
        type: 'POWER',
        name: 'Passenger Work Benches & AC Outlets',
        locationNear: isRail ? 'Platform 3 Waiting Area' : 'Main Seating Lounge',
        xPercent: 58,
        yPercent: 30,
        details: 'Universal power plugs and USB ports.'
      }
    ],
    isCustomGenerated: true
  };
}

function generateProceduralHub(cityOrQuery: string, mode: HubMode): TerminalHubData {
  const titleCity = cityOrQuery
    .split(/[,/]/)[0]
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const code = titleCity.substring(0, 3).toUpperCase();
  const isRail = mode === 'RAIL';
  const isCruise = mode === 'CRUISE';

  const gates = isRail
    ? ['Track 1', 'Track 2', 'Track 3', 'Track 4', 'Track 5', 'Track 6']
    : isCruise
    ? ['Gangway Pier A', 'Gangway Pier B', 'Gangway Pier C', 'VIP Priority Suite']
    : ['Gate 1', 'Gate 3', 'Gate 5', 'Gate 7', 'Gate 9', 'Gate 11'];

  return {
    id: `dyn-proc-${code}`,
    hubMode: mode,
    code,
    name: isRail
      ? `${titleCity} Central Station`
      : isCruise
      ? `${titleCity} Cruise Passenger Terminal`
      : `${titleCity} International Airport`,
    terminalName: isRail
      ? 'Main Rail Concourse (Tracks 1-6)'
      : isCruise
      ? 'Passenger Terminal (Piers A-C)'
      : 'Terminal 1 (Concourse Gates 1-11)',
    city: titleCity,
    country: 'International Destination',
    securityWaitAvgMin: isRail ? 8 : isCruise ? 14 : 16,
    liquidsStrategyTip: isRail
      ? `Boarding at ${titleCity} Central allows liquids on board. Refill points and restrooms are located along the secure platform departure concourse.`
      : isCruise
      ? `Port security at ${titleCity} screens bags at the terminal entrance. Complimentary water dispensers are located along the boarding corridor.`
      : `TSA & international aviation standards enforce the 100ml / 3.4oz limit. Carry empty bottles through security and refill for free at the airside water stations shown.`,
    gates,
    facilities: [
      {
        id: `${code}-w1`,
        type: 'WATER',
        name: `${titleCity} Airside Rapid Bottle Refill`,
        locationNear: isRail ? 'Near Track 2' : isCruise ? 'Gangway Pier A' : 'Opposite Gate 3',
        xPercent: 34,
        yPercent: 38,
        details: 'Touchless chilled filtered water dispenser with bottle sensor counter.',
        isColdFiltered: true
      },
      {
        id: `${code}-w2`,
        type: 'WATER',
        name: 'Concourse Hydration Station',
        locationNear: isRail ? 'Near Track 5' : isCruise ? 'Pier B Boarding' : 'Near Gate 7',
        xPercent: 70,
        yPercent: 42,
        details: 'Free drinking water fountain and sports bottle filling spout.',
        isColdFiltered: true
      },
      {
        id: `${code}-r1`,
        type: 'RESTROOM',
        name: `${titleCity} Terminal Restrooms`,
        locationNear: 'Central Waiting Concourse',
        xPercent: 50,
        yPercent: 62,
        details: 'All-gender ADA accessible restrooms, baby changing table, touchless sinks.',
        isAccessible: true,
        hasBabyChanging: true
      },
      {
        id: `${code}-p1`,
        type: 'POWER',
        name: 'Workstation Power Outlets',
        locationNear: isRail ? 'Track 3 Waiting Bench' : 'Central Waiting Lounge',
        xPercent: 60,
        yPercent: 30,
        details: 'High-speed AC power sockets and USB-C charging.'
      }
    ],
    isCustomGenerated: true
  };
}

function translateGateLabelFr(gate: string): string {
  return gate
    .replace(/^Platform\s+/i, 'Quai ')
    .replace(/^Track\s+/i, 'Voie ')
    .replace(/^Gate\s+/i, 'Porte ')
    .replace(/^Gangway Forward\s+/i, 'Passerelle avant ')
    .replace(/^Gangway Midship\s+/i, 'Passerelle centrale ')
    .replace(/^Gangway Aft\s+/i, 'Passerelle arrière ')
    .replace(/^Gangway Bridge\s+/i, 'Passerelle ')
    .replace(/^Gangway Pier\s+/i, 'Passerelle quai ')
    .replace(/^Gangway Gate\s+/i, 'Passerelle porte ')
    .replace(/^Boarding Bridge\s+([A-Z])\s+\(Decks ([^)]+)\)/i, 'Passerelle $1 (Ponts $2)')
    .replace(/^Boarding Concourse\s+/i, 'Hall d’embarquement ')
    .replace(/^North Berth \(Gangway 1\)$/i, 'Poste Nord (Passerelle 1)')
    .replace(/^West Berth \(Gangway 2\)$/i, 'Poste Ouest (Passerelle 2)')
    .replace(/^East Berth \(Gangway 3\)$/i, 'Poste Est (Passerelle 3)')
    .replace(/^Suite Priority Boarding$/i, 'Embarquement prioritaire Suite')
    .replace(/^Suite Priority Access$/i, 'Accès prioritaire Suite')
    .replace(/^VIP Captains Lounge$/i, 'Salon VIP des capitaines')
    .replace(/^Priority Deck Access$/i, 'Accès pont prioritaire')
    .replace(/^Suite Concierge Lounge$/i, 'Salon Concierge Suite')
    .replace(/^VIP Priority Suite$/i, 'Suite prioritaire VIP');
}

function translateCuratedCityFr(city: string): string {
  return city
    .replace(', USA', ', É.-U.')
    .replace(', UK', ', R.-U.')
    .replace('London, R.-U.', 'Londres, R.-U.')
    .replace('London / Paris High-Speed Rail', 'Train grande vitesse Londres / Paris')
    .replace('Singapore', 'Singapour')
    .replace('Netherlands', 'Pays-Bas')
    .replace('Australia', 'Australie')
    .replace('Japan', 'Japon')
    .replace('Spain', 'Espagne');
}

interface CuratedHubFrOverride {
  name?: string;
  terminalName: string;
  city: string;
  liquidsStrategyTip: string;
  facilities: Record<string, { name: string; locationNear: string; details: string }>;
}

const CURATED_TERMINAL_FR: Record<string, CuratedHubFrOverride> = {
  'JFK-T4': {
    name: 'Aéroport international John F. Kennedy de New York',
    terminalName: 'Aérogare 4 (Hall B, portes B20–B45)',
    city: 'New York, É.-U.',
    liquidsStrategyTip: 'La TSA applique strictement la règle 3-1-1 sur les liquides (≤ 3,4 oz liq. / 100 ml par contenant dans 1 sac de 1 pinte). Passez le contrôle avec une bouteille réutilisable VIDE. Dès la sortie de la sûreté, des bornes d’eau réfrigérée Elkay gratuites se trouvent aux portes B23, B31 et B38.',
    facilities: {
      'jfk-w1': { name: 'Borne rapide d’eau réfrigérée', locationNear: 'Face à la porte B23', details: 'Eau filtrée froide sans contact avec compteur numérique. Remplit une bouteille de 24 oz en 7 secondes.' },
      'jfk-w2': { name: 'Station d’hydratation centrale du hall', locationNear: 'Près de l’aire alimentaire, porte B31', details: 'Fontaine double et bec haut débit en acier inoxydable pour bouteilles.' },
      'jfk-w3': { name: 'Borne de remplissage aile Est', locationNear: 'Entre les portes B38 et B40', details: 'Distributeur d’eau filtrée très froide à côté des toilettes accessibles.' },
      'jfk-r1': { name: 'Bloc sanitaire A du hall', locationNear: 'À côté de la porte B22', details: 'Grandes cabines universelles accessibles, robinets sans contact, salle d’allaitement.' },
      'jfk-r2': { name: 'Toilettes B mi-hall', locationNear: 'Face à la porte B30', details: 'Installations entièrement accessibles ADA avec salle à langer calme.' },
      'jfk-r3': { name: 'Toilettes familiales porte B42', locationNear: 'Près des sièges de la porte B42', details: 'Toilette familiale individuelle accessible avec préposé.' },
      'jfk-p1': { name: 'Îlot de recharge haute puissance', locationNear: 'Sièges de la porte B26', details: 'USB-C Power Delivery 65 W et prises universelles 110 V CA à chaque siège.' },
      'jfk-p2': { name: 'Comptoir de travail connecté', locationNear: 'Zone de travail porte B34', details: 'Comptoir haut avec tapis de recharge sans fil et doubles prises CA.' },
      'jfk-f1': { name: 'Marché frais après-sûreté', locationNear: 'Face à la porte B28', details: 'Salades scellées pour emporter, boissons électrolytiques, café artisanal.' }
    }
  },
  'LHR-T5': {
    name: 'Aéroport de Londres-Heathrow',
    terminalName: 'Aérogare 5 (Zone sous douane, portes A)',
    city: 'Londres, R.-U.',
    liquidsStrategyTip: 'La sûreté britannique confisque les contenants de liquides de plus de 100 ml. Une fois passé le contrôle vers World Duty Free, des fontaines d’eau froide gratuites se trouvent près des portes A8, A15 et A22.',
    facilities: {
      'lhr-w1': { name: 'Fontaine gratuite d’eau réfrigérée', locationNear: 'À côté de l’entrée porte A8', details: 'Distributeur d’eau froide conçu pour les gourdes et bouteilles isothermes.' },
      'lhr-w2': { name: 'Point d’eau central du hall', locationNear: 'Face au carrefour porte A15', details: 'Borne à bouton-poussoir haut débit avec filtration.' },
      'lhr-w3': { name: 'Station de remplissage porte A22', locationNear: 'Près des toilettes porte A22', details: 'Fontaine d’eau fraîche avec renfoncement pour gourde.' },
      'lhr-r1': { name: 'Toilettes centrales de l’aérogare 5', locationNear: 'Derrière la porte A10', details: 'Entièrement accessibles en fauteuil roulant, table à langer, commodités familiales.' },
      'lhr-r2': { name: 'Toilettes porte A18', locationNear: 'Face à la salle d’attente porte A18', details: 'Grandes cabines accessibles avec eau tiède et table à langer.' },
      'lhr-p1': { name: 'Banc d’alimentation universel R.-U./UE/É.-U.', locationNear: 'Zone salon porte A12', details: 'Prises multiples universelles acceptant fiches R.-U. 3 broches, européennes et nord-américaines.' }
    }
  },
  'CDG-T2E': {
    name: 'Aéroport international Paris-Charles-de-Gaulle',
    terminalName: 'Terminal 2E (Hall K International)',
    city: 'Paris, France',
    liquidsStrategyTip: 'La police aux frontières et la sûreté appliquent strictement la limite de 100 ml pour les liquides. Une fois dans le Hall K après le contrôle des passeports, des points d’eau potable gratuits se trouvent près des portes K32 et K44.',
    facilities: {
      'cdg-w1': { name: 'Fontaine d’eau potable réfrigérée', locationNear: 'Face à la porte K32', details: 'Eau potable fraîche de Paris avec haut col de remplissage pour bouteilles.' },
      'cdg-w2': { name: 'Point d’eau Hall K Est', locationNear: 'Près de la porte K44', details: 'Fontaine d’hydratation froide activée par capteur.' },
      'cdg-r1': { name: 'Bloc sanitaire Hall K', locationNear: 'Mi-hall face à la porte K36', details: 'Toilettes accessibles PMR avec espace dédié aux soins pour bébés.' },
      'cdg-p1': { name: 'Espace travail et prises USB', locationNear: 'Espace de travail porte K40', details: 'Prises européennes 230 V et doubles bornes de recharge USB-C.' }
    }
  },
  'HND-T3': {
    name: 'Aéroport international de Tokyo-Haneda',
    terminalName: 'Aérogare 3 (Hall international)',
    city: 'Tokyo, Japon',
    liquidsStrategyTip: 'La sûreté japonaise inspecte les contenants liquides par scanner électronique. Après le contrôle, des bornes d’eau purifiée froide et tempérée sont installées près de tous les blocs de toilettes japonais.',
    facilities: {
      'hnd-w1': { name: 'Bar à eau purifiée (froide et tempérée)', locationNear: 'À côté de la porte 108', details: 'Distributeur japonais à filtration multi-étapes et capteur optique sans contact.' },
      'hnd-w2': { name: 'Point d’hydratation central', locationNear: 'Esplanade porte 114', details: 'Station d’eau fraîche ultra-propre avec gobelets en papier.' },
      'hnd-r1': { name: 'Blocs sanitaires multifonctions Washlet', locationNear: 'À côté de la porte 111', details: 'Toilettes Toto Washlet à siège chauffant, évier adapté et table à langer.' },
      'hnd-p1': { name: 'Comptoir de recharge haute vitesse', locationNear: 'Salle d’attente porte 114', details: 'Ports USB-A et USB-C 45 W haute vitesse à chaque poste.' }
    }
  },
  'LAX-TBIT': {
    name: 'Aéroport international de Los Angeles',
    terminalName: 'Aérogare internationale Tom Bradley (TBIT)',
    city: 'Los Angeles, É.-U.',
    liquidsStrategyTip: 'Les files de la TSA peuvent être achalandées : videz tout liquide avant la file de sûreté. Dans le Great Hall, des bornes rapides se trouvent près des portes 130 et 148.',
    facilities: {
      'lax-w1': { name: 'Pôle d’hydratation TBIT Nord', locationNear: 'Près de la porte 130', details: 'Distributeur d’eau réfrigérée filtrée par osmose inverse.' },
      'lax-w2': { name: 'Borne de remplissage Great Hall', locationNear: 'Près du pavillon alimentaire porte 142', details: 'Distributeur sans contact haute vitesse avec compteur DEL.' },
      'lax-r1': { name: 'Toilettes du Great Hall', locationNear: 'Face à la porte 134', details: 'Conformes ADA, salles familiales, cabines d’allaitement.' }
    }
  },
  'ORD-T5': {
    name: "Aéroport international O'Hare de Chicago",
    terminalName: 'Aérogare 5 (Hall international M)',
    city: 'Chicago, É.-U.',
    liquidsStrategyTip: 'Tous les liquides en cabine doivent être de 3,4 oz (100 ml) ou moins. Après le contrôle de sûreté, des bornes d’eau se trouvent aux portes M10, M20 et M32.',
    facilities: {
      'ord-w1': { name: 'Borne rapide aérogare 5', locationNear: 'Centre porte M12', details: 'Distributeur d’eau froide sans contact à haut débit.' },
      'ord-w2': { name: 'Borne de remplissage Hall M Est', locationNear: 'Face à la porte M24', details: 'Fontaine d’eau froide avec indicateur d’état du filtre.' },
      'ord-r1': { name: 'Bloc sanitaire central Hall M', locationNear: 'Mi-hall à la porte M16', details: 'Grande salle de bain familiale avec table à langer.' }
    }
  },
  'SIN-T3': {
    name: 'Aéroport de Singapour-Changi',
    terminalName: 'Aérogare 3 (Hall de transit des départs B)',
    city: 'Singapour',
    liquidsStrategyTip: 'À Changi, le contrôle de sûreté des bagages a lieu à chaque porte d’embarquement ! Les liquides achetés dans le hall central ne passent pas en salle d’embarquement sauf sac STEB scellé. Des bornes d’eau dans la salle d’embarquement permettent de remplir une gourde vide juste avant de monter.',
    facilities: {
      'sin-w1': { name: 'Fontaine d’eau glacée et chaude', locationNear: 'Zone transit près de la porte B3', details: 'Offre eau glacée et eau chaude à 85 °C pour thé ou lait de bébé.' },
      'sin-w2': { name: 'Point d’eau en salle d’embarquement', locationNear: 'Salle d’embarquement porte B7', details: 'À l’intérieur de la salle sécurisée après les rayons X de porte.' },
      'sin-r1': { name: 'Toilettes de luxe Butterfly Garden', locationNear: 'Mezzanine centrale de transit', details: 'Salle de toilette complète, salles d’allaitement, bidets sans contact.' }
    }
  },
  'AMS-LOUNGE1': {
    name: 'Aéroport d’Amsterdam-Schiphol',
    terminalName: 'Salon des départs 1 (Halls Schengen B/C)',
    city: 'Amsterdam, Pays-Bas',
    liquidsStrategyTip: 'Schiphol utilise des scanners CT permettant de laisser les liquides dans les sacs, mais les limites de format s’appliquent hors UE. En zone sous douane, des fontaines d’eau potable néerlandaise sont près de chaque entrée des portes B et C.',
    facilities: {
      'ams-w1': { name: 'Borne d’eau Dopper', locationNear: 'Entrée du hall B', details: 'Eau potable fraîche avec bec dédié aux bouteilles réutilisables.' },
      'ams-w2': { name: 'Point d’eau central Salon 1', locationNear: 'Face à la porte C5', details: 'Distributeur d’eau filtrée sans contact.' },
      'ams-r1': { name: 'Toilettes du Salon Schiphol', locationNear: 'Entre les halls B et C', details: 'Accessibles en fauteuil roulant, tables à langer, sèche-mains silencieux.' }
    }
  },
  'SYD-T1': {
    name: 'Aéroport Kingsford Smith de Sydney',
    terminalName: 'Aérogare 1 (Hall international portes 10–34)',
    city: 'Sydney, Australie',
    liquidsStrategyTip: 'Les services frontaliers australiens appliquent la limite stricte de 100 ml sur les vols internationaux. Des bornes d’eau froide gratuites se trouvent juste après le contrôle des passeports et près de la porte 24.',
    facilities: {
      'syd-w1': { name: 'Station d’eau pure de Sydney', locationNear: 'Près de la porte 14', details: 'Distributeur d’eau filtrée froide pour départs internationaux.' },
      'syd-w2': { name: 'Fontaine de remplissage Hall Sud', locationNear: 'Face à la porte 30', details: 'Fontaine à remplissage rapide pour bouteilles.' },
      'syd-r1': { name: 'Toilettes départs Aérogare 1', locationNear: 'Mi-hall porte 20', details: 'Commodités familiales accessibles et salles pour parents.' }
    }
  },
  'ST-PANCRAS': {
    name: 'Gare internationale de Londres St Pancras',
    terminalName: 'Salon d’embarquement Eurostar (après sûreté et passeport)',
    city: 'Train grande vitesse Londres / Paris',
    liquidsStrategyTip: 'Contrairement aux avions, Eurostar autorise les liquides et boissons chaudes au contrôle ! La sûreté reste obligatoire. Dans le salon inférieur, un point d’eau gratuit est situé près du café.',
    facilities: {
      'stp-w1': { name: 'Point d’eau départs Eurostar', locationNear: 'Salon central près de Pret', details: 'Station gratuite de remplissage d’eau fraîche en attendant l’appel d’embarquement.' },
      'stp-w2': { name: 'Station d’eau accès aux quais', locationNear: 'Près de l’escalier roulant quais 7–8', details: 'Distributeur d’eau directe avec bec pour gourdes.' },
      'stp-r1': { name: 'Toilettes zone départs sécurisée', locationNear: 'Hall inférieur Ouest', details: 'Installations accessibles, tables à langer, cabines larges pour valises.' },
      'stp-p1': { name: 'Tables de travail ferroviaires', locationNear: 'Zone d’attente quai 5', details: 'Prises britanniques 3 broches et européennes 2 broches pour ordinateurs et téléphones.' }
    }
  },
  'GARE-DE-LYON': {
    name: 'Paris Gare de Lyon',
    terminalName: 'Halls 1 et 2 — Départs TGV InOui / Lyria',
    city: 'Paris, France',
    liquidsStrategyTip: 'Les billets sont balayés aux portillons d’accès aux quais 20 minutes avant le départ. Fontaines d’eau gratuites et toilettes modernes 2theloo sont situées dans le Hall 1 près des voies.',
    facilities: {
      'gdl-w1': { name: 'Fontaine Eau de Paris', locationNear: 'Hall 1 près de la Voie C', details: 'Eau filtrée municipale de Paris avec distributeur réfrigéré.' },
      'gdl-w2': { name: 'Borne d’eau Hall 2', locationNear: 'Portillons de billets Hall 2', details: 'Point de remplissage de bouteilles à bouton-poussoir.' },
      'gdl-r1': { name: 'Espace toilettes 2theloo', locationNear: 'Mezzanine Hall 1', details: 'Toilettes entretenues avec préposé, accès PMR, espace bébé.' }
    }
  },
  'TOKYO-STA': {
    name: 'Gare centrale de Tokyo',
    terminalName: 'Hall sécurisé Shinkansen Tokaido',
    city: 'Tokyo, Japon',
    liquidsStrategyTip: 'Les portillons Shinkansen exigent un billet IC ou QR valide. Dans la zone des trains à grande vitesse, des distributeurs d’eau purifiée et des toilettes japonaises Washlet impeccables bordent les escaliers des voies 14 à 19.',
    facilities: {
      'tyo-w1': { name: 'Distributeur d’eau purifiée Shinkansen', locationNear: 'Zone d’attente voies 15–16', details: 'Eau fraîche gratuite pour les voyageurs du train à grande vitesse.' },
      'tyo-r1': { name: 'Toilettes du hall Shinkansen', locationNear: 'Près de l’escalier voie 17', details: 'Toilettes Toto Washlet, berceau bébé, large accès fauteuil roulant.' },
      'tyo-f1': { name: 'Marché de boîtes bento Ekiben', locationNear: 'Hall d’attente central', details: 'Plus de 200 boîtes bento régionales japonaises et thé vert pour le trajet.' }
    }
  },
  'MOYNIHAN-NY': {
    name: 'Moynihan Train Hall de New York',
    terminalName: 'Hall Amtrak Acela et Empire Service',
    city: 'New York, É.-U.',
    liquidsStrategyTip: 'Amtrak n’impose aucune restriction sur les liquides à bord ! Sous la grande verrière du Moynihan Train Hall, des fontaines filtrées Elkay haut débit se trouvent près des escaliers des voies 7 à 12.',
    facilities: {
      'nyp-w1': { name: 'Borne d’eau Verrière Moynihan', locationNear: 'Près des escaliers voie 9', details: 'Distributeur rapide sans contact d’eau filtrée glacée avec compteur.' },
      'nyp-w2': { name: 'Station d’eau Hall Ouest', locationNear: 'Salon d’attente voie 13', details: 'Fontaine double et bec haut débit pour bouteilles de sport.' },
      'nyp-r1': { name: 'Toilettes du hall principal', locationNear: 'Mi-hall face au service Amtrak', details: 'Cabines accessibles ADA universelles, sans contact, salle d’allaitement.' },
      'nyp-p1': { name: 'Prises aux sièges détente Amtrak', locationNear: 'Salon réservé aux détenteurs de billets', details: 'Prises CA et ports USB dédiés à chaque siège.' }
    }
  },
  'PORT-MIAMI': {
    name: 'Terminal de croisières de PortMiami',
    terminalName: 'Terminal A (Crown of Miami — Hall des passerelles)',
    city: 'Miami, É.-U.',
    liquidsStrategyTip: 'La sûreté portuaire passe tous les bagages aux rayons X pour repérer alcool non autorisé ou appareils chauffants. Des distributeurs gratuits d’eau froide et de limonade attendent après la sûreté avant la passerelle.',
    facilities: {
      'mia-cw1': { name: 'Station d’hydratation d’embarquement', locationNear: 'Pré-embarquement passerelle 2A', details: 'Distributeur d’eau glacée filtrée en continu pour les croisiéristes.' },
      'mia-cw2': { name: 'Point d’eau salon arrière', locationNear: 'File passerelle 2C', details: 'Borne sans contact activée par capteur.' },
      'mia-cr1': { name: 'Toilettes du hall d’embarquement', locationNear: 'Hall principal Est', details: 'Grandes toilettes accessibles pensées pour les familles avec valises.' },
      'mia-cp1': { name: 'Pôle de recharge embarquement', locationNear: 'Zone sièges section 4', details: 'Bornes de recharge rapide USB-C multicâbles en attendant l’appel.' }
    }
  },
  'PORT-EVERGLADES': {
    name: 'Terminal de croisières Port Everglades',
    terminalName: 'Terminal 2 (Hall d’embarquement Ocean Medallion)',
    city: 'Fort Lauderdale, É.-U.',
    liquidsStrategyTip: 'Après le contrôle des bagages, le hall climatisé offre des bornes d’eau froide gratuites avant d’emprunter la passerelle vers le navire.',
    facilities: {
      'fll-cw1': { name: 'Oasis d’eau Ocean Medallion', locationNear: 'Entrée passerelle A', details: 'Distributeur d’eau froide avec bec pour gourdes réutilisables.' },
      'fll-cr1': { name: 'Toilettes du hall d’embarquement', locationNear: 'Centre du terminal', details: 'Cabines familiales entièrement accessibles ADA avec tables à langer.' }
    }
  },
  'SOUTHAMPTON-OCEAN': {
    name: 'Terminal Ocean du port de Southampton',
    terminalName: 'Ocean Terminal Poste 46 (Hall des départs)',
    city: 'Southampton, R.-U.',
    liquidsStrategyTip: 'Les contrôles de sûreté sont rigoureux. Une fois l’inspection des bagages terminée, des fontaines d’eau gratuites se trouvent près de la file des passerelles d’embarquement.',
    facilities: {
      'sou-cw1': { name: 'Point d’eau Ocean Terminal', locationNear: 'File porte d’embarquement 1', details: 'Distributeur d’eau froide filtrée à haut débit.' },
      'sou-cr1': { name: 'Bloc sanitaire Ocean Terminal', locationNear: 'Salle d’attente des passagers', details: 'Accès fauteuil roulant, table à langer, commodités assistées.' }
    }
  },
  'BARCELONA-PORT': {
    name: 'Terminal de croisières du port de Barcelone',
    terminalName: 'Moll Adossat Terminal E (Helix Cruise Center)',
    city: 'Barcelone, Espagne',
    liquidsStrategyTip: 'Les bagages de cabine passent aux rayons X. Dans le hall moderne Helix, des fontaines filtrées et toilettes familiales sont accessibles juste avant la passerelle du navire.',
    facilities: {
      'bcn-cw1': { name: 'Fontaine d’eau froide Helix', locationNear: 'File porte 1', details: 'Fontaine d’eau froide filtrée pour les croisiéristes.' },
      'bcn-cr1': { name: 'Bloc sanitaire Terminal E', locationNear: 'Centre du hall principal', details: 'Grandes toilettes accessibles avec table à langer.' }
    }
  },
  'VANCOUVER-PORT': {
    name: 'Terminal de croisières Canada Place de Vancouver',
    terminalName: 'Quai Canada Place (Terminal croisières Alaska)',
    city: 'Vancouver, Canada',
    liquidsStrategyTip: 'Le prédédouanement américain (US CBP) opère à Canada Place pour les croisières vers l’Alaska. Videz vos bouteilles avant la sûreté américaine. Des bornes d’eau fraîche de Colombie-Britannique attendent dans le hall d’embarquement.',
    facilities: {
      'yvr-cw1': { name: 'Station d’eau fraîche de C.-B.', locationNear: 'Entrée du poste Ouest', details: 'Distributeur d’eau potable pure et réfrigérée.' },
      'yvr-cr1': { name: 'Toilettes sécurisées Canada Place', locationNear: 'Centre du hall pré-embarquement', details: 'Pleine accessibilité en fauteuil roulant, espace bagages, salles familiales.' }
    }
  }
};

export function localizeTerminalHub(hub: TerminalHubData, lang: AppLang): TerminalHubData {
  if (lang !== 'fr-CA') return hub;

  const localizedCountry = COUNTRY_NAME_FR[hub.country] || (hub.country === 'International Destination' ? 'Destination internationale' : hub.country);
  const localizedGates = hub.gates.map(translateGateLabelFr);

  const curated = CURATED_TERMINAL_FR[hub.id];
  if (curated) {
    return {
      ...hub,
      name: curated.name || hub.name,
      terminalName: curated.terminalName,
      city: curated.city,
      country: localizedCountry,
      liquidsStrategyTip: curated.liquidsStrategyTip,
      gates: localizedGates,
      facilities: hub.facilities.map((f) => {
        const fFr = curated.facilities[f.id];
        return fFr
          ? { ...f, name: fFr.name, locationNear: fFr.locationNear, details: fFr.details }
          : f;
      })
    };
  }

  // Dynamic Airport Hub (`dyn-air-...`)
  if (hub.id.startsWith('dyn-air-')) {
    const code = hub.code;
    return {
      ...hub,
      terminalName: 'Hall international principal (Portes A1–B8)',
      city: hub.city.includes(', ')
        ? `${hub.city.split(', ')[0]}, ${localizedCountry}`
        : hub.city,
      country: localizedCountry,
      liquidsStrategyTip: `Le protocole TSA / OACI limite strictement les liquides en cabine à ≤ 100 ml (3,4 oz liq.). Passez le contrôle de sûreté avec votre gourde vide. Dès la sortie de la sûreté à ${code}, plusieurs bornes d’eau purifiée froide et toilettes familiales sont accessibles.`,
      gates: localizedGates,
      facilities: hub.facilities.map((f) => {
        if (f.id === `${code}-w1`) {
          return {
            ...f,
            name: `${code} · Borne rapide d’eau sous douane`,
            locationNear: 'Face à la porte A3',
            details: 'Distributeur sans contact d’eau filtrée froide avec compteur de bouteilles.'
          };
        }
        if (f.id === `${code}-w2`) {
          return {
            ...f,
            name: 'Fontaine d’hydratation du hall central',
            locationNear: 'Près de l’aire alimentaire porte B4',
            details: 'Distributeur d’eau fraîche ultra-pure pour bouteilles et gobelets.'
          };
        }
        if (f.id === `${code}-r1`) {
          return {
            ...f,
            name: 'Bloc sanitaire du hall central',
            locationNear: 'Mi-hall face à la porte A5',
            details: 'Toilettes familiales accessibles ADA, table à langer, robinets sans contact.'
          };
        }
        if (f.id === `${code}-p1`) {
          return {
            ...f,
            name: 'Prises électriques de recharge rapide',
            locationNear: 'Îlot de sièges porte A7',
            details: f.details
              .replace(/^Standard\s+/i, 'Prises ')
              .replace(/\s+and USB-C 45W charging ports\.$/i, ' et ports de recharge USB-C 45 W.')
          };
        }
        if (f.id === `${code}-f1`) {
          return {
            ...f,
            name: 'Marché et café après-sûreté',
            locationNear: 'Près de la porte B2',
            details: 'Boissons embouteillées, fruits frais, sandwichs artisanaux et collations.'
          };
        }
        return f;
      })
    };
  }

  // Dynamic Transit Hub (`dyn-trn-...`)
  if (hub.id.startsWith('dyn-trn-')) {
    const isRail = hub.hubMode === 'RAIL';
    const cityOnly = hub.city.split(',')[0].trim();
    return {
      ...hub,
      terminalName: isRail
        ? 'Hall des départs et quais d’embarquement'
        : 'Terminal d’embarquement et passerelles',
      city: hub.city.includes(', ') ? `${cityOnly}, ${localizedCountry}` : hub.city,
      country: localizedCountry,
      liquidsStrategyTip: isRail
        ? 'Les liquides et boissons sont permis aux portillons d’accès aux quais ! Des bornes gratuites d’eau fraîche et des toilettes accessibles jalonnent le hall principal des quais.'
        : 'La sûreté portuaire inspecte tous les bagages pour repérer alcool ou appareils électriques non autorisés. Des points d’eau froide et toilettes familiales se trouvent dans la salle d’attente avant la passerelle du navire.',
      gates: localizedGates,
      facilities: hub.facilities.map((f) => {
        if (f.id.endsWith('-w1')) {
          return {
            ...f,
            name: `${cityOnly} · Point d’eau du hall`,
            locationNear: isRail ? 'Près de l’accès quai 2' : 'Pré-embarquement passerelle 1',
            details: 'Distributeur gratuit d’eau filtrée pour bouteilles réutilisables.'
          };
        }
        if (f.id.endsWith('-w2')) {
          return {
            ...f,
            name: 'Fontaine de la salle d’attente départs',
            locationNear: isRail ? 'Escaliers roulants quai 4' : 'File passerelle 2',
            details: 'Fontaine d’eau froide avec bec haut débit pour gourdes.'
          };
        }
        if (f.id.endsWith('-r1')) {
          return {
            ...f,
            name: 'Toilettes du hall principal',
            locationNear: 'Centre de la salle d’attente',
            details: 'Accès fauteuil roulant, table à langer, cabines spacieuses pour bagages.'
          };
        }
        if (f.id.endsWith('-p1')) {
          return {
            ...f,
            name: 'Tables de travail et prises CA',
            locationNear: isRail ? 'Zone d’attente quai 3' : 'Salon principal de sièges',
            details: 'Prises électriques universelles et ports USB.'
          };
        }
        return f;
      })
    };
  }

  // Procedural fallback hub (`dyn-proc-...`)
  const isRail = hub.hubMode === 'RAIL';
  const isCruise = hub.hubMode === 'CRUISE';
  const titleCity = hub.city;
  return {
    ...hub,
    name: isRail
      ? `Gare centrale de ${titleCity}`
      : isCruise
      ? `Terminal de croisières de ${titleCity}`
      : `Aéroport international de ${titleCity}`,
    terminalName: isRail
      ? 'Hall ferroviaire principal (Voies 1–6)'
      : isCruise
      ? 'Terminal des passagers (Quais A–C)'
      : 'Aérogare 1 (Hall des portes 1–11)',
    country: localizedCountry,
    liquidsStrategyTip: isRail
      ? `L’embarquement à la gare centrale de ${titleCity} autorise les liquides à bord. Points de remplissage et toilettes se trouvent le long du hall des quais.`
      : isCruise
      ? `La sûreté portuaire de ${titleCity} inspecte les bagages à l’entrée du terminal. Des distributeurs d’eau gratuits jalonnent le couloir d’embarquement.`
      : 'Les normes TSA et internationales limitent les liquides en cabine à 100 ml / 3,4 oz liq. Gardez votre gourde vide au contrôle et remplissez-la gratuitement aux bornes d’eau en zone sous douane.',
    gates: localizedGates,
    facilities: hub.facilities.map((f) => {
      if (f.id.endsWith('-w1')) {
        return {
          ...f,
          name: `${titleCity} · Borne rapide d’eau potable`,
          locationNear: isRail ? 'Près de la voie 2' : isCruise ? 'Passerelle quai A' : 'Face à la porte 3',
          details: 'Distributeur d’eau filtrée froide sans contact avec compteur.'
        };
      }
      if (f.id.endsWith('-w2')) {
        return {
          ...f,
          name: 'Station d’hydratation du hall',
          locationNear: isRail ? 'Près de la voie 5' : isCruise ? 'Embarquement quai B' : 'Près de la porte 7',
          details: 'Fontaine d’eau gratuite avec bec pour gourdes de sport.'
        };
      }
      if (f.id.endsWith('-r1')) {
        return {
          ...f,
          name: `${titleCity} · Toilettes du terminal`,
          locationNear: 'Hall d’attente central',
          details: 'Toilettes universelles accessibles ADA, table à langer, robinets sans contact.'
        };
      }
      if (f.id.endsWith('-p1')) {
        return {
          ...f,
          name: 'Prises électriques pour poste de travail',
          locationNear: isRail ? 'Banc d’attente voie 3' : 'Salon d’attente central',
          details: 'Prises secteur CA haute vitesse et recharge USB-C.'
        };
      }
      return f;
    })
  };
}
