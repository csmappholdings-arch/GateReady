import {
  AirlineGuideItem,
  formatAirlineFee,
  getAirlineCalculatorPath,
  getBaselineFirstBagContext
} from '../data/airlineGuidesData';
import { AppLang } from '../i18n/config';
import { formatAirlineFeeFr, getLocalizedAirlineGuide } from '../i18n/airlinesFr';
import { formatAirlineFeeZh } from '../i18n/airlinesZh';
import { StaticPageMeta } from './pageMetadata';

export function getAirlineCalculatorPageMeta(
  rawGuide: AirlineGuideItem,
  lang: AppLang = 'en-CA'
): StaticPageMeta {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const guide = getLocalizedAirlineGuide(rawGuide, lang);
  const canonicalPath = getAirlineCalculatorPath(rawGuide);

  const firstBag = isZh
    ? formatAirlineFeeZh(guide.fees.firstCheckedFee, guide.fees.currencySymbol, guide.fees.currency)
    : isFr
      ? formatAirlineFeeFr(guide.fees.firstCheckedFee, guide.fees.currencySymbol, guide.fees.currency)
      : formatAirlineFee(guide.fees.firstCheckedFee, guide.fees.currencySymbol, guide.fees.currency);

  const overweightFee = isZh
    ? formatAirlineFeeZh(guide.fees.overweightFee51to70lbs, guide.fees.currencySymbol, guide.fees.currency)
    : isFr
      ? formatAirlineFeeFr(guide.fees.overweightFee51to70lbs, guide.fees.currencySymbol, guide.fees.currency)
      : formatAirlineFee(guide.fees.overweightFee51to70lbs, guide.fees.currencySymbol, guide.fees.currency);

  const carryOnText =
    guide.fees.carryOnFee === 0
      ? isZh
        ? '标准票价免费随身行李'
        : isFr
          ? 'cabine gratuite sur tarifs standards'
          : 'free standard carry-on'
      : isZh
        ? `随身行李 ${formatAirlineFeeZh(guide.fees.carryOnFee, guide.fees.currencySymbol, guide.fees.currency)} 起`
        : isFr
          ? `cabine dès ${formatAirlineFeeFr(guide.fees.carryOnFee, guide.fees.currencySymbol, guide.fees.currency)}`
          : `carry-on from ${formatAirlineFee(guide.fees.carryOnFee, guide.fees.currencySymbol, guide.fees.currency)}`;

  const bagContext = getBaselineFirstBagContext(guide.id, lang);

  const clampDesc = (text: string, maxLen = 158): string => {
    if (text.length <= maxLen) return text;
    const sliced = text.slice(0, maxLen - 1);
    const lastSpace = sliced.lastIndexOf(' ');
    return `${(lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced).replace(/[.,;:—-]+$/, '')}.`;
  };

  if (isZh) {
    const title = `${guide.name} 行李费用计算器`;
    const description = clampDesc(
      `估算 ${guide.name} 行李费用：第 1 件托运 ${firstBag}（${bagContext}），${carryOnText}，超重附加费 +${overweightFee}，按票价类型与航线区域即时计算。`
    );
    return {
      path: canonicalPath,
      title,
      description,
      keywords: `${guide.name} 行李费用计算器, ${guide.name} 托运费, ${guide.name} 随身行李收费, ${guide.name} 超重费`,
      heading: `${guide.name} 行李费用计算器`,
      subheading: `${guide.name} 互动行李费用估算器 — 按票价类型与航线区域查询随身行李、第 1 件与第 2 件托运行李及超重费用。`,
      schemaType: 'WebApplication'
    };
  }

  if (isFr) {
    const title = `Calculateur frais bagages ${guide.name}`;
    const description = clampDesc(
      `Estimez les frais de bagages ${guide.name} : 1er bagage enregistré ${firstBag}, ${carryOnText} et excédent +${overweightFee} selon le tarif et la liaison.`
    );
    return {
      path: canonicalPath,
      title,
      description,
      keywords: `calculateur frais bagages ${guide.name}, coût bagage ${guide.name}, bagage enregistré ${guide.name}, bagage cabine ${guide.name}, frais surpoids ${guide.name}`,
      heading: `Calculateur de frais de bagages ${guide.name}`,
      subheading: `Estimateur interactif ${guide.name} — calculez les frais de bagage de cabine, 1er et 2e bagage enregistré et suppléments selon la famille tarifaire et la région.`,
      schemaType: 'WebApplication'
    };
  }

  const title = `${guide.name} Baggage Fee Calculator`;
  const description = clampDesc(
    `Estimate ${guide.name} baggage fees: 1st checked bag ${firstBag}, ${carryOnText}, and +${overweightFee} overweight fee across fare tiers and routes.`
  );
  return {
    path: canonicalPath,
    title,
    description,
    keywords: `${guide.name} baggage fee calculator, ${guide.name} baggage calculator, ${guide.name} checked bag cost, ${guide.name} carry on fee, ${guide.name} overweight baggage fee`,
    heading: `${guide.name} Baggage Fee Calculator`,
    subheading: `Interactive ${guide.name} baggage cost estimator — check carry-on charges, 1st & 2nd checked bag fees, and overweight surcharges by fare tier and route.`,
    schemaType: 'WebApplication'
  };
}
