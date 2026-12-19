import { PlainFaqItem, TsaLiquidRuleRow, CapsulePackingItem } from '../data/faqData';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  UNVERIFIED_PERSONAL_DIM_COUNT
} from '../data/airlineGuidesData';

export const TRIAL_CTA_LABEL_FR = 'Commencez gratuitement — 7 jours de Platinum, sans carte';
export const TRIAL_SECONDARY_CTA_LABEL_FR = 'Voir les forfaits';
export const TRIAL_DROP_NOTE_FR = 'Après 7 jours, vous passez au forfait Free — rien ne vous est facturé.';
export const TRIAL_TERMS_EXACT_FR =
  'Un essai complet Platinum de 7 jours s’active automatiquement dès l’inscription gratuite, sans carte de crédit. Après 7 jours, vous passez au forfait Free — rien ne vous est facturé.';
export const FEE_MATH_STATEMENT_FR =
  'Un seul supplément pour bagage en surpoids coûte de 100 $ à 150 $. Le forfait Silver est à 19,99 $ CA/an — un seul frais évité rembourse plus de 5 ans d’abonnement Silver.';
export const FEE_MATH_YEARLY_FRAME_FR =
  'Même si vous ne voyagez qu’une fois par année, la couverture annuelle Silver est rentabilisée dès qu’elle vous évite un seul supplément pour excédent de poids de 100 $ à 150 $.';

