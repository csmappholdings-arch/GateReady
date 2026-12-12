import React, { useState } from 'react';
import {
  Plane,
  Search,
  Lock,
  Crown,
  Luggage,
  Maximize2,
  Zap,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Info
} from 'lucide-react';
import {
  AIRCRAFT_DATABASE,
  AircraftInfo,
  CABIN_INTEL_FAMILY_COUNT,
  CABIN_INTEL_VERIFIED_STAMP,
  CABIN_SEAT_DISCLAIMER,
  findAircraftInfo,
  getAircraftCategoryFr,
  localizeAircraftInfo
} from '../data/aircraftData';
import { useLanguage } from '../i18n/LanguageContext';
import { useSubscriptionOptional } from '../context/SubscriptionContext';
import { useAuthOptional } from '../context/AuthContext';

export const CabinIntelTool: React.FC = () => {
  const { lang, isFr } = useLanguage();
  const auth = useAuthOptional();
  const sub = useSubscriptionOptional();
  const isPro = sub?.isPro ?? false;
  const isAuthResolving = Boolean(auth?.loading || sub?.isResolvingTier);

  const [selectedId, setSelectedId] = useState<string>(AIRCRAFT_DATABASE[0].id);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredList = searchQuery.trim()
    ? AIRCRAFT_DATABASE.filter((ac) => {
        const q = searchQuery.trim().toLowerCase();
        return (
          ac.name.toLowerCase().includes(q) ||
          ac.manufacturer.toLowerCase().includes(q) ||
          ac.id.toLowerCase() === q ||
          ac.aliases.some((a) => a.toLowerCase().includes(q))
        );
      })
    : AIRCRAFT_DATABASE;

  const selectedIndex = AIRCRAFT_DATABASE.findIndex((a) => a.id === selectedId);
  const selectedRaw: AircraftInfo = AIRCRAFT_DATABASE[selectedIndex >= 0 ? selectedIndex : 0];
  const isPreviewFamily = selectedRaw.id === AIRCRAFT_DATABASE[0].id;
  const isUnlocked = isPreviewFamily || isPro;
  const displayAircraft = localizeAircraftInfo(selectedRaw, lang);

  const handleSelectFamily = (ac: AircraftInfo, idx: number) => {
    setSelectedId(ac.id);
    if (idx > 0 && !isPro && !isAuthResolving && sub) {
      sub.openPaywall(
        isFr
          ? `${ac.name} et les ${CABIN_INTEL_FAMILY_COUNT - 1} autres familles d’appareils complets sont inclus dès Silver+. Le Boeing 737 reste ouvert en aperçu gratuit.`
          : `${ac.name} and all ${CABIN_INTEL_FAMILY_COUNT} aircraft families are unlocked on Silver+. Boeing 737 remains open as a free preview.`,
        { bypassValueMoment: true, context: 'feature_unlock', defaultShowPlans: true }
      );
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const match = findAircraftInfo(searchQuery);
    if (match) {
      const idx = AIRCRAFT_DATABASE.findIndex((a) => a.id === match.id);
      handleSelectFamily(match, idx);
    }
  };

  const renderGateCheckBadge = (risk: AircraftInfo['overheadBins']['gateCheckRisk']) => {
    if (risk === 'LOW') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>{isFr ? 'Faible risque de mise en soute' : 'Low Gate-Check Risk'}</span>
        </span>
      );
    }
    if (risk === 'MODERATE') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          <span>{isFr ? 'Risque modéré (groupes 4–6)' : 'Moderate (Boarding Groups 4–6)'}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
        <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
        <span>{isFr ? 'Critique : mise en soute valet obligatoire' : 'Critical: Valet Gate Check Mandatory'}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 border border-purple-500/30 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-200">
            <Plane className="w-4 h-4 text-amber-300" />
            <span>
              {isFr
                ? `${CABIN_INTEL_FAMILY_COUNT} familles d’avions · Cabine, sièges et coffres`
                : `${CABIN_INTEL_FAMILY_COUNT} Aircraft Families · Seats, Bins & Power`}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isFr ? CABIN_INTEL_VERIFIED_STAMP.fr : CABIN_INTEL_VERIFIED_STAMP.en}</span>
          </span>
        </div>

        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {isFr ? 'Infos cabine par modèle d’avion' : 'Aircraft Cabin Intel & Seat Dimensions'}
          </h2>
          <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed">
            {isAuthResolving
              ? (isFr
                  ? `Consultez l’espacement et la largeur typiques des sièges par classe, l’ajustement d’un bagage de cabine standard (21,5 × 15,5 × 9 po) en coffre, le dégagement sous le siège et les prises électriques sur ${CABIN_INTEL_FAMILY_COUNT} familles d’avions.`
                  : `Check typical seat pitch and width by cabin class, standard carry-on (21.5 × 15.5 × 9 in) overhead bin fit, under-seat clearance notes, and in-seat power specs across ${CABIN_INTEL_FAMILY_COUNT} aircraft families.`)
              : isPro
                ? (isFr
                    ? `Les ${CABIN_INTEL_FAMILY_COUNT} familles incluses — consultez l’espacement et la largeur typiques des sièges par classe, l’ajustement d’un bagage de cabine standard (21,5 × 15,5 × 9 po) en coffre, le dégagement sous le siège et les prises électriques.`
                    : `All ${CABIN_INTEL_FAMILY_COUNT} families included — check typical seat pitch and width by cabin class, standard carry-on (21.5 × 15.5 × 9 in) overhead bin fit, under-seat clearance notes, and in-seat power specs.`)
                : (isFr
                    ? `Consultez l’espacement et la largeur typiques des sièges par classe, l’ajustement d’un bagage de cabine standard (21,5 × 15,5 × 9 po) en coffre, le dégagement sous le siège et les prises électriques. La famille Boeing 737 est en aperçu gratuit; Silver+ débloque les ${CABIN_INTEL_FAMILY_COUNT} familles.`
                    : `Check typical seat pitch and width by cabin class, standard carry-on (21.5 × 15.5 × 9 in) overhead bin fit, under-seat clearance notes, and in-seat power specs. Boeing 737 is open free; Silver+ unlocks all ${CABIN_INTEL_FAMILY_COUNT} aircraft families.`)}
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative max-w-xl">
          <Search className="w-4 h-4 text-purple-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isFr
                ? 'Rechercher un appareil (ex. : 737 MAX, A321neo, A380, E195, E175, CRJ-900, 787, A220)...'
                : 'Search aircraft family or code (e.g. 737 MAX, A321neo, A380, E195, E175, CRJ-900, 787, A220)...'
            }
            className="w-full h-11 pl-10 pr-24 rounded-xl bg-white/10 border border-white/20 text-xs sm:text-sm text-white placeholder-purple-200/70 focus:outline-hidden focus:border-amber-300"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 px-3.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-xs cursor-pointer transition-colors"
          >
            {isFr ? 'Trouver' : 'Find'}
          </button>
        </form>
      </div>

      {/* Aircraft Family Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {filteredList.map((ac) => {
          const fullIdx = AIRCRAFT_DATABASE.findIndex((a) => a.id === ac.id);
          const isSelected = selectedRaw.id === ac.id;
          const isFree = fullIdx === 0;
          const cardUnlocked = isFree || isPro;

          return (
            <button
              key={ac.id}
              type="button"
              onClick={() => handleSelectFamily(ac, fullIdx)}
              className={`p-4 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                isSelected
                  ? 'bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-600/20'
                  : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className={`text-[10px] font-black uppercase tracking-wider ${isSelected ? 'text-purple-100' : 'text-purple-600 dark:text-purple-400'}`}>
                  {ac.manufacturer} · {getAircraftCategoryFr(ac.category, lang)}
                </span>
                {isAuthResolving ? (
                  <span className="h-4 w-12 rounded-md bg-slate-200 dark:bg-slate-800 animate-pulse" aria-hidden="true" />
                ) : isFree ? (
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                    isSelected ? 'bg-emerald-400/25 text-emerald-100' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    {isPro
                      ? (isFr ? 'Inclus' : 'Included')
                      : (isFr ? 'Aperçu gratuit' : 'Free Preview')}
                  </span>
                ) : !cardUnlocked ? (
                  <span className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                  }`}>
                    <Lock className="w-2.5 h-2.5" />
                    <span>Silver+</span>
                  </span>
                ) : null}
              </div>

              <div className="font-black text-sm leading-snug">{ac.name}</div>

              <div className={`text-[11px] font-medium ${isSelected ? 'text-purple-100' : 'text-slate-500 dark:text-slate-400'}`}>
                {localizeAircraftInfo(ac, lang).overheadBins.standardCarryOnVerdict}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Aircraft Detail Card, Loading Skeleton, or Silver+ Lock Card */}
      {!isUnlocked && isAuthResolving ? (
        <div
          aria-busy="true"
          className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4 animate-pulse"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="h-4 w-44 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="h-7 w-72 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-full max-w-xl rounded bg-slate-100 dark:bg-slate-800/70" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isFr ? 'Vérification de l’accès de votre compte…' : 'Checking account access…'}
          </p>
        </div>
      ) : !isUnlocked ? (
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-purple-950 to-indigo-950 text-white p-6 sm:p-8 border-2 border-amber-400/50 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
              <Crown className="w-4 h-4 fill-amber-300" />
              <span>{isFr ? 'Famille d’avions verrouillée (Silver+)' : 'Locked Aircraft Family (Silver+)'}</span>
            </span>
            <span className="text-[11px] font-semibold text-purple-200">
              {selectedRaw.manufacturer} · {getAircraftCategoryFr(selectedRaw.category, lang)}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white">{selectedRaw.name}</h3>
          <p className="text-xs sm:text-sm text-purple-100/90 max-w-2xl leading-relaxed">
            {isFr
              ? `Débloquez les dimensions complètes des sièges par classe, la compatibilité exacte des coffres supérieurs pour bagage de cabine (21,5 × 15,5 × 9 po), les notes de dégagement sous le siège et les spécifications électriques pour cette famille d’avions ainsi que les ${CABIN_INTEL_FAMILY_COUNT - 1} autres modèles verrouillés.`
              : `Unlock complete cabin seat pitch and width ranges, standard carry-on (21.5 × 15.5 × 9 in) overhead bin fit analysis, under-seat clearance notes, and in-seat power specs for this aircraft and the remaining Silver+ families.`}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (sub) {
                  sub.openPaywall(
                    isFr
                      ? `Passez à Silver+ (dès 1,99 $ CA/mois) pour consulter toutes les ${CABIN_INTEL_FAMILY_COUNT} familles d’appareils.`
                      : `Upgrade to Silver+ (from CA$1.99/mo) to unlock all ${CABIN_INTEL_FAMILY_COUNT} commercial aircraft families.`,
                    { bypassValueMoment: true, context: 'feature_unlock', defaultShowPlans: true }
                  );
                }
              }}
              className="h-11 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors shadow-md"
            >
              <Crown className="w-4 h-4 fill-purple-950" />
              <span>
                {isFr
                  ? `Débloquer les ${CABIN_INTEL_FAMILY_COUNT} familles (Silver+)`
                  : `Unlock All ${CABIN_INTEL_FAMILY_COUNT} Aircraft Families (Silver+)`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedId(AIRCRAFT_DATABASE[0].id)}
              className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer transition-colors"
            >
              {isFr ? 'Voir l’aperçu gratuit Boeing 737' : 'View Free Boeing 737 Preview'}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                {displayAircraft.manufacturer} · {getAircraftCategoryFr(displayAircraft.category, lang)}
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                {displayAircraft.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isFr ? 'Codes courants :' : 'Common codes:'}{' '}
                <strong className="text-slate-700 dark:text-slate-200">{displayAircraft.aliases.slice(0, 6).join(', ')}</strong>
              </p>
            </div>
            <div className="self-start md:self-center">
              {renderGateCheckBadge(displayAircraft.overheadBins.gateCheckRisk)}
            </div>
          </div>

          {/* 1. Seat Dimensions by Cabin Class */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {isFr ? '1. Dimensions des sièges par classe de cabine' : '1. Seat Pitch & Width by Cabin Class'}
              </h4>
              <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-lg border border-amber-200 dark:border-amber-800/60">
                {isFr ? CABIN_SEAT_DISCLAIMER.fr : CABIN_SEAT_DISCLAIMER.en}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="font-black text-slate-900 dark:text-white text-sm">{isFr ? 'Classe Économie' : 'Economy Class'}</div>
                <p className="text-slate-600 dark:text-slate-300">
                  {isFr ? 'Espacement (pitch) :' : 'Typical pitch:'}{' '}
                  <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.economyPitch}</strong>
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  {isFr ? 'Largeur du siège :' : 'Typical width:'}{' '}
                  <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.economyWidth}</strong>
                </p>
              </div>

              {displayAircraft.seatSpecs.premiumEconomyPitch && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="font-black text-slate-900 dark:text-white text-sm">{isFr ? 'Économie Privilège' : 'Premium Economy'}</div>
                  <p className="text-slate-600 dark:text-slate-300">
                    {isFr ? 'Espacement (pitch) :' : 'Typical pitch:'}{' '}
                    <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.premiumEconomyPitch}</strong>
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {isFr ? 'Largeur du siège :' : 'Typical width:'}{' '}
                    <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.premiumEconomyWidth}</strong>
                  </p>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="font-black text-slate-900 dark:text-white text-sm">{isFr ? 'Affaires / Première' : 'Business / First Class'}</div>
                <p className="text-slate-600 dark:text-slate-300">
                  {isFr ? 'Espacement / lit :' : 'Typical pitch / bed:'}{' '}
                  <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.businessFirstPitch}</strong>
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  {isFr ? 'Largeur du siège :' : 'Typical width:'}{' '}
                  <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.businessFirstWidth}</strong>
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-900/60 text-xs text-slate-700 dark:text-slate-300 space-y-1">
              <p>
                <strong className="text-purple-900 dark:text-purple-200">{isFr ? 'Disposition type :' : 'Typical seating layout:'}</strong>{' '}
                {displayAircraft.seatSpecs.seatLayout}
              </p>
              <p>
                <strong className="text-purple-900 dark:text-purple-200">{isFr ? 'Ce qui varie selon la compagnie :' : 'What varies by airline:'}</strong>{' '}
                {displayAircraft.seatSpecs.variesByAirline}
              </p>
            </div>
          </div>

          {/* 2. Overhead Bin & Standard Carry-On (21.5 × 15.5 × 9 in) Fit */}
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Luggage className="w-4 h-4 text-purple-600" />
                <span>
                  {isFr
                    ? '2. Coffres supérieurs — bagage de cabine standard (21,5 × 15,5 × 9 po)'
                    : '2. Overhead Bin Fit — Standard Carry-On (21.5 × 15.5 × 9 in)'}
                </span>
              </h4>
              <span className="text-xs font-bold text-purple-700 dark:text-purple-300">
                {displayAircraft.overheadBins.standardCarryOnVerdict}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {displayAircraft.overheadBins.fitDescription}
            </p>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
              <Info className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-800 dark:text-slate-100">{displayAircraft.overheadBins.riskSummary}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{displayAircraft.overheadBins.valetTagGuidance}</p>
              </div>
            </div>
          </div>

          {/* 3. Under-Seat Clearance & Personal Item Notes */}
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Maximize2 className="w-4 h-4 text-sky-500" />
              <span>{isFr ? '3. Dégagement sous le siège (article personnel)' : '3. Under-Seat Clearance (Personal Item)'}</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isFr ? 'Volume utile :' : 'Usable clearance:'}{' '}
              <strong className="text-slate-900 dark:text-white">{displayAircraft.underSeatClearance.dimensions}</strong>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <span className="font-bold text-slate-900 dark:text-white block">{isFr ? 'Hublot' : 'Window Seat'}</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">{displayAircraft.underSeatClearance.windowSeatNote}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <span className="font-bold text-slate-900 dark:text-white block">{isFr ? 'Siège du milieu' : 'Middle Seat'}</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">{displayAircraft.underSeatClearance.middleSeatNote}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <span className="font-bold text-slate-900 dark:text-white block">{isFr ? 'Allée' : 'Aisle Seat'}</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">{displayAircraft.underSeatClearance.aisleSeatNote}</p>
              </div>
            </div>
          </div>

          {/* 4. In-Seat Power & Tips */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <h4 className="font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>{isFr ? '4. Prises et alimentation au siège' : '4. In-Seat Power & USB Specs'}</span>
              </h4>
              <p className="text-slate-600 dark:text-slate-300"><strong>{isFr ? 'Économie :' : 'Economy:'}</strong> {displayAircraft.inSeatPower.economy}</p>
              <p className="text-slate-600 dark:text-slate-300"><strong>{isFr ? 'Affaires / Première :' : 'Business / First:'}</strong> {displayAircraft.inSeatPower.firstBusiness}</p>
              <p className="text-slate-500 dark:text-slate-400 text-[11px]">{displayAircraft.inSeatPower.socketCompatibility} · {displayAircraft.inSeatPower.maxWattage}</p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2 text-xs">
              <h4 className="font-black uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>{isFr ? 'Conseils pratiques en cabine' : 'Cabin Insider Tips'}</span>
              </h4>
              <ul className="space-y-1.5 text-amber-950 dark:text-amber-200 list-disc list-inside">
                {displayAircraft.frequentFlyerTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>{isFr ? CABIN_INTEL_VERIFIED_STAMP.fr : CABIN_INTEL_VERIFIED_STAMP.en}</span>
            <span>{isFr ? CABIN_SEAT_DISCLAIMER.fr : CABIN_SEAT_DISCLAIMER.en}</span>
          </div>
        </div>
      )}
    </div>
  );
};
