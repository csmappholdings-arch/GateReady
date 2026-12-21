import { AppLang } from './config';
import { BaggageLimitInfo, GateCheckItem, TravelType } from '../types/travel';
import { CarSpaceCapacity, getDefaultChecklistForMode, tsa311Rules } from '../data/allowances';
import { PLAN_DEFINITIONS, PlanDefinition } from '../data/planEntitlements';
import { ResolvedEntryRequirement } from '../data/entryRequirementsData';
import { AIRLINE_LIMITS_FR, formatVerifiedDateFr } from './airlinesFr';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';
import {
  PLAN_DEFINITIONS_ZH,
  CAR_CAPACITIES_ZH,
  tsa311RulesZh,
  localizeAllowanceLimitZh,
  getDefaultChecklistForModeZh,
  localizeEntryRequirementZh
} from './appZh';

export const PLAN_DEFINITIONS_FR: Record<'FREE' | 'SILVER' | 'GOLD' | 'PLATINUM', PlanDefinition> = {
  FREE: {
    ...PLAN_DEFINITIONS.FREE,
    name: 'Free Starter',
    badge: 'Départ',
    formattedMonthly: '0 $ CA',
    formattedYearly: '0 $ CA',
    tagline: 'Idéal pour les voyageurs occasionnels qui préparent un voyage à la fois.',
    features: [
      '1 voyageur',
      '1 voyage actif',
      'Max 2 bagages (1 enregistré + 1 bagage de cabine)',
      'Balances à bagages intelligentes',
      'Vérificateur de liquides règle 3-1-1',
      `Franchises de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé)`,
      'Synchronisation infonuagique personnelle (tous vos appareils)'
    ]
  },
  SILVER: {
    ...PLAN_DEFINITIONS.SILVER,
    name: 'Silver',
    badge: 'Voyageurs solos',
    formattedMonthly: '1,99 $ CA',
    formattedYearly: '19,99 $ CA',
    tagline: 'Pour les voyageurs solos et d’affaires qui veulent bagages illimités, tare et outils de valise.',
    features: [
      '1 voyageur',
      '2 voyages actifs',
      'Bagages et balances illimités',
      'Déduction du poids à vide (tare)',
      'Optimiseur pour rééquilibrer les bagages',
      'Étiquettes de récupération QR d’urgence',
      'Infos cabine d’avion (10 familles d’appareils)',
      'Portefeuille de voyage (fidélité et codes PNR)',
      'Listes de vérification PDF imprimables',
      'Synchronisation infonuagique personnelle (tous vos appareils)'
    ]
  },
  GOLD: {
    ...PLAN_DEFINITIONS.GOLD,
    name: 'Gold',
    badge: 'Couples et petites familles',
    formattedMonthly: '3,99 $ CA',
    formattedYearly: '29,99 $ CA',
    tagline: 'Pour les couples et petites familles souhaitant des voyages illimités et la synchronisation pour 2 voyageurs.',
    features: [
      '2 voyageurs (couples et accompagnateurs)',
      'Voyages actifs illimités',
      'Bagages et balances illimités',
      'Synchronisation compagnon (2 voyageurs)',
      'Tout ce qui est inclus dans Silver'
    ]
  },
  PLATINUM: {
    ...PLAN_DEFINITIONS.PLATINUM,
    name: 'Platinum All-Inclusive',
    badge: 'Tout-Inclus',
    formattedMonthly: '4,99 $ CA',
    formattedYearly: '39,99 $ CA',
    tagline: 'Pour les grands voyageurs et les familles nombreuses désirant une tranquillité d’esprit complète.',
    features: [
      'Voyageurs et membres de la famille illimités',
      'Voyages actifs illimités',
      'Bagages et balances illimités',
      'Partage familial sur appareils illimités',
      'Tout ce qui est inclus dans Gold'
    ]
  }
};

export function getPlanDefinitionsForLang(
  lang: AppLang
): Record<'FREE' | 'SILVER' | 'GOLD' | 'PLATINUM', PlanDefinition> {
  if (lang === 'zh-Hans') return PLAN_DEFINITIONS_ZH;
  return lang === 'fr-CA' ? PLAN_DEFINITIONS_FR : PLAN_DEFINITIONS;
}

const OTHER_LIMITS_FR: Record<
  string,
  {
    personalLimit: string;
    carryOnLimit: string;
    checkedLimit: string;
    carryOnWeightLimit?: string;
    checkedWeightLimit?: string;
    notes?: string;
  }