export const MAIN_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Comment fonctionnent le compte gratuit et l’essai Platinum de 7 jours ?',
    answer: `GateReady est entièrement gratuit pour commencer. ${TRIAL_TERMS_EXACT_FR} Pendant que l’essai de 7 jours est actif, tous les niveaux et fonctionnalités sont débloqués : voyages illimités, bagages illimités, déduction du poids à vide (tare), rééquilibrage intelligent des bagages et étiquettes de récupération QR d’urgence. L’accès au forfait Free (1 voyage actif, 2 bagages, consultation des franchises de ${ACTIVE_AIRLINE_COUNT} compagnies actives et ${ARCHIVED_AIRLINE_COUNT} guide archivé, et synchronisation infonuagique personnelle) demeure vôtre pour toujours.`
  },
  {
    question: 'Que se passe-t-il au 7e jour à la fin de l’essai ?',
    answer: `${TRIAL_TERMS_EXACT_FR} Vos listes demeurent enregistrées dans votre compte. Vous n’êtes jamais facturé ni débité automatiquement. Si vous souhaitez continuer à utiliser les fonctions Silver, Gold ou Platinum, vous pouvez passer à un forfait payant volontairement via Stripe ; sinon, vos listes de vérification des bagages et votre accès Free se poursuivent indéfiniment.`
  },
  {
    question: 'Les frais de bagages affichés sont-ils exacts ou estimatifs ?',
    answer:
      `Les frais de bagages présentés dans GateReady sont des estimations calculées à partir des barèmes publiés pour ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes couvrant ${ACTIVE_AIRLINE_COUNT} transporteurs actifs, ainsi qu’un guide historique archivé. Les transporteurs ajustent fréquemment leurs tarifs selon la classe tarifaire (Basic Economy vs Main Cabin vs Premium), le type d’itinéraire (intérieur vs transocéanique), le statut de fidélité et le mode de paiement (prépayé en ligne ou au comptoir de l’aéroport). Vérifiez toujours votre franchise exacte et vos frais sur votre confirmation de réservation ou le site officiel de votre transporteur avant le départ.`
  },
  {
    question: 'Qu’arrive-t-il à ma liste de vérification si j’utilise GateReady sans créer de compte ?',
    answer:
      'Si vous utilisez GateReady en tant qu’invité sans créer de compte, vos listes de bagages et vos réglages de poids sont sauvegardés uniquement dans le stockage local (localStorage) de votre navigateur actuel. Ils n’atteignent jamais nos serveurs. Par conséquent, si vous videz le cache du navigateur, changez d’appareil ou quittez le mode navigation privée, vos données invité ne peuvent pas être récupérées. La création d’un compte gratuit active la synchronisation infonuagique via Firebase pour retrouver vos listes sur tous vos appareils.'
  },
  {
    question: 'Comment fonctionne le vérificateur de liquides règle 3-1-1 de la TSA / ACSTA ?',
    answer:
      'Le vérificateur de liquides GateReady est un outil de référence fondé sur votre liste d’articles et sur nos règles publiées — et non un lecteur par caméra ni un capteur physique. Lorsque vous ajoutez des articles de toilette ou des aliments non solides dans un bagage de cabine, GateReady compare le format indiqué sur le contenant aux règles du pays de départ : règle 3-1-1 de la TSA américaine (≤ 3,4 oz liq. / 100 mL dans 1 sac refermable transparent de 1 pinte) ou règle ACSTA au Canada (≤ 100 mL / 100 g, y compris les aliments non solides, dans 1 sac de plastique transparent, fermé et refermable d’au plus 1 litre). Les règles de la TSA américaine et de l’ACSTA canadienne dépendent du pays de départ et ne sont pas interchangeables. GateReady fournit une aide à la planification uniquement : la décision finale appartient toujours aux agents de contrôle à l’aéroport.'
  },
  {
    question: 'Comment fonctionne le programme de parrainage ?',
    answer:
      'GateReady propose un programme de parrainage simple et transparent : partagez votre lien de parrainage unique avec d’autres voyageurs. Lorsque votre ami crée un compte gratuit, il reçoit immédiatement 1 mois gratuit du forfait Platinum (une valeur de 4,99 $ CA). Vous recevez également 1 mois gratuit de Platinum crédité automatiquement à votre compte. Ni vous ni votre ami n’avez besoin d’entrer une carte de paiement ou d’acheter un forfait pour obtenir le crédit de parrainage.'
  },
  {
    question: 'Comment annuler un abonnement et comment fonctionne la garantie de 14 jours ?',
    answer:
      'Tous les forfaits payants (Silver, Gold, Platinum) incluent une garantie de remboursement de 14 jours. Si vous jugez que GateReady ne vous convient pas dans les 14 jours suivant votre abonnement, écrivez simplement à csmappholdings@gmail.com avec votre adresse courriel ou votre reçu Stripe, et nous émettrons un remboursement complet. Vous pouvez aussi annuler les renouvellements futurs en tout temps via le menu Compte → Gérer l’abonnement (portail Stripe), via votre reçu Stripe par courriel ou en contactant le soutien.'
  },
  {
    question: 'Pourquoi le poids à vide (tare) de la valise est-il si important ?',
    answer:
      'Un bagage de cabine vide pèse par défaut de 5,5 à 7,0 lb (2,5 à 3,2 kg) dans les préréglages en tissu ou à coque rigide de GateReady, tandis qu’un bagage enregistré pèse de 8,5 à 10,5 lb (3,9 à 4,8 kg) à vide et qu’un article personnel pèse de 1,5 à 3,0 lb (0,7 à 1,4 kg). Sur les transporteurs appliquant des limites strictes (comme les compagnies européennes et asiatiques limitant le bagage de cabine à 15,4 lb / 7 kg), le bagage vide accapare déjà de 40 % à 50 % de votre franchise avant même d’y placer un seul vêtement. GateReady tient compte du poids à vide (tare) afin que vos mesures correspondent au poids réel sur les balances de l’aéroport.'
  },
  {
    question: 'Quelles compagnies aériennes figurent dans la base de données des franchises ?',
    answer:
      `GateReady répertorie ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes couvrant ${ACTIVE_AIRLINE_COUNT} transporteurs actifs (plus un guide historique archivé pour Spirit Airlines, qui a cessé ses vols le 2 mai 2026) au Canada, aux États-Unis, en Europe, en Asie-Pacifique, en Amérique latine et en Afrique — dont Air Canada, WestJet, Porter, Delta, United, American Airlines, Southwest, British Airways, Air France, Lufthansa, Aer Lingus, Copa Airlines, LATAM Airlines, Ethiopian Airlines, Emirates, Singapore Airlines, IndiGo, Thai Airways, AirAsia, Air New Zealand et bien d’autres.`
  },
  {
    question: 'Comment supprimer mon compte et mes données ?',
    answer:
      'Vous pouvez supprimer définitivement votre compte et toutes vos données infonuagiques à tout moment directement dans GateReady sous Paramètres → Préférences → « Supprimer le compte et effacer les données infonuagiques ». La suppression est immédiate et définitive : elle efface votre profil, vos voyages synchronisés, vos listes, votre Portefeuille de voyage et votre dossier d’authentification. Tous les détails figurent dans notre Politique de confidentialité (/fr/privacy/), et vous pouvez aussi écrire à csmappholdings@gmail.com depuis votre adresse inscrite pour demander l’accès, une rectification ou une copie transférable de vos données (réponse dans un délai de 30 jours).'
  }
];

