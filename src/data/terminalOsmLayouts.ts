import {
  GatePin,
  GateZone,
  SchematicPoint,
  SchematicRect,
  TerminalBodyGeometry,
  TerminalConnector,
  TerminalGeoBounds,
  TerminalSchematic
} from './terminalHubsTypes';

export interface ZoneGeometrySpec {
  armRect?: SchematicRect;
  armPolygon?: SchematicPoint[];
  labelPoint: SchematicPoint;
  gates: GatePin[];
  xPercent: number;
  yPercent: number;
  widthPercent: number;
}

export interface TerminalOsmBlueprint {
  compassDeg: number;
  geoBounds?: TerminalGeoBounds;
  terminalBody: TerminalBodyGeometry;
  connectors?: TerminalConnector[];
  zones: Record<string, ZoneGeometrySpec>;
}

export function rectToPolygon(r: SchematicRect): SchematicPoint[] {
  return [
    { x: r.x, y: r.y },
    { x: r.x + r.width, y: r.y },
    { x: r.x + r.width, y: r.y + r.height },
    { x: r.x, y: r.y + r.height }
  ];
}

export function polygonCentroid(poly: SchematicPoint[]): SchematicPoint {
  if (poly.length === 0) return { x: 50, y: 50 };
  const sum = poly.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
  return {
    x: Number((sum.x / poly.length).toFixed(1)),
    y: Number((sum.y / poly.length).toFixed(1))
  };
}

export function isPointInPolygon(x: number, y: number, poly: SchematicPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;

    const intersect =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi === 0 ? 1e-9 : yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isPointInRect(x: number, y: number, r: SchematicRect, inset = 0): boolean {
  return (
    x >= r.x + inset &&
    x <= r.x + r.width - inset &&
    y >= r.y + inset &&
    y <= r.y + r.height - inset
  );
}

function distToSegmentSq(px: number, py: number, a: SchematicPoint, b: SchematicPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (dx === 0 && dy === 0) return (px - a.x) ** 2 + (py - a.y) ** 2;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy)));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return (px - projX) ** 2 + (py - projY) ** 2;
}

export function isPointInZone(x: number, y: number, zone: GateZone): boolean {
  if (zone.armPolygon && zone.armPolygon.length >= 3) {
    return isPointInPolygon(x, y, zone.armPolygon);
  }
  if (zone.armRect) {
    return isPointInRect(x, y, zone.armRect);
  }
  return false;
}

export function isPointInTerminalShape(x: number, y: number, terminal: TerminalSchematic): boolean {
  const body = terminal.terminalBody;
  if (body) {
    if (body.polygon && body.polygon.length >= 3 && isPointInPolygon(x, y, body.polygon)) {
      return true;
    }
    if (isPointInRect(x, y, body.bounds)) {
      return true;
    }
  }
  for (const zone of terminal.gateZones) {
    if (isPointInZone(x, y, zone)) {
      return true;
    }
  }
  if (terminal.connectors) {
    for (const c of terminal.connectors) {
      const halfW = Math.max(1.8, c.width * 0.5);
      for (let i = 0; i < c.points.length - 1; i++) {
        if (distToSegmentSq(x, y, c.points[i], c.points[i + 1]) <= halfW * halfW) {
          return true;
        }
      }
    }
  }
  return false;
}

/** Generate evenly spaced gates along a line segment from p1 to p2 */
function lineGates(
  zoneId: string,
  nums: string[],
  p1: SchematicPoint,
  p2: SchematicPoint,
  side?: 'top' | 'bottom' | 'left' | 'right'
): GatePin[] {
  if (nums.length === 0) return [];
  if (nums.length === 1) {
    return [{ num: nums[0], x: p1.x, y: p1.y, zoneId, side }];
  }
  return nums.map((num, i) => {
    const t = i / (nums.length - 1);
    return {
      num,
      x: Number((p1.x + (p2.x - p1.x) * t).toFixed(1)),
      y: Number((p1.y + (p2.y - p1.y) * t).toFixed(1)),
      zoneId,
      side
    };
  });
}

function rotatedWingPolygon(
  cx: number,
  cy: number,
  length: number,
  width: number,
  angleDeg: number
): SchematicPoint[] {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const nx = -uy * (width / 2);
  const ny = ux * (width / 2);
  const ex = cx + ux * length;
  const ey = cy + uy * length;
  return [
    { x: Number((cx + nx).toFixed(1)), y: Number((cy + ny).toFixed(1)) },
    { x: Number((ex + nx).toFixed(1)), y: Number((ey + ny).toFixed(1)) },
    { x: Number((ex - nx).toFixed(1)), y: Number((ey - ny).toFixed(1)) },
    { x: Number((cx - nx).toFixed(1)), y: Number((cy - ny).toFixed(1)) }
  ];
}

function angledGates(
  zoneId: string,
  nums: string[],
  start: SchematicPoint,
  end: SchematicPoint,
  offsetNormal: number
): GatePin[] {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * offsetNormal;
  const ny = (dx / len) * offsetNormal;
  return nums.map((num, idx) => {
    const t = nums.length === 1 ? 0.5 : idx / (nums.length - 1);
    return {
      num,
      x: Number((start.x + dx * t + nx).toFixed(1)),
      y: Number((start.y + dy * t + ny).toFixed(1)),
      zoneId
    };
  });
}

/**
 * Generates candidate sample points strictly inside a target zone (or terminalBody for landside exits/baggage),
 * choosing a clear non-overlapping interior coordinate.
 */
export function resolveAmenityPositionInBlueprint(
  legacyX: number,
  legacyY: number,
  targetZoneId: string,
  preferLandsideBody: boolean,
  terminal: TerminalSchematic,
  existingPoints: SchematicPoint[]
): SchematicPoint {
  const zone = terminal.gateZones.find((z) => z.id === targetZoneId);
  const body = terminal.terminalBody;

  const isInsidePreferred = (px: number, py: number): boolean => {
    if (preferLandsideBody && body) {
      if (body.polygon && body.polygon.length >= 3) {
        return isPointInPolygon(px, py, body.polygon);
      }
      return isPointInRect(px, py, body.bounds, 1.8);
    }
    if (zone) {
      if (zone.armPolygon && zone.armPolygon.length >= 3) {
        // Require slight inset from outer border so 28px buttons never hang far off the silhouette
        const checks = [
          [0, 0],
          [1.2, 0],
          [-1.2, 0],
          [0, 1.2],
          [0, -1.2]
        ];
        return checks.every(([ox, oy]) => isPointInPolygon(px + ox, py + oy, zone.armPolygon!));
      }
      if (zone.armRect) {
        return isPointInRect(px, py, zone.armRect, 1.8);
      }
    }
    return isPointInTerminalShape(px, py, terminal);
  };

  // Build candidate interior grid around the target shape bounding box
  let minX = 12;
  let maxX = 88;
  let minY = 16;
  let maxY = 84;
  let anchorX = zone?.xPercent ?? 50;
  let anchorY = zone?.yPercent ?? 50;

  if (preferLandsideBody && body) {
    minX = body.bounds.x + 2;
    maxX = body.bounds.x + body.bounds.width - 2;
    minY = body.bounds.y + 2;
    maxY = body.bounds.y + body.bounds.height - 2;
    anchorX = body.checkInPoint.x;
    anchorY = body.checkInPoint.y;
  } else if (zone?.armPolygon && zone.armPolygon.length >= 3) {
    const xs = zone.armPolygon.map((p) => p.x);
    const ys = zone.armPolygon.map((p) => p.y);
    minX = Math.min(...xs) + 1.5;
    maxX = Math.max(...xs) - 1.5;
    minY = Math.min(...ys) + 1.5;
    maxY = Math.max(...ys) - 1.5;
    anchorX = zone.xPercent;
    anchorY = zone.yPercent;
  } else if (zone?.armRect) {
    minX = zone.armRect.x + 2;
    maxX = zone.armRect.x + zone.armRect.width - 2;
    minY = zone.armRect.y + 2;
    maxY = zone.armRect.y + zone.armRect.height - 2;
    anchorX = zone.xPercent;
    anchorY = zone.yPercent;
  }

  // First try legacy coordinate if it already lands cleanly inside the shape and away from peers
  const minClearanceSq = 3.8 * 3.8;
  const legacyValid = isInsidePreferred(legacyX, legacyY);
  const legacyClear = existingPoints.every(
    (p) => (p.x - legacyX) ** 2 + (p.y - legacyY) ** 2 >= minClearanceSq
  );
  if (legacyValid && legacyClear) {
    return { x: Number(legacyX.toFixed(1)), y: Number(legacyY.toFixed(1)) };
  }

  // Collect all valid interior samples across the target shape
  const candidates: SchematicPoint[] = [];
  const stepsX = 8;
  const stepsY = 8;
  const spanX = Math.max(2, maxX - minX);
  const spanY = Math.max(2, maxY - minY);
  for (let ix = 0; ix <= stepsX; ix++) {
    for (let iy = 0; iy <= stepsY; iy++) {
      const cx = Number((minX + (spanX * ix) / stepsX).toFixed(1));
      const cy = Number((minY + (spanY * iy) / stepsY).toFixed(1));
      if (isInsidePreferred(cx, cy)) {
        candidates.push({ x: cx, y: cy });
      }
    }
  }

  // Always include centroid / relaxed shape interior fallback
  if (candidates.length === 0) {
    for (let ix = 0; ix <= 12; ix++) {
      for (let iy = 0; iy <= 12; iy++) {
        const cx = Number((minX + (spanX * ix) / 12).toFixed(1));
        const cy = Number((minY + (spanY * iy) / 12).toFixed(1));
        if (isPointInTerminalShape(cx, cy, terminal)) {
          candidates.push({ x: cx, y: cy });
        }
      }
    }
  }

  if (candidates.length === 0) {
    return {
      x: Number(Math.min(92, Math.max(8, anchorX)).toFixed(1)),
      y: Number(Math.min(86, Math.max(14, anchorY)).toFixed(1))
    };
  }

  // Pick candidate maximizing clearance from existing points while staying close to legacy/anchor aspect
  let best = candidates[0];
  let bestScore = -Infinity;
  for (const c of candidates) {
    let minD2 = Infinity;
    for (const p of existingPoints) {
      const d2 = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
      if (d2 < minD2) minD2 = d2;
    }
    const cappedSpacing = Math.min(minD2, 36);
    const biasDist = Math.hypot(c.x - legacyX, c.y - legacyY) * 0.12;
    // Slight nudge away from labelPoint so pins don't cover zone title
    const labelDist = zone?.labelPoint
      ? Math.min(Math.hypot(c.x - zone.labelPoint.x, c.y - zone.labelPoint.y), 6) * 0.4
      : 0;
    const score = cappedSpacing + labelDist - biasDist;
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }

  return best;
}

export function deriveGeoBounds(zones: GateZone[], centerLat: number, centerLng: number): TerminalGeoBounds {
  if (zones.length === 0) {
    return {
      minLat: centerLat - 0.0025,
      maxLat: centerLat + 0.0025,
      minLng: centerLng - 0.0035,
      maxLng: centerLng + 0.0035
    };
  }
  const lats = zones.map((z) => z.lat).concat(centerLat);
  const lngs = zones.map((z) => z.lng).concat(centerLng);
  const latPad = Math.max(0.0014, (Math.max(...lats) - Math.min(...lats)) * 0.28);
  const lngPad = Math.max(0.0018, (Math.max(...lngs) - Math.min(...lngs)) * 0.28);
  return {
    minLat: Number((Math.min(...lats) - latPad).toFixed(5)),
    maxLat: Number((Math.max(...lats) + latPad).toFixed(5)),
    minLng: Number((Math.min(...lngs) - lngPad).toFixed(5)),
    maxLng: Number((Math.max(...lngs) + lngPad).toFixed(5))
  };
}

/** Clamp or project an arbitrary canvas coordinate strictly inside the connected terminal footprint */
export function clampPointToTerminalShape(
  x: number,
  y: number,
  terminal: TerminalSchematic
): SchematicPoint {
  if (isPointInTerminalShape(x, y, terminal)) {
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  }
  const shapes: SchematicRect[] = [];
  if (terminal.terminalBody) shapes.push(terminal.terminalBody.bounds);
  for (const z of terminal.gateZones) {
    if (z.armRect) shapes.push(z.armRect);
    else if (z.armPolygon && z.armPolygon.length >= 3) {
      const xs = z.armPolygon.map((p) => p.x);
      const ys = z.armPolygon.map((p) => p.y);
      shapes.push({
        x: Math.min(...xs),
        y: Math.min(...ys),
        width: Math.max(4, Math.max(...xs) - Math.min(...xs)),
        height: Math.max(4, Math.max(...ys) - Math.min(...ys))
      });
    }
  }
  let bestX = terminal.gateZones[0]?.xPercent ?? 50;
  let bestY = terminal.gateZones[0]?.yPercent ?? 50;
  let bestD2 = Infinity;

  for (const z of terminal.gateZones) {
    if (z.armPolygon && z.armPolygon.length >= 3) {
      const c = polygonCentroid(z.armPolygon);
      const d2 = (x - c.x) ** 2 + (y - c.y) ** 2;
      if (d2 < bestD2 && isPointInPolygon(c.x, c.y, z.armPolygon)) {
        bestD2 = d2;
        bestX = c.x;
        bestY = c.y;
      }
      // Sample along polygon interior boundary inset
      for (const v of z.armPolygon) {
        const px = Number((v.x * 0.8 + c.x * 0.2).toFixed(1));
        const py = Number((v.y * 0.8 + c.y * 0.2).toFixed(1));
        const vd2 = (x - px) ** 2 + (y - py) ** 2;
        if (vd2 < bestD2 && isPointInPolygon(px, py, z.armPolygon)) {
          bestD2 = vd2;
          bestX = px;
          bestY = py;
        }
      }
    }
  }

  for (const r of shapes) {
    const cx = Math.min(r.x + r.width - 1.5, Math.max(r.x + 1.5, x));
    const cy = Math.min(r.y + r.height - 1.5, Math.max(r.y + 1.5, y));
    if (isPointInTerminalShape(cx, cy, terminal)) {
      const d2 = (x - cx) ** 2 + (y - cy) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestX = cx;
        bestY = cy;
      }
    }
  }

  return { x: Number(bestX.toFixed(1)), y: Number(bestY.toFixed(1)) };
}

