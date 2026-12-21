import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useAuth } from '../context/AuthContext';
import { TravelType, BagType, BagMaterial, getUserPresetWeightLbs, getUpdatedBagLabelForType } from '../types/travel';
import { 
  X, 
  Plus, 
  Trash2, 
  Luggage, 
  Plane, 
  Train, 
  Car, 
  Ship, 
  Bus, 
  Users, 
  User, 
  AlertCircle, 
  Sparkles, 
  Crown, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Calendar, 
  Clock, 
  MapPin, 
  Briefcase, 
  CheckCircle2,
  HelpCircle,
  Shield,
  Layers,
  Zap,
  Maximize2,
  Minimize2,
  Lock,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { UniversalLocationSearchInput } from './UniversalLocationSearchInput';
import { CarrierSearchInput } from './CarrierSearchInput';
import { DatePickerInput } from './DatePickerInput';
import { getAirlineFareFamilies, deriveSeatClassFromFareFamily } from '../data/airlineFareFamilies';
import { deriveRouteRegionFromTrip, getRouteRegionShortLabel } from '../data/routeRegions';
import { checkPassportValidity } from '../utils/passportValidity';
import { trackEvent, trackEventOnce } from '../utils/analytics';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { TRIAL_CTA_LABEL_ZH, TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';
import { hasReachedValueMoment, VALUE_MOMENT_EVENT } from '../utils/valueMoment';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeFareFamily } from '../i18n/airlinesFr';
import { getLuggageLibrary } from '../utils/luggageLibrary';
import { LuggageProfile } from '../types/travel';

interface AddTripDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onTripCreated?: () => void;
  onSampleTripLoaded?: () => void;
  editingTripId?: string;
  initialTripTitle?: string;
  initialTravelType?: TravelType;
  initialDestinationCity?: string;
  initialOriginCity?: string;
  initialCarrier?: string;
  initialSeatClass?: string;
  initialFareFamily?: string;
  initialDepartureDate?: string;
  initialDepartureTime?: string;
  initialReturnTripDate?: string;
  initialReturnTripTime?: string;
  initialAircraftType?: string;
  initialPassportExpiryDate?: string;
  initialTravelers?: string[];
  isOnboarding?: boolean;
  initialBags?: Array<{ 
    type: BagType; 
    label: string; 
    assignedTo?: string;
    material?: BagMaterial;
    emptyBagWeightLbs?: number;
  }>;
}

