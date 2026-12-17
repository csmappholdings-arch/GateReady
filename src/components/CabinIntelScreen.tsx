import React, { useState } from 'react';
import { Trip } from '../types/travel';
import { useAuthOptional } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { usePacking } from '../context/PackingContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AIRCRAFT_DATABASE,
  findAircraftInfo,
  AircraftInfo,
  localizeAircraftInfo,
  getAircraftCategoryFr,
  CABIN_INTEL_VERIFIED_STAMP,
  CABIN_SEAT_DISCLAIMER
} from '../data/aircraftData';
import { 
  Plane, 
  Train,
  Bus,
  Ship,
  Car,
  Zap, 
  Luggage, 
  AlertTriangle, 
  CheckCircle2, 
  Crown, 
  Sparkles, 
  Info, 
  BatteryCharging, 
  Maximize2, 
  ShieldAlert, 
  HelpCircle,
  Search,
  Check,
  ShieldCheck,
  Wifi,
  Coffee,
  Layers,
  Compass
} from 'lucide-react';

interface CabinIntelScreenProps {
  trip: Trip;
}

export const CabinIntelScreen: React.FC<CabinIntelScreenProps> = ({ trip }) => {
  const auth = useAuthOptional();
  const { isPro, isResolvingTier, openPaywall } = useSubscription();
  const isAuthResolving = Boolean(auth?.loading || isResolvingTier);
  const { updateTripDetails } = usePacking();
  const { lang, isFr, isZh, pick } = useLanguage();

  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');
  const isTrain = trip.travelType === 'TRAIN';
  const isCar = trip.travelType === 'CAR';
  const isCruise = trip.travelType === 'CRUISE';
  const isBus = trip.travelType === 'BUS';

  // Selected aircraft state for flight mode
  const initialAircraft = trip.aircraftType 
    ? findAircraftInfo(trip.aircraftType) || AIRCRAFT_DATABASE[0]
    : AIRCRAFT_DATABASE[0];

  const [selectedAircraft, setSelectedAircraft] = useState<AircraftInfo>(initialAircraft);
  const displayAircraft = localizeAircraftInfo(selectedAircraft, lang);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedConfirmation, setSavedConfirmation] = useState(false);

  const handleSelectAircraft = (aircraft: AircraftInfo) => {
    setSelectedAircraft(aircraft);
    updateTripDetails(trip.id, { aircraftType: aircraft.name });
    setSavedConfirmation(true);
    setTimeout(() => setSavedConfirmation(false), 2000);
  };

  const handleCustomSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const found = findAircraftInfo(searchQuery);
    if (found) {
      handleSelectAircraft(found);
    }
  };

  const getRiskBadge = (risk: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL_GATE_CHECK') => {
    switch (risk) {
      case 'LOW':
        return (
          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{pick('Low Gate-Check Risk', 'Faible risque de mise en soute', '登机口强制托运风险较低')}</span>
          </span>
        );
      case 'MODERATE':
        return (
          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>{pick('Moderate (Boarding Group 4-6 Risk)', 'Risque modéré (groupes d’embarquement 4-6)', '中等风险（第 4–6 登机区）')}</span>
          </span>
        );
      case 'HIGH':
      case 'CRITICAL_GATE_CHECK':
        return (
          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            <span>{pick('Critical: Valet Gate Check Mandate', 'Critique : mise en soute obligatoire à la porte', '高风险：通常需登机口机边托运')}</span>
          </span>
        );
    }
  };

  const modeTitle = isZh
    ? isTrain
      ? '火车车厢与座位电源指引'
      : isBus
      ? '长途巴士座椅与行李空间指引'
      : isCruise
      ? '邮轮客舱与船上供电指引'
      : isCar
      ? '自驾后备箱空间与 12V 电源指引'
      : '客机客舱、行李架与电源指引'
    : isFr
    ? isTrain
      ? 'Infos voiture ferroviaire et prises à bord'
      : isBus
      ? 'Infos sièges et commodités en autocar'
      : isCruise
      ? 'Infos cabine et électricité à bord du navire'
      : isCar
      ? 'Infos coffre du véhicule et alimentation 12 V'
      : 'Infos cabine, coffres et prises d’avion'
    : isTrain
    ? 'Train Coach & In-Seat Power Intel'
    : isBus
    ? 'Bus Seating & Amenities Intel'
    : isCruise
    ? 'Stateroom & Ship Electrical Intel'
    : isCar
    ? 'Vehicle Cargo & 12V Power Intel'
    : 'Aircraft & Cabin Power Intel';

  const modeSubtitle = isZh
    ? isTrain
      ? '110V 交流电源插座位置、上方行李架尺寸、车厢端头大件行李架及静音车厢配置指南。'
      : isBus
      ? '车底行李舱限额、座椅 USB 充电接口、上方置物架及城际客运规定。'
      : isCruise
      ? '邮轮客舱插座数量、防浪涌插线板安检暂扣警示、床底行李箱高度及海上网络提示。'
      : isCar
      ? '后备箱装载重心、12V 车载电源、逆变器功率、USB-C 快充及道路安全装备收纳建议。'
      : '覆盖 10 类主力客机系列的上方行李架适配度、机边托运风险、座位电源规格与座椅下方空间指南。'
    : isFr
    ? isTrain
      ? 'Emplacement des prises 110 V CA, dégagement des porte-bagages supérieurs, casiers en bout de voiture et commodités des voitures tranquilles.'
      : isBus
      ? 'Limites de soute sous l’autocar, recharge USB à bord, tablettes supérieures et politiques des autocars interurbains.'
      : isCruise
      ? 'Nombre de prises en cabine, avis de confiscation des multiprises parasurtenseurs, dégagement sous le lit et connectivité en mer.'
      : isCar
      ? 'Agencement du coffre, prises auxiliaires 12 V, capacité d’onduleur, recharge rapide USB-C et rangement de sécurité routière.'
      : 'Dimensions des coffres supérieurs, avis de mise en soute à la porte, prises au siège et dégagement sous le siège pour plus de 20 appareils.'
    : isTrain
    ? 'Standard 110V AC plug locations, overhead luggage rack clearances, end-of-car heavy baggage racks, and quiet car amenities for rail journeys.'
    : isBus
    ? 'Under-coach cargo bay limits, onboard USB charging, overhead parcel racks, and intercity coach travel policies.'
    : isCruise
    ? 'Stateroom electrical outlet count, surge protector confiscation warnings, under-bed suitcase clearances, and sea day connectivity.'
    : isCar
    ? 'Trunk packing layout, 12V auxiliary sockets, inverter capacity, USB-C fast charging, and road trip safety gear stowage.'
    : 'Overhead bin sizing, valet gate-check risk notices, in-seat plug specs, and under-seat clearances for 20+ commercial aircraft.';

  // Neutral loading state while auth or tier is resolving (prevents cold-load Silver+ lock flash)
  if (isAuthResolving) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-6" aria-busy="true">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-amber-500" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {modeTitle}
              </h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {modeSubtitle}
            </p>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-4 animate-pulse">
          <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-8 w-80 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-full max-w-2xl rounded bg-slate-100 dark:bg-slate-800/70" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {pick('Checking account access…', 'Vérification de l’accès de votre compte…', '正在核验账户权限…')}
          </p>
        </div>
      </div>
    );
  }

  // If user is not Pro, lock down the screen
  if (!isPro) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-6">
        {/* Screen Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-amber-500" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {modeTitle}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                <Crown className="w-2.5 h-2.5 fill-white" /> {pick('Silver+ Feature', 'Fonction Silver+', 'Silver+ 功能')}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {modeSubtitle}
            </p>
          </div>
        </div>

        {/* Lock Screen Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950 border-2 border-amber-400/50 p-6 sm:p-8 text-white shadow-xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-black uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5 fill-amber-400" />
              <span>{pick('Silver+ Exclusive', 'Exclusivité Silver+', 'Silver+ 会员专属')}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {pick(`${modeTitle} is Locked`, `${modeTitle} — Verrouillé`, `${modeTitle}（未解锁）`)}
            </h2>

            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              {isZh
                ? isFlight
                  ? '再也不用担心在登机口被临时要求托运随身箱、尺寸超标或在万米高空电子设备耗尽电量。升级至 Silver（CA$1.99/月）、Gold 或 Platinum，立即查看全部客机电源插座与头顶行李架尺寸规格。'
                  : isTrain
                  ? '解锁 Amtrak、VIA Rail、欧洲之星等铁路车厢座位示意图、120V 电源插座位置、上方开放行李架尺寸及车厢端头行李架规范。'
                  : isBus
                  ? '解锁长途客车底舱行李限额、座椅双 USB/交流电源接口及上方小件置物架尺寸数据。'
                  : isCruise
                  ? '解锁邮轮客舱电源插座数量、防浪涌插线板严格安检暂扣规定及床底行李箱高度空间指引。'
                  : '解锁汽车 12V 辅助供电极限、后备箱装箱重心规划及行车安全装备清单。'
                : isFr
                ? isFlight
                  ? 'Évitez les mises en soute forcées à la porte d’embarquement, les bagages hors format et les appareils à plat à 35 000 pieds. Passez à Silver (1,99 $ CA/mois), Gold ou Platinum pour accéder aux fiches techniques complètes.'
                  : isTrain
                  ? 'Débloquez les schémas de voitures ferroviaires, l’emplacement des prises 120 V CA, la capacité des tablettes supérieures et les casiers de bout de voiture pour VIA Rail, Amtrak, Eurostar et les trains régionaux.'
                  : isBus
                  ? 'Débloquez les directives de soute sous l’autocar, la disponibilité des ports USB et CA et les dimensions des tablettes supérieures.'
                  : isCruise
                  ? 'Débloquez le détail des prises électriques en cabine, les règles strictes sur les multiprises parasurtenseurs et les dégagements sous le lit.'
                  : 'Débloquez les limites des prises auxiliaires 12 V, l’organisation du coffre et les listes d’équipement de sécurité routière.'
                : isFlight
                ? 'Never get caught off-guard by forced valet gate checks, oversized bags, or dead devices at 35,000 feet. Upgrade to Silver (CA$1.99/mo), Gold, or Platinum to unlock full aircraft power outlet and bin clearance specifications.'
                : isTrain
                ? 'Unlock detailed rail seating schematics, 120V AC outlet locations, open overhead rack capacities, and end-of-car luggage tower specs for Amtrak, VIA Rail, Eurostar, and regional rail lines.'
                : isBus
                ? 'Unlock coach luggage hold guidelines, dual USB & AC charging availability, and overhead parcel shelf dimensions.'
                : isCruise
                ? 'Unlock stateroom electrical outlet counts, critical surge protector confiscation rules, and under-bed suitcase clearances.'
                : 'Unlock 12V auxiliary power thresholds, vehicle trunk packing geometry, and roadside safety equipment checklists.'}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => openPaywall(
                  pick(
                    `Upgrade to Silver, Gold, or Platinum to unlock full ${modeTitle}.`,
                    `Passez au forfait Silver, Gold ou Platinum pour débloquer : ${modeTitle}.`,
                    `升级至 Silver、Gold 或 Platinum 方案即可解锁完整“${modeTitle}”。`
                  )
                )}
                className="h-11 px-6 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-purple-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 cursor-pointer active:scale-95 transition-all"
              >
                <Crown className="w-4 h-4 fill-purple-950" />
                <span>
                  {pick(
                    `Upgrade to Silver+ to Unlock ${isFlight ? 'Cabin' : isTrain ? 'Rail' : isBus ? 'Coach' : isCruise ? 'Ship' : 'Cargo'} Intel`,
                    `Passer à Silver+ pour débloquer les infos ${isFlight ? 'cabine' : isTrain ? 'ferroviaires' : isBus ? 'autocar' : isCruise ? 'navire' : 'coffre'}`,
                    `升级 Silver+ 解锁${isFlight ? '客舱' : isTrain ? '铁路车厢' : isBus ? '客车' : isCruise ? '邮轮客舱' : '车载后备箱'}详情`
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Train Mode View
  if (isTrain) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Train className="w-4 h-4" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {pick('Train Coach & In-Seat Power Intel', 'Infos voiture ferroviaire et prises à bord', '火车车厢与座位电源指引')}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs">
                <Crown className="w-2.5 h-2.5 fill-white inline mr-1" /> Silver+
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {pick(
                'Standard 110V AC plug locations, overhead luggage rack clearances, and end-of-car heavy baggage racks.',
                'Emplacement des prises 110 V CA, dégagement des porte-bagages supérieurs et casiers pour gros bagages.',
                '110V 交流电源插座位置、上方开放式行李架尺寸及车厢端头大件行李架配置。'
              )}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>{pick('In-Seat AC Outlets', 'Prises CA au siège', '座位交流电源插座')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('120V Standard Grounded', '120 V standard avec mise à la terre', '120V 标准三孔接地插座')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Available at window seats and paired coach seats on Amtrak, VIA Rail, and modern regional trains.',
                  'Offertes aux sièges côté fenêtre et sièges doubles sur VIA Rail, Amtrak et les trains régionaux modernes.',
                  'Amtrak、VIA Rail 及现代化区域列车的靠窗与双人座通常均配备。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Luggage className="w-4 h-4" />
                <span>{pick('Overhead Open Racks', 'Porte-bagages ouverts', '头顶开放式行李架')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('Fits 28" Suitcases', 'Accueille les valises de 28 po', '可放置 28 英寸行李箱')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Continuous open shelving runs above seats. Unlike airplane bins, they easily accommodate large rolling bags wheels-first.',
                  'Tablettes ouvertes continues au-dessus des sièges. Contrairement aux avions, les grandes valises à roulettes y entrent facilement.',
                  '座位上方设有贯通开放式行李架，不同于飞机行李舱，大号万向轮箱也能稳妥放入。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Layers className="w-4 h-4" />
                <span>{pick('End-of-Car Towers', 'Casiers en bout de voiture', '车厢端头大件行李架')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('Heavy Luggage Shelves', 'Étagères à bagages lourds', '重型行李多层置物架')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Multi-tier luggage towers near the vestibule doors accommodate bags up to 50 lbs (23 kg) at zero surcharge.',
                  'Les tours de rangement près des portes du vestibule accueillent des bagages jusqu’à 50 lb (23 kg) sans supplément.',
                  '车门连接处的多层大件行李架可免费放置高达 23 kg (50 lb) 的大型行李箱。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Wifi className="w-4 h-4" />
                <span>{pick('Onboard Wi-Fi & Cafe', 'Wi-Fi et voiture-café', '车载 Wi-Fi 与餐吧车厢')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('Complimentary Basic', 'Accès de base gratuit', '免费基础网络')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Cellular train Wi-Fi for email/browsing. Café lounge cars feature spacious booth seating with dedicated power sockets.',
                  'Wi-Fi cellulaire pour courriels et navigation. Les voitures-cafés offrent des banquettes avec prises dédiées.',
                  '车载移动网络满足日常邮件和网页浏览；餐吧休闲车厢通常配有宽敞卡座及专用电源。'
                )}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{pick('Rail Travel Pro Tips', 'Conseils d’initié pour les voyages en train', '铁路出行实用贴士')}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200 list-disc list-inside">
              {isZh ? (
                <>
                  <li>贵重物品、笔记本电脑及处方药品请务必随身放在座位边的背包中，切勿留置在车厢连接处大件行李架上。</li>
                  <li>铁路无航空 TSA/CATSA 液体容量限制 — 可自由携带正装大瓶洗漱用品、水壶与自备零食上车。</li>
                  <li>乘坐 Amtrak 东北区域线或 Acela 特快时，可留意安静车厢（Quiet Car），车厢内禁止接打电话及外放声音。</li>
                </>
              ) : isFr ? (
                <>
                  <li>Gardez toujours vos objets de valeur, votre ordinateur portable et vos médicaments d’ordonnance avec vous au siège, et non dans le casier d’entrée.</li>
                  <li>Aucune limite de liquides type TSA/ACSTA à bord des trains — vous pouvez apporter produits grand format, gourdes et collations.</li>
                  <li>Sur Amtrak Northeast Regional ou Acela, repérez la Quiet Car (voiture tranquille) où les appels et l’audio sans écouteurs sont interdits.</li>
                </>
              ) : (
                <>
                  <li>Always keep high-value items, laptops, and prescribed medicines in your personal item at your seat, not in the car entrance luggage tower.</li>
                  <li>Trains have zero TSA liquid limitations—feel free to bring full-sized toiletries, water bottles, and outside snacks onboard.</li>
                  <li>If traveling on Amtrak Northeast Regional or Acela, check out the Quiet Car where phone conversations and audio playback are prohibited.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Bus Mode View
  if (isBus) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Bus className="w-4 h-4" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {pick('Bus Seating & Amenities Intel', 'Infos sièges et commodités en autocar', '长途巴士座椅与行李空间指引')}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs">
                <Crown className="w-2.5 h-2.5 fill-white inline mr-1" /> Silver+
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {pick(
                'Under-coach cargo hold limits, onboard USB/AC charging, and overhead parcel rack sizing.',
                'Limites de soute sous l’autocar, recharge USB/CA à bord et format des tablettes supérieures.',
                '车底行李舱限额、车上 USB/交流电源及头顶小件行李架尺寸说明。'
              )}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>{pick('Onboard USB & Outlets', 'Prises et ports USB à bord', '车上 USB 与电源插座')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('Dual USB & 110V AC', 'Double USB et 110 V CA', '双 USB 与 110V 交流电')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Modern FlixBus, Greyhound, and Megabus motorcoaches feature power outlets beneath or between seats.',
                  'Les autocars modernes FlixBus, Greyhound et Megabus disposent de prises sous ou entre les sièges.',
                  '新款 FlixBus、Greyhound 及 Megabus 客车均在座椅下方或两座之间配备充电插座。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Luggage className="w-4 h-4" />
                <span>{pick('Under-Coach Luggage Hold', 'Soute sous l’autocar', '车底大件行李舱')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('1 Checked Bag (Up to 50 lbs)', '1 bagage en soute (jusqu’à 50 lb)', '1 件车底托运（最高 23 kg / 50 lb）')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Driver loads large luggage into the under-carriage cargo compartments. Baggage tags are provided upon boarding.',
                  'Le chauffeur range les grosses valises dans la soute inférieure. Des étiquettes sont remises à l’embarquement.',
                  '大型行李由司机协助装入车底行李舱，登车时通常会发放行李牌或凭证。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Maximize2 className="w-4 h-4" />
                <span>{pick('Overhead Parcel Rack', 'Tablette supérieure', '头顶随身置物架')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('Small Backpacks & Coats', 'Petits sacs à dos et manteaux', '仅限小型背包与外套')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Overhead parcel shelves are narrow (approx. 9" depth); rollaboards will not fit and must go under the coach.',
                  'Les tablettes supérieures sont étroites (env. 9 po de profondeur) ; les valises à roulettes doivent aller en soute.',
                  '客车上方行李架较窄（约 23 cm 深），拉杆箱无法放入，须交由车底行李舱托运。'
                )}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{pick('Intercity Bus Travel Advice', 'Conseils pratiques pour les trajets en autocar', '城际巴士乘车贴士')}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200 list-disc list-inside">
              {isZh ? (
                <>
                  <li>电子设备、充电线、零食和常用药品请随身放在座位下方的小背包内。</li>
                  <li>建议提前 20–30 分钟抵达车站，以便完成大件行李装载并挑选心仪座位。</li>
                  <li>无机场液体限制：可直接随身携带瓶装水、咖啡及外带餐食，无需过航空液体安检。</li>
                </>
              ) : isFr ? (
                <>
                  <li>Gardez vos appareils électroniques, câbles, collations et médicaments dans un petit sac sous votre siège.</li>
                  <li>Arrivez 20 à 30 minutes avant l’heure de départ prévue pour faciliter le chargement des bagages et choisir votre place.</li>
                  <li>Aucune restriction sur les liquides : apportez bouteilles d’eau, café et repas sans contrôle de sûreté aéroportuaire.</li>
                </>
              ) : (
                <>
                  <li>Keep all electronics, charging cords, snacks, and medication in a compact daypack under your seat.</li>
                  <li>Arrive 20-30 minutes prior to scheduled departure time to secure preferred seating and baggage loading.</li>
                  <li>Zero liquid restrictions: bring bottled water, coffee, and meals onboard without airport-style security.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Cruise Mode View
  if (isCruise) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Ship className="w-4 h-4" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {pick('Stateroom & Ship Electrical Intel', 'Infos cabine et électricité à bord du navire', '邮轮舱房与供电规格信息')}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs">
                <Crown className="w-2.5 h-2.5 fill-white inline mr-1" /> Silver+
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {pick(
                'Stateroom outlet count, surge protector confiscation warnings, and under-bed suitcase clearances.',
                'Nombre de prises en cabine, avis de confiscation des multiprises parasurtenseurs et dégagement sous le lit.',
                '舱房插座数量、防雷浪涌插线板查扣提醒及床下行李箱收纳空间。'
              )}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>{pick('Stateroom Electrical Plugs', 'Prises électriques en cabine', '舱房电源插座')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('1-2 US (110V) & 1 EU (220V)', '1-2 nord-américaines (110 V) et 1 EU (220 V)', '1-2 个美标（110V）及 1 个欧标（220V）')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Located at the vanity desk. Modern ships (e.g., Royal Caribbean, Celebrity, NCL) also provide bedside USB ports.',
                  'Situées à la coiffeuse. Les navires récents (Royal Caribbean, Celebrity, NCL) ajoutent des ports USB près du lit.',
                  '通常位于梳妆台处。较新邮轮（如皇家加勒比、名人邮轮、挪威邮轮）通常还配有床头 USB 接口。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Maximize2 className="w-4 h-4" />
                <span>{pick('Under-Bed Luggage Clearance', 'Dégagement sous le lit', '床底行李高度')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('12" to 14" Bed Frame Height', 'Hauteur de cadre de 12 à 14 po', '床架高度约 30–36 cm（12"–14"）')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Empty hard-shell suitcases slide flat under the stateroom bed frame to keep the cabin clutter-free during the voyage.',
                  'Les valises rigides vides glissent à plat sous le cadre du lit pour libérer l’espace dans la cabine.',
                  '空置的硬壳行李箱可平推放进床架下方，让航程期间舱房更宽敞整洁。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Luggage className="w-4 h-4" />
                <span>{pick('Luggage Delivery Protocol', 'Protocole de livraison des bagages', '港口行李递送流程')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('Porter Drop-off at Terminal', 'Remise aux porteurs au terminal', '码头行李员统一收运')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Checked suitcases are handed to terminal porters with cabin tags and delivered directly outside your stateroom door by evening.',
                  'Les valises enregistrées étiquetées sont confiées aux porteurs et livrées devant votre cabine en fin de journée.',
                  '挂好舱房行李牌的托运箱交给码头行李员后，通常会在当天傍晚前送达您的舱房门口。'
                )}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 space-y-2">
            <h4 className="text-xs font-bold text-rose-900 dark:text-rose-300 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <span>{pick('Critical Maritime Safety Rule: Surge Protectors Confiscated!', 'Règle critique de sécurité maritime : multiprises parasurtenseurs confisquées !', '重要海事安全规定：带防雷浪涌保护的插线板会被没收！')}</span>
            </h4>
            <p className="text-xs text-rose-950 dark:text-rose-200 leading-relaxed">
              {isZh ? (
                <>
                  普通家用带浪涌保护（Surge Protector）的插线板因与船舶无接地电网存在安全冲突，在港口安检时<strong>会被船方安保严格禁带并暂扣没收</strong>。请改带<strong>无浪涌保护的多孔转换插头</strong>或纯 USB 充电器。
                </>
              ) : isFr ? (
                <>
                  Les barres d’alimentation domestiques avec parasurtenseur sont <strong>strictement interdites et confisquées par la sécurité du navire</strong> au contrôle portuaire en raison du réseau électrique marin sans mise à la terre. Apportez plutôt des <strong>adaptateurs multiprises sans parasurtenseur</strong> ou des concentrateurs USB.
                </>
              ) : (
                <>
                  Standard household power strips with surge suppressors are <strong>strictly banned and confiscated by ship security</strong> during terminal screening due to shipboard ungrounded delta electrical systems. Bring <strong>non-surge multi-plug adapters</strong> or USB charging hubs instead.
                </>
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 space-y-2">
            <h4 className="text-xs font-bold text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span>{pick('Embarkation Day Luggage Essentials', 'Essentiels en bagage de cabine le jour de l’embarquement', '登船日随身行李必备')}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-purple-950 dark:text-purple-200 list-disc list-inside">
              {isZh ? (
                <>
                  <li>护照、船票登船凭证、信用卡及常用药品请务必放在随身包内。</li>
                  <li>泳衣、防晒霜和首晚晚餐换洗衣物建议随身携带，因为托运箱常在开航数小时后才送抵房门。</li>
                  <li>多数邮轮公司允许每位成人旅客随身携带 1 瓶未开封的 750 mL 葡萄酒或香槟登船。</li>
                </>
              ) : isFr ? (
                <>
                  <li>Gardez toujours passeport, billet d’embarquement, cartes de crédit et médicaments essentiels dans votre sac de jour.</li>
                  <li>Placez maillot de bain, crème solaire et tenue du soir dans votre bagage de cabine, car les valises enregistrées arrivent parfois tard après l’appareillage.</li>
                  <li>La plupart des compagnies autorisent 1 bouteille non ouverte de 750 mL de vin ou de champagne par adulte en cabine.</li>
                </>
              ) : (
                <>
                  <li>Always carry your passport, cruise embarkation ticket, credit cards, and essential medications in your personal day bag.</li>
                  <li>Pack swimsuits, sunscreen, and evening dinner clothes in your carry-on because checked bags may arrive hours after ship departure.</li>
                  <li>Most cruise lines permit guests to bring 1 unopened 750ml bottle of wine or champagne per adult in carry-on baggage.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Car / Road Trip Mode View
  if (isCar) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Car className="w-4 h-4" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {pick('Vehicle Cargo & 12V Power Intel', 'Infos coffre du véhicule et alimentation 12 V', '车辆后备箱空间与 12V 车载供电')}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs">
                <Crown className="w-2.5 h-2.5 fill-white inline mr-1" /> Silver+
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {pick(
                'Trunk packing layout, 12V auxiliary sockets, inverter capacity, and road trip safety gear stowage.',
                'Agencement du coffre, prises auxiliaires 12 V, capacité d’onduleur et équipement de sécurité routière.',
                '后备箱装载重心、12V 点烟器供电功率与公路出行随车应急装备放置建议。'
              )}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>{pick('12V Sockets & USB-PD', 'Prises 12 V et USB-PD', '12V 接口与 USB-PD 快充')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('120W-180W Auxiliary Ports', 'Ports auxiliaires 120 W – 180 W', '120W–180W 车载辅助供电口')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Front console and trunk 12V cigarette sockets handle high-wattage USB-C PD car chargers or 150W pure sine wave laptop inverters.',
                  'Les prises 12 V de console et de coffre alimentent des chargeurs auto USB-C PD haute puissance ou des onduleurs d’ordinateur portable 150 W.',
                  '前排中控与后备箱 12V 点烟器接口可连接高功率 USB-C PD 车充或 150W 笔记本逆变器。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <Luggage className="w-4 h-4" />
                <span>{pick('Trunk Center of Gravity', 'Centre de gravité du coffre', '后备箱配重重心')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('Low & Forward Loading', 'Chargement bas et vers l’avant', '重物低放、靠前紧贴座椅')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Position the heaviest hard-shell suitcases flat on the trunk floor pressed firmly against the rear seat back to maintain handling stability.',
                  'Placez les valises rigides les plus lourdes à plat sur le plancher du coffre contre le dossier arrière pour préserver la tenue de route.',
                  '将最重的硬壳箱平放在后备箱底板并紧贴后排椅背，有助于保持高速行驶与刹车时的操控稳定性。'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>{pick('Glovebox & Emergency Kit', 'Boîte à gants et trousse d’urgence', '手套箱与应急工具')}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{pick('Instant Accessibility', 'Accès immédiat', '随时顺手可取')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  'Keep registration, insurance cards, tire gauge, sunglasses, and the first aid kit accessible without unpacking trunk cargo.',
                  'Conservez certificat d’immatriculation, preuve d’assurance, manomètre, lunettes et trousse de premiers soins accessibles sans vider le coffre.',
                  '行车证件、保单、胎压计、墨镜和急救包应放在手套箱或易取位置，避免需要时翻箱倒柜。'
                )}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{pick('Road Trip Optimization Tips', 'Conseils d’optimisation pour la route', '自驾装载优化建议')}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200 list-disc list-inside">
              {isZh ? (
                <>
                  <li>保温冰袋和零食篮建议放在后排脚垫处，高速行驶途中乘客随时可取。</li>
                  <li>车载充气泵、搭电线和反光警示牌放在后备箱外侧边缘，装满行李时仍能第一时间拿到。</li>
                  <li>自驾无件数/超重费——可多用软质旅行袋挤压填满车厢边角缝隙，提升装载率。</li>
                </>
              ) : isFr ? (
                <>
                  <li>Gardez une glacière isotherme et un panier de collations au plancher arrière pour un accès facile sur l’autoroute.</li>
                  <li>Rangez gonfleur de pneus, câbles de démarrage et fusées éclairantes en bordure du coffre afin qu’ils restent accessibles même coffre plein.</li>
                  <li>Aucun supplément de poids — optimisez le coffre avec des sacs polochons souples qui épousent les recoins du véhicule.</li>
                </>
              ) : (
                <>
                  <li>Keep an insulated cooler and snack basket on the rear floorboard for easy passenger access during highway cruising.</li>
                  <li>Stow emergency tire inflator, jumper cables, and roadside flares on the trunk perimeter so they remain accessible when luggage is fully packed.</li>
                  <li>Zero baggage weight surcharges—maximize trunk space with soft-sided duffel bags that compress to fit vehicle contour spaces.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Flight Mode View (Default with Aircraft Database)
  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-5">
      {/* Screen Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-100 dark:border-purple-950/60">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {pick('Aircraft & Cabin Power Intel', 'Infos cabine, coffres et prises d’avion', '机型行李架与座椅电源信息')}
            </h1>
            <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs">
              <Crown className="w-2.5 h-2.5 fill-white inline mr-1" /> Silver+
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {pick(
              'Overhead bin sizing, gate-check risk notices, in-seat plug specs, and under-seat clearances for your aircraft.',
              'Dimensions des coffres supérieurs, avis de mise en soute à la porte, prises au siège et dégagement sous le siège pour votre appareil.',
              '查看所乘机型的头顶行李架尺寸、登机口强制托运风险提示、座椅电源插口及前排座椅下方空间。'
            )}
          </p>
        </div>

        {/* Saved feedback */}
        {savedConfirmation && (
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>{pick(`Saved to ${trip.name}!`, `Enregistré dans ${trip.name} !`, `已保存至「${trip.name}」！`)}</span>
          </span>
        )}
      </div>

      {/* Aircraft Selector Cards */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
          {pick('Select or Search Aircraft Model', 'Sélectionner ou rechercher un modèle d’avion', '选择或搜索机型')}
        </label>
        
        {/* Search Input */}
        <form onSubmit={handleCustomSearch} className="relative">
          <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={pick(
              'Search by model or code (e.g. 737 MAX, A321neo, E175, CRJ-900, 787)...',
              'Rechercher par modèle ou code (ex. : 737 MAX, A321neo, E175, CRJ-900, 787)...',
              '按机型或代码搜索（如 737 MAX、A321neo、E175、CRJ-900、787）...'
            )}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-24 text-xs rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-hidden focus:border-purple-500 transition-colors"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 px-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
          >
            {pick('Find', 'Trouver', '查找')}
          </button>
        </form>

        {/* Quick Popular Aircraft Carousel */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {AIRCRAFT_DATABASE.map((ac) => {
            const isSelected = selectedAircraft.id === ac.id;
            return (
              <button
                key={ac.id}
                type="button"
                onClick={() => handleSelectAircraft(ac)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-2 cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-purple-600 border-purple-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-purple-100 dark:border-purple-950/60 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40'
                }`}
              >
                <Plane className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-purple-500'}`} />
                <span>{ac.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}>
                  {ac.manufacturer}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Aircraft Intel Overview */}
      <div className="rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-purple-50 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                {displayAircraft.manufacturer} · {getAircraftCategoryFr(displayAircraft.category, lang)}
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
              {displayAircraft.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {pick('Common model codes:', 'Codes de modèles courants :', '常见机型代号：')}{' '}
              <strong className="text-slate-700 dark:text-slate-300">{displayAircraft.aliases.slice(0, 5).join(', ')}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center">
            {getRiskBadge(displayAircraft.overheadBins.gateCheckRisk)}
          </div>
        </div>

        {/* Section 0: Typical Seat Dimensions & Cabin Configuration */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-purple-600" />
              <span>{pick('Typical Seat Dimensions by Cabin Class', 'Dimensions typiques des sièges par cabine', '各舱位典型座椅尺寸')}</span>
            </h3>
            <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-lg border border-amber-200 dark:border-amber-800/60">
              {isZh ? CABIN_SEAT_DISCLAIMER.zh : isFr ? CABIN_SEAT_DISCLAIMER.fr : CABIN_SEAT_DISCLAIMER.en}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1">
              <span className="font-bold text-slate-900 dark:text-white block">{pick('Economy', 'Économie', '经济舱')}</span>
              <p className="text-slate-600 dark:text-slate-300">{pick('Pitch:', 'Espacement :', '前后间距：')} <strong>{displayAircraft.seatSpecs.economyPitch}</strong></p>
              <p className="text-slate-600 dark:text-slate-300">{pick('Width:', 'Largeur :', '座椅宽度：')} <strong>{displayAircraft.seatSpecs.economyWidth}</strong></p>
            </div>
            {displayAircraft.seatSpecs.premiumEconomyPitch && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1">
                <span className="font-bold text-slate-900 dark:text-white block">{pick('Premium Economy', 'Économie Privilège', '超级经济舱')}</span>
                <p className="text-slate-600 dark:text-slate-300">{pick('Pitch:', 'Espacement :', '前后间距：')} <strong>{displayAircraft.seatSpecs.premiumEconomyPitch}</strong></p>
                <p className="text-slate-600 dark:text-slate-300">{pick('Width:', 'Largeur :', '座椅宽度：')} <strong>{displayAircraft.seatSpecs.premiumEconomyWidth}</strong></p>
              </div>
            )}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1">
              <span className="font-bold text-slate-900 dark:text-white block">{pick('Business / First', 'Affaires / Première', '商务舱 / 头等舱')}</span>
              <p className="text-slate-600 dark:text-slate-300">{pick('Pitch / bed:', 'Espacement / lit :', '间距 / 平躺：')} <strong>{displayAircraft.seatSpecs.businessFirstPitch}</strong></p>
              <p className="text-slate-600 dark:text-slate-300">{pick('Width:', 'Largeur :', '座椅宽度：')} <strong>{displayAircraft.seatSpecs.businessFirstWidth}</strong></p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            <strong>{pick('What varies by airline:', 'Ce qui varie selon la compagnie :', '随航司选配差异：')}</strong> {displayAircraft.seatSpecs.variesByAirline}
          </p>
        </div>

        {/* Section 1: In-Seat Power & Plugs Telemetry */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>{pick('In-Seat Electrical Power Specs', 'Spécifications électriques au siège', '座椅电源接口规格')}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Economy Outlets */}
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {pick('Economy Class Power', 'Prises en classe économique', '经济舱供电配置')}
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                {displayAircraft.inSeatPower.economy}
              </p>
            </div>

            {/* USB Charging */}
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {pick('USB Charging Ports', 'Ports de recharge USB', 'USB 充电接口')}
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                {displayAircraft.inSeatPower.usbPorts}
              </p>
            </div>

            {/* Socket Type & Max Wattage */}
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {pick('Socket Compatibility & Wattage', 'Compatibilité des prises et puissance', '插座兼容性与最大功率')}
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                {displayAircraft.inSeatPower.socketCompatibility} ({displayAircraft.inSeatPower.maxWattage})
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Overhead Bin Geometry & Rollaboard Fit */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Luggage className="w-4 h-4 text-purple-600" />
              <span>{pick('Overhead Bin Fit Architecture', 'Configuration des coffres supérieurs', '头顶行李架装载规格')}</span>
            </h3>
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
              {displayAircraft.overheadBins.fitRollaboard === 'YES_WHEELS_FIRST'
                ? pick('Fits 22" Roller Wheels-First', 'Valise 22 po : roulettes en premier', '可轮子朝内放 22 英寸拉杆箱')
                : displayAircraft.overheadBins.fitRollaboard === 'YES_SIDEWAYS'
                ? pick('Fits 22" Roller Sideways', 'Valise 22 po : de côté', '22 英寸拉杆箱需横放')
                : pick('Valet Gate Check Mandatory', 'Mise en soute obligatoire à la porte', '需在登机口办理机坪托运')}
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {displayAircraft.overheadBins.fitDescription}
          </p>

          <div className="bg-slate-50 dark:bg-slate-800/80 rounded-xl p-3 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
            <Info className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {displayAircraft.overheadBins.riskSummary}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {displayAircraft.overheadBins.valetTagGuidance}
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Under-Seat Footwell Clearances */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Maximize2 className="w-4 h-4 text-blue-500" />
            <span>{pick('Under-Seat Storage (Personal Item Sizer & Legroom)', 'Rangement sous le siège (gabarit article personnel et jambes)', '座椅下方储物空间（个人物品包尺寸参考）')}</span>
          </h3>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {pick('Usable under-seat dimensions:', 'Dimensions utiles sous le siège :', '座椅下方可用尺寸：')}{' '}
            <strong className="text-slate-800 dark:text-slate-200">{displayAircraft.underSeatClearance.dimensions}</strong>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
              <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px]">
                {pick('Window Seat', 'Siège fenêtre', '靠窗座位')}
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {displayAircraft.underSeatClearance.windowSeatNote}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
              <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px]">
                {pick('Middle Seat', 'Siège central', '中间座位')}
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {displayAircraft.underSeatClearance.middleSeatNote}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
              <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px]">
                {pick('Aisle Seat', 'Siège couloir', '过道座位')}
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {displayAircraft.underSeatClearance.aisleSeatNote}
              </p>
            </div>
          </div>
        </div>

        {/* Section 4: Frequent Flyer Tips */}
        {displayAircraft.frequentFlyerTips.length > 0 && (
          <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{pick('Frequent Flyer Insider Tips for this Aircraft', 'Astuces de voyageurs fréquents pour cet appareil', '常旅客机型实用贴士')}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200 list-disc list-inside">
              {displayAircraft.frequentFlyerTips.map((tip, idx) => (
                <li key={idx} className="leading-relaxed">
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>{isZh ? CABIN_INTEL_VERIFIED_STAMP.zh : isFr ? CABIN_INTEL_VERIFIED_STAMP.fr : CABIN_INTEL_VERIFIED_STAMP.en}</span>
          <span>{isZh ? CABIN_SEAT_DISCLAIMER.zh : isFr ? CABIN_SEAT_DISCLAIMER.fr : CABIN_SEAT_DISCLAIMER.en}</span>
        </div>
      </div>
    </div>
  );
};
