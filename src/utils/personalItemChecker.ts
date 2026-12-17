import { AIRLINE_GUIDES, AirlineGuideItem, isArchivedAirlineGuide } from '../data/airlineGuidesData';
import { getLocalizedAirlineGuide } from '../i18n/airlinesFr';
import { AppLang } from '../i18n/config';

export interface PersonalItemSpec {
  id: string;
  name: string;
  flag: string;
  region: AirlineGuideItem['region'];
  slug: string;
  canonicalPath: string;
  calculatorPath: string;
  isArchived: boolean;
  hasDimensions: boolean;
  dimsIn: [number, number, number] | null;
  dimsCm: [number, number, number] | null;
  weightLabelEn: string;
  weightLabelFr: string;
  weightLabelZh: string;
  rawPolicyEn: string;
  rawPolicyFr: string;
  rawPolicyZh: string;
}

export const NO_AUDITED_DIMENSIONS_EN =
  "No audited dimensions on file — check the airline's policy directly before travel";
export const NO_AUDITED_DIMENSIONS_FR =
  'Aucune dimension vérifiée au dossier — consultez directement la politique de la compagnie avant votre départ';
export const NO_AUDITED_DIMENSIONS_ZH =
  '暂无已核查尺寸记录 — 出行前请直接向航空公司确认政策';

