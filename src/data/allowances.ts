// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
import { BaggageLimitInfo, TravelType, GateCheckItem } from '../types/travel';

export const airlineLimits: BaggageLimitInfo[] = [
  // ================= USA AIRLINES =================
  {
    id: 'delta',
    company: 'Delta Air Lines',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '1 item (purse, laptop bag) to fit under seat in front (approx 18 x 14 x 8 in)',
    carryOnLimit: '22 x 14 x 9 in (56 x 35 x 23 cm) / 45 linear in',
    checkedLimit: '62 linear in (158 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: 'No weight limit for most domestic/international routes',
    checkedWeightLimit: '50 lbs (23 kg) standard; 70 lbs for First / Delta One',
    notes: 'No maximum weight limit for carry-on luggage on most routes, except Singapore (15 lbs), Beijing/Shanghai (22 lbs).'
  },
  {
    id: 'american',
    company: 'American Airlines',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '18 x 14 x 8 in (45 x 35 x 20 cm) - must fit under the seat in front',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm) including handles and wheels',
    checkedLimit: '62 linear in (158 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: 'No weight limit (must fit in overhead bin unassisted)',
    checkedWeightLimit: '50 lbs (23 kg) main cabin; 70 lbs for Business/First',
    notes: 'Basic Economy includes 1 free carry-on bag plus 1 personal item to all destinations.'
  },
  {
    id: 'united',
    company: 'United Airlines',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '17 x 10 x 9 in (43 x 25 x 22 cm) - fits under the seat in front',
    carryOnLimit: '22 x 14 x 9 in (56 x 35 x 22 cm) including wheels and handles',
    checkedLimit: '62 linear in (158 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: 'No official weight limit',
    checkedWeightLimit: '50 lbs (23 kg) standard; 70 lbs for United Polaris/Business',
    notes: 'IMPORTANT: Basic Economy tickets inside US ONLY allow a personal item. Carry-on bags are NOT allowed unless Premier member or cardholder.'
  },
  {
    id: 'southwest',
    company: 'Southwest Airlines',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '16.25 x 13.5 x 8 in (41 x 34 x 20 cm)',
    carryOnLimit: '24 x 16 x 10 in (61 x 41 x 25 cm) - Free on all fares',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: 'No strict weight limit',
    checkedWeightLimit: '50 lbs (23 kg) Choice/Basic ($45 1st / $55 2nd); Choice Extra includes 2 FREE bags',
    notes: 'Overhead carry-on stays free on all fares. Standard Choice/Basic fares charge $45 1st bag and $55 2nd bag (Choice Extra, A-List Preferred, Rapid Rewards cardholders & active-duty military get fee waivers).'
  },
  {
    id: 'jetblue',
    company: 'JetBlue Airways',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '17 x 13 x 8 in (43.2 x 33 x 20.32 cm)',
    carryOnLimit: '22 x 14 x 9 in (55.88 x 35.56 x 22.86 cm)',
    checkedLimit: '62 linear in (157.48 cm), 50 lbs (22.68 kg)',
    carryOnWeightLimit: 'No weight limit',
    checkedWeightLimit: '50 lbs (22.68 kg)',
    notes: 'All fares including Blue Basic now include a carry-on bag in addition to a personal item.'
  },
  {
    id: 'alaska',
    company: 'Alaska Airlines',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '1 item (briefcase, purse, or laptop) to fit under the seat',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm) including wheels and handles',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: 'No weight limit (must be liftable into overhead bin)',
    checkedWeightLimit: '50 lbs (23 kg)',
    notes: '20-Minute Baggage Service Guarantee: Bags at carousel within 20 mins of gate arrival.'
  },
  {
    id: 'hawaiian',
    company: 'Hawaiian Airlines',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '1 item (briefcase, small backpack) to fit under seat',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm), max 25 lbs (11.5 kg)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: '25 lbs (11.5 kg)',
    checkedWeightLimit: '50 lbs (23 kg) Coach; 70 lbs First Class',
    notes: 'Carry-on weight limit strictly enforced on island-hopper inter-island propeller and jet flights.'
  },
  {
    id: 'spirit',
    company: 'Spirit Airlines',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '18 x 14 x 8 in (45 x 35 x 20 cm) - ARCHIVED POLICY',
    carryOnLimit: '22 x 18 x 10 in (56 x 46 x 25 cm) - ARCHIVED POLICY',
    checkedLimit: '62 linear in (158 cm), STRICT 40 lbs (18.1 kg) max (archived)',
    carryOnWeightLimit: 'Must fit safely in overhead bin (carrier ceased May 2, 2026)',
    checkedWeightLimit: '40 lbs (18.1 kg) - Historical policy (operations ceased May 2, 2026)',
    notes: 'ARCHIVED POLICY: Spirit Airlines ceased flight operations on May 2, 2026. Retained only for historical reference.'
  },
  {
    id: 'frontier',
    company: 'Frontier Airlines',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '18 x 14 x 8 in (45.7 x 35.6 x 20.3 cm) - INCLUDED FREE',
    carryOnLimit: '24 x 16 x 10 in (61 x 40.6 x 25.4 cm) - max 35 lbs (15.9 kg)',
    checkedLimit: '62 linear in (158 cm), max 40 lbs (18.1 kg)',
    carryOnWeightLimit: 'Strict 35 lbs (15.9 kg) limit',
    checkedWeightLimit: '40 lbs (18.1 kg) - strict overweight scale at check-in',
    notes: 'Frontier strictly weighs bags at the gate. Keep your carry-on under 35 lbs.'
  },
  {
    id: 'allegiant',
    company: 'Allegiant Air',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '16 x 15 x 7 in (40.6 x 38.1 x 17.8 cm) - INCLUDED FREE under seat',
    carryOnLimit: '22 x 16 x 10 in (55.9 x 40.6 x 25.4 cm) - PAID FEE',
    checkedLimit: '80 linear in (203 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: 'No strict numeric limit (must be lifted overhead unassisted)',
    checkedWeightLimit: '50 lbs (23 kg) standard limit - Overweight fees apply over 50 lbs',
    notes: 'Ultra low-cost carrier. Sizers enforced at boarding gate. Standard checked bag allowance is 50 lbs (23 kg) and 80 linear in.'
  },
  {
    id: 'suncountry',
    company: 'Sun Country Airlines',
    type: 'PLANE',
    region: 'USA',
    personalLimit: '17 x 13 x 9 in (43 x 33 x 23 cm) - INCLUDED FREE',
    carryOnLimit: '24 x 16 x 11 in (61 x 40.6 x 27.9 cm), max 35 lbs (15.9 kg) - FEE APPLIES',
    checkedLimit: '62 linear in (158 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: '35 lbs (15.9 kg) limit',
    checkedWeightLimit: '50 lbs (23 kg)',
    notes: 'Minneapolis-based airline. Overhead carry-on requires paid seat tier or baggage fee.'
  },

  // ================= CANADA AIRLINES =================
  {
    id: 'aircanada',
    company: 'Air Canada',
    type: 'PLANE',
    region: 'Canada',
    personalLimit: '17 x 13 x 6 in (43 x 33 x 16 cm) - to fit under seat',
    carryOnLimit: '21.5 x 15.5 x 9 in (55 x 40 x 23 cm) including wheels and handles',
    checkedLimit: '62 linear in (158 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: 'No weight limit (must be light enough to store in overhead without assistance)',
    checkedWeightLimit: '50 lbs (23 kg) Economy ($45 CAD 1st bag on Basic/Standard; Flex includes 1st); 70 lbs (32 kg) Signature / Business',
    notes: 'Standard & Flex fares include 1 free overhead carry-on; North America/Sun Basic fares allow a personal item only. Within North America/Sun, 1st checked bag is $45 CAD (2nd $60 CAD) on Basic/Standard; Economy Flex includes 1st checked bag.'
  },
  {
    id: 'westjet',
    company: 'WestJet',
    type: 'PLANE',
    region: 'Canada',
    personalLimit: '16 x 13 x 6 in (41 x 33 x 15 cm) - fits under front seat',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm) including wheels/handles',
    checkedLimit: '62 linear in (157 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: 'No maximum weight limit (must fit sizer & lift overhead unassisted)',
    checkedWeightLimit: '50 lbs (23 kg) Economy ($40–$55+ CAD prepaid 1st bag on Econo/UltraBasic; EconoFlex includes 1st); 70 lbs Business/Premium',
    notes: 'Standard Econo fares include a free overhead carry-on; 1st checked bag starts around $35–$45 CAD prepaid ($50–$65+ check-in), included on EconoFlex. UltraBasic excludes overhead carry-ons on Canada/US/Sun flights.'
  },
  {
    id: 'porter',
    company: 'Porter Airlines',
    type: 'PLANE',
    region: 'Canada',
    personalLimit: '17 x 13 x 6 in (43 x 33 x 16 cm) - Included in all fares',
    carryOnLimit: '21.5 x 15.5 x 9 in (55 x 40 x 23 cm), approx 20 lbs (9 kg)',
    checkedLimit: '62 linear in (158 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: '20 lbs (9 kg) on PorterReserve & Standard',
    checkedWeightLimit: '50 lbs (23 kg)',
    notes: 'PorterClassic Basic fare only permits a personal item. Standard carry-on requires PorterClassic Standard or PorterReserve.'
  },
  {
    id: 'airtransat',
    company: 'Air Transat',
    type: 'PLANE',
    region: 'Canada',
    personalLimit: '17 x 12 x 5 in (43 x 31 x 13 cm) - free under seat',
    carryOnLimit: '20 x 15.7 x 9 in (51 x 40 x 23 cm) including wheels and handles',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: 'No strict numeric carry-on weight limit (must lift into overhead bin unassisted)',
    checkedWeightLimit: '50 lbs (23 kg); Club Class allows 2x 70 lbs (32 kg)',
    notes: 'Leisure carrier connecting Canada to Europe, US, and the Caribbean. Carry-on sizer dimensions are strictly 51 x 40 x 23 cm.'
  },
  {
    id: 'flair',
    company: 'Flair Airlines',
    type: 'PLANE',
    region: 'Canada',
    personalLimit: '17 x 13 x 6 in (43 x 33 x 15 cm), max 15.5 lbs (7 kg) - FREE',
    carryOnLimit: '21.5 x 15.5 x 9 in (55 x 40 x 23 cm), max 22 lbs (10 kg) - FEE APPLIES',
    checkedLimit: '62 linear in (158 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: 'Strict 22 lbs (10 kg) limit',
    checkedWeightLimit: '50 lbs (23 kg)',
    notes: 'Ultra low-cost carrier in Canada. Airport bag sizing bins strictly enforced at gate.'
  },

  // ================= EUROPE AIRLINES =================
  {
    id: 'britishairways',
    company: 'British Airways',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '16 x 12 x 6 in (40 x 30 x 15 cm) up to 50 lbs (23 kg)',
    carryOnLimit: '22 x 18 x 10 in (56 x 45 x 25 cm) up to 50 lbs (23 kg)',
    checkedLimit: '35.5 x 29.5 x 16 in (90 x 75 x 43 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: '50 lbs (23 kg) per bag - extremely generous!',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70 lbs (32 kg) Club World/First',
    notes: 'One of the most generous weight allowances in Europe: 23 kg (50 lbs) for both carry-on and personal item.'
  },
  {
    id: 'airfrance',
    company: 'Air France / KLM',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.8 in (40 x 30 x 15 cm)',
    carryOnLimit: '21.6 x 13.7 x 9.8 in (55 x 35 x 25 cm)',
    checkedLimit: '62.2 linear in (158 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: 'Combined carry-on + personal item weight: 26.4 lbs (12 kg)',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70.5 lbs (32 kg) Business',
    notes: 'Pay close attention: The 12 kg (26.4 lbs) weight limit is for BOTH the carry-on and personal item combined.'
  },
  {
    id: 'lufthansa',
    company: 'Lufthansa Group (SWISS / Austrian)',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm)',
    carryOnLimit: '21.6 x 15.7 x 9 in (55 x 40 x 23 cm), max 17.6 lbs (8 kg)',
    checkedLimit: '62 linear in (158 cm), max 50 lbs (23 kg)',
    carryOnWeightLimit: 'Strict 17.6 lbs (8 kg) maximum',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70.5 lbs (32 kg) Business',
    notes: 'Carry-on bags are frequently weighed at Frankfurt, Munich, and Zurich gates. Keep under 8 kg.'
  },
  {
    id: 'ryanair',
    company: 'Ryanair',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 7.8 in (40 x 30 x 20 cm) - Must fit sizer box',
    carryOnLimit: '21.6 x 15.7 x 7.8 in (55 x 40 x 20 cm), 22 lbs (10 kg) - Priority only',
    checkedLimit: '10 kg or 20 kg booking tier, max 31.8 x 47 x 47 in',
    carryOnWeightLimit: '22 lbs (10 kg) with Priority Boarding booking',
    checkedWeightLimit: 'Choice of 10 kg (22 lbs) or 20 kg (44 lbs)',
    notes: 'Standard tickets ONLY include small personal bag under seat. Rigid sizer bins enforced at gate.'
  },
  {
    id: 'easyjet',
    company: 'easyJet',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '17.7 x 14.1 x 7.8 in (45 x 36 x 20 cm), max 33 lbs (15 kg) - FREE',
    carryOnLimit: '22 x 17.7 x 9.8 in (56 x 45 x 25 cm), max 33 lbs (15 kg) - Upfront/Extra Legroom only',
    checkedLimit: 'Total 108 linear in (275 cm), standard 50 lbs (23 kg)',
    carryOnWeightLimit: '33 lbs (15 kg) - must be liftable by yourself',
    checkedWeightLimit: 'Standard 23 kg (50 lbs); option to book 15 kg or 32 kg',
    notes: 'All passengers get 1 under-seat bag free. Overhead locker bag requires Plus or Speedy Boarding.'
  },
  {
    id: 'turkish',
    company: 'Turkish Airlines',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm), max 8.8 lbs (4 kg)',
    carryOnLimit: '21.6 x 15.7 x 9 in (55 x 40 x 23 cm), max 17.6 lbs (8 kg)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) Economy; 70 lbs Business',
    carryOnWeightLimit: '17.6 lbs (8 kg) in Economy; 2x 8 kg in Business',
    checkedWeightLimit: '23 kg (50 lbs) Economy (Piece concept: 2x 23kg on Americas routes)',
    notes: 'Connects to more countries than any other airline. Weight strictly verified at Istanbul hub.'
  },
  {
    id: 'iberia',
    company: 'Iberia',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm) - fits under front seat',
    carryOnLimit: '22 x 15.7 x 9.8 in (56 x 40 x 25 cm), max 22 lbs (10 kg)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: '22 lbs (10 kg) Tourist; 30 lbs (14 kg) Business',
    checkedWeightLimit: '50 lbs (23 kg) standard',
    notes: 'Spain flag carrier. Generous carry-on dimensions on long-haul routes to Latin America.'
  },
  {
    id: 'sas',
    company: 'Scandinavian Airlines (SAS)',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm) - under seat (max 18L)',
    carryOnLimit: '21.6 x 15.7 x 9 in (55 x 40 x 23 cm), max 17.6 lbs (8 kg)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: '17.6 lbs (8 kg) maximum (excluded on Go Light unless added)',
    checkedWeightLimit: '50 lbs (23 kg) SAS Go; 70 lbs (32 kg) SAS Business',
    notes: 'SAS Go Light fares exclude overhead carry-on bags (under-seat personal item only unless paid add-on purchased); SAS Go Standard+ includes overhead bag.'
  },
  {
    id: 'virginatlantic',
    company: 'Virgin Atlantic',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '1 item (handbag or small backpack) to fit under seat',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm), max 22 lbs (10 kg)',
    checkedLimit: '35.5 x 29.5 x 17 in (90 x 75 x 43 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: '22 lbs (10 kg) Economy & Premium; 2x 26 lbs (12 kg) Upper Class',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70 lbs (32 kg) Upper Class',
    notes: 'Economy Light fares only permit hand baggage. 10 kg carry-on strictly checked at London Heathrow.'
  },
  {
    id: 'itaairways',
    company: 'ITA Airways (Alitalia)',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '14.1 x 11.8 x 3.9 in (36 x 30 x 10 cm) - handbag or briefcase',
    carryOnLimit: '21.6 x 13.7 x 9.8 in (55 x 35 x 25 cm), max 17.6 lbs (8 kg)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: '17.6 lbs (8 kg) maximum',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70.5 lbs (32 kg) Business',
    notes: 'Italy national carrier. Carry-on strictly limited to 8 kg and must fit overhead sizer.'
  },
  {
    id: 'tap',
    company: 'TAP Air Portugal',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm) up to 4.4 lbs (2 kg)',
    carryOnLimit: '21.6 x 15.7 x 9.8 in (55 x 40 x 25 cm), max 22 lbs (10 kg)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: '22 lbs (10 kg) Economy; 2x up to 16 kg total in Executive Class',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70 lbs (32 kg) Executive',
    notes: 'Major transatlantic gateway to Europe and Brazil via Lisbon hub.'
  },
  {
    id: 'finnair',
    company: 'Finnair',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm) under seat',
    carryOnLimit: '21.6 x 15.7 x 9 in (55 x 40 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: 'Combined carry-on + personal item: 17.6 lbs (8 kg) in Superlight/Classic',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70 lbs (32 kg) Business',
    notes: 'Connecting Europe and Asia via Helsinki. Superlight tickets only include small under-seat bag.'
  },
  {
    id: 'wizzair',
    company: 'Wizz Air',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 7.8 in (40 x 30 x 20 cm), max 22 lbs (10 kg) - FREE',
    carryOnLimit: '21.6 x 15.7 x 9 in (55 x 40 x 23 cm), max 22 lbs (10 kg) - WIZZ Priority required',
    checkedLimit: 'Choice of 10kg, 20kg, 26kg, or 32kg tiers (max 58 x 46 x 67 in)',
    carryOnWeightLimit: '22 lbs (10 kg) with WIZZ Priority',
    checkedWeightLimit: 'Tiers from 10 kg up to 32 kg',
    notes: 'Central/Eastern Europe low-cost leader. Sizers strictly checked at gate; bag tags required.'
  },

  // ================= ASIA & PACIFIC AIRLINES =================
  {
    id: 'singapore',
    company: 'Singapore Airlines',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '15.7 x 11.8 x 3.9 in (40 x 30 x 10 cm) - handbag or camera bag',
    carryOnLimit: 'Length + width + height must not exceed 45.2 in (115 cm), max 15.4 lbs (7 kg)',
    checkedLimit: '62 linear in (158 cm), 55 lbs (25 kg) or 66 lbs (30 kg) by fare class',
    carryOnWeightLimit: 'Strict 15.4 lbs (7 kg) per piece (1 for Economy, 2 for Business/First)',
    checkedWeightLimit: '25-30 kg (55-66 lbs) Economy; 40 kg (88 lbs) Business',
    notes: 'Voted World Best Airline repeatedly. Hand baggage is weighed at check-in counter; strictly 7 kg limit.'
  },
  {
    id: 'ana',
    company: 'All Nippon Airways (ANA)',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 personal item (purse, camera, laptop) to stow under seat',
    carryOnLimit: '22 x 16 x 10 in (55 x 40 x 25 cm), total 45 linear in, max 22 lbs (10 kg)',
    checkedLimit: '62 linear in (158 cm), 2 pieces up to 50 lbs (23 kg) each in Economy!',
    carryOnWeightLimit: '22 lbs (10 kg) combined weight of carry-on and personal item',
    checkedWeightLimit: '2 FREE checked bags (23 kg / 50 lbs each) on International Economy!',
    notes: 'Outstanding international checked allowance: 2 bags free up to 50 lbs each for all Economy passengers.'
  },
  {
    id: 'japanairlines',
    company: 'Japan Airlines (JAL)',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 personal shopping bag, laptop, or briefcase',
    carryOnLimit: '22 x 16 x 10 in (55 x 40 x 25 cm), max 22 lbs (10 kg)',
    checkedLimit: '2 pieces up to 50 lbs (23 kg) each free on international flights',
    carryOnWeightLimit: '22 lbs (10 kg) combined carry-on weight',
    checkedWeightLimit: '2 FREE bags up to 50 lbs (23 kg) each in Economy; 3x 70 lbs in Business',
    notes: 'Like ANA, JAL offers 2 free 50 lb checked bags on transpacific and international routes.'
  },
  {
    id: 'cathaypacific',
    company: 'Cathay Pacific',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '15.7 x 11.8 x 6 in (40 x 30 x 15 cm) to fit under seat',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm), max 15.4 lbs (7 kg)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) Economy (2-piece concept)',
    carryOnWeightLimit: '15.4 lbs (7 kg) Economy; 22 lbs (10 kg) Premium Economy; 27.5 lbs Business',
    checkedWeightLimit: '23 kg (50 lbs) Economy; 32 kg (70 lbs) Business',
    notes: 'Hong Kong flag carrier. Carry-on luggage is weighed at the boarding gate at HKG airport.'
  },
  {
    id: 'koreanair',
    company: 'Korean Air',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 small personal item (laptop bag, handbag)',
    carryOnLimit: '21.6 x 15.7 x 7.8 in (55 x 40 x 20 cm), max 22 lbs (10 kg) total',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) on international routes',
    carryOnWeightLimit: '22 lbs (10 kg) Economy (total with personal item); 40 lbs (18 kg) Prestige',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 2x 70 lbs (32 kg) Prestige Class',
    notes: 'Total sum of 3 dimensions for carry-on luggage cannot exceed 45 in (115 cm).'
  },
  {
    id: 'evaair',
    company: 'EVA Air',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '16 x 12 x 4 in (40 x 30 x 10 cm), max 11 lbs (5 kg)',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm), max 15.4 lbs (7 kg)',
    checkedLimit: '62 linear in (158 cm), 2 pieces up to 50 lbs (23 kg) each in Economy',
    carryOnWeightLimit: '15.4 lbs (7 kg) in Economy; 2 pieces of 7 kg each in Royal Laurel',
    checkedWeightLimit: '2x 23 kg (50 lbs) on transpacific routes to North America',
    notes: 'Taiwan carrier renowned for safety. Rigid test sizers at Taipei Taoyuan departure gates.'
  },
  {
    id: 'emirates',
    company: 'Emirates',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: 'Handbag or small briefcase up to 18 x 14 x 8 in',
    carryOnLimit: '22 x 15 x 8 in (55 x 38 x 20 cm), max 15.4 lbs (7 kg)',
    checkedLimit: 'Piece concept: 2 bags up to 50 lbs (23 kg) each in Economy',
    carryOnWeightLimit: '15.4 lbs (7 kg) Economy; 2 bags of 7 kg in Business',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70 lbs (32 kg) Business/First',
    notes: 'Strict 7 kg (15.4 lb) carry-on limit weighed at departure counter for Economy class.'
  },
  {
    id: 'qantas',
    company: 'Qantas',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 small item (purse, laptop case) to fit under seat',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm), max 15.4 lbs (7 kg) per piece',
    checkedLimit: '62 linear in (158 cm), 66 lbs (30 kg) total or 2x 50 lbs (23 kg)',
    carryOnWeightLimit: 'Strict 15.4 lbs (7 kg) limit on Australian domestic and international flights',
    checkedWeightLimit: '30 kg (66 lbs) Economy; 40 kg (88 lbs) Business',
    notes: 'Australian domestic gates strictly weigh carry-on baggage. Ensure under 7 kg!'
  },
  {
    id: 'qatarairways',
    company: 'Qatar Airways',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 personal item (handbag, small briefcase) to fit under seat',
    carryOnLimit: '20 x 15 x 10 in (50 x 37 x 25 cm), max 15.4 lbs (7 kg)',
    checkedLimit: 'Piece concept: 2 bags up to 50 lbs (23 kg) each to/from Americas; 30 kg weight concept elsewhere',
    carryOnWeightLimit: '15.4 lbs (7 kg) Economy; 2 bags up to 33 lbs (15 kg) Business/First',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70 lbs (32 kg) Business',
    notes: 'Award-winning Hamad International hub. Carry-on strictly limited to 7 kg in Economy.'
  },
  {
    id: 'etihad',
    company: 'Etihad Airways',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 personal item (briefcase, handbag) up to 11 lbs (5 kg)',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm), max 15.4 lbs (7 kg)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) Economy (2-bag allowance on USA routes)',
    carryOnWeightLimit: '15.4 lbs (7 kg) Economy; 26.5 lbs (12 kg) Business',
    checkedWeightLimit: '23 kg (50 lbs) Economy; 32 kg (70 lbs) Business',
    notes: 'Abu Dhabi hub features US Customs and Border Protection preclearance facility.'
  },
  {
    id: 'airindia',
    company: 'Air India',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 personal item (laptop bag, handbag, blanket) max 6.6 lbs (3 kg)',
    carryOnLimit: '21.6 x 15.7 x 7.8 in (55 x 40 x 20 cm), max 15.4 lbs (7 kg)',
    checkedLimit: '62 linear in (158 cm), 2 pieces up to 50 lbs (23 kg) each on USA routes',
    carryOnWeightLimit: '15.4 lbs (7 kg) Economy; 26.4 lbs (12 kg) Executive',
    checkedWeightLimit: '2x 23 kg (50 lbs) Economy on long-haul routes',
    notes: 'Star Alliance member. Hand baggage weight is strictly verified at check-in counter.'
  },
  {
    id: 'asiana',
    company: 'Asiana Airlines',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 small personal item to store under front seat',
    carryOnLimit: 'Total 3 dimensions 45 in (115 cm), max 22 lbs (10 kg)',
    checkedLimit: '62 linear in (158 cm), 2 bags up to 50 lbs (23 kg) each on Americas routes',
    carryOnWeightLimit: '22 lbs (10 kg) Economy; 2 bags of 10 kg in Business',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70 lbs (32 kg) Business',
    notes: 'Generous 10 kg (22 lb) carry-on limit compared to the standard 7 kg Asian airline average.'
  },
  {
    id: 'vietnamairlines',
    company: 'Vietnam Airlines',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm) up to 6.6 lbs (3 kg)',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg)',
    carryOnWeightLimit: 'Combined carry-on + accessory: 26.4 lbs (12 kg) Economy; 40 lbs (18 kg) Business',
    checkedWeightLimit: '50 lbs (23 kg) Economy; 70 lbs (32 kg) Business',
    notes: 'SkyTeam member. 12 kg combined hand luggage limit is strictly enforced at Hanoi and Ho Chi Minh gates.'
  },
  // ================= EXPANDED GLOBAL AIRLINES (14) =================
  {
    id: 'ethiopian',
    company: 'Ethiopian Airlines',
    type: 'PLANE',
    region: 'Africa',
    personalLimit: '1 small handbag, briefcase, or laptop bag fitting under seat',
    carryOnLimit: '21.6 x 15.7 x 9 in (55 x 40 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 2 free bags up to 50 lbs (23 kg) each (North America Piece Concept)',
    carryOnWeightLimit: '15.4 lbs (7 kg) Economy (1 pc); 2 x 15.4 lbs (7 kg) Cloud Nine Business',
    checkedWeightLimit: '50 lbs (23 kg) Economy (2 pcs); 70 lbs (32 kg) Cloud Nine Business (2–3 pcs)',
    notes: 'Star Alliance hub at Addis Ababa (ADD). North America flights include 2 free 23 kg checked bags in Economy.'
  },
  {
    id: 'aerlingus',
    company: 'Aer Lingus',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '10 x 13 x 8 in (25 x 33 x 20 cm) small personal item free on all fares',
    carryOnLimit: '21.5 x 15.5 x 9.5 in (55 x 40 x 24 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) — 1 free on Transatlantic Smart/Flex',
    carryOnWeightLimit: '22 lbs (10 kg) mainline (free Transatlantic & Plus/Advantage; €9.99 online / €35 gate Europe Saver); 15.4 lbs (7 kg) Regional',
    checkedWeightLimit: '50 lbs (23 kg) Transatlantic Smart/Flex (1 free); Saver excludes checked bag (€75)',
    notes: 'Dublin (DUB) US Preclearance hub. On European Saver fares, bring a 10 kg bag to gate only if paid in advance.'
  },
  {
    id: 'lot',
    company: 'LOT Polish Airlines',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 13.7 x 4.7 in (40 x 35 x 12 cm), max 4.4 lbs (2 kg) — handbag or laptop bag',
    carryOnLimit: '21.6 x 15.7 x 9 in (55 x 40 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) — 1 free on long-haul Standard/Flex',
    carryOnWeightLimit: '17.6 lbs (8 kg) Economy & Premium Economy (1 pc); 2 x 9 kg (20 lbs) Business',
    checkedWeightLimit: '50 lbs (23 kg) Economy Standard/Flex; Saver excludes checked bag; Business 2 x 70 lbs (32 kg)',
    notes: 'Star Alliance carrier via Warsaw (WAW). Long-haul Economy Standard and Flex include 1 free 23 kg checked bag.'
  },
  {
    id: 'icelandair',
    company: 'Icelandair',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm) — small bag fitting under seat',
    carryOnLimit: '21.6 x 15.7 x 7.8 in (55 x 40 x 20 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) — 1 free on Standard/Flex',
    carryOnWeightLimit: '22 lbs (10 kg) free on ALL Economy fares (Light, Standard, Flex); 2 pcs in Saga Premium',
    checkedWeightLimit: '50 lbs (23 kg) Standard/Flex (1 free); Economy Light excludes checked bag ($60–$70)',
    notes: 'Every Icelandair ticket—including Economy Light—includes a free 10 kg overhead carry-on plus personal item.'
  },
  {
    id: 'philippineairlines',
    company: 'Philippine Airlines',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '18 x 14 x 8 in (45 x 35 x 20 cm) handbag or laptop bag (included in 7 kg cabin limit)',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 2 free bags on USA/Canada Piece Concept routes',
    carryOnWeightLimit: '15.4 lbs (7 kg) strict cabin allowance across Economy, Premium Economy, and Business',
    checkedWeightLimit: '50 lbs (23 kg) Supersaver/Saver; 55 lbs (25 kg) Value/Flex; 70 lbs (32 kg) Business',
    notes: 'Transpacific USA & Canada flights include 2 free checked bags in Economy (23 kg Supersaver/Saver; 25 kg Value/Flex).'
  },
  {
    id: 'aeromexico',
    company: 'Aeroméxico',
    type: 'PLANE',
    region: 'Latin America',
    personalLimit: '1 under-seat personal item (backpack, laptop bag, or purse) free on all fares',
    carryOnLimit: '21.5 x 15.7 x 10 in (55 x 40 x 25 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) Economy — US/CA–Mexico Basic/Classic charge 1st bag',
    carryOnWeightLimit: '22 lbs (10 kg) combined on Basic; 33 lbs (15 kg) combined on Classic, AM Plus & Premier',
    checkedWeightLimit: '50 lbs (23 kg) Economy (0 free US/CA–Mexico Basic/Classic; 1 free Europe/Asia/SA); 70 lbs (32 kg) Premier',
    notes: 'Combined weight applies to carry-on + personal item together (10 kg Basic, 15 kg Classic/AM Plus).'
  },
  {
    id: 'copa',
    company: 'Copa Airlines',
    type: 'PLANE',
    region: 'Latin America',
    personalLimit: '17 x 10 x 9 in (43 x 25 x 22 cm) — fits under seat in front',
    carryOnLimit: '22 x 14 x 10 in (56 x 36 x 26 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) — 1 free on Economy Classic',
    carryOnWeightLimit: '22 lbs (10 kg) free on ALL fares including Economy Basic',
    checkedWeightLimit: '50 lbs (23 kg) Classic (1 free); Basic $40 1st bag; Full 2 free; Business 2 x 70 lbs (32 kg)',
    notes: 'Star Alliance Panama City (PTY) hub. Carry-on up to 10 kg is free on every fare including Economy Basic.'
  },
  {
    id: 'latam',
    company: 'LATAM Airlines',
    type: 'PLANE',
    region: 'Latin America',
    personalLimit: '17.8 x 13.8 x 7.9 in (45 x 35 x 20 cm), max 22 lbs (10 kg) free on all fares',
    carryOnLimit: '21.7 x 13.8 x 9.8 in (55 x 35 x 25 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) — 1 free on US/Canada–South America Standard/Full',
    carryOnWeightLimit: '26.4 lbs (12 kg) Economy Light/Standard/Full (Basic excludes overhead); 35 lb (16 kg) Premium',
    checkedWeightLimit: '50 lbs (23 kg) Standard/Full (1 free North–South America); Basic & Light charge extra',
    notes: 'LATAM Basic fares permit an under-seat personal item only; Light, Standard, and Full allow a 12 kg carry-on.'
  },
  {
    id: 'avianca',
    company: 'Avianca',
    type: 'PLANE',
    region: 'Latin America',
    personalLimit: '18 x 14 x 8 in (45 x 35 x 20 cm) free on all fares including Basic & Light',
    carryOnLimit: '22 x 14 x 10 in (55 x 35 x 25 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) — 1 free on Classic/Flex North–South America',
    carryOnWeightLimit: '22 lbs (10 kg) Classic & Flex (Basic & Light exclude overhead carry-on unless purchased)',
    checkedWeightLimit: '50 lbs (23 kg) Classic & Flex (1 free); Business 2 x 70 lbs (32 kg)',
    notes: 'Star Alliance carrier via Bogotá (BOG). Basic and Light fares include a free under-seat personal bag only.'
  },
  {
    id: 'airchina',
    company: 'Air China',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 small personal handbag, briefcase, or laptop item under seat',
    carryOnLimit: '21.6 x 15.7 x 7.8 in (55 x 40 x 20 cm)',
    checkedLimit: '62 linear in (158 cm), 1–2 free bags up to 50 lbs (23 kg) on North America Piece Concept',
    carryOnWeightLimit: '11 lbs (5 kg) strict Economy limit (1 pc); First/Business 2 x 17.6 lbs (8 kg)',
    checkedWeightLimit: '50 lbs (23 kg) Economy (1–2 pcs North America); 70 lbs (32 kg) Business/First (2 pcs)',
    notes: 'Very strict 5 kg (11 lb) Economy carry-on weight cap—pack heavy electronics in a larger allowance or check a free bag.'
  },
  {
    id: 'chinasouthern',
    company: 'China Southern Airlines',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 small handbag, laptop bag, or duty-free item fitting under seat',
    carryOnLimit: '21.6 x 15.7 x 7.8 in (55 x 40 x 20 cm)',
    checkedLimit: '62 linear in (158 cm), 2 free bags up to 50 lbs (23 kg) on Standard/Flex North America',
    carryOnWeightLimit: '17.6 lbs (8 kg) Economy & Premium Economy (1 pc); Business/First 2 x 8 kg',
    checkedWeightLimit: '50 lbs (23 kg) Standard/Flex (2 free North America; Saver 1 pc; Light 0); Business 2 x 70 lbs (32 kg)',
    notes: 'Transpacific North America Standard & Flex Economy tickets include 2 free 23 kg checked bags.'
  },
  {
    id: 'chinaeastern',
    company: 'China Eastern Airlines',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 small personal item (handbag, laptop sleeve, small backpack) under seat',
    carryOnLimit: '21.6 x 15.7 x 7.8 in (55 x 40 x 20 cm)',
    checkedLimit: '62 linear in (158 cm), 1–2 free bags up to 50 lbs (23 kg) on Standard/Flex North America',
    carryOnWeightLimit: '17.6 lbs (8 kg) Economy (1 pc); Business/First 2 x 17.6 lbs (8 kg)',
    checkedWeightLimit: '50 lbs (23 kg) Standard/Flex (1–2 free North America; Basic 0); Business/First 2 x 70 lbs (32 kg)',
    notes: 'SkyTeam hub at Shanghai (PVG). Standard/Flex Economy includes 1–2 free 23 kg checked bags; Basic excludes checked.'
  },
  {
    id: 'chinaairlines',
    company: 'China Airlines',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '16 x 12 x 6 in (40 x 30 x 15 cm) — handbag, slim laptop case, or camera bag',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 2 free bags up to 50 lbs (23 kg) on US/Canada/Europe Basic/Standard/Flex',
    carryOnWeightLimit: '15.4 lbs (7 kg) Economy & Premium Economy; Business 1–2 x 7 kg',
    checkedWeightLimit: '50 lbs (23 kg) Basic/Standard/Flex (2 free US/Canada/Europe; Discount 1 pc); Business 2 x 70 lbs (32 kg)',
    notes: 'SkyTeam Taipei (TPE) carrier. Transpacific & Europe Basic/Standard/Flex fares include 2 free 23 kg checked bags.'
  },
  {
    id: 'indigo',
    company: 'IndiGo',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 small bag (handbag or laptop bag) max 6.6 lbs (3 kg) under seat',
    carryOnLimit: '21.6 x 13.8 x 9.8 in (55 x 35 x 25 cm, max 115 cm total)',
    checkedLimit: '62 linear in (158 cm) — Weight Concept: India domestic 33 lbs (15 kg); International 44–66 lbs (20–30 kg)',
    carryOnWeightLimit: '15.4 lbs (7 kg) strict cabin allowance (plus up to 3 kg personal bag)',
    checkedWeightLimit: '33 lbs (15 kg) domestic Saver/Flexi (25 kg Super 6E; 0 kg Lite); 44–66 lbs (20–30 kg) international; max 70 lbs (32 kg)/bag',
    notes: 'India’s largest airline uses a Weight Concept. Lite domestic fares exclude free checked bags; international routes include 20–30 kg.'
  },
  {
    id: 'airasia',
    company: 'AirAsia',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '15.7 x 11.8 x 3.9 in (40 x 30 x 10 cm) — handbag, laptop bag, or small backpack under seat',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm)',
    checkedLimit: '119 x 81 x 119 cm, max 70 lbs (32 kg) per piece (prepaid Weight Concept 20–40 kg)',
    carryOnWeightLimit: '15.4 lbs (7 kg) combined (carry-on + personal item total)',
    checkedWeightLimit: 'Prepaid weight tiers (20 / 25 / 30 / 40 kg; Value Pack includes 20 kg); max 70 lbs (32 kg) per piece',
    notes: 'Low-cost carrier enforcing a strict 7 kg (15.4 lb) combined cabin allowance across both carry-on and personal item.'
  },
  {
    id: 'thaiairways',
    company: 'Thai Airways',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '15 x 10 x 5 in (37.5 x 25 x 12.5 cm), max 3.3 lbs (1.5 kg) — handbag, coat, or slim laptop bag',
    carryOnLimit: '22 x 18 x 10 in (56 x 45 x 25 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) Economy Saver/Standard (Flexi/Full Flex 30–35 kg)',
    carryOnWeightLimit: '15.4 lbs (7 kg) Economy & Royal Silk Business (1 pc); personal item max 1.5 kg',
    checkedWeightLimit: '50 lbs (23 kg) Economy Saver/Standard (30–35 kg Flexi; US/Canada piece concept 2 x 23 kg); Business 2 x 70 lbs (32 kg)',
    notes: 'Star Alliance Bangkok (BKK) flag carrier. Economy Saver/Standard includes 23 kg (2 x 23 kg on Americas routes).'
  },
  {
    id: 'malaysiaairlines',
    company: 'Malaysia Airlines',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 small personal item (handbag, laptop bag, or briefcase) fitting under seat in front',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm)',
    checkedLimit: '62 linear in (158 cm) — Economy Lite 10 kg, Basic 20–25 kg, Flex 35 kg (max 32 kg/piece)',
    carryOnWeightLimit: '15.4 lbs (7 kg) combined Economy (Business Class 2 pcs up to 14 kg total)',
    checkedWeightLimit: 'Weight Concept (Lite 10 kg, Basic 20–25 kg, Flex 35 kg; Business 40 kg); max 70 lbs (32 kg) per piece',
    notes: 'oneworld Kuala Lumpur (KUL) carrier using a Weight Concept internationally (Piece Concept applies on Americas itineraries).'
  },
  {
    id: 'egyptair',
    company: 'EgyptAir',
    type: 'PLANE',
    region: 'Africa',
    personalLimit: '1 small personal item (handbag, slim briefcase, or laptop bag) fitting under seat',
    carryOnLimit: '21.7 x 15.7 x 9.1 in (55 x 40 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 1–2 free bags up to 50 lbs (23 kg) in Economy (2 x 23 kg North America)',
    carryOnWeightLimit: '17.6 lbs (8 kg) Economy (1 pc); Business Class 2 pcs up to 8 kg each',
    checkedWeightLimit: '50 lbs (23 kg) Economy (1 pc regional/Europe; 2 pcs North America); Business 2 x 70 lbs (32 kg)',
    notes: 'Star Alliance Cairo (CAI) carrier. Transatlantic North America Economy fares include 2 free 23 kg checked bags.'
  },
  {
    id: 'royalairmaroc',
    company: 'Royal Air Maroc',
    type: 'PLANE',
    region: 'Africa',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm), max 4.4 lbs (2 kg) — handbag or slim laptop case under seat',
    carryOnLimit: '21.7 x 15.7 x 9.8 in (55 x 40 x 25 cm)',
    checkedLimit: '80 linear in (203 cm), 50 lbs (23 kg) Economy Classic (2 x 23 kg North America/Transatlantic)',
    carryOnWeightLimit: '22 lbs (10 kg) cabin bag plus 4.4 lbs (2 kg) personal item',
    checkedWeightLimit: '50 lbs (23 kg) Economy Classic (1 pc EU/Maghreb; 2 pcs North America; Essential 0); Business 2 x 70 lbs (32 kg)',
    notes: 'oneworld Casablanca (CMN) carrier. North America/Transatlantic Classic fares include 2 free 23 kg checked bags; Essential excludes checked.'
  },
  {
    id: 'saudia',
    company: 'Saudia',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 personal item (handbag, small briefcase, or laptop bag) fitting under seat',
    carryOnLimit: '22 x 18 x 10 in (56 x 45 x 25 cm)',
    checkedLimit: '62 linear in (158 cm), 1–2 free bags up to 50 lbs (23 kg) Guest Standard/Flex (US/Canada 2 x 23 kg)',
    carryOnWeightLimit: '15.4 lbs (7 kg) Guest Class (1 pc); Business/First 2 x 15.4 lbs (7 kg) + garment bag',
    checkedWeightLimit: '50 lbs (23 kg) Guest Standard/Flex (Basic promo 0 on select routes); Business/First 2 x 70 lbs (32 kg)',
    notes: 'SkyTeam Jeddah/Riyadh carrier. US/Canada Guest Standard & Flex fares include 2 free 23 kg bags; Business includes 2 x 32 kg.'
  },
  {
    id: 'airnewzealand',
    company: 'Air New Zealand',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '13.8 x 11.8 x 5.9 in (35 x 30 x 15 cm) — small handbag or slim laptop bag included free under seat',
    carryOnLimit: '21.7 x 15.7 x 9 in (55 x 40 x 23 cm, max 118 linear cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) Economy Standard / Seat+Bag (Seat fare 0)',
    carryOnWeightLimit: '15.4 lbs (7 kg) Economy & Seat fares (1 pc); Premium Economy & Business Premier 2 x 7 kg',
    checkedWeightLimit: '50 lbs (23 kg) Economy Standard / Seat+Bag (Seat: 0; TheWorks 1–2 pcs; Premium/Business: 2 x 23 kg)',
    notes: 'Star Alliance Auckland (AKL) carrier. Seat fares exclude checked luggage; Seat+Bag and long-haul Economy Standard include 1 x 23 kg.'
  },
  {
    id: 'virginaustralia',
    company: 'Virgin Australia',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '17.7 x 13 x 7.9 in (45 x 33 x 20 cm) — handbag, laptop bag, or small backpack included free under seat',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) Economy Choice & Flex (Lite fare 0)',
    carryOnWeightLimit: '17.6 lbs (8 kg) Economy (Choice/Flex/Lite); Business Class 2 pcs up to 14 kg total',
    checkedWeightLimit: '50 lbs (23 kg) Choice/Flex (1 pc included; Lite 0); Business Class 2 x 70 lbs (32 kg)',
    notes: 'Economy Lite excludes free checked bags; Choice & Flex include 1 free 23 kg checked bag and 8 kg overhead carry-on.'
  },
  {
    id: 'cebupacific',
    company: 'Cebu Pacific',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '13.8 x 7.9 x 7.9 in (35 x 20 x 20 cm) — small handbag or laptop bag fitting under seat',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm)',
    checkedLimit: '99 x 99 x 99 cm box max; prepaid CEB Baggage tiers 20 / 24 / 32 kg (GO Basic excludes checked bag)',
    carryOnWeightLimit: '22 lbs (10 kg) combined cabin total on Cebu Pacific (5J) jet flights (7 kg on Cebgo DG turboprops)',
    checkedWeightLimit: 'GO Basic: 0 kg; GO Easy / GO Flexi include 20 kg prepaid; max 70 lbs (32 kg) per piece',
    notes: 'Manila/Cebu LCC. GO Basic allows 1 carry-on + 1 personal item (10 kg combined); checked bags require prepaid add-on or GO Easy/Flexi.'
  },
  {
    id: 'norwegian',
    company: 'Norwegian Air Shuttle',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 7.9 in (40 x 30 x 20 cm) — under-seat bag included free on all fares',
    carryOnLimit: '21.7 x 15.7 x 9 in (55 x 40 x 23 cm)',
    checkedLimit: '62 linear in (250 x 79 x 112 cm max), 50 lbs (23 kg) on LowFare+ (Flex 2 x 23 kg; LowFare 0)',
    carryOnWeightLimit: '22 lbs (10 kg) combined on LowFare / LowFare+ (LowFare excludes overhead bag); 33 lbs (15 kg) on Flex',
    checkedWeightLimit: 'LowFare: 0; LowFare+: 1 x 50 lbs (23 kg); Flex: 2 x 50 lbs (23 kg) — max 70 lbs (32 kg)/bag paid overweight',
    notes: 'LowFare includes only the under-seat bag (40 x 30 x 20 cm); overhead cabin bag + 23 kg checked bag included on LowFare+ and Flex.'
  },
  {
    id: 'brussels',
    company: 'Brussels Airlines',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm) — small bag under front seat',
    carryOnLimit: '21.7 x 15.7 x 9 in (55 x 40 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) Economy Classic & Flex (Light/Basic 0)',
    carryOnWeightLimit: '17.6 lbs (8 kg) Economy (1 pc; Europe Basic excludes overhead bag); Business 2 x 8 kg',
    checkedWeightLimit: '50 lbs (23 kg) Classic/Flex (Light/Basic: 0); Business Class 2 x 70 lbs (32 kg)',
    notes: 'Lufthansa Group hub at Brussels (BRU). Economy Basic (intra-Europe) excludes overhead carry-on; Classic & Flex include 1 x 23 kg checked bag.'
  },
  {
    id: 'aegean',
    company: 'Aegean Airlines',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '1 small personal under-seat item (handbag or slim laptop bag; Light fare permits 1 cabin piece total)',
    carryOnLimit: '22 x 17.7 x 9.8 in (56 x 45 x 25 cm Airbus; 55 x 40 x 23 cm Olympic Air)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) ComfortFlex (Light & Flex exclude checked bag)',
    carryOnWeightLimit: '17.6 lbs (8 kg) Economy (Light allows 1 overhead OR 1 personal item; Flex/ComfortFlex allow both)',
    checkedWeightLimit: '50 lbs (23 kg) ComfortFlex (Light/Flex: 0); Business Class 2 x 70 lbs (32 kg)',
    notes: 'Star Alliance Greece carrier. Light fares include only 1 cabin piece total (overhead OR under-seat); Flex adds both pieces; ComfortFlex adds 23 kg checked.'
  },
  {
    id: 'pegasus',
    company: 'Pegasus Airlines',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm), max 6.6 lbs (3 kg) — free under seat on all fares',
    carryOnLimit: '21.7 x 15.7 x 9 in (55 x 40 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 44 lbs (20 kg) on Saver / Saver Plus / Comfort Flex (Light: 0)',
    carryOnWeightLimit: '17.6 lbs (8 kg) overhead cabin bag (included on Saver+; Light fares exclude overhead bag)',
    checkedWeightLimit: 'Light: 0; Saver / Saver Plus / Comfort Flex: 44 lbs (20 kg) intl (15–20 kg Turkey domestic; max 32 kg/bag)',
    notes: 'Istanbul (SAW) LCC. Light fares include only the 40 x 30 x 15 cm (3 kg) under-seat bag; overhead carry-on + 20 kg checked require Saver+ or paid add-on.'
  },
  {
    id: 'flydubai',
    company: 'flydubai',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '13 x 9.8 x 7.9 in (33 x 25 x 20 cm) — handbag or laptop bag under seat',
    carryOnLimit: '21.7 x 15 x 7.9 in (55 x 38 x 20 cm)',
    checkedLimit: '29.5 x 21.7 x 13.8 in (75 x 55 x 35 cm), Weight Concept 20–40 kg (Lite: 0 kg; max 32 kg/piece)',
    carryOnWeightLimit: '15.4 lbs (7 kg) combined Economy (Business Class 2 pcs up to 14 kg total)',
    checkedWeightLimit: 'Lite: 0 kg; Value: 20 kg (or 30 kg select routes); Flex: 30 kg; Business: 40 kg total (max 32 kg/bag)',
    notes: 'Dubai (DXB) Weight Concept carrier. Economy Lite excludes checked bags; Value/Flex include 20–30 kg checked weight.'
  },
  {
    id: 'airarabia',
    company: 'Air Arabia',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '13 x 9.8 x 7.9 in (33 x 25 x 20 cm), max 6.6 lbs (3 kg) — small handbag or slim laptop bag',
    carryOnLimit: '21.7 x 15.7 x 7.9 in (55 x 40 x 20 cm)',
    checkedLimit: '62 linear in (158 cm), Weight Concept 20–40 kg on Value/Ultimate (Basic: 0 kg; max 32 kg/piece)',
    carryOnWeightLimit: '22 lbs (10 kg) combined cabin total (7 kg overhead bag + 3 kg under-seat personal bag)',
    checkedWeightLimit: 'Basic: 0 kg; Value: 20 kg prepaid tier; Ultimate: 30–40 kg (max 32 kg per individual bag)',
    notes: 'UAE Sharjah/Abu Dhabi LCC enforcing a 10 kg combined cabin allowance (7 kg overhead + 3 kg personal item). Basic excludes checked baggage.'
  },
  {
    id: 'gulfair',
    company: 'Gulf Air',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 small personal item (handbag, laptop sleeve, or duty-free bag) fitting under seat',
    carryOnLimit: '17.7 x 15.7 x 11.8 in (45 x 40 x 30 cm)',
    checkedLimit: '62 linear in (158 cm), 50 lbs (23 kg) Economy Light (1 pc) / Smart & Flex (2 pcs)',
    carryOnWeightLimit: '13.2 lbs (6 kg) Economy (1 pc); Falcon Gold Business 20 lbs (9 kg) cabin bag + garment bag',
    checkedWeightLimit: '50 lbs (23 kg) Economy (Light 1 pc; Smart/Flex 2 pcs); Falcon Gold Business 2 x 70 lbs (32 kg)',
    notes: 'Bahrain (BAH) carrier with compact 45 x 40 x 30 cm / 6 kg Economy carry-on limit and 1–2 free 23 kg checked bags on mainline fares.'
  },
  {
    id: 'zipair',
    company: 'ZIPAIR',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '13.8 x 9.8 x 7.9 in (35 x 25 x 20 cm) — handbag or laptop bag included free under seat',
    carryOnLimit: '15.7 x 9.8 x 7.9 in (40 x 25 x 20 cm)',
    checkedLimit: '80 linear in (203 cm), up to 66 lbs (30 kg) per paid bag (Standard fare excludes checked bag)',
    carryOnWeightLimit: '15.4 lbs (7 kg) combined cabin total free (upgradable online to 12 kg or 15 kg >24h before flight)',
    checkedWeightLimit: 'Standard / Flex Biz: 0 included (paid per piece up to 66 lbs / 30 kg); Value package includes 1 x 30 kg',
    notes: 'JAL-owned Tokyo Narita (NRT) long-haul LCC. Standard fare includes 7 kg combined cabin allowance only; Value package adds 1 x 30 kg checked.'
  },
  {
    id: 'jetstar',
    company: 'Jetstar',
    type: 'PLANE',
    region: 'Asia',
    personalLimit: '1 small under-seat item (handbag or pocket bag; updated box sizer rules start Feb 2027)',
    carryOnLimit: '22 x 14 x 9 in (56 x 36 x 23 cm)',
    checkedLimit: '62 linear in (158 cm) / max 70 lbs (32 kg) per piece; Weight Concept 15–40 kg (Starter: 0 kg)',
    carryOnWeightLimit: '15.4 lbs (7 kg) combined Starter/Plus/Max (optional +7 kg Flex/Extra cabin upgrade; Business 2 pcs up to 14 kg)',
    checkedWeightLimit: 'Starter: 0 kg; Starter Plus: 20 kg; Starter Max / Business: 30 kg (max 32 kg per individual bag)',
    notes: 'Qantas Group LCC strictly enforcing 7 kg combined carry-on weighing at boarding gates (40 x 30 x 20 cm under-seat sizer effective Feb 2, 2027).'
  },
  {
    id: 'vueling',
    company: 'Vueling',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 7.9 in (40 x 30 x 20 cm) — free under seat on all fares',
    carryOnLimit: '21.7 x 15.7 x 7.9 in (55 x 40 x 20 cm)',
    checkedLimit: '62 linear in (158 cm), 44–55 lbs (20–25 kg) Weight Tiers (Fly Light excludes checked & overhead bags)',
    carryOnWeightLimit: '22 lbs (10 kg) overhead cabin bag (included on Fly/Optima/Fly Grande; Fly Light excludes overhead bag)',
    checkedWeightLimit: 'Fly Light: 0; Fly/Optima: 25 kg option; Fly Grande: 1 x 25 kg included (prepaid 15 / 20 / 25 / 30 kg tiers; max 32 kg)',
    notes: 'IAG Barcelona (BCN) LCC. Fly Light includes only the free 40 x 30 x 20 cm under-seat bag; overhead cabin roller + checked bags require Fly/Optima/Grande or add-on.'
  },
  {
    id: 'condor',
    company: 'Condor',
    type: 'PLANE',
    region: 'Europe',
    personalLimit: '15.7 x 11.8 x 5.9 in (40 x 30 x 15 cm) — small bag free under front seat',
    carryOnLimit: '21.6 x 15.7 x 9 in (55 x 40 x 23 cm)',
    checkedLimit: '62 linear in (158 cm), 44 lbs (20 kg) Europe / 50 lbs (23 kg) Long-Haul on Economy Classic (Light: 0)',
    carryOnWeightLimit: '17.6 lbs (8 kg) combined Economy (35.2 lbs / 16 kg Business Class; Economy Zero excludes overhead bag)',
    checkedWeightLimit: 'Economy Light/Zero: 0; Economy Classic & Flex: 1 x 44 lbs (20 kg) Europe / 50 lbs (23 kg) Long-Haul; Business: 2 x 32 kg',
    notes: 'Frankfurt (FRA) leisure carrier. Economy Light includes overhead carry-on + personal item (8 kg combined) with 0 free checked bags; Classic includes 1 checked bag.'
  }
];