> = {
  amtrak: {
    personalLimit: '25 lb (11 kg) max, 14 x 11 x 7 po — 2 articles gratuits',
    carryOnLimit: '2 sacs jusqu’à 50 lb (23 kg) chacun, 28 x 22 x 14 po',
    checkedLimit: '2 bagages enregistrés gratuits (jusqu’à 50 lb chacun) sur les liaisons équipées',
    carryOnWeightLimit: '50 lb (23 kg) par bagage (2 bagages autorisés)',
    checkedWeightLimit: '50 lb (23 kg) par bagage jusqu’à 4 bagages (2 premiers gratuits)',
    notes: 'Franchise gratuite totale : 2 articles personnels + 2 bagages de cabine par passager. Bagages supplémentaires : 20 $ chacun.'
  },
  eurostar: {
    personalLimit: '1 petit article (sac à main, sac d’ordinateur, mallette)',
    carryOnLimit: 'Standard : 2 pièces de bagage (jusqu’à 33,5 po / 85 cm sur le côté le plus long)',
    checkedLimit: 'Aucun service de bagage enregistré (tous vos bagages voyagent avec vous)',
    carryOnWeightLimit: 'Aucune limite de poids (tant que vous pouvez soulever et porter seul)',
    checkedWeightLimit: 'S.O.',
    notes: 'Aucune restriction de volume de liquides sur Eurostar ! Vous pouvez apporter boissons et articles de toilette grand format.'
  },
  viarail: {
    personalLimit: '1 article personnel max 25 lb (11,5 kg), 17 x 13 x 6 po',
    carryOnLimit: '1 grand bagage (50 lb / 23 kg) ou 2 bagages moyens (40 lb chacun)',
    checkedLimit: 'Service de bagages enregistrés sur certains trains longue distance (max 50 lb)',
    carryOnWeightLimit: '50 lb (23 kg) pour 1 bagage ou 2 x 40 lb',
    checkedWeightLimit: '50 lb (23 kg)',
    notes: 'Les franchises varient légèrement entre le Corridor (Québec–Windsor) et les trains-couchettes régionaux.'
  },
  brightline: {
    personalLimit: '1 article personnel (sous le siège) gratuit sur tous les billets',
    carryOnLimit: '24 x 12 x 12 po, max 48 lb (inclus en PREMIUM, 10 $ en SMART)',
    checkedLimit: '50 lb max, 28 x 22 x 14 po (frais de 25 $ ou inclus en PREMIUM)',
    carryOnWeightLimit: '48 lb (21,7 kg)',
    checkedWeightLimit: '50 lb (22,6 kg)',
    notes: 'L’embarquement de plain-pied facilite le transport des valises. Dépôt de bagages disponible dans toutes les gares.'
  },
  shinkansen: {
    personalLimit: 'Sacs à main, sacs de courses, petits sacs à dos sur le porte-bagages supérieur ou sur les genoux',
    carryOnLimit: 'Jusqu’à 2 pièces, max 30 kg chacune, dimensions totales ≤ 160 cm',
    checkedLimit: 'Réservation obligatoire d’espace bagage hors format pour 160–250 cm',
    carryOnWeightLimit: '30 kg (66 lb) par pièce, max 2 pièces',
    checkedWeightLimit: 'S.O. — à bord avec vous',
    notes: 'Les bagages mesurant entre 160 cm et 250 cm au total exigent un siège réservé avec espace hors format (Tokaido/Sanyo/Kyushu Shinkansen).'
  },
  greyhound: {
    personalLimit: '1 article personnel (max 25 lb) sous le siège ou sur la tablette supérieure',
    carryOnLimit: '1 bagage en cabine (jusqu’à 25 lb) à bord',
    checkedLimit: '1 bagage en soute gratuit sous l’autocar (jusqu’à 50 lb, max 62 po linéaires)',
    carryOnWeightLimit: '25 lb (11,3 kg)',
    checkedWeightLimit: '50 lb (22,6 kg) — frais de 20 $ pour le 2e bagage',
    notes: 'Aucun contrôle de liquides comme à l’aéroport. Wi-Fi et prises électriques gratuits sur les autocars modernes.'
  },
  flixbus: {
    personalLimit: '1 article personnel max 16 x 12 x 7 po (max 15 lb / 7 kg)',
    carryOnLimit: 'Rangement sous le siège ou sur la tablette supérieure',
    checkedLimit: '1 bagage en soute max 31 x 20 x 12 po (jusqu’à 50 lb / 20 kg) inclus gratuitement',
    carryOnWeightLimit: '15 lb (7 kg)',
    checkedWeightLimit: '50 lb (20 kg)',
    notes: 'Des bagages supplémentaires peuvent être ajoutés en ligne à l’avance. Billets électroniques acceptés sur téléphone.'
  },
  megabus: {
    personalLimit: '1 petit article (sac à main, mallette, sac d’ordinateur) sur les genoux ou sous le siège',
    carryOnLimit: 'Petit sac personnel en cabine',
    checkedLimit: '1 bagage par billet (jusqu’à 50 lb / 23 kg, max 62 po linéaires)',
    carryOnWeightLimit: 'Format sous le siège / sur les genoux',
    checkedWeightLimit: '50 lb (23 kg)',
    notes: 'La valise ne doit pas dépasser 62 po (L+l+H). Le chauffeur aide au chargement en soute.'
  },
  royalcaribbean: {
    personalLimit: 'Sac de jour en cabine avec passeport, médicaments, bijoux, maillots et objets de valeur',
    carryOnLimit: 'Doit passer dans le scanner de sécurité du terminal portuaire (env. 24 x 16 po)',
    checkedLimit: 'Aucune limite numérique stricte (2 valises par passager recommandées, max 50 lb chacune)',
    carryOnWeightLimit: 'Aucune limite de poids (transporté par le passager)',
    checkedWeightLimit: '50 lb (23 kg) recommandé par bagage pour les porteurs',
    notes: 'IMPORTANT : Les multiprises parasurtenseurs, fers à repasser et chandelles sont confisqués au contrôle portuaire.'
  },
  carnival: {
    personalLimit: 'Sac personnel avec carte d’embarquement, passeports et articles essentiels',
    carryOnLimit: 'Passage au scanner 24 x 16 po au terminal',
    checkedLimit: 'Jusqu’à 2 bagages par passager (50 lb chacun) remis aux porteurs',
    carryOnWeightLimit: 'Aucune limite de poids',
    checkedWeightLimit: '50 lb (23 kg) par pièce',
    notes: 'Chaque adulte peut apporter 1 bouteille fermée de 750 mL de vin/champagne dans son bagage à main le jour d’embarquement.'
  },
  norwegian: {
    personalLimit: 'Sac de jour pour l’après-midi d’embarquement en attendant la livraison des valises en cabine',
    carryOnLimit: 'Passe dans les scanners du terminal portuaire',
    checkedLimit: '2 bagages par passager (jusqu’à 50 lb chacun) remis aux porteurs du terminal',
    carryOnWeightLimit: 'Aucune limite de poids',
    checkedWeightLimit: '50 lb (23 kg)',
    notes: 'Les étiquettes de bagage du navire doivent être agrafées à tous les bagages enregistrés avant d’arriver au port.'
  }
};

export function localizeAllowanceLimit(limit: BaggageLimitInfo, lang: AppLang): BaggageLimitInfo {
  if (lang === 'en-CA') return limit;
  if (lang === 'zh-Hans') return localizeAllowanceLimitZh(limit);
  const fr = AIRLINE_LIMITS_FR[limit.id] || OTHER_LIMITS_FR[limit.id];
  if (!fr) return limit;
  return {
    ...limit,
    personalLimit: fr.personalLimit,
    carryOnLimit: fr.carryOnLimit,
    checkedLimit: fr.checkedLimit,
    carryOnWeightLimit: fr.carryOnWeightLimit ?? limit.carryOnWeightLimit,
    checkedWeightLimit: fr.checkedWeightLimit ?? limit.checkedWeightLimit,
    notes: fr.notes ?? limit.notes
  };
}

export const CAR_CAPACITIES_FR: CarSpaceCapacity[] = [
  {
    sizeCategory: 'Grand VUS / Fourgonnette',
    exampleVehicles: 'Chevy Suburban, Ford Expedition, Honda Odyssey, Toyota Sienna',
    capacityLuggage: '6 à 8 valises standards de 24 po + 4 à 6 sacs à dos',
    trunkVolumeCuFt: '35 à 42 pi³ (3e rangée relevée) / 80+ pi³ (rabattue)',
    suitcaseCount: 8,
    recommendations: [
      'Placez d’abord les valises les plus lourdes à plat au plancher.',
      'Réservez les sacs à dos souples pour l’espace aux pieds et les recoins.',
      'Assurez-vous de ne pas obstruer la lunette arrière pour la sécurité du conducteur.',
      'Gardez la trousse d’urgence et de premiers soins accessible sur le dessus.'
    ]
  },
  {
    sizeCategory: 'VUS intermédiaire / compact',
    exampleVehicles: 'Toyota RAV4, Honda CR-V, Subaru Outback, Mazda CX-5',
    capacityLuggage: '3 à 5 valises standards de 24 po + 3 sacs à dos',
    trunkVolumeCuFt: '30 à 38 pi³',
    suitcaseCount: 4,
    recommendations: [
      'Placez les valises de cabine à la verticale sur le côté pour optimiser le plancher.',
      'Utilisez le cache-bagages pour dissimuler les objets de valeur lors des arrêts.',
      'Répartissez le poids équitablement entre les côtés gauche et droit.'
    ]
  },
  {
    sizeCategory: 'Berline pleine grandeur / intermédiaire',
    exampleVehicles: 'Toyota Camry, Honda Accord, Tesla Model 3, Hyundai Sonata',
    capacityLuggage: '2 à 3 valises standards + 2 sacs polochons',
    trunkVolumeCuFt: '15 à 17 pi³',
    suitcaseCount: 3,
    recommendations: [
      'Laissez du jeu pour les bras de charnière du coffre lors de la fermeture.',
      'Les sacs polochons souples épousent mieux les passages de roues que les valises rigides.'
    ]
  },
  {
    sizeCategory: 'Compacte / À hayon',
    exampleVehicles: 'Honda Civic, VW Golf, Toyota Corolla, Mini Cooper',
    capacityLuggage: '1 à 2 valises standards + 2 petits sacs à dos',
    trunkVolumeCuFt: '11 à 14 pi³',
    suitcaseCount: 2,
    recommendations: [
      'Rabattez une section de la banquette arrière si vous voyagez à 1 ou 2 personnes.',
      'Utilisez des cubes de compression pour réduire le volume total.'
    ]
  }
];

export function localizeCarCapacities(lang: AppLang, raw: CarSpaceCapacity[]): CarSpaceCapacity[] {
  if (lang === 'zh-Hans') return CAR_CAPACITIES_ZH;
  return lang === 'fr-CA' ? CAR_CAPACITIES_FR : raw;
}

export const tsa311RulesFr = {
  title: 'Règle 3-1-1 de la TSA / ACSTA sur les liquides (contrôle de sûreté)',
  rule34oz: 'Les contenants doivent mesurer 3,4 oz liq. (100 mL) ou moins par article.',
  rule1quart: 'Tous les liquides doivent entrer dans UN sac de plastique transparent refermable de 1 pinte (TSA) ou 1 litre (ACSTA).',
  rule1bag: 'UN seul sac transparent refermable est autorisé par passager dans le bagage de cabine.',
  exemptions: [
    'Médicaments liquides et inhalateurs (à déclarer séparément à l’agent au point de contrôle)',
    'Préparations pour nourrissons, lait maternel et purées pour bébé en quantités raisonnables',
    'Liquides hors taxes achetés après le contrôle de sûreté (dans un sac scellé inviolable)'
  ],
  lithiumBatteryRule:
    'RÈGLE DE SÉCURITÉ CRITIQUE : Les batteries au lithium en vrac et chargeurs portatifs NE DOIVENT JAMAIS être placés en bagage enregistré. Gardez-les en bagage de cabine avec bornes protégées.'
};

