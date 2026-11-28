import { Bag, Trip, getBagEmptyWeightLbs } from '../types/travel';
import { DefaultSuggestions } from '../data/suggestions';
import { airlineLimits } from '../data/allowances';
import { AppLang, detectLangFromPath } from '../i18n/config';
import { localizeAllowanceLimit } from '../i18n/appFr';

function resolveLang(lang?: AppLang): AppLang {
  if (lang) return lang;
  if (typeof window !== 'undefined') return detectLangFromPath(window.location.pathname);
  return 'en-CA';
}

export interface BagWeightStatus {
  bag: Bag;
  emptyLbs: number;
  itemsLbs: number;
  totalWeightLbs: number;
  displayedWeightLbs: number;
  limitLbs: number | null;
  hasNoWeightLimit: boolean;
  pct: number;
  isOverweight: boolean;
  isNearLimit: boolean;
  overweightAmountLbs: number;
  displayTotalWeight: string;
  displayLimit: string;
  formattedPct: string;
}

export interface TripWeightSummary {
  bagStatuses: BagWeightStatus[];
  hasOverweightBag: boolean;
  hasNearLimitBag: boolean;
  overweightBags: BagWeightStatus[];
  nearLimitBags: BagWeightStatus[];
  totalTripWeightLbs: number;
  displayTotalTripWeight: string;
}

/**
 * Resolves the carrier's carry-on weight policy for a given airline or travel mode.
 */
export function getCarrierCarryOnPolicy(companyName?: string, travelType?: string, lang?: AppLang) {
  const activeLang = resolveLang(lang);
  const isFr = activeLang === 'fr-CA';

  if (travelType && travelType !== 'PLANE') {
    if (travelType === 'CAR') {
      return {
        hasNoWeightLimit: true,
        limitLbs: null,
        label: isFr ? 'Aucune limite véhicule' : 'No vehicle limit',
        dimensions: isFr ? 'Espace coffre du véhicule' : 'Vehicle cargo space',
        note: null,
        isDefault: false
      };
    }
    if (travelType === 'TRAIN') {
      return {
        hasNoWeightLimit: true,
        limitLbs: null,
        label: isFr ? 'Aucune limite ferroviaire (Voiture)' : 'No rail limit (Rail Coach)',
        dimensions: isFr ? 'Porte-bagages supérieur standard' : 'Standard overhead rack',
        note: isFr ? 'Bagage à main ferroviaire (jusqu’à 50 lb)' : 'Rail coach carry-on (up to 50 lbs)',
        isDefault: false
      };
    }
    if (travelType === 'CRUISE') {
      return {
        hasNoWeightLimit: true,
        limitLbs: null,
        label: isFr ? 'Aucune limite croisière (Cabine)' : 'No cruise limit (Cruise Stateroom)',
        dimensions: isFr ? 'Gabarit du scanner de sûreté portuaire' : 'Terminal security clearance sizer',
        note: null,
        isDefault: false
      };
    }
    if (travelType === 'BUS') {
      return {
        hasNoWeightLimit: true,
        limitLbs: null,
        label: isFr ? 'Aucune limite autocar (Sous le siège / soute)' : 'No bus limit (Under-seat / cargo hold)',
        dimensions: isFr ? 'Rangement sous le siège ou soute' : 'Under-seat or cargo hold storage',
        note: null,
        isDefault: false
      };
    }
  }

  if (!companyName || !companyName.trim()) {
    return {
      hasNoWeightLimit: false,
      limitLbs: 22,
      label: isFr ? 'Limite de 22 lb (standard)' : '22 lbs limit (standard)',
      dimensions: isFr ? '22 x 14 x 9 po' : '22 x 14 x 9 in',
      note: null,
      isDefault: true
    };
  }

  const cleanCompany = companyName.toLowerCase().trim();
  const match = airlineLimits.find(
    (a) =>
      a.company.toLowerCase() === cleanCompany ||
      cleanCompany.includes(a.company.toLowerCase()) ||
      a.company.toLowerCase().includes(cleanCompany)
  );

  if (!match) {
    return {
      hasNoWeightLimit: false,
      limitLbs: 22,
      label: isFr ? 'Limite de 22 lb (standard)' : '22 lbs limit (standard)',
      dimensions: isFr ? '22 x 14 x 9 po' : '22 x 14 x 9 in',
      note: null,
      isDefault: true
    };
  }

  const localizedMatch = localizeAllowanceLimit(match, activeLang);
  const weightNote = (match.carryOnWeightLimit || '').toLowerCase();
  const hasNoLimit =
    weightNote.includes('no weight limit') ||
    weightNote.includes('no maximum weight limit') ||
    weightNote.includes('no strict weight limit') ||
    weightNote.includes('no official weight limit') ||
    /no\s+(?:maximum\s+|strict\s+|official\s+)?weight\s+limit/i.test(weightNote);

  if (hasNoLimit) {
    return {
      hasNoWeightLimit: true,
      limitLbs: null,
      label: isFr ? `Aucune limite de poids (${match.company})` : `No airline limit (${match.company})`,
      dimensions: localizedMatch.carryOnLimit || (isFr ? '21,5 x 15,5 x 9 po' : '21.5 x 15.5 x 9 in'),
      note: localizedMatch.carryOnWeightLimit,
      isDefault: false
    };
  }

  const matchNumber = (match.carryOnWeightLimit || '').match(/(\d+(\.\d+)?)\s*lbs?/i);
  const lbs = matchNumber ? parseFloat(matchNumber[1]) : 22;

  return {
    hasNoWeightLimit: false,
    limitLbs: lbs,
    label: isFr ? `Limite de ${lbs} lb (${match.company})` : `${lbs} lbs limit (${match.company})`,
    dimensions: localizedMatch.carryOnLimit || (isFr ? '22 x 14 x 9 po' : '22 x 14 x 9 in'),
    note: localizedMatch.carryOnWeightLimit,
    isDefault: false
  };
}

