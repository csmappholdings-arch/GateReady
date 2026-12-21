import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Trip, Bag, BagType, BagMaterial, WeightUnit, DepartureReminder, JoinedOwner, PersonalItem, TripOutfitPlan, getBagEmptyWeightLbs, getDefaultBagVolumeLiters, getUpdatedBagLabelForType, TravelType } from '../types/travel';
import { initialTrips } from '../data/seedTrips';
import { getDefaultDepartureReminders } from '../data/defaultReminders';
import { useAuth } from './AuthContext';
import { 
  subscribeToUserTrips, 
  saveTripToCloud, 
  deleteTripFromCloud, 
  syncLocalTripsToCloud,
  subscribeToPersonalItems,
  savePersonalItemToCloud,
  deletePersonalItemFromCloud,
  publishSharedPackingList,
  revokeSharedPackingList
} from '../lib/firebase';
import { generateShareToken, isValidShareTokenFormat } from '../utils/sharedListSanitizer';
import {
  subscribeToJoinedOwners,
  subscribeToOwnerSharedTrips,
  syncOwnerSharedIndex,
  leaveSharedOwner,
  fetchJoinedOwnersFromServer,
  fetchOwnerSharedTripsFromServer,
  verifySharedTripAccessFromServer
} from '../lib/companions';
import { clearDemoLuggageProfiles } from '../utils/luggageLibrary';
import { createAirCanadaSampleTrip } from '../data/sampleTrip';
import { markValueMomentReached } from '../utils/valueMoment';
import { useLanguage } from '../i18n/LanguageContext';
import { detectLangFromPath } from '../i18n/config';
import { getDefaultChecklistForModeLocalized, getBagTypeLabelFr } from '../i18n/appFr';
import { getBagTypeLabelZh } from '../i18n/appZh';
import { clearAccountScopedStorage, getLastAuthUid } from '../utils/accountStorage';

export type CloudSyncStatus = 'synced' | 'syncing' | 'offline' | 'guest';

export interface SharedAccessRevokedInfo {
  tripId: string;
  ownerUid?: string;
  reason: 'revoked' | 'left' | 'denied';
}

interface PackingContextType {
  trips: Trip[];
  sharedTrips: Trip[];
  joinedOwners: JoinedOwner[];
  sharedAccessRevoked: SharedAccessRevokedInfo | null;
  isVerifyingSharedTrip: boolean;
  clearSharedAccessRevoked: () => void;
  verifyAndOpenSharedTrip: (ownerUid: string, tripId: string) => Promise<boolean>;
  refreshSharedTrips: (ownerUid?: string) => Promise<Trip[]>;
  leaveSharedTripGroup: (owner: JoinedOwner) => Promise<void>;
  currentTrip: Trip | null;
  selectedBagId: string | null;
  weightUnit: WeightUnit;
  tempUnit: 'F' | 'C';
  toggleTempUnit: () => void;
  setTempUnit: (unit: 'F' | 'C') => void;
  isDarkMode: boolean;
  activePackerFilter: string; // 'ALL' or family member name
  cloudSyncStatus: CloudSyncStatus;
  lastSyncedAt: Date | null;
  manualSync: () => Promise<void>;
  setActivePackerFilter: (packer: string) => void;
  selectTrip: (trip: Trip) => void;
  setSelectedBagId: (bagId: string) => void;
  toggleWeightUnit: () => void;
  setDarkMode: (isDark: boolean) => void;
  addTrip: (
    name: string,
    type: TravelType,
    company: string,
    seatOrSize: string,
    bagConfig?: Array<{ type: BagType; label: string; assignedTo?: string }>,
    familyMembers?: string[],
    extraDetails?: {
      originCity?: string;
      destinationCity?: string;
      destinationCountry?: string;
      departureDate?: string;
      departureTime?: string;
      returnTripDate?: string;
      returnTripTime?: string;
      aircraftType?: string;
      fareFamily?: string;
      passportExpiryDate?: string;
    }
  ) => Trip;
  loadDemoTrip: () => Trip;
  clearDemoData: () => void;
  deleteTrip: (tripId: string) => Promise<void>;
  addItemToBag: (
    tripId: string,
    bagId: string,
    name: string,
    location: string,
    quantity: number,
    packedFor?: string,
    customWeightLbs?: number,
    personalItemId?: string,
    customVolumeLiters?: number
  ) => void;
  toggleItemPacked: (tripId: string, bagId: string, itemId: string) => void;
  removeItem: (tripId: string, bagId: string, itemId: string) => void;
  moveItemBetweenBags: (
    tripId: string,
    sourceBagId: string,
    destBagId: string,
    itemId: string,
    quantityToMove?: number,
    targetMovedItemId?: string,
    mergeIntoItemId?: string
  ) => void;
  updateItemCustomWeight: (tripId: string, bagId: string, itemId: string, customWeightLbs: number | undefined) => void;
  updateItemCustomVolume: (tripId: string, bagId: string, itemId: string, customVolumeLiters: number | undefined) => void;
  updateItemQuantity: (tripId: string, bagId: string, itemId: string, quantity: number) => void;
  updateItemPacker: (tripId: string, bagId: string, itemId: string, packedFor: string) => void;
  updateTripDetails: (
    tripId: string,
    details: Partial<Pick<Trip, 'name' | 'companyName' | 'seatClassOrCarSize' | 'fareFamily' | 'flightNumber' | 'travelType' | 'departureDate' | 'departureTime' | 'aircraftType' | 'isReturnRepackMode' | 'returnTripDate' | 'returnTripTime' | 'souvenirBufferEnabled' | 'souvenirBufferLbs' | 'originCity' | 'destinationCity' | 'destinationCountry' | 'luggageTags' | 'gateChecklist' | 'bags' | 'passportExpiryDate' | 'filedEntryForms' | 'modeProfiles' | 'familyMembers' | 'travelerMembers' | 'travelDocuments' | 'outfitPlan' | 'shareToken' | 'isArchived' | 'sharedWith'>>,
    options?: { skipShareSync?: boolean }
  ) => Promise<Trip>;
  personalItems: PersonalItem[];
  personalItemsLoading: boolean;
  savePersonalItem: (input: {
    id?: string;
    name: string;
    weightLbs: number;
    volumeLiters?: number;
    category?: string;
    notes?: string;
  }) => Promise<PersonalItem>;
  deletePersonalItem: (itemId: string) => Promise<void>;
  createOrRegenerateShareLink: (tripId: string, options?: { regenerate?: boolean }) => Promise<string>;
  revokeShareLink: (tripId: string) => Promise<void>;
  refreshActiveTrip: () => void;
  updateLuggageTag: (
    tripId: string,
    bagId: string,
    tagInfo: Partial<import('../types/travel').LuggageTagInfo>
  ) => void;
  renameBag: (tripId: string, bagId: string, newLabel: string) => void;
  updateBag: (
    tripId: string,
    bagId: string,
    updates: Partial<Pick<Bag, 'label' | 'type' | 'assignedTo' | 'maxWeightLimitLbs' | 'material' | 'emptyBagWeightLbs' | 'maxVolumeLiters'>>
  ) => void;
  addBagToTrip: (
    tripId: string, 
    type: BagType, 
    label: string, 
    assignedTo?: string, 
    material?: BagMaterial, 
    emptyBagWeightLbs?: number,
    maxVolumeLiters?: number
  ) => void;
  removeBagFromTrip: (tripId: string, bagId: string) => void;
  addFamilyMember: (tripId: string, memberName: string) => void;
  removeFamilyMember: (tripId: string, memberName: string) => void;
  renameFamilyMember: (tripId: string, oldName: string, newName: string) => void;
  toggleGateCheckItem: (tripId: string, itemId: string) => void;
  resetAllPacked: (tripId: string) => void;
  markAllPacked: (tripId: string) => void;
  updateDepartureSchedule: (
    tripId: string,
    departureDate: string,
    departureTime: string,
    countdownEnabled: boolean
  ) => void;
  toggleDepartureReminder: (tripId: string, reminderId: string) => void;
  addCustomReminder: (
    tripId: string,
    title: string,
    category: 'PRE_TRIP' | 'DAY_OF',
    dueOffsetHours?: number
  ) => void;
  removeDepartureReminder: (tripId: string, reminderId: string) => void;
  clearAllTripsLocalAndState: () => void;
}

const PackingContext = createContext<PackingContextType | undefined>(undefined);

const STORAGE_KEY = 'gateready_trips_data_v2';
const DELETED_TRIPS_KEY = 'gateready_deleted_trip_ids_v1';
const UNIT_KEY = 'gateready_weight_unit';
const TEMP_UNIT_KEY = 'gateready_temp_unit_v1';
const THEME_KEY = 'gateready_dark_mode';

export function getDeletedTripIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(DELETED_TRIPS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed);
    }
  } catch {}
  return new Set();
}

export function recordDeletedTripId(id: string): void {
  if (typeof window === 'undefined' || !id) return;
  try {
    const current = getDeletedTripIds();
    current.add(id);
    localStorage.setItem(DELETED_TRIPS_KEY, JSON.stringify(Array.from(current)));
  } catch {}
}

const ACTIVE_SHARED_SESSION_KEY = 'gateready_active_shared_trip_v1';

function getCachedAuthUid(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('gateready_cached_auth_state');
    if (raw) {
      const parsed = JSON.parse(raw);
      return typeof parsed?.uid === 'string' ? parsed.uid : null;
    }
  } catch {}
  return null;
}

function sanitizeOwnedTripsForLocal(list: Trip[], ownerUid?: string | null): Trip[] {
  return list.filter((t) => {
    if (!t.ownerUid) return true;
    return Boolean(ownerUid && t.ownerUid === ownerUid);
  });
}

