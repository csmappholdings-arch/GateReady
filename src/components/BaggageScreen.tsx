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
import { TRIAL_CTA_LABEL_ZH, TRIAL_TERMS_EXACT_ZH, FEE_MATH_STATEMENT_ZH } from '../i18n/faqZh';
import { getBagTypeLabelFr } from '../i18n/appFr';
import { getBagTypeLabelZh } from '../i18n/appZh';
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
    resetAllPacked,
    updateTripDetails
  } = usePacking();
  const { isPro, canAddBag, openPaywall } = useSubscription();
  const { loading: authLoading, hasCachedAuth } = useAuth();
  const { lang, isFr, isZh, pick } = useLanguage();
  const activeTrialCta = pick(TRIAL_CTA_LABEL, TRIAL_CTA_LABEL_FR, TRIAL_CTA_LABEL_ZH);
  const activeTrialTerms = pick(TRIAL_TERMS_EXACT, TRIAL_TERMS_EXACT_FR, TRIAL_TERMS_EXACT_ZH);
  const activeFeeMath = pick(FEE_MATH_STATEMENT, FEE_MATH_STATEMENT_FR, FEE_MATH_STATEMENT_ZH);
  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : isZh ? '磅' : 'lbs';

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
    pick('Main Compartment', 'Compartiment principal', '主隔层')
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
                message: pick(
                  'Pack an item or check your readiness score first. Suggest-first Rebalance Bags is included on Silver (CA$1.99/mo or CA$19.99/yr) and 7-day trial accounts.',
                  'Emballez d’abord un article ou consultez votre score de préparation. La fonction suggérée Rééquilibrer les bagages est incluse avec Silver (1,99 $ CA/mois ou 19,99 $ CA/an) et l’essai de 7 jours.',
                  '请先打包一件物品或查看您的准备就绪度评分。“智能重新分配行李”建议功能包含在 Silver（CA$1.99/月 或 CA$19.99/年）及 7 天试用账户中。'
                )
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
    if (isZh) {
      return getBagTypeLabelZh(type, trip.travelType);
    }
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
    if (isZh) {
      if (isCar) return '无车载重量限制';
      if (trip.travelType === 'TRAIN') return '铁路车厢无限重';
      if (trip.travelType === 'CRUISE') return '邮轮客舱无严格限重';
      if (trip.travelType === 'BUS') return '长途巴士无具体限重 · 座位下 / 行李舱';
      return `无特定航司重量限制 · ${trip.companyName || 'Air Canada'}`;
    }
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
        pick(
          `Free plan is limited to 2 bags total. Silver (from CA$1.99/mo) unlocks unlimited bags per trip. ${activeTrialCta} — ${activeTrialTerms}`,
          `Le forfait Free est limité à 2 bagages au total. Silver (dès 1,99 $ CA/mois) débloque les bagages illimités. ${activeTrialCta} — ${activeTrialTerms}`,
          `Free 免费版每个行程最多可添加 2 件行李。Silver（CA$1.99/月起）可解锁不限数量行李。${activeTrialCta} — ${activeTrialTerms}`
        ),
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
    const primary = trip.familyMembers?.[0] || pick('Traveler 1', 'Voyageur 1', '出行人 1');
    if (!isPro) {
      if (bundle === 'CHECKED_PLUS_CARRY') {
        openPaywall(
          pick(
            `Free plan allows 1 Checked Bag per trip (up to 2 bags total). Silver (from CA$1.99/mo) unlocks multiple checked bags. ${activeTrialCta} — ${activeTrialTerms}`,
            `Le forfait Free autorise 1 bagage enregistré par voyage (jusqu’à 2 bagages au total). Silver (dès 1,99 $ CA/mois) débloque plusieurs bagages enregistrés. ${activeTrialCta} — ${activeTrialTerms}`,
            `Free 免费版每次行程限 1 件托运行李（总计最多 2 件行李）。Silver（CA$1.99/月起）可解锁多件托运行李。${activeTrialCta} — ${activeTrialTerms}`
          ),
          { defaultShowPlans: true, context: 'bag_limit' }
        );
        return;
      }
      if (trip.bags.length >= 2) {
        openPaywall(
          pick(
            `Free plan is limited to 2 bags total. Silver (from CA$1.99/mo) unlocks unlimited bags per trip. ${activeTrialCta} — ${activeTrialTerms}`,
            `Le forfait Free est limité à 2 bagages au total. Silver (dès 1,99 $ CA/mois) débloque les bagages illimités. ${activeTrialCta} — ${activeTrialTerms}`,
            `Free 免费版最多可添加 2 件行李。Silver（CA$1.99/月起）可解锁不限数量行李。${activeTrialCta} — ${activeTrialTerms}`
          ),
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
      addBagToTrip(trip.id, 'CARRY_ON', pick('Carry-On Roller', 'Valise de cabine', '登机拉杆箱'), primary);
      if (trip.bags.length + 1 < 2) {
        const checkPersonal = canAddBag([...trip.bags, { id: 'temp', type: 'CARRY_ON' } as any], 'PERSONAL');
        if (checkPersonal.allowed) {
          addBagToTrip(trip.id, 'PERSONAL', pick('Personal Backpack', 'Sac à dos personnel', '随身个人背包'), primary);
        }
      }
    } else if (bundle === 'CHECKED_PLUS_CARRY') {
      if (!isPro) {
        openPaywall(
          pick(
            `Free plan allows 1 Checked Bag per trip (up to 2 bags total). Silver (from CA$1.99/mo) unlocks multiple checked bags. ${activeTrialCta} — ${activeTrialTerms}`,
            `Le forfait Free autorise 1 bagage enregistré par voyage (jusqu’à 2 bagages au total). Silver (dès 1,99 $ CA/mois) débloque plusieurs bagages enregistrés. ${activeTrialCta} — ${activeTrialTerms}`,
            `Free 免费版每次行程限 1 件托运行李（总计最多 2 件行李）。Silver（CA$1.99/月起）可解锁多件托运行李。${activeTrialCta} — ${activeTrialTerms}`
          ),
          { defaultShowPlans: true, context: 'bag_limit' }
        );
        return;
      }
      addBagToTrip(trip.id, 'CHECKED', pick('Checked Suitcase (50 lbs)', 'Valise enregistrée (50 lb)', '托运行李箱（50 磅 / 23 公斤）'), primary);
      addBagToTrip(trip.id, 'CARRY_ON', pick('Carry-On Roller', 'Valise de cabine', '登机拉杆箱'), primary);
    } else if (bundle === 'MINIMALIST') {
      const checkPersonal = canAddBag(trip.bags, 'PERSONAL');
      if (!checkPersonal.allowed) {
        openPaywall(checkPersonal.reason);
        return;
      }
      addBagToTrip(trip.id, 'PERSONAL', pick('Minimalist Backpack', 'Sac à dos minimaliste', '极简双肩包'), primary);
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
    return `${round1(lbs).toFixed(1)} ${unitLabel}`;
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
      activeBag.assignedTo || trip.familyMembers?.[0] || pick('Traveler 1', 'Voyageur 1', '出行人 1')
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
                  {pick('Luggage & Packing Inventory', 'Inventaire et bagages', '行李与打包清单')}
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  {pick(
                    isFlight ? 'TSA / CATSA & Tare Ready' : 'Tare & Weight Verified',
                    isFlight ? 'ACSTA / TSA et tare prêts' : 'Tare et poids vérifiés',
                    isFlight ? 'TSA / CATSA 液体校验与皮重已就绪' : '皮重与限重校验已就绪'
                  )}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {pick('Bags, Suitcase Scales & Packing Manifest', 'Bagages, balances et manifeste d’emballage', '行李箱称重估算与打包清单')}
              </h1>
            </div>
            <span className="text-xs font-black text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-950 px-2.5 py-0.5 rounded-full shrink-0">
              {trip.bags.length}{' '}
              {pick(
                trip.bags.length === 1 ? 'Bag Configured' : 'Bags Configured',
                trip.bags.length === 1 ? 'bagage configuré' : 'bagages configurés',
                '件已配置行李'
              )}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            {pick(
              isFlight
                ? 'Estimated weight meters, empty luggage tare deductions, TSA liquid regulation compliance, and airline overhead sizer auditing.'
                : trip.travelType === 'CAR'
                  ? 'Estimated weight meters, empty luggage tare deductions, and vehicle trunk & cargo space limits.'
                  : trip.travelType === 'TRAIN'
                    ? 'Estimated weight meters, empty luggage tare deductions, and rail coach luggage allowances.'
                    : trip.travelType === 'CRUISE'
                      ? 'Estimated weight meters, empty luggage tare deductions, and cruise stateroom baggage allowances.'
                      : 'Estimated weight meters, empty luggage tare deductions, and coach bus baggage limits.',
              isFlight
                ? 'Balances estimatives, déduction du poids à vide (tare), conformité des liquides ACSTA/TSA et vérification des gabarits en cabine.'
                : trip.travelType === 'CAR'
                  ? 'Balances estimatives, déduction du poids à vide (tare) et limites de chargement du coffre.'
                  : trip.travelType === 'TRAIN'
                    ? 'Balances estimatives, déduction du poids à vide (tare) et franchises de bagages en train.'
                    : trip.travelType === 'CRUISE'
                      ? 'Balances estimatives, déduction du poids à vide (tare) et franchises de cabine en croisière.'
                      : 'Balances estimatives, déduction du poids à vide (tare) et limites de bagages en autocar.',
              isFlight
                ? '重量估算仪表、空箱自重（皮重）扣除、TSA/CATSA 液体规定核查及登机箱尺寸限制校验。'
                : trip.travelType === 'CAR'
                  ? '重量估算仪表、空箱自重（皮重）扣除及汽车后备箱装载空间参考。'
                  : trip.travelType === 'TRAIN'
                    ? '重量估算仪表、空箱自重（皮重）扣除及铁路车厢行李携带额度参考。'
                    : trip.travelType === 'CRUISE'
                      ? '重量估算仪表、空箱自重（皮重）扣除及邮轮客舱行李携带额度参考。'
                      : '重量估算仪表、空箱自重（皮重）扣除及长途大巴行李限额参考。'
            )}
          </p>
        </div>

        {/* Action Buttons: Add Bag & Presets */}
        <div className="flex items-center gap-2 flex-wrap self-start sm:self-center">
          <button
            type="button"
            onClick={() => setShowTarePresetsModal(true)}
            className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title={pick('Configure empty luggage tare weights for Hard Shell & Fabric bags', 'Configurer le poids à vide (tare) des valises rigides et en tissu', '设置硬壳箱与布艺箱的空箱自重（皮重）')}
          >
            <Scale className="w-3.5 h-3.5 text-purple-600" />
            <span>{pick('Tare Presets', 'Poids à vide (tare)', '空箱皮重预设')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPersonalItemsModal(true)}
            className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title={pick('Manage your custom-weight personal items', 'Gérer vos articles avec poids personnalisés', '管理您的自定义重量常用物品')}
          >
            <Scale className="w-3.5 h-3.5 text-purple-600" />
            <span>{pick('My items', 'Mes articles', '我的物品')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPresetsModal(true)}
            className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title={pick('Apply ready-to-go packing presets and templates', 'Appliquer des modèles et trousses d’emballage prêts à l’emploi', '套用现成的打包场景模板与物品组合')}
          >
            <FolderCheck className="w-3.5 h-3.5 text-purple-600" />
            <span>{pick('Templates', 'Modèles', '打包模板')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPrintModal(true)}
            className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title={pick('Print complete itemized packing list and baggage manifest', 'Imprimer la liste complète d’articles et le manifeste des bagages', '打印完整分箱物品明细与行李清单')}
          >
            <Printer className="w-3.5 h-3.5 text-purple-600" />
            <span>{pick('Print List', 'Imprimer', '打印清单')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            title={pick('Share packing list link with friends & family', 'Partager le lien de la liste avec vos proches', '向亲友分享打包清单链接')}
          >
            <Share2 className="w-3.5 h-3.5 text-purple-600" />
            <span>{pick('Share List', 'Partager', '分享清单')}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddBagSafe}
            className="h-9 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-purple-600/25 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{pick('Add Bag', 'Ajouter un bagage', '添加行李')}</span>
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
                {pick(
                  `Free Plan: 2 Bags Included (${Math.min(trip.bags.length, 2)}/2 used)`,
                  `Forfait Free : 2 bagages inclus (${Math.min(trip.bags.length, 2)}/2 utilisés)`,
                  `Free 免费版：包含 2 件行李（已用 ${Math.min(trip.bags.length, 2)}/2）`
                )}
              </span>
              <p className="text-[11px] text-purple-800/80 dark:text-purple-300/80">
                {pick(
                  `${activeTrialCta} to unlock unlimited bags & multiple checked suitcases — ${activeTrialTerms.charAt(0).toLowerCase() + activeTrialTerms.slice(1)}`,
                  `${activeTrialCta} pour débloquer des bagages illimités et plusieurs valises enregistrées — ${activeTrialTerms.charAt(0).toLowerCase() + activeTrialTerms.slice(1)}`,
                  `${activeTrialCta}，解锁不限数量行李与多件托运行李箱 — ${activeTrialTerms}`
                )}
              </p>
            </div>
          </div>

          <button
            onClick={() => openPaywall(
              pick(
                `Free plan includes 2 bags total. Silver (CA$1.99/mo) unlocks unlimited bags. ${activeTrialCta} — ${activeTrialTerms}`,
                `Le forfait Free inclut 2 bagages au total. Silver (1,99 $ CA/mois) débloque les bagages illimités. ${activeTrialCta} — ${activeTrialTerms}`,
                `Free 免费版总计包含 2 件行李。Silver（CA$1.99/月）可解锁不限数量行李。${activeTrialCta} — ${activeTrialTerms}`
              ),
              { defaultShowPlans: true, context: 'bag_limit' }
            )}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-purple-950 font-black text-xs uppercase tracking-wider shrink-0 cursor-pointer shadow-xs hover:from-amber-500 hover:to-amber-600"
          >
            {pick('Try 7 days free', 'Essai gratuit 7 jours', '免费试用 7 天')}
          </button>
        </div>
      )}

      {/* Destination Weather & Clothing Advisor (Quick Access on Packing Screen) */}
      <DestinationWeatherAdvisor trip={trip} />

      {/* Feature 2: Entry Requirements (Passport validity + Visa rules + Entry Forms, CA/US) */}
      <EntryRequirementsCard
        trip={trip}
        onToggleFormFiled={(formId, nextFiled) => {
          updateTripDetails(trip.id, {
            filedEntryForms: {
              ...(trip.filedEntryForms || {}),
              [formId]: nextFiled
            }
          }).catch(() => {});
        }}
      />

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
                    ? pick(
                        combinedCabinStatus.isOverweight
                          ? `Combined Cabin Cap Exceeded (${combinedCabinStatus.policy.airlineLabel})`
                          : `Combined Cabin Cap Warning (${combinedCabinStatus.formattedPct})`,
                        combinedCabinStatus.isOverweight
                          ? `Limite cabine combinée dépassée (${combinedCabinStatus.policy.airlineLabel})`
                          : `Avertissement poids cabine combiné (${combinedCabinStatus.formattedPct})`,
                        combinedCabinStatus.isOverweight
                          ? `随身行李合计超重（${combinedCabinStatus.policy.airlineLabel}）`
                          : `随身行李合计重量预警（${combinedCabinStatus.formattedPct}）`
                      )
                    : overweightRiskBag
                      ? pick(
                          overweightRiskBag.isOverweight
                            ? (isFlight ? 'High Overweight Risk (Steep Airline Overweight Penalty)' : 'Luggage Limit Warning (Exceeds Allowance)')
                            : (isFlight ? 'Airline Overweight Warning (85%+ Capacity)' : 'Luggage Weight Warning (85%+ Capacity)'),
                          overweightRiskBag.isOverweight
                            ? (isFlight ? 'Risque élevé de surpoids (frais de bagage excédentaire élevés)' : 'Alerte limite de bagage (dépasse la franchise)')
                            : (isFlight ? 'Avertissement surpoids aérien (85 %+ de la capacité)' : 'Avertissement poids bagage (85 %+ de la capacité)'),
                          overweightRiskBag.isOverweight
                            ? (isFlight ? '高超重风险（航司超重罚款较高）' : '行李超限提醒（超出允许额度）')
                            : (isFlight ? '航司限重预警（已达上限 85%+）' : '行李重量预警（已达上限 85%+）')
                        )
                      : overVolumeRiskBag?.volumeStatus.isOverCapacity
                        ? pick("Over volume capacity — likely won't close", 'Capacité estimée dépassée — risque de ne pas fermer', '估算容积已满 — 箱包可能难以合上')
                        : pick('Tight volume fit (85%+ est. capacity)', 'Volume rempli à 85 %+ (estimation)', '空间较满（已用约 85%+ 估算容积）')}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-white/70 dark:bg-black/40">
                  {combinedCabinStatus && (combinedCabinStatus.isOverweight || combinedCabinStatus.isNearLimit) && !overweightRiskBag?.isOverweight ? (
                    pick(
                      <>
                        Carry-On + Personal: {combinedCabinStatus.displayTotalWeight} / {combinedCabinStatus.displayLimit} combined ({combinedCabinStatus.formattedPct})
                      </>,
                      <>
                        Cabine + Personnel : {combinedCabinStatus.displayTotalWeight} / {combinedCabinStatus.displayLimit} combinés ({combinedCabinStatus.formattedPct})
                      </>,
                      <>
                        登机箱 + 个人物品合计：{combinedCabinStatus.displayTotalWeight} / {combinedCabinStatus.displayLimit}（{combinedCabinStatus.formattedPct}）
                      </>
                    )
                  ) : overweightRiskBag ? (
                    pick(
                      <>
                        {overweightRiskBag.bag.label}: {overweightRiskBag.formattedWeight} / {overweightRiskBag.capNum} {unitLabel} ({overweightRiskBag.formattedPct}) · incl. {overweightRiskBag.displayTareNum.toFixed(1)} {unitLabel} {overweightRiskBag.bag.material === 'FABRIC' ? 'fabric' : 'hard shell'} bag tare
                      </>,
                      <>
                        {overweightRiskBag.bag.label} : {overweightRiskBag.formattedWeight} /{' '}
                        {overweightRiskBag.capNum} {unitLabel} ({overweightRiskBag.formattedPct}) · incl.{' '}
                        {overweightRiskBag.displayTareNum.toFixed(1)} {unitLabel} tare (
                        {overweightRiskBag.bag.material === 'FABRIC' ? 'tissu' : 'coque rigide'})
                      </>,
                      <>
                        {overweightRiskBag.bag.label}：{overweightRiskBag.formattedWeight} / {overweightRiskBag.capNum} {unitLabel}（{overweightRiskBag.formattedPct}）· 含 {overweightRiskBag.displayTareNum.toFixed(1)} {unitLabel} {overweightRiskBag.bag.material === 'FABRIC' ? '布艺箱' : '硬壳箱'}皮重
                      </>
                    )
                  ) : overVolumeRiskBag ? (
                    pick(
                      <>
                        {overVolumeRiskBag.bag.label}: ~{overVolumeRiskBag.volumeStatus.displayPackedVolume} / {overVolumeRiskBag.volumeStatus.displayCapacityVolume} est. ({overVolumeRiskBag.volumeStatus.formattedPct})
                      </>,
                      <>
                        {overVolumeRiskBag.bag.label} : ~{overVolumeRiskBag.volumeStatus.displayPackedVolume} / {overVolumeRiskBag.volumeStatus.displayCapacityVolume} est. ({overVolumeRiskBag.volumeStatus.formattedPct})
                      </>,
                      <>
                        {overVolumeRiskBag.bag.label}：约 {overVolumeRiskBag.volumeStatus.displayPackedVolume} / {overVolumeRiskBag.volumeStatus.displayCapacityVolume} 估算容积（{overVolumeRiskBag.volumeStatus.formattedPct}）
                      </>
                    )
                  ) : null}
                </span>
              </div>
              <p className="text-xs mt-0.5 opacity-90 leading-relaxed">
                {combinedCabinStatus && (combinedCabinStatus.isOverweight || combinedCabinStatus.isNearLimit)
                  ? pick(
                      `${combinedCabinStatus.policy.note} Shift items to a checked bag${lightestBag && lightestBag.bag.type === 'CHECKED' ? ` (${lightestBag.bag.label})` : ''} or lighten your cabin bags.`,
                      `${combinedCabinStatus.policy.note} Déplacez des articles vers un bagage enregistré${lightestBag && lightestBag.bag.type === 'CHECKED' ? ` (${lightestBag.bag.label})` : ''} ou allégez vos sacs de cabine.`,
                      `${combinedCabinStatus.policy.note} 建议将部分物品移至托运行李${lightestBag && lightestBag.bag.type === 'CHECKED' ? `（${lightestBag.bag.label}）` : ''}，或减轻随身包重量。`
                    )
                  : !overweightRiskBag && overVolumeRiskBag
                    ? pick(
                        `Estimated packed volume exceeds or nears ${overVolumeRiskBag.bag.label} capacity. Rebalance bulky items into another bag.`,
                        `Le volume estimé dépasse ou approche la capacité de ${overVolumeRiskBag.bag.label}. Rééquilibrez des articles encombrants vers un autre bagage.`,
                        `${overVolumeRiskBag.bag.label} 的估算占用容积接近或超出上限，建议将蓬松/大件物品调整至另一件行李。`
                      )
                    : pick(
                        isFlight
                          ? `Major airlines charge $100–$150 fees for bags over limits. Shift dense items into ${lightestBag?.bag.label || 'another bag'} to avoid overweight fees.`
                          : `Shift dense items into ${lightestBag?.bag.label || 'another bag'} to keep your luggage easy to manage and within limits.`,
                        isFlight
                          ? `Les grands transporteurs facturent de 100 $ à 150 $ pour les bagages en surpoids. Déplacez des articles denses vers ${lightestBag?.bag.label || 'un autre bagage'} pour éviter ces frais.`
                          : `Déplacez des articles denses vers ${lightestBag?.bag.label || 'un autre bagage'} pour garder vos bagages légers et conformes aux limites.`,
                        isFlight
                          ? `主流航司对超重行李常收取 $100–$150 费用。建议将较重物品转移到“${lightestBag?.bag.label || '另一件行李'}”，避免机场超重罚款。`
                          : `建议将较重物品分流至“${lightestBag?.bag.label || '另一件行李'}”，确保各件行李重量均衡且不超限。`
                      )}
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
                {pick(
                  isPro ? 'Rebalance Bags' : 'Rebalance (7-Day Trial)',
                  isPro ? 'Rééquilibrer les bagages' : 'Rééquilibrer (essai 7 jours)',
                  isPro ? '智能重新分配行李' : '智能重新分配（7 天试用）'
                )}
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
                {pick(
                  `Combined Cabin Pool (${combinedCabinStatus.policy.airlineLabel}): `,
                  `Pool cabine combiné (${combinedCabinStatus.policy.airlineLabel}) : `,
                  `随身行李合计限额（${combinedCabinStatus.policy.airlineLabel}）：`
                )}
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
              ? pick(
                  `+${combinedCabinStatus.overweightAmountDisplay.toFixed(1)} ${combinedCabinStatus.unitLabel} over`,
                  `+${combinedCabinStatus.overweightAmountDisplay.toFixed(1)} ${combinedCabinStatus.unitLabel} en excès`,
                  `已超重 ${combinedCabinStatus.overweightAmountDisplay.toFixed(1)} ${combinedCabinStatus.unitLabel}`
                )
              : pick('Combined OK', 'Combiné conforme', '合计未超重')}
          </span>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. VISUAL BAG SELECTOR CARDS                                   */}
      {/* ============================================================== */}
      <div className="space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {pick('Select Bag to Pack & Manage Items:', 'Sélectionnez un bagage à préparer et gérer :', '选择要打包与管理物品的行李箱：')}
          </label>
          {trip.bags.length >= 2 && (
            <button
              type="button"
              onClick={handleOpenRebalance}
              className="h-8 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 dark:hover:bg-purple-950/50 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
              title={pick('Review suggested item shifts across your bags', 'Examiner les transferts d’articles suggérés entre vos bagages', '查看多件行李之间的物品转移建议')}
            >
              <Scale className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>{pick('Rebalance Bags', 'Rééquilibrer les bagages', '智能重新分配行李')}</span>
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
                              {bagMat === 'HARD_SHELL' ? pick('Hard', 'Rigide', '硬壳') : pick('Fabric', 'Tissu', '布艺')} · {dispEmpty.toFixed(1)} {unitLabel}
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
                      title={pick('Edit bag name, shell or tare weight', 'Modifier le nom, la coque ou la tare', '编辑箱包名称、材质或皮重')}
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
                          ? pick('combined cabin pool', 'pool cabine combiné', '随身合并限额')
                          : pick('cap', 'max', '上限')}
                      </span>
                    )}
                    <span className="text-[9px] text-slate-400 font-medium block">
                      {pick(
                        `incl. ${dispEmpty.toFixed(1)} ${unitLabel} bag (est.)`,
                        `incl. bagage ${dispEmpty.toFixed(1)} ${unitLabel} (est.)`,
                        `含空箱估算约 ${dispEmpty.toFixed(1)} ${unitLabel}`
                      )}
                    </span>
                    {bagStatus?.volumeStatus && (
                      <span className={`text-[10px] font-bold block mt-0.5 tabular-nums ${
                        bagStatus.volumeStatus.isOverCapacity
                          ? 'text-rose-600 dark:text-rose-400'
                          : bagStatus.volumeStatus.isNearCapacity
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}>
                        {pick('Est. vol:', 'Vol. est. :', '估算体积：')} {bagStatus.volumeStatus.displayPackedVolume} / {bagStatus.volumeStatus.displayCapacityVolume} ({bagStatus.volumeStatus.formattedPct})
                      </span>
                    )}
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                    bagPacked === bagTotal && bagTotal > 0
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}>
                    {bagPacked}/{bagTotal} {pick('packed', 'emballés', '已装')}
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
              {pick('No bags added to this trip yet', 'Aucun bagage ajouté à ce voyage pour l’instant', '此行程尚未添加任何行李')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-5 max-w-sm mx-auto">
              {pick(
                `Add a carry-on roller, personal backpack, or checked suitcase to start packing and ${isFlight ? 'checking airline weight limits' : 'checking luggage weight limits'}.`,
                `Ajoutez un bagage à main, un sac personnel ou une valise enregistrée pour commencer à emballer et ${isFlight ? 'vérifier les limites des transporteurs aériens' : 'vérifier les limites de poids'}.`,
                `添加登机箱、随身背包或托运行李箱，即可开始打包并${isFlight ? '核对航空公司限重规定' : '核对行李限重'}。`
              )}
            </p>
            <button
              onClick={handleOpenAddBagSafe}
              className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-purple-600/25 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{pick('Add Your First Bag', 'Ajouter votre premier bagage', '添加第一件行李')}</span>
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
                      {pick('Packer:', 'Préparateur :', '负责旅客：')} {activeBag.assignedTo}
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
                      title={pick(
                        `Switch to Hard Shell (preset tare: ${getTareDisplay(activeBag.type, 'HARD_SHELL')})`,
                        `Passer à la coque rigide (tare par défaut : ${getTareDisplay(activeBag.type, 'HARD_SHELL')})`,
                        `切换为硬壳箱（预设空箱重量：${getTareDisplay(activeBag.type, 'HARD_SHELL')}）`
                      )}
                    >
                      <Shield className="w-2.5 h-2.5" />
                      <span>{pick('Hard Shell', 'Coque rigide', '硬壳箱')} ({getTareDisplay(activeBag.type, 'HARD_SHELL')})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickUpdateMaterial(activeBag, 'FABRIC')}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        (activeBag.material || (activeBag.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL')) === 'FABRIC'
                          ? 'bg-purple-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                      }`}
                      title={pick(
                        `Switch to Fabric Bag (preset tare: ${getTareDisplay(activeBag.type, 'FABRIC')})`,
                        `Passer au bagage en tissu (tare par défaut : ${getTareDisplay(activeBag.type, 'FABRIC')})`,
                        `切换为软布包（预设空包重量：${getTareDisplay(activeBag.type, 'FABRIC')}）`
                      )}
                    >
                      <Layers className="w-2.5 h-2.5" />
                      <span>{pick('Fabric', 'Tissu', '软布包')} ({getTareDisplay(activeBag.type, 'FABRIC')})</span>
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {pick(
                    `${activeBag.items.filter((i) => i.isPacked).length} of ${activeBag.items.length} ${activeBag.items.length === 1 ? 'item' : 'items'} packed in this bag`,
                    `${activeBag.items.filter((i) => i.isPacked).length} sur ${activeBag.items.length} ${activeBag.items.length === 1 ? 'article emballé' : 'articles emballés'} dans ce bagage`,
                    `此行李内已装 ${activeBag.items.filter((i) => i.isPacked).length} / ${activeBag.items.length} 件物品`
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
                title={pick(
                  isPro ? 'Generate printable emergency QR luggage tag' : 'Preview emergency QR luggage tag (watermarked preview)',
                  isPro ? 'Générer une étiquette QR d’urgence imprimable' : 'Prévisualiser l’étiquette bagage QR d’urgence (aperçu filigrané)',
                  isPro ? '生成可打印的紧急二维码行李牌' : '预览紧急二维码行李牌（带水印预览）'
                )}
              >
                <QrCode className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{pick('QR Tag', 'Étiquette QR', '二维码行李牌')}</span>
                {!isPro && (
                  <span className="inline-flex items-center bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 font-black text-[9px] px-1.5 py-0.2 rounded shadow-2xs">
                    {pick('PREVIEW', 'APERÇU', '预览')}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setBagToEdit(activeBag)}
                className="h-8 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 cursor-pointer flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                <span>{pick('Edit', 'Modifier', '编辑')}</span>
              </button>

              {trip.bags.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeBagFromTrip(trip.id, activeBag.id)}
                  className="w-8 h-8 rounded-xl border border-rose-200 text-rose-500 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                  title={pick('Remove this bag', 'Supprimer ce bagage', '删除此行李')}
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
                <span>{pick('Total Luggage Weight (Suitcase Tare + Contents)', 'Poids total des bagages (tare valise + contenu)', '行李总重（空箱自重 + 物品）')}</span>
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
                        ? pick('combined cabin pool (Carry-On + Personal Item)', 'pool cabine combiné (cabine + personnel)', '随身合并限额（登机箱 + 个人随身包）')
                        : `${pick('cap', 'max', '上限')} ${activeBag?.type === 'CARRY_ON' ? `(${carrierCarryOnPolicy.label})` : ''}`}
                    </span>
                  </>
                )}
              </span>
            </div>
            {activeBagStatus?.isCombinedCabinCap && combinedCabinStatus && (
              <div className="flex items-center justify-between text-[11px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-950/40 px-2.5 py-1 rounded-lg border border-indigo-200/70 dark:border-indigo-800/60">
                <span>
                  {pick(
                    `Combined Carry-On + Personal Pool (${combinedCabinStatus.policy.airlineLabel})`,
                    `Total combiné cabine + personnel (${combinedCabinStatus.policy.airlineLabel})`,
                    `登机箱 + 随身物品合并总重（${combinedCabinStatus.policy.airlineLabel}）`
                  )}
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
                    {pick('Suitcase:', 'Valise :', '空箱自重：')} <strong>{activeDisplayTare.toFixed(1)} {unitLabel}</strong> (
                    {activeBag.material === 'FABRIC' ? pick('Fabric', 'Tissu', '软布包') : pick('Hard Shell', 'Coque rigide', '硬壳箱')})
                  </span>
                </span>
                <span className="text-slate-400 font-bold">+</span>
                <span className="inline-flex items-center gap-1 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300">
                  <FolderCheck className="w-3 h-3 text-indigo-500" />
                  <span>{pick('Contents:', 'Contenu :', '内装物品：')} <strong>{activeDisplayItems.toFixed(1)} {unitLabel}</strong></span>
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
                <span>{pick('Adjust Empty Tare / Capacity (L)', 'Ajuster tare / capacité (L)', '调整空箱自重 / 容积 (L)')}</span>
              </button>
            </div>

            {/* Estimated Packed Volume Meter */}
            {activeVolumeStatus && (
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Box className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>
                      {pick(
                        'Estimated Packed Volume (est. item litres vs bag)',
                        'Volume emballé estimé (articles estimés en litres)',
                        '预计装载体积（估算物品升数与箱体容量对比）'
                      )}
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
                      {trip.travelType === 'TRAIN'
                        ? pick('Rail Carry-On Allowance: ', 'Franchise bagage à main ferroviaire : ', '列车随身行李额：')
                        : trip.travelType === 'BUS'
                          ? pick('Bus Luggage Allowance: ', 'Franchise bagage autocar : ', '长途巴士行李额：')
                          : trip.travelType === 'CRUISE'
                            ? pick('Cruise Baggage Allowance: ', 'Franchise bagage croisière : ', '邮轮行李额：')
                            : trip.travelType === 'CAR'
                              ? pick('Vehicle Cargo Allowance: ', 'Capacité coffre véhicule : ', '车辆后备箱空间：')
                              : pick(
                                  `${trip.companyName || 'Airline'} Carry-On Allowance: `,
                                  `Franchise cabine ${trip.companyName || 'compagnie'} : `,
                                  `${trip.companyName || '航空公司'}登机行李额：`
                                )}
                    </strong>
                    {carrierCarryOnPolicy.note || pick('No weight limit', 'Aucune limite de poids', '不限重量')}.
                  </p>
                  <p className="text-purple-800/80 dark:text-purple-300/80 text-[10px]">
                    {pick('Dimensional guidance: ', 'Dimensions indicatives : ', '尺寸参考：')}
                    <strong>{carrierCarryOnPolicy.dimensions}</strong>{' '}
                    {isFlight
                      ? pick(
                          '(must be light enough to store in overhead without assistance).',
                          '(doit être assez léger pour être rangé seul dans le coffre supérieur).',
                          '（须能自行举起放入头顶行李架）。'
                        )
                      : trip.travelType === 'CAR'
                        ? pick('(vehicle trunk / cargo space).', '(coffre du véhicule / espace chargement).', '（车辆后备箱/载物空间）。')
                        : trip.travelType === 'CRUISE'
                          ? pick('(must fit through terminal screening sizer and stow in stateroom).', '(doit passer le gabarit de sécurité au terminal et se ranger en cabine).', '（须能通过码头安检尺寸框并存放于客舱内）。')
                          : trip.travelType === 'BUS'
                            ? pick('(under-seat or cargo hold storage).', '(rangement sous le siège ou en soute).', '（座椅下方或车底行李舱存放）。')
                            : pick('(must be liftable into train luggage rack unassisted).', '(doit pouvoir être soulevé seul dans le porte-bagages du train).', '（须能自行放入列车行李架）。')}
                  </p>
                </div>
              </div>
            )}

            {!activeBagHasNoWeightLimit && isOverweight && (
              <p className="text-xs text-rose-600 font-semibold flex items-center gap-1 pt-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {pick(
                    `Warning: Exceeds standard ${activeWeightCap} ${unitLabel} allowance! Surcharges may apply.`,
                    `Attention : dépasse la franchise standard de ${activeWeightCap} ${unitLabel} ! Des frais supplémentaires peuvent s’appliquer.`,
                    `警告：已超出标准 ${activeWeightCap} ${unitLabel} 限额！可能会产生超重费用。`
                  )}
                </span>
              </p>
            )}

            {activeBag.type === 'CARRY_ON' && isFlight && (() => {
              const liquidRegion = inferDepartureLiquidRegion(trip.originCity);
              return (
                <p className="text-[11px] text-purple-700 dark:text-purple-300 flex items-center gap-1 pt-0.5 font-medium">
                  <Droplets className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span>
                    {liquidRegion === 'CA'
                      ? pick(
                          'Canada CATSA Rule: Liquids, aerosols, gels & non-solid foods must be ≤ 100 mL (100 g) inside 1 clear, closed, resealable 1 L bag (medications/baby formula exempt; officers have final authority).',
                          'Règle ACSTA (Canada) : les liquides, aérosols, gels et aliments non solides doivent être ≤ 100 mL (100 g) dans 1 sac transparent refermable d’au plus 1 L (médicaments et lait pour bébé exemptés ; décision finale aux agents).',
                          '加拿大 CATSA 规定：液体、喷雾、凝胶及非固体食物单瓶须 ≤ 100 mL（100 g），并装入 1 个容量不超过 1 L 的透明密封自封袋中（药品与婴儿配方奶豁免；最终以安检员判定为准）。'
                        )
                      : liquidRegion === 'US'
                        ? pick(
                            'US TSA 3-1-1 Rule: Liquids, gels & aerosols must be ≤ 3.4 fl oz (100 mL) inside 1 clear quart-sized zip-top bag (medications/baby formula exempt; officers have final authority).',
                            'Règle TSA 3-1-1 (É.-U.) : les liquides, gels et aérosols doivent être ≤ 3,4 oz liq. (100 mL) dans 1 sac transparent d’un quart de gallon (médicaments et lait pour bébé exemptés ; décision finale aux agents).',
                            '美国 TSA 3-1-1 规定：液体、凝胶及喷雾单瓶须 ≤ 3.4 液盎司（100 mL），并装入 1 个 1 夸脱透明自封袋中（药品与婴儿配方奶豁免；最终以安检员判定为准）。'
                          )
                        : pick(
                            'Carry-On Liquids: ≤ 3.4 fl oz / 100 mL in 1 clear quart zip-top bag (US TSA) or 1 clear resealable 1 L bag (Canada CATSA). Medical & infant liquids exempt; screening officers decide.',
                            'Liquides en cabine : ≤ 100 mL / 3,4 oz liq. dans 1 sac transparent refermable de 1 L (ACSTA Canada) ou 1 quart (TSA É.-U.). Liquides médicaux et pour bébé exemptés ; les agents décident.',
                            '随身携带液体：单瓶须 ≤ 100 mL（3.4 液盎司），装入 1 个 1 升透明密封袋（加拿大 CATSA）或 1 夸脱自封袋（美国 TSA）。药品与婴儿液体豁免；最终以安检员判定为准。'
                          )}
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
              placeholder={pick(
                `Add an item to ${activeBag.label} (e.g. Toothbrush, Hoodie, Passport)...`,
                `Ajouter un article dans ${activeBag.label} (ex. Brosse à dents, Pull, Passeport)...`,
                `向 ${activeBag.label} 添加物品（如：牙刷、连帽衫、护照）...`
              )}
              className="flex-1 h-10 px-3.5 text-xs rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 shadow-2xs"
            />

            <select
              value={quickItemCategory}
              onChange={(e) => setQuickItemCategory(e.target.value)}
              aria-label={pick('Item Compartment', 'Compartiment de l’article', '物品收纳隔层')}
              className="h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-hidden cursor-pointer"
            >
              <option value={pick('Main Compartment', 'Compartiment principal', '主隔层')}>
                {pick('Main Compartment', 'Compartiment principal', '主隔层')}
              </option>
              <option value={pick('Front Zipper Pocket', 'Poche avant à glissière', '前拉链袋')}>
                {pick('Front Pocket', 'Poche avant', '前拉链袋')}
              </option>
              <option value={pick('Toiletry Pouch', 'Trousse de toilette', '洗漱收纳袋')}>
                {pick('Toiletry Pouch', 'Trousse de toilette', '洗漱收纳袋')}
              </option>
              <option value={pick('Laptop Sleeve', 'Pochette portable', '电脑夹层')}>
                {pick('Laptop Sleeve', 'Pochette portable', '电脑夹层')}
              </option>
              <option value={pick('Shoe Compartment', 'Compartiment chaussures', '鞋履隔层')}>
                {pick('Shoe Compartment', 'Compartiment chaussures', '鞋履隔层')}
              </option>
            </select>

            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/20 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{pick('Add Item', 'Ajouter', '添加物品')}</span>
            </button>
          </form>

          {/* Quick Suggestions Chips */}
          {quickSuggestions.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] uppercase font-bold text-slate-400">
                {pick('Suggestions:', 'Suggestions :', '快速推荐：')}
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
                      pick('Main Compartment', 'Compartiment principal', '主隔层'),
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
                placeholder={pick('Search items in this bag...', 'Rechercher dans ce bagage...', '在此行李中搜索物品...')}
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
                  {m === 'all'
                    ? pick('All', 'Tout', '全部')
                    : m === 'unpacked'
                      ? pick('Unpacked', 'À emballer', '待装')
                      : pick('Packed', 'Emballés', '已装')}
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
                  {pick(
                    `${activeBag.label} is currently empty`,
                    `${activeBag.label} est actuellement vide`,
                    `${activeBag.label} 当前为空`
                  )}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
                  {pick(
                    'Type an item in the bar above, tap one of the quick suggestions, or load a curated packing preset.',
                    'Saisissez un article ci-dessus, touchez une suggestion rapide ou chargez un préréglage.',
                    '请在上方输入物品名称、轻触快速推荐标签，或直接套用打包预设模板。'
                  )}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPresetsModal(true)}
                    className="h-8 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer"
                  >
                    <FolderCheck className="w-3.5 h-3.5" />
                    <span>{pick('Browse Packing Presets', 'Parcourir les préréglages', '浏览打包预设')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddItemModal(true)}
                    className="h-8 px-3.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-750 text-purple-950 dark:text-purple-200 font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{pick('Custom Item Details', 'Article personnalisé', '自定义物品详情')}</span>
                  </button>
                </div>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
                {pick(
                  `No items match your search & filter. Use the input above to add items to ${activeBag.label}.`,
                  `Aucun article ne correspond à votre recherche. Utilisez la barre ci-dessus pour ajouter des articles dans ${activeBag.label}.`,
                  `没有符合筛选条件的物品。请使用上方输入框向“${activeBag.label}”添加物品。`
                )}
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
                      title={
                        item.isPacked
                          ? pick('Mark unpacked', 'Marquer comme non emballé', '标记为未装')
                          : pick('Mark packed', 'Marquer comme emballé', '标记为已装')
                      }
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
                                <span>{lq.badgeLabel || pick('Exceeds 100 mL — checked bags only', 'Dépasse 100 ml — bagages enregistrés seulement', '超过 100 mL — 仅限托运')}</span>
                              </span>
                            );
                          }
                          if (lq.status === 'COMPLIANT') {
                            return (
                              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                <Check className="w-2.5 h-2.5 stroke-[3] shrink-0" />
                                <span>{lq.badgeLabel || getLiquidsPassLabel(lang)}</span>
                              </span>
                            );
                          }
                          if (lq.status === 'CHECKED_PERMITTED') {
                            return (
                              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-semibold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                <Droplets className="w-2.5 h-2.5 shrink-0" />
                                <span>{lq.badgeLabel || pick('Checked Liquid', 'Liquide en soute', '可托运液体')}</span>
                              </span>
                            );
                          }
                          return (
                            <span className="px-1.5 py-0.5 rounded-md text-[9px] font-semibold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                              <Droplets className="w-2.5 h-2.5 shrink-0" />
                              <span>{lq.badgeLabel || pick('≤100 mL / 3.4 fl oz', '≤100 ml / 3,4 oz', '≤100 mL / 3.4 fl oz')}</span>
                            </span>
                          );
                        })()}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
                        <span>{item.location}</span>
                        {item.packedFor && <span>· {pick('For:', 'Pour :', '适用：')} {item.packedFor}</span>}
                        {(() => {
                          const dispNum = getItemDisplayedWeight(item, weightUnit);
                          const dispVol = getItemDisplayedVolumeLiters(item);
                          if (dispNum <= 0 && dispVol <= 0) return null;
                          const dispW = dispNum > 0 ? `${dispNum.toFixed(1)} ${unitLabel}` : '';
                          const dispV = dispVol > 0 ? `${dispVol.toFixed(1)} L` : '';
                          return (
                            <span className="font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.2 rounded tabular-nums">
                              {[dispW, dispV].filter(Boolean).join(' · ')} {pick('est.', 'est.', '估算')}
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
                        title={pick('Decrease quantity', 'Diminuer la quantité', '减少数量')}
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
                        title={pick('Increase quantity', 'Augmenter la quantité', '增加数量')}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(trip.id, activeBag.id, item.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                      title={pick('Remove item', 'Supprimer l’article', '删除物品')}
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
                {pick(
                  `${activeBag.items.filter((i) => i.isPacked).length} of ${activeBag.items.length} ${activeBag.items.length === 1 ? 'item' : 'items'} checked`,
                  `${activeBag.items.filter((i) => i.isPacked).length} sur ${activeBag.items.length} ${activeBag.items.length === 1 ? 'article coché' : 'articles cochés'}`,
                  `已勾选 ${activeBag.items.filter((i) => i.isPacked).length} / ${activeBag.items.length} 件物品`
                )}
              </span>

              <button
                type="button"
                onClick={() => resetAllPacked(trip.id)}
                className="h-8 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-600 dark:text-slate-400 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{pick('Reset Checkboxes', 'Réinitialiser les cases', '重置勾选状态')}</span>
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
              pick(
                `Rebalance Bags is included on Silver (CA$1.99/mo or CA$19.99/yr). ${FEE_MATH_STATEMENT} ${TRIAL_TERMS_EXACT}`,
                `La fonction Rééquilibrer les bagages est incluse avec Silver (1,99 $ CA/mois ou 19,99 $ CA/an). ${activeFeeMath} ${activeTrialTerms}`,
                `智能分配行李重量功能包含于 Silver 方案（CA$1.99/月或 CA$19.99/年）。${activeFeeMath} ${activeTrialTerms}`
              ),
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