export function getTsa311RulesForLang(lang: AppLang) {
  if (lang === 'zh-Hans') return tsa311RulesZh;
  return lang === 'fr-CA' ? tsa311RulesFr : tsa311Rules;
}

export function getDefaultChecklistForModeLocalized(travelType: TravelType, lang: AppLang): GateCheckItem[] {
  if (lang === 'en-CA') {
    return getDefaultChecklistForMode(travelType);
  }
  if (lang === 'zh-Hans') {
    return getDefaultChecklistForModeZh(travelType);
  }
  const ts = Date.now();
  switch (travelType) {
    case 'TRAIN':
      return [
        { id: `gc-${ts}-1`, text: 'Pièce d’identité officielle avec photo ou billet de train prêt pour chaque voyageur', completed: false, required: true },
        { id: `gc-${ts}-2`, text: 'Billet électronique / code-barres enregistré hors ligne', completed: false, required: true },
        { id: `gc-${ts}-3`, text: 'Bagages étiquetés avec votre nom et la gare de destination', completed: false, required: true },
        { id: `gc-${ts}-4`, text: 'Objets de valeur et chargeurs d’ordinateur dans le sac personnel', completed: false, required: true },
        { id: `gc-${ts}-5`, text: 'Oreiller de voyage, bouteille d’eau et collations à portée de main', completed: false, required: false }
      ];
    case 'BUS':
      return [
        { id: `gc-${ts}-1`, text: 'Pièce d’identité officielle avec photo et code QR du billet d’autobus prêts', completed: false, required: true },
        { id: `gc-${ts}-2`, text: 'Horaire de correspondance et adresse du terminus sauvegardés hors ligne', completed: false, required: true },
        { id: `gc-${ts}-3`, text: 'Bagages étiquetés pour la soute de l’autocar', completed: false, required: true },
        { id: `gc-${ts}-4`, text: 'Médicaments, écouteurs et batterie externe dans le sac à main en cabine', completed: false, required: true },
        { id: `gc-${ts}-5`, text: 'Gourde réutilisable et couverture de voyage emballées', completed: false, required: false }
      ];
    case 'CRUISE':
      return [
        { id: `gc-${ts}-1`, text: 'Passeport valide, carte d’embarquement et documents de croisière prêts', completed: false, required: true },
        { id: `gc-${ts}-2`, text: 'Étiquettes du navire imprimées et agrafées aux bagages enregistrés', completed: false, required: true },
        { id: `gc-${ts}-3`, text: 'Sac à main préparé avec maillots et tenue de rechange pour le Jour 1', completed: false, required: true },
        { id: `gc-${ts}-4`, text: 'Ordonnances, bijoux et assurance voyage dans le sac à main', completed: false, required: true },
        { id: `gc-${ts}-5`, text: 'Heure d’arrivée au port confirmée hors ligne', completed: false, required: false }
      ];
    case 'CAR':
      return [
        { id: `gc-${ts}-1`, text: 'Permis de conduire valide, certificat d’immatriculation et assurance auto prêts', completed: false, required: true },
        { id: `gc-${ts}-2`, text: 'Cartes GPS hors ligne téléchargées pour les zones sans réseau', completed: false, required: true },
        { id: `gc-${ts}-3`, text: 'Trousse d’urgence routière, manomètre et câbles de démarrage vérifiés', completed: false, required: true },
        { id: `gc-${ts}-4`, text: 'Collations, glacière et sacs à déchets à portée de main', completed: false, required: true },
        { id: `gc-${ts}-5`, text: 'Trousse de premiers soins, lampe de poche et lunettes soleil dans la console', completed: false, required: false }
      ];
    case 'PLANE':
    default:
      return [
        { id: `gc-${ts}-1`, text: 'Pièce d’identité officielle avec photo ou passeport valide prêt pour tous les voyageurs', completed: false, required: true },
        { id: `gc-${ts}-2`, text: 'Carte d’embarquement / billet de réservation sauvegardé hors ligne', completed: false, required: true },
        { id: `gc-${ts}-3`, text: 'Batteries externes et piles au lithium de rechange en bagage de cabine', completed: false, required: true },
        { id: `gc-${ts}-4`, text: 'Liquides de cabine ≤ 3,4 oz liq. (100 mL) dans 1 sac refermable de 1 L / 1 pinte', completed: false, required: true },
        { id: `gc-${ts}-5`, text: 'Préparation pour nourrissons et médicaments déclarés séparément au contrôle', completed: false, required: false }
      ];
  }
}

export const COUNTRY_NAME_FR: Record<string, string> = {
  'United States': 'États-Unis',
  Canada: 'Canada',
  Mexico: 'Mexique',
  'United Kingdom': 'Royaume-Uni',
  France: 'France',
  Italy: 'Italie',
  Spain: 'Espagne',
  Germany: 'Allemagne',
  Japan: 'Japon',
  'South Korea': 'Corée du Sud',
  Australia: 'Australie',
  Netherlands: 'Pays-Bas',
  Portugal: 'Portugal',
  Switzerland: 'Suisse',
  Greece: 'Grèce',
  Ireland: 'Irlande',
  Thailand: 'Thaïlande',
  Singapore: 'Singapour',
  Vietnam: 'Vietnam',
  India: 'Inde',
  'United Arab Emirates': 'Émirats arabes unis',
  Türkiye: 'Türkiye',
  Turkey: 'Türkiye',
  Brazil: 'Brésil',
  'Costa Rica': 'Costa Rica',
  'Dominican Republic': 'République dominicaine',
  Cuba: 'Cuba',
  Jamaica: 'Jamaïque',
  Bahamas: 'Bahamas',
  'New Zealand': 'Nouvelle-Zélande',
  Taiwan: 'Taïwan',
  Indonesia: 'Indonésie',
  Philippines: 'Philippines',
  China: 'Chine',
  Colombia: 'Colombie',
  Peru: 'Pérou',
  Argentina: 'Argentine',
  Chile: 'Chili',
  Morocco: 'Maroc',
  Egypt: 'Égypte',
  'South Africa': 'Afrique du Sud',
  Kenya: 'Kenya',
  Qatar: 'Qatar',
  Iceland: 'Islande',
  Norway: 'Norvège',
  Sweden: 'Suède',
  Denmark: 'Danemark',
  Finland: 'Finlande',
  Austria: 'Autriche',
  Belgium: 'Belgique',
  Malaysia: 'Malaisie',
  Poland: 'Pologne',
  Panama: 'Panama',
  Ethiopia: 'Éthiopie',
  'Latin America': 'Amérique latine',
  Africa: 'Afrique',
  'Unknown Destination': 'Destination inconnue'
};

