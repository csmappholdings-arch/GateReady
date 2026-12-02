import { AirportHubEntry, GateZone, TerminalAmenity, TerminalLayoutType, TerminalSchematic } from './terminalHubsTypes';
import { haversineMeters } from '../utils/terminalGeo';

export type RawAmenityInput = Omit<TerminalAmenity, 'distancesFromZones'> & {
  distancesFromZones?: Record<string, number>;
};

export interface RawTerminalInput extends Omit<TerminalSchematic, 'amenities'> {
  amenities: RawAmenityInput[];
}

export interface RawHubInput extends Omit<AirportHubEntry, 'terminals'> {
  terminals: RawTerminalInput[];
}

function estimateLayoutDistance(
  zone: GateZone,
  amenity: RawAmenityInput,
  allZones: GateZone[],
  layoutType: TerminalLayoutType
): number {
  const homeZone = allZones.find((z) => z.id === amenity.zoneId) || zone;
  if (zone.id === homeZone.id) {
    const pctOffset = Math.hypot(amenity.xPercent - zone.xPercent, amenity.yPercent - zone.yPercent);
    return Math.max(25, Math.min(85, Math.round(25 + pctOffset * 2.2)));
  }

  const physicalMeters = haversineMeters(zone.lat, zone.lng, homeZone.lat, homeZone.lng);
  const offsetMeters = Math.round(Math.hypot(amenity.xPercent - homeZone.xPercent, amenity.yPercent - homeZone.yPercent) * 1.5);
  // Satellite/APM concourses add practical vertical/shuttle transfer buffer
  const transferBuffer = layoutType === 'T_SATELLITE' ? 110 : 40;
  return Math.max(60, Math.round(physicalMeters + offsetMeters * 0.4 + (physicalMeters > 200 ? transferBuffer : 0)));
}

export function hydrateHubs(rawHubs: RawHubInput[]): AirportHubEntry[] {
  return rawHubs.map((hub) => ({
    ...hub,
    terminals: hub.terminals.map((term) => ({
      ...term,
      amenities: term.amenities.map((am) => {
        const distances: Record<string, number> = {};
        for (const zone of term.gateZones) {
          if (am.distancesFromZones && typeof am.distancesFromZones[zone.id] === 'number') {
            distances[zone.id] = am.distancesFromZones[zone.id];
          } else {
            distances[zone.id] = estimateLayoutDistance(zone, am, term.gateZones, term.layoutType);
          }
        }
        return {
          ...am,
          distancesFromZones: distances
        };
      })
    }))
  }));
}
