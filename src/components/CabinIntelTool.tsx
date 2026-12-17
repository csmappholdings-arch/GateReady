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
  const { lang, pick } = useLanguage();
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
        pick(
          `${ac.name} and all ${CABIN_INTEL_FAMILY_COUNT} aircraft families are unlocked on Silver+. Boeing 737 remains open as a free preview.`,
          `${ac.name} et les ${CABIN_INTEL_FAMILY_COUNT - 1} autres familles d’appareils complets sont inclus dès Silver+. Le Boeing 737 reste ouvert en aperçu gratuit.`,
          `${ac.name} 及全部 ${CABIN_INTEL_FAMILY_COUNT} 类客机机型数据包含于 Silver+ 方案；Boeing 737 保持免费开放预览。`
        ),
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
          <span>{pick('Low Gate-Check Risk', 'Faible risque de mise en soute', '登机口强制托运风险较低')}</span>
        </span>
      );
    }
    if (risk === 'MODERATE') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          <span>{pick('Moderate (Boarding Groups 4–6)', 'Risque modéré (groupes 4–6)', '中等风险（第 4–6 登机区）')}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
        <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
        <span>{pick('Critical: Valet Gate Check Mandatory', 'Critique : mise en soute valet obligatoire', '高风险：通常需登机口机边托运')}</span>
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
              {pick(
                `${CABIN_INTEL_FAMILY_COUNT} Aircraft Families · Seats, Bins & Power`,
                `${CABIN_INTEL_FAMILY_COUNT} familles d’avions · Cabine, sièges et coffres`,
                `${CABIN_INTEL_FAMILY_COUNT} 类客机机型 · 座椅、行李架与电源`
              )}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {pick(
                CABIN_INTEL_VERIFIED_STAMP.en,
                CABIN_INTEL_VERIFIED_STAMP.fr,
                CABIN_INTEL_VERIFIED_STAMP.zh
              )}
            </span>
          </span>
        </div>

        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {pick(
              'Aircraft Cabin Intel & Seat Dimensions',
              'Infos cabine par modèle d’avion',
              '客舱结构与座椅尺寸指南'
            )}
          </h2>
          <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed">
            {isAuthResolving
              ? pick(
                  `Check typical seat pitch and width by cabin class, standard carry-on (21.5 × 15.5 × 9 in) overhead bin fit, under-seat clearance notes, and in-seat power specs across ${CABIN_INTEL_FAMILY_COUNT} aircraft families.`,
                  `Consultez l’espacement et la largeur typiques des sièges par classe, l’ajustement d’un bagage de cabine standard (21,5 × 15,5 × 9 po) en coffre, le dégagement sous le siège et les prises électriques sur ${CABIN_INTEL_FAMILY_COUNT} familles d’avions.`,
                  `查询 ${CABIN_INTEL_FAMILY_COUNT} 类商业客机的各舱位典型座椅间距与宽度、标准登机箱（21.5 × 15.5 × 9 in）上方行李架适配度、前排座椅下方空间及机上电源配置。`
                )
              : isPro
                ? pick(
                    `All ${CABIN_INTEL_FAMILY_COUNT} families included — check typical seat pitch and width by cabin class, standard carry-on (21.5 × 15.5 × 9 in) overhead bin fit, under-seat clearance notes, and in-seat power specs.`,
                    `Les ${CABIN_INTEL_FAMILY_COUNT} familles incluses — consultez l’espacement et la largeur typiques des sièges par classe, l’ajustement d’un bagage de cabine standard (21,5 × 15,5 × 9 po) en coffre, le dégagement sous le siège et les prises électriques.`,
                    `已解锁全部 ${CABIN_INTEL_FAMILY_COUNT} 类机型 — 查询各舱位典型座椅间距与宽度、标准登机箱（21.5 × 15.5 × 9 in）行李架适配情况、座椅下方空间说明及机上电源规格。`
                  )
                : pick(
                    `Check typical seat pitch and width by cabin class, standard carry-on (21.5 × 15.5 × 9 in) overhead bin fit, under-seat clearance notes, and in-seat power specs. Boeing 737 is open free; Silver+ unlocks all ${CABIN_INTEL_FAMILY_COUNT} aircraft families.`,
                    `Consultez l’espacement et la largeur typiques des sièges par classe, l’ajustement d’un bagage de cabine standard (21,5 × 15,5 × 9 po) en coffre, le dégagement sous le siège et les prises électriques. La famille Boeing 737 est en aperçu gratuit; Silver+ débloque les ${CABIN_INTEL_FAMILY_COUNT} familles.`,
                    `查看各舱位典型座椅间距与宽度、标准登机箱（21.5 × 15.5 × 9 in）上方行李架适配度、座椅下方空间及电源参数。Boeing 737 免费开放体验；升级 Silver+ 可解锁全部 ${CABIN_INTEL_FAMILY_COUNT} 类客机机型。`
                  )}
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative max-w-xl">
          <Search className="w-4 h-4 text-purple-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={pick(
              'Search aircraft family or code (e.g. 737 MAX, A321neo, A380, E195, E175, CRJ-900, 787, A220)...',
              'Rechercher un appareil (ex. : 737 MAX, A321neo, A380, E195, E175, CRJ-900, 787, A220)...',
              '搜索机型系列或代码（如 737 MAX、A321neo、A380、E195、E175、CRJ-900、787、A220）...'
            )}
            className="w-full h-11 pl-10 pr-24 rounded-xl bg-white/10 border border-white/20 text-xs sm:text-sm text-white placeholder-purple-200/70 focus:outline-hidden focus:border-amber-300"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 px-3.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-xs cursor-pointer transition-colors"
          >
            {pick('Find', 'Trouver', '查找')}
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
                      ? pick('Included', 'Inclus', '已包含')
                      : pick('Free Preview', 'Aperçu gratuit', '免费预览')}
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
            {pick('Checking account access…', 'Vérification de l’accès de votre compte…', '正在核验账户权限…')}
          </p>
        </div>
      ) : !isUnlocked ? (
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-purple-950 to-indigo-950 text-white p-6 sm:p-8 border-2 border-amber-400/50 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
              <Crown className="w-4 h-4 fill-amber-300" />
              <span>{pick('Locked Aircraft Family (Silver+)', 'Famille d’avions verrouillée (Silver+)', '客机机型未解锁（Silver+ 专属）')}</span>
            </span>
            <span className="text-[11px] font-semibold text-purple-200">
              {selectedRaw.manufacturer} · {getAircraftCategoryFr(selectedRaw.category, lang)}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white">{selectedRaw.name}</h3>
          <p className="text-xs sm:text-sm text-purple-100/90 max-w-2xl leading-relaxed">
            {pick(
              `Unlock complete cabin seat pitch and width ranges, standard carry-on (21.5 × 15.5 × 9 in) overhead bin fit analysis, under-seat clearance notes, and in-seat power specs for this aircraft and the remaining Silver+ families.`,
              `Débloquez les dimensions complètes des sièges par classe, la compatibilité exacte des coffres supérieurs pour bagage de cabine (21,5 × 15,5 × 9 po), les notes de dégagement sous le siège et les spécifications électriques pour cette famille d’avions ainsi que les ${CABIN_INTEL_FAMILY_COUNT - 1} autres modèles verrouillés.`,
              `升级解锁本机型及全部剩余 ${CABIN_INTEL_FAMILY_COUNT - 1} 类客机的详细客舱数据：各舱位座椅间距与宽度、标准登机箱（21.5 × 15.5 × 9 in）上方行李架适配情况、前排座椅下方空间及座椅电源参数。`
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (sub) {
                  sub.openPaywall(
                    pick(
                      `Upgrade to Silver+ (from CA$1.99/mo) to unlock all ${CABIN_INTEL_FAMILY_COUNT} commercial aircraft families.`,
                      `Passez à Silver+ (dès 1,99 $ CA/mois) pour consulter toutes les ${CABIN_INTEL_FAMILY_COUNT} familles d’appareils.`,
                      `升级至 Silver+ 方案（CA$1.99/月起）即可解锁全部 ${CABIN_INTEL_FAMILY_COUNT} 类商业客机客舱数据。`
                    ),
                    { bypassValueMoment: true, context: 'feature_unlock', defaultShowPlans: true }
                  );
                }
              }}
              className="h-11 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors shadow-md"
            >
              <Crown className="w-4 h-4 fill-purple-950" />
              <span>
                {pick(
                  `Unlock All ${CABIN_INTEL_FAMILY_COUNT} Aircraft Families (Silver+)`,
                  `Débloquer les ${CABIN_INTEL_FAMILY_COUNT} familles (Silver+)`,
                  `解锁全部 ${CABIN_INTEL_FAMILY_COUNT} 类客机数据 (Silver+)`
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedId(AIRCRAFT_DATABASE[0].id)}
              className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer transition-colors"
            >
              {pick('View Free Boeing 737 Preview', 'Voir l’aperçu gratuit Boeing 737', '查看免费的 Boeing 737 预览')}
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
                {pick('Common codes:', 'Codes courants :', '常见机型代码：')}{' '}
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
                {pick('1. Seat Pitch & Width by Cabin Class', '1. Dimensions des sièges par classe de cabine', '1. 各舱位座椅间距与宽度')}
              </h4>
              <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-lg border border-amber-200 dark:border-amber-800/60">
                {pick(
                  CABIN_SEAT_DISCLAIMER.en,
                  CABIN_SEAT_DISCLAIMER.fr,
                  CABIN_SEAT_DISCLAIMER.zh
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="font-black text-slate-900 dark:text-white text-sm">{pick('Economy Class', 'Classe Économie', '经济舱')}</div>
                <p className="text-slate-600 dark:text-slate-300">
                  {pick('Typical pitch:', 'Espacement (pitch) :', '典型前后间距：')}{' '}
                  <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.economyPitch}</strong>
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  {pick('Typical width:', 'Largeur du siège :', '典型座椅宽度：')}{' '}
                  <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.economyWidth}</strong>
                </p>
              </div>

              {displayAircraft.seatSpecs.premiumEconomyPitch && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="font-black text-slate-900 dark:text-white text-sm">{pick('Premium Economy', 'Économie Privilège', '超级经济舱')}</div>
                  <p className="text-slate-600 dark:text-slate-300">
                    {pick('Typical pitch:', 'Espacement (pitch) :', '典型前后间距：')}{' '}
                    <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.premiumEconomyPitch}</strong>
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {pick('Typical width:', 'Largeur du siège :', '典型座椅宽度：')}{' '}
                    <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.premiumEconomyWidth}</strong>
                  </p>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="font-black text-slate-900 dark:text-white text-sm">{pick('Business / First Class', 'Affaires / Première', '商务舱 / 头等舱')}</div>
                <p className="text-slate-600 dark:text-slate-300">
                  {pick('Typical pitch / bed:', 'Espacement / lit :', '间距 / 平躺长度：')}{' '}
                  <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.businessFirstPitch}</strong>
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  {pick('Typical width:', 'Largeur du siège :', '典型座椅宽度：')}{' '}
                  <strong className="text-slate-900 dark:text-white">{displayAircraft.seatSpecs.businessFirstWidth}</strong>
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-900/60 text-xs text-slate-700 dark:text-slate-300 space-y-1">
              <p>
                <strong className="text-purple-900 dark:text-purple-200">{pick('Typical seating layout:', 'Disposition type :', '典型座位排列：')}</strong>{' '}
                {displayAircraft.seatSpecs.seatLayout}
              </p>
              <p>
                <strong className="text-purple-900 dark:text-purple-200">{pick('What varies by airline:', 'Ce qui varie selon la compagnie :', '不同航司差异说明：')}</strong>{' '}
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
                  {pick(
                    '2. Overhead Bin Fit — Standard Carry-On (21.5 × 15.5 × 9 in)',
                    '2. Coffres supérieurs — bagage de cabine standard (21,5 × 15,5 × 9 po)',
                    '2. 头顶行李架 — 标准随身登机箱 (21.5 × 15.5 × 9 in) 适配度'
                  )}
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
              <span>{pick('3. Under-Seat Clearance (Personal Item)', '3. Dégagement sous le siège (article personnel)', '3. 前排座椅下方空间（个人物品）')}</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {pick('Usable clearance:', 'Volume utile :', '可用空间尺寸：')}{' '}
              <strong className="text-slate-900 dark:text-white">{displayAircraft.underSeatClearance.dimensions}</strong>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <span className="font-bold text-slate-900 dark:text-white block">{pick('Window Seat', 'Hublot', '靠窗座位')}</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">{displayAircraft.underSeatClearance.windowSeatNote}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <span className="font-bold text-slate-900 dark:text-white block">{pick('Middle Seat', 'Siège du milieu', '中间座位')}</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">{displayAircraft.underSeatClearance.middleSeatNote}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <span className="font-bold text-slate-900 dark:text-white block">{pick('Aisle Seat', 'Allée', '靠走道座位')}</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">{displayAircraft.underSeatClearance.aisleSeatNote}</p>
              </div>
            </div>
          </div>

          {/* 4. In-Seat Power & Tips */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <h4 className="font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>{pick('4. In-Seat Power & USB Specs', '4. Prises et alimentation au siège', '4. 座椅电源与 USB 规格')}</span>
              </h4>
              <p className="text-slate-600 dark:text-slate-300"><strong>{pick('Economy:', 'Économie :', '经济舱：')}</strong> {displayAircraft.inSeatPower.economy}</p>
              <p className="text-slate-600 dark:text-slate-300"><strong>{pick('Business / First:', 'Affaires / Première :', '商务 / 头等舱：')}</strong> {displayAircraft.inSeatPower.firstBusiness}</p>
              <p className="text-slate-500 dark:text-slate-400 text-[11px]">{displayAircraft.inSeatPower.socketCompatibility} · {displayAircraft.inSeatPower.maxWattage}</p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2 text-xs">
              <h4 className="font-black uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>{pick('Cabin Insider Tips', 'Conseils pratiques en cabine', '客舱实用贴士')}</span>
              </h4>
              <ul className="space-y-1.5 text-amber-950 dark:text-amber-200 list-disc list-inside">
                {displayAircraft.frequentFlyerTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              {pick(
                CABIN_INTEL_VERIFIED_STAMP.en,
                CABIN_INTEL_VERIFIED_STAMP.fr,
                CABIN_INTEL_VERIFIED_STAMP.zh
              )}
            </span>
            <span>
              {pick(
                CABIN_SEAT_DISCLAIMER.en,
                CABIN_SEAT_DISCLAIMER.fr,
                CABIN_SEAT_DISCLAIMER.zh
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
