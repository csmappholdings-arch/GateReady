import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Accessibility,
  AlertTriangle,
  Armchair,
  ArrowRight,
  Baby,
  Banknote,
  BatteryCharging,
  CheckCircle2,
  Cigarette,
  Coffee,
  Compass,
  Crown,
  Droplets,
  Info,
  LocateFixed,
  Lock,
  Luggage,
  MapPin,
  Move,
  Navigation,
  PawPrint,
  Pill,
  PlaneLanding,
  PlaneTakeoff,
  Search,
  Shapes,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Zap,
  X
} from 'lucide-react';
import {
  ALL_TERMINAL_HUBS,
  AMENITY_CATEGORY_META,
  FREE_PREVIEW_HUB_CODE,
  FREE_PREVIEW_TERMINAL_ID,
  HUB_REGIONS,
  TERMINAL_COUNT,
  TERMINAL_HUB_BY_CODE,
  TERMINAL_HUB_COUNT,
  AirportHubEntry,
  AmenityCategory,
  HubRegion,
  TerminalAmenity,
  TerminalSchematic,
  estimateWalkMinutes,
  getPresentCategories,
  isTerminalFreePreview,
  resolveCoveredHubForLocation,
  searchTerminalHubs
} from '../data/terminalHubsData';
import {
  buildDirectionGuidance,
  estimateMetersFromMarker,
  findNearestCoveredTerminal,
  interpolateSchematicPosition
} from '../utils/terminalGeo';
import { useSubscriptionOptional } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';

export interface TerminalMapsToolProps {
  tripOrigin?: string;
  tripDestination?: string;
  travelType?: string;
  isStandalone?: boolean;
  presetHubCode?: string;
  presetTerminalId?: string;
}

type CategoryFilter = 'ALL' | AmenityCategory;

interface UserMarkerState {
  xPercent: number;
  yPercent: number;
  source: 'gps' | 'manual';
  accuracyMeters?: number;
}

const CATEGORY_STYLE: Record<
  AmenityCategory,
  { colorHex: string; badgeClass: string; pinBg: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  WATER: {
    colorHex: '#06b6d4',
    badgeClass: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
    pinBg: 'bg-cyan-500 text-slate-950',
    Icon: Droplets
  },
  RESTROOM: {
    colorHex: '#ec4899',
    badgeClass: 'bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-500/30',
    pinBg: 'bg-pink-500 text-white',
    Icon: Accessibility
  },
  POWER: {
    colorHex: '#f59e0b',
    badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
    pinBg: 'bg-amber-500 text-slate-950',
    Icon: Zap
  },
  CHARGING: {
    colorHex: '#eab308',
    badgeClass: 'bg-yellow-500/15 text-yellow-800 dark:text-yellow-300 border-yellow-500/30',
    pinBg: 'bg-yellow-500 text-slate-950',
    Icon: BatteryCharging
  },
  LOUNGE: {
    colorHex: '#8b5cf6',
    badgeClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
    pinBg: 'bg-violet-500 text-white',
    Icon: Armchair
  },
  FOOD_COFFEE: {
    colorHex: '#f97316',
    badgeClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
    pinBg: 'bg-orange-500 text-white',
    Icon: Coffee
  },
  PHARMACY: {
    colorHex: '#10b981',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    pinBg: 'bg-emerald-500 text-white',
    Icon: Pill
  },
  NURSING: {
    colorHex: '#a855f7',
    badgeClass: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
    pinBg: 'bg-purple-500 text-white',
    Icon: Baby
  },
  PRAYER: {
    colorHex: '#6366f1',
    badgeClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    pinBg: 'bg-indigo-500 text-white',
    Icon: Sparkles
  },
  KIDS_PLAY: {
    colorHex: '#14b8a6',
    badgeClass: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
    pinBg: 'bg-teal-500 text-slate-950',
    Icon: Shapes
  },
  PET_RELIEF: {
    colorHex: '#84cc16',
    badgeClass: 'bg-lime-500/15 text-lime-800 dark:text-lime-300 border-lime-500/30',
    pinBg: 'bg-lime-500 text-slate-950',
    Icon: PawPrint
  },
  SMOKING: {
    colorHex: '#64748b',
    badgeClass: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
    pinBg: 'bg-slate-600 text-white',
    Icon: Cigarette
  },
  ATM_CURRENCY: {
    colorHex: '#22c55e',
    badgeClass: 'bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30',
    pinBg: 'bg-green-600 text-white',
    Icon: Banknote
  },
  INFO_TRANSIT: {
    colorHex: '#3b82f6',
    badgeClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    pinBg: 'bg-blue-500 text-white',
    Icon: Info
  },
  BAGGAGE: {
    colorHex: '#e11d48',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    pinBg: 'bg-rose-500 text-white',
    Icon: Luggage
  },
  EXITS_GROUND: {
    colorHex: '#0ea5e9',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    pinBg: 'bg-sky-500 text-slate-950',
    Icon: TrainFront
  }
};

