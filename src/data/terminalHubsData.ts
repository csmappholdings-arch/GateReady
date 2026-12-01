import {
  AirportHubEntry,
  AmenityCategory,
  ClosestAmenityResult,
  GateZone,
  HubRegion,
  TerminalAmenity,
  TerminalLayoutType,
  TerminalSchematic
} from './terminalHubsTypes';
import { NORTH_AMERICA_HUBS } from './terminalHubsNA';
import { EUROPE_HUBS } from './terminalHubsEU';
import { ASIA_HUBS } from './terminalHubsAsia';

export type {
  AirportHubEntry,
  AmenityCategory,
  ClosestAmenityResult,
  GateZone,
  HubRegion,
  TerminalAmenity,
  TerminalLayoutType,
  TerminalSchematic
};

export const FREE_PREVIEW_HUB_CODE = 'LHR';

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

export const TERMINAL_HUB_BY_CODE: Record<string, AirportHubEntry> = Object.fromEntries(
  ALL_TERMINAL_HUBS.map((hub) => [hub.code, hub])
);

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

  // 1. Check explicit parenthesized IATA code e.g. "Toronto (YYZ)" or "London Heathrow (LHR)"
  const parenMatch = raw.match(/\(([A-Za-z]{3})\)/);
  if (parenMatch) {
    const code = parenMatch[1].toUpperCase();
    if (TERMINAL_HUB_BY_CODE[code]) {
      return TERMINAL_HUB_BY_CODE[code];
    }
  }

  // 2. Check standalone 3-letter IATA token
  const upperTokens = raw.toUpperCase().match(/\b[A-Z]{3}\b/g);
  if (upperTokens) {
    for (const token of upperTokens) {
      if (TERMINAL_HUB_BY_CODE[token]) {
        return TERMINAL_HUB_BY_CODE[token];
      }
    }
  }

  // 3. Exact normalized match across all hubs first (prevents e.g. 'dub' matching 'dubai')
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

  // 4. Substring match on full city/airport names (length >= 4) or word-boundary alias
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
      ...hub.terminals.flatMap((t) => [t.terminalName, t.terminalNameFr])
    ]
      .map(normalizeText)
      .join(' ');
    return haystack.includes(q);
  });
}

export function estimateWalkMinutes(meters: number): number {
  return Math.max(1, Math.round(meters / 80));
}

export function computeClosestAmenities(
  terminal: TerminalSchematic,
  zoneId: string
): ClosestAmenityResult[] {
  const categories: AmenityCategory[] = ['WATER', 'RESTROOM', 'POWER'];
  const results: ClosestAmenityResult[] = [];

  for (const category of categories) {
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
