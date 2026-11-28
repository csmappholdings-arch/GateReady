import { AppLang } from './config';
import { BaggageLimitInfo, GateCheckItem, TravelType } from '../types/travel';
import { CarSpaceCapacity, getDefaultChecklistForMode, tsa311Rules } from '../data/allowances';
import { PLAN_DEFINITIONS, PlanDefinition } from '../data/planEntitlements';
import { ResolvedEntryRequirement } from '../data/entryRequirementsData';
import { AIRLINE_LIMITS_FR, formatVerifiedDateFr } from './airlinesFr';

export const PLAN_DEFINITIONS_FR: Record<'FREE' | 'SILVER' | 'GOLD' | 'PLATINUM', PlanDefinition> = {
  FREE: {
    ...PLAN_DEFINITIONS.FREE,
    name: 'Gratuit Départ',
    badge: 'Départ',
    tagline: 'Idéal pour les voyageurs occasionnels qui préparent un voyage à la fois.',
    features: [
      '1 voyageur',
      '1 voyage actif',
      'Max 2 bagages (1 enregistré + 1 bagage de cabine)',
      'Balances à bagages intelligentes',
      'Vérificateur de liquides règle 3-1-1',
      'Franchises de 42 compagnies aériennes',
      'Synchronisation infonuagique personnelle (tous vos appareils)'
    ]
  },
  SILVER: {
    ...PLAN_DEFINITIONS.SILVER,
    name: 'Argent',
    badge: 'Voyageurs solos',
    tagline: 'Pour les voyageurs solos et d’affaires qui veulent bagages illimités, tare et outils de valise.',
    features: [
      '1 voyageur',
      '2 voyages actifs',
      'Bagages et balances illimités',
      'Déduction du poids à vide (tare)',
      'Optimiseur pour rééquilibrer les bagages',
      'Étiquettes de récupération QR d’urgence',
      'Plans des aérogares et conseils cabine',
      'Portefeuille de voyage (fidélité et codes PNR)',
      'Listes de vérification PDF imprimables',
      'Synchronisation infonuagique personnelle (tous vos appareils)'
    ]
  },
  GOLD: {
    ...PLAN_DEFINITIONS.GOLD,
    name: 'Or',
    badge: 'Couples et petites familles',
    tagline: 'Pour les couples et petites familles souhaitant des voyages illimités et la synchronisation pour 2 voyageurs.',
    features: [
      '2 voyageurs (couples et accompagnateurs)',
      'Voyages actifs illimités',
      'Bagages et balances illimités',
      'Synchronisation compagnon (2 voyageurs)',
      'Tout ce qui est inclus dans Argent'
    ]
  },
  PLATINUM: {
    ...PLAN_DEFINITIONS.PLATINUM,
    name: 'Platinum Tout-Inclus',
    badge: 'VIP Tout-Inclus',
    tagline: 'Pour les grands voyageurs et les familles nombreuses désirant une tranquillité d’esprit complète.',
    features: [
      'Voyageurs et membres de la famille illimités',
      'Voyages actifs illimités',
      'Bagages et balances illimités',
      'Partage familial sur appareils illimités',
      'Demandes prioritaires de mise à jour des tarifs',
      'Réponse prioritaire VIP du soutien',
      'Tout ce qui est inclus dans Or'
    ]
  }
};

export function getPlanDefinitionsForLang(
  lang: AppLang
): Record<'FREE' | 'SILVER' | 'GOLD' | 'PLATINUM', PlanDefinition> {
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
  return lang === 'fr-CA' ? tsa311RulesFr : tsa311Rules;
}

