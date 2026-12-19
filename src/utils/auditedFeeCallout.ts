import {
  AIRLINE_GUIDES,
  AirlineGuideItem,
  formatAirlineFee,
  getAirlineCalculatorPath,
  isArchivedAirlineGuide
} from '../data/airlineGuidesData';
import { findAirlineFeeRecord } from '../data/baggageFeeData';
import { getAirlineBaseRegion, getAirlineFareFamilies } from '../data/airlineFareFamilies';
import { BaggageRouteRegion, getRouteRegionShortLabel } from '../data/routeRegions';
import { AppLang } from '../i18n/config';
import {
  formatAirlineFeeFr,
  getLocalizedAirlineGuide,
  localizeFareFamily
} from '../i18n/airlinesFr';
import { formatAirlineFeeZh } from '../i18n/airlinesZh';
import { PERSONAL_ITEM_SPEC_BY_ID } from './personalItemChecker';

function slugifyAirlineToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Resolves a `?airline=` query value (guide slug like `flair-airlines`, full slug `flair-airlines-baggage`,
 * internal id `flair`, alias `sun-country`, or display name `Flair Airlines`) to its AirlineGuideItem.
 */
export function resolveAirlineGuideFromParam(rawParam?: string | null): AirlineGuideItem | undefined {
  const raw = rawParam?.trim().toLowerCase();
  if (!raw) return undefined;
  const rawNorm = raw.replace(/-baggage$/, '');
  const rawSlug = slugifyAirlineToken(rawNorm);

  const guideMatch = AIRLINE_GUIDES.find((g) => {
    const baseSlug = g.slug.replace(/-baggage$/, '').toLowerCase();
    return (
      g.id.toLowerCase() === raw ||
      g.id.toLowerCase() === rawNorm ||
      g.slug.toLowerCase() === raw ||
      baseSlug === raw ||
      baseSlug === rawNorm ||
      baseSlug === rawSlug ||
      g.name.toLowerCase() === raw ||
      slugifyAirlineToken(g.name) === rawSlug ||
      g.aliases.some((alias) => {
        const aLower = alias.toLowerCase();
        const aBase = aLower.replace(/-baggage$/, '');
        return aLower === raw || aBase === rawNorm || aBase === rawSlug;
      })
    );
  });
  if (guideMatch) return guideMatch;

  const feeRec = findAirlineFeeRecord(rawParam || '');
  if (feeRec) {
    return AIRLINE_GUIDES.find((g) => g.id === feeRec.airlineId);
  }
  return undefined;
}

export type AuditedCalloutContext =
  | 'personal-item-oversize'
  | 'personal-item-fits'
  | 'outfit-calculator'
  | 'fee-calculator';

export interface AuditedMoneyCalloutInput {
  airlineIdOrName?: string | null;
  fareFamilyId?: string;
  routeRegion?: BaggageRouteRegion;
  context: AuditedCalloutContext;
  lang: AppLang;
  personalItemHasDims?: boolean;
  hasFeeResult?: boolean;
  checkedCount?: number;
  carryOnCount?: number;
  outfitOverVolume?: boolean;
  outfitPackMode?: 'CARRY_ON_ONLY' | 'TWO_BAG_SPLIT';
  outfitGrossCheckedLbs?: number;
}

export interface AuditedMoneyCalloutResult {
  airlineId: string;
  airlineName: string;
  fareFamilyId: string;
  fareFamilyName: string;
  routeRegion: BaggageRouteRegion;
  routeRegionLabel: string;
  currency: string;
  lastVerified: string;
  numbers: number[];
  isIncludedFare?: boolean;
  headline: string;
  secondaryNote?: string;
  contextLabel: string;
  guidePath: string;
  calculatorPath: string;
}

