import React from 'react';
import { PageLayout } from './PageLayout';
import {
  ShieldCheck,
  Scale,
  CreditCard,
  RefreshCw,
  AlertCircle,
  Mail,
  Ban,
  Clock,
  HardDrive,
  QrCode
} from 'lucide-react';
import { TRIAL_TERMS_EXACT, TRIAL_DROP_NOTE } from '../data/planEntitlements';
import { TRIAL_TERMS_EXACT_FR, TRIAL_DROP_NOTE_FR } from '../i18n/faqFr';
import { getPlanDefinitionsForLang } from '../i18n/appFr';
import { useLanguage } from '../i18n/LanguageContext';

export const TermsPage: React.FC = () => {
  const { lang, isFr, lPath } = useLanguage();
  const plans = getPlanDefinitionsForLang(lang);
  const trialTerms = isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;
  const trialDrop = isFr ? TRIAL_DROP_NOTE_FR : TRIAL_DROP_NOTE;

  return (
    <PageLayout pathname="/terms">
      {/* Date */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500 font-medium">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-purple-600" />
          <span>{isFr ? 'Dernière mise à jour : 7 décembre 2026' : 'Last updated: December 7, 2026'}</span>
        </div>
        <span className="font-semibold text-purple-600 dark:text-purple-400">CSM App Holdings</span>
      </div>

      {/* 1. Agreement to Terms */}
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? '1. Acceptation des conditions' : '1. Agreement to Terms'}
        </h2>
        <p>
          {isFr ? (
            <>
              Les présentes conditions d’utilisation (&laquo; Conditions &raquo;) régissent votre accès à <strong>GateReady</strong> (accessible sur <strong>gateready.ca</strong>), exploité par <strong>CSM App Holdings</strong>. En accédant à GateReady ou en l’utilisant, vous acceptez d’être lié par ces Conditions. Si vous êtes en désaccord avec une partie de ces Conditions, vous devez cesser d’utiliser le service.
            </>
          ) : (
            <>
              These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of <strong>GateReady</strong> (accessible at <strong>gateready.ca</strong>), provided by <strong>CSM App Holdings</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;). By accessing or using GateReady, you agree to be bound by these Terms. If you disagree with any part of these Terms, you must discontinue use of the service.
            </>
          )}
        </p>
      </section>

      {/* 2. Planning Estimates vs Official Carrier Authority */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Scale className="w-5 h-5 text-purple-600" />
          <span>
            {isFr
              ? '2. Estimations de planification et autorité des transporteurs'
              : '2. Planning Estimates & Official Carrier Authority'}
          </span>
        </h2>
        <p>
          {isFr ? (
            <>
              GateReady est fourni strictement à titre d’outil personnel autonome de préparation des bagages, de modélisation du poids et de planification avant le départ. Les frais de bagages, dimensions des gabarits en cabine, plafonds de poids, déductions de poids à vide (tare), avis de validité de passeport et vérifications de la règle des liquides affichés dans GateReady sont <strong>des estimations de planification tirées de tableaux tarifaires publiés par les transporteurs et de guides publics de sûreté aéroportuaire</strong>. Notre répertoire de référence comprend <strong>56 fiches de politiques aériennes couvrant 55 transporteurs actifs ainsi que 1 guide historique archivé (Spirit Airlines, qui a cessé ses vols le 2 mai 2026)</strong>, conservé à titre de référence uniquement.
            </>
          ) : (
            <>
              GateReady is provided strictly as a self-service personal packing, weight modeling, and travel-readiness planning tool. Baggage fees, carry-on sizer dimensions, weight thresholds, tare weight deductions, passport buffer notices, and carry-on liquids rule checks displayed within GateReady are <strong>planning estimates derived from published airline fee tables and public airport security guidance</strong>. Our airline reference directory covers <strong>56 airline policy entries spanning 55 active carriers plus 1 archived historical airline guide (Spirit Airlines, which ceased flight operations May 2, 2026)</strong>, preserved strictly for historical reference.
            </>
          )}
        </p>
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-xs space-y-2">
          <div className="font-bold flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {isFr
                ? 'Avis relatif aux tarifs des transporteurs et à la sûreté aéroportuaire'
                : 'Carrier Tariff & Security Authority Notice'}
            </span>
          </div>
          <p className="leading-relaxed">
            {isFr
              ? 'Les compagnies aériennes et transporteurs modifient fréquemment leurs franchises de bagages, frais selon la famille tarifaire, tarification saisonnière ou par itinéraire, règles du transporteur exploitant en partage de code, conversions de devises et suppléments pour excédent de poids ou de format sans préavis. De même, les agents de sûreté aéroportuaire (dont la TSA aux États-Unis, l’ACSTA au Canada et les autorités internationales) détiennent l’autorité exclusive au contrôle de sûreté. GateReady ne garantit ni le montant final des frais, ni l’acceptation à l’enregistrement, ni le passage au contrôle de sûreté. Vous demeurez seul responsable de vérifier les règles en vigueur directement auprès de votre transporteur exploitant et des autorités officielles avant le départ.'
              : 'Airlines and transport operators frequently modify luggage allowances, dynamic fare-family fees, route and seasonal pricing, codeshare operating-carrier rules, currency conversions, and overweight or oversize surcharges without notice. Likewise, airport security officers (including TSA in the United States, CATSA in Canada, and international screening authorities) exercise sole authority over screening clearance. GateReady does not guarantee carrier fee totals, airport check-in acceptance, or security screening clearance. You remain solely responsible for verifying current rules directly with your operating carrier and official screening authorities prior to departure.'}
          </p>
        </div>
      </section>

      {/* 3. Plans, Subscriptions, Free Trial, Refunds & Cancellation */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-purple-600" />
          <span>
            {isFr
              ? '3. Forfaits, abonnements, essai gratuit de 7 jours et remboursements'
              : '3. Plans, Subscriptions, 7-Day Free Trial & Refunds'}
          </span>
        </h2>
        <p>
          {isFr
            ? 'GateReady propose un forfait de départ gratuit ainsi que des abonnements payants facultatifs facturés mensuellement ou annuellement en dollars canadiens ($ CA / CAD) :'
            : 'GateReady offers a free starter tier alongside optional paid recurring subscriptions billed monthly or annually in Canadian dollars (CA$ / CAD):'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div className="font-bold text-slate-900 dark:text-white">
              {isFr ? `Free (${plans.FREE.formattedMonthly} CA)` : `Free Starter (CA${plans.FREE.formattedMonthly})`}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {plans.FREE.features.join(', ')}. {isFr ? 'Aucune carte requise.' : 'No credit card required.'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40">
            <div className="font-bold text-purple-900 dark:text-purple-200">
              {isFr
                ? `Silver (${plans.SILVER.formattedMonthly} CA/mois ou ${plans.SILVER.formattedYearly} CA/an)`
                : `Silver (CA${plans.SILVER.formattedMonthly}/mo or CA${plans.SILVER.formattedYearly}/yr)`}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{plans.SILVER.features.join(', ')}.</div>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
            <div className="font-bold text-amber-900 dark:text-amber-200">
              {isFr
                ? `Gold (${plans.GOLD.formattedMonthly} CA/mois ou ${plans.GOLD.formattedYearly} CA/an) — Le plus populaire`
                : `Gold (CA${plans.GOLD.formattedMonthly}/mo or CA${plans.GOLD.formattedYearly}/yr) — Most Popular`}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{plans.GOLD.features.join(', ')}.</div>
          </div>
          <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/40">
            <div className="font-bold text-indigo-900 dark:text-indigo-200">
              {isFr
                ? `Platinum (${plans.PLATINUM.formattedMonthly} CA/mois ou ${plans.PLATINUM.formattedYearly} CA/an)`
                : `Platinum (CA${plans.PLATINUM.formattedMonthly}/mo or CA${plans.PLATINUM.formattedYearly}/yr)`}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{plans.PLATINUM.features.join(', ')}.</div>
          </div>
        </div>

        <div className="space-y-2.5 pt-2 text-xs leading-relaxed">
          <p>
            {isFr
              ? 'Les comptes gratuits comprennent les jauges de poids intelligentes, la vérification des liquides TSA 3-1-1 / ACSTA, les guides de paiement Argent comptant ou carte (63 pays), le Portefeuille de voyage, un aperçu Infos cabine (Boeing 737) et les aperçus filigranés des étiquettes QR et PDF. Silver débloque les bagages illimités, la déduction du poids à vide (tare), le rééquilibrage sur suggestion, le repaquetage retour, les modèles d’emballage, les 10 familles d’appareils et les exportations QR/PDF haute résolution sans filigrane ; Gold ajoute 2 voyageurs, les voyages illimités et la synchronisation compagnon ; Platinum ajoute le partage familial pour un nombre illimité de voyageurs sur tous vos appareils.'
              : 'Free Starter accounts include Smart Luggage Scales, TSA 3-1-1 & CATSA liquids checks, 63-country Cash-or-Card guides, Travel Wallet, Boeing 737 Cabin Intel preview, and watermarked QR/PDF previews. Silver unlocks unlimited bags, suitcase tare deduction, suggest-first Rebalance Bags, Return Trip Repack, Packing Presets, all 10 aircraft families, and clean unwatermarked QR/PDF exports; Gold adds 2 travelers, unlimited active trips, and companion sync; Platinum adds unlimited family sharing across all your devices.'}
          </p>
          <p>
            <strong>
              {isFr
                ? 'Essai Platinum gratuit de 7 jours et retour automatique au forfait Free : '
                : '7-Day Free Platinum Trial & Automatic Revert to Free: '}
            </strong>
            {trialTerms}{' '}
            {isFr
              ? 'Comme aucune carte de paiement n’est recueillie pour démarrer un compte gratuit ou un essai, vous ne serez jamais facturé automatiquement à la fin de l’essai.'
              : 'Because no payment card is collected to begin a free account or trial, you will never be charged automatically at trial end.'}{' '}
            {trialDrop}{' '}
            {isFr
              ? 'Tous les voyages, bagages et listes de vérification que vous avez créés demeurent conservés dans votre compte.'
              : 'All trips, bags, and packing checklists you created remain stored in your account.'}
          </p>
          <p>
            <strong>{isFr ? 'Fournisseur de paiement et facturation récurrente : ' : 'Payment Processing & Recurring Billing: '}</strong>
            {isFr ? (
              <>
                Tous les abonnements payants (Silver, Gold et Platinum — mensuels ou annuels) sont facturés en dollars canadiens ($ CA / CAD) et traités de façon sécurisée par <strong>Stripe</strong>. Les abonnements payants se renouvellent automatiquement selon l’intervalle choisi jusqu’à leur annulation. GateReady ne reçoit ni ne conserve jamais vos numéros complets de carte de paiement.
              </>
            ) : (
              <>
                All paid subscriptions (Silver, Gold, and Platinum — monthly or annual) are billed in Canadian dollars (CA$ / CAD) and processed securely by <strong>Stripe</strong>. Paid subscriptions renew automatically at the selected billing interval until canceled. GateReady does not receive or store your full payment card numbers.
              </>
            )}
          </p>
          <p>
            <strong>{isFr ? 'Garantie de remboursement de 14 jours : ' : '14-Day Money-Back Guarantee: '}</strong>
            {isFr ? (
              <>
                Chaque achat Silver, Gold ou Platinum est couvert par une garantie complète de remboursement de 14 jours. Si vous n’êtes pas satisfait pour quelque raison que ce soit dans les 14 jours suivant l’achat, écrivez à{' '}
                <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  csmappholdings@gmail.com
                </a>{' '}
                en indiquant votre courriel de compte ou votre reçu Stripe pour recevoir un remboursement à 100 % via Stripe (habituellement en 3 à 5 jours ouvrables). Consultez notre{' '}
                <a href={lPath('/refunds')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  Politique de remboursement
                </a>{' '}
                pour tous les détails.
              </>
            ) : (
              <>
                Every paid Silver, Gold, or Platinum checkout is covered by a full 14-day money-back guarantee. If you are unsatisfied for any reason within 14 days of purchase, email{' '}
                <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  csmappholdings@gmail.com
                </a>{' '}
                with your account email address or Stripe receipt for a 100% refund processed via Stripe (typically within 3 to 5 business days). See our{' '}
                <a href={lPath('/refunds')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  Refund Policy
                </a>{' '}
                for details.
              </>
            )}
          </p>
          <p>
            <strong>{isFr ? 'Annulation : ' : 'Cancellation: '}</strong>
            {isFr
              ? 'Vous pouvez annuler le renouvellement automatique à tout moment depuis le menu Compte → Gérer l’abonnement (portail de facturation Stripe) dans GateReady, via votre reçu courriel Stripe ou en écrivant à csmappholdings@gmail.com. Dès l’annulation, les renouvellements cessent immédiatement et vos avantages demeurent actifs jusqu’à la fin de la période déjà payée.'
              : 'You may cancel recurring renewals at any time from your Account menu → Manage subscription (Stripe Billing Portal) inside GateReady, via your Stripe email receipt, or by emailing csmappholdings@gmail.com. Upon cancellation, renewals stop immediately and your paid plan benefits remain active through the end of your current paid billing period.'}
          </p>
          <p>
            <strong>{isFr ? 'Suspension et résiliation du compte : ' : 'Account Suspension & Termination: '}</strong>
            {isFr
              ? 'CSM App Holdings peut suspendre ou résilier un compte qui enfreint les présentes Conditions ou fait un usage abusif du service (tel que l’extraction automatisée, la fraude ou le contournement des mesures de sécurité ou limites de forfait). Votre droit de supprimer votre propre compte à tout moment demeure inchangé conformément à la section 4 et à notre Politique de confidentialité.'
              : 'CSM App Holdings may suspend or terminate an account that breaches these Terms or abuses the service (such as automated scraping, fraud, or circumventing security or plan safeguards). Your right to delete your own account at any time remains unchanged under Section 4 and our Privacy Policy.'}
          </p>
        </div>
      </section>

      {/* 4. Guest Storage & Registered Account Sync */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-purple-600" />
          <span>
            {isFr
              ? '4. Stockage local invité vs synchronisation infonuagique'
              : '4. Guest Local Storage vs. Cloud Account Sync'}
          </span>
        </h2>
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            <strong>
              {isFr ? 'Sessions invitées (localStorage navigateur uniquement) : ' : 'Guest Sessions (Browser localStorage Only): '}
            </strong>
            {isFr ? (
              <>
                Lorsque vous utilisez GateReady sans vous connecter à un compte, vos voyages, choix de bagages, poids et listes de vérification sont enregistrés exclusivement dans le stockage <code>localStorage</code> de votre navigateur et ne sont pas sauvegardés sur des serveurs infonuagiques. Vider le stockage du navigateur, utiliser la navigation privée ou changer d’appareil effacera les données invitées non synchronisées. CSM App Holdings n’est pas responsable de la perte de données locales invitées.
              </>
            ) : (
              <>
                When you use GateReady without signing into an account, your trips, luggage selections, weights, and checklists are stored exclusively in your current browser&apos;s <code>localStorage</code> and are not backed up to cloud servers. Clearing browser storage or cookies, using private/incognito windows, or switching devices will permanently erase un-synced guest data. CSM App Holdings is not responsible for loss of guest-only browser data.
              </>
            )}
          </p>
          <p>
            <strong>{isFr ? 'Comptes inscrits : ' : 'Registered Accounts: '}</strong>
            {isFr ? (
              <>
                La création d’un compte GateReady gratuit active la synchronisation infonuagique personnelle via Google Firebase Cloud Firestore sur vos appareils connectés. Vous pouvez supprimer des voyages individuels ou effacer définitivement votre compte et toutes ses données infonuagiques à tout moment sous <strong>Paramètres &rarr; Préférences &rarr; Supprimer le compte et effacer les données infonuagiques</strong>, tel que décrit dans notre{' '}
                <a href={lPath('/privacy')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  Politique de confidentialité
                </a>.
              </>
            ) : (
              <>
                Creating a free GateReady account enables personal cloud synchronization via Google Firebase Cloud Firestore across your signed-in devices. You may delete individual trips or permanently erase your account and all cloud records at any time under <strong>Settings &rarr; Preferences &rarr; Delete Account &amp; Erase Cloud Data</strong>, as further described in our{' '}
                <a href={lPath('/privacy')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  Privacy Policy
                </a>.
              </>
            )}
          </p>
        </div>
      </section>

      {/* 5. Privacy-Safe Emergency QR Recovery Tags */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <QrCode className="w-5 h-5 text-purple-600" />
          <span>
            {isFr
              ? '5. Étiquettes de récupération QR et limites fonctionnelles'
              : '5. Emergency QR Recovery Tags & Feature Limitations'}
          </span>
        </h2>
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            {isFr
              ? 'GateReady permet aux utilisateurs admissibles de générer des étiquettes de récupération QR imprimables encodant leurs coordonnées (téléphone/WhatsApp ou courriel) tout en omettant votre adresse civique résidentielle afin de protéger votre vie privée en voyage. Les comptes gratuits offrent un aperçu avec filigrane, tandis que les abonnements Silver, Gold et Platinum débloquent les étiquettes imprimables haute résolution sans filigrane.'
              : 'GateReady allows eligible users to generate printable Emergency QR luggage tags encoding contact information (such as phone/WhatsApp or email) designed to omit your home street address to help protect your privacy while traveling. Free accounts may preview or face watermarked/tier restrictions, whereas Silver, Gold, and Platinum subscriptions unlock unwatermarked high-resolution printable tags.'}
          </p>
          <p>
            {isFr
              ? 'Vous demeurez seul responsable de vérifier l’exactitude et la pertinence des coordonnées imprimées et fixées à vos bagages. GateReady et CSM App Holdings ne fournissent aucune géolocalisation matérielle de valise, assurance bagages ni garantie de récupération des objets perdus.'
              : 'You are solely responsible for reviewing and verifying the accuracy and suitability of any contact information you choose to print and attach to physical luggage. GateReady and CSM App Holdings do not provide GPS tracking, baggage insurance, or guaranteed recovery of lost luggage.'}
          </p>
        </div>
      </section>

      {/* 6. Referrals */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-purple-600" />
          <span>{isFr ? '6. Modalités du programme de parrainage' : '6. Referral Program Terms'}</span>
        </h2>
        <p className="text-xs">
          {isFr
            ? 'Lorsque vous invitez un proche avec votre lien de parrainage unique :'
            : 'When you invite a friend using your unique referral link:'}
        </p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>
            {isFr
              ? 'Votre proche reçoit 1 mois gratuit du forfait Platinum (une valeur de 4,99 $ CA) dès la vérification de son compte.'
              : 'Your friend receives 1 free month of the Platinum Plan (a CA$4.99 value) upon verified account creation.'}
          </li>
          <li>
            {isFr
              ? 'Vous recevez 1 mois gratuit du forfait Platinum crédité automatiquement à votre compte dès son inscription admissible.'
              : 'You receive 1 free month of the Platinum Plan credited automatically to your account upon their qualifying signup.'}
          </li>
          <li>
            {isFr
              ? 'Les crédits de parrainage n’exigent aucun achat ni saisie de carte de paiement de part et d’autre.'
              : 'Referral credits require no purchase or payment card entry by either party.'}
          </li>
          <li>
            {isFr
              ? 'Nous nous réservons le droit d’annuler ou de révoquer les crédits obtenus au moyen de comptes en double, de robots automatisés ou d’auto-parrainages.'
              : 'We reserve the right to void or revoke referral credits earned through duplicate accounts, automated bots, or self-referrals.'}
          </li>
        </ul>
      </section>

      {/* 7. Acceptable Use & Intellectual Property */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Ban className="w-5 h-5 text-red-500" />
          <span>
            {isFr ? '7. Utilisation acceptable et propriété intellectuelle' : '7. Acceptable Use & Intellectual Property'}
          </span>
        </h2>
        <p className="text-xs">
          {isFr
            ? 'L’ensemble des logiciels, interfaces, marques et répertoires de référence GateReady demeurent la propriété de CSM App Holdings. Vous convenez de ne pas faire un usage abusif de GateReady, notamment :'
            : 'All GateReady software, user interface designs, branding, and curated reference compilations remain the property of CSM App Holdings. You agree not to misuse GateReady, including:'}
        </p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>
            {isFr
              ? 'Extraire, aspirer ou collecter systématiquement les jeux de données ou matrices tarifaires par des moyens automatisés au-delà de l’indexation de recherche normale.'
              : 'Scraping, bulk-crawling, or systematically extracting luggage datasets or fee matrices through automated means beyond standard search indexing.'}
          </li>
          <li>
            {isFr
              ? 'Tenter de contourner les limites de forfait, les périodes d’essai ou les protections d’authentification.'
              : 'Attempting to circumvent account tier limits, trial periods, or authentication safeguards.'}
          </li>
          <li>
            {isFr
              ? 'Procéder à l’ingénierie inverse, copier ou redistribuer le code applicatif ou les visuels exclusifs.'
              : 'Reverse engineering, copying, or redistributing proprietary application code or visual assets.'}
          </li>
          <li>
            {isFr
              ? 'Utiliser le service à des fins illégales, abusives ou frauduleuses.'
              : 'Using the service for unlawful, abusive, or fraudulent purposes.'}
          </li>
        </ul>
      </section>

      {/* 8. Disclaimer & Limitation of Liability */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-purple-600" />
          <span>
            {isFr ? '8. Exonération de garantie et limitation de responsabilité' : '8. Disclaimer & Limitation of Liability'}
          </span>
        </h2>
        <p className="text-xs leading-relaxed">
          {isFr
            ? 'GateReady est fourni « tel quel » et « selon disponibilité », sans garantie d’aucune sorte, expresse ou implicite, y compris de qualité marchande, d’adéquation à un usage particulier ou d’absence de contrefaçon. Dans toute la mesure permise par la loi applicable, CSM App Holdings ne saurait être tenu responsable de dommages directs, indirects, accessoires, spéciaux, consécutifs ou punitifs — incluant les frais de bagages aériens, suppléments pour excédent de poids ou de format, refus d’embarquement, bagages perdus ou endommagés, articles confisqués au contrôle de sûreté, correspondances manquées ou perte de données stockées localement dans votre navigateur.'
            : 'GateReady is provided on an “as is” and “as available” basis without warranties of any kind, whether express or implied, including implied warranties of merchantability, fitness for a particular purpose, or non-infringement. To the maximum extent permitted by applicable law, CSM App Holdings shall not be liable for any direct, indirect, incidental, special, consequential, or punitive damages—including airline baggage fees, overweight/oversize surcharges, denied boarding, lost or damaged luggage, confiscated items at security screening, missed connections, or loss of locally stored browser data.'}
        </p>
      </section>

      {/* 9. Governing Law */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? '9. Droit applicable' : '9. Governing Law'}
        </h2>
        <p className="text-xs leading-relaxed">
          {isFr
            ? 'Les présentes Conditions ainsi que tout litige découlant de GateReady ou des présentes Conditions sont régis par les lois de la province de l’Ontario et les lois fédérales du Canada qui s’y appliquent, sans égard aux principes de conflits de lois. Tout litige relève de la compétence des tribunaux de la province de l’Ontario, au Canada.'
            : 'These Terms and any dispute arising out of or relating to GateReady or these Terms are governed by the laws of the Province of Ontario and the applicable federal laws of Canada, without regard to conflict-of-law principles. Any disputes are subject to the jurisdiction of the courts of Ontario, Canada.'}
        </p>
      </section>

      {/* 10. Changes & Contact */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? '10. Modifications des conditions et contact' : '10. Changes to Terms & Contact'}
        </h2>
        <p className="text-xs leading-relaxed">
          {isFr
            ? 'Nous pouvons mettre à jour ces Conditions périodiquement en révisant la date de « Dernière mise à jour » ci-dessus. La poursuite de l’utilisation de GateReady après publication vaut acceptation des Conditions révisées.'
            : 'We may update these Terms periodically and will revise the “Last updated” date above when changes take effect. Continued use of GateReady after updated Terms are posted constitutes acceptance of the revised Terms.'}
        </p>
        <p className="text-xs">
          {isFr
            ? 'Des questions concernant ces Conditions ? Écrivez à CSM App Holdings à notre unique adresse officielle :'
            : 'Questions regarding these Terms? Contact CSM App Holdings at our sole official support address:'}
        </p>
        <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 flex items-center gap-2 text-xs font-bold text-purple-900 dark:text-purple-200">
          <Mail className="w-4 h-4 text-purple-600" />
          <a href="mailto:csmappholdings@gmail.com" className="hover:underline">csmappholdings@gmail.com</a>
        </div>
      </section>
    </PageLayout>
  );
};