const COUNTRY_PREPOSITION_FR: Record<string, string> = {
  'États-Unis': 'aux États-Unis',
  'United States': 'aux États-Unis',
  Canada: 'au Canada',
  Mexique: 'au Mexique',
  Mexico: 'au Mexique',
  'Royaume-Uni': 'au Royaume-Uni',
  'United Kingdom': 'au Royaume-Uni',
  France: 'en France',
  Italie: 'en Italie',
  Italy: 'en Italie',
  Espagne: 'en Espagne',
  Spain: 'en Espagne',
  Allemagne: 'en Allemagne',
  Germany: 'en Allemagne',
  Japon: 'au Japon',
  Japan: 'au Japon',
  'Corée du Sud': 'en Corée du Sud',
  'South Korea': 'en Corée du Sud',
  Australie: 'en Australie',
  Australia: 'en Australie',
  'Pays-Bas': 'aux Pays-Bas',
  Netherlands: 'aux Pays-Bas',
  Portugal: 'au Portugal',
  Suisse: 'en Suisse',
  Switzerland: 'en Suisse',
  Grèce: 'en Grèce',
  Greece: 'en Grèce',
  Irlande: 'en Irlande',
  Ireland: 'en Irlande',
  Thaïlande: 'en Thaïlande',
  Thailand: 'en Thaïlande',
  Singapour: 'à Singapour',
  Singapore: 'à Singapour',
  Vietnam: 'au Vietnam',
  Inde: 'en Inde',
  India: 'en Inde',
  'Émirats arabes unis': 'aux Émirats arabes unis',
  'United Arab Emirates': 'aux Émirats arabes unis',
  Türkiye: 'en Türkiye',
  Turquie: 'en Türkiye',
  Turkey: 'en Türkiye',
  Brésil: 'au Brésil',
  Brazil: 'au Brésil',
  'Costa Rica': 'au Costa Rica',
  'République dominicaine': 'en République dominicaine',
  'Dominican Republic': 'en République dominicaine',
  Cuba: 'à Cuba',
  Jamaïque: 'en Jamaïque',
  Jamaica: 'en Jamaïque',
  Bahamas: 'aux Bahamas',
  'Nouvelle-Zélande': 'en Nouvelle-Zélande',
  'New Zealand': 'en Nouvelle-Zélande',
  Taïwan: 'à Taïwan',
  Taiwan: 'à Taïwan',
  Indonésie: 'en Indonésie',
  Indonesia: 'en Indonésie',
  Philippines: 'aux Philippines',
  Chine: 'en Chine',
  China: 'en Chine',
  Colombie: 'en Colombie',
  Colombia: 'en Colombie',
  Pérou: 'au Pérou',
  Peru: 'au Pérou',
  Argentine: 'en Argentine',
  Argentina: 'en Argentine',
  Chili: 'au Chili',
  Chile: 'au Chili',
  Maroc: 'au Maroc',
  Morocco: 'au Maroc',
  Égypte: 'en Égypte',
  Egypt: 'en Égypte',
  'Afrique du Sud': 'en Afrique du Sud',
  'South Africa': 'en Afrique du Sud',
  Kenya: 'au Kenya',
  Qatar: 'au Qatar',
  Islande: 'en Islande',
  Iceland: 'en Islande',
  Norvège: 'en Norvège',
  Norway: 'en Norvège',
  Suède: 'en Suède',
  Sweden: 'en Suède',
  Danemark: 'au Danemark',
  Denmark: 'au Danemark',
  Finlande: 'en Finlande',
  Finland: 'en Finlande',
  Autriche: 'en Autriche',
  Austria: 'en Autriche',
  Belgique: 'en Belgique',
  Belgium: 'en Belgique',
  Malaisie: 'en Malaisie',
  Malaysia: 'en Malaisie',
  Pologne: 'en Pologne',
  Poland: 'en Pologne',
  Panama: 'au Panama',
  Éthiopie: 'en Éthiopie',
  Ethiopia: 'en Éthiopie'
};

export function formatDestinationTravelHeadingFr(destinationName: string): string {
  const trimmed = destinationName.trim();
  if (!trimmed || trimmed === 'Unknown Destination' || trimmed === 'Destination inconnue') {
    return 'Voyage vers votre destination';
  }
  const direct = COUNTRY_PREPOSITION_FR[trimmed];
  if (direct) return `Voyage ${direct}`;

  const frName = COUNTRY_NAME_FR[trimmed] || trimmed;
  if (COUNTRY_PREPOSITION_FR[frName]) {
    return `Voyage ${COUNTRY_PREPOSITION_FR[frName]}`;
  }
  return `Voyage à ${frName}`;
}

const ENTRY_RULE_EXACT_FR: Record<string, string> = {
  'Must be valid for duration of intended stay': 'Doit être valide pendant toute la durée du séjour prévu',
  'Must be valid for duration of stay': 'Doit être valide pour toute la durée du séjour',
  'Must be valid for duration of intended stay (6 months recommended)':
    'Doit être valide pour toute la durée du séjour prévu (6 mois recommandés)',
  'Must be valid for duration of stay (6 months recommended)':
    'Doit être valide pour toute la durée du séjour (6 mois recommandés)',
  'Must be valid for at least 1 day beyond entry date':
    'Doit être valide au moins 1 jour après la date d’entrée',
  'Must be valid at least 3 months beyond intended departure date from Schengen Area':
    'Doit être valide au moins 3 mois après la date prévue de départ de l’espace Schengen',
  'Must be valid at least 3 months beyond departure date from Schengen Area (6 months recommended)':
    'Doit être valide au moins 3 mois après la date de départ de l’espace Schengen (6 mois recommandés)',
  'Must be valid at least 3 months beyond planned departure from Schengen Area':
    'Doit être valide au moins 3 mois après le départ prévu de l’espace Schengen',
  'Must be valid at least 3 months beyond date of departure from Schengen Area':
    'Doit être valide au moins 3 mois après la date de départ de l’espace Schengen',
  'Must be valid at least 3 months beyond planned departure date from Schengen Area':
    'Doit être valide au moins 3 mois après la date prévue de départ de l’espace Schengen',
  'Must be valid at least 3 months beyond intended departure from Schengen Area':
    'Doit être valide au moins 3 mois après le départ prévu de l’espace Schengen',
  'Must be valid at least 3 months beyond planned departure date':
    'Doit être valide au moins 3 mois après la date prévue de départ',
  'Must be valid at least 3 months beyond departure date (6 months recommended)':
    'Doit être valide au moins 3 mois après la date de départ (6 mois recommandés)',
  'Must be valid at least 3 months beyond entry date':
    'Doit être valide au moins 3 mois après la date d’entrée',
  'Must be valid at least 6 months beyond intended stay with 2 blank pages':
    'Doit être valide au moins 6 mois au-delà du séjour prévu avec 2 pages vierges',
  'Must be valid at least 6 months with minimum 2 blank pages':
    'Doit être valide au moins 6 mois avec au minimum 2 pages vierges',
  'Must be valid at least 6 months from arrival date with 2 blank pages':
    'Doit être valide au moins 6 mois à compter de la date d’arrivée avec 2 pages vierges',
  'Must be valid at least 6 months beyond arrival date':
    'Doit être valide au moins 6 mois après la date d’arrivée',
  'Must be valid at least 6 months beyond date of arrival':
    'Doit être valide au moins 6 mois après la date d’arrivée',
  'Must be valid at least 6 months from arrival date':
    'Doit être valide au moins 6 mois à compter de la date d’arrivée',
  'Must be valid at least 6 months beyond entry date':
    'Doit être valide au moins 6 mois après la date d’entrée',
  'Must be valid at least 6 months from entry date':
    'Doit être valide au moins 6 mois à compter de la date d’entrée',
  'Must be valid at least 6 months from entry date with blank pages':
    'Doit être valide au moins 6 mois à compter de la date d’entrée avec des pages vierges',
  'Must be valid at least 6 months with 2 blank pages':
    'Doit être valide au moins 6 mois avec 2 pages vierges',
  'Must be valid at least 150 days from arrival date (6 months recommended)':
    'Doit être valide au moins 150 jours à compter de la date d’arrivée (6 mois recommandés)',
  'Must be valid at least 30 days beyond departure date with 2 consecutive blank visa pages':
    'Doit être valide au moins 30 jours après la date de départ avec 2 pages de visa vierges consécutives',
  'Must be valid at least 30 days beyond intended departure date with 2 blank pages':
    'Doit être valide au moins 30 jours après la date prévue de départ avec 2 pages vierges',
  'REAL ID compliant driver license or US Passport required for commercial domestic flights':
    'Permis de conduire conforme REAL ID ou passeport américain requis pour les vols intérieurs commerciaux',
  'REAL ID compliant driver license or US Passport required':
    'Permis de conduire conforme REAL ID ou passeport américain requis',
  'Valid government photo ID required for domestic boarding':
    'Pièce d’identité officielle avec photo requise à l’embarquement intérieur',
  'Valid government photo ID required for domestic travel':
    'Pièce d’identité officielle avec photo requise pour les déplacements intérieurs',
  'Valid government photo ID required':
    'Pièce d’identité officielle avec photo requise',
  'Valid government photo ID and citizenship proof required':
    'Pièce d’identité officielle avec photo et preuve de citoyenneté requises',
  'Valid driver license required for domestic road travel':
    'Permis de conduire valide requis pour les déplacements routiers intérieurs',
  'Set your destination city or country to check passport validity rules':
    'Indiquez votre ville ou pays de destination pour vérifier les règles de validité du passeport'
};

