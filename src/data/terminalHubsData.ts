import {
  ALL_AMENITY_CATEGORIES,
  AirportHubEntry,
  AmenityCategory,
  ClosestAmenityResult,
  GateZone,
  HubRegion,
  TerminalAmenity,
  TerminalLayoutType,
  TerminalPageEntry,
  TerminalSchematic
} from './terminalHubsTypes';
import { NORTH_AMERICA_HUBS } from './terminalHubsNA';
import { EUROPE_HUBS } from './terminalHubsEU';
import { ASIA_HUBS } from './terminalHubsAsia';
import { isPointInTerminalShape } from './terminalOsmLayouts';

export type {
  AirportHubEntry,
  AmenityCategory,
  ClosestAmenityResult,
  GateZone,
  HubRegion,
  TerminalAmenity,
  TerminalLayoutType,
  TerminalPageEntry,
  TerminalSchematic
};

export { ALL_AMENITY_CATEGORIES };

export const FREE_PREVIEW_HUB_CODE = 'LHR';
export const FREE_PREVIEW_TERMINAL_ID = 'lhr-t5';

export function isTerminalFreePreview(
  hub?: AirportHubEntry | null,
  terminal?: TerminalSchematic | null
): boolean {
  if (!hub || !terminal) return false;
  if (typeof terminal.isFreePreview === 'boolean') {
    return terminal.isFreePreview;
  }
  return hub.code === FREE_PREVIEW_HUB_CODE && terminal.id === FREE_PREVIEW_TERMINAL_ID;
}

export const HUB_REGIONS: Array<{
  id: HubRegion;
  label: string;
  labelFr: string;
  count: number;
}> = [
  { id: 'NORTH_AMERICA', label: 'North America', labelFr: 'Amérique du Nord', count: NORTH_AMERICA_HUBS.length },
  { id: 'EUROPE', label: 'Europe', labelFr: 'Europe', count: EUROPE_HUBS.length },
  { id: 'ASIA', label: 'Asia', labelFr: 'Asie', count: ASIA_HUBS.length }
];

export const ALL_TERMINAL_HUBS: AirportHubEntry[] = [
  ...NORTH_AMERICA_HUBS,
  ...EUROPE_HUBS,
  ...ASIA_HUBS
];

export const TERMINAL_HUB_COUNT = ALL_TERMINAL_HUBS.length;

export const TERMINAL_HUB_BY_CODE: Record<string, AirportHubEntry> = Object.fromEntries(
  ALL_TERMINAL_HUBS.map((hub) => [hub.code, hub])
);

export const ALL_TERMINAL_PAGES: TerminalPageEntry[] = ALL_TERMINAL_HUBS.flatMap((hub) =>
  hub.terminals.map((terminal) => ({
    hub,
    terminal,
    slug: terminal.slug,
    canonicalPath: `/terminal-maps/${terminal.slug}`,
    isFreePreview: isTerminalFreePreview(hub, terminal)
  }))
);

export const TERMINAL_COUNT = ALL_TERMINAL_PAGES.length;

export const TERMINAL_PAGE_BY_SLUG: Record<string, TerminalPageEntry> = Object.fromEntries(
  ALL_TERMINAL_PAGES.map((entry) => [entry.slug, entry])
);

export function getTerminalPageBySlug(slug: string): TerminalPageEntry | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  return TERMINAL_PAGE_BY_SLUG[clean];
}

export interface CategoryMeta {
  id: AmenityCategory;
  label: string;
  labelFr: string;
  shortLabel: string;
  shortLabelFr: string;
}

