import React, { useState, useEffect } from 'react';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';
import { Trip, DepartureReminder } from '../types/travel';
import { getDefaultDepartureReminders } from '../data/defaultReminders';
import { computeCountdown } from '../utils/countdownUtils';
import { 
  Clock, 
  Calendar, 
  CheckCircle2, 
  Circle, 
  Plus, 
  Trash2, 
  Crown, 
  Sparkles, 
  AlertCircle, 
  ShieldAlert, 
  Coins, 
  FileText, 
  Lock, 
  X,
  Edit3,
  Bell,
  RotateCcw
} from 'lucide-react';
import { DatePickerInput } from './DatePickerInput';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';

interface DepartureCountdownCardProps {
  trip: Trip;
}

export const DepartureCountdownCard: React.FC<DepartureCountdownCardProps> = ({ trip }) => {
  const { isPro, openPaywall } = useSubscription();
  const { lang, isFr } = useLanguage();
  const trialCta = isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const trialTerms = isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;
  const { 
    updateDepartureSchedule, 
    toggleDepartureReminder, 
    addCustomReminder, 
    removeDepartureReminder,
    updateTripDetails,
    resetAllPacked
  } = usePacking();

  const [showReturnConfirm, setShowReturnConfirm] = useState(false);

  const handleToggleReturnTrip = () => {
    if (!isPro) {
      openPaywall(
        isFr
          ? `Le mode de remballage retour est débloqué avec Silver (dès 1,99 $ CA/mois). ${trialCta} — ${trialTerms}`
          : `Return Trip Repack Mode is unlocked on Silver (from CA$1.99/mo). ${trialCta} — ${trialTerms}`,
        { defaultShowPlans: true, context: 'feature_unlock' }
      );
      return;
    }
    const nextMode = !trip.isReturnRepackMode;
    if (nextMode) {
      setShowReturnConfirm(true);
    } else {
      setShowReturnConfirm(false);
      updateTripDetails(trip.id, { isReturnRepackMode: false });
    }
  };

  const handleConfirmReturnRepack = () => {
    setShowReturnConfirm(false);
    updateTripDetails(trip.id, { isReturnRepackMode: true });
    resetAllPacked(trip.id);
  };

  const [isEditingSchedule, setIsEditingSchedule] = useState(false);
  const [dateInput, setDateInput] = useState(trip.departureDate || '');
  const [timeInput, setTimeInput] = useState(trip.departureTime || '');
  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');

  useEffect(() => {
    setDateInput(trip.departureDate || '');
    setTimeInput(trip.departureTime || '');
  }, [trip.departureDate, trip.departureTime]);
  
  // Custom reminder modal state
  const [showAddReminderModal, setShowAddReminderModal] = useState(false);
  const [newReminderTitle, setNewReminderTitle] = useState('');
  const [newReminderCategory, setNewReminderCategory] = useState<'DAY_OF' | 'PRE_TRIP'>('DAY_OF');

  // Active filter tab
  const [activeTab, setActiveTab] = useState<'ALL' | 'DAY_OF' | 'PRE_TRIP'>('DAY_OF');

  // Real-time ticking clock
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isPast: boolean;
    totalHoursLeft: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false, totalHoursLeft: 0 });

  useEffect(() => {
    const calculateTimeRemaining = () => {
      if (!trip.departureDate) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false, totalHoursLeft: 0 });
        return;
      }

      const res = computeCountdown(trip.departureDate, trip.departureTime || '');
      setTimeLeft({
        days: res.days,
        hours: res.hours,
        minutes: res.minutes,
        seconds: res.seconds,
        isPast: res.isPast,
        totalHoursLeft: res.totalHours
      });
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 1000);
    return () => clearInterval(interval);
  }, [trip.departureDate, trip.departureTime]);


  const reminders = trip.departureReminders && trip.departureReminders.length > 0
    ? trip.departureReminders
    : getDefaultDepartureReminders(lang);

  const dayOfReminders = reminders.filter((r) => r.category === 'DAY_OF');
  const preTripReminders = reminders.filter((r) => r.category === 'PRE_TRIP');

  const filteredReminders = activeTab === 'ALL'
    ? reminders
    : activeTab === 'DAY_OF'
    ? dayOfReminders
    : preTripReminders;

  const totalDayOfCompleted = dayOfReminders.filter((r) => r.completed).length;
  const totalPreTripCompleted = preTripReminders.filter((r) => r.completed).length;

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    updateDepartureSchedule(trip.id, dateInput, timeInput, true);
    setIsEditingSchedule(false);
  };

  const handleReminderToggle = (reminderId: string) => {
    if (!isPro) {
      openPaywall(
        isFr
          ? `Les rappels intelligents du jour du départ sont débloqués avec Silver (dès 1,99 $ CA/mois). ${trialCta} — ${trialTerms}`
          : `Smart Day-Of Travel Reminders are unlocked on Silver (from CA$1.99/mo). ${trialCta} — ${trialTerms}`,
        { defaultShowPlans: true, context: 'feature_unlock' }
      );
      return;
    }
    toggleDepartureReminder(trip.id, reminderId);
  };

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminderTitle.trim()) return;
    if (!isPro) {
      setShowAddReminderModal(false);
      openPaywall(
        isFr
          ? `Les rappels personnalisés du jour du départ sont débloqués avec Silver (dès 1,99 $ CA/mois). ${trialCta} — ${trialTerms}`
          : `Custom Day-Of Travel Reminders are unlocked on Silver (from CA$1.99/mo). ${trialCta} — ${trialTerms}`,
        { defaultShowPlans: true, context: 'feature_unlock' }
      );
      return;
    }
    addCustomReminder(trip.id, newReminderTitle.trim(), newReminderCategory);
    setNewReminderTitle('');
    setShowAddReminderModal(false);
  };

  // Auto-hide entire section content with blank info and show minimized Pro Required banner if user is not Pro
  if (!isPro) {
    return (
      <div className="rounded-2xl border border-purple-200/90 dark:border-purple-900/60 bg-gradient-to-r from-purple-50/90 via-fuchsia-50/40 to-amber-50/70 dark:from-slate-900 dark:via-purple-950/30 dark:to-slate-900 p-3.5 sm:p-4 shadow-2xs mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
            <Lock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {isFr
                  ? 'Compte à rebours du départ et rappels du jour J'
                  : 'Departure Countdown Clock & Travel Day Reminders'}
              </span>
              <span className="text-[9px] font-black uppercase tracking-wider bg-amber-500 text-white px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs shrink-0">
                <Crown className="w-2.5 h-2.5 fill-white" /> {isFr ? 'Silver+ requis' : 'Silver+ Required'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {isFr
                ? 'Minuteur jusqu’à l’heure de départ et aide-mémoire du jour du voyage (devises, passeports et sécurité à la maison).'
                : 'Departure countdown timer to travel time and day-of reminders (foreign cash pickup, passports & home security).'}
            </p>
          </div>
        </div>

        <button
          onClick={() =>
            openPaywall(
              isFr
                ? `Le compte à rebours et les rappels du jour du départ sont débloqués avec Silver (dès 1,99 $ CA/mois). ${trialCta} — ${trialTerms}`
                : `The Departure Countdown Clock & Day-of Reminders are unlocked on Silver (from CA$1.99/mo). ${trialCta} — ${trialTerms}`,
              { defaultShowPlans: true, context: 'feature_unlock' }
            )
          }
          className="h-8.5 px-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-700 hover:to-indigo-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm shadow-purple-600/30 shrink-0 cursor-pointer active:scale-95 transition-all"
        >
          <Crown className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
          <span>{isFr ? 'Essayer 7 jours gratuits' : 'Try 7 days free'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/60 shadow-sm overflow-hidden mb-6 transition-all">
      {/* Top Banner / Silver+ Header */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 p-4 sm:p-5 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-amber-300 shrink-0 border border-white/15">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-white flex items-center gap-1.5">
                <span>{isFr ? 'Compte à rebours et rappels du départ' : 'Departure Countdown & Travel Day Reminders'}</span>
              </h3>
              {isPro ? (
                <span className="text-[10px] bg-gradient-to-r from-amber-400 to-amber-500 text-purple-950 font-black px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-xs">
                  <Crown className="w-2.5 h-2.5 fill-purple-950" /> SILVER+
                </span>
              ) : (
                <button
                  onClick={() =>
                    openPaywall(
                      isFr
                        ? `Le compte à rebours et les rappels du jour du départ sont débloqués avec Silver (dès 1,99 $ CA/mois). ${trialCta} — ${trialTerms}`
                        : `Departure Countdown Clock & Day-of Reminders are unlocked on Silver (from CA$1.99/mo). ${trialCta} — ${trialTerms}`,
                      { defaultShowPlans: true, context: 'feature_unlock' }
                    )
                  }
                  className="text-[10px] bg-amber-400/25 border border-amber-300/40 text-amber-300 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 hover:bg-amber-400/40 transition-colors cursor-pointer"
                >
                  <Crown className="w-2.5 h-2.5 fill-amber-300" /> {isFr ? 'Fonction Silver+' : 'Silver+ Feature'}
                </button>
              )}
            </div>
            <p className="text-xs text-purple-200/80 mt-0.5">
              {trip.departureDate ? (
                <span>
                  {isFr ? 'Prévu :' : 'Scheduled:'} <strong>{trip.departureDate}</strong>
                  {trip.departureTime && trip.departureTime.trim() ? (
                    <> {isFr ? 'à' : 'at'} <strong>{trip.departureTime.trim()}</strong></>
                  ) : (
                    <span className="text-purple-300 font-normal"> {isFr ? '(heure non définie)' : '(time not set)'}</span>
                  )}
                </span>
              ) : (
                <span>{isFr ? 'Définissez votre date et heure de départ pour le décompte' : 'Set your departure date & time for live countdown'}</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={() => {
              if (!isPro) {
                openPaywall(
                  isFr
                    ? `Le compte à rebours et les rappels du jour du départ sont débloqués avec Silver (dès 1,99 $ CA/mois). ${trialCta} — ${trialTerms}`
                    : `Departure Countdown Clock & Travel Day Reminders are unlocked on Silver (from CA$1.99/mo). ${trialCta} — ${trialTerms}`,
                  { defaultShowPlans: true, context: 'feature_unlock' }
                );
                return;
              }
              setIsEditingSchedule(!isEditingSchedule);
            }}
            className="h-8.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-white/15"
          >
            <Edit3 className="w-3.5 h-3.5 text-purple-200" />
            <span>
              {isFr
                ? isEditingSchedule ? 'Fermer l’éditeur' : 'Modifier l’heure de départ'
                : isEditingSchedule ? 'Close Editor' : 'Edit Departure Time'}
            </span>
          </button>
        </div>
      </div>

      {/* Editing Form Drawer */}
      {isEditingSchedule && (
        <form onSubmit={handleSaveSchedule} className="p-4 bg-purple-50/70 dark:bg-purple-950/40 border-b border-purple-100 dark:border-purple-900/60 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="w-full sm:w-auto flex-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1">
                {isFr ? 'Date de départ' : 'Departure Date'}
              </label>
              <DatePickerInput
                value={dateInput}
                onChange={(val) => setDateInput(val)}
                className="h-10 px-3 text-xs"
              />
            </div>

            <div className="w-full sm:w-auto flex-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1">
                {isFr
                  ? `Heure de départ (locale ${!trip.travelType || trip.travelType === 'PLANE' ? 'vol' : trip.travelType === 'TRAIN' ? 'train' : 'départ'})`
                  : `Departure Time (Local ${!trip.travelType || trip.travelType === 'PLANE' ? 'Flight' : trip.travelType === 'TRAIN' ? 'Train' : 'Departure'})`}
              </label>
              <input
                type="time"
                required
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
                className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div className="w-full sm:w-auto flex items-end pt-5">
              <button
                type="submit"
                className="w-full sm:w-auto h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-600/30 transition-all cursor-pointer"
              >
                {isFr ? 'Enregistrer l’horaire' : 'Save Schedule'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Main Content Grid: Left Countdown Clock | Right Smart Day-of Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-purple-100 dark:divide-purple-900/60">
        
        {/* Left Column: Live Countdown Clock (5 cols) */}
        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between bg-slate-50/50 dark:bg-slate-900/30">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                {isFr ? 'Temps avant le départ' : 'Time Until Travel'}
              </span>
              {timeLeft.isPast && trip.departureDate && (
                <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                  {isFr ? 'Jour du départ !' : 'Travel Day Arrived!'}
                </span>
              )}
            </div>

            {/* Countdown Digital Gauge */}
            {!trip.departureDate ? (
              <div className="p-5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-850 text-center space-y-2">
                <Calendar className="w-7 h-7 text-amber-600 dark:text-amber-400 mx-auto" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isFr ? 'Définissez votre date de départ pour lancer le décompte' : 'Set your departure date to start the countdown'}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isFr
                    ? isFlight
                      ? 'Choisissez votre date de voyage pour suivre le décollage et voir les rappels du jour J.'
                      : 'Choisissez votre date de voyage pour suivre le départ et voir les rappels du jour J.'
                    : isFlight
                      ? 'Pick your travel date to track takeoff and view day-of reminders.'
                      : 'Pick your travel date to track departure and view day-of reminders.'}
                </p>
                <button
                  type="button"
                  onClick={() => setIsEditingSchedule(true)}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{isFr ? 'Définir la date de départ' : 'Set Departure Date'}</span>
                </button>
              </div>
            ) : timeLeft.isPast ? (
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-2">
                <Sparkles className="w-7 h-7 text-emerald-600 mx-auto animate-bounce" />
                <h4 className="text-base font-black text-emerald-900 dark:text-emerald-200">
                  {isFr
                    ? trip.isReturnRepackMode ? 'Remballage du retour en cours' : 'Départ aller atteint !'
                    : trip.isReturnRepackMode ? 'Return Repack in Progress' : 'Outbound Departure Reached!'}
                </h4>
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                  {isFr
                    ? trip.isReturnRepackMode
                      ? `Préparation du retour : tous les articles restent assignés aux mêmes bagages que pour ${isFlight ? 'le vol #1' : 'votre trajet aller'}.`
                      : 'Votre heure de départ est arrivée ! Prêt pour le trajet retour ?'
                    : trip.isReturnRepackMode 
                      ? `Packing to head home: All item baggage placements are preserved from ${isFlight ? 'flight #1' : 'your outbound trip'}.`
                      : 'Your departure time has arrived! Ready for the return trip?'}
                </p>

                <button
                  type="button"
                  onClick={handleToggleReturnTrip}
                  className={`mt-2 w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                    trip.isReturnRepackMode
                      ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                      : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {isFr
                      ? trip.isReturnRepackMode
                        ? 'Quitter le mode remballage retour'
                        : !trip.travelType || trip.travelType === 'PLANE'
                          ? 'Démarrer le remballage du vol retour (Silver+)'
                          : 'Démarrer le remballage du retour (Silver+)'
                      : trip.isReturnRepackMode
                        ? 'Exit Return Repack Mode'
                        : !trip.travelType || trip.travelType === 'PLANE'
                          ? 'Start Return Flight Repack (Silver+)'
                          : 'Start Return Leg Repack (Silver+)'}
                  </span>
                </button>

                {showReturnConfirm && !trip.isReturnRepackMode && (
                  <div className="mt-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-left space-y-2 shadow-sm">
                    <p className="text-[11px] text-slate-700 dark:text-slate-200 leading-snug">
                      {isFr
                        ? 'Passer au mode remballage du retour ? Tous les articles restent dans les mêmes bagages et les cases à cocher sont réinitialisées pour préparer votre retour à l’hôtel.'
                        : 'Switch to Return Trip Repack Mode? All items stay assigned to the same bags and compartments, and checkboxes will reset for packing your hotel room.'}
                    </p>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowReturnConfirm(false)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
                      >
                        {isFr ? 'Annuler' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmReturnRepack}
                        className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        {isFr ? 'Réinitialiser et démarrer le retour' : 'Reset & Start Return Repack'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 text-center">
                {/* Days */}
                <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-purple-100 dark:border-purple-900/60 shadow-xs">
                  <span className="text-2xl sm:text-3xl font-black text-purple-950 dark:text-purple-100 tracking-tight">
                    {timeLeft.days}
                  </span>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                    {isFr ? 'Jours' : 'Days'}
                  </span>
                </div>

                {/* Hours */}
                <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-purple-100 dark:border-purple-900/60 shadow-xs">
                  <span className="text-2xl sm:text-3xl font-black text-purple-950 dark:text-purple-100 tracking-tight">
                    {String(timeLeft.hours).padStart(2, '0')}
                  </span>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                    {isFr ? 'Heures' : 'Hours'}
                  </span>
                </div>

                {/* Minutes */}
                <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-purple-100 dark:border-purple-900/60 shadow-xs">
                  <span className="text-2xl sm:text-3xl font-black text-purple-950 dark:text-purple-100 tracking-tight">
                    {String(timeLeft.minutes).padStart(2, '0')}
                  </span>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                    Min
                  </span>
                </div>

                {/* Seconds */}
                <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-purple-100 dark:border-purple-900/60 shadow-xs">
                  <span className="text-2xl sm:text-3xl font-black text-purple-600 dark:text-purple-400 tracking-tight">
                    {String(timeLeft.seconds).padStart(2, '0')}
                  </span>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                    {isFr ? 'Sec' : 'Secs'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Stats or Free Overlay */}
          <div className="mt-4 pt-4 border-t border-purple-100 dark:border-purple-900/40">
            {!isPro ? (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 fill-amber-500 text-amber-500 shrink-0" />
                  <span className="text-xs font-semibold text-amber-950 dark:text-amber-200">
                    {isFr ? 'Suivi du départ Silver+' : 'Silver+ Departure Tracking'}
                  </span>
                </div>
                <button
                  onClick={() =>
                    openPaywall(
                      isFr
                        ? `Les minuteurs de départ et rappels du jour J sont débloqués avec Silver+. ${trialCta} — ${trialTerms}`
                        : `Departure countdown timers and day-of packing reminders are unlocked on Silver+ plans. ${trialCta} — ${trialTerms}`
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition-all cursor-pointer shrink-0"
                >
                  {isFr ? 'Débloquer' : 'Unlock'}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>{isFr ? 'Horaire synchronisé' : 'Departure Aligned'}</span>
                </span>
                <span>
                  {dayOfReminders.filter((r) => r.completed).length}/{dayOfReminders.length}{' '}
                  {isFr ? 'tâches jour J faites' : 'Day-of Done'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Smart Reminders (Day-of Travel & Pre-Trip) (7 cols) */}
        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            {/* Header & Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>{isFr ? 'Rappels de voyage et tâches critiques du jour J' : 'Travel Reminders & Critical Day-of Tasks'}</span>
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isFr
                    ? 'N’oubliez ni l’argent comptant, ni les pièces d’identité, ni les vérifications de dernière minute à la maison.'
                    : "Don't forget cash, IDs, or last-minute home check items."}
                </p>
              </div>

              {/* Add Custom Reminder button */}
              <button
                onClick={() => setShowAddReminderModal(true)}
                className="h-8 px-2.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/60 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 text-xs font-semibold hover:bg-purple-100 flex items-center gap-1 transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isFr ? 'Ajouter un rappel' : 'Add Reminder'}</span>
              </button>
            </div>

            {/* Filter Pill Tabs */}
            <div className="flex items-center gap-1.5 mb-3 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/60 w-fit">
              <button
                onClick={() => setActiveTab('DAY_OF')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'DAY_OF'
                    ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {isFr ? 'Jour du départ' : 'Day-of Travel'} ({totalDayOfCompleted}/{dayOfReminders.length})
              </button>

              <button
                onClick={() => setActiveTab('PRE_TRIP')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'PRE_TRIP'
                    ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {isFr ? 'Étapes avant départ' : 'Pre-Trip Milestones'} ({totalPreTripCompleted}/{preTripReminders.length})
              </button>

              <button
                onClick={() => setActiveTab('ALL')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'ALL'
                    ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {isFr ? 'Tout' : 'All'} ({reminders.length})
              </button>
            </div>

            {/* Reminders List */}
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {filteredReminders.map((reminder) => {
                const isDayOf = reminder.category === 'DAY_OF';

                return (
                  <div
                    key={reminder.id}
                    onClick={() => handleReminderToggle(reminder.id)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      reminder.completed
                        ? 'bg-purple-50/40 dark:bg-purple-950/20 border-purple-200/60 dark:border-purple-900/40 opacity-70'
                        : isDayOf
                        ? 'bg-white dark:bg-slate-800/80 border-purple-200/80 dark:border-purple-900/60 shadow-xs hover:border-purple-400'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-800 shadow-xs hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <div className="mt-0.5 shrink-0 text-purple-600 dark:text-purple-400">
                        {reminder.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-xs leading-snug ${
                              reminder.completed
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'font-medium text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {reminder.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded ${
                              isDayOf
                                ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                                : 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300'
                            }`}
                          >
                            {isFr ? (isDayOf ? 'Jour du départ' : 'Avant le départ') : (isDayOf ? 'Day of Travel' : 'Pre-Trip')}
                          </span>
                          {reminder.dueOffsetHours && (
                            <span className="text-[10px] text-slate-400">
                              {isFr ? `~${reminder.dueOffsetHours} h avant le départ` : `~${reminder.dueOffsetHours}h before departure`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {reminder.isCustom && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeDepartureReminder(trip.id, reminder.id);
                        }}
                        className="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors cursor-pointer"
                        title={isFr ? 'Supprimer le rappel' : 'Delete reminder'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Add Custom Reminder */}
      {showAddReminderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-purple-100 dark:border-purple-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-purple-600" />
                <span>{isFr ? 'Ajouter un rappel de voyage' : 'Add Travel Reminder'}</span>
              </h3>
              <button
                onClick={() => setShowAddReminderModal(false)}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateReminder} className="pt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1">
                  {isFr ? 'Description du rappel *' : 'Reminder Description *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isFr ? 'ex. Retirer 200 $ en devises au guichet, emporter l’insuline' : 'e.g. Pick up $200 foreign cash at ATM, Pack insulin pen'}
                  value={newReminderTitle}
                  onChange={(e) => setNewReminderTitle(e.target.value)}
                  className="w-full h-11 px-3.5 text-xs rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/30 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-1">
                  {isFr ? 'Catégorie' : 'Category'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewReminderCategory('DAY_OF')}
                    className={`p-2.5 rounded-xl text-xs font-semibold border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      newReminderCategory === 'DAY_OF'
                        ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-500 text-amber-900 dark:text-amber-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Coins className="w-4 h-4 text-amber-600" />
                    <span>{isFr ? 'Jour du départ (Comptant / Passeports)' : 'Day of Travel (Cash/Passports)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewReminderCategory('PRE_TRIP')}
                    className={`p-2.5 rounded-xl text-xs font-semibold border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      newReminderCategory === 'PRE_TRIP'
                        ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-500 text-purple-900 dark:text-purple-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Calendar className="w-4 h-4 text-purple-600" />
                    <span>{isFr ? 'Avant le départ (Lessive / Charge)' : 'Pre-Trip (Laundry/Charging)'}</span>
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddReminderModal(false)}
                  className="h-9 px-4 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  {isFr ? 'Annuler' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="h-9 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-md shadow-purple-600/30 cursor-pointer"
                >
                  {isFr ? 'Ajouter à la liste' : 'Add to List'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
