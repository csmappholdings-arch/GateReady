import React, { useState, useMemo } from 'react';
import { Trip } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
import { OutfitPlannerSection } from './OutfitPlannerSection';
import { 
  CloudSun, 
  CloudRain, 
  Sun, 
  Snowflake, 
  Wind, 
  Thermometer, 
  Umbrella, 
  Check, 
  Plus, 
  Sparkles, 
  MapPin, 
  CreditCard,
  Banknote,
  DollarSign,
  AlertTriangle,
  Info,
  ShieldCheck,
  CheckCircle2,
  Crown,
  Lock,
  ArrowRight,
  PlaneTakeoff,
  Smartphone,
  Wallet,
  PhoneCall,
  HeartPulse,
  Clock,
  Coffee,
  Moon,
  ShieldAlert,
  Copy,
  Receipt,
  Scale
} from 'lucide-react';
import { AirportCitySearchInput } from './AirportCitySearchInput';
import { getDestinationSafetyIntel } from '../data/emergencyNumbers';
import {
  findCashOrCardByDestination,
  localizeCashOrCardCountry,
  CASH_OR_CARD_VERIFIED_STAMP,
  CASH_OR_CARD_COUNTRY_COUNT
} from '../data/cashOrCardData';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { useLanguage } from '../i18n/LanguageContext';
import { TRIAL_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { TRIAL_CTA_LABEL_ZH, TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';

interface TripPrepChecklistScreenProps {
  trip: Trip;
}

interface WeatherForecastDay {
  dayName: string;
  date: string;
  condition: 'SUNNY' | 'RAIN' | 'CLOUDY' | 'CHILLY' | 'SNOW' | 'THUNDERSTORM';
  tempHighF: number;
  tempLowF: number;
  rainChance: number;
  uvIndex: number;
  summary: string;
}

interface CashAdviceProfile {
  digitalScore: number; // 0 to 100
  ratingText: string;
  primaryAdvice: string;
  cardAcceptance: string;
  contactlessSupport: string;
  tippingCustom: string;
  atmTips: string;
  cashMandatoryFor: string[];
  recommendedDailyCashUSD: number;
}

interface JetLagAdvice {
  timeDiffHours: number;
  direction: 'EAST' | 'WEST';
  caffeineCutoff: string;
  sunlightWindow: string;
  napRule: string;
  sleepShiftStrategy: string;
}

export const TripPrepChecklistScreen: React.FC<TripPrepChecklistScreenProps> = ({ trip }) => {
  const { updateTripDetails, addItemToBag, selectedBagId, tempUnit, setTempUnit } = usePacking();
  const { isPro, openPaywall } = useSubscription();
  const { lang, isFr, isZh, pick, lPath } = useLanguage();
  const activeTrialCta = isZh ? TRIAL_CTA_LABEL_ZH : isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const activeTrialTerms = isZh ? TRIAL_TERMS_EXACT_ZH : isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;

  const rawCity = trip.destinationCity?.trim();
  const hasRealDestination = Boolean(rawCity && rawCity.length > 1);
  const city = hasRealDestination ? rawCity! : '';

  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');
  const isCar = !isFlight && (trip.travelType === 'CAR' || (Boolean(trip.seatClassOrCarSize) && /car|suv|sedan|truck|van|overland/i.test(trip.seatClassOrCarSize || '')));
  const isTrain = !isFlight && (trip.travelType === 'TRAIN' || (Boolean(trip.seatClassOrCarSize) && /train|rail/i.test(trip.seatClassOrCarSize || '')));
  const isCruise = !isFlight && (trip.travelType === 'CRUISE' || (Boolean(trip.seatClassOrCarSize) && /cruise|stateroom|ship|porthole/i.test(trip.seatClassOrCarSize || '')));
  const isBus = !isFlight && (trip.travelType === 'BUS' || (Boolean(trip.seatClassOrCarSize) && /bus/i.test(trip.seatClassOrCarSize || '')));

  const [destinationInput, setDestinationInput] = useState(trip.destinationCity || '');
  const [isEditingDestination, setIsEditingDestination] = useState(false);
  const [addedItems, setAddedItems] = useState<Set<string>>(new Set());
  const [tripDays, setTripDays] = useState(5);

  // Customs Exemption Declared Value State
  const [purchasesDeclaredUSD, setPurchasesDeclaredUSD] = useState(240);

  // Local state for pre-departure readiness milestones
  const [prepChecks, setPrepChecks] = useState<Record<string, boolean>>({
    passport: true,
    checkin: false,
    wallet_pass: false,
    bank_notify: true,
    emergency_cash: false,
    offline_maps: true,
    chargers_packed: false,
    home_security: false
  });

  const rawSafetyIntel = useMemo(() => {
    return getDestinationSafetyIntel(hasRealDestination ? city : undefined);
  }, [city, hasRealDestination]);

  const safetyIntel = useMemo(() => {
    if (isZh) {
      const zhMap: Record<string, { assistanceLabel: string; assistanceNotes: string; policeNumber?: string; ambulanceNumber?: string; assistanceNumber?: string }> = {
        UK: {
          policeNumber: '999 或 112',
          ambulanceNumber: '999 或 112',
          assistanceNumber: '101（警方）/ 111（NHS 医疗咨询）',
          assistanceLabel: '非紧急求助',
          assistanceNotes: '紧急情况请拨打 999（112 同样可用）。非紧急报警请拨 101，非紧急医疗建议请拨 NHS 111。'
        },
        Japan: {
          assistanceLabel: '日本访客热线',
          assistanceNotes: '报警请拨 110，救护车与火警请拨 119。日本国家旅游局（JNTO）热线 050-3816-2788 提供 24 小时多语种旅游支援（含中文）。'
        },
        EU: {
          assistanceNumber: '112（欧盟通用）',
          assistanceLabel: '欧盟紧急服务',
          assistanceNotes: '112 为全欧盟通用免费紧急求助号码，在 27 个欧盟成员国内均可从任何手机免费拨打。'
        },
        France: {
          policeNumber: '17 或 112',
          ambulanceNumber: '15（SAMU 急救）或 112',
          assistanceNumber: '112（欧盟多语种）',
          assistanceLabel: '欧盟多语种急救',
          assistanceNotes: '任何手机均可拨打 17（报警）、15（SAMU 医疗急救）或 112（接线员支持法语与英语）。'
        },
        Italy: {
          policeNumber: '112 或 113',
          ambulanceNumber: '118 或 112',
          assistanceNumber: '112（通用）',
          assistanceLabel: '通用紧急与报警热线',
          assistanceNotes: '在意大利遇到任何紧急情况请拨打 112（也可拨 113 联系国家警察，或拨 118 呼叫医疗急救）。'
        },
        Spain: {
          policeNumber: '112（或 091）',
          ambulanceNumber: '112（或 061）',
          assistanceNumber: '902 102 112（旅游警察）',
          assistanceLabel: '外籍游客警务服务（SATE）',
          assistanceNotes: '一般紧急情况请拨 112。西班牙另设有专对外籍游客的 SATE 多语种报警专线 902 102 112。'
        },
        Germany: {
          assistanceNumber: '116 117（值班医生）',
          assistanceLabel: '值班医生与报警服务',
          assistanceNotes: '报警请拨 110，消防/救护车请拨 112。非紧急就医可拨 116 117 联系值班医生。'
        },
        USA: {
          assistanceLabel: '非紧急市政服务',
          assistanceNotes: '遇到危及生命的紧急情况请立即拨打 911。在大城市查询非紧急市政服务可拨打 311。'
        },
        Canada: {
          assistanceNumber: '311（或 811 健康热线）',
          assistanceLabel: '非紧急服务 / 811 健康咨询',
          assistanceNotes: '紧急报警、医疗或火警请拨打 911。免费护士健康咨询可拨打 811（Info-Santé / HealthLink）。'
        },
        Mexico: {
          assistanceLabel: '游客道路救援',
          assistanceNotes: '紧急情况请拨打 911。道路行驶遇困可拨打 078 联系免费的 Ángeles Verdes 双语游客道路救援。'
        },
        Australia: {
          policeNumber: '000（Triple Zero）',
          ambulanceNumber: '000（Triple Zero）',
          assistanceLabel: '非紧急报警热线',
          assistanceNotes: '紧急危险请拨打 000。非紧急报警及治安求助请拨打 131 444。'
        },
        'New Zealand': {
          assistanceLabel: '非紧急报警热线',
          assistanceNotes: '报警、救护车与火警请拨打 111。非紧急治安报案请拨打 105。'
        }
      };
      const localized = zhMap[rawSafetyIntel.country];
      return localized ? { ...rawSafetyIntel, ...localized } : rawSafetyIntel;
    }
    if (!isFr) return rawSafetyIntel;
    const frMap: Record<string, { assistanceLabel: string; assistanceNotes: string; policeNumber?: string; ambulanceNumber?: string; assistanceNumber?: string }> = {
      UK: {
        policeNumber: '999 ou 112',
        ambulanceNumber: '999 ou 112',
        assistanceNumber: '101 (Police) / 111 (NHS)',
        assistanceLabel: 'Aide non urgente',
        assistanceNotes: 'Composez le 999 en cas d’urgence (le 112 fonctionne aussi). Composez le 101 pour la police non urgente ou le 111 pour un avis médical NHS.'
      },
      Japan: {
        assistanceLabel: 'Ligne visiteurs Japon',
        assistanceNotes: 'Composez le 110 pour la police et le 119 pour ambulance/incendie. La ligne JNTO (050-3816-2788) offre une aide touristique 24/7 en anglais.'
      },
      EU: {
        assistanceNumber: '112 (UE universel)',
        assistanceLabel: 'Services d’urgence UE',
        assistanceNotes: 'Le 112 est le numéro d’urgence paneuropéen, gratuit depuis tout téléphone dans les 27 États membres de l’UE.'
      },
      France: {
        policeNumber: '17 ou 112',
        ambulanceNumber: '15 (SAMU) ou 112',
        assistanceNumber: '112 (UE multilingue)',
        assistanceLabel: 'Urgence UE multilingue',
        assistanceNotes: 'Composez le 17 (Police), le 15 (SAMU médical) ou le 112 depuis tout mobile. Les opérateurs parlent français et anglais.'
      },
      Italy: {
        policeNumber: '112 ou 113',
        ambulanceNumber: '118 ou 112',
        assistanceNumber: '112 (Universel)',
        assistanceLabel: 'Urgence universelle et police',
        assistanceNotes: 'Composez le 112 pour toute urgence en Italie (ou 113 pour Polizia di Stato, 118 pour les urgences médicales).'
      },
      Spain: {
        policeNumber: '112 (ou 091)',
        ambulanceNumber: '112 (ou 061)',
        assistanceNumber: '902 102 112 (Police touristique)',
        assistanceLabel: 'Police touristique (SATE)',
        assistanceNotes: 'Composez le 112 pour les urgences générales. L’Espagne offre aussi un service dédié aux touristes étrangers (SATE) au 902 102 112.'
      },
      Germany: {
        assistanceNumber: '116 117 (Médecins de garde)',
        assistanceLabel: 'Médecins de garde et police',
        assistanceNotes: 'Composez le 110 (Police) ou le 112 (Pompiers/Ambulance). Le 116 117 joint les médecins de garde non urgents.'
      },
      USA: {
        assistanceLabel: 'Services non urgents',
        assistanceNotes: 'Composez le 911 pour toute urgence vitale immédiate. Composez le 311 dans les grandes villes pour les services municipaux non urgents.'
      },
      Canada: {
        assistanceNumber: '311 (ou 811 Santé)',
        assistanceLabel: 'Non urgent / Info-Santé 811',
        assistanceNotes: 'Composez le 911 pour toute urgence policière, médicale ou incendie. Composez le 811 pour joindre gratuitement une infirmière (Info-Santé / HealthLink).'
      },
      Mexico: {
        assistanceLabel: 'Assistance routière touristique',
        assistanceNotes: 'Composez le 911 pour toute urgence. Composez le 078 pour joindre les Ángeles Verdes (assistance routière touristique bilingue gratuite).'
      },
      Australia: {
        policeNumber: '000 (Triple Zero)',
        ambulanceNumber: '000 (Triple Zero)',
        assistanceLabel: 'Ligne d’assistance policière',
        assistanceNotes: 'Composez le 000 en cas de danger immédiat. Composez le 131 444 pour l’assistance policière non urgente.'
      },
      'New Zealand': {
        assistanceLabel: 'Police non urgente',
        assistanceNotes: 'Composez le 111 pour police, ambulance ou incendie. Composez le 105 pour un signalement policier non urgent.'
      }
    };
    const localized = frMap[rawSafetyIntel.country];
    return localized ? { ...rawSafetyIntel, ...localized } : rawSafetyIntel;
  }, [rawSafetyIntel, isFr, isZh]);

  // Resolve trip departure month for seasonal climate norms (never claim a live forecast)
  const { travelMonth, monthIdx } = useMemo(() => {
    let parsedDate: Date | null = null;
    if (trip.departureDate && trip.departureDate.trim()) {
      const parts = trip.departureDate.trim().split('-');
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const d = parseInt(parts[2], 10);
        if (!isNaN(y) && !isNaN(m) && !isNaN(d)) parsedDate = new Date(y, m, d);
      } else {
        const d = new Date(trip.departureDate);
        if (!isNaN(d.getTime())) parsedDate = d;
      }
    }
    const refDate = parsedDate || new Date();
    return {
      travelMonth: refDate.toLocaleString(isZh ? 'zh-CN' : isFr ? 'fr-CA' : 'en-CA', { month: 'long' }),
      monthIdx: refDate.getMonth(),
    };
  }, [trip.departureDate, isFr, isZh]);

  // 1. Seasonal Climate Historical Norms (Free for all users — never a live forecast)
  const forecast: WeatherForecastDay[] = useMemo(() => {
    if (!hasRealDestination) return [];

    const lower = city.toLowerCase();
    const isWinter = [11, 0, 1].includes(monthIdx);
    const isSummer = [5, 6, 7].includes(monthIdx);
    const periods = isZh
      ? [
          `${travelMonth}上旬`,
          `${travelMonth}中旬`,
          `${travelMonth}下旬`,
          '全月平均',
          '降水常态'
        ]
      : isFr
        ? [
            `Début ${travelMonth}`,
            `Mi-${travelMonth}`,
            `Fin ${travelMonth}`,
            'Moyenne mensuelle',
            'Norme précipitations'
          ]
        : [
            `Early ${travelMonth}`,
            `Mid ${travelMonth}`,
            `Late ${travelMonth}`,
            `Monthly Mean`,
            `Precipitation Norm`
          ];
    const histLabel = isZh ? '历史常态' : isFr ? 'Norme historique' : 'Historical Norm';
    const meanLabel = isZh ? '全月平均' : isFr ? 'Moyenne mensuelle' : 'Monthly Mean';
    const fmtRange = (hiF: number, loF: number) =>
      tempUnit === 'C'
        ? `${Math.round((hiF - 32) * 5 / 9)}°C / ${Math.round((loF - 32) * 5 / 9)}°C`
        : `${hiF}°F / ${loF}°F`;

    if (lower.includes('london') || lower.includes('uk') || lower.includes('seattle') || lower.includes('ireland') || lower.includes('伦敦') || lower.includes('西雅图')) {
      return isWinter ? [
        { dayName: periods[0], date: histLabel, condition: 'RAIN', tempHighF: 48, tempLowF: 39, rainChance: 65, uvIndex: 2, summary: pick('Cold drizzle & overcast skies', 'Bruine froide et ciel couvert', '阴雨偏冷，常有细雨') },
        { dayName: periods[1], date: histLabel, condition: 'CLOUDY', tempHighF: 46, tempLowF: 37, rainChance: 55, uvIndex: 2, summary: pick('Grey skies & damp breeze', 'Ciel gris et brise fraîche', '阴云潮湿，微风体感偏凉') },
        { dayName: periods[2], date: histLabel, condition: 'RAIN', tempHighF: 45, tempLowF: 36, rainChance: 70, uvIndex: 2, summary: pick('Brisk wind & cold rain', 'Vent vif et pluie froide', '寒风伴小雨，建议防风防雨') },
        { dayName: periods[3], date: meanLabel, condition: 'RAIN', tempHighF: 47, tempLowF: 38, rainChance: 65, uvIndex: 2, summary: pick(`Average ${travelMonth}: 47°F / 38°F`, `Moyenne ${travelMonth} : ${fmtRange(47, 38)}`, `${travelMonth}平均：${fmtRange(47, 38)}`) },
        { dayName: periods[4], date: histLabel, condition: 'RAIN', tempHighF: 46, tempLowF: 37, rainChance: 65, uvIndex: 2, summary: pick('Frequent light rain & fog', 'Pluie légère fréquente et brouillard', '常见绵绵细雨与晨雾') }
      ] : [
        { dayName: periods[0], date: histLabel, condition: 'CLOUDY', tempHighF: 69, tempLowF: 54, rainChance: 35, uvIndex: 5, summary: pick('Partly sunny & temperate', 'Partiellement ensoleillé et tempéré', '晴间多云，温和宜人') },
        { dayName: periods[1], date: histLabel, condition: 'RAIN', tempHighF: 66, tempLowF: 52, rainChance: 50, uvIndex: 4, summary: pick('Passing showers & cool breeze', 'Averses passagères et brise fraîche', '偶有阵雨，晚风偏凉') },
        { dayName: periods[2], date: histLabel, condition: 'SUNNY', tempHighF: 72, tempLowF: 55, rainChance: 25, uvIndex: 6, summary: pick('Comfortable & bright', 'Agréable et lumineux', '明亮舒适，适合户外活动') },
        { dayName: periods[3], date: meanLabel, condition: 'CLOUDY', tempHighF: 68, tempLowF: 53, rainChance: 35, uvIndex: 5, summary: pick(`Average ${travelMonth}: 68°F / 53°F`, `Moyenne ${travelMonth} : ${fmtRange(68, 53)}`, `${travelMonth}平均：${fmtRange(68, 53)}`) },
        { dayName: periods[4], date: histLabel, condition: 'RAIN', tempHighF: 67, tempLowF: 53, rainChance: 40, uvIndex: 5, summary: pick('Scattered occasional rain', 'Pluies éparses occasionnelles', '偶发分散性小雨') }
      ];
    } else if (lower.includes('tokyo') || lower.includes('japan') || lower.includes('seoul') || lower.includes('东京') || lower.includes('首尔')) {
      return isWinter ? [
        { dayName: periods[0], date: histLabel, condition: 'CHILLY', tempHighF: 54, tempLowF: 39, rainChance: 15, uvIndex: 4, summary: pick('Crisp, sunny winter air', 'Air hivernal vif et ensoleillé', '冬季晴朗干爽，早晚清冷') },
        { dayName: periods[1], date: histLabel, condition: 'CHILLY', tempHighF: 52, tempLowF: 37, rainChance: 15, uvIndex: 4, summary: pick('Clear skies & cold evenings', 'Ciel dégagé et soirées froides', '白天晴空，入夜温度偏低') },
        { dayName: periods[2], date: histLabel, condition: 'CHILLY', tempHighF: 50, tempLowF: 35, rainChance: 20, uvIndex: 4, summary: pick('Dry winter chill with wind', 'Froid sec hivernal et vent', '干冷有风，适合保暖防风外套') },
        { dayName: periods[3], date: meanLabel, condition: 'CHILLY', tempHighF: 52, tempLowF: 37, rainChance: 15, uvIndex: 4, summary: pick(`Average ${travelMonth}: 52°F / 37°F`, `Moyenne ${travelMonth} : ${fmtRange(52, 37)}`, `${travelMonth}平均：${fmtRange(52, 37)}`) },
        { dayName: periods[4], date: histLabel, condition: 'SUNNY', tempHighF: 53, tempLowF: 38, rainChance: 18, uvIndex: 4, summary: pick('Dry season, ~4 rain days/mo', 'Saison sèche, env. 4 jours de pluie/mois', '旱季少雨，月均约 4 个降水日') }
      ] : isSummer ? [
        { dayName: periods[0], date: histLabel, condition: 'RAIN', tempHighF: 84, tempLowF: 74, rainChance: 55, uvIndex: 9, summary: pick('Summer humidity with rain', 'Humidité estivale et pluie', '夏季湿热伴降雨') },
        { dayName: periods[1], date: histLabel, condition: 'SUNNY', tempHighF: 88, tempLowF: 77, rainChance: 35, uvIndex: 10, summary: pick('Hot & humid city weather', 'Temps chaud et humide en ville', '城市体感炎热潮湿') },
        { dayName: periods[2], date: histLabel, condition: 'THUNDERSTORM', tempHighF: 89, tempLowF: 78, rainChance: 60, uvIndex: 9, summary: pick('Warm tropical downpours', 'Averses tropicales chaudes', '易有短时闷热雷阵雨') },
        { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 87, tempLowF: 76, rainChance: 45, uvIndex: 10, summary: pick(`Average ${travelMonth}: 87°F / 76°F`, `Moyenne ${travelMonth} : ${fmtRange(87, 76)}`, `${travelMonth}平均：${fmtRange(87, 76)}`) },
        { dayName: periods[4], date: histLabel, condition: 'RAIN', tempHighF: 86, tempLowF: 75, rainChance: 50, uvIndex: 8, summary: pick('High humidity & showers', 'Forte humidité et averses', '湿度较高，注意备伞防晒') }
      ] : [
        { dayName: periods[0], date: histLabel, condition: 'CLOUDY', tempHighF: 68, tempLowF: 54, rainChance: 30, uvIndex: 6, summary: pick('Mild transition temperatures', 'Températures de transition douces', '换季气温温和舒适') },
        { dayName: periods[1], date: histLabel, condition: 'SUNNY', tempHighF: 71, tempLowF: 56, rainChance: 25, uvIndex: 6, summary: pick('Pleasant sightseeing climate', 'Climat agréable pour visiter', '气候宜人，适合城市观光') },
        { dayName: periods[2], date: histLabel, condition: 'CLOUDY', tempHighF: 69, tempLowF: 55, rainChance: 35, uvIndex: 5, summary: pick('Moderate breeze & clouds', 'Brise modérée et nuages', '微风伴云，体感舒爽') },
        { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 70, tempLowF: 55, rainChance: 30, uvIndex: 6, summary: pick(`Average ${travelMonth}: 70°F / 55°F`, `Moyenne ${travelMonth} : ${fmtRange(70, 55)}`, `${travelMonth}平均：${fmtRange(70, 55)}`) },
        { dayName: periods[4], date: histLabel, condition: 'RAIN', tempHighF: 67, tempLowF: 53, rainChance: 40, uvIndex: 5, summary: pick('Moderate seasonal rain', 'Pluies saisonnières modérées', '季节性适量降水') }
      ];
    } else if (lower.includes('miami') || lower.includes('cancun') || lower.includes('hawaii') || lower.includes('bali') || lower.includes('迈阿密') || lower.includes('坎昆') || lower.includes('巴厘岛')) {
      return isWinter ? [
        { dayName: periods[0], date: histLabel, condition: 'SUNNY', tempHighF: 78, tempLowF: 65, rainChance: 20, uvIndex: 7, summary: pick('Mild warm sunshine', 'Soleil doux et chaud', '阳光温暖柔和') },
        { dayName: periods[1], date: histLabel, condition: 'SUNNY', tempHighF: 79, tempLowF: 66, rainChance: 15, uvIndex: 7, summary: pick('Pleasant coastal breeze', 'Brise côtière agréable', '海风轻拂，体感舒适') },
        { dayName: periods[2], date: histLabel, condition: 'CLOUDY', tempHighF: 77, tempLowF: 64, rainChance: 25, uvIndex: 6, summary: pick('Scattered clouds & comfort', 'Nuages épars et confort', '少云舒适，适合轻便夏装') },
        { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 78, tempLowF: 65, rainChance: 20, uvIndex: 7, summary: pick(`Average ${travelMonth}: 78°F / 65°F`, `Moyenne ${travelMonth} : ${fmtRange(78, 65)}`, `${travelMonth}平均：${fmtRange(78, 65)}`) },
        { dayName: periods[4], date: histLabel, condition: 'SUNNY', tempHighF: 79, tempLowF: 66, rainChance: 15, uvIndex: 7, summary: pick('Dry winter season', 'Saison hivernale sèche', '冬季旱季，少雨晴朗') }
      ] : [
        { dayName: periods[0], date: histLabel, condition: 'SUNNY', tempHighF: 89, tempLowF: 79, rainChance: 40, uvIndex: 11, summary: pick('Intense tropical sun', 'Soleil tropical intense', '热带日照强烈，需高倍防晒') },
        { dayName: periods[1], date: histLabel, condition: 'THUNDERSTORM', tempHighF: 88, tempLowF: 78, rainChance: 65, uvIndex: 10, summary: pick('Afternoon coastal storm', 'Orages côtiers en après-midi', '午后常有沿海短时雷雨') },
        { dayName: periods[2], date: histLabel, condition: 'SUNNY', tempHighF: 90, tempLowF: 80, rainChance: 35, uvIndex: 11, summary: pick('High heat & humidity', 'Chaleur et humidité élevées', '高温高湿，注意透气补水') },
        { dayName: periods[3], date: meanLabel, condition: 'THUNDERSTORM', tempHighF: 89, tempLowF: 79, rainChance: 50, uvIndex: 11, summary: pick(`Average ${travelMonth}: 89°F / 79°F`, `Moyenne ${travelMonth} : ${fmtRange(89, 79)}`, `${travelMonth}平均：${fmtRange(89, 79)}`) },
        { dayName: periods[4], date: histLabel, condition: 'THUNDERSTORM', tempHighF: 88, tempLowF: 78, rainChance: 60, uvIndex: 10, summary: pick('Wet season daily showers', 'Averses quotidiennes en saison humide', '雨季多发每日阵雨') }
      ];
    } else if (lower.includes('denver') || lower.includes('alps') || lower.includes('calgary') || lower.includes('tromso') || lower.includes('ski') || lower.includes('卡尔加里') || lower.includes('丹佛')) {
      return isWinter ? [
        { dayName: periods[0], date: histLabel, condition: 'SNOW', tempHighF: 43, tempLowF: 19, rainChance: 45, uvIndex: 3, summary: pick('Sub-freezing nights & snow', 'Nuits sous zéro et neige', '夜间低于零度，常伴降雪') },
        { dayName: periods[1], date: histLabel, condition: 'CHILLY', tempHighF: 41, tempLowF: 17, rainChance: 35, uvIndex: 3, summary: pick('Sunny dry cold & frost', 'Froid sec ensoleillé et gel', '晴冷干燥伴霜冻') },
        { dayName: periods[2], date: histLabel, condition: 'SNOW', tempHighF: 39, tempLowF: 16, rainChance: 55, uvIndex: 3, summary: pick('Mountain snow showers', 'Averses de neige en montagne', '山地阵雪较多') },
        { dayName: periods[3], date: meanLabel, condition: 'CHILLY', tempHighF: 42, tempLowF: 18, rainChance: 45, uvIndex: 3, summary: pick(`Average ${travelMonth}: 42°F / 18°F`, `Moyenne ${travelMonth} : ${fmtRange(42, 18)}`, `${travelMonth}平均：${fmtRange(42, 18)}`) },
        { dayName: periods[4], date: histLabel, condition: 'SNOW', tempHighF: 40, tempLowF: 17, rainChance: 50, uvIndex: 3, summary: pick('Low humidity, periodic snow', 'Faible humidité, neige périodique', '空气干燥，间歇性降雪') }
      ] : [
        { dayName: periods[0], date: histLabel, condition: 'SUNNY', tempHighF: 84, tempLowF: 57, rainChance: 20, uvIndex: 8, summary: pick('Warm sun & dry air', 'Soleil chaud et air sec', '阳光暖热，空气干燥') },
        { dayName: periods[1], date: histLabel, condition: 'THUNDERSTORM', tempHighF: 82, tempLowF: 56, rainChance: 45, uvIndex: 7, summary: pick('Afternoon mountain thunder', 'Orages en montagne l’après-midi', '午后山地偶有雷雨') },
        { dayName: periods[2], date: histLabel, condition: 'SUNNY', tempHighF: 86, tempLowF: 58, rainChance: 15, uvIndex: 8, summary: pick('Bright clear summer days', 'Journées d’été claires et lumineuses', '盛夏晴空，日夜温差大') },
        { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 84, tempLowF: 57, rainChance: 25, uvIndex: 8, summary: pick(`Average ${travelMonth}: 84°F / 57°F`, `Moyenne ${travelMonth} : ${fmtRange(84, 57)}`, `${travelMonth}平均：${fmtRange(84, 57)}`) },
        { dayName: periods[4], date: histLabel, condition: 'SUNNY', tempHighF: 83, tempLowF: 56, rainChance: 20, uvIndex: 8, summary: pick('Low humidity & cool nights', 'Faible humidité et nuits fraîches', '低湿度，夜间清凉需备薄外套') }
      ];
    }

    return isWinter ? [
      { dayName: periods[0], date: histLabel, condition: 'CHILLY', tempHighF: 49, tempLowF: 35, rainChance: 30, uvIndex: 3, summary: pick('Crisp seasonal chill', 'Fraîcheur saisonnière vive', '冬季清寒，需分层保暖') },
      { dayName: periods[1], date: histLabel, condition: 'CLOUDY', tempHighF: 47, tempLowF: 34, rainChance: 35, uvIndex: 3, summary: pick('Overcast & cool breeze', 'Ciel couvert et brise fraîche', '阴天微风，体感偏凉') },
      { dayName: periods[2], date: histLabel, condition: 'CHILLY', tempHighF: 48, tempLowF: 33, rainChance: 25, uvIndex: 3, summary: pick('Cold mornings & frost', 'Matins froids et gelées', '清晨寒冷，易出现霜冻') },
      { dayName: periods[3], date: meanLabel, condition: 'CHILLY', tempHighF: 48, tempLowF: 34, rainChance: 30, uvIndex: 3, summary: pick(`Average ${travelMonth}: 48°F / 34°F`, `Moyenne ${travelMonth} : ${fmtRange(48, 34)}`, `${travelMonth}平均：${fmtRange(48, 34)}`) },
      { dayName: periods[4], date: histLabel, condition: 'CLOUDY', tempHighF: 49, tempLowF: 35, rainChance: 30, uvIndex: 3, summary: pick('Typical winter conditions', 'Conditions hivernales typiques', '典型冬季历史气候特征') }
    ] : isSummer ? [
      { dayName: periods[0], date: histLabel, condition: 'SUNNY', tempHighF: 82, tempLowF: 65, rainChance: 25, uvIndex: 8, summary: pick('Warm & sunny travel days', 'Journées chaudes et ensoleillées', '夏季温暖晴朗，适合出行') },
      { dayName: periods[1], date: histLabel, condition: 'CLOUDY', tempHighF: 80, tempLowF: 64, rainChance: 35, uvIndex: 7, summary: pick('Pleasant summer skies', 'Ciel estival agréable', '夏季晴间多云，体感舒适') },
      { dayName: periods[2], date: histLabel, condition: 'SUNNY', tempHighF: 84, tempLowF: 66, rainChance: 20, uvIndex: 8, summary: pick('Warm afternoon warmth', 'Chaleur d’après-midi', '午后温暖偏热，注意防晒') },
      { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 82, tempLowF: 65, rainChance: 25, uvIndex: 8, summary: pick(`Average ${travelMonth}: 82°F / 65°F`, `Moyenne ${travelMonth} : ${fmtRange(82, 65)}`, `${travelMonth}平均：${fmtRange(82, 65)}`) },
      { dayName: periods[4], date: histLabel, condition: 'SUNNY', tempHighF: 81, tempLowF: 64, rainChance: 25, uvIndex: 8, summary: pick('Typical summer norms', 'Normes estivales typiques', '典型夏季历史气候常态') }
    ] : [
      { dayName: periods[0], date: histLabel, condition: 'CLOUDY', tempHighF: 66, tempLowF: 50, rainChance: 30, uvIndex: 5, summary: pick('Mild seasonal temperatures', 'Températures saisonnières douces', '换季气温温和适中') },
      { dayName: periods[1], date: histLabel, condition: 'SUNNY', tempHighF: 69, tempLowF: 52, rainChance: 25, uvIndex: 6, summary: pick('Bright & temperate days', 'Journées lumineuses et tempérées', '晴朗温和，早晚可叠穿薄外套') },
      { dayName: periods[2], date: histLabel, condition: 'RAIN', tempHighF: 64, tempLowF: 48, rainChance: 45, uvIndex: 4, summary: pick('Occasional light showers', 'Averses légères occasionnelles', '偶有小雨，建议带折叠伞') },
      { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 66, tempLowF: 50, rainChance: 30, uvIndex: 5, summary: pick(`Average ${travelMonth}: 66°F / 50°F`, `Moyenne ${travelMonth} : ${fmtRange(66, 50)}`, `${travelMonth}平均：${fmtRange(66, 50)}`) },
      { dayName: periods[4], date: histLabel, condition: 'CLOUDY', tempHighF: 67, tempLowF: 51, rainChance: 30, uvIndex: 5, summary: pick('Typical moderate weather', 'Temps modéré typique', '典型温和历史气候') }
    ];
  }, [city, hasRealDestination, monthIdx, travelMonth, isFr, isZh, pick, tempUnit]);

  // Temperature unit conversion helper
  const formatTemp = (f: number) => {
    if (tempUnit === 'C') {
      return `${Math.round((f - 32) * 5 / 9)}°C`;
    }
    return `${f}°F`;
  };

  // 2. Travel Cash & Digital Payment Profile (backed by 54-country Cash-or-Card reference guide)
  const cashProfile: CashAdviceProfile = useMemo(() => {
    const matched = findCashOrCardByDestination(city);
    if (matched) {
      const loc = localizeCashOrCardCountry(matched, lang);
      return {
        digitalScore: matched.digitalScore,
        ratingText: `${loc.displayName} (${matched.currencyCode}) — ${loc.acceptanceLabel}`,
        primaryAdvice: `${loc.displayAcceptanceSummary} ${loc.displayCashNeeded}`,
        cardAcceptance: loc.acceptanceLabel,
        contactlessSupport: loc.displayAcceptanceSummary,
        tippingCustom: loc.displayTippingNorm,
        atmTips: loc.displayAtmGuidance,
        cashMandatoryFor: loc.displayCashMandatoryFor,
        recommendedDailyCashUSD: matched.recommendedDailyUsd
      };
    }

    if (isZh) {
      return {
        digitalScore: 82,
        ratingText: '通用支付指南（未单独列出目的地）',
        primaryAdvice: '主流银行卡与手机移动支付在城市区域通常广泛可用。建议备少量现钞，用于小费、投币储物柜及街边小店消费。',
        cardAcceptance: '城市地区刷卡广泛支持',
        contactlessSupport: '现代 Visa / Mastercard POS 终端普遍支持非接触感应支付',
        tippingCustom: `北美地区通常为 15–20%；可打开完整 ${CASH_OR_CARD_COUNTRY_COUNT} 国《现金还是刷卡》指南查询各地习俗。`,
        atmTips: '优先使用银行网点大堂内的官方 ATM，并务必拒绝动态货币转换（DCC，选择按当地货币结算）。',
        cashMandatoryFor: ['街边摊贩与本地集市', '泊车代客 / 行李员小费', '车站投币储物柜及短途小巴'],
        recommendedDailyCashUSD: 25
      };
    }

    return isFr ? {
      digitalScore: 82,
      ratingText: 'Guide paiement général (destination non listée)',
      primaryAdvice: 'Les cartes principales et portefeuilles mobiles sont largement acceptés en zone urbaine. Prévoyez un léger coussin en espèces pour pourboires, toilettes publiques et petits vendeurs.',
      cardAcceptance: 'Cartes largement acceptées en ville',
      contactlessSupport: 'Largement disponible sur les terminaux récents Visa/Mastercard',
      tippingCustom: '15 à 20 % habituels en Amérique du Nord ; consultez le guide complet par pays pour vérifier les usages locaux.',
      atmTips: 'Utilisez les guichets situés à l’intérieur des succursales bancaires et refusez toujours la conversion dynamique (DCC).',
      cashMandatoryFor: ['Vendeurs ambulants et marchés locaux', 'Pourboires voiturier/bagagiste', 'Casiers à pièces et transports locaux'],
      recommendedDailyCashUSD: 25
    } : {
      digitalScore: 82,
      ratingText: 'General Payment Guidance',
      primaryAdvice: 'Major cards and smartphone wallets are widely supported in metro areas. Carry a modest cash buffer for tips, public restrooms, and small independent vendors.',
      cardAcceptance: 'Cards broadly accepted in cities',
      contactlessSupport: 'Widely available across modern Visa/Mastercard terminals',
      tippingCustom: `15–20% standard in North America; open the full ${CASH_OR_CARD_COUNTRY_COUNT}-country Cash-or-Card guide to check local rules abroad.`,
      atmTips: 'Use official bank ATMs inside bank lobbies and always decline Dynamic Currency Conversion (pay in local currency).',
      cashMandatoryFor: ['Street vendors & local markets', 'Valet & bellhop tips', 'Transit coin lockers'],
      recommendedDailyCashUSD: 25
    };
  }, [city, isFr, isZh, lang]);

  // 3. Jet Lag Intel
  const jetLagIntel: JetLagAdvice = useMemo(() => {
    const lower = city.toLowerCase();

    if (lower.includes('tokyo') || lower.includes('japan') || lower.includes('东京')) {
      return isZh ? {
        timeDiffHours: 13,
        direction: 'EAST',
        caffeineCutoff: '当地时间 12:00 前',
        sunlightWindow: '清晨 07:00 - 09:30（加速生理时钟前移）',
        napRule: '仅限 14:00 前小睡，严格控制在 20 分钟以内',
        sleepShiftStrategy: '向东跨时区飞行更容易感到时差疲惫，落地后请尽早接触自然日光。'
      } : isFr ? {
        timeDiffHours: 13,
        direction: 'EAST',
        caffeineCutoff: '12 h 00 heure locale',
        sunlightWindow: 'Tôt le matin 7 h 00 – 9 h 30 (accélère l’ajustement)',
        napRule: 'Sieste éclair de 20 min max avant 14 h 00 seulement',
        sleepShiftStrategy: 'Voyager vers l’est accentue le décalage horaire. Exposez-vous à la lumière naturelle dès l’atterrissage.'
      } : {
        timeDiffHours: 13,
        direction: 'EAST',
        caffeineCutoff: '12:00 PM local time',
        sunlightWindow: 'Early morning 07:00 - 09:30 AM (accelerates phase shift)',
        napRule: 'Strict 20-minute power nap before 02:00 PM only',
        sleepShiftStrategy: 'Eastward travel causes harder jet lag. Seek bright natural light upon landing.'
      };
    } else if (lower.includes('london') || lower.includes('uk') || lower.includes('paris') || lower.includes('europe') || lower.includes('伦敦') || lower.includes('巴黎')) {
      return isZh ? {
        timeDiffHours: 5,
        direction: 'EAST',
        caffeineCutoff: '当地时间 13:00 前',
        sunlightWindow: '上午晚些时段 09:00 - 11:30',
        napRule: '抵达当天在当地时间 21:30 就寝前请尽量不要补觉',
        sleepShiftStrategy: '首日坚持多补水并在日光下快步走，有助于迅速跟上当地作息。'
      } : isFr ? {
        timeDiffHours: 5,
        direction: 'EAST',
        caffeineCutoff: '13 h 00 heure locale',
        sunlightWindow: 'Fin de matinée 9 h 00 – 11 h 30',
        napRule: 'NE dormez PAS le jour d’arrivée avant 21 h 30 heure locale',
        sleepShiftStrategy: 'Tenez bon le premier jour grâce à l’hydratation et à une marche active au soleil.'
      } : {
        timeDiffHours: 5,
        direction: 'EAST',
        caffeineCutoff: '01:00 PM local time',
        sunlightWindow: 'Late morning 09:00 - 11:30 AM',
        napRule: 'Do NOT sleep on arrival day until 09:30 PM local bedtime',
        sleepShiftStrategy: 'Power through day one with hydration and a brisk outdoor walk in sunlight.'
      };
    }

    return isZh ? {
      timeDiffHours: 3,
      direction: 'WEST',
      caffeineCutoff: '当地时间 14:00 前',
      sunlightWindow: '傍晚 15:00 - 18:00（推迟入睡信号）',
      napRule: '若下午犯困，可进行不超过 20 分钟的短暂休息',
      sleepShiftStrategy: '尽量坚持至当地常规晚间时间入睡，以快速锁定生物钟。'
    } : isFr ? {
      timeDiffHours: 3,
      direction: 'WEST',
      caffeineCutoff: '14 h 00 heure locale',
      sunlightWindow: 'Fin d’après-midi 15 h 00 – 18 h 00 (retarde le signal de sommeil)',
      napRule: 'Courte pause de 20 min en cas de baisse d’énergie',
      sleepShiftStrategy: 'Restez éveillé jusqu’au soir local habituel pour recaler votre horloge biologique.'
    } : {
      timeDiffHours: 3,
      direction: 'WEST',
      caffeineCutoff: '02:00 PM local time',
      sunlightWindow: 'Late afternoon 03:00 - 06:00 PM (delays circadian sleep trigger)',
      napRule: 'Short 20-min recharge if sluggish in afternoon',
      sleepShiftStrategy: 'Stay awake until normal local evening to anchor your body clock.'
    };
  }, [city, isFr, isZh]);

  // 4. International Customs Exemption Intel
  const customsIntel = useMemo(() => {
    const lower = city.toLowerCase();
    if (lower.includes('tokyo') || lower.includes('japan') || lower.includes('东京')) {
      return {
        limitUSD: 1400,
        currencySymbol: '¥',
        localLimit: '¥200,000',
        alcoholAllowance: pick('3 bottles (760ml each)', '3 bouteilles (760 mL chacune)', '3 瓶（每瓶 760 mL）'),
        tobaccoAllowance: pick('200 cigarettes', '200 cigarettes', '200 支香烟'),
        advice: pick(
          'Keep itemized store receipts with Japan Tax-Free QR code stickers attached to passport.',
          'Conservez les reçus détaillés et les autocollants QR hors taxes du Japon attachés au passeport.',
          '请妥善保存购物明细小票，以及贴在护照上的日本免税二维码记录单。'
        )
      };
    } else if (lower.includes('london') || lower.includes('uk') || lower.includes('伦敦')) {
      return {
        limitUSD: 500,
        currencySymbol: '£',
        localLimit: pick('£390 for air travelers', '390 £ (voyageurs aériens)', '£390（航空入境旅客）'),
        alcoholAllowance: pick('1 liter spirits (>22% ABV) or 2 liters fortified wine', '1 L de spiritueux (>22 % alc.) ou 2 L de vin fortifié', '1 升烈酒（酒精度 >22%）或 2 升加度葡萄酒'),
        tobaccoAllowance: pick('200 cigarettes', '200 cigarettes', '200 支香烟'),
        advice: pick(
          'UK border force enforces strictly £390 total value. Items over threshold are taxed on full value.',
          'Les douanes britanniques appliquent strictement la limite de 390 £ au total. Au-delà, la totalité est taxée.',
          '英国边境署严格执行 £390 总价免税上限，超出门槛的商品将按全额价值计税。'
        )
      };
    } else if (lower.includes('paris') || lower.includes('france') || lower.includes('europe') || lower.includes('巴黎')) {
      return {
        limitUSD: 470,
        currencySymbol: '€',
        localLimit: pick('€430 for commercial air/sea travelers', '430 € (voyageurs aériens/maritimes)', '€430（商业航空/海运旅客）'),
        alcoholAllowance: pick('1 liter high-proof alcohol or 4 liters still wine', '1 L d’alcool fort ou 4 L de vin tranquille', '1 升高度酒或 4 升静态葡萄酒'),
        tobaccoAllowance: pick('200 cigarettes', '200 cigarettes', '200 支香烟'),
        advice: pick(
          'Ensure tax-free forms are validated at airport PABLO electronic kiosk before baggage drop.',
          'Faites valider vos bordereaux de détaxe à la borne électronique PABLO de l’aéroport avant l’enregistrement des bagages.',
          '托运行李前，务必在机场 PABLO 电子自助机完成退税单扫描核验。'
        )
      };
    }
    return {
      limitUSD: 800,
      currencySymbol: '$',
      localLimit: pick(
        '$800 USD (U.S. returning resident exemption)',
        '800 $ US (ou 800 $ CA après 48 h au Canada)',
        '$800 USD（美国返程免税额；加拿大离境满 48 小时为 CA$800）'
      ),
      alcoholAllowance: pick('1 liter duty-free', '1 litre hors taxes', '1 升免税酒类'),
      tobaccoAllowance: pick('200 cigarettes', '200 cigarettes', '200 支香烟'),
      advice: pick(
        'Keep itemized purchase receipts ready for CBP / CBSA customs declaration.',
        'Gardez vos reçus détaillés à portée de main pour la déclaration douanière ASFC / CBP.',
        '请将明细购物收据随身携带，以便入境申报（CBP / CBSA）查验。'
      )
    };
  }, [city, pick]);

  const handleAddItemToCurrentBag = (itemName: string) => {
    const targetBagId = selectedBagId || trip.bags[0]?.id;
    if (!targetBagId) return;

    addItemToBag(trip.id, targetBagId, itemName, pick('Main Compartment', 'Compartiment principal', '主隔层'), 1);
    setAddedItems((prev) => new Set(prev).add(itemName));
  };

  const toggleCheck = (key: string) => {
    setPrepChecks((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const totalRecommendedCash = Math.round(
    cashProfile.recommendedDailyCashUSD * tripDays * Math.max(1, trip.familyMembers?.length || 1)
  );

  // If user is not Pro, lock down the screen
  if (!isPro) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-6">
        {/* Screen Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-purple-100 dark:border-purple-950/60">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <CloudSun className="w-4 h-4 text-amber-500" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {pick('Trip Intel & Travel Checklists', 'Infos voyage et listes de préparation', '行程信息与行前准备清单')}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                <Crown className="w-2.5 h-2.5 fill-white" /> {pick('Silver+ Feature', 'Fonction Silver+', 'Silver+ 专属')}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {pick(
                `Destination seasonal climate previews, capsule wardrobe outfit matrix, cash vs digital payment advice, and customs duty reference for ${city}.`,
                `Aperçus climatiques saisonniers, matrice de garde-robe capsule, conseils espèces c. paiement numérique et guide douanier pour ${city}.`,
                `${city} 的历史季节气候参考、胶囊衣橱穿搭矩阵、现金与电子支付建议及海关免税额参考。`
              )}
            </p>
          </div>
        </div>

        {/* Lock Screen Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950 border-2 border-amber-400/50 p-6 sm:p-8 text-white shadow-xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-black uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5 fill-amber-400" />
              <span>{pick('Silver+ Exclusive', 'Exclusivité Silver+', 'Silver+ 专属功能')}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {pick('Trip Intel is Locked', 'Infos voyage verrouillées', '行程智库尚未解锁')}
            </h2>

            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              {pick(
                'Arrive at your destination prepared with seasonal climate previews, currency customs, and jet lag recovery schedules.',
                'Arrivez à destination bien préparé grâce aux aperçus climatiques saisonniers, aux règles de devises et douanes et au calendrier de récupération du décalage horaire.',
                '出发前全面掌握目的地历史季节气候、外币与免税额度及倒时差作息方案，落地从容不迫。'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{pick('Destination seasonal climate averages & clothing packing tips', 'Moyennes climatiques saisonnières et conseils vestimentaires', '目的地历史季节平均气候与穿衣建议')}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{pick('5-4-3-2-1 Capsule wardrobe outfit matrix calculator', 'Calculateur de matrice garde-robe capsule 5-4-3-2-1', '5-4-3-2-1 胶囊衣橱穿搭计算器')}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{pick('Physical cash vs digital payment & ATM FX markup advisor', 'Conseiller espèces c. paiement numérique et frais de change GAB', '现金与刷卡支付偏好及 ATM 换汇建议')}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{pick('International customs duty-free exemption threshold guide', 'Guide des seuils d’exemption douanière hors taxes', '出入境海关免税额阈值指南')}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{pick('Scientific jet lag circadian sleep shift protocol', 'Protocole circadien scientifique contre le décalage horaire', '科学昼夜节律倒时差睡眠方案')}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{pick('Pre-departure travel readiness checklists', 'Listes de vérification avant le départ', '行前准备完成度核对清单')}</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  openPaywall(
                    pick(
                      `Full Trip Intel & Seasonal Climate Guide are unlocked on Silver+ plans. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`,
                      `Les infos voyage complètes et guides climatiques sont débloqués avec Silver+. ${activeTrialCta} — ${activeTrialTerms}`,
                      `完整行程信息与历史气候指南由 Silver+ 方案解锁。${activeTrialCta} — ${activeTrialTerms}`
                    )
                  )
                }
                className="h-11 px-6 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-purple-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 cursor-pointer active:scale-95 transition-all"
              >
                <Crown className="w-4 h-4 fill-purple-950" />
                <span>{activeTrialCta}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Locked Teaser Preview (Obscured) */}
        <div className="relative rounded-3xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-slate-900 p-6 shadow-sm select-none pointer-events-none opacity-50 filter blur-[2px] overflow-hidden">
          <div className="h-5 w-44 bg-slate-300 dark:bg-slate-700 rounded-md mb-4" />
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
            <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          </div>
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-24 space-y-6">
      {/* Screen Header with Sub-Tabs Moved to the Top */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-purple-100 dark:border-purple-950/60">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
              <CloudSun className="w-4 h-4 text-amber-500" />
            </div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              {pick('Trip Intel & Travel Checklists', 'Infos voyage et listes de préparation', '行程信息与行前准备清单')}
            </h1>
            <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
              <Crown className="w-2.5 h-2.5 fill-white" /> Silver+
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {pick(
              'Destination seasonal climate previews, capsule wardrobe calculator & customs allowances.',
              'Aperçus climatiques saisonniers, calculateur de garde-robe capsule et franchises douanières.',
              '目的地历史季节气候参考、胶囊衣橱计算器与出入境海关免税额。'
            )}
          </p>
        </div>

        {/* Temperature Unit Toggle */}
        <div className="flex items-center gap-2 flex-wrap self-start lg:self-center">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs">
            <button
              type="button"
              onClick={() => setTempUnit('F')}
              className={`px-2.5 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                tempUnit === 'F' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={pick('Fahrenheit (°F)', 'Fahrenheit (°F)', '华氏度 (°F)')}
            >
              °F
            </button>
            <button
              type="button"
              onClick={() => setTempUnit('C')}
              className={`px-2.5 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                tempUnit === 'C' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={pick('Celsius (°C)', 'Celsius (°C)', '摄氏度 (°C)')}
            >
              °C
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 1. DESTINATION SEASONAL CLIMATE NORMS (FREE FOR ALL USERS)     */}
      {/* ============================================================== */}
      <div className="rounded-3xl border border-purple-200/80 dark:border-purple-900/80 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-50 dark:border-purple-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-200/80 dark:border-amber-800/80">
              <CloudSun className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>{pick('Destination Seasonal Climate Averages', 'Moyennes climatiques saisonnières à destination', '目的地历史季节平均气候')}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  {pick('Historical Norms — Not a Live Forecast', 'Normes historiques — Pas une météo en direct', '历史常态参考 — 非实时天气预报')}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hasRealDestination ? (
                  isZh ? (
                    <><strong className="text-purple-700 dark:text-purple-300">{city}</strong> {travelMonth} 典型平均气候与打包建议 — 非实时预报</>
                  ) : isFr ? (
                    <>Moyennes typiques de {travelMonth} et conseils pour <strong className="text-purple-700 dark:text-purple-300">{city}</strong> — pas une prévision en direct</>
                  ) : (
                    <>Typical {travelMonth} averages &amp; packing tips for <strong className="text-purple-700 dark:text-purple-300">{city}</strong> — not a live forecast</>
                  )
                ) : (
                  <>{pick('Add a destination to see seasonal climate guidance', 'Ajoutez une destination pour voir les conseils climatiques saisonniers', '添加目的地即可查看历史季节气候参考')}</>
                )}
              </p>
            </div>
          </div>

          {/* Temperature Unit Switcher & City Changer */}
          <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
            {/* Weather Card °F / °C Switcher */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs">
              <button
                type="button"
                onClick={() => setTempUnit('F')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  tempUnit === 'F'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-purple-600'
                }`}
                title={pick('Switch to Fahrenheit (°F)', 'Passer en Fahrenheit (°F)', '切换为华氏度 (°F)')}
              >
                °F
              </button>
              <button
                type="button"
                onClick={() => setTempUnit('C')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  tempUnit === 'C'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-purple-600'
                }`}
                title={pick('Switch to Celsius (°C)', 'Passer en Celsius (°C)', '切换为摄氏度 (°C)')}
              >
                °C
              </button>
            </div>

            {isEditingDestination ? (
              <div className="flex items-center gap-2">
                <div className="w-52">
                  <AirportCitySearchInput
                    label={pick('Destination City', 'Ville de destination', '目的地城市')}
                    value={destinationInput}
                    onChange={(newCity) => setDestinationInput(newCity)}
                    placeholder={pick('Enter city (e.g. Paris, Tokyo, Miami)...', 'Ville (ex. Paris, Tokyo, Miami)...', '输入城市（如 巴黎、东京、迈阿密）...')}
                  />
                </div>
                <button
                  onClick={() => {
                    updateTripDetails(trip.id, { destinationCity: destinationInput.trim() });
                    setIsEditingDestination(false);
                  }}
                  className="h-9 px-3 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 cursor-pointer shrink-0 mt-5"
                >
                  {pick('Save', 'Enregistrer', '保存')}
                </button>
                <button
                  onClick={() => setIsEditingDestination(false)}
                  className="h-9 px-2 rounded-xl text-xs text-slate-400 hover:text-slate-600 cursor-pointer shrink-0 mt-5"
                >
                  {pick('Cancel', 'Annuler', '取消')}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditingDestination(true)}
                className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {hasRealDestination
                    ? pick('Change Destination City', 'Modifier la ville', '更换目的地城市')
                    : pick('Set Destination City', 'Définir la destination', '设置目的地城市')}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Seasonal Climate Grid or Clean Empty State */}
        {!hasRealDestination ? (
          <div className="p-6 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-dashed border-purple-200 dark:border-purple-800 text-center space-y-2">
            <CloudSun className="w-8 h-8 text-purple-400 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {pick('Add a destination to see seasonal climate guidance', 'Ajoutez une destination pour voir les conseils climatiques saisonniers', '添加目的地即可查看历史季节气候参考')}
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {pick(
                'Set your destination city to view seasonal climate norms, rainy-day frequency, and tailored clothing recommendations.',
                'Indiquez votre ville de destination pour consulter les normales saisonnières, la fréquence de pluie et des recommandations vestimentaires adaptées.',
                '设置您的目的地城市，即可查看该月份历史气候常态、降雨概率及针对性的穿衣携带建议。'
              )}
            </p>
            <button
              type="button"
              onClick={() => setIsEditingDestination(true)}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{pick('Add Destination City', 'Ajouter une destination', '添加目的地城市')}</span>
            </button>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {forecast.map((day, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl border transition-all ${
                idx === 0
                  ? 'bg-purple-50/70 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800'
                  : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900 dark:text-white">{day.dayName}</span>
                <span className="text-[10px] text-slate-400 font-medium">{day.date}</span>
              </div>

              <div className="my-2.5 flex items-center justify-between">
                {day.condition === 'RAIN' && <CloudRain className="w-6 h-6 text-sky-500" />}
                {day.condition === 'THUNDERSTORM' && <CloudRain className="w-6 h-6 text-purple-500" />}
                {day.condition === 'SUNNY' && <Sun className="w-6 h-6 text-amber-500" />}
                {day.condition === 'CLOUDY' && <CloudSun className="w-6 h-6 text-slate-500" />}
                {(day.condition === 'SNOW' || day.condition === 'CHILLY') && <Snowflake className="w-6 h-6 text-blue-400" />}

                <div className="text-right">
                  <span className="text-sm font-black text-slate-900 dark:text-white">
                    {formatTemp(day.tempHighF)}
                  </span>
                  <span className="text-[10px] text-slate-400 block font-medium">
                    {pick('Low', 'Min', '低温')} {formatTemp(day.tempLowF)}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[10px] space-y-0.5">
                <div className="flex items-center justify-between text-slate-500">
                  <span>{pick('Rain Freq:', 'Fréq. pluie :', '降雨频率：')}</span>
                  <strong className={day.rainChance > 50 ? 'text-rose-500 font-bold' : ''}>
                    {day.rainChance}%
                  </strong>
                </div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 truncate mt-0.5 font-medium">
                  {day.summary}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Smart Climate Packing Additions */}
        <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60">
          <h3 className="text-xs font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>
              {pick(
                `Recommended Items Based on ${city} Seasonal Climate:`,
                `Articles recommandés selon le climat saisonnier à ${city} :`,
                `基于 ${city} 季节气候推荐一键加入打包的物品：`
              )}
            </span>
          </h3>
          <div className="flex flex-wrap gap-2 mt-2.5">
            {[
              { name: pick('Compact Travel Umbrella', 'Parapluie de voyage compact', '便携折叠旅行伞'), icon: Umbrella },
              { name: pick('Packable Rain Poncho / Jacket', 'Imperméable / poncho compressible', '轻便折叠防雨冲锋衣'), icon: Wind },
              {
                name: isFlight
                  ? pick('High-SPF Sunscreen (TSA 3-1-1)', 'Crème solaire FPS élevé (100 mL max)', '高倍防晒霜（≤ 100 mL 随身合规）')
                  : pick('High-SPF Sunscreen', 'Crème solaire FPS élevé', '高倍防晒霜'),
                icon: Sun
              },
              { name: pick('UV Protection Sunglasses', 'Lunettes de soleil protection UV', '防紫外线太阳镜'), icon: Sun },
              { name: pick('Breathable Walking Shoes', 'Chaussures de marche respirantes', '透气舒适步行鞋'), icon: Check }
            ].map((item, i) => {
              const isAdded = addedItems.has(item.name);
              return (
                <button
                  key={i}
                  onClick={() => handleAddItemToCurrentBag(item.name)}
                  disabled={isAdded}
                  className={`h-8 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isAdded
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300'
                      : 'bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-50'
                  }`}
                >
                  {isAdded ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{item.name}</span>
                  {isAdded && <span className="text-[10px] ml-1">{pick('(Added)', '(Ajouté)', '（已添加）')}</span>}
                </button>
              );
            })}
          </div>
        </div>
        </>
        )}
      </div>

      {/* ============================================================== */}
      {/* 2. CAPSULE WARDROBE LADDER & PER-DAY ROTATION                  */}
      {/* ============================================================== */}
      <OutfitPlannerSection trip={trip} targetBagId={selectedBagId} />

      {/* ============================================================== */}
      {/* 3. TRAVEL CASH & DIGITAL PAYMENT ADVISOR                       */}
      {/* ============================================================== */}
      <div className="rounded-3xl border border-purple-200/80 dark:border-purple-900/80 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-50 dark:border-purple-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-200/80 dark:border-emerald-800/80">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>{pick('Cash-or-Card Travel Payment Advisor', 'Guide espèces ou carte par pays', '目的地现金与刷卡支付建议')}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                  {cashProfile.digitalScore}% {pick('Digital Readiness', 'prêt numérique', '电子支付普及度')}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isZh ? (
                  <>适用于 <strong className="text-emerald-700 dark:text-emerald-300">{city || '本次行程'}</strong> 的付款习惯、小费标准与现金准备建议</>
                ) : isFr ? (
                  <>Coutumes de paiement, pourboires et recommandations d’espèces pour <strong className="text-emerald-700 dark:text-emerald-300">{city || 'votre voyage'}</strong></>
                ) : (
                  <>Payment customs, tipping norms, and cash recommendations for <strong className="text-emerald-700 dark:text-emerald-300">{city || 'your trip'}</strong></>
                )}
              </p>
            </div>
          </div>

          <a
            href={lPath('/cash-or-card')}
            className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <span>
              {pick(
                `Browse All ${CASH_OR_CARD_COUNTRY_COUNT} Countries`,
                `Voir les ${CASH_OR_CARD_COUNTRY_COUNT} pays`,
                `浏览全部 ${CASH_OR_CARD_COUNTRY_COUNT} 个国家/地区`
              )}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Quick Verdict Card */}
        <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-3.5">
          <CreditCard className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-xs font-black text-emerald-950 dark:text-emerald-200 uppercase tracking-wide">
              {cashProfile.ratingText}
            </h3>
            <p className="text-xs text-emerald-900/90 dark:text-emerald-200/90 mt-1 leading-relaxed">
              {cashProfile.primaryAdvice}
            </p>
          </div>
        </div>

        {/* Interactive Cash Calculator (Free for all tiers) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                <span>
                  {pick(`Recommended Cash to Bring for ${trip.name}`, `Espèces recommandées pour ${trip.name}`, `${trip.name} 建议随身携带现金总额`)}
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pick(
                  `Calculated for ${tripDays} days · ${trip.familyMembers?.length || 1} traveler(s)`,
                  `Calculé pour ${tripDays} jours · ${trip.familyMembers?.length || 1} voyageur(s)`,
                  `按 ${tripDays} 天 · ${trip.familyMembers?.length || 1} 位旅客计算`
                )}
              </p>
            </div>

            {/* Days input stepper */}
            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className="text-xs font-bold text-slate-500">{pick('Trip Length:', 'Durée :', '行程天数：')}</span>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-700 p-1">
                <button
                  onClick={() => setTripDays((prev) => Math.max(1, prev - 1))}
                  className="w-6 h-6 rounded-lg text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold text-xs cursor-pointer"
                >
                  -
                </button>
                <span className="text-xs font-bold px-2">{tripDays} {pick('days', 'jours', '天')}</span>
                <button
                  onClick={() => setTripDays((prev) => Math.min(30, prev + 1))}
                  className="w-6 h-6 rounded-lg text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold text-xs cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Total Estimated Cash Banner */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {pick('Recommended Total Physical Cash', 'Total recommandé en espèces physiques', '建议准备的现金总额')}
              </span>
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {isZh ? (
                  <>
                    US${totalRecommendedCash} <span className="text-xs font-normal text-slate-400">等值参考</span>
                  </>
                ) : isFr ? (
                  <>
                    {totalRecommendedCash} $ US <span className="text-xs font-normal text-slate-400">équiv. approx.</span>
                  </>
                ) : (
                  <>
                    ${totalRecommendedCash} USD <span className="text-xs font-normal text-slate-400">approx. equivalent</span>
                  </>
                )}
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {isZh ? `约 US$${cashProfile.recommendedDailyCashUSD} / 天` : isFr ? `~${cashProfile.recommendedDailyCashUSD} $ / jour` : `~$${cashProfile.recommendedDailyCashUSD} / day`}
              </span>
              <span className="text-[10px] text-slate-400">{pick('per traveler', 'par voyageur', '每位旅客')}</span>
            </div>
          </div>
        </div>

        {/* Key Insights Grid (Open for all tiers) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-xs font-bold text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5" />
              <span>{pick('Card & Contactless Acceptance', 'Acceptation et sans contact', '刷卡与非接触支付支持')}</span>
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {cashProfile.contactlessSupport}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5" />
              <span>{pick('Tipping Customs & Etiquette', 'Coutumes de pourboire et étiquette', '小费习惯与礼仪')}</span>
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {cashProfile.tippingCustom}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-xs font-bold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
              <Banknote className="w-3.5 h-3.5" />
              <span>{pick('ATM & FX Conversion Strategy', 'Stratégie GAB et conversion de devises', 'ATM 取现与货币结算建议')}</span>
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {cashProfile.atmTips}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{pick('Where Cash is Strictly Mandatory:', 'Où l’argent comptant est strictement obligatoire :', '必须备好现金的场景：')}</span>
            </span>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5 list-disc list-inside">
              {cashProfile.cashMandatoryFor.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          {pick(CASH_OR_CARD_VERIFIED_STAMP.en, CASH_OR_CARD_VERIFIED_STAMP.fr, CASH_OR_CARD_VERIFIED_STAMP.zh)}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. DUTY-FREE & INTERNATIONAL CUSTOMS EXEMPTION GUIDE (PRO)     */}
      {/* ============================================================== */}
      <div className="rounded-3xl border border-indigo-200/80 dark:border-indigo-900/80 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-indigo-50 dark:border-indigo-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-200/80 dark:border-indigo-800/80">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>{pick('International Customs & Duty-Free Exemption Guide', 'Guide des douanes et exemptions hors taxes', '出入境海关与免税额度指南')}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {pick(`Exemption Cap: ${customsIntel.localLimit}`, `Plafond d’exemption : ${customsIntel.localLimit}`, `免税上限：${customsIntel.localLimit}`)}
                </span>
                {!isPro && (
                  <span className="text-[9px] font-black uppercase tracking-wider bg-amber-400 text-purple-950 px-1.5 py-0.2 rounded-md flex items-center gap-0.5 shadow-2xs">
                    <Crown className="w-2.5 h-2.5 fill-purple-950" /> Silver+
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isZh ? (
                  <>计算前往 <strong className="text-indigo-600 dark:text-indigo-300">{city}</strong> 行程的伴手礼采购总额、烟酒限额及海关申报阈值。</>
                ) : isFr ? (
                  <>Suivez la valeur de vos souvenirs, limites d’alcool et seuils fiscaux pour <strong className="text-indigo-600 dark:text-indigo-300">{city}</strong>.</>
                ) : (
                  <>Track personal souvenir values, alcohol limits, and tax thresholds for <strong className="text-indigo-600 dark:text-indigo-300">{city}</strong>.</>
                )}
              </p>
            </div>
          </div>
        </div>

        {!isPro ? (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {pick(`Exemption Cap for ${city}: `, `Plafond d’exemption pour ${city} : `, `${city} 免税上限：`)}
                <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{customsIntel.localLimit}</span>
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {pick('Alcohol:', 'Alcool :', '酒类：')} {customsIntel.alcoholAllowance} · {pick('Tobacco:', 'Tabac :', '烟草：')} {customsIntel.tobaccoAllowance}
              </p>
            </div>
            <button
              onClick={() =>
                openPaywall(
                  pick(
                    `Customs Exemption Guide is unlocked on Silver+ plans. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`,
                    `Le guide d’exemption douanière est débloqué avec Silver+. ${activeTrialCta} — ${activeTrialTerms}`,
                    `出入境海关免税额指南由 Silver+ 方案解锁。${activeTrialCta} — ${activeTrialTerms}`
                  )
                )
              }
              className="h-8 px-3 rounded-xl bg-purple-600 text-white font-bold text-xs uppercase tracking-wider hover:bg-purple-700 cursor-pointer shrink-0"
            >
              {pick('Try 7 days free', 'Essai gratuit 7 jours', '免费试用 7 天')}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Purchase Value Slider */}
            <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/60">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                <span>{pick('Estimated Souvenirs & Goods Purchased:', 'Souvenirs et achats estimés :', '预计伴手礼与购物总值：')}</span>
                <span className="text-sm font-black text-indigo-700 dark:text-indigo-300">
                  {isZh ? `US$${purchasesDeclaredUSD}` : isFr ? `${purchasesDeclaredUSD} $ US` : `$${purchasesDeclaredUSD} USD`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={customsIntel.limitUSD * 1.5}
                step="20"
                value={purchasesDeclaredUSD}
                onChange={(e) => setPurchasesDeclaredUSD(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                <span>{isZh ? 'US$0' : isFr ? '0 $' : '$0'}</span>
                <span>{pick(`Exemption Cap: $${customsIntel.limitUSD}`, `Plafond d’exemption : ${customsIntel.limitUSD} $`, `免税上限：US$${customsIntel.limitUSD}`)}</span>
                <span>{isZh ? `US$${Math.round(customsIntel.limitUSD * 1.5)}` : isFr ? `${Math.round(customsIntel.limitUSD * 1.5)} $` : `$${Math.round(customsIntel.limitUSD * 1.5)}`}</span>
              </div>
              <p className="text-[11px] text-indigo-900/90 dark:text-indigo-200/90 mt-2 font-medium">
                {purchasesDeclaredUSD <= customsIntel.limitUSD
                  ? pick(
                      `✅ Safe! You are $${customsIntel.limitUSD - purchasesDeclaredUSD} under the duty-free customs exemption limit.`,
                      `✅ Conforme ! Vous êtes à ${customsIntel.limitUSD - purchasesDeclaredUSD} $ sous le seuil d’exemption douanière hors taxes.`,
                      `✅ 安全合规范！当前金额低于海关免税上限 US$${customsIntel.limitUSD - purchasesDeclaredUSD}。`
                    )
                  : pick(
                      `⚠️ Over limit by $${purchasesDeclaredUSD - customsIntel.limitUSD}! Declare items at border control to avoid 15-30% duty penalties.`,
                      `⚠️ Dépassement de ${purchasesDeclaredUSD - customsIntel.limitUSD} $ ! Déclarez vos articles à la frontière pour éviter 15 à 30 % de droits de douane.`,
                      `⚠️ 超出限额 US$${purchasesDeclaredUSD - customsIntel.limitUSD}！请在边境主动申报，以免产生 15%–30% 补税及罚款。`
                    )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-slate-900 dark:text-white block">{pick('Duty-Free Alcohol Allowance:', 'Franchise alcool hors taxes :', '免税酒类额度：')}</span>
                <span className="text-slate-600 dark:text-slate-300 text-[11px]">{customsIntel.alcoholAllowance}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-slate-900 dark:text-white block">{pick('Customs Border Advice:', 'Conseil douanier à la frontière :', '边境清关提醒：')}</span>
                <span className="text-slate-600 dark:text-slate-300 text-[11px]">{customsIntel.advice}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 5. SMART JET LAG & CIRCADIAN ADJUSTMENT ADVISOR (PRO)           */}
      {/* ============================================================== */}
      <div className="rounded-3xl border border-indigo-200/80 dark:border-indigo-900/80 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-indigo-50 dark:border-indigo-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-200/80 dark:border-indigo-800/80">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>
                  {pick(
                    isFlight
                      ? 'Jet Lag & Circadian Rhythm Advisor'
                      : isCar
                        ? 'Driver Fatigue & Rest Stop Advisor'
                        : 'Travel Rest & Fatigue Advisor',
                    isFlight
                      ? 'Conseiller décalage horaire et rythme circadien'
                      : isCar
                        ? 'Conseiller fatigue au volant et pauses'
                        : 'Conseiller repos et fatigue de voyage',
                    isFlight
                      ? '时差调整与昼夜节律顾问'
                      : isCar
                        ? '行车防疲劳与休息站规划顾问'
                        : '旅途休息与防疲劳顾问'
                  )}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {pick(
                    isFlight ? 'Circadian Sync' : isCar ? 'Driver Safety' : 'Rest Sync',
                    isFlight ? 'Synchro circadienne' : isCar ? 'Sécurité au volant' : 'Synchro repos',
                    isFlight ? '生物钟同步' : isCar ? '行车安全' : '作息同步'
                  )}
                </span>
                {!isPro && (
                  <span className="text-[9px] font-black uppercase tracking-wider bg-amber-400 text-purple-950 px-1.5 py-0.2 rounded-md flex items-center gap-0.5 shadow-2xs">
                    <Crown className="w-2.5 h-2.5 fill-purple-950" /> Silver+
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pick(
                  isFlight
                    ? `Shift your sleep schedule and beat time zone fatigue before touching down in ${city}.`
                    : isCar
                      ? `Plan restful driving breaks and beat fatigue on your road journey to ${city}.`
                      : `Plan restful transit breaks and stay refreshed on your trip to ${city}.`,
                  isFlight
                    ? `Décalez votre horaire de sommeil et réduisez la fatigue du décalage horaire avant d’atterrir à ${city}.`
                    : isCar
                      ? `Planifiez des pauses reposantes et évitez la fatigue sur votre trajet routier vers ${city}.`
                      : `Planifiez des pauses de transit réparatrices et restez frais durant votre trajet vers ${city}.`,
                  isFlight
                    ? `抵达 ${city} 前提前微调作息时间，减轻跨时区疲劳感。`
                    : isCar
                      ? `在前往 ${city} 的自驾旅程中合理安排服务区休息，避免疲劳驾驶。`
                      : `在前往 ${city} 的途中科学安排休息间隙，保持良好出行状态。`
                )}
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs font-black text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-800/80 px-2.5 py-1 rounded-xl">
              {pick(
                jetLagIntel.direction === 'EAST' ? `+${jetLagIntel.timeDiffHours}h Ahead` : `-${jetLagIntel.timeDiffHours}h Behind`,
                jetLagIntel.direction === 'EAST' ? `+${jetLagIntel.timeDiffHours} h d’avance` : `-${jetLagIntel.timeDiffHours} h de retard`,
                jetLagIntel.direction === 'EAST' ? `快 ${jetLagIntel.timeDiffHours} 小时` : `慢 ${jetLagIntel.timeDiffHours} 小时`
              )}
            </span>
          </div>
        </div>

        {!isPro ? (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white border border-purple-500/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-xs font-black text-white">
                  {pick(
                    isFlight ? 'Circadian Sleep & Caffeine Windows' : isCar ? 'Driver Rest & Caffeine Windows' : 'Travel Rest & Caffeine Windows',
                    isFlight ? 'Fenêtres de sommeil circadien et caféine' : isCar ? 'Fenêtres de repos au volant et caféine' : 'Fenêtres de repos et caféine',
                    isFlight ? '昼夜节律睡眠与咖啡因截止窗口' : isCar ? '行车休息与咖啡因摄入窗口' : '旅途休息与咖啡因窗口'
                  )}
                </p>
                <p className="text-[11px] text-purple-200">
                  {pick(
                    isFlight
                      ? `Avoid fatigue on arrival in ${city} with our scientific sleep shift protocol.`
                      : `Avoid driver fatigue on the road to ${city} with our optimal rest break schedule.`,
                    isFlight
                      ? `Évitez la fatigue à l’arrivée à ${city} grâce à notre protocole scientifique d’ajustement du sommeil.`
                      : `Évitez la fatigue au volant vers ${city} grâce à notre horaire optimal de pauses.`,
                    isFlight
                      ? `通过科学的睡眠节律微调方案，大幅缓解抵达 ${city} 后的时差疲惫。`
                      : `借助科学的途中休整安排，安全前往 ${city}。`
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={() =>
                openPaywall(
                  pick(
                    `${isFlight ? 'Jet Lag & Circadian Rhythm' : isCar ? 'Driver Fatigue & Rest Stop' : 'Travel Rest & Fatigue'} Advisor is unlocked on Silver+ plans. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`,
                    `Le conseiller ${isFlight ? 'décalage horaire et rythme circadien' : isCar ? 'fatigue au volant et pauses' : 'repos et fatigue de voyage'} est débloqué avec Silver+. ${activeTrialCta} — ${activeTrialTerms}`,
                    `${isFlight ? '时差调整与昼夜节律' : isCar ? '行车防疲劳与休息站规划' : '旅途休息与防疲劳'}顾问由 Silver+ 方案解锁。${activeTrialCta} — ${activeTrialTerms}`
                  )
                )
              }
              className="h-8 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-purple-950 font-black text-xs uppercase tracking-wider shrink-0 cursor-pointer shadow-xs"
            >
              {pick('Try 7 days free', 'Essai gratuit 7 jours', '免费试用 7 天')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 space-y-1">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-xs">
                <Coffee className="w-4 h-4" />
                <span>{pick('Caffeine Cutoff Window', 'Heure limite de caféine', '咖啡因饮用截止时段')}</span>
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {jetLagIntel.caffeineCutoff}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {pick(
                  'Caffeine has a 6-hour half-life. Cutting it early allows adenosine receptors to trigger natural sleep.',
                  'La caféine a une demi-vie de 6 heures. L’arrêter tôt permet aux récepteurs d’adénosine d’enclencher le sommeil naturel.',
                  '咖啡因半衰期约 6 小时，提早停止摄入有助于腺苷受体在夜间自然触发睡意。'
                )}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 space-y-1">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs">
                <Sun className="w-4 h-4" />
                <span>{pick('Daylight Exposure Target', 'Cible d’exposition à la lumière', '自然光照接触时段')}</span>
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {jetLagIntel.sunlightWindow}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {pick(
                  'Natural sunlight is the strongest environmental zeitgeber to synchronize your retinal suprachiasmatic nucleus.',
                  'La lumière du jour est le principal synchroniseur naturel de votre horloge biologique.',
                  '自然日光是校准人体视交叉上核主生物钟最有效的环境节律授时因子。'
                )}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 space-y-1">
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-bold text-xs">
                <Clock className="w-4 h-4" />
                <span>{pick('Power Nap & Sleep Rule', 'Règle de sieste éclair et sommeil', '短时小睡与入睡规则')}</span>
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {jetLagIntel.napRule}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {pick(
                  'Naps longer than 25 minutes enter deep slow-wave sleep, causing sleep inertia and ruining nighttime rest.',
                  'Les siestes de plus de 25 minutes entrent en sommeil profond, causant une inertie et nuisant au sommeil nocturne.',
                  '小睡超过 25 分钟会进入深睡眠阶段，导致醒后昏沉并影响当晚夜间睡眠质量。'
                )}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 6. PRE-DEPARTURE TRIP READINESS CHECKLIST (FREE FOR ALL USERS)  */}
      {/* ============================================================== */}
      <div className="rounded-3xl border border-purple-200/80 dark:border-purple-900/80 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-purple-50 dark:border-purple-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 border border-purple-200/80 dark:border-purple-800/80">
              <PlaneTakeoff className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                {pick('Pre-Departure Readiness Checklist', 'Liste de préparation avant le départ', '行前出发准备核对清单')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pick(
                  isFlight
                    ? 'Flight, document, and home security milestones before leaving for the airport.'
                    : isCar
                      ? 'Vehicle, document, and home security milestones before hitting the road.'
                      : isTrain
                        ? 'Rail ticket, document, and home security milestones before leaving for the station.'
                        : isCruise
                          ? 'Embarkation, document, and home security milestones before heading to the port.'
                          : 'Coach ticket, document, and home security milestones before leaving for the terminal.',
                  isFlight
                    ? 'Étapes vol, documents et sécurité du domicile avant de partir pour l’aéroport.'
                    : isCar
                      ? 'Étapes véhicule, documents et sécurité du domicile avant de prendre la route.'
                      : isTrain
                        ? 'Étapes billet de train, documents et sécurité du domicile avant de partir à la gare.'
                        : isCruise
                          ? 'Étapes embarquement, documents et sécurité du domicile avant de partir au port.'
                          : 'Étapes billet d’autocar, documents et sécurité du domicile avant le terminus.',
                  isFlight
                    ? '前往机场前的航班值机、证件检查及居家安全事项核对。'
                    : isCar
                      ? '自驾启程前的车况检查、证件准备及居家安全事项核对。'
                      : isTrain
                        ? '前往火车站前的车票确认、证件及居家安全事项核对。'
                        : isCruise
                          ? '前往邮轮码头前的登船手续、证件及居家安全事项核对。'
                          : '前往客运站前的车票、证件及居家安全事项核对。'
                )}
              </p>
            </div>
          </div>

          <span className="text-xs font-black text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-950 px-2.5 py-1 rounded-xl">
            {pick(
              `${Object.values(prepChecks).filter(Boolean).length} of ${Object.keys(prepChecks).length} Done`,
              `${Object.values(prepChecks).filter(Boolean).length} sur ${Object.keys(prepChecks).length} terminés`,
              `已完成 ${Object.values(prepChecks).filter(Boolean).length} / ${Object.keys(prepChecks).length}`
            )}
          </span>
        </div>

        <div className="space-y-2.5">
          {[
            {
              key: 'passport',
              title: pick(
                isCar ? "Driver's License / ID & Passport Check" : 'Passport Validity > 6 Months',
                isCar ? 'Permis de conduire / pièce d’identité et passeport' : 'Validité du passeport > 6 mois',
                isCar ? '核对驾驶证、身份证件及护照' : '核对护照有效期超过 6 个月'
              ),
              subtitle: pick(
                isCar
                  ? 'Bring your driver’s license, vehicle registration, and passport if crossing borders.'
                  : 'Ensure passport has at least 6 months validity from departure date.',
                isCar
                  ? 'Apportez votre permis de conduire, certificat d’immatriculation et passeport si vous traversez une frontière.'
                  : 'Vérifiez que votre passeport est valide au moins 6 mois après la date de départ.',
                isCar
                  ? '请随身携带驾驶证、行驶证，若需跨境出行请备好护照及签证/入境许可。'
                  : '确认护照有效期自出发之日起仍有至少 6 个月。'
              )
            },
            {
              key: 'checkin',
              title: pick(
                isFlight ? 'Airline Online Check-In (24h Before)' : isCar ? 'Vehicle Safety & Route Inspection' : isTrain ? 'Rail E-Ticket & Seat Check-In' : isCruise ? 'Cruise Terminal Online Check-In' : 'Bus Ticket & Departure Check-In',
                isFlight ? 'Enregistrement en ligne (24 h avant)' : isCar ? 'Inspection sécurité du véhicule et itinéraire' : isTrain ? 'Billet électronique ferroviaire et siège' : isCruise ? 'Enregistrement en ligne terminal croisière' : 'Billet d’autocar et enregistrement',
                isFlight ? '线上值机选座（起飞前 24 小时）' : isCar ? '出发前车况与收费路线检查' : isTrain ? '电子火车票与车厢席位核对' : isCruise ? '邮轮码头线上预登船办理' : '客运车票与检票口确认'
              ),
              subtitle: pick(
                isFlight ? 'Confirm seats, check in online, and avoid gate agent queues.' : isCar ? 'Check tire pressure, fluid levels, and GPS toll route.' : isTrain ? 'Confirm carriage, platform, and seat assignment.' : isCruise ? 'Complete safety manifest and print luggage tags.' : 'Confirm departure bay and luggage stowage limits.',
                isFlight ? 'Confirmez vos sièges, enregistrez-vous en ligne et évitez les files.' : isCar ? 'Vérifiez la pression des pneus, les liquides et l’itinéraire GPS.' : isTrain ? 'Confirmez voiture, quai et numéro de siège.' : isCruise ? 'Complétez le manifeste de sécurité et imprimez les étiquettes.' : 'Confirmez le quai de départ et les limites de bagages.',
                isFlight ? '确认座位并提前办理网上值机，减少机场柜台排队时间。' : isCar ? '检查胎压、油水液位并预先规划导航与收费路段。' : isTrain ? '确认发车月台、车厢号与座位号。' : isCruise ? '填写安全申报单并打印舱房行李挂牌。' : '确认乘车站台及随身/托运行李件数上限。'
              )
            },
            {
              key: 'wallet_pass',
              title: pick(
                isFlight ? 'Save Boarding Pass to Apple/Google Wallet' : isCar ? 'Save Driver & Route Documents to Phone' : isTrain ? 'Save Rail E-Ticket to Apple/Google Wallet' : isCruise ? 'Save Port Boarding Pass to Phone' : 'Save Bus Pass to Apple/Google Wallet',
                isFlight ? 'Enregistrer la carte d’embarquement (Apple/Google Wallet)' : isCar ? 'Enregistrer les documents routiers sur téléphone' : isTrain ? 'Enregistrer le billet de train (Apple/Google Wallet)' : isCruise ? 'Enregistrer la carte d’embarquement portuaire' : 'Enregistrer le billet d’autocar (Apple/Google Wallet)',
                isFlight ? '离线保存电子登机牌截图/航司卡包' : isCar ? '将行车证件与保险照片保存在手机中' : isTrain ? '离线保存电子火车票凭证' : isCruise ? '将邮轮登船证保存至手机离线相册' : '离线保存长途大巴电子车票'
              ),
              subtitle: pick(
                isFlight ? 'Ensures access even with spotty airport Wi-Fi.' : isCar ? 'Keep license, vehicle registration, and roadside assistance handy.' : isTrain ? 'Ensures offline access during underground and mountain transit.' : isCruise ? 'Fast-track through port terminal security lines.' : 'Quick access when boarding bus line.',
                isFlight ? 'Assure l’accès même lorsque le Wi-Fi de l’aéroport est instable.' : isCar ? 'Gardez permis, immatriculation et assistance routière à portée de main.' : isTrain ? 'Garantit l’accès hors ligne dans les tunnels et zones montagneuses.' : isCruise ? 'Passage rapide aux contrôles de sécurité du port.' : 'Accès rapide lors de l’embarquement dans l’autocar.',
                isFlight ? '避免机场 Wi-Fi 或信号较弱时无法刷新登机牌二维码。' : isCar ? '确保驾照、保单与道路救援电话离线随时可查。' : isTrain ? '在地下车站或山区隧道无信号路段也可随时出示车票。' : isCruise ? '快速通过码头安检及登船查验通道。' : '乘车检票时快捷调出电子票凭证。'
              )
            },
            {
              key: 'bank_notify',
              title: pick('Credit Card International Travel Notice', 'Avis de voyage international pour carte de crédit', '向银行报备境外出行与检查境外手续费'),
              subtitle: pick('Notify bank or confirm card has zero foreign transaction fee.', 'Avertissez votre banque ou vérifiez l’absence de frais en devises étrangères.', '通知发卡行避免境外风控锁卡，并优先携带无货币转换费的信用卡。')
            },
            {
              key: 'emergency_cash',
              title: pick(`Withdraw Recommended Cash ($${totalRecommendedCash})`, `Retirer l’argent comptant recommandé (${totalRecommendedCash} $)`, `提前换取建议备用的现金（约 US$${totalRecommendedCash}）`),
              subtitle: pick('Keep emergency local currency in your personal item.', 'Gardez des devises locales d’urgence dans votre article personnel.', '将应急当地现钞妥善放入随身个人物品包中，勿放入托运箱。')
            },
            {
              key: 'offline_maps',
              title: pick('Download Offline Maps for Destination', 'Télécharger les cartes hors ligne de la destination', '提前下载目的地离线地图包'),
              subtitle: pick('Download offline Google Maps for navigation without cellular data.', 'Téléchargez les cartes hors ligne Google Maps pour naviguer sans données cellulaires.', '提前缓存目的地城市离线地图，无蜂窝网络或漫游信号时也能正常导航。')
            },
            {
              key: 'chargers_packed',
              title: pick('Phone & Laptop Chargers in Personal Item', 'Chargeurs téléphone et portable dans l’article personnel', '手机、电脑充电器与充电宝放入随身包'),
              subtitle: pick('Keep chargers accessible in case checked bags are delayed.', 'Gardez vos chargeurs accessibles en cas de retard d’un bagage enregistré.', '锂电池/充电宝严禁托运，且万一托运行李延误，随身电子设备仍可保持满电。')
            },
            {
              key: 'home_security',
              title: pick('Home Security & Thermostat Setup', 'Sécurité du domicile et réglage du thermostat', '出发前检查门窗锁与水电空调'),
              subtitle: pick('Lock all deadbolts, lower AC/heat, and pause mail if needed.', 'Verrouillez les serrures, baissez le chauffage/clim et suspendez le courrier si nécessaire.', '锁好防盗门窗、调低暖气/关闭空调并安排好快递或绿植照料。')
            }
          ].map((item) => {
            const isChecked = prepChecks[item.key] || false;
            return (
              <button
                key={item.key}
                onClick={() => toggleCheck(item.key)}
                className={`w-full p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                  isChecked
                    ? 'bg-purple-50/60 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800'
                    : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-purple-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  isChecked
                    ? 'bg-purple-600 border-purple-600 text-white'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                }`}>
                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-bold ${isChecked ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 7. DESTINATION EMERGENCY & FIRST-RESPONDER FAST CARD (ALL USERS) */}
      {/* ============================================================== */}
      <div className="rounded-3xl border border-rose-200/90 dark:border-rose-900/80 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-rose-50 dark:border-rose-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-200 dark:border-rose-800">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>{pick('Destination Emergency & Consular Safety Guide', 'Guide d’urgence et sécurité consulaire à destination', '目的地紧急求助与安全快查卡')}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                  {pick('Offline Safety', 'Sécurité hors ligne', '离线安全备查')}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isZh ? (
                  <>适用于 <strong className="text-rose-600 dark:text-rose-300">{hasRealDestination ? city : '您的目的地'}</strong> 的已核验紧急号码与援助指南。</>
                ) : isFr ? (
                  <>Numéros d’urgence vérifiés et assistance pour <strong className="text-rose-600 dark:text-rose-300">{hasRealDestination ? city : 'votre destination'}</strong>.</>
                ) : (
                  <>Critical verified numbers and assistance for <strong className="text-rose-600 dark:text-rose-300">{hasRealDestination ? city : 'your destination'}</strong>.</>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5" /> {pick('Police Emergency', 'Urgence police', '紧急报警')}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-rose-600 text-white font-black text-xs">
                {safetyIntel.policeNumber}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              {pick(
                'Free call from any mobile phone, even without active roaming SIM.',
                'Appel gratuit depuis tout téléphone mobile, même sans forfait d’itinérance actif.',
                '任何手机均可免费拨打紧急报警电话，即使未开通国际漫游套餐也可接通。'
              )}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5" /> {pick('Ambulance & Medical', 'Ambulance et urgence médicale', '急救与救护车')}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-rose-600 text-white font-black text-xs">
                {safetyIntel.ambulanceNumber}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              {pick(
                'Paramedic emergency response and emergency medical dispatch.',
                'Intervention paramédicale et répartition médicale d’urgence.',
                '紧急救护车调度与院前急救响应专线。'
              )}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> {safetyIntel.assistanceLabel}
              </span>
              <span className="text-xs font-black text-slate-800 dark:text-slate-200">
                {safetyIntel.assistanceNumber}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              {safetyIntel.assistanceNotes}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
