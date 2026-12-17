import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';
import { BagType, BagMaterial, Trip, getUserPresetWeightLbs, getDefaultBagVolumeLiters, CHECKED_VOLUME_PRESETS } from '../types/travel';
import { X, Backpack, Briefcase, Luggage, User, Crown, AlertTriangle, Shield, Layers, Scale, Check, Box } from 'lucide-react';
import { TRIAL_CTA_LABEL, TRIAL_SECONDARY_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_SECONDARY_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { TRIAL_CTA_LABEL_ZH, TRIAL_SECONDARY_CTA_LABEL_ZH, TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';

interface AddBagDialogProps {
  isOpen: boolean;
  trip: Trip;
  onClose: () => void;
}

export const AddBagDialog: React.FC<AddBagDialogProps> = ({
  isOpen,
  trip,
  onClose
}) => {
  const { addBagToTrip } = usePacking();
  const { isPro, canAddBag, openPaywall } = useSubscription();
  const { isFr, isZh } = useLanguage();

  const trialCtaLabel = isFr ? TRIAL_CTA_LABEL_FR : isZh ? TRIAL_CTA_LABEL_ZH : TRIAL_CTA_LABEL;
  const trialSecondaryCtaLabel = isFr ? TRIAL_SECONDARY_CTA_LABEL_FR : isZh ? TRIAL_SECONDARY_CTA_LABEL_ZH : TRIAL_SECONDARY_CTA_LABEL;
  const trialTermsExact = isFr ? TRIAL_TERMS_EXACT_FR : isZh ? TRIAL_TERMS_EXACT_ZH : TRIAL_TERMS_EXACT;
  const unitLb = isFr || isZh ? 'lb' : 'lbs';

  const getDefaultNameForBag = (travelerName: string, type: BagType) => {
    const first = travelerName.split(' ')[0];
    if (isFr) {
      if (type === 'PERSONAL') return `Sac à dos de ${first}`;
      if (type === 'CARRY_ON') return `Valise de cabine de ${first}`;
      return `Valise de ${first}`;
    }
    if (isZh) {
      if (type === 'PERSONAL') return `${first}的随身背包`;
      if (type === 'CARRY_ON') return `${first}的登机箱`;
      return `${first}的托运箱`;
    }
    return `${first}'s ${type === 'PERSONAL' ? 'Backpack' : type === 'CARRY_ON' ? 'Carry-on' : 'Suitcase'}`;
  };

  const defaultFallbackTraveler = isFr ? 'Voyageur 1' : isZh ? '旅客 1' : 'Traveler 1';
  const familyMembers = trip.familyMembers && trip.familyMembers.length > 0 
    ? trip.familyMembers 
    : [defaultFallbackTraveler];

  // Select initial bag type that user does not have yet if on free plan
  const defaultInitialType: BagType = !isPro
    ? (!trip.bags.some(b => b.type === 'CARRY_ON') ? 'CARRY_ON'
       : !trip.bags.some(b => b.type === 'PERSONAL') ? 'PERSONAL'
       : 'CHECKED')
    : 'CARRY_ON';

  const defaultMaterial: BagMaterial = defaultInitialType === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL';

  const [bagType, setBagType] = useState<BagType>(defaultInitialType);
  const [material, setMaterial] = useState<BagMaterial>(defaultMaterial);
  const [emptyBagWeight, setEmptyBagWeight] = useState<string>(
    String(getUserPresetWeightLbs(defaultInitialType, defaultMaterial))
  );
  const [maxVolumeLiters, setMaxVolumeLiters] = useState<string>(
    String(getDefaultBagVolumeLiters(defaultInitialType, defaultMaterial))
  );
  const [label, setLabel] = useState(getDefaultNameForBag(familyMembers[0], defaultInitialType));
  const [assignedTo, setAssignedTo] = useState<string>(familyMembers[0] || defaultFallbackTraveler);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const handleSelectMaterial = (mat: BagMaterial) => {
    setMaterial(mat);
    const preset = getUserPresetWeightLbs(bagType, mat);
    setEmptyBagWeight(String(preset));
    setMaxVolumeLiters(String(getDefaultBagVolumeLiters(bagType, mat)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;

    // Check Free Plan limits: max 2 bags total & max 1 of each bag type
    const bagCheck = canAddBag(trip.bags, bagType);
    if (!bagCheck.allowed) {
      onClose();
      openPaywall(bagCheck.reason);
      return;
    }

    const parsedEmpty = parseFloat(emptyBagWeight);
    const finalEmptyLbs = !isNaN(parsedEmpty) && parsedEmpty >= 0
      ? parsedEmpty
      : getUserPresetWeightLbs(bagType, material);

    const parsedVolume = parseFloat(maxVolumeLiters);
    const finalVolumeLiters = !isNaN(parsedVolume) && parsedVolume > 0
      ? Math.round(parsedVolume * 10) / 10
      : getDefaultBagVolumeLiters(bagType, material);

    addBagToTrip(trip.id, bagType, label, assignedTo, material, finalEmptyLbs, finalVolumeLiters);
    onClose();
  };

  const handleSelectType = (type: BagType) => {
    // If on Free plan and they already have this type, prompt paywall
    if (!isPro && trip.bags.some(b => b.type === type)) {
      onClose();
      const typeName = isFr
        ? (type === 'PERSONAL' ? 'un article personnel' : type === 'CARRY_ON' ? 'un bagage de cabine' : 'un bagage enregistré')
        : isZh
        ? (type === 'PERSONAL' ? '1 件个人物品' : type === 'CARRY_ON' ? '1 件登机行李' : '1 件托运行李')
        : (type === 'PERSONAL' ? 'a Personal Item' : type === 'CARRY_ON' ? 'a Carry-On' : 'a Checked Bag');
      openPaywall(
        isFr
          ? `Vous avez déjà ${typeName}. Le forfait Free permet 1 bagage de chaque type (jusqu'à 2 bagages au total). Silver (dès 1,99 $ CA/mois) débloque les bagages illimités. ${trialCtaLabel} — ${trialTermsExact}`
          : isZh
          ? `您已添加了${typeName}。Free 套餐每种类型限带 1 件（总计最多 2 件行李）。Silver（每月 CA$1.99 起）即可解锁不限行李件数。${trialCtaLabel} — ${trialTermsExact}`
          : `You already have ${typeName}. Free plan allows 1 of each bag type (up to 2 bags total). Silver (from CA$1.99/mo) unlocks unlimited bags. ${trialCtaLabel} — ${trialTermsExact}`,
        { defaultShowPlans: true, context: 'bag_limit' }
      );
      return;
    }

    setBagType(type);
    const newPreset = getUserPresetWeightLbs(type, material);
    setEmptyBagWeight(String(newPreset));
    setMaxVolumeLiters(String(getDefaultBagVolumeLiters(type, material)));
    setLabel(getDefaultNameForBag(assignedTo, type));
  };

  const hardPreset = getUserPresetWeightLbs(bagType, 'HARD_SHELL');
  const fabricPreset = getUserPresetWeightLbs(bagType, 'FABRIC');

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200 min-h-screen cursor-pointer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-md my-auto bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-purple-100 dark:border-purple-900/60 overflow-x-hidden flex flex-col relative z-[100000] cursor-default max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-purple-50 dark:border-purple-950/60 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isFr ? 'Ajouter un bagage au voyage' : isZh ? '为行程添加行李' : 'Add Bag to Trip'}
            </h3>
            {!isPro && (
              <span className="text-[10px] text-slate-400">
                {isFr
                  ? `Forfait Free : ${trip.bags.length}/2 bagages au total`
                  : isZh
                  ? `Free 套餐：已配置 ${trip.bags.length}/2 件行李`
                  : `Free Plan: ${trip.bags.length}/2 bags total`}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label={isFr ? 'Fermer' : isZh ? '关闭' : 'Close'}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Plan limit warning banner if already at max (2 bags on Free) */}
          {!isPro && trip.bags.length >= 2 && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <div>
                  <p className="font-bold text-amber-900 dark:text-amber-200">
                    {isFr ? 'Limite de 2 bagages (Free) atteinte' : isZh ? '已达 Free 套餐 2 件行李上限' : '2-Bag Free Limit Reached'}
                  </p>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5 leading-relaxed">
                    {isFr
                      ? `Le forfait Free est limité à 2 bagages au total. ${trialTermsExact}`
                      : isZh
                      ? `Free 套餐总计限 2 件行李。${trialTermsExact}`
                      : `Free plan is limited to 2 bags total. ${trialTermsExact}`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      window.dispatchEvent(
                        new CustomEvent('gateready:open-account-sync', {
                          detail: { mode: 'signup', origin: 'bag_limit_banner' }
                        })
                      );
                    }}
                    className="h-8 px-3 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] cursor-pointer transition-colors"
                  >
                    {trialCtaLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      openPaywall(
                        isFr
                          ? `Le forfait Free permet 2 bagages au total. Silver (dès 1,99 $ CA/mois) débloque les bagages illimités. ${trialCtaLabel} — ${trialTermsExact}`
                          : isZh
                          ? `Free 套餐总计允许 2 件行李。Silver（每月 CA$1.99 起）即可解锁不限行李件数。${trialCtaLabel} — ${trialTermsExact}`
                          : `Free plan allows 2 bags total. Silver (from CA$1.99/mo) unlocks unlimited bags. ${trialCtaLabel} — ${trialTermsExact}`,
                        { defaultShowPlans: true, context: 'bag_limit' }
                      );
                    }}
                    className="h-8 px-3 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-200 font-bold text-[11px] cursor-pointer hover:bg-amber-100/60 transition-colors"
                  >
                    {trialSecondaryCtaLabel}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Assigned Traveler / Child */}
          <div>
            <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider mb-1 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-purple-600" />
              <span>{isFr ? 'Voyageur assigné' : isZh ? '所属旅客' : 'Assigned Traveler'}</span>
            </label>
            <select
              value={assignedTo}
              onChange={(e) => {
                setAssignedTo(e.target.value);
                setLabel(getDefaultNameForBag(e.target.value, bagType));
              }}
              className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-slate-800 text-purple-900 dark:text-purple-200 focus:outline-hidden cursor-pointer"
            >
              {familyMembers.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Bag Type Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider">
                {isFr ? 'Type de bagage' : isZh ? '行李类型' : 'Bag Type'}
              </label>
              {!isPro && (
                <span className="text-[10px] text-slate-400">
                  {isFr ? '1 de chaque type' : isZh ? '每种类型限 1 件' : '1 of each type'}
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { type: 'PERSONAL' as BagType, label: isFr ? 'Article personnel' : isZh ? '个人物品' : 'Personal', icon: Backpack },
                { type: 'CARRY_ON' as BagType, label: isFr ? 'Cabine' : isZh ? '登机行李' : 'Carry-on', icon: Briefcase },
                { type: 'CHECKED' as BagType, label: isFr ? 'Enregistré' : isZh ? '托运行李' : 'Checked', icon: Luggage }
              ].map(({ type, label: typeLabel, icon: Icon }) => {
                const alreadyExistsOnTrip = !isPro && trip.bags.some((b) => b.type === type);
                const isSelected = bagType === type;

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleSelectType(type)}
                    className={`py-3 px-2 rounded-xl text-xs font-semibold flex flex-col items-center gap-1.5 border transition-all cursor-pointer relative ${
                      isSelected
                        ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 text-purple-700 dark:text-purple-300 ring-1 ring-purple-500'
                        : alreadyExistsOnTrip
                        ? 'border-dashed border-amber-300 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20 text-slate-500 hover:border-amber-500'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-purple-50/30 dark:hover:bg-slate-800'
                    }`}
                  >
                    {alreadyExistsOnTrip && (
                      <span className="absolute -top-1.5 -right-1 bg-amber-500 text-white text-[8px] font-black px-1.5 rounded-full flex items-center gap-0.5">
                        <Crown className="w-2 h-2 fill-white" /> Silver+
                      </span>
                    )}
                    <Icon className="w-5 h-5" />
                    <span className="text-[11px] font-bold text-center leading-tight">{typeLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hard Shell vs Fabric Bag Construction */}
          <div className="p-3.5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-purple-950 dark:text-purple-200 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-purple-600" />
                <span>{isFr ? 'Type de coque du bagage' : isZh ? '箱包材质结构' : 'Luggage Shell Construction'}</span>
              </label>
              <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold">
                {isFr ? 'Préréglages inclus' : isZh ? '已内置预设自重' : 'Presets Incorporated'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSelectMaterial('HARD_SHELL')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  material === 'HARD_SHELL'
                    ? 'bg-white dark:bg-slate-800 border-purple-600 text-purple-950 dark:text-white shadow-xs ring-2 ring-purple-500/20'
                    : 'bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:bg-white text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-purple-600" />
                    <span>{isFr ? 'Coque rigide' : isZh ? '硬壳箱' : 'Hard Shell'}</span>
                  </span>
                  {material === 'HARD_SHELL' && (
                    <div className="w-3.5 h-3.5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px]">
                  <span className="text-slate-400">{isFr ? 'Tare prédéfinie :' : isZh ? '预设自重：' : 'Preset Tare:'}</span>
                  <span className="font-extrabold text-purple-600 dark:text-purple-400">
                    {hardPreset} {unitLb}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectMaterial('FABRIC')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  material === 'FABRIC'
                    ? 'bg-white dark:bg-slate-800 border-purple-600 text-purple-950 dark:text-white shadow-xs ring-2 ring-purple-500/20'
                    : 'bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:bg-white text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{isFr ? 'Tissu souple' : isZh ? '软布包' : 'Fabric Bag'}</span>
                  </span>
                  {material === 'FABRIC' && (
                    <div className="w-3.5 h-3.5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px]">
                  <span className="text-slate-400">{isFr ? 'Tare prédéfinie :' : isZh ? '预设自重：' : 'Preset Tare:'}</span>
                  <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                    {fabricPreset} {unitLb}
                  </span>
                </div>
              </button>
            </div>

            {/* Custom Tare Input */}
            <div className="pt-1 flex items-center justify-between gap-2 text-xs">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Scale className="w-3 h-3 text-purple-600" />
                <span>{isFr ? 'Poids à vide estimé (tare) :' : isZh ? '空箱预估自重（皮重）：' : 'Empty Suitcase Tare (est.):'}</span>
              </span>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="30"
                  value={emptyBagWeight}
                  onChange={(e) => setEmptyBagWeight(e.target.value)}
                  className="w-16 h-7 px-2 text-center text-xs font-black rounded-lg border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
                <span className="text-[11px] font-bold text-slate-400">{unitLb}</span>
              </div>
            </div>

            {/* Estimated Usable Volume Capacity (Litres) */}
            <div className="pt-1 space-y-1.5 border-t border-purple-100/80 dark:border-purple-900/50">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Box className="w-3 h-3 text-purple-600" />
                  <span>{isFr ? 'Capacité utile estimée :' : isZh ? '预估可用容积：' : 'Estimated Usable Volume:'}</span>
                </span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="1"
                    min="5"
                    max="250"
                    value={maxVolumeLiters}
                    onChange={(e) => setMaxVolumeLiters(e.target.value)}
                    className="w-16 h-7 px-2 text-center text-xs font-black rounded-lg border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <span className="text-[11px] font-bold text-slate-400">L</span>
                </div>
              </div>
              {bagType === 'CHECKED' && (
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMaxVolumeLiters(String(CHECKED_VOLUME_PRESETS.medium))}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                      Number(maxVolumeLiters) === CHECKED_VOLUME_PRESETS.medium
                        ? 'bg-purple-600 border-purple-600 text-white'
                        : 'bg-white dark:bg-slate-800 border-purple-200 dark:border-purple-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isFr ? '65 L (Moyen)' : isZh ? '65 L（中号）' : '65 L (Medium)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMaxVolumeLiters(String(CHECKED_VOLUME_PRESETS.large))}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                      Number(maxVolumeLiters) === CHECKED_VOLUME_PRESETS.large
                        ? 'bg-purple-600 border-purple-600 text-white'
                        : 'bg-white dark:bg-slate-800 border-purple-200 dark:border-purple-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isFr ? '85 L (Grand)' : isZh ? '85 L（大号）' : '85 L (Large)'}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider mb-1">
              {isFr ? 'Nom / étiquette du bagage *' : isZh ? '行李名称 / 标签 *' : 'Bag Name / Label *'}
            </label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={isFr ? 'ex. Sac à dos d’Emma, Valise principale' : isZh ? '例如：艾玛的双肩包、主托运行李箱' : "e.g. Emma's Backpack, Main Suitcase"}
              className="w-full h-11 px-3.5 text-xs rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-purple-50/30 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 transition-colors"
            />
          </div>

          <div className="pt-2 border-t border-purple-50 dark:border-purple-950/60 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {isFr ? 'Annuler' : isZh ? '取消' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-md shadow-purple-600/20 cursor-pointer"
            >
              {isFr ? 'Ajouter le bagage' : isZh ? '添加行李' : 'Add Bag'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
