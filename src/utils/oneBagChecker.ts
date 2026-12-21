import { AIRLINE_GUIDES, AirlineGuideItem, isArchivedAirlineGuide, formatAirlineFee } from '../data/airlineGuidesData';
import { getAirlineFareFamilies } from '../data/airlineFareFamilies';
import { getAirlineAlliance, AirlineAllianceId } from '../data/airlineAlliances';
import {
  PERSONAL_ITEM_SPEC_BY_ID,
  NO_AUDITED_DIMENSIONS_EN,
  NO_AUDITED_DIMENSIONS_FR,
  NO_AUDITED_DIMENSIONS_ZH
} from './personalItemChecker';
import { getLocalizedAirlineGuide, formatAirlineFeeFr } from '../i18n/airlinesFr';
import { formatAirlineFeeZh } from '../i18n/airlinesZh';
import { AppLang } from '../i18n/config';

export type CheckerBagType = 'PERSONAL' | 'CARRY_ON' | 'CHECKED';
export type DimensionUnit = 'CM' | 'IN';
export type WeightUnit = 'KG' | 'LB';

export type OneBagVerdictKind =
  | 'FITS'
  | 'FIT_WITH_CAVEAT'
  | 'OVER'
  | 'GATE_CHECK_RISK'
  | 'NOT_AUDITED'
  | 'ARCHIVED';

export type DimensionMode = 'BOX_LXWXH' | 'LINEAR_SUM' | 'NONE';

export interface OneBagSpecForType {
  dimensionMode: DimensionMode;
  dimsCm: [number, number, number] | null; // sorted descending
  dimsIn: [number, number, number] | null; // sorted descending
  linearMaxCm: number | null;
  linearMaxIn: number | null;
  weightCapKg: number | null;
  weightCapLb: number | null;
  weightNoteEn: string;
  weightNoteFr: string;
  weightNoteZh: string;
  isCombinedCabinWeight: boolean;
  hasSeparateOverweightBand: boolean; // e.g., 51–70 lb checked overweight band
  rawLimitEn: string;
  rawLimitFr: string;
  rawLimitZh: string;
  /** Fee shown only when audited data exists on the carrier. Null -> show "fee varies by fare — see guide". */
  auditedFeeDisplayEn: string | null;
  auditedFeeDisplayFr: string | null;
  auditedFeeDisplayZh: string | null;
  auditedFeeSortValue: number | null; // numeric value in carrier's baseline currency for sorting
  /** Carry-on/checked overweight fee string when audited */
  overweightFeeDisplayEn: string | null;
  overweightFeeDisplayFr: string | null;
  overweightFeeDisplayZh: string | null;
  /** True when lowest fare tier excludes carry-on (e.g. Basic/UltraBasic/EcoFly/Starter) */
  carryOnExcludedOnBaseFare: boolean;
  /** True when lowest fare tier excludes checked bag */
  checkedExcludedOnBaseFare: boolean;
}

export interface OneBagAirlineEntry {
  id: string;
  name: string;
  flag: string;
  region: AirlineGuideItem['region'];
  alliance: AirlineAllianceId;
  slug: string;
  canonicalPath: string;
  calculatorPath: string;
  isArchived: boolean;
  officialBaggagePageUrl: string | null;
  officialHost: string | null;
  lastVerifiedEn: string;
  lastVerifiedFr: string;
  lastVerifiedZh: string;
  specs: Record<CheckerBagType, OneBagSpecForType>;
}

export interface OneBagInput {
  bagType: CheckerBagType;
  length: number; // in dimensionUnit
  width: number;  // in dimensionUnit
  height: number; // in dimensionUnit
  packedWeight: number; // in weightUnit (total packed weight)
  tareWeight: number;   // optional empty-bag tare weight in weightUnit (informational net-content readout)
  dimensionUnit: DimensionUnit;
  weightUnit: WeightUnit;
}

export interface OneBagVerdictResult {
  entry: OneBagAirlineEntry;
  spec: OneBagSpecForType;
  verdict: OneBagVerdictKind;
  fitsDimensions: boolean | null; // null if not audited or archived
  fitsWeight: boolean | null;     // null if no numeric cap or no weight entered or archived
  dimOverByCm: number | null;     // positive if over
  dimOverByIn: number | null;     // positive if over
  dimUnderByCm: number | null;    // positive (smallest margin) if fits
  dimUnderByIn: number | null;
  weightOverByKg: number | null;  // positive if over
  weightOverByLb: number | null;
  weightUnderByKg: number | null;
  weightUnderByLb: number | null;
  /** Which dimension exceeded most (for clear copy) */
  dimExceedDetailCm: string | null;
  dimExceedDetailIn: string | null;
  feeConsequenceEn: string | null;
  feeConsequenceFr: string | null;
  feeConsequenceZh: string | null;
  caveatEn: string | null;
  caveatFr: string | null;
  caveatZh: string | null;
  /** Sorting rank: lower = better fit */
  sortRank: number;
}

export interface BagPresetExample {
  id: string;
  bagType: CheckerBagType;
  labelEn: string;
  labelFr: string;
  labelZh: string;
  dimsCm: [number, number, number];
  defaultWeightKg: number;
  defaultTareKg: number;
}

export const ONE_BAG_UNIT_STORAGE_KEY = 'gateready_one_bag_units_v1';

