import {
  collection,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import {
  CompanionInvite,
  CompanionRecord,
  JoinedOwner,
  Trip
} from '../types/travel';
import { db, handleFirestoreError, OperationType } from './firebase';

export function normalizeCompanionEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Subscribe to the owner's companion slots (/users/{ownerUid}/companions)
 * and merge acceptance/member metadata from /companion_invites & /shared_members.
 */
export function subscribeToOwnerCompanions(
  ownerUid: string,
  onData: (companions: CompanionRecord[]) => void
): () => void {
  if (!ownerUid) {
    onData([]);
    return () => {};
  }

  let slotsList: CompanionRecord[] = [];
  let invitesBySlot = new Map<string, CompanionInvite>();
  let membersByUid = new Map<string, { uid: string; email: string; displayName: string }>();

  const emitMerged = () => {
    const merged = slotsList
      .map((slot) => {
        const inv = invitesBySlot.get(slot.slotId);
        const member = inv?.inviteeUid ? membersByUid.get(inv.inviteeUid) : undefined;
        return {
          ...slot,
          inviteId: slot.inviteId || inv?.id || `${ownerUid}_${slot.slotId}`,
          status: inv?.status || slot.status,
          inviteeUid: member?.uid || inv?.inviteeUid || slot.inviteeUid,
          inviteeName: member?.displayName || inv?.inviteeName || slot.inviteeName
        };
      })
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
    onData(merged);
  };

  const companionsPath = `users/${ownerUid}/companions`;
  const unsubSlots = onSnapshot(
    collection(db, 'users', ownerUid, 'companions'),
    (snap) => {
      slotsList = snap.docs.map((d) => {
        const data = d.data();
        return {
          slotId: data.slotId || d.id,
          inviteId: data.inviteId || `${ownerUid}_${d.id}`,
          ownerUid: data.ownerUid || ownerUid,
          inviteeEmail: String(data.inviteeEmail || '').toLowerCase(),
          inviteeUid: data.inviteeUid || '',
          inviteeName: data.inviteeName || '',
          status: data.status || 'PENDING',
          createdAt: data.createdAt || '',
          updatedAt: data.updatedAt || ''
        };
      });
      emitMerged();
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, companionsPath, { rethrow: false });
    }
  );

  const invitesQuery = query(
    collection(db, 'companion_invites'),
    where('ownerUid', '==', ownerUid)
  );
  const unsubInvites = onSnapshot(
    invitesQuery,
    (snap) => {
      const nextMap = new Map<string, CompanionInvite>();
      snap.docs.forEach((d) => {
        const data = d.data();
        const inv: CompanionInvite = {
          id: data.id || d.id,
          ownerUid: data.ownerUid || ownerUid,
          ownerEmail: String(data.ownerEmail || '').toLowerCase(),
          ownerName: data.ownerName || 'Traveler',
          slotId: data.slotId || '',
          inviteeEmail: String(data.inviteeEmail || '').toLowerCase(),
          inviteeUid: data.inviteeUid || '',
          inviteeName: data.inviteeName || '',
          status: data.status || 'PENDING',
          createdAt: data.createdAt || '',
          updatedAt: data.updatedAt || ''
        };
        if (inv.slotId) {
          nextMap.set(inv.slotId, inv);
        }
      });
      invitesBySlot = nextMap;
      emitMerged();
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'companion_invites', { rethrow: false });
    }
  );

  const membersPath = `users/${ownerUid}/shared_members`;
  const unsubMembers = onSnapshot(
    collection(db, 'users', ownerUid, 'shared_members'),
    (snap) => {
      const nextMembers = new Map<string, { uid: string; email: string; displayName: string }>();
      snap.docs.forEach((d) => {
        const data = d.data();
        const uid = data.uid || d.id;
        nextMembers.set(uid, {
          uid,
          email: String(data.email || '').toLowerCase(),
          displayName: data.displayName || data.email || 'Companion'
        });
      });
      membersByUid = nextMembers;
      emitMerged();
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, membersPath, { rethrow: false });
    }
  );

  return () => {
    unsubSlots();
    unsubInvites();
    unsubMembers();
  };
}

/**
 * Subscribe to pending invitations sent to the current signed-in user's lowercase email.
 */