export const TSA_LIQUIDS_TABLE_FR: TsaLiquidRuleRow[] = [
  {
    item: 'Shampoing / revitalisant format voyage',
    size: '3,0 oz liq. (89 mL)',
    carryOnAllowed: 'Yes',
    notes:
      'Égal ou inférieur à 3,4 oz liq. (100 mL) ; placez-le dans 1 sac refermable transparent de 1 pinte (TSA É.-U.) ou 1 sac transparent, fermé et refermable de 1 L (ACSTA Canada).'
  },
  {
    item: 'Crème solaire grand format',
    size: '6,7 oz liq. (200 mL)',
    carryOnAllowed: 'No (Checked Only)',
    notes:
      'Le contenant dépasse 3,4 oz liq. (100 mL), même s’il est à moitié vide. Placez-le dans votre bagage enregistré.'
  },
  {
    item: 'Yogourt, beurre d’arachide ou sirop d’érable',
    size: '150 g / 150 mL',
    carryOnAllowed: 'No (Checked Only)',
    notes:
      'Selon l’ACSTA (plafond de 100 mL / 100 g pour aliments non solides) et la TSA, les aliments tartinables ou liquides de plus de 100 mL / 3,4 oz liq. doivent être enregistrés.'
  },
  {
    item: 'Solution pour verres de contact / gouttes ophtalmiques',
    size: '4,0 oz liq. (118 mL) Médical',
    carryOnAllowed: 'Exempt with Declaration',
    notes:
      'Les liquides médicalement nécessaires de plus de 3,4 oz liq. (100 mL) sont exemptés en quantités raisonnables lorsqu’ils sont déclarés séparément au contrôle.'
  },
  {
    item: 'Déodorant aérosol / shampoing sec',
    size: '5,0 oz (148 mL)',
    carryOnAllowed: 'No (Checked Only)',
    notes:
      'Les aérosols de plus de 3,4 oz liq. / 100 mL doivent être placés en bagage enregistré selon la TSA, l’ACSTA et les limites des compagnies aériennes.'
  },
  {
    item: 'Désinfectant pour les mains format voyage',
    size: '2,0 oz liq. (59 mL)',
    carryOnAllowed: 'Yes',
    notes:
      'Autorisé dans votre sac refermable transparent de 1 pinte (TSA É.-U.) ou de 1 litre (ACSTA Canada).'
  },
  {
    item: 'Médicament liquide sur ordonnance',
    size: 'Tout format prescrit',
    carryOnAllowed: 'Exempt with Declaration',
    notes:
      'Gardez-le dans votre bagage de cabine avec l’étiquette de la pharmacie ; séparez-le de votre sac de liquides et déclarez-le à l’agent de contrôle de la TSA ou de l’ACSTA.'
  },
  {
    item: 'Préparation pour nourrissons / lait maternel',
    size: 'Plus de 3,4 oz liq. (100 mL)',
    carryOnAllowed: 'Exempt with Declaration',
    notes:
      'Exemptés en quantités raisonnables pour le voyage selon la TSA et l’ACSTA ; présentez-les séparément au point de contrôle.'
  },
  {
    item: 'Baume à lèvres / déodorant solide en bâton',
    size: 'Solide',
    carryOnAllowed: 'Yes',
    notes:
      'Les solides sans gel sont exclus de la règle des liquides 3-1-1 / 1 L ; les gels, crèmes et pâtes tartinables sont comptabilisés.'
  }
];

export const TSA_LIQUIDS_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Que signifie la règle 3-1-1 de la TSA américaine ?',
    answer:
      'Pour les vols au départ des États-Unis, la règle 3-1-1 de la TSA autorise les contenants de 3,4 oz liq. (100 mL) ou moins par article, regroupés dans 1 sac de plastique transparent refermable d’une capacité d’une pinte (1 quart), à raison de 1 sac par passager. Les règles de la TSA et de l’ACSTA dépendent du pays de départ et ne sont pas interchangeables, et les agents de la TSA prennent la décision finale au contrôle. Règles officielles : tsa.gov/travel/security-screening/liquids-aerosols-gels-rule.'
  },
  {
    question: 'Quel est l’équivalent canadien de l’ACSTA pour la règle 3-1-1 ?',
    answer:
      'Pour les vols au départ du Canada, l’ACSTA autorise les liquides, aérosols, gels et aliments non solides (yogourt, tartinades, sirop, etc.) dans des contenants de 100 mL ou 100 g ou moins, tenant aisément dans 1 sac de plastique transparent, fermé et refermable d’une capacité maximale de 1 litre (1 L) par passager. Les règles de l’ACSTA et de la TSA américaine constituent des normes nationales distinctes selon l’aéroport de départ et ne sont pas interchangeables, et les agents de contrôle de l’ACSTA ont le dernier mot. Règles officielles : catsa-acsta.gc.ca/fr/ce-que-vous-pouvez-apporter/liquides-aliments-non-solides-articles-personnels.'
  },
  {
    question: 'Est-ce la capacité du contenant ou la quantité restante qui compte ?',
    answer:
      'Les agents de contrôle appliquent le volume imprimé sur le contenant lui-même. Une bouteille de 6,7 oz liq. (200 mL) à moitié vide peut être refusée au contrôle de sûreté parce que la capacité du contenant dépasse 3,4 oz liq. (100 mL).'
  },
  {
    question: 'GateReady garantit-il le passage au point de contrôle de sûreté ?',
    answer:
      'Non. GateReady est un outil de référence fondé sur votre liste d’articles (et non une caméra ni un capteur) qui aide à repérer les bouteilles de plus de 3,4 oz liq. (100 mL) avant le départ. La décision finale appartient toujours aux agents de contrôle de la TSA, de l’ACSTA ou des autorités locales.'
  },
  {
    question: 'Quels liquides sont exemptés de la limite de 3,4 oz liq. (100 mL) ?',
    answer:
      'Les médicaments liquides sur ordonnance, les liquides médicaux essentiels comme la solution saline pour lentilles cornéennes, ainsi que les préparations pour nourrissons, le lait maternel et les purées pour tout-petits sont exemptés en quantités raisonnables selon la TSA et l’ACSTA lorsqu’ils sont déclarés séparément au contrôle.'
  }
];

