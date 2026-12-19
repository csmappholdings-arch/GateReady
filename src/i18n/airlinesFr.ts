import { AppLang } from './config';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  AirlineGuideItem,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  getBaselineFirstBagContext
} from '../data/airlineGuidesData';
import { AirlineFeeData, BagFeeCalculationResult, getSplitBagUsdNotes, AIRLINE_BAGGAGE_FEES } from '../data/baggageFeeData';
import { AirlineFareFamily } from '../data/airlineFareFamilies';
import { getRouteRegionShortLabel } from '../data/routeRegions';
import { BaggageLimitInfo } from '../types/travel';
import { PlainFaqItem } from '../data/faqData';
import { FLAIR_BAGGAGE_FAQS_FR } from './faqFr';
import { FLAIR_BAGGAGE_FAQS_ZH } from './faqZh';
import {
  formatAirlineFeeZh,
  localizeAirlineLimitsZh,
  localizeAirlineFeeDataZh,
  getLocalizedAirlineGuideZh,
  getLocalizedSplitBagUsdNotesZh,
  localizeFareFamilyZh,
  translateBagFeeResultZh
} from './airlinesZh';
import {
  CarryOnWeightSectionData,
  SportsEquipmentSectionData,
  CabinBreakdownRow,
  PorterFareComparisonRow,
  GuideInternalLink,
  FLAIR_BAGGAGE_FAQS
} from '../data/airlineGuideSections';

export function formatVerifiedDateFr(dateStr: string): string {
  if (!dateStr) return dateStr;
  const map: Record<string, string> = {
    'December 18, 2026': '18 décembre 2026',
    'December 4, 2026': '4 décembre 2026',
    'November 30, 2026': '30 novembre 2026',
    'November 27, 2026': '27 novembre 2026',
    'November 26, 2026': '26 novembre 2026',
    'November 4, 2026': '4 novembre 2026',
    'October 15, 2026': '15 octobre 2026',
    'Archived (Ceased May 2, 2026)': 'Archivé (cessation des vols le 2 mai 2026)'
  };
  return map[dateStr] || dateStr;
}

export function formatAirlineFeeFr(amount: number, currencySymbol: string, currency: string): string {
  if (amount === 0) return 'Gratuit (0 $)';
  const numStr = String(amount).replace('.', ',');
  if (currencySymbol === 'CAD $') return `${numStr} $ CAD`;
  if (currencySymbol === 'AUD $') return `${numStr} $ AUD`;
  if (currencySymbol === '€') return `${numStr} € EUR`;
  if (currencySymbol === '£') return `${numStr} £ GBP`;
  if (currencySymbol === '₹') return `${numStr} ₹ ${currency}`;
  if (currencySymbol === '$') return `${numStr} $ ${currency}`;
  if (currencySymbol.includes(currency)) return `${numStr} ${currencySymbol.trim()}`;
  return `${numStr} ${currencySymbol.trim()} ${currency}`;
}

export function formatFeeAmountFr(amount: number, currencySymbol: string, currency: string): string {
  const numStr = String(amount).replace('.', ',');
  if (currencySymbol === 'CAD $') return `${numStr} $ CAD`;
  if (currencySymbol === 'AUD $') return `${numStr} $ AUD`;
  if (currencySymbol === '€') return `${numStr} €`;
  if (currencySymbol === '£') return `${numStr} £`;
  if (currencySymbol === '₹') return `${numStr} ₹`;
  if (currencySymbol === '$') return `${numStr} $ ${currency}`;
  if (currencySymbol.includes(currency)) return `${numStr} ${currencySymbol.trim()}`;
  return `${numStr} ${currencySymbol.trim()}`;
}

export const CALCULATOR_INTRO_COPY_FR =
  `Calculez les frais estimatifs pour bagage enregistré, bagage de cabine et supplément pour excédent de poids sur ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé, ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches au total) — entièrement gratuit, sans compte requis. Comparez les barèmes publiés pour Turkish Airlines, Air Canada, WestJet, Flair Airlines et ${ACTIVE_AIRLINE_COUNT - 4} autres transporteurs actifs avant de faire vos valises.`;

export const SEARCH_STRENGTHENED_GUIDE_LINKS_FR: GuideInternalLink[] = [
  {
    href: '/fr/airlines/flair-airlines-baggage/',
    anchorText: 'Taille de l’article personnel et frais chez Flair Airlines',
    summary: 'Article personnel gratuit de 17 x 13 x 6 po (43 x 33 x 15 cm) ; tarif Bare, Canada/É.-U./Soleil en ligne dès 39 $ CAD cabine et 49 $ CAD enregistré.'
  },
  {
    href: '/fr/airlines/air-transat-baggage/',
    anchorText: 'Frais de bagages, poids en cabine et article personnel Air Transat',
    summary: 'Article personnel 17 x 12 x 5 po, cabine 51 x 40 x 23 cm ; Éco Budget Canada/É.-U./Soleil et 1er enregistré dès 40 $ CAD.'
  },
  {
    href: '/fr/airlines/westjet-baggage/',
    anchorText: 'Frais de bagages WestJet, UltraBasic et article personnel',
    summary: 'Sac personnel 16 x 13 x 6 po, règles UltraBasic, cabine 22 x 14 x 9 po et Écono prépayé Canada/É.-U./Soleil dès 40 $ CAD.'
  },
  {
    href: '/fr/airlines/sun-country-airlines-baggage/',
    anchorText: 'Frais de bagages Sun Country et format d’article personnel',
    summary: 'Article personnel gratuit de 17 x 13 x 9 po (43 x 33 x 23 cm) ; vols É.-U./loisirs en ligne ~30 $ USD cabine et ~35 $ USD enregistré.'
  },
  {
    href: '/fr/airlines/porter-airlines-baggage/',
    anchorText: 'Format de cabine Porter Airlines et tarifs Basic vs Standard',
    summary: 'Cabine 21,5 x 15,5 x 9 po, exclusions PorterClassic Basic et 1er enregistré PorterClassic Standard Canada/É.-U. dès 35 $ CAD.'
  },
  {
    href: '/fr/airlines/finnair-baggage/',
    anchorText: 'Politique de bagages Finnair et limite de 8 kg en cabine',
    summary: 'Plafond combiné de 17,6 lb (8 kg) en cabine, comparaison Superlight vs Classic et règles pour équipement sportif.'
  },
  {
    href: '/fr/airlines/singapore-airlines-baggage/',
    anchorText: 'Règles de bagages Singapore Airlines et limite de 7 kg',
    summary: 'Tableaux Économie vs Affaires par cabine, plafond de 15,4 lb (7 kg) en cabine et équipement sportif.'
  },
  {
    href: '/fr/airlines/turkish-airlines-baggage/',
    anchorText: 'Politique de bagages Turkish Airlines et guide des bagages enregistrés',
    summary: 'Plafond de 17,6 lb (8 kg) en cabine, 2 bagages de 23 kg gratuits vers les Amériques, équipement sportif et calculateur.'
  }
];

export const PORTER_BASIC_VS_STANDARD_ROWS_FR: PorterFareComparisonRow[] = [
  {
    fareName: 'PorterClassic Basic',
    personalItem: '1 article personnel gratuit (17 x 13 x 6 po / 43 x 33 x 16 cm, sous le siège)',
    carryOn: 'Non inclus sur vols Canada/É.-U./Soleil (frais à la porte de 35 $ CAD) ; inclus en transatlantique',
    checkedBags: 'Canada/É.-U. : 35 $ CAD 1er · 50 $ CAD 2e | Transatlantique : 85 $ CAD (60 €) 1er · 100 $ CAD 2e (max 50 lb / 23 kg)',
    notes: 'Article personnel uniquement en Amérique du Nord et Soleil ; bagage de cabine en coffre inclus sur les vols transatlantiques Canada–Europe.'
  },
  {
    fareName: 'PorterClassic Standard',
    personalItem: '1 article personnel gratuit (17 x 13 x 6 po / 43 x 33 x 16 cm, sous le siège)',
    carryOn: 'Inclus gratuitement (21,5 x 15,5 x 9 po / 55 x 40 x 23 cm, env. 20 lb / 9 kg)',
    checkedBags: 'Canada/É.-U. : 35 $ CAD 1er · 50 $ CAD 2e | Transatlantique : 1er bagage inclus gratuitement · 100 $ CAD 2e (max 50 lb / 23 kg)',
    notes: 'Comprend l’article personnel et le bagage de cabine sur toutes les liaisons, plus 1er bagage enregistré gratuit en transatlantique.'
  },
  {
    fareName: 'PorterReserve',
    personalItem: '1 article personnel gratuit (17 x 13 x 6 po / 43 x 33 x 16 cm, sous le siège)',
    carryOn: 'Inclus gratuitement (21,5 x 15,5 x 9 po / 55 x 40 x 23 cm, env. 20 lb / 9 kg)',
    checkedBags: '2 bagages enregistrés inclus gratuitement (max 50 lb / 23 kg chacun)',
    notes: 'Tarif tout compris incluant le bagage de cabine et 2 bagages enregistrés gratuits sur toutes les liaisons.'
  }
];

export const SINGAPORE_CABIN_BREAKDOWN_FR: CabinBreakdownRow[] = [
  {
    cabin: 'Classe Économie',
    carryOn: '1 pièce · max 15,4 lb (7 kg) · jusqu’à 45,2 po (115 cm) au total + 1 article personnel (40 x 30 x 10 cm)',
    checkedAllowance: '25–30 kg (55–66 lb) sur les liaisons au poids · 2 bagages gratuits jusqu’à 23 kg (50 lb) chacun vers/depuis les É.-U. et le Canada',
    overweightCap: 'Max 32 kg (70 lb) par bagage ; supplément excédent de poids de +100 $ (51–70 lb) sur les liaisons à la pièce'
  },
  {
    cabin: 'Classe Affaires',
    carryOn: '2 pièces · max 15,4 lb (7 kg) chacune · jusqu’à 45,2 po (115 cm) chacune + 1 article personnel',
    checkedAllowance: '40 kg (88 lb) sur les liaisons au poids · 2 bagages gratuits jusqu’à 32 kg (70 lb) chacun vers/depuis les É.-U. et le Canada',
    overweightCap: 'Plafond de sécurité au travail de 32 kg (70 lb) par pièce unique'
  },
  {
    cabin: 'Première Classe / Suites',
    carryOn: '2 pièces · max 15,4 lb (7 kg) chacune · jusqu’à 45,2 po (115 cm) chacune + 1 article personnel',
    checkedAllowance: '50 kg sur les liaisons au poids · 2 bagages gratuits jusqu’à 32 kg (70 lb) chacun sur les liaisons à la pièce',
    overweightCap: 'Plafond de sécurité au travail de 32 kg (70 lb) par pièce unique'
  }
];

export const JAL_CABIN_BREAKDOWN_FR: CabinBreakdownRow[] = [
  {
    cabin: 'Économie / Économie Privilège',
    carryOn: '1 bagage de cabine (22 x 16 x 10 po / 55 x 40 x 25 cm) + 1 article personnel · 22 lb (10 kg) combinés max',
    checkedAllowance: '2 bagages enregistrés gratuits jusqu’à 50 lb (23 kg) chacun (max 80 po / 203 cm au total)',
    overweightCap: 'Supplément excédent de poids de +100 $ (51–70 lb) par bagage dépassant la limite'
  },
  {
    cabin: 'Affaires / Première Classe',
    carryOn: '1 bagage de cabine (22 x 16 x 10 po / 55 x 40 x 25 cm) + 1 article personnel · 22 lb (10 kg) combinés max',
    checkedAllowance: '3 bagages enregistrés gratuits jusqu’à 70 lb (32 kg) chacun (max 80 po / 203 cm au total)',
    overweightCap: 'Chaque bagage limité à 70 lb (32 kg) selon la franchise Affaires standard'
  }
];

export const CARRY_ON_WEIGHT_LIMIT_SECTIONS_FR: Record<string, CarryOnWeightSectionData> = {
  flair: {
    heading: 'Limite de poids du bagage de cabine chez Flair Airlines',
    verifiedDate: '26 novembre 2026',
    officialLimitText:
      'Flair Airlines applique une limite stricte de 22 lb (10 kg) pour le bagage de cabine payant en coffre supérieur (jusqu’à 21,5 x 15,5 x 9 po / 55 x 40 x 23 cm) et une limite de 15,5 lb (7 kg) pour votre article personnel gratuit sous le siège (17 x 13 x 6 po / 43 x 33 x 15 cm).',
    enforcementText:
      'Les compagnies peuvent peser les bagages de cabine à l’enregistrement et à la porte d’embarquement ; tout bagage dépassant la limite peut devoir être enregistré moyennant des frais supplémentaires.',
    gatereadyTipText:
      'Les jauges de poids logicielles de GateReady additionnent le poids à vide (tare) de votre valise et vos articles — aucune balance physique requise — pour garder votre article personnel sous 15,5 lb (7 kg) et votre bagage de cabine sous 22 lb (10 kg).'
  },
  finnair: {
    heading: 'Limite de poids du bagage de cabine chez Finnair',
    verifiedDate: '27 novembre 2026',
    officialLimitText:
      'Finnair limite le poids en cabine à un total combiné de 17,6 lb (8 kg) pour le bagage de cabine (21,6 x 15,7 x 9 po / 55 x 40 x 23 cm) et l’article personnel sous le siège (15,7 x 11,8 x 5,9 po / 40 x 30 x 15 cm) sur les tarifs Superlight et Classic (Superlight n’inclut que l’article personnel sous le siège sauf ajout d’un bagage de cabine).',
    enforcementText:
      'Les compagnies peuvent peser les bagages de cabine à l’enregistrement et à la porte d’embarquement ; tout bagage dépassant la limite peut devoir être enregistré moyennant des frais supplémentaires.',
    gatereadyTipText:
      'Utilisez les jauges de poids logicielles de GateReady avec le poids à vide (tare) activé pour maintenir votre valise à roulettes et votre sac sous le siège sous le plafond combiné de 17,6 lb (8 kg) de Finnair.'
  },
  singapore: {
    heading: 'Limite de poids du bagage de cabine chez Singapore Airlines',
    verifiedDate: '27 novembre 2026',
    officialLimitText:
      'Singapore Airlines impose une limite stricte de 15,4 lb (7 kg) par bagage de cabine (45,2 po / 115 cm au total) : 1 pièce en Économie et Économie Privilège, et 2 pièces de 15,4 lb (7 kg) chacune en Affaires, Première Classe et Suites, plus un petit article personnel (40 x 30 x 10 cm).',
    enforcementText:
      'Les compagnies peuvent peser les bagages de cabine à l’enregistrement et à la porte d’embarquement ; tout bagage dépassant la limite peut devoir être enregistré moyennant des frais supplémentaires.',
    gatereadyTipText:
      'Les jauges de poids logicielles de GateReady incluent d’abord le poids à vide (tare) de votre valise à roulettes pour éviter que vos appareils électroniques ou liquides ne vous fassent dépasser les 7 kg de Singapore Airlines.'
  },
  porter: {
    heading: 'Limite de poids du bagage de cabine chez Porter Airlines',
    verifiedDate: '27 novembre 2026',
    officialLimitText:
      'Porter Airlines établit une limite approximative de 20 lb (9 kg) pour le bagage de cabine sur les tarifs PorterClassic Standard et PorterReserve (21,5 x 15,5 x 9 po / 55 x 40 x 23 cm) et exige que vous puissiez hisser votre sac seul dans le coffre supérieur. PorterClassic Basic n’inclut qu’un article personnel (17 x 13 x 6 po / 43 x 33 x 16 cm).',
    enforcementText:
      'Les compagnies peuvent peser les bagages de cabine à l’enregistrement et à la porte d’embarquement ; tout bagage dépassant la limite peut devoir être enregistré moyennant des frais supplémentaires.',
    gatereadyTipText:
      'Suivre votre valise sur les jauges de poids logicielles de GateReady avant de partir confirme que votre bagage de cabine reste facile à soulever et sous la barre des 20 lb (9 kg).'
  },
  turkish: {
    heading: 'Limite de poids du bagage de cabine chez Turkish Airlines',
    verifiedDate: '27 novembre 2026',
    officialLimitText:
      'Turkish Airlines limite les bagages de cabine à 17,6 lb (8 kg) par pièce (21,6 x 15,7 x 9 po / 55 x 40 x 23 cm) : 1 pièce en Économie et 2 pièces de 8 kg en Classe Affaires, avec 1 article personnel sous le siège jusqu’à 8,8 lb (4 kg) (15,7 x 11,8 x 5,9 po / 40 x 30 x 15 cm).',
    enforcementText:
      'Les compagnies peuvent peser les bagages de cabine à l’enregistrement et à la porte d’embarquement ; tout bagage dépassant la limite peut devoir être enregistré moyennant des frais supplémentaires.',
    gatereadyTipText:
      'Les jauges de poids logicielles de GateReady vous aident à répartir les articles lourds entre votre bagage de cabine de 8 kg et votre bagage enregistré avant d’arriver au comptoir d’enregistrement.'
  },
  jal: {
    heading: 'Limite de poids du bagage de cabine chez Japan Airlines (JAL)',
    verifiedDate: '27 novembre 2026',
    officialLimitText:
      'Japan Airlines (JAL) limite les bagages de cabine internationaux à 22 lb (10 kg) combinés pour 1 bagage de cabine (22 x 16 x 10 po / 55 x 40 x 25 cm, max 115 cm / 45 po au total) plus 1 article personnel sous le siège.',
    enforcementText:
      'Les compagnies peuvent peser les bagages de cabine à l’enregistrement et à la porte d’embarquement ; tout bagage dépassant la limite peut devoir être enregistré moyennant des frais supplémentaires.',
    gatereadyTipText:
      'Calculez le poids à vide (tare) de votre valise et vos vêtements avec les jauges de poids logicielles de GateReady pour garder votre bagage de cabine et article personnel combinés sous 22 lb (10 kg).'
  },
  jetblue: {
    heading: 'Limite de poids du bagage de cabine chez JetBlue Airways',
    verifiedDate: '27 novembre 2026',
    officialLimitText:
      'JetBlue Airways ne publie aucune limite de poids pour le bagage de cabine (jusqu’à 22 x 14 x 9 po / 55,88 x 35,56 x 22,86 cm), à condition de pouvoir le placer vous-même dans le coffre supérieur. Tous les tarifs, y compris Blue Basic, incluent 1 bagage de cabine et 1 article personnel (17 x 13 x 8 po / 43,2 x 33 x 20,32 cm), selon l’espace disponible à l’embarquement pour Blue Basic.',
    enforcementText:
      'Les compagnies peuvent peser les bagages de cabine à l’enregistrement et à la porte d’embarquement ; tout bagage dépassant la limite peut devoir être enregistré moyennant des frais supplémentaires.',
    gatereadyTipText:
      'Même sans plafond en cabine sur JetBlue, les jauges de poids logicielles de GateReady confirment que votre bagage enregistré reste sous 50 lb (22,68 kg) et que vos vols partenaires en correspondance ne vous pénaliseront pas.'
  }
};

export const SPORTS_EQUIPMENT_SECTIONS_FR: Record<string, SportsEquipmentSectionData> = {
  singapore: {
    heading: 'Règles pour l’équipement sportif',
    verifiedDate: '27 novembre 2026',
    intro:
      'Singapore Airlines accepte l’équipement sportif en bagage enregistré selon ses règles de bagages non standard. Les équipements volumineux (sacs de golf, skis, planches de surf et vélos) ne peuvent pas voyager en cabine.',
    rules: [
      {
        label: 'Inclusion dans la franchise enregistrée gratuite',
        detail:
          'L’équipement sportif est déduit de la franchise de bagages enregistrés gratuite de votre billet (au poids sur les liaisons au poids, ou au nombre de pièces vers/depuis les É.-U. et le Canada, où la plupart des équipements sportifs comptent pour 1 pièce ; les canoës et kayaks comptent pour 2 pièces).'
      },
      {
        label: 'Limite de poids et de sécurité',
        detail:
          'Aucun bagage enregistré ni équipement sportif ne peut dépasser 32 kg (70 lb) pour des raisons de santé et de sécurité au travail. Des frais d’excédent standard s’appliquent si l’équipement dépasse la franchise de votre billet.'
      },
      {
        label: 'Emballage et préavis',
        detail:
          'L’équipement doit être protégé dans un étui rigide ou un sac matelassé. Les composants motorisés ou électriques de kayak/canoë sont interdits sur les vols commerciaux, et tout article de plus de 240 cm de long exige un préavis à Singapore Airlines.'
      }
    ],
    sourceUrl: 'https://www.singaporeair.com/en_UK/us/flying-with-us/baggage/non-standard-baggage/',
    sourceLabel: 'Politique de bagages non standard Singapore Airlines'
  },
  finnair: {
    heading: 'Règles pour l’équipement sportif',
    verifiedDate: '27 novembre 2026',
    intro:
      'Finnair classe les skis, planches à neige, bâtons de golf et vélos parmi les bagages spéciaux, généralement exclus de la franchise enregistrée standard et assujettis à des frais de bagage supplémentaire distincts.',
    rules: [
      {
        label: 'Équipement de ski et planche à neige',
        detail:
          'Un sac de ski peut contenir une paire de skis ou une planche à neige avec bâtons, bottes et casque jusqu’à la limite standard de 23 kg (50 lb). Les skis de plus de 220 cm (ou 200 cm sur appareil ATR) exigent une approbation préalable et des frais hors format.'
      },
      {
        label: 'Équipement de golf',
        detail:
          'Un sac de golf contenant bâtons et souliers compte comme bagage spécial jusqu’à 23 kg (50 lb) ; au-delà de 23 kg, un supplément pour bagage lourd s’applique à l’aéroport.'
      },
      {
        label: 'Vélos et réservation préalable',
        detail:
          'Les vélos doivent être démontés et emballés dans un étui ou boîte de protection, requièrent une approbation préalable selon la capacité de l’appareil et excluent les vélos électriques à batterie au lithium. Prépayé via Gérer ma réservation coûte moins cher qu’à l’aéroport ; les membres Finnair Plus Platinum et Platinum Lumo obtiennent 1 ensemble de ski, golf ou plongée gratuit.'
      }
    ],
    sourceUrl: 'https://www.finnair.com/en/baggage-on-finnair-flights/special-baggage',
    sourceLabel: 'Politique de bagages spéciaux Finnair'
  },
  turkish: {
    heading: 'Règles pour l’équipement sportif',
    verifiedDate: '27 novembre 2026',
    intro:
      'Turkish Airlines transporte l’équipement sportif uniquement en bagage enregistré dans la soute. Chaque ensemble doit être emballé séparément des vêtements personnels dans un étui ou sac protecteur, plafonné à 23 kg par ensemble et enregistré au moins 2 heures avant le départ.',
    rules: [
      {
        label: 'Équipement de golf, de ski et planche à neige',
        detail:
          'Selon les promotions publiées de Turkish Airlines en vigueur jusqu’au 31 décembre 2026, un ensemble de golf ou un ensemble de ski/planche à neige (sans vêtements personnels, max 23 kg) est transporté gratuitement sur les vols internationaux ; les vols intérieurs ou ensembles additionnels entraînent des frais spéciaux.'
      },
      {
        label: 'Vélos',
        detail:
          'Les vélos doivent être rangés dans des boîtes ou étuis rigides, guidon tourné dans le sens de la longueur, pédales retirées, selle abaissée et pneus dégonflés au besoin ; les vélos électriques/motorisés sont interdits en vertu des règles sur les batteries au lithium. Le transport promotionnel gratuit s’applique vers/depuis certaines destinations turques (jusqu’au 31 décembre 2026).'
      },
      {
        label: 'Escales et ensembles en surpoids',
        detail:
          'Les ensembles dépassant 23 kg sont facturés comme ensembles supplémentaires. Les escales à l’extérieur de la Türkiye entraînent des frais de manutention additionnels de 30 EUR par article sportif.'
      }
    ],
    sourceUrl: 'https://www.turkishairlines.com/en-us/any-questions/sports-equipment/',
    sourceLabel: 'Politique d’équipement sportif Turkish Airlines'
  },
  jal: {
    heading: 'Règles pour l’équipement sportif',
    verifiedDate: '27 novembre 2026',
    intro:
      'Sur les vols internationaux de Japan Airlines (JAL), la plupart des équipements sportifs (sacs de golf, skis, planches à neige, vélos et équipement de plongée) doivent être enregistrés en soute dans des étuis protecteurs et sont déduits de votre franchise gratuite de bagages enregistrés.',
    rules: [
      {
        label: 'Franchise et limites de dimensions',
        detail:
          'L’équipement respectant votre nombre de pièces (2 pièces jusqu’à 50 lb / 23 kg en Économie/Économie Privilège ; 3 pièces jusqu’à 70 lb / 32 kg en Affaires/Première) et un total linéaire maximal de 203 cm (80 po) voyage sans frais ; les pièces excédentaires ou hors format entraînent les frais standards.'
      },
      {
        label: 'Planches de surf et de planche à voile',
        detail:
          'Les planches de surf et l’équipement de planche à voile ne peuvent généralement pas être inclus dans la franchise standard gratuite et nécessitent des frais de manutention spéciaux.'
      },
      {
        label: 'Campagne d’exonération vers le Japon',
        detail:
          'Jusqu’au 31 mars 2027, JAL exonère des frais d’excédent 1 pièce supplémentaire admissible d’équipement de ski/planche à neige, golf, vélo ou plongée sur les billets internationaux à destination du Japon émis hors du Japon, sur inscription auprès de JAL au moins 1 jour avant le départ (les plafonds de poids de la classe demeurent applicables).'
      }
    ],
    sourceUrl: 'https://www.jal.co.jp/jp/en/inter/baggage/checked/sporting/',
    sourceLabel: 'Politique d’articles de sport Japan Airlines'
  }
};

