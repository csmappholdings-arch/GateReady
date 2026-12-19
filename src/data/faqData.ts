import { TRIAL_TERMS_EXACT } from './planEntitlements';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  UNVERIFIED_PERSONAL_DIM_COUNT
} from './airlineGuidesData';

export interface PlainFaqItem {
  id?: string;
  question: string;
  answer: string;
}

/**
 * Canonical visible FAQs shared verbatim by /faq (React + SSR) and FAQPage JSON-LD.
 */
export const MAIN_FAQS: PlainFaqItem[] = [
  {
    question: 'How do the free account and 7-day Platinum trial work?',
    answer: `GateReady is completely free to start. ${TRIAL_TERMS_EXACT} While the 7-day trial is active, all tiers and features are unlocked: unlimited trips, unlimited bags, suitcase tare deduction, smart bag rebalancing, and emergency QR luggage tags. Free starter access (1 active trip, 2 bags, baggage allowance lookup for ${ACTIVE_AIRLINE_COUNT} active airlines plus ${ARCHIVED_AIRLINE_COUNT} archived guide, and personal cloud sync) remains yours forever.`
  },
  {
    question: 'What happens at day 7 when the trial ends?',
    answer: `${TRIAL_TERMS_EXACT} Your lists remain saved in your account. You are never automatically charged or billed. If you wish to continue using Silver, Gold, or Platinum features, you can upgrade voluntarily via Stripe; otherwise, your packing lists and Free tier access continue indefinitely.`
  },
  {
    question: 'Are baggage fees exact or estimates?',
    answer: `Baggage fees shown in GateReady are estimates calculated from published airline fee tables covering ${TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries (${ACTIVE_AIRLINE_COUNT} active carriers, plus ${ARCHIVED_AIRLINE_COUNT} archived historical airline guide). Airlines frequently adjust luggage fees based on ticket class (Basic Economy vs Main Cabin vs Premium), route type (domestic vs transoceanic), frequent flyer status, and whether fees are prepaid online or paid at the airport ticket counter. Always confirm your specific allowance and fees on your airline's official booking confirmation or website before heading to the airport.`
  },
  {
    question: 'What happens to my packing list if I use GateReady without signing up?',
    answer: `If you use GateReady as a guest without creating an account, your packing lists and weight settings are saved strictly in your current browser's localStorage. They never touch our cloud servers. However, this means if you clear your browser cache, switch devices, or switch from private browsing mode, guest data cannot be recovered. Creating a free account syncs your lists safely to Firebase so you can open them on any device.`
  },
  {
    question: 'How does the TSA 3-1-1 & CATSA liquids checker work?',
    answer: `The GateReady liquids checker is a catalog and item-level rule reference tool, not a camera scanner or physical sensor. When you add toiletries or non-solid foods to a carry-on bag, GateReady compares printed container sizes against your departure country's security rule: US TSA 3-1-1 (≤ 3.4 fl oz / 100 mL inside 1 clear quart-sized zip-top bag) or Canadian CATSA (≤ 100 mL / 100 g including non-solid foods inside 1 clear, closed, resealable 1-liter plastic bag). US TSA and Canadian CATSA rules depend on departure country and are not interchangeable. GateReady provides planning guidance only—airport screening officers always make the final decision.`
  },
  {
    question: 'How does the referral program work?',
    answer: `GateReady has a straightforward, transparent referral program: Share your unique referral link with fellow travelers. When your friend signs up for a free account, they immediately receive 1 free month of the Platinum Plan (a CA$4.99 value). You also receive 1 free month of Platinum credited automatically to your account. Neither you nor your friend needs to enter a payment card or buy a plan to receive the referral credit.`
  },
  {
    question: 'How do I cancel a subscription, and how does the 14-day guarantee work?',
    answer: `All paid plans (Silver, Gold, Platinum) come with a 14-day money-back guarantee. If you decide GateReady isn't right for you within 14 days of subscribing, simply email us at csmappholdings@gmail.com with your account email or Stripe receipt, and we will issue a full refund. You can also cancel future renewals anytime via your Account menu → Manage subscription (Stripe Billing Portal), through your Stripe billing email receipt, or by contacting support.`
  },
  {
    question: 'Why does empty suitcase "tare weight" matter?',
    answer: `An empty carry-on suitcase defaults to 5.5 to 7.0 lbs (2.5 to 3.2 kg) in GateReady's fabric and hard-shell presets, while a checked suitcase defaults to 8.5 to 10.5 lbs (3.9 to 4.8 kg) empty and personal items run 1.5 to 3.0 lbs (0.7 to 1.4 kg). On carriers with strict weight limits (such as European and Asian airlines with 15.4 lb / 7 kg carry-on limits), the empty bag alone eats up 40% to 50% of your total weight allowance before you pack a single shirt. GateReady factors in empty tare weight so your bag matches what airport ticket counter scales actually weigh.`
  },
  {
    question: 'Which airlines are included in the allowance database?',
    answer: `GateReady includes ${TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries covering ${ACTIVE_AIRLINE_COUNT} active carriers (plus one archived historical guide for Spirit Airlines, which ceased flight operations May 2, 2026) across Canada, the US, Europe, Asia-Pacific, Latin America, and Africa—including Air Canada, WestJet, Porter, Delta, United, American Airlines, Southwest, British Airways, Air France, Lufthansa, Aer Lingus, Copa Airlines, LATAM Airlines, Ethiopian Airlines, Emirates, Singapore Airlines, IndiGo, Thai Airways, AirAsia, Air New Zealand, and many others.`
  },
  {
    question: 'How do I delete my account and my data?',
    answer: `You can permanently delete your account and all associated cloud data anytime directly inside GateReady under Settings → Preferences → "Delete Account & Erase Cloud Data". Deletion is immediate and permanent—it removes your profile, synced trips, checklists, Travel Wallet entries, and authentication record right away. Full details are in our Privacy Policy (/privacy/), and you can also email csmappholdings@gmail.com from your registered email address to request access, correction, or a portable copy of your data (answered within 30 days).`
  }
];