export const PackingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const { lang, isFr, isZh, pick } = useLanguage();

  const [trips, setTrips] = useState<Trip[]>(() => {
    try {
      // Clear out any old legacy preset keys
      localStorage.removeItem('gateready_trips_data_v1');
      localStorage.removeItem('gateready_seed_trips');
      localStorage.removeItem('gateready_seed_initialized');

      const deletedIds = getDeletedTripIds();
      const cachedUid = getCachedAuthUid();
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Strictly filter out any old demo preset trips, deleted trips, and any non-owned/shared trips
          const filtered = parsed.filter(
            (t: Trip) =>
              !deletedIds.has(t.id) &&
              (!t.ownerUid || (cachedUid && t.ownerUid === cachedUid)) &&
              t.id !== 'trip-nyc-delta' &&
              t.id !== 'trip-1' &&
              t.id !== 'trip-orlando' &&
              !t.name.includes('Delta') &&
              !t.name.includes('New York Fall')
          );
          if (filtered.length > 0) return filtered;
        }
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [currentTripId, setCurrentTripId] = useState<string>(() => {
    return trips[0]?.id || '';
  });
  const [sharedTrips, setSharedTrips] = useState<Trip[]>([]);
  const [joinedOwners, setJoinedOwners] = useState<JoinedOwner[]>([]);
  const [sharedAccessRevoked, setSharedAccessRevoked] = useState<SharedAccessRevokedInfo | null>(null);
  const [isVerifyingSharedTrip, setIsVerifyingSharedTrip] = useState<boolean>(false);

  const [selectedBagId, setSelectedBagId] = useState<string | null>(null);
  const [activePackerFilter, setActivePackerFilter] = useState<string>('ALL');
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>(user ? 'syncing' : 'guest');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [personalItems, setPersonalItems] = useState<PersonalItem[]>([]);
  const [personalItemsLoading, setPersonalItemsLoading] = useState<boolean>(false);

  const readSavedWeightUnit = (): WeightUnit | null => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = localStorage.getItem(UNIT_KEY);
      if (saved === 'KG' || saved === 'LBS') return saved;
      const rawPrefs = localStorage.getItem('gateready_user_preferences');
      if (rawPrefs) {
        const parsed = JSON.parse(rawPrefs);
        if (parsed?.weightUnit === 'KG' || parsed?.weightUnit === 'LBS') {
          return parsed.weightUnit;
        }
      }
    } catch {
      // Ignore
    }
    return null;
  };

  const readSavedTempUnit = (): 'F' | 'C' | null => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = localStorage.getItem(TEMP_UNIT_KEY);
      if (saved === 'C' || saved === 'F') return saved;
    } catch {
      // Ignore
    }
    return null;
  };

  const [weightUnit, setWeightUnit] = useState<WeightUnit>(() => {
    const saved = readSavedWeightUnit();
    if (saved) return saved;
    if (typeof window !== 'undefined' && detectLangFromPath(window.location.pathname) === 'zh-Hans') {
      return 'KG';
    }
    return 'LBS';
  });

  const [tempUnit, setTempUnitState] = useState<'F' | 'C'>(() => {
    const saved = readSavedTempUnit();
    if (saved) return saved;
    if (typeof window !== 'undefined' && detectLangFromPath(window.location.pathname) === 'zh-Hans') {
      return 'C';
    }
    return 'F';
  });

  // Respect locale metric default only when the user has NOT saved an explicit unit preference yet
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!readSavedWeightUnit()) {
      setWeightUnit(lang === 'zh-Hans' ? 'KG' : 'LBS');
    }
    if (!readSavedTempUnit()) {
      setTempUnitState(lang === 'zh-Hans' ? 'C' : 'F');
    }
  }, [lang]);

  // Light mode by default unless user explicitly chose dark
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved !== null) return saved === 'true';
      return false; // Default to Light Mode
    } catch {
      return false;
    }
  });

  // Keep dark class on html document root and body
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, String(isDarkMode));
    } catch {
      // Ignore
    }
  }, [isDarkMode]);

  const persistOwnedTripsLocally = useCallback((list: Trip[]) => {
    try {
      const ownedOnly = sanitizeOwnedTripsForLocal(list, user?.uid ?? getCachedAuthUid());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ownedOnly));
    } catch {
      // Ignore
    }
  }, [user?.uid]);

  // Persist owned trips to localStorage as offline fallback (shared trips never written to localStorage)
  useEffect(() => {
    persistOwnedTripsLocally(trips);
  }, [trips, persistOwnedTripsLocally]);

  // Weight and temperature units are persisted only when explicitly chosen by the user
  // (so locale defaults on /zh/ never get overwritten by an unchosen initial visit)

  // Reference to current trips to avoid dependency loops in subscription
  const tripsRef = useRef(trips);
  useEffect(() => {
    tripsRef.current = trips;
  }, [trips]);

  const sharedTripsRef = useRef(sharedTrips);
  useEffect(() => {
    sharedTripsRef.current = sharedTrips;
  }, [sharedTrips]);

  const currentTripIdRef = useRef(currentTripId);
  useEffect(() => {
    currentTripIdRef.current = currentTripId;
  }, [currentTripId]);

  const activeSharedTargetRef = useRef<{ tripId: string; ownerUid: string } | null>(null);
  const manualLeaveInProgressRef = useRef<Set<string>>(new Set());
  const serverVerifiedOwnersRef = useRef<boolean>(false);

  // Track recent local updates to protect against stale remote onSnapshot races
  const recentLocalUpdatesRef = useRef<Map<string, { updatedAt: number; trip: Trip }>>(new Map());

  // Clear owned trips immediately if user signs out or switches accounts in-session
  const prevPackingUidRef = useRef<string | null>(getCachedAuthUid());
  useEffect(() => {
    if (authLoading) return;
    const nextUid = user?.uid || null;
    const prevUid = prevPackingUidRef.current;
    if (prevUid && prevUid !== nextUid) {
      setTrips([]);
      tripsRef.current = [];
      setCurrentTripId('');
      setSelectedBagId(null);
      recentLocalUpdatesRef.current.clear();
      clearAccountScopedStorage({ uidToPurge: prevUid, clearGuestWallet: true });
    }
    prevPackingUidRef.current = nextUid;
  }, [user?.uid, authLoading]);

  // Listen to Firestore real-time trips when authenticated
  useEffect(() => {
    if (!user) {
      setCloudSyncStatus('guest');
      return;
    }

    setCloudSyncStatus('syncing');

    const unsubscribe = subscribeToUserTrips(
      user.uid,
      async (cloudTrips) => {
        const deletedIds = getDeletedTripIds();
        const activeCloudTrips = cloudTrips.filter((ct) => !deletedIds.has(ct.id));

        // If Cloud returned trips that are in local deleted list, ensure they are purged
        const zombies = cloudTrips.filter((ct) => deletedIds.has(ct.id));
        if (zombies.length > 0) {
          for (const z of zombies) {
            deleteTripFromCloud(user.uid, z.id).catch(console.warn);
          }
        }

        if (activeCloudTrips.length === 0) {
          // New account or empty cloud: migrate local guest/owned trips up to Firestore (never shared trips or another user's trips)
          const lastAuthUid = getLastAuthUid();
          const localToSync = tripsRef.current.filter(
            (lt) =>
              !deletedIds.has(lt.id) &&
              (lt.ownerUid === user.uid || (!lt.ownerUid && (!lastAuthUid || lastAuthUid === user.uid)))
          );
          if (localToSync.length > 0) {
            try {
              await syncLocalTripsToCloud(user.uid, localToSync);
              setCloudSyncStatus('synced');
              setLastSyncedAt(new Date());
            } catch (err) {
              console.warn('Initial cloud migration error:', err);
              setCloudSyncStatus('offline');
            }
          } else {
            setTrips([]);
            tripsRef.current = [];
            persistOwnedTripsLocally([]);
            setCurrentTripId((prev) => {
              if (prev && sharedTripsRef.current.some((st) => st.id === prev)) return prev;
              return '';
            });
            setCloudSyncStatus('synced');
            setLastSyncedAt(new Date());
          }
        } else {
          // Cloud has trips. Check if current device has any locally created owned/guest trips that aren't in the cloud yet
          const lastAuthUid = getLastAuthUid();
          const localToSync = tripsRef.current.filter(
            (lt) =>
              !deletedIds.has(lt.id) &&
              (lt.ownerUid === user.uid || (!lt.ownerUid && (!lastAuthUid || lastAuthUid === user.uid)))
          );
          const missingInCloud = localToSync.filter(
            (lt) => !activeCloudTrips.some((ct) => ct.id === lt.id)
          );

          if (missingInCloud.length > 0) {
            try {
              await syncLocalTripsToCloud(user.uid, missingInCloud);
            } catch (err) {
              console.warn('Syncing missing local trips to cloud error:', err);
            }
          }

          // Merge with any recent local write-through updates that haven't been confirmed yet
          const safeTrips = activeCloudTrips.map((ct) => {
            const local = recentLocalUpdatesRef.current.get(ct.id);
            if (local && Date.now() - local.updatedAt < 8000) {
              return {
                ...ct,
                ...local.trip,
                fareFamily: local.trip.fareFamily,
                modeProfiles: local.trip.modeProfiles || ct.modeProfiles
              };
            }
            return ct;
          });

          setTrips(safeTrips);
          tripsRef.current = safeTrips;
          persistOwnedTripsLocally(safeTrips);

          setCurrentTripId((prev) => {
            if (activeSharedTargetRef.current) return prev;
            if (prev && (safeTrips.some((t) => t.id === prev) || sharedTripsRef.current.some((t) => t.id === prev))) {
              return prev;
            }
            return safeTrips[0]?.id || '';
          });
          setCloudSyncStatus('synced');
          setLastSyncedAt(new Date());
        }
      },
      (err) => {
        console.warn('Firestore subscription error:', err);
        setCloudSyncStatus('offline');
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Subscribe to signed-in user's Personal Item Library ("My items")
  useEffect(() => {
    if (!user?.uid) {
      setPersonalItems([]);
      setPersonalItemsLoading(false);
      return;
    }

    const cacheKey = `gateready_personal_items_v1_${user.uid}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          setPersonalItems(parsed);
        }
      }
    } catch {}

    setPersonalItemsLoading(true);
    const unsub = subscribeToPersonalItems(
      user.uid,
      (items) => {
        setPersonalItems(items);
        setPersonalItemsLoading(false);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(items));
        } catch {}
      },
      () => {
        setPersonalItemsLoading(false);
      }
    );
    return () => unsub();
  }, [user?.uid]);

  // Keep owner's /users/{uid}/shared_index/trips synced with non-demo trip IDs
  const lastSharedIndexKeyRef = useRef<string>('');
  useEffect(() => {
    if (!user) {
      lastSharedIndexKeyRef.current = '';
      return;
    }
    const ownedNonDemoTripIds = trips
      .filter((t) => !t.isDemo && !t.id.startsWith('trip-demo-') && !t.ownerUid?.startsWith('__none__'))
      .map((t) => t.id);
    const key = `${user.uid}:${ownedNonDemoTripIds.join(',')}`;
    if (lastSharedIndexKeyRef.current === key) return;
    lastSharedIndexKeyRef.current = key;
    syncOwnerSharedIndex(user.uid, user.email || '', user.displayName || 'Traveler', ownedNonDemoTripIds);
  }, [user, trips]);

  const handleOwnerRevocation = useCallback((revokedOwnerUid: string, reason: 'revoked' | 'left' | 'denied' = 'revoked') => {
    setSharedTrips((prev) => {
      const next = prev.filter((t) => t.ownerUid !== revokedOwnerUid);
      sharedTripsRef.current = next;
      return next;
    });

    const activeShared = activeSharedTargetRef.current;
    const isViewingRevokedOwnerTrip =
      (activeShared && activeShared.ownerUid === revokedOwnerUid) ||
      sharedTripsRef.current.some((t) => t.id === currentTripIdRef.current && t.ownerUid === revokedOwnerUid);

    if (activeShared && activeShared.ownerUid === revokedOwnerUid) {
      const revokedTripId = activeShared.tripId;
      activeSharedTargetRef.current = null;
      try {
        sessionStorage.removeItem(ACTIVE_SHARED_SESSION_KEY);
      } catch {}
      setCurrentTripId('');
      setSelectedBagId(null);
      setSharedAccessRevoked({
        tripId: revokedTripId,
        ownerUid: revokedOwnerUid,
        reason
      });
    } else if (isViewingRevokedOwnerTrip) {
      const revokedTripId = currentTripIdRef.current;
      activeSharedTargetRef.current = null;
      try {
        sessionStorage.removeItem(ACTIVE_SHARED_SESSION_KEY);
      } catch {}
      setCurrentTripId('');
      setSelectedBagId(null);
      setSharedAccessRevoked({
        tripId: revokedTripId,
        ownerUid: revokedOwnerUid,
        reason
      });
    }
  }, []);

  // Subscribe to joined companion owners and their shared trips (reconciled with live server state)
  useEffect(() => {
    if (!user) {
      serverVerifiedOwnersRef.current = false;
      activeSharedTargetRef.current = null;
      setJoinedOwners([]);
      setSharedTrips([]);
      sharedTripsRef.current = [];
      setSharedAccessRevoked(null);
      setIsVerifyingSharedTrip(false);
      return;
    }

    let cancelled = false;
    serverVerifiedOwnersRef.current = false;

    fetchJoinedOwnersFromServer(user.uid).then((serverOwners) => {
      if (cancelled) return;
      if (serverOwners !== null) {
        serverVerifiedOwnersRef.current = true;
        setJoinedOwners(serverOwners);
        const activeShared = activeSharedTargetRef.current;
        if (activeShared && !serverOwners.some((o) => o.ownerUid === activeShared.ownerUid)) {
          handleOwnerRevocation(activeShared.ownerUid, 'revoked');
        }
      }
    });

    const unsubJoined = subscribeToJoinedOwners(user.uid, (owners) => {
      setJoinedOwners(owners);
      const activeShared = activeSharedTargetRef.current;
      if (activeShared && !owners.some((o) => o.ownerUid === activeShared.ownerUid)) {
        const wasLeft = manualLeaveInProgressRef.current.has(activeShared.ownerUid);
        handleOwnerRevocation(activeShared.ownerUid, wasLeft ? 'left' : 'revoked');
      }
    });

    return () => {
      cancelled = true;
      unsubJoined();
    };
  }, [user, handleOwnerRevocation]);

  useEffect(() => {
    if (!user || joinedOwners.length === 0) {
      setSharedTrips([]);
      sharedTripsRef.current = [];
      return;
    }

    const tripsByOwner = new Map<string, Trip[]>();
    const emitAllShared = () => {
      const merged = Array.from(tripsByOwner.values()).flat().map((st) => {
        const local = recentLocalUpdatesRef.current.get(st.id);
        if (local && Date.now() - local.updatedAt < 8000) {
          return {
            ...st,
            ...local.trip,
            fareFamily: local.trip.fareFamily,
            modeProfiles: local.trip.modeProfiles || st.modeProfiles
          };
        }
        return st;
      });
      sharedTripsRef.current = merged;
      setSharedTrips(merged);
    };

    const unsubs = joinedOwners.map((owner) =>
      subscribeToOwnerSharedTrips(
        owner,
        (ownerTrips) => {
          tripsByOwner.set(owner.ownerUid, ownerTrips);
          emitAllShared();
        },
        (revokedOwnerUid) => {
          tripsByOwner.delete(revokedOwnerUid);
          emitAllShared();
          const wasLeft = manualLeaveInProgressRef.current.has(revokedOwnerUid);
          handleOwnerRevocation(revokedOwnerUid, wasLeft ? 'left' : 'revoked');
        },
        user.uid
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [user, joinedOwners, handleOwnerRevocation]);

  const refreshSharedTrips = useCallback(async (targetOwnerUid?: string): Promise<Trip[]> => {
    if (!user) return [];
    const serverOwners = await fetchJoinedOwnersFromServer(user.uid);
    const ownersList = serverOwners !== null ? serverOwners : joinedOwners;
    if (serverOwners !== null) {
      serverVerifiedOwnersRef.current = true;
      setJoinedOwners(serverOwners);
    }

    const ownersToFetch = targetOwnerUid
      ? ownersList.filter((o) => o.ownerUid === targetOwnerUid)
      : ownersList;

    if (ownersToFetch.length === 0) {
      if (!targetOwnerUid) {
        sharedTripsRef.current = [];
        setSharedTrips([]);
      }
      return [];
    }

    const fetchedByOwner = new Map<string, Trip[]>();
    for (const owner of ownersToFetch) {
      const res = await fetchOwnerSharedTripsFromServer(owner);
      if (res.status === 'ok') {
        fetchedByOwner.set(owner.ownerUid, res.trips);
      } else if (res.status === 'revoked') {
        handleOwnerRevocation(owner.ownerUid, 'revoked');
      }
    }

    const mergedFresh: Trip[] = [];
    const validOwnerIds = new Set(ownersList.map((o) => o.ownerUid));
    sharedTripsRef.current.forEach((existing) => {
      if (existing.ownerUid && validOwnerIds.has(existing.ownerUid) && !fetchedByOwner.has(existing.ownerUid)) {
        mergedFresh.push(existing);
      }
    });
    fetchedByOwner.forEach((list) => {
      list.forEach((st) => {
        const local = recentLocalUpdatesRef.current.get(st.id);
        if (local && Date.now() - local.updatedAt < 8000) {
          mergedFresh.push({
            ...st,
            ...local.trip,
            fareFamily: local.trip.fareFamily,
            modeProfiles: local.trip.modeProfiles || st.modeProfiles
          });
        } else {
          mergedFresh.push(st);
        }
      });
    });

    sharedTripsRef.current = mergedFresh;
    setSharedTrips(mergedFresh);
    return targetOwnerUid ? (fetchedByOwner.get(targetOwnerUid) || []) : mergedFresh;
  }, [user, joinedOwners, handleOwnerRevocation]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onRefreshShared = (evt: Event) => {
      const detail = (evt as CustomEvent<{ ownerUid?: string }>).detail;
      void refreshSharedTrips(detail?.ownerUid);
    };
    window.addEventListener('gateready:refresh-shared-trips', onRefreshShared);
    return () => window.removeEventListener('gateready:refresh-shared-trips', onRefreshShared);
  }, [refreshSharedTrips]);

  // Cloud helper to persist a trip mutation (supports both owned trips and companion-shared trips)
  const persistTripToCloud = useCallback((updatedTrip: Trip) => {
    if (!user) return;
    const targetOwnerUid = updatedTrip.ownerUid || user.uid;
    setCloudSyncStatus('syncing');
    saveTripToCloud(targetOwnerUid, updatedTrip)
      .then(() => {
        setTimeout(() => {
          const cur = recentLocalUpdatesRef.current.get(updatedTrip.id);
          if (cur && cur.trip === updatedTrip) {
            recentLocalUpdatesRef.current.delete(updatedTrip.id);
          }
        }, 500);
        setCloudSyncStatus('synced');
        setLastSyncedAt(new Date());
        if (
          updatedTrip.shareToken &&
          isValidShareTokenFormat(updatedTrip.shareToken) &&
          targetOwnerUid === user.uid
        ) {
          publishSharedPackingList(updatedTrip.shareToken, user.uid, updatedTrip).catch(() => {});
        }
      })
      .catch((err: any) => {
        console.warn('Error saving trip to cloud:', err);
        if (err?.code === 'permission-denied' && updatedTrip.ownerUid && updatedTrip.ownerUid !== user.uid) {
          handleOwnerRevocation(updatedTrip.ownerUid, 'revoked');
        }
        setCloudSyncStatus('offline');
      });
  }, [user, handleOwnerRevocation]);

  // Helper to apply a trip mutation synchronously to either owned trips or shared trips and write-through to Firestore
  const applyTripMutation = useCallback((tripId: string, updater: (trip: Trip) => Trip | null): Trip | null => {
    const ownedTarget = tripsRef.current.find((t) => t.id === tripId);
    if (ownedTarget) {
      const next = updater(ownedTarget);
      if (!next) return null;
      const nextWithOwner: Trip = user?.uid
        ? { ...next, ownerUid: ownedTarget.ownerUid || user.uid }
        : next;
      recentLocalUpdatesRef.current.set(tripId, { updatedAt: Date.now(), trip: nextWithOwner });
      const nextTrips = tripsRef.current.map((t) => (t.id === tripId ? nextWithOwner : t));
      tripsRef.current = nextTrips;
      setTrips(nextTrips);
      persistOwnedTripsLocally(nextTrips);
      persistTripToCloud(nextWithOwner);
      return nextWithOwner;
    }

    const sharedTarget = sharedTripsRef.current.find((t) => t.id === tripId);
    if (sharedTarget) {
      const next = updater(sharedTarget);
      if (!next) return null;
      const nextWithOwner: Trip = {
        ...next,
        ownerUid: sharedTarget.ownerUid,
        ownerName: sharedTarget.ownerName,
        ownerEmail: sharedTarget.ownerEmail
      };
      recentLocalUpdatesRef.current.set(tripId, { updatedAt: Date.now(), trip: nextWithOwner });
      const nextShared = sharedTripsRef.current.map((t) => (t.id === tripId ? nextWithOwner : t));
      sharedTripsRef.current = nextShared;
      setSharedTrips(nextShared);
      persistTripToCloud(nextWithOwner);
      return nextWithOwner;
    }

    return null;
  }, [user?.uid, persistOwnedTripsLocally, persistTripToCloud]);

  const clearSharedAccessRevoked = useCallback(() => {
    activeSharedTargetRef.current = null;
    setSharedAccessRevoked(null);
    try {
      sessionStorage.removeItem(ACTIVE_SHARED_SESSION_KEY);
    } catch {}
    setCurrentTripId((prev) => {
      if (prev && tripsRef.current.some((t) => t.id === prev)) return prev;
      return tripsRef.current[0]?.id || '';
    });
  }, []);

  const verifyAndOpenSharedTrip = useCallback(async (ownerUid: string, tripId: string): Promise<boolean> => {
    if (!user || !ownerUid || !tripId) return false;
    if (ownerUid === user.uid) {
      const ownTrip = tripsRef.current.find((t) => t.id === tripId);
      if (ownTrip) {
        activeSharedTargetRef.current = null;
        setSharedAccessRevoked(null);
        setCurrentTripId(ownTrip.id);
        setSelectedBagId(ownTrip.bags?.[0]?.id || null);
        return true;
      }
    }

    setIsVerifyingSharedTrip(true);
    activeSharedTargetRef.current = { tripId, ownerUid };
    try {
      const res = await verifySharedTripAccessFromServer(ownerUid, tripId);
      if (res.status === 'ok') {
        const verifiedTrip = res.trip;
        setSharedAccessRevoked(null);
        setSharedTrips((prev) => {
          const exists = prev.some((t) => t.id === verifiedTrip.id && t.ownerUid === verifiedTrip.ownerUid);
          const next = exists
            ? prev.map((t) => (t.id === verifiedTrip.id && t.ownerUid === verifiedTrip.ownerUid ? verifiedTrip : t))
            : [...prev, verifiedTrip];
          sharedTripsRef.current = next;
          return next;
        });
        setCurrentTripId(verifiedTrip.id);
        setSelectedBagId(verifiedTrip.bags?.[0]?.id || null);
        try {
          sessionStorage.setItem(ACTIVE_SHARED_SESSION_KEY, JSON.stringify({ tripId: verifiedTrip.id, ownerUid }));
        } catch {}
        return true;
      }

      if (res.status === 'denied' || res.status === 'missing') {
        setSharedTrips((prev) => {
          const next = prev.filter((t) => !(t.id === tripId && t.ownerUid === ownerUid));
          sharedTripsRef.current = next;
          return next;
        });
        activeSharedTargetRef.current = null;
        setCurrentTripId('');
        setSelectedBagId(null);
        try {
          sessionStorage.removeItem(ACTIVE_SHARED_SESSION_KEY);
        } catch {}
        setSharedAccessRevoked({ tripId, ownerUid, reason: 'denied' });
        return false;
      }

      return false;
    } finally {
      setIsVerifyingSharedTrip(false);
    }
  }, [user]);

  const leaveSharedTripGroup = useCallback(async (owner: JoinedOwner) => {
    if (!user) return;
    manualLeaveInProgressRef.current.add(owner.ownerUid);
    try {
      await leaveSharedOwner({ memberUid: user.uid, owner });
      const wasViewingLeftOwner =
        activeSharedTargetRef.current?.ownerUid === owner.ownerUid ||
        sharedTripsRef.current.some((t) => t.id === currentTripIdRef.current && t.ownerUid === owner.ownerUid);
      setSharedTrips((prev) => {
        const next = prev.filter((t) => t.ownerUid !== owner.ownerUid);
        sharedTripsRef.current = next;
        return next;
      });
      setJoinedOwners((prev) => prev.filter((o) => o.ownerUid !== owner.ownerUid));
      if (wasViewingLeftOwner) {
        const leftTripId = activeSharedTargetRef.current?.tripId || currentTripIdRef.current;
        activeSharedTargetRef.current = null;
        try {
          sessionStorage.removeItem(ACTIVE_SHARED_SESSION_KEY);
        } catch {}
        setCurrentTripId('');
        setSelectedBagId(null);
        setSharedAccessRevoked({
          tripId: leftTripId,
          ownerUid: owner.ownerUid,
          reason: 'left'
        });
      } else {
        setCurrentTripId((prev) => {
          const stillOwned = tripsRef.current.some((t) => t.id === prev);
          return stillOwned ? prev : (tripsRef.current[0]?.id || '');
        });
      }
    } finally {
      setTimeout(() => {
        manualLeaveInProgressRef.current.delete(owner.ownerUid);
      }, 2000);
    }
  }, [user]);

  // Manual sync trigger
  const manualSync = async () => {
    if (!user) return;
    setCloudSyncStatus('syncing');
    try {
      const ownedLocalTrips = sanitizeOwnedTripsForLocal(tripsRef.current, user.uid);
      await syncLocalTripsToCloud(user.uid, ownedLocalTrips);
      const serverOwners = await fetchJoinedOwnersFromServer(user.uid);
      if (serverOwners !== null) {
        setJoinedOwners(serverOwners);
        const validOwnerIds = new Set(serverOwners.map((o) => o.ownerUid));
        setSharedTrips((prev) => {
          const next = prev.filter((t) => t.ownerUid && validOwnerIds.has(t.ownerUid));
          sharedTripsRef.current = next;
          return next;
        });
        if (activeSharedTargetRef.current && !validOwnerIds.has(activeSharedTargetRef.current.ownerUid)) {
          handleOwnerRevocation(activeSharedTargetRef.current.ownerUid, 'revoked');
        }
      }
      setCloudSyncStatus('synced');
      setLastSyncedAt(new Date());
    } catch (err) {
      console.warn('Manual sync failed:', err);
      setCloudSyncStatus('offline');
    }
  };

  const currentTrip = sharedAccessRevoked
    ? null
    : trips.find((t) => t.id === currentTripId) ||
      sharedTrips.find((t) => t.id === currentTripId) ||
      (activeSharedTargetRef.current ? null : trips[0] || sharedTrips[0] || null);

  // Sync selected bag when current trip changes
  useEffect(() => {
    if (currentTrip && currentTrip.bags.length > 0) {
      if (!selectedBagId || !currentTrip.bags.some((b) => b.id === selectedBagId)) {
        setSelectedBagId(currentTrip.bags[0].id);
      }
    } else {
      setSelectedBagId(null);
    }
  }, [currentTrip, selectedBagId]);

  const selectTrip = (trip: Trip) => {
    // Single source of truth: re-read freshest trip from tripsRef, sharedTripsRef, or localStorage (owned only)
    let freshTrip =
      tripsRef.current.find((t) => t.id === trip.id) ||
      sharedTripsRef.current.find((t) => t.id === trip.id);
    if (!freshTrip) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: Trip[] = JSON.parse(raw);
          const ownUid = user?.uid ?? getCachedAuthUid();
          freshTrip = parsed.find((t) => t.id === trip.id && (!t.ownerUid || (ownUid && t.ownerUid === ownUid)));
        }
      } catch {}
    }
    const target = freshTrip || trip;
    setSharedAccessRevoked(null);
    if (target.ownerUid && user && target.ownerUid !== user.uid) {
      activeSharedTargetRef.current = { tripId: target.id, ownerUid: target.ownerUid };
      try {
        sessionStorage.setItem(ACTIVE_SHARED_SESSION_KEY, JSON.stringify(activeSharedTargetRef.current));
      } catch {}
    } else {
      activeSharedTargetRef.current = null;
      try {
        sessionStorage.removeItem(ACTIVE_SHARED_SESSION_KEY);
      } catch {}
    }
    setCurrentTripId(target.id);
    if (target.bags && target.bags.length > 0) {
      setSelectedBagId(target.bags[0].id);
    } else {
      setSelectedBagId(null);
    }
  };

  const refreshActiveTrip = useCallback(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: Trip[] = JSON.parse(raw);
        const filtered = sanitizeOwnedTripsForLocal(Array.isArray(parsed) ? parsed : [], user?.uid ?? getCachedAuthUid());
        if (filtered.length > 0) {
          tripsRef.current = filtered;
          setTrips(filtered);
        }
      }
    } catch {}
  }, [user?.uid]);

  const toggleWeightUnit = () => {
    setWeightUnit((prev) => {
      const next: WeightUnit = prev === 'LBS' ? 'KG' : 'LBS';
      try {
        localStorage.setItem(UNIT_KEY, next);
      } catch {}
      return next;
    });
  };

  const setTempUnit = (unit: 'F' | 'C') => {
    setTempUnitState(unit);
    try {
      localStorage.setItem(TEMP_UNIT_KEY, unit);
    } catch {}
  };

  const toggleTempUnit = () => {
    setTempUnitState((prev) => {
      const next: 'F' | 'C' = prev === 'F' ? 'C' : 'F';
      try {
        localStorage.setItem(TEMP_UNIT_KEY, next);
      } catch {}
      return next;
    });
  };

  const setDarkMode = (isDark: boolean) => {
    setIsDarkMode(isDark);
    try {
      localStorage.setItem(THEME_KEY, String(isDark));
    } catch {}
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', isDark);
      document.body.classList.toggle('dark', isDark);
    }
  };

  const addTrip = (
    name: string,
    type: TravelType,
    company: string,
    seatOrSize: string,
    bagConfig?: Array<{ type: BagType; label: string; assignedTo?: string }>,
    familyMembers?: string[],
    extraDetails?: {
      originCity?: string;
      destinationCity?: string;
      destinationCountry?: string;
      departureDate?: string;
      departureTime?: string;
      returnTripDate?: string;
      returnTripTime?: string;
      aircraftType?: string;
      fareFamily?: string;
      passportExpiryDate?: string;
    }
  ): Trip => {
    const newTripId = 'trip-' + Date.now();
    const resolvedFamily = familyMembers && familyMembers.length > 0 
      ? familyMembers 
      : [pick('Traveler 1', 'Voyageur 1', '旅客 1')];

    // Provide default carry-on bag if bag setup was skipped
    const resolvedBagConfig = bagConfig && bagConfig.length > 0
      ? bagConfig
      : [
          { type: 'CARRY_ON' as BagType, label: pick('Carry-On Roller', 'Valise de cabine à roulettes', '随身登机箱'), assignedTo: resolvedFamily[0] },
          { type: 'PERSONAL' as BagType, label: pick('Personal Backpack', 'Sac à dos personnel', '个人随身背包'), assignedTo: resolvedFamily[0] }
        ];

    const newBags: Bag[] = resolvedBagConfig.map((cfg, idx) => {
      const mat: BagMaterial = (cfg as any).material || (cfg.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL');
      const emptyLbs: number = (cfg as any).emptyBagWeightLbs ?? getBagEmptyWeightLbs({ type: cfg.type, material: mat });
      const volLiters: number = (cfg as any).maxVolumeLiters ?? getDefaultBagVolumeLiters(cfg.type, mat);
      return {
        id: `bag-${Date.now()}-${idx}`,
        type: cfg.type,
        label: cfg.label || (isZh ? getBagTypeLabelZh(cfg.type) : isFr ? getBagTypeLabelFr(cfg.type) : `${cfg.type} Bag`),
        assignedTo: cfg.assignedTo || resolvedFamily[0] || pick('Traveler 1', 'Voyageur 1', '旅客 1'),
        material: mat,
        emptyBagWeightLbs: emptyLbs,
        items: [],
        maxWeightLimitLbs: cfg.type === 'CHECKED' ? 50 : cfg.type === 'CARRY_ON' ? 22 : 15,
        maxVolumeLiters: volLiters
      };
    });

    const deducedType: TravelType = (type && ['PLANE', 'TRAIN', 'CAR', 'CRUISE', 'BUS'].includes(type))
      ? type
      : /car|suv|sedan|truck|van|overland/i.test(seatOrSize || '')
        ? 'CAR'
        : /train|rail/i.test(seatOrSize || '')
          ? 'TRAIN'
          : /cruise|stateroom|ship|porthole/i.test(seatOrSize || '')
            ? 'CRUISE'
            : /bus/i.test(seatOrSize || '')
              ? 'BUS'
              : 'PLANE';

    const defaultGateChecks = getDefaultChecklistForModeLocalized(deducedType, lang);

    const newTrip: Trip = {
      id: newTripId,
      ...(user?.uid ? { ownerUid: user.uid } : {}),
      name: name.trim() || pick('My Upcoming Trip', 'Mon prochain voyage', '我的近期行程'),
      travelType: deducedType,
      companyName: company.trim(),
      seatClassOrCarSize: seatOrSize.trim(),
      originCity: extraDetails?.originCity?.trim() || '',
      destinationCity: extraDetails?.destinationCity?.trim() || '',
      destinationCountry: extraDetails?.destinationCountry?.trim() || '',
      aircraftType: extraDetails?.aircraftType?.trim() || '',
      fareFamily: extraDetails?.fareFamily?.trim() || '',
      passportExpiryDate: extraDetails?.passportExpiryDate?.trim() || '',
      departureDate: extraDetails?.departureDate?.trim() || '',
      departureTime: extraDetails?.departureTime?.trim() || '',
      returnTripDate: extraDetails?.returnTripDate?.trim() || '',
      returnTripTime: extraDetails?.returnTripTime?.trim() || '',
      departureCountdownEnabled: true,
      departureReminders: getDefaultDepartureReminders(lang),
      familyMembers: resolvedFamily,
      bags: newBags,
      gateChecklist: defaultGateChecks,
      modeProfiles: {
        [deducedType]: {
          companyName: company.trim(),
          seatClassOrCarSize: seatOrSize.trim(),
          aircraftType: extraDetails?.aircraftType?.trim() || '',
          fareFamily: extraDetails?.fareFamily?.trim() || ''
        }
      }
    };

    setTrips((prev) => [newTrip, ...prev]);
    setCurrentTripId(newTrip.id);
    setActivePackerFilter('ALL');
    if (newBags.length > 0) {
      setSelectedBagId(newBags[0].id);
    }

    persistTripToCloud(newTrip);
    return newTrip;
  };

  const loadDemoTrip = (): Trip => {
    const demoTripId = 'trip-demo-' + Date.now();
    const demoTrip = createAirCanadaSampleTrip(demoTripId, lang);
    const oldDemoTrips = tripsRef.current.filter(
      (t) => t.isDemo || t.id.startsWith('trip-demo-') || t.name.includes('Paris & London')
    );

    setTrips((prev) => {
      const nonDemo = prev.filter(
        (t) => !t.isDemo && !t.id.startsWith('trip-demo-') && !t.name.includes('Paris & London')
      );
      return [demoTrip, ...nonDemo];
    });
    setCurrentTripId(demoTrip.id);
    setSelectedBagId(demoTrip.bags[0]?.id || null);
    setActivePackerFilter('ALL');
    if (user && oldDemoTrips.length > 0) {
      oldDemoTrips.forEach((old) => {
        deleteTripFromCloud(user.uid, old.id).catch(() => {});
      });
    }
    persistTripToCloud(demoTrip);
    return demoTrip;
  };

  const clearDemoData = () => {
    // 1. Remove all demo trips
    setTrips((prev) => {
      const remaining = prev.filter(
        (t) =>
          !t.isDemo &&
          !t.id.startsWith('trip-demo-') &&
          !t.name.includes('Paris & London') &&
          !t.name.includes('Sample trip:') &&
          !t.name.includes('Exemple de voyage') &&
          !t.name.includes('示范行程')
      );
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
        } catch {}
      }
      return remaining;
    });

    // 2. Clear currentTrip if it was a demo trip
    if (
      currentTrip &&
      (currentTrip.isDemo ||
        currentTrip.id.startsWith('trip-demo-') ||
        currentTrip.name.includes('Paris & London') ||
        currentTrip.name.includes('Sample trip:') ||
        currentTrip.name.includes('Exemple de voyage') ||
        currentTrip.name.includes('示范行程'))
    ) {
      const realTrips = trips.filter(
        (t) =>
          !t.isDemo &&
          !t.id.startsWith('trip-demo-') &&
          !t.name.includes('Paris & London') &&
          !t.name.includes('Sample trip:') &&
          !t.name.includes('Exemple de voyage') &&
          !t.name.includes('示范行程')
      );
      if (realTrips.length > 0) {
        setCurrentTripId(realTrips[0].id);
        setSelectedBagId(realTrips[0].bags[0]?.id || null);
      } else {
        setCurrentTripId('');
        setSelectedBagId(null);
      }
    }

    // 3. Clear demo luggage profiles
    clearDemoLuggageProfiles();
  };

  const deleteTrip = async (tripId: string): Promise<void> => {
    // Companions cannot delete an owner's trip
    if (sharedTripsRef.current.some((t) => t.id === tripId)) {
      return;
    }
    const targetTrip = tripsRef.current.find((t) => t.id === tripId);
    recordDeletedTripId(tripId);

    // Clean local storage immediately so reload cannot restore it
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: Trip[] = JSON.parse(saved);
        const remaining = parsed.filter((t) => t.id !== tripId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
      }
    } catch {}

    setTrips((prev) => {
      const remaining = prev.filter((t) => t.id !== tripId);
      if (remaining.length > 0) {
        if (currentTripId === tripId) {
          const nextTrip = remaining[0];
          setCurrentTripId(nextTrip.id);
          setSelectedBagId(nextTrip.bags[0]?.id || null);
        }
      } else {
        setCurrentTripId('');
        setSelectedBagId(null);
      }
      return remaining;
    });

    if (user) {
      setCloudSyncStatus('syncing');
      try {
        if (targetTrip?.shareToken && isValidShareTokenFormat(targetTrip.shareToken)) {
          await revokeSharedPackingList(targetTrip.shareToken).catch(() => {});
        }
        await deleteTripFromCloud(user.uid, tripId);
        setCloudSyncStatus('synced');
        setLastSyncedAt(new Date());
      } catch (err) {
        console.error('Error deleting trip from cloud:', err);
        setCloudSyncStatus('offline');
        throw err;
      }
    }
  };

  const clearAllTripsLocalAndState = (): void => {
    setTrips([]);
    setCurrentTripId('');
    setSelectedBagId(null);
    tripsRef.current = [];
    try {
      localStorage.setItem(STORAGE_KEY, '[]');
      localStorage.removeItem(DELETED_TRIPS_KEY);
      localStorage.removeItem('gateready_active_trip_id');
      localStorage.removeItem('gateready_trips_history_v1');
    } catch {}
  };

  const addItemToBag = (
    tripId: string,
    bagId: string,
    name: string,
    location: string,
    quantity: number,
    packedFor?: string,
    customWeightLbs?: number,
    personalItemId?: string,
    customVolumeLiters?: number
  ) => {
    if (!name.trim()) return;

    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        const targetPacker = packedFor || bag.assignedTo || trip.familyMembers?.[0] || (isFr ? 'Voyageur 1' : 'Traveler 1');
        const newItem = {
          id: 'item-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
          name: name.trim(),
          location: location.trim(),
          quantity: Math.max(1, quantity),
          isPacked: false,
          packedFor: targetPacker,
          ...(typeof customWeightLbs === 'number' && Number.isFinite(customWeightLbs) && customWeightLbs >= 0
            ? { customWeightLbs }
            : {}),
          ...(typeof customVolumeLiters === 'number' && Number.isFinite(customVolumeLiters) && customVolumeLiters >= 0
            ? { customVolumeLiters }
            : {}),
          ...(personalItemId ? { personalItemId } : {})
        };
        return {
          ...bag,
          items: [...bag.items, newItem]
        };
      })
    }));

    // Fix 1: Fire save gate event on item added via organic builder
    if (typeof window !== 'undefined' && !tripId.startsWith('trip-demo-')) {
      try {
        window.dispatchEvent(new CustomEvent('gateready:organic-item-added', { detail: { tripId } }));
      } catch {}
    }
  };

  const toggleItemPacked = (tripId: string, bagId: string, itemId: string) => {
    let markedPacked = false;

    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        return {
          ...bag,
          items: bag.items.map((item) => {
            if (item.id !== itemId) return item;
            if (!item.isPacked) markedPacked = true;
            return { ...item, isPacked: !item.isPacked };
          })
        };
      })
    }));

    if (markedPacked) {
      markValueMomentReached('ITEM_PACKED');
    }
  };

  const removeItem = (tripId: string, bagId: string, itemId: string) => {
    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        return {
          ...bag,
          items: bag.items.filter((item) => item.id !== itemId)
        };
      })
    }));
  };

  const moveItemBetweenBags = (
    tripId: string,
    sourceBagId: string,
    destBagId: string,
    itemId: string,
    quantityToMove?: number,
    targetMovedItemId?: string,
    mergeIntoItemId?: string
  ) => {
    applyTripMutation(tripId, (trip) => {
      const sourceBag = trip.bags.find((b) => b.id === sourceBagId);
      if (!sourceBag) return null;
      const itemToMove = sourceBag.items.find((item) => item.id === itemId);
      if (!itemToMove) return null;

      const currentQty = typeof itemToMove.quantity === 'number' && itemToMove.quantity > 0 ? itemToMove.quantity : 1;
      const moveQty = typeof quantityToMove === 'number' && quantityToMove > 0
        ? Math.min(quantityToMove, currentQty)
        : currentQty;
      const remainingInSource = currentQty - moveQty;

      return {
        ...trip,
        bags: trip.bags.map((bag) => {
          if (bag.id === sourceBagId) {
            return {
              ...bag,
              items: remainingInSource <= 0
                ? bag.items.filter((item) => item.id !== itemId)
                : bag.items.map((item) =>
                    item.id === itemId ? { ...item, quantity: remainingInSource } : item
                  )
            };
          }
          if (bag.id === destBagId) {
            if (mergeIntoItemId) {
              const existingTarget = bag.items.find((item) => item.id === mergeIntoItemId);
              if (existingTarget) {
                const existingQty = typeof existingTarget.quantity === 'number' && existingTarget.quantity > 0 ? existingTarget.quantity : 1;
                return {
                  ...bag,
                  items: bag.items.map((item) =>
                    item.id === mergeIntoItemId
                      ? { ...item, quantity: existingQty + moveQty }
                      : item
                  )
                };
              }
              return {
                ...bag,
                items: [...bag.items, { ...itemToMove, id: mergeIntoItemId, quantity: moveQty }]
              };
            }
            if (targetMovedItemId) {
              return {
                ...bag,
                items: [...bag.items, { ...itemToMove, id: targetMovedItemId, quantity: moveQty }]
              };
            }
            if (remainingInSource > 0) {
              const splitId = `item-split-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
              return {
                ...bag,
                items: [...bag.items, { ...itemToMove, id: splitId, quantity: moveQty }]
              };
            }
            return {
              ...bag,
              items: [...bag.items, itemToMove]
            };
          }
          return bag;
        })
      };
    });
  };

  const updateItemCustomWeight = (
    tripId: string,
    bagId: string,
    itemId: string,
    customWeightLbs: number | undefined
  ) => {
    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        return {
          ...bag,
          items: bag.items.map((item) =>
            item.id === itemId ? { ...item, customWeightLbs } : item
          )
        };
      })
    }));
  };

  const updateItemCustomVolume = (
    tripId: string,
    bagId: string,
    itemId: string,
    customVolumeLiters: number | undefined
  ) => {
    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        return {
          ...bag,
          items: bag.items.map((item) =>
            item.id === itemId ? { ...item, customVolumeLiters } : item
          )
        };
      })
    }));
  };

  const updateItemQuantity = (
    tripId: string,
    bagId: string,
    itemId: string,
    quantity: number
  ) => {
    if (quantity <= 0) {
      removeItem(tripId, bagId, itemId);
      return;
    }

    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        return {
          ...bag,
          items: bag.items.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          )
        };
      })
    }));
  };

  const updateItemPacker = (
    tripId: string,
    bagId: string,
    itemId: string,
    packedFor: string
  ) => {
    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((bag) => {
        if (bag.id !== bagId) return bag;
        return {
          ...bag,
          items: bag.items.map((item) =>
            item.id === itemId ? { ...item, packedFor } : item
          )
        };
      })
    }));
  };

  const addBagToTrip = (
    tripId: string, 
    type: BagType, 
    label: string, 
    assignedTo?: string, 
    material?: BagMaterial, 
    emptyBagWeightLbs?: number,
    maxVolumeLiters?: number
  ) => {
    const trip = tripsRef.current.find((t) => t.id === tripId) || sharedTripsRef.current.find((t) => t.id === tripId);
    const defaultOwner = assignedTo || trip?.familyMembers?.[0] || pick('Traveler 1', 'Voyageur 1', '旅客 1');
    const mat: BagMaterial = material || (type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL');
    const emptyLbs: number = emptyBagWeightLbs ?? getBagEmptyWeightLbs({ type, material: mat });
    const volLiters: number =
      typeof maxVolumeLiters === 'number' && Number.isFinite(maxVolumeLiters) && maxVolumeLiters > 0
        ? Math.round(maxVolumeLiters * 10) / 10
        : getDefaultBagVolumeLiters(type, mat);
    const newBag: Bag = {
      id: 'bag-' + Date.now(),
      type,
      label: label.trim() || (isZh ? getBagTypeLabelZh(type) : isFr ? getBagTypeLabelFr(type) : `${type} Bag`),
      assignedTo: defaultOwner,
      material: mat,
      emptyBagWeightLbs: emptyLbs,
      items: [],
      maxWeightLimitLbs: type === 'CHECKED' ? 50 : type === 'CARRY_ON' ? 22 : 15,
      maxVolumeLiters: volLiters
    };

    applyTripMutation(tripId, (t) => ({
      ...t,
      bags: [...t.bags, newBag]
    }));
    setSelectedBagId(newBag.id);
  };

  const addFamilyMember = (tripId: string, memberName: string) => {
    const trimmed = memberName.trim();
    if (!trimmed) return;

    applyTripMutation(tripId, (t) => {
      const currentMembers = t.familyMembers || [];
      if (currentMembers.includes(trimmed)) return null;
      return {
        ...t,
        familyMembers: [...currentMembers, trimmed]
      };
    });
  };

  const removeFamilyMember = (tripId: string, memberName: string) => {
    applyTripMutation(tripId, (t) => ({
      ...t,
      familyMembers: (t.familyMembers || []).filter((m) => m !== memberName)
    }));

    if (activePackerFilter === memberName) {
      setActivePackerFilter('ALL');
    }
  };

  const renameFamilyMember = (tripId: string, oldName: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === oldName) return;

    applyTripMutation(tripId, (t) => {
      const updatedMembers = (t.familyMembers || []).map((m) => (m === oldName ? trimmed : m));
      const updatedBags = t.bags.map((bag) => ({
        ...bag,
        assignedTo: bag.assignedTo === oldName ? trimmed : bag.assignedTo,
        items: bag.items.map((item) => ({
          ...item,
          packedFor: item.packedFor === oldName ? trimmed : item.packedFor
        }))
      }));
      return {
        ...t,
        familyMembers: updatedMembers,
        bags: updatedBags
      };
    });

    if (activePackerFilter === oldName) {
      setActivePackerFilter(trimmed);
    }
  };

  const updateTripDetails = async (
    tripId: string,
    details: Partial<Pick<Trip, 'name' | 'companyName' | 'seatClassOrCarSize' | 'fareFamily' | 'flightNumber' | 'travelType' | 'departureDate' | 'departureTime' | 'aircraftType' | 'isReturnRepackMode' | 'returnTripDate' | 'returnTripTime' | 'souvenirBufferEnabled' | 'souvenirBufferLbs' | 'originCity' | 'destinationCity' | 'destinationCountry' | 'luggageTags' | 'gateChecklist' | 'bags' | 'passportExpiryDate' | 'filedEntryForms' | 'modeProfiles' | 'familyMembers' | 'travelerMembers' | 'travelDocuments' | 'outfitPlan' | 'shareToken' | 'isArchived' | 'sharedWith'>>,
    options?: { skipShareSync?: boolean }
  ): Promise<Trip> => {
    const isSharedTrip = sharedTripsRef.current.some((t) => t.id === tripId);
    let targetTrip =
      tripsRef.current.find((t) => t.id === tripId) ||
      sharedTripsRef.current.find((t) => t.id === tripId);
    if (!targetTrip) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: Trip[] = JSON.parse(raw);
          targetTrip = parsed.find((t) => t.id === tripId);
        }
      } catch {}
    }
    if (!targetTrip) {
      targetTrip = trips.find((t) => t.id === tripId) || sharedTrips.find((t) => t.id === tripId);
    }
    if (!targetTrip) {
      throw new Error(`Trip ${tripId} not found`);
    }

    const updated: Trip = {
      ...targetTrip,
      ...(details.name !== undefined ? { name: details.name.trim() } : {}),
      ...(details.companyName !== undefined ? { companyName: details.companyName.trim() } : {}),
      ...(details.seatClassOrCarSize !== undefined ? { seatClassOrCarSize: details.seatClassOrCarSize.trim() } : {}),
      ...(details.fareFamily !== undefined ? { fareFamily: details.fareFamily.trim() } : {}),
      ...(details.flightNumber !== undefined ? { flightNumber: details.flightNumber.trim() } : {}),
      ...(details.travelType !== undefined ? { travelType: details.travelType } : {}),
      ...(details.originCity !== undefined ? { originCity: details.originCity.trim() } : {}),
      ...(details.destinationCity !== undefined ? { destinationCity: details.destinationCity.trim() } : {}),
      ...(details.destinationCountry !== undefined ? { destinationCountry: details.destinationCountry.trim() } : {}),
      ...(details.departureDate !== undefined ? { departureDate: details.departureDate } : {}),
      ...(details.departureTime !== undefined ? { departureTime: details.departureTime } : {}),
      ...(details.aircraftType !== undefined ? { aircraftType: details.aircraftType.trim() } : {}),
      ...(details.isReturnRepackMode !== undefined ? { isReturnRepackMode: details.isReturnRepackMode } : {}),
      ...(details.returnTripDate !== undefined ? { returnTripDate: details.returnTripDate } : {}),
      ...(details.returnTripTime !== undefined ? { returnTripTime: details.returnTripTime } : {}),
      ...(details.souvenirBufferEnabled !== undefined ? { souvenirBufferEnabled: details.souvenirBufferEnabled } : {}),
      ...(details.souvenirBufferLbs !== undefined ? { souvenirBufferLbs: details.souvenirBufferLbs } : {}),
      ...(details.luggageTags !== undefined ? { luggageTags: details.luggageTags } : {}),
      ...(details.gateChecklist !== undefined ? { gateChecklist: details.gateChecklist } : {}),
      ...(details.bags !== undefined ? { bags: details.bags } : {}),
      ...(details.passportExpiryDate !== undefined ? { passportExpiryDate: details.passportExpiryDate } : {}),
      ...(details.filedEntryForms !== undefined ? { filedEntryForms: details.filedEntryForms } : {}),
      ...(details.modeProfiles !== undefined ? { modeProfiles: details.modeProfiles } : {}),
      ...(details.familyMembers !== undefined ? { familyMembers: details.familyMembers } : {}),
      ...(details.travelerMembers !== undefined ? { travelerMembers: details.travelerMembers } : {}),
      ...(details.travelDocuments !== undefined ? { travelDocuments: details.travelDocuments } : {}),
      ...(details.outfitPlan !== undefined ? { outfitPlan: details.outfitPlan } : {}),
      ...(details.shareToken !== undefined ? { shareToken: details.shareToken } : {}),
      ...(details.isArchived !== undefined ? { isArchived: details.isArchived } : {}),
      ...(details.sharedWith !== undefined ? { sharedWith: details.sharedWith } : {})
    };

    if (updated.travelType) {
      updated.modeProfiles = {
        ...(updated.modeProfiles || {}),
        [updated.travelType]: {
          ...(updated.modeProfiles?.[updated.travelType] || {}),
          companyName: updated.companyName || '',
          seatClassOrCarSize: updated.seatClassOrCarSize || '',
          aircraftType: updated.aircraftType || '',
          fareFamily: updated.fareFamily || '',
          originCity: updated.originCity || '',
          destinationCity: updated.destinationCity || '',
          departureDate: updated.departureDate || '',
          departureTime: updated.departureTime || ''
        }
      };
    }

    recentLocalUpdatesRef.current.set(tripId, { updatedAt: Date.now(), trip: updated });
    if (isSharedTrip) {
      const nextShared = sharedTripsRef.current.map((t) => (t.id === tripId ? updated : t));
      sharedTripsRef.current = nextShared;
      setSharedTrips(nextShared);
    } else {
      const nextTrips = tripsRef.current.map((t) => (t.id === tripId ? updated : t));
      tripsRef.current = nextTrips;
      setTrips(nextTrips);
      persistOwnedTripsLocally(nextTrips);
    }

    if (user) {
      const targetOwnerUid = updated.ownerUid || user.uid;
      setCloudSyncStatus('syncing');
      try {
        await saveTripToCloud(targetOwnerUid, updated);
        if (
          !options?.skipShareSync &&
          updated.shareToken &&
          isValidShareTokenFormat(updated.shareToken) &&
          targetOwnerUid === user.uid
        ) {
          publishSharedPackingList(updated.shareToken, user.uid, updated).catch(() => {});
        }
        setTimeout(() => {
          const cur = recentLocalUpdatesRef.current.get(tripId);
          if (cur && cur.trip === updated) {
            recentLocalUpdatesRef.current.delete(tripId);
          }
        }, 500);
        setCloudSyncStatus('synced');
        setLastSyncedAt(new Date());
      } catch (err: any) {
        console.warn('Write-through error saving trip to cloud:', err);
        if (err?.code === 'permission-denied' && isSharedTrip && updated.ownerUid && updated.ownerUid !== user.uid) {
          handleOwnerRevocation(updated.ownerUid, 'revoked');
        }
        setCloudSyncStatus('offline');
        throw err;
      }
    }

    return updated;
  };

  const updateLuggageTag = (
    tripId: string,
    bagId: string,
    tagInfo: Partial<import('../types/travel').LuggageTagInfo>
  ) => {
    applyTripMutation(tripId, (trip) => {
      const existingTags = trip.luggageTags || {};
      const currentTag = existingTags[bagId] || {
        bagId,
        travelerName: '',
        phoneNumber: '',
        email: '',
        flightNumber: trip.flightNumber || trip.companyName || ''
      };

      const updatedTag: import('../types/travel').LuggageTagInfo = {
        ...currentTag,
        ...tagInfo,
        bagId,
        updatedAt: new Date().toISOString()
      };

      return {
        ...trip,
        luggageTags: {
          ...existingTags,
          [bagId]: updatedTag
        }
      };
    });
  };

  const renameBag = (tripId: string, bagId: string, newLabel: string) => {
    const trimmed = newLabel.trim();
    if (!trimmed) return;

    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((b) =>
        b.id === bagId ? { ...b, label: trimmed } : b
      )
    }));
  };

  const updateBag = (
    tripId: string,
    bagId: string,
    updates: Partial<Pick<Bag, 'label' | 'type' | 'assignedTo' | 'maxWeightLimitLbs' | 'material' | 'emptyBagWeightLbs' | 'maxVolumeLiters'>>
  ) => {
    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((b) => {
        if (b.id !== bagId) return b;
        let resolvedMaxWeight = updates.maxWeightLimitLbs !== undefined ? updates.maxWeightLimitLbs : b.maxWeightLimitLbs;
        let resolvedLabel = updates.label !== undefined ? updates.label.trim() : b.label;
        const nextType = updates.type !== undefined ? updates.type : b.type;
        const nextMat = updates.material !== undefined ? updates.material : b.material;
        let resolvedMaxVolume = updates.maxVolumeLiters !== undefined ? updates.maxVolumeLiters : b.maxVolumeLiters;
        if (updates.type !== undefined && updates.type !== b.type) {
          if (updates.maxWeightLimitLbs === undefined || (updates.type !== 'CHECKED' && (resolvedMaxWeight ?? 0) >= 40)) {
            resolvedMaxWeight = updates.type === 'CHECKED' ? 50 : updates.type === 'CARRY_ON' ? 22 : 15;
          }
          if (updates.maxVolumeLiters === undefined) {
            resolvedMaxVolume = getDefaultBagVolumeLiters(updates.type, nextMat);
          }
          if (updates.label === undefined) {
            resolvedLabel = getUpdatedBagLabelForType(b.label, updates.type, lang);
          }
        } else if (
          updates.material !== undefined &&
          updates.material !== b.material &&
          updates.maxVolumeLiters === undefined &&
          (b.maxVolumeLiters === undefined || b.maxVolumeLiters === getDefaultBagVolumeLiters(b.type, b.material))
        ) {
          resolvedMaxVolume = getDefaultBagVolumeLiters(nextType, updates.material);
        }
        return {
          ...b,
          label: resolvedLabel,
          ...(updates.type !== undefined ? { type: updates.type } : {}),
          ...(updates.assignedTo !== undefined ? { assignedTo: updates.assignedTo } : {}),
          ...(resolvedMaxWeight !== undefined ? { maxWeightLimitLbs: resolvedMaxWeight } : {}),
          ...(resolvedMaxVolume !== undefined ? { maxVolumeLiters: resolvedMaxVolume } : {}),
          ...(updates.material !== undefined ? { material: updates.material } : {}),
          ...(updates.emptyBagWeightLbs !== undefined ? { emptyBagWeightLbs: updates.emptyBagWeightLbs } : {})
        };
      })
    }));
  };

  const removeBagFromTrip = (tripId: string, bagId: string) => {
    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.filter((b) => b.id !== bagId)
    }));
  };

  const toggleGateCheckItem = (tripId: string, itemId: string) => {
    applyTripMutation(tripId, (trip) => ({
      ...trip,
      gateChecklist: (trip.gateChecklist || []).map((gc) =>
        gc.id === itemId ? { ...gc, completed: !gc.completed } : gc
      )
    }));
  };

  const resetAllPacked = (tripId: string) => {
    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((b) => ({
        ...b,
        items: b.items.map((i) => ({ ...i, isPacked: false }))
      }))
    }));
  };

  const markAllPacked = (tripId: string) => {
    applyTripMutation(tripId, (trip) => ({
      ...trip,
      bags: trip.bags.map((b) => ({
        ...b,
        items: b.items.map((i) => ({ ...i, isPacked: true }))
      }))
    }));
  };

  const updateDepartureSchedule = (
    tripId: string,
    departureDate: string,
    departureTime: string,
    countdownEnabled: boolean
  ) => {
    applyTripMutation(tripId, (t) => ({
      ...t,
      departureDate,
      departureTime,
      departureCountdownEnabled: countdownEnabled,
      departureReminders: t.departureReminders && t.departureReminders.length > 0
        ? t.departureReminders
        : getDefaultDepartureReminders(lang)
    }));
  };

  const toggleDepartureReminder = (tripId: string, reminderId: string) => {
    applyTripMutation(tripId, (t) => {
      const currentReminders = t.departureReminders && t.departureReminders.length > 0
        ? t.departureReminders
        : getDefaultDepartureReminders(lang);
      return {
        ...t,
        departureReminders: currentReminders.map((r) =>
          r.id === reminderId ? { ...r, completed: !r.completed } : r
        )
      };
    });
  };

  const addCustomReminder = (
    tripId: string,
    title: string,
    category: 'PRE_TRIP' | 'DAY_OF',
    dueOffsetHours?: number
  ) => {
    if (!title.trim()) return;
    applyTripMutation(tripId, (t) => {
      const currentReminders = t.departureReminders && t.departureReminders.length > 0
        ? t.departureReminders
        : getDefaultDepartureReminders(lang);
      const newRem: DepartureReminder = {
        id: 'rem-custom-' + Date.now(),
        title: title.trim(),
        category,
        dueOffsetHours: dueOffsetHours || (category === 'DAY_OF' ? 4 : 24),
        completed: false,
        isCustom: true
      };
      return {
        ...t,
        departureReminders: [newRem, ...currentReminders]
      };
    });
  };

  const removeDepartureReminder = (tripId: string, reminderId: string) => {
    applyTripMutation(tripId, (t) => ({
      ...t,
      departureReminders: (t.departureReminders || []).filter((r) => r.id !== reminderId)
    }));
  };

  const savePersonalItem = async (input: {
    id?: string;
    name: string;
    weightLbs: number;
    volumeLiters?: number;
    category?: string;
    notes?: string;
  }): Promise<PersonalItem> => {
    if (!user?.uid) {
      throw new Error(pick('Please sign in to save personal items.', 'Veuillez vous connecter pour enregistrer vos articles personnels.', '请先登录以保存个人常用物品。'));
    }
    const cleanName = input.name.trim();
    if (!cleanName) {
      throw new Error(pick('Please enter an item name.', 'Veuillez entrer un nom d’article.', '请输入物品名称。'));
    }
    const cleanWeight = Math.max(0, Math.min(500, Number(input.weightLbs) || 0));
    const cleanVolume =
      typeof input.volumeLiters === 'number' && Number.isFinite(input.volumeLiters) && input.volumeLiters >= 0
        ? Math.max(0, Math.min(500, Math.round(input.volumeLiters * 10) / 10))
        : undefined;
    const nowIso = new Date().toISOString();
    const existing = input.id ? personalItems.find((i) => i.id === input.id) : undefined;
    const itemId = existing?.id || input.id || `pitem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const nextItem: PersonalItem = {
      id: itemId,
      userId: user.uid,
      name: cleanName,
      weightLbs: cleanWeight,
      ...(cleanVolume !== undefined ? { volumeLiters: cleanVolume } : {}),
      ...(input.category?.trim() ? { category: input.category.trim() } : {}),
      ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso
    };

    const nextList = existing
      ? personalItems.map((i) => (i.id === itemId ? nextItem : i))
      : [...personalItems, nextItem];
    nextList.sort((a, b) => a.name.localeCompare(b.name));
    setPersonalItems(nextList);
    try {
      localStorage.setItem(`gateready_personal_items_v1_${user.uid}`, JSON.stringify(nextList));
    } catch {}

    await savePersonalItemToCloud(user.uid, nextItem);

    // Sync edited weight/volume/name across any packed items referencing this personal item ID
    const affectedTrips = tripsRef.current.filter((t) =>
      t.bags.some((b) => b.items.some((it) => it.personalItemId === itemId))
    );
    for (const trip of affectedTrips) {
      applyTripMutation(trip.id, (cur) => ({
        ...cur,
        bags: cur.bags.map((bag) => ({
          ...bag,
          items: bag.items.map((it) =>
            it.personalItemId === itemId
              ? {
                  ...it,
                  name: nextItem.name,
                  customWeightLbs: nextItem.weightLbs,
                  ...(nextItem.volumeLiters !== undefined ? { customVolumeLiters: nextItem.volumeLiters } : {})
                }
              : it
          )
        }))
      }));
    }

    return nextItem;
  };

  const deletePersonalItem = async (itemId: string): Promise<void> => {
    if (!user?.uid || !itemId) return;
    const nextList = personalItems.filter((i) => i.id !== itemId);
    setPersonalItems(nextList);
    try {
      localStorage.setItem(`gateready_personal_items_v1_${user.uid}`, JSON.stringify(nextList));
    } catch {}
    await deletePersonalItemFromCloud(user.uid, itemId);
  };

  const createOrRegenerateShareLink = async (
    tripId: string,
    options?: { regenerate?: boolean }
  ): Promise<string> => {
    if (!user?.uid) {
      throw new Error(pick('Please sign in to create a share link.', 'Veuillez vous connecter pour créer un lien de partage.', '请先登录以创建分享链接。'));
    }
    const targetTrip = tripsRef.current.find((t) => t.id === tripId);
    if (!targetTrip) {
      throw new Error(pick('Trip not found.', 'Voyage introuvable.', '未找到该行程。'));
    }
    if (targetTrip.ownerUid && targetTrip.ownerUid !== user.uid) {
      throw new Error(pick('Only the trip owner can manage this share link.', 'Seul le propriétaire du voyage peut gérer ce lien.', '仅行程创建者可管理此分享链接。'));
    }
    const previousToken = targetTrip.shareToken || '';
    if (options?.regenerate && previousToken && isValidShareTokenFormat(previousToken)) {
      await revokeSharedPackingList(previousToken);
    }
    const nextToken =
      !options?.regenerate && previousToken && isValidShareTokenFormat(previousToken)
        ? previousToken
        : generateShareToken();

    const updatedTrip = await updateTripDetails(tripId, { shareToken: nextToken }, { skipShareSync: true });
    try {
      await publishSharedPackingList(nextToken, user.uid, updatedTrip);
      return nextToken;
    } catch (err) {
      if (nextToken !== previousToken) {
        await updateTripDetails(tripId, { shareToken: options?.regenerate ? '' : previousToken }, { skipShareSync: true }).catch(() => {});
      }
      throw err;
    }
  };

  const revokeShareLink = async (tripId: string): Promise<void> => {
    if (!user?.uid) return;
    const targetTrip = tripsRef.current.find((t) => t.id === tripId);
    if (!targetTrip) return;
    if (targetTrip.shareToken && isValidShareTokenFormat(targetTrip.shareToken)) {
      await revokeSharedPackingList(targetTrip.shareToken);
    }
    await updateTripDetails(tripId, { shareToken: '' }, { skipShareSync: true });
  };

  return (
    <PackingContext.Provider
      value={{
        trips,
        sharedTrips,
        joinedOwners,
        sharedAccessRevoked,
        isVerifyingSharedTrip,
        clearSharedAccessRevoked,
        verifyAndOpenSharedTrip,
        refreshSharedTrips,
        leaveSharedTripGroup,
        currentTrip,
        selectedBagId,
        weightUnit,
        isDarkMode,
        activePackerFilter,
        cloudSyncStatus,
        lastSyncedAt,
        manualSync,
        setActivePackerFilter,
        selectTrip,
        setSelectedBagId,
        toggleWeightUnit,
        tempUnit,
        toggleTempUnit,
        setTempUnit,
        setDarkMode,
        addTrip,
        loadDemoTrip,
        clearDemoData,
        deleteTrip,
        addItemToBag,
        toggleItemPacked,
        removeItem,
        moveItemBetweenBags,
        updateItemCustomWeight,
        updateItemCustomVolume,
        updateItemQuantity,
        updateItemPacker,
        updateTripDetails,
        refreshActiveTrip,
        updateLuggageTag,
        renameBag,
        updateBag,
        addBagToTrip,
        removeBagFromTrip,
        addFamilyMember,
        removeFamilyMember,
        renameFamilyMember,
        toggleGateCheckItem,
        resetAllPacked,
        markAllPacked,
        updateDepartureSchedule,
        toggleDepartureReminder,
        addCustomReminder,
        removeDepartureReminder,
        clearAllTripsLocalAndState,
        personalItems,
        personalItemsLoading,
        savePersonalItem,
        deletePersonalItem,
        createOrRegenerateShareLink,
        revokeShareLink
      }}
    >
      {children}
    </PackingContext.Provider>
  );
};

export const usePacking = (): PackingContextType => {
  const context = useContext(PackingContext);
  if (!context) {
    throw new Error('usePacking must be used within a PackingProvider');
  }
  return context;
};

export const usePackingOptional = (): PackingContextType | undefined => {
  return useContext(PackingContext);
};
