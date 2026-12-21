export type TravelType = 'PLANE' | 'TRAIN' | 'CAR' | 'CRUISE' | 'BUS';

export type BagType = 'PERSONAL' | 'CARRY_ON' | 'CHECKED';

export type BagMaterial = 'HARD_SHELL' | 'FABRIC';

export type WeightUnit = 'LBS' | 'KG';

export interface BagMaterialPreset {
  defaultLbs: number;
  label: string;
  shortLabel: string;
  description: string;
}

export const BAG_MATERIAL_PRESETS: Record<BagType, Record<BagMaterial, BagMaterialPreset>> = {
  PERSONAL: {
    FABRIC: { 
      defaultLbs: 1.5, 
      label: 'Fabric / Softside', 
      shortLabel: 'Fabric',
      description: 'Canvas, ballistic nylon or polyester daypack / tote' 
    },
    HARD_SHELL: { 
      defaultLbs: 3.0, 
      label: 'Hard Shell Case', 
      shortLabel: 'Hard Shell',
      description: 'Molded polycarbonate or structured briefcase / mini-case' 
    },
  },
  CARRY_ON: {
    FABRIC: { 
      defaultLbs: 5.5, 
      label: 'Fabric / Softside Roller', 
      shortLabel: 'Fabric',
      description: 'Soft ballistic nylon / polyester with exterior zip pockets' 
    },
    HARD_SHELL: { 
      defaultLbs: 7.0, 
      label: 'Hard Shell Spinner', 
      shortLabel: 'Hard Shell',
      description: 'Impact-resistant polycarbonate / ABS hardshell spinner' 
    },
  },
  CHECKED: {
    FABRIC: { 
      defaultLbs: 8.5, 
      label: 'Fabric / Softside Trunk', 
      shortLabel: 'Fabric',
      description: 'Expandable high-denier nylon large checked suitcase' 
    },
    HARD_SHELL: { 
      defaultLbs: 10.5, 
      label: 'Hard Shell Suitcase', 
      shortLabel: 'Hard Shell',
      description: 'Reinforced polycarbonate or aluminum checked trunk' 
    },
  },
};

const STORAGE_KEY_TARE_PRESETS = 'gateready_bag_tare_presets';

export function getUserPresetWeightLbs(type: BagType, material: BagMaterial): number {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_TARE_PRESETS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed[type]?.[material] && typeof parsed[type][material] === 'number') {
          return parsed[type][material];
        }
      }
    } catch {
      // fallback to default
    }
  }
  return BAG_MATERIAL_PRESETS[type]?.[material]?.defaultLbs ?? (material === 'HARD_SHELL' ? 7.0 : 5.5);
}

export function setUserPresetWeightLbs(type: BagType, material: BagMaterial, weightLbs: number): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TARE_PRESETS);
    const existing = raw ? JSON.parse(raw) : {};
    if (!existing[type]) existing[type] = {};
    existing[type][material] = Number(weightLbs.toFixed(2));
    localStorage.setItem(STORAGE_KEY_TARE_PRESETS, JSON.stringify(existing));
    window.dispatchEvent(new Event('gateready_tare_presets_changed'));
  } catch {
    // ignore error
  }
}

export function resetUserPresetWeights(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY_TARE_PRESETS);
    window.dispatchEvent(new Event('gateready_tare_presets_changed'));
  } catch {
    // ignore
  }
}

