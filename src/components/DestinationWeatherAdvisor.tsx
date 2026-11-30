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
    const isSummer = [5, 6, 7].includes(monthIdx);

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
        : `Average ${travelMonth}: ${hi}°F / ${lo}°F`;

    if (lower.includes('tokyo') || lower.includes('japan') || lower.includes('seoul')) {
      if (isWinter) {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'CHILLY', tempHighF: 54, tempLowF: 39, rainChance: 15, uvIndex: 4, summary: isFr ? 'Air hivernal frais et ensoleillé' : 'Crisp, sunny winter air' },
          { dayName: periodLabels[1], date: histDate, condition: 'CHILLY', tempHighF: 52, tempLowF: 37, rainChance: 15, uvIndex: 4, summary: isFr ? 'Ciel dégagé et soirées fraîches' : 'Clear skies & cold evenings' },
          { dayName: periodLabels[2], date: histDate, condition: 'CHILLY', tempHighF: 50, tempLowF: 35, rainChance: 20, uvIndex: 4, summary: isFr ? 'Froid sec et venteux' : 'Dry winter chill with wind' },
          { dayName: periodLabels[3], date: meanDate, condition: 'CHILLY', tempHighF: 52, tempLowF: 37, rainChance: 15, uvIndex: 4, summary: avgSummary(52, 37) },
          { dayName: periodLabels[4], date: histDate, condition: 'SUNNY', tempHighF: 53, tempLowF: 38, rainChance: 18, uvIndex: 4, summary: isFr ? 'Saison sèche, ~4 j de pluie/mois' : 'Dry season, ~4 rain days/mo' }
        ];
      } else if (isSummer) {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'RAIN', tempHighF: 84, tempLowF: 74, rainChance: 55, uvIndex: 9, summary: isFr ? 'Humidité estivale et pluie' : 'Summer humidity with rain' },
          { dayName: periodLabels[1], date: histDate, condition: 'SUNNY', tempHighF: 88, tempLowF: 77, rainChance: 35, uvIndex: 10, summary: isFr ? 'Chaleur et humidité urbaine' : 'Hot & humid city weather' },
          { dayName: periodLabels[2], date: histDate, condition: 'THUNDERSTORM', tempHighF: 89, tempLowF: 78, rainChance: 60, uvIndex: 9, summary: isFr ? 'Averses tropicales chaudes' : 'Warm tropical downpours' },
          { dayName: periodLabels[3], date: meanDate, condition: 'SUNNY', tempHighF: 87, tempLowF: 76, rainChance: 45, uvIndex: 10, summary: avgSummary(87, 76) },
          { dayName: periodLabels[4], date: histDate, condition: 'RAIN', tempHighF: 86, tempLowF: 75, rainChance: 50, uvIndex: 8, summary: isFr ? 'Forte humidité et averses' : 'High humidity & showers' }
        ];
      } else {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'CLOUDY', tempHighF: 68, tempLowF: 54, rainChance: 30, uvIndex: 6, summary: isFr ? 'Températures douces de mi-saison' : 'Mild transition temperatures' },
          { dayName: periodLabels[1], date: histDate, condition: 'SUNNY', tempHighF: 71, tempLowF: 56, rainChance: 25, uvIndex: 6, summary: isFr ? 'Climat agréable pour marcher' : 'Pleasant sightseeing climate' },
          { dayName: periodLabels[2], date: histDate, condition: 'CLOUDY', tempHighF: 69, tempLowF: 55, rainChance: 35, uvIndex: 5, summary: isFr ? 'Brise modérée et nuages' : 'Moderate breeze & clouds' },
          { dayName: periodLabels[3], date: meanDate, condition: 'SUNNY', tempHighF: 70, tempLowF: 55, rainChance: 30, uvIndex: 6, summary: avgSummary(70, 55) },
          { dayName: periodLabels[4], date: histDate, condition: 'RAIN', tempHighF: 67, tempLowF: 53, rainChance: 40, uvIndex: 5, summary: isFr ? 'Pluie saisonnière modérée' : 'Moderate seasonal rain' }
        ];
      }
    } else if (lower.includes('london') || lower.includes('uk') || lower.includes('seattle') || lower.includes('ireland') || lower.includes('londres')) {
      if (isWinter) {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'RAIN', tempHighF: 48, tempLowF: 39, rainChance: 65, uvIndex: 2, summary: isFr ? 'Bruine froide et ciel couvert' : 'Cold drizzle & overcast skies' },
          { dayName: periodLabels[1], date: histDate, condition: 'CLOUDY', tempHighF: 46, tempLowF: 37, rainChance: 55, uvIndex: 2, summary: isFr ? 'Ciel gris et air humide' : 'Grey skies & damp breeze' },
          { dayName: periodLabels[2], date: histDate, condition: 'RAIN', tempHighF: 45, tempLowF: 36, rainChance: 70, uvIndex: 2, summary: isFr ? 'Vent vif et pluie froide' : 'Brisk wind & cold rain' },
          { dayName: periodLabels[3], date: meanDate, condition: 'RAIN', tempHighF: 47, tempLowF: 38, rainChance: 65, uvIndex: 2, summary: avgSummary(47, 38) },
          { dayName: periodLabels[4], date: histDate, condition: 'RAIN', tempHighF: 46, tempLowF: 37, rainChance: 65, uvIndex: 2, summary: isFr ? 'Pluies fines et brouillard' : 'Frequent light rain & fog' }
        ];
      } else {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'CLOUDY', tempHighF: 69, tempLowF: 54, rainChance: 35, uvIndex: 5, summary: isFr ? 'Partiellement ensoleillé et tempéré' : 'Partly sunny & temperate' },
          { dayName: periodLabels[1], date: histDate, condition: 'RAIN', tempHighF: 66, tempLowF: 52, rainChance: 50, uvIndex: 4, summary: isFr ? 'Averses passagères et brise fraîche' : 'Passing showers & cool breeze' },
          { dayName: periodLabels[2], date: histDate, condition: 'SUNNY', tempHighF: 72, tempLowF: 55, rainChance: 25, uvIndex: 6, summary: isFr ? 'Confortable et lumineux' : 'Comfortable & bright' },
          { dayName: periodLabels[3], date: meanDate, condition: 'CLOUDY', tempHighF: 68, tempLowF: 53, rainChance: 35, uvIndex: 5, summary: avgSummary(68, 53) },
          { dayName: periodLabels[4], date: histDate, condition: 'RAIN', tempHighF: 67, tempLowF: 53, rainChance: 40, uvIndex: 5, summary: isFr ? 'Pluies occasionnelles éparses' : 'Scattered occasional rain' }
        ];
      }
    } else if (lower.includes('denver') || lower.includes('alps') || lower.includes('calgary') || lower.includes('tromso') || lower.includes('ski')) {
      if (isWinter) {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'SNOW', tempHighF: 43, tempLowF: 19, rainChance: 45, uvIndex: 3, summary: isFr ? 'Nuits sous zéro et neige' : 'Sub-freezing nights & snow' },
          { dayName: periodLabels[1], date: histDate, condition: 'CHILLY', tempHighF: 41, tempLowF: 17, rainChance: 35, uvIndex: 3, summary: isFr ? 'Froid sec ensoleillé et gel' : 'Sunny dry cold & frost' },
          { dayName: periodLabels[2], date: histDate, condition: 'SNOW', tempHighF: 39, tempLowF: 16, rainChance: 55, uvIndex: 3, summary: isFr ? 'Averses de neige en montagne' : 'Mountain snow showers' },
          { dayName: periodLabels[3], date: meanDate, condition: 'CHILLY', tempHighF: 42, tempLowF: 18, rainChance: 45, uvIndex: 3, summary: avgSummary(42, 18) },
          { dayName: periodLabels[4], date: histDate, condition: 'SNOW', tempHighF: 40, tempLowF: 17, rainChance: 50, uvIndex: 3, summary: isFr ? 'Faible humidité et neige périodique' : 'Low humidity, periodic snow' }
        ];
      } else {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'SUNNY', tempHighF: 84, tempLowF: 57, rainChance: 20, uvIndex: 8, summary: isFr ? 'Soleil chaud et air sec' : 'Warm sun & dry air' },
          { dayName: periodLabels[1], date: histDate, condition: 'THUNDERSTORM', tempHighF: 82, tempLowF: 56, rainChance: 45, uvIndex: 7, summary: isFr ? 'Orages d’après-midi en altitude' : 'Afternoon mountain thunder' },
          { dayName: periodLabels[2], date: histDate, condition: 'SUNNY', tempHighF: 86, tempLowF: 58, rainChance: 15, uvIndex: 8, summary: isFr ? 'Journées estivales claires' : 'Bright clear summer days' },
          { dayName: periodLabels[3], date: meanDate, condition: 'SUNNY', tempHighF: 84, tempLowF: 57, rainChance: 25, uvIndex: 8, summary: avgSummary(84, 57) },
          { dayName: periodLabels[4], date: histDate, condition: 'SUNNY', tempHighF: 83, tempLowF: 56, rainChance: 20, uvIndex: 8, summary: isFr ? 'Air sec et nuits fraîches' : 'Low humidity & cool nights' }
        ];
      }
    } else if (lower.includes('miami') || lower.includes('cancun') || lower.includes('orlando') || lower.includes('hawaii') || lower.includes('bali')) {
      if (isWinter) {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'SUNNY', tempHighF: 78, tempLowF: 65, rainChance: 20, uvIndex: 7, summary: isFr ? 'Soleil doux et agréable' : 'Mild warm sunshine' },
          { dayName: periodLabels[1], date: histDate, condition: 'SUNNY', tempHighF: 79, tempLowF: 66, rainChance: 15, uvIndex: 7, summary: isFr ? 'Brise côtière agréable' : 'Pleasant coastal breeze' },
          { dayName: periodLabels[2], date: histDate, condition: 'CLOUDY', tempHighF: 77, tempLowF: 64, rainChance: 25, uvIndex: 6, summary: isFr ? 'Nuages épars et temps doux' : 'Scattered clouds & comfort' },
          { dayName: periodLabels[3], date: meanDate, condition: 'SUNNY', tempHighF: 78, tempLowF: 65, rainChance: 20, uvIndex: 7, summary: avgSummary(78, 65) },
          { dayName: periodLabels[4], date: histDate, condition: 'SUNNY', tempHighF: 79, tempLowF: 66, rainChance: 15, uvIndex: 7, summary: isFr ? 'Saison hivernale sèche' : 'Dry winter season' }
        ];
      } else {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'SUNNY', tempHighF: 89, tempLowF: 79, rainChance: 40, uvIndex: 11, summary: isFr ? 'Soleil tropical intense' : 'Intense tropical sun' },
          { dayName: periodLabels[1], date: histDate, condition: 'THUNDERSTORM', tempHighF: 88, tempLowF: 78, rainChance: 65, uvIndex: 10, summary: isFr ? 'Orages côtiers en après-midi' : 'Afternoon coastal storm' },
          { dayName: periodLabels[2], date: histDate, condition: 'SUNNY', tempHighF: 90, tempLowF: 80, rainChance: 35, uvIndex: 11, summary: isFr ? 'Forte chaleur et humidité' : 'High heat & humidity' },
          { dayName: periodLabels[3], date: meanDate, condition: 'THUNDERSTORM', tempHighF: 89, tempLowF: 79, rainChance: 50, uvIndex: 11, summary: avgSummary(89, 79) },
          { dayName: periodLabels[4], date: histDate, condition: 'THUNDERSTORM', tempHighF: 88, tempLowF: 78, rainChance: 60, uvIndex: 10, summary: isFr ? 'Averses quotidiennes (saison humide)' : 'Wet season daily showers' }
        ];
      }
    } else {
      // Default global norms
      if (isWinter) {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'CHILLY', tempHighF: 49, tempLowF: 35, rainChance: 30, uvIndex: 3, summary: isFr ? 'Fraîcheur saisonnière vive' : 'Crisp seasonal chill' },
          { dayName: periodLabels[1], date: histDate, condition: 'CLOUDY', tempHighF: 47, tempLowF: 34, rainChance: 35, uvIndex: 3, summary: isFr ? 'Ciel couvert et vent frais' : 'Overcast & cool breeze' },
          { dayName: periodLabels[2], date: histDate, condition: 'CHILLY', tempHighF: 48, tempLowF: 33, rainChance: 25, uvIndex: 3, summary: isFr ? 'Matins froids et gel' : 'Cold mornings & frost' },
          { dayName: periodLabels[3], date: meanDate, condition: 'CHILLY', tempHighF: 48, tempLowF: 34, rainChance: 30, uvIndex: 3, summary: avgSummary(48, 34) },
          { dayName: periodLabels[4], date: histDate, condition: 'CLOUDY', tempHighF: 49, tempLowF: 35, rainChance: 30, uvIndex: 3, summary: isFr ? 'Conditions hivernales typiques' : 'Typical winter conditions' }
        ];
      } else if (isSummer) {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'SUNNY', tempHighF: 82, tempLowF: 65, rainChance: 25, uvIndex: 8, summary: isFr ? 'Journées chaudes et ensoleillées' : 'Warm & sunny travel days' },
          { dayName: periodLabels[1], date: histDate, condition: 'CLOUDY', tempHighF: 80, tempLowF: 64, rainChance: 35, uvIndex: 7, summary: isFr ? 'Ciel d’été agréable' : 'Pleasant summer skies' },
          { dayName: periodLabels[2], date: histDate, condition: 'SUNNY', tempHighF: 84, tempLowF: 66, rainChance: 20, uvIndex: 8, summary: isFr ? 'Après-midi chauds' : 'Warm afternoon warmth' },
          { dayName: periodLabels[3], date: meanDate, condition: 'SUNNY', tempHighF: 82, tempLowF: 65, rainChance: 25, uvIndex: 8, summary: avgSummary(82, 65) },
          { dayName: periodLabels[4], date: histDate, condition: 'SUNNY', tempHighF: 81, tempLowF: 64, rainChance: 25, uvIndex: 8, summary: isFr ? 'Normes estivales typiques' : 'Typical summer norms' }
        ];
      } else {
        return [
          { dayName: periodLabels[0], date: histDate, condition: 'CLOUDY', tempHighF: 66, tempLowF: 50, rainChance: 30, uvIndex: 5, summary: isFr ? 'Températures saisonnières douces' : 'Mild seasonal temperatures' },
          { dayName: periodLabels[1], date: histDate, condition: 'SUNNY', tempHighF: 69, tempLowF: 52, rainChance: 25, uvIndex: 6, summary: isFr ? 'Journées claires et tempérées' : 'Bright & temperate days' },
          { dayName: periodLabels[2], date: histDate, condition: 'RAIN', tempHighF: 64, tempLowF: 48, rainChance: 45, uvIndex: 4, summary: isFr ? 'Averses légères occasionnelles' : 'Occasional light showers' },
          { dayName: periodLabels[3], date: meanDate, condition: 'SUNNY', tempHighF: 66, tempLowF: 50, rainChance: 30, uvIndex: 5, summary: avgSummary(66, 50) },
          { dayName: periodLabels[4], date: histDate, condition: 'CLOUDY', tempHighF: 67, tempLowF: 51, rainChance: 30, uvIndex: 5, summary: isFr ? 'Temps modéré typique' : 'Typical moderate weather' }
        ];
      }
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