export const BAG_PRESET_EXAMPLES: BagPresetExample[] = [
  {
    id: 'preset_personal_small',
    bagType: 'PERSONAL',
    labelEn: 'Example: Under-seat daypack (40 × 30 × 15 cm)',
    labelFr: 'Exemple : Sac de jour sous le siège (40 × 30 × 15 cm)',
    labelZh: '示例：座椅下方双肩包（40 × 30 × 15 cm）',
    dimsCm: [40, 30, 15],
    defaultWeightKg: 5,
    defaultTareKg: 0.7
  },
  {
    id: 'preset_personal_large',
    bagType: 'PERSONAL',
    labelEn: 'Example: Full backpack (45 × 33 × 18 cm)',
    labelFr: 'Exemple : Grand sac à dos (45 × 33 × 18 cm)',
    labelZh: '示例：大号双肩包（45 × 33 × 18 cm）',
    dimsCm: [45, 33, 18],
    defaultWeightKg: 7,
    defaultTareKg: 0.9
  },
  {
    id: 'preset_carryon_intl',
    bagType: 'CARRY_ON',
    labelEn: 'Example: Standard carry-on (55 × 36 × 23 cm)',
    labelFr: 'Exemple : Bagage de cabine standard (55 × 36 × 23 cm)',
    labelZh: '示例：标准登机箱（55 × 36 × 23 cm）',
    dimsCm: [55, 36, 23],
    defaultWeightKg: 8,
    defaultTareKg: 3.1
  },
  {
    id: 'preset_carryon_oversize',
    bagType: 'CARRY_ON',
    labelEn: 'Example: Wide spinner (58 × 40 × 25 cm)',
    labelFr: 'Exemple : Valise cabine large (58 × 40 × 25 cm)',
    labelZh: '示例：偏大宽体登机箱（58 × 40 × 25 cm）',
    dimsCm: [58, 40, 25],
    defaultWeightKg: 11,
    defaultTareKg: 3.6
  },
  {
    id: 'preset_checked_med',
    bagType: 'CHECKED',
    labelEn: 'Example: Medium suitcase (68 × 45 × 28 cm)',
    labelFr: 'Exemple : Valise moyenne (68 × 45 × 28 cm)',
    labelZh: '示例：中号托运箱（68 × 45 × 28 cm）',
    dimsCm: [68, 45, 28],
    defaultWeightKg: 19,
    defaultTareKg: 4.1
  },
  {
    id: 'preset_checked_large',
    bagType: 'CHECKED',
    labelEn: 'Example: Large trunk (78 × 52 × 32 cm)',
    labelFr: 'Exemple : Grande valise (78 × 52 × 32 cm)',
    labelZh: '示例：大号托运箱（78 × 52 × 32 cm）',
    dimsCm: [78, 52, 32],
    defaultWeightKg: 25,
    defaultTareKg: 5.1
  }
];

export const BAG_TYPE_META: Record<
  CheckerBagType,
  {
    labelEn: string;
    labelFr: string;
    labelZh: string;
    explainerEn: string;
    explainerFr: string;
    explainerZh: string;
    rangeCm: string;
    rangeIn: string;
  }
> = {
  PERSONAL: {
    labelEn: 'Personal Item',
    labelFr: 'Article personnel',
    labelZh: '个人物品',
    explainerEn: 'Fits under the seat in front of you',
    explainerFr: 'Se glisse sous le siège devant vous',
    explainerZh: '须可放于前排座椅下方',
    rangeCm: 'Typically 40–45 × 30–33 × 15–20 cm',
    rangeIn: 'Typically 15.7–18 × 11.8–13 × 6–8 in'
  },
  CARRY_ON: {
    labelEn: 'Carry-On',
    labelFr: 'Bagage de cabine',
    labelZh: '随身行李（登机箱）',
    explainerEn: 'Stored in the overhead bin above your seat',
    explainerFr: 'Placé dans le coffre à bagages supérieur',
    explainerZh: '放于头顶行李架内',
    rangeCm: 'Typically 55–56 × 35–40 × 20–23 cm',
    rangeIn: 'Typically 21.5–22 × 14–16 × 8–9 in'
  },
  CHECKED: {
    labelEn: 'Checked Bag',
    labelFr: 'Bagage enregistré',
    labelZh: '托运行李',
    explainerEn: 'Dropped at check-in for the aircraft hold',
    explainerFr: 'Déposé au comptoir pour la soute',
    explainerZh: '办理值机托运至货舱',
    rangeCm: 'Typically 62–78 × 43–52 × 25–32 cm (≤ 158 cm total)',
    rangeIn: 'Typically 24–31 × 17–21 × 10–13 in (≤ 62 linear in)'
  }
};

export function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function cmToIn(cm: number): number {
  return round1(cm / 2.54);
}

export function inToCm(inches: number): number {
  return round1(inches * 2.54);
}

export function kgToLb(kg: number): number {
  return round1(kg * 2.20462);
}

export function lbToKg(lb: number): number {
  return round1(lb / 2.20462);
}

export function defaultUnitsForLang(lang: AppLang): {
  dimensionUnit: DimensionUnit;
  weightUnit: WeightUnit;
} {
  // Canada (en-CA / fr-CA) and Mainland China (zh-Hans) default to metric
  void lang;
  return { dimensionUnit: 'CM', weightUnit: 'KG' };
}

export function loadSavedUnitPrefs(lang: AppLang): {
  dimensionUnit: DimensionUnit;
  weightUnit: WeightUnit;
} {
  const fallback = defaultUnitsForLang(lang);
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(ONE_BAG_UNIT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        dimensionUnit: parsed?.dimensionUnit === 'IN' ? 'IN' : 'CM',
        weightUnit: parsed?.weightUnit === 'LB' ? 'LB' : 'KG'
      };
    }
    const globalWt = localStorage.getItem('gateready_weight_unit');
    if (globalWt === 'LBS') {
      return { dimensionUnit: fallback.dimensionUnit, weightUnit: 'LB' };
    }
  } catch {}
  return fallback;
}

export function saveUnitPrefsLocal(prefs: {
  dimensionUnit: DimensionUnit;
  weightUnit: WeightUnit;
}): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ONE_BAG_UNIT_STORAGE_KEY, JSON.stringify(prefs));
  } catch {}
}

