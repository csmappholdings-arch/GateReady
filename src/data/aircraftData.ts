import { AppLang } from '../i18n/config';
import { AIRCRAFT_ZH } from '../i18n/aircraftZh';

export interface AircraftSeatSpecs {
  economyPitch: string;
  economyWidth: string;
  premiumEconomyPitch?: string;
  premiumEconomyWidth?: string;
  businessFirstPitch: string;
  businessFirstWidth: string;
  seatLayout: string;
  variesByAirline: string;
}

export interface AircraftInfo {
  id: string;
  name: string;
  manufacturer: 'Boeing' | 'Airbus' | 'Embraer' | 'Bombardier' | 'ATR' | 'Other';
  category: 'Narrowbody (Single Aisle)' | 'Widebody (Twin Aisle)' | 'Regional Jet' | 'Turboprop';
  aliases: string[];
  seatSpecs: AircraftSeatSpecs;
  overheadBins: {
    fitRollaboard: 'YES_WHEELS_FIRST' | 'YES_SIDEWAYS' | 'NO_GATE_CHECK_VALET';
    standardCarryOnVerdict: string;
    fitDescription: string;
    gateCheckRisk: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL_GATE_CHECK';
    riskSummary: string;
    valetTagGuidance: string;
  };
  inSeatPower: {
    firstBusiness: string;
    premiumEconomy?: string;
    economy: string;
    usbPorts: string;
    socketCompatibility: string;
    maxWattage: string;
  };
  underSeatClearance: {
    dimensions: string;
    windowSeatNote: string;
    middleSeatNote: string;
    aisleSeatNote: string;
  };
  frequentFlyerTips: string[];
}

export const CABIN_INTEL_VERIFIED_STAMP = {
  en: 'Reference data verified December 2026',
  fr: 'Données de référence vérifiées en décembre 2026',
  zh: '参考数据已于 2026 年 12 月核查',
};

export const CABIN_SEAT_DISCLAIMER = {
  en: 'typical — varies by airline and configuration',
  fr: 'typique — varie selon la compagnie et la configuration',
  zh: '典型参考值 — 随执飞航司及具体客舱布局而异',
};

