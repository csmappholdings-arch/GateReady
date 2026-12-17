import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Bag, 
  BagType, 
  BagMaterial, 
  WeightUnit, 
  BAG_MATERIAL_PRESETS, 
  CHECKED_VOLUME_PRESETS,
  getBagEmptyWeightLbs,
  getBagVolumeCapacityLiters,
  getDefaultBagVolumeLiters,
  getUserPresetWeightLbs,
  setUserPresetWeightLbs,
  getUpdatedBagLabelForType
} from '../types/travel';
import { getCarrierCarryOnPolicy, getCombinedCabinWeightPolicy } from '../utils/bagWeightAnalysis';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';
import { 
  Briefcase, 
  Luggage, 
  Package, 
  X, 
  Check, 
  User, 
  Scale, 
  Edit3,
  Shield,
  Layers,
  Info,
  Box
} from 'lucide-react';

interface EditBagDialogProps {
  isOpen: boolean;
  onClose: () => void;
  bag: Bag | null;
  tripId: string;
  familyMembers: string[];
  weightUnit: WeightUnit;
}

export const EditBagDialog: React.FC<EditBagDialogProps> = ({
  isOpen,
  onClose,
  bag,
  tripId,
  familyMembers,
  weightUnit
}) => {
  const { updateBag, trips, sharedTrips } = usePacking();
  const { isPro, canAddBag, openPaywall } = useSubscription();
  const { lang, isFr, isZh } = useLanguage();

  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr || isZh ? 'lb' : 'lbs';
  const unitHeading = weightUnit === 'KG' ? 'KG' : isFr || isZh ? 'LB' : 'LBS';

  const activeTrip = trips.find((t) => t.id === tripId) || sharedTrips.find((t) => t.id === tripId);
  const carrierPolicy = getCarrierCarryOnPolicy(activeTrip?.companyName, activeTrip?.travelType, lang);
  const combinedCabinPolicy = getCombinedCabinWeightPolicy(activeTrip?.companyName, activeTrip?.travelType, lang);

  const [label, setLabel] = useState('');
  const [type, setType] = useState<BagType>('CARRY_ON');
  const [material, setMaterial] = useState<BagMaterial>('HARD_SHELL');
  const [emptyBagWeight, setEmptyBagWeight] = useState<string>('7.0');
  const [saveAsDefaultPreset, setSaveAsDefaultPreset] = useState(false);
  const [assignedTo, setAssignedTo] = useState<string>('');
  const [maxWeight, setMaxWeight] = useState<string>('');
  const [maxVolumeLiters, setMaxVolumeLiters] = useState<string>('35');

  const isNoLimit = Boolean(
    activeTrip?.travelType === 'CAR' ||
    (type === 'CARRY_ON' && carrierPolicy.hasNoWeightLimit) ||
    (activeTrip?.travelType && activeTrip.travelType !== 'PLANE' && type !== 'CHECKED')
  );

  useEffect(() => {
    if (bag) {
      setLabel(bag.label);
      setType(bag.type);
      const bagMat: BagMaterial = bag.material || (bag.type === 'PERSONAL' ? 'FABRIC' : 'HARD_SHELL');
      setMaterial(bagMat);
      
      const emptyLbs = getBagEmptyWeightLbs(bag);
      const displayEmpty = weightUnit === 'KG'
        ? (emptyLbs * 0.45359237).toFixed(1)
        : emptyLbs.toFixed(1);
      setEmptyBagWeight(displayEmpty);

      const isBagNoLimit = Boolean(
        activeTrip?.travelType === 'CAR' ||
        (bag.type === 'CARRY_ON' && carrierPolicy.hasNoWeightLimit) ||
        (activeTrip?.travelType && activeTrip.travelType !== 'PLANE' && bag.type !== 'CHECKED')
      );

      setAssignedTo(bag.assignedTo || '');
      setMaxVolumeLiters(String(getBagVolumeCapacityLiters(bag)));
      if (isBagNoLimit) {
        setMaxWeight('');
      } else if (combinedCabinPolicy && (bag.type === 'CARRY_ON' || bag.type === 'PERSONAL')) {
        setMaxWeight(weightUnit === 'KG' ? String(combinedCabinPolicy.limitKg) : String(combinedCabinPolicy.limitLbs));
      } else if (bag.maxWeightLimitLbs) {
        setMaxWeight(
          weightUnit === 'KG'
            ? String(Math.round(bag.maxWeightLimitLbs * 0.45359237))
            : String(bag.maxWeightLimitLbs)
        );
      } else {
        setMaxWeight(
          bag.type === 'CHECKED'
            ? (weightUnit === 'KG' ? '23' : '50')
            : bag.type === 'PERSONAL'
              ? (weightUnit === 'KG' ? '7' : '15')
              : (weightUnit === 'KG' ? '10' : '22')
        );
      }
    }
  }, [bag, weightUnit, activeTrip?.travelType, carrierPolicy.hasNoWeightLimit, combinedCabinPolicy]);

  if (!isOpen || !bag) return null;
  if (typeof document === 'undefined') return null;

  // When changing material, auto-update the preset empty bag weight & volume preset
  const handleSelectMaterial = (newMat: BagMaterial) => {
    setMaterial(newMat);
    const newLbs = getUserPresetWeightLbs(type, newMat);
    const displayVal = weightUnit === 'KG'
      ? (newLbs * 0.45359237).toFixed(1)
      : newLbs.toFixed(1);
    setEmptyBagWeight(displayVal);
    setMaxVolumeLiters(String(getDefaultBagVolumeLiters(type, newMat)));
  };

  // When changing bag type, adjust material preset default and update max weight limit & volume
  const handleSelectType = (newType: BagType) => {
    if (!isPro && newType !== bag.type) {
      const otherBags = (activeTrip?.bags || []).filter((b) => b.id !== bag.id);
      const bagCheck = canAddBag(otherBags, newType);
      if (!bagCheck.allowed) {
        openPaywall(bagCheck.reason);
        return;
      }
    }

    setType(newType);
    setLabel((prev) => getUpdatedBagLabelForType(prev, newType, lang));
    const newLbs = getUserPresetWeightLbs(newType, material);
    const displayVal = weightUnit === 'KG'
      ? (newLbs * 0.45359237).toFixed(1)
      : newLbs.toFixed(1);
    setEmptyBagWeight(displayVal);
    setMaxVolumeLiters(String(getDefaultBagVolumeLiters(newType, material)));

    // Automatically update the max weight limit to the standard cap for the new bag type
    const isNewTypeNoLimit = Boolean(
      activeTrip?.travelType === 'CAR' ||
      (newType === 'CARRY_ON' && carrierPolicy.hasNoWeightLimit) ||
      (activeTrip?.travelType && activeTrip.travelType !== 'PLANE' && newType !== 'CHECKED')
    );

    if (isNewTypeNoLimit) {
      setMaxWeight('');
    } else if (combinedCabinPolicy && (newType === 'CARRY_ON' || newType === 'PERSONAL')) {
      setMaxWeight(weightUnit === 'KG' ? String(combinedCabinPolicy.limitKg) : String(combinedCabinPolicy.limitLbs));
    } else {
      const defaultWeight = newType === 'CHECKED' 
        ? (weightUnit === 'KG' ? '23' : '50') 
        : newType === 'CARRY_ON'
          ? (weightUnit === 'KG' ? '10' : '22')
          : (weightUnit === 'KG' ? '7' : '15');
      setMaxWeight(defaultWeight);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedLabel = label.trim();
    if (!trimmedLabel) return;

    if (!isPro && type !== bag.type) {
      const currentTrip = trips.find((t) => t.id === tripId) || sharedTrips.find((t) => t.id === tripId);
      const otherBags = (currentTrip?.bags || []).filter((b) => b.id !== bag.id);
      const bagCheck = canAddBag(otherBags, type);
      if (!bagCheck.allowed) {
        openPaywall(bagCheck.reason);
        return;
      }
    }

    const parsedWeight = parseFloat(maxWeight);
    const weightLbs = !isNoLimit && !isNaN(parsedWeight) && parsedWeight > 0
      ? (weightUnit === 'KG' ? parsedWeight / 0.45359237 : parsedWeight)
      : undefined;

    const parsedEmpty = parseFloat(emptyBagWeight);
    const emptyLbs = !isNaN(parsedEmpty) && parsedEmpty >= 0
      ? (weightUnit === 'KG' ? parsedEmpty / 0.45359237 : parsedEmpty)
      : getUserPresetWeightLbs(type, material);

    if (saveAsDefaultPreset) {
      setUserPresetWeightLbs(type, material, emptyLbs);
    }

    const parsedVolume = parseFloat(maxVolumeLiters);
    const finalVolumeLiters = !isNaN(parsedVolume) && parsedVolume > 0
      ? Math.round(parsedVolume * 10) / 10
      : getDefaultBagVolumeLiters(type, material);

    updateBag(tripId, bag.id, {
      label: trimmedLabel,
      type,
      material,
      emptyBagWeightLbs: Number(emptyLbs.toFixed(2)),
      maxVolumeLiters: finalVolumeLiters,
      assignedTo: assignedTo ? assignedTo : undefined,
      maxWeightLimitLbs: weightLbs
    });

    onClose();
  };

  const getBagTypeIcon = (t: BagType) => {
    switch (t) {
      case 'PERSONAL':
        return <Briefcase className="w-5 h-5 text-amber-500" />;
      case 'CARRY_ON':
        return <Luggage className="w-5 h-5 text-purple-600" />;
      case 'CHECKED':
        return <Package className="w-5 h-5 text-indigo-500" />;
    }
  };

  const currentPreset = BAG_MATERIAL_PRESETS[type][material];
  const presetDisplay = weightUnit === 'KG' 
    ? `${(currentPreset.defaultLbs * 0.45359237).toFixed(1)} kg` 
    : `${currentPreset.defaultLbs.toFixed(1)} ${unitLabel}`;

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-150 min-h-screen cursor-pointer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="w-full max-w-md my-auto bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-purple-100 dark:border-purple-900/60 animate-in zoom-in-95 duration-150 relative z-[100000] cursor-default max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {isFr ? 'Modifier le bagage et sa coque' : isZh ? '编辑行李规格与箱壳材质' : 'Edit Baggage Specs & Shell'}
              </h2>
              <p className="text-xs text-slate-400">
                {isFr
                  ? 'Configurer le matériau, la tare à vide et les limites'
                  : isZh
                  ? '配置箱包材质、空箱皮重及限重上限'
                  : 'Configure luggage material, empty tare weight & limits'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isFr ? 'Fermer' : isZh ? '关闭' : 'Close'}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Bag Name / Label */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {isFr ? 'Nom / étiquette du bagage *' : isZh ? '行李名称 / 标签 *' : 'Baggage Name / Label *'}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={isFr ? 'ex. Grande valise de papa, Sac à dos de Maya' : isZh ? '例如：爸爸的主托运箱、玛雅的双肩包' : "e.g. Dad's Main Suitcase, Maya's Backpack"}
              className="w-full h-11 px-3.5 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 shadow-2xs"
            />
          </div>

          {/* Bag Type Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {isFr ? 'Catégorie de bagage' : isZh ? '行李类型' : 'Luggage Classification'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['PERSONAL', 'CARRY_ON', 'CHECKED'] as const).map((t) => {
                const isSelected = type === t;
                const labelText = isFr
                  ? (t === 'PERSONAL' ? 'Article personnel' : t === 'CARRY_ON' ? 'Bagage de cabine' : 'Bagage enregistré')
                  : isZh
                  ? (t === 'PERSONAL' ? '个人物品' : t === 'CARRY_ON' ? '登机行李' : '托运行李')
                  : (t === 'PERSONAL' ? 'Personal Item' : t === 'CARRY_ON' ? 'Carry-On' : 'Checked Bag');
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleSelectType(t)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold flex flex-col items-center gap-1.5 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 text-purple-700 dark:text-purple-300 shadow-xs ring-1 ring-purple-500'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {getBagTypeIcon(t)}
                    <span className="text-[11px] text-center leading-tight">{labelText}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bag Shell / Material Selection: Hard Shell vs Fabric */}
          <div className="p-3.5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-purple-950 dark:text-purple-200 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-purple-600" />
                <span>{isFr ? 'Type de coque du bagage' : isZh ? '箱包材质结构' : 'Luggage Shell Construction'}</span>
              </label>
              <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                {isFr ? 'Poids à vide prédéfini' : isZh ? '预设空箱皮重' : 'Preset Tare Weight'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Hard Shell Button */}
              <button
                type="button"
                onClick={() => handleSelectMaterial('HARD_SHELL')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  material === 'HARD_SHELL'
                    ? 'bg-white dark:bg-slate-800 border-purple-600 text-purple-950 dark:text-white shadow-xs ring-2 ring-purple-500/20'
                    : 'bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:bg-white text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-purple-600" />
                    <span>{isFr ? 'Coque rigide' : isZh ? '硬壳箱' : 'Hard Shell'}</span>
                  </span>
                  {material === 'HARD_SHELL' && (
                    <div className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                  {isFr ? 'Polycarbonate / ABS / Aluminium' : isZh ? '聚碳酸酯 PC / ABS / 铝镁合金' : 'Polycarbonate / ABS / Aluminum'}
                </p>
                <div className="mt-2 pt-1 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-[10px]">
                  <span className="text-slate-400">{isFr ? 'Poids prédéfini :' : isZh ? '预设自重：' : 'Preset Weight:'}</span>
                  <span className="font-bold text-purple-600 dark:text-purple-400">
                    {weightUnit === 'KG'
                      ? `${(BAG_MATERIAL_PRESETS[type].HARD_SHELL.defaultLbs * 0.45359237).toFixed(1)} kg`
                      : `${BAG_MATERIAL_PRESETS[type].HARD_SHELL.defaultLbs.toFixed(1)} ${unitLabel}`}
                  </span>
                </div>
              </button>

              {/* Fabric Bag Button */}
              <button
                type="button"
                onClick={() => handleSelectMaterial('FABRIC')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  material === 'FABRIC'
                    ? 'bg-white dark:bg-slate-800 border-purple-600 text-purple-950 dark:text-white shadow-xs ring-2 ring-purple-500/20'
                    : 'bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:bg-white text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{isFr ? 'Tissu souple' : isZh ? '软布包' : 'Fabric Bag'}</span>
                  </span>
                  {material === 'FABRIC' && (
                    <div className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                  {isFr ? 'Nylon balistique / Souple / Toile' : isZh ? '弹道尼龙 / 软壳箱 / 帆布包' : 'Ballistic Nylon / Softside / Canvas'}
                </p>
                <div className="mt-2 pt-1 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-[10px]">
                  <span className="text-slate-400">{isFr ? 'Poids prédéfini :' : isZh ? '预设自重：' : 'Preset Weight:'}</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {weightUnit === 'KG'
                      ? `${(BAG_MATERIAL_PRESETS[type].FABRIC.defaultLbs * 0.45359237).toFixed(1)} kg`
                      : `${BAG_MATERIAL_PRESETS[type].FABRIC.defaultLbs.toFixed(1)} ${unitLabel}`}
                  </span>
                </div>
              </button>
            </div>

            {/* Empty Bag Tare Weight Customizer */}
            <div className="pt-1">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Scale className="w-3 h-3 text-purple-600" />
                  <span>{isFr ? `Poids à vide (tare) (${unitHeading})` : isZh ? `空箱自重（皮重）(${unitHeading})` : `Empty Bag Weight Tare (${weightUnit})`}</span>
                </label>
                <button
                  type="button"
                  onClick={() => handleSelectMaterial(material)}
                  className="text-[10px] text-purple-600 dark:text-purple-400 hover:underline font-semibold cursor-pointer"
                >
                  {isFr ? `Réinitialiser (${presetDisplay})` : isZh ? `重置为预设 (${presetDisplay})` : `Reset to preset (${presetDisplay})`}
                </button>
              </div>

              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="40"
                  value={emptyBagWeight}
                  onChange={(e) => setEmptyBagWeight(e.target.value)}
                  className="w-full h-9 pl-3 pr-12 text-xs font-bold rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  {unitHeading}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1 leading-tight">
                <Info className="w-3 h-3 text-purple-500 shrink-0" />
                <span>
                  {isFr
                    ? 'Inclus dans le poids total pour éviter les frais de surpoids.'
                    : isZh
                    ? '将自动计入行李总重量，帮助避免现场超重罚款。'
                    : 'Incorporated into total luggage weight to protect against overweight fees.'}
                </span>
              </p>

              <label className="flex items-center gap-2 mt-2 text-[11px] text-purple-900 dark:text-purple-300 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveAsDefaultPreset}
                  onChange={(e) => setSaveAsDefaultPreset(e.target.checked)}
                  className="w-3.5 h-3.5 rounded text-purple-600 focus:ring-purple-500"
                />
                <span>
                  {isFr
                    ? `Enregistrer comme poids par défaut pour ${type === 'PERSONAL' ? 'Article personnel' : type === 'CARRY_ON' ? 'Cabine' : 'Enregistré'} (${material === 'HARD_SHELL' ? 'Coque rigide' : 'Tissu'})`
                    : isZh
                    ? `将此重量保存为我的${type === 'PERSONAL' ? '个人物品' : type === 'CARRY_ON' ? '登机行李' : '托运行李'}（${material === 'HARD_SHELL' ? '硬壳' : '软布'}）默认预设`
                    : `Save this weight as my default preset for ${type === 'PERSONAL' ? 'Personal' : type === 'CARRY_ON' ? 'Carry-on' : 'Checked'} (${material === 'HARD_SHELL' ? 'Hard Shell' : 'Fabric'})`}
                </span>
              </label>
            </div>
          </div>

          {/* Assigned Traveler */}
          {familyMembers.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-purple-600" />
                <span>{isFr ? 'Voyageur assigné' : isZh ? '所属旅客' : 'Assigned Traveler'}</span>
              </label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
              >
                <option value="">{isFr ? 'Bagage partagé / familial' : isZh ? '公共 / 家庭共享行李' : 'Shared / Family Bag'}</option>
                {familyMembers.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Weight Limit */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-purple-600" />
                <span>
                  {isFr
                    ? `Limite de poids du transporteur ${isNoLimit ? '' : `(${unitHeading})`}`
                    : isZh
                    ? `航司 / 承运商限重 ${isNoLimit ? '' : `(${unitHeading})`}`
                    : `Airline / Carrier Weight Limit ${isNoLimit ? '' : `(${weightUnit})`}`}
                </span>
              </label>
              {isNoLimit && (
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                  {isFr ? 'Sans limite de poids' : isZh ? '无重量限制' : 'No Weight Limit'}
                </span>
              )}
            </div>

            {isNoLimit ? (
              <div className="p-3.5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-800/60 text-xs text-purple-950 dark:text-purple-200">
                <p className="font-bold flex items-center gap-1.5 text-purple-900 dark:text-purple-100">
                  <Info className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>
                    {carrierPolicy.label} — {isFr ? 'Aucune limite de poids officielle' : isZh ? '官方无明文限重' : 'No official weight limit'}
                  </span>
                </p>
                <p className="text-[11px] text-purple-800/85 dark:text-purple-300/85 mt-1 leading-relaxed">
                  {carrierPolicy.note || (isFr
                    ? `${activeTrip?.companyName || 'Ce transporteur'} autorise les bagages de cabine sans plafond de poids strict. L'article doit simplement entrer dans le coffre supérieur et pouvoir être soulevé sans aide.`
                    : isZh
                    ? `${activeTrip?.companyName || '该承运商'}对随身登机箱未设严格数字限重。只要符合行李架尺寸且旅客能自行抬放入上方行李舱即可。`
                    : `${activeTrip?.companyName || 'This carrier'} allows carry-ons without a strict weight cap. Items must simply fit in the overhead bin and be light enough to lift into the bin unassisted.`)}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="200"
                    placeholder={isFr
                      ? `Limite standard (ex. ${weightUnit === 'KG' ? '10' : '22'})`
                      : isZh
                      ? `标准限重（例如 ${weightUnit === 'KG' ? '10' : '22'}）`
                      : `Standard limit (e.g. ${weightUnit === 'KG' ? '10' : '22'})`}
                    value={maxWeight}
                    onChange={(e) => setMaxWeight(e.target.value)}
                    disabled={Boolean(combinedCabinPolicy && (type === 'CARRY_ON' || type === 'PERSONAL'))}
                    className="w-full h-10 pl-3.5 pr-12 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden disabled:opacity-75"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    {unitHeading}
                  </span>
                </div>
                {combinedCabinPolicy && (type === 'CARRY_ON' || type === 'PERSONAL') && (
                  <p className="text-[10px] font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-1 leading-tight">
                    <Info className="w-3 h-3 shrink-0" />
                    <span>{combinedCabinPolicy.note}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Usable Volume Capacity (Litres) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Box className="w-3.5 h-3.5 text-purple-600" />
                <span>{isFr ? 'Capacité utile estimée (L)' : isZh ? '预估可用容积 (L)' : 'Estimated Usable Volume Capacity (L)'}</span>
              </label>
              <button
                type="button"
                onClick={() => setMaxVolumeLiters(String(getDefaultBagVolumeLiters(type, material)))}
                className="text-[10px] text-purple-600 dark:text-purple-400 hover:underline font-semibold cursor-pointer"
              >
                {isFr
                  ? `Préréglage (${getDefaultBagVolumeLiters(type, material)} L)`
                  : isZh
                  ? `恢复预设 (${getDefaultBagVolumeLiters(type, material)} L)`
                  : `Preset (${getDefaultBagVolumeLiters(type, material)} L)`}
              </button>
            </div>

            <div className="relative">
              <input
                type="number"
                step="1"
                min="5"
                max="250"
                value={maxVolumeLiters}
                onChange={(e) => setMaxVolumeLiters(e.target.value)}
                className="w-full h-10 pl-3.5 pr-12 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">L</span>
            </div>

            {type === 'CHECKED' && (
              <div className="flex items-center gap-2 mt-1.5">
                <button
                  type="button"
                  onClick={() => setMaxVolumeLiters(String(CHECKED_VOLUME_PRESETS.medium))}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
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
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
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

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {isFr ? 'Annuler' : isZh ? '取消' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-purple-600/30 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{isFr ? 'Enregistrer' : isZh ? '保存修改' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
