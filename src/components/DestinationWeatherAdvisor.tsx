import React, { useState } from 'react';
import { Trip, Bag } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatLocalizedLocation } from '../data/transitStationsData';
import { 
  CloudSun, 
  CloudRain, 
  Sun, 
  Snowflake, 
  Check, 
  Plus, 
  MapPin, 
  Shirt,
  ChevronDown,
  ChevronUp,
  Info
} from 'lucide-react';
import { AirportCitySearchInput } from './AirportCitySearchInput';

interface DestinationWeatherAdvisorProps {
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

interface PackingRecommendation {
  name: string;
  category: 'Clothing' | 'Outerwear' | 'Accessories' | 'Toiletries';
  why: string;
  priority: 'REQUIRED' | 'RECOMMENDED' | 'OPTIONAL';
}

export const DestinationWeatherAdvisor: React.FC<DestinationWeatherAdvisorProps> = ({ trip }) => {
  const { updateTripDetails, addItemToBag, selectedBagId, tempUnit, setTempUnit } = usePacking();
  const { lang, isFr, isZh } = useLanguage();
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isEditingDestination, setIsEditingDestination] = useState(false);
  const [destinationInput, setDestinationInput] = useState(trip.destinationCity || '');
  const [addedItemNames, setAddedItemNames] = useState<Set<string>>(new Set());

  const handleSaveDestination = (e: React.FormEvent) => {
    e.preventDefault();
    if (destinationInput.trim()) {
      updateTripDetails(trip.id, { destinationCity: destinationInput.trim() });
      setIsEditingDestination(false);
    }
  };

  const rawCity = trip.destinationCity?.trim();
  const hasDestination = Boolean(rawCity && rawCity.length > 1);
  const city = hasDestination
    ? formatLocalizedLocation(rawCity!, lang)
    : (isZh ? '未设置目的地' : isFr ? 'Destination non définie' : 'Destination Not Set');

  if (!hasDestination) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-purple-100 dark:border-purple-950/60 shadow-xs p-4 sm:p-5 mb-4 transition-all">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20">
              <CloudSun className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300 block">
                {isZh ? '目的地气候与穿搭打包建议' : isFr ? 'Climat de la destination et conseils vestimentaires' : 'Destination Climate & Clothing Advisor'}
              </span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {isZh ? '添加目的地以查看季节性气候参考与穿衣建议' : isFr ? 'Ajoutez une destination pour voir les conseils climatiques saisonniers' : 'Add a destination to see seasonal climate advice'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isZh
                  ? '设置目的地城市即可查看月度历年气候常态与穿衣打包建议。'
                  : isFr
                  ? 'Indiquez une ville de destination pour consulter les normales climatiques mensuelles et les conseils vestimentaires.'
                  : 'Set a destination city to view monthly seasonal climate norms and clothing packing advice.'}
              </p>
            </div>
          </div>

