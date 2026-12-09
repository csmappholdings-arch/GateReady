import { PlainFaqItem, TsaLiquidRuleRow, CapsulePackingItem } from '../data/faqData';

export const TRIAL_CTA_LABEL_FR = 'Commencez gratuitement — 7 jours de Platinum, sans carte';
export const TRIAL_SECONDARY_CTA_LABEL_FR = 'Voir les forfaits';
export const TRIAL_DROP_NOTE_FR = 'Après 7 jours, vous passez au forfait Free — rien ne vous est facturé.';
export const TRIAL_TERMS_EXACT_FR =
  'Un essai complet Platinum de 7 jours s’active automatiquement dès l’inscription gratuite, sans carte de crédit. Après 7 jours, vous passez au forfait Free — rien ne vous est facturé.';
export const FEE_MATH_STATEMENT_FR =
  'Un seul supplément pour bagage en surpoids coûte de 100 $ à 150 $. Le forfait Silver est à 19,99 $/an — un seul frais évité rembourse plus de 5 ans d’abonnement Silver.';
export const FEE_MATH_YEARLY_FRAME_FR =
  'Même si vous ne voyagez qu’une fois par année, la couverture annuelle Silver est rentabilisée dès qu’elle vous évite un seul supplément pour excédent de poids de 100 $ à 150 $.';

export const MAIN_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Comment fonctionnent le compte gratuit et l’essai Platinum de 7 jours ?',
    answer: `GateReady est entièrement gratuit pour commencer. ${TRIAL_TERMS_EXACT_FR} Pendant que l’essai de 7 jours est actif, tous les niveaux et fonctionnalités sont débloqués : voyages illimités, bagages illimités, déduction du poids à vide (tare), rééquilibrage intelligent des bagages et étiquettes de récupération QR d’urgence. L’accès au forfait Free (1 voyage actif, 2 bagages, consultation des franchises de 55 compagnies actives et 1 guide archivé, et synchronisation infonuagique personnelle) demeure vôtre pour toujours.`
  },
  {
    question: 'Que se passe-t-il au 7e jour à la fin de l’essai ?',
    answer: `${TRIAL_TERMS_EXACT_FR} Vos listes demeurent enregistrées dans votre compte. Vous n’êtes jamais facturé ni débité automatiquement. Si vous souhaitez continuer à utiliser les fonctions Silver, Gold ou Platinum, vous pouvez passer à un forfait payant volontairement via Stripe ; sinon, vos listes de vérification des bagages et votre accès Free se poursuivent indéfiniment.`
  },
  {
    question: 'Les frais de bagages affichés sont-ils exacts ou estimatifs ?',
    answer:
      'Les frais de bagages présentés dans GateReady sont des estimations calculées à partir des barèmes publiés pour 56 fiches de politiques aériennes couvrant 55 transporteurs actifs, ainsi qu’un guide historique archivé. Les transporteurs ajustent fréquemment leurs tarifs selon la classe tarifaire (Basic Economy vs Main Cabin vs Premium), le type d’itinéraire (intérieur vs transocéanique), le statut de fidélité et le mode de paiement (prépayé en ligne ou au comptoir de l’aéroport). Vérifiez toujours votre franchise exacte et vos frais sur votre confirmation de réservation ou le site officiel de votre transporteur avant le départ.'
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
      'GateReady propose un programme de parrainage simple et transparent : partagez votre lien de parrainage unique avec d’autres voyageurs. Lorsque votre ami crée un compte gratuit, il reçoit immédiatement 1 mois gratuit du forfait Platinum (une valeur de 4,99 $). Vous recevez également 1 mois gratuit de Platinum crédité automatiquement à votre compte. Ni vous ni votre ami n’avez besoin d’entrer une carte de paiement ou d’acheter un forfait pour obtenir le crédit de parrainage.'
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
      'GateReady répertorie 56 fiches de politiques aériennes couvrant 55 transporteurs actifs (plus un guide historique archivé pour Spirit Airlines, qui a cessé ses vols le 2 mai 2026) au Canada, aux États-Unis, en Europe, en Asie-Pacifique, en Amérique latine et en Afrique — dont Air Canada, WestJet, Porter, Delta, United, American Airlines, Southwest, British Airways, Air France, Lufthansa, Aer Lingus, Copa Airlines, LATAM Airlines, Ethiopian Airlines, Emirates, Singapore Airlines, IndiGo et bien d’autres.'
  },
  {
    question: 'Comment supprimer mon compte et mes données ?',
    answer:
      'Vous pouvez supprimer définitivement votre compte et toutes vos données infonuagiques à tout moment directement dans GateReady sous Paramètres → Préférences → « Supprimer le compte et effacer les données infonuagiques ». La suppression est immédiate et définitive : elle efface votre profil, vos voyages synchronisés, vos listes, votre Portefeuille de voyage et votre dossier d’authentification. Tous les détails figurent dans notre Politique de confidentialité (/fr/privacy), et vous pouvez aussi écrire à csmappholdings@gmail.com depuis votre adresse inscrite pour demander l’accès, une rectification ou une copie transférable de vos données (réponse dans un délai de 30 jours).'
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
      'Les grands transporteurs canadiens et américains comme Air Canada, WestJet, Delta, United et American Airlines n’imposent aucune limite de poids fixe pour le bagage de cabine tant que vous pouvez le hisser seul dans le coffre supérieur. Porter Airlines (20 lb), Air Transat (poids à soulever sans aide), Lufthansa Group (17,6 lb) et les transporteurs d’Asie-Pacifique comme Singapore Airlines et Qantas (15,4 lb / 7 kg) appliquent des plafonds stricts.'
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
      'Non. GateReady compare le profil de votre bagage et la compagnie sélectionnée aux dimensions de gabarit et plafonds de poids publiés dans notre base de référence vérifiée (55 compagnies actives et 1 guide archivé).'
  }
];

