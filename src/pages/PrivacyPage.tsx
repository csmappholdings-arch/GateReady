import React from 'react';
import { PageLayout } from './PageLayout';
import {
  ShieldCheck,
  Lock,
  Database,
  Mail,
  Users,
  Wallet,
  Globe,
  MapPinOff,
  Clock,
  FileCheck2
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const PrivacyPage: React.FC = () => {
  const { isFr } = useLanguage();

  return (
    <PageLayout pathname="/privacy">
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
          <span>{isFr ? 'Dernière mise à jour : 4 décembre 2026' : 'Last updated: December 4, 2026'}</span>
          <span className="font-semibold text-purple-600 dark:text-purple-400">CSM App Holdings</span>
        </div>

        {/* Privacy at a Glance */}
        <section className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-2.5">
          <h2 className="text-sm sm:text-base font-black text-purple-950 dark:text-purple-100 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>{isFr ? 'La confidentialité en un coup d’œil' : 'Privacy at a Glance'}</span>
          </h2>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300">
            <li>
              <strong>{isFr ? 'Mode invité :' : 'Guest mode:'}</strong>{' '}
              {isFr
                ? 'Sans compte, vos voyages, poids et listes restent uniquement dans le stockage local de votre navigateur.'
                : 'Without an account, your trips, bag weights, and checklists remain strictly in your browser’s local storage.'}
            </li>
            <li>
              <strong>{isFr ? 'Comptes et partage :' : 'Accounts & sharing:'}</strong>{' '}
              {isFr
                ? 'Les comptes inscrits synchronisent voyages, Portefeuille de voyage et listes partagées avec vos compagnons via Google Firebase.'
                : 'Signed-in accounts sync trips, Travel Wallet entries, and companion-shared trips via Google Firebase.'}
            </li>
            <li>
              <strong>{isFr ? 'Aucune vente de données :' : 'No data selling:'}</strong>{' '}
              {isFr
                ? 'GateReady ne vend, ne loue et ne monnaye jamais vos renseignements personnels.'
                : 'GateReady never sells, rents, or monetizes your personal information.'}
            </li>
            <li>
              <strong>{isFr ? 'Courriels transactionnels seulement :' : 'Transactional emails only:'}</strong>{' '}
              {isFr
                ? 'Lorsqu’activés, les rappels de départ sont envoyés depuis alerts@gateready.ca via Resend — jamais de publipostage.'
                : 'When active, departure reminders are sent from alerts@gateready.ca via Resend — never marketing blasts.'}
            </li>
            <li>
              <strong>{isFr ? 'Vos droits :' : 'Your rights:'}</strong>{' '}
              {isFr
                ? 'Accédez à vos données, rectifiez-les ou demandez-en une copie transférable via csmappholdings@gmail.com (réponse sous 30 jours), ou supprimez votre compte immédiatement dans Paramètres.'
                : 'Request access, correction, or a portable copy via csmappholdings@gmail.com (answered within 30 days), or permanently delete your account anytime in Settings.'}
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '1. Aperçu et approche axée sur la vie privée' : '1. Overview & Data Philosophy'}
          </h2>
          <p>
            {isFr ? (
              <>
                GateReady (<strong>gateready.ca</strong>), exploité par <strong>CSM App Holdings</strong>, est conçu dès le départ dans le respect de la vie privée. Nous croyons que les voyageurs doivent pouvoir préparer leurs bagages sans fournir de renseignements personnels inutiles.
              </>
            ) : (
              <>
                GateReady (<strong>gateready.ca</strong>), operated by <strong>CSM App Holdings</strong>, is built with a privacy-first approach. We believe travelers should be able to plan trips without handing over unnecessary personal details.
              </>
            )}
          </p>
          <p className="font-semibold text-emerald-700 dark:text-emerald-400">
            {isFr
              ? 'GateReady ne vend, ne loue et ne monnaye jamais vos données personnelles.'
              : 'GateReady does not sell, rent, or monetize your personal data.'}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '2. Données recueillies et lieu de stockage' : '2. What Data We Collect & Where It Lives'}
          </h2>
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Database className="w-4 h-4 text-purple-600" />
                <span>{isFr ? 'Visiteurs invités (sans compte)' : 'Guest Visitors (Without an Account)'}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {isFr ? (
                  <>
                    Lorsque vous utilisez GateReady sans créer de compte, l’ensemble de vos voyages, listes de bagages, poids des articles et horaires de départ demeure exclusivement dans votre propre navigateur via HTML5 <strong>localStorage</strong>. Les voyages invités ne sont <strong>pas</strong> sauvegardés dans le nuage ni transmis à un serveur. Si vous effacez les témoins ou le stockage du navigateur, vos listes invité sont supprimées de votre appareil.
                  </>
                ) : (
                  <>
                    When you use GateReady without creating an account, all of your trip data, baggage manifests, item weights, and departure schedules are stored exclusively in your own web browser using HTML5 <strong>localStorage</strong>. Guest trips are <strong>not</strong> backed up to the cloud or transmitted to any server. If you clear your browser cookies or storage, guest lists are permanently erased from your device.
                  </>
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-500" />
                <span>{isFr ? 'Titulaires de compte inscrit' : 'Registered Account Holders'}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {isFr
                  ? 'Lorsque vous créez un compte GateReady gratuit pour la synchronisation infonuagique entre appareils, nous recueillons votre adresse courriel et votre nom d’affichage. Vos voyages et listes de vérification sont synchronisés de manière sécurisée via Google Firebase Cloud Firestore. Nous exigeons la vérification par courriel sur les comptes à mot de passe pour protéger l’intégrité du compte.'
                  : 'When you create a free GateReady account to sync across devices, we collect your email address and display name. Your saved trips and packing lists are securely synced via Google Firebase Cloud Firestore. We enforce email verification on password accounts to protect account integrity.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Wallet className="w-4 h-4 text-amber-600" />
                <span>{isFr ? 'Portefeuille de voyage (renseignements saisis par vous)' : 'Travel Wallet Entries (Saved by You)'}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {isFr
                  ? 'Si vous utilisez le Portefeuille de voyage, les renseignements que vous choisissez d’y enregistrer — tels que numéros de programmes de fidélité, numéros de voyageur connu (KTN / TSA PreCheck / NEXUS), comptes d’hôtels et de location d’auto, numéros ou dates d’expiration de passeport et références de réservation (PNR) — sont conservés dans votre compte Google Firebase Cloud Firestore et le stockage local lié à votre compte lorsque vous êtes connecté, ou uniquement dans le localStorage de votre navigateur en mode invité.'
                  : 'If you use the Travel Wallet, the details you choose to save—such as loyalty program numbers, Known Traveller / TSA PreCheck / NEXUS numbers, hotel and car rental accounts, passport identifiers or expiry dates, and booking references (PNRs)—are stored in your Google Firebase Cloud Firestore account and account-scoped browser localStorage when signed in, or strictly in your browser’s localStorage as a guest.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600" />
                <span>{isFr ? 'Partage familial et entre compagnons' : 'Family & Companion Trip Sharing'}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {isFr
                  ? 'Lorsque vous invitez un compagnon de voyage ou un membre de la famille par courriel et qu’il accepte l’invitation, nous conservons l’enregistrement du lien d’invitation (courriels et identifiants des comptes) ainsi que le dossier partagé du voyage dans Cloud Firestore afin que vous et les compagnons acceptés puissiez consulter et modifier ces voyages partagés. Le retrait de l’accès d’un compagnon met immédiatement fin à son accès partagé.'
                  : 'When you invite a family member or travel companion by email and they accept, we store the invitation record (member emails and account IDs) and the shared trip record in Cloud Firestore so both you and your accepted companions can view and edit your shared trips. Removing a companion immediately revokes their shared access.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>{isFr ? 'Abonnements payants et renseignements de paiement' : 'Paid Subscriptions & Payment Information'}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {isFr ? (
                  <>
                    Tous les paiements, abonnements et factures sont traités directement par notre marchand officiel, <strong>Lemon Squeezy</strong>. GateReady et CSM App Holdings ne reçoivent, ne traitent ni ne conservent jamais vos numéros de carte de crédit ou coordonnées bancaires.
                  </>
                ) : (
                  <>
                    All payment processing, plan subscriptions, and invoices are handled directly by our Merchant of Record, <strong>Lemon Squeezy</strong>. GateReady and CSM App Holdings never receive, process, or store your credit card numbers or banking credentials.
                  </>
                )}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '3. Stockage local et état de session' : '3. Local Storage & Session State'}
          </h2>
          <p>
            {isFr
              ? 'GateReady s’appuie sur le stockage local du navigateur plutôt que sur des témoins de pistage publicitaire pour retenir vos préférences :'
              : 'GateReady relies on local browser storage rather than advertising tracking cookies to remember your travel preferences across visits:'}
          </p>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400">
            <li>
              <strong>{isFr ? 'Listes de voyage (gateready_trips_data_v2) :' : 'Trip Manifests (gateready_trips_data_v2):'}</strong>{' '}
              {isFr ? 'Enregistre vos listes actives et archivées localement sur votre appareil.' : 'Saves your active and archived packing lists locally on your device.'}
            </li>
            <li>
              <strong>{isFr ? 'Unité de poids (gateready_weight_unit) :' : 'Measurement Unit (gateready_weight_unit):'}</strong>{' '}
              {isFr ? 'Retient votre préférence entre livres (lb) et kilogrammes (kg).' : 'Remembers whether you prefer pounds (lbs) or kilograms (kg).'}
            </li>
            <li>
              <strong>{isFr ? 'Unité de température (gateready_temp_unit_v1) :' : 'Temperature Unit (gateready_temp_unit_v1):'}</strong>{' '}
              {isFr ? 'Retient Fahrenheit (°F) ou Celsius (°C).' : 'Remembers Fahrenheit (°F) or Celsius (°C).'}
            </li>
            <li>
              <strong>{isFr ? 'Mode sombre (gateready_dark_mode) :' : 'Dark Mode (gateready_dark_mode):'}</strong>{' '}
              {isFr ? 'Mémorise votre thème visuel préféré.' : 'Stores your visual theme preference.'}
            </li>
            <li>
              <strong>{isFr ? 'Attribution de parrainage (gateready_referred_by_code) :' : 'Referral Attribution (gateready_referred_by_code):'}</strong>{' '}
              {isFr ? 'Enregistre un code de parrainage entrant afin que vos proches reçoivent leur mois Platinum gratuit à l’inscription.' : 'Stores an incoming referral code so friends receive their free Platinum month upon signup.'}
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '4. Fournisseurs de services tiers' : '4. Third-Party Service Providers'}
          </h2>
          <p>{isFr ? 'Nous faisons appel aux fournisseurs de services infonuagiques suivants pour exploiter GateReady :' : 'We work with the following third-party service providers to operate GateReady:'}</p>
          <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
            <li>
              <strong>Google Firebase:</strong>{' '}
              {isFr
                ? 'Authentification des comptes, gestion sécurisée des jetons de session et base de données infonuagique Cloud Firestore (voyages synchronisés, Portefeuille de voyage et partage entre compagnons).'
                : 'User authentication, secure session token handling, and Cloud Firestore database storage for synced trips, Travel Wallet entries, and companion sharing.'}
            </li>
            <li>
              <strong>Lemon Squeezy:</strong>{' '}
              {isFr
                ? 'Marchand officiel, traitement des paiements par carte, facturation des abonnements et conformité fiscale.'
                : 'Merchant of Record, payment processing, subscription billing, and tax compliance.'}
            </li>
            <li>
              <strong>Cloudflare:</strong>{' '}
              {isFr
                ? 'Héberge le site Web et les fonctions applicatives GateReady et exécute le service planifié des rappels de départ ; traite les données techniques de requête (telles que les adresses IP et en-têtes HTTP) nécessaires pour diffuser le service de façon sécuritaire et fiable.'
                : 'Hosts the GateReady website and application routes and runs the scheduled departure-reminder service; processes technical request data (such as IP addresses and HTTP request metadata) needed to deliver the service securely and reliably.'}
            </li>
            <li>
              <strong>Resend:</strong>{' '}
              {isFr
                ? 'Achemine les courriels transactionnels de rappel de départ (et les listes de bagages envoyées par courriel à votre demande) ; reçoit votre adresse courriel et les renseignements de départ du voyage nécessaires à la rédaction et à l’envoi de ces messages.'
                : 'Sends transactional departure-reminder emails (and packing list emails you request); receives your recipient email address and the trip departure details needed to compose and deliver those emails.'}
            </li>
          </ul>
          <div className="p-3.5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-900/60 text-xs">
            <span className="font-bold text-purple-900 dark:text-purple-200">
              {isFr ? 'Avis concernant la publicité future : ' : 'Notice on Future Advertising: '}
            </span>
            <span className="text-purple-800 dark:text-purple-300">
              {isFr
                ? 'Si de la publicité est introduite ultérieurement, cette politique sera mise à jour avant le déploiement pour détailler les témoins publicitaires, les réseaux partenaires et les options de retrait.'
                : 'If display advertising is introduced in the future, this policy will be updated prior to deployment to disclose third-party advertising cookies, network tracking, and opt-out options.'}
            </span>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-purple-600 shrink-0" />
            <span>{isFr ? '5. Courriels transactionnels et rappels de départ' : '5. Transactional & Departure-Reminder Emails'}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isFr ? (
              <>
                Lorsque les rappels de départ par courriel sont activés pour un compte inscrit comportant des voyages datés, GateReady envoie des courriels strictement <strong>transactionnels</strong> depuis <strong>alerts@gateready.ca</strong> via <strong>Resend</strong> aux jalons prévus avant le départ (<strong>14 jours, 7 jours, 3 jours et 24 heures</strong> avant le départ). Ces messages contiennent uniquement l’état de préparation de votre voyage et vos vérifications de bagages — nous n’utilisons jamais les rappels de départ pour du marketing ou des infolettres promotionnelles.
              </>
            ) : (
              <>
                When email departure reminders are active for a signed-in account with dated trips, GateReady sends strictly <strong>transactional</strong> emails from <strong>alerts@gateready.ca</strong> via <strong>Resend</strong> at scheduled milestones before departure (<strong>14 days, 7 days, 3 days, and 24 hours</strong> before departure). These messages contain only your trip readiness and baggage reminders—we never send marketing blasts or promotional newsletters through departure reminders.
              </>
            )}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isFr ? (
              <>
                <strong>Comment arrêter ces courriels :</strong> Vous pouvez désactiver les rappels par courriel à tout moment dans <strong>Rappels de départ → Préférences</strong> (l’icône de cloche dans l’en-tête de l’application), en archivant ou en supprimant le voyage, ou en supprimant votre compte. Si vous nous écrivez à <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 underline font-semibold">csmappholdings@gmail.com</a>, nous utilisons votre adresse courriel pour répondre à votre demande de soutien, de remboursement ou d’accès à vos renseignements.
              </>
            ) : (
              <>
                <strong>How to stop them:</strong> You can stop departure-reminder emails at any time by turning off email reminders in <strong>Travel Departure Reminders → Preferences</strong> (the bell icon in the app header), by archiving or deleting the trip, or by deleting your account. If you write to <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 underline font-semibold">csmappholdings@gmail.com</a>, we use your email address to respond to and resolve your support, refund, or privacy request.
              </>
            )}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '6. Vos droits et suppression des données' : '6. Your Rights & Data Deletion'}
          </h2>
          <p>{isFr ? 'Vous gardez le contrôle sur vos renseignements personnels :' : 'You have complete control over your personal information:'}</p>
          <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
            <li>
              <strong>{isFr ? 'Accès, rectification et copie transférable :' : 'Access, Correction & Portable Copy:'}</strong>{' '}
              {isFr ? (
                <>
                  Vous pouvez demander l’accès à vos renseignements personnels, leur rectification ou une copie dans un format lisible et transférable en écrivant à{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-bold underline">csmappholdings@gmail.com</a>{' '}
                  depuis l’adresse courriel de votre compte. Nous répondons à ces demandes dans un délai de <strong>30 jours</strong>.
                </>
              ) : (
                <>
                  You may request access to, correction of, or a portable copy of the personal information we hold about you by emailing{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-bold underline">csmappholdings@gmail.com</a>{' '}
                  from your registered account email. We answer privacy requests within <strong>30 days</strong>.
                </>
              )}
            </li>
            <li>
              <strong>{isFr ? 'Suppression des voyages :' : 'Deleting Trips:'}</strong>{' '}
              {isFr
                ? 'Vous pouvez supprimer n’importe quel voyage à tout moment directement dans l’application depuis le menu des paramètres du voyage en choisissant « Supprimer le voyage ». Cela supprime le voyage localement et dans Cloud Firestore.'
                : 'You can delete any trip at any time directly in the app by selecting the trip settings menu and choosing “Delete Trip”. This removes the trip locally and from Cloud Firestore.'}
            </li>
            <li>
              <strong>{isFr ? 'Suppression du compte :' : 'Account Deletion:'}</strong>{' '}
              {isFr ? (
                <>
                  Vous pouvez supprimer définitivement votre compte et effacer toutes les données infonuagiques associées directement dans l’application via <strong>Paramètres &rarr; Préférences</strong> en choisissant <strong>« Supprimer le compte et effacer les données infonuagiques »</strong>. Cela supprime immédiatement et définitivement votre profil utilisateur, vos voyages, votre Portefeuille de voyage et vos listes dans Cloud Firestore ainsi que votre dossier d’authentification. En solution de rechange, vous pouvez écrire à notre équipe de soutien à{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-bold underline">csmappholdings@gmail.com</a>{' '}
                  depuis votre adresse inscrite pour une suppression manuelle.
                </>
              ) : (
                <>
                  You can permanently delete your account and erase all associated cloud data directly within the app at any time by opening <strong>Settings &rarr; Preferences</strong> and selecting <strong>&ldquo;Delete Account &amp; Erase Cloud Data&rdquo;</strong>. This immediately and permanently deletes your user profile, trips, Travel Wallet entries, and luggage checklists in Cloud Firestore, and permanently deletes your authentication record. Alternatively, you can email our support team at{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-bold underline">csmappholdings@gmail.com</a>{' '}
                  from your registered email address as a fallback, and we will manually process permanent deletion.
                </>
              )}
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-600 shrink-0" />
            <span>{isFr ? '7. Conservation des données' : '7. Retention'}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isFr
              ? 'Nous conservons les renseignements associés à votre compte uniquement tant que votre compte existe ou dans la mesure nécessaire pour fournir le service et répondre à vos demandes. Les données en mode invité demeurent exclusivement dans votre navigateur et ne sont jamais conservées sur les serveurs de GateReady. La suppression d’un voyage ou de votre compte efface ces données des systèmes actifs de manière immédiate et définitive.'
              : 'We keep account data only for as long as your account exists or as needed to provide the GateReady service and respond to your requests. Guest data lives exclusively in your own browser and is never stored on GateReady servers. Deleting a trip or deleting your account removes that data from active systems immediately and permanently.'}
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <MapPinOff className="w-5 h-5 text-purple-600 shrink-0" />
            <span>{isFr ? '8. Localisation' : '8. Location'}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isFr
              ? 'GateReady ne suit, ne recueille et ne conserve jamais la position géographique de votre appareil.'
              : 'GateReady does not track, collect, or store your device’s geographic location.'}
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-600 shrink-0" />
            <span>{isFr ? '9. Traitement transfrontalier' : '9. Cross-Border Processing'}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isFr
              ? 'Nos fournisseurs désignés (Google Firebase, Lemon Squeezy, Cloudflare et Resend) traitent et conservent les renseignements personnels au Canada et/ou aux États-Unis (ainsi que sur leur infrastructure réseau mondiale requise pour acheminer les requêtes). Lorsque des renseignements personnels sont traités à l’extérieur de votre province, territoire ou pays de résidence, ils peuvent être assujettis aux lois de ce territoire, y compris aux demandes d’accès légitimes des tribunaux ou autorités qui s’y trouvent.'
              : 'Our named service providers (Google Firebase, Lemon Squeezy, Cloudflare, and Resend) process and store personal information in Canada and/or the United States (and across their global network infrastructure where required to route requests). When personal information is processed outside your home province, territory, or country, it may be subject to the laws of that jurisdiction, including lawful access by courts or authorities there.'}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '10. Protection des enfants' : '10. Children’s Privacy'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isFr
              ? 'GateReady est un outil de voyage grand public et n’est pas destiné aux enfants de moins de 13 ans. Au Québec, tout utilisateur âgé de moins de 14 ans doit obtenir le consentement d’un parent ou d’un titulaire de l’autorité parentale avant de fournir des renseignements personnels ou de créer un compte. Nous ne recueillons pas sciemment de renseignements personnels auprès d’enfants sous ces seuils sans le consentement requis ; si nous apprenons qu’un enfant nous a fourni des renseignements personnels sans autorisation, nous les supprimerons rapidement sur demande à csmappholdings@gmail.com.'
              : 'GateReady is a general-audience travel utility and is not directed at or intended for children under the age of 13. In Quebec, a user under the age of 14 must have a parent or guardian’s consent before providing personal information or creating an account. We do not knowingly collect personal information from children below these thresholds without required consent; if we learn that we have inadvertently collected personal information from a child without required consent, we will promptly delete it upon notice to csmappholdings@gmail.com.'}
          </p>
        </section>

        <section className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '11. Responsable de la vie privée et contact' : '11. Privacy Officer & Contact'}
          </h2>
          <p className="text-xs">
            {isFr
              ? 'Pour toute question concernant cette politique de confidentialité, vos droits ou le traitement de vos données, communiquez avec notre responsable désigné :'
              : 'For questions about this Privacy Policy, your privacy rights, or data handling, contact our designated Privacy Officer at:'}
          </p>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
            <div className="font-bold text-slate-900 dark:text-white">
              {isFr
                ? 'Responsable de la protection des renseignements personnels — la personne responsable des renseignements personnels chez CSM App Holdings'
                : 'Privacy Officer — the person responsible for personal information at CSM App Holdings'}
            </div>
            <div>{isFr ? 'Exploitant : CSM App Holdings' : 'Owner: CSM App Holdings'}</div>
            <div className="font-mono">
              {isFr ? 'Courriel vie privée et soutien : ' : 'Privacy & Support Email: '}
              <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 underline font-bold">
                csmappholdings@gmail.com
              </a>
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  );
};
