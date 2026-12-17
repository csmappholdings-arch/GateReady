import React from 'react';
import { PageLayout } from './PageLayout';
import { ShieldCheck, Lock, CreditCard, Database, Mail, Clock } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const SecurityPage: React.FC = () => {
  const { isFr, isZh, pick } = useLanguage();

  return (
    <PageLayout pathname="/security">
      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <Clock className="w-4 h-4 text-purple-600" />
        <span>
          {pick(
            'Last updated: October 24, 2026',
            'Dernière mise à jour : 24 octobre 2026',
            '最近更新：2026年10月24日'
          )}
        </span>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick(
            'Security & Data Safeguards at GateReady',
            'Sécurité et protection des données chez GateReady',
            'GateReady 安全与数据保护措施'
          )}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300">
          {isZh ? (
            <>
              在 GateReady（由 <strong>CSM App Holdings</strong> 运营），我们的系统架构围绕数据最小化、客户端隔离与行业标准安全实践设计。
            </>
          ) : isFr ? (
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
            <span>
              {pick(
                'Local Browser Isolation for Guests',
                'Isolation locale pour les invités',
                '访客本地浏览器隔离'
              )}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {pick(
              'When you use GateReady without creating an account, your packing lists and luggage calculations remain exclusively on your device in browser localStorage. No database records or logs are created on external servers.',
              'Lorsque vous utilisez GateReady sans compte, vos listes de bagages et calculs de poids demeurent exclusivement sur votre appareil dans le stockage local (localStorage). Aucun enregistrement n’est créé sur des serveurs externes.',
              '当您未注册登录直接以访客身份使用 GateReady 时，您的打包清单与行李重量计算仅保存在您个人设备的浏览器 localStorage 中，不会在外部服务器上产生任何数据库记录或日志。'
            )}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
            <Lock className="w-5 h-5 text-purple-600" />
            <span>
              {pick(
                'Firebase Authentication Security',
                'Sécurité d’authentification Firebase',
                'Firebase 身份认证安全'
              )}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {pick(
              'Registered accounts utilize Firebase Authentication with mandatory email verification. All authentication sessions use short-lived, cryptographically signed JSON Web Tokens (JWT) transmitted strictly over encrypted HTTPS/TLS channels.',
              'Les comptes inscrits utilisent Firebase Authentication avec vérification obligatoire par courriel. Toutes les sessions reposent sur des jetons JWT chiffrés transmis exclusivement par canaux HTTPS/TLS.',
              '注册账户采用 Firebase Authentication 并强制邮箱验证。所有会话均使用经过加密签名的短期 JSON Web Token（JWT），并严格通过 HTTPS/TLS 加密通道传输。'
            )}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
            <CreditCard className="w-5 h-5 text-purple-600" />
            <span>
              {pick('PCI-DSS Compliant Payments', 'Paiements conformes PCI-DSS', '符合 PCI-DSS 标准的支付安全')}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isZh ? (
              <>
                所有订阅付款均由 <strong>Stripe</strong> 安全处理。GateReady 绝不会接收、记录或存储您的信用卡号、CVV 安全码或银行账户信息。
              </>
            ) : isFr ? (
              <>
                Tous les paiements d’abonnement sont traités de façon sécurisée par <strong>Stripe</strong>. GateReady ne reçoit, n’enregistre et ne conserve jamais vos numéros de carte ou codes CVV.
              </>
            ) : (
              <>
                All subscription payments are handled securely by <strong>Stripe</strong>. GateReady never receives, logs, or stores credit card numbers, CVVs, or bank details on our servers.
              </>
            )}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
            <ShieldCheck className="w-5 h-5 text-purple-600" />
            <span>
              {pick('Zero Data Brokerage', 'Aucun courtage de données', '绝不倒卖或变现用户数据')}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {pick(
              'We do not sell, rent, or monetize personal traveler data, trip itineraries, or packing contents to data brokers, advertising aggregators, or third parties.',
              'Nous ne vendons, ne louons et ne monnayons jamais les renseignements des voyageurs, vos itinéraires ou le contenu de vos bagages à des courtiers en données ou réseaux publicitaires.',
              '我们绝不向数据经纪商、广告聚合商或任何第三方出售、出租或变现旅客个人信息、行程安排或打包内容。'
            )}
          </p>
        </div>
      </section>

      {/* Reporting Vulnerabilities */}
      <section className="p-6 rounded-3xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
        <h3 className="font-bold text-slate-900 dark:text-white text-base">
          {pick(
            'Reporting Security Vulnerabilities',
            'Signaler une faille de sécurité',
            '报告安全漏洞'
          )}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {pick(
            'If you believe you have discovered a vulnerability, security bug, or data exposure within GateReady, please contact our security team immediately at:',
            'Si vous croyez avoir découvert une vulnérabilité, un bogue de sécurité ou une exposition de données dans GateReady, communiquez immédiatement avec notre équipe à :',
            '如果您发现 GateReady 存在安全漏洞、安全缺陷或潜在的数据暴露风险，请立即通过以下邮箱联系我们的安全团队：'
          )}
        </p>
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 flex items-center gap-2 font-bold text-purple-600 dark:text-purple-400 text-sm">
          <Mail className="w-4 h-4" />
          <a href="mailto:csmappholdings@gmail.com" className="hover:underline">csmappholdings@gmail.com</a>
        </div>
        <p className="text-xs text-slate-500">
          {pick(
            'We appreciate responsible disclosure and aim to acknowledge all security reports promptly.',
            'Nous apprécions la divulgation responsable et visons à accuser réception rapidement de tout signalement.',
            '我们非常感谢负责任的安全披露，并将尽快回复确认每一份安全报告。'
          )}
        </p>
      </section>
    </PageLayout>
  );
};
