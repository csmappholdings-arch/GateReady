import React, { useState, useEffect } from 'react';
import { Trip } from '../types/travel';
import { useSubscription } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';
import { computeCountdown } from '../utils/countdownUtils';
import { 
  Clock, 
  Crown, 
  Sparkles, 
  Calendar, 
  PlaneTakeoff,
  PlaneLanding,
  CheckCircle2,
  Navigation,
  Train,
  Car,
  Ship,
  Bus
} from 'lucide-react';

interface TripCountdownBannerProps {
  trip: Trip;
  onOpenEditSchedule: () => void;
}

export const TripCountdownBanner: React.FC<TripCountdownBannerProps> = ({
  trip,
  onOpenEditSchedule
}) => {
  const { isPro } = useSubscription();
  const { isFr, isZh } = useLanguage();

  // Active leg: 'departure' (Outbound) or 'return' (Return Leg)
  const [activeLeg, setActiveLeg] = useState<'departure' | 'return'>('departure');
  const [nowTick, setNowTick] = useState<number>(Date.now());

  const isFlight = (trip.travelType === 'PLANE' || !trip.travelType) && !['CAR', 'TRAIN', 'CRUISE', 'BUS'].includes(trip.travelType || '');
  const isCar = !isFlight && (trip.travelType === 'CAR' || (Boolean(trip.seatClassOrCarSize) && /car|suv|sedan|truck|van|overland/i.test(trip.seatClassOrCarSize || '')));
  const isTrain = !isFlight && (trip.travelType === 'TRAIN' || (Boolean(trip.seatClassOrCarSize) && /train|rail/i.test(trip.seatClassOrCarSize || '')));
  const isCruise = !isFlight && (trip.travelType === 'CRUISE' || (Boolean(trip.seatClassOrCarSize) && /cruise|stateroom|ship|porthole/i.test(trip.seatClassOrCarSize || '')));
  const isBus = !isFlight && (trip.travelType === 'BUS' || (Boolean(trip.seatClassOrCarSize) && /bus/i.test(trip.seatClassOrCarSize || '')));

  // Auto-switch to Return countdown for Pro users if departure date/time has already passed
  useEffect(() => {
    if (!isPro || !trip.departureDate) return;
    const depRes = computeCountdown(trip.departureDate, trip.departureTime || '');
    if (trip.returnTripDate && depRes.isPast) {
      setActiveLeg('return');
    }
  }, [trip.departureDate, trip.departureTime, trip.returnTripDate, isPro]);

  // Live ticking interval every second
  useEffect(() => {
    const interval = setInterval(() => {
      setNowTick(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const targetDateStr = activeLeg === 'departure' ? trip.departureDate : trip.returnTripDate;
  const targetTimeStr = activeLeg === 'departure' ? (trip.departureTime || '') : (trip.returnTripTime || '');
  const hasTargetDate = Boolean(targetDateStr && targetDateStr.trim());

  // Compute countdown on every render via single source of truth
  const countdown = computeCountdown(targetDateStr, targetTimeStr);

  const padZero = (n: number) => n.toString().padStart(2, '0');

  const formatTargetDate = (dateStr?: string, timeStr?: string) => {
    if (!dateStr) return '';
    try {
      const cleanDate = dateStr.trim();
      const hasTime = Boolean(timeStr && timeStr.trim());
      const cleanTime = hasTime ? timeStr!.trim() : '00:00';
      let d: Date;
      if (/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
        const [y, m, day] = cleanDate.split('-').map(Number);
        const [h, min] = cleanTime.split(':').map((v) => parseInt(v, 10) || 0);
        d = new Date(y, m - 1, day, h || 0, min || 0, 0, 0);
      } else {
        d = hasTime ? new Date(`${cleanDate}T${cleanTime}:00`) : new Date(cleanDate);
      }
      if (isNaN(d.getTime())) return dateStr;
      const formattedDate = d.toLocaleDateString(isZh ? 'zh-CN' : isFr ? 'fr-CA' : undefined, { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric'
      });
      return hasTime ? `${formattedDate} ${isZh ? '' : isFr ? 'à ' : 'at '}${cleanTime}` : formattedDate;
    } catch {
      return dateStr;
    }
  };

  const getLegIcon = (isReturn: boolean) => {
    if (isFlight) {
      return isReturn ? <PlaneLanding className="w-3 h-3 text-indigo-300" /> : <PlaneTakeoff className="w-3 h-3 text-amber-300" />;
    }
    if (trip.travelType === 'TRAIN') return <Train className="w-3 h-3 text-emerald-300" />;
    if (trip.travelType === 'CRUISE') return <Ship className="w-3 h-3 text-cyan-300" />;
    if (trip.travelType === 'BUS') return <Bus className="w-3 h-3 text-fuchsia-300" />;
    if (trip.travelType === 'CAR') return <Car className="w-3 h-3 text-amber-300" />;
    return <Navigation className="w-3 h-3 text-purple-300" />;
  };

  const outboundLabel = isZh ? (isFlight ? '去程航班' : '去程行程') : isFr ? (isFlight ? 'Vol aller' : 'Trajet aller') : (isFlight ? 'Outbound Flight' : 'Outbound Leg');
  const returnLabel = isZh ? (isFlight ? '返程航班' : '返程行程') : isFr ? (isFlight ? 'Vol retour' : 'Trajet retour') : (isFlight ? 'Return Flight' : 'Return Leg');
  const bannerTitle = isZh ? (isFlight ? '航班出发倒计时' : '出发倒计时') : isFr ? (isFlight ? 'Compte à rebours du vol' : 'Compte à rebours du départ') : (isFlight ? 'Flight Countdown Clock' : 'Departure Countdown');

  // Safeguard route display: avoid raw "T" or empty placeholders
  const validOrigin = trip.originCity && trip.originCity.trim().length > 1 ? trip.originCity.trim() : null;
  const validDest = trip.destinationCity && trip.destinationCity.trim().length > 1 ? trip.destinationCity.trim() : null;

  return (
    <div className="w-full rounded-2xl bg-gradient-to-br from-slate-900 via-purple-950 to-indigo-950 text-white border border-purple-500/30 shadow-md overflow-hidden mb-2.5">
      {/* Top Header Bar inside Countdown Banner */}
      <div className="px-3 sm:px-4 py-2 bg-black/30 border-b border-purple-800/40 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-amber-400/20 text-amber-300 flex items-center justify-center border border-amber-300/30">
            <Clock className="w-3 h-3 animate-pulse" />
          </div>
          <span className="text-xs font-black uppercase tracking-wider text-purple-200">
            {bannerTitle}
          </span>
          {isPro ? (
            <span className="inline-flex items-center gap-0.5 bg-purple-500/20 text-amber-300 text-[10px] font-bold px-1.5 py-0.2 rounded border border-amber-300/30">
              <Crown className="w-2.5 h-2.5 fill-amber-300" /> {isZh ? 'Silver+ 已解锁' : isFr ? 'Silver+ débloqué' : 'Silver+ Unlocked'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-1.5 py-0.2 rounded border border-emerald-400/30">
              {isZh ? '出发计时器' : isFr ? 'Minuteur de départ' : 'Departure Timer'}
            </span>
          )}
          {validOrigin && validDest && (
            <span className="text-[11px] text-purple-300/80 hidden sm:inline">
              · {validOrigin} ➔ {validDest}
            </span>
          )}
          {!validOrigin && validDest && (
            <span className="text-[11px] text-purple-300/80 hidden sm:inline">
              {isZh ? `· 前往 ${validDest}` : isFr ? `· Vers ${validDest}` : `· To ${validDest}`}
            </span>
          )}
        </div>

        {/* Dual-Leg Switcher: Outbound vs Return */}
        <div className="flex items-center gap-1 bg-white/10 dark:bg-black/40 p-0.5 rounded-lg border border-white/10">
          <button
            type="button"
            onClick={() => setActiveLeg('departure')}
            className={`px-2 py-0.5 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
              activeLeg === 'departure'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-purple-200 hover:text-white hover:bg-white/10'
            }`}
          >
            {getLegIcon(false)}
            <span>{outboundLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveLeg('return')}
            className={`px-2 py-0.5 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
              activeLeg === 'return'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-purple-200 hover:text-white hover:bg-white/10'
            }`}
          >
            {getLegIcon(true)}
            <span>{returnLabel}</span>
          </button>
        </div>
      </div>

      {/* Main Countdown Display Area */}
      <div className="p-3 sm:p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Digital Clock Blocks or Empty State */}
        {!hasTargetDate || !countdown.isValid ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-300/30 flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-white">
                  {isZh ? '设置您的出发日期以启动倒计时' : isFr ? 'Définissez votre date de départ pour lancer le décompte' : 'Set your departure date to start the countdown'}
                </p>
                <p className="text-[11px] text-purple-200/80 mt-0.5">
                  {isZh
                    ? isFlight
                      ? '选择出行日期即可记录起飞时间并开启实时倒计时。'
                      : '选择出行日期即可记录出发时间并开启实时倒计时。'
                    : isFr
                      ? isFlight
                        ? 'Choisissez votre date de voyage pour suivre le décollage et lancer le minuteur en direct.'
                        : 'Choisissez votre date de voyage pour suivre le départ et lancer le minuteur en direct.'
                      : isFlight
                        ? 'Pick your travel date to track takeoff and start the live countdown clock.'
                        : 'Pick your travel date to track departure and start the live countdown clock.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenEditSchedule}
              className="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-sm self-start sm:self-auto"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{isZh ? '设置出发日期' : isFr ? 'Définir la date de départ' : 'Set Departure Date'}</span>
            </button>
          </div>
        ) : countdown.isPast ? (
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-400/20 border border-emerald-300/40 text-emerald-300 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-950/60 px-2 py-0.2 rounded-full border border-emerald-500/40">
                  {isZh
                    ? `${activeLeg === 'departure' ? outboundLabel : returnLabel}已完成`
                    : isFr
                      ? `${activeLeg === 'departure' ? outboundLabel : returnLabel} terminé`
                      : activeLeg === 'departure' ? `${outboundLabel} Completed` : `${returnLabel} Completed`}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-white mt-0.5">
                {isZh
                  ? activeLeg === 'departure'
                    ? (isFlight ? '您的去程航班已起飞！' : '您的去程已出发！')
                    : '欢迎回家！'
                  : isFr
                    ? activeLeg === 'departure'
                      ? (isFlight ? 'Votre vol aller est parti !' : 'Votre trajet aller est parti !')
                      : 'Bon retour à la maison !'
                    : activeLeg === 'departure' 
                      ? (isFlight ? 'Your outbound flight has departed!' : 'Your outbound leg has departed!')
                      : 'Welcome home from your trip!'}
              </p>
              <p className="text-[11px] text-purple-200/70 mt-0.5">
                {isZh ? '预定时间：' : isFr ? 'Prévu :' : 'Scheduled:'} {formatTargetDate(targetDateStr, targetTimeStr)}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-extrabold text-amber-300 flex items-center gap-1">
                <Sparkles className="w-3 h-3 fill-amber-300" />
                <span>
                  {isZh
                    ? activeLeg === 'departure'
                      ? (isFlight ? '距离起飞还有' : '距离出发还有')
                      : (isFlight ? '距离返程起飞还有' : '距离返程还有')
                    : isFr
                      ? activeLeg === 'departure'
                        ? (isFlight ? 'Décompte avant le décollage' : 'Décompte avant le départ')
                        : (isFlight ? 'Décompte avant le vol retour' : 'Décompte avant le retour')
                      : activeLeg === 'departure' 
                        ? (isFlight ? 'Countdown to Takeoff' : 'Countdown to Departure')
                        : (isFlight ? 'Countdown to Return Flight' : 'Countdown to Return Leg')}:
                </span>
              </span>
              <span className="text-[10px] text-purple-300 bg-purple-900/50 px-2 py-0.2 rounded-md border border-purple-700/50">
                {formatTargetDate(targetDateStr, targetTimeStr)}
              </span>
            </div>

            {/* 4 Digital Timer Blocks: Days, Hours, Minutes, Seconds accurately mapped */}
            <div className="flex items-center gap-1.5 sm:gap-2 pt-0.5">
              {/* Days */}
              <div className="flex flex-col items-center">
                <div className="w-10 sm:w-12 h-9 sm:h-10 rounded-xl bg-white/10 backdrop-blur-md border border-purple-400/30 flex items-center justify-center shadow-md shadow-purple-950/40">
                  <span className="text-base sm:text-lg font-black text-white tracking-tight font-mono">
                    {padZero(countdown.days)}
                  </span>
                </div>
                <span className="text-[8px] uppercase tracking-wider font-extrabold text-purple-300 mt-0.5">
                  {isZh ? '天' : isFr ? 'Jours' : 'Days'}
                </span>
              </div>

              <span className="text-sm font-black text-purple-400 mb-2">:</span>

              {/* Hours */}
              <div className="flex flex-col items-center">
                <div className="w-10 sm:w-12 h-9 sm:h-10 rounded-xl bg-white/10 backdrop-blur-md border border-purple-400/30 flex items-center justify-center shadow-md shadow-purple-950/40">
                  <span className="text-base sm:text-lg font-black text-white tracking-tight font-mono">
                    {padZero(countdown.hours)}
                  </span>
                </div>
                <span className="text-[8px] uppercase tracking-wider font-extrabold text-purple-300 mt-0.5">
                  {isZh ? '小时' : isFr ? 'Heures' : 'Hours'}
                </span>
              </div>

              <span className="text-sm font-black text-purple-400 mb-2">:</span>

              {/* Minutes */}
              <div className="flex flex-col items-center">
                <div className="w-10 sm:w-12 h-9 sm:h-10 rounded-xl bg-white/10 backdrop-blur-md border border-purple-400/30 flex items-center justify-center shadow-md shadow-purple-950/40">
                  <span className="text-base sm:text-lg font-black text-white tracking-tight font-mono">
                    {padZero(countdown.minutes)}
                  </span>
                </div>
                <span className="text-[8px] uppercase tracking-wider font-extrabold text-purple-300 mt-0.5">
                  {isZh ? '分钟' : 'Min'}
                </span>
              </div>

              <span className="text-sm font-black text-purple-400 mb-2">:</span>

              {/* Seconds */}
              <div className="flex flex-col items-center">
                <div className="w-10 sm:w-12 h-9 sm:h-10 rounded-xl bg-amber-400/20 backdrop-blur-md border border-amber-400/40 flex items-center justify-center shadow-md shadow-amber-950/40">
                  <span className="text-base sm:text-lg font-black text-amber-300 tracking-tight font-mono">
                    {padZero(countdown.seconds)}
                  </span>
                </div>
                <span className="text-[8px] uppercase tracking-wider font-extrabold text-amber-300 mt-0.5">
                  {isZh ? '秒' : isFr ? 'Sec' : 'Secs'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Right: Quick Action to Edit Schedule (Only when departure date is configured) */}
        {hasTargetDate && countdown.isValid && (
          <div className="flex items-center gap-2 self-start md:self-center shrink-0">
            <button
              type="button"
              onClick={onOpenEditSchedule}
              className="h-9 px-3.5 rounded-xl border border-purple-400/40 bg-white/10 hover:bg-white/20 active:scale-95 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <span>{isZh ? '修改时间表' : isFr ? 'Modifier l’horaire' : 'Edit Schedule'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
