import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Trip, Bag, BagType, BagMaterial, WeightUnit, DepartureReminder, getBagEmptyWeightLbs, getUpdatedBagLabelForType, TravelType } from '../types/travel';
import { initialTrips } from '../data/seedTrips';
import { getDefaultDepartureReminders } from '../data/defaultReminders';
import { useAuth } from './AuthContext';
import { 
  subscribeToUserTrips, 
  saveTripToCloud, 
  deleteTripFromCloud, 
  syncLocalTripsToCloud 
} from '../lib/firebase';
import { clearDemoLuggageProfiles } from '../utils/luggageLibrary';
import { createAirCanadaSampleTrip } from '../data/sampleTrip';
import { markValueMomentReached } from '../utils/valueMoment';
import { useLanguage } from '../i18n/LanguageContext';
import { getDefaultChecklistForModeLocalized, getBagTypeLabelFr } from '../i18n/appFr';

export type CloudSyncStatus = 'synced' | 'syncing' | 'offline' | 'guest';

interface PackingContextType {
  trips: Trip[];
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
    packedFor?: string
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
  updateItemQuantity: (tripId: string, bagId: string, itemId: string, quantity: number) => void;
  updateItemPacker: (tripId: string, bagId: string, itemId: string, packedFor: string) => void;
  updateTripDetails: (
    tripId: string,
    details: Partial<Pick<Trip, 'name' | 'companyName' | 'seatClassOrCarSize' | 'fareFamily' | 'flightNumber' | 'travelType' | 'departureDate' | 'departureTime' | 'aircraftType' | 'isReturnRepackMode' | 'returnTripDate' | 'returnTripTime' | 'souvenirBufferEnabled' | 'souvenirBufferLbs' | 'originCity' | 'destinationCity' | 'destinationCountry' | 'luggageTags' | 'gateChecklist' | 'bags' | 'passportExpiryDate' | 'modeProfiles' | 'familyMembers' | 'travelerMembers' | 'travelDocuments' | 'isArchived' | 'sharedWith'>>
  ) => Promise<Trip>;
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
    updates: Partial<Pick<Bag, 'label' | 'type' | 'assignedTo' | 'maxWeightLimitLbs' | 'material' | 'emptyBagWeightLbs'>>
  ) => void;
  addBagToTrip: (
    tripId: string, 
    type: BagType, 
    label: string, 
    assignedTo?: string, 
    material?: BagMaterial, 
    emptyBagWeightLbs?: number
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

export const PackingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { lang, isFr } = useLanguage();

  const [trips, setTrips] = useState<Trip[]>(() => {
    try {
      // Clear out any old legacy preset keys
      localStorage.removeItem('gateready_trips_data_v1');
      localStorage.removeItem('gateready_seed_trips');
      localStorage.removeItem('gateready_seed_initialized');

      const deletedIds = getDeletedTripIds();
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Strictly filter out any old demo preset trips and deleted trips
          const filtered = parsed.filter(
            (t: Trip) =>
              !deletedIds.has(t.id) &&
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

  const [selectedBagId, setSelectedBagId] = useState<string | null>(null);
  const [activePackerFilter, setActivePackerFilter] = useState<string>('ALL');
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>(user ? 'syncing' : 'guest');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const [weightUnit, setWeightUnit] = useState<WeightUnit>(() => {
    try {
      const saved = localStorage.getItem(UNIT_KEY);
      if (saved === 'KG' || saved === 'LBS') return saved;
    } catch {
      // Ignore
    }
    return 'LBS';
  });

  const [tempUnit, setTempUnit] = useState<'F' | 'C'>(() => {
    try {
      const saved = localStorage.getItem(TEMP_UNIT_KEY);
      if (saved === 'C' || saved === 'F') return saved;
    } catch {
      // Ignore
    }
    return 'F';
  });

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

  // Persist trips to localStorage as offline fallback
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
    } catch {
      // Ignore
    }
  }, [trips]);

  // Persist weight unit
  useEffect(() => {
    try {
      localStorage.setItem(UNIT_KEY, weightUnit);
    } catch {
      // Ignore
    }
  }, [weightUnit]);

  // Persist temperature unit
  useEffect(() => {
    try {
      localStorage.setItem(TEMP_UNIT_KEY, tempUnit);
    } catch {
      // Ignore
    }
  }, [tempUnit]);

  // Reference to current trips to avoid dependency loops in subscription
  const tripsRef = useRef(trips);
  useEffect(() => {
    tripsRef.current = trips;
  }, [trips]);

  // Track recent local updates to protect against stale remote onSnapshot races
  const recentLocalUpdatesRef = useRef<Map<string, { updatedAt: number; trip: Trip }>>(new Map());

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
          // New account or empty cloud: migrate local trips up to Firestore (excluding deleted ones)
          const localToSync = tripsRef.current.filter((lt) => !deletedIds.has(lt.id));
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
            setCurrentTripId('');
            setSelectedBagId(null);
            setCloudSyncStatus('synced');
            setLastSyncedAt(new Date());
          }
        } else {
          // Cloud has trips. Check if current device has any locally created trips that aren't in the cloud yet
          const localToSync = tripsRef.current.filter((lt) => !deletedIds.has(lt.id));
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
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(safeTrips));
          } catch {}

          setCurrentTripId((prev) => {
            if (prev && safeTrips.some((t) => t.id === prev)) return prev;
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

  // Cloud helper to persist a trip mutation
  const persistTripToCloud = useCallback((updatedTrip: Trip) => {
    if (!user) return;
    setCloudSyncStatus('syncing');
    saveTripToCloud(user.uid, updatedTrip)
      .then(() => {
        setCloudSyncStatus('synced');
        setLastSyncedAt(new Date());
      })
      .catch((err) => {
        console.warn('Error saving trip to cloud:', err);
        setCloudSyncStatus('offline');
      });
  }, [user]);

  // Cloud helper to delete a trip
  const persistTripDeleteToCloud = useCallback((tripId: string) => {
    if (!user) return;
    setCloudSyncStatus('syncing');
    deleteTripFromCloud(user.uid, tripId)
      .then(() => {
        setCloudSyncStatus('synced');
        setLastSyncedAt(new Date());
      })
      .catch((err) => {
        console.warn('Error deleting trip from cloud:', err);
        setCloudSyncStatus('offline');
      });
  }, [user]);

  // Manual sync trigger
  const manualSync = async () => {
    if (!user) return;
    setCloudSyncStatus('syncing');
    try {
      await syncLocalTripsToCloud(user.uid, trips);
      setCloudSyncStatus('synced');
      setLastSyncedAt(new Date());
    } catch (err) {
      console.warn('Manual sync failed:', err);
      setCloudSyncStatus('offline');
    }
  };

  const currentTrip = trips.find((t) => t.id === currentTripId) || trips[0] || null;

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
    // Single source of truth: re-read freshest trip from tripsRef or localStorage
    let freshTrip = tripsRef.current.find((t) => t.id === trip.id);
    if (!freshTrip) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: Trip[] = JSON.parse(raw);
          freshTrip = parsed.find((t) => t.id === trip.id);
        }
      } catch {}
    }
    const target = freshTrip || trip;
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
        if (Array.isArray(parsed) && parsed.length > 0) {
          tripsRef.current = parsed;
          setTrips(parsed);
        }
      }
    } catch {}
  }, []);

  const toggleWeightUnit = () => {
    setWeightUnit((prev) => (prev === 'LBS' ? 'KG' : 'LBS'));
  };

  const toggleTempUnit = () => {
    setTempUnit((prev) => (prev === 'F' ? 'C' : 'F'));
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
      : [isFr ? 'Voyageur 1' : 'Traveler 1'];

    // Provide default carry-on bag if bag setup was skipped
    const resolvedBagConfig = bagConfig && bagConfig.length > 0
      ? bagConfig
      : [
          { type: 'CARRY_ON' as BagType, label: isFr ? 'Valise de cabine à roulettes' : 'Carry-On Roller', assignedTo: resolvedFamily[0] },
          { type: 'PERSONAL' as BagType, label: isFr ? 'Sac à dos personnel' : 'Personal Backpack', assignedTo: resolvedFamily[0] }
        ];

    const newBags: Bag[] = resolvedBagConfig.map((cfg, idx) => {
      const mat: BagMaterial = (cfg as any).material || (cfg.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL');
      const emptyLbs: number = (cfg as any).emptyBagWeightLbs ?? getBagEmptyWeightLbs({ type: cfg.type, material: mat });
      return {
        id: `bag-${Date.now()}-${idx}`,
        type: cfg.type,
        label: cfg.label || (isFr ? getBagTypeLabelFr(cfg.type) : `${cfg.type} Bag`),
        assignedTo: cfg.assignedTo || resolvedFamily[0] || (isFr ? 'Voyageur 1' : 'Traveler 1'),
        material: mat,
        emptyBagWeightLbs: emptyLbs,
        items: [],
        maxWeightLimitLbs: cfg.type === 'CHECKED' ? 50 : cfg.type === 'CARRY_ON' ? 22 : 15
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
      name: name.trim() || (isFr ? 'Mon prochain voyage' : 'My Upcoming Trip'),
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

    setTrips((prev) => [demoTrip, ...prev]);
    setCurrentTripId(demoTrip.id);
    setSelectedBagId(demoTrip.bags[0]?.id || null);
    setActivePackerFilter('ALL');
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
          !t.name.includes('Exemple de voyage')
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
        currentTrip.name.includes('Exemple de voyage'))
    ) {
      const realTrips = trips.filter(
        (t) =>
          !t.isDemo &&
          !t.id.startsWith('trip-demo-') &&
          !t.name.includes('Paris & London') &&
          !t.name.includes('Sample trip:')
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
    packedFor?: string
  ) => {
    if (!name.trim()) return;

    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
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
              packedFor: targetPacker
            };
            return {
              ...bag,
              items: [...bag.items, newItem]
            };
          })
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);

    // Fix 1: Fire save gate event on item added via organic builder
    if (typeof window !== 'undefined' && !tripId.startsWith('trip-demo-')) {
      try {
        window.dispatchEvent(new CustomEvent('gateready:organic-item-added', { detail: { tripId } }));
      } catch {}
    }
  };

  const toggleItemPacked = (tripId: string, bagId: string, itemId: string) => {
    let updatedTripToSave: Trip | null = null;
    let markedPacked = false;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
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
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (markedPacked) {
      markValueMomentReached('ITEM_PACKED');
    }

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const removeItem = (tripId: string, bagId: string, itemId: string) => {
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
          ...trip,
          bags: trip.bags.map((bag) => {
            if (bag.id !== bagId) return bag;
            return {
              ...bag,
              items: bag.items.filter((item) => item.id !== itemId)
            };
          })
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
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
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const sourceBag = trip.bags.find((b) => b.id === sourceBagId);
        if (!sourceBag) return trip;
        const itemToMove = sourceBag.items.find((item) => item.id === itemId);
        if (!itemToMove) return trip;

        const currentQty = typeof itemToMove.quantity === 'number' && itemToMove.quantity > 0 ? itemToMove.quantity : 1;
        const moveQty = typeof quantityToMove === 'number' && quantityToMove > 0
          ? Math.min(quantityToMove, currentQty)
          : currentQty;
        const remainingInSource = currentQty - moveQty;

        const updated = {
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
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const updateItemCustomWeight = (
    tripId: string,
    bagId: string,
    itemId: string,
    customWeightLbs: number | undefined
  ) => {
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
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
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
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

    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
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
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const updateItemPacker = (
    tripId: string,
    bagId: string,
    itemId: string,
    packedFor: string
  ) => {
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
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
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const addBagToTrip = (
    tripId: string, 
    type: BagType, 
    label: string, 
    assignedTo?: string, 
    material?: BagMaterial, 
    emptyBagWeightLbs?: number
  ) => {
    const trip = trips.find((t) => t.id === tripId);
    const defaultOwner = assignedTo || trip?.familyMembers?.[0] || (isFr ? 'Voyageur 1' : 'Traveler 1');
    const mat: BagMaterial = material || (type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL');
    const emptyLbs: number = emptyBagWeightLbs ?? getBagEmptyWeightLbs({ type, material: mat });
    const newBag: Bag = {
      id: 'bag-' + Date.now(),
      type,
      label: label.trim() || (isFr ? getBagTypeLabelFr(type) : `${type} Bag`),
      assignedTo: defaultOwner,
      material: mat,
      emptyBagWeightLbs: emptyLbs,
      items: [],
      maxWeightLimitLbs: type === 'CHECKED' ? 50 : type === 'CARRY_ON' ? 22 : 15
    };

    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        const updated = {
          ...t,
          bags: [...t.bags, newBag]
        };
        updatedTripToSave = updated;
        return updated;
      })
    );
    setSelectedBagId(newBag.id);

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const addFamilyMember = (tripId: string, memberName: string) => {
    const trimmed = memberName.trim();
    if (!trimmed) return;

    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        const currentMembers = t.familyMembers || [];
        if (currentMembers.includes(trimmed)) return t;
        const updated = {
          ...t,
          familyMembers: [...currentMembers, trimmed]
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const removeFamilyMember = (tripId: string, memberName: string) => {
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        const updated = {
          ...t,
          familyMembers: (t.familyMembers || []).filter((m) => m !== memberName)
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (activePackerFilter === memberName) {
      setActivePackerFilter('ALL');
    }

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const renameFamilyMember = (tripId: string, oldName: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === oldName) return;

    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        const updatedMembers = (t.familyMembers || []).map((m) => (m === oldName ? trimmed : m));
        const updatedBags = t.bags.map((bag) => ({
          ...bag,
          assignedTo: bag.assignedTo === oldName ? trimmed : bag.assignedTo,
          items: bag.items.map((item) => ({
            ...item,
            packedFor: item.packedFor === oldName ? trimmed : item.packedFor
          }))
        }));
        const updated = {
          ...t,
          familyMembers: updatedMembers,
          bags: updatedBags
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (activePackerFilter === oldName) {
      setActivePackerFilter(trimmed);
    }

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const updateTripDetails = async (
    tripId: string,
    details: Partial<Pick<Trip, 'name' | 'companyName' | 'seatClassOrCarSize' | 'fareFamily' | 'travelType' | 'departureDate' | 'departureTime' | 'aircraftType' | 'isReturnRepackMode' | 'returnTripDate' | 'returnTripTime' | 'souvenirBufferEnabled' | 'souvenirBufferLbs' | 'originCity' | 'destinationCity' | 'destinationCountry' | 'luggageTags' | 'gateChecklist' | 'bags' | 'passportExpiryDate' | 'modeProfiles' | 'familyMembers' | 'travelerMembers' | 'travelDocuments' | 'isArchived' | 'sharedWith'>>
  ): Promise<Trip> => {
    let targetTrip = tripsRef.current.find((t) => t.id === tripId);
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
      targetTrip = trips.find((t) => t.id === tripId);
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
      ...(details.modeProfiles !== undefined ? { modeProfiles: details.modeProfiles } : {}),
      ...(details.familyMembers !== undefined ? { familyMembers: details.familyMembers } : {}),
      ...(details.travelerMembers !== undefined ? { travelerMembers: details.travelerMembers } : {}),
      ...(details.travelDocuments !== undefined ? { travelDocuments: details.travelDocuments } : {}),
      ...(details.isArchived !== undefined ? { isArchived: details.isArchived } : {}),
      ...(details.sharedWith !== undefined ? { sharedWith: details.sharedWith } : {})
    };

    // Ensure modeProfiles for the current active travelType keeps company, seatClass, aircraftType, fareFamily strictly in sync
    // CRITICAL: Only sync to the active mode! Do NOT overwrite PLANE profile when active mode is CRUISE, TRAIN, CAR, or BUS!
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

    // 1. Write immediately to local single source of truth
    recentLocalUpdatesRef.current.set(tripId, { updatedAt: Date.now(), trip: updated });
    const nextTrips = tripsRef.current.map((t) => (t.id === tripId ? updated : t));
    tripsRef.current = nextTrips;
    setTrips(nextTrips);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTrips));
    } catch {}

    // 2. Write-through to server with confirmation if authenticated
    if (user) {
      setCloudSyncStatus('syncing');
      try {
        await saveTripToCloud(user.uid, updated);
        setCloudSyncStatus('synced');
        setLastSyncedAt(new Date());
      } catch (err) {
        console.warn('Write-through error saving trip to cloud:', err);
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
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const existingTags = trip.luggageTags || {};
        const currentTag = existingTags[bagId] || {
          bagId,
          travelerName: trip.familyMembers?.[0] || (isFr ? 'Voyageur' : 'Traveler'),
          phoneNumber: '',
          email: '',
          flightNumber: trip.companyName || '',
          rewardOffered: true
        };

        const updatedTag: import('../types/travel').LuggageTagInfo = {
          ...currentTag,
          ...tagInfo,
          bagId,
          updatedAt: new Date().toISOString()
        };

        const updatedTrip = {
          ...trip,
          luggageTags: {
            ...existingTags,
            [bagId]: updatedTag
          }
        };

        updatedTripToSave = updatedTrip;
        return updatedTrip;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const renameBag = (tripId: string, bagId: string, newLabel: string) => {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
          ...trip,
          bags: trip.bags.map((b) =>
            b.id === bagId ? { ...b, label: trimmed } : b
          )
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const updateBag = (
    tripId: string,
    bagId: string,
    updates: Partial<Pick<Bag, 'label' | 'type' | 'assignedTo' | 'maxWeightLimitLbs' | 'material' | 'emptyBagWeightLbs'>>
  ) => {
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
          ...trip,
          bags: trip.bags.map((b) => {
            if (b.id !== bagId) return b;
            const newType = updates.type !== undefined ? updates.type : b.type;
            let resolvedMaxWeight = updates.maxWeightLimitLbs !== undefined ? updates.maxWeightLimitLbs : b.maxWeightLimitLbs;
            let resolvedLabel = updates.label !== undefined ? updates.label.trim() : b.label;
            if (updates.type !== undefined && updates.type !== b.type) {
              if (updates.maxWeightLimitLbs === undefined || (updates.type !== 'CHECKED' && (resolvedMaxWeight ?? 0) >= 40)) {
                resolvedMaxWeight = updates.type === 'CHECKED' ? 50 : updates.type === 'CARRY_ON' ? 22 : 15;
              }
              if (updates.label === undefined) {
                resolvedLabel = getUpdatedBagLabelForType(b.label, updates.type);
              }
            }
            return {
              ...b,
              label: resolvedLabel,
              ...(updates.type !== undefined ? { type: updates.type } : {}),
              ...(updates.assignedTo !== undefined ? { assignedTo: updates.assignedTo } : {}),
              ...(resolvedMaxWeight !== undefined ? { maxWeightLimitLbs: resolvedMaxWeight } : {}),
              ...(updates.material !== undefined ? { material: updates.material } : {}),
              ...(updates.emptyBagWeightLbs !== undefined ? { emptyBagWeightLbs: updates.emptyBagWeightLbs } : {})
            };
          })
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const removeBagFromTrip = (tripId: string, bagId: string) => {
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
          ...trip,
          bags: trip.bags.filter((b) => b.id !== bagId)
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const toggleGateCheckItem = (tripId: string, itemId: string) => {
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
          ...trip,
          gateChecklist: (trip.gateChecklist || []).map((gc) =>
            gc.id === itemId ? { ...gc, completed: !gc.completed } : gc
          )
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const resetAllPacked = (tripId: string) => {
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
          ...trip,
          bags: trip.bags.map((b) => ({
            ...b,
            items: b.items.map((i) => ({ ...i, isPacked: false }))
          }))
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const markAllPacked = (tripId: string) => {
    let updatedTripToSave: Trip | null = null;

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updated = {
          ...trip,
          bags: trip.bags.map((b) => ({
            ...b,
            items: b.items.map((i) => ({ ...i, isPacked: true }))
          }))
        };
        updatedTripToSave = updated;
        return updated;
      })
    );

    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const updateDepartureSchedule = (
    tripId: string,
    departureDate: string,
    departureTime: string,
    countdownEnabled: boolean
  ) => {
    let updatedTripToSave: Trip | null = null;
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        const updated = {
          ...t,
          departureDate,
          departureTime,
          departureCountdownEnabled: countdownEnabled,
          departureReminders: t.departureReminders && t.departureReminders.length > 0
            ? t.departureReminders
            : getDefaultDepartureReminders(lang)
        };
        updatedTripToSave = updated;
        return updated;
      })
    );
    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const toggleDepartureReminder = (tripId: string, reminderId: string) => {
    let updatedTripToSave: Trip | null = null;
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        const currentReminders = t.departureReminders && t.departureReminders.length > 0
          ? t.departureReminders
          : getDefaultDepartureReminders(lang);
        const updated = {
          ...t,
          departureReminders: currentReminders.map((r) =>
            r.id === reminderId ? { ...r, completed: !r.completed } : r
          )
        };
        updatedTripToSave = updated;
        return updated;
      })
    );
    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const addCustomReminder = (
    tripId: string,
    title: string,
    category: 'PRE_TRIP' | 'DAY_OF',
    dueOffsetHours?: number
  ) => {
    if (!title.trim()) return;
    let updatedTripToSave: Trip | null = null;
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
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
        const updated = {
          ...t,
          departureReminders: [newRem, ...currentReminders]
        };
        updatedTripToSave = updated;
        return updated;
      })
    );
    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  const removeDepartureReminder = (tripId: string, reminderId: string) => {
    let updatedTripToSave: Trip | null = null;
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        const currentReminders = t.departureReminders || [];
        const updated = {
          ...t,
          departureReminders: currentReminders.filter((r) => r.id !== reminderId)
        };
        updatedTripToSave = updated;
        return updated;
      })
    );
    if (updatedTripToSave) persistTripToCloud(updatedTripToSave);
  };

  return (
    <PackingContext.Provider
      value={{
        trips,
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
        clearAllTripsLocalAndState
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
