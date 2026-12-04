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
import { localizeFareFamily } from '../i18n/airlinesFr';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import { getAirlineFareFamilies } from '../data/airlineFareFamilies';
import { deriveRouteRegionFromTrip, getRouteRegionShortLabel } from '../data/routeRegions';

interface AllowancesScreenProps {
  trip: Trip;
}

export const AllowancesScreen: React.FC<AllowancesScreenProps> = ({ trip }) => {
  const { lang, isFr, lPath } = useLanguage();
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
                  {isFr
                    ? isCanada
                      ? 'Directives de sûreté au départ du Canada (ACSTA)'
                      : isUS
                        ? 'Directives de sûreté au départ des É.-U. (règle TSA 3-1-1)'
                        : 'Directives de sûreté en cabine (TSA 3-1-1 et ACSTA)'
                    : isCanada
                      ? 'Canadian Departure Security Guidance (CATSA)'
                      : isUS
                        ? 'U.S. Departure Security Guidance (TSA 3-1-1)'
                        : 'Carry-On Aviation Security Guidance (TSA 3-1-1 & CATSA)'}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                {isFr
                  ? isCanada
                    ? 'Liquides et aliments non solides en cabine : règle de 100 mL de l’ACSTA'
                    : isUS
                      ? 'Franchise de liquides en cabine : la règle 3-1-1 de la TSA'
                      : 'Liquides en cabine : TSA 3-1-1 (É.-U.) et ACSTA (Canada)'
                  : isCanada
                    ? 'Carry-On Liquids & Non-Solid Food: CATSA 100 mL Rule'
                    : isUS
                      ? 'Carry-On Liquid Allowance: The TSA 3-1-1 Rule'
                      : 'Carry-On Liquids: US TSA 3-1-1 & Canada CATSA'}
              </h2>
              <p className="text-xs sm:text-sm text-purple-200/90 mt-1 max-w-3xl leading-relaxed">
                {isFr
                  ? isCanada
                    ? 'Les vols au départ du Canada suivent les règles de l’ACSTA pour les liquides, aérosols, gels et aliments non solides (yogourt, tartinades, sirop). Aide à la planification seulement — les agents de contrôle détiennent la décision finale.'
                    : isUS
                      ? 'Les vols au départ des États-Unis suivent la règle 3-1-1 de la TSA pour les liquides, gels, aérosols, crèmes et pâtes. Aide à la planification seulement — les agents de la TSA détiennent la décision finale.'
                      : 'Les vols commerciaux limitent les contenants de liquides, gels, aérosols, crèmes, pâtes et aliments non solides au contrôle de sûreté. Aide à la planification seulement — vérifiez les règles du pays de départ.'
                  : isCanada
                    ? 'Departures from Canada follow CATSA rules for liquids, aerosols, gels, and non-solid food (such as yogurt, spreads, and syrup). Planning guidance only — screening officers hold final checkpoint authority.'
                    : isUS
                      ? 'Departures from the United States follow the TSA 3-1-1 rule for liquids, gels, aerosols, creams, and pastes. Planning guidance only — TSA officers hold final checkpoint authority.'
                      : 'Commercial flights enforce container caps on liquids, gels, aerosols, creams, pastes, and non-solid food at checkpoint screening. Planning guidance only — check your departure country authority.'}
              </p>

              {/* Rule Formula Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
                <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                  <span className="text-2xl sm:text-3xl font-black text-amber-300">
                    {isFr ? (isCanada ? '100 mL' : '3,4 oz liq.') : isCanada ? '100 mL' : '3.4 fl oz'}
                  </span>
                  <p className="text-xs font-bold text-white mt-1">
                    {isFr
                      ? isCanada
                        ? 'Plafond par contenant de 100 mL / 100 g'
                        : 'Plafond par contenant de 100 mL'
                      : isCanada
                        ? '100 mL / 100 g Container Cap'
                        : '100 mL Container Cap'}
                  </p>
                  <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                    {isFr
                      ? isCanada
                        ? 'Les contenants doivent mesurer 100 mL (ou 100 g pour gels/aliments non solides) ou moins. Un plus grand format à moitié vide est refusé.'
                        : 'Chaque contenant de liquide doit contenir 3,4 oz liq. (100 mL) ou moins. Les plus grandes bouteilles à moitié vides sont évaluées selon la capacité imprimée.'
                      : isCanada
                        ? 'Containers must be 100 mL (or 100 g for gels/non-solid foods) or less. Half-empty larger containers do not qualify.'
                        : 'Every liquid container must hold 3.4 fl oz (100 mL) or less. Half-empty larger bottles are evaluated by printed capacity.'}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                  <span className="text-2xl sm:text-3xl font-black text-purple-300">
                    {isFr
                      ? isCanada
                        ? '1 litre'
                        : isUS
                          ? '1 pinte'
                          : '1 pinte / 1 L'
                      : isCanada
                        ? '1 Liter'
                        : isUS
                          ? '1 Quart'
                          : '1 Qt / 1 L'}
                  </span>
                  <p className="text-xs font-bold text-white mt-1">
                    {isFr
                      ? isCanada
                        ? 'Sac transparent fermé et refermable'
                        : 'Sac transparent refermable'
                      : isCanada
                        ? 'Clear Closed Resealable Bag'
                        : 'Clear Resealable Bag'}
                  </p>
                  <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                    {isFr
                      ? isCanada
                        ? 'Les articles doivent entrer aisément dans 1 sac de plastique transparent, fermé et refermable d’au plus 1 litre (1 L).'
                        : isUS
                          ? 'Tous les contenants ≤ 3,4 oz liq. doivent entrer dans un seul sac transparent refermable de format 1 pinte (1 quart).'
                          : 'Rangez dans 1 sac refermable transparent de 1 pinte (TSA É.-U.) ou 1 sac transparent, fermé et refermable de 1 L (ACSTA Canada).'
                      : isCanada
                        ? 'Items must fit comfortably in 1 clear, closed, resealable plastic bag no larger than 1 liter (1 L).'
                        : isUS
                          ? 'All ≤ 3.4 fl oz containers must fit inside a single clear, quart-sized zip-top plastic bag.'
                          : 'Pack inside 1 clear quart-sized zip-top bag (US TSA) or 1 clear, closed, resealable 1 L bag (Canada CATSA).'}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                  <span className="text-2xl sm:text-3xl font-black text-fuchsia-300">
                    {isFr ? '1 sac' : '1 Bag'}
                  </span>
                  <p className="text-xs font-bold text-white mt-1">{isFr ? 'Par passager' : 'Per Passenger'}</p>
                  <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                    {isFr
                      ? 'Un sac de liquides par passager. Gardez-le accessible sur le dessus du bagage de cabine pour le contrôle de sûreté.'
                      : 'One liquids bag per passenger. Keep it accessible at the top of your carry-on for screening inspection.'}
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
                  {isFr ? 'Règle officielle 3-1-1 de la TSA (É.-U.) ↗' : 'Official US TSA 3-1-1 Rule ↗'}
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
                  {isFr ? 'Règle officielle de l’ACSTA (liquides et aliments non solides) ↗' : 'Official Canadian CATSA Liquids & Non-Solid Food Rule ↗'}
                </a>
              </div>

              {/* Exemptions & Family Liquids */}
              <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-start gap-2.5">
                  <Baby className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white">
                      {isFr ? 'Exemption : soins pour nourrissons et tout-petits' : 'Exemption: Infant & Toddler Care'}
                    </p>
                    <p className="text-[11px] text-purple-200 mt-0.5">
                      {isFr
                        ? 'Le lait maternel, les préparations pour nourrissons et les purées pour bébé de plus de 100 mL (3,4 oz liq.) sont exemptés en quantités raisonnables selon la TSA et l’ACSTA. Déclarez-les séparément au contrôle.'
                        : 'Breast milk, infant formula, and baby food/purées over 100 mL (3.4 fl oz) are exempt in reasonable quantities under TSA and CATSA rules. Declare them separately at screening.'}
                    </p>
                  </div>
                </div>

                <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-start gap-2.5">
                  <Pill className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white">
                      {isFr ? 'Exemption : médicaments essentiels' : 'Exemption: Essential Medications'}
                    </p>
                    <p className="text-[11px] text-purple-200 mt-0.5">
                      {isFr
                        ? 'Les médicaments liquides sur ordonnance ou essentiels en vente libre (solution saline, gouttes pour les yeux, sirop contre la toux) peuvent dépasser 100 mL (3,4 oz liq.) lorsqu’ils sont déclarés au contrôle.'
                        : 'Liquid prescription and essential over-the-counter medications (saline solution, eye drops, cough syrup) may exceed 100 mL (3.4 fl oz) when declared at screening.'}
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
              <span>{isFr ? 'Politiques et franchises bagages ferroviaires' : 'Rail Baggage Policies & Allowances'}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {isFr ? 'Bagages en train : franchises généreuses et aucune restriction de liquides' : 'Rail Baggage: Generous Allowances & Zero Liquid Bans'}
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 mt-1 max-w-2xl leading-relaxed">
              {isFr
                ? 'Contrairement aux compagnies aériennes, les trains de passagers n’imposent AUCUNE limite de volume pour les liquides. Vous pouvez apporter articles de toilette pleine grandeur, boissons, parfums et collations directement à bord.'
                : 'Unlike airlines, passenger trains have NO liquid volume restrictions. You can bring full-sized toiletries, beverages, perfumes, and groceries directly on board.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-emerald-300">
                  {isFr ? 'Sans limite' : 'No Limit'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Aucun contrôle de liquides' : 'Zero Liquid Checkpoint Bans'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Aucun format 100 mL ni sac refermable requis. Apportez shampoings pleine grandeur, boissons et collations sans gabarit d’aéroport.'
                    : 'No 3.4 oz (100ml) containers or clear quart bags required. Bring full bottles of shampoo, drinks, and snacks without airport sizers.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-purple-300">
                  {isFr ? '2 + 2 gratuits' : '2 + 2 Free'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Bagages à main et articles personnels' : 'Carry-On & Personal Allowance'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Amtrak autorise 2 bagages à main gratuits (jusqu’à 50 lb chacun) plus 2 articles personnels sans frais ; VIA Rail prévoit également des franchises généreuses.'
                    : 'Amtrak & VIA Rail permit 2 free carry-on bags (up to 50 lbs each) plus 2 free personal items per passenger at zero charge.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-amber-300">
                  {isFr ? '50 LB' : '50 LBS'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Tours à bagages en voiture' : 'Luggage Tower Storage'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Les grandes valises à roulettes (jusqu’à 28 po) se rangent sur les porte-bagages ouverts ou dans les tours près des portes sans mise en soute forcée.'
                    : 'Large rolling suitcases (up to 28") ride safely in open overhead racks or vestibule luggage towers without gate-check penalties.'}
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
              <span>{isFr ? 'Politique de bagages en autocar' : 'Motorcoach Baggage Policy'}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {isFr ? 'Bagages en autobus : soute inférieure et tablettes supérieures' : 'Bus Luggage: Under-Coach Cargo Hold & Parcel Shelves'}
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 mt-1 max-w-2xl leading-relaxed">
              {isFr
                ? 'Les autocars interurbains (FlixBus, Greyhound, Megabus) incluent 1 bagage en soute et 1 petit article personnel en cabine sans aucune limite de liquides.'
                : 'Intercity buses (FlixBus, Greyhound, Megabus) include 1 checked bag under the coach and 1 small personal item onboard with zero airport security liquid limits.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-emerald-300">
                  {isFr ? 'Sans 3-1-1' : 'No 3-1-1'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Aucun contrôle de liquides' : 'No Liquid Screening'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Apportez boissons pleine grandeur, café, articles de toilette et repas librement dans l’habitacle.'
                    : 'Bring full-sized drinks, coffee, toiletries, and meals freely into the bus cabin.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-purple-300">
                  {isFr ? '1 en soute' : '1 Under-Coach'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Bagage en soute (50 lb)' : 'Hold Luggage (50 lbs)'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Les valises lourdes jusqu’à 50 lb sont rangées sous le plancher de l’autocar par le chauffeur à l’embarquement.'
                    : 'Heavy 50-lb suitcases are stowed beneath the passenger deck by the driver upon boarding.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-amber-300">
                  {isFr ? 'Tablettes' : 'Overhead'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Rangements supérieurs compacts' : 'Compact Parcel Racks'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Les tablettes au-dessus des sièges sont étroites — idéales pour manteaux, sacs à main et petits sacs de moins de 20 lb.'
                    : 'Shelves above seats are narrow—ideal for coats, purses, and lightweight daypacks under 20 lbs.'}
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
              <span>{isFr ? 'Consignes d’embarquement et de sécurité en croisière' : 'Cruise Embarkation Baggage & Safety Guidelines'}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {isFr ? 'Bagages en croisière : porteurs au terminal et livraison en cabine' : 'Cruise Baggage: Curbside Porters & Stateroom Delivery'}
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 mt-1 max-w-2xl leading-relaxed">
              {isFr
                ? 'Confiez vos valises étiquetées aux porteurs du terminal portuaire à l’arrivée. Aucune limite sur les produits de toilette, mais les appareils électriques à risque d’incendie sont strictement interdits.'
                : 'Hand off tagged suitcases to port terminal porters upon arrival. Toiletries have zero liquid restrictions, but electrical fire hazards are strictly banned.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-emerald-300">
                  {isFr ? 'Grand format' : 'Full Size'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Aucune limite sur les liquides' : 'No Liquid Restrictions'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Crèmes solaires, shampoings et soins pleine grandeur sont acceptés à 100 % en soute et en bagage à main.'
                    : 'Full-sized sunscreens, shampoos, and beauty products are 100% permitted in both checked bags and carry-ons.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-purple-300">
                  {isFr ? 'À la porte' : 'Door Delivery'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Porteurs vers la cabine' : 'Stateroom Porters'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Les bagages sont contrôlés au terminal puis livrés directement devant la porte de votre cabine en après-midi ou en début de soirée.'
                    : 'Bags are screened at the terminal and delivered directly outside your stateroom door by afternoon or early evening.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-rose-300">
                  {isFr ? 'Interdit' : 'Banned'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Parasurtenseurs et fers à repasser' : 'Surge Strips & Irons'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Les multiprises parasurtenseurs, fers à repasser, chandelles et coussins chauffants sont confisqués par sécurité maritime.'
                    : 'Surge protectors, clothes irons, candles, and heating pads are confiscated by security due to marine electrical fire rules.'}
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
              <span>{isFr ? 'Chargement du véhicule pour voyage en voiture' : 'Road Trip Vehicle Packing Architecture'}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {isFr ? 'Coffre de voiture : 0 $ de frais et flexibilité totale' : 'Vehicle Cargo: Zero Baggage Fees & Full Trunk Flexibility'}
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 mt-1 max-w-2xl leading-relaxed">
              {isFr
                ? 'Aucune surcharge de balance aérienne, aucune limite de liquides ni mise en soute. Chargez selon la répartition du poids dans le coffre.'
                : 'No airline scale surcharges, no liquids limits, and no gate checks. Pack for convenience with proper center-of-gravity weight distribution.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-emerald-300">
                  {isFr ? '0 $ frais' : '$0 Fees'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Aucune pénalité de poids' : 'No Weight Penalties'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Faites vos bagages sans craindre de frais d’excédent de 50 lb, de gabarits ni de limite de pièces.'
                    : 'Pack without worrying about 50-lb airline overweight fees, sizer box tests, or bag count restrictions.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-purple-300">
                  {isFr ? 'Bas et avant' : 'Low & Forward'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Équilibre du chargement' : 'Trunk Weight Balance'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Placez les valises rigides lourdes à plat contre le dossier arrière pour éviter tout déplacement au freinage.'
                    : 'Place heavy hard-shell bags flat against the rear seatback to prevent cargo shift during braking and preserve tire balance.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                <span className="text-2xl sm:text-3xl font-black text-amber-300">
                  {isFr ? 'À portée' : 'Reach-Ready'}
                </span>
                <p className="text-xs font-bold text-white mt-1">{isFr ? 'Console et trousse d’urgence' : 'Console & Emergency Kit'}</p>
                <p className="text-[11px] text-purple-200 mt-1 leading-snug">
                  {isFr
                    ? 'Gardez immatriculation, câbles de démarrage, fusées routières, lunettes et collations accessibles sans vider le coffre.'
                    : 'Keep vehicle registration, emergency roadside flare/jumper cables, sunglasses, and snacks accessible without unpacking.'}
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
                {isFr ? `Franchise visée pour le voyage : ${trip.name}` : `Trip Allowance Target: ${trip.name}`}
              </h2>
              <p className="text-xs text-slate-500">
                {isFr ? 'Mode :' : 'Mode:'} {isFr ? getModeLabelFr(trip.travelType || 'PLANE') : trip.travelType}{' '}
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
                : trip.seatClassOrCarSize;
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
                {trip.seatClassOrCarSize}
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
                    {isFr ? 'Infos cabine par modèle d’avion (sièges, coffres et prises)' : 'Aircraft Cabin Intel (Seats, Overhead Bins & Power)'}
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {isFr
                      ? `Vérifiez l’espacement typique des sièges par classe, le risque de mise en soute à la porte et le format des coffres sur ${CABIN_INTEL_FAMILY_COUNT} familles d’appareils.`
                      : `Check typical seat pitch and width by cabin class, valet gate-check risk, and carry-on overhead bin fit across ${CABIN_INTEL_FAMILY_COUNT} aircraft families.`}
                  </p>
                </div>
              </div>
              <a
                href={lPath('/cabin-intel')}
                className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
              >
                <span>{isFr ? 'Ouvrir Infos cabine' : 'Open Cabin Intel'}</span>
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
                {isFr
                  ? `Transporteur associé : limites officielles ${matchedAirline.company}`
                  : `Matched Airline: ${matchedAirline.company} Official Limits`}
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
                {isFr
                  ? `Transporteur ferroviaire associé : limites officielles ${matchedTrain.company}`
                  : `Matched Train Carrier: ${matchedTrain.company} Official Limits`}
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
                {isFr
                  ? `Transporteur par autocar associé : limites officielles ${matchedBus.company}`
                  : `Matched Bus Operator: ${matchedBus.company} Official Limits`}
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
                {isFr
                  ? `Compagnie de croisière associée : directives officielles ${matchedCruise.company}`
                  : `Matched Cruise Line: ${matchedCruise.company} Official Guidelines`}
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
                {isFr
                  ? `Guide de capacité du coffre : ${localizeCarCapacities(lang, [matchedCar])[0].sizeCategory}`
                  : `Car Trunk Capacity Guide: ${matchedCar.sizeCategory}`}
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
              {isFr ? 'Règle de sécurité obligatoire FAA : batteries au lithium' : 'FAA Mandatory Safety Rule: Lithium Power Banks'}
            </span>
          </div>
          <p className="text-xs text-amber-950 dark:text-amber-200 font-bold mb-1">
            {isFr
              ? 'Ne mettez jamais de chargeurs portatifs ni de batteries de rechange dans un bagage enregistré !'
              : 'Never put portable power banks or spare batteries in checked luggage!'}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {isFr
              ? 'En raison du risque d’emballement thermique et d’incendie, toutes les batteries externes au lithium-ion, chargeurs portatifs et appareils rechargeables de rechange doivent voyager dans votre bagage de cabine ou article personnel.'
              : 'Due to thermal runaway fire hazards, all loose lithium-ion battery packs, external phone chargers, and rechargeable items must travel in your Carry-on or Personal bag where cabin crew can access them.'}
          </p>
        </div>
      )}

      {/* Carrier Directory & Search */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {isFr ? 'Répertoire de référence des limites par transporteur' : 'Carrier Baggage Limit Reference Guide'}
            </h3>
            <p className="text-xs text-slate-500">
              {isFr
                ? 'Franchises vérifiées pour articles personnels, bagages de cabine et bagages enregistrés'
                : 'Verified allowances for personal items, carry-on bags, and checked luggage'}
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
                <span>{isFr ? 'Compagnies' : 'Airlines'}</span>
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
              <span>{isFr ? 'Trains' : 'Trains'}</span>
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
              <span>{isFr ? 'Autocars' : 'Buses'}</span>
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
              <span>{isFr ? 'Croisières' : 'Cruises'}</span>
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
              <span>{isFr ? 'Véhicules' : 'Vehicles'}</span>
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
              placeholder={
                isFr
                  ? selectedCategory === 'plane'
                    ? 'Rechercher une compagnie (Air Canada, Delta, British Airways, Singapore Airlines...)'
                    : selectedCategory === 'train'
                      ? 'Rechercher un transporteur ferroviaire (VIA Rail, Amtrak, Eurostar...)'
                      : selectedCategory === 'bus'
                        ? 'Rechercher un autocariste (Greyhound, FlixBus, Megabus...)'
                        : selectedCategory === 'cruise'
                          ? 'Rechercher une compagnie de croisière (Royal Caribbean, Carnival...)'
                          : 'Rechercher un véhicule...'
                  : selectedCategory === 'plane'
                    ? 'Search airlines (Delta, Air Canada, British Airways, Singapore Airlines, etc.)...'
                    : selectedCategory === 'train'
                      ? 'Search train carriers (Amtrak, Eurostar, VIA Rail, etc.)...'
                      : selectedCategory === 'bus'
                        ? 'Search bus operators (Greyhound, FlixBus, Megabus, etc.)...'
                        : selectedCategory === 'cruise'
                          ? 'Search cruise lines (Royal Caribbean, Carnival, etc.)...'
                          : 'Search vehicles...'
              }
              className="w-full h-10 pl-9 pr-3 text-xs rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-hidden focus:border-purple-500 transition-colors"
            />
          </div>

          {/* Region Tabs (Only when Airlines is selected) */}
          {selectedCategory === 'plane' && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0 mr-1">
                {isFr ? 'Région :' : 'Region:'}
              </span>
              {[
                { id: 'ALL', label: isFr ? 'Toutes' : 'All Airlines', count: airlineLimits.length },
                { id: 'USA', label: isFr ? 'États-Unis' : 'USA', count: airlineLimits.filter((a) => a.region === 'USA').length },
                { id: 'Canada', label: 'Canada', count: airlineLimits.filter((a) => a.region === 'Canada').length },
                { id: 'Europe', label: 'Europe', count: airlineLimits.filter((a) => a.region === 'Europe').length },
                { id: 'Asia', label: isFr ? 'Asie et Pacifique' : 'Asia & Pacific', count: airlineLimits.filter((a) => a.region === 'Asia').length },
                { id: 'Latin America', label: isFr ? 'Amérique latine' : 'Latin America', count: airlineLimits.filter((a) => a.region === 'Latin America').length },
                { id: 'Africa', label: isFr ? 'Afrique' : 'Africa', count: airlineLimits.filter((a) => a.region === 'Africa').length }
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
                  {isFr ? `Aucune compagnie trouvée pour « ${carrierSearch} »` : `No airlines found matching "${carrierSearch}"`}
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
                  {isFr ? `Aucun transporteur ferroviaire trouvé pour « ${carrierSearch} »` : `No train operators found matching "${carrierSearch}"`}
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
                  {isFr ? `Aucun autocariste trouvé pour « ${carrierSearch} »` : `No bus operators found matching "${carrierSearch}"`}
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
                  {isFr ? `Aucune compagnie de croisière trouvée pour « ${carrierSearch} »` : `No cruise lines found matching "${carrierSearch}"`}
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
            <p className="font-bold">{isFr ? 'Avis sur les politiques et dimensions des transporteurs' : 'Carrier Policy & Dimension Notice'}</p>
            <p className="text-[11px] text-purple-800/80 dark:text-purple-300 mt-0.5 leading-relaxed">
              {isFr
                ? 'Vérifiez toujours votre classe tarifaire exacte sur votre billet officiel ou le site du transporteur avant le départ. Les transporteurs ajustent périodiquement leurs gabarits, frais d’excédent et consignes de contrôle.'
                : 'Always verify your specific fare class directly on your official ticket or carrier website prior to travel. Transportation providers periodically update luggage size dimensions, excess baggage fees, and checkpoint guidelines.'}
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
  const { lang, isFr } = useLanguage();
  const localized = localizeAllowanceLimit(info, lang);
  const typeLabel = isFr
    ? info.type === 'PLANE'
      ? 'Compagnie aérienne'
      : info.type === 'TRAIN'
        ? 'Train'
        : info.type === 'BUS'
          ? 'Autocar'
          : info.type === 'CRUISE'
            ? 'Croisière'
            : info.type === 'CAR'
              ? 'Voiture'
              : info.type
    : info.type;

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
              {isFr && localized.region === 'Asia'
                ? 'Asie'
                : isFr && localized.region === 'USA'
                  ? 'É.-U.'
                  : isFr && localized.region === 'Latin America'
                    ? 'Amérique latine'
                    : isFr && localized.region === 'Africa'
                      ? 'Afrique'
                      : localized.region}
            </span>
          )}
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md">
            {typeLabel}
          </span>
        </div>
        {localized.carryOnWeightLimit && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {isFr ? 'Cabine :' : 'Carry-on:'} {localized.carryOnWeightLimit}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="rounded-xl bg-purple-50/50 dark:bg-slate-800/60 p-3 border border-purple-100/60 dark:border-slate-800">
          <p className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-1">
            {isFr ? 'Article personnel' : 'Personal Item'}
          </p>
          <p className="text-slate-800 dark:text-slate-200 leading-snug font-medium">
            {localized.personalLimit}
          </p>
        </div>

        <div className="rounded-xl bg-purple-50/50 dark:bg-slate-800/60 p-3 border border-purple-100/60 dark:border-slate-800">
          <p className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-1">
            {isFr ? 'Bagage de cabine' : 'Carry-On Luggage'}
          </p>
          <p className="text-slate-800 dark:text-slate-200 leading-snug font-medium">
            {localized.carryOnLimit}
          </p>
        </div>

        <div className="rounded-xl bg-purple-50/50 dark:bg-slate-800/60 p-3 border border-purple-100/60 dark:border-slate-800">
          <p className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-1">
            {isFr ? 'Bagage enregistré' : 'Checked Luggage'}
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
  const { isFr } = useLanguage();
  return (
    <div className="rounded-2xl border border-purple-100 dark:border-purple-950/60 bg-white dark:bg-slate-900 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white">
          {capacity.sizeCategory}
        </h4>
        <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
          {isFr ? `Env. ${capacity.suitcaseCount} valises standards` : `Approx. ${capacity.suitcaseCount} Standard Suitcases`}
        </span>
      </div>

      <p className="text-xs text-slate-500 mb-3">
        {isFr
          ? `Exemples : ${capacity.exampleVehicles} · Volume du coffre : ${capacity.trunkVolumeCuFt}`
          : `Examples: ${capacity.exampleVehicles} · Trunk Volume: ${capacity.trunkVolumeCuFt}`}
      </p>

      <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/40 text-xs mb-3 font-medium text-amber-900 dark:text-amber-200">
        {isFr ? `Capacité estimée : ${capacity.capacityLuggage}` : `Estimated cargo load: ${capacity.capacityLuggage}`}
      </div>

      <div className="space-y-1.5">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          {isFr ? 'Recommandations pour voyage en voiture :' : 'Road-trip packing recommendations:'}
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
