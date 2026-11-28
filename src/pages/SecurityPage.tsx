import React from 'react';
import { PageLayout } from './PageLayout';
import { ShieldCheck, Lock, CreditCard, Database, Mail, Clock } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const SecurityPage: React.FC = () => {
  const { isFr } = useLanguage();

  return (
    <PageLayout pathname="/security">
      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <Clock className="w-4 h-4 text-purple-600" />
        <span>{isFr ? 'Dernière mise à jour : 24 octobre 2026' : 'Last updated: October 24, 2026'}</span>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'Sécurité et protection des données chez GateReady' : 'Security & Data Safeguards at GateReady'}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300">
          {isFr ? (
            <>
              Chez GateReady (exploité par <strong>CSM App Holdings</strong>), nos systèmes reposent sur la minimisation des données, l’isolation côté client et des mesures de sécurité reconnues.
            </>
          ) : (
            <>
              At GateReady (operated by <strong>CSM App Holdings</strong>), we design our systems around data minimalism, client-side isolation, and industry-standard security foundations.
            </>
          )}
        </p>
      </section>

      {/* 4 Pillars */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="p-5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
            <Database className="w-5 h-5 text-purple-600" />
            <span>{isFr ? 'Isolation locale pour les invités' : 'Local Browser Isolation for Guests'}</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isFr
              ? 'Lorsque vous utilisez GateReady sans compte, vos listes de bagages et calculs de poids demeurent exclusivement sur votre appareil dans le stockage local (localStorage). Aucun enregistrement n’est créé sur des serveurs externes.'
              : 'When you use GateReady without creating an account, your packing lists and luggage calculations remain exclusively on your device in browser localStorage. No database records or logs are created on external servers.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
            <Lock className="w-5 h-5 text-purple-600" />
            <span>{isFr ? 'Sécurité d’authentification Firebase' : 'Firebase Authentication Security'}</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isFr
              ? 'Les comptes inscrits utilisent Firebase Authentication avec vérification obligatoire par courriel. Toutes les sessions reposent sur des jetons JWT chiffrés transmis exclusivement par canaux HTTPS/TLS.'
              : 'Registered accounts utilize Firebase Authentication with mandatory email verification. All authentication sessions use short-lived, cryptographically signed JSON Web Tokens (JWT) transmitted strictly over encrypted HTTPS/TLS channels.'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
            <CreditCard className="w-5 h-5 text-purple-600" />
            <span>{isFr ? 'Paiements conformes PCI-DSS' : 'PCI-DSS Compliant Payments'}</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isFr ? (
              <>
                Tous les paiements d’abonnement sont traités par <strong>Lemon Squeezy</strong> à titre de marchand officiel. GateReady ne reçoit, n’enregistre et ne conserve jamais vos numéros de carte ou codes CVV.
              </>
            ) : (
              <>
                All subscription payments are handled by <strong>Lemon Squeezy</strong> as our Merchant of Record. GateReady never receives, logs, or stores credit card numbers, CVVs, or bank details on our servers.
              </>
            )}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
            <ShieldCheck className="w-5 h-5 text-purple-600" />
            <span>{isFr ? 'Aucun courtage de données' : 'Zero Data Brokerage'}</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isFr
              ? 'Nous ne vendons, ne louons et ne monnayons jamais les renseignements des voyageurs, vos itinéraires ou le contenu de vos bagages à des courtiers en données ou réseaux publicitaires.'
              : 'We do not sell, rent, or monetize personal traveler data, trip itineraries, or packing contents to data brokers, advertising aggregators, or third parties.'}
          </p>
        </div>
      </section>

      {/* Reporting Vulnerabilities */}
      <section className="p-6 rounded-3xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
        <h3 className="font-bold text-slate-900 dark:text-white text-base">
          {isFr ? 'Signaler une faille de sécurité' : 'Reporting Security Vulnerabilities'}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {isFr
            ? 'Si vous croyez avoir découvert une vulnérabilité, un bogue de sécurité ou une exposition de données dans GateReady, communiquez immédiatement avec notre équipe à :'
            : 'If you believe you have discovered a vulnerability, security bug, or data exposure within GateReady, please contact our security team immediately at:'}
        </p>
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 flex items-center gap-2 font-bold text-purple-600 dark:text-purple-400 text-sm">
          <Mail className="w-4 h-4" />
          <a href="mailto:csmappholdings@gmail.com" className="hover:underline">csmappholdings@gmail.com</a>
        </div>
        <p className="text-xs text-slate-500">
          {isFr
            ? 'Nous apprécions la divulgation responsable et visons à accuser réception rapidement de tout signalement.'
            : 'We appreciate responsible disclosure and aim to acknowledge all security reports promptly.'}
        </p>
      </section>
    </PageLayout>
  );
};
