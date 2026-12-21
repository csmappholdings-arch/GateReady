import React, { useState, useMemo, useRef, useEffect } from 'react';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';
import { Trip, BagType, WeightUnit, Bag, BagMaterial, getBagEmptyWeightLbs } from '../types/travel';
import { DefaultSuggestions } from '../data/suggestions';
import { DepartureCountdownCard } from './DepartureCountdownCard';
import { exportTripToPDF } from '../utils/pdfExport';
import { EditBagDialog } from './EditBagDialog';
import { computeBagWeightStatus, getItemDisplayedWeight } from '../utils/bagWeightAnalysis';
import { scanItemForLiquids, inferDepartureLiquidRegion } from '../utils/liquidScanner';
import { getLiquidsPassLabel } from '../constants/uiLabels';
import { 
  Plus, 
  Trash2, 
  Check, 
  MapPin, 
  Briefcase, 
  Luggage, 
  Backpack, 
  Sparkles, 
  Search, 
  AlertTriangle,
  Scale,
  Shield,
  Layers,
  Users,
  User,
  Droplets,
  ChevronRight,
  ChevronDown,
  UserCheck,
  Edit2,
  Edit3,
  UserPlus,
  ArrowRight,
  Crown,
  FileDown,
  X,
  FolderCheck,
  RotateCcw,
  QrCode,
  Lock
} from 'lucide-react';
import { PackingPresetsModal } from './PackingPresetsModal';
import { RouteIntelBanner } from './RouteIntelBanner';
import { DestinationWeatherAdvisor } from './DestinationWeatherAdvisor';
import { EntryRequirementsCard } from './EntryRequirementsCard';
import { LuggageQrTagModal } from './LuggageQrTagModal';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { TRIAL_CTA_LABEL_ZH, TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';
import { getBagTypeLabelFr } from '../i18n/appFr';
import { getBagTypeLabelZh } from '../i18n/appZh';
import { OutfitPlannerSection } from './OutfitPlannerSection';
import { PersonalItemsModal } from './PersonalItemsModal';

interface PackingChecklistScreenProps {
  trip: Trip;
  onOpenAddItem: (bagId: string) => void;
  onOpenAddBag: () => void;
  onNavigateToAllowances?: () => void;
  onNavigateToBags?: () => void;
}

export const PackingChecklistScreen: React.FC<PackingChecklistScreenProps> = ({
  trip,
  onOpenAddItem,
  onOpenAddBag,
  onNavigateToAllowances,
  onNavigateToBags
}) => {
  const {
    selectedBagId,
    setSelectedBagId,
    weightUnit,
    toggleItemPacked,
    removeItem,
    updateItemQuantity,
    updateItemPacker,
    addItemToBag,
    removeBagFromTrip,
    renameBag,
    activePackerFilter,
    setActivePackerFilter,
    addFamilyMember,
    removeFamilyMember,
    renameFamilyMember,
    addBagToTrip,
    updateTripDetails,
    resetAllPacked
  } = usePacking();

  const { isPro, tier, canAddTraveler, canAddBag, openPaywall } = useSubscription();
  const { lang, isFr, isZh, pick } = useLanguage();
  const activeTrialCta = pick(TRIAL_CTA_LABEL, TRIAL_CTA_LABEL_FR, TRIAL_CTA_LABEL_ZH);
  const activeTrialTerms = pick(TRIAL_TERMS_EXACT, TRIAL_TERMS_EXACT_FR, TRIAL_TERMS_EXACT_ZH);
  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');

  const [showPresetsModal, setShowPresetsModal] = useState(false);
  const [showPersonalItemsModal, setShowPersonalItemsModal] = useState(false);
  const [showLuggageQrModal, setShowLuggageQrModal] = useState(false);
  const [isOutfitPlannerExpanded, setIsOutfitPlannerExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'unpacked' | 'packed'>('all');
  const [packerDropdownOpen, setPackerDropdownOpen] = useState(false);
  const [newTravelerInput, setNewTravelerInput] = useState('');
  const [showAddTravelerInline, setShowAddTravelerInline] = useState(false);
  const [editingTravelerName, setEditingTravelerName] = useState<string | null>(null);
  const [editNameInput, setEditNameInput] = useState('');
  const [showOnlyPersonItems, setShowOnlyPersonItems] = useState(true);

  // Bag rename & edit state
  const [isEditingBagName, setIsEditingBagName] = useState(false);
  const [editBagNameInput, setEditBagNameInput] = useState('');
  const [bagToEdit, setBagToEdit] = useState<Bag | null>(null);

  const packerDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (packerDropdownRef.current && !packerDropdownRef.current.contains(e.target as Node)) {
        setPackerDropdownOpen(false);
        setShowAddTravelerInline(false);
        setEditingTravelerName(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Family members list — no preset 'Self'
  const familyMembers = useMemo(() => {
    return trip.familyMembers || [];
  }, [trip.familyMembers]);

  // Calculate packed statistics & percentage for each traveler dynamically
  const travelerStats = useMemo(() => {
    const stats: Record<string, { total: number; packed: number; pct: number }> = {};
    
    // Overall whole trip stats
    let allTotal = 0;
    let allPacked = 0;

    familyMembers.forEach((m) => {
      stats[m] = { total: 0, packed: 0, pct: 0 };
    });

    trip.bags.forEach((bag) => {
      bag.items.forEach((item) => {
        allTotal++;
        if (item.isPacked) allPacked++;

        // Attribute item to specific traveler
        const targetPerson = item.packedFor || bag.assignedTo;
        if (targetPerson) {
          if (!stats[targetPerson]) {
            stats[targetPerson] = { total: 0, packed: 0, pct: 0 };
          }
          stats[targetPerson].total++;
          if (item.isPacked) {
            stats[targetPerson].packed++;
          }
        }
      });
    });

    // Compute percentages
    Object.keys(stats).forEach((k) => {
      const s = stats[k];
      s.pct = s.total > 0 ? Math.round((s.packed / s.total) * 100) : 0;
    });

    const allPct = allTotal > 0 ? Math.round((allPacked / allTotal) * 100) : 0;

    return {
      byPerson: stats,
      all: { total: allTotal, packed: allPacked, pct: allPct }
    };
  }, [trip, familyMembers]);

  // Dynamically filter bags based on selected person!
  // When 'ALL': show all bags.
  // When specific person is selected: show bags owned by this person OR bags with items packed for them.
  const displayedBags = useMemo(() => {
    if (activePackerFilter === 'ALL') {
      return trip.bags;
    }
    return trip.bags.filter((bag) => {
      const isBagOwner = bag.assignedTo === activePackerFilter;
      const hasPersonItems = bag.items.some(
        (i) => (i.packedFor || bag.assignedTo) === activePackerFilter
      );
      return isBagOwner || hasPersonItems;
    });
  }, [trip.bags, activePackerFilter]);

  // Keep selected bag in sync with displayed bags
  useEffect(() => {
    if (displayedBags.length > 0) {
      if (!selectedBagId || !displayedBags.some((b) => b.id === selectedBagId)) {
        setSelectedBagId(displayedBags[0].id);
      }
    } else if (trip.bags.length > 0 && activePackerFilter === 'ALL') {
      setSelectedBagId(trip.bags[0].id);
    }
  }, [displayedBags, selectedBagId, setSelectedBagId, trip.bags, activePackerFilter]);

  const currentBag = trip.bags.find((b) => b.id === selectedBagId) || displayedBags[0] || trip.bags[0] || null;

  // Calculate estimated displayed weight for current bag (1-decimal rounded tare + items)
  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : isZh ? '磅' : 'lbs';

  const bagWeightStatus = useMemo(() => {
    if (!currentBag) return null;
    return computeBagWeightStatus(currentBag, weightUnit, trip.companyName, trip.travelType, lang);
  }, [currentBag, weightUnit, trip.companyName, trip.travelType, lang]);

  const displayWeight = bagWeightStatus?.displayWeightNumber ?? 0;
  const displayTare = bagWeightStatus?.displayTareNumber ?? 0;
  const hasNoWeightLimit = bagWeightStatus?.hasNoWeightLimit ?? false;
  const typicalLimitDisplay = bagWeightStatus?.displayLimitNumber ?? (weightUnit === 'KG' ? 10 : 22);

  const weightPercentage = hasNoWeightLimit
    ? Math.min(Math.round((displayWeight / (weightUnit === 'KG' ? 18 : 40)) * 100), 100)
    : Math.min(Math.round(bagWeightStatus?.pct ?? 0), 150);
  const isOverweight = bagWeightStatus?.isOverweight ?? false;
  const isNearLimit = bagWeightStatus?.isNearLimit ?? false;

  // Filtered items (search, packed status, and traveler filter)
  const filteredItems = useMemo(() => {
    if (!currentBag) return [];
    return currentBag.items.filter((item) => {
      if (activePackerFilter !== 'ALL' && showOnlyPersonItems) {
        const itemOwner = item.packedFor || currentBag.assignedTo;
        if (itemOwner !== activePackerFilter) {
          return false;
        }
      }
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.packedFor && item.packedFor.toLowerCase().includes(searchQuery.toLowerCase()));
      if (!matchesSearch) return false;
      if (filterMode === 'packed') return item.isPacked;
      if (filterMode === 'unpacked') return !item.isPacked;
      return true;
    });
  }, [currentBag, searchQuery, filterMode, activePackerFilter, showOnlyPersonItems]);

  // Quick suggestions for this bag type that aren't already added
  const quickSuggestions = useMemo(() => {
    if (!currentBag) return [];
    const suggestions = DefaultSuggestions.getSuggestionsFor(currentBag.type, lang);
    return suggestions.filter(
      (sug) => !currentBag.items.some((item) => item.name.toLowerCase() === sug.toLowerCase())
    ).slice(0, 8);
  }, [currentBag, lang]);

  const getBagIcon = (type: BagType) => {
    switch (type) {
      case 'PERSONAL':
        return <Backpack className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      case 'CARRY_ON':
        return <Briefcase className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400" />;
      case 'CHECKED':
        return <Luggage className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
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
        return 'Carry-On';
      case 'CHECKED':
        return 'Checked Bag';
    }
  };

  const handleAddTravelerSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newTravelerInput.trim();
    if (!trimmed) return;

    // Enforce traveler limit
    const travelerCheck = canAddTraveler(familyMembers.length);
    if (!travelerCheck.allowed) {
      if (!isPro) {
        openPaywall(travelerCheck.reason);
      }
      setShowAddTravelerInline(false);
      return;
    }

    addFamilyMember(trip.id, trimmed);
    setActivePackerFilter(trimmed);
    setNewTravelerInput('');
    setShowAddTravelerInline(false);
  };

  const handleSaveRename = (oldName: string) => {
    const trimmed = editNameInput.trim();
    if (trimmed && trimmed !== oldName) {
      renameFamilyMember(trip.id, oldName, trimmed);
    }
    setEditingTravelerName(null);
    setEditNameInput('');
  };

  const handleQuickAddBagForPerson = (personName: string) => {
    const bagCheck = canAddBag(trip.bags, 'CARRY_ON');
    if (!bagCheck.allowed) {
      openPaywall(bagCheck.reason);
      return;
    }
    addBagToTrip(
      trip.id,
      'CARRY_ON',
      pick(
        `${personName.split(' ')[0]}'s Carry-on`,
        `Bagage à main de ${personName.split(' ')[0]}`,
        `${personName.split(' ')[0]} 的随身行李`
      ),
      personName
    );
  };

  const handleOpenAddBagSafe = () => {
    const bagCheck = canAddBag(trip.bags, 'CARRY_ON');
    if (!bagCheck.allowed) {
      openPaywall(bagCheck.reason);
      return;
    }
    onOpenAddBag();
  };

  const handleExportPDF = () => {
    if (!isPro) {
      openPaywall(
        pick(
          `PDF Packing List Export is unlocked on Silver+ plans. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`,
          `L’exportation PDF de la liste d’emballage est débloquée avec les forfaits Silver+. ${activeTrialCta} — ${activeTrialTerms}`,
          `导出 PDF 行李打包清单包含于 Silver+ 方案。${activeTrialCta} — ${activeTrialTerms}`
        )
      );
      return;
    }
    exportTripToPDF(trip, weightUnit, lang);
  };

  return (
    <div className="flex flex-col pb-40 sm:pb-28">
      {/* ============================================================== */}
      {/* NO TRAVELER SETUP PROMPT (If trip has no travelers defined)    */}
      {/* ============================================================== */}
      {familyMembers.length === 0 && (
        <div className="bg-gradient-to-r from-purple-900 to-indigo-950 text-white p-4 sm:p-5 border-b border-purple-500/30">
          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-300 uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{pick('First Traveler Setup (No Preset Self)', 'Configuration du premier voyageur', '设置首位旅客（不预设本人）')}</span>
              </div>
              <p className="text-xs text-purple-100">
                {pick(
                  'Who are you packing for? Enter yourself or the first family member to unlock personalized luggage tracking.',
                  'Pour qui préparez-vous ce voyage ? Entrez votre nom ou celui du premier voyageur pour suivre vos bagages.',
                  '您正在为谁打包？输入您本人或第一位同行家人的姓名，即可开启专属行李打包规划。'
                )}
              </p>
            </div>
            <form onSubmit={handleAddTravelerSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={newTravelerInput}
                onChange={(e) => setNewTravelerInput(e.target.value)}
                placeholder={pick('Traveler name (e.g. Sarah, Dad, Alex)...', 'Nom du voyageur (ex. Sara, Papa, Alex)...', '旅客姓名（如 张三、爸爸、Alex）...')}
                className="h-9 px-3 text-xs rounded-xl bg-white/10 border border-white/20 text-white placeholder-purple-200 focus:outline-hidden focus:border-white"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-md"
              >
                {pick('Set Traveler', 'Définir le voyageur', '确认添加旅客')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TOP BAR: TRAVELER DROPDOWN WITH % PACKED BESIDE DYNAMIC BAGS   */}
      {/* ============================================================== */}
      <div className="border-b border-purple-100 dark:border-purple-950/60 bg-white dark:bg-slate-900 relative z-20 transition-colors shadow-2xs rounded-t-2xl">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center gap-3 py-2.5">
            {/* Person / Traveler Dropdown */}
            <div className="relative shrink-0" ref={packerDropdownRef}>
              <button
                onClick={() => setPackerDropdownOpen(!packerDropdownOpen)}
                className="h-11 px-3.5 rounded-xl border-2 border-purple-300 dark:border-purple-700/80 bg-purple-50/90 dark:bg-purple-950/70 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-950 dark:text-purple-100 text-xs font-bold flex items-center gap-2.5 transition-all shadow-xs cursor-pointer"
                title={pick('Select traveler to filter bags and view their packing progress', 'Sélectionner un voyageur pour filtrer les bagages et suivre sa progression', '选择旅客以筛选行李并查看打包进度')}
              >
                <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0">
                  {activePackerFilter === 'ALL' ? (
                    <Users className="w-3.5 h-3.5" />
                  ) : (
                    <User className="w-3.5 h-3.5" />
                  )}
                </div>

                <div className="flex flex-col text-left">
                  <span className="text-[9px] text-purple-600 dark:text-purple-400 uppercase tracking-wider font-extrabold leading-none">
                    {pick('Traveler', 'Voyageur', '旅客')}
                  </span>
                  <span className="leading-tight text-xs font-black whitespace-normal break-words">
                    {activePackerFilter === 'ALL' ? pick('All Travelers', 'Tous les voyageurs', '所有旅客') : activePackerFilter}
                  </span>
                </div>

                {/* % Packed badge beside the person's name */}
                <span className="ml-0.5 text-[11px] font-black px-2 py-0.5 rounded-full bg-purple-600 text-white tabular-nums shadow-xs">
                  {activePackerFilter === 'ALL'
                    ? `${travelerStats.all.pct}%`
                    : `${travelerStats.byPerson[activePackerFilter]?.pct ?? 0}%`}
                </span>
                
                <ChevronDown className="w-3.5 h-3.5 text-purple-500 shrink-0 ml-0.5" />
              </button>

              {/* Traveler Dropdown Menu with % Packed beside each person */}
              {packerDropdownOpen && (
                <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-purple-100 dark:border-purple-900/60 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3.5 py-1.5 border-b border-purple-50 dark:border-purple-950/60 flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                      {pick('Select Traveler', 'Sélectionner un voyageur', '选择旅客')}
                    </span>
                    {tier === 'FREE' ? (
                      <button
                        onClick={() => {
                          setPackerDropdownOpen(false);
                          openPaywall(
                            pick(
                              `Free plan allows 1 traveler. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT} Or see plans for Gold (2 travelers) or Platinum (unlimited).`,
                              `Le forfait Free autorise 1 voyageur. ${activeTrialCta} — ${activeTrialTerms} Ou voyez Gold (2 voyageurs) et Platinum (illimité).`,
                              `Free 免费版允许 1 位旅客。${activeTrialCta} — ${activeTrialTerms} 或查看支持 2 位旅客的 Gold 与无限旅客的 Platinum 方案。`
                            )
                          );
                        }}
                        className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 hover:bg-amber-200 transition-colors cursor-pointer"
                      >
                        <Crown className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                        <span>{pick('1 Traveler Max · Try Free', '1 voyageur max · Essai gratuit', '限 1 位旅客 · 免费试用')}</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold flex items-center gap-1">
                        <Crown className="w-2.5 h-2.5 fill-purple-600 text-purple-600" />
                        <span>
                          {tier === 'PLATINUM'
                            ? pick('Platinum: Unlimited', 'Platinum : Illimité', 'Platinum：无限位')
                            : tier === 'GOLD'
                              ? pick('Gold: 2 Max', 'Gold : 2 max', 'Gold：最多 2 位')
                              : pick('Silver: 1 Traveler', 'Silver : 1 voyageur', 'Silver：1 位旅客')}
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="py-1 max-h-64 overflow-y-auto">
                    {/* All Travelers Option */}
                    <button
                      onClick={() => {
                        setActivePackerFilter('ALL');
                        setPackerDropdownOpen(false);
                      }}
                      className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between transition-colors cursor-pointer ${
                        activePackerFilter === 'ALL'
                          ? 'bg-purple-100/70 dark:bg-purple-950/80 text-purple-950 dark:text-purple-200 font-bold'
                          : 'hover:bg-purple-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-600" />
                        <div>
                          <p className="text-xs font-bold">{pick('All Travelers', 'Tous les voyageurs', '所有旅客')}</p>
                          <p className="text-[10px] text-slate-400">
                            {pick(
                              `${travelerStats.all.packed} of ${travelerStats.all.total} ${travelerStats.all.total === 1 ? 'item' : 'items'} packed`,
                              `${travelerStats.all.packed} sur ${travelerStats.all.total} ${travelerStats.all.total === 1 ? 'article emballé' : 'articles emballés'}`,
                              `已装 ${travelerStats.all.packed} / ${travelerStats.all.total} 件物品`
                            )}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/80 px-2 py-0.5 rounded-full tabular-nums">
                        {travelerStats.all.pct}%
                      </span>
                    </button>

                    <div className="my-1 border-t border-purple-50 dark:border-purple-950/60" />

                    {/* Each Traveler with % packed */}
                    {familyMembers.map((member) => {
                      const stats = travelerStats.byPerson[member] || { total: 0, packed: 0, pct: 0 };
                      const isSelected = activePackerFilter === member;
                      const isEditing = editingTravelerName === member;

                      if (isEditing) {
                        return (
                          <div key={member} className="px-3.5 py-2 bg-purple-50 dark:bg-purple-950/50 flex items-center gap-2">
                            <input
                              type="text"
                              autoFocus
                              value={editNameInput}
                              onChange={(e) => setEditNameInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveRename(member);
                                if (e.key === 'Escape') setEditingTravelerName(null);
                              }}
                              className="flex-1 h-8 px-2 text-xs rounded-lg border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            />
                            <button
                              onClick={() => handleSaveRename(member)}
                              className="px-2 py-1 bg-purple-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                            >
                              {isFr ? 'Enregistrer' : isZh ? '保存' : 'Save'}
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={member}
                          className={`w-full px-3.5 py-2 flex items-center justify-between transition-colors group ${
                            isSelected
                              ? 'bg-purple-100/70 dark:bg-purple-950/80 text-purple-950 dark:text-purple-200 font-bold'
                              : 'hover:bg-purple-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <button
                            onClick={() => {
                              setActivePackerFilter(member);
                              setPackerDropdownOpen(false);
                            }}
                            className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <User className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold leading-tight break-words">{member}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] text-slate-400">
                                  {stats.packed}/{stats.total} {isZh ? '件' : isFr ? (stats.total === 1 ? 'article' : 'articles') : (stats.total === 1 ? 'item' : 'items')}
                                </span>
                                {/* Mini progress bar */}
                                <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full ${stats.pct === 100 ? 'bg-emerald-500' : 'bg-purple-600'}`}
                                    style={{ width: `${stats.pct}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            {/* % packed badge right beside the person's name */}
                            <span
                              className={`text-xs font-black px-2 py-0.5 rounded-full tabular-nums ${
                                stats.pct === 100
                                  ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300'
                              }`}
                            >
                              {stats.pct}%
                            </span>

                            {/* Edit rename button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingTravelerName(member);
                                setEditNameInput(member);
                              }}
                              className="w-6 h-6 rounded-md text-slate-400 hover:text-purple-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              title={pick('Rename traveler', 'Renommer le voyageur', '重命名旅客')}
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>

                            {/* Remove button (if >1 traveler) */}
                            {familyMembers.length > 1 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeFamilyMember(trip.id, member);
                                }}
                                className="w-6 h-6 rounded-md text-slate-400 hover:text-rose-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                title={pick('Remove traveler', 'Supprimer le voyageur', '删除旅客')}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add New Traveler Footer */}
                  <div className="p-2 border-t border-purple-50 dark:border-purple-950/60">
                    {showAddTravelerInline ? (
                      <form onSubmit={handleAddTravelerSubmit} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          autoFocus
                          value={newTravelerInput}
                          onChange={(e) => setNewTravelerInput(e.target.value)}
                          placeholder={pick('Name (e.g. Emma, Liam)...', 'Nom (ex. Emma, Liam)...', '姓名（如 小明、Emma）...')}
                          className="flex-1 h-8 px-2.5 text-xs rounded-lg border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden"
                        />
                        <button
                          type="submit"
                          className="h-8 px-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        >
                          {pick('Add', 'Ajouter', '添加')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAddTravelerInline(false)}
                          className="h-8 px-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          {pick('Cancel', 'Annuler', '取消')}
                        </button>
                      </form>
                    ) : !isPro || canAddTraveler(familyMembers.length).allowed ? (
                      <button
                        onClick={() => {
                          const check = canAddTraveler(familyMembers.length);
                          if (!check.allowed) {
                            setPackerDropdownOpen(false);
                            openPaywall(check.reason);
                            return;
                          }
                          setShowAddTravelerInline(true);
                        }}
                        className={`w-full py-1.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          !canAddTraveler(familyMembers.length).allowed
                            ? 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/40 border border-amber-200 dark:border-amber-800/60'
                            : 'text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/50'
                        }`}
                      >
                        {!isPro && familyMembers.length >= 1 ? (
                          <>
                            <Crown className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span>{pick('Add Traveler (Gold+)', 'Ajouter un voyageur (Gold+)', '添加旅客 (Gold+)')}</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>{pick('Add New Traveler / Child', 'Ajouter un voyageur / enfant', '添加新旅客 / 儿童')}</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <p className="w-full py-1.5 px-2 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {pick(
                          `Traveler limit reached for your ${tier} plan`,
                          `Limite de voyageurs atteinte pour votre forfait ${tier}`,
                          `已达到当前 ${tier} 方案的旅客人数上限`
                        )}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Vertical Separator */}
            <div className="h-8 w-px bg-purple-200/80 dark:bg-purple-900/60 shrink-0 mx-0.5" />

            {/* Dynamic Bag Tabs List (Changes based on selected traveler) */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar flex-1 py-0.5">
              {displayedBags.length === 0 ? (
                <div className="flex items-center gap-2 py-1 px-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200 dark:border-purple-900/60 text-xs text-purple-900 dark:text-purple-200">
                  <span className="font-medium">
                    {pick(
                      `No bags assigned to ${activePackerFilter} yet.`,
                      `Aucun bagage attribué à ${activePackerFilter} pour l’instant.`,
                      `暂未为 ${activePackerFilter} 分配行李。`
                    )}
                  </span>
                  <button
                    onClick={() => handleQuickAddBagForPerson(activePackerFilter)}
                    className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>
                      {pick(
                        `Create Bag for ${activePackerFilter.split(' ')[0]}`,
                        `Créer un bagage pour ${activePackerFilter.split(' ')[0]}`,
                        `为 ${activePackerFilter.split(' ')[0]} 创建行李`
                      )}
                    </span>
                  </button>
                  <button
                    onClick={() => setActivePackerFilter('ALL')}
                    className="text-purple-600 hover:underline font-semibold ml-1 cursor-pointer"
                  >
                    {pick('View all bags', 'Voir tous les bagages', '查看所有行李')}
                  </button>
                </div>
              ) : (
                displayedBags.map((bag) => {
                  const isSelected = bag.id === currentBag?.id;
                  
                  // If filtering by specific traveler, show that traveler's items count in this bag!
                  const bagItemsForView = activePackerFilter === 'ALL'
                    ? bag.items
                    : bag.items.filter((i) => (i.packedFor || bag.assignedTo) === activePackerFilter);
                  
                  const bagPacked = bagItemsForView.filter((i) => i.isPacked).length;
                  const bagTotal = bagItemsForView.length;

                  return (
                    <div
                      key={bag.id}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 transition-all border ${
                        isSelected
                          ? 'bg-purple-600 border-purple-600 text-white shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedBagId(bag.id)}
                        className="flex items-center gap-2 text-left cursor-pointer"
                      >
                        <div className={isSelected ? 'text-white' : ''}>{getBagIcon(bag.type)}</div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold leading-tight whitespace-normal">{bag.label}</p>
                            {bag.assignedTo && (
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md ${
                                  isSelected
                                    ? 'bg-white/20 text-white'
                                    : 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                                }`}
                              >
                                {bag.assignedTo.split(' ')[0]}
                              </span>
                            )}
                          </div>
                          <p className={`text-[10px] ${isSelected ? 'text-purple-100' : 'text-slate-400 dark:text-slate-500'}`}>
                            {getBagTypeBadge(bag.type)} · {bagPacked}/{bagTotal}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setBagToEdit(bag);
                        }}
                        className={`p-1 rounded-md transition-colors cursor-pointer ${
                          isSelected
                            ? 'text-purple-200 hover:text-white hover:bg-purple-700'
                            : 'text-slate-400 hover:text-purple-600 hover:bg-purple-100/60 dark:hover:bg-slate-700'
                        }`}
                        title={pick(`Edit name of "${bag.label}"`, `Modifier le nom de « ${bag.label} »`, `编辑“${bag.label}”的名称`)}
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })
              )}

              {/* Add Bag Button */}
              <button
                onClick={handleOpenAddBagSafe}
                className="h-10 px-3 rounded-xl border border-dashed border-purple-300 dark:border-purple-700/80 bg-purple-50/50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-100/60 dark:hover:bg-purple-900/40 flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                title={pick('Add luggage bag to trip', 'Ajouter un bagage au voyage', '为本次行程添加行李')}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{pick('Add Bag', 'Ajouter un bagage', '添加行李')}</span>
                {!isPro && trip.bags.length >= 3 && (
                  <span className="text-[9px] bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 px-1.5 py-0.2 rounded-md font-bold flex items-center gap-0.5">
                    <Crown className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> Max
                  </span>
                )}
              </button>

              {/* Manage Bags in Dedicated Tab */}
              {onNavigateToBags && (
                <button
                  type="button"
                  onClick={onNavigateToBags}
                  className="h-10 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 text-xs font-bold hover:bg-purple-50 dark:hover:bg-purple-950/60 flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer shadow-2xs"
                  title={pick('Open dedicated Bags manager tab', 'Ouvrir l’onglet de gestion des bagages', '打开行李管理标签页')}
                >
                  <Luggage className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>{pick(`All Bags (${trip.bags.length})`, `Tous les bagages (${trip.bags.length})`, `全部行李 (${trip.bags.length})`)}</span>
                  <ArrowRight className="w-3 h-3 text-purple-400" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* CARRY-ON LIQUID DISCLAIMER (Only shown for flight carry-on luggage) */}
      {/* ============================================================== */}
      {currentBag && currentBag.type === 'CARRY_ON' && isFlight && (() => {
        const liquidRegion = inferDepartureLiquidRegion(trip.originCity);
        return (
          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 w-full">
            <div className="rounded-2xl border border-purple-300 dark:border-purple-800 bg-linear-to-r from-purple-50 via-fuchsia-50/40 to-white dark:from-purple-950/50 dark:via-purple-900/30 dark:to-slate-900 p-3.5 sm:p-4 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Droplets className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-purple-950 dark:text-purple-100 flex items-center gap-1.5 flex-wrap">
                    <span>
                      {isZh
                        ? liquidRegion === 'CA'
                          ? '随身液体与非固体食物提示（加拿大 CATSA 规定）'
                          : liquidRegion === 'US'
                            ? '随身液体额度提示（美国 TSA 3-1-1 规则）'
                            : '随身液体额度提示（美国 TSA 3-1-1 与加拿大 CATSA）'
                        : isFr
                          ? liquidRegion === 'CA'
                            ? 'Avis liquides et aliments non solides en cabine (ACSTA Canada)'
                            : liquidRegion === 'US'
                              ? 'Avis franchise liquides en cabine (règle TSA 3-1-1 É.-U.)'
                              : 'Avis franchise liquides en cabine (TSA É.-U. et ACSTA Canada)'
                          : liquidRegion === 'CA'
                            ? 'Carry-On Liquid & Non-Solid Food Notice (Canadian CATSA)'
                            : liquidRegion === 'US'
                              ? 'Carry-On Liquid Allowance Notice (US TSA 3-1-1 Rule)'
                              : 'Carry-On Liquid Allowance Notice (US TSA 3-1-1 & Canada CATSA)'}
                    </span>
                    <span className="text-[10px] bg-purple-200 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-2 py-0.2 rounded-full font-extrabold uppercase">
                      {pick('Security Guide', 'Guide sûreté', '安检须知')}
                    </span>
                  </p>
                  <p className="text-[11px] text-purple-900/80 dark:text-purple-200/80 mt-0.5 leading-snug">
                    {isZh ? (
                      liquidRegion === 'CA' ? (
                        <>
                          加拿大始发航班：液体、气雾剂、凝胶及非固体食物（酸奶、抹酱、糖浆）单瓶容器须不超过{' '}
                          <strong className="text-purple-950 dark:text-white">100 mL / 100 g</strong>，并统一装入每人 1 个封闭可重复密封的透明塑料袋（最大 1 L）内。经主动申报后，婴儿配方奶、母乳及药品可获豁免。
                        </>
                      ) : liquidRegion === 'US' ? (
                        <>
                          美国始发航班：液体、凝胶及气雾剂单瓶容器须不超过{' '}
                          <strong className="text-purple-950 dark:text-white">3.4 fl oz (100 mL)</strong>，并统一装入每人 1 个 1 夸脱透明密封袋内。经主动申报后，婴儿配方奶、母乳及药品可获豁免。
                        </>
                      ) : (
                        <>
                          单瓶容器须不超过 <strong className="text-purple-950 dark:text-white">100 mL (3.4 fl oz)</strong>，并装入每人 1 个 1 夸脱透明密封袋（美国 TSA）或 1 L 封闭可重复密封透明塑料袋（加拿大 CATSA）。经申报的医药液体及婴儿液体可获豁免；最终能否随身携带以安检员现场判断为准。
                        </>
                      )
                    ) : isFr ? (
                      liquidRegion === 'CA' ? (
                        <>
                          Pour les départs du Canada, les liquides, aérosols, gels et aliments non solides (yogourt, tartinades, sirop) doivent être dans des contenants de{' '}
                          <strong className="text-purple-950 dark:text-white">100 mL / 100 g ou moins</strong> dans UN sac transparent fermé et refermable (max. 1 L) par passager. Les préparations pour nourrissons, le lait maternel et les médicaments sont exemptés lorsqu’ils sont déclarés.
                        </>
                      ) : liquidRegion === 'US' ? (
                        <>
                          Pour les départs des É.-U., les liquides, gels et aérosols doivent être dans des contenants de{' '}
                          <strong className="text-purple-950 dark:text-white">3,4 oz liq. (100 mL) ou moins</strong> dans UN sac transparent refermable d’un quart de gallon par passager. Les préparations pour nourrissons, le lait maternel et les médicaments sont exemptés lorsqu’ils sont déclarés.
                        </>
                      ) : (
                        <>
                          Les contenants doivent être de <strong className="text-purple-950 dark:text-white">100 mL (3,4 oz liq.) ou moins</strong> dans UN sac transparent refermable de 1 L (ACSTA Canada) ou 1 quart (TSA É.-U.). Les liquides médicaux et pour nourrissons sont exemptés lorsqu’ils sont déclarés ; les agents de contrôle ont le dernier mot.
                        </>
                      )
                    ) : liquidRegion === 'CA' ? (
                      <>
                        For Canadian departures, liquids, aerosols, gels, and non-solid foods (yogurt, spreads, syrup) must be in containers of{' '}
                        <strong className="text-purple-950 dark:text-white">100 mL / 100 g or less</strong> inside ONE clear, closed, resealable plastic bag (max 1 L) per passenger. Baby formula, breast milk, and medications are exempt when declared.
                      </>
                    ) : liquidRegion === 'US' ? (
                      <>
                        For US departures, liquids, gels, and aerosols must be in containers of{' '}
                        <strong className="text-purple-950 dark:text-white">3.4 fl oz (100 mL) or less</strong> inside ONE clear quart-sized zip-top bag per passenger. Baby formula, breast milk, and medications are exempt when declared.
                      </>
                    ) : (
                      <>
                        Containers must be <strong className="text-purple-950 dark:text-white">3.4 fl oz (100 mL) or less</strong> inside ONE clear 1-quart zip-top bag (US TSA) or 1 clear, closed, resealable 1-liter bag (Canada CATSA). Medical &amp; infant liquids are exempt when declared; checkpoint officers make final decisions.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {onNavigateToAllowances && (
                <button
                  onClick={onNavigateToAllowances}
                  className="shrink-0 text-xs font-bold text-purple-700 dark:text-purple-300 hover:text-purple-900 flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-800 shadow-2xs transition-colors cursor-pointer"
                >
                  <span>{pick('View Full Allowance Guide', 'Voir le guide complet des franchises', '查看完整行李额度指南')}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Main Checklist Body */}
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 space-y-4 w-full">
        {/* Recommended Route Intel Bar: Power Converter Brick, Local Currency, Tipping */}
        <RouteIntelBanner trip={trip} />

        {/* Destination Weather & Clothing Packing Advisor */}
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

        {/* Interactive Live Departure Countdown & Smart Reminders (Pro exclusive) */}
        <DepartureCountdownCard trip={trip} />

        {/* Capsule Outfit-Count Ladder & Per-Day Rotation Planner (All Tiers) */}
        <OutfitPlannerSection
          trip={trip}
          targetBagId={currentBag?.id}
          onExpandedChange={setIsOutfitPlannerExpanded}
        />

        {/* Return Flight Repack Banner (When in return trip mode) */}
        {trip.isReturnRepackMode && (
          <div className="rounded-2xl bg-gradient-to-r from-purple-100 via-indigo-100 to-purple-50 dark:from-purple-950/70 dark:via-indigo-950/50 dark:to-slate-900 border border-purple-300 dark:border-purple-800 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                    {isZh
                      ? `返程打包模式（${isFlight ? '返程航班' : '返程'}与酒店退房核对）`
                      : isFr
                        ? `Mode réemballage retour (${isFlight ? 'vol' : 'trajet'} et départ hôtel)`
                        : `Return ${isFlight ? 'Flight' : 'Leg'} & Hotel Checkout Repack Mode`}
                  </h3>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-purple-600 text-white px-2 py-0.2 rounded-md">
                    {pick('Return Active', 'Retour actif', '返程模式中')}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {isZh
                    ? `所有物品均保留${isFlight ? '去程航班' : '去程'}的所在行李与隔层位置。退房打包时逐项勾选，避免遗漏充电器或护照。`
                    : isFr
                      ? `Tous vos articles conservent exactement les mêmes bagages et compartiments qu'à ${isFlight ? 'l\'aller (vol n° 1)' : 'l\'aller'}. Cochez chaque article en rangeant votre chambre pour ne rien oublier.`
                      : `All items are assigned to their exact bags & compartments from ${isFlight ? 'flight #1' : 'your outbound trip'}. Check off each item as you pack your hotel room so no chargers or passports are left behind.`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => resetAllPacked(trip.id)}
                className="h-8 px-3 rounded-xl bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-bold hover:bg-purple-50 cursor-pointer shadow-2xs"
              >
                {pick('Reset Checkboxes', 'Réinitialiser les cases', '重置勾选状态')}
              </button>
              <button
                type="button"
                onClick={() => updateTripDetails(trip.id, { isReturnRepackMode: false })}
                className="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer shadow-2xs"
              >
                {pick('Done Repacking', 'Réemballage terminé', '完成返程打包')}
              </button>
            </div>
          </div>
        )}

        {/* Active Traveler Filter Banner (if filtering by specific person) */}
        {activePackerFilter !== 'ALL' && (
          <div className="rounded-2xl bg-purple-100/70 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800/80 px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
              <div className="text-xs text-purple-950 dark:text-purple-100">
                <span className="font-semibold">{pick('Showing items for ', 'Articles pour ', '当前筛选同行人：')}</span>
                <strong className="font-black">{activePackerFilter}</strong>
                <span className="text-slate-500 dark:text-slate-400 ml-1.5">
                  {isZh
                    ? `（已打包 ${travelerStats.byPerson[activePackerFilter]?.packed ?? 0} / ${travelerStats.byPerson[activePackerFilter]?.total ?? 0} · ${travelerStats.byPerson[activePackerFilter]?.pct ?? 0}%）`
                    : `(${travelerStats.byPerson[activePackerFilter]?.packed ?? 0} ${isFr ? 'sur' : 'of'} ${travelerStats.byPerson[activePackerFilter]?.total ?? 0} ${isFr ? 'emballés' : 'packed'} · ${travelerStats.byPerson[activePackerFilter]?.pct ?? 0}%)`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowOnlyPersonItems(!showOnlyPersonItems)}
                className="text-[11px] font-bold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer"
              >
                {showOnlyPersonItems
                  ? pick('Show all bag items', 'Afficher tous les articles du bagage', '显示此行李内全部物品')
                  : isZh
                    ? `仅显示 ${activePackerFilter.split(' ')[0]} 的物品`
                    : isFr
                      ? `Afficher uniquement les articles de ${activePackerFilter.split(' ')[0]}`
                      : `Show only ${activePackerFilter.split(' ')[0]}'s items`}
              </button>
              <button
                onClick={() => setActivePackerFilter('ALL')}
                className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 cursor-pointer"
              >
                {pick('Reset to All', 'Tout réinitialiser', '显示全部')}
              </button>
            </div>
          </div>
        )}

        {/* Current Bag Overview Card & Weight Gauge */}
        {currentBag && (
          <div className="rounded-2xl border border-purple-100 dark:border-purple-950/60 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-purple-50 dark:border-purple-950/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/70 border border-purple-100 dark:border-purple-900/60 flex items-center justify-center shrink-0">
                  {getBagIcon(currentBag.type)}
                </div>
                <div>
                  {isEditingBagName ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (editBagNameInput.trim()) {
                          renameBag(trip.id, currentBag.id, editBagNameInput.trim());
                          setIsEditingBagName(false);
                        }
                      }}
                      className="flex items-center gap-1.5"
                    >
                      <input
                        type="text"
                        required
                        autoFocus
                        value={editBagNameInput}
                        onChange={(e) => setEditBagNameInput(e.target.value)}
                        placeholder={pick('Bag label / name', 'Nom du bagage', '行李名称 / 标签')}
                        className="h-8 px-2.5 text-xs font-bold rounded-lg border border-purple-400 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                      />
                      <button
                        type="submit"
                        className="h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                        title={pick('Save bag name', 'Enregistrer le nom du bagage', '保存行李名称')}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>{pick('Save', 'Enregistrer', '保存')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingBagName(false)}
                        className="h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setBagToEdit(currentBag)}
                        className="text-base font-bold text-slate-900 dark:text-white hover:text-purple-600 dark:hover:text-purple-400 transition-colors cursor-pointer text-left"
                        title={pick('Click to edit or rename this baggage', 'Cliquer pour modifier ou renommer ce bagage', '点击编辑或重命名此行李')}
                      >
                        {currentBag.label}
                      </button>

                      <button
                        type="button"
                        onClick={() => setBagToEdit(currentBag)}
                        className="h-7 px-2.5 rounded-lg border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 text-xs font-semibold flex items-center gap-1 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors cursor-pointer shadow-2xs"
                        title={pick('Edit name, type or weight of this bag', 'Modifier le nom, le type ou le poids de ce bagage', '修改此行李的名称、类型或空箱重量')}
                      >
                        <Edit3 className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                        <span>{pick('Edit / Rename', 'Modifier / Renommer', '编辑 / 重命名')}</span>
                      </button>

                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                        {getBagTypeBadge(currentBag.type)}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                        (currentBag.material || 'HARD_SHELL') === 'HARD_SHELL'
                          ? 'bg-purple-50 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                          : 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                      }`}>
                        {(currentBag.material || 'HARD_SHELL') === 'HARD_SHELL' ? (
                          <Shield className="w-2.5 h-2.5 text-purple-600" />
                        ) : (
                          <Layers className="w-2.5 h-2.5 text-indigo-500" />
                        )}
                        <span>
                          {(currentBag.material || 'HARD_SHELL') === 'HARD_SHELL'
                            ? pick('Hard Shell', 'Coque rigide', '硬壳箱')
                            : pick('Fabric', 'Tissu', '软包 / 布面')}{' '}
                          · {displayTare.toFixed(1)} {unitLabel}
                        </span>
                      </span>
                      {currentBag.assignedTo && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {pick(`Assigned to: ${currentBag.assignedTo}`, `Attribué à : ${currentBag.assignedTo}`, `归属：${currentBag.assignedTo}`)}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isZh
                      ? `已打包 ${currentBag.items.filter((i) => i.isPacked).length} / ${currentBag.items.length} 件物品`
                      : isFr
                        ? `${currentBag.items.filter((i) => i.isPacked).length} sur ${currentBag.items.length} ${currentBag.items.length === 1 ? 'article emballé' : 'articles emballés'}`
                        : `${currentBag.items.filter((i) => i.isPacked).length} of ${currentBag.items.length} ${currentBag.items.length === 1 ? 'item' : 'items'} packed`}
                  </p>
                </div>
              </div>

              {/* Weight Indicator */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="flex items-center gap-1.5 justify-end">
                    <Scale className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {displayWeight.toFixed(1)} {unitLabel}
                    </span>
                    {hasNoWeightLimit ? (
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {isZh
                          ? `（${isFlight ? '航司' : '该行程'}无重量上限）`
                          : isFr
                            ? `(Aucune limite de poids${isFlight ? ' aérienne' : ''})`
                            : `(No ${isFlight ? 'airline ' : ''}weight limit)`}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        / {bagWeightStatus?.displayLimit || `${typicalLimitDisplay} ${unitLabel}`}{' '}
                        {bagWeightStatus?.isCombinedCabinCap
                          ? pick('combined cabin pool (Carry-On + Personal Item)', 'pool cabine combiné (cabine + personnel)', '客舱合并限重（随身 + 个人物品）')
                          : pick('cap', 'max', '上限')}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">
                    {isZh
                      ? `含 ${displayTare.toFixed(1)} ${unitLabel} ${(currentBag.material || 'HARD_SHELL') === 'FABRIC' ? '软包' : '硬壳箱'}空重`
                      : isFr
                        ? `incl. bagage ${(currentBag.material || 'HARD_SHELL') === 'FABRIC' ? 'en tissu' : 'à coque rigide'} de ${displayTare.toFixed(1)} ${unitLabel}`
                        : `incl. ${displayTare.toFixed(1)} ${unitLabel} ${(currentBag.material || 'HARD_SHELL') === 'FABRIC' ? 'fabric' : 'hard shell'} bag`}
                  </p>
                </div>

                {trip.bags.length > 1 && (
                  <button
                    onClick={() => removeBagFromTrip(trip.id, currentBag.id)}
                    className="w-8 h-8 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center transition-colors cursor-pointer"
                    title={pick('Remove this bag', 'Retirer ce bagage', '移除此行李')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Weight Progress Bar */}
            <div className="mt-3.5">
              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    hasNoWeightLimit
                      ? 'bg-purple-600'
                      : isOverweight
                        ? 'bg-rose-500'
                        : isNearLimit
                          ? 'bg-amber-500'
                          : 'bg-purple-600'
                  }`}
                  style={{ width: `${Math.min(weightPercentage, 100)}%` }}
                />
              </div>

              {!hasNoWeightLimit && isOverweight && (
                <div className="flex items-center gap-1.5 mt-2 text-rose-600 dark:text-rose-400 text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isZh
                      ? `注意：此行李预估重量已超出承运方 ${typicalLimitDisplay} ${unitLabel} 限额，可能需要支付超重费用。`
                      : isFr
                        ? `Attention : ce bagage risque de dépasser la limite de ${typicalLimitDisplay} ${unitLabel} du transporteur! Des frais de surpoids peuvent s'appliquer.`
                        : `Warning: Bag is estimated to exceed the carrier ${typicalLimitDisplay} ${unitLabel} weight limit! Surcharges may apply.`}
                  </span>
                </div>
              )}

              {/* Souvenir Buffer Warning Bar */}
              {!hasNoWeightLimit && weightPercentage >= 75 && !isOverweight && (
                <div className="flex items-center justify-between p-3 mt-3 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-950 dark:text-amber-200 animate-in fade-in">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <span className="font-extrabold text-amber-900 dark:text-amber-300">
                        {isZh
                          ? `返程与伴手礼余量提示（已装约 ${weightPercentage.toFixed(0)}%）：`
                          : isFr
                            ? `Marge souvenirs et retour (${weightPercentage.toFixed(0)} % plein) :`
                            : `Souvenir & Return Buffer Notice (${weightPercentage.toFixed(0)}% full):`}
                      </span>
                      <p className="text-[11px] text-amber-800/90 dark:text-amber-200/90 mt-0.5">
                        {isZh
                          ? `重量已接近 ${typicalLimitDisplay} ${unitLabel} 上限！建议保留 15%–20% 的重量与空间余量，以便返程携带伴手礼与采购物品。`
                          : isFr
                            ? `Vous approchez de la limite maximale de ${typicalLimitDisplay} ${unitLabel}! Les voyageurs fréquents recommandent de conserver 15 % à 20 % de poids et d'espace libres pour vos souvenirs et achats au retour.`
                            : `You're nearing the ${typicalLimitDisplay} ${unitLabel} maximum! Frequent flyers recommend leaving 15%–20% weight and volume free so you have room for souvenirs, conference materials, and hotel gifts on the way back.`}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Empty Bags State (If trip has no bags configured) */}
        {!currentBag && (
          <div className="rounded-3xl border border-dashed border-purple-200 dark:border-purple-800 bg-white/70 dark:bg-slate-900/60 p-8 text-center shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-300 flex items-center justify-center mx-auto mb-3">
              <Luggage className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {pick('No Luggage Added Yet', 'Aucun bagage ajouté', '尚未添加任何行李')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto mb-5 leading-relaxed">
              {isZh
                ? `添加个人物品包（背包、随身包）、登机随身箱或托运大箱，即可管理清单、核对${isFlight ? '航司' : '承运方'}限额并估算重量。`
                : isFr
                  ? `Ajoutez un article personnel (sac à dos, sac à main), un bagage à main ou une valise enregistrée pour suivre vos articles, vérifier les limites ${isFlight ? 'des compagnies aériennes' : 'du transporteur'} et calculer le poids.`
                  : `Add a Personal Item (backpack, purse), Carry-On Bag, or Checked Suitcase to track items, check ${isFlight ? 'airline' : 'carrier'} limits, and calculate bag weight.`}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                onClick={() => {
                  const bagCheck = canAddBag(trip.bags, 'PERSONAL');
                  if (!bagCheck.allowed) {
                    openPaywall(bagCheck.reason);
                    return;
                  }
                  addBagToTrip(trip.id, 'PERSONAL', pick('Backpack / Personal Item', 'Sac à dos / article personnel', '双肩包 / 个人物品包'));
                }}
                className="h-10 px-4 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-semibold hover:bg-purple-100 transition-colors cursor-pointer"
              >
                {pick('+ Add Personal Item', '+ Article personnel', '+ 添加个人物品包')}
              </button>
              <button
                onClick={() => {
                  const bagCheck = canAddBag(trip.bags, 'CARRY_ON');
                  if (!bagCheck.allowed) {
                    openPaywall(bagCheck.reason);
                    return;
                  }
                  addBagToTrip(trip.id, 'CARRY_ON', pick('Main Carry-On', 'Bagage à main principal', '主随身登机箱'));
                }}
                className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md shadow-purple-600/25 transition-all cursor-pointer"
              >
                {pick('+ Add Carry-On Bag', '+ Bagage à main', '+ 添加随身行李')}
              </button>
              <button
                onClick={() => {
                  const bagCheck = canAddBag(trip.bags, 'CHECKED');
                  if (!bagCheck.allowed) {
                    openPaywall(bagCheck.reason);
                    return;
                  }
                  addBagToTrip(trip.id, 'CHECKED', pick('Checked Suitcase', 'Valise enregistrée', '托运行李箱'));
                }}
                className="h-10 px-4 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-semibold hover:bg-purple-100 transition-colors cursor-pointer"
              >
                {pick('+ Add Checked Bag', '+ Bagage enregistré', '+ 添加托运行李')}
              </button>
            </div>
          </div>
        )}

        {/* Search & Filter Bar */}
        {currentBag && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={pick('Search items, compartments, or traveler name...', 'Rechercher articles, compartiments ou voyageur...', '搜索物品、隔层位置或同行人姓名...')}
              className="w-full h-10 pl-9 pr-3 text-xs rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-hidden focus:border-purple-500 transition-colors"
            />
          </div>

          <div className="flex items-center flex-wrap gap-2 shrink-0">
            <div className="flex items-center gap-1 bg-purple-50 dark:bg-slate-900 p-1 rounded-xl border border-purple-100 dark:border-purple-900/40">
              {(['all', 'unpacked', 'packed'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setFilterMode(mode)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    filterMode === mode
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-purple-600'
                  }`}
                >
                  {isZh
                    ? (mode === 'all' ? '全部' : mode === 'unpacked' ? '未打包' : '已打包')
                    : isFr
                      ? (mode === 'all' ? 'Tout' : mode === 'unpacked' ? 'À emballer' : 'Emballés')
                      : (mode === 'all' ? 'All' : mode === 'unpacked' ? 'Unpacked' : 'Packed')}
                </button>
              ))}
            </div>

            {/* Always-reachable Add Item Button (keeps add flow reachable when outfit planner is expanded and hides overlapping FAB) */}
            <button
              type="button"
              data-testid="checklist-add-item-btn"
              onClick={() => onOpenAddItem(currentBag.id)}
              className="h-10 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/20 active:scale-95"
              title={pick('Add an item to this bag', 'Ajouter un article à ce bagage', '向此行李添加物品')}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{pick('Add Item', 'Ajouter un article', '添加物品')}</span>
            </button>

            {/* Personal Item Library ("My items") Button */}
            <button
              type="button"
              onClick={() => setShowPersonalItemsModal(true)}
              className="h-10 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer border bg-white dark:bg-slate-900 hover:bg-purple-50 dark:hover:bg-slate-800 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
              title={pick('Open your personal custom-weight items library', 'Ouvrir votre bibliothèque d’articles et poids personnalisés', '打开常用物品与自定义重量库')}
            >
              <Scale className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>{pick('My items', 'Mes articles', '我的物品库')}</span>
            </button>

            {/* Presets & Templates Button */}
            <button
              onClick={() => setShowPresetsModal(true)}
              className="h-10 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer border bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
              title={pick('Browse packing kits or load preset items into this bag (Silver+)', 'Parcourir les trousses prédéfinies ou charger des articles (Silver+)', '浏览打包套装或导入预设物品（Silver+）')}
            >
              <FolderCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span className="hidden sm:inline">{pick('Presets', 'Préréglages', '预设套装')}</span>
              <span className="sm:hidden">{pick('Presets', 'Préréglages', '预设')}</span>
              {!isPro && <Crown className="w-3 h-3 fill-amber-400 text-amber-500" />}
            </button>

            {/* Emergency Luggage QR Tag Generator */}
            <button
              onClick={() => setShowLuggageQrModal(true)}
              className="h-10 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer border bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800"
              title={pick('Preview and generate a privacy-safe emergency luggage QR tag', 'Prévisualiser et générer une étiquette QR d\'urgence confidentielle', '预览并生成保护隐私的紧急寻回二维码行李牌')}
            >
              <QrCode className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="hidden sm:inline">{pick('QR Bag Tag', 'Étiquette QR', '二维码行李牌')}</span>
              <span className="sm:hidden">{pick('QR Tag', 'QR', '二维码牌')}</span>
              {!isPro && (
                <span className="inline-flex items-center gap-0.5 bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 font-black text-[9px] px-1.5 py-0.2 rounded shadow-2xs">
                  {pick('PREVIEW', 'APERÇU', '预览')}
                </span>
              )}
            </button>

            {/* PDF Export Button (Silver+ feature) */}
            <button
              onClick={handleExportPDF}
              className={`h-10 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer border ${
                isPro
                  ? 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600 shadow-purple-600/20 active:scale-95'
                  : 'bg-white dark:bg-slate-900 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-slate-700 dark:text-slate-200 border-purple-200 dark:border-purple-800'
              }`}
              title={pick('Download packing list as a formatted PDF with baggage headers', 'Télécharger la liste d\'emballage en PDF formaté avec en-têtes par bagage', '导出带行李分组标题的格式化 PDF 打包清单')}
            >
              <FileDown className="w-4 h-4" />
              <span className="hidden sm:inline">{pick('Export PDF', 'Exporter PDF', '导出 PDF')}</span>
              <span className="sm:hidden">PDF</span>
              {!isPro && (
                <span className="text-[9px] font-black uppercase tracking-wider bg-amber-500 text-white px-1.5 py-0.2 rounded-md flex items-center gap-0.5">
                  <Crown className="w-2.5 h-2.5 fill-white" /> Silver+
                </span>
              )}
            </button>
          </div>
        </div>
        )}

        {/* Items List */}
        {currentBag && (
          <div className="space-y-2">
            {filteredItems.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-purple-200 dark:border-purple-900/60 bg-white/50 dark:bg-slate-900/50">
                <Luggage className="w-10 h-10 text-purple-300 dark:text-purple-700 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {pick('No items found', 'Aucun article trouvé', '未找到匹配物品')}
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  {searchQuery
                    ? pick(`No items match "${searchQuery}"`, `Aucun article ne correspond à « ${searchQuery} »`, `没有与“${searchQuery}”匹配的物品`)
                    : activePackerFilter !== 'ALL'
                    ? pick(`No items packed for ${activePackerFilter} in this bag yet.`, `Aucun article emballé pour ${activePackerFilter} dans ce bagage pour le moment.`, `此行李中暂未为 ${activePackerFilter} 添加物品。`)
                    : pick('This bag is currently empty. Tap Add Item below or pick from quick suggestions.', 'Ce bagage est actuellement vide. Touchez Ajouter un article ci-dessous ou choisissez parmi les suggestions rapides.', '此行李目前为空。点击下方“添加物品”或从快速建议中一键加入。')}
                </p>
                <button
                  onClick={() => onOpenAddItem(currentBag.id)}
                  className="mt-4 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-md shadow-purple-600/20 cursor-pointer"
                >
                  {pick('+ Add Item to Bag', '+ Ajouter un article au bagage', '+ 添加物品到此行李')}
                </button>
              </div>
            ) : (
              filteredItems.map((item) => {
                const displayItemWeight = getItemDisplayedWeight(item, weightUnit);

                return (
                  <div
                    key={item.id}
                    className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 p-3 sm:p-3.5 rounded-2xl border transition-all ${
                      item.isPacked
                        ? 'bg-purple-50/40 dark:bg-purple-950/20 border-purple-200/60 dark:border-purple-900/40 opacity-80'
                        : 'bg-white dark:bg-slate-900 border-purple-100 dark:border-purple-950/60 shadow-2xs hover:border-purple-300'
                    }`}
                  >
                    {/* Checkbox */}
                    <button
                      onClick={() => toggleItemPacked(trip.id, currentBag.id, item.id)}
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors border cursor-pointer ${
                        item.isPacked
                          ? 'bg-purple-600 border-purple-600 text-white shadow-xs'
                          : 'border-purple-300 dark:border-slate-700 hover:border-purple-500'
                      }`}
                      aria-label={
                        item.isPacked
                          ? pick('Mark item unpacked', 'Marquer comme non emballé', '标记为未打包')
                          : pick('Mark item packed', 'Marquer comme emballé', '标记为已打包')
                      }
                    >
                      {item.isPacked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    {/* Item Details */}
                    <div className="flex-1 min-w-0 basis-[210px]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs font-bold leading-tight ${
                            item.isPacked
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                        {item.name}
                        </span>

                        {isFlight && (() => {
                          const liquidRegion = inferDepartureLiquidRegion(trip.originCity);
                          const lq = scanItemForLiquids(item.name, currentBag.type, liquidRegion, lang);
                          if (!lq.isLiquid) return null;
                          if (lq.status === 'NON_COMPLIANT') {
                            return (
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-900 inline-flex items-center gap-1 max-w-full leading-tight" title={lq.alertMessage}>
                                <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                                <span>{lq.badgeLabel || pick('Exceeds 100 mL — checked bags only', 'Dépasse 100 ml — bagages enregistrés seulement', '超过 100 mL — 仅限托运')}</span>
                              </span>
                            );
                          }
                          if (lq.status === 'COMPLIANT') {
                            return (
                              <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                <Check className="w-2.5 h-2.5 stroke-[3] shrink-0" />
                                <span>{lq.badgeLabel || getLiquidsPassLabel(lang)}</span>
                              </span>
                            );
                          }
                          if (lq.status === 'CHECKED_PERMITTED') {
                            return (
                              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                <Droplets className="w-2.5 h-2.5 shrink-0" />
                                <span>{pick('Checked Liquid', 'Liquide en soute', '可托运液体')}</span>
                              </span>
                            );
                          }
                          return (
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                              <Droplets className="w-2.5 h-2.5 shrink-0" />
                              <span>{lq.badgeLabel || pick('≤100 mL / 3.4 fl oz', '≤100 ml / 3,4 oz', '≤100 mL / 3.4 fl oz')}</span>
                            </span>
                          );
                        })()}

                        {item.quantity > 1 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                            x{item.quantity}
                          </span>
                        )}

                        {/* Person Tag */}
                        {item.packedFor && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-fuchsia-100 dark:bg-fuchsia-950/80 text-fuchsia-800 dark:text-fuchsia-300 flex items-center gap-0.5">
                            <User className="w-2.5 h-2.5" />
                            <span>{item.packedFor}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-purple-400" />
                          <span>{item.location}</span>
                        </span>
                        <span>·</span>
                        <span>
                          ~{displayItemWeight.toFixed(1)} {unitLabel}
                        </span>
                      </div>
                    </div>

                    {/* Reassign Person Dropdown */}
                    {familyMembers.length > 1 && (
                      <select
                        value={item.packedFor || currentBag.assignedTo || familyMembers[0]}
                        onChange={(e) => updateItemPacker(trip.id, currentBag.id, item.id, e.target.value)}
                        className="text-[10px] font-semibold h-7 px-1.5 rounded-lg border border-purple-100 dark:border-slate-800 bg-purple-50/50 dark:bg-slate-800 text-purple-800 dark:text-purple-300 focus:outline-hidden hidden sm:block cursor-pointer"
                        title={pick('Change traveler this item belongs to', 'Changer le voyageur associé à cet article', '更改此物品归属的同行人')}
                      >
                        {familyMembers.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    )}

                    {/* Quantity Stepper */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          updateItemQuantity(trip.id, currentBag.id, item.id, item.quantity - 1)
                        }
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-purple-100 dark:hover:bg-purple-950 text-xs font-bold flex items-center justify-center transition-colors cursor-pointer"
                        aria-label={pick('Decrease quantity', 'Diminuer la quantité', '减少数量')}
                      >
                        -
                      </button>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateItemQuantity(trip.id, currentBag.id, item.id, item.quantity + 1)
                        }
                        className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-purple-100 dark:hover:bg-purple-950 text-xs font-bold flex items-center justify-center transition-colors cursor-pointer"
                        aria-label={pick('Increase quantity', 'Augmenter la quantité', '增加数量')}
                      >
                        +
                      </button>
                    </div>

                    {/* Delete Item */}
                    <button
                      onClick={() => removeItem(trip.id, currentBag.id, item.id)}
                      className="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      aria-label={pick('Delete item', 'Supprimer l\'article', '删除物品')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Quick Item Suggestions */}
        {currentBag && quickSuggestions.length > 0 && (
          <div className="p-4 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900 dark:text-purple-300">
              <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>
                {pick(
                  `Suggested for ${getBagTypeBadge(currentBag.type)}:`,
                  `Suggestions pour ${getBagTypeBadge(currentBag.type)} :`,
                  `推荐加入${getBagTypeBadge(currentBag.type)}：`
                )}
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {quickSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() =>
                    addItemToBag(
                      trip.id,
                      currentBag.id,
                      suggestion,
                      pick('Main Compartment', 'Compartiment principal', '主隔层'),
                      1,
                      activePackerFilter !== 'ALL' ? activePackerFilter : currentBag.assignedTo
                    )
                  }
                  className="px-2.5 py-1 text-xs rounded-xl bg-white dark:bg-slate-800 text-purple-900 dark:text-purple-200 border border-purple-200/80 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/60 shadow-2xs transition-colors flex items-center gap-1 cursor-pointer font-medium"
                >
                  <Plus className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                  <span>{suggestion}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Floating Action Button: Add Item (hidden while outfit planner is expanded so it never overlaps controls) */}
      {currentBag && !isOutfitPlannerExpanded && (
        <div className="fixed bottom-20 right-6 z-20">
          <button
            onClick={() => onOpenAddItem(currentBag.id)}
            className="h-13 px-5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-2 shadow-xl shadow-purple-600/30 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span>{pick('Add Item', 'Ajouter un article', '添加物品')}</span>
            {activePackerFilter !== 'ALL' && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white">
                {pick('for', 'pour', '给')} {activePackerFilter.split(' ')[0]}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Edit Baggage Dialog */}
      <EditBagDialog
        isOpen={bagToEdit !== null}
        onClose={() => setBagToEdit(null)}
        bag={bagToEdit}
        tripId={trip.id}
        familyMembers={familyMembers}
        weightUnit={weightUnit}
      />

      {/* Frequent Traveler Presets Modal */}
      {showPresetsModal && currentBag && (
        <PackingPresetsModal
          isOpen={showPresetsModal}
          onClose={() => setShowPresetsModal(false)}
          trip={trip}
          targetBag={currentBag}
        />
      )}

      {/* Emergency Luggage Recovery QR Tag Modal */}
      {showLuggageQrModal && currentBag && (
        <LuggageQrTagModal
          isOpen={showLuggageQrModal}
          onClose={() => setShowLuggageQrModal(false)}
          trip={trip}
          bag={currentBag}
        />
      )}

      {/* Personal Item Library ("My items") Modal */}
      <PersonalItemsModal
        isOpen={showPersonalItemsModal}
        onClose={() => setShowPersonalItemsModal(false)}
        trip={trip}
        defaultBagId={currentBag?.id}
      />
    </div>
  );
};
