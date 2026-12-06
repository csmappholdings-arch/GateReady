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
  const { lang, isFr } = useLanguage();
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
  const city = hasDestination ? formatLocalizedLocation(rawCity!, lang) : (isFr ? 'Destination non définie' : 'Destination Not Set');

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
                {isFr ? 'Climat de la destination et conseils vestimentaires' : 'Destination Climate & Clothing Advisor'}
              </span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {isFr ? 'Ajoutez une destination pour voir les conseils climatiques saisonniers' : 'Add a destination to see seasonal climate advice'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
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
                <span>{isFr ? 'Ajouter une destination' : 'Add Destination'}</span>
              </button>
            ) : (
              <form onSubmit={handleSaveDestination} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder={isFr ? 'ex. Londres, Tokyo, Miami' : 'e.g. London, Tokyo, Miami'}
                  value={destinationInput}
                  onChange={(e) => setDestinationInput(e.target.value)}
                  className="h-9 px-3 text-xs rounded-xl border border-purple-300 dark:border-purple-700 bg-purple-50/50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="h-9 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer"
                >
                  {isFr ? 'Enregistrer' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingDestination(false)}
                  className="h-9 px-2 rounded-xl text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                >
                  {isFr ? 'Annuler' : 'Cancel'}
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
    ? departureDateObj.toLocaleString(isFr ? 'fr-CA' : 'en-US', { month: 'long' })
    : (isFr ? 'décembre' : 'December');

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

    const periodLabels = isFr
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

    const histDate = isFr ? 'Norme historique' : 'Historical Norm';
    const meanDate = isFr ? 'Moyenne mensuelle' : 'Monthly Mean';
    const avgSummary = (hi: number, lo: number) =>
      isFr
        ? `Moyenne (${travelMonth}) : ${formatTemp(hi)} / ${formatTemp(lo)}`
        : `Average ${travelMonth}: ${formatTemp(hi)} / ${formatTemp(lo)}`;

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
      { dayName: periodLabels[0], date: histDate, condition: c1, tempHighF: hi - 1, tempLowF: lo - 1, rainChance: rain, uvIndex: uv, summary: isFr ? s1Fr : s1En },
      { dayName: periodLabels[1], date: histDate, condition: rain >= 45 ? 'RAIN' : 'CLOUDY', tempHighF: hi, tempLowF: lo, rainChance: Math.min(85, rain + 5), uvIndex: uv, summary: isFr ? s2Fr : s2En },
      { dayName: periodLabels[2], date: histDate, condition: hi >= 72 ? 'SUNNY' : c1, tempHighF: hi + 2, tempLowF: lo + 1, rainChance: Math.max(10, rain - 5), uvIndex: Math.min(11, uv + 1), summary: isFr ? s3Fr : s3En },
      { dayName: periodLabels[3], date: meanDate, condition: c1, tempHighF: hi, tempLowF: lo, rainChance: rain, uvIndex: uv, summary: avgSummary(hi, lo) },
      { dayName: periodLabels[4], date: histDate, condition: rain >= 45 ? 'RAIN' : c1, tempHighF: hi, tempLowF: lo, rainChance: rain, uvIndex: uv, summary: isFr ? pFr : pEn }
    ];

    if (lower.includes('tokyo') || lower.includes('japan') || lower.includes('japon') || lower.includes('osaka') || lower.includes('kyoto') || lower.includes('seoul')) {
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
      lower.includes('irlande')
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
    } else if (lower.includes('seattle') || lower.includes('vancouver') || lower.includes('portland')) {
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
      lower.includes('frankfurt')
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
      lower.includes('ski')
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
      lower.includes('milan')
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
      lower.includes('philadelphia')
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
    } else if (lower.includes('miami') || lower.includes('cancun') || lower.includes('orlando') || lower.includes('hawaii') || lower.includes('bali') || lower.includes('bangkok') || lower.includes('singapore') || lower.includes('singapour')) {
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

  const forecast = getSeasonalClimateNorms(city);
  const maxRain = Math.max(...forecast.map(f => f.rainChance));
  const minTemp = Math.min(...forecast.map(f => f.tempLowF));
  const maxTemp = Math.max(...forecast.map(f => f.tempHighF));

  // Determine smart packing recommendations
  const recommendations: PackingRecommendation[] = [];

  if (maxRain >= 50) {
    recommendations.push({
      name: isFr ? 'Parapluie de voyage compact' : 'Compact Travel Umbrella',
      category: 'Accessories',
      why: isFr
        ? `Fréquence typique de ${maxRain} % de jours pluvieux en ${travelMonth}`
        : `${maxRain}% typical rainy-day frequency in ${travelMonth}`,
      priority: 'REQUIRED'
    });
    recommendations.push({
      name: isFr ? 'Coupe-vent imperméable compressible' : 'Packable Waterproof Rain Shell',
      category: 'Outerwear',
      why: isFr
        ? 'Protège vos vêtements de la pluie sans encombrer le sac'
        : 'Keep clothing dry without taking excess bag volume',
      priority: 'RECOMMENDED'
    });
    recommendations.push({
      name: isFr ? "Chaussures de marche résistantes à l'eau" : 'Water-Resistant Walking Shoes',
      category: 'Clothing',
      why: isFr
        ? 'Évite les chaussettes trempées sur les trottoirs mouillés'
        : 'Prevent soggy socks on wet sidewalks',
      priority: 'RECOMMENDED'
    });
  }

  if (minTemp <= 45) {
    recommendations.push({
      name: isFr ? 'Couches de base thermiques en mérinos' : 'Thermal Merino Base Layers',
      category: 'Clothing',
      why: isFr
        ? `Températures nocturnes descendant jusqu’à ${formatTemp(minTemp)}`
        : `Night temperatures dip to ${minTemp}°F (${Math.round((minTemp - 32) * 5 / 9)}°C)`,
      priority: 'REQUIRED'
    });
    recommendations.push({
      name: isFr ? 'Manteau d’hiver isolant' : 'Insulated Puffer Jacket',
      category: 'Outerwear',
      why: isFr
        ? 'Déplacements matinaux froids ou sous le point de congélation'
        : 'Sub-freezing or chilly morning transit',
      priority: 'REQUIRED'
    });
    recommendations.push({
      name: isFr ? 'Tuque en laine et gants tactiles' : 'Wool Beanie & Touchscreen Gloves',
      category: 'Accessories',
      why: isFr
        ? 'Protection contre le refroidissement éolien tout en utilisant votre téléphone'
        : 'Wind chill protection while using phone maps outdoors',
      priority: 'RECOMMENDED'
    });
  } else if (maxTemp >= 80) {
    recommendations.push({
      name: isFr ? 'Lunettes de soleil protection UV' : 'UV Protection Sunglasses',
      category: 'Accessories',
      why: isFr
        ? 'Forte exposition solaire pendant les visites de jour'
        : 'High solar exposure and daytime sightseeing',
      priority: 'REQUIRED'
    });
    recommendations.push({
      name: isFr ? 'Crème solaire format voyage (100 ml / conforme TSA)' : 'Travel-Size Sunscreen (3.4oz / TSA approved)',
      category: 'Toiletries',
      why: isFr
        ? 'Protection solaire conforme à la règle 3-1-1 TSA / ACSTA'
        : 'TSA 3-1-1 compliant sun protection',
      priority: 'REQUIRED'
    });
    recommendations.push({
      name: isFr ? 'T-shirts respirants en lin / séchage rapide (x3)' : 'Breathable Linen / Quick-Dry Shirts (x3)',
      category: 'Clothing',
      why: isFr
        ? `Chaleur humide jusqu’à ${formatTemp(maxTemp)}`
        : `Humid temperatures up to ${maxTemp}°F (${Math.round((maxTemp - 32) * 5 / 9)}°C)`,
      priority: 'RECOMMENDED'
    });
    recommendations.push({
      name: isFr ? 'Sachets d’électrolytes d’hydratation' : 'Electrolyte Hydration Packets',
      category: 'Toiletries',
      why: isFr
        ? 'Prévient la déshydratation lors des journées chaudes'
        : 'Prevent dehydration during hot travel days',
      priority: 'OPTIONAL'
    });
  } else {
    // Moderate weather
    recommendations.push({
      name: isFr ? 'Cardigan léger ou couche polyvalente' : 'Lightweight Versatile Cardigan / Layer',
      category: 'Clothing',
      why: isFr
        ? 'Transition facile entre journées douces et soirées fraîches'
        : 'Easy transition between warm daytime and cool evenings',
      priority: 'RECOMMENDED'
    });
    recommendations.push({
      name: isFr ? 'Espadrilles de marche confortables' : 'Comfortable Walking Sneakers',
      category: 'Clothing',
      why: isFr
        ? 'Longues marches et déplacements dans les aérogares'
        : 'Pavement walking & airport terminal transit',
      priority: 'RECOMMENDED'
    });
  }

  // Always recommend universal adapter if international
  if (
    city.toLowerCase().includes('uk') ||
    city.toLowerCase().includes('london') ||
    city.toLowerCase().includes('londres') ||
    city.toLowerCase().includes('japan') ||
    city.toLowerCase().includes('japon') ||
    city.toLowerCase().includes('europe') ||
    city.toLowerCase().includes('paris') ||
    city.toLowerCase().includes('rome')
  ) {
    recommendations.push({
      name: isFr ? 'Adaptateur de courant universel' : 'Universal Power Adapter Brick',
      category: 'Accessories',
      why: isFr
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
      isFr ? 'Compartiment principal' : 'Main Compartment',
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
                {isFr ? 'Climat de la destination et conseils vestimentaires' : 'Destination Climate & Clothing Advisor'}
              </span>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                !hasDepartureDate
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                  : 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300'
              }`}>
                {!hasDepartureDate
                  ? (isFr ? `Exemple (moy. ${travelMonth})` : `Example (${travelMonth} Avg)`)
                  : (isFr ? `Typique en ${travelMonth} · Norme historique` : `Typical ${travelMonth} · Historical Norm`)}
              </span>
              <span className="text-[9px] font-semibold text-slate-500 dark:text-slate-400">
                {!hasDepartureDate 
                  ? (isFr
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
            {isFr ? 'Ville' : 'City'}
          </button>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
          >
            <span>
              {isCollapsed
                ? (isFr ? 'Afficher la météo' : 'Show Weather')
                : (isFr ? 'Réduire' : 'Collapse')}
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
                label={isFr ? 'Ville ou aéroport de destination' : 'Destination City or Airport'}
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
                  {isFr ? 'Annuler' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer"
                >
                  {isFr ? 'Enregistrer la ville' : 'Save City'}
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
              {isFr
                ? `Exemple : typique pour ${travelMonth} à ${city} — ce n'est pas une prévision en direct. Indiquez votre date de départ pour correspondre à votre mois de voyage.`
                : `Example: typical ${travelMonth} in ${city} — not a live forecast. Set your departure date to match your travel month.`}
            </span>
          </div>
          <span className="text-[11px] text-amber-800/90 dark:text-amber-300/90 font-medium shrink-0">
            {isFr ? 'Moyennes historiques saisonnières à titre indicatif' : 'Seasonal historical averages for packing reference'}
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-2 p-3 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-800/60 text-xs text-purple-900 dark:text-purple-200 mb-3">
          <Info className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
          <span className="font-semibold">
            {isFr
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
              {isFr ? 'Recommandations vestimentaires selon le climat' : 'Climate-Based Packing Recommendations'}
            </h4>
          </div>
          <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
            {isFr ? 'Ajout en 1 clic dans votre bagage actif' : '1-Click adds directly to your current bag'}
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
                      ? (isFr ? 'Déjà dans votre liste de bagages' : 'Already in your baggage checklist')
                      : (isFr ? 'Ajouter cet article dans votre bagage actif' : 'Add this item to your active bag')
                  }
                >
                  {isAlreadyInBag ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{isFr ? 'Emballé' : 'Packed'}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isFr ? 'Ajouter' : 'Add'}</span>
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