/**
 * Single Source of Truth for computing a bag's weight vs carrier limit.
 */
export function computeBagWeightStatus(
  bag: Bag,
  weightUnit: 'LBS' | 'KG' = 'LBS',
  companyName?: string,
  travelType: string = 'PLANE',
  lang?: AppLang
): BagWeightStatus {
  const activeLang = resolveLang(lang);
  const isFr = activeLang === 'fr-CA';
  const unitLabel = isFr ? 'lb' : 'lbs';

  const emptyLbs = getBagEmptyWeightLbs(bag);
  const itemsLbs = (bag.items || []).reduce((sum, item) => {
    const w = item.customWeightLbs ?? DefaultSuggestions.getEstimatedWeightLbs(item.name);
    return sum + w * (item.quantity || 1);
  }, 0);

  const totalWeightLbs = emptyLbs + itemsLbs;
  const displayedWeightLbs = Number(totalWeightLbs.toFixed(1));

  const isCar = travelType === 'CAR';
  const isTrain = travelType === 'TRAIN';
  const isCruise = travelType === 'CRUISE';
  const isBus = travelType === 'BUS';
  const isFlight = !isCar && !isTrain && !isCruise && !isBus;

  const isCarryOn = bag.type === 'CARRY_ON';
  const carryOnPolicy = isCarryOn ? getCarrierCarryOnPolicy(companyName, travelType, activeLang) : null;
  const hasNoWeightLimit = isCar || (isCarryOn && Boolean(carryOnPolicy?.hasNoWeightLimit)) || (!isFlight && bag.type !== 'CHECKED');

  let limitLbs: number | null = null;
  if (hasNoWeightLimit || isCar) {
    limitLbs = null;
  } else if (isCarryOn) {
    limitLbs = carryOnPolicy?.limitLbs ?? (isFlight ? (bag.maxWeightLimitLbs || 22) : (bag.maxWeightLimitLbs || 50));
  } else if (bag.type === 'CHECKED') {
    limitLbs = bag.maxWeightLimitLbs || 50;
  } else {
    const safePersonalMax = bag.maxWeightLimitLbs && bag.maxWeightLimitLbs < 40 ? bag.maxWeightLimitLbs : 15;
    limitLbs = isFlight ? safePersonalMax : (bag.maxWeightLimitLbs || 50);
  }

  let pct = 0;
  let formattedPct = '0%';
  let isOverweight = false;
  let isNearLimit = false;
  let overweightAmountLbs = 0;
  let displayLimit = '';

  if (hasNoWeightLimit || limitLbs === null) {
    pct = 0;
    formattedPct = isCar
      ? (isFr ? 'Aucune limite véhicule' : 'No vehicle limit')
      : (isFr ? 'Aucune limite' : 'No limit');
    isOverweight = false;
    isNearLimit = false;
    overweightAmountLbs = 0;
    displayLimit = isFr
      ? isCar
        ? 'Aucune limite véhicule'
        : isTrain
          ? 'Aucune limite ferroviaire'
          : isCruise
            ? 'Aucune limite croisière'
            : isBus
              ? 'Aucune limite autocar'
              : 'Aucune limite aérienne'
      : isCar
        ? 'No vehicle limit'
        : isTrain
          ? 'No rail limit'
          : isCruise
            ? 'No cruise limit'
            : isBus
              ? 'No bus limit'
              : 'No airline limit';
  } else {
    const rawPct = limitLbs > 0 ? (displayedWeightLbs / limitLbs) * 100 : 0;
    pct = Number(rawPct.toFixed(1));
    formattedPct = `${rawPct.toFixed(1)}%`;
    isOverweight = displayedWeightLbs > limitLbs;
    isNearLimit = !isOverweight && displayedWeightLbs >= limitLbs * 0.85;
    overweightAmountLbs = isOverweight ? Math.max(0, displayedWeightLbs - limitLbs) : 0;

    displayLimit = weightUnit === 'KG'
      ? `${Math.round(DefaultSuggestions.convertLbsToKg(limitLbs))} kg`
      : `${limitLbs} ${unitLabel}`;
  }

  const displayTotalWeight = weightUnit === 'KG'
    ? `${DefaultSuggestions.convertLbsToKg(displayedWeightLbs).toFixed(1)} kg`
    : `${displayedWeightLbs.toFixed(1)} ${unitLabel}`;

  return {
    bag,
    emptyLbs,
    itemsLbs,
    totalWeightLbs,
    displayedWeightLbs,
    limitLbs,
    hasNoWeightLimit,
    pct,
    isOverweight,
    isNearLimit,
    overweightAmountLbs,
    displayTotalWeight,
    displayLimit,
    formattedPct
  };
}

