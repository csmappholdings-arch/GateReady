import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { usePacking } from '../context/PackingContext';
import { Bag, Trip } from '../types/travel';
import { DefaultSuggestions } from '../data/suggestions';
import { scanItemForLiquids, inferDepartureLiquidRegion } from '../utils/liquidScanner';
import { useLanguage } from '../i18n/LanguageContext';
import { round1, LBS_TO_KG } from '../utils/bagWeightAnalysis';
import { X, Plus, Sparkles, Scale, User, Droplets } from 'lucide-react';

interface AddItemDialogProps {
  isOpen: boolean;
  bag: Bag;
  trip: Trip;
  onClose: () => void;
}

export const AddItemDialog: React.FC<AddItemDialogProps> = ({
  isOpen,
  bag,
  trip,
  onClose
}) => {
  const { addItemToBag, weightUnit, activePackerFilter, personalItems } = usePacking();
  const { lang, isFr, isZh } = useLanguage();

  const defaultTravelerLabel = isFr ? 'Voyageur 1' : isZh ? '旅客 1' : 'Traveler 1';
  const defaultCompartment = isFr ? 'Compartiment principal' : isZh ? '主隔层' : 'Main Compartment';

  const familyMembers = useMemo(() => {
    return trip.familyMembers && trip.familyMembers.length > 0
      ? trip.familyMembers
      : (bag.assignedTo ? [bag.assignedTo] : [defaultTravelerLabel]);
  }, [trip.familyMembers, bag.assignedTo, defaultTravelerLabel]);

  const [itemName, setItemName] = useState('');
  const [location, setLocation] = useState(defaultCompartment);
  const [quantity, setQuantity] = useState(1);
  const [customWeightInput, setCustomWeightInput] = useState('');
  const [customVolumeInput, setCustomVolumeInput] = useState('');
  const [selectedPersonalItemId, setSelectedPersonalItemId] = useState<string | undefined>(undefined);
  const [packedFor, setPackedFor] = useState<string>(() => {
    if (activePackerFilter !== 'ALL' && familyMembers.includes(activePackerFilter)) {
      return activePackerFilter;
    }
    return bag.assignedTo || familyMembers[0] || defaultTravelerLabel;
  });

  // Suggestions for this bag type that are not already present
  const suggestions = useMemo(() => {
    return DefaultSuggestions.getSuggestionsFor(bag.type, lang).filter(
      (sug) => !bag.items.some((item) => item.name.toLowerCase() === sug.toLowerCase())
    );
  }, [bag, lang]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const parsedCustomNum = customWeightInput.trim() !== '' ? Number(customWeightInput) : NaN;
  const customWeightLbs =
    Number.isFinite(parsedCustomNum) && parsedCustomNum >= 0
      ? weightUnit === 'KG'
        ? parsedCustomNum / LBS_TO_KG
        : parsedCustomNum
      : undefined;

  const parsedCustomVolNum = customVolumeInput.trim() !== '' ? Number(customVolumeInput) : NaN;
  const customVolumeLiters =
    Number.isFinite(parsedCustomVolNum) && parsedCustomVolNum >= 0
      ? round1(parsedCustomVolNum)
      : undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    addItemToBag(
      trip.id,
      bag.id,
      itemName,
      location,
      quantity,
      packedFor,
      customWeightLbs,
      selectedPersonalItemId,
      customVolumeLiters
    );
    onClose();
  };

  const estimatedSingleWeight =
    customWeightLbs !== undefined
      ? customWeightLbs
      : DefaultSuggestions.getEstimatedWeightLbs(itemName || 'Item');
  const estimatedTotalWeight = estimatedSingleWeight * quantity;
  const formattedWeight = DefaultSuggestions.formatWeight(estimatedTotalWeight, weightUnit, lang);

  const estimatedSingleVolume =
    customVolumeLiters !== undefined
      ? customVolumeLiters
      : DefaultSuggestions.getEstimatedVolumeLiters(itemName || 'Item');
  const estimatedTotalVolume = round1(estimatedSingleVolume * quantity);
  const formattedVolume = DefaultSuggestions.formatVolumeLiters(estimatedTotalVolume);

  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr || isZh ? 'lb' : 'lbs';
  const liquidRegion = inferDepartureLiquidRegion(trip.originCity);
  const liquidScan = scanItemForLiquids(itemName, bag.type, liquidRegion, lang);

  const quickLocations = isFr
    ? ['Compartiment principal', 'Poche avant à glissière', 'Pochette portable', 'Filet latéral']
    : isZh
    ? ['主隔层', '前侧拉链袋', '电脑隔层', '侧边网兜']
    : ['Main Compartment', 'Front Zipper', 'Laptop Sleeve', 'Side Mesh'];

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200 min-h-screen cursor-pointer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-md my-auto bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-purple-100 dark:border-purple-900/60 overflow-hidden flex flex-col relative z-[100000] cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-purple-50 dark:border-purple-950/60 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isFr ? `Mettre dans : ${bag.label}` : isZh ? `装入：${bag.label}` : `Pack into ${bag.label}`}
            </h3>
            <p className="text-xs text-purple-600 dark:text-purple-400 font-medium">
              {bag.type === 'PERSONAL'
                ? (isFr ? 'Article personnel (sous le siège)' : isZh ? '个人物品（座椅下方）' : 'Personal Item (Under Seat)')
                : bag.type === 'CARRY_ON'
                ? (isFr ? 'Bagage de cabine (coffre supérieur)' : isZh ? '登机行李（上方行李架）' : 'Carry-On (Overhead Bin)')
                : (isFr ? 'Bagage enregistré' : isZh ? '托运行李' : 'Checked Baggage')}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label={isFr ? 'Fermer la fenêtre' : isZh ? '关闭弹窗' : 'Close dialog'}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Who is this item for? (Packer Attribution) */}
          <div className="p-3 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50">
            <label className="block text-xs font-bold text-purple-950 dark:text-purple-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>{isFr ? 'Pour qui (enfant ou adulte) :' : isZh ? '归属旅客（成人或儿童）：' : 'Pack For (Child or Adult):'}</span>
            </label>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {familyMembers.map((member) => (
                <button
                  key={member}
                  type="button"
                  onClick={() => setPackedFor(member)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                    packedFor === member
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-purple-900 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900'
                  }`}
                >
                  {member}
                </button>
              ))}
            </div>
          </div>

          {/* Pick from My items if signed in */}
          {personalItems.length > 0 && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                {isFr ? 'Choisir depuis « Mes articles »' : isZh ? '从“我的物品库”快速选择' : 'Quick Pick from My Items'}
              </label>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {personalItems.map((pi) => {
                  const disp = weightUnit === 'KG' ? round1(pi.weightLbs * LBS_TO_KG) : round1(pi.weightLbs);
                  return (
                    <button
                      key={pi.id}
                      type="button"
                      onClick={() => {
                        setItemName(pi.name);
                        setCustomWeightInput(String(disp));
                        setCustomVolumeInput(typeof pi.volumeLiters === 'number' ? String(round1(pi.volumeLiters)) : '');
                        setSelectedPersonalItemId(pi.id);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] border shrink-0 transition-colors cursor-pointer tabular-nums ${
                        selectedPersonalItemId === pi.id
                          ? 'bg-purple-600 border-purple-600 text-white font-bold'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-purple-50'
                      }`}
                    >
                      {pi.name} ({disp.toFixed(1)} {unitLabel}{typeof pi.volumeLiters === 'number' ? ` · ${round1(pi.volumeLiters).toFixed(1)} L` : ''})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Item Name, Custom Weight & Estimated Volume */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider mb-1">
                {isFr ? "Nom de l'article *" : isZh ? '物品名称 *' : 'Item Name *'}
              </label>
              <input
                type="text"
                required
                autoFocus
                value={itemName}
                onChange={(e) => {
                  setItemName(e.target.value);
                  setSelectedPersonalItemId(undefined);
                }}
                placeholder={isFr ? 'ex. Passeport, Lingettes, Maillot de bain' : isZh ? '例如：护照、婴儿湿巾、泳衣' : 'e.g. Passport, Baby Wipes, Swimsuit'}
                className="w-full h-11 px-3.5 text-xs rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-purple-50/30 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider mb-1">
                {isFr ? `Poids (${unitLabel})` : isZh ? `重量 (${unitLabel})` : `Weight (${unitLabel})`}
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="500"
                value={customWeightInput}
                onChange={(e) => {
                  setCustomWeightInput(e.target.value);
                  setSelectedPersonalItemId(undefined);
                }}
                placeholder={isFr ? 'Auto' : isZh ? '自动' : 'Auto'}
                className="w-full h-11 px-3 text-xs rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-purple-50/30 dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums focus:outline-hidden focus:border-purple-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider mb-1">
                {isFr ? 'Volume (L)' : isZh ? '体积 (L)' : 'Volume (L)'}
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="500"
                value={customVolumeInput}
                onChange={(e) => {
                  setCustomVolumeInput(e.target.value);
                  setSelectedPersonalItemId(undefined);
                }}
                placeholder={isFr ? 'Auto' : isZh ? '自动' : 'Auto'}
                className="w-full h-11 px-3 text-xs rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-purple-50/30 dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums focus:outline-hidden focus:border-purple-500 transition-colors"
              />
            </div>
          </div>

          {/* TSA 3-1-1 Liquid Checker Live Feedback */}
          {liquidScan.isLiquid && (
            <div className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
              liquidScan.status === 'NON_COMPLIANT'
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
                : liquidScan.status === 'CHECKED_PERMITTED'
                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-200'
                : liquidScan.status === 'COMPLIANT'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200'
            }`}>
              <Droplets className="w-4 h-4 shrink-0 mt-0.5 text-current" />
              <div className="flex-1 min-w-0">
                <span className="font-bold block">{liquidScan.badgeLabel}</span>
                {liquidScan.alertMessage && (
                  <p className="text-[11px] mt-0.5 leading-snug">{liquidScan.alertMessage}</p>
                )}
              </div>
            </div>
          )}

          {/* Quick Suggestions Chips */}
          {suggestions.length > 0 && (
            <div>
              <div className="flex items-center gap-1 text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-1.5">
                <Sparkles className="w-3 h-3 text-purple-600" />
                <span>{isFr ? `Suggestions pour ${bag.label}` : isZh ? `推荐装入 ${bag.label}` : `Suggested for ${bag.label}`}</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {suggestions.slice(0, 6).map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => {
                      setItemName(sug);
                      if (sug.includes('Passport') || sug.includes('Documents') || sug.includes('Passeport') || sug.includes('护照') || sug.includes('证件')) {
                        setLocation(isFr ? 'Pochette passeport dissimulée' : isZh ? '隐蔽护照夹层' : 'Hidden Passport Pocket');
                      } else if (sug.includes('Laptop') || sug.includes('Ordinateur portable') || sug.includes('笔记本')) {
                        setLocation(isFr ? 'Pochette matelassée pour portable' : isZh ? '防震笔记本电脑隔层' : 'Padded Laptop Sleeve');
                      } else if (sug.includes('Liquids') || sug.includes('Toiletry') || sug.includes('liquides') || sug.includes('Trousse de toilette') || sug.includes('液体') || sug.includes('洗漱')) {
                        setLocation(isFr ? 'Poche avant à glissière' : isZh ? '前侧拉链袋' : 'Front Zipper Pocket');
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] bg-purple-50 dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-purple-950 text-purple-900 dark:text-purple-200 border border-purple-200/80 dark:border-purple-800 shrink-0 transition-colors cursor-pointer"
                  >
                    + {sug}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Location & Quantity Row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider mb-1">
                {isFr ? 'Poche / Section' : isZh ? '存放位置 / 分区' : 'Pocket / Section'}
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={isFr ? 'ex. Poche avant, Compartiment principal' : isZh ? '例如：前侧拉链袋、主隔层' : 'e.g. Front Pocket, Main Cavity'}
                className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-purple-50/30 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:border-purple-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider mb-1">
                {isFr ? 'Quantité' : isZh ? '数量' : 'Quantity'}
              </label>
              <div className="flex items-center h-10 rounded-xl border border-purple-200/80 dark:border-purple-900/60 bg-purple-50/30 dark:bg-slate-800 px-1">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-purple-900 dark:text-purple-200 hover:bg-purple-100 dark:hover:bg-slate-700 font-bold cursor-pointer"
                >
                  -
                </button>
                <span className="flex-1 text-center text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-purple-900 dark:text-purple-200 hover:bg-purple-100 dark:hover:bg-slate-700 font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Quick Location Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {quickLocations.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setLocation(loc)}
                className={`text-[10px] px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                  location === loc
                    ? 'bg-purple-100 dark:bg-purple-950 border-purple-300 dark:border-purple-700 text-purple-800 dark:text-purple-300 font-semibold'
                    : 'border-purple-100 dark:border-slate-700 text-slate-500 hover:bg-purple-50 dark:hover:bg-slate-800'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>

          {/* Estimated Weight & Volume Preview */}
          <div className="p-3 rounded-xl bg-purple-50/50 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-700 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-500">
              <Scale className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>{isFr ? 'Ajout estimé (poids · volume) :' : isZh ? '预计增加（重量 · 体积）：' : 'Estimated Added (weight · vol):'}</span>
            </div>
            <span className="font-bold text-purple-950 dark:text-white tabular-nums">
              {isFr ? `env. ${formattedWeight} (${formattedVolume})` : isZh ? `约 ${formattedWeight} (${formattedVolume})` : `est. ~${formattedWeight} (${formattedVolume})`}
            </span>
          </div>

          {/* Action Buttons */}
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
              {isFr ? "Ajouter l'article" : isZh ? '添加物品' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