export function buildAuditedMoneyCallout(
  input: AuditedMoneyCalloutInput
): AuditedMoneyCalloutResult | null {
  if (!input.airlineIdOrName || !input.airlineIdOrName.trim()) {
    return null;
  }

  const feeRecord = findAirlineFeeRecord(input.airlineIdOrName);
  if (!feeRecord) {
    return null;
  }

  const rawGuide = AIRLINE_GUIDES.find((g) => g.id === feeRecord.airlineId);
  if (!rawGuide || isArchivedAirlineGuide(rawGuide)) {
    return null;
  }

  if (input.context === 'personal-item-oversize' || input.context === 'personal-item-fits') {
    const spec = PERSONAL_ITEM_SPEC_BY_ID[rawGuide.id];
    if (!spec || !spec.hasDimensions || input.personalItemHasDims === false) {
      return null;
    }
  }

  if (input.context === 'fee-calculator') {
    if (input.hasFeeResult === false) {
      return null;
    }
    const bagCount = (input.checkedCount ?? 0) + (input.carryOnCount ?? 0);
    if (bagCount <= 0) {
      return null;
    }
  }

  const region = input.routeRegion ?? getAirlineBaseRegion(rawGuide.id);
  const rawFamilies = getAirlineFareFamilies(rawGuide.id, region);
  const rawFamily =
    (input.fareFamilyId ? rawFamilies.find((f) => f.id === input.fareFamilyId) : undefined) ||
    rawFamilies.find((f) => f.isDefault) ||
    rawFamilies[0];

  if (!rawFamily) {
    return null;
  }

  const isFr = input.lang === 'fr-CA';
  const isZh = input.lang === 'zh-Hans';
  const guide = getLocalizedAirlineGuide(rawGuide, input.lang);
  const family = localizeFareFamily(rawFamily, rawGuide.id, input.lang);
  const regionLabel = getRouteRegionShortLabel(region, input.lang);

  const carryOnFee = family.carryOnFee > 0 ? family.carryOnFee : 0;
  const firstCheckedFee = family.includedCheckedBags >= 1 ? 0 : family.firstCheckedFee;
  const secondCheckedFee = family.includedCheckedBags >= 2 ? 0 : family.secondCheckedFee;
  const overweightFee =
    rawGuide.fees.overweightFee51to70lbs > 0 ? rawGuide.fees.overweightFee51to70lbs : 0;

  const checkedCapLbs =
    rawFamily.checkedWeightCapLbs ?? (/spirit|frontier/i.test(rawGuide.id) ? 40 : 50);
  const checkedCapKg = Math.round(checkedCapLbs * 0.453592);
  const is40Lb = /^40\s*lbs?/i.test(rawGuide.limits.checkedWeightLimit || '');
  const overweightBand = isZh
    ? is40Lb
      ? '41–70 lb'
      : '51–70 lb'
    : isFr
      ? is40Lb
        ? '41–70 lb'
        : '51–70 lb'
      : is40Lb
        ? '41–70 lbs'
        : '51–70 lbs';

  const fmt = (amount: number) =>
    isZh
      ? formatAirlineFeeZh(amount, rawGuide.fees.currencySymbol, rawGuide.fees.currency)
      : isFr
        ? formatAirlineFeeFr(amount, rawGuide.fees.currencySymbol, rawGuide.fees.currency)
        : formatAirlineFee(amount, rawGuide.fees.currencySymbol, rawGuide.fees.currency);

  const contextLabel = `${guide.name} · ${family.name} · ${regionLabel} · ${rawGuide.fees.currency}`;
  const guidePath = rawGuide.canonicalPath;
  const calculatorPath = getAirlineCalculatorPath(rawGuide);

  const buildIncludedFareResult = (opts?: {
    carryOnOnlyHeadline?: boolean;
    secondaryNote?: string;
    numbers?: number[];
  }): AuditedMoneyCalloutResult => ({
    airlineId: rawGuide.id,
    airlineName: guide.name,
    fareFamilyId: family.id,
    fareFamilyName: family.name,
    routeRegion: region,
    routeRegionLabel: regionLabel,
    currency: rawGuide.fees.currency,
    lastVerified: guide.fees.lastVerified,
    numbers: opts?.numbers ?? [],
    isIncludedFare: true,
    headline: opts?.carryOnOnlyHeadline
      ? isZh
        ? `此票价已包含（${guide.name} · ${family.name} · ${regionLabel}）：已免费包含 1 件头顶随身行李与 1 件座椅下方个人物品。`
        : isFr
          ? `Inclus dans ce tarif (${guide.name} · ${family.name} · ${regionLabel}) : 1 bagage de cabine en coffre et 1 article personnel sous le siège sont inclus gratuitement.`
          : `Included on this fare (${guide.name} · ${family.name} · ${regionLabel}): 1 free overhead carry-on and 1 underseat personal item are included.`
      : isZh
        ? `此票价已包含（${guide.name} · ${family.name} · ${regionLabel}）：随身行李（上方行李架）与第 1 件托运行李均已包含在内。`
        : isFr
          ? `Inclus dans ce tarif (${guide.name} · ${family.name} · ${regionLabel}) : bagage de cabine en coffre et 1er bagage enregistré sont tous deux compris.`
          : `Included on this fare (${guide.name} · ${family.name} · ${regionLabel}): overhead carry-on and 1st checked bag are both included.`,
    secondaryNote: opts?.secondaryNote,
    contextLabel,
    guidePath,
    calculatorPath
  });

  if (input.context === 'personal-item-oversize') {
    if (family.carryOnAllowed && carryOnFee === 0 && firstCheckedFee === 0) {
      return buildIncludedFareResult();
    }

    if (family.carryOnAllowed && carryOnFee === 0 && firstCheckedFee > 0) {
      const numbers = [firstCheckedFee, ...(overweightFee > 0 ? [overweightFee] : [])];
      const secondaryNote = isZh
        ? `个人物品超出座椅下方测量框；如改办第 1 件托运行李，费用为 ${fmt(firstCheckedFee)}${overweightFee > 0 ? `（如超重 ${overweightBand} 加收 +${fmt(overweightFee)}）` : ''}。`
        : isFr
          ? `Si l’article personnel dépasse le gabarit sous le siège, l’enregistrement d’un 1er bagage en soute coûte ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} si surpoids ${overweightBand})` : ''}.`
          : `If checking an oversized bag instead, a 1st checked bag costs ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} if overweight ${overweightBand})` : ''}.`;
      return buildIncludedFareResult({
        carryOnOnlyHeadline: true,
        secondaryNote,
        numbers
      });
    }

    if (!family.carryOnAllowed && carryOnFee > 0) {
      const numbers = [
        carryOnFee,
        ...(firstCheckedFee > 0 ? [firstCheckedFee] : []),
        ...(overweightFee > 0 ? [overweightFee] : [])
      ];
      const headline = isZh
        ? `超出免费座椅下方个人物品测量框 — 改带登机箱或在登机口托运需 ${fmt(carryOnFee)}${firstCheckedFee > 0 ? `，第 1 件托运行李为 ${fmt(firstCheckedFee)}` : ''}${overweightFee > 0 ? `（如超重 ${overweightBand} 加收 +${fmt(overweightFee)}）` : ''}。`
        : isFr
          ? `Trop grand pour le gabarit gratuit sous le siège — passer en cabine ou à la porte coûte ${fmt(carryOnFee)}${firstCheckedFee > 0 ? `, le 1er bagage enregistré coûte ${fmt(firstCheckedFee)}` : ''}${overweightFee > 0 ? ` (+${fmt(overweightFee)} si surpoids ${overweightBand})` : ''}.`
          : `Too big for the free underseat sizer — overhead carry-on or gate check runs ${fmt(carryOnFee)}${firstCheckedFee > 0 ? `, 1st checked bag is ${fmt(firstCheckedFee)}` : ''}${overweightFee > 0 ? ` (+${fmt(overweightFee)} if overweight ${overweightBand})` : ''}.`;
      return {
        airlineId: rawGuide.id,
        airlineName: guide.name,
        fareFamilyId: family.id,
        fareFamilyName: family.name,
        routeRegion: region,
        routeRegionLabel: regionLabel,
        currency: rawGuide.fees.currency,
        lastVerified: guide.fees.lastVerified,
        numbers,
        headline,
        contextLabel,
        guidePath,
        calculatorPath
      };
    }

    if (!family.carryOnAllowed && firstCheckedFee > 0) {
      const numbers = [firstCheckedFee, ...(overweightFee > 0 ? [overweightFee] : [])];
      const headline = isZh
        ? `此票价不含免费头顶随身行李 — 超出个人物品尺寸改作第 1 件托运行李需 ${fmt(firstCheckedFee)}${overweightFee > 0 ? `（如超重 ${overweightBand} 加收 +${fmt(overweightFee)}）` : ''}。`
        : isFr
          ? `Aucun bagage de cabine gratuit inclus — enregistrer ce sac hors gabarit coûte ${fmt(firstCheckedFee)} pour un 1er bagage${overweightFee > 0 ? ` (+${fmt(overweightFee)} si surpoids ${overweightBand})` : ''}.`
          : `Free overhead carry-on is excluded — checking an oversize bag costs ${fmt(firstCheckedFee)} for a 1st checked bag${overweightFee > 0 ? ` (+${fmt(overweightFee)} if overweight ${overweightBand})` : ''}.`;
      return {
        airlineId: rawGuide.id,
        airlineName: guide.name,
        fareFamilyId: family.id,
        fareFamilyName: family.name,
        routeRegion: region,
        routeRegionLabel: regionLabel,
        currency: rawGuide.fees.currency,
        lastVerified: guide.fees.lastVerified,
        numbers,
        headline,
        contextLabel,
        guidePath,
        calculatorPath
      };
    }

    if (family.carryOnAllowed && carryOnFee > 0) {
      const numbers = [
        carryOnFee,
        ...(firstCheckedFee > 0 ? [firstCheckedFee] : []),
        ...(overweightFee > 0 ? [overweightFee] : [])
      ];
      const headline = isZh
        ? `超出免费座椅下方尺寸框 — 随身行李起价 ${fmt(carryOnFee)}${firstCheckedFee > 0 ? `，第 1 件托运行李为 ${fmt(firstCheckedFee)}` : ''}${overweightFee > 0 ? `（超重 ${overweightBand} 另加 +${fmt(overweightFee)}）` : ''}。`
        : isFr
          ? `Dépasse le gabarit gratuit sous le siège — le bagage de cabine commence à ${fmt(carryOnFee)}${firstCheckedFee > 0 ? ` et le 1er bagage enregistré coûte ${fmt(firstCheckedFee)}` : ''}${overweightFee > 0 ? ` (+${fmt(overweightFee)} en surpoids ${overweightBand})` : ''}.`
          : `Exceeds the free underseat box — carry-on starts at ${fmt(carryOnFee)}${firstCheckedFee > 0 ? ` and 1st checked bag is ${fmt(firstCheckedFee)}` : ''}${overweightFee > 0 ? ` (+${fmt(overweightFee)} overweight ${overweightBand})` : ''}.`;
      return {
        airlineId: rawGuide.id,
        airlineName: guide.name,
        fareFamilyId: family.id,
        fareFamilyName: family.name,
        routeRegion: region,
        routeRegionLabel: regionLabel,
        currency: rawGuide.fees.currency,
        lastVerified: guide.fees.lastVerified,
        numbers,
        headline,
        contextLabel,
        guidePath,
        calculatorPath
      };
    }

    return null;
  }

  if (input.context === 'personal-item-fits') {
    if (family.carryOnAllowed && carryOnFee === 0 && firstCheckedFee === 0) {
      return buildIncludedFareResult();
    }
    if (family.carryOnAllowed && carryOnFee === 0 && firstCheckedFee > 0) {
      const secondaryNote = isZh
        ? `您的个人物品符合免费座椅下方标准；如需额外办理第 1 件托运行李，费用为 ${fmt(firstCheckedFee)}${overweightFee > 0 ? `（超重 ${overweightBand} 加收 +${fmt(overweightFee)}）` : ''}。`
        : isFr
          ? `Votre article personnel passe gratuitement sous le siège ; un 1er bagage enregistré coûte ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} en surpoids ${overweightBand})` : ''}.`
          : `Your personal item fits free underseat; checking a 1st bag costs ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} overweight ${overweightBand})` : ''}.`;
      return buildIncludedFareResult({
        carryOnOnlyHeadline: true,
        secondaryNote,
        numbers: [firstCheckedFee]
      });
    }
    if (carryOnFee === 0 && firstCheckedFee === 0) {
      return null;
    }
    const numbers = [
      ...(carryOnFee > 0 ? [carryOnFee] : []),
      ...(firstCheckedFee > 0 ? [firstCheckedFee] : [])
    ];
    const partsEn: string[] = [];
    const partsFr: string[] = [];
    const partsZh: string[] = [];
    if (carryOnFee > 0) {
      partsEn.push(`${fmt(carryOnFee)} carry-on`);
      partsFr.push(`${fmt(carryOnFee)} en cabine`);
      partsZh.push(`${fmt(carryOnFee)} 随身行李费`);
    }
    if (firstCheckedFee > 0) {
      partsEn.push(`${fmt(firstCheckedFee)} 1st checked`);
      partsFr.push(`${fmt(firstCheckedFee)} pour le 1er bagage enregistré`);
      partsZh.push(`${fmt(firstCheckedFee)} 第 1 件托运行李费`);
    }
    const headline = isZh
      ? `符合免费座椅下方个人物品标准 — 可省下 ${partsZh.join(' / ')}。`
      : isFr
        ? `Conforme gratuitement sous le siège — évite ${partsFr.join(' / ')}.`
        : `Fits free underseat — avoids ${partsEn.join(' / ')} bag fees.`;
    return {
      airlineId: rawGuide.id,
      airlineName: guide.name,
      fareFamilyId: family.id,
      fareFamilyName: family.name,
      routeRegion: region,
      routeRegionLabel: regionLabel,
      currency: rawGuide.fees.currency,
      lastVerified: guide.fees.lastVerified,
      numbers,
      headline,
      contextLabel,
      guidePath,
      calculatorPath
    };
  }

  if (input.context === 'outfit-calculator') {
    const isCheckedOver =
      typeof input.outfitGrossCheckedLbs === 'number' &&
      input.outfitGrossCheckedLbs > checkedCapLbs &&
      overweightFee > 0;

    if (input.outfitPackMode === 'TWO_BAG_SPLIT') {
      if (family.carryOnAllowed && firstCheckedFee === 0 && carryOnFee === 0 && !isCheckedOver) {
        return buildIncludedFareResult();
      }
      if (firstCheckedFee === 0 && carryOnFee === 0 && !isCheckedOver) {
        return null;
      }
      const numbers = [
        ...(carryOnFee > 0 ? [carryOnFee] : []),
        ...(firstCheckedFee > 0 ? [firstCheckedFee] : []),
        ...(overweightFee > 0 ? [overweightFee] : [])
      ];
      const headline = isZh
        ? `${guide.name}（${family.name}）随身+托运分装参考：${carryOnFee > 0 ? `随身行李 ${fmt(carryOnFee)} 起 · ` : family.carryOnAllowed ? '随身行李已包含 · ' : '客舱仅限免费个人物品 · '}第 1 件托运行李 ${firstCheckedFee === 0 ? '已包含（CA$0）' : fmt(firstCheckedFee)}${overweightFee > 0 ? ` · 超重（超过 ${checkedCapLbs} lb / ${checkedCapKg} kg）+${fmt(overweightFee)}` : ''}。`
        : isFr
          ? `Mode cabine + soute sur ${guide.name} (${family.name}) : ${carryOnFee > 0 ? `cabine dès ${fmt(carryOnFee)} · ` : family.carryOnAllowed ? 'cabine incluse · ' : 'article personnel seul en cabine · '}1er bagage enregistré ${firstCheckedFee === 0 ? 'Inclus (0 $)' : fmt(firstCheckedFee)}${overweightFee > 0 ? ` · surpoids (${checkedCapLbs} lb / ${checkedCapKg} kg) +${fmt(overweightFee)}` : ''}.`
          : `Carry-on + checked split on ${guide.name} (${family.name}): ${carryOnFee > 0 ? `carry-on from ${fmt(carryOnFee)} · ` : family.carryOnAllowed ? 'carry-on included · ' : 'personal item only in cabin · '}1st checked bag ${firstCheckedFee === 0 ? 'Included ($0)' : fmt(firstCheckedFee)}${overweightFee > 0 ? ` · overweight (${checkedCapLbs} lb / ${checkedCapKg} kg) +${fmt(overweightFee)}` : ''}.`;
      return {
        airlineId: rawGuide.id,
        airlineName: guide.name,
        fareFamilyId: family.id,
        fareFamilyName: family.name,
        routeRegion: region,
        routeRegionLabel: regionLabel,
        currency: rawGuide.fees.currency,
        lastVerified: guide.fees.lastVerified,
        numbers,
        headline,
        contextLabel,
        guidePath,
        calculatorPath
      };
    }

    // CARRY_ON_ONLY mode
    if (family.carryOnAllowed && carryOnFee === 0 && firstCheckedFee === 0) {
      return buildIncludedFareResult();
    }
    if (carryOnFee === 0 && firstCheckedFee === 0 && !input.outfitOverVolume) {
      return null;
    }

    if (!family.carryOnAllowed || carryOnFee > 0) {
      const numbers = [
        ...(carryOnFee > 0 ? [carryOnFee] : []),
        ...(firstCheckedFee > 0 ? [firstCheckedFee] : []),
        ...(overweightFee > 0 ? [overweightFee] : [])
      ];
      if (numbers.length === 0) return null;
      const headline = isZh
        ? `${family.name} 不含免费头顶随身行李箱：${carryOnFee > 0 ? `随身行李 ${fmt(carryOnFee)} 起 · ` : ''}第 1 件托运行李 ${firstCheckedFee === 0 ? '已包含' : fmt(firstCheckedFee)}${overweightFee > 0 ? ` · 超重（${overweightBand}）+${fmt(overweightFee)}` : ''}。`
        : isFr
          ? `${family.name} n’inclut pas la valise en coffre gratuitement : ${carryOnFee > 0 ? `cabine dès ${fmt(carryOnFee)} · ` : ''}1er bagage enregistré ${firstCheckedFee === 0 ? 'Inclus (0 $)' : fmt(firstCheckedFee)}${overweightFee > 0 ? ` · surpoids (${overweightBand}) +${fmt(overweightFee)}` : ''}.`
          : `${family.name} does not include a free overhead roller: ${carryOnFee > 0 ? `carry-on from ${fmt(carryOnFee)} · ` : ''}1st checked bag ${firstCheckedFee === 0 ? 'Included ($0)' : fmt(firstCheckedFee)}${overweightFee > 0 ? ` · overweight (${overweightBand}) +${fmt(overweightFee)}` : ''}.`;
      return {
        airlineId: rawGuide.id,
        airlineName: guide.name,
        fareFamilyId: family.id,
        fareFamilyName: family.name,
        routeRegion: region,
        routeRegionLabel: regionLabel,
        currency: rawGuide.fees.currency,
        lastVerified: guide.fees.lastVerified,
        numbers,
        headline,
        contextLabel,
        guidePath,
        calculatorPath
      };
    }

    if (firstCheckedFee > 0) {
      const numbers = [firstCheckedFee, ...(overweightFee > 0 ? [overweightFee] : [])];
      const secondaryNote = input.outfitOverVolume
        ? isZh
          ? `随身行李箱容积已超出：改为托运第 1 件行李费用为 ${fmt(firstCheckedFee)}${overweightFee > 0 ? `（超过 ${checkedCapLbs} lb / ${checkedCapKg} kg 另加 +${fmt(overweightFee)}）` : ''}。`
          : isFr
            ? `Le volume cabine déborde : enregistrer un 1er bagage coûte ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} au-dessus de ${checkedCapLbs} lb / ${checkedCapKg} kg)` : ''}.`
            : `Carry-on volume exceeds capacity: checking a 1st bag runs ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} above ${checkedCapLbs} lbs / ${checkedCapKg} kg)` : ''}.`
        : isZh
          ? `将衣物全数装入已包含的随身行李箱，可省下第 1 件托运行李费 ${fmt(firstCheckedFee)}${overweightFee > 0 ? `（超重 ${overweightBand} 费率为 +${fmt(overweightFee)}）` : ''}。`
          : isFr
            ? `Tout garder en bagage de cabine inclus évite ${fmt(firstCheckedFee)} pour un 1er bagage enregistré${overweightFee > 0 ? ` (+${fmt(overweightFee)} en surpoids ${overweightBand})` : ''}.`
            : `Keeping this load inside your included carry-on avoids ${fmt(firstCheckedFee)} for a 1st checked bag${overweightFee > 0 ? ` (and +${fmt(overweightFee)} overweight ${overweightBand})` : ''}.`;
      return buildIncludedFareResult({
        carryOnOnlyHeadline: true,
        secondaryNote,
        numbers
      });
    }

    return null;
  }

  // fee-calculator context
  if (
    family.carryOnAllowed &&
    carryOnFee === 0 &&
    firstCheckedFee === 0 &&
    ((input.checkedCount ?? 0) < 2 || secondCheckedFee === 0)
  ) {
    return buildIncludedFareResult();
  }

  if (
    family.carryOnAllowed &&
    carryOnFee === 0 &&
    (input.checkedCount ?? 0) === 0 &&
    (input.carryOnCount ?? 0) >= 1 &&
    firstCheckedFee > 0
  ) {
    const numbers = [firstCheckedFee, ...(overweightFee > 0 ? [overweightFee] : [])];
    const secondaryNote = isZh
      ? `如需额外托运第 1 件行李，费用为 ${fmt(firstCheckedFee)}${overweightFee > 0 ? `（超重 ${checkedCapLbs} lb / ${checkedCapKg} kg 另加 +${fmt(overweightFee)}）` : ''}。`
      : isFr
        ? `Si vous ajoutez un 1er bagage enregistré, le tarif est de ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} si surpoids au-dessus de ${checkedCapLbs} lb / ${checkedCapKg} kg)` : ''}.`
        : `Checking a 1st bag additionally costs ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} if over ${checkedCapLbs} lbs / ${checkedCapKg} kg)` : ''}.`;
    return buildIncludedFareResult({
      carryOnOnlyHeadline: true,
      secondaryNote,
      numbers
    });
  }

  if (
    carryOnFee === 0 &&
    firstCheckedFee === 0 &&
    secondCheckedFee === 0 &&
    overweightFee === 0
  ) {
    return null;
  }

  const numbers = [
    ...(carryOnFee > 0 ? [carryOnFee] : []),
    ...(firstCheckedFee > 0 ? [firstCheckedFee] : []),
    ...((input.checkedCount ?? 0) >= 2 && secondCheckedFee > 0 ? [secondCheckedFee] : []),
    ...(overweightFee > 0 ? [overweightFee] : [])
  ];

  const carryOnLabelEn =
    carryOnFee > 0
      ? `carry-on ${fmt(carryOnFee)}`
      : family.carryOnAllowed
        ? 'carry-on Included ($0)'
        : 'no free overhead carry-on (personal item only)';
  const carryOnLabelFr =
    carryOnFee > 0
      ? `cabine ${fmt(carryOnFee)}`
      : family.carryOnAllowed
        ? 'cabine incluse (0 $)'
        : 'aucun bagage de cabine gratuit (article personnel seul)';

  const carryOnLabelZh =
    carryOnFee > 0
      ? `随身行李 ${fmt(carryOnFee)}`
      : family.carryOnAllowed
        ? '随身行李已包含（免费）'
        : '不含免费头顶随身行李（仅限个人物品）';

  const firstLabelEn = firstCheckedFee === 0 ? 'Included ($0)' : fmt(firstCheckedFee);
  const firstLabelFr = firstCheckedFee === 0 ? 'Inclus (0 $)' : fmt(firstCheckedFee);
  const firstLabelZh = firstCheckedFee === 0 ? '已包含（免费）' : fmt(firstCheckedFee);
  const secondPartEn =
    (input.checkedCount ?? 0) >= 2
      ? ` · 2nd checked ${secondCheckedFee === 0 ? 'Included ($0)' : fmt(secondCheckedFee)}`
      : '';
  const secondPartFr =
    (input.checkedCount ?? 0) >= 2
      ? ` · 2e enregistré ${secondCheckedFee === 0 ? 'Inclus (0 $)' : fmt(secondCheckedFee)}`
      : '';
  const secondPartZh =
    (input.checkedCount ?? 0) >= 2
      ? ` · 第 2 件托运 ${secondCheckedFee === 0 ? '已包含（免费）' : fmt(secondCheckedFee)}`
      : '';
  const overweightPartEn =
    overweightFee > 0
      ? ` · overweight (${checkedCapLbs} lb / ${checkedCapKg} kg cap) +${fmt(overweightFee)}`
      : '';
  const overweightPartFr =
    overweightFee > 0
      ? ` · surpoids (plafond ${checkedCapLbs} lb / ${checkedCapKg} kg) +${fmt(overweightFee)}`
      : '';
  const overweightPartZh =
    overweightFee > 0
      ? ` · 超重费（上限 ${checkedCapLbs} lb / ${checkedCapKg} kg）+${fmt(overweightFee)}`
      : '';

  const headline = isZh
    ? `${carryOnLabelZh} · 第 1 件托运行李 ${firstLabelZh}${secondPartZh}${overweightPartZh}。`
    : isFr
      ? `${carryOnLabelFr} · 1er enregistré ${firstLabelFr}${secondPartFr}${overweightPartFr}.`
      : `${carryOnLabelEn} · 1st checked ${firstLabelEn}${secondPartEn}${overweightPartEn}.`;

  return {
    airlineId: rawGuide.id,
    airlineName: guide.name,
    fareFamilyId: family.id,
    fareFamilyName: family.name,
    routeRegion: region,
    routeRegionLabel: regionLabel,
    currency: rawGuide.fees.currency,
    lastVerified: guide.fees.lastVerified,
    numbers,
    headline,
    contextLabel,
    guidePath,
    calculatorPath
  };
}
