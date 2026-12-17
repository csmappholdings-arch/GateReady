import React from 'react';
import { PageLayout } from './PageLayout';
import { Mail, Clock, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const ContactPage: React.FC = () => {
  const { isFr, isZh, pick, lPath } = useLanguage();

  return (
    <PageLayout pathname="/contact">
      {/* Last updated */}
      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <Clock className="w-4 h-4 text-purple-600" />
        <span>
          {pick(
            'Last updated: December 4, 2026',
            'Dernière mise à jour : 4 décembre 2026',
            '最近更新：2026年12月4日'
          )}
        </span>
      </div>

      {/* Intro */}
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick(
            'How to Contact GateReady Support',
            'Comment contacter le soutien GateReady',
            '如何联系 GateReady 支持团队'
          )}
        </h2>
        <p>
          {isZh ? (
            <>
              GateReady 由 <strong>CSM App Holdings</strong> 工程与产品团队直接开发并维护。我们致力于确保您的行李打包清单、重量计算与账户功能始终稳定可靠。
            </>
          ) : isFr ? (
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
              {pick('Sole Official Support Channel', 'Seul canal de soutien officiel', '唯一官方支持渠道')}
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
            {isZh ? (
              <>
                <strong>预计回复时间：</strong>我们通常会在数个工作日内回复所有来信。（暂不提供 24/7 在线客服或电话支持。）
              </>
            ) : isFr ? (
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
          {pick('What to Include When Writing to Us', 'Quoi inclure dans votre message', '来信建议附带的信息')}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {pick(
            'To help us resolve your issue or answer your question as quickly as possible, please include:',
            'Pour nous aider à résoudre votre problème ou à répondre le plus rapidement possible, veuillez indiquer :',
            '为了更快定位并解决您的问题，来信时请尽量提供以下信息：'
          )}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{pick('Account & Device Details', 'Compte et appareil utilisés', '账户与设备信息')}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'Your account email (if registered), whether you are on mobile or desktop, and your browser (Chrome, Safari, Firefox).',
                'L’adresse courriel de votre compte (le cas échéant), si vous utilisez un téléphone ou un ordinateur, et votre navigateur (Chrome, Safari, Firefox).',
                '您的注册邮箱（如有）、所用设备（手机或电脑）及浏览器类型（Chrome、Safari、Firefox 等）。'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{pick('Trip & Airline Involved', 'Voyage et transporteur concernés', '相关行程与航空公司')}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'The airline selected (e.g. Air Canada, WestJet, Delta), baggage type, and a short description of any fee or weight discrepancy.',
                'La compagnie sélectionnée (p. ex. Air Canada, WestJet, Delta), le type de bagage et une brève description de tout écart de frais ou de poids.',
                '所选航空公司（如 Air Canada、WestJet、Delta）、行李类型，以及费用或重量偏差的简要说明。'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{pick('Stripe Receipt or Invoice Number', 'Reçu Stripe ou numéro de facture', 'Stripe 收据或发票编号')}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'If requesting billing assistance or a 14-day refund, include the receipt or invoice number from your Stripe email.',
                'Pour toute demande liée à la facturation ou à un remboursement sous 14 jours, incluez le numéro de reçu ou de facture figurant sur votre courriel Stripe.',
                '如需账单协助或申请 14 天内退款，请附上 Stripe 邮件中的收据编号或发票号。'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{pick('Screenshots or Error Text', 'Captures d’écran ou message d’erreur', '页面截图或报错文本')}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'A quick screenshot or paste of any error message helps us diagnose and fix issues right away.',
                'Une capture d’écran ou le texte exact d’une erreur nous permet de diagnostiquer et de corriger la situation rapidement.',
                '附上截图或完整报错信息有助于我们快速定位并修复问题。'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Company Record */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Building2 className="w-5 h-5 text-purple-600" />
          <span>{pick('Company Information', 'Renseignements sur l’entreprise', '运营主体信息')}</span>
        </h2>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
          <div>
            <strong>{pick('Operating Company:', 'Entreprise exploitante :', '运营公司：')}</strong> CSM App Holdings
          </div>
          <div>
            <strong>{pick('Official Website:', 'Site officiel :', '官方网站：')}</strong> gateready.ca
          </div>
          <div>
            <strong>{pick('Support Email:', 'Courriel de soutien :', '支持邮箱：')}</strong> csmappholdings@gmail.com
          </div>
          <div>
            <strong>{pick('Privacy Officer:', 'Responsable de la vie privée :', '隐私负责人：')}</strong>{' '}
            {pick(
              'Privacy Officer — the person responsible for personal information at CSM App Holdings (',
              'Responsable de la protection des renseignements personnels — la personne responsable des renseignements personnels chez CSM App Holdings (',
              '隐私保护负责人 — CSM App Holdings 个人信息合规负责人（'
            )}
            <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 underline font-semibold">
              csmappholdings@gmail.com
            </a>
            {isZh ? '）' : ')'}
          </div>
        </div>
      </section>

      {/* Quick Navigation Links */}
      <section className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {pick('Related Legal & Product Information', 'Pages légales et produit connexes', '相关法律条款与产品信息')}
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <a href={lPath('/about')} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-purple-600 inline-flex items-center gap-1 font-medium">
            <span>{pick('About GateReady', 'À propos de GateReady', '关于 GateReady')}</span>
            <ArrowRight className="w-3 h-3" />
          </a>
          <a href={lPath('/privacy')} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-purple-600 inline-flex items-center gap-1 font-medium">
            <span>{pick('Privacy Policy', 'Politique de confidentialité', '隐私政策')}</span>
            <ArrowRight className="w-3 h-3" />
          </a>
          <a href={lPath('/terms')} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-purple-600 inline-flex items-center gap-1 font-medium">
            <span>{pick('Terms of Service', 'Conditions d’utilisation', '服务条款')}</span>
            <ArrowRight className="w-3 h-3" />
          </a>
          <a href={lPath('/faq')} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-purple-600 inline-flex items-center gap-1 font-medium">
            <span>{pick('Frequently Asked Questions', 'Foire aux questions', '常见问题')}</span>
            <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </section>
    </PageLayout>
  );
};