export const AMENITY_CATEGORY_META: Record<AmenityCategory, CategoryMeta> = {
  WATER: { id: 'WATER', label: 'Water Bottle Refill', labelFr: 'Eau potable', shortLabel: 'Water', shortLabelFr: 'Eau' },
  RESTROOM: { id: 'RESTROOM', label: 'Restrooms', labelFr: 'Toilettes', shortLabel: 'Restrooms', shortLabelFr: 'Toilettes' },
  POWER: { id: 'POWER', label: 'Power & Workstations', labelFr: 'Prises & travail', shortLabel: 'Power', shortLabelFr: 'Prises' },
  CHARGING: { id: 'CHARGING', label: 'Charging Stations', labelFr: 'Bornes recharge', shortLabel: 'Charging', shortLabelFr: 'Recharge' },
  LOUNGE: { id: 'LOUNGE', label: 'Airport Lounges', labelFr: 'Salons d’aéroport', shortLabel: 'Lounges', shortLabelFr: 'Salons' },
  FOOD_COFFEE: { id: 'FOOD_COFFEE', label: 'Food & Coffee', labelFr: 'Restauration & café', shortLabel: 'Food/Coffee', shortLabelFr: 'Restos' },
  PHARMACY: { id: 'PHARMACY', label: 'Pharmacy & Medical', labelFr: 'Pharmacie & soins', shortLabel: 'Pharmacy', shortLabelFr: 'Pharmacie' },
  NURSING: { id: 'NURSING', label: 'Nursing & Baby Care', labelFr: 'Allaitement & bébé', shortLabel: 'Nursing', shortLabelFr: 'Bébé' },
  PRAYER: { id: 'PRAYER', label: 'Prayer / Quiet Room', labelFr: 'Prière / calme', shortLabel: 'Prayer', shortLabelFr: 'Prière' },
  KIDS_PLAY: { id: 'KIDS_PLAY', label: 'Kids Play Area', labelFr: 'Aire de jeux enfants', shortLabel: 'Kids Play', shortLabelFr: 'Jeux' },
  PET_RELIEF: { id: 'PET_RELIEF', label: 'Pet Relief Area', labelFr: 'Aire pour animaux', shortLabel: 'Pet Relief', shortLabelFr: 'Animaux' },
  SMOKING: { id: 'SMOKING', label: 'Smoking Area', labelFr: 'Zone fumeurs', shortLabel: 'Smoking', shortLabelFr: 'Fumeurs' },
  ATM_CURRENCY: { id: 'ATM_CURRENCY', label: 'ATMs & Currency', labelFr: 'Guichets & change', shortLabel: 'ATM / FX', shortLabelFr: 'Change' },
  INFO_TRANSIT: { id: 'INFO_TRANSIT', label: 'Info & Connections', labelFr: 'Info & correspondances', shortLabel: 'Info', shortLabelFr: 'Info' },
  BAGGAGE: { id: 'BAGGAGE', label: 'Baggage & Storage', labelFr: 'Bagages & consigne', shortLabel: 'Baggage', shortLabelFr: 'Bagages' },
  EXITS_GROUND: { id: 'EXITS_GROUND', label: 'Rail & Ground Exits', labelFr: 'Trains & sorties', shortLabel: 'Transit Exit', shortLabelFr: 'Transports' }
};