interface FrGuideMeta {
  title: string;
  h1: string;
  keywords: string;
  countryLabel: string;
  metaDescription?: string;
}

const FR_GUIDE_META: Record<string, FrGuideMeta> = {
  aircanada: {
    title: 'Franchise et frais de bagages Air Canada – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Air Canada',
    keywords: 'franchise bagages Air Canada, dimensions bagage de cabine Air Canada, frais bagages Air Canada, poids limite cabine Air Canada, bagage enregistré',
    countryLabel: 'Canada'
  },
  westjet: {
    title: 'Frais de bagages et article personnel WestJet | GateReady',
    h1: 'Frais de bagages, franchises et taille de l’article personnel WestJet',
    keywords: 'franchise bagages WestJet, format bagage de cabine WestJet, frais bagages WestJet, taille article personnel WestJet, UltraBasic bagages, bagage enregistré WestJet',
    countryLabel: 'Canada',
    metaDescription: 'Bagages WestJet : article personnel 16 x 13 x 6 po gratuit ; cabine 22 x 14 x 9 po (sans limite chiffrée) ; 1er bagage (50 lb) dès 40 $ CAD Écono.'
  },
  porter: {
    title: 'Bagages Porter Airlines : cabine et tarifs | GateReady',
    h1: 'Politique de bagages et format de cabine Porter Airlines',
    keywords: 'politique bagages Porter Airlines, format bagage cabine Porter, limite poids cabine Porter, PorterClassic Basic vs Standard, frais bagage enregistré Porter',
    countryLabel: 'Canada',
    metaDescription: 'Politique bagages Porter : cabine 21,5 x 15,5 x 9 po (20 lb / 9 kg), article personnel 17 x 13 x 6 po, PorterClassic Basic vs Standard, soute 35 $ CAD.'
  },
  airtransat: {
    title: 'Frais de bagages et sac personnel Air Transat | GateReady',
    h1: 'Frais de bagages, franchises et taille de l’article personnel Air Transat',
    keywords: 'franchise bagages Air Transat, frais bagages Air Transat, taille article personnel Air Transat, poids bagage cabine Air Transat, gabarit Air Transat',
    countryLabel: 'Canada',
    metaDescription: 'Bagages Air Transat : sac personnel 17 x 12 x 5 po gratuit ; cabine 20 x 15,7 x 9 po (sans limite chiffrée) ; 1er bagage (50 lb) 40 $ CAD Éco Budget.'
  },
  flair: {
    title: 'Frais de bagages et sac personnel Flair Airlines | GateReady',
    h1: 'Frais de bagages, franchises et taille de l’article personnel Flair Airlines',
    keywords: 'article personnel Flair Airlines, frais bagages Flair Airlines, franchise Flair Airlines, format sac personnel Flair, bagage de cabine Flair, gabarit Flair',
    countryLabel: 'Canada',
    metaDescription: 'Bagages Flair : sac personnel 17 x 13 x 6 po gratuit ; cabine (21,5 x 15,5 x 9 po, 22 lb) dès 39 $ CAD et 1er bagage (50 lb) dès 49 $ CAD en ligne.'
  },
  delta: {
    title: 'Franchise et frais de bagages Delta Air Lines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Delta Air Lines',
    keywords: 'franchise bagages Delta, format bagage cabine Delta, frais bagages Delta, Delta One bagages',
    countryLabel: 'États-Unis'
  },
  american: {
    title: 'Franchise et frais de bagages American Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages American Airlines',
    keywords: 'franchise bagages American Airlines, format cabine American Airlines, frais bagages AA',
    countryLabel: 'États-Unis'
  },
  united: {
    title: 'Franchise et frais de bagages United Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages United Airlines',
    keywords: 'franchise bagages United Airlines, format cabine United, United Basic Economy bagage cabine, frais bagages United',
    countryLabel: 'États-Unis'
  },
  southwest: {
    title: 'Franchise et frais Southwest Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Southwest Airlines',
    keywords: 'franchise bagages Southwest, frais bagages Southwest 2026, bagage de cabine Southwest',
    countryLabel: 'États-Unis'
  },
  jetblue: {
    title: 'Franchise et frais de bagages JetBlue Airways – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages JetBlue Airways',
    keywords: 'franchise bagages JetBlue, dimensions cabine JetBlue, Blue Basic bagage cabine, frais bagages JetBlue',
    countryLabel: 'États-Unis'
  },
  alaska: {
    title: 'Franchise et frais de bagages Alaska Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Alaska Airlines',
    keywords: 'franchise bagages Alaska Airlines, format cabine Alaska, frais bagages Alaska',
    countryLabel: 'États-Unis'
  },
  hawaiian: {
    title: 'Franchise et frais de bagages Hawaiian Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Hawaiian Airlines',
    keywords: 'franchise bagages Hawaiian Airlines, limite poids cabine Hawaiian, frais bagages Hawaiian',
    countryLabel: 'États-Unis (Hawaï)'
  },
  spirit: {
    title: 'Bagages Spirit Airlines (Archivé) – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Spirit Airlines',
    keywords: 'franchise bagages Spirit Airlines, bagage enregistré 40 lb Spirit, politique archivée Spirit',
    countryLabel: 'États-Unis'
  },
  frontier: {
    title: 'Franchise et frais de bagages Frontier Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Frontier Airlines',
    keywords: 'franchise bagages Frontier Airlines, limite poids cabine 35 lb Frontier, bagage enregistré 40 lb Frontier',
    countryLabel: 'États-Unis'
  },
  allegiant: {
    title: 'Franchise et frais de bagages Allegiant Air – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Allegiant Air',
    keywords: 'franchise bagages Allegiant Air, dimensions cabine Allegiant, frais bagages Allegiant',
    countryLabel: 'États-Unis'
  },
  suncountry: {
    title: 'Frais de bagages et article personnel Sun Country | GateReady',
    h1: 'Frais de bagages, franchises et taille de l’article personnel Sun Country',
    keywords: 'franchise bagages Sun Country Airlines, frais bagages Sun Country, article personnel Sun Country, frais cabine Sun Country',
    countryLabel: 'États-Unis',
    metaDescription: 'Bagages Sun Country : article personnel 17 x 13 x 9 po gratuit ; cabine 24 x 16 x 11 po (35 lb, dès 30 $ USD) ; 1er bagage (50 lb) 35 $ USD en ligne É.-U.'
  },
  britishairways: {
    title: 'Franchise et frais de bagages British Airways – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages British Airways',
    keywords: 'franchise bagages British Airways, poids cabine 23 kg BA, frais bagages British Airways',
    countryLabel: 'Royaume-Uni'
  },
  airfrance_klm: {
    title: 'Franchise et frais de bagages Air France / KLM – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Air France / KLM',
    keywords: 'franchise bagages Air France, franchise bagages KLM, poids cabine 12 kg Air France, tarif Light KLM',
    countryLabel: 'France / Pays-Bas'
  },
  lufthansa: {
    title: 'Franchise et frais Lufthansa Group – Guide GateReady',
    h1: 'Guide des bagages Lufthansa Group (SWISS / Austrian)',
    keywords: 'franchise bagages Lufthansa, SWISS bagages, Austrian Airlines bagages, limite poids 8 kg Lufthansa',
    countryLabel: 'Allemagne / Suisse / Autriche'
  },
  ryanair: {
    title: 'Franchise et frais de bagages Ryanair – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Ryanair',
    keywords: 'franchise bagages Ryanair, dimensions cabine Ryanair, priorité 2 bagages Ryanair, frais bagages Ryanair',
    countryLabel: 'Irlande'
  },
  easyjet: {
    title: 'Franchise et frais de bagages easyJet – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages easyJet',
    keywords: 'franchise bagages easyJet, format cabine easyJet, frais grand bagage cabine easyJet, bagage en soute easyJet',
    countryLabel: 'Royaume-Uni'
  },
  turkish: {
    title: 'Politique de bagages et frais Turkish Airlines | GateReady',
    h1: 'Politique de bagages, franchises et frais Turkish Airlines',
    keywords: 'politique bagages Turkish Airlines, calculateur bagages Turkish Airlines, poids cabine 8 kg Turkish, bagage gratuit Turkish Airlines',
    countryLabel: 'Türkiye',
    metaDescription: 'Politique bagages Turkish Airlines : 8 kg en cabine, 2 x 23 kg gratuits vers les Amériques, règles EcoFly, équipement sportif et calculateur.'
  },
  iberia: {
    title: 'Franchise et frais de bagages Iberia – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Iberia',
    keywords: 'franchise bagages Iberia, dimensions cabine Iberia, frais bagages Iberia',
    countryLabel: 'Espagne'
  },
  sas: {
    title: 'Franchise et frais Scandinavian Airlines (SAS) | GateReady',
    h1: 'Guide des bagages Scandinavian Airlines (SAS)',
    keywords: 'franchise bagages SAS, format cabine Scandinavian Airlines, SAS Go Light bagages, frais bagages SAS',
    countryLabel: 'Suède / Danemark / Norvège'
  },
  virgin: {
    title: 'Franchise et frais de bagages Virgin Atlantic – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Virgin Atlantic',
    keywords: 'franchise bagages Virgin Atlantic, limite poids cabine Virgin Atlantic, Economy Light Virgin',
    countryLabel: 'Royaume-Uni'
  },
  ita: {
    title: 'Franchise et frais de bagages ITA Airways – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages ITA Airways (Alitalia)',
    keywords: 'franchise bagages ITA Airways, limite 8 kg cabine ITA, Alitalia bagages',
    countryLabel: 'Italie'
  },
  tap: {
    title: 'Franchise et frais de bagages TAP Air Portugal – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages TAP Air Portugal',
    keywords: 'franchise bagages TAP Air Portugal, limite 10 kg cabine TAP, tarif Discount TAP',
    countryLabel: 'Portugal'
  },
  finnair: {
    title: 'Politique de bagages Finnair : franchises et frais | GateReady',
    h1: 'Politique de bagages Finnair : franchises, limites de poids et frais',
    keywords: 'politique bagages Finnair, franchise bagages Finnair, limite poids cabine 8 kg Finnair, Superlight Finnair, équipement sportif Finnair',
    countryLabel: 'Finlande',
    metaDescription: 'Politique bagages Finnair : cabine 55 x 40 x 23 cm (8 kg combinés) et 1er bagage 23 kg inclus en Classic/Flex ou dès 30 € en Superlight/Light Europe.'
  },
  wizzair: {
    title: 'Franchise et frais de bagages Wizz Air – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Wizz Air',
    keywords: 'franchise bagages Wizz Air, WIZZ Priority bagage cabine, frais bagages Wizz Air',
    countryLabel: 'Hongrie'
  },
  singapore: {
    title: 'Règles de bagages et frais Singapore Airlines | GateReady',
    h1: 'Règles de bagages, franchises et frais Singapore Airlines',
    keywords: 'règles bagages Singapore Airlines, franchise bagages Singapore Airlines, limite cabine 7 kg Singapore, bagages enregistrés gratuits Singapore, équipement sportif Singapore',
    countryLabel: 'Singapour',
    metaDescription: 'Règles bagages Singapore Airlines : 7 kg en cabine (1 Éco, 2 Affaires), 25–30 kg ou 2 x 23 kg gratuits vers É.-U./Canada et règles sportives.'
  },
  ana: {
    title: 'Franchise et frais All Nippon Airways (ANA) | GateReady',
    h1: 'Guide des bagages All Nippon Airways (ANA)',
    keywords: 'franchise bagages ANA, 2 bagages gratuits All Nippon Airways, poids cabine 10 kg ANA',
    countryLabel: 'Japon'
  },
  jal: {
    title: 'Franchise et frais Japan Airlines (JAL) | GateReady',
    h1: 'Guide des franchises et frais de bagages Japan Airlines (JAL)',
    keywords: 'franchise bagages Japan Airlines, 2 bagages gratuits JAL, poids cabine 10 kg JAL',
    countryLabel: 'Japon'
  },
  cathay: {
    title: 'Franchise et frais de bagages Cathay Pacific – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Cathay Pacific',
    keywords: 'franchise bagages Cathay Pacific, limite 7 kg cabine Cathay, 2 bagages gratuits Cathay',
    countryLabel: 'Hong Kong'
  },
  koreanair: {
    title: 'Franchise et frais de bagages Korean Air – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Korean Air',
    keywords: 'franchise bagages Korean Air, limite 10 kg cabine Korean Air, bagages gratuits Korean Air',
    countryLabel: 'Corée du Sud'
  },
  eva: {
    title: 'Franchise et frais de bagages EVA Air – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages EVA Air',
    keywords: 'franchise bagages EVA Air, limite 7 kg cabine EVA Air, 2 bagages gratuits EVA Air',
    countryLabel: 'Taïwan'
  },
  emirates: {
    title: 'Franchise et frais de bagages Emirates – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Emirates',
    keywords: 'franchise bagages Emirates, limite 7 kg cabine Emirates, poids bagages enregistrés Emirates',
    countryLabel: 'Émirats arabes unis'
  },
  qantas: {
    title: 'Franchise et frais de bagages Qantas – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Qantas',
    keywords: 'franchise bagages Qantas, limite 7 kg cabine Qantas, bagages transpacifiques Qantas',
    countryLabel: 'Australie'
  },
  qatar: {
    title: 'Franchise et frais de bagages Qatar Airways – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Qatar Airways',
    keywords: 'franchise bagages Qatar Airways, limite 7 kg cabine Qatar Airways, bagages gratuits Qatar Airways',
    countryLabel: 'Qatar'
  },
  etihad: {
    title: 'Franchise et frais de bagages Etihad Airways – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Etihad Airways',
    keywords: 'franchise bagages Etihad Airways, limite 7 kg cabine Etihad, bagages gratuits Etihad',
    countryLabel: 'Émirats arabes unis'
  },
  airindia: {
    title: 'Franchise et frais de bagages Air India – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Air India',
    keywords: 'franchise bagages Air India, limite 7 kg cabine Air India, 2 bagages gratuits Air India',
    countryLabel: 'Inde'
  },
  asiana: {
    title: 'Franchise et frais de bagages Asiana Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Asiana Airlines',
    keywords: 'franchise bagages Asiana Airlines, limite 10 kg cabine Asiana, 2 bagages gratuits Asiana',
    countryLabel: 'Corée du Sud'
  },
  vietnam: {
    title: 'Franchise et frais de bagages Vietnam Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Vietnam Airlines',
    keywords: 'franchise bagages Vietnam Airlines, poids cabine 12 kg Vietnam Airlines, frais bagages Vietnam Airlines',
    countryLabel: 'Vietnam'
  },
  ethiopian: {
    title: 'Franchise et frais Ethiopian Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Ethiopian Airlines',
    keywords: 'franchise bagages Ethiopian Airlines, limite 7 kg cabine Ethiopian, 2 bagages gratuits Ethiopian Airlines',
    countryLabel: 'Éthiopie'
  },
  aerlingus: {
    title: 'Franchise et frais de bagages Aer Lingus – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Aer Lingus',
    keywords: 'franchise bagages Aer Lingus, format cabine 10 kg Aer Lingus, frais bagage enregistré Aer Lingus',
    countryLabel: 'Irlande'
  },
  lot: {
    title: 'Franchise et frais LOT Polish Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages LOT Polish Airlines',
    keywords: 'franchise bagages LOT Polish Airlines, limite 8 kg cabine LOT, tarif Economy Saver LOT',
    countryLabel: 'Pologne'
  },
  icelandair: {
    title: 'Franchise et frais de bagages Icelandair – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Icelandair',
    keywords: 'franchise bagages Icelandair, limite 10 kg cabine Icelandair, frais bagage Economy Light Icelandair',
    countryLabel: 'Islande'
  },
  philippineairlines: {
    title: 'Franchise et frais Philippine Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Philippine Airlines',
    keywords: 'franchise bagages Philippine Airlines, limite 7 kg cabine PAL, 2 bagages gratuits Philippine Airlines Canada',
    countryLabel: 'Philippines'
  },
  aeromexico: {
    title: 'Franchise et frais de bagages Aeroméxico – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Aeroméxico',
    keywords: 'franchise bagages Aeroméxico, poids cabine 10 kg 15 kg Aeroméxico, frais bagage enregistré Aeroméxico',
    countryLabel: 'Mexique'
  },
  copa: {
    title: 'Franchise et frais de bagages Copa Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Copa Airlines',
    keywords: 'franchise bagages Copa Airlines, limite 10 kg cabine Copa, bagage enregistré Economy Classic Copa',
    countryLabel: 'Panama'
  },
  latam: {
    title: 'Franchise et frais de bagages LATAM Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages LATAM Airlines',
    keywords: 'franchise bagages LATAM Airlines, limite 12 kg cabine LATAM, article personnel Basic LATAM',
    countryLabel: 'Chili / Brésil'
  },
  avianca: {
    title: 'Franchise et frais de bagages Avianca – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Avianca',
    keywords: 'franchise bagages Avianca, limite 10 kg cabine Avianca, article personnel Basic Light Avianca',
    countryLabel: 'Colombie'
  },
  airchina: {
    title: 'Franchise et frais de bagages Air China – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Air China',
    keywords: 'franchise bagages Air China, limite 5 kg cabine Air China, bagages gratuits Air China Amérique du Nord',
    countryLabel: 'Chine'
  },
  chinasouthern: {
    title: 'Franchise et frais China Southern Airlines | GateReady',
    h1: 'Guide des franchises et frais de bagages China Southern Airlines',
    keywords: 'franchise bagages China Southern, limite 8 kg cabine China Southern, 2 bagages gratuits China Southern',
    countryLabel: 'Chine'
  },
  chinaeastern: {
    title: 'Franchise et frais China Eastern Airlines | GateReady',
    h1: 'Guide des franchises et frais de bagages China Eastern Airlines',
    keywords: 'franchise bagages China Eastern, limite 8 kg cabine China Eastern, bagages enregistrés China Eastern',
    countryLabel: 'Chine'
  },
  chinaairlines: {
    title: 'Franchise et frais de bagages China Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages China Airlines',
    keywords: 'franchise bagages China Airlines, limite 7 kg cabine China Airlines, 2 bagages gratuits China Airlines',
    countryLabel: 'Taïwan'
  },
  indigo: {
    title: 'Franchise et frais de bagages IndiGo – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages IndiGo',
    keywords: 'franchise bagages IndiGo, limite 7 kg cabine IndiGo, 15 kg intérieur Inde IndiGo, frais excédent INR',
    countryLabel: 'Inde'
  },
  airasia: {
    title: 'Franchise et frais de bagages AirAsia – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages AirAsia',
    keywords: 'franchise bagages AirAsia, limite 7 kg cabine AirAsia, article personnel AirAsia, frais soute MYR',
    countryLabel: 'Malaisie'
  },
  thaiairways: {
    title: 'Franchise et frais de bagages Thai Airways – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Thai Airways',
    keywords: 'franchise bagages Thai Airways, limite 7 kg cabine Thai Airways, bagages 23 kg Thai Airways, Royal Silk',
    countryLabel: 'Thaïlande'
  },
  malaysiaairlines: {
    title: 'Franchise et frais Malaysia Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Malaysia Airlines',
    keywords: 'franchise bagages Malaysia Airlines, Economy Lite 10 kg Malaysia, limite 7 kg cabine Malaysia',
    countryLabel: 'Malaisie'
  },
  egyptair: {
    title: 'Franchise et frais de bagages EgyptAir – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages EgyptAir',
    keywords: 'franchise bagages EgyptAir, limite 8 kg cabine EgyptAir, 2 bagages gratuits Amérique du Nord EgyptAir',
    countryLabel: 'Égypte'
  },
  royalairmaroc: {
    title: 'Franchise et frais Royal Air Maroc – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Royal Air Maroc',
    keywords: 'franchise bagages Royal Air Maroc, limite 10 kg cabine RAM, tarif Essential Classic Royal Air Maroc',
    countryLabel: 'Maroc'
  },
  saudia: {
    title: 'Franchise et frais de bagages Saudia – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Saudia',
    keywords: 'franchise bagages Saudia, limite 7 kg cabine Saudia, 2 bagages gratuits É.-U. Canada Saudia',
    countryLabel: 'Arabie saoudite'
  },
  airnewzealand: {
    title: 'Franchise et frais Air New Zealand – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Air New Zealand',
    keywords: 'franchise bagages Air New Zealand, limite 7 kg cabine Air New Zealand, Seat vs Seat+Bag, frais CAD',
    countryLabel: 'Nouvelle-Zélande'
  },
  virginaustralia: {
    title: 'Franchise et frais Virgin Australia – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Virgin Australia',
    keywords: 'franchise bagages Virgin Australia, limite 8 kg cabine Virgin Australia, Lite vs Choice bagages',
    countryLabel: 'Australie'
  },
  cebupacific: {
    title: 'Franchise et frais Cebu Pacific – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Cebu Pacific',
    keywords: 'franchise bagages Cebu Pacific, limite 10 kg cabine Cebu Pacific, GO Basic vs GO Easy frais PHP',
    countryLabel: 'Philippines'
  },
  norwegian: {
    title: 'Franchise et frais Norwegian Air – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Norwegian Air Shuttle',
    keywords: 'franchise bagages Norwegian, sac sous le siège LowFare Norwegian, LowFare+ bagage enregistré',
    countryLabel: 'Norvège'
  },
  brussels: {
    title: 'Franchise et frais Brussels Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Brussels Airlines',
    keywords: 'franchise bagages Brussels Airlines, limite 8 kg cabine Brussels, tarif Light vs Classic Brussels',
    countryLabel: 'Belgique'
  },
  aegean: {
    title: 'Franchise et frais Aegean Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Aegean Airlines',
    keywords: 'franchise bagages Aegean Airlines, règle 1 pièce Light Aegean, Flex vs ComfortFlex bagages',
    countryLabel: 'Grèce'
  },
  pegasus: {
    title: 'Franchise et frais Pegasus Airlines – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Pegasus Airlines',
    keywords: 'franchise bagages Pegasus Airlines, tarif Light 40x30x15 Pegasus, Saver Plus 20 kg Pegasus',
    countryLabel: 'Turquie'
  },
  flydubai: {
    title: 'Franchise et frais de bagages flydubai – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages flydubai',
    keywords: 'franchise bagages flydubai, limite 7 kg cabine flydubai, tarif Lite vs Value 20 kg flydubai',
    countryLabel: 'Émirats arabes unis'
  },
  airarabia: {
    title: 'Franchise et frais de bagages Air Arabia – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Air Arabia',
    keywords: 'franchise bagages Air Arabia, limite 10 kg cabine Air Arabia, Basic vs Value 20 kg Air Arabia',
    countryLabel: 'Émirats arabes unis'
  },
  gulfair: {
    title: 'Franchise et frais de bagages Gulf Air – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Gulf Air',
    keywords: 'franchise bagages Gulf Air, limite 6 kg cabine Gulf Air, Economy Light vs Smart Falcon Gold',
    countryLabel: 'Bahreïn'
  },
  zipair: {
    title: 'Franchise et frais de bagages ZIPAIR – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages ZIPAIR',
    keywords: 'franchise bagages ZIPAIR, limite 7 kg cabine ZIPAIR, bagage enregistré 30 kg Value ZIPAIR',
    countryLabel: 'Japon'
  },
  jetstar: {
    title: 'Franchise et frais de bagages Jetstar – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Jetstar',
    keywords: 'franchise bagages Jetstar, limite 7 kg cabine Jetstar, Starter vs Plus 20 kg bagages AUD',
    countryLabel: 'Australie'
  },
  vueling: {
    title: 'Franchise et frais de bagages Vueling – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Vueling',
    keywords: 'franchise bagages Vueling, sac sous le siège Fly Light Vueling, bagage cabine Vueling EUR',
    countryLabel: 'Espagne'
  },
  condor: {
    title: 'Franchise et frais de bagages Condor – Guide GateReady',
    h1: 'Guide des franchises et frais de bagages Condor',
    keywords: 'franchise bagages Condor, limite 8 kg cabine Condor, Economy Light vs Classic 23 kg Condor',
    countryLabel: 'Allemagne'
  }
};

interface FrAllowanceText {
  personalLimit: string;
  carryOnLimit: string;
  checkedLimit: string;
  carryOnWeightLimit?: string;
  checkedWeightLimit?: string;
  notes?: string;
}

