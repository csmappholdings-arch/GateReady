import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  X, 
  Plane, 
  Scale, 
  CheckCircle2, 
  Luggage, 
  Wallet, 
  Calculator, 
  Users, 
  ShieldCheck, 
  Check, 
  Compass,
  MapPin,
  Heart
} from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import { useAuth } from '../context/AuthContext';
import { usePacking } from '../context/PackingContext';
import { TravelType } from '../types/travel';
import { useLanguage } from '../i18n/LanguageContext';

export interface UserPreferences {
  preferredAirline?: string;
  travelType?: TravelType;
  typicalTravelers?: number;
  weightUnit?: 'LBS' | 'KG';
  homeAirport?: string;
}

const PREFERENCES_STORAGE_KEY = 'gateready_user_preferences';
const ONBOARDING_COMPLETED_KEY = 'gateready_onboarding_completed';

export function getUserPreferences(): UserPreferences {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

export function saveUserPreferences(prefs: UserPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = getUserPreferences();
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ ...existing, ...prefs }));
  } catch {}
}

export function isOnboardingCompleted(): boolean {
  if (typeof window === 'undefined') return true;
  return localStorage.getItem(ONBOARDING_COMPLETED_KEY) === 'true';
}

export function setOnboardingCompleted(completed: boolean = true): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ONBOARDING_COMPLETED_KEY, completed ? 'true' : 'false');
}

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartTripCreation: (prefill?: { carrier?: string; originCity?: string; travelType?: TravelType }) => void;
  onExploreTools: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onStartTripCreation,
  onExploreTools
}) => {
  const { user } = useAuth();
  const { weightUnit, toggleWeightUnit } = usePacking();
  const { isFr } = useLanguage();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const totalSteps = 5;

  // Step 2 preferences state
  const [preferredAirline, setPreferredAirline] = useState('');
  const [selectedTravelType, setSelectedTravelType] = useState<TravelType>('PLANE');
  const [typicalTravelers, setTypicalTravelers] = useState<number>(1);
  const [prefWeightUnit, setPrefWeightUnit] = useState<'LBS' | 'KG'>(weightUnit === 'KG' ? 'KG' : 'LBS');
  const [homeAirport, setHomeAirport] = useState('');

  useEffect(() => {
    if (isOpen) {
      trackEvent('onboarding_started');
      const saved = getUserPreferences();
      if (saved.preferredAirline) setPreferredAirline(saved.preferredAirline);
      if (saved.travelType) setSelectedTravelType(saved.travelType);
      if (saved.typicalTravelers) setTypicalTravelers(saved.typicalTravelers);
      if (saved.weightUnit) setPrefWeightUnit(saved.weightUnit);
      if (saved.homeAirport) setHomeAirport(saved.homeAirport);
    }
  }, [isOpen, weightUnit]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const handleSkip = () => {
    trackEvent('onboarding_skipped', { step: currentStep });
    setOnboardingCompleted(true);
    onClose();
  };

  const handleNext = () => {
    if (currentStep === 2) {
      // Save Step 2 preferences
      const prefs: UserPreferences = {
        preferredAirline: preferredAirline.trim() || undefined,
        travelType: selectedTravelType,
        typicalTravelers,
        weightUnit: prefWeightUnit,
        homeAirport: homeAirport.trim() || undefined
      };
      saveUserPreferences(prefs);
      if (prefWeightUnit !== weightUnit) {
        toggleWeightUnit();
      }
    }
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    trackEvent('onboarding_completed');
    setOnboardingCompleted(true);
    onClose();
    onExploreTools();
  };

  const handleStartTripFromStep3 = () => {
    trackEvent('onboarding_completed', { action: 'start_trip' });
    setOnboardingCompleted(true);
    onClose();
    onStartTripCreation({
      carrier: preferredAirline.trim() || undefined,
      originCity: homeAirport.trim() || undefined,
      travelType: selectedTravelType
    });
  };

  const popularAirlines = ['Air Canada', 'WestJet', 'United Airlines', 'Delta Air Lines', 'Porter Airlines', 'British Airways'];
  const popularAirports = ['Toronto (YYZ)', 'Vancouver (YVR)', 'Calgary (YYC)', isFr ? 'Montréal (YUL)' : 'Montreal (YUL)', 'New York (JFK)', 'Chicago (ORD)'];

  return createPortal(
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div 
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-purple-200 dark:border-purple-900/60 overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
        aria-label={isFr ? 'Présentation de bienvenue' : 'Welcome Onboarding'}
      >
        {/* Top Header & Progress */}
        <div className="px-6 py-4 bg-gradient-to-r from-purple-700 via-purple-600 to-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-tight leading-none">
                {isFr ? 'Bienvenue sur GateReady' : 'Welcome to GateReady'}
              </h2>
              <span className="text-[10px] text-purple-200 font-medium">
                {isFr ? `Étape ${currentStep} sur ${totalSteps}` : `Step ${currentStep} of ${totalSteps}`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSkip}
              className="text-xs text-purple-200 hover:text-white font-semibold px-2 py-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isFr ? 'Passer' : 'Skip'}
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              title={isFr ? 'Fermer (Échap)' : 'Close (Esc)'}
              aria-label={isFr ? 'Fermer l’accueil' : 'Close onboarding'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Step Progress Bar */}
        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800">
          <div 
            className="h-full bg-gradient-to-r from-amber-400 to-purple-600 transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>

        {/* Modal Body: Steps 1 to 5 */}
        <div className="p-6 sm:p-7 overflow-y-auto space-y-6 flex-1">
          
          {/* STEP 1: WELCOME */}
          {currentStep === 1 && (
            <div className="space-y-5 text-center py-2 animate-in fade-in duration-200">
              <div className="w-16 h-16 rounded-3xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-300 mx-auto flex items-center justify-center shadow-inner">
                <Luggage className="w-8 h-8" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {isFr ? 'Préparez vos bagages intelligemment.' : 'Pack Smart. Fly Prepared.'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? 'GateReady vous aide à organiser vos bagages, déduire le poids à vide de vos valises, vérifier les liquides selon la règle 3-1-1 de la TSA et consulter les franchises publiées de 55 compagnies actives (+1 guide archivé) avant de quitter la maison.'
                    : 'GateReady helps you organize your luggage, deduct empty suitcase tare weight, audit TSA 3-1-1 liquids, and check published baggage allowances across 55 active airlines (+1 archived guide) before you leave home.'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-left space-y-2.5 max-w-md mx-auto">
                <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {isFr
                      ? 'Déduisez le poids à vide des valises (5,5 à 7,0 lb en cabine, 8,5 à 10,5 lb en soute)'
                      : 'Deduct empty suitcase tare weight (5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked)'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {isFr
                      ? 'Comparez les familles tarifaires et gabarits de 55 transporteurs actifs (+1 archivé)'
                      : 'Compare 55 active carrier fare families & overhead sizers (+1 archived)'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {isFr
                      ? 'Synchronisation infonuagique personnelle incluse sur tous les niveaux'
                      : 'Personal cloud sync included on every tier'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: TRAVEL PREFERENCES */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {isFr ? 'Vos préférences de voyage (optionnel)' : 'Your Travel Preferences (Optional)'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isFr
                    ? 'Aidez-nous à personnaliser vos limites de bagages, unités et guides des transporteurs. Tous les champs sont optionnels.'
                    : 'Help us personalize your baggage limits, units, and airline guides. All fields are optional.'}
                </p>
              </div>

              {/* Preferred Airline */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isFr ? 'Compagnie aérienne préférée' : 'Preferred Airline'}
                </label>
                <input
                  type="text"
                  value={preferredAirline}
                  onChange={(e) => setPreferredAirline(e.target.value)}
                  placeholder={isFr ? 'ex. Air Canada, WestJet, Air Transat...' : 'e.g. Air Canada, WestJet, Delta...'}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-purple-600"
                />
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[10px] text-slate-400">
                    {isFr ? 'Sélection rapide :' : 'Quick select:'}
                  </span>
                  {popularAirlines.map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => setPreferredAirline(al)}
                      className={`text-[10px] px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                        preferredAirline === al
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {al}
                    </button>
                  ))}
                </div>
              </div>

              {/* Typical Travel Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isFr ? 'Mode de voyage principal' : 'Primary Travel Type'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'PLANE', label: isFr ? 'Vol' : 'Flight', icon: Plane },
                    { id: 'CAR', label: isFr ? 'Route' : 'Road Trip', icon: Compass },
                    { id: 'CRUISE', label: isFr ? 'Croisière' : 'Cruise', icon: Heart },
                    { id: 'TRAIN', label: isFr ? 'Train' : 'Rail', icon: MapPin }
                  ].map((mode) => {
                    const Icon = mode.icon;
                    const isSelected = selectedTravelType === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setSelectedTravelType(mode.id as TravelType)}
                        className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-600 text-purple-700 dark:text-purple-300'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weight Unit & Home Airport */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Unités de mesure' : 'Measurement Units'}
                  </label>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setPrefWeightUnit('LBS')}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        prefWeightUnit === 'LBS'
                          ? 'bg-purple-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {isFr ? 'Livres (lb / oz)' : 'Pounds (lbs / oz)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrefWeightUnit('KG')}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        prefWeightUnit === 'KG'
                          ? 'bg-purple-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {isFr ? 'Kilogrammes (kg / g)' : 'Kilograms (kg / g)'}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isFr ? 'Aéroport ou ville de départ' : 'Home Airport / City'}
                  </label>
                  <input
                    type="text"
                    value={homeAirport}
                    onChange={(e) => setHomeAirport(e.target.value)}
                    placeholder={isFr ? 'ex. Montréal (YUL) ou Toronto (YYZ)' : 'e.g. Toronto (YYZ)'}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-purple-600"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: FIRST TRAVEL SETUP */}
          {currentStep === 3 && (
            <div className="space-y-5 text-center py-2 animate-in fade-in duration-200">
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  {isFr ? 'Comment souhaitez-vous commencer ?' : 'How Would You Like to Start?'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isFr
                    ? 'Créez votre premier voyage (avec compagnie aérienne, famille tarifaire et limites de bagages) ou testez d’abord nos calculateurs gratuits.'
                    : 'Set up an upcoming trip (with your airline, fare family, and baggage limits) or test our free airline baggage tools first.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left max-w-lg mx-auto">
                <div 
                  onClick={handleStartTripFromStep3}
                  className="p-4 rounded-2xl border-2 border-purple-500 bg-purple-50/60 dark:bg-purple-950/40 hover:bg-purple-100/60 transition-all cursor-pointer space-y-2 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs">
                    <Plane className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                      {isFr ? 'Créer mon premier voyage' : 'Create My First Trip'}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
                      {isFr
                        ? 'Choisissez votre compagnie, classe tarifaire, valises et poids à vide (tare) pour suivre les franchises exactes.'
                        : 'Select your airline, ticket fare family, bags, and suitcase tare weight to inspect exact weight & size limits.'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-purple-700 dark:text-purple-300 inline-flex items-center gap-1 pt-1">
                    <span>{isFr ? 'Démarrer la création' : 'Start trip creator'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div 
                  onClick={() => {
                    handleComplete();
                    onExploreTools();
                  }}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-purple-300 dark:hover:border-purple-700 transition-all cursor-pointer space-y-2 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
                    <Calculator className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                      {isFr ? 'Explorer les outils gratuits' : 'Explore Free Tools'}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
                      {isFr
                        ? 'Vérifiez les frais par tarif, les liquides TSA / ACSTA et les gabarits de 55 compagnies actives (+1 archivée).'
                        : 'Check fare baggage fees, TSA/CATSA liquids rules, and sizer dimensions across 55 active airlines (+1 archived).'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400 inline-flex items-center gap-1 pt-1">
                    <span>{isFr ? 'Explorer les outils' : 'Explore tools'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: REAL FEATURE INTRODUCTION */}
          {currentStep === 4 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {isFr ? 'Les 4 piliers de votre espace GateReady' : 'Your 4 GateReady Workspace Essentials'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isFr
                    ? 'Tout ce qu’il vous faut de la création du voyage jusqu’à l’embarquement :'
                    : 'Everything organized from trip creation right through airport boarding:'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Plane className="w-4 h-4 text-purple-600" />
                    <span>{isFr ? 'Compagnies et familles tarifaires' : 'Airlines, Fare Tiers & Limits'}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {isFr
                      ? 'Sélectionnez votre transporteur et tarif (Base, Standard, Flex) pour voir dimensions, poids max et frais sur 55 compagnies actives (+1 archivée).'
                      : 'Pick your carrier and fare tier (Basic, Standard, Flex) to inspect carry-on/checked limits & fees across 55 active carriers (+1 archived).'}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Scale className="w-4 h-4 text-purple-600" />
                    <span>{isFr ? 'Poids à vide (tare) et limites' : 'Bag Weights & Tare Scales'}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {isFr
                      ? 'Déduit automatiquement le poids du bagage vide (1,5–3,0 lb personnel, 5,5–7,0 lb cabine, 8,5–10,5 lb enregistré) de votre franchise.'
                      : 'Subtracts empty bag shell weight (1.5–3.0 lbs personal, 5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked) before weighing packed items.'}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Calculator className="w-4 h-4 text-purple-600" />
                    <span>{isFr ? 'Outils frais et règle 3-1-1 liquides' : 'Fee Calculator & 3-1-1 Liquids'}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {isFr
                      ? 'Estimez vos frais en soute et contrôlez chaque article liquide selon la règle TSA 3-1-1 ou ACSTA 100 mL.'
                      : 'Calculate checked baggage fees and check carry-on liquids against US TSA 3-1-1 and Canadian CATSA 100 mL rules.'}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Wallet className="w-4 h-4 text-purple-600" />
                    <span>{isFr ? 'Portefeuille voyage, PNR et passeport' : 'Travel Wallet, PNRs & Passports'}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {isFr
                      ? 'Enregistrez vos codes de réservation PNR, numéros de fidélité, NEXUS/PreCheck et alertes d’expiration de passeport.'
                      : 'Save booking PNR codes, frequent flyer numbers, NEXUS/PreCheck, and passport expiry checks in your Travel Wallet.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: COMPLETION */}
          {currentStep === 5 && (
            <div className="space-y-5 text-center py-4 animate-in fade-in duration-200">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-300 mx-auto flex items-center justify-center shadow-inner">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {isFr ? 'Vous êtes prêt à voyager l’esprit tranquille !' : "You're All Set to Fly Prepared!"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? 'Vos préférences de voyage ont été enregistrées. Vous pouvez relancer cette visite guidée ou modifier vos préférences en tout temps depuis les paramètres.'
                    : 'Your travel preferences have been saved. You can always restart this tour or update your preferences from your profile settings anytime.'}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-xs text-purple-900 dark:text-purple-200 max-w-sm mx-auto">
                {isFr ? (
                  <span>
                    Le compte gratuit inclut un <strong>essai Platinum de 7 jours</strong> avec bagages illimités !
                  </span>
                ) : (
                  <span>
                    Free account includes <strong>7-Day Platinum Trial</strong> with unlimited bags!
                  </span>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isFr ? 'Précédent' : 'Back'}</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {currentStep < totalSteps ? (
              <button
                type="button"
                onClick={handleNext}
                className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <span>
                  {currentStep === 1
                    ? (isFr ? 'Commencer' : 'Get Started')
                    : (isFr ? 'Suivant' : 'Next')}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                className="h-10 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <span>{isFr ? 'Aller au tableau de bord' : 'Go to Dashboard'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