export const TerminalMapsTool: React.FC<TerminalMapsToolProps> = ({
  tripOrigin,
  tripDestination,
  travelType,
  isStandalone = false,
  presetHubCode,
  presetTerminalId
}) => {
  const subscription = useSubscriptionOptional();
  const isPro = subscription?.isPro ?? false;
  const openPaywall = subscription?.openPaywall;
  const { isFr, lPath } = useLanguage();

  const tripDepartureHub = useMemo(
    () => resolveCoveredHubForLocation(tripOrigin),
    [tripOrigin]
  );
  const tripArrivalHub = useMemo(
    () => resolveCoveredHubForLocation(tripDestination),
    [tripDestination]
  );

  const initialHubCode = useMemo(() => {
    if (presetHubCode && TERMINAL_HUB_BY_CODE[presetHubCode]) {
      return presetHubCode;
    }
    if (tripDepartureHub && (isPro || isTerminalFreePreview(tripDepartureHub, tripDepartureHub.terminals[0]))) {
      return tripDepartureHub.code;
    }
    if (tripArrivalHub && (isPro || isTerminalFreePreview(tripArrivalHub, tripArrivalHub.terminals[0]))) {
      return tripArrivalHub.code;
    }
    return FREE_PREVIEW_HUB_CODE;
  }, [presetHubCode, tripDepartureHub, tripArrivalHub, isPro]);

  const [selectedHubCode, setSelectedHubCode] = useState<string>(initialHubCode);
  const [regionFilter, setRegionFilter] = useState<HubRegion | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');

  const activeHub: AirportHubEntry = useMemo(
    () => TERMINAL_HUB_BY_CODE[selectedHubCode] || TERMINAL_HUB_BY_CODE[FREE_PREVIEW_HUB_CODE],
    [selectedHubCode]
  );

  const resolveInitialTerminalIdx = useCallback(
    (hub: AirportHubEntry, targetTermId?: string) => {
      if (targetTermId) {
        const idx = hub.terminals.findIndex((t) => t.id === targetTermId);
        if (idx >= 0) return idx;
      }
      return 0;
    },
    []
  );

  const [selectedTerminalIdx, setSelectedTerminalIdx] = useState<number>(() =>
    resolveInitialTerminalIdx(activeHub, presetTerminalId)
  );
  const activeTerminal: TerminalSchematic =
    activeHub.terminals[selectedTerminalIdx] || activeHub.terminals[0];

  const [selectedZoneId, setSelectedZoneId] = useState<string>(activeTerminal.gateZones[0]?.id || '');
  const [selectedAmenityId, setSelectedAmenityId] = useState<string | null>(null);

  // Phase 3 Opt-In On-Device Location & Compass State (zero automatic activation on mount)
  const [locationActive, setLocationActive] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationNotice, setLocationNotice] = useState<{
    type: 'info' | 'warning' | 'error';
    message: string;
    requireManualGate?: boolean;
  } | null>(null);
  const [userMarker, setUserMarker] = useState<UserMarkerState | null>(null);
  const [isDraggingPin, setIsDraggingPin] = useState(false);

  const [compassActive, setCompassActive] = useState(false);
  const [deviceHeadingDeg, setDeviceHeadingDeg] = useState<number | null>(null);
  const [compassUnavailable, setCompassUnavailable] = useState(false);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const manualOverrideRef = useRef<boolean>(false);

  // Sync preset hub/terminal when navigating between /terminal-maps/<slug> routes
  useEffect(() => {
    if (presetHubCode && TERMINAL_HUB_BY_CODE[presetHubCode]) {
      const targetHub = TERMINAL_HUB_BY_CODE[presetHubCode];
      setSelectedHubCode(targetHub.code);
      const tIdx = resolveInitialTerminalIdx(targetHub, presetTerminalId);
      setSelectedTerminalIdx(tIdx);
      setSelectedZoneId(targetHub.terminals[tIdx]?.gateZones[0]?.id || '');
      setSelectedAmenityId(null);
      setCategoryFilter('ALL');
      setUserMarker(null);
    }
  }, [presetHubCode, presetTerminalId, resolveInitialTerminalIdx]);

  // Sync trip departure/arrival hubs when inside workspace
  useEffect(() => {
    if (presetHubCode) return;
    if (tripDepartureHub && (isPro || isTerminalFreePreview(tripDepartureHub, tripDepartureHub.terminals[0]))) {
      setSelectedHubCode(tripDepartureHub.code);
    } else if (tripArrivalHub && (isPro || isTerminalFreePreview(tripArrivalHub, tripArrivalHub.terminals[0]))) {
      setSelectedHubCode(tripArrivalHub.code);
    }
  }, [presetHubCode, tripDepartureHub?.code, tripArrivalHub?.code, isPro]);

  // Reset zone/pin cleanly on terminal switch
  const activeTerminalId = activeTerminal.id;
  useEffect(() => {
    const firstZone = activeTerminal.gateZones[0]?.id || '';
    setSelectedZoneId(firstZone);
    setSelectedAmenityId(null);
    setCategoryFilter('ALL');
  }, [activeTerminalId]);

  const stopLocationWatch = useCallback(() => {
    if (typeof navigator !== 'undefined' && navigator.geolocation && watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setLocationActive(false);
    setLocationLoading(false);
    setUserMarker(null);
    setLocationNotice(null);
    manualOverrideRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      if (typeof navigator !== 'undefined' && navigator.geolocation && watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Device orientation listener only while compassActive is true
  useEffect(() => {
    if (!compassActive || typeof window === 'undefined') {
      setDeviceHeadingDeg(null);
      return;
    }

    let receivedHeading = false;
    const handleOrientation = (ev: DeviceOrientationEvent) => {
      const iosHeading = (ev as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
      let heading: number | null = null;
      if (typeof iosHeading === 'number' && !Number.isNaN(iosHeading)) {
        heading = iosHeading;
      } else if (typeof ev.alpha === 'number' && !Number.isNaN(ev.alpha)) {
        heading = (360 - ev.alpha) % 360;
      }
      if (heading !== null) {
        receivedHeading = true;
        setDeviceHeadingDeg(Math.round(heading));
        setCompassUnavailable(false);
      }
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener);
    window.addEventListener('deviceorientation', handleOrientation as EventListener);

    const timer = window.setTimeout(() => {
      if (!receivedHeading) {
        setCompassUnavailable(true);
      }
    }, 1500);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener);
      window.removeEventListener('deviceorientation', handleOrientation as EventListener);
    };
  }, [compassActive]);

  const activeTerminalUnlocked = isPro || isTerminalFreePreview(activeHub, activeTerminal);

  const filteredHubs = useMemo(
    () => searchTerminalHubs(searchQuery, regionFilter),
    [searchQuery, regionFilter]
  );

  const activeZone = useMemo(
    () => activeTerminal.gateZones.find((z) => z.id === selectedZoneId) || activeTerminal.gateZones[0],
    [activeTerminal, selectedZoneId]
  );

  const presentCategories = useMemo(
    () => getPresentCategories(activeTerminal),
    [activeTerminal]
  );

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<AmenityCategory, number>> = {};
    for (const a of activeTerminal.amenities) {
      counts[a.category] = (counts[a.category] || 0) + 1;
    }
    return counts;
  }, [activeTerminal]);

  const getDistanceMeters = useCallback(
    (amenity: TerminalAmenity): number => {
      if (userMarker) {
        return estimateMetersFromMarker(userMarker.xPercent, userMarker.yPercent, amenity, activeTerminal);
      }
      return amenity.distancesFromZones[activeZone.id] ?? 0;
    },
    [userMarker, activeTerminal, activeZone.id]
  );

  const closestResults = useMemo(() => {
    const targetCats: AmenityCategory[] = ['WATER', 'RESTROOM', 'POWER'];
    if (categoryFilter !== 'ALL' && !targetCats.includes(categoryFilter)) {
      targetCats.push(categoryFilter);
    }
    return targetCats
      .map((cat) => {
        const matches = activeTerminal.amenities.filter((a) => a.category === cat);
        if (matches.length === 0) return null;
        let best = matches[0];
        let bestDist = getDistanceMeters(best);
        for (const am of matches.slice(1)) {
          const d = getDistanceMeters(am);
          if (d < bestDist) {
            best = am;
            bestDist = d;
          }
        }
        return {
          category: cat,
          amenity: best,
          meters: bestDist,
          walkMinutes: estimateWalkMinutes(bestDist)
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [activeTerminal.amenities, categoryFilter, getDistanceMeters]);

  const visibleAmenities = useMemo(() => {
    const base =
      categoryFilter === 'ALL'
        ? activeTerminal.amenities
        : activeTerminal.amenities.filter((a) => a.category === categoryFilter);
    return [...base].sort((a, b) => getDistanceMeters(a) - getDistanceMeters(b));
  }, [activeTerminal.amenities, categoryFilter, getDistanceMeters]);

  const activeAmenity: TerminalAmenity | null = useMemo(() => {
    if (!selectedAmenityId) return null;
    return activeTerminal.amenities.find((a) => a.id === selectedAmenityId) || null;
  }, [activeTerminal, selectedAmenityId]);

  const activeAmenityGuidance = useMemo(() => {
    if (!activeAmenity) return null;
    const fromX = userMarker ? userMarker.xPercent : activeZone.xPercent;
    const fromY = userMarker ? userMarker.yPercent : activeZone.yPercent;
    return buildDirectionGuidance(
      fromX,
      fromY,
      activeAmenity,
      activeTerminal,
      compassActive ? deviceHeadingDeg : null,
      isFr
    );
  }, [activeAmenity, userMarker, activeZone.xPercent, activeZone.yPercent, activeTerminal, compassActive, deviceHeadingDeg, isFr]);

  const triggerHubUnlock = (hub?: AirportHubEntry, terminal?: TerminalSchematic) => {
    const termName = terminal
      ? isFr
        ? terminal.terminalNameFr
        : terminal.terminalName
      : hub
        ? isFr
          ? hub.terminals[0].terminalNameFr
          : hub.terminals[0].terminalName
        : '';

    const hubTitle = hub
      ? `${hub.code} — ${isFr ? hub.cityFr : hub.city} (${termName})`
      : isFr
        ? `les ${TERMINAL_HUB_COUNT} grands aéroports mondiaux`
        : `all ${TERMINAL_HUB_COUNT} major airport hubs`;

    const reason = isFr
      ? `Débloquez les plans de référence des ${TERMINAL_HUB_COUNT} grands aéroports (${TERMINAL_COUNT} aérogares) — incluant ${hubTitle} — avec GateReady Silver+ (dès 1,99 $/mois) ou l’essai Platinum gratuit de 7 jours.`
      : `Unlock reference concourse schematics for all ${TERMINAL_HUB_COUNT} major hubs (${TERMINAL_COUNT} terminals) — including ${hubTitle} — with GateReady Silver+ (from $1.99/mo) or a 7-day full Platinum trial.`;

    if (openPaywall) {
      openPaywall(reason, {
        context: 'feature_unlock',
        defaultShowPlans: true,
        userInitiated: true,
        bypassValueMoment: true
      });
    } else if (typeof window !== 'undefined') {
      window.location.href = lPath('/pricing');
    }
  };

  const handleSelectHub = (hub: AirportHubEntry) => {
    const firstTerm = hub.terminals[0];
    const unlocked = isPro || isTerminalFreePreview(hub, firstTerm);
    if (!unlocked) {
      triggerHubUnlock(hub, firstTerm);
      return;
    }
    setSelectedHubCode(hub.code);
    setSelectedTerminalIdx(0);
    setUserMarker(null);
    manualOverrideRef.current = false;
  };

  const handleSelectTerminalTab = (idx: number) => {
    const term = activeHub.terminals[idx];
    if (!term) return;
    if (!isPro && !isTerminalFreePreview(activeHub, term)) {
      triggerHubUnlock(activeHub, term);
      return;
    }
    setSelectedTerminalIdx(idx);
    setUserMarker(null);
    manualOverrideRef.current = false;
  };

  const handleToggleUseLocation = () => {
    if (locationActive) {
      stopLocationWatch();
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationNotice({
        type: 'warning',
        requireManualGate: true,
        message: isFr
          ? 'La géolocalisation n’est pas disponible sur cet appareil. Sélectionnez votre porte manuellement (« Je suis à la porte… »).'
          : 'Browser geolocation is unavailable on this device. Select your gate manually ("I’m at Gate ...").'
      });
      return;
    }

    setLocationLoading(true);
    setLocationNotice(null);

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLocationLoading(false);
        setLocationActive(true);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = Math.max(5, Math.round(pos.coords.accuracy || 0));

        const nearest = findNearestCoveredTerminal(lat, lng, ALL_TERMINAL_HUBS);
        if (!nearest || !nearest.withinAirportBoundary) {
          const distKm = nearest ? (nearest.distanceMeters / 1000).toFixed(1) : '—';
          const nearestCode = nearest ? nearest.hub.code : '';
          setLocationNotice({
            type: 'info',
            requireManualGate: true,
            message: isFr
              ? `Position détectée à environ ${distKm} km de l’aérogare couverte la plus proche (${nearestCode}). Sélectionnez votre porte ci-dessous ou placez votre repère manuellement sur le plan.`
              : `Your position is ~${distKm} km from our nearest covered terminal (${nearestCode}). Select your gate manually ("I’m at Gate ...") or drop your pin on the schematic.`
          });
          return;
        }

        // If nearest terminal is unlocked (or we match active terminal), sync onto it
        const targetUnlocked = isPro || isTerminalFreePreview(nearest.hub, nearest.terminal);
        if (!targetUnlocked) {
          setLocationNotice({
            type: 'warning',
            requireManualGate: true,
            message: isFr
              ? `Vous semblez près de ${nearest.hub.code} (${nearest.terminal.terminalNameFr}) — précision ~${acc} m. Passez à Silver+ pour débloquer ce plan ou choisissez votre porte ci-dessous.`
              : `Detected near ${nearest.hub.code} (${nearest.terminal.terminalName}) — within ~${acc} m. Upgrade to Silver+ to unlock this hub, or test positioning on the free LHR Terminal 5 preview.`
          });
          return;
        }

        const tIdx = nearest.hub.terminals.findIndex((t) => t.id === nearest.terminal.id);
        setSelectedHubCode(nearest.hub.code);
        setSelectedTerminalIdx(tIdx >= 0 ? tIdx : 0);

        if (acc > 100) {
          setLocationNotice({
            type: 'warning',
            requireManualGate: true,
            message: isFr
              ? `Signal intérieur faible (précision ~${acc} m). Choisissez « Je suis à la porte… » ci-dessous ou déplacez votre repère manuellement sur le schéma.`
              : `Indoor GPS accuracy is coarse (within ~${acc} m). Select "I’m at Gate ..." below or drag your pin on the schematic for closer distances.`
          });
        } else {
          setLocationNotice({
            type: 'info',
            message: isFr
              ? `Position approximative — dans un rayon d’environ ${acc} m (${nearest.hub.code}). Déplacez le repère si vous changez de zone.`
              : `Approximate position — within ~${acc} m (${nearest.hub.code}). Drag your marker anytime to adjust.`
          });
        }

        if (!manualOverrideRef.current) {
          const interp = interpolateSchematicPosition(lat, lng, nearest.terminal);
          setUserMarker({
            xPercent: interp.xPercent,
            yPercent: interp.yPercent,
            source: 'gps',
            accuracyMeters: acc
          });
          setSelectedZoneId(interp.nearestZone.id);
        }
      },
      (err) => {
        setLocationLoading(false);
        setLocationActive(false);
        watchIdRef.current = null;
        const denied = err.code === 1;
        setLocationNotice({
          type: 'warning',
          requireManualGate: true,
          message: denied
            ? isFr
              ? 'Autorisation de localisation refusée. Choisissez votre porte manuellement (« Je suis à la porte… ») ci-dessous.'
              : 'Location permission was declined. Pick your gate zone manually ("I’m at Gate ...") below.'
            : isFr
              ? 'Position indisponible à l’intérieur de l’aérogare. Sélectionnez votre porte manuellement (« Je suis à la porte… »).'
              : 'Position unavailable indoors. Pick your gate zone manually ("I’m at Gate ...") below.'
        });
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );
    watchIdRef.current = watchId;
  };

  const handleToggleCompass = async () => {
    if (compassActive) {
      setCompassActive(false);
      setCompassUnavailable(false);
      return;
    }
    if (typeof window !== 'undefined') {
      const DOE = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (DOE && typeof DOE.requestPermission === 'function') {
        try {
          const res = await DOE.requestPermission();
          if (res !== 'granted') {
            setCompassUnavailable(true);
            return;
          }
        } catch {
          setCompassUnavailable(true);
          return;
        }
      }
    }
    setCompassActive(true);
  };

  const updateMarkerFromPointer = (clientX: number, clientY: number) => {
    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;
    const xPercent = Math.min(94, Math.max(10, Number(rawX.toFixed(1))));
    const yPercent = Math.min(90, Math.max(12, Number(rawY.toFixed(1))));
    manualOverrideRef.current = true;
    setUserMarker((prev) => ({
      xPercent,
      yPercent,
      source: 'manual',
      accuracyMeters: prev?.accuracyMeters
    }));
  };

  const hasTripInputs = Boolean((tripOrigin && tripOrigin.trim()) || (tripDestination && tripDestination.trim()));
  const isFlightMode = !travelType || travelType === 'PLANE';
  const hasLockedTripHub = Boolean(
    !isPro &&
      ((tripDepartureHub && !isTerminalFreePreview(tripDepartureHub, tripDepartureHub.terminals[0])) ||
        (tripArrivalHub && !isTerminalFreePreview(tripArrivalHub, tripArrivalHub.terminals[0])))
  );
  const lockedTripHub =
    !isPro && tripDepartureHub && !isTerminalFreePreview(tripDepartureHub, tripDepartureHub.terminals[0])
      ? tripDepartureHub
      : !isPro && tripArrivalHub && !isTerminalFreePreview(tripArrivalHub, tripArrivalHub.terminals[0])
        ? tripArrivalHub
        : null;

  const noTripHubCovered = Boolean(hasTripInputs && isFlightMode && !tripDepartureHub && !tripArrivalHub);

  const estimateDisclaimer = isFr
    ? 'Estimé à partir du schéma de l’aérogare — vérifiez la signalisation de l’aéroport'
    : 'Estimated from the terminal layout — check airport signage';

  const getCategoryDisplay = (cat: AmenityCategory) => {
    const meta = AMENITY_CATEGORY_META[cat];
    const style = CATEGORY_STYLE[cat];
    return {
      label: isFr ? meta.labelFr : meta.label,
      shortLabel: isFr ? meta.shortLabelFr : meta.shortLabel,
      ...style
    };
  };

  const originX = userMarker ? userMarker.xPercent : activeZone.xPercent;
  const originY = userMarker ? userMarker.yPercent : activeZone.yPercent;

  return (
    <div className="space-y-6">
      {/* Header & Coverage Intro */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-700 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  {isFr
                    ? `Plans de référence des aérogares (${TERMINAL_HUB_COUNT} grands aéroports)`
                    : `Terminal Concourse Reference Maps (${TERMINAL_HUB_COUNT} Major Hubs)`}
                </h2>
                {isPro ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-black uppercase tracking-wider">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{isFr ? `${TERMINAL_HUB_COUNT} aéroports débloqués` : `All ${TERMINAL_HUB_COUNT} Hubs Unlocked`}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[10px] font-black uppercase tracking-wider">
                    <Crown className="w-3 h-3" />
                    <span>{isFr ? `LHR T5 gratuit · ${TERMINAL_HUB_COUNT} sur Silver+` : `LHR T5 Free · ${TERMINAL_HUB_COUNT} on Silver+`}</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {isFr
                  ? 'Sélectionnez manuellement votre porte ou utilisez votre position approximative dans le navigateur pour repérer eau filtrée, toilettes, prises, salons, pharmacies, salles bébé, prière et sorties trains à partir des plans officiels publiés.'
                  : 'Pick your departure gate zone manually or opt in to approximate on-device browser location to locate water refill stations, restrooms, power, lounges, pharmacies, nursing rooms, and transit exits from official airport directories.'}
              </p>
            </div>
          </div>

          {!isPro && (
            <button
              type="button"
              onClick={() => triggerHubUnlock(lockedTripHub || undefined)}
              className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer shrink-0"
            >
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              <span>{isFr ? `Débloquer les ${TERMINAL_HUB_COUNT} aéroports` : `Unlock All ${TERMINAL_HUB_COUNT} Hubs`}</span>
            </button>
          )}
        </div>

        {/* Trip Route Preset Bar */}
        {(tripDepartureHub || tripArrivalHub || hasLockedTripHub || noTripHubCovered) && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            {(tripDepartureHub || tripArrivalHub) && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isFr ? 'Aéroports de votre voyage :' : 'Your Trip Airports:'}
                </span>

                {tripDepartureHub && (
                  <button
                    type="button"
                    onClick={() => handleSelectHub(tripDepartureHub)}
                    className={`h-8 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                      activeHub.code === tripDepartureHub.code
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-purple-400'
                    }`}
                  >
                    <PlaneTakeoff className="w-3.5 h-3.5" />
                    <span>
                      {isFr ? 'Départ' : 'Departure'}: {tripDepartureHub.code} ({isFr ? tripDepartureHub.cityFr : tripDepartureHub.city})
                    </span>
                    {!isPro && !isTerminalFreePreview(tripDepartureHub, tripDepartureHub.terminals[0]) && (
                      <Lock className="w-3 h-3 text-amber-500" />
                    )}
                  </button>
                )}

                {tripArrivalHub && tripArrivalHub.code !== tripDepartureHub?.code && (
                  <button
                    type="button"
                    onClick={() => handleSelectHub(tripArrivalHub)}
                    className={`h-8 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                      activeHub.code === tripArrivalHub.code
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-purple-400'
                    }`}
                  >
                    <PlaneLanding className="w-3.5 h-3.5" />
                    <span>
                      {isFr ? 'Arrivée' : 'Arrival'}: {tripArrivalHub.code} ({isFr ? tripArrivalHub.cityFr : tripArrivalHub.city})
                    </span>
                    {!isPro && !isTerminalFreePreview(tripArrivalHub, tripArrivalHub.terminals[0]) && (
                      <Lock className="w-3 h-3 text-amber-500" />
                    )}
                  </button>
                )}
              </div>
            )}

            {hasLockedTripHub && lockedTripHub && (
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="text-amber-950 dark:text-amber-200">
                  <strong>
                    {lockedTripHub.code} — {isFr ? lockedTripHub.terminals[0].terminalNameFr : lockedTripHub.terminals[0].terminalName}
                  </strong>{' '}
                  {isFr
                    ? 'est inclus avec Silver+. Vous consultez actuellement l’aperçu gratuit complet de Londres Heathrow (LHR) T5.'
                    : 'is unlocked on Silver+. You are currently viewing the full free preview for London Heathrow (LHR) Terminal 5.'}
                </div>
                <button
                  type="button"
                  onClick={() => triggerHubUnlock(lockedTripHub, lockedTripHub.terminals[0])}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs whitespace-nowrap cursor-pointer shrink-0"
                >
                  {isFr ? `Débloquer ${lockedTripHub.code}` : `Unlock ${lockedTripHub.code}`}
                </button>
              </div>
            )}

            {noTripHubCovered && (
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                <Info className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                <span>
                  {isFr
                    ? `Votre itinéraire (${tripOrigin || '—'} → ${tripDestination || '—'}) ne fait pas encore partie des ${TERMINAL_HUB_COUNT} grands aéroports couverts. Parcourez l’un des ${TERMINAL_HUB_COUNT} aéroports ci-dessous ou explorez l’aperçu gratuit de Londres Heathrow (LHR) T5.`
                    : `Your trip airports (${tripOrigin || '—'} → ${tripDestination || '—'}) are not among the ${TERMINAL_HUB_COUNT} covered reference hubs yet. Choose any covered hub below or explore the full London Heathrow (LHR) T5 preview.`}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Hub Picker (hidden on preset detail page only? Keep accessible so users can switch, or keep full grid!) */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Region Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={isFr ? 'Filtrer par région' : 'Filter hubs by region'}>
            <button
              type="button"
              onClick={() => setRegionFilter('ALL')}
              className={`h-8 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                regionFilter === 'ALL'
                  ? 'bg-slate-900 dark:bg-purple-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-700'
              }`}
            >
              {isFr ? `Tous (${ALL_TERMINAL_HUBS.length})` : `All (${ALL_TERMINAL_HUBS.length})`}
            </button>
            {HUB_REGIONS.map((reg) => (
              <button
                key={reg.id}
                type="button"
                onClick={() => setRegionFilter(reg.id)}
                className={`h-8 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  regionFilter === reg.id
                    ? 'bg-slate-900 dark:bg-purple-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-700'
                }`}
              >
                {isFr ? reg.labelFr : reg.label} ({reg.count})
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isFr ? 'Ville, aéroport ou code IATA…' : 'Search city, airport or IATA code…'}
              aria-label={isFr ? `Rechercher un aéroport parmi les ${TERMINAL_HUB_COUNT} hubs` : `Search among ${TERMINAL_HUB_COUNT} airport hubs`}
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Hub Grid */}
        {filteredHubs.length === 0 ? (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-500">
            {isFr ? `Aucun des ${TERMINAL_HUB_COUNT} aéroports couverts ne correspond à cette recherche.` : 'No covered hub matches that search yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-64 overflow-y-auto pr-1">
            {filteredHubs.map((hub) => {
              const isSelected = hub.code === activeHub.code;
              const hasFreeTerminal = hub.terminals.some((t) => isTerminalFreePreview(hub, t));
              const unlocked = isPro || hasFreeTerminal;
              return (
                <button
                  key={hub.code}
                  type="button"
                  onClick={() => handleSelectHub(hub)}
                  className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                    isSelected
                      ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                      : unlocked
                        ? 'bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-purple-400'
                        : 'bg-slate-50/60 dark:bg-slate-800/30 text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-slate-800 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono font-black text-xs tracking-tight">{hub.code}</span>
                    {hasFreeTerminal ? (
                      <span
                        className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {isFr ? 'T5 Gratuit' : 'T5 Free'}
                      </span>
                    ) : !unlocked ? (
                      <Lock className="w-3 h-3 text-amber-500 shrink-0" />
                    ) : hub.terminals.length > 1 ? (
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'}`}>
                        {hub.terminals.length}T
                      </span>
                    ) : null}
                  </div>
                  <div className="truncate text-[11px] font-bold">
                    {isFr ? hub.cityFr : hub.city}
                  </div>
                  <div
                    className={`truncate text-[10px] ${
                      isSelected ? 'text-purple-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {hub.terminals.length > 1
                      ? isFr
                        ? `${hub.terminals.length} aérogares`
                        : `${hub.terminals.length} terminals`
                      : (isFr ? hub.terminals[0].terminalNameFr : hub.terminals[0].terminalName).split('(')[0].trim()}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Hub Terminal Schematic + Phase 3 Geolocation + Controls */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
        {/* Selected Hub Title, Multi-Terminal Switcher Tabs & Gate Zone Dropdown */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-white font-mono font-black text-xs">
                {activeHub.code}
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? activeHub.airportNameFr : activeHub.airportName} —{' '}
                <span className="text-purple-700 dark:text-purple-400">
                  {isFr ? activeTerminal.terminalNameFr : activeTerminal.terminalName}
                </span>
              </h3>
              {isTerminalFreePreview(activeHub, activeTerminal) && !isPro && (
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  {isFr ? 'Aperçu gratuit complet' : 'Full Free Preview'}
                </span>
              )}
            </div>

            {/* Multi-Terminal Switcher Tabs (LHR T5 vs T3, JFK T4 vs T8, CDG 2E vs T1) */}
            {activeHub.terminals.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5" role="tablist" aria-label={isFr ? 'Changer d’aérogare' : 'Switch terminal'}>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isFr ? 'Aérogare :' : 'Terminal:'}
                </span>
                {activeHub.terminals.map((term, idx) => {
                  const isActiveTerm = term.id === activeTerminal.id;
                  const termUnlocked = isPro || isTerminalFreePreview(activeHub, term);
                  const shortName = (isFr ? term.terminalNameFr : term.terminalName).split(' (')[0];
                  return (
                    <button
                      key={term.id}
                      type="button"
                      role="tab"
                      aria-selected={isActiveTerm}
                      onClick={() => handleSelectTerminalTab(idx)}
                      className={`h-8 px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isActiveTerm
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-purple-400'
                      }`}
                    >
                      <span>{shortName}</span>
                      {term.id === FREE_PREVIEW_TERMINAL_ID && !isPro ? (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                          {isFr ? 'Gratuit' : 'Free'}
                        </span>
                      ) : !termUnlocked ? (
                        <Lock className="w-3 h-3 text-amber-500" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}

            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr ? activeTerminal.airsideNoteFr : activeTerminal.airsideNote}
            </p>
          </div>

          {/* Gate Zone Manual Selector ("I'm at Gate ...") */}
          <div className="w-full lg:w-80 shrink-0">
            <label
              htmlFor={`gate-zone-select-${activeTerminal.id}`}
              className="block text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1"
            >
              {isFr ? 'Je suis à la porte / zone :' : 'I’m at Gate / Zone:'}
            </label>
            <select
              id={`gate-zone-select-${activeTerminal.id}`}
              value={activeZone.id}
              onChange={(e) => {
                setSelectedZoneId(e.target.value);
                setSelectedAmenityId(null);
                setUserMarker(null);
                manualOverrideRef.current = false;
              }}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
            >
              {activeTerminal.gateZones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {isFr ? zone.labelFr : zone.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Locked Preset Terminal Overlay (when user visits /terminal-maps/<slug> for non-free terminal without Silver+) */}
        {!activeTerminalUnlocked ? (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 p-6 sm:p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 max-w-xl mx-auto">
              <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {isFr
                  ? `Schéma interactif ${activeHub.code} (${activeTerminal.terminalNameFr.split(' (')[0]}) inclus avec Silver+`
                  : `Interactive ${activeHub.code} (${activeTerminal.terminalName.split(' (')[0]}) Schematic Included on Silver+`}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isFr
                  ? `Débloquez la carte interactive, l’estimation des distances depuis chaque porte et l’option « Utiliser ma position » pour les ${TERMINAL_HUB_COUNT} aéroports dès 1,99 $/mois ou avec votre essai Platinum gratuit de 7 jours. Londres Heathrow (LHR) T5 est ouvert gratuitement.`
                  : `Unlock the interactive schematic, gate-to-gate walking estimates, and optional "Use my location" pin for all ${TERMINAL_HUB_COUNT} hubs starting at $1.99/mo or a 7-day full Platinum trial. London Heathrow (LHR) T5 is available as a full free preview.`}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => triggerHubUnlock(activeHub, activeTerminal)}
                className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Crown className="w-4 h-4 text-amber-300" />
                <span>{isFr ? 'Débloquer avec Silver+ ou essai 7 jours' : 'Unlock with Silver+ or 7-Day Trial'}</span>
              </button>
              <a
                href={lPath('/terminal-maps/london-heathrow-terminal-5')}
                className="h-10 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 hover:border-purple-400"
              >
                <span>{isFr ? 'Essayer LHR T5 gratuitement' : 'Try LHR T5 Free Preview'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <>
            {/* Phase 3 Opt-In Location Bar + Session-Only Privacy Disclosure + Compass */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-3.5 space-y-2.5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleUseLocation}
                    className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                      locationActive
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:border-purple-400'
                    }`}
                  >
                    <LocateFixed className="w-3.5 h-3.5" />
                    <span>
                      {locationLoading
                        ? isFr
                          ? 'Détection…'
                          : 'Locating…'
                        : locationActive
                          ? isFr
                            ? 'Arrêter ma position'
                            : 'Stop location'
                          : isFr
                            ? 'Utiliser ma position'
                            : 'Use my location'}
                    </span>
                  </button>

                  {userMarker && (
                    <button
                      type="button"
                      onClick={() => {
                        setUserMarker(null);
                        manualOverrideRef.current = false;
                      }}
                      className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-purple-400 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{isFr ? 'Réinitialiser le repère' : 'Reset pin'}</span>
                    </button>
                  )}

                  {!userMarker && (
                    <button
                      type="button"
                      onClick={() => {
                        manualOverrideRef.current = true;
                        setUserMarker({
                          xPercent: activeZone.xPercent,
                          yPercent: Math.min(86, activeZone.yPercent + 6),
                          source: 'manual'
                        });
                      }}
                      className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-purple-400 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Move className="w-3.5 h-3.5 text-purple-600" />
                      <span>{isFr ? 'Placer un repère déplaçable' : 'Drop draggable pin'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleToggleCompass}
                    className={`h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                      compassActive
                        ? 'bg-cyan-600 text-white border-cyan-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-cyan-400'
                    }`}
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>
                      {compassActive
                        ? deviceHeadingDeg !== null
                          ? isFr
                            ? `Boussole ${deviceHeadingDeg}°`
                            : `Compass ${deviceHeadingDeg}°`
                          : isFr
                            ? 'Boussole active'
                            : 'Compass on'
                        : isFr
                          ? 'Boussole'
                          : 'Compass'}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    {isFr
                      ? 'Votre position reste dans cette session — jamais enregistrée ni transmise à un serveur.'
                      : 'Your position stays in this browser session — never saved, logged, or sent to any server.'}
                  </span>
                </div>
              </div>

              {(locationNotice || userMarker || compassUnavailable) && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/80 text-xs">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    {locationNotice?.type === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    ) : (
                      <Info className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    )}
                    <span className="tabular-nums">
                      {locationNotice
                        ? locationNotice.message
                        : userMarker?.source === 'manual'
                          ? isFr
                            ? 'Repère manuel actif — faites glisser votre point sur le schéma pour mettre à jour les distances.'
                            : 'Manual pin active — drag your marker on the schematic to recalculate distances.'
                          : ''}
                    </span>
                  </div>

                  {compassUnavailable && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isFr
                        ? 'Capteur boussole non disponible sur cet appareil — orientation cardinale statique affichée.'
                        : 'Device compass sensor unavailable — using static cardinal guidance.'}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Category Filter Buttons (only categories present in this terminal) */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={isFr ? 'Filtrer les commodités' : 'Filter terminal amenities'}>
              <button
                type="button"
                onClick={() => setCategoryFilter('ALL')}
                className={`h-8 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                  categoryFilter === 'ALL'
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-400'
                }`}
              >
                {isFr ? `Toutes (${activeTerminal.amenities.length})` : `All (${activeTerminal.amenities.length})`}
              </button>

              {presentCategories.map((cat) => {
                const display = getCategoryDisplay(cat);
                const Icon = display.Icon;
                const active = categoryFilter === cat;
                const count = categoryCounts[cat] || 0;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`h-8 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer inline-flex items-center gap-1.5 tabular-nums ${
                      active
                        ? 'bg-slate-900 dark:bg-purple-600 text-white border-slate-900 dark:border-purple-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>
                      {display.shortLabel} ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Dark Slate Terminal Schematic Canvas */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
              {/* Top Airside Bar */}
              <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-2 text-slate-200 font-bold">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  <span>
                    {isFr ? 'Schéma côté piste — ' : 'Airside Concourse Schematic — '}
                    {activeHub.code}
                  </span>
                </div>
                <div className="text-slate-400 font-medium">
                  {isFr ? 'Contrôle : ' : 'Checkpoint: '}
                  <span className="text-slate-200">
                    {isFr ? activeTerminal.securityCheckpointLabelFr : activeTerminal.securityCheckpointLabel}
                  </span>
                </div>
              </div>

              {/* Schematic Canvas */}
              <div
                ref={canvasRef}
                onPointerMove={(e) => {
                  if (isDraggingPin) {
                    updateMarkerFromPointer(e.clientX, e.clientY);
                  }
                }}
                onPointerUp={() => setIsDraggingPin(false)}
                onPointerLeave={() => setIsDraggingPin(false)}
                className="relative h-80 sm:h-96 w-full select-none touch-none"
              >
                {/* Subtle Technical Grid */}
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage:
                      'radial-gradient(rgba(148, 163, 184, 0.45) 1px, transparent 1px)',
                    backgroundSize: '20px 20px'
                  }}
                />

                {/* Pre-Security Left Divider Strip */}
                <div className="absolute left-0 top-0 bottom-0 w-7 bg-slate-900/95 border-r border-dashed border-amber-500/40 flex items-center justify-center z-10 pointer-events-none">
                  <span className="-rotate-90 whitespace-nowrap text-[9px] font-black uppercase tracking-widest text-amber-300/80">
                    {isFr ? 'Pré-sûreté / Contrôle' : 'Pre-Security'}
                  </span>
                </div>

                {/* SVG Concourse Geometry + Route Lines */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  {activeTerminal.layoutType === 'LINEAR' && (
                    <rect x="10" y="34" width="84" height="30" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                  )}
                  {activeTerminal.layoutType === 'DUAL_PIER' && (
                    <>
                      <rect x="12" y="16" width="76" height="16" rx="3" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                      <rect x="12" y="32" width="24" height="48" rx="3" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                      <rect x="64" y="32" width="24" height="48" rx="3" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                    </>
                  )}
                  {activeTerminal.layoutType === 'T_SATELLITE' && (
                    <>
                      <rect x="10" y="20" width="28" height="60" rx="3" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                      <line x1="38" y1="48" x2="90" y2="48" stroke="#475569" strokeWidth="1.1" strokeDasharray="1.8 1.2" />
                      <rect x="44" y="28" width="20" height="40" rx="3" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                      <rect x="70" y="28" width="22" height="40" rx="3" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                    </>
                  )}
                  {activeTerminal.layoutType === 'CONCOURSE_Y' && (
                    <>
                      <path
                        d="M 14 50 L 44 34 L 86 50 L 86 64 L 44 48 L 14 64 Z"
                        fill="#0f172a"
                        stroke="#334155"
                        strokeWidth="0.6"
                      />
                      <rect x="38" y="22" width="24" height="22" rx="3" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />
                    </>
                  )}

                  {/* Dashed Route Lines from Active Gate Zone OR User Pin to Closest Essential Amenities */}
                  {closestResults.map((res) => {
                    if (categoryFilter !== 'ALL' && res.category !== categoryFilter) return null;
                    const display = getCategoryDisplay(res.category);
                    return (
                      <line
                        key={res.amenity.id}
                        x1={originX}
                        y1={originY}
                        x2={res.amenity.xPercent}
                        y2={res.amenity.yPercent}
                        stroke={display.colorHex}
                        strokeWidth="0.7"
                        strokeDasharray="1.6 1.2"
                        strokeOpacity="0.9"
                      />
                    );
                  })}
                </svg>

                {/* Interactive Gate Zone Blocks */}
                {activeTerminal.gateZones.map((zone) => {
                  const isSelected = zone.id === activeZone.id && !userMarker;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => {
                        setSelectedZoneId(zone.id);
                        setSelectedAmenityId(null);
                        setUserMarker(null);
                        manualOverrideRef.current = false;
                      }}
                      style={{
                        left: `${zone.xPercent}%`,
                        top: `${zone.yPercent}%`
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 px-2.5 py-1.5 rounded-xl border text-center transition-all cursor-pointer shadow-sm ${
                        isSelected
                          ? 'bg-purple-600 text-white border-purple-300 ring-2 ring-purple-400/40 scale-105'
                          : 'bg-slate-800/95 text-slate-200 border-slate-600 hover:border-purple-400'
                      }`}
                    >
                      <div className="text-[10px] font-black leading-tight whitespace-nowrap">
                        {isFr ? zone.labelFr : zone.label}
                      </div>
                      <div className="text-[9px] font-mono opacity-80">
                        {isSelected ? (isFr ? 'Zone active' : 'Selected') : zone.gateRange}
                      </div>
                    </button>
                  );
                })}

                {/* Interactive Zone-Level Amenity Pins */}
                {activeTerminal.amenities.map((amenity) => {
                  if (categoryFilter !== 'ALL' && amenity.category !== categoryFilter) return null;
                  const display = getCategoryDisplay(amenity.category);
                  const Icon = display.Icon;
                  const isPinSelected = activeAmenity?.id === amenity.id;
                  return (
                    <button
                      key={amenity.id}
                      type="button"
                      onClick={() => setSelectedAmenityId(amenity.id)}
                      aria-label={isFr ? amenity.nameFr : amenity.name}
                      title={isFr ? amenity.nameFr : amenity.name}
                      style={{
                        left: `${amenity.xPercent}%`,
                        top: `${amenity.yPercent}%`
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full flex items-center justify-center shadow-md border border-white/40 transition-transform cursor-pointer ${
                        display.pinBg
                      } ${isPinSelected ? 'scale-125 ring-4 ring-white/60 z-30' : 'hover:scale-110'}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}

                {/* Draggable On-Device User Marker ("You — approx.") */}
                {userMarker && (
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label={isFr ? 'Votre position approximative déplaçable' : 'Your draggable approximate position marker'}
                    aria-valuenow={Math.round(userMarker.xPercent)}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
                      setIsDraggingPin(true);
                    }}
                    style={{
                      left: `${userMarker.xPercent}%`,
                      top: `${userMarker.yPercent}%`
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-40 flex flex-col items-center cursor-grab active:cursor-grabbing"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-500 text-slate-950 border-2 border-white shadow-lg flex items-center justify-center ring-4 ring-emerald-400/35">
                      {compassActive && deviceHeadingDeg !== null ? (
                        <Navigation
                          className="w-4 h-4 transition-transform"
                          style={{ transform: `rotate(${deviceHeadingDeg}deg)` }}
                        />
                      ) : (
                        <LocateFixed className="w-4 h-4" />
                      )}
                    </div>
                    <span className="mt-1 px-1.5 py-0.5 rounded bg-emerald-950/90 text-emerald-200 border border-emerald-500/50 text-[9px] font-black whitespace-nowrap tabular-nums">
                      {userMarker.accuracyMeters
                        ? isFr
                          ? `Vous (~${userMarker.accuracyMeters} m)`
                          : `You (~${userMarker.accuracyMeters} m)`
                        : isFr
                          ? 'Votre repère'
                          : 'Your pin'}
                    </span>
                  </div>
                )}
              </div>

              {/* Schematic Legend + Pin Inspector + Compass/Bearing Direction */}
              <div className="px-4 py-3 bg-slate-900/95 border-t border-slate-800 space-y-2.5 text-[11px]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4 text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
                      <span>{isFr ? 'Zone active' : 'Selected Zone'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block" />
                      <span>{isFr ? 'Eau' : 'Water'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block" />
                      <span>{isFr ? 'Toilettes' : 'Restrooms'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                      <span>{isFr ? 'Prises' : 'Power'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-violet-500 inline-block" />
                      <span>{isFr ? 'Salons' : 'Lounges'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" />
                      <span>{isFr ? 'Trains / Sorties' : 'Rail / Exits'}</span>
                    </span>
                  </div>

                  {activeAmenity && (
                    <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 flex flex-wrap items-center gap-2">
                      <span className="font-bold">{isFr ? activeAmenity.nameFr : activeAmenity.name}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-mono tabular-nums text-cyan-300 font-bold">
                        ~{getDistanceMeters(activeAmenity)} m (
                        {estimateWalkMinutes(getDistanceMeters(activeAmenity))} min)
                      </span>
                    </div>
                  )}
                </div>

                {activeAmenity && activeAmenityGuidance && (
                  <div className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700/80 text-slate-200 flex items-center gap-2">
                    <Navigation className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{activeAmenityGuidance.guidanceText}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Closest Essential Amenity Cards */}
            <div className="space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {userMarker
                    ? isFr
                      ? 'Commodités les plus proches depuis votre repère :'
                      : 'Closest Amenities from Your Marker:'
                    : isFr
                      ? `Commodités les plus proches depuis : ${activeZone.labelFr}`
                      : `Closest Amenities from ${activeZone.label}`}
                </h4>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {estimateDisclaimer}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {closestResults.map((res) => {
                  const display = getCategoryDisplay(res.category);
                  const Icon = display.Icon;
                  return (
                    <button
                      key={res.amenity.id}
                      type="button"
                      onClick={() => setSelectedAmenityId(res.amenity.id)}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-purple-400 text-left transition-all cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-black uppercase tracking-wider ${display.badgeClass}`}
                        >
                          <Icon className="w-3 h-3" />
                          <span>{display.shortLabel}</span>
                        </span>
                        <span className="font-mono tabular-nums text-xs font-black text-slate-900 dark:text-white">
                          ~{res.meters} m · ~{res.walkMinutes} {isFr ? 'min' : 'min walk'}
                        </span>
                      </div>
                      <div className="font-bold text-xs text-slate-900 dark:text-white leading-snug">
                        {isFr ? res.amenity.nameFr : res.amenity.name}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        {isFr ? res.amenity.zoneLabelFr : res.amenity.zoneLabel}
                      </div>
                      {(res.amenity.isAccessible || res.amenity.hasBabyChanging) && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                          {res.amenity.isAccessible && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                              <Accessibility className="w-3 h-3 text-pink-500" />
                              <span>{isFr ? 'Accessible' : 'ADA / Accessible'}</span>
                            </span>
                          )}
                          {res.amenity.hasBabyChanging && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                              <Baby className="w-3 h-3 text-purple-500" />
                              <span>{isFr ? 'Table à langer' : 'Family / Baby Care'}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Full Terminal Amenity Directory */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {isFr
                    ? `Répertoire de l’aérogare — ${activeTerminal.terminalNameFr}`
                    : `Terminal Amenity Directory — ${activeTerminal.terminalName}`}
                </h4>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {isFr
                      ? 'Données de référence vérifiées en décembre 2026'
                      : 'Reference data verified December 2026'}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {visibleAmenities.map((amenity) => {
                  const display = getCategoryDisplay(amenity.category);
                  const Icon = display.Icon;
                  const dist = getDistanceMeters(amenity);
                  const mins = estimateWalkMinutes(dist);
                  const isSelected = activeAmenity?.id === amenity.id;

                  return (
                    <div
                      key={amenity.id}
                      onClick={() => setSelectedAmenityId(amenity.id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isSelected
                          ? 'bg-purple-50/70 dark:bg-purple-950/30 border-purple-400'
                          : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-purple-300'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${display.pinBg}`}>
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                            {isFr ? amenity.nameFr : amenity.name}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-purple-700 dark:text-purple-300">
                          {isFr ? amenity.zoneLabelFr : amenity.zoneLabel}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                          {isFr ? amenity.locationDescriptionFr : amenity.locationDescription}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono tabular-nums text-xs font-black text-slate-900 dark:text-white">
                          ~{dist} m
                        </div>
                        <div className="font-mono tabular-nums text-[10px] text-slate-500">
                          ~{mins} min
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {isStandalone && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span>
              {isFr
                ? 'Utilisez aussi les plans des aérogares directement dans l’espace de travail de chaque voyage GateReady.'
                : 'Terminal Maps are also built directly into every GateReady trip workspace.'}
            </span>
            <a
              href={lPath('/?action=new_trip&mode=PLANE')}
              className="h-9 px-4 rounded-xl bg-slate-900 dark:bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>{isFr ? 'Planifier un voyage' : 'Start a Trip'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
