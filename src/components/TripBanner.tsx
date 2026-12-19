// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trip, TravelType, ModeProfile } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useAuth } from '../context/AuthContext';
import { 
  Plane, 
  Train, 
  Car, 
  Ship, 
  Bus, 
  Luggage, 
  ChevronDown, 
  Plus, 
  MapPin, 
  Building2, 
  Armchair, 
  Calendar, 
  Clock, 
  Users, 
  Edit3, 
  Check, 
  X,
  CheckCircle2,
  Trash2,
  Zap,
  Crown,
  Lock,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { UniversalLocationSearchInput } from './UniversalLocationSearchInput';
import { CarrierSearchInput } from './CarrierSearchInput';
import { TripCountdownBanner } from './TripCountdownBanner';
import { cleanDuplicateCitySuffix, formatLocalizedLocation } from '../data/transitStationsData';
import { DatePickerInput } from './DatePickerInput';
import { getAirlineFareFamilies, deriveSeatClassFromFareFamily } from '../data/airlineFareFamilies';
import { deriveRouteRegionFromTrip, getRouteRegionShortLabel } from '../data/routeRegions';
import { checkPassportValidity } from '../utils/passportValidity';
import { useLanguage } from '../i18n/LanguageContext';
import { getDefaultChecklistForModeLocalized } from '../i18n/appFr';
import { localizeFareFamily } from '../i18n/airlinesFr';

import { AppLang } from '../i18n/config';

function getLocalizedSeatClassLabel(seatClass: string, langOrBool: AppLang | boolean): string {
  const isFr = langOrBool === true || langOrBool === 'fr-CA';
  const isZh = langOrBool === 'zh-Hans';
  if ((!isFr && !isZh) || !seatClass) return seatClass;
  if (isZh) {
    const mapZh: Record<string, string> = {
      'Main Cabin': '主舱 / 标准经济舱',
      'Basic Economy': '基础经济舱',
      'Comfort+ / Extra Legroom': '优享经济舱 / 加宽腿部空间',
      'Business / First Class': '商务舱 / 头等舱',
      'Balcony Stateroom': '海景阳台房',
      'Interior Cabin': '内舱房',
      'Ocean View Porthole': '海景舷窗房',
      'Suite / Concierge': '套房 / 礼宾级',
      'Mid-Size SUV / Car': '中型 SUV / 跨界车',
      'Large SUV / Suburban': '大型三排座 SUV / MPV',
      'Compact Sedan': '紧凑型轿车',
      'Truck / Pickup': '皮卡货车',
      'RV / Campervan': '房车 / 露营车',
      'Standard Coach': '标准经济座',
      'Business Class': '商务座',
      'First Class': '一等座',
      'Sleeper Roomette': '卧铺包厢',
      'Standard Reserved Seat': '标准对号座',
      'Front Row / Extra Legroom': '前排 / 加宽腿部空间',
      'Panoramic View (Upper Deck)': '双层观景上层座'
    };
    return mapZh[seatClass] || seatClass;
  }
  const map: Record<string, string> = {
    'Main Cabin': 'Cabine principale',
    'Basic Economy': 'Économie de base',
    'Comfort+ / Extra Legroom': 'Confort+ / Économie Privilège',
    'Business / First Class': 'Classe Affaires / Première',
    'Balcony Stateroom': 'Cabine avec balcon',
    'Interior Cabin': 'Cabine intérieure',
    'Ocean View Porthole': 'Cabine vue mer / hublot',
    'Suite / Concierge': 'Suite / Concierge',
    'Mid-Size SUV / Car': 'VUS intermédiaire / Berline',
    'Large SUV / Suburban': 'Grand VUS / Fourgonnette',
    'Compact Sedan': 'Berline compacte',
    'Truck / Pickup': 'Camionnette / Pickup',
    'RV / Campervan': 'VR / Campeur',
    'Standard Coach': 'Classe Économie / Standard',
    'Business Class': 'Classe Affaires',
    'First Class': 'Première classe',
    'Sleeper Roomette': 'Voiture-lits / Couchette',
    'Standard Reserved Seat': 'Siège réservé standard',
    'Front Row / Extra Legroom': 'Première rangée / Dégagement accru',
    'Panoramic View (Upper Deck)': 'Vue panoramique (pont supérieur)'
  };
  return map[seatClass] || seatClass;
}

function getValidSeatClassForMode(mode: TravelType, seatClass?: string): string {
  if (mode === 'PLANE') {
    const validPlaneClasses = ['Main Cabin', 'Basic Economy', 'Comfort+ / Extra Legroom', 'Business / First Class'];
    if (seatClass && validPlaneClasses.includes(seatClass)) return seatClass;
    if (seatClass && /economy|main|standard/i.test(seatClass)) return 'Main Cabin';
    if (seatClass && /basic/i.test(seatClass)) return 'Basic Economy';
    if (seatClass && /comfort|extra|premium/i.test(seatClass)) return 'Comfort+ / Extra Legroom';
    if (seatClass && /business|first/i.test(seatClass)) return 'Business / First Class';
    return 'Main Cabin';
  }
  if (mode === 'CRUISE') {
    const validCruiseClasses = ['Balcony Stateroom', 'Interior Cabin', 'Ocean View Porthole', 'Suite / Concierge'];
    if (seatClass && validCruiseClasses.includes(seatClass)) return seatClass;
    return 'Balcony Stateroom';
  }
  if (mode === 'CAR') {
    const validCarClasses = ['Mid-Size SUV / Car', 'Large SUV / Suburban', 'Compact Sedan', 'Truck / Pickup', 'RV / Campervan'];
    if (seatClass && validCarClasses.includes(seatClass)) return seatClass;
    return 'Mid-Size SUV / Car';
  }
  if (mode === 'TRAIN') {
    const validTrainClasses = ['Standard Coach', 'Business Class', 'First Class', 'Sleeper Roomette'];
    if (seatClass && validTrainClasses.includes(seatClass)) return seatClass;
    return 'Standard Coach';
  }
  if (mode === 'BUS') {
    const validBusClasses = ['Standard Reserved Seat', 'Front Row / Extra Legroom', 'Panoramic View (Upper Deck)'];
    if (seatClass && validBusClasses.includes(seatClass)) return seatClass;
    return 'Standard Reserved Seat';
  }
  return seatClass || 'Main Cabin';
}

interface TripBannerProps {
  currentTrip: Trip | null;
  onOpenAddTrip: () => void;
  onOpenAccountSync?: () => void;
}

export const TripBanner: React.FC<TripBannerProps> = ({
  currentTrip,
  onOpenAddTrip,
  onOpenAccountSync
}) => {
  const { lang, isFr, isZh, pick, lPath } = useLanguage();
  const { trips, sharedTrips, selectTrip, updateTripDetails, deleteTrip } = usePacking();
  const { isPro, openPaywall } = useSubscription();
  const { user, loading: authLoading, hasCachedAuth } = useAuth();
  const isViewingSharedTrip = Boolean(currentTrip?.ownerUid && user && currentTrip.ownerUid !== user.uid);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [tripToDelete, setTripToDelete] = useState<Trip | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [browserNoticeDismissed, setBrowserNoticeDismissed] = useState(() => {
    try {
      return localStorage.getItem('gateready_browser_only_notice_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  // Edit fields - initialized with currentTrip values
  const [editName, setEditName] = useState(currentTrip?.name || '');
  const [editCarrier, setEditCarrier] = useState(currentTrip?.companyName || '');
  const [editSeatClass, setEditSeatClass] = useState(() => 
    getValidSeatClassForMode(currentTrip?.travelType || 'PLANE', currentTrip?.seatClassOrCarSize)
  );
  const [editFareFamily, setEditFareFamily] = useState(currentTrip?.fareFamily || '');
  const [editTravelType, setEditTravelType] = useState<TravelType>(currentTrip?.travelType || 'PLANE');
  const [editOriginCity, setEditOriginCity] = useState(currentTrip?.originCity || '');
  const [editDestinationCity, setEditDestinationCity] = useState(currentTrip?.destinationCity || '');
  const [editDate, setEditDate] = useState(currentTrip?.departureDate || '');
  const [editTime, setEditTime] = useState(currentTrip?.departureTime || '');
  const [editReturnDate, setEditReturnDate] = useState(currentTrip?.returnTripDate || '');
  const [editReturnTime, setEditReturnTime] = useState(currentTrip?.returnTripTime || '');
  const [editAircraft, setEditAircraft] = useState(currentTrip?.aircraftType || '');
  const [editPassportExpiry, setEditPassportExpiry] = useState(currentTrip?.passportExpiryDate || '');
  const [editModeProfiles, setEditModeProfiles] = useState<Partial<Record<TravelType, ModeProfile>>>(() => {
    if (!currentTrip) return {};
    return {
      ...(currentTrip.modeProfiles || {}),
      [currentTrip.travelType || 'PLANE']: {
        companyName: currentTrip.companyName || '',
        seatClassOrCarSize: currentTrip.seatClassOrCarSize || '',
        aircraftType: currentTrip.aircraftType || '',
        fareFamily: currentTrip.fareFamily || ''
      }
    };
  });

  // Single source of truth sync: re-sync all edit fields whenever the active trip switches
  useEffect(() => {
    if (currentTrip && !isEditing) {
      setEditName(currentTrip.name || '');
      setEditCarrier(currentTrip.companyName || '');
      setEditSeatClass(getValidSeatClassForMode(currentTrip.travelType || 'PLANE', currentTrip.seatClassOrCarSize));
      setEditFareFamily(currentTrip.fareFamily || '');
      setEditTravelType(currentTrip.travelType || 'PLANE');
      setEditOriginCity(currentTrip.originCity || '');
      setEditDestinationCity(currentTrip.destinationCity || '');
      setEditDate(currentTrip.departureDate || '');
      setEditTime(currentTrip.departureTime || '');
      setEditReturnDate(currentTrip.returnTripDate || '');
      setEditReturnTime(currentTrip.returnTripTime || '');
      setEditAircraft(currentTrip.aircraftType || '');
      setEditPassportExpiry(currentTrip.passportExpiryDate || '');
      setEditModeProfiles({
        ...(currentTrip.modeProfiles || {}),
        [currentTrip.travelType || 'PLANE']: {
          companyName: currentTrip.companyName || '',
          seatClassOrCarSize: currentTrip.seatClassOrCarSize || '',
          aircraftType: currentTrip.aircraftType || '',
          fareFamily: currentTrip.fareFamily || '',
          originCity: currentTrip.originCity || '',
          destinationCity: currentTrip.destinationCity || '',
          departureDate: currentTrip.departureDate || '',
          departureTime: currentTrip.departureTime || ''
        }
      });
    }
  }, [currentTrip?.id, currentTrip?.fareFamily, currentTrip?.travelType, currentTrip?.companyName, currentTrip?.passportExpiryDate, isEditing]);

  const currentTripRouteRegion = React.useMemo(() => {
    if (!currentTrip || currentTrip.travelType !== 'PLANE') return undefined;
    return deriveRouteRegionFromTrip(currentTrip.originCity, currentTrip.destinationCity, currentTrip.destinationCountry);
  }, [currentTrip?.travelType, currentTrip?.originCity, currentTrip?.destinationCity, currentTrip?.destinationCountry]);

  const editRouteRegion = React.useMemo(() => {
    if (editTravelType !== 'PLANE') return undefined;
    return deriveRouteRegionFromTrip(editOriginCity, editDestinationCity, currentTrip?.destinationCountry);
  }, [editTravelType, editOriginCity, editDestinationCity, currentTrip?.destinationCountry]);

  const editAirlineFareFamilies = React.useMemo(() => {
    if (editTravelType !== 'PLANE' || !editCarrier) return [];
    return getAirlineFareFamilies(editCarrier, editRouteRegion);
  }, [editTravelType, editCarrier, editRouteRegion]);

  useEffect(() => {
    if (isEditing && editTravelType === 'PLANE' && editAirlineFareFamilies.length > 0) {
      if (!editFareFamily || !editAirlineFareFamilies.some((f) => f.id === editFareFamily)) {
        const defaultFam = editAirlineFareFamilies.find((f) => f.isDefault) || editAirlineFareFamilies[0];
        setEditFareFamily(defaultFam ? defaultFam.id : '');
      }
    }
  }, [editAirlineFareFamilies, editTravelType, editFareFamily, isEditing]);

  const currentFareFamilyObj = React.useMemo(() => {
    if (!currentTrip || currentTrip.travelType !== 'PLANE' || !currentTrip.companyName || !currentTrip.fareFamily) return null;
    const families = getAirlineFareFamilies(currentTrip.companyName, currentTripRouteRegion);
    const found = families.find((f) => f.id === currentTrip.fareFamily) || null;
    return found ? localizeFareFamily(found, currentTrip.companyName, lang) : null;
  }, [currentTrip?.travelType, currentTrip?.companyName, currentTrip?.fareFamily, currentTripRouteRegion, lang]);

  const passportWarning = React.useMemo(() => {
    if (!currentTrip?.passportExpiryDate) return null;
    const res = checkPassportValidity(
      currentTrip.passportExpiryDate,
      currentTrip.returnTripDate,
      currentTrip.departureDate,
      lang
    );
    return res.hasWarning ? res.message : null;
  }, [currentTrip?.passportExpiryDate, currentTrip?.returnTripDate, currentTrip?.departureDate, lang]);

  const editPassportWarning = React.useMemo(() => {
    if (!editPassportExpiry) return null;
    const res = checkPassportValidity(
      editPassportExpiry,
      editReturnDate,
      editDate,
      lang
    );
    return res.hasWarning ? res.message : null;
  }, [editPassportExpiry, editReturnDate, editDate, lang]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getTravelIcon = (type?: TravelType) => {
    switch (type) {
      case 'PLANE':
        return <Plane className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
      case 'TRAIN':
        return <Train className="w-5 h-5 text-emerald-500" />;
      case 'CAR':
        return <Car className="w-5 h-5 text-amber-500" />;
      case 'CRUISE':
        return <Ship className="w-5 h-5 text-indigo-500" />;
      case 'BUS':
        return <Bus className="w-5 h-5 text-fuchsia-500" />;
      default:
        return <Luggage className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
    }
  };

  const handleStartEdit = () => {
    if (!currentTrip) return;
    const initialProfiles: Partial<Record<TravelType, ModeProfile>> = {
      ...(currentTrip.modeProfiles || {}),
      [currentTrip.travelType || 'PLANE']: {
        companyName: currentTrip.companyName || '',
        seatClassOrCarSize: currentTrip.seatClassOrCarSize || '',
        aircraftType: currentTrip.aircraftType || '',
        fareFamily: currentTrip.fareFamily || '',
        originCity: currentTrip.originCity || '',
        destinationCity: currentTrip.destinationCity || '',
        departureDate: currentTrip.departureDate || '',
        departureTime: currentTrip.departureTime || ''
      }
    };
    setEditModeProfiles(initialProfiles);
    setEditName(currentTrip.name || '');
    setEditCarrier(currentTrip.companyName || '');
    setEditSeatClass(getValidSeatClassForMode(currentTrip.travelType || 'PLANE', currentTrip.seatClassOrCarSize));
    setEditFareFamily(currentTrip.fareFamily || '');
    setEditTravelType(currentTrip.travelType || 'PLANE');
    setEditOriginCity(currentTrip.originCity || '');
    setEditDestinationCity(currentTrip.destinationCity || '');
    setEditDate(currentTrip.departureDate || '');
    setEditTime(currentTrip.departureTime || '');
    setEditReturnDate(currentTrip.returnTripDate || '');
    setEditReturnTime(currentTrip.returnTripTime || '');
    setEditAircraft(currentTrip.aircraftType || '');
    setEditPassportExpiry(currentTrip.passportExpiryDate || '');
    setEditError(null);
    setIsEditing(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTrip || isSaving) return;

    const trimmedName = editName.trim() || currentTrip.name?.trim();
    if (!trimmedName) {
      setEditError(pick('Trip name is required.', 'Le nom du voyage est requis.', '请填写行程名称。'));
      return;
    }

    const modeChanged = editTravelType !== currentTrip.travelType;
    const resolvedCarrier = editCarrier.trim();
    const matchedEditFam =
      editTravelType === 'PLANE'
        ? editAirlineFareFamilies.find((f) => f.id === editFareFamily)
        : undefined;
    const resolvedSeatClass =
      editTravelType === 'PLANE'
        ? deriveSeatClassFromFareFamily(editFareFamily, matchedEditFam?.name)
        : getValidSeatClassForMode(editTravelType, editSeatClass.trim());
    const resolvedOriginCity = editOriginCity.trim();
    const resolvedDestinationCity = editDestinationCity.trim();
    const resolvedAircraft = editTravelType === 'PLANE' ? editAircraft.trim() : '';
    const resolvedDepartureDate = editDate.trim();
    const resolvedDepartureTime = editTime.trim();

    const finalModeProfiles: Partial<Record<TravelType, ModeProfile>> = {
      ...editModeProfiles,
      [editTravelType]: {
        companyName: resolvedCarrier,
        seatClassOrCarSize: resolvedSeatClass,
        aircraftType: resolvedAircraft,
        fareFamily: editTravelType === 'PLANE' ? editFareFamily : '',
        originCity: resolvedOriginCity,
        destinationCity: resolvedDestinationCity,
        departureDate: resolvedDepartureDate,
        departureTime: resolvedDepartureTime
      }
    };

    let updatedGateChecklist = currentTrip.gateChecklist;
    let updatedBags = currentTrip.bags;
    if (modeChanged) {
      updatedGateChecklist = getDefaultChecklistForModeLocalized(editTravelType, lang);
      updatedBags = currentTrip.bags.map((b) => ({
        ...b,
        maxWeightLimitLbs: editTravelType === 'CAR' ? undefined : (editTravelType !== 'PLANE' && b.type === 'CARRY_ON') ? 50 : (editTravelType === 'PLANE' && b.type === 'CARRY_ON' ? (b.maxWeightLimitLbs && b.maxWeightLimitLbs <= 30 ? b.maxWeightLimitLbs : 22) : b.maxWeightLimitLbs)
      }));
    }

    setIsSaving(true);
    setEditError(null);
    try {
      await updateTripDetails(currentTrip.id, {
        name: trimmedName,
        companyName: resolvedCarrier,
        seatClassOrCarSize: resolvedSeatClass,
        fareFamily: editTravelType === 'PLANE' ? editFareFamily : '',
        travelType: editTravelType,
        originCity: resolvedOriginCity,
        destinationCity: resolvedDestinationCity,
        departureDate: resolvedDepartureDate,
        departureTime: resolvedDepartureTime,
        returnTripDate: editReturnDate.trim() || currentTrip.returnTripDate || '',
        returnTripTime: editReturnTime.trim() || currentTrip.returnTripTime || '',
        aircraftType: resolvedAircraft,
        ...(editTravelType !== 'PLANE' ? { flightNumber: '' } : {}),
        passportExpiryDate: editPassportExpiry.trim() || '',
        modeProfiles: finalModeProfiles,
        ...(modeChanged ? { gateChecklist: updatedGateChecklist, bags: updatedBags } : {})
      });
      setIsEditing(false);
    } catch (err: any) {
      console.error('Failed to save trip updates:', err);
      setEditError(
        err?.message ||
          pick(
            'Failed to save changes. Please try again.',
            'Impossible d’enregistrer les modifications. Veuillez réessayer.',
            '保存更改失败，请重试。'
          )
      );
    } finally {
      setIsSaving(false);
    }
  };

  // If no trip is selected / trips list is blank, return null so main clean empty state takes focus
  if (!currentTrip) {
    return null;
  }

  const isFlight = (currentTrip.travelType === 'PLANE' || !currentTrip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(currentTrip.travelType || '');
  const isCar = !isFlight && (currentTrip.travelType === 'CAR' || (Boolean(currentTrip.seatClassOrCarSize) && /car|suv|sedan|truck|van|overland/i.test(currentTrip.seatClassOrCarSize || '')));
  const isTrain = !isFlight && (currentTrip.travelType === 'TRAIN' || (Boolean(currentTrip.seatClassOrCarSize) && /train|rail/i.test(currentTrip.seatClassOrCarSize || '')));
  const isCruise = !isFlight && (currentTrip.travelType === 'CRUISE' || (Boolean(currentTrip.seatClassOrCarSize) && /cruise|stateroom|ship|porthole/i.test(currentTrip.seatClassOrCarSize || '')));
  const isBus = !isFlight && (currentTrip.travelType === 'BUS' || (Boolean(currentTrip.seatClassOrCarSize) && /bus/i.test(currentTrip.seatClassOrCarSize || '')));

  // Active Trip Banner with full location, carrier, and level of seat details!
  return (
    <div className="w-full bg-gradient-to-r from-purple-50/90 via-white to-purple-50/60 dark:from-slate-900 dark:via-purple-950/20 dark:to-slate-900 border-b border-purple-100 dark:border-purple-950/80 shadow-2xs transition-colors">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-2.5 sm:py-3">
        {/* Item 5: Small, honest, dismissible disclosure in workspace for anonymous users */}
        {!user && !authLoading && !hasCachedAuth && !browserNoticeDismissed && (
          <div className="mb-2 py-1.5 px-3 rounded-xl bg-purple-100/70 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-900/60 flex items-center justify-between gap-2 text-xs text-purple-950 dark:text-purple-200 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
              <span className="truncate">
                {pick('Saved in this browser only — ', 'Enregistré dans ce navigateur seulement — ', '仅保存在当前浏览器本地 — ')}
                <button
                  type="button"
                  onClick={onOpenAccountSync}
                  className="font-bold underline text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-white cursor-pointer"
                >
                  {pick('create a free account', 'créez un compte gratuit', '注册免费账户')}
                </button>{' '}
                {pick('to keep it forever.', 'pour le conserver en permanence.', '以永久云端保存。')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setBrowserNoticeDismissed(true);
                try {
                  localStorage.setItem('gateready_browser_only_notice_dismissed', 'true');
                } catch {}
              }}
              className="text-purple-400 hover:text-purple-700 dark:hover:text-purple-200 p-0.5 rounded cursor-pointer shrink-0"
              title={pick('Dismiss notice', 'Fermer l’avis', '关闭提示')}
              aria-label={pick('Dismiss notice', 'Fermer l’avis', '关闭提示')}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Prominent Trip Countdown Clock Banner Above Trip Info */}
        <TripCountdownBanner
          trip={currentTrip}
          onOpenEditSchedule={handleStartEdit}
        />

        {/* Top bar of banner: Trip dropdown selector & edit action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2.5 border-b border-purple-100/70 dark:border-purple-900/40">
          {/* Trip Selector Dropdown Trigger Button */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="group flex items-center gap-2 text-left p-1.5 -ml-1.5 rounded-xl hover:bg-purple-100/60 dark:hover:bg-purple-950/40 transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 flex items-center justify-center border border-purple-200 dark:border-purple-800 shrink-0">
                {getTravelIcon(currentTrip.travelType)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400">
                    {pick('Current Trip', 'Voyage en cours', '当前行程')}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-purple-500 group-hover:translate-y-0.5 transition-transform" />
                </div>
                <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  {currentTrip.name || pick('Untitled Trip', 'Voyage sans titre', '未命名行程')}
                </h1>
              </div>
            </button>

            {/* Trip Dropdown Menu showing full location, carrier, and level of seat */}
            {dropdownOpen && (
              <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-purple-100 dark:border-purple-900/60 p-2 z-50 animate-in fade-in duration-150">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                    {pick(
                      `Switch Active Trip (${trips.length + sharedTrips.length})`,
                      `Changer de voyage (${trips.length + sharedTrips.length})`,
                      `切换当前行程 (${trips.length + sharedTrips.length})`
                    )}
                  </span>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      onOpenAddTrip();
                    }}
                    className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{pick('New Trip', 'Nouveau voyage', '新建行程')}</span>
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto py-1 space-y-1">
                  {[...trips, ...sharedTrips].map((t) => {
                    const isSelected = t.id === currentTrip.id;
                    const isShared = Boolean(t.ownerUid && user && t.ownerUid !== user.uid);
                    const totalItems = t.bags.reduce((acc, b) => acc + b.items.length, 0);
                    const packedItems = t.bags.reduce((acc, b) => acc + b.items.filter((i) => i.isPacked).length, 0);

                    return (
                      <div
                        key={t.id}
                        className={`w-full p-2.5 rounded-xl flex items-center justify-between gap-2.5 transition-colors border ${
                          isSelected
                            ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-300 dark:border-purple-700'
                            : 'border-transparent hover:bg-purple-50/50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <button
                          onClick={() => {
                            selectTrip(t);
                            setDropdownOpen(false);
                          }}
                          className="flex items-start gap-3 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="mt-0.5">{getTravelIcon(t.travelType)}</div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {t.name}
                              </p>
                              {isSelected && (
                                <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1 shrink-0">
                                  <CheckCircle2 className="w-3 h-3" /> {pick('Active', 'Actif', '当前')}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 space-y-0.5">
                              <p className="truncate">
                                <strong>{pick('Carrier:', 'Transporteur :', '承运商：')}</strong> {t.companyName || pick('Not specified', 'Non précisé', '未指定')}
                              </p>
                              <p className="truncate">
                                {(() => {
                                  const isTripFlight = !t.travelType || t.travelType === 'PLANE';
                                  if (isTripFlight && t.companyName && t.fareFamily) {
                                    const tRegion = deriveRouteRegionFromTrip(t.originCity, t.destinationCity, t.destinationCountry);
                                    const tFam = getAirlineFareFamilies(t.companyName, tRegion).find((f) => f.id === t.fareFamily);
                                    const lFam = tFam ? localizeFareFamily(tFam, t.companyName, lang) : null;
                                    if (lFam) {
                                      return (
                                        <>
                                          <strong>{pick('Fare:', 'Tarif :', '票价：')}</strong> {lFam.name}
                                        </>
                                      );
                                    }
                                  }
                                  return (
                                    <>
                                      <strong>{pick('Seat:', 'Siège :', '舱位：')}</strong>{' '}
                                      {t.seatClassOrCarSize
                                        ? getLocalizedSeatClassLabel(t.seatClassOrCarSize, lang)
                                        : pick('Not specified', 'Non précisé', '未指定')}
                                    </>
                                  );
                                })()}
                              </p>
                              <p className="text-[10px] text-purple-600 dark:text-purple-400">
                                {isZh
                                  ? `${t.bags.length} 件行李 · ${packedItems}/${totalItems} 件物品已打包`
                                  : isFr
                                    ? `${t.bags.length} ${t.bags.length === 1 ? 'bagage' : 'bagages'} · ${packedItems}/${totalItems} ${totalItems === 1 ? 'article emballé' : 'articles emballés'}`
                                    : `${t.bags.length} ${t.bags.length === 1 ? 'bag' : 'bags'} · ${packedItems}/${totalItems} ${totalItems === 1 ? 'item' : 'items'} packed`}
                              </p>
                            </div>
                          </div>
                        </button>

                        {!isShared && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setTripToDelete(t);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors shrink-0 cursor-pointer"
                            title={pick(`Delete "${t.name}"`, `Supprimer « ${t.name} »`, `删除「${t.name}」`)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions in Banner: Edit Trip Details, Delete Trip & New Trip */}
          <div className="flex items-center gap-2">
            {isViewingSharedTrip && (
              <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                {pick(
                  `Shared by ${currentTrip.ownerName || currentTrip.ownerEmail || 'Companion'}`,
                  `Partagé par ${currentTrip.ownerName || currentTrip.ownerEmail || 'Compagnon'}`,
                  `由 ${currentTrip.ownerName || currentTrip.ownerEmail || '同行旅伴'} 共享`
                )}
              </span>
            )}
            <button
              onClick={() => {
                if (isEditing) {
                  setIsEditing(false);
                } else {
                  handleStartEdit();
                }
              }}
              className="h-8.5 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-purple-900 dark:text-purple-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <Edit3 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>
                {isEditing
                  ? pick('Close Editor', 'Fermer l’éditeur', '关闭编辑')
                  : isFlight
                    ? pick('Edit Trip & Flight Info', 'Modifier voyage et vol', '编辑行程与航班')
                    : pick('Edit Trip Info', 'Modifier le voyage', '编辑行程信息')}
              </span>
            </button>

            {!isViewingSharedTrip && (
              <button
                onClick={() => setTripToDelete(currentTrip)}
                className="h-8.5 px-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                title={pick('Delete this trip and its bags', 'Supprimer ce voyage et ses bagages', '删除此行程及其行李')}
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>{pick('Delete Trip', 'Supprimer', '删除行程')}</span>
              </button>
            )}

            <button
              onClick={() => onOpenAddTrip()}
              className="h-8.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm shadow-purple-600/20 active:scale-95"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{pick('New Trip', 'Nouveau voyage', '新建行程')}</span>
            </button>
          </div>
        </div>

        {/* Inline Editor Drawer if user clicked Edit */}
        {isEditing && (
          <form
            onSubmit={handleSaveEdit}
            className="my-3 p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-purple-200 dark:border-purple-800 shadow-md animate-in fade-in duration-150 space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-purple-100 dark:border-purple-900/40">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-purple-900 dark:text-purple-200 block">
                  {pick('Edit & Re-enter Trip Details', 'Modifier les détails du voyage', '编辑行程详情')}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {pick(
                    editTravelType === 'PLANE'
                      ? 'Update any flight, route, or baggage info you skipped during setup'
                      : editTravelType === 'TRAIN'
                        ? 'Update any train, rail route, or baggage info you skipped during setup'
                        : editTravelType === 'CRUISE'
                          ? 'Update any cruise, port, or baggage info you skipped during setup'
                          : editTravelType === 'BUS'
                            ? 'Update any bus, route, or baggage info you skipped during setup'
                            : 'Update any vehicle, road route, or baggage info you skipped during setup',
                    editTravelType === 'PLANE'
                      ? 'Mettez à jour le vol, le trajet ou les infos de bagages ignorées à la création'
                      : editTravelType === 'TRAIN'
                        ? 'Mettez à jour le train, le trajet ferroviaire ou les infos de bagages'
                        : editTravelType === 'CRUISE'
                          ? 'Mettez à jour la croisière, le port ou les infos de bagages'
                          : editTravelType === 'BUS'
                            ? 'Mettez à jour l’autocar, le trajet ou les infos de bagages'
                            : 'Mettez à jour le véhicule, l’itinéraire ou les infos de bagages',
                    editTravelType === 'PLANE'
                      ? '补充或更新创建行程时跳过的航班、航线或行李额度信息'
                      : editTravelType === 'TRAIN'
                        ? '补充或更新列车、铁路线路或行李额度信息'
                        : editTravelType === 'CRUISE'
                          ? '补充或更新邮轮、港口或行李规定信息'
                          : editTravelType === 'BUS'
                            ? '补充或更新长途巴士、线路或行李额度信息'
                            : '补充或更新车辆型号、自驾路线或装载空间信息'
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer"
                aria-label={pick('Close editor', 'Fermer l’éditeur', '关闭编辑')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Travel Mode Switcher */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1.5">
                {pick('Travel Mode', 'Mode de transport', '出行方式')}
              </label>
              <div className="grid grid-cols-5 gap-1.5 p-1 bg-purple-50/70 dark:bg-purple-950/40 rounded-2xl border border-purple-200 dark:border-purple-800">
                {[
                  { type: 'PLANE' as TravelType, label: pick('Flight', 'Vol', '航班'), icon: Plane },
                  { type: 'TRAIN' as TravelType, label: pick('Train', 'Train', '火车'), icon: Train },
                  { type: 'CAR' as TravelType, label: pick('Road Trip', 'Voiture', '自驾'), icon: Car },
                  { type: 'CRUISE' as TravelType, label: pick('Cruise', 'Croisière', '邮轮'), icon: Ship },
                  { type: 'BUS' as TravelType, label: pick('Bus', 'Autobus', '大巴'), icon: Bus },
                ].map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      if (type !== editTravelType) {
                        const updatedProfiles: Partial<Record<TravelType, ModeProfile>> = {
                          ...editModeProfiles,
                          [editTravelType]: {
                            companyName: editCarrier.trim(),
                            seatClassOrCarSize: editSeatClass.trim(),
                            aircraftType: editAircraft.trim(),
                            fareFamily: editTravelType === 'PLANE' ? editFareFamily.trim() : '',
                            originCity: editOriginCity.trim(),
                            destinationCity: editDestinationCity.trim(),
                            departureDate: editDate.trim(),
                            departureTime: editTime.trim()
                          }
                        };
                        setEditModeProfiles(updatedProfiles);
                        setEditTravelType(type);
                        const targetProfile = updatedProfiles[type];
                        if (targetProfile) {
                          setEditCarrier(targetProfile.companyName || '');
                          setEditSeatClass(getValidSeatClassForMode(type, targetProfile.seatClassOrCarSize));
                          setEditAircraft(type === 'PLANE' ? (targetProfile.aircraftType || '') : '');
                          setEditFareFamily(type === 'PLANE' ? (targetProfile.fareFamily || '') : '');
                          setEditOriginCity(targetProfile.originCity || '');
                          setEditDestinationCity(targetProfile.destinationCity || '');
                          if (targetProfile.departureDate) setEditDate(targetProfile.departureDate);
                          if (targetProfile.departureTime) setEditTime(targetProfile.departureTime);
                        } else {
                          setEditCarrier('');
                          setEditSeatClass(getValidSeatClassForMode(type, ''));
                          setEditAircraft('');
                          setEditFareFamily('');
                          setEditOriginCity('');
                          setEditDestinationCity('');
                        }
                      }
                    }}
                    className={`py-2 px-1.5 rounded-xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
                      editTravelType === type
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-purple-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-[11px] truncate">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1">
                  {pick('Trip Name / Title *', 'Nom / titre du voyage *', '行程名称 / 标题 *')}
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder={pick('e.g. Tokyo, Japan or Orlando Trip', 'ex. Tokyo, Japon ou Vacances à Orlando', '例如：日本东京或奥兰多之旅')}
                  className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-700 bg-purple-50/30 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <UniversalLocationSearchInput
                label={pick(
                  editTravelType === 'TRAIN' ? 'Departing Train Station' :
                  editTravelType === 'CRUISE' ? 'Departure Port' :
                  editTravelType === 'BUS' ? 'Bus Departure Terminal' :
                  editTravelType === 'CAR' ? 'Starting Location / City' :
                  'Flying From (Origin Airport)',
                  editTravelType === 'TRAIN' ? 'Gare de départ' :
                  editTravelType === 'CRUISE' ? 'Port de départ' :
                  editTravelType === 'BUS' ? 'Terminus de départ' :
                  editTravelType === 'CAR' ? 'Lieu / ville de départ' :
                  'Aéroport de départ',
                  editTravelType === 'TRAIN' ? '出发火车站' :
                  editTravelType === 'CRUISE' ? '出发港口' :
                  editTravelType === 'BUS' ? '出发客运站' :
                  editTravelType === 'CAR' ? '出发地 / 城市' :
                  '出发机场'
                )}
                iconType="origin"
                travelType={editTravelType}
                value={editOriginCity}
                onChange={(formatted) => setEditOriginCity(formatted)}
              />

              <UniversalLocationSearchInput
                label={pick(
                  editTravelType === 'TRAIN' ? 'Arrival Train Station' :
                  editTravelType === 'CRUISE' ? 'Destination Port' :
                  editTravelType === 'BUS' ? 'Bus Arrival Terminal' :
                  editTravelType === 'CAR' ? 'Destination / Stop' :
                  'Destination Airport (Arrival)',
                  editTravelType === 'TRAIN' ? 'Gare d’arrivée' :
                  editTravelType === 'CRUISE' ? 'Port de destination' :
                  editTravelType === 'BUS' ? 'Terminus d’arrivée' :
                  editTravelType === 'CAR' ? 'Destination / arrêt' :
                  'Aéroport de destination (arrivée)',
                  editTravelType === 'TRAIN' ? '到达火车站' :
                  editTravelType === 'CRUISE' ? '目的港口' :
                  editTravelType === 'BUS' ? '到达客运站' :
                  editTravelType === 'CAR' ? '目的地 / 停靠站' :
                  '目的机场（到达）'
                )}
                iconType="destination"
                travelType={editTravelType}
                value={editDestinationCity}
                onChange={(formatted) => setEditDestinationCity(formatted)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1">
                  {pick(
                    editTravelType === 'CAR' ? 'Vehicle Model' :
                    editTravelType === 'TRAIN' ? 'Rail Operator' :
                    editTravelType === 'CRUISE' ? 'Cruise Line / Ship' :
                    editTravelType === 'BUS' ? 'Bus Operator' :
                    'Airline / Carrier',
                    editTravelType === 'CAR' ? 'Modèle de véhicule' :
                    editTravelType === 'TRAIN' ? 'Transporteur ferroviaire' :
                    editTravelType === 'CRUISE' ? 'Compagnie / navire' :
                    editTravelType === 'BUS' ? 'Transporteur par autocar' :
                    'Compagnie aérienne / transporteur',
                    editTravelType === 'CAR' ? '车型 / 车辆型号' :
                    editTravelType === 'TRAIN' ? '铁路运营商' :
                    editTravelType === 'CRUISE' ? '邮轮公司 / 船名' :
                    editTravelType === 'BUS' ? '大巴运营商' :
                    '航空公司 / 承运商'
                  )}
                </label>
                <CarrierSearchInput
                  value={editCarrier}
                  onChange={(val) => setEditCarrier(val)}
                  travelType={editTravelType}
                />
              </div>

              {editTravelType !== 'PLANE' ? (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1">
                    {pick(
                      editTravelType === 'CAR' ? 'Vehicle Size / Trunk' :
                      editTravelType === 'TRAIN' ? 'Train Coach Class' :
                      editTravelType === 'CRUISE' ? 'Stateroom / Cabin' :
                      'Bus Seat Type',
                      editTravelType === 'CAR' ? 'Gabarit / coffre du véhicule' :
                      editTravelType === 'TRAIN' ? 'Classe de train' :
                      editTravelType === 'CRUISE' ? 'Cabine / suite' :
                      'Type de siège',
                      editTravelType === 'CAR' ? '车型规格 / 后备厢容积' :
                      editTravelType === 'TRAIN' ? '列车席别' :
                      editTravelType === 'CRUISE' ? '客舱 / 套房等级' :
                      '巴士座位类型'
                    )}
                  </label>
                  {editTravelType === 'CAR' ? (
                    <select
                      value={editSeatClass}
                      onChange={(e) => setEditSeatClass(e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden"
                    >
                      <option value="Mid-Size SUV / Car">{pick('Mid-Size SUV / Crossover', 'VUS intermédiaire / Multisegment', '中型 SUV / 跨界车')}</option>
                      <option value="Large SUV / Suburban">{pick('Large 3-Row SUV / Minivan', 'Grand VUS 3 rangées / Fourgonnette', '大型三排座 SUV / MPV')}</option>
                      <option value="Compact Sedan">{pick('Compact Sedan', 'Berline compacte', '紧凑型轿车')}</option>
                      <option value="Truck / Pickup">{pick('Pickup Truck', 'Camionnette / Pickup', '皮卡货车')}</option>
                      <option value="RV / Campervan">{pick('RV / Campervan', 'VR / Campeur', '房车 / 露营车')}</option>
                    </select>
                  ) : editTravelType === 'CRUISE' ? (
                    <select
                      value={editSeatClass}
                      onChange={(e) => setEditSeatClass(e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden"
                    >
                      <option value="Balcony Stateroom">{pick('Balcony Ocean View Stateroom', 'Cabine avec balcon vue mer', '海景阳台房')}</option>
                      <option value="Interior Cabin">{pick('Interior Stateroom', 'Cabine intérieure', '内舱房')}</option>
                      <option value="Ocean View Porthole">{pick('Ocean View Window / Porthole', 'Cabine fenêtre / hublot vue mer', '海景舷窗房')}</option>
                      <option value="Suite / Concierge">{pick('Suite / Concierge Level', 'Suite / Niveau Concierge', '套房 / 礼宾级')}</option>
                    </select>
                  ) : editTravelType === 'TRAIN' ? (
                    <select
                      value={editSeatClass}
                      onChange={(e) => setEditSeatClass(e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden"
                    >
                      <option value="Standard Coach">{pick('Standard Coach / Economy', 'Voiture standard / Économie', '标准经济座')}</option>
                      <option value="Business Class">{pick('Business Class / Quiet Car', 'Classe Affaires / Voiture silencieuse', '商务座 / 静音车厢')}</option>
                      <option value="First Class">{pick('First Class', 'Première classe', '一等座')}</option>
                      <option value="Sleeper Roomette">{pick('Sleeper Cabin / Roomette', 'Voiture-lits / Couchette', '卧铺包厢')}</option>
                    </select>
                  ) : editTravelType === 'BUS' ? (
                    <select
                      value={editSeatClass}
                      onChange={(e) => setEditSeatClass(e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden"
                    >
                      <option value="Standard Reserved Seat">{pick('Standard Reserved Seat', 'Siège réservé standard', '标准对号座')}</option>
                      <option value="Front Row / Extra Legroom">{pick('Front Row / Extra Legroom', 'Première rangée / Dégagement accru', '前排 / 加宽腿部空间')}</option>
                      <option value="Panoramic View (Upper Deck)">{pick('Upper Deck Panoramic', 'Pont supérieur panoramique', '双层观景上层座')}</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={editSeatClass}
                      onChange={(e) => setEditSeatClass(e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-700 bg-purple-50/30 dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  )}
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300">
                      {pick('Published Fare Family / Ticket Tier', 'Famille tarifaire publiée / billet', '公开票价系列 / 客票等级')}
                    </label>
                    {editRouteRegion && (
                      <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded-md truncate">
                        {getRouteRegionShortLabel(editRouteRegion, lang)}
                      </span>
                    )}
                  </div>
                  {editAirlineFareFamilies.length > 0 ? (
                    <select
                      value={editFareFamily}
                      onChange={(e) => setEditFareFamily(e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden"
                    >
                      {editAirlineFareFamilies.map((fam) => {
                        const lFam = localizeFareFamily(fam, editCarrier, lang);
                        return (
                          <option key={fam.id} value={fam.id}>
                            {lFam.name} {fam.isDefault ? (isZh ? '(标准)' : '(Standard)') : ''} — {isZh
                              ? (fam.includedCheckedBags > 0 ? `含 ${fam.includedCheckedBags} 件免费托运` : '不含免费托运 (0 件)')
                              : isFr
                                ? (fam.includedCheckedBags > 0 ? `${fam.includedCheckedBags} enregistré(s) inclus` : '0 enregistré inclus')
                                : (fam.includedCheckedBags > 0 ? `${fam.includedCheckedBags} checked included` : '0 checked included')}
                          </option>
                        );
                      })}
                    </select>
                  ) : (
                    <div className="w-full h-10 px-3 text-xs rounded-xl border border-dashed border-purple-200 dark:border-purple-700 bg-purple-50/40 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 flex items-center">
                      {pick(
                        'Select an airline to choose your published fare tier',
                        'Sélectionnez une compagnie pour choisir votre tarif',
                        '请先选择航空公司以选定对应票价系列'
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Flight Schedule: Departure & Return Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-purple-50/40 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-purple-600" />
                  <span>{pick('Departure Date', 'Date de départ', '出发日期')}</span>
                </label>
                <DatePickerInput
                  value={editDate}
                  onChange={(val) => setEditDate(val)}
                  className="h-10 px-3 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-purple-600" />
                  <span>{pick('Departure Time', 'Heure de départ', '出发时间')}</span>
                </label>
                <input
                  type="time"
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div className="relative">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-950 dark:text-indigo-300 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{pick('Return Date', 'Date de retour', '返程日期')}</span>
                  </label>
                  <span className="text-[9px] font-black uppercase tracking-wider bg-amber-400 text-purple-950 px-1.5 py-0.2 rounded-md flex items-center gap-0.5 shadow-2xs">
                    {!isPro && <Lock className="w-2 h-2" />} Silver+
                  </span>
                </div>
                {!isPro ? (
                  <div
                    onClick={() => openPaywall(pick(
                      'Round-Trip & Return Date tracking is a Silver+ feature. Upgrade to track your return journey.',
                      'Le suivi aller-retour et des dates de retour est une fonctionnalité Silver+. Passez à un forfait supérieur pour suivre votre retour.',
                      '往返行程与返程日期管理属于 Silver+ 功能。升级方案即可完整管理返程日程。'
                    ))}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-indigo-200 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 flex items-center justify-between cursor-pointer hover:bg-indigo-100 transition-colors"
                    title={pick('Click to unlock return schedule with Silver+', 'Cliquer pour débloquer le calendrier de retour avec Silver+', '点击升级 Silver+ 解锁返程日程')}
                  >
                    <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                      <Lock className="w-3.5 h-3.5 text-amber-500" />
                      <span>{pick('Locked (Silver+ Feature)', 'Verrouillé (Silver+)', '已锁定 (Silver+ 专属)')}</span>
                    </span>
                    <span className="text-[9px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded shadow-2xs">
                      {pick('Upgrade', 'Passer à +', '升级')}
                    </span>
                  </div>
                ) : (
                  <DatePickerInput
                    value={editReturnDate}
                    onChange={(val) => setEditReturnDate(val)}
                    className="h-10 px-3 text-xs"
                  />
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-indigo-950 dark:text-indigo-300 mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{pick('Return Time', 'Heure de retour', '返程时间')}</span>
                </label>
                <input
                  type="time"
                  disabled={!isPro}
                  value={isPro ? editReturnTime : ''}
                  onChange={(e) => setEditReturnTime(e.target.value)}
                  className={`w-full h-10 px-3 text-xs rounded-xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white ${!isPro ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
            </div>

            {/* Optional Passport Expiration Date & 6-Month Rule Check */}
            <div className="pt-3 border-t border-purple-100 dark:border-purple-900/40">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                    <span>{pick('Passport Expiration Date (Optional)', 'Date d’expiration du passeport (optionnel)', '护照有效期截止日（选填）')}</span>
                  </label>
                  <DatePickerInput
                    value={editPassportExpiry}
                    onChange={(val) => setEditPassportExpiry(val)}
                    className="h-10 px-3 text-xs"
                    placeholder={pick('YYYY-MM-DD', 'AAAA-MM-JJ', 'YYYY-MM-DD')}
                  />
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                    {pick(
                      'Checks against the 6-Month Passport Validity Rule for international entry.',
                      'Vérifie par rapport à la règle de validité de 6 mois pour les entrées internationales.',
                      '自动核对国际入境常见的“护照须有 6 个月以上有效期”要求。'
                    )}
                  </p>
                </div>

                {editPassportWarning && (
                  <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="font-extrabold text-[11px] uppercase tracking-wider text-amber-800 dark:text-amber-300">
                        {pick('Passport Validity Warning', 'Avertissement de validité du passeport', '护照有效期预警')}
                      </p>
                      <p className="text-[11px] mt-0.5 leading-snug">
                        {editPassportWarning}
                      </p>
                      <a
                        href={lPath('/entry-requirements')}
                        className="inline-block mt-1 text-[11px] font-bold text-amber-950 dark:text-amber-100 underline hover:no-underline"
                      >
                        {pick('View 6-Month Rule Guidelines →', 'Voir les directives de la règle des 6 mois →', '查看 6 个月护照有效期说明 →')}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {editError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300 font-bold">
                {editError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-purple-50 dark:border-purple-900/40">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="h-8.5 px-3 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                {pick('Cancel', 'Annuler', '取消')}
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="h-8.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1 shadow-sm cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>
                  {isSaving
                    ? pick('Saving...', 'Enregistrement...', '保存中…')
                    : pick('Save Changes', 'Enregistrer', '保存更改')}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Condensed Information Deck: Location, Carrier, Level of Seat (No Truncate Clipping) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
          {/* 1. Trip Location Card */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-purple-100 dark:border-purple-900/60 shadow-2xs flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0">
              {getTravelIcon(currentTrip.travelType)}
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400">
                {pick(
                  isTrain ? 'Station & Route' :
                  isCruise ? 'Ports & Cruise' :
                  isBus ? 'Terminal & Bus' :
                  isCar ? 'Driving Route' :
                  'Airports & Route',
                  isTrain ? 'Gare et trajet' :
                  isCruise ? 'Ports et croisière' :
                  isBus ? 'Terminus et trajet' :
                  isCar ? 'Itinéraire routier' :
                  'Aéroports et itinéraire',
                  isTrain ? '车站与铁路路线' :
                  isCruise ? '港口与航线' :
                  isBus ? '客运站与线路' :
                  isCar ? '自驾路线' :
                  '机场与航线'
                )}
              </span>
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
                {currentTrip.name || pick('Trip Route', 'Itinéraire du voyage', '行程路线')}
              </p>
              <p className="text-[11px] text-purple-600 dark:text-purple-300 font-semibold leading-tight mt-0.5">
                {(() => {
                  const cleanOrigin = formatLocalizedLocation(cleanDuplicateCitySuffix(currentTrip.originCity), lang);
                  const cleanDest = formatLocalizedLocation(cleanDuplicateCitySuffix(currentTrip.destinationCity), lang);
                  if (cleanOrigin.length > 1 && cleanDest.length > 1) {
                    return `${cleanOrigin} ➔ ${cleanDest}`;
                  }
                  if (cleanDest.length > 1) {
                    return pick(`To ${cleanDest}`, `Vers ${cleanDest}`, `前往 ${cleanDest}`);
                  }
                  return pick('Direct Travel Itinerary', 'Itinéraire de voyage direct', '直达行程路线');
                })()}
              </p>
            </div>
          </div>

          {/* 2. Carrier / Airline Card */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-purple-100 dark:border-purple-900/60 shadow-2xs flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                {pick(
                  isCar ? 'Vehicle / Rental' :
                  isTrain ? 'Rail Operator' :
                  isCruise ? 'Cruise Line / Ship' :
                  isBus ? 'Bus Operator' :
                  'Airline',
                  isCar ? 'Véhicule / Location' :
                  isTrain ? 'Transporteur ferroviaire' :
                  isCruise ? 'Compagnie / Navire' :
                  isBus ? 'Transporteur par autocar' :
                  'Compagnie aérienne',
                  isCar ? '车辆 / 租车' :
                  isTrain ? '铁路运营商' :
                  isCruise ? '邮轮公司 / 船名' :
                  isBus ? '大巴运营商' :
                  '航空公司'
                )}
              </span>
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
                {currentTrip.companyName ? (
                  currentTrip.companyName
                ) : isCar ? (
                  pick('Personal / Rental Vehicle', 'Véhicule personnel / location', '私家车 / 租用车辆')
                ) : (
                  <span className="text-slate-400 dark:text-slate-500 font-normal italic text-xs">
                    {pick(
                      `Add ${isCruise ? 'cruise line' : isTrain ? 'rail operator' : isBus ? 'bus operator' : 'airline'}`,
                      `Ajouter ${isCruise ? 'la croisière' : isTrain ? 'le transporteur' : isBus ? 'le transporteur' : 'la compagnie'}`,
                      `添加${isCruise ? '邮轮公司' : isTrain ? '铁路运营商' : isBus ? '大巴运营商' : '航空公司'}`
                    )}
                  </span>
                )}
              </p>
              <p className="text-[11px] text-indigo-600 dark:text-indigo-300 font-semibold leading-tight mt-0.5">
                {isFlight && currentTrip.flightNumber
                  ? pick(`Flight / Route #${currentTrip.flightNumber}`, `Vol / trajet n° ${currentTrip.flightNumber}`, `航班 / 班次号 ${currentTrip.flightNumber}`)
                  : isFlight
                    ? pick('Standard Carrier Allowances', 'Franchises standard du transporteur', '标准航司行李额度')
                    : isTrain
                      ? pick('Standard Rail Allowances', 'Franchises ferroviaires standard', '标准铁路行李规定')
                      : isCruise
                        ? pick('Standard Cruise Policies', 'Politiques de croisière standard', '标准邮轮行李政策')
                        : isBus
                          ? pick('Standard Bus Allowances', 'Franchises d’autocar standard', '标准巴士行李额度')
                          : pick('Highway & Road Navigation', 'Navigation routière et chargement', '自驾行程与装载导航')}
              </p>
            </div>
          </div>

          {/* 3. Level of Seat / Fare Family Card */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-purple-100 dark:border-purple-900/60 shadow-2xs flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-fuchsia-100 dark:bg-fuchsia-950 text-fuchsia-600 dark:text-fuchsia-300 flex items-center justify-center shrink-0">
              <Armchair className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-black uppercase tracking-wider text-fuchsia-700 dark:text-fuchsia-400">
                {pick(
                  isCar ? 'Vehicle Size / Cargo' :
                  isCruise ? 'Stateroom / Cabin' :
                  isTrain ? 'Class of Service' :
                  isBus ? 'Seat Type' :
                  'Fare Family',
                  isCar ? 'Gabarit / Coffre' :
                  isCruise ? 'Cabine / Suite' :
                  isTrain ? 'Classe de service' :
                  isBus ? 'Type de siège' :
                  'Famille tarifaire',
                  isCar ? '车型规格 / 装载容量' :
                  isCruise ? '客舱 / 套房等级' :
                  isTrain ? '列车席别' :
                  isBus ? '座位类型' :
                  '票价系列'
                )}
              </span>
              <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                {isFlight ? (
                  <>
                    <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                      {currentFareFamilyObj ? (
                        currentFareFamilyObj.name
                      ) : currentTrip.seatClassOrCarSize ? (
                        getLocalizedSeatClassLabel(
                          getValidSeatClassForMode('PLANE', currentTrip.seatClassOrCarSize),
                          lang
                        )
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500 font-normal italic text-xs">
                          {pick('Add fare tier', 'Ajouter le tarif aérien', '添加票价等级')}
                        </span>
                      )}
                    </p>
                    {currentTripRouteRegion && (
                      <span className="text-[10px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full border border-purple-200 dark:border-purple-800">
                        {getRouteRegionShortLabel(currentTripRouteRegion, lang)}
                      </span>
                    )}
                  </>
                ) : (
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                    {currentTrip.seatClassOrCarSize ? (
                      getLocalizedSeatClassLabel(currentTrip.seatClassOrCarSize, lang)
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500 font-normal italic text-xs">
                        {pick(
                          `Add ${isCruise ? 'stateroom' : isCar ? 'vehicle size' : isTrain ? 'class of service' : 'seat type'}`,
                          `Ajouter ${isCruise ? 'la cabine' : isCar ? 'le gabarit' : isTrain ? 'la classe' : 'le type de siège'}`,
                          `添加${isCruise ? '客舱等级' : isCar ? '车型规格' : isTrain ? '列车席别' : '座位类型'}`
                        )}
                      </span>
                    )}
                  </p>
                )}
              </div>
              <p className="text-[11px] text-fuchsia-600 dark:text-fuchsia-300 font-semibold leading-tight mt-0.5">
                {isFlight && currentTrip.aircraftType
                  ? pick(`Aircraft: ${currentTrip.aircraftType}`, `Appareil : ${currentTrip.aircraftType}`, `机型：${currentTrip.aircraftType}`)
                  : isFlight
                    ? pick('Overhead Bin & In-Seat Specs', 'Spécifications coffre supérieur et siège', '头顶行李舱与座椅规格')
                    : isTrain
                      ? pick('Train Coach & Seat Specs', 'Spécifications voiture et siège', '车厢与座椅规格')
                      : isCruise
                        ? pick('Stateroom & Baggage Specs', 'Spécifications cabine et bagages', '客舱与行李规格')
                        : isCar
                          ? pick('Vehicle Cargo & Trunk Specs', 'Spécifications coffre et chargement', '车辆后备厢与载物规格')
                          : pick('Bus Luggage & Seat Specs', 'Spécifications soute et siège d’autocar', '大巴行李舱与座椅规格')}
              </p>
            </div>
          </div>
        </div>

        {/* Passport 6-Month Validity Warning Banner */}
        {!isEditing && passportWarning && (
          <div className="mt-2.5 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-[11px] uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  {pick('Passport Validity Notice', 'Avis de validité du passeport', '护照有效期提示')}
                </span>
                <span className="text-[10px] font-semibold bg-amber-200/70 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 px-2 py-0.5 rounded-full">
                  {pick('6-Month Rule', 'Règle des 6 mois', '6 个月有效期规则')}
                </span>
              </div>
              <p className="text-xs mt-1 leading-snug">
                {passportWarning}
              </p>
              <div className="mt-1.5 flex items-center gap-3">
                <a
                  href={lPath('/entry-requirements')}
                  className="text-[11px] font-bold text-amber-950 dark:text-amber-100 underline hover:no-underline"
                >
                  {pick(
                    'View destination entry requirements & validity rules →',
                    'Voir les conditions d’entrée et règles de validité →',
                    '查看目的地入境条件与护照有效期规定 →'
                  )}
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Secondary Info Line: Departure Date, Return Date, Travelers, Bags Count */}
        <div className="flex items-center justify-between gap-3 sm:gap-6 flex-wrap text-xs text-slate-600 dark:text-slate-300 mt-2.5 pt-2.5 border-t border-purple-100/80 dark:border-purple-950/60 font-medium">
          {currentTrip.departureDate && (
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>
                {pick('Departing: ', 'Départ : ', '出发：')}
                <strong>{currentTrip.departureDate}</strong>{' '}
                {currentTrip.departureTime ? `${pick('at', 'à', '')} ${currentTrip.departureTime}` : ''}
              </span>
            </span>
          )}

          {currentTrip.returnTripDate && (
            <span className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
              <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>
                {pick('Return: ', 'Retour : ', '返程：')}
                <strong>{currentTrip.returnTripDate}</strong>{' '}
                {currentTrip.returnTripTime ? `${pick('at', 'à', '')} ${currentTrip.returnTripTime}` : ''}
              </span>
            </span>
          )}

          <span className="flex items-center gap-1.5">
            <Luggage className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>
              <strong>{currentTrip.bags.length}</strong>{' '}
              {isZh
                ? '件行李'
                : isFr
                  ? (currentTrip.bags.length === 1 ? 'Bagage' : 'Bagages')
                  : (currentTrip.bags.length === 1 ? 'Luggage Bag' : 'Luggage Bags')}
            </span>
          </span>

          {currentTrip.familyMembers && currentTrip.familyMembers.length > 0 && (
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>
                <strong>{currentTrip.familyMembers.length}</strong>{' '}
                {isZh
                  ? '位旅客'
                  : isFr
                    ? (currentTrip.familyMembers.length === 1 ? 'Voyageur' : 'Voyageurs')
                    : (currentTrip.familyMembers.length === 1 ? 'Traveler' : 'Travelers')}{' '}
                ({currentTrip.familyMembers.join(', ')})
              </span>
            </span>
          )}

          {isFlight && currentTrip.aircraftType && (
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>{pick('Aircraft: ', 'Appareil : ', '机型：')}<strong>{currentTrip.aircraftType}</strong></span>
            </span>
          )}

          {currentTrip.passportExpiryDate && (
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>
                {pick('Passport: ', 'Passeport : ', '护照：')}
                <strong>
                  {pick(
                    `Expires ${currentTrip.passportExpiryDate}`,
                    `Expire le ${currentTrip.passportExpiryDate}`,
                    `有效期至 ${currentTrip.passportExpiryDate}`
                  )}
                </strong>
              </span>
            </span>
          )}
        </div>
      </div>

      {/* User-Friendly Delete Trip Confirmation Modal */}
      {tripToDelete && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-150 min-h-screen cursor-pointer"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTripToDelete(null);
          }}
        >
          <div 
            className="w-full max-w-md my-auto bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-rose-200 dark:border-rose-900/60 animate-in zoom-in-95 duration-150 relative z-[100000] cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-200 dark:border-rose-900/40">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {pick('Delete Trip?', 'Supprimer ce voyage ?', '确定删除此行程吗？')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {tripToDelete.name}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-6 bg-rose-50/60 dark:bg-rose-950/20 p-3.5 rounded-2xl border border-rose-100 dark:border-rose-900/40">
              {(() => {
                const allDeleteItems = tripToDelete.bags.flatMap((b) => b.items || []);
                const packedDeleteCount = allDeleteItems.filter((i) => i.isPacked).length;
                if (isZh) {
                  return (
                    <>
                      确定要删除此行程吗？其中的 <strong>{tripToDelete.bags.length} 件行李</strong>、<strong>{packedDeleteCount} 件已打包物品</strong>（共 {allDeleteItems.length} 件物品）及对应的出发提醒日程将被永久移除，此操作无法撤销。
                    </>
                  );
                }
                return isFr ? (
                  <>
                    Voulez-vous vraiment supprimer ce voyage ? Tous les <strong>{tripToDelete.bags.length} {tripToDelete.bags.length === 1 ? 'bagage' : 'bagages'}</strong>, <strong>{packedDeleteCount} {packedDeleteCount === 1 ? 'article emballé' : 'articles emballés'}</strong> (sur {allDeleteItems.length} au total) et les réglages d’horaire seront supprimés définitivement. Cette action est irréversible.
                  </>
                ) : (
                  <>
                    Are you sure you want to delete this trip? All <strong>{tripToDelete.bags.length} {tripToDelete.bags.length === 1 ? 'bag' : 'bags'}</strong>, <strong>{packedDeleteCount} {packedDeleteCount === 1 ? 'packed item' : 'packed items'}</strong> ({allDeleteItems.length} total), and departure schedule settings for this trip will be permanently removed. This action cannot be undone.
                  </>
                );
              })()}
            </p>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTripToDelete(null)}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {pick('Keep Trip', 'Conserver le voyage', '保留行程')}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTrip(tripToDelete.id);
                  setTripToDelete(null);
                  setDropdownOpen(false);
                }}
                className="h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-rose-600/30 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{pick('Yes, Delete Trip', 'Oui, supprimer', '确认删除')}</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
