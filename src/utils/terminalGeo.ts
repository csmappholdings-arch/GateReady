import {
  AirportHubEntry,
  GateZone,
  TerminalAmenity,
  TerminalSchematic
} from '../data/terminalHubsTypes';
import { clampPointToTerminalShape } from '../data/terminalOsmLayouts';

const EARTH_RADIUS_M = 6371000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_M * c);
}

export function bearingDegrees(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dLambda = toRad(lng2 - lng1);
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  const theta = Math.atan2(y, x);
  return (toDeg(theta) + 360) % 360;
}

export function compassDirectionLabel(deg: number, isFr: boolean): string {
  const norm = ((deg % 360) + 360) % 360;
  const idx = Math.round(norm / 45) % 8;
  const en = ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'];
  const fr = ['le nord', 'le nord-est', 'l’est', 'le sud-est', 'le sud', 'le sud-ouest', 'l’ouest', 'le nord-ouest'];
  return isFr ? fr[idx] : en[idx];
}

export function shortCompassCode(deg: number, isFr: boolean): string {
  const norm = ((deg % 360) + 360) % 360;
  const idx = Math.round(norm / 45) % 8;
  const en = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const fr = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  return isFr ? fr[idx] : en[idx];
}

export interface NearestTerminalMatch {
  hub: AirportHubEntry;
  terminal: TerminalSchematic;
  distanceMeters: number;
  withinAirportBoundary: boolean;
}

export function findNearestCoveredTerminal(
  lat: number,
  lng: number,
  hubs: AirportHubEntry[]
): NearestTerminalMatch | null {
  let best: NearestTerminalMatch | null = null;
  for (const hub of hubs) {
    for (const terminal of hub.terminals) {
      const dist = haversineMeters(lat, lng, terminal.centerLat, terminal.centerLng);
      if (!best || dist < best.distanceMeters) {
        best = {
          hub,
          terminal,
          distanceMeters: dist,
          withinAirportBoundary: dist <= 25000
        };
      }
    }
  }
  return best;
}

export interface InterpolatedMarker {
  xPercent: number;
  yPercent: number;
  nearestZone: GateZone;
  nearestZoneDistanceMeters: number;
}

/**
 * Interpolates a traveler's approximate (xPercent, yPercent) position on the schematic
 * using inverse-distance weighting across the terminal's real-world gate-zone anchors.
 */
export function interpolateSchematicPosition(
  lat: number,
  lng: number,
  terminal: TerminalSchematic
): InterpolatedMarker {
  const zones = terminal.gateZones;
  if (zones.length === 0) {
    return {
      xPercent: 50,
      yPercent: 50,
      nearestZone: {
        id: 'center',
        label: 'Center',
        labelFr: 'Centre',
        gateRange: '',
        xPercent: 50,
        yPercent: 50,
        widthPercent: 20,
        lat: terminal.centerLat,
        lng: terminal.centerLng
      },
      nearestZoneDistanceMeters: 0
    };
  }

  let nearestZone = zones[0];
  let minDist = haversineMeters(lat, lng, zones[0].lat, zones[0].lng);

  const weights: Array<{ zone: GateZone; dist: number; weight: number }> = [];
  for (const z of zones) {
    const dist = haversineMeters(lat, lng, z.lat, z.lng);
    if (dist < minDist) {
      minDist = dist;
      nearestZone = z;
    }
    const clampedDist = Math.max(15, dist);
    weights.push({ zone: z, dist, weight: 1 / (clampedDist * clampedDist) });
  }

  const totalWeight = weights.reduce((acc, item) => acc + item.weight, 0);
  const idwX = weights.reduce((acc, item) => acc + item.zone.xPercent * item.weight, 0) / totalWeight;
  const idwY = weights.reduce((acc, item) => acc + item.zone.yPercent * item.weight, 0) / totalWeight;

  let blendedX = idwX;
  let blendedY = idwY;

  // Blend in bilinear OSM geoBounds projection oriented by terminal compassDeg
  if (terminal.geoBounds) {
    const { minLat, maxLat, minLng, maxLng } = terminal.geoBounds;
    const latSpan = Math.max(0.0004, maxLat - minLat);
    const lngSpan = Math.max(0.0004, maxLng - minLng);
    const normEast = Math.min(1, Math.max(0, (lng - minLng) / lngSpan)) - 0.5;
    const normNorth = Math.min(1, Math.max(0, (lat - minLat) / latSpan)) - 0.5;
    const theta = toRad(terminal.compassDeg ?? 0);
    const rotX = normEast * Math.cos(theta) - normNorth * Math.sin(theta);
    const rotY = -(normEast * Math.sin(theta) + normNorth * Math.cos(theta));
    const boundsX = 50 + rotX * 76;
    const boundsY = 50 + rotY * 68;
    blendedX = idwX * 0.72 + boundsX * 0.28;
    blendedY = idwY * 0.72 + boundsY * 0.28;
  }

  const clamped = clampPointToTerminalShape(blendedX, blendedY, terminal);

  return {
    xPercent: clamped.x,
    yPercent: clamped.y,
    nearestZone,
    nearestZoneDistanceMeters: minDist
  };
}

/**
 * Estimates schematic-to-meters scale from real gate-zone pairs inside a terminal
 * so moving or dragging the traveler pin updates distances consistently.
 */
