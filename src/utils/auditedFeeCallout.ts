import {
  AIRLINE_GUIDES,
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
import { PERSONAL_ITEM_SPEC_BY_ID } from './personalItemChecker';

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
  headline: string;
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
  const overweightBand = isFr
    ? is40Lb
      ? '41–70 lb'
      : '51–70 lb'
    : is40Lb
      ? '41–70 lbs'
      : '51–70 lbs';

  const fmt = (amount: number) =>
    isFr
      ? formatAirlineFeeFr(amount, rawGuide.fees.currencySymbol, rawGuide.fees.currency)
      : formatAirlineFee(amount, rawGuide.fees.currencySymbol, rawGuide.fees.currency);

  const contextLabel = `${guide.name} · ${family.name} · ${regionLabel} · ${rawGuide.fees.currency}`;
  const guidePath = rawGuide.canonicalPath;
  const calculatorPath = getAirlineCalculatorPath(rawGuide);

  if (input.context === 'personal-item-oversize') {
    if (family.carryOnAllowed && carryOnFee === 0 && firstCheckedFee === 0) {
      return null;
    }

    if (!family.carryOnAllowed && carryOnFee > 0) {
      const numbers = [
        carryOnFee,
        ...(firstCheckedFee > 0 ? [firstCheckedFee] : []),
        ...(overweightFee > 0 ? [overweightFee] : [])
      ];
      const headline = isFr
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
      const headline = isFr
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
      const headline = isFr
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

    if (firstCheckedFee > 0) {
      const numbers = [firstCheckedFee, ...(overweightFee > 0 ? [overweightFee] : [])];
      const headline = isFr
        ? `Trop grand pour le gabarit gratuit sous le siège — ${family.name} inclut 1 bagage de cabine gratuit, sinon le 1er bagage enregistré coûte ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} si surpoids ${overweightBand})` : ''}.`
        : `Too big for the free underseat sizer — ${family.name} includes 1 free overhead carry-on, or checking a 1st bag costs ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} if overweight ${overweightBand})` : ''}.`;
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
    if (carryOnFee === 0 && firstCheckedFee === 0) {
      return null;
    }
    const numbers = [
      ...(carryOnFee > 0 ? [carryOnFee] : []),
      ...(firstCheckedFee > 0 ? [firstCheckedFee] : [])
    ];
    const partsEn: string[] = [];
    const partsFr: string[] = [];
    if (carryOnFee > 0) {
      partsEn.push(`${fmt(carryOnFee)} carry-on`);
      partsFr.push(`${fmt(carryOnFee)} en cabine`);
    }
    if (firstCheckedFee > 0) {
      partsEn.push(`${fmt(firstCheckedFee)} 1st checked`);
      partsFr.push(`${fmt(firstCheckedFee)} pour le 1er bagage enregistré`);
    }
    const headline = isFr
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
      if (firstCheckedFee === 0 && carryOnFee === 0 && !isCheckedOver) {
        return null;
      }
      const numbers = [
        ...(carryOnFee > 0 ? [carryOnFee] : []),
        ...(firstCheckedFee > 0 ? [firstCheckedFee] : []),
        ...(overweightFee > 0 ? [overweightFee] : [])
      ];
      const headline = isFr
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
      const headline = isFr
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
      const headline = input.outfitOverVolume
        ? isFr
          ? `Le volume cabine déborde : passer à un 1er bagage enregistré coûte ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} au-dessus de ${checkedCapLbs} lb / ${checkedCapKg} kg)` : ''}.`
          : `Carry-on volume exceeds capacity: checking a 1st bag runs ${fmt(firstCheckedFee)}${overweightFee > 0 ? ` (+${fmt(overweightFee)} above ${checkedCapLbs} lbs / ${checkedCapKg} kg)` : ''}.`
        : isFr
          ? `Tout garder en bagage de cabine inclus évite ${fmt(firstCheckedFee)} pour un 1er bagage enregistré${overweightFee > 0 ? ` (et +${fmt(overweightFee)} en surpoids ${overweightBand})` : ''}.`
          : `Keeping this load inside your included carry-on avoids ${fmt(firstCheckedFee)} for a 1st checked bag${overweightFee > 0 ? ` (and +${fmt(overweightFee)} overweight ${overweightBand})` : ''}.`;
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

  // fee-calculator context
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

  const firstLabelEn = firstCheckedFee === 0 ? 'Included ($0)' : fmt(firstCheckedFee);
  const firstLabelFr = firstCheckedFee === 0 ? 'Inclus (0 $)' : fmt(firstCheckedFee);
  const secondPartEn =
    (input.checkedCount ?? 0) >= 2
      ? ` · 2nd checked ${secondCheckedFee === 0 ? 'Included ($0)' : fmt(secondCheckedFee)}`
      : '';
  const secondPartFr =
    (input.checkedCount ?? 0) >= 2
      ? ` · 2e enregistré ${secondCheckedFee === 0 ? 'Inclus (0 $)' : fmt(secondCheckedFee)}`
      : '';
  const overweightPartEn =
    overweightFee > 0
      ? ` · overweight (${checkedCapLbs} lb / ${checkedCapKg} kg cap) +${fmt(overweightFee)}`
      : '';
  const overweightPartFr =
    overweightFee > 0
      ? ` · surpoids (plafond ${checkedCapLbs} lb / ${checkedCapKg} kg) +${fmt(overweightFee)}`
      : '';

  const headline = isFr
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
