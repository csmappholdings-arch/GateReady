export type HubRegion = 'NORTH_AMERICA' | 'EUROPE' | 'ASIA';

export type AmenityCategory =
  | 'WATER'
  | 'RESTROOM'
  | 'POWER'
  | 'LOUNGE'
  | 'FOOD_COFFEE'
  | 'PHARMACY'
  | 'NURSING'
  | 'PRAYER'
  | 'KIDS_PLAY'
  | 'PET_RELIEF'
  | 'SMOKING'
  | 'ATM_CURRENCY'
  | 'CHARGING'
  | 'INFO_TRANSIT'
  | 'BAGGAGE'
  | 'EXITS_GROUND';

export const ALL_AMENITY_CATEGORIES: AmenityCategory[] = [
  'WATER',
  'RESTROOM',
  'POWER',
  'CHARGING',
  'LOUNGE',
  'FOOD_COFFEE',
  'PHARMACY',
  'NURSING',
  'PRAYER',
  'KIDS_PLAY',
  'PET_RELIEF',
  'SMOKING',
  'ATM_CURRENCY',
  'INFO_TRANSIT',
  'BAGGAGE',
  'EXITS_GROUND'
];

export type TerminalLayoutType = 'LINEAR' | 'DUAL_WING' | 'SATELLITE' | 'Y_HUB';

export interface SchematicPoint {
  x: number;
  y: number;
}

export interface SchematicRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GatePin {
  num: string;
  x: number;
  y: number;
  zoneId: string;
  side?: 'top' | 'bottom' | 'left' | 'right';
}

export interface TerminalBodyGeometry {
  bounds: SchematicRect;
  polygon?: SchematicPoint[];
  landsideEdge: 'top' | 'bottom' | 'left' | 'right';
  landsideLabel: string;
  landsideLabelFr: string;
  checkInPoint: SchematicPoint;
  securityPoint: SchematicPoint;
  baggagePoint?: SchematicPoint;
  transitLabel?: string;
  transitLabelFr?: string;
}

export interface TerminalConnector {
  points: SchematicPoint[];
  width: number;
  label: string;
  labelFr: string;
  isUnderground?: boolean;
}

export interface TerminalGeoBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface GateZone {
  id: string;
  label: string;
  labelFr: string;
  gateRange: string;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  /** Real-world WGS84 anchor latitude for approximate browser-location tie-in. */
  lat: number;
  /** Real-world WGS84 anchor longitude for approximate browser-location tie-in. */
  lng: number;
  /** Hydrated connected OSM wing geometry (percentage canvas 0..100). */
  armRect?: SchematicRect;
  armPolygon?: SchematicPoint[];
  labelPoint?: SchematicPoint;
  gates?: GatePin[];
}

export interface TerminalAmenity {
  id: string;
  category: AmenityCategory;
  name: string;
  nameFr: string;
  zoneId: string;
  zoneLabel: string;
  zoneLabelFr: string;
  locationDescription: string;
  locationDescriptionFr: string;
  notes?: string;
  notesFr?: string;
  isAccessible?: boolean;
  hasBabyChanging?: boolean;
  isColdFiltered?: boolean;
  xPercent: number;
  yPercent: number;
  /** Layout-derived walking distance in metres from each gate zone ID in this terminal. */
  distancesFromZones: Record<string, number>;
}

export interface TerminalSchematic {
  id: string;
  /** Canonical URL slug under /terminal-maps/<slug> */
  slug: string;
  terminalName: string;
  terminalNameFr: string;
  layoutType: TerminalLayoutType;
  /** Real-world WGS84 center coordinates of the terminal concourse. */
  centerLat: number;
  centerLng: number;
  /** True only for London Heathrow Terminal 5 (lhr-t5) free preview. */
  isFreePreview?: boolean;
  airsideNote: string;
  airsideNoteFr: string;
  securityCheckpointLabel: string;
  securityCheckpointLabelFr: string;
  gateZones: GateZone[];
  amenities: TerminalAmenity[];
  /** Screen-up true bearing (degrees clockwise from North, 0 = North up). */
  compassDeg?: number;
  /** Real-world OSM terminal footprint bounding box for georeferencing. */
  geoBounds?: TerminalGeoBounds;
  /** Connected main terminal building envelope & landside/security landmarks. */
  terminalBody?: TerminalBodyGeometry;
  /** Solid labeled architectural concourse connectors / underground shuttles. */
  connectors?: TerminalConnector[];
}

export interface AirportHubEntry {
  code: string;
  city: string;
  cityFr: string;
  country: string;
  countryFr: string;
  airportName: string;
  airportNameFr: string;
  region: HubRegion;
  isFreePreview?: boolean;
  verifiedDate: '2026-12-01' | '2026-12-02';
  aliases: string[];
  terminals: TerminalSchematic[];
}

export interface ClosestAmenityResult {
  category: AmenityCategory;
  amenity: TerminalAmenity;
  meters: number;
  walkMinutes: number;
}

export interface TerminalPageEntry {
  hub: AirportHubEntry;
  terminal: TerminalSchematic;
  slug: string;
  canonicalPath: string;
  isFreePreview: boolean;
}