export interface TsaLiquidRuleRow {
  item: string;
  size: string;
  carryOnAllowed: 'Yes' | 'No (Checked Only)' | 'Exempt with Declaration';
  notes: string;
}

export const TSA_LIQUIDS_TABLE: TsaLiquidRuleRow[] = [
  {
    item: 'Travel Shampoo / Conditioner Bottle',
    size: '3.0 fl oz (89 mL)',
    carryOnAllowed: 'Yes',
    notes: 'At or below 3.4 fl oz (100 mL); pack in 1 clear quart-sized zip-top bag (US TSA) or 1 clear, closed, resealable 1 L bag (Canada CATSA).'
  },
  {
    item: 'Full-Size Sunscreen Lotion',
    size: '6.7 fl oz (200 mL)',
    carryOnAllowed: 'No (Checked Only)',
    notes: 'Container exceeds 3.4 fl oz (100 mL), even if partially empty. Pack in checked luggage.'
  },
  {
    item: 'Yogurt, Peanut Butter or Maple Syrup',
    size: '150 g / 150 mL',
    carryOnAllowed: 'No (Checked Only)',
    notes: 'Under both CATSA (100 mL / 100 g non-solid food cap) and TSA rules, spreadable or liquid foods over 100 mL / 3.4 fl oz must be checked.'
  },
  {
    item: 'Contact Lens Solution / Eyedrops',
    size: '4.0 fl oz (118 mL) Medical',
    carryOnAllowed: 'Exempt with Declaration',
    notes: 'Medically necessary liquids over 3.4 fl oz (100 mL) are exempt in reasonable quantities when declared separately at security.'
  },
  {
    item: 'Aerosol Deodorant / Dry Shampoo',
    size: '5.0 oz (148 mL)',
    carryOnAllowed: 'No (Checked Only)',
    notes: 'Aerosols over 3.4 fl oz / 100 mL must go in checked baggage under TSA, CATSA, and airline toiletry limits.'
  },
  {
    item: 'Hand Sanitizer Travel Bottle',
    size: '2.0 fl oz (59 mL)',
    carryOnAllowed: 'Yes',
    notes: 'Permitted inside your clear 1-quart zip-top bag (US TSA) or 1-liter resealable plastic bag (Canada CATSA).'
  },
  {
    item: 'Prescription Liquid Medication',
    size: 'Any prescribed size',
    carryOnAllowed: 'Exempt with Declaration',
    notes: 'Keep in carry-on with pharmacy label; separate from your liquids bag and declare to the TSA or CATSA screening officer.'
  },
  {
    item: 'Baby Formula / Breast Milk',
    size: 'Over 3.4 fl oz (100 mL)',
    carryOnAllowed: 'Exempt with Declaration',
    notes: 'Exempt in reasonable trip quantities under both TSA and CATSA rules; present separately for checkpoint screening.'
  },
  {
    item: 'Lip Balm / Solid Stick Deodorant',
    size: 'Solid',
    carryOnAllowed: 'Yes',
    notes: 'Non-gel solids are excluded from the 3-1-1 / 1 L liquids bag rule; spreadable gels, creams, and pastes are counted.'
  }
];