const ENTRY_BADGE_EXACT_FR: Record<string, string> = {
  'Visa-free — up to 180 days': 'Sans visa — jusqu’à 180 jours',
  'Visa-free — up to 90 days': 'Sans visa — jusqu’à 90 jours',
  'Visa-free — up to 60 days': 'Sans visa — jusqu’à 60 jours',
  'Visa-free — up to 30 days': 'Sans visa — jusqu’à 30 jours',
  'Visa-free — up to 8 months': 'Sans visa — jusqu’à 8 mois',
  'ETA required before travel — up to 180 days': 'AVE/ETA requise avant le départ — jusqu’à 180 jours',
  'eTA required before travel — up to 90 days': 'AVE/eTA requise avant le départ — jusqu’à 90 jours',
  'eTA required before travel — apply online': 'AVE/eTA requise avant le départ — demande en ligne',
  'e-Visa required before travel — apply online': 'Visa électronique (e-Visa) requis avant le départ — demande en ligne',
  'e-Visa required before travel — up to 90 days': 'Visa électronique (e-Visa) requis avant le départ — jusqu’à 90 jours',
  'Visa required — apply in advance': 'Visa requis — demande à l’avance',
  'Visa on arrival — 30 days': 'Visa à l’arrivée — 30 jours',
  'Domestic travel (No visa required)': 'Voyage intérieur (aucun visa requis)',
  'Destination required': 'Destination requise',
  'Check official advisory': 'Consulter l’avis officiel'
};

const ENTRY_STAY_EXACT_FR: Record<string, string> = {
  'Unlimited (Home Country)': 'Illimité (pays d’origine)',
  'Up to 180 days (6 months)': 'Jusqu’à 180 jours (6 mois)',
  'Up to 180 days': 'Jusqu’à 180 jours',
  '90 days within any 180-day period (Schengen Area)': '90 jours par période de 180 jours (espace Schengen)',
  '90 days within any 180-day period': '90 jours par période de 180 jours',
  'Up to 90 days': 'Jusqu’à 90 jours',
  'Up to 90 days per year': 'Jusqu’à 90 jours par année',
  '90 days': '90 jours',
  '90 days (extendable up to 180 days per year)': '90 jours (prolongeable jusqu’à 180 jours par année)',
  'Up to 90 days per visit (valid 1 year)': 'Jusqu’à 90 jours par visite (valide 1 an)',
  'Up to 90 days per visit (valid 12 months)': 'Jusqu’à 90 jours par visite (valide 12 mois)',
  'Up to 90 days (Single or Multiple Entry eVisa)': 'Jusqu’à 90 jours (e-Visa à entrée simple ou multiple)',
  'Up to 90 days (not part of Schengen zone)': 'Jusqu’à 90 jours (hors espace Schengen)',
  'Up to 90 days (outside Schengen)': 'Jusqu’à 90 jours (hors Schengen)',
  'Up to 90 days (set by immigration officer at entry)': 'Jusqu’à 90 jours (fixé par l’agent d’immigration à l’entrée)',
  'Up to 90 days (can be extended to 8 months)': 'Jusqu’à 90 jours (prolongeable jusqu’à 8 mois)',
  'Up to 90 days per visit (1-year or 5-year tourist e-Visa allows 180 days/year)':
    'Jusqu’à 90 jours par visite (e-Visa touristique 1 ou 5 ans : jusqu’à 180 jours/an)',
  '30 days to 90 days (depending on e-Visa category)': '30 à 90 jours (selon la catégorie d’e-Visa)',
  'Varies by visa type (typically 30-60 days)': 'Variable selon le type de visa (généralement 30 à 60 jours)',
  'Varies by visa issued (10-year multi-entry typically allows 60 days per stay)':
    'Variable selon le visa délivré (le multi-entrées de 10 ans permet généralement 60 jours par séjour)',
  'Up to 60 days (extendable by 30 days in-country)': 'Jusqu’à 60 jours (prolongeable de 30 jours sur place)',
  'Up to 60 days': 'Jusqu’à 60 jours',
  '30 days on arrival (free entry stamp)': '30 jours à l’arrivée (tampon d’entrée gratuit)',
  '30 days on arrival': '30 jours à l’arrivée',
  '30 days (extendable once for 30 days)': '30 jours (prolongeable une fois de 30 jours)',
  '30 days (extendable once)': '30 jours (prolongeable une fois)',
  'Up to 30 days (tourist fee included in airline ticket)': 'Jusqu’à 30 jours (frais touristiques inclus dans le billet d’avion)',
  'Up to 30 days (extendable in-country)': 'Jusqu’à 30 jours (prolongeable sur place)',
  'Up to 30 days': 'Jusqu’à 30 jours',
  '30 days': '30 jours',
  'Up to 8 months for Canadian tourists': 'Jusqu’à 8 mois pour les touristes canadiens',
  'Set destination': 'Choisir une destination',
  'Refer to government portal': 'Consulter le portail gouvernemental'
};