export const AddTripDialog: React.FC<AddTripDialogProps> = ({ 
  isOpen, 
  onClose, 
  onTripCreated,
  onSampleTripLoaded,
  editingTripId,
  initialTripTitle,
  initialTravelType, 
  initialDestinationCity,
  initialOriginCity,
  initialCarrier,
  initialSeatClass,
  initialFareFamily,
  initialDepartureDate,
  initialDepartureTime,
  initialReturnTripDate,
  initialReturnTripTime,
  initialAircraftType,
  initialPassportExpiryDate,
  initialTravelers,
  isOnboarding,
  initialBags
}) => {
  const { addTrip, updateTripDetails, loadDemoTrip, selectTrip } = usePacking();
  const { isPro, tier, canAddTraveler, canAddBag, canAddTrip, openPaywall } = useSubscription();
  const { user } = useAuth();
  const { lang, isFr, isZh, lPath } = useLanguage();
  const activeTrialCtaLabel = isFr ? TRIAL_CTA_LABEL_FR : isZh ? TRIAL_CTA_LABEL_ZH : TRIAL_CTA_LABEL;
  const activeTrialTermsExact = isFr ? TRIAL_TERMS_EXACT_FR : isZh ? TRIAL_TERMS_EXACT_ZH : TRIAL_TERMS_EXACT;

  // Dialog expand/fullscreen mode (default: expanded for spacious, easy-to-read view)
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('gateready_trip_dialog_expanded');
      // Default to true (expanded) unless user explicitly saved false
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const toggleExpanded = () => {
    setIsExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('gateready_trip_dialog_expanded', String(next));
      } catch {}
      return next;
    });
  };

  // Active Setup Step: 'destination' (Step 1) -> 'carrier' (Step 2) -> 'baggage' (Step 3)
  const [activeTab, setActiveTab] = useState<'destination' | 'carrier' | 'baggage'>('destination');

  // Tab 1: Journey Details State - completely blank for a new trip setup
  const [name, setName] = useState('');
  const [travelType, setTravelType] = useState<TravelType>('PLANE');
  const [companyName, setCompanyName] = useState('');
  const [seatOrSize, setSeatOrSize] = useState('Main Cabin');
  const [originCity, setOriginCity] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [returnTripDate, setReturnTripDate] = useState('');
  const [returnTripTime, setReturnTripTime] = useState('');
  const [aircraftType, setAircraftType] = useState('');
  const [fareFamily, setFareFamily] = useState<string>(initialFareFamily || '');
  const [passportExpiryDate, setPassportExpiryDate] = useState('');
  const [originSelected, setOriginSelected] = useState(false);
  const [step1Error, setStep1Error] = useState('');

  const passportWarning = React.useMemo(() => {
    if (!passportExpiryDate) return null;
    const res = checkPassportValidity(passportExpiryDate, returnTripDate, departureDate, lang);
    return res.hasWarning ? res.message : null;
  }, [passportExpiryDate, returnTripDate, departureDate, lang]);

  const derivedRouteRegion = React.useMemo(() => {
    if (travelType !== 'PLANE') return undefined;
    return deriveRouteRegionFromTrip(originCity, destinationCity);
  }, [travelType, originCity, destinationCity]);

  const airlineFareFamilies = React.useMemo(() => {
    if (travelType !== 'PLANE' || !companyName) return [];
    return getAirlineFareFamilies(companyName, derivedRouteRegion);
  }, [travelType, companyName, derivedRouteRegion]);

  useEffect(() => {
    if (airlineFareFamilies.length > 0) {
      if (!fareFamily || !airlineFareFamilies.some((f) => f.id === fareFamily)) {
        const defaultFam = airlineFareFamilies.find((f) => f.isDefault) || airlineFareFamilies[0];
        setFareFamily(defaultFam ? defaultFam.id : '');
      }
    } else {
      setFareFamily('');
    }
  }, [airlineFareFamilies, fareFamily]);

  const [valueMomentReached, setValueMomentReached] = useState<boolean>(() => hasReachedValueMoment());
  const showLockedUpsells = !isPro && valueMomentReached;
  const showPreValueFlow = !isPro && !valueMomentReached;

  useEffect(() => {
    if (isOpen) {
      setValueMomentReached(hasReachedValueMoment());
    }
    const handleValueMoment = () => setValueMomentReached(true);
    window.addEventListener(VALUE_MOMENT_EVENT, handleValueMoment);
    return () => window.removeEventListener(VALUE_MOMENT_EVENT, handleValueMoment);
  }, [isOpen]);

  // Tab 2: Traveler & Baggage State
  const defaultTraveler = user?.displayName ? user.displayName.split(' ')[0] : (isFr ? 'Moi' : isZh ? '我' : 'Me');
  const [familyMembers, setFamilyMembers] = useState<string[]>([defaultTraveler]);
  const [newMemberInput, setNewMemberInput] = useState('');
  const [travelerError, setTravelerError] = useState('');
  const [bagError, setBagError] = useState('');

  // Default initial bag preset: 1 Carry-on Roller + 1 Personal Backpack (2 bags max for free)
  const [bags, setBags] = useState<Array<{ 
    type: BagType; 
    label: string; 
    assignedTo?: string;
    material?: BagMaterial;
    emptyBagWeightLbs?: number;
  }>>([
    { type: 'CARRY_ON', label: isFr ? 'Valise cabine à roulettes' : isZh ? '登机拉杆箱' : 'Carry-On Roller', assignedTo: defaultTraveler, material: 'HARD_SHELL', emptyBagWeightLbs: getUserPresetWeightLbs('CARRY_ON', 'HARD_SHELL') },
    { type: 'PERSONAL', label: isFr ? 'Sac à dos personnel' : isZh ? '随身双肩包' : 'Personal Backpack', assignedTo: defaultTraveler, material: 'FABRIC', emptyBagWeightLbs: getUserPresetWeightLbs('PERSONAL', 'FABRIC') }
  ]);

  // Adjust default seat class / vehicle label whenever travelType changes
  useEffect(() => {
    if (travelType === 'CAR') {
      setSeatOrSize('Mid-Size SUV / Car');
    } else if (travelType === 'CRUISE') {
      setSeatOrSize('Balcony Stateroom');
    } else if (travelType === 'TRAIN') {
      setSeatOrSize('Standard Coach');
    } else if (travelType === 'BUS') {
      setSeatOrSize('Standard Reserved Seat');
    } else {
      setSeatOrSize('Main Cabin');
    }
  }, [travelType]);

  // Reset all dialog form inputs to a fresh state (or prefilled if launched from quick checker) whenever dialog opens
  useEffect(() => {
    if (isOpen) {
      setActiveTab('destination');
      const initialType = initialTravelType || 'PLANE';
      setTravelType(initialType);
      
      const safeCarrier = initialCarrier || '';
      setCompanyName(safeCarrier);

      if (initialSeatClass) {
        setSeatOrSize(initialSeatClass);
      } else {
        setSeatOrSize(
          initialType === 'CAR'
            ? 'Mid-Size SUV / Car'
            : initialType === 'CRUISE'
            ? 'Balcony Stateroom'
            : initialType === 'TRAIN'
            ? 'Standard Coach'
            : initialType === 'BUS'
            ? 'Standard Reserved Seat'
            : 'Main Cabin'
        );
      }

      setOriginCity(initialOriginCity || '');
      setOriginSelected(Boolean(initialOriginCity && initialOriginCity.trim()));
      const safeDest = initialDestinationCity || '';
      setDestinationCity(safeDest);
      setStep1Error('');

      if (initialTripTitle) {
        setName(initialTripTitle);
      } else if (safeDest) {
        setName(isFr ? `Voyage à ${safeDest.split(',')[0].trim()}` : isZh ? `${safeDest.split(',')[0].trim()}之旅` : `${safeDest.split(',')[0].trim()} Trip`);
      } else if (safeCarrier) {
        setName(isFr ? `Trajet ${safeCarrier}` : isZh ? `${safeCarrier} 行程` : `${safeCarrier} Journey`);
      } else {
        setName('');
      }

      setDepartureDate(initialDepartureDate || '');
      setDepartureTime(initialDepartureTime || '');
      setReturnTripDate(initialReturnTripDate || '');
      setReturnTripTime(initialReturnTripTime || '');
      setAircraftType(initialAircraftType || '');
      setFareFamily(initialFareFamily || '');
      setPassportExpiryDate(initialPassportExpiryDate || '');
      const defaultUser = user?.displayName ? user.displayName.split(' ')[0] : (isFr ? 'Moi' : isZh ? '我' : 'Me');
      if (initialTravelers && initialTravelers.length > 0) {
        setFamilyMembers(initialTravelers);
      } else {
        setFamilyMembers([defaultUser]);
      }
      setNewMemberInput('');
      setTravelerError('');
      setBagError('');

      if (initialBags && initialBags.length > 0) {
        if (!isPro) {
          // Hard cap for Free Plan: max 1 checked bag, max 2 bags total
          const safeBags: typeof initialBags = [];
          let hasChecked = false;
          for (const b of initialBags) {
            if (safeBags.length >= 2) break;
            if (b.type === 'CHECKED') {
              if (!hasChecked) {
                safeBags.push(b);
                hasChecked = true;
              }
            } else {
              safeBags.push(b);
            }
          }
          setBags(safeBags.length > 0 ? safeBags : [{ type: 'CARRY_ON', label: isFr ? 'Valise cabine à roulettes' : isZh ? '登机拉杆箱' : 'Carry-On Roller', assignedTo: defaultUser }]);
        } else {
          setBags(initialBags);
        }
      } else {
        setBags([
          { type: 'CARRY_ON', label: isFr ? 'Valise cabine à roulettes' : isZh ? '登机拉杆箱' : 'Carry-On Roller', assignedTo: defaultUser },
          { type: 'PERSONAL', label: isFr ? 'Sac à dos personnel' : isZh ? '随身双肩包' : 'Personal Backpack', assignedTo: defaultUser }
        ]);
      }
    }
  }, [
    isOpen,
    initialTripTitle,
    initialTravelType,
    initialOriginCity,
    initialDestinationCity,
    initialCarrier,
    initialSeatClass,
    initialFareFamily,
    initialDepartureDate,
    initialDepartureTime,
    initialReturnTripDate,
    initialReturnTripTime,
    initialAircraftType,
    initialPassportExpiryDate,
    initialTravelers,
    initialBags
  ]);

  // Keyboard Escape handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Quick Trip Name Suggestions
  const quickTripNames = isFr
    ? [
        'Vacances à Tokyo',
        'Séjour à Londres et Paris',
        'Escapade à Hawaï',
        'Voyage à Orlando',
        'Week-end à New York',
        'Road trip dans les Rocheuses'
      ]
    : isZh
    ? [
        '东京度假之旅',
        '伦敦与巴黎双城游',
        '夏威夷海滩度假',
        '奥兰多主题乐园行',
        '纽约周末短途游',
        '落基山脉自驾游'
      ]
    : [
        'Tokyo Vacation',
        'London & Paris Holiday',
        'Hawaii Beach Getaway',
        'Orlando Disney Trip',
        'New York Weekend',
        'Rocky Mountain Road Trip'
      ];

  // Mode-aware suggestions
  const airlineSuggestions = [
    'Air Canada',
    'Porter Airlines',
    'WestJet',
    'Delta Air Lines',
    'United Airlines',
    'American Airlines',
    'British Airways',
    'Air France',
    'Lufthansa'
  ];

  const trainSuggestions = ['Amtrak', 'VIA Rail', 'Eurostar', 'Brightline', 'Deutsche Bahn', 'Shinkansen'];
  const cruiseSuggestions = ['Royal Caribbean', 'Carnival', 'Norwegian Cruise Line', 'Disney Cruise', 'Princess Cruises'];
  const busSuggestions = ['Greyhound', 'FlixBus', 'Megabus', 'GO Transit Bus', 'National Express'];
  const carSuggestions = ['Toyota RAV4', 'Subaru Outback', 'Chevy Suburban', 'Tesla Model Y', 'Rental SUV'];

  const carrierSuggestions =
    travelType === 'PLANE'
      ? airlineSuggestions
      : travelType === 'TRAIN'
      ? trainSuggestions
      : travelType === 'CRUISE'
      ? cruiseSuggestions
      : travelType === 'BUS'
      ? busSuggestions
      : carSuggestions;

  const handleAddFamilyMember = (nameToAdd?: string) => {
    const raw = nameToAdd !== undefined ? nameToAdd : newMemberInput;
    const trimmed = raw.trim();
    if (!trimmed) {
      setTravelerError(isFr ? 'Veuillez entrer un nom pour le voyageur.' : isZh ? '请输入旅客姓名或称呼。' : 'Please enter a name for the traveler.');
      return;
    }

    const travelerCheck = canAddTraveler(familyMembers.length);
    if (!travelerCheck.allowed) {
      if (isPro || showPreValueFlow) {
        setTravelerError(
          isPro
            ? travelerCheck.reason || (isFr ? 'Limite de voyageurs atteinte pour votre forfait actuel.' : isZh ? '当前套餐已达到旅客人数上限。' : 'Traveler limit reached for your current plan.')
            : (isFr ? 'Le forfait Free comprend 1 voyageur par voyage.' : isZh ? 'Free Starter 套餐每次行程支持 1 位旅客。' : 'Free Starter supports 1 traveler per trip.')
        );
        return;
      }
      openPaywall(travelerCheck.reason, { context: 'traveler_limit' });
      return;
    }

    if (familyMembers.includes(trimmed)) {
      setTravelerError(isFr ? 'Un voyageur portant ce nom a déjà été ajouté.' : isZh ? '已添加同名旅客。' : 'A traveler with this name has already been added.');
      return;
    }

    const updated = [...familyMembers, trimmed];
    setFamilyMembers(updated);
    setNewMemberInput('');
    setTravelerError('');
  };

  const handleRemoveFamilyMember = (memberToRemove: string) => {
    if (familyMembers.length <= 1) {
      setTravelerError(isFr ? 'Au moins un voyageur est requis.' : isZh ? '至少需要保留 1 位旅客。' : 'At least one traveler is required.');
      return;
    }
    const updated = familyMembers.filter((m) => m !== memberToRemove);
    setFamilyMembers(updated);
    setBags(
      bags.map((b) => (b.assignedTo === memberToRemove ? { ...b, assignedTo: updated[0] } : b))
    );
  };

  // 1-Click Luggage Bundles
  const applyLuggageBundle = (bundle: 'CARRY_ON_ONLY' | 'CHECKED_PLUS_CARRY' | 'MINIMALIST') => {
    setBagError('');
    const primary = familyMembers[0] || (isFr ? 'Voyageur' : isZh ? '旅客' : 'Traveler');
    if (bundle === 'CARRY_ON_ONLY') {
      setBags([
        { 
          type: 'CARRY_ON', 
          label: isFr ? 'Valise cabine à roulettes' : isZh ? '登机拉杆箱' : 'Carry-On Roller', 
          assignedTo: primary,
          material: 'HARD_SHELL',
          emptyBagWeightLbs: getUserPresetWeightLbs('CARRY_ON', 'HARD_SHELL')
        },
        { 
          type: 'PERSONAL', 
          label: isFr ? 'Sac à dos personnel' : isZh ? '随身双肩包' : 'Personal Backpack', 
          assignedTo: primary,
          material: 'FABRIC',
          emptyBagWeightLbs: getUserPresetWeightLbs('PERSONAL', 'FABRIC')
        }
      ]);
    } else if (bundle === 'CHECKED_PLUS_CARRY') {
      // 3 Bags Bundle: Requires Silver+
      if (!isPro) {
        if (showPreValueFlow) {
          setBagError(isFr ? 'Le forfait Free comprend jusqu’à 2 bagages par voyage (max. 1 bagage enregistré).' : isZh ? 'Free Starter 套餐每次行程最多支持 2 件行李（最多 1 件托运行李）。' : 'Free Starter supports up to 2 bags per trip (max 1 checked bag).');
          return;
        }
        openPaywall(
          isFr
            ? `Préparer 3 bagages ou plus (enregistré + cabine + article personnel) nécessite de débloquer la limite de 2 bagages du forfait Free. ${activeTrialCtaLabel} — ${activeTrialTermsExact}`
            : isZh
            ? `配置 3 件及以上行李（托运 + 登机箱 + 随身物品）需解锁 Free 套餐的 2 件行李上限。${activeTrialCtaLabel} — ${activeTrialTermsExact}`
            : `Packing 3 or more bags (Checked + Carry-On + Personal Item) requires unlocking beyond the 2-bag Free limit. ${activeTrialCtaLabel} — ${activeTrialTermsExact}`,
          { context: 'bag_limit' }
        );
        return;
      }
      setBags([
        { 
          type: 'CHECKED', 
          label: isFr ? 'Valise enregistrée (50 lb)' : isZh ? '托运行李箱 (23 kg / 50 lb)' : 'Checked Suitcase (50 lbs)', 
          assignedTo: primary,
          material: 'HARD_SHELL',
          emptyBagWeightLbs: getUserPresetWeightLbs('CHECKED', 'HARD_SHELL')
        },
        { 
          type: 'CARRY_ON', 
          label: isFr ? 'Valise cabine à roulettes' : isZh ? '登机拉杆箱' : 'Carry-On Roller', 
          assignedTo: primary,
          material: 'HARD_SHELL',
          emptyBagWeightLbs: getUserPresetWeightLbs('CARRY_ON', 'HARD_SHELL')
        },
        { 
          type: 'PERSONAL', 
          label: isFr ? 'Article personnel / Sac à dos' : isZh ? '个人物品 / 双肩包' : 'Personal Item / Backpack', 
          assignedTo: primary,
          material: 'FABRIC',
          emptyBagWeightLbs: getUserPresetWeightLbs('PERSONAL', 'FABRIC')
        }
      ]);
    } else if (bundle === 'MINIMALIST') {
      setBags([
        { 
          type: 'PERSONAL', 
          label: isFr ? 'Sac à dos sous le siège' : isZh ? '座椅下方随身背包' : 'Underseat Personal Backpack', 
          assignedTo: primary,
          material: 'FABRIC',
          emptyBagWeightLbs: getUserPresetWeightLbs('PERSONAL', 'FABRIC')
        }
      ]);
    }
  };

  const handleAddBag = (type: BagType = 'CHECKED') => {
    setBagError('');
    const bagCheck = canAddBag(bags as any, type);
    if (!bagCheck.allowed) {
      if (showPreValueFlow) {
        setBagError(isFr ? 'Le forfait Free comprend jusqu’à 2 bagages par voyage (max. 1 bagage enregistré).' : isZh ? 'Free Starter 套餐每次行程最多支持 2 件行李（最多 1 件托运行李）。' : 'Free Starter supports up to 2 bags per trip (max 1 checked bag).');
        return;
      }
      openPaywall(bagCheck.reason, { context: 'bag_limit' });
      return;
    }

    const defaultLabel =
      type === 'PERSONAL'
        ? (isFr ? 'Sac à dos personnel' : isZh ? '随身双肩包' : 'Personal Backpack')
        : type === 'CARRY_ON'
        ? (isFr ? 'Valise cabine à roulettes' : isZh ? '登机拉杆箱' : 'Carry-On Roller')
        : (isFr ? 'Valise enregistrée' : isZh ? '托运行李箱' : 'Checked Suitcase');

    const defaultMat: BagMaterial = type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL';
    const defaultTare = getUserPresetWeightLbs(type, defaultMat);

    setBags([
      ...bags,
      { 
        type, 
        label: defaultLabel, 
        assignedTo: familyMembers[0] || (isFr ? 'Voyageur' : isZh ? '旅客' : 'Traveler'),
        material: defaultMat,
        emptyBagWeightLbs: defaultTare
      }
    ]);
  };

  const handleRemoveBag = (index: number) => {
    setBagError('');
    setBags(bags.filter((_, i) => i !== index));
  };

  const handleUpdateBagType = (index: number, newType: BagType) => {
    setBagError('');
    const otherBags = bags.filter((_, i) => i !== index);
    const bagCheck = canAddBag(otherBags as any, newType);
    if (!bagCheck.allowed) {
      if (showPreValueFlow) {
        setBagError(isFr ? 'Le forfait Free comprend jusqu’à 2 bagages par voyage (max. 1 bagage enregistré).' : isZh ? 'Free Starter 套餐每次行程最多支持 2 件行李（最多 1 件托运行李）。' : 'Free Starter supports up to 2 bags per trip (max 1 checked bag).');
        return;
      }
      openPaywall(bagCheck.reason, { context: 'bag_limit' });
      return;
    }

    setBags(bags.map((b, i) => {
      if (i !== index) return b;
      const mat = b.material || (newType === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL');
      return { 
        ...b, 
        type: newType,
        label: getUpdatedBagLabelForType(b.label, newType, lang),
        material: mat,
        emptyBagWeightLbs: getUserPresetWeightLbs(newType, mat)
      };
    }));
  };

  const handleUpdateBagMaterial = (index: number, newMat: BagMaterial) => {
    setBags(bags.map((b, i) => {
      if (i !== index) return b;
      return {
        ...b,
        material: newMat,
        emptyBagWeightLbs: getUserPresetWeightLbs(b.type, newMat)
      };
    }));
  };

  const handleUpdateBagLabel = (index: number, newLabel: string) => {
    setBags(bags.map((b, i) => (i === index ? { ...b, label: newLabel } : b)));
  };

  const handleUpdateBagAssignee = (index: number, newAssignee: string) => {
    setBags(bags.map((b, i) => (i === index ? { ...b, assignedTo: newAssignee } : b)));
  };

  const handleSelectTravelType = (newType: TravelType) => {
    if (newType === travelType) return;
    setTravelType(newType);
    setCompanyName('');
    setOriginCity('');
    setDestinationCity('');
    setOriginSelected(false);
    setStep1Error('');
    if (newType !== 'PLANE') {
      setAircraftType('');
      setFareFamily('');
    }
  };

  const validateStep1 = (): boolean => {
    if (!originCity.trim() || !originSelected) {
      setStep1Error(
        isFr
          ? `Veuillez sélectionner ${travelType === 'PLANE' ? 'un aéroport de départ' : 'un lieu de départ'} dans la liste de recherche.`
          : isZh
          ? `请从下拉搜索结果中选择${travelType === 'PLANE' ? '出发机场' : '出发地点'}。`
          : `Please select a ${travelType === 'PLANE' ? 'departing airport' : 'starting location'} from the search dropdown.`
      );
      setActiveTab('destination');
      return false;
    }
    if (!destinationCity.trim()) {
      setStep1Error(
        isFr
          ? `Veuillez saisir ou sélectionner ${travelType === 'PLANE' ? 'un aéroport ou une ville de destination' : 'une destination'}.`
          : isZh
          ? `请输入或选择${travelType === 'PLANE' ? '目的机场或城市' : '目的地'}。`
          : `Please enter or select a ${travelType === 'PLANE' ? 'destination airport or city' : 'destination'}.`
      );
      setActiveTab('destination');
      return false;
    }
    setStep1Error('');
    return true;
  };

  // Final submission
  const handleFinalSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!validateStep1()) return;

    const tripTitle = name.trim() || destinationCity.trim() || (isFr ? 'Mon prochain voyage' : isZh ? '我的即将出发行程' : 'My Upcoming Trip');
    const finalFamily = familyMembers.length > 0 ? familyMembers : [defaultTraveler];
    const finalBags = bags.length > 0 
      ? bags 
      : [{ type: 'CARRY_ON' as BagType, label: isFr ? 'Valise cabine à roulettes' : isZh ? '登机拉杆箱' : 'Carry-On Roller', assignedTo: finalFamily[0] }];
    const cleanAircraft = travelType === 'PLANE' ? aircraftType : '';
    const cleanFare = travelType === 'PLANE' ? fareFamily : '';
    const matchedFareObj = travelType === 'PLANE' ? airlineFareFamilies.find((f) => f.id === cleanFare) : undefined;
    const resolvedSeatOrSize =
      travelType === 'PLANE'
        ? deriveSeatClassFromFareFamily(cleanFare, matchedFareObj?.name)
        : seatOrSize;

    // Hard limit enforcement: Free plan cannot hold > 2 bags or > 1 checked bag
    if (!isPro) {
      const checkedCount = finalBags.filter((b) => b.type === 'CHECKED').length;
      if (checkedCount > 1) {
        if (showPreValueFlow) {
          setBagError(isFr ? 'Le forfait Free autorise 1 bagage enregistré par voyage (jusqu’à 2 bagages au total).' : isZh ? 'Free Starter 套餐每次行程限 1 件托运行李（总计最多 2 件行李）。' : 'Free Starter allows 1 Checked Bag per trip (up to 2 bags total).');
          setActiveTab('baggage');
          return;
        }
        openPaywall(
          isFr
            ? `Le forfait Free autorise 1 bagage enregistré par voyage (jusqu’à 2 bagages au total). ${activeTrialCtaLabel} — ${activeTrialTermsExact}`
            : isZh
            ? `Free 套餐每次行程限 1 件托运行李（总计最多 2 件行李）。${activeTrialCtaLabel} — ${activeTrialTermsExact}`
            : `Free plan allows 1 Checked Bag per trip (up to 2 bags total). ${activeTrialCtaLabel} — ${activeTrialTermsExact}`,
          { context: 'bag_limit' }
        );
        return;
      }
      if (finalBags.length > 2) {
        if (showPreValueFlow) {
          setBagError(isFr ? 'Le forfait Free comprend jusqu’à 2 bagages par voyage.' : isZh ? 'Free Starter 套餐每次行程最多支持 2 件行李。' : 'Free Starter supports up to 2 bags per trip.');
          setActiveTab('baggage');
          return;
        }
        openPaywall(
          isFr
            ? `Le forfait Free est limité à 2 bagages au total. ${activeTrialCtaLabel} — ${activeTrialTermsExact}`
            : isZh
            ? `Free 套餐总计限 2 件行李。${activeTrialCtaLabel} — ${activeTrialTermsExact}`
            : `Free plan is limited to 2 bags total. ${activeTrialCtaLabel} — ${activeTrialTermsExact}`,
          { context: 'bag_limit' }
        );
        return;
      }
    }

    if (editingTripId) {
      updateTripDetails(editingTripId, {
        name: tripTitle,
        travelType,
        companyName,
        seatClassOrCarSize: resolvedSeatOrSize,
        originCity: originCity.trim(),
        destinationCity: destinationCity.trim(),
        departureDate,
        departureTime,
        returnTripDate,
        returnTripTime,
        aircraftType: cleanAircraft,
        fareFamily: cleanFare,
        ...(travelType !== 'PLANE' ? { flightNumber: '' } : {}),
        passportExpiryDate: passportExpiryDate.trim() || undefined,
        familyMembers: finalFamily
      });

      trackEvent('trip_updated', {
        trip_id: editingTripId,
        carrier: companyName,
        destination: destinationCity.trim(),
        travelType
      });

      onClose();
      return;
    }

    addTrip(
      tripTitle,
      travelType,
      companyName,
      resolvedSeatOrSize,
      finalBags,
      finalFamily,
      {
        originCity: originCity.trim(),
        destinationCity: destinationCity.trim(),
        departureDate,
        departureTime,
        returnTripDate,
        returnTripTime,
        aircraftType: cleanAircraft,
        fareFamily: cleanFare,
        passportExpiryDate: passportExpiryDate.trim() || undefined
      }
    );

    trackEventOnce(
      'first_trip_created',
      {
        carrier: companyName,
        travelType
      },
      'funnel:first_trip_created',
      { persist: true }
    );

    onClose();
    if (onTripCreated) {
      onTripCreated();
    }
  };

  // Dynamic wording depending on selected travel mode
  const getOriginLabel = () => {
    if (isFr) {
      switch (travelType) {
        case 'TRAIN': return 'Gare / ville de départ';
        case 'CRUISE': return 'Port de départ';
        case 'BUS': return 'Terminus de départ';
        case 'CAR': return 'Ville / point de départ';
        default: return 'Aéroport de départ';
      }
    }
    if (isZh) {
      switch (travelType) {
        case 'TRAIN': return '出发车站 / 城市';
        case 'CRUISE': return '出发港口';
        case 'BUS': return '出发客运站';
        case 'CAR': return '出发城市 / 起点';
        default: return '出发机场';
      }
    }
    switch (travelType) {
      case 'TRAIN': return 'Departing Station / City';
      case 'CRUISE': return 'Departure Port / Harbor';
      case 'BUS': return 'Bus Departure Terminal';
      case 'CAR': return 'Starting City / Location';
      default: return 'Flying From (Origin Airport)';
    }
  };

  const getDestinationLabel = () => {
    if (isFr) {
      switch (travelType) {
        case 'TRAIN': return 'Gare / ville d’arrivée';
        case 'CRUISE': return 'Port d’arrivée / escales';
        case 'BUS': return 'Terminus / ville d’arrivée';
        case 'CAR': return 'Destination / étape';
        default: return 'Aéroport de destination (arrivée)';
      }
    }
    if (isZh) {
      switch (travelType) {
        case 'TRAIN': return '到达车站 / 城市';
        case 'CRUISE': return '到达港口 / 停靠港';
        case 'BUS': return '到达客运站 / 城市';
        case 'CAR': return '目的地 / 沿途站点';
        default: return '目的机场（到达）';
      }
    }
    switch (travelType) {
      case 'TRAIN': return 'Arrival Station / Destination';
      case 'CRUISE': return 'Destination Port / Ports of Call';
      case 'BUS': return 'Bus Arrival Terminal / City';
      case 'CAR': return 'Destination / Route Stop';
      default: return 'Destination Airport (Arrival)';
    }
  };

  const getCarrierLabel = () => {
    if (isFr) {
      switch (travelType) {
        case 'TRAIN': return 'Opérateur ferroviaire';
        case 'CRUISE': return 'Compagnie de croisière / navire';
        case 'BUS': return 'Transporteur par autocar';
        case 'CAR': return 'Véhicule / agence de location';
        default: return 'Compagnie aérienne / transporteur';
      }
    }
    if (isZh) {
      switch (travelType) {
        case 'TRAIN': return '铁路运营商（自动补全）';
        case 'CRUISE': return '邮轮公司 / 船名';
        case 'BUS': return '长途巴士公司';
        case 'CAR': return '车型 / 租车公司';
        default: return '航空公司 / 承运商（自动补全）';
      }
    }
    switch (travelType) {
      case 'TRAIN': return 'Rail Operator (Auto-complete)';
      case 'CRUISE': return 'Cruise Line / Ship Name';
      case 'BUS': return 'Bus Company / Operator';
      case 'CAR': return 'Vehicle Model / Rental Agency';
      default: return 'Airline / Carrier (Auto-complete)';
    }
  };

  const getSeatOrSizeLabel = () => {
    if (isFr) {
      switch (travelType) {
        case 'TRAIN': return 'Classe / type de voiture';
        case 'CRUISE': return 'Type de cabine';
        case 'BUS': return 'Sélection du siège';
        case 'CAR': return 'Format de véhicule / coffre';
        default: return 'Classe / cabine';
      }
    }
    if (isZh) {
      switch (travelType) {
        case 'TRAIN': return '席别 / 车厢类型';
        case 'CRUISE': return '舱房类型';
        case 'BUS': return '座位类型';
        case 'CAR': return '车辆尺寸 / 后备箱空间';
        default: return '舱位等级';
      }
    }
    switch (travelType) {
      case 'TRAIN': return 'Class / Coach Type';
      case 'CRUISE': return 'Stateroom / Cabin Type';
      case 'BUS': return 'Seat Selection';
      case 'CAR': return 'Vehicle Size / Cargo Room';
      default: return 'Seat / Cabin Class';
    }
  };

  const getTab1Label = () => {
    if (isFr) {
      switch (travelType) {
        case 'TRAIN': return '1. Train et trajet';
        case 'CRUISE': return '1. Croisière et ports';
        case 'BUS': return '1. Autocar et trajet';
        case 'CAR': return '1. Route et véhicule';
        default: return '1. Vol et trajet';
      }
    }
    if (isZh) {
      switch (travelType) {
        case 'TRAIN': return '1. 火车与路线';
        case 'CRUISE': return '1. 邮轮与港口';
        case 'BUS': return '1. 巴士与路线';
        case 'CAR': return '1. 自驾与车型';
        default: return '1. 航班与路线';
      }
    }
    switch (travelType) {
      case 'TRAIN': return '1. Train & Journey';
      case 'CRUISE': return '1. Cruise & Ports';
      case 'BUS': return '1. Bus & Route';
      case 'CAR': return '1. Road Trip & Car';
      default: return '1. Flight & Journey';
    }
  };

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200 cursor-pointer min-h-screen"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full max-w-[calc(100vw-1rem)] my-auto bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-purple-100 dark:border-purple-900/60 overflow-hidden flex flex-col cursor-default transition-all duration-200 relative z-[100000] ${
          isExpanded 
            ? 'max-w-4xl max-h-[94dvh] sm:h-[92dvh] text-sm' 
            : 'max-w-xl max-h-[92dvh] text-xs'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Title, Expand/Contract Toggle & Dismiss Button */}
        <div className={`shrink-0 bg-gradient-to-r from-purple-800 via-indigo-800 to-purple-900 text-white flex items-center justify-between gap-2 relative transition-all ${
          isExpanded ? 'px-5 sm:px-6 py-4 sm:py-5' : 'px-4 sm:px-6 py-3.5 sm:py-4'
        }`}>
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className={`rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 ${
              isExpanded ? 'w-10 h-10 sm:w-11 sm:h-11' : 'w-9 h-9'
            }`}>
              <Luggage className={isExpanded ? 'w-5 h-5 sm:w-6 sm:h-6 text-purple-200' : 'w-5 h-5 text-purple-200'} />
            </div>
            <div className="min-w-0">
              <h3 className={`font-black leading-tight flex flex-wrap items-center gap-1.5 sm:gap-2 ${
                isExpanded ? 'text-lg sm:text-xl' : 'text-sm sm:text-lg'
              }`}>
                <span>
                  {editingTripId
                    ? (isFr ? 'Modifier le voyage' : isZh ? '编辑行程详情' : 'Edit Trip Details')
                    : isOnboarding
                    ? (isFr ? 'Préparons votre prochain voyage !' : isZh ? '开始准备您的下一次旅程！' : "Let's Get Your Next Trip Ready!")
                    : (isFr ? 'Configurer le voyage et les bagages' : isZh ? '设置行程与行李' : 'Set Trip Details & Luggage')}
                </span>
                {isExpanded && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full text-purple-200">
                    {isFr ? 'Mode étendu' : isZh ? '宽屏模式' : 'Spacious Mode'}
                  </span>
                )}
              </h3>
              <p className={`text-purple-200/90 mt-0.5 ${isExpanded ? 'text-xs' : 'text-[11px]'}`}>
                {editingTripId
                  ? (isFr
                      ? `Mettre à jour départ, destination, ${travelType === 'PLANE' ? 'compagnie aérienne' : 'transporteur'}, horaire et voyageurs`
                      : isZh
                      ? `更新出发地、目的地、${travelType === 'PLANE' ? '航空公司' : '承运商'}、时间安排与同行旅客`
                      : `Update departure, destination, ${travelType === 'PLANE' ? 'airline' : 'carrier'}, schedule & travelers`)
                  : isOnboarding
                  ? (isFr
                      ? `Étape 1 : Entrez l'itinéraire et ${travelType === 'PLANE' ? 'le vol' : 'le transporteur'} · Étape 2 : Configurez les bagages et les voyageurs`
                      : isZh
                      ? `第 1 步：输入路线与${travelType === 'PLANE' ? '航班' : '承运商'} · 第 2 步：配置行李与旅客`
                      : `Step 1: Enter route and ${travelType === 'PLANE' ? 'flight' : 'carrier'} · Step 2: Configure luggage & travelers`)
                  : (isFr
                      ? 'Planifiez votre départ, les gares ou aéroports, les franchises et les voyageurs'
                      : isZh
                      ? '规划出发安排、机场或车站枢纽、行李额度及同行旅客'
                      : 'Plan your departure, transit hubs, luggage allowances & travelers')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Expand / Minimize Window Toggle */}
            <button
              type="button"
              onClick={toggleExpanded}
              className="h-8 px-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
              title={
                isExpanded
                  ? (isFr ? 'Réduire à la taille standard' : isZh ? '收起为标准窗口大小' : 'Collapse to standard size')
                  : (isFr ? 'Agrandir la fenêtre pour plus d’espace' : isZh ? '放大窗口以获得更大字体与空间' : 'Expand window for larger font & more room')
              }
              aria-label={isExpanded ? (isFr ? 'Mode compact' : isZh ? '收起视图' : 'Collapse view') : (isFr ? 'Agrandir' : isZh ? '展开视图' : 'Expand view')}
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isFr ? 'Compact' : isZh ? '紧凑' : 'Compact'}</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isFr ? 'Agrandir' : isZh ? '展开' : 'Expand'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
              aria-label={isFr ? 'Fermer la fenêtre' : isZh ? '关闭弹窗' : 'Close dialog'}
              title={isFr ? 'Fermer (Échap)' : isZh ? '关闭 (Esc)' : 'Close (Esc)'}
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Switcher */}
        <div className={`shrink-0 bg-slate-50 dark:bg-slate-950/60 border-b border-purple-100 dark:border-purple-900/40 ${
          isExpanded ? 'px-4 sm:px-6 pt-3 sm:pt-4 pb-3' : 'px-3.5 sm:px-6 pt-3 pb-2.5'
        }`}>
          <div className="grid grid-cols-3 gap-1 p-1 bg-white dark:bg-slate-900 rounded-2xl border border-purple-200/80 dark:border-purple-900/60 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('destination')}
              className={`min-h-[42px] h-auto py-2 px-1.5 sm:px-3 rounded-xl font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 leading-tight text-center transition-all cursor-pointer ${
                isExpanded ? 'text-[11px] sm:text-sm' : 'text-[11px] sm:text-xs'
              } ${
                activeTab === 'destination'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-300'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{isZh ? '1. 目的地' : '1. Destination'}</span>
              {name.trim() && (
                <Check className={`w-3 h-3 shrink-0 ${activeTab === 'destination' ? 'text-white' : 'text-emerald-500'}`} />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeTab === 'destination' && !validateStep1()) return;
                setActiveTab('carrier');
              }}
              className={`min-h-[42px] h-auto py-2 px-1.5 sm:px-3 rounded-xl font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 leading-tight text-center transition-all cursor-pointer ${
                isExpanded ? 'text-[11px] sm:text-sm' : 'text-[11px] sm:text-xs'
              } ${
                activeTab === 'carrier'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-300'
              }`}
            >
              <Plane className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{isFr ? '2. Transporteur et dates' : isZh ? '2. 承运商与日期' : '2. Carrier & Dates'}</span>
              {(companyName.trim() || departureDate) && (
                <Check className={`w-3 h-3 shrink-0 ${activeTab === 'carrier' ? 'text-white' : 'text-emerald-500'}`} />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeTab === 'destination' && !validateStep1()) return;
                setActiveTab('baggage');
              }}
              className={`min-h-[42px] h-auto py-2 px-1.5 sm:px-3 rounded-xl font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 leading-tight text-center transition-all cursor-pointer ${
                isExpanded ? 'text-[11px] sm:text-sm' : 'text-[11px] sm:text-xs'
              } ${
                activeTab === 'baggage'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-300'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{isFr ? `3. Bagages (${bags.length})` : isZh ? `3. 行李 (${bags.length})` : `3. Luggage (${bags.length})`}</span>
            </button>
          </div>

          {/* Guidance Banner */}
          <div className="mt-2.5 px-3 py-2 rounded-xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200/60 dark:border-purple-800/40 flex flex-wrap items-center justify-between gap-2 text-[11px] leading-snug text-purple-900 dark:text-purple-300">
            <div className="flex items-start sm:items-center gap-1.5 min-w-0 flex-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                {isFr
                  ? 'Ignorez les détails que vous n’avez pas encore — modifiez-les en tout temps depuis la bannière !'
                  : isZh
                  ? '尚未确定的信息可先跳过——随时可从顶部横幅修改或补充！'
                  : "Skip any details you don't know yet — edit or re-enter anytime from your banner!"}
              </span>
            </div>
            <button
              type="button"
              onClick={handleFinalSubmit}
              className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300 hover:underline shrink-0 cursor-pointer py-0.5"
            >
              {isFr ? '⚡ Création rapide' : isZh ? '⚡ 快速创建' : '⚡ Quick Create'}
            </button>
          </div>
        </div>

        {/* Form Body: Scrollable Tab Contents */}
        <div className={`overflow-y-auto flex-1 ${
          isExpanded ? 'p-6 sm:p-8 space-y-6' : 'p-5 sm:p-6 space-y-4'
        }`}>
          {/* ======================================================== */}
          {/* STEP 1: DESTINATION & TRAVEL MODE                        */}
          {/* ======================================================== */}
          {activeTab === 'destination' && (
            <div className={`animate-in fade-in duration-150 ${isExpanded ? 'space-y-6' : 'space-y-4'}`}>
              {!editingTripId && (
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {isFr
                      ? 'Vous préférez tester les jauges de poids, le calcul de tare et les vérifications 3-1-1 avant d’entrer vos détails ?'
                      : isZh
                      ? '想在输入自己的行程前，先体验智能行李称重仪表、空箱皮重扣除与 TSA 3-1-1 液体检查吗？'
                      : 'Prefer to test luggage scales, tare math, and TSA 3-1-1 checks before entering your own details?'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onSampleTripLoaded) {
                        onSampleTripLoaded();
                      } else {
                        const demo = loadDemoTrip();
                        if (demo) selectTrip(demo);
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-300 dark:border-purple-700 hover:bg-purple-50 dark:hover:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-bold text-xs cursor-pointer transition-colors shrink-0"
                  >
                    {isFr ? 'Commencer avec un voyage exemple' : isZh ? '使用示例行程体验' : 'Start with a sample trip'}
                  </button>
                </div>
              )}

              {/* Trip Name & Preset Chips */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className={`block font-bold text-purple-950 dark:text-purple-300 uppercase tracking-wider ${
                    isExpanded ? 'text-xs' : 'text-[11px]'
                  }`}>
                    {isFr ? 'Nom du voyage / Titre *' : isZh ? '行程名称 / 目的地标题 *' : 'Trip Name / Destination Title *'}
                  </label>
                  <span className="text-[10px] text-slate-400">{isFr ? 'Requis' : isZh ? '必填' : 'Required'}</span>
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                  }}
                  placeholder={
                    isFr
                      ? 'ex. Vacances à Tokyo, Séjour à Paris, Croisière en Alaska 2026'
                      : isZh
                      ? '例如：东京度假、伦敦欧洲之星之行、2026 阿拉斯加邮轮'
                      : 'e.g. Tokyo Vacation, London Eurostar Trip, Alaska Cruise 2026'
                  }
                  className={`w-full rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-purple-50/30 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 ${
                    isExpanded ? 'h-12 px-4 text-sm' : 'h-11 px-3.5 text-xs'
                  }`}
                  autoFocus
                />

                {/* Quick Trip Name Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto pt-2 no-scrollbar">
                  <span className="text-[10px] text-slate-400 shrink-0">{isFr ? 'Idées :' : isZh ? '参考：' : 'Ideas:'}</span>
                  {quickTripNames.map((tripIdea) => (
                    <button
                      key={tripIdea}
                      type="button"
                      onClick={() => {
                        setName(tripIdea);
                      }}
                      className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-white dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-purple-950 text-purple-800 dark:text-purple-300 border border-purple-200/80 dark:border-purple-900/60 shrink-0 transition-colors cursor-pointer"
                    >
                      + {tripIdea}
                    </button>
                  ))}
                </div>
              </div>

              {/* Travel Mode Selector */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className={`block font-bold text-purple-950 dark:text-purple-300 uppercase tracking-wider ${
                    isExpanded ? 'text-xs' : 'text-[11px]'
                  }`}>
                    {isFr ? 'Mode de transport' : isZh ? '出行方式' : 'Mode of Travel'}
                  </label>
                  <span className="text-[10px] text-purple-600 dark:text-purple-400 font-medium">
                    {isFr
                      ? 'Adapte les gares, aéroports, ports et transporteurs'
                      : isZh
                      ? '自动匹配车站、机场、港口与承运商'
                      : 'Adjusts transit stations, airports, ports & carriers'}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {(isFr
                    ? [
                        { type: 'PLANE' as TravelType, label: 'Vol', icon: Plane, desc: 'Aéroports et lignes' },
                        { type: 'TRAIN' as TravelType, label: 'Train', icon: Train, desc: 'Rail et TGV' },
                        { type: 'CAR' as TravelType, label: 'Voiture', icon: Car, desc: 'Route et coffre' },
                        { type: 'CRUISE' as TravelType, label: 'Croisière', icon: Ship, desc: 'Ports et navires' },
                        { type: 'BUS' as TravelType, label: 'Autocar', icon: Bus, desc: 'Terminus et lignes' }
                      ]
                    : isZh
                    ? [
                        { type: 'PLANE' as TravelType, label: '航班', icon: Plane, desc: '机场与航司' },
                        { type: 'TRAIN' as TravelType, label: '火车', icon: Train, desc: '铁路与高铁' },
                        { type: 'CAR' as TravelType, label: '自驾 / 汽车', icon: Car, desc: '公路与路线' },
                        { type: 'CRUISE' as TravelType, label: '邮轮', icon: Ship, desc: '港口与船只' },
                        { type: 'BUS' as TravelType, label: '长途巴士', icon: Bus, desc: '客运站与线路' }
                      ]
                    : [
                        { type: 'PLANE' as TravelType, label: 'Flight', icon: Plane, desc: 'Airports & Airlines' },
                        { type: 'TRAIN' as TravelType, label: 'Train', icon: Train, desc: 'Rail & High Speed' },
                        { type: 'CAR' as TravelType, label: 'Car / Road', icon: Car, desc: 'Driving & Routes' },
                        { type: 'CRUISE' as TravelType, label: 'Cruise', icon: Ship, desc: 'Ports & Ships' },
                        { type: 'BUS' as TravelType, label: 'Bus / Coach', icon: Bus, desc: 'Terminals & Lines' }
                      ]
                  ).map(({ type, label, icon: Icon, desc }) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleSelectTravelType(type)}
                      className={`rounded-2xl flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                        isExpanded ? 'py-3 px-2' : 'py-2 px-1'
                      } ${
                        travelType === type
                          ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 text-purple-700 dark:text-purple-300 shadow-sm ring-1 ring-purple-400'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-purple-50/30 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className={isExpanded ? 'w-5 h-5' : 'w-4 h-4'} />
                      <span className={`font-bold ${isExpanded ? 'text-xs' : 'text-[11px]'}`}>{label}</span>
                      {isExpanded && (
                        <span className="text-[9px] text-slate-400 hidden sm:inline text-center leading-tight">
                          {desc}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Origin & Destination Hubs (Airports, Train Stations, Cruise Ports, Bus Terminals) */}
              <div className={`rounded-2xl bg-purple-50/50 dark:bg-slate-800/50 border border-purple-100 dark:border-purple-900/50 ${
                isExpanded ? 'p-5 space-y-4' : 'p-3.5 space-y-3'
              }`}>
                <div className="flex items-center justify-between text-xs text-purple-900 dark:text-purple-300 font-bold border-b border-purple-100 dark:border-purple-900/40 pb-2">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-purple-600" />
                    <span>{isFr ? 'Lieux et points d’embarquement' : isZh ? '出发地与交通枢纽' : `Locations & Transit Hubs (${travelType})`}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    {isFr
                      ? (travelType === 'PLANE'
                          ? 'Inclut Montréal (YUL), Toronto Island (YTZ) et aéroports internationaux'
                          : travelType === 'TRAIN'
                            ? 'Inclut Gare Centrale, VIA Rail et réseaux ferroviaires'
                            : travelType === 'CRUISE'
                              ? 'Inclut ports de croisière et terminaux maritimes'
                              : travelType === 'BUS'
                                ? 'Inclut terminus d’autocars et gares routières'
                                : 'Inclut villes, étapes et itinéraires routiers')
                      : isZh
                      ? (travelType === 'PLANE'
                          ? '涵盖多伦多市中心机场 (YTZ)、区域枢纽及全球国际机场'
                          : travelType === 'TRAIN'
                            ? '涵盖联合车站、地区铁路及国际高铁网络'
                            : travelType === 'CRUISE'
                              ? '涵盖邮轮码头、港口航站楼及登船点'
                              : travelType === 'BUS'
                                ? '涵盖城市公交枢纽、长途客运站及区域车站'
                                : '涵盖城市、高速路途经点及自驾停留地')
                      : (travelType === 'PLANE'
                          ? 'Includes Toronto Island (YTZ), regional hubs & international terminals'
                          : travelType === 'TRAIN'
                            ? 'Includes Union Station, regional rail networks & international routes'
                            : travelType === 'CRUISE'
                              ? 'Includes cruise ports, harbor terminals & embarkation points'
                              : travelType === 'BUS'
                                ? 'Includes city transit hubs, coach terminals & regional stations'
                                : 'Includes cities, highway waypoints & road trip stops')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <UniversalLocationSearchInput
                    label={getOriginLabel()}
                    required
                    iconType="origin"
                    travelType={travelType}
                    value={originCity}
                    onSelectionChange={(sel) => {
                      setOriginSelected(sel);
                      if (step1Error) setStep1Error('');
                    }}
                    onChange={(formatted) => {
                      setOriginCity(formatted);
                      if (step1Error) setStep1Error('');
                    }}
                    inputClassName={isExpanded ? 'h-11 text-sm' : 'h-10 text-xs'}
                  />

                  <UniversalLocationSearchInput
                    label={getDestinationLabel()}
                    required
                    iconType="destination"
                    travelType={travelType}
                    value={destinationCity}
                    onChange={(formatted) => {
                      setDestinationCity(formatted);
                      if (step1Error) setStep1Error('');
                      if (!name || name === 'My Trip' || name === 'Mon voyage' || name === '我的行程') {
                        setName(isFr ? `Voyage à ${formatted.split(' ')[0]}` : isZh ? `${formatted.split(' ')[0]}之旅` : `${formatted.split(' ')[0]} Trip`);
                      }
                    }}
                    inputClassName={isExpanded ? 'h-11 text-sm' : 'h-10 text-xs'}
                  />
                </div>

                {step1Error && (
                  <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1.5 pt-1">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{step1Error}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 2: CARRIER, DATES & FARE CLASS                      */}
          {/* ======================================================== */}
          {activeTab === 'carrier' && (
            <div className={`animate-in fade-in duration-150 ${isExpanded ? 'space-y-6' : 'space-y-4'}`}>
              {/* Carrier / Operator & Mode-Specific Class OR Flight Fare Family */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={`block font-bold text-purple-950 dark:text-purple-300 uppercase tracking-wider mb-1 ${
                    isExpanded ? 'text-xs' : 'text-[11px]'
                  }`}>
                    {getCarrierLabel()}
                  </label>
                  <CarrierSearchInput
                    value={companyName}
                    onChange={(val) => setCompanyName(val)}
                    travelType={travelType}
                    className="w-full"
                  />
                </div>

                {travelType !== 'PLANE' ? (
                  <div>
                    <label className={`block font-bold text-purple-950 dark:text-purple-300 uppercase tracking-wider mb-1 ${
                      isExpanded ? 'text-xs' : 'text-[11px]'
                    }`}>
                      {getSeatOrSizeLabel()}
                    </label>
                    {travelType === 'CAR' ? (
                      <select
                        value={seatOrSize}
                        onChange={(e) => setSeatOrSize(e.target.value)}
                        className={`w-full rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden ${
                          isExpanded ? 'h-10 px-3.5 text-sm' : 'h-10 px-3 text-xs'
                        }`}
                      >
                        <option value="Mid-Size SUV / Car">{isFr ? 'VUS intermédiaire / Multisegment (4-5 passagers)' : isZh ? '中型 SUV / 跨界车（4–5 座）' : 'Mid-Size SUV / Crossover (4-5 passengers)'}</option>
                        <option value="Large SUV / Suburban">{isFr ? 'Grand VUS / Fourgonnette (6-8 passagers)' : isZh ? '全尺寸三排座 SUV / MPV（6–8 座）' : 'Large 3-Row SUV / Minivan (6-8 passengers)'}</option>
                        <option value="Compact Sedan">{isFr ? 'Berline compacte (1-4 passagers, coffre limité)' : isZh ? '紧凑型轿车（1–4 座，后备箱空间有限）' : 'Compact Sedan (1-4 passengers, limited trunk)'}</option>
                        <option value="Truck / Pickup">{isFr ? 'Camionnette / Plateau' : isZh ? '皮卡 / 开放式货斗' : 'Pickup Truck / Cargo Bed'}</option>
                        <option value="RV / Campervan">{isFr ? 'VR / Fourgon aménagé' : isZh ? '房车 / 露营车' : 'RV / Campervan'}</option>
                      </select>
                    ) : travelType === 'CRUISE' ? (
                      <select
                        value={seatOrSize}
                        onChange={(e) => setSeatOrSize(e.target.value)}
                        className={`w-full rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden ${
                          isExpanded ? 'h-10 px-3.5 text-sm' : 'h-10 px-3 text-xs'
                        }`}
                      >
                        <option value="Balcony Stateroom">{isFr ? 'Cabine avec balcon vue mer' : isZh ? '海景阳台舱房' : 'Balcony Ocean View Stateroom'}</option>
                        <option value="Interior Cabin">{isFr ? 'Cabine intérieure (standard)' : isZh ? '内舱房（标准）' : 'Interior Stateroom (Standard)'}</option>
                        <option value="Ocean View Porthole">{isFr ? 'Cabine vue mer (hublot)' : isZh ? '海景舱房（舷窗/观景窗）' : 'Ocean View (Window / Porthole)'}</option>
                        <option value="Suite / Concierge">{isFr ? 'Suite / Concierge' : isZh ? '套房 / 礼宾级舱房' : 'Suite / Concierge Level'}</option>
                      </select>
                    ) : travelType === 'TRAIN' ? (
                      <select
                        value={seatOrSize}
                        onChange={(e) => setSeatOrSize(e.target.value)}
                        className={`w-full rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden ${
                          isExpanded ? 'h-10 px-3.5 text-sm' : 'h-10 px-3 text-xs'
                        }`}
                      >
                        <option value="Standard Coach">{isFr ? 'Classe Économie / Standard' : isZh ? '标准座 / 经济舱车厢' : 'Standard Coach / Economy'}</option>
                        <option value="Business Class">{isFr ? 'Classe Affaires / Voiture calme' : isZh ? '商务座 / 静音车厢' : 'Business Class / Quiet Car'}</option>
                        <option value="First Class">{isFr ? 'Première classe' : isZh ? '一等座（欧洲之星 / 新干线绿色车厢）' : 'First Class (Eurostar / Shinkansen Green)'}</option>
                        <option value="Sleeper Roomette">{isFr ? 'Voiture-lits / Couchette' : isZh ? '卧铺包厢' : 'Sleeper Cabin / Roomette'}</option>
                      </select>
                    ) : (
                      <select
                        value={seatOrSize}
                        onChange={(e) => setSeatOrSize(e.target.value)}
                        className={`w-full rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden ${
                          isExpanded ? 'h-10 px-3.5 text-sm' : 'h-10 px-3 text-xs'
                        }`}
                      >
                        <option value="Standard Reserved Seat">{isFr ? 'Siège réservé standard' : isZh ? '标准对号座位' : 'Standard Reserved Seat'}</option>
                        <option value="Front Row / Extra Legroom">{isFr ? 'Première rangée / Plus d’espace' : isZh ? '前排 / 加长腿部空间' : 'Front Row / Extra Legroom'}</option>
                        <option value="Panoramic View (Upper Deck)">{isFr ? 'Pont supérieur panoramique' : isZh ? '双层上层前排全景座' : 'Upper Deck Front Panoramic'}</option>
                      </select>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className={`block font-bold text-purple-950 dark:text-purple-300 uppercase tracking-wider ${
                        isExpanded ? 'text-xs' : 'text-[11px]'
                      }`}>
                        {isFr ? 'Famille tarifaire publiée' : isZh ? '官网公开票价级别' : 'Published Fare Family / Ticket Tier'}
                      </label>
                      {derivedRouteRegion && (
                        <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded-md leading-tight">
                          {getRouteRegionShortLabel(derivedRouteRegion, lang)}
                        </span>
                      )}
                    </div>
                    {airlineFareFamilies.length > 0 ? (
                      <select
                        value={fareFamily}
                        onChange={(e) => setFareFamily(e.target.value)}
                        className={`w-full rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden ${
                          isExpanded ? 'h-10 px-3.5 text-sm' : 'h-10 px-3 text-xs'
                        }`}
                      >
                        {airlineFareFamilies.map((rawFam) => {
                          const fam = localizeFareFamily(rawFam, companyName, lang);
                          return (
                            <option key={fam.id} value={fam.id}>
                              {fam.name} {fam.isDefault ? (isZh ? '(标准)' : '(Standard)') : ''} —{' '}
                              {isFr
                                ? fam.includedCheckedBags > 0
                                  ? `${fam.includedCheckedBags} enregistré${fam.includedCheckedBags > 1 ? 's' : ''} inclus`
                                  : '0 enregistré inclus'
                                : isZh
                                ? fam.includedCheckedBags > 0
                                  ? `含 ${fam.includedCheckedBags} 件托运行李`
                                  : '含 0 件托运行李'
                                : fam.includedCheckedBags > 0
                                  ? `${fam.includedCheckedBags} checked included`
                                  : '0 checked included'}
                            </option>
                          );
                        })}
                      </select>
                    ) : (
                      <div className={`w-full rounded-xl border border-dashed border-purple-200 dark:border-purple-900/60 bg-purple-50/40 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 flex items-center px-3 text-xs ${
                        isExpanded ? 'h-10' : 'h-10'
                      }`}>
                        {isFr
                          ? 'Sélectionnez d’abord une compagnie pour choisir votre tarif'
                          : isZh
                          ? '请先选择航空公司以选定公开票价级别'
                          : 'Select an airline to choose your published fare tier'}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Popular Carrier Suggestions */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-[10px] text-slate-400 shrink-0">{isFr ? 'Populaires :' : isZh ? '热门：' : 'Popular:'}</span>
                {carrierSuggestions.slice(0, 7).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCompanyName(c)}
                    className="px-2 py-0.5 rounded-lg text-[10px] bg-purple-50 dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-purple-950 text-purple-800 dark:text-purple-300 shrink-0 transition-colors cursor-pointer border border-purple-100 dark:border-purple-900/40"
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Departure Schedule */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <DatePickerInput
                    label={
                      <>
                        <Calendar className="w-3.5 h-3.5 text-purple-600" />
                        <span>{isFr ? 'Date de départ' : isZh ? '出发日期' : 'Departure Date'}</span>
                      </>
                    }
                    placeholder={isFr ? 'Choisir une date' : isZh ? '选择日期' : 'Select date'}
                    value={departureDate}
                    onChange={(val) => setDepartureDate(val)}
                    className={isExpanded ? 'h-11 px-3.5 text-sm' : 'h-10 px-3 text-xs'}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-purple-600" />
                    <span>{isFr ? 'Heure de départ' : isZh ? '出发时间' : 'Departure Time'}</span>
                  </label>
                  <input
                    type="time"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    className={`w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white ${
                      isExpanded ? 'h-11 px-3.5 text-sm' : 'h-10 px-3 text-xs'
                    }`}
                  />
                </div>
              </div>

              {/* Return Trip Schedule (Round-Trip Tracking — shown for paid plans, edits, or post-value-moment) */}
              {(isPro || valueMomentReached || Boolean(editingTripId)) && (
              <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-indigo-50/70 via-purple-50/50 to-indigo-50/70 dark:from-indigo-950/40 dark:via-purple-950/30 dark:to-indigo-950/40 border border-indigo-200/90 dark:border-indigo-800/60 shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-indigo-100 dark:border-indigo-900/60">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border bg-amber-400/20 text-amber-600 dark:text-amber-400 border-amber-300/40">
                      <Crown className="w-4 h-4 fill-amber-500 text-amber-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-indigo-950 dark:text-indigo-200">
                          {isFr ? 'Aller-retour et suivi du retour' : isZh ? '往返行程与返程规划' : 'Round-Trip & Return Tracking'}
                        </span>
                        <span className="text-[9px] font-black uppercase tracking-wider bg-amber-400 text-purple-950 px-1.5 py-0.2 rounded-md flex items-center gap-0.5 shadow-2xs">
                          {showLockedUpsells && <Lock className="w-2.5 h-2.5" />} SILVER+
                        </span>
                      </div>
                      <p className="text-[10px] text-indigo-700/80 dark:text-indigo-300/80">
                        {isFr
                          ? (travelType === 'PLANE'
                              ? 'Suivez le compte à rebours du vol retour et vos franchises aller-retour'
                              : 'Suivez le compte à rebours du retour et vos franchises aller-retour')
                          : isZh
                          ? (travelType === 'PLANE'
                              ? '查看返程航班倒计时、往返双程行李额度及返程日邮件提醒'
                              : '查看返程出发倒计时、往返双程行李额度及返程日邮件提醒')
                          : (travelType === 'PLANE'
                              ? 'Track return flight countdowns, 2-way baggage allowances & return day reminders'
                              : 'Track return departure countdowns, 2-way baggage allowances & return day reminders')}
                      </p>
                    </div>
                  </div>

                  {showLockedUpsells ? (
                    <button
                      type="button"
                      onClick={() =>
                        openPaywall(
                          isFr
                            ? `Le suivi aller-retour est débloqué avec Silver+. ${activeTrialCtaLabel} — ${activeTrialTermsExact}`
                            : isZh
                            ? `Silver 及以上套餐可解锁往返行程与返程日期管理。${activeTrialCtaLabel} — ${activeTrialTermsExact}`
                            : `Round-Trip & Return Date tracking is unlocked on Silver+ plans. ${activeTrialCtaLabel} — ${activeTrialTermsExact}`,
                          { context: 'return_tracking' }
                        )
                      }
                      className="h-7 px-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-[10px] flex items-center justify-center gap-1 shadow-xs cursor-pointer active:scale-95 transition-all shrink-0 self-start sm:self-auto"
                    >
                      <Lock className="w-3 h-3" />
                      <span>{isFr ? 'Essai 7 jours gratuit' : isZh ? '免费试用 7 天' : 'Try 7 days free'}</span>
                    </button>
                  ) : isPro ? (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {isFr ? 'Débloqué' : isZh ? '已解锁' : 'Unlocked'}
                    </span>
                  ) : null}
                </div>

                {/* Short Summary of Pro Features Banner (only shown post-value-moment when locked) */}
                {showLockedUpsells && (
                  <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-indigo-100 dark:border-indigo-900/50 text-[11px] text-slate-700 dark:text-slate-300 space-y-1.5">
                    <p className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1 text-[10.5px]">
                      <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                      <span>
                        {isFr
                          ? 'Inclus avec les forfaits Silver, Gold et Platinum :'
                          : isZh
                          ? 'Silver、Gold 与 Platinum 套餐包含以下权益：'
                          : 'Included with Silver, Gold & Platinum Plans:'}
                      </span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10px] text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1">✓ {isFr ? 'Horaires aller-retour et comptes à rebours' : isZh ? '往返时间表与返程倒计时' : 'Round-trip schedules & return countdowns'}</span>
                      <span className="flex items-center gap-1">✓ {isFr ? '3+ bagages et valises illimitées' : isZh ? '3 件以上及不限数量行李' : '3+ bags & unlimited multiple luggage'}</span>
                      <span className="flex items-center gap-1">✓ {isFr ? 'Voyageurs illimités (famille, enfants)' : isZh ? '不限同行旅客（家庭、儿童、婴幼儿）' : 'Unlimited travelers (family, kids, toddlers)'}</span>
                      <span className="flex items-center gap-1">✓ {isFr ? 'Listes de vérification PDF imprimables' : isZh ? '可打印高清 PDF 行李检查清单' : 'Printable high-res PDF baggage checklists'}</span>
                      <span className="flex items-center gap-1">✓ {isFr ? 'Étiquettes QR sans adresse civique' : isZh ? '不含家庭住址的隐私安全防丢 QR 标签' : 'Emergency privacy-safe QR luggage tags'}</span>
                      <span className="flex items-center gap-1">✓ {isFr ? 'Infos cabine et prises AC' : isZh ? '客舱资讯与座椅电源规格' : 'Cabin Intel & in-seat AC plug specs'}</span>
                    </div>
                  </div>
                )}

                {/* Return Date & Time Inputs */}
                <div className="relative">
                  {showLockedUpsells && (
                    <div 
                      onClick={() =>
                        openPaywall(
                          isFr
                            ? `Le suivi aller-retour est débloqué avec Silver+. ${activeTrialCtaLabel} — ${activeTrialTermsExact}`
                            : isZh
                            ? `Silver 及以上套餐可解锁往返行程与返程日期管理。${activeTrialCtaLabel} — ${activeTrialTermsExact}`
                            : `Round-Trip & Return Date tracking is unlocked on Silver+ plans. ${activeTrialCtaLabel} — ${activeTrialTermsExact}`,
                          { context: 'return_tracking' }
                        )
                      }
                      className="absolute inset-0 z-10 bg-slate-900/5 dark:bg-slate-950/20 backdrop-blur-[1px] rounded-xl flex items-center justify-center cursor-pointer group"
                      title={isFr ? 'Cliquez pour débloquer avec votre essai Platinum gratuit de 7 jours' : isZh ? '点击开启 7 天免费 Platinum 试用即可解锁' : 'Click to unlock with your free 7-day Platinum trial'}
                    >
                      <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 shadow-md border border-purple-200 dark:border-purple-800 text-[11px] font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5 group-hover:scale-105 transition-transform">
                        <Lock className="w-3.5 h-3.5 text-amber-500" />
                        <span>{isFr ? 'Date de retour verrouillée — Essai 7 jours gratuit' : isZh ? '返程日期已锁定 — 免费试用 7 天' : 'Return Date Locked — Try 7 days free'}</span>
                      </div>
                    </div>
                  )}

                  <div className={`grid grid-cols-2 gap-3 ${showLockedUpsells ? 'opacity-50 pointer-events-none select-none' : ''}`}>
                    <div>
                      <label className="block text-[11px] font-bold text-indigo-950 dark:text-indigo-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{isFr ? 'Date de retour' : isZh ? '返程日期' : 'Return Date'}</span>
                      </label>
                      <DatePickerInput
                        value={showLockedUpsells ? '' : returnTripDate}
                        onChange={(val) => !showLockedUpsells && setReturnTripDate(val)}
                        className={isExpanded ? 'h-11 px-3.5 text-sm' : 'h-10 px-3 text-xs'}
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-indigo-950 dark:text-indigo-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{isFr ? 'Heure de retour' : isZh ? '返程时间' : 'Return Time'}</span>
                      </label>
                      <input
                        type="time"
                        disabled={showLockedUpsells}
                        value={showLockedUpsells ? '' : returnTripTime}
                        onChange={(e) => setReturnTripTime(e.target.value)}
                        className={`w-full rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white ${
                          isExpanded ? 'h-11 px-3.5 text-sm' : 'h-10 px-3 text-xs'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
              )}

              {/* Optional Passport Expiration Date & 6-Month Rule Check */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span>{isFr ? "Date d'expiration du passeport (Optionnel)" : isZh ? '护照有效期至（可选）' : 'Passport Expiration Date (Optional)'}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {isFr ? 'Vérifie la règle des 6 mois de validité' : isZh ? '对照 6 个月护照有效期规则自动检查' : 'Checks against 6-Month Validity Rule'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                  <div>
                    <DatePickerInput
                      placeholder={isFr ? "Choisir la date d'expiration du passeport" : isZh ? '选择护照到期日期' : 'Select passport expiration date'}
                      value={passportExpiryDate}
                      onChange={(val) => setPassportExpiryDate(val)}
                      className={isExpanded ? 'h-11 px-3.5 text-sm' : 'h-10 px-3 text-xs'}
                    />
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                      {isFr
                        ? `Aide à éviter un refus d’embarquement pour les ${travelType === 'PLANE' ? 'vols internationaux' : 'frontières internationales'} exigeant 6 mois de validité.`
                        : isZh
                        ? `有助避免因未满足${travelType === 'PLANE' ? '国际航班' : '国际口岸'} 6 个月剩余有效期要求而被拒绝登机或入境。`
                        : `Helps avoid denied boarding for ${travelType === 'PLANE' ? 'international flights' : 'international borders'} requiring 6 months remaining validity.`}
                    </p>
                  </div>

                  {passportWarning && (
                    <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="font-extrabold text-[11px] uppercase tracking-wider text-amber-800 dark:text-amber-300">
                          {isFr ? 'Avis : Règle de validité de 6 mois' : isZh ? '护照 6 个月有效期提醒' : '6-Month Passport Validity Warning'}
                        </p>
                        <p className="text-[11px] mt-0.5 leading-snug">
                          {passportWarning}
                        </p>
                        <a
                          href={lPath('/entry-requirements')}
                          className="inline-block mt-1 text-[11px] font-bold text-amber-950 dark:text-amber-100 underline hover:no-underline"
                        >
                          {isFr ? 'Voir les directives de la règle des 6 mois →' : isZh ? '查看 6 个月有效期规则指南 →' : 'View 6-Month Rule Guidelines →'}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: BAGGAGE & TRAVELERS SETUP                         */}
          {/* ======================================================== */}
          {activeTab === 'baggage' && (
            <div className={`animate-in fade-in duration-150 ${isExpanded ? 'space-y-6' : 'space-y-4'}`}>
              {/* Traveler Setup */}
              <div className={`rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 ${
                isExpanded ? 'p-5 space-y-3.5' : 'p-4 space-y-2.5'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-purple-950 dark:text-purple-200">
                    <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span>{isFr ? `Qui voyage ? (${familyMembers.length})` : isZh ? `同行旅客 (${familyMembers.length})` : `Who is Traveling? (${familyMembers.length})`}</span>
                  </div>
                  {tier === 'FREE' ? (
                    showPreValueFlow ? (
                      <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/60 px-2 py-0.5 rounded-full">
                        {isFr ? 'Free : 1 voyageur' : isZh ? 'Free：1 位旅客' : 'Free: 1 Traveler'}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          openPaywall(
                            isFr
                              ? `Le forfait Free comprend 1 voyageur. ${activeTrialCtaLabel} — ${activeTrialTermsExact}`
                              : isZh
                              ? `Free 套餐限 1 位旅客。${activeTrialCtaLabel} — ${activeTrialTermsExact}`
                              : `Free plan allows 1 traveler. ${activeTrialCtaLabel} — ${activeTrialTermsExact}`,
                            { context: 'traveler_limit' }
                          )
                        }
                        className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded-full flex items-center gap-1 hover:bg-amber-200 cursor-pointer"
                      >
                        <Crown className="w-3 h-3 fill-amber-500 text-amber-500" />
                        <span>{isFr ? 'Free : 1 voyageur' : isZh ? 'Free：1 位旅客' : 'Free: 1 Traveler'}</span>
                      </button>
                    )
                  ) : (
                    <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Crown className="w-3 h-3 fill-purple-600 text-purple-600" />
                      <span>
                        {tier === 'PLATINUM'
                          ? (isFr ? 'Platinum : Illimité' : isZh ? 'Platinum：不限人数' : 'Platinum: Unlimited')
                          : tier === 'GOLD'
                          ? (isFr ? 'Gold : 2 voyageurs' : isZh ? 'Gold：2 位旅客' : 'Gold: 2 Travelers')
                          : (isFr ? 'Silver : 1 voyageur' : isZh ? 'Silver：1 位旅客' : 'Silver: 1 Traveler')}
                      </span>
                    </span>
                  )}
                </div>

                {/* Travelers chips */}
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  {familyMembers.map((member, idx) => (
                    <span
                      key={member}
                      className="text-xs font-semibold bg-white dark:bg-slate-800 text-purple-950 dark:text-purple-200 px-2.5 py-1 rounded-lg border border-purple-200 dark:border-purple-800 flex items-center gap-1.5 shadow-2xs"
                    >
                      <User className="w-3 h-3 text-purple-500" />
                      <span>{member}</span>
                      {idx === 0 && (
                        <span className="text-[9px] font-bold text-purple-500 uppercase">{isFr ? 'Principal' : isZh ? '主旅客' : 'Primary'}</span>
                      )}
                      {familyMembers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveFamilyMember(member)}
                          className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer ml-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {/* Add Member input */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={newMemberInput}
                    onChange={(e) => {
                      setNewMemberInput(e.target.value);
                      if (travelerError) setTravelerError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFamilyMember();
                      }
                    }}
                    placeholder={isFr ? 'Ajouter un voyageur (ex. Tout-petit, Sarah, Papa)...' : isZh ? '添加同行家人（例如：宝宝、伴侣、爸爸）...' : 'Add family member (e.g. Toddler, Sarah, Dad)...'}
                    className={`flex-1 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white ${
                      isExpanded ? 'h-10 px-3.5 text-sm' : 'h-9 px-3 text-xs'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => handleAddFamilyMember()}
                    className={`rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold flex items-center gap-1 cursor-pointer shrink-0 ${
                      isExpanded ? 'h-10 px-4 text-xs' : 'h-9 px-3 text-xs'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Ajouter' : isZh ? '添加' : 'Add'}</span>
                  </button>
                </div>

                {travelerError && (
                  <p className="text-[11px] text-rose-500 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{travelerError}</span>
                  </p>
                )}

                {/* Quick Add helper chips */}
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-0.5">
                  <span className="text-[10px] text-slate-400 shrink-0">{isFr ? 'Ajout rapide :' : isZh ? '快捷添加：' : 'Quick add:'}</span>
                  {(isFr
                    ? ['Maman', 'Papa', 'Conjoint(e)', 'Enfant', 'Tout-petit', 'Bébé']
                    : isZh
                    ? ['妈妈', '爸爸', '伴侣', '儿童', '幼儿', '婴儿']
                    : ['Mom', 'Dad', 'Partner', 'Child', 'Toddler', 'Baby']
                  ).map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => handleAddFamilyMember(label)}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-purple-900 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-900/60 shrink-0 cursor-pointer"
                    >
                      + {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 1-Click Luggage Preset Bundles */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-bold text-purple-950 dark:text-purple-300 uppercase tracking-wider ${
                    isExpanded ? 'text-xs' : 'text-[11px]'
                  }`}>
                    {isFr ? 'Ensembles de bagages rapides (1 clic)' : isZh ? '一键行李预设组合' : 'Quick Luggage Bundles (1-Click Setup)'}
                  </span>
                  <span className="text-[10px] text-slate-400">{isFr ? 'Préconfigure vos bagages' : isZh ? '自动预置行李' : 'Pre-configures bags'}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => applyLuggageBundle('CARRY_ON_ONLY')}
                    className="p-3 rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/30 hover:border-purple-400 text-left transition-all cursor-pointer shadow-2xs"
                  >
                    <p className="text-xs font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                      <Luggage className="w-3.5 h-3.5 text-purple-600" />
                      <span>{isFr ? 'Cabine seulement' : isZh ? '仅随身登机' : 'Carry-On Only'}</span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.2 rounded ml-auto">
                        {isFr ? 'Free (2 bagages)' : isZh ? 'Free（2 件）' : 'Free (2 bags)'}
                      </span>
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                      {isFr ? '1 valise cabine + 1 sac à dos personnel' : isZh ? '1 个登机拉杆箱 + 1 个随身双肩包' : '1 Roller Carry-On + 1 Personal Backpack'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyLuggageBundle('CHECKED_PLUS_CARRY')}
                    className="p-3 rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20 hover:border-amber-400 text-left transition-all cursor-pointer relative shadow-2xs"
                  >
                    <p className="text-xs font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{isFr ? 'Enregistré + Cabine' : isZh ? '托运 + 登机' : 'Checked + Carry'}</span>
                      {isPro ? (
                        <span className="text-[9px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.2 rounded ml-auto">
                          {isFr ? 'Inclus (3 bagages)' : isZh ? '已含（3 件）' : 'Included (3 bags)'}
                        </span>
                      ) : showPreValueFlow ? (
                        <span className="text-[9px] bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold px-1.5 py-0.2 rounded ml-auto">
                          {isFr ? '3 bagages' : isZh ? '3 件' : '3 bags'}
                        </span>
                      ) : (
                        <span className="text-[9px] bg-amber-400 text-purple-950 font-black px-1.5 py-0.2 rounded flex items-center gap-0.5 ml-auto">
                          <Lock className="w-2.5 h-2.5" /> {isFr ? 'Silver+ (3 bagages)' : isZh ? 'Silver+（3 件）' : 'Silver+ (3 bags)'}
                        </span>
                      )}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                      {isFr ? '1 valise enregistrée (50 lb) + 1 cabine + 1 sac à dos' : isZh ? '1 件托运箱 (23 kg / 50 lb) + 1 个登机箱 + 1 个背包' : '1 Checked Suitcase (50lb) + 1 Carry + Backpack'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyLuggageBundle('MINIMALIST')}
                    className="p-3 rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/30 hover:border-purple-400 text-left transition-all cursor-pointer shadow-2xs"
                  >
                    <p className="text-xs font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      <span>{isFr ? 'Minimaliste léger' : isZh ? '极简轻装' : 'Minimalist Light'}</span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.2 rounded ml-auto">
                        {isFr ? 'Free (1 bagage)' : isZh ? 'Free（1 件）' : 'Free (1 bag)'}
                      </span>
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                      {isFr ? '1 sac à dos sous le siège seulement' : isZh ? '仅 1 个座椅下方随身双肩包' : '1 Underseat Personal Backpack only'}
                    </p>
                  </button>
                </div>
              </div>

              {/* Saved Bags Quick-Prefill (from One Bag Every Airline & Luggage Library) */}
              {(() => {
                const savedProfiles: LuggageProfile[] = getLuggageLibrary(lang).filter((p) => !p.isDemo);
                if (savedProfiles.length === 0) return null;
                return (
                  <div className="pt-2 border-t border-purple-100 dark:border-purple-900/40 space-y-2">
                    <span className="text-[11px] font-bold text-purple-950 dark:text-purple-300 uppercase tracking-wider block">
                      {isFr ? 'Mes bagages enregistrés' : isZh ? '从已保存行李快速添加' : 'Add from your saved bags'}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {savedProfiles.slice(0, 8).map((prof) => (
                        <button
                          key={prof.id}
                          type="button"
                          onClick={() => {
                            const primary = familyMembers[0] || (isFr ? 'Voyageur' : isZh ? '旅客' : 'Traveler');
                            const limitCheck = canAddBag(bags as any, prof.type);
                            if (!limitCheck.allowed) {
                              if (!isPro && !showPreValueFlow) {
                                openPaywall(limitCheck.reason, { context: 'bag_limit' });
                                return;
                              }
                              setBagError(limitCheck.reason || '');
                              return;
                            }
                            setBagError('');
                            setBags((prev) => [
                              ...prev,
                              {
                                type: prof.type,
                                label: prof.name,
                                assignedTo: primary,
                                material: prof.material,
                                emptyBagWeightLbs:
                                  prof.emptyBagWeightLbs > 0
                                    ? prof.emptyBagWeightLbs
                                    : getUserPresetWeightLbs(prof.type, prof.material)
                              }
                            ]);
                          }}
                          className="px-3 py-1.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 hover:border-purple-500 text-xs font-bold text-purple-900 dark:text-purple-200 cursor-pointer transition-colors"
                        >
                          + {prof.name}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Active Bags List */}
              <div className="pt-2 border-t border-purple-100 dark:border-purple-900/40">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-purple-950 dark:text-purple-300 uppercase tracking-wider ${
                      isExpanded ? 'text-xs' : 'text-[11px]'
                    }`}>
                      {isFr ? `Bagages configurés (${bags.length})` : isZh ? `已配置行李 (${bags.length})` : `Configured Bags (${bags.length})`}
                    </span>
                    {!isPro ? (
                      showPreValueFlow ? (
                        <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/60 px-2 py-0.5 rounded-full">
                          {isFr ? 'Free : max. 2 bagages' : isZh ? 'Free：最多 2 件' : 'Free: Up to 2 Bags'}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Crown className="w-3 h-3 text-amber-500 fill-amber-500" />
                          <span>
                            {isFr
                              ? 'Limite Free : 2 bagages max (3+ avec Silver+)'
                              : isZh
                              ? 'Free 上限：最多 2 件（3 件以上需 Silver+）'
                              : 'Free Limit: 2 Bags Max (3+ Requires Silver+)'}
                          </span>
                        </span>
                      )
                    ) : (
                      <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/60 px-2 py-0.5 rounded-full">
                        {tier === 'PLATINUM'
                          ? (isFr ? 'Platinum : Bagages illimités' : isZh ? 'Platinum：不限行李数量' : 'Platinum: Unlimited Bags')
                          : tier === 'GOLD'
                          ? (isFr ? 'Gold : Bagages illimités' : isZh ? 'Gold：不限行李数量' : 'Gold: Unlimited Bags')
                          : (isFr ? 'Silver : Bagages illimités' : isZh ? 'Silver：不限行李数量' : 'Silver: Unlimited Bags')}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddBag('CHECKED')}
                    className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Ajouter un bagage' : isZh ? '添加自定义行李' : 'Add Custom Bag'}</span>
                  </button>
                </div>

                {bagError && (
                  <p role="alert" className="text-[11px] text-rose-500 font-semibold flex items-center gap-1 mb-2">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{bagError}</span>
                  </p>
                )}

                <div className="space-y-2">
                  {bags.map((bag, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-purple-50/30 dark:bg-slate-800/60 shadow-2xs"
                    >
                      <div className="flex items-center gap-2 flex-1">
                        <select
                          value={bag.type}
                          onChange={(e) => handleUpdateBagType(idx, e.target.value as BagType)}
                          className={`px-2 font-semibold rounded-xl bg-white dark:bg-slate-700 border border-purple-200 dark:border-slate-600 text-purple-900 dark:text-purple-200 focus:outline-hidden ${
                            isExpanded ? 'h-10 text-xs' : 'h-9 text-xs'
                          }`}
                        >
                          <option value="PERSONAL">{isFr ? 'Article personnel' : isZh ? '个人物品' : 'Personal Item'}</option>
                          <option value="CARRY_ON">{isFr ? 'Bagage de cabine' : isZh ? '登机行李' : 'Carry-on'}</option>
                          <option value="CHECKED">{isFr ? 'Bagage enregistré' : isZh ? '托运行李' : 'Checked Bag'}</option>
                        </select>

                        <input
                          type="text"
                          value={bag.label}
                          onChange={(e) => handleUpdateBagLabel(idx, e.target.value)}
                          placeholder={isFr ? 'Nom du bagage' : isZh ? '行李名称' : 'Bag Label'}
                          className={`flex-1 px-3 rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden ${
                            isExpanded ? 'h-10 text-xs' : 'h-9 text-xs'
                          }`}
                        />
                      </div>

                      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                        {/* Shell Construction Toggle */}
                        <div className="flex items-center gap-0.5 bg-white/80 dark:bg-slate-700/80 p-0.5 rounded-xl border border-purple-200 dark:border-slate-600">
                          <button
                            type="button"
                            onClick={() => handleUpdateBagMaterial(idx, 'HARD_SHELL')}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                              (bag.material || (bag.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL')) === 'HARD_SHELL'
                                ? 'bg-purple-600 text-white shadow-2xs'
                                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                            }`}
                            title={
                              isFr
                                ? `Poids à vide coque rigide : ${getUserPresetWeightLbs(bag.type, 'HARD_SHELL')} lb`
                                : isZh
                                ? `硬壳空箱预设自重：${getUserPresetWeightLbs(bag.type, 'HARD_SHELL')} lb`
                                : `Hard Shell preset: ${getUserPresetWeightLbs(bag.type, 'HARD_SHELL')} lbs`
                            }
                          >
                            <Shield className="w-2.5 h-2.5" />
                            <span>{isFr ? `Rigide (${getUserPresetWeightLbs(bag.type, 'HARD_SHELL')} lb)` : isZh ? `硬壳 (${getUserPresetWeightLbs(bag.type, 'HARD_SHELL')} lb)` : `Hard (${getUserPresetWeightLbs(bag.type, 'HARD_SHELL')}lb)`}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateBagMaterial(idx, 'FABRIC')}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                              (bag.material || (bag.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL')) === 'FABRIC'
                                ? 'bg-purple-600 text-white shadow-2xs'
                                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                            }`}
                            title={
                              isFr
                                ? `Poids à vide tissu souple : ${getUserPresetWeightLbs(bag.type, 'FABRIC')} lb`
                                : isZh
                                ? `软布空包预设自重：${getUserPresetWeightLbs(bag.type, 'FABRIC')} lb`
                                : `Fabric preset: ${getUserPresetWeightLbs(bag.type, 'FABRIC')} lbs`
                            }
                          >
                            <Layers className="w-2.5 h-2.5" />
                            <span>{isFr ? `Souple (${getUserPresetWeightLbs(bag.type, 'FABRIC')} lb)` : isZh ? `软布 (${getUserPresetWeightLbs(bag.type, 'FABRIC')} lb)` : `Fabric (${getUserPresetWeightLbs(bag.type, 'FABRIC')}lb)`}</span>
                          </button>
                        </div>

                        <select
                          value={bag.assignedTo || familyMembers[0]}
                          onChange={(e) => handleUpdateBagAssignee(idx, e.target.value)}
                          className={`px-2 font-semibold rounded-xl bg-white dark:bg-slate-700 border border-purple-200 dark:border-slate-600 text-purple-800 dark:text-purple-300 focus:outline-hidden flex-1 sm:flex-initial ${
                            isExpanded ? 'h-10 text-xs' : 'h-9 text-xs'
                          }`}
                          title={isFr ? 'Attribuer à' : isZh ? '分配给' : 'Assignee'}
                        >
                          {familyMembers.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>

                        {bags.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveBag(idx)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
                            aria-label={isFr ? 'Retirer le bagage' : isZh ? '移除行李' : 'Remove bag'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation & Actions */}
        <div className={`shrink-0 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 ${
          isExpanded ? 'p-4 sm:p-5' : 'p-3.5 sm:p-4'
        }`}>
          {activeTab === 'destination' ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className={`rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 leading-snug text-center transition-colors cursor-pointer ${
                  isExpanded ? 'min-h-[44px] h-auto py-2 px-4 sm:px-5 text-xs' : 'min-h-[40px] h-auto py-2 px-3 sm:px-4 text-xs'
                }`}
              >
                {isFr ? 'Annuler' : isZh ? '取消' : 'Cancel'}
              </button>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  className={`rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 hover:bg-purple-50 text-purple-700 dark:text-purple-300 font-bold leading-snug text-center transition-all cursor-pointer shadow-2xs ${
                    isExpanded ? 'min-h-[44px] h-auto py-2 px-3 sm:px-4 text-xs' : 'min-h-[40px] h-auto py-2 px-3 sm:px-3.5 text-xs'
                  }`}
                  title={isFr ? 'Création rapide avec les valeurs par défaut' : isZh ? '使用默认设置快速创建' : 'Quick create with defaults'}
                >
                  {isFr ? '⚡ Création rapide' : isZh ? '⚡ 快速创建' : '⚡ Quick Create'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!validateStep1()) return;
                    setActiveTab('carrier');
                  }}
                  className={`rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center justify-center gap-1.5 leading-snug text-center transition-all shadow-md active:scale-98 cursor-pointer ${
                    isExpanded ? 'min-h-[44px] h-auto py-2 px-4 sm:px-6 text-xs sm:text-sm' : 'min-h-[40px] h-auto py-2 px-3.5 sm:px-5 text-xs'
                  }`}
                >
                  <span>{isFr ? 'Suivant : Transporteur et dates' : isZh ? '下一步：承运商与日期' : 'Next: Carrier & Dates'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </>
          ) : activeTab === 'carrier' ? (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('destination')}
                className={`rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 leading-snug text-center transition-colors cursor-pointer ${
                  isExpanded ? 'min-h-[44px] h-auto py-2 px-3.5 sm:px-5 text-xs' : 'min-h-[40px] h-auto py-2 px-3 sm:px-4 text-xs'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>{isFr ? 'Retour à la destination' : isZh ? '返回目的地' : 'Back to Destination'}</span>
              </button>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  className={`rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 hover:bg-purple-50 text-purple-700 dark:text-purple-300 font-bold leading-snug text-center transition-all cursor-pointer shadow-2xs ${
                    isExpanded ? 'min-h-[44px] h-auto py-2 px-3 sm:px-4 text-xs' : 'min-h-[40px] h-auto py-2 px-3 sm:px-3.5 text-xs'
                  }`}
                  title={
                    editingTripId
                      ? (isFr ? 'Enregistrer avec les valeurs actuelles' : isZh ? '按当前填写信息保存' : 'Save with current values')
                      : (isFr ? 'Création rapide avec les valeurs par défaut' : isZh ? '使用默认设置快速创建' : 'Quick create with defaults')
                  }
                >
                  {editingTripId ? (isFr ? 'Enregistrer maintenant' : isZh ? '立即保存' : 'Save Now') : (isFr ? '⚡ Création rapide' : isZh ? '⚡ 快速创建' : '⚡ Quick Create')}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('baggage')}
                  className={`rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center justify-center gap-1.5 leading-snug text-center transition-all shadow-md active:scale-98 cursor-pointer ${
                    isExpanded ? 'min-h-[44px] h-auto py-2 px-4 sm:px-6 text-xs sm:text-sm' : 'min-h-[40px] h-auto py-2 px-3.5 sm:px-5 text-xs'
                  }`}
                >
                  <span>{isFr ? 'Suivant : Bagages et voyageurs' : isZh ? '下一步：行李与旅客' : 'Next: Luggage & Travelers'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('carrier')}
                className={`rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 leading-snug text-center transition-colors cursor-pointer ${
                  isExpanded ? 'min-h-[44px] h-auto py-2 px-3.5 sm:px-5 text-xs' : 'min-h-[40px] h-auto py-2 px-3 sm:px-4 text-xs'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>{isFr ? 'Retour aux dates' : isZh ? '返回日期与承运商' : 'Back to Dates'}</span>
              </button>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  className={`rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center justify-center gap-1.5 leading-snug text-center transition-all shadow-md active:scale-98 cursor-pointer shadow-purple-600/20 ${
                    isExpanded ? 'min-h-[44px] h-auto py-2 px-5 sm:px-7 text-xs sm:text-sm' : 'min-h-[40px] h-auto py-2 px-4 sm:px-6 text-xs'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[2.5] shrink-0" />
                  <span>
                    {editingTripId
                      ? (isFr ? 'Enregistrer les modifications' : isZh ? '保存修改' : 'Save Changes')
                      : (isFr ? 'Terminer et créer le voyage' : isZh ? '完成并创建行程' : 'Finish & Create Trip')}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