function sortDesc(triple: [number, number, number]): [number, number, number] {
  return [...triple].sort((a, b) => b - a) as [number, number, number];
}

function parseInchesTriplet(raw: string): [number, number, number] | null {
  const m = raw.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*in\b/i);
  if (!m) return null;
  return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])];
}

function parseCmTriplet(raw: string): [number, number, number] | null {
  const m = raw.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*cm\b/i);
  if (!m) return null;
  return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])];
}

function parseLinearTotal(raw: string): { cm: number | null; inches: number | null } {
  // Strip explicit L x W x H triplets before scanning for linear totals so numbers like "112 cm" inside "(250 x 79 x 112 cm max)" never leak
  const scrubbed = raw.replace(/\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\s*(?:cm|in)\b/gi, '');
  const inMatch =
    scrubbed.match(/(\d+(?:\.\d+)?)\s*(?:linear\s*)?in(?:ches)?\b/i) ||
    scrubbed.match(/exceed\s*(\d+(?:\.\d+)?)\s*in\b/i);
  const cmMatch =
    scrubbed.match(/(\d+(?:\.\d+)?)\s*(?:linear\s*)?cm\b/i) ||
    scrubbed.match(/exceed\s*(\d+(?:\.\d+)?)\s*cm\b/i);

  let inches = inMatch ? parseFloat(inMatch[1]) : null;
  let cm = cmMatch ? parseFloat(cmMatch[1]) : null;

  // Reject nonsense matches where a weight number leaked
  if (inches !== null && (inches < 20 || inches > 140)) inches = null;
  if (cm !== null && (cm < 60 || cm > 360)) cm = null;

  if (inches !== null && cm === null) cm = round1(inches * 2.54);
  if (cm !== null && inches === null) inches = round1(cm / 2.54);

  return { cm, inches };
}

function parseKgLbCap(raw: string): { kg: number | null; lb: number | null; hasCombined: boolean } {
  const lower = raw.toLowerCase();
  const hasCombined = lower.includes('combined') || lower.includes('total cabin');

  // If the string explicitly states "no weight limit" / "no numeric" / "no strict", return null
  if (/no (?:official |strict |maximum |numeric |separate )*(?:carry-on )?weight limit/i.test(raw)) {
    return { kg: null, lb: null, hasCombined };
  }

  // Match "XX lbs (YY kg)" or "YY kg (XX lbs)"
  const lbsKg = raw.match(/(\d+(?:\.\d+)?)\s*lbs?\s*\(\s*(\d+(?:\.\d+)?)\s*kg\s*\)/i);
  if (lbsKg) {
    return { lb: parseFloat(lbsKg[1]), kg: parseFloat(lbsKg[2]), hasCombined };
  }
  const kgLbs = raw.match(/(\d+(?:\.\d+)?)\s*kg\s*\(\s*(\d+(?:\.\d+)?)\s*lbs?\s*\)/i);
  if (kgLbs) {
    return { kg: parseFloat(kgLbs[1]), lb: parseFloat(kgLbs[2]), hasCombined };
  }
  const kgOnly = raw.match(/(\d+(?:\.\d+)?)\s*kg\b/i);
  if (kgOnly) {
    const kg = parseFloat(kgOnly[1]);
    return { kg, lb: kgToLb(kg), hasCombined };
  }
  const lbOnly = raw.match(/(\d+(?:\.\d+)?)\s*lbs?\b/i);
  if (lbOnly) {
    const lb = parseFloat(lbOnly[1]);
    return { lb, kg: lbToKg(lb), hasCombined };
  }
  return { kg: null, lb: null, hasCombined };
}

function extractCheckedWeightCap(guide: AirlineGuideItem): {
  kg: number | null;
  lb: number | null;
  hasSeparateOverweightBand: boolean;
} {
  const families = getAirlineFareFamilies(guide.id);
  const rawChecked = `${guide.limits.checkedLimit || ''} ${guide.limits.checkedWeightLimit || ''}`;

  // Use fare-family cap ONLY when EVERY tier defines the same/explicit cap (e.g. AirAsia: all 3 tiers = 70 lb / 32 kg).
  // Otherwise fall back to the Economy baseline cap from checkedWeightLimit (so Business-only 70 lb overrides don't replace Air Canada's 50 lb Economy limit).
  if (families.length > 0 && families.every((f) => typeof f.checkedWeightCapLbs === 'number' && f.checkedWeightCapLbs > 0)) {
    const uniq = Array.from(new Set(families.map((f) => f.checkedWeightCapLbs as number))).sort((a, b) => a - b);
    const chosenLb = uniq[0];
    const chosenKg = chosenLb === 50 ? 23 : chosenLb === 70 ? 32 : chosenLb === 44 ? 20 : lbToKg(chosenLb);
    return {
      kg: chosenKg,
      lb: chosenLb,
      hasSeparateOverweightBand: chosenLb <= 50 && uniq.every((c) => c <= 50)
    };
  }

  // Fallback parse from checkedWeightLimit / checkedLimit (Economy standard cap)
  const parsed = parseKgLbCap(rawChecked);
  return {
    kg: parsed.kg,
    lb: parsed.lb,
    hasSeparateOverweightBand: (parsed.lb ?? 0) <= 50 && guide.fees.overweightFee51to70lbs > 0
  };
}

function getSafeOfficialHost(url: string | undefined): { url: string | null; host: string | null } {
  if (!url) return { url: null, host: null };
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return { url: null, host: null };
    return { url: parsed.toString(), host: parsed.hostname.replace(/^www\./, '') };
  } catch {
    return { url: null, host: null };
  }
}