export const AIRLINE_LIMITS_FR: Record<string, FrAllowanceText> = {
  delta: {
    personalLimit: '1 article (sac à main, sac d’ordinateur) à glisser sous le siège devant vous (env. 18 x 14 x 8 po)',
    carryOnLimit: '22 x 14 x 9 po (56 x 35 x 23 cm) / 45 po linéaires',
    checkedLimit: '62 po linéaires (158 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: 'Aucune limite de poids sur la majorité des vols intérieurs et internationaux',
    checkedWeightLimit: '50 lb (23 kg) standard ; 70 lb en Première / Delta One',
    notes: 'Aucune limite de poids maximale pour le bagage de cabine sur la plupart des liaisons, sauf Singapour (15 lb) et Pékin/Shanghai (22 lb).'
  },
  american: {
    personalLimit: '18 x 14 x 8 po (45 x 35 x 20 cm) — doit entrer sous le siège devant vous',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm), poignées et roulettes incluses',
    checkedLimit: '62 po linéaires (158 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: 'Aucune limite de poids (doit entrer seul dans le coffre supérieur)',
    checkedWeightLimit: '50 lb (23 kg) cabine principale ; 70 lb en Affaires / Première',
    notes: 'Le tarif Basic Economy inclut 1 bagage de cabine gratuit plus 1 article personnel vers toutes les destinations.'
  },
  united: {
    personalLimit: '17 x 10 x 9 po (43 x 25 x 22 cm) — entre sous le siège devant vous',
    carryOnLimit: '22 x 14 x 9 po (56 x 35 x 22 cm), roulettes et poignées incluses',
    checkedLimit: '62 po linéaires (158 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: 'Aucune limite de poids officielle',
    checkedWeightLimit: '50 lb (23 kg) standard ; 70 lb en United Polaris / Affaires',
    notes: 'IMPORTANT : Les billets Basic Economy à l’intérieur des É.-U. autorisent UNIQUEMENT un article personnel. Le bagage de cabine n’est PAS permis sauf membre Premier ou titulaire de carte admissible.'
  },
  southwest: {
    personalLimit: '16,25 x 13,5 x 8 po (41 x 34 x 20 cm)',
    carryOnLimit: '24 x 16 x 10 po (61 x 41 x 25 cm) — Gratuit sur tous les tarifs',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg)',
    carryOnWeightLimit: 'Aucune limite de poids stricte',
    checkedWeightLimit: '50 lb (23 kg) Choice/Basic (45 $ 1er / 55 $ 2e) ; Choice Extra inclut 2 bagages GRATUITS',
    notes: 'Le bagage de cabine en coffre reste gratuit sur tous les tarifs. Les tarifs Choice/Basic facturent 45 $ pour le 1er bagage et 55 $ pour le 2e (exemptions pour Choice Extra, A-List Preferred, titulaires de carte Rapid Rewards et militaires actifs).'
  },
  jetblue: {
    personalLimit: '17 x 13 x 8 po (43,2 x 33 x 20,32 cm)',
    carryOnLimit: '22 x 14 x 9 po (55,88 x 35,56 x 22,86 cm)',
    checkedLimit: '62 po linéaires (157,48 cm), 50 lb (22,68 kg)',
    carryOnWeightLimit: 'Aucune limite de poids',
    checkedWeightLimit: '50 lb (22,68 kg)',
    notes: 'Tous les tarifs, incluant Blue Basic, comprennent désormais un bagage de cabine en plus d’un article personnel.'
  },
  alaska: {
    personalLimit: '1 article (porte-documents, sac à main ou sac d’ordinateur) à placer sous le siège',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm), roulettes et poignées incluses',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg)',
    carryOnWeightLimit: 'Aucune limite de poids (doit pouvoir être hissé dans le coffre supérieur)',
    checkedWeightLimit: '50 lb (23 kg)',
    notes: 'Garantie de livraison des bagages en 20 minutes au carrousel après l’arrivée à la porte.'
  },
  hawaiian: {
    personalLimit: '1 article (porte-documents, petit sac à dos) à glisser sous le siège',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm), max 25 lb (11,5 kg)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg)',
    carryOnWeightLimit: '25 lb (11,5 kg)',
    checkedWeightLimit: '50 lb (23 kg) Coach ; 70 lb Première Classe',
    notes: 'La limite de poids du bagage de cabine est strictement appliquée sur les vols inter-îles à Hawaï.'
  },
  spirit: {
    personalLimit: '18 x 14 x 8 po (45 x 35 x 20 cm) — POLITIQUE ARCHIVÉE',
    carryOnLimit: '22 x 18 x 10 po (56 x 46 x 25 cm) — POLITIQUE ARCHIVÉE',
    checkedLimit: '62 po linéaires (158 cm), STRICTEMENT 40 lb (18,1 kg) max (archivé)',
    carryOnWeightLimit: 'Devait entrer en sécurité dans le coffre supérieur (transporteur arrêté le 2 mai 2026)',
    checkedWeightLimit: '40 lb (18,1 kg) — Politique historique (cessation des vols le 2 mai 2026)',
    notes: 'POLITIQUE ARCHIVÉE : Spirit Airlines a cessé ses opérations aériennes le 2 mai 2026. Conservée à titre de référence historique uniquement.'
  },
  frontier: {
    personalLimit: '18 x 14 x 8 po (45,7 x 35,6 x 20,3 cm) — INCLUS GRATUITEMENT',
    carryOnLimit: '24 x 16 x 10 po (61 x 40,6 x 25,4 cm) — max 35 lb (15,9 kg)',
    checkedLimit: '62 po linéaires (158 cm), max 40 lb (18,1 kg)',
    carryOnWeightLimit: 'Limite stricte de 35 lb (15,9 kg)',
    checkedWeightLimit: '40 lb (18,1 kg) — pesée stricte au comptoir d’enregistrement',
    notes: 'Frontier pèse strictement les bagages à la porte. Gardez votre bagage de cabine sous 35 lb.'
  },
  allegiant: {
    personalLimit: '16 x 15 x 7 po (40,6 x 38,1 x 17,8 cm) — INCLUS GRATUITEMENT sous le siège',
    carryOnLimit: '22 x 16 x 10 po (55,9 x 40,6 x 25,4 cm) — FRAIS APPLICABLES',
    checkedLimit: '80 po linéaires (203 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: 'Aucune limite numérique stricte (doit être hissé seul au-dessus)',
    checkedWeightLimit: '50 lb (23 kg) limite standard — Suppléments pour excédent de poids au-delà de 50 lb',
    notes: 'Transporteur à très bas prix. Gabarits contrôlés à la porte d’embarquement. Franchise standard de bagage enregistré de 50 lb (23 kg) et 80 po linéaires.'
  },
  suncountry: {
    personalLimit: '17 x 13 x 9 po (43 x 33 x 23 cm) — INCLUS GRATUITEMENT',
    carryOnLimit: '24 x 16 x 11 po (61 x 40,6 x 27,9 cm), max 35 lb (15,9 kg) — FRAIS APPLICABLES',
    checkedLimit: '62 po linéaires (158 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: 'Limite de 35 lb (15,9 kg)',
    checkedWeightLimit: '50 lb (23 kg)',
    notes: 'Transporteur basé à Minneapolis. Le bagage de cabine en coffre exige un siège ou forfait payant.'
  },
  aircanada: {
    personalLimit: '17 x 13 x 6 po (43 x 33 x 16 cm) — à placer sous le siège',
    carryOnLimit: '21,5 x 15,5 x 9 po (55 x 40 x 23 cm), roulettes et poignées incluses',
    checkedLimit: '62 po linéaires (158 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: 'Aucune limite de poids (doit être assez léger pour être rangé seul dans le coffre)',
    checkedWeightLimit: '50 lb (23 kg) Économie (45 $ CAD 1er bagage sur Base/Standard ; Flex inclut le 1er) ; 70 lb (32 kg) Signature / Affaires',
    notes: 'Les tarifs Standard et Flex incluent 1 bagage de cabine gratuit ; les tarifs Base Amérique du Nord/Soleil n’autorisent qu’un article personnel. En Amérique du Nord/Soleil, le 1er bagage enregistré coûte 45 $ CAD (2e : 60 $ CAD) sur Base/Standard ; Économie Flex inclut le 1er bagage.'
  },
  westjet: {
    personalLimit: '16 x 13 x 6 po (41 x 33 x 15 cm) — entre sous le siège avant',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm), roulettes et poignées incluses',
    checkedLimit: '62 po linéaires (157 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: 'Aucune limite de poids maximale (doit entrer dans le gabarit et se soulever seul)',
    checkedWeightLimit: '50 lb (23 kg) Économie (40–55 $+ CAD prépayé 1er bagage sur Écono/UltraBasic ; ÉconoFlex inclut le 1er) ; 70 lb Affaires/Privilège',
    notes: 'Les tarifs Écono incluent un bagage de cabine gratuit ; le 1er bagage enregistré prépayé débute vers 35–45 $ CAD (50–65 $+ au comptoir), inclus avec ÉconoFlex. UltraBasic exclut le bagage de cabine sur les vols Canada/É.-U./Soleil.'
  },
  porter: {
    personalLimit: '17 x 13 x 6 po (43 x 33 x 16 cm) — Inclus dans tous les tarifs',
    carryOnLimit: '21,5 x 15,5 x 9 po (55 x 40 x 23 cm), env. 20 lb (9 kg)',
    checkedLimit: '62 po linéaires (158 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: '20 lb (9 kg) sur PorterReserve et Standard',
    checkedWeightLimit: '50 lb (23 kg)',
    notes: 'Le tarif PorterClassic Basic ne permet qu’un article personnel. Le bagage de cabine standard requiert PorterClassic Standard ou PorterReserve.'
  },
  airtransat: {
    personalLimit: '17 x 12 x 5 po (43 x 31 x 13 cm) — gratuit sous le siège',
    carryOnLimit: '20 x 15,7 x 9 po (51 x 40 x 23 cm), roulettes et poignées incluses',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg)',
    carryOnWeightLimit: 'Aucune limite numérique stricte en cabine (doit être hissé seul dans le coffre)',
    checkedWeightLimit: '50 lb (23 kg) ; Classe Club permet 2 x 70 lb (32 kg)',
    notes: 'Transporteur loisirs reliant le Canada à l’Europe, aux É.-U. et aux Caraïbes. Les dimensions du gabarit de cabine sont strictement de 51 x 40 x 23 cm.'
  },
  flair: {
    personalLimit: '17 x 13 x 6 po (43 x 33 x 15 cm), max 15,5 lb (7 kg) — GRATUIT',
    carryOnLimit: '21,5 x 15,5 x 9 po (55 x 40 x 23 cm), max 22 lb (10 kg) — FRAIS APPLICABLES',
    checkedLimit: '62 po linéaires (158 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: 'Limite stricte de 22 lb (10 kg)',
    checkedWeightLimit: '50 lb (23 kg)',
    notes: 'Transporteur canadien à très bas prix. Gabarits de vérification strictement contrôlés à la porte.'
  },
  britishairways: {
    personalLimit: '16 x 12 x 6 po (40 x 30 x 15 cm) jusqu’à 50 lb (23 kg)',
    carryOnLimit: '22 x 18 x 10 po (56 x 45 x 25 cm) jusqu’à 50 lb (23 kg)',
    checkedLimit: '35,5 x 29,5 x 16 po (90 x 75 x 43 cm), 50 lb (23 kg)',
    carryOnWeightLimit: '50 lb (23 kg) par bagage — très généreux !',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70 lb (32 kg) Club World / Première',
    notes: 'L’une des franchises de poids en cabine les plus généreuses d’Europe : 23 kg (50 lb) pour le bagage de cabine et l’article personnel.'
  },
  airfrance: {
    personalLimit: '15,7 x 11,8 x 5,8 po (40 x 30 x 15 cm)',
    carryOnLimit: '21,6 x 13,7 x 9,8 po (55 x 35 x 25 cm)',
    checkedLimit: '62,2 po linéaires (158 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: 'Poids combiné bagage de cabine + article personnel : 26,4 lb (12 kg)',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70,5 lb (32 kg) Affaires',
    notes: 'Attention : la limite de 12 kg (26,4 lb) s’applique au poids COMBINÉ du bagage de cabine et de l’article personnel.'
  },
  lufthansa: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm)',
    carryOnLimit: '21,6 x 15,7 x 9 po (55 x 40 x 23 cm), max 17,6 lb (8 kg)',
    checkedLimit: '62 po linéaires (158 cm), max 50 lb (23 kg)',
    carryOnWeightLimit: 'Maximum strict de 17,6 lb (8 kg)',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70,5 lb (32 kg) Affaires',
    notes: 'Les bagages de cabine sont fréquemment pesés aux portes de Francfort, Munich et Zurich. Restez sous 8 kg.'
  },
  ryanair: {
    personalLimit: '15,7 x 11,8 x 7,8 po (40 x 30 x 20 cm) — Doit entrer dans le gabarit',
    carryOnLimit: '21,6 x 15,7 x 7,8 po (55 x 40 x 20 cm), 22 lb (10 kg) — Priorité seulement',
    checkedLimit: 'Option 10 kg ou 20 kg, max 31,8 x 47 x 47 po',
    carryOnWeightLimit: '22 lb (10 kg) avec billet Embarquement Prioritaire',
    checkedWeightLimit: 'Choix de 10 kg (22 lb) ou 20 kg (44 lb)',
    notes: 'Les billets standard n’incluent QU’un petit article personnel sous le siège. Gabarits rigides contrôlés à la porte.'
  },
  easyjet: {
    personalLimit: '17,7 x 14,1 x 7,8 po (45 x 36 x 20 cm), max 33 lb (15 kg) — GRATUIT',
    carryOnLimit: '22 x 17,7 x 9,8 po (56 x 45 x 25 cm), max 33 lb (15 kg) — Upfront / Extra Legroom seulement',
    checkedLimit: 'Total 108 po linéaires (275 cm), standard 50 lb (23 kg)',
    carryOnWeightLimit: '33 lb (15 kg) — doit pouvoir être hissé seul',
    checkedWeightLimit: 'Standard 23 kg (50 lb) ; option 15 kg ou 32 kg',
    notes: 'Tous les passagers ont 1 sac gratuit sous le siège. Le grand bagage en coffre requiert un siège Plus ou Speedy Boarding.'
  },
  turkish: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm), max 8,8 lb (4 kg)',
    carryOnLimit: '21,6 x 15,7 x 9 po (55 x 40 x 23 cm), max 17,6 lb (8 kg)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) Économie ; 70 lb Affaires',
    carryOnWeightLimit: '17,6 lb (8 kg) en Économie ; 2 x 8 kg en Affaires',
    checkedWeightLimit: '23 kg (50 lb) Économie (Concept à la pièce : 2 x 23 kg sur les liaisons Amériques)',
    notes: 'Dessert plus de pays que toute autre compagnie. Le poids est strictement vérifié à la plaque tournante d’Istanbul.'
  },
  iberia: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm) — sous le siège avant',
    carryOnLimit: '22 x 15,7 x 9,8 po (56 x 40 x 25 cm), max 22 lb (10 kg)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg)',
    carryOnWeightLimit: '22 lb (10 kg) Touriste ; 30 lb (14 kg) Affaires',
    checkedWeightLimit: '50 lb (23 kg) standard',
    notes: 'Transporteur national d’Espagne. Dimensions de cabine généreuses sur les longs courriers vers l’Amérique latine.'
  },
  sas: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm) — sous le siège (max 18 L)',
    carryOnLimit: '21,6 x 15,7 x 9 po (55 x 40 x 23 cm), max 17,6 lb (8 kg)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg)',
    carryOnWeightLimit: 'Maximum 17,6 lb (8 kg) (exclu sur Go Light sauf ajout)',
    checkedWeightLimit: '50 lb (23 kg) SAS Go ; 70 lb (32 kg) SAS Affaires',
    notes: 'Les tarifs SAS Go Light excluent le bagage de cabine en coffre (article personnel sous le siège uniquement sauf option payante) ; SAS Go Standard+ inclut le bagage de cabine.'
  },
  virginatlantic: {
    personalLimit: '1 article (sac à main ou petit sac à dos) à glisser sous le siège',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm), max 22 lb (10 kg)',
    checkedLimit: '35,5 x 29,5 x 17 po (90 x 75 x 43 cm), 50 lb (23 kg)',
    carryOnWeightLimit: '22 lb (10 kg) Économie et Privilège ; 2 x 26 lb (12 kg) Upper Class',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70 lb (32 kg) Upper Class',
    notes: 'Les tarifs Economy Light n’autorisent que les bagages à main. La limite de 10 kg en cabine est strictement contrôlée à Londres Heathrow.'
  },
  itaairways: {
    personalLimit: '14,1 x 11,8 x 3,9 po (36 x 30 x 10 cm) — sac à main ou mallette',
    carryOnLimit: '21,6 x 13,7 x 9,8 po (55 x 35 x 25 cm), max 17,6 lb (8 kg)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg)',
    carryOnWeightLimit: 'Maximum 17,6 lb (8 kg)',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70,5 lb (32 kg) Affaires',
    notes: 'Transporteur national d’Italie. Bagage de cabine strictement limité à 8 kg et devant entrer dans le gabarit supérieur.'
  },
  tap: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm) jusqu’à 4,4 lb (2 kg)',
    carryOnLimit: '21,6 x 15,7 x 9,8 po (55 x 40 x 25 cm), max 22 lb (10 kg)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg)',
    carryOnWeightLimit: '22 lb (10 kg) Économie ; 2 pièces jusqu’à 16 kg au total en Classe Executive',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70 lb (32 kg) Executive',
    notes: 'Grande porte transatlantique vers l’Europe et le Brésil via la plaque tournante de Lisbonne.'
  },
  finnair: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm) sous le siège',
    carryOnLimit: '21,6 x 15,7 x 9 po (55 x 40 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg)',
    carryOnWeightLimit: 'Bagage de cabine + article personnel combinés : 17,6 lb (8 kg) sur Superlight/Classic',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70 lb (32 kg) Affaires',
    notes: 'Relie l’Europe et l’Asie via Helsinki. Les billets Superlight n’incluent que le petit sac sous le siège.'
  },
  wizzair: {
    personalLimit: '15,7 x 11,8 x 7,8 po (40 x 30 x 20 cm), max 22 lb (10 kg) — GRATUIT',
    carryOnLimit: '21,6 x 15,7 x 9 po (55 x 40 x 23 cm), max 22 lb (10 kg) — WIZZ Priority requis',
    checkedLimit: 'Choix de paliers 10 kg, 20 kg, 26 kg ou 32 kg (max 58 x 46 x 67 po)',
    carryOnWeightLimit: '22 lb (10 kg) avec WIZZ Priority',
    checkedWeightLimit: 'Paliers de 10 kg jusqu’à 32 kg',
    notes: 'Leader à bas prix en Europe centrale et orientale. Gabarits strictement contrôlés à la porte.'
  },
  singapore: {
    personalLimit: '15,7 x 11,8 x 3,9 po (40 x 30 x 10 cm) — sac à main ou sac photo',
    carryOnLimit: 'Longueur + largeur + hauteur ≤ 45,2 po (115 cm), max 15,4 lb (7 kg)',
    checkedLimit: '62 po linéaires (158 cm), 55 lb (25 kg) ou 66 lb (30 kg) selon le tarif',
    carryOnWeightLimit: 'Strictement 15,4 lb (7 kg) par pièce (1 en Économie, 2 en Affaires/Première)',
    checkedWeightLimit: '25–30 kg (55–66 lb) Économie ; 40 kg (88 lb) Affaires',
    notes: 'Les bagages à main sont pesés au comptoir d’enregistrement ; limite stricte de 7 kg.'
  },
  ana: {
    personalLimit: '1 article personnel (sac à main, caméra, ordinateur) à glisser sous le siège',
    carryOnLimit: '22 x 16 x 10 po (55 x 40 x 25 cm), total 45 po linéaires, max 22 lb (10 kg)',
    checkedLimit: '62 po linéaires (158 cm), 2 pièces jusqu’à 50 lb (23 kg) chacune en Économie !',
    carryOnWeightLimit: '22 lb (10 kg) poids combiné du bagage de cabine et de l’article personnel',
    checkedWeightLimit: '2 bagages enregistrés GRATUITS (23 kg / 50 lb chacun) en Économie internationale !',
    notes: 'Franchise internationale exceptionnelle : 2 bagages gratuits jusqu’à 50 lb chacun pour tous les passagers Économie.'
  },
  japanairlines: {
    personalLimit: '1 petit sac personnel, sac d’ordinateur ou mallette',
    carryOnLimit: '22 x 16 x 10 po (55 x 40 x 25 cm), max 22 lb (10 kg)',
    checkedLimit: '2 pièces jusqu’à 50 lb (23 kg) chacune gratuites sur les vols internationaux',
    carryOnWeightLimit: '22 lb (10 kg) poids combiné en cabine',
    checkedWeightLimit: '2 bagages GRATUITS jusqu’à 50 lb (23 kg) chacun en Économie ; 3 x 70 lb en Affaires',
    notes: 'Comme ANA, JAL offre 2 bagages enregistrés gratuits de 50 lb sur les vols transpacifiques et internationaux.'
  },
  cathaypacific: {
    personalLimit: '15,7 x 11,8 x 6 po (40 x 30 x 15 cm) à placer sous le siège',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm), max 15,4 lb (7 kg)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) Économie (concept à 2 pièces)',
    carryOnWeightLimit: '15,4 lb (7 kg) Économie ; 22 lb (10 kg) Économie Privilège ; 27,5 lb Affaires',
    checkedWeightLimit: '23 kg (50 lb) Économie ; 32 kg (70 lb) Affaires',
    notes: 'Transporteur national de Hong Kong. Les bagages de cabine sont pesés à la porte d’embarquement à l’aéroport HKG.'
  },
  koreanair: {
    personalLimit: '1 petit article personnel (sac d’ordinateur, sac à main)',
    carryOnLimit: '21,6 x 15,7 x 7,8 po (55 x 40 x 20 cm), max 22 lb (10 kg) au total',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) sur les vols internationaux',
    carryOnWeightLimit: '22 lb (10 kg) Économie (total avec article personnel) ; 40 lb (18 kg) Prestige',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 2 x 70 lb (32 kg) Classe Prestige',
    notes: 'La somme des 3 dimensions du bagage de cabine ne doit pas dépasser 45 po (115 cm).'
  },
  evaair: {
    personalLimit: '16 x 12 x 4 po (40 x 30 x 10 cm), max 11 lb (5 kg)',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm), max 15,4 lb (7 kg)',
    checkedLimit: '62 po linéaires (158 cm), 2 pièces jusqu’à 50 lb (23 kg) chacune en Économie',
    carryOnWeightLimit: '15,4 lb (7 kg) en Économie ; 2 pièces de 7 kg en Royal Laurel',
    checkedWeightLimit: '2 x 23 kg (50 lb) sur les vols transpacifiques vers l’Amérique du Nord',
    notes: 'Gabarits rigides vérifiés aux portes de départ de Taipei Taoyuan.'
  },
  emirates: {
    personalLimit: 'Sac à main ou petite mallette jusqu’à 18 x 14 x 8 po',
    carryOnLimit: '22 x 15 x 8 po (55 x 38 x 20 cm), max 15,4 lb (7 kg)',
    checkedLimit: 'Concept à la pièce : 2 bagages jusqu’à 50 lb (23 kg) chacun en Économie',
    carryOnWeightLimit: '15,4 lb (7 kg) Économie ; 2 bagages de 7 kg en Affaires',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70 lb (32 kg) Affaires / Première',
    notes: 'Limite stricte de 7 kg (15,4 lb) en cabine pesée au comptoir d’enregistrement en Économie.'
  },
  qantas: {
    personalLimit: '1 petit article (sac à main, étui d’ordinateur) à glisser sous le siège',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm), max 15,4 lb (7 kg) par pièce',
    checkedLimit: '62 po linéaires (158 cm), 66 lb (30 kg) au total ou 2 x 50 lb (23 kg)',
    carryOnWeightLimit: 'Limite stricte de 15,4 lb (7 kg) sur les vols intérieurs australiens et internationaux',
    checkedWeightLimit: '30 kg (66 lb) Économie ; 40 kg (88 lb) Affaires',
    notes: 'Les portes intérieures australiennes pèsent strictement les bagages de cabine. Restez sous 7 kg !'
  },
  qatarairways: {
    personalLimit: '1 article personnel (sac à main, petite mallette) à glisser sous le siège',
    carryOnLimit: '20 x 15 x 10 po (50 x 37 x 25 cm), max 15,4 lb (7 kg)',
    checkedLimit: 'Concept à la pièce : 2 bagages jusqu’à 50 lb (23 kg) chacun vers/depuis les Amériques ; 30 kg au poids ailleurs',
    carryOnWeightLimit: '15,4 lb (7 kg) Économie ; 2 bagages jusqu’à 33 lb (15 kg) Affaires / Première',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70 lb (32 kg) Affaires',
    notes: 'Plaque tournante primée Hamad International. Bagage de cabine strictement limité à 7 kg en Économie.'
  },
  etihad: {
    personalLimit: '1 article personnel (mallette, sac à main) jusqu’à 11 lb (5 kg)',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm), max 15,4 lb (7 kg)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) Économie (franchise 2 bagages vers les É.-U.)',
    carryOnWeightLimit: '15,4 lb (7 kg) Économie ; 26,5 lb (12 kg) Affaires',
    checkedWeightLimit: '23 kg (50 lb) Économie ; 32 kg (70 lb) Affaires',
    notes: 'L’aéroport d’Abou Dabi offre le prédédouanement américain (US CBP).'
  },
  airindia: {
    personalLimit: '1 article personnel (sac d’ordinateur, sac à main, couverture) max 6,6 lb (3 kg)',
    carryOnLimit: '21,6 x 15,7 x 7,8 po (55 x 40 x 20 cm), max 15,4 lb (7 kg)',
    checkedLimit: '62 po linéaires (158 cm), 2 pièces jusqu’à 50 lb (23 kg) chacune vers les É.-U.',
    carryOnWeightLimit: '15,4 lb (7 kg) Économie ; 26,4 lb (12 kg) Executive',
    checkedWeightLimit: '2 x 23 kg (50 lb) Économie sur les vols long-courriers',
    notes: 'Membre Star Alliance. Le poids des bagages à main est strictement vérifié à l’enregistrement.'
  },
  asiana: {
    personalLimit: '1 petit article personnel à placer sous le siège avant',
    carryOnLimit: 'Total 3 dimensions 45 po (115 cm), max 22 lb (10 kg)',
    checkedLimit: '62 po linéaires (158 cm), 2 bagages jusqu’à 50 lb (23 kg) chacun vers les Amériques',
    carryOnWeightLimit: '22 lb (10 kg) Économie ; 2 bagages de 10 kg en Affaires',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70 lb (32 kg) Affaires',
    notes: 'Limite généreuse de 10 kg (22 lb) en cabine par rapport à la moyenne asiatique de 7 kg.'
  },
  vietnamairlines: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm) jusqu’à 6,6 lb (3 kg)',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg)',
    carryOnWeightLimit: 'Bagage de cabine + accessoire combinés : 26,4 lb (12 kg) Économie ; 40 lb (18 kg) Affaires',
    checkedWeightLimit: '50 lb (23 kg) Économie ; 70 lb (32 kg) Affaires',
    notes: 'Membre SkyTeam. La limite combinée de 12 kg en cabine est strictement contrôlée aux portes de Hanoï et Hô Chi Minh-Ville.'
  },
  ethiopian: {
    personalLimit: '1 petit sac à main, mallette ou sac d’ordinateur sous le siège',
    carryOnLimit: '21,6 x 15,7 x 9 po (55 x 40 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 2 bagages gratuits jusqu’à 50 lb (23 kg) chacun (concept à la pièce Amérique du Nord)',
    carryOnWeightLimit: '15,4 lb (7 kg) Économie (1 pièce) ; 2 x 15,4 lb (7 kg) Cloud Nine Affaires',
    checkedWeightLimit: '50 lb (23 kg) Économie (2 pièces) ; 70 lb (32 kg) Cloud Nine Affaires (2–3 pièces)',
    notes: 'Plaque tournante Star Alliance à Addis-Abeba (ADD). Les vols Amérique du Nord incluent 2 bagages enregistrés gratuits de 23 kg en Économie.'
  },
  aerlingus: {
    personalLimit: '10 x 13 x 8 po (25 x 33 x 20 cm) petit article personnel gratuit sur tous les tarifs',
    carryOnLimit: '21,5 x 15,5 x 9,5 po (55 x 40 x 24 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) — 1 gratuit sur Transatlantique Smart/Flex',
    carryOnWeightLimit: '22 lb (10 kg) réseau principal (gratuit Transatlantique et Plus/Advantage ; 9,99 € en ligne / 35 € porte Europe Saver) ; 15,4 lb (7 kg) Regional',
    checkedWeightLimit: '50 lb (23 kg) Transatlantique Smart/Flex (1 gratuit) ; Saver exclut le bagage enregistré (75 €)',
    notes: 'Plaque tournante à Dublin (DUB) avec prédédouanement américain. Sur Europe Saver, payez le bagage de 10 kg à l’avance pour l’apporter en cabine.'
  },
  lot: {
    personalLimit: '15,7 x 13,7 x 4,7 po (40 x 35 x 12 cm), max 4,4 lb (2 kg) — sac à main ou sac d’ordinateur',
    carryOnLimit: '21,6 x 15,7 x 9 po (55 x 40 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) — 1 gratuit sur long-courrier Standard/Flex',
    carryOnWeightLimit: '17,6 lb (8 kg) Économie et Économie Privilège (1 pièce) ; 2 x 9 kg (20 lb) Affaires',
    checkedWeightLimit: '50 lb (23 kg) Économie Standard/Flex ; Saver exclut le bagage enregistré ; Affaires 2 x 70 lb (32 kg)',
    notes: 'Transporteur Star Alliance via Varsovie (WAW). Les vols long-courriers Standard et Flex incluent 1 bagage enregistré gratuit de 23 kg.'
  },
  icelandair: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm) — petit sac sous le siège',
    carryOnLimit: '21,6 x 15,7 x 7,8 po (55 x 40 x 20 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) — 1 gratuit sur Standard/Flex',
    carryOnWeightLimit: '22 lb (10 kg) gratuit sur TOUS les tarifs Économie (Light, Standard, Flex) ; 2 pièces en Saga Premium',
    checkedWeightLimit: '50 lb (23 kg) Standard/Flex (1 gratuit) ; Economy Light exclut le bagage enregistré (60–70 $)',
    notes: 'Chaque billet Icelandair — y compris Economy Light — inclut un bagage de cabine gratuit de 10 kg en plus de l’article personnel.'
  },
  philippineairlines: {
    personalLimit: '18 x 14 x 8 po (45 x 35 x 20 cm) sac à main ou sac d’ordinateur (inclus dans la limite cabine de 7 kg)',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 2 bagages gratuits sur les liaisons É.-U./Canada à la pièce',
    carryOnWeightLimit: '15,4 lb (7 kg) stricte en cabine en Économie, Économie Privilège et Affaires',
    checkedWeightLimit: '50 lb (23 kg) Supersaver/Saver ; 55 lb (25 kg) Value/Flex ; 70 lb (32 kg) Affaires',
    notes: 'Les vols transpacifiques É.-U. et Canada incluent 2 bagages enregistrés gratuits en Économie (23 kg Supersaver/Saver ; 25 kg Value/Flex).'
  },
  aeromexico: {
    personalLimit: '1 article personnel sous le siège (sac à dos, sac d’ordinateur ou sac à main) gratuit sur tous les tarifs',
    carryOnLimit: '21,5 x 15,7 x 10 po (55 x 40 x 25 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) Économie — 1er bagage payant sur Basic/Classic É.-U./CA–Mexique',
    carryOnWeightLimit: '22 lb (10 kg) combinés sur Basic ; 33 lb (15 kg) combinés sur Classic, AM Plus et Premier',
    checkedWeightLimit: '50 lb (23 kg) Économie (0 gratuit É.-U./CA–Mexique Basic/Classic ; 1 gratuit Europe/Asie/Amérique du Sud) ; 70 lb (32 kg) Premier',
    notes: 'Le poids combiné s’applique au bagage de cabine + article personnel réunis (10 kg Basic, 15 kg Classic/AM Plus).'
  },
  copa: {
    personalLimit: '17 x 10 x 9 po (43 x 25 x 22 cm) — se glisse sous le siège devant vous',
    carryOnLimit: '22 x 14 x 10 po (56 x 36 x 26 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) — 1 gratuit sur Economy Classic',
    carryOnWeightLimit: '22 lb (10 kg) gratuit sur TOUS les tarifs y compris Economy Basic',
    checkedWeightLimit: '50 lb (23 kg) Classic (1 gratuit) ; Basic 40 $ 1er bagage ; Full 2 gratuits ; Affaires 2 x 70 lb (32 kg)',
    notes: 'Plaque tournante Star Alliance à Panama City (PTY). Le bagage de cabine jusqu’à 10 kg est gratuit sur chaque tarif y compris Economy Basic.'
  },
  latam: {
    personalLimit: '17,8 x 13,8 x 7,9 po (45 x 35 x 20 cm), max 22 lb (10 kg) gratuit sur tous les tarifs',
    carryOnLimit: '21,7 x 13,8 x 9,8 po (55 x 35 x 25 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) — 1 gratuit sur Standard/Full É.-U./Canada–Amérique du Sud',
    carryOnWeightLimit: '26,4 lb (12 kg) Économie Light/Standard/Full (Basic exclut le coffre supérieur) ; 35 lb (16 kg) Privilège',
    checkedWeightLimit: '50 lb (23 kg) Standard/Full (1 gratuit Amérique du Nord–Amérique du Sud) ; Basic et Light facturent en sus',
    notes: 'Les tarifs LATAM Basic n’autorisent qu’un article personnel sous le siège ; Light, Standard et Full permettent un bagage de cabine de 12 kg.'
  },
  avianca: {
    personalLimit: '18 x 14 x 8 po (45 x 35 x 20 cm) gratuit sur tous les tarifs y compris Basic et Light',
    carryOnLimit: '22 x 14 x 10 po (55 x 35 x 25 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) — 1 gratuit sur Classic/Flex Amérique du Nord–Amérique du Sud',
    carryOnWeightLimit: '22 lb (10 kg) Classic et Flex (Basic et Light excluent le bagage en coffre sauf achat)',
    checkedWeightLimit: '50 lb (23 kg) Classic et Flex (1 gratuit) ; Affaires 2 x 70 lb (32 kg)',
    notes: 'Transporteur Star Alliance via Bogotá (BOG). Les tarifs Basic et Light n’incluent qu’un sac personnel sous le siège.'
  },
  airchina: {
    personalLimit: '1 petit sac à main, mallette ou sac d’ordinateur sous le siège',
    carryOnLimit: '21,6 x 15,7 x 7,8 po (55 x 40 x 20 cm)',
    checkedLimit: '62 po linéaires (158 cm), 1–2 bagages gratuits jusqu’à 50 lb (23 kg) en concept à la pièce Amérique du Nord',
    carryOnWeightLimit: '11 lb (5 kg) limite stricte en Économie (1 pièce) ; Première/Affaires 2 x 17,6 lb (8 kg)',
    checkedWeightLimit: '50 lb (23 kg) Économie (1–2 pièces Amérique du Nord) ; 70 lb (32 kg) Affaires/Première (2 pièces)',
    notes: 'Plafond très strict de 5 kg (11 lb) en cabine en Économie — profitez des bagages enregistrés gratuits ou surveillez vos appareils électroniques.'
  },
  chinasouthern: {
    personalLimit: '1 petit sac à main, sac d’ordinateur ou achat hors taxes sous le siège',
    carryOnLimit: '21,6 x 15,7 x 7,8 po (55 x 40 x 20 cm)',
    checkedLimit: '62 po linéaires (158 cm), 2 bagages gratuits jusqu’à 50 lb (23 kg) sur Standard/Flex Amérique du Nord',
    carryOnWeightLimit: '17,6 lb (8 kg) Économie et Économie Privilège (1 pièce) ; Affaires/Première 2 x 8 kg',
    checkedWeightLimit: '50 lb (23 kg) Standard/Flex (2 gratuits Amérique du Nord ; Saver 1 pièce ; Light 0) ; Affaires 2 x 70 lb (32 kg)',
    notes: 'Les billets transpacifiques Standard et Flex vers l’Amérique du Nord incluent 2 bagages enregistrés gratuits de 23 kg.'
  },
  chinaeastern: {
    personalLimit: '1 petit article personnel (sac à main, étui d’ordinateur, petit sac à dos) sous le siège',
    carryOnLimit: '21,6 x 15,7 x 7,8 po (55 x 40 x 20 cm)',
    checkedLimit: '62 po linéaires (158 cm), 1–2 bagages gratuits jusqu’à 50 lb (23 kg) sur Standard/Flex Amérique du Nord',
    carryOnWeightLimit: '17,6 lb (8 kg) Économie (1 pièce) ; Affaires/Première 2 x 17,6 lb (8 kg)',
    checkedWeightLimit: '50 lb (23 kg) Standard/Flex (1–2 gratuits Amérique du Nord ; Basic 0) ; Affaires/Première 2 x 70 lb (32 kg)',
    notes: 'Plaque tournante SkyTeam à Shanghai (PVG). Standard/Flex inclut 1–2 bagages gratuits de 23 kg ; Basic exclut les bagages enregistrés.'
  },
  chinaairlines: {
    personalLimit: '16 x 12 x 6 po (40 x 30 x 15 cm) — sac à main, étui mince d’ordinateur ou sac photo',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 2 bagages gratuits jusqu’à 50 lb (23 kg) sur Basic/Standard/Flex É.-U./Canada/Europe',
    carryOnWeightLimit: '15,4 lb (7 kg) Économie et Économie Privilège ; Affaires 1–2 x 7 kg',
    checkedWeightLimit: '50 lb (23 kg) Basic/Standard/Flex (2 gratuits É.-U./Canada/Europe ; Discount 1 pièce) ; Affaires 2 x 70 lb (32 kg)',
    notes: 'Transporteur SkyTeam basé à Taipei (TPE). Les tarifs Basic, Standard et Flex transpacifiques et Europe incluent 2 bagages de 23 kg gratuits.'
  },
  indigo: {
    personalLimit: '1 petit sac (sac à main ou sac d’ordinateur) max 6,6 lb (3 kg) sous le siège',
    carryOnLimit: '21,6 x 13,8 x 9,8 po (55 x 35 x 25 cm, max 115 cm au total)',
    checkedLimit: '62 po linéaires (158 cm) — Concept au poids : intérieur Inde 33 lb (15 kg) ; International 44–66 lb (20–30 kg)',
    carryOnWeightLimit: '15,4 lb (7 kg) stricte en cabine (plus jusqu’à 3 kg pour le sac personnel)',
    checkedWeightLimit: '33 lb (15 kg) intérieur Saver/Flexi (25 kg Super 6E ; 0 kg Lite) ; 44–66 lb (20–30 kg) international ; max 70 lb (32 kg)/bagage',
    notes: 'La plus grande compagnie d’Inde fonctionne au concept au poids. Les tarifs intérieurs Lite excluent les bagages en soute gratuits ; l’international inclut 20–30 kg.'
  },
  airasia: {
    personalLimit: '15,7 x 11,8 x 3,9 po (40 x 30 x 10 cm) — sac à main, sac d’ordinateur ou petit sac à dos sous le siège',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm)',
    checkedLimit: '119 x 81 x 119 cm, max 70 lb (32 kg) par pièce (concept au poids prépayé 20–40 kg)',
    carryOnWeightLimit: '15,4 lb (7 kg) combinés (total bagage de cabine + article personnel)',
    checkedWeightLimit: 'Paliers prépayés (20 / 25 / 30 / 40 kg ; Value Pack inclut 20 kg) ; max 70 lb (32 kg) par pièce',
    notes: 'Transporteur à bas prix appliquant strictement un plafond combiné de 7 kg (15,4 lb) pour la cabine et l’article personnel.'
  },
  thaiairways: {
    personalLimit: '15 x 10 x 5 po (37,5 x 25 x 12,5 cm), max 3,3 lb (1,5 kg) — sac à main, manteau ou étui mince',
    carryOnLimit: '22 x 18 x 10 po (56 x 45 x 25 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) Économie Saver/Standard (Flexi/Full Flex 30–35 kg)',
    carryOnWeightLimit: '15,4 lb (7 kg) Économie et Royal Silk Affaires (1 pièce) ; article personnel max 1,5 kg',
    checkedWeightLimit: '50 lb (23 kg) Saver/Standard (30–35 kg Flexi ; É.-U./Canada à la pièce 2 x 23 kg) ; Affaires 2 x 70 lb (32 kg)',
    notes: 'Compagnie nationale Star Alliance à Bangkok (BKK). Saver/Standard inclut 23 kg (2 x 23 kg vers les Amériques).'
  },
  malaysiaairlines: {
    personalLimit: '1 petit article personnel (sac à main, sac d’ordinateur ou mallette) à glisser sous le siège devant vous',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm) — Economy Lite 10 kg, Basic 20–25 kg, Flex 35 kg (max 32 kg/pièce)',
    carryOnWeightLimit: '15,4 lb (7 kg) combinés Économie (Affaires 2 pièces jusqu’à 14 kg au total)',
    checkedWeightLimit: 'Concept au poids (Lite 10 kg, Basic 20–25 kg, Flex 35 kg ; Affaires 40 kg) ; max 70 lb (32 kg)/pièce',
    notes: 'Transporteur oneworld à Kuala Lumpur (KUL) utilisant le concept au poids (concept à la pièce sur les vols Amériques).'
  },
  egyptair: {
    personalLimit: '1 petit article personnel (sac à main, mallette mince ou sac d’ordinateur) sous le siège',
    carryOnLimit: '21,7 x 15,7 x 9,1 po (55 x 40 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 1–2 bagages gratuits jusqu’à 50 lb (23 kg) en Économie (2 x 23 kg Amérique du Nord)',
    carryOnWeightLimit: '17,6 lb (8 kg) Économie (1 pièce) ; Affaires 2 pièces jusqu’à 8 kg chacune',
    checkedWeightLimit: '50 lb (23 kg) Économie (1 pièce régional/Europe ; 2 pièces Amérique du Nord) ; Affaires 2 x 70 lb (32 kg)',
    notes: 'Transporteur Star Alliance au Caire (CAI). Les tarifs transatlantiques Amérique du Nord incluent 2 bagages gratuits de 23 kg.'
  },
  royalairmaroc: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm), max 4,4 lb (2 kg) — sac à main ou étui mince sous le siège',
    carryOnLimit: '21,7 x 15,7 x 9,8 po (55 x 40 x 25 cm)',
    checkedLimit: '80 po linéaires (203 cm), 50 lb (23 kg) Économie Classic (2 x 23 kg Amérique du Nord/Transatlantique)',
    carryOnWeightLimit: '22 lb (10 kg) bagage de cabine plus 4,4 lb (2 kg) article personnel',
    checkedWeightLimit: '50 lb (23 kg) Classic (1 pièce UE/Maghreb ; 2 pièces Amérique du Nord ; Essential 0) ; Affaires 2 x 70 lb (32 kg)',
    notes: 'Transporteur oneworld à Casablanca (CMN). Les tarifs Classic Amérique du Nord incluent 2 bagages gratuits de 23 kg ; Essential exclut la soute.'
  },
  saudia: {
    personalLimit: '1 article personnel (sac à main, petite mallette ou sac d’ordinateur) sous le siège',
    carryOnLimit: '22 x 18 x 10 po (56 x 45 x 25 cm)',
    checkedLimit: '62 po linéaires (158 cm), 1–2 bagages gratuits jusqu’à 50 lb (23 kg) Guest Standard/Flex (É.-U./Canada 2 x 23 kg)',
    carryOnWeightLimit: '15,4 lb (7 kg) Guest Class (1 pièce) ; Affaires/Première 2 x 15,4 lb (7 kg) + housse à vêtements',
    checkedWeightLimit: '50 lb (23 kg) Guest Standard/Flex (Basic promo 0 sur certaines liaisons) ; Affaires/Première 2 x 70 lb (32 kg)',
    notes: 'Transporteur SkyTeam à Djeddah/Riyad. Guest Standard et Flex É.-U./Canada incluent 2 bagages gratuits de 23 kg ; Affaires 2 x 32 kg.'
  },
  airnewzealand: {
    personalLimit: '13,8 x 11,8 x 5,9 po (35 x 30 x 15 cm) — petit sac à main ou sac d’ordinateur gratuit sous le siège',
    carryOnLimit: '21,7 x 15,7 x 9 po (55 x 40 x 23 cm, max 118 cm linéaires)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) Économie Standard / Seat+Bag (tarif Seat : 0)',
    carryOnWeightLimit: '15,4 lb (7 kg) Économie et Seat (1 pièce) ; Économie Privilège et Business Premier 2 x 7 kg',
    checkedWeightLimit: '50 lb (23 kg) Économie Standard / Seat+Bag (Seat : 0 ; TheWorks 1–2 pièces ; Privilège/Affaires : 2 x 23 kg)',
    notes: 'Transporteur Star Alliance à Auckland (AKL). Les tarifs Seat excluent la soute ; Seat+Bag et Standard incluent 1 x 23 kg.'
  },
  virginaustralia: {
    personalLimit: '17,7 x 13 x 7,9 po (45 x 33 x 20 cm) — sac à main, sac d’ordinateur ou petit sac à dos sous le siège',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) Économie Choice et Flex (tarif Lite : 0)',
    carryOnWeightLimit: '17,6 lb (8 kg) Économie (Choice/Flex/Lite) ; Classe Affaires 2 pièces jusqu’à 14 kg au total',
    checkedWeightLimit: '50 lb (23 kg) Choice/Flex (1 pièce incluse ; Lite 0) ; Classe Affaires 2 x 70 lb (32 kg)',
    notes: 'Economy Lite exclut les bagages enregistrés gratuits ; Choice et Flex incluent 1 bagage gratuit de 23 kg et 8 kg en cabine.'
  },
  cebupacific: {
    personalLimit: '13,8 x 7,9 x 7,9 po (35 x 20 x 20 cm) — petit sac à main ou sac d’ordinateur sous le siège',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm)',
    checkedLimit: 'Format max 99 x 99 x 99 cm ; paliers prépayés CEB Baggage 20 / 24 / 32 kg (GO Basic sans soute)',
    carryOnWeightLimit: '22 lb (10 kg) combinés en cabine sur vols réactés Cebu Pacific 5J (7 kg sur turbopropulseurs Cebgo DG)',
    checkedWeightLimit: 'GO Basic : 0 kg ; GO Easy / GO Flexi incluent 20 kg prépayés ; max 70 lb (32 kg)/pièce',
    notes: 'Transporteur à bas prix de Manille/Cebu. GO Basic inclut cabine + article personnel (10 kg combinés) ; soute prépayée requise.'
  },
  norwegian: {
    personalLimit: '15,7 x 11,8 x 7,9 po (40 x 30 x 20 cm) — sac sous le siège gratuit sur tous les tarifs',
    carryOnLimit: '21,7 x 15,7 x 9 po (55 x 40 x 23 cm)',
    checkedLimit: '62 po linéaires (250 x 79 x 112 cm max), 50 lb (23 kg) sur LowFare+ (Flex 2 x 23 kg ; LowFare 0)',
    carryOnWeightLimit: '22 lb (10 kg) combinés sur LowFare / LowFare+ (LowFare sans bagage en coffre) ; 33 lb (15 kg) sur Flex',
    checkedWeightLimit: 'LowFare : 0 ; LowFare+ : 1 x 50 lb (23 kg) ; Flex : 2 x 50 lb (23 kg) — max 70 lb (32 kg) avec supplément',
    notes: 'LowFare inclut uniquement le sac sous le siège (40 x 30 x 20 cm) ; bagage en coffre + 23 kg en soute inclus sur LowFare+ et Flex.'
  },
  brussels: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm) — petit sac sous le siège devant vous',
    carryOnLimit: '21,7 x 15,7 x 9 po (55 x 40 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) Économie Classic et Flex (Light/Basic : 0)',
    carryOnWeightLimit: '17,6 lb (8 kg) Économie (1 pièce ; Basic Europe exclut le bagage en coffre) ; Affaires 2 x 8 kg',
    checkedWeightLimit: '50 lb (23 kg) Classic/Flex (Light/Basic : 0) ; Classe Affaires 2 x 70 lb (32 kg)',
    notes: 'Plaque tournante Lufthansa Group à Bruxelles (BRU). Basic intra-Europe exclut la cabine en coffre ; Classic et Flex incluent 1 x 23 kg.'
  },
  aegean: {
    personalLimit: '1 petit article personnel sous le siège (sac à main ou étui mince ; Light limite à 1 pièce en cabine au total)',
    carryOnLimit: '22 x 17,7 x 9,8 po (56 x 45 x 25 cm Airbus ; 55 x 40 x 23 cm Olympic Air)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) ComfortFlex (Light et Flex sans bagage en soute)',
    carryOnWeightLimit: '17,6 lb (8 kg) Économie (Light : 1 valise cabine OU 1 sac personnel ; Flex/ComfortFlex : les deux)',
    checkedWeightLimit: '50 lb (23 kg) ComfortFlex (Light/Flex : 0) ; Classe Affaires 2 x 70 lb (32 kg)',
    notes: 'Transporteur Star Alliance grec. Light autorise 1 seule pièce en cabine (coffre OU sous le siège) ; ComfortFlex inclut 1 x 23 kg en soute.'
  },
  pegasus: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm), max 6,6 lb (3 kg) — gratuit sous le siège sur tous les tarifs',
    carryOnLimit: '21,7 x 15,7 x 9 po (55 x 40 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 44 lb (20 kg) sur Saver / Saver Plus / Comfort Flex (Light : 0)',
    carryOnWeightLimit: '17,6 lb (8 kg) bagage de cabine en coffre (inclus sur Saver+ ; exclu sur Light)',
    checkedWeightLimit: 'Light : 0 ; Saver / Saver Plus / Comfort Flex : 44 lb (20 kg) international (15–20 kg intérieur ; max 32 kg)',
    notes: 'Transporteur à bas prix d’Istanbul (SAW). Light inclut uniquement le sac sous le siège (40 x 30 x 15 cm, 3 kg).'
  },
  flydubai: {
    personalLimit: '13 x 9,8 x 7,9 po (33 x 25 x 20 cm) — sac à main ou sac d’ordinateur sous le siège',
    carryOnLimit: '21,7 x 15 x 7,9 po (55 x 38 x 20 cm)',
    checkedLimit: '29,5 x 21,7 x 13,8 po (75 x 55 x 35 cm), concept au poids 20–40 kg (Lite : 0 kg ; max 32 kg/pièce)',
    carryOnWeightLimit: '15,4 lb (7 kg) combinés Économie (Affaires 2 pièces jusqu’à 14 kg au total)',
    checkedWeightLimit: 'Lite : 0 kg ; Value : 20 kg (30 kg certaines liaisons) ; Flex : 30 kg ; Affaires : 40 kg (max 32 kg/sac)',
    notes: 'Transporteur de Dubaï (DXB) au concept au poids. Lite exclut la soute ; Value/Flex incluent 20–30 kg.'
  },
  airarabia: {
    personalLimit: '13 x 9,8 x 7,9 po (33 x 25 x 20 cm), max 6,6 lb (3 kg) — petit sac à main ou sac d’ordinateur',
    carryOnLimit: '21,7 x 15,7 x 7,9 po (55 x 40 x 20 cm)',
    checkedLimit: '62 po linéaires (158 cm), concept au poids 20–40 kg sur Value/Ultimate (Basic : 0 kg ; max 32 kg/sac)',
    carryOnWeightLimit: '22 lb (10 kg) combinés en cabine (7 kg en coffre + 3 kg sous le siège)',
    checkedWeightLimit: 'Basic : 0 kg ; Value : palier 20 kg ; Ultimate : 30–40 kg (max 32 kg par bagage)',
    notes: 'Transporteur émirati appliquant 10 kg combinés en cabine (7 kg + 3 kg). Basic exclut les bagages enregistrés.'
  },
  gulfair: {
    personalLimit: '1 petit article personnel (sac à main, étui d’ordinateur ou sac hors taxes) sous le siège',
    carryOnLimit: '17,7 x 15,7 x 11,8 po (45 x 40 x 30 cm)',
    checkedLimit: '62 po linéaires (158 cm), 50 lb (23 kg) Économie Light (1 pièce) / Smart et Flex (2 pièces)',
    carryOnWeightLimit: '13,2 lb (6 kg) Économie (1 pièce) ; Falcon Gold Affaires 20 lb (9 kg) + housse',
    checkedWeightLimit: '50 lb (23 kg) Économie (Light 1 pièce ; Smart/Flex 2 pièces) ; Falcon Gold Affaires 2 x 70 lb (32 kg)',
    notes: 'Compagnie du Bahreïn (BAH) avec gabarit cabine compact (45 x 40 x 30 cm / 6 kg) et 1–2 bagages gratuits de 23 kg.'
  },
  zipair: {
    personalLimit: '13,8 x 9,8 x 7,9 po (35 x 25 x 20 cm) — sac à main ou sac d’ordinateur inclus sous le siège',
    carryOnLimit: '15,7 x 9,8 x 7,9 po (40 x 25 x 20 cm)',
    checkedLimit: '80 po linéaires (203 cm), jusqu’à 66 lb (30 kg) par bagage payant (Standard sans soute)',
    carryOnWeightLimit: '15,4 lb (7 kg) combinés gratuits en cabine (extensible en ligne à 12 kg ou 15 kg >24 h)',
    checkedWeightLimit: 'Standard / Flex Biz : 0 inclus (payant jusqu’à 66 lb / 30 kg par sac) ; forfait Value inclut 1 x 30 kg',
    notes: 'Filiale long-courrier de JAL à Tokyo Narita (NRT). Le tarif Standard inclut uniquement 7 kg en cabine ; Value ajoute 1 x 30 kg en soute.'
  },
  jetstar: {
    personalLimit: '1 petit article sous le siège (sac à main ou petit sac ; nouveau gabarit à partir de fév. 2027)',
    carryOnLimit: '22 x 14 x 9 po (56 x 36 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm) / max 70 lb (32 kg) par pièce ; concept au poids 15–40 kg (Starter : 0 kg)',
    carryOnWeightLimit: '15,4 lb (7 kg) combinés Starter/Plus/Max (option +7 kg ; Affaires 2 pièces jusqu’à 14 kg)',
    checkedWeightLimit: 'Starter : 0 kg ; Starter Plus : 20 kg ; Starter Max / Affaires : 30 kg (max 32 kg/sac)',
    notes: 'Filiale à bas prix de Qantas contrôlant strictement les 7 kg combinés à la porte (gabarit sous le siège 40 x 30 x 20 cm dès le 2 fév. 2027).'
  },
  vueling: {
    personalLimit: '15,7 x 11,8 x 7,9 po (40 x 30 x 20 cm) — gratuit sous le siège sur tous les tarifs',
    carryOnLimit: '21,7 x 15,7 x 7,9 po (55 x 40 x 20 cm)',
    checkedLimit: '62 po linéaires (158 cm), paliers de poids 44–55 lb (20–25 kg) (Fly Light sans soute ni coffre)',
    carryOnWeightLimit: '22 lb (10 kg) bagage en coffre (inclus sur Fly/Optima/Fly Grande ; exclu sur Fly Light)',
    checkedWeightLimit: 'Fly Light : 0 ; Fly/Optima : option 25 kg ; Fly Grande : 1 x 25 kg inclus (paliers 15/20/25/30 kg ; max 32 kg)',
    notes: 'Transporteur IAG basé à Barcelone (BCN). Fly Light inclut seulement le sac sous le siège (40 x 30 x 20 cm).'
  },
  condor: {
    personalLimit: '15,7 x 11,8 x 5,9 po (40 x 30 x 15 cm) — petit sac gratuit sous le siège avant',
    carryOnLimit: '21,6 x 15,7 x 9 po (55 x 40 x 23 cm)',
    checkedLimit: '62 po linéaires (158 cm), 44 lb (20 kg) Europe / 50 lb (23 kg) long-courrier sur Économie Classic (Light : 0)',
    carryOnWeightLimit: '17,6 lb (8 kg) combinés Économie (35,2 lb / 16 kg Classe Affaires ; Économie Zero sans coffre)',
    checkedWeightLimit: 'Économie Light/Zero : 0 ; Classic & Flex : 1 x 44 lb (20 kg) Europe / 50 lb (23 kg) long-courrier ; Affaires : 2 x 32 kg',
    notes: 'Transporteur loisirs de Francfort (FRA). Économie Light inclut cabine + article personnel (8 kg combinés) sans bagage en soute ; Classic inclut 1 bagage.'
  }
};