export const CARRY_ON_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Les dimensions du bagage de cabine incluent-elles les roulettes et les poignées ?',
    answer:
      'Oui. Les dimensions maximales des gabarits de bagage de cabine incluent les roulettes, les poignées supérieures et latérales ainsi que toute pochette extérieure trop remplie. Une valise annoncée à 21 po peut échouer dans le gabarit de la porte d’embarquement si ses roulettes ajoutent 1,5 po.'
  },
  {
    question: 'Quelles compagnies pèsent les bagages de cabine par rapport à celles sans limite de poids ?',
    answer:
      'Les grands transporteurs canadiens et américains comme Air Canada, WestJet, Delta, United, American Airlines et Air Transat n’imposent aucune limite numérique fixe pour le bagage de cabine tant que vous pouvez le hisser seul dans le coffre supérieur. Porter Airlines (20 lb), Lufthansa Group (17,6 lb) et les transporteurs d’Asie-Pacifique comme Singapore Airlines et Qantas (15,4 lb / 7 kg) appliquent des plafonds stricts.'
  },
  {
    question: 'Quels tarifs excluent le grand bagage de cabine dans le coffre supérieur ?',
    answer:
      'Air Canada Base/Basic (liaisons Amérique du Nord et Soleil), WestJet UltraBasic (liaisons Canada et É.-U.), United Basic Economy (majorité des vols intérieurs), Frontier Basic, Ryanair sans Priorité, easyJet Standard et Finnair Superlight ne permettent qu’un article personnel sous le siège à moins de payer un surclassement ou une option.'
  },
  {
    question: 'Quelle part d’un plafond de cabine représente le poids à vide (tare) de la valise ?',
    answer:
      'Une valise de cabine souple pèse par défaut 5,5 lb à vide et une valise rigide à roulettes pèse 7,0 lb à vide. Sur une limite de 22 lb (10 kg) en cabine, une valise à coque rigide consomme déjà 32 % de votre franchise avant même d’y placer le moindre vêtement.'
  },
  {
    question: 'GateReady utilise-t-il la caméra du téléphone pour mesurer ma valise ?',
    answer:
      `Non. GateReady compare le profil de votre bagage et la compagnie sélectionnée aux dimensions de gabarit et plafonds de poids publiés dans notre base de référence vérifiée (${ACTIVE_AIRLINE_COUNT} compagnies actives et ${ARCHIVED_AIRLINE_COUNT} guide archivé).`
  }
];

export const PACKING_7_DAY_CAPSULE_FR: CapsulePackingItem[] = [
  {
    category: 'Hauts (5)',
    item: 'T-shirts respirants / polos / chemisiers',
    quantity: 5,
    unitWeightLbs: 0.4,
    unitVolumeLiters: 1.2,
    notes: 'Tissus à séchage rapide ou couleurs neutres assorties à chaque bas'
  },
  {
    category: 'Bas (4)',
    item: 'Pantalons chino de voyage, jeans et shorts / jupes',
    quantity: 4,
    unitWeightLbs: 1.0,
    unitVolumeLiters: 1.8,
    notes: 'Portez le pantalon le plus lourd (jeans) dans l’avion (~1,8 L économisés)'
  },
  {
    category: 'Couches (3)',
    item: 'Veste compressible, cardigan et pull',
    quantity: 3,
    unitWeightLbs: 0.9,
    unitVolumeLiters: 2.2,
    notes: 'Portez votre veste ou manteau à l’embarquement (~2,2 L économisés)'
  },
  {
    category: 'Chaussures (2)',
    item: 'Espadrilles de marche + chaussures habillées décontractées',
    quantity: 2,
    unitWeightLbs: 1.6,
    unitVolumeLiters: 3.5,
    notes: 'Portez les espadrilles les plus lourdes le jour du vol (~3,5 L économisés)'
  },
  {
    category: 'Habillé / bain (1)',
    item: 'Maillot de bain ou tenue habillée',
    quantity: 1,
    unitWeightLbs: 0.6,
    unitVolumeLiters: 1.2,
    notes: 'Complète la formule 5-4-3-2-1 sans encombrer'
  },
  {
    category: 'Essentiels (8)',
    item: 'Sous-vêtements et chaussettes (8 paires)',
    quantity: 8,
    unitWeightLbs: 0.125,
    unitVolumeLiters: 0.3,
    notes: 'Nuits + 1 ensemble de rechange dans un cube de compression'
  },
  {
    category: 'Liquides TSA / ACSTA',
    item: 'Sac 3-1-1 / 1 L (shampoing, dentifrice, nettoyant ≤ 100 mL)',
    quantity: 1,
    unitWeightLbs: 1.1,
    unitVolumeLiters: 1.0,
    notes: 'À garder accessible sur le dessus du bagage (+1,0 L trousse)',
    isKit: true
  },
  {
    category: 'Tech et documents',
    item: 'Passeport, chargeur, adaptateur et batterie externe',
    quantity: 1,
    unitWeightLbs: 1.4,
    unitVolumeLiters: 1.0,
    notes: 'Les batteries externes au lithium doivent voyager en cabine (+1,0 L trousse)',
    isKit: true
  }
];