export function getPresentCategories(terminal: TerminalSchematic): AmenityCategory[] {
  const present = new Set<AmenityCategory>();
  for (const am of terminal.amenities) {
    present.add(am.category);
  }
  return ALL_AMENITY_CATEGORIES.filter((cat) => present.has(cat));
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function resolveCoveredHubForLocation(location?: string | null): AirportHubEntry | null {
  if (!location || !location.trim()) return null;

  const raw = location.trim();

  const parenMatch = raw.match(/\(([A-Za-z]{3})\)/);
  if (parenMatch) {
    const code = parenMatch[1].toUpperCase();
    if (TERMINAL_HUB_BY_CODE[code]) {
      return TERMINAL_HUB_BY_CODE[code];
    }
  }

  const upperTokens = raw.toUpperCase().match(/\b[A-Z]{3}\b/g);
  if (upperTokens) {
    for (const token of upperTokens) {
      if (TERMINAL_HUB_BY_CODE[token]) {
        return TERMINAL_HUB_BY_CODE[token];
      }
    }
  }

  const norm = normalizeText(raw);
  if (!norm) return null;

  for (const hub of ALL_TERMINAL_HUBS) {
    const candidates = [
      hub.city,
      hub.cityFr,
      hub.airportName,
      hub.airportNameFr,
      ...hub.aliases
    ].map(normalizeText);

    if (candidates.some((c) => norm === c)) {
      return hub;
    }
  }

  for (const hub of ALL_TERMINAL_HUBS) {
    const candidates = [
      hub.city,
      hub.cityFr,
      hub.airportName,
      hub.airportNameFr,
      ...hub.aliases.filter((a) => normalizeText(a).length >= 4)
    ].map(normalizeText);

    if (candidates.some((c) => c.length >= 4 && norm.includes(c))) {
      return hub;
    }
  }

  return null;
}

export function searchTerminalHubs(query: string, region?: HubRegion | 'ALL'): AirportHubEntry[] {
  const pool = region && region !== 'ALL'
    ? ALL_TERMINAL_HUBS.filter((h) => h.region === region)
    : ALL_TERMINAL_HUBS;

  const q = normalizeText(query || '');
  if (!q) return pool;

  return pool.filter((hub) => {
    const haystack = [
      hub.code,
      hub.city,
      hub.cityFr,
      hub.country,
      hub.countryFr,
      hub.airportName,
      hub.airportNameFr,
      ...hub.aliases,
      ...hub.terminals.flatMap((t) => [t.terminalName, t.terminalNameFr, t.slug])
    ]
      .map(normalizeText)
      .join(' ');
    return haystack.includes(q);
  });
}

export { isPointInTerminalShape };

export function estimateWalkMinutes(meters: number): number {
  return Math.max(1, Math.round(meters / 80));
}

export function getNearestGateForAmenity(
  amenity: TerminalAmenity,
  terminal: TerminalSchematic,
  isFr: boolean
): { gateNum: string | null; anchorLabel: string } {
  const homeZone = terminal.gateZones.find((z) => z.id === amenity.zoneId);
  const candidateGates =
    homeZone?.gates && homeZone.gates.length > 0
      ? homeZone.gates
      : terminal.gateZones.flatMap((z) => z.gates || []);

  if (candidateGates.length === 0) {
    return {
      gateNum: null,
      anchorLabel: isFr
        ? terminal.securityCheckpointLabelFr
        : terminal.securityCheckpointLabel
    };
  }

  let bestGate = candidateGates[0];
  let bestDistSq =
    (amenity.xPercent - bestGate.x) ** 2 + (amenity.yPercent - bestGate.y) ** 2;

  for (const g of candidateGates.slice(1)) {
    const d2 = (amenity.xPercent - g.x) ** 2 + (amenity.yPercent - g.y) ** 2;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestGate = g;
    }
  }

  return {
    gateNum: bestGate.num,
    anchorLabel: isFr ? `près de la porte ${bestGate.num}` : `near Gate ${bestGate.num}`
  };
}

export function computeClosestAmenities(
  terminal: TerminalSchematic,
  zoneId: string,
  categories?: AmenityCategory[]
): ClosestAmenityResult[] {
  const targetCategories = categories || getPresentCategories(terminal);
  const results: ClosestAmenityResult[] = [];

  for (const category of targetCategories) {
    const matching = terminal.amenities.filter((a) => a.category === category);
    if (matching.length === 0) continue;

    let bestAmenity = matching[0];
    let bestMeters = matching[0].distancesFromZones[zoneId] ?? 9999;

    for (const amenity of matching.slice(1)) {
      const dist = amenity.distancesFromZones[zoneId] ?? 9999;
      if (dist < bestMeters) {
        bestMeters = dist;
        bestAmenity = amenity;
      }
    }

    results.push({
      category,
      amenity: bestAmenity,
      meters: bestMeters,
      walkMinutes: estimateWalkMinutes(bestMeters)
    });
  }

  return results;
}

