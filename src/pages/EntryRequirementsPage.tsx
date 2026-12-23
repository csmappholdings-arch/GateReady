import React, { useState, useMemo, useEffect } from 'react';
import {
  Globe2,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Scale,
  Clock,
  Calendar,
  FileCheck,
  Info
} from 'lucide-react';
import { SocialLinks } from '../components/SocialLinks';
import { PublicHeader } from '../components/PublicHeader';
import { applySeoHead } from './PageLayout';
import { useLanguage, LanguageSwitcher } from '../i18n/LanguageContext';
import { getPageMetaForLang } from '../i18n/pagesFr';
import { COUNTRY_NAME_FR, localizeEntryRequirement } from '../i18n/appFr';
import { COUNTRY_NAME_ZH } from '../i18n/appZh';
import {
  ENTRY_REQUIREMENTS_DATABASE,
  getEntryRequirements,
  PassportNationality,
  ResolvedEntryRequirement
} from '../data/entryRequirementsData';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';
import { EntryFormsSection } from '../components/EntryFormsSection';
import { resolveSingleCountry } from '../data/entryFormsData';
import { ResultConversionCallout } from '../components/ResultConversionCallout';

const KNOWN_DROPDOWN_COUNTRIES = new Set([
  ...ENTRY_REQUIREMENTS_DATABASE.map((i) => i.destinationCountry),
  'Cambodia'
]);

function readInitialEntryParams(): { destination: string; arrivalDate: string } {
  if (typeof window === 'undefined') {
    return { destination: 'Japan', arrivalDate: '' };
  }
  const sp = new URLSearchParams(window.location.search);
  const rawDest = (sp.get('destination') || sp.get('country') || '').trim();
  const rawDate = (sp.get('date') || sp.get('arrival') || '').trim();
  let resolvedDest = 'Japan';
  if (rawDest) {
    const match = resolveSingleCountry(rawDest);
    resolvedDest = match.matched ? match.country : rawDest;
  }
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '';
  return { destination: resolvedDest, arrivalDate: validDate };
}

