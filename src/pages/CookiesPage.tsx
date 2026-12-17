import React from 'react';
import { PageLayout } from './PageLayout';
import { Database, Cookie, ShieldCheck, Trash2, Mail, Clock } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const CookiesPage: React.FC = () => {
  const { isFr, isZh, pick } = useLanguage();

  return (
    <PageLayout pathname="/cookies">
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

      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick(
            'How GateReady Uses Cookies & Local Storage',
            'Utilisation des témoins et du stockage local',
            'GateReady 如何使用 Cookie 与本地存储'
          )}
        </h2>
        <p>
          {isZh ? (
            <>
              在 GateReady（由 <strong>CSM App Holdings</strong> 运营），我们坚持数据最小化原则，不使用任何第三方跨站追踪 Cookie 对您的浏览行为进行画像。本页面说明我们所使用的本地存储与必要凭证机制及原因。
            </>
          ) : isFr ? (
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
          <span>
            {pick(
              '1. Browser Local Storage (Essential)',
              '1. Stockage local du navigateur (essentiel)',
              '1. 浏览器本地存储（必要功能）'
            )}
          </span>
        </h2>
        <p>
          {pick(
            "GateReady uses your browser's local web storage (localStorage) to allow full offline and guest packing capability without requiring an upfront account:",
            'GateReady utilise le stockage web local (localStorage) de votre navigateur pour offrir des listes invité et hors ligne sans exiger la création préalable d’un compte :',
            'GateReady 使用浏览器本地存储（localStorage），让您无需预先注册账户即可直接使用访客与离线行李打包功能：'
          )}
        </p>
        <div className="space-y-2.5 pt-1">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
            <div className="font-bold text-slate-900 dark:text-white font-mono">gateready_trips_data_v2</div>
            <p className="text-slate-600 dark:text-slate-400">
              {pick(
                'Stores your active trip destinations, airlines, luggage tare weights, and packed item lists directly inside your browser. This data never leaves your device unless you create an account to sync it.',
                'Enregistre vos destinations actives, transporteurs, poids à vide (tare) et articles emballés directement dans votre navigateur. Ces données ne quittent jamais votre appareil sauf si vous créez un compte pour la synchronisation infonuagique.',
                '将您的出行目的地、所选航空公司、行李箱空箱自重（皮重）及打包物品清单直接保存在本地浏览器中。除非您注册并登录账户开启云端同步，否则这些数据绝不会离开您的设备。'
              )}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
            <div className="font-bold text-slate-900 dark:text-white font-mono">gateready_preferences</div>
            <p className="text-slate-600 dark:text-slate-400">
              {pick(
                'Stores your interface preferences such as pounds (lbs) vs kilograms (kg), Fahrenheit (°F) vs Celsius (°C), and dismissal states of informative notices.',
                'Enregistre vos préférences d’interface telles que livres (lb) vs kilogrammes (kg), Fahrenheit (°F) vs Celsius (°C) et langue préférée.',
                '记录您的界面偏好设置，例如磅（lb）与公斤（kg）、华氏度（°F）与摄氏度（°C）、首选语言及提示框关闭状态。'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Cookies & Tokens */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Cookie className="w-5 h-5 text-purple-600" />
          <span>
            {pick(
              '2. Authentication & Payment Tokens',
              '2. Jetons d’authentification et de paiement',
              '2. 身份认证与支付会话令牌'
            )}
          </span>
        </h2>
        <ul className="list-disc list-inside space-y-2 text-xs">
          <li>
            <strong>
              {pick('Firebase Authentication:', 'Authentification Firebase :', 'Firebase 身份认证：')}
            </strong>{' '}
            {pick(
              'If you sign up or log in, Firebase stores a secure JSON Web Token (JWT) in browser session storage or essential local storage to maintain your authenticated session.',
              'Lorsque vous vous inscrivez ou vous connectez, Firebase enregistre un jeton JWT sécurisé dans le stockage de session ou le stockage local essentiel pour maintenir votre session active.',
              '当您注册或登录账户时，Firebase 会在浏览器会话存储或必要本地存储中写入加密 JWT 令牌，用于维持您的安全登录状态。'
            )}
          </li>
          <li>
            <strong>{pick('Stripe Checkout:', 'Paiement Stripe :', 'Stripe 结账支付：')}</strong>{' '}
            {pick(
              'When purchasing a subscription, Stripe sets secure, encrypted cookies necessary to handle the payment transaction, verify fraud prevention, and complete order processing.',
              'Lors de l’achat d’un abonnement, Stripe dépose des témoins chiffrés indispensables au traitement du paiement, à la prévention de la fraude et au suivi de la commande.',
              '在购买订阅方案时，Stripe 会设置必要的加密安全 Cookie，以完成交易处理、反欺诈校验和订单确认。'
            )}
          </li>
        </ul>
      </section>

      {/* Advertising & Analytics Notice */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-purple-600" />
          <span>
            {pick(
              '3. Advertising & Analytics Cookies',
              '3. Témoins publicitaires et analytiques',
              '3. 广告与分析类 Cookie'
            )}
          </span>
        </h2>
        <p className="text-xs">
          {pick(
            'GateReady sets no analytics or advertising cookies today (no behavioral ad networks or analytics tracking cookies are active without your consent). If analytics or advertising is ever introduced in the future, we will update this policy and have a consent mechanism in place before any such cookie is set.',
            'GateReady ne déploie aucun témoin analytique ni aucun témoin publicitaire aujourd’hui (aucun suivi comportemental ni témoin de mesure n’est actif sans votre consentement). Si des témoins analytiques ou publicitaires étaient un jour introduits, nous mettrions à jour cette politique et mettrions en place un mécanisme de consentement explicite avant qu’un tel témoin ne soit déposé.',
            'GateReady 目前不放置任何分析类或广告类 Cookie（在未获您明确同意前，不存在行为广告网络或统计追踪 Cookie）。如果未来引入分析统计或广告功能，我们将在设置任何相关 Cookie 之前更新本政策并提供明确的授权同意机制。'
          )}
        </p>
      </section>

      {/* Managing & Clearing */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-red-500" />
          <span>
            {pick('4. How to Clear Local Storage', '4. Comment effacer le stockage local', '4. 如何清除本地存储')}
          </span>
        </h2>
        <p className="text-xs">
          {isZh ? (
            <>
              您可以随时在应用设置中删除单个行程，或通过浏览器的网站数据设置（例如 Chrome 设置 &gt; 隐私和安全 &gt; 网站数据）清除 <code>gateready.ca</code> 的全部本地数据与偏好。
            </>
          ) : isFr ? (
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
        <p>
          {pick(
            'Questions about our cookies or storage practices? Contact:',
            'Des questions sur nos témoins ou notre gestion du stockage ? Écrivez à :',
            '对我们的 Cookie 或本地存储方式有疑问？请联系：'
          )}
        </p>
        <div className="flex items-center gap-1.5 font-bold text-purple-600 dark:text-purple-400">
          <Mail className="w-4 h-4" />
          <a href="mailto:csmappholdings@gmail.com" className="hover:underline">csmappholdings@gmail.com</a>
        </div>
      </section>
    </PageLayout>
  );
};
