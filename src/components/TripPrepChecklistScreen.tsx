import React, { useState, useMemo, useEffect } from 'react';
import { Trip } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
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
  Compass,
  ShieldAlert,
  Copy,
  Shirt,
  PackageCheck,
  Receipt,
  Scale
} from 'lucide-react';
import { AirportCitySearchInput } from './AirportCitySearchInput';
import { TerminalHubMapsAdvisor } from './TerminalHubMapsAdvisor';
import { getDestinationSafetyIntel } from '../data/emergencyNumbers';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { useLanguage } from '../i18n/LanguageContext';
import { TRIAL_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';

interface TripPrepChecklistScreenProps {
  trip: Trip;
  initialSubTab?: 'PREP' | 'MAPS';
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

export const TripPrepChecklistScreen: React.FC<TripPrepChecklistScreenProps> = ({ trip, initialSubTab }) => {
  const { updateTripDetails, addItemToBag, selectedBagId, tempUnit, setTempUnit } = usePacking();
  const { isPro, openPaywall } = useSubscription();
  const { isFr } = useLanguage();
  const activeTrialCta = isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const activeTrialTerms = isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;

  const rawCity = trip.destinationCity?.trim();
  const hasRealDestination = Boolean(rawCity && rawCity.length > 1);
  const city = hasRealDestination ? rawCity! : '';

  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');
  const isCar = !isFlight && (trip.travelType === 'CAR' || (Boolean(trip.seatClassOrCarSize) && /car|suv|sedan|truck|van|overland/i.test(trip.seatClassOrCarSize || '')));
  const isTrain = !isFlight && (trip.travelType === 'TRAIN' || (Boolean(trip.seatClassOrCarSize) && /train|rail/i.test(trip.seatClassOrCarSize || '')));
  const isCruise = !isFlight && (trip.travelType === 'CRUISE' || (Boolean(trip.seatClassOrCarSize) && /cruise|stateroom|ship|porthole/i.test(trip.seatClassOrCarSize || '')));
  const isBus = !isFlight && (trip.travelType === 'BUS' || (Boolean(trip.seatClassOrCarSize) && /bus/i.test(trip.seatClassOrCarSize || '')));

  const [intelSubTab, setIntelSubTab] = useState<'PREP' | 'MAPS'>(initialSubTab || 'PREP');

  useEffect(() => {
    if ((isCar || isBus) && intelSubTab === 'MAPS') {
      setIntelSubTab('PREP');
    }
  }, [isCar, isBus, intelSubTab]);
  const [destinationInput, setDestinationInput] = useState(trip.destinationCity || '');
  const [isEditingDestination, setIsEditingDestination] = useState(false);
  const [addedItems, setAddedItems] = useState<Set<string>>(new Set());
  const [tripDays, setTripDays] = useState(5);

  // Capsule Wardrobe Matrix State
  const [capsuleTops, setCapsuleTops] = useState(5);
  const [capsuleBottoms, setCapsuleBottoms] = useState(4);
  const [capsuleLayers, setCapsuleLayers] = useState(3);
  const [capsuleShoes, setCapsuleShoes] = useState(2);
  const [capsuleAdded, setCapsuleAdded] = useState(false);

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
  }, [rawSafetyIntel, isFr]);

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
      travelMonth: refDate.toLocaleString(isFr ? 'fr-CA' : 'en-US', { month: 'long' }),
      monthIdx: refDate.getMonth(),
    };
  }, [trip.departureDate, isFr]);

  // 1. Seasonal Climate Historical Norms (Free for all users — never a live forecast)
  const forecast: WeatherForecastDay[] = useMemo(() => {
    if (!hasRealDestination) return [];

    const lower = city.toLowerCase();
    const isWinter = [11, 0, 1].includes(monthIdx);
    const isSummer = [5, 6, 7].includes(monthIdx);
    const periods = isFr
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
    const histLabel = isFr ? 'Norme historique' : 'Historical Norm';
    const meanLabel = isFr ? 'Moyenne mensuelle' : 'Monthly Mean';
    const fmtRange = (hiF: number, loF: number) =>
      tempUnit === 'C'
        ? `${Math.round((hiF - 32) * 5 / 9)}°C / ${Math.round((loF - 32) * 5 / 9)}°C`
        : `${hiF}°F / ${loF}°F`;

    if (lower.includes('london') || lower.includes('uk') || lower.includes('seattle') || lower.includes('ireland')) {
      return isWinter ? [
        { dayName: periods[0], date: histLabel, condition: 'RAIN', tempHighF: 48, tempLowF: 39, rainChance: 65, uvIndex: 2, summary: isFr ? 'Bruine froide et ciel couvert' : 'Cold drizzle & overcast skies' },
        { dayName: periods[1], date: histLabel, condition: 'CLOUDY', tempHighF: 46, tempLowF: 37, rainChance: 55, uvIndex: 2, summary: isFr ? 'Ciel gris et brise fraîche' : 'Grey skies & damp breeze' },
        { dayName: periods[2], date: histLabel, condition: 'RAIN', tempHighF: 45, tempLowF: 36, rainChance: 70, uvIndex: 2, summary: isFr ? 'Vent vif et pluie froide' : 'Brisk wind & cold rain' },
        { dayName: periods[3], date: meanLabel, condition: 'RAIN', tempHighF: 47, tempLowF: 38, rainChance: 65, uvIndex: 2, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(47, 38)}` : `Average ${travelMonth}: 47°F / 38°F` },
        { dayName: periods[4], date: histLabel, condition: 'RAIN', tempHighF: 46, tempLowF: 37, rainChance: 65, uvIndex: 2, summary: isFr ? 'Pluie légère fréquente et brouillard' : 'Frequent light rain & fog' }
      ] : [
        { dayName: periods[0], date: histLabel, condition: 'CLOUDY', tempHighF: 69, tempLowF: 54, rainChance: 35, uvIndex: 5, summary: isFr ? 'Partiellement ensoleillé et tempéré' : 'Partly sunny & temperate' },
        { dayName: periods[1], date: histLabel, condition: 'RAIN', tempHighF: 66, tempLowF: 52, rainChance: 50, uvIndex: 4, summary: isFr ? 'Averses passagères et brise fraîche' : 'Passing showers & cool breeze' },
        { dayName: periods[2], date: histLabel, condition: 'SUNNY', tempHighF: 72, tempLowF: 55, rainChance: 25, uvIndex: 6, summary: isFr ? 'Agréable et lumineux' : 'Comfortable & bright' },
        { dayName: periods[3], date: meanLabel, condition: 'CLOUDY', tempHighF: 68, tempLowF: 53, rainChance: 35, uvIndex: 5, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(68, 53)}` : `Average ${travelMonth}: 68°F / 53°F` },
        { dayName: periods[4], date: histLabel, condition: 'RAIN', tempHighF: 67, tempLowF: 53, rainChance: 40, uvIndex: 5, summary: isFr ? 'Pluies éparses occasionnelles' : 'Scattered occasional rain' }
      ];
    } else if (lower.includes('tokyo') || lower.includes('japan') || lower.includes('seoul')) {
      return isWinter ? [
        { dayName: periods[0], date: histLabel, condition: 'CHILLY', tempHighF: 54, tempLowF: 39, rainChance: 15, uvIndex: 4, summary: isFr ? 'Air hivernal vif et ensoleillé' : 'Crisp, sunny winter air' },
        { dayName: periods[1], date: histLabel, condition: 'CHILLY', tempHighF: 52, tempLowF: 37, rainChance: 15, uvIndex: 4, summary: isFr ? 'Ciel dégagé et soirées froides' : 'Clear skies & cold evenings' },
        { dayName: periods[2], date: histLabel, condition: 'CHILLY', tempHighF: 50, tempLowF: 35, rainChance: 20, uvIndex: 4, summary: isFr ? 'Froid sec hivernal et vent' : 'Dry winter chill with wind' },
        { dayName: periods[3], date: meanLabel, condition: 'CHILLY', tempHighF: 52, tempLowF: 37, rainChance: 15, uvIndex: 4, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(52, 37)}` : `Average ${travelMonth}: 52°F / 37°F` },
        { dayName: periods[4], date: histLabel, condition: 'SUNNY', tempHighF: 53, tempLowF: 38, rainChance: 18, uvIndex: 4, summary: isFr ? 'Saison sèche, env. 4 jours de pluie/mois' : 'Dry season, ~4 rain days/mo' }
      ] : isSummer ? [
        { dayName: periods[0], date: histLabel, condition: 'RAIN', tempHighF: 84, tempLowF: 74, rainChance: 55, uvIndex: 9, summary: isFr ? 'Humidité estivale et pluie' : 'Summer humidity with rain' },
        { dayName: periods[1], date: histLabel, condition: 'SUNNY', tempHighF: 88, tempLowF: 77, rainChance: 35, uvIndex: 10, summary: isFr ? 'Temps chaud et humide en ville' : 'Hot & humid city weather' },
        { dayName: periods[2], date: histLabel, condition: 'THUNDERSTORM', tempHighF: 89, tempLowF: 78, rainChance: 60, uvIndex: 9, summary: isFr ? 'Averses tropicales chaudes' : 'Warm tropical downpours' },
        { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 87, tempLowF: 76, rainChance: 45, uvIndex: 10, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(87, 76)}` : `Average ${travelMonth}: 87°F / 76°F` },
        { dayName: periods[4], date: histLabel, condition: 'RAIN', tempHighF: 86, tempLowF: 75, rainChance: 50, uvIndex: 8, summary: isFr ? 'Forte humidité et averses' : 'High humidity & showers' }
      ] : [
        { dayName: periods[0], date: histLabel, condition: 'CLOUDY', tempHighF: 68, tempLowF: 54, rainChance: 30, uvIndex: 6, summary: isFr ? 'Températures de transition douces' : 'Mild transition temperatures' },
        { dayName: periods[1], date: histLabel, condition: 'SUNNY', tempHighF: 71, tempLowF: 56, rainChance: 25, uvIndex: 6, summary: isFr ? 'Climat agréable pour visiter' : 'Pleasant sightseeing climate' },
        { dayName: periods[2], date: histLabel, condition: 'CLOUDY', tempHighF: 69, tempLowF: 55, rainChance: 35, uvIndex: 5, summary: isFr ? 'Brise modérée et nuages' : 'Moderate breeze & clouds' },
        { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 70, tempLowF: 55, rainChance: 30, uvIndex: 6, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(70, 55)}` : `Average ${travelMonth}: 70°F / 55°F` },
        { dayName: periods[4], date: histLabel, condition: 'RAIN', tempHighF: 67, tempLowF: 53, rainChance: 40, uvIndex: 5, summary: isFr ? 'Pluies saisonnières modérées' : 'Moderate seasonal rain' }
      ];
    } else if (lower.includes('miami') || lower.includes('cancun') || lower.includes('hawaii') || lower.includes('bali')) {
      return isWinter ? [
        { dayName: periods[0], date: histLabel, condition: 'SUNNY', tempHighF: 78, tempLowF: 65, rainChance: 20, uvIndex: 7, summary: isFr ? 'Soleil doux et chaud' : 'Mild warm sunshine' },
        { dayName: periods[1], date: histLabel, condition: 'SUNNY', tempHighF: 79, tempLowF: 66, rainChance: 15, uvIndex: 7, summary: isFr ? 'Brise côtière agréable' : 'Pleasant coastal breeze' },
        { dayName: periods[2], date: histLabel, condition: 'CLOUDY', tempHighF: 77, tempLowF: 64, rainChance: 25, uvIndex: 6, summary: isFr ? 'Nuages épars et confort' : 'Scattered clouds & comfort' },
        { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 78, tempLowF: 65, rainChance: 20, uvIndex: 7, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(78, 65)}` : `Average ${travelMonth}: 78°F / 65°F` },
        { dayName: periods[4], date: histLabel, condition: 'SUNNY', tempHighF: 79, tempLowF: 66, rainChance: 15, uvIndex: 7, summary: isFr ? 'Saison hivernale sèche' : 'Dry winter season' }
      ] : [
        { dayName: periods[0], date: histLabel, condition: 'SUNNY', tempHighF: 89, tempLowF: 79, rainChance: 40, uvIndex: 11, summary: isFr ? 'Soleil tropical intense' : 'Intense tropical sun' },
        { dayName: periods[1], date: histLabel, condition: 'THUNDERSTORM', tempHighF: 88, tempLowF: 78, rainChance: 65, uvIndex: 10, summary: isFr ? 'Orages côtiers en après-midi' : 'Afternoon coastal storm' },
        { dayName: periods[2], date: histLabel, condition: 'SUNNY', tempHighF: 90, tempLowF: 80, rainChance: 35, uvIndex: 11, summary: isFr ? 'Chaleur et humidité élevées' : 'High heat & humidity' },
        { dayName: periods[3], date: meanLabel, condition: 'THUNDERSTORM', tempHighF: 89, tempLowF: 79, rainChance: 50, uvIndex: 11, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(89, 79)}` : `Average ${travelMonth}: 89°F / 79°F` },
        { dayName: periods[4], date: histLabel, condition: 'THUNDERSTORM', tempHighF: 88, tempLowF: 78, rainChance: 60, uvIndex: 10, summary: isFr ? 'Averses quotidiennes en saison humide' : 'Wet season daily showers' }
      ];
    } else if (lower.includes('denver') || lower.includes('alps') || lower.includes('calgary') || lower.includes('tromso') || lower.includes('ski')) {
      return isWinter ? [
        { dayName: periods[0], date: histLabel, condition: 'SNOW', tempHighF: 43, tempLowF: 19, rainChance: 45, uvIndex: 3, summary: isFr ? 'Nuits sous zéro et neige' : 'Sub-freezing nights & snow' },
        { dayName: periods[1], date: histLabel, condition: 'CHILLY', tempHighF: 41, tempLowF: 17, rainChance: 35, uvIndex: 3, summary: isFr ? 'Froid sec ensoleillé et gel' : 'Sunny dry cold & frost' },
        { dayName: periods[2], date: histLabel, condition: 'SNOW', tempHighF: 39, tempLowF: 16, rainChance: 55, uvIndex: 3, summary: isFr ? 'Averses de neige en montagne' : 'Mountain snow showers' },
        { dayName: periods[3], date: meanLabel, condition: 'CHILLY', tempHighF: 42, tempLowF: 18, rainChance: 45, uvIndex: 3, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(42, 18)}` : `Average ${travelMonth}: 42°F / 18°F` },
        { dayName: periods[4], date: histLabel, condition: 'SNOW', tempHighF: 40, tempLowF: 17, rainChance: 50, uvIndex: 3, summary: isFr ? 'Faible humidité, neige périodique' : 'Low humidity, periodic snow' }
      ] : [
        { dayName: periods[0], date: histLabel, condition: 'SUNNY', tempHighF: 84, tempLowF: 57, rainChance: 20, uvIndex: 8, summary: isFr ? 'Soleil chaud et air sec' : 'Warm sun & dry air' },
        { dayName: periods[1], date: histLabel, condition: 'THUNDERSTORM', tempHighF: 82, tempLowF: 56, rainChance: 45, uvIndex: 7, summary: isFr ? 'Orages en montagne l’après-midi' : 'Afternoon mountain thunder' },
        { dayName: periods[2], date: histLabel, condition: 'SUNNY', tempHighF: 86, tempLowF: 58, rainChance: 15, uvIndex: 8, summary: isFr ? 'Journées d’été claires et lumineuses' : 'Bright clear summer days' },
        { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 84, tempLowF: 57, rainChance: 25, uvIndex: 8, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(84, 57)}` : `Average ${travelMonth}: 84°F / 57°F` },
        { dayName: periods[4], date: histLabel, condition: 'SUNNY', tempHighF: 83, tempLowF: 56, rainChance: 20, uvIndex: 8, summary: isFr ? 'Faible humidité et nuits fraîches' : 'Low humidity & cool nights' }
      ];
    }

    return isWinter ? [
      { dayName: periods[0], date: histLabel, condition: 'CHILLY', tempHighF: 49, tempLowF: 35, rainChance: 30, uvIndex: 3, summary: isFr ? 'Fraîcheur saisonnière vive' : 'Crisp seasonal chill' },
      { dayName: periods[1], date: histLabel, condition: 'CLOUDY', tempHighF: 47, tempLowF: 34, rainChance: 35, uvIndex: 3, summary: isFr ? 'Ciel couvert et brise fraîche' : 'Overcast & cool breeze' },
      { dayName: periods[2], date: histLabel, condition: 'CHILLY', tempHighF: 48, tempLowF: 33, rainChance: 25, uvIndex: 3, summary: isFr ? 'Matins froids et gelées' : 'Cold mornings & frost' },
      { dayName: periods[3], date: meanLabel, condition: 'CHILLY', tempHighF: 48, tempLowF: 34, rainChance: 30, uvIndex: 3, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(48, 34)}` : `Average ${travelMonth}: 48°F / 34°F` },
      { dayName: periods[4], date: histLabel, condition: 'CLOUDY', tempHighF: 49, tempLowF: 35, rainChance: 30, uvIndex: 3, summary: isFr ? 'Conditions hivernales typiques' : 'Typical winter conditions' }
    ] : isSummer ? [
      { dayName: periods[0], date: histLabel, condition: 'SUNNY', tempHighF: 82, tempLowF: 65, rainChance: 25, uvIndex: 8, summary: isFr ? 'Journées chaudes et ensoleillées' : 'Warm & sunny travel days' },
      { dayName: periods[1], date: histLabel, condition: 'CLOUDY', tempHighF: 80, tempLowF: 64, rainChance: 35, uvIndex: 7, summary: isFr ? 'Ciel estival agréable' : 'Pleasant summer skies' },
      { dayName: periods[2], date: histLabel, condition: 'SUNNY', tempHighF: 84, tempLowF: 66, rainChance: 20, uvIndex: 8, summary: isFr ? 'Chaleur d’après-midi' : 'Warm afternoon warmth' },
      { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 82, tempLowF: 65, rainChance: 25, uvIndex: 8, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(82, 65)}` : `Average ${travelMonth}: 82°F / 65°F` },
      { dayName: periods[4], date: histLabel, condition: 'SUNNY', tempHighF: 81, tempLowF: 64, rainChance: 25, uvIndex: 8, summary: isFr ? 'Normes estivales typiques' : 'Typical summer norms' }
    ] : [
      { dayName: periods[0], date: histLabel, condition: 'CLOUDY', tempHighF: 66, tempLowF: 50, rainChance: 30, uvIndex: 5, summary: isFr ? 'Températures saisonnières douces' : 'Mild seasonal temperatures' },
      { dayName: periods[1], date: histLabel, condition: 'SUNNY', tempHighF: 69, tempLowF: 52, rainChance: 25, uvIndex: 6, summary: isFr ? 'Journées lumineuses et tempérées' : 'Bright & temperate days' },
      { dayName: periods[2], date: histLabel, condition: 'RAIN', tempHighF: 64, tempLowF: 48, rainChance: 45, uvIndex: 4, summary: isFr ? 'Averses légères occasionnelles' : 'Occasional light showers' },
      { dayName: periods[3], date: meanLabel, condition: 'SUNNY', tempHighF: 66, tempLowF: 50, rainChance: 30, uvIndex: 5, summary: isFr ? `Moyenne ${travelMonth} : ${fmtRange(66, 50)}` : `Average ${travelMonth}: 66°F / 50°F` },
      { dayName: periods[4], date: histLabel, condition: 'CLOUDY', tempHighF: 67, tempLowF: 51, rainChance: 30, uvIndex: 5, summary: isFr ? 'Temps modéré typique' : 'Typical moderate weather' }
    ];
  }, [city, hasRealDestination, monthIdx, travelMonth, isFr, tempUnit]);

  // Temperature unit conversion helper
  const formatTemp = (f: number) => {
    if (tempUnit === 'C') {
      return `${Math.round((f - 32) * 5 / 9)}°C`;
    }
    return `${f}°F`;
  };

  // 2. Travel Cash & Digital Payment Profile
  const cashProfile: CashAdviceProfile = useMemo(() => {
    const lower = city.toLowerCase();

    if (lower.includes('london') || lower.includes('uk')) {
      return isFr ? {
        digitalScore: 95,
        ratingText: 'Société quasi sans argent comptant',
        primaryAdvice: 'La quasi-totalité des autobus londoniens, du métro (Tube), des cafés et des marchés privilégient Apple/Google Pay ou la carte sans contact. Plusieurs commerces n’acceptent plus l’argent comptant.',
        cardAcceptance: 'Acceptation à 99 % (Visa, Mastercard, Amex)',
        contactlessSupport: 'Universel (Apple Pay / Google Pay / cartes sans contact)',
        tippingCustom: 'Des frais de service discrétionnaires de 12,5 % sont habituellement inclus sur l’addition au restaurant. Le pourboire en espèces est facultatif.',
        atmTips: 'Utilisez les guichets de banques reconnues (Barclays, HSBC, NatWest) pour éviter les frais des guichets indépendants.',
        cashMandatoryFor: ['Rares étals de marché', 'Casiers à pièces d’urgence'],
        recommendedDailyCashUSD: 15
      } : {
        digitalScore: 95,
        ratingText: 'Virtually Cashless Society',
        primaryAdvice: 'Almost all London buses, Tube stations, cafes, and markets strictly prefer contactless Apple/Google Pay or contactless cards. Many venues no longer accept cash.',
        cardAcceptance: '99% Acceptance (Visa, Mastercard, Amex)',
        contactlessSupport: 'Universal (Apple Pay / Google Pay / Contactless Cards)',
        tippingCustom: 'Discretionary 12.5% service charge is usually pre-added to restaurant bills. Extra cash tip is optional.',
        atmTips: 'Use bank-branch ATMs (Barclays, HSBC, NatWest) to avoid independent ATM surcharge fees.',
        cashMandatoryFor: ['Rare small market stalls', 'Emergency coin lockers'],
        recommendedDailyCashUSD: 15
      };
    } else if (lower.includes('tokyo') || lower.includes('japan')) {
      return isFr ? {
        digitalScore: 68,
        ratingText: 'Dominance des espèces et cartes IC',
        primaryAdvice: 'Bien que dépanneurs et grands magasins acceptent la carte, les petits restos de ramen, l’entrée des temples et les distributeurs de billets de train exigent des yens ou une carte Suica/Pasmo.',
        cardAcceptance: 'Élevée dans les hôtels/grands magasins ; faible dans les petits restos et transports ruraux',
        contactlessSupport: 'Suica/Pasmo (Apple Wallet) incontournable ; cartes Visa/Mastercard sans contact en hausse',
        tippingCustom: 'Zéro pourboire strict. Laisser un supplément peut sembler déroutant ou impoli.',
        atmTips: 'Les guichets 7-Eleven (Seven Bank) et des bureaux de poste acceptent les cartes étrangères avec les frais les plus bas.',
        cashMandatoryFor: ['Distributeurs de ramen', 'Casiers en gare', 'Entrée de sanctuaires et temples', 'Petits izakayas'],
        recommendedDailyCashUSD: 45
      } : {
        digitalScore: 68,
        ratingText: 'Cash & IC Card Dominant',
        primaryAdvice: 'While convenience stores and major stores take credit cards, small ramen shops, temple entrance tickets, and train ticket vending machines strictly require physical Yen or Suica/Pasmo IC cards.',
        cardAcceptance: 'High in hotels/department stores; Low in small eateries & rural transit',
        contactlessSupport: 'Suica/Pasmo (Apple Wallet) is supreme; contactless Visa/Mastercard growing',
        tippingCustom: 'Strictly zero tipping. Leaving extra money can be seen as confusing or insulting.',
        atmTips: '7-Eleven (Seven Bank) and Post Office ATMs reliably accept foreign debit cards with lowest exchange fees.',
        cashMandatoryFor: ['Ramen ticket machines', 'Coin lockers at stations', 'Shrines & temple entry', 'Small izakayas'],
        recommendedDailyCashUSD: 45
      };
    } else if (lower.includes('paris') || lower.includes('france') || lower.includes('europe') || lower.includes('rome')) {
      return isFr ? {
        digitalScore: 88,
        ratingText: 'Carte et sans contact répandus avec petite réserve d’espèces',
        primaryAdvice: 'Les cartes sont acceptées partout dès 1 €. Gardez de 20 € à 30 € en petite monnaie pour les toilettes publiques, boulangeries et comptoirs à espresso.',
        cardAcceptance: '95 % (Visa, Mastercard ; Amex moins acceptée)',
        contactlessSupport: 'Très élevé dans les restaurants, métros et boutiques',
        tippingCustom: 'Le service est inclus par la loi. Arrondir de 1 € à 2 € pour un bon service est apprécié.',
        atmTips: 'Refusez toujours la conversion en devise locale au guichet (« conversion dynamique ») et laissez votre banque convertir.',
        cashMandatoryFor: ['Toilettes payantes (0,50 € – 1 €)', 'Petits marchés aux puces', 'Boulangeries sous 3 €', 'Pourboire de guide'],
        recommendedDailyCashUSD: 25
      } : {
        digitalScore: 88,
        ratingText: 'Card & Contactless Friendly with Modest Cash Reserve',
        primaryAdvice: 'Cards are accepted everywhere for purchases over €1. Keep €20-€30 in small coins and notes for public WC facilities, bakeries (boulangeries), and street espresso counters.',
        cardAcceptance: '95% (Visa, Mastercard; Amex less widely accepted)',
        contactlessSupport: 'Very high across restaurants, metros, and shops',
        tippingCustom: 'Service is included by law (service compris). Rounding up by €1-€2 for good service is appreciated.',
        atmTips: 'Always decline the ATM conversion rate ("dynamic currency conversion") and let your home bank convert.',
        cashMandatoryFor: ['Pay toilets (WC 50c - €1)', 'Small flea markets', 'Bakeries under €3', 'Tour guide gratuity'],
        recommendedDailyCashUSD: 25
      };
    }

    return isFr ? {
      digitalScore: 82,
      ratingText: 'Destination favorable au paiement numérique',
      primaryAdvice: 'Les cartes principales et portefeuilles mobiles sont largement acceptés. Prévoyez un léger coussin en espèces pour pourboires, toilettes publiques et petits vendeurs.',
      cardAcceptance: '90 %+ en zone urbaine',
      contactlessSupport: 'Largement disponible sur les terminaux récents',
      tippingCustom: '15 à 20 % habituels en Amérique du Nord ; vérifiez les usages locaux à l’étranger.',
      atmTips: 'Utilisez les guichets situés à l’intérieur des succursales bancaires pour la sécurité et de meilleurs taux.',
      cashMandatoryFor: ['Vendeurs ambulants', 'Pourboires voiturier/bagagiste', 'Casiers à pièces', 'Marchés aux puces'],
      recommendedDailyCashUSD: 25
    } : {
      digitalScore: 82,
      ratingText: 'Digital Friendly Destination',
      primaryAdvice: 'Major cards and smartphone wallet payments are widely supported. Carry a modest cash buffer for tips, public restrooms, and small independent vendors.',
      cardAcceptance: '90%+ in metro areas',
      contactlessSupport: 'Widely available across modern terminals',
      tippingCustom: '15-20% standard in North America; check local regional customs abroad.',
      atmTips: 'Use official bank ATMs inside bank lobbies for security and fair exchange rates.',
      cashMandatoryFor: ['Street vendors', 'Valet & bellhop tips', 'Transit coin lockers', 'Flea markets'],
      recommendedDailyCashUSD: 25
    };
  }, [city, isFr]);

  // 3. Jet Lag Intel
  const jetLagIntel: JetLagAdvice = useMemo(() => {
    const lower = city.toLowerCase();

    if (lower.includes('tokyo') || lower.includes('japan')) {
      return isFr ? {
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
    } else if (lower.includes('london') || lower.includes('uk') || lower.includes('paris') || lower.includes('europe')) {
      return isFr ? {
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

    return isFr ? {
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
  }, [city, isFr]);

  // 4. International Customs Exemption Intel
  const customsIntel = useMemo(() => {
    const lower = city.toLowerCase();
    if (lower.includes('tokyo') || lower.includes('japan')) {
      return {
        limitUSD: 1400,
        currencySymbol: '¥',
        localLimit: '¥200,000',
        alcoholAllowance: isFr ? '3 bouteilles (760 mL chacune)' : '3 bottles (760ml each)',
        tobaccoAllowance: isFr ? '200 cigarettes' : '200 cigarettes',
        advice: isFr
          ? 'Conservez les reçus détaillés et les autocollants QR hors taxes du Japon attachés au passeport.'
          : 'Keep itemized store receipts with Japan Tax-Free QR code stickers attached to passport.'
      };
    } else if (lower.includes('london') || lower.includes('uk')) {
      return {
        limitUSD: 500,
        currencySymbol: '£',
        localLimit: isFr ? '390 £ (voyageurs aériens)' : '£390 for air travelers',
        alcoholAllowance: isFr ? '1 L de spiritueux (>22 % alc.) ou 2 L de vin fortifié' : '1 liter spirits (>22% ABV) or 2 liters fortified wine',
        tobaccoAllowance: isFr ? '200 cigarettes' : '200 cigarettes',
        advice: isFr
          ? 'Les douanes britanniques appliquent strictement la limite de 390 £ au total. Au-delà, la totalité est taxée.'
          : 'UK border force enforces strictly £390 total value. Items over threshold are taxed on full value.'
      };
    } else if (lower.includes('paris') || lower.includes('france') || lower.includes('europe')) {
      return {
        limitUSD: 470,
        currencySymbol: '€',
        localLimit: isFr ? '430 € (voyageurs aériens/maritimes)' : '€430 for commercial air/sea travelers',
        alcoholAllowance: isFr ? '1 L d’alcool fort ou 4 L de vin tranquille' : '1 liter high-proof alcohol or 4 liters still wine',
        tobaccoAllowance: isFr ? '200 cigarettes' : '200 cigarettes',
        advice: isFr
          ? 'Faites valider vos bordereaux de détaxe à la borne électronique PABLO de l’aéroport avant l’enregistrement des bagages.'
          : 'Ensure tax-free forms are validated at airport PABLO electronic kiosk before baggage drop.'
      };
    }
    return {
      limitUSD: 800,
      currencySymbol: '$',
      localLimit: isFr ? '800 $ US (ou 800 $ CA après 48 h au Canada)' : '$800 USD (U.S. returning resident exemption)',
      alcoholAllowance: isFr ? '1 litre hors taxes' : '1 liter duty-free',
      tobaccoAllowance: isFr ? '200 cigarettes' : '200 cigarettes',
      advice: isFr
        ? 'Gardez vos reçus détaillés à portée de main pour la déclaration douanière ASFC / CBP.'
        : 'Keep itemized purchase receipts ready for CBP / CBSA customs declaration.'
    };
  }, [city, isFr]);

  // Capsule Outfits Combination Formula
  const possibleOutfitsCount = capsuleTops * capsuleBottoms * (capsuleLayers > 0 ? 2 : 1);

  const handleAddItemToCurrentBag = (itemName: string) => {
    const targetBagId = selectedBagId || trip.bags[0]?.id;
    if (!targetBagId) return;

    addItemToBag(trip.id, targetBagId, itemName, 'Main Compartment', 1);
    setAddedItems((prev) => new Set(prev).add(itemName));
  };

  const handlePackCapsuleWardrobe = () => {
    const targetBagId = selectedBagId || trip.bags[0]?.id;
    if (!targetBagId) return;

    const capsuleItems = isFr
      ? [
          { name: `${capsuleTops}× Hauts interchangeables (polos, t-shirts, chemises)`, qty: capsuleTops, category: 'Clothing' },
          { name: `${capsuleBottoms}× Bas neutres (pantalons, chinos, jupes)`, qty: capsuleBottoms, category: 'Clothing' },
          { name: `${capsuleLayers}× Couches polyvalentes (pull, veste)`, qty: capsuleLayers, category: 'Clothing' },
          { name: `${capsuleShoes}× Paires de chaussures de voyage`, qty: capsuleShoes, category: 'Clothing' },
          { name: `${tripDays}× Paires de sous-vêtements et chaussettes mérinos`, qty: tripDays, category: 'Clothing' }
        ]
      : [
          { name: `${capsuleTops}x Mix-and-Match Tops (Polos, Tees, Shirts)`, qty: capsuleTops, category: 'Clothing' },
          { name: `${capsuleBottoms}x Neutral Bottoms (Pants, Chinos, Skirts)`, qty: capsuleBottoms, category: 'Clothing' },
          { name: `${capsuleLayers}x Versatile Layering Pieces (Sweater, Jacket)`, qty: capsuleLayers, category: 'Clothing' },
          { name: `${capsuleShoes}x Pairs Travel Footwear (Walkers + Dress)`, qty: capsuleShoes, category: 'Clothing' },
          { name: `${tripDays}x Pairs Underwear & Merino Socks`, qty: tripDays, category: 'Clothing' }
        ];

    capsuleItems.forEach((item) => {
      addItemToBag(trip.id, targetBagId, item.name, 'Main Compartment', item.qty);
    });

    setCapsuleAdded(true);
    setTimeout(() => setCapsuleAdded(false), 3500);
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
                {isFr ? 'Infos voyage et listes de préparation' : 'Trip Intel & Travel Checklists'}
              </h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                <Crown className="w-2.5 h-2.5 fill-white" /> {isFr ? 'Fonction Argent+' : 'Silver+ Feature'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isFr
                ? `Aperçus climatiques saisonniers, matrice de garde-robe capsule, ${!(isCar || isBus) ? 'plans des aérogares et gares, ' : ''}conseils espèces c. paiement numérique et guide douanier pour ${city}.`
                : `Destination seasonal climate previews, capsule wardrobe outfit matrix, ${!(isCar || isBus) ? 'terminal & station maps, ' : ''}cash vs digital payment advice, and customs duty reference for ${city}.`}
            </p>
          </div>
        </div>

        {/* Lock Screen Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950 border-2 border-amber-400/50 p-6 sm:p-8 text-white shadow-xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-black uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5 fill-amber-400" />
              <span>{isFr ? 'Exclusivité Argent+' : 'Silver+ Exclusive'}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {isFr
                ? `Infos voyage ${!(isCar || isBus) ? 'et plans des terminaux ' : ''}verrouillés`
                : `Trip Intel ${!(isCar || isBus) ? '& Terminal Maps ' : ''}is Locked`}
            </h2>

            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              {isFr
                ? `Arrivez à destination bien préparé grâce aux aperçus climatiques saisonniers, ${!(isCar || isBus) ? 'à la navigation interactive des terminaux, ' : ''}aux règles de devises et douanes et au calendrier de récupération du décalage horaire.`
                : `Arrive at your destination prepared with seasonal climate previews, ${!(isCar || isBus) ? 'interactive terminal navigation, ' : ''}currency customs, and jet lag recovery schedules.`}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isFr ? 'Moyennes climatiques saisonnières et conseils vestimentaires' : 'Destination seasonal climate averages & clothing packing tips'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isFr ? 'Calculateur de matrice garde-robe capsule 5-4-3-2-1' : '5-4-3-2-1 Capsule wardrobe outfit matrix calculator'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isFr ? 'Plans interactifs des aérogares, gares TGV et ports de croisière' : 'Interactive terminal maps for Airports, High-Speed Rail & Cruise'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isFr ? 'Repérage des portes, toilettes et stations de remplissage d’eau' : 'Concourse gate wayfinding, restroom & water refill station directory'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isFr ? 'Conseiller espèces c. paiement numérique et frais de change GAB' : 'Physical cash vs digital payment & ATM FX markup advisor'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isFr ? 'Guide des seuils d’exemption douanière hors taxes' : 'International customs duty-free exemption threshold guide'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isFr ? 'Protocole circadien scientifique contre le décalage horaire' : 'Scientific jet lag circadian sleep shift protocol'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-100 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isFr ? 'Listes de vérification avant le départ' : 'Pre-departure travel readiness checklists'}</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  openPaywall(
                    isFr
                      ? `Les infos voyage complètes, plans des terminaux et guides climatiques sont débloqués avec Argent+. ${activeTrialCta} — ${activeTrialTerms}`
                      : `Full Trip Intel, Terminal Maps & Seasonal Climate Guide are unlocked on Silver+ plans. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`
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
              {isFr ? 'Infos voyage et listes de préparation' : 'Trip Intel & Travel Checklists'}
            </h1>
            <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
              <Crown className="w-2.5 h-2.5 fill-white" /> {isFr ? 'Argent+' : 'Silver+'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isFr
              ? `Aperçus climatiques saisonniers, calculateur de garde-robe capsule${!(isCar || isBus) ? ', plans des terminaux' : ''} et franchises douanières.`
              : `Destination seasonal climate previews, capsule wardrobe calculator${!(isCar || isBus) ? ', terminal maps' : ''} & customs allowances.`}
          </p>
        </div>

        {/* Sub-Tab Navigation Buttons & Unit Toggle - Moved to Top of Section */}
        <div className="flex items-center gap-2 flex-wrap self-start lg:self-center">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => setIntelSubTab('PREP')}
              className={`py-1.5 px-3 rounded-lg flex items-center gap-1.5 text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                intelSubTab === 'PREP'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-purple-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
              }`}
            >
              <CloudSun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{isFr ? 'Climat et préparation' : 'Climate & Prep'}</span>
            </button>

            {!(isCar || isBus) && (
              <button
                type="button"
                onClick={() => setIntelSubTab('MAPS')}
                className={`py-1.5 px-3 rounded-lg flex items-center gap-1.5 text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                  intelSubTab === 'MAPS'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-purple-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>{isFr ? 'Plans aérogares et gares' : 'Terminal & Station Maps'}</span>
                <span className="text-[8px] font-black uppercase tracking-wider bg-amber-400 text-purple-950 px-1 py-0.2 rounded-sm ml-0.5 shrink-0">
                  {isFr ? 'ARGENT+' : 'SILVER+'}
                </span>
              </button>
            )}
          </div>

          {/* Temperature Unit Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs">
            <button
              type="button"
              onClick={() => setTempUnit('F')}
              className={`px-2.5 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                tempUnit === 'F' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Fahrenheit (°F)"
            >
              °F
            </button>
            <button
              type="button"
              onClick={() => setTempUnit('C')}
              className={`px-2.5 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                tempUnit === 'C' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Celsius (°C)"
            >
              °C
            </button>
          </div>
        </div>
      </div>

      {/* Sub-Tab Content: Maps vs Climate/Checklists */}
      {intelSubTab === 'MAPS' ? (
        <TerminalHubMapsAdvisor trip={trip} />
      ) : (
        <>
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
                <span>{isFr ? 'Moyennes climatiques saisonnières à destination' : 'Destination Seasonal Climate Averages'}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  {isFr ? 'Normes historiques — Pas une météo en direct' : 'Historical Norms — Not a Live Forecast'}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hasRealDestination ? (
                  isFr ? (
                    <>Moyennes typiques de {travelMonth} et conseils pour <strong className="text-purple-700 dark:text-purple-300">{city}</strong> — pas une prévision en direct</>
                  ) : (
                    <>Typical {travelMonth} averages &amp; packing tips for <strong className="text-purple-700 dark:text-purple-300">{city}</strong> — not a live forecast</>
                  )
                ) : (
                  <>{isFr ? 'Ajoutez une destination pour voir les conseils climatiques saisonniers' : 'Add a destination to see seasonal climate guidance'}</>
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
                title={isFr ? 'Passer en Fahrenheit (°F)' : 'Switch to Fahrenheit (°F)'}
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
                title={isFr ? 'Passer en Celsius (°C)' : 'Switch to Celsius (°C)'}
              >
                °C
              </button>
            </div>

            {isEditingDestination ? (
              <div className="flex items-center gap-2">
                <div className="w-52">
                  <AirportCitySearchInput
                    label={isFr ? 'Ville de destination' : 'Destination City'}
                    value={destinationInput}
                    onChange={(newCity) => setDestinationInput(newCity)}
                    placeholder={isFr ? 'Ville (ex. Paris, Tokyo, Miami)...' : 'Enter city (e.g. Paris, Tokyo, Miami)...'}
                  />
                </div>
                <button
                  onClick={() => {
                    updateTripDetails(trip.id, { destinationCity: destinationInput.trim() });
                    setIsEditingDestination(false);
                  }}
                  className="h-9 px-3 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 cursor-pointer shrink-0 mt-5"
                >
                  {isFr ? 'Enregistrer' : 'Save'}
                </button>
                <button
                  onClick={() => setIsEditingDestination(false)}
                  className="h-9 px-2 rounded-xl text-xs text-slate-400 hover:text-slate-600 cursor-pointer shrink-0 mt-5"
                >
                  {isFr ? 'Annuler' : 'Cancel'}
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
                    ? isFr ? 'Modifier la ville' : 'Change Destination City'
                    : isFr ? 'Définir la destination' : 'Set Destination City'}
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
              {isFr ? 'Ajoutez une destination pour voir les conseils climatiques saisonniers' : 'Add a destination to see seasonal climate guidance'}
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {isFr
                ? 'Indiquez votre ville de destination pour consulter les normales saisonnières, la fréquence de pluie et des recommandations vestimentaires adaptées.'
                : 'Set your destination city to view seasonal climate norms, rainy-day frequency, and tailored clothing recommendations.'}
            </p>
            <button
              type="button"
              onClick={() => setIsEditingDestination(true)}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isFr ? 'Ajouter une destination' : 'Add Destination City'}</span>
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
                    {isFr ? 'Min' : 'Low'} {formatTemp(day.tempLowF)}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[10px] space-y-0.5">
                <div className="flex items-center justify-between text-slate-500">
                  <span>{isFr ? 'Fréq. pluie :' : 'Rain Freq:'}</span>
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
              {isFr
                ? `Articles recommandés selon le climat saisonnier à ${city} :`
                : `Recommended Items Based on ${city} Seasonal Climate:`}
            </span>
          </h3>
          <div className="flex flex-wrap gap-2 mt-2.5">
            {[
              { name: isFr ? 'Parapluie de voyage compact' : 'Compact Travel Umbrella', icon: Umbrella },
              { name: isFr ? 'Imperméable / poncho compressible' : 'Packable Rain Poncho / Jacket', icon: Wind },
              {
                name: isFlight
                  ? (isFr ? 'Crème solaire FPS élevé (100 mL max)' : 'High-SPF Sunscreen (TSA 3-1-1)')
                  : (isFr ? 'Crème solaire FPS élevé' : 'High-SPF Sunscreen'),
                icon: Sun
              },
              { name: isFr ? 'Lunettes de soleil protection UV' : 'UV Protection Sunglasses', icon: Sun },
              { name: isFr ? 'Chaussures de marche respirantes' : 'Breathable Walking Shoes', icon: Check }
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
                  {isAdded && <span className="text-[10px] ml-1">{isFr ? '(Ajouté)' : '(Added)'}</span>}
                </button>
              );
            })}
          </div>
        </div>
        </>
        )}
      </div>

      {/* ============================================================== */}
      {/* 2. CAPSULE WARDROBE / OUTFIT MATRIX CALCULATOR (NEW)           */}
      {/* ============================================================== */}
      <div className="rounded-3xl border border-fuchsia-200/80 dark:border-fuchsia-900/80 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-fuchsia-50 dark:border-fuchsia-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-fuchsia-50 dark:bg-fuchsia-950/60 text-fuchsia-600 dark:text-fuchsia-400 flex items-center justify-center shrink-0 border border-fuchsia-200/80 dark:border-fuchsia-800/80">
              <Shirt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>{isFr ? 'Garde-robe capsule et matrice de tenues' : 'Capsule Wardrobe & Outfit Matrix'}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-fuchsia-100 dark:bg-fuchsia-950 text-fuchsia-700 dark:text-fuchsia-300">
                  {possibleOutfitsCount} {isFr ? 'tenues générées' : 'Outfits Generated'}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isFr ? (
                  <>Optimisez vos combinaisons grâce à la matrice 5-4-3-2-1 pour {tripDays} jours à <strong className="text-fuchsia-600 dark:text-fuchsia-300">{city}</strong>.</>
                ) : (
                  <>Maximize clothing combinations using the 5-4-3-2-1 travel matrix for {tripDays} days in <strong className="text-fuchsia-600 dark:text-fuchsia-300">{city}</strong>.</>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePackCapsuleWardrobe}
            className="h-9 px-4 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 active:scale-95 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-fuchsia-600/20 cursor-pointer"
          >
            <PackageCheck className="w-4 h-4" />
            <span>
              {capsuleAdded
                ? (isFr ? 'Ajouté au bagage !' : 'Added to Bag!')
                : (isFr ? 'Emballer la capsule' : 'Pack Capsule into Bag')}
            </span>
          </button>
        </div>

        {/* Interactive Matrix Steppers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>{isFr ? 'Hauts et chemises :' : 'Tops & Shirts:'}</span>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700 p-0.5">
                <button onClick={() => setCapsuleTops(p => Math.max(1, p - 1))} className="w-5 h-5 flex items-center justify-center font-bold text-xs">-</button>
                <span className="px-1.5 font-black text-slate-900 dark:text-white text-xs">{capsuleTops}</span>
                <button onClick={() => setCapsuleTops(p => Math.min(10, p + 1))} className="w-5 h-5 flex items-center justify-center font-bold text-xs">+</button>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2">{isFr ? 'Base multiplicatrice pantalons/jupes' : 'Pants/shorts multiplier base'}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>{isFr ? 'Bas / pantalons :' : 'Bottoms / Pants:'}</span>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700 p-0.5">
                <button onClick={() => setCapsuleBottoms(p => Math.max(1, p - 1))} className="w-5 h-5 flex items-center justify-center font-bold text-xs">-</button>
                <span className="px-1.5 font-black text-slate-900 dark:text-white text-xs">{capsuleBottoms}</span>
                <button onClick={() => setCapsuleBottoms(p => Math.min(8, p + 1))} className="w-5 h-5 flex items-center justify-center font-bold text-xs">+</button>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2">{isFr ? 'Chinos, jeans, jupes' : 'Chinos, jeans, skirts'}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>{isFr ? 'Couches :' : 'Layer Pieces:'}</span>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700 p-0.5">
                <button onClick={() => setCapsuleLayers(p => Math.max(0, p - 1))} className="w-5 h-5 flex items-center justify-center font-bold text-xs">-</button>
                <span className="px-1.5 font-black text-slate-900 dark:text-white text-xs">{capsuleLayers}</span>
                <button onClick={() => setCapsuleLayers(p => Math.min(5, p + 1))} className="w-5 h-5 flex items-center justify-center font-bold text-xs">+</button>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2">{isFr ? 'Pull, cardigan, veste' : 'Sweater, cardigan, jacket'}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>{isFr ? 'Paires de chaussures :' : 'Pairs of Shoes:'}</span>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700 p-0.5">
                <button onClick={() => setCapsuleShoes(p => Math.max(1, p - 1))} className="w-5 h-5 flex items-center justify-center font-bold text-xs">-</button>
                <span className="px-1.5 font-black text-slate-900 dark:text-white text-xs">{capsuleShoes}</span>
                <button onClick={() => setCapsuleShoes(p => Math.min(4, p + 1))} className="w-5 h-5 flex items-center justify-center font-bold text-xs">+</button>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2">{isFr ? 'Marche + souper habillé' : 'Walkers + dinner shoes'}</p>
          </div>
        </div>

        {/* Matrix Result Banner */}
        <div className="p-4 rounded-2xl bg-fuchsia-50/70 dark:bg-fuchsia-950/30 border border-fuchsia-200 dark:border-fuchsia-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-800 dark:text-fuchsia-300 block">
              {isFr ? 'Matrice mathématique capsule' : 'Capsule Mathematical Matrix'}
            </span>
            <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
              {isFr ? (
                <>
                  {capsuleTops} hauts × {capsuleBottoms} bas {capsuleLayers > 0 ? '× 2 couches' : ''} = <strong className="text-fuchsia-700 dark:text-fuchsia-300 text-sm font-black">{possibleOutfitsCount} tenues uniques</strong> avec seulement {capsuleTops + capsuleBottoms + capsuleLayers + capsuleShoes} articles emballés !
                </>
              ) : (
                <>
                  {capsuleTops} Tops × {capsuleBottoms} Bottoms {capsuleLayers > 0 ? `× 2 Layers` : ''} = <strong className="text-fuchsia-700 dark:text-fuchsia-300 text-sm font-black">{possibleOutfitsCount} unique outfits</strong> from just {capsuleTops + capsuleBottoms + capsuleLayers + capsuleShoes} packed items!
                </>
              )}
            </p>
          </div>
          <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-fuchsia-200 dark:border-fuchsia-800 shadow-2xs shrink-0">
            {isFr ? `Couvre ${tripDays} jours sans répétition` : `Covers ${tripDays} Days with 0 Repetitions`}
          </span>
        </div>
      </div>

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
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>{isFr ? 'Conseiller espèces c. paiement numérique' : 'Travel Cash vs. Digital Payment Advisor'}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                  {cashProfile.digitalScore}% {isFr ? 'prêt numérique' : 'Digital Readiness'}
                </span>
                {!isPro && (
                  <span className="text-[9px] font-black uppercase tracking-wider bg-amber-400 text-purple-950 px-1.5 py-0.2 rounded-md flex items-center gap-0.5 shadow-2xs">
                    <Crown className="w-2.5 h-2.5 fill-purple-950" /> {isFr ? 'Argent+' : 'Silver+'}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isFr ? (
                  <>Coutumes de paiement, sans contact et recommandations d’espèces pour <strong className="text-emerald-700 dark:text-emerald-300">{city}</strong></>
                ) : (
                  <>Payment customs, contactless acceptance, and cash recommendations for <strong className="text-emerald-700 dark:text-emerald-300">{city}</strong></>
                )}
              </p>
            </div>
          </div>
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

        {/* Interactive Cash Calculator (Full for Pro, Sample for Free) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                <span>
                  {isFr ? `Espèces recommandées pour ${trip.name}` : `Recommended Cash to Bring for ${trip.name}`}
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFr
                  ? `Calculé pour ${tripDays} jours · ${trip.familyMembers?.length || 1} voyageur(s)`
                  : `Calculated for ${tripDays} days · ${trip.familyMembers?.length || 1} traveler(s)`}
              </p>
            </div>

            {/* Days input stepper */}
            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className="text-xs font-bold text-slate-500">{isFr ? 'Durée :' : 'Trip Length:'}</span>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-700 p-1">
                <button
                  onClick={() => setTripDays((prev) => Math.max(1, prev - 1))}
                  className="w-6 h-6 rounded-lg text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold text-xs cursor-pointer"
                >
                  -
                </button>
                <span className="text-xs font-bold px-2">{tripDays} {isFr ? 'jours' : 'days'}</span>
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
                {isFr ? 'Total recommandé en espèces physiques' : 'Recommended Total Physical Cash'}
              </span>
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {isFr ? (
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
                {isFr ? `~${cashProfile.recommendedDailyCashUSD} $ / jour` : `~$${cashProfile.recommendedDailyCashUSD} / day`}
              </span>
              <span className="text-[10px] text-slate-400">{isFr ? 'par voyageur' : 'per traveler'}</span>
            </div>
          </div>
        </div>

        {/* Pro Unlock Card for full detailed breakdown if not Pro */}
        {!isPro ? (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white border border-purple-500/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Crown className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-xs font-black text-white">
                  {isFr ? 'Débloquez les coutumes de pourboire et le guide change GAB' : 'Unlock Tipping Customs & ATM FX Guide'}
                </p>
                <p className="text-[11px] text-purple-200">
                  {isFr
                    ? 'Voyez exactement où l’argent comptant est requis et les particularités sans contact avec Argent+.'
                    : 'See exact mandatory cash locations and contactless quirks with Silver+.'}
                </p>
              </div>
            </div>
            <button
              onClick={() =>
                openPaywall(
                  isFr
                    ? `Les infos paiement à destination et pièges de change GAB sont débloquées avec Argent+. ${activeTrialCta} — ${activeTrialTerms}`
                    : `Destination Payment Intelligence & ATM FX Traps are unlocked on Silver+ plans. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`
                )
              }
              className="h-8 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-purple-950 font-black text-xs uppercase tracking-wider shrink-0 cursor-pointer shadow-xs"
            >
              {isFr ? 'Essai gratuit 7 jours' : 'Try 7 days free'}
            </button>
          </div>
        ) : (
          /* Key Insights Grid for Pro Users */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-xs font-bold text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5" />
                <span>{isFr ? 'Sans contact et paiement mobile (Apple/Google)' : 'Contactless & Phone Pay (Apple/Google)'}</span>
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {cashProfile.contactlessSupport}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5" />
                <span>{isFr ? 'Coutumes de pourboire et étiquette' : 'Tipping Customs & Etiquette'}</span>
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {cashProfile.tippingCustom}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-xs font-bold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                <Banknote className="w-3.5 h-3.5" />
                <span>{isFr ? 'Stratégie GAB et conversion de devises' : 'ATM & FX Conversion Strategy'}</span>
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {cashProfile.atmTips}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{isFr ? 'Où l’argent comptant est strictement obligatoire :' : 'Where Cash is Strictly Mandatory:'}</span>
              </span>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5 list-disc list-inside">
                {cashProfile.cashMandatoryFor.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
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
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>{isFr ? 'Guide des douanes et exemptions hors taxes' : 'International Customs & Duty-Free Exemption Guide'}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {isFr ? `Plafond d’exemption : ${customsIntel.localLimit}` : `Exemption Cap: ${customsIntel.localLimit}`}
                </span>
                {!isPro && (
                  <span className="text-[9px] font-black uppercase tracking-wider bg-amber-400 text-purple-950 px-1.5 py-0.2 rounded-md flex items-center gap-0.5 shadow-2xs">
                    <Crown className="w-2.5 h-2.5 fill-purple-950" /> {isFr ? 'Argent+' : 'Silver+'}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isFr ? (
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
                {isFr ? `Plafond d’exemption pour ${city} : ` : `Exemption Cap for ${city}: `}
                <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{customsIntel.localLimit}</span>
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {isFr ? 'Alcool :' : 'Alcohol:'} {customsIntel.alcoholAllowance} · {isFr ? 'Tabac :' : 'Tobacco:'} {customsIntel.tobaccoAllowance}
              </p>
            </div>
            <button
              onClick={() =>
                openPaywall(
                  isFr
                    ? `Le guide d’exemption douanière est débloqué avec Argent+. ${activeTrialCta} — ${activeTrialTerms}`
                    : `Customs Exemption Guide is unlocked on Silver+ plans. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`
                )
              }
              className="h-8 px-3 rounded-xl bg-purple-600 text-white font-bold text-xs uppercase tracking-wider hover:bg-purple-700 cursor-pointer shrink-0"
            >
              {isFr ? 'Essai gratuit 7 jours' : 'Try 7 days free'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Purchase Value Slider */}
            <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/60">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                <span>{isFr ? 'Souvenirs et achats estimés :' : 'Estimated Souvenirs & Goods Purchased:'}</span>
                <span className="text-sm font-black text-indigo-700 dark:text-indigo-300">
                  {isFr ? `${purchasesDeclaredUSD} $ US` : `$${purchasesDeclaredUSD} USD`}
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
                <span>{isFr ? '0 $' : '$0'}</span>
                <span>{isFr ? `Plafond d’exemption : ${customsIntel.limitUSD} $` : `Exemption Cap: $${customsIntel.limitUSD}`}</span>
                <span>{isFr ? `${Math.round(customsIntel.limitUSD * 1.5)} $` : `$${Math.round(customsIntel.limitUSD * 1.5)}`}</span>
              </div>
              <p className="text-[11px] text-indigo-900/90 dark:text-indigo-200/90 mt-2 font-medium">
                {purchasesDeclaredUSD <= customsIntel.limitUSD
                  ? (isFr
                      ? `✅ Conforme ! Vous êtes à ${customsIntel.limitUSD - purchasesDeclaredUSD} $ sous le seuil d’exemption douanière hors taxes.`
                      : `✅ Safe! You are $${customsIntel.limitUSD - purchasesDeclaredUSD} under the duty-free customs exemption limit.`)
                  : (isFr
                      ? `⚠️ Dépassement de ${purchasesDeclaredUSD - customsIntel.limitUSD} $ ! Déclarez vos articles à la frontière pour éviter 15 à 30 % de droits de douane.`
                      : `⚠️ Over limit by $${purchasesDeclaredUSD - customsIntel.limitUSD}! Declare items at border control to avoid 15-30% duty penalties.`)}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-slate-900 dark:text-white block">{isFr ? 'Franchise alcool hors taxes :' : 'Duty-Free Alcohol Allowance:'}</span>
                <span className="text-slate-600 dark:text-slate-300 text-[11px]">{customsIntel.alcoholAllowance}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-slate-900 dark:text-white block">{isFr ? 'Conseil douanier à la frontière :' : 'Customs Border Advice:'}</span>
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
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>
                  {isFr
                    ? isFlight
                      ? 'Conseiller décalage horaire et rythme circadien'
                      : isCar
                        ? 'Conseiller fatigue au volant et pauses'
                        : 'Conseiller repos et fatigue de voyage'
                    : isFlight
                      ? 'Jet Lag & Circadian Rhythm Advisor'
                      : isCar
                        ? 'Driver Fatigue & Rest Stop Advisor'
                        : 'Travel Rest & Fatigue Advisor'}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {isFr
                    ? (isFlight ? 'Synchro circadienne' : isCar ? 'Sécurité au volant' : 'Synchro repos')
                    : (isFlight ? 'Circadian Sync' : isCar ? 'Driver Safety' : 'Rest Sync')}
                </span>
                {!isPro && (
                  <span className="text-[9px] font-black uppercase tracking-wider bg-amber-400 text-purple-950 px-1.5 py-0.2 rounded-md flex items-center gap-0.5 shadow-2xs">
                    <Crown className="w-2.5 h-2.5 fill-purple-950" /> {isFr ? 'Argent+' : 'Silver+'}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isFr
                  ? isFlight
                    ? `Décalez votre horaire de sommeil et réduisez la fatigue du décalage horaire avant d’atterrir à ${city}.`
                    : isCar
                      ? `Planifiez des pauses reposantes et évitez la fatigue sur votre trajet routier vers ${city}.`
                      : `Planifiez des pauses de transit réparatrices et restez frais durant votre trajet vers ${city}.`
                  : isFlight
                    ? `Shift your sleep schedule and beat time zone fatigue before touching down in ${city}.`
                    : isCar
                      ? `Plan restful driving breaks and beat fatigue on your road journey to ${city}.`
                      : `Plan restful transit breaks and stay refreshed on your trip to ${city}.`}
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs font-black text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-800/80 px-2.5 py-1 rounded-xl">
              {isFr
                ? jetLagIntel.direction === 'EAST' ? `+${jetLagIntel.timeDiffHours} h d’avance` : `-${jetLagIntel.timeDiffHours} h de retard`
                : jetLagIntel.direction === 'EAST' ? `+${jetLagIntel.timeDiffHours}h Ahead` : `-${jetLagIntel.timeDiffHours}h Behind`}
            </span>
          </div>
        </div>

        {!isPro ? (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white border border-purple-500/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-xs font-black text-white">
                  {isFr
                    ? (isFlight ? 'Fenêtres de sommeil circadien et caféine' : isCar ? 'Fenêtres de repos au volant et caféine' : 'Fenêtres de repos et caféine')
                    : (isFlight ? 'Circadian Sleep & Caffeine Windows' : isCar ? 'Driver Rest & Caffeine Windows' : 'Travel Rest & Caffeine Windows')}
                </p>
                <p className="text-[11px] text-purple-200">
                  {isFr
                    ? isFlight
                      ? `Évitez la fatigue à l’arrivée à ${city} grâce à notre protocole scientifique d’ajustement du sommeil.`
                      : `Évitez la fatigue au volant vers ${city} grâce à notre horaire optimal de pauses.`
                    : isFlight
                      ? `Avoid fatigue on arrival in ${city} with our scientific sleep shift protocol.`
                      : `Avoid driver fatigue on the road to ${city} with our optimal rest break schedule.`}
                </p>
              </div>
            </div>
            <button
              onClick={() =>
                openPaywall(
                  isFr
                    ? `Le conseiller ${isFlight ? 'décalage horaire et rythme circadien' : isCar ? 'fatigue au volant et pauses' : 'repos et fatigue de voyage'} est débloqué avec Argent+. ${activeTrialCta} — ${activeTrialTerms}`
                    : `${isFlight ? 'Jet Lag & Circadian Rhythm' : isCar ? 'Driver Fatigue & Rest Stop' : 'Travel Rest & Fatigue'} Advisor is unlocked on Silver+ plans. ${TRIAL_CTA_LABEL} — ${TRIAL_TERMS_EXACT}`
                )
              }
              className="h-8 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-purple-950 font-black text-xs uppercase tracking-wider shrink-0 cursor-pointer shadow-xs"
            >
              {isFr ? 'Essai gratuit 7 jours' : 'Try 7 days free'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 space-y-1">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-xs">
                <Coffee className="w-4 h-4" />
                <span>{isFr ? 'Heure limite de caféine' : 'Caffeine Cutoff Window'}</span>
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {jetLagIntel.caffeineCutoff}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {isFr
                  ? 'La caféine a une demi-vie de 6 heures. L’arrêter tôt permet aux récepteurs d’adénosine d’enclencher le sommeil naturel.'
                  : 'Caffeine has a 6-hour half-life. Cutting it early allows adenosine receptors to trigger natural sleep.'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 space-y-1">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs">
                <Sun className="w-4 h-4" />
                <span>{isFr ? 'Cible d’exposition à la lumière' : 'Daylight Exposure Target'}</span>
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {jetLagIntel.sunlightWindow}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {isFr
                  ? 'La lumière du jour est le principal synchroniseur naturel de votre horloge biologique.'
                  : 'Natural sunlight is the strongest environmental zeitgeber to synchronize your retinal suprachiasmatic nucleus.'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 space-y-1">
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-bold text-xs">
                <Clock className="w-4 h-4" />
                <span>{isFr ? 'Règle de sieste éclair et sommeil' : 'Power Nap & Sleep Rule'}</span>
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {jetLagIntel.napRule}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {isFr
                  ? 'Les siestes de plus de 25 minutes entrent en sommeil profond, causant une inertie et nuisant au sommeil nocturne.'
                  : 'Naps longer than 25 minutes enter deep slow-wave sleep, causing sleep inertia and ruining nighttime rest.'}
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
                {isFr ? 'Liste de préparation avant le départ' : 'Pre-Departure Readiness Checklist'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isFr
                  ? isFlight
                    ? 'Étapes vol, documents et sécurité du domicile avant de partir pour l’aéroport.'
                    : isCar
                      ? 'Étapes véhicule, documents et sécurité du domicile avant de prendre la route.'
                      : isTrain
                        ? 'Étapes billet de train, documents et sécurité du domicile avant de partir à la gare.'
                        : isCruise
                          ? 'Étapes embarquement, documents et sécurité du domicile avant de partir au port.'
                          : 'Étapes billet d’autocar, documents et sécurité du domicile avant le terminus.'
                  : isFlight
                    ? 'Flight, document, and home security milestones before leaving for the airport.'
                    : isCar
                      ? 'Vehicle, document, and home security milestones before hitting the road.'
                      : isTrain
                        ? 'Rail ticket, document, and home security milestones before leaving for the station.'
                        : isCruise
                          ? 'Embarkation, document, and home security milestones before heading to the port.'
                          : 'Coach ticket, document, and home security milestones before leaving for the terminal.'}
              </p>
            </div>
          </div>

          <span className="text-xs font-black text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-950 px-2.5 py-1 rounded-xl">
            {isFr
              ? `${Object.values(prepChecks).filter(Boolean).length} sur ${Object.keys(prepChecks).length} terminés`
              : `${Object.values(prepChecks).filter(Boolean).length} of ${Object.keys(prepChecks).length} Done`}
          </span>
        </div>

        <div className="space-y-2.5">
          {[
            {
              key: 'passport',
              title: isFr
                ? (isCar ? 'Permis de conduire / pièce d’identité et passeport' : 'Validité du passeport > 6 mois')
                : (isCar ? "Driver's License / ID & Passport Check" : 'Passport Validity > 6 Months'),
              subtitle: isFr
                ? isCar
                  ? 'Apportez votre permis de conduire, certificat d’immatriculation et passeport si vous traversez une frontière.'
                  : 'Vérifiez que votre passeport est valide au moins 6 mois après la date de départ.'
                : isCar
                  ? 'Bring your driver’s license, vehicle registration, and passport if crossing borders.'
                  : 'Ensure passport has at least 6 months validity from departure date.'
            },
            {
              key: 'checkin',
              title: isFr
                ? (isFlight ? 'Enregistrement en ligne (24 h avant)' : isCar ? 'Inspection sécurité du véhicule et itinéraire' : isTrain ? 'Billet électronique ferroviaire et siège' : isCruise ? 'Enregistrement en ligne terminal croisière' : 'Billet d’autocar et enregistrement')
                : (isFlight ? 'Airline Online Check-In (24h Before)' : isCar ? 'Vehicle Safety & Route Inspection' : isTrain ? 'Rail E-Ticket & Seat Check-In' : isCruise ? 'Cruise Terminal Online Check-In' : 'Bus Ticket & Departure Check-In'),
              subtitle: isFr
                ? (isFlight ? 'Confirmez vos sièges, enregistrez-vous en ligne et évitez les files.' : isCar ? 'Vérifiez la pression des pneus, les liquides et l’itinéraire GPS.' : isTrain ? 'Confirmez voiture, quai et numéro de siège.' : isCruise ? 'Complétez le manifeste de sécurité et imprimez les étiquettes.' : 'Confirmez le quai de départ et les limites de bagages.')
                : (isFlight ? 'Confirm seats, check in online, and avoid gate agent queues.' : isCar ? 'Check tire pressure, fluid levels, and GPS toll route.' : isTrain ? 'Confirm carriage, platform, and seat assignment.' : isCruise ? 'Complete safety manifest and print luggage tags.' : 'Confirm departure bay and luggage stowage limits.')
            },
            {
              key: 'wallet_pass',
              title: isFr
                ? (isFlight ? 'Enregistrer la carte d’embarquement (Apple/Google Wallet)' : isCar ? 'Enregistrer les documents routiers sur téléphone' : isTrain ? 'Enregistrer le billet de train (Apple/Google Wallet)' : isCruise ? 'Enregistrer la carte d’embarquement portuaire' : 'Enregistrer le billet d’autocar (Apple/Google Wallet)')
                : (isFlight ? 'Save Boarding Pass to Apple/Google Wallet' : isCar ? 'Save Driver & Route Documents to Phone' : isTrain ? 'Save Rail E-Ticket to Apple/Google Wallet' : isCruise ? 'Save Port Boarding Pass to Phone' : 'Save Bus Pass to Apple/Google Wallet'),
              subtitle: isFr
                ? (isFlight ? 'Assure l’accès même lorsque le Wi-Fi de l’aéroport est instable.' : isCar ? 'Gardez permis, immatriculation et assistance routière à portée de main.' : isTrain ? 'Garantit l’accès hors ligne dans les tunnels et zones montagneuses.' : isCruise ? 'Passage rapide aux contrôles de sécurité du port.' : 'Accès rapide lors de l’embarquement dans l’autocar.')
                : (isFlight ? 'Ensures access even with spotty airport Wi-Fi.' : isCar ? 'Keep license, vehicle registration, and roadside assistance handy.' : isTrain ? 'Ensures offline access during underground and mountain transit.' : isCruise ? 'Fast-track through port terminal security lines.' : 'Quick access when boarding bus line.')
            },
            {
              key: 'bank_notify',
              title: isFr ? 'Avis de voyage international pour carte de crédit' : 'Credit Card International Travel Notice',
              subtitle: isFr ? 'Avertissez votre banque ou vérifiez l’absence de frais en devises étrangères.' : 'Notify bank or confirm card has zero foreign transaction fee.'
            },
            {
              key: 'emergency_cash',
              title: isFr ? `Retirer l’argent comptant recommandé (${totalRecommendedCash} $)` : `Withdraw Recommended Cash ($${totalRecommendedCash})`,
              subtitle: isFr ? 'Gardez des devises locales d’urgence dans votre article personnel.' : 'Keep emergency local currency in your personal item.'
            },
            {
              key: 'offline_maps',
              title: isFr ? 'Télécharger les cartes hors ligne de la destination' : 'Download Offline Maps for Destination',
              subtitle: isFr ? 'Téléchargez les cartes hors ligne Google Maps pour naviguer sans données cellulaires.' : 'Download offline Google Maps for navigation without cellular data.'
            },
            {
              key: 'chargers_packed',
              title: isFr ? 'Chargeurs téléphone et portable dans l’article personnel' : 'Phone & Laptop Chargers in Personal Item',
              subtitle: isFr ? 'Gardez vos chargeurs accessibles en cas de retard d’un bagage enregistré.' : 'Keep chargers accessible in case checked bags are delayed.'
            },
            {
              key: 'home_security',
              title: isFr ? 'Sécurité du domicile et réglage du thermostat' : 'Home Security & Thermostat Setup',
              subtitle: isFr ? 'Verrouillez les serrures, baissez le chauffage/clim et suspendez le courrier si nécessaire.' : 'Lock all deadbolts, lower AC/heat, and pause mail if needed.'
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
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>{isFr ? 'Guide d’urgence et sécurité consulaire à destination' : 'Destination Emergency & Consular Safety Guide'}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                  {isFr ? 'Sécurité hors ligne' : 'Offline Safety'}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isFr ? (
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
                <PhoneCall className="w-3.5 h-3.5" /> {isFr ? 'Urgence police' : 'Police Emergency'}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-rose-600 text-white font-black text-xs">
                {safetyIntel.policeNumber}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              {isFr
                ? 'Appel gratuit depuis tout téléphone mobile, même sans forfait d’itinérance actif.'
                : 'Free call from any mobile phone, even without active roaming SIM.'}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5" /> {isFr ? 'Ambulance et urgence médicale' : 'Ambulance & Medical'}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-rose-600 text-white font-black text-xs">
                {safetyIntel.ambulanceNumber}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              {isFr
                ? 'Intervention paramédicale et répartition médicale d’urgence.'
                : 'Paramedic emergency response and emergency medical dispatch.'}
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
      </>
      )}
    </div>
  );
};
