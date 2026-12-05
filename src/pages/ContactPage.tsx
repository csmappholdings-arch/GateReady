import React from 'react';
import { PageLayout } from './PageLayout';
import { Mail, Clock, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const ContactPage: React.FC = () => {
  const { isFr, lPath } = useLanguage();

  return (
    <PageLayout pathname="/contact">
      {/* Last updated */}
      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <Clock className="w-4 h-4 text-purple-600" />
        <span>{isFr ? 'Dernière mise à jour : 4 décembre 2026' : 'Last updated: December 4, 2026'}</span>
      </div>

      {/* Intro */}
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'Comment contacter le soutien GateReady' : 'How to Contact GateReady Support'}
        </h2>
        <p>
          {isFr ? (
            <>
              GateReady est conçu et pris en charge directement par l’équipe produit et d’ingénierie de <strong>CSM App Holdings</strong>. Nous veillons à ce que vos listes de vérification des bagages, vos calculs de poids et les fonctions de votre compte fonctionnent de façon fiable.
            </>
          ) : (
            <>
              GateReady is developed and supported directly by the engineering and product team at <strong>CSM App Holdings</strong>. We are committed to making sure your packing lists, luggage calculations, and account features work reliably.
            </>
          )}
        </p>
      </section>

      {/* Primary Contact Card */}
      <section className="p-6 rounded-3xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-sm">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
              {isFr ? 'Seul canal de soutien officiel' : 'Sole Official Support Channel'}
            </div>
            <a
              href="mailto:csmappholdings@gmail.com"
              className="text-lg sm:text-xl font-black text-slate-900 dark:text-white hover:text-purple-600 transition-colors underline decoration-purple-400/50 underline-offset-4"
            >
              csmappholdings@gmail.com
            </a>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <Clock className="w-4 h-4 text-purple-600 shrink-0" />
          <span>
            {isFr ? (
              <>
                <strong>Délai de réponse prévu :</strong> Nous répondons généralement à toutes les demandes en quelques jours ouvrables. (Nous n’offrons pas de clavardage en direct 24/7 ni de soutien téléphonique).
              </>
            ) : (
              <>
                <strong>Expected response time:</strong> We aim to reply to all inquiries within a few business days. (We do not offer 24/7 live chat or phone support).
              </>
            )}
          </span>
        </div>
      </section>

      {/* What to include */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'Quoi inclure dans votre message' : 'What to Include When Writing to Us'}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {isFr
            ? 'Pour nous aider à résoudre votre problème ou à répondre le plus rapidement possible, veuillez indiquer :'
            : 'To help us resolve your issue or answer your question as quickly as possible, please include:'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{isFr ? 'Compte et appareil utilisés' : 'Account & Device Details'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'L’adresse courriel de votre compte (le cas échéant), si vous utilisez un téléphone ou un ordinateur, et votre navigateur (Chrome, Safari, Firefox).'
                : 'Your account email (if registered), whether you are on mobile or desktop, and your browser (Chrome, Safari, Firefox).'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{isFr ? 'Voyage et transporteur concernés' : 'Trip & Airline Involved'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'La compagnie sélectionnée (p. ex. Air Canada, WestJet, Delta), le type de bagage et une brève description de tout écart de frais ou de poids.'
                : 'The airline selected (e.g. Air Canada, WestJet, Delta), baggage type, and a short description of any fee or weight discrepancy.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{isFr ? 'Reçu Stripe ou numéro de facture' : 'Stripe Receipt or Invoice Number'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Pour toute demande liée à la facturation ou à un remboursement sous 14 jours, incluez le numéro de reçu ou de facture figurant sur votre courriel Stripe.'
                : 'If requesting billing assistance or a 14-day refund, include the receipt or invoice number from your Stripe email.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{isFr ? 'Captures d’écran ou message d’erreur' : 'Screenshots or Error Text'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Une capture d’écran ou le texte exact d’une erreur nous permet de diagnostiquer et de corriger la situation rapidement.'
                : 'A quick screenshot or paste of any error message helps us diagnose and fix issues right away.'}
            </p>
          </div>
        </div>
      </section>

      {/* Company Record */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Building2 className="w-5 h-5 text-purple-600" />
          <span>{isFr ? 'Renseignements sur l’entreprise' : 'Company Information'}</span>
        </h2>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
          <div>
            <strong>{isFr ? 'Entreprise exploitante :' : 'Operating Company:'}</strong> CSM App Holdings
          </div>
          <div>
            <strong>{isFr ? 'Site officiel :' : 'Official Website:'}</strong> gateready.ca
          </div>
          <div>
            <strong>{isFr ? 'Courriel de soutien :' : 'Support Email:'}</strong> csmappholdings@gmail.com
          </div>
          <div>
            <strong>{isFr ? 'Responsable de la vie privée :' : 'Privacy Officer:'}</strong>{' '}
            {isFr
              ? 'Responsable de la protection des renseignements personnels — la personne responsable des renseignements personnels chez CSM App Holdings ('
              : 'Privacy Officer — the person responsible for personal information at CSM App Holdings ('}
            <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 underline font-semibold">
              csmappholdings@gmail.com
            </a>
            {')'}
          </div>
        </div>
      </section>

      {/* Quick Navigation Links */}
      <section className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {isFr ? 'Pages légales et produit connexes' : 'Related Legal & Product Information'}
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <a href={lPath('/about')} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-purple-600 inline-flex items-center gap-1 font-medium">
            <span>{isFr ? 'À propos de GateReady' : 'About GateReady'}</span>
            <ArrowRight className="w-3 h-3" />
          </a>
          <a href={lPath('/privacy')} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-purple-600 inline-flex items-center gap-1 font-medium">
            <span>{isFr ? 'Politique de confidentialité' : 'Privacy Policy'}</span>
            <ArrowRight className="w-3 h-3" />
          </a>
          <a href={lPath('/terms')} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-purple-600 inline-flex items-center gap-1 font-medium">
            <span>{isFr ? 'Conditions d’utilisation' : 'Terms of Service'}</span>
            <ArrowRight className="w-3 h-3" />
          </a>
          <a href={lPath('/faq')} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-purple-600 inline-flex items-center gap-1 font-medium">
            <span>{isFr ? 'Foire aux questions' : 'Frequently Asked Questions'}</span>
            <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </section>
    </PageLayout>
  );
};