export const PACKING_LIST_7_DAY_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Qu’est-ce que la méthode de garde-robe capsule 5-4-3-2-1 pour un voyage de 7 jours en cabine ?',
    answer:
      'La capsule 5-4-3-2-1 regroupe 5 hauts, 4 bas, 3 couches superposables, 2 paires de chaussures et 1 maillot de bain ou tenue habillée (plus 8 paires de chaussettes et sous-vêtements). Multiplier les hauts, bas et couches génère jusqu’à 60 tenues distinctes à partir de seulement 14 pièces principales.'
  },
  {
    question: 'Combien pèse et quel volume occupe une capsule de 7 jours en cabine ?',
    answer:
      'La garde-robe 5-4-3-2-1 totalise ~13,5 lb et ~30,4 L estimés avant les vêtements portés le jour du voyage. En portant vos espadrilles les plus lourdes, vos jeans et votre couche extérieure dans l’avion, vous retirez ~3,5 lb et ~7,5 L, soit ~10,0 lb et ~22,9 L estimés de vêtements dans la valise — ou ~12,5 lb et ~24,9 L avec la trousse TSA 3-1-1 et tech de 2,0 L (~66 % d’un bagage souple de 38 L à 18,0 lb brut ou ~71 % d’une valise rigide de 35 L à 19,5 lb brut), sous les limites de cabine de 20 à 22 lb.'
  },
  {
    question: 'Que faire si ma compagnie limite le bagage de cabine à 15,4 lb (7 kg) ?',
    answer:
      'Optez pour un bagage de cabine souple de 5,5 lb ou un sac à dos personnel de 1,5 lb, portez vos chaussures, jeans et manteau à l’embarquement, et transférez chargeurs et trousse de toilette dans votre article personnel sous le siège.'
  },
  {
    question: 'Puis-je personnaliser la capsule 5-4-3-2-1 directement dans GateReady ?',
    answer:
      'Oui. Dans toute liste de vérification de voyage GateReady, des sélecteurs vous permettent d’ajuster dynamiquement Hauts, Bas, Couches et Chaussures et d’ajouter la capsule générée dans votre bagage de cabine ou enregistré avec suivi instantané du poids à vide (tare).'
  }
];

export const FLAIR_BAGGAGE_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Combien coûte un bagage enregistré chez Flair ?',
    answer:
      'Sur les billets Flair Bare Fare sans options sur les vols Canada, É.-U. et Soleil, un 1er bagage enregistré (jusqu’à 50 lb / 23 kg et 62 po linéaires / 158 cm) commence à 49 $ CAD en ligne, et un 2e bagage enregistré commence à 69 $ CAD en ligne (plus cher à l’aéroport). Un bagage de 51 à 70 lb ou dépassant 62 po linéaires entraîne un supplément de +99 $ CAD. Un bagage enregistré peut être inclus avec les forfaits Flair Bundle.'
  },
  {
    question: "Quelle est la taille d'un article personnel chez Flair ?",
    answer:
      'La taille maximale de l’article personnel (sac personnel) chez Flair Airlines est de 17 x 13 x 6 po (43 x 33 x 15 cm), avec une limite de poids de 15,5 lb (7 kg). Chaque billet inclut gratuitement un article personnel qui doit entrer entièrement sous le siège devant vous.'
  },
  {
    question: 'Un sac personnel compte-t-il comme un bagage de cabine chez Flair ?',
    answer:
      'Non — chez Flair Airlines, l’article personnel sous le siège (17 x 13 x 6 po / 43 x 33 x 15 cm, max 15,5 lb / 7 kg) est distinct du bagage de cabine en coffre supérieur (21,5 x 15,5 x 9 po / 55 x 40 x 23 cm, max 22 lb / 10 kg). Chaque billet Flair inclut gratuitement un article personnel sous le siège, tandis qu’un bagage de cabine commence à 39 $ CAD en ligne sur les billets Bare Fare (inclus avec les forfaits Flair Bundle). Si un sac personnel dépasse 17 x 13 x 6 po ou ne glisse pas dans le gabarit à la porte, les agents exigent de le payer comme bagage de cabine ou enregistré au tarif de l’aéroport.'
  }
];