export function estimateMetersFromMarker(
  markerX: number,
  markerY: number,
  amenity: TerminalAmenity,
  terminal: TerminalSchematic
): number {
  const zones = terminal.gateZones;
  if (zones.length === 0) return 60;

  let nearestZone = zones[0];
  let bestSchematicDist = Math.hypot(markerX - zones[0].xPercent, markerY - zones[0].yPercent);
  for (const z of zones.slice(1)) {
    const d = Math.hypot(markerX - z.xPercent, markerY - z.yPercent);
    if (d < bestSchematicDist) {
      bestSchematicDist = d;
      nearestZone = z;
    }
  }

  // If marker is essentially snapped to a gate zone (< 2.5% schematic delta), use the curated zone distance directly
  if (bestSchematicDist < 2.5 && amenity.distancesFromZones[nearestZone.id] != null) {
    return amenity.distancesFromZones[nearestZone.id];
  }

  // Derive meters-per-schematic-percent from real distances between zones and amenities
  let metersPerPct = 5.5;
  if (zones.length >= 2) {
    const zA = zones[0];
    const zB = zones[zones.length - 1];
    const pctSpan = Math.hypot(zA.xPercent - zB.xPercent, zA.yPercent - zB.yPercent);
    const realSpan = haversineMeters(zA.lat, zA.lng, zB.lat, zB.lng);
    if (pctSpan > 5 && realSpan > 30) {
      metersPerPct = Math.min(11, Math.max(3.5, realSpan / pctSpan));
    }
  }

  const amenityDeltaPct = Math.hypot(markerX - amenity.xPercent, markerY - amenity.yPercent);
  const directMeters = Math.round(amenityDeltaPct * metersPerPct);
  const baselineDist = amenity.distancesFromZones[nearestZone.id] ?? directMeters;

  // Blend smoothly near zone anchors for consistency with published zone-distance tables
  if (bestSchematicDist < 8) {
    const ratio = bestSchematicDist / 8;
    return Math.max(15, Math.round(baselineDist * (1 - ratio * 0.45) + directMeters * (ratio * 0.45)));
  }

  return Math.max(15, directMeters);
}

/**
 * Estimates real-world compass bearing between the traveler's schematic marker
 * (anchored via nearest gate zone) and target amenity (anchored via its zone).
 * Returns static directional guidance (or turn-relative when live device heading is active).
 */
export function buildDirectionGuidance(
  markerX: number,
  markerY: number,
  amenity: TerminalAmenity,
  terminal: TerminalSchematic,
  deviceHeadingDeg: number | null,
  isFr: boolean
): {
  compassDeg: number;
  shortCardinal: string;
  guidanceText: string;
} {
  // Approximate marker lat/lng via IDW across gateZones
  const zones = terminal.gateZones;
  let estLat = terminal.centerLat;
  let estLng = terminal.centerLng;
  if (zones.length > 0) {
    let wSum = 0;
    let latSum = 0;
    let lngSum = 0;
    for (const z of zones) {
      const d = Math.max(1, Math.hypot(markerX - z.xPercent, markerY - z.yPercent));
      const w = 1 / (d * d);
      wSum += w;
      latSum += z.lat * w;
      lngSum += z.lng * w;
    }
    estLat = latSum / wSum;
    estLng = lngSum / wSum;
  }

  const targetZone = zones.find((z) => z.id === amenity.zoneId) || zones[0];
  let targetLat = targetZone ? targetZone.lat : terminal.centerLat;
  let targetLng = targetZone ? targetZone.lng : terminal.centerLng;
  if (targetZone) {
    // Nudge slightly from zone center toward amenity schematic offset (~1.8m per percent)
    const dPctX = amenity.xPercent - targetZone.xPercent;
    const dPctY = targetZone.yPercent - amenity.yPercent;
    targetLat += (dPctY * 2.5) / 111320;
    targetLng += (dPctX * 2.5) / (111320 * Math.cos(toRad(targetZone.lat)));
  }

  const compassDeg = bearingDegrees(estLat, estLng, targetLat, targetLng);
  const shortCardinal = shortCompassCode(compassDeg, isFr);
  const dirLabel = compassDirectionLabel(compassDeg, isFr);
  const zoneSign = isFr ? amenity.zoneLabelFr : amenity.zoneLabel;

  if (deviceHeadingDeg !== null && Number.isFinite(deviceHeadingDeg)) {
    const rel = ((compassDeg - deviceHeadingDeg + 540) % 360) - 180;
    let turnText = '';
    if (Math.abs(rel) <= 25) {
      turnText = isFr ? 'Tout droit devant vous' : 'Straight ahead';
    } else if (rel > 25 && rel <= 65) {
      turnText = isFr ? 'Légèrement à droite' : 'Bear right';
    } else if (rel > 65 && rel <= 125) {
      turnText = isFr ? 'À votre droite' : 'Turn right';
    } else if (rel < -25 && rel >= -65) {
      turnText = isFr ? 'Légèrement à gauche' : 'Bear left';
    } else if (rel < -65 && rel >= -125) {
      turnText = isFr ? 'À votre gauche' : 'Turn left';
    } else {
      turnText = isFr ? 'Derrière vous' : 'Behind you';
    }
    return {
      compassDeg: Math.round(compassDeg),
      shortCardinal,
      guidanceText: isFr
        ? `${turnText} (cap ${shortCardinal}) — suivre ${zoneSign}`
        : `${turnText} (heading ${shortCardinal}) — follow ${zoneSign} signs`
    };
  }

  return {
    compassDeg: Math.round(compassDeg),
    shortCardinal,
    guidanceText: isFr
      ? `Dirigez-vous vers ${dirLabel} (${shortCardinal}) — ${zoneSign}`
      : `Head ${dirLabel} (${shortCardinal}) toward ${zoneSign}`
  };
}
