import React, { useEffect, useState } from 'react';
import { usePacking } from '../context/PackingContext';
import { Trip } from '../types/travel';
import { DefaultSuggestions } from '../data/suggestions';
import { computeBagWeightStatus, computeTripWeightStatus, getCarrierCarryOnPolicy } from '../utils/bagWeightAnalysis';
import { scanItemForLiquids, inferDepartureLiquidRegion } from '../utils/liquidScanner';
import { PrintPackingListModal } from './PrintPackingListModal';
import { airlineLimits } from '../data/allowances';
import { markValueMomentReached } from '../utils/valueMoment';
import { useLanguage } from '../i18n/LanguageContext';
import { getBagTypeLabelFr, getModeLabelFr } from '../i18n/appFr';
import { getAirlineFareFamilies } from '../data/airlineFareFamilies';
import { deriveRouteRegionFromTrip, getRouteRegionShortLabel } from '../data/routeRegions';
import { localizeFareFamily } from '../i18n/airlinesFr';
import { getLiquidsPassLabel } from '../constants/uiLabels';
import { 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle,
  Copy, 
  Printer, 
  Check, 
  PlaneTakeoff, 
  Train,
  Car,
  Ship,
  Bus,
  Scale, 
  Briefcase,
  Plus,
  Users,
  User,
  Droplets,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface GateReadyChecklistScreenProps {
  trip: Trip;
}

const DEFAULT_GATE_CHECKLIST_FR: Record<string, string> = {
  'Valid Government Photo ID or Passport ready for all travelers': 'Pièce d’identité officielle avec photo ou passeport valide prêt pour tous les voyageurs',
  'Boarding pass / reservation ticket saved offline': 'Carte d’embarquement / billet de réservation sauvegardé hors ligne',
  'Power banks & spare lithium batteries in Carry-On': 'Batteries externes et piles au lithium de rechange en bagage de cabine',
  'Luggage liquids under 3.4oz (100ml) in 1 quart bag': 'Liquides de cabine ≤ 3,4 oz liq. (100 mL) dans 1 sac refermable de 1 L / 1 pinte',
  'Kids / Family formula and medications declared at security': 'Préparation pour nourrissons et médicaments déclarés séparément au contrôle',
  'Valid Government Photo ID or Rail Ticket ready for all travelers': 'Pièce d’identité officielle avec photo ou billet de train prêt pour chaque voyageur',
  'Train e-ticket / confirmation barcode saved offline': 'Billet électronique / code-barres enregistré hors ligne',
  'Luggage tagged with owner name and destination station': 'Bagages étiquetés avec votre nom et la gare de destination',
  'Valuables & laptop chargers packed in personal bag': 'Objets de valeur et chargeurs d’ordinateur dans le sac personnel',
  'Travel pillow, water bottle, and snacks easily accessible': 'Oreiller de voyage, bouteille d’eau et collations à portée de main',
  'Valid Government Photo ID & Bus Ticket QR code ready': 'Pièce d’identité officielle avec photo et code QR du billet d’autobus prêts',
  'Bus transfer schedule and terminal address saved offline': 'Horaire de correspondance et adresse du terminus sauvegardés hors ligne',
  'Luggage tagged for undercarriage bus cargo hold': 'Bagages étiquetés pour la soute de l’autocar',
  'Medications, headphones, and power bank in personal carry bag': 'Médicaments, écouteurs et batterie externe dans le sac à main en cabine',
  'Reusable water bottle and travel blanket packed': 'Gourde réutilisable et couverture de voyage emballées',
  'Valid Passport, cruise embarkation pass & embarkation docs ready': 'Passeport valide, carte d’embarquement et documents de croisière prêts',
  'Ship luggage tags printed and stapled to checked bags': 'Étiquettes du navire imprimées et agrafées aux bagages enregistrés',
  'Carry-on bag packed with Day 1 swimsuits & change of clothes': 'Sac à main préparé avec maillots et tenue de rechange pour le Jour 1',
  'All prescriptions, jewelry, and travel insurance docs in carry-on': 'Ordonnances, bijoux et assurance voyage dans le sac à main',
  'Port arrival appointment time confirmed offline': 'Heure d’arrivée au port confirmée hors ligne',
  "Valid Driver's License, vehicle registration & auto insurance ready": 'Permis de conduire valide, certificat d’immatriculation et assurance auto prêts',
  'Offline GPS maps downloaded for cellular dead zones': 'Cartes GPS hors ligne téléchargées pour les zones sans réseau',
  'Emergency roadside kit, tire pressure gauge & jumper cables verified': 'Trousse d’urgence routière, manomètre et câbles de démarrage vérifiés',
  'Road trip snacks, hydration cooler & trash bags within reach': 'Collations, glacière et sacs à déchets à portée de main',
  'First-aid kit, flashlight, and sunglasses packed in center console': 'Trousse de premiers soins, lampe de poche et lunettes soleil dans la console'
};

function localizeGateCheckText(rawText: string, isFr: boolean): string {
  if (!isFr) return rawText;
  return DEFAULT_GATE_CHECKLIST_FR[rawText] || rawText;
}

export const GateReadyChecklistScreen: React.FC<GateReadyChecklistScreenProps> = ({ trip }) => {
  const { lang, isFr } = useLanguage();
  const { weightUnit, toggleGateCheckItem, toggleItemPacked } = usePacking();
  const [copied, setCopied] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [expandedBagIds, setExpandedBagIds] = useState<Record<string, boolean>>(() => 
    Object.fromEntries(trip.bags.map(b => [b.id, true]))
  );

  useEffect(() => {
    markValueMomentReached('READINESS_VIEWED');
  }, []);

  const toggleBagExpanded = (bagId: string) => {
    setExpandedBagIds(prev => ({
      ...prev,
      [bagId]: !prev[bagId]
    }));
  };

  // Packing statistics
  const totalItemsCount = trip.bags.reduce((sum, b) => sum + b.items.length, 0);
  const packedItemsCount = trip.bags.reduce(
    (sum, b) => sum + b.items.filter((i) => i.isPacked).length,
    0
  );
  const packingPct = totalItemsCount > 0 ? Math.round((packedItemsCount / totalItemsCount) * 100) : 0;

  // Gate check items
  const gateChecks = trip.gateChecklist || [];
  const completedGateChecks = gateChecks.filter((g) => g.completed).length;
  const gatePct = gateChecks.length > 0 ? Math.round((completedGateChecks / gateChecks.length) * 100) : 0;

  // Overall readiness score
  const overallReadyPct = Math.round((packingPct * 0.6) + (gatePct * 0.4));
  const isGateReady = overallReadyPct >= 95;

  // Single Source of Truth Trip Weight Status & Carrier Limits
  const tripWeightSummary = computeTripWeightStatus(trip, weightUnit, lang);

  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : 'lbs';
  const displayTotalWeight = tripWeightSummary.displayTotalTripWeight;

  const familyMembers = trip.familyMembers && trip.familyMembers.length > 0
    ? trip.familyMembers
    : [isFr ? 'Voyageurs' : 'Travelers'];

  // Mode awareness
  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');
  const isTrain = trip.travelType === 'TRAIN';
  const isCar = trip.travelType === 'CAR';
  const isCruise = trip.travelType === 'CRUISE';
  const isBus = trip.travelType === 'BUS';

  const WatermarkIcon = isTrain ? Train : isBus ? Bus : isCruise ? Ship : isCar ? Car : PlaneTakeoff;
  const statusHeadline = isFr
    ? isGateReady
      ? isTrain
        ? 'Vous êtes prêt pour le départ ! 🚆'
        : isBus
          ? 'Vous êtes prêt pour le départ ! 🚌'
          : isCruise
            ? 'Vous êtes prêt pour l’embarquement ! 🚢'
            : isCar
              ? 'Vous êtes prêt pour la route ! 🚗'
              : 'Vous êtes prêt pour l’embarquement ! ✈️'
      : isTrain
        ? 'Préparation au départ en train'
        : isBus
          ? 'Préparation au départ en autocar'
          : isCruise
            ? 'Préparation à l’embarquement en croisière'
            : isCar
              ? 'Préparation au départ en voiture'
              : 'Préparation à l’embarquement'
    : isGateReady
      ? (isTrain ? 'You Are Departure Ready! 🚆' : isBus ? 'You Are Departure Ready! 🚌' : isCruise ? 'You Are Embarkation Ready! 🚢' : isCar ? 'You Are Road Trip Ready! 🚗' : 'You Are Gate Ready! ✈️')
      : (isTrain ? 'Preparing for Train Departure' : isBus ? 'Preparing for Bus Departure' : isCruise ? 'Preparing for Cruise Embarkation' : isCar ? 'Preparing for Road Departure' : 'Preparing for Gate Departure');

  const checkpointsLabel = isFr
    ? (isFlight ? 'Points de contrôle' : isCruise ? 'Points d’embarquement' : 'Points de départ')
    : (isFlight ? 'Gate Checkpoints' : isCruise ? 'Embarkation Checkpoints' : 'Departure Checkpoints');
  const verificationSectionTitle = isFr
    ? (isTrain ? 'Vérifications du jour du départ en train' : isBus ? 'Vérifications du jour du départ en autocar' : isCruise ? 'Vérifications d’embarquement et de sûreté portuaire' : isCar ? 'Vérifications de sécurité routière et de départ' : 'Vérifications de sûreté et du jour du départ')
    : (isTrain ? 'Train Day Travel & Boarding Verification' : isBus ? 'Bus Day Travel & Boarding Verification' : isCruise ? 'Embarkation & Port Security Verification' : isCar ? 'Road Trip Safety & Departure Verification' : 'Gate Day Security & Departure Verification');
  const verificationSectionSubtitle = isFr
    ? (isTrain ? 'Étapes essentielles en gare pour un trajet ferroviaire sans tracas' : isBus ? 'Étapes essentielles au terminus et à l’embarquement' : isCruise ? 'Mesures essentielles au terminal portuaire, en cabine et aux douanes' : isCar ? 'Mesures essentielles de sécurité routière, cartes hors ligne et trousse d’urgence' : 'Mesures essentielles avant l’embarquement exigées par l’ACSTA, la TSA et les transporteurs')
    : (isTrain ? 'Essential station & boarding safeguards for a smooth rail journey' : isBus ? 'Essential terminal & departure safeguards for your bus route' : isCruise ? 'Essential port embarkation, stateroom & customs safeguards' : isCar ? 'Essential vehicle safety, offline maps & emergency prep safeguards' : 'Essential pre-boarding safeguards required by TSA, carriers & border agents');

  const handleCopySummary = () => {
    let summary = isFr
      ? `${isFlight ? '✈️ PRÊT POUR L’EMBARQUEMENT' : 'PRÊT POUR LE DÉPART'} — RÉSUMÉ : ${trip.name}\n`
      : `${isFlight ? '✈️ GATE READY' : 'DEPARTURE READY'} PACKING SUMMARY: ${trip.name}\n`;
    const flightRouteRegion = isFlight
      ? deriveRouteRegionFromTrip(trip.originCity, trip.destinationCity, trip.destinationCountry)
      : undefined;
    const matchedFare =
      isFlight && trip.companyName && trip.fareFamily
        ? getAirlineFareFamilies(trip.companyName, flightRouteRegion).find((f) => f.id === trip.fareFamily)
        : undefined;
    const tierLabel = matchedFare
      ? `${localizeFareFamily(matchedFare, trip.companyName || '', lang).name}${flightRouteRegion ? ` · ${getRouteRegionShortLabel(flightRouteRegion, lang)}` : ''}`
      : trip.seatClassOrCarSize || 'Standard';
    summary += isFr
      ? `Transporteur : ${trip.companyName || trip.travelType} (${tierLabel})\n`
      : `Carrier: ${trip.companyName || trip.travelType} (${tierLabel})\n`;
    summary += `${isFr ? 'Voyageurs :' : 'Travelers:'} ${familyMembers.join(', ')}\n`;
    summary += `${isFr ? 'Poids total :' : 'Total Weight:'} ${displayTotalWeight}\n`;
    summary += isFr
      ? `Emballés : ${packedItemsCount}/${totalItemsCount} (${packingPct} %)\n\n`
      : `Packed: ${packedItemsCount}/${totalItemsCount} ${totalItemsCount === 1 ? 'item' : 'items'} (${packingPct}%)\n\n`;

    trip.bags.forEach((bag) => {
      const bagWeightStr = computeBagWeightStatus(bag, weightUnit, trip.companyName, trip.travelType, lang).displayTotalWeight;
      const shellStr = isFr ? (bag.material === 'FABRIC' ? 'Tissu souple' : 'Coque rigide') : (bag.material === 'FABRIC' ? 'Fabric' : 'Hard Shell');
      const typeLabel = isFr ? getBagTypeLabelFr(bag.type, trip.travelType) : bag.type;

      summary += isFr
        ? `📦 ${bag.label} (${typeLabel} - ${shellStr}) - Propriétaire : ${bag.assignedTo || 'Famille'} - Est. : ${bagWeightStr}\n`
        : `📦 ${bag.label} (${bag.type} - ${shellStr}) - Owner: ${bag.assignedTo || 'Family'} - Est: ${bagWeightStr}\n`;
      bag.items.forEach((item) => {
        const mark = item.isPacked ? '[x]' : '[ ]';
        const forWhom = item.packedFor ? ` [${isFr ? 'Pour :' : 'For:'} ${item.packedFor}]` : '';
        summary += `   ${mark} ${item.name} (x${item.quantity})${forWhom}${item.location ? ` - ${isFr ? 'Dans :' : 'In:'} ${item.location}` : ''}\n`;
      });
      summary += '\n';
    });

    summary += isFr
      ? `✅ Points de contrôle (${isFlight ? 'embarquement' : 'départ'}) :\n`
      : `✅ ${isFlight ? 'Gate' : 'Departure'} Verification Checkpoints:\n`;
    gateChecks.forEach((gc) => {
      summary += `   ${gc.completed ? '[x]' : '[ ]'} ${localizeGateCheckText(gc.text, isFr)}\n`;
    });

    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    setShowPrintModal(true);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6 pb-24">
      {/* Gate Readiness Scorecard (Purple Theme) */}
      <div className="rounded-3xl bg-gradient-to-br from-purple-950 via-purple-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl border border-purple-500/20 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-10 pointer-events-none flex items-center justify-end pr-8">
          <WatermarkIcon className="w-64 h-64 text-white" />
        </div>

        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-purple-300">
                {isFr ? 'État de préparation au départ' : 'Departure Readiness Status'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                {statusHeadline}
              </h2>
              <p className="text-xs sm:text-sm text-purple-200 mt-1 max-w-md">
                {trip.name} · {trip.companyName || (isFr ? getModeLabelFr(trip.travelType) : trip.travelType)} · {trip.bags.length} {isFr ? (trip.bags.length === 1 ? 'bagage suivi' : 'bagages suivis') : (trip.bags.length === 1 ? 'bag tracked' : 'bags tracked')}
              </p>
              {familyMembers.length > 1 && (
                <div className="flex items-center gap-1.5 text-xs text-purple-300 mt-2">
                  <Users className="w-3.5 h-3.5" />
                  <span>{isFr ? 'Voyageurs :' : 'Travelers:'} {familyMembers.join(' · ')}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center justify-center w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                <span className="text-2xl font-black text-white tabular-nums">
                  {overallReadyPct}%
                </span>
                <span className="text-[10px] text-purple-300 font-medium">{isFr ? 'Prêt' : 'Ready'}</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <p className="text-[11px] text-purple-200 font-medium">{isFr ? 'Progression d’emballage' : 'Packed Progress'}</p>
              <p className="text-base font-bold text-white mt-0.5 tabular-nums">
                {packedItemsCount} / {totalItemsCount}
              </p>
              <p className="text-[10px] text-purple-300 mt-0.5">{isFr ? `${packingPct} % emballés` : `${packingPct}% packed`}</p>
            </div>

            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <p className="text-[11px] text-purple-200 font-medium">{isFr ? 'Poids total des bagages' : 'Total Luggage Weight'}</p>
              <p className="text-base font-bold text-white mt-0.5 tabular-nums">
                {displayTotalWeight}
              </p>
              <p className="text-[10px] text-purple-300 mt-0.5">
                {isFr
                  ? `${trip.bags.length} ${trip.bags.length === 1 ? 'bagage combiné' : 'bagages combinés'}`
                  : `${trip.bags.length} ${trip.bags.length === 1 ? 'bag' : 'bags'} combined`}
              </p>
            </div>

            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <p className="text-[11px] text-purple-200 font-medium">{checkpointsLabel}</p>
              <p className="text-base font-bold text-white mt-0.5 tabular-nums">
                {completedGateChecks} / {gateChecks.length}
              </p>
              <p className="text-[10px] text-purple-300 mt-0.5">{isFr ? `${gatePct} % vérifiés` : `${gatePct}% verified`}</p>
            </div>

            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <p className="text-[11px] text-purple-200 font-medium">
                {isFr ? (isCar ? 'Poids du véhicule' : 'Limites du transporteur') : (isCar ? 'Vehicle Weight Status' : 'Carrier Limit Status')}
              </p>
              <p className={`text-base font-bold mt-0.5 ${
                tripWeightSummary.hasOverweightBag
                  ? 'text-rose-400'
                  : tripWeightSummary.hasNearLimitBag
                  ? 'text-amber-300'
                  : 'text-emerald-400'
              }`}>
                {tripWeightSummary.hasOverweightBag
                  ? (isFr ? `Surpoids (${tripWeightSummary.overweightBags.length})` : `Overweight (${tripWeightSummary.overweightBags.length})`)
                  : tripWeightSummary.hasNearLimitBag
                  ? (isFr ? `Près de la limite (${tripWeightSummary.nearLimitBags.length})` : `Near Limit (${tripWeightSummary.nearLimitBags.length})`)
                  : (isFr ? 'Dans les limites' : 'Within Limits')}
              </p>
              <p className="text-[10px] text-purple-200 mt-0.5">
                {tripWeightSummary.hasOverweightBag
                  ? (isCar
                      ? (isFr ? 'Dépasse le seuil recommandé pour les bagages' : 'Exceeds recommended luggage threshold')
                      : (isFr ? 'Dépasse la limite de bagages du transporteur' : 'Exceeds carrier luggage limit'))
                  : tripWeightSummary.hasNearLimitBag
                  ? (isFr ? 'Approche du seuil maximal' : 'Approaching threshold')
                  : (isFr ? 'Aucun avis de surpoids' : 'No overweight flags')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Gate Day Verification Checklist */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-950/60 p-5 shadow-xs transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-purple-50 dark:border-purple-950/60">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {verificationSectionTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {verificationSectionSubtitle}
            </p>
          </div>
          <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
            {completedGateChecks}/{gateChecks.length} {isFr ? 'terminés' : 'Done'}
          </span>
        </div>

        <div className="divide-y divide-purple-50 dark:divide-slate-800 mt-2">
          {gateChecks.map((gc) => (
            <div
              key={gc.id}
              onClick={() => toggleGateCheckItem(trip.id, gc.id)}
              className="py-3 flex items-start gap-3 cursor-pointer hover:bg-purple-50/50 dark:hover:bg-purple-950/20 px-2 rounded-xl transition-colors"
            >
              <button
                className="mt-0.5 min-w-[24px] min-h-[24px] flex items-center justify-center shrink-0 cursor-pointer"
                aria-label={isFr ? 'Basculer le point de vérification' : 'Toggle gate check'}
              >
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                    gc.completed
                      ? 'bg-purple-600 border-purple-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 hover:border-purple-500 bg-white dark:bg-slate-800'
                  }`}
                >
                  {gc.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </button>

              <div className="min-w-0 flex-1">
                <p
                  className={`text-xs sm:text-sm font-medium transition-colors ${
                    gc.completed
                      ? 'line-through text-slate-400 dark:text-slate-500'
                      : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {localizeGateCheckText(gc.text, isFr)}
                </p>
                {gc.required && (
                  <span className="inline-block text-[10px] font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                    {isFr ? 'Exigence critique' : 'Critical Requirement'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bag-by-Bag Weight & Traveler Breakdown Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-950/60 p-5 shadow-xs transition-colors">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
          {isFr ? 'Répartition du poids et de la charge des bagages' : 'Baggage Weight & Load Distribution'}
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          {isFr ? 'Poids estimé par bagage et attribution par voyageur' : 'Estimated individual bag weights and traveler attributions'}
        </p>

        {tripWeightSummary.combinedCabinStatus && (
          <div className="mb-3 rounded-xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/70 dark:bg-indigo-950/40 px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap text-xs">
            <span className="font-bold text-indigo-900 dark:text-indigo-200">
              {isFr
                ? `Pool cabine combiné (${tripWeightSummary.combinedCabinStatus.policy.airlineLabel} — cabine + article personnel)`
                : `Combined Cabin Pool (${tripWeightSummary.combinedCabinStatus.policy.airlineLabel} — Carry-On + Personal Item)`}
            </span>
            <span className={`font-black tabular-nums ${tripWeightSummary.combinedCabinStatus.isOverweight ? 'text-rose-600 dark:text-rose-400' : 'text-indigo-800 dark:text-indigo-200'}`}>
              {tripWeightSummary.combinedCabinStatus.displayTotalWeight} / {tripWeightSummary.combinedCabinStatus.displayLimit}
            </span>
          </div>
        )}

        <div className="space-y-3">
          {trip.bags.map((bag) => {
            const weightStatus = computeBagWeightStatus(bag, weightUnit, trip.companyName, trip.travelType, lang);
            const displayBagWeight = weightStatus.displayTotalWeight;
            const hasNoWeightLimit = weightStatus.hasNoWeightLimit;
            const displayLimit = weightStatus.displayLimit;
            const pct = weightStatus.pct;
            const isBagOverweight = weightStatus.isOverweight;

            const liquidRegion = inferDepartureLiquidRegion(trip.originCity);
            const nonCompliantCount = isFlight && bag.type !== 'CHECKED'
              ? bag.items.filter((it) => scanItemForLiquids(it.name, bag.type, liquidRegion, lang).status === 'NON_COMPLIANT').length
              : 0;

            return (
              <div
                key={bag.id}
                className="rounded-xl border border-purple-100 dark:border-purple-950/60 bg-purple-50/30 dark:bg-slate-800/40 p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Briefcase className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-xs font-bold text-purple-950 dark:text-purple-200">
                      {bag.label}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      ({isFr ? getBagTypeLabelFr(bag.type, trip.travelType) : bag.type})
                    </span>
                    {bag.assignedTo && (
                      <span className="text-[10px] font-semibold bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full">
                        {isFr ? 'Attribué à :' : 'Assigned to:'} {bag.assignedTo}
                      </span>
                    )}
                    {nonCompliantCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-900">
                        <AlertTriangle className="w-3 h-3" />
                        <span>{nonCompliantCount} {isFr ? (nonCompliantCount === 1 ? 'liquide' : 'liquides') : (nonCompliantCount === 1 ? 'liquid' : 'liquids')} &gt;100 ml</span>
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    {hasNoWeightLimit ? (
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {displayBagWeight}{' '}
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          {isFr ? (isFlight ? '(Aucune limite aérienne)' : '(Aucune limite de poids)') : (isFlight ? '(No airline limit)' : '(No weight limit)')}
                        </span>
                      </span>
                    ) : (
                      <>
                        <span
                          className={`text-xs font-bold tabular-nums ${
                            isBagOverweight ? 'text-rose-500' : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {displayBagWeight}
                        </span>
                        <span className="text-[10px] text-slate-400 ml-1">
                          / {displayLimit}{' '}
                          {weightStatus.isCombinedCabinCap
                            ? (isFr ? 'pool cabine combiné (cabine + personnel)' : 'combined cabin pool (Carry-On + Personal Item)')
                            : (isFr ? 'max' : 'cap')}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="w-full bg-purple-100/70 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isBagOverweight ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-purple-600'
                    }`}
                    style={{ width: `${hasNoWeightLimit ? 25 : Math.min(pct, 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 mt-2 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleBagExpanded(bag.id)}
                    className="text-purple-700 dark:text-purple-300 font-bold text-xs flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    {(() => {
                      const packedCount = bag.items.filter((i) => i.isPacked).length;
                      const totalCount = bag.items.length;
                      return (
                        <span>
                          {isFr
                            ? `${packedCount} sur ${totalCount} ${totalCount === 1 ? 'article emballé' : 'articles emballés'} dans ce bagage`
                            : `${packedCount} of ${totalCount} ${totalCount === 1 ? 'item' : 'items'} packed in this bag`}
                        </span>
                      );
                    })()}
                    {expandedBagIds[bag.id] ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <span className="text-[11px] font-bold text-slate-400">
                    {hasNoWeightLimit
                      ? (isFr ? 'Aucune limite de poids' : 'No weight limit')
                      : (isFr ? `${pct} % de la limite` : `${pct}% of limit`)}
                  </span>
                </div>

                {/* Itemized List of Packed Items in this Bag */}
                {expandedBagIds[bag.id] && (
                  <div className="mt-3 pt-3 border-t border-purple-100 dark:border-purple-900/40 space-y-1.5">
                    {bag.items.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-1">
                        {isFr ? 'Aucun article ajouté à ce bagage pour le moment.' : 'No items added to this bag yet.'}
                      </p>
                    ) : (
                      <div className="space-y-1">
                        {bag.items.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => toggleItemPacked(trip.id, bag.id, item.id)}
                            className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 p-2 rounded-xl text-xs transition-colors cursor-pointer ${
                              item.isPacked 
                                ? 'bg-emerald-50/60 dark:bg-emerald-950/20 text-slate-700 dark:text-slate-300' 
                                : 'bg-white/80 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 hover:bg-purple-50/80 dark:hover:bg-purple-950/30'
                            }`}
                          >
                            <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1 basis-[200px]">
                              <div className={`mt-0.5 sm:mt-0 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                                item.isPacked 
                                  ? 'bg-emerald-600 border-emerald-600 text-white' 
                                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                              }`}>
                                {item.isPacked && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                <span className={`font-semibold break-words leading-snug ${item.isPacked ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                                  {item.name}
                                </span>
                                {item.quantity > 1 && (
                                  <span className="text-[10px] font-black text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-950 px-1.5 py-0.2 rounded">
                                    x{item.quantity}
                                  </span>
                                )}
                                {isFlight && (() => {
                                  const lq = scanItemForLiquids(item.name, bag.type, liquidRegion, lang);
                                  if (!lq.isLiquid) return null;
                                  if (lq.status === 'NON_COMPLIANT') {
                                    return (
                                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-900 inline-flex items-center gap-1 max-w-full leading-tight" title={lq.alertMessage}>
                                        <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                                        <span>{lq.badgeLabel || (isFr ? 'Dépasse 100 ml — bagages enregistrés seulement' : 'Exceeds 100 mL — checked bags only')}</span>
                                      </span>
                                    );
                                  }
                                  if (lq.status === 'COMPLIANT') {
                                    return (
                                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                        <Check className="w-2.5 h-2.5 stroke-[3] shrink-0" />
                                        <span>{lq.badgeLabel || getLiquidsPassLabel(isFr)}</span>
                                      </span>
                                    );
                                  }
                                  if (lq.status === 'CHECKED_PERMITTED') {
                                    return (
                                      <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                        <Droplets className="w-2.5 h-2.5 shrink-0" />
                                        <span>{isFr ? 'Liquide enregistré' : 'Checked Liquid'}</span>
                                      </span>
                                    );
                                  }
                                  return (
                                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                      <Droplets className="w-2.5 h-2.5 shrink-0" />
                                      <span>{lq.badgeLabel || (isFr ? '≤ 100 ml / 3,4 oz liq.' : '≤100 mL / 3.4 fl oz')}</span>
                                    </span>
                                  );
                                })()}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 text-[11px]">
                              {item.location && (
                                <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-md bg-purple-100/70 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-medium text-[10px]">
                                  {item.location}
                                </span>
                              )}
                              {item.packedFor && item.packedFor !== bag.assignedTo && (
                                <span className="text-[10px] font-bold text-slate-500">
                                  {isFr ? 'Pour :' : 'For:'} {item.packedFor}
                                </span>
                              )}
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                item.isPacked 
                                  ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300' 
                                  : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                              }`}>
                                {item.isPacked ? (isFr ? 'Emballé' : 'Packed') : (isFr ? 'À emballer' : 'To Pack')}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Share / Export Packing Summary */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-950/60 p-5 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white">
            {isFr ? 'Partager ou exporter le manifeste de bagages' : 'Share or Export Packing Manifest'}
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {isFr
              ? 'Imprimez une copie papier complète ou enregistrez un PDF avec chaque bagage, la liste détaillée et les franchises de poids.'
              : 'Print a complete hardcopy or save PDF with every bag, itemized packing list, and weight allowances.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopySummary}
            className="flex-1 sm:flex-initial h-9 px-4 rounded-xl border border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-950 text-purple-900 dark:text-purple-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">{isFr ? 'Copié !' : 'Copied!'}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{isFr ? 'Copier le résumé' : 'Copy Summary'}</span>
              </>
            )}
          </button>

          <button
            onClick={handlePrint}
            className="flex-1 sm:flex-initial h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm shadow-purple-600/20"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{isFr ? 'Imprimer le manifeste' : 'Print Manifest'}</span>
          </button>
        </div>
      </div>

      {/* Full Print Packing List & Baggage Manifest Modal */}
      <PrintPackingListModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        trip={trip}
      />
    </div>
  );
};
