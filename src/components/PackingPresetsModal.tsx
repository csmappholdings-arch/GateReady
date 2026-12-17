import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trip, Bag } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useLanguage } from '../i18n/LanguageContext';
import { getFrequentTravelerTemplates, PackingTemplate } from '../data/packingTemplates';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { TRIAL_CTA_LABEL_ZH, TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';
import { 
  Check, 
  Plus, 
  X, 
  FolderCheck, 
  BookmarkPlus,
  Lock,
  Crown
} from 'lucide-react';

interface PackingPresetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: Trip;
  targetBag: Bag;
}

export const PackingPresetsModal: React.FC<PackingPresetsModalProps> = ({
  isOpen,
  onClose,
  trip,
  targetBag
}) => {
  const { addItemToBag } = usePacking();
  const { isPro, openPaywall } = useSubscription();
  const { lang, isFr, isZh } = useLanguage();

  const trialCta = isFr ? TRIAL_CTA_LABEL_FR : isZh ? TRIAL_CTA_LABEL_ZH : TRIAL_CTA_LABEL;
  const trialTerms = isFr ? TRIAL_TERMS_EXACT_FR : isZh ? TRIAL_TERMS_EXACT_ZH : TRIAL_TERMS_EXACT;

  const builtInTemplates = getFrequentTravelerTemplates(lang);
  const [selectedTemplate, setSelectedTemplate] = useState<PackingTemplate>(builtInTemplates[0]);
  const [appliedSuccess, setAppliedSuccess] = useState(false);

  // Custom User Templates stored in localStorage
  const [customTemplates, setCustomTemplates] = useState<PackingTemplate[]>(() => {
    try {
      const saved = localStorage.getItem('gateready_custom_templates_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [showSaveCustom, setShowSaveCustom] = useState(false);
  const [customName, setCustomName] = useState('');

  useEffect(() => {
    const match = builtInTemplates.find((t) => t.id === selectedTemplate.id);
    if (match) {
      setSelectedTemplate(match);
    }
  }, [lang, builtInTemplates, selectedTemplate.id]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const triggerPresetPaywall = () => {
    openPaywall(
      isFr
        ? `Le chargement en 1 clic des modèles et l’enregistrement de trousses personnalisées sont débloqués sur les forfaits Silver+. ${trialCta} — ${trialTerms}`
        : isZh
          ? `Silver 及以上方案可解锁 1 键套用打包预设及保存自定义装备模板。${trialCta} — ${trialTerms}`
          : `1-click preset loading and custom packing templates are unlocked on Silver+ plans. ${trialCta} — ${trialTerms}`,
      { bypassValueMoment: true, defaultShowPlans: true, context: 'feature_unlock' }
    );
  };

  const handleApplyTemplate = (template: PackingTemplate) => {
    if (!isPro) {
      triggerPresetPaywall();
      return;
    }

    template.items.forEach((item) => {
      addItemToBag(
        trip.id,
        targetBag.id,
        item.name,
        item.location,
        item.quantity,
        targetBag.assignedTo || undefined
      );
    });

    setAppliedSuccess(true);
    setTimeout(() => {
      setAppliedSuccess(false);
      onClose();
    }, 1200);
  };

  const handleSaveCurrentBagAsTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro) {
      triggerPresetPaywall();
      return;
    }
    if (!customName.trim() || targetBag.items.length === 0) return;

    const newTemplate: PackingTemplate = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      description: isFr
        ? `Enregistré depuis « ${targetBag.label} » avec ${targetBag.items.length} ${targetBag.items.length === 1 ? 'article' : 'articles'}.`
        : isZh
          ? `从“${targetBag.label}”保存，共包含 ${targetBag.items.length} 件物品。`
          : `Saved from "${targetBag.label}" with ${targetBag.items.length} ${targetBag.items.length === 1 ? 'item' : 'items'}.`,
      recommendedBagType: targetBag.type,
      idealTripLengthDays: 3,
      badge: isFr ? 'Perso' : isZh ? '自定义' : 'Custom',
      items: targetBag.items.map((i) => ({
        name: i.name,
        category: i.category || (isFr ? 'Général' : isZh ? '常规' : 'General'),
        quantity: i.quantity,
        location: i.location || (isFr ? 'Compartiment principal' : isZh ? '主隔层' : 'Main Compartment'),
        estimatedWeightLbs: i.customWeightLbs || 0.5
      }))
    };

    const next = [newTemplate, ...customTemplates];
    setCustomTemplates(next);
    try {
      localStorage.setItem('gateready_custom_templates_v1', JSON.stringify(next));
    } catch {
      // Ignore
    }
    setSelectedTemplate(newTemplate);
    setShowSaveCustom(false);
    setCustomName('');
  };

  const allTemplates = [...customTemplates, ...builtInTemplates];

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-150 min-h-screen cursor-pointer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="w-full max-w-2xl my-auto bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-purple-100 dark:border-purple-900/60 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150 relative z-[100000] cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
              <FolderCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {isFr ? 'Modèles de bagages pour voyageurs fréquents' : isZh ? '常旅客打包预设模板' : 'Frequent Traveler Packing Presets'}
                </h2>
                {!isPro && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-amber-400 text-purple-950 px-2 py-0.5 rounded-full">
                    <Crown className="w-2.5 h-2.5 fill-purple-950" />
                    <span>{isFr ? 'Chargement Silver+' : isZh ? 'Silver+ 解锁加载' : 'Silver+ to Load'}</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isFr ? (
                  <>Parcourez chaque modèle ou chargez ses articles en 1 clic dans <strong>{targetBag.label}</strong>.</>
                ) : isZh ? (
                  <>浏览各类预设清单，或一键将其预设物品导入 <strong>{targetBag.label}</strong>。</>
                ) : (
                  <>Browse each kit or 1-click load its pre-configured items into <strong>{targetBag.label}</strong>.</>
                )}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label={isFr ? 'Fermer' : isZh ? '关闭' : 'Close'}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Template Selector Pills */}
        <div className="flex items-center gap-2 overflow-x-auto py-3 shrink-0 border-b border-slate-100 dark:border-slate-800">
          {allTemplates.map((template) => {
            const isSelected = selectedTemplate.id === template.id;
            return (
              <button
                key={template.id}
                onClick={() => setSelectedTemplate(template)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                  isSelected
                    ? 'bg-purple-600 border-purple-600 text-white shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-purple-50'
                }`}
              >
                <span>{template.name.split(' (')[0]}</span>
                <span className={`ml-1.5 text-[9px] px-1.5 py-0.2 rounded-md uppercase font-black ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                }`}>
                  {template.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Template Details Card */}
        <div className="my-3 p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/60 shrink-0">
          <div className="flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {selectedTemplate.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {selectedTemplate.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleApplyTemplate(selectedTemplate)}
              disabled={appliedSuccess}
              className={`h-9 px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shrink-0 cursor-pointer ${
                appliedSuccess
                  ? 'bg-emerald-600 text-white'
                  : !isPro
                    ? 'bg-amber-400 hover:bg-amber-500 text-purple-950 shadow-amber-500/20 active:scale-95'
                    : 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/20 active:scale-95'
              }`}
            >
              {appliedSuccess ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>
                    {isFr ? `Ajouté dans ${targetBag.label} !` : isZh ? `已加载至 ${targetBag.label}！` : `Loaded to ${targetBag.label}!`}
                  </span>
                </>
              ) : !isPro ? (
                <>
                  <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>
                    {isFr
                      ? `Ajouter ${selectedTemplate.items.length} articles (Silver+)`
                      : isZh
                        ? `加载 ${selectedTemplate.items.length} 件物品 (Silver+)`
                        : `Load ${selectedTemplate.items.length} Items (Silver+)`}
                  </span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>
                    {isFr
                      ? `Ajouter ${selectedTemplate.items.length} articles`
                      : isZh
                        ? `加载 ${selectedTemplate.items.length} 件物品`
                        : `Load ${selectedTemplate.items.length} Items`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Items Preview List */}
        <div className="flex-1 overflow-y-auto py-1 space-y-1.5 pr-1">
          <p className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider px-1">
            {isFr
              ? `Articles inclus dans ce modèle (${selectedTemplate.items.length})`
              : isZh
                ? `此模板包含的物品 (${selectedTemplate.items.length})`
                : `Items Included in this Template (${selectedTemplate.items.length})`}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {selectedTemplate.items.map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 text-xs flex items-center justify-between gap-2 shadow-2xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {item.name}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {item.category} · {item.location}
                  </p>
                </div>
                <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 shrink-0 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-md">
                  ×{item.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Save Custom Template Option */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0">
          {!showSaveCustom ? (
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs text-slate-400">
                {isFr
                  ? `Enregistrer les ${targetBag.items.length} ${targetBag.items.length === 1 ? 'article actuel' : 'articles actuels'} de ${targetBag.label} comme modèle ?`
                  : isZh
                    ? `是否将 ${targetBag.label} 当前的 ${targetBag.items.length} 件物品保存为模板？`
                    : `Want to save ${targetBag.label}'s ${targetBag.items.length} current ${targetBag.items.length === 1 ? 'item' : 'items'} as a template?`}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!isPro) {
                    triggerPresetPaywall();
                    return;
                  }
                  setShowSaveCustom(true);
                }}
                disabled={isPro && targetBag.items.length === 0}
                className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                {!isPro ? <Lock className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                <span>
                  {isFr
                    ? `Enregistrer comme modèle perso${!isPro ? ' (Silver+)' : ''}`
                    : isZh
                      ? `保存为我的自定义预设${!isPro ? ' (Silver+)' : ''}`
                      : `Save Bag as My Preset${!isPro ? ' (Silver+)' : ''}`}
                </span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveCurrentBagAsTemplate} className="flex items-center gap-2">
              <input
                type="text"
                required
                autoFocus
                placeholder={isFr ? 'Nom du modèle perso (ex. Trousse sport et affaires)' : isZh ? '自定义预设名称（例如：健身与商务套装）' : 'Custom Preset Name (e.g. My Gym & Business Kit)'}
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="flex-1 h-9 px-3 text-xs font-medium rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => setShowSaveCustom(false)}
                className="h-9 px-3 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {isFr ? 'Annuler' : isZh ? '取消' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs cursor-pointer"
              >
                {isFr ? 'Enregistrer' : isZh ? '保存' : 'Save'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
