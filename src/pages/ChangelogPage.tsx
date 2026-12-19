import React from 'react';
import { PageLayout } from './PageLayout';
import { Sparkles, CheckCircle2, Scale, Droplets, Tag, FileText, Mail } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const ChangelogPage: React.FC = () => {
  const { isFr, isZh } = useLanguage();

  if (isZh) {
    return (
      <PageLayout pathname="/changelog/">
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            GateReady 产品更新与更新日志
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            我们持续完善 GateReady，提供准确的航空公司行李额度、可靠的空箱自重（皮重）扣除与顺畅的行李打包流程。
          </p>
        </section>

        {/* Version 2026年12月18日 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-700 text-white font-mono text-xs font-bold shadow-xs">
              2026年12月18日（体验修复与航司扩充）
            </span>
            <span className="text-xs text-slate-500 font-medium">
              新增 20 家全球航司（56 → 76 份政策）、随身已含票价卡片、登录后保存到行程、跨语言保留状态与账户注销入口
            </span>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>新增 20 家国际航空公司（总计 76 份政策：75 家在飞 + 1 家已归档）</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                全面新增亚太、中东、欧洲及非洲共 20 家航司的三语行李指南、费率表与 60 个分航司计算器页面：AirAsia、Thai Airways、Malaysia Airlines、EgyptAir、Royal Air Maroc、Saudia、Air New Zealand、Virgin Australia、Cebu Pacific、Norwegian、Brussels Airlines、Aegean Airlines、Pegasus Airlines、flydubai、Air Arabia、Gulf Air、ZIPAIR Tokyo、Jetstar Airways、Vueling 与 Condor（站点地图同步扩展至 178 个页面/语言，共 534 个页面；其中 53 家含实测座椅下个人物品尺寸，23 家如实标明未公布固定箱体尺寸）。本批暂未收录 Scoot 与 Oman Air，原因是其官网公开票价分级/费率表尚缺可直接零猜测对齐的完整结构化字段。
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>含随身行李票价卡片、登录后「保存到行程」修复、跨语言保留与 Porter 跨大西洋数据</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                凡票价已包含免费头顶随身行李（如 Air Transat Eco Standard 加美阳光线，托运 CA$40 / 超重 +CA$100 作为次要参考保留），一律展示「本票价已包含」说明卡片（Flair Bundle、Flair Bare CA$39/CA$49 与 Porter 保持原核定标准）；访客关闭试用弹窗不再影响登录后显示「保存到行程」并附带跳转链接；切换 EN / FR / 中文 时完整保留所选航司、票价、航线、重量与尺寸；在头像菜单、行程总览及设置菜单中直达「注销账户并清除云端数据」；优化简体中文行李核对用语避免误解；更新 /llms.txt 支持 /zh/ 与 76 航司规模，并明确记录 Porter 跨大西洋核查结果（PorterClassic Basic 首件 CA$85 / 第 2 件 CA$100；Standard 首件免费 CA$0 / 第 2 件 CA$100，官方来源：https://www.flyporter.com/en-ca/travel-information/baggage）。
              </p>
            </div>
          </div>
        </section>

        {/* Version 2026年12月17日 (Redirects) */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-slate-700 text-white font-mono text-xs font-bold shadow-xs">
              2026年12月17日（基础设施维护）
            </span>
            <span className="text-xs text-slate-500 font-medium">
              合并优化 Cloudflare _redirects 规则顺序并新增构建校验（无面向用户变更）
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Cloudflare _redirects 静态规则前置与动态上限守护（无前端可见变化）</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              将全部 119 条精确静态 301 重定向规则置于 3 条通配符动态规则之前，避免 Cloudflare 将后续静态规则误计为动态规则，同时保留 100% 原有跳转目标与状态码，并在本地构建中加入动态规则数上限校验（超过 90 条自动拦截）。
            </p>
          </div>
        </section>

        {/* Version 2026年12月15日 (简体中文上线) */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-700 text-white font-mono text-xs font-bold shadow-xs">
              2026年12月15日（简体中文上线）
            </span>
            <span className="text-xs text-slate-500 font-medium">
              138 个 /zh/ 静态与互动页面、zh-Hans hreflang、默认公制（kg/cm）、UK ETA 与加元定价一致
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>全面上线简体中文 /zh/（zh-Hans）站点与应用界面</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                新增 138 个可索引 /zh/ 页面（55 家在飞 + 1 家已归档航空公司行李指南、56 个分航司费用计算器、个人物品尺寸检查器、穿搭数量计算器、7 天胶囊打包清单、航空客舱信息、现金或刷卡指南与帮助页面），配套互惠 en-CA / fr-CA / zh-Hans / x-default hreflang、/sitemap-zh.xml 与三语语言切换器（EN / FR / 中文）。
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>公制（kg/cm）默认、加元订阅定价一致与完整行程本地化</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                访客首次进入 /zh/ 时自动默认显示公斤（kg）与厘米（cm）（若已在当前浏览器手动切换单位则完整保留选择），保留全部已核验的航司费用数字与 Free / Silver / Gold / Platinum 加元定价（CA$0 至 CA$4.99/月），并在入境核对清单与出发提醒邮件中全面支持简体中文与 UK ETA。
              </p>
            </div>
          </div>
        </section>

        {/* Version 2026年12月15日 (优化回修) */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              2026年12月15日（体验优化）
            </span>
            <span className="text-xs text-slate-500 font-medium">
              「本票价已包含」徽章、计算后触发邀请、?airline= 直达与 UK ETA
            </span>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>已含免费额度判定、?airline= 路由与 UK ETA</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                当随身行李与首件托运行李费用均为 CA$0 时显示清晰的「本票价已包含」正面标识，访客试用邀请仅在计算或互动后展示（并自 12 月 18 日起彻底修复访客关闭提示后登录仍稳定显示「保存到行程」），支持 ?airline=&lt;slug&gt; 直接定位航司，并在证件清单中加入 UK ETA（与 ESTA、加拿大 eTA 及 ETIAS 并列）。
              </p>
            </div>
          </div>
        </section>

        {/* Version 2026年12月14日 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              2026年12月14日
            </span>
            <span className="text-xs text-slate-500 font-medium">
              双包独立拆分（随身 + 托运）、已核验费用提示与双约束重新分配行李
            </span>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Scale className="w-4 h-4 text-purple-600" />
                <span>随身 + 托运独立容积对比、Gold 同伴同步与双约束优化器</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                「随身 + 托运」模式分别对比随身行李（35 L 硬壳 / 38 L 软布）与托运行李（65 L 中箱 / 85 L 大箱）的重量与升数余量，上线源自已核验费率表的费用参考提示与 7 天 22.9 L 服装容积校准，并升级重新分配行李算法以同时满足重量与升数容量上限及 TSA / CATSA 液体规则。
              </p>
            </div>
          </div>
        </section>

        {/* Version 2026年12月7日–13日 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              2026年11月24日 – 12月13日
            </span>
            <span className="text-xs text-slate-500 font-medium">
              56 家航司费用与维度核验、3-2-1/3-3-3/5-4-3-2-1 穿搭阶梯与分航司计算器
            </span>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>55 家在飞 + 1 家已归档航司库、个人物品检查器与出发提醒</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                扩展至 56 家全球航空公司记录与 112 个分航司计算器、个人物品尺寸检查器、YYZ → LHR 演示行程、出发前 14 / 7 / 3 / 1 天自动提醒邮件，以及基于真实数据且可随时撤销的只读分享链接。
              </p>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  if (isFr) {
    return (
      <PageLayout pathname="/changelog/">
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Mises à jour et journal des modifications GateReady
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Nous améliorons continuellement GateReady pour offrir des franchises de bagages exactes, des calculs fiables du poids à vide (tare) et une expérience de préparation fluide.
          </p>
        </section>

        {/* Version 18 décembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-700 text-white font-mono text-xs font-bold shadow-xs">
              18 décembre 2026 (Correctifs &amp; 76 compagnies)
            </span>
            <span className="text-xs text-slate-500 font-medium">
              20 nouvelles compagnies (56 → 76 fiches), verdict « Inclus dans ce tarif » généralisé, « Enregistrer » connecté et suppression de compte accessible
            </span>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Ajout de 20 compagnies aériennes internationales (76 fiches : 75 actives + 1 archivée)</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Publication de 20 guides trilingues (EN/FR/ZH), tableaux de frais et 60 calculateurs dédiés supplémentaires pour AirAsia, Thai Airways, Malaysia Airlines, EgyptAir, Royal Air Maroc, Saudia, Air New Zealand, Virgin Australia, Cebu Pacific, Norwegian, Brussels Airlines, Aegean Airlines, Pegasus Airlines, flydubai, Air Arabia, Gulf Air, ZIPAIR Tokyo, Jetstar Airways, Vueling et Condor (178 URL par langue, soit 534 au total ; 53 transporteurs avec gabarits vérifiés et 23 sans dimensions sous le siège publiées). Scoot et Oman Air ont été volontairement écartés de ce lot faute de grille officielle suffisamment uniforme pour éviter toute estimation.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Verdicts cabine incluse, état préservé au changement de langue, suppression de compte et source Porter Transatlantique</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Tout tarif incluant un bagage de cabine gratuit affiche désormais la carte « Inclus dans ce tarif » (dont Air Transat Éco Standard avec 40 $ CAD en soute / +100 $ CAD excédent en note secondaire ; Flair Bundle, Flair Bare 39 $/49 $ CAD et Porter inchangés) ; le bouton « Enregistrer dans un voyage » reste toujours visible pour les comptes connectés même après fermeture de l’invite invité ; les sélections du calculateur survivent au changement EN/FR/中文 ; l’option « Supprimer le compte et les données » est exposée dans le menu avatar et le tableau de bord ; /llms.txt reflète le miroir /zh/ et les 76 compagnies ; enfin, les barèmes Transatlantiques Porter sont confirmés officiellement (Basic : 85 $ CAD 1er / 100 $ CAD 2e ; Standard : Inclus 0 $ 1er / 100 $ CAD 2e — source : https://www.flyporter.com/en-ca/travel-information/baggage).
              </p>
            </div>
          </div>
        </section>

        {/* Version 17 décembre 2026 (Redirects) */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-slate-700 text-white font-mono text-xs font-bold shadow-xs">
              17 décembre 2026 (Infrastructure)
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Consolidation des règles Cloudflare _redirects et garde de build (aucun changement visible)
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Réorganisation _redirects statiques avant dynamiques (aucun changement côté utilisateur)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Déplacement des 119 redirections statiques exactes avant les 3 règles génériques (*), réduisant le décompte dynamique Cloudflare de 120 à 3 tout en préservant exactement les mêmes destinations et codes 301, avec ajout d’un contrôle local échouant au build au-delà de 90 règles dynamiques.
            </p>
          </div>
        </section>

        {/* Version 15 décembre 2026 (Chinois simplifié) */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-700 text-white font-mono text-xs font-bold shadow-xs">
              15 décembre 2026 (Lancement /zh/)
            </span>
            <span className="text-xs text-slate-500 font-medium">
              138 pages en chinois simplifié (zh-Hans), hreflang réciproques, unités métriques par défaut (kg/cm), UK ETA et tarifs CAD inchangés
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Lancement complet de la version chinois simplifié /zh/ (zh-Hans) sur 138 pages</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Déploiement de 138 itinéraires prérendus sous /zh/… (55 compagnies aériennes actives + 1 fiche archivée, calculateurs par compagnie, vérificateur d’article personnel, calculateur de tenues, liste 7 jours, renseignements cabine, guides espèces/carte et pages légales), avec balises hreflang réciproques (en-CA, fr-CA, zh-Hans, x-default), plan de site /sitemap-zh.xml, sélecteur EN / FR / 中文 et application complète.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Unités métriques par défaut (kg/cm), tarification CAD préservée et parité UK ETA</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Les visiteurs arrivant sur /zh/ sans préférence enregistrée démarrent en kg et cm (sans jamais écraser un choix manuel lors d’un changement de langue), conservent exactement les mêmes chiffres audités et forfaits en dollars canadiens (Free à Platinum 4,99 $ CA/mois), et bénéficient des listes d’entrée avec UK ETA et des courriels de départ localisés en chinois simplifié.
              </p>
            </div>
          </div>
        </section>

        {/* Version 15 décembre 2026 (Suivi) */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-700 text-white font-mono text-xs font-bold shadow-xs">
              15 décembre 2026 (Suivi)
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Mention « Inclus dans ce tarif », déclenchement des CTA, paramètre ?airline= et UK ETA
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Verdict « Inclus dans ce tarif », déclenchement des CTA et hydratation ?action=new_trip</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Affichage d’un badge positif sans chiffres inventés lorsque la cabine et le 1er bagage enregistré sont à 0 $ CA (ex. Flair Bundle, Air Transat Eco Standard Transatlantique, WestJet Econo Transpacifique), affichage de l’invitation d’essai aux visiteurs uniquement après interaction (l’affichage permanent d’« Enregistrer dans un voyage » sur les outils connectés même après fermeture de l’invite invité ayant ensuite été rétabli le 18 décembre), et préremplissage complet de la compagnie, du tarif, de la liaison et des bagages via /?action=new_trip.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Paramètre ?airline=, lisibilité 540 px, bouton « Ajouter un article » et UK ETA</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Prise en charge directe de ?airline=&lt;slug&gt; (dont ?airline=flair-airlines) sur /fr/baggage-fee-calculator/, /fr/personal-item-checker/ et /fr/outfit-calculator/, libellés de liaison raccourcis sans troncature à 540 px, bouton « Ajouter un article » toujours accessible dans la barre d’outils lorsque le planificateur de tenues est ouvert, espacement corrigé des compteurs d’articles, libellés clairs des jauges de poids logicielles et ajout de UK ETA aux côtés d’ESTA, AVE et ETIAS.
              </p>
            </div>
          </div>
        </section>

        {/* Version 14 décembre 2026 (Optimisation) */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              14 décembre 2026 (Optimisation)
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Frais vérifiés en jeu, invitations liées aux résultats et mise en avant de la synchro compagnon Gold
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Barèmes financiers vérifiés sur chaque calculateur et vérificateur</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Ajout d’exemples tarifaires tirés exclusivement des tables auditées par compagnie, famille tarifaire et région sur /fr/personal-item-checker/, /fr/outfit-calculator/, /fr/baggage-fee-calculator/ et les 112 calculateurs par compagnie, sans aucun chiffre inventé ni ligne affichée lorsqu’une compagnie ne publie pas de dimensions ou n’applique aucuns frais.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Invitations masquables liées aux résultats et clarté familiale Gold / Platinum</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Affichage d’actions contextuelles uniquement après calcul (masquables pour toute la session, et transformées en « Enregistrer dans un voyage » lorsque vous êtes connecté) ainsi que d’un positionnement explicite de la synchronisation 2 voyageurs sur Gold (3,99 $ CA/mois) et du partage familial illimité sur Platinum (4,99 $ CA/mois) sur les pages Tarifs, Accueil et Partage — tout en gardant les liens en lecture seule gratuits et révocables sur tous les forfaits.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Ergonomie mobile du planificateur de tenues et message post-rééquilibrage cohérent</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Disposition sur largeur étroite (540 px et 390 px) corrigée pour l’en-tête et le tableau de rotation quotidienne du planificateur de tenues, masquage du bouton flottant « Ajouter un article » lorsque le planificateur est ouvert, et affichage d’un seul message de confirmation exact après un rééquilibrage réussi sans avis contradictoire.
              </p>
            </div>
          </div>
        </section>

        {/* Version 14 décembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              14 décembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Répartition 2 bagages (cabine + soute), marge « Tout le reste », rapprochement 7 jours (22,9 L), cloche d’alertes et rééquilibrage double contrainte
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Mode deux bagages réel, marge « Tout le reste » (+0 / +5 / +10 L) et alertes de capacité</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Le mode « Cabine + soute » affiche désormais deux fiches distinctes (Cabine 35 L rigide / 38 L souple vs Soute 65 L moyen / 85 L grand) avec litres restants sur /fr/outfit-calculator/ et dans l’espace voyage, sans créneau fantôme en palier 3-2-1 et avec conservation des choix lors du changement de langue ou d’onglet. L’ajout du sélecteur « Tout le reste » (+0 L, +5 L, +10 L) déclenche des avis explicites dès 90 % (« Remplissage serré ») et au-delà de 100 % (« Ne rentre pas ») avec 3 pistes concrètes d’ajustement.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Rapprochement exact de la liste 7 jours (22,9 L de vêtements), démo YYZ → LHR et cloche bilingue</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Alignement complet entre /fr/packing-list-7-day/ et le calculateur de tenues : 30,4 L de garde-robe &minus; 7,5 L portés = 22,9 L de vêtements rangés (+ 2,0 L trousse TSA/techno = 24,9 L au total). Le voyage démo YYZ → LHR garde chaque article à quantité ≤ 3, place l’appareil photo en cabine, évite les doublons au rechargement et synchronise la déduplication, la traduction dynamique et le compte à rebours des pastilles dans la cloche d’alertes.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Solveur de rééquilibrage double contrainte (poids et volume simultanés)</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Lorsqu’un bagage dépasse à la fois son plafond de poids et son volume en litres, l’optimiseur recherche la combinaison minimale de déplacements qui résout les deux limites sans dépasser les capacités de destination ni les règles sur les liquides et les articles essentiels, ou affiche clairement pourquoi aucun déplacement sécuritaire n’est possible.
              </p>
            </div>
          </div>
        </section>

        {/* Version 13 décembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              13 décembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Modèle de volume (L), rotation 3e couche, démo YYZ → LHR, liens de partage et finition Flair
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Modèle complet de volume estimé en litres (L) et rééquilibrage conscient de l’espace</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Ajout d’estimations de volume (L) sur les bagages (coque rigide vs sac souple), les articles, Mes articles et la déduction portée au départ sur la liste capsule 7 jours (30,9 L au total &minus; 7,5 L portés = 23,4 L estimés dans la valise). Les suggestions de rééquilibrage vérifient désormais l’espace volumétrique disponible du bagage cible sans jamais dépasser le plafond de poids ni les règles de liquides.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Parité de la 3e couche de l’échelle de tenues et nouveau voyage démo YYZ → LHR</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Correction de la rotation quotidienne pour inclure toutes les couches du palier actif (60 combinaisons en 5-4-3-2-1, comptes et poids identiques entre l’application et /fr/outfit-calculator/ à 2, 4, 5 et 7 nuits), et refonte du voyage démo d’accueil à 3 bagages (Toronto YYZ &rarr; Londres LHR, tare réaliste de 7,0 lb sur la valise cabine, 1 article sur la soute pour illustrer un rééquilibrage sûr en un clic).
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Fiabilité des liens de partage, libellés des rappels de départ et guide Flair Airlines</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Résolution d’un conflit de concurrence sur l’horodatage de création lors de la publication des liens de partage en lecture seule avec messages d’erreur simplifiés, séparation claire des rappels planifiés et des envois passés (ex. « Rappel 14 j ») dans la cloche de l’en-tête, et harmonisation des dates vérifiées, parenthèses et notes USD par rangée sur Flair Airlines.
              </p>
            </div>
          </div>
        </section>

        {/* Version 12 décembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              12 décembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Libellés des rappels de départ, fenêtres passées et clarté hors connexion
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Échelle de tenues (3-2-1, 3-3-3, 5-4-3-2-1), calculateur public, Mes articles et partage révocable</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Déploiement de l’échelle complète de tenues avec réduction par lessive et rotation par jour alimentant les balances de bagages, du calculateur public bilingue /fr/outfit-calculator/, de la bibliothèque manuelle « Mes articles » à poids personnalisé réutilisable entre voyages, et des liens de partage en lecture seule révocables sur tous les forfaits (sans aucune donnée personnelle ni Portefeuille).
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Affichage exact du panneau Rappels de départ (EN et FR)</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Correction de l’en-tête et du corps de la cloche de rappels afin de compter les alertes courriel planifiées lorsque la liste n’est pas vide (sans jamais afficher « Tous vos rappels de départ sont à jour » ni « Aucun rappel de départ actif » au-dessus d’alertes existantes), d’indiquer l’état « Fenêtre passée » pour les alertes dont l’heure d’envoi est dépassée au lieu de « Planifié » ou « Courriel requis », et de préciser qu’une connexion est requise pour recevoir les courriels en mode déconnecté.
              </p>
            </div>
          </div>
        </section>

        {/* Version 10 décembre 2026 (suivi) */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              10 décembre 2026 (Suivi)
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Liens FAQ directs, règle de poids Air Transat, unités cm et liens guides sur 112 calculateurs
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Liens Sun Country sans redirection, politique poids Air Transat et unités cm</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Mise à jour des liens Sun Country dans /fr/faq/ et les guides populaires vers /fr/airlines/sun-country-airlines-baggage/ (zéro redirection 301), harmonisation d’Air Transat sous aucune limite numérique stricte en cabine dans le vérificateur, la FAQ et l’analyseur de poids (article personnel inchangé à 17 × 12 × 5 po / 43 × 31 × 13 cm), ajout des dimensions métriques en cm sur les 112 pages calculateur ainsi que des liens directs vers les guides Flair, Air Transat, WestJet et Sun Country sur chaque calculateur.
              </p>
            </div>
          </div>
        </section>

        {/* Version 10 décembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              10 décembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Polissage mobile, cohérence des comptes à rebours, Stripe CAD sans conversion et FAQ Flair priorisée
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
                <span>Menus mobiles, impression, compte à rebours unifié et liste porte d’embarquement en français</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Affichage du sélecteur de date dans un portail hors panneau afin qu’il ne soit jamais tronqué à 390 px et 540 px, retour à la ligne des badges Liquides conformes, onglets et vignettes d’indice sans coupure ni défilement caché, manifestes imprimables adaptés sur une largeur de feuille et alignement exact des jours restants entre le tableau de bord et l’espace voyage ainsi que des éléments de liste en français sur /fr/.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Contexte tarifaire des guides populaires, pied de page $ CA, Stripe CAD et FAQ / calculateurs SEO</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Précision de l’itinéraire et du tarif sur les guides populaires (Flair, Air Transat, WestJet, Sun Country, Porter), affichage « Forfaits dès 1,99 $ CA/mois », masquage des appels d’inscription pour les comptes connectés, durcissement du paiement Stripe CAD sans conversion Adaptive Pricing, question Flair en tête des FAQ et liens canoniques vers /fr/privacy/.
              </p>
            </div>
          </div>
        </section>

        {/* Version 9 décembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              9 décembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Vérificateur article personnel, 112 calculateurs par compagnie, FAQ 27 questions et URL canoniques
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Vérificateur d’article personnel (/fr/personal-item-checker/) et 112 pages calculateur</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Lancement du vérificateur d’article personnel sous le siège couvrant les 56 fiches aériennes (39 compagnies avec dimensions L &times; l &times; H vérifiées et 17 compagnies indiquées honnêtement sans aucun chiffre inventé), ainsi que 112 pages calculateur dédiées EN et FR (/fr/airlines/&lt;compagnie&gt;-baggage-calculator/).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Guides Flair / Transat / WestJet / Sun Country, FAQ élargie (27 questions) et barre oblique finale</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Actualisation des guides Flair Airlines, Air Transat, WestJet et Sun Country avec liens directs vers le vérificateur d’article personnel et les calculateurs, élargissement de la page /fr/faq/ à 27 questions alignées avec les données structurées FAQPage, et uniformisation des URL canoniques avec barre oblique finale dans les plans de site et /llms.txt.
              </p>
            </div>
          </div>
        </section>

        {/* Version 8 décembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              8 décembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Contexte tarifaire par itinéraire, clarté $ CA, libellés unifiés, fenêtres étroites et libellés d’avatar
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Contexte tarifaire explicite sur les 56 compagnies et affichage $ CA / CAD</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Ajout de la région d’itinéraire et de la famille tarifaire sur chaque montant de 1er bagage enregistré (répertoire, fiches aériennes, calculateur de frais, aperçu d’accueil et FAQ, incluant la distinction Base/Standard Amérique du Nord et Soleil 45 $ CA vs transatlantique 90 $ CA sur Air Canada et Écono prépayé ~40 $ CA sur WestJet), affichage explicite en dollars canadiens ($ CA / CAD) sur la page Tarifs, et précisions logicielles pour les balances à bagages intelligentes et barèmes statiques 2026.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Libellés unifiés, bannière de synchronisation, avatars par courriel et fenêtres étroites (540 px / 390 px)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Unification du badge « Liquides conformes » et de « Synchro infonuagique » partout dans l’application, retrait définitif de la mention « Google Account » sur les comptes inscrits par courriel, masquage strict de la bannière d’invite de connexion pour les comptes connectés, espacement propre de l’en-tête entre le logo GateReady et le sélecteur EN/FR à 540 px et suppression du découpage vertical dans le créateur de voyage à 390 px et 540 px.
              </p>
            </div>
          </div>
        </section>

        {/* Version 7 décembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              7 décembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Courriels de vérification GateReady, précision des alertes de départ, cohérence de 56 compagnies et partage invité
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Cohérence des 56 compagnies aériennes et pool cabine combiné ANA / JAL (22 lb / 10 kg)</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Harmonisation de la franchise enregistrée British Airways à 50 lb (23 kg) sur toutes les fiches et tableaux, correction des paliers de surpoids Frontier et Spirit à 41–70 lb au-dessus de 40 lb, alignement d’Allegiant (aucune limite numérique de poids en cabine) et uniformisation du libellé « pool cabine combiné (cabine + personnel) » de 22 lb (10 kg) sur ANA et Japan Airlines dans l’onglet Bagages, la liste de vérification et l’exportation imprimable.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Alertes de départ exactes (14 j / 7 j / 3 j / 24 h), courriels GateReady et paiements CAD</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Déclenchement des alertes de départ uniquement dans la fenêtre calendaire exacte de chaque jalon (avec exclusion stricte des voyages démo), envoi des courriels d’invitation et de vérification directement sous la marque GateReady via alerts@gateready.ca, verrouillage du paiement Stripe Checkout en CAD sur les 6 variantes Silver/Gold/Platinum, correction des menus mobiles (&le; 600 px), redirections 301 /guides &rarr; /airlines/ et partage rapide des listes pour les invités sans connexion.
              </p>
            </div>
          </div>
        </section>

        {/* Version 6 décembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              6 décembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Courriels d’invitation compagnon, liaison de compte et liaisons permanentes des secrets Worker
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Mail className="w-4 h-4 text-purple-600" />
                <span>Restauration des courriels d’invitation compagnon, liaison de compte et secrets Cloudflare permanents</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Rétablissement de l’envoi réel des courriels d’invitation compagnon via Resend, finalisation du flux de liaison de compte invité, activation des liaisons permanentes pour les 10 secrets de production sur le Worker Cloudflare (Stripe Checkout, webhooks, alertes de départ, Resend et Firestore), ajout du lien « Gérer l’abonnement » (portail Stripe) dans le menu Compte et déclenchement vérifié des premières alertes de départ automatisées.
              </p>
            </div>
          </div>
        </section>

        {/* Version 30 novembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              30 novembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Précision d’addition des poids, accents français (Montréal / Québec) et expansion à 56 compagnies aériennes
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Ajout de 14 compagnies aériennes mondiales (42 → 56) dont l’Afrique et l’Amérique latine</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Publication de 14 nouveaux guides bilingues EN/FR (Ethiopian Airlines, Aer Lingus, LOT Polish Airlines, Icelandair, Philippine Airlines, Aeroméxico, Copa Airlines, LATAM Airlines, Avianca, Air China, China Southern Airlines, China Eastern Airlines, China Airlines et IndiGo) avec barèmes de frais publiés, familles tarifaires, calculateur, FAQ structurées JSON-LD et cartes de site mises à jour.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Scale className="w-4 h-4 text-purple-600" />
                <span>Addition exacte des poids affichés et orthographe française Montréal / Québec</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Normalisation des calculs de poids (arrondi à 0,1 près par article avant addition des contenants, bagages et voyages en lb et kg, incluant badges de limite exacte 50,0 lb / 23,0 kg, rééquilibrage et frais d’excédent) ainsi que normalisation des accents français sur /fr/ (Montréal, Québec, Gare Centrale de Montréal) avec recherche insensible aux accents.
              </p>
            </div>
          </div>
        </section>

        {/* Version 27 novembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              27 novembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Lancement complet en français québécois / canadien (fr-CA) et expansion des politiques aériennes
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
              <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>64 pages indexables sous /fr/… et application complète en français (fr-CA)</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Déploiement intégral du français québécois / nord-américain sur les 64 itinéraires publics (guides d’intention, calculateur de frais, répertoire et 42 guides de compagnies aériennes) avec balises hreflang réciproques (en-CA, fr-CA, x-default), plan de site bilingue, prérendu HTML complet, sélecteur de langue EN/FR et interface applicative dans les 5 modes de transport (Avion, Train, Voiture, Autobus, Croisière).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-600" />
                <span>FAQ Flair Airlines, balisage FAQPage exact et correspondance de recherche</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Mise à jour du titre, de la méta-description, de la réponse rapide et de la terminologie pour Flair Airlines avec publication d’une FAQ en 3 questions synchronisée mot pour mot avec le balisage structuré FAQPage JSON-LD.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <Scale className="w-4 h-4 text-purple-600" />
                <span>Plafonds de poids en cabine sur 7 guides aériens (vérifié le 27 novembre 2026)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Ajout de sections dédiées aux limites de poids du bagage de cabine (vérifiées le 27 novembre 2026) pour Flair Airlines, Finnair, Singapore Airlines, Porter Airlines, Turkish Airlines, Japan Airlines (JAL) et JetBlue Airways.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Équipement sportif, tableaux par classe et comparatif tarifaire Porter</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Publication des règles officielles pour l’équipement sportif (vérifiées le 27 novembre 2026) sur Finnair, Singapore Airlines, Turkish Airlines et JAL ; tableaux distincts Économique, Affaires et Première classe sur Singapore Airlines et JAL ; tableau comparatif PorterClassic Base vs Standard ; liens internes enrichis vers le calculateur de frais.
              </p>
            </div>
          </div>
        </section>

        {/* Version 26 novembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              26 novembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Passe de cohérence production : en-tête unifié, captures réelles, règles TSA vs ACSTA et vérification de 42 compagnies
            </span>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Navigation publique unifiée, règles TSA vs ACSTA et paiement Stripe</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                En-tête public unifié où le logo GateReady ramène toujours à la page d’accueil publique, captures d’écran authentiques de l’interface, distinction claire entre TSA (É.-U.) et ACSTA (Canada, 100 mL dans un sac refermable de 1 L), mise à jour des 42 transporteurs (dont Spirit archivé au 2 mai 2026), rééquilibrage partiel exact sur la démo d’accueil et accès complet aux 6 variantes d’abonnement Stripe.
              </p>
            </div>
          </div>
        </section>

        {/* Version 24 novembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
              24 novembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Découvrabilité IA, données structurées et guides d’intention
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-600" />
              <span>Publication de /llms.txt et lancement de 3 guides dédiés</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Index /llms.txt lisible par les moteurs de réponses, schémas JSON-LD unifiés et lancement de 3 guides prérendus (/tsa-liquids-checker, /carry-on-checker, /packing-list-7-day).
            </p>
          </div>
        </section>

        {/* Versions précédentes octobre / début novembre 2026 */}
        <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold">
              Octobre – 23 novembre 2026
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Optimiseur Rééquilibrer les bagages, modes multimodaux et centre de conformité
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Déploiement du rééquilibrage par lots partiels avec annulation sans perte, suppression serveur irréversible du compte, isolement strict entre les 5 modes de transport (Avion, Train, Voiture, Autobus, Croisière), déduction du poids à vide (tare), étiquettes de récupération QR et centre de confiance complet.
            </p>
          </div>
        </section>
      </PageLayout>
    );
  }

  return (
    <PageLayout pathname="/changelog/">
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          GateReady Product Updates & Changelog
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300">
          We continuously refine GateReady to deliver accurate baggage limits, reliable tare calculations, and seamless packing workflows.
        </p>
      </section>

      {/* Release Dec 18, 2026 (Send-Back Fixes + 20-Airline Expansion) */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-700 text-white font-mono text-xs font-bold shadow-xs">
            December 18, 2026 (Send-Back &amp; 76-Airline Expansion)
          </span>
          <span className="text-xs text-slate-500 font-medium">
            20 New Airlines (56 → 76 Entries), Carry-On-Included Verdicts, Signed-In Save-to-Trip Fix, Locale-Preserved Inputs &amp; Delete-Account Menu
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Added 20 Global Airlines (56 → 76 Policy Entries: 75 Active + 1 Archived)</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Published audited trilingual EN/FR/ZH guides, fare tables, and 60 new per-airline calculators across 20 carriers: AirAsia, Thai Airways, Malaysia Airlines, EgyptAir, Royal Air Maroc, Saudia, Air New Zealand, Virgin Australia, Cebu Pacific, Norwegian, Brussels Airlines, Aegean Airlines, Pegasus Airlines, flydubai, Air Arabia, Gulf Air, ZIPAIR Tokyo, Jetstar Airways, Vueling, and Condor (expanding sitemaps to 178 URLs per locale / 534 total; 53 carriers with audited underseat dimensions and 23 without fixed box specs). Skipped Scoot and Oman Air in this batch because their published fare-family/route tables lacked consistent zero-guess coverage under our static audit standard.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Carry-On-Included Verdicts, Signed-In Save-to-Trip, Cross-Locale State, /llms.txt &amp; Porter Transatlantic Audit</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Generalized the &ldquo;Included on this fare&rdquo; verdict card to every fare with a free overhead carry-on (including Air Transat Eco Standard, showing CAD $40 checked / +CAD $100 overweight as secondary details without a headline fee line; Flair Bundle, Flair Bare CAD $39/$49, and Porter unchanged); ensured guest CTA dismissal never suppresses &ldquo;Save to trip&rdquo; once signed in; preserved airline, fare, route, weight, and dimension inputs across EN/FR/中文 locale switches; surfaced &ldquo;Delete Account &amp; Erase Cloud Data&rdquo; directly in the Avatar Menu and Dashboard; tightened Simplified Chinese luggage copy; updated /llms.txt for /zh/ and 76 carriers; and documented Porter Transatlantic checked fees (Basic: CAD $85 1st / CAD $100 2nd; Standard: Included ($0) 1st / CAD $100 2nd; official source: https://www.flyporter.com/en-ca/travel-information/baggage).
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 17, 2026 (Redirects Consolidation) */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-slate-700 text-white font-mono text-xs font-bold shadow-xs">
            December 17, 2026 (Infrastructure)
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Cloudflare _redirects Consolidation &amp; Build Guard (No User-Facing Change)
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
          <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-purple-600" />
            <span>Static-First _redirects Consolidation &amp; Dynamic Limit Guard</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Reordered public/_redirects so all 119 static exact-match 301 rules precede the 3 wildcard (*) dynamic rules (cutting Cloudflare’s counted dynamic rules from 120 to 3 with identical redirect targets and status codes) and added a local build guard failing above 90 dynamic rules. No user-facing change.
          </p>
        </div>
      </section>

      {/* Release Dec 15, 2026 (Simplified Chinese Launch) */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-700 text-white font-mono text-xs font-bold shadow-xs">
            December 15, 2026 (Simplified Chinese /zh/)
          </span>
          <span className="text-xs text-slate-500 font-medium">
            138 Simplified Chinese (zh-Hans) Pages, Reciprocal Hreflang, Metric kg/cm Defaults, UK ETA Parity &amp; CAD Pricing
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>138 Simplified Chinese (/zh/) Pages &amp; Full zh-Hans App Localization</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Mirrored all 138 public pages under /zh/… (55 active + 1 archived airline guides, per-airline calculators, Personal-Item Checker, Outfit Calculator, 7-day packing list, Cabin Intel, Cash-or-Card guides, and company/legal pages) with reciprocal hreflang (en-CA, fr-CA, zh-Hans, x-default), /sitemap-zh.xml, the 3-way EN / FR / 中文 switcher, and full Simplified Chinese in-app workflows.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Metric kg/cm Defaults on First /zh/ Visit, UK ETA Parity &amp; Unchanged CAD Pricing</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Defaulted first-time /zh/ visitors without a saved unit preference to kg and cm (while never overriding explicit unit choices across language switches), preserved identical audited airline fee numbers and CAD plan pricing (Free through Platinum CA$4.99/mo), and added Simplified Chinese UK ETA checklist parity and departure alert emails.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 15, 2026 (Send-Back) */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-700 text-white font-mono text-xs font-bold shadow-xs">
            December 15, 2026 (Send-Back)
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Included-Fare Verdicts, Result CTA Timing, ?airline= Slug Routing &amp; UK ETA
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Included-Fare Verdicts, Result CTA Gating &amp; ?action=new_trip Hydration</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Added positive &ldquo;Included on this fare&rdquo; badges with zero invented fee numbers whenever both carry-on and 1st checked bags are CA$0 (such as Flair Bundle, Air Transat Eco Standard Transatlantic, and WestJet Econo Transpacific), held guest trial CTAs until user interaction (with signed-in &ldquo;Save to trip&rdquo; on standalone checker/calculator results fully restored Dec 18 even after prior guest CTA dismissal), and hydrated full carrier, fare, region, and bag selections from /?action=new_trip.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>?airline= Routing, 540px Select Fit, Toolbar Add Item &amp; UK ETA</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Resolved ?airline=&lt;slug&gt; deep links (including ?airline=flair-airlines) across /baggage-fee-calculator/, /personal-item-checker/, and /outfit-calculator/, shortened route-region dropdown labels so 540px selects fit cleanly without truncation, kept an explicit Add Item button in the checklist toolbar while the outfit planner is expanded, normalized packed-count spacing, clarified software weight meter wording, and added UK ETA alongside ESTA, Canada eTA, and ETIAS.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 14, 2026 (Conversion Build) */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            December 14, 2026 (Conversion Build)
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Audited Money-at-Stake Callouts, Result-Tied Trial CTAs &amp; Gold Companion Sync Framing
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Audited Fee-Impact Lines Across Checkers &amp; Calculators (Zero Invented Figures)</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Added contextual money-at-stake callouts sourced strictly from GateReady’s audited carrier, fare-family, and route-region tables across /personal-item-checker/, /outfit-calculator/, /baggage-fee-calculator/, and all 112 per-airline calculators — rendering no fee line whenever a selected airline omits published sizer box dimensions or applies zero fees.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Result-Tied Dismissible CTAs &amp; Gold Companion / Platinum Family Outcomes</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Rendered result-tied trial CTAs directly beneath calculated verdicts (dismissible across pages for the session and automatically switching to &ldquo;Save to trip&rdquo; for signed-in users without gating direct answers) and led Gold (CA$3.99/mo · 2 travelers synced) and Platinum (CA$4.99/mo · unlimited family sharing) surfaces with clear traveler outcomes while keeping read-only share links free and revocable on all tiers.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Narrow-Viewport Outfit Planner Layout &amp; Consistent Post-Rebalance State</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Fixed narrow-width (540px and 390px) header wrapping and per-day rotation column sizing so Top, Bottom, and Layer controls remain fully visible without right-edge clipping, hid the floating &ldquo;+ Add Item&rdquo; button whenever the planner is open, and ensured Rebalance Bags displays a single accurate confirmation once every bag is within its limit.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 14, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            December 14, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">
            True 2-Bag Split Mode, &ldquo;Everything Else&rdquo; Allowance, 7-Day 22.9 L Reconciliation, Alerts Bell Polish &amp; Dual-Limit Rebalance
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>True Carry-On + Checked Split, &ldquo;Everything Else&rdquo; Volume Allowance &amp; Fit Warnings</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Carry-On + Checked split mode now models two separate bags side by side (Carry-On 35 L hard-shell / 38 L fabric vs Checked 65 L medium / 85 L large) with remaining-litres readouts across /outfit-calculator/ and the workspace planner, removes the phantom 4th top slot in 3-2-1 mode, persists inputs across EN/FR reloads and tab switches, and adds a 0 L / +5 L / +10 L &ldquo;Everything else&rdquo; selector with explicit &ge;90% tight-fit and &gt;100% won&rsquo;t-fit guidance.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>7-Day Capsule Volume Parity (22.9 L Clothing), Demo YYZ → LHR Hygiene &amp; Alerts Bell Sync</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Reconciled /packing-list-7-day/ directly with the 7-night outfit calculator (30.4 L wardrobe &minus; 7.5 L worn = 22.9 L clothing packed; +2.0 L TSA/tech kit = 24.9 L total), kept every YYZ → LHR sample trip entry at qty &le;3 with the mirrorless camera in Carry-On without duplicate demo trips on reload, and fixed Alerts Bell language switching, duplicate row collapsing, badge parity, and departure-countdown trigger labels.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Dual-Constraint Weight &amp; Volume Rebalance Solver</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Upgraded Rebalance Bags to find minimum-move combinations that resolve bags exceeding both weight limits and litre volume capacity simultaneously while strictly enforcing destination headroom, TSA/CATSA &gt;100 mL cabin liquids lockouts, and protected essentials, or return an explicit reason when no safe combination fits.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 13, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            December 13, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Litre Volume Model, 3rd-Layer Rotation Parity, YYZ → LHR Demo, Share Reliability &amp; Flair Polish
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Site-Wide Estimated Volume (L) Tracking &amp; Volume-Aware Rebalancing</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Added estimated packing volume in litres across bags (hard-shell vs soft-sided fill limits), checklist items, custom My Items weights/volumes, and worn travel-day deductions on the 7-day capsule (30.9 L total &minus; 7.5 L worn = 23.4 L packed). Auto-rebalance checks receiving bag volume headroom alongside weight limits and TSA liquids compliance.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Outfit Ladder 3rd-Layer Rotation Fix &amp; 3-Bag YYZ → LHR Sample Trip</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Fixed daily capsule rotation so multi-day trips cycle every layer in the tier (60 combinations for 5-4-3-2-1, matching /outfit-calculator/ across 2, 4, 5, and 7 nights in EN and FR), and refreshed the interactive homepage demo and sample trip to a realistic 3-bag Toronto YYZ &rarr; London LHR itinerary with a 7.0 lb roller tare weight and safe 1-click rebalance.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Share-Link Write Race Fix, Clean Alerts Bell Sections &amp; Flair Guide Copy Polish</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Fixed a concurrent write race on share-link creation timestamps and sanitized share dialog error messages, partitioned header Departure Reminders cleanly between active alerts (e.g., &ldquo;14-day alert&rdquo;) and past-window history, and cleaned Flair Airlines guide verified-date parity, nested parentheses, and per-row checked bag USD notes.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 12, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            December 12, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Departure Reminders Bell Wording, Past-Window Status &amp; Signed-Out Clarity
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Outfit-Count Ladder, Public Outfit Calculator, My Items Library &amp; Revocable Share Links</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Added the 3-2-1 (&le;3 nights), 3-3-3 (4–5 nights), and 5-4-3-2-1 (6+ nights) outfit ladder with laundry-aware reductions and per-day rotation feeding directly into bag scales, the public bilingual /outfit-calculator/ tool, manual custom-weight &ldquo;My items&rdquo; saved to your account and reusable across trips, and revocable read-only share links across every plan tier (Free through Platinum) omitting all account PII and Travel Wallet data.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Accurate Departure Reminders Header Counts &amp; Past-Window Display (EN + FR)</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Updated the header alerts bell panel so the status line counts active scheduled email alerts whenever present (showing &ldquo;All caught up&rdquo; and &ldquo;No active departure reminders&rdquo; only when both lists are empty), badges alerts whose send time has passed as &ldquo;Past window&rdquo; instead of &ldquo;Scheduled&rdquo; or &ldquo;Email needed&rdquo;, and clarifies when sign-in is required for email delivery while signed out.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 10, 2026 (Send-Back) */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            December 10, 2026 (Send-Back)
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Zero-Redirect FAQ Links, Air Transat Weight Alignment, Metric cm &amp; 112-Calculator Guide Links
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Canonical Sun Country FAQ Links, Air Transat Weight Consistency &amp; Calculator Cross-Links</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Updated FAQ hub and Popular Guides Sun Country links directly to /airlines/sun-country-airlines-baggage/ (zero 301 redirects), aligned Air Transat carry-on weight messaging (no strict numeric weight limit — lift unassisted) across the Carry-On Checker, Carry-On FAQs, and bag weight analyzer while preserving 17 × 12 × 5 in (43 × 31 × 13 cm) personal-item specs, added metric cm dimensions alongside inches across all 112 calculator pages, and added direct guide links for Flair, Air Transat, WestJet, and Sun Country on every per-airline calculator.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 10, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            December 10, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Mobile Portal Picker, Print Wrapping, Countdown Parity, CA$ Footer, Stripe CAD Lock &amp; SEO Refinement
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Mobile Popover &amp; Wrapping Polish, Print Manifest Fit &amp; Countdown Alignment</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Portaled the departure calendar outside scrollable cards so it clears 390 px / 540 px viewports cleanly, made bag/checklist liquid badges, workspace tabs, and readiness tiles wrap without truncation, fixed print table horizontal overflow, unified countdown math across Dashboard and Workspace cards, and localized saved Gate Ready items cleanly on /fr/.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Popular Guide Fare Context, CA$ Footer, Stripe CAD Session Lock &amp; FAQ Priority</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Added route/fare context on Popular Guides summaries, prefixed footer pricing with CA$1.99/mo, hid account-creation CTAs for signed-in accounts, enforced explicit currency=cad &amp; adaptive_pricing disabled in Checkout sessions, and moved the Flair personal-item FAQ to the top of Popular Baggage FAQs with a canonical /privacy/ link.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 9, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            December 9, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Personal-Item Size Checker, 112 Per-Airline Calculators, 27-Q&amp;A FAQ Hub &amp; Canonical Trailing Slashes
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Personal-Item Size Checker (/personal-item-checker/) &amp; 112 Programmatic Airline Calculators</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Launched the standalone underseat Personal-Item Size Checker covering all 56 airline policy entries (39 with audited L &times; W &times; H dimensions and 17 honestly labeled without invented dimensions) alongside 112 bilingual EN+FR per-airline calculator pages at /airlines/&lt;airline&gt;-baggage-calculator/.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Refreshed Flair/Transat/WestJet/Sun Country Guides, 27-Q&amp;A FAQ Hub &amp; Trailing-Slash URLs</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Updated Flair Airlines, Air Transat, WestJet, and Sun Country guides with direct cross-links to the Personal-Item Checker and per-airline fee calculators, expanded /faq/ from 10 to 27 traveler Q&amp;As synced verbatim with FAQPage JSON-LD, and standardized trailing-slash canonical URLs across routing, sitemaps, and /llms.txt.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 8, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            December 8, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Route/Fare Fee Context, CA$ Pricing Clarity, Unified Badges, Narrow Viewports &amp; Email Account Labels
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Explicit Route &amp; Fare Context Across 56 Airlines + CA$ Billing Display</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Added explicit route-region and fare-family context to every 1st checked bag fee across Airline Index cards, individual guides, the Fee Calculator, FAQ answers, and homepage carrier previews (including Air Canada Basic/Standard North America &amp; Sun CAD $45 vs Transatlantic Basic $90 CAD, and WestJet Econo prepaid ~$40 CAD), clarified CA$ / Canadian-dollar billing across /pricing, and added honest copy clarifying software Smart Luggage Scales and static published 2026 tables.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Unified Liquids &amp; Sync Labels, Sync Banner Guard &amp; 540 px / 390 px Layouts</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Standardized one canonical &ldquo;Liquids Pass&rdquo; badge and &ldquo;Cloud Sync&rdquo; label everywhere, removed misattributed &ldquo;Google Account&rdquo; tooltips from email/password accounts, suppressed the guest sync banner cleanly whenever signed in, prevented logo-to-language-switcher overlap at 540 px, and eliminated vertical clipping in the Trip Creator dialog across 540 px and 390 px viewports.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 7, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            December 7, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">
            GateReady Verification Emails, Exact Departure Alert Windows, 56-Airline Consistency &amp; Guest List Sharing
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>56-Airline Allowance Consistency &amp; ANA / JAL 22 lb (10 kg) Combined Cabin Pool</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Standardized British Airways checked allowance to 50 lbs (23 kg) across guide tables and direct summaries, corrected Frontier &amp; Spirit overweight tiers to 41–70 lbs above 40 lbs, aligned Allegiant’s no-limit carry-on summary copy, and unified ANA &amp; Japan Airlines (JAL) 22 lb (10 kg) combined cabin pool wording across Luggage meters, Packing Checklists, Trip Summaries, and Print Manifests.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Exact Departure Alert Windows, Branded Verification Emails &amp; CAD Stripe Checkout</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Scoped departure alert triggers strictly to each milestone’s calendar-day window (14d, 7d, 3d, 24h) with full demo trip exclusion, launched GateReady-branded verification and companion invite emails from alerts@gateready.ca, locked Stripe Checkout to CAD across all 6 Silver/Gold/Platinum billing SKUs, fixed narrow-viewport (&le;600 px) account popovers, added 301 /guides &rarr; /airlines/ redirects, and exposed guest packing list sharing without login.
            </p>
          </div>
        </div>
      </section>

      {/* Release Dec 6, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            December 6, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Companion Invite Emails, Account Linking Flow &amp; Permanent Worker Secret Bindings
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Companion Invite Email Delivery, Account Linking &amp; Production Secret Bindings</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Restored live Resend delivery for companion trip invitation emails and end-to-end invitee account linking, locked permanent Cloudflare Worker secret bindings across all 10 production credentials (Stripe Checkout, webhooks, Resend, and Firestore), added Manage Subscription (Stripe Billing Portal) inside Account settings, and verified live scheduled departure-alert delivery.
            </p>
          </div>
        </div>
      </section>

      {/* Release Nov 30, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            November 30, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Exact Displayed Weight Sums, French Diacritics &amp; 56-Airline Global Expansion
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>14 Global Airlines Added (42 → 56), Expanding to Latin America &amp; Africa</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Added 14 complete bilingual EN/FR airline baggage guides and fee calculator profiles (Ethiopian Airlines, Aer Lingus, LOT Polish Airlines, Icelandair, Philippine Airlines, Aeroméxico, Copa Airlines, LATAM Airlines, Avianca, Air China, China Southern Airlines, China Eastern Airlines, China Airlines, and IndiGo) with published fare families, on-page FAQs, FAQPage JSON-LD, and bilingual sitemap coverage.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Scale className="w-4 h-4 text-purple-600" />
              <span>Displayed Weight Consistency &amp; French Location Diacritics</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Unified displayed weight arithmetic across items, bags, trip summaries, limit badges (50.0 lbs / 23.0 kg exact-limit handling), rebalance suggestions, and fee checks in both lbs and kg, and added proper Quebec French diacritics (Montréal, Québec) across /fr/ while keeping accent-insensitive search.
            </p>
          </div>
        </div>
      </section>

      {/* Release Nov 27, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            November 27, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Quebec French (fr-CA) Localization, Search-Strengthening &amp; Official Airline Policy Expansion</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Complete Quebec / North American French (fr-CA) Launch</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Mirrored all 64 indexable pages under /fr/… with reciprocal hreflang (en-CA, fr-CA, x-default), bilingual sitemap index, full HTML prerendering, EN/FR language switcher, all 42 airline guides, and complete French app UI across all 5 travel modes.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-600" />
              <span>Flair Airlines Query Matching, On-Page FAQs &amp; Exact FAQPage JSON-LD</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Updated Flair Airlines title, meta description, direct quick answer, and personal-bag terminology, and published a 3-question on-page FAQ synchronized word-for-word with FAQPage JSON-LD structured data.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Scale className="w-4 h-4 text-purple-600" />
              <span>Carry-On Weight Limit Sections Across 7 Airline Guides (Verified November 27, 2026)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Added dedicated carry-on weight limit policy sections (verified November 27, 2026) across Flair Airlines, Finnair, Singapore Airlines, Porter Airlines, Turkish Airlines, Japan Airlines (JAL), and JetBlue Airways.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Sports Equipment Rules, Cabin Class Splits &amp; Porter Fare Comparison</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Published official Sports Equipment rules (verified November 27, 2026) for Finnair, Singapore Airlines, Turkish Airlines, and Japan Airlines (JAL); separated Economy, Business, and First Class tables on Singapore Airlines and JAL; and added a PorterClassic Basic vs PorterClassic Standard fare comparison table.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Baggage Fee Calculator SEO &amp; Internal Airline Links</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Updated the Baggage Fee Calculator title, meta description, and intro paragraph, surfaced a direct calculator callout on the Turkish Airlines baggage guide, and added descriptive internal airline links from both the homepage and fee calculator.
            </p>
          </div>
        </div>
      </section>

      {/* Release Nov 26, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            November 26, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Production Consistency Pass: Unified Public Header, Live App Screenshots, TSA vs. CATSA Rules &amp; 42-Airline Verification</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-2">
            <div className="font-bold text-purple-950 dark:text-purple-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Unified Public Navigation, Genuine UI Screenshots, TSA vs. CATSA Rules &amp; Terms Update</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Replaced legacy &ldquo;Back to App&rdquo; headers across all React and pre-rendered public pages with unified navigation (Home, How It Works, Interactive Demo, Pricing, Help / FAQ, Log In / Open App) where clicking GateReady always returns to the public homepage (/). Captured 6 genuine GateReady workspace screenshots for the Interactive Demo, added departure-aware US TSA 3-1-1 vs. Canadian CATSA (100 mL / 100 g in a 1 L resealable bag) guidance with official agency links, and updated Terms of Service to November 26, 2026.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Droplets className="w-4 h-4 text-sky-600" />
              <span>42-Airline Baggage Verification &amp; Spirit Shutdown Status (November 26, 2026)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Updated all 42 airline baggage records to November 26, 2026 (including Delta/American/United $45/$55 bag tiers, Allegiant&apos;s 50 lb checked cap, Air Transat&apos;s lift-unassisted cabin allowance, SAS Go Light carry-on exclusion, and Spirit Airlines&apos; May 2, 2026 cessation archive notice), and reinforced dynamic route, fare-family, loyalty, and operating-carrier disclaimers.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Scale className="w-4 h-4 text-purple-600" />
              <span>Interactive Real-UI Product Demo &amp; Live Guide Embedded Panels</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Added a live interactive product demonstration on the homepage backed by real bag weight math, suggest-first Rebalance Bags with exact partial-quantity Apply/Undo (moving only the proposed unit count and updating meters to match), and liquid rule checks — plus embedded real-UI panels across /tsa-liquids-checker, /carry-on-checker, /packing-list-7-day, and /pricing.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Packed Item Labels, Trip Card Names, 7-Day Math Consistency &amp; True HTTP 404</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Fixed per-bag labels to show packed vs total counts, elevated user trip names on dashboard cards, unified 7-day capsule weight math (15.2 lbs table / ~11.7 lbs packed / 17.2–18.7 lbs gross), fixed currency duplication on CAD fee badges, removed overstated real-time copy, and served HTTP 404 with noindex on unknown routes.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Tag className="w-4 h-4 text-amber-500" />
              <span>6 Stripe Checkout Variants, Direct Signup Flow &amp; Value-Moment Gating</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Wired dedicated monthly and annual Stripe Checkout variants for Silver ($1.99/mo, $19.99/yr), Gold ($3.99/mo, $29.99/yr), and Platinum ($4.99/mo, $39.99/yr) with 14-day money-back guarantee notes, added factual trial/refund/cancellation details on /pricing, and routed post-signup straight into trip creation with a sample trip option. Before a user packs an item, applies Rebalance, or views readiness, clicking Add Trip shows a brief neutral note rather than an upgrade modal and trip creation Step 2 omits the locked SILVER+ return-tracking panel; after that first value moment, Add Trip opens a contextual second-trip unlock prompt.
            </p>
          </div>
        </div>
      </section>

      {/* Release Nov 24, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            November 24, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">AI Search Discoverability, Structured Data, Answer-Ready Carrier Summaries &amp; Intent Guides</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-600" />
              <span>Machine-Readable /llms.txt, AI Crawler Allowance &amp; Unified JSON-LD</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Published a plain markdown index at /llms.txt, opened /robots.txt explicitly to major AI search crawlers, standardized unified Organization/WebSite/SoftwareApplication/FAQPage/BreadcrumbList JSON-LD graphs, synchronized trailing-slash canonical URLs with sitemap.xml, and deduplicated the /pricing Silver callout.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Direct-Answer Airline Summaries &amp; Full 42-Airline Calculator Table</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Added concise plain-text direct-answer summaries directly beneath H1 headings on all 42 airline baggage guides, /airlines/, and /baggage-fee-calculator/, expanded the pre-rendered calculator fee table to include all 42 airlines verified November 4, 2026, and standardized airline meta descriptions.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Three Dedicated Intent Guides (/tsa-liquids-checker, /carry-on-checker, /packing-list-7-day)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Launched pre-rendered, FAQPage-annotated guides for TSA 3-1-1 &amp; Canadian CATSA liquid rules, airline carry-on gate sizer &amp; weight cap comparisons, and a 7-day 5-4-3-2-1 carry-on capsule packing weight matrix.
            </p>
          </div>
        </div>
      </section>

      {/* Release Nov 23, 2026 (Maintenance & Polish) */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            November 23, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Content Route Recovery, Weight Cap Parity, Route Heading &amp; Delete Count Fixes</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>/pricing, /changelog &amp; /faq Recovery + Theme-Aware Error Fallback</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Fixed a shared footer context dependency that caused /pricing, /changelog, /faq, and other standalone informational pages to trigger the error fallback outside the workspace provider, and updated the ErrorBoundary screen to follow your active light or dark theme.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Scale className="w-4 h-4 text-purple-500" />
              <span>Carry-On Decimal Cap Parity &amp; Accurate Delete Counts</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Aligned carry-on weight limit labels across Packing Checklist, Trip Summary, Luggage view, and Print Manifests to preserve carrier decimal limits (e.g., 26.4 lbs cap on Air France instead of truncating to 26 lbs), and updated trip delete confirmations to report true packed item counts separately from total items.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-500" />
              <span>Rail &amp; Cruise Route Heading Deduplication</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Eliminated duplicate parenthetical city names on Rail, Cruise, and Bus hubs (e.g., displaying Union Station (Toronto) and PortMiami cleanly instead of repeating (Toronto) or (Miami)) while keeping airport IATA codes intact on Flight headings.
            </p>
          </div>
        </div>
      </section>

      {/* Release Nov 23, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            November 23, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Partial Rebalance, Smart Greetings, Paid Chrome Cleanup, Liquid &amp; Validation Fixes</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Scale className="w-4 h-4 text-purple-500" />
              <span>Partial-Quantity Rebalance Bags &amp; Lossless Undo</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Updated the Rebalance Bags optimizer to split multi-quantity item stacks cleanly (e.g., moving only 2 of 6 items needed to resolve an overweight bag) instead of relocating entire stacks, while preserving TSA 3-1-1 liquid rules, essential-item guardrails, and exact 1-click Undo merge-back.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Droplets className="w-4 h-4 text-sky-500" />
              <span>Custom-Item Liquid Volume Detection &amp; Print Cap Parity</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Enhanced TSA 3-1-1 scanning to catch explicit volumes (oz, fl oz, ml, milliliters, full-size) on custom-named items even without standard toiletry keywords, surfaced liquid alerts on Gate Readiness bag cards, and synced Print &amp; PDF manifests directly with carrier weight policies.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Smart Content Greetings, Trip Validation &amp; Mode-Switch Isolation</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Keyed "Welcome Back to GateReady" strictly on created trips across the hero and dashboard, required picking a verified origin and entering a destination before creating or advancing trips, cleared stale flight fields when switching travel modes, removed upsell prompts for active paid and trial accounts, persisted dark/light theme across reloads and sign-outs, and fixed singular/plural count grammar.
            </p>
          </div>
        </div>
      </section>

      {/* Release Nov 22, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            November 22, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Mode-Aware Workspaces, Guest Save-Gate Timing, Carrier Verification &amp; UI Clarity</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Save-Gate Timing &amp; Last-Trip Guest Navigation</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Adjusted the guest save prompt to trigger only after packing items are added to a trip, persisted dismissal durably until account creation or list save, updated the secondary action label to "Maybe Later", and returned guests cleanly to the landing page when deleting their last remaining trip.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Mode-Aware Cruise, Train, Bus &amp; Road Trip Workspaces</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Removed flight-only headings, TSA rules, and airport terminology from non-flight trips, scoped baggage directories to the active transit mode, hid Terminal &amp; Station Maps on Car and Bus trips, and aligned print manifests with each mode&apos;s actual limits.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Carrier Policy Accuracy, Destination Search &amp; Print Watermark Clarity</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Added Southwest Airlines&apos; active-duty military checked-bag exemption, displayed dated Verified stamps across all 42 airline guides, updated UK entry references to uppercase ETA, prioritized London Heathrow (LHR) above disambiguated city matches, synced default bag labels when changing bag types, added the /airline-guides redirect to /airlines/, and softened the free PDF preview watermark behind manifest text.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Zero-Flash Header Badges, Homepage Preview Contrast &amp; Honest Copy</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Displayed the Free Plan badge consistently for guests and free users without blank pulse placeholders, fixed dark-theme input text contrast in the homepage trip preview, standardized singular/plural grammar, added onboarding re-open guards, and removed overstated live/alert labels from rule-based tools.
            </p>
          </div>
        </div>
      </section>

      {/* Release Nov 11, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            November 11, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Pricing Route Reliability &amp; Auth Context Resolution</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Dedicated /pricing Route Reliability Fix</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Resolved a client-side error boundary failure when navigating to or loading /pricing directly. Provided resilient authentication context resolution with safe fallbacks across guest and authenticated sessions, ensuring all four subscription tiers, the full feature comparison table, and Stripe checkout load instantly without runtime exceptions.
            </p>
          </div>
        </div>
      </section>

      {/* Release Nov 2, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow-xs">
            November 2, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Rebalance Bags Luggage Optimizer, Server-Side Account Deletion, Fare-Family Single Source of Truth & Settings Reachability</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Rebalance Bags Luggage Optimizer (Silver+)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Launched the Rebalance Bags Luggage Optimizer for Silver+ travelers. When any suitcase exceeds weight limits or approaches capacity, Rebalance evaluates your luggage manifest and suggests safe item transfers to lighter bags. Built strictly suggest-first with 1-click apply and complete undo. Rigidly enforces airline safety guardrails (never moving keys, passports, medications, or lithium power banks into checked bags) and displays an honest notice when no safe move exists.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Permanent Server-Side Account Deletion & Local Data Purge</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Enforced strict server-side completion of account deletion: the Cloud Firestore user profile, all synced trip records, and the Firebase Authentication user record are all permanently deleted before sign-out is reported. Local device trip state is completely purged at deletion time, preventing any resurrected trips on future visits or subsequent logins.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Fare-Family Single Source of Truth & Zero-Race Persistence</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Eliminated cloud-sync race conditions when changing fare families (Standard, Comfort/Latitude, Business). Trip banner writes through with server confirmation before the UI treats changes as saved, and re-reads the fresh saved fare whenever switching trips or opening the New Trip dialog.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Settings Modal Layout & Delete Account Button Visibility</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Fixed vertical viewport constraints in Settings & Preferences dropdown (`max-h-[85vh]` with smooth scrolling and sticky title), ensuring "Delete Account & Erase Cloud Data" is immediately visible and clickable by mouse/touch on any screen size.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Luggage Weight Math Unification</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Unified weight calculation math across Rebalance simulation and post-apply luggage state into a single formula (`calculateBagTotalWeightLbs` with consistent 1-decimal rounding), eliminating 0.1 lb prediction discrepancies.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>USD Currency Split Across Airline Guides</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Separated 1st-bag and 2nd-bag USD conversion notes onto their own table rows across Air Canada and WestJet guides in both SPA and server-rendered HTML.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Unified Support Channel & Streamlined Navigation</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Consolidated all customer communications into our single official Contact Support channel (csmappholdings@gmail.com) and organized site-wide navigation into compact, mobile-responsive footer columns.
            </p>
          </div>
        </div>
      </section>

      {/* Release Nov 1, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-mono text-xs font-bold">
            November 1, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Complete Plan Zero-Flash, Privacy Policy §5 In-App Deletion Synchronization & Multi-Modal Refinements</span>
        </div>

        <div className="space-y-3">

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Complete Plan Pill & Tier Badge Zero-Flash (Reload & New Tab)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Eliminated post-reload and new-tab plan pill flashes for authenticated users: trial expiration timestamps and active subscription tier states are held synchronously from cache, ensuring the header immediately renders "Platinum trial" and "PLATINUM Active" (or paid/free tiers) without ever flashing "Free Plan", "Upgrade PLANS", blank pills, or pulse loading skeletons.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Cruise Stateroom Storage Copy Cleanup</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Updated cruise carry-on dimensional guidance to use verified cruise-appropriate wording ("Terminal security clearance sizer · must fit through terminal screening sizer and stow in stateroom"), completely eliminating bus/coach terminology on cruise itineraries.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Privacy Policy §5 In-App Deletion Synchronization</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Updated Privacy Policy §5 (User Rights & Data Deletion) to document the in-app "Delete Account & Erase Cloud Data" control as the primary instant deletion mechanism, with email support as the fallback route.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Airline Currency Formatting & USD Equivalence Clarity</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Removed duplicate currency codes across airline guides and search index cards (rendering clean figures like "CAD $35"). Explicitly labelled all USD approximation figures across Canadian and European carrier guides with the exact bag tier they represent ("(1st bag) / (2nd bag)").
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Dismissible Email Verification Banner & Trip Header Placeholders</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Made email verification banners dismissible with persistence and prevented nagging active trial accounts. Removed raw "Not set" labels on optional trip banner fields in favor of clean, neutral prompts.
            </p>
          </div>
        </div>
      </section>

      {/* Release Oct 31, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-mono text-xs font-bold">
            October 31, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Head-Tag Verification, Search Architecture & Multi-Modal Mode Integrity Audit</span>
        </div>

        <div className="space-y-3">
          {/* Head-Tag & Meta Verification Report */}
          <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 space-y-3">
            <div className="font-black text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Head-Tag & Meta Verification Report (6 Sampled Core Routes)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Verified live server responses for canonical tag hrefs, unique meta descriptions, and absolute og:image/twitter:image URLs across 6 sampled routes:
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-purple-200 dark:border-purple-900/60 rounded-xl overflow-hidden">
                <thead className="bg-purple-100/70 dark:bg-purple-900/50 text-purple-950 dark:text-purple-200 font-bold">
                  <tr>
                    <th className="p-2 border-b border-purple-200 dark:border-purple-900">Route</th>
                    <th className="p-2 border-b border-purple-200 dark:border-purple-900">Canonical Tag (HREF)</th>
                    <th className="p-2 border-b border-purple-200 dark:border-purple-900">Meta Description</th>
                    <th className="p-2 border-b border-purple-200 dark:border-purple-900">og:image & twitter:image</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-100 dark:divide-purple-950/50 text-[11px] text-slate-700 dark:text-slate-300">
                  <tr className="hover:bg-purple-50/40">
                    <td className="p-2 font-mono font-bold text-purple-700 dark:text-purple-300">/ (Homepage)</td>
                    <td className="p-2 font-mono">https://gateready.ca/</td>
                    <td className="p-2">Calculate baggage fees, tare luggage weight, check TSA 3-1-1 rules, and reference baggage policies for 42 airlines with GateReady.</td>
                    <td className="p-2 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">https://gateready.ca/thumbnail.jpg (Absolute URL)</td>
                  </tr>
                  <tr className="hover:bg-purple-50/40">
                    <td className="p-2 font-mono font-bold text-purple-700 dark:text-purple-300">/airlines/westjet-baggage</td>
                    <td className="p-2 font-mono">https://gateready.ca/airlines/westjet-baggage</td>
                    <td className="p-2">Verified WestJet baggage rules: carry-on dimensions (21 x 15 x 9 in), no maximum carry-on weight limit (must lift unassisted), checked fees ($35 CAD 1st, $50 CAD 2nd).</td>
                    <td className="p-2 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">https://gateready.ca/thumbnail.jpg (Absolute URL)</td>
                  </tr>
                  <tr className="hover:bg-purple-50/40">
                    <td className="p-2 font-mono font-bold text-purple-700 dark:text-purple-300">/airlines/porter-airlines-baggage</td>
                    <td className="p-2 font-mono">https://gateready.ca/airlines/porter-airlines-baggage</td>
                    <td className="p-2">Porter Airlines baggage rules: carry-on size (21.5 x 15.5 x 9 in, max 20 lbs / 9 kg), personal item allowances, PorterClassic Basic vs Standard carry-on, and checked fees.</td>
                    <td className="p-2 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">https://gateready.ca/thumbnail.jpg (Absolute URL)</td>
                  </tr>
                  <tr className="hover:bg-purple-50/40">
                    <td className="p-2 font-mono font-bold text-purple-700 dark:text-purple-300">/airlines/delta-baggage</td>
                    <td className="p-2 font-mono">https://gateready.ca/airlines/delta-air-lines-baggage (301 canonical target)</td>
                    <td className="p-2">Delta Air Lines baggage limits: carry-on dimensions (22 x 14 x 9 in), no maximum carry-on weight on domestic routes, $35 first checked bag fee, and Delta One allowances.</td>
                    <td className="p-2 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">https://gateready.ca/thumbnail.jpg (Absolute URL)</td>
                  </tr>
                  <tr className="hover:bg-purple-50/40">
                    <td className="p-2 font-mono font-bold text-purple-700 dark:text-purple-300">/baggage-fee-calculator</td>
                    <td className="p-2 font-mono">https://gateready.ca/baggage-fee-calculator</td>
                    <td className="p-2">Calculate checked bag fees, carry-on charges, and overweight surcharges across 42 global airlines with our standalone baggage fee calculator.</td>
                    <td className="p-2 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">https://gateready.ca/thumbnail.jpg (Absolute URL)</td>
                  </tr>
                  <tr className="hover:bg-purple-50/40">
                    <td className="p-2 font-mono font-bold text-purple-700 dark:text-purple-300">/entry-requirements</td>
                    <td className="p-2 font-mono">https://gateready.ca/entry-requirements</td>
                    <td className="p-2">Essential passport validity rules, 6-month rule, electronic travel authorizations (ESTA, eTA), and direct links to official government entry portals.</td>
                    <td className="p-2 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">https://gateready.ca/thumbnail.jpg (Absolute URL)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Mode-Aware Entry Rules */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Mode-Aware Cross-Border Entry Notices</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Resolved travel mode propagation to entry requirement evaluations: Road Trip, Train, and Bus itineraries never display air-arrival rules (e.g. "by air with a valid US passport"). Land border crossings and rail entries show verified mode-specific or mode-neutral rules without transport-mode claims.
            </p>
          </div>

          {/* Bus Subtitle Wording */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Bus Luggage Storage Terminology</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Updated bus bag subtitles to use verified coach storage wording ("Under-seat / cargo hold" and "No bus limit") completely clearing aircraft "overhead" cabin wording on bus itineraries. Re-verified Road, Train, and Cruise bag subtitles remain completely clean.
            </p>
          </div>

          {/* Silver Feature List Parity */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Silver Feature List Exact Parity</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Synchronized the Silver plan feature list across the plans dialog, /pricing page, and server HTML to match item for item, in the exact same words: 1 traveler, 2 active trips, unlimited bags, suitcase tare weight deduction, emergency QR luggage recovery tag, cabin intel, printable PDF packing lists, and Travel wallet (loyalty numbers, TSA PreCheck, PNRs).
            </p>
          </div>

          {/* Post-Reload Flash Elimination */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Post-Reload Zero-Flash Authenticated State</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Implemented synchronous local authentication state holding so signed-in page reloads and new browser tabs immediately display the user's authenticated header and active plan tier without flashing "Loading...", "Saved in this browser only" banners, or Free Plan 2-bag limit badges.
            </p>
          </div>
        </div>
      </section>

      {/* Release Oct 28, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-mono text-xs font-bold">
            October 28, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Multi-Modal Travel Integrity & Stability Release</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Trip Editor Multi-Modal Save Stability</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Resolved hook execution ordering in baggage fee calculation cards so editing a flight trip to Train, Bus, Cruise, or Car, or selecting no-limit carriers (e.g. Air Canada) saves cleanly, updates mode immediately, and preserves all bags and items without ErrorBoundary interruptions.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Strict Mode Value Isolation</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              When changing travel modes, airline names and aircraft models are never carried over into rail, bus, cruise, or car operator fields, and empty seat/cabin classes display "Not set" rather than defaulting to "Standard Main Cabin".
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Mode-Aware Allowance Headers</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Allowance section headers match the active mode exactly: "Rail Carry-On Allowance:" (Train), "Bus Luggage Allowance:" (Bus), "Cruise Baggage Allowance:" (Cruise), "Vehicle Cargo Allowance:" (Car), and "Airline Carry-On Allowance:" (Flight).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Residual Flight Terminology Clearance</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Cleared residual flight wording on non-flight itineraries: countdown prompts use "track departure", transit hub descriptions omit airport-only references (e.g. Toronto Island YTZ), and TSA 3-1-1 liquids rule notices and item badges only appear on flight legs.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>No-Limit Carrier Bag Spec Editor</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              For carriers with no strict carry-on weight limit (e.g. Air Canada or vehicle cargo), the bag editor no longer pre-fills a misleading 22-lb limit and displays an "Ignored / No Limit" indicator.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Save-Gate Trigger Scope Confirmation</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Confirmed and verified the anonymous user save-gate trigger as strictly once-per-session (sessionStorage), ensuring guests are politely invited to save their packing list without repeated interruptions.
            </p>
          </div>
        </div>
      </section>

      {/* Release Oct 26, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-mono text-xs font-bold">
            October 26, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Accuracy & Interface Alignment Release</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Overweight Surcharges Warning Typography</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Verified and corrected the spelling of "Surcharges" across all luggage overweight warning alerts, threshold banners, and checklist notices.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Canonical Plan Limits & Pricing Alignment</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Aligned the /pricing page and documentation with the canonical in-app pricing dialog: Gold is designated as MOST POPULAR, Silver includes unlimited bags, and Gold includes unlimited active trips.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Displayed Weight Headroom Percentage Synchronization</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Weight headroom percentages across meters, banners, and readiness are now computed directly from the displayed rounded weight (e.g. 21.9 / 22 lbs shows 99.5%, and 22.5 / 22 lbs shows 102.3%).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Readiness Carrier-Specific Limit Enforcement</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Unified departure readiness with carrier policy logic: where the carrier states no weight limit (such as Air Canada carry-on), no weight-based overweight flags appear in readiness, meters, banners, or details.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Mobile Header Responsiveness (~390px Viewport)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Re-architected the header layout for mobile screens so logo, trial status, user profile, and settings buttons never crowd, clip, or overlap on narrow devices.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>TSA 3-1-1 "Checker" Terminology Audit</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Standardized terminology throughout the entire application and documentation: the rule-based liquids audit is consistently referred to as the TSA 3-1-1 Liquids Checker.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Accurate Departure Time & Countdown Display</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              When a traveler creates a trip with no departure time, GateReady displays date only or "time not set" rather than defaulting to an unentered 09:00 flight time.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Hidden Ad Placeholders & Monetization Architecture</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Ad placement slots render nothing visible until a live ad network ID is configured in settings. Paid plans (Silver, Gold, Platinum) remain 100% ad-free, with a master toggle to disable ads site-wide instantly.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Multi-Open FAQ Accordion & Landing CTA Hierarchy</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              The FAQ accordion now allows multiple items to remain open simultaneously. On the guest landing page, the "Create Your Trip (Free)" hero CTA is visually primary, with all secondary entry points styled with appropriate utility weight.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Bing Site Scan, Title Length & Semantic H1 Alignment</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Shortened the homepage title tag to 44 characters to prevent search display truncation and added a server-rendered H1 tag carrying the hero message, ensuring every route has exactly one H1 and displayable title length.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Realistic Marketing Copy Alignment</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Softened absolute guarantee phrasing to match the published airline estimates disclaimer, focusing on helping travelers avoid unexpected airport fees.
            </p>
          </div>
        </div>
      </section>

      {/* Release Oct 24, 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold">
            October 24, 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Compliance & Foundation Release</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Plan-Limit Notice Trip Scoping</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Free plan bag limit alerts are now strictly scoped to the trip that triggered them. Deleting a trip immediately dismisses all associated limit notices.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Air Canada Carry-On Limit Synchronization</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Bag list cards now correctly show "No airline weight limit · Air Canada" matching the bag detail view.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Seasonal Climate No-Date Guidance State</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Replaced unselected default month weather assumptions with informative placeholder guidance.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Comprehensive Trust & Legal Center (12 Dedicated Pages)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Added fully indexable pages for About, Privacy, Terms, Contact, FAQ, Pricing, How It Works, Cookies, Refunds, Changelog, Security, and Reviews standby.
            </p>
          </div>
        </div>
      </section>

      {/* Release Earlier October 2026 */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold">
            Earlier October 2026
          </span>
          <span className="text-xs text-slate-500 font-medium">Core Limits & Allowance Update</span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Scale className="w-4 h-4 text-purple-600" />
              <span>Free Plan Hard Bag Limits & Tare Deduction</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Enforced Free tier constraints (1 traveler, 2 bags max, max 1 checked) during bag creation and luggage list generation. Introduced empty suitcase shell tare weight calibration.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-2">
              <Tag className="w-4 h-4 text-purple-600" />
              <span>Referral Program Transparency & 7-Day Platinum Trial</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Prominently labeled the "$4.99 value" of the friend referral program and added a clear 7-day Platinum trial indicator on the user account screen with exact trial expiration details.
            </p>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};