/**
 * Custom OpenStreetMap-informed connected geometry footprints for all 47 GateReady terminals.
 * Coordinates are in normalized schematic percentage space (0..100).
 */
export const TERMINAL_OSM_BLUEPRINTS: Record<string, TerminalOsmBlueprint> = {
  // ======================= NORTH AMERICA =======================

  // 1. YYZ Terminal 1 — Crescent curved spine with radiating Concourse D, Hammerhead E & South Wing F
  'yyz-t1': {
    compassDeg: 320,
    terminalBody: {
      bounds: { x: 26, y: 12, width: 48, height: 22 },
      polygon: [
        { x: 26, y: 14 },
        { x: 74, y: 14 },
        { x: 74, y: 34 },
        { x: 26, y: 34 }
      ],
      landsideEdge: 'top',
      landsideLabel: 'UP Express Rail & Arrivals Curbside',
      landsideLabelFr: 'Train UP Express et dépose-minute',
      checkInPoint: { x: 40, y: 20 },
      securityPoint: { x: 58, y: 24 },
      baggagePoint: { x: 30, y: 25 },
      transitLabel: 'UP Express',
      transitLabelFr: 'UP Express'
    },
    zones: {
      'd-north': {
        armRect: { x: 12, y: 26, width: 22, height: 26 },
        armPolygon: rectToPolygon({ x: 12, y: 26, width: 22, height: 26 }),
        labelPoint: { x: 23, y: 39 },
        xPercent: 23,
        yPercent: 39,
        widthPercent: 22,
        gates: lineGates('d-north', ['D1', 'D8', 'D15', 'D22', 'D28'], { x: 12, y: 29 }, { x: 12, y: 49 }, 'left')
      },
      'd-south': {
        armRect: { x: 34, y: 34, width: 32, height: 20 },
        armPolygon: rectToPolygon({ x: 34, y: 34, width: 32, height: 20 }),
        labelPoint: { x: 50, y: 44 },
        xPercent: 50,
        yPercent: 44,
        widthPercent: 32,
        gates: lineGates('d-south', ['D31', 'D36', 'D41', 'D45'], { x: 37, y: 54 }, { x: 63, y: 54 }, 'bottom')
      },
      'e-intl': {
        armRect: { x: 66, y: 26, width: 22, height: 42 },
        armPolygon: rectToPolygon({ x: 66, y: 26, width: 22, height: 42 }),
        labelPoint: { x: 77, y: 46 },
        xPercent: 77,
        yPercent: 46,
        widthPercent: 22,
        gates: lineGates('e-intl', ['E70', 'E73', 'E77', 'E81'], { x: 88, y: 31 }, { x: 88, y: 63 }, 'right')
      },
      'f-usa': {
        armRect: { x: 18, y: 54, width: 48, height: 24 },
        armPolygon: rectToPolygon({ x: 18, y: 54, width: 48, height: 24 }),
        labelPoint: { x: 42, y: 66 },
        xPercent: 42,
        yPercent: 66,
        widthPercent: 48,
        gates: lineGates('f-usa', ['F50', 'F62', 'F74', 'F86', 'F99'], { x: 22, y: 78 }, { x: 62, y: 78 }, 'bottom')
      }
    }
  },

  // 2. YVR International Terminal — East Headhouse feeding long E-W Concourse D (D50-D78)
  'yvr-intl': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 70, y: 22, width: 22, height: 56 },
      landsideEdge: 'right',
      landsideLabel: 'SkyTrain Canada Line & Departures Curb',
      landsideLabelFr: 'SkyTrain Canada Line et Départs',
      checkInPoint: { x: 84, y: 38 },
      securityPoint: { x: 75, y: 48 },
      baggagePoint: { x: 84, y: 64 }
    },
    zones: {
      'd50-59': {
        armRect: { x: 50, y: 34, width: 20, height: 32 },
        armPolygon: rectToPolygon({ x: 50, y: 34, width: 20, height: 32 }),
        labelPoint: { x: 60, y: 50 },
        xPercent: 60,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('d50-59', ['D50', 'D53', 'D56', 'D59'], { x: 67, y: 34 }, { x: 53, y: 34 }, 'top')
      },
      'd60-68': {
        armRect: { x: 30, y: 34, width: 20, height: 32 },
        armPolygon: rectToPolygon({ x: 30, y: 34, width: 20, height: 32 }),
        labelPoint: { x: 40, y: 50 },
        xPercent: 40,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('d60-68', ['D60', 'D63', 'D65', 'D68'], { x: 47, y: 66 }, { x: 33, y: 66 }, 'bottom')
      },
      'd69-78': {
        armRect: { x: 8, y: 32, width: 22, height: 36 },
        armPolygon: rectToPolygon({ x: 8, y: 32, width: 22, height: 36 }),
        labelPoint: { x: 19, y: 50 },
        xPercent: 19,
        yPercent: 50,
        widthPercent: 22,
        gates: lineGates('d69-78', ['D69', 'D72', 'D75', 'D78'], { x: 27, y: 32 }, { x: 12, y: 32 }, 'top')
      }
    }
  },

  // 3. JFK Terminal 4 — North Retail Headhouse with Short SW Concourse A & Long SE Concourse B
  'jfk-t4': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 16, y: 12, width: 68, height: 20 },
      landsideEdge: 'top',
      landsideLabel: 'AirTrain JFK T4 & Arrivals/Curbside',
      landsideLabelFr: 'AirTrain JFK T4 et Arrivées',
      checkInPoint: { x: 34, y: 18 },
      securityPoint: { x: 54, y: 24 },
      baggagePoint: { x: 74, y: 18 }
    },
    zones: {
      't4-retail': {
        armRect: { x: 24, y: 32, width: 52, height: 14 },
        armPolygon: rectToPolygon({ x: 24, y: 32, width: 52, height: 14 }),
        labelPoint: { x: 50, y: 39 },
        xPercent: 50,
        yPercent: 39,
        widthPercent: 52,
        gates: []
      },
      'concourse-a': {
        armPolygon: rotatedWingPolygon(64, 42, 34, 16, 62),
        labelPoint: { x: 72, y: 59 },
        xPercent: 72,
        yPercent: 59,
        widthPercent: 18,
        gates: angledGates('concourse-a', ['A2', 'A7', 'A12', 'A17', 'A21'], { x: 64, y: 42 }, { x: 80, y: 72 }, 9)
      },
      'concourse-b-mid': {
        armPolygon: rotatedWingPolygon(36, 42, 26, 16, 118),
        labelPoint: { x: 30, y: 55 },
        xPercent: 30,
        yPercent: 55,
        widthPercent: 18,
        gates: angledGates('concourse-b-mid', ['B20', 'B25', 'B30', 'B35'], { x: 36, y: 42 }, { x: 24, y: 65 }, -9)
      },
      'concourse-b-end': {
        armPolygon: rotatedWingPolygon(24, 65, 24, 16, 122),
        labelPoint: { x: 17, y: 76 },
        xPercent: 17,
        yPercent: 76,
        widthPercent: 18,
        gates: angledGates('concourse-b-end', ['B36', 'B42', 'B49', 'B55'], { x: 24, y: 65 }, { x: 11, y: 85 }, -9)
      }
    }
  },

  // 4. JFK Terminal 8 — Main Concourse B attached to Headhouse + Solid Pedestrian Tunnel to Island Concourse C
  'jfk-t8': {
    compassDeg: 35,
    terminalBody: {
      bounds: { x: 68, y: 18, width: 22, height: 64 },
      landsideEdge: 'right',
      landsideLabel: 'AirTrain JFK T8 & Ground Plaza',
      landsideLabelFr: 'AirTrain JFK T8 et Transports',
      checkInPoint: { x: 81, y: 38 },
      securityPoint: { x: 72, y: 50 },
      baggagePoint: { x: 81, y: 64 }
    },
    connectors: [
      {
        points: [{ x: 46, y: 50 }, { x: 28, y: 50 }],
        width: 8,
        label: 'Underground Walkway Tunnel',
        labelFr: 'Tunnel piétonnier souterrain',
        isUnderground: true
      }
    ],
    zones: {
      't8-b': {
        armRect: { x: 46, y: 20, width: 22, height: 60 },
        armPolygon: rectToPolygon({ x: 46, y: 20, width: 22, height: 60 }),
        labelPoint: { x: 57, y: 50 },
        xPercent: 57,
        yPercent: 50,
        widthPercent: 22,
        gates: lineGates('t8-b', ['1', '5', '10', '15', '20'], { x: 46, y: 24 }, { x: 46, y: 76 }, 'left')
      },
      't8-connector': {
        armRect: { x: 28, y: 41, width: 18, height: 18 },
        armPolygon: rectToPolygon({ x: 28, y: 41, width: 18, height: 18 }),
        labelPoint: { x: 37, y: 50 },
        xPercent: 37,
        yPercent: 50,
        widthPercent: 18,
        gates: []
      },
      't8-c': {
        armRect: { x: 10, y: 22, width: 18, height: 56 },
        armPolygon: rectToPolygon({ x: 10, y: 22, width: 18, height: 56 }),
        labelPoint: { x: 19, y: 50 },
        xPercent: 19,
        yPercent: 50,
        widthPercent: 18,
        gates: lineGates('t8-c', ['31', '35', '39', '43', '47'], { x: 10, y: 26 }, { x: 10, y: 74 }, 'left')
      }
    }
  },

  // 5. ATL Concourse F — East Headhouse adjoining North-South Concourse F (Plane Train core)
  'atl-concourse-f': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 64, y: 22, width: 24, height: 56 },
      landsideEdge: 'right',
      landsideLabel: 'International Arrivals & SkyTrain Shuttle',
      landsideLabelFr: 'Arrivées internationales et navette',
      checkInPoint: { x: 78, y: 36 },
      securityPoint: { x: 68, y: 50 },
      baggagePoint: { x: 78, y: 64 }
    },
    zones: {
      'f-north': {
        armRect: { x: 26, y: 14, width: 38, height: 22 },
        armPolygon: rectToPolygon({ x: 26, y: 14, width: 38, height: 22 }),
        labelPoint: { x: 45, y: 25 },
        xPercent: 45,
        yPercent: 25,
        widthPercent: 38,
        gates: lineGates('f-north', ['F1', 'F2', 'F3', 'F4', 'F5'], { x: 26, y: 18 }, { x: 26, y: 32 }, 'left')
      },
      'f-atrium': {
        armRect: { x: 26, y: 36, width: 38, height: 28 },
        armPolygon: rectToPolygon({ x: 26, y: 36, width: 38, height: 28 }),
        labelPoint: { x: 45, y: 50 },
        xPercent: 45,
        yPercent: 50,
        widthPercent: 38,
        gates: lineGates('f-atrium', ['F6', 'F7', 'F8', 'F9'], { x: 26, y: 40 }, { x: 26, y: 60 }, 'left')
      },
      'f-south': {
        armRect: { x: 26, y: 64, width: 38, height: 22 },
        armPolygon: rectToPolygon({ x: 26, y: 64, width: 38, height: 22 }),
        labelPoint: { x: 45, y: 75 },
        xPercent: 45,
        yPercent: 75,
        widthPercent: 38,
        gates: lineGates('f-south', ['F10', 'F11', 'F12', 'F14'], { x: 26, y: 68 }, { x: 26, y: 82 }, 'left')
      }
    }
  },

  // 6. ORD Terminal 5 — Delta T5 Curved Headhouse with West & Extended East Wings (M1-M40)
  'ord-t5': {
    compassDeg: 180,
    terminalBody: {
      bounds: { x: 28, y: 62, width: 44, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'ATS Train & Arrivals Roadway',
      landsideLabelFr: 'Train ATS et voirie Arrivées',
      checkInPoint: { x: 42, y: 74 },
      securityPoint: { x: 56, y: 67 },
      baggagePoint: { x: 34, y: 75 }
    },
    zones: {
      'm-west': {
        armPolygon: [
          { x: 10, y: 36 },
          { x: 34, y: 34 },
          { x: 34, y: 62 },
          { x: 10, y: 56 }
        ],
        labelPoint: { x: 22, y: 48 },
        xPercent: 22,
        yPercent: 48,
        widthPercent: 24,
        gates: lineGates('m-west', ['M1', 'M4', 'M8', 'M11'], { x: 13, y: 35 }, { x: 31, y: 34 }, 'top')
      },
      'm-center': {
        armRect: { x: 34, y: 32, width: 26, height: 30 },
        armPolygon: rectToPolygon({ x: 34, y: 32, width: 26, height: 30 }),
        labelPoint: { x: 47, y: 47 },
        xPercent: 47,
        yPercent: 47,
        widthPercent: 26,
        gates: lineGates('m-center', ['M12', 'M15', 'M18', 'M21'], { x: 37, y: 32 }, { x: 57, y: 32 }, 'top')
      },
      'm-east': {
        armPolygon: [
          { x: 60, y: 32 },
          { x: 90, y: 22 },
          { x: 90, y: 48 },
          { x: 60, y: 62 }
        ],
        labelPoint: { x: 75, y: 42 },
        xPercent: 75,
        yPercent: 42,
        widthPercent: 30,
        gates: angledGates('m-east', ['M22', 'M28', 'M34', 'M40'], { x: 62, y: 32 }, { x: 88, y: 23 }, -2)
      }
    }
  },

  // 7. DFW Terminal D — Shallow Semicircular N-S Terminal with East Arrivals Edge & Skylink
  'dfw-td': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 62, y: 22, width: 24, height: 56 },
      landsideEdge: 'right',
      landsideLabel: 'Skylink / Curbside Departures & CBP Arrivals',
      landsideLabelFr: 'Skylink / Dépose-minute et Douanes CBP',
      checkInPoint: { x: 75, y: 38 },
      securityPoint: { x: 66, y: 50 },
      baggagePoint: { x: 75, y: 64 }
    },
    zones: {
      'd-north': {
        armPolygon: [
          { x: 26, y: 14 },
          { x: 72, y: 14 },
          { x: 62, y: 34 },
          { x: 20, y: 34 }
        ],
        labelPoint: { x: 46, y: 24 },
        xPercent: 46,
        yPercent: 24,
        widthPercent: 42,
        gates: lineGates('d-north', ['D29', 'D33', 'D36', 'D40'], { x: 24, y: 14 }, { x: 64, y: 14 }, 'top')
      },
      'd-central': {
        armRect: { x: 18, y: 34, width: 44, height: 32 },
        armPolygon: rectToPolygon({ x: 18, y: 34, width: 44, height: 32 }),
        labelPoint: { x: 40, y: 50 },
        xPercent: 40,
        yPercent: 50,
        widthPercent: 44,
        gates: lineGates('d-central', ['D17', 'D21', 'D25', 'D28'], { x: 18, y: 62 }, { x: 18, y: 38 }, 'left')
      },
      'd-south': {
        armPolygon: [
          { x: 20, y: 66 },
          { x: 62, y: 66 },
          { x: 72, y: 86 },
          { x: 26, y: 86 }
        ],
        labelPoint: { x: 46, y: 76 },
        xPercent: 46,
        yPercent: 76,
        widthPercent: 42,
        gates: lineGates('d-south', ['D1', 'D6', 'D11', 'D16'], { x: 64, y: 86 }, { x: 24, y: 86 }, 'bottom')
      }
    }
  },

  // 8. IAH Terminal E — South Headhouse adjoining Central Rotunda & E-W Gate Wings
  'iah-te': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 34, y: 62, width: 32, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Subway / Curbside Arrivals Hall',
      landsideLabelFr: 'Navette souterraine et Arrivées',
      checkInPoint: { x: 44, y: 73 },
      securityPoint: { x: 56, y: 68 },
      baggagePoint: { x: 50, y: 77 }
    },
    zones: {
      'e-west': {
        armRect: { x: 10, y: 34, width: 26, height: 28 },
        armPolygon: rectToPolygon({ x: 10, y: 34, width: 26, height: 28 }),
        labelPoint: { x: 23, y: 48 },
        xPercent: 23,
        yPercent: 48,
        widthPercent: 26,
        gates: lineGates('e-west', ['E1', 'E4', 'E7', 'E10'], { x: 14, y: 34 }, { x: 32, y: 34 }, 'top')
      },
      'e-central': {
        armRect: { x: 36, y: 28, width: 28, height: 34 },
        armPolygon: rectToPolygon({ x: 36, y: 28, width: 28, height: 34 }),
        labelPoint: { x: 50, y: 45 },
        xPercent: 50,
        yPercent: 45,
        widthPercent: 28,
        gates: lineGates('e-central', ['E11', 'E12', 'E14', 'E16'], { x: 40, y: 28 }, { x: 60, y: 28 }, 'top')
      },
      'e-east': {
        armRect: { x: 64, y: 34, width: 26, height: 28 },
        armPolygon: rectToPolygon({ x: 64, y: 34, width: 26, height: 28 }),
        labelPoint: { x: 77, y: 48 },
        xPercent: 77,
        yPercent: 48,
        widthPercent: 26,
        gates: lineGates('e-east', ['E17', 'E19', 'E22', 'E24'], { x: 68, y: 34 }, { x: 86, y: 34 }, 'top')
      }
    }
  },

  // 9. LAX TBIT — East Landside Great Hall + Solid Underground West Gates Pedestrian Tunnel
  'lax-tbit': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 70, y: 18, width: 20, height: 64 },
      landsideEdge: 'right',
      landsideLabel: 'World Way Arrivals / CTA Ground Plaza',
      landsideLabelFr: 'Arrivées World Way / Transports',
      checkInPoint: { x: 82, y: 38 },
      securityPoint: { x: 74, y: 48 },
      baggagePoint: { x: 82, y: 66 }
    },
    connectors: [
      {
        points: [{ x: 46, y: 50 }, { x: 28, y: 50 }],
        width: 8,
        label: 'West Gates Underground Tunnel',
        labelFr: 'Tunnel souterrain vers West Gates',
        isUnderground: true
      }
    ],
    zones: {
      'tbit-great-hall': {
        armRect: { x: 46, y: 18, width: 24, height: 32 },
        armPolygon: rectToPolygon({ x: 46, y: 18, width: 24, height: 32 }),
        labelPoint: { x: 58, y: 34 },
        xPercent: 58,
        yPercent: 34,
        widthPercent: 24,
        gates: lineGates('tbit-great-hall', ['130', '136', '142', '146'], { x: 46, y: 22 }, { x: 46, y: 46 }, 'left')
      },
      'tbit-south': {
        armRect: { x: 46, y: 50, width: 24, height: 32 },
        armPolygon: rectToPolygon({ x: 46, y: 50, width: 24, height: 32 }),
        labelPoint: { x: 58, y: 66 },
        xPercent: 58,
        yPercent: 66,
        widthPercent: 24,
        gates: lineGates('tbit-south', ['148', '152', '156', '159'], { x: 46, y: 54 }, { x: 46, y: 78 }, 'left')
      },
      'west-gates': {
        armRect: { x: 10, y: 20, width: 18, height: 60 },
        armPolygon: rectToPolygon({ x: 10, y: 20, width: 18, height: 60 }),
        labelPoint: { x: 19, y: 50 },
        xPercent: 19,
        yPercent: 50,
        widthPercent: 18,
        gates: lineGates('west-gates', ['201', '208', '215', '220', '225'], { x: 10, y: 24 }, { x: 10, y: 76 }, 'left')
      }
    }
  },

  // 10. SFO International Terminal — Wide Hall spanning Roadway with Diverging Boarding Areas G (North) & A (South)
  'sfo-intl': {
    compassDeg: 90,
    terminalBody: {
      bounds: { x: 12, y: 24, width: 24, height: 52 },
      landsideEdge: 'left',
      landsideLabel: 'BART International Station & Curbside',
      landsideLabelFr: 'Station BART et dépose-minute',
      checkInPoint: { x: 20, y: 46 },
      securityPoint: { x: 32, y: 34 },
      baggagePoint: { x: 22, y: 62 }
    },
    zones: {
      'area-g': {
        armPolygon: [
          { x: 36, y: 20 },
          { x: 86, y: 14 },
          { x: 86, y: 36 },
          { x: 36, y: 38 }
        ],
        labelPoint: { x: 61, y: 27 },
        xPercent: 61,
        yPercent: 27,
        widthPercent: 48,
        gates: angledGates('area-g', ['G1', 'G5', 'G9', 'G12', 'G14'], { x: 40, y: 20 }, { x: 82, y: 14 }, -2)
      },
      'intl-connector': {
        armRect: { x: 36, y: 38, width: 22, height: 24 },
        armPolygon: rectToPolygon({ x: 36, y: 38, width: 22, height: 24 }),
        labelPoint: { x: 47, y: 50 },
        xPercent: 47,
        yPercent: 50,
        widthPercent: 22,
        gates: []
      },
      'area-a': {
        armPolygon: [
          { x: 36, y: 62 },
          { x: 86, y: 64 },
          { x: 86, y: 86 },
          { x: 36, y: 80 }
        ],
        labelPoint: { x: 61, y: 73 },
        xPercent: 61,
        yPercent: 73,
        widthPercent: 48,
        gates: angledGates('area-a', ['A1', 'A5', 'A9', 'A12', 'A15'], { x: 40, y: 80 }, { x: 82, y: 86 }, 2)
      }
    }
  },

  // 11. MIA North Terminal D — Continuous Linear Mile-Long Skytrain Concourse (D1-D60)
  'mia-nd': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 16, y: 60, width: 68, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'MIA Mover / Departures Check-in & CBP',
      landsideLabelFr: 'MIA Mover / Enregistrement et Douanes CBP',
      checkInPoint: { x: 38, y: 72 },
      securityPoint: { x: 54, y: 64 },
      baggagePoint: { x: 68, y: 72 }
    },
    zones: {
      'd-west': {
        armRect: { x: 8, y: 34, width: 28, height: 26 },
        armPolygon: rectToPolygon({ x: 8, y: 34, width: 28, height: 26 }),
        labelPoint: { x: 22, y: 47 },
        xPercent: 22,
        yPercent: 47,
        widthPercent: 28,
        gates: lineGates('d-west', ['D60', 'D53', 'D46', 'D40'], { x: 11, y: 34 }, { x: 33, y: 34 }, 'top')
      },
      'd-mid': {
        armRect: { x: 36, y: 34, width: 28, height: 26 },
        armPolygon: rectToPolygon({ x: 36, y: 34, width: 28, height: 26 }),
        labelPoint: { x: 50, y: 47 },
        xPercent: 50,
        yPercent: 47,
        widthPercent: 28,
        gates: lineGates('d-mid', ['D39', 'D33', 'D26', 'D20'], { x: 39, y: 34 }, { x: 61, y: 34 }, 'top')
      },
      'd-east': {
        armRect: { x: 64, y: 34, width: 28, height: 26 },
        armPolygon: rectToPolygon({ x: 64, y: 34, width: 28, height: 26 }),
        labelPoint: { x: 78, y: 47 },
        xPercent: 78,
        yPercent: 47,
        widthPercent: 28,
        gates: lineGates('d-east', ['D19', 'D13', 'D7', 'D1'], { x: 67, y: 34 }, { x: 89, y: 34 }, 'top')
      }
    }
  },

  // 12. DEN Concourse B — Long Midfield Concourse B joined via Solid Underground AGTS Rail from Jeppesen Main
  'den-concourse-b': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 34, y: 66, width: 32, height: 20 },
      landsideEdge: 'bottom',
      landsideLabel: 'Jeppesen Terminal / RTD A Line & Baggage',
      landsideLabelFr: 'Aérogare Jeppesen / Train RTD A Line',
      checkInPoint: { x: 42, y: 76 },
      securityPoint: { x: 56, y: 72 },
      baggagePoint: { x: 50, y: 79 }
    },
    connectors: [
      {
        points: [{ x: 50, y: 66 }, { x: 50, y: 50 }],
        width: 10,
        label: 'AGTS Underground Train',
        labelFr: 'Navette souterraine AGTS',
        isUnderground: true
      }
    ],
    zones: {
      'b-west': {
        armRect: { x: 8, y: 24, width: 28, height: 26 },
        armPolygon: rectToPolygon({ x: 8, y: 24, width: 28, height: 26 }),
        labelPoint: { x: 22, y: 37 },
        xPercent: 22,
        yPercent: 37,
        widthPercent: 28,
        gates: lineGates('b-west', ['B1', 'B10', 'B20', 'B29'], { x: 11, y: 24 }, { x: 33, y: 24 }, 'top')
      },
      'b-center': {
        armRect: { x: 36, y: 24, width: 28, height: 26 },
        armPolygon: rectToPolygon({ x: 36, y: 24, width: 28, height: 26 }),
        labelPoint: { x: 50, y: 37 },
        xPercent: 50,
        yPercent: 37,
        widthPercent: 28,
        gates: lineGates('b-center', ['B30', 'B36', 'B43', 'B49'], { x: 39, y: 24 }, { x: 61, y: 24 }, 'top')
      },
      'b-east': {
        armRect: { x: 64, y: 24, width: 28, height: 26 },
        armPolygon: rectToPolygon({ x: 64, y: 24, width: 28, height: 26 }),
        labelPoint: { x: 78, y: 37 },
        xPercent: 78,
        yPercent: 37,
        widthPercent: 28,
        gates: lineGates('b-east', ['B50', 'B65', 'B80', 'B95'], { x: 67, y: 24 }, { x: 89, y: 24 }, 'top')
      }
    }
  },

  // 13. SEA Main Terminal — East Headhouse feeding Central/Concourses A–D + Solid SEA Underground Rail to N/S Satellites
  'sea-main': {
    compassDeg: 270,
    terminalBody: {
      bounds: { x: 14, y: 20, width: 22, height: 60 },
      landsideEdge: 'left',
      landsideLabel: 'Link Light Rail & Arrivals Curbside',
      landsideLabelFr: 'Train Link Light Rail et Arrivées',
      checkInPoint: { x: 22, y: 42 },
      securityPoint: { x: 31, y: 50 },
      baggagePoint: { x: 22, y: 66 }
    },
    connectors: [
      {
        points: [{ x: 58, y: 50 }, { x: 72, y: 50 }],
        width: 8,
        label: 'SEA Underground Train Loop',
        labelFr: 'Métro souterrain SEA',
        isUnderground: true
      }
    ],
    zones: {
      'central-a': {
        armRect: { x: 36, y: 18, width: 22, height: 28 },
        armPolygon: rectToPolygon({ x: 36, y: 18, width: 22, height: 28 }),
        labelPoint: { x: 47, y: 32 },
        xPercent: 47,
        yPercent: 32,
        widthPercent: 22,
        gates: lineGates('central-a', ['A1', 'A5', 'A10', 'A14'], { x: 39, y: 18 }, { x: 55, y: 18 }, 'top')
      },
      'concourses-bc': {
        armRect: { x: 36, y: 46, width: 22, height: 34 },
        armPolygon: rectToPolygon({ x: 36, y: 46, width: 22, height: 34 }),
        labelPoint: { x: 47, y: 63 },
        xPercent: 47,
        yPercent: 63,
        widthPercent: 22,
        gates: lineGates('concourses-bc', ['B1', 'C10', 'D12', 'D26'], { x: 39, y: 80 }, { x: 55, y: 80 }, 'bottom')
      },
      'satellites-ns': {
        armRect: { x: 72, y: 22, width: 18, height: 56 },
        armPolygon: rectToPolygon({ x: 72, y: 22, width: 18, height: 56 }),
        labelPoint: { x: 81, y: 50 },
        xPercent: 81,
        yPercent: 50,
        widthPercent: 18,
        gates: lineGates('satellites-ns', ['N1', 'N16', 'S1', 'S16'], { x: 90, y: 26 }, { x: 90, y: 74 }, 'right')
      }
    }
  },

  // 14. EWR Terminal C — Curved Promenade branching into 3 connected Wings C1, C2, C3
  'ewr-tc': {
    compassDeg: 295,
    terminalBody: {
      bounds: { x: 14, y: 60, width: 72, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'AirTrain Newark & Arrivals Level',
      landsideLabelFr: 'AirTrain Newark et Arrivées',
      checkInPoint: { x: 38, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 68, y: 72 }
    },
    zones: {
      'concourse-c1': {
        armPolygon: [
          { x: 12, y: 22 },
          { x: 32, y: 22 },
          { x: 38, y: 60 },
          { x: 16, y: 60 }
        ],
        labelPoint: { x: 24, y: 41 },
        xPercent: 24,
        yPercent: 41,
        widthPercent: 22,
        gates: lineGates('concourse-c1', ['C70', 'C80', 'C90', 'C99'], { x: 15, y: 22 }, { x: 29, y: 22 }, 'top')
      },
      'concourse-c2': {
        armRect: { x: 38, y: 18, width: 24, height: 42 },
        armPolygon: rectToPolygon({ x: 38, y: 18, width: 24, height: 42 }),
        labelPoint: { x: 50, y: 39 },
        xPercent: 50,
        yPercent: 39,
        widthPercent: 24,
        gates: lineGates('concourse-c2', ['C101', 'C106', 'C110', 'C115'], { x: 41, y: 18 }, { x: 59, y: 18 }, 'top')
      },
      'concourse-c3': {
        armPolygon: [
          { x: 68, y: 22 },
          { x: 88, y: 22 },
          { x: 84, y: 60 },
          { x: 62, y: 60 }
        ],
        labelPoint: { x: 75, y: 41 },
        xPercent: 75,
        yPercent: 41,
        widthPercent: 22,
        gates: lineGates('concourse-c3', ['C120', 'C126', 'C133', 'C139'], { x: 71, y: 22 }, { x: 85, y: 22 }, 'top')
      }
    }
  },

  // 15. YUL Montréal — Central Terminal spine separating Domestic (West), International Hammerhead (Center), US Transborder (East/South)
  'yul-intl': {
    compassDeg: 315,
    terminalBody: {
      bounds: { x: 20, y: 14, width: 60, height: 22 },
      landsideEdge: 'top',
      landsideLabel: 'STM 747 Express, REM & Arrivals',
      landsideLabelFr: 'Bus 747 STM, REM et Arrivées',
      checkInPoint: { x: 38, y: 20 },
      securityPoint: { x: 54, y: 27 },
      baggagePoint: { x: 70, y: 21 }
    },
    zones: {
      'yul-dom': {
        armRect: { x: 10, y: 36, width: 26, height: 34 },
        armPolygon: rectToPolygon({ x: 10, y: 36, width: 26, height: 34 }),
        labelPoint: { x: 23, y: 53 },
        xPercent: 23,
        yPercent: 53,
        widthPercent: 26,
        gates: lineGates('yul-dom', ['1', '12', '24', '34'], { x: 10, y: 40 }, { x: 10, y: 66 }, 'left')
      },
      'yul-intl': {
        armPolygon: [
          { x: 36, y: 36 },
          { x: 64, y: 36 },
          { x: 66, y: 78 },
          { x: 34, y: 78 }
        ],
        labelPoint: { x: 50, y: 57 },
        xPercent: 50,
        yPercent: 57,
        widthPercent: 28,
        gates: lineGates('yul-intl', ['50', '56', '62', '68'], { x: 37, y: 78 }, { x: 63, y: 78 }, 'bottom')
      },
      'yul-usa': {
        armRect: { x: 64, y: 36, width: 26, height: 34 },
        armPolygon: rectToPolygon({ x: 64, y: 36, width: 26, height: 34 }),
        labelPoint: { x: 77, y: 53 },
        xPercent: 77,
        yPercent: 53,
        widthPercent: 26,
        gates: lineGates('yul-usa', ['72', '78', '83', '89'], { x: 90, y: 40 }, { x: 90, y: 66 }, 'right')
      }
    }
  },

  // 16. MEX Terminal 1 — Long Linear Spine from Domestic A-C through Central Hall to International F (19-36)
  'mex-t1': {
    compassDeg: 40,
    terminalBody: {
      bounds: { x: 14, y: 60, width: 72, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Metro Terminal Aérea & Gates A–F',
      landsideLabelFr: 'Métro Terminal Aérea et portes A–F',
      checkInPoint: { x: 36, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 70, y: 72 }
    },
    zones: {
      't1-dom': {
        armRect: { x: 8, y: 32, width: 28, height: 28 },
        armPolygon: rectToPolygon({ x: 8, y: 32, width: 28, height: 28 }),
        labelPoint: { x: 22, y: 46 },
        xPercent: 22,
        yPercent: 46,
        widthPercent: 28,
        gates: lineGates('t1-dom', ['1', '6', '12', '18'], { x: 11, y: 32 }, { x: 33, y: 32 }, 'top')
      },
      't1-central': {
        armRect: { x: 36, y: 32, width: 28, height: 28 },
        armPolygon: rectToPolygon({ x: 36, y: 32, width: 28, height: 28 }),
        labelPoint: { x: 50, y: 46 },
        xPercent: 50,
        yPercent: 46,
        widthPercent: 28,
        gates: []
      },
      't1-intl': {
        armRect: { x: 64, y: 32, width: 28, height: 28 },
        armPolygon: rectToPolygon({ x: 64, y: 32, width: 28, height: 28 }),
        labelPoint: { x: 78, y: 46 },
        xPercent: 78,
        yPercent: 46,
        widthPercent: 28,
        gates: lineGates('t1-intl', ['19', '24', '30', '36'], { x: 67, y: 32 }, { x: 89, y: 32 }, 'top')
      }
    }
  },

  // ======================= EUROPE =======================

  // 17. LHR Terminal 5 — West T5A Main Building + Solid Underground Transit Shuttle East to Parallel T5B & T5C
  'lhr-t5': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 8, y: 16, width: 18, height: 68 },
      landsideEdge: 'left',
      landsideLabel: 'Heathrow Express / Piccadilly Line & Arrivals',
      landsideLabelFr: 'Heathrow Express / Piccadilly et Arrivées',
      checkInPoint: { x: 14, y: 36 },
      securityPoint: { x: 22, y: 50 },
      baggagePoint: { x: 14, y: 68 }
    },
    connectors: [
      {
        points: [{ x: 42, y: 50 }, { x: 82, y: 50 }],
        width: 8,
        label: 'Underground Transit Shuttle (T5A ↔ T5B ↔ T5C)',
        labelFr: 'Navette souterraine (T5A ↔ T5B ↔ T5C)',
        isUnderground: true
      }
    ],
    zones: {
      't5a-north': {
        armRect: { x: 26, y: 16, width: 22, height: 34 },
        armPolygon: rectToPolygon({ x: 26, y: 16, width: 22, height: 34 }),
        labelPoint: { x: 37, y: 33 },
        xPercent: 37,
        yPercent: 33,
        widthPercent: 22,
        gates: lineGates('t5a-north', ['A1', 'A4', 'A8', 'A12'], { x: 48, y: 20 }, { x: 48, y: 46 }, 'right')
      },
      't5a-south': {
        armRect: { x: 26, y: 50, width: 22, height: 34 },
        armPolygon: rectToPolygon({ x: 26, y: 50, width: 22, height: 34 }),
        labelPoint: { x: 37, y: 67 },
        xPercent: 37,
        yPercent: 67,
        widthPercent: 22,
        gates: lineGates('t5a-south', ['A13', 'A16', 'A20', 'A23'], { x: 48, y: 54 }, { x: 48, y: 80 }, 'right')
      },
      't5b-sat': {
        armRect: { x: 54, y: 22, width: 17, height: 56 },
        armPolygon: rectToPolygon({ x: 54, y: 22, width: 17, height: 56 }),
        labelPoint: { x: 62.5, y: 50 },
        xPercent: 62.5,
        yPercent: 50,
        widthPercent: 17,
        gates: lineGates('t5b-sat', ['B32', 'B36', 'B40', 'B44', 'B48'], { x: 71, y: 26 }, { x: 71, y: 74 }, 'right')
      },
      't5c-sat': {
        armRect: { x: 76, y: 24, width: 16, height: 52 },
        armPolygon: rectToPolygon({ x: 76, y: 24, width: 16, height: 52 }),
        labelPoint: { x: 84, y: 50 },
        xPercent: 84,
        yPercent: 50,
        widthPercent: 16,
        gates: lineGates('t5c-sat', ['C52', 'C56', 'C61', 'C66'], { x: 92, y: 28 }, { x: 92, y: 72 }, 'right')
      }
    }
  },

  // 18. LHR Terminal 3 — East Departure Lounge splitting West into Wings 5 (23-36) and 7 (1-22, 38-42)
  'lhr-t3': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 66, y: 24, width: 24, height: 52 },
      landsideEdge: 'right',
      landsideLabel: 'Heathrow Central Rail & T3 Arrivals Forecourt',
      landsideLabelFr: 'Gare centrale Heathrow et Arrivées T3',
      checkInPoint: { x: 80, y: 38 },
      securityPoint: { x: 70, y: 50 },
      baggagePoint: { x: 80, y: 64 }
    },
    zones: {
      't3-lounge': {
        armRect: { x: 46, y: 32, width: 20, height: 36 },
        armPolygon: rectToPolygon({ x: 46, y: 32, width: 20, height: 36 }),
        labelPoint: { x: 56, y: 50 },
        xPercent: 56,
        yPercent: 50,
        widthPercent: 20,
        gates: []
      },
      't3-wing5': {
        armPolygon: [
          { x: 14, y: 18 },
          { x: 46, y: 32 },
          { x: 46, y: 50 },
          { x: 10, y: 36 }
        ],
        labelPoint: { x: 29, y: 34 },
        xPercent: 29,
        yPercent: 34,
        widthPercent: 32,
        gates: angledGates('t3-wing5', ['23', '27', '31', '36'], { x: 43, y: 31 }, { x: 14, y: 19 }, -2)
      },
      't3-wing7': {
        armPolygon: [
          { x: 10, y: 64 },
          { x: 46, y: 50 },
          { x: 46, y: 68 },
          { x: 14, y: 82 }
        ],
        labelPoint: { x: 29, y: 66 },
        xPercent: 29,
        yPercent: 66,
        widthPercent: 32,
        gates: angledGates('t3-wing7', ['1', '12', '22', '38', '42'], { x: 43, y: 69 }, { x: 14, y: 81 }, 2)
      }
    }
  },

  // 19. CDG Terminal 2E — Linear Hall K + Solid LISA Shuttle to Parallel Hall L and Hall M
  'cdg-2e': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 8, y: 18, width: 16, height: 64 },
      landsideEdge: 'left',
      landsideLabel: 'RER B / TGV Gare Aéroport CDG 2',
      landsideLabelFr: 'RER B / Gare TGV Aéroport CDG 2',
      checkInPoint: { x: 13, y: 36 },
      securityPoint: { x: 20, y: 50 },
      baggagePoint: { x: 13, y: 66 }
    },
    connectors: [
      {
        points: [{ x: 42, y: 50 }, { x: 82, y: 50 }],
        width: 8,
        label: 'LISA Automated Train (K ↔ L ↔ M)',
        labelFr: 'Métro LISA (K ↔ L ↔ M)',
        isUnderground: true
      }
    ],
    zones: {
      'hall-k': {
        armRect: { x: 24, y: 22, width: 22, height: 56 },
        armPolygon: rectToPolygon({ x: 24, y: 22, width: 22, height: 56 }),
        labelPoint: { x: 35, y: 50 },
        xPercent: 35,
        yPercent: 50,
        widthPercent: 22,
        gates: lineGates('hall-k', ['K21', 'K32', 'K43', 'K55'], { x: 27, y: 22 }, { x: 43, y: 22 }, 'top')
      },
      'hall-l': {
        armRect: { x: 52, y: 22, width: 18, height: 56 },
        armPolygon: rectToPolygon({ x: 52, y: 22, width: 18, height: 56 }),
        labelPoint: { x: 61, y: 50 },
        xPercent: 61,
        yPercent: 50,
        widthPercent: 18,
        gates: lineGates('hall-l', ['L21', 'L32', 'L42', 'L53'], { x: 54, y: 22 }, { x: 68, y: 22 }, 'top')
      },
      'hall-m': {
        armRect: { x: 74, y: 24, width: 18, height: 52 },
        armPolygon: rectToPolygon({ x: 74, y: 24, width: 18, height: 52 }),
        labelPoint: { x: 83, y: 50 },
        xPercent: 83,
        yPercent: 50,
        widthPercent: 18,
        gates: lineGates('hall-m', ['M21', 'M31', 'M41', 'M50'], { x: 76, y: 24 }, { x: 90, y: 24 }, 'top')
      }
    }
  },

  // 20. CDG Terminal 1 — Iconic Circular Central Rotunda linked via Solid Moving-Walkway Spokes to North & South Satellites
  'cdg-t1': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 10, y: 28, width: 24, height: 44 },
      landsideEdge: 'left',
      landsideLabel: 'CDGVAL Rail & Arrivals Curbside',
      landsideLabelFr: 'Navette CDGVAL et Arrivées',
      checkInPoint: { x: 18, y: 44 },
      securityPoint: { x: 30, y: 50 },
      baggagePoint: { x: 18, y: 60 }
    },
    connectors: [
      {
        points: [{ x: 48, y: 32 }, { x: 64, y: 28 }],
        width: 7,
        label: 'North Airside Tunnel',
        labelFr: 'Tunnel vers Satellites Nord',
        isUnderground: true
      },
      {
        points: [{ x: 48, y: 68 }, { x: 64, y: 72 }],
        width: 7,
        label: 'South Airside Tunnel',
        labelFr: 'Tunnel vers Satellites Sud',
        isUnderground: true
      }
    ],
    zones: {
      't1-rotunda': {
        armRect: { x: 34, y: 28, width: 24, height: 44 },
        armPolygon: rectToPolygon({ x: 34, y: 28, width: 24, height: 44 }),
        labelPoint: { x: 46, y: 50 },
        xPercent: 46,
        yPercent: 50,
        widthPercent: 24,
        gates: lineGates('t1-rotunda', ['10', '20', '30', '38'], { x: 37, y: 72 }, { x: 55, y: 72 }, 'bottom')
      },
      't1-sat-north': {
        armRect: { x: 62, y: 14, width: 28, height: 28 },
        armPolygon: rectToPolygon({ x: 62, y: 14, width: 28, height: 28 }),
        labelPoint: { x: 76, y: 28 },
        xPercent: 76,
        yPercent: 28,
        widthPercent: 28,
        gates: lineGates('t1-sat-north', ['40', '46', '52', '58'], { x: 65, y: 14 }, { x: 87, y: 14 }, 'top')
      },
      't1-sat-south': {
        armRect: { x: 62, y: 58, width: 28, height: 28 },
        armPolygon: rectToPolygon({ x: 62, y: 58, width: 28, height: 28 }),
        labelPoint: { x: 76, y: 72 },
        xPercent: 76,
        yPercent: 72,
        widthPercent: 28,
        gates: lineGates('t1-sat-south', ['60', '66', '72', '78'], { x: 65, y: 86 }, { x: 87, y: 86 }, 'bottom')
      }
    }
  },

  // 21. AMS Schiphol — Main Lounge/Plaza Terminal Body fanning Northwest Wing D, Central Wing E/F & South Wing G
  'ams-main': {
    compassDeg: 45,
    terminalBody: {
      bounds: { x: 16, y: 60, width: 68, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Schiphol Plaza & NS Railway Underground',
      landsideLabelFr: 'Schiphol Plaza et gare ferroviaire NS',
      checkInPoint: { x: 36, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 68, y: 72 }
    },
    zones: {
      'wing-d': {
        armPolygon: [
          { x: 12, y: 20 },
          { x: 32, y: 18 },
          { x: 38, y: 60 },
          { x: 18, y: 60 }
        ],
        labelPoint: { x: 25, y: 40 },
        xPercent: 25,
        yPercent: 40,
        widthPercent: 22,
        gates: lineGates('wing-d', ['D1', 'D28', 'D58', 'D87'], { x: 12, y: 24 }, { x: 17, y: 56 }, 'left')
      },
      'wing-ef': {
        armRect: { x: 38, y: 18, width: 24, height: 42 },
        armPolygon: rectToPolygon({ x: 38, y: 18, width: 24, height: 42 }),
        labelPoint: { x: 50, y: 39 },
        xPercent: 50,
        yPercent: 39,
        widthPercent: 24,
        gates: lineGates('wing-ef', ['E1', 'E18', 'F2', 'F9'], { x: 41, y: 18 }, { x: 59, y: 18 }, 'top')
      },
      'wing-g': {
        armPolygon: [
          { x: 68, y: 20 },
          { x: 88, y: 22 },
          { x: 82, y: 60 },
          { x: 62, y: 60 }
        ],
        labelPoint: { x: 75, y: 40 },
        xPercent: 75,
        yPercent: 40,
        widthPercent: 22,
        gates: lineGates('wing-g', ['G1', 'G3', 'G6', 'G9'], { x: 88, y: 26 }, { x: 83, y: 56 }, 'right')
      }
    }
  },

  // 22. FRA Terminal 1 — Central Spine with long West Double-Level Concourse A/Z and East Angled Concourse B
  'fra-t1': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 24, y: 14, width: 52, height: 22 },
      landsideEdge: 'top',
      landsideLabel: 'Regional & Long-Distance Rail Stations / Halls A–C',
      landsideLabelFr: 'Gares ferroviaires / Halls Départs A–C',
      checkInPoint: { x: 38, y: 21 },
      securityPoint: { x: 56, y: 28 },
      baggagePoint: { x: 68, y: 21 }
    },
    zones: {
      'concourse-a': {
        armRect: { x: 10, y: 36, width: 32, height: 24 },
        armPolygon: rectToPolygon({ x: 10, y: 36, width: 32, height: 24 }),
        labelPoint: { x: 26, y: 48 },
        xPercent: 26,
        yPercent: 48,
        widthPercent: 32,
        gates: lineGates('concourse-a', ['A1', 'A22', 'A45', 'A69'], { x: 10, y: 40 }, { x: 10, y: 56 }, 'left')
      },
      'concourse-z': {
        armRect: { x: 16, y: 60, width: 42, height: 22 },
        armPolygon: rectToPolygon({ x: 16, y: 60, width: 42, height: 22 }),
        labelPoint: { x: 37, y: 71 },
        xPercent: 37,
        yPercent: 71,
        widthPercent: 42,
        gates: lineGates('concourse-z', ['Z11', 'Z28', 'Z50', 'Z69'], { x: 20, y: 82 }, { x: 54, y: 82 }, 'bottom')
      },
      'concourse-b': {
        armPolygon: [
          { x: 58, y: 36 },
          { x: 88, y: 36 },
          { x: 90, y: 74 },
          { x: 62, y: 74 }
        ],
        labelPoint: { x: 74, y: 55 },
        xPercent: 74,
        yPercent: 55,
        widthPercent: 28,
        gates: lineGates('concourse-b', ['B1', 'B22', 'B43', 'B63'], { x: 89, y: 40 }, { x: 90, y: 70 }, 'right')
      }
    }
  },

  // 23. MAD Terminal 4 — West Linear Undulating Main Building (H, J/K) + Solid APM Train East to Satellite T4S
  'mad-t4': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 10, y: 14, width: 18, height: 72 },
      landsideEdge: 'left',
      landsideLabel: 'Metro Line 8 / Cercanías C-1 & Curbside',
      landsideLabelFr: 'Métro Ligne 8 / Cercanías C-1 et Départs',
      checkInPoint: { x: 16, y: 36 },
      securityPoint: { x: 24, y: 50 },
      baggagePoint: { x: 16, y: 66 }
    },
    connectors: [
      {
        points: [{ x: 52, y: 50 }, { x: 68, y: 50 }],
        width: 9,
        label: 'T4 ↔ T4S Automated Underground APM',
        labelFr: 'Navette souterraine APM (T4 ↔ T4S)',
        isUnderground: true
      }
    ],
    zones: {
      't4-h': {
        armRect: { x: 28, y: 14, width: 24, height: 36 },
        armPolygon: rectToPolygon({ x: 28, y: 14, width: 24, height: 36 }),
        labelPoint: { x: 40, y: 32 },
        xPercent: 40,
        yPercent: 32,
        widthPercent: 24,
        gates: lineGates('t4-h', ['H1', 'H12', 'H24', 'H35'], { x: 52, y: 18 }, { x: 52, y: 46 }, 'right')
      },
      't4-jk': {
        armRect: { x: 28, y: 50, width: 24, height: 36 },
        armPolygon: rectToPolygon({ x: 28, y: 50, width: 24, height: 36 }),
        labelPoint: { x: 40, y: 68 },
        xPercent: 40,
        yPercent: 68,
        widthPercent: 24,
        gates: lineGates('t4-jk', ['J40', 'J58', 'K76', 'K98'], { x: 52, y: 54 }, { x: 52, y: 82 }, 'right')
      },
      't4s-sat': {
        armRect: { x: 68, y: 18, width: 22, height: 64 },
        armPolygon: rectToPolygon({ x: 68, y: 18, width: 22, height: 64 }),
        labelPoint: { x: 79, y: 50 },
        xPercent: 79,
        yPercent: 50,
        widthPercent: 22,
        gates: lineGates('t4s-sat', ['R1', 'S25', 'S50', 'U74'], { x: 90, y: 22 }, { x: 90, y: 78 }, 'right')
      }
    }
  },

  // 24. FCO Terminal 3 — West Main Piazza extending via Central Concourse E + Solid SkyBridge to Satellite E31-E44
  'fco-t3': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 8, y: 20, width: 20, height: 60 },
      landsideEdge: 'left',
      landsideLabel: 'Leonardo Express Rail & Arrivals T3',
      landsideLabelFr: 'Train Leonardo Express et Arrivées T3',
      checkInPoint: { x: 15, y: 38 },
      securityPoint: { x: 24, y: 50 },
      baggagePoint: { x: 15, y: 64 }
    },
    connectors: [
      {
        points: [{ x: 62, y: 50 }, { x: 72, y: 50 }],
        width: 9,
        label: 'People Mover SkyBridge',
        labelFr: 'Passerelle People Mover',
        isUnderground: false
      }
    ],
    zones: {
      'e-main': {
        armRect: { x: 28, y: 24, width: 16, height: 52 },
        armPolygon: rectToPolygon({ x: 28, y: 24, width: 16, height: 52 }),
        labelPoint: { x: 36, y: 50 },
        xPercent: 36,
        yPercent: 50,
        widthPercent: 16,
        gates: lineGates('e-main', ['E1', 'E3', 'E6', 'E8'], { x: 30, y: 24 }, { x: 42, y: 24 }, 'top')
      },
      'e-concourse': {
        armRect: { x: 44, y: 34, width: 18, height: 32 },
        armPolygon: rectToPolygon({ x: 44, y: 34, width: 18, height: 32 }),
        labelPoint: { x: 53, y: 50 },
        xPercent: 53,
        yPercent: 50,
        widthPercent: 18,
        gates: lineGates('e-concourse', ['E11', 'E15', 'E20', 'E24'], { x: 46, y: 66 }, { x: 60, y: 66 }, 'bottom')
      },
      'e-sat': {
        armRect: { x: 72, y: 24, width: 20, height: 52 },
        armPolygon: rectToPolygon({ x: 72, y: 24, width: 20, height: 52 }),
        labelPoint: { x: 82, y: 50 },
        xPercent: 82,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('e-sat', ['E31', 'E35', 'E40', 'E44'], { x: 92, y: 28 }, { x: 92, y: 72 }, 'right')
      }
    }
  },

  // 25. ZRH Zurich — South Landside Airport Center + A/B & D Gates + Solid Skymetro North to Midfield Dock E
  'zrh-main': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 16, y: 64, width: 68, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'SBB Underground Railway Station & Check-in',
      landsideLabelFr: 'Gare ferroviaire SBB et Enregistrement',
      checkInPoint: { x: 34, y: 74 },
      securityPoint: { x: 50, y: 69 },
      baggagePoint: { x: 66, y: 75 }
    },
    connectors: [
      {
        points: [{ x: 64, y: 42 }, { x: 56, y: 32 }],
        width: 8,
        label: 'Skymetro Underground Train',
        labelFr: 'Métro souterrain Skymetro',
        isUnderground: true
      }
    ],
    zones: {
      'airside-ab': {
        armRect: { x: 14, y: 42, width: 34, height: 22 },
        armPolygon: rectToPolygon({ x: 14, y: 42, width: 34, height: 22 }),
        labelPoint: { x: 31, y: 53 },
        xPercent: 31,
        yPercent: 53,
        widthPercent: 34,
        gates: lineGates('airside-ab', ['A01', 'A52', 'B10', 'B44'], { x: 17, y: 42 }, { x: 45, y: 42 }, 'top')
      },
      'gates-d': {
        armRect: { x: 48, y: 42, width: 32, height: 22 },
        armPolygon: rectToPolygon({ x: 48, y: 42, width: 32, height: 22 }),
        labelPoint: { x: 64, y: 53 },
        xPercent: 64,
        yPercent: 53,
        widthPercent: 32,
        gates: lineGates('gates-d', ['D31', 'D40', 'D49', 'D58'], { x: 51, y: 42 }, { x: 77, y: 42 }, 'top')
      },
      'dock-e': {
        armRect: { x: 24, y: 14, width: 52, height: 18 },
        armPolygon: rectToPolygon({ x: 24, y: 14, width: 52, height: 18 }),
        labelPoint: { x: 50, y: 23 },
        xPercent: 50,
        yPercent: 23,
        widthPercent: 52,
        gates: lineGates('dock-e', ['E16', 'E33', 'E50', 'E67'], { x: 27, y: 14 }, { x: 73, y: 14 }, 'top')
      }
    }
  },

  // 26. MUC Terminal 2 — West N-S Double-Deck Main T2 (G/H) + Solid PTS Train East to T2 Satellite (K/L)
  'muc-t2': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 10, y: 16, width: 20, height: 68 },
      landsideEdge: 'left',
      landsideLabel: 'MAC Forum & S-Bahn S1/S8 Underground',
      landsideLabelFr: 'MAC Forum et trains S-Bahn S1/S8',
      checkInPoint: { x: 17, y: 38 },
      securityPoint: { x: 26, y: 50 },
      baggagePoint: { x: 17, y: 64 }
    },
    connectors: [
      {
        points: [{ x: 54, y: 50 }, { x: 68, y: 50 }],
        width: 9,
        label: 'PTS Underground People Mover',
        labelFr: 'Navette souterraine PTS',
        isUnderground: true
      }
    ],
    zones: {
      't2-g': {
        armRect: { x: 30, y: 16, width: 24, height: 34 },
        armPolygon: rectToPolygon({ x: 30, y: 16, width: 24, height: 34 }),
        labelPoint: { x: 42, y: 33 },
        xPercent: 42,
        yPercent: 33,
        widthPercent: 24,
        gates: lineGates('t2-g', ['G01', 'G28', 'G56', 'G86'], { x: 54, y: 20 }, { x: 54, y: 46 }, 'right')
      },
      't2-h': {
        armRect: { x: 30, y: 50, width: 24, height: 34 },
        armPolygon: rectToPolygon({ x: 30, y: 50, width: 24, height: 34 }),
        labelPoint: { x: 42, y: 67 },
        xPercent: 42,
        yPercent: 67,
        widthPercent: 24,
        gates: lineGates('t2-h', ['H01', 'H16', 'H32', 'H48'], { x: 54, y: 54 }, { x: 54, y: 80 }, 'right')
      },
      't2-sat': {
        armRect: { x: 68, y: 18, width: 22, height: 64 },
        armPolygon: rectToPolygon({ x: 68, y: 18, width: 22, height: 64 }),
        labelPoint: { x: 79, y: 50 },
        xPercent: 79,
        yPercent: 50,
        widthPercent: 22,
        gates: lineGates('t2-sat', ['K01', 'K16', 'L15', 'L32'], { x: 90, y: 22 }, { x: 90, y: 78 }, 'right')
      }
    }
  },

  // 27. DUB Terminal 2 — Main Check-in Hall extending straight into T2 & US CBP Preclearance Wing
  'dub-t2': {
    compassDeg: 295,
    terminalBody: {
      bounds: { x: 10, y: 26, width: 24, height: 48 },
      landsideEdge: 'left',
      landsideLabel: 'Dublin Express Coach Plaza & T2 Arrivals',
      landsideLabelFr: 'Navettes Dublin Express et Arrivées T2',
      checkInPoint: { x: 18, y: 40 },
      securityPoint: { x: 30, y: 50 },
      baggagePoint: { x: 18, y: 62 }
    },
    zones: {
      't2-main': {
        armRect: { x: 34, y: 32, width: 20, height: 36 },
        armPolygon: rectToPolygon({ x: 34, y: 32, width: 20, height: 36 }),
        labelPoint: { x: 44, y: 50 },
        xPercent: 44,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('t2-main', ['401', '404', '407', '410'], { x: 37, y: 32 }, { x: 51, y: 32 }, 'top')
      },
      't2-cbp': {
        armRect: { x: 54, y: 32, width: 18, height: 36 },
        armPolygon: rectToPolygon({ x: 54, y: 32, width: 18, height: 36 }),
        labelPoint: { x: 63, y: 50 },
        xPercent: 63,
        yPercent: 50,
        widthPercent: 18,
        gates: lineGates('t2-cbp', ['411', '413', '415', '416'], { x: 56, y: 68 }, { x: 70, y: 68 }, 'bottom')
      },
      't2-usa': {
        armRect: { x: 72, y: 32, width: 20, height: 36 },
        armPolygon: rectToPolygon({ x: 72, y: 32, width: 20, height: 36 }),
        labelPoint: { x: 82, y: 50 },
        xPercent: 82,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('t2-usa', ['417', '420', '423', '426'], { x: 75, y: 32 }, { x: 89, y: 32 }, 'top')
      }
    }
  },

  // 28. LIS Terminal 1 — Central Retail Plaza separating Schengen Wing (SW) and Non-Schengen Finger (NE)
  'lis-t1': {
    compassDeg: 35,
    terminalBody: {
      bounds: { x: 24, y: 60, width: 52, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Metro Linha Vermelha (Aeroporto) & Arrivals',
      landsideLabelFr: 'Métro Ligne Rouge (Aeroporto) et Arrivées',
      checkInPoint: { x: 38, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 68, y: 72 }
    },
    zones: {
      't1-schengen': {
        armRect: { x: 10, y: 28, width: 28, height: 32 },
        armPolygon: rectToPolygon({ x: 10, y: 28, width: 28, height: 32 }),
        labelPoint: { x: 24, y: 44 },
        xPercent: 24,
        yPercent: 44,
        widthPercent: 28,
        gates: lineGates('t1-schengen', ['7', '14', '20', '26'], { x: 13, y: 28 }, { x: 35, y: 28 }, 'top')
      },
      't1-plaza': {
        armRect: { x: 38, y: 26, width: 24, height: 34 },
        armPolygon: rectToPolygon({ x: 38, y: 26, width: 24, height: 34 }),
        labelPoint: { x: 50, y: 43 },
        xPercent: 50,
        yPercent: 43,
        widthPercent: 24,
        gates: []
      },
      't1-nonschengen': {
        armRect: { x: 62, y: 24, width: 28, height: 36 },
        armPolygon: rectToPolygon({ x: 62, y: 24, width: 28, height: 36 }),
        labelPoint: { x: 76, y: 42 },
        xPercent: 76,
        yPercent: 42,
        widthPercent: 28,
        gates: lineGates('t1-nonschengen', ['41', '43', '45', '47'], { x: 65, y: 24 }, { x: 87, y: 24 }, 'top')
      }
    }
  },

  // 29. IST Main Terminal — Sweeping Tulip Central Hall fanning Splayed Concourses A/B (West) and D/F (East)
  'ist-main': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 26, y: 62, width: 48, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Metro M11 & Havaist Express Arrivals',
      landsideLabelFr: 'Métro M11 et navettes Havaist',
      checkInPoint: { x: 40, y: 72 },
      securityPoint: { x: 54, y: 67 },
      baggagePoint: { x: 66, y: 74 }
    },
    zones: {
      'concourse-ab': {
        armPolygon: [
          { x: 10, y: 24 },
          { x: 34, y: 28 },
          { x: 38, y: 62 },
          { x: 12, y: 54 }
        ],
        labelPoint: { x: 23, y: 42 },
        xPercent: 23,
        yPercent: 42,
        widthPercent: 24,
        gates: angledGates('concourse-ab', ['A1', 'A9', 'B8', 'B18'], { x: 13, y: 25 }, { x: 33, y: 28 }, -2)
      },
      'central-hub': {
        armRect: { x: 38, y: 28, width: 24, height: 34 },
        armPolygon: rectToPolygon({ x: 38, y: 28, width: 24, height: 34 }),
        labelPoint: { x: 50, y: 45 },
        xPercent: 50,
        yPercent: 45,
        widthPercent: 24,
        gates: []
      },
      'concourse-df': {
        armPolygon: [
          { x: 66, y: 28 },
          { x: 90, y: 24 },
          { x: 88, y: 54 },
          { x: 62, y: 62 }
        ],
        labelPoint: { x: 77, y: 42 },
        xPercent: 77,
        yPercent: 42,
        widthPercent: 24,
        gates: angledGates('concourse-df', ['D1', 'D10', 'F8', 'F18'], { x: 67, y: 28 }, { x: 87, y: 25 }, -2)
      }
    }
  },

  // 30. BCN Terminal 1 — Barcelona Sword/Cross Plan: Landside Sky Centre + Schengen A/B + Non-Schengen D/E
  'bcn-t1': {
    compassDeg: 45,
    terminalBody: {
      bounds: { x: 26, y: 60, width: 48, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Metro L9 Sud (Aeroport T1) & Aerobús',
      landsideLabelFr: 'Métro L9 Sud (Aeroport T1) et Aerobús',
      checkInPoint: { x: 38, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 66, y: 73 }
    },
    zones: {
      't1-ab': {
        armRect: { x: 10, y: 34, width: 28, height: 26 },
        armPolygon: rectToPolygon({ x: 10, y: 34, width: 28, height: 26 }),
        labelPoint: { x: 24, y: 47 },
        xPercent: 24,
        yPercent: 47,
        widthPercent: 28,
        gates: lineGates('t1-ab', ['A01', 'A20', 'B38', 'B59'], { x: 13, y: 34 }, { x: 35, y: 34 }, 'top')
      },
      't1-sky': {
        armRect: { x: 38, y: 28, width: 24, height: 32 },
        armPolygon: rectToPolygon({ x: 38, y: 28, width: 24, height: 32 }),
        labelPoint: { x: 50, y: 44 },
        xPercent: 50,
        yPercent: 44,
        widthPercent: 24,
        gates: lineGates('t1-sky', ['C70', 'C76', 'C83', 'C89'], { x: 41, y: 28 }, { x: 59, y: 28 }, 'top')
      },
      't1-de': {
        armRect: { x: 62, y: 20, width: 28, height: 40 },
        armPolygon: rectToPolygon({ x: 62, y: 20, width: 28, height: 40 }),
        labelPoint: { x: 76, y: 40 },
        xPercent: 76,
        yPercent: 40,
        widthPercent: 28,
        gates: lineGates('t1-de', ['D01', 'D35', 'E60', 'E85'], { x: 65, y: 20 }, { x: 87, y: 20 }, 'top')
      }
    }
  },

  // 31. CPH Terminal 3 — Unified Check-in/Metro Hub branching into Wings A/B (West), Central D & Wing C (East)
  'cph-t3': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 26, y: 60, width: 48, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Metro M2 & Øresundståg Underground Station',
      landsideLabelFr: 'Métro M2 et gare Øresundståg',
      checkInPoint: { x: 40, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 66, y: 72 }
    },
    zones: {
      'cph-ab': {
        armPolygon: [
          { x: 10, y: 28 },
          { x: 34, y: 32 },
          { x: 38, y: 60 },
          { x: 14, y: 56 }
        ],
        labelPoint: { x: 24, y: 44 },
        xPercent: 24,
        yPercent: 44,
        widthPercent: 24,
        gates: angledGates('cph-ab', ['A2', 'A18', 'B6', 'B19'], { x: 13, y: 29 }, { x: 32, y: 32 }, -2)
      },
      'cph-hub': {
        armRect: { x: 38, y: 30, width: 24, height: 30 },
        armPolygon: rectToPolygon({ x: 38, y: 30, width: 24, height: 30 }),
        labelPoint: { x: 50, y: 45 },
        xPercent: 50,
        yPercent: 45,
        widthPercent: 24,
        gates: lineGates('cph-hub', ['D1', 'D35', 'D70', 'D104'], { x: 41, y: 30 }, { x: 59, y: 30 }, 'top')
      },
      'cph-c': {
        armPolygon: [
          { x: 66, y: 30 },
          { x: 90, y: 24 },
          { x: 86, y: 56 },
          { x: 62, y: 60 }
        ],
        labelPoint: { x: 76, y: 42 },
        xPercent: 76,
        yPercent: 42,
        widthPercent: 24,
        gates: angledGates('cph-c', ['C15', 'C24', 'C32', 'C40'], { x: 68, y: 30 }, { x: 87, y: 25 }, -2)
      }
    }
  },

  // 32. VIE Terminal 3 — West Check-in/Plaza leading straight into Two-Level Spine F (Level 1) & G (Level 3)
  'vie-t3': {
    compassDeg: 115,
    terminalBody: {
      bounds: { x: 10, y: 24, width: 22, height: 52 },
      landsideEdge: 'left',
      landsideLabel: 'CAT City Airport Train & S7 Railway',
      landsideLabelFr: 'Train rapide CAT et S-Bahn S7',
      checkInPoint: { x: 18, y: 38 },
      securityPoint: { x: 28, y: 50 },
      baggagePoint: { x: 18, y: 64 }
    },
    zones: {
      't3-plaza': {
        armRect: { x: 32, y: 28, width: 18, height: 44 },
        armPolygon: rectToPolygon({ x: 32, y: 28, width: 18, height: 44 }),
        labelPoint: { x: 41, y: 50 },
        xPercent: 41,
        yPercent: 50,
        widthPercent: 18,
        gates: []
      },
      'concourse-f': {
        armRect: { x: 50, y: 22, width: 40, height: 28 },
        armPolygon: rectToPolygon({ x: 50, y: 22, width: 40, height: 28 }),
        labelPoint: { x: 70, y: 36 },
        xPercent: 70,
        yPercent: 36,
        widthPercent: 40,
        gates: lineGates('concourse-f', ['F01', 'F12', 'F24', 'F37'], { x: 54, y: 22 }, { x: 86, y: 22 }, 'top')
      },
      'concourse-g': {
        armRect: { x: 50, y: 50, width: 40, height: 28 },
        armPolygon: rectToPolygon({ x: 50, y: 50, width: 40, height: 28 }),
        labelPoint: { x: 70, y: 64 },
        xPercent: 70,
        yPercent: 64,
        widthPercent: 40,
        gates: lineGates('concourse-g', ['G01', 'G12', 'G24', 'G37'], { x: 54, y: 78 }, { x: 86, y: 78 }, 'bottom')
      }
    }
  },

  // ======================= ASIA & MIDDLE EAST =======================

  // 33. HND Terminal 3 — Check-in/Monorail Core branching diagonally SW (105-109) & NE (140-149)
  'hnd-t3': {
    compassDeg: 315,
    terminalBody: {
      bounds: { x: 30, y: 62, width: 40, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Tokyo Monorail & Keikyu Line Arrivals',
      landsideLabelFr: 'Monorail de Tokyo et ligne Keikyu',
      checkInPoint: { x: 42, y: 72 },
      securityPoint: { x: 54, y: 67 },
      baggagePoint: { x: 64, y: 74 }
    },
    zones: {
      't3-south': {
        armPolygon: [
          { x: 10, y: 26 },
          { x: 38, y: 32 },
          { x: 38, y: 58 },
          { x: 12, y: 50 }
        ],
        labelPoint: { x: 24, y: 42 },
        xPercent: 24,
        yPercent: 42,
        widthPercent: 26,
        gates: angledGates('t3-south', ['105', '106', '108', '109'], { x: 13, y: 27 }, { x: 35, y: 31 }, -2)
      },
      't3-center': {
        armRect: { x: 38, y: 30, width: 24, height: 32 },
        armPolygon: rectToPolygon({ x: 38, y: 30, width: 24, height: 32 }),
        labelPoint: { x: 50, y: 46 },
        xPercent: 50,
        yPercent: 46,
        widthPercent: 24,
        gates: lineGates('t3-center', ['110', '111', '113', '114'], { x: 41, y: 30 }, { x: 59, y: 30 }, 'top')
      },
      't3-north': {
        armPolygon: [
          { x: 62, y: 32 },
          { x: 90, y: 22 },
          { x: 88, y: 48 },
          { x: 62, y: 58 }
        ],
        labelPoint: { x: 76, y: 40 },
        xPercent: 76,
        yPercent: 40,
        widthPercent: 26,
        gates: angledGates('t3-north', ['140', '143', '146', '149'], { x: 64, y: 32 }, { x: 87, y: 23 }, -2)
      }
    }
  },

  // 34. KIX Terminal 1 — World-Famous 1.7km Linear Spine (Center Plaza flanking North & South Shuttle Wings)
  'kix-t1': {
    compassDeg: 315,
    terminalBody: {
      bounds: { x: 26, y: 60, width: 48, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'JR Haruka / Nankai Rapi:t Rail & Aeroplaza',
      landsideLabelFr: 'Gare JR Haruka / Nankai Rapi:t et Aeroplaza',
      checkInPoint: { x: 40, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 66, y: 72 }
    },
    zones: {
      'kix-north': {
        armRect: { x: 8, y: 30, width: 28, height: 30 },
        armPolygon: rectToPolygon({ x: 8, y: 30, width: 28, height: 30 }),
        labelPoint: { x: 22, y: 45 },
        xPercent: 22,
        yPercent: 45,
        widthPercent: 28,
        gates: lineGates('kix-north', ['1', '6', '11', '16'], { x: 11, y: 30 }, { x: 33, y: 30 }, 'top')
      },
      'kix-center': {
        armRect: { x: 36, y: 26, width: 28, height: 34 },
        armPolygon: rectToPolygon({ x: 36, y: 26, width: 28, height: 34 }),
        labelPoint: { x: 50, y: 43 },
        xPercent: 50,
        yPercent: 43,
        widthPercent: 28,
        gates: lineGates('kix-center', ['17', '20', '22', '25'], { x: 39, y: 26 }, { x: 61, y: 26 }, 'top')
      },
      'kix-south': {
        armRect: { x: 64, y: 30, width: 28, height: 30 },
        armPolygon: rectToPolygon({ x: 64, y: 30, width: 28, height: 30 }),
        labelPoint: { x: 78, y: 45 },
        xPercent: 78,
        yPercent: 45,
        widthPercent: 28,
        gates: lineGates('kix-south', ['26', '31', '36', '41'], { x: 67, y: 30 }, { x: 89, y: 30 }, 'top')
      }
    }
  },

  // 35. ICN Terminal 1 — Sweeping Crescent Main Building (East 1-20, Central 21-31, West 32-50)
  'icn-t1': {
    compassDeg: 320,
    terminalBody: {
      bounds: { x: 26, y: 60, width: 48, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'AREX Express Rail & Transportation Center',
      landsideLabelFr: 'Train rapide AREX et pôle transport',
      checkInPoint: { x: 38, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 66, y: 74 }
    },
    zones: {
      't1-east': {
        armPolygon: [
          { x: 8, y: 36 },
          { x: 36, y: 28 },
          { x: 36, y: 60 },
          { x: 10, y: 66 }
        ],
        labelPoint: { x: 22, y: 47 },
        xPercent: 22,
        yPercent: 47,
        widthPercent: 26,
        gates: angledGates('t1-east', ['1', '7', '14', '20'], { x: 11, y: 36 }, { x: 33, y: 29 }, -2)
      },
      't1-center': {
        armRect: { x: 36, y: 26, width: 28, height: 34 },
        armPolygon: rectToPolygon({ x: 36, y: 26, width: 28, height: 34 }),
        labelPoint: { x: 50, y: 43 },
        xPercent: 50,
        yPercent: 43,
        widthPercent: 28,
        gates: lineGates('t1-center', ['21', '24', '28', '31'], { x: 39, y: 26 }, { x: 61, y: 26 }, 'top')
      },
      't1-west': {
        armPolygon: [
          { x: 64, y: 28 },
          { x: 92, y: 36 },
          { x: 90, y: 66 },
          { x: 64, y: 60 }
        ],
        labelPoint: { x: 78, y: 47 },
        xPercent: 78,
        yPercent: 47,
        widthPercent: 26,
        gates: angledGates('t1-west', ['32', '38', '44', '50'], { x: 67, y: 29 }, { x: 89, y: 36 }, -2)
      }
    }
  },

  // 36. PEK Terminal 3E — T3C Check-in/Rail South via Solid APM Train to Y-Shaped International T3E Concourse
  'pek-t3e': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 30, y: 66, width: 40, height: 20 },
      landsideEdge: 'bottom',
      landsideLabel: 'T3C Check-in Hall & Capital Airport Express',
      landsideLabelFr: 'Hall T3C et train Airport Express',
      checkInPoint: { x: 40, y: 76 },
      securityPoint: { x: 56, y: 71 },
      baggagePoint: { x: 64, y: 78 }
    },
    connectors: [
      {
        points: [{ x: 50, y: 66 }, { x: 50, y: 52 }],
        width: 10,
        label: 'T3C ↔ T3E APM People Mover',
        labelFr: 'Navette APM (T3C ↔ T3E)',
        isUnderground: true
      }
    ],
    zones: {
      'e-west': {
        armPolygon: [
          { x: 10, y: 22 },
          { x: 38, y: 24 },
          { x: 38, y: 52 },
          { x: 12, y: 46 }
        ],
        labelPoint: { x: 24, y: 36 },
        xPercent: 24,
        yPercent: 36,
        widthPercent: 28,
        gates: lineGates('e-west', ['E01', 'E04', 'E08', 'E12'], { x: 13, y: 22 }, { x: 35, y: 24 }, 'top')
      },
      'e-center': {
        armRect: { x: 38, y: 22, width: 24, height: 30 },
        armPolygon: rectToPolygon({ x: 38, y: 22, width: 24, height: 30 }),
        labelPoint: { x: 50, y: 37 },
        xPercent: 50,
        yPercent: 37,
        widthPercent: 24,
        gates: lineGates('e-center', ['E13', 'E17', 'E21', 'E24'], { x: 41, y: 22 }, { x: 59, y: 22 }, 'top')
      },
      'e-east': {
        armPolygon: [
          { x: 62, y: 24 },
          { x: 90, y: 22 },
          { x: 88, y: 46 },
          { x: 62, y: 52 }
        ],
        labelPoint: { x: 76, y: 36 },
        xPercent: 76,
        yPercent: 36,
        widthPercent: 28,
        gates: lineGates('e-east', ['E25', 'E28', 'E32', 'E36'], { x: 65, y: 24 }, { x: 87, y: 22 }, 'top')
      }
    }
  },

  // 37. PVG Terminal 1 — Linear N-S International Concourse attached to East Check-in & Maglev Station
  'pvg-t1': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 66, y: 20, width: 22, height: 60 },
      landsideEdge: 'right',
      landsideLabel: 'Shanghai Maglev / Metro Line 2 & Check-in',
      landsideLabelFr: 'Maglev de Shanghai / Métro Ligne 2',
      checkInPoint: { x: 80, y: 38 },
      securityPoint: { x: 70, y: 50 },
      baggagePoint: { x: 80, y: 66 }
    },
    zones: {
      't1-north': {
        armRect: { x: 16, y: 18, width: 50, height: 22 },
        armPolygon: rectToPolygon({ x: 16, y: 18, width: 50, height: 22 }),
        labelPoint: { x: 41, y: 29 },
        xPercent: 41,
        yPercent: 29,
        widthPercent: 50,
        gates: lineGates('t1-north', ['25', '26', '27', '28', '29'], { x: 16, y: 20 }, { x: 16, y: 38 }, 'left')
      },
      't1-mid': {
        armRect: { x: 16, y: 40, width: 50, height: 20 },
        armPolygon: rectToPolygon({ x: 16, y: 40, width: 50, height: 20 }),
        labelPoint: { x: 41, y: 50 },
        xPercent: 41,
        yPercent: 50,
        widthPercent: 50,
        gates: lineGates('t1-mid', ['20', '21', '22', '23', '24'], { x: 16, y: 42 }, { x: 16, y: 58 }, 'left')
      },
      't1-south': {
        armRect: { x: 16, y: 60, width: 50, height: 22 },
        armPolygon: rectToPolygon({ x: 16, y: 60, width: 50, height: 22 }),
        labelPoint: { x: 41, y: 71 },
        xPercent: 41,
        yPercent: 71,
        widthPercent: 50,
        gates: lineGates('t1-south', ['15', '16', '17', '18', '19'], { x: 16, y: 62 }, { x: 16, y: 80 }, 'left')
      }
    }
  },

  // 38. HKG Terminal 1 — Iconic HKIA Y-Concourse: East Hall Check-in/AEL -> Central Spine -> Y-Fork West Gates (40-71)
  'hkg-t1': {
    compassDeg: 265,
    terminalBody: {
      bounds: { x: 70, y: 20, width: 20, height: 60 },
      landsideEdge: 'right',
      landsideLabel: 'Airport Express Train & Arrivals Hall',
      landsideLabelFr: 'Train Airport Express et Arrivées',
      checkInPoint: { x: 82, y: 38 },
      securityPoint: { x: 73, y: 50 },
      baggagePoint: { x: 82, y: 66 }
    },
    zones: {
      'east-hall': {
        armRect: { x: 48, y: 20, width: 22, height: 60 },
        armPolygon: rectToPolygon({ x: 48, y: 20, width: 22, height: 60 }),
        labelPoint: { x: 59, y: 50 },
        xPercent: 59,
        yPercent: 50,
        widthPercent: 22,
        gates: lineGates('east-hall', ['1', '8', '16', '24'], { x: 51, y: 20 }, { x: 67, y: 20 }, 'top')
      },
      'mid-spine': {
        armRect: { x: 30, y: 36, width: 18, height: 28 },
        armPolygon: rectToPolygon({ x: 30, y: 36, width: 18, height: 28 }),
        labelPoint: { x: 39, y: 50 },
        xPercent: 39,
        yPercent: 50,
        widthPercent: 18,
        gates: lineGates('mid-spine', ['25', '29', '33', '36'], { x: 32, y: 64 }, { x: 46, y: 64 }, 'bottom')
      },
      'west-y': {
        armPolygon: [
          { x: 10, y: 18 },
          { x: 30, y: 36 },
          { x: 30, y: 64 },
          { x: 10, y: 82 }
        ],
        labelPoint: { x: 19, y: 50 },
        xPercent: 19,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('west-y', ['40', '50', '60', '71'], { x: 10, y: 24 }, { x: 10, y: 76 }, 'left')
      }
    }
  },

  // 39. TPE Terminal 2 — Central Departure Hall connecting Parallel South Concourse C & North Concourse D
  'tpe-t2': {
    compassDeg: 25,
    terminalBody: {
      bounds: { x: 12, y: 24, width: 22, height: 52 },
      landsideEdge: 'left',
      landsideLabel: 'Taoyuan Airport MRT (A13) & Arrivals',
      landsideLabelFr: 'Métro Airport MRT (A13) et Arrivées',
      checkInPoint: { x: 20, y: 38 },
      securityPoint: { x: 30, y: 50 },
      baggagePoint: { x: 20, y: 64 }
    },
    zones: {
      'concourse-c': {
        armRect: { x: 54, y: 16, width: 34, height: 26 },
        armPolygon: rectToPolygon({ x: 54, y: 16, width: 34, height: 26 }),
        labelPoint: { x: 71, y: 29 },
        xPercent: 71,
        yPercent: 29,
        widthPercent: 34,
        gates: lineGates('concourse-c', ['C1', 'C4', 'C7', 'C10'], { x: 58, y: 16 }, { x: 84, y: 16 }, 'top')
      },
      't2-central': {
        armRect: { x: 34, y: 24, width: 22, height: 52 },
        armPolygon: rectToPolygon({ x: 34, y: 24, width: 22, height: 52 }),
        labelPoint: { x: 45, y: 50 },
        xPercent: 45,
        yPercent: 50,
        widthPercent: 22,
        gates: []
      },
      'concourse-d': {
        armRect: { x: 54, y: 58, width: 34, height: 26 },
        armPolygon: rectToPolygon({ x: 54, y: 58, width: 34, height: 26 }),
        labelPoint: { x: 71, y: 71 },
        xPercent: 71,
        yPercent: 71,
        widthPercent: 34,
        gates: lineGates('concourse-d', ['D1', 'D4', 'D7', 'D10'], { x: 58, y: 84 }, { x: 84, y: 84 }, 'bottom')
      }
    }
  },

  // 40. SIN Changi Terminal 1 — Central Transit Mall framing Jewel Changi + Dual Gate Wings C & D
  'sin-t1': {
    compassDeg: 25,
    terminalBody: {
      bounds: { x: 26, y: 60, width: 48, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Jewel Changi Link & Changi MRT Skytrain',
      landsideLabelFr: 'Accès Jewel Changi et Skytrain MRT',
      checkInPoint: { x: 38, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 66, y: 72 }
    },
    zones: {
      'wing-c': {
        armRect: { x: 10, y: 22, width: 26, height: 38 },
        armPolygon: rectToPolygon({ x: 10, y: 22, width: 26, height: 38 }),
        labelPoint: { x: 23, y: 41 },
        xPercent: 23,
        yPercent: 41,
        widthPercent: 26,
        gates: lineGates('wing-c', ['C1', 'C11', 'C20', 'C26'], { x: 10, y: 26 }, { x: 10, y: 56 }, 'left')
      },
      't1-transit': {
        armRect: { x: 36, y: 28, width: 28, height: 32 },
        armPolygon: rectToPolygon({ x: 36, y: 28, width: 28, height: 32 }),
        labelPoint: { x: 50, y: 44 },
        xPercent: 50,
        yPercent: 44,
        widthPercent: 28,
        gates: []
      },
      'wing-d': {
        armRect: { x: 64, y: 22, width: 26, height: 38 },
        armPolygon: rectToPolygon({ x: 64, y: 22, width: 26, height: 38 }),
        labelPoint: { x: 77, y: 41 },
        xPercent: 77,
        yPercent: 41,
        widthPercent: 26,
        gates: lineGates('wing-d', ['D30', 'D36', 'D43', 'D49'], { x: 90, y: 26 }, { x: 90, y: 56 }, 'right')
      }
    }
  },

  // 41. BKK Suvarnabhumi — Central Spine Concourse D crossed symmetrically by East C & West E/F/G Concourses
  'bkk-main': {
    compassDeg: 10,
    terminalBody: {
      bounds: { x: 26, y: 60, width: 48, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Airport Rail Link Basement B1 & Check-in',
      landsideLabelFr: 'Train Airport Rail Link B1 et Enregistrement',
      checkInPoint: { x: 38, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 66, y: 74 }
    },
    zones: {
      'concourse-c': {
        armRect: { x: 10, y: 24, width: 26, height: 36 },
        armPolygon: rectToPolygon({ x: 10, y: 24, width: 26, height: 36 }),
        labelPoint: { x: 23, y: 42 },
        xPercent: 23,
        yPercent: 42,
        widthPercent: 26,
        gates: lineGates('concourse-c', ['C1', 'C4', 'C7', 'C10'], { x: 10, y: 28 }, { x: 10, y: 56 }, 'left')
      },
      'concourse-d': {
        armRect: { x: 36, y: 28, width: 28, height: 32 },
        armPolygon: rectToPolygon({ x: 36, y: 28, width: 28, height: 32 }),
        labelPoint: { x: 50, y: 44 },
        xPercent: 50,
        yPercent: 44,
        widthPercent: 28,
        gates: lineGates('concourse-d', ['D1', 'D3', 'D6', 'D8'], { x: 39, y: 28 }, { x: 61, y: 28 }, 'top')
      },
      'concourse-efg': {
        armRect: { x: 64, y: 24, width: 26, height: 36 },
        armPolygon: rectToPolygon({ x: 64, y: 24, width: 26, height: 36 }),
        labelPoint: { x: 77, y: 42 },
        xPercent: 77,
        yPercent: 42,
        widthPercent: 26,
        gates: lineGates('concourse-efg', ['E1', 'F1', 'F6', 'G5'], { x: 90, y: 28 }, { x: 90, y: 56 }, 'right')
      }
    }
  },

  // 42. DEL Terminal 3 — East Main Check-in Atrium leading into straight West International Concourse (Gates 1-26)
  'del-t3': {
    compassDeg: 0,
    terminalBody: {
      bounds: { x: 70, y: 20, width: 20, height: 60 },
      landsideEdge: 'right',
      landsideLabel: 'Delhi Airport Metro Express & T3 Arrivals',
      landsideLabelFr: 'Métro Airport Express de Delhi et Arrivées',
      checkInPoint: { x: 82, y: 38 },
      securityPoint: { x: 73, y: 50 },
      baggagePoint: { x: 82, y: 64 }
    },
    zones: {
      't3-atrium': {
        armRect: { x: 50, y: 30, width: 20, height: 40 },
        armPolygon: rectToPolygon({ x: 50, y: 30, width: 20, height: 40 }),
        labelPoint: { x: 60, y: 50 },
        xPercent: 60,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('t3-atrium', ['1', '2', '4', '6'], { x: 66, y: 30 }, { x: 53, y: 30 }, 'top')
      },
      't3-mid': {
        armRect: { x: 30, y: 34, width: 20, height: 32 },
        armPolygon: rectToPolygon({ x: 30, y: 34, width: 20, height: 32 }),
        labelPoint: { x: 40, y: 50 },
        xPercent: 40,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('t3-mid', ['7', '10', '13', '16'], { x: 47, y: 66 }, { x: 33, y: 66 }, 'bottom')
      },
      't3-end': {
        armRect: { x: 8, y: 32, width: 22, height: 36 },
        armPolygon: rectToPolygon({ x: 8, y: 32, width: 22, height: 36 }),
        labelPoint: { x: 19, y: 50 },
        xPercent: 19,
        yPercent: 50,
        widthPercent: 22,
        gates: lineGates('t3-end', ['17', '20', '23', '26'], { x: 27, y: 32 }, { x: 12, y: 32 }, 'top')
      }
    }
  },

  // 43. DXB Terminal 3 — Long Concourse B (West/East) connected via Solid Underground APM Rail East to Parallel Satellite Concourse A
  'dxb-t3': {
    compassDeg: 300,
    terminalBody: {
      bounds: { x: 10, y: 22, width: 18, height: 56 },
      landsideEdge: 'left',
      landsideLabel: 'Dubai Metro Red Line & T3 Departures',
      landsideLabelFr: 'Métro de Dubaï Ligne Rouge et Départs T3',
      checkInPoint: { x: 16, y: 38 },
      securityPoint: { x: 24, y: 50 },
      baggagePoint: { x: 16, y: 64 }
    },
    connectors: [
      {
        points: [{ x: 54, y: 50 }, { x: 68, y: 50 }],
        width: 9,
        label: 'T3 Underground APM Train (B ↔ A)',
        labelFr: 'Train souterrain APM (Hall B ↔ Hall A)',
        isUnderground: true
      }
    ],
    zones: {
      'concourse-b-west': {
        armRect: { x: 28, y: 18, width: 26, height: 32 },
        armPolygon: rectToPolygon({ x: 28, y: 18, width: 26, height: 32 }),
        labelPoint: { x: 41, y: 34 },
        xPercent: 41,
        yPercent: 34,
        widthPercent: 26,
        gates: lineGates('concourse-b-west', ['B1', 'B5', 'B10', 'B14'], { x: 31, y: 18 }, { x: 51, y: 18 }, 'top')
      },
      'concourse-b-east': {
        armRect: { x: 28, y: 50, width: 26, height: 32 },
        armPolygon: rectToPolygon({ x: 28, y: 50, width: 26, height: 32 }),
        labelPoint: { x: 41, y: 66 },
        xPercent: 41,
        yPercent: 66,
        widthPercent: 26,
        gates: lineGates('concourse-b-east', ['B15', 'B21', 'B27', 'B32'], { x: 31, y: 82 }, { x: 51, y: 82 }, 'bottom')
      },
      'concourse-a': {
        armRect: { x: 68, y: 16, width: 22, height: 68 },
        armPolygon: rectToPolygon({ x: 68, y: 16, width: 22, height: 68 }),
        labelPoint: { x: 79, y: 50 },
        xPercent: 79,
        yPercent: 50,
        widthPercent: 22,
        gates: lineGates('concourse-a', ['A1', 'A8', 'A16', 'A24'], { x: 90, y: 20 }, { x: 90, y: 80 }, 'right')
      }
    }
  },

  // 44. DOH Hamad — South Check-in & Concourses A/B -> Long Central Spine C (Passenger Train) -> North D/E The Orchard
  'doh-main': {
    compassDeg: 90,
    terminalBody: {
      bounds: { x: 10, y: 22, width: 18, height: 56 },
      landsideEdge: 'left',
      landsideLabel: 'Doha Metro Gold Line & Arrivals Concourse',
      landsideLabelFr: 'Métro de Doha (Ligne Or) et Arrivées',
      checkInPoint: { x: 16, y: 38 },
      securityPoint: { x: 24, y: 50 },
      baggagePoint: { x: 16, y: 64 }
    },
    zones: {
      'south-ab': {
        armRect: { x: 28, y: 24, width: 22, height: 52 },
        armPolygon: rectToPolygon({ x: 28, y: 24, width: 22, height: 52 }),
        labelPoint: { x: 39, y: 50 },
        xPercent: 39,
        yPercent: 50,
        widthPercent: 22,
        gates: lineGates('south-ab', ['A1', 'A8', 'B1', 'B10'], { x: 31, y: 76 }, { x: 47, y: 76 }, 'bottom')
      },
      'central-c': {
        armRect: { x: 50, y: 32, width: 20, height: 36 },
        armPolygon: rectToPolygon({ x: 50, y: 32, width: 20, height: 36 }),
        labelPoint: { x: 60, y: 50 },
        xPercent: 60,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('central-c', ['C1', 'C5', 'C9', 'C13'], { x: 52, y: 32 }, { x: 68, y: 32 }, 'top')
      },
      'north-de': {
        armRect: { x: 70, y: 18, width: 20, height: 64 },
        armPolygon: rectToPolygon({ x: 70, y: 18, width: 20, height: 64 }),
        labelPoint: { x: 80, y: 50 },
        xPercent: 80,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('north-de', ['D1', 'D12', 'E10', 'E24'], { x: 90, y: 22 }, { x: 90, y: 78 }, 'right')
      }
    }
  },

  // 45. KUL Terminal 1 — Main Building & Contact Wing G/H joined via Solid Aerotrain/Shuttle North/West to Cruciform Satellite C
  'kul-t1': {
    compassDeg: 180,
    terminalBody: {
      bounds: { x: 10, y: 22, width: 18, height: 56 },
      landsideEdge: 'left',
      landsideLabel: 'KLIA Ekspres Rail & Main MTB Arrivals',
      landsideLabelFr: 'Train KLIA Ekspres et Arrivées T1',
      checkInPoint: { x: 16, y: 38 },
      securityPoint: { x: 24, y: 50 },
      baggagePoint: { x: 16, y: 64 }
    },
    connectors: [
      {
        points: [{ x: 48, y: 50 }, { x: 58, y: 50 }],
        width: 9,
        label: 'KLIA Aerotrain / Shuttle Corridor',
        labelFr: 'Couloir Aerotrain / navette KLIA',
        isUnderground: true
      }
    ],
    zones: {
      'main-gh': {
        armRect: { x: 28, y: 22, width: 20, height: 56 },
        armPolygon: rectToPolygon({ x: 28, y: 22, width: 20, height: 56 }),
        labelPoint: { x: 38, y: 50 },
        xPercent: 38,
        yPercent: 50,
        widthPercent: 20,
        gates: lineGates('main-gh', ['G2', 'G8', 'H2', 'H10'], { x: 31, y: 22 }, { x: 45, y: 22 }, 'top')
      },
      'sat-center': {
        armRect: { x: 58, y: 30, width: 16, height: 40 },
        armPolygon: rectToPolygon({ x: 58, y: 30, width: 16, height: 40 }),
        labelPoint: { x: 66, y: 50 },
        xPercent: 66,
        yPercent: 50,
        widthPercent: 16,
        gates: lineGates('sat-center', ['C1', 'C6', 'C12', 'C17'], { x: 60, y: 70 }, { x: 72, y: 70 }, 'bottom')
      },
      'sat-outer': {
        armRect: { x: 74, y: 18, width: 18, height: 64 },
        armPolygon: rectToPolygon({ x: 74, y: 18, width: 18, height: 64 }),
        labelPoint: { x: 83, y: 50 },
        xPercent: 83,
        yPercent: 50,
        widthPercent: 18,
        gates: lineGates('sat-outer', ['C21', 'C26', 'C32', 'C37'], { x: 92, y: 22 }, { x: 92, y: 78 }, 'right')
      }
    }
  },

  // 46. BOM Terminal 2 — Iconic X/Cross Jaya He Central Atrium fanning Curved West (41-53) & East (70-88) Concourses
  'bom-t2': {
    compassDeg: 15,
    terminalBody: {
      bounds: { x: 26, y: 60, width: 48, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'Mumbai Metro Line 3 (CSMIA T2) & P4 Plaza',
      landsideLabelFr: 'Métro de Mumbai Ligne 3 et parvis P4',
      checkInPoint: { x: 38, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 66, y: 74 }
    },
    zones: {
      't2-west': {
        armPolygon: [
          { x: 10, y: 26 },
          { x: 36, y: 30 },
          { x: 36, y: 60 },
          { x: 12, y: 54 }
        ],
        labelPoint: { x: 23, y: 43 },
        xPercent: 23,
        yPercent: 43,
        widthPercent: 26,
        gates: angledGates('t2-west', ['41', '45', '49', '53'], { x: 13, y: 27 }, { x: 33, y: 30 }, -2)
      },
      't2-atrium': {
        armRect: { x: 36, y: 28, width: 28, height: 32 },
        armPolygon: rectToPolygon({ x: 36, y: 28, width: 28, height: 32 }),
        labelPoint: { x: 50, y: 44 },
        xPercent: 50,
        yPercent: 44,
        widthPercent: 28,
        gates: lineGates('t2-atrium', ['61', '63', '66', '69'], { x: 39, y: 28 }, { x: 61, y: 28 }, 'top')
      },
      't2-east': {
        armPolygon: [
          { x: 64, y: 30 },
          { x: 90, y: 26 },
          { x: 88, y: 54 },
          { x: 64, y: 60 }
        ],
        labelPoint: { x: 77, y: 43 },
        xPercent: 77,
        yPercent: 43,
        widthPercent: 26,
        gates: angledGates('t2-east', ['70', '76', '82', '88'], { x: 67, y: 30 }, { x: 87, y: 27 }, -2)
      }
    }
  },

  // 47. MNL Terminal 1 — Crescent Landside Check-in Hall branching Symmetrically into West (1-7, 15) & East (8-14, 16)
  'mnl-t1': {
    compassDeg: 30,
    terminalBody: {
      bounds: { x: 26, y: 60, width: 48, height: 22 },
      landsideEdge: 'bottom',
      landsideLabel: 'NAIA T1 Arrivals Curbside & UBE Express Bus',
      landsideLabelFr: 'Arrivées NAIA T1 et bus UBE Express',
      checkInPoint: { x: 38, y: 72 },
      securityPoint: { x: 54, y: 66 },
      baggagePoint: { x: 66, y: 74 }
    },
    zones: {
      't1-west': {
        armRect: { x: 10, y: 28, width: 28, height: 32 },
        armPolygon: rectToPolygon({ x: 10, y: 28, width: 28, height: 32 }),
        labelPoint: { x: 24, y: 44 },
        xPercent: 24,
        yPercent: 44,
        widthPercent: 28,
        gates: lineGates('t1-west', ['1', '3', '5', '7', '15'], { x: 10, y: 32 }, { x: 10, y: 56 }, 'left')
      },
      't1-center': {
        armRect: { x: 38, y: 28, width: 24, height: 32 },
        armPolygon: rectToPolygon({ x: 38, y: 28, width: 24, height: 32 }),
        labelPoint: { x: 50, y: 44 },
        xPercent: 50,
        yPercent: 44,
        widthPercent: 24,
        gates: []
      },
      't1-east': {
        armRect: { x: 62, y: 28, width: 28, height: 32 },
        armPolygon: rectToPolygon({ x: 62, y: 28, width: 28, height: 32 }),
        labelPoint: { x: 76, y: 44 },
        xPercent: 76,
        yPercent: 44,
        widthPercent: 28,
        gates: lineGates('t1-east', ['8', '10', '12', '14', '16'], { x: 90, y: 32 }, { x: 90, y: 56 }, 'right')
      }
    }
  }
};