export const AIRCRAFT_DATABASE: AircraftInfo[] = [
  {
    id: 'b737',
    name: 'Boeing 737-800 / 900 / MAX (737 Series)',
    manufacturer: 'Boeing',
    category: 'Narrowbody (Single Aisle)',
    aliases: ['737', '737-800', '737-900', '738', '739', '737 MAX', '737-MAX 8', '737-MAX 9', 'B738', 'B739', 'B38M', 'B39M'],
    seatSpecs: {
      economyPitch: '29–32 in (74–81 cm)',
      economyWidth: '17.0–17.8 in (43–45 cm)',
      businessFirstPitch: '36–39 in (91–99 cm) domestic recliner',
      businessFirstWidth: '20.5–21.5 in (52–55 cm)',
      seatLayout: '3-3 Economy · 2-2 Domestic First / Business',
      variesByAirline: 'Full-service airlines (e.g., Air Canada, WestJet Standard, United, Delta) typically configure 30–32 in pitch; ULCCs (e.g., Ryanair, Flair, Sun Country) tighten Economy to 28–30 in with non-reclining slimline seats.'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Fits standard 21.5 × 15.5 × 9 in carry-on',
      fitDescription: 'On MAX and Sky Interior retrofits, bins fit up to 6 rollaboards on their side (wheels-first). Older standard 737 interiors require bags placed sideways, filling up quickly.',
      gateCheckRisk: 'MODERATE',
      riskSummary: 'Moderate risk on full flights. Passengers in boarding groups 4 through 6 frequently face gate checks if flying on older classic interiors.',
      valetTagGuidance: 'Bags gate-checked on mainline 737 flights are typically checked through to final destination baggage claim carousel (white tag), NOT returned at jet bridge.'
    },
    inSeatPower: {
      firstBusiness: 'Dedicated Universal 110V AC outlet (75W) + high-speed USB-A/C per seat.',
      premiumEconomy: 'Dedicated Universal 110V AC outlet + USB-A/C per seat.',
      economy: 'Shared Universal 110V AC sockets (typically 2 outlets per 3-seat cluster, located below seat cushion) + USB-A in IFE screen or seatback.',
      usbPorts: 'USB-A on most carriers; USB-C fast charging standard on 737 MAX 8/9 retrofits.',
      socketCompatibility: 'Universal airline socket: accepts US (2 & 3-prong), European Europlug (Type C), and UK (Type G) without external adapters.',
      maxWattage: '75W max per port. Charges laptops, tablets, and phones; will trip breaker if plugged into high-draw items (curling irons, hair dryers).'
    },
    underSeatClearance: {
      dimensions: 'Approx. 18" W x 14" D x 9" H (fits standard backpacks and totes).',
      windowSeatNote: 'May have a slight curved wall intrusion and an IFE entertainment equipment box taking up ~25% of legroom on older carriers.',
      middleSeatNote: 'Widest under-seat space with zero obstruction between seat legs.',
      aisleSeatNote: 'Aisle seat support pillar slightly restricts width; keep bulky backpacks centered.'
    },
    frequentFlyerTips: [
      'Board with Group 1-3 if carrying a hard-shell 22" spinner on non-MAX aircraft to secure overhead space.',
      'A green indicator LED near the 110V socket turns red if laptop power draw exceeds 75W; charge in sleep mode if tripping.',
      'Lithium power banks must remain in carry-on bag or under your seat. Never place power banks in checked luggage.'
    ]
  },
  {
    id: 'a320',
    name: 'Airbus A320 / A321 / A321neo',
    manufacturer: 'Airbus',
    category: 'Narrowbody (Single Aisle)',
    aliases: ['A320', 'A321', 'A321neo', 'A320neo', '320', '321', '32N', '32Q', 'A319'],
    seatSpecs: {
      economyPitch: '29–32 in (74–81 cm)',
      economyWidth: '17.5–18.2 in (44–46 cm)',
      businessFirstPitch: '36–40 in (91–102 cm) or lie-flat on transcon/long-range A321LR/XLR',
      businessFirstWidth: '20.5–21.5 in (52–55 cm)',
      seatLayout: '3-3 Economy · 2-2 Domestic First (1-1 lie-flat on A321 Mint/LR/XLR)',
      variesByAirline: 'Airbus single-aisle fuselages are ~7 inches wider than 737s, allowing wider ~18 in Economy seats on mainline carriers; ULCC high-density A320/A321 cabins (e.g., Frontier, Wizz Air) reduce pitch to 28–29 in.'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Fits standard 21.5 × 15.5 × 9 in carry-on',
      fitDescription: 'New Airspace XL bins fit 8 rollaboards per bin on their sides. Classic A320 bins fit bags flat or wheels-first with wheels pointing out.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Low risk on A321neo with Airspace XL bins; Moderate on older classic A320s with full passenger loads.',
      valetTagGuidance: 'Checked through to baggage claim if gate checked at boarding podium.'
    },
    inSeatPower: {
      firstBusiness: 'Dedicated Universal 110V AC outlet (75W-100W) + dedicated 60W USB-C + USB-A.',
      premiumEconomy: 'Dedicated Universal 110V AC outlet + USB-A/C.',
      economy: 'Shared Universal 110V AC (2 plugs per 3 seats) located between cushions + USB-A / USB-C at seatback.',
      usbPorts: 'Dual USB-A and USB-C available on newer A320neo / A321neo models.',
      socketCompatibility: 'Universal multi-socket accepts standard US, UK, and European plug pins natively.',
      maxWattage: '75W-100W. Supports MacBooks and PC laptops under ordinary load.'
    },
    underSeatClearance: {
      dimensions: 'Approx. 18.5" W x 14.5" D x 9.5" H (Airbus cabin is 7 inches wider than Boeing 737).',
      windowSeatNote: 'Unobstructed flat floor, excellent foot room.',
      middleSeatNote: 'Widest under-seat clearance in narrowbody class.',
      aisleSeatNote: 'Small seat-track rail on outer edge, but accommodates standard personal bags easily.'
    },
    frequentFlyerTips: [
      'The A320 family fuselage is slightly wider than the 737, making window and aisle seat under-seat stowage more comfortable.',
      'Look for the under-seat AC socket glowing green before plugging in your laptop block.'
    ]
  },
  {
    id: 'e175',
    name: 'Embraer 170 / 175 (E-Jets / Regional Connection)',
    manufacturer: 'Embraer',
    category: 'Regional Jet',
    aliases: ['E175', 'E170', 'E75', 'E70', 'ERJ-175', 'ERJ-170', 'Embraer 175', 'Embraer 170'],
    seatSpecs: {
      economyPitch: '30–32 in (76–81 cm)',
      economyWidth: '18.0–18.3 in (46 cm)',
      businessFirstPitch: '36–38 in (91–97 cm)',
      businessFirstWidth: '19.5–20.0 in (50–51 cm)',
      seatLayout: '2-2 Economy (no middle seats) · 1-2 First / Business',
      variesByAirline: '76-seat US/Canadian regional configurations (Air Canada Express, Delta Connection, American Eagle, United Express) keep wider 18 in Economy seats and 2-2 rows, though row alignment with windows and extra-legroom rows (34 in) varies by carrier.'
    },
    overheadBins: {
      fitRollaboard: 'NO_GATE_CHECK_VALET',
      standardCarryOnVerdict: 'Does not fit wheels-first — likely jetbridge valet gate check',
      fitDescription: 'Starboard side (right side / CD seats) bins fit smaller duffels and slim rollaboards. Port side (left side / AB seats) bins are shallow and fit only backpacks or jackets. Full-size 22" rollaboards DO NOT fit wheels-first.',
      gateCheckRisk: 'CRITICAL_GATE_CHECK',
      riskSummary: 'EXTREMELY HIGH / ALMOST CERTAIN GATE CHECK for standard 22" rollaboard suitcases. Most airlines mandate valet tagging.',
      valetTagGuidance: 'VALET CHECK (Pink Tag / Green Tag / Yellow Tag): You surrender your bag on the jetbridge right before stepping onto the aircraft, and retrieve it on the jetbridge immediately upon deplaning at your destination.'
    },
    inSeatPower: {
      firstBusiness: 'Dedicated Universal 110V AC outlet + USB-A port at every seat.',
      economy: 'Shared 110V AC (1 outlet per 2-seat row) or USB-A ports on newer airline retrofits; older regional carriers may have no in-seat power.',
      usbPorts: 'USB-A on modern regional retrofits.',
      socketCompatibility: 'Accepts US and EU plugs directly.',
      maxWattage: '60W max.'
    },
    underSeatClearance: {
      dimensions: 'Approx. 17" W x 13" D x 9" H. 2x2 seating means no middle seat!',
      windowSeatNote: 'Curved fuselage reduces outer foot space slightly; angled stowage required for thick backpacks.',
      middleSeatNote: 'No middle seats exist on this aircraft.',
      aisleSeatNote: 'Very clean under-seat storage with easy personal item retrieval during flight.'
    },
    frequentFlyerTips: [
      'CRITICAL: If gate-checking with a valet tag on the jetbridge, REMOVE your laptop, medication, portable power banks, and passport into your personal item before handing the suitcase to the ramp handler.',
      'Valet checked bags are placed in the cargo hold but returned at the aircraft door upon landing, so you do NOT wait at the baggage claim carousel.'
    ]
  },
  {
    id: 'crj',
    name: 'Bombardier CRJ-700 / CRJ-900',
    manufacturer: 'Bombardier',
    category: 'Regional Jet',
    aliases: ['CRJ', 'CRJ-700', 'CRJ-900', 'CR7', 'CR9', 'CRJ7', 'CRJ9', 'Canadair Regional Jet'],
    seatSpecs: {
      economyPitch: '30–31 in (76–79 cm)',
      economyWidth: '17.0–17.3 in (43–44 cm)',
      businessFirstPitch: '36–37 in (91–94 cm)',
      businessFirstWidth: '19.0–20.0 in (48–51 cm)',
      seatLayout: '2-2 Economy (no middle seats) · 1-2 First / Business',
      variesByAirline: 'Most CRJ-700/900 operators maintain 2-2 Economy with no middle seat; airlines that installed Atmos/upgraded cabins on select CRJ-900s alter under-seat box placement and legroom rows.'
    },
    overheadBins: {
      fitRollaboard: 'NO_GATE_CHECK_VALET',
      standardCarryOnVerdict: 'Does not fit overhead — mandatory valet gate check',
      fitDescription: 'Bins are very compact with curved ceilings. Only soft backpacks, gym duffels, and laptop bags fit inside overhead bins.',
      gateCheckRisk: 'CRITICAL_GATE_CHECK',
      riskSummary: '100% MANDATORY GATE VALET CHECK for all standard wheeled carry-on suitcases.',
      valetTagGuidance: 'Gate valet claim: Agent tags bag with pink or yellow claim slip. Drop off at aircraft boarding door, pick up on jetbridge upon arrival.'
    },
    inSeatPower: {
      firstBusiness: 'Universal 110V AC outlet at First Class seats.',
      economy: 'Limited: Many regional partner CRJs have NO electrical outlets or USB ports in Economy.',
      usbPorts: 'Available on select upgraded carrier configurations only.',
      socketCompatibility: 'US 2-pin and 3-pin standard.',
      maxWattage: '60W max where equipped.'
    },
    underSeatClearance: {
      dimensions: 'Approx. 16" W x 12" D x 8.5" H. Compact floor area.',
      windowSeatNote: 'Floor curvature and seat rail noticeably reduce outer foot room.',
      middleSeatNote: 'No middle seats exist (2x2 configuration).',
      aisleSeatNote: 'Best option for personal items.'
    },
    frequentFlyerTips: [
      'Pack a fully charged external power bank in your personal item, as regional CRJ economy flights rarely offer in-seat charging.',
      'Do not pack fragile items in carry-on bags being valet-checked; ramp handlers stack them quickly in regional cargo holds.'
    ]
  },
  {
    id: 'b787',
    name: 'Boeing 787 Dreamliner',
    manufacturer: 'Boeing',
    category: 'Widebody (Twin Aisle)',
    aliases: ['787', '787-8', '787-9', '787-10', '788', '789', '781', 'Dreamliner', 'B787', 'B788', 'B789'],
    seatSpecs: {
      economyPitch: '31–32 in (79–81 cm)',
      economyWidth: '17.0–17.5 in (43–44 cm)',
      premiumEconomyPitch: '38 in (97 cm)',
      premiumEconomyWidth: '18.5–19.5 in (47–50 cm)',
      businessFirstPitch: '74–78 in bed length (lie-flat pod)',
      businessFirstWidth: '20.5–22.0 in (52–56 cm)',
      seatLayout: '3-3-3 Economy (rarely 2-4-2) · 2-3-2 Premium Economy · 1-2-1 Business',
      variesByAirline: 'Almost all international carriers use 9-abreast (3-3-3) Economy (~17.2 in wide); ANA/JAL on selected long-haul layouts maintain wider 8-abreast (2-4-2) Economy (~18.6 in wide).'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Fits standard 21.5 × 15.5 × 9 in carry-on',
      fitDescription: 'Massive vaulted pivot bins fit multiple 22" to 24" rollaboards on their side with room to spare.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Extremely low risk. Overhead capacity is built to fit one rollaboard per passenger on typical configurations.',
      valetTagGuidance: 'Standard checked baggage only in rare overflow events.'
    },
    inSeatPower: {
      firstBusiness: 'Dual Universal 110V AC (100W) + 60W USB-C + USB-A + optional Qi wireless charging pad in console.',
      premiumEconomy: 'Dedicated Universal 110V AC outlet (75W) + dedicated USB-A/C per seat.',
      economy: 'Dedicated or 2-per-3 Universal 110V AC (75W) + powered USB port in seatback entertainment monitor.',
      usbPorts: 'High-output USB at every single seat.',
      socketCompatibility: 'Accepts US, UK, EU, Australian, and Japanese plugs directly.',
      maxWattage: '75W to 100W. Excellent for full laptop charging during long international journeys.'
    },
    underSeatClearance: {
      dimensions: 'Approx. 19" W x 15" D x 10" H.',
      windowSeatNote: 'Smooth sidewalls without curvature interference.',
      middleSeatNote: 'Spacious flat floor.',
      aisleSeatNote: 'Wide footwell.'
    },
    frequentFlyerTips: [
      'Universal sockets accept US, UK, and European 2-prong & 3-prong plugs, so you do NOT need an adapter in-flight.',
      'Higher cabin humidity (15-20%) and lower cabin altitude (6,000 ft) reduce dehydration; pack eye drops and empty water bottle to fill after security.'
    ]
  },
  {
    id: 'a350',
    name: 'Airbus A350-900 / A350-1000',
    manufacturer: 'Airbus',
    category: 'Widebody (Twin Aisle)',
    aliases: ['A350', 'A350-900', 'A350-1000', '359', '351', 'A359', 'A35K'],
    seatSpecs: {
      economyPitch: '31–33 in (79–84 cm)',
      economyWidth: '17.5–18.0 in (44–46 cm)',
      premiumEconomyPitch: '38–40 in (97–102 cm)',
      premiumEconomyWidth: '18.5–19.5 in (47–50 cm)',
      businessFirstPitch: '75–80 in bed length (lie-flat suite)',
      businessFirstWidth: '21.0–22.5 in (53–57 cm)',
      seatLayout: '3-3-3 Economy · 2-4-2 Premium Economy · 1-2-1 Business',
      variesByAirline: 'Standard 9-abreast (3-3-3) gives ~18 in seat width on full-service carriers (Delta, Air France, Lufthansa, Singapore Airlines); high-density charter/leisure airlines occasionally configure 10-abreast (3-4-3) with ~16.5 in width.'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Fits standard 21.5 × 15.5 × 9 in carry-on',
      fitDescription: 'Extra-deep pivot bins comfortably hold up to five 22" suitcases per bin module on their edges.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Very low risk of gate checking.',
      valetTagGuidance: 'Checked through to final destination carousel if tagged.'
    },
    inSeatPower: {
      firstBusiness: 'Dual 110V Universal AC + 60W USB-C fast charging + USB-A.',
      premiumEconomy: 'Dedicated Universal 110V AC + USB-C/A.',
      economy: 'Individual Universal 110V AC (or 2 per 3 seats) + powered USB in seatback.',
      usbPorts: 'USB-C and USB-A standard on almost all airline fleets.',
      socketCompatibility: 'Universal international socket (US/UK/EU/AU compatible).',
      maxWattage: '75W-100W.'
    },
    underSeatClearance: {
      dimensions: 'Approx. 19.5" W x 15" D x 10" H. Clean flat floor with hidden cabling.',
      windowSeatNote: 'Vertical sidewalls provide great lateral foot room.',
      middleSeatNote: 'Completely clear floor space.',
      aisleSeatNote: 'Unobstructed.'
    },
    frequentFlyerTips: [
      'Great for tech workers: USB-C power delivery ports can charge iPads and ultrabooks directly without needing your heavy AC brick.',
      'Universal in-flight outlets work with any laptop charger pin.'
    ]
  },
  {
    id: 'b777',
    name: 'Boeing 777-200ER / 777-300ER',
    manufacturer: 'Boeing',
    category: 'Widebody (Twin Aisle)',
    aliases: ['777', '777-300ER', '777-200', '77W', '772', '773', 'B77W', 'B772', 'B773'],
    seatSpecs: {
      economyPitch: '31–32 in (79–81 cm)',
      economyWidth: '17.0–18.0 in (43–46 cm)',
      premiumEconomyPitch: '38 in (97 cm)',
      premiumEconomyWidth: '18.5–19.5 in (47–50 cm)',
      businessFirstPitch: '75–78 in bed length (lie-flat suite)',
      businessFirstWidth: '20.5–22.0 in (52–56 cm)',
      seatLayout: '3-4-3 Economy (3-3-3 on select carriers) · 2-4-2 Premium Economy · 1-2-1 Business',
      variesByAirline: 'Most global 777 fleets retrofitted to 10-abreast (3-4-3) Economy (~17.0–17.2 in width), whereas older or legacy 9-abreast (3-3-3) layouts offer ~18.0–18.5 in seat width.'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Fits standard 21.5 × 15.5 × 9 in carry-on',
      fitDescription: 'Deep curved pivot bins fit standard roller suitcases wheels-first.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Low risk of gate check.',
      valetTagGuidance: 'Standard carousel claim.'
    },
    inSeatPower: {
      firstBusiness: 'Universal 110V AC (100W) + USB-A/C.',
      premiumEconomy: 'Universal 110V AC + USB-A.',
      economy: 'Universal 110V AC (shared or dedicated) + USB-A.',
      usbPorts: 'USB-A standard; USB-C on recently refurbished cabins.',
      socketCompatibility: 'Universal international sockets accept US, UK, and European plugs without adapters.',
      maxWattage: '75W.'
    },
    underSeatClearance: {
      dimensions: 'Approx. 18" W x 14" D x 9.5" H.',
      windowSeatNote: 'Standard legroom; older cabins may have small electronics box under seat.',
      middleSeatNote: 'Open footwell.',
      aisleSeatNote: 'Standard clearance.'
    },
    frequentFlyerTips: [
      'In economy, the AC power socket is usually down between your knees or under your seat cushion; look for the tiny status light.'
    ]
  },
  {
    id: 'a220',
    name: 'Airbus A220-100 / A220-300 (formerly Bombardier CSeries)',
    manufacturer: 'Airbus',
    category: 'Narrowbody (Single Aisle)',
    aliases: ['A220', 'A220-100', 'A220-300', '221', '223', 'BCS1', 'BCS3', 'CSeries'],
    seatSpecs: {
      economyPitch: '30–32 in (76–81 cm)',
      economyWidth: '18.5–19.0 in (47–48 cm)',
      businessFirstPitch: '36–37 in (91–94 cm)',
      businessFirstWidth: '20.5–21.0 in (52–53 cm)',
      seatLayout: '2-3 Economy (wider 19 in middle seat) · 2-2 Domestic Business / First',
      variesByAirline: 'Air Canada, Delta, Swiss, and Air France operate 2-3 Economy with Airbus’s widest narrowbody Economy seats (18.6–19.0 in); pitch varies by row between 30 in standard and 33–34 in preferred legroom.'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Fits standard 21.5 × 15.5 × 9 in carry-on',
      fitDescription: 'Largest overhead bins of any single-aisle aircraft; fits standard rollaboards on their side even on regional routes.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Very low risk. Outstanding luggage capacity for a 2x3 cabin.',
      valetTagGuidance: 'Checked to final destination if ever gate-tagged.'
    },
    inSeatPower: {
      firstBusiness: 'Universal 110V AC + USB-A/C at every seat.',
      economy: 'Universal 110V AC at every seat + USB-A/C ports.',
      usbPorts: 'USB-A and USB-C available.',
      socketCompatibility: 'Universal multi-socket.',
      maxWattage: '75W.'
    },
    underSeatClearance: {
      dimensions: 'Approx. 19" W x 14" D x 9.5" H. 2x3 seating with extra-wide middle seats.',
      windowSeatNote: 'Generous sidewall room with huge panoramic windows.',
      middleSeatNote: 'Extra-wide 19-inch seat with the most foot room.',
      aisleSeatNote: 'Unobstructed.'
    },
    frequentFlyerTips: [
      'Fan favorite for road warriors: large overhead bins and full in-seat power across both 2-seat and 3-seat sides.'
    ]
  },
  {
    id: 'a380',
    name: 'Airbus A380-800 (Double-Deck Superjumbo)',
    manufacturer: 'Airbus',
    category: 'Widebody (Twin Aisle)',
    aliases: ['A380', 'A380-800', '380', '388', 'A388', 'Superjumbo'],
    seatSpecs: {
      economyPitch: '31–33 in (79–84 cm)',
      economyWidth: '17.5–18.5 in (44–47 cm)',
      premiumEconomyPitch: '38–40 in (97–102 cm)',
      premiumEconomyWidth: '19.0–19.5 in (48–50 cm)',
      businessFirstPitch: '74–82 in lie-flat suites (Upper Deck)',
      businessFirstWidth: '21.0–23.5 in (53–60 cm)',
      seatLayout: 'Main Deck: 3-4-3 Economy · Upper Deck: 2-4-2 Economy (where fitted) & 1-2-1 Business / First',
      variesByAirline: 'Upper Deck Economy (offered on Emirates 2-class, Singapore Airlines, Lufthansa, British Airways, and Qantas) has a 2-4-2 twin-seat edge ideal for couples, whereas Main Deck is uniformly 3-4-3. Airlines such as Emirates and Etihad allocate the entire Upper Deck to Business/First on 3-class layouts.'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Fits standard 21.5 × 15.5 × 9 in carry-on (note Upper Deck side lockers)',
      fitDescription: 'Main Deck center and outer pivot bins are cavernous and accept standard 22 in rollaboards wheels-first with room to spare. Upper Deck overhead bins have a tighter fuselage curve along the windows, but window seats feature deep side stowage lockers under the window ledge.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Low risk of gate check on both Main Deck and Upper Deck across full-service widebody operators.',
      valetTagGuidance: 'Checked through to final destination carousel only on rare full-flight overflow.'
    },
    inSeatPower: {
      firstBusiness: 'Universal 110V AC (100W) + USB-A/C at every Upper Deck suite.',
      premiumEconomy: 'Dedicated Universal 110V AC (75W) + USB-A/C.',
      economy: 'Universal 110V AC (shared 2-per-3 on Main Deck, 1-per-2 on Upper Deck) + seatback USB-A port.',
      usbPorts: 'USB-A at every seatback; USB-C fast charging on recently refurbished Emirates, Qantas, and Lufthansa cabins.',
      socketCompatibility: 'Universal multi-region AC socket accepts US/Canadian, UK, and European plugs without an adapter.',
      maxWattage: '75W–100W depending on cabin retrofit.'
    },
    underSeatClearance: {
      dimensions: 'Main Deck approx. 18.5" W x 14.5" D x 9.5" H; Upper Deck window seats gain deep side-wall storage bins.',
      windowSeatNote: 'On the Upper Deck, a built-in side bin beneath the window holds backpacks, cameras, and coats—preserving full under-seat legroom.',
      middleSeatNote: 'Flat floor pan on Main Deck; spacious dual-legroom on Upper Deck 2-4-2 outer pairs.',
      aisleSeatNote: 'Unobstructed footwell with small aisle-side rail.'
    },
    frequentFlyerTips: [
      'Book Upper Deck Economy window seats (2-4-2 rows, where available) to get both the deep window-side stowage locker and only one neighbor.',
      'Upper Deck overhead center bins fit standard 22 in rollers easily; use the window-side bins for backpacks and jackets because outer upper-deck overhead bins are shallower.'
    ]
  },
  {
    id: 'e190',
    name: 'Embraer 190 / 195 / E190-E2 (E-Jets)',
    manufacturer: 'Embraer',
    category: 'Regional Jet',
    aliases: ['E190', 'E195', 'E190-E2', 'E195-E2', '190', '195', 'E90', 'E95', '290', '295', 'ERJ-190', 'E295'],
    seatSpecs: {
      economyPitch: '30–32 in (76–81 cm)',
      economyWidth: '18.0–18.3 in (46 cm)',
      businessFirstPitch: '36–38 in (91–97 cm)',
      businessFirstWidth: '19.5–20.5 in (50–52 cm)',
      seatLayout: '2-2 Economy (zero middle seats) · 1-2 or 2-2 Domestic Business',
      variesByAirline: 'Larger than the E175 with noticeably deeper overhead compartments on E195-E2 cabins (Porter Airlines offers 30–36 in pitch; Air France Hop, KLM Cityhopper, Lufthansa CityLine, JetBlue, and Breeze configure 2-2 Economy with ~18.2 in seats).'
    },
    overheadBins: {
      fitRollaboard: 'YES_SIDEWAYS',
      standardCarryOnVerdict: 'Fits standard 21.5 × 15.5 × 9 in carry-on sideways (fuller on E195-E2)',
      fitDescription: 'Unlike the E175 and CRJ where rollers must be valet gate-checked, the Embraer 190/195 fuselage is taller and accepts standard 21.5 × 15.5 × 9 in carry-ons placed sideways (wheels toward the aisle/window). Newer E195-E2 cabins feature significantly larger bins.',
      gateCheckRisk: 'MODERATE',
      riskSummary: 'Moderate gate-check risk on full legacy E190 flights for late boarding groups; low-to-moderate on newer E195-E2 bins (no automatic valet mandate like E175/CRJ).',
      valetTagGuidance: 'Unlike E175/CRJ valet tags, carry-ons gate-tagged on full E190/E195 flights are normally checked through to final baggage claim (white tag) unless the carrier operates a jet-bridge regional valet service.'
    },
    inSeatPower: {
      firstBusiness: 'Dedicated Universal 110V AC + USB-A/C per seat.',
      economy: 'Dedicated or shared 110V AC + USB-A/C on E195-E2 (Porter, KLM) and refurbished E190s; older European regional E190s may have USB-only or no outlets.',
      usbPorts: 'USB-A and USB-C standard on E195-E2; select legacy E190 cabins lack USB.',
      socketCompatibility: 'Universal AC sockets accept North American and European plugs on equipped aircraft.',
      maxWattage: '60W–75W where fitted.'
    },
    underSeatClearance: {
      dimensions: 'Approx. 17.5" W x 13.5" D x 9" H in a 2-2 cabin with zero middle seats.',
      windowSeatNote: 'Comfortable flat floor with slight outer fuselage taper.',
      middleSeatNote: 'No middle seats in 2-2 Economy.',
      aisleSeatNote: 'Open under-seat space for personal backpacks and camera bags.'
    },
    frequentFlyerTips: [
      'A big upgrade over the E175/CRJ: you can bring a standard 21.5 in rollaboard onboard on E190/E195/E195-E2 jets without mandatory valet gate-checking, just place it sideways on legacy E190 bins.',
      'Porter Airlines and KLM E195-E2 aircraft include noticeably deeper overhead bins and in-seat AC/USB power compared to older first-generation regional jets.'
    ]
  }
];

