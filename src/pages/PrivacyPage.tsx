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
  const { isFr, isZh, pick } = useLanguage();

  return (
    <PageLayout pathname="/privacy">
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
          <span>
            {pick(
              'Last updated: December 4, 2026',
              'Dernière mise à jour : 4 décembre 2026',
              '最近更新：2026年12月4日'
            )}
          </span>
          <span className="font-semibold text-purple-600 dark:text-purple-400">CSM App Holdings</span>
        </div>

        {/* Privacy at a Glance */}
        <section className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-2.5">
          <h2 className="text-sm sm:text-base font-black text-purple-950 dark:text-purple-100 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>{pick('Privacy at a Glance', 'La confidentialité en un coup d’œil', '隐私保护要点速览')}</span>
          </h2>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300">
            <li>
              <strong>{pick('Guest mode:', 'Mode invité :', '访客模式：')}</strong>{' '}
              {pick(
                'Without an account, your trips, bag weights, and checklists remain strictly in your browser’s local storage.',
                'Sans compte, vos voyages, poids et listes restent uniquement dans le stockage local de votre navigateur.',
                '未登录账户时，您的行程、行李重量与清单内容仅保存在本地浏览器存储中，绝不上传云端。'
              )}
            </li>
            <li>
              <strong>{pick('Accounts & sharing:', 'Comptes et partage :', '账户同步与同行共享：')}</strong>{' '}
              {pick(
                'Signed-in accounts sync trips, Travel Wallet entries, and companion-shared trips via Google Firebase.',
                'Les comptes inscrits synchronisent voyages, Portefeuille de voyage et listes partagées avec vos compagnons via Google Firebase.',
                '已登录账户通过 Google Firebase 同步行程、旅行证件夹条目及与旅伴共享的行程数据。'
              )}
            </li>
            <li>
              <strong>{pick('No data selling:', 'Aucune vente de données :', '绝不出售数据：')}</strong>{' '}
              {pick(
                'GateReady never sells, rents, or monetizes your personal information.',
                'GateReady ne vend, ne loue et ne monnaye jamais vos renseignements personnels.',
                'GateReady 绝不出售、出租或变现您的任何个人信息。'
              )}
            </li>
            <li>
              <strong>{pick('Transactional emails only:', 'Courriels transactionnels seulement :', '仅发送事务性提醒邮件：')}</strong>{' '}
              {pick(
                'When active, departure reminders are sent from alerts@gateready.ca via Resend — never marketing blasts.',
                'Lorsqu’activés, les rappels de départ sont envoyés depuis alerts@gateready.ca via Resend — jamais de publipostage.',
                '开启出发提醒后，通知邮件仅通过 Resend 从 alerts@gateready.ca 发送 — 绝不发送营销群发邮件。'
              )}
            </li>
            <li>
              <strong>{pick('Your rights:', 'Vos droits :', '您的隐私权利：')}</strong>{' '}
              {pick(
                'Request access, correction, or a portable copy via csmappholdings@gmail.com (answered within 30 days), or permanently delete your account anytime in Settings.',
                'Accédez à vos données, rectifiez-les ou demandez-en une copie transférable via csmappholdings@gmail.com (réponse sous 30 jours), ou supprimez votre compte immédiatement dans Paramètres.',
                '可随时发送邮件至 csmappholdings@gmail.com 申请查阅、更正或导出可携带副本（30 天内回复），也可随时在应用“设置”中一键永久删除账户。'
              )}
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {pick('1. Overview & Data Philosophy', '1. Aperçu et approche axée sur la vie privée', '1. 概述与隐私理念')}
          </h2>
          <p>
            {isZh ? (
              <>
                GateReady（<strong>gateready.ca</strong>）由 <strong>CSM App Holdings</strong> 运营，从架构之初即贯彻隐私优先原则。我们认为旅客无需提交多余个人信息即可规划打包行程。
              </>
            ) : isFr ? (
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
            {pick(
              'GateReady does not sell, rent, or monetize your personal data.',
              'GateReady ne vend, ne loue et ne monnaye jamais vos données personnelles.',
              'GateReady 绝不出售、出租或变现您的个人数据。'
            )}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {pick('2. What Data We Collect & Where It Lives', '2. Données recueillies et lieu de stockage', '2. 我们收集的数据及存储位置')}
          </h2>
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Database className="w-4 h-4 text-purple-600" />
                <span>{pick('Guest Visitors (Without an Account)', 'Visiteurs invités (sans compte)', '访客用户（未登录账户）')}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {isZh ? (
                  <>
                    当您在未注册账户的情况下使用 GateReady 时，您的全部行程记录、行李清单、物品重量和出发时间均仅保存在您自身浏览器的 HTML5 <strong>localStorage</strong> 本地存储中。访客行程<strong>不会</strong>备份至云端或发送给任何服务器。如您清空浏览器 Cookie 或网站数据，本地访客清单将被永久清除。
                  </>
                ) : isFr ? (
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
                <span>{pick('Registered Account Holders', 'Titulaires de compte inscrit', '已注册账户持有人')}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {pick(
                  'When you create a free GateReady account to sync across devices, we collect your email address and display name. Your saved trips and packing lists are securely synced via Google Firebase Cloud Firestore. We enforce email verification on password accounts to protect account integrity.',
                  'Lorsque vous créez un compte GateReady gratuit pour la synchronisation infonuagique entre appareils, nous recueillons votre adresse courriel et votre nom d’affichage. Vos voyages et listes de vérification sont synchronisés de manière sécurisée via Google Firebase Cloud Firestore. Nous exigeons la vérification par courriel sur les comptes à mot de passe pour protéger l’intégrité du compte.',
                  '当您创建免费的 GateReady 账户以进行多设备云端同步时，我们会收集您的邮箱地址和显示名称。您保存的行程与打包清单将通过 Google Firebase Cloud Firestore 安全同步。密码登录账户须完成邮箱验证，以确保账户安全。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Wallet className="w-4 h-4 text-amber-600" />
                <span>{pick('Travel Wallet Entries (Saved by You)', 'Portefeuille de voyage (renseignements saisis par vous)', '旅行证件夹（由您自行录入）')}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {pick(
                  'If you use the Travel Wallet, the details you choose to save—such as loyalty program numbers, Known Traveller / TSA PreCheck / NEXUS numbers, hotel and car rental accounts, passport identifiers or expiry dates, and booking references (PNRs)—are stored in your Google Firebase Cloud Firestore account and account-scoped browser localStorage when signed in, or strictly in your browser’s localStorage as a guest.',
                  'Si vous utilisez le Portefeuille de voyage, les renseignements que vous choisissez d’y enregistrer — tels que numéros de programmes de fidélité, numéros de voyageur connu (KTN / TSA PreCheck / NEXUS), comptes d’hôtels et de location d’auto, numéros ou dates d’expiration de passeport et références de réservation (PNR) — sont conservés dans votre compte Google Firebase Cloud Firestore et le stockage local lié à votre compte lorsque vous êtes connecté, ou uniquement dans le localStorage de votre navigateur en mode invité.',
                  '若您使用旅行证件夹，您主动保存的航司常旅客卡号、Known Traveller / TSA PreCheck / NEXUS 编号、酒店与租车会员号、护照备注及有效期以及预订编码（PNR），在登录状态下仅存放在您账户对应的 Google Firebase Cloud Firestore 与绑定账户的浏览器本地存储中；访客模式下则仅存于您本地浏览器。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600" />
                <span>{pick('Family & Companion Trip Sharing', 'Partage familial et entre compagnons', '家庭与同行旅伴共享')}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {pick(
                  'When you invite a family member or travel companion by email and they accept, we store the invitation record (member emails and account IDs) and the shared trip record in Cloud Firestore so both you and your accepted companions can view and edit your shared trips. Removing a companion immediately revokes their shared access.',
                  'Lorsque vous invitez un compagnon de voyage ou un membre de la famille par courriel et qu’il accepte l’invitation, nous conservons l’enregistrement du lien d’invitation (courriels et identifiants des comptes) ainsi que le dossier partagé du voyage dans Cloud Firestore afin que vous et les compagnons acceptés puissiez consulter et modifier ces voyages partagés. Le retrait de l’accès d’un compagnon met immédiatement fin à son accès partagé.',
                  '当您通过邮箱邀请家人或旅伴且对方接受后，我们会在 Cloud Firestore 中保存邀请关系记录（成员邮箱与账户 ID）及共享行程记录，以便双方查看和协同编辑共享行程。移除旅伴权限后，其共享访问权立即失效。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>{pick('Paid Subscriptions & Payment Information', 'Abonnements payants et renseignements de paiement', '付费订阅与支付信息')}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {isZh ? (
                  <>
                    所有支付交易、订阅扣费与发票均由我们的支付处理商 <strong>Stripe</strong> 直接处理。GateReady 与 CSM App Holdings 绝不会接收、处理或存储您的信用卡卡号或银行账户凭据。
                  </>
                ) : isFr ? (
                  <>
                    Tous les paiements, abonnements et factures sont traités directement par notre fournisseur de paiement, <strong>Stripe</strong>. GateReady et CSM App Holdings ne reçoivent, ne traitent ni ne conservent jamais vos numéros de carte de crédit ou coordonnées bancaires.
                  </>
                ) : (
                  <>
                    All payment processing, plan subscriptions, and invoices are handled directly by our payment processor, <strong>Stripe</strong>. GateReady and CSM App Holdings never receive, process, or store your credit card numbers or banking credentials.
                  </>
                )}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {pick('3. Local Storage & Session State', '3. Stockage local et état de session', '3. 本地存储与会话状态')}
          </h2>
          <p>
            {pick(
              'GateReady relies on local browser storage rather than advertising tracking cookies to remember your travel preferences across visits:',
              'GateReady s’appuie sur le stockage local du navigateur plutôt que sur des témoins de pistage publicitaire pour retenir vos préférences :',
              'GateReady 依赖本地浏览器存储而非广告追踪 Cookie 来记住您的使用偏好：'
            )}
          </p>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400">
            <li>
              <strong>{pick('Trip Manifests (gateready_trips_data_v2):', 'Listes de voyage (gateready_trips_data_v2) :', '行程清单 (gateready_trips_data_v2)：')}</strong>{' '}
              {pick(
                'Saves your active and archived packing lists locally on your device.',
                'Enregistre vos listes actives et archivées localement sur votre appareil.',
                '在您的设备本地保存进行中及已归档的行李清单。'
              )}
            </li>
            <li>
              <strong>{pick('Measurement Unit (gateready_weight_unit):', 'Unité de poids (gateready_weight_unit) :', '重量单位 (gateready_weight_unit)：')}</strong>{' '}
              {pick(
                'Remembers whether you prefer pounds (lbs) or kilograms (kg).',
                'Retient votre préférence entre livres (lb) et kilogrammes (kg).',
                '记住您偏好的磅（lb）或公斤（kg）显示设置。'
              )}
            </li>
            <li>
              <strong>{pick('Temperature Unit (gateready_temp_unit_v1):', 'Unité de température (gateready_temp_unit_v1) :', '温度单位 (gateready_temp_unit_v1)：')}</strong>{' '}
              {pick(
                'Remembers Fahrenheit (°F) or Celsius (°C).',
                'Retient Fahrenheit (°F) ou Celsius (°C).',
                '记住华氏度（°F）或摄氏度（°C）偏好。'
              )}
            </li>
            <li>
              <strong>{pick('Dark Mode (gateready_dark_mode):', 'Mode sombre (gateready_dark_mode) :', '深色模式 (gateready_dark_mode)：')}</strong>{' '}
              {pick(
                'Stores your visual theme preference.',
                'Mémorise votre thème visuel préféré.',
                '保存您的深色/浅色视觉主题偏好。'
              )}
            </li>
            <li>
              <strong>{pick('Referral Attribution (gateready_referred_by_code):', 'Attribution de parrainage (gateready_referred_by_code) :', '邀请推荐归因 (gateready_referred_by_code)：')}</strong>{' '}
              {pick(
                'Stores an incoming referral code so friends receive their free Platinum month upon signup.',
                'Enregistre un code de parrainage entrant afin que vos proches reçoivent leur mois Platinum gratuit à l’inscription.',
                '保存推荐邀请码，确保受邀好友注册后获得 1 个月免费 Platinum 权益。'
              )}
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {pick('4. Third-Party Service Providers', '4. Fournisseurs de services tiers', '4. 第三方基础设施服务商')}
          </h2>
          <p>
            {pick(
              'We work with the following third-party service providers to operate GateReady:',
              'Nous faisons appel aux fournisseurs de services infonuagiques suivants pour exploiter GateReady :',
              '我们委托以下基础设施与云服务商协同运行 GateReady：'
            )}
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
            <li>
              <strong>Google Firebase:</strong>{' '}
              {pick(
                'User authentication, secure session token handling, and Cloud Firestore database storage for synced trips, Travel Wallet entries, and companion sharing.',
                'Authentification des comptes, gestion sécurisée des jetons de session et base de données infonuagique Cloud Firestore (voyages synchronisés, Portefeuille de voyage et partage entre compagnons).',
                '用于账户登录认证、安全会话令牌管理，以及行程、旅行证件夹和旅伴共享的 Cloud Firestore 云端数据库存储。'
              )}
            </li>
            <li>
              <strong>Stripe:</strong>{' '}
              {pick(
                'Secure payment card processing, subscription billing, receipts, and tax compliance.',
                'Traitement sécurisé des paiements par carte, facturation des abonnements, gestion des reçus et conformité fiscale.',
                '安全处理银行卡支付、订阅计费、电子收据生成及税务合规处理。'
              )}
            </li>
            <li>
              <strong>Cloudflare:</strong>{' '}
              {pick(
                'Hosts the GateReady website and application routes and runs the scheduled departure-reminder service; processes technical request data (such as IP addresses and HTTP request metadata) needed to deliver the service securely and reliably.',
                'Héberge le site Web et les fonctions applicatives GateReady et exécute le service planifié des rappels de départ ; traite les données techniques de requête (telles que les adresses IP et en-têtes HTTP) nécessaires pour diffuser le service de façon sécuritaire et fiable.',
                '托管 GateReady 网站与应用路由并运行定时出发提醒服务；在提供安全可靠访问时处理必要的技术请求元数据（如 IP 地址和 HTTP 请求头）。'
              )}
            </li>
            <li>
              <strong>Resend:</strong>{' '}
              {pick(
                'Sends transactional departure-reminder emails (and packing list emails you request); receives your recipient email address and the trip departure details needed to compose and deliver those emails.',
                'Achemine les courriels transactionnels de rappel de départ (et les listes de bagages envoyées par courriel à votre demande) ; reçoit votre adresse courriel et les renseignements de départ du voyage nécessaires à la rédaction et à l’envoi de ces messages.',
                '用于发送事务性出发提醒邮件及您主动请求的打包清单邮件；仅接收生成和投递邮件所需的收件人邮箱及出发日程摘要。'
              )}
            </li>
          </ul>
          <div className="p-3.5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-900/60 text-xs">
            <span className="font-bold text-purple-900 dark:text-purple-200">
              {pick('Notice on Future Advertising: ', 'Avis concernant la publicité future : ', '关于未来展示广告的说明：')}
            </span>
            <span className="text-purple-800 dark:text-purple-300">
              {pick(
                'If display advertising is introduced in the future, this policy will be updated prior to deployment to disclose third-party advertising cookies, network tracking, and opt-out options.',
                'Si de la publicité est introduite ultérieurement, cette politique sera mise à jour avant le déploiement pour détailler les témoins publicitaires, les réseaux partenaires et les options de retrait.',
                '如果未来引入展示广告，我们将在上线前提前更新本政策，详细披露第三方广告 Cookie、广告网络追踪机制及退订选项。'
              )}
            </span>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-purple-600 shrink-0" />
            <span>
              {pick(
                '5. Transactional & Departure-Reminder Emails',
                '5. Courriels transactionnels et rappels de départ',
                '5. 事务性邮件与出发提醒通知'
              )}
            </span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isZh ? (
              <>
                当已登录账户为包含日期的行程开启邮件提醒后，GateReady 将在出发前指定节点（<strong>14 天、7 天、3 天与 24 小时</strong>）通过 <strong>Resend</strong> 从 <strong>alerts@gateready.ca</strong> 发送严格的<strong>事务性邮件</strong>。这些邮件仅包含您的行程出发准备度与行李提醒 — 我们绝不会利用出发提醒发送营销促销或订阅通讯。
              </>
            ) : isFr ? (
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
            {isZh ? (
              <>
                <strong>如何停止接收提醒：</strong>您可以随时在应用顶部导航栏点击铃铛图标进入 <strong>出发提醒 → 偏好设置</strong> 关闭邮件提醒，也可以归档/删除对应行程或删除账户。若您致信 <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 underline font-semibold">csmappholdings@gmail.com</a>，我们仅使用您的邮箱回复并解决支持、退款或隐私请求。
              </>
            ) : isFr ? (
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
            {pick('6. Your Rights & Data Deletion', '6. Vos droits et suppression des données', '6. 您的权利与数据删除')}
          </h2>
          <p>
            {pick(
              'You have complete control over your personal information:',
              'Vous gardez le contrôle sur vos renseignements personnels :',
              '您对自身个人信息享有完全控制权：'
            )}
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
            <li>
              <strong>{pick('Access, Correction & Portable Copy:', 'Accès, rectification et copie transférable :', '访问、更正与可携副本：')}</strong>{' '}
              {isZh ? (
                <>
                  您可以使用注册账户邮箱发送请求至{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-bold underline">csmappholdings@gmail.com</a>
                  ，申请查阅、更正或导出个人信息的电子副本，我们将在 <strong>30 天</strong>内回复。
                </>
              ) : isFr ? (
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
              <strong>{pick('Deleting Trips:', 'Suppression des voyages :', '删除单个行程：')}</strong>{' '}
              {pick(
                'You can delete any trip at any time directly in the app by selecting the trip settings menu and choosing “Delete Trip”. This removes the trip locally and from Cloud Firestore.',
                'Vous pouvez supprimer n’importe quel voyage à tout moment directement dans l’application depuis le menu des paramètres du voyage en choisissant « Supprimer le voyage ». Cela supprime le voyage localement et dans Cloud Firestore.',
                '您可以随时在应用内行程设置菜单中选择“删除行程”，立即从本地浏览器与 Cloud Firestore 云端清除该行程。'
              )}
            </li>
            <li>
              <strong>{pick('Account Deletion:', 'Suppression du compte :', '永久删除账户：')}</strong>{' '}
              {isZh ? (
                <>
                  您可以随时在应用内打开 <strong>设置 &rarr; 偏好设置</strong> 并选择 <strong>“删除账户并清除云端数据”</strong>，系统将立即且不可逆地删除您的用户资料、行程、旅行证件夹条目、Cloud Firestore 清单及认证账户。此外，您也可通过注册邮箱致信{' '}
                  <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-bold underline">csmappholdings@gmail.com</a>
                  ，由人工协助完成永久删除。
                </>
              ) : isFr ? (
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
            <span>{pick('7. Retention', '7. Conservation des données', '7. 数据留存期限')}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {pick(
              'We keep account data only for as long as your account exists or as needed to provide the GateReady service and respond to your requests. Guest data lives exclusively in your own browser and is never stored on GateReady servers. Deleting a trip or deleting your account removes that data from active systems immediately and permanently.',
              'Nous conservons les renseignements associés à votre compte uniquement tant que votre compte existe ou dans la mesure nécessaire pour fournir le service et répondre à vos demandes. Les données en mode invité demeurent exclusivement dans votre navigateur et ne sont jamais conservées sur les serveurs de GateReady. La suppression d’un voyage ou de votre compte efface ces données des systèmes actifs de manière immédiate et définitive.',
              '我们仅在您的账户存续期间或为提供 GateReady 服务及回应请求所需的时间内保留账户数据。访客模式数据仅保存在您自己的浏览器内，绝不会上传至 GateReady 服务器。删除行程或删除账户后，相关数据将立即从活跃系统中永久清除。'
            )}
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <MapPinOff className="w-5 h-5 text-purple-600 shrink-0" />
            <span>{pick('8. Location', '8. Localisation', '8. 地理位置隐私')}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {pick(
              'GateReady does not track, collect, or store your device’s geographic location.',
              'GateReady ne suit, ne recueille et ne conserve jamais la position géographique de votre appareil.',
              'GateReady 绝不追踪、采集或存储您设备的地理位置信息。'
            )}
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-600 shrink-0" />
            <span>{pick('9. Cross-Border Processing', '9. Traitement transfrontalier', '9. 跨境数据处理')}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {pick(
              'Our named service providers (Google Firebase, Stripe, Cloudflare, and Resend) process and store personal information in Canada and/or the United States (and across their global network infrastructure where required to route requests). When personal information is processed outside your home province, territory, or country, it may be subject to the laws of that jurisdiction, including lawful access by courts or authorities there.',
              'Nos fournisseurs désignés (Google Firebase, Stripe, Cloudflare et Resend) traitent et conservent les renseignements personnels au Canada et/ou aux États-Unis (ainsi que sur leur infrastructure réseau mondiale requise pour acheminer les requêtes). Lorsque des renseignements personnels sont traités à l’extérieur de votre province, territoire ou pays de résidence, ils peuvent être assujettis aux lois de ce territoire, y compris aux demandes d’accès légitimes des tribunaux ou autorités qui s’y trouvent.',
              '上述合作服务商（Google Firebase、Stripe、Cloudflare 与 Resend）会在加拿大和/或美国（以及为路由请求所必需的全球边缘节点）处理并存储个人信息。当个人信息在您所在司法管辖区之外处理时，可能适用当地法律法规（包括当地法院或监管机构的合法调取请求）。'
            )}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {pick('10. Children’s Privacy', '10. Protection des enfants', '10. 未成年人隐私保护')}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {pick(
              'GateReady is a general-audience travel utility and is not directed at or intended for children under the age of 13. In Quebec, a user under the age of 14 must have a parent or guardian’s consent before providing personal information or creating an account. We do not knowingly collect personal information from children below these thresholds without required consent; if we learn that we have inadvertently collected personal information from a child without required consent, we will promptly delete it upon notice to csmappholdings@gmail.com.',
              'GateReady est un outil de voyage grand public et n’est pas destiné aux enfants de moins de 13 ans. Au Québec, tout utilisateur âgé de moins de 14 ans doit obtenir le consentement d’un parent ou d’un titulaire de l’autorité parentale avant de fournir des renseignements personnels ou de créer un compte. Nous ne recueillons pas sciemment de renseignements personnels auprès d’enfants sous ces seuils sans le consentement requis ; si nous apprenons qu’un enfant nous a fourni des renseignements personnels sans autorisation, nous les supprimerons rapidement sur demande à csmappholdings@gmail.com.',
              'GateReady 是一款面向大众的出行工具，不以 13 岁以下儿童为服务对象（在加拿大魁北克省，未满 14 岁须取得家长或监护人同意方可提供个人信息或注册账户）。我们不会在未经必要监护人同意的情况下故意收集低于上述年龄门槛的儿童数据；如您发现存在未获授权收集的情形，请致信 csmappholdings@gmail.com，我们将立即核实并删除。'
            )}
          </p>
        </section>

        <section className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {pick('11. Privacy Officer & Contact', '11. Responsable de la vie privée et contact', '11. 隐私负责人与联系方式')}
          </h2>
          <p className="text-xs">
            {pick(
              'For questions about this Privacy Policy, your privacy rights, or data handling, contact our designated Privacy Officer at:',
              'Pour toute question concernant cette politique de confidentialité, vos droits ou le traitement de vos données, communiquez avec notre responsable désigné :',
              '如您对本隐私政策、您的隐私权利或数据处理有任何疑问，请联系我们的隐私保护负责人：'
            )}
          </p>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
            <div className="font-bold text-slate-900 dark:text-white">
              {pick(
                'Privacy Officer — the person responsible for personal information at CSM App Holdings',
                'Responsable de la protection des renseignements personnels — la personne responsable des renseignements personnels chez CSM App Holdings',
                '隐私保护负责人 — CSM App Holdings 个人信息保护合规负责人'
              )}
            </div>
            <div>{pick('Owner: CSM App Holdings', 'Exploitant : CSM App Holdings', '运营主体：CSM App Holdings')}</div>
            <div className="font-mono">
              {pick('Privacy & Support Email: ', 'Courriel vie privée et soutien : ', '隐私与支持邮箱：')}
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
