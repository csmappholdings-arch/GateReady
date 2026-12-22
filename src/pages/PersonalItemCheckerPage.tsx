import React, { useEffect, useMemo, useState } from 'react';
import { PageLayout } from './PageLayout';
import { trackEventOnce } from '../utils/analytics';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES
} from '../data/airlineGuidesData';
import { PERSONAL_ITEM_FAQS } from '../data/faqData';
import { PERSONAL_ITEM_FAQS_FR } from '../i18n/faqFr';
import { PERSONAL_ITEM_FAQS_ZH } from '../i18n/faqZh';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AUDITED_DIMENSION_AIRLINE_COUNT,
  NO_AUDITED_DIMENSIONS_EN,
  NO_AUDITED_DIMENSIONS_FR,
  NO_AUDITED_DIMENSIONS_ZH,
  PERSONAL_ITEM_SPECS,
  PERSONAL_ITEM_SPEC_BY_ID,
  UNVERIFIED_DIMENSION_AIRLINE_COUNT,
  checkPersonalBagFit,
  formatPersonalItemDims
} from '../utils/personalItemChecker';
import { getAirlineBaseRegion, getAirlineFareFamilies } from '../data/airlineFareFamilies';
import { ALL_CALCULATOR_REGIONS, BaggageRouteRegion, getRouteRegionLabel } from '../data/routeRegions';
import { localizeFareFamily } from '../i18n/airlinesFr';
import { buildAuditedMoneyCallout, resolveAirlineGuideFromParam } from '../utils/auditedFeeCallout';
import { ResultConversionCallout } from '../components/ResultConversionCallout';
import {
  AlertCircle,
  ArrowRight,
  Backpack,
  CheckCircle2,
  HelpCircle,
  Search,
  XCircle
} from 'lucide-react';

const QUICK_ANSWER_IDS = [
  'flair',
  'westjet',
  'airtransat',
  'suncountry',
  'porter',
  'aircanada'
];

const PERSONAL_CHECKER_UNIT_KEY = 'gateready_personal_checker_unit_v1';
const PERSONAL_CHECKER_STATE_KEY = 'gateready_personal_checker_state_v1';

interface StoredPersonalCheckerState {
  unit?: 'IN' | 'CM';
  unitExplicit?: boolean;
  lengthInput?: string;
  widthInput?: string;
  heightInput?: string;
  selectedAirlineId?: string;
  selectedFareFamilyId?: string;
  selectedRouteRegion?: BaggageRouteRegion;
  regionManuallySelected?: boolean;
}

function readStoredPersonalCheckerState(): StoredPersonalCheckerState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PERSONAL_CHECKER_STATE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredPersonalCheckerState;
  } catch {
    return {};
  }
}

function getSavedGlobalDimUnit(): 'IN' | 'CM' | null {
  if (typeof window === 'undefined') return null;
  try {
    const savedWeight = localStorage.getItem('gateready_weight_unit');
    if (savedWeight === 'KG') return 'CM';
    if (savedWeight === 'LBS') return 'IN';
    const rawPrefs = localStorage.getItem('gateready_user_preferences');
    if (rawPrefs) {
      const parsed = JSON.parse(rawPrefs);
      if (parsed?.weightUnit === 'KG') return 'CM';
      if (parsed?.weightUnit === 'LBS') return 'IN';
    }
  } catch {}
  return null;
}

function getInitialPersonalCheckerUnit(isZh: boolean, stored?: StoredPersonalCheckerState): 'IN' | 'CM' {
  if (typeof window !== 'undefined') {
    try {
      const savedChecker = localStorage.getItem(PERSONAL_CHECKER_UNIT_KEY);
      if (savedChecker === 'CM' || savedChecker === 'IN') return savedChecker;
      if (stored?.unitExplicit && (stored.unit === 'CM' || stored.unit === 'IN')) {
        return stored.unit;
      }
      const globalUnit = getSavedGlobalDimUnit();
      if (globalUnit) return globalUnit;
      if (stored?.unit === 'CM' || stored?.unit === 'IN') {
        return stored.unit;
      }
    } catch {}
  }
  return isZh ? 'CM' : 'IN';
}