const ENTRY_NOTES_EXACT_FR: Record<string, string> = {
  'Canadian citizens do not need an ESTA for air travel directly entering the US. Ensure your return travel proof is available.':
    'Les citoyens canadiens n’ont pas besoin d’ESTA pour entrer directement aux É.-U. par avion. Gardez une preuve de retour à portée de main.',
  'Domestic US travel requires valid government-issued photo ID (REAL ID or US Passport).':
    'Les déplacements intérieurs aux É.-U. exigent une pièce d’identité officielle avec photo (permis REAL ID ou passeport américain).',
  'Domestic Canadian flights require valid government photo ID.':
    'Les vols intérieurs au Canada exigent une pièce d’identité officielle avec photo.',
  'US citizens do not require an eTA to enter Canada by air with a valid US passport.':
    'Les citoyens américains n’ont pas besoin d’AVE pour entrer au Canada par avion avec un passeport américain valide.',
  'Immigration entry form (FMM) issued electronically upon arrival at major international airports.':
    'Formulaire d’entrée (FMM) délivré électroniquement à l’arrivée dans les principaux aéroports internationaux.',
  'Electronic entry stamp issued upon arrival. Keep digital entry record safely.':
    'Tampon d’entrée électronique délivré à l’arrivée. Conservez précieusement votre preuve d’entrée numérique.',
  'UK Electronic Travel Authorisation (ETA) required before boarding. Apply via official UK ETA app or gov.uk/eta (£20 fee).':
    'Autorisation électronique de voyage du Royaume-Uni (ETA) obligatoire avant l’embarquement. Demandez-la via l’application officielle UK ETA ou gov.uk/eta (frais de 20 £).',
  'UK Electronic Travel Authorisation (ETA) required prior to travel. Valid for multiple entries over 2 years.':
    'Autorisation électronique de voyage du Royaume-Uni (ETA) requise avant le voyage. Valide pour des entrées multiples pendant 2 ans.',
  'Passport must have been issued within the last 10 years. EU ETIAS is not yet in operation.':
    'Le passeport doit avoir été délivré au cours des 10 dernières années. L’autorisation européenne ETIAS n’est pas encore en vigueur.',
  'Ensure passport has at least 2 blank pages and was issued within past 10 years.':
    'Assurez-vous que votre passeport compte au moins 2 pages vierges et a été délivré au cours des 10 dernières années.',
  'Must declare presence if arriving from another Schengen country without border controls.':
    'Vous devez déclarer votre présence si vous arrivez d’un autre pays Schengen sans contrôle frontalier.',
  'Schengen 90/180-day rule strictly enforced across all Schengen member states.':
    'La règle Schengen 90/180 jours est strictement appliquée dans tous les États membres.',
  'Proof of accommodation and return travel funds may be requested by border officials.':
    'Les agents frontaliers peuvent demander une preuve d’hébergement, de billet de retour et de fonds suffisants.',
  'Ensure your passport is stamped upon initial entry into the Schengen zone.':
    'Veillez à faire tamponner votre passeport lors de votre première entrée dans l’espace Schengen.',
  'Schengen 90/180 day calculator applies.':
    'La règle des 90 jours par période de 180 jours dans l’espace Schengen s’applique.',
  'Check passport expiry carefully; must have been issued within past 10 years.':
    'Vérifiez attentivement la date d’expiration et de délivrance (moins de 10 ans).',
  'Complete Visit Japan Web electronic customs & immigration declaration QR code prior to departure.':
    'Remplissez la déclaration électronique douanière et d’immigration sur Visit Japan Web (code QR) avant le départ.',
  'Pre-register on Visit Japan Web to expedite airport immigration clearance at NRT/HND/KIX.':
    'Préinscrivez-vous sur Visit Japan Web pour accélérer le passage à l’immigration (NRT/HND/KIX).',
  'K-ETA requirement currently exempted for Canadian passport holders for tourism until further notice.':
    'L’exigence K-ETA est actuellement levée pour les titulaires d’un passeport canadien voyageant pour tourisme jusqu’à nouvel ordre.',
  'K-ETA currently temporarily exempted for US passport holders. Confirm status prior to departure.':
    'L’exigence K-ETA est temporairement levée pour les passeports américains. Confirmez votre statut avant le départ.',
  'Electronic Travel Authority (subclass 601) is MANDATORY before boarding. Apply via Australian ETA smartphone app.':
    'L’autorisation électronique de voyage (ETA, sous-classe 601) est OBLIGATOIRE avant l’embarquement via l’application officielle Australian ETA.',
  'US citizens must obtain an Electronic Travel Authority (ETA) via the Australian ETA App prior to airport check-in.':
    'Les citoyens américains doivent obtenir une ETA via l’application officielle Australian ETA avant l’enregistrement à l’aéroport.',
  'NZeTA (New Zealand Electronic Travel Authority) and IVL tourism conservation levy must be approved before flight.':
    'La NZeTA et la taxe touristique IVL doivent être approuvées avant le vol.',
  'Apply for NZeTA through the official government app or website prior to travel.':
    'Demandez la NZeTA via l’application ou le site gouvernemental officiel avant le départ.',
  'Visa required in advance. 144-hour visa-free transit is available for eligible transit flights to a 3rd country.':
    'Visa requis à l’avance. Un transit sans visa de 144 heures est offert pour certains vols de correspondance admissibles vers un pays tiers.',
  'Apply in advance at Chinese visa application service centers. Check 144-hour transit rules if connecting.':
    'Faites votre demande à l’avance auprès des centres de demande de visa chinois. Vérifiez les règles du transit de 144 h en cas de correspondance.',
  'Indian e-Visa must be applied online at least 4 days in advance and printed before airport check-in.':
    'L’e-Visa indien doit être demandé en ligne au moins 4 jours à l’avance et imprimé avant l’enregistrement.',
  'Electronic Visa (e-Visa) must be obtained online prior to departure.':
    'Le visa électronique (e-Visa) doit être obtenu en ligne avant le départ.',
  'Electronic Visa (eVisa) is mandatory before departure. Apply through official immigration portal.':
    'Le visa électronique (e-Visa) est obligatoire avant le départ via le portail officiel d’immigration.',
  'Apply for official eVisa online prior to travel; print paper copy for check-in and border control.':
    'Demandez l’e-Visa officiel en ligne avant le départ et imprimez une copie papier pour l’enregistrement et la frontière.',
  'Thailand expanded visa exemption to 60 days for Canadian tourists. Proof of onward flight may be requested.':
    'La Thaïlande accorde une exemption de visa de 60 jours aux touristes canadiens. Une preuve de vol de sortie peut être demandée.',
  'Visa exemption scheme allows 60 days. Airlines may deny boarding without proof of onward travel within 60 days.':
    'L’exemption de visa permet un séjour de 60 jours. Les transporteurs peuvent refuser l’embarquement sans billet de retour ou de continuation dans les 60 jours.',
  'Electronic Visa on Arrival (e-VOA) available online before departure (500,000 IDR ~$35 USD) or at airport.':
    'Visa électronique à l’arrivée (e-VOA) disponible en ligne avant le départ (500 000 IDR, env. 35 $ US) ou à l’aéroport.',
  'Pay Visa on Arrival fee (500,000 IDR) at airport or apply for e-VOA online prior to flight.':
    'Payez les frais de visa à l’arrivée (500 000 IDR) à l’aéroport ou demandez l’e-VOA en ligne avant le vol.',
  'SG Arrival Card electronic declaration (free) must be submitted within 3 days prior to arrival.':
    'La déclaration électronique gratuite SG Arrival Card doit être soumise dans les 3 jours précédant l’arrivée.',
  'Submit SG Arrival Card online prior to landing. Chewing gum and e-cigarettes are strictly illegal.':
    'Soumettez la SG Arrival Card en ligne avant l’atterrissage. La gomme à mâcher et les cigarettes électroniques sont strictement interdites.',
  'Free 30-day tourist entry stamp issued upon arrival at airport.':
    'Tampon d’entrée touristique gratuit de 30 jours délivré à l’arrivée à l’aéroport.',
  'US citizens receive a free 30-day visit visa on arrival.':
    'Les citoyens américains reçoivent un visa de visite gratuit de 30 jours à l’arrivée.',
  'Must fill out free electronic entry/exit ticket (e-Ticket) online prior to airport check-in.':
    'Vous devez remplir le billet électronique gratuit d’entrée/sortie (e-Ticket) en ligne avant l’enregistrement à l’aéroport.',
  'Mandatory digital e-Ticket required for both arrival and departure.':
    'Billet numérique e-Ticket obligatoire à l’arrivée et au départ.',
  'Proof of return or onward ticket is strictly verified by airlines before boarding.':
    'La preuve d’un billet de retour ou de continuation est strictement vérifiée avant l’embarquement.',
  'Return ticket mandatory. Visa-free stay duration granted up to 180 days at discretion of immigration.':
    'Billet de retour obligatoire. Durée de séjour sans visa accordée jusqu’à 180 jours à la discrétion de l’immigration.',
  'Complete the mandatory online C5 Passenger Declaration Form prior to flight.':
    'Remplissez le formulaire obligatoire de déclaration des passagers C5 en ligne avant le vol.',
  'Online C5 entry card must be filled out before arrival.':
    'La carte d’entrée C5 en ligne doit être remplie avant l’arrivée.',
  'Proof of return ticket required.':
    'Preuve de billet de retour requise.',
  'Return ticket required for entry.':
    'Billet de retour requis pour l’entrée.',
  'Brazil e-Visa required for Canadian citizens. Apply through official portal before flight.':
    'L’e-Visa du Brésil est requis pour les citoyens canadiens. Faites la demande via le portail officiel avant le vol.',
  'Official Brazil e-Visa required for US tourists prior to boarding.':
    'L’e-Visa officiel du Brésil est requis pour les touristes américains avant l’embarquement.',
  'Mandatory Check-Mig registration form must be submitted online 24 to 1 hour before flight.':
    'Le formulaire obligatoire Check-Mig doit être soumis en ligne entre 24 h et 1 h avant le vol.',
  'Submit Check-Mig form prior to check-in.':
    'Soumettez le formulaire Check-Mig avant l’enregistrement.',
  'Immigration official stamps allowed length of stay (usually 30 to 90 days).':
    'L’agent d’immigration tamponne la durée de séjour autorisée (généralement de 30 à 90 jours).',
  'Ensure your passport is stamped on arrival; keep receipt safely.':
    'Veillez à faire tamponner votre passeport à l’arrivée et conservez le reçu en lieu sûr.',
  'Turkey abolished visas for Canadian tourists. Passport must have at least 150 days validity from arrival date (6 months recommended).':
    'La Türkiye a aboli le visa pour les touristes canadiens. Le passeport doit être valide au moins 150 jours à compter de l’arrivée (6 mois recommandés).',
  'US passport holders are exempt from tourist visa requirements for stays up to 90 days. Passport must be valid at least 150 days from arrival date (6 months recommended).':
    'Les passeports américains sont exemptés de visa touristique jusqu’à 90 jours. Le passeport doit être valide au moins 150 jours à compter de l’arrivée (6 mois recommandés).',
  'Schengen 90-day tourist limitation applies across all European Schengen countries combined.':
    'La limite touristique de 90 jours s’applique à l’ensemble des pays de l’espace Schengen combinés.',
  'Schengen calculation applies.':
    'Le calcul de séjour de l’espace Schengen s’applique.',
  'Schengen member state rules apply.':
    'Les règles des États membres de l’espace Schengen s’appliquent.',
  'Ensure entry stamp is obtained at first Schengen airport.':
    'Veillez à obtenir un tampon d’entrée au premier aéroport de l’espace Schengen.',
  'Schengen 90/180-day allowance applies.':
    'La limite de 90 jours par période de 180 jours dans l’espace Schengen s’applique.',
  'Schengen member state.':
    'État membre de l’espace Schengen.',
  'Switzerland participates in the Schengen border-free zone.':
    'La Suisse fait partie de la zone sans frontières de l’espace Schengen.',
  'Schengen agreement rules apply.':
    'Les règles de l’accord de Schengen s’appliquent.',
  'Ireland is NOT in the Schengen Area. Stays in Ireland do NOT count toward Schengen 90-day limit.':
    'L’Irlande NE fait PAS partie de l’espace Schengen. Les séjours en Irlande ne comptent pas dans la limite des 90 jours Schengen.',
  'Ireland maintains independent immigration from Schengen zone.':
    'L’Irlande applique un régime d’immigration distinct de l’espace Schengen.',
  'Egyptian government requires Canadian passport holders to obtain an entry visa at an embassy/consulate prior to arrival.':
    'Les titulaires d’un passeport canadien doivent obtenir un visa d’entrée auprès d’une ambassade ou d’un consulat d’Égypte avant le départ.',
  'Visa on arrival available at airports ($25 USD cash) or apply via official Egyptian e-Visa portal.':
    'Visa à l’arrivée disponible aux aéroports (25 $ US comptant) ou demande en ligne sur le portail officiel d’e-Visa égyptien.',
  'Strict passport requirement: Must have at least 2 entirely blank unstamped visa pages facing each other.':
    'Exigence stricte : le passeport doit comporter au moins 2 pages de visa vierges consécutives face à face.',
  'Airlines will strictly deny boarding without 2 consecutive blank visa pages.':
    'Les transporteurs refusent strictement l’embarquement sans 2 pages de visa vierges consécutives.',
  'Ensure your entry stamp (with entry registration number) is clearly placed in your passport upon arrival.':
    'Assurez-vous que le tampon d’entrée (avec numéro d’enregistrement) est bien apposé dans votre passeport à l’arrivée.',
  'Keep entry stamp intact for departure.':
    'Conservez le tampon d’entrée intact pour le départ.',
  'Return or onward flight ticket required before boarding.':
    'Billet de retour ou de continuation requis avant l’embarquement.',
  'Proof of onward travel required.':
    'Preuve de poursuite de voyage requise.',
  'Mandatory registration on official eTravel portal within 72 hours prior to arrival.':
    'Inscription obligatoire sur le portail officiel eTravel dans les 72 heures précédant l’arrivée.',
  'Complete eTravel declaration online before flight.':
    'Remplissez la déclaration eTravel en ligne avant le vol.',
  'Mandatory Malaysia Digital Arrival Card (MDAC) must be registered online within 3 days prior to arrival.':
    'La carte numérique d’arrivée MDAC doit être enregistrée en ligne dans les 3 jours précédant l’arrivée.',
  'Register MDAC card online prior to landing.':
    'Enregistrez la carte MDAC en ligne avant l’atterrissage.',
  'Kenya Electronic Travel Authorisation (eTA) is mandatory for all visitors before boarding. Apply via official portal.':
    'L’autorisation électronique de voyage du Kenya (eTA) est obligatoire avant l’embarquement via le portail officiel.',
  'All travelers must obtain Kenya eTA before flight departure.':
    'Tous les voyageurs doivent obtenir l’eTA du Kenya avant le départ du vol.',
  'Free visa waiver issued on arrival for Canadian citizens.':
    'Exemption de visa gratuite délivrée à l’arrivée pour les citoyens canadiens.',
  'US citizens receive 30-day visa waiver upon arrival.':
    'Les citoyens américains reçoivent une exemption de visa de 30 jours à l’arrivée.',
  'Official government travel advisories provide the most up-to-date entry regulations, required visa forms, and validity rules.':
    'Les avis gouvernementaux officiels publient les règles d’entrée, formulaires et exigences de passeport les plus à jour.',
  // Mode-aware strings from formatNotesForMode
  'US citizens do not require an eTA to enter Canada with a valid US passport. Present your valid US passport or WHTI-compliant ID at land border crossings.':
    'Les citoyens américains n’ont pas besoin d’AVE pour entrer au Canada avec un passeport américain valide. Présentez votre passeport valide ou pièce conforme WHTI à la frontière terrestre.',
  'US citizens do not require an eTA to enter Canada with a valid US passport. Present your passport for cross-border rail clearance.':
    'Les citoyens américains n’ont pas besoin d’AVE pour entrer au Canada avec un passeport américain valide. Présentez votre passeport au contrôle ferroviaire transfrontalier.',
  'US citizens do not require an eTA to enter Canada with a valid US passport. Valid passport required for port clearance.':
    'Les citoyens américains n’ont pas besoin d’AVE pour entrer au Canada avec un passeport américain valide. Passeport valide requis au contrôle portuaire.',
  'US citizens do not require an eTA to enter Canada with a valid US passport.':
    'Les citoyens américains n’ont pas besoin d’AVE pour entrer au Canada avec un passeport américain valide.',
  'Domestic Canadian road travel requires a valid driver license and vehicle registration.':
    'Les déplacements routiers au Canada exigent un permis de conduire valide et le certificat d’immatriculation.',
  'Domestic Canadian travel requires valid government photo ID for boarding and ticket verification.':
    'Les déplacements intérieurs au Canada exigent une pièce d’identité officielle avec photo pour l’embarquement et la vérification du billet.',
  'Domestic coastal voyages require valid government photo ID or passport for boarding.':
    'Les voyages côtiers intérieurs exigent une pièce d’identité officielle avec photo ou un passeport à l’embarquement.',
  'Domestic Canadian travel requires valid government-issued photo ID.':
    'Les déplacements intérieurs au Canada exigent une pièce d’identité officielle avec photo.',
  'Canadian citizens do not need an ESTA to enter the US with a valid Canadian passport. Present your passport at land border checkpoints.':
    'Les citoyens canadiens n’ont pas besoin d’ESTA pour entrer aux É.-U. avec un passeport canadien valide. Présentez votre passeport au poste frontalier terrestre.',
  'Canadian citizens do not need an ESTA to enter the US with a valid Canadian passport. Present your passport at rail border clearance.':
    'Les citoyens canadiens n’ont pas besoin d’ESTA pour entrer aux É.-U. avec un passeport canadien valide. Présentez votre passeport au contrôle ferroviaire.',
  'Canadian citizens do not need an ESTA to enter the US with a valid Canadian passport. Valid passport required for port clearance.':
    'Les citoyens canadiens n’ont pas besoin d’ESTA pour entrer aux É.-U. avec un passeport canadien valide. Passeport valide requis au contrôle portuaire.',
  'Canadian citizens do not need an ESTA to enter the US with a valid Canadian passport. Ensure return travel proof is available.':
    'Les citoyens canadiens n’ont pas besoin d’ESTA pour entrer aux É.-U. avec un passeport canadien valide. Gardez une preuve de retour à portée de main.',
  'Domestic US road travel requires a valid driver license and vehicle registration.':
    'Les déplacements routiers aux É.-U. exigent un permis de conduire valide et l’immatriculation du véhicule.',
  'Domestic US travel requires valid government-issued photo ID for boarding.':
    'Les déplacements intérieurs aux É.-U. exigent une pièce d’identité officielle avec photo à l’embarquement.',
  'Closed-loop domestic cruises require government-issued photo ID and proof of citizenship (or US passport).':
    'Les croisières en boucle fermée aux É.-U. exigent une pièce d’identité avec photo et une preuve de citoyenneté (ou passeport américain).',
  'Domestic US travel requires valid government-issued photo ID.':
    'Les déplacements intérieurs aux É.-U. exigent une pièce d’identité officielle avec photo.'
};

