import React from 'react';
import { PageLayout } from './PageLayout';
import { ShieldCheck, Lock, Database } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const PrivacyPage: React.FC = () => {
  const { isFr } = useLanguage();

  return (
    <PageLayout pathname="/privacy">
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
          <span>{isFr ? 'Dernière mise à jour : 2 décembre 2026' : 'Last updated: December 2, 2026'}</span>
          <span className="font-semibold text-purple-600 dark:text-purple-400">CSM App Holdings</span>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '1. Aperçu et approche axée sur la vie privée' : '1. Overview & Data Philosophy'}
          </h2>
          <p>
            {isFr ? (
              <>
                GateReady (<strong>gateready.ca</strong>), exploité par CSM App Holdings, est conçu dès le départ dans le respect de la vie privée. Nous croyons que les voyageurs doivent pouvoir préparer leurs bagages sans fournir de renseignements personnels inutiles.
              </>
            ) : (
              <>
                GateReady (<strong>gateready.ca</strong>), operated by CSM App Holdings, is built with a privacy-first approach. We believe travelers should be able to plan trips without handing over unnecessary personal details.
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

            <div className="p-4 rounded-2xl bg-cyan-50/60 dark:bg-cyan-950/30 border border-cyan-200/80 dark:border-cyan-900/60">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs">
                {isFr
                  ? 'Position optionnelle sur l’appareil (Plans d’aérogares)'
                  : 'Optional On-Device Browser Location (Terminal Maps)'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {isFr ? (
                  <>
                    Si vous appuyez volontairement sur « Utiliser ma position » dans nos Plans d’aérogares, GateReady utilise l’API de géolocalisation du navigateur (et l’orientation optionnelle de l’appareil) uniquement sur votre appareil pendant la session en cours pour placer un repère approximatif sur le schéma de l’aérogare et estimer les distances vers les commodités. Votre position n’est jamais demandée automatiquement au chargement, ni enregistrée sur disque, ni conservée dans votre historique, ni transmise aux serveurs de GateReady ou à des tiers.
                  </>
                ) : (
                  <>
                    If you voluntarily click &ldquo;Use my location&rdquo; inside Terminal Maps, GateReady uses browser geolocation (and optional device orientation) strictly on your device during your active session to place an approximate marker on the terminal schematic and estimate distances to amenities. Location is never requested automatically on page load, never saved or stored in history, and never transmitted to GateReady servers or any third party.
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
              : 'GateReady relies on local browser storage rather than tracking cookies to remember your travel preferences across visits:'}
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
          <p>{isFr ? 'Nous collaborons avec des fournisseurs d’infrastructure infonuagique reconnus :' : 'We work with trusted third-party cloud infrastructure providers:'}</p>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400">
            <li>
              <strong>Google Firebase:</strong>{' '}
              {isFr ? 'Authentification des comptes, gestion sécurisée des jetons et synchronisation infonuagique des listes.' : 'User authentication, secure token storage, and cloud list synchronization.'}
            </li>
            <li>
              <strong>Lemon Squeezy:</strong>{' '}
              {isFr ? 'Marchand officiel, facturation des abonnements et conformité fiscale.' : 'Merchant of Record, subscription billing, and tax compliance.'}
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
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '5. Droits des utilisateurs et suppression des données' : '5. User Rights & Data Deletion'}
          </h2>
          <p>{isFr ? 'Vous gardez le plein contrôle de vos données :' : 'You have complete control over your data:'}</p>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400">
            <li>
              <strong>{isFr ? 'Suppression des voyages :' : 'Deleting Trips:'}</strong>{' '}
              {isFr
                ? 'Vous pouvez supprimer n’importe quel voyage à tout moment directement dans l’application depuis le menu des paramètres du voyage en choisissant « Supprimer le voyage ». Cela supprime le voyage localement et dans le nuage.'
                : 'You can delete any trip at any time directly in the app by selecting the trip settings menu and choosing “Delete Trip”. This removes the trip locally and from cloud storage.'}
            </li>
            <li>
              <strong>{isFr ? 'Suppression du compte :' : 'Account Deletion:'}</strong>{' '}
              {isFr ? (
                <>
                  Vous pouvez supprimer définitivement votre compte et effacer toutes les données infonuagiques associées directement dans l’application via Paramètres &rarr; Préférences en choisissant « Supprimer le compte et effacer les données infonuagiques ». Cela supprime immédiatement et définitivement votre profil utilisateur, vos voyages et vos listes dans Cloud Firestore ainsi que votre dossier d’authentification. En solution de rechange, vous pouvez écrire à notre équipe de soutien à{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-bold underline">csmappholdings@gmail.com</a>{' '}
                  depuis votre adresse inscrite pour une suppression manuelle.
                </>
              ) : (
                <>
                  You can permanently delete your account and erase all associated cloud data directly within the app at any time by opening Settings &rarr; Preferences and selecting &ldquo;Delete Account &amp; Erase Cloud Data&rdquo;. This immediately and permanently deletes your user profile, trips, and luggage checklists in Cloud Firestore, and permanently deletes your authentication record. Alternatively, you can email our support team at{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-bold underline">csmappholdings@gmail.com</a>{' '}
                  from your registered email address as a fallback, and we will manually process permanent deletion.
                </>
              )}
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '6. Protection des enfants' : '6. Children’s Privacy'}
          </h2>
          <p className="text-xs">
            {isFr
              ? 'GateReady est un outil de voyage grand public et n’est pas destiné aux enfants de moins de 13 ans. Nous ne recueillons pas sciemment de renseignements personnels auprès d’enfants de moins de 13 ans.'
              : 'GateReady is a general audience travel utility and is not directed at or intended for children under the age of 13. We do not knowingly collect personal information from children under 13.'}
          </p>
        </section>

        <section className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {isFr ? '7. Contact pour la protection de la vie privée' : '7. Contact for Privacy Questions'}
          </h2>
          <p className="text-xs">
            {isFr
              ? 'Pour toute question concernant cette politique de confidentialité, vos droits ou le traitement de vos données, communiquez avec notre responsable à :'
              : 'For questions about this Privacy Policy, your rights, or data handling, contact our designated privacy contact at:'}
          </p>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1 font-mono">
            <div>{isFr ? 'Exploitant : CSM App Holdings' : 'Owner: CSM App Holdings'}</div>
            <div>
              {isFr ? 'Contact soutien et vie privée : ' : 'Support & Privacy Contact: '}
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