export const trainLimits: BaggageLimitInfo[] = [
  {
    id: 'amtrak',
    company: 'Amtrak',
    type: 'TRAIN',
    region: 'USA',
    personalLimit: '25 lbs (11 kg) max, 14 x 11 x 7 in - 2 items allowed free',
    carryOnLimit: '2 bags up to 50 lbs (23 kg) each, 28 x 22 x 14 in',
    checkedLimit: '2 free checked bags (up to 50 lbs each) on equipped routes',
    carryOnWeightLimit: '50 lbs (23 kg) each bag (2 bags allowed)',
    checkedWeightLimit: '50 lbs (23 kg) per bag up to 4 bags (first 2 free)',
    notes: 'Total free allowance: 2 personal items + 2 carry-on bags per passenger. Excess bags $20 each.'
  },
  {
    id: 'eurostar',
    company: 'Eurostar',
    type: 'TRAIN',
    region: 'Europe',
    personalLimit: '1 small piece (handbag, laptop bag, briefcase)',
    carryOnLimit: 'Standard: 2 pieces of luggage (up to 33.5 in / 85 cm on longest side)',
    checkedLimit: 'No checked luggage service (all bags travel with you)',
    carryOnWeightLimit: 'No weight limit (as long as you can lift and carry safely)',
    checkedWeightLimit: 'N/A',
    notes: 'No liquid volume restrictions on Eurostar! You may bring full-sized drinks and toiletries.'
  },
  {
    id: 'viarail',
    company: 'VIA Rail Canada',
    type: 'TRAIN',
    region: 'Canada',
    personalLimit: '1 personal item max 25 lbs (11.5 kg), 17 x 13 x 6 in',
    carryOnLimit: '1 large bag (50 lbs / 23 kg) or 2 medium bags (40 lbs each)',
    checkedLimit: 'Checked baggage service on select long-haul trains (max 50 lbs)',
    carryOnWeightLimit: '50 lbs (23 kg) single bag or 2x 40 lbs',
    checkedWeightLimit: '50 lbs (23 kg)',
    notes: 'Baggage allowances differ slightly between Corridor (Quebec City - Windsor) and regional sleeper trains.'
  },
  {
    id: 'brightline',
    company: 'Brightline (Florida)',
    type: 'TRAIN',
    region: 'USA',
    personalLimit: '1 personal item (fits under seat) free on all tickets',
    carryOnLimit: '24 x 12 x 12 in, max 48 lbs (included in PREMIUM, $10 SMART)',
    checkedLimit: '50 lbs max, 28 x 22 x 14 in ($25 fee or included in PREMIUM)',
    carryOnWeightLimit: '48 lbs (21.7 kg)',
    checkedWeightLimit: '50 lbs (22.6 kg)',
    notes: 'Level boarding makes luggage transport easy. Luggage check drop-off available at all station lobbies.'
  },
  {
    id: 'shinkansen',
    company: 'Japan Rail Shinkansen',
    type: 'TRAIN',
    region: 'Asia',
    personalLimit: 'Handbags, shopping bags, small daypacks fit on overhead rack or lap',
    carryOnLimit: 'Up to 2 pieces of baggage, max 30 kg each, total dimensions ≤ 160 cm',
    checkedLimit: 'Oversized baggage area reservation mandatory for 160-250 cm bags',
    carryOnWeightLimit: '30 kg (66 lbs) per piece, max 2 pieces',
    checkedWeightLimit: 'N/A - carry on board',
    notes: 'Luggage with total dimensions between 160 cm and 250 cm requires a seat reservation with an oversized baggage area (Tokaido/Sanyo/Kyushu Shinkansen).'
  }
];

