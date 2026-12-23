import { StaticPageMeta, STATIC_PAGES } from '../pages/pageMetadata';
import { AppLang, stripLangPrefix } from './config';
import {
  PLAN_DEFINITIONS,
  TRIAL_CTA_LABEL,
  TRIAL_DROP_NOTE,
  TRIAL_TERMS_EXACT,
  FEE_MATH_STATEMENT,
  FEE_MATH_YEARLY_FRAME
} from '../data/planEntitlements';
import {
  MAIN_FAQS_FR,
  POPULAR_BAGGAGE_FAQS_FR,
  TRIAL_CTA_LABEL_FR,
  TRIAL_DROP_NOTE_FR,
  TRIAL_TERMS_EXACT_FR,
  FEE_MATH_STATEMENT_FR,
  FEE_MATH_YEARLY_FRAME_FR
} from './faqFr';
import { OFFICIAL_SOCIAL_LINKS, FACEBOOK_SVG_ICON, INSTAGRAM_SVG_ICON } from '../data/socialLinks';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import { PLAN_DEFINITIONS_FR } from './appFr';
import { STATIC_PAGES_ZH, HUB_PAGES_ZH } from './pagesZh';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES
} from '../data/airlineGuidesData';

export const STATIC_PAGES_FR: Record<string, StaticPageMeta> = {
  '/about': {
    path: '/about/',
    title: 'À propos de GateReady – Application bagages voyage',
    description:
      'Découvrez GateReady, l’application de préparation de bagages par CSM App Holdings conçue pour éviter les frais de surpoids et calculer la tare.',
    keywords:
      'à propos GateReady, application préparation bagages, franchise bagages compagnies aériennes, poids à vide tare valise, CSM App Holdings, règle TSA 3-1-1, indice de préparation',
    heading: 'À propos de GateReady',
    subheading: 'Conçu pour les voyageurs qui souhaitent éliminer les frais de bagages et les surprises à l’aéroport.',
    schemaType: 'AboutPage'
  },
  '/pricing': {
    path: '/pricing/',
    title: 'Tarifs et forfaits – GateReady',
    description:
      'Forfaits GateReady : Free (0 $ CA), Silver (1,99 $ CA), Gold (3,99 $ CA) et Platinum (4,99 $ CA) facturés en CAD via Stripe avec garantie 14 jours.',
    keywords:
      'tarifs GateReady, forfaits application bagages, calculateur frais bagages, forfait Silver Gold Platinum, Stripe, essai gratuit 7 jours',
    heading: 'Tarification simple et transparente',
    subheading: 'Gratuit pour les voyages de base, avec des forfaits abordables pour les bagages illimités, les voyages en famille et les infos cabine d’avion.',
    schemaType: 'ItemPage'
  },
  '/how-it-works': {
    path: '/how-it-works/',
    title: 'Comment ça fonctionne – Visite de l’application GateReady',
    description:
      `Visite étape par étape : calcul du poids à vide (tare), règle 3-1-1 TSA / ACSTA, franchises de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée) et rappels.`,
    keywords:
      'comment fonctionne GateReady, guide préparation bagages, déduction poids à vide tare, gabarit bagage de cabine, règle TSA ACSTA, compte à rebours départ',
    heading: 'Comment fonctionne GateReady',
    subheading: 'Votre compagnon de préparation étape par étape, de la liste de vérification jusqu’à la porte d’embarquement.',
    schemaType: 'HowTo'
  },
  '/demo': {
    path: '/demo/',
    title: 'Démonstration interactive – GateReady',
    description:
      'Explorez GateReady avant de vous inscrire : tableau de bord, jauges de poids avec tare, audit règle 3-1-1 TSA / ACSTA et étiquettes QR.',
    keywords:
      'démo GateReady, visite guidée produit, jauge poids valise, déduction tare, liste vérification TSA 3-1-1, étiquette QR bagage',
    heading: 'Voyez l’intérieur de GateReady avant de vous inscrire',
    subheading: 'Explorez le tableau de bord, les jauges de poids des bagages, la liste de vérification intelligente, les étiquettes QR et l’indice de préparation.',
    schemaType: 'WebPage'
  },
  '/faq': {
    path: '/faq/',
    title: 'Foire aux questions – GateReady',
    description:
      'Réponses sur les listes de bagages GateReady, l’essai Platinum de 7 jours, le calcul des frais et les règles 3-1-1 TSA / ACSTA.',
    keywords:
      'FAQ GateReady, questions préparation bagages, franchises bagages, essai Platinum 7 jours, règle 3-1-1 liquides, supplément excédent poids',
    heading: 'Foire aux questions',
    subheading: 'Des réponses directes aux questions que les voyageurs posent le plus souvent.',
    schemaType: 'FAQPage'
  },
  '/reviews': {
    path: '/reviews/',
    title: 'Avis des voyageurs – GateReady',
    description:
      'Espace dédié aux avis vérifiés des voyageurs sur GateReady. Les témoignages authentiques seront publiés ici dès leur réception.',
    keywords: 'avis GateReady, témoignages voyageurs, application bagages évaluations, économies frais bagages',
    heading: 'Avis des voyageurs',
    subheading: 'Soyez parmi les premiers à partager votre expérience avec GateReady.',
    schemaType: 'WebPage'
  },
  '/contact': {
    path: '/contact/',
    title: 'Contacter le soutien – GateReady',
    description:
      'Communiquez avec l’équipe GateReady chez CSM App Holdings par courriel pour toute question de compte, facturation ou calcul de bagages.',
    keywords: 'contacter GateReady, courriel CSM App Holdings, soutien bagages voyage, csmappholdings@gmail.com',
    heading: 'Contacter le soutien',
    subheading: 'Nous sommes là pour vous aider avec vos questions de préparation et votre compte.',
    schemaType: 'ContactPage'
  },
  '/privacy': {
    path: '/privacy/',
    title: 'Politique de confidentialité – GateReady',
    description:
      'Confidentialité GateReady : listes invité stockées dans votre navigateur, synchronisation Firebase sécurisée et aucune vente de données.',
    keywords: 'confidentialité GateReady, sécurité données voyage, localStorage invité, authentification Firebase, aucune vente de données',
    heading: 'Politique de confidentialité',
    subheading: 'Comment vos données sont stockées, synchronisées et protégées.',
    schemaType: 'WebPage'
  },
  '/terms': {
    path: '/terms/',
    title: 'Conditions d’utilisation – GateReady',
    description:
      'Conditions d’utilisation de GateReady : règles de planification, facturation en dollars canadiens (CAD) via Stripe et garantie 14 jours.',
    keywords: 'conditions utilisation GateReady, facturation Stripe, garantie 14 jours, avis estimation franchises bagages',
    heading: 'Conditions d’utilisation',
    subheading: 'Des modalités claires et transparentes pour l’utilisation de GateReady.',
    schemaType: 'WebPage'
  },
  '/cookies': {
    path: '/cookies/',
    title: 'Témoins et stockage local – GateReady',
    description:
      'Découvrez comment GateReady utilise le stockage local et les témoins essentiels pour vos listes de bagages et sessions, sans suivi publicitaire.',
    keywords: 'témoins GateReady, stockage local localStorage, cookies session, vie privée voyageur',
    heading: 'Politique sur les témoins et le stockage',
    subheading: 'Information transparente sur le stockage navigateur et les témoins de session.',
    schemaType: 'WebPage'
  },
  '/refunds': {
    path: '/refunds/',
    title: 'Remboursements et garantie 14 jours – GateReady',
    description:
      'Garantie de remboursement de 14 jours GateReady sur tous les forfaits payants, traitée via Stripe par CSM App Holdings.',
    keywords: 'politique remboursement GateReady, garantie remboursement 14 jours, remboursement Stripe, annulation abonnement',
    heading: 'Politique de remboursement',
    subheading: 'Garantie de remboursement de 14 jours sur tous les forfaits payants GateReady.',
    schemaType: 'WebPage'
  },
  '/changelog': {
    path: '/changelog/',
    title: 'Journal des modifications – GateReady',
    description:
      `Nouveautés de GateReady : mises à jour de la base des ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches aériennes, correctifs produit et améliorations de conformité.`,
    keywords: 'journal modifications GateReady, nouveautés, mises à jour base bagages, notes de version',
    heading: 'Nouveautés dans GateReady',
    subheading: 'Journal continu des mises à jour produit, améliorations et révisions des données aériennes.',
    schemaType: 'WebPage'
  },
  '/security': {
    path: '/security/',
    title: 'Pratiques de sécurité – GateReady',
    description:
      'Découvrez comment GateReady protège vos données avec l’authentification Firebase, le chiffrement HTTPS/TLS et zéro stockage bancaire.',
    keywords: 'sécurité GateReady, authentification Firebase, protection données voyage, chiffrement sessions',
    heading: 'Sécurité et protection des données',
    subheading: 'Information factuelle sur nos pratiques de sécurité et de protection des comptes.',
    schemaType: 'WebPage'
  },
  '/tsa-liquids-checker': {
    path: '/tsa-liquids-checker/',
    title: 'Vérificateur liquides 3-1-1 TSA & ACSTA | GateReady',
    description:
      'Guide par règles TSA 3-1-1 et ACSTA Canada : contenants de 100 mL (3,4 oz), sac refermable de 1 litre ou 1 pinte, tableau et exemptions.',
    keywords:
      'vérificateur liquides TSA 3-1-1, règle 3-1-1 TSA, règle ACSTA 100 mL, liquides bagage de cabine, exemptions médicales sûreté aéroport',
    heading: 'Vérificateur de liquides règle 3-1-1 TSA / ACSTA en cabine',
    subheading: 'Vérifiez la règle des contenants de 3,4 oz liq. (100 mL), le sac refermable de 1 litre de l’ACSTA et les exemptions avant de faire votre valise.',
    schemaType: 'FAQPage'
  },
  '/carry-on-checker': {
    path: '/carry-on-checker/',
    title: `Vérificateur bagage de cabine (${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT}) | GateReady`,
    description:
      `Vérifiez dimensions en cabine, plafonds de poids, restrictions Base/UltraBasic et tare sur ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} archivée).`,
    keywords:
      'vérificateur format bagage de cabine, poids limite cabine par compagnie, gabarit bagage de cabine, article personnel vs bagage de cabine',
    heading: 'Vérificateur de format et poids du bagage de cabine',
    subheading: 'Comment les gabarits d’embarquement, les plafonds de poids, les tarifs et la tare déterminent l’acceptation en cabine.',
    schemaType: 'FAQPage'
  },
  '/personal-item-checker': {
    path: '/personal-item-checker/',
    title: `Vérificateur d’article personnel (${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT}) | GateReady`,
    description:
      `Vérifiez si votre sac à dos ou fourre-tout respecte les limites sous le siège sur ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée) en po ou cm.`,
    keywords:
      'vérificateur article personnel, dimensions sac sous le siège, taille article personnel Flair, WestJet UltraBasic sac personnel, Air Transat article personnel',
    heading: `Vérificateur de taille d’article personnel (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)`,
    subheading: `Vérifiez les limites L × l × H publiées sous le siège en pouces ou centimètres pour ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée) avant d’embarquer.`,
    schemaType: 'WebApplication'
  },
  '/packing-list-7-day': {
    path: '/packing-list-7-day/',
    title: 'Liste bagages cabine 7 jours (5-4-3-2-1) | GateReady',
    description:
      'Liste 7 jours en bagage de cabine selon la méthode capsule 5-4-3-2-1 avec poids par article et calcul de tare sous 20–22 lb.',
    keywords:
      'liste bagages 7 jours cabine, garde-robe capsule 5-4-3-2-1, voyager léger en cabine, calcul poids bagage 7 jours',
    heading: 'Liste de bagages cabine 7 jours et matrice capsule',
    subheading: 'Préparez 60 tenues dans un seul bagage de cabine grâce à la matrice capsule 5-4-3-2-1 et au calcul du poids à vide (tare).',
    schemaType: 'FAQPage'
  },
  '/outfit-calculator': {
    path: '/outfit-calculator/',
    title: 'Combien de tenues pour un voyage ? Calculateur | GateReady',
    description:
      'Calculateur gratuit du nombre de tenues pour 1 à 30 nuits (paliers 3-2-1, 3-3-3 et 5-4-3-2-1) avec option lessive et estimation de poids.',
    keywords:
      'combien de tenues pour un voyage, calculateur tenues voyage, méthode 3-2-1, capsule 3-3-3, règle 5-4-3-2-1, lessive voyage',
    heading: 'Combien de tenues faut-il pour un voyage ?',
    subheading: 'Calculez vos quantités exactes de vêtements de 1 à 30 nuits avec la progression 3-2-1, 3-3-3 et 5-4-3-2-1.',
    schemaType: 'FAQPage'
  },
  '/cabin-intel': {
    path: '/cabin-intel/',
    title: `Infos cabine d’avion (${CABIN_INTEL_FAMILY_COUNT} familles) – GateReady`,
    description:
      `Référence sur l’espace des coffres, l’espacement des sièges, la compatibilité bagage de cabine et les prises sur ${CABIN_INTEL_FAMILY_COUNT} familles d’avions.`,
    keywords:
      'infos cabine avion, dimensions sièges avion, coffres à bagages Boeing 737, Airbus A320 bagage cabine, Airbus A380, Embraer E195 bagage cabine, avion régional enregistrement porte',
    heading: 'Infos cabine d’avion et dimensions des sièges',
    subheading: `Consultez la capacité des coffres, l’espacement et la largeur typiques des sièges, les prises USB/CA et le format cabine sur ${CABIN_INTEL_FAMILY_COUNT} familles d’appareils.`,
    schemaType: 'WebApplication'
  },
  '/cash-or-card': {
    path: '/cash-or-card/',
    title: `Guides argent ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays) – GateReady`,
    description:
      `Guide gratuit des paiements dans ${CASH_OR_CARD_COUNTRY_COUNT} pays : cartes sans contact, comptant quotidien conseillé, frais DCC, guichets et pourboires.`,
    keywords:
      'argent comptant ou carte voyage, guide paiement destination, pourboires par pays, frais guichet automatique DCC, carte sans contact voyage',
    heading: `Guides Argent comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)`,
    subheading: `Référence gratuite sur l’acceptation des cartes, le comptant quotidien conseillé, les pourboires et les dépenses en espèces dans ${CASH_OR_CARD_COUNTRY_COUNT} destinations.`,
    schemaType: 'WebApplication'
  },
  '/packing-list-apps-compared': {
    path: '/packing-list-apps-compared/',
    title: 'Comparatif applications liste bagages | GateReady',
    description: `Comparatif honnête de GateReady, PackPoint, Packr et Packing Pro : météo, tarifs, ${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT} règles aériennes et poids des sacs.`,
    keywords: 'comparatif applications liste de bagages, meilleure appli valise, GateReady vs PackPoint, Packr vs PackPoint, alternative Packing Pro',
    heading: 'Comparatif des applications de liste de bagages',
    subheading: 'GateReady face à PackPoint, Packr et Packing Pro — données vérifiées sur les sites officiels et boutiques.',
    schemaType: 'FAQPage'
  },
  '/one-bag-every-airline': {
    path: '/one-bag-every-airline/',
    title: `Un sac, toutes les compagnies (${ACTIVE_AIRLINE_COUNT}) | GateReady`,
    description: `Saisissez votre sac une fois pour vérifier compatibilité, écarts, frais et sources officielles sur ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée).`,
    keywords: 'mon bagage de cabine passe-t-il, un sac toutes les compagnies, comparateur dimensions valise, vérificateur poids bagage cabine',
    heading: 'Un sac, toutes les compagnies',
    subheading: `Comparez votre bagage sur ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée), avec sources officielles vérifiées.`,
    schemaType: 'WebApplication'
  },
  '/best-baggage-fee-calculator': {
    path: '/best-baggage-fee-calculator/',
    title: 'Meilleur calculateur de frais bagages | GateReady',
    description: `Comparez les frais cabine, enregistrés et surpoids sur ${ACTIVE_AIRLINE_COUNT} compagnies actives + ${ARCHIVED_AIRLINE_COUNT} archivée (vérifié le 23 déc. 2026), gratuit.`,
    keywords: 'meilleur calculateur frais bagages, calculateur gratuit bagages, comparer frais bagages enregistrés, familles tarifaires bagages',
    heading: 'Meilleur calculateur gratuit de frais de bagages multi-compagnies',
    subheading: `Comparez les frais par famille tarifaire sur ${ACTIVE_AIRLINE_COUNT} compagnies actives + ${ARCHIVED_AIRLINE_COUNT} archivée avec liens officiels.`,
    schemaType: 'FAQPage'
  },
  '/check-luggage-against-airline-rules': {
    path: '/check-luggage-against-airline-rules/',
    title: 'Vérifier bagages selon règles aériennes | GateReady',
    description: `Vérifiez article personnel, cabine, soute et liquides sur ${ACTIVE_AIRLINE_COUNT} compagnies actives + ${ARCHIVED_AIRLINE_COUNT} archivée (vérifié le 23 déc. 2026), gratuit.`,
    keywords: 'vérifier bagages règles aériennes, vérifier taille valise compagnies, vérificateur dimensions bagage cabine, liquides TSA ACSTA',
    heading: 'Comment vérifier vos bagages selon les règles des compagnies',
    subheading: `Combinez Un sac toutes les compagnies, article personnel, cabine et TSA / ACSTA sur ${ACTIVE_AIRLINE_COUNT} compagnies actives + ${ARCHIVED_AIRLINE_COUNT} archivée.`,
    schemaType: 'FAQPage'
  }
};

