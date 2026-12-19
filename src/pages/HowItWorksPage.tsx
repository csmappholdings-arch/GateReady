import React from 'react';
import { PageLayout } from './PageLayout';
import {
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLiquidsPassLabel } from '../constants/uiLabels';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT, TOTAL_AIRLINE_POLICY_ENTRIES } from '../data/airlineGuidesData';

export const HowItWorksPage: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();

  return (
    <PageLayout pathname="/how-it-works">
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? 'GateReady 如何用 5 个简单步骤助您轻松登机'
            : isFr
              ? 'Comment fonctionne GateReady en 5 étapes simples'
              : 'How GateReady Works in 5 Simple Steps'}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300">
          {isZh
            ? 'GateReady 帮您把家中的打包准备与机场值机柜台的严格检查无缝衔接。了解我们的分步流程如何帮您避开行李超重费与安检耽搁。'
            : isFr
              ? 'GateReady fait le pont entre la préparation des valises à la maison et le comptoir d’enregistrement. Voici comment notre méthode étape par étape évite les suppléments pour excédent de poids et les retards au contrôle de sûreté.'
              : 'GateReady bridges the gap between packing at home and the airport ticket counter. Here is how our step-by-step workflow eliminates overweight luggage fees and security delays.'}
        </p>
        <div>
          <a
            href={lPath('/demo')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 border border-purple-200 dark:border-purple-800 px-4 py-2 rounded-xl transition-colors"
          >
            <span>
              {isZh
                ? '浏览交互式产品演示'
                : isFr
                  ? 'Explorer la visite guidée interactive'
                  : 'Explore the Interactive Product Walkthrough'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      <div className="space-y-8 pt-4">
        {/* Step 1 */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/40 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              1
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                {isZh
                  ? '创建您的行程并设定出发日期'
                  : isFr
                    ? 'Créez votre voyage et vos dates de départ'
                    : 'Create Your Trip & Set Travel Dates'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isZh
                  ? '先输入行程名称（如「夏日里斯本」或「东京樱花行」）、出行日期与目的地。GateReady 会为您建立专属的行前工作区，并自动开启出发倒计时。'
                  : isFr
                    ? 'Entrez le nom de votre voyage (ex. « Été à Lisbonne » ou « Tokyo au printemps »), vos dates et votre destination. GateReady crée votre espace de préparation et active le compte à rebours avant le départ.'
                    : 'Start by entering your trip name (e.g. "Summer in Lisbon" or "Tokyo Cherry Blossom"), travel dates, and destination. GateReady creates your central travel preparation workspace and activates your departure countdown clock.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-2.5">
            <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-200 dark:border-slate-700">
              <span className="font-bold text-slate-900 dark:text-white">
                {isZh ? '行程设置' : isFr ? 'Configuration du voyage' : 'Trip Setup'}
              </span>
              <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full">
                {isZh ? '第 1 步 / 共 5 步' : isFr ? 'Étape 1 sur 5' : 'Step 1 of 5'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 block font-bold">
                  {isZh ? '行程名称：' : isFr ? 'Nom du voyage :' : 'Trip Title:'}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {isZh ? '夏日里斯本' : isFr ? 'Été à Lisbonne' : 'Summer in Lisbon'}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 block font-bold">
                  {isZh ? '目的地：' : isFr ? 'Destination :' : 'Destination:'}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {isZh ? '葡萄牙里斯本 (LIS)' : isFr ? 'Lisbonne, Portugal (LIS)' : 'Lisbon, Portugal (LIS)'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2 */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/40 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              2
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                {isZh
                  ? '选择出行方式与执飞航空公司'
                  : isFr
                    ? 'Choisissez le mode de transport et la compagnie'
                    : 'Select Travel Mode & Operating Airline'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isZh
                  ? `选择出行方式（飞机、自驾、火车、邮轮或长途巴士）。若为乘机出行，可从 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司（+${ARCHIVED_AIRLINE_COUNT} 份历史归档参考，共 ${TOTAL_AIRLINE_POLICY_ENTRIES} 份政策条目）及票价类型（如 Basic Economy 与 Standard）中选取。GateReady 会自动加载公布的行李测量框尺寸与限重标准。`
                  : isFr
                    ? `Sélectionnez votre mode (Avion, Voiture, Train, Croisière ou Autobus). En avion, choisissez parmi ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé, soit ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches de politiques) et votre famille tarifaire (ex. Base vs Standard). GateReady charge automatiquement les gabarits de cabine et les franchises de poids.`
                    : `Choose your travel mode (Flight, Road Trip, Train, Cruise, or Bus). For flights, select from ${ACTIVE_AIRLINE_COUNT} active global airlines (+${ARCHIVED_AIRLINE_COUNT} archived historical guide, ${TOTAL_AIRLINE_POLICY_ENTRIES} policy entries total) and your booked fare family (e.g. Basic Economy vs Standard). GateReady automatically loads published carry-on dimensions and checked baggage weight limits.`}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-2.5">
            <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white">Air Canada AC849</span>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">
                  {isZh ? '官方公布费率' : isFr ? 'Barème publié' : 'Published Tariff'}
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Boeing 787-9</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 block font-bold">
                  {isZh ? '随身测量框上限：' : isFr ? 'Gabarit cabine :' : 'Carry-On Sizer Cap:'}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {isZh
                    ? '55 x 40 x 23 cm (21.5 x 15.5 x 9 in) · 免费'
                    : isFr
                      ? '21,5 x 15,5 x 9 po · Gratuit'
                      : '21.5 x 15.5 x 9 in · Free'}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 block font-bold">
                  {isZh ? '托运行李限重：' : isFr ? 'Poids max enregistré :' : 'Checked Weight Cap:'}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {isZh ? '上限 23 kg (50.0 lb)' : isFr ? 'Limite de 50,0 lb (23 kg)' : '50.0 lbs (23 kg) limit'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/40 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              3
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                {isZh
                  ? '添加行李箱并校准空箱自重（皮重）'
                  : isFr
                    ? 'Ajoutez vos bagages et calibrez le poids à vide (tare)'
                    : 'Add Luggage & Calibrate Suitcase Tare Weight'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isZh
                  ? '添加个人物品（0.7–1.4 kg / 1.5–3.0 lb）、随身登机箱（2.5–3.2 kg / 5.5–7.0 lb）或托运行李箱（3.9–4.8 kg / 8.5–10.5 lb）。选择空箱自重（皮重）预设或输入实测重量后，GateReady 会自动扣除箱体重量，让您清楚剩余可用于装衣物的净容量。'
                  : isFr
                    ? 'Ajoutez articles personnels (1,5–3,0 lb), valises de cabine (5,5–7,0 lb) ou valises enregistrées (8,5–10,5 lb). Choisissez un préréglage de tare (ex. 10,5 lb pour une coque rigide) ou entrez vos mesures : GateReady déduit le poids de la valise vide automatiquement.'
                    : 'Add personal items (1.5–3.0 lbs), carry-on rollers (5.5–7.0 lbs), or checked suitcases (8.5–10.5 lbs). Select an empty suitcase tare preset (e.g. 10.5 lbs for a hard-shell checked bag) or enter custom dimensions. GateReady deducts the empty shell weight automatically so you know your net capacity for clothes.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-white">
                {isZh ? '硬壳托运行李箱' : isFr ? 'Valise enregistrée à coque rigide' : 'Hard-Shell Checked Suitcase'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                {isZh ? 'PC 聚碳酸酯硬壳' : isFr ? 'Coque rigide polycarbonate' : 'Polycarbonate Hard-Shell'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] text-slate-400 block">
                  {isZh ? '空箱自重（皮重）' : isFr ? 'Tare à vide' : 'Empty Tare'}
                </span>
                <span className="font-bold text-purple-600">{isZh ? '4.8 kg (10.5 lb)' : isFr ? '10,5 lb' : '10.5 lbs'}</span>
              </div>
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] text-slate-400 block">{isZh ? '外部尺寸' : 'Dimensions'}</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {isZh ? '74 x 52 x 32 cm' : isFr ? '29 x 20,5 x 12,5 po' : '29 x 20.5 x 12.5"'}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] text-slate-400 block">
                  {isZh ? '行李额度上限' : isFr ? 'Franchise max' : 'Max Allowance'}
                </span>
                <span className="font-bold text-slate-900 dark:text-white">{isZh ? '23 kg (50.0 lb)' : isFr ? '50,0 lb' : '50.0 lbs'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 4 */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/40 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              4
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                {isZh
                  ? '实时重量刻度与 TSA / CATSA 3-1-1 液体规则核查'
                  : isFr
                    ? 'Balances à bagages et règle 3-1-1 de la TSA / ACSTA'
                    : 'Packing Weight Meters & TSA / CATSA Liquids Audit'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isZh
                  ? '通过预先校准重量的物品库或自定义条目添加物品，重量刻度条会随您的清单编辑实时比对航司上限。对于随身行李，液体核查器会对照出发国家/地区规定标记超标容器（美国 TSA 3-1-1 ≤ 3.4 fl oz / 100 mL 装入 1 夸脱袋；加拿大 CATSA ≤ 100 mL / 100 g 装入 1 升可密封透明袋）——仅作行前参考。'
                  : isFr
                    ? 'Ajoutez vos articles grâce à notre catalogue de poids précalibré ou à vos saisies personnalisées. Les jauges calculent le poids cumulatif face aux limites. En cabine, notre vérificateur compare vos contenants aux règles de votre pays de départ (TSA É.-U. ≤ 3,4 oz / 100 mL en sac 1 pinte ; ACSTA Canada ≤ 100 mL / 100 g en sac 1 L) — outil de planification uniquement.'
                    : 'Add items using our pre-calibrated weight catalog or custom entries. Packing Weight Meters calculate cumulative bag weight against airline limits as you edit your list. For carry-ons, the liquids checker flags containers against your departure country’s rules (US TSA 3-1-1 ≤ 3.4 fl oz / 100 mL in 1 quart bag; Canada CATSA ≤ 100 mL / 100 g in 1 L resealable bag) — planning guidance only.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-3">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {isZh ? '托运行李重量刻度：' : isFr ? 'Jauge du bagage enregistré :' : 'Checked Bag Packing Weight Meter:'}
              </span>
              <span className="font-bold text-emerald-600">
                {isZh
                  ? '19.4 / 22.7 kg (安全 · 余量 3.3 kg)'
                  : isFr
                    ? '42,8 / 50,0 lb (Sûr · marge de 7,2 lb)'
                    : '42.8 / 50.0 lbs (Safe · 7.2 lbs buffer left)'}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85.6%' }} />
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
              <span className="font-medium text-emerald-900 dark:text-emerald-200">
                {isZh ? '旅行装洗发水 (89 mL / 3.0 fl oz)' : isFr ? 'Shampooing format voyage (3,0 oz liq.)' : 'Travel Shampoo (3.0 fl oz)'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                {`✓ ${getLiquidsPassLabel(lang)}`}
              </span>
            </div>
          </div>
        </div>

        {/* Step 5 */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/40 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              5
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                {isZh
                  ? '核对行李打包清单并确认出发准备度'
                  : isFr
                    ? 'Vérifiez votre indice de préparation avant le départ'
                    : 'Review Packing & Departure Readiness'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isZh
                  ? '临行前检查您的行李打包清单与出发准备度评分。若某件行李临近限重，「重新分配行李」功能可提供一键将物品转移到更轻箱包的建议。把常旅客卡号与预订信息存入旅行证件夹，并导出清爽 PDF 清单或隐私安全的行李防丢二维码标签。'
                  : isFr
                    ? 'Avant de partir pour l’aéroport, passez en revue votre liste et votre indice de préparation. Si une valise dépasse la limite, l’outil Rééquilibrer les bagages (sur suggestion uniquement) propose des transferts en 1 clic. Gardez vos numéros dans le Portefeuille de voyage et imprimez vos étiquettes QR d’urgence.'
                    : 'Before heading to the airport, review your packing list and Departure Readiness Score. If any bag exceeds limits, our Rebalance Bags optimizer suggests 1-click item shifts to lighter luggage. Save loyalty accounts to your Travel Wallet and print clean manifests or privacy-safe emergency QR luggage recovery tags.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-purple-900 dark:text-purple-200 block">
                  {isZh ? '出发准备度' : isFr ? 'Indice de préparation' : 'Departure Readiness Score'}
                </span>
                <span className="text-[11px] text-slate-500">
                  {isZh
                    ? '全部行李重量合规 · 证件已核验'
                    : isFr
                      ? 'Tous les bagages conformes · Documents vérifiés'
                      : 'All bags safe · Travel documents verified'}
                </span>
              </div>
              <span className="text-sm font-black text-purple-600 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-purple-200">
                {isZh ? '85% 已就绪' : isFr ? '85 % prêt' : '85% Ready'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>{isZh ? '✓ 可打印 PDF 清单已就绪' : isFr ? '✓ Manifeste PDF imprimable prêt' : '✓ Printable packing manifest ready'}</span>
              <span>{isZh ? '✓ 行李防丢二维码标签已启用' : isFr ? '✓ Étiquette de récupération QR active' : '✓ Emergency QR bag tag active'}</span>
            </div>
          </div>
        </div>
      </div>

      <section className="p-5 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-purple-600" />
          <span>{isZh ? '自助规划工具提示' : isFr ? 'Avis : outil de planification autonome' : 'Self-Service Planning Tool Notice'}</span>
        </div>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
          {isZh
            ? 'GateReady 是一款行前重量建模与打包清单工具，各项重量基于空箱自重（皮重）与典型物品参考值估算。若携带高密度或特殊物品，出发前仍请使用家用行李秤复称，并向执飞航司核对所购舱位及票价类型的具体额度。'
            : isFr
              ? 'GateReady est un outil de modélisation et de liste de vérification des bagages. Les poids sont estimés à partir du poids à vide (tare) et de références d’articles. Vérifiez toujours vos valises sur un pèse-bagages calibré à la maison si vous emportez des objets très denses.'
              : 'GateReady is a modeling and packing checklist tool. Luggage weights are calculated from tare baselines and item benchmarks. Always verify weight on a calibrated home scale if packing dense or unusual goods, and check with your carrier for seat-tier specific allowances.'}
        </p>
      </section>

      <section className="p-5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-3">
        <div className="font-black text-slate-900 dark:text-white text-xs uppercase tracking-wider">
          {isZh ? '探索 GateReady 行前指南与实用检查器' : isFr ? 'Explorer les guides et vérificateurs GateReady' : 'Explore GateReady Planning Guides & Checkers'}
        </div>
        <div className="flex flex-wrap gap-2.5 text-xs font-bold">
          <a href={lPath('/airlines/')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
            {isZh ? `${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 归档参考指南) →` : isFr ? `${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé) →` : `${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide) →`}
          </a>
          <a href={lPath('/baggage-fee-calculator/')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
            {isZh ? '行李费用计算器 →' : isFr ? 'Calculateur de frais de bagages →' : 'Baggage Fee Calculator →'}
          </a>
          <a href={lPath('/tsa-liquids-checker')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
            {isZh ? 'TSA / CATSA 液体规则检查器 →' : isFr ? 'Vérificateur liquides TSA / ACSTA →' : 'TSA & CATSA Liquids Checker →'}
          </a>
          <a href={lPath('/carry-on-checker')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
            {isZh ? '随身行李尺寸与重量检查器 →' : isFr ? 'Vérificateur format et poids cabine →' : 'Carry-On Size & Weight Checker →'}
          </a>
          <a href={lPath('/packing-list-7-day')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
            {isZh ? '7 天 5-4-3-2-1 随身打包清单 →' : isFr ? 'Liste de bagages cabine 7 jours →' : '7-Day 5-4-3-2-1 Packing List →'}
          </a>
        </div>
      </section>

      <section className="text-center pt-4">
        <a
          href={lPath('/')}
          className="h-11 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm inline-flex items-center gap-2 shadow-lg shadow-purple-600/30 transition-all"
        >
          <span>{isZh ? '立即创建免费行李打包清单' : isFr ? 'Créer votre liste de vérification gratuite' : 'Create Your Free Packing List Now'}</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </section>
    </PageLayout>
  );
};