interface FrFeeText {
  feeNotes: string;
  usdEquivalentNote?: string;
  firstCheckedUsdNote?: string;
  secondCheckedUsdNote?: string;
}

const AIRLINE_FEES_FR: Record<string, FrFeeText> = {
  delta: {
    feeNotes: 'Tarifs intérieurs É.-U. Main Cabin et Basic Economy (45 $ 1er, 55 $ 2e) ; Main Cabin Europe/Asie/Amérique du Sud inclut le 1er bagage gratuit. Première / Delta One inclut 2 bagages gratuits jusqu’à 70 lb.'
  },
  american: {
    feeNotes: 'Main Cabin intérieur : 45 $ en ligne (50 $ aéroport) 1er bagage, 55 $ 2e ; Main Cabin Transatlantique/Transpacifique/Amérique du Sud inclut le 1er bagage gratuit. Affaires et Première incluent 2–3 bagages gratuits jusqu’à 70 lb.'
  },
  united: {
    feeNotes: '45 $ 1er bagage prépayé (50 $ aéroport), 55 $ 2e bagage en Main Cabin intérieur ; Économie long-courrier Europe/Asie/Amérique du Sud inclut le 1er bagage gratuit. Basic Economy exclut le bagage de cabine en Amérique du Nord/Soleil (75 $ à la porte), mais l’inclut sur les liaisons long-courriers.'
  },
  southwest: {
    feeNotes: 'Les tarifs Basic/Choice/Choice Preferred facturent 45 $ pour le 1er bagage et 55 $ pour le 2e (3e+ : 150 $). Choice Extra, A-List Preferred, titulaires de carte Rapid Rewards et militaires actifs bénéficient d’exemptions. Le bagage de cabine et l’article personnel demeurent gratuits.'
  },
  jetblue: {
    feeNotes: 'Tarification dynamique hors pointe / pointe sur Amériques Blue, Blue Extra et Blue Basic (env. 50–55 $ 1er bagage prépayé, env. 70–85 $ 2e). Les vols transatlantiques incluent le 1er bagage enregistré gratuit sur tous les tarifs (109 $ 2e hors pointe). Blue Plus inclut 1 bagage gratuit ; Mint inclut 2 bagages gratuits (70 lb).'
  },
  alaska: {
    feeNotes: 'Amérique du Nord Saver/Main Cabin : généralement 35 $ 1er bagage, 45 $ 2e bagage (les tarifs peuvent varier de 35–45 $ / 45–55 $ selon la liaison et la saison). Garantie de livraison des bagages en 20 minutes ; Première Classe inclut 2 bagages gratuits jusqu’à 70 lb.'
  },
  hawaiian: {
    feeNotes: 'Amérique du Nord continental Main Cabin : 45 $ 1er bagage, 55 $ 2e bagage (vols inter-îles Hawaï 30 $ 1er / 40 $ 2e ; Transpacifique Asie/Océanie inclut 2 bagages gratuits). Bagage de cabine plafonné à 25 lb (11,5 kg). Première Classe inclut 2 bagages gratuits (70 lb).'
  },
  spirit: {
    feeNotes: 'POLITIQUE ARCHIVÉE — Spirit Airlines a cessé ses vols le 2 mai 2026. Conservée comme référence historique : bagage de cabine standard env. 45–60 $ ; la limite enregistrée était strictement de 40 lb (41–50 lb +79 $ ; 51–70 lb +125 $).'
  },
  frontier: {
    feeNotes: 'Tarification dynamique très bas prix (selon la liaison et le moment) : bagage de cabine env. 49–60 $+ ; limite de bagage enregistré STRICTEMENT à 40 lb (41–50 lb +75 $+ ; 51–100 lb +100 $). Article personnel 18 x 14 x 8 po gratuit.'
  },
  allegiant: {
    feeNotes: 'Tarification dynamique très bas prix : le bagage de cabine (env. 35 $+ en ligne) et les bagages enregistrés sont payants. Limite standard de bagage enregistré à 50 lb (23 kg) / 80 po linéaires ; suppléments pour excédent de poids au-delà de 50 lb.'
  },
  suncountry: {
    feeNotes: 'Tarification dynamique à bas prix : bagage de cabine (max 35 lb) env. 30–40 $+ en ligne ; 1er bagage enregistré (max 50 lb) env. 35–45 $+ en ligne. Excédent de poids 51–60 lb +60 $ ; 61–70 lb +100 $.'
  },
  aircanada: {
    usdEquivalentNote: 'env. ~33 $ USD (1er bagage Standard/Base) / ~44 $ USD (2e bagage)',
    firstCheckedUsdNote: 'env. ~33 $ USD (45 $ CAD Base/Standard ; 0 $ Flex+)',
    secondCheckedUsdNote: 'env. ~44 $ USD (60 $ CAD)',
    feeNotes: 'Liaisons Amérique du Nord et Soleil : Économie Base et Standard facturent 45 $ CAD 1er bagage / 60 $ CAD 2e (0 $ Flex+ ; Base AN/Soleil article personnel seulement, 65 $ à la porte). Transatlantique, Transpacifique et Amérique du Sud : Standard inclut le 1er bagage gratuit (120 $ 2e), Base inclut le bagage de cabine gratuit (90 $ 1er / 120 $ 2e). Économie Privilège et Affaires incluent 2 bagages jusqu’à 70 lb (32 kg).'
  },
  westjet: {
    usdEquivalentNote: 'env. ~30 $ USD (1er bagage Écono prépayé) / ~44 $ USD (2e bagage)',
    firstCheckedUsdNote: 'env. ~30 $ USD (40 $ CAD Écono prépayé AN ; 0 $ ÉconoFlex et Écono Asie)',
    secondCheckedUsdNote: 'env. ~44 $ USD (60 $ CAD AN / 110 $ CAD Europe et Asie)',
    feeNotes: 'Canada/É.-U./Soleil : Écono env. 40 $ CAD prépayé 1er / 60 $ 2e ; UltraBasic exclut le bagage de cabine (50 $ / 75 $ enregistré). Transatlantique Europe : UltraBasic inclut le bagage de cabine (80 $ / 110 $ enregistré), Écono 45 $ prépayé 1er. Transpacifique Asie : Écono inclut le 1er bagage gratuit (110 $ 2e).'
  },
  porter: {
    usdEquivalentNote: 'env. ~26 $ USD (1er bagage) / ~37 $ USD (2e bagage)',
    feeNotes: 'Amérique du Nord et Soleil : PorterClassic Standard inclut le bagage de cabine + 35 $ / 50 $ enregistré ; Basic exclut le bagage de cabine (article personnel seulement) ; Flexible/Freedom inclut 1 bagage gratuit ; PorterReserve en inclut 2. Les liaisons transatlantiques incluent le bagage de cabine sur Basic (85 $ CAD / 60 € 1er enregistré · 100 $ CAD 2e) et 1 bagage enregistré gratuit sur Standard (100 $ CAD 2e).'
  },
  airtransat: {
    usdEquivalentNote: 'env. ~30 $ USD (1er bagage) / ~41 $ USD (2e bagage)',
    feeNotes: 'Canada/É.-U./Soleil : Éco Budget exclut bagage de cabine et enregistrés (env. 40 $ / 55 $ en ligne ; 62,50 $ Can/É.-U. / 55 $ Sud à l’aéroport) ; Éco Standard inclut le bagage de cabine (40 $ / 55 $ enregistré) ; Éco Flex inclut 1 bagage gratuit. Europe, Pérou et Brésil : Éco Standard/Flex incluent 1 bagage gratuit + cabine ; Éco Budget inclut le bagage de cabine (100 $ 1er / 145 $ 2e <24 h/aéroport).'
  },
  flair: {
    usdEquivalentNote: 'env. ~29 $ USD bagage de cabine / ~36 $ USD 1er bagage',
    feeNotes: 'Tarification dynamique canadienne à très bas prix : le tarif Bare inclut uniquement l’article personnel (7 kg). Le bagage de cabine en coffre (10 kg) commence vers 29–49 $ CAD en ligne (plus cher à l’aéroport) ; bagages enregistrés env. 49–69 $+ CAD en ligne.'
  },
  britishairways: {
    firstCheckedUsdNote: 'Inclus en Économie Standard (Basic sans bagage facture 35 £ / ~45 $ USD)',
    secondCheckedUsdNote: 'env. ~85 $ USD (2e bagage)',
    feeNotes: 'Économie Standard et World Traveller Plus incluent 1–2 bagages enregistrés gratuits (50 lb / 23 kg). Hand Baggage Only (Basic) facture env. 35 £ en Europe ou env. 60 £ (~75 $ USD) en ligne sur les liaisons long-courriers.'
  },
  airfrance_klm: {
    firstCheckedUsdNote: 'Inclus en Standard / Classic (Light facture 30 € Europe / 70 € transatlantique)',
    secondCheckedUsdNote: 'env. ~82 $ USD (75 € Europe / 100 € long-courrier)',
    feeNotes: 'L’économie Standard inclut 1 bagage enregistré gratuit (23 kg). Les tarifs « Light » sans bagage facturent 30 € en ligne en Europe ou 70 € (~75 $ USD) sur les liaisons transatlantiques/long-courriers.'
  },
  lufthansa: {
    firstCheckedUsdNote: 'Inclus en Classic / Flex (Light facture 30 € Europe / 65 € transatlantique)',
    secondCheckedUsdNote: 'env. ~87 $ USD (2e bagage)',
    feeNotes: 'Economy Classic et Flex incluent 1 bagage enregistré gratuit (23 kg). Economy Light facture 30 € en ligne en Europe ou 65 € (~75 $ USD) sur les liaisons transatlantiques/long-courriers.'
  },
  ryanair: {
    usdEquivalentNote: 'env. ~16 $ USD bagage de cabine / ~27 $ USD 1er bagage',
    feeNotes: 'Très bas prix : le tarif standard inclut UNIQUEMENT le petit sac personnel. « Priorité & 2 bagages de cabine » (ajoute la valise à roulettes 10 kg en coffre) coûte 15–25 €. Bagage enregistré 10 kg : 20–25 € ; 20 kg : 30–45 €.'
  },
  easyjet: {
    usdEquivalentNote: 'env. ~20 $ USD bagage de cabine / ~39 $ USD 1er bagage',
    feeNotes: 'Le tarif Basic inclut uniquement un petit sac sous le siège. Le grand bagage de cabine coûte 15–25 £. Bagage en soute 15 kg : 20–30 £ ; 23 kg : 30–40 £ en ligne.'
  },
  turkish: {
    feeNotes: 'Les vols internationaux vers/depuis les Amériques incluent 2 bagages enregistrés gratuits jusqu’à 23 kg chacun. Les tarifs régionaux EcoFly facturent env. 30–50 $ selon la liaison.'
  },
  iberia: {
    firstCheckedUsdNote: 'Inclus en Standard / Optimal (Basic sans options facture 25 € / ~27 $ USD)',
    secondCheckedUsdNote: 'env. ~49 $ USD (2e bagage)',
    feeNotes: 'Les tarifs Standard incluent 1 bagage enregistré gratuit (23 kg). Les tarifs « Basic » sans options facturent 25–35 € en ligne en Europe ou 105 €+ sur les liaisons long-courriers Amériques/Asie. Bagage de cabine + article personnel gratuits.'
  },
  sas: {
    firstCheckedUsdNote: 'Inclus en SAS Go / Standard (Light 30 €+ Europe / 109 € transatlantique)',
    secondCheckedUsdNote: 'env. ~65 $ USD (60 € Europe / 109 € transatlantique)',
    feeNotes: 'SAS Go / Smart inclut 1 bagage enregistré gratuit (23 kg) + bagage de cabine 8 kg. SAS Go Light en Europe autorise seulement l’article sous le siège (30 €+ enregistré) ; sur les liaisons É.-U./Canada/Asie, SAS Go Light inclut le bagage de cabine 8 kg et facture 109 € (125 $ USD) par bagage enregistré.'
  },
  virgin: {
    firstCheckedUsdNote: 'Inclus en Economy Classic / Delight (Economy Light facture ~80 £ / ~100 $ USD)',
    secondCheckedUsdNote: 'env. ~85 $ USD (2e bagage)',
    feeNotes: 'Economy Classic et Delight incluent 1 bagage enregistré gratuit (23 kg / 50 lb). Economy Light sans bagage facture env. 80 £ / 100 $ USD pour ajouter un 1er bagage enregistré (selon la liaison).'
  },
  ita: {
    firstCheckedUsdNote: 'Inclus en Classic Economy (tarif Light facture 30–60 €+ selon la liaison)',
    secondCheckedUsdNote: 'env. ~65 $ USD (2e bagage)',
    feeNotes: 'Classic Economy inclut 1 bagage de 23 kg gratuit. Les tarifs Light excluent les bagages enregistrés (30 € en ligne en Europe ; ~100 € / 120 $ USD en Amérique du Nord/long-courrier). Économie Privilège inclut 2 x 23 kg ; Affaires inclut 2 x 32 kg.'
  },
  tap: {
    firstCheckedUsdNote: 'Inclus en Classic / Plus (Discount 30 €+ Europe / 130 €+ Amérique du Nord)',
    secondCheckedUsdNote: 'env. ~60 $ USD (2e bagage)',
    feeNotes: 'Basic/Classic inclut 1 bagage enregistré gratuit ; le tarif Discount facture 30 €+ en ligne en Europe (plus élevé sur les vols transatlantiques, jusqu’à ~130 € / 160 $ USD à l’aéroport/surpoids). Cabine Économie jusqu’à 10 kg (22 lb) + article personnel 2 kg.'
  },
  finnair: {
    firstCheckedUsdNote: 'Inclus en Classic / Flex (Light 30 € Europe / 90 € transatlantique)',
    secondCheckedUsdNote: 'env. ~65 $ USD (60 € Europe / 105 € transatlantique)',
    feeNotes: 'Classic/Flex inclut 1 bagage enregistré (23 kg ; 2 sur les liaisons Japon). Superlight/Light facture 30 € en ligne en Europe ou 90 € (90 $ USD) 1er / 105 € (110 $ USD) 2e vers l’Amérique du Nord.'
  },
  wizzair: {
    usdEquivalentNote: 'env. ~20 $ USD bagage de cabine / ~27 $ USD 1er bagage',
    feeNotes: 'Très bas prix : article personnel gratuit uniquement (40 x 30 x 20 cm). WIZZ Priority (valise en coffre) coûte 15–25 €. Bagage 10 kg : 20–30 € ; 20 kg : 30–50 € en ligne.'
  },
  singapore: {
    feeNotes: 'Franchise complète généreuse : les vols vers/depuis les É.-U. et le Canada incluent 2 bagages enregistrés GRATUITS jusqu’à 23 kg (50 lb) chacun. 3e bagage env. 150–200 $.'
  },
  ana: {
    feeNotes: 'L’Économie internationale inclut 2 bagages enregistrés GRATUITS jusqu’à 23 kg (50 lb) chacun. Économie Privilège : 2 bagages gratuits ; Affaires : 2 bagages jusqu’à 32 kg (70 lb).'
  },
  jal: {
    feeNotes: 'L’Économie internationale et l’Économie Privilège incluent 2 bagages enregistrés GRATUITS jusqu’à 23 kg (50 lb) chacun. Classe Affaires inclut 3 bagages gratuits (32 kg chacun).'
  },
  cathay: {
    feeNotes: 'Les liaisons vers les Amériques incluent 2 bagages enregistrés GRATUITS jusqu’à 23 kg (50 lb) chacun. Hors Amériques : concept au poids (30 kg total en Économie).'
  },
  koreanair: {
    feeNotes: 'Les vols transpacifiques vers/depuis les Amériques incluent 2 bagages enregistrés GRATUITS jusqu’à 23 kg chacun. Classe Prestige : 2 bagages jusqu’à 32 kg (70 lb).'
  },
  eva: {
    feeNotes: 'Les longs courriers vers/depuis l’Amérique du Nord incluent 2 bagages enregistrés GRATUITS jusqu’à 23 kg chacun. Économie Privilège : 2 bagages jusqu’à 28 kg ; Royal Laurel : 2 bagages jusqu’à 32 kg.'
  },
  emirates: {
    feeNotes: 'Liaisons à la pièce (vers/depuis les Amériques) : 2 bagages enregistrés GRATUITS jusqu’à 23 kg chacun. Liaisons au poids : 25–35 kg au total gratuits.'
  },
  qantas: {
    usdEquivalentNote: 'Liaisons Amériques incluent 2 bagages gratuits',
    feeNotes: 'Les vols transpacifiques vers les É.-U. et le Canada incluent 2 bagages enregistrés GRATUITS jusqu’à 23 kg (50 lb) chacun. Vols intérieurs australiens et Trans-Tasman : 1 bagage gratuit (23 kg).'
  },
  qatar: {
    feeNotes: 'Les vols vers/depuis les Amériques incluent 2 bagages enregistrés GRATUITS jusqu’à 23 kg (50 lb) chacun. Autres liaisons : concept au poids généreux de 25–35 kg.'
  },
  etihad: {
    feeNotes: 'Les vols vers/depuis les É.-U. et le Canada incluent 2 bagages enregistrés GRATUITS jusqu’à 23 kg chacun. Classe Affaires : 2 bagages jusqu’à 32 kg (70 lb).'
  },
  airindia: {
    feeNotes: 'Les vols directs et internationaux entre les É.-U./Canada et l’Inde incluent 2 bagages enregistrés GRATUITS jusqu’à 23 kg chacun. Affaires : 2 bagages jusqu’à 32 kg.'
  },
  asiana: {
    feeNotes: 'Les vols Économie vers/depuis les Amériques incluent 2 bagages enregistrés GRATUITS jusqu’à 23 kg chacun. Classe Affaires : 2 bagages gratuits jusqu’à 32 kg.'
  },
  vietnam: {
    feeNotes: 'Economy Standard sur les longs courriers / Amériques inclut 2 bagages enregistrés gratuits (23 kg chacun). Economy Lite intérieur/régional facture 25–50 $.'
  },
  ethiopian: {
    feeNotes: 'Les liaisons Amérique du Nord au concept à la pièce incluent 2 bagages enregistrés GRATUITS (23 kg / 50 lb chacun) en Économie. Cloud Nine Affaires inclut 2–3 bagages jusqu’à 32 kg (70 lb). Pièce supplémentaire env. 200–250 $.'
  },
  aerlingus: {
    usdEquivalentNote: 'Transatlantique Smart/Flex 1er bagage GRATUIT / env. ~75 € (~82 $ USD) 2e ou Saver',
    firstCheckedUsdNote: '1er bagage GRATUIT sur Transatlantique Smart/Flex (75 € sur Saver)',
    secondCheckedUsdNote: 'env. ~82 $ USD (2e bagage enregistré 75 €)',
    feeNotes: 'Transatlantique Smart et Flex incluent 1 bagage gratuit de 23 kg et un bagage de cabine gratuit de 10 kg. Transatlantique Saver facture 75 € (~82 $ USD) pour le 1er bagage (cabine 10 kg gratuit) ; Intra-Europe Saver facture 9,99 € en ligne (35 € à la porte) pour le bagage cabine 10 kg.'
  },
  lot: {
    usdEquivalentNote: 'Long-courrier inclut 1er bagage GRATUIT / env. ~70 € (~76 $ USD) 2e bagage',
    firstCheckedUsdNote: '1er bagage GRATUIT sur long-courrier (incl. Saver) et Europe Standard (dès 20 € Europe Saver)',
    secondCheckedUsdNote: 'env. ~76 $ USD (2e bagage enregistré 70 €)',
    feeNotes: 'Les vols long-courriers (Amérique du Nord / Asie) incluent 1 bagage enregistré gratuit (23 kg) sur Standard, Flex et Saver + bagage cabine 8 kg. En Europe, Economy Saver exclut le bagage enregistré (à partir d’env. 20 €+ en ligne). Affaires inclut 2 x 32 kg.'
  },
  icelandair: {
    feeNotes: 'Economy Standard et Flex incluent 1 bagage enregistré gratuit (23 kg). Economy Light exclut les bagages enregistrés (60 $ en ligne / 70 $ standard), mais TOUS les tarifs incluent gratuitement un bagage de cabine de 10 kg (22 lb).'
  },
  philippineairlines: {
    feeNotes: 'Les vols É.-U. et Canada incluent 2 bagages enregistrés GRATUITS (23 kg Supersaver/Saver ; 25 kg Value/Flex) + limite stricte de 7 kg en cabine. Supplément excédent 24–32 kg env. 200 $ USD.'
  },
  aeromexico: {
    feeNotes: 'É.-U./Canada–Mexique Economy Basic et Classic facturent 45 $ 1er bagage et 75 $ 2e bagage (AM Plus et longs courriers Europe/Asie/Amérique du Sud incluent 1 bagage gratuit). Plafond combiné cabine + article personnel : 10 kg Basic, 15 kg Classic/AM Plus.'
  },
  copa: {
    feeNotes: 'Economy Classic inclut 1 bagage enregistré gratuit (23 kg) ; Economy Full inclut 2 bagages gratuits. Economy Basic facture 40 $ 1er bagage / 60 $ 2e bagage. Tous les tarifs incluent gratuitement un bagage cabine de 10 kg.'
  },
  latam: {
    feeNotes: 'É.-U./Canada–Amérique du Sud Standard et Full incluent 1 bagage enregistré gratuit (23 kg). Les tarifs Basic excluent le bagage en coffre supérieur (article personnel uniquement) ; Light facture env. 70 $ pour le 1er bagage enregistré.'
  },
  avianca: {
    feeNotes: 'Amérique du Nord–Amérique du Sud Classic et Flex incluent 1 bagage enregistré gratuit de 23 kg et 10 kg en cabine. Les tarifs Basic et Light n’autorisent qu’un sac personnel gratuit sous le siège ; bagage enregistré env. 45–65 $ en ligne.'
  },
  airchina: {
    feeNotes: 'Les tarifs Économie Amérique du Nord au concept à la pièce incluent généralement 1–2 bagages enregistrés GRATUITS (23 kg chacun). Limite stricte de 5 kg (11 lb) en cabine en Économie ; Affaires/Première permettent 2 x 8 kg en cabine + 2 x 32 kg en soute.'
  },
  chinasouthern: {
    feeNotes: 'Les tarifs Standard et Flex Économie Amérique du Nord incluent 2 bagages enregistrés GRATUITS (23 kg chacun ; Saver 1 pièce ; Light 0) + 8 kg (17,6 lb) en cabine. Frais excédent 24–32 kg env. 170 $ USD.'
  },
  chinaeastern: {
    feeNotes: 'Standard et Flex Économie Amérique du Nord incluent 1–2 bagages enregistrés GRATUITS (23 kg chacun) + 8 kg en cabine ; Basic Economy exclut les bagages enregistrés gratuits (env. 145–160 $ à l’aéroport).'
  },
  chinaairlines: {
    feeNotes: 'É.-U., Canada et Europe Basic/Standard/Flex Économie incluent 2 bagages enregistrés GRATUITS (23 kg chacun ; Discount 1 pièce) + limite stricte de 7 kg (15,4 lb) en cabine. Affaires inclut 2 x 32 kg.'
  },
  indigo: {
    usdEquivalentNote: '0 ₹ INR 1er bagage (15–30 kg au poids) / env. ~1 800 ₹ (~22 $ USD) poids prépayé supplémentaire',
    firstCheckedUsdNote: '1er bagage GRATUIT (15 kg intérieur Saver / 20–30 kg international)',
    secondCheckedUsdNote: 'env. ~22 $ USD (1 800 ₹ poids supplémentaire / pièce prépayée)',
    feeNotes: 'Transporteur au concept au poids : Inde intérieur Saver/Flexi inclut 15 kg enregistrés gratuits (Super 6E 25 kg ; Lite 0 kg) ; les liaisons internationales incluent 20–30 kg. Excédent de poids 500–600 ₹/kg (env. 3 000 ₹ par tranche de 5 kg).'
  },
  airasia: {
    usdEquivalentNote: 'env. ~31 $ USD (palier prépayé 20 kg) / ~62 $ USD (poids supplémentaire)',
    firstCheckedUsdNote: 'env. ~31 $ USD (140 RM prépayé int. 20 kg ; Low Fare sans soute)',
    secondCheckedUsdNote: 'env. ~62 $ USD (280 RM bagage / poids supplémentaire prépayé)',
    feeNotes: 'Low Fare inclut 7 kg combinés (cabine + article personnel) sans bagage enregistré gratuit (20 kg international prépayé dès ~140 RM ; intérieur ~45–60 RM ; Value Pack inclut 20 kg). Excédent facturé au kilo à l’aéroport.'
  },
  thaiairways: {
    feeNotes: 'Économie Saver/Standard inclut 23 kg (50 lb) au concept au poids sur les liaisons régionales/Europe et 2 x 23 kg gratuits vers É.-U./Canada. Flexi inclut 30–35 kg ; Royal Silk Affaires inclut 2 x 32 kg.'
  },
  malaysiaairlines: {
    feeNotes: 'Concept au poids international : Economy Lite inclut 10 kg, Basic 20–25 kg, Flex 35 kg (Affaires 40 kg ; concept à la pièce 2 x 23 kg Amériques). Excédent international env. 280 $ USD ; supplément par tranche de 5 kg dès ~83 $ USD.'
  },
  egyptair: {
    feeNotes: 'Économie inclut 1 bagage gratuit de 23 kg (2 x 23 kg gratuits sur Amérique du Nord/Transatlantique) + 8 kg en cabine. Pièce supplémentaire env. 135 $ USD Europe / 200 $ Amérique du Nord ; excédent 24–32 kg +75 $ Europe / +100 $ Amérique du Nord.'
  },
  royalairmaroc: {
    usdEquivalentNote: '1er bagage GRATUIT en Classic (2 gratuits AN) / env. ~109 $ USD 2e bagage UE',
    firstCheckedUsdNote: '1er bagage GRATUIT en Classic (Essential : 66 € en ligne UE / 150 € long-courrier)',
    secondCheckedUsdNote: 'env. ~109 $ USD (100 € Europe / 150 € long-courrier)',
    feeNotes: 'Economy Classic inclut 1 bagage gratuit de 23 kg (2 x 23 kg Amérique du Nord/Transatlantique) + 10 kg en cabine. Economy Essential exclut la soute (66 € en ligne / 100 € aéroport Europe ; 150 € long-courrier). Excédent 24–32 kg +75 €.'
  },
  saudia: {
    feeNotes: 'Guest Standard et Flex incluent 1–2 bagages gratuits de 23 kg (2 x 23 kg sur É.-U./Canada) + 7 kg en cabine. Certains tarifs promotionnels Guest Basic excluent la soute (env. 90 $ USD prépayé ; Affaires 2 x 32 kg).'
  },
  airnewzealand: {
    usdEquivalentNote: '1er bagage GRATUIT sur Seat+Bag / Standard / env. ~93 $ USD 2e bagage int.',
    firstCheckedUsdNote: '1er bagage GRATUIT sur Seat+Bag et Standard (tarif Seat : 70 $ CAD 1er bagage)',
    secondCheckedUsdNote: 'env. ~93 $ USD (125 $ CAD 2e bagage Canada–NZ / Australie)',
    feeNotes: 'Canada/Transpacifique Seat+Bag et Économie Standard incluent 1 bagage gratuit de 23 kg + 7 kg en cabine (le tarif Seat sans bagage facture 70 $ CAD pour le 1er bagage). 2e bagage 125 $ CAD en ligne ; excédent 24–32 kg +125 $ CAD.'
  },
  virginaustralia: {
    usdEquivalentNote: '1er bagage GRATUIT sur Choice / Flex / env. ~36 $ USD 2e bagage',
    firstCheckedUsdNote: '1er bagage GRATUIT sur Choice et Flex (tarif Lite : 55 $ AUD prépayé)',
    secondCheckedUsdNote: 'env. ~36 $ USD (55 $ AUD intérieur prépayé / 110 $+ AUD aéroport)',
    feeNotes: 'Economy Choice et Flex incluent 1 bagage gratuit de 23 kg + 8 kg en cabine. Economy Lite exclut la soute (55 $ AUD prépayé intérieur ; plus élevé à l’aéroport). Excédent 24–32 kg +65 $ AUD intérieur / +110 $ AUD international.'
  },
  cebupacific: {
    usdEquivalentNote: 'env. ~13 $ USD (20 kg intérieur prépayé) / ~26 $ USD (20 kg suppl.)',
    firstCheckedUsdNote: 'env. ~13 $ USD (770 ₱+ intérieur 20 kg / ~2 500 ₱ int. prépayé ; 0 sur GO Basic)',
    secondCheckedUsdNote: 'env. ~26 $ USD (1 540 ₱ poids / bagage supplémentaire prépayé)',
    feeNotes: 'GO Basic inclut 10 kg combinés (cabine + article personnel) sans bagage en soute (20 kg intérieur prépayé dès 770 ₱, international ~2 500 ₱+). GO Easy / GO Flexi incluent 20 kg en soute.'
  },
  norwegian: {
    usdEquivalentNote: 'env. ~14 $ USD bagage en coffre / ~23 $ USD 1er bagage en soute (LowFare)',
    firstCheckedUsdNote: 'env. ~23 $ USD (21 €+ LowFare en ligne 23 kg ; 0 € sur LowFare+ et Flex)',
    secondCheckedUsdNote: 'env. ~35 $ USD (32 €+ en ligne 23 kg ; 0 € sur Flex)',
    feeNotes: 'LowFare inclut seulement le sac sous le siège (40 x 30 x 20 cm) ; l’ajout d’un bagage en coffre commence dès ~13 € en ligne et le 1er bagage de 23 kg dès ~21 €. LowFare+ inclut cabine + 1 x 23 kg ; Flex inclut 2 x 23 kg.'
  },
  brussels: {
    usdEquivalentNote: '1er bagage GRATUIT sur Classic / Flex / env. ~87 $ USD 2e bagage',
    firstCheckedUsdNote: '1er bagage GRATUIT sur Classic et Flex (Light/Basic : 35 € UE / 70 € long-courrier)',
    secondCheckedUsdNote: 'env. ~87 $ USD (80 € 2e bagage enregistré)',
    feeNotes: 'Economy Classic et Flex incluent 1 bagage gratuit de 23 kg + 8 kg en cabine. Economy Light exclut la soute (35 € en ligne UE / 70 € long-courrier) ; Basic intra-Europe exclut aussi le bagage en coffre (60 € à la porte).'
  },
  aegean: {
    usdEquivalentNote: 'env. ~33 $ USD (1er bagage Flex/Light en ligne) / ~65 $ USD (2e bagage)',
    firstCheckedUsdNote: 'env. ~33 $ USD (30 €+ en ligne Flex/Light ; 0 € sur ComfortFlex)',
    secondCheckedUsdNote: 'env. ~65 $ USD (60 € bagage supplémentaire 23 kg)',
    feeNotes: 'Flex inclut 1 bagage cabine 8 kg + 1 article personnel (0 soute ; ~30 €+ en ligne). Light autorise 1 seule pièce en cabine (coffre OU sous le siège). ComfortFlex inclut 1 x 23 kg gratuit ; Affaires 2 x 32 kg.'
  },
  pegasus: {
    usdEquivalentNote: 'env. ~16 $ USD (20 kg prépayé Light) / ~55 $ USD pénalité porte cabine',
    firstCheckedUsdNote: 'env. ~16 $ USD (15 €+ int. prépayé 20 kg sur Light ; 0 € sur Saver / Saver+)',
    secondCheckedUsdNote: 'env. ~38 $ USD (35 €+ franchise soute supplémentaire)',
    feeNotes: 'Light inclut seulement le sac sous le siège 40 x 30 x 15 cm (3 kg ; pénalité de 50 € à la porte pour valise en coffre non réservée). Saver, Saver Plus et Comfort Flex incluent 20 kg en soute + 8 kg en coffre.'
  },
  flydubai: {
    usdEquivalentNote: '1er bagage GRATUIT sur Value / Flex (20–30 kg) / env. ~54 $ USD poids suppl.',
    firstCheckedUsdNote: '1er bagage GRATUIT sur Value (20 kg) et Flex (30 kg) ; Lite sans soute (~200+ AED)',
    secondCheckedUsdNote: 'env. ~54 $ USD (200 AED bagage / palier supplémentaire prépayé)',
    feeNotes: 'Concept au poids : Value inclut 20 kg (30 kg certaines lignes) et Flex inclut 30 kg en soute + 7 kg combinés en cabine. Lite inclut 7 kg en cabine seulement (soute dès ~200 AED). Affaires inclut 40 kg.'
  },
  airarabia: {
    usdEquivalentNote: 'env. ~27 $ USD (palier prépayé 20 kg Basic) / ~54 $ USD poids suppl.',
    firstCheckedUsdNote: 'env. ~27 $ USD (100+ AED palier 20 kg Basic ; 0 AED sur Value/Ultimate)',
    secondCheckedUsdNote: 'env. ~54 $ USD (200 AED palier 20 kg supplémentaire prépayé)',
    feeNotes: 'Basic inclut 10 kg combinés en cabine (7 kg coffre + 3 kg sous le siège) sans bagage enregistré (option 20 kg dès ~100 AED). Value inclut 20 kg ; Ultimate inclut 30–40 kg.'
  },
  gulfair: {
    feeNotes: 'Economy Light inclut 1 bagage gratuit de 23 kg + 6 kg cabine compacte (45 x 40 x 30 cm) ; Economy Smart et Flex incluent 2 x 23 kg gratuits. Pièce supplémentaire 130 $ USD prépayée (165 $ aéroport) ; Falcon Gold Affaires 2 x 32 kg.'
  },
  zipair: {
    feeNotes: 'Standard inclut uniquement 7 kg combinés en cabine (40 x 25 x 20 cm + 35 x 25 x 20 cm ; extensible jusqu’à 15 kg en ligne). Bagages enregistrés jusqu’à 30 kg (66 lb) dès ~38 $ USD régional / ~60 $+ transpacifique prépayé ; Value inclut 1 x 30 kg.'
  },
  jetstar: {
    usdEquivalentNote: 'env. ~20 $ USD (Starter 15 kg intérieur) / ~40 $ USD palier suppl.',
    firstCheckedUsdNote: 'env. ~20 $ USD (30+ $ AUD Starter prépayé ; 0 $ AUD sur Plus / Max)',
    secondCheckedUsdNote: 'env. ~40 $ USD (60 $ AUD palier / poids supplémentaire)',
    feeNotes: 'Starter inclut uniquement 7 kg combinés en cabine (0 soute ; 15–20 kg intérieur dès 30 $ AUD en ligne, plus cher à l’aéroport). Starter Plus inclut 20 kg ; Starter Max et Affaires incluent 30 kg.'
  },
  vueling: {
    usdEquivalentNote: 'env. ~27 $ USD bagage en coffre / ~33 $ USD 1er bagage soute (Fly Light)',
    firstCheckedUsdNote: 'env. ~33 $ USD (30 € moy. en ligne 20 kg Fly Light/Optima ; 0 € Fly Grande)',
    secondCheckedUsdNote: 'env. ~49 $ USD (45 € bagage supplémentaire en soute)',
    feeNotes: 'Fly Light inclut seulement le sac sous le siège 40 x 30 x 20 cm (bagage cabine 10 kg : 10–59 € / ~25 € moy. ; bagage soute 20 kg : 14–96 € / ~30 € moy.). Optima ajoute soute ou cabine ; Fly Grande inclut les deux.'
  },
  condor: {
    usdEquivalentNote: '1er bagage GRATUIT sur Classic / Flex / env. ~109 $ USD 2e bagage',
    firstCheckedUsdNote: '1er bagage GRATUIT sur Classic et Flex (Light : 75 € UE / 100 € long-courrier)',
    secondCheckedUsdNote: 'env. ~109 $ USD (100 € 2e bagage enregistré)',
    feeNotes: 'Economy Classic et Flex incluent 1 bagage gratuit (20 kg Europe / 23 kg long-courrier) + 8 kg combinés en cabine. Economy Light inclut cabine + article personnel sans soute gratuite (75 € Europe / 100 € long-courrier). Affaires inclut 2 x 32 kg.'
  }
};