function buildCarryOnFeeNote(guide: AirlineGuideItem): {
  en: string | null;
  fr: string | null;
  zh: string | null;
  sortVal: number | null;
  excludedBase: boolean;
} {
  const families = getAirlineFareFamilies(guide.id);
  const restrictedTier = families.find((f) => f.carryOnAllowed === false);
  const excludedBase = Boolean(restrictedTier);
  const feeAmount =
    (guide.fees.carryOnFee && guide.fees.carryOnFee > 0 ? guide.fees.carryOnFee : null) ??
    (restrictedTier && typeof restrictedTier.carryOnFee === 'number' && restrictedTier.carryOnFee > 0
      ? restrictedTier.carryOnFee
      : null);
  if (feeAmount && feeAmount > 0) {
    return {
      en: `${formatAirlineFee(feeAmount, guide.fees.currencySymbol, guide.fees.currency)} (paid/basic gate-check)`,
      fr: `${formatAirlineFeeFr(feeAmount, guide.fees.currencySymbol, guide.fees.currency)} (cabine payant / tarif de base)`,
      zh: `${formatAirlineFeeZh(feeAmount, guide.fees.currencySymbol, guide.fees.currency)}（基础票价随身付费）`,
      sortVal: feeAmount,
      excludedBase
    };
  }
  return { en: null, fr: null, zh: null, sortVal: null, excludedBase };
}

function buildCheckedFeeNote(guide: AirlineGuideItem): {
  en: string | null;
  fr: string | null;
  zh: string | null;
  sortVal: number | null;
  excludedBase: boolean;
} {
  const families = getAirlineFareFamilies(guide.id);
  const excludedBase = families.some((f) => f.firstCheckedFee > 0 || f.firstCheckedFee === null);
  if (guide.fees.firstCheckedFee && guide.fees.firstCheckedFee > 0) {
    return {
      en: `${formatAirlineFee(guide.fees.firstCheckedFee, guide.fees.currencySymbol, guide.fees.currency)} 1st checked bag (base)`,
      fr: `${formatAirlineFeeFr(guide.fees.firstCheckedFee, guide.fees.currencySymbol, guide.fees.currency)} 1er bagage enregistré (base)`,
      zh: `${formatAirlineFeeZh(guide.fees.firstCheckedFee, guide.fees.currencySymbol, guide.fees.currency)} 首件托运（基础价）`,
      sortVal: guide.fees.firstCheckedFee,
      excludedBase: true
    };
  }
  return { en: null, fr: null, zh: null, sortVal: null, excludedBase };
}

function buildOverweightFeeNote(guide: AirlineGuideItem): {
  en: string | null;
  fr: string | null;
  zh: string | null;
} {
  if (guide.fees.overweightFee51to70lbs && guide.fees.overweightFee51to70lbs > 0) {
    return {
      en: `+${formatAirlineFee(guide.fees.overweightFee51to70lbs, guide.fees.currencySymbol, guide.fees.currency)} overweight fee`,
      fr: `+${formatAirlineFeeFr(guide.fees.overweightFee51to70lbs, guide.fees.currencySymbol, guide.fees.currency)} frais de surpoids`,
      zh: `+${formatAirlineFeeZh(guide.fees.overweightFee51to70lbs, guide.fees.currencySymbol, guide.fees.currency)} 超重费`
    };
  }
  return { en: null, fr: null, zh: null };
}