function roundOneDecimal(val: number): number {
  return Math.round(val * 10) / 10;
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

function extractPersonalWeightLabels(guide: AirlineGuideItem): { en: string; fr: string; zh: string } {
  const p = guide.limits.personalLimit || '';
  const c = guide.limits.carryOnWeightLimit || '';
  const lowerP = p.toLowerCase();
  const lowerC = c.toLowerCase();

  // Direct combined weight notes in personalLimit or carryOnWeightLimit
  if (guide.id === 'aeromexico') {
    return {
      en: '22 lbs (10 kg) Basic / 33 lbs (15 kg) Classic combined cabin pool',
      fr: '22 lb (10 kg) Basic / 33 lb (15 kg) Classic (total combiné cabine)',
      zh: 'Basic 合并限重 22 lb (10 kg) / Classic 33 lb (15 kg)'
    };
  }
  if (lowerP.includes('combined') || lowerC.includes('combined')) {
    const src = lowerP.includes('combined') ? p : c;
    const match = src.match(/(\d+(?:\.\d+)?)\s*lbs?\s*\(\s*(\d+(?:\.\d+)?)\s*kg\s*\)/i);
    if (match) {
      return {
        en: `${match[1]} lbs (${match[2]} kg) combined cabin pool`,
        fr: `${match[1].replace('.', ',')} lb (${match[2].replace('.', ',')} kg) combinés en cabine`,
        zh: `客舱合并限重 ${match[1]} lb (${match[2]} kg)`
      };
    }
  }

  // Direct personal-item weight cap inside personalLimit
  const personalWeightMatch = p.match(/(\d+(?:\.\d+)?)\s*lbs?\s*\(\s*(\d+(?:\.\d+)?)\s*kg\s*\)/i);
  if (personalWeightMatch) {
    return {
      en: `${personalWeightMatch[1]} lbs (${personalWeightMatch[2]} kg) max`,
      fr: `${personalWeightMatch[1].replace('.', ',')} lb (${personalWeightMatch[2].replace('.', ',')} kg) max.`,
      zh: `上限 ${personalWeightMatch[1]} lb (${personalWeightMatch[2]} kg)`
    };
  }

  const kgOnlyMatch = p.match(/(\d+(?:\.\d+)?)\s*kg\b/i);
  if (kgOnlyMatch) {
    const kg = parseFloat(kgOnlyMatch[1]);
    const lbs = roundOneDecimal(kg * 2.20462);
    return {
      en: `${lbs} lbs (${kg} kg) max`,
      fr: `${String(lbs).replace('.', ',')} lb (${String(kg).replace('.', ',')} kg) max.`,
      zh: `上限 ${lbs} lb (${kg} kg)`
    };
  }

  return {
    en: 'No separate personal-item weight cap published',
    fr: 'Aucun plafond de poids distinct publié',
    zh: '未公布单独个人物品限重'
  };
}

export const PERSONAL_ITEM_SPECS: PersonalItemSpec[] = AIRLINE_GUIDES.map((guide) => {
  const frGuide = getLocalizedAirlineGuide(guide, 'fr-CA');
  const zhGuide = getLocalizedAirlineGuide(guide, 'zh-Hans');
  const rawPersonal = guide.limits.personalLimit;
  const dimsInRaw = parseInchesTriplet(rawPersonal);
  const dimsCmRaw = parseCmTriplet(rawPersonal);

  let dimsIn = dimsInRaw;
  let dimsCm = dimsCmRaw;

  if (dimsIn && !dimsCm) {
    dimsCm = [
      roundOneDecimal(dimsIn[0] * 2.54),
      roundOneDecimal(dimsIn[1] * 2.54),
      roundOneDecimal(dimsIn[2] * 2.54)
    ];
  } else if (!dimsIn && dimsCm) {
    dimsIn = [
      roundOneDecimal(dimsCm[0] / 2.54),
      roundOneDecimal(dimsCm[1] / 2.54),
      roundOneDecimal(dimsCm[2] / 2.54)
    ];
  }

  const weightLabels = extractPersonalWeightLabels(guide);
  const hasDimensions = Boolean(dimsIn && dimsCm);

  return {
    id: guide.id,
    name: guide.name,
    flag: guide.flag,
    region: guide.region,
    slug: guide.slug,
    canonicalPath: guide.canonicalPath,
    calculatorPath: guide.canonicalPath.replace(/-baggage\/$/, '-baggage-calculator/'),
    isArchived: isArchivedAirlineGuide(guide),
    hasDimensions,
    dimsIn,
    dimsCm,
    weightLabelEn: weightLabels.en,
    weightLabelFr: weightLabels.fr,
    weightLabelZh: weightLabels.zh,
    rawPolicyEn: guide.limits.personalLimit,
    rawPolicyFr: frGuide.limits.personalLimit,
    rawPolicyZh: zhGuide.limits.personalLimit
  };
});

export const PERSONAL_ITEM_SPEC_BY_ID: Record<string, PersonalItemSpec> = Object.fromEntries(
  PERSONAL_ITEM_SPECS.map((spec) => [spec.id, spec])
);

export const AUDITED_DIMENSION_AIRLINE_COUNT = PERSONAL_ITEM_SPECS.filter((s) => s.hasDimensions).length;
export const UNVERIFIED_DIMENSION_AIRLINE_COUNT = PERSONAL_ITEM_SPECS.filter((s) => !s.hasDimensions).length;

export type PersonalBagVerdict = 'FITS' | 'TOO_BIG' | 'UNVERIFIED' | 'INVALID';

export interface PersonalBagFitResult {
  verdict: PersonalBagVerdict;
  maxDimsSorted: [number, number, number] | null;
  overBy: number;
}

export function checkPersonalBagFit(
  spec: PersonalItemSpec,
  bagLength: number,
  bagWidth: number,
  bagHeight: number,
  unit: 'IN' | 'CM'
): PersonalBagFitResult {
  if (!spec.hasDimensions || !spec.dimsIn || !spec.dimsCm) {
    return { verdict: 'UNVERIFIED', maxDimsSorted: null, overBy: 0 };
  }
  if (
    !Number.isFinite(bagLength) ||
    !Number.isFinite(bagWidth) ||
    !Number.isFinite(bagHeight) ||
    bagLength <= 0 ||
    bagWidth <= 0 ||
    bagHeight <= 0
  ) {
    return { verdict: 'INVALID', maxDimsSorted: null, overBy: 0 };
  }

  const limitRaw = unit === 'IN' ? spec.dimsIn : spec.dimsCm;
  const maxDimsSorted = [...limitRaw].sort((a, b) => b - a) as [number, number, number];
  const userSorted = [bagLength, bagWidth, bagHeight].sort((a, b) => b - a);

  let maxExcess = 0;
  for (let i = 0; i < 3; i++) {
    const diff = userSorted[i] - maxDimsSorted[i];
    if (diff > maxExcess) maxExcess = diff;
  }

  return {
    verdict: maxExcess <= 0.001 ? 'FITS' : 'TOO_BIG',
    maxDimsSorted,
    overBy: maxExcess > 0.001 ? roundOneDecimal(maxExcess) : 0
  };
}

export function formatPersonalItemDims(
  spec: PersonalItemSpec,
  unit: 'IN' | 'CM',
  lang: AppLang
): string {
  if (!spec.hasDimensions || !spec.dimsIn || !spec.dimsCm) {
    if (lang === 'fr-CA') return NO_AUDITED_DIMENSIONS_FR;
    if (lang === 'zh-Hans') return NO_AUDITED_DIMENSIONS_ZH;
    return NO_AUDITED_DIMENSIONS_EN;
  }
  const dims = unit === 'IN' ? spec.dimsIn : spec.dimsCm;
  if (lang === 'fr-CA') {
    const formatted = dims.map((n) => String(n).replace('.', ',')).join(' × ');
    return unit === 'IN' ? `${formatted} po` : `${formatted} cm`;
  }
  const formatted = dims.join(' × ');
  return unit === 'IN' ? `${formatted} in` : `${formatted} cm`;
}