export const PERSONAL_ITEM_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Quelle est la différence entre un article personnel et un bagage de cabine ?',
    answer:
      'Un article personnel est un sac compact (sac à dos, sac à main, sac d’ordinateur ou fourre-tout) qui se glisse entièrement sous le siège devant vous et reste gratuit sur presque tous les billets, y compris les tarifs Basic et UltraBasic. Un bagage de cabine va dans le coffre supérieur et est souvent payant ou exclu sur les tarifs à bas prix et de base.'
  },
  {
    question: 'Quelles sont les dimensions d’article personnel chez Flair, WestJet, Air Transat, Sun Country et Air Canada ?',
    answer:
      'Limites vérifiées : Air Canada et Flair Airlines autorisent 17 × 13 × 6 po (Flair 43 × 33 × 15 cm, max 15,5 lb / 7 kg ; Air Canada 43 × 33 × 16 cm), WestJet autorise 16 × 13 × 6 po (41 × 33 × 15 cm), Air Transat autorise 17 × 12 × 5 po (43 × 31 × 13 cm) et Sun Country autorise 17 × 13 × 9 po (43 × 33 × 23 cm).'
  },
  {
    question: 'Les dimensions d’article personnel incluent-elles les roulettes, poignées et courroies ?',
    answer:
      'Oui. Les gabarits d’aéroport mesurent l’enveloppe totale du sac, y compris les roulettes, poignées et poches extérieures trop remplies. Un sac à dos souple légèrement plus grand ne passe que s’il se compresse aisément dans le cadre métallique sans forcer.'
  },
  {
    question: `Pourquoi ${UNVERIFIED_PERSONAL_DIM_COUNT} compagnies n’affichent-elles aucune dimension L × l × H vérifiée dans cet outil ?`,
    answer:
      'Des compagnies comme Alaska Airlines, Hawaiian Airlines, Virgin Atlantic, ANA, Japan Airlines, Korean Air, Qantas, Qatar Airways, Etihad, Air India, Asiana, Ethiopian Airlines, Aeromexico, Air China, China Southern, China Eastern, IndiGo, Malaysia Airlines, EgyptAir, Saudia, Aegean Airlines, Gulf Air et Jetstar ne publient pas de dimensions uniformes courantes L × l × H dans notre table vérifiée — GateReady affiche donc « Aucune dimension vérifiée au dossier — consultez directement la politique de la compagnie avant votre départ » plutôt que d’inventer des chiffres.'
  },
  {
    question: 'Quelles compagnies appliquent une limite de poids pour l’article personnel ?',
    answer:
      'La plupart des transporteurs nord-américains ne pèsent pas l’article personnel, mais des plafonds stricts existent ailleurs : Flair (15,5 lb / 7 kg), Turkish Airlines (8,8 lb / 4 kg), TAP Air Portugal et LOT (4,4 lb / 2 kg), Etihad (11 lb / 5 kg), Air India et IndiGo (6,6 lb / 3 kg), Eva Air (11 lb / 5 kg), British Airways (50 lb / 23 kg), ainsi que des limites combinées cabine + article personnel chez Air France/KLM (26,4 lb / 12 kg), ANA/JAL/Korean Air (22 lb / 10 kg) et Finnair (17,6 lb / 8 kg).'
  }
];