export const PACKING_7_DAY_CAPSULE_FR: CapsulePackingItem[] = [
  {
    category: 'Hauts (5)',
    item: 'T-shirts respirants / polos / chemisiers',
    quantity: 5,
    unitWeightLbs: 0.4,
    notes: 'Tissus à séchage rapide ou couleurs neutres assorties à chaque bas'
  },
  {
    category: 'Bas (4)',
    item: 'Pantalons chino de voyage, jeans et shorts / jupes',
    quantity: 4,
    unitWeightLbs: 1.0,
    notes: 'Portez le pantalon le plus lourd (jeans) dans l’avion'
  },
  {
    category: 'Couches (3)',
    item: 'Veste compressible, cardigan et pull',
    quantity: 3,
    unitWeightLbs: 0.9,
    notes: 'Portez votre manteau ou veste à l’embarquement pour alléger la valise'
  },
  {
    category: 'Chaussures (2)',
    item: 'Espadrilles de marche + chaussures habillées décontractées',
    quantity: 2,
    unitWeightLbs: 1.6,
    notes: 'Portez les espadrilles les plus lourdes le jour du départ ; rangez la paire légère à l’intérieur'
  },
  {
    category: 'Essentiels (1+)',
    item: 'Sous-vêtements et chaussettes (7 paires)',
    quantity: 7,
    unitWeightLbs: 0.12,
    notes: 'Roulez-les ou rangez-les dans un seul cube de compression'
  },
  {
    category: 'Liquides TSA / ACSTA',
    item: 'Sac 3-1-1 / 1 L (shampoing, dentifrice, nettoyant ≤ 100 mL)',
    quantity: 1,
    unitWeightLbs: 1.1,
    notes: 'À garder accessible sur le dessus du bagage pour le contrôle de sûreté'
  },
  {
    category: 'Tech et documents',
    item: 'Passeport, chargeur, adaptateur et batterie externe',
    quantity: 1,
    unitWeightLbs: 1.4,
    notes: 'Les batteries externes au lithium doivent voyager en cabine, jamais en bagage enregistré'
  }
];

export const PACKING_LIST_7_DAY_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Qu’est-ce que la méthode de garde-robe capsule 5-4-3-2-1 pour un voyage de 7 jours en cabine ?',
    answer:
      'La capsule 5-4-3-2-1 regroupe 5 hauts, 4 bas, 3 couches superposables, 2 paires de chaussures et 1 maillot de bain ou tenue habillée (plus 7 paires de chaussettes et sous-vêtements). Multiplier les hauts, bas et couches génère jusqu’à 40 tenues distinctes à partir de seulement 14 pièces principales.'
  },
  {
    question: 'Combien pèse une capsule de 7 jours en bagage de cabine avec la tare de la valise ?',
    answer:
      'Le tableau complet 5-4-3-2-1 totalise 15,2 lb avant les vêtements portés le jour du voyage. En portant vos espadrilles les plus lourdes, vos jeans et votre couche extérieure dans l’avion, vous retirez ~3,5 lb, soit ~11,7 lb emballées dans le bagage. Avec une valise souple de 5,5 lb (17,2 lb brut) ou rigide de 7,0 lb (18,7 lb brut), vous restez bien sous les limites de cabine de 20 à 22 lb.'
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
