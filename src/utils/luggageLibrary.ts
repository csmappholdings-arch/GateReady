import { LuggageProfile } from '../types/travel';
import { AppLang, detectLangFromPath } from '../i18n/config';

const LUGGAGE_LIBRARY_STORAGE_KEY = 'gateready_luggage_library_v1';

export const DEFAULT_LUGGAGE_LIBRARY: LuggageProfile[] = [
  {
    id: 'prof_away_carry_on',
    name: 'Away The Carry-On Spinner',
    type: 'CARRY_ON',
    material: 'HARD_SHELL',
    emptyBagWeightLbs: 7.1,
    lengthInches: 21.7,
    widthInches: 13.7,
    heightInches: 9.0,
    brand: 'Away',
    color: 'Navy Blue',
    notes: 'Fits major airline domestic & international overhead bins',
    isDemo: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prof_samsonite_28',
    name: 'Samsonite Winfield 28" Checked Trunk',
    type: 'CHECKED',
    material: 'HARD_SHELL',
    emptyBagWeightLbs: 11.2,
    lengthInches: 30.5,
    widthInches: 20.5,
    heightInches: 13.25,
    brand: 'Samsonite',
    color: 'Charcoal Grey',
    notes: 'Large checked spinner with TSA combination lock',
    isDemo: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prof_patagonia_black_hole',
    name: 'Patagonia Black Hole 25L Daypack',
    type: 'PERSONAL',
    material: 'FABRIC',
    emptyBagWeightLbs: 1.4,
    lengthInches: 18.0,
    widthInches: 11.5,
    heightInches: 6.0,
    brand: 'Patagonia',
    color: 'Black',
    notes: 'Personal item backpack for under-seat stowage',
    isDemo: true,
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_LUGGAGE_LIBRARY_FR: LuggageProfile[] = [
  {
    id: 'prof_away_carry_on',
    name: 'Away The Carry-On (Cabine)',
    type: 'CARRY_ON',
    material: 'HARD_SHELL',
    emptyBagWeightLbs: 7.1,
    lengthInches: 21.7,
    widthInches: 13.7,
    heightInches: 9.0,
    brand: 'Away',
    color: 'Bleu marine',
    notes: 'Convient aux coffres supérieurs de la plupart des vols intérieurs et internationaux',
    isDemo: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prof_samsonite_28',
    name: 'Samsonite Winfield 28 po (Enregistrée)',
    type: 'CHECKED',
    material: 'HARD_SHELL',
    emptyBagWeightLbs: 11.2,
    lengthInches: 30.5,
    widthInches: 20.5,
    heightInches: 13.25,
    brand: 'Samsonite',
    color: 'Gris anthracite',
    notes: 'Grande valise enregistrée à 4 roues avec serrure à combinaison TSA',
    isDemo: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prof_patagonia_black_hole',
    name: 'Sac à dos Patagonia Black Hole 25 L',
    type: 'PERSONAL',
    material: 'FABRIC',
    emptyBagWeightLbs: 1.4,
    lengthInches: 18.0,
    widthInches: 11.5,
    heightInches: 6.0,
    brand: 'Patagonia',
    color: 'Noir',
    notes: 'Article personnel format sac à dos pour rangement sous le siège',
    isDemo: true,
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_LUGGAGE_LIBRARY_ZH: LuggageProfile[] = [
  {
    id: 'prof_away_carry_on',
    name: 'Away The Carry-On 登机箱（随身行李）',
    type: 'CARRY_ON',
    material: 'HARD_SHELL',
    emptyBagWeightLbs: 7.1,
    lengthInches: 21.7,
    widthInches: 13.7,
    heightInches: 9.0,
    brand: 'Away',
    color: '藏青蓝',
    notes: '适配主流航司国内及国际航班头顶行李架',
    isDemo: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prof_samsonite_28',
    name: '新秀丽 Samsonite Winfield 28 英寸托运箱',
    type: 'CHECKED',
    material: 'HARD_SHELL',
    emptyBagWeightLbs: 11.2,
    lengthInches: 30.5,
    widthInches: 20.5,
    heightInches: 13.25,
    brand: 'Samsonite',
    color: '炭灰色',
    notes: '大号万向轮托运行李箱，配 TSA 海关密码锁',
    isDemo: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prof_patagonia_black_hole',
    name: 'Patagonia Black Hole 25L 双肩背包',
    type: 'PERSONAL',
    material: 'FABRIC',
    emptyBagWeightLbs: 1.4,
    lengthInches: 18.0,
    widthInches: 11.5,
    heightInches: 6.0,
    brand: 'Patagonia',
    color: '黑色',
    notes: '可放于前排座椅下方的个人物品背包',
    isDemo: true,
    createdAt: new Date().toISOString()
  }
];

export function getLuggageLibrary(lang?: AppLang): LuggageProfile[] {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const defaults =
    activeLang === 'fr-CA'
      ? DEFAULT_LUGGAGE_LIBRARY_FR
      : activeLang === 'zh-Hans'
        ? DEFAULT_LUGGAGE_LIBRARY_ZH
        : DEFAULT_LUGGAGE_LIBRARY;

  if (typeof window === 'undefined') return defaults;
  try {
    if (localStorage.getItem('gateready_demo_luggage_cleared') === 'true') {
      const raw = localStorage.getItem(LUGGAGE_LIBRARY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    }

    const raw = localStorage.getItem(LUGGAGE_LIBRARY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return defaults;
}

export function saveLuggageProfile(profile: Omit<LuggageProfile, 'id' | 'createdAt'> & { id?: string }): LuggageProfile {
  const current = getLuggageLibrary();
  const id = profile.id || `lug_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const newProfile: LuggageProfile = {
    ...profile,
    id,
    createdAt: new Date().toISOString()
  };

  const existingIndex = current.findIndex((p) => p.id === id);
  let updated: LuggageProfile[];
  if (existingIndex >= 0) {
    updated = current.map((p) => (p.id === id ? newProfile : p));
  } else {
    updated = [newProfile, ...current];
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LUGGAGE_LIBRARY_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  }
  return newProfile;
}

export function deleteLuggageProfile(id: string): void {
  const current = getLuggageLibrary();
  const updated = current.filter((p) => p.id !== id);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LUGGAGE_LIBRARY_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  }
}

export function clearDemoLuggageProfiles(): LuggageProfile[] {
  const current = getLuggageLibrary();
  const remaining = current.filter(
    (p) => !p.isDemo && !p.id.startsWith('prof_away') && !p.id.startsWith('prof_samsonite') && !p.id.startsWith('prof_patagonia')
  );
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LUGGAGE_LIBRARY_STORAGE_KEY, JSON.stringify(remaining));
      localStorage.setItem('gateready_demo_luggage_cleared', 'true');
    } catch {}
  }
  return remaining;
}

