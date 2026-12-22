import React, { useState, useEffect } from 'react';
import { Trip, BaggageLimitInfo } from '../types/travel';
import { airlineLimits, trainLimits, busLimits, cruiseLimits, carCapacities, tsa311Rules } from '../data/allowances';
import { 
  Plane, 
  Train, 
  Bus,
  Ship,
  Car, 
  ShieldAlert, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Info,
  BatteryCharging,
  Droplets,
  AlertTriangle,
  Sparkles,
  Baby,
  Pill,
  Luggage,
  ShieldCheck,
  ArrowRight,
  Zap
} from 'lucide-react';

import { BaggageFeeEstimatorCard } from './BaggageFeeEstimatorCard';
import { inferDepartureLiquidRegion } from '../utils/liquidScanner';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeAllowanceLimit, localizeCarCapacities, getModeLabelFr } from '../i18n/appFr';
import { getModeLabelZh } from '../i18n/appZh';
import { localizeFareFamily } from '../i18n/airlinesFr';
import { localizeFareLabel } from '../i18n/fareLabel';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import { getAirlineFareFamilies } from '../data/airlineFareFamilies';
import { deriveRouteRegionFromTrip, getRouteRegionShortLabel } from '../data/routeRegions';

interface AllowancesScreenProps {
  trip: Trip;
}