export interface AirlineGuideLinkRef {
  id: string;
  slug: string;
  name: string;
  nameFr: string;
}

export const HUB_BASED_AIRLINES: Record<string, AirlineGuideLinkRef[]> = {
  YYZ: [
    { id: 'aircanada', slug: 'air-canada-baggage', name: 'Air Canada', nameFr: 'Air Canada' },
    { id: 'westjet', slug: 'westjet-baggage', name: 'WestJet', nameFr: 'WestJet' },
    { id: 'porter', slug: 'porter-airlines-baggage', name: 'Porter Airlines', nameFr: 'Porter Airlines' }
  ],
  YVR: [
    { id: 'aircanada', slug: 'air-canada-baggage', name: 'Air Canada', nameFr: 'Air Canada' },
    { id: 'westjet', slug: 'westjet-baggage', name: 'WestJet', nameFr: 'WestJet' }
  ],
  YUL: [
    { id: 'aircanada', slug: 'air-canada-baggage', name: 'Air Canada', nameFr: 'Air Canada' },
    { id: 'airtransat', slug: 'air-transat-baggage', name: 'Air Transat', nameFr: 'Air Transat' }
  ],
  JFK: [
    { id: 'delta', slug: 'delta-air-lines-baggage', name: 'Delta Air Lines', nameFr: 'Delta Air Lines' },
    { id: 'american', slug: 'american-airlines-baggage', name: 'American Airlines', nameFr: 'American Airlines' },
    { id: 'jetblue', slug: 'jetblue-airways-baggage', name: 'JetBlue Airways', nameFr: 'JetBlue Airways' }
  ],
  ATL: [{ id: 'delta', slug: 'delta-air-lines-baggage', name: 'Delta Air Lines', nameFr: 'Delta Air Lines' }],
  ORD: [{ id: 'united', slug: 'united-airlines-baggage', name: 'United Airlines', nameFr: 'United Airlines' }],
  EWR: [{ id: 'united', slug: 'united-airlines-baggage', name: 'United Airlines', nameFr: 'United Airlines' }],
  DFW: [{ id: 'american', slug: 'american-airlines-baggage', name: 'American Airlines', nameFr: 'American Airlines' }],
  IAH: [{ id: 'united', slug: 'united-airlines-baggage', name: 'United Airlines', nameFr: 'United Airlines' }],
  LAX: [
    { id: 'united', slug: 'united-airlines-baggage', name: 'United Airlines', nameFr: 'United Airlines' },
    { id: 'american', slug: 'american-airlines-baggage', name: 'American Airlines', nameFr: 'American Airlines' }
  ],
  SFO: [{ id: 'united', slug: 'united-airlines-baggage', name: 'United Airlines', nameFr: 'United Airlines' }],
  MIA: [{ id: 'american', slug: 'american-airlines-baggage', name: 'American Airlines', nameFr: 'American Airlines' }],
  DEN: [
    { id: 'united', slug: 'united-airlines-baggage', name: 'United Airlines', nameFr: 'United Airlines' },
    { id: 'southwest', slug: 'southwest-airlines-baggage', name: 'Southwest Airlines', nameFr: 'Southwest Airlines' }
  ],
  SEA: [{ id: 'alaska', slug: 'alaska-airlines-baggage', name: 'Alaska Airlines', nameFr: 'Alaska Airlines' }],
  MEX: [{ id: 'aeromexico', slug: 'aeromexico-baggage', name: 'Aeroméxico', nameFr: 'Aeroméxico' }],
  LHR: [
    { id: 'britishairways', slug: 'british-airways-baggage', name: 'British Airways', nameFr: 'British Airways' },
    { id: 'virgin', slug: 'virgin-atlantic-baggage', name: 'Virgin Atlantic', nameFr: 'Virgin Atlantic' }
  ],
  CDG: [{ id: 'airfrance_klm', slug: 'air-france-klm-baggage', name: 'Air France / KLM', nameFr: 'Air France / KLM' }],
  AMS: [{ id: 'airfrance_klm', slug: 'air-france-klm-baggage', name: 'Air France / KLM', nameFr: 'Air France / KLM' }],
  FRA: [{ id: 'lufthansa', slug: 'lufthansa-baggage', name: 'Lufthansa Group', nameFr: 'Groupe Lufthansa' }],
  MUC: [{ id: 'lufthansa', slug: 'lufthansa-baggage', name: 'Lufthansa Group', nameFr: 'Groupe Lufthansa' }],
  ZRH: [{ id: 'lufthansa', slug: 'lufthansa-baggage', name: 'SWISS / Lufthansa Group', nameFr: 'SWISS / Groupe Lufthansa' }],
  VIE: [{ id: 'lufthansa', slug: 'lufthansa-baggage', name: 'Austrian / Lufthansa Group', nameFr: 'Austrian / Groupe Lufthansa' }],
  MAD: [{ id: 'iberia', slug: 'iberia-baggage', name: 'Iberia', nameFr: 'Iberia' }],
  FCO: [{ id: 'ita', slug: 'ita-airways-baggage', name: 'ITA Airways', nameFr: 'ITA Airways' }],
  DUB: [{ id: 'aerlingus', slug: 'aer-lingus-baggage', name: 'Aer Lingus', nameFr: 'Aer Lingus' }],
  LIS: [{ id: 'tap', slug: 'tap-air-portugal-baggage', name: 'TAP Air Portugal', nameFr: 'TAP Air Portugal' }],
  IST: [{ id: 'turkish', slug: 'turkish-airlines-baggage', name: 'Turkish Airlines', nameFr: 'Turkish Airlines' }],
  CPH: [{ id: 'sas', slug: 'sas-baggage', name: 'SAS Scandinavian Airlines', nameFr: 'Scandinavian Airlines (SAS)' }],
  HND: [
    { id: 'ana', slug: 'ana-baggage', name: 'All Nippon Airways (ANA)', nameFr: 'All Nippon Airways (ANA)' },
    { id: 'jal', slug: 'japan-airlines-baggage', name: 'Japan Airlines (JAL)', nameFr: 'Japan Airlines (JAL)' }
  ],
  KIX: [
    { id: 'ana', slug: 'ana-baggage', name: 'All Nippon Airways (ANA)', nameFr: 'All Nippon Airways (ANA)' },
    { id: 'jal', slug: 'japan-airlines-baggage', name: 'Japan Airlines (JAL)', nameFr: 'Japan Airlines (JAL)' }
  ],
  ICN: [
    { id: 'koreanair', slug: 'korean-air-baggage', name: 'Korean Air', nameFr: 'Korean Air' },
    { id: 'asiana', slug: 'asiana-airlines-baggage', name: 'Asiana Airlines', nameFr: 'Asiana Airlines' }
  ],
  PEK: [{ id: 'airchina', slug: 'air-china-baggage', name: 'Air China', nameFr: 'Air China' }],
  PVG: [{ id: 'chinaeastern', slug: 'china-eastern-airlines-baggage', name: 'China Eastern Airlines', nameFr: 'China Eastern Airlines' }],
  HKG: [{ id: 'cathay', slug: 'cathay-pacific-baggage', name: 'Cathay Pacific', nameFr: 'Cathay Pacific' }],
  TPE: [
    { id: 'eva', slug: 'eva-air-baggage', name: 'EVA Air', nameFr: 'EVA Air' },
    { id: 'chinaairlines', slug: 'china-airlines-baggage', name: 'China Airlines', nameFr: 'China Airlines' }
  ],
  SIN: [{ id: 'singapore', slug: 'singapore-airlines-baggage', name: 'Singapore Airlines', nameFr: 'Singapore Airlines' }],
  DEL: [
    { id: 'airindia', slug: 'air-india-baggage', name: 'Air India', nameFr: 'Air India' },
    { id: 'indigo', slug: 'indigo-baggage', name: 'IndiGo', nameFr: 'IndiGo' }
  ],
  BOM: [
    { id: 'airindia', slug: 'air-india-baggage', name: 'Air India', nameFr: 'Air India' },
    { id: 'indigo', slug: 'indigo-baggage', name: 'IndiGo', nameFr: 'IndiGo' }
  ],
  DXB: [{ id: 'emirates', slug: 'emirates-baggage', name: 'Emirates', nameFr: 'Emirates' }],
  DOH: [{ id: 'qatar', slug: 'qatar-airways-baggage', name: 'Qatar Airways', nameFr: 'Qatar Airways' }],
  MNL: [{ id: 'philippineairlines', slug: 'philippine-airlines-baggage', name: 'Philippine Airlines', nameFr: 'Philippine Airlines' }]
};

