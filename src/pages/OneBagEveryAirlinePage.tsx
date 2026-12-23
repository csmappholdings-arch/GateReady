import React, { useEffect, useMemo, useState } from 'react';
import { PageLayout } from './PageLayout';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { trackEventOnce } from '../utils/analytics';
import { BagMeasureDiagram } from '../components/BagMeasureDiagram';
import {
  BAG_PRESET_EXAMPLES,
  BAG_TYPE_META,
  CheckerBagType,
  DimensionUnit,
  ONE_BAG_ACTIVE_COUNT,
  ONE_BAG_AIRLINE_ENTRIES,
  ONE_BAG_ARCHIVED_COUNT,
  ONE_BAG_SOURCE_URL_COUNT,
  WeightUnit,
  cmToIn,
  decodeBagQueryParams,
  encodeBagQueryParams,
  evaluateBagAgainstAirline,
  inToCm,
  kgToLb,
  lbToKg,
  loadSavedUnitPrefs,
  round1,
  saveUnitPrefsLocal
} from '../utils/oneBagChecker';
import {
  ALLIANCE_OPTIONS,
  AirlineAllianceId,
  getAllianceLabel
} from '../data/airlineAlliances';
import {
  getLuggageLibrary,
  saveLuggageProfile
} from '../utils/luggageLibrary';
import { BagType, LuggageProfile } from '../types/travel';
import {
  TRIAL_CTA_LABEL,
  TRIAL_TERMS_EXACT
} from '../data/planEntitlements';
import {
  TRIAL_CTA_LABEL_FR,
  TRIAL_TERMS_EXACT_FR
} from '../i18n/faqFr';
import {
  TRIAL_CTA_LABEL_ZH,
  TRIAL_TERMS_EXACT_ZH
} from '../i18n/faqZh';
import {
  AlertTriangle,
  Bookmark,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  Info,
  Luggage,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  XCircle
} from 'lucide-react';
import {
  ONE_BAG_FAQS_EN,
  ONE_BAG_FAQS_FR,
  ONE_BAG_FAQS_ZH
} from '../data/oneBagFaqs';
import {
  loadUserBagPrefsFromCloud,
  syncUserLuggageLibraryToCloud,
  syncUserUnitPrefsToCloud
} from '../lib/firebase';
import { savePendingToolSave } from '../utils/pendingToolSave';

interface OneBagEveryAirlinePageProps {
  onBack?: () => void;
  onStartTrial?: () => void;
  onOpenAuth?: () => void;
  onOpenTripBuilder?: (carrier?: string, checkedCount?: number, carryOnCount?: number) => void;
}

const REGION_OPTIONS = [
  'ALL',
  'Canada',
  'United States',
  'Europe',
  'Asia-Pacific',
  'Middle East',
  'Latin America',
  'Africa'
] as const;

type SortMode = 'FIT_THEN_FEE' | 'FEE_ASC' | 'ALPHA';