export const CABIN_INTEL_FAMILY_COUNT = AIRCRAFT_DATABASE.length;

export function findAircraftInfo(query: string): AircraftInfo | null {
  if (!query) return null;
  const q = query.trim().toLowerCase();
  
  // Exact or alias match
  const found = AIRCRAFT_DATABASE.find(a => 
    a.name.toLowerCase().includes(q) ||
    a.id.toLowerCase() === q ||
    a.aliases.some(alias => alias.toLowerCase() === q || q.includes(alias.toLowerCase()))
  );
  if (found) return found;

  // Fuzzy keyword matching
  if (q.includes('737') || q.includes('max')) return AIRCRAFT_DATABASE.find(a => a.id === 'b737') || null;
  if (q.includes('380') || q.includes('a380') || q.includes('388') || q.includes('superjumbo')) return AIRCRAFT_DATABASE.find(a => a.id === 'a380') || null;
  if (q.includes('320') || q.includes('321') || q.includes('a320') || q.includes('a321')) return AIRCRAFT_DATABASE.find(a => a.id === 'a320') || null;
  if (q.includes('190') || q.includes('195') || q.includes('e90') || q.includes('e95') || q.includes('e190') || q.includes('e195') || q.includes('290') || q.includes('295')) return AIRCRAFT_DATABASE.find(a => a.id === 'e190') || null;
  if (q.includes('175') || q.includes('170') || q.includes('embraer') || q.includes('erj')) return AIRCRAFT_DATABASE.find(a => a.id === 'e175') || null;
  if (q.includes('crj') || q.includes('bombardier') || q.includes('canadair')) return AIRCRAFT_DATABASE.find(a => a.id === 'crj') || null;
  if (q.includes('787') || q.includes('dreamliner')) return AIRCRAFT_DATABASE.find(a => a.id === 'b787') || null;
  if (q.includes('350') || q.includes('a350')) return AIRCRAFT_DATABASE.find(a => a.id === 'a350') || null;
  if (q.includes('777') || q.includes('triple seven')) return AIRCRAFT_DATABASE.find(a => a.id === 'b777') || null;
  if (q.includes('220') || q.includes('a220') || q.includes('cseries')) return AIRCRAFT_DATABASE.find(a => a.id === 'a220') || null;

  return null;
}