export interface AirlinePrimaryHubLink {
  hubCode: string;
  terminalSlug: string;
  airportName: string;
  airportNameFr: string;
  city: string;
  cityFr: string;
  terminalLabel: string;
  terminalLabelFr: string;
}

const AIRLINE_PRIMARY_TERMINAL_SLUG: Record<string, string> = {
  aircanada: 'toronto-pearson-terminal-1',
  westjet: 'vancouver-international-terminal',
  porter: 'toronto-pearson-terminal-1',
  airtransat: 'montreal-trudeau-terminal',
  delta: 'atlanta-concourse-f',
  american: 'dallas-fort-worth-terminal-d',
  united: 'chicago-ohare-terminal-5',
  southwest: 'denver-concourse-b',
  jetblue: 'jfk-terminal-4',
  alaska: 'seattle-tacoma-main-terminal',
  britishairways: 'london-heathrow-terminal-5',
  virgin: 'london-heathrow-terminal-3',
  airfrance_klm: 'paris-cdg-terminal-2e',
  lufthansa: 'frankfurt-terminal-1',
  turkish: 'istanbul-airport-terminal',
  iberia: 'madrid-barajas-terminal-4',
  sas: 'copenhagen-terminal-3',
  ita: 'rome-fiumicino-terminal-3',
  tap: 'lisbon-terminal-1',
  aerlingus: 'dublin-terminal-2',
  singapore: 'singapore-changi-terminal-1',
  ana: 'tokyo-haneda-terminal-3',
  jal: 'tokyo-haneda-terminal-3',
  cathay: 'hong-kong-terminal-1',
  koreanair: 'seoul-incheon-terminal-1',
  asiana: 'seoul-incheon-terminal-1',
  eva: 'taipei-taoyuan-terminal-2',
  chinaairlines: 'taipei-taoyuan-terminal-2',
  emirates: 'dubai-terminal-3',
  qatar: 'doha-hamad-terminal',
  airindia: 'delhi-terminal-3',
  indigo: 'mumbai-terminal-2',
  aeromexico: 'mexico-city-terminal-1',
  philippineairlines: 'manila-terminal-1',
  airchina: 'beijing-capital-terminal-3',
  chinaeastern: 'shanghai-pudong-terminal-1'
};