export function localizeAirlineLimits(limits: BaggageLimitInfo, lang: AppLang): BaggageLimitInfo {
  if (lang === 'en-CA') return limits;
  if (lang === 'zh-Hans') return localizeAirlineLimitsZh(limits);
  const fr = AIRLINE_LIMITS_FR[limits.id];
  if (!fr) return limits;
  return {
    ...limits,
    personalLimit: fr.personalLimit,
    carryOnLimit: fr.carryOnLimit,
    checkedLimit: fr.checkedLimit,
    carryOnWeightLimit: fr.carryOnWeightLimit ?? limits.carryOnWeightLimit,
    checkedWeightLimit: fr.checkedWeightLimit ?? limits.checkedWeightLimit,
    notes: fr.notes ?? limits.notes
  };
}

export function localizeAirlineFeeData(fee: AirlineFeeData, lang: AppLang): AirlineFeeData {
  if (lang === 'en-CA') return fee;
  if (lang === 'zh-Hans') return localizeAirlineFeeDataZh(fee);
  const fr = AIRLINE_FEES_FR[fee.airlineId];
  return {
    ...fee,
    feeNotes: fr?.feeNotes ?? fee.feeNotes,
    usdEquivalentNote: fr?.usdEquivalentNote ?? fee.usdEquivalentNote,
    firstCheckedUsdNote: fr?.firstCheckedUsdNote ?? fee.firstCheckedUsdNote,
    secondCheckedUsdNote: fr?.secondCheckedUsdNote ?? fee.secondCheckedUsdNote,
    lastVerified: formatVerifiedDateFr(fee.lastVerified)
  };
}

