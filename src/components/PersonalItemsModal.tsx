import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Trip, PersonalItem } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { round1, LBS_TO_KG } from '../utils/bagWeightAnalysis';
import { X, Plus, Scale, Trash2, Edit2, Search, PackagePlus, Check, Lock } from 'lucide-react';

interface PersonalItemsModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip?: Trip | null;
  defaultBagId?: string | null;
  onOpenSignIn?: () => void;
}

export const PersonalItemsModal: React.FC<PersonalItemsModalProps> = ({
  isOpen,
  onClose,
  trip,
  defaultBagId,
  onOpenSignIn
}) => {
  const {
    personalItems,
    personalItemsLoading,
    savePersonalItem,
    deletePersonalItem,
    addItemToBag,
    weightUnit,
    selectedBagId,
    activePackerFilter
  } = usePacking();
  const { user } = useAuth();
  const { isFr, isZh } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [editingItem, setEditingItem] = useState<PersonalItem | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [weightInput, setWeightInput] = useState('');
  const [volumeInput, setVolumeInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Gear');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);
  const [chosenBagId, setChosenBagId] = useState<string>(
    defaultBagId || selectedBagId || trip?.bags?.[0]?.id || ''
  );

  const unitLabel = weightUnit === 'KG' ? 'kg' : isFr || isZh ? 'lb' : 'lbs';

  const getCategoryLabel = (cat?: string) => {
    if (!cat) return '';
    if (isFr) {
      switch (cat) {
        case 'Gear': return 'Équipement';
        case 'Clothing': return 'Vêtements';
        case 'Electronics': return 'Électronique';
        case 'Toiletries': return 'Toilette';
        case 'Documents': return 'Documents';
        default: return cat;
      }
    }
    if (isZh) {
      switch (cat) {
        case 'Gear': return '装备';
        case 'Clothing': return '衣物';
        case 'Electronics': return '电子设备';
        case 'Toiletries': return '洗漱用品';
        case 'Documents': return '证件文件';
        default: return cat;
      }
    }
    return cat;
  };

  const formatDisplayWeight = (weightLbs: number) => {
    const val = weightUnit === 'KG' ? round1(weightLbs * LBS_TO_KG) : round1(weightLbs);
    return `${val.toFixed(1)} ${unitLabel}`;
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return personalItems;
    return personalItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
    );
  }, [personalItems, searchQuery]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const activeBagId =
    chosenBagId && trip?.bags?.some((b) => b.id === chosenBagId)
      ? chosenBagId
      : defaultBagId || selectedBagId || trip?.bags?.[0]?.id || '';

  const resetForm = () => {
    setEditingItem(null);
    setNameInput('');
    setWeightInput('');
    setVolumeInput('');
    setCategoryInput('Gear');
    setErrorMsg(null);
  };

  const handleStartEdit = (item: PersonalItem) => {
    setEditingItem(item);
    setNameInput(item.name);
    const displayVal = weightUnit === 'KG' ? round1(item.weightLbs * LBS_TO_KG) : round1(item.weightLbs);
    setWeightInput(String(displayVal));
    setVolumeInput(typeof item.volumeLiters === 'number' ? String(round1(item.volumeLiters)) : '');
    setCategoryInput(item.category || 'Gear');
    setErrorMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsedNum = Number(weightInput);
    if (!nameInput.trim()) {
      setErrorMsg(isFr ? 'Entrez un nom d’article.' : isZh ? '请输入物品名称。' : 'Enter an item name.');
      return;
    }
    if (!Number.isFinite(parsedNum) || parsedNum < 0 || parsedNum > 500) {
      setErrorMsg(isFr ? 'Entrez un poids valide (0 à 500).' : isZh ? '请输入有效的重量（0 至 500）。' : 'Enter a valid weight (0 to 500).');
      return;
    }

    let volumeLiters: number | undefined;
    if (volumeInput.trim() !== '') {
      const parsedVol = Number(volumeInput);
      if (!Number.isFinite(parsedVol) || parsedVol < 0 || parsedVol > 500) {
        setErrorMsg(isFr ? 'Entrez un volume valide en litres (0 à 500).' : isZh ? '请输入有效的体积（0 至 500 升）。' : 'Enter a valid volume in litres (0 to 500).');
        return;
      }
      volumeLiters = round1(parsedVol);
    }

    const weightLbs = weightUnit === 'KG' ? parsedNum / LBS_TO_KG : parsedNum;

    setSaving(true);
    try {
      await savePersonalItem({
        id: editingItem?.id,
        name: nameInput.trim(),
        weightLbs,
        volumeLiters,
        category: categoryInput
      });
      resetForm();
    } catch (err: any) {
      setErrorMsg(err?.message || (isFr ? 'Impossible d’enregistrer cet article.' : isZh ? '保存物品失败。' : 'Failed to save item.'));
    } finally {
      setSaving(false);
    }
  };

  const handleAddToTripBag = (item: PersonalItem) => {
    if (!trip || !activeBagId) return;
    const bag = trip.bags.find((b) => b.id === activeBagId);
    const targetPacker =
      activePackerFilter !== 'ALL'
        ? activePackerFilter
        : bag?.assignedTo || trip.familyMembers?.[0] || (isFr ? 'Voyageur 1' : isZh ? '旅行者 1' : 'Traveler 1');

    addItemToBag(
      trip.id,
      activeBagId,
      item.name,
      isFr ? 'Compartiment principal' : isZh ? '主隔层' : 'Main Compartment',
      1,
      targetPacker,
      item.weightLbs,
      item.id,
      item.volumeLiters
    );
    setAddedFeedbackId(item.id);
    setTimeout(() => setAddedFeedbackId(null), 1800);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-sm min-h-screen cursor-pointer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl my-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col relative z-[100000] cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isFr ? 'Mes articles personnels' : isZh ? '我的个人物品库' : 'My Items Library'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isFr
                ? 'Enregistrez vos articles avec leur poids exact par saisie manuelle (sans caméra ni IA) et réutilisez-les dans n’importe quel voyage.'
                : isZh
                  ? '通过手动输入（无需摄像头或 AI 扫描）保存您自行称重的随身装备和衣物重量，并在各次行程中重复使用。'
                  : 'Save your own gear and clothing with measured weights via manual entry (no camera or AI scanning) and reuse them across trips.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isFr ? 'Fermer' : isZh ? '关闭' : 'Close'}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-xs max-h-[80vh] overflow-y-auto">
          {!user ? (
            <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center space-y-3">
              <Lock className="w-6 h-6 text-purple-600 dark:text-purple-400 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {isFr ? 'Connectez-vous pour enregistrer « Mes articles »' : isZh ? '登录以保存至“我的物品库”' : 'Sign in to save to My Items'}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  {isFr
                    ? 'Votre bibliothèque personnelle de poids est liée à votre compte GateReady afin de retrouver vos articles sur tous vos voyages.'
                    : isZh
                      ? '您的个人重量库会同步至您的 GateReady 账户，称重一次即可在任意行程中快速添加。'
                      : 'Your personal weight library syncs to your GateReady account so you can weigh once and add items to any trip.'}
                </p>
              </div>
              {onOpenSignIn && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSignIn();
                  }}
                  className="h-9 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer"
                >
                  {isFr ? 'Se connecter / Créer un compte' : isZh ? '登录 / 创建账户' : 'Sign In / Create Account'}
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Add / Edit Item Form */}
              <form
                onSubmit={handleSave}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {editingItem
                      ? isFr ? `Modifier : ${editingItem.name}` : isZh ? `编辑物品：${editingItem.name}` : `Edit Item: ${editingItem.name}`
                      : isFr ? 'Ajouter un article à « Mes articles »' : isZh ? '添加新的个人物品' : 'Save a New Personal Item'}
                  </span>
                  {editingItem && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {isFr ? 'Annuler la modification' : isZh ? '取消编辑' : 'Cancel edit'}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {isFr ? 'Nom de l’article *' : isZh ? '物品名称 *' : 'Item Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder={isFr ? 'ex. Manteau d’hiver Patagonia, Trépied' : isZh ? '例如：冬季羽绒服、碳纤维三脚架' : 'e.g. Winter Parka, Carbon Tripod'}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {isFr ? `Poids (${unitLabel}) *` : isZh ? `重量 (${unitLabel}) *` : `Weight (${unitLabel}) *`}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="500"
                      required
                      value={weightInput}
                      onChange={(e) => setWeightInput(e.target.value)}
                      placeholder={weightUnit === 'KG' ? '1.2' : '2.6'}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs tabular-nums"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {isFr ? 'Volume (L)' : isZh ? '体积 (L)' : 'Volume (L)'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="500"
                      value={volumeInput}
                      onChange={(e) => setVolumeInput(e.target.value)}
                      placeholder={isFr ? 'est.' : isZh ? '估算' : 'est.'}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs tabular-nums"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {isFr ? 'Catégorie' : isZh ? '分类' : 'Category'}
                    </label>
                    <select
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs cursor-pointer"
                    >
                      <option value="Gear">{isFr ? 'Équipement' : isZh ? '装备' : 'Gear'}</option>
                      <option value="Clothing">{isFr ? 'Vêtements' : isZh ? '衣物' : 'Clothing'}</option>
                      <option value="Electronics">{isFr ? 'Électronique' : isZh ? '电子设备' : 'Electronics'}</option>
                      <option value="Toiletries">{isFr ? 'Toilette' : isZh ? '洗漱用品' : 'Toiletries'}</option>
                      <option value="Documents">{isFr ? 'Documents' : isZh ? '证件文件' : 'Documents'}</option>
                    </select>
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{errorMsg}</p>
                )}

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {saving
                        ? isFr ? 'Enregistrement...' : isZh ? '正在保存...' : 'Saving...'
                        : editingItem
                          ? isFr ? 'Enregistrer le nouveau poids' : isZh ? '保存更新后的重量' : 'Save Updated Weight'
                          : isFr ? 'Enregistrer dans Mes articles' : isZh ? '保存至我的物品库' : 'Save to My Items'}
                    </span>
                  </button>
                </div>
              </form>

              {/* Bag selector (when viewing inside a trip) + Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isFr ? 'Rechercher dans Mes articles...' : isZh ? '搜索我的物品...' : 'Search My items...'}
                    className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs"
                  />
                </div>

                {trip && trip.bags.length > 0 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {isFr ? 'Ajouter dans :' : isZh ? '添加至：' : 'Add into:'}
                    </span>
                    <select
                      value={activeBagId}
                      onChange={(e) => setChosenBagId(e.target.value)}
                      className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs font-semibold cursor-pointer"
                    >
                      {trip.bags.map((bag) => (
                        <option key={bag.id} value={bag.id}>
                          {bag.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Saved Items List */}
              {personalItemsLoading && personalItems.length === 0 ? (
                <div className="py-8 text-center text-slate-500 dark:text-slate-400">
                  {isFr ? 'Chargement de vos articles...' : isZh ? '正在加载已保存的物品...' : 'Loading your saved items...'}
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-1">
                  <Scale className="w-5 h-5 text-slate-400 mx-auto" />
                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                    {personalItems.length === 0
                      ? isFr ? 'Aucun article enregistré pour le moment.' : isZh ? '我的物品库中暂无已保存物品。' : 'No saved items in My Items yet.'
                      : isFr ? 'Aucun article ne correspond à votre recherche.' : isZh ? '没有符合搜索条件的物品。' : 'No items match your search.'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFr
                      ? 'Ajoutez ci-dessus votre équipement pesé pour l’importer en un clic dans vos prochains voyages.'
                      : isZh
                        ? '在上方添加已称重的个人物品，即可在任意行程中一键放入行李。'
                        : 'Add your weighed personal items above to drop them into any trip bag in one click.'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  {filteredItems.map((item) => (
                    <div
                      key={item.id}
                      className="px-4 py-3 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-900 dark:text-white truncate">{item.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatDisplayWeight(item.weightLbs)}
                          {typeof item.volumeLiters === 'number' ? ` · ${round1(item.volumeLiters).toFixed(1)} L ${isZh ? '估算' : 'est.'}` : ''}
                          {item.category ? ` · ${getCategoryLabel(item.category)}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {trip && activeBagId && (
                          <button
                            type="button"
                            onClick={() => handleAddToTripBag(item)}
                            className={`h-8 px-3 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                              addedFeedbackId === item.id
                                ? 'bg-emerald-600 text-white'
                                : 'bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                            }`}
                          >
                            {addedFeedbackId === item.id ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>{isFr ? 'Ajouté' : isZh ? '已添加' : 'Added'}</span>
                              </>
                            ) : (
                              <>
                                <PackagePlus className="w-3.5 h-3.5" />
                                <span>{isFr ? 'Ajouter au bagage' : isZh ? '加入行李' : 'Add to Bag'}</span>
                              </>
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          aria-label={isFr ? `Modifier ${item.name}` : isZh ? `编辑 ${item.name}` : `Edit ${item.name}`}
                          className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-purple-600 flex items-center justify-center cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => deletePersonalItem(item.id)}
                          aria-label={isFr ? `Supprimer ${item.name}` : isZh ? `删除 ${item.name}` : `Delete ${item.name}`}
                          className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