export function getHubTerminalForAirline(airlineId: string): AirlinePrimaryHubLink | null {
  const slug = AIRLINE_PRIMARY_TERMINAL_SLUG[airlineId];
  if (!slug) return null;
  const page = getTerminalPageBySlug(slug);
  if (!page) return null;
  const shortTerm = page.terminal.terminalName.split(' (')[0];
  const shortTermFr = page.terminal.terminalNameFr.split(' (')[0];
  return {
    hubCode: page.hub.code,
    terminalSlug: page.slug,
    airportName: page.hub.airportName,
    airportNameFr: page.hub.airportNameFr,
    city: page.hub.city,
    cityFr: page.hub.cityFr,
    terminalLabel: shortTerm,
    terminalLabelFr: shortTermFr
  };
}

export function getNeighbouringTerminalPages(entry: TerminalPageEntry, limit = 4): TerminalPageEntry[] {
  const sameRegion = ALL_TERMINAL_PAGES.filter(
    (p) => p.slug !== entry.slug && p.hub.region === entry.hub.region
  );
  // Put sibling terminal of same airport first if it exists
  const sorted = [
    ...sameRegion.filter((p) => p.hub.code === entry.hub.code),
    ...sameRegion.filter((p) => p.hub.code !== entry.hub.code)
  ];
  return sorted.slice(0, limit);
}