export const PersonalItemCheckerPage: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  useEffect(() => {
    trackEventOnce(
      'free_tool_opened',
      { tool: 'personal_item_checker', lang },
      'free_tool_opened:personal_item_checker'
    );
  }, [lang]);
  const initialStored = useMemo(() => readStoredPersonalCheckerState(), []);
  const urlParamsInit = useMemo(() => {
    if (typeof window === 'undefined') {
      return { airlineId: undefined as string | undefined, region: undefined as BaggageRouteRegion | undefined };
    }
    const params = new URLSearchParams(window.location.search);
    const q = params.get('airline');
    const matchedGuide = q ? resolveAirlineGuideFromParam(q) : undefined;
    const validAirlineId =
      matchedGuide && PERSONAL_ITEM_SPEC_BY_ID[matchedGuide.id] ? matchedGuide.id : undefined;
    const rawRegion = params.get('region') as BaggageRouteRegion | null;
    const validRegion = rawRegion && ALL_CALCULATOR_REGIONS.includes(rawRegion) ? rawRegion : undefined;
    return { airlineId: validAirlineId, region: validRegion };
  }, []);

  const initialUnit = useMemo(() => getInitialPersonalCheckerUnit(isZh, initialStored), [isZh, initialStored]);
  const [unit, setUnit] = useState<'IN' | 'CM'>(initialUnit);
  const [unitExplicit, setUnitExplicit] = useState<boolean>(() => Boolean(initialStored.unitExplicit));
  const [lengthInput, setLengthInput] = useState<string>(() => {
    if (initialStored.lengthInput) return initialStored.lengthInput;
    return initialUnit === 'CM' ? '43' : '17';
  });
  const [widthInput, setWidthInput] = useState<string>(() => {
    if (initialStored.widthInput) return initialStored.widthInput;
    return initialUnit === 'CM' ? '33' : '13';
  });
  const [heightInput, setHeightInput] = useState<string>(() => {
    if (initialStored.heightInput) return initialStored.heightInput;
    return initialUnit === 'CM' ? '15' : '6';
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');

  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  const [selectedAirlineId, setSelectedAirlineId] = useState<string>(() => {
    if (urlParamsInit.airlineId) return urlParamsInit.airlineId;
    if (typeof initialStored.selectedAirlineId === 'string') {
      if (initialStored.selectedAirlineId === '' || PERSONAL_ITEM_SPEC_BY_ID[initialStored.selectedAirlineId]) {
        return initialStored.selectedAirlineId;
      }
    }
    return 'westjet';
  });

  const [selectedRouteRegion, setSelectedRouteRegion] = useState<BaggageRouteRegion>(() => {
    if (urlParamsInit.region) return urlParamsInit.region;
    if (urlParamsInit.airlineId) return getAirlineBaseRegion(urlParamsInit.airlineId);
    if (initialStored.selectedRouteRegion && ALL_CALCULATOR_REGIONS.includes(initialStored.selectedRouteRegion)) {
      return initialStored.selectedRouteRegion;
    }
    const baseAirline =
      typeof initialStored.selectedAirlineId === 'string' && initialStored.selectedAirlineId
        ? initialStored.selectedAirlineId
        : 'westjet';
    return getAirlineBaseRegion(baseAirline);
  });
  const [regionManuallySelected, setRegionManuallySelected] = useState<boolean>(
    () => Boolean(urlParamsInit.region || initialStored.regionManuallySelected)
  );
  const [selectedFareFamilyId, setSelectedFareFamilyId] = useState<string>(() =>
    urlParamsInit.airlineId ? '' : initialStored.selectedFareFamilyId || ''
  );

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!hasInteracted && !initialStored.selectedAirlineId && !initialStored.lengthInput && !urlParamsInit.airlineId) {
      return;
    }
    try {
      const payload: StoredPersonalCheckerState = {
        unit,
        unitExplicit,
        lengthInput,
        widthInput,
        heightInput,
        selectedAirlineId,
        selectedFareFamilyId,
        selectedRouteRegion,
        regionManuallySelected
      };
      localStorage.setItem(PERSONAL_CHECKER_STATE_KEY, JSON.stringify(payload));
    } catch {}
  }, [
    hasInteracted,
    initialStored.selectedAirlineId,
    initialStored.lengthInput,
    urlParamsInit.airlineId,
    unit,
    unitExplicit,
    lengthInput,
    widthInput,
    heightInput,
    selectedAirlineId,
    selectedFareFamilyId,
    selectedRouteRegion,
    regionManuallySelected
  ]);

  const handleSelectAirline = (airlineId: string) => {
    setHasInteracted(true);
    setSelectedAirlineId(airlineId);
    setSelectedFareFamilyId('');
    if (!regionManuallySelected && airlineId) {
      setSelectedRouteRegion(getAirlineBaseRegion(airlineId));
    }
  };

  const selectedSpec = useMemo(() => {
    return selectedAirlineId ? PERSONAL_ITEM_SPEC_BY_ID[selectedAirlineId] : undefined;
  }, [selectedAirlineId]);

  const airlineFareFamilies = useMemo(() => {
    if (!selectedSpec || selectedSpec.isArchived) return [];
    return getAirlineFareFamilies(selectedSpec.id, selectedRouteRegion).map((fam) =>
      localizeFareFamily(fam, selectedSpec.id, lang)
    );
  }, [selectedSpec, selectedRouteRegion, lang]);

  React.useEffect(() => {
    if (airlineFareFamilies.length === 0) {
      if (selectedFareFamilyId !== '') setSelectedFareFamilyId('');
      return;
    }
    if (!selectedFareFamilyId || !airlineFareFamilies.some((f) => f.id === selectedFareFamilyId)) {
      const def = airlineFareFamilies.find((f) => f.isDefault) || airlineFareFamilies[0];
      setSelectedFareFamilyId(def ? def.id : '');
    }
  }, [airlineFareFamilies, selectedFareFamilyId]);

  const activeFareFamily = useMemo(() => {
    if (airlineFareFamilies.length === 0) return undefined;
    return (
      airlineFareFamilies.find((f) => f.id === selectedFareFamilyId) ||
      airlineFareFamilies.find((f) => f.isDefault) ||
      airlineFareFamilies[0]
    );
  }, [airlineFareFamilies, selectedFareFamilyId]);

  const handleUnitToggle = (next: 'IN' | 'CM') => {
    setHasInteracted(true);
    setUnitExplicit(true);
    if (next === unit) return;
    const l = parseFloat(lengthInput);
    const w = parseFloat(widthInput);
    const h = parseFloat(heightInput);
    if (next === 'CM') {
      if (Number.isFinite(l)) setLengthInput((l * 2.54).toFixed(1));
      if (Number.isFinite(w)) setWidthInput((w * 2.54).toFixed(1));
      if (Number.isFinite(h)) setHeightInput((h * 2.54).toFixed(1));
    } else {
      if (Number.isFinite(l)) setLengthInput((l / 2.54).toFixed(1));
      if (Number.isFinite(w)) setWidthInput((w / 2.54).toFixed(1));
      if (Number.isFinite(h)) setHeightInput((h / 2.54).toFixed(1));
    }
    setUnit(next);
    try {
      localStorage.setItem(PERSONAL_CHECKER_UNIT_KEY, next);
    } catch {}
  };

  const quickAnswerSpecs = useMemo(() => {
    const byId = new Map(PERSONAL_ITEM_SPECS.map((s) => [s.id, s]));
    return QUICK_ANSWER_IDS.map((id) => byId.get(id)).filter((s): s is NonNullable<typeof s> => Boolean(s));
  }, []);

  const parsedL = parseFloat(lengthInput);
  const parsedW = parseFloat(widthInput);
  const parsedH = parseFloat(heightInput);
  const hasValidDimsResult =
    Number.isFinite(parsedL) && parsedL > 0 && Number.isFinite(parsedW) && parsedW > 0 && Number.isFinite(parsedH) && parsedH > 0;

  const selectedFit = useMemo(() => {
    if (!selectedSpec || !hasValidDimsResult) return null;
    return checkPersonalBagFit(selectedSpec, parsedL, parsedW, parsedH, unit);
  }, [selectedSpec, hasValidDimsResult, parsedL, parsedW, parsedH, unit]);

  const moneyCallout = useMemo(() => {
    if (!hasValidDimsResult || !selectedSpec || !selectedFit) return null;
    return buildAuditedMoneyCallout({
      airlineIdOrName: selectedSpec.id,
      fareFamilyId: activeFareFamily?.id,
      routeRegion: selectedRouteRegion,
      context: selectedFit.verdict === 'TOO_BIG' ? 'personal-item-oversize' : 'personal-item-fits',
      lang,
      personalItemHasDims: selectedSpec.hasDimensions
    });
  }, [hasValidDimsResult, selectedSpec, selectedFit, activeFareFamily, selectedRouteRegion, lang]);

  const evaluatedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PERSONAL_ITEM_SPECS.filter((spec) => {
      const matchesRegion = regionFilter === 'ALL' || spec.region === regionFilter;
      const matchesSearch = !q || spec.name.toLowerCase().includes(q) || spec.slug.includes(q);
      return matchesRegion && matchesSearch;
    }).map((spec) => ({
      spec,
      fit: checkPersonalBagFit(spec, parsedL, parsedW, parsedH, unit)
    }));
  }, [searchQuery, regionFilter, parsedL, parsedW, parsedH, unit]);

  const counts = useMemo(() => {
    let fits = 0;
    let over = 0;
    for (const spec of PERSONAL_ITEM_SPECS) {
      const res = checkPersonalBagFit(spec, parsedL, parsedW, parsedH, unit);
      if (res.verdict === 'FITS') fits++;
      else if (res.verdict === 'TOO_BIG') over++;
    }
    return { fits, over };
  }, [parsedL, parsedW, parsedH, unit]);

  const faqs = isZh ? PERSONAL_ITEM_FAQS_ZH : isFr ? PERSONAL_ITEM_FAQS_FR : PERSONAL_ITEM_FAQS;

  const resultPromptEn =
    selectedSpec && selectedFit?.verdict === 'TOO_BIG'
      ? `Your bag exceeds ${selectedSpec.name}’s underseat sizer by ${selectedFit.overBy} ${unit === 'IN' ? 'in' : 'cm'} — save your bag dimensions and fare rules to a trip checklist.`
      : selectedSpec && selectedFit?.verdict === 'FITS'
        ? `Your bag fits ${selectedSpec.name}’s free underseat box — save it to a trip checklist with software weight meters & TSA liquid checks.`
        : `Your bag fits ${counts.fits} of ${AUDITED_DIMENSION_AIRLINE_COUNT} airlines with published underseat boxes — save these limits to a trip checklist.`;

  const resultPromptFr =
    selectedSpec && selectedFit?.verdict === 'TOO_BIG'
      ? `Votre sac dépasse le gabarit sous le siège de ${selectedSpec.name} de ${selectedFit.overBy} ${unit === 'IN' ? 'po' : 'cm'} — enregistrez ce sac dans un voyage avant de réserver.`
      : selectedSpec && selectedFit?.verdict === 'FITS'
        ? `Votre sac respecte le gabarit gratuit sous le siège de ${selectedSpec.name} — enregistrez-le dans une liste de voyage avec jauges de poids et règles TSA.`
        : `Votre sac convient à ${counts.fits} compagnies sur ${AUDITED_DIMENSION_AIRLINE_COUNT} avec gabarit publié — enregistrez ces limites dans un voyage.`;

  const resultPromptZh =
    selectedSpec && selectedFit?.verdict === 'TOO_BIG'
      ? `您的随身包比 ${selectedSpec.name} 座椅下方测量框多出 ${selectedFit.overBy} ${unit === 'IN' ? 'in' : 'cm'} — 请在订票前将包袋尺寸与票价规则存入行程清单。`
      : selectedSpec && selectedFit?.verdict === 'FITS'
        ? `您的随身包符合 ${selectedSpec.name} 免费座椅下方尺寸限制 — 欢迎将其保存至带有重量仪表盘与 TSA 液体核验的行程清单。`
        : `您的随身包符合已公布座椅下方限度的 ${AUDITED_DIMENSION_AIRLINE_COUNT} 家航司中的 ${counts.fits} 家 — 将这些限额保存至行程清单。`;

  const fareParam = activeFareFamily?.id ? `&fare=${encodeURIComponent(activeFareFamily.id)}` : '';
  const saveTripHref = lPath(
    selectedSpec
      ? `/?action=new_trip&mode=PLANE&carrier=${encodeURIComponent(selectedSpec.name)}${fareParam}`
      : '/?action=new_trip&mode=PLANE'
  );
  const saveConfig = useMemo(() => {
    const dimLabel = `${lengthInput}×${widthInput}×${heightInput} ${unit === 'CM' ? 'cm' : 'in'}`;
    const bagType = selectedFit?.verdict === 'TOO_BIG' && activeFareFamily?.carryOnAllowed ? 'CARRY_ON' : 'PERSONAL';
    return {
      airlineName: selectedSpec?.name,
      fareFamilyId: activeFareFamily?.id,
      bags: [
        {
          type: bagType as 'PERSONAL' | 'CARRY_ON',
          label: isZh
            ? `${bagType === 'CARRY_ON' ? '随身登机箱' : '个人随身包'} (${dimLabel})`
            : isFr
              ? `${bagType === 'CARRY_ON' ? 'Valise de cabine' : 'Article personnel'} (${dimLabel})`
              : `${bagType === 'CARRY_ON' ? 'Carry-On' : 'Personal Item'} (${dimLabel})`,
          material: (bagType === 'CARRY_ON' ? 'HARD_SHELL' : 'FABRIC') as 'HARD_SHELL' | 'FABRIC'
        }
      ]
    };
  }, [selectedSpec?.name, activeFareFamily?.id, activeFareFamily?.carryOnAllowed, selectedFit?.verdict, lengthInput, widthInput, heightInput, unit, isZh, isFr]);

  return (
    <PageLayout pathname="/personal-item-checker/">
      {/* Top Quick-Answer Block */}
      <section className="p-5 sm:p-6 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-4">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
          <Backpack className="w-4 h-4 text-purple-600" />
          <span>
            {isZh
              ? '直达答案 — 热门航司免费个人物品（座椅下方）尺寸上限'
              : isFr
                ? 'Réponse directe — Tailles d’article personnel populaires (sous le siège)'
                : 'Direct Answer — Popular Airline Personal-Item Size Limits (Underseat)'}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          {isZh ? (
            <>
              在北美绝大多数票价（包括 Basic 和 UltraBasic）中，座椅下方个人物品仍可免费携带，但各航司登机口测量框规格差异明显。本检查器共收录 <strong>{TOTAL_AIRLINE_POLICY_ENTRIES} 条航司政策条目</strong>（{ACTIVE_AIRLINE_COUNT} 家现役 + {ARCHIVED_AIRLINE_COUNT} 份历史归档）：其中 <strong>{AUDITED_DIMENSION_AIRLINE_COUNT} 家航司</strong>公布了经核查的 长 × 宽 × 高 盒框尺寸，另有 <strong>{UNVERIFIED_DIMENSION_AIRLINE_COUNT} 家航司</strong>未公布固定数字盒框上限（我们如实注明，绝不杜撰数字）。
            </>
          ) : isFr ? (
            <>
              Sur la plupart des billets canadiens et américains (y compris Basic et UltraBasic), l’article personnel sous le siège reste gratuit, mais chaque transporteur applique son propre gabarit. Nos tables couvrent les <strong>{TOTAL_AIRLINE_POLICY_ENTRIES} fiches aériennes</strong> ({ACTIVE_AIRLINE_COUNT} actives + {ARCHIVED_AIRLINE_COUNT} archivée) : <strong>{AUDITED_DIMENSION_AIRLINE_COUNT} compagnies</strong> publient des dimensions L × l × H vérifiées et <strong>{UNVERIFIED_DIMENSION_AIRLINE_COUNT} compagnies</strong> ne publient pas de boîte dimensionnelle uniforme (nous l’indiquons honnêtement sans jamais inventer de chiffres).
            </>
          ) : (
            <>
              Underseat personal items stay free on nearly every Basic and UltraBasic ticket, but gate sizers vary sharply by airline. This checker covers all <strong>{TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries</strong> ({ACTIVE_AIRLINE_COUNT} active + {ARCHIVED_AIRLINE_COUNT} archived): <strong>{AUDITED_DIMENSION_AIRLINE_COUNT} airlines</strong> publish audited L × W × H boxes and <strong>{UNVERIFIED_DIMENSION_AIRLINE_COUNT} airlines</strong> omit numeric box dimensions (stated plainly rather than invented).
            </>
          )}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {quickAnswerSpecs.map((spec) => (
            <div
              key={spec.id}
              className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-purple-200/80 dark:border-slate-700 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <a href={lPath(spec.canonicalPath)} className="font-black text-slate-900 dark:text-white hover:text-purple-700 underline">
                  {spec.flag} {spec.name}
                </a>
              </div>
              <div className="font-bold text-purple-700 dark:text-purple-300">
                {formatPersonalItemDims(spec, unit, lang)}{' '}
                <span className="font-normal text-slate-500">
                  ({formatPersonalItemDims(spec, unit === 'IN' ? 'CM' : 'IN', lang)})
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                {isZh ? spec.weightLabelZh : isFr ? spec.weightLabelFr : spec.weightLabelEn}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive L x W x H Checker */}
      <section className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
              {isZh
                ? `输入行李包尺寸比对（${ACTIVE_AIRLINE_COUNT} 家现役航司 + ${ARCHIVED_AIRLINE_COUNT} 份归档）`
                : isFr
                  ? `Testez les dimensions de votre sac (${ACTIVE_AIRLINE_COUNT} compagnies actives + ${ARCHIVED_AIRLINE_COUNT} archivée)`
                  : `Check Your Bag Dimensions (${ACTIVE_AIRLINE_COUNT} Active Airlines + ${ARCHIVED_AIRLINE_COUNT} Archived)`}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isZh
                ? '填写长 × 宽 × 高（包含提手、滑轮及外凸口袋）。支持自动旋转方向贴合判断。'
                : isFr
                  ? 'Entrez Longueur × Largeur × Hauteur (roulettes et poignées incluses). La comparaison tient compte de l’orientation.'
                  : 'Enter Length × Width × Height (including handles, wheels, and bulging pockets). Rotation-aware fit check.'}
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={() => handleUnitToggle('IN')}
              className={`px-3 py-1 rounded-lg cursor-pointer ${unit === 'IN' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
            >
              {isZh ? '英寸 (in)' : isFr ? 'Pouces (po)' : 'Inches (in)'}
            </button>
            <button
              type="button"
              onClick={() => handleUnitToggle('CM')}
              className={`px-3 py-1 rounded-lg cursor-pointer ${unit === 'CM' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
            >
              {isZh ? '厘米 (cm)' : isFr ? 'Centimètres (cm)' : 'Centimeters (cm)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="pi-length" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {isZh
                ? `长度 (${unit === 'IN' ? 'in' : 'cm'})`
                : isFr
                  ? `Longueur (${unit === 'IN' ? 'po' : 'cm'})`
                  : `Length (${unit === 'IN' ? 'in' : 'cm'})`}
            </label>
            <input
              id="pi-length"
              type="number"
              min="1"
              step="0.5"
              value={lengthInput}
              onChange={(e) => {
                setHasInteracted(true);
                setLengthInput(e.target.value);
              }}
              className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            />
          </div>
          <div>
            <label htmlFor="pi-width" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {isZh
                ? `宽度 (${unit === 'IN' ? 'in' : 'cm'})`
                : isFr
                  ? `Largeur (${unit === 'IN' ? 'po' : 'cm'})`
                  : `Width (${unit === 'IN' ? 'in' : 'cm'})`}
            </label>
            <input
              id="pi-width"
              type="number"
              min="1"
              step="0.5"
              value={widthInput}
              onChange={(e) => {
                setHasInteracted(true);
                setWidthInput(e.target.value);
              }}
              className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            />
          </div>
          <div>
            <label htmlFor="pi-height" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {isZh
                ? `厚度 / 高度 (${unit === 'IN' ? 'in' : 'cm'})`
                : isFr
                  ? `Hauteur / Épaisseur (${unit === 'IN' ? 'po' : 'cm'})`
                  : `Depth / Height (${unit === 'IN' ? 'in' : 'cm'})`}
            </label>
            <input
              id="pi-height"
              type="number"
              min="1"
              step="0.5"
              value={heightInput}
              onChange={(e) => {
                setHasInteracted(true);
                setHeightInput(e.target.value);
              }}
              className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            />
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-300 shrink-0" />
            <span>
              {isZh
                ? `符合尺寸：${counts.fits} / ${AUDITED_DIMENSION_AIRLINE_COUNT} 家已公布标准框航司`
                : isFr
                  ? `Conforme : ${counts.fits} sur ${AUDITED_DIMENSION_AIRLINE_COUNT} avec gabarit publié`
                  : `Fits: ${counts.fits} of ${AUDITED_DIMENSION_AIRLINE_COUNT} carriers with published box sizes`}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-orange-900 dark:text-orange-200 font-bold flex items-center gap-2">
            <XCircle className="w-4 h-4 text-orange-700 dark:text-orange-300 shrink-0" />
            <span>
              {isZh
                ? `超出限额：${counts.over} 家航司`
                : isFr
                  ? `Dépasse le gabarit : ${counts.over} compagnies`
                  : `Doesn’t fit: ${counts.over} carriers`}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {isZh
                ? `${UNVERIFIED_DIMENSION_AIRLINE_COUNT} 家未公布长宽高具体数据`
                : isFr
                  ? `${UNVERIFIED_DIMENSION_AIRLINE_COUNT} sans dimensions L × l × H publiées`
                  : `${UNVERIFIED_DIMENSION_AIRLINE_COUNT} airlines without audited box dims`}
            </span>
          </div>
        </div>

        {/* Airline / Fare / Region Selector for Audited Fee Context */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="min-w-0">
            <label
              htmlFor="personal-item-airline-select"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
            >
              {isZh ? '选择航空公司（查看费用影响）' : isFr ? 'Compagnie (impact tarifaire)' : 'Airline (for fee impact)'}
            </label>
            <select
              id="personal-item-airline-select"
              value={selectedAirlineId}
              onChange={(e) => handleSelectAirline(e.target.value)}
              className="w-full min-w-0 h-10 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            >
              <option value="">
                {isZh ? '不选航司（仅做通用尺寸比对）' : isFr ? 'Aucune (aperçu général seulement)' : 'None (general box check only)'}
              </option>
              {[...PERSONAL_ITEM_SPECS]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.name}
                    {spec.isArchived
                      ? (isZh ? ' — 已归档' : isFr ? ' — Archivée' : ' — Archived')
                      : !spec.hasDimensions
                        ? (isZh ? ' — 未公布数值尺寸' : isFr ? ' — Sans boîte publiée' : ' — Unverified box')
                        : ''}
                  </option>
                ))}
            </select>
          </div>
          <div className="min-w-0">
            <label
              htmlFor="personal-item-fare-select"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
            >
              {isZh ? '票价等级 / 舱位组合' : isFr ? 'Famille tarifaire' : 'Fare Tier'}
            </label>
            <select
              id="personal-item-fare-select"
              disabled={airlineFareFamilies.length === 0}
              value={selectedFareFamilyId}
              onChange={(e) => {
                setHasInteracted(true);
                setSelectedFareFamilyId(e.target.value);
              }}
              className="w-full min-w-0 h-10 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold disabled:opacity-50"
            >
              {airlineFareFamilies.length === 0 ? (
                <option value="">{isZh ? '不适用' : isFr ? 'Non applicable' : 'N/A'}</option>
              ) : (
                airlineFareFamilies.map((fam) => (
                  <option key={fam.id} value={fam.id}>
                    {fam.name}
                  </option>
                ))
              )}
            </select>
          </div>
          <div className="min-w-0">
            <label
              htmlFor="personal-item-region-select"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
            >
              {isZh ? '航线区域' : isFr ? 'Région de l’itinéraire' : 'Route Region'}
            </label>
            <select
              id="personal-item-region-select"
              disabled={!selectedSpec || selectedSpec.isArchived}
              value={selectedRouteRegion}
              onChange={(e) => {
                setHasInteracted(true);
                setSelectedRouteRegion(e.target.value as BaggageRouteRegion);
                setRegionManuallySelected(true);
              }}
              className="w-full min-w-0 h-10 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold disabled:opacity-50"
            >
              {ALL_CALCULATOR_REGIONS.map((reg) => (
                <option key={reg} value={reg}>
                  {getRouteRegionLabel(reg, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ResultConversionCallout
          hasResult={hasValidDimsResult}
          hasUserInteracted={hasInteracted}
          moneyCallout={moneyCallout}
          resultPromptEn={resultPromptEn}
          resultPromptFr={resultPromptFr}
          resultPromptZh={resultPromptZh}
          saveTripHref={saveTripHref}
        />
      </section>

      {/* Search + Region Filter + 56-Airline Table */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            {isZh
              ? `个人物品尺寸完整对照表（${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 份归档）`
              : isFr
                ? `Tableau complet des dimensions d’article personnel (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)`
                : `Complete Personal-Item Size Table (${ACTIVE_AIRLINE_COUNT} Active Airlines + ${ARCHIVED_AIRLINE_COUNT} Archived)`}
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={isZh ? '按航司名称筛选...' : isFr ? 'Filtrer par compagnie...' : 'Filter by airline...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-8 pr-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {(['ALL', 'Canada', 'USA', 'Europe', 'Asia', 'Latin America', 'Africa'] as const).map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegionFilter(reg)}
              className={`px-3 py-1 rounded-xl font-bold cursor-pointer border ${
                regionFilter === reg
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {reg === 'ALL'
                ? isZh
                  ? `全部（${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT}）`
                  : isFr
                    ? `Toutes (${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT})`
                    : `All (${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT})`
                : isZh
                  ? reg === 'Canada'
                    ? '加拿大'
                    : reg === 'USA'
                      ? '美国'
                      : reg === 'Europe'
                        ? '欧洲'
                        : reg === 'Asia'
                          ? '亚洲与中东'
                          : reg === 'Latin America'
                            ? '拉丁美洲'
                            : '非洲'
                  : reg === 'USA' && isFr
                    ? 'États-Unis'
                    : reg === 'Asia'
                      ? isFr
                        ? 'Asie et Moyen-Orient'
                        : 'Asia & Middle East'
                      : reg === 'Latin America' && isFr
                        ? 'Amérique latine'
                        : reg === 'Africa' && isFr
                          ? 'Afrique'
                          : reg}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">{isZh ? '航空公司' : isFr ? 'Compagnie aérienne' : 'Airline'}</th>
                <th className="py-3 px-4">{isZh ? '个人物品尺寸上限（in / cm）' : isFr ? 'Article personnel max (po / cm)' : 'Max Personal-Item Size'}</th>
                <th className="py-3 px-4">{isZh ? '限重规定' : isFr ? 'Limite de poids' : 'Weight Policy'}</th>
                <th className="py-3 px-4">{isZh ? '您的包尺寸判定' : isFr ? 'Votre sac' : 'Your Bag Check'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {evaluatedRows.map(({ spec, fit }) => (
                <tr key={spec.id}>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    <a href={lPath(spec.canonicalPath)} className="underline hover:text-purple-600">
                      {spec.flag} {spec.name}
                    </a>
                    {spec.isArchived && (
                      <span className="ml-1.5 inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                        {isZh ? '已归档' : isFr ? 'Archivée' : 'Archived'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {spec.hasDimensions ? (
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {formatPersonalItemDims(spec, 'IN', lang)}
                        </span>{' '}
                        <span className="text-slate-500">
                          ({formatPersonalItemDims(spec, 'CM', lang)})
                        </span>
                      </div>
                    ) : (
                      <span className="text-amber-800 dark:text-amber-300 text-[11px] font-medium">
                        {isZh ? NO_AUDITED_DIMENSIONS_ZH : isFr ? NO_AUDITED_DIMENSIONS_FR : NO_AUDITED_DIMENSIONS_EN}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-[11px] text-slate-600 dark:text-slate-400">
                    {isZh ? spec.weightLabelZh : isFr ? spec.weightLabelFr : spec.weightLabelEn}
                  </td>
                  <td className="py-3 px-4 font-bold whitespace-nowrap">
                    {fit.verdict === 'FITS' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-[11px]">
                        <CheckCircle2 className="w-3 h-3" />
                        {isZh ? '符合尺寸' : isFr ? 'Conforme' : 'Fits'}
                      </span>
                    )}
                    {fit.verdict === 'TOO_BIG' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-200 border border-orange-200 dark:border-orange-800 text-[11px]">
                        <XCircle className="w-3 h-3" />
                        {isZh
                          ? `超出 (+${fit.overBy} ${unit === 'IN' ? 'in' : 'cm'})`
                          : isFr
                            ? `Trop grand (+${fit.overBy} ${unit === 'IN' ? 'po' : 'cm'})`
                            : `Doesn't fit (+${fit.overBy} ${unit === 'IN' ? 'in' : 'cm'})`}
                      </span>
                    )}
                    {(fit.verdict === 'UNVERIFIED' || fit.verdict === 'INVALID') && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px]">
                        <AlertCircle className="w-3 h-3" />
                        {isZh ? '需核对航司原文' : isFr ? 'À vérifier' : 'Verify policy'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            {isZh
              ? '常见问题 — 个人物品尺寸与登机口量箱器'
              : isFr
                ? 'FAQ — Dimensions et limites des articles personnels'
                : 'Personal-Item Size & Gate Sizer FAQs'}
          </h2>
        </div>

        <div className="space-y-3 text-xs">
          {faqs.map((faq) => (
            <div key={faq.question} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
              <h3 className="font-bold text-slate-900 dark:text-white">{faq.question}</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cross Links */}
      <section className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3 text-xs font-bold text-purple-600 dark:text-purple-400">
          <a href={lPath('/carry-on-checker/')} className="hover:underline">
            {isZh ? '随身行李尺寸检查器 →' : isFr ? 'Vérificateur de gabarit cabine →' : 'Carry-On Size Checker →'}
          </a>
          <a href={lPath('/baggage-fee-calculator/')} className="hover:underline">
            {isZh ? '行李费用计算器 →' : isFr ? 'Calculateur de frais de bagages →' : 'Baggage Fee Calculator →'}
          </a>
          <a href={lPath('/airlines/flair-airlines-baggage/')} className="hover:underline">
            {isZh ? 'Flair Airlines 指南 →' : isFr ? 'Guide Flair Airlines →' : 'Flair Airlines Guide →'}
          </a>
          <a href={lPath('/airlines/westjet-baggage/')} className="hover:underline">
            {isZh ? 'WestJet 指南 →' : isFr ? 'Guide WestJet →' : 'WestJet Guide →'}
          </a>
          <a href={lPath('/airlines/')} className="hover:underline">
            {isZh ? `全部 ${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 份归档指南 →` : isFr ? `Guides (${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée) →` : `All Guides (${ACTIVE_AIRLINE_COUNT} Active + ${ARCHIVED_AIRLINE_COUNT} Archived) →`}
          </a>
          <a href={lPath('/packing-list-apps-compared/')} className="hover:underline">
            {isZh ? '打包清单应用对比 →' : isFr ? 'Comparatif des applis de bagages →' : 'Packing List Apps Compared →'}
          </a>
          <a href={lPath('/one-bag-every-airline/')} className="hover:underline">
            {isZh ? '一包测全球航司 →' : isFr ? 'Un sac, toutes les compagnies →' : 'One Bag, Every Airline →'}
          </a>
        </div>
        <a
          href={lPath('/?action=new_trip&mode=PLANE')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{isZh ? '免费规划我的行李' : isFr ? 'Planifier mon bagage gratuitement' : 'Plan My Bags Free'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </section>
    </PageLayout>
  );
};