export const TSA_LIQUIDS_FAQS: PlainFaqItem[] = [
  {
    question: 'What does the US TSA 3-1-1 rule mean?',
    answer: 'For flights departing the United States, TSA 3-1-1 allows containers of 3.4 fl oz (100 mL) or less per item, packed inside 1 clear quart-sized zip-top plastic bag, with 1 bag permitted per passenger. TSA and CATSA rules depend on departure country and are not interchangeable, and TSA officers make the final checkpoint decision. Official rules: tsa.gov/travel/security-screening/liquids-aerosols-gels-rule.'
  },
  {
    question: 'What is the Canadian CATSA equivalent to TSA 3-1-1?',
    answer: 'For flights departing Canada, CATSA allows liquids, aerosols, gels, and non-solid foods (such as yogurt, spreads, or syrup) in containers of 100 mL or 100 g or less, fitting comfortably inside 1 clear, closed, resealable plastic bag with a maximum capacity of 1 liter (1 L) per passenger. CATSA and US TSA rules are separate national standards based on departure airport and are not interchangeable, and CATSA screening officers make the final decision. Official rules: catsa-acsta.gc.ca/en/what-can-bring/liquids-non-solid-food-personal-items.'
  },
  {
    question: 'Does container size or remaining liquid amount count?',
    answer: 'Screeners enforce the printed volume on the container itself. A half-empty 6.7 fl oz (200 mL) bottle can be rejected at security because the container capacity exceeds 3.4 fl oz (100 mL).'
  },
  {
    question: 'Does GateReady guarantee checkpoint clearance?',
    answer: 'No. GateReady is a list-based rule reference tool (not a camera scanner) that helps flag bottles over 3.4 fl oz (100 mL) before departure. Final security clearance decisions rest solely with TSA, CATSA, or local screening officers.'
  },
  {
    question: 'Which liquids are exempt from the 3.4 fl oz (100 mL) limit?',
    answer: 'Prescription liquid medications, essential medical liquids such as saline contact solution, and baby formula, breast milk, or toddler purées are exempt from the 3.4 fl oz (100 mL) limit in reasonable quantities under both TSA and CATSA when declared separately at the checkpoint.'
  }
];

export const CARRY_ON_FAQS: PlainFaqItem[] = [
  {
    question: 'Do airline carry-on dimensions include wheels and handles?',
    answer: 'Yes. Published carry-on sizer limits include wheels, top and side carry handles, and any overstuffed exterior pockets. A bag advertised as a 21-inch case can still fail a gate sizer if wheels add 1.5 inches.'
  },
  {
    question: 'Which airlines weigh carry-on bags vs allowing no weight limit?',
    answer: 'Legacy US and Canadian carriers such as Air Canada, WestJet, Delta, United, American Airlines, and Air Transat have no strict numeric carry-on weight limit as long as you can lift the bag unassisted. Porter Airlines (20 lbs), Lufthansa Group (17.6 lbs), and Asia-Pacific carriers like Singapore Airlines and Qantas (15.4 lbs / 7 kg) enforce strict weight caps.'
  },
  {
    question: 'Which fares exclude a full-size overhead carry-on bag?',
    answer: 'Air Canada Basic (North America and Sun routes), WestJet UltraBasic (Canada and US routes), United Basic Economy (most domestic flights), Frontier Basic, Ryanair non-Priority, easyJet standard, and Finnair Superlight limit you to an under-seat personal item unless you pay for an upgrade or overhead add-on.'
  },
  {
    question: 'How much does empty luggage tare weight take out of a carry-on cap?',
    answer: 'A soft-sided carry-on roller defaults to 5.5 lbs empty and a hard-shell carry-on spinner defaults to 7.0 lbs empty. On a 22 lb (10 kg) carry-on cap, a hard-shell case uses 32% of your limit before any clothes go in.'
  },
  {
    question: 'Does GateReady use a phone camera to measure my suitcase?',
    answer: `No. GateReady compares your selected bag profile and airline against published carrier sizer dimensions and weight caps from our verified reference database (${ACTIVE_AIRLINE_COUNT} active airlines plus ${ARCHIVED_AIRLINE_COUNT} archived guide).`
  }
];