export function subscribeToIncomingInvites(
  userEmailLower: string,
  onData: (invites: CompanionInvite[]) => void
): () => void {
  const cleanEmail = normalizeCompanionEmail(userEmailLower);
  if (!cleanEmail) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, 'companion_invites'),
    where('inviteeEmail', '==', cleanEmail)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list: CompanionInvite[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: data.id || d.id,
            ownerUid: data.ownerUid || '',
            ownerEmail: String(data.ownerEmail || '').toLowerCase(),
            ownerName: data.ownerName || 'GateReady Traveler',
            slotId: data.slotId || '',
            inviteeEmail: String(data.inviteeEmail || '').toLowerCase(),
            inviteeUid: data.inviteeUid || '',
            inviteeName: data.inviteeName || '',
            status: data.status || 'PENDING',
            createdAt: data.createdAt || '',
            updatedAt: data.updatedAt || ''
          };
        })
        .filter((inv) => inv.status === 'PENDING');
      onData(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'companion_invites', { rethrow: false });
    }
  );
}

/**
 * Subscribe to owners whose shared trips the signed-in user has accepted.
 */
export function subscribeToJoinedOwners(
  memberUid: string,
  onData: (owners: JoinedOwner[]) => void
): () => void {
  if (!memberUid) {
    onData([]);
    return () => {};
  }

  const path = `users/${memberUid}/joined_owners`;
  return onSnapshot(
    collection(db, 'users', memberUid, 'joined_owners'),
    (snap) => {
      const owners: JoinedOwner[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          ownerUid: data.ownerUid || d.id,
          ownerEmail: String(data.ownerEmail || '').toLowerCase(),
          ownerName: data.ownerName || data.ownerEmail || 'Owner',
          inviteId: data.inviteId || '',
          slotId: data.slotId || '',
          joinedAt: data.joinedAt || ''
        };
      });
      onData(owners);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path, { rethrow: false });
    }
  );
}

/**
 * Subscribe to a specific owner's shared trips via their shared_index/trips doc
 * and individual doc listeners (zero list queries on owner trips; instant revocation).
 */
export function subscribeToOwnerSharedTrips(
  owner: JoinedOwner,
  onTrips: (trips: Trip[]) => void,
  onRevoked: (ownerUid: string) => void
): () => void {
  const indexPath = `users/${owner.ownerUid}/shared_index/trips`;
  const indexRef = doc(db, 'users', owner.ownerUid, 'shared_index', 'trips');

  const tripUnsubs = new Map<string, () => void>();
  const tripsMap = new Map<string, Trip>();

  const emitTrips = () => {
    onTrips(Array.from(tripsMap.values()));
  };

  const attachTripListener = (tripId: string) => {
    if (tripUnsubs.has(tripId)) return;
    const tripPath = `users/${owner.ownerUid}/trips/${tripId}`;
    const tripRef = doc(db, 'users', owner.ownerUid, 'trips', tripId);
    const unsub = onSnapshot(
      tripRef,
      (snap) => {
        if (!snap.exists()) {
          tripsMap.delete(tripId);
          emitTrips();
          return;
        }
        const data = snap.data();
        const resolvedId = data.id || snap.id;
        tripsMap.set(tripId, {
          id: resolvedId,
          ownerUid: owner.ownerUid,
          ownerName: owner.ownerName,
          ownerEmail: owner.ownerEmail,
          memberUids: Array.isArray(data.memberUids) ? data.memberUids : [],
          name: data.name || 'Shared Trip',
          travelType: data.travelType || 'PLANE',
          companyName: data.companyName || '',
          seatClassOrCarSize: data.seatClassOrCarSize || '',
          fareFamily: data.fareFamily || '',
          originCity: data.originCity || '',
          destinationCity: data.destinationCity || '',
          destinationCountry: data.destinationCountry || '',
          departureDate: data.departureDate || '',
          departureTime: data.departureTime || '',
          departureCountdownEnabled: data.departureCountdownEnabled ?? false,
          departureReminders: data.departureReminders || [],
          familyMembers: data.familyMembers || [],
          bags: data.bags || [],
          aircraftType: data.aircraftType || '',
          isReturnRepackMode: data.isReturnRepackMode ?? false,
          returnTripDate: data.returnTripDate || '',
          returnTripTime: data.returnTripTime || '',
          souvenirBufferEnabled: data.souvenirBufferEnabled ?? true,
          gateChecklist: data.gateChecklist || [],
          luggageTags: data.luggageTags || {},
          passportExpiryDate: data.passportExpiryDate || '',
          modeProfiles: data.modeProfiles || {}
        });
        emitTrips();
      },
      (err: any) => {
        handleFirestoreError(err, OperationType.GET, tripPath, { rethrow: false });
        if (err?.code === 'permission-denied') {
          tripsMap.clear();
          emitTrips();
          onRevoked(owner.ownerUid);
        }
      }
    );
    tripUnsubs.set(tripId, unsub);
  };

  const unsubIndex = onSnapshot(
    indexRef,
    (snap) => {
      if (!snap.exists()) {
        tripsMap.clear();
        tripUnsubs.forEach((u) => u());
        tripUnsubs.clear();
        emitTrips();
        return;
      }
      const data = snap.data();
      const nextIds = new Set<string>(
        Array.isArray(data.tripIds)
          ? data.tripIds.filter((id: unknown) => typeof id === 'string' && id.length > 0 && id.length <= 128)
          : []
      );

      // Tear down listeners for removed trip IDs
      for (const [existingId, unsub] of tripUnsubs.entries()) {
        if (!nextIds.has(existingId)) {
          unsub();
          tripUnsubs.delete(existingId);
          tripsMap.delete(existingId);
        }
      }

      // Attach listeners for new trip IDs
      for (const id of nextIds) {
        attachTripListener(id);
      }

      emitTrips();
    },
    (err: any) => {
      handleFirestoreError(err, OperationType.GET, indexPath, { rethrow: false });
      if (err?.code === 'permission-denied') {
        tripsMap.clear();
        tripUnsubs.forEach((u) => u());
        tripUnsubs.clear();
        emitTrips();
        onRevoked(owner.ownerUid);
      }
    }
  );

  return () => {
    unsubIndex();
    tripUnsubs.forEach((u) => u());
    tripUnsubs.clear();
  };
}

