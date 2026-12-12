import React, { useState } from 'react';
import { PageLayout } from './PageLayout';
import { ChevronDown, Mail, Clock, HelpCircle } from 'lucide-react';
import { MAIN_FAQS, POPULAR_BAGGAGE_FAQS } from '../data/faqData';
import { MAIN_FAQS_FR, POPULAR_BAGGAGE_FAQS_FR } from '../i18n/faqFr';
import { useLanguage } from '../i18n/LanguageContext';

function renderAnswerText(answer: string, privacyHref: string): React.ReactNode {
  const email = 'csmappholdings@gmail.com';
  const privacyEnRegex = /^Privacy Policy \(\/privacy\/?\)$/;
  const privacyFrRegex = /^Politique de confidentialité \(\/fr\/privacy\/?\)$/;
  const tokenRegex = new RegExp(
    `(${email.replace(/\./g, '\\.')}|Privacy Policy \\(/privacy/?\\)|Politique de confidentialité \\(/fr/privacy/?\\)|/(?:fr/)?(?:airlines/[a-z0-9-]+|personal-item-checker|baggage-fee-calculator|carry-on-checker|tsa-liquids-checker|tare-weight|outfit-calculator|packing-list-7-day)/)`,
    'g'
  );
  const parts = answer.split(tokenRegex);
  return (
    <p>
      {parts.map((part, idx) => {
        if (part === email) {
          return (
            <a key={idx} href={`mailto:${email}`} className="font-bold underline text-purple-600 dark:text-purple-400">
              {email}
            </a>
          );
        }
        if (privacyEnRegex.test(part)) {
          return (
            <a key={idx} href={privacyHref} className="font-bold underline text-purple-600 dark:text-purple-400">
              Privacy Policy
            </a>
          );
        }
        if (privacyFrRegex.test(part)) {
          return (
            <a key={idx} href={privacyHref} className="font-bold underline text-purple-600 dark:text-purple-400">
              Politique de confidentialité
            </a>
          );
        }
        if (part.startsWith('/') && part.endsWith('/')) {
          return (
            <a key={idx} href={part} className="font-bold underline text-purple-600 dark:text-purple-400">
              {part}
            </a>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </p>
  );
}

export const FaqPage: React.FC = () => {
  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set([0]));
  const { isFr, lPath } = useLanguage();
  const faqs = isFr ? MAIN_FAQS_FR : MAIN_FAQS;
  const popularFaqs = isFr ? POPULAR_BAGGAGE_FAQS_FR : POPULAR_BAGGAGE_FAQS;
  const privacyHref = lPath('/privacy/');

  const toggle = (idx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  return (
    <PageLayout pathname="/faq/">
      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <Clock className="w-4 h-4 text-purple-600" />
        <span>{isFr ? 'Dernière mise à jour : 9 décembre 2026' : 'Last updated: December 9, 2026'}</span>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'Des réponses claires à vos questions de voyage' : 'Clear Answers to Traveler Questions'}
        </h2>
        <p>
          {isFr
            ? 'Consultez notre foire aux questions sur les fonctionnalités de GateReady, le calcul des limites de bagages, les dimensions d’articles personnels, l’essai gratuit de 7 jours et la sécurité du compte.'
            : "Browse our frequently asked questions regarding GateReady's features, baggage limit calculations, personal-item sizes, free trials, and account security."}
        </p>
      </section>

      <section className="space-y-3 pt-2">
        {faqs.map((faq, idx) => {
          const isOpen = openIndices.has(idx);
          return (
            <div
              key={idx}
              className={`rounded-2xl border transition-all ${
                isOpen
                  ? 'bg-purple-50/40 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/60 shadow-xs'
                  : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-purple-200'
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-bold text-slate-900 dark:text-white text-sm sm:text-base cursor-pointer"
                aria-expanded={isOpen}
              >
                <span>{faq.question}</span>
                <ChevronDown className={`w-5 h-5 text-purple-600 transition-transform shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed border-t border-purple-100/60 dark:border-purple-900/40">
                  {renderAnswerText(faq.answer, privacyHref)}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-purple-600 shrink-0" />
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {isFr ? 'Questions sur les bagages les plus posées' : 'Baggage questions people actually ask'}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {popularFaqs.map((item) => (
            <div
              key={item.id || item.question}
              id={item.id}
              className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{item.question}</h3>
              <div className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
                {renderAnswerText(item.answer, privacyHref)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="p-6 rounded-3xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="font-bold text-slate-900 dark:text-white text-base">
            {isFr ? 'Vous avez une question qui ne figure pas ici ?' : 'Have a question not listed here?'}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400">
            {isFr ? 'Notre équipe de soutien chez CSM App Holdings est prête à vous aider.' : 'Our support team at CSM App Holdings is ready to help.'}
          </div>
        </div>
        <a
          href={lPath('/contact/')}
          className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-2 whitespace-nowrap shadow-xs"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>{isFr ? 'Contacter le soutien' : 'Contact Support'}</span>
        </a>
      </section>
    </PageLayout>
  );
};
