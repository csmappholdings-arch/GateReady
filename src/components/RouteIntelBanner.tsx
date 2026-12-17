import React, { useState } from 'react';
import { Trip } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatLocalizedLocation } from '../data/transitStationsData';
import { 
  Zap, 
  Coins, 
  Plane, 
  ArrowRight, 
  AlertCircle, 
  Sparkles, 
  Clock, 
  PhoneCall, 
  MapPin, 
  Edit3, 
  Check, 
  Info,
  CreditCard,
  Compass,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { AirportCitySearchInput } from './AirportCitySearchInput';

interface RouteIntelBannerProps {
  trip: Trip;
}

interface CountryElectricalIntel {
  country: string;
  plugTypes: string[];
  voltage: string;
  frequency: string;
  currencyCode: string;
  currencyName: string;
  currencySymbol: string;
  cardAcceptance: string;
  tippingEtiquette: string;
  emergencyNumber: string;
  timezoneOffsetVsUS: string;
}

const REGION_INTEL: Record<string, CountryElectricalIntel> = {
  uk: {
    country: 'United Kingdom',
    plugTypes: ['Type G (3 rectangular pins)'],
    voltage: '230V',
    frequency: '50Hz',
    currencyCode: 'GBP',
    currencyName: 'British Pound',
    currencySymbol: '£',
    cardAcceptance: 'Nearly 100% cashless. Contactless tap-to-pay (Apple/Google Pay) is standard everywhere, including London Underground and black cabs.',
    tippingEtiquette: '10%–12.5% discretionary service charge is often added to restaurant bills. Tipping bartenders is uncommon.',
    emergencyNumber: '999 or 112',
    timezoneOffsetVsUS: '+5 hours ahead of US Eastern'
  },
  japan: {
    country: 'Japan',
    plugTypes: ['Type A (2 flat prongs)'],
    voltage: '100V',
    frequency: '50/60Hz',
    currencyCode: 'JPY',
    currencyName: 'Japanese Yen',
    currencySymbol: '¥',
    cardAcceptance: 'Cards widely accepted at hotels and major shops, but cash (¥10,000–¥20,000) is essential for ramen ticket kiosks, temple shrines, and rural buses. Use 7-Eleven ATMs for low fees.',
    tippingEtiquette: 'Strictly NO tipping. Good service is standard and attempting to tip can cause awkwardness or confusion.',
    emergencyNumber: '110 (Police) / 119 (Fire & Ambulance)',
    timezoneOffsetVsUS: '+13 hours ahead of US Eastern (crosses International Date Line)'
  },
  europe: {
    country: 'European Union (France, Germany, Italy, Spain)',
    plugTypes: ['Type C (Europlug 2 round pins)', 'Type F (Schuko)'],
    voltage: '230V',
    frequency: '50Hz',
    currencyCode: 'EUR',
    currencyName: 'Euro',
    currencySymbol: '€',
    cardAcceptance: 'Cards and contactless widely accepted in cities. Small cash (€20–€50) recommended for public restrooms (which often charge €0.50–€1.00) and small bakeries.',
    tippingEtiquette: 'Service is included (service compris). Rounding up or leaving 5%–10% for good service is standard, not obligatory.',
    emergencyNumber: '112 (Universal EU Emergency Number)',
    timezoneOffsetVsUS: '+6 hours ahead of US Eastern'
  },
  us: {
    country: 'United States',
    plugTypes: ['Type A (2 flat pins)', 'Type B (3 pins with ground)'],
    voltage: '120V',
    frequency: '60Hz',
    currencyCode: 'USD',
    currencyName: 'US Dollar',
    currencySymbol: '$',
    cardAcceptance: 'Near universal card acceptance. Credit cards with tap-to-pay or chip are expected.',
    tippingEtiquette: '18%–22% customary on dining, $1–$2 per drink at bars, $2–$5 per bag for skycaps/bellhops.',
    emergencyNumber: '911',
    timezoneOffsetVsUS: 'Domestic US (ET, CT, MT, PT)'
  },
  canada: {
    country: 'Canada',
    plugTypes: ['Type A (2 flat pins)', 'Type B (3 pins with ground)'],
    voltage: '120V',
    frequency: '60Hz',
    currencyCode: 'CAD',
    currencyName: 'Canadian Dollar',
    currencySymbol: '$',
    cardAcceptance: 'Virtually cashless; tap-to-pay accepted everywhere from transit to coffee shops.',
    tippingEtiquette: '15%–20% standard on dining and taxi rides.',
    emergencyNumber: '911',
    timezoneOffsetVsUS: 'Similar time zones to US'
  },
  mexico: {
    country: 'Mexico',
    plugTypes: ['Type A (2 flat pins)', 'Type B (3 pins with ground)'],
    voltage: '127V',
    frequency: '60Hz',
    currencyCode: 'MXN',
    currencyName: 'Mexican Peso',
    currencySymbol: '$',
    cardAcceptance: 'Cards accepted at resorts and sit-down restaurants. Carry 500–1,000 pesos in cash for street food, tolls, and tips. Decline ATM dynamic currency conversion.',
    tippingEtiquette: '10%–15% (propina) is customary for table service and tour guides.',
    emergencyNumber: '911',
    timezoneOffsetVsUS: 'CST / MST depending on state'
  },
  australia: {
    country: 'Australia & New Zealand',
    plugTypes: ['Type I (2 or 3 flat angled pins)'],
    voltage: '230V',
    frequency: '50Hz',
    currencyCode: 'AUD',
    currencyName: 'Australian Dollar',
    currencySymbol: '$',
    cardAcceptance: 'Completely cashless society. Tap-to-pay everywhere; card surcharges of 1%–1.5% are common and legally disclosed.',
    tippingEtiquette: 'Tipping is not customary or expected because hospitality staff are paid full living wages. Rounding up is appreciated.',
    emergencyNumber: '000 (Australia) or 111 (New Zealand)',
    timezoneOffsetVsUS: '+14 to +16 hours ahead of US Eastern'
  }
};

const POPULAR_AIRPORTS = [
  { city: 'New York (JFK)', country: 'us' },
  { city: 'London (LHR)', country: 'uk' },
  { city: 'Tokyo (HND)', country: 'japan' },
  { city: 'Paris (CDG)', country: 'europe' },
  { city: 'Rome (FCO)', country: 'europe' },
  { city: 'Los Angeles (LAX)', country: 'us' },
  { city: 'Cancun (CUN)', country: 'mexico' },
  { city: 'Sydney (SYD)', country: 'australia' },
  { city: 'Toronto (YYZ)', country: 'canada' },
  { city: 'Chicago (ORD)', country: 'us' }
];

const REGION_INTEL_FR: Record<string, CountryElectricalIntel> = {
  uk: {
    country: 'Royaume-Uni',
    plugTypes: ['Type G (3 broches rectangulaires)'],
    voltage: '230 V',
    frequency: '50 Hz',
    currencyCode: 'GBP',
    currencyName: 'Livre sterling',
    currencySymbol: '£',
    cardAcceptance: 'Presque 100 % sans espèces. Le paiement sans contact (Apple/Google Pay) est accepté partout, y compris dans le métro et les taxis de Londres.',
    tippingEtiquette: 'Des frais de service facultatifs de 10 à 12,5 % sont souvent ajoutés au restaurant. Le pourboire au bar est rare.',
    emergencyNumber: '999 ou 112',
    timezoneOffsetVsUS: '+5 heures par rapport à l’heure de l’Est (HE)'
  },
  japan: {
    country: 'Japon',
    plugTypes: ['Type A (2 fiches plates)'],
    voltage: '100 V',
    frequency: '50/60 Hz',
    currencyCode: 'JPY',
    currencyName: 'Yen japonais',
    currencySymbol: '¥',
    cardAcceptance: 'Cartes acceptées dans les hôtels et grands magasins, mais l’argent comptant (10 000–20 000 ¥) reste essentiel pour les bornes de ramen, sanctuaires et autobus ruraux. Utilisez les guichets 7-Eleven.',
    tippingEtiquette: 'Aucun pourboire. Un service impeccable est la norme et laisser un pourboire peut causer de la confusion.',
    emergencyNumber: '110 (Police) / 119 (Pompiers et ambulance)',
    timezoneOffsetVsUS: '+13 heures par rapport à l’heure de l’Est (HE)'
  },
  europe: {
    country: 'Union européenne (France, Allemagne, Italie, Espagne)',
    plugTypes: ['Type C (Europlug 2 broches rondes)', 'Type F (Schuko)'],
    voltage: '230 V',
    frequency: '50 Hz',
    currencyCode: 'EUR',
    currencyName: 'Euro',
    currencySymbol: '€',
    cardAcceptance: 'Cartes et paiement sans contact largement acceptés en ville. Gardez un peu de monnaie (20–50 €) pour les toilettes publiques (0,50–1,00 €) et petites boulangeries.',
    tippingEtiquette: 'Le service est compris. Arrondir la note ou laisser 5 à 10 % pour un excellent service est apprécié sans être obligatoire.',
    emergencyNumber: '112 (Numéro d’urgence européen universel)',
    timezoneOffsetVsUS: '+6 heures par rapport à l’heure de l’Est (HE)'
  },
  us: {
    country: 'États-Unis',
    plugTypes: ['Type A (2 broches plates)', 'Type B (3 broches avec terre)'],
    voltage: '120 V',
    frequency: '60 Hz',
    currencyCode: 'USD',
    currencyName: 'Dollar américain',
    currencySymbol: '$',
    cardAcceptance: 'Acceptation quasi universelle des cartes avec puce ou sans contact.',
    tippingEtiquette: '18 à 22 % habituels au restaurant, 1–2 $ par verre au bar, 2–5 $ par bagage pour les porteurs.',
    emergencyNumber: '911',
    timezoneOffsetVsUS: 'Fuseaux horaires américains (HE, HC, HR, HP)'
  },
  canada: {
    country: 'Canada',
    plugTypes: ['Type A (2 broches plates)', 'Type B (3 broches avec terre)'],
    voltage: '120 V',
    frequency: '60 Hz',
    currencyCode: 'CAD',
    currencyName: 'Dollar canadien',
    currencySymbol: '$',
    cardAcceptance: 'Presque sans espèces ; le paiement sans contact est accepté partout, du transport en commun aux cafés.',
    tippingEtiquette: '15 à 20 % habituels au restaurant et en taxi.',
    emergencyNumber: '911',
    timezoneOffsetVsUS: 'Fuseaux horaires similaires aux États-Unis'
  },
  mexico: {
    country: 'Mexique',
    plugTypes: ['Type A (2 broches plates)', 'Type B (3 broches avec terre)'],
    voltage: '127 V',
    frequency: '60 Hz',
    currencyCode: 'MXN',
    currencyName: 'Peso mexicain',
    currencySymbol: '$',
    cardAcceptance: 'Cartes acceptées dans les complexes et restaurants. Gardez 500–1 000 pesos en espèces pour la cuisine de rue, les péages et pourboires. Refusez la conversion dynamique aux guichets.',
    tippingEtiquette: '10 à 15 % (propina) habituels au restaurant et pour les guides.',
    emergencyNumber: '911',
    timezoneOffsetVsUS: 'Heure du Centre / des Rocheuses selon l’État'
  },
  australia: {
    country: 'Australie et Nouvelle-Zélande',
    plugTypes: ['Type I (2 ou 3 broches plates inclinées)'],
    voltage: '230 V',
    frequency: '50 Hz',
    currencyCode: 'AUD',
    currencyName: 'Dollar australien',
    currencySymbol: '$',
    cardAcceptance: 'Société presque entièrement sans espèces. Paiement sans contact partout ; des frais de carte de 1 à 1,5 % sont courants et affichés.',
    tippingEtiquette: 'Le pourboire n’est ni attendu ni habituel. Arrondir la facture est apprécié.',
    emergencyNumber: '000 (Australie) ou 111 (Nouvelle-Zélande)',
    timezoneOffsetVsUS: '+14 à +16 heures par rapport à l’heure de l’Est (HE)'
  }
};

const REGION_INTEL_ZH: Record<string, CountryElectricalIntel> = {
  uk: {
    country: '英国',
    plugTypes: ['Type G（英标三方脚插头）'],
    voltage: '230 V',
    frequency: '50 Hz',
    currencyCode: 'GBP',
    currencyName: '英镑',
    currencySymbol: '£',
    cardAcceptance: '几乎 100% 无现金社会。非接触式刷卡/手机闪付（Apple/Google Pay）随处通用，包括伦敦地铁与出租车。',
    tippingEtiquette: '餐厅账单常自动加收 10%–12.5% 建议服务费；酒吧吧台一般无需给小费。',
    emergencyNumber: '999 或 112',
    timezoneOffsetVsUS: '比北美东部时间（ET）快 5 小时'
  },
  japan: {
    country: '日本',
    plugTypes: ['Type A（两孔扁平插头）'],
    voltage: '100 V',
    frequency: '50/60 Hz',
    currencyCode: 'JPY',
    currencyName: '日元',
    currencySymbol: '¥',
    cardAcceptance: '酒店和大型商场普遍支持刷卡，但拉面售票机、寺庙神社与乡村巴士仍需准备现金（约 ¥10,000–¥20,000）。推荐使用 7-Eleven ATM 取现，手续费较低。',
    tippingEtiquette: '严禁给小费。优质服务是当地常态，强行给小费反而会让店员感到尴尬。',
    emergencyNumber: '110（报警）/ 119（火警与急救）',
    timezoneOffsetVsUS: '比北美东部时间（ET）快 13 小时（跨越国际日期变更线）'
  },
  europe: {
    country: '欧盟（法国、德国、意大利、西班牙等）',
    plugTypes: ['Type C（欧标两圆脚插头）', 'Type F（德标两圆脚带接地）'],
    voltage: '230 V',
    frequency: '50 Hz',
    currencyCode: 'EUR',
    currencyName: '欧元',
    currencySymbol: '€',
    cardAcceptance: '城市内刷卡和移动闪付广泛普及。建议随身备 €20–€50 零钱现金，以应付公共洗手间（€0.50–€1.00）和小面包店消费。',
    tippingEtiquette: '账单已包含服务费。服务满意时可取整或酌情留 5%–10%，并非强制。',
    emergencyNumber: '112（欧盟通用急救电话）',
    timezoneOffsetVsUS: '比北美东部时间（ET）快 6 小时'
  },
  us: {
    country: '美国',
    plugTypes: ['Type A（两孔扁平插头）', 'Type B（三孔接地插头）'],
    voltage: '120 V',
    frequency: '60 Hz',
    currencyCode: 'USD',
    currencyName: '美元',
    currencySymbol: '$',
    cardAcceptance: '几乎全面受理信用卡与借记卡，支持芯片与非接触式闪付。',
    tippingEtiquette: '堂食餐厅通常需付 18%–22% 小费，酒吧每杯 $1–$2，酒店或机场行李员每件行李 $2–$5。',
    emergencyNumber: '911',
    timezoneOffsetVsUS: '美国本土时区（东部 / 中部 / 山地 / 太平洋）'
  },
  canada: {
    country: '加拿大',
    plugTypes: ['Type A（两孔扁平插头）', 'Type B（三孔接地插头）'],
    voltage: '120 V',
    frequency: '60 Hz',
    currencyCode: 'CAD',
    currencyName: '加元',
    currencySymbol: '$',
    cardAcceptance: '高度无现金化；公共交通、咖啡店与商铺几乎全面支持闪付。',
    tippingEtiquette: '餐厅堂食与出租车通常为 15%–20%。',
    emergencyNumber: '911',
    timezoneOffsetVsUS: '与美国本土时区相近'
  },
  mexico: {
    country: '墨西哥',
    plugTypes: ['Type A（两孔扁平插头）', 'Type B（三孔接地插头）'],
    voltage: '127 V',
    frequency: '60 Hz',
    currencyCode: 'MXN',
    currencyName: '墨西哥比索',
    currencySymbol: '$',
    cardAcceptance: '度假村及正餐餐厅可刷卡；街头小吃、高速费与小费建议备好 500–1,000 比索现金。ATM 取现时请拒绝动态货币转换（DCC）。',
    tippingEtiquette: '餐厅桌边服务及导游通常习惯给 10%–15%（propina）。',
    emergencyNumber: '911',
    timezoneOffsetVsUS: '按州分属中部/山地时间'
  },
  australia: {
    country: '澳大利亚与新西兰',
    plugTypes: ['Type I（澳标八字扁脚插头）'],
    voltage: '230 V',
    frequency: '50 Hz',
    currencyCode: 'AUD',
    currencyName: '澳元',
    currencySymbol: '$',
    cardAcceptance: '几乎全面无现金支付。各地均可闪付，商户加收 1%–1.5% 刷卡手续费属合规常态。',
    tippingEtiquette: '不期待也不强制小费（服务业薪资已包含劳务报酬），酌情凑整即可。',
    emergencyNumber: '000（澳大利亚）或 111（新西兰）',
    timezoneOffsetVsUS: '比北美东部时间（ET）快 14 至 16 小时'
  }
};

export const RouteIntelBanner: React.FC<RouteIntelBannerProps> = ({ trip }) => {
  const { updateTripDetails } = usePacking();
  const { lang, isFr, isZh } = useLanguage();

  const isFlight = !trip.travelType || trip.travelType === 'PLANE';
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isEditingRoute, setIsEditingRoute] = useState(false);
  const [originInput, setOriginInput] = useState(trip.originCity || (isFlight ? 'New York (JFK)' : 'New York, NY'));
  const [destInput, setDestInput] = useState(trip.destinationCity || (isFlight ? 'London (LHR)' : 'London, UK'));

  // Infer origin and destination country keys (accent-insensitive)
  const getCountryKey = (text: string): string => {
    const t = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (t.includes('london') || t.includes('londres') || t.includes('伦敦') || t.includes('uk') || t.includes('英国') || t.includes('heathrow') || t.includes('gatwick') || t.includes('edinburgh')) return 'uk';
    if (t.includes('tokyo') || t.includes('东京') || t.includes('japan') || t.includes('日本') || t.includes('osaka') || t.includes('kyoto') || t.includes('haneda') || t.includes('narita')) return 'japan';
    if (t.includes('paris') || t.includes('巴黎') || t.includes('rome') || t.includes('罗马') || t.includes('france') || t.includes('italy') || t.includes('spain') || t.includes('europe') || t.includes('germany') || t.includes('amsterdam')) return 'europe';
    if (t.includes('mexico') || t.includes('墨西哥') || t.includes('cancun') || t.includes('坎昆') || t.includes('cabo')) return 'mexico';
    if (t.includes('australia') || t.includes('悉尼') || t.includes('sydney') || t.includes('melbourne') || t.includes('auckland') || t.includes('zealand')) return 'australia';
    if (t.includes('toronto') || t.includes('多伦多') || t.includes('canada') || t.includes('加拿大') || t.includes('vancouver') || t.includes('montreal')) return 'canada';
    return 'us';
  };

  const originKey = getCountryKey(originInput);
  const destKey = getCountryKey(destInput);

  const activeIntelMap = isZh ? REGION_INTEL_ZH : isFr ? REGION_INTEL_FR : REGION_INTEL;
  const originIntel = activeIntelMap[originKey] || activeIntelMap['us'];
  const destIntel = activeIntelMap[destKey] || activeIntelMap['uk'];

  const isCrossBorder = originKey !== destKey;
  const isDifferentVoltage = originIntel.voltage !== destIntel.voltage;

  const handleSaveRoute = (e: React.FormEvent) => {
    e.preventDefault();
    updateTripDetails(trip.id, {
      originCity: originInput.trim(),
      destinationCity: destInput.trim()
    });
    setIsEditingRoute(false);
  };

  return (
    <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-4 sm:p-5 mb-4 shadow-sm border border-purple-800/80 transition-all">
      {/* Route Header Bar (Collapsible Toggle) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div 
          className="flex items-center gap-3 cursor-pointer select-none flex-1 min-w-0"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-xs flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-amber-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-300">
                {isZh ? '航线情报与电源插头' : isFr ? 'Infos d’itinéraire et prises électriques' : 'Route Intel & Electrical Plugs'}
              </span>
              {isCrossBorder ? (
                <span className="text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.2 rounded-full">
                  {isZh ? '国际航线' : isFr ? 'International' : 'International'} • {destIntel.plugTypes[0]?.split(/[（(]/)[0].trim()} {destIntel.voltage}
                </span>
              ) : (
                <span className="text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.2 rounded-full">
                  {isZh ? `国内航线 (${destIntel.currencyCode})` : isFr ? `Trajet intérieur (${destIntel.currencyCode})` : `Domestic Route (${destIntel.currencyCode})`}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm sm:text-base font-extrabold mt-0.5 truncate">
              <span>{formatLocalizedLocation(originInput, lang)}</span>
              <ArrowRight className="w-4 h-4 text-purple-300 shrink-0" />
              <span className="text-amber-300">{formatLocalizedLocation(destInput, lang)}</span>
              <span className="text-xs font-normal text-purple-300 hidden md:inline">• {destIntel.country}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={() => {
              setIsCollapsed(false);
              setIsEditingRoute(!isEditingRoute);
            }}
            className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-white/10"
          >
            <Edit3 className="w-3 h-3 text-purple-300" />
            <span>{isZh ? '航线' : isFr ? 'Itinéraire' : 'Route'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 px-3 rounded-xl bg-purple-600/40 hover:bg-purple-600/60 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer border border-purple-400/30"
          >
            <span>
              {isCollapsed
                ? (isZh ? '展开详情' : isFr ? 'Afficher les détails' : 'Show Details')
                : (isZh ? '收起' : isFr ? 'Réduire' : 'Collapse')}
            </span>
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="mt-4 pt-4 border-t border-white/10 space-y-4 animate-in fade-in duration-150">

      {/* Interactive Route Editor Popover */}
      {isEditingRoute && (
        <form onSubmit={handleSaveRoute} className="mt-4 p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3 animate-in fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-purple-200 mb-1">
                {isZh
                  ? isFlight ? '出发地（始发机场 / 城市）' : '出发地（始发城市）'
                  : isFr
                    ? isFlight ? 'Départ (Aéroport / Ville d’origine)' : 'Départ (Ville d’origine)'
                    : isFlight ? 'Flying From (Origin Airport / City)' : 'Departing From (Origin City)'}
              </label>
              <input
                type="text"
                value={originInput}
                onChange={(e) => setOriginInput(e.target.value)}
                placeholder={isZh ? (isFlight ? '例如：多伦多 (YYZ) 或 上海' : '例如：蒙特利尔 或 温哥华') : isFr ? (isFlight ? 'ex. Montréal (YUL) ou Toronto' : 'ex. Montréal ou Québec') : (isFlight ? 'e.g. New York (JFK) or Chicago' : 'e.g. New York or Chicago')}
                className="w-full h-9 px-3 text-xs rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-hidden focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-amber-200 mb-1">
                {isZh
                  ? isFlight ? '目的地（到达机场 / 城市）' : trip.travelType === 'CRUISE' ? '目的地（港口 / 城市）' : '目的地城市'
                  : isFr
                    ? isFlight ? 'Destination (Aéroport / Ville d’arrivée)' : trip.travelType === 'CRUISE' ? 'Destination (Port / Ville)' : 'Ville de destination'
                    : isFlight ? 'Destination (Arrival Airport / City)' : trip.travelType === 'CRUISE' ? 'Destination (Port / City)' : 'Destination City'}
              </label>
              <input
                type="text"
                value={destInput}
                onChange={(e) => setDestInput(e.target.value)}
                placeholder={isZh ? (isFlight ? '例如：伦敦 (LHR) 或 东京' : '例如：伦敦 或 东京') : isFr ? (isFlight ? 'ex. Londres (LHR) ou Paris' : 'ex. Londres ou Tokyo') : (isFlight ? 'e.g. London (LHR) or Tokyo' : 'e.g. London or Tokyo')}
                className="w-full h-9 px-3 text-xs rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-hidden focus:border-amber-400"
              />
            </div>
          </div>

          {/* Quick Destination Preset Chips */}
          <div>
            <span className="text-[10px] text-purple-200/80 font-semibold block mb-1.5">
              {isZh ? '热门目的地快捷选择：' : isFr ? 'Destinations populaires :' : 'Popular Destination Presets:'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_AIRPORTS.map((apt, idx) => {
                const rawDisplayCity = isFlight ? apt.city : apt.city.replace(/\s*\([A-Z]{3}\)/, '');
                const displayCity = formatLocalizedLocation(rawDisplayCity, lang);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setDestInput(displayCity)}
                    className="px-2.5 py-1 rounded-lg text-[11px] bg-white/10 hover:bg-purple-600/60 border border-white/10 transition-colors cursor-pointer"
                  >
                    {displayCity}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsEditingRoute(false)}
              className="h-8 px-3 rounded-xl text-xs text-white/70 hover:text-white cursor-pointer"
            >
              {isZh ? '取消' : isFr ? 'Annuler' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="h-8 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs cursor-pointer shadow-xs"
            >
              {isZh ? '更新信息栏' : isFr ? 'Mettre à jour la barre' : 'Update Intel Bar'}
            </button>
          </div>
        </form>
      )}

      {/* Route Intel Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4">
        {/* Card 1: Power Adapter Brick & Voltage */}
        <div className="p-4 rounded-2xl bg-white/10 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                {isZh ? '转换插头与电压' : isFr ? 'Adaptateur et tension' : 'Power Converter Brick'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-white font-mono">
                {destIntel.voltage} / {destIntel.frequency}
              </span>
            </div>

            <p className="text-xs font-bold text-white">
              {isCrossBorder ? (
                <>
                  {isZh ? '请准备：' : isFr ? 'À emporter :' : 'Pack:'}{' '}
                  <span className="text-amber-300">{destIntel.plugTypes.join(', ')}</span>
                </>
              ) : (
                isZh ? '本地插座直接兼容（无需转换插头）' : isFr ? 'Prises locales compatibles (aucun adaptateur requis)' : 'Standard Home Plugs Compatible (No Adapter Needed)'
              )}
            </p>

            <p className="text-[11px] text-purple-200/90 mt-1.5 leading-relaxed">
              {isDifferentVoltage ? (
                <span className="text-amber-200">
                  {isZh
                    ? `⚠️ 电压不同（${originIntel.voltage} 对比 ${destIntel.voltage}）。手机与笔记本通常原生支持 110–240 V 宽电压，但吹风机、卷发棒或剃须刀务必确认是否支持双电压。`
                    : isFr
                      ? `⚠️ Différence de tension (${originIntel.voltage} vs ${destIntel.voltage}). Les téléphones et portables gèrent le 110–240 V, mais vérifiez sèche-cheveux, fers ou rasoirs.`
                      : `⚠️ Voltage difference (${originIntel.voltage} vs ${destIntel.voltage}). Phones and laptops handle 110V–240V natively, but verify hair dryers, curling irons, or shavers are dual-voltage!`}
                </span>
              ) : (
                isZh
                  ? '支持宽电压的电子设备（手机、笔记本电脑、平板、相机）无需变压器即可使用。'
                  : isFr
                    ? 'Les appareils bitension (téléphones, ordinateurs portables, tablettes, appareils photo) fonctionnent sans transformateur.'
                    : 'Dual-voltage electronics (smartphones, laptops, iPads, cameras) work without a voltage transformer.'
              )}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-white/10 text-[10px] text-purple-200/70">
            {isZh ? '当地紧急电话：' : isFr ? 'Numéro d’urgence :' : 'Emergency Dialing:'} <strong className="text-white">{destIntel.emergencyNumber}</strong>
          </div>
        </div>

        {/* Card 2: Local Currency & Payment Culture */}
        <div className="p-4 rounded-2xl bg-white/10 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-emerald-400" />
                {isZh ? '当地货币与支付习惯' : isFr ? 'Devise locale et paiements' : 'Local Currency & Pay'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono">
                {destIntel.currencyCode} ({destIntel.currencySymbol})
              </span>
            </div>

            <p className="text-xs font-bold text-white">
              {destIntel.currencyName} ({destIntel.currencyCode})
            </p>

            <p className="text-[11px] text-purple-200/90 mt-1.5 leading-relaxed">
              {destIntel.cardAcceptance}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-white/10 text-[10px] text-purple-200/70">
            {isZh
              ? '贴士：刷卡终端结账时请始终选择「以当地货币结算」，可避免 3%–5% 的动态汇率加价。'
              : isFr
                ? 'Astuce : choisissez toujours de « Payer en devise locale » au terminal pour éviter 3 à 5 % de majoration de change.'
                : 'Pro Tip: Always select "Pay in Local Currency" at checkout to avoid 3–5% card terminal markups.'}
          </div>
        </div>

        {/* Card 3: Tipping Etiquette & Jet Lag Strategy */}
        <div className="p-4 rounded-2xl bg-white/10 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-sky-400" />
                {isZh ? '小费礼仪与时差' : isFr ? 'Pourboires et décalage horaire' : 'Tipping & Jet Lag'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-300">
                {isZh ? '当地常识' : isFr ? 'Infos culture' : 'Culture Intel'}
              </span>
            </div>

            <p className="text-xs font-bold text-white">
              {isZh ? '小费习惯：' : isFr ? 'Pourboire :' : 'Tipping:'} {destIntel.tippingEtiquette}
            </p>

            <p className="text-[11px] text-purple-200/90 mt-1.5 leading-relaxed">
              <strong>{isZh ? '时区：' : isFr ? 'Fuseau horaire :' : 'Time Zone:'}</strong> {destIntel.timezoneOffsetVsUS}{' '}
              {isZh
                ? '途中注意补充水分、抵达后合理安排节奏，并多晒早晨自然光以尽快调整生物钟。'
                : isFr
                  ? 'Restez bien hydraté, dosez votre rythme à l’arrivée et profitez de la lumière du matin pour recalibrer votre horloge.'
                  : 'Stay hydrated, pace yourself on arrival, and seek direct morning sunlight to reset your circadian rhythm.'}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-white/10 text-[10px] text-purple-200/70">
            {isZh
              ? isFlight
                ? '行李安全：严禁将充电宝或锂电池放入托运行李！'
                : '随身用电：请将便携充电宝放在随身日用背包中以便随时取用。'
              : isFr
                ? isFlight
                  ? 'Bagages : ne placez jamais de batterie externe ou d’accumulateur au lithium en bagage enregistré !'
                  : 'Énergie : gardez vos batteries portatives accessibles dans votre sac de jour ou en cabine.'
                : isFlight
                  ? 'Baggage: Never pack power banks or lithium items in checked bags!'
                  : 'Power Note: Keep portable battery banks accessible in your daypack or cabin.'}
          </div>
        </div>
      </div>
    </div>
  )}
</div>
  );
};