/**
 * Keep /users/{ownerUid}/shared_index/trips updated with owner's non-demo trip IDs.
 */
export async function syncOwnerSharedIndex(
  ownerUid: string,
  ownerEmail: string,
  ownerName: string,
  tripIds: string[]
): Promise<void> {
  if (!ownerUid) return;
  const path = `users/${ownerUid}/shared_index/trips`;
  try {
    const cleanIds = Array.from(new Set(tripIds.filter((id) => typeof id === 'string' && id.length > 0))).slice(0, 50);
    await setDoc(doc(db, 'users', ownerUid, 'shared_index', 'trips'), {
      ownerUid,
      ownerEmail: normalizeCompanionEmail(ownerEmail || ''),
      ownerName: (ownerName || 'Traveler').slice(0, 120),
      tripIds: cleanIds,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path, { rethrow: false });
  }
}

/**
 * Invite a companion by lowercase email.
 * Enforces Gold max 1 slot (`gold_1`) vs Platinum unlimited slots in both UI and Firestore rules.
 */
export async function inviteCompanion(params: {
  ownerUid: string;
  ownerEmail: string;
  ownerName: string;
  inviteeEmail: string;
  hasPlatinum: boolean;
  hasGold: boolean;
  existingCompanions: CompanionRecord[];
  ownerTripIds: string[];
}): Promise<CompanionInvite> {
  const {
    ownerUid,
    ownerEmail,
    ownerName,
    inviteeEmail,
    hasPlatinum,
    hasGold,
    existingCompanions,
    ownerTripIds
  } = params;

  const cleanInvitee = normalizeCompanionEmail(inviteeEmail);
  const cleanOwner = normalizeCompanionEmail(ownerEmail);

  if (!isValidEmailFormat(cleanInvitee)) {
    throw new Error('INVALID_EMAIL');
  }
  if (cleanOwner && cleanInvitee === cleanOwner) {
    throw new Error('SELF_INVITE');
  }
  if (!hasPlatinum && !hasGold) {
    throw new Error('PLAN_REQUIRED');
  }

  const activeOrPending = existingCompanions.filter(
    (c) => c.status === 'PENDING' || c.status === 'ACCEPTED'
  );
  if (activeOrPending.some((c) => c.inviteeEmail === cleanInvitee)) {
    throw new Error('ALREADY_INVITED');
  }

  if (!hasPlatinum && hasGold && activeOrPending.length >= 1) {
    throw new Error('GOLD_LIMIT_REACHED');
  }

  // Gold MUST strictly use 'gold_1' (enforced in firestore.rules)
  const slotId = !hasPlatinum && hasGold
    ? 'gold_1'
    : `comp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const inviteId = `${ownerUid}_${slotId}`;
  const nowIso = new Date().toISOString();

  const batch = writeBatch(db);

  // 1. Companion slot doc (validates Gold vs Platinum cap in firestore.rules)
  batch.set(doc(db, 'users', ownerUid, 'companions', slotId), {
    slotId,
    inviteId,
    ownerUid,
    inviteeEmail: cleanInvitee,
    status: 'PENDING',
    createdAt: nowIso,
    updatedAt: nowIso
  });

  // 2. Shared invite record queryable by invitee email
  const inviteDoc: CompanionInvite = {
    id: inviteId,
    ownerUid,
    ownerEmail: cleanOwner,
    ownerName: (ownerName || cleanOwner || 'Traveler').slice(0, 120),
    slotId,
    inviteeEmail: cleanInvitee,
    inviteeUid: '',
    inviteeName: '',
    status: 'PENDING',
    createdAt: nowIso,
    updatedAt: nowIso
  };
  batch.set(doc(db, 'companion_invites', inviteId), inviteDoc);

  // 3. Keep shared_index/trips current
  const cleanTripIds = Array.from(new Set(ownerTripIds.filter(Boolean))).slice(0, 50);
  batch.set(doc(db, 'users', ownerUid, 'shared_index', 'trips'), {
    ownerUid,
    ownerEmail: cleanOwner,
    ownerName: (ownerName || cleanOwner || 'Traveler').slice(0, 120),
    tripIds: cleanTripIds,
    updatedAt: nowIso
  });

  try {
    await batch.commit();
    return inviteDoc;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${ownerUid}/companions/${slotId}`);
    throw err;
  }
}

