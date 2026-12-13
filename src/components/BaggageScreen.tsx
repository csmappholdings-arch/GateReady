import React, { useState, useMemo } from 'react';
import { Trip, Bag, BagType, BagMaterial, getBagEmptyWeightLbs, getUserPresetWeightLbs } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useAuth } from '../context/AuthContext';
import { DefaultSuggestions } from '../data/suggestions';
import { scanItemForLiquids, inferDepartureLiquidRegion } from '../utils/liquidScanner';
import { 
  Luggage, 
  Briefcase, 
  Plus, 
  Edit3, 
  Trash2, 
  Scale, 
  Check, 
  AlertTriangle, 
  Sparkles, 
  QrCode, 
  FolderCheck, 
  Crown, 
  Lock,
  User, 
  Droplets, 
  CheckCircle2,
  ShieldCheck,
  Search,
  RotateCcw,
  Minus,
  FileDown,
  Shield,
  Layers,
  Printer,
  Share2,
  Info,
  Box
} from 'lucide-react';
import { airlineLimits } from '../data/allowances';
import { EditBagDialog } from './EditBagDialog';
import { LuggageQrTagModal } from './LuggageQrTagModal';
import { PackingPresetsModal } from './PackingPresetsModal';
import { TarePresetsModal } from './TarePresetsModal';
import { AddItemDialog } from './AddItemDialog';
import { DestinationWeatherAdvisor } from './DestinationWeatherAdvisor';
import { EntryRequirementsCard } from './EntryRequirementsCard';
import { BaggageFeeEstimatorCard } from './BaggageFeeEstimatorCard';
import { PrintPackingListModal } from './PrintPackingListModal';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT, FEE_MATH_STATEMENT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR, FEE_MATH_STATEMENT_FR } from '../i18n/faqFr';
import { getBagTypeLabelFr } from '../i18n/appFr';
import { useLanguage } from '../i18n/LanguageContext';
import { SharePackingListModal } from './SharePackingListModal';
import { getLiquidsPassLabel } from '../constants/uiLabels';
import { getCarrierCarryOnPolicy, computeBagWeightStatus, computeBagVolumeStatus, computeCombinedCabinWeightStatus, getItemDisplayedWeight, getItemDisplayedVolumeLiters, round1, LBS_TO_KG } from '../utils/bagWeightAnalysis';
import { RebalanceBagsModal } from './RebalanceBagsModal';
import { RebalanceUpgradeModal } from './RebalanceUpgradeModal';
import { PersonalItemsModal } from './PersonalItemsModal';

interface BaggageScreenProps {
  trip: Trip;
  onOpenAddBag: () => void;
  onOpenReferral?: () => void;
}

