import React, { useState } from 'react';
import { Trip } from '../types/travel';
import { useAuthOptional } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { usePacking } from '../context/PackingContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AIRCRAFT_DATABASE,
  findAircraftInfo,
  AircraftInfo,
  localizeAircraftInfo,
  getAircraftCategoryFr,
  CABIN_INTEL_VERIFIED_STAMP,
  CABIN_SEAT_DISCLAIMER
} from '../data/aircraftData';
import { 
  Plane, 
  Train,
  Bus,
  Ship,
  Car,
  Zap, 
  Luggage, 
  AlertTriangle, 
  CheckCircle2, 
  Crown, 
  Sparkles, 
  Info, 
  BatteryCharging, 
  Maximize2, 
  ShieldAlert, 
  HelpCircle,
  Search,
  Check,
  ShieldCheck,
  Wifi,
  Coffee,
  Layers,
  Compass
} from 'lucide-react';

interface CabinIntelScreenProps {
  trip: Trip;
}

export const CabinIntelScreen: React.FC<CabinIntelScreenProps> = ({ trip }) => {
  const auth = useAuthOptional();
  const { isPro, isResolvingTier, openPaywall } = useSubscription();
  const isAuthResolving = Boolean(auth?.loading || isResolvingTier);
  const { updateTripDetails } = usePacking();
  const { lang, isFr } = useLanguage();

  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');
  const isTrain = trip.travelType === 'TRAIN';
  const isCar = trip.travelType === 'CAR';
  const isCruise = trip.travelType === 'CRUISE';
  const isBus = trip.travelType === 'BUS';

  // Selected aircraft state for flight mode
  const initialAircraft = trip.aircraftType 
    ? findAircraftInfo(trip.aircraftType) || AIRCRAFT_DATABASE[0]
    : AIRCRAFT_DATABASE[0];

  const [selectedAircraft, setSelectedAircraft] = useState<AircraftInfo>(initialAircraft);
  const displayAircraft = localizeAircraftInfo(selectedAircraft, lang);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedConfirmation, setSavedConfirmation] = useState(false);

  const handleSelectAircraft = (aircraft: AircraftInfo) => {
    setSelectedAircraft(aircraft);
    updateTripDetails(trip.id, { aircraftType: aircraft.name });
    setSavedConfirmation(true);
    setTimeout(() => setSavedConfirmation(false), 2000);
  };

  const handleCustomSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const found = findAircraftInfo(searchQuery);
    if (found) {
      handleSelectAircraft(found);
    }
  };

  const getRiskBadge = (risk: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL_GATE_CHECK') => {
    switch (risk) {
      case 'LOW':
        return (
          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isFr ? 'Faible risque de mise en soute' : 'Low Gate-Check Risk'}</span>
          </span>
        );
      case 'MODERATE':
        return (
          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>{isFr ? 'Risque modéré (groupes d’embarquement 4-6)' : 'Moderate (Boarding Group 4-6 Risk)'}</span>
          </span>
        );
      case 'HIGH':
      case 'CRITICAL_GATE_CHECK':
        return (
          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            <span>{isFr ? 'Critique : mise en soute obligatoire à la porte' : 'Critical: Valet Gate Check Mandate'}</span>
          </span>
        );
    }
  };

  const modeTitle = isFr
    ? isTrain
      ? 'Infos voiture ferroviaire et prises à bord'
      : isBus
      ? 'Infos sièges et commodités en autocar'
      : isCruise
      ? 'Infos cabine et électricité à bord du navire'
      : isCar
      ? 'Infos coffre du véhicule et alimentation 12 V'
      : 'Infos cabine, coffres et prises d’avion'
    : isTrain
    ? 'Train Coach & In-Seat Power Intel'
    : isBus
    ? 'Bus Seating & Amenities Intel'
    : isCruise
    ? 'Stateroom & Ship Electrical Intel'
    : isCar
    ? 'Vehicle Cargo & 12V Power Intel'
    : 'Aircraft & Cabin Power Intel';

  const modeSubtitle = isFr
    ? isTrain
      ? 'Emplacement des prises 110 V CA, dégagement des porte-bagages supérieurs, casiers en bout de voiture et commodités des voitures tranquilles.'
      : isBus
      ? 'Limites de soute sous l’autocar, recharge USB à bord, tablettes supérieures et politiques des autocars interurbains.'
      : isCruise
      ? 'Nombre de prises en cabine, avis de confiscation des multiprises parasurtenseurs, dégagement sous le lit et connectivité en mer.'
      : isCar
      ? 'Agencement du coffre, prises auxiliaires 12 V, capacité d’onduleur, recharge rapide USB-C et rangement de sécurité routière.'
      : 'Dimensions des coffres supérieurs, avis de mise en soute à la porte, prises au siège et dégagement sous le siège pour plus de 20 appareils.'
    : isTrain
    ? 'Standard 110V AC plug locations, overhead luggage rack clearances, end-of-car heavy baggage racks, and quiet car amenities for rail journeys.'
    : isBus
    ? 'Under-coach cargo bay limits, onboard USB charging, overhead parcel racks, and intercity coach travel policies.'
    : isCruise
    ? 'Stateroom electrical outlet count, surge protector confiscation warnings, under-bed suitcase clearances, and sea day connectivity.'
    : isCar
    ? 'Trunk packing layout, 12V auxiliary sockets, inverter capacity, USB-C fast charging, and road trip safety gear stowage.'
    : 'Overhead bin sizing, valet gate-check risk notices, in-seat plug specs, and under-seat clearances for 20+ commercial aircraft.';

  // Neutral loading state while auth or tier is resolving (prevents cold-load Silver+ lock flash)
  if (isAuthResolving) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-6" aria-busy="true">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-amber-500" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {modeTitle}
              </h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {modeSubtitle}
            </p>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-4 animate-pulse">
          <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-8 w-80 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-full max-w-2xl rounded bg-slate-100 dark:bg-slate-800/70" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isFr ? 'Vérification de l’accès de votre compte…' : 'Checking account access…'}
          </p>
        </div>
      </div>
    );
  }

  // If user is not Pro, lock down the screen
  if (!isPro) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-6">
        {/* Screen Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-amber-500" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {modeTitle}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                <Crown className="w-2.5 h-2.5 fill-white" /> {isFr ? 'Fonction Silver+' : 'Silver+ Feature'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {modeSubtitle}
            </p>
          </div>
        </div>

        {/* Lock Screen Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950 border-2 border-amber-400/50 p-6 sm:p-8 text-white shadow-xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-black uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5 fill-amber-400" />
              <span>{isFr ? 'Exclusivité Silver+' : 'Silver+ Exclusive'}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {isFr ? `${modeTitle} — Verrouillé` : `${modeTitle} is Locked`}
            </h2>

            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              {isFr
                ? isFlight
                  ? 'Évitez les mises en soute forcées à la porte d’embarquement, les bagages hors format et les appareils à plat à 35 000 pieds. Passez à Silver (1,99 $ CA/mois), Gold ou Platinum pour accéder aux fiches techniques complètes.'
                  : isTrain
                  ? 'Débloquez les schémas de voitures ferroviaires, l’emplacement des prises 120 V CA, la capacité des tablettes supérieures et les casiers de bout de voiture pour VIA Rail, Amtrak, Eurostar et les trains régionaux.'
                  : isBus
                  ? 'Débloquez les directives de soute sous l’autocar, la disponibilité des ports USB et CA et les dimensions des tablettes supérieures.'
                  : isCruise
                  ? 'Débloquez le détail des prises électriques en cabine, les règles strictes sur les multiprises parasurtenseurs et les dégagements sous le lit.'
                  : 'Débloquez les limites des prises auxiliaires 12 V, l’organisation du coffre et les listes d’équipement de sécurité routière.'
                : isFlight
                ? 'Never get caught off-guard by forced valet gate checks, oversized bags, or dead devices at 35,000 feet. Upgrade to Silver (CA$1.99/mo), Gold, or Platinum to unlock full aircraft power outlet and bin clearance specifications.'
                : isTrain
                ? 'Unlock detailed rail seating schematics, 120V AC outlet locations, open overhead rack capacities, and end-of-car luggage tower specs for Amtrak, VIA Rail, Eurostar, and regional rail lines.'
                : isBus
                ? 'Unlock coach luggage hold guidelines, dual USB & AC charging availability, and overhead parcel shelf dimensions.'
                : isCruise
                ? 'Unlock stateroom electrical outlet counts, critical surge protector confiscation rules, and under-bed suitcase clearances.'
                : 'Unlock 12V auxiliary power thresholds, vehicle trunk packing geometry, and roadside safety equipment checklists.'}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => openPaywall(
                  isFr
                    ? `Passez au forfait Silver, Gold ou Platinum pour débloquer : ${modeTitle}.`
                    : `Upgrade to Silver, Gold, or Platinum to unlock full ${modeTitle}.`
                )}
                className="h-11 px-6 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-purple-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 cursor-pointer active:scale-95 transition-all"
              >
                <Crown className="w-4 h-4 fill-purple-950" />
                <span>
                  {isFr
                    ? `Passer à Silver+ pour débloquer les infos ${isFlight ? 'cabine' : isTrain ? 'ferroviaires' : isBus ? 'autocar' : isCruise ? 'navire' : 'coffre'}`
                    : `Upgrade to Silver+ to Unlock ${isFlight ? 'Cabin' : isTrain ? 'Rail' : isBus ? 'Coach' : isCruise ? 'Ship' : 'Cargo'} Intel`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Train Mode View
  if (isTrain) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Train className="w-4 h-4" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Infos voiture ferroviaire et prises à bord' : 'Train Coach & In-Seat Power Intel'}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs">
                <Crown className="w-2.5 h-2.5 fill-white inline mr-1" /> Silver+
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isFr
                ? 'Emplacement des prises 110 V CA, dégagement des porte-bagages supérieurs et casiers pour gros bagages.'
                : 'Standard 110V AC plug locations, overhead luggage rack clearances, and end-of-car heavy baggage racks.'}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>{isFr ? 'Prises CA au siège' : 'In-Seat AC Outlets'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? '120 V standard avec mise à la terre' : '120V Standard Grounded'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Offertes aux sièges côté fenêtre et sièges doubles sur VIA Rail, Amtrak et les trains régionaux modernes.'
                  : 'Available at window seats and paired coach seats on Amtrak, VIA Rail, and modern regional trains.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Luggage className="w-4 h-4" />
                <span>{isFr ? 'Porte-bagages ouverts' : 'Overhead Open Racks'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? 'Accueille les valises de 28 po' : 'Fits 28" Suitcases'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Tablettes ouvertes continues au-dessus des sièges. Contrairement aux avions, les grandes valises à roulettes y entrent facilement.'
                  : 'Continuous open shelving runs above seats. Unlike airplane bins, they easily accommodate large rolling bags wheels-first.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Layers className="w-4 h-4" />
                <span>{isFr ? 'Casiers en bout de voiture' : 'End-of-Car Towers'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? 'Étagères à bagages lourds' : 'Heavy Luggage Shelves'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Les tours de rangement près des portes du vestibule accueillent des bagages jusqu’à 50 lb (23 kg) sans supplément.'
                  : 'Multi-tier luggage towers near the vestibule doors accommodate bags up to 50 lbs (23 kg) at zero surcharge.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Wifi className="w-4 h-4" />
                <span>{isFr ? 'Wi-Fi et voiture-café' : 'Onboard Wi-Fi & Cafe'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? 'Accès de base gratuit' : 'Complimentary Basic'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Wi-Fi cellulaire pour courriels et navigation. Les voitures-cafés offrent des banquettes avec prises dédiées.'
                  : 'Cellular train Wi-Fi for email/browsing. Café lounge cars feature spacious booth seating with dedicated power sockets.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{isFr ? 'Conseils d’initié pour les voyages en train' : 'Rail Travel Pro Tips'}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200 list-disc list-inside">
              {isFr ? (
                <>
                  <li>Gardez toujours vos objets de valeur, votre ordinateur portable et vos médicaments d’ordonnance avec vous au siège, et non dans le casier d’entrée.</li>
                  <li>Aucune limite de liquides type TSA/ACSTA à bord des trains — vous pouvez apporter produits grand format, gourdes et collations.</li>
                  <li>Sur Amtrak Northeast Regional ou Acela, repérez la Quiet Car (voiture tranquille) où les appels et l’audio sans écouteurs sont interdits.</li>
                </>
              ) : (
                <>
                  <li>Always keep high-value items, laptops, and prescribed medicines in your personal item at your seat, not in the car entrance luggage tower.</li>
                  <li>Trains have zero TSA liquid limitations—feel free to bring full-sized toiletries, water bottles, and outside snacks onboard.</li>
                  <li>If traveling on Amtrak Northeast Regional or Acela, check out the Quiet Car where phone conversations and audio playback are prohibited.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Bus Mode View
  if (isBus) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Bus className="w-4 h-4" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Infos sièges et commodités en autocar' : 'Bus Seating & Amenities Intel'}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs">
                <Crown className="w-2.5 h-2.5 fill-white inline mr-1" /> Silver+
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isFr
                ? 'Limites de soute sous l’autocar, recharge USB/CA à bord et format des tablettes supérieures.'
                : 'Under-coach cargo hold limits, onboard USB/AC charging, and overhead parcel rack sizing.'}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>{isFr ? 'Prises et ports USB à bord' : 'Onboard USB & Outlets'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? 'Double USB et 110 V CA' : 'Dual USB & 110V AC'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Les autocars modernes FlixBus, Greyhound et Megabus disposent de prises sous ou entre les sièges.'
                  : 'Modern FlixBus, Greyhound, and Megabus motorcoaches feature power outlets beneath or between seats.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Luggage className="w-4 h-4" />
                <span>{isFr ? 'Soute sous l’autocar' : 'Under-Coach Luggage Hold'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? '1 bagage en soute (jusqu’à 50 lb)' : '1 Checked Bag (Up to 50 lbs)'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Le chauffeur range les grosses valises dans la soute inférieure. Des étiquettes sont remises à l’embarquement.'
                  : 'Driver loads large luggage into the under-carriage cargo compartments. Baggage tags are provided upon boarding.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Maximize2 className="w-4 h-4" />
                <span>{isFr ? 'Tablette supérieure' : 'Overhead Parcel Rack'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? 'Petits sacs à dos et manteaux' : 'Small Backpacks & Coats'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Les tablettes supérieures sont étroites (env. 9 po de profondeur) ; les valises à roulettes doivent aller en soute.'
                  : 'Overhead parcel shelves are narrow (approx. 9" depth); rollaboards will not fit and must go under the coach.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{isFr ? 'Conseils pratiques pour les trajets en autocar' : 'Intercity Bus Travel Advice'}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200 list-disc list-inside">
              {isFr ? (
                <>
                  <li>Gardez vos appareils électroniques, câbles, collations et médicaments dans un petit sac sous votre siège.</li>
                  <li>Arrivez 20 à 30 minutes avant l’heure de départ prévue pour faciliter le chargement des bagages et choisir votre place.</li>
                  <li>Aucune restriction sur les liquides : apportez bouteilles d’eau, café et repas sans contrôle de sûreté aéroportuaire.</li>
                </>
              ) : (
                <>
                  <li>Keep all electronics, charging cords, snacks, and medication in a compact daypack under your seat.</li>
                  <li>Arrive 20-30 minutes prior to scheduled departure time to secure preferred seating and baggage loading.</li>
                  <li>Zero liquid restrictions: bring bottled water, coffee, and meals onboard without airport-style security.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Cruise Mode View
  if (isCruise) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Ship className="w-4 h-4" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Infos cabine et électricité à bord du navire' : 'Stateroom & Ship Electrical Intel'}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs">
                <Crown className="w-2.5 h-2.5 fill-white inline mr-1" /> Silver+
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isFr
                ? 'Nombre de prises en cabine, avis de confiscation des multiprises parasurtenseurs et dégagement sous le lit.'
                : 'Stateroom outlet count, surge protector confiscation warnings, and under-bed suitcase clearances.'}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>{isFr ? 'Prises électriques en cabine' : 'Stateroom Electrical Plugs'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? '1-2 nord-américaines (110 V) et 1 EU (220 V)' : '1-2 US (110V) & 1 EU (220V)'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Situées à la coiffeuse. Les navires récents (Royal Caribbean, Celebrity, NCL) ajoutent des ports USB près du lit.'
                  : 'Located at the vanity desk. Modern ships (e.g., Royal Caribbean, Celebrity, NCL) also provide bedside USB ports.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Maximize2 className="w-4 h-4" />
                <span>{isFr ? 'Dégagement sous le lit' : 'Under-Bed Luggage Clearance'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? 'Hauteur de cadre de 12 à 14 po' : '12" to 14" Bed Frame Height'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Les valises rigides vides glissent à plat sous le cadre du lit pour libérer l’espace dans la cabine.'
                  : 'Empty hard-shell suitcases slide flat under the stateroom bed frame to keep the cabin clutter-free during the voyage.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Luggage className="w-4 h-4" />
                <span>{isFr ? 'Protocole de livraison des bagages' : 'Luggage Delivery Protocol'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? 'Remise aux porteurs au terminal' : 'Porter Drop-off at Terminal'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Les valises enregistrées étiquetées sont confiées aux porteurs et livrées devant votre cabine en fin de journée.'
                  : 'Checked suitcases are handed to terminal porters with cabin tags and delivered directly outside your stateroom door by evening.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 space-y-2">
            <h4 className="text-xs font-bold text-rose-900 dark:text-rose-300 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <span>{isFr ? 'Règle critique de sécurité maritime : multiprises parasurtenseurs confisquées !' : 'Critical Maritime Safety Rule: Surge Protectors Confiscated!'}</span>
            </h4>
            <p className="text-xs text-rose-950 dark:text-rose-200 leading-relaxed">
              {isFr ? (
                <>
                  Les barres d’alimentation domestiques avec parasurtenseur sont <strong>strictement interdites et confisquées par la sécurité du navire</strong> au contrôle portuaire en raison du réseau électrique marin sans mise à la terre. Apportez plutôt des <strong>adaptateurs multiprises sans parasurtenseur</strong> ou des concentrateurs USB.
                </>
              ) : (
                <>
                  Standard household power strips with surge suppressors are <strong>strictly banned and confiscated by ship security</strong> during terminal screening due to shipboard ungrounded delta electrical systems. Bring <strong>non-surge multi-plug adapters</strong> or USB charging hubs instead.
                </>
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 space-y-2">
            <h4 className="text-xs font-bold text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span>{isFr ? 'Essentiels en bagage de cabine le jour de l’embarquement' : 'Embarkation Day Luggage Essentials'}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-purple-950 dark:text-purple-200 list-disc list-inside">
              {isFr ? (
                <>
                  <li>Gardez toujours passeport, billet d’embarquement, cartes de crédit et médicaments essentiels dans votre sac de jour.</li>
                  <li>Placez maillot de bain, crème solaire et tenue du soir dans votre bagage de cabine, car les valises enregistrées arrivent parfois tard après l’appareillage.</li>
                  <li>La plupart des compagnies autorisent 1 bouteille non ouverte de 750 mL de vin ou de champagne par adulte en cabine.</li>
                </>
              ) : (
                <>
                  <li>Always carry your passport, cruise embarkation ticket, credit cards, and essential medications in your personal day bag.</li>
                  <li>Pack swimsuits, sunscreen, and evening dinner clothes in your carry-on because checked bags may arrive hours after ship departure.</li>
                  <li>Most cruise lines permit guests to bring 1 unopened 750ml bottle of wine or champagne per adult in carry-on baggage.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Car / Road Trip Mode View
  if (isCar) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Car className="w-4 h-4" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Infos coffre du véhicule et alimentation 12 V' : 'Vehicle Cargo & 12V Power Intel'}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs">
                <Crown className="w-2.5 h-2.5 fill-white inline mr-1" /> Silver+
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isFr
                ? 'Agencement du coffre, prises auxiliaires 12 V, capacité d’onduleur et équipement de sécurité routière.'
                : 'Trunk packing layout, 12V auxiliary sockets, inverter capacity, and road trip safety gear stowage.'}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>{isFr ? 'Prises 12 V et USB-PD' : '12V Sockets & USB-PD'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? 'Ports auxiliaires 120 W – 180 W' : '120W-180W Auxiliary Ports'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Les prises 12 V de console et de coffre alimentent des chargeurs auto USB-C PD haute puissance ou des onduleurs d’ordinateur portable 150 W.'
                  : 'Front console and trunk 12V cigarette sockets handle high-wattage USB-C PD car chargers or 150W pure sine wave laptop inverters.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Luggage className="w-4 h-4" />
                <span>{isFr ? 'Centre de gravité du coffre' : 'Trunk Center of Gravity'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? 'Chargement bas et vers l’avant' : 'Low & Forward Loading'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Placez les valises rigides les plus lourdes à plat sur le plancher du coffre contre le dossier arrière pour préserver la tenue de route.'
                  : 'Position the heaviest hard-shell suitcases flat on the trunk floor pressed firmly against the rear seat back to maintain handling stability.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>{isFr ? 'Boîte à gants et trousse d’urgence' : 'Glovebox & Emergency Kit'}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{isFr ? 'Accès immédiat' : 'Instant Accessibility'}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? 'Conservez certificat d’immatriculation, preuve d’assurance, manomètre, lunettes et trousse de premiers soins accessibles sans vider le coffre.'
                  : 'Keep registration, insurance cards, tire gauge, sunglasses, and the first aid kit accessible without unpacking trunk cargo.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{isFr ? 'Conseils d’optimisation pour la route' : 'Road Trip Optimization Tips'}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200 list-disc list-inside">
              {isFr ? (
                <>
                  <li>Gardez une glacière isotherme et un panier de collations au plancher arrière pour un accès facile sur l’autoroute.</li>
                  <li>Rangez gonfleur de pneus, câbles de démarrage et fusées éclairantes en bordure du coffre afin qu’ils restent accessibles même coffre plein.</li>
                  <li>Aucun supplément de poids — optimisez le coffre avec des sacs polochons souples qui épousent les recoins du véhicule.</li>
                </>
              ) : (
                <>
                  <li>Keep an insulated cooler and snack basket on the rear floorboard for easy passenger access during highway cruising.</li>
                  <li>Stow emergency tire inflator, jumper cables, and roadside flares on the trunk perimeter so they remain accessible when luggage is fully packed.</li>
                  <li>Zero baggage weight surcharges—maximize trunk space with soft-sided duffel bags that compress to fit vehicle contour spaces.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Flight Mode View (Default with Aircraft Database)
  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-5">
      {/* Screen Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isFr ? 'Infos cabine, coffres et prises d’avion' : 'Aircraft & Cabin Power Intel'}
            </h1>
            <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs">
              <Crown className="w-2.5 h-2.5 fill-white inline mr-1" /> Silver+
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isFr
              ? 'Dimensions des coffres supérieurs, avis de mise en soute à la porte, prises au siège et dégagement sous le siège pour votre appareil.'
              : 'Overhead bin sizing, gate-check risk notices, in-seat plug specs, and under-seat clearances for your aircraft.'}
          </p>
        </div>

        {/* Saved feedback */}
        {savedConfirmation && (
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>{isFr ? `Enregistré dans ${trip.name} !` : `Saved to ${trip.name}!`}</span>
          </span>
        )}
      </div>

      {/* Aircraft Selector Cards */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
          {isFr ? 'Sélectionner ou rechercher un modèle d’avion' : 'Select or Search Aircraft Model'}
        </label>
        
        {/* Search Input */}
        <form onSubmit={handleCustomSearch} className="relative">
          <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              isFr
                ? 'Rechercher par modèle ou code (ex. : 737 MAX, A321neo, E175, CRJ-900, 787)...'
                : 'Search by model or code (e.g. 737 MAX, A321neo, E175, CRJ-900, 787)...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-24 text-xs rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-hidden focus:border-purple-500 transition-colors"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 px-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
          >
            {isFr ? 'Trouver' : 'Find'}
          </button>
        </form>

        {/* Quick Popular Aircraft Carousel */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {AIRCRAFT_DATABASE.map((ac) => {
            const isSelected = selectedAircraft.id === ac.id;
            return (
              <button
                key={ac.id}
                type="button"
                onClick={() => handleSelectAircraft(ac)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-2 cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-purple-600 border-purple-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-purple-100 dark:border-purple-950/60 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40'
                }`}
              >
                <Plane className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-purple-500'}`} />
                <span>{ac.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}>
                  {ac.manufacturer}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Aircraft Intel Overview */}
      <div className="rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-purple-50 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                {displayAircraft.manufacturer} · {getAircraftCategoryFr(displayAircraft.category, lang)}
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
              {displayAircraft.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isFr ? 'Codes de modèles courants :' : 'Common model codes:'}{' '}
              <strong className="text-slate-700 dark:text-slate-300">{displayAircraft.aliases.slice(0, 5).join(', ')}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center">
            {getRiskBadge(displayAircraft.overheadBins.gateCheckRisk)}
          </div>
        </div>

        {/* Section 0: Typical Seat Dimensions & Cabin Configuration */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-purple-600" />
              <span>{isFr ? 'Dimensions typiques des sièges par cabine' : 'Typical Seat Dimensions by Cabin Class'}</span>
            </h3>
            <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-lg border border-amber-200 dark:border-amber-800/60">
              {isFr ? CABIN_SEAT_DISCLAIMER.fr : CABIN_SEAT_DISCLAIMER.en}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1">
              <span className="font-bold text-slate-900 dark:text-white block">{isFr ? 'Économie' : 'Economy'}</span>
              <p className="text-slate-600 dark:text-slate-300">{isFr ? 'Espacement :' : 'Pitch:'} <strong>{displayAircraft.seatSpecs.economyPitch}</strong></p>
              <p className="text-slate-600 dark:text-slate-300">{isFr ? 'Largeur :' : 'Width:'} <strong>{displayAircraft.seatSpecs.economyWidth}</strong></p>
            </div>
            {displayAircraft.seatSpecs.premiumEconomyPitch && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1">
                <span className="font-bold text-slate-900 dark:text-white block">{isFr ? 'Économie Privilège' : 'Premium Economy'}</span>
                <p className="text-slate-600 dark:text-slate-300">{isFr ? 'Espacement :' : 'Pitch:'} <strong>{displayAircraft.seatSpecs.premiumEconomyPitch}</strong></p>
                <p className="text-slate-600 dark:text-slate-300">{isFr ? 'Largeur :' : 'Width:'} <strong>{displayAircraft.seatSpecs.premiumEconomyWidth}</strong></p>
              </div>
            )}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1">
              <span className="font-bold text-slate-900 dark:text-white block">{isFr ? 'Affaires / Première' : 'Business / First'}</span>
              <p className="text-slate-600 dark:text-slate-300">{isFr ? 'Espacement / lit :' : 'Pitch / bed:'} <strong>{displayAircraft.seatSpecs.businessFirstPitch}</strong></p>
              <p className="text-slate-600 dark:text-slate-300">{isFr ? 'Largeur :' : 'Width:'} <strong>{displayAircraft.seatSpecs.businessFirstWidth}</strong></p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            <strong>{isFr ? 'Ce qui varie selon la compagnie :' : 'What varies by airline:'}</strong> {displayAircraft.seatSpecs.variesByAirline}
          </p>
        </div>

        {/* Section 1: In-Seat Power & Plugs Telemetry */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>{isFr ? 'Spécifications électriques au siège' : 'In-Seat Electrical Power Specs'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Economy Outlets */}
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {isFr ? 'Prises en classe économique' : 'Economy Class Power'}
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                {displayAircraft.inSeatPower.economy}
              </p>
            </div>

            {/* USB Charging */}
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {isFr ? 'Ports de recharge USB' : 'USB Charging Ports'}
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                {displayAircraft.inSeatPower.usbPorts}
              </p>
            </div>

            {/* Socket Type & Max Wattage */}
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {isFr ? 'Compatibilité des prises et puissance' : 'Socket Compatibility & Wattage'}
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                {displayAircraft.inSeatPower.socketCompatibility} ({displayAircraft.inSeatPower.maxWattage})
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Overhead Bin Geometry & Rollaboard Fit */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Luggage className="w-4 h-4 text-purple-600" />
              <span>{isFr ? 'Configuration des coffres supérieurs' : 'Overhead Bin Fit Architecture'}</span>
            </h3>
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
              {displayAircraft.overheadBins.fitRollaboard === 'YES_WHEELS_FIRST'
                ? (isFr ? 'Valise 22 po : roulettes en premier' : 'Fits 22" Roller Wheels-First')
                : displayAircraft.overheadBins.fitRollaboard === 'YES_SIDEWAYS'
                ? (isFr ? 'Valise 22 po : de côté' : 'Fits 22" Roller Sideways')
                : (isFr ? 'Mise en soute obligatoire à la porte' : 'Valet Gate Check Mandatory')}
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {displayAircraft.overheadBins.fitDescription}
          </p>

          <div className="bg-slate-50 dark:bg-slate-800/80 rounded-xl p-3 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
            <Info className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {displayAircraft.overheadBins.riskSummary}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {displayAircraft.overheadBins.valetTagGuidance}
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Under-Seat Footwell Clearances */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Maximize2 className="w-4 h-4 text-blue-500" />
            <span>{isFr ? 'Rangement sous le siège (gabarit article personnel et jambes)' : 'Under-Seat Storage (Personal Item Sizer & Legroom)'}</span>
          </h3>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isFr ? 'Dimensions utiles sous le siège :' : 'Usable under-seat dimensions:'}{' '}
            <strong className="text-slate-800 dark:text-slate-200">{displayAircraft.underSeatClearance.dimensions}</strong>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
              <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px]">
                {isFr ? 'Siège fenêtre' : 'Window Seat'}
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {displayAircraft.underSeatClearance.windowSeatNote}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
              <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px]">
                {isFr ? 'Siège central' : 'Middle Seat'}
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {displayAircraft.underSeatClearance.middleSeatNote}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
              <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px]">
                {isFr ? 'Siège couloir' : 'Aisle Seat'}
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {displayAircraft.underSeatClearance.aisleSeatNote}
              </p>
            </div>
          </div>
        </div>

        {/* Section 4: Frequent Flyer Tips */}
        {displayAircraft.frequentFlyerTips.length > 0 && (
          <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{isFr ? 'Astuces de voyageurs fréquents pour cet appareil' : 'Frequent Flyer Insider Tips for this Aircraft'}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200 list-disc list-inside">
              {displayAircraft.frequentFlyerTips.map((tip, idx) => (
                <li key={idx} className="leading-relaxed">
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>{isFr ? CABIN_INTEL_VERIFIED_STAMP.fr : CABIN_INTEL_VERIFIED_STAMP.en}</span>
          <span>{isFr ? CABIN_SEAT_DISCLAIMER.fr : CABIN_SEAT_DISCLAIMER.en}</span>
        </div>
      </div>
    </div>
  );
};