/**
 * Accept a companion invitation: updates invite status, creates owner's shared_members/{uid},
 * and creates member's joined_owners/{ownerUid} atomically.
 */
export async function acceptCompanionInvite(params: {
  invite: CompanionInvite;
  userUid: string;
  userEmail: string;
  userName: string;
}): Promise<void> {
  const { invite, userUid, userEmail, userName } = params;
  const nowIso = new Date().toISOString();
  const cleanEmail = normalizeCompanionEmail(userEmail);
  const cleanName = (userName || cleanEmail || 'Companion').slice(0, 120);

  const batch = writeBatch(db);

  batch.update(doc(db, 'companion_invites', invite.id), {
    status: 'ACCEPTED',
    inviteeUid: userUid,
    inviteeName: cleanName,
    updatedAt: nowIso
  });

  batch.set(doc(db, 'users', invite.ownerUid, 'shared_members', userUid), {
    uid: userUid,
    ownerUid: invite.ownerUid,
    email: cleanEmail,
    displayName: cleanName,
    inviteId: invite.id,
    slotId: invite.slotId,
    joinedAt: nowIso
  });

  batch.set(doc(db, 'users', userUid, 'joined_owners', invite.ownerUid), {
    ownerUid: invite.ownerUid,
    ownerEmail: normalizeCompanionEmail(invite.ownerEmail || ''),
    ownerName: (invite.ownerName || invite.ownerEmail || 'Owner').slice(0, 120),
    inviteId: invite.id,
    slotId: invite.slotId,
    joinedAt: nowIso
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `companion_invites/${invite.id}`);
    throw err;
  }
}

export async function declineCompanionInvite(inviteId: string): Promise<void> {
  const path = `companion_invites/${inviteId}`;
  try {
    await updateDoc(doc(db, 'companion_invites', inviteId), {
      status: 'DECLINED',
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

/**
 * Owner revokes companion access immediately.
 */
export async function revokeCompanion(params: {
  ownerUid: string;
  companion: CompanionRecord;
}): Promise<void> {
  const { ownerUid, companion } = params;
  const nowIso = new Date().toISOString();
  const batch = writeBatch(db);

  batch.delete(doc(db, 'users', ownerUid, 'companions', companion.slotId));

  if (companion.inviteeUid) {
    batch.delete(doc(db, 'users', ownerUid, 'shared_members', companion.inviteeUid));
    batch.delete(doc(db, 'users', companion.inviteeUid, 'joined_owners', ownerUid));
  }

  if (companion.inviteId) {
    batch.update(doc(db, 'companion_invites', companion.inviteId), {
      status: 'REVOKED',
      updatedAt: nowIso
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${ownerUid}/companions/${companion.slotId}`);
  }
}

/**
 * Member leaves a shared owner's trip group voluntarily.
 */
export async function leaveSharedOwner(params: {
  memberUid: string;
  owner: JoinedOwner;
}): Promise<void> {
  const { memberUid, owner } = params;
  const nowIso = new Date().toISOString();
  const batch = writeBatch(db);

  batch.delete(doc(db, 'users', owner.ownerUid, 'shared_members', memberUid));
  batch.delete(doc(db, 'users', memberUid, 'joined_owners', owner.ownerUid));
  if (owner.inviteId) {
    batch.update(doc(db, 'companion_invites', owner.inviteId), {
      status: 'LEFT',
      updatedAt: nowIso
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${memberUid}/joined_owners/${owner.ownerUid}`);
  }
}
