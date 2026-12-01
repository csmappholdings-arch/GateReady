import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Droplets,
  Zap,
  Accessibility,
  Baby,
  MapPin,
  Search,
  Lock,
  Crown,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  PlaneTakeoff,
  PlaneLanding,
  Info
} from 'lucide-react';
import {
  ALL_TERMINAL_HUBS,
  FREE_PREVIEW_HUB_CODE,
  HUB_REGIONS,
  TERMINAL_HUB_BY_CODE,
  computeClosestAmenities,
  estimateWalkMinutes,
  resolveCoveredHubForLocation,
  searchTerminalHubs,
  AirportHubEntry,
  AmenityCategory,
  HubRegion,
  TerminalAmenity
} from '../data/terminalHubsData';
import { useSubscriptionOptional } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';

export interface TerminalMapsToolProps {
  tripOrigin?: string;
  tripDestination?: string;
  travelType?: string;
  isStandalone?: boolean;
}

type CategoryFilter = 'ALL' | AmenityCategory;

export const TerminalMapsTool: React.FC<TerminalMapsToolProps> = ({
  tripOrigin,
  tripDestination,
  travelType,
  isStandalone = false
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
    if (tripDepartureHub && (isPro || tripDepartureHub.isFreePreview)) {
      return tripDepartureHub.code;
    }
    if (tripArrivalHub && (isPro || tripArrivalHub.isFreePreview)) {
      return tripArrivalHub.code;
    }
    return FREE_PREVIEW_HUB_CODE;
  }, [tripDepartureHub, tripArrivalHub, isPro]);

  const [selectedHubCode, setSelectedHubCode] = useState<string>(initialHubCode);
  const [regionFilter, setRegionFilter] = useState<HubRegion | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');

  const activeHub: AirportHubEntry = useMemo(
    () => TERMINAL_HUB_BY_CODE[selectedHubCode] || TERMINAL_HUB_BY_CODE[FREE_PREVIEW_HUB_CODE],
    [selectedHubCode]
  );

  const [selectedTerminalIdx, setSelectedTerminalIdx] = useState(0);
  const activeTerminal = activeHub.terminals[selectedTerminalIdx] || activeHub.terminals[0];

  const [selectedZoneId, setSelectedZoneId] = useState<string>(activeTerminal.gateZones[0]?.id || '');
  const [selectedAmenityId, setSelectedAmenityId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedTerminalIdx(0);
    const firstZone = activeHub.terminals[0]?.gateZones[0]?.id || '';
    setSelectedZoneId(firstZone);
    setSelectedAmenityId(null);
  }, [activeHub]);

  useEffect(() => {
    if (tripDepartureHub && (isPro || tripDepartureHub.isFreePreview)) {
      setSelectedHubCode(tripDepartureHub.code);
    } else if (tripArrivalHub && (isPro || tripArrivalHub.isFreePreview)) {
      setSelectedHubCode(tripArrivalHub.code);
    }
  }, [tripDepartureHub?.code, tripArrivalHub?.code, isPro]);

  const filteredHubs = useMemo(
    () => searchTerminalHubs(searchQuery, regionFilter),
    [searchQuery, regionFilter]
  );

  const activeZone = useMemo(
    () => activeTerminal.gateZones.find((z) => z.id === selectedZoneId) || activeTerminal.gateZones[0],
    [activeTerminal, selectedZoneId]
  );

  const closestResults = useMemo(
    () => computeClosestAmenities(activeTerminal, activeZone.id),
    [activeTerminal, activeZone.id]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<AmenityCategory, number> = { WATER: 0, RESTROOM: 0, POWER: 0 };
    for (const a of activeTerminal.amenities) {
      counts[a.category] += 1;
    }
    return counts;
  }, [activeTerminal]);

  const visibleAmenities = useMemo(() => {
    const base =
      categoryFilter === 'ALL'
        ? activeTerminal.amenities
        : activeTerminal.amenities.filter((a) => a.category === categoryFilter);
    return [...base].sort(
      (a, b) => (a.distancesFromZones[activeZone.id] ?? 9999) - (b.distancesFromZones[activeZone.id] ?? 9999)
    );
  }, [activeTerminal, categoryFilter, activeZone.id]);

  const activeAmenity: TerminalAmenity | null = useMemo(() => {
    if (!selectedAmenityId) return null;
    return activeTerminal.amenities.find((a) => a.id === selectedAmenityId) || null;
  }, [activeTerminal, selectedAmenityId]);

  const triggerHubUnlock = (hub?: AirportHubEntry) => {
    const hubTitle = hub
      ? `${hub.code} — ${isFr ? hub.cityFr : hub.city} (${isFr ? hub.terminals[0].terminalNameFr : hub.terminals[0].terminalName})`
      : isFr
        ? 'les 33 grands aéroports mondiaux'
        : 'all 33 major airport hubs';

    const reason = isFr
      ? `Débloquez les plans de référence des 33 aéroports mondiaux — incluant ${hubTitle} — avec GateReady Silver+ (dès 1,99 $/mois) ou l’essai Platinum gratuit de 7 jours.`
      : `Unlock reference concourse schematics for all 33 major hubs — including ${hubTitle} — with GateReady Silver+ (from $1.99/mo) or a 7-day full Platinum trial.`;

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
    const unlocked = isPro || Boolean(hub.isFreePreview);
    if (!unlocked) {
      triggerHubUnlock(hub);
      return;
    }
    setSelectedHubCode(hub.code);
  };

  const hasTripInputs = Boolean((tripOrigin && tripOrigin.trim()) || (tripDestination && tripDestination.trim()));
  const isFlightMode = !travelType || travelType === 'PLANE';
  const hasLockedTripHub = Boolean(
    !isPro &&
      ((tripDepartureHub && !tripDepartureHub.isFreePreview) ||
        (tripArrivalHub && !tripArrivalHub.isFreePreview))
  );
  const lockedTripHub =
    !isPro && tripDepartureHub && !tripDepartureHub.isFreePreview
      ? tripDepartureHub
      : !isPro && tripArrivalHub && !tripArrivalHub.isFreePreview
        ? tripArrivalHub
        : null;

  const noTripHubCovered = Boolean(hasTripInputs && isFlightMode && !tripDepartureHub && !tripArrivalHub);

  const estimateDisclaimer = isFr
    ? 'Estimé à partir du schéma de l’aérogare — vérifiez la signalisation de l’aéroport'
    : 'Estimated from the terminal layout — check airport signage';

  const getCategoryMeta = (cat: AmenityCategory) => {
    if (cat === 'WATER') {
      return {
        label: isFr ? 'Stations d’eau' : 'Water Refill Stations',
        shortLabel: isFr ? 'Eau filtrée' : 'Water Refill',
        colorHex: '#06b6d4',
        badgeClass: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
        pinBg: 'bg-cyan-500 text-slate-950',
        Icon: Droplets
      };
    }
    if (cat === 'RESTROOM') {
      return {
        label: isFr ? 'Toilettes et famille' : 'Restrooms & Family',
        shortLabel: isFr ? 'Toilettes' : 'Restrooms',
        colorHex: '#ec4899',
        badgeClass: 'bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-500/30',
        pinBg: 'bg-pink-500 text-white',
        Icon: Accessibility
      };
    }
    return {
      label: isFr ? 'Prises électriques' : 'Power Outlets',
      shortLabel: isFr ? 'Prises' : 'Power Outlets',
      colorHex: '#f59e0b',
      badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
      pinBg: 'bg-amber-500 text-slate-950',
      Icon: Zap
    };
  };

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
                    ? 'Plans de référence des aérogares (33 grands aéroports)'
                    : 'Terminal Concourse Reference Maps (33 Major Hubs)'}
                </h2>
                {isPro ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-black uppercase tracking-wider">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{isFr ? '33 aéroports débloqués' : 'All 33 Hubs Unlocked'}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[10px] font-black uppercase tracking-wider">
                    <Crown className="w-3 h-3" />
                    <span>{isFr ? 'LHR T5 gratuit · 33 sur Silver+' : 'LHR T5 Free · 33 on Silver+'}</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {isFr
                  ? 'Sélectionnez manuellement votre porte ou zone d’embarquement pour repérer les stations d’eau filtrée, toilettes accessibles / familiales et prises électriques à partir des schémas publiés par les aéroports. Aucune donnée de vol ni géolocalisation GPS.'
                  : 'Select your departure gate zone manually to locate official water refill stations, accessible & family restrooms, and power outlets from published airport directories. Static reference data only — no flight feeds or GPS tracking.'}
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
              <span>{isFr ? 'Débloquer les 33 aéroports' : 'Unlock All 33 Hubs'}</span>
            </button>
          )}
        </div>

        {/* Trip Route Preset Bar or Honest Uncovered / Locked Notice */}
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
                    {!isPro && !tripDepartureHub.isFreePreview && <Lock className="w-3 h-3 text-amber-500" />}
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
                    {!isPro && !tripArrivalHub.isFreePreview && <Lock className="w-3 h-3 text-amber-500" />}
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
                  onClick={() => triggerHubUnlock(lockedTripHub)}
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
                    ? `Votre itinéraire (${tripOrigin || '—'} → ${tripDestination || '—'}) ne fait pas encore partie des 33 grands aéroports couverts. Parcourez l’un des 33 aéroports ci-dessous ou explorez l’aperçu gratuit de Londres Heathrow (LHR) T5.`
                    : `Your trip airports (${tripOrigin || '—'} → ${tripDestination || '—'}) are not among the 33 covered reference hubs yet. Choose any covered hub below or explore the full London Heathrow (LHR) T5 preview.`}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Hub Picker: Regional Tabs + Search + 33 Airport Chips */}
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
              aria-label={isFr ? 'Rechercher un aéroport parmi les 33 hubs' : 'Search among 33 airport hubs'}
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Hub Grid */}
        {filteredHubs.length === 0 ? (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-500">
            {isFr ? 'Aucun des 33 aéroports couverts ne correspond à cette recherche.' : 'No covered hub matches that search yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-60 overflow-y-auto pr-1">
            {filteredHubs.map((hub) => {
              const isSelected = hub.code === activeHub.code;
              const unlocked = isPro || Boolean(hub.isFreePreview);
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
                    {hub.isFreePreview ? (
                      <span
                        className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {isFr ? 'Gratuit' : 'Free'}
                      </span>
                    ) : !unlocked ? (
                      <Lock className="w-3 h-3 text-amber-500 shrink-0" />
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
                    {(isFr ? hub.terminals[0].terminalNameFr : hub.terminals[0].terminalName).split('(')[0].trim()}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Hub Terminal Schematic + Controls */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
        {/* Selected Hub Title & Gate Zone Dropdown */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1">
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
              {activeHub.isFreePreview && !isPro && (
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  {isFr ? 'Aperçu gratuit complet' : 'Full Free Preview'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr ? activeTerminal.airsideNoteFr : activeTerminal.airsideNote}
            </p>
          </div>

          {/* Gate Zone Manual Selector */}
          <div className="w-full lg:w-80 shrink-0">
            <label
              htmlFor={`gate-zone-select-${activeHub.code}`}
              className="block text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1"
            >
              {isFr ? 'Porte ou zone de départ' : 'Departure gate or zone'}
            </label>
            <select
              id={`gate-zone-select-${activeHub.code}`}
              value={activeZone.id}
              onChange={(e) => {
                setSelectedZoneId(e.target.value);
                setSelectedAmenityId(null);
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

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={isFr ? 'Filtrer les commodités' : 'Filter terminal amenities'}>
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={`h-8 px-3.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
              categoryFilter === 'ALL'
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-400'
            }`}
          >
            {isFr ? `Toutes (${activeTerminal.amenities.length})` : `All (${activeTerminal.amenities.length})`}
          </button>

          {(['WATER', 'RESTROOM', 'POWER'] as AmenityCategory[]).map((cat) => {
            const meta = getCategoryMeta(cat);
            const Icon = meta.Icon;
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`h-8 px-3.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer inline-flex items-center gap-1.5 tabular-nums ${
                  active
                    ? 'bg-slate-900 dark:bg-purple-600 text-white border-slate-900 dark:border-purple-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>
                  {meta.label} ({categoryCounts[cat]})
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Dark Slate Terminal Schematic Canvas */}
        <div className="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
          {/* Top Airside Bar (no animate-pulse, no "live" language) */}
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
          <div className="relative h-72 sm:h-80 w-full select-none">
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
              {/* Terminal Geometry Spine */}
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

              {/* Dashed Route Lines from Active Gate Zone to Closest Amenity of Each Category */}
              {closestResults.map((res) => {
                if (categoryFilter !== 'ALL' && res.category !== categoryFilter) return null;
                const meta = getCategoryMeta(res.category);
                return (
                  <line
                    key={res.amenity.id}
                    x1={activeZone.xPercent}
                    y1={activeZone.yPercent}
                    x2={res.amenity.xPercent}
                    y2={res.amenity.yPercent}
                    stroke={meta.colorHex}
                    strokeWidth="0.7"
                    strokeDasharray="1.6 1.2"
                    strokeOpacity="0.9"
                  />
                );
              })}
            </svg>

            {/* Interactive Gate Zone Blocks */}
            {activeTerminal.gateZones.map((zone) => {
              const isSelected = zone.id === activeZone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => {
                    setSelectedZoneId(zone.id);
                    setSelectedAmenityId(null);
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
              const meta = getCategoryMeta(amenity.category);
              const Icon = meta.Icon;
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
                    meta.pinBg
                  } ${isPinSelected ? 'scale-125 ring-4 ring-white/50' : 'hover:scale-110'}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          {/* Schematic Legend + Pin Inspector */}
          <div className="px-4 py-3 bg-slate-900/95 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px]">
            <div className="flex flex-wrap items-center gap-4 text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
                <span>{isFr ? 'Zone de porte sélectionnée' : 'Selected Gate Zone'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block" />
                <span>{isFr ? 'Eau filtrée' : 'Water Refill'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block" />
                <span>{isFr ? 'Toilettes / Famille' : 'Restrooms'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                <span>{isFr ? 'Prises électriques' : 'Power Outlets'}</span>
              </span>
            </div>

            {activeAmenity && (
              <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 flex items-center gap-2">
                <span className="font-bold">{isFr ? activeAmenity.nameFr : activeAmenity.name}</span>
                <span className="text-slate-400">·</span>
                <span className="font-mono tabular-nums text-cyan-300 font-bold">
                  ~{activeAmenity.distancesFromZones[activeZone.id] ?? 0} m (
                  {estimateWalkMinutes(activeAmenity.distancesFromZones[activeZone.id] ?? 0)} min)
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 3 Closest Amenity Cards from Selected Gate Zone */}
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isFr
                ? `Commodités les plus proches depuis : ${activeZone.labelFr}`
                : `Closest Amenities from ${activeZone.label}`}
            </h4>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {estimateDisclaimer}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {closestResults.map((res) => {
              const meta = getCategoryMeta(res.category);
              const Icon = meta.Icon;
              return (
                <button
                  key={res.amenity.id}
                  type="button"
                  onClick={() => setSelectedAmenityId(res.amenity.id)}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-purple-400 text-left transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-black uppercase tracking-wider ${meta.badgeClass}`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{meta.shortLabel}</span>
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
              const meta = getCategoryMeta(amenity.category);
              const Icon = meta.Icon;
              const dist = amenity.distancesFromZones[activeZone.id] ?? 0;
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
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${meta.pinBg}`}>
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
                      ~{mins} {isFr ? 'min' : 'min'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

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