function buildEntry(guide: AirlineGuideItem): OneBagAirlineEntry {
  const frGuide = getLocalizedAirlineGuide(guide, 'fr-CA');
  const zhGuide = getLocalizedAirlineGuide(guide, 'zh-Hans');
  const pSpec = PERSONAL_ITEM_SPEC_BY_ID[guide.id];
  const { url: officialBaggagePageUrl, host: officialHost } = getSafeOfficialHost(
    guide.fees.officialBaggagePageUrl
  );
  const overweight = buildOverweightFeeNote(guide);
  const carryOnFee = buildCarryOnFeeNote(guide);
  const checkedFee = buildCheckedFeeNote(guide);

  // 1. PERSONAL ITEM — exact reuse of audited PERSONAL_ITEM_SPEC_BY_ID (53 audited / 23 unverified)
  const pWeight = parseKgLbCap(guide.limits.personalLimit || '');
  const personalSpec: OneBagSpecForType = {
    dimensionMode: pSpec?.hasDimensions ? 'BOX_LXWXH' : 'NONE',
    dimsCm: pSpec?.dimsCm ? sortDesc(pSpec.dimsCm) : null,
    dimsIn: pSpec?.dimsIn ? sortDesc(pSpec.dimsIn) : null,
    linearMaxCm: null,
    linearMaxIn: null,
    weightCapKg: pWeight.kg,
    weightCapLb: pWeight.lb,
    weightNoteEn: pSpec?.weightLabelEn ?? 'No separate personal-item weight cap published',
    weightNoteFr: pSpec?.weightLabelFr ?? 'Aucun plafond de poids distinct publié',
    weightNoteZh: pSpec?.weightLabelZh ?? '未公布单独个人物品限重',
    isCombinedCabinWeight:
      (guide.limits.personalLimit || '').toLowerCase().includes('combined') ||
      (guide.limits.carryOnWeightLimit || '').toLowerCase().includes('combined'),
    hasSeparateOverweightBand: false,
    rawLimitEn: guide.limits.personalLimit,
    rawLimitFr: frGuide.limits.personalLimit,
    rawLimitZh: zhGuide.limits.personalLimit,
    auditedFeeDisplayEn: carryOnFee.en ?? checkedFee.en,
    auditedFeeDisplayFr: carryOnFee.fr ?? checkedFee.fr,
    auditedFeeDisplayZh: carryOnFee.zh ?? checkedFee.zh,
    auditedFeeSortValue: carryOnFee.sortVal ?? checkedFee.sortVal,
    overweightFeeDisplayEn: null,
    overweightFeeDisplayFr: null,
    overweightFeeDisplayZh: null,
    carryOnExcludedOnBaseFare: carryOnFee.excludedBase,
    checkedExcludedOnBaseFare: checkedFee.excludedBase
  };

  // 2. CARRY-ON
  const rawCarry = guide.limits.carryOnLimit || '';
  const carryInRaw = parseInchesTriplet(rawCarry);
  const carryCmRaw = parseCmTriplet(rawCarry);
  let carryDimMode: DimensionMode = 'NONE';
  let carryDimsCm: [number, number, number] | null = null;
  let carryDimsIn: [number, number, number] | null = null;
  let carryLinCm: number | null = null;
  let carryLinIn: number | null = null;

  if (carryInRaw || carryCmRaw) {
    carryDimMode = 'BOX_LXWXH';
    carryDimsCm = carryCmRaw
      ? sortDesc(carryCmRaw)
      : sortDesc([inToCm(carryInRaw![0]), inToCm(carryInRaw![1]), inToCm(carryInRaw![2])]);
    carryDimsIn = carryInRaw
      ? sortDesc(carryInRaw)
      : sortDesc([cmToIn(carryCmRaw![0]), cmToIn(carryCmRaw![1]), cmToIn(carryCmRaw![2])]);
  } else {
    const lin = parseLinearTotal(rawCarry);
    if (lin.cm !== null || lin.inches !== null) {
      carryDimMode = 'LINEAR_SUM';
      carryLinCm = lin.cm;
      carryLinIn = lin.inches;
    }
  }
  const cWeight = parseKgLbCap(guide.limits.carryOnWeightLimit || '');
  const carryOnSpec: OneBagSpecForType = {
    dimensionMode: carryDimMode,
    dimsCm: carryDimsCm,
    dimsIn: carryDimsIn,
    linearMaxCm: carryLinCm,
    linearMaxIn: carryLinIn,
    weightCapKg: cWeight.kg,
    weightCapLb: cWeight.lb,
    weightNoteEn: guide.limits.carryOnWeightLimit ?? '',
    weightNoteFr: frGuide.limits.carryOnWeightLimit ?? guide.limits.carryOnWeightLimit ?? '',
    weightNoteZh: zhGuide.limits.carryOnWeightLimit ?? guide.limits.carryOnWeightLimit ?? '',
    isCombinedCabinWeight: cWeight.hasCombined,
    hasSeparateOverweightBand: false,
    rawLimitEn: guide.limits.carryOnLimit,
    rawLimitFr: frGuide.limits.carryOnLimit,
    rawLimitZh: zhGuide.limits.carryOnLimit,
    auditedFeeDisplayEn: carryOnFee.en ?? checkedFee.en,
    auditedFeeDisplayFr: carryOnFee.fr ?? checkedFee.fr,
    auditedFeeDisplayZh: carryOnFee.zh ?? checkedFee.zh,
    auditedFeeSortValue: carryOnFee.sortVal ?? checkedFee.sortVal,
    overweightFeeDisplayEn: null,
    overweightFeeDisplayFr: null,
    overweightFeeDisplayZh: null,
    carryOnExcludedOnBaseFare: carryOnFee.excludedBase,
    checkedExcludedOnBaseFare: checkedFee.excludedBase
  };

  // 3. CHECKED
  const rawChecked = guide.limits.checkedLimit || '';
  const chkHasLinear = /linear/i.test(rawChecked);
  const chkInRaw = parseInchesTriplet(rawChecked);
  const chkCmRaw = parseCmTriplet(rawChecked);
  let chkDimMode: DimensionMode = 'NONE';
  let chkDimsCm: [number, number, number] | null = null;
  let chkDimsIn: [number, number, number] | null = null;
  let chkLinCm: number | null = null;
  let chkLinIn: number | null = null;

  if (chkHasLinear) {
    const lin = parseLinearTotal(rawChecked);
    if (lin.cm !== null || lin.inches !== null) {
      chkDimMode = 'LINEAR_SUM';
      chkLinCm = lin.cm;
      chkLinIn = lin.inches;
    }
  } else if (chkInRaw || chkCmRaw) {
    chkDimMode = 'BOX_LXWXH';
    chkDimsCm = chkCmRaw
      ? sortDesc(chkCmRaw)
      : sortDesc([inToCm(chkInRaw![0]), inToCm(chkInRaw![1]), inToCm(chkInRaw![2])]);
    chkDimsIn = chkInRaw
      ? sortDesc(chkInRaw)
      : sortDesc([cmToIn(chkCmRaw![0]), cmToIn(chkCmRaw![1]), cmToIn(chkCmRaw![2])]);
  } else {
    const lin = parseLinearTotal(rawChecked);
    if (lin.cm !== null || lin.inches !== null) {
      chkDimMode = 'LINEAR_SUM';
      chkLinCm = lin.cm;
      chkLinIn = lin.inches;
    }
  }

  const chkWeight = extractCheckedWeightCap(guide);
  const checkedSpec: OneBagSpecForType = {
    dimensionMode: chkDimMode,
    dimsCm: chkDimsCm,
    dimsIn: chkDimsIn,
    linearMaxCm: chkLinCm,
    linearMaxIn: chkLinIn,
    weightCapKg: chkWeight.kg,
    weightCapLb: chkWeight.lb,
    weightNoteEn: guide.limits.checkedWeightLimit ?? '',
    weightNoteFr: frGuide.limits.checkedWeightLimit ?? guide.limits.checkedWeightLimit ?? '',
    weightNoteZh: zhGuide.limits.checkedWeightLimit ?? guide.limits.checkedWeightLimit ?? '',
    isCombinedCabinWeight: false,
    hasSeparateOverweightBand: chkWeight.hasSeparateOverweightBand,
    rawLimitEn: guide.limits.checkedLimit,
    rawLimitFr: frGuide.limits.checkedLimit,
    rawLimitZh: zhGuide.limits.checkedLimit,
    auditedFeeDisplayEn: checkedFee.en,
    auditedFeeDisplayFr: checkedFee.fr,
    auditedFeeDisplayZh: checkedFee.zh,
    auditedFeeSortValue: checkedFee.sortVal,
    overweightFeeDisplayEn: overweight.en,
    overweightFeeDisplayFr: overweight.fr,
    overweightFeeDisplayZh: overweight.zh,
    carryOnExcludedOnBaseFare: carryOnFee.excludedBase,
    checkedExcludedOnBaseFare: checkedFee.excludedBase
  };

  return {
    id: guide.id,
    name: guide.name,
    flag: guide.flag,
    region: guide.region,
    alliance: getAirlineAlliance(guide.id),
    slug: guide.slug,
    canonicalPath: guide.canonicalPath,
    calculatorPath: guide.canonicalPath.replace(/-baggage\/$/, '-baggage-calculator/'),
    isArchived: isArchivedAirlineGuide(guide),
    officialBaggagePageUrl,
    officialHost,
    lastVerifiedEn: guide.fees.lastVerified,
    lastVerifiedFr: frGuide.fees.lastVerified,
    lastVerifiedZh: zhGuide.fees.lastVerified,
    specs: {
      PERSONAL: personalSpec,
      CARRY_ON: carryOnSpec,
      CHECKED: checkedSpec
    }
  };
}