export const OneBagEveryAirlinePage: React.FC<OneBagEveryAirlinePageProps> = ({
  onStartTrial,
  onOpenAuth,
  onOpenTripBuilder
}) => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const { user } = useAuth();

  const initialFromUrl = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return decodeBagQueryParams(window.location.search, lang);
  }, [lang]);

  const initialUnits = useMemo(() => loadSavedUnitPrefs(lang), [lang]);

  const [bagType, setBagType] = useState<CheckerBagType>(
    initialFromUrl?.input.bagType ?? 'CARRY_ON'
  );
  const [dimensionUnit, setDimensionUnit] = useState<DimensionUnit>(
    initialFromUrl?.input.dimensionUnit ?? initialUnits.dimensionUnit
  );
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(
    initialFromUrl?.input.weightUnit ?? initialUnits.weightUnit
  );

  // Store numeric input strings so typing decimals stays smooth
  const [lengthStr, setLengthStr] = useState<string>(() => {
    if (initialFromUrl && initialFromUrl.input.length > 0) return String(initialFromUrl.input.length);
    return (initialFromUrl?.input.dimensionUnit ?? initialUnits.dimensionUnit) === 'CM' ? '55' : '21.7';
  });
  const [widthStr, setWidthStr] = useState<string>(() => {
    if (initialFromUrl && initialFromUrl.input.width > 0) return String(initialFromUrl.input.width);
    return (initialFromUrl?.input.dimensionUnit ?? initialUnits.dimensionUnit) === 'CM' ? '36' : '14.2';
  });
  const [heightStr, setHeightStr] = useState<string>(() => {
    if (initialFromUrl && initialFromUrl.input.height > 0) return String(initialFromUrl.input.height);
    return (initialFromUrl?.input.dimensionUnit ?? initialUnits.dimensionUnit) === 'CM' ? '23' : '9.1';
  });
  const [packedWeightStr, setPackedWeightStr] = useState<string>(() => {
    if (initialFromUrl && initialFromUrl.input.packedWeight > 0) return String(initialFromUrl.input.packedWeight);
    return (initialFromUrl?.input.weightUnit ?? initialUnits.weightUnit) === 'KG' ? '8' : '17.6';
  });
  const [tareWeightStr, setTareWeightStr] = useState<string>(() => {
    if (initialFromUrl && initialFromUrl.input.tareWeight > 0) return String(initialFromUrl.input.tareWeight);
    return '';
  });

  const [bagName, setBagName] = useState<string>(initialFromUrl?.bagName ?? '');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [allianceFilter, setAllianceFilter] = useState<AirlineAllianceId | 'ALL'>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('FIT_THEN_FEE');
  const [copiedLink, setCopiedLink] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<'SAVED' | 'AUTH_NEEDED' | null>(null);
  const [savedBags, setSavedBags] = useState<LuggageProfile[]>(() => getLuggageLibrary(lang));
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    trackEventOnce(
      'free_tool_opened',
      { tool: 'one_bag_every_airline', lang },
      'free_tool_opened:one_bag_every_airline'
    );
  }, [lang]);

  useEffect(() => {
    setSavedBags(getLuggageLibrary(lang));
    if (!user?.uid) return;
    let cancelled = false;
    loadUserBagPrefsFromCloud(user.uid)
      .then((cloud) => {
        if (cancelled || !cloud) return;
        if (cloud.unitPrefs && !initialFromUrl) {
          saveUnitPrefsLocal(cloud.unitPrefs);
          setDimensionUnit(cloud.unitPrefs.dimensionUnit);
          setWeightUnit(cloud.unitPrefs.weightUnit);
        }
        if (cloud.luggageLibrary && cloud.luggageLibrary.length > 0) {
          try {
            localStorage.setItem('gateready_luggage_library_v1', JSON.stringify(cloud.luggageLibrary));
          } catch {}
          setSavedBags(cloud.luggageLibrary as LuggageProfile[]);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [lang, user?.uid, initialFromUrl]);

  // Persist unit preference locally & sync to account when signed in
  const persistUnits = (nextDim: DimensionUnit, nextWt: WeightUnit) => {
    saveUnitPrefsLocal({ dimensionUnit: nextDim, weightUnit: nextWt });
    if (user?.uid) {
      syncUserUnitPrefsToCloud(user.uid, { dimensionUnit: nextDim, weightUnit: nextWt }).catch(() => {});
    }
  };

  // Live cm ⇄ in toggle converts entered values without clearing them
  const handleToggleDimensionUnit = (target: DimensionUnit) => {
    if (target === dimensionUnit) return;
    const conv = target === 'IN' ? cmToIn : inToCm;
    const convertStr = (s: string) => {
      const n = parseFloat(s);
      if (!Number.isFinite(n) || n <= 0) return s;
      return String(conv(n));
    };
    setLengthStr((s) => convertStr(s));
    setWidthStr((s) => convertStr(s));
    setHeightStr((s) => convertStr(s));
    setDimensionUnit(target);
    persistUnits(target, weightUnit);
  };

  // Live kg ⇄ lb toggle converts entered values without clearing them
  const handleToggleWeightUnit = (target: WeightUnit) => {
    if (target === weightUnit) return;
    const conv = target === 'LB' ? kgToLb : lbToKg;
    const convertStr = (s: string) => {
      const n = parseFloat(s);
      if (!Number.isFinite(n) || n <= 0) return s;
      return String(conv(n));
    };
    setPackedWeightStr((s) => convertStr(s));
    setTareWeightStr((s) => convertStr(s));
    setWeightUnit(target);
    persistUnits(dimensionUnit, target);
  };

  const applyPreset = (dimsCm: [number, number, number], weightKg: number, tareKg: number) => {
    if (dimensionUnit === 'CM') {
      setLengthStr(String(dimsCm[0]));
      setWidthStr(String(dimsCm[1]));
      setHeightStr(String(dimsCm[2]));
    } else {
      setLengthStr(String(cmToIn(dimsCm[0])));
      setWidthStr(String(cmToIn(dimsCm[1])));
      setHeightStr(String(cmToIn(dimsCm[2])));
    }
    if (weightUnit === 'KG') {
      setPackedWeightStr(String(weightKg));
      setTareWeightStr(String(tareKg));
    } else {
      setPackedWeightStr(String(kgToLb(weightKg)));
      setTareWeightStr(String(kgToLb(tareKg)));
    }
  };

  const applySavedBag = (profile: LuggageProfile) => {
    setBagType(profile.type as CheckerBagType);
    setBagName(profile.name);
    if (
      typeof profile.lengthInches === 'number' &&
      typeof profile.widthInches === 'number' &&
      typeof profile.heightInches === 'number' &&
      profile.lengthInches > 0
    ) {
      if (dimensionUnit === 'IN') {
        setLengthStr(String(round1(profile.lengthInches)));
        setWidthStr(String(round1(profile.widthInches)));
        setHeightStr(String(round1(profile.heightInches)));
      } else {
        setLengthStr(String(inToCm(profile.lengthInches)));
        setWidthStr(String(inToCm(profile.widthInches)));
        setHeightStr(String(inToCm(profile.heightInches)));
      }
    }
    if (profile.emptyBagWeightLbs > 0) {
      setTareWeightStr(
        weightUnit === 'LB'
          ? String(round1(profile.emptyBagWeightLbs))
          : String(lbToKg(profile.emptyBagWeightLbs))
      );
    }
  };

  const parsedInput = useMemo(
    () => ({
      bagType,
      length: Math.max(0, parseFloat(lengthStr) || 0),
      width: Math.max(0, parseFloat(widthStr) || 0),
      height: Math.max(0, parseFloat(heightStr) || 0),
      packedWeight: Math.max(0, parseFloat(packedWeightStr) || 0),
      tareWeight: Math.max(0, parseFloat(tareWeightStr) || 0),
      dimensionUnit,
      weightUnit
    }),
    [bagType, lengthStr, widthStr, heightStr, packedWeightStr, tareWeightStr, dimensionUnit, weightUnit]
  );

  // Sync URL query params gently when user shares (or copy on click)
  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const qs = encodeBagQueryParams(parsedInput, bagName);
    return `${window.location.origin}${window.location.pathname}?${qs}`;
  }, [parsedInput, bagName]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback: update URL bar
      if (typeof window !== 'undefined') {
        const qs = encodeBagQueryParams(parsedInput, bagName);
        window.history.replaceState({}, '', `${window.location.pathname}?${qs}`);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      }
    }
  };

  const handleSaveBag = () => {
    const lenIn = dimensionUnit === 'IN' ? parsedInput.length : cmToIn(parsedInput.length);
    const widIn = dimensionUnit === 'IN' ? parsedInput.width : cmToIn(parsedInput.width);
    const hgtIn = dimensionUnit === 'IN' ? parsedInput.height : cmToIn(parsedInput.height);
    const tareLb = weightUnit === 'LB' ? parsedInput.tareWeight : kgToLb(parsedInput.tareWeight);
    const defaultName =
      bagName.trim() ||
      (isZh
        ? `我的${BAG_TYPE_META[bagType].labelZh}`
        : isFr
          ? `Mon ${BAG_TYPE_META[bagType].labelFr.toLowerCase()}`
          : `My ${BAG_TYPE_META[bagType].labelEn}`);
    const material = bagType === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL';

    if (!user) {
      savePendingToolSave({
        tool: 'one_bag',
        mode: 'PLANE',
        bagProfile: {
          name: defaultName,
          type: bagType as BagType,
          material,
          emptyBagWeightLbs: tareLb > 0 ? tareLb : 0,
          lengthInches: lenIn,
          widthInches: widIn,
          heightInches: hgtIn
        },
        bags: [
          {
            type: bagType as BagType,
            label: defaultName,
            material,
            emptyBagWeightLbs: tareLb > 0 ? tareLb : undefined
          }
        ]
      });
      setSaveFeedback('AUTH_NEEDED');
      if (onOpenAuth) {
        onOpenAuth();
      } else if (typeof window !== 'undefined') {
        const checked = bagType === 'CHECKED' ? 1 : 0;
        const carryon = bagType === 'CARRY_ON' ? 1 : 0;
        window.location.href = lPath(`/?action=new_trip&mode=PLANE&checked=${checked}&carryon=${carryon}&signup=1`);
      } else if (onStartTrial) {
        onStartTrial();
      }
      return;
    }

    saveLuggageProfile({
      name: defaultName,
      type: bagType as BagType,
      material,
      emptyBagWeightLbs: tareLb > 0 ? tareLb : 0,
      lengthInches: lenIn,
      widthInches: widIn,
      heightInches: hgtIn,
      isDemo: false
    });
    const updated = getLuggageLibrary(lang);
    setSavedBags(updated);
    if (user?.uid) {
      syncUserLuggageLibraryToCloud(user.uid, updated).catch(() => {});
    }
    setSaveFeedback('SAVED');
    setTimeout(() => setSaveFeedback(null), 3500);
  };

  const allVerdicts = useMemo(
    () => ONE_BAG_AIRLINE_ENTRIES.map((entry) => evaluateBagAgainstAirline(entry, parsedInput)),
    [parsedInput]
  );

  const summaryCounts = useMemo(() => {
    let fits = 0;
    let caveat = 0;
    let over = 0;
    let notAudited = 0;
    for (const v of allVerdicts) {
      if (v.verdict === 'FITS') fits++;
      else if (v.verdict === 'FIT_WITH_CAVEAT') caveat++;
      else if (v.verdict === 'OVER' || v.verdict === 'GATE_CHECK_RISK') over++;
      else if (v.verdict === 'NOT_AUDITED') notAudited++;
    }
    return { fits, caveat, over, notAudited };
  }, [allVerdicts]);

  const dimAuditCounts = useMemo(() => {
    let audited = 0;
    let unverified = 0;
    for (const e of ONE_BAG_AIRLINE_ENTRIES) {
      if (e.isArchived) continue;
      if (e.specs[bagType].dimensionMode === 'NONE') unverified++;
      else audited++;
    }
    return { audited, unverified };
  }, [bagType]);

  const filteredVerdicts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allVerdicts.filter((v) => {
      if (regionFilter !== 'ALL' && v.entry.region !== regionFilter) return false;
      if (allianceFilter !== 'ALL' && v.entry.alliance !== allianceFilter) return false;
      if (q && !v.entry.name.toLowerCase().includes(q) && !v.entry.region.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortMode === 'ALPHA') {
        if (a.entry.isArchived !== b.entry.isArchived) return a.entry.isArchived ? 1 : -1;
        return a.entry.name.localeCompare(b.entry.name);
      }
      if (sortMode === 'FEE_ASC') {
        if (a.entry.isArchived !== b.entry.isArchived) return a.entry.isArchived ? 1 : -1;
        const fa = a.spec.auditedFeeSortValue ?? 999999;
        const fb = b.spec.auditedFeeSortValue ?? 999999;
        if (fa !== fb) return fa - fb;
        return a.sortRank - b.sortRank;
      }
      // FIT_THEN_FEE
      if (a.sortRank !== b.sortRank) return a.sortRank - b.sortRank;
      const fa = a.spec.auditedFeeSortValue ?? 999999;
      const fb = b.spec.auditedFeeSortValue ?? 999999;
      if (fa !== fb) return fa - fb;
      return a.entry.name.localeCompare(b.entry.name);
    });
    return list;
  }, [allVerdicts, regionFilter, allianceFilter, searchQuery, sortMode]);

  const activePresets = useMemo(
    () => BAG_PRESET_EXAMPLES.filter((p) => p.bagType === bagType),
    [bagType]
  );

  const faqs = isZh ? ONE_BAG_FAQS_ZH : isFr ? ONE_BAG_FAQS_FR : ONE_BAG_FAQS_EN;
  const trialCta = isZh ? TRIAL_CTA_LABEL_ZH : isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const trialTerms = isZh ? TRIAL_TERMS_EXACT_ZH : isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;

  const netContentsWeight =
    parsedInput.packedWeight > 0 && parsedInput.tareWeight > 0
      ? Math.max(0, round1(parsedInput.packedWeight - parsedInput.tareWeight))
      : null;

  const regionLabel = (r: string) => {
    if (r === 'ALL') return isZh ? '全部地区' : isFr ? 'Toutes les régions' : 'All regions';
    if (isZh) {
      const map: Record<string, string> = {
        Canada: '加拿大',
        'United States': '美国',
        Europe: '欧洲',
        'Asia-Pacific': '亚太地区',
        'Middle East': '中东',
        'Latin America': '拉美',
        Africa: '非洲'
      };
      return map[r] ?? r;
    }
    if (isFr) {
      const map: Record<string, string> = {
        Canada: 'Canada',
        'United States': 'États-Unis',
        Europe: 'Europe',
        'Asia-Pacific': 'Asie-Pacifique',
        'Middle East': 'Moyen-Orient',
        'Latin America': 'Amérique latine',
        Africa: 'Afrique'
      };
      return map[r] ?? r;
    }
    return r;
  };

  return (
    <PageLayout
      pathname="/one-bag-every-airline/"
      fullWidthContent
      metaOverride={{
        path: '/one-bag-every-airline/',
        title: isZh
          ? `一包测全球航司：一次核对 ${ONE_BAG_ACTIVE_COUNT} 家航司行李尺寸与限重 – GateReady`
          : isFr
            ? `Un sac, toutes les compagnies : testez vos dimensions sur ${ONE_BAG_ACTIVE_COUNT} transporteurs – GateReady`
            : `One Bag, Every Airline – Check Your Bag Against ${ONE_BAG_ACTIVE_COUNT} Airlines – GateReady`,
        description: isZh
          ? `一次输入行李长宽高与装满总重，立即对比 ${ONE_BAG_ACTIVE_COUNT} 家在营航司（另含 ${ONE_BAG_ARCHIVED_COUNT} 份已归档历史指南）的个人物品、登机箱与托运行李规定及官方来源链接。`
          : isFr
            ? `Saisissez une fois les dimensions et le poids de votre sac pour vérifier sa compatibilité avec ${ONE_BAG_ACTIVE_COUNT} compagnies actives (+ ${ONE_BAG_ARCHIVED_COUNT} guide archivé), frais vérifiés et sources officielles.`
            : `Enter your bag dimensions and packed weight once to check fit, over-by amounts, audited fees, and official policy links across all ${ONE_BAG_ACTIVE_COUNT} active airlines (+${ONE_BAG_ARCHIVED_COUNT} archived).`,
        keywords:
          'will my carry-on fit, bag size checker all airlines, luggage dimensions comparison, one bag every airline, carry-on weight limit checker, personal item size check',
        heading: isZh
          ? `一次核对全部 ${ONE_BAG_ACTIVE_COUNT} 家在营航司（+${ONE_BAG_ARCHIVED_COUNT} 份已归档）`
          : isFr
            ? `Vérifiez votre bagage sur ${ONE_BAG_ACTIVE_COUNT} compagnies actives (+ ${ONE_BAG_ARCHIVED_COUNT} archivée)`
            : `Check Your Bag Against ${ONE_BAG_ACTIVE_COUNT} Active Airlines (+${ONE_BAG_ARCHIVED_COUNT} Archived)`,
        subheading: isZh
          ? `一次输入，即时核对 ${ONE_BAG_ACTIVE_COUNT} 家在营航司（+${ONE_BAG_ARCHIVED_COUNT} 份已归档）官方行李标准与收费后果。`
          : isFr
            ? `Une seule saisie pour comparer ${ONE_BAG_ACTIVE_COUNT} compagnies actives (+ ${ONE_BAG_ARCHIVED_COUNT} archivée), avec sources officielles vérifiées.`
            : `Enter your bag once to check fit, overages, fee risks, and official source links across ${ONE_BAG_ACTIVE_COUNT} active airlines (+${ONE_BAG_ARCHIVED_COUNT} archived).`,
        schemaType: 'WebApplication'
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 overflow-x-hidden">
        {/* Intro */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-purple-700 dark:text-purple-300">
            <Luggage className="w-4 h-4 shrink-0" />
            <span>
              {isZh
                ? `${ONE_BAG_ACTIVE_COUNT} 家在营 + ${ONE_BAG_ARCHIVED_COUNT} 份已归档 · ${ONE_BAG_SOURCE_URL_COUNT}/${ONE_BAG_ACTIVE_COUNT} 含官方来源链接`
                : isFr
                  ? `${ONE_BAG_ACTIVE_COUNT} actives + ${ONE_BAG_ARCHIVED_COUNT} archivée · ${ONE_BAG_SOURCE_URL_COUNT}/${ONE_BAG_ACTIVE_COUNT} liens officiels`
                  : `${ONE_BAG_ACTIVE_COUNT} active + ${ONE_BAG_ARCHIVED_COUNT} archived · ${ONE_BAG_SOURCE_URL_COUNT}/${ONE_BAG_ACTIVE_COUNT} official source links`}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
            {isZh
              ? '这只行李箱能上哪些航班？'
              : isFr
                ? 'Votre bagage passe-t-il sur toutes vos compagnies ?'
                : 'Will your bag fit — or trigger a fee?'}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            {isZh
              ? '无需逐个打开航空公司网页。输入您的个人物品、随身登机箱或托运行李尺寸及装满后总重，立即查看哪家航司通过、超标几厘米或几公斤、基础票价是否可能被强制托运或收费，并直达各航司官方行李政策原文。游客可免费完整使用，无需注册。'
              : isFr
                ? 'Plus besoin de vérifier chaque compagnie une par une. Indiquez les dimensions et le poids rempli de votre article personnel, bagage de cabine ou valise enregistrée pour voir instantanément où il passe, de combien il dépasse, les frais éventuels et le lien officiel de chaque transporteur. Accès libre sans compte.'
                : 'Stop checking airlines one by one. Enter your personal item, carry-on, or checked bag dimensions and packed weight once to see exactly where it fits, how much it is over by, any audited gate-check or overweight fee, and the official airline policy link. Completely free to use as a guest.'}
          </p>
        </section>

        {/* Main Checker Card */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-sm p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Step 1: Bag Type */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
              {isZh ? '第一步：选择行李类型' : isFr ? 'Étape 1 : Choisir le type de bagage' : 'Step 1: Choose bag type'}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(['PERSONAL', 'CARRY_ON', 'CHECKED'] as CheckerBagType[]).map((type) => {
                const meta = BAG_TYPE_META[type];
                const active = bagType === type;
                const Icon = type === 'PERSONAL' ? Briefcase : Luggage;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setBagType(type);
                      const firstPreset = BAG_PRESET_EXAMPLES.find((p) => p.bagType === type);
                      if (firstPreset && !bagName) {
                        applyPreset(firstPreset.dimsCm, firstPreset.defaultWeightKg, firstPreset.defaultTareKg);
                      }
                    }}
                    className={`min-h-[44px] p-4 rounded-xl border-2 text-left transition-colors cursor-pointer space-y-1.5 ${
                      active
                        ? 'border-purple-600 dark:border-purple-400 bg-purple-50/70 dark:bg-purple-950/40'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-purple-300 dark:hover:border-purple-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                        <Icon className={`w-4 h-4 ${active ? 'text-purple-700 dark:text-purple-300' : 'text-slate-500 dark:text-slate-400'}`} />
                        <span>{isZh ? meta.labelZh : isFr ? meta.labelFr : meta.labelEn}</span>
                      </span>
                      {active && <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                      {isZh ? meta.explainerZh : isFr ? meta.explainerFr : meta.explainerEn}
                    </p>
                    <p className="text-[11px] font-semibold text-purple-700 dark:text-purple-300">
                      {dimensionUnit === 'CM' ? meta.rangeCm : meta.rangeIn}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Inputs + Measure Guide */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            {/* Inputs column */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                  {isZh ? '第二步：输入行李尺寸与重量' : isFr ? 'Étape 2 : Dimensions et poids' : 'Step 2: Enter dimensions & weight'}
                </div>
                {/* Unit toggles */}
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700"
                    role="group"
                    aria-label={isZh ? '尺寸单位' : isFr ? 'Unité de dimension' : 'Dimension unit'}
                  >
                    {(['CM', 'IN'] as DimensionUnit[]).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => handleToggleDimensionUnit(u)}
                        className={`min-h-[36px] min-w-[44px] px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                          dimensionUnit === u
                            ? 'bg-purple-600 text-white shadow-2xs'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {u.toLowerCase()}
                      </button>
                    ))}
                  </div>
                  <div
                    className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700"
                    role="group"
                    aria-label={isZh ? '重量单位' : isFr ? 'Unité de poids' : 'Weight unit'}
                  >
                    {(['KG', 'LB'] as WeightUnit[]).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => handleToggleWeightUnit(u)}
                        className={`min-h-[36px] min-w-[44px] px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                          weightUnit === u
                            ? 'bg-purple-600 text-white shadow-2xs'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {u.toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Saved bags quick-fill */}
              {savedBags.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    {isZh ? '快速载入已保存行李：' : isFr ? 'Charger un bagage enregistré :' : 'Load a saved bag:'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {savedBags.slice(0, 6).map((sb) => (
                      <button
                        key={sb.id}
                        type="button"
                        onClick={() => applySavedBag(sb)}
                        className="min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
                      >
                        {sb.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* L x W x H inputs */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {[
                  {
                    id: 'bag-len',
                    label: isZh ? '长/高 (L)' : isFr ? 'Long./H (L)' : 'Length / H (L)',
                    val: lengthStr,
                    set: setLengthStr
                  },
                  {
                    id: 'bag-wid',
                    label: isZh ? '宽 (W)' : isFr ? 'Largeur (W)' : 'Width (W)',
                    val: widthStr,
                    set: setWidthStr
                  },
                  {
                    id: 'bag-hgt',
                    label: isZh ? '厚 (H)' : isFr ? 'Prof. (H)' : 'Depth (H)',
                    val: heightStr,
                    set: setHeightStr
                  }
                ].map((f) => (
                  <label key={f.id} htmlFor={f.id} className="block space-y-1 min-w-0">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block truncate">
                      {f.label} ({dimensionUnit.toLowerCase()})
                    </span>
                    <input
                      id={f.id}
                      type="number"
                      min="0"
                      step="0.1"
                      inputMode="decimal"
                      value={f.val}
                      onChange={(e) => f.set(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-600 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-900/50 outline-none text-sm font-bold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-500 [color-scheme:light] dark:[color-scheme:dark]"
                    />
                  </label>
                ))}
              </div>

              {/* Weight + optional tare weight */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label htmlFor="bag-wt" className="block space-y-1">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
                    {isZh
                      ? `装满后总重 (${weightUnit.toLowerCase()})`
                      : isFr
                        ? `Poids total rempli (${weightUnit.toLowerCase()})`
                        : `Packed weight (${weightUnit.toLowerCase()})`}
                  </span>
                  <input
                    id="bag-wt"
                    type="number"
                    min="0"
                    step="0.1"
                    inputMode="decimal"
                    value={packedWeightStr}
                    onChange={(e) => setPackedWeightStr(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-600 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-900/50 outline-none text-sm font-bold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-500 [color-scheme:light] dark:[color-scheme:dark]"
                  />
                </label>

                <label htmlFor="bag-tare" className="block space-y-1">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
                    {isZh
                      ? `空箱皮重，可选 (${weightUnit.toLowerCase()})`
                      : isFr
                        ? `Poids à vide / tare, opt. (${weightUnit.toLowerCase()})`
                        : `Empty tare weight, optional (${weightUnit.toLowerCase()})`}
                  </span>
                  <input
                    id="bag-tare"
                    type="number"
                    min="0"
                    step="0.1"
                    inputMode="decimal"
                    placeholder={weightUnit === 'KG' ? 'e.g. 3.1' : 'e.g. 6.8'}
                    value={tareWeightStr}
                    onChange={(e) => setTareWeightStr(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-600 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-900/50 outline-none text-sm font-bold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-500 [color-scheme:light] dark:[color-scheme:dark]"
                  />
                </label>
              </div>

              {netContentsWeight !== null && (
                <div className="text-xs text-slate-700 dark:text-slate-200 bg-purple-50/70 dark:bg-purple-950/35 border border-purple-200 dark:border-purple-800 rounded-xl px-3.5 py-2">
                  {isZh
                    ? `净衣物物品重量约为 ${netContentsWeight} ${weightUnit.toLowerCase()}（总重 ${parsedInput.packedWeight} − 空箱 ${parsedInput.tareWeight}）。航司按装满总重核查。`
                    : isFr
                      ? `Poids net des effets : ~${netContentsWeight} ${weightUnit.toLowerCase()} (total ${parsedInput.packedWeight} − tare ${parsedInput.tareWeight}). Les compagnies pèsent le sac rempli.`
                      : `Estimated packed contents: ${netContentsWeight} ${weightUnit.toLowerCase()} (${parsedInput.packedWeight} total − ${parsedInput.tareWeight} empty tare). Airlines weigh total packed weight.`}
                </div>
              )}

              {/* One-tap example presets */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {isZh ? '一键示例尺寸（仅供参考）：' : isFr ? 'Exemples rapides (repères uniquement) :' : 'One-tap example sizes (labelled examples):'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {activePresets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p.dimsCm, p.defaultWeightKg, p.defaultTareKg)}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer transition-colors"
                    >
                      {isZh ? p.labelZh : isFr ? p.labelFr : p.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional bag label + Save & Share row */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
                <label htmlFor="bag-name" className="block space-y-1 flex-1 min-w-0">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
                    {isZh ? '行李名称（保存时使用，可选）' : isFr ? 'Nom du bagage (optionnel pour enregistrer)' : 'Bag name (optional when saving)'}
                  </span>
                  <input
                    id="bag-name"
                    type="text"
                    maxLength={60}
                    placeholder={
                      isZh ? '例如：Away 21寸登机箱' : isFr ? 'Ex. Valise cabine Away' : 'e.g. Away Carry-On Spinner'
                    }
                    value={bagName}
                    onChange={(e) => setBagName(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-600 focus:border-purple-500 dark:focus:border-purple-400 outline-none text-xs font-semibold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleSaveBag}
                  className="h-11 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{isZh ? '保存此行李' : isFr ? 'Enregistrer ce sac' : 'Save this bag'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="h-11 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>
                    {copiedLink
                      ? isZh
                        ? '已复制链接'
                        : isFr
                          ? 'Lien copié'
                          : 'Link copied'
                      : isZh
                        ? '分享结果链接'
                        : isFr
                          ? 'Partager le lien'
                          : 'Copy share link'}
                  </span>
                </button>
              </div>

              {saveFeedback === 'SAVED' && (
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-300" />
                    {isZh
                      ? '已保存到我的行李库，创建行程时可直接预填。'
                      : isFr
                        ? 'Enregistré dans votre bibliothèque et prêt à préremplir vos voyages.'
                        : 'Saved to your luggage library and ready to prefill trip creation.'}
                  </span>
                  {onOpenTripBuilder && (
                    <button
                      type="button"
                      onClick={() => onOpenTripBuilder(undefined, bagType === 'CHECKED' ? 1 : 0, bagType === 'CARRY_ON' ? 1 : 0)}
                      className="text-xs font-bold text-blue-800 dark:text-blue-200 underline cursor-pointer"
                    >
                      {isZh ? '创建行程 →' : isFr ? 'Créer un voyage →' : 'Create trip →'}
                    </button>
                  )}
                </div>
              )}

              {!user && (
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isZh
                    ? `免费账户可在所有设备上云同步已保存行李与单位偏好。${trialTerms}`
                    : isFr
                      ? `Un compte gratuit synchronise vos bagages et unités sur tous vos appareils. ${trialTerms}`
                      : `Free accounts cloud-sync your saved bags and unit preferences across every device and tier. ${trialTerms}`}
                </p>
              )}
            </div>

            {/* Measure guide column */}
            <div className="lg:col-span-5">
              <BagMeasureDiagram
                bagType={bagType}
                dimensionUnit={dimensionUnit}
                weightUnit={weightUnit}
                lang={lang}
              />
            </div>
          </div>
        </section>

        {/* Live Summary Bar (colourblind-safe: Blue = Fits, Amber = Caveat, Vermillion = Over) */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{isZh ? '符合标准' : isFr ? 'Compatible' : 'Fits'}</span>
            </div>
            <div className="text-2xl font-black text-blue-900 dark:text-blue-100 tabular-nums">{summaryCounts.fits}</div>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{isZh ? '符合但有限制' : isFr ? 'Avec réserve' : 'Fits with caveat'}</span>
            </div>
            <div className="text-2xl font-black text-amber-900 dark:text-amber-100 tabular-nums">{summaryCounts.caveat}</div>
          </div>
          <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300">
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{isZh ? '超标 / 托运风险' : isFr ? 'Dépassement / Risque' : 'Over / Fee risk'}</span>
            </div>
            <div className="text-2xl font-black text-orange-900 dark:text-orange-100 tabular-nums">{summaryCounts.over}</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{isZh ? '无已核查尺寸' : isFr ? 'Non vérifié' : 'Not audited'}</span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-slate-100 tabular-nums">{summaryCounts.notAudited}</div>
          </div>
        </section>

        {/* Save this in GateReady (visible after verdicts) */}
        {allVerdicts.length > 0 && (
          <div className="rounded-2xl border border-purple-200 dark:border-purple-800/80 bg-purple-50/75 dark:bg-purple-950/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {isZh
                  ? `把这只「${BAG_TYPE_META[bagType].labelZh}」的尺寸与检测结果保存到 GateReady，下次规划行程自动预填。`
                  : isFr
                    ? `Gardez les dimensions de ce ${BAG_TYPE_META[bagType].labelFr.toLowerCase()} et ces verdicts dans GateReady pour préremplir votre prochain voyage.`
                    : `Keep this ${BAG_TYPE_META[bagType].labelEn.toLowerCase()} size and airline check inside GateReady to prefill your next trip.`}
              </p>
              {!user && (
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  {isZh
                    ? '免费注册后自动保存并跨设备云同步（所有方案均含云同步）。'
                    : isFr
                      ? 'Un compte gratuit enregistre et synchronise ce sac sur tous vos appareils.'
                      : 'Guests see every verdict free. Saving creates a free account with cloud sync on every plan.'}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleSaveBag}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors"
            >
              <Bookmark className="w-4 h-4 shrink-0" />
              <span>{isZh ? '保存到 GateReady' : isFr ? 'Enregistrer dans GateReady' : 'Save this in GateReady'}</span>
            </button>
          </div>
        )}

        {/* Honest data-coverage note */}
        <div className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 flex items-start gap-2.5 leading-relaxed">
          <Info className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
          <span>
            {isZh
              ? `当前「${BAG_TYPE_META[bagType].labelZh}」类型共 ${dimAuditCounts.audited} 家在营航司有已核查尺寸，${dimAuditCounts.unverified} 家无公开尺寸（不作猜测，直接提示查看航司指南）。Spirit Airlines（已于 2026 年 5 月停运）标记为已归档。总覆盖：${ONE_BAG_ACTIVE_COUNT} 家在营 + ${ONE_BAG_ARCHIVED_COUNT} 份已归档。`
              : isFr
                ? `Pour « ${BAG_TYPE_META[bagType].labelFr} » : ${dimAuditCounts.audited} compagnies actives disposent de dimensions vérifiées et ${dimAuditCounts.unverified} n’ont pas de dimensions publiées vérifiées (aucune estimation inventée). Spirit Airlines est archivée (cessation en mai 2026). Couverture totale : ${ONE_BAG_ACTIVE_COUNT} actives + ${ONE_BAG_ARCHIVED_COUNT} archivée.`
                : `For ${BAG_TYPE_META[bagType].labelEn}: ${dimAuditCounts.audited} active airlines have audited dimension limits and ${dimAuditCounts.unverified} have no audited dimensions on file (never guessed — see airline guide directly). Spirit Airlines is labelled archived (ceased May 2, 2026). Total coverage: ${ONE_BAG_ACTIVE_COUNT} active + ${ONE_BAG_ARCHIVED_COUNT} archived.`}
          </span>
        </div>

        {/* Filter & Sort Controls */}
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isZh ? '搜索航司名称或地区…' : isFr ? 'Rechercher une compagnie ou région…' : 'Search airline or region…'
                }
                className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-purple-500 dark:focus:border-purple-400"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="sm:hidden h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isZh ? '筛选与排序' : isFr ? 'Filtres & tri' : 'Filters & sort'}</span>
            </button>

            <div className={`${showFilters ? 'flex' : 'hidden'} sm:flex flex-col sm:flex-row gap-2.5`}>
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                aria-label={isZh ? '按地区筛选' : isFr ? 'Filtrer par région' : 'Filter by region'}
                className="h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 outline-none focus:border-purple-500 dark:focus:border-purple-400 [color-scheme:light] dark:[color-scheme:dark]"
              >
                {REGION_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {regionLabel(r)}
                  </option>
                ))}
              </select>

              <select
                value={allianceFilter}
                onChange={(e) => setAllianceFilter(e.target.value as AirlineAllianceId | 'ALL')}
                aria-label={isZh ? '按联盟筛选' : isFr ? 'Filtrer par alliance' : 'Filter by alliance'}
                className="h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 outline-none focus:border-purple-500 dark:focus:border-purple-400 [color-scheme:light] dark:[color-scheme:dark]"
              >
                <option value="ALL">{getAllianceLabel('ALL', lang)}</option>
                {ALLIANCE_OPTIONS.map((a) => (
                  <option key={a} value={a}>
                    {getAllianceLabel(a, lang)}
                  </option>
                ))}
              </select>

              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label={isZh ? '排序方式' : isFr ? 'Trier par' : 'Sort by'}
                className="h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 outline-none focus:border-purple-500 dark:focus:border-purple-400 [color-scheme:light] dark:[color-scheme:dark]"
              >
                <option value="FIT_THEN_FEE">
                  {isZh ? '按匹配度与费用排序' : isFr ? 'Compatibilité puis frais' : 'Best fit, then fee'}
                </option>
                <option value="FEE_ASC">
                  {isZh ? '按基础费用从低到高' : isFr ? 'Frais croissants' : 'Lowest audited fee'}
                </option>
                <option value="ALPHA">
                  {isZh ? '按航司名称 A–Z' : isFr ? 'Nom A–Z' : 'Airline A–Z'}
                </option>
              </select>
            </div>
          </div>

          {/* Verdict Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredVerdicts.map((v) => {
              const { entry, spec } = v;
              const feeLine = isZh ? v.feeConsequenceZh : isFr ? v.feeConsequenceFr : v.feeConsequenceEn;
              const caveatLine = isZh ? v.caveatZh : isFr ? v.caveatFr : v.caveatEn;
              const verifiedDate = isZh ? entry.lastVerifiedZh : isFr ? entry.lastVerifiedFr : entry.lastVerifiedEn;

              const badgeClass =
                v.verdict === 'FITS'
                  ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700'
                  : v.verdict === 'FIT_WITH_CAVEAT'
                    ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700'
                    : v.verdict === 'OVER' || v.verdict === 'GATE_CHECK_RISK'
                      ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-200 border-orange-300 dark:border-orange-700'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600';

              const badgeLabel =
                v.verdict === 'FITS'
                  ? isZh
                    ? '符合'
                    : isFr
                      ? 'Compatible'
                      : 'Fits'
                  : v.verdict === 'FIT_WITH_CAVEAT'
                    ? isZh
                      ? '符合（有限制）'
                      : isFr
                        ? 'Avec réserve'
                        : 'Fits w/ caveat'
                    : v.verdict === 'GATE_CHECK_RISK'
                      ? isZh
                        ? '登机口托运/收费风险'
                        : isFr
                          ? 'Risque mise en soute'
                          : 'Gate-check risk'
                      : v.verdict === 'OVER'
                        ? isZh
                          ? '超标'
                          : isFr
                            ? 'Hors limite'
                            : 'Over limit'
                        : v.verdict === 'ARCHIVED'
                          ? isZh
                            ? '已归档'
                            : isFr
                              ? 'Archivée'
                              : 'Archived'
                          : isZh
                            ? '未核查尺寸'
                            : isFr
                              ? 'Non vérifié'
                              : 'Not audited';

              const Icon =
                v.verdict === 'FITS'
                  ? CheckCircle2
                  : v.verdict === 'FIT_WITH_CAVEAT'
                    ? AlertTriangle
                    : v.verdict === 'OVER' || v.verdict === 'GATE_CHECK_RISK'
                      ? XCircle
                      : Info;

              const dimText =
                spec.dimensionMode === 'BOX_LXWXH' && spec.dimsCm && spec.dimsIn
                  ? dimensionUnit === 'CM'
                    ? `${spec.dimsCm.join(' × ')} cm`
                    : `${spec.dimsIn.join(' × ')} in`
                  : spec.dimensionMode === 'LINEAR_SUM' && spec.linearMaxCm && spec.linearMaxIn
                    ? dimensionUnit === 'CM'
                      ? `≤ ${spec.linearMaxCm} cm total`
                      : `≤ ${spec.linearMaxIn} linear in`
                    : isZh
                      ? '无已核查尺寸'
                      : isFr
                        ? 'Dimensions non vérifiées'
                        : 'Dimensions not audited';

              const wtText =
                spec.weightCapKg !== null && spec.weightCapLb !== null
                  ? weightUnit === 'KG'
                    ? `${spec.weightCapKg} kg`
                    : `${spec.weightCapLb} lb`
                  : isZh
                    ? '无单独数字限重'
                    : isFr
                      ? 'Pas de plafond chiffré'
                      : 'No numeric cap';

              return (
                <article
                  key={entry.id}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-shadow hover:shadow-sm ${
                    entry.isArchived
                      ? 'bg-slate-50 dark:bg-slate-900/60 border-slate-300 dark:border-slate-700 opacity-90'
                      : v.verdict === 'FITS'
                        ? 'bg-white dark:bg-slate-900 border-blue-200 dark:border-blue-800/80'
                        : v.verdict === 'FIT_WITH_CAVEAT'
                          ? 'bg-white dark:bg-slate-900 border-amber-200 dark:border-amber-800/80'
                          : v.verdict === 'OVER' || v.verdict === 'GATE_CHECK_RISK'
                            ? 'bg-white dark:bg-slate-900 border-orange-200 dark:border-orange-800/80'
                            : 'bg-slate-50/70 dark:bg-slate-900/70 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                          {entry.flag} {entry.name}
                        </h3>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                          {regionLabel(entry.region)} · {getAllianceLabel(entry.alliance, lang)}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border shrink-0 ${badgeClass}`}
                      >
                        <Icon className="w-3 h-3 shrink-0" />
                        <span>{badgeLabel}</span>
                      </span>
                    </div>

                    {/* Limits */}
                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/70 rounded-lg px-2.5 py-2 border border-slate-100 dark:border-slate-700">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                          {isZh ? '尺寸上限' : isFr ? 'Dimensions' : 'Size limit'}
                        </div>
                        <div className="font-bold text-slate-800 dark:text-slate-100 truncate">{dimText}</div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                          {isZh ? '重量上限' : isFr ? 'Poids max' : 'Weight limit'}
                        </div>
                        <div className="font-bold text-slate-800 dark:text-slate-100 truncate">{wtText}</div>
                      </div>
                    </div>

                    {/* Over-by / Under-by readout */}
                    {!entry.isArchived && (v.dimOverByCm !== null || v.weightOverByKg !== null) && (
                      <div className="text-xs font-bold text-orange-700 dark:text-orange-300 space-y-0.5">
                        {v.dimOverByCm !== null && (
                          <div>
                            {isZh
                              ? `尺寸超出 ${dimensionUnit === 'CM' ? `${v.dimOverByCm} cm (${v.dimExceedDetailCm})` : `${v.dimOverByIn} in (${v.dimExceedDetailIn})`}`
                              : isFr
                                ? `Dépassement taille : ${dimensionUnit === 'CM' ? `${v.dimOverByCm} cm (${v.dimExceedDetailCm})` : `${v.dimOverByIn} po (${v.dimExceedDetailIn})`}`
                                : `Over by ${dimensionUnit === 'CM' ? `${v.dimOverByCm} cm (${v.dimExceedDetailCm})` : `${v.dimOverByIn} in (${v.dimExceedDetailIn})`}`}
                          </div>
                        )}
                        {v.weightOverByKg !== null && (
                          <div>
                            {isZh
                              ? `重量超出 ${weightUnit === 'KG' ? `${v.weightOverByKg} kg` : `${v.weightOverByLb} lb`}`
                              : isFr
                                ? `Dépassement poids : ${weightUnit === 'KG' ? `${v.weightOverByKg} kg` : `${v.weightOverByLb} lb`}`
                                : `Over weight by ${weightUnit === 'KG' ? `${v.weightOverByKg} kg` : `${v.weightOverByLb} lb`}`}
                          </div>
                        )}
                      </div>
                    )}

                    {!entry.isArchived &&
                      v.verdict === 'FITS' &&
                      v.dimUnderByCm !== null &&
                      spec.dimensionMode !== 'NONE' && (
                        <div className="text-xs text-blue-700 dark:text-blue-300 font-semibold">
                          {isZh
                            ? `尺寸余量约 ${dimensionUnit === 'CM' ? `${v.dimUnderByCm} cm` : `${v.dimUnderByIn} in`}`
                            : isFr
                              ? `Marge dimension : ${dimensionUnit === 'CM' ? `${v.dimUnderByCm} cm` : `${v.dimUnderByIn} po`}`
                              : `Fits with ${dimensionUnit === 'CM' ? `${v.dimUnderByCm} cm` : `${v.dimUnderByIn} in`} margin`}
                        </div>
                      )}

                    {caveatLine && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">{caveatLine}</p>
                    )}

                    {/* Audited fee consequence */}
                    {!entry.isArchived && (
                      <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        {feeLine ? (
                          <span className="text-orange-700 dark:text-orange-300">{feeLine}</span>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-400">
                            {isZh
                              ? '费用因票价而异 — 请查看指南'
                              : isFr
                                ? 'Frais variables selon le tarif — voir le guide'
                                : 'Fee varies by fare — see guide'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Guide + Official source transparency */}
                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={lPath(entry.canonicalPath)}
                        className="font-bold text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-200 underline"
                      >
                        {isZh ? '查看航司指南 →' : isFr ? 'Guide complet →' : 'Airline guide →'}
                      </a>
                      <a
                        href={lPath(entry.calculatorPath)}
                        className="font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-purple-300 underline"
                      >
                        {isZh ? '费用计算器' : isFr ? 'Calculateur' : 'Fee calculator'}
                      </a>
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 leading-snug break-words">
                      {entry.officialBaggagePageUrl ? (
                        <a
                          href={entry.officialBaggagePageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-700 dark:text-purple-300 hover:underline font-medium"
                        >
                          {isZh
                            ? `来源：${entry.name} 官方行李政策 ↗`
                            : isFr
                              ? `Source : politique bagages officielle ${entry.name} ↗`
                              : `Source: ${entry.name} official baggage policy ↗`}
                        </a>
                      ) : null}
                      {verifiedDate && (
                        <span>
                          {entry.officialBaggagePageUrl ? ' · ' : ''}
                          {isZh
                            ? `已核查 ${verifiedDate}`
                            : isFr
                              ? `Vérifié le ${verifiedDate}`
                              : `Verified ${verifiedDate}`}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Conversion callout */}
        <section className="rounded-2xl bg-purple-700 dark:bg-purple-800 text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-200">
              <Sparkles className="w-4 h-4" />
              <span>{isZh ? '保存您的行李，告别每次重新测量' : isFr ? 'Enregistrez vos sacs une seule fois' : 'Save your bags once, pack every trip'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {isZh
                ? '免费账户云同步行李尺寸与空箱皮重，自动匹配每趟航班'
                : isFr
                  ? 'Synchronisez vos dimensions et tares sur tous vos appareils'
                  : 'Save this bag to prefill trips and track packed weight'}
            </h2>
            <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">{trialTerms}</p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSaveBag}
              className="h-11 px-5 rounded-xl bg-white text-purple-800 hover:bg-purple-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Bookmark className="w-4 h-4" />
              <span>{user ? (isZh ? '保存此行李' : isFr ? 'Enregistrer ce sac' : 'Save this bag') : trialCta}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="h-11 px-4 rounded-xl bg-purple-900/60 hover:bg-purple-900 text-white border border-purple-400/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Copy className="w-4 h-4" />
              <span>{isZh ? '复制分享链接' : isFr ? 'Copier le lien' : 'Copy share link'}</span>
            </button>
          </div>
        </section>

        {/* Internal links */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
          <a
            href={lPath('/carry-on-checker/')}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-500 transition-colors space-y-1"
          >
            <div className="font-bold text-slate-900 dark:text-white">
              {isZh ? '单航司随身行李检查器 →' : isFr ? 'Vérificateur cabine par compagnie →' : 'Carry-On Size Checker →'}
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              {isZh ? '按特定航司和票价类型核对头顶随身箱' : isFr ? 'Vérifiez selon une compagnie et une famille tarifaire' : 'Deep-dive checks by airline and fare tier'}
            </p>
          </a>
          <a
            href={lPath('/personal-item-checker/')}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-500 transition-colors space-y-1"
          >
            <div className="font-bold text-slate-900 dark:text-white">
              {isZh ? '座椅下方个人物品检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Checker →'}
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              {isZh ? '对比 53 家已核查航司的座椅下方包尺寸' : isFr ? '53 transporteurs avec dimensions vérifiées' : '53 carriers with audited under-seat dimensions'}
            </p>
          </a>
          <a
            href={lPath('/packing-list-apps-compared/')}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-500 transition-colors space-y-1"
          >
            <div className="font-bold text-slate-900 dark:text-white">
              {isZh ? '打包清单应用对比 →' : isFr ? 'Comparatif applis bagages →' : 'Packing List Apps Compared →'}
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              {isZh ? '对比 GateReady 与独立行李检查工具及清单应用' : isFr ? 'GateReady face aux vérificateurs et applis de liste' : 'Compare GateReady against standalone checkers & apps'}
            </p>
          </a>
        </section>

        {/* FAQs */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {isZh ? '常见问题' : isFr ? 'Questions fréquentes' : 'Frequently Asked Questions'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{faq.question}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageLayout>
  );
};