export const BaggageScreen: React.FC<BaggageScreenProps> = ({
  trip,
  onOpenAddBag,
  onOpenReferral
}) => {
  const { 
    weightUnit, 
    removeBagFromTrip, 
    selectedBagId, 
    setSelectedBagId, 
    addBagToTrip,
    updateBag,
    toggleItemPacked,
    removeItem,
    updateItemQuantity,
    addItemToBag,
    activePackerFilter,
    resetAllPacked
  } = usePacking();
  const { isPro, canAddBag, openPaywall } = useSubscription();
  const { loading: authLoading, hasCachedAuth } = useAuth();
  const { lang, isFr } = useLanguage();
  const activeTrialCta = isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const activeTrialTerms = isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;
  const activeFeeMath = isFr ? FEE_MATH_STATEMENT_FR : FEE_MATH_STATEMENT;
  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : 'lbs';

  const isProOrLoading = isPro || authLoading || hasCachedAuth;

  const [bagToEdit, setBagToEdit] = useState<Bag | null>(null);
  const [showQrModalForBag, setShowQrModalForBag] = useState<Bag | null>(null);
  const [showPresetsModal, setShowPresetsModal] = useState(false);
  const [showPersonalItemsModal, setShowPersonalItemsModal] = useState(false);
  const [showTarePresetsModal, setShowTarePresetsModal] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  // Search and filter state for active bag
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'unpacked' | 'packed'>('all');
  const [quickItemInput, setQuickItemInput] = useState('');
  const [quickItemCategory, setQuickItemCategory] = useState(() =>
    isFr ? 'Compartiment principal' : 'Main Compartment'
  );

  // Currently active bag
  const activeBag = useMemo(() => {
    if (!trip.bags || trip.bags.length === 0) return null;
    const found = trip.bags.find((b) => b.id === selectedBagId);
    return found || trip.bags[0];
  }, [trip.bags, selectedBagId]);

  const isCar = trip.travelType === 'CAR';
  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');

  // Carrier carry-on allowance intelligence (Air Canada, Trains, Car, etc.)
  const carrierCarryOnPolicy = useMemo(() => {
    return getCarrierCarryOnPolicy(trip.companyName, trip.travelType, lang);
  }, [trip.companyName, trip.travelType, lang]);

  // Overweight & volume capacity radar (uses shared single source of truth helpers)
  const bagWeightAnalysis = useMemo(() => {
    return (trip.bags || []).map((b) => {
      const status = computeBagWeightStatus(b, weightUnit, trip.companyName, trip.travelType, lang);
      const volumeStatus = computeBagVolumeStatus(b, lang);
      return {
        bag: b,
        emptyLbs: status.emptyLbs,
        itemsLbs: status.itemsLbs,
        totalWeightLbs: status.totalWeightLbs,
        displayedWeightNum: status.displayedWeightLbs,
        displayTareNum: status.displayTareNumber,
        displayItemsNum: status.displayItemsNumber,
        displayWeightNum: status.displayWeightNumber,
        capLbs: status.limitLbs ?? 0,
        capNum: status.displayLimitNumber ?? 0,
        isCombinedCabinCap: Boolean(status.isCombinedCabinCap),
        pct: status.pct,
        formattedPct: status.formattedPct,
        formattedWeight: status.displayWeightNumber.toFixed(1),
        isOverweight: status.isOverweight,
        isNearLimit: status.isNearLimit,
        hasNoLimit: status.hasNoWeightLimit,
        volumeStatus
      };
    });
  }, [trip.bags, weightUnit, trip.companyName, trip.travelType, lang]);

  const combinedCabinStatus = useMemo(() => {
    return computeCombinedCabinWeightStatus(trip.bags || [], weightUnit, trip.companyName, trip.travelType, lang);
  }, [trip.bags, weightUnit, trip.companyName, trip.travelType, lang]);

  const overweightRiskBag = bagWeightAnalysis.find((b) => b.isOverweight || b.isNearLimit);
  const overVolumeRiskBag = bagWeightAnalysis.find((b) => b.volumeStatus.isOverCapacity || b.volumeStatus.isNearCapacity);
  const hasCombinedCabinRisk = Boolean(combinedCabinStatus && (combinedCabinStatus.isOverweight || combinedCabinStatus.isNearLimit));
  const lightestBag = useMemo(() => {
    if (bagWeightAnalysis.length < 2) return null;
    if (combinedCabinStatus) {
      const checkedBags = bagWeightAnalysis.filter((b) => b.bag.type === 'CHECKED');
      if (checkedBags.length > 0) {
        return [...checkedBags].sort((a, b) => a.pct - b.pct)[0];
      }
    }
    return [...bagWeightAnalysis].sort((a, b) => a.pct - b.pct)[0];
  }, [bagWeightAnalysis, combinedCabinStatus]);

  const [showRebalanceModal, setShowRebalanceModal] = useState(false);
  const [showRebalanceUpgradeModal, setShowRebalanceUpgradeModal] = useState(false);

  const handleOpenRebalance = () => {
    if (!isPro) {
      let reached = false;
      try {
        reached = Boolean(typeof window !== 'undefined' && sessionStorage.getItem('gateready_value_moment_v1'));
      } catch {}
      if (!reached) {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('gateready:soft-limit-notice', {
              detail: {
                message: isFr
                  ? 'Emballez d’abord un article ou consultez votre score de préparation. La fonction suggérée Rééquilibrer les bagages est incluse avec Silver (1,99 $ CA/mois ou 19,99 $ CA/an) et l’essai de 7 jours.'
                  : 'Pack an item or check your readiness score first. Suggest-first Rebalance Bags is included on Silver (CA$1.99/mo or CA$19.99/yr) and 7-day trial accounts.'
              }
            })
          );
        }
        return;
      }
      setShowRebalanceUpgradeModal(true);
      return;
    }
    setShowRebalanceModal(true);
  };

  const getBagIcon = (type: BagType) => {
    switch (type) {
      case 'PERSONAL':
        return <Briefcase className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
      case 'CARRY_ON':
        return <Luggage className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />;
      case 'CHECKED':
        return <Luggage className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
      default:
        return <Luggage className="w-5 h-5 text-purple-600" />;
    }
  };

  const getBagTypeBadge = (type: BagType) => {
    if (isFr) {
      return getBagTypeLabelFr(type, trip.travelType);
    }
    switch (type) {
      case 'PERSONAL':
        return 'Personal Item';
      case 'CARRY_ON':
        return 'Carry-On Roller';
      case 'CHECKED':
        return 'Checked Suitcase';
      default:
        return type;
    }
  };

  const getBagWeightCap = (bag: Bag): number => {
    const status = computeBagWeightStatus(bag, weightUnit, trip.companyName, trip.travelType, lang);
    if (status.hasNoWeightLimit || status.displayLimitNumber === null) {
      return 0;
    }
    return status.displayLimitNumber;
  };

  const getNoLimitNote = () => {
    if (isFr) {
      if (isCar) return 'Aucune limite de poids véhicule';
      if (trip.travelType === 'TRAIN') return 'Aucune limite ferroviaire · Voiture';
      if (trip.travelType === 'CRUISE') return 'Aucune limite croisière · Cabine';
      if (trip.travelType === 'BUS') return 'Aucune limite autocar · Soute / sous le siège';
      return `Aucune limite aérienne · ${trip.companyName || 'Air Canada'}`;
    }
    if (isCar) return 'No vehicle weight limit';
    if (trip.travelType === 'TRAIN') return 'No rail weight limit · Rail coach';
    if (trip.travelType === 'CRUISE') return 'No cruise weight limit · Cruise stateroom';
    if (trip.travelType === 'BUS') return 'No bus weight limit · Under-seat / cargo hold';
    return `No airline weight limit · ${trip.companyName || 'Air Canada'}`;
  };

  // Safe Add Bag check (strictly limits Free to 2 bags)
  const handleOpenAddBagSafe = () => {
    if (!isPro && trip.bags.length >= 2) {
      openPaywall(
        isFr
          ? `Le forfait Free est limité à 2 bagages au total. Silver (dès 1,99 $ CA/mois) débloque les bagages illimités. ${activeTrialCta} — ${activeTrialTerms}`
          : `Free plan is limited to 2 bags total. Silver (from CA$1.99/mo) unlocks unlimited bags per trip. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`,
        { defaultShowPlans: true, context: 'bag_limit' }
      );
      return;
    }
    onOpenAddBag();
  };

  const handleOpenQrTagSafe = (bag: Bag) => {
    setShowQrModalForBag(bag);
  };

  // Safe 1-Click Luggage Bundles
  const applyLuggageBundle = (bundle: 'CARRY_ON_ONLY' | 'CHECKED_PLUS_CARRY' | 'MINIMALIST') => {
    const primary = trip.familyMembers?.[0] || (isFr ? 'Voyageur 1' : 'Traveler 1');
    if (!isPro) {
      if (bundle === 'CHECKED_PLUS_CARRY') {
        openPaywall(
          isFr
            ? `Le forfait Free autorise 1 bagage enregistré par voyage (jusqu’à 2 bagages au total). Silver (dès 1,99 $ CA/mois) débloque plusieurs bagages enregistrés. ${activeTrialCta} — ${activeTrialTerms}`
            : `Free plan allows 1 Checked Bag per trip (up to 2 bags total). Silver (from CA$1.99/mo) unlocks multiple checked bags. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`,
          { defaultShowPlans: true, context: 'bag_limit' }
        );
        return;
      }
      if (trip.bags.length >= 2) {
        openPaywall(
          isFr
            ? `Le forfait Free est limité à 2 bagages au total. Silver (dès 1,99 $ CA/mois) débloque les bagages illimités. ${activeTrialCta} — ${activeTrialTerms}`
            : `Free plan is limited to 2 bags total. Silver (from CA$1.99/mo) unlocks unlimited bags per trip. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`,
          { defaultShowPlans: true, context: 'bag_limit' }
        );
        return;
      }
    }

    if (bundle === 'CARRY_ON_ONLY') {
      const checkCarry = canAddBag(trip.bags, 'CARRY_ON');
      if (!checkCarry.allowed) {
        openPaywall(checkCarry.reason);
        return;
      }
      addBagToTrip(trip.id, 'CARRY_ON', isFr ? 'Valise de cabine' : 'Carry-On Roller', primary);
      if (trip.bags.length + 1 < 2) {
        const checkPersonal = canAddBag([...trip.bags, { id: 'temp', type: 'CARRY_ON' } as any], 'PERSONAL');
        if (checkPersonal.allowed) {
          addBagToTrip(trip.id, 'PERSONAL', isFr ? 'Sac à dos personnel' : 'Personal Backpack', primary);
        }
      }
    } else if (bundle === 'CHECKED_PLUS_CARRY') {
      if (!isPro) {
        openPaywall(
          isFr
            ? `Le forfait Free autorise 1 bagage enregistré par voyage (jusqu’à 2 bagages au total). Silver (dès 1,99 $ CA/mois) débloque plusieurs bagages enregistrés. ${activeTrialCta} — ${activeTrialTerms}`
            : `Free plan allows 1 Checked Bag per trip (up to 2 bags total). Silver (from CA$1.99/mo) unlocks multiple checked bags. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`,
          { defaultShowPlans: true, context: 'bag_limit' }
        );
        return;
      }
      addBagToTrip(trip.id, 'CHECKED', isFr ? 'Valise enregistrée (50 lb)' : 'Checked Suitcase (50 lbs)', primary);
      addBagToTrip(trip.id, 'CARRY_ON', isFr ? 'Valise de cabine' : 'Carry-On Roller', primary);
    } else if (bundle === 'MINIMALIST') {
      const checkPersonal = canAddBag(trip.bags, 'PERSONAL');
      if (!checkPersonal.allowed) {
        openPaywall(checkPersonal.reason);
        return;
      }
      addBagToTrip(trip.id, 'PERSONAL', isFr ? 'Sac à dos minimaliste' : 'Minimalist Backpack', primary);
    }
  };

  // Active bag calculations (incorporating displayed 1-decimal luggage tare weight + packed items + estimated packed volume)
  const activeBagStatus = useMemo(() => {
    if (!activeBag) return null;
    return computeBagWeightStatus(activeBag, weightUnit, trip.companyName, trip.travelType, lang);
  }, [activeBag, weightUnit, trip.companyName, trip.travelType, lang]);

  const activeVolumeStatus = useMemo(() => {
    if (!activeBag) return null;
    return computeBagVolumeStatus(activeBag, lang);
  }, [activeBag, lang]);

  const activeDisplayTare = activeBagStatus?.displayTareNumber ?? 0;
  const activeDisplayItems = activeBagStatus?.displayItemsNumber ?? 0;
  const activeDisplayWeight = activeBagStatus?.displayWeightNumber ?? 0;

  const activeBagHasNoWeightLimit = activeBagStatus ? activeBagStatus.hasNoWeightLimit : false;
  const activeWeightCap = activeBagStatus?.displayLimitNumber ?? (weightUnit === 'KG' ? 10 : 22);
  const isOverweight = activeBagStatus ? activeBagStatus.isOverweight : false;
  const isNearLimit = activeBagStatus ? activeBagStatus.isNearLimit : false;
  const weightPct = activeBagHasNoWeightLimit
    ? Math.min((activeDisplayWeight / (weightUnit === 'KG' ? 18 : 40)) * 100, 100)
    : Math.min(activeBagStatus ? activeBagStatus.pct : 0, 150);

  const handleQuickUpdateMaterial = (targetBag: Bag, newMat: BagMaterial) => {
    const targetTare = getUserPresetWeightLbs(targetBag.type, newMat);
    updateBag(trip.id, targetBag.id, {
      material: newMat,
      emptyBagWeightLbs: targetTare
    });
  };

  const getTareDisplay = (type: BagType, mat: BagMaterial) => {
    const lbs = getUserPresetWeightLbs(type, mat);
    if (weightUnit === 'KG') {
      return `${round1(lbs * LBS_TO_KG).toFixed(1)} kg`;
    }
    return `${round1(lbs).toFixed(1)} ${isFr ? 'lb' : 'lbs'}`;
  };

  // Filtered items in active bag
  const filteredItems = useMemo(() => {
    if (!activeBag) return [];
    return activeBag.items.filter((item) => {
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.packedFor && item.packedFor.toLowerCase().includes(searchQuery.toLowerCase()));
      if (!matchSearch) return false;
      if (filterMode === 'packed') return item.isPacked;
      if (filterMode === 'unpacked') return !item.isPacked;
      return true;
    });
  }, [activeBag, searchQuery, filterMode]);

  // Quick suggestions for active bag type
  const quickSuggestions = useMemo(() => {
    if (!activeBag) return [];
    const suggestions = DefaultSuggestions.getSuggestionsFor(activeBag.type, lang);
    return suggestions.filter(
      (sug) => !activeBag.items.some((item) => item.name.toLowerCase() === sug.toLowerCase())
    ).slice(0, 6);
  }, [activeBag, lang]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickItemInput.trim() || !activeBag) return;
    addItemToBag(
      trip.id,
      activeBag.id,
      quickItemInput.trim(),
      quickItemCategory,
      1,
      activeBag.assignedTo || trip.familyMembers?.[0] || (isFr ? 'Voyageur 1' : 'Traveler 1')
    );
    setQuickItemInput('');
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-6">
      {/* ============================================================== */}
      {/* 1. TOP HEADER: BAGS HUB & FREE/PRO BAG ALLOWANCE STATUS       */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3.5 border-b border-purple-100 dark:border-purple-950/60">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 shadow-2xs">
              <Luggage className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-purple-600 dark:text-purple-400">
                  {isFr ? 'Inventaire et bagages' : 'Luggage & Packing Inventory'}
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  {isFr
                    ? (isFlight ? 'ACSTA / TSA et tare prêts' : 'Tare et poids vérifiés')
                    : (isFlight ? 'TSA / CATSA & Tare Ready' : 'Tare & Weight Verified')}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Bagages, balances et manifeste d’emballage' : 'Bags, Suitcase Scales & Packing Manifest'}
              </h1>
            </div>
            <span className="text-xs font-black text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-950 px-2.5 py-0.5 rounded-full shrink-0">
              {trip.bags.length}{' '}
              {isFr
                ? (trip.bags.length === 1 ? 'bagage configuré' : 'bagages configurés')
                : (trip.bags.length === 1 ? 'Bag Configured' : 'Bags Configured')}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            {isFr
              ? isFlight
                ? 'Balances estimatives, déduction du poids à vide (tare), conformité des liquides ACSTA/TSA et vérification des gabarits en cabine.'
                : trip.travelType === 'CAR'
                  ? 'Balances estimatives, déduction du poids à vide (tare) et limites de chargement du coffre.'
                  : trip.travelType === 'TRAIN'
                    ? 'Balances estimatives, déduction du poids à vide (tare) et franchises de bagages en train.'
                    : trip.travelType === 'CRUISE'
                      ? 'Balances estimatives, déduction du poids à vide (tare) et franchises de cabine en croisière.'
                      : 'Balances estimatives, déduction du poids à vide (tare) et limites de bagages en autocar.'
              : isFlight
                ? 'Estimated weight meters, empty luggage tare deductions, TSA liquid regulation compliance, and airline overhead sizer auditing.'
                : trip.travelType === 'CAR'
                  ? 'Estimated weight meters, empty luggage tare deductions, and vehicle trunk & cargo space limits.'
                  : trip.travelType === 'TRAIN'
                    ? 'Estimated weight meters, empty luggage tare deductions, and rail coach luggage allowances.'
                    : trip.travelType === 'CRUISE'
                      ? 'Estimated weight meters, empty luggage tare deductions, and cruise stateroom baggage allowances.'
                      : 'Estimated weight meters, empty luggage tare deductions, and coach bus baggage limits.'}
          </p>
        </div>

        {/* Action Buttons: Add Bag & Presets */}
        <div className="flex items-center gap-2 flex-wrap self-start sm:self-center">
          <button
            type="button"
            onClick={() => setShowTarePresetsModal(true)}
            className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title={isFr ? 'Configurer le poids à vide (tare) des valises rigides et en tissu' : 'Configure empty luggage tare weights for Hard Shell & Fabric bags'}
          >
            <Scale className="w-3.5 h-3.5 text-purple-600" />
            <span>{isFr ? 'Poids à vide (tare)' : 'Tare Presets'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPersonalItemsModal(true)}
            className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title={isFr ? 'Gérer vos articles avec poids personnalisés' : 'Manage your custom-weight personal items'}
          >
            <Scale className="w-3.5 h-3.5 text-purple-600" />
            <span>{isFr ? 'Mes articles' : 'My items'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPresetsModal(true)}
            className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title={isFr ? 'Appliquer des modèles et trousses d’emballage prêts à l’emploi' : 'Apply ready-to-go packing presets and templates'}
          >
            <FolderCheck className="w-3.5 h-3.5 text-purple-600" />
            <span>{isFr ? 'Modèles' : 'Templates'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPrintModal(true)}
            className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title={isFr ? 'Imprimer la liste complète d’articles et le manifeste des bagages' : 'Print complete itemized packing list and baggage manifest'}
          >
            <Printer className="w-3.5 h-3.5 text-purple-600" />
            <span>{isFr ? 'Imprimer' : 'Print List'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title={isFr ? 'Partager le lien de la liste avec vos proches' : 'Share packing list link with friends & family'}
          >
            <Share2 className="w-3.5 h-3.5 text-purple-600" />
            <span>{isFr ? 'Partager' : 'Share List'}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddBagSafe}
            className="h-9 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-purple-600/25 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{isFr ? 'Ajouter un bagage' : 'Add Bag'}</span>
            {!isProOrLoading && trip.bags.length >= 2 && (
              <span className="text-[9px] bg-amber-400 text-purple-950 px-1.5 py-0.2 rounded-md font-black flex items-center gap-0.5 ml-0.5">
                <Crown className="w-2.5 h-2.5 fill-purple-950" /> Max
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Free Plan 2-Bag Limit Notice / Pro Upgrade Banner */}
      {!isProOrLoading && (
        <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <Luggage className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <div>
              <span className="font-extrabold text-purple-950 dark:text-purple-200">
                {isFr
                  ? `Forfait Free : 2 bagages inclus (${Math.min(trip.bags.length, 2)}/2 utilisés)`
                  : `Free Plan: 2 Bags Included (${Math.min(trip.bags.length, 2)}/2 used)`}
              </span>
              <p className="text-[11px] text-purple-800/80 dark:text-purple-300/80">
                {isFr
                  ? `${activeTrialCta} pour débloquer des bagages illimités et plusieurs valises enregistrées — ${activeTrialTerms.charAt(0).toLowerCase() + activeTrialTerms.slice(1)}`
                  : `${TRIAL_CTA_LABEL} to unlock unlimited bags & multiple checked suitcases — ${TRIAL_TERMS_EXACT.charAt(0).toLowerCase() + TRIAL_TERMS_EXACT.slice(1)}`}
              </p>
            </div>
          </div>

          <button
            onClick={() => openPaywall(
              isFr
                ? `Le forfait Free inclut 2 bagages au total. Silver (1,99 $ CA/mois) débloque les bagages illimités. ${activeTrialCta} — ${activeTrialTerms}`
                : `Free plan includes 2 bags total. Silver (CA$1.99/mo) unlocks unlimited bags. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`,
              { defaultShowPlans: true, context: 'bag_limit' }
            )}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-purple-950 font-black text-xs uppercase tracking-wider shrink-0 cursor-pointer shadow-xs hover:from-amber-500 hover:to-amber-600"
          >
            {isFr ? 'Essai gratuit 7 jours' : 'Try 7 days free'}
          </button>
        </div>
      )}

      {/* Destination Weather & Clothing Advisor (Quick Access on Packing Screen) */}
      <DestinationWeatherAdvisor trip={trip} />

      {/* Feature 2: Entry Requirements (Passport validity + Visa rules, CA/US) */}
      <EntryRequirementsCard trip={trip} />

      {/* Feature 1: Baggage Fee Estimator (Airline Bag Fees & Overweight Calculator) */}
      {isFlight && <BaggageFeeEstimatorCard trip={trip} />}

      {/* Airline Overweight & Volume Capacity Risk Radar & Bag Rebalancer Banner */}
      {(overweightRiskBag || overVolumeRiskBag || hasCombinedCabinRisk) && (
        <div className={`p-4 rounded-3xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md ${
          (overweightRiskBag?.isOverweight || overVolumeRiskBag?.volumeStatus.isOverCapacity || combinedCabinStatus?.isOverweight)
            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-100'
        }`}>
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-2xl shrink-0 ${(overweightRiskBag?.isOverweight || overVolumeRiskBag?.volumeStatus.isOverCapacity || combinedCabinStatus?.isOverweight) ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider">
                  {combinedCabinStatus && (combinedCabinStatus.isOverweight || combinedCabinStatus.isNearLimit) && !overweightRiskBag?.isOverweight
                    ? isFr
                      ? combinedCabinStatus.isOverweight
                        ? `Limite cabine combinée dépassée (${combinedCabinStatus.policy.airlineLabel})`
                        : `Avertissement poids cabine combiné (${combinedCabinStatus.formattedPct})`
                      : combinedCabinStatus.isOverweight
                        ? `Combined Cabin Cap Exceeded (${combinedCabinStatus.policy.airlineLabel})`
                        : `Combined Cabin Cap Warning (${combinedCabinStatus.formattedPct})`
                    : overweightRiskBag
                      ? isFr
                        ? overweightRiskBag.isOverweight
                          ? (isFlight ? 'Risque élevé de surpoids (frais de bagage excédentaire élevés)' : 'Alerte limite de bagage (dépasse la franchise)')
                          : (isFlight ? 'Avertissement surpoids aérien (85 %+ de la capacité)' : 'Avertissement poids bagage (85 %+ de la capacité)')
                        : overweightRiskBag.isOverweight
                          ? (isFlight ? 'High Overweight Risk (Steep Airline Overweight Penalty)' : 'Luggage Limit Warning (Exceeds Allowance)')
                          : (isFlight ? 'Airline Overweight Warning (85%+ Capacity)' : 'Luggage Weight Warning (85%+ Capacity)')
                      : overVolumeRiskBag?.volumeStatus.isOverCapacity
                        ? (isFr ? 'Capacité estimée dépassée — risque de ne pas fermer' : "Over volume capacity — likely won't close")
                        : (isFr ? 'Volume rempli à 85 %+ (estimation)' : 'Tight volume fit (85%+ est. capacity)')}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-white/70 dark:bg-black/40">
                  {combinedCabinStatus && (combinedCabinStatus.isOverweight || combinedCabinStatus.isNearLimit) && !overweightRiskBag?.isOverweight ? (
                    isFr ? (
                      <>
                        Cabine + Personnel : {combinedCabinStatus.displayTotalWeight} / {combinedCabinStatus.displayLimit} combinés ({combinedCabinStatus.formattedPct})
                      </>
                    ) : (
                      <>
                        Carry-On + Personal: {combinedCabinStatus.displayTotalWeight} / {combinedCabinStatus.displayLimit} combined ({combinedCabinStatus.formattedPct})
                      </>
                    )
                  ) : overweightRiskBag ? (
                    isFr ? (
                      <>
                        {overweightRiskBag.bag.label} : {overweightRiskBag.formattedWeight} /{' '}
                        {overweightRiskBag.capNum} {unitLabel} ({overweightRiskBag.formattedPct}) · incl.{' '}
                        {overweightRiskBag.displayTareNum.toFixed(1)} {unitLabel} tare (
                        {overweightRiskBag.bag.material === 'FABRIC' ? 'tissu' : 'coque rigide'})
                      </>
                    ) : (
                      <>
                        {overweightRiskBag.bag.label}: {overweightRiskBag.formattedWeight} / {overweightRiskBag.capNum} {unitLabel} ({overweightRiskBag.formattedPct}) · incl. {overweightRiskBag.displayTareNum.toFixed(1)} {unitLabel} {overweightRiskBag.bag.material === 'FABRIC' ? 'fabric' : 'hard shell'} bag tare
                      </>
                    )
                  ) : overVolumeRiskBag ? (
                    isFr ? (
                      <>
                        {overVolumeRiskBag.bag.label} : ~{overVolumeRiskBag.volumeStatus.displayPackedVolume} / {overVolumeRiskBag.volumeStatus.displayCapacityVolume} est. ({overVolumeRiskBag.volumeStatus.formattedPct})
                      </>
                    ) : (
                      <>
                        {overVolumeRiskBag.bag.label}: ~{overVolumeRiskBag.volumeStatus.displayPackedVolume} / {overVolumeRiskBag.volumeStatus.displayCapacityVolume} est. ({overVolumeRiskBag.volumeStatus.formattedPct})
                      </>
                    )
                  ) : null}
                </span>
              </div>
              <p className="text-xs mt-0.5 opacity-90 leading-relaxed">
                {combinedCabinStatus && (combinedCabinStatus.isOverweight || combinedCabinStatus.isNearLimit)
                  ? isFr
                    ? `${combinedCabinStatus.policy.note} Déplacez des articles vers un bagage enregistré${lightestBag && lightestBag.bag.type === 'CHECKED' ? ` (${lightestBag.bag.label})` : ''} ou allégez vos sacs de cabine.`
                    : `${combinedCabinStatus.policy.note} Shift items to a checked bag${lightestBag && lightestBag.bag.type === 'CHECKED' ? ` (${lightestBag.bag.label})` : ''} or lighten your cabin bags.`
                  : !overweightRiskBag && overVolumeRiskBag
                    ? isFr
                      ? `Le volume estimé dépasse ou approche la capacité de ${overVolumeRiskBag.bag.label}. Rééquilibrez des articles encombrants vers un autre bagage.`
                      : `Estimated packed volume exceeds or nears ${overVolumeRiskBag.bag.label} capacity. Rebalance bulky items into another bag.`
                    : isFr
                      ? isFlight
                        ? `Les grands transporteurs facturent de 100 $ à 150 $ pour les bagages en surpoids. Déplacez des articles denses vers ${lightestBag?.bag.label || 'un autre bagage'} pour éviter ces frais.`
                        : `Déplacez des articles denses vers ${lightestBag?.bag.label || 'un autre bagage'} pour garder vos bagages légers et conformes aux limites.`
                      : isFlight
                        ? `Major airlines charge $100–$150 fees for bags over limits. Shift dense items into ${lightestBag?.bag.label || 'another bag'} to avoid overweight fees.`
                        : `Shift dense items into ${lightestBag?.bag.label || 'another bag'} to keep your luggage easy to manage and within limits.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={handleOpenRebalance}
              className={`h-9 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95 ${
                isPro
                  ? 'bg-purple-600 hover:bg-purple-700 text-white'
                  : 'bg-amber-400 hover:bg-amber-500 text-purple-950'
              }`}
            >
              <Scale className="w-4 h-4" />
              <span>
                {isFr
                  ? (isPro ? 'Rééquilibrer les bagages' : 'Rééquilibrer (essai 7 jours)')
                  : (isPro ? 'Rebalance Bags' : 'Rebalance (7-Day Trial)')}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* ANA / JAL Combined Cabin Weight Pool Indicator */}
      {combinedCabinStatus && (
        <div className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
          combinedCabinStatus.isOverweight
            ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/70 text-rose-950 dark:text-rose-200'
            : combinedCabinStatus.isNearLimit
              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70 text-amber-950 dark:text-amber-200'
              : 'bg-purple-50/70 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800/70 text-purple-950 dark:text-purple-200'
        }`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <Scale className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <div className="min-w-0">
              <span className="font-extrabold">
                {isFr
                  ? `Pool cabine combiné (${combinedCabinStatus.policy.airlineLabel}) : `
                  : `Combined Cabin Pool (${combinedCabinStatus.policy.airlineLabel}): `}
                {combinedCabinStatus.displayTotalWeight} / {combinedCabinStatus.displayLimit} ({combinedCabinStatus.formattedPct})
              </span>
              <p className="text-[11px] opacity-85 leading-snug">
                {combinedCabinStatus.policy.note}
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full shrink-0 self-start sm:self-center ${
            combinedCabinStatus.isOverweight
              ? 'bg-rose-600 text-white'
              : combinedCabinStatus.isNearLimit
                ? 'bg-amber-500 text-white'
                : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
          }`}>
            {combinedCabinStatus.isOverweight
              ? (isFr ? `+${combinedCabinStatus.overweightAmountDisplay.toFixed(1)} ${combinedCabinStatus.unitLabel} en excès` : `+${combinedCabinStatus.overweightAmountDisplay.toFixed(1)} ${combinedCabinStatus.unitLabel} over`)
              : isFr ? 'Combiné conforme' : 'Combined OK'}
          </span>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. VISUAL BAG SELECTOR CARDS                                   */}
      {/* ============================================================== */}
      <div className="space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {isFr ? 'Sélectionnez un bagage à préparer et gérer :' : 'Select Bag to Pack & Manage Items:'}
          </label>
          {trip.bags.length >= 2 && (
            <button
              type="button"
              onClick={handleOpenRebalance}
              className="h-8 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 dark:hover:bg-purple-950/50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
              title={isFr ? 'Examiner les transferts d’articles suggérés entre vos bagages' : 'Review suggested item shifts across your bags'}
            >
              <Scale className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>{isFr ? 'Rééquilibrer les bagages' : 'Rebalance Bags'}</span>
              {!isProOrLoading && (
                <span className="text-[9px] font-black uppercase bg-amber-400 text-purple-950 px-1.5 py-0.2 rounded-md">
                  Silver+
                </span>
              )}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {trip.bags.map((bag) => {
            const isSelected = activeBag?.id === bag.id;
            const bagTotal = bag.items.length;
            const bagPacked = bag.items.filter((i) => i.isPacked).length;
            const bagStatus = bagWeightAnalysis.find((s) => s.bag.id === bag.id);
            const dispWeight = bagStatus?.displayWeightNum ?? 0;
            const dispEmpty = bagStatus?.displayTareNum ?? 0;
            const limit = bagStatus?.capNum ?? getBagWeightCap(bag);
            const bagHasNoWeightLimit = bagStatus ? bagStatus.hasNoLimit : false;
            const bagMat = bag.material || (bag.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL');

            return (
              <div
                key={bag.id}
                onClick={() => setSelectedBagId(bag.id)}
                className={`p-4 rounded-3xl border-2 transition-all cursor-pointer relative flex flex-col justify-between ${
                  isSelected
                    ? 'border-purple-600 dark:border-purple-500 bg-white dark:bg-slate-900 shadow-md ring-2 ring-purple-600/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-900'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600'
                      }`}>
                        {getBagIcon(bag.type)}
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                          {bag.label}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                            {getBagTypeBadge(bag.type)}
                          </span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md flex items-center gap-0.5 ${
                            bagMat === 'HARD_SHELL'
                              ? 'bg-purple-100/80 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300'
                              : 'bg-indigo-100/80 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300'
                          }`}>
                            {bagMat === 'HARD_SHELL' ? <Shield className="w-2.5 h-2.5 text-purple-600 shrink-0" /> : <Layers className="w-2.5 h-2.5 text-indigo-500 shrink-0" />}
                            <span>
                              {bagMat === 'HARD_SHELL' ? (isFr ? 'Rigide' : 'Hard') : (isFr ? 'Tissu' : 'Fabric')} · {dispEmpty.toFixed(1)} {unitLabel}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Edit Bag button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBagToEdit(bag);
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50 cursor-pointer"
                      title={isFr ? 'Modifier le nom, la coque ou la tare' : 'Edit bag name, shell or tare weight'}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Traveler badge */}
                  {bag.assignedTo && (
                    <div className="mt-2 flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <User className="w-3 h-3 text-purple-500" />
                      <span>{bag.assignedTo}</span>
                    </div>
                  )}
                </div>

                {/* Weight, Estimated Volume & Progress */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    {bagHasNoWeightLimit ? (
                      <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 block tabular-nums">
                        {dispWeight.toFixed(1)} {unitLabel}{' '}
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          ({getNoLimitNote()})
                        </span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 block tabular-nums">
                        {dispWeight.toFixed(1)} {unitLabel} / {limit} {unitLabel}{' '}
                        {bagStatus?.isCombinedCabinCap
                          ? (isFr ? 'pool cabine combiné' : 'combined cabin pool')
                          : (isFr ? 'max' : 'cap')}
                      </span>
                    )}
                    <span className="text-[9px] text-slate-400 font-medium block">
                      {isFr
                        ? `incl. bagage ${dispEmpty.toFixed(1)} ${unitLabel} (est.)`
                        : `incl. ${dispEmpty.toFixed(1)} ${unitLabel} bag (est.)`}
                    </span>
                    {bagStatus?.volumeStatus && (
                      <span className={`text-[10px] font-bold block mt-0.5 tabular-nums ${
                        bagStatus.volumeStatus.isOverCapacity
                          ? 'text-rose-600 dark:text-rose-400'
                          : bagStatus.volumeStatus.isNearCapacity
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}>
                        {isFr ? 'Vol. est. :' : 'Est. vol:'} {bagStatus.volumeStatus.displayPackedVolume} / {bagStatus.volumeStatus.displayCapacityVolume} ({bagStatus.volumeStatus.formattedPct})
                      </span>
                    )}
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                    bagPacked === bagTotal && bagTotal > 0
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}>
                    {bagPacked}/{bagTotal} {isFr ? 'emballés' : 'packed'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {trip.bags.length === 0 && (
          <div className="rounded-3xl border-2 border-dashed border-purple-200 dark:border-purple-850 p-8 text-center bg-purple-50/40 dark:bg-purple-950/20 my-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center text-purple-600 dark:text-purple-300 mb-3 shadow-xs">
              <Luggage className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-slate-800 dark:text-white text-base">
              {isFr ? 'Aucun bagage ajouté à ce voyage pour l’instant' : 'No bags added to this trip yet'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-5 max-w-sm mx-auto">
              {isFr
                ? `Ajoutez un bagage à main, un sac personnel ou une valise enregistrée pour commencer à emballer et ${isFlight ? 'vérifier les limites des transporteurs aériens' : 'vérifier les limites de poids'}.`
                : `Add a carry-on roller, personal backpack, or checked suitcase to start packing and ${isFlight ? 'checking airline weight limits' : 'checking luggage weight limits'}.`}
            </p>
            <button
              onClick={handleOpenAddBagSafe}
              className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-purple-600/25 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isFr ? 'Ajouter votre premier bagage' : 'Add Your First Bag'}</span>
            </button>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 3. ACTIVE BAG ITEM PACKING CHECKLIST                           */}
      {/* ============================================================== */}
      {activeBag && (
        <div className="rounded-3xl border border-purple-200/90 dark:border-purple-900/80 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-md space-y-5">
          {/* Active Bag Overview Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-purple-50 dark:border-purple-950/60">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/70 border border-purple-100 dark:border-purple-900/60 flex items-center justify-center shrink-0">
                {getBagIcon(activeBag.type)}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {activeBag.label}
                  </h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                    {getBagTypeBadge(activeBag.type)}
                  </span>
                  {activeBag.assignedTo && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {isFr ? 'Préparateur :' : 'Packer:'} {activeBag.assignedTo}
                    </span>
                  )}

                  {/* 1-Click Shell Switcher */}
                  <div className="flex items-center gap-0.5 bg-purple-50/80 dark:bg-slate-800 p-0.5 rounded-xl border border-purple-200/80 dark:border-purple-900/60">
                    <button
                      type="button"
                      onClick={() => handleQuickUpdateMaterial(activeBag, 'HARD_SHELL')}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        (activeBag.material || (activeBag.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL')) === 'HARD_SHELL'
                          ? 'bg-purple-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                      }`}
                      title={isFr ? `Passer à la coque rigide (tare par défaut : ${getTareDisplay(activeBag.type, 'HARD_SHELL')})` : `Switch to Hard Shell (preset tare: ${getTareDisplay(activeBag.type, 'HARD_SHELL')})`}
                    >
                      <Shield className="w-2.5 h-2.5" />
                      <span>{isFr ? 'Coque rigide' : 'Hard Shell'} ({getTareDisplay(activeBag.type, 'HARD_SHELL')})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickUpdateMaterial(activeBag, 'FABRIC')}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        (activeBag.material || (activeBag.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL')) === 'FABRIC'
                          ? 'bg-purple-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                      }`}
                      title={isFr ? `Passer au bagage en tissu (tare par défaut : ${getTareDisplay(activeBag.type, 'FABRIC')})` : `Switch to Fabric Bag (preset tare: ${getTareDisplay(activeBag.type, 'FABRIC')})`}
                    >
                      <Layers className="w-2.5 h-2.5" />
                      <span>{isFr ? 'Tissu' : 'Fabric'} ({getTareDisplay(activeBag.type, 'FABRIC')})</span>
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isFr ? (
                    <>
                      {activeBag.items.filter((i) => i.isPacked).length} sur {activeBag.items.length}{' '}
                      {activeBag.items.length === 1 ? 'article emballé' : 'articles emballés'} dans ce bagage
                    </>
                  ) : (
                    <>
                      {activeBag.items.filter((i) => i.isPacked).length} of {activeBag.items.length}{' '}
                      {activeBag.items.length === 1 ? 'item' : 'items'} packed in this bag
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Bag Actions: QR Recovery Tag & Delete Bag */}
            <div className="flex items-center gap-2 self-start sm:self-center">
              <button
                type="button"
                onClick={() => handleOpenQrTagSafe(activeBag)}
                className="h-8 px-3 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-100 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                title={
                  isFr
                    ? (isPro ? 'Générer une étiquette QR d’urgence imprimable' : 'Prévisualiser l’étiquette bagage QR d’urgence (aperçu filigrané)')
                    : (isPro ? 'Generate printable emergency QR luggage tag' : 'Preview emergency QR luggage tag (watermarked preview)')
                }
              >
                <QrCode className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{isFr ? 'Étiquette QR' : 'QR Tag'}</span>
                {!isPro && (
                  <span className="inline-flex items-center bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 font-black text-[9px] px-1.5 py-0.2 rounded shadow-2xs">
                    {isFr ? 'APERÇU' : 'PREVIEW'}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setBagToEdit(activeBag)}
                className="h-8 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 cursor-pointer flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                <span>{isFr ? 'Modifier' : 'Edit'}</span>
              </button>

              {trip.bags.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeBagFromTrip(trip.id, activeBag.id)}
                  className="w-8 h-8 rounded-xl border border-rose-200 text-rose-500 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                  title={isFr ? 'Supprimer ce bagage' : 'Remove this bag'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Weight Indicator Bar */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-purple-600" />
                <span>{isFr ? 'Poids total des bagages (tare valise + contenu)' : 'Total Luggage Weight (Suitcase Tare + Contents)'}</span>
              </span>
              <span className="font-black text-slate-900 dark:text-white">
                {activeBagHasNoWeightLimit ? (
                  <>
                    {activeDisplayWeight.toFixed(1)} {unitLabel}{' '}
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      ({getNoLimitNote()})
                    </span>
                  </>
                ) : (
                  <>
                    {activeDisplayWeight.toFixed(1)} {unitLabel}{' '}
                    <span className="font-normal text-slate-400">
                      / {activeWeightCap} {unitLabel}{' '}
                      {activeBagStatus?.isCombinedCabinCap
                        ? (isFr ? 'pool cabine combiné (cabine + personnel)' : 'combined cabin pool (Carry-On + Personal Item)')
                        : `${isFr ? 'max' : 'cap'} ${activeBag?.type === 'CARRY_ON' ? `(${carrierCarryOnPolicy.label})` : ''}`}
                    </span>
                  </>
                )}
              </span>
            </div>
            {activeBagStatus?.isCombinedCabinCap && combinedCabinStatus && (
              <div className="flex items-center justify-between text-[11px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-950/40 px-2.5 py-1 rounded-lg border border-indigo-200/70 dark:border-indigo-800/60">
                <span>
                  {isFr
                    ? `Total combiné cabine + personnel (${combinedCabinStatus.policy.airlineLabel})`
                    : `Combined Carry-On + Personal Pool (${combinedCabinStatus.policy.airlineLabel})`}
                </span>
                <span className={combinedCabinStatus.isOverweight ? 'text-rose-600 dark:text-rose-400 font-black tabular-nums' : 'tabular-nums'}>
                  {combinedCabinStatus.displayTotalWeight} / {combinedCabinStatus.displayLimit}
                </span>
              </div>
            )}

            <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  activeBagHasNoWeightLimit
                    ? 'bg-purple-600 dark:bg-purple-500'
                    : isOverweight
                    ? 'bg-rose-500'
                    : isNearLimit
                    ? 'bg-amber-500'
                    : 'bg-purple-600'
                }`}
                style={{ width: `${Math.min(weightPct, 100)}%` }}
              />
            </div>

            {/* Weight Breakdown: Tare + Items */}
            <div className="flex items-center justify-between flex-wrap gap-2 pt-1 text-[11px] border-t border-slate-200/60 dark:border-slate-700/60">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300">
                  <Luggage className="w-3 h-3 text-purple-600" />
                  <span>
                    {isFr ? 'Valise :' : 'Suitcase:'} <strong>{activeDisplayTare.toFixed(1)} {unitLabel}</strong> (
                    {activeBag.material === 'FABRIC' ? (isFr ? 'Tissu' : 'Fabric') : (isFr ? 'Coque rigide' : 'Hard Shell')})
                  </span>
                </span>
                <span className="text-slate-400 font-bold">+</span>
                <span className="inline-flex items-center gap-1 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300">
                  <FolderCheck className="w-3 h-3 text-indigo-500" />
                  <span>{isFr ? 'Contenu :' : 'Contents:'} <strong>{activeDisplayItems.toFixed(1)} {unitLabel}</strong></span>
                </span>
                <span className="text-slate-400 font-bold">=</span>
                <span className="inline-flex items-center gap-1 bg-purple-100 dark:bg-purple-950 px-2 py-0.5 rounded-md font-extrabold text-purple-900 dark:text-purple-200">
                  <span>{activeDisplayWeight.toFixed(1)} {unitLabel}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setBagToEdit(activeBag)}
                className="text-[10px] text-purple-600 dark:text-purple-400 hover:underline font-bold cursor-pointer ml-auto flex items-center gap-1"
              >
                <Edit3 className="w-2.5 h-2.5" />
                <span>{isFr ? 'Ajuster tare / capacité (L)' : 'Adjust Empty Tare / Capacity (L)'}</span>
              </button>
            </div>

            {/* Estimated Packed Volume Meter */}
            {activeVolumeStatus && (
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Box className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>
                      {isFr
                        ? 'Volume emballé estimé (articles estimés en litres)'
                        : 'Estimated Packed Volume (est. item litres vs bag)'}
                    </span>
                  </span>
                  <span className="font-black text-slate-900 dark:text-white tabular-nums">
                    ~{activeVolumeStatus.displayPackedVolume}{' '}
                    <span className="font-normal text-slate-400">
                      / {activeVolumeStatus.displayCapacityVolume} ({activeVolumeStatus.formattedPct})
                    </span>
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      activeVolumeStatus.isOverCapacity
                        ? 'bg-rose-500'
                        : activeVolumeStatus.isNearCapacity
                          ? 'bg-amber-500'
                          : 'bg-indigo-500'
                    }`}
                    style={{ width: `${Math.min(activeVolumeStatus.pct, 100)}%` }}
                  />
                </div>

                {activeVolumeStatus.statusWarning && (
                  <p className={`text-xs font-semibold flex items-center gap-1 ${
                    activeVolumeStatus.isOverCapacity ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'
                  }`}>
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{activeVolumeStatus.statusWarning}</span>
                  </p>
                )}
              </div>
            )}

            {activeBagHasNoWeightLimit && (
              <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-[11px] text-purple-950 dark:text-purple-200 flex items-start gap-2">
                <Info className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p>
                    <strong className="text-purple-900 dark:text-purple-100 font-bold">
                      {isFr
                        ? trip.travelType === 'TRAIN'
                          ? 'Franchise bagage à main ferroviaire : '
                          : trip.travelType === 'BUS'
                            ? 'Franchise bagage autocar : '
                            : trip.travelType === 'CRUISE'
                              ? 'Franchise bagage croisière : '
                              : trip.travelType === 'CAR'
                                ? 'Capacité coffre véhicule : '
                                : `Franchise cabine ${trip.companyName || 'compagnie'} : `
                        : trip.travelType === 'TRAIN'
                          ? 'Rail Carry-On Allowance: '
                          : trip.travelType === 'BUS'
                            ? 'Bus Luggage Allowance: '
                            : trip.travelType === 'CRUISE'
                              ? 'Cruise Baggage Allowance: '
                              : trip.travelType === 'CAR'
                                ? 'Vehicle Cargo Allowance: '
                                : `${trip.companyName || 'Airline'} Carry-On Allowance: `}
                    </strong>
                    {carrierCarryOnPolicy.note || (isFr ? 'Aucune limite de poids' : 'No weight limit')}.
                  </p>
                  <p className="text-purple-800/80 dark:text-purple-300/80 text-[10px]">
                    {isFr ? 'Dimensions indicatives : ' : 'Dimensional guidance: '}
                    <strong>{carrierCarryOnPolicy.dimensions}</strong>{' '}
                    {isFr
                      ? isFlight
                        ? '(doit être assez léger pour être rangé seul dans le coffre supérieur).'
                        : trip.travelType === 'CAR'
                          ? '(coffre du véhicule / espace chargement).'
                          : trip.travelType === 'CRUISE'
                            ? '(doit passer le gabarit de sécurité au terminal et se ranger en cabine).'
                            : trip.travelType === 'BUS'
                              ? '(rangement sous le siège ou en soute).'
                              : '(doit pouvoir être soulevé seul dans le porte-bagages du train).'
                      : isFlight
                        ? '(must be light enough to store in overhead without assistance).'
                        : trip.travelType === 'CAR'
                          ? '(vehicle trunk / cargo space).'
                          : trip.travelType === 'CRUISE'
                            ? '(must fit through terminal screening sizer and stow in stateroom).'
                            : trip.travelType === 'BUS'
                              ? '(under-seat or cargo hold storage).'
                              : '(must be liftable into train luggage rack unassisted).'}
                  </p>
                </div>
              </div>
            )}

            {!activeBagHasNoWeightLimit && isOverweight && (
              <p className="text-xs text-rose-600 font-semibold flex items-center gap-1 pt-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isFr
                    ? `Attention : dépasse la franchise standard de ${activeWeightCap} ${unitLabel} ! Des frais supplémentaires peuvent s’appliquer.`
                    : `Warning: Exceeds standard ${activeWeightCap} ${unitLabel} allowance! Surcharges may apply.`}
                </span>
              </p>
            )}

            {activeBag.type === 'CARRY_ON' && isFlight && (() => {
              const liquidRegion = inferDepartureLiquidRegion(trip.originCity);
              return (
                <p className="text-[11px] text-purple-700 dark:text-purple-300 flex items-center gap-1 pt-0.5 font-medium">
                  <Droplets className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span>
                    {isFr
                      ? liquidRegion === 'CA'
                        ? 'Règle ACSTA (Canada) : les liquides, aérosols, gels et aliments non solides doivent être ≤ 100 mL (100 g) dans 1 sac transparent refermable d’au plus 1 L (médicaments et lait pour bébé exemptés ; décision finale aux agents).'
                        : liquidRegion === 'US'
                          ? 'Règle TSA 3-1-1 (É.-U.) : les liquides, gels et aérosols doivent être ≤ 3,4 oz liq. (100 mL) dans 1 sac transparent d’un quart de gallon (médicaments et lait pour bébé exemptés ; décision finale aux agents).'
                          : 'Liquides en cabine : ≤ 100 mL / 3,4 oz liq. dans 1 sac transparent refermable de 1 L (ACSTA Canada) ou 1 quart (TSA É.-U.). Liquides médicaux et pour bébé exemptés ; les agents décident.'
                      : liquidRegion === 'CA'
                        ? 'Canada CATSA Rule: Liquids, aerosols, gels & non-solid foods must be ≤ 100 mL (100 g) inside 1 clear, closed, resealable 1 L bag (medications/baby formula exempt; officers have final authority).'
                        : liquidRegion === 'US'
                          ? 'US TSA 3-1-1 Rule: Liquids, gels & aerosols must be ≤ 3.4 fl oz (100 mL) inside 1 clear quart-sized zip-top bag (medications/baby formula exempt; officers have final authority).'
                          : 'Carry-On Liquids: ≤ 3.4 fl oz / 100 mL in 1 clear quart zip-top bag (US TSA) or 1 clear resealable 1 L bag (Canada CATSA). Medical & infant liquids exempt; screening officers decide.'}
                  </span>
                </p>
              );
            })()}
          </div>

          {/* Quick Add Item Bar */}
          <form onSubmit={handleQuickAdd} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              required
              value={quickItemInput}
              onChange={(e) => setQuickItemInput(e.target.value)}
              placeholder={
                isFr
                  ? `Ajouter un article dans ${activeBag.label} (ex. Brosse à dents, Pull, Passeport)...`
                  : `Add an item to ${activeBag.label} (e.g. Toothbrush, Hoodie, Passport)...`
              }
              className="flex-1 h-10 px-3.5 text-xs rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 shadow-2xs"
            />

            <select
              value={quickItemCategory}
              onChange={(e) => setQuickItemCategory(e.target.value)}
              aria-label={isFr ? 'Compartiment de l’article' : 'Item Compartment'}
              className="h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-hidden cursor-pointer"
            >
              <option value={isFr ? 'Compartiment principal' : 'Main Compartment'}>
                {isFr ? 'Compartiment principal' : 'Main Compartment'}
              </option>
              <option value={isFr ? 'Poche avant à glissière' : 'Front Zipper Pocket'}>
                {isFr ? 'Poche avant' : 'Front Pocket'}
              </option>
              <option value={isFr ? 'Trousse de toilette' : 'Toiletry Pouch'}>
                {isFr ? 'Trousse de toilette' : 'Toiletry Pouch'}
              </option>
              <option value={isFr ? 'Pochette portable' : 'Laptop Sleeve'}>
                {isFr ? 'Pochette portable' : 'Laptop Sleeve'}
              </option>
              <option value={isFr ? 'Compartiment chaussures' : 'Shoe Compartment'}>
                {isFr ? 'Compartiment chaussures' : 'Shoe Compartment'}
              </option>
            </select>

            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/20 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{isFr ? 'Ajouter' : 'Add Item'}</span>
            </button>
          </form>

          {/* Quick Suggestions Chips */}
          {quickSuggestions.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] uppercase font-bold text-slate-400">
                {isFr ? 'Suggestions :' : 'Suggestions:'}
              </span>
              {quickSuggestions.map((sug, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() =>
                    addItemToBag(
                      trip.id,
                      activeBag.id,
                      sug,
                      isFr ? 'Compartiment principal' : 'Main Compartment',
                      1,
                      activeBag.assignedTo
                    )
                  }
                  className="h-6 px-2 text-[11px] font-semibold rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 hover:bg-purple-100 cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-2.5 h-2.5" />
                  <span>{sug}</span>
                </button>
              ))}
            </div>
          )}

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isFr ? 'Rechercher dans ce bagage...' : 'Search items in this bag...'}
                className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-hidden focus:border-purple-500"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0 self-end sm:self-center">
              {(['all', 'unpacked', 'packed'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setFilterMode(m)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    filterMode === m
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-purple-600'
                  }`}
                >
                  {isFr
                    ? m === 'all' ? 'Tout' : m === 'unpacked' ? 'À emballer' : 'Emballés'
                    : m === 'all' ? 'All' : m === 'unpacked' ? 'Unpacked' : 'Packed'}
                </button>
              ))}
            </div>
          </div>

          {/* Packing Items List */}
          <div className="space-y-2 pt-2">
            {activeBag.items.length === 0 ? (
              <div className="p-8 text-center rounded-3xl border-2 border-dashed border-purple-200 dark:border-purple-900/60 bg-purple-50/20 dark:bg-purple-950/10 flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-300 flex items-center justify-center mb-3">
                  <Luggage className="w-6 h-6" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {isFr ? `${activeBag.label} est actuellement vide` : `${activeBag.label} is currently empty`}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
                  {isFr
                    ? 'Saisissez un article ci-dessus, touchez une suggestion rapide ou chargez un préréglage.'
                    : 'Type an item in the bar above, tap one of the quick suggestions, or load a curated packing preset.'}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPresetsModal(true)}
                    className="h-8 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer"
                  >
                    <FolderCheck className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Parcourir les préréglages' : 'Browse Packing Presets'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddItemModal(true)}
                    className="h-8 px-3.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-750 text-purple-950 dark:text-purple-200 font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Article personnalisé' : 'Custom Item Details'}</span>
                  </button>
                </div>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
                {isFr
                  ? `Aucun article ne correspond à votre recherche. Utilisez la barre ci-dessus pour ajouter des articles dans ${activeBag.label}.`
                  : `No items match your search & filter. Use the input above to add items to ${activeBag.label}.`}
              </div>
            ) : (
              filteredItems.map((item) => (
                <div
                  key={item.id}
                  className={`p-3 rounded-2xl border transition-all flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 ${
                    item.isPacked
                      ? 'bg-purple-50/40 dark:bg-purple-950/20 border-purple-100 dark:border-purple-950/40'
                      : 'bg-white dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 hover:border-purple-200'
                  }`}
                >
                  {/* Item Checkbox & Name */}
                  <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1 basis-[210px]">
                    <button
                      type="button"
                      onClick={() => toggleItemPacked(trip.id, activeBag.id, item.id)}
                      className={`mt-0.5 sm:mt-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        item.isPacked
                          ? 'bg-purple-600 border-purple-600 text-white shadow-xs'
                          : 'border-slate-300 dark:border-slate-600 hover:border-purple-500 bg-white dark:bg-slate-900'
                      }`}
                      title={item.isPacked ? (isFr ? 'Marquer comme non emballé' : 'Mark unpacked') : (isFr ? 'Marquer comme emballé' : 'Mark packed')}
                    >
                      {item.isPacked && <Check className="w-4 h-4 stroke-[3]" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className={`text-xs font-bold leading-snug break-words ${
                          item.isPacked ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
                        }`}>
                          {item.name}
                        </p>
                        {isFlight && (() => {
                          const liquidRegion = inferDepartureLiquidRegion(trip.originCity);
                          const lq = scanItemForLiquids(item.name, activeBag.type, liquidRegion, lang);
                          if (!lq.isLiquid) return null;
                          if (lq.status === 'NON_COMPLIANT') {
                            return (
                              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-900 inline-flex items-center gap-1 max-w-full leading-tight" title={lq.alertMessage}>
                                <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                                <span>{lq.badgeLabel || (isFr ? 'Dépasse 100 ml — bagages enregistrés seulement' : 'Exceeds 100 mL — checked bags only')}</span>
                              </span>
                            );
                          }
                          if (lq.status === 'COMPLIANT') {
                            return (
                              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                <Check className="w-2.5 h-2.5 stroke-[3] shrink-0" />
                                <span>{lq.badgeLabel || getLiquidsPassLabel(isFr)}</span>
                              </span>
                            );
                          }
                          if (lq.status === 'CHECKED_PERMITTED') {
                            return (
                              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-semibold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                <Droplets className="w-2.5 h-2.5 shrink-0" />
                                <span>{lq.badgeLabel || (isFr ? 'Liquide en soute' : 'Checked Liquid')}</span>
                              </span>
                            );
                          }
                          return (
                            <span className="px-1.5 py-0.5 rounded-md text-[9px] font-semibold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                              <Droplets className="w-2.5 h-2.5 shrink-0" />
                              <span>{lq.badgeLabel || (isFr ? '≤100 ml / 3,4 oz' : '≤100 mL / 3.4 fl oz')}</span>
                            </span>
                          );
                        })()}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
                        <span>{item.location}</span>
                        {item.packedFor && <span>· {isFr ? 'Pour :' : 'For:'} {item.packedFor}</span>}
                        {(() => {
                          const dispNum = getItemDisplayedWeight(item, weightUnit);
                          const dispVol = getItemDisplayedVolumeLiters(item);
                          if (dispNum <= 0 && dispVol <= 0) return null;
                          const dispW = dispNum > 0 ? `${dispNum.toFixed(1)} ${unitLabel}` : '';
                          const dispV = dispVol > 0 ? `${dispVol.toFixed(1)} L` : '';
                          return (
                            <span className="font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.2 rounded tabular-nums">
                              {[dispW, dispV].filter(Boolean).join(' · ')} {isFr ? 'est.' : 'est.'}
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                  </div>

                  {/* Quantity Stepper & Delete */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => updateItemQuantity(trip.id, activeBag.id, item.id, Math.max(1, item.quantity - 1))}
                        className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                        title={isFr ? 'Diminuer la quantité' : 'Decrease quantity'}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black px-1.5 min-w-[20px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateItemQuantity(trip.id, activeBag.id, item.id, item.quantity + 1)}
                        className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                        title={isFr ? 'Augmenter la quantité' : 'Increase quantity'}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(trip.id, activeBag.id, item.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                      title={isFr ? 'Supprimer l’article' : 'Remove item'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Bottom Actions: Reset Checklist */}
          {activeBag.items.length > 0 && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                {isFr ? (
                  <>
                    {activeBag.items.filter((i) => i.isPacked).length} sur {activeBag.items.length}{' '}
                    {activeBag.items.length === 1 ? 'article coché' : 'articles cochés'}
                  </>
                ) : (
                  <>
                    {activeBag.items.filter((i) => i.isPacked).length} of {activeBag.items.length}{' '}
                    {activeBag.items.length === 1 ? 'item' : 'items'} checked
                  </>
                )}
              </span>

              <button
                type="button"
                onClick={() => resetAllPacked(trip.id)}
                className="h-8 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-600 dark:text-slate-400 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isFr ? 'Réinitialiser les cases' : 'Reset Checkboxes'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* MODALS: EDIT BAG, QR TAG, PRESETS, ADD ITEM                   */}
      {/* ============================================================== */}
      {bagToEdit && (
        <EditBagDialog
          isOpen={!!bagToEdit}
          onClose={() => setBagToEdit(null)}
          bag={bagToEdit}
          tripId={trip.id}
          familyMembers={trip.familyMembers || []}
          weightUnit={weightUnit}
        />
      )}

      {showQrModalForBag && (
        <LuggageQrTagModal
          isOpen={!!showQrModalForBag}
          onClose={() => setShowQrModalForBag(null)}
          trip={trip}
          bag={showQrModalForBag}
        />
      )}

      {showPresetsModal && trip.bags[0] && (
        <PackingPresetsModal
          isOpen={showPresetsModal}
          onClose={() => setShowPresetsModal(false)}
          trip={trip}
          targetBag={activeBag || trip.bags[0]}
        />
      )}

      {showTarePresetsModal && (
        <TarePresetsModal
          isOpen={showTarePresetsModal}
          onClose={() => setShowTarePresetsModal(false)}
          weightUnit={weightUnit}
          trip={trip}
        />
      )}

      {showAddItemModal && activeBag && (
        <AddItemDialog
          isOpen={showAddItemModal}
          bag={activeBag}
          trip={trip}
          onClose={() => setShowAddItemModal(false)}
        />
      )}

      {/* Itemized Printable Packing List & Manifest Modal */}
      <PrintPackingListModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        trip={trip}
      />

      {/* Share Packing List Modal */}
      <SharePackingListModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        trip={trip}
        onOpenReferral={onOpenReferral}
      />

      {/* Rebalance Bags Modal (Silver+) */}
      {showRebalanceModal && (
        <RebalanceBagsModal
          isOpen={showRebalanceModal}
          onClose={() => setShowRebalanceModal(false)}
          trip={trip}
        />
      )}

      {/* Feature Upgrade Modal for Free Users */}
      {showRebalanceUpgradeModal && (
        <RebalanceUpgradeModal
          isOpen={showRebalanceUpgradeModal}
          onClose={() => setShowRebalanceUpgradeModal(false)}
          onSeePlans={() =>
            openPaywall(
              isFr
                ? `La fonction Rééquilibrer les bagages est incluse avec Silver (1,99 $ CA/mois ou 19,99 $ CA/an). ${activeFeeMath} ${activeTrialTerms}`
                : `Rebalance Bags is included on Silver (CA$1.99/mo or CA$19.99/yr). ${FEE_MATH_STATEMENT} ${TRIAL_TERMS_EXACT}`,
              { defaultShowPlans: true, context: 'feature_unlock' }
            )
          }
        />
      )}
      {/* Personal Items Library Modal */}
      <PersonalItemsModal
        isOpen={showPersonalItemsModal}
        onClose={() => setShowPersonalItemsModal(false)}
        trip={trip}
        defaultBagId={activeBag?.id}
      />
    </div>
  );
};
