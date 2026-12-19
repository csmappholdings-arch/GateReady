import React from 'react';
import { PageLayout } from './PageLayout';
import {
  ShieldCheck,
  Scale,
  CreditCard,
  RefreshCw,
  AlertCircle,
  Mail,
  Ban,
  Clock,
  HardDrive,
  QrCode
} from 'lucide-react';
import { TRIAL_TERMS_EXACT, TRIAL_DROP_NOTE } from '../data/planEntitlements';
import { TRIAL_TERMS_EXACT_FR, TRIAL_DROP_NOTE_FR } from '../i18n/faqFr';
import { TRIAL_TERMS_EXACT_ZH, TRIAL_DROP_NOTE_ZH } from '../i18n/faqZh';
import { getPlanDefinitionsForLang } from '../i18n/appFr';
import { useLanguage } from '../i18n/LanguageContext';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT, TOTAL_AIRLINE_POLICY_ENTRIES } from '../data/airlineGuidesData';

export const TermsPage: React.FC = () => {
  const { lang, isFr, isZh, pick, lPath } = useLanguage();
  const plans = getPlanDefinitionsForLang(lang);
  const trialTerms = isZh ? TRIAL_TERMS_EXACT_ZH : isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;
  const trialDrop = isZh ? TRIAL_DROP_NOTE_ZH : isFr ? TRIAL_DROP_NOTE_FR : TRIAL_DROP_NOTE;

  return (
    <PageLayout pathname="/terms">
      {/* Date */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500 font-medium">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-purple-600" />
          <span>
            {pick(
              'Last updated: December 7, 2026',
              'Dernière mise à jour : 7 décembre 2026',
              '最近更新：2026年12月7日'
            )}
          </span>
        </div>
        <span className="font-semibold text-purple-600 dark:text-purple-400">CSM App Holdings</span>
      </div>

      {/* 1. Agreement to Terms */}
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick('1. Agreement to Terms', '1. Acceptation des conditions', '1. 条款接受')}
        </h2>
        <p>
          {isZh ? (
            <>
              本服务条款（“本条款”）约束您对 <strong>CSM App Holdings</strong> 所提供 <strong>GateReady</strong>（域名 <strong>gateready.ca</strong>）的访问与使用。访问或使用 GateReady 即表示您同意受本条款约束。如您不同意其中任何条款，请停止使用本服务。
            </>
          ) : isFr ? (
            <>
              Les présentes conditions d’utilisation (&laquo; Conditions &raquo;) régissent votre accès à <strong>GateReady</strong> (accessible sur <strong>gateready.ca</strong>), exploité par <strong>CSM App Holdings</strong>. En accédant à GateReady ou en l’utilisant, vous acceptez d’être lié par ces Conditions. Si vous êtes en désaccord avec une partie de ces Conditions, vous devez cesser d’utiliser le service.
            </>
          ) : (
            <>
              These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of <strong>GateReady</strong> (accessible at <strong>gateready.ca</strong>), provided by <strong>CSM App Holdings</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;). By accessing or using GateReady, you agree to be bound by these Terms. If you disagree with any part of these Terms, you must discontinue use of the service.
            </>
          )}
        </p>
      </section>

      {/* 2. Planning Estimates vs Official Carrier Authority */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Scale className="w-5 h-5 text-purple-600" />
          <span>
            {pick(
              '2. Planning Estimates & Official Carrier Authority',
              '2. Estimations de planification et autorité des transporteurs',
              '2. 行前规划估算与航司官方最终规则'
            )}
          </span>
        </h2>
        <p>
          {isZh ? (
            <>
              GateReady 仅作为自助式个人行李打包清单、重量模拟与行前准备规划工具提供服务。GateReady 所展示的行李费用、登机箱尺寸限制、重量阈值、空箱自重（皮重）扣除、护照有效期缓冲提醒以及随身液体安检核对结果，均属于<strong>源自航空公司公开费率表及机场安检公开指引的参考估算值</strong>。我们的航司参考库涵盖 <strong>{TOTAL_AIRLINE_POLICY_ENTRIES} 条政策条目（包含 {ACTIVE_AIRLINE_COUNT} 家在飞航空公司及 {ARCHIVED_AIRLINE_COUNT} 家历史归档条目——Spirit Airlines，已于 2026年5月2日停飞，仅保留作历史参考）</strong>。
            </>
          ) : isFr ? (
            <>
              GateReady est fourni strictement à titre d’outil personnel autonome de préparation des bagages, de modélisation du poids et de planification avant le départ. Les frais de bagages, dimensions des gabarits en cabine, plafonds de poids, déductions de poids à vide (tare), avis de validité de passeport et vérifications de la règle des liquides affichés dans GateReady sont <strong>des estimations de planification tirées de tableaux tarifaires publiés par les transporteurs et de guides publics de sûreté aéroportuaire</strong>. Notre répertoire de référence comprend <strong>{TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes couvrant {ACTIVE_AIRLINE_COUNT} transporteurs actifs ainsi que {ARCHIVED_AIRLINE_COUNT} guide historique archivé (Spirit Airlines, qui a cessé ses vols le 2 mai 2026)</strong>, conservé à titre de référence uniquement.
            </>
          ) : (
            <>
              GateReady is provided strictly as a self-service personal packing, weight modeling, and travel-readiness planning tool. Baggage fees, carry-on sizer dimensions, weight thresholds, tare weight deductions, passport buffer notices, and carry-on liquids rule checks displayed within GateReady are <strong>planning estimates derived from published airline fee tables and public airport security guidance</strong>. Our airline reference directory covers <strong>{TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries spanning {ACTIVE_AIRLINE_COUNT} active carriers plus {ARCHIVED_AIRLINE_COUNT} archived historical airline guide (Spirit Airlines, which ceased flight operations May 2, 2026)</strong>, preserved strictly for historical reference.
            </>
          )}
        </p>
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-xs space-y-2">
          <div className="font-bold flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {pick(
                'Carrier Tariff & Security Authority Notice',
                'Avis relatif aux tarifs des transporteurs et à la sûreté aéroportuaire',
                '承运人运价与机场安检权责声明'
              )}
            </span>
          </div>
          <p className="leading-relaxed">
            {pick(
              'Airlines and transport operators frequently modify luggage allowances, dynamic fare-family fees, route and seasonal pricing, codeshare operating-carrier rules, currency conversions, and overweight or oversize surcharges without notice. Likewise, airport security officers (including TSA in the United States, CATSA in Canada, and international screening authorities) exercise sole authority over screening clearance. GateReady does not guarantee carrier fee totals, airport check-in acceptance, or security screening clearance. You remain solely responsible for verifying current rules directly with your operating carrier and official screening authorities prior to departure.',
              'Les compagnies aériennes et transporteurs modifient fréquemment leurs franchises de bagages, frais selon la famille tarifaire, tarification saisonnière ou par itinéraire, règles du transporteur exploitant en partage de code, conversions de devises et suppléments pour excédent de poids ou de format sans préavis. De même, les agents de sûreté aéroportuaire (dont la TSA aux États-Unis, l’ACSTA au Canada et les autorités internationales) détiennent l’autorité exclusive au contrôle de sûreté. GateReady ne garantit ni le montant final des frais, ni l’acceptation à l’enregistrement, ni le passage au contrôle de sûreté. Vous demeurez seul responsable de vérifier les règles en vigueur directement auprès de votre transporteur exploitant et des autorités officielles avant le départ.',
              '航空公司及承运方可能会在未事先通知的情况下随时调整行李额度、票价类型收费、航线及季节性费率、代码共享实际承运人规则、汇率换算以及超重/超大附加费。同样，机场安检人员（包括美国 TSA、加拿大 CATSA 及各国安检机构）对现场放行拥有最终决定权。GateReady 不对航司最终收费总额、机场值机收运结果或安检放行结果作任何保证；出发前请务必直接向实际承运航空公司与官方安检机构核实最新规定。'
            )}
          </p>
        </div>
      </section>

      {/* 3. Plans, Subscriptions, Free Trial, Refunds & Cancellation */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-purple-600" />
          <span>
            {pick(
              '3. Plans, Subscriptions, 7-Day Free Trial & Refunds',
              '3. Forfaits, abonnements, essai gratuit de 7 jours et remboursements',
              '3. 方案、订阅、7 天免费试用与退款'
            )}
          </span>
        </h2>
        <p>
          {pick(
            'GateReady offers a free starter tier alongside optional paid recurring subscriptions billed monthly or annually in Canadian dollars (CA$ / CAD):',
            'GateReady propose un forfait de départ gratuit ainsi que des abonnements payants facultatifs facturés mensuellement ou annuellement en dollars canadiens ($ CA / CAD) :',
            'GateReady 提供免费入门方案以及按月或按年以加元（CA$ / CAD）计费的可选付费订阅方案：'
          )}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div className="font-bold text-slate-900 dark:text-white">
              {isZh
                ? `Free Starter (CA${plans.FREE.formattedMonthly})`
                : isFr
                  ? `Free (${plans.FREE.formattedMonthly} CA)`
                  : `Free Starter (CA${plans.FREE.formattedMonthly})`}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {plans.FREE.features.join(isZh ? '、' : ', ')}
              {isZh ? '。无需绑定银行卡。' : isFr ? '. Aucune carte requise.' : '. No credit card required.'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40">
            <div className="font-bold text-purple-900 dark:text-purple-200">
              {isZh
                ? `Silver（CA${plans.SILVER.formattedMonthly}/月 或 CA${plans.SILVER.formattedYearly}/年）`
                : isFr
                  ? `Silver (${plans.SILVER.formattedMonthly} CA/mois ou ${plans.SILVER.formattedYearly} CA/an)`
                  : `Silver (CA${plans.SILVER.formattedMonthly}/mo or CA${plans.SILVER.formattedYearly}/yr)`}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {plans.SILVER.features.join(isZh ? '、' : ', ')}
              {isZh ? '。' : '.'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
            <div className="font-bold text-amber-900 dark:text-amber-200">
              {isZh
                ? `Gold（CA${plans.GOLD.formattedMonthly}/月 或 CA${plans.GOLD.formattedYearly}/年）— 最受欢迎`
                : isFr
                  ? `Gold (${plans.GOLD.formattedMonthly} CA/mois ou ${plans.GOLD.formattedYearly} CA/an) — Le plus populaire`
                  : `Gold (CA${plans.GOLD.formattedMonthly}/mo or CA${plans.GOLD.formattedYearly}/yr) — Most Popular`}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {plans.GOLD.features.join(isZh ? '、' : ', ')}
              {isZh ? '。' : '.'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/40">
            <div className="font-bold text-indigo-900 dark:text-indigo-200">
              {isZh
                ? `Platinum（CA${plans.PLATINUM.formattedMonthly}/月 或 CA${plans.PLATINUM.formattedYearly}/年）`
                : isFr
                  ? `Platinum (${plans.PLATINUM.formattedMonthly} CA/mois ou ${plans.PLATINUM.formattedYearly} CA/an)`
                  : `Platinum (CA${plans.PLATINUM.formattedMonthly}/mo or CA${plans.PLATINUM.formattedYearly}/yr)`}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {plans.PLATINUM.features.join(isZh ? '、' : ', ')}
              {isZh ? '。' : '.'}
            </div>
          </div>
        </div>

        <div className="space-y-2.5 pt-2 text-xs leading-relaxed">
          <p>
            {pick(
              'Free Starter accounts include Smart Luggage Scales, TSA 3-1-1 & CATSA liquids checks, 63-country Cash-or-Card guides, Travel Wallet, Boeing 737 Cabin Intel preview, and watermarked QR/PDF previews. Silver unlocks unlimited bags, suitcase tare deduction, suggest-first Rebalance Bags, Return Trip Repack, Packing Presets, all 10 aircraft families, and clean unwatermarked QR/PDF exports; Gold adds 2 travelers, unlimited active trips, and companion sync; Platinum adds unlimited family sharing across all your devices.',
              'Les comptes gratuits comprennent les jauges de poids intelligentes, la vérification des liquides TSA 3-1-1 / ACSTA, les guides de paiement Argent comptant ou carte (63 pays), le Portefeuille de voyage, un aperçu Infos cabine (Boeing 737) et les aperçus filigranés des étiquettes QR et PDF. Silver débloque les bagages illimités, la déduction du poids à vide (tare), le rééquilibrage sur suggestion, le repaquetage retour, les modèles d’emballage, les 10 familles d’appareils et les exportations QR/PDF haute résolution sans filigrane ; Gold ajoute 2 voyageurs, les voyages illimités et la synchronisation compagnon ; Platinum ajoute le partage familial pour un nombre illimité de voyageurs sur tous vos appareils.',
              'Free Starter 免费账户包含智能重量仪表、TSA 3-1-1 与 CATSA 液体规则核对、63 国现金/刷卡支付指南、旅行证件夹、Boeing 737 客舱预览以及带水印的二维码/PDF 预览。Silver 解锁不限行李件数、空箱自重（皮重）扣除、建议式重新分配行李优化、返程重装、打包预设、全部 10 款客机系列以及无水印高清二维码/PDF 导出；Gold 增加 2 位旅客、不限进行中行程及旅伴云端同步；Platinum 支持在所有设备上为不限人数家庭成员共享。'
            )}
          </p>
          <p>
            <strong>
              {pick(
                '7-Day Free Platinum Trial & Automatic Revert to Free: ',
                'Essai Platinum gratuit de 7 jours et retour automatique au forfait Free : ',
                '7 天免费 Platinum 试用及到期自动转回 Free 方案：'
              )}
            </strong>
            {trialTerms}{' '}
            {pick(
              'Because no payment card is collected to begin a free account or trial, you will never be charged automatically at trial end.',
              'Comme aucune carte de paiement n’est recueillie pour démarrer un compte gratuit ou un essai, vous ne serez jamais facturé automatiquement à la fin de l’essai.',
              '由于开启免费账户或 7 天试用无需填写任何银行卡信息，试用结束绝不会自动扣款。'
            )}{' '}
            {trialDrop}{' '}
            {pick(
              'All trips, bags, and packing checklists you created remain stored in your account.',
              'Tous les voyages, bagages et listes de vérification que vous avez créés demeurent conservés dans votre compte.',
              '您创建的所有行程、行李与打包清单均会完整保留在您的账户中。'
            )}
          </p>
          <p>
            <strong>
              {pick(
                'Payment Processing & Recurring Billing: ',
                'Fournisseur de paiement et facturation récurrente : ',
                '支付处理与周期自动续费：'
              )}
            </strong>
            {isZh ? (
              <>
                所有付费订阅（Silver、Gold 与 Platinum — 月付或年付）均以加元（CA$ / CAD）计费，并由 <strong>Stripe</strong> 安全处理。付费订阅将按您选择的计费周期自动续订，直至取消。GateReady 不接收也不存储您的完整银行卡号。
              </>
            ) : isFr ? (
              <>
                Tous les abonnements payants (Silver, Gold et Platinum — mensuels ou annuels) sont facturés en dollars canadiens ($ CA / CAD) et traités de façon sécurisée par <strong>Stripe</strong>. Les abonnements payants se renouvellent automatiquement selon l’intervalle choisi jusqu’à leur annulation. GateReady ne reçoit ni ne conserve jamais vos numéros complets de carte de paiement.
              </>
            ) : (
              <>
                All paid subscriptions (Silver, Gold, and Platinum — monthly or annual) are billed in Canadian dollars (CA$ / CAD) and processed securely by <strong>Stripe</strong>. Paid subscriptions renew automatically at the selected billing interval until canceled. GateReady does not receive or store your full payment card numbers.
              </>
            )}
          </p>
          <p>
            <strong>{pick('14-Day Money-Back Guarantee: ', 'Garantie de remboursement de 14 jours : ', '14 天退款保证：')}</strong>
            {isZh ? (
              <>
                每笔 Silver、Gold 或 Platinum 付费订单均享有完整的 14 天退款保证。若您在购买后 14 天内出于任何原因感到不满意，请使用您的账户邮箱或附上 Stripe 收据邮件致信{' '}
                <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  csmappholdings@gmail.com
                </a>
                ，我们将通过 Stripe 为您办理 100% 全额退款（通常 3–5 个工作日到账）。详见{' '}
                <a href={lPath('/refunds')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  退款政策
                </a>
                。
              </>
            ) : isFr ? (
              <>
                Chaque achat Silver, Gold ou Platinum est couvert par une garantie complète de remboursement de 14 jours. Si vous n’êtes pas satisfait pour quelque raison que ce soit dans les 14 jours suivant l’achat, écrivez à{' '}
                <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  csmappholdings@gmail.com
                </a>{' '}
                en indiquant votre courriel de compte ou votre reçu Stripe pour recevoir un remboursement à 100 % via Stripe (habituellement en 3 à 5 jours ouvrables). Consultez notre{' '}
                <a href={lPath('/refunds')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  Politique de remboursement
                </a>{' '}
                pour tous les détails.
              </>
            ) : (
              <>
                Every paid Silver, Gold, or Platinum checkout is covered by a full 14-day money-back guarantee. If you are unsatisfied for any reason within 14 days of purchase, email{' '}
                <a href="mailto:csmappholdings@gmail.com" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  csmappholdings@gmail.com
                </a>{' '}
                with your account email address or Stripe receipt for a 100% refund processed via Stripe (typically within 3 to 5 business days). See our{' '}
                <a href={lPath('/refunds')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  Refund Policy
                </a>{' '}
                for details.
              </>
            )}
          </p>
          <p>
            <strong>{pick('Cancellation: ', 'Annulation : ', '取消订阅：')}</strong>
            {pick(
              'You may cancel recurring renewals at any time from your Account menu → Manage subscription (Stripe Billing Portal) inside GateReady, via your Stripe email receipt, or by emailing csmappholdings@gmail.com. Upon cancellation, renewals stop immediately and your paid plan benefits remain active through the end of your current paid billing period.',
              'Vous pouvez annuler le renouvellement automatique à tout moment depuis le menu Compte → Gérer l’abonnement (portail de facturation Stripe) dans GateReady, via votre reçu courriel Stripe ou en écrivant à csmappholdings@gmail.com. Dès l’annulation, les renouvellements cessent immédiatement et vos avantages demeurent actifs jusqu’à la fin de la période déjà payée.',
              '您可以随时通过 GateReady 应用内“账户菜单 → 管理订阅（Stripe 账单门户）”、Stripe 收据邮件或联系 csmappholdings@gmail.com 取消自动续费。取消后下周期不再扣款，您的付费方案权益将继续保留至当前已付费周期结束。'
            )}
          </p>
          <p>
            <strong>{pick('Account Suspension & Termination: ', 'Suspension et résiliation du compte : ', '账户暂停与终止：')}</strong>
            {pick(
              'CSM App Holdings may suspend or terminate an account that breaches these Terms or abuses the service (such as automated scraping, fraud, or circumventing security or plan safeguards). Your right to delete your own account at any time remains unchanged under Section 4 and our Privacy Policy.',
              'CSM App Holdings peut suspendre ou résilier un compte qui enfreint les présentes Conditions ou fait un usage abusif du service (tel que l’extraction automatisée, la fraude ou le contournement des mesures de sécurité ou limites de forfait). Votre droit de supprimer votre propre compte à tout moment demeure inchangé conformément à la section 4 et à notre Politique de confidentialité.',
              '如账户违反本条款或存在滥用行为（如自动化批量抓取、欺诈或绕过安全与方案限制），CSM App Holdings 保留暂停或终止该账户的权利。您在第 4 节与隐私政策项下随时自行删除账户的权利不受影响。'
            )}
          </p>
        </div>
      </section>

      {/* 4. Guest Storage & Registered Account Sync */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-purple-600" />
          <span>
            {pick(
              '4. Guest Local Storage vs. Cloud Account Sync',
              '4. Stockage local invité vs synchronisation infonuagique',
              '4. 访客本地存储与云端账户同步'
            )}
          </span>
        </h2>
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            <strong>
              {pick(
                'Guest Sessions (Browser localStorage Only): ',
                'Sessions invitées (localStorage navigateur uniquement) : ',
                '访客会话（仅限浏览器 localStorage）：'
              )}
            </strong>
            {isZh ? (
              <>
                当您在未登录账户时使用 GateReady，您的行程、行李选型、重量及清单仅保存在当前浏览器的 <code>localStorage</code> 中，不会备份到云端服务器。清空浏览器缓存/Cookie、使用无痕窗口或更换设备均会导致未同步的访客数据永久清除。CSM App Holdings 对仅存本地的访客数据丢失不承担责任。
              </>
            ) : isFr ? (
              <>
                Lorsque vous utilisez GateReady sans vous connecter à un compte, vos voyages, choix de bagages, poids et listes de vérification sont enregistrés exclusivement dans le stockage <code>localStorage</code> de votre navigateur et ne sont pas sauvegardés sur des serveurs infonuagiques. Vider le stockage du navigateur, utiliser la navigation privée ou changer d’appareil effacera les données invitées non synchronisées. CSM App Holdings n’est pas responsable de la perte de données locales invitées.
              </>
            ) : (
              <>
                When you use GateReady without signing into an account, your trips, luggage selections, weights, and checklists are stored exclusively in your current browser&apos;s <code>localStorage</code> and are not backed up to cloud servers. Clearing browser storage or cookies, using private/incognito windows, or switching devices will permanently erase un-synced guest data. CSM App Holdings is not responsible for loss of guest-only browser data.
              </>
            )}
          </p>
          <p>
            <strong>{pick('Registered Accounts: ', 'Comptes inscrits : ', '注册账户：')}</strong>
            {isZh ? (
              <>
                创建免费的 GateReady 账户即可在已登录设备间通过 Google Firebase Cloud Firestore 开启个人云端同步。您随时可在 <strong>设置 &rarr; 偏好设置 &rarr; 删除账户并清除云端数据</strong> 中删除单个行程或永久注销账户与全部云端记录，详见{' '}
                <a href={lPath('/privacy')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  隐私政策
                </a>
                。
              </>
            ) : isFr ? (
              <>
                La création d’un compte GateReady gratuit active la synchronisation infonuagique personnelle via Google Firebase Cloud Firestore sur vos appareils connectés. Vous pouvez supprimer des voyages individuels ou effacer définitivement votre compte et toutes ses données infonuagiques à tout moment sous <strong>Paramètres &rarr; Préférences &rarr; Supprimer le compte et effacer les données infonuagiques</strong>, tel que décrit dans notre{' '}
                <a href={lPath('/privacy')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  Politique de confidentialité
                </a>.
              </>
            ) : (
              <>
                Creating a free GateReady account enables personal cloud synchronization via Google Firebase Cloud Firestore across your signed-in devices. You may delete individual trips or permanently erase your account and all cloud records at any time under <strong>Settings &rarr; Preferences &rarr; Delete Account &amp; Erase Cloud Data</strong>, as further described in our{' '}
                <a href={lPath('/privacy')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                  Privacy Policy
                </a>.
              </>
            )}
          </p>
        </div>
      </section>

      {/* 5. Privacy-Safe Emergency QR Recovery Tags */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <QrCode className="w-5 h-5 text-purple-600" />
          <span>
            {pick(
              '5. Emergency QR Recovery Tags & Feature Limitations',
              '5. Étiquettes de récupération QR et limites fonctionnelles',
              '5. 行李防丢二维码标签与功能限制'
            )}
          </span>
        </h2>
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            {pick(
              'GateReady allows eligible users to generate printable Emergency QR luggage tags encoding contact information (such as phone/WhatsApp or email) designed to omit your home street address to help protect your privacy while traveling. Free accounts may preview or face watermarked/tier restrictions, whereas Silver, Gold, and Platinum subscriptions unlock unwatermarked high-resolution printable tags.',
              'GateReady permet aux utilisateurs admissibles de générer des étiquettes de récupération QR imprimables encodant leurs coordonnées (téléphone/WhatsApp ou courriel) tout en omettant votre adresse civique résidentielle afin de protéger votre vie privée en voyage. Les comptes gratuits offrent un aperçu avec filigrane, tandis que les abonnements Silver, Gold et Platinum débloquent les étiquettes imprimables haute résolution sans filigrane.',
              'GateReady 支持符合条件的用户生成可打印的行李防丢二维码标签，仅编码联系方式（如电话/WhatsApp 或邮箱）而不显示家庭住址，从而保护出行隐私。免费账户提供带水印预览，Silver、Gold 与 Platinum 订阅用户可解锁无水印高清打印标签。'
            )}
          </p>
          <p>
            {pick(
              'You are solely responsible for reviewing and verifying the accuracy and suitability of any contact information you choose to print and attach to physical luggage. GateReady and CSM App Holdings do not provide GPS tracking, baggage insurance, or guaranteed recovery of lost luggage.',
              'Vous demeurez seul responsable de vérifier l’exactitude et la pertinence des coordonnées imprimées et fixées à vos bagages. GateReady et CSM App Holdings ne fournissent aucune géolocalisation matérielle de valise, assurance bagages ni garantie de récupération des objets perdus.',
              '您需自行核对并确认打印并悬挂在行李上的联系信息是否准确适用。GateReady 与 CSM App Holdings 不提供 GPS 定位追踪、行李保险，也不保证遗失行李必定找回。'
            )}
          </p>
        </div>
      </section>

      {/* 6. Referrals */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-purple-600" />
          <span>{pick('6. Referral Program Terms', '6. Modalités du programme de parrainage', '6. 好友推荐计划条款')}</span>
        </h2>
        <p className="text-xs">
          {pick(
            'When you invite a friend using your unique referral link:',
            'Lorsque vous invitez un proche avec votre lien de parrainage unique :',
            '当您通过专属推荐链接邀请好友时：'
          )}
        </p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>
            {pick(
              'Your friend receives 1 free month of the Platinum Plan (a CA$4.99 value) upon verified account creation.',
              'Votre proche reçoit 1 mois gratuit du forfait Platinum (une valeur de 4,99 $ CA) dès la vérification de son compte.',
              '您的好友在完成账户注册并验证后，将获赠 1 个月免费 Platinum 方案（价值 CA$4.99）。'
            )}
          </li>
          <li>
            {pick(
              'You receive 1 free month of the Platinum Plan credited automatically to your account upon their qualifying signup.',
              'Vous recevez 1 mois gratuit du forfait Platinum crédité automatiquement à votre compte dès son inscription admissible.',
              '好友完成合规注册后，您的账户也将自动获赠 1 个月免费 Platinum 方案。'
            )}
          </li>
          <li>
            {pick(
              'Referral credits require no purchase or payment card entry by either party.',
              'Les crédits de parrainage n’exigent aucun achat ni saisie de carte de paiement de part et d’autre.',
              '双方获赠推荐奖励均无需任何消费或绑定银行卡。'
            )}
          </li>
          <li>
            {pick(
              'We reserve the right to void or revoke referral credits earned through duplicate accounts, automated bots, or self-referrals.',
              'Nous nous réservons le droit d’annuler ou de révoquer les crédits obtenus au moyen de comptes en double, de robots automatisés ou d’auto-parrainages.',
              '对于通过重复账号、自动化机器人或自我推荐获取的奖励额度，我们保留作废或撤销的权利。'
            )}
          </li>
        </ul>
      </section>

      {/* 7. Acceptable Use & Intellectual Property */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Ban className="w-5 h-5 text-red-500" />
          <span>
            {pick(
              '7. Acceptable Use & Intellectual Property',
              '7. Utilisation acceptable et propriété intellectuelle',
              '7. 合理使用与知识产权'
            )}
          </span>
        </h2>
        <p className="text-xs">
          {pick(
            'All GateReady software, user interface designs, branding, and curated reference compilations remain the property of CSM App Holdings. You agree not to misuse GateReady, including:',
            'L’ensemble des logiciels, interfaces, marques et répertoires de référence GateReady demeurent la propriété de CSM App Holdings. Vous convenez de ne pas faire un usage abusif de GateReady, notamment :',
            'GateReady 的所有软件代码、界面设计、品牌标识与经核验的参考汇编内容均归 CSM App Holdings 所有。您同意不得滥用 GateReady，包括但不限于：'
          )}
        </p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>
            {pick(
              'Scraping, bulk-crawling, or systematically extracting luggage datasets or fee matrices through automated means beyond standard search indexing.',
              'Extraire, aspirer ou collecter systématiquement les jeux de données ou matrices tarifaires par des moyens automatisés au-delà de l’indexation de recherche normale.',
              '超越常规搜索引擎索引范围，使用自动化脚本批量抓取、爬取或系统性提取行李数据集或费率表。'
            )}
          </li>
          <li>
            {pick(
              'Attempting to circumvent account tier limits, trial periods, or authentication safeguards.',
              'Tenter de contourner les limites de forfait, les périodes d’essai ou les protections d’authentification.',
              '企图绕过方案等级限制、试用期限或身份验证安全机制。'
            )}
          </li>
          <li>
            {pick(
              'Reverse engineering, copying, or redistributing proprietary application code or visual assets.',
              'Procéder à l’ingénierie inverse, copier ou redistribuer le code applicatif ou les visuels exclusifs.',
              '对专有应用代码或视觉素材进行逆向工程、复制或二次分发。'
            )}
          </li>
          <li>
            {pick(
              'Using the service for unlawful, abusive, or fraudulent purposes.',
              'Utiliser le service à des fins illégales, abusives ou frauduleuses.',
              '将本服务用于任何违法、滥用或欺诈用途。'
            )}
          </li>
        </ul>
      </section>

      {/* 8. Disclaimer & Limitation of Liability */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-purple-600" />
          <span>
            {pick(
              '8. Disclaimer & Limitation of Liability',
              '8. Exonération de garantie et limitation de responsabilité',
              '8. 免责声明与责任限制'
            )}
          </span>
        </h2>
        <p className="text-xs leading-relaxed">
          {pick(
            'GateReady is provided on an “as is” and “as available” basis without warranties of any kind, whether express or implied, including implied warranties of merchantability, fitness for a particular purpose, or non-infringement. To the maximum extent permitted by applicable law, CSM App Holdings shall not be liable for any direct, indirect, incidental, special, consequential, or punitive damages—including airline baggage fees, overweight/oversize surcharges, denied boarding, lost or damaged luggage, confiscated items at security screening, missed connections, or loss of locally stored browser data.',
            'GateReady est fourni « tel quel » et « selon disponibilité », sans garantie d’aucune sorte, expresse ou implicite, y compris de qualité marchande, d’adéquation à un usage particulier ou d’absence de contrefaçon. Dans toute la mesure permise par la loi applicable, CSM App Holdings ne saurait être tenu responsable de dommages directs, indirects, accessoires, spéciaux, consécutifs ou punitifs — incluant les frais de bagages aériens, suppléments pour excédent de poids ou de format, refus d’embarquement, bagages perdus ou endommagés, articles confisqués au contrôle de sûreté, correspondances manquées ou perte de données stockées localement dans votre navigateur.',
            'GateReady 按“现状”及“可用状态”提供，不附带任何明示或默示担保（包括但不限于适销性、特定用途适用性或不侵权担保）。在适用法律允许的最大范围内，CSM App Holdings 不对任何直接、间接、附带、特殊、后果性或惩罚性损害承担责任——包括但不限于航空公司行李费、超重/超大附加费、拒绝登机、行李遗失或损坏、安检物品被没收、误机或浏览器本地存储数据丢失。'
          )}
        </p>
      </section>

      {/* 9. Governing Law */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick('9. Governing Law', '9. Droit applicable', '9. 适用法律与管辖')}
        </h2>
        <p className="text-xs leading-relaxed">
          {pick(
            'These Terms and any dispute arising out of or relating to GateReady or these Terms are governed by the laws of the Province of Ontario and the applicable federal laws of Canada, without regard to conflict-of-law principles. Any disputes are subject to the jurisdiction of the courts of Ontario, Canada.',
            'Les présentes Conditions ainsi que tout litige découlant de GateReady ou des présentes Conditions sont régis par les lois de la province de l’Ontario et les lois fédérales du Canada qui s’y appliquent, sans égard aux principes de conflits de lois. Tout litige relève de la compétence des tribunaux de la province de l’Ontario, au Canada.',
            '本条款及由 GateReady 或本条款引起的任何争议均受加拿大安大略省法律及适用的加拿大联邦法律管辖，不适用法律冲突原则；相关争议由加拿大安大略省法院专属管辖。'
          )}
        </p>
      </section>

      {/* 10. Changes & Contact */}
      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick('10. Changes to Terms & Contact', '10. Modifications des conditions et contact', '10. 条款变更与联系方式')}
        </h2>
        <p className="text-xs leading-relaxed">
          {pick(
            'We may update these Terms periodically and will revise the “Last updated” date above when changes take effect. Continued use of GateReady after updated Terms are posted constitutes acceptance of the revised Terms.',
            'Nous pouvons mettre à jour ces Conditions périodiquement en révisant la date de « Dernière mise à jour » ci-dessus. La poursuite de l’utilisation de GateReady après publication vaut acceptation des Conditions révisées.',
            '我们可能会不定期更新本条款，并在条款生效时同步更新上方的“最近更新”日期。更新发布后继续使用 GateReady 即视为接受修订后的条款。'
          )}
        </p>
        <p className="text-xs">
          {pick(
            'Questions regarding these Terms? Contact CSM App Holdings at our sole official support address:',
            'Des questions concernant ces Conditions ? Écrivez à CSM App Holdings à notre unique adresse officielle :',
            '对本条款有任何疑问？请通过唯一官方支持邮箱联系 CSM App Holdings：'
          )}
        </p>
        <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 flex items-center gap-2 text-xs font-bold text-purple-900 dark:text-purple-200">
          <Mail className="w-4 h-4 text-purple-600" />
          <a href="mailto:csmappholdings@gmail.com" className="hover:underline">csmappholdings@gmail.com</a>
        </div>
      </section>
    </PageLayout>
  );
};
