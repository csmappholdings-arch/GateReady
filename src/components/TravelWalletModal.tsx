import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTravelWallet } from '../context/TravelWalletContext';
import { useAuth } from '../context/AuthContext';
import { LoyaltyCategory } from '../types/travel';
import { 
  CreditCard, 
  Plane, 
  Building, 
  Car, 
  ShieldCheck, 
  Ticket, 
  Plus, 
  Copy, 
  Check, 
  Trash2, 
  X, 
  Sparkles, 
  Cloud, 
  User,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getCloudSyncLabel, getCloudSyncStatusLabel } from '../constants/uiLabels';

export const TravelWalletModal: React.FC = () => {
  const { 
    isWalletModalOpen, 
    closeWalletModal, 
    accounts, 
    addAccount, 
    deleteAccount
  } = useTravelWallet();
  const { user } = useAuth();
  const { lang, isFr, isZh } = useLanguage();

  const [activeFilter, setActiveFilter] = useState<'ALL' | LoyaltyCategory>('ALL');
  const [isAdding, setIsAdding] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);

  // Form State
  const [formCategory, setFormCategory] = useState<LoyaltyCategory>('AIRLINE');
  const [formProgram, setFormProgram] = useState('');
  const [formNumber, setFormNumber] = useState('');
  const [formTierNotes, setFormTierNotes] = useState('');
  const [formTraveler, setFormTraveler] = useState('');
  const [formExpiryDate, setFormExpiryDate] = useState('');

  const resetFormFields = () => {
    setFormCategory('AIRLINE');
    setFormProgram('');
    setFormNumber('');
    setFormTierNotes('');
    setFormTraveler('');
    setFormExpiryDate('');
    setWalletError(null);
  };

  const resetAllModalState = () => {
    resetFormFields();
    setIsAdding(false);
    setActiveFilter('ALL');
    setCopiedId(null);
    setIsSaving(false);
  };

  // Clear all unsaved form values, filters, and UI state whenever signed-in user changes or signs out
  useEffect(() => {
    resetAllModalState();
  }, [user?.uid]);

  // Also clear unsaved form inputs when modal closes
  useEffect(() => {
    if (!isWalletModalOpen) {
      resetFormFields();
      setIsAdding(false);
      setCopiedId(null);
      setIsSaving(false);
    }
  }, [isWalletModalOpen]);

  if (!isWalletModalOpen) return null;
  if (typeof document === 'undefined') return null;

  const handleCloseModal = () => {
    resetAllModalState();
    closeWalletModal();
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProgram.trim() || !formNumber.trim() || isSaving) return;
    setWalletError(null);
    setIsSaving(true);
    try {
      await addAccount({
        category: formCategory,
        programOrProvider: formProgram.trim(),
        accountNumberOrCode: formNumber.trim(),
        ...(formTierNotes.trim() ? { tierOrNotes: formTierNotes.trim() } : {}),
        ...(formExpiryDate.trim() ? { expiryDate: formExpiryDate.trim() } : {}),
        ...(formTraveler.trim() ? { travelerName: formTraveler.trim() } : {})
      });
      resetFormFields();
      setIsAdding(false);
    } catch {
      setWalletError(
        isFr
          ? 'Impossible d’enregistrer cette entrée dans votre portefeuille infonuagique. Veuillez réessayer.'
          : isZh
            ? '无法将此记录保存至云端旅行卡包，请重试。'
            : 'Unable to save this entry to your cloud Travel Wallet. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const getCategoryIcon = (category: LoyaltyCategory) => {
    switch (category) {
      case 'AIRLINE':
        return <Plane className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      case 'HOTEL':
        return <Building className="w-4 h-4 text-amber-500" />;
      case 'CAR_RENTAL':
        return <Car className="w-4 h-4 text-emerald-500" />;
      case 'TSA_KTN':
      case 'PASSPORT':
        return <ShieldCheck className="w-4 h-4 text-blue-500" />;
      case 'CONFIRMATION':
        return <Ticket className="w-4 h-4 text-fuchsia-500" />;
    }
  };

  const getCategoryLabel = (category: LoyaltyCategory) => {
    switch (category) {
      case 'AIRLINE': return isFr ? 'Fidélité aérienne' : isZh ? '航空常旅客' : 'Airline Loyalty';
      case 'HOTEL': return isFr ? 'Hôtel' : isZh ? '酒店会员' : 'Hotel Rewards';
      case 'CAR_RENTAL': return isFr ? 'Location d’auto' : isZh ? '租车会员' : 'Car Rental';
      case 'TSA_KTN': return 'TSA PreCheck / KTN';
      case 'PASSPORT': return isFr ? 'Numéro de passeport' : isZh ? '护照号码' : 'Passport ID';
      case 'CONFIRMATION': return isFr ? 'Référence de réservation (PNR)' : isZh ? '预订参考号 (PNR)' : 'Booking Reference (PNR)';
    }
  };

  const filteredAccounts = activeFilter === 'ALL'
    ? accounts
    : accounts.filter(a => a.category === activeFilter);

  return createPortal(
    <div className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-150 min-h-screen">
      <div className="w-full max-w-2xl my-auto bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-purple-100 dark:border-purple-900/60 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150 relative z-[100000]">
        
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {isFr ? 'Portefeuille de voyage et numéros de fidélité' : isZh ? '旅行卡包与常旅客会员号' : 'Travel Wallet & Loyalty Numbers'}
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center gap-1">
                  {user ? <Cloud className="w-3 h-3 text-emerald-500" /> : <Sparkles className="w-3 h-3 text-amber-500" />}
                  <span>
                    {user
                      ? getCloudSyncLabel(lang)
                      : getCloudSyncStatusLabel('guest', lang)}
                  </span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isFr
                  ? 'Accédez à vos numéros de grand voyageur, TSA PreCheck, hôtels et codes PNR et copiez-les en un toucher.'
                  : isZh
                    ? '集中存放您的常旅客会员号、TSA PreCheck、酒店会员及预订码 (PNR)，轻点即可一键复制。'
                    : 'Store Frequent Flyer IDs, TSA PreCheck, Hotel accounts & PNR codes in one place and copy them in a tap.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCloseModal}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label={isFr ? 'Fermer la fenêtre' : isZh ? '关闭弹窗' : 'Close dialog'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Categories Bar & Quick Add */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 pb-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: isFr ? 'Tous' : isZh ? '全部' : 'All Items' },
              { id: 'AIRLINE', label: isFr ? 'Compagnies' : isZh ? '航空公司' : 'Airlines' },
              { id: 'HOTEL', label: isFr ? 'Hôtels' : isZh ? '酒店' : 'Hotels' },
              { id: 'CAR_RENTAL', label: isFr ? 'Location d’auto' : isZh ? '租车' : 'Car Rental' },
              { id: 'TSA_KTN', label: isFr ? 'Sûreté et passeports' : isZh ? '快速安检与护照' : 'TSA & Passports' },
              { id: 'CONFIRMATION', label: isFr ? 'Codes PNR' : isZh ? '确认码 (PNR)' : 'Confirmation PNRs' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeFilter === tab.id
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-purple-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (isAdding) {
                resetFormFields();
                setIsAdding(false);
              } else {
                setWalletError(null);
                setIsAdding(true);
              }
            }}
            className="h-8.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all shadow-xs cursor-pointer active:scale-95"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>
              {isAdding
                ? (isFr ? 'Annuler' : isZh ? '取消' : 'Cancel')
                : (isFr ? 'Ajouter un numéro' : isZh ? '添加号码' : 'Add Number')}
            </span>
          </button>
        </div>

        {/* Add Entry Drawer */}
        {isAdding && (
          <form
            onSubmit={handleAddSubmit}
            className="my-2 p-4 rounded-2xl bg-purple-50/60 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-3 shrink-0 animate-in fade-in duration-150"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isFr ? 'Catégorie *' : isZh ? '分类 *' : 'Category *'}
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as LoyaltyCategory)}
                  className="w-full h-9 px-2.5 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                >
                  <option value="AIRLINE">{isFr ? 'Programme de fidélité aérienne' : isZh ? '航空常旅客计划' : 'Airline Frequent Flyer'}</option>
                  <option value="HOTEL">{isFr ? 'Programme de fidélité hôtelier' : isZh ? '酒店会员计划' : 'Hotel Rewards Program'}</option>
                  <option value="CAR_RENTAL">{isFr ? 'Programme de location d’auto' : isZh ? '租车会员计划' : 'Rental Car Loyalty Club'}</option>
                  <option value="TSA_KTN">{isFr ? 'TSA PreCheck / KTN / Global Entry / NEXUS' : isZh ? 'TSA PreCheck / KTN / Global Entry' : 'TSA PreCheck / KTN / Global Entry'}</option>
                  <option value="PASSPORT">{isFr ? 'Numéro de passeport' : isZh ? '护照号码' : 'Passport Number'}</option>
                  <option value="CONFIRMATION">{isFr ? 'Référence de réservation / PNR' : isZh ? '预订参考号 / PNR' : 'Booking Reference / PNR'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isFr ? 'Programme ou fournisseur *' : isZh ? '会员计划或机构名称 *' : 'Program or Provider *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isFr ? 'ex. Aéroplan, Marriott Bonvoy, Air Canada' : isZh ? '例如：Aeroplan、Marriott Bonvoy、Air Canada' : 'e.g. Delta SkyMiles, Marriott Bonvoy, United'}
                  value={formProgram}
                  onChange={(e) => setFormProgram(e.target.value)}
                  className="w-full h-9 px-3 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isFr ? 'No de compte, ID membre ou code *' : isZh ? '账号、会员卡号或确认码 *' : 'Account #, Member ID, or Code *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isFr ? 'ex. 2849182390 ou HQ7X8L' : isZh ? '例如：2849182390 或 HQ7X8L' : 'e.g. 2849182390 or HQ7X8L'}
                  value={formNumber}
                  onChange={(e) => setFormNumber(e.target.value)}
                  className="w-full h-9 px-3 text-xs font-mono font-bold rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isFr ? 'Niveau, statut ou notes (optionnel)' : isZh ? '会员等级、状态或备注（选填）' : 'Tier, Status, or Notes (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder={isFr ? 'ex. Aéroplan 50K, Exp. : 2028' : isZh ? '例如：Aeroplan 50K，有效期至 2028' : 'e.g. Platinum Medallion, Exp: 2028'}
                  value={formTierNotes}
                  onChange={(e) => setFormTierNotes(e.target.value)}
                  className="w-full h-9 px-3 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isFr ? 'Date d’expiration (optionnel)' : isZh ? '过期日期（选填）' : 'Expiration Date (Optional)'}
                </label>
                <input
                  type="date"
                  value={formExpiryDate}
                  onChange={(e) => setFormExpiryDate(e.target.value)}
                  className="w-full h-9 px-3 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                />
              </div>
            </div>

            {walletError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{walletError}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <input
                type="text"
                placeholder={isFr ? 'Nom du voyageur (ex. Moi, Maman, Alex)' : isZh ? '旅客姓名（例如：本人、妈妈、Alex）' : 'Traveler Name (e.g. Self, Mom, Alex)'}
                value={formTraveler}
                onChange={(e) => setFormTraveler(e.target.value)}
                className="w-48 h-8 px-2.5 text-xs font-medium rounded-lg border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    resetFormFields();
                    setIsAdding(false);
                  }}
                  className="h-8 px-3 rounded-lg text-xs font-semibold text-slate-500 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  {isFr ? 'Annuler' : isZh ? '取消' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-8 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-bold text-xs shadow-xs cursor-pointer"
                >
                  {isSaving ? (isFr ? 'Enregistrement…' : isZh ? '保存中…' : 'Saving…') : (isFr ? 'Enregistrer' : isZh ? '保存至卡包' : 'Save to Wallet')}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Accounts List */}
        <div className="flex-1 overflow-y-auto py-2 space-y-2.5 pr-1">
          {filteredAccounts.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-3xl border border-dashed border-purple-200 dark:border-purple-800 bg-purple-50/20 dark:bg-slate-800/40">
              <CreditCard className="w-10 h-10 text-purple-300 dark:text-purple-700 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {activeFilter === 'ALL'
                  ? (isFr ? 'Aucun numéro enregistré pour le moment' : isZh ? '暂未保存任何旅行会员号' : 'No travel numbers saved yet')
                  : (isFr ? 'Aucun élément dans cette catégorie' : isZh ? '该分类下暂无记录' : `No ${activeFilter.toLowerCase()} records`)}
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {isFr
                  ? 'Ajoutez vos numéros de grand voyageur, TSA PreCheck / KTN et codes PNR de vol pour les copier facilement lors de l’enregistrement en ligne ou aux bornes.'
                  : isZh
                    ? '添加您的常旅客会员号、TSA PreCheck KTN 和航班确认码 (PNR)，在线值机或使用机场自助终端时轻点即可复制使用。'
                    : 'Add your frequent flyer numbers, TSA PreCheck KTN, and flight confirmation PNRs to easily copy them when checking in online or at airport kiosks.'}
              </p>
              <button
                onClick={() => setIsAdding(true)}
                className="mt-4 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                {isFr ? '+ Ajouter un premier numéro' : isZh ? '+ 添加第一个会员号' : '+ Add First Loyalty Number'}
              </button>
            </div>
          ) : (
            filteredAccounts.map(account => {
              const isCopied = copiedId === account.id;

              return (
                <div
                  key={account.id}
                  className="p-3.5 rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-slate-800/80 shadow-2xs hover:border-purple-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/80 border border-purple-100 dark:border-purple-900/60 flex items-center justify-center shrink-0 mt-0.5">
                      {getCategoryIcon(account.category)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {account.programOrProvider}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.2 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                          {getCategoryLabel(account.category)}
                        </span>
                        {account.travelerName && (
                          <span className="text-[10px] font-medium text-slate-500 flex items-center gap-0.5">
                            <User className="w-3 h-3" /> {account.travelerName}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-1">
                        <code className="text-xs sm:text-sm font-mono font-bold text-purple-950 dark:text-purple-200 tracking-wider bg-purple-50 dark:bg-purple-950/50 px-2 py-0.5 rounded-md border border-purple-100 dark:border-purple-900/40">
                          {account.accountNumberOrCode}
                        </code>
                        {account.tierOrNotes && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
                            · {account.tierOrNotes}
                          </span>
                        )}
                        {account.expiryDate && (
                          <span className="text-[11px] text-purple-700 dark:text-purple-300 font-semibold truncate">
                            · {isFr ? 'Exp. :' : isZh ? '有效期：' : 'Exp:'} {account.expiryDate}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions: Copy & Delete */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() => handleCopy(account.id, account.accountNumberOrCode)}
                      className={`h-8 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        isCopied
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                          : 'bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300'
                      }`}
                      title={isFr ? 'Copier dans le presse-papiers' : isZh ? '复制到剪贴板' : 'Copy to clipboard'}
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isCopied ? (isFr ? 'Copié !' : isZh ? '已复制！' : 'Copied!') : (isFr ? 'Copier' : isZh ? '复制' : 'Copy')}</span>
                    </button>

                    <button
                      type="button"
                      disabled={deletingId === account.id}
                      onClick={() => {
                        if (deletingId === account.id) return;
                        setWalletError(null);
                        setDeletingId(account.id);
                        void deleteAccount(account.id)
                          .catch(() => {
                            setWalletError(
                              isFr
                                ? 'Impossible de supprimer cette entrée du nuage. Veuillez réessayer.'
                                : isZh
                                  ? '无法从云端旅行卡包删除此记录，请重试。'
                                  : 'Unable to delete this entry from your cloud wallet. Please try again.'
                            );
                          })
                          .finally(() => {
                            setDeletingId((prev) => (prev === account.id ? null : prev));
                          });
                      }}
                      className="w-8 h-8 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-50 flex items-center justify-center transition-colors cursor-pointer"
                      title={isFr ? 'Supprimer l’entrée' : isZh ? '删除记录' : 'Delete entry'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>
            {accounts.length}{' '}
            {isFr
              ? (accounts.length === 1 ? 'compte enregistré' : 'comptes enregistrés')
              : isZh
                ? '条已保存记录'
                : (accounts.length === 1 ? 'account saved' : 'accounts saved')}
          </span>
          <span>
            {isFr
              ? 'Astuce : Touchez « Copier » lors de l’enregistrement pour coller votre code en un instant'
              : isZh
                ? '提示：办理在线值机时轻点“复制”，即可直接粘贴填写您的号码'
                : 'Tip: Tap "Copy" during airline check-in to paste right into boarding passes'}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
};