export function getAircraftCategoryFr(category: AircraftInfo['category'], lang: AppLang): string {
  if (lang === 'zh-Hans') {
    const mapZh: Record<AircraftInfo['category'], string> = {
      'Narrowbody (Single Aisle)': '窄体客机（单通道）',
      'Widebody (Twin Aisle)': '宽体客机（双通道）',
      'Regional Jet': '支线喷气客机',
      'Turboprop': '涡桨支线客机'
    };
    return mapZh[category] || category;
  }
  if (lang !== 'fr-CA') return category;
  const map: Record<AircraftInfo['category'], string> = {
    'Narrowbody (Single Aisle)': 'Monocouloir (allée centrale unique)',
    'Widebody (Twin Aisle)': 'Gros-porteur (double allée)',
    'Regional Jet': 'Jet régional',
    'Turboprop': 'Turbopropulseur'
  };
  return map[category] || category;
}

const AIRCRAFT_FR: Record<string, Omit<AircraftInfo, 'id' | 'name' | 'manufacturer' | 'category' | 'aliases'>> = {
  b737: {
    seatSpecs: {
      economyPitch: '29–32 po (74–81 cm)',
      economyWidth: '17,0–17,8 po (43–45 cm)',
      businessFirstPitch: '36–39 po (91–99 cm) inclinable domestique',
      businessFirstWidth: '20,5–21,5 po (52–55 cm)',
      seatLayout: '3-3 Économie · 2-2 Affaires / Première intérieure',
      variesByAirline: 'Les transporteurs traditionnels (ex. Air Canada, WestJet Standard, United, Delta) offrent typiquement un espacement de 30–32 po ; les ultra-bas coûts (ex. Ryanair, Flair) resserrent l’Économie à 28–30 po avec dossiers fixes.'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Entre dans le coffre (21,5 × 15,5 × 9 po)',
      fitDescription: 'Sur les cabines MAX et Sky Interior rénovées, les coffres accueillent jusqu’à 6 valises à roulettes sur le côté (roulettes en premier). Les anciennes cabines 737 exigent de placer les bagages à plat en travers et se remplissent vite.',
      gateCheckRisk: 'MODERATE',
      riskSummary: 'Risque modéré sur les vols complets. Les passagers des groupes d’embarquement 4 à 6 doivent souvent enregistrer leur bagage à la porte sur les appareils plus anciens.',
      valetTagGuidance: 'Les bagages enregistrés à la porte sur les vols 737 principaux sont généralement acheminés jusqu’au carrousel de destination finale (étiquette blanche), et NON rendus sur la passerelle.'
    },
    inSeatPower: {
      firstBusiness: 'Prise CA universelle 110 V dédiée (75 W) + ports USB-A/C haute vitesse à chaque siège.',
      premiumEconomy: 'Prise CA universelle 110 V dédiée + USB-A/C à chaque siège.',
      economy: 'Prises CA universelles 110 V partagées (généralement 2 prises par rangée de 3 sièges, sous le coussin) + USB-A sur l’écran ou le dossier.',
      usbPorts: 'USB-A chez la plupart des transporteurs ; recharge rapide USB-C de série sur les 737 MAX 8/9 rénovés.',
      socketCompatibility: 'Prise universelle de bord : accepte les fiches nord-américaines (2 et 3 broches), européennes (type C) et britanniques (type G) sans adaptateur externe.',
      maxWattage: '75 W max par port. Recharge ordinateurs portables, tablettes et téléphones ; le disjoncteur déclenche avec les appareils énergivores (fer à friser, séchoir).'
    },
    underSeatClearance: {
      dimensions: 'Env. 18 po L x 14 po P x 9 po H (convient aux sacs à dos et fourre-tout standards).',
      windowSeatNote: 'La paroi courbée et le boîtier de divertissement sous le siège réduisent parfois l’espace pour les jambes d’environ 25 % sur les appareils plus anciens.',
      middleSeatNote: 'Espace sous le siège le plus large, sans obstruction entre les montants.',
      aisleSeatNote: 'Le montant du siège côté allée rétrécit légèrement la largeur ; gardez les sacs encombrants bien centrés.'
    },
    frequentFlyerTips: [
      'Embarquez dans les groupes 1 à 3 si vous voyagez avec une valise rigide de 22 po sur un appareil non-MAX afin de garantir de l’espace en coffre.',
      'Le témoin lumineux vert près de la prise 110 V passe au rouge si l’ordinateur tire plus de 75 W ; rechargez-le en mode veille si cela coupe.',
      'Les batteries externes au lithium doivent rester en bagage de cabine ou sous le siège — ne les placez jamais en soute.'
    ]
  },
  a320: {
    seatSpecs: {
      economyPitch: '29–32 po (74–81 cm)',
      economyWidth: '17,5–18,2 po (44–46 cm)',
      businessFirstPitch: '36–40 po (91–102 cm) ou lit plat sur A321LR/XLR',
      businessFirstWidth: '20,5–21,5 po (52–55 cm)',
      seatLayout: '3-3 Économie · 2-2 Affaires intérieure (1-1 lit plat sur A321LR/XLR)',
      variesByAirline: 'Le fuselage Airbus monocouloir est plus large d’env. 7 po que celui du 737, offrant des sièges Économie d’env. 18 po chez les compagnies principales ; les cabines haute densité ultra-bas coûts (Frontier, Wizz Air) descendent à 28–29 po.'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Entre dans le coffre (21,5 × 15,5 × 9 po)',
      fitDescription: 'Les nouveaux coffres Airspace XL accueillent 8 valises à roulettes sur le côté par compartiment. Les anciens coffres A320 reçoivent les valises à plat ou roulettes vers l’extérieur.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Risque faible sur les A321neo équipés de coffres Airspace XL ; modéré sur les anciens A320 classiques lorsque le vol est complet.',
      valetTagGuidance: 'Acheminé au carrousel des bagages à destination s’il est étiqueté à la porte d’embarquement.'
    },
    inSeatPower: {
      firstBusiness: 'Prise CA universelle 110 V dédiée (75 W–100 W) + port USB-C 60 W dédié + USB-A.',
      premiumEconomy: 'Prise CA universelle 110 V dédiée + USB-A/C.',
      economy: 'Prises CA universelles 110 V partagées (2 prises pour 3 sièges) entre les coussins + USB-A / USB-C au dossier.',
      usbPorts: 'Doubles ports USB-A et USB-C offerts sur les A320neo / A321neo plus récents.',
      socketCompatibility: 'Prise multiple universelle acceptant directement les fiches nord-américaines, britanniques et européennes.',
      maxWattage: '75 W–100 W. Alimente MacBook et portables PC en usage normal.'
    },
    underSeatClearance: {
      dimensions: 'Env. 18,5 po L x 14,5 po P x 9,5 po H (la cabine Airbus est plus large de 7 pouces que celle du Boeing 737).',
      windowSeatNote: 'Plancher plat et dégagé, excellent espace pour les pieds.',
      middleSeatNote: 'Le plus grand dégagement sous le siège de la catégorie monocouloir.',
      aisleSeatNote: 'Petit rail de siège sur le bord extérieur, mais les sacs personnels standards s’y glissent facilement.'
    },
    frequentFlyerTips: [
      'Le fuselage de la famille A320 étant plus large que celui du 737, le rangement sous les sièges hublot et allée est plus confortable.',
      'Vérifiez que le voyant de la prise CA sous le siège est allumé en vert avant d’y brancher votre bloc d’alimentation.'
    ]
  },
  e175: {
    seatSpecs: {
      economyPitch: '30–32 po (76–81 cm)',
      economyWidth: '18,0–18,3 po (46 cm)',
      businessFirstPitch: '36–38 po (91–97 cm)',
      businessFirstWidth: '19,5–20,0 po (50–51 cm)',
      seatLayout: '2-2 Économie (aucun siège du milieu) · 1-2 Affaires / Première',
      variesByAirline: 'Les aménagements régionaux nord-américains à 76 places (Air Canada Express, Delta Connection, American Eagle, United Express) conservent une largeur généreuse de 18 po en 2-2, mais l’alignement des hublots et les rangées à dégagement accru (34 po) varient.'
    },
    overheadBins: {
      fitRollaboard: 'NO_GATE_CHECK_VALET',
      standardCarryOnVerdict: 'N’entre pas roulettes en premier — mise en soute valet probable',
      fitDescription: 'Les coffres côté tribord (droite / sièges CD) acceptent les petits sacs polochons et valises minces. Les coffres bâbord (gauche / sièges AB) sont peu profonds et ne conviennent qu’aux sacs à dos ou manteaux. Les valises à roulettes de 22 po N’ENTRENT PAS roulettes en premier.',
      gateCheckRisk: 'CRITICAL_GATE_CHECK',
      riskSummary: 'RISQUE TRÈS ÉLEVÉ / ENREGISTREMENT À LA PORTE QUASI SYSTÉMATIQUE pour les valises à roulettes standards de 22 po. La plupart des compagnies appliquent l’étiquetage valet.',
      valetTagGuidance: 'ENREGISTREMENT VALET (étiquette rose / verte / jaune) : vous déposez votre valise sur la passerelle juste avant de monter à bord et vous la récupérez immédiatement sur la passerelle à la sortie de l’avion.'
    },
    inSeatPower: {
      firstBusiness: 'Prise CA universelle 110 V dédiée + port USB-A à chaque siège.',
      economy: 'Prise CA 110 V partagée (1 prise par rangée de 2 sièges) ou ports USB-A sur les cabines rénovées ; les plus anciens appareils régionaux n’ont parfois aucune prise.',
      usbPorts: 'USB-A sur les aménagements régionaux modernes.',
      socketCompatibility: 'Accepte directement les fiches nord-américaines et européennes.',
      maxWattage: '60 W max.'
    },
    underSeatClearance: {
      dimensions: 'Env. 17 po L x 13 po P x 9 po H. Configuration 2x2 sans siège du milieu !',
      windowSeatNote: 'La courbure du fuselage réduit légèrement l’espace extérieur ; placez les sacs à dos épais en angle.',
      middleSeatNote: 'Il n’y a aucun siège du milieu sur cet appareil.',
      aisleSeatNote: 'Espace sous le siège très dégagé et accès facile au sac pendant le vol.'
    },
    frequentFlyerTips: [
      'IMPORTANT : si vous confiez votre valise en mode valet à la passerelle, RETIREZ votre ordinateur portable, vos médicaments, vos batteries externes et votre passeport dans votre article personnel avant de la remettre au bagagiste.',
      'Les bagages valet sont chargés en soute puis remis à la porte de l’avion à l’atterrissage — vous n’aurez donc PAS à attendre au carrousel.'
    ]
  },
  crj: {
    seatSpecs: {
      economyPitch: '30–31 po (76–79 cm)',
      economyWidth: '17,0–17,3 po (43–44 cm)',
      businessFirstPitch: '36–37 po (91–94 cm)',
      businessFirstWidth: '19,0–20,0 po (48–51 cm)',
      seatLayout: '2-2 Économie (aucun siège du milieu) · 1-2 Affaires / Première',
      variesByAirline: 'La majorité des CRJ-700/900 utilisent une configuration 2-2 sans siège central ; les transporteurs dotés de cabines rénovées (Atmosphère/modernisées) modifient l’emplacement des boîtiers sous le siège.'
    },
    overheadBins: {
      fitRollaboard: 'NO_GATE_CHECK_VALET',
      standardCarryOnVerdict: 'N’entre pas en coffre — enregistrement valet obligatoire',
      fitDescription: 'Coffres très compacts au plafond courbé. Seuls les sacs à dos souples, sacs de sport et sacoches d’ordinateur entrent dans les coffres supérieurs.',
      gateCheckRisk: 'CRITICAL_GATE_CHECK',
      riskSummary: 'ENREGISTREMENT VALET À LA PORTE OBLIGATOIRE à 100 % pour toutes les valises de cabine à roulettes standards.',
      valetTagGuidance: 'Récupération valet à la porte : l’agent fixe un coupon rose ou jaune. Déposez la valise à la porte de l’avion et récupérez-la sur la passerelle à l’arrivée.'
    },
    inSeatPower: {
      firstBusiness: 'Prise CA universelle 110 V aux sièges de Première Classe.',
      economy: 'Limité : beaucoup de CRJ régionaux n’offrent AUCUNE prise électrique ni port USB en classe Économie.',
      usbPorts: 'Offert sur certaines configurations rénovées seulement.',
      socketCompatibility: 'Standard nord-américain à 2 et 3 broches.',
      maxWattage: '60 W max lorsque équipé.'
    },
    underSeatClearance: {
      dimensions: 'Env. 16 po L x 12 po P x 8,5 po H. Espace au plancher compact.',
      windowSeatNote: 'La courbure du plancher et le rail du siège réduisent nettement l’espace latéral pour les pieds.',
      middleSeatNote: 'Aucun siège du milieu (configuration 2x2).',
      aisleSeatNote: 'Meilleur emplacement pour glisser un article personnel.'
    },
    frequentFlyerTips: [
      'Glissez une batterie externe bien chargée dans votre article personnel : les vols régionaux CRJ en Économie disposent rarement de prises électriques.',
      'Ne laissez aucun objet fragile dans un bagage de cabine remis en valet : ils sont empilés rapidement dans la soute régionale.'
    ]
  },
  b787: {
    seatSpecs: {
      economyPitch: '31–32 po (79–81 cm)',
      economyWidth: '17,0–17,5 po (43–44 cm)',
      premiumEconomyPitch: '38 po (97 cm)',
      premiumEconomyWidth: '18,5–19,5 po (47–50 cm)',
      businessFirstPitch: '74–78 po en position lit plat',
      businessFirstWidth: '20,5–22,0 po (52–56 cm)',
      seatLayout: '3-3-3 Économie (rarement 2-4-2) · 2-3-2 Économie Privilège · 1-2-1 Affaires',
      variesByAirline: 'La quasi-totalité des compagnies internationales adopte le 9 de front (3-3-3, ~17,2 po de largeur) ; ANA et JAL conservent encore sur certaines lignes long-courriers un aménagement 8 de front (2-4-2, ~18,6 po).'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Entre dans le coffre (21,5 × 15,5 × 9 po)',
      fitDescription: 'Immenses coffres pivotants voûtés pouvant contenir plusieurs valises à roulettes de 22 à 24 po sur le côté avec de la marge.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Risque extrêmement faible. La capacité des coffres est dimensionnée pour une valise à roulettes par passager sur la plupart des cabines.',
      valetTagGuidance: 'Enregistrement standard au carrousel uniquement en cas exceptionnel de débordement.'
    },
    inSeatPower: {
      firstBusiness: 'Double prise CA universelle 110 V (100 W) + USB-C 60 W + USB-A + recharge sans fil Qi en option dans la console.',
      premiumEconomy: 'Prise CA universelle 110 V dédiée (75 W) + ports USB-A/C dédiés à chaque siège.',
      economy: 'Prise CA universelle 110 V dédiée ou 2 pour 3 sièges (75 W) + port USB alimenté sur l’écran du dossier.',
      usbPorts: 'Port USB haute puissance à chaque siège.',
      socketCompatibility: 'Accepte directement les fiches nord-américaines, britanniques, européennes, australiennes et japonaises.',
      maxWattage: '75 W à 100 W. Parfait pour recharger pleinement un ordinateur portable sur les longs courriers internationaux.'
    },
    underSeatClearance: {
      dimensions: 'Env. 19 po L x 15 po P x 10 po H.',
      windowSeatNote: 'Parois lisses sans courbure gênante.',
      middleSeatNote: 'Plancher plat et spacieux.',
      aisleSeatNote: 'Large espace pour les pieds.'
    },
    frequentFlyerTips: [
      'Les prises universelles acceptent les fiches à 2 et 3 broches américaines, britanniques et européennes : vous n’avez PAS besoin d’adaptateur en vol.',
      'L’humidité cabine plus élevée (15–20 %) et l’altitude cabine plus basse (6 000 pi) réduisent la déshydratation ; gardez des gouttes ophtalmiques et une gourde vide à remplir après la sûreté.'
    ]
  },
  a350: {
    seatSpecs: {
      economyPitch: '31–33 po (79–84 cm)',
      economyWidth: '17,5–18,0 po (44–46 cm)',
      premiumEconomyPitch: '38–40 po (97–102 cm)',
      premiumEconomyWidth: '18,5–19,5 po (47–50 cm)',
      businessFirstPitch: '75–80 po en position lit plat',
      businessFirstWidth: '21,0–22,5 po (53–57 cm)',
      seatLayout: '3-3-3 Économie · 2-4-2 Économie Privilège · 1-2-1 Affaires',
      variesByAirline: 'La configuration standard à 9 de front (3-3-3) offre ~18 po de largeur chez les transporteurs réguliers (Delta, Air France, Lufthansa, Singapore Airlines) ; certains transporteurs loisirs densifient en 3-4-3 (~16,5 po).'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Entre dans le coffre (21,5 × 15,5 × 9 po)',
      fitDescription: 'Coffres pivotants extra-profonds accueillant aisément jusqu’à cinq valises de 22 po sur le côté par module.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Très faible risque de mise en soute à la porte.',
      valetTagGuidance: 'Acheminé au carrousel final s’il doit être étiqueté.'
    },
    inSeatPower: {
      firstBusiness: 'Double prise CA universelle 110 V + recharge rapide USB-C 60 W + USB-A.',
      premiumEconomy: 'Prise CA universelle 110 V dédiée + USB-C/A.',
      economy: 'Prise CA universelle 110 V individuelle (ou 2 pour 3 sièges) + port USB alimenté au dossier.',
      usbPorts: 'USB-C et USB-A standards sur la quasi-totalité des flottes.',
      socketCompatibility: 'Prise internationale universelle (compatible Amérique du Nord / R.-U. / UE / Australie).',
      maxWattage: '75 W–100 W.'
    },
    underSeatClearance: {
      dimensions: 'Env. 19,5 po L x 15 po P x 10 po H. Plancher plat et dégagé sans câblage apparent.',
      windowSeatNote: 'Parois verticales offrant un excellent dégagement latéral pour les pieds.',
      middleSeatNote: 'Espace au sol entièrement libre.',
      aisleSeatNote: 'Totalement dégagé.'
    },
    frequentFlyerTips: [
      'Idéal pour travailler en vol : les ports USB-C Power Delivery rechargent directement tablettes et ultraportables sans sortir votre gros bloc secteur.',
      'Les prises universelles de bord fonctionnent avec n’importe quelle fiche de chargeur d’ordinateur.'
    ]
  },
  b777: {
    seatSpecs: {
      economyPitch: '31–32 po (79–81 cm)',
      economyWidth: '17,0–18,0 po (43–46 cm)',
      premiumEconomyPitch: '38 po (97 cm)',
      premiumEconomyWidth: '18,5–19,5 po (47–50 cm)',
      businessFirstPitch: '75–78 po en position lit plat',
      businessFirstWidth: '20,5–22,0 po (52–56 cm)',
      seatLayout: '3-4-3 Économie (3-3-3 chez certains) · 2-4-2 Économie Privilège · 1-2-1 Affaires',
      variesByAirline: 'La plupart des flottes 777 réaménagées comptent 10 sièges de front (3-4-3, ~17,0–17,2 po), tandis que les configurations d’origine à 9 de front (3-3-3) offrent ~18,0–18,5 po.'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Entre dans le coffre (21,5 × 15,5 × 9 po)',
      fitDescription: 'Coffres pivotants profonds et courbés acceptant les valises à roulettes standards roulettes en premier.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Faible risque d’enregistrement à la porte.',
      valetTagGuidance: 'Récupération standard au carrousel.'
    },
    inSeatPower: {
      firstBusiness: 'Prise CA universelle 110 V (100 W) + USB-A/C.',
      premiumEconomy: 'Prise CA universelle 110 V + USB-A.',
      economy: 'Prise CA universelle 110 V (partagée ou dédiée) + USB-A.',
      usbPorts: 'USB-A standard ; USB-C sur les cabines récemment réaménagées.',
      socketCompatibility: 'Prises internationales universelles acceptant fiches nord-américaines, britanniques et européennes sans adaptateur.',
      maxWattage: '75 W.'
    },
    underSeatClearance: {
      dimensions: 'Env. 18 po L x 14 po P x 9,5 po H.',
      windowSeatNote: 'Espace jambes standard ; les anciennes cabines peuvent comporter un petit boîtier électronique sous le siège.',
      middleSeatNote: 'Espace ouvert pour les pieds.',
      aisleSeatNote: 'Dégagement standard.'
    },
    frequentFlyerTips: [
      'En Économie, la prise CA se trouve souvent entre les genoux ou sous l’assise du siège ; repérez le petit voyant lumineux.'
    ]
  },
  a220: {
    seatSpecs: {
      economyPitch: '30–32 po (76–81 cm)',
      economyWidth: '18,5–19,0 po (47–48 cm)',
      businessFirstPitch: '36–37 po (91–94 cm)',
      businessFirstWidth: '20,5–21,0 po (52–53 cm)',
      seatLayout: '2-3 Économie (siège central élargi de 19 po) · 2-2 Affaires intérieure',
      variesByAirline: 'Air Canada, Delta, Swiss et Air France exploitent le format 2-3 avec les plus larges sièges Économie de la catégorie monocouloir (18,6–19,0 po) ; l’espacement varie selon la rangée (30 po standard, 33–34 po préférentiel).'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Entre dans le coffre (21,5 × 15,5 × 9 po)',
      fitDescription: 'Les plus grands coffres supérieurs de tous les avions monocouloirs ; accueillent les valises à roulettes standards sur le côté même sur les liaisons régionales.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Très faible risque. Capacité de bagages remarquable pour une cabine 2x3.',
      valetTagGuidance: 'Acheminé à destination finale s’il devait être étiqueté à la porte.'
    },
    inSeatPower: {
      firstBusiness: 'Prise CA universelle 110 V + USB-A/C à chaque siège.',
      economy: 'Prise CA universelle 110 V à chaque siège + ports USB-A/C.',
      usbPorts: 'Ports USB-A et USB-C disponibles.',
      socketCompatibility: 'Prise multiple universelle.',
      maxWattage: '75 W.'
    },
    underSeatClearance: {
      dimensions: 'Env. 19 po L x 14 po P x 9,5 po H. Disposition 2x3 avec siège du milieu élargi.',
      windowSeatNote: 'Bel espace latéral avec de très grands hublots panoramiques.',
      middleSeatNote: 'Siège extra-large de 19 pouces offrant le meilleur espace pour les pieds.',
      aisleSeatNote: 'Totalement dégagé.'
    },
    frequentFlyerTips: [
      'Chouchou des grands voyageurs : immenses coffres supérieurs et alimentation complète à chaque siège des deux côtés (2 et 3 places).'
    ]
  },
  a380: {
    seatSpecs: {
      economyPitch: '31–33 po (79–84 cm)',
      economyWidth: '17,5–18,5 po (44–47 cm)',
      premiumEconomyPitch: '38–40 po (97–102 cm)',
      premiumEconomyWidth: '19,0–19,5 po (48–50 cm)',
      businessFirstPitch: '74–82 po en suites lit plat (pont supérieur)',
      businessFirstWidth: '21,0–23,5 po (53–60 cm)',
      seatLayout: 'Pont principal : 3-4-3 Économie · Pont supérieur : 2-4-2 Économie (selon l’appareil) et 1-2-1 Affaires / Première',
      variesByAirline: 'La classe Économie au pont supérieur (Emirates 2 classes, Singapore Airlines, Lufthansa, British Airways, Qantas) offre des rangées latérales à 2 sièges (2-4-2) très appréciées des couples, tandis que le pont principal est en 3-4-3. Sur certains appareils 3 classes (Emirates, Etihad), tout le pont supérieur est réservé aux classes Affaires et Première.'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: 'Entre dans le coffre (21,5 × 15,5 × 9 po ; coffres latéraux au pont supérieur)',
      fitDescription: 'Au pont principal, les coffres centraux et latéraux sont très profonds et reçoivent aisément les valises de 22 po roulettes en premier. Au pont supérieur, les coffres au-dessus des hublots sont légèrement plus courbés, mais les sièges côté fenêtre possèdent de profonds caissons de rangement latéraux sous le hublot.',
      gateCheckRisk: 'LOW',
      riskSummary: 'Faible risque de mise en soute à la porte tant sur le pont principal que sur le pont supérieur.',
      valetTagGuidance: 'Enregistrement standard au carrousel final uniquement en cas exceptionnel de vol complet.'
    },
    inSeatPower: {
      firstBusiness: 'Prise CA universelle 110 V (100 W) + USB-A/C à chaque suite du pont supérieur.',
      premiumEconomy: 'Prise CA universelle 110 V dédiée (75 W) + USB-A/C.',
      economy: 'Prise CA universelle 110 V (2 pour 3 sièges au pont principal, 1 pour 2 au pont supérieur) + port USB-A au dossier.',
      usbPorts: 'Port USB-A à chaque dossier ; recharge rapide USB-C sur les cabines récemment rénovées (Emirates, Qantas, Lufthansa).',
      socketCompatibility: 'Prise internationale universelle acceptant fiches nord-américaines, britanniques et européennes sans adaptateur.',
      maxWattage: '75 W–100 W selon le réaménagement de la cabine.'
    },
    underSeatClearance: {
      dimensions: 'Pont principal env. 18,5 po L x 14,5 po P x 9,5 po H ; les sièges hublot du pont supérieur bénéficient en plus de caissons latéraux.',
      windowSeatNote: 'Au pont supérieur, le coffre latéral intégré sous le hublot accueille sac à dos, appareil photo et manteau tout en libérant l’espace pour les jambes.',
      middleSeatNote: 'Plancher plat au pont principal ; espace généreux sur les paires latérales 2-4-2 du pont supérieur.',
      aisleSeatNote: 'Espace pour les pieds dégagé avec petit rail côté allée.'
    },
    frequentFlyerTips: [
      'Réservez un siège hublot en Économie au pont supérieur (2-4-2 lorsqu’offert) pour profiter du profond caisson de rangement sous la fenêtre et n’avoir qu’un seul voisin.',
      'Au pont supérieur, les coffres centraux acceptent facilement les valises de 22 po ; utilisez les caissons latéraux sous hublot pour votre sac à dos.'
    ]
  },
  e190: {
    seatSpecs: {
      economyPitch: '30–32 po (76–81 cm)',
      economyWidth: '18,0–18,3 po (46 cm)',
      businessFirstPitch: '36–38 po (91–97 cm)',
      businessFirstWidth: '19,5–20,5 po (50–52 cm)',
      seatLayout: '2-2 Économie (aucun siège du milieu) · 1-2 ou 2-2 Affaires intérieure',
      variesByAirline: 'Plus spacieux que le E175 avec des coffres supérieurs nettement plus profonds sur les cabines E195-E2 (Porter offre 30–36 po d’espacement ; Air France Hop, KLM Cityhopper, Lufthansa CityLine, JetBlue et Breeze proposent le format 2-2 d’env. 18,2 po).'
    },
    overheadBins: {
      fitRollaboard: 'YES_SIDEWAYS',
      standardCarryOnVerdict: 'Entre de côté dans le coffre (21,5 × 15,5 × 9 po ; plus grand sur E195-E2)',
      fitDescription: 'Contrairement aux E175 et CRJ qui imposent l’étiquetage valet, le fuselage des Embraer 190/195 est plus haut et accepte les valises standards 21,5 × 15,5 × 9 po placées de côté. Les nouveaux appareils E195-E2 disposent de coffres nettement plus vastes.',
      gateCheckRisk: 'MODERATE',
      riskSummary: 'Risque modéré sur les anciens E190 complets pour les derniers groupes d’embarquement ; risque faible à modéré sur les E195-E2 (aucune mise en soute valet systématique comme sur E175/CRJ).',
      valetTagGuidance: 'Contrairement au service valet des E175/CRJ, les valises étiquetées à la porte sur E190/E195 sont généralement acheminées jusqu’au carrousel final (étiquette blanche), sauf procédure régionale sur passerelle.'
    },
    inSeatPower: {
      firstBusiness: 'Prise CA universelle 110 V dédiée + USB-A/C à chaque siège.',
      economy: 'Prise CA 110 V dédiée ou partagée + USB-A/C sur les E195-E2 (Porter, KLM) et E190 rénovés ; certains anciens E190 régionaux européens n’ont que des ports USB ou aucune prise.',
      usbPorts: 'Ports USB-A et USB-C de série sur E195-E2 ; variables sur les premiers E190.',
      socketCompatibility: 'Prises universelles acceptant fiches nord-américaines et européennes sur les appareils équipés.',
      maxWattage: '60 W–75 W lorsque équipé.'
    },
    underSeatClearance: {
      dimensions: 'Env. 17,5 po L x 13,5 po P x 9 po H en cabine 2-2 sans siège central.',
      windowSeatNote: 'Plancher plat confortable avec légère courbure extérieure du fuselage.',
      middleSeatNote: 'Aucun siège du milieu en classe Économie 2-2.',
      aisleSeatNote: 'Espace dégagé sous le siège pour sacs à dos et sacoches.'
    },
    frequentFlyerTips: [
      'Gros avantage par rapport aux E175/CRJ : une valise de cabine standard de 21,5 po entre en cabine sur E190/E195/E195-E2 sans mise en soute valet obligatoire ; placez-la simplement de côté sur les anciens E190.',
      'Les E195-E2 de Porter Airlines et de KLM offrent des coffres supérieurs nettement plus grands et des prises électriques au siège.'
    ]
  }
};

export function localizeAircraftInfo(ac: AircraftInfo, lang: AppLang): AircraftInfo {
  if (lang === 'zh-Hans') {
    const zh = AIRCRAFT_ZH[ac.id];
    if (!zh) return ac;
    return {
      ...ac,
      ...zh
    };
  }
  if (lang !== 'fr-CA') return ac;
  const fr = AIRCRAFT_FR[ac.id];
  if (!fr) return ac;
  return {
    ...ac,
    ...fr
  };
}