export function getBagEmptyWeightLbs(bag: { type: BagType; material?: BagMaterial; emptyBagWeightLbs?: number }): number {
  if (typeof bag.emptyBagWeightLbs === 'number' && bag.emptyBagWeightLbs >= 0) {
    return bag.emptyBagWeightLbs;
  }
  const mat: BagMaterial = bag.material || (bag.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL');
  return getUserPresetWeightLbs(bag.type, mat);
}

export const BAG_VOLUME_PRESETS: Record<BagType, Record<BagMaterial, number>> = {
  PERSONAL: {
    FABRIC: 15,
    HARD_SHELL: 15
  },
  CARRY_ON: {
    FABRIC: 38,
    HARD_SHELL: 35
  },
  CHECKED: {
    FABRIC: 65,
    HARD_SHELL: 85
  }
};

export const CHECKED_VOLUME_PRESETS = {
  medium: 65,
  large: 85
} as const;

export function getDefaultBagVolumeLiters(type: BagType, material?: BagMaterial): number {
  if (type === 'PERSONAL') return 15;
  if (type === 'CARRY_ON') return material === 'FABRIC' ? 38 : 35;
  return material === 'HARD_SHELL' ? CHECKED_VOLUME_PRESETS.large : CHECKED_VOLUME_PRESETS.medium;
}

export function getBagVolumeCapacityLiters(bag: {
  type: BagType;
  material?: BagMaterial;
  maxVolumeLiters?: number;
}): number {
  if (typeof bag.maxVolumeLiters === 'number' && Number.isFinite(bag.maxVolumeLiters) && bag.maxVolumeLiters > 0) {
    return Math.round(bag.maxVolumeLiters * 10) / 10;
  }
  return getDefaultBagVolumeLiters(bag.type, bag.material);
}

import { AppLang, detectLangFromPath } from '../i18n/config';

export function getBagMaterialPresetForLang(type: BagType, material: BagMaterial, lang?: AppLang): BagMaterialPreset {
  const base = BAG_MATERIAL_PRESETS[type][material];
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');

  if (activeLang === 'zh-Hans') {
    const zhMap: Record<BagType, Record<BagMaterial, { label: string; shortLabel: string; description: string }>> = {
      PERSONAL: {
        FABRIC: {
          label: '软面布料 / 尼龙背包',
          shortLabel: '软面布料',
          description: '帆布、弹道尼龙或聚酯纤维日用双肩包 / 托特包'
        },
        HARD_SHELL: {
          label: '硬壳随身箱包',
          shortLabel: '硬壳',
          description: '模压聚碳酸酯或定型公文包 / 迷你硬壳箱'
        }
      },
      CARRY_ON: {
        FABRIC: {
          label: '软壳布面登机箱',
          shortLabel: '软壳布面',
          description: '轻便弹道尼龙或聚酯软面拉杆箱，带外置拉链袋'
        },
        HARD_SHELL: {
          label: '硬壳万向轮登机箱',
          shortLabel: '硬壳',
          description: '抗冲击聚碳酸酯（PC）或 ABS 硬壳万向轮登机箱'
        }
      },
      CHECKED: {
        FABRIC: {
          label: '大号软面布艺托运箱',
          shortLabel: '软面布料',
          description: '高旦尼尔可扩展尼龙大号托运行李箱'
        },
        HARD_SHELL: {
          label: '大号硬壳托运行李箱',
          shortLabel: '硬壳',
          description: '加固型聚碳酸酯（PC）或铝镁合金大号托运箱'
        }
      }
    };
    return {
      ...base,
      ...zhMap[type][material]
    };
  }

  if (activeLang !== 'fr-CA') return base;

  const frMap: Record<BagType, Record<BagMaterial, { label: string; shortLabel: string; description: string }>> = {
    PERSONAL: {
      FABRIC: {
        label: 'Tissu souple',
        shortLabel: 'Tissu',
        description: 'Sac à dos de jour ou fourre-tout en toile, nylon balistique ou polyester'
      },
      HARD_SHELL: {
        label: 'Coque rigide',
        shortLabel: 'Coque rigide',
        description: 'Mallette structurée ou mini-valise moulée en polycarbonate'
      }
    },
    CARRY_ON: {
      FABRIC: {
        label: 'Valise à roulettes en tissu',
        shortLabel: 'Tissu',
        description: 'Nylon balistique ou polyester souple avec pochettes extérieures à glissière'
      },
      HARD_SHELL: {
        label: 'Valise à roulettes à coque rigide',
        shortLabel: 'Coque rigide',
        description: 'Valise pivotante rigide en polycarbonate ou ABS résistant aux chocs'
      }
    },
    CHECKED: {
      FABRIC: {
        label: 'Grande valise en tissu souple',
        shortLabel: 'Tissu',
        description: 'Grande valise enregistrée extensible en nylon haute densité'
      },
      HARD_SHELL: {
        label: 'Valise à coque rigide',
        shortLabel: 'Coque rigide',
        description: 'Grande valise enregistrée renforcée en polycarbonate ou aluminium'
      }
    }
  };

  return {
    ...base,
    ...frMap[type][material]
  };
}

export function getDefaultBagLabel(type: BagType, lang?: AppLang): string {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  if (activeLang === 'fr-CA') {
    switch (type) {
      case 'PERSONAL':
        return 'Sac à dos personnel';
      case 'CARRY_ON':
        return 'Valise de cabine';
      case 'CHECKED':
        return 'Valise enregistrée';
    }
  }
  if (activeLang === 'zh-Hans') {
    switch (type) {
      case 'PERSONAL':
        return '个人随身背包';
      case 'CARRY_ON':
        return '随身登机箱';
      case 'CHECKED':
        return '托运行李箱';
    }
  }
  switch (type) {
    case 'PERSONAL':
      return 'Personal Backpack';
    case 'CARRY_ON':
      return 'Carry-On Roller';
    case 'CHECKED':
      return 'Checked Suitcase';
  }
}

export function isDefaultBagLabel(label: string | undefined): boolean {
  if (!label || !label.trim()) return true;
  const norm = label.trim().toLowerCase();
  const knownDefaults = [
    'personal',
    'personal item',
    'personal backpack',
    'underseat personal backpack',
    'personal item / backpack',
    'carry-on',
    'carry on',
    'carry-on roller',
    'carry-on suitcase',
    'carry-on bag',
    'checked',
    'checked bag',
    'checked suitcase',
    'checked luggage',
    'checked suitcase (50 lbs)',
    'suitcase',
    'backpack',
    'personal bag',
    'main suitcase',
    'article personnel',
    'sac à dos personnel',
    'sac personnel',
    'bagage de cabine',
    'bagage à main',
    'valise de cabine',
    'valise de cabine à roulettes',
    'bagage enregistré',
    'valise enregistrée',
    '个人物品',
    '个人背包',
    '个人随身背包',
    '随身小包',
    '随身行李',
    '登机箱',
    '随身登机箱',
    '随身拉杆箱',
    '托运行李',
    '托运行李箱',
    '大件托运箱'
  ];
  if (knownDefaults.includes(norm)) return true;
  if (/^(personal( item| backpack)?|carry[- ]?on( roller| suitcase| bag)?|checked( bag| suitcase| luggage)?)\s*\d*$/i.test(norm)) return true;
  if (/^(article personnel|sac à dos personnel|valise de cabine|bagage de cabine|bagage à main|valise enregistrée|bagage enregistré)\s*\d*$/i.test(norm)) return true;
  if (/^(个人物品|个人背包|个人随身背包|随身行李|随身登机箱|登机箱|托运行李|托运行李箱)\s*\d*$/i.test(norm)) return true;
  if (/^.+?'s\s+(backpack|carry[- ]?on|suitcase|checked bag|personal item)(\s*\d+)?$/i.test(norm)) return true;
  if (/^.+?\s*的\s*(背包|个人随身背包|个人物品|随身行李|随身登机箱|登机箱|托运行李箱|托运行李|行李箱)(\s*\d+)?$/i.test(norm)) return true;
  return false;
}

export function getUpdatedBagLabelForType(currentLabel: string | undefined, nextType: BagType, lang?: AppLang): string {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  if (!currentLabel || !currentLabel.trim()) return getDefaultBagLabel(nextType, activeLang);
  const trimmed = currentLabel.trim();
  const zhOwnerMatch = trimmed.match(/^(.+?)\s*的\s*(背包|个人随身背包|个人物品|随身行李|随身登机箱|登机箱|托运行李箱|托运行李|行李箱)(?:\s+(\d+))?$/);
  if (zhOwnerMatch) {
    const owner = zhOwnerMatch[1];
    const suffix = zhOwnerMatch[3] ? ` ${zhOwnerMatch[3]}` : '';
    const nextNoun = nextType === 'PERSONAL' ? '个人背包' : nextType === 'CARRY_ON' ? '随身登机箱' : '托运行李箱';
    return `${owner} 的${nextNoun}${suffix}`;
  }
  const frOwnerMatch = trimmed.match(/^(Sac à dos|Bagage de cabine|Valise(?: de cabine| enregistrée)?|Article personnel)\s+d(?:e\s+|’|')(.+?)(?:\s+(\d+))?$/i);
  if (frOwnerMatch) {
    const owner = frOwnerMatch[2];
    const suffix = frOwnerMatch[3] ? ` ${frOwnerMatch[3]}` : '';
    if (activeLang === 'zh-Hans') {
      const nextNoun = nextType === 'PERSONAL' ? '个人背包' : nextType === 'CARRY_ON' ? '随身登机箱' : '托运行李箱';
      return `${owner} 的${nextNoun}${suffix}`;
    }
    const nextNoun = nextType === 'PERSONAL' ? 'Sac à dos de' : nextType === 'CARRY_ON' ? 'Valise de cabine de' : 'Valise de';
    return `${nextNoun} ${owner}${suffix}`;
  }
  const ownerMatch = trimmed.match(/^(.+?'s)\s+(backpack|carry[- ]?on|suitcase|checked bag|personal item)(\s*\d+)?$/i);
  if (ownerMatch) {
    const ownerPrefix = ownerMatch[1];
    const suffix = ownerMatch[3] || '';
    if (activeLang === 'fr-CA') {
      const ownerName = ownerPrefix.replace(/'s$/i, '');
      const nextNoun = nextType === 'PERSONAL' ? 'Sac à dos de' : nextType === 'CARRY_ON' ? 'Valise de cabine de' : 'Valise de';
      return `${nextNoun} ${ownerName}${suffix}`;
    }
    if (activeLang === 'zh-Hans') {
      const ownerName = ownerPrefix.replace(/'s$/i, '');
      const nextNoun = nextType === 'PERSONAL' ? '个人背包' : nextType === 'CARRY_ON' ? '随身登机箱' : '托运行李箱';
      return `${ownerName} 的${nextNoun}${suffix}`;
    }
    const nextNoun = nextType === 'PERSONAL' ? 'Backpack' : nextType === 'CARRY_ON' ? 'Carry-On' : 'Suitcase';
    return `${ownerPrefix} ${nextNoun}${suffix}`;
  }
  const numMatch = trimmed.match(/^(?:personal(?: item| backpack)?|carry[- ]?on(?: roller| suitcase| bag)?|checked(?: bag| suitcase| luggage)?|article personnel|sac à dos personnel|valise de cabine|bagage de cabine|valise enregistrée|bagage enregistré|个人物品|个人背包|个人随身背包|随身行李|随身登机箱|登机箱|托运行李|托运行李箱)\s*(\d+)$/i);
  if (numMatch) {
    return `${getDefaultBagLabel(nextType, activeLang)} ${numMatch[1]}`;
  }
  if (isDefaultBagLabel(trimmed)) {
    return getDefaultBagLabel(nextType, activeLang);
  }
  return currentLabel;
}

export function calculateBagTotalWeightLbs(
  bag: Bag, 
  getEstimatedItemWeight: (name: string) => number
): {
  emptyWeightLbs: number;
  contentsWeightLbs: number;
  totalWeightLbs: number;
} {
  const round1 = (v: number) => {
    const r = Math.round((v + (v >= 0 ? 1e-9 : -1e-9)) * 10) / 10;
    return Object.is(r, -0) ? 0 : r;
  };
  const emptyWeightLbs = round1(getBagEmptyWeightLbs(bag));
  const contentsWeightLbs = round1(
    bag.items.reduce(
      (sum, item) => sum + round1((item.customWeightLbs ?? getEstimatedItemWeight(item.name)) * (item.quantity || 1)),
      0
    )
  );
  return {
    emptyWeightLbs,
    contentsWeightLbs,
    totalWeightLbs: round1(emptyWeightLbs + contentsWeightLbs)
  };
}

export type LoyaltyCategory = 
  | 'AIRLINE' 
  | 'HOTEL' 
  | 'CAR_RENTAL' 
  | 'TSA_KTN' 
  | 'PASSPORT' 
  | 'CONFIRMATION';

export interface LoyaltyAccount {
  id: string;
  category: LoyaltyCategory;
  programOrProvider: string; // e.g. "Delta SkyMiles", "Marriott Bonvoy", "TSA PreCheck / KTN"
  accountNumberOrCode: string; // e.g. "2849182390", "HQ7X8L"
  tierOrNotes?: string; // e.g. "Platinum Medallion", "Expires 2028"
  expiryDate?: string; // e.g. "2028-11-20" for passports / travel credentials
  travelerName?: string; // e.g. "Alex"
  updatedAt?: string;
}

export interface PackingItem {
  id: string;
  name: string;
  quantity: number;
  location: string;
  isPacked: boolean;
  category?: string;
  customWeightLbs?: number;
  customVolumeLiters?: number;
  personalItemId?: string;
  packedFor?: string; // e.g. "Mom", "Dad", "Emma (Child)", "Liam (Toddler)"
}

export interface PersonalItem {
  id: string;
  userId?: string;
  name: string;
  weightLbs: number;
  volumeLiters?: number;
  category?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TripOutfitPlan {
  nights: number;
  hasLaundry: boolean;
  tripType: 'casual' | 'business' | 'warm' | 'cool';
  packMode?: 'CARRY_ON_ONLY' | 'CARRY_ON_PLUS_CHECKED';
  carryOnShell?: 'HARD_SHELL' | 'FABRIC';
  checkedSize?: 'medium' | 'large';
  extrasLiters?: 0 | 5 | 10;
  wornOptions?: {
    bottom: boolean;
    layer: boolean;
    shoes: boolean;
  };
  days: Array<{
    dayNumber: number;
    topId: string;
    bottomId: string;
    layerId: string | null;
  }>;
  updatedAt: string;
}

export interface SharedPackingListBag {
  id: string;
  type: BagType;
  label: string;
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    location: string;
    isPacked: boolean;
    packedFor?: string;
  }>;
}

export interface SharedPackingList {
  token: string;
  ownerUid: string;
  tripId: string;
  tripName: string;
  travelType: TravelType;
  companyName: string;
  destinationCity?: string;
  departureDate?: string;
  bags: SharedPackingListBag[];
  createdAt: string;
  updatedAt: string;
}

export type TravelerCategory = 'ADULT' | 'CHILD' | 'INFANT';

export interface TravelerMember {
  id: string;
  name: string;
  category: TravelerCategory;
  avatarColor?: string;
}

export interface Bag {
  id: string;
  type: BagType;
  label: string;
  items: PackingItem[];
  maxWeightLimitLbs?: number;
  maxVolumeLiters?: number; // Estimated usable internal volume capacity in litres (L)
  assignedTo?: string; // default packer / person this bag belongs to
  material?: BagMaterial; // 'HARD_SHELL' | 'FABRIC'
  emptyBagWeightLbs?: number; // tare weight of empty luggage in lbs
  lengthInches?: number;
  widthInches?: number;
  heightInches?: number;
  brand?: string;
  color?: string;
}

export interface DepartureReminder {
  id: string;
  title: string;
  category: 'PRE_TRIP' | 'DAY_OF';
  dueOffsetHours?: number; // e.g. 72 (3 days before), 24 (1 day before), 4 (4 hours before departure)
  completed: boolean;
  isCustom?: boolean;
}

export interface LuggageTagInfo {
  bagId: string;
  travelerName: string;
  phoneNumber: string;
  email: string;
  flightNumber?: string;
  bagColor?: string;
  bagBrand?: string;
  bagStyle?: string;
  distinctiveNotes?: string;
  rewardOffered?: boolean;
  updatedAt?: string;
}

export interface GateCheckItem {
  id: string;
  text: string;
  completed: boolean;
  required: boolean;
}

export interface ModeProfile {
  companyName?: string;
  seatClassOrCarSize?: string;
  aircraftType?: string;
  fareFamily?: string;
  originCity?: string;
  destinationCity?: string;
  departureDate?: string;
  departureTime?: string;
}

export interface TravelDocumentChecklist {
  passportChecked?: boolean;
  visaReviewed?: boolean;
  boardingPassAvailable?: boolean;
  travelInsuranceReviewed?: boolean;
  hotelConfirmationAvailable?: boolean;
  flightConfirmationAvailable?: boolean;
  travelAuthorizationsReviewed?: boolean;
  emergencyContactNoted?: boolean;
  notes?: string;
}

export interface SharedTripMember {
  email: string;
  role: 'VIEWER' | 'EDITOR';
  invitedAt: string;
}

export type CompanionStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'REVOKED' | 'LEFT';

export interface CompanionRecord {
  slotId: string;
  inviteId: string;
  ownerUid: string;
  inviteeEmail: string;
  inviteeUid?: string;
  inviteeName?: string;
  status: CompanionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CompanionInvite {
  id: string;
  ownerUid: string;
  ownerEmail: string;
  ownerName: string;
  slotId: string;
  inviteeEmail: string;
  inviteeUid?: string;
  inviteeName?: string;
  status: CompanionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface JoinedOwner {
  ownerUid: string;
  ownerEmail: string;
  ownerName: string;
  inviteId: string;
  slotId: string;
  joinedAt: string;
}

export interface Trip {
  id: string;
  ownerUid?: string;
  ownerName?: string;
  ownerEmail?: string;
  memberUids?: string[];
  name: string;
  travelType: TravelType;
  companyName: string;
  seatClassOrCarSize: string;
  fareFamily?: string;
  originCity?: string;
  destinationCity?: string;
  destinationCountry?: string;
  departureDate?: string;
  departureTime?: string; // HH:mm format, e.g. "08:45"
  departureCountdownEnabled?: boolean;
  departureReminders?: DepartureReminder[];
  familyMembers?: string[]; // e.g. ["Mom (Parent)", "Dad (Parent)", "Emma (Child)", "Lucas (Toddler)"]
  travelerMembers?: TravelerMember[];
  bags: Bag[];
  flightNumber?: string; // e.g. "DL 482", "AC 854"
  aircraftType?: string; // e.g. "Boeing 737-800", "Airbus A321neo", "Embraer 175"
  isReturnRepackMode?: boolean; // whether traveler has switched to return flight repacking
  returnTripDate?: string;
  returnTripTime?: string;
  souvenirBufferEnabled?: boolean; // alert when bag weight exceeds threshold to leave room for souvenirs
  souvenirBufferLbs?: number; // reserved weight buffer in lbs (default 5.0 lbs)
  luggageTags?: Record<string, LuggageTagInfo>;
  gateChecklist?: GateCheckItem[];
  travelDocuments?: TravelDocumentChecklist;
  passportExpiryDate?: string; // Optional passport expiry (YYYY-MM-DD) for 6-month rule verification
  filedEntryForms?: Record<string, boolean>; // Link-out Entry Forms "filed ✓" tracking (never stores passport numbers)
  modeProfiles?: Partial<Record<TravelType, ModeProfile>>;
  outfitPlan?: TripOutfitPlan;
  shareToken?: string;
  isArchived?: boolean;
  sharedWith?: SharedTripMember[];
  isDemo?: boolean;
}

export interface LuggageProfile {
  id: string;
  name: string;
  type: BagType;
  material: BagMaterial;
  emptyBagWeightLbs: number;
  lengthInches?: number;
  widthInches?: number;
  heightInches?: number;
  brand?: string;
  color?: string;
  assignedTraveler?: string;
  notes?: string;
  isDemo?: boolean;
  createdAt?: string;
}

export interface InAppNotification {
  id: string;
  tripId: string;
  tripName: string;
  trigger: '14_DAYS' | '7_DAYS' | '3_DAYS' | '24_HOURS' | 'DEPARTURE_DAY' | 'CUSTOM';
  title: string;
  message: string;
  scheduledDate: string;
  isRead: boolean;
  actionLabel: string;
  targetTab?: 'Overview' | 'Travellers' | 'Luggage' | 'Checklist' | 'AirlineRules' | 'Documents' | 'Summary';
  createdAt: string;
}

export interface TravelReadinessScore {
  totalScore: number; // 0-100
  statusLabel: string;
  statusColor: string;
  categories: {
    packing: { score: number; max: 30; percentage: number; label: string; detail: string; complete: boolean };
    baggage: { score: number; max: 30; percentage: number; label: string; detail: string; complete: boolean };
    travellers: { score: number; max: 15; percentage: number; label: string; detail: string; complete: boolean };
    documents: { score: number; max: 15; percentage: number; label: string; detail: string; complete: boolean };
    finalReview: { score: number; max: 10; percentage: number; label: string; detail: string; complete: boolean };
  };
  recommendedNextActions: Array<{
    id: string;
    title: string;
    description: string;
    actionLabel: string;
    targetTab: 'Overview' | 'Travellers' | 'Luggage' | 'Checklist' | 'AirlineRules' | 'Documents' | 'Summary';
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
  }>;
}

export interface BaggageLimitInfo {
  id: string;
  company: string;
  type: TravelType;
  region?: 'USA' | 'Canada' | 'Europe' | 'Asia' | 'Latin America' | 'Africa' | 'Global';
  personalLimit: string;
  carryOnLimit: string;
  checkedLimit: string;
  carryOnWeightLimit?: string;
  checkedWeightLimit?: string;
  notes?: string;
  link?: string;
}