export function buildTerminalQuickAnswer(entry: TerminalPageEntry, lang: 'en' | 'fr'): string {
  const { hub, terminal } = entry;
  const waterCount = terminal.amenities.filter((a) => a.category === 'WATER').length;
  const firstWater = terminal.amenities.find((a) => a.category === 'WATER');
  const firstPower = terminal.amenities.find((a) => a.category === 'POWER' || a.category === 'CHARGING');
  const firstLounge = terminal.amenities.find((a) => a.category === 'LOUNGE');
  const firstExit = terminal.amenities.find((a) => a.category === 'EXITS_GROUND');
  const zonesCount = terminal.gateZones.length;
  const shortTerm = lang === 'fr' ? terminal.terminalNameFr.split(' (')[0] : terminal.terminalName.split(' (')[0];

  if (lang === 'fr') {
    const parts = [
      `${shortTerm} de ${hub.airportNameFr} (${hub.code}) comprend ${zonesCount} zones d’embarquement principales après ${terminal.securityCheckpointLabelFr}.`
    ];
    if (firstWater) {
      parts.push(`${waterCount} point(s) de remplissage d’eau sont cartographiés, notamment ${firstWater.zoneLabelFr}.`);
    }
    if (firstPower) {
      parts.push(`Prises de courant et recharge : ${firstPower.nameFr}.`);
    }
    if (firstLounge) {
      parts.push(`Salons : ${firstLounge.nameFr}.`);
    }
    if (firstExit) {
      parts.push(`Liaison terrestre : ${firstExit.nameFr}.`);
    }
    return parts.join(' ');
  }

  const parts = [
    `${shortTerm} at ${hub.airportName} (${hub.code}) spans ${zonesCount} main gate zones past ${terminal.securityCheckpointLabel}.`
  ];
  if (firstWater) {
    parts.push(`${waterCount} water refill point(s) are mapped airside, including ${firstWater.zoneLabel}.`);
  }
  if (firstPower) {
    parts.push(`Power outlets: ${firstPower.name}.`);
  }
  if (firstLounge) {
    parts.push(`Lounges include ${firstLounge.name}.`);
  }
  if (firstExit) {
    parts.push(`Rail & ground exit: ${firstExit.name}.`);
  }
  return parts.join(' ');
}

