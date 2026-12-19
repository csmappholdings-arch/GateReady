import React, { useEffect } from 'react';
import {
  Scale,
  AlertTriangle,
  ArrowRight,
  Calculator,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { SocialLinks } from '../components/SocialLinks';
import { PublicHeader } from '../components/PublicHeader';
import { applySeoHead } from './PageLayout';
import { useLanguage, LanguageSwitcher } from '../i18n/LanguageContext';
import { getPageMetaForLang } from '../i18n/pagesFr';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';

export const TareWeightPage: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();

  useEffect(() => {
    const meta = getPageMetaForLang('/tare-weight', lang);
    if (meta) {
      applySeoHead(meta, lang);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [lang]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader
        activePath="/tare-weight"
        rightAction={
          <a
            href={lPath('/baggage-fee-calculator/')}
            className="text-xs font-bold text-purple-700 hover:text-purple-900 px-3 py-1.5 rounded-xl border border-purple-200 hover:bg-purple-50 transition-colors"
          >
            {isZh ? '费用计算器' : isFr ? 'Calculateur de frais' : 'Fee Calculator'}
          </a>
        }
      />

      {/* Hero Section */}
      <section className="w-full bg-gradient-to-b from-purple-50 via-white to-slate-50 border-b border-purple-100 py-10 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-black uppercase tracking-wider">
            <Scale className="w-3.5 h-3.5 text-purple-600" />
            <span>
              {isZh
                ? '箱重科学估算 · 避免机场超重罚金'
                : isFr
                  ? 'Science du poids à vide · Prévention des surtaxes'
                  : 'Luggage Scale Science · Overweight Prevention'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            {isZh
              ? '什么是行李的“空箱自重（皮重 / Tare Weight）”？'
              : isFr
                ? 'Qu’est-ce que le poids à vide (tare) d’un bagage ?'
                : 'What is Tare Weight in Luggage & Travel?'}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isZh
              ? '为什么空行李箱本身就会占用 23 kg（50 lb）托运限额的 21%，或 10 kg（22 lb）随身限额的 32%？精准扣除空箱自重（皮重），帮您避开柜台前动辄上百元的超重费。'
              : isFr
                ? 'Pourquoi votre valise vide consomme déjà jusqu’à 21 % d’une franchise enregistrée de 50 lb (ou 32 % d’un plafond de 22 lb en cabine) et comment le calcul de la tare évite les suppléments de 100 $+.'
                : 'Why your empty suitcase consumes up to 21% of a 50 lb checked allowance (or 32% of a 22 lb carry-on cap), and how accounting for tare weight stops surprise $100+ overweight surcharges.'}
          </p>
        </div>
      </section>

      {/* Main Educational Article */}
      <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 flex-1">
        {/* Definition Box */}
        <section className="p-6 sm:p-8 rounded-3xl bg-white border border-purple-100 shadow-xs space-y-4">
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Scale className="w-5 h-5 text-purple-600" />
            <span>
              {isZh
                ? '什么是空箱自重（皮重）？'
                : isFr
                  ? 'Définition simple du poids à vide (tare)'
                  : 'The Plain-English Definition of Tare Weight'}
            </span>
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            {isZh ? (
              <>
                在航空出行和物流领域，<strong>空箱自重（皮重 / Tare Weight）</strong>指空容器本身的重量——也就是您在还没放进任何一件衣服或洗漱用品之前，行李箱、滚轮登机箱、旅行袋或背包单独称得的净质量。
              </>
            ) : isFr ? (
              <>
                En voyage et en logistique, le <strong>poids à vide (tare)</strong> désigne la masse d’un contenant vide — plus précisément le poids à vide de votre valise, sac à roulettes, sac polochon ou sac à dos avant d’y glisser le moindre vêtement ou article de toilette.
              </>
            ) : (
              <>
                In travel and logistics, <strong>tare weight</strong> is the weight of an empty container — specifically, the unladen weight of your suitcase, roller bag, duffel, or backpack before a single piece of clothing or toiletry is packed inside it.
              </>
            )}
          </p>
          <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-xs text-purple-950 leading-relaxed">
            <strong>{isZh ? '机场值机称重黄金公式：' : isFr ? 'La formule d’or des bagages à l’aéroport :' : 'The Golden Formula of Airport Baggage:'}</strong><br />
            <span className="text-sm font-black text-purple-900">
              {isZh
                ? '值机电子秤总毛重 = 空箱自重（皮重） + 装入物品净重'
                : isFr
                  ? 'Poids brut sur la balance d’aéroport = Poids à vide (tare du sac) + Poids net (articles emballés)'
                  : 'Gross Airport Scale Reading = Tare Weight (Empty Bag) + Net Weight (Packed Items)'}
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isZh ? (
              <>
                把行李搬上机场值机电子秤时，航司计费看的不是衣服有多重，而是<strong>箱子加物品的总毛重</strong>。即使机票允许托运 23 kg（50 lb），只要硬壳托运箱空箱就占了 4.8 kg（10.5 lb），您真正可用来装衣物的净空间其实只剩 <strong>17.9 kg（39.5 lb）</strong>。
              </>
            ) : isFr ? (
              <>
                Lorsque vous déposez votre valise sur la balance d’enregistrement de la compagnie aérienne, l’agent ne pèse pas uniquement vos vêtements : la balance mesure le <strong>poids brut combiné</strong>. Si votre billet autorise 50 lb (23 kg) et que votre valise vide pèse 10,5 lb, vous ne disposez en réalité que de <strong>39,5 lb</strong> de capacité nette pour vos effets personnels.
              </>
            ) : (
              <>
                When you place your suitcase onto the airline check-in scale, the agent does not weigh your clothes alone: the scale registers the <strong>combined gross total</strong>. If your airline allows 50 lbs (23 kg) and your empty suitcase weighs 10.5 lbs, you actually only have <strong>39.5 lbs</strong> of net packing capacity.
              </>
            )}
          </p>
        </section>

        {/* The Hidden Penalty Card */}
        <section className="p-6 sm:p-8 rounded-3xl bg-amber-50/70 border border-amber-200 space-y-4">
          <div className="flex items-center gap-2 text-amber-900 font-black text-lg">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <span>
              {isZh
                ? '为什么忽略空箱自重（皮重）容易导致柜台超重措手不及？'
                : isFr
                  ? 'Pourquoi le poids à vide cause le choc de la balance à l’aéroport'
                  : 'Why Tare Weight Causes Airport Scale Shock'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
            {isZh
              ? '很多人仅估算衣物重量，却忽略了现代拉杆箱配备铝合金伸缩拉杆、万向减震滑轮、内部支撑框架与密码锁本身就有不小的自重。'
              : isFr
                ? 'Peser vos vêtements seuls ou estimer à l’œil fait souvent oublier que les valises modernes munies de poignées télescopiques en aluminium, de quatre roulettes pivotantes, d’armatures rigides et de serrures pèsent lourd à vide.'
                : 'Weighing packed items alone on bathroom scales or estimating clothing weights overlooks that modern rolling suitcases with telescoping aluminum handles, polyurethane wheels, internal frames, and TSA locks add significant dead weight.'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div className="p-4 rounded-xl bg-white border border-amber-200">
              <strong className="block text-slate-900 font-bold mb-1">
                {isZh ? '机场电子秤读数严格：' : isFr ? 'Balances d’aéroport inflexibles :' : 'Strict Airline Scales:'}
              </strong>
              <p className="text-slate-600">
                {isZh
                  ? '机场商业秤精度可达 0.05 kg（0.1 lb）。哪怕仅仅超出 0.3 kg（如 23.04 kg / 50.8 lb），值机系统也会立即自动触发超重收费提示。'
                  : isFr
                    ? 'Les balances commerciales des aéroports sont calibrées à 0,1 lb près. À 50,8 lb, le système d’enregistrement déclenche automatiquement le supplément pour excédent de poids.'
                    : 'Commercial airport scales are calibrated within 0.1 lb tolerances. If your bag tips the scale at 50.8 lbs, standard check-in software automatically flags an overweight surcharge.'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-amber-200">
              <strong className="block text-slate-900 font-bold mb-1">
                {isZh ? '高额超重附加费：' : isFr ? 'Suppléments salés pour excédent de poids :' : 'Brutal Overweight Surcharges:'}
              </strong>
              <p className="text-slate-600">
                {isZh
                  ? '在 Delta、American、United、Air Canada、British Airways 等主流航司上，一旦超过 23 kg（50 lb）门槛，单程往往固定加收 $100 至 $150 — 哪怕仅仅超重不到半公斤。'
                  : isFr
                    ? 'Chez les grands transporteurs (Delta, American, United, Air Canada, British Airways), dépasser la barre des 50 lb entraîne un frais forfaitaire de 100 $ à 150 $ — même pour moins d’une livre en trop.'
                    : 'On major airlines (Delta, American, United, Air Canada, British Airways), exceeding the 50 lb threshold triggers a flat $100 to $150 surcharge — even for less than one single pound of excess weight.'}
              </p>
            </div>
          </div>
        </section>

        {/* Suitcase Tare Benchmarks Table */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            {isZh
              ? '不同箱包类型与材质的平均空箱自重（皮重）'
              : isFr
                ? 'Poids à vide moyens selon le type et la coque de bagage'
                : 'Average Tare Weights by Luggage Type & Material'}
          </h2>
          <p className="text-xs text-slate-600">
            {isZh
              ? 'GateReady 内置六种常见材质空箱自重（皮重）预设（并支持手动输入精确到 0.05 kg / 0.1 lb 的实测皮重）：'
              : isFr
                ? 'GateReady utilise six préréglages standards de matériaux dans son configurateur de bagages (et prend en charge la tare personnalisée jusqu’à 0,1 lb près) :'
                : 'GateReady uses six standard material presets in its bag builder (and supports custom tare down to 0.1 lbs):'}
          </p>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-black tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">{isZh ? '行李类型' : isFr ? 'Catégorie de bagage' : 'Luggage Category'}</th>
                  <th className="py-3 px-4">{isZh ? '箱体材质' : isFr ? 'Matériau de la coque' : 'Shell Material'}</th>
                  <th className="py-3 px-4">{isZh ? '预设空箱自重' : isFr ? 'Tare à vide préréglée' : 'Preset Empty Tare'}</th>
                  <th className="py-3 px-4">{isZh ? '占航司限额比例' : isFr ? '% de la franchise consommé' : '% of Airline Limit Consumed'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isZh ? '个人物品双肩包 (41–46 cm)' : isFr ? 'Sac à dos article personnel (16–18 po)' : 'Personal Item Backpack (16–18")'}
                  </td>
                  <td className="py-3 px-4">{isZh ? '软布 / 涤纶帆布' : isFr ? 'Tissu souple / Polyester' : 'Soft Fabric / Polyester'}</td>
                  <td className="py-3 px-4 font-black text-purple-700">{isZh ? '0.7 kg (1.5 lb)' : isFr ? '1,5 lb (0,7 kg)' : '1.5 lbs (0.7 kg)'}</td>
                  <td className="py-3 px-4 text-slate-500">{isZh ? '占 7 kg 随身参照约 10%' : isFr ? '10 % d’un guide personnel de 15 lb' : '10% of 15-lb personal guide'}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isZh ? '定型手提电脑包 / 小包' : isFr ? 'Article personnel structuré' : 'Personal Item Structured Case'}
                  </td>
                  <td className="py-3 px-4">{isZh ? '硬壳 / 加固边框' : isFr ? 'Coque rigide / bordure rigide' : 'Hard-Shell / Rigid Trim'}</td>
                  <td className="py-3 px-4 font-black text-purple-700">{isZh ? '1.4 kg (3.0 lb)' : isFr ? '3,0 lb (1,4 kg)' : '3.0 lbs (1.4 kg)'}</td>
                  <td className="py-3 px-4 text-slate-500">{isZh ? '占 7 kg 随身参照约 20%' : isFr ? '20 % d’un guide personnel de 15 lb' : '20% of 15-lb personal guide'}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isZh ? '软布随身登机箱 (53–56 cm)' : isFr ? 'Valise de cabine souple (21–22 po)' : 'Carry-On Roller (21–22")'}
                  </td>
                  <td className="py-3 px-4">{isZh ? '软布 / 弹道尼龙' : isFr ? 'Tissu souple / Nylon balistique' : 'Soft Fabric / Ballistic Nylon'}</td>
                  <td className="py-3 px-4 font-black text-purple-700">{isZh ? '2.5 kg (5.5 lb)' : isFr ? '5,5 lb (2,5 kg)' : '5.5 lbs (2.5 kg)'}</td>
                  <td className="py-3 px-4 text-slate-500">{isZh ? '占 10 kg 客舱限重约 25%' : isFr ? '25 % d’un plafond cabine de 22 lb' : '25% of 22-lb cabin cap'}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isZh ? '硬壳万向轮随身箱 (53–56 cm)' : isFr ? 'Valise de cabine rigide (21–22 po)' : 'Carry-On Spinner (21–22")'}
                  </td>
                  <td className="py-3 px-4">{isZh ? 'PC 聚碳酸酯 / ABS 硬壳' : isFr ? 'Coque rigide polycarbonate / ABS' : 'Hard-Shell Polycarbonate / ABS'}</td>
                  <td className="py-3 px-4 font-black text-purple-700">{isZh ? '3.2 kg (7.0 lb)' : isFr ? '7,0 lb (3,2 kg)' : '7.0 lbs (3.2 kg)'}</td>
                  <td className="py-3 px-4 text-slate-500">{isZh ? '占 10 kg 客舱限重约 32%' : isFr ? '32 % d’un plafond cabine de 22 lb' : '32% of 22-lb cabin cap'}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isZh ? '托运行李箱（软布）' : isFr ? 'Valise enregistrée (tissu)' : 'Checked Suitcase (Fabric)'}
                  </td>
                  <td className="py-3 px-4">{isZh ? '软布 / 尼龙面料' : isFr ? 'Tissu souple / Nylon' : 'Soft Fabric / Nylon'}</td>
                  <td className="py-3 px-4 font-black text-purple-700">{isZh ? '3.9 kg (8.5 lb)' : isFr ? '8,5 lb (3,9 kg)' : '8.5 lbs (3.9 kg)'}</td>
                  <td className="py-3 px-4 text-slate-500">{isZh ? '占 23 kg 托运额度 17%' : isFr ? '17 % de la franchise de 50 lb' : '17% of 50-lb allowance'}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isZh ? '托运行李箱（硬壳）' : isFr ? 'Valise enregistrée (coque rigide)' : 'Checked Suitcase (Hard-Shell)'}
                  </td>
                  <td className="py-3 px-4">{isZh ? 'PC 聚碳酸酯 / ABS 硬壳' : isFr ? 'Coque rigide polycarbonate / ABS' : 'Hard-Shell Polycarbonate / ABS'}</td>
                  <td className="py-3 px-4 font-black text-rose-600">{isZh ? '4.8 kg (10.5 lb)' : isFr ? '10,5 lb (4,8 kg)' : '10.5 lbs (4.8 kg)'}</td>
                  <td className="py-3 px-4 text-rose-600 font-bold">{isZh ? '占 23 kg 托运额度 21%' : isFr ? '21 % de la franchise de 50 lb' : '21% of 50-lb allowance'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* How GateReady Solves It */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>
              {isZh
                ? 'GateReady 如何帮您精准扣除空箱自重（皮重）'
                : isFr
                  ? 'Comment GateReady résout l’équation du poids à vide'
                  : 'How GateReady Solves the Tare Weight Problem'}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {isZh
              ? 'GateReady 在底层自动将箱包空重与物品重量分开计算，让您彻底告别心算烦恼：'
              : isFr
                ? 'GateReady a été pensé pour éviter aux voyageurs d’avoir à calculer mentalement le poids de leurs valises vides :'
                : 'GateReady was built specifically so travelers never have to do mental math on empty suitcases:'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-1">
              <strong className="block text-purple-950 font-bold">
                {isZh ? '1. 箱体材质智能预设：' : isFr ? '1. Préréglages de matériaux :' : '1. Material Presets:'}
              </strong>
              <p className="text-purple-900/80">
                {isZh
                  ? '只需选择软布旅行袋、弹道尼龙或硬壳箱，系统即自动载入核验过的空箱自重基准值。'
                  : isFr
                    ? 'Indiquez si votre sac est en tissu souple, nylon balistique ou coque rigide. GateReady applique automatiquement les poids à vide vérifiés.'
                    : 'Select whether your bag is a soft fabric duffel, ballistic nylon, or hard-shell spinner. GateReady applies verified tare weights automatically.'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-1">
              <strong className="block text-purple-950 font-bold">
                {isZh ? '2. 自定义实测空箱自重：' : isFr ? '2. Tare de coque personnalisée :' : '2. Custom Shell Tare:'}
              </strong>
              <p className="text-purple-900/80">
                {isZh
                  ? '如果您已秤出空箱实际重量，可精细输入至 0.1 lb / 0.05 kg 并保存至常用行李箱库中。'
                  : isFr
                    ? 'Vous connaissez le poids exact de votre valise vide ? Personnalisez la tare au dixième de livre (0,1 lb) et enregistrez-la dans votre bibliothèque de bagages.'
                    : "Know your suitcase's exact empty weight? You can customize the tare weight down to 0.1 lbs and save it as your default bag preset."}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-1">
              <strong className="block text-purple-950 font-bold">
                {isZh ? '3. 实时净余量刻度条：' : isFr ? '3. Jauge de marge restante :' : '3. Headroom Weight Meter:'}
              </strong>
              <p className="text-purple-900/80">
                {isZh
                  ? '每次勾选鞋履、外套和洗漱包，GateReady 都会紧扣当前航司额度上限实时重算可用重量余量。'
                  : isFr
                    ? 'À mesure que vous cochez chaussures, manteaux et liquides, GateReady recalcule la marge restante par rapport au plafond exact de votre compagnie.'
                    : "As you check off packed shoes, jackets, and toiletries, GateReady calculates remaining headroom against your airline's exact threshold."}
              </p>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
            <a
              href={lPath('/')}
              className="w-full sm:w-auto h-11 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm shadow-purple-600/20"
            >
              <span>{isZh ? '开启含空箱自重扣除的行前规划' : isFr ? 'Créer un voyage avec déduction de tare' : 'Create a Trip with Tare Deduction'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={lPath('/baggage-fee-calculator/')}
              className="w-full sm:w-auto h-11 px-6 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-900 font-bold text-xs flex items-center justify-center gap-2 border border-purple-200"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>{isZh ? '查看航司行李费用' : isFr ? 'Vérifier les frais de bagages' : 'Check Airline Baggage Fees'}</span>
            </a>
          </div>
        </section>

        {/* FAQs */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <HelpCircle className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-black text-slate-900">
              {isZh ? '空箱自重（皮重）常见问题' : isFr ? 'FAQ — Poids à vide (tare)' : 'Tare Weight FAQs'}
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-1">
                {isZh
                  ? '如何在家里自己测出空行李箱的准确重量？'
                  : isFr
                    ? 'Comment connaître le poids à vide de ma valise à la maison ?'
                    : "How do I find out my suitcase's tare weight at home?"}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '最简单的办法是抱着空箱站上家用体重秤记录总重，再空手称出自己体重，两者相减即为空箱自重；也可以直接使用手提式数显行李秤挂钩测量。'
                  : isFr
                    ? 'Montez sur votre pèse-personne en tenant la valise vide, puis pesez-vous sans elle. Soustrayez votre poids du total pour obtenir le poids à vide exact, ou suspendez-la à un pèse-bagage numérique portatif.'
                    : 'Step on your home scale holding the empty suitcase, then step on without it. Subtract your body weight from the combined number to find the empty bag tare weight. Alternatively, hang it from a handheld digital luggage scale.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-1">
                {isZh
                  ? '软布箱真的比硬壳箱轻很多吗？'
                  : isFr
                    ? 'Les valises souples en tissu sont-elles plus légères que celles à coque rigide ?'
                    : 'Are soft-sided suitcases lighter than hard-shell suitcases?'}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '通常是这样。在 GateReady 的默认预设中，软布随身箱自重 2.5 kg (5.5 lb)，硬壳随身箱为 3.2 kg (7.0 lb)；软布托运箱自重 3.9 kg (8.5 lb)，硬壳托运箱为 4.8 kg (10.5 lb)——此外您也可以按实际情况微调至 0.1 lb 精度。'
                  : isFr
                    ? 'En règle générale, oui. Dans les préréglages GateReady, un bagage de cabine en tissu pèse par défaut 5,5 lb (2,5 kg) contre 7,0 lb (3,2 kg) en coque rigide, et un bagage enregistré pèse 8,5 lb (3,9 kg) en tissu contre 10,5 lb (4,8 kg) en coque rigide — vous pouvez aussi saisir votre tare exacte à 0,1 lb près.'
                    : 'Generally yes. In GateReady’s presets, a soft fabric carry-on defaults to 5.5 lbs (2.5 kg) versus 7.0 lbs (3.2 kg) for hard-shell, and checked suitcases default to 8.5 lbs (3.9 kg) fabric versus 10.5 lbs (4.8 kg) hard-shell — plus you can enter a custom shell weight down to 0.1 lbs.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-1">
                {isZh
                  ? '使用 GateReady 需要另外购买蓝牙行李秤硬件吗？'
                  : isFr
                    ? 'GateReady exige-t-il un appareil de pesée ou balance connectée ?'
                    : 'Does GateReady require physical scale hardware?'}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '完全不需要。GateReady 是一款纯软件行李打包规划与重量建模工具，基于空箱自重（皮重）和经过校准的各类物品参考重量进行计算，帮您在出发前就避开超重风险。'
                  : isFr
                    ? 'Non. GateReady est un logiciel intelligent de planification des bagages. Il modélise le poids à partir des estimations de tare et des poids moyens de référence de son catalogue afin d’éviter les mauvaises surprises avant de partir.'
                    : 'No. GateReady is an intelligent packing planning software. It models weights based on tare estimates and item catalog benchmarks to help you pack accurately before leaving for the airport.'}
              </p>
            </div>
          </div>
        </section>

        {/* Cross links */}
        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
          <a href={lPath('/airlines/')} className="text-purple-700 hover:text-purple-900 underline flex items-center gap-1.5">
            <span>
              {isZh
                ? `← 浏览 ${ACTIVE_AIRLINE_COUNT} 家现役航司名录 (+${ARCHIVED_AIRLINE_COUNT} 归档指南)`
                : isFr
                  ? `← Répertoire de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé)`
                  : `← Directory of ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide)`}
            </span>
          </a>
          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-500">
            <a href={lPath('/baggage-fee-calculator/')} className="hover:text-purple-700">
              {isZh ? '费用计算器' : isFr ? 'Calculateur de frais' : 'Fee Calculator'}
            </a>
            <span>·</span>
            <a href={lPath('/carry-on-checker')} className="hover:text-purple-700">
              {isZh ? '随身检查器' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}
            </a>
            <span>·</span>
            <a href={lPath('/packing-list-7-day')} className="hover:text-purple-700">
              {isZh ? '7 天打包清单' : isFr ? 'Liste 7 jours' : '7-Day Packing List'}
            </a>
            <span>·</span>
            <a href={lPath('/entry-requirements')} className="hover:text-purple-700">
              {isZh ? '入境要求' : isFr ? 'Exigences d’entrée' : 'Entry Requirements'}
            </a>
          </div>
        </div>
      </main>

      {/* Global Footer */}
      <footer className="w-full bg-slate-900 text-slate-400 py-10 px-4 sm:px-6 lg:px-8 border-t border-slate-800 text-xs mt-12">
        <div className="max-w-[1550px] mx-auto space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="font-black text-lg tracking-tight text-white">Gate<span className="text-purple-400">Ready</span></span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">
                {isZh ? '智能行前打包与行李额度规划' : isFr ? 'Préparation intelligente et limites de bagages' : 'Smart Trip Packing & Baggage Limits'}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold">
              <a href={lPath('/airlines/')} className="hover:text-purple-300">{isZh ? '航司指南' : isFr ? 'Guides aériens' : 'Airline Guides'}</a>
              <a href={lPath('/baggage-fee-calculator/')} className="hover:text-purple-300">{isZh ? '费用计算器' : isFr ? 'Calculateur de frais' : 'Fee Calculator'}</a>
              <a href={lPath('/tsa-liquids-checker')} className="hover:text-purple-300">{isZh ? '液体规则' : isFr ? 'Liquides TSA' : 'TSA Liquids'}</a>
              <a href={lPath('/carry-on-checker')} className="hover:text-purple-300">{isZh ? '随身检查器' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}</a>
              <a href={lPath('/packing-list-7-day')} className="hover:text-purple-300">{isZh ? '7天打包清单' : isFr ? 'Liste 7 jours' : '7-Day Packing'}</a>
              <a href={lPath('/tare-weight')} className="hover:text-purple-300">{isZh ? '空箱自重（皮重）' : isFr ? 'Poids à vide (tare)' : 'Tare Weight'}</a>
              <a href={lPath('/entry-requirements')} className="hover:text-purple-300">{isZh ? '入境要求' : isFr ? 'Règles d’entrée' : 'Entry Rules'}</a>
              <a href={lPath('/pricing')} className="hover:text-purple-300">{isZh ? '方案与价格' : isFr ? 'Tarifs' : 'Pricing'}</a>
              <a href={lPath('/faq')} className="hover:text-purple-300">{isZh ? '常见问题' : 'FAQ'}</a>
              <a href={lPath('/about')} className="hover:text-purple-300">{isZh ? '关于我们' : isFr ? 'À propos' : 'About'}</a>
              <a href={lPath('/contact')} className="hover:text-purple-300">{isZh ? '联系支持' : isFr ? 'Soutien' : 'Contact Support'}</a>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              {isZh
                ? '© CSM App Holdings · GateReady (gateready.ca) · 保留所有权利。'
                : isFr
                  ? '© CSM App Holdings · GateReady (gateready.ca) · Tous droits réservés.'
                  : '© CSM App Holdings · GateReady (gateready.ca) · All rights reserved.'}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span>
                {isZh ? '唯一官方联系邮箱：' : isFr ? 'Soutien officiel unique : ' : 'Sole official contact: '}
                <a href="mailto:csmappholdings@gmail.com" className="text-slate-400 hover:text-purple-300 underline">csmappholdings@gmail.com</a>
              </span>
              <LanguageSwitcher variant="footer" />
              <SocialLinks variant="darkFooter" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