export function getDefaultChecklistForModeLocalized(travelType: TravelType, lang: AppLang): GateCheckItem[] {
  if (lang === 'en-CA') {
    return getDefaultChecklistForMode(travelType);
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
  Qatar: 'Qatar',
  Iceland: 'Islande',
  Norway: 'Norvège',
  Sweden: 'Suède',
  Denmark: 'Danemark',
  Finland: 'Finlande',
  Austria: 'Autriche',
  Belgium: 'Belgique',
  'Unknown Destination': 'Destination inconnue'
};

export function localizeEntryRequirement(res: ResolvedEntryRequirement, lang: AppLang): ResolvedEntryRequirement {
  if (lang === 'en-CA') return res;

  const translateRule = (txt: string) =>
    txt
      .replace(/Must be valid for duration of intended stay \(6 months recommended\)/i, 'Doit être valide pour toute la durée du séjour (6 mois recommandés)')
      .replace(/Must be valid for duration of intended stay/i, 'Doit être valide pendant toute la durée du séjour prévu')
      .replace(/Must be valid at least 3 months beyond intended departure date from Schengen Area/i, 'Doit être valide au moins 3 mois après la date prévue de départ de l’espace Schengen')
      .replace(/Must be valid at least 3 months beyond planned departure date from Schengen Area/i, 'Doit être valide au moins 3 mois après la date prévue de départ de l’espace Schengen')
      .replace(/Must be valid at least 3 months beyond date of departure from Schengen Area/i, 'Doit être valide au moins 3 mois après la date de départ de l’espace Schengen')
      .replace(/Must be valid at least 3 months beyond planned departure from Schengen Area/i, 'Doit être valide au moins 3 mois après le départ prévu de l’espace Schengen')
      .replace(/Must be valid at least 3 months beyond departure date from Schengen Area \(6 months recommended\)/i, 'Doit être valide au moins 3 mois après le départ de l’espace Schengen (6 mois recommandés)')
      .replace(/Must be valid at least 6 months beyond arrival date/i, 'Doit être valide au moins 6 mois après la date d’arrivée')
      .replace(/Must be valid at least 6 months beyond intended stay/i, 'Doit être valide au moins 6 mois au-delà du séjour prévu')
      .replace(/Must be valid at least 6 months/i, 'Doit être valide au moins 6 mois')
      .replace(/Valid driver license required for domestic road travel/i, 'Permis de conduire valide requis pour la route au pays')
      .replace(/Valid government photo ID required for domestic boarding/i, 'Pièce d’identité officielle avec photo requise à l’embarquement intérieur')
      .replace(/Valid government photo ID required for domestic travel/i, 'Pièce d’identité officielle avec photo requise pour les déplacements intérieurs')
      .replace(/Valid government photo ID and citizenship proof required/i, 'Pièce d’identité officielle avec photo et preuve de citoyenneté requises')
      .replace(/REAL ID compliant driver license or US Passport required for commercial domestic flights/i, 'Permis REAL ID ou passeport américain requis pour les vols intérieurs commerciaux')
      .replace(/Set your destination city or country to check passport validity rules/i, 'Indiquez votre ville ou pays de destination pour vérifier les règles de passeport')
      .replace(/We don't have entry data for (.+) yet — check travel\.gc\.ca\./i, 'Données d’entrée non disponibles pour $1 — consultez voyage.gc.ca.')
      .replace(/We don't have entry data for (.+) yet — check travel\.state\.gov\./i, 'Données d’entrée non disponibles pour $1 — consultez travel.state.gov.');

  const translateBadge = (badge: string) =>
    badge
      .replace(/Visa-free — up to (\d+) days/i, 'Sans visa — jusqu’à $1 jours')
      .replace(/ETA required before travel — up to (\d+) days/i, 'AVE/ETA requise avant le départ — jusqu’à $1 jours')
      .replace(/ESTA required before travel — up to (\d+) days/i, 'ESTA requis avant le départ — jusqu’à $1 jours')
      .replace(/eTA required before travel — up to (\d+) days/i, 'AVE requise avant le départ — jusqu’à $1 jours')
      .replace(/Visa required before travel/i, 'Visa requis avant le voyage')
      .replace(/Visa on arrival/i, 'Visa à l’arrivée')
      .replace(/Domestic travel \(No visa required\)/i, 'Voyage intérieur (aucun visa requis)')
      .replace(/Destination required/i, 'Destination requise')
      .replace(/Check official advisory/i, 'Consulter l’avis officiel');

  const translateStay = (stay: string) =>
    stay
      .replace(/Unlimited \(Home Country\)/i, 'Illimité (pays d’origine)')
      .replace(/Up to (\d+) days \(6 months\)/i, 'Jusqu’à $1 jours (6 mois)')
      .replace(/Up to (\d+) days per visit \(valid (\d+) (?:year|months)\)/i, 'Jusqu’à $1 jours par séjour')
      .replace(/Up to (\d+) days/i, 'Jusqu’à $1 jours')
      .replace(/(\d+) days within any (\d+)-day period \(Schengen Area\)/i, '$1 jours par période de $2 jours (espace Schengen)')
      .replace(/Set destination/i, 'Choisir une destination')
      .replace(/Refer to government portal/i, 'Consulter le portail officiel');

  const translateNotes = (notes?: string) => {
    if (!notes) return notes;
    return notes
      .replace(/Official government travel advisories provide the most up-to-date entry regulations, required visa forms, and validity rules\./i, 'Les portails gouvernementaux officiels publient les règles d’entrée, formulaires et exigences de passeport les plus à jour.')
      .replace(/Canadian citizens do not need an ESTA for air travel directly entering the US\. Ensure your return travel proof is available\./i, 'Les citoyens canadiens n’ont pas besoin d’ESTA pour entrer directement aux É.-U. Gardez votre preuve de retour à portée de main.')
      .replace(/US citizens do not require an eTA to enter Canada by air with a valid US passport\./i, 'Les citoyens américains n’ont pas besoin d’AVE pour entrer au Canada par avion avec un passeport américain valide.')
      .replace(/Domestic Canadian travel requires valid government-issued photo ID\./i, 'Les déplacements intérieurs au Canada exigent une pièce d’identité officielle avec photo.')
      .replace(/Domestic Canadian flights require valid government photo ID\./i, 'Les vols intérieurs au Canada exigent une pièce d’identité officielle avec photo.')
      .replace(/Domestic US travel requires valid government-issued photo ID\./i, 'Les déplacements intérieurs aux É.-U. exigent une pièce d’identité officielle avec photo.');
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