          <div>
            {!isEditingDestination ? (
              <button
                type="button"
                onClick={() => setIsEditingDestination(true)}
                className="h-9 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isZh ? '添加目的地' : isFr ? 'Ajouter une destination' : 'Add Destination'}</span>
              </button>
            ) : (
              <form onSubmit={handleSaveDestination} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder={isZh ? '如：伦敦、东京、迈阿密' : isFr ? 'ex. Londres, Tokyo, Miami' : 'e.g. London, Tokyo, Miami'}
                  value={destinationInput}
                  onChange={(e) => setDestinationInput(e.target.value)}
                  className="h-9 px-3 text-xs rounded-xl border border-purple-300 dark:border-purple-700 bg-purple-50/50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="h-9 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer"
                >
                  {isZh ? '保存' : isFr ? 'Enregistrer' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingDestination(false)}
                  className="h-9 px-2 rounded-xl text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                >
                  {isZh ? '取消' : isFr ? 'Annuler' : 'Cancel'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Resolve trip departure month for seasonal climate norms (never claim a live forecast)
  let departureDateObj: Date | null = null;
  if (trip.departureDate && trip.departureDate.trim()) {
    try {
      const parts = trip.departureDate.trim().split('-');
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const d = parseInt(parts[2], 10);
        if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
          departureDateObj = new Date(y, m, d);
        }
      } else {
        const parsed = new Date(trip.departureDate);
        if (!isNaN(parsed.getTime())) departureDateObj = parsed;
      }
    } catch {
      departureDateObj = null;
    }
  }

  const hasDepartureDate = Boolean(trip.departureDate && trip.departureDate.trim() && departureDateObj);

  const travelMonth = departureDateObj
    ? departureDateObj.toLocaleString(isZh ? 'zh-CN' : isFr ? 'fr-CA' : 'en-CA', { month: 'long' })
    : (isZh ? '12月' : isFr ? 'décembre' : 'December');

  const formatTemp = (f: number) => {
    if (tempUnit === 'C') {
      return `${Math.round((f - 32) * 5 / 9)}°C`;
    }
    return `${f}°F`;
  };

  // Always present labeled seasonal historical climate norms (never live or dated forecasts)
  const getSeasonalClimateNorms = (cityName: string): WeatherForecastDay[] => {
    const lower = cityName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const monthIdx = departureDateObj ? departureDateObj.getMonth() : 11; // default Dec
    const isWinter = [11, 0, 1].includes(monthIdx);
    const isEarlySpring = monthIdx === 2; // March
    const isMidLateSpring = [3, 4].includes(monthIdx); // April–May
    const isSummer = [5, 6, 7].includes(monthIdx); // June–August
    const isEarlyAutumn = monthIdx === 8; // September

    const periodLabels = isZh
      ? [
          `${travelMonth}上旬`,
          `${travelMonth}中旬`,
          `${travelMonth}下旬`,
          '全月均温',
          '降水常态'
        ]
      : isFr
        ? [
            `Début ${travelMonth}`,
            `Mi-${travelMonth}`,
            `Fin ${travelMonth}`,
            'Moyenne mensuelle',
            'Norme de précipitations'
          ]
        : [
            `Early ${travelMonth}`,
            `Mid ${travelMonth}`,
            `Late ${travelMonth}`,
            `Monthly Mean`,
            `Precipitation Norm`
          ];

    const histDate = isZh ? '历史常态' : isFr ? 'Norme historique' : 'Historical Norm';
    const meanDate = isZh ? '月度均值' : isFr ? 'Moyenne mensuelle' : 'Monthly Mean';
    const avgSummary = (hi: number, lo: number) =>
      isZh
        ? `${travelMonth}均值：${formatTemp(hi)} / ${formatTemp(lo)}`
        : isFr
          ? `Moyenne (${travelMonth}) : ${formatTemp(hi)} / ${formatTemp(lo)}`
          : `Average ${travelMonth}: ${formatTemp(hi)} / ${formatTemp(lo)}`;

    const zhSummaryMap = (enText: string): string => {
      const map: Record<string, string> = {
        'Crisp, sunny winter air': '冬日晴朗干爽',
        'Clear skies & cold nights': '晴空昼暖夜凉',
        'Dry winter breeze': '冬季干燥微风',
        'Dry season, ~4 rain days/mo': '旱季，月均约 4 天降雨',
        'Cool early-spring mornings': '初春清晨微寒',
        'Crisp cherry-blossom breeze': '三月微风偏凉',
        'Mild afternoons, chilly evenings': '午后温和夜晚凉',
        'Moderate early-spring rain': '初春适量春雨',
        'Mild transition weather': '温和换季气候',
        'Pleasant sightseeing climate': '宜人观光步行气候',
        'Warm spring afternoons': '春季午后温暖',
        'Moderate spring showers': '春季阵雨适中',
        'Summer humidity & showers': '盛夏潮湿多阵雨',
        'Hot & humid city weather': '城市湿热天气',
        'Warm afternoon downpours': '午后易有暖湿大雨',
        'High humidity & seasonal rain': '湿度高且多季节性降雨',
        'Warm early-autumn air': '初秋余热未消',
        'Chance of autumn showers': '偶有秋雨',
        'Comfortable evenings': '夜晚渐凉舒适',
        'Peak autumn rain season': '秋雨集中期',
        'Crisp autumn sunshine': '秋日晴朗微凉',
        'Cooler evenings & breeze': '晚风微凉',
        'Brisk late-autumn air': '深秋凉意渐浓',
        'Moderate autumn rainfall': '秋雨适中',
        'Cold drizzle & grey skies': '阴天冷毛毛雨',
        'Damp Atlantic breeze': '湿冷海风',
        'Chilly misty evenings': '傍晚湿冷多雾',
        'Frequent light rain & fog': '常见细雨与薄雾',
        'Cool early-spring chill & drizzle': '初春湿冷微雨',
        'Brisk wind & passing showers': '风大且有阵雨',
        'Chilly evenings near freezing dawn': '早晚偏冷偶现晴光',
        'Mix of sunny spells & showers': '晴雨交替',
        'Mild spring mornings': '春日清晨温和',
        'Scattered light showers': '零星小雨',
        'Bright temperate afternoons': '午后清朗舒适',
        'Moderate Atlantic rainfall': '降水量适中',
        'Partly sunny & temperate': '多云转晴气温适中',
        'Occasional summer showers': '偶有夏雨',
        'Comfortable warm days': '白天温暖舒适',
        'Light scattered summer rain': '夏季零星小雨',
        'Mild early-autumn breeze': '初秋微风温和',
        'Passing autumn clouds': '秋云飘过',
        'Cool crisp evenings': '傍晚清凉',
        'Moderate seasonal rain': '季节性适中降雨',
        'Cool damp autumn air': '秋季湿凉',
        'Frequent brisk drizzle': '常见细雨起风',
        'Chilly misty afternoons': '午后微寒多雾',
        'Damp autumn season': '多雨湿润秋季',
        'Cold Pacific drizzle': '太平洋冷雨',
        'Overcast damp days': '阴天潮湿',
        'Chilly coastal mist': '沿海冷雾',
        'Heavy winter rain frequency': '冬季降雨频次高',
        'Cool damp March mornings': '三月清晨湿凉',
        'Passing Pacific showers': '沿海阵雨',
        'Crisp breezy afternoons': '午后清凉有风',
        'Frequent light coastal rain': '沿海常有小雨',
        'Mild green spring air': '春日草木温和',
        'Light passing drizzle': '短暂毛毛雨',
        'Sunny afternoon breaks': '午后间歇见晴',
        'Easing spring rainfall': '春雨渐减',
        'Dry sunny coastal summer': '海滨干爽晴夏',
        'Clear blue skies': '晴空万里',
        'Warm bright afternoons': '午后温暖明亮',
        'Dry summer season': '夏季干燥少雨',
        'Crisp early-fall sunshine': '初秋阳光清朗',
        'Cool evening mist': '傍晚微凉起雾',
        'Light late-Sep showers': '九月末轻微阵雨',
        'Transition to autumn rain': '渐入秋雨季',
        'Cool rainy autumn days': '秋雨凉爽',
        'Brisk wind & mist': '风凉带雾',
        'Early dusk & chill': '日落早且湿冷',
        'Wet Pacific autumn norm': '太平洋多雨秋态',
        'Cold winter chill & cloud': '寒冬多云微冷',
        'Frosty mornings & light rain': '霜寒清晨偶有小雨',
        'Brisk continental chill': '内陆寒意凛冽',
        'Typical cold damp winter': '典型湿冷冬季',
        'Crisp March mornings': '三月清晨微寒',
        'Passing spring showers': '春季阵雨',
        'Cool breeze & sunny spells': '凉风配间歇日照',
        'Changeable early-spring norm': '初春多变气象',
        'Mild European spring': '欧陆温暖春季',
        'Light passing rain': '偶有小雨',
        'Pleasant outdoor afternoons': '午后宜于户外',
        'Warm bright summer air': '夏日晴暖干燥',
        'Occasional summer breeze': '偶有夏风',
        'Warm sunny afternoons': '午后暖阳',
        'Warm dry spells & light storms': '多晴偶有零星阵雨',
        'Mild September days': '九月温和日照',
        'Cool golden evenings': '秋高气爽傍晚',
        'Crisp morning air': '清晨微凉空气清新',
        'Moderate early-autumn rain': '初秋适中降雨',
        'Cool autumn breeze': '秋风送爽',
        'Passing grey rain clouds': '阴云带雨',
        'Damp late-autumn norm': '深秋微潮',
        'Sub-freezing snow & frost': '冰点以下降雪霜冻',
        'Crisp sub-zero winter air': '零下干冷冬风',
        'Snow showers & cold wind': '阵雪伴寒风',
        'Winter snowpack norm': '冬季积雪常态',
        'Sub-freezing March nights': '三月夜间零下',
        'Melting frost & snow flurries': '融雪偶有小雪花',
        'Brisk cold wind': '凛冽寒风',
        'Cold early-spring transition': '初春过渡仍偏寒',
        'Cool crisp spring days': '春季微寒晴朗',
        'Chilly evenings near frost': '晚间近霜点微凉',
        'Bright cool sunshine': '明亮冷暖适度阳光',
        'Moderate spring precipitation': '春季降水适中',
        'Pleasant bright summer': '夏季清爽晴朗',
        'Cool comfortable nights': '夜间清凉舒适',
        'Long sunlit days': '白昼漫长晴朗',
        'Low humidity & brief showers': '低湿少雨偶短阵雨',
        'Crisp early-autumn air': '初秋空气微冷清新',
        'Cool mountain/Nordic breeze': '冷风微吹',
        'Frosty late-month mornings': '月末清晨见霜',
        'Moderate autumn showers': '秋雨适中',
        'Cold wind & early frost': '寒风初霜',
        'Sleet or snow showers': '雨夹雪或阵雪',
        'Sub-freezing late nights': '深夜零下严寒',
        'Cold late-autumn transition': '深秋转冷过渡期',
        'Mild Mediterranean winter': '地中海温和冬季',
        'Cool evenings & light rain': '夜凉偶有细雨',
        'Bright winter sunshine': '冬日暖阳明媚',
        'Seasonal winter showers': '冬季适中阵雨',
        'Cool March mornings': '三月清晨略凉',
        'Mild sunny afternoons': '午后温和日照',
        'Light evening breeze': '晚间微风',
        'Light early-spring rain': '初春细雨',
        'Warm pleasant spring': '春暖宜人',
        'Clear sunny skies': '晴朗少云',
        'Warm comfortable evenings': '傍晚温暖舒适',
        'Low spring rainfall': '春季雨量较少',
        'Hot dry Mediterranean sun': '地中海干热骄阳',
        'Warm sunny evenings': '夏夜晴暖',
        'High summer heat': '盛夏高温',
        'Very dry summer norm': '夏季极干少雨',
        'Warm September sunshine': '九月暖阳',
        'Mild evening breeze': '夜风温和',
        'Comfortable sightseeing heat': '观光气温偏暖舒适',
        'Light early-autumn showers': '九月偶有小阵雨',
        'Mild autumn warmth': '秋意温暖',
        'Passing Mediterranean showers': '偶有零星阵雨',
        'Cooler crisp nights': '夜晚转凉',
        'Moderate autumn rain': '秋季降雨适中',
        'Cold winter wind & frost': '冬风凛冽带霜',
        'Chance of winter snow/rain': '冬雪或冻雨可能',
        'Freezing crisp nights': '夜间严寒',
        'Typical cold winter norm': '典型寒冷冬季',
        'Chilly March mornings': '三月清晨寒冷',
        'Passing early-spring showers': '早春阵雨',
        'Mild sunny breaks': '偶见温和日照',
        'Brisk changeable March weather': '三月气温偏凉多变',
        'Pleasant warming spring': '春日回暖舒适',
        'Warm comfortable afternoons': '午后温暖舒适',
        'Warm humid summer sun': '夏日闷热强光照',
        'Afternoon thunderstorm risk': '午后有雷阵雨概率',
        'Warm muggy evenings': '夏夜闷热',
        'Humid summer storm pattern': '夏季湿热偶伴雷雨',
        'Crisp sunny September': '九月秋高气爽',
        'Comfortable autumn warmth': '秋日温暖适度',
        'Moderate September rainfall': '九月雨量适中',
        'Cool autumn days': '秋高微凉',
        'Brisk wind & falling leaves': '秋风落叶偏凉',
        'Mild warm sunshine': '温暖惬意日照',
        'Pleasant coastal breeze': '舒适海风',
        'Scattered clouds & comfort': '少云舒适',
        'Dry warm season': '暖季干爽少雨',
        'Intense tropical sun': '热带强日照',
        'Afternoon coastal storm': '午后沿海短时暴雨',
        'High heat & humidity': '高温高湿',
        'Wet season daily showers': '雨季每日多阵雨',
        'Crisp seasonal chill': '换季微冷空气',
        'Overcast & cool breeze': '阴天伴凉风',
        'Cold mornings & frost': '早寒见霜',
        'Typical winter conditions': '典型冬季气候',
        'Passing March showers': '三月阵雨',
        'Mild sunny afternoon breaks': '午后晴暖间歇',
        'Changeable March norm': '三月天气多变',
        'Mild seasonal temperatures': '季节气温温和',
        'Bright & temperate days': '白天清朗温和',
        'Occasional light showers': '偶有轻度阵雨',
        'Typical moderate weather': '典型温和气候',
        'Warm & sunny travel days': '晴暖出游气候',
        'Pleasant summer skies': '夏日晴朗天空',
        'Warm afternoon warmth': '午后偏暖',
        'Typical summer norms': '典型夏季均值',
        'Brisk breeze & showers': '凉风偶伴阵雨',
        'Typical autumn conditions': '典型秋季气候'
      };
      return map[enText] || enText;
    };

    const buildStrip = (
      hi: number,
      lo: number,
      rain: number,
      uv: number,
      c1: WeatherForecastDay['condition'],
      s1En: string,
      s1Fr: string,
      s2En: string,
      s2Fr: string,
      s3En: string,
      s3Fr: string,
      pEn: string,
      pFr: string
    ): WeatherForecastDay[] => [
      { dayName: periodLabels[0], date: histDate, condition: c1, tempHighF: hi - 1, tempLowF: lo - 1, rainChance: rain, uvIndex: uv, summary: isZh ? zhSummaryMap(s1En) : isFr ? s1Fr : s1En },
      { dayName: periodLabels[1], date: histDate, condition: rain >= 45 ? 'RAIN' : 'CLOUDY', tempHighF: hi, tempLowF: lo, rainChance: Math.min(85, rain + 5), uvIndex: uv, summary: isZh ? zhSummaryMap(s2En) : isFr ? s2Fr : s2En },
      { dayName: periodLabels[2], date: histDate, condition: hi >= 72 ? 'SUNNY' : c1, tempHighF: hi + 2, tempLowF: lo + 1, rainChance: Math.max(10, rain - 5), uvIndex: Math.min(11, uv + 1), summary: isZh ? zhSummaryMap(s3En) : isFr ? s3Fr : s3En },
      { dayName: periodLabels[3], date: meanDate, condition: c1, tempHighF: hi, tempLowF: lo, rainChance: rain, uvIndex: uv, summary: avgSummary(hi, lo) },
      { dayName: periodLabels[4], date: histDate, condition: rain >= 45 ? 'RAIN' : c1, tempHighF: hi, tempLowF: lo, rainChance: rain, uvIndex: uv, summary: isZh ? zhSummaryMap(pEn) : isFr ? pFr : pEn }
    ];

    if (lower.includes('tokyo') || lower.includes('japan') || lower.includes('japon') || lower.includes('osaka') || lower.includes('kyoto') || lower.includes('seoul') || cityName.includes('东京') || cityName.includes('日本') || cityName.includes('大阪') || cityName.includes('京都') || cityName.includes('首尔')) {
      if (isWinter) {
        return buildStrip(52, 37, 15, 4, 'CHILLY', 'Crisp, sunny winter air', 'Air hivernal frais et sec', 'Clear skies & cold nights', 'Ciel clair et nuits froides', 'Dry winter breeze', 'Brise hivernale sèche', 'Dry season, ~4 rain days/mo', 'Saison sèche, ~4 j de pluie/mois');
      }
      if (isEarlySpring) {
        return buildStrip(56, 40, 35, 5, 'CHILLY', 'Cool early-spring mornings', 'Matins frais de début de printemps', 'Crisp cherry-blossom breeze', 'Brise fraîche de mars', 'Mild afternoons, chilly evenings', 'Après-midi doux, soirs frais', 'Moderate early-spring rain', 'Pluies printanières modérées');
      }
      if (isMidLateSpring) {
        return buildStrip(69, 54, 30, 6, 'SUNNY', 'Mild transition weather', 'Temps doux de mi-saison', 'Pleasant sightseeing climate', 'Climat agréable pour marcher', 'Warm spring afternoons', 'Après-midi printaniers doux', 'Moderate spring showers', 'Averses printanières modérées');
      }
      if (isSummer) {
        return buildStrip(87, 76, 45, 10, 'RAIN', 'Summer humidity & showers', 'Humidité estivale et pluie', 'Hot & humid city weather', 'Chaleur et humidité urbaine', 'Warm afternoon downpours', 'Averses chaudes en après-midi', 'High humidity & seasonal rain', 'Forte humidité et averses');
      }
      if (isEarlyAutumn) {
        return buildStrip(80, 68, 45, 7, 'CLOUDY', 'Warm early-autumn air', 'Air chaud de début d’automne', 'Chance of autumn showers', 'Risque d’averses automnales', 'Comfortable evenings', 'Soirées plus fraîches', 'Peak autumn rain season', 'Saison des pluies d’automne');
      }
      return buildStrip(64, 49, 25, 5, 'CLOUDY', 'Crisp autumn sunshine', 'Soleil doux d’automne', 'Cooler evenings & breeze', 'Soirées fraîches et brise', 'Brisk late-autumn air', 'Air vif de fin d’automne', 'Moderate autumn rainfall', 'Pluies d’automne modérées');
    } else if (
      lower.includes('london') ||
      lower.includes('londres') ||
      lower.includes('uk') ||
      lower.includes('united kingdom') ||
      lower.includes('royaume-uni') ||
      lower.includes('edinburgh') ||
      lower.includes('edimbourg') ||
      lower.includes('manchester') ||
      lower.includes('belfast') ||
      lower.includes('dublin') ||
      lower.includes('ireland') ||
      lower.includes('irlande') ||
      cityName.includes('伦敦') ||
      cityName.includes('英国') ||
      cityName.includes('爱尔兰')
    ) {
      if (isWinter) {
        return buildStrip(47, 38, 65, 2, 'RAIN', 'Cold drizzle & grey skies', 'Bruine froide et ciel gris', 'Damp Atlantic breeze', 'Air humide et frais', 'Chilly misty evenings', 'Soirées fraîches et brume', 'Frequent light rain & fog', 'Pluies fines et brouillard');
      }
      if (isEarlySpring) {
        return buildStrip(52, 39, 50, 3, 'RAIN', 'Cool early-spring chill & drizzle', 'Fraîcheur de mars et bruine', 'Brisk wind & passing showers', 'Vent vif et averses passagères', 'Chilly evenings near freezing dawn', 'Soirées fraîches et éclaircies', 'Mix of sunny spells & showers', 'Alternance d’éclaircies et d’averses');
      }
      if (isMidLateSpring) {
        return buildStrip(59, 44, 40, 5, 'CLOUDY', 'Mild spring mornings', 'Matins printaniers doux', 'Scattered light showers', 'Averses légères éparses', 'Bright temperate afternoons', 'Après-midi doux et lumineux', 'Moderate Atlantic rainfall', 'Précipitations modérées');
      }
      if (isSummer) {
        return buildStrip(71, 55, 35, 6, 'CLOUDY', 'Partly sunny & temperate', 'Partiellement ensoleillé', 'Occasional summer showers', 'Averses estivales passagères', 'Comfortable warm days', 'Journées douces et claires', 'Light scattered summer rain', 'Pluies d’été occasionnelles');
      }
      if (isEarlyAutumn) {
        return buildStrip(66, 52, 40, 4, 'CLOUDY', 'Mild early-autumn breeze', 'Brise douce de septembre', 'Passing autumn clouds', 'Nuages d’automne passagers', 'Cool crisp evenings', 'Soirées fraîches', 'Moderate seasonal rain', 'Pluie saisonnière modérée');
      }
      return buildStrip(54, 43, 60, 2, 'RAIN', 'Cool damp autumn air', 'Air automnal frais et humide', 'Frequent brisk drizzle', 'Bruine fréquente et vent', 'Chilly misty afternoons', 'Après-midi frais et brumeux', 'Damp autumn season', 'Saison automnale humide');
    } else if (lower.includes('seattle') || lower.includes('vancouver') || lower.includes('portland') || cityName.includes('温哥华') || cityName.includes('西雅图')) {
      if (isWinter) {
        return buildStrip(46, 36, 70, 2, 'RAIN', 'Cold Pacific drizzle', 'Bruine froide du Pacifique', 'Overcast damp days', 'Journées grises et humides', 'Chilly coastal mist', 'Brume côtière fraîche', 'Heavy winter rain frequency', 'Forte fréquence de pluie hivernale');
      }
      if (isEarlySpring) {
        return buildStrip(53, 40, 55, 3, 'RAIN', 'Cool damp March mornings', 'Matins frais et humides de mars', 'Passing Pacific showers', 'Averses côtières passagères', 'Crisp breezy afternoons', 'Après-midi frais et venteux', 'Frequent light coastal rain', 'Pluie côtière fréquente');
      }
      if (isMidLateSpring) {
        return buildStrip(62, 46, 40, 5, 'CLOUDY', 'Mild green spring air', 'Air doux du printemps', 'Light passing drizzle', 'Bruine légère passagère', 'Sunny afternoon breaks', 'Éclaircies en après-midi', 'Easing spring rainfall', 'Pluies printanières modérées');
      }
      if (isSummer) {
        return buildStrip(75, 55, 15, 7, 'SUNNY', 'Dry sunny coastal summer', 'Été côtier sec et ensoleillé', 'Clear blue skies', 'Ciel bleu dégagé', 'Warm bright afternoons', 'Après-midi doux et clairs', 'Dry summer season', 'Saison estivale sèche');
      }
      if (isEarlyAutumn) {
        return buildStrip(69, 51, 30, 4, 'SUNNY', 'Crisp early-fall sunshine', 'Soleil doux de septembre', 'Cool evening mist', 'Brume fraîche en soirée', 'Light late-Sep showers', 'Légères averses de fin de mois', 'Transition to autumn rain', 'Transition vers les pluies d’automne');
      }
      return buildStrip(54, 42, 65, 2, 'RAIN', 'Cool rainy autumn days', 'Journées automnales pluvieuses', 'Brisk wind & mist', 'Vent frais et bruine', 'Early dusk & chill', 'Fraîcheur et pluie régulière', 'Wet Pacific autumn norm', 'Norme humide d’automne');
    } else if (
      lower.includes('paris') ||
      lower.includes('amsterdam') ||
      lower.includes('brussels') ||
      lower.includes('bruxelles') ||
      lower.includes('berlin') ||
      lower.includes('vienna') ||
      lower.includes('vienne') ||
      lower.includes('prague') ||
      lower.includes('zurich') ||
      lower.includes('bern') ||
      lower.includes('berne') ||
      lower.includes('geneva') ||
      lower.includes('geneve') ||
      lower.includes('munich') ||
      lower.includes('frankfurt') ||
      cityName.includes('巴黎') ||
      cityName.includes('阿姆斯特丹') ||
      cityName.includes('柏林') ||
      cityName.includes('苏黎世') ||
      cityName.includes('法兰克福')
    ) {
      if (isWinter) {
        return buildStrip(44, 34, 45, 2, 'CHILLY', 'Cold winter chill & cloud', 'Froid hivernal et nuages', 'Frosty mornings & light rain', 'Matins gélifs et pluie fine', 'Brisk continental chill', 'Air continental vif', 'Typical cold damp winter', 'Hiver frais et humide');
      }
      if (isEarlySpring) {
        return buildStrip(53, 38, 40, 3, 'CLOUDY', 'Crisp March mornings', 'Matins frais de mars', 'Passing spring showers', 'Averses printanières passagères', 'Cool breeze & sunny spells', 'Brise fraîche et éclaircies', 'Changeable early-spring norm', 'Temps changeant de début de printemps');
      }
      if (isMidLateSpring) {
        return buildStrip(64, 47, 35, 5, 'SUNNY', 'Mild European spring', 'Printemps européen doux', 'Light passing rain', 'Pluies légères passagères', 'Pleasant outdoor afternoons', 'Après-midi agréables', 'Moderate spring rainfall', 'Précipitations printanières modérées');
      }
      if (isSummer) {
        return buildStrip(77, 59, 30, 7, 'SUNNY', 'Warm bright summer air', 'Air chaud et lumineux d’été', 'Occasional summer breeze', 'Brise estivale occasionnelle', 'Warm sunny afternoons', 'Après-midi chauds et clairs', 'Warm dry spells & light storms', 'Belles éclaircies et averses éparses');
      }
      if (isEarlyAutumn) {
        return buildStrip(69, 52, 35, 4, 'CLOUDY', 'Mild September days', 'Journées douces de septembre', 'Cool golden evenings', 'Soirées fraîches d’automne', 'Crisp morning air', 'Air frais le matin', 'Moderate early-autumn rain', 'Pluies modérées de début d’automne');
      }
      return buildStrip(54, 41, 45, 2, 'RAIN', 'Cool autumn breeze', 'Brise fraîche d’automne', 'Passing grey rain clouds', 'Nuages gris et averses', 'Chilly crisp evenings', 'Soirées fraîches', 'Damp late-autumn norm', 'Norme automnale humide');
    } else if (
      lower.includes('oslo') ||
      lower.includes('stockholm') ||
      lower.includes('copenhagen') ||
      lower.includes('copenhague') ||
      lower.includes('helsinki') ||
      lower.includes('reykjavik') ||
      lower.includes('denver') ||
      lower.includes('calgary') ||
      lower.includes('alps') ||
      lower.includes('alpes') ||
      lower.includes('tromso') ||
      lower.includes('banff') ||
      lower.includes('ottawa') ||
      lower.includes('montreal') ||
      lower.includes('ski') ||
      cityName.includes('卡尔加里') ||
      cityName.includes('蒙特利尔') ||
      cityName.includes('渥太华')
    ) {
      if (isWinter) {
        return buildStrip(33, 18, 45, 2, 'SNOW', 'Sub-freezing snow & frost', 'Gel sous zéro et neige', 'Crisp sub-zero winter air', 'Froid sec sous zéro', 'Snow showers & cold wind', 'Averses de neige et vent froid', 'Winter snowpack norm', 'Neige hivernale fréquente');
      }
      if (isEarlySpring) {
        return buildStrip(41, 25, 40, 3, 'CHILLY', 'Sub-freezing March nights', 'Nuits sous zéro en mars', 'Melting frost & snow flurries', 'Dégel et averses de neige', 'Brisk cold wind', 'Vent vif et froid', 'Cold early-spring transition', 'Transition froide de début de printemps');
      }
      if (isMidLateSpring) {
        return buildStrip(57, 38, 35, 5, 'CLOUDY', 'Cool crisp spring days', 'Journées printanières fraîches', 'Chilly evenings near frost', 'Soirées fraîches', 'Bright cool sunshine', 'Soleil frais et lumineux', 'Moderate spring precipitation', 'Précipitations modérées');
      }
      if (isSummer) {
        return buildStrip(74, 54, 30, 7, 'SUNNY', 'Pleasant bright summer', 'Été clair et agréable', 'Cool comfortable nights', 'Nuits fraîches et confortables', 'Long sunlit days', 'Longues journées ensoleillées', 'Low humidity & brief showers', 'Faible humidité et brèves averses');
      }
      if (isEarlyAutumn) {
        return buildStrip(62, 45, 35, 4, 'CLOUDY', 'Crisp early-autumn air', 'Air vif de début d’automne', 'Cool mountain/Nordic breeze', 'Brise fraîche', 'Frosty late-month mornings', 'Matins frais ou gélifs', 'Moderate autumn showers', 'Averses automnales modérées');
      }
      return buildStrip(45, 32, 45, 2, 'CHILLY', 'Cold wind & early frost', 'Vent froid et gel matinal', 'Sleet or snow showers', 'Grésil ou averses de neige', 'Sub-freezing late nights', 'Nuits sous zéro', 'Cold late-autumn transition', 'Fin d’automne froide');
    } else if (
      lower.includes('rome') ||
      lower.includes('roma') ||
      lower.includes('madrid') ||
      lower.includes('lisbon') ||
      lower.includes('lisbonne') ||
      lower.includes('athens') ||
      lower.includes('athenes') ||
      lower.includes('barcelona') ||
      lower.includes('barcelone') ||
      lower.includes('milan') ||
      cityName.includes('罗马') ||
      cityName.includes('马德里') ||
      cityName.includes('巴塞罗那') ||
      cityName.includes('米兰')
    ) {
      if (isWinter) {
        return buildStrip(55, 41, 35, 3, 'CLOUDY', 'Mild Mediterranean winter', 'Hiver méditerranéen doux', 'Cool evenings & light rain', 'Soirées fraîches et pluie fine', 'Bright winter sunshine', 'Soleil d’hiver doux', 'Seasonal winter showers', 'Averses hivernales modérées');
      }
      if (isEarlySpring) {
        return buildStrip(61, 45, 30, 5, 'SUNNY', 'Cool March mornings', 'Matins frais de mars', 'Mild sunny afternoons', 'Après-midi doux et ensoleillés', 'Light evening breeze', 'Brise fraîche en soirée', 'Light early-spring rain', 'Pluies légères de mars');
      }
      if (isMidLateSpring) {
        return buildStrip(70, 52, 25, 7, 'SUNNY', 'Warm pleasant spring', 'Printemps doux et chaud', 'Clear sunny skies', 'Ciel clair et ensoleillé', 'Warm comfortable evenings', 'Soirées agréables', 'Low spring rainfall', 'Faibles précipitations printanières');
      }
      if (isSummer) {
        return buildStrip(86, 66, 10, 9, 'SUNNY', 'Hot dry Mediterranean sun', 'Soleil chaud et sec d’été', 'Warm sunny evenings', 'Soirées chaudes et dégagées', 'High summer heat', 'Forte chaleur estivale', 'Very dry summer norm', 'Saison estivale très sèche');
      }
      if (isEarlyAutumn) {
        return buildStrip(79, 61, 25, 6, 'SUNNY', 'Warm September sunshine', 'Soleil chaud de septembre', 'Mild evening breeze', 'Brise douce en soirée', 'Comfortable sightseeing heat', 'Chaleur agréable', 'Light early-autumn showers', 'Rares averses de septembre');
      }
      return buildStrip(66, 50, 40, 4, 'CLOUDY', 'Mild autumn warmth', 'Douceur automnale', 'Passing Mediterranean showers', 'Averses passagères', 'Cooler crisp nights', 'Nuits plus fraîches', 'Moderate autumn rain', 'Pluies d’automne modérées');
    } else if (
      lower.includes('washington') ||
      lower.includes('new york') ||
      lower.includes('nyc') ||
      lower.includes('boston') ||
      lower.includes('toronto') ||
      lower.includes('chicago') ||
      lower.includes('philadelphia') ||
      cityName.includes('纽约') ||
      cityName.includes('多伦多') ||
      cityName.includes('波士顿') ||
      cityName.includes('芝加哥')
    ) {
      if (isWinter) {
        return buildStrip(42, 28, 35, 3, 'CHILLY', 'Cold winter wind & frost', 'Vent froid et gel hivernal', 'Chance of winter snow/rain', 'Risque de neige ou pluie froide', 'Freezing crisp nights', 'Nuits glaciales', 'Typical cold winter norm', 'Norme hivernale froide');
      }
      if (isEarlySpring) {
        return buildStrip(53, 36, 40, 4, 'CHILLY', 'Chilly March mornings', 'Matins froids de mars', 'Passing early-spring showers', 'Averses de début de printemps', 'Mild sunny breaks', 'Éclaircies douces', 'Brisk changeable March weather', 'Temps changeant et frais en mars');
      }
      if (isMidLateSpring) {
        return buildStrip(68, 49, 35, 6, 'SUNNY', 'Pleasant warming spring', 'Printemps doux et agréable', 'Passing spring showers', 'Averses printanières passagères', 'Warm comfortable afternoons', 'Après-midi confortables', 'Moderate spring showers', 'Averses printanières modérées');
      }
      if (isSummer) {
        return buildStrip(84, 66, 35, 8, 'SUNNY', 'Warm humid summer sun', 'Été chaud et humide', 'Afternoon thunderstorm risk', 'Risque d’orages en après-midi', 'Warm muggy evenings', 'Soirées chaudes', 'Humid summer storm pattern', 'Orages d’été occasionnels');
      }
      if (isEarlyAutumn) {
        return buildStrip(76, 58, 30, 5, 'SUNNY', 'Crisp sunny September', 'Septembre doux et ensoleillé', 'Mild evening breeze', 'Brise douce en soirée', 'Comfortable autumn warmth', 'Chaleur automnale modérée', 'Moderate September rainfall', 'Précipitations modérées');
      }
      return buildStrip(58, 42, 35, 3, 'CLOUDY', 'Cool autumn days', 'Journées fraîches d’automne', 'Brisk wind & falling leaves', 'Vent vif d’automne', 'Chilly crisp nights', 'Nuits froides', 'Moderate autumn rain', 'Pluies automnales modérées');
    } else if (lower.includes('miami') || lower.includes('cancun') || lower.includes('orlando') || lower.includes('hawaii') || lower.includes('bali') || lower.includes('bangkok') || lower.includes('singapore') || lower.includes('singapour') || cityName.includes('迈阿密') || cityName.includes('坎昆') || cityName.includes('曼谷') || cityName.includes('新加坡')) {
      if (isWinter || isEarlySpring) {
        return buildStrip(79, 65, 20, 7, 'SUNNY', 'Mild warm sunshine', 'Soleil doux et agréable', 'Pleasant coastal breeze', 'Brise côtière agréable', 'Scattered clouds & comfort', 'Nuages épars et temps doux', 'Dry warm season', 'Saison sèche et chaude');
      } else {
        return buildStrip(89, 78, 50, 11, 'THUNDERSTORM', 'Intense tropical sun', 'Soleil tropical intense', 'Afternoon coastal storm', 'Orages côtiers en après-midi', 'High heat & humidity', 'Forte chaleur et humidité', 'Wet season daily showers', 'Averses quotidiennes (saison humide)');
      }
    } else {
      // Default global northern norms with 4-season + March accuracy
      if (isWinter) {
        return buildStrip(48, 34, 30, 3, 'CHILLY', 'Crisp seasonal chill', 'Fraîcheur saisonnière vive', 'Overcast & cool breeze', 'Ciel couvert et vent frais', 'Cold mornings & frost', 'Matins froids et gel', 'Typical winter conditions', 'Conditions hivernales typiques');
      }
      if (isEarlySpring) {
        return buildStrip(54, 39, 35, 4, 'CLOUDY', 'Cool early-spring mornings', 'Matins frais de début de printemps', 'Passing March showers', 'Averses passagères de mars', 'Mild sunny afternoon breaks', 'Éclaircies douces l’après-midi', 'Changeable March norm', 'Norme changeante de mars');
      }
      if (isMidLateSpring || isEarlyAutumn) {
        return buildStrip(67, 50, 30, 5, 'SUNNY', 'Mild seasonal temperatures', 'Températures saisonnières douces', 'Bright & temperate days', 'Journées claires et tempérées', 'Occasional light showers', 'Averses légères occasionnelles', 'Typical moderate weather', 'Temps modéré typique');
      }
      if (isSummer) {
        return buildStrip(82, 65, 25, 8, 'SUNNY', 'Warm & sunny travel days', 'Journées chaudes et ensoleillées', 'Pleasant summer skies', 'Ciel d’été agréable', 'Warm afternoon warmth', 'Après-midi chauds', 'Typical summer norms', 'Normes estivales typiques');
      }
      return buildStrip(56, 41, 35, 3, 'CLOUDY', 'Cool autumn days', 'Journées fraîches d’automne', 'Brisk breeze & showers', 'Brise fraîche et averses', 'Chilly crisp evenings', 'Soirées fraîches', 'Typical autumn conditions', 'Conditions automnales typiques');
    }
  };

  const forecast = getSeasonalClimateNorms(rawCity || city);
  const maxRain = Math.max(...forecast.map(f => f.rainChance));
  const minTemp = Math.min(...forecast.map(f => f.tempLowF));
  const maxTemp = Math.max(...forecast.map(f => f.tempHighF));

  // Determine smart packing recommendations
  const recommendations: PackingRecommendation[] = [];

  if (maxRain >= 50) {
    recommendations.push({
      name: isZh ? '便携折叠雨伞' : isFr ? 'Parapluie de voyage compact' : 'Compact Travel Umbrella',
      category: 'Accessories',
      why: isZh
        ? `${travelMonth}平均约有 ${maxRain}% 的降雨天数`
        : isFr
          ? `Fréquence typique de ${maxRain} % de jours pluvieux en ${travelMonth}`
          : `${maxRain}% typical rainy-day frequency in ${travelMonth}`,
      priority: 'REQUIRED'
    });
    recommendations.push({
      name: isZh ? '轻便防水冲锋衣（可折叠）' : isFr ? 'Coupe-vent imperméable compressible' : 'Packable Waterproof Rain Shell',
      category: 'Outerwear',
      why: isZh
        ? '保持衣物干燥且不占用过多行李空间'
        : isFr
          ? 'Protège vos vêtements de la pluie sans encombrer le sac'
          : 'Keep clothing dry without taking excess bag volume',
      priority: 'RECOMMENDED'
    });
    recommendations.push({
      name: isZh ? '防泼水步行运动鞋' : isFr ? "Chaussures de marche résistantes à l'eau" : 'Water-Resistant Walking Shoes',
      category: 'Clothing',
      why: isZh
        ? '雨天街头步行防止鞋袜湿透'
        : isFr
          ? 'Évite les chaussettes trempées sur les trottoirs mouillés'
          : 'Prevent soggy socks on wet sidewalks',
      priority: 'RECOMMENDED'
    });
  }

  if (minTemp <= 45) {
    recommendations.push({
      name: isZh ? '美利奴羊毛保暖打底衣' : isFr ? 'Couches de base thermiques en mérinos' : 'Thermal Merino Base Layers',
      category: 'Clothing',
      why: isZh
        ? `夜间最低温可达 ${formatTemp(minTemp)}`
        : isFr
          ? `Températures nocturnes descendant jusqu’à ${formatTemp(minTemp)}`
          : `Night temperatures dip to ${minTemp}°F (${Math.round((minTemp - 32) * 5 / 9)}°C)`,
      priority: 'REQUIRED'
    });
    recommendations.push({
      name: isZh ? '轻薄羽绒保暖外套' : isFr ? 'Manteau d’hiver isolant' : 'Insulated Puffer Jacket',
      category: 'Outerwear',
      why: isZh
        ? '应对低温早晚外出或零下寒风通勤'
        : isFr
          ? 'Déplacements matinaux froids ou sous le point de congélation'
          : 'Sub-freezing or chilly morning transit',
      priority: 'REQUIRED'
    });
    recommendations.push({
      name: isZh ? '羊毛针织帽与触屏保暖手套' : isFr ? 'Tuque en laine et gants tactiles' : 'Wool Beanie & Touchscreen Gloves',
      category: 'Accessories',
      why: isZh
        ? '户外看手机导航时保暖防寒风'
        : isFr
          ? 'Protection contre le refroidissement éolien tout en utilisant votre téléphone'
          : 'Wind chill protection while using phone maps outdoors',
      priority: 'RECOMMENDED'
    });
  } else if (maxTemp >= 80) {
    recommendations.push({
      name: isZh ? '防紫外线太阳镜' : isFr ? 'Lunettes de soleil protection UV' : 'UV Protection Sunglasses',
      category: 'Accessories',
      why: isZh
        ? '白天户外游览防强光及紫外线'
        : isFr
          ? 'Forte exposition solaire pendant les visites de jour'
          : 'High solar exposure and daytime sightseeing',
      priority: 'REQUIRED'
    });
    recommendations.push({
      name: isZh ? '旅行装防晒霜（≤ 100 mL，符合随身标准）' : isFr ? 'Crème solaire format voyage (100 ml / conforme TSA)' : 'Travel-Size Sunscreen (3.4oz / TSA approved)',
      category: 'Toiletries',
      why: isZh
        ? '符合 TSA / CATSA 3-1-1 液体规格的防晒护肤'
        : isFr
          ? 'Protection solaire conforme à la règle 3-1-1 TSA / ACSTA'
          : 'TSA 3-1-1 compliant sun protection',
      priority: 'REQUIRED'
    });
    recommendations.push({
      name: isZh ? '透气亚麻 / 速干短袖（3 件）' : isFr ? 'T-shirts respirants en lin / séchage rapide (x3)' : 'Breathable Linen / Quick-Dry Shirts (x3)',
      category: 'Clothing',
      why: isZh
        ? `高温湿热环境最高可达 ${formatTemp(maxTemp)}`
        : isFr
          ? `Chaleur humide jusqu’à ${formatTemp(maxTemp)}`
          : `Humid temperatures up to ${maxTemp}°F (${Math.round((maxTemp - 32) * 5 / 9)}°C)`,
      priority: 'RECOMMENDED'
    });
    recommendations.push({
      name: isZh ? '便携补水电解质冲剂' : isFr ? 'Sachets d’électrolytes d’hydratation' : 'Electrolyte Hydration Packets',
      category: 'Toiletries',
      why: isZh
        ? '炎热旅途补充水分与电解质'
        : isFr
          ? 'Prévient la déshydratation lors des journées chaudes'
          : 'Prevent dehydration during hot travel days',
      priority: 'OPTIONAL'
    });
  } else {
    // Moderate weather
    recommendations.push({
      name: isZh ? '轻薄百搭开衫 / 中间保暖层' : isFr ? 'Cardigan léger ou couche polyvalente' : 'Lightweight Versatile Cardigan / Layer',
      category: 'Clothing',
      why: isZh
        ? '轻松应对昼暖夜凉温差变化'
        : isFr
          ? 'Transition facile entre journées douces et soirées fraîches'
          : 'Easy transition between warm daytime and cool evenings',
      priority: 'RECOMMENDED'
    });
    recommendations.push({
      name: isZh ? '舒适步行休闲鞋' : isFr ? 'Espadrilles de marche confortables' : 'Comfortable Walking Sneakers',
      category: 'Clothing',
      why: isZh
        ? '适合航站楼长距离步行与城市观光'
        : isFr
          ? 'Longues marches et déplacements dans les aérogares'
          : 'Pavement walking & airport terminal transit',
      priority: 'RECOMMENDED'
    });
  }

  // Always recommend universal adapter if international
  const cityCheck = `${rawCity || ''} ${city}`.toLowerCase();
  if (
    cityCheck.includes('uk') ||
    cityCheck.includes('london') ||
    cityCheck.includes('londres') ||
    cityCheck.includes('伦敦') ||
    cityCheck.includes('英国') ||
    cityCheck.includes('japan') ||
    cityCheck.includes('japon') ||
    cityCheck.includes('日本') ||
    cityCheck.includes('东京') ||
    cityCheck.includes('europe') ||
    cityCheck.includes('paris') ||
    cityCheck.includes('巴黎') ||
    cityCheck.includes('rome') ||
    cityCheck.includes('罗马')
  ) {
    recommendations.push({
      name: isZh ? '全球通用转换插头' : isFr ? 'Adaptateur de courant universel' : 'Universal Power Adapter Brick',
      category: 'Accessories',
      why: isZh
        ? '国际目的地电源插座规格与常驻地不同'
        : isFr
          ? 'Les prises électriques internationales diffèrent de celles du pays'
          : 'International power outlets differ from home sockets',
      priority: 'REQUIRED'
    });
  }

  // Check which items are already in any of the bags
  const existingItemNames = new Set(
    trip.bags.flatMap(b => b.items.map(i => i.name.toLowerCase()))
  );

  const handle1ClickPack = (item: PackingRecommendation) => {
    // Target active selected bag or first carry-on / personal bag
    const targetBag: Bag | undefined = 
      trip.bags.find(b => b.id === selectedBagId) || 
      trip.bags.find(b => b.type === 'CARRY_ON') || 
      trip.bags[0];

    if (!targetBag) return;

    addItemToBag(
      trip.id,
      targetBag.id,
      item.name,
      isZh ? '主隔层' : isFr ? 'Compartiment principal' : 'Main Compartment',
      1,
      targetBag.assignedTo || undefined
    );

    setAddedItemNames(prev => new Set(prev).add(item.name));
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-purple-100 dark:border-purple-950/60 shadow-xs p-4 sm:p-5 mb-4 transition-all">
      {/* Header bar (Collapsible toggle) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div 
          className="flex items-center gap-3 cursor-pointer select-none flex-1 min-w-0"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <CloudSun className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300">
                {isZh ? '目的地气候与穿搭打包建议' : isFr ? 'Climat de la destination et conseils vestimentaires' : 'Destination Climate & Clothing Advisor'}
              </span>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                !hasDepartureDate
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                  : 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300'
              }`}>
                {!hasDepartureDate
                  ? (isZh ? `示例（${travelMonth}均值）` : isFr ? `Exemple (moy. ${travelMonth})` : `Example (${travelMonth} Avg)`)
                  : (isZh ? `${travelMonth}典型气候 · 历史常态` : isFr ? `Typique en ${travelMonth} · Norme historique` : `Typical ${travelMonth} · Historical Norm`)}
              </span>
              <span className="text-[9px] font-semibold text-slate-500 dark:text-slate-400">
                {!hasDepartureDate 
                  ? (isZh
                      ? `${city}：季节性气候概览（${formatTemp(forecast[0]?.tempHighF)} / ${formatTemp(forecast[0]?.tempLowF)}）`
                      : isFr
                      ? `${city} : Aperçu climatique saisonnier (${formatTemp(forecast[0]?.tempHighF)} / ${formatTemp(forecast[0]?.tempLowF)})`
                      : `${city}: Example seasonal climate preview (${formatTemp(forecast[0]?.tempHighF)} / ${formatTemp(forecast[0]?.tempLowF)})`)
                  : `${city}: ${forecast[0]?.summary} (${formatTemp(forecast[0]?.tempHighF)} / ${formatTemp(forecast[0]?.tempLowF)})`}
              </span>
            </div>
            
            <div className="flex items-center gap-2 mt-0.5">
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                <MapPin className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                <span className="truncate">{city}</span>
              </h3>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {/* Temperature Unit Switcher */}
          <div className="flex items-center gap-1 bg-purple-50 dark:bg-purple-950/60 p-1 rounded-xl border border-purple-200/60 dark:border-purple-800/60">
            <button
              onClick={() => setTempUnit('F')}
              className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                tempUnit === 'F'
                  ? 'bg-purple-600 text-white shadow-2xs'
                  : 'text-purple-900 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900'
              }`}
            >
              °F
            </button>
            <button
              onClick={() => setTempUnit('C')}
              className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                tempUnit === 'C'
                  ? 'bg-purple-600 text-white shadow-2xs'
                  : 'text-purple-900 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900'
              }`}
            >
              °C
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsCollapsed(false);
              setIsEditingDestination(!isEditingDestination);
            }}
            className="h-8 px-2.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 text-[11px] font-bold hover:bg-purple-100 cursor-pointer"
          >
            {isZh ? '城市' : isFr ? 'Ville' : 'City'}
          </button>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
          >
            <span>
              {isCollapsed
                ? (isZh ? '查看气候建议' : isFr ? 'Afficher la météo' : 'Show Weather')
                : (isZh ? '收起' : isFr ? 'Réduire' : 'Collapse')}
            </span>
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="mt-4 pt-4 border-t border-purple-50 dark:border-purple-950/50 space-y-4 animate-in fade-in duration-150">
          {/* Change Destination Search Form */}
          {isEditingDestination && (
            <form onSubmit={handleSaveDestination} className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-3">
              <AirportCitySearchInput
                label={isZh ? '目的地城市或机场' : isFr ? 'Ville ou aéroport de destination' : 'Destination City or Airport'}
                value={destinationInput}
                iconType="destination"
                onChange={(newCity) => setDestinationInput(newCity)}
              />

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsEditingDestination(false)}
                  className="h-8 px-3 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 cursor-pointer"
                >
                  {isZh ? '取消' : isFr ? 'Annuler' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer"
                >
                  {isZh ? '保存城市' : isFr ? 'Enregistrer la ville' : 'Save City'}
                </button>
              </div>
            </form>
          )}

      {/* Seasonal Climate Norms Banner (Never present static climate data as a live forecast) */}
      {!hasDepartureDate ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800/60 text-xs text-amber-950 dark:text-amber-200 mb-3">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="font-semibold">
              {isZh
                ? `示例：${city}${travelMonth}典型气候常态 — 非实时天气预报。请设置出发日期以匹配您的实际出行月份。`
                : isFr
                ? `Exemple : typique pour ${travelMonth} à ${city} — ce n'est pas une prévision en direct. Indiquez votre date de départ pour correspondre à votre mois de voyage.`
                : `Example: typical ${travelMonth} in ${city} — not a live forecast. Set your departure date to match your travel month.`}
            </span>
          </div>
          <span className="text-[11px] text-amber-800/90 dark:text-amber-300/90 font-medium shrink-0">
            {isZh ? '历年季节平均值，供打包参考' : isFr ? 'Moyennes historiques saisonnières à titre indicatif' : 'Seasonal historical averages for packing reference'}
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-2 p-3 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-800/60 text-xs text-purple-900 dark:text-purple-200 mb-3">
          <Info className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
          <span className="font-semibold">
            {isZh
              ? `${city}${travelMonth}典型气候 — 历年参考平均值（非实时预报）`
              : isFr
              ? `Typique pour ${travelMonth} à ${city} — ce n'est pas une prévision en direct`
              : `Typical for ${travelMonth} in ${city} — not a live forecast`}
          </span>
        </div>
      )}

      {/* Seasonal Climate Norms Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 my-3">
        {forecast.map((day, idx) => {
          let Icon = Sun;
          let iconColor = 'text-amber-500';
          let bgColor = 'bg-amber-50/50 dark:bg-amber-950/20';

          if (day.condition === 'RAIN' || day.condition === 'THUNDERSTORM') {
            Icon = CloudRain;
            iconColor = 'text-sky-500';
            bgColor = 'bg-sky-50/50 dark:bg-sky-950/20';
          } else if (day.condition === 'SNOW' || day.condition === 'CHILLY') {
            Icon = Snowflake;
            iconColor = 'text-indigo-400';
            bgColor = 'bg-indigo-50/50 dark:bg-indigo-950/20';
          } else if (day.condition === 'CLOUDY') {
            Icon = CloudSun;
            iconColor = 'text-slate-400';
            bgColor = 'bg-slate-50 dark:bg-slate-800/40';
          }

          return (
            <div 
              key={idx}
              className={`p-3 rounded-2xl border border-slate-100 dark:border-slate-800 ${bgColor} flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <div className="min-w-0 pr-1">
                    <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 truncate">
                      {day.dayName}
                    </span>
                    {day.date && (
                      <span className="block text-[9px] text-slate-400 font-medium truncate">
                        {day.date}
                      </span>
                    )}
                  </div>
                  <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
                </div>
                <div className="mt-2">
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    {formatTemp(day.tempHighF)}
                  </span>
                  <span className="text-xs text-slate-400 ml-1.5 font-semibold">
                    {formatTemp(day.tempLowF)}
                  </span>
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-200/50 dark:border-slate-700/50 flex items-center justify-between text-[10px]">
                <span className="text-sky-600 dark:text-sky-400 font-semibold flex items-center gap-0.5">
                  <CloudRain className="w-3 h-3 inline" />
                  {day.rainChance}%
                </span>
                <span className="text-slate-400 truncate max-w-[65px]" title={day.summary}>
                  {day.summary}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weather Packing Advice & 1-Click Pack Suggestions */}
      <div className="mt-4 pt-4 border-t border-purple-50 dark:border-purple-950/50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Shirt className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {isZh ? '基于气候的衣物打包建议' : isFr ? 'Recommandations vestimentaires selon le climat' : 'Climate-Based Packing Recommendations'}
            </h4>
          </div>
          <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
            {isZh ? '一键添加至当前所选行李' : isFr ? 'Ajout en 1 clic dans votre bagage actif' : '1-Click adds directly to your current bag'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {recommendations.map((rec, i) => {
            const isAlreadyInBag = existingItemNames.has(rec.name.toLowerCase()) || addedItemNames.has(rec.name);

            return (
              <div 
                key={i}
                className="p-3 rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-purple-50/30 dark:bg-slate-800/40 flex items-center justify-between gap-3 hover:border-purple-300 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      rec.priority === 'REQUIRED' ? 'bg-rose-500' : 'bg-purple-500'
                    }`} />
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {rec.name}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {rec.why}
                  </p>
                </div>

                <button
                  onClick={() => handle1ClickPack(rec)}
                  disabled={isAlreadyInBag}
                  className={`h-7 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 transition-all cursor-pointer ${
                    isAlreadyInBag
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 cursor-default'
                      : 'bg-purple-600 hover:bg-purple-700 text-white shadow-2xs active:scale-95'
                  }`}
                  title={
                    isAlreadyInBag
                      ? (isZh ? '已在行李打包清单中' : isFr ? 'Déjà dans votre liste de bagages' : 'Already in your baggage checklist')
                      : (isZh ? '将此物品添加到当前行李' : isFr ? 'Ajouter cet article dans votre bagage actif' : 'Add this item to your active bag')
                  }
                >
                  {isAlreadyInBag ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{isZh ? '已装入' : isFr ? 'Emballé' : 'Packed'}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isZh ? '添加' : isFr ? 'Ajouter' : 'Add'}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  )}
</div>
  );
};
