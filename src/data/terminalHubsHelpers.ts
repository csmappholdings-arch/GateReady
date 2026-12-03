import {
  AirportHubEntry,
  GateZone,
  SchematicPoint,
  TerminalAmenity,
  TerminalLayoutType,
  TerminalSchematic
} from './terminalHubsTypes';
import { haversineMeters } from '../utils/terminalGeo';
import {
  TERMINAL_OSM_BLUEPRINTS,
  deriveGeoBounds,
  isPointInTerminalShape,
  resolveAmenityPositionInBlueprint
} from './terminalOsmLayouts';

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
  const offsetMeters = Math.round(
    Math.hypot(amenity.xPercent - homeZone.xPercent, amenity.yPercent - homeZone.yPercent) * 1.5
  );
  // Satellite/APM concourses add practical vertical/shuttle transfer buffer
  const transferBuffer = layoutType === 'SATELLITE' ? 110 : 40;
  return Math.max(
    60,
    Math.round(physicalMeters + offsetMeters * 0.4 + (physicalMeters > 200 ? transferBuffer : 0))
  );
}

export function hydrateHubs(rawHubs: RawHubInput[]): AirportHubEntry[] {
  return rawHubs.map((hub) => ({
    ...hub,
    terminals: hub.terminals.map((term) => {
      const blueprint = TERMINAL_OSM_BLUEPRINTS[term.id];
      const hydratedZones: GateZone[] = term.gateZones.map((zone) => {
        const spec = blueprint?.zones[zone.id];
        if (!spec) return zone;
        return {
          ...zone,
          armRect: spec.armRect,
          armPolygon: spec.armPolygon,
          labelPoint: spec.labelPoint,
          gates: spec.gates,
          xPercent: spec.xPercent,
          yPercent: spec.yPercent,
          widthPercent: spec.widthPercent
        };
      });

      const baseTerminal: TerminalSchematic = {
        ...term,
        gateZones: hydratedZones,
        amenities: [],
        compassDeg: blueprint?.compassDeg ?? 0,
        geoBounds: blueprint?.geoBounds ?? deriveGeoBounds(hydratedZones, term.centerLat, term.centerLng),
        terminalBody: blueprint?.terminalBody,
        connectors: blueprint?.connectors
      };

      const placedCoords: SchematicPoint[] = [];

      const hydratedAmenities: TerminalAmenity[] = term.amenities.map((am) => {
        const preferLandside =
          am.category === 'EXITS_GROUND' ||
          (am.category === 'BAGGAGE' &&
            /arrival|luggage|storage|consigne|baggage hall|arriv/i.test(`${am.name} ${am.zoneLabel}`));

        let coords: SchematicPoint = { x: am.xPercent, y: am.yPercent };
        if (blueprint) {
          coords = resolveAmenityPositionInBlueprint(
            am.xPercent,
            am.yPercent,
            am.zoneId,
            preferLandside,
            baseTerminal,
            placedCoords
          );
          if (!isPointInTerminalShape(coords.x, coords.y, baseTerminal)) {
            const fallbackZone = hydratedZones.find((z) => z.id === am.zoneId) || hydratedZones[0];
            coords = { x: fallbackZone?.xPercent ?? 50, y: fallbackZone?.yPercent ?? 50 };
          }
          placedCoords.push(coords);
        }

        const distances: Record<string, number> = {};
        for (const zone of hydratedZones) {
          if (am.distancesFromZones && typeof am.distancesFromZones[zone.id] === 'number') {
            distances[zone.id] = am.distancesFromZones[zone.id];
          } else {
            distances[zone.id] = estimateLayoutDistance(
              zone,
              { ...am, xPercent: coords.x, yPercent: coords.y },
              hydratedZones,
              term.layoutType
            );
          }
        }

        return {
          ...am,
          xPercent: coords.x,
          yPercent: coords.y,
          distancesFromZones: distances
        };
      });

      return {
        ...baseTerminal,
        amenities: hydratedAmenities
      };
    })
  }));
}