export interface CarSpaceCapacity {
  sizeCategory: string;
  exampleVehicles: string;
  capacityLuggage: string;
  trunkVolumeCuFt: string;
  suitcaseCount: number;
  recommendations: string[];
}

export const carCapacities: CarSpaceCapacity[] = [
  {
    sizeCategory: 'Large SUV / Minivan',
    exampleVehicles: 'Chevy Suburban, Ford Expedition, Honda Odyssey, Toyota Sienna',
    capacityLuggage: '6 to 8 standard 24" suitcases + 4-6 backpacks',
    trunkVolumeCuFt: '35 - 42 cu ft (with 3rd row) / 80+ cu ft (folded)',
    suitcaseCount: 8,
    recommendations: [
      'Pack heaviest suitcases flat on the floor first.',
      'Leave soft backpacks for footwells and side crevices.',
      'Ensure the rear window view is not obstructed for driver safety.',
      'Keep emergency kit and first aid kit easily accessible on top.'
    ]
  },
  {
    sizeCategory: 'Mid-Size / Compact SUV',
    exampleVehicles: 'Toyota RAV4, Honda CR-V, Subaru Outback, Mazda CX-5',
    capacityLuggage: '3 to 5 standard 24" suitcases + 3 backpacks',
    trunkVolumeCuFt: '30 - 38 cu ft',
    suitcaseCount: 4,
    recommendations: [
      'Stand standard carry-ons vertically on their sides to maximize floor footprint.',
      'Use a cargo cover to conceal valuables during meal stops.',
      'Distribute weight evenly between left and right axles.'
    ]
  },
  {
    sizeCategory: 'Full-Size / Mid-Size Sedan',
    exampleVehicles: 'Toyota Camry, Honda Accord, Tesla Model 3, Hyundai Sonata',
    capacityLuggage: '2 to 3 standard suitcases + 2 duffels',
    trunkVolumeCuFt: '15 - 17 cu ft',
    suitcaseCount: 3,
    recommendations: [
      'Trunk lid arms require clearance; do not pack bags directly under hinge swings.',
      'Soft-sided duffels mold around wheel wells much better than hard-shell cases.'
    ]
  },
  {
    sizeCategory: 'Compact / Hatchback',
    exampleVehicles: 'Honda Civic, VW Golf, Toyota Corolla, Mini Cooper',
    capacityLuggage: '1 to 2 standard suitcases + 2 small backpacks',
    trunkVolumeCuFt: '11 - 14 cu ft',
    suitcaseCount: 2,
    recommendations: [
      'Fold split rear seat if traveling with 1-2 passengers.',
      'Use compression packing cubes to reduce total luggage volume.'
    ]
  }
];

