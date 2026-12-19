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
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';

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
  const { isFr, isZh, pick } = useLanguage();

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
  const popularAirports = [
    pick('Toronto (YYZ)', 'Toronto (YYZ)', '多伦多 (YYZ)'),
    pick('Vancouver (YVR)', 'Vancouver (YVR)', '温哥华 (YVR)'),
    pick('Calgary (YYC)', 'Calgary (YYC)', '卡尔加里 (YYC)'),
    pick('Montreal (YUL)', 'Montréal (YUL)', '蒙特利尔 (YUL)'),
    pick('New York (JFK)', 'New York (JFK)', '纽约 (JFK)'),
    pick('Chicago (ORD)', 'Chicago (ORD)', '芝加哥 (ORD)')
  ];

  return createPortal(
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div 
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-purple-200 dark:border-purple-900/60 overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
        aria-label={pick('Welcome Onboarding', 'Présentation de bienvenue', '欢迎使用引导')}
      >
        {/* Top Header & Progress */}
        <div className="px-6 py-4 bg-gradient-to-r from-purple-700 via-purple-600 to-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-tight leading-none">
                {pick('Welcome to GateReady', 'Bienvenue sur GateReady', '欢迎使用 GateReady')}
              </h2>
              <span className="text-[10px] text-purple-200 font-medium">
                {isFr
                  ? `Étape ${currentStep} sur ${totalSteps}`
                  : isZh
                  ? `第 ${currentStep} 步，共 ${totalSteps} 步`
                  : `Step ${currentStep} of ${totalSteps}`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSkip}
              className="text-xs text-purple-200 hover:text-white font-semibold px-2 py-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              {pick('Skip', 'Passer', '跳过')}
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              title={pick('Close (Esc)', 'Fermer (Échap)', '关闭 (Esc)')}
              aria-label={pick('Close onboarding', 'Fermer l’accueil', '关闭欢迎引导')}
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
                  {pick('Pack Smart. Fly Prepared.', 'Préparez vos bagages intelligemment.', '科学打包，从容登机。')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pick(
                    `GateReady helps you organize your luggage, deduct empty suitcase tare weight, audit TSA 3-1-1 liquids, and check published baggage allowances across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide) before you leave home.`,
                    `GateReady vous aide à organiser vos bagages, déduire le poids à vide de vos valises, vérifier les liquides selon la règle 3-1-1 de la TSA et consulter les franchises publiées de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé) avant de quitter la maison.`,
                    `GateReady 帮您在出门前规划行李件数、扣除空箱自重（皮重）、核对 TSA/CATSA 3-1-1 液体规范，并查询 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份已归档指南）的官方行李限额。`
                  )}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-left space-y-2.5 max-w-md mx-auto">
                <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {pick(
                      'Deduct empty suitcase tare weight (5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked)',
                      'Déduisez le poids à vide des valises (5,5 à 7,0 lb en cabine, 8,5 à 10,5 lb en soute)',
                      '扣除空行李箱皮重（登机箱约 2.5–3.2 kg / 5.5–7.0 lb，托运箱约 3.9–4.8 kg / 8.5–10.5 lb）'
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {pick(
                      `Compare ${ACTIVE_AIRLINE_COUNT} active carrier fare families & overhead sizers (+${ARCHIVED_AIRLINE_COUNT} archived)`,
                      `Comparez les familles tarifaires et gabarits de ${ACTIVE_AIRLINE_COUNT} transporteurs actifs (+${ARCHIVED_AIRLINE_COUNT} archivé)`,
                      `对比 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份已归档）的票价档位限额与行李尺寸框标准`
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {pick(
                      'Personal cloud sync included on every tier',
                      'Synchronisation infonuagique personnelle incluse sur tous les niveaux',
                      '所有方案（含 Free）均包含个人云端同步'
                    )}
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
                  {pick('Your Travel Preferences (Optional)', 'Vos préférences de voyage (optionnel)', '您的出行偏好（可选）')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {pick(
                    'Help us personalize your baggage limits, units, and airline guides. All fields are optional.',
                    'Aidez-nous à personnaliser vos limites de bagages, unités et guides des transporteurs. Tous les champs sont optionnels.',
                    '帮助我们为您个性化匹配行李限额、计量单位与航司指南。所有字段均为选填。'
                  )}
                </p>
              </div>

              {/* Preferred Airline */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {pick('Preferred Airline', 'Compagnie aérienne préférée', '常用航空公司')}
                </label>
                <input
                  type="text"
                  value={preferredAirline}
                  onChange={(e) => setPreferredAirline(e.target.value)}
                  placeholder={pick('e.g. Air Canada, WestJet, Delta...', 'ex. Air Canada, WestJet, Air Transat...', '例如：Air Canada、WestJet、Delta...')}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-purple-600"
                />
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[10px] text-slate-400">
                    {pick('Quick select:', 'Sélection rapide :', '快速选择：')}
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
                  {pick('Primary Travel Type', 'Mode de voyage principal', '主要出行方式')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'PLANE', label: pick('Flight', 'Vol', '航班'), icon: Plane },
                    { id: 'CAR', label: pick('Road Trip', 'Route', '自驾'), icon: Compass },
                    { id: 'CRUISE', label: pick('Cruise', 'Croisière', '邮轮'), icon: Heart },
                    { id: 'TRAIN', label: pick('Rail', 'Train', '铁路'), icon: MapPin }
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
                    {pick('Measurement Units', 'Unités de mesure', '计量单位')}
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
                      {pick('Pounds (lbs / oz)', 'Livres (lb / oz)', '磅 / 盎司 (lb / oz)')}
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
                      {pick('Kilograms (kg / g)', 'Kilogrammes (kg / g)', '公斤 / 克 (kg / g)')}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {pick('Home Airport / City', 'Aéroport ou ville de départ', '常驻出发机场 / 城市')}
                  </label>
                  <input
                    type="text"
                    value={homeAirport}
                    onChange={(e) => setHomeAirport(e.target.value)}
                    placeholder={pick('e.g. Toronto (YYZ)', 'ex. Montréal (YUL) ou Toronto (YYZ)', '例如：北京 (PEK)、上海 (PVG) 或 多伦多 (YYZ)')}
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
                  {pick('How Would You Like to Start?', 'Comment souhaitez-vous commencer ?', '您想如何开始？')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {pick(
                    'Set up an upcoming trip (with your airline, fare family, and baggage limits) or test our free airline baggage tools first.',
                    'Créez votre premier voyage (avec compagnie aérienne, famille tarifaire et limites de bagages) ou testez d’abord nos calculateurs gratuits.',
                    '创建一个即将启程的行程（选择航司、票价档位与行李限额），或先体验我们的免费航司行李计算工具。'
                  )}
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
                      {pick('Create My First Trip', 'Créer mon premier voyage', '创建我的第一个行程')}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
                      {pick(
                        'Select your airline, ticket fare family, bags, and suitcase tare weight to inspect exact weight & size limits.',
                        'Choisissez votre compagnie, classe tarifaire, valises et poids à vide (tare) pour suivre les franchises exactes.',
                        '选择您的航司、机票票价档位、行李件数与空箱皮重，精确核对重量与尺寸限制。'
                      )}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-purple-700 dark:text-purple-300 inline-flex items-center gap-1 pt-1">
                    <span>{pick('Start trip creator', 'Démarrer la création', '开始创建行程')}</span>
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
                      {pick('Explore Free Tools', 'Explorer les outils gratuits', '体验免费工具')}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
                      {pick(
                        `Check fare baggage fees, TSA/CATSA liquids rules, and sizer dimensions across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived).`,
                        `Vérifiez les frais par tarif, les liquides TSA / ACSTA et les gabarits de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée).`,
                        `查询 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份已归档）的分票价行李费、TSA/CATSA 液体规定及行李框尺寸标准。`
                      )}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400 inline-flex items-center gap-1 pt-1">
                    <span>{pick('Explore tools', 'Explorer les outils', '浏览工具')}</span>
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
                  {pick('Your 4 GateReady Workspace Essentials', 'Les 4 piliers de votre espace GateReady', 'GateReady 工作区四大核心功能')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {pick(
                    'Everything organized from trip creation right through airport boarding:',
                    'Tout ce qu’il vous faut de la création du voyage jusqu’à l’embarquement :',
                    '从创建行程到顺利登机，一切井井有条：'
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Plane className="w-4 h-4 text-purple-600" />
                    <span>{pick('Airlines, Fare Tiers & Limits', 'Compagnies et familles tarifaires', '航司、票价档位与限额')}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {pick(
                      `Pick your carrier and fare tier (Basic, Standard, Flex) to inspect carry-on/checked limits & fees across ${ACTIVE_AIRLINE_COUNT} active carriers (+${ARCHIVED_AIRLINE_COUNT} archived).`,
                      `Sélectionnez votre transporteur et tarif (Base, Standard, Flex) pour voir dimensions, poids max et frais sur ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} archivée).`,
                      `选择航司与票价档位（基础、标准、灵活），查看 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份已归档）的手提/托运限额与收费。`
                    )}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Scale className="w-4 h-4 text-purple-600" />
                    <span>{pick('Bag Weights & Tare Scales', 'Poids à vide (tare) et limites', '箱包承重与皮重扣除')}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {pick(
                      'Subtracts empty bag shell weight (1.5–3.0 lbs personal, 5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked) before weighing packed items.',
                      'Déduit automatiquement le poids du bagage vide (1,5–3,0 lb personnel, 5,5–7,0 lb cabine, 8,5–10,5 lb enregistré) de votre franchise.',
                      '记录物品净重前先扣除空箱自重（随身包约 0.7–1.4 kg，登机箱约 2.5–3.2 kg，托运箱约 3.9–4.8 kg）。'
                    )}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Calculator className="w-4 h-4 text-purple-600" />
                    <span>{pick('Fee Calculator & 3-1-1 Liquids', 'Outils frais et règle 3-1-1 liquides', '费用计算器与 3-1-1 液体核查')}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {pick(
                      'Calculate checked baggage fees and check carry-on liquids against US TSA 3-1-1 and Canadian CATSA 100 mL rules.',
                      'Estimez vos frais en soute et contrôlez chaque article liquide selon la règle TSA 3-1-1 ou ACSTA 100 mL.',
                      '估算托运行李费用，并依据美国 TSA 3-1-1 及加拿大 CATSA 100 mL 规定核查随身液体。'
                    )}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Wallet className="w-4 h-4 text-purple-600" />
                    <span>{pick('Travel Wallet, PNRs & Passports', 'Portefeuille voyage, PNR et passeport', '出行卡包、PNR 与护照')}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {pick(
                      'Save booking PNR codes, frequent flyer numbers, NEXUS/PreCheck, and passport expiry checks in your Travel Wallet.',
                      'Enregistrez vos codes de réservation PNR, numéros de fidélité, NEXUS/PreCheck et alertes d’expiration de passeport.',
                      '在轻按复制出行卡包中保存订票 PNR 代码、常旅客号、NEXUS/TSA PreCheck 及护照有效期提醒。'
                    )}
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
                  {pick("You're All Set to Fly Prepared!", 'Vous êtes prêt à voyager l’esprit tranquille !', '一切就绪，准备安心出发！')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pick(
                    'Your travel preferences have been saved. You can always restart this tour or update your preferences from your profile settings anytime.',
                    'Vos préférences de voyage ont été enregistrées. Vous pouvez relancer cette visite guidée ou modifier vos préférences en tout temps depuis les paramètres.',
                    '您的出行偏好已保存。您随时可以在个人设置中重新打开此新手引导或修改偏好设置。'
                  )}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-xs text-purple-900 dark:text-purple-200 max-w-sm mx-auto">
                {isFr ? (
                  <span>
                    Le compte gratuit inclut un <strong>essai Platinum de 7 jours</strong> avec bagages illimités !
                  </span>
                ) : isZh ? (
                  <span>
                    免费账户包含 <strong>7 天 Platinum 试用</strong>，无需信用卡，到期自动恢复为 Free 方案！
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
              <span>{pick('Back', 'Précédent', '上一步')}</span>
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
                    ? pick('Get Started', 'Commencer', '立即开始')
                    : pick('Next', 'Suivant', '下一步')}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                className="h-10 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <span>{pick('Go to Dashboard', 'Aller au tableau de bord', '进入工作台')}</span>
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