export function buildTerminalFaqs(entry: TerminalPageEntry, lang: 'en' | 'fr'): Array<{ q: string; a: string }> {
  const { hub, terminal } = entry;
  const shortTerm = lang === 'fr' ? terminal.terminalNameFr.split(' (')[0] : terminal.terminalName.split(' (')[0];
  const waters = terminal.amenities.filter((a) => a.category === 'WATER');
  const power = terminal.amenities.find((a) => a.category === 'POWER' || a.category === 'CHARGING');
  const lounge = terminal.amenities.find((a) => a.category === 'LOUNGE');
  const ground = terminal.amenities.find((a) => a.category === 'EXITS_GROUND');
  const nursing = terminal.amenities.find((a) => a.category === 'NURSING');
  const restrooms = terminal.amenities.filter((a) => a.category === 'RESTROOM');

  if (lang === 'fr') {
    const faqs: Array<{ q: string; a: string }> = [
      {
        q: `Où remplir ma gourde d’eau potable dans ${shortTerm} à ${hub.code} ?`,
        a: waters.length > 0
          ? `Après ${terminal.securityCheckpointLabelFr}, vous trouverez des fontaines d’eau potable notamment à : ${waters.map((w) => `${w.nameFr} (${w.zoneLabelFr})`).join(' ; ')}.`
          : `Des points d’eau potable gratuits se trouvent près des principaux blocs sanitaires après le contrôle de sûreté.`
      },
      {
        q: `Où trouver des toilettes accessibles et des espaces bébé dans ${shortTerm} (${hub.code}) ?`,
        a: `${restrooms.map((r) => `${r.nameFr} (${r.zoneLabelFr})`).join(' ; ')}.${nursing ? ` Salles d’allaitement dédiées : ${nursing.nameFr} (${nursing.zoneLabelFr}).` : ''}`
      },
      {
        q: `Comment recharger mes appareils et quels types de prises trouve-t-on à ${hub.code} ?`,
        a: power
          ? `${power.nameFr} (${power.zoneLabelFr}) : ${power.locationDescriptionFr}`
          : `Des comptoirs de travail avec prises électriques et ports USB sont répartis dans les zones d’embarquement.`
      },
      {
        q: `Comment se repérer entre les zones d’embarquement de ${shortTerm} à ${hub.airportNameFr} ?`,
        a: `${terminal.airsideNoteFr} Les distances affichées dans l’outil GateReady sont estimées à partir du plan du terminal et doivent toujours être vérifiées avec la signalisation de l’aéroport.`
      }
    ];
    if (lounge || ground) {
      faqs.push({
        q: `Quels salons et transports terrestres desservent ${shortTerm} à ${hub.code} ?`,
        a: [
          lounge ? `Salons : ${lounge.nameFr} (${lounge.zoneLabelFr}).` : '',
          ground ? `Transports : ${ground.nameFr} (${ground.zoneLabelFr}).` : ''
        ].filter(Boolean).join(' ')
      });
    }
    return faqs;
  }

  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `Where are water bottle refill stations in ${hub.code} ${shortTerm}?`,
      a: waters.length > 0
        ? `Past ${terminal.securityCheckpointLabel}, mapped drinking water refill stations include ${waters.map((w) => `${w.name} (${w.zoneLabel})`).join('; ')}.`
        : `Drinking water refill fountains are located alongside central airside washroom blocks.`
    },
    {
      q: `Where are accessible restrooms and family care rooms at ${hub.airportName} ${shortTerm}?`,
      a: `${restrooms.map((r) => `${r.name} (${r.zoneLabel})`).join('; ')}.${nursing ? ` Dedicated nursing rooms: ${nursing.name} (${nursing.zoneLabel}).` : ''}`
    },
    {
      q: `Where can I find power outlets and USB charging at ${hub.code} ${shortTerm}?`,
      a: power
        ? `${power.name} (${power.zoneLabel}): ${power.locationDescription}`
        : `Work counters and seat-integrated power outlets are positioned across the gate concourses.`
    },
    {
      q: `How do passengers move between gate zones in ${hub.code} ${shortTerm}?`,
      a: `${terminal.airsideNote} Walking distances and times in GateReady are estimates derived from the terminal layout — always check official airport signage for live gate changes.`
    }
  ];
  if (lounge || ground) {
    faqs.push({
      q: `Which lounges and rail/ground transit serve ${hub.code} ${shortTerm}?`,
      a: [
        lounge ? `Lounges: ${lounge.name} (${lounge.zoneLabel}).` : '',
        ground ? `Ground transit: ${ground.name} (${ground.zoneLabel}).` : ''
      ].filter(Boolean).join(' ')
    });
  }
  return faqs;
}
