import { Trip, SharedPackingList, SharedPackingListBag } from '../types/travel';

export function generateShareToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${crypto.randomUUID().replace(/-/g, '')}`;
  }
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

export function isValidShareTokenFormat(token: string): boolean {
  return typeof token === 'string' && /^[a-zA-Z0-9_-]{20,64}$/.test(token);
}

/**
 * Produces a strictly read-only packing list snapshot containing bags and items only.
 * Strips all account info (ownerEmail, ownerName, memberUids, sharedWith),
 * address/route personal contact info, luggageTags (phone/email), passport dates,
 * travelDocuments, and any travel wallet contents.
 */
export function buildSharedPackingListPayload(
  token: string,
  ownerUid: string,
  trip: Trip,
  createdAt?: string
): SharedPackingList {
  const nowIso = new Date().toISOString();
  const safeBags: SharedPackingListBag[] = (trip.bags || []).slice(0, 50).map((bag) => ({
    id: String(bag.id),
    type: bag.type,
    label: String(bag.label || '').slice(0, 120),
    items: (bag.items || []).slice(0, 200).map((item) => ({
      id: String(item.id),
      name: String(item.name || '').slice(0, 160),
      quantity: Math.max(1, Number(item.quantity) || 1),
      location: String(item.location || '').slice(0, 120),
      isPacked: Boolean(item.isPacked),
      ...(item.packedFor ? { packedFor: String(item.packedFor).slice(0, 80) } : {})
    }))
  }));

  const validTravelTypes = ['PLANE', 'TRAIN', 'CAR', 'CRUISE', 'BUS'] as const;
  const normalizedTravelType = (validTravelTypes as readonly string[]).includes(trip.travelType)
    ? trip.travelType
    : 'PLANE';

  return {
    token,
    ownerUid,
    tripId: trip.id,
    tripName: String(trip.name || 'Trip').slice(0, 200),
    travelType: normalizedTravelType,
    companyName: String(trip.companyName || '').slice(0, 200),
    ...(trip.destinationCity ? { destinationCity: String(trip.destinationCity).slice(0, 160) } : {}),
    ...(trip.departureDate ? { departureDate: String(trip.departureDate).slice(0, 32) } : {}),
    bags: safeBags,
    createdAt: createdAt || nowIso,
    updatedAt: nowIso
  };
}