export const busLimits: BaggageLimitInfo[] = [
  {
    id: 'greyhound',
    company: 'Greyhound',
    type: 'BUS',
    region: 'USA',
    personalLimit: '1 personal item (25 lbs max) to fit under seat or overhead shelf',
    carryOnLimit: '1 carry-on bag (up to 25 lbs) inside cabin',
    checkedLimit: '1 checked bag under the coach free (up to 50 lbs, max 62 linear inches)',
    carryOnWeightLimit: '25 lbs (11.3 kg)',
    checkedWeightLimit: '50 lbs (22.6 kg) - 2nd bag $20 fee',
    notes: 'No airport security liquid checks. Free Wi-Fi and power outlets on modern coaches.'
  },
  {
    id: 'flixbus',
    company: 'FlixBus',
    type: 'BUS',
    region: 'USA',
    personalLimit: '1 personal item max 16 x 12 x 7 in (max 15 lbs / 7 kg)',
    carryOnLimit: 'Under seat or overhead parcel shelf storage',
    checkedLimit: '1 hold luggage piece max 31 x 20 x 12 in (up to 50 lbs / 20 kg) included free',
    carryOnWeightLimit: '15 lbs (7 kg)',
    checkedWeightLimit: '50 lbs (20 kg)',
    notes: 'Additional luggage can be booked online in advance. E-tickets accepted on smartphones.'
  },
  {
    id: 'megabus',
    company: 'Megabus',
    type: 'BUS',
    region: 'USA',
    personalLimit: '1 small item (purse, brief case, laptop bag) to fit on lap or under seat',
    carryOnLimit: 'Small personal bag inside cabin',
    checkedLimit: '1 piece of luggage per ticket (up to 50 lbs / 23 kg, max 62 linear inches)',
    carryOnWeightLimit: 'Lap/underseat size',
    checkedWeightLimit: '50 lbs (23 kg)',
    notes: 'Luggage must not exceed 62 inches (length + width + height). Drivers assist with baggage hold loading.'
  }
];