export const ONE_BAG_AIRLINE_ENTRIES: OneBagAirlineEntry[] = AIRLINE_GUIDES.map(buildEntry);

export const ONE_BAG_ACTIVE_COUNT = ONE_BAG_AIRLINE_ENTRIES.filter((e) => !e.isArchived).length;
export const ONE_BAG_ARCHIVED_COUNT = ONE_BAG_AIRLINE_ENTRIES.filter((e) => e.isArchived).length;
export const ONE_BAG_SOURCE_URL_COUNT = ONE_BAG_AIRLINE_ENTRIES.filter(
  (e) => !e.isArchived && Boolean(e.officialBaggagePageUrl)
).length;
export const ONE_BAG_MISSING_SOURCE_AIRLINES = ONE_BAG_AIRLINE_ENTRIES.filter(
  (e) => !e.isArchived && !e.officialBaggagePageUrl
).map((e) => e.name);

export function getAuditedDimensionCountForType(bagType: CheckerBagType): {
  audited: number;
  unverified: number;
} {
  let audited = 0;
  let unverified = 0;
  for (const e of ONE_BAG_AIRLINE_ENTRIES) {
    if (e.specs[bagType].dimensionMode === 'NONE') unverified++;
    else audited++;
  }
  return { audited, unverified };
}

