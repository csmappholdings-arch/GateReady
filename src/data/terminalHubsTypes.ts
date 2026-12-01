export type HubRegion = 'NORTH_AMERICA' | 'EUROPE' | 'ASIA';
export type AmenityCategory = 'WATER' | 'RESTROOM' | 'POWER';
export type TerminalLayoutType = 'LINEAR' | 'DUAL_PIER' | 'T_SATELLITE' | 'CONCOURSE_Y';

export interface GateZone {
  id: string;
  label: string;
  labelFr: string;
  gateRange: string;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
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
  terminalName: string;
  terminalNameFr: string;
  layoutType: TerminalLayoutType;
  airsideNote: string;
  airsideNoteFr: string;
  securityCheckpointLabel: string;
  securityCheckpointLabelFr: string;
  gateZones: GateZone[];
  amenities: TerminalAmenity[];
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
  verifiedDate: '2026-12-01';
  aliases: string[];
  terminals: TerminalSchematic[];
}

export interface ClosestAmenityResult {
  category: AmenityCategory;
  amenity: TerminalAmenity;
  meters: number;
  walkMinutes: number;
}
