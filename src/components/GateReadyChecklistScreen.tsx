import React, { useEffect, useState } from 'react';
import { usePacking } from '../context/PackingContext';
import { Trip } from '../types/travel';
import { DefaultSuggestions } from '../data/suggestions';
import { computeBagWeightStatus, computeTripWeightStatus, getCarrierCarryOnPolicy } from '../utils/bagWeightAnalysis';
import { scanItemForLiquids, inferDepartureLiquidRegion } from '../utils/liquidScanner';
import { PrintPackingListModal } from './PrintPackingListModal';
import { airlineLimits } from '../data/allowances';
import { markValueMomentReached } from '../utils/valueMoment';
import { useLanguage } from '../i18n/LanguageContext';
import { getBagTypeLabelFr, getModeLabelFr } from '../i18n/appFr';
import { getBagTypeLabelZh, getModeLabelZh } from '../i18n/appZh';
import { getAirlineFareFamilies } from '../data/airlineFareFamilies';
import { deriveRouteRegionFromTrip, getRouteRegionShortLabel } from '../data/routeRegions';
import { localizeFareFamily } from '../i18n/airlinesFr';
import { getLiquidsPassLabel } from '../constants/uiLabels';
import { 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle,
  Copy, 
  Printer, 
  Check, 
  PlaneTakeoff, 
  Train,
  Car,
  Ship,
  Bus,
  Scale, 
  Briefcase,
  Plus,
  Users,
  User,
  Droplets,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface GateReadyChecklistScreenProps {
  trip: Trip;
}

const DEFAULT_GATE_CHECKLIST_FR: Record<string, string> = {
  'Valid Government Photo ID or Passport ready for all travelers': 'Pièce d’identité officielle avec photo ou passeport valide prêt pour tous les voyageurs',
  'Boarding pass / reservation ticket saved offline': 'Carte d’embarquement / billet de réservation sauvegardé hors ligne',
  'Power banks & spare lithium batteries in Carry-On': 'Batteries externes et piles au lithium de rechange en bagage de cabine',
  'Luggage liquids under 3.4oz (100ml) in 1 quart bag': 'Liquides de cabine ≤ 3,4 oz liq. (100 mL) dans 1 sac refermable de 1 L / 1 pinte',
  'Kids / Family formula and medications declared at security': 'Préparation pour nourrissons et médicaments déclarés séparément au contrôle',
  'Valid Government Photo ID or Rail Ticket ready for all travelers': 'Pièce d’identité officielle avec photo ou billet de train prêt pour chaque voyageur',
  'Train e-ticket / confirmation barcode saved offline': 'Billet électronique / code-barres enregistré hors ligne',
  'Luggage tagged with owner name and destination station': 'Bagages étiquetés avec votre nom et la gare de destination',
  'Valuables & laptop chargers packed in personal bag': 'Objets de valeur et chargeurs d’ordinateur dans le sac personnel',
  'Travel pillow, water bottle, and snacks easily accessible': 'Oreiller de voyage, bouteille d’eau et collations à portée de main',
  'Valid Government Photo ID & Bus Ticket QR code ready': 'Pièce d’identité officielle avec photo et code QR du billet d’autobus prêts',
  'Bus transfer schedule and terminal address saved offline': 'Horaire de correspondance et adresse du terminus sauvegardés hors ligne',
  'Luggage tagged for undercarriage bus cargo hold': 'Bagages étiquetés pour la soute de l’autocar',
  'Medications, headphones, and power bank in personal carry bag': 'Médicaments, écouteurs et batterie externe dans le sac à main en cabine',
  'Reusable water bottle and travel blanket packed': 'Gourde réutilisable et couverture de voyage emballées',
  'Valid Passport, cruise embarkation pass & embarkation docs ready': 'Passeport valide, carte d’embarquement et documents de croisière prêts',
  'Ship luggage tags printed and stapled to checked bags': 'Étiquettes du navire imprimées et agrafées aux bagages enregistrés',
  'Carry-on bag packed with Day 1 swimsuits & change of clothes': 'Sac à main préparé avec maillots et tenue de rechange pour le Jour 1',
  'All prescriptions, jewelry, and travel insurance docs in carry-on': 'Ordonnances, bijoux et assurance voyage dans le sac à main',
  'Port arrival appointment time confirmed offline': 'Heure d’arrivée au port confirmée hors ligne',
  "Valid Driver's License, vehicle registration & auto insurance ready": 'Permis de conduire valide, certificat d’immatriculation et assurance auto prêts',
  'Offline GPS maps downloaded for cellular dead zones': 'Cartes GPS hors ligne téléchargées pour les zones sans réseau',
  'Emergency roadside kit, tire pressure gauge & jumper cables verified': 'Trousse d’urgence routière, manomètre et câbles de démarrage vérifiés',
  'Road trip snacks, hydration cooler & trash bags within reach': 'Collations, glacière et sacs à déchets à portée de main',
  'First-aid kit, flashlight, and sunglasses packed in center console': 'Trousse de premiers soins, lampe de poche et lunettes soleil dans la console'
};

const DEFAULT_GATE_CHECKLIST_ZH: Record<string, string> = {
  'Valid Government Photo ID or Passport ready for all travelers': '所有同行人的有效政府带照证件或护照已备妥',
  'Boarding pass / reservation ticket saved offline': '登机牌 / 预订行程单已离线保存',
  'Power banks & spare lithium batteries in Carry-On': '充电宝及备用锂电池已放入随身行李',
  'Luggage liquids under 3.4oz (100ml) in 1 quart bag': '随身液体容器 ≤ 100 mL（3.4 oz），装入 1 个 1 L 透明密封袋',
  'Kids / Family formula and medications declared at security': '儿童/婴儿配方奶及必需药品已分开放置，安检时主动申报',
  'Valid Government Photo ID or Rail Ticket ready for all travelers': '所有同行人的有效证件或火车票已备妥',
  'Train e-ticket / confirmation barcode saved offline': '电子车票 / 乘车二维码已离线保存',
  'Luggage tagged with owner name and destination station': '行李已挂好写有姓名及目的车站的行李牌',
  'Valuables & laptop chargers packed in personal bag': '贵重物品与笔记本电脑充电器已放入个人随身包',
  'Travel pillow, water bottle, and snacks easily accessible': '旅行枕、水杯及零食已放在顺手易取的位置',
  'Valid Government Photo ID & Bus Ticket QR code ready': '有效带照证件与长途巴士车票二维码已备妥',
  'Bus transfer schedule and terminal address saved offline': '中转班次时间表与客运站地址已离线保存',
  'Luggage tagged for undercarriage bus cargo hold': '需放车底行李舱的行李已贴好行李标签',
  'Medications, headphones, and power bank in personal carry bag': '常用药品、耳机与充电宝已放入随身携带包内',
  'Reusable water bottle and travel blanket packed': '便携水杯与旅行盖毯已打包妥当',
  'Valid Passport, cruise embarkation pass & embarkation docs ready': '有效护照、邮轮登船卡及登船文件已备妥',
  'Ship luggage tags printed and stapled to checked bags': '船方行李条已打印并固定在托运行李上',
  'Carry-on bag packed with Day 1 swimsuits & change of clothes': '随身包内已装入登船首日所需泳衣与换洗衣物',
  'All prescriptions, jewelry, and travel insurance docs in carry-on': '处方药、贵重首饰与旅行保险单已放入随身行李',
  'Port arrival appointment time confirmed offline': '码头报到预约时段已离线确认并保存',
  "Valid Driver's License, vehicle registration & auto insurance ready": '有效驾驶证、车辆行驶证及车险保单已备妥',
  'Offline GPS maps downloaded for cellular dead zones': '无信号路段离线 GPS 地图已提前下载',
  'Emergency roadside kit, tire pressure gauge & jumper cables verified': '随车应急工具包、胎压计与搭电线已检查可用',
  'Road trip snacks, hydration cooler & trash bags within reach': '沿途零食、保温冰袋及垃圾袋已放在车厢易取处',
  'First-aid kit, flashlight, and sunglasses packed in center console': '急救包、手电筒与太阳镜已放入中控扶手箱'
};

function localizeGateCheckText(rawText: string, lang: string): string {
  if (lang === 'zh-Hans') return DEFAULT_GATE_CHECKLIST_ZH[rawText] || rawText;
  if (lang === 'fr-CA') return DEFAULT_GATE_CHECKLIST_FR[rawText] || rawText;
  return rawText;
}

export const GateReadyChecklistScreen: React.FC<GateReadyChecklistScreenProps> = ({ trip }) => {
  const { lang, isFr, isZh, pick } = useLanguage();
  const { weightUnit, toggleGateCheckItem, toggleItemPacked } = usePacking();
  const [copied, setCopied] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [expandedBagIds, setExpandedBagIds] = useState<Record<string, boolean>>(() => 
    Object.fromEntries(trip.bags.map(b => [b.id, true]))
  );

  useEffect(() => {
    markValueMomentReached('READINESS_VIEWED');
  }, []);

  const toggleBagExpanded = (bagId: string) => {
    setExpandedBagIds(prev => ({
      ...prev,
      [bagId]: !prev[bagId]
    }));
  };

  // Packing statistics
  const totalItemsCount = trip.bags.reduce((sum, b) => sum + b.items.length, 0);
  const packedItemsCount = trip.bags.reduce(
    (sum, b) => sum + b.items.filter((i) => i.isPacked).length,
    0
  );
  const packingPct = totalItemsCount > 0 ? Math.round((packedItemsCount / totalItemsCount) * 100) : 0;

  // Gate check items
  const gateChecks = trip.gateChecklist || [];
  const completedGateChecks = gateChecks.filter((g) => g.completed).length;
  const gatePct = gateChecks.length > 0 ? Math.round((completedGateChecks / gateChecks.length) * 100) : 0;

  // Overall readiness score
  const overallReadyPct = Math.round((packingPct * 0.6) + (gatePct * 0.4));
  const isGateReady = overallReadyPct >= 95;

  // Single Source of Truth Trip Weight Status & Carrier Limits
  const tripWeightSummary = computeTripWeightStatus(trip, weightUnit, lang);

  const unitLabel = weightUnit === 'KG' ? 'kg' : isZh ? '磅' : isFr ? 'lb' : 'lbs';
  const displayTotalWeight = tripWeightSummary.displayTotalTripWeight;

  const familyMembers = trip.familyMembers && trip.familyMembers.length > 0
    ? trip.familyMembers
    : [pick('Travelers', 'Voyageurs', '同行人')];

  // Mode awareness
  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');
  const isTrain = trip.travelType === 'TRAIN';
  const isCar = trip.travelType === 'CAR';
  const isCruise = trip.travelType === 'CRUISE';
  const isBus = trip.travelType === 'BUS';

  const WatermarkIcon = isTrain ? Train : isBus ? Bus : isCruise ? Ship : isCar ? Car : PlaneTakeoff;
  const statusHeadline = isZh
    ? isGateReady
      ? isTrain
        ? '已具备乘车出发条件！🚆'
        : isBus
          ? '已具备乘车出发条件！🚌'
          : isCruise
            ? '已具备登船出发条件！🚢'
            : isCar
              ? '已具备自驾出发条件！🚗'
              : '已具备登机准备！✈️'
      : isTrain
        ? '火车出行登车准备中'
        : isBus
          ? '长途巴士乘车准备中'
          : isCruise
            ? '邮轮登船准备中'
            : isCar
              ? '自驾公路出行准备中'
              : '登机安检与出发准备中'
    : isFr
      ? isGateReady
        ? isTrain
          ? 'Vous êtes prêt pour le départ ! 🚆'
          : isBus
            ? 'Vous êtes prêt pour le départ ! 🚌'
            : isCruise
              ? 'Vous êtes prêt pour l’embarquement ! 🚢'
              : isCar
                ? 'Vous êtes prêt pour la route ! 🚗'
                : 'Vous êtes prêt pour l’embarquement ! ✈️'
        : isTrain
          ? 'Préparation au départ en train'
          : isBus
            ? 'Préparation au départ en autocar'
            : isCruise
              ? 'Préparation à l’embarquement en croisière'
              : isCar
                ? 'Préparation au départ en voiture'
                : 'Préparation à l’embarquement'
      : isGateReady
        ? (isTrain ? 'You Are Departure Ready! 🚆' : isBus ? 'You Are Departure Ready! 🚌' : isCruise ? 'You Are Embarkation Ready! 🚢' : isCar ? 'You Are Road Trip Ready! 🚗' : 'You Are Gate Ready! ✈️')
        : (isTrain ? 'Preparing for Train Departure' : isBus ? 'Preparing for Bus Departure' : isCruise ? 'Preparing for Cruise Embarkation' : isCar ? 'Preparing for Road Departure' : 'Preparing for Gate Departure');

  const checkpointsLabel = isZh
    ? (isFlight ? '登机口检查项' : isCruise ? '登船检查项' : '出发检查项')
    : isFr
      ? (isFlight ? 'Points de contrôle' : isCruise ? 'Points d’embarquement' : 'Points de départ')
      : (isFlight ? 'Gate Checkpoints' : isCruise ? 'Embarkation Checkpoints' : 'Departure Checkpoints');
  const verificationSectionTitle = isZh
    ? (isTrain ? '乘车当天核验与进站准备' : isBus ? '乘车当天核验与上车准备' : isCruise ? '邮轮登船与港口安检核验' : isCar ? '自驾行车安全与出发核验' : '出发当天安检与登机口核验')
    : isFr
      ? (isTrain ? 'Vérifications du jour du départ en train' : isBus ? 'Vérifications du jour du départ en autocar' : isCruise ? 'Vérifications d’embarquement et de sûreté portuaire' : isCar ? 'Vérifications de sécurité routière et de départ' : 'Vérifications de sûreté et du jour du départ')
      : (isTrain ? 'Train Day Travel & Boarding Verification' : isBus ? 'Bus Day Travel & Boarding Verification' : isCruise ? 'Embarkation & Port Security Verification' : isCar ? 'Road Trip Safety & Departure Verification' : 'Gate Day Security & Departure Verification');
  const verificationSectionSubtitle = isZh
    ? (isTrain ? '确保顺利进站乘车的铁路出行关键准备' : isBus ? '客运站候车与行李托运的关键检查步骤' : isCruise ? '邮轮港口登船、舱房与海关必备确认项' : isCar ? '行车安全、离线地图与随车应急关键检查' : 'TSA、CATSA、航司与边检要求的核心登机前检查')
    : isFr
      ? (isTrain ? 'Étapes essentielles en gare pour un trajet ferroviaire sans tracas' : isBus ? 'Étapes essentielles au terminus et à l’embarquement' : isCruise ? 'Mesures essentielles au terminal portuaire, en cabine et aux douanes' : isCar ? 'Mesures essentielles de sécurité routière, cartes hors ligne et trousse d’urgence' : 'Mesures essentielles avant l’embarquement exigées par l’ACSTA, la TSA et les transporteurs')
      : (isTrain ? 'Essential station & boarding safeguards for a smooth rail journey' : isBus ? 'Essential terminal & departure safeguards for your bus route' : isCruise ? 'Essential port embarkation, stateroom & customs safeguards' : isCar ? 'Essential vehicle safety, offline maps & emergency prep safeguards' : 'Essential pre-boarding safeguards required by TSA, carriers & border agents');

  const handleCopySummary = () => {
    let summary = isZh
      ? `${isFlight ? '✈️ 登机就绪清单' : '出发就绪清单'} — 行程：${trip.name}\n`
      : isFr
        ? `${isFlight ? '✈️ PRÊT POUR L’EMBARQUEMENT' : 'PRÊT POUR LE DÉPART'} — RÉSUMÉ : ${trip.name}\n`
        : `${isFlight ? '✈️ GATE READY' : 'DEPARTURE READY'} PACKING SUMMARY: ${trip.name}\n`;
    const flightRouteRegion = isFlight
      ? deriveRouteRegionFromTrip(trip.originCity, trip.destinationCity, trip.destinationCountry)
      : undefined;
    const matchedFare =
      isFlight && trip.companyName && trip.fareFamily
        ? getAirlineFareFamilies(trip.companyName, flightRouteRegion).find((f) => f.id === trip.fareFamily)
        : undefined;
    const tierLabel = matchedFare
      ? `${localizeFareFamily(matchedFare, trip.companyName || '', lang).name}${flightRouteRegion ? ` · ${getRouteRegionShortLabel(flightRouteRegion, lang)}` : ''}`
      : trip.seatClassOrCarSize || 'Standard';
    summary += isZh
      ? `承运方：${trip.companyName || getModeLabelZh(trip.travelType)} (${tierLabel})\n`
      : isFr
        ? `Transporteur : ${trip.companyName || trip.travelType} (${tierLabel})\n`
        : `Carrier: ${trip.companyName || trip.travelType} (${tierLabel})\n`;
    summary += `${pick('Travelers:', 'Voyageurs :', '同行人：')} ${familyMembers.join(', ')}\n`;
    summary += `${pick('Total Weight:', 'Poids total :', '预估总重：')} ${displayTotalWeight}\n`;
    summary += isZh
      ? `打包进度：${packedItemsCount}/${totalItemsCount} 件 (${packingPct}%)\n\n`
      : isFr
        ? `Emballés : ${packedItemsCount}/${totalItemsCount} (${packingPct} %)\n\n`
        : `Packed: ${packedItemsCount}/${totalItemsCount} ${totalItemsCount === 1 ? 'item' : 'items'} (${packingPct}%)\n\n`;

    trip.bags.forEach((bag) => {
      const bagWeightStr = computeBagWeightStatus(bag, weightUnit, trip.companyName, trip.travelType, lang).displayTotalWeight;
      const shellStr = isZh
        ? (bag.material === 'FABRIC' ? '软包' : '硬壳箱')
        : isFr
          ? (bag.material === 'FABRIC' ? 'Tissu souple' : 'Coque rigide')
          : (bag.material === 'FABRIC' ? 'Fabric' : 'Hard Shell');
      const typeLabel = isZh
        ? getBagTypeLabelZh(bag.type, trip.travelType)
        : isFr
          ? getBagTypeLabelFr(bag.type, trip.travelType)
          : bag.type;

      summary += isZh
        ? `📦 ${bag.label} (${typeLabel} - ${shellStr}) - 归属：${bag.assignedTo || '家庭成员'} - 预估重量：${bagWeightStr}\n`
        : isFr
          ? `📦 ${bag.label} (${typeLabel} - ${shellStr}) - Propriétaire : ${bag.assignedTo || 'Famille'} - Est. : ${bagWeightStr}\n`
          : `📦 ${bag.label} (${bag.type} - ${shellStr}) - Owner: ${bag.assignedTo || 'Family'} - Est: ${bagWeightStr}\n`;
      bag.items.forEach((item) => {
        const mark = item.isPacked ? '[x]' : '[ ]';
        const forWhom = item.packedFor ? ` [${pick('For:', 'Pour :', '归属：')} ${item.packedFor}]` : '';
        summary += `   ${mark} ${item.name} (x${item.quantity})${forWhom}${item.location ? ` - ${pick('In:', 'Dans :', '位置：')} ${item.location}` : ''}\n`;
      });
      summary += '\n';
    });

    summary += isZh
      ? `✅ ${isFlight ? '登机前' : '出发前'}核验检查项：\n`
      : isFr
        ? `✅ Points de contrôle (${isFlight ? 'embarquement' : 'départ'}) :\n`
        : `✅ ${isFlight ? 'Gate' : 'Departure'} Verification Checkpoints:\n`;
    gateChecks.forEach((gc) => {
      summary += `   ${gc.completed ? '[x]' : '[ ]'} ${localizeGateCheckText(gc.text, lang)}\n`;
    });

    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    setShowPrintModal(true);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6 pb-24">
      {/* Gate Readiness Scorecard (Purple Theme) */}
      <div className="rounded-3xl bg-gradient-to-br from-purple-950 via-purple-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl border border-purple-500/20 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-10 pointer-events-none flex items-center justify-end pr-8">
          <WatermarkIcon className="w-64 h-64 text-white" />
        </div>

        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-purple-300">
                {pick('Departure Readiness Status', 'État de préparation au départ', '出发准备就绪度')}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                {statusHeadline}
              </h2>
              <p className="text-xs sm:text-sm text-purple-200 mt-1 max-w-md">
                {trip.name} · {trip.companyName || (isZh ? getModeLabelZh(trip.travelType) : isFr ? getModeLabelFr(trip.travelType) : trip.travelType)} · {trip.bags.length}{' '}
                {isZh
                  ? '件已追踪行李'
                  : isFr
                    ? (trip.bags.length === 1 ? 'bagage suivi' : 'bagages suivis')
                    : (trip.bags.length === 1 ? 'bag tracked' : 'bags tracked')}
              </p>
              {familyMembers.length > 1 && (
                <div className="flex items-center gap-1.5 text-xs text-purple-300 mt-2">
                  <Users className="w-3.5 h-3.5" />
                  <span>{pick('Travelers:', 'Voyageurs :', '同行人：')} {familyMembers.join(' · ')}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center justify-center w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                <span className="text-2xl font-black text-white tabular-nums">
                  {overallReadyPct}%
                </span>
                <span className="text-[10px] text-purple-300 font-medium">{pick('Ready', 'Prêt', '准备就绪')}</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <p className="text-[11px] text-purple-200 font-medium">{pick('Packed Progress', 'Progression d’emballage', '物品打包进度')}</p>
              <p className="text-base font-bold text-white mt-0.5 tabular-nums">
                {packedItemsCount} / {totalItemsCount}
              </p>
              <p className="text-[10px] text-purple-300 mt-0.5">{isZh ? `已打包 ${packingPct}%` : isFr ? `${packingPct} % emballés` : `${packingPct}% packed`}</p>
            </div>

            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <p className="text-[11px] text-purple-200 font-medium">{pick('Total Luggage Weight', 'Poids total des bagages', '全部行李总重')}</p>
              <p className="text-base font-bold text-white mt-0.5 tabular-nums">
                {displayTotalWeight}
              </p>
              <p className="text-[10px] text-purple-300 mt-0.5">
                {isZh
                  ? `共 ${trip.bags.length} 件行李合计`
                  : isFr
                    ? `${trip.bags.length} ${trip.bags.length === 1 ? 'bagage combiné' : 'bagages combinés'}`
                    : `${trip.bags.length} ${trip.bags.length === 1 ? 'bag' : 'bags'} combined`}
              </p>
            </div>

            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <p className="text-[11px] text-purple-200 font-medium">{checkpointsLabel}</p>
              <p className="text-base font-bold text-white mt-0.5 tabular-nums">
                {completedGateChecks} / {gateChecks.length}
              </p>
              <p className="text-[10px] text-purple-300 mt-0.5">{isZh ? `已核验 ${gatePct}%` : isFr ? `${gatePct} % vérifiés` : `${gatePct}% verified`}</p>
            </div>

            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <p className="text-[11px] text-purple-200 font-medium">
                {isCar
                  ? pick('Vehicle Weight Status', 'Poids du véhicule', '车载行李重量')
                  : pick('Carrier Limit Status', 'Limites du transporteur', '承运限重状态')}
              </p>
              <p className={`text-base font-bold mt-0.5 ${
                tripWeightSummary.hasOverweightBag
                  ? 'text-rose-400'
                  : tripWeightSummary.hasNearLimitBag
                  ? 'text-amber-300'
                  : 'text-emerald-400'
              }`}>
                {tripWeightSummary.hasOverweightBag
                  ? pick(`Overweight (${tripWeightSummary.overweightBags.length})`, `Surpoids (${tripWeightSummary.overweightBags.length})`, `超重 (${tripWeightSummary.overweightBags.length})`)
                  : tripWeightSummary.hasNearLimitBag
                  ? pick(`Near Limit (${tripWeightSummary.nearLimitBags.length})`, `Près de la limite (${tripWeightSummary.nearLimitBags.length})`, `接近限额 (${tripWeightSummary.nearLimitBags.length})`)
                  : pick('Within Limits', 'Dans les limites', '符合限重')}
              </p>
              <p className="text-[10px] text-purple-200 mt-0.5">
                {tripWeightSummary.hasOverweightBag
                  ? (isCar
                      ? pick('Exceeds recommended luggage threshold', 'Dépasse le seuil recommandé pour les bagages', '超出建议车载行李重量')
                      : pick('Exceeds carrier luggage limit', 'Dépasse la limite de bagages du transporteur', '超出承运方行李限重'))
                  : tripWeightSummary.hasNearLimitBag
                  ? pick('Approaching threshold', 'Approche du seuil maximal', '接近限重上限')
                  : pick('No overweight flags', 'Aucun avis de surpoids', '暂无超重提醒')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Gate Day Verification Checklist */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-950/60 p-5 shadow-xs transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-purple-50 dark:border-purple-950/60">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {verificationSectionTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {verificationSectionSubtitle}
            </p>
          </div>
          <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
            {completedGateChecks}/{gateChecks.length} {pick('Done', 'terminés', '已完成')}
          </span>
        </div>

        <div className="divide-y divide-purple-50 dark:divide-slate-800 mt-2">
          {gateChecks.map((gc) => (
            <div
              key={gc.id}
              onClick={() => toggleGateCheckItem(trip.id, gc.id)}
              className="py-3 flex items-start gap-3 cursor-pointer hover:bg-purple-50/50 dark:hover:bg-purple-950/20 px-2 rounded-xl transition-colors"
            >
              <button
                className="mt-0.5 min-w-[24px] min-h-[24px] flex items-center justify-center shrink-0 cursor-pointer"
                aria-label={pick('Toggle gate check', 'Basculer le point de vérification', '切换检查项完成状态')}
              >
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                    gc.completed
                      ? 'bg-purple-600 border-purple-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 hover:border-purple-500 bg-white dark:bg-slate-800'
                  }`}
                >
                  {gc.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </button>

              <div className="min-w-0 flex-1">
                <p
                  className={`text-xs sm:text-sm font-medium transition-colors ${
                    gc.completed
                      ? 'line-through text-slate-400 dark:text-slate-500'
                      : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {localizeGateCheckText(gc.text, lang)}
                </p>
                {gc.required && (
                  <span className="inline-block text-[10px] font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                    {pick('Critical Requirement', 'Exigence critique', '关键必查项')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bag-by-Bag Weight & Traveler Breakdown Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-950/60 p-5 shadow-xs transition-colors">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
          {pick('Baggage Weight & Load Distribution', 'Répartition du poids et de la charge des bagages', '各件行李重量与负荷分布')}
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          {pick('Estimated individual bag weights and traveler attributions', 'Poids estimé par bagage et attribution par voyageur', '各件行李预估重量及所属同行人')}
        </p>

        {tripWeightSummary.combinedCabinStatus && (
          <div className="mb-3 rounded-xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/70 dark:bg-indigo-950/40 px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap text-xs">
            <span className="font-bold text-indigo-900 dark:text-indigo-200">
              {pick(
                `Combined Cabin Pool (${tripWeightSummary.combinedCabinStatus.policy.airlineLabel} — Carry-On + Personal Item)`,
                `Pool cabine combiné (${tripWeightSummary.combinedCabinStatus.policy.airlineLabel} — cabine + article personnel)`,
                `客舱合并限重池（${tripWeightSummary.combinedCabinStatus.policy.airlineLabel} — 随身行李 + 个人物品包）`
              )}
            </span>
            <span className={`font-black tabular-nums ${tripWeightSummary.combinedCabinStatus.isOverweight ? 'text-rose-600 dark:text-rose-400' : 'text-indigo-800 dark:text-indigo-200'}`}>
              {tripWeightSummary.combinedCabinStatus.displayTotalWeight} / {tripWeightSummary.combinedCabinStatus.displayLimit}
            </span>
          </div>
        )}

        <div className="space-y-3">
          {trip.bags.map((bag) => {
            const weightStatus = computeBagWeightStatus(bag, weightUnit, trip.companyName, trip.travelType, lang);
            const displayBagWeight = weightStatus.displayTotalWeight;
            const hasNoWeightLimit = weightStatus.hasNoWeightLimit;
            const displayLimit = weightStatus.displayLimit;
            const pct = weightStatus.pct;
            const isBagOverweight = weightStatus.isOverweight;

            const liquidRegion = inferDepartureLiquidRegion(trip.originCity);
            const nonCompliantCount = isFlight && bag.type !== 'CHECKED'
              ? bag.items.filter((it) => scanItemForLiquids(it.name, bag.type, liquidRegion, lang).status === 'NON_COMPLIANT').length
              : 0;

            return (
              <div
                key={bag.id}
                className="rounded-xl border border-purple-100 dark:border-purple-950/60 bg-purple-50/30 dark:bg-slate-800/40 p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Briefcase className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-xs font-bold text-purple-950 dark:text-purple-200">
                      {bag.label}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      ({isZh ? getBagTypeLabelZh(bag.type, trip.travelType) : isFr ? getBagTypeLabelFr(bag.type, trip.travelType) : bag.type})
                    </span>
                    {bag.assignedTo && (
                      <span className="text-[10px] font-semibold bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full">
                        {pick('Assigned to:', 'Attribué à :', '归属：')} {bag.assignedTo}
                      </span>
                    )}
                    {nonCompliantCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-900">
                        <AlertTriangle className="w-3 h-3" />
                        <span>
                          {isZh
                            ? `${nonCompliantCount} 件液体 >100 mL`
                            : `${nonCompliantCount} ${isFr ? (nonCompliantCount === 1 ? 'liquide' : 'liquides') : (nonCompliantCount === 1 ? 'liquid' : 'liquids')} >100 ml`}
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    {hasNoWeightLimit ? (
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {displayBagWeight}{' '}
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          {isFlight
                            ? pick('(No airline limit)', '(Aucune limite aérienne)', '（航司无重量限制）')
                            : pick('(No weight limit)', '(Aucune limite de poids)', '（无重量限制）')}
                        </span>
                      </span>
                    ) : (
                      <>
                        <span
                          className={`text-xs font-bold tabular-nums ${
                            isBagOverweight ? 'text-rose-500' : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {displayBagWeight}
                        </span>
                        <span className="text-[10px] text-slate-400 ml-1">
                          / {displayLimit}{' '}
                          {weightStatus.isCombinedCabinCap
                            ? pick('combined cabin pool (Carry-On + Personal Item)', 'pool cabine combiné (cabine + personnel)', '客舱合并限重（随身 + 个人物品）')
                            : pick('cap', 'max', '上限')}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="w-full bg-purple-100/70 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isBagOverweight ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-purple-600'
                    }`}
                    style={{ width: `${hasNoWeightLimit ? 25 : Math.min(pct, 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 mt-2 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleBagExpanded(bag.id)}
                    className="text-purple-700 dark:text-purple-300 font-bold text-xs flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    {(() => {
                      const packedCount = bag.items.filter((i) => i.isPacked).length;
                      const totalCount = bag.items.length;
                      return (
                        <span>
                          {isZh
                            ? `此行李已打包 ${packedCount} / ${totalCount} 件`
                            : isFr
                              ? `${packedCount} sur ${totalCount} ${totalCount === 1 ? 'article emballé' : 'articles emballés'} dans ce bagage`
                              : `${packedCount} of ${totalCount} ${totalCount === 1 ? 'item' : 'items'} packed in this bag`}
                        </span>
                      );
                    })()}
                    {expandedBagIds[bag.id] ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <span className="text-[11px] font-bold text-slate-400">
                    {hasNoWeightLimit
                      ? pick('No weight limit', 'Aucune limite de poids', '无重量限制')
                      : pick(`${pct}% of limit`, `${pct} % de la limite`, `已占限额 ${pct}%`)}
                  </span>
                </div>

                {/* Itemized List of Packed Items in this Bag */}
                {expandedBagIds[bag.id] && (
                  <div className="mt-3 pt-3 border-t border-purple-100 dark:border-purple-900/40 space-y-1.5">
                    {bag.items.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-1">
                        {pick('No items added to this bag yet.', 'Aucun article ajouté à ce bagage pour le moment.', '此行李暂未添加任何物品。')}
                      </p>
                    ) : (
                      <div className="space-y-1">
                        {bag.items.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => toggleItemPacked(trip.id, bag.id, item.id)}
                            className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 p-2 rounded-xl text-xs transition-colors cursor-pointer ${
                              item.isPacked 
                                ? 'bg-emerald-50/60 dark:bg-emerald-950/20 text-slate-700 dark:text-slate-300' 
                                : 'bg-white/80 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 hover:bg-purple-50/80 dark:hover:bg-purple-950/30'
                            }`}
                          >
                            <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1 basis-[200px]">
                              <div className={`mt-0.5 sm:mt-0 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                                item.isPacked 
                                  ? 'bg-emerald-600 border-emerald-600 text-white' 
                                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                              }`}>
                                {item.isPacked && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                <span className={`font-semibold break-words leading-snug ${item.isPacked ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                                  {item.name}
                                </span>
                                {item.quantity > 1 && (
                                  <span className="text-[10px] font-black text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-950 px-1.5 py-0.2 rounded">
                                    x{item.quantity}
                                  </span>
                                )}
                                {isFlight && (() => {
                                  const lq = scanItemForLiquids(item.name, bag.type, liquidRegion, lang);
                                  if (!lq.isLiquid) return null;
                                  if (lq.status === 'NON_COMPLIANT') {
                                    return (
                                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-900 inline-flex items-center gap-1 max-w-full leading-tight" title={lq.alertMessage}>
                                        <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                                        <span>{lq.badgeLabel || pick('Exceeds 100 mL — checked bags only', 'Dépasse 100 ml — bagages enregistrés seulement', '超过 100 mL — 仅限托运')}</span>
                                      </span>
                                    );
                                  }
                                  if (lq.status === 'COMPLIANT') {
                                    return (
                                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                        <Check className="w-2.5 h-2.5 stroke-[3] shrink-0" />
                                        <span>{lq.badgeLabel || getLiquidsPassLabel(lang)}</span>
                                      </span>
                                    );
                                  }
                                  if (lq.status === 'CHECKED_PERMITTED') {
                                    return (
                                      <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                        <Droplets className="w-2.5 h-2.5 shrink-0" />
                                        <span>{pick('Checked Liquid', 'Liquide enregistré', '可托运液体')}</span>
                                      </span>
                                    );
                                  }
                                  return (
                                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 inline-flex items-center gap-0.5 max-w-full leading-tight">
                                      <Droplets className="w-2.5 h-2.5 shrink-0" />
                                      <span>{lq.badgeLabel || pick('≤100 mL / 3.4 fl oz', '≤ 100 ml / 3,4 oz liq.', '≤100 mL / 3.4 fl oz')}</span>
                                    </span>
                                  );
                                })()}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 text-[11px]">
                              {item.location && (
                                <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-md bg-purple-100/70 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-medium text-[10px]">
                                  {item.location}
                                </span>
                              )}
                              {item.packedFor && item.packedFor !== bag.assignedTo && (
                                <span className="text-[10px] font-bold text-slate-500">
                                  {pick('For:', 'Pour :', '归属：')} {item.packedFor}
                                </span>
                              )}
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                item.isPacked 
                                  ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300' 
                                  : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                              }`}>
                                {item.isPacked ? pick('Packed', 'Emballé', '已打包') : pick('To Pack', 'À emballer', '待打包')}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Share / Export Packing Summary */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-950/60 p-5 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white">
            {pick('Share or Export Packing Manifest', 'Partager ou exporter le manifeste de bagages', '分享或导出行李打包清单')}
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {pick(
              'Print a complete hardcopy or save PDF with every bag, itemized packing list, and weight allowances.',
              'Imprimez une copie papier complète ou enregistrez un PDF avec chaque bagage, la liste détaillée et les franchises de poids.',
              '打印完整纸质清单或保存 PDF，内含每件行李、物品明细与重量额度说明。'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopySummary}
            className="flex-1 sm:flex-initial h-9 px-4 rounded-xl border border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-950 text-purple-900 dark:text-purple-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">{pick('Copied!', 'Copié !', '已复制！')}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{pick('Copy Summary', 'Copier le résumé', '复制汇总')}</span>
              </>
            )}
          </button>

          <button
            onClick={handlePrint}
            className="flex-1 sm:flex-initial h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm shadow-purple-600/20"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{pick('Print Manifest', 'Imprimer le manifeste', '打印清单')}</span>
          </button>
        </div>
      </div>

      {/* Full Print Packing List & Baggage Manifest Modal */}
      <PrintPackingListModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        trip={trip}
      />
    </div>
  );
};