export const cruiseLimits: BaggageLimitInfo[] = [
  {
    id: 'royalcaribbean',
    company: 'Royal Caribbean',
    type: 'CRUISE',
    region: 'USA',
    personalLimit: 'Carry-on daypack with passport, meds, jewelry, swimsuits, and valuables',
    carryOnLimit: 'Must fit through port terminal security x-ray scanner (approx 24 x 16 in)',
    checkedLimit: 'No strict numerical limit (recommend 2 checked bags per guest, max 50 lbs each)',
    carryOnWeightLimit: 'No weight limit (must be guest-carried)',
    checkedWeightLimit: '50 lbs (23 kg) per bag recommended for porter safety',
    notes: 'CRITICAL: Surge-protected power strips, clothes irons, and candles strictly confiscated at port security.'
  },
  {
    id: 'carnival',
    company: 'Carnival Cruise Line',
    type: 'CRUISE',
    region: 'USA',
    personalLimit: 'Personal carry-on bag with boarding pass, passports, and essential items',
    carryOnLimit: '24 x 16 in scanner clearance',
    checkedLimit: 'Up to 2 bags per guest (50 lbs each) checked with curbside porters',
    carryOnWeightLimit: 'No weight limit',
    checkedWeightLimit: '50 lbs (23 kg) per piece',
    notes: 'Guests may bring 1 unopened 750ml bottle of wine/champagne per adult in carry-on on embarkation day.'
  },
  {
    id: 'norwegian',
    company: 'Norwegian Cruise Line',
    type: 'CRUISE',
    region: 'USA',
    personalLimit: 'Day bag for embarkation afternoon until stateroom luggage arrives',
    carryOnLimit: 'Fits through terminal scanners',
    checkedLimit: '2 bags per passenger (up to 50 lbs each) handed to terminal porters',
    carryOnWeightLimit: 'No weight limit',
    checkedWeightLimit: '50 lbs (23 kg)',
    notes: 'Luggage tags must be stapled onto all checked bags before arriving at the cruise terminal.'
  }
];