/**
 * Single Source of Truth for computing the entire trip's bag weights and overweight status.
 */
export function computeTripWeightStatus(
  trip: Trip,
  weightUnit: 'LBS' | 'KG' = 'LBS',
  lang?: AppLang
): TripWeightSummary {
  const activeLang = resolveLang(lang);
  const isFr = activeLang === 'fr-CA';
  const bags = trip.bags || [];
  const bagStatuses = bags.map((b) => computeBagWeightStatus(b, weightUnit, trip.companyName, trip.travelType, activeLang));

  const overweightBags = bagStatuses.filter((b) => b.isOverweight);
  const nearLimitBags = bagStatuses.filter((b) => b.isNearLimit);
  const hasOverweightBag = overweightBags.length > 0;
  const hasNearLimitBag = nearLimitBags.length > 0;

  const totalTripWeightLbs = bagStatuses.reduce((acc, b) => acc + b.displayedWeightLbs, 0);
  const displayTotalTripWeight = weightUnit === 'KG'
    ? `${DefaultSuggestions.convertLbsToKg(totalTripWeightLbs).toFixed(1)} kg`
    : `${totalTripWeightLbs.toFixed(1)} ${isFr ? 'lb' : 'lbs'}`;

  return {
    bagStatuses,
    hasOverweightBag,
    hasNearLimitBag,
    overweightBags,
    nearLimitBags,
    totalTripWeightLbs,
    displayTotalTripWeight
  };
}