export const AllowancesScreen: React.FC<AllowancesScreenProps> = ({ trip }) => {
  const { lang, isFr, isZh, pick, lPath } = useLanguage();
  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');
  const isTrain = trip.travelType === 'TRAIN';
  const isCar = trip.travelType === 'CAR';
  const isCruise = trip.travelType === 'CRUISE';
  const isBus = trip.travelType === 'BUS';

  const [carrierSearch, setCarrierSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | 'USA' | 'Canada' | 'Europe' | 'Asia' | 'Latin America' | 'Africa'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<'plane' | 'train' | 'bus' | 'cruise' | 'car'>(() => {
    if (trip.travelType === 'TRAIN') return 'train';
    if (trip.travelType === 'BUS') return 'bus';
    if (trip.travelType === 'CRUISE') return 'cruise';
    if (trip.travelType === 'CAR') return 'car';
    return 'plane';
  });

  useEffect(() => {
    if (trip.travelType === 'TRAIN') setSelectedCategory('train');
    else if (trip.travelType === 'BUS') setSelectedCategory('bus');
    else if (trip.travelType === 'CRUISE') setSelectedCategory('cruise');
    else if (trip.travelType === 'CAR') setSelectedCategory('car');
    else setSelectedCategory('plane');
  }, [trip.travelType]);

  // Find user's matched carrier
  const matchedAirline = isFlight && trip.companyName
    ? airlineLimits.find((a) => a.company.toLowerCase().includes(trip.companyName.toLowerCase()))
    : null;

  const matchedTrain = isTrain && trip.companyName
    ? trainLimits.find((t) => t.company.toLowerCase().includes(trip.companyName.toLowerCase()))
    : null;

  const matchedBus = isBus && trip.companyName
    ? busLimits.find((b) => b.company.toLowerCase().includes(trip.companyName.toLowerCase()))
    : null;

  const matchedCruise = isCruise && trip.companyName
    ? cruiseLimits.find((c) => c.company.toLowerCase().includes(trip.companyName.toLowerCase()))
    : null;

  const matchedCar = isCar
    ? carCapacities.find((c) =>
        trip.seatClassOrCarSize.toLowerCase().includes(c.sizeCategory.toLowerCase().split(' ')[0]) ||
        c.exampleVehicles.toLowerCase().includes(trip.companyName.toLowerCase())
      ) || carCapacities[1]
    : null;

  // Filter guides
  const filteredAirlines = airlineLimits.filter((a) => {
    const matchesSearch =
      a.company.toLowerCase().includes(carrierSearch.toLowerCase()) ||
      (a.notes && a.notes.toLowerCase().includes(carrierSearch.toLowerCase()));
    const matchesRegion = selectedRegion === 'ALL' || a.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const filteredTrains = trainLimits.filter((t) =>
    t.company.toLowerCase().includes(carrierSearch.toLowerCase()) ||
    (t.notes && t.notes.toLowerCase().includes(carrierSearch.toLowerCase()))
  );

  const filteredBuses = busLimits.filter((b) =>
    b.company.toLowerCase().includes(carrierSearch.toLowerCase()) ||
    (b.notes && b.notes.toLowerCase().includes(carrierSearch.toLowerCase()))
  );

  const filteredCruises = cruiseLimits.filter((c) =>
    c.company.toLowerCase().includes(carrierSearch.toLowerCase()) ||
    (c.notes && c.notes.toLowerCase().includes(carrierSearch.toLowerCase()))
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6 pb-24">
      {/* ============================================================== */}
      {/* TOP DEDICATED SECTION: MODE-AWARE ALLOWANCES HERO */}
      {/* ============================================================== */}
      {isFlight && (() => {
        const liquidRegion = inferDepartureLiquidRegion(trip.originCity);
        const isCanada = liquidRegion === 'CA';
        const isUS = liquidRegion === 'US';
        return (
          <section className="rounded-3xl bg-gradient-to-br from-purple-900 via-purple-950 to-slate-900 text-white p-6 sm:p-7 shadow-xl border border-purple-500/20 relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end pr-6">
              <Droplets className="w-56 h-56 text-purple-300" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider mb-2">
                <Droplets className="w-4 h-4 text-purple-400 stroke-[2.5]" />
                <span>
                  {pick(
                    isCanada
                      ? 'Canadian Departure Security Guidance (CATSA)'
                      : isUS
                        ? 'U.S. Departure Security Guidance (TSA 3-1-1)'
                        : 'Carry-On Aviation Security Guidance (TSA 3-1-1 & CATSA)',
                    isCanada
                      ? 'Directives de sûreté au départ du Canada (ACSTA)'
                      : isUS
                        ? 'Directives de sûreté au départ des É.-U. (règle TSA 3-1-1)'
                        : 'Directives de sûreté en cabine (TSA 3-1-1 et ACSTA)',
                    isCanada
                      ? '加拿大出发随身安检指南（CATSA）'
                      : isUS
                        ? '美国出发随身安检指南（TSA 3-1-1 规则）'
                        : '航空随身安全携带指南（TSA 3-1-1 与 CATSA）'
                  )}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                {pick(
                  isCanada
                    ? 'Carry-On Liquids & Non-Solid Food: CATSA 100 mL Rule'
                    : isUS
                      ? 'Carry-On Liquid Allowance: The TSA 3-1-1 Rule'
                      : 'Carry-On Liquids: US TSA 3-1-1 & Canada CATSA',
                  isCanada
                    ? 'Liquides et aliments non solides en cabine : règle de 100 mL de l’ACSTA'
                    : isUS
                      ? 'Franchise de liquides en cabine : la règle 3-1-1 de la TSA'
                      : 'Liquides en cabine : TSA 3-1-1 (É.-U.) et ACSTA (Canada)',
                  isCanada
                    ? '随身液体与非固体食品：加拿大 CATSA 100 mL 规定'
                    : isUS
                      ? '随身液体限额：美国 TSA 3-1-1 规则'
                      : '随身液体携带规定：美国 TSA 3-1-1 与加拿大 CATSA'
                )}
              </h2>
              <p className="text-xs sm:text-sm text-purple-200/90 mt-1 max-w-3xl leading-relaxed">
                {pick(
                  isCanada
                    ? 'Departures from Canada follow CATSA rules for liquids, aerosols, gels, and non-solid food (such as yogurt, spreads, and syrup). Planning guidance only — screening officers hold final checkpoint authority.'
                    : isUS
                      ? 'Departures from the United States follow the TSA 3-1-1 rule for liquids, gels, aerosols, creams, and pastes. Planning guidance only — TSA officers hold final checkpoint authority.'
                      : 'Commercial flights enforce container caps on liquids, gels, aerosols, creams, pastes, and non-solid food at checkpoint screening. Planning guidance only — check your departure country authority.',
                  isCanada
                    ? 'Les vols au départ du Canada suivent les règles de l’ACSTA pour les liquides, aérosols, gels et aliments non solides (yogourt, tartinades, sirop). Aide à la planification seulement — les agents de contrôle détiennent la décision finale.'
                    : isUS
                      ? 'Les vols au départ des États-Unis suivent la règle 3-1-1 de la TSA pour les liquides, gels, aérosols, crèmes et pâtes. Aide à la planification seulement — les agents de la TSA détiennent la décision finale.'
                      : 'Les vols commerciaux limitent les contenants de liquides, gels, aérosols, crèmes, pâtes et aliments non solides au contrôle de sûreté. Aide à la planification seulement — vérifiez les règles du pays de départ.',
                  isCanada
                    ? '自加拿大机场起飞的航班须遵循 CATSA 对液体、气雾剂、凝胶及非固体食品（如酸奶、抹酱、糖浆）的规定。仅供参考规划 — 机场安检人员保留最终裁定权。'
                    : isUS
                      ? '自美国机场起飞的航班须遵循 TSA 3-1-1 对液体、凝胶、气溶胶、乳霜和膏状物的规定。仅供参考规划 — TSA 安检人员保留最终裁定权。'
                      : '商业航班对安检随身的液体、凝胶、气雾剂、乳霜、膏状物及非固体食品实行单瓶容量上限。仅供参考规划 — 请以出发国家安检部门规定为准。'
                )}
              </p>

              {/* Rule Formula Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
                <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                  <span className="text-2xl sm:text-3xl font-black text-amber-300">
                    {pick(isCanada ? '100 mL' : '3.4 fl oz', isCanada ? '100 mL' : '3,4 oz liq.', isCanada ? '100 mL' : '100 mL / 3.4 oz')}
                  </span>
                  <p className="text-xs font-bold text-white mt-1">
                    {pick(
                      isCanada ? '100 mL / 100 g Container Cap' : '100 mL Container Cap',
                      isCanada ? 'Plafond par contenant de 100 mL / 100 g' : 'Plafond par contenant de 100 mL',
                      isCanada ? '单瓶上限 100 mL / 100 g' : '单瓶容器上限 100 mL'
                    )}
                  </p>
                  <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                    {pick(
                      isCanada
                        ? 'Containers must be 100 mL (or 100 g for gels/non-solid foods) or less. Half-empty larger containers do not qualify.'
                        : 'Every liquid container must hold 3.4 fl oz (100 mL) or less. Half-empty larger bottles are evaluated by printed capacity.',
                      isCanada
                        ? 'Les contenants doivent mesurer 100 mL (ou 100 g pour gels/aliments non solides) ou moins. Un plus grand format à moitié vide est refusé.'
                        : 'Chaque contenant de liquide doit contenir 3,4 oz liq. (100 mL) ou moins. Les plus grandes bouteilles à moitié vides sont évaluées selon la capacité imprimée.',
                      isCanada
                        ? '容器规格须为 100 mL（凝胶/非固体食品为 100 g）或以下。大容量瓶即使只剩半瓶也不予放行。'
                        : '每个液体容器须不超过 3.4 fl oz（100 mL）。较大瓶装即使未装满仍按瓶身标称容量检查。'
                    )}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                  <span className="text-2xl sm:text-3xl font-black text-purple-300">
                    {pick(
                      isCanada ? '1 Liter' : isUS ? '1 Quart' : '1 Qt / 1 L',
                      isCanada ? '1 litre' : isUS ? '1 pinte' : '1 pinte / 1 L',
                      isCanada ? '1 升袋' : isUS ? '1 夸脱袋' : '1 夸脱 / 1 升'
                    )}
                  </span>
                  <p className="text-xs font-bold text-white mt-1">
                    {pick(
                      isCanada ? 'Clear Closed Resealable Bag' : 'Clear Resealable Bag',
                      isCanada ? 'Sac transparent fermé et refermable' : 'Sac transparent refermable',
                      isCanada ? '透明封闭可重复密封塑料袋' : '透明可密封塑料袋'
                    )}
                  </p>
                  <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                    {pick(
                      isCanada
                        ? 'Items must fit comfortably in 1 clear, closed, resealable plastic bag no larger than 1 liter (1 L).'
                        : isUS
                          ? 'All ≤ 3.4 fl oz containers must fit inside a single clear, quart-sized zip-top plastic bag.'
                          : 'Pack inside 1 clear quart-sized zip-top bag (US TSA) or 1 clear, closed, resealable 1 L bag (Canada CATSA).',
                      isCanada
                        ? 'Les articles doivent entrer aisément dans 1 sac de plastique transparent, fermé et refermable d’au plus 1 litre (1 L).'
                        : isUS
                          ? 'Tous les contenants ≤ 3,4 oz liq. doivent entrer dans un seul sac transparent refermable de format 1 pinte (1 quart).'
                          : 'Rangez dans 1 sac refermable transparent de 1 pinte (TSA É.-U.) ou 1 sac transparent, fermé et refermable de 1 L (ACSTA Canada).',
                      isCanada
                        ? '所有物品须能轻松装入 1 个容量不超过 1 升（1 L）的透明封闭可重复密封塑料袋内。'
                        : isUS
                          ? '所有 ≤ 3.4 fl oz 的容器须装入 1 个 1 夸脱（quart）透明拉链密封袋中。'
                          : '请集中装入 1 个 1 夸脱透明拉链袋（美国 TSA）或 1 个 1 升透明可密封袋（加拿大 CATSA）。'
                    )}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                  <span className="text-2xl sm:text-3xl font-black text-fuchsia-300">
                    {pick('1 Bag', '1 sac', '1 袋')}
                  </span>
                  <p className="text-xs font-bold text-white mt-1">{pick('Per Passenger', 'Par passager', '每位旅客')}</p>
                  <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                    {pick(
                      'One liquids bag per passenger. Keep it accessible at the top of your carry-on for screening inspection.',
                      'Un sac de liquides par passager. Gardez-le accessible sur le dessus du bagage de cabine pour le contrôle de sûreté.',
                      '每位旅客限带一个液体袋。请放在随身行李最上层，过安检时方便取出查验。'
                    )}
                  </p>
                </div>
              </div>

              {/* Official Authority Links */}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-purple-200">
                <a
                  href="https://www.tsa.gov/travel/security-screening/liquids-aerosols-gels-rule"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-white font-semibold"
                >
                  {pick('Official US TSA 3-1-1 Rule ↗', 'Règle officielle 3-1-1 de la TSA (É.-U.) ↗', '美国 TSA 官方 3-1-1 规则 ↗')}
                </a>
                <a
                  href={
                    isFr
                      ? 'https://www.catsa-acsta.gc.ca/fr/ce-que-vous-pouvez-apporter/liquides-aliments-non-solides-articles-personnels'
                      : 'https://www.catsa-acsta.gc.ca/en/what-can-bring/liquids-non-solid-food-personal-items'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-white font-semibold"
                >
                  {pick(
                    'Official Canadian CATSA Liquids & Non-Solid Food Rule ↗',
                    'Règle officielle de l’ACSTA (liquides et aliments non solides) ↗',
                    '加拿大 CATSA 官方液体与非固体食品规定 ↗'
                  )}
                </a>
              </div>

              {/* Exemptions & Family Liquids */}
              <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-start gap-2.5">
                  <Baby className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white">
                      {pick('Exemption: Infant & Toddler Care', 'Exemption : soins pour nourrissons et tout-petits', '豁免物品：婴幼儿护理用品')}
                    </p>
                    <p className="text-[11px] text-purple-200 mt-0.5">
                      {pick(
                        'Breast milk, infant formula, and baby food/purées over 100 mL (3.4 fl oz) are exempt in reasonable quantities under TSA and CATSA rules. Declare them separately at screening.',
                        'Le lait maternel, les préparations pour nourrissons et les purées pour bébé de plus de 100 mL (3,4 oz liq.) sont exemptés en quantités raisonnables selon la TSA et l’ACSTA. Déclarez-les séparément au contrôle.',
                        '依据 TSA 与 CATSA 规则，行程合理用量内的母乳、婴儿配方奶及婴儿泥状辅食可豁免 100 mL（3.4 fl oz）上限。请在安检处单独取出声明。'
                      )}
                    </p>
                  </div>
                </div>

                <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-start gap-2.5">
                  <Pill className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white">
                      {pick('Exemption: Essential Medications', 'Exemption : médicaments essentiels', '豁免物品：必需液体药品')}
                    </p>
                    <p className="text-[11px] text-purple-200 mt-0.5">
                      {pick(
                        'Liquid prescription and essential over-the-counter medications (saline solution, eye drops, cough syrup) may exceed 100 mL (3.4 fl oz) when declared at screening.',
                        'Les médicaments liquides sur ordonnance ou essentiels en vente libre (solution saline, gouttes pour les yeux, sirop contre la toux) peuvent dépasser 100 mL (3,4 oz liq.) lorsqu’ils sont déclarés au contrôle.',
                        '液体处方药及必需非处方药液（生理盐水、眼药水、止咳糖浆等）只要在安检时主动申报，可超过 100 mL（3.4 fl oz）。'
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {isTrain && (
        <section className="rounded-3xl bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900 text-white p-6 sm:p-7 shadow-xl border border-purple-500/20 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end pr-6">
            <Train className="w-56 h-56 text-purple-300" />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider mb-2">
              <Train className="w-4 h-4 text-purple-400 stroke-[2.5]" />
              <span>{pick('Rail Baggage Policies & Allowances', 'Politiques et franchises bagages ferroviaires', '铁路行李政策与限额')}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {pick('Rail Baggage: Generous Allowances & Zero Liquid Bans', 'Bagages en train : franchises généreuses et aucune restriction de liquides', '火车行李：宽松额度且无随身液体限制')}
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 mt-1 max-w-2xl leading-relaxed">
              {pick(
                'Unlike airlines, passenger trains have NO liquid volume restrictions. You can bring full-sized toiletries, beverages, perfumes, and groceries directly on board.',
                'Contrairement aux compagnies aériennes, les trains de passagers n’imposent AUCUNE limite de volume pour les liquides. Vous pouvez apporter articles de toilette pleine grandeur, boissons, parfums et collations directement à bord.',
                '与民航不同，客运列车对随身携带液体容量毫无限制。您可以直接携带正装洗漱用品、饮品、香水和生鲜食品上车。'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-emerald-300">
                  {pick('No Limit', 'Sans limite', '不限容量')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('Zero Liquid Checkpoint Bans', 'Aucun contrôle de liquides', '无液体安检限制')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'No 3.4 oz (100ml) containers or clear quart bags required. Bring full bottles of shampoo, drinks, and snacks without airport sizers.',
                    'Aucun format 100 mL ni sac refermable requis. Apportez shampoings pleine grandeur, boissons et collations sans gabarit d’aéroport.',
                    '无需准备 100 mL 分装瓶或透明袋。正装洗发水、饮料和零食可直接随身带上列车，也无需测量框核验。'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-purple-300">
                  {pick('2 + 2 Free', '2 + 2 gratuits', '免费 2+2 件')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('Carry-On & Personal Allowance', 'Bagages à main et articles personnels', '随身行李与个人物品限额')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Amtrak & VIA Rail permit 2 free carry-on bags (up to 50 lbs each) plus 2 free personal items per passenger at zero charge.',
                    'Amtrak autorise 2 bagages à main gratuits (jusqu’à 50 lb chacun) plus 2 articles personnels sans frais ; VIA Rail prévoit également des franchises généreuses.',
                    'Amtrak 与 VIA Rail 等主流铁路公司通常允许免费携带 2 件大随身箱与 2 件个人物品，额度十分宽松。'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-amber-300">
                  {pick('50 LBS', '50 LB', '50 LB')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('Luggage Tower Storage', 'Tours à bagages en voiture', '车厢大件行李架')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Large rolling suitcases (up to 28") ride safely in open overhead racks or vestibule luggage towers without gate-check penalties.',
                    'Les grandes valises à roulettes (jusqu’à 28 po) se rangent sur les porte-bagages ouverts ou dans les tours près des portes sans mise en soute forcée.',
                    '较大拉杆箱（最长可达 28 英寸）可安心放在头顶开放架或车门过渡区行李架上，免于登机口临时托运罚款。'
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {isBus && (
        <section className="rounded-3xl bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900 text-white p-6 sm:p-7 shadow-xl border border-purple-500/20 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end pr-6">
            <Bus className="w-56 h-56 text-purple-300" />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider mb-2">
              <Bus className="w-4 h-4 text-purple-400 stroke-[2.5]" />
              <span>{pick('Motorcoach Baggage Policy', 'Politique de bagages en autocar', '长途客运巴士行李政策')}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {pick('Bus Luggage: Under-Coach Cargo Hold & Parcel Shelves', 'Bagages en autobus : soute inférieure et tablettes supérieures', '长途巴士行李：车底行李舱与座椅上方置物架')}
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 mt-1 max-w-2xl leading-relaxed">
              {pick(
                'Intercity buses (FlixBus, Greyhound, Megabus) include 1 checked bag under the coach and 1 small personal item onboard with zero airport security liquid limits.',
                'Les autocars interurbains (FlixBus, Greyhound, Megabus) incluent 1 bagage en soute et 1 petit article personnel en cabine sans aucune limite de liquides.',
                '城际巴士（如 FlixBus、Greyhound、Megabus）通常包含 1 件车底托运行李及 1 件随身小包上车，且无航空液体容量限制。'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-emerald-300">
                  {pick('No 3-1-1', 'Sans 3-1-1', '无 3-1-1 限制')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('No Liquid Screening', 'Aucun contrôle de liquides', '无液体安检扣留')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Bring full-sized drinks, coffee, toiletries, and meals freely into the bus cabin.',
                    'Apportez boissons pleine grandeur, café, articles de toilette et repas librement dans l’habitacle.',
                    '可自由携带大瓶饮品、咖啡、正装洗漱包及餐食进入客车车厢。'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-purple-300">
                  {pick('1 Under-Coach', '1 en soute', '1 件车底托运')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('Hold Luggage (50 lbs)', 'Bagage en soute (50 lb)', '车底行李舱（50 lb）')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Heavy 50-lb suitcases are stowed beneath the passenger deck by the driver upon boarding.',
                    'Les valises lourdes jusqu’à 50 lb sont rangées sous le plancher de l’autocar par le chauffeur à l’embarquement.',
                    '重达 50 lb 的大箱在乘车时交由司机放入客舱下方的车底行李舱。'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-amber-300">
                  {pick('Overhead', 'Tablettes', '上方置物架')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('Compact Parcel Racks', 'Rangements supérieurs compacts', '紧凑上方置物搁板')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Shelves above seats are narrow—ideal for coats, purses, and lightweight daypacks under 20 lbs.',
                    'Les tablettes au-dessus des sièges sont étroites — idéales pour manteaux, sacs à main et petits sacs de moins de 20 lb.',
                    '座椅上方置物架较窄 — 仅适合放外套、随身小包及 20 lb 以下的轻便背包。'
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {isCruise && (
        <section className="rounded-3xl bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900 text-white p-6 sm:p-7 shadow-xl border border-purple-500/20 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end pr-6">
            <Ship className="w-56 h-56 text-purple-300" />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider mb-2">
              <Ship className="w-4 h-4 text-purple-400 stroke-[2.5]" />
              <span>{pick('Cruise Embarkation Baggage & Safety Guidelines', 'Consignes d’embarquement et de sécurité en croisière', '邮轮登船行李与安全须知')}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {pick('Cruise Baggage: Curbside Porters & Stateroom Delivery', 'Bagages en croisière : porteurs au terminal et livraison en cabine', '邮轮行李：码头托运与送达客舱门口')}
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 mt-1 max-w-2xl leading-relaxed">
              {pick(
                'Hand off tagged suitcases to port terminal porters upon arrival. Toiletries have zero liquid restrictions, but electrical fire hazards are strictly banned.',
                'Confiez vos valises étiquetées aux porteurs du terminal portuaire à l’arrivée. Aucune limite sur les produits de toilette, mais les appareils électriques à risque d’incendie sont strictement interdits.',
                '抵港后可将贴好行李牌的大箱交由码头搬运工送舱。洗漱用品无容量限制，但船上严禁携带存在火灾隐患的发热电器。'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-emerald-300">
                  {pick('Full Size', 'Grand format', '不限瓶装容量')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('No Liquid Restrictions', 'Aucune limite sur les liquides', '无液体容量限制')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Full-sized sunscreens, shampoos, and beauty products are 100% permitted in both checked bags and carry-ons.',
                    'Crèmes solaires, shampoings et soins pleine grandeur sont acceptés à 100 % en soute et en bagage à main.',
                    '大瓶防晒霜、洗发水和护肤品均可在随身及托运行李中正常携带。'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-purple-300">
                  {pick('Door Delivery', 'À la porte', '送至房门口')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('Stateroom Porters', 'Porteurs vers la cabine', '码头行李搬运送舱')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Bags are screened at the terminal and delivered directly outside your stateroom door by afternoon or early evening.',
                    'Les bagages sont contrôlés au terminal puis livrés directement devant la porte de votre cabine en après-midi ou en début de soirée.',
                    '大箱在航站楼过安检后，将在下午至傍晚期间直接配送到您的客舱房门外。'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-rose-300">
                  {pick('Banned', 'Interdit', '严禁携带')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('Surge Strips & Irons', 'Parasurtenseurs et fers à repasser', '防浪涌排插与电熨斗')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Surge protectors, clothes irons, candles, and heating pads are confiscated by security due to marine electrical fire rules.',
                    'Les multiprises parasurtenseurs, fers à repasser, chandelles et coussins chauffants sont confisqués par sécurité maritime.',
                    '依据海事防火规定，带防浪涌保护的插线板、电熨斗、蜡烛及电热毯在港口安检会被暂扣。'
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {isCar && (
        <section className="rounded-3xl bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900 text-white p-6 sm:p-7 shadow-xl border border-purple-500/20 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end pr-6">
            <Car className="w-56 h-56 text-purple-300" />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider mb-2">
              <Car className="w-4 h-4 text-purple-400 stroke-[2.5]" />
              <span>{pick('Road Trip Vehicle Packing Architecture', 'Chargement du véhicule pour voyage en voiture', '自驾车辆后备箱装载规划')}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {pick('Vehicle Cargo: Zero Baggage Fees & Full Trunk Flexibility', 'Coffre de voiture : 0 $ de frais et flexibilité totale', '车载行李：0 元托运费与灵活装载空间')}
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 mt-1 max-w-2xl leading-relaxed">
              {pick(
                'No airline scale surcharges, no liquids limits, and no gate checks. Pack for convenience with proper center-of-gravity weight distribution.',
                'Aucune surcharge de balance aérienne, aucune limite de liquides ni mise en soute. Chargez selon la répartition du poids dans le coffre.',
                '没有机场电子秤超重费、没有液体容量限制，也不会被迫登机口托运。按后备箱重心平衡合理装车即可。'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-emerald-300">
                  {pick('$0 Fees', '0 $ frais', '$0 费用')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('No Weight Penalties', 'Aucune pénalité de poids', '无超重罚款')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Pack without worrying about 50-lb airline overweight fees, sizer box tests, or bag count restrictions.',
                    'Faites vos bagages sans craindre de frais d’excédent de 50 lb, de gabarits ni de limite de pièces.',
                    '无需担心 50 lb 航司超重罚款、行李测量框卡尺寸或行李件数上限。'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-purple-300">
                  {pick('Low & Forward', 'Bas et avant', '靠下靠前放')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('Trunk Weight Balance', 'Équilibre du chargement', '后备箱重心平衡')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Place heavy hard-shell bags flat against the rear seatback to prevent cargo shift during braking and preserve tire balance.',
                    'Placez les valises rigides lourdes à plat contre le dossier arrière pour éviter tout déplacement au freinage.',
                    '将最重的硬壳箱平放紧贴后排座椅靠背，避免急刹时滑动并保持车辆重心平稳。'
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-amber-300">
                  {pick('Reach-Ready', 'À portée', '顺手取用')}
                </span>
                <p className="text-xs font-bold text-white mt-1">{pick('Console & Emergency Kit', 'Console et trousse d’urgence', '前排扶手与应急包')}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {pick(
                    'Keep vehicle registration, emergency roadside flare/jumper cables, sunglasses, and snacks accessible without unpacking.',
                    'Gardez immatriculation, câbles de démarrage, fusées routières, lunettes et collations accessibles sans vider le coffre.',
                    '将行驶证、搭电线、三角警示牌、太阳镜与零食放在座舱顺手位置，不必翻找后备箱。'
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Active Trip Details Header Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-950/60 p-5 shadow-xs transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              {isFlight ? (
                <Plane className="w-4 h-4" />
              ) : isTrain ? (
                <Train className="w-4 h-4" />
              ) : isBus ? (
                <Bus className="w-4 h-4" />
              ) : isCruise ? (
                <Ship className="w-4 h-4" />
              ) : (
                <Car className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {pick(`Trip Allowance Target: ${trip.name}`, `Franchise visée pour le voyage : ${trip.name}`, `当前行程行李参考标准：${trip.name}`)}
              </h2>
              <p className="text-xs text-slate-500">
                {pick('Mode:', 'Mode :', '出行方式：')} {isZh ? getModeLabelZh(trip.travelType || 'PLANE') : isFr ? getModeLabelFr(trip.travelType || 'PLANE') : trip.travelType}{' '}
                {trip.companyName ? `· ${trip.companyName}` : ''}
              </p>
            </div>
          </div>
          {isFlight ? (
            (() => {
              const tripRegion = deriveRouteRegionFromTrip(trip.originCity, trip.destinationCity, trip.destinationCountry);
              const matchedFamily = trip.companyName && trip.fareFamily
                ? getAirlineFareFamilies(trip.companyName, tripRegion).find((f) => f.id === trip.fareFamily)
                : null;
              const localizedFamName = matchedFamily
                ? localizeFareFamily(matchedFamily, trip.companyName || '', lang).name
                : localizeFareLabel(trip.seatClassOrCarSize || trip.fareFamily, lang);
              const pillText = [
                localizedFamName,
                tripRegion ? getRouteRegionShortLabel(tripRegion, lang) : null
              ].filter(Boolean).join(' · ');
              return pillText ? (
                <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 rounded-lg">
                  {pillText}
                </span>
              ) : null;
            })()
          ) : (
            trip.seatClassOrCarSize && (
              <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 rounded-lg">
                {localizeFareLabel(trip.seatClassOrCarSize, lang)}
              </span>
            )
          )}
        </div>
        
        {/* Baggage Fee Estimator for configured bags & carrier (Flight only) */}
        {isFlight && (
          <div className="mt-4 space-y-3">
            <BaggageFeeEstimatorCard trip={trip} />
            <div className="rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                    {pick('Aircraft Cabin Intel (Seats, Overhead Bins & Power)', 'Infos cabine par modèle d’avion (sièges, coffres et prises)', '客舱机型情报（座椅间距、行李架与电源插座）')}
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {pick(
                      `Check typical seat pitch and width by cabin class, valet gate-check risk, and carry-on overhead bin fit across ${CABIN_INTEL_FAMILY_COUNT} aircraft families.`,
                      `Vérifiez l’espacement typique des sièges par classe, le risque de mise en soute à la porte et le format des coffres sur ${CABIN_INTEL_FAMILY_COUNT} familles d’appareils.`,
                      `查看跨越 ${CABIN_INTEL_FAMILY_COUNT} 个主力机型家族的各舱位座椅前后间距、登机口强制托运风险及上方行李架容量对比。`
                    )}
                  </p>
                </div>
              </div>
              <a
                href={lPath('/cabin-intel')}
                className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
              >
                <span>{pick('Open Cabin Intel', 'Ouvrir Infos cabine', '打开客舱情报')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* Matched Carrier Direct Highlight */}
        {matchedAirline && (
          <div className="mt-4 pt-1">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-900 dark:text-white">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>
                {pick(
                  `Matched Airline: ${matchedAirline.company} Official Limits`,
                  `Transporteur associé : limites officielles ${matchedAirline.company}`,
                  `当前匹配航司：${matchedAirline.company} 官方限额`
                )}
              </span>
            </div>
            <AllowanceCard info={matchedAirline} isHighlighted />
          </div>
        )}

        {matchedTrain && (
          <div className="mt-4 pt-1">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-900 dark:text-white">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>
                {pick(
                  `Matched Train Carrier: ${matchedTrain.company} Official Limits`,
                  `Transporteur ferroviaire associé : limites officielles ${matchedTrain.company}`,
                  `当前匹配铁路公司：${matchedTrain.company} 官方限额`
                )}
              </span>
            </div>
            <AllowanceCard info={matchedTrain} isHighlighted />
          </div>
        )}

        {matchedBus && (
          <div className="mt-4 pt-1">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-900 dark:text-white">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>
                {pick(
                  `Matched Bus Operator: ${matchedBus.company} Official Limits`,
                  `Transporteur par autocar associé : limites officielles ${matchedBus.company}`,
                  `当前匹配巴士公司：${matchedBus.company} 官方限额`
                )}
              </span>
            </div>
            <AllowanceCard info={matchedBus} isHighlighted />
          </div>
        )}

        {matchedCruise && (
          <div className="mt-4 pt-1">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-900 dark:text-white">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>
                {pick(
                  `Matched Cruise Line: ${matchedCruise.company} Official Guidelines`,
                  `Compagnie de croisière associée : directives officielles ${matchedCruise.company}`,
                  `当前匹配邮轮公司：${matchedCruise.company} 官方指南`
                )}
              </span>
            </div>
            <AllowanceCard info={matchedCruise} isHighlighted />
          </div>
        )}

        {isCar && matchedCar && (
          <div className="mt-4 pt-1">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-900 dark:text-white">
              <Car className="w-4 h-4 text-amber-500" />
              <span>
                {pick(
                  `Car Trunk Capacity Guide: ${matchedCar.sizeCategory}`,
                  `Guide de capacité du coffre : ${localizeCarCapacities(lang, [matchedCar])[0].sizeCategory}`,
                  `车型后备箱容量参考：${localizeCarCapacities(lang, [matchedCar])[0].sizeCategory}`
                )}
              </span>
            </div>
            <CarCapacityCard capacity={localizeCarCapacities(lang, carCapacities)[carCapacities.indexOf(matchedCar)] || matchedCar} />
          </div>
        )}
      </div>

      {/* Lithium Power Bank Safety Notice (Aviation safety rule only) */}
      {isFlight && (
        <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 p-4.5">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-xs uppercase tracking-wider mb-2">
            <BatteryCharging className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>
              {pick('FAA Mandatory Safety Rule: Lithium Power Banks', 'Règle de sécurité obligatoire FAA : batteries au lithium', 'FAA 强制航空安全规定：锂电池与充电宝')}
            </span>
          </div>
          <p className="text-xs text-amber-950 dark:text-amber-200 font-bold mb-1">
            {pick(
              'Never put portable power banks or spare batteries in checked luggage!',
              'Ne mettez jamais de chargeurs portatifs ni de batteries de rechange dans un bagage enregistré !',
              '严禁将便携式充电宝或备用锂电池放入托运行李！'
            )}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {pick(
              'Due to thermal runaway fire hazards, all loose lithium-ion battery packs, external phone chargers, and rechargeable items must travel in your Carry-on or Personal bag where cabin crew can access them.',
              'En raison du risque d’emballement thermique et d’incendie, toutes les batteries externes au lithium-ion, chargeurs portatifs et appareils rechargeables de rechange doivent voyager dans votre bagage de cabine ou article personnel.',
              '由于热失控起火风险，所有散装锂电池组、移动电源及备用电池必须放入您的随身行李或个人物品包中带入客舱，以便机组人员随时处置。'
            )}
          </p>
        </div>
      )}

      {/* Carrier Directory & Search */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {pick('Carrier Baggage Limit Reference Guide', 'Répertoire de référence des limites par transporteur', '承运商行李限额官方参考名录')}
            </h3>
            <p className="text-xs text-slate-500">
              {pick(
                'Verified allowances for personal items, carry-on bags, and checked luggage',
                'Franchises vérifiées pour articles personnels, bagages de cabine et bagages enregistrés',
                '涵盖个人物品、随身行李及托运行李的经核实限额说明'
              )}
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1 bg-purple-50 dark:bg-slate-800 p-1 rounded-xl self-start sm:self-auto border border-purple-100 dark:border-purple-900/40 flex-wrap">
            {isFlight && (
              <button
                onClick={() => setSelectedCategory('plane')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                  selectedCategory === 'plane'
                    ? 'bg-white dark:bg-slate-900 text-purple-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-purple-900 dark:hover:text-white'
                }`}
              >
                <Plane className="w-3.5 h-3.5" />
                <span>{pick('Airlines', 'Compagnies', '航空公司')}</span>
              </button>
            )}
            <button
              onClick={() => setSelectedCategory('train')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                selectedCategory === 'train'
                  ? 'bg-white dark:bg-slate-900 text-purple-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-purple-900 dark:hover:text-white'
              }`}
            >
              <Train className="w-3.5 h-3.5" />
              <span>{pick('Trains', 'Trains', '火车铁路')}</span>
            </button>
            <button
              onClick={() => setSelectedCategory('bus')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                selectedCategory === 'bus'
                  ? 'bg-white dark:bg-slate-900 text-purple-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-purple-900 dark:hover:text-white'
              }`}
            >
              <Bus className="w-3.5 h-3.5" />
              <span>{pick('Buses', 'Autocars', '长途巴士')}</span>
            </button>
            <button
              onClick={() => setSelectedCategory('cruise')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                selectedCategory === 'cruise'
                  ? 'bg-white dark:bg-slate-900 text-purple-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-purple-900 dark:hover:text-white'
              }`}
            >
              <Ship className="w-3.5 h-3.5" />
              <span>{pick('Cruises', 'Croisières', '邮轮')}</span>
            </button>
            <button
              onClick={() => setSelectedCategory('car')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                selectedCategory === 'car'
                  ? 'bg-white dark:bg-slate-900 text-purple-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-purple-900 dark:hover:text-white'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              <span>{pick('Vehicles', 'Véhicules', '自驾车型')}</span>
            </button>
          </div>
        </div>

        {/* Search Input & Region Filter for Airlines */}
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={carrierSearch}
              onChange={(e) => setCarrierSearch(e.target.value)}
              placeholder={pick(
                selectedCategory === 'plane'
                  ? 'Search airlines (Delta, Air Canada, British Airways, Singapore Airlines, etc.)...'
                  : selectedCategory === 'train'
                    ? 'Search train carriers (Amtrak, Eurostar, VIA Rail, etc.)...'
                    : selectedCategory === 'bus'
                      ? 'Search bus operators (Greyhound, FlixBus, Megabus, etc.)...'
                      : selectedCategory === 'cruise'
                        ? 'Search cruise lines (Royal Caribbean, Carnival, etc.)...'
                        : 'Search vehicles...',
                selectedCategory === 'plane'
                  ? 'Rechercher une compagnie (Air Canada, Delta, British Airways, Singapore Airlines...)'
                  : selectedCategory === 'train'
                    ? 'Rechercher un transporteur ferroviaire (VIA Rail, Amtrak, Eurostar...)'
                    : selectedCategory === 'bus'
                      ? 'Rechercher un autocariste (Greyhound, FlixBus, Megabus...)'
                      : selectedCategory === 'cruise'
                        ? 'Rechercher une compagnie de croisière (Royal Caribbean, Carnival...)'
                        : 'Rechercher un véhicule...',
                selectedCategory === 'plane'
                  ? '搜索航空公司（如 Air Canada、Delta、British Airways、Singapore Airlines 等）...'
                  : selectedCategory === 'train'
                    ? '搜索铁路承运商（如 Amtrak、Eurostar、VIA Rail 等）...'
                    : selectedCategory === 'bus'
                      ? '搜索巴士公司（如 Greyhound、FlixBus、Megabus 等）...'
                      : selectedCategory === 'cruise'
                        ? '搜索邮轮公司（如 Royal Caribbean、Carnival 等）...'
                        : '搜索车型...'
              )}
              className="w-full h-10 pl-9 pr-3 text-xs rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-hidden focus:border-purple-500 transition-colors"
            />
          </div>

          {/* Region Tabs (Only when Airlines is selected) */}
          {selectedCategory === 'plane' && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0 mr-1">
                {pick('Region:', 'Région :', '区域：')}
              </span>
              {[
                { id: 'ALL', label: pick('All Airlines', 'Toutes', '全部航司'), count: airlineLimits.length },
                { id: 'USA', label: pick('USA', 'États-Unis', '美国'), count: airlineLimits.filter((a) => a.region === 'USA').length },
                { id: 'Canada', label: pick('Canada', 'Canada', '加拿大'), count: airlineLimits.filter((a) => a.region === 'Canada').length },
                { id: 'Europe', label: pick('Europe', 'Europe', '欧洲'), count: airlineLimits.filter((a) => a.region === 'Europe').length },
                { id: 'Asia', label: pick('Asia & Pacific', 'Asie et Pacifique', '亚太与中东'), count: airlineLimits.filter((a) => a.region === 'Asia').length },
                { id: 'Latin America', label: pick('Latin America', 'Amérique latine', '拉丁美洲'), count: airlineLimits.filter((a) => a.region === 'Latin America').length },
                { id: 'Africa', label: pick('Africa', 'Afrique', '非洲'), count: airlineLimits.filter((a) => a.region === 'Africa').length }
              ].map((reg) => (
                <button
                  key={reg.id}
                  onClick={() => setSelectedRegion(reg.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer border ${
                    selectedRegion === reg.id
                      ? 'bg-purple-600 border-purple-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-purple-100 dark:border-purple-950/60 text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{reg.label}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      selectedRegion === reg.id
                        ? 'bg-white/20 text-white'
                        : 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                    }`}
                  >
                    {reg.count}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Allowance Cards Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
          {selectedCategory === 'plane' && (
            <>
              {filteredAirlines.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  {pick(`No airlines found matching "${carrierSearch}"`, `Aucune compagnie trouvée pour « ${carrierSearch} »`, `未找到匹配“${carrierSearch}”的航空公司`)}
                </div>
              ) : (
                filteredAirlines.map((airline) => (
                  <AllowanceCard key={airline.id} info={airline} />
                ))
              )}
            </>
          )}

          {selectedCategory === 'train' && (
            <>
              {filteredTrains.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  {pick(`No train operators found matching "${carrierSearch}"`, `Aucun transporteur ferroviaire trouvé pour « ${carrierSearch} »`, `未找到匹配“${carrierSearch}”的铁路承运商`)}
                </div>
              ) : (
                filteredTrains.map((train) => (
                  <AllowanceCard key={train.id} info={train} />
                ))
              )}
            </>
          )}

          {selectedCategory === 'bus' && (
            <>
              {filteredBuses.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  {pick(`No bus operators found matching "${carrierSearch}"`, `Aucun autocariste trouvé pour « ${carrierSearch} »`, `未找到匹配“${carrierSearch}”的长途巴士公司`)}
                </div>
              ) : (
                filteredBuses.map((bus) => (
                  <AllowanceCard key={bus.id} info={bus} />
                ))
              )}
            </>
          )}

          {selectedCategory === 'cruise' && (
            <>
              {filteredCruises.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  {pick(`No cruise lines found matching "${carrierSearch}"`, `Aucune compagnie de croisière trouvée pour « ${carrierSearch} »`, `未找到匹配“${carrierSearch}”的邮轮公司`)}
                </div>
              ) : (
                filteredCruises.map((cruise) => (
                  <AllowanceCard key={cruise.id} info={cruise} />
                ))
              )}
            </>
          )}

          {selectedCategory === 'car' && (
            <div className="space-y-3 xl:col-span-2">
              {localizeCarCapacities(lang, carCapacities).map((car, idx) => (
                <CarCapacityCard key={idx} capacity={car} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Disclaimer Box */}
      <div className="rounded-2xl border border-purple-200/80 dark:border-purple-900/60 bg-purple-50/50 dark:bg-purple-950/20 p-4 text-purple-950 dark:text-purple-200 text-xs">
        <div className="flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">{pick('Carrier Policy & Dimension Notice', 'Avis sur les politiques et dimensions des transporteurs', '承运商政策与尺寸说明')}</p>
            <p className="text-[11px] text-purple-800/80 dark:text-purple-300 mt-0.5 leading-relaxed">
              {pick(
                'Always verify your specific fare class directly on your official ticket or carrier website prior to travel. Transportation providers periodically update luggage size dimensions, excess baggage fees, and checkpoint guidelines.',
                'Vérifiez toujours votre classe tarifaire exacte sur votre billet officiel ou le site du transporteur avant le départ. Les transporteurs ajustent périodiquement leurs gabarits, frais d’excédent et consignes de contrôle.',
                '出发前请务必通过电子客票或承运商官网核对您的具体票价等级。各承运商可能随时调整行李尺寸上限、超额费用及安检规定。'
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface AllowanceCardProps {
  info: BaggageLimitInfo;
  isHighlighted?: boolean;
}

const AllowanceCard: React.FC<AllowanceCardProps> = ({ info, isHighlighted = false }) => {
  const { lang, pick } = useLanguage();
  const localized = localizeAllowanceLimit(info, lang);
  const typeLabel = pick(
    info.type,
    info.type === 'PLANE'
      ? 'Compagnie aérienne'
      : info.type === 'TRAIN'
        ? 'Train'
        : info.type === 'BUS'
          ? 'Autocar'
          : info.type === 'CRUISE'
            ? 'Croisière'
            : info.type === 'CAR'
              ? 'Voiture'
              : info.type,
    info.type === 'PLANE'
      ? '航空公司'
      : info.type === 'TRAIN'
        ? '铁路'
        : info.type === 'BUS'
          ? '长途巴士'
          : info.type === 'CRUISE'
            ? '邮轮'
            : info.type === 'CAR'
              ? '汽车'
              : info.type
  );

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 transition-all ${
        isHighlighted
          ? 'bg-purple-50/40 dark:bg-purple-950/30 border-purple-300 dark:border-purple-700 shadow-sm'
          : 'bg-white dark:bg-slate-900 border-purple-100 dark:border-purple-950/60'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm text-slate-900 dark:text-white">
            {localized.company}
          </span>
          {localized.region && (
            <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-950/80 px-2 py-0.5 rounded-md">
              {pick(
                localized.region,
                localized.region === 'Asia'
                  ? 'Asie'
                  : localized.region === 'USA'
                    ? 'É.-U.'
                    : localized.region === 'Latin America'
                      ? 'Amérique latine'
                      : localized.region === 'Africa'
                        ? 'Afrique'
                        : localized.region,
                localized.region === 'Asia'
                  ? '亚太'
                  : localized.region === 'USA'
                    ? '美国'
                    : localized.region === 'Canada'
                      ? '加拿大'
                      : localized.region === 'Europe'
                        ? '欧洲'
                        : localized.region === 'Latin America'
                          ? '拉丁美洲'
                          : localized.region === 'Africa'
                            ? '非洲'
                            : localized.region
              )}
            </span>
          )}
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md">
            {typeLabel}
          </span>
        </div>
        {localized.carryOnWeightLimit && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {pick('Carry-on:', 'Cabine :', '随身：')} {localized.carryOnWeightLimit}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="rounded-xl bg-purple-50/50 dark:bg-slate-800/60 p-3 border border-purple-100/60 dark:border-slate-800">
          <p className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-1">
            {pick('Personal Item', 'Article personnel', '个人物品')}
          </p>
          <p className="text-slate-800 dark:text-slate-200 leading-snug font-medium">
            {localized.personalLimit}
          </p>
        </div>

        <div className="rounded-xl bg-purple-50/50 dark:bg-slate-800/60 p-3 border border-purple-100/60 dark:border-slate-800">
          <p className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-1">
            {pick('Carry-On Luggage', 'Bagage de cabine', '随身行李')}
          </p>
          <p className="text-slate-800 dark:text-slate-200 leading-snug font-medium">
            {localized.carryOnLimit}
          </p>
        </div>

        <div className="rounded-xl bg-purple-50/50 dark:bg-slate-800/60 p-3 border border-purple-100/60 dark:border-slate-800">
          <p className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-1">
            {pick('Checked Luggage', 'Bagage enregistré', '托运行李')}
          </p>
          <p className="text-slate-800 dark:text-slate-200 leading-snug font-medium">
            {localized.checkedLimit}
          </p>
        </div>
      </div>

      {localized.notes && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <Info className="w-3.5 h-3.5 text-purple-500 shrink-0 mt-0.5" />
          <span>{localized.notes}</span>
        </div>
      )}
    </div>
  );
};

interface CarCapacityCardProps {
  capacity: {
    sizeCategory: string;
    exampleVehicles: string;
    capacityLuggage: string;
    trunkVolumeCuFt: string;
    suitcaseCount: number;
    recommendations: string[];
  };
}

const CarCapacityCard: React.FC<CarCapacityCardProps> = ({ capacity }) => {
  const { pick } = useLanguage();
  return (
    <div className="rounded-2xl border border-purple-100 dark:border-purple-950/60 bg-white dark:bg-slate-900 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white">
          {capacity.sizeCategory}
        </h4>
        <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
          {pick(
            `Approx. ${capacity.suitcaseCount} Standard Suitcases`,
            `Env. ${capacity.suitcaseCount} valises standards`,
            `约可装载 ${capacity.suitcaseCount} 只标准行李箱`
          )}
        </span>
      </div>

      <p className="text-xs text-slate-500 mb-3">
        {pick(
          `Examples: ${capacity.exampleVehicles} · Trunk Volume: ${capacity.trunkVolumeCuFt}`,
          `Exemples : ${capacity.exampleVehicles} · Volume du coffre : ${capacity.trunkVolumeCuFt}`,
          `参考车型：${capacity.exampleVehicles} · 后备箱容积：${capacity.trunkVolumeCuFt}`
        )}
      </p>

      <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/40 text-xs mb-3 font-medium text-amber-900 dark:text-amber-200">
        {pick(
          `Estimated cargo load: ${capacity.capacityLuggage}`,
          `Capacité estimée : ${capacity.capacityLuggage}`,
          `预计装载量：${capacity.capacityLuggage}`
        )}
      </div>

      <div className="space-y-1.5">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          {pick('Road-trip packing recommendations:', 'Recommandations pour voyage en voiture :', '自驾装车建议：')}
        </p>
        <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
          {capacity.recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-1.5">
              <span className="text-purple-400">·</span>
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