export const tsa311Rules = {
  title: 'TSA 3-1-1 Liquids Rule (Security Checkpoint)',
  rule34oz: 'Containers must be 3.4 ounces (100 milliliters) or less per item.',
  rule1quart: 'All liquid containers must fit into ONE clear, quart-sized, zip-top plastic bag.',
  rule1bag: 'Only ONE quart-sized bag is allowed per passenger in carry-on luggage.',
  exemptions: [
    'Medications & inhalers (must be declared to TSA officer at checkpoint)',
    'Infant formula, breast milk, and baby food in reasonable quantities for children',
    'Duty-free liquids purchased after the security checkpoint (must be in tamper-evident bag)'
  ],
  lithiumBatteryRule: 'CRITICAL SAFETY RULE: Loose lithium-ion batteries and portable power banks MUST NEVER be placed in checked luggage. They must stay in your carry-on bag with terminals protected.'
};

export const TravelAllowanceData = {
  airlineLimits,
  trainLimits,
  busLimits,
  cruiseLimits,
  carCapacities,
  tsa311Rules
};

export function getDefaultChecklistForMode(travelType: TravelType): GateCheckItem[] {
  const ts = Date.now();
  switch (travelType) {
    case 'TRAIN':
      return [
        { id: `gc-${ts}-1`, text: 'Valid Government Photo ID or Rail Ticket ready for all travelers', completed: false, required: true },
        { id: `gc-${ts}-2`, text: 'Train e-ticket / confirmation barcode saved offline', completed: false, required: true },
        { id: `gc-${ts}-3`, text: 'Luggage tagged with owner name and destination station', completed: false, required: true },
        { id: `gc-${ts}-4`, text: 'Valuables & laptop chargers packed in personal bag', completed: false, required: true },
        { id: `gc-${ts}-5`, text: 'Travel pillow, water bottle, and snacks easily accessible', completed: false, required: false }
      ];
    case 'BUS':
      return [
        { id: `gc-${ts}-1`, text: 'Valid Government Photo ID & Bus Ticket QR code ready', completed: false, required: true },
        { id: `gc-${ts}-2`, text: 'Bus transfer schedule and terminal address saved offline', completed: false, required: true },
        { id: `gc-${ts}-3`, text: 'Luggage tagged for undercarriage bus cargo hold', completed: false, required: true },
        { id: `gc-${ts}-4`, text: 'Medications, headphones, and power bank in personal carry bag', completed: false, required: true },
        { id: `gc-${ts}-5`, text: 'Reusable water bottle and travel blanket packed', completed: false, required: false }
      ];
    case 'CRUISE':
      return [
        { id: `gc-${ts}-1`, text: 'Valid Passport, cruise embarkation pass & embarkation docs ready', completed: false, required: true },
        { id: `gc-${ts}-2`, text: 'Ship luggage tags printed and stapled to checked bags', completed: false, required: true },
        { id: `gc-${ts}-3`, text: 'Carry-on bag packed with Day 1 swimsuits & change of clothes', completed: false, required: true },
        { id: `gc-${ts}-4`, text: 'All prescriptions, jewelry, and travel insurance docs in carry-on', completed: false, required: true },
        { id: `gc-${ts}-5`, text: 'Port arrival appointment time confirmed offline', completed: false, required: false }
      ];
    case 'CAR':
      return [
        { id: `gc-${ts}-1`, text: "Valid Driver's License, vehicle registration & auto insurance ready", completed: false, required: true },
        { id: `gc-${ts}-2`, text: 'Offline GPS maps downloaded for cellular dead zones', completed: false, required: true },
        { id: `gc-${ts}-3`, text: 'Emergency roadside kit, tire pressure gauge & jumper cables verified', completed: false, required: true },
        { id: `gc-${ts}-4`, text: 'Road trip snacks, hydration cooler & trash bags within reach', completed: false, required: true },
        { id: `gc-${ts}-5`, text: 'First-aid kit, flashlight, and sunglasses packed in center console', completed: false, required: false }
      ];
    case 'PLANE':
    default:
      return [
        { id: `gc-${ts}-1`, text: 'Valid Government Photo ID or Passport ready for all travelers', completed: false, required: true },
        { id: `gc-${ts}-2`, text: 'Boarding pass / reservation ticket saved offline', completed: false, required: true },
        { id: `gc-${ts}-3`, text: 'Power banks & spare lithium batteries in Carry-On', completed: false, required: true },
        { id: `gc-${ts}-4`, text: 'Luggage liquids under 3.4oz (100ml) in 1 quart bag', completed: false, required: true },
        { id: `gc-${ts}-5`, text: 'Kids / Family formula and medications declared at security', completed: false, required: false }
      ];
  }
}