export interface CapsulePackingItem {
  category: string;
  item: string;
  quantity: number;
  unitWeightLbs: number;
  unitVolumeLiters: number;
  notes: string;
  isKit?: boolean;
}

export const PACKING_7_DAY_CAPSULE: CapsulePackingItem[] = [
  { category: 'Tops (5)', item: 'Breathable T-Shirts / Polos / Blouses', quantity: 5, unitWeightLbs: 0.4, unitVolumeLiters: 1.2, notes: 'Quick-dry or neutral colors mix with every bottom' },
  { category: 'Bottoms (4)', item: 'Travel Chinos, Jeans & Shorts / Skirts', quantity: 4, unitWeightLbs: 1.0, unitVolumeLiters: 1.8, notes: 'Wear the heaviest pair (jeans) on the plane (~1.8 L saved)' },
  { category: 'Layers (3)', item: 'Packable Jacket, Cardigan & Sweater', quantity: 3, unitWeightLbs: 0.9, unitVolumeLiters: 2.2, notes: 'Wear outerwear onto the aircraft to save bag weight & ~2.2 L' },
  { category: 'Footwear (2)', item: 'Walking Sneakers + Casual Dinner Shoes', quantity: 2, unitWeightLbs: 1.6, unitVolumeLiters: 3.5, notes: 'Wear heaviest sneakers on travel day (~3.5 L saved); pack lighter pair' },
  { category: 'Dress / Swim (1)', item: 'Swimwear or Dressy Outfit Set', quantity: 1, unitWeightLbs: 0.6, unitVolumeLiters: 1.2, notes: 'Completes the 5-4-3-2-1 capsule without adding bulk' },
  { category: 'Essentials (8)', item: 'Undergarments & Socks (8 pairs)', quantity: 8, unitWeightLbs: 0.125, unitVolumeLiters: 0.3, notes: 'Nights + 1 spare set rolled in a single compression cube' },
  { category: 'TSA Liquids', item: '3-1-1 Quart Bag (Shampoo, Toothpaste, Cleanser ≤ 3.4 oz)', quantity: 1, unitWeightLbs: 1.1, unitVolumeLiters: 1.0, notes: 'Kept accessible at top of bag for screening (+1.0 L kit)', isKit: true },
  { category: 'Tech & Docs', item: 'Passport, Charger, Adapter & Power Bank', quantity: 1, unitWeightLbs: 1.4, unitVolumeLiters: 1.0, notes: 'Lithium power banks must travel in cabin carry-on, never checked (+1.0 L kit)', isKit: true }
];

export const PACKING_LIST_7_DAY_FAQS: PlainFaqItem[] = [
  {
    question: 'What is the 5-4-3-2-1 packing method for a 7-day carry-on trip?',
    answer: 'The 5-4-3-2-1 capsule packs 5 tops, 4 bottoms, 3 layering pieces, 2 pairs of shoes, and 1 swimwear or dressy set (plus 8 pairs of socks and underwear). Multiplying tops by bottoms by layers yields up to 60 distinct outfit combinations from just 14 core clothing items.'
  },
  {
    question: 'How much does a 7-day carry-on capsule weigh and pack by volume?',
    answer: 'The 5-4-3-2-1 wardrobe totals ~13.5 lbs and ~30.4 L estimated before travel-day worn items. Wearing your heaviest sneakers, jeans, and outerwear on the plane removes ~3.5 lbs and ~7.5 L, leaving ~10.0 lbs and ~22.9 L est. of packed clothing—or ~12.5 lbs and ~24.9 L est. with the 2.0 L TSA 3-1-1 & Tech kit (~66% of a 38 L fabric carry-on at 18.0 lbs gross with 5.5 lb tare, or ~71% of a 35 L hard-shell at 19.5 lbs gross with 7.0 lb tare), safely under 20 to 22 lb airline cabin caps.'
  },
  {
    question: 'What if my airline limits carry-ons to 15.4 lbs (7 kg)?',
    answer: 'Use a lightweight 5.5 lb fabric carry-on or 1.5 lb personal backpack, wear your heaviest sneakers, jeans, and jacket at boarding, and move tech chargers and toiletry pouch weight into your personal under-seat item.'
  },
  {
    question: 'Can I customize the 5-4-3-2-1 capsule inside GateReady?',
    answer: 'Yes. Inside any GateReady trip checklist, steppers let you adjust Tops, Bottoms, Layers, and Shoes dynamically and pack the generated capsule straight into your selected carry-on or checked bag with tare weight headroom updates as you pack.'
  }
];