export function getLocalizedAirlineGuide(guide: AirlineGuideItem, lang: AppLang): AirlineGuideItem {
  if (lang === 'en-CA') return guide;
  if (lang === 'zh-Hans') return getLocalizedAirlineGuideZh(guide);
  const frMeta = FR_GUIDE_META[guide.id];
  const localizedLimits = localizeAirlineLimits(guide.limits, lang);
  const localizedFees = localizeAirlineFeeData(guide.fees, lang);

  if (!frMeta) {
    return {
      ...guide,
      limits: localizedLimits,
      fees: localizedFees
    };
  }

  let metaDescription = frMeta.metaDescription;
  if (!metaDescription) {
    if (guide.id === 'spirit') {
      metaDescription =
        'Fiche archivée Spirit Airlines (vols cessés le 2 mai 2026) : sac personnel 18 x 14 x 8 po, limite 40 lb en soute et tarif historique de 45 $ USD.';
    } else if (guide.id === 'britishairways') {
      metaDescription =
        'Franchise et frais British Airways : cabine 22 x 18 x 10 po, bagage enregistré 50 lb (23 kg) Gratuit (0 $) en Éco Standard (~35 £ Base Europe).';
    } else {
      const dimMatch = localizedLimits.carryOnLimit.match(/\d+(?:[.,]\d+)?\s*x\s*\d+(?:[.,]\d+)?\s*x\s*\d+(?:[.,]\d+)?\s*(?:po|in|cm)/i);
      const shortDim = dimMatch ? dimMatch[0].trim() : localizedLimits.carryOnLimit.split(',')[0].split('(')[0].trim();
      const firstBag = formatAirlineFeeFr(localizedFees.firstCheckedFee, localizedFees.currencySymbol, localizedFees.currency);
      const primaryCtx = getBaselineFirstBagContext(guide.id, 'fr-CA')
        .replace(/\s*\([^)]*\)\s*/g, '')
        .replace(/\s*·\s*/g, ', ')
        .trim();
      const fullCandidate = `Bagages ${guide.name} : cabine ${shortDim}, 1er bagage ${firstBag} (${primaryCtx}). Consultez poids et frais.`;
      const conciseCandidate = `Bagages ${guide.name} : cabine ${shortDim}, 1er bagage ${firstBag} (${primaryCtx}).`;
      const fallback = `Franchise bagages ${guide.name} : cabine ${shortDim}, 1er bagage ${firstBag}. Comparez tarifs, poids et règles 2026.`;
      if (fullCandidate.length <= 158) {
        metaDescription = fullCandidate;
      } else if (conciseCandidate.length <= 158) {
        metaDescription = conciseCandidate;
      } else if (fallback.length <= 158) {
        metaDescription = fallback;
      } else {
        metaDescription = `Bagages ${guide.name} : cabine ${shortDim}, 1er bagage ${firstBag}. Guide vérifié des frais et dimensions.`;
      }
    }
  }

  return {
    ...guide,
    countryLabel: frMeta.countryLabel,
    title: frMeta.title,
    h1: frMeta.h1,
    keywords: frMeta.keywords,
    metaDescription,
    limits: localizedLimits,
    fees: localizedFees
  };
}