export const HUB_PAGES_FR: Record<string, StaticPageMeta> = {
  '/': {
    path: '/',
    title: 'GateReady.ca – Préparez vos bagages, évitez les frais',
    description:
      `Vérifiez les franchises de ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} archivée), calculez le poids à vide (tare) et estimez vos frais avant de partir.`,
    keywords:
      'franchise de bagages, bagage de cabine dimensions, frais de bagages compagnie aérienne, calculateur poids valise, liste de vérification des bagages, éviter supplément excédent de poids',
    heading: 'Préparez vos bagages intelligemment. Voyagez prêt. Évitez les frais surprises.',
    subheading: 'Comprenez vos franchises de bagages, estimez le poids de vos valises et vérifiez les frais des transporteurs avant de partir.',
    schemaType: 'WebApplication'
  },
  '/airlines': {
    path: '/airlines/',
    title: `Guides franchises bagages (${ACTIVE_AIRLINE_COUNT} actives +${ARCHIVED_AIRLINE_COUNT}) | GateReady`,
    description:
      `Gabarits de cabine publiés, limites de poids et tableaux de frais enregistrés pour ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée).`,
    keywords:
      'franchise bagages compagnies aériennes, format bagage cabine par compagnie, frais bagage enregistré, limites bagages 2026',
    heading: `Répertoire des franchises et frais de bagages (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)`,
    subheading: `Gabarits de cabine publiés, limites de poids et frais de bagages pour ${ACTIVE_AIRLINE_COUNT} transporteurs actifs (+${ARCHIVED_AIRLINE_COUNT} fiche archivée).`,
    schemaType: 'CollectionPage'
  },
  '/baggage-fee-calculator': {
    path: '/baggage-fee-calculator/',
    title: `Calculateur de frais de bagages (${ACTIVE_AIRLINE_COUNT} actives) | GateReady`,
    description:
      `Calculateur gratuit de frais de bagages, sans compte requis : comparez bagage enregistré, cabine et surpoids sur ${ACTIVE_AIRLINE_COUNT} compagnies actives.`,
    keywords:
      'calculateur frais de bagages, frais bagage compagnie aérienne, estimer frais bagage enregistré, supplément excédent de poids, familles tarifaires',
    heading: 'Calculateur de frais de bagages aériens',
    subheading: `Calculateur gratuit — estimez les frais de bagage enregistré et de cabine sur ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée) avant d’arriver à l’aéroport.`,
    schemaType: 'WebApplication'
  },
  '/tare-weight': {
    path: '/tare-weight/',
    title: 'Poids à vide (tare) d’une valise – Guide GateReady',
    description:
      'Découvrez pourquoi une valise vide occupe jusqu’à 21 % d’une franchise enregistrée (ou 32 % en cabine) et comment éviter les frais d’excédent.',
    keywords: 'poids à vide tare valise, poids valise vide, balance bagages, éviter supplément excédent de poids',
    heading: 'Qu’est-ce que le poids à vide (tare) d’un bagage ?',
    subheading: 'Pourquoi votre valise vide accapare déjà jusqu’à 21 % de votre franchise enregistrée (ou 32 % en cabine).',
    schemaType: 'Article'
  },
  '/entry-requirements': {
    path: '/entry-requirements/',
    title: 'Exigences d’entrée et passeport — GateReady',
    description:
      'Vérifiez validité du passeport, règle des 6 mois, autorisations ESTA / AVE / UK ETA / ETIAS et portails gouvernementaux pour voyageurs canadiens et américains.',
    keywords: 'exigences d’entrée voyage, validité passeport, règle 6 mois passeport, ESTA AVE UK ETA ETIAS, conseils voyage officiels',
    heading: 'Vérification rapide des exigences d’entrée – Passeport et visa',
    subheading: 'Portails gouvernementaux officiels et règles frontalières à vérifier avant le départ.',
    schemaType: 'WebPage'
  },
  '/requirements': {
    path: '/requirements/',
    title: 'Carrefour des exigences de voyage — GateReady',
    description:
      `Consultez immédiatement les frais de bagages publiés pour ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée) et les règles de validité du passeport.`,
    keywords: `carrefour exigences voyage, calculateur frais bagages, validité passeport, ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives`,
    heading: 'Frais de bagages par compagnie, franchises et exigences d’entrée',
    subheading: 'Consultez les barèmes de bagages publiés et les règles de passeport avant de créer votre voyage.',
    schemaType: 'CollectionPage'
  },
  '/404': {
    path: '/404',
    title: 'Page introuvable (404) – GateReady',
    description: 'La page GateReady ou le guide de compagnie aérienne demandé est introuvable.',
    keywords: 'GateReady, page introuvable, 404',
    heading: 'Page introuvable',
    subheading: 'Impossible de trouver la page ou le guide de bagages demandé.',
    schemaType: 'WebPage'
  }
};