export const PERSONAL_ITEM_FAQS: PlainFaqItem[] = [
  {
    question: 'What is the difference between a personal item and a carry-on bag?',
    answer: 'A personal item is a compact bag (backpack, purse, laptop bag, or tote) that fits completely under the seat in front of you and stays free on almost every ticket, including Basic and UltraBasic fares. A carry-on bag goes in the overhead bin and is frequently charged extra or excluded on ultra-low-cost and Basic fares.'
  },
  {
    question: 'What are the personal-item size limits for Flair, WestJet, Air Transat, Sun Country, and Air Canada?',
    answer: 'Audited limits: Air Canada and Flair Airlines allow 17 × 13 × 6 in (Flair 43 × 33 × 15 cm, max 15.5 lbs / 7 kg; Air Canada 43 × 33 × 16 cm), WestJet allows 16 × 13 × 6 in (41 × 33 × 15 cm), Air Transat allows 17 × 12 × 5 in (43 × 31 × 13 cm), and Sun Country allows 17 × 13 × 9 in (43 × 33 × 23 cm).'
  },
  {
    question: 'Do personal-item dimensions include wheels, handles, and straps?',
    answer: 'Yes. Airport gate sizers measure the entire bag envelope including wheels, handles, and overstuffed exterior pockets. A soft backpack slightly taller than 17 in can only pass if it compresses flat inside the metal sizer frame without forcing.'
  },
  {
    question: `Why do ${UNVERIFIED_PERSONAL_DIM_COUNT} airlines show no audited L × W × H dimensions in this checker?`,
    answer: 'Airlines such as Alaska Airlines, Hawaiian Airlines, Virgin Atlantic, ANA, Japan Airlines, Korean Air, Qantas, Qatar Airways, Etihad, Air India, Asiana, Ethiopian Airlines, Aeromexico, Air China, China Southern, China Eastern, IndiGo, Malaysia Airlines, EgyptAir, Saudia, Aegean Airlines, Gulf Air, and Jetstar do not publish uniform current L × W × H personal-item boxes in our audited table—so GateReady displays "No audited dimensions on file — check the airline\'s policy directly before travel" rather than inventing dimensions.'
  },
  {
    question: 'Which airlines enforce a weight limit on personal items?',
    answer: 'Most North American carriers do not weigh personal items, but strict caps apply elsewhere: Flair (15.5 lbs / 7 kg), Turkish Airlines (8.8 lbs / 4 kg), TAP Air Portugal & LOT (4.4 lbs / 2 kg), Etihad (11 lbs / 5 kg), Air India & IndiGo (6.6 lbs / 3 kg), Eva Air (11 lbs / 5 kg), British Airways (50 lbs / 23 kg), plus combined carry-on + personal weight pools on Air France/KLM (26.4 lbs / 12 kg), ANA/JAL/Korean Air (22 lbs / 10 kg), and Finnair (17.6 lbs / 8 kg).'
  }
];