export function buildAirlineDirectSummaryFr(guide: AirlineGuideItem): string {
  const { id, name, limits, fees } = guide;

  if (id === 'spirit') {
    return `POLITIQUE HISTORIQUE ARCHIVÉE : Spirit Airlines a cessé ses opérations aériennes le 2 mai 2026. Fiche conservée à titre de référence historique uniquement : avant la cessation des vols, Spirit incluait un article personnel gratuit sous le siège (${limits.personalLimit.split(' — ')[0].trim()}), facturait env. 45–60 $ pour le bagage de cabine en coffre (${limits.carryOnLimit.split(' — ')[0].trim()}) et appliquait une limite stricte de 40 lb (18,1 kg) en soute (${formatAirlineFeeFr(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} 1er bagage / ${formatAirlineFeeFr(fees.secondCheckedFee, fees.currencySymbol, fees.currency)} 2e bagage).`;
  }

  if (id === 'flair') {
    return `Flair Airlines autorise un article personnel gratuit (sac personnel sous le siège) jusqu’à 17 x 13 x 6 po (43 x 33 x 15 cm), max 15,5 lb (7 kg). Un bagage de cabine en coffre supérieur (21,5 x 15,5 x 9 po / 55 x 40 x 23 cm, max 22 lb / 10 kg) commence à ${formatAirlineFeeFr(fees.carryOnFee, fees.currencySymbol, fees.currency)} en ligne sur les billets Bare Fare sur les vols Canada, É.-U. et Soleil (inclus avec les forfaits Bundle). Pour le 1er bagage enregistré (jusqu’à 50 lb / 23 kg et 62 po linéaires / 158 cm), les frais commencent à ${formatAirlineFeeFr(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} en ligne — ${getBaselineFirstBagContext('flair', 'fr-CA')} ; ${formatAirlineFeeFr(fees.secondCheckedFee, fees.currencySymbol, fees.currency)} pour le 2e ; +${formatAirlineFeeFr(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)} excédent 51–70 lb. Vérifié le ${fees.lastVerified}.`;
  }

  if (id === 'westjet') {
    return `La franchise WestJet débute avec un article personnel gratuit sous le siège jusqu’à ${limits.personalLimit.split(' — ')[0].trim()} sur tous les tarifs. Les dimensions standards du bagage de cabine sont ${limits.carryOnLimit} sans limite de poids fixe (doit être hissé seul dans le coffre ; inclus sur Écono+, exclu sur UltraBasic Canada, É.-U. et Soleil, inclus sur UltraBasic transatlantique Europe). Sur ${getBaselineFirstBagContext('westjet', 'fr-CA')}, le 1er bagage enregistré (jusqu’à 50 lb / 23 kg) coûte ${formatAirlineFeeFr(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} prépayé en ligne (${formatAirlineFeeFr(fees.secondCheckedFee, fees.currencySymbol, fees.currency)} pour le 2e ; 45 $ CAD Écono transatlantique Europe ; 50 $ CAD UltraBasic Canada/É.-U./Soleil ; +${formatAirlineFeeFr(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)} excédent 51–70 lb). Vérifié le ${fees.lastVerified}.`;
  }

  if (id === 'airtransat') {
    return `La franchise Air Transat comprend un article personnel gratuit sous le siège jusqu’à ${limits.personalLimit.split(' — ')[0].trim()}. Le bagage de cabine mesure ${limits.carryOnLimit} sans limite numérique stricte de poids (doit être hissé seul dans le coffre ; inclus sur Éco Standard et Flex partout ainsi que sur Éco Budget Europe/Pérou/Brésil — exclu sur Éco Budget Canada, É.-U. et Soleil). Pour un 1er bagage enregistré de 50 lb (23 kg) sur ${getBaselineFirstBagContext('airtransat', 'fr-CA')}, le tarif en ligne est de ${formatAirlineFeeFr(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} (${formatAirlineFeeFr(fees.secondCheckedFee, fees.currencySymbol, fees.currency)} pour le 2e ; +${formatAirlineFeeFr(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)} excédent 51–70 lb), tandis qu’Éco Standard Europe/Pérou/Brésil et Éco Flex incluent 1 bagage gratuit. Vérifié le ${fees.lastVerified}.`;
  }

  if (id === 'suncountry') {
    return `La franchise Sun Country Airlines inclut un article personnel gratuit sous le siège jusqu’à ${limits.personalLimit.split(' — ')[0].trim()}. Le bagage de cabine en coffre supérieur jusqu’à ${limits.carryOnLimit.replace(' — FRAIS APPLICABLES', '')} entraîne un supplément à partir d’env. 30 $ USD en ligne sur les billets sans options. Sur ${getBaselineFirstBagContext('suncountry', 'fr-CA')}, les frais de base pour le 1er bagage enregistré (jusqu’à 50 lb / 23 kg) sont de ${formatAirlineFeeFr(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} en ligne (${formatAirlineFeeFr(fees.secondCheckedFee, fees.currencySymbol, fees.currency)} pour le 2e ; +${formatAirlineFeeFr(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)} selon le barème standard 51–70 lb, ~60 $ USD pour 51–60 lb en ligne). Vérifié le ${fees.lastVerified}.`;
  }

  if (id === 'finnair') {
    return `Les tarifs Economy Classic et Flex de Finnair incluent 1 bagage enregistré gratuit jusqu’à ${limits.checkedLimit} (${limits.checkedWeightLimit}), tandis que la Classe Affaires inclut 2 bagages jusqu’à 70 lb (32 kg) chacun. La franchise cabine est de ${limits.carryOnLimit} plus un article personnel sous le siège (15,7 x 11,8 x 5,9 po / 40 x 30 x 15 cm) avec une limite de poids combinée de 17,6 lb (8 kg) en Superlight et Classic (Superlight n’inclut que le sac sous le siège sauf ajout payant). Sans bagage enregistré inclus (Superlight ou Light), le 1er bagage commence à 30 € en ligne en Europe (90 € sur les vols transatlantiques vers l’Amérique du Nord ; 60 € en Europe / 100 € transatlantique pour un 2e ; +60 € excédent 51–70 lb). Vérifié le ${fees.lastVerified}.`;
  }

  if (id === 'singapore') {
    return `Les règles de Singapore Airlines accordent aux voyageurs Économie 1 bagage de cabine jusqu’à 15,4 lb (7 kg) (${limits.carryOnLimit.split(',')[0].trim()}) plus un article personnel (${limits.personalLimit.split(' — ')[0].trim()}), et une franchise enregistrée de 25–30 kg (55–66 lb) sur les liaisons au poids ou 2 bagages gratuits jusqu’à 23 kg (50 lb) chacun vers/depuis les É.-U. et le Canada. La Classe Affaires inclut 2 bagages de cabine de 15,4 lb (7 kg) chacun et 40 kg (88 lb) enregistrés (Première/Suites 50 kg ; liaisons à la pièce 2 bagages gratuits). L’équipement sportif compte dans la franchise enregistrée gratuite standard, avec frais d’excédent habituels au-delà de la limite. Vérifié le ${fees.lastVerified}.`;
  }

  if (id === 'porter') {
    return `Le format du bagage de cabine Porter Airlines est de ${limits.carryOnLimit} (article personnel : 17 x 13 x 6 po / 43 x 33 x 16 cm gratuit sur tous les tarifs). Selon la politique Porter Airlines, PorterClassic Standard et PorterReserve incluent un bagage de cabine gratuit en coffre supérieur (env. 20 lb / 9 kg, à soulever seul), alors que PorterClassic Basic n’autorise qu’un article personnel sur les vols Canada, É.-U. et Soleil (un bagage de cabine est inclus sur les vols transatlantiques Canada–Europe). Au Canada/É.-U., les bagages enregistrés jusqu’à 50 lb (23 kg) coûtent 35 $ CAD pour le 1er en ligne et 50 $ CAD pour le 2e ; en transatlantique, PorterClassic Standard inclut 1 bagage enregistré gratuit (Basic : 1er bagage 85 $ CAD / 60 € ; PorterReserve inclut 2 bagages enregistrés). Vérifié le ${fees.lastVerified}.`;
  }

  if (id === 'turkish') {
    return `Selon la politique de bagages Turkish Airlines, la franchise cabine est de 1 pièce jusqu’à 17,6 lb (8 kg) (21,6 x 15,7 x 9 po / 55 x 40 x 23 cm) en Économie ou 2 pièces de 8 kg en Classe Affaires, plus un article personnel jusqu’à 8,8 lb (4 kg) (15,7 x 11,8 x 5,9 po / 40 x 30 x 15 cm). Les vols internationaux vers/depuis les Amériques incluent 2 bagages enregistrés gratuits jusqu’à 23 kg (50 lb) chacun en Économie (70 lb Affaires), tandis que les tarifs régionaux EcoFly excluent les bagages enregistrés. Les bagages en surpoids (51–70 lb) entraînent un supplément de +80 $ USD. Vérifié le ${fees.lastVerified}.`;
  }

  const weightText = limits.carryOnWeightLimit
    ? (/aucun(?:e)?\s+(?:limite|plafond)/i.test(limits.carryOnWeightLimit)
        ? 'n’impose aucune limite de poids fixe en cabine (le bagage doit pouvoir être hissé seul dans le coffre)'
        : `plafonne le poids en cabine à ${limits.carryOnWeightLimit.split(';')[0].trim()}`)
    : 'exige que le bagage entre seul dans le gabarit de porte';
  const personalText = limits.personalLimit.split(' — ')[0].trim();
  const firstChecked = formatAirlineFeeFr(fees.firstCheckedFee, fees.currencySymbol, fees.currency);
  const firstBagContext = getBaselineFirstBagContext(id, 'fr-CA');
  const overweightText = formatAirlineFeeFr(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency);
  const is40LbCheckedCap = /^40\s*lbs?/i.test(limits.checkedWeightLimit || '');
  const overweightRangeLabel = is40LbCheckedCap ? '41–70 lb (19–32 kg)' : '51–70 lb (24–32 kg)';
  const carryOnFeeNote = fees.carryOnFee > 0
    ? ` Les bagages de cabine en coffre entraînent des frais de ${formatAirlineFeeFr(fees.carryOnFee, fees.currencySymbol, fees.currency)} sur les billets sans options.`
    : '';

  return `${name} autorise un bagage de cabine jusqu’à ${limits.carryOnLimit} et ${weightText}.${carryOnFeeNote} Chaque passager peut aussi apporter un article personnel gratuit sous le siège : ${personalText}. Les frais de base pour le 1er bagage enregistré — ${firstBagContext} — sont de ${firstChecked}, et les bagages pesant ${overweightRangeLabel} entraînent un supplément pour excédent de poids de ${overweightText}. Vérifié le ${fees.lastVerified}.`;
}

export function getLocalizedSplitBagUsdNotes(
  feeData: AirlineFeeData,
  lang: AppLang
): { firstBagNote: string; secondBagNote: string } {
  if (lang === 'zh-Hans') return getLocalizedSplitBagUsdNotesZh(feeData);
  const split = getSplitBagUsdNotes(feeData);
  const routeFareContext = getBaselineFirstBagContext(feeData.airlineId, lang);

  if (feeData.airlineId === 'flair') {
    return lang === 'en-CA'
      ? {
          firstBagNote: `${routeFareContext} · approx ~$36 USD (1st bag)`,
          secondBagNote: 'approx ~$50 USD (2nd bag)'
        }
      : {
          firstBagNote: `${routeFareContext} · env. ~36 $ USD (1er bagage)`,
          secondBagNote: 'env. ~50 $ USD (2e bagage)'
        };
  }

  if (lang === 'en-CA') {
    const firstBagNote =
      split.firstBagNote && split.firstBagNote !== 'Standard economy ticket'
        ? `${routeFareContext} · ${split.firstBagNote}`
        : routeFareContext;
    return {
      firstBagNote,
      secondBagNote: split.secondBagNote
    };
  }

  const translateCommon = (txt: string) => {
    if (txt === 'Standard economy ticket') return 'Billet économique standard';
    if (txt === 'Online rate (airport desk fees may be higher)') return 'Tarif en ligne (plus élevé au comptoir de l’aéroport)';
    return txt.replace(/^approx /i, 'env. ');
  };
  const firstBagNote =
    split.firstBagNote && split.firstBagNote !== 'Standard economy ticket'
      ? `${routeFareContext} · ${translateCommon(split.firstBagNote)}`
      : routeFareContext;
  return {
    firstBagNote,
    secondBagNote: translateCommon(split.secondBagNote)
  };
}

export function translateCarryOnRestrictionNotice(s?: string): string | undefined {
  if (!s) return s;
  return s
    .replace(/No overhead carry-on on North America\/Sun flights \(personal item only\)\. \$65 CAD gate-check fee\./i, 'Aucun bagage de cabine sur les vols Amérique du Nord/Soleil (article personnel seulement). Frais de 65 $ CAD à la porte.')
    .replace(/No overhead carry-on allowed on Canada\/US\/Sun flights \(under-seat personal item only\)\./i, 'Aucun bagage de cabine autorisé sur les vols Canada/É.-U./Soleil (article personnel sous le siège seulement).')
    .replace(/No overhead carry-on allowed on Canada\/US flights \(under-seat personal item only\)\./i, 'Aucun bagage de cabine autorisé sur les vols Canada/É.-U. (article personnel sous le siège seulement).')
    .replace(/Overhead carry-on bag is not included \(personal under-seat item only\)\. \$35 CAD fee to check at gate\./i, 'Bagage de cabine en coffre non inclus (article personnel sous le siège seulement). Frais de 35 $ CAD à la porte.')
    .replace(/Eco Budget excludes overhead carry-on on Canada, US & Sun flights \(personal under-seat item only\)\./i, 'Éco Budget exclut le bagage de cabine en coffre sur les vols Canada, É.-U. et Soleil (article personnel sous le siège seulement).')
    .replace(/ULCC unbundled: Carry-on roller costs ~\$39 CAD\. Only a small personal item \(17 x 13 x 6 in\) is free\./i, 'Tarif sans options : le bagage de cabine coûte env. 39 $ CAD. Seul un petit article personnel (17 x 13 x 6 po) est gratuit.')
    .replace(/Overhead carry-on roller NOT permitted on domestic US & North America flights \(personal under-seat item only; \$75 gate-handling fee if brought\)\./i, 'Bagage de cabine NON permis sur les vols intérieurs É.-U. et Amérique du Nord (article personnel sous le siège seulement ; frais de 75 $ à la porte).')
    .replace(/Overhead carry-on roller NOT permitted on domestic US flights \(personal under-seat item only; \$75 gate-handling fee if brought\)\./i, 'Bagage de cabine NON permis sur les vols intérieurs É.-U. (article personnel sous le siège seulement ; frais de 75 $ à la porte).')
    .replace(/ULCC unbundled: Carry-on roller requires a fee \(~\$45 USD\)\. Only a personal item \(18 x 14 x 8 in\) is free\./i, 'Tarif sans options : frais requis pour le bagage de cabine (env. 45 $ USD). Seul un article personnel (18 x 14 x 8 po) est gratuit.')
    .replace(/ULCC unbundled: Carry-on roller costs ~\$49 USD\. Only personal item \(18 x 14 x 8 in\) is free\./i, 'Tarif sans options : le bagage de cabine coûte env. 49 $ USD. Seul l’article personnel (18 x 14 x 8 po) est gratuit.')
    .replace(/ULCC unbundled: Carry-on roller costs ~\$35 USD\. Only 1 personal item is free\./i, 'Tarif sans options : le bagage de cabine coûte env. 35 $ USD. Seul 1 article personnel est gratuit.')
    .replace(/ULCC unbundled: Carry-on roller costs ~\$30 USD online\. Only 1 personal under-seat item is free\./i, 'Tarif sans options : le bagage de cabine coûte env. 30 $ USD en ligne. Seul 1 article personnel sous le siège est gratuit.')
    .replace(/Small personal bag ONLY \(40 x 30 x 20 cm\)\. Overhead wheelie bag requires Priority fee \(€15–€25\)\./i, 'Petit sac personnel UNIQUEMENT (40 x 30 x 20 cm). Le bagage en coffre exige l’option Priorité (15–25 €).')
    .replace(/Small under-seat bag only \(45 x 36 x 20 cm\)\. Large overhead cabin bag requires a fee \(£15–£30\)\./i, 'Petit sac sous le siège uniquement (45 x 36 x 20 cm). Le grand bagage de cabine est payant (15–30 £).')
    .replace(/Within Europe: Under-seat personal item only \(40 x 30 x 15 cm\)\. Overhead cabin bag requires paid add-on \(~€12–€35\+\) or SAS Go Smart\./i, 'Intra-Europe : article personnel sous le siège uniquement (40 x 30 x 15 cm). Le bagage de cabine exige une option payante (~12–35 €+) ou SAS Go Smart.')
    .replace(/Under-seat personal item only \(40 x 30 x 15 cm\)\. Overhead cabin bag requires paid add-on \(~€12–€35\+\) or SAS Go Standard\+\./i, 'Article personnel sous le siège uniquement (40 x 30 x 15 cm). Le bagage de cabine exige une option payante (~12–35 €+) ou SAS Go Standard+.')
    .replace(/Under-seat personal bag only \(40 x 30 x 15 cm\)\. Overhead roller requires Classic fare or extra fee\./i, 'Sac personnel sous le siège uniquement (40 x 30 x 15 cm). Le bagage en coffre requiert le tarif Classic ou un supplément.')
    .replace(/Small personal bag ONLY \(40 x 30 x 20 cm\)\. Overhead trolley bag requires Priority fee \(€15–€25\)\./i, 'Petit sac personnel UNIQUEMENT (40 x 30 x 20 cm). La valise en coffre exige l’option Priority (15–25 €).')
    .replace(/Intra-Europe Saver allows under-seat personal item free; 10 kg overhead cabin bag costs €9\.99 online \(€35 at gate\)\./i, 'Intra-Europe Saver autorise l’article personnel sous le siège gratuitement ; le bagage de cabine 10 kg coûte 9,99 € en ligne (35 € à la porte).')
    .replace(/LATAM Basic fares permit a free under-seat personal item only \(no overhead carry-on\)\./i, 'Les tarifs LATAM Basic n’autorisent qu’un article personnel gratuit sous le siège (aucun bagage en coffre).')
    .replace(/Avianca Basic & Light fares include an under-seat personal item only \(overhead carry-on requires fee or Classic\+\)\./i, 'Les tarifs Avianca Basic et Light n’incluent qu’un article personnel sous le siège (le bagage en coffre exige un supplément ou Classic+).')
    .replace(/Small under-seat bag ONLY \(40 x 30 x 20 cm\)\. Overhead cabin bag costs ~€13\+ online\./i, 'Petit sac sous le siège UNIQUEMENT (40 x 30 x 20 cm). Le bagage de cabine en coffre coûte env. 13 €+ en ligne.')
    .replace(/Intra-Europe Basic includes under-seat personal item only \(40 x 30 x 15 cm\); €60 gate fee for overhead bag\./i, 'Basic intra-Europe n’inclut que l’article personnel sous le siège (40 x 30 x 15 cm) ; frais de 60 € à la porte pour un bagage en coffre.')
    .replace(/Pegasus Light allows 1 under-seat bag ONLY \(40 x 30 x 15 cm, 3 kg\)\. €50 gate fee for unbooked overhead bag\./i, 'Pegasus Light n’autorise qu’un sac sous le siège (40 x 30 x 15 cm, 3 kg). Frais de 50 € à la porte pour un bagage en coffre non réservé.')
    .replace(/Fly Light includes 1 under-seat bag ONLY \(40 x 30 x 20 cm\)\. Overhead 10 kg cabin bag costs ~€10–€59 \(€25 avg\) online\./i, 'Fly Light n’inclut qu’un sac sous le siège (40 x 30 x 20 cm). Le bagage cabine de 10 kg coûte env. 10–59 € (25 € en moy.) en ligne.');
}

export const FARE_FAMILY_NAME_MAP_FR: Record<string, string> = {
  'Standard Economy': 'Économie Standard',
  'Basic Economy': 'Économie Base',
  'Economy Flex': 'Économie Flex',
  'Comfort / Latitude': 'Confort / Latitude',
  'Premium Economy': 'Économie Privilège',
  'Business Class / Signature': 'Classe Affaires / Signature',
  'Premium / Business': 'Privilège / Affaires',
  'PorterClassic Flexible / Freedom': 'PorterClassic Flexible / Freedom',
  'Standard / Eco Budget': 'Standard / Éco Budget',
  'Eco Standard': 'Éco Standard',
  'Eco Budget': 'Éco Budget',
  'Eco Flex': 'Éco Flex',
  'Club Class': 'Classe Club',
  'Bare Fare (Unbundled)': 'Tarif Bare (sans options)',
  'Bundle / Big Forward Seat': 'Forfait Bundle / Siège avant',
  'Main Cabin': 'Cabine Principale',
  'Delta Comfort+': 'Delta Comfort+',
  'Delta Premium Select': 'Delta Premium Select',
  'First Class / Delta One': 'Première Classe / Delta One',
  'Business / First Class': 'Classe Affaires / Première',
  'Economy / Main Cabin': 'Économie / Cabine Principale',
  'United Premium Plus': 'United Premium Plus',
  'United Polaris / First': 'United Polaris / Première',
  'Choice / Basic / Choice Preferred': 'Choice / Basic / Choice Preferred',
  'Blue / Standard': 'Blue / Standard',
  'Blue Basic': 'Blue Basic',
  'Blue Extra': 'Blue Extra',
  'Blue Plus': 'Blue Plus',
  'Mint': 'Mint',
  'Blue Plus / Mint': 'Blue Plus / Mint',
  'Saver (Basic)': 'Saver (Base)',
  'First Class': 'Première Classe',
  'First / Business': 'Première / Affaires',
  'Standard (Unbundled)': 'Standard (sans options)',
  'Basic (Unbundled)': 'Base (sans options)',
  'Economy / Business Bundle': 'Forfait Économie / Affaires',
  'Bonus / Total Bundle': 'Forfait Bonus / Total',
  'Bundle / Best Fare': 'Forfait Bundle / Best Fare',
  'Economy Standard': 'Économie Standard',
  'Economy Basic': 'Économie Base',
  'World Traveller Plus (Premium Economy)': 'World Traveller Plus (Économie Privilège)',
  'Club Europe / Club World (Business)': 'Club Europe / Club World (Affaires)',
  'Standard / Classic': 'Standard / Classic',
  'Light (Hand Baggage Only)': 'Light (bagage à main seulement)',
  'Economy Light': 'Économie Light',
  'Basic Fare': 'Tarif Base',
  'Regular / Priority & 2 Cabin Bags': 'Regular / Priorité et 2 bagages cabine',
  'Plus Fare': 'Tarif Plus',
  'Standard Fare': 'Tarif Standard',
  'Standard / Americas Economy': 'Standard / Économie Amériques',
  'EcoFly (Regional / Domestic)': 'EcoFly (Régional / Intérieur)',
  'Business Class': 'Classe Affaires',
  'Standard / Optimal': 'Standard / Optimal',
  'Economy Classic / Delight': 'Économie Classic / Delight',
  'Premium / Upper Class': 'Privilège / Upper Class',
  'Classic Economy': 'Économie Classic',
  'Light Fare': 'Tarif Light',
  'Superior / Business': 'Superior / Affaires',
  'Classic / Plus': 'Classic / Plus',
  'Discount (Hand Baggage Only)': 'Discount (bagage à main seulement)',
  'Executive / Business': 'Executive / Affaires',
  'Economy Standard / Flexi': 'Économie Standard / Flexi',
  'Business / First Suites': 'Affaires / Suites Première',
  'Business / First': 'Affaires / Première',
  'Economy Essential / Flex': 'Économie Essential / Flex',
  'Economy Flex / Standard': 'Économie Flex / Standard',
  'Economy Special': 'Économie Special',
  'Economy Standard (Americas / Transpacific)': 'Économie Standard (Amériques / Transpacifique)',
  'Economy (Domestic Australia / Trans-Tasman)': 'Économie (Intérieur Australie / Trans-Tasman)',
  'Domestic Australia / Trans-Tasman': 'Intérieur Australie / Trans-Tasman',
  'Premium Economy / Business': 'Économie Privilège / Affaires',
  'Economy Classic / Convenience': 'Économie Classic / Convenience',
  'Economy Value / Choice': 'Économie Value / Choice',
  'Economy Basic (Hand Baggage Only)': 'Économie Basic (bagage à main seulement)',
  'Economy Lite (Domestic / Short-Haul)': 'Économie Lite (Intérieur / Court-courrier)',
  'Economy (Piece Concept North America)': 'Économie (Concept à la pièce Amérique du Nord)',
  'Cloud Nine Business Class': 'Cloud Nine Classe Affaires',
  'Transatlantic Smart / Flex': 'Transatlantique Smart / Flex',
  'Transatlantic Saver (No Bag)': 'Transatlantique Saver (sans bagage)',
  'Smart / Flex (Transatlantic)': 'Smart / Flex (Transatlantique)',
  'Plus / Advantage (Within Europe)': 'Plus / Advantage (Intra-Europe)',
  'Saver Fare': 'Tarif Saver',
  'Intra-Europe Saver / AerSpace': 'Intra-Europe Saver / AerSpace',
  'Long-Haul Standard / Flex': 'Long-courrier Standard / Flex',
  'Economy Saver': 'Économie Saver',
  'Economy Standard / Flex': 'Économie Standard / Flex',
  'Economy Saver / Value / Flex': 'Économie Saver / Value / Flex',
  'Business Class (Mabuhay)': 'Classe Affaires (Mabuhay)',
  'Classic / Basic (US/CA–Mexico)': 'Classic / Basic (É.-U./CA–Mexique)',
  'AM Plus / Long-Haul Economy': 'AM Plus / Économie long-courrier',
  'Economy Classic': 'Économie Classic',
  'Economy Full / Business': 'Économie Full / Affaires',
  'Economy Standard / Full': 'Économie Standard / Full',
  'Basic Fare (Personal Item Only)': 'Tarif Basic (article personnel seulement)',
  'Classic / Flex Fare': 'Tarif Classic / Flex',
  'Basic / Light (Personal Item Only)': 'Basic / Light (article personnel seulement)',
  'Economy Saver / Light': 'Économie Saver / Light',
  'Basic / Standard / Flex': 'Basic / Standard / Flex',
  'Discount Fare': 'Tarif Discount',
  'Saver / Flexi Plus (15 kg Domestic / 20–30 kg Intl)': 'Saver / Flexi Plus (15 kg intérieur / 20–30 kg int.)',
  'Lite Fare (Cabin Bag Only)': 'Tarif Lite (bagage cabine seulement)',
  'Low Fare (Unbundled)': 'Tarif Low Fare (sans options)',
  'Value Pack (20 kg Included)': 'Forfait Value Pack (20 kg inclus)',
  'Premium Flex / Flatbed': 'Premium Flex / Flatbed',
  'Economy Saver / Standard': 'Économie Saver / Standard',
  'Economy Flexi / Full Flex': 'Économie Flexi / Full Flex',
  'Royal Silk Business': 'Royal Silk Classe Affaires',
  'Economy Basic / Value (20–25 kg)': 'Économie Basic / Value (20–25 kg)',
  'Economy Lite (10 kg Checked)': 'Économie Lite (10 kg enregistré)',
  'Economy Flex (35 kg)': 'Économie Flex (35 kg)',
  'Business Class (40 kg / 2 x 32 kg)': 'Classe Affaires (40 kg / 2 x 32 kg)',
  'Economy Essential (Carry-On Only)': 'Économie Essential (cabine seulement)',
  'Guest Standard / Flex': 'Guest Standard / Flex',
  'Guest Basic (Promo / Select Routes)': 'Guest Basic (Promo / liaisons choisies)',
  'Seat+Bag / Economy Standard': 'Seat+Bag / Économie Standard',
  'Seat (Carry-On Only)': 'Seat (cabine seulement)',
  'TheWorks / FlexiTime': 'TheWorks / FlexiTime',
  'Premium Economy / Business Premier': 'Économie Privilège / Business Premier',
  'Economy Choice / Flex': 'Économie Choice / Flex',
  'Economy Lite (Carry-On Only)': 'Économie Lite (cabine seulement)',
  'GO Basic (Unbundled)': 'GO Basic (sans options)',
  'GO Easy / GO Flexi (20 kg Included)': 'GO Easy / GO Flexi (20 kg inclus)',
  'LowFare (Under-Seat Only)': 'LowFare (sous le siège seulement)',
  'LowFare+ (Cabin + 23 kg Checked)': 'LowFare+ (cabine + 23 kg soute)',
  'Flex (2 x 23 kg Checked)': 'Flex (2 x 23 kg soute)',
  'Economy Classic / Flex': 'Économie Classic / Flex',
  'Economy Light (Carry-On Only)': 'Économie Light (cabine seulement)',
  'Economy Basic (Europe Personal Item Only)': 'Économie Basic (Europe article personnel seulement)',
  'Economy Light (1 Cabin Piece Total)': 'Économie Light (1 pièce cabine au total)',
  'Economy ComfortFlex': 'Économie ComfortFlex',
  'Light Fare (Under-Seat Only)': 'Tarif Light (sous le siège seulement)',
  'Saver / Saver Plus': 'Saver / Saver Plus',
  'Comfort Flex': 'Comfort Flex',
  'Economy Value (20 kg)': 'Économie Value (20 kg)',
  'Economy Flex (30 kg)': 'Économie Flex (30 kg)',
  'Business Class (40 kg)': 'Classe Affaires (40 kg)',
  'Basic Fare (10 kg Cabin Only)': 'Tarif Basic (10 kg cabine seulement)',
  'Value Fare (20 kg Included)': 'Tarif Value (20 kg inclus)',
  'Ultimate Fare (30–40 kg)': 'Tarif Ultimate (30–40 kg)',
  'Economy Light (1 Free Bag)': 'Économie Light (1 bagage gratuit)',
  'Economy Smart / Flex (2 Free Bags)': 'Économie Smart / Flex (2 bagages gratuits)',
  'Falcon Gold Business': 'Falcon Gold Affaires',
  'Standard (7 kg Cabin Only)': 'Standard (7 kg cabine seulement)',
  'Value Package (1 x 30 kg Included)': 'Forfait Value (1 x 30 kg inclus)',
  'Flex Biz (15 kg Cabin + Lounge/Seat)': 'Flex Biz (15 kg cabine + salon/siège)',
  'Starter (7 kg Carry-On Only)': 'Starter (7 kg cabine seulement)',
  'Starter Plus (20 kg Included)': 'Starter Plus (20 kg inclus)',
  'Starter Max / Business (30 kg)': 'Starter Max / Affaires (30 kg)',
  'Fly Light (Under-Seat Only)': 'Fly Light (sous le siège seulement)',
  'Fly / Optima': 'Fly / Optima',
  'Fly Grande (Cabin + 25 kg Checked)': 'Fly Grande (cabine + 25 kg soute)',
  'Standard / Published Policy': 'Politique standard publiée'
};

