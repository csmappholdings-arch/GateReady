import React from 'react';
import { PageLayout } from './PageLayout';
import {
  Scale,
  Droplets,
  ShieldCheck,
  FileText,
  QrCode,
  Printer,
  AlertTriangle,
  Mail,
  Building2,
  ArrowRightLeft
} from 'lucide-react';
import { SocialLinks } from '../components/SocialLinks';
import { useLanguage } from '../i18n/LanguageContext';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT, TOTAL_AIRLINE_POLICY_ENTRIES } from '../data/airlineGuidesData';

export const AboutPage: React.FC = () => {
  const { isFr, isZh, pick, lPath } = useLanguage();

  return (
    <PageLayout pathname="/about">
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick('Who GateReady Is For', 'À qui s’adresse GateReady', 'GateReady 适合哪些旅客')}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300">
          {isZh ? (
            <>
              GateReady（<strong>gateready.ca</strong>）是一款专注于出行打包的网页应用，专为希望避免超重行李费、防止液体用品在 TSA / CATSA 安检被没收、以及杜绝登机口临时加价的旅客打造。
            </>
          ) : isFr ? (
            <>
              GateReady (<strong>gateready.ca</strong>) est une application Web dédiée à la préparation des bagages, conçue pour les voyageurs qui souhaitent éliminer les suppléments pour excédent de poids, éviter les confiscations de liquides au contrôle de sûreté TSA / ACSTA et prévenir les surprises à la porte d’embarquement.
            </>
          ) : (
            <>
              GateReady (<strong>gateready.ca</strong>) is a dedicated trip packing app built for travelers who want to eliminate overweight baggage fees, avoid US TSA and Canadian CATSA security confiscations, and prevent surprises at the boarding gate.
            </>
          )}
        </p>
        <p>
          {pick(
            'Whether you are flying on a budget carrier with strict 15-lb carry-on restrictions, embarking on an international family vacation with multiple checked suitcases, or taking a weekend trip with only a personal backpack, GateReady gives you structured luggage confidence before you leave home.',
            'Que vous preniez l’avion avec un transporteur économique aux règles strictes, que vous partiez en vacances familiales internationales avec plusieurs valises enregistrées ou que vous voyagiez léger avec un simple article personnel, GateReady vous donne une confiance structurée avant même de quitter la maison.',
            '无论您乘坐限重严苛的低成本航空、携全家出行携带多件托运行李，还是只背随身背包轻装出行，GateReady 都能让您在出门前把每件行李的重量、尺寸与额度算得清清楚楚。'
          )}
        </p>
      </section>

      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick('What GateReady Does (In Plain Language)', 'Ce que fait GateReady (en termes clairs)', 'GateReady 核心功能一览')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <Scale className="w-4 h-4 text-purple-600" />
              <span>
                {pick(
                  'Per-Bag Weight Meters & Tare Deduction',
                  'Balances à bagages et déduction du poids à vide (tare)',
                  '分件重量仪表与空箱自重（皮重）扣除'
                )}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'Accounts for empty luggage shell weight (e.g. 7.0 lbs carry-on, 10.5 lbs checked hardcase) plus individual packed items to model actual airport scale readings.',
                'Tient compte du poids à vide (tare) de votre valise (ex. 7,0 lb en cabine, 10,5 lb en soute) plus vos articles emballés pour modéliser le poids réel sur le pèse-bagages de l’aéroport.',
                '把行李箱本身空箱自重（皮重，例如登机箱约 3.2 kg / 7.0 lb、硬壳托运箱约 4.8 kg / 10.5 lb）与逐件物品相加，提前模拟机场柜台秤真实读数。'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <Droplets className="w-4 h-4 text-sky-500" />
              <span>
                {pick(
                  'US TSA 3-1-1 & Canadian CATSA Liquids Compliance',
                  'Règle 3-1-1 de la TSA / ACSTA sur les liquides',
                  'TSA / CATSA 3-1-1 液体规则合规检查'
                )}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'Evaluates toiletry bottles and non-solid food sizes against departure-country rules (US TSA ≤ 3.4 fl oz / 100 mL in 1 quart zip bag; Canada CATSA ≤ 100 mL / 100 g in 1 L resealable bag). Final clearance rests with airport screening officers.',
                'Évalue vos contenants et aliments non solides selon les règles du pays de départ (TSA É.-U. ≤ 3,4 oz liq. / 100 mL en sac de 1 pinte ; ACSTA Canada ≤ 100 mL / 100 g en sac de 1 L). La décision finale appartient aux agents de contrôle.',
                '依据出发地安检标准核对洗漱品容器与非固体食品规格（美国 TSA ≤ 3.4 fl oz / 100 mL 装入 1 夸脱密封袋；加拿大 CATSA ≤ 100 mL / 100 g 装入 1 升密封袋）。最终放行决定权归机场安检人员所有。'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>
                {pick(
                  `${TOTAL_AIRLINE_POLICY_ENTRIES} Airline Policy Entries (${ACTIVE_AIRLINE_COUNT} Active · ${ARCHIVED_AIRLINE_COUNT} Archived)`,
                  `${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes (${ACTIVE_AIRLINE_COUNT} actives · ${ARCHIVED_AIRLINE_COUNT} archivée)`,
                  `${TOTAL_AIRLINE_POLICY_ENTRIES} 条航司政策条目（${ACTIVE_AIRLINE_COUNT} 家在飞 · ${ARCHIVED_AIRLINE_COUNT} 家已归档）`
                )}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                `Pre-calibrated carry-on sizer dimensions (inches & cm) and checked weight caps across ${TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries covering ${ACTIVE_AIRLINE_COUNT} active carriers, plus one archived historical airline guide (Spirit Airlines, flight operations ceased May 2, 2026), including Air Canada, WestJet, Delta, United, and British Airways.`,
                `Dimensions des gabarits de bagage de cabine (pouces et cm) et limites de poids pour ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes couvrant ${ACTIVE_AIRLINE_COUNT} transporteurs actifs, ainsi qu’un guide historique archivé (Spirit Airlines, vols cessés le 2 mai 2026), dont Air Canada, WestJet, Delta, United et British Airways.`,
                `预设 ${TOTAL_AIRLINE_POLICY_ENTRIES} 条航空公司政策条目中的随身行李尺寸（英寸与厘米）与托运行李限重，覆盖 ${ACTIVE_AIRLINE_COUNT} 家在飞航空公司及 1 份历史归档指南（Spirit Airlines，已于 2026年5月2日停飞），包含 Air Canada、WestJet、Delta、United 与 British Airways 等主要航司。`
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <FileText className="w-4 h-4 text-indigo-500" />
              <span>{pick('Departure Readiness Tracking', 'Suivi de l’indice de préparation avant le départ', '出发准备度实时评分')}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'Item-by-item packing checklists, gate-check safety reminders (power banks, IDs, medications), and departure countdown schedules.',
                'Listes de vérification article par article, rappels de sûreté (batteries externes, pièces d’identité, médicaments) et compte à rebours avant le départ.',
                '逐项行李打包清单核对、安检安全提醒（充电宝、护照证件、随身药品）以及出发倒计时提醒日程。'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <Printer className="w-4 h-4 text-purple-600" />
              <span>{pick('Printable & Shareable Lists', 'Listes PDF imprimables et partageables', '可打印 PDF 与一键分享清单')}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'Generate clean, physical PDF manifests or share packing summaries with family travelers in a single click.',
                'Générez des manifestes PDF clairs ou partagez le résumé des bagages avec les membres de la famille en un clic.',
                '一键生成整洁的可打印 PDF 打包清单，或通过只读链接与同行家人分享行李摘要。'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <QrCode className="w-4 h-4 text-amber-500" />
              <span>{pick('Emergency QR Bag Recovery Tags (Silver+)', 'Étiquettes de récupération QR d’urgence (Silver+)', '行李防丢二维码标签（Silver 及以上）')}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'Printable luggage tags containing encoded emergency contact information to help baggage handlers return lost bags without exposing your home address.',
                'Étiquettes à imprimer contenant vos coordonnées d’urgence encodées pour faciliter le retour d’une valise égarée sans exposer votre adresse domiciliaire.',
                '可打印的紧急联系二维码行李牌，帮助机场工作人员在行李遗失时联系到您，同时隐藏您的家庭住址以保护隐私。'
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <ArrowRightLeft className="w-4 h-4 text-purple-600" />
              <span>
                {pick(
                  'Rebalance Bags Luggage Optimizer (Silver+)',
                  'Rééquilibrer les bagages — sur suggestion uniquement (Silver+)',
                  '重新分配行李优化器（仅建议模式，Silver+）'
                )}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {pick(
                'Suggests safe item relocations across your bags when a suitcase is overweight. Strictly suggest-first with 1-click apply and complete undo. Enforces airline safety guardrails (never moving keys, medications, or lithium power banks into checked luggage) and gives an honest notice if no safe move exists.',
                'Propose des transferts sécuritaires entre vos bagages lorsqu’une valise dépasse la limite. Fonctionne uniquement sur suggestion avec application en 1 clic et annulation complète, sans jamais déplacer clés, médicaments ou batteries au lithium en soute.',
                '当箱包超重或超出容积时自动建议安全的跨包移动方案：坚持“先建议、一键应用、支持完整撤销”，严守航司安全底线（绝不将钥匙、药品或锂电池充电宝移入托运行李），若无安全移位方案也会如实提示。'
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="p-6 rounded-3xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/30 space-y-3">
        <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-black text-base sm:text-lg">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            {pick(
              'What GateReady Does NOT Do (Honesty Policy)',
              'Ce que GateReady NE fait PAS (politique de transparence)',
              'GateReady 不提供的功能（坦诚透明原则）'
            )}
          </span>
        </div>
        <p className="text-xs text-amber-950 dark:text-amber-200/90 leading-relaxed">
          {pick(
            'We believe software should never make false promises. GateReady is a self-service planning tool. To be completely transparent:',
            'Un logiciel honnête ne fait pas de fausses promesses. GateReady est un outil de planification autonome :',
            '我们认为软件绝不应作出虚假承诺。GateReady 是一款自助出行打包规划工具，现诚实说明以下边界：'
          )}
        </p>
        {isZh ? (
          <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200/90 list-disc list-inside">
            <li><strong>不提供登机口变更或登机通知：</strong>GateReady 不接入空管系统或机场实时广播。</li>
            <li><strong>不提供实时航班动态数据：</strong>我们不串流实时航班轨迹或机号信息。</li>
            <li><strong>不提供 GPS 行李追踪：</strong>GateReady 不是 Apple AirTag 或实体定位信标硬件。</li>
            <li><strong>不通过摄像头扫描测算：</strong>软件不读取相机画面；行李自重与物品由您自选并由系统测算。</li>
            <li><strong>不包含实体蓝牙秤硬件：</strong>应用依据空箱自重（皮重）与物品目录标准重量进行估算。</li>
            <li><strong>费用结果为参考估算：</strong>所有行李费用均依据航空公司公开费率表计算。航司费率与票价规则时常变动，出行前请务必以航司官方确认信息为准。</li>
          </ul>
        ) : isFr ? (
          <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200/90 list-disc list-inside">
            <li><strong>Aucun avis de changement de porte ou d’embarquement :</strong> GateReady ne surveille pas le contrôle aérien ni les systèmes aéroportuaires.</li>
            <li><strong>Aucune donnée de vol en temps réel :</strong> Nous ne diffusons pas de télémétrie ni d’horaires en continu.</li>
            <li><strong>Aucun repérage satellite de valises :</strong> GateReady n’est ni un AirTag ni un capteur matériel connecté.</li>
            <li><strong>Aucune analyse vidéo par appareil photo :</strong> Les articles et poids sont saisis ou choisis par l’utilisateur à partir de notre catalogue.</li>
            <li><strong>Aucune balance matérielle connectée :</strong> L’application estime le poids total à partir du poids à vide (tare) et des références d’articles.</li>
            <li><strong>Frais estimatifs :</strong> Les frais de bagages proviennent des barèmes publics publiés par les transporteurs. Vérifiez toujours votre billet avant le départ.</li>
          </ul>
        ) : (
          <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200/90 list-disc list-inside">
            <li><strong>No gate-change or boarding alerts:</strong> GateReady does not monitor air traffic control or live airport PA systems.</li>
            <li><strong>No live flight or gate data:</strong> We do not stream live telemetry or tail numbers.</li>
            <li><strong>No GPS bag tracking:</strong> GateReady is not an Apple AirTag or physical hardware beacon.</li>
            <li><strong>No camera scanning:</strong> We do not scan bags through your camera; luggage weights and items are selected by the user.</li>
            <li><strong>No physical scale hardware:</strong> The app models and estimates luggage weight based on tare benchmarks and item catalog baselines.</li>
            <li><strong>Fees are estimates:</strong> All baggage fee calculations are calculated from published airline fee tables. Because airlines frequently change rates and seat-tier terms, you should always verify with your airline prior to departure.</li>
          </ul>
        )}
      </section>

      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick(
            'How Airline Policies Are Researched & Maintained',
            'Comment nous recherchons et tenons à jour les politiques aériennes',
            '航司行李政策如何核查与维护'
          )}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {pick(
            `Each of our ${TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries (${ACTIVE_AIRLINE_COUNT} active carriers plus ${ARCHIVED_AIRLINE_COUNT} archived historical guide) is researched directly from published airline baggage pages, checked against fare-family rules, and stamped with its actual last-verified date. When a carrier ceases operations, its guide is moved to archived historical reference rather than counted as active. When an airline does not publish an audited L × W × H personal-item box size, GateReady says so plainly instead of guessing. Because airlines revise fees and rules without notice, always confirm final allowances on your ticket before departure.`,
            `Chacune de nos ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques aériennes (${ACTIVE_AIRLINE_COUNT} transporteurs actifs et ${ARCHIVED_AIRLINE_COUNT} guide historique archivé) est vérifiée directement à partir des pages bagages officielles publiées par chaque compagnie, comparée selon les familles tarifaires et accompagnée de sa date réelle de vérification. Lorsqu’un transporteur cesse ses activités, sa fiche est archivée à titre historique et n’est plus comptée comme active. Si aucune dimension L × l × H officielle vérifiée n’est disponible pour l’article personnel, GateReady l’indique clairement au lieu d’inventer une taille. Comme les compagnies modifient leurs frais sans préavis, vérifiez toujours votre billet avant le départ.`,
            `我们收录的 ${TOTAL_AIRLINE_POLICY_ENTRIES} 条航司政策（${ACTIVE_AIRLINE_COUNT} 家现役航空公司与 ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南）均直接核查自各航司官方公开行李政策页面，按不同票价类型整理并标注实际核查日期。已停飞航司会转为历史归档参考，不再计入现役数量。若某家航司未公开经核查的个人物品长×宽×高盒框尺寸，GateReady 会如实标注，绝不臆测。由于航司可能随时调整规则和费用，出行前仍请以机票订单与航司官网为准。`
          )}
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
          <h2 className="text-base font-black text-slate-900 dark:text-white tracking-tight">
            {pick('Language Availability', 'Langues disponibles', '支持语言')}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {pick(
              'GateReady is available in English (en-CA), French (fr-CA), and Simplified Chinese (zh-Hans) across public guides, baggage calculators, and the trip workspace. Airline fees are displayed in each carrier’s published currency, while GateReady subscriptions are billed in Canadian dollars (CA$ / CAD).',
              'GateReady est offert en anglais (en-CA), en français (fr-CA) et en chinois simplifié (zh-Hans) pour l’ensemble des guides publics, calculateurs et outils de voyage. Les frais aériens respectent la devise publiée par chaque transporteur et les abonnements GateReady sont facturés en dollars canadiens ($ CA / CAD).',
              'GateReady 的公开指南、行李费用计算器与行程工作区均提供英语（en-CA）、法语（fr-CA）和简体中文（zh-Hans）三种语言版本。航司费用保留官方公布币种，GateReady 订阅方案统一以加元（CA$ / CAD）结算。'
            )}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
          <h2 className="text-base font-black text-slate-900 dark:text-white tracking-tight">
            {pick('Free Tools & Paid Plans', 'Outils gratuits et forfaits payants', '免费工具与付费方案')}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {pick(
              'All airline guides, baggage fee calculators, carry-on and personal-item checkers, and the TSA / CATSA liquids checker are free to use without an account. Free accounts start at CA$0 (1 active trip, 2 bags, personal cloud sync) and include a 7-day full Platinum trial with no card required. Paid plans — Silver (CA$1.99/mo or CA$19.99/yr), Gold (CA$3.99/mo or CA$29.99/yr), and Platinum (CA$4.99/mo or CA$39.99/yr) — are billed in CAD via Stripe with a 14-day money-back guarantee.',
              'Tous les guides aériens, calculateurs de frais, vérificateurs cabine et article personnel ainsi que le vérificateur de liquides TSA / ACSTA sont gratuits sans compte. Le forfait Free commence à 0 $ CA (1 voyage actif, 2 bagages, synchronisation personnelle) avec un essai Platinum complet de 7 jours sans carte. Les forfaits Silver (1,99 $ CA/mois ou 19,99 $ CA/an), Gold (3,99 $ CA/mois ou 29,99 $ CA/an) et Platinum (4,99 $ CA/mois ou 39,99 $ CA/an) sont facturés en CAD via Stripe avec garantie de remboursement de 14 jours.',
              '所有航司指南、行李费用计算器、随身/个人物品检查器以及 TSA / CATSA 液体检查器均无需注册即可免费使用。Free 账户永久 CA$0（1 个进行中行程、2 件行李、个人云端同步），注册即赠 7 天无绑卡 Platinum 全功能试用。付费方案为 Silver（CA$1.99/月或 CA$19.99/年）、Gold（CA$3.99/月或 CA$29.99/年）与 Platinum（CA$4.99/月或 CA$39.99/年），均经 Stripe 以加元结算并享 14 天退款保证。'
            )}
          </p>
        </div>
      </section>

      <section className="p-6 rounded-3xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
            {pick('Try GateReady’s Free Packing Tools', 'Essayez les outils gratuits GateReady', '免费体验 GateReady 实用工具')}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {pick(
              'Check airline baggage fees, sizer dimensions, and TSA / CATSA liquids rules before your next flight — no account required.',
              'Vérifiez les frais de bagages, les gabarits et les règles de liquides TSA / ACSTA avant votre prochain vol — sans compte requis.',
              '下次起飞前免注册即可查询航司行李费用、随身尺寸限制及 TSA / CATSA 液体安检规则。'
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={lPath('/baggage-fee-calculator/')}
            className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center justify-center transition-colors"
          >
            {pick('Baggage Fee Calculator', 'Calculateur de frais', '行李费用计算器')}
          </a>
          <a
            href={lPath('/carry-on-checker/')}
            className="h-9 px-4 rounded-xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-900 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-purple-800 dark:text-purple-200 font-bold text-xs inline-flex items-center justify-center transition-colors"
          >
            {pick('Carry-On Checker', 'Vérificateur cabine', '随身行李检查器')}
          </a>
          <a
            href={lPath('/pricing/')}
            className="h-9 px-3 rounded-xl text-purple-700 dark:text-purple-300 font-bold text-xs inline-flex items-center justify-center hover:underline"
          >
            {pick('View Plans →', 'Voir les forfaits →', '查看方案 →')}
          </a>
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {pick('Who Makes GateReady', 'Qui exploite GateReady', '谁开发并运营 GateReady')}
        </h2>
        <p>
          {isZh ? (
            <>
              GateReady 由 <strong>CSM App Holdings</strong> 开发并运营。
            </>
          ) : isFr ? (
            <>
              GateReady est conçu et exploité par <strong>CSM App Holdings</strong>.
            </>
          ) : (
            <>
              GateReady is developed and operated by <strong>CSM App Holdings</strong>.
            </>
          )}
        </p>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-purple-600" />
            <div>
              <div className="font-bold text-slate-900 dark:text-white text-xs">CSM App Holdings</div>
              <div className="text-[11px] text-slate-500">
                {pick(
                  'Sole Support Contact: csmappholdings@gmail.com',
                  'Soutien officiel : csmappholdings@gmail.com',
                  '唯一官方联系邮箱：csmappholdings@gmail.com'
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <SocialLinks variant="card" />
            <a
              href={lPath('/contact')}
              className="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{pick('Contact Team', 'Contacter l’équipe', '联系支持团队')}</span>
            </a>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};