export function evaluateBagAgainstAirline(
  entry: OneBagAirlineEntry,
  input: OneBagInput
): OneBagVerdictResult {
  const spec = entry.specs[input.bagType];

  if (entry.isArchived) {
    return {
      entry,
      spec,
      verdict: 'ARCHIVED',
      fitsDimensions: null,
      fitsWeight: null,
      dimOverByCm: null,
      dimOverByIn: null,
      dimUnderByCm: null,
      dimUnderByIn: null,
      weightOverByKg: null,
      weightOverByLb: null,
      weightUnderByKg: null,
      weightUnderByLb: null,
      dimExceedDetailCm: null,
      dimExceedDetailIn: null,
      feeConsequenceEn: null,
      feeConsequenceFr: null,
      feeConsequenceZh: null,
      caveatEn: 'Archived carrier — ceased operations May 2, 2026',
      caveatFr: 'Transporteur archivé — cessation des opérations le 2 mai 2026',
      caveatZh: '已归档航司 — 已于 2026 年 5 月 2 日停运',
      sortRank: 99
    };
  }

  // Convert entered dims & weight to both CM/IN and KG/LB
  const bagDimsCm = sortDesc(
    input.dimensionUnit === 'CM'
      ? [input.length, input.width, input.height]
      : [inToCm(input.length), inToCm(input.width), inToCm(input.height)]
  );
  const bagDimsIn = sortDesc(
    input.dimensionUnit === 'IN'
      ? [input.length, input.width, input.height]
      : [cmToIn(input.length), cmToIn(input.width), cmToIn(input.height)]
  );
  const hasDims = bagDimsCm[0] > 0 && bagDimsCm[1] > 0 && bagDimsCm[2] > 0;
  const hasWeight = input.packedWeight > 0;
  const bagKg = input.weightUnit === 'KG' ? input.packedWeight : lbToKg(input.packedWeight);
  const bagLb = input.weightUnit === 'LB' ? input.packedWeight : kgToLb(input.packedWeight);

  // Dimension evaluation
  let fitsDimensions: boolean | null = null;
  let dimOverByCm: number | null = null;
  let dimOverByIn: number | null = null;
  let dimUnderByCm: number | null = null;
  let dimUnderByIn: number | null = null;
  let dimExceedDetailCm: string | null = null;
  let dimExceedDetailIn: string | null = null;

  if (spec.dimensionMode === 'BOX_LXWXH' && spec.dimsCm && spec.dimsIn && hasDims) {
    const diffsCm = [
      round1(bagDimsCm[0] - spec.dimsCm[0]),
      round1(bagDimsCm[1] - spec.dimsCm[1]),
      round1(bagDimsCm[2] - spec.dimsCm[2])
    ];
    const diffsIn = [
      round1(bagDimsIn[0] - spec.dimsIn[0]),
      round1(bagDimsIn[1] - spec.dimsIn[1]),
      round1(bagDimsIn[2] - spec.dimsIn[2])
    ];
    const maxOverCm = Math.max(...diffsCm);
    const maxOverIn = Math.max(...diffsIn);
    if (maxOverCm <= 0.15) {
      // tolerance of 0.15 cm prevents rounding artifacts on exact converted presets
      fitsDimensions = true;
      dimUnderByCm = Math.max(0, round1(Math.min(...diffsCm.map((d) => -d))));
      dimUnderByIn = Math.max(0, round1(Math.min(...diffsIn.map((d) => -d))));
    } else {
      fitsDimensions = false;
      dimOverByCm = maxOverCm;
      dimOverByIn = Math.max(0.1, maxOverIn);
      const axisNames = ['L', 'W', 'H'];
      const overAxesCm = diffsCm
        .map((d, i) => (d > 0.15 ? `${axisNames[i]} +${d} cm` : null))
        .filter(Boolean);
      const overAxesIn = diffsIn
        .map((d, i) => (d > 0.06 ? `${axisNames[i]} +${d} in` : null))
        .filter(Boolean);
      dimExceedDetailCm = overAxesCm.join(', ');
      dimExceedDetailIn = overAxesIn.join(', ');
    }
  } else if (
    spec.dimensionMode === 'LINEAR_SUM' &&
    spec.linearMaxCm !== null &&
    spec.linearMaxIn !== null &&
    hasDims
  ) {
    const totalCm = round1(bagDimsCm[0] + bagDimsCm[1] + bagDimsCm[2]);
    const totalIn = round1(bagDimsIn[0] + bagDimsIn[1] + bagDimsIn[2]);
    const diffCm = round1(totalCm - spec.linearMaxCm);
    const diffIn = round1(totalIn - spec.linearMaxIn);
    if (diffCm <= 0.25) {
      fitsDimensions = true;
      dimUnderByCm = Math.max(0, round1(-diffCm));
      dimUnderByIn = Math.max(0, round1(-diffIn));
    } else {
      fitsDimensions = false;
      dimOverByCm = diffCm;
      dimOverByIn = Math.max(0.1, diffIn);
      dimExceedDetailCm = `${totalCm} vs ${spec.linearMaxCm} cm total`;
      dimExceedDetailIn = `${totalIn} vs ${spec.linearMaxIn} linear in`;
    }
  }

  // Weight evaluation
  let fitsWeight: boolean | null = null;
  let weightOverByKg: number | null = null;
  let weightOverByLb: number | null = null;
  let weightUnderByKg: number | null = null;
  let weightUnderByLb: number | null = null;

  if (hasWeight && spec.weightCapKg !== null && spec.weightCapLb !== null) {
    const diffKg = round1(bagKg - spec.weightCapKg);
    const diffLb = round1(bagLb - spec.weightCapLb);
    if (diffKg <= 0.1) {
      fitsWeight = true;
      weightUnderByKg = Math.max(0, round1(-diffKg));
      weightUnderByLb = Math.max(0, round1(-diffLb));
    } else {
      fitsWeight = false;
      weightOverByKg = diffKg;
      weightOverByLb = Math.max(0.1, diffLb);
    }
  }

  // Honest NOT_AUDITED when dimensions are missing for this bag type
  if (spec.dimensionMode === 'NONE') {
    const noteEn =
      input.bagType === 'PERSONAL'
        ? NO_AUDITED_DIMENSIONS_EN
        : 'Dimensions not audited — check airline guide before travel';
    const noteFr =
      input.bagType === 'PERSONAL'
        ? NO_AUDITED_DIMENSIONS_FR
        : 'Dimensions non vérifiées — consultez le guide de la compagnie';
    const noteZh =
      input.bagType === 'PERSONAL'
        ? NO_AUDITED_DIMENSIONS_ZH
        : '尺寸未核查 — 出行前请参阅航司指南';

    // For checked bags like JAL/Emirates/Qatar (piece concept without dimension limit), still warn if weight exceeds Economy cap.
    // For personal items (all 23 unverified carriers), ALWAYS return NOT_AUDITED (never emit a fit/over verdict).
    if (input.bagType === 'CHECKED' && fitsWeight === false) {
      return {
        entry,
        spec,
        verdict: 'OVER',
        fitsDimensions: null,
        fitsWeight: false,
        dimOverByCm: null,
        dimOverByIn: null,
        dimUnderByCm: null,
        dimUnderByIn: null,
        weightOverByKg,
        weightOverByLb,
        weightUnderByKg,
        weightUnderByLb,
        dimExceedDetailCm: null,
        dimExceedDetailIn: null,
        feeConsequenceEn: spec.overweightFeeDisplayEn ?? spec.auditedFeeDisplayEn,
        feeConsequenceFr: spec.overweightFeeDisplayFr ?? spec.auditedFeeDisplayFr,
        feeConsequenceZh: spec.overweightFeeDisplayZh ?? spec.auditedFeeDisplayZh,
        caveatEn: noteEn,
        caveatFr: noteFr,
        caveatZh: noteZh,
        sortRank: 4
      };
    }

    return {
      entry,
      spec,
      verdict: 'NOT_AUDITED',
      fitsDimensions: null,
      fitsWeight,
      dimOverByCm: null,
      dimOverByIn: null,
      dimUnderByCm: null,
      dimUnderByIn: null,
      weightOverByKg,
      weightOverByLb,
      weightUnderByKg,
      weightUnderByLb,
      dimExceedDetailCm: null,
      dimExceedDetailIn: null,
      feeConsequenceEn: null,
      feeConsequenceFr: null,
      feeConsequenceZh: null,
      caveatEn: noteEn,
      caveatFr: noteFr,
      caveatZh: noteZh,
      sortRank: 5
    };
  }

  // Decide verdict & fee consequence
  let verdict: OneBagVerdictKind = 'FITS';
  let sortRank = 0;
  let caveatEn: string | null = null;
  let caveatFr: string | null = null;
  let caveatZh: string | null = null;
  let feeEn: string | null = null;
  let feeFr: string | null = null;
  let feeZh: string | null = null;

  if (fitsDimensions === false || fitsWeight === false) {
    if (input.bagType === 'PERSONAL' || input.bagType === 'CARRY_ON') {
      verdict = 'GATE_CHECK_RISK';
      sortRank = fitsDimensions === false && fitsWeight === false ? 4 : 3;
      feeEn = spec.auditedFeeDisplayEn;
      feeFr = spec.auditedFeeDisplayFr;
      feeZh = spec.auditedFeeDisplayZh;
    } else {
      verdict = 'OVER';
      sortRank = fitsDimensions === false && fitsWeight === false ? 4 : 3;
      if (fitsWeight === false && spec.overweightFeeDisplayEn) {
        feeEn = spec.overweightFeeDisplayEn;
        feeFr = spec.overweightFeeDisplayFr;
        feeZh = spec.overweightFeeDisplayZh;
      } else {
        feeEn = spec.auditedFeeDisplayEn;
        feeFr = spec.auditedFeeDisplayFr;
        feeZh = spec.auditedFeeDisplayZh;
      }
    }
  } else if (
    spec.isCombinedCabinWeight ||
    (input.bagType === 'CARRY_ON' && spec.carryOnExcludedOnBaseFare) ||
    (input.bagType === 'CARRY_ON' && spec.dimensionMode === 'LINEAR_SUM') ||
    (dimUnderByCm !== null && dimUnderByCm <= 1.0)
  ) {
    verdict = 'FIT_WITH_CAVEAT';
    sortRank = 1;
    if (input.bagType === 'CARRY_ON' && spec.carryOnExcludedOnBaseFare) {
      caveatEn = 'Fits sizer — excluded on lowest fare tier';
      caveatFr = 'Passe au gabarit — exclu du tarif de base';
      caveatZh = '符合尺寸 — 最低基础票价不含随身行李';
      feeEn = spec.auditedFeeDisplayEn;
      feeFr = spec.auditedFeeDisplayFr;
      feeZh = spec.auditedFeeDisplayZh;
    } else if (spec.isCombinedCabinWeight) {
      caveatEn = 'Fits — combined carry-on + personal weight limit applies';
      caveatFr = 'Passe — plafond de poids combiné cabine + article personnel';
      caveatZh = '符合 — 随身与个人物品合并计重';
    } else if (spec.dimensionMode === 'LINEAR_SUM') {
      caveatEn = 'Fits total linear limit (L + W + H)';
      caveatFr = 'Respecte la limite linéaire totale (L + l + H)';
      caveatZh = '符合三边之和上限（长+宽+高）';
    } else if (dimUnderByCm !== null && dimUnderByCm <= 1.0) {
      caveatEn = 'Close fit — measure wheels & handles carefully';
      caveatFr = 'Ajustement serré — mesurez roues et poignées avec soin';
      caveatZh = '接近上限 — 请连同轮子与把手准确测量';
    }
  } else {
    verdict = 'FITS';
    sortRank = 0;
  }

  return {
    entry,
    spec,
    verdict,
    fitsDimensions,
    fitsWeight,
    dimOverByCm,
    dimOverByIn,
    dimUnderByCm,
    dimUnderByIn,
    weightOverByKg,
    weightOverByLb,
    weightUnderByKg,
    weightUnderByLb,
    dimExceedDetailCm,
    dimExceedDetailIn,
    feeConsequenceEn: feeEn,
    feeConsequenceFr: feeFr,
    feeConsequenceZh: feeZh,
    caveatEn,
    caveatFr,
    caveatZh,
    sortRank
  };
}