function translateFareNoteFr(fareNote: string, airlineId: string, fareFamilyId?: string): string {
  const isRegionalNote = /Transatlantic|Transpacific|Within Europe|Long-Haul|Europe|Asia|South America|Peru|Brazil|Neighbor Island/i.test(fareNote);
  if (airlineId === 'flair' && fareFamilyId === 'basic' && !isRegionalNote) {
    return 'Tarif Bare Flair sans options : bagage de cabine dès 39 $ CAD en ligne ; 1er bagage enregistré env. 49 $ CAD, 2e env. 69 $ CAD.';
  }

  return fareNote
    .replace(/Canada\s*\/\s*US\s*↔\s*Europe\s*\(Transatlantic\):/gi, 'Canada / É.-U. ↔ Europe (Transatlantique) :')
    .replace(/Canada\s*\/\s*US\s*↔\s*Asia\s*&\s*Pacific:/gi, 'Canada / É.-U. ↔ Asie et Pacifique :')
    .replace(/Canada\s*\/\s*US\s*↔\s*Asia\s*\(Transpacific\):/gi, 'Canada / É.-U. ↔ Asie (Transpacifique) :')
    .replace(/Canada\s*\/\s*US\s*↔\s*South America:/gi, 'Canada / É.-U. ↔ Amérique du Sud :')
    .replace(/Canada\s*\/\s*US\s*↔\s*Peru\s*&\s*Brazil\s*\(South America\):/gi, 'Canada / É.-U. ↔ Pérou et Brésil (Amérique du Sud) :')
    .replace(/US\s*\/\s*Canada\s*↔\s*Europe\s*\(Transatlantic\):/gi, 'É.-U. / Canada ↔ Europe (Transatlantique) :')
    .replace(/US\s*\/\s*Canada\s*↔\s*Asia\s*&\s*Pacific:/gi, 'É.-U. / Canada ↔ Asie et Pacifique :')
    .replace(/US\s*\/\s*Canada\s*↔\s*South America:/gi, 'É.-U. / Canada ↔ Amérique du Sud :')
    .replace(/US\s*↔\s*Europe\s*\(Transatlantic\):/gi, 'É.-U. ↔ Europe (Transatlantique) :')
    .replace(/North America\s*↔\s*Europe\s*\(Transatlantic Long-Haul\):/gi, 'Amérique du Nord ↔ Europe (Transatlantique long-courrier) :')
    .replace(/North America\s*↔\s*Europe\s*\(Transatlantic\):/gi, 'Amérique du Nord ↔ Europe (Transatlantique) :')
    .replace(/Transatlantic\s*\(Canada\s*\/\s*US\s*↔\s*UK\/Europe\):/gi, 'Transatlantique (Canada / É.-U. ↔ R.-U./Europe) :')
    .replace(/Transatlantic\s*\(Canada\s*\/\s*US\s*↔\s*Ireland\/Europe\):/gi, 'Transatlantique (Canada / É.-U. ↔ Irlande/Europe) :')
    .replace(/Transatlantic\s*\(Canada\s*\/\s*US\s*↔\s*Europe\):/gi, 'Transatlantique (Canada / É.-U. ↔ Europe) :')
    .replace(/Europe\s*↔\s*Asia:/gi, 'Europe ↔ Asie :')
    .replace(/Within Europe\s*\(Short-Haul\):/gi, 'Intra-Europe (court-courrier) :')
    .replace(/Within Europe:/gi, 'Intra-Europe :')
    .replace(/Long-Haul Americas\s*\(Transatlantic\):/gi, 'Long-courrier Amériques (Transatlantique) :')
    .replace(/Long-Haul Asia\s*&\s*Pacific:/gi, 'Long-courrier Asie et Pacifique :')
    .replace(/Long-Haul Asia\s*\/\s*Qatar:/gi, 'Long-courrier Asie / Qatar :')
    .replace(/Long-Haul Asia:/gi, 'Long-courrier Asie :')
    .replace(/Long-Haul South America:/gi, 'Long-courrier Amérique du Sud :')
    .replace(/North America Mainland flights:/gi, 'Vols continentaux Amérique du Nord :')
    .replace(/Neighbor Island Hawaii flights:/gi, 'Vols inter-îles Hawaï :')
    .replace(/International Asia\s*\/\s*Oceania\s*\(Transpacific\):/gi, 'Asie / Océanie international (Transpacifique) :')
    .replace(/Domestic Australia\s*&\s*Trans-Tasman:/gi, 'Intérieur Australie et Trans-Tasman :')
    .replace(/North America,\s*Caribbean\s*&\s*Latin America:/gi, 'Amérique du Nord, Caraïbes et Amérique latine :')
    .replace(/Canada\s*\/\s*US\s*&\s*Sun flights:/gi, 'Vols Canada / É.-U. et Soleil :')
    .replace(/\bNorth America & Sun flights:/gi, 'Vols Amérique du Nord et Soleil :')
    .replace(/\bNorth America\/Sun flights:/gi, 'Vols Amérique du Nord/Soleil :')
    .replace(/\bCanada\/US routes:/gi, 'Liaisons Canada/É.-U. :')
    .replace(/\bdoes NOT include an overhead carry-on \(under-seat personal item only\)\./gi, 'n’inclut PAS le bagage de cabine en coffre (article personnel sous le siège seulement).')
    .replace(/\bBasic Economy does NOT allow overhead carry-on on North America\/Sun routes \(under-seat personal item only; \$65 CAD gate-check fee if brought\)\./gi, 'Économie Base n’autorise PAS le bagage de cabine sur les vols Amérique du Nord/Soleil (article personnel sous le siège seulement ; frais de 65 $ CAD à la porte).')
    .replace(/\ballows personal item only \(no overhead carry-on unless Premier\/cardholder\)\./gi, 'autorise l’article personnel seulement (aucun bagage de cabine sauf membre Premier/titulaire de carte).')
    .replace(/\bIncludes 1 free overhead carry-on roller \+ personal item\./gi, 'Inclut 1 bagage de cabine gratuit + article personnel.')
    .replace(/\bIncludes free overhead carry-on \+ personal item\./gi, 'Inclut bagage de cabine gratuit + article personnel.')
    .replace(/\bincludes 1 free overhead carry-on \+ personal item/gi, 'inclut 1 bagage de cabine gratuit + article personnel')
    .replace(/\bincludes 1 overhead carry-on \+ personal item/gi, 'inclut 1 bagage de cabine + article personnel')
    .replace(/\bincludes 1 overhead carry-on/gi, 'inclut 1 bagage de cabine')
    .replace(/\bincludes a free overhead carry-on \+ personal item/gi, 'inclut un bagage de cabine gratuit + article personnel')
    .replace(/\bincludes 1 free carry-on and 1 free checked bag/gi, 'inclut 1 bagage de cabine gratuit et 1 bagage enregistré gratuit')
    .replace(/\bincludes free overhead carry-on \+ personal item/gi, 'inclut bagage de cabine gratuit + article personnel')
    .replace(/\bexcludes overhead carry-on/gi, 'exclut le bagage de cabine en coffre')
    .replace(/\bexcludes checked luggage/gi, 'exclut les bagages enregistrés')
    .replace(/\bexcludes checked bags/gi, 'exclut les bagages enregistrés')
    .replace(/\bfree overhead carry-on\b/gi, 'bagage de cabine gratuit')
    .replace(/\boverhead carry-on\b/gi, 'bagage de cabine')
    .replace(/\bpersonal item only\b/gi, 'article personnel seulement')
    .replace(/\bpersonal item\b/gi, 'article personnel')
    .replace(/\b1st checked bag is\b/gi, '1er bagage enregistré :')
    .replace(/\b1st checked bag\b/gi, '1er bagage enregistré')
    .replace(/\b2nd checked bag is\b/gi, '2e bagage enregistré :')
    .replace(/\b2nd checked bag\b/gi, '2e bagage enregistré')
    .replace(/\b2nd bag is\b/gi, '2e bagage :')
    .replace(/\b1st bag is\b/gi, '1er bagage :')
    .replace(/\b1 free checked bag\b/gi, '1 bagage enregistré gratuit')
    .replace(/\b2 free checked bags\b/gi, '2 bagages enregistrés gratuits')
    .replace(/\b3 free checked bags\b/gi, '3 bagages enregistrés gratuits')
    .replace(/\bfree checked bags\b/gi, 'bagages enregistrés gratuits')
    .replace(/\bfree checked bag\b/gi, 'bagage enregistré gratuit')
    .replace(/\bfree carry-on included\./gi, 'Bagage de cabine gratuit inclus.')
    .replace(/\bfree carry-on\b/gi, 'bagage de cabine gratuit')
    .replace(/\boff-peak\b/gi, 'hors pointe')
    .replace(/\bpeak\b/gi, 'période de pointe')
    .replace(/\bwithin 24h\/airport\b/gi, 'à moins de 24 h / aéroport')
    .replace(/\bwithin 24h\b/gi, 'à moins de 24 h')
    .replace(/\bcheaper prepaid >24h\b/gi, 'moins cher prépayé >24 h')
    .replace(/\blower if prepaid >24h\b/gi, 'moins cher si prépayé >24 h')
    .replace(/\bunder seat only\b/gi, 'sous le siège uniquement')
    .replace(/\bunder-seat bag\b/gi, 'sac sous le siège')
    .replace(/\bprepaid\b/gi, 'prépayé')
    .replace(/\bonline\b/gi, 'en ligne')
    .replace(/\bat airport\b/gi, 'à l’aéroport')
    .replace(/\bat gate\b/gi, 'à la porte')
    .replace(/\bincluded\b/gi, 'inclus')
    .replace(/\bincludes\b/gi, 'inclut')
    .replace(/\binclude\b/gi, 'incluent')
    .replace(/\bcharges\b/gi, 'facture')
    .replace(/\beach\b/gi, 'chacun')
    .replace(/\bup to\b/gi, 'jusqu’à')
    .replace(/\blbs\b/g, 'lb')
    .replace(/\bapprox\s+/gi, 'env. ')
    .replace(/\bacross all routes\b/gi, 'sur toutes les liaisons')
    .replace(/\bacross all route regions\b/gi, 'sur toutes les régions')
    .replace(/\bon transatlantic flights\b/gi, 'sur les vols transatlantiques')
    .replace(/\bon transatlantic routes\b/gi, 'sur les liaisons transatlantiques')
    .replace(/\bon transpacific flights\b/gi, 'sur les vols transpacifiques')
    .replace(/\bSouth America\b/g, 'Amérique du Sud')
    .replace(/\bNorth America\b/g, 'Amérique du Nord')
    .replace(/\bLong-haul\b/g, 'Long-courrier')
    .replace(/\blong-haul\b/g, 'long-courrier')
    .replace(/\bchecked baggage\b/gi, 'bagages enregistrés')
    .replace(/\bchecked bags\b/gi, 'bagages enregistrés')
    .replace(/\bchecked bag\b/gi, 'bagage enregistré')
    .replace(/\bcarry-on bags\b/gi, 'bagages de cabine')
    .replace(/\bcarry-on\b/gi, 'bagage de cabine')
    .replace(/\bAmericas routes include\b/gi, 'Les liaisons Amériques incluent')
    .replace(/\bEstimate from published airline fee tables\. Airlines change fees — confirm at booking\./gi, 'Estimation selon les barèmes publiés. Les transporteurs modifient leurs tarifs — confirmez à la réservation.')
    .replace(/CAD\s*\$(\d+(?:[.,]\d+)?)/g, '$1 $ CAD')
    .replace(/AUD\s*\$(\d+(?:[.,]\d+)?)/g, '$1 $ AUD')
    .replace(/~?\$(\d+(?:[.,]\d+)?)\s*(CAD|USD|AUD)\b/g, '$1 $ $2')
    .replace(/~?\$(\d+(?:[.,]\d+)?)/g, '$1 $')
    .replace(/€(\d+(?:[.,]\d+)?)/g, '$1 €')
    .replace(/£(\d+(?:[.,]\d+)?)/g, '$1 £')
    .replace(/₹([\d,]+(?:\.\d+)?)/g, '$1 ₹');
}

export function localizeFareFamily(fam: AirlineFareFamily, airlineId: string, lang: AppLang): AirlineFareFamily {
  if (lang === 'en-CA') return fam;
  if (lang === 'zh-Hans') return localizeFareFamilyZh(fam, airlineId);

  return {
    ...fam,
    name: FARE_FAMILY_NAME_MAP_FR[fam.name] || fam.name,
    carryOnRestrictionNotice: translateCarryOnRestrictionNotice(fam.carryOnRestrictionNotice),
    fareNote: translateFareNoteFr(fam.fareNote, airlineId, fam.id)
  };
}

export function translateBagFeeResult(res: BagFeeCalculationResult | null, lang: AppLang): BagFeeCalculationResult | null {
  if (!res || lang === 'en-CA') return res;
  if (lang === 'zh-Hans') return translateBagFeeResultZh(res);
  if (!res.hasFeeData) {
    return {
      ...res,
      routeRegionLabel: res.routeRegion ? getRouteRegionShortLabel(res.routeRegion, lang) : res.routeRegionLabel,
      feeNotes: 'Estimation non disponible — vérifiez la politique de la compagnie aérienne',
      disclaimer: 'Estimation non disponible — vérifiez la politique de la compagnie aérienne. Confirmez toujours les frais de bagages directement auprès du transporteur avant le départ.'
    };
  }

  const feeRecord = AIRLINE_BAGGAGE_FEES.find(
    (f) => f.airlineName.toLowerCase() === res.airlineName.toLowerCase()
  );
  const airlineId = feeRecord?.airlineId || '';
  const localizedFeeNotes =
    feeRecord && res.feeNotes === feeRecord.feeNotes && AIRLINE_FEES_FR[airlineId]?.feeNotes
      ? AIRLINE_FEES_FR[airlineId].feeNotes
      : res.feeNotes
      ? translateFareNoteFr(res.feeNotes, airlineId, res.fareFamilyId)
      : res.feeNotes;

  const localizedUsdNote = res.usdEquivalentNote
    ? res.usdEquivalentNote
        .replace(/^approx\s*~?/i, 'env. ')
        .replace(/\$(\d+(?:[.,]\d+)?)\s*USD/i, '$1 $ USD')
    : undefined;

  return {
    ...res,
    lastVerified: res.lastVerified ? formatVerifiedDateFr(res.lastVerified) : res.lastVerified,
    usdEquivalentNote: localizedUsdNote,
    totalEstimatedFeeFormatted: formatFeeAmountFr(res.totalEstimatedFee, res.currencySymbol, res.currency),
    fareFamilyName: res.fareFamilyName ? (FARE_FAMILY_NAME_MAP_FR[res.fareFamilyName] || res.fareFamilyName) : undefined,
    routeRegionLabel: res.routeRegion ? getRouteRegionShortLabel(res.routeRegion, lang) : res.routeRegionLabel,
    carryOnRestrictionNotice: translateCarryOnRestrictionNotice(res.carryOnRestrictionNotice),
    feeNotes: localizedFeeNotes,
    breakdown: res.breakdown.map((b) => ({
      ...b,
      baseFeeFormatted:
        b.baseFee === 0
          ? 'Inclus dans le tarif (0 $)'
          : formatFeeAmountFr(b.baseFee, res.currencySymbol, res.currency),
      subtotalFormatted:
        b.subtotal === 0
          ? 'Inclus (0 $)'
          : formatFeeAmountFr(b.subtotal, res.currencySymbol, res.currency),
      overweightReason: b.overweightReason
        ? b.overweightReason
            .replace(/exceeds carry-on limit/i, 'dépasse la limite de cabine')
            .replace(/(\d+(?:\.\d+)?)\s*lbs exceeds (\d+)\s*lbs limit/i, '$1 lb dépasse la limite de $2 lb')
        : undefined
    })),
    disclaimer: 'Estimation d’après les barèmes publiés. Les frais varient selon la liaison, la famille tarifaire, le statut de fidélité et le moment d’achat — confirmez auprès de votre transporteur.'
  };
}

export function getAirlineGuideFaqs(rawGuide: AirlineGuideItem, lang: AppLang): PlainFaqItem[] {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  if (rawGuide.id === 'flair') {
    if (isZh) return FLAIR_BAGGAGE_FAQS_ZH;
    return isFr ? FLAIR_BAGGAGE_FAQS_FR : FLAIR_BAGGAGE_FAQS;
  }
  const guide = getLocalizedAirlineGuide(rawGuide, lang);
  const formatCheckedFee = (amt: number) =>
    isZh
      ? formatAirlineFeeZh(amt, guide.fees.currencySymbol, guide.fees.currency)
      : isFr
        ? formatAirlineFeeFr(amt, guide.fees.currencySymbol, guide.fees.currency)
        : amt === 0
          ? 'free ($0)'
          : guide.fees.currencySymbol.includes(guide.fees.currency)
            ? `${guide.fees.currencySymbol}${amt}`
            : `${guide.fees.currencySymbol}${amt} ${guide.fees.currency}`;

  if (isZh) {
    return [
      {
        question: `${guide.name} 的随身行李最大尺寸是多少？`,
        answer: `${guide.name} 的随身行李最大尺寸为 ${guide.limits.carryOnLimit}。行李箱滚轮、把手和外侧口袋均计入尺寸内，必须能放入机场测量框。`
      },
      {
        question: `${guide.name} 对随身行李有限重吗？`,
        answer: `${guide.limits.carryOnWeightLimit}。无论任何情况，您都必须能够独立、安全地将随身行李举入飞机头顶行李舱，无需乘务员协助。`
      },
      {
        question: `${guide.name} 托运行李费用是多少？`,
        answer: `基础票价标准（${getBaselineFirstBagContext(rawGuide.id, lang)}）：第 1 件托运行李为 ${formatCheckedFee(guide.fees.firstCheckedFee)}，第 2 件托运行李为 ${formatCheckedFee(guide.fees.secondCheckedFee)}。高级舱位旅客通常享有更多免费托运行李额度。`
      },
      {
        question: `GateReady 如何帮助您准备 ${guide.name} 的行李？`,
        answer: `GateReady 会预先匹配 ${guide.name} 的随身行李测量框尺寸，按出发国核对 TSA / 加拿大 CATSA 3-1-1 液体规则，扣除行李箱空箱自重（皮重），并在出发前估算托运费用。请务必直接向 ${guide.name} 核实具体航线、票价类型与实际承运航司条款。`
      }
    ];
  }

  if (isFr) {
    return [
      {
        question: `Quelles sont les dimensions maximales du bagage de cabine chez ${guide.name} ?`,
        answer: `Les dimensions maximales du bagage de cabine chez ${guide.name} sont de ${guide.limits.carryOnLimit}. Les roulettes, poignées et pochettes extérieures sont comprises dans ces mesures et doivent entrer dans les gabarits à l’aéroport.`
      },
      {
        question: `Y a-t-il une limite de poids pour le bagage de cabine chez ${guide.name} ?`,
        answer: `${guide.limits.carryOnWeightLimit}. Dans tous les cas, vous devez pouvoir soulever votre bagage de cabine et le placer vous-même dans le coffre supérieur en toute sécurité.`
      },
      {
        question: `Combien coûte un bagage enregistré chez ${guide.name} ?`,
        answer: `Tarif de base (${getBaselineFirstBagContext(rawGuide.id, lang)}) : le premier bagage enregistré est de ${formatCheckedFee(guide.fees.firstCheckedFee)}, et le deuxième bagage enregistré est de ${formatCheckedFee(guide.fees.secondCheckedFee)}. Les passagers des cabines supérieures bénéficient souvent de bagages gratuits supplémentaires.`
      },
      {
        question: `Comment GateReady aide-t-il à préparer ses bagages pour ${guide.name} ?`,
        answer: `GateReady précalibre les dimensions de gabarit de cabine de ${guide.name}, vérifie les règles de liquides 3-1-1 de la TSA et de l’ACSTA canadienne, soustrait le poids à vide (tare) de vos valises et estime vos frais de bagages avant votre départ. Vérifiez toujours la liaison, la famille tarifaire et le transporteur exploitant directement auprès de ${guide.name}.`
      }
    ];
  }

  return [
    {
      question: `What are the maximum carry-on dimensions for ${guide.name}?`,
      answer: `${guide.name}'s maximum carry-on dimensions are ${guide.limits.carryOnLimit}. Luggage wheels, handles, and external pockets are included in these measurements and must fit inside airport sizers.`
    },
    {
      question: `Is there a weight limit on ${guide.name} carry-on luggage?`,
      answer: `${guide.limits.carryOnWeightLimit}. In all cases, you must be able to lift your carry-on bag into the aircraft overhead locker safely without crew assistance.`
    },
    {
      question: `How much does a checked bag cost on ${guide.name}?`,
      answer: `Baseline fare (${getBaselineFirstBagContext(rawGuide.id, lang)}): the first checked bag is ${formatCheckedFee(guide.fees.firstCheckedFee)}, and the second checked bag is ${formatCheckedFee(guide.fees.secondCheckedFee)}. Premium cabin passengers often receive additional complimentary luggage.`
    },
    {
      question: `How does GateReady help with ${guide.name} packing?`,
      answer: `GateReady pre-calibrates ${guide.name}'s carry-on sizer dimensions, checks TSA 3-1-1 / Canadian CATSA liquids rules, accounts for empty luggage tare weight, and estimates baggage fees before you leave home. Always verify route, fare family, and codeshare operating-carrier terms directly with ${guide.name}.`
    }
  ];
}