export function localizeEntryRequirement(res: ResolvedEntryRequirement, lang: AppLang): ResolvedEntryRequirement {
  if (lang === 'en-CA') return res;
  if (lang === 'zh-Hans') return localizeEntryRequirementZh(res);

  const translateRule = (txt: string): string => {
    const exact = ENTRY_RULE_EXACT_FR[txt.trim()];
    if (exact) return exact;

    return txt
      .replace(/Must be valid for duration of intended stay \(6 months recommended\)/i, 'Doit être valide pour toute la durée du séjour prévu (6 mois recommandés)')
      .replace(/Must be valid for duration of intended stay/i, 'Doit être valide pendant toute la durée du séjour prévu')
      .replace(/Must be valid for duration of stay/i, 'Doit être valide pour toute la durée du séjour')
      .replace(/Must be valid at least 3 months beyond (?:intended|planned) departure(?: date)? from Schengen Area/i, 'Doit être valide au moins 3 mois après la date prévue de départ de l’espace Schengen')
      .replace(/Must be valid at least 3 months beyond (?:date of )?departure from Schengen Area/i, 'Doit être valide au moins 3 mois après la date de départ de l’espace Schengen')
      .replace(/Must be valid at least 3 months beyond planned departure date/i, 'Doit être valide au moins 3 mois après la date prévue de départ')
      .replace(/Must be valid at least 6 months beyond intended stay/i, 'Doit être valide au moins 6 mois au-delà du séjour prévu')
      .replace(/Must be valid at least 6 months (?:beyond|from) (?:date of )?arrival(?: date)?/i, 'Doit être valide au moins 6 mois après la date d’arrivée')
      .replace(/Must be valid at least 6 months (?:beyond|from) entry date/i, 'Doit être valide au moins 6 mois après la date d’entrée')
      .replace(/Must be valid at least 6 months/i, 'Doit être valide au moins 6 mois')
      .replace(/We don't have entry data for (.+) yet — check travel\.gc\.ca\./i, 'Données d’entrée non disponibles pour $1 — consultez voyage.gc.ca.')
      .replace(/We don't have entry data for (.+) yet — check travel\.state\.gov\./i, 'Données d’entrée non disponibles pour $1 — consultez travel.state.gov.');
  };

  const translateBadge = (badge: string): string => {
    const exact = ENTRY_BADGE_EXACT_FR[badge.trim()];
    if (exact) return exact;

    return badge
      .replace(/Visa-free — up to (\d+) days/i, 'Sans visa — jusqu’à $1 jours')
      .replace(/ETA required before travel — up to (\d+) days/i, 'AVE/ETA requise avant le départ — jusqu’à $1 jours')
      .replace(/eTA required before travel — up to (\d+) days/i, 'AVE/eTA requise avant le départ — jusqu’à $1 jours')
      .replace(/e-Visa required before travel — up to (\d+) days/i, 'Visa électronique (e-Visa) requis avant le départ — jusqu’à $1 jours')
      .replace(/e-Visa required before travel — apply online/i, 'Visa électronique (e-Visa) requis avant le départ — demande en ligne')
      .replace(/Visa required(?: in advance| before travel| — apply in advance)/i, 'Visa requis — demande à l’avance')
      .replace(/Visa on arrival — (\d+) days/i, 'Visa à l’arrivée — $1 jours')
      .replace(/Visa on arrival/i, 'Visa à l’arrivée');
  };

  const translateStay = (stay: string): string => {
    const exact = ENTRY_STAY_EXACT_FR[stay.trim()];
    if (exact) return exact;

    return stay
      .replace(/Up to (\d+) days \(6 months\)/i, 'Jusqu’à $1 jours (6 mois)')
      .replace(/Up to (\d+) days/i, 'Jusqu’à $1 jours')
      .replace(/(\d+) days within any (\d+)-day period \(Schengen Area\)/i, '$1 jours par période de $2 jours (espace Schengen)')
      .replace(/(\d+) days within any (\d+)-day period/i, '$1 jours par période de $2 jours');
  };

  const translateNotes = (notes?: string): string | undefined => {
    if (!notes) return notes;
    const exact = ENTRY_NOTES_EXACT_FR[notes.trim()];
    if (exact) return exact;

    // Normalize non-air transformed notes (where formatNotesForMode removed 'by air', 'airport check-in' etc.)
    const cleaned = notes
      .replace(/\bfor domestic travel\b/gi, '')
      .trim();
    if (ENTRY_NOTES_EXACT_FR[cleaned]) return ENTRY_NOTES_EXACT_FR[cleaned];

    return notes
      .replace(/Official government travel advisories provide the most up-to-date entry regulations, required visa forms, and validity rules\./i, 'Les avis gouvernementaux officiels publient les règles d’entrée, formulaires et exigences de passeport les plus à jour.')
      .replace(/prior to departure/gi, 'avant le départ')
      .replace(/before departure/gi, 'avant le départ')
      .replace(/upon arrival/gi, 'à l’arrivée');
  };

  return {
    ...res,
    matchedDestinationName: COUNTRY_NAME_FR[res.matchedDestinationName] || res.matchedDestinationName,
    passportLabel: res.passportNationality === 'CA' ? 'Passeport canadien' : 'Passeport américain',
    passportValidityRule: translateRule(res.passportValidityRule),
    visaBadgeText: translateBadge(res.visaBadgeText),
    maxStay: translateStay(res.maxStay),
    notes: translateNotes(res.notes),
    lastVerified: formatVerifiedDateFr(res.lastVerified),
    disclaimer: 'À titre indicatif seulement — les règles d’entrée changent. Vérifiez toujours auprès des sources gouvernementales officielles avant le départ.'
  };
}

export function getModeLabelFr(mode: TravelType): string {
  switch (mode) {
    case 'PLANE':
      return 'Avion';
    case 'TRAIN':
      return 'Train';
    case 'CAR':
      return 'Voiture';
    case 'BUS':
      return 'Autobus';
    case 'CRUISE':
      return 'Croisière';
  }
}

export function getBagTypeLabelFr(type: 'PERSONAL' | 'CARRY_ON' | 'CHECKED', mode?: TravelType): string {
  if (type === 'PERSONAL') return 'Article personnel';
  if (type === 'CARRY_ON') {
    return mode === 'PLANE' || !mode ? 'Bagage de cabine' : 'Bagage à main';
  }
  if (mode === 'CRUISE') return 'Bagage enregistré (navire)';
  if (mode === 'TRAIN') return 'Bagage enregistré (train)';
  if (mode === 'BUS') return 'Bagage en soute';
  if (mode === 'CAR') return 'Coffre / Bagage';
  return 'Bagage enregistré';
}

export function getBagMaterialLabelFr(material: 'FABRIC' | 'HARD_SHELL'): string {
  return material === 'HARD_SHELL' ? 'Coque rigide' : 'Tissu souple';
}