export const POPULAR_BAGGAGE_FAQS_FR: PlainFaqItem[] = [
  {
    id: 'flair-personal-item-size',
    question: 'Quelle taille peut avoir mon article personnel sur Flair Airlines ?',
    answer:
      'Flair Airlines inclut un article personnel gratuit jusqu’à 17 × 13 × 6 po (43 × 33 × 15 cm) et 15,5 lb (7 kg) sur chaque billet. Vérifiez votre sac dans /fr/personal-item-checker/ ou /fr/airlines/flair-airlines-baggage/.'
  },
  {
    id: 'air-canada-carry-on-size',
    question: 'Quelles sont les limites de format et de poids du bagage de cabine chez Air Canada ?',
    answer:
      'Air Canada autorise un bagage de cabine en coffre supérieur jusqu’à 21,5 × 15,5 × 9 po (55 × 40 × 23 cm), roulettes et poignées comprises, sans limite de poids fixe tant que vous pouvez le hisser seul (article personnel : 17 × 13 × 6 po). Voir /fr/airlines/air-canada-baggage/.'
  },
  {
    id: 'air-canada-basic-carry-on',
    question: 'Le tarif Base d’Air Canada inclut-il un bagage de cabine ?',
    answer:
      'Sur les liaisons Amérique du Nord et Soleil, le tarif Base d’Air Canada n’inclut qu’un article personnel sous le siège (17 × 13 × 6 po) — un grand bagage de cabine doit être enregistré à la porte (65 $ CAD). Les billets Base transatlantiques/internationaux incluent un bagage de cabine.'
  },
  {
    id: 'westjet-ultrabasic-personal-item',
    question: 'Quelle est la limite d’article personnel et le frais de bagage enregistré sur WestJet UltraBasic ?',
    answer:
      'WestJet UltraBasic permet un seul article personnel gratuit jusqu’à 16 × 13 × 6 po (41 × 33 × 15 cm) sur les vols Canada, É.-U. et Soleil sans bagage de cabine ; les bagages enregistrés prépayés commencent à 50 $ CAD pour le 1er / 75 $ CAD pour le 2e (Econo à partir de 40 $ CAD prépayé). Voir /fr/airlines/westjet-baggage/.'
  },
  {
    id: 'air-transat-carry-on-size',
    question: 'Quelles sont les dimensions d’article personnel et de bagage de cabine chez Air Transat ?',
    answer:
      'Air Transat autorise un article personnel sous le siège jusqu’à 17 × 12 × 5 po (43 × 31 × 13 cm) et un bagage de cabine jusqu’à 20 × 15,7 × 9 po (51 × 40 × 23 cm), légèrement plus court qu’une valise de 21,5 po. Notez que Eco Budget exclut le bagage de cabine vers le Canada, les É.-U. et le Sud (/fr/airlines/air-transat-baggage/).'
  },
  {
    id: 'sun-country-personal-item-fee',
    question: 'L’article personnel est-il gratuit chez Sun Country Airlines ?',
    answer:
      'Oui — Sun Country inclut un article personnel gratuit sous le siège jusqu’à 17 × 13 × 9 po (43 × 33 × 23 cm). Le bagage de cabine en coffre supérieur (jusqu’à 24 × 16 × 11 po, max 35 lb / 15,9 kg) commence autour de 30 $ US en ligne et le 1er bagage enregistré (50 lb) à ~35 $ US (/fr/airlines/sun-country-airlines-baggage/).'
  },
  {
    id: 'porter-carry-on-limit',
    question: 'Porter Airlines pèse-t-elle les bagages de cabine ?',
    answer:
      'Oui — Porter Airlines applique un plafond de 20 lb (9 kg) pour le bagage de cabine (21,5 × 15,5 × 9 po) sur les tarifs Standard/Reserve, et le tarif PorterClassic Base n’inclut qu’un article personnel de 17 × 13 × 6 po (/fr/airlines/porter-airlines-baggage/).'
  },
  {
    id: 'checked-bag-50lb-limit',
    question: 'Quelle est la limite standard de poids et de taille d’un bagage enregistré ?',
    answer:
      'La plupart des transporteurs nord-américains et européens limitent le bagage enregistré en Économie à 50 lb (23 kg) et 62 po linéaires (158 cm) L + l + H, bien que Frontier impose un plafond strict de 40 lb (18,1 kg). Les tarifs Affaires et Première montent généralement à 70 lb (32 kg).'
  },
  {
    id: 'overweight-baggage-cost',
    question: 'Combien coûte un bagage enregistré en surpoids entre 51 et 70 lb ?',
    answer:
      'Sur les transporteurs canadiens et américains standards (Air Canada, WestJet, Delta, United, American), un bagage de 51 à 70 lb (23–32 kg) coûte généralement +100 $ par trajet, tandis que les transporteurs à limite de 40 lb comme Frontier facturent l’excédent dès 41 lb (41–70 lb).'
  },
  {
    id: 'british-airways-cabin-weight',
    question: 'Quelles sont les limites de poids en cabine et en soute chez British Airways ?',
    answer:
      'British Airways autorise un bagage de cabine (22 × 18 × 10 po / 56 × 45 × 25 cm) et un article personnel (16 × 12 × 6 po / 40 × 30 × 15 cm) jusqu’à 50 lb (23 kg) chacun — l’un des plafonds les plus élevés d’Europe — en plus des bagages enregistrés de 50 lb (23 kg) en Économie (/fr/airlines/british-airways-baggage/).'
  },
  {
    id: 'ana-jal-combined-cabin-weight',
    question: 'Comment fonctionne la règle combinée de 22 lb (10 kg) d’ANA et Japan Airlines ?',
    answer:
      'ANA et Japan Airlines combinent votre bagage de cabine et votre article personnel sous une seule limite totale de 22 lb (10 kg) en cabine. Peser les deux sacs ensemble évite les surprises à l’enregistrement ou à l’embarquement.'
  },
  {
    id: 'europe-asia-15lb-carry-on',
    question: 'Quelles compagnies appliquent une limite de 15,4 lb (7 kg) ou 17,6 lb (8 kg) en cabine ?',
    answer:
      'Plusieurs transporteurs d’Asie-Pacifique et du Golfe — dont Singapore Airlines, Qantas, Cathay Pacific, Emirates et IndiGo — limitent le bagage de cabine à 15,4 lb (7 kg), tandis que Lufthansa Group, SWISS et Turkish Airlines imposent un plafond strict de 17,6 lb (8 kg).'
  },
  {
    id: 'wheels-handles-bag-sizer',
    question: 'Les gabarits des compagnies incluent-ils les roulettes et les poignées ?',
    answer:
      'Oui — les dimensions publiées incluent toujours les roulettes, les poignées du dessus et du côté et les poches extérieures. Mesurez votre sac d’un bord à l’autre avant le départ grâce à /fr/carry-on-checker/ ou /fr/personal-item-checker/.'
  },
  {
    id: 'tsa-catsa-311-difference',
    question: 'Les règles sur les liquides TSA 3-1-1 (É.-U.) et ACSTA (Canada) sont-elles identiques ?',
    answer:
      'Les deux limitent les contenants à 3,4 oz liq. / 100 mL dans 1 sac transparent par passager, mais la TSA américaine exige un sac refermable d’une pinte tandis que l’ACSTA canadienne prévoit un sac fermé refermable d’au plus 1 L et inclut expressément les aliments non solides jusqu’à 100 g (/fr/tsa-liquids-checker/).'
  },
  {
    id: 'empty-suitcase-tare-impact',
    question: 'Combien pèse une valise vide avant même de la remplir ?',
    answer:
      'Le poids à vide (tare) moyen est de 1,5 à 3,0 lb pour un sac à dos personnel, 5,5 lb pour une valise de cabine en tissu, 7,0 lb pour une valise rigide de cabine et 8,5 à 10,5 lb pour une grande valise enregistrée (/fr/tare-weight/). Pour alléger vos vêtements sur tout séjour de 1 à 30 nuits, essayez notre /fr/outfit-calculator/.'
  },
  {
    id: 'calculator-estimate-accuracy',
    question: 'Comment estimer les frais de bagages selon ma liaison et ma famille tarifaire ?',
    answer:
      'Ouvrez l’outil gratuit /fr/baggage-fee-calculator/ (ou la page calculateur dédiée d’une compagnie), sélectionnez votre transporteur, région d’itinéraire et famille tarifaire, puis comparez les tarifs prépayés en ligne avant de réserver — confirmez toujours sur votre billet officiel.'
  },
  {
    id: 'spirit-airlines-archived-status',
    question: 'Pourquoi Spirit Airlines porte-t-elle la mention Archivée dans GateReady ?',
    answer:
      `Spirit Airlines a cessé ses vols le 2 mai 2026 ; GateReady conserve sa fiche uniquement à titre de référence historique archivée parmi nos ${TOTAL_AIRLINE_POLICY_ENTRIES} entrées de politiques aériennes (${ACTIVE_AIRLINE_COUNT} transporteurs actifs + ${ARCHIVED_AIRLINE_COUNT} guide archivé).`
  }
];