export function getPageMetaForLang(rawPath: string, lang: AppLang): StaticPageMeta | undefined {
  const base = stripLangPrefix(rawPath).replace(/\/+$/, '') || '/';
  if (lang === 'zh-Hans') {
    if (HUB_PAGES_ZH[base]) return HUB_PAGES_ZH[base];
    if (STATIC_PAGES_ZH[base]) return STATIC_PAGES_ZH[base];
  }
  if (lang === 'fr-CA') {
    if (HUB_PAGES_FR[base]) return HUB_PAGES_FR[base];
    if (STATIC_PAGES_FR[base]) return STATIC_PAGES_FR[base];
  }
  return STATIC_PAGES[base];
}

export function getStaticInnerHtmlFr(normalizedPath: string): string | null {
  if (normalizedPath === '/about') {
    return `
      <section class="space-y-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">À qui s’adresse GateReady</h2>
        <p class="text-base text-slate-700 leading-relaxed">
          GateReady (<strong>gateready.ca</strong>) est une application dédiée à la préparation des bagages conçue pour les voyageurs qui veulent éviter les suppléments pour excédent de poids, prévenir les confiscations au contrôle de sûreté et éviter les mauvaises surprises à la porte d’embarquement.
        </p>
        <p class="text-slate-700 leading-relaxed">
          Que vous voyagiez avec un transporteur à bas prix imposant une limite de 15 lb en cabine, en vacances familiales avec plusieurs valises enregistrées ou pour une escapade avec un simple article personnel, GateReady vous offre une préparation structurée avant de quitter la maison.
        </p>
      </section>

      <section class="space-y-4 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Ce que fait GateReady (en termes simples)</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Jauges de poids et déduction du poids à vide (tare)</h3>
            <p class="text-xs text-slate-600 mt-1">Tient compte du poids à vide du bagage (p. ex. 7,0 lb en cabine rigide, 10,5 lb en valise enregistrée rigide) plus chaque article emballé pour refléter le poids réel sur les balances de l’aéroport.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Vérificateur règle 3-1-1 de la TSA / ACSTA</h3>
            <p class="text-xs text-slate-600 mt-1">Évalue les liquides et aliments non solides selon les règles du pays de départ (TSA É.-U. ≤ 3,4 oz liq. / 100 mL dans 1 sac refermable de 1 pinte ; ACSTA Canada ≤ 100 mL / 100 g dans 1 sac refermable de 1 L). La décision finale appartient aux agents au point de contrôle.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Base de référence de ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)</h3>
            <p class="text-xs text-slate-600 mt-1">Dimensions des gabarits de cabine (po et cm) et plafonds enregistrés précalibrés pour ${ACTIVE_AIRLINE_COUNT} grands transporteurs actifs (Air Canada, WestJet, Porter, Delta, United, British Airways) plus ${ARCHIVED_AIRLINE_COUNT} fiche historique archivée (Spirit Airlines, vols cessés le 2 mai 2026).</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Suivi de l’indice de préparation avant le départ</h3>
            <p class="text-xs text-slate-600 mt-1">Listes de vérification article par article, rappels de sécurité (batteries au lithium, pièces d’identité, médicaments) et compte à rebours avant le départ.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Optimiseur Rééquilibrer les bagages (Silver+)</h3>
            <p class="text-xs text-slate-600 mt-1">Suggère des transferts sécuritaires entre vos bagages lorsqu’une valise dépasse la limite. Sur suggestion uniquement, avec application en 1 clic et annulation complète, tout en respectant les règles de sûreté aérienne.</p>
          </div>
        </div>
      </section>

      <section class="p-6 rounded-3xl bg-amber-50 border border-amber-200 space-y-3 mt-6">
        <h2 class="font-black text-lg text-amber-900">Ce que GateReady NE fait PAS (Politique de transparence)</h2>
        <p class="text-xs text-amber-900 leading-relaxed">Un logiciel honnête ne fait jamais de fausses promesses. GateReady est un outil de planification autonome :</p>
        <ul class="space-y-1.5 text-xs text-amber-950 list-disc list-inside">
          <li><strong>Aucune alerte de porte d’embarquement :</strong> GateReady ne surveille pas le contrôle aérien ni les annonces d’aéroport.</li>
          <li><strong>Aucune donnée de vol en direct :</strong> Nous ne diffusons pas de télémétrie ni de suivi d’appareil en temps réel.</li>
          <li><strong>Aucun suivi GPS de valise :</strong> GateReady n’est pas un capteur matériel ni un Apple AirTag.</li>
          <li><strong>Aucun balayage par caméra :</strong> Nous ne mesurons pas les bagages par caméra ; vous sélectionnez les formats et articles.</li>
          <li><strong>Aucune balance physique matérielle :</strong> L’application modélise le poids à partir des repères de tare et du catalogue d’articles.</li>
          <li><strong>Les frais sont des estimations :</strong> Tous les calculs proviennent de barèmes publiés. Vérifiez toujours auprès de votre compagnie avant le départ.</li>
        </ul>
      </section>

      <section class="space-y-3 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Comment nous recherchons et tenons à jour les politiques aériennes</h2>
        <p class="text-sm text-slate-700 leading-relaxed">Chacune de nos ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes (${ACTIVE_AIRLINE_COUNT} transporteurs actifs et ${ARCHIVED_AIRLINE_COUNT} guide historique archivé) est vérifiée directement à partir des pages bagages officielles publiées par chaque compagnie, comparée selon les familles tarifaires et accompagnée de sa date réelle de vérification. Lorsqu’un transporteur cesse ses activités, sa fiche est archivée à titre historique et n’est plus comptée comme active. Si aucune dimension L &times; l &times; H officielle vérifiée n’est disponible pour l’article personnel, GateReady l’indique clairement au lieu d’inventer une taille.</p>
      </section>

      <section class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-200">
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
          <h2 class="text-base font-black text-slate-900">Langues disponibles</h2>
          <p class="text-xs text-slate-600 leading-relaxed">GateReady est offert en anglais (en-CA), en français (fr-CA) et en chinois simplifié (zh-Hans) pour l’ensemble des guides publics, calculateurs et outils de voyage. Les frais aériens respectent la devise publiée par chaque transporteur et les abonnements GateReady sont facturés en dollars canadiens ($ CA / CAD).</p>
        </div>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
          <h2 class="text-base font-black text-slate-900">Outils gratuits et forfaits payants</h2>
          <p class="text-xs text-slate-600 leading-relaxed">Tous les guides aériens, calculateurs de frais, vérificateurs cabine et article personnel ainsi que le vérificateur de liquides TSA / ACSTA sont gratuits sans compte. Le forfait Free commence à 0 $ CA (1 voyage actif, 2 bagages, synchronisation personnelle) avec essai Platinum 7 jours sans carte. Silver (1,99 $ CA/mois ou 19,99 $ CA/an), Gold (3,99 $ CA/mois ou 29,99 $ CA/an) et Platinum (4,99 $ CA/mois ou 39,99 $ CA/an) sont facturés en CAD via Stripe avec garantie 14 jours.</p>
        </div>
      </section>

      <section class="p-5 rounded-3xl bg-purple-50 border border-purple-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-6">
        <div class="space-y-1">
          <h2 class="text-base font-black text-slate-900">Essayez les outils gratuits GateReady</h2>
          <p class="text-xs text-slate-600">Vérifiez les frais de bagages, les gabarits et les règles de liquides TSA / ACSTA avant votre prochain vol — sans compte requis.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <a href="/fr/baggage-fee-calculator/" class="h-9 px-4 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">Calculateur de frais</a>
          <a href="/fr/carry-on-checker/" class="h-9 px-4 rounded-xl border border-purple-300 bg-white text-purple-800 font-bold text-xs inline-flex items-center">Vérificateur cabine</a>
          <a href="/fr/pricing/" class="h-9 px-3 text-purple-700 font-bold text-xs inline-flex items-center underline">Voir les forfaits &rarr;</a>
        </div>
      </section>

      <section class="space-y-3 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Qui exploite GateReady</h2>
        <p class="text-slate-700">GateReady est conçu et exploité par <strong>CSM App Holdings</strong>.</p>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between flex-wrap gap-3">
          <div>
            <div class="font-bold text-slate-900 text-xs">CSM App Holdings</div>
            <div class="text-[11px] text-slate-600">Seul contact officiel : <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a></div>
          </div>
          <div class="flex items-center gap-2.5">
            <a href="${OFFICIAL_SOCIAL_LINKS.facebook}" target="_blank" rel="noopener noreferrer" aria-label="GateReady sur Facebook" title="Suivre GateReady sur Facebook" class="w-8 h-8 rounded-xl border border-purple-200 bg-white text-slate-600 hover:text-purple-700 hover:border-purple-400 hover:bg-purple-50 inline-flex items-center justify-center transition-colors">${FACEBOOK_SVG_ICON}</a>
            <a href="${OFFICIAL_SOCIAL_LINKS.instagram}" target="_blank" rel="noopener noreferrer" aria-label="GateReady sur Instagram" title="Suivre GateReady sur Instagram" class="w-8 h-8 rounded-xl border border-purple-200 bg-white text-slate-600 hover:text-purple-700 hover:border-purple-400 hover:bg-purple-50 inline-flex items-center justify-center transition-colors">${INSTAGRAM_SVG_ICON}</a>
            <a href="/fr/contact/" class="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5">Contacter l’équipe</a>
          </div>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/privacy') {
    return `
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 text-xs text-slate-500 font-medium">
        <span>Dernière mise à jour : 4 décembre 2026</span>
        <span class="font-semibold text-purple-700">CSM App Holdings</span>
      </div>
      <section class="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-2.5 mt-4">
        <h2 class="text-sm sm:text-base font-black text-purple-950">La confidentialité en un coup d’œil</h2>
        <ul class="list-disc list-inside space-y-1 text-xs text-slate-700">
          <li><strong>Mode invité :</strong> Sans compte, vos voyages, poids et listes restent uniquement dans le stockage local de votre navigateur.</li>
          <li><strong>Comptes et partage :</strong> Les comptes inscrits synchronisent voyages, Portefeuille de voyage et listes partagées avec vos compagnons via Google Firebase.</li>
          <li><strong>Aucune vente de données :</strong> GateReady ne vend, ne loue et ne monnaye jamais vos renseignements personnels.</li>
          <li><strong>Courriels transactionnels seulement :</strong> Lorsqu’activés, les rappels de départ sont envoyés depuis alerts@gateready.ca via Resend — jamais de publipostage.</li>
          <li><strong>Vos droits :</strong> Accédez à vos données, rectifiez-les ou demandez-en une copie transférable via csmappholdings@gmail.com (réponse sous 30 jours), ou supprimez votre compte immédiatement dans Paramètres.</li>
        </ul>
      </section>
      <section class="space-y-3 mt-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">1. Aperçu et approche axée sur la vie privée</h2>
        <p class="text-slate-700 leading-relaxed">
          GateReady (<strong>gateready.ca</strong>), exploité par <strong>CSM App Holdings</strong>, est conçu dès la conception dans le respect de la vie privée. Nous croyons que les voyageurs doivent pouvoir préparer leurs bagages sans fournir de renseignements personnels inutiles.
        </p>
        <p class="text-xs font-semibold text-emerald-700">GateReady ne vend, ne loue et ne monnaye jamais vos données personnelles.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">2. Données recueillies et lieu de stockage</h3>
        <p class="text-xs text-slate-600"><strong>Visiteurs invités (sans compte) :</strong> Si vous utilisez GateReady sans créer de compte, tous vos noms de voyage, dates, bagages, poids à vide (tare) et listes de vérification demeurent strictement dans le stockage local (localStorage) de votre navigateur.</p>
        <p class="text-xs text-slate-600"><strong>Titulaires de compte inscrit :</strong> Lorsque vous créez un compte GateReady gratuit, nous recueillons votre adresse courriel et votre nom d’affichage. Vos voyages et listes sont synchronisés via Google Firebase Cloud Firestore avec vérification par courriel sur les comptes à mot de passe.</p>
        <p class="text-xs text-slate-600"><strong>Portefeuille de voyage (renseignements saisis par vous) :</strong> Si vous utilisez le Portefeuille de voyage, les renseignements enregistrés — numéros de fidélité, numéros de voyageur connu (KTN / TSA PreCheck / NEXUS), comptes d’hôtels et de location d’auto, identifiants ou dates d’expiration de passeport et références de réservation (PNR) — sont conservés dans Google Firebase Cloud Firestore et le localStorage lié à votre compte lorsque vous êtes connecté, ou uniquement dans votre navigateur en mode invité.</p>
        <p class="text-xs text-slate-600"><strong>Partage familial et entre compagnons :</strong> Lorsque vous invitez un compagnon par courriel et qu’il accepte l’invitation, nous conservons le lien d’invitation (courriels et identifiants des comptes) ainsi que le dossier partagé du voyage dans Cloud Firestore afin que vous et les compagnons acceptés puissiez consulter et modifier ces voyages partagés.</p>
        <p class="text-xs text-slate-600"><strong>Abonnements payants via Stripe :</strong> Toute facturation d’abonnement est traitée de façon sécuritaire par notre processeur de paiement Stripe. GateReady ne reçoit ni ne conserve jamais votre numéro de carte de crédit.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">3. Stockage local et état de session</h3>
        <p class="text-xs text-slate-600">Nous utilisons le stockage local essentiel pour mémoriser vos articles emballés, le poids à vide de vos valises, vos préférences d’unités (lb/kg, °F/°C), votre thème visuel, votre langue et l’attribution de parrainage.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">4. Fournisseurs de services tiers</h3>
        <ul class="list-disc list-inside space-y-1.5 text-xs text-slate-600">
          <li><strong>Google Firebase :</strong> Authentification des comptes, gestion sécurisée des jetons de session et base de données infonuagique Cloud Firestore (voyages synchronisés, Portefeuille de voyage et partage entre compagnons).</li>
          <li><strong>Stripe :</strong> Traitement des paiements par carte, paiement intégré, facturation des abonnements et calcul des taxes.</li>
          <li><strong>Cloudflare :</strong> Héberge le site Web et les fonctions applicatives GateReady et exécute le service planifié des rappels de départ ; traite les données techniques de requête (adresses IP et métadonnées HTTP) nécessaires pour diffuser le service de façon sécuritaire et fiable.</li>
          <li><strong>Resend :</strong> Achemine les courriels transactionnels de rappel de départ (et les listes de bagages envoyées par courriel à votre demande) ; reçoit votre adresse courriel et les renseignements de départ nécessaires pour rédiger et livrer ces messages.</li>
        </ul>
        <div class="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-xs text-purple-900">
          <strong>Avis concernant la publicité future :</strong> Si de la publicité est introduite ultérieurement, cette politique sera mise à jour avant le déploiement pour détailler les témoins publicitaires, les réseaux partenaires et les options de retrait.
        </div>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">5. Courriels transactionnels et rappels de départ</h3>
        <p class="text-xs text-slate-600 leading-relaxed">Lorsque les rappels de départ par courriel sont activés pour un compte inscrit comportant des voyages datés, GateReady envoie des courriels strictement <strong>transactionnels</strong> depuis <strong>alerts@gateready.ca</strong> via <strong>Resend</strong> aux jalons prévus avant le départ (<strong>14 jours, 7 jours, 3 jours et 24 heures</strong> avant le départ). Nous n’utilisons jamais les rappels de départ pour du marketing ou des infolettres promotionnelles.</p>
        <p class="text-xs text-slate-600 leading-relaxed"><strong>Comment arrêter ces courriels :</strong> Désactivez les rappels par courriel à tout moment dans <strong>Rappels de départ &rarr; Préférences</strong> (l’icône de cloche dans l’en-tête), archivez ou supprimez le voyage, ou supprimez votre compte. Si vous écrivez à <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>, nous utilisons votre courriel pour répondre à votre demande de soutien, de remboursement ou d’accès à vos renseignements.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">6. Vos droits et suppression des données</h3>
        <ul class="list-disc list-inside space-y-1.5 text-xs text-slate-600">
          <li><strong>Accès, rectification et copie transférable :</strong> Demandez l’accès à vos renseignements personnels, leur rectification ou une copie transférable en écrivant à <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline font-bold">csmappholdings@gmail.com</a> depuis votre adresse inscrite. Nous répondons dans un délai de <strong>30 jours</strong>.</li>
          <li><strong>Suppression des voyages :</strong> Supprimez n’importe quel voyage à tout moment dans l’application (« Supprimer le voyage ») pour l’effacer localement et dans Cloud Firestore.</li>
          <li><strong>Suppression du compte :</strong> Supprimez définitivement votre compte et toutes vos données infonuagiques à tout moment via <strong>Paramètres &rarr; Préférences &rarr; « Supprimer le compte et effacer les données infonuagiques »</strong> (effacement immédiat et permanent du profil, des voyages, du Portefeuille de voyage et du dossier d’authentification), ou écrivez à <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>.</li>
        </ul>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">7. Conservation des données</h3>
        <p class="text-xs text-slate-600 leading-relaxed">Nous conservons les renseignements associés à votre compte uniquement tant que votre compte existe ou dans la mesure nécessaire pour fournir le service et répondre à vos demandes. Les données en mode invité demeurent exclusivement dans votre navigateur et ne sont jamais conservées sur nos serveurs. La suppression d’un voyage ou de votre compte efface ces données des systèmes actifs de manière immédiate et définitive.</p>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">8. Localisation</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady ne suit, ne recueille et ne conserve jamais la position géographique de votre appareil.</p>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">9. Traitement transfrontalier</h3>
        <p class="text-xs text-slate-600 leading-relaxed">Nos fournisseurs désignés (Google Firebase, Stripe, Cloudflare et Resend) traitent et conservent les renseignements personnels au Canada et/ou aux États-Unis (ainsi que sur leur infrastructure réseau mondiale requise pour acheminer les requêtes). Lorsque des renseignements personnels sont traités à l’extérieur de votre province, territoire ou pays de résidence, ils peuvent être assujettis aux lois de ce territoire, y compris aux demandes d’accès légitimes des tribunaux ou autorités qui s’y trouvent.</p>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">10. Protection des enfants</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady ne s’adresse pas aux enfants de moins de 13 ans. Au Québec, tout utilisateur âgé de moins de 14 ans doit obtenir le consentement d’un parent ou d’un titulaire de l’autorité parentale avant de fournir des renseignements personnels ou de créer un compte. Si nous apprenons que des renseignements d’un enfant ont été recueillis sans le consentement requis, nous les supprimerons rapidement sur demande à <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">11. Responsable de la vie privée et contact</h3>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
          <div class="font-bold text-slate-900">Responsable de la protection des renseignements personnels — la personne responsable des renseignements personnels chez CSM App Holdings</div>
          <div>Exploitant : CSM App Holdings</div>
          <div class="font-mono">Courriel vie privée et soutien : <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline font-bold">csmappholdings@gmail.com</a></div>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/terms') {
    return `
      <div class="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500 font-medium">
        <span>Dernière mise à jour : 7 décembre 2026</span>
        <span class="font-semibold text-purple-700">CSM App Holdings</span>
      </div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">1. Acceptation des conditions</h2>
        <p class="text-slate-700 leading-relaxed">
          Les présentes conditions d’utilisation (&laquo; Conditions &raquo;) régissent votre accès à <strong>GateReady</strong> (accessible sur <strong>gateready.ca</strong>), exploité par <strong>CSM App Holdings</strong>. En accédant à GateReady ou en l’utilisant, vous acceptez d’être lié par ces Conditions. Si vous êtes en désaccord avec une partie de ces Conditions, vous devez cesser d’utiliser le service.
        </p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">2. Estimations de planification et autorité des transporteurs</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady est fourni strictement à titre d’outil personnel autonome de préparation des bagages, de modélisation du poids et de planification avant le départ. Les frais de bagages, dimensions des gabarits en cabine, plafonds de poids, déductions de poids à vide (tare), avis de validité de passeport et vérifications TSA (É.-U.) / ACSTA (Canada) sont des estimations tirées de tableaux tarifaires publiés et de guides publics de sûreté. Notre répertoire comprend <strong>${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes couvrant ${ACTIVE_AIRLINE_COUNT} transporteurs actifs ainsi que ${ARCHIVED_AIRLINE_COUNT} guide historique archivé (Spirit Airlines, qui a cessé ses vols le 2 mai 2026)</strong>, conservé à titre de référence uniquement. Les compagnies modifient fréquemment leurs franchises, frais tarifaires et règles de partage de code sans préavis, et les agents de sûreté aéroportuaire (TSA, ACSTA et autorités internationales) détiennent l’autorité exclusive au contrôle. GateReady ne garantit ni le montant final des frais, ni l’acceptation à l’enregistrement, ni le passage au contrôle de sûreté ; vous demeurez seul responsable de vérifier les règles en vigueur avant le départ.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">3. Forfaits, abonnements, essai gratuit de 7 jours et remboursements</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady propose : Free (0 $ CA ; 1 voyageur, 1 voyage actif, max 2 bagages, jauges intelligentes, vérificateur 3-1-1, guides Argent comptant ou carte 63 pays, aperçu Infos cabine Boeing 737, aperçus QR/PDF filigranés) ; Silver (1,99 $ CA/mois ou 19,99 $ CA/an ; 1 voyageur, 2 voyages actifs, bagages illimités, tare, rééquilibrage sur suggestion, repaquetage retour, modèles d’emballage, 10 familles d’appareils, exports QR/PDF sans filigrane) ; Gold (3,99 $ CA/mois ou 29,99 $ CA/an ; 2 voyageurs, voyages illimités, synchro compagnon) ; Platinum (4,99 $ CA/mois ou 39,99 $ CA/an ; voyageurs illimités, partage familial multi-appareils). ${TRIAL_TERMS_EXACT_FR} Comme aucune carte de paiement n’est recueillie pour démarrer un compte gratuit ou un essai, vous ne serez jamais facturé automatiquement à la fin de l’essai ; tous les voyages, bagages et listes demeurent sauvegardés. Tous les abonnements payants sont facturés en dollars canadiens ($ CA / CAD) et traités de façon sécuritaire par <strong>Stripe</strong>, se renouvellent automatiquement selon l’intervalle choisi jusqu’à leur annulation (menu Compte &rarr; Gérer l’abonnement (portail de facturation Stripe), votre reçu courriel Stripe ou via <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>), et sont couverts par une garantie de remboursement de 14 jours (écrivez à <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a> pour un remboursement à 100 % en 3 à 5 jours ouvrables ; voir notre <a href="/fr/refunds/" class="text-purple-600 underline">Politique de remboursement</a>).</p>
        <p class="text-xs text-slate-600 leading-relaxed"><strong>Suspension et résiliation du compte :</strong> CSM App Holdings peut suspendre ou résilier un compte qui enfreint les présentes Conditions ou fait un usage abusif du service (tel que l’extraction automatisée, la fraude ou le contournement des mesures de sécurité ou limites de forfait). Votre droit de supprimer votre propre compte à tout moment demeure inchangé conformément à la section 4 et à notre Politique de confidentialité.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">4. Stockage local invité vs synchronisation infonuagique</h3>
        <p class="text-xs text-slate-600 leading-relaxed">Lorsque vous utilisez GateReady sans vous connecter, vos voyages, bagages, poids et listes demeurent exclusivement dans le stockage <code>localStorage</code> de votre navigateur et ne sont pas sauvegardés dans le nuage. Vider le stockage du navigateur, utiliser la navigation privée ou changer d’appareil effacera les données invitées ; CSM App Holdings n’est pas responsable de leur perte. Les comptes inscrits activent la synchronisation infonuagique personnelle via Google Firebase Cloud Firestore avec suppression instantanée dans Paramètres &rarr; Préférences &rarr; Supprimer le compte et effacer les données infonuagiques (voir <a href="/fr/privacy/" class="text-purple-600 underline">Politique de confidentialité</a>).</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">5. Étiquettes de récupération QR et limites fonctionnelles</h3>
        <p class="text-xs text-slate-600 leading-relaxed">Les étiquettes de récupération QR imprimables encodent vos coordonnées en omettant votre adresse civique résidentielle (aperçu avec filigrane sur Free ; versions haute résolution sans filigrane sur Silver, Gold et Platinum). Vous demeurez seul responsable des coordonnées imprimées. GateReady et CSM App Holdings ne fournissent aucune géolocalisation matérielle de valise, assurance bagages ni garantie de récupération des objets perdus.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">6. Modalités du programme de parrainage</h3>
        <p class="text-xs text-slate-600 leading-relaxed">Lorsque vous invitez un proche avec votre lien de parrainage unique, votre proche reçoit 1 mois gratuit du forfait Platinum (valeur de 4,99 $ CA) dès la vérification de son compte, et vous recevez 1 mois gratuit de Platinum crédité automatiquement, sans aucun achat ni saisie de carte de paiement. Nous nous réservons le droit d’annuler ou de révoquer les crédits obtenus via comptes en double, robots automatisés ou auto-parrainages.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">7. Utilisation acceptable et propriété intellectuelle</h3>
        <p class="text-xs text-slate-600 leading-relaxed">L’ensemble des logiciels, interfaces, marques et répertoires GateReady demeurent la propriété de CSM App Holdings. Il est interdit d’extraire ou d’aspirer automatiquement nos jeux de données au-delà de l’indexation normale, de contourner les limites de forfait ou protections d’authentification, de copier ou redistribuer le code applicatif ou les visuels, ou d’utiliser le service à des fins illégales ou frauduleuses.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">8. Exonération de garantie et limitation de responsabilité</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady est fourni &laquo; tel quel &raquo; et &laquo; selon disponibilité &raquo;, sans garantie expresse ou implicite. Dans toute la mesure permise par la loi applicable, CSM App Holdings ne saurait être tenu responsable de dommages directs, indirects, accessoires, spéciaux, consécutifs ou punitifs — incluant les frais de bagages aériens, suppléments pour excédent de poids ou de format, refus d’embarquement, bagages perdus ou endommagés, articles confisqués au contrôle de sûreté, correspondances manquées ou perte de données locales du navigateur.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">9. Droit applicable</h3>
        <p class="text-xs text-slate-600 leading-relaxed">Les présentes Conditions ainsi que tout litige découlant de GateReady ou des présentes Conditions sont régis par les lois de la province de l’Ontario et les lois fédérales du Canada qui s’y appliquent, sans égard aux principes de conflits de lois. Tout litige relève de la compétence des tribunaux de la province de l’Ontario, au Canada.</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">10. Modifications des conditions et contact</h3>
        <p class="text-xs text-slate-600 leading-relaxed">Nous pouvons mettre à jour ces Conditions périodiquement en révisant la date de &laquo; Dernière mise à jour &raquo; ci-dessus ; la poursuite de l’utilisation après publication vaut acceptation. Questions ? Écrivez à CSM App Holdings à notre unique adresse officielle : <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>.</p>
      </section>
    `;
  }

  if (normalizedPath === '/contact') {
    return `
      <div class="text-xs text-slate-500 font-medium">Dernière mise à jour : 4 décembre 2026</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Contacter le soutien GateReady</h2>
        <p class="text-slate-700 leading-relaxed">Nous sommes là pour vous aider avec vos listes de voyage, vos calculs de bagages aériens et la gestion de votre compte.</p>
      </section>
      <section class="p-6 rounded-3xl bg-purple-50 border border-purple-200 space-y-3 mt-4">
        <div class="text-xs font-bold text-purple-700 uppercase">Seul courriel officiel de soutien</div>
        <a href="mailto:csmappholdings@gmail.com" class="text-base font-bold text-purple-700 underline block">csmappholdings@gmail.com</a>
        <div class="text-xs text-slate-600">Délai de réponse prévu : nous répondons habituellement dans un délai de quelques jours ouvrables. (Nous n’offrons pas de soutien 24/7).</div>
      </section>
      <section class="space-y-2 pt-6 border-t border-slate-200 text-xs text-slate-600">
        <h3 class="font-bold text-slate-900 text-sm">Renseignements sur l’entreprise :</h3>
        <div><strong>Entreprise exploitante :</strong> CSM App Holdings · gateready.ca</div>
        <div><strong>Courriel de soutien :</strong> csmappholdings@gmail.com</div>
        <div><strong>Responsable de la vie privée :</strong> Responsable de la protection des renseignements personnels — la personne responsable des renseignements personnels chez CSM App Holdings (<a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline font-semibold">csmappholdings@gmail.com</a>)</div>
      </section>
    `;
  }

  if (normalizedPath === '/faq') {
    const formatFaqAnswerHtmlFr = (raw: string): string =>
      raw
        .replace(
          /csmappholdings@gmail\.com/g,
          '<a href="mailto:csmappholdings@gmail.com" class="font-bold underline text-purple-600">csmappholdings@gmail.com</a>'
        )
        .replace(
          /Politique de confidentialité \(\/fr\/privacy\/?\)/g,
          '<a href="/fr/privacy/" class="font-bold underline text-purple-600">Politique de confidentialité</a>'
        )
        .replace(
          /(\/fr\/(?:airlines\/[a-z0-9-]+|personal-item-checker|baggage-fee-calculator|carry-on-checker|tsa-liquids-checker|tare-weight|outfit-calculator|packing-list-7-day)\/)/g,
          '<a href="$1" class="font-bold underline text-purple-600">$1</a>'
        );
    const faqCards = MAIN_FAQS_FR.map(
      (item) => `
      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <h3 class="font-bold text-slate-900">${item.question}</h3>
        <p class="text-xs text-slate-600 mt-1 leading-relaxed">${formatFaqAnswerHtmlFr(item.answer)}</p>
      </div>
    `
    ).join('');
    const popularCards = POPULAR_BAGGAGE_FAQS_FR.map(
      (item) => `
      <div${item.id ? ` id="${item.id}"` : ''} class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <h3 class="font-bold text-slate-900">${item.question}</h3>
        <p class="text-xs text-slate-600 mt-1 leading-relaxed">${formatFaqAnswerHtmlFr(item.answer)}</p>
      </div>
    `
    ).join('');
    return `
      <div class="text-xs text-slate-500 font-medium">Dernière mise à jour : 9 décembre 2026</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Foire aux questions</h2>
        <div class="space-y-4 pt-3">
          ${faqCards}
        </div>
      </section>
      <section class="space-y-3 mt-8 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Questions sur les bagages les plus posées</h2>
        <p class="text-xs text-slate-600">Réponses directes pour les comparaisons d’articles personnels, gabarits de cabine, limites de poids et règles de frais les plus recherchées.</p>
        <div class="space-y-4 pt-2">
          ${popularCards}
        </div>
      </section>
      <section class="mt-6 p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs text-slate-700">
        <strong class="text-slate-900">Vous comparez les applications de bagages ?</strong> Consultez notre <a href="/fr/packing-list-apps-compared/" class="font-bold text-purple-700 underline">comparatif GateReady, PackPoint, Packr et Packing Pro →</a>
      </section>
    `;
  }

  if (normalizedPath === '/pricing') {
    return `
      <section class="space-y-6">
        <div class="space-y-3 text-center max-w-3xl mx-auto">
          <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Des forfaits transparents pour chaque voyageur</h2>
          <p class="text-slate-700 leading-relaxed">${TRIAL_TERMS_EXACT_FR}</p>
          <div class="pt-1 space-y-1">
            <a href="/fr/?action=new_trip" class="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-purple-600 text-white font-black text-xs">${TRIAL_CTA_LABEL_FR}</a>
            <div class="text-xs font-semibold text-slate-600">${TRIAL_DROP_NOTE_FR}</div>
          </div>
        </div>
        <div class="text-center">
          <span class="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold">Tous les forfaits payants sont facturés en dollars canadiens ($ CA / CAD) via Stripe — dès 1,99 $ CA/mois ou 19,99 $ CA/an.</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <h3 class="font-bold text-slate-900">Free (${PLAN_DEFINITIONS_FR.FREE.formattedMonthly})</h3>
              <p class="text-[11px] font-semibold text-slate-500">${PLAN_DEFINITIONS_FR.FREE.tagline} ${TRIAL_DROP_NOTE_FR}</p>
              <p class="text-xs text-slate-600 mt-1">${PLAN_DEFINITIONS_FR.FREE.features.join(', ')}.</p>
            </div>
            <a href="/fr/" class="block text-center py-2 rounded-xl border border-slate-300 text-slate-900 font-bold text-xs">${TRIAL_CTA_LABEL_FR}</a>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <h3 class="font-bold text-purple-900">Silver (${PLAN_DEFINITIONS_FR.SILVER.formattedMonthly}/mois · ${PLAN_DEFINITIONS_FR.SILVER.formattedYearly}/an)</h3>
              <p class="text-[11px] font-semibold text-purple-700">${PLAN_DEFINITIONS_FR.SILVER.tagline}</p>
              <p class="text-xs text-slate-600 mt-1">${PLAN_DEFINITIONS_FR.SILVER.features.join(', ')}.</p>
            </div>
            <div class="space-y-1.5 pt-2">
              <a href="/fr/pricing/" class="block text-center py-2 rounded-xl bg-purple-600 text-white font-bold text-xs">Choisir Silver mensuel (${PLAN_DEFINITIONS_FR.SILVER.formattedMonthly}/mois)</a>
              <a href="/fr/pricing/" class="block text-center py-1.5 rounded-xl border border-purple-300 text-purple-800 font-semibold text-[11px]">Ou forfait annuel (${PLAN_DEFINITIONS_FR.SILVER.formattedYearly}/an)</a>
              <div class="text-[10px] text-center text-slate-500">Garantie de remboursement de 14 jours via Stripe.</div>
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-amber-50 border-2 border-amber-500 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <div class="text-[10px] font-black uppercase tracking-wider text-amber-700">LE PLUS POPULAIRE</div>
              <h3 class="font-bold text-slate-900 mt-0.5">Gold (${PLAN_DEFINITIONS_FR.GOLD.formattedMonthly}/mois · ${PLAN_DEFINITIONS_FR.GOLD.formattedYearly}/an)</h3>
              <p class="text-[11px] font-semibold text-amber-900">Préparez vos valises à deux sans doublons — 2 voyageurs synchronisés en direct et voyages illimités.</p>
              <p class="text-[11px] text-amber-800">${PLAN_DEFINITIONS_FR.GOLD.tagline}</p>
              <p class="text-xs text-slate-600 mt-1">${PLAN_DEFINITIONS_FR.GOLD.features.join(', ')}.</p>
            </div>
            <div class="space-y-1.5 pt-2">
              <a href="/fr/pricing/" class="block text-center py-2 rounded-xl bg-amber-500 text-white font-black text-xs">Choisir Gold mensuel (${PLAN_DEFINITIONS_FR.GOLD.formattedMonthly}/mois)</a>
              <a href="/fr/pricing/" class="block text-center py-1.5 rounded-xl border border-amber-300 text-amber-900 font-semibold text-[11px]">Ou forfait annuel (${PLAN_DEFINITIONS_FR.GOLD.formattedYearly}/an)</a>
              <div class="text-[10px] text-center text-slate-500">Garantie de remboursement de 14 jours via Stripe.</div>
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <h3 class="font-bold text-indigo-900">Platinum (${PLAN_DEFINITIONS_FR.PLATINUM.formattedMonthly}/mois · ${PLAN_DEFINITIONS_FR.PLATINUM.formattedYearly}/an)</h3>
              <p class="text-[11px] font-semibold text-indigo-800">Partage familial complet — voyageurs illimités et tous les membres de la famille sur chaque appareil.</p>
              <p class="text-[11px] text-indigo-700">${PLAN_DEFINITIONS_FR.PLATINUM.tagline}</p>
              <p class="text-xs text-slate-600 mt-1">${PLAN_DEFINITIONS_FR.PLATINUM.features.join(', ')}.</p>
            </div>
            <div class="space-y-1.5 pt-2">
              <a href="/fr/pricing/" class="block text-center py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs">Choisir Platinum mensuel (${PLAN_DEFINITIONS_FR.PLATINUM.formattedMonthly}/mois)</a>
              <a href="/fr/pricing/" class="block text-center py-1.5 rounded-xl border border-indigo-300 text-indigo-800 font-semibold text-[11px]">Ou forfait annuel (${PLAN_DEFINITIONS_FR.PLATINUM.formattedYearly}/an)</a>
              <div class="text-[10px] text-center text-slate-500">Garantie de remboursement de 14 jours via Stripe.</div>
            </div>
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
          <div class="font-black uppercase tracking-wider text-[11px] text-emerald-700">Vous ne voyagez qu’une fois par an ? Le calcul est simple</div>
          <div class="font-bold text-sm text-slate-900">${FEE_MATH_STATEMENT_FR}</div>
          <div>${FEE_MATH_YEARLY_FRAME_FR}</div>
        </div>
        <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 class="text-base font-black text-slate-900">Faits sur l’essai, les remboursements et l’annulation</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700">
            <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900">Que se passe-t-il au 7e jour ?</div>
              <p><strong>${TRIAL_DROP_NOTE_FR}</strong> Aucune carte n’est demandée à l’inscription et toutes vos listes restent sauvegardées.</p>
            </div>
            <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900">Comment fonctionne le remboursement sous 14 jours ?</div>
              <p>Écrivez à csmappholdings@gmail.com avec votre courriel ou reçu Stripe dans les 14 jours pour un remboursement complet en 3 à 5 jours ouvrables.</p>
            </div>
            <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900">Comment annuler ?</div>
              <p>Annulez en tout temps depuis votre menu Compte &rarr; Gérer l’abonnement (portail de facturation Stripe), votre reçu Stripe ou en écrivant à csmappholdings@gmail.com.</p>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/how-it-works') {
    return `
      <section class="space-y-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Comment GateReady fonctionne en 5 étapes</h2>
        <div class="space-y-3 pt-2">
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">1. Créez votre voyage et vos dates</h3>
            <p class="text-xs text-slate-600 mt-1">Indiquez votre destination, votre compte à rebours avant le départ et vos dates pour activer votre espace de préparation personnalisé.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">2. Choisissez votre mode de transport et votre compagnie</h3>
            <p class="text-xs text-slate-600 mt-1">Sélectionnez parmi ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée) et familles tarifaires pour charger les gabarits de cabine et plafonds de poids publiés.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">3. Ajoutez vos bagages et réglez le poids à vide (tare)</h3>
            <p class="text-xs text-slate-600 mt-1">Déduisez le poids à vide de la valise (5,5–7,0 lb en cabine, 8,5–10,5 lb en soute ou 1,5–3,0 lb pour un article personnel) pour rester sous la franchise aérienne.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">4. Jauges de poids et vérification règle 3-1-1 TSA / ACSTA</h3>
            <p class="text-xs text-slate-600 mt-1">Surveillez vos jauges de poids et vérifiez les liquides en cabine selon votre pays de départ (TSA É.-U. ≤ 3,4 oz liq. / 100 mL dans 1 sac refermable de 1 pinte ; ACSTA Canada ≤ 100 mL / 100 g dans 1 sac refermable de 1 L) — aide à la planification seulement.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">5. Vérifiez l’indice de préparation, rééquilibrez et imprimez</h3>
            <p class="text-xs text-slate-600 mt-1">Consultez votre indice de préparation (0–100 %), rééquilibrez vos bagages surchargés en 1 clic (sur suggestion) et créez vos étiquettes de récupération QR.</p>
          </div>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/demo') {
    return `
      <section class="space-y-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Visite interactive du produit</h2>
        <p class="text-slate-700 leading-relaxed">Explorez GateReady sans compte ni abonnement : Tableau de bord, jauges de poids avec déduction du poids à vide (tare) (1,5–3,0 lb article personnel, 5,5–7,0 lb cabine, 8,5–10,5 lb enregistré), liste de vérification règle 3-1-1 de la TSA / ACSTA, étiquettes de récupération QR et suivi de l’indice de préparation.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Tout votre voyage dans un seul tableau de bord.</h3>
            <p class="text-xs text-slate-600 mt-1">Cartes de voyage actives, compte à rebours avant le départ, jauges de conformité de poids, Bibliothèque de bagages et Portefeuille de voyage.</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Connaissez le poids de vos valises avant de partir.</h3>
            <p class="text-xs text-slate-600 mt-1">Jauges Sécuritaire, Attention et Surpoids calibrées sur ${ACTIVE_AIRLINE_COUNT} barèmes aériens actifs (+${ARCHIVED_AIRLINE_COUNT} archivé) avec déduction du poids à vide (tare).</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Préparez vos valises avec confiance.</h3>
            <p class="text-xs text-slate-600 mt-1">Listes de vérification des bagages par catégorie avec contrôle des liquides en cabine selon la règle 3-1-1 (≤ 3,4 oz / 100 mL).</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">Aidez vos bagages égarés à revenir plus vite.</h3>
            <p class="text-xs text-slate-600 mt-1">Étiquettes de récupération QR respectueuses de la vie privée sans adresse domiciliaire (aperçu sur Free ; complet sur Silver+).</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-3 pt-4">
          <a href="/fr/" class="h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">Démarrer mon voyage gratuit</a>
          <a href="/fr/pricing/" class="h-10 px-5 rounded-xl border border-slate-300 text-slate-800 font-bold text-xs inline-flex items-center">Voir les tarifs et forfaits</a>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/cookies') {
    return `
      <div class="text-xs text-slate-500 font-medium">Dernière mise à jour : 4 décembre 2026</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Politique sur les témoins et le stockage</h2>
        <p class="text-slate-700 leading-relaxed">GateReady (gateready.ca), exploité par CSM App Holdings, utilise le stockage local du navigateur pour enregistrer vos voyages (gateready_trips_data_v2), votre langue (gateready_lang) et vos préférences d’unités (lb/kg, °C/°F). Les sessions d’authentification utilisent les jetons essentiels de Firebase et les paiements utilisent le stockage sécurisé et les témoins essentiels anti-fraude de Stripe. GateReady ne déploie aucun témoin analytique ni aucun témoin publicitaire aujourd’hui (aucun suivi comportemental ni témoin de mesure n’est actif sans votre consentement). Si des témoins analytiques ou publicitaires étaient un jour introduits, nous mettrions à jour cette politique et mettrions en place un mécanisme de consentement explicite avant qu’un tel témoin ne soit déposé.</p>
        <p class="text-xs text-slate-600">Des questions ? Écrivez à <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>.</p>
      </section>
    `;
  }

  if (normalizedPath === '/refunds') {
    return `
      <div class="text-xs text-slate-500 font-medium">Dernière mise à jour : 7 décembre 2026</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Politique de remboursement et garantie de 14 jours</h2>
        <p class="text-slate-700 leading-relaxed">Tous les forfaits payants GateReady (Silver, Gold, Platinum) bénéficient d’une garantie de remboursement intégral de 14 jours. Si vous n’êtes pas satisfait, écrivez à <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a> avec votre courriel ou référence de reçu Stripe pour un remboursement complet via Stripe en 3 à 5 jours ouvrables.</p>
        <p class="text-xs text-slate-600">Annulez les renouvellements en tout temps depuis votre menu Compte &rarr; Gérer l’abonnement (portail de facturation Stripe), votre reçu courriel Stripe ou en écrivant à csmappholdings@gmail.com. ${TRIAL_TERMS_EXACT_FR}</p>
      </section>
    `;
  }

  if (normalizedPath === '/changelog') {
    return `
      <section class="space-y-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Journal des modifications GateReady</h2>
        <div class="space-y-4 pt-2">
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-600">
            <div class="font-bold text-purple-900 text-sm">18 décembre 2026 — Correctifs de suivi et expansion à 76 compagnies aériennes (56 → 76)</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Ajout de 20 compagnies internationales (75 actives + 1 archivée) :</strong> Guides trilingues EN/FR/ZH, barèmes et 60 nouveaux calculateurs dédiés pour AirAsia, Thai Airways, Malaysia Airlines, EgyptAir, Royal Air Maroc, Saudia, Air New Zealand, Virgin Australia, Cebu Pacific, Norwegian, Brussels Airlines, Aegean Airlines, Pegasus Airlines, flydubai, Air Arabia, Gulf Air, ZIPAIR Tokyo, Jetstar Airways, Vueling et Condor (178 URL par langue / 534 au total ; 53 gabarits sous le siège vérifiés et 23 non publiés). <em>Scoot</em> et <em>Oman Air</em> ont été écartés de ce lot faute de grille tarifaire officielle uniforme sans estimation.</li>
              <li><strong>Verdicts cabine incluse, « Enregistrer » connecté et changement de langue :</strong> Affiche la carte « Inclus dans ce tarif » dès qu’un bagage cabine est inclus (dont Air Transat Éco Standard avec 40 $ CAD en soute / +100 $ CAD excédent en note secondaire ; Flair Bundle, Flair Bare 39 $/49 $ CAD et Porter inchangés), maintient « Enregistrer dans un voyage » après connexion même si l’invite invité a été fermée, conserve les sélections du calculateur entre EN/FR/中文 et expose « Supprimer le compte et les données » dans le menu avatar et le tableau de bord.</li>
              <li><strong>Barèmes Transatlantiques Porter et /llms.txt :</strong> Consigne officielle des frais Porter Transatlantique (<code>PorterClassic Basic</code> : 85 $ CAD 1er / 100 $ CAD 2e ; <code>PorterClassic Standard</code> : Inclus 0 $ 1er / 100 $ CAD 2e ; source : <a href="https://www.flyporter.com/en-ca/travel-information/baggage" class="underline font-semibold" rel="noopener noreferrer">flyporter.com</a>) et mise à jour de <code>/llms.txt</code> pour <code>/zh/</code> et les 76 compagnies.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">17 décembre 2026 — Consolidation _redirects Cloudflare (aucun changement visible)</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Règles statiques en premier et garde de build :</strong> Placement des 119 redirections statiques exactes avant les 3 règles génériques (<code>*</code>) (réduisant le décompte dynamique Cloudflare de 120 à 3 sans modifier aucune redirection ni aucun code 301) et ajout d’un contrôle local échouant au-delà de 90 règles dynamiques.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-500">
            <div class="font-bold text-purple-900 text-sm">15 décembre 2026 — Lancement du chinois simplifié /zh/ (zh-Hans) sur tout le site</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Miroir complet de 138 pages sous /zh/… :</strong> Déploiement intégral du chinois simplifié sur les 138 itinéraires publics (accueil, outils, pages d’aide, répertoire, calculateur global et 56 fiches + 56 calculateurs aériens) avec balises <code>hreflang="zh-Hans"</code> et <code>/sitemap-zh.xml</code>.</li>
              <li><strong>Sélecteur EN / FR / 中文 et application trilingue :</strong> Traduction complète de l’application, des listes, des modales et des courriels de départ/vérification en chinois simplifié, avec unités métriques <code>kg</code> et <code>cm</code> par défaut sur <code>/zh/</code> sans écraser les préférences enregistrées et tarification Stripe conservée en dollars canadiens ($ CA / CAD).</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-400">
            <div class="font-bold text-purple-900 text-sm">15 décembre 2026 (Suivi) — Mention « Inclus dans ce tarif », déclenchement des CTA, paramètre ?airline= et UK ETA</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Mention « Inclus dans ce tarif » et CTA après action :</strong> Affiche un badge positif sans frais inventés lorsque cabine et 1er bagage enregistré sont à 0 $ CA, attend une interaction avant de proposer l’essai aux visiteurs (l’affichage permanent d’« Enregistrer dans un voyage » pour les comptes connectés même après fermeture de l’invite invité ayant été rétabli le 18 décembre) et préremplit compagnie, tarif, liaison et bagages via <code>/?action=new_trip</code>.</li>
              <li><strong>Paramètre ?airline= et ergonomie 540 px :</strong> Résout <code>?airline=&lt;slug&gt;</code> sur <a href="/fr/baggage-fee-calculator/" class="underline font-semibold">/fr/baggage-fee-calculator/</a>, <a href="/fr/personal-item-checker/" class="underline font-semibold">/fr/personal-item-checker/</a> et <a href="/fr/outfit-calculator/" class="underline font-semibold">/fr/outfit-calculator/</a>, raccourcit les libellés de liaison sans troncature, ajoute un bouton accessible « + Ajouter un article » dans la barre d’outils et corrige l’espacement des compteurs d’articles.</li>
              <li><strong>UK ETA et jauges de poids logicielles :</strong> Ajout de <strong>UK ETA</strong> aux côtés d’ESTA, AVE et ETIAS dans <a href="/fr/entry-requirements/" class="underline font-semibold">/fr/entry-requirements/</a> et la liste des documents de voyage, et précision des jauges de poids logicielles.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">14 décembre 2026 (Optimisation) — Barèmes financiers en jeu, invitations liées aux résultats et synchro compagnon Gold</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Frais en jeu tirés des barèmes audités (zéro chiffre inventé) :</strong> Affichage en direct des frais exacts selon la compagnie, la famille tarifaire et la région sur <a href="/fr/personal-item-checker/" class="underline font-semibold">/fr/personal-item-checker/</a>, <a href="/fr/outfit-calculator/" class="underline font-semibold">/fr/outfit-calculator/</a>, <a href="/fr/baggage-fee-calculator/" class="underline font-semibold">/fr/baggage-fee-calculator/</a> et les 112 calculateurs par compagnie (aucune ligne tarifaire affichée lorsqu’aucun gabarit ou frais applicable n’existe).</li>
              <li><strong>Appels à l’action liés au résultat et masquables :</strong> Actions contextuelles affichées uniquement après calcul (« Enregistrer dans un voyage » lorsque connecté, ou essai Platinum de 7 jours), masquables d’un clic pour la session sans bloquer la réponse directe.</li>
              <li><strong>Synchro compagnon Gold et partage familial Platinum :</strong> Mise en avant claire de la synchro 2 voyageurs sur Gold (${PLAN_DEFINITIONS_FR.GOLD.formattedMonthly}/mois) et du partage familial illimité sur Platinum (${PLAN_DEFINITIONS_FR.PLATINUM.formattedMonthly}/mois), tout en conservant les liens en lecture seule gratuits et révocables sur chaque forfait.</li>
              <li><strong>Planificateur sur écran étroit et état post-rééquilibrage :</strong> En-tête empilé proprement sous 768 px, colonnes Jour / Haut / Bas / Couche entièrement visibles à 540 px et 390 px, masquage du bouton flottant « Ajouter un article » lorsque le planificateur est ouvert, et message unique cohérent une fois tous les bagages dans les limites.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-300">
            <div class="font-bold text-purple-900 text-sm">14 décembre 2026 — Répartition 2 bagages, marge « Tout le reste », liste 7 jours 22,9 L, cloche d’alertes et rééquilibrage double contrainte</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Mode deux bagages réel et alertes de capacité :</strong> Le mode « Cabine + soute » affiche deux cartes distinctes (Cabine 35 L / 38 L et Soute 65 L / 85 L) avec litres restants sur <a href="/fr/outfit-calculator/" class="underline font-semibold">/fr/outfit-calculator/</a> et l’espace voyage, supprime l’option fantôme 3-2-1, sauvegarde les choix au changement EN/FR et ajoute « Tout le reste » (0 / +5 / +10 L) avec avis dès 90 % et au-delà de 100 %.</li>
              <li><strong>Parité 7 jours (22,9 L), démo YYZ &rarr; LHR et cloche d’alertes :</strong> Alignement de <a href="/fr/packing-list-7-day/" class="underline font-semibold">/fr/packing-list-7-day/</a> (30,4 L garde-robe &minus; 7,5 L portés = 22,9 L rangés ; +2,0 L trousse = 24,9 L), quantités &le;3 sur la démo avec appareil photo en cabine sans doublons au rechargement, et cloche bilingue dédupliquée avec compte à rebours de départ.</li>
              <li><strong>Rééquilibrage double contrainte (poids + volume) :</strong> Solveur combinatoire minimal résolvant simultanément les dépassements de poids et de litres dans le respect des capacités cibles, liquides &gt;100 mL et essentiels, ou motif clair lorsque aucun déplacement sûr n’existe.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">13 décembre 2026 — Modèle de volume (L), rotation 3e couche, démo YYZ &rarr; LHR, partage et finition Flair</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Volume estimé en litres (L) et rééquilibrage conscient de l’espace :</strong> Estimations de volume sur bagages rigides/souples, articles, Mes articles et déduction portée au départ sur la liste capsule 7 jours (30,9 L au total &minus; 7,5 L portés = 23,4 L dans la valise), avec vérification de l’espace disponible lors du rééquilibrage.</li>
              <li><strong>Parité de la 3e couche et voyage démo YYZ &rarr; LHR :</strong> Rotation complète des couches (60 combinaisons en 5-4-3-2-1, comptes et poids identiques à <a href="/fr/outfit-calculator/" class="underline font-semibold">/fr/outfit-calculator/</a> à 2, 4, 5 et 7 nuits) et nouveau voyage démo à 3 bagages Toronto YYZ &rarr; Londres LHR avec tare cabine réaliste de 7,0 lb.</li>
              <li><strong>Liens de partage, rappels de départ et guide Flair Airlines :</strong> Résolution du conflit de création sur les liens de partage en lecture seule et messages d’erreur simplifiés, séparation nette des alertes actives (« Rappel 14 j ») et passées dans la cloche, et harmonisation des dates, parenthèses et notes USD sur Flair Airlines.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">12 décembre 2026 — Échelle de tenues, calculateur public, bibliothèque d’articles, partage révocable et rappels</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Échelle progressive de tenues et rotation par jour :</strong> Ajout des paliers <code>3-2-1</code> (&le;3 nuits), <code>3-3-3</code> (4–5 nuits) et <code>5-4-3-2-1</code> (6+ nuits), réduction avec accès à la lessive et rotation par jour reliée aux balances de bagages.</li>
              <li><strong>Calculateur public de tenues (<a href="/fr/outfit-calculator/" class="underline font-semibold">/fr/outfit-calculator/</a>) :</strong> Nouvelle page bilingue calculant hauts, bas, couches et poids selon le nombre de nuits, la lessive et le type de séjour.</li>
              <li><strong>Bibliothèque « Mes articles » et liens de partage révocables :</strong> Enregistrement manuel d’articles personnalisés avec poids exact réutilisables sur tous les voyages, et partage de liste en lecture seule révocable (sans aucune donnée personnelle ni Portefeuille) sur tous les forfaits.</li>
              <li><strong>Rappels de départ et fenêtres passées (EN + FR) :</strong> L’en-tête de la cloche compte les alertes courriel planifiées et marque les envois dépassés comme « Fenêtre passée ».</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">10 décembre 2026 (Suivi) — Liens FAQ directs, poids Air Transat, unités cm et liens guides sur 112 calculateurs</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Liens Sun Country sans redirection et cohérence poids Air Transat :</strong> Liens FAQ et guides populaires dirigés directement vers <code>/fr/airlines/sun-country-airlines-baggage/</code> (zéro redirection 301) et alignement d’Air Transat sous aucune limite numérique stricte en cabine dans le vérificateur, la FAQ et l’analyseur de poids (article personnel inchangé à 17 &times; 12 &times; 5 po / 43 &times; 31 &times; 13 cm).</li>
              <li><strong>Unités cm et liens prioritaires sur les calculateurs :</strong> Ajout des dimensions en <code>cm</code> aux côtés des pouces et ajout de liens directs vers les guides Flair Airlines, Air Transat, WestJet et Sun Country sur les 112 pages calculateur (EN + FR).</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">10 décembre 2026 — Polissage mobile, impression, comptes à rebours, Stripe CAD et FAQ</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Ergonomie mobile et impression + compte à rebours unifié :</strong> Sélecteur de date en portail sans troncature, retour à la ligne sans coupure des badges, onglets et vignettes à 390 px / 540 px, tableaux d’impression adaptés à la largeur et liste porte d’embarquement traduite sur <code>/fr/</code>.</li>
              <li><strong>Contexte tarifaire, pied de page $ CA, Stripe CAD et SEO :</strong> Contexte d’itinéraire et tarif sur les guides populaires, mention « Forfaits dès 1,99 $ CA/mois », masquage des invites d’inscription pour les comptes connectés, paiement Stripe forcé en CAD sans Adaptive Pricing, question Flair en tête des FAQ et lien canonique <code>/fr/privacy/</code>.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">9 décembre 2026 — Vérificateur d’article personnel, 112 calculateurs par compagnie et FAQ élargie</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Vérificateur de taille d’article personnel (<a href="/fr/personal-item-checker/" class="underline font-semibold">/fr/personal-item-checker/</a>) :</strong> Outil autonome couvrant les 56 fiches aériennes — dimensions vérifiées L × l × H pour 39 transporteurs et mention transparente pour les 17 compagnies sans gabarit L × l × H vérifié au dossier.</li>
              <li><strong>112 calculateurs de frais dédiés par compagnie :</strong> Pages calculateur bilingues individuelles (EN + FR) pour chacune des 56 fiches (ex. Flair Airlines, Air Transat, WestJet, Sun Country, Air Canada), FAQ élargie à 27 questions et barre oblique finale unifiée sur toutes les URL canoniques.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">8 décembre 2026 — Contexte tarifaire, clarté $ CA, libellés unifiés et fenêtres étroites</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Contexte tarifaire des 56 compagnies et affichage $ CA / CAD :</strong> Région d’itinéraire et famille tarifaire précisées sur chaque 1er bagage enregistré (répertoire, guides, calculateur, FAQ et accueil), mention $ CA / CAD explicite sur la page Tarifs, et précisions logicielles pour les balances intelligentes et tables statiques 2026.</li>
              <li><strong>Libellés unifiés, bannière d’invite et fenêtres 540 px / 390 px :</strong> Badge « Liquides conformes » et « Synchro infonuagique » uniformisés, retrait du libellé Google Account sur les comptes par courriel, bannière de connexion masquée pour les utilisateurs connectés, et correction de la mise en page à 540 px et 390 px.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">7 décembre 2026 — Cohérence des 56 compagnies, courriels GateReady, fenêtres d’alertes et paiement CAD</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Cohérence des 56 compagnies et pool cabine ANA / JAL :</strong> Franchise enregistrée British Airways uniformisée à 50 lb (23 kg), paliers Frontier et Spirit corrigés à 41–70 lb, libellé Allegiant aligné et étiquetage « pool cabine combiné (cabine + personnel) » de 22 lb (10 kg) unifié sur ANA et JAL dans toute l’application et les manifestes PDF.</li>
              <li><strong>Fenêtres d’alertes exactes et courriels GateReady :</strong> Déclenchement des alertes de départ limité à la journée calendaire exacte de chaque jalon (14 j, 7 j, 3 j, 24 h) avec exclusion des voyages démo, et envoi des courriels de vérification sous la marque GateReady via alerts@gateready.ca.</li>
              <li><strong>Stripe verrouillé en CAD, menus mobiles (&le; 600 px), redirection 301 /fr/guides et partage invité :</strong> Paiement Stripe Checkout verrouillé en CAD sur les 6 variantes, menus mobiles corrigés, redirection 301 /fr/guides &rarr; /fr/airlines/ et partage de liste accessible sans connexion.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">6 décembre 2026 — Invitations compagnon, liaison de compte et liaisons de secrets Worker</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Courriels d’invitation compagnon et liaison de compte :</strong> Rétablissement de l’envoi réel par Resend pour les invitations compagnon, liaison de compte invité de bout en bout et lien Gérer l’abonnement (portail Stripe).</li>
              <li><strong>Secrets permanents Cloudflare Worker et alertes en production :</strong> Liaison permanente des 10 secrets de production sur le Worker Cloudflare et envoi vérifié des alertes de départ.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">30 novembre 2026 — Précision d’addition des poids, accents français (Montréal / Québec) et expansion à 56 compagnies aériennes</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Ajout de 14 compagnies aériennes mondiales (42 → 56) :</strong> Guides bilingues EN/FR, tableaux de frais, FAQ structurées JSON-LD et calculateur pour Ethiopian Airlines, Aer Lingus, LOT Polish Airlines, Icelandair, Philippine Airlines, Aeroméxico, Copa Airlines, LATAM Airlines, Avianca, Air China, China Southern Airlines, China Eastern Airlines, China Airlines et IndiGo.</li>
              <li><strong>Addition exacte des poids affichés et accents Montréal / Québec :</strong> Arrondi par article à 0,1 près avant addition en lb et kg (incluant seuils exacts 50,0 lb / 23,0 kg, rééquilibrage et frais), et affichage complet de Montréal / Québec / Gare Centrale de Montréal sur /fr/.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">27 novembre 2026 — Lancement complet en français québécois / canadien (fr-CA) et expansion des politiques aériennes</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>64 pages indexables en français (/fr/…) :</strong> Miroir intégral de l’ensemble des pages publiques, guides d’intention, calculateur de frais, répertoire et 42 guides de compagnies aériennes avec balises hreflang réciproques (en-CA, fr-CA, x-default), plans de site bilingues et prérendu HTML complet.</li>
              <li><strong>Application web et 5 modes de transport en français :</strong> Interface complète traduite en français québécois naturel (Avion, Train, Voiture, Autobus, Croisière), incluant jauges de poids, déduction du poids à vide (tare), vérificateur règle 3-1-1 de la TSA / ACSTA, étiquettes QR et manifestes PDF.</li>
              <li><strong>FAQ Flair Airlines, limites de poids en cabine et équipement sportif :</strong> Sections officielles vérifiées le 27 novembre 2026 sur Flair, Finnair, Singapore Airlines, Porter, Turkish Airlines, Japan Airlines (JAL) et JetBlue Airways.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">26 novembre 2026 — Passe de cohérence production : en-tête unifié, captures réelles, règles TSA vs ACSTA et vérification de 42 compagnies</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>Navigation publique unifiée :</strong> Le logo GateReady ramène toujours à la page d’accueil publique.</li>
              <li><strong>Règles TSA É.-U. vs ACSTA Canada et vérification de 42 compagnies :</strong> Mise à jour de tous les barèmes (incluant Spirit archivé au 2 mai 2026) et intégration complète du paiement sécurisé.</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">24 novembre 2026 — Découvrabilité IA, données structurées et guides d’intention</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li>Publication de /llms.txt, schémas JSON-LD unifiés et lancement de 3 guides dédiés (/tsa-liquids-checker, /carry-on-checker, /packing-list-7-day).</li>
            </ul>
          </div>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/security') {
    return `
      <div class="text-xs text-slate-500 font-medium">Dernière mise à jour : 24 octobre 2026</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Sécurité et mesures de protection</h2>
        <p class="text-slate-700 leading-relaxed">GateReady repose sur l’isolation côté client, la minimisation des données et l’authentification chiffrée.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>Isolation du mode invité :</strong> Les listes invité restent dans le stockage local (localStorage) de votre navigateur sans jamais être envoyées dans le nuage.
          </div>
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>Authentification Firebase :</strong> Sessions HTTPS/TLS chiffrées et vérification par courriel pour les comptes inscrits.
          </div>
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>Paiements Stripe :</strong> Traitement conforme PCI-DSS ; GateReady ne stocke aucun renseignement de carte de crédit.
          </div>
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>Aucune revente de données :</strong> Nous ne vendons ni ne louons jamais les données des voyageurs.
          </div>
        </div>
        <div class="pt-2 text-xs text-slate-600">Signalez toute faille à <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>.</div>
      </section>
    `;
  }

  if (normalizedPath === '/reviews') {
    return `
      <section class="text-center py-8 space-y-4 max-w-xl mx-auto">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Avis des voyageurs</h2>
        <div class="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-slate-700 text-sm leading-relaxed">
          Les avis de vrais voyageurs apparaîtront ici dès que GateReady comptera suffisamment d’utilisateurs vérifiés. Vous souhaitez être parmi les premiers ? Créez un voyage gratuit et partagez votre avis à <a href="mailto:csmappholdings@gmail.com" class="font-bold text-purple-600 underline">csmappholdings@gmail.com</a>.
        </div>
      </section>
    `;
  }

  return null;
}

export { TRIAL_CTA_LABEL, TRIAL_DROP_NOTE, TRIAL_TERMS_EXACT, FEE_MATH_STATEMENT, FEE_MATH_YEARLY_FRAME };