export const POPULAR_BAGGAGE_FAQS: PlainFaqItem[] = [
  {
    id: 'flair-personal-item-size',
    question: 'How big can my Flair Airlines personal item be?',
    answer: 'Flair Airlines includes one free personal item up to 17 × 13 × 6 in (43 × 33 × 15 cm) and 15.5 lbs (7 kg) on every ticket. Check your bag dimensions in /personal-item-checker/ or /airlines/flair-airlines-baggage/.'
  },
  {
    id: 'air-canada-carry-on-size',
    question: 'What is Air Canada’s carry-on size and weight limit?',
    answer: 'Air Canada allows overhead carry-on bags up to 21.5 × 15.5 × 9 in (55 × 40 × 23 cm) including wheels and handles, with no fixed weight limit as long as you can lift it overhead unassisted (personal item: 17 × 13 × 6 in). See /airlines/air-canada-baggage/.'
  },
  {
    id: 'air-canada-basic-carry-on',
    question: 'Does Air Canada Basic fare allow a carry-on bag?',
    answer: 'On North America & Sun routes, Air Canada Basic includes one free underseat personal item (17 × 13 × 6 in) only—overhead carry-on bags require checking at the gate ($65 CAD). Basic transatlantic/international fares include an overhead carry-on bag.'
  },
  {
    id: 'westjet-ultrabasic-personal-item',
    question: 'What is WestJet UltraBasic’s personal-item limit and checked bag fee?',
    answer: 'WestJet UltraBasic allows one free personal item up to 16 × 13 × 6 in (41 × 33 × 15 cm) on Canada, US & Sun routes with no overhead carry-on; prepaid checked bags start at $50 CAD 1st / $75 CAD 2nd (Econo starts at $40 CAD prepaid). See /airlines/westjet-baggage/.'
  },
  {
    id: 'air-transat-carry-on-size',
    question: 'What are Air Transat’s personal item and carry-on dimensions?',
    answer: 'Air Transat permits an underseat personal item up to 17 × 12 × 5 in (43 × 31 × 13 cm) and an overhead carry-on up to 20 × 15.7 × 9 in (51 × 40 × 23 cm), slightly shorter than typical 21.5-inch rollers. Note Eco Budget excludes overhead carry-on on Canada, US & South routes (/airlines/air-transat-baggage/).'
  },
  {
    id: 'sun-country-personal-item-fee',
    question: 'Is a personal item free on Sun Country Airlines?',
    answer: 'Yes—Sun Country includes one free underseat personal item up to 17 × 13 × 9 in (43 × 33 × 23 cm). Overhead carry-on bags (up to 24 × 16 × 11 in, max 35 lbs / 15.9 kg) start at ~$30 USD online and checked bags (50 lbs) start at ~$35 USD online (/airlines/sun-country-airlines-baggage/).'
  },
  {
    id: 'porter-carry-on-limit',
    question: 'Does Porter Airlines weigh carry-on bags?',
    answer: 'Yes—Porter Airlines enforces a 20 lb (9 kg) limit on carry-on bags (21.5 × 15.5 × 9 in) for Standard/Reserve fares, and PorterClassic Basic includes only a 17 × 13 × 6 in underseat personal item (/airlines/porter-airlines-baggage/).'
  },
  {
    id: 'checked-bag-50lb-limit',
    question: 'What is the standard checked bag weight and size limit on major airlines?',
    answer: 'Most North American and European airlines cap standard Economy checked bags at 50 lbs (23 kg) and 62 linear inches (158 cm) L + W + H, though Frontier enforces a strict 40 lb (18.1 kg) limit. Business and First fares typically raise checked weight limits to 70 lbs (32 kg).'
  },
  {
    id: 'overweight-baggage-cost',
    question: 'How much do overweight bags cost between 51 and 70 lbs?',
    answer: 'On standard US and Canadian carriers (Air Canada, WestJet, Delta, United, American), checked bags between 51 and 70 lbs (23–32 kg) usually cost +$100 per bag each way, while 40 lb airlines like Frontier charge overweight tiers starting at 41 lbs (41–70 lbs).'
  },
  {
    id: 'british-airways-cabin-weight',
    question: 'What is British Airways’ carry-on and checked bag weight limit?',
    answer: 'British Airways allows both an overhead carry-on (22 × 18 × 10 in / 56 × 45 × 25 cm) and a personal item (16 × 12 × 6 in / 40 × 30 × 15 cm) up to 50 lbs (23 kg) each—one of Europe’s highest cabin caps—plus 50 lb (23 kg) standard Economy checked bags (/airlines/british-airways-baggage/).'
  },
  {
    id: 'ana-jal-combined-cabin-weight',
    question: 'How does the ANA and Japan Airlines 22 lb (10 kg) carry-on rule work?',
    answer: 'Both ANA and Japan Airlines pool your overhead carry-on and personal item under a single 22 lb (10 kg) combined cabin limit. Weighing both cabin bags together prevents surprises at check-in or boarding.'
  },
  {
    id: 'europe-asia-15lb-carry-on',
    question: 'Which airlines enforce a 15.4 lb (7 kg) or 17.6 lb (8 kg) carry-on weight limit?',
    answer: 'Many Asia-Pacific and Gulf carriers—including Singapore Airlines, Qantas, Cathay Pacific, Emirates, and IndiGo—cap carry-on luggage at 15.4 lbs (7 kg), while Lufthansa Group, SWISS, and Turkish Airlines enforce a strict 17.6 lb (8 kg) cap.'
  },
  {
    id: 'wheels-handles-bag-sizer',
    question: 'Do airline sizers include wheels and handles?',
    answer: 'Yes—published personal-item and carry-on dimensions always include wheels, top/side handles, and outer pockets. Measure your packed suitcase edge-to-edge before leaving home using our /carry-on-checker/ or /personal-item-checker/.'
  },
  {
    id: 'tsa-catsa-311-difference',
    question: 'Are US TSA 3-1-1 and Canadian CATSA liquid rules the same?',
    answer: 'Both cap containers at 3.4 fl oz / 100 mL per bottle, 1 clear bag per passenger, but US TSA specifies a 1-quart zip-top bag while Canadian CATSA specifies a closed resealable bag up to 1 L and explicitly counts non-solid foods under 100 g (/tsa-liquids-checker/).'
  },
  {
    id: 'empty-suitcase-tare-impact',
    question: 'How much does an empty suitcase weigh before packing?',
    answer: 'Typical empty tare weights average 1.5–3.0 lbs for a personal backpack, 5.5 lbs for a fabric carry-on, 7.0 lbs for a hard-shell carry-on, and 8.5–10.5 lbs for a large checked suitcase (/tare-weight/). To trim clothing weight for any 1–30 night trip, use our /outfit-calculator/.'
  },
  {
    id: 'calculator-estimate-accuracy',
    question: 'How do I estimate checked bag fees for my specific fare and route?',
    answer: 'Open GateReady’s free /baggage-fee-calculator/ (or any per-airline calculator page), pick your airline, route region, and fare family, and compare prepaid online estimates before booking—always confirm final fees on your ticket confirmation.'
  },
  {
    id: 'spirit-airlines-archived-status',
    question: 'Why is Spirit Airlines marked Archived in GateReady?',
    answer: `Spirit Airlines ceased flight operations on May 2, 2026; GateReady retains its entry strictly as an archived historical reference among our ${TOTAL_AIRLINE_POLICY_ENTRIES} policy entries (${ACTIVE_AIRLINE_COUNT} active carriers + ${ARCHIVED_AIRLINE_COUNT} archived guide).`
  }
];

export const OUTFIT_CALCULATOR_FAQS: PlainFaqItem[] = [
  {
    question: 'How many outfits do I need for 3, 5, or 7 nights?',
    answer: 'Use the 3-2-1 rule for 1–3 nights (3 tops, 2 bottoms, 1 layer), the 3-3-3 method for 4–5 nights (3 tops, 3 bottoms, 3 layers), and the 5-4-3-2-1 capsule for 6+ nights (5 tops, 4 bottoms, 3 layers, 2 pairs of shoes, and 1 swimwear or dressy set).'
  },
  {
    question: 'How does mid-trip laundry change packing quantities?',
    answer: 'Washing once mid-trip lowers both garment counts and bag weight—for example, a 4-night casual stay drops from 3 tops, 3 bottoms, 3 layers, and 5 undergarment sets down to 2 tops, 2 bottoms, 2 layers, and 3 sets, saving ~2.9 lbs.'
  },
  {
    question: 'Does outfit rotation sync with bag weight scales inside GateReady?',
    answer: 'Yes. Inside any trip checklist, reassigning tops, bottoms, or layers across days immediately updates required capsule totals and feeds GateReady’s standard weight scales and tare deduction math.'
  }
];
