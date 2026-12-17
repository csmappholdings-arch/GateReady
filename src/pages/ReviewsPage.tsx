import React from 'react';
import { PageLayout } from './PageLayout';
import { MessageSquare, ArrowRight, Plane } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const ReviewsPage: React.FC = () => {
  const { isFr, isZh, pick, lPath } = useLanguage();

  return (
    <PageLayout pathname="/reviews">
      <section className="text-center py-8 space-y-6 max-w-xl mx-auto">
        <div className="w-16 h-16 rounded-3xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto shadow-sm">
          <MessageSquare className="w-8 h-8" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick('Verified Traveler Reviews', 'Avis vérifiés de voyageurs', '已核验旅客评价')}
        </h2>

        {/* Required Standby Copy */}
        <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
          {isZh ? (
            <>
              当 GateReady 积累足够的已核验用户后，真实旅客的评价将展示于此。想成为首批分享者吗？欢迎免费创建行程，并将您的使用反馈发送至{' '}
              <a href="mailto:csmappholdings@gmail.com" className="font-bold text-purple-600 dark:text-purple-400 underline hover:text-purple-700">
                csmappholdings@gmail.com
              </a>。
            </>
          ) : isFr ? (
            <>
              Les avis de vrais voyageurs apparaîtront ici dès que GateReady comptera suffisamment d’utilisateurs vérifiés. Vous souhaitez être parmi les premiers ? Créez un voyage gratuit et partagez votre avis à{' '}
              <a href="mailto:csmappholdings@gmail.com" className="font-bold text-purple-600 dark:text-purple-400 underline hover:text-purple-700">
                csmappholdings@gmail.com
              </a>.
            </>
          ) : (
            <>
              Reviews from real travelers will appear here once GateReady has enough verified users. Want to be one of the first? Create a free trip and tell us what you think at{' '}
              <a href="mailto:csmappholdings@gmail.com" className="font-bold text-purple-600 dark:text-purple-400 underline hover:text-purple-700">
                csmappholdings@gmail.com
              </a>.
            </>
          )}
        </div>

        <div className="pt-2">
          <a
            href={lPath('/')}
            className="h-11 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-md shadow-purple-600/30 transition-all"
          >
            <Plane className="w-4 h-4" />
            <span>{pick('Create a Free Trip', 'Créer un voyage gratuit', '免费创建行程')}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>
    </PageLayout>
  );
};