export function encodeBagQueryParams(input: OneBagInput, bagName?: string): string {
  const params = new URLSearchParams();
  params.set('type', input.bagType.toLowerCase());
  params.set('du', input.dimensionUnit.toLowerCase());
  params.set('wu', input.weightUnit.toLowerCase());
  if (input.length > 0) params.set('l', String(round1(input.length)));
  if (input.width > 0) params.set('w', String(round1(input.width)));
  if (input.height > 0) params.set('h', String(round1(input.height)));
  if (input.packedWeight > 0) params.set('wt', String(round1(input.packedWeight)));
  if (input.tareWeight > 0) params.set('tare', String(round1(input.tareWeight)));
  if (bagName && bagName.trim()) params.set('name', bagName.trim().slice(0, 60));
  return params.toString();
}

export function decodeBagQueryParams(
  search: string,
  lang: AppLang
): { input: OneBagInput; bagName: string } | null {
  const params = new URLSearchParams(search);
  const rawType = (params.get('type') || '').toUpperCase();
  const hasAny = params.has('type') || params.has('l') || params.has('w') || params.has('h') || params.has('wt');
  if (!hasAny) return null;

  const fallbackUnits = loadSavedUnitPrefs(lang);
  const dimensionUnit: DimensionUnit =
    params.get('du')?.toUpperCase() === 'IN'
      ? 'IN'
      : params.get('du')?.toUpperCase() === 'CM'
        ? 'CM'
        : fallbackUnits.dimensionUnit;
  const weightUnit: WeightUnit =
    params.get('wu')?.toUpperCase() === 'LB'
      ? 'LB'
      : params.get('wu')?.toUpperCase() === 'KG'
        ? 'KG'
        : fallbackUnits.weightUnit;

  const bagType: CheckerBagType =
    rawType === 'PERSONAL' || rawType === 'CHECKED' || rawType === 'CARRY_ON'
      ? (rawType as CheckerBagType)
      : 'CARRY_ON';

  const parsePos = (k: string): number => {
    const v = parseFloat(params.get(k) || '');
    return Number.isFinite(v) && v >= 0 && v <= 500 ? round1(v) : 0;
  };

  return {
    bagName: (params.get('name') || '').slice(0, 60),
    input: {
      bagType,
      length: parsePos('l'),
      width: parsePos('w'),
      height: parsePos('h'),
      packedWeight: parsePos('wt'),
      tareWeight: parsePos('tare'),
      dimensionUnit,
      weightUnit
    }
  };
}
