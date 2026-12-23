import React, { useMemo, useState } from 'react';
import {
  Banknote,
  CreditCard,
  Search,
  ShieldCheck,
  AlertTriangle,
  Wallet,
  Info,
  Globe
} from 'lucide-react';
import {
  ALL_CASH_OR_CARD_COUNTRIES,
  CASH_OR_CARD_REGIONS,
  CASH_OR_CARD_VERIFIED_STAMP,
  CashOrCardRegion,
  CardAcceptanceLevel,
  localizeCashOrCardCountry
} from '../data/cashOrCardData';
import { useLanguage } from '../i18n/LanguageContext';
import { CASH_OR_CARD_ZH } from '../i18n/cashOrCardZh';
import { ResultConversionCallout } from './ResultConversionCallout';

export const CashOrCardTool: React.FC = () => {
  const { lang, pick, lPath } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | CashOrCardRegion>('ALL');
  const [selectedCountryId, setSelectedCountryId] = useState<string>(ALL_CASH_OR_CARD_COUNTRIES[0].id);

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_CASH_OR_CARD_COUNTRIES.filter((c) => {
      const regionMatch = selectedRegion === 'ALL' || c.region === selectedRegion;
      if (!regionMatch) return false;
      if (!q) return true;
      const zh = CASH_OR_CARD_ZH[c.id];
      return (
        c.name.toLowerCase().includes(q) ||
        c.nameFr.toLowerCase().includes(q) ||
        (zh ? zh.nameZh.toLowerCase().includes(q) : false) ||
        c.currencyCode.toLowerCase().includes(q) ||
        c.currencyName.toLowerCase().includes(q) ||
        c.currencyNameFr.toLowerCase().includes(q) ||
        (zh ? zh.currencyNameZh.toLowerCase().includes(q) : false) ||
        c.aliases.some((a) => a.toLowerCase().includes(q)) ||
        (zh ? zh.aliasesZh.some((a) => a.toLowerCase().includes(q)) : false)
      );
    });
  }, [searchQuery, selectedRegion]);

  const activeRaw =
    filteredCountries.find((c) => c.id === selectedCountryId) ||
    filteredCountries[0] ||
    ALL_CASH_OR_CARD_COUNTRIES[0];
  const activeCountry = localizeCashOrCardCountry(activeRaw, lang);

  const getBadgeStyle = (level: CardAcceptanceLevel) => {
    switch (level) {
      case 'CASHLESS_FIRST':
        return 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'CARDS_WIDELY_ACCEPTED':
        return 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800';
      case 'MIXED_CASH_RECOMMENDED':
        return 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'CASH_ESSENTIAL':
        return 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 border border-emerald-500/30 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-300">
            <Banknote className="w-4 h-4 text-emerald-400" />
            <span>
              {pick(
                `${ALL_CASH_OR_CARD_COUNTRIES.length} Countries · Free Open Tool`,
                `${ALL_CASH_OR_CARD_COUNTRIES.length} pays · Outil gratuit sans compte requis`,
                `${ALL_CASH_OR_CARD_COUNTRIES.length} 个国家/地区 · 免费开放工具`
              )}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {pick(
                CASH_OR_CARD_VERIFIED_STAMP.en,
                CASH_OR_CARD_VERIFIED_STAMP.fr,
                CASH_OR_CARD_VERIFIED_STAMP.zh
              )}
            </span>
          </span>
        </div>

        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {pick(
              'Cash-or-Card Travel Payment Guides',
              'Guide Espèces ou Carte par pays',
              '目的地现金与刷卡支付指南'
            )}
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {pick(
              'Check whether your destination runs cashless or requires physical bills, how much cash to carry per day, local tipping norms, and ATM withdrawal guidance.',
              'Vérifiez si votre destination est sans espèces ou nécessite des billets locaux, combien d’argent comptant emporter par jour, les normes de pourboire et les précautions aux guichets (GAB / DCC).',
              '行前速查目的地以无现金为主还是需要准备当地现钞、每日建议随身现金额度、本地小费习惯以及 ATM 取现与货币转换（DCC）注意事项。'
            )}
          </p>
        </div>

        {/* Search & Region Filter */}
        <div className="flex flex-col md:flex-row gap-3 pt-1">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-emerald-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={pick(
                'Search country, city, or currency (e.g. Japan, Tokyo, EUR, Mexico, Morocco)...',
                'Rechercher un pays, une ville ou une devise (ex. : Japon, Tokyo, EUR, Maroc, Mexique)...',
                '搜索国家、城市或货币（如 日本、东京、EUR、墨西哥、摩洛哥）...'
              )}
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/10 border border-white/20 text-xs sm:text-sm text-white placeholder-slate-300 focus:outline-hidden focus:border-emerald-300"
            />
          </div>
        </div>

        {/* Region Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSelectedRegion('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              selectedRegion === 'ALL'
                ? 'bg-emerald-400 text-slate-950'
                : 'bg-white/10 text-slate-200 hover:bg-white/20'
            }`}
          >
            {pick(
              `All (${ALL_CASH_OR_CARD_COUNTRIES.length})`,
              `Tous (${ALL_CASH_OR_CARD_COUNTRIES.length})`,
              `全部 (${ALL_CASH_OR_CARD_COUNTRIES.length})`
            )}
          </button>
          {CASH_OR_CARD_REGIONS.map((reg) => {
            const count = ALL_CASH_OR_CARD_COUNTRIES.filter((c) => c.region === reg.id).length;
            return (
              <button
                key={reg.id}
                type="button"
                onClick={() => setSelectedRegion(reg.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  selectedRegion === reg.id
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {pick(reg.label, reg.labelFr, reg.labelZh)} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Country Picker List + Selected Country Detail Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Country List */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2 max-h-[640px] overflow-y-auto">
          <div className="px-2 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{pick('Select Country', 'Sélectionner un pays', '选择国家 / 地区')}</span>
            <span>{filteredCountries.length}</span>
          </div>

          {filteredCountries.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              {pick('No matching countries found.', 'Aucun pays trouvé pour cette recherche.', '未找到匹配的国家或地区。')}
            </div>
          ) : (
            <div className="space-y-1.5">
              {filteredCountries.map((c) => {
                const loc = localizeCashOrCardCountry(c, lang);
                const isSelected = activeCountry.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCountryId(c.id)}
                    className={`w-full p-3 rounded-2xl text-left border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                        : 'bg-slate-50/70 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 border-slate-200/80 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate">{loc.displayName}</div>
                      <div className={`text-[11px] truncate ${isSelected ? 'text-purple-100' : 'text-slate-500 dark:text-slate-400'}`}>
                        {c.currencyCode} · {loc.displayCurrencyName}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border shrink-0 ${
                        isSelected ? 'bg-white/20 text-white border-white/30' : getBadgeStyle(c.cardAcceptance)
                      }`}
                    >
                      {loc.acceptanceLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Detailed Guide */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                <Globe className="w-3.5 h-3.5 text-purple-600" />
                <span>
                  {activeCountry.currencyCode} — {activeCountry.displayCurrencyName}
                </span>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                {activeCountry.displayName}
              </h3>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1.5">
              <span className={`text-xs font-bold px-3 py-1 rounded-xl border ${getBadgeStyle(activeCountry.cardAcceptance)}`}>
                {activeCountry.acceptanceLabel}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {pick(
                  `Digital readiness: ${activeCountry.digitalScore}/100`,
                  `Score numérique : ${activeCountry.digitalScore}/100`,
                  `无现金普及度评分：${activeCountry.digitalScore}/100`
                )}
              </span>
            </div>
          </div>

          {/* 1. Card Acceptance */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 space-y-1.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <span>{pick('Card & Contactless Acceptance', 'Acceptation des cartes et paiements mobiles', '银行卡与非接移动支付支持度')}</span>
            </h4>
            <p className="text-xs sm:text-sm text-emerald-950 dark:text-emerald-100 leading-relaxed">
              {activeCountry.displayAcceptanceSummary}
            </p>
          </div>

          {/* 2. How much cash is needed */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Banknote className="w-4 h-4 text-purple-600" />
                <span>{pick('How Much Cash You Actually Need', 'Combien d’argent comptant emporter', '实际建议携带现金额度')}</span>
              </h4>
              <span className="text-xs font-extrabold text-purple-700 dark:text-purple-300">
                {activeCountry.recommendedDailyUsd === 0
                  ? pick('$0 / day required', '0 $ / jour requis', '每天约需 US$0')
                  : pick(
                      `~$${activeCountry.recommendedDailyUsd} USD / day`,
                      `~${activeCountry.recommendedDailyUsd} $ US / jour`,
                      `约 US$${activeCountry.recommendedDailyUsd} / 天`
                    )}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeCountry.displayCashNeeded}
            </p>
          </div>

          {/* 3. Tipping & ATM */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1.5">
              <h4 className="text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-amber-500" />
                <span>{pick('Tipping Norms', 'Normes de pourboire', '当地小费规范')}</span>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeCountry.displayTippingNorm}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1.5">
              <h4 className="text-xs font-black uppercase tracking-wider text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-sky-500" />
                <span>{pick('ATM & FX Guidance', 'Conseils aux guichets (GAB)', 'ATM 取现与换汇建议')}</span>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeCountry.displayAtmGuidance}
              </p>
            </div>
          </div>

          {/* 4. Where cash is strictly mandatory */}
          <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              <span>{pick('Where Physical Cash Is Still Required', 'Situations où les espèces sont nécessaires', '仍须使用现金的场景')}</span>
            </h4>
            <ul className="space-y-1 text-xs text-rose-950 dark:text-rose-200 list-disc list-inside">
              {activeCountry.displayCashMandatoryFor.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          {/* Save this in GateReady */}
          <ResultConversionCallout
            hasResult={Boolean(activeCountry)}
            hasUserInteracted={true}
            resultPromptEn={`Keep ${activeCountry.displayName} (${activeCountry.currencyCode}) cash, card, and tipping guidance inside your GateReady trip.`}
            resultPromptFr={`Conservez le guide paiement pour ${activeCountry.displayName} (${activeCountry.currencyCode}) dans votre voyage GateReady.`}
            resultPromptZh={`将${activeCountry.displayName}（${activeCountry.currencyCode}）的现金、刷卡与小费指南保存至 GateReady 行程。`}
            ctaLabelEn="Save this in GateReady"
            ctaLabelFr="Enregistrer dans GateReady"
            ctaLabelZh="保存到 GateReady"
            saveTripHref={lPath(
              `/?action=new_trip&mode=PLANE&destination=${encodeURIComponent(activeRaw.name)}&signup=1`
            )}
            saveConfig={{
              destination: activeRaw.name
            }}
            pendingToolPayload={{
              tool: 'cash_or_card',
              mode: 'PLANE',
              destination: activeRaw.name
            }}
          />

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              {pick(
                CASH_OR_CARD_VERIFIED_STAMP.en,
                CASH_OR_CARD_VERIFIED_STAMP.fr,
                CASH_OR_CARD_VERIFIED_STAMP.zh
              )}
            </span>
            <span>
              {pick(
                'Included free for all travelers — no upgrade required.',
                'Outil inclus gratuitement pour tous les voyageurs.',
                '免费向所有旅客开放使用 — 无需升级订阅。'
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