export const EntryRequirementsPage: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const initialParams = useMemo(() => readInitialEntryParams(), []);
  const [nationality, setNationality] = useState<PassportNationality>('CA');
  const [destinationCountry, setDestinationCountry] = useState<string>(initialParams.destination);
  const [arrivalDate, setArrivalDate] = useState<string>(initialParams.arrivalDate);

  // Static entry requirement lookup
  const rawEntryData: ResolvedEntryRequirement = useMemo(() => {
    return getEntryRequirements(destinationCountry, nationality);
  }, [destinationCountry, nationality]);

  const entryData: ResolvedEntryRequirement = useMemo(() => {
    return localizeEntryRequirement(rawEntryData, lang);
  }, [rawEntryData, lang]);

  // Guaranteed matching official source label and URL for the selected passport
  const officialSourceLabel =
    nationality === 'CA'
      ? isZh
        ? 'travel.gc.ca 官方建议'
        : isFr
          ? 'Avis voyage.gc.ca'
          : 'travel.gc.ca Advisory'
      : isZh
        ? 'travel.state.gov 官方建议'
        : isFr
          ? 'Avis travel.state.gov'
          : 'travel.state.gov Advisory';
  const officialSourceUrl = useMemo(() => {
    if (nationality === 'CA') {
      if (entryData.officialSourceUrl && entryData.officialSourceUrl.includes('travel.gc.ca')) {
        return entryData.officialSourceUrl;
      }
      return `https://travel.gc.ca/destinations/${encodeURIComponent(destinationCountry.toLowerCase().trim().replace(/\s+/g, '-'))}`;
    } else {
      if (entryData.officialSourceUrl && entryData.officialSourceUrl.includes('travel.state.gov')) {
        return entryData.officialSourceUrl;
      }
      return 'https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages.html';
    }
  }, [nationality, entryData.officialSourceUrl, destinationCountry]);

  const getVisaBadgeStyle = () => {
    switch (entryData.visaStatusType) {
      case 'VISA_FREE':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'ETA_ESTA_REQUIRED':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200';
      case 'VISA_ON_ARRIVAL':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'VISA_ADVANCE_REQUIRED':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  useEffect(() => {
    const meta = getPageMetaForLang('/entry-requirements', lang);
    if (meta) {
      applySeoHead(meta, lang);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [lang]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicHeader
        activePath="/entry-requirements"
        rightAction={
          <a
            href={lPath('/baggage-fee-calculator/')}
            className="text-xs font-bold text-purple-700 hover:text-purple-900 px-3 py-1.5 rounded-xl border border-purple-200 hover:bg-purple-50 transition-colors"
          >
            {isZh ? '费用计算器' : isFr ? 'Calculateur de frais' : 'Fee Calculator'}
          </a>
        }
      />

      {/* Hero Section */}
      <section className="w-full bg-gradient-to-b from-purple-50 via-white to-slate-50 border-b border-purple-100 py-10 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-black uppercase tracking-wider">
            <Globe2 className="w-3.5 h-3.5 text-purple-600" />
            <span>
              {isZh
                ? '官方政府出入境情报 · 跨境护照签证核验'
                : isFr
                  ? 'Renseignements gouvernementaux officiels · Vérification transfrontalière'
                  : 'Official Government Intelligence · Cross-Border Verification'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            {isZh
              ? '入境要求快速查询 — 护照有效期与签证规定'
              : isFr
                ? 'Vérification rapide des exigences d’entrée – Passeport et visa'
                : 'Entry Requirements Quick-Check – Passport & Visa Rules'}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isZh
              ? '一键核对加拿大及美国护照持有人前往全球目的地的护照有效期（6 个月规定）、免签或电子旅行授权（eTA/ESTA/ETA）要求及官方出行建议。'
              : isFr
                ? 'Consultez les règles de validité du passeport, la règle des 6 mois, les exemptions de visa et les avis gouvernementaux officiels pour les détenteurs de passeports canadiens et américains.'
                : 'Check passport validity rules, 6-month validity requirements, visa waivers, and official government advisories for Canadian and US passport holders.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1 font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {isZh
                  ? '直连政府官方公告（travel.gc.ca 与 travel.state.gov）'
                  : isFr
                    ? 'Sources gouvernementales directes (voyage.gc.ca et travel.state.gov)'
                    : 'Direct Government Advisories (travel.gc.ca & travel.state.gov)'}
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 flex-1">
        {/* ================================================================ */}
        {/* INTERACTIVE ENTRY REQUIREMENTS QUICK-CHECK CARD                   */}
        {/* ================================================================ */}
        <div className="rounded-3xl bg-white border border-purple-200/90 shadow-lg overflow-hidden flex flex-col justify-between" id="quick-check-tool">
          <div>
            {/* Card Top Title Bar */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-purple-50/90 via-white to-purple-50/40 border-b border-purple-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-600/25">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black uppercase tracking-wider text-purple-700">
                        {isZh ? '入境规定快速核验' : isFr ? 'Vérification rapide des exigences d’entrée' : 'Entry Requirements Quick-Check'}
                      </span>
                    </div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mt-0.5">
                      {isZh
                        ? `${entryData.matchedDestinationName} 护照与签证入境规定`
                        : isFr
                          ? `Règles de passeport et de visa pour : ${entryData.matchedDestinationName}`
                          : `Passport & Visa Rules for ${entryData.matchedDestinationName}`}
                    </h2>
                  </div>
                </div>
              </div>
            </div>

            {/* Inputs Panel: Passport Toggle, Destination Country & Optional Arrival Date */}
            <div className="p-4 sm:p-5 space-y-4 border-b border-purple-100/70 bg-purple-50/20">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                {/* Passport Nationality Switcher */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-950 mb-1.5">
                    {isZh ? '所持护照国籍' : isFr ? 'Nationalité du passeport' : 'Passport Nationality'}
                  </label>
                  <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setNationality('CA')}
                      className={`flex-1 h-8 px-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        nationality === 'CA'
                          ? 'bg-purple-600 text-white font-black shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{isZh ? '🇨🇦 加拿大' : '🇨🇦 Canada'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNationality('US')}
                      className={`flex-1 h-8 px-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        nationality === 'US'
                          ? 'bg-purple-600 text-white font-black shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{isZh ? '🇺🇸 美国' : isFr ? '🇺🇸 États-Unis' : '🇺🇸 United States'}</span>
                    </button>
                  </div>
                </div>

                {/* Destination Country Dropdown */}
                <div>
                  <label
                    htmlFor="entry-destination-country-select"
                    className="block text-[11px] font-bold uppercase tracking-wider text-purple-950 dark:text-purple-200 mb-1.5 cursor-pointer select-none"
                  >
                    {isZh ? '目的地国家 / 地区' : isFr ? 'Pays de destination' : 'Destination Country'}
                  </label>
                  <select
                    id="entry-destination-country-select"
                    name="destinationCountry"
                    value={destinationCountry}
                    onChange={(e) => setDestinationCountry(e.target.value)}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium focus:outline-hidden focus:border-purple-500 dark:focus:border-purple-400 cursor-pointer shadow-2xs relative z-10 pointer-events-auto [color-scheme:light] dark:[color-scheme:dark]"
                  >
                    {!KNOWN_DROPDOWN_COUNTRIES.has(destinationCountry) && (
                      <option value={destinationCountry}>{destinationCountry}</option>
                    )}
                    {ENTRY_REQUIREMENTS_DATABASE.map((item) => (
                      <option key={item.countryCode} value={item.destinationCountry}>
                        {isZh
                          ? (COUNTRY_NAME_ZH[item.destinationCountry] || item.destinationCountry)
                          : isFr
                            ? (COUNTRY_NAME_FR[item.destinationCountry] || item.destinationCountry)
                            : item.destinationCountry}
                      </option>
                    ))}
                    <option value="Cambodia">
                      {isZh ? '柬埔寨' : isFr ? 'Cambodge' : 'Cambodia'}
                    </option>
                  </select>
                </div>

                {/* Optional Arrival Date (for live Filing Opens date math) */}
                <div>
                  <label
                    htmlFor="entry-arrival-date-input"
                    className="block text-[11px] font-bold uppercase tracking-wider text-purple-950 dark:text-purple-200 mb-1.5 cursor-pointer select-none"
                  >
                    {isZh ? '抵达日期（选填）' : isFr ? 'Date d’arrivée (optionnel)' : 'Arrival Date (Optional)'}
                  </label>
                  <input
                    id="entry-arrival-date-input"
                    name="arrivalDate"
                    type="date"
                    value={arrivalDate}
                    onChange={(e) => setArrivalDate(e.target.value)}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium focus:outline-hidden focus:border-purple-500 dark:focus:border-purple-400 shadow-2xs [color-scheme:light] dark:[color-scheme:dark]"
                  />
                </div>
              </div>
            </div>

            {/* Results Rows */}
            <div className="divide-y divide-slate-100 text-xs">
              {/* Row 1: Passport Validity */}
              <div className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/60 transition-colors">
                <div className="flex items-center gap-2.5 sm:w-1/3">
                  <Calendar className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="font-black uppercase tracking-wider text-[10px] text-slate-500">
                    {isZh ? '护照有效期要求' : isFr ? 'Validité du passeport' : 'Passport Validity'}
                  </span>
                </div>
                <div className="sm:w-2/3 sm:text-right">
                  <span className="font-bold text-slate-900">
                    {entryData.passportValidityRule}
                  </span>
                </div>
              </div>

              {/* Row 2: Visa Requirement */}
              <div className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/60 transition-colors">
                <div className="flex items-center gap-2.5 sm:w-1/3">
                  <FileCheck className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="font-black uppercase tracking-wider text-[10px] text-slate-500">
                    {isZh ? '签证 / 授权要求' : isFr ? 'Exigence de visa' : 'Visa Requirement'}
                  </span>
                </div>
                <div className="sm:w-2/3 sm:text-right">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${getVisaBadgeStyle()}`}>
                    {entryData.visaBadgeText}
                  </span>
                </div>
              </div>

              {/* Row 3: Max Stay */}
              <div className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/60 transition-colors">
                <div className="flex items-center gap-2.5 sm:w-1/3">
                  <Clock className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="font-black uppercase tracking-wider text-[10px] text-slate-500">
                    {isZh ? '最长停留期限' : isFr ? 'Séjour maximal' : 'Maximum Stay'}
                  </span>
                </div>
                <div className="sm:w-2/3 sm:text-right">
                  <span className="font-bold text-slate-800">
                    {entryData.maxStay}
                  </span>
                </div>
              </div>

              {/* Row 4: Official Source Link */}
              <div className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/60 transition-colors">
                <div className="flex items-center gap-2.5 sm:w-1/3">
                  <Globe2 className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="font-black uppercase tracking-wider text-[10px] text-slate-500">
                    {isZh ? '官方权威来源' : isFr ? 'Source officielle' : 'Official Source'}
                  </span>
                </div>
                <div className="sm:w-2/3 sm:text-right">
                  <a
                    href={officialSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-purple-700 font-bold hover:underline"
                  >
                    <span>{officialSourceLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Official Entry Forms (link-out only, guest-accessible) */}
            <EntryFormsSection
              destinationCountry={destinationCountry}
              arrivalDate={arrivalDate || undefined}
              showFiledToggle={false}
            />

            {/* Traveler Notice if available */}
            {entryData.notes && (
              <div className="p-3.5 sm:px-5 bg-purple-50/50 border-t border-purple-100 text-[11px] text-slate-600 leading-relaxed">
                <strong className="text-purple-900">{isZh ? '旅客提醒：' : isFr ? 'Avis aux voyageurs : ' : 'Traveler Notice: '}</strong>
                {entryData.notes}
              </div>
            )}

            {/* Disclaimer */}
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="leading-snug">{entryData.disclaimer}</span>
            </div>
          </div>

          {/* Bottom Action Footer: Save this in GateReady */}
          <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-900 border-t border-purple-100 dark:border-slate-800 space-y-3">
            <ResultConversionCallout
              hasResult={Boolean(entryData?.matchedDestinationName)}
              hasUserInteracted={true}
              resultPromptEn={`Keep passport validity and arrival form deadlines for ${entryData.matchedDestinationName} inside a GateReady trip.`}
              resultPromptFr={`Conservez les règles de passeport et les échéances de formulaire pour ${entryData.matchedDestinationName} dans un voyage GateReady.`}
              resultPromptZh={`将${entryData.matchedDestinationName}的护照有效期与入境表截止时间保存至 GateReady 行程。`}
              ctaLabelEn="Save this in GateReady"
              ctaLabelFr="Enregistrer dans GateReady"
              ctaLabelZh="保存到 GateReady"
              saveTripHref={lPath(
                `/?action=new_trip&mode=PLANE&destination=${encodeURIComponent(destinationCountry)}${arrivalDate ? `&arrival=${encodeURIComponent(arrivalDate)}` : ''}&signup=1`
              )}
              saveConfig={{
                destination: destinationCountry,
                arrivalDate: arrivalDate || undefined
              }}
              pendingToolPayload={{
                tool: 'entry_requirements',
                mode: 'PLANE',
                destination: destinationCountry,
                arrivalDate: arrivalDate || undefined
              }}
            />
          </div>
        </div>

        {/* Official Government Gateways Card */}
        <section className="p-6 sm:p-8 rounded-3xl bg-white border border-purple-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-purple-600" />
              <span>
                {isZh ? '官方政府出行建议与签证门户' : isFr ? 'Portails et conseils gouvernementaux officiels' : 'Official Government Travel Advisories & Portals'}
              </span>
            </h2>
            <span className="text-[11px] font-bold text-slate-400">
              {isZh ? '官方直连渠道' : isFr ? 'Sources directes' : 'Direct Sources'}
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isZh
              ? '切勿轻信第三方签证中介或商业代理机构的出入境许可说明。出行前请务必查阅目的地或本国政府官方网站：'
              : isFr
                ? 'Ne vous fiez jamais à des agences tierces ou intermédiaires commerciaux pour vérifier votre admissibilité à l’entrée. Consultez toujours le portail gouvernemental officiel de votre destination :'
                : "Never rely on third-party visa agencies or commercial intermediaries for entry clearance. Always check your destination's official national government portal:"}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <a
              href={isFr ? 'https://voyage.gc.ca' : 'https://travel.gc.ca'}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-purple-300 hover:bg-purple-50/40 transition-all flex items-start justify-between group"
            >
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <span>{isZh ? '🇨🇦 加拿大政府' : isFr ? '🇨🇦 Gouvernement du Canada' : '🇨🇦 Government of Canada'}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{isFr ? 'voyage.gc.ca' : 'travel.gc.ca'}</div>
                <p className="text-slate-600 mt-1">
                  {isZh
                    ? '官方旅游安全建议、加拿大 eTA 电子授权资格、加拿大护照有效期及边境口岸排队等待时间。'
                    : isFr
                      ? 'Conseils aux voyageurs officiels, admissibilité à l’AVE, validité du passeport canadien et temps d’attente aux frontières.'
                      : 'Official travel advisories, eTA eligibility, Canadian passport validity, and border wait times.'}
                </p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-purple-600 shrink-0 ml-2" />
            </a>

            <a
              href="https://travel.state.gov"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-purple-300 hover:bg-purple-50/40 transition-all flex items-start justify-between group"
            >
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <span>{isZh ? '🇺🇸 美国国务院' : isFr ? '🇺🇸 Département d’État des États-Unis' : '🇺🇸 U.S. Department of State'}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">travel.state.gov</div>
                <p className="text-slate-600 mt-1">
                  {isZh
                    ? '各国及地区具体入境要求、ESTA 电子许可规定、护照换发指南及智能旅客登记计划（STEP）。'
                    : isFr
                      ? 'Exigences d’entrée par pays, formulaire ESTA, renouvellement de passeport et inscription STEP.'
                      : 'Country-specific entry requirements, ESTA requirements, passport renewals, and smart traveler enrollment (STEP).'}
                </p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-purple-600 shrink-0 ml-2" />
            </a>

            <a
              href="https://www.gov.uk/foreign-travel-advice"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-purple-300 hover:bg-purple-50/40 transition-all flex items-start justify-between group"
            >
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <span>{isZh ? '🇬🇧 英国外交、联邦及发展事务部' : isFr ? '🇬🇧 Ministère des Affaires étrangères du Royaume-Uni' : '🇬🇧 UK Foreign, Commonwealth & Dev Office'}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">gov.uk/foreign-travel-advice</div>
                <p className="text-slate-600 mt-1">
                  {isZh
                    ? '覆盖 226 个目的地的入境旅行提醒、英国 ETA 电子授权规则及护照盖章要求。'
                    : isFr
                      ? 'Avis d’entrée pour 226 destinations, règles de l’ETA britannique et exigences d’estampille.'
                      : '226 destination entry advisories, UK ETA rules, and passport stamp requirements.'}
                </p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-purple-600 shrink-0 ml-2" />
            </a>

            <a
              href={isFr ? 'https://europa.eu/youreurope/citizens/travel/entry-exit/index_fr.htm' : 'https://europa.eu/youreurope/citizens/travel/entry-exit/index_en.htm'}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-purple-300 hover:bg-purple-50/40 transition-all flex items-start justify-between group"
            >
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <span>{isZh ? '🇪🇺 欧盟 Your Europe 官方门户' : isFr ? '🇪🇺 Union européenne – L’Europe est à vous' : '🇪🇺 European Union Your Europe'}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">europa.eu/youreurope</div>
                <p className="text-slate-600 mt-1">
                  {isZh
                    ? '申根区边境入境规则、90/180 天短期停留天数计算器（ETIAS 尚未启用）。'
                    : isFr
                      ? 'Règles frontalières Schengen et calculateur de séjour 90/180 jours (ETIAS n’est pas encore en vigueur).'
                      : 'Schengen border regulations and 90/180-day short-stay calculator (ETIAS is not yet in operation).'}
                </p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-purple-600 shrink-0 ml-2" />
            </a>
          </div>
        </section>

        {/* 1. Passport Validity: The 6-Month Rule */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4" id="six-month-rule">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {isZh ? '护照“6 个月有效期”规定' : isFr ? 'La règle des 6 mois de validité du passeport' : 'The 6-Month Passport Validity Rule'}
              </h2>
              <p className="text-xs text-slate-500">
                {isZh
                  ? '护照尚未过期但剩余有效期不足，仍可能导致在机场被直接拒绝登机。'
                  : isFr
                    ? 'Un passeport encore valide qui expire bientôt peut entraîner un refus automatique à l’embarquement.'
                    : 'A valid passport that expires soon may result in automatic boarding denial.'}
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {isZh ? (
              <>
                许多国家和地区（包括中国、泰国、新加坡、印度尼西亚、越南及部分欧洲国家）均严格执行<strong>护照六个月有效期规定</strong>。这要求您的护照必须在计划<strong>离开目的地国家之日</strong>起至少还有<strong>六个月以上</strong>的有效期。
              </>
            ) : isFr ? (
              <>
                Plusieurs pays (dont la Chine, la Thaïlande, Singapour, l’Indonésie, le Vietnam et divers pays européens) appliquent la <strong>règle de validité de six mois</strong>. Votre passeport doit rester valide au moins <strong>six mois au-delà de la date prévue de votre départ</strong> du pays visité.
              </>
            ) : (
              <>
                Many countries (including China, Thailand, Singapore, Indonesia, Vietnam, and several European nations) enforce the <strong>six-month validity rule</strong>. This mandates that your passport must remain valid for at least <strong>six months beyond your planned date of departure</strong> from the destination country.
              </>
            )}
          </p>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
            <strong className="block font-bold text-amber-900 flex items-center gap-1">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{isZh ? '航司登机口核验责任：' : isFr ? 'Responsabilité du contrôle à l’embarquement :' : 'Airline Gate Check Responsibility:'}</span>
            </strong>
            <p className="leading-relaxed">
              {isZh
                ? '若国际航空公司承运护照有效期不符合要求的旅客，将面临目的地政府数千美元的高额罚款及遣返费用。如果您的护照距离到期不足 6 个月，值机柜台或登机口工作人员在您到达安检前就会拒绝为您办理登机。'
                : isFr
                  ? 'Les transporteurs internationaux s’exposent à des amendes gouvernementales élevées s’ils transportent un passager dont la validité de passeport est insuffisante. Si votre passeport expire d’ici moins de 6 mois, les agents au comptoir peuvent vous refuser l’embarquement.'
                  : 'International airlines are fined thousands of dollars by foreign governments for transporting passengers with inadequate passport validity. If your passport expires within 6 months, airline check-in agents will deny boarding before you even reach the security checkpoint.'}
            </p>
          </div>
        </section>

        {/* 2. Electronic Travel Authorizations: ESTA, eTA, UK ETA & ETIAS */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {isZh
                  ? '电子旅行授权许可（免签入境电子申报）'
                  : isFr
                    ? 'Autorisations de voyage électroniques (exemptions de visa)'
                    : 'Electronic Travel Authorizations (Visa Waivers)'}
              </h2>
              <p className="text-xs text-slate-500">
                {isZh
                  ? '务必在搭乘国际航班前数日在线申请并获得批准。'
                  : isFr
                    ? 'À obtenir en ligne plusieurs jours avant votre départ international.'
                    : 'Must be secured online days before boarding international flights.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <strong className="block text-slate-900 font-bold">{isZh ? '🇺🇸 美国 ESTA：' : isFr ? '🇺🇸 ESTA (États-Unis) :' : '🇺🇸 U.S. ESTA:'}</strong>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '适用于美国免签证计划（VWP）国家公民经航空或海路入境或过境美国。最晚须在航班起飞前 72 小时获得批准。'
                  : isFr
                    ? 'Requis pour les citoyens du Programme d’exemption de visa entrant ou transitant aux États-Unis par voie aérienne ou maritime. Doit être approuvé au moins 72 heures avant le départ.'
                    : 'Required for Visa Waiver Program citizens entering or transiting through the United States by air or sea. Must be approved at least 72 hours before flight departure.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <strong className="block text-slate-900 font-bold">{isZh ? '🇨🇦 加拿大 eTA：' : isFr ? '🇨🇦 AVE (Canada) :' : '🇨🇦 Canada eTA:'}</strong>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '适用于乘飞机入境或在加拿大机场转机的免签外籍旅客（美国公民除外）。电子绑定护照，有效期最长 5 年。'
                  : isFr
                    ? 'Requise pour les ressortissants étrangers dispensés de visa arrivant au Canada par avion ou en transit. Liée électroniquement au passeport jusqu’à 5 ans.'
                    : 'Required for visa-exempt foreign nationals flying to or transiting through a Canadian airport. Electronically linked to your passport for up to 5 years.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <strong className="block text-slate-900 font-bold">{isZh ? '🇬🇧 英国 ETA：' : isFr ? '🇬🇧 ETA (Royaume-Uni) :' : '🇬🇧 UK ETA:'}</strong>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '电子旅行授权（UK ETA），适用于所有前往或过境英国的免签国家访客——包括加拿大及美国护照持有人。'
                  : isFr
                    ? 'Autorisation de voyage électronique (ETA) requise pour les visiteurs dispensés de visa, incluant les voyageurs canadiens et américains, se rendant ou transitant au Royaume-Uni.'
                    : 'Electronic Travel Authorisation (UK ETA) required for visa-exempt visitors—including Canadian and U.S. travellers—visiting or transiting through the United Kingdom.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <strong className="block text-slate-900 font-bold">{isZh ? '🇪🇺 欧洲 ETIAS：' : isFr ? '🇪🇺 ETIAS (Europe) :' : '🇪🇺 Europe ETIAS:'}</strong>
              <p className="text-slate-600 leading-relaxed">
                {isZh
                  ? '欧洲 ETIAS 尚未启用，目前不存在官方申请入口，请勿向任何第三方网站付费申请。'
                  : isFr
                    ? 'L’autorisation européenne ETIAS n’est pas encore en vigueur — aucun formulaire de demande officiel n’existe pour le moment.'
                    : 'ETIAS is not yet in operation — no official application exists, so avoid any third-party site offering to file it.'}
              </p>
            </div>
          </div>
        </section>

        {/* 3. TSA 3-1-1 Liquids Rule & Safety Checkpoint Check */}
        <section className="bg-white rounded-3xl border border-purple-100 shadow-xs p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {isZh ? 'TSA / CATSA 3-1-1 随身液体安检规定' : isFr ? 'Règle 3-1-1 de la TSA / ACSTA sur les liquides en cabine' : 'TSA 3-1-1 Liquids Security Rule'}
              </h2>
              <p className="text-xs text-slate-500">
                {isZh
                  ? '机场安检口对随身洗漱液体的强制容量规范。'
                  : isFr
                    ? 'Normes obligatoires pour vos articles de toilette au contrôle de sûreté.'
                    : 'Mandatory rules for carry-on toiletries at airport security scanners.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200">
              <div className="text-2xl font-black text-purple-700 mb-1">{isZh ? '100 mL / 3.4 oz' : isFr ? '3,4 oz' : '3.4 oz'}</div>
              <strong className="block text-slate-900 font-bold">
                {isZh ? '单瓶最大标注容量：' : isFr ? 'Volume maximal par contenant :' : 'Max Container Volume:'}
              </strong>
              <p className="text-slate-600 mt-1">
                {isZh
                  ? '每个容器标称容量不得超过 100 mL（3.4 fl oz）。哪怕只剩半瓶的大瓶装在安检仍会被扣留。'
                  : isFr
                    ? 'Les contenants doivent mesurer 3,4 oz (100 mL) ou moins. Les grands flacons à moitié vides sont refusés.'
                    : 'Containers must hold 3.4 oz (100 ml) or less. Larger bottles that are half-full are still confiscated.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200">
              <div className="text-2xl font-black text-purple-700 mb-1">{isZh ? '1 L / 1 夸脱' : isFr ? '1 L / 1 pinte' : '1 Quart'}</div>
              <strong className="block text-slate-900 font-bold">
                {isZh ? '透明可密封塑料袋：' : isFr ? 'Sac transparent refermable :' : 'Clear Zip-Top Bag:'}
              </strong>
              <p className="text-slate-600 mt-1">
                {isZh
                  ? '所有小瓶液体须轻松装入 1 个容量不超过 1 升（加拿大 CATSA）或 1 夸脱（美国 TSA）的透明密封袋。'
                  : isFr
                    ? 'Tous vos flacons liquides doivent tenir aisément dans un seul sac transparent refermable de 1 litre (ACSTA) ou 1 pinte (TSA).'
                    : 'All liquid bottles must fit easily into one transparent, quart-sized plastic bag.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200">
              <div className="text-2xl font-black text-purple-700 mb-1">{isZh ? '1 袋' : isFr ? '1 sac' : '1 Bag'}</div>
              <strong className="block text-slate-900 font-bold">
                {isZh ? '每位旅客限量：' : isFr ? 'Par passager :' : 'Per Passenger:'}
              </strong>
              <p className="text-slate-600 mt-1">
                {isZh
                  ? '每位旅客随身行李中仅限携带 1 个标准规格的透明液体袋。'
                  : isFr
                    ? 'Un seul sac refermable de liquides est autorisé par voyageur dans son bagage de cabine.'
                    : 'Only one quart-sized liquids bag is permitted per traveler in cabin carry-on baggage.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-950 space-y-1">
            <strong className="font-bold flex items-center gap-1.5 text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                {isZh
                  ? '航空安全核心规定 — 锂电池与充电宝：'
                  : isFr
                    ? 'Règle critique de sécurité aérienne — Batteries au lithium :'
                    : 'Critical Aviation Safety Rule — Lithium Batteries:'}
              </span>
            </strong>
            <p className="leading-relaxed">
              {isZh ? (
                <>
                  备用锂电池、电子烟及便携式充电宝<strong>严禁放入托运行李</strong>。飞机货舱灭火系统无法扑灭锂电池热失控火灾；此类物品必须全程随身携带进入客舱。
                </>
              ) : isFr ? (
                <>
                  Les batteries au lithium en vrac, cigarettes électroniques et chargeurs portatifs <strong>ne doivent jamais être placés dans un bagage enregistré</strong>. Les systèmes de la soute ne peuvent éteindre un emballement thermique ; ces articles doivent toujours voyager en cabine avec vous.
                </>
              ) : (
                <>
                  Loose lithium-ion batteries, vape pens, and portable power banks <strong>must never be packed inside checked baggage</strong>. Fire suppression systems in the cargo hold cannot extinguish thermal runaway fires; they must always travel with you inside the cabin.
                </>
              )}
            </p>
          </div>
        </section>

        {/* Cross-Link Directory Footer */}
        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
          <a href={lPath('/airlines/')} className="text-purple-700 hover:text-purple-900 underline flex items-center gap-1.5">
            <span>
              {isZh
                ? `← 浏览 ${ACTIVE_AIRLINE_COUNT} 家现役航司指南目录（+${ARCHIVED_AIRLINE_COUNT} 份历史归档）`
                : isFr
                  ? `← Répertoire de ${ACTIVE_AIRLINE_COUNT} compagnies actives (+${ARCHIVED_AIRLINE_COUNT} guide archivé)`
                  : `← Directory of ${ACTIVE_AIRLINE_COUNT} Active Airlines (+${ARCHIVED_AIRLINE_COUNT} Archived Guide)`}
            </span>
          </a>
          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-500">
            <a href={lPath('/baggage-fee-calculator/')} className="hover:text-purple-700">
              {isZh ? '费用计算器' : isFr ? 'Calculateur de frais' : 'Fee Calculator'}
            </a>
            <span>·</span>
            <a href={lPath('/tsa-liquids-checker')} className="hover:text-purple-700">
              {isZh ? '3-1-1 液体检查器' : isFr ? 'Vérificateur liquides 3-1-1' : 'TSA Liquids Checker'}
            </a>
            <span>·</span>
            <a href={lPath('/carry-on-checker')} className="hover:text-purple-700">
              {isZh ? '随身行李检查器' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}
            </a>
            <span>·</span>
            <a href={lPath('/tare-weight')} className="hover:text-purple-700">
              {isZh ? '空箱自重（皮重）指南' : isFr ? 'Guide du poids à vide (tare)' : 'Tare Weight Guide'}
            </a>
          </div>
        </div>
      </main>

      {/* Global Footer */}
      <footer className="w-full bg-slate-900 text-slate-400 py-10 px-4 sm:px-6 lg:px-8 border-t border-slate-800 text-xs mt-12">
        <div className="max-w-[1550px] mx-auto space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="font-black text-lg tracking-tight text-white">Gate<span className="text-purple-400">Ready</span></span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">
                {isZh ? '智能行前打包与行李限额' : isFr ? 'Préparation intelligente et limites de bagages' : 'Smart Trip Packing & Baggage Limits'}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold">
              <a href={lPath('/airlines/')} className="hover:text-purple-300">{isZh ? '航司指南' : isFr ? 'Guides aériens' : 'Airline Guides'}</a>
              <a href={lPath('/baggage-fee-calculator/')} className="hover:text-purple-300">{isZh ? '费用计算器' : isFr ? 'Calculateur de frais' : 'Fee Calculator'}</a>
              <a href={lPath('/tsa-liquids-checker')} className="hover:text-purple-300">{isZh ? 'TSA 液体' : isFr ? 'Liquides TSA' : 'TSA Liquids'}</a>
              <a href={lPath('/carry-on-checker')} className="hover:text-purple-300">{isZh ? '随身行李' : isFr ? 'Vérificateur cabine' : 'Carry-On Checker'}</a>
              <a href={lPath('/packing-list-7-day')} className="hover:text-purple-300">{isZh ? '7 日清单' : isFr ? 'Liste 7 jours' : '7-Day Packing'}</a>
              <a href={lPath('/tare-weight')} className="hover:text-purple-300">{isZh ? '空箱皮重' : isFr ? 'Poids à vide (tare)' : 'Tare Weight'}</a>
              <a href={lPath('/entry-requirements')} className="hover:text-purple-300">{isZh ? '入境要求' : isFr ? 'Règles d’entrée' : 'Entry Rules'}</a>
              <a href={lPath('/pricing')} className="hover:text-purple-300">{isZh ? '价格方案' : isFr ? 'Tarifs' : 'Pricing'}</a>
              <a href={lPath('/faq')} className="hover:text-purple-300">{isZh ? '常见问题' : 'FAQ'}</a>
              <a href={lPath('/about')} className="hover:text-purple-300">{isZh ? '关于我们' : isFr ? 'À propos' : 'About'}</a>
              <a href={lPath('/contact')} className="hover:text-purple-300">{isZh ? '联系支持' : isFr ? 'Soutien' : 'Contact Support'}</a>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              {isZh
                ? '© CSM App Holdings · GateReady (gateready.ca) · 保留所有权利。'
                : isFr
                  ? '© CSM App Holdings · GateReady (gateready.ca) · Tous droits réservés.'
                  : '© CSM App Holdings · GateReady (gateready.ca) · All rights reserved.'}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span>
                {isZh ? '唯一官方联系邮箱：' : isFr ? 'Soutien officiel unique : ' : 'Sole official contact: '}
                <a href="mailto:csmappholdings@gmail.com" className="text-slate-400 hover:text-purple-300 underline">csmappholdings@gmail.com</a>
              </span>
              <LanguageSwitcher variant="footer" />
              <SocialLinks variant="darkFooter" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