export const OUTFIT_CALCULATOR_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Combien de tenues faut-il emporter pour 3, 5 ou 7 nuits ?',
    answer:
      'Utilisez la formule 3-2-1 pour 1 à 3 nuits (3 hauts, 2 bas, 1 couche), la méthode 3-3-3 pour 4 à 5 nuits (3 hauts, 3 bas, 3 couches) et la capsule 5-4-3-2-1 pour 6 nuits ou plus (5 hauts, 4 bas, 3 couches, 2 paires de chaussures et 1 tenue habillée ou maillot).'
  },
  {
    question: 'Comment la lessive à mi-parcours réduit-elle les quantités ?',
    answer:
      'Faire une lessive en milieu de séjour réduit les pièces à emporter et le poids du bagage : un séjour loisirs de 4 nuits passe par exemple de 3 hauts, 3 bas, 3 couches et 5 paires de sous-vêtements à 2 hauts, 2 bas, 2 couches et 3 paires, économisant ~2,9 lb.'
  },
  {
    question: 'La rotation par jour met-elle à jour les balances de bagages dans GateReady ?',
    answer:
      'Oui. Dans toute liste de voyage, réattribuer un haut, un bas ou une couche d’un jour à l’autre actualise immédiatement les quantités requises et alimente les balances de poids avec déduction de tare.'
  }
];
