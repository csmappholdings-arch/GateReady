import React from 'react';
import { PageLayout } from './PageLayout';
import { Database, Cookie, ShieldCheck, Trash2, Mail, Clock } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const CookiesPage: React.FC = () => {
  const { isFr } = useLanguage();

  return (
    <PageLayout pathname="/cookies">
      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <Clock className="w-4 h-4 text-purple-600" />
        <span>{isFr ? 'Dernière mise à jour : 4 décembre 2026' : 'Last updated: December 4, 2026'}</span>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'Utilisation des témoins et du stockage local' : 'How GateReady Uses Cookies & Local Storage'}
        </h2>
        <p>
          {isFr ? (
            <>
              Chez GateReady (exploité par <strong>CSM App Holdings</strong>), nous privilégions la minimisation des données. Nous n’utilisons aucun témoin de pistage tiers pour profiler votre navigation sur d’autres sites. Cette page explique quels mécanismes de stockage nous utilisons et pourquoi.
            </>
          ) : (
            <>
              At GateReady (operated by <strong>CSM App Holdings</strong>), we prioritize data minimalism. We do not use third-party tracking cookies to profile your browsing across other websites. This page explains what storage mechanisms we use and why.
            </>
          )}
        </p>
      </section>

      {/* Browser Local Storage */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Database className="w-5 h-5 text-purple-600" />
          <span>{isFr ? '1. Stockage local du navigateur (essentiel)' : '1. Browser Local Storage (Essential)'}</span>
        </h2>
        <p>
          {isFr
            ? 'GateReady utilise le stockage web local (localStorage) de votre navigateur pour offrir des listes invité et hors ligne sans exiger la création préalable d’un compte :'
            : "GateReady uses your browser's local web storage (localStorage) to allow full offline and guest packing capability without requiring an upfront account:"}
        </p>
        <div className="space-y-2.5 pt-1">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
            <div className="font-bold text-slate-900 dark:text-white font-mono">gateready_trips_data_v2</div>
            <p className="text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Enregistre vos destinations actives, transporteurs, poids à vide (tare) et articles emballés directement dans votre navigateur. Ces données ne quittent jamais votre appareil sauf si vous créez un compte pour la synchronisation infonuagique.'
                : 'Stores your active trip destinations, airlines, luggage tare weights, and packed item lists directly inside your browser. This data never leaves your device unless you create an account to sync it.'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
            <div className="font-bold text-slate-900 dark:text-white font-mono">gateready_preferences</div>
            <p className="text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Enregistre vos préférences d’interface telles que livres (lb) vs kilogrammes (kg), Fahrenheit (°F) vs Celsius (°C) et langue préférée.'
                : 'Stores your interface preferences such as pounds (lbs) vs kilograms (kg), Fahrenheit (°F) vs Celsius (°C), and dismissal states of informative notices.'}
            </p>
          </div>
        </div>
      </section>

      {/* Cookies & Tokens */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Cookie className="w-5 h-5 text-purple-600" />
          <span>{isFr ? '2. Jetons d’authentification et de paiement' : '2. Authentication & Payment Tokens'}</span>
        </h2>
        <ul className="list-disc list-inside space-y-2 text-xs">
          <li>
            <strong>{isFr ? 'Authentification Firebase :' : 'Firebase Authentication:'}</strong>{' '}
            {isFr
              ? 'Lorsque vous vous inscrivez ou vous connectez, Firebase enregistre un jeton JWT sécurisé dans le stockage de session ou le stockage local essentiel pour maintenir votre session active.'
              : 'If you sign up or log in, Firebase stores a secure JSON Web Token (JWT) in browser session storage or essential local storage to maintain your authenticated session.'}
          </li>
          <li>
            <strong>{isFr ? 'Paiement Lemon Squeezy :' : 'Lemon Squeezy Checkout:'}</strong>{' '}
            {isFr
              ? 'Lors de l’achat d’un abonnement, Lemon Squeezy dépose des témoins chiffrés indispensables au traitement du paiement, à la prévention de la fraude et au suivi de la commande.'
              : 'When purchasing a subscription, Lemon Squeezy sets secure, encrypted cookies necessary to handle the payment transaction, verify fraud prevention, and complete order processing.'}
          </li>
        </ul>
      </section>

      {/* Advertising & Analytics Notice */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-purple-600" />
          <span>{isFr ? '3. Témoins publicitaires et analytiques' : '3. Advertising & Analytics Cookies'}</span>
        </h2>
        <p className="text-xs">
          {isFr
            ? 'GateReady ne déploie aucun témoin analytique ni aucun témoin publicitaire aujourd’hui (aucun suivi comportemental ni témoin de mesure n’est actif sans votre consentement). Si des témoins analytiques ou publicitaires étaient un jour introduits, nous mettrions à jour cette politique et mettrions en place un mécanisme de consentement explicite avant qu’un tel témoin ne soit déposé.'
            : 'GateReady sets no analytics or advertising cookies today (no behavioral ad networks or analytics tracking cookies are active without your consent). If analytics or advertising is ever introduced in the future, we will update this policy and have a consent mechanism in place before any such cookie is set.'}
        </p>
      </section>

      {/* Managing & Clearing */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-red-500" />
          <span>{isFr ? '4. Comment effacer le stockage local' : '4. How to Clear Local Storage'}</span>
        </h2>
        <p className="text-xs">
          {isFr ? (
            <>
              Vous pouvez supprimer tous vos voyages et préférences à tout moment dans les paramètres de l’application ou en effaçant les données du site <code>gateready.ca</code> dans les réglages de votre navigateur.
            </>
          ) : (
            <>
              You can delete all stored trips and preferences at any time by deleting individual trips within the app settings, or by clearing your browser&apos;s site data for <code>gateready.ca</code> via your browser settings (e.g. Chrome Settings &gt; Privacy &amp; Security &gt; Site Data).
            </>
          )}
        </p>
      </section>

      {/* Contact */}
      <section className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
        <p>{isFr ? 'Des questions sur nos témoins ou notre gestion du stockage ? Écrivez à :' : 'Questions about our cookies or storage practices? Contact:'}</p>
        <div className="flex items-center gap-1.5 font-bold text-purple-600 dark:text-purple-400">
          <Mail className="w-4 h-4" />
          <a href="mailto:csmappholdings@gmail.com" className="hover:underline">csmappholdings@gmail.com</a>
        </div>
      </section>
    </PageLayout>
  );
};
