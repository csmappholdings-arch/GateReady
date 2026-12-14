import React, { useMemo, useState } from 'react';
import { PageLayout } from './PageLayout';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES
} from '../data/airlineGuidesData';
import { PERSONAL_ITEM_FAQS } from '../data/faqData';
import { PERSONAL_ITEM_FAQS_FR } from '../i18n/faqFr';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AUDITED_DIMENSION_AIRLINE_COUNT,
  NO_AUDITED_DIMENSIONS_EN,
  NO_AUDITED_DIMENSIONS_FR,
  PERSONAL_ITEM_SPECS,
  PERSONAL_ITEM_SPEC_BY_ID,
  UNVERIFIED_DIMENSION_AIRLINE_COUNT,
  checkPersonalBagFit,
  formatPersonalItemDims
} from '../utils/personalItemChecker';
import { getAirlineBaseRegion, getAirlineFareFamilies } from '../data/airlineFareFamilies';
import { ALL_CALCULATOR_REGIONS, BaggageRouteRegion, getRouteRegionLabel } from '../data/routeRegions';
import { localizeFareFamily } from '../i18n/airlinesFr';
import { buildAuditedMoneyCallout } from '../utils/auditedFeeCallout';
import { ResultConversionCallout } from '../components/ResultConversionCallout';
import {
  AlertCircle,
  ArrowRight,
  Backpack,
  CheckCircle2,
  HelpCircle,
  Search,
  XCircle
} from 'lucide-react';

const QUICK_ANSWER_IDS = [
  'flair',
  'westjet',
  'airtransat',
  'suncountry',
  'porter',
  'aircanada'
];

export const PersonalItemCheckerPage: React.FC = () => {
  const { lang, isFr, lPath } = useLanguage();
  const [unit, setUnit] = useState<'IN' | 'CM'>('IN');
  const [lengthInput, setLengthInput] = useState<string>('17');
  const [widthInput, setWidthInput] = useState<string>('13');
  const [heightInput, setHeightInput] = useState<string>('6');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');

  const [selectedAirlineId, setSelectedAirlineId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('airline')?.trim().toLowerCase();
      if (q) {
        const matched = PERSONAL_ITEM_SPECS.find(
          (s) =>
            s.id.toLowerCase() === q ||
            s.slug.toLowerCase() === q ||
            s.name.toLowerCase() === q
        );
        if (matched) return matched.id;
      }
    }
    return 'westjet';
  });

  const [selectedRouteRegion, setSelectedRouteRegion] = useState<BaggageRouteRegion>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlRegion = params.get('region') as BaggageRouteRegion | null;
      if (urlRegion && ALL_CALCULATOR_REGIONS.includes(urlRegion)) {
        return urlRegion;
      }
    }
    return getAirlineBaseRegion('westjet');
  });
  const [regionManuallySelected, setRegionManuallySelected] = useState<boolean>(false);
  const [selectedFareFamilyId, setSelectedFareFamilyId] = useState<string>('');

  const handleSelectAirline = (airlineId: string) => {
    setSelectedAirlineId(airlineId);
    setSelectedFareFamilyId('');
    if (!regionManuallySelected && airlineId) {
      setSelectedRouteRegion(getAirlineBaseRegion(airlineId));
    }
  };

  const selectedSpec = useMemo(() => {
    return selectedAirlineId ? PERSONAL_ITEM_SPEC_BY_ID[selectedAirlineId] : undefined;
  }, [selectedAirlineId]);

  const airlineFareFamilies = useMemo(() => {
    if (!selectedSpec || selectedSpec.isArchived) return [];
    return getAirlineFareFamilies(selectedSpec.id, selectedRouteRegion).map((fam) =>
      localizeFareFamily(fam, selectedSpec.id, lang)
    );
  }, [selectedSpec, selectedRouteRegion, lang]);

  React.useEffect(() => {
    if (airlineFareFamilies.length === 0) {
      if (selectedFareFamilyId !== '') setSelectedFareFamilyId('');
      return;
    }
    if (!selectedFareFamilyId || !airlineFareFamilies.some((f) => f.id === selectedFareFamilyId)) {
      const def = airlineFareFamilies.find((f) => f.isDefault) || airlineFareFamilies[0];
      setSelectedFareFamilyId(def ? def.id : '');
    }
  }, [airlineFareFamilies, selectedFareFamilyId]);

  const activeFareFamily = useMemo(() => {
    if (airlineFareFamilies.length === 0) return undefined;
    return (
      airlineFareFamilies.find((f) => f.id === selectedFareFamilyId) ||
      airlineFareFamilies.find((f) => f.isDefault) ||
      airlineFareFamilies[0]
    );
  }, [airlineFareFamilies, selectedFareFamilyId]);

  const handleUnitToggle = (next: 'IN' | 'CM') => {
    if (next === unit) return;
    const l = parseFloat(lengthInput);
    const w = parseFloat(widthInput);
    const h = parseFloat(heightInput);
    if (next === 'CM') {
      if (Number.isFinite(l)) setLengthInput((l * 2.54).toFixed(1));
      if (Number.isFinite(w)) setWidthInput((w * 2.54).toFixed(1));
      if (Number.isFinite(h)) setHeightInput((h * 2.54).toFixed(1));
    } else {
      if (Number.isFinite(l)) setLengthInput((l / 2.54).toFixed(1));
      if (Number.isFinite(w)) setWidthInput((w / 2.54).toFixed(1));
      if (Number.isFinite(h)) setHeightInput((h / 2.54).toFixed(1));
    }
    setUnit(next);
  };

  const quickAnswerSpecs = useMemo(() => {
    const byId = new Map(PERSONAL_ITEM_SPECS.map((s) => [s.id, s]));
    return QUICK_ANSWER_IDS.map((id) => byId.get(id)).filter((s): s is NonNullable<typeof s> => Boolean(s));
  }, []);

  const parsedL = parseFloat(lengthInput);
  const parsedW = parseFloat(widthInput);
  const parsedH = parseFloat(heightInput);
  const hasValidDimsResult =
    Number.isFinite(parsedL) && parsedL > 0 && Number.isFinite(parsedW) && parsedW > 0 && Number.isFinite(parsedH) && parsedH > 0;

  const selectedFit = useMemo(() => {
    if (!selectedSpec || !hasValidDimsResult) return null;
    return checkPersonalBagFit(selectedSpec, parsedL, parsedW, parsedH, unit);
  }, [selectedSpec, hasValidDimsResult, parsedL, parsedW, parsedH, unit]);

  const moneyCallout = useMemo(() => {
    if (!hasValidDimsResult || !selectedSpec || !selectedFit) return null;
    return buildAuditedMoneyCallout({
      airlineIdOrName: selectedSpec.id,
      fareFamilyId: activeFareFamily?.id,
      routeRegion: selectedRouteRegion,
      context: selectedFit.verdict === 'TOO_BIG' ? 'personal-item-oversize' : 'personal-item-fits',
      lang,
      personalItemHasDims: selectedSpec.hasDimensions
    });
  }, [hasValidDimsResult, selectedSpec, selectedFit, activeFareFamily, selectedRouteRegion, lang]);

  const evaluatedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PERSONAL_ITEM_SPECS.filter((spec) => {
      const matchesRegion = regionFilter === 'ALL' || spec.region === regionFilter;
      const matchesSearch = !q || spec.name.toLowerCase().includes(q) || spec.slug.includes(q);
      return matchesRegion && matchesSearch;
    }).map((spec) => ({
      spec,
      fit: checkPersonalBagFit(spec, parsedL, parsedW, parsedH, unit)
    }));
  }, [searchQuery, regionFilter, parsedL, parsedW, parsedH, unit]);

  const counts = useMemo(() => {
    let fits = 0;
    let over = 0;
    for (const spec of PERSONAL_ITEM_SPECS) {
      const res = checkPersonalBagFit(spec, parsedL, parsedW, parsedH, unit);
      if (res.verdict === 'FITS') fits++;
      else if (res.verdict === 'TOO_BIG') over++;
    }
    return { fits, over };
  }, [parsedL, parsedW, parsedH, unit]);

  const faqs = isFr ? PERSONAL_ITEM_FAQS_FR : PERSONAL_ITEM_FAQS;

  const resultPromptEn =
    selectedSpec && selectedFit?.verdict === 'TOO_BIG'
      ? `Your bag exceeds ${selectedSpec.name}’s underseat sizer by ${selectedFit.overBy} ${unit === 'IN' ? 'in' : 'cm'} — save your bag dimensions and fare rules to a trip checklist.`
      : selectedSpec && selectedFit?.verdict === 'FITS'
        ? `Your bag fits ${selectedSpec.name}’s free underseat box — save it to a trip checklist with bag scales & TSA liquid checks.`
        : `Your bag fits ${counts.fits} of ${AUDITED_DIMENSION_AIRLINE_COUNT} airlines with published underseat boxes — save these limits to a trip checklist.`;

  const resultPromptFr =
    selectedSpec && selectedFit?.verdict === 'TOO_BIG'
      ? `Votre sac dépasse le gabarit sous le siège de ${selectedSpec.name} de ${selectedFit.overBy} ${unit === 'IN' ? 'po' : 'cm'} — enregistrez ce sac dans un voyage avant de réserver.`
      : selectedSpec && selectedFit?.verdict === 'FITS'
        ? `Votre sac respecte le gabarit gratuit sous le siège de ${selectedSpec.name} — enregistrez-le dans une liste de voyage avec balances et règles TSA.`
        : `Votre sac convient à ${counts.fits} compagnies sur ${AUDITED_DIMENSION_AIRLINE_COUNT} avec gabarit publié — enregistrez ces limites dans un voyage.`;

  const saveTripHref = lPath(
    selectedSpec
      ? `/?action=new_trip&mode=PLANE&carrier=${encodeURIComponent(selectedSpec.name)}`
      : '/?action=new_trip&mode=PLANE'
  );

  return (
    <PageLayout pathname="/personal-item-checker/">
      {/* Top Quick-Answer Block */}
      <section className="p-5 sm:p-6 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-4">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
          <Backpack className="w-4 h-4 text-purple-600" />
          <span>
            {isFr
              ? 'Réponse directe — Tailles d’article personnel populaires (sous le siège)'
              : 'Direct Answer — Popular Airline Personal-Item Size Limits (Underseat)'}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          {isFr ? (
            <>
              Sur la plupart des billets canadiens et américains (y compris Basic et UltraBasic), l’article personnel sous le siège reste gratuit, mais chaque transporteur applique son propre gabarit. Nos tables couvrent les <strong>{TOTAL_AIRLINE_POLICY_ENTRIES} fiches aériennes</strong> ({ACTIVE_AIRLINE_COUNT} actives + {ARCHIVED_AIRLINE_COUNT} archivée) : <strong>{AUDITED_DIMENSION_AIRLINE_COUNT} compagnies</strong> publient des dimensions L × l × H vérifiées et <strong>{UNVERIFIED_DIMENSION_AIRLINE_COUNT} compagnies</strong> ne publient pas de boîte dimensionnelle uniforme (nous l’indiquons honnêtement sans jamais inventer de chiffres).
            </>
          ) : (
            <>
              Underseat personal items stay free on nearly every Basic and UltraBasic ticket, but gate sizers vary sharply by airline. This checker covers all <strong>{TOTAL_AIRLINE_POLICY_ENTRIES} airline policy entries</strong> ({ACTIVE_AIRLINE_COUNT} active + {ARCHIVED_AIRLINE_COUNT} archived): <strong>{AUDITED_DIMENSION_AIRLINE_COUNT} airlines</strong> publish audited L × W × H boxes and <strong>{UNVERIFIED_DIMENSION_AIRLINE_COUNT} airlines</strong> omit numeric box dimensions (stated plainly rather than invented).
            </>
          )}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {quickAnswerSpecs.map((spec) => (
            <div
              key={spec.id}
              className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-purple-200/80 dark:border-slate-700 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <a href={lPath(spec.canonicalPath)} className="font-black text-slate-900 dark:text-white hover:text-purple-700 underline">
                  {spec.flag} {spec.name}
                </a>
              </div>
              <div className="font-bold text-purple-700 dark:text-purple-300">
                {formatPersonalItemDims(spec, unit, lang)}{' '}
                <span className="font-normal text-slate-500">
                  ({formatPersonalItemDims(spec, unit === 'IN' ? 'CM' : 'IN', lang)})
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                {isFr ? spec.weightLabelFr : spec.weightLabelEn}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive L x W x H Checker */}
      <section className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
              {isFr
                ? 'Testez les dimensions de votre sac (55 compagnies actives + 1 archivée)'
                : 'Check Your Bag Dimensions (55 Active Airlines + 1 Archived)'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Entrez Longueur × Largeur × Hauteur (roulettes et poignées incluses). La comparaison tient compte de l’orientation.'
                : 'Enter Length × Width × Height (including handles, wheels, and bulging pockets). Rotation-aware fit check.'}
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={() => handleUnitToggle('IN')}
              className={`px-3 py-1 rounded-lg cursor-pointer ${unit === 'IN' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
            >
              {isFr ? 'Pouces (po)' : 'Inches (in)'}
            </button>
            <button
              type="button"
              onClick={() => handleUnitToggle('CM')}
              className={`px-3 py-1 rounded-lg cursor-pointer ${unit === 'CM' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
            >
              {isFr ? 'Centimètres (cm)' : 'Centimeters (cm)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="pi-length" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {isFr ? `Longueur (${unit === 'IN' ? 'po' : 'cm'})` : `Length (${unit === 'IN' ? 'in' : 'cm'})`}
            </label>
            <input
              id="pi-length"
              type="number"
              min="1"
              step="0.5"
              value={lengthInput}
              onChange={(e) => setLengthInput(e.target.value)}
              className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            />
          </div>
          <div>
            <label htmlFor="pi-width" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {isFr ? `Largeur (${unit === 'IN' ? 'po' : 'cm'})` : `Width (${unit === 'IN' ? 'in' : 'cm'})`}
            </label>
            <input
              id="pi-width"
              type="number"
              min="1"
              step="0.5"
              value={widthInput}
              onChange={(e) => setWidthInput(e.target.value)}
              className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            />
          </div>
          <div>
            <label htmlFor="pi-height" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {isFr ? `Hauteur / Épaisseur (${unit === 'IN' ? 'po' : 'cm'})` : `Depth / Height (${unit === 'IN' ? 'in' : 'cm'})`}
            </label>
            <input
              id="pi-height"
              type="number"
              min="1"
              step="0.5"
              value={heightInput}
              onChange={(e) => setHeightInput(e.target.value)}
              className="w-full h-10 px-3 text-xs rounded-xl border border-purple-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            />
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isFr
                ? `Conforme : ${counts.fits} sur ${AUDITED_DIMENSION_AIRLINE_COUNT} avec gabarit publié`
                : `Fits: ${counts.fits} of ${AUDITED_DIMENSION_AIRLINE_COUNT} carriers with published box sizes`}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 font-bold flex items-center gap-2">
            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              {isFr
                ? `Dépasse le gabarit : ${counts.over} compagnies`
                : `Doesn’t fit: ${counts.over} carriers`}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {isFr
                ? `${UNVERIFIED_DIMENSION_AIRLINE_COUNT} sans dimensions L × l × H publiées`
                : `${UNVERIFIED_DIMENSION_AIRLINE_COUNT} airlines without audited box dims`}
            </span>
          </div>
        </div>

        {/* Airline / Fare / Region Selector for Audited Fee Context */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="personal-item-airline-select"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
            >
              {isFr ? 'Compagnie (impact tarifaire)' : 'Airline (for fee impact)'}
            </label>
            <select
              id="personal-item-airline-select"
              value={selectedAirlineId}
              onChange={(e) => handleSelectAirline(e.target.value)}
              className="w-full h-10 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
            >
              <option value="">{isFr ? 'Aucune (aperçu général seulement)' : 'None (general box check only)'}</option>
              {[...PERSONAL_ITEM_SPECS]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.name}
                    {spec.isArchived ? (isFr ? ' — Archivée' : ' — Archived') : !spec.hasDimensions ? (isFr ? ' — Sans boîte publiée' : ' — Unverified box') : ''}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="personal-item-fare-select"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
            >
              {isFr ? 'Famille tarifaire' : 'Fare Tier'}
            </label>
            <select
              id="personal-item-fare-select"
              disabled={airlineFareFamilies.length === 0}
              value={selectedFareFamilyId}
              onChange={(e) => setSelectedFareFamilyId(e.target.value)}
              className="w-full h-10 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold disabled:opacity-50"
            >
              {airlineFareFamilies.length === 0 ? (
                <option value="">{isFr ? 'Non applicable' : 'N/A'}</option>
              ) : (
                airlineFareFamilies.map((fam) => (
                  <option key={fam.id} value={fam.id}>
                    {fam.name}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label
              htmlFor="personal-item-region-select"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1"
            >
              {isFr ? 'Région de l’itinéraire' : 'Route Region'}
            </label>
            <select
              id="personal-item-region-select"
              disabled={!selectedSpec || selectedSpec.isArchived}
              value={selectedRouteRegion}
              onChange={(e) => {
                setSelectedRouteRegion(e.target.value as BaggageRouteRegion);
                setRegionManuallySelected(true);
              }}
              className="w-full h-10 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold disabled:opacity-50"
            >
              {ALL_CALCULATOR_REGIONS.map((reg) => (
                <option key={reg} value={reg}>
                  {getRouteRegionLabel(reg, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ResultConversionCallout
          hasResult={hasValidDimsResult}
          moneyCallout={moneyCallout}
          resultPromptEn={resultPromptEn}
          resultPromptFr={resultPromptFr}
          saveTripHref={saveTripHref}
        />
      </section>

      {/* Search + Region Filter + 56-Airline Table */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            {isFr
              ? 'Tableau complet des dimensions d’article personnel (55 actives · 1 archivée)'
              : 'Complete Personal-Item Size Table (55 Active Airlines + 1 Archived)'}
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={isFr ? 'Filtrer par compagnie...' : 'Filter by airline...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-8 pr-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {(['ALL', 'Canada', 'USA', 'Europe', 'Asia', 'Latin America', 'Africa'] as const).map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegionFilter(reg)}
              className={`px-3 py-1 rounded-xl font-bold cursor-pointer border ${
                regionFilter === reg
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {reg === 'ALL'
                ? isFr
                  ? `Toutes (${TOTAL_AIRLINE_POLICY_ENTRIES})`
                  : `All (${TOTAL_AIRLINE_POLICY_ENTRIES})`
                : reg === 'USA' && isFr
                  ? 'États-Unis'
                  : reg === 'Asia'
                    ? isFr
                      ? 'Asie et Moyen-Orient'
                      : 'Asia & Middle East'
                    : reg === 'Latin America' && isFr
                      ? 'Amérique latine'
                      : reg === 'Africa' && isFr
                        ? 'Afrique'
                        : reg}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">{isFr ? 'Compagnie aérienne' : 'Airline'}</th>
                <th className="py-3 px-4">{isFr ? 'Article personnel max (po / cm)' : 'Max Personal-Item Size'}</th>
                <th className="py-3 px-4">{isFr ? 'Limite de poids' : 'Weight Policy'}</th>
                <th className="py-3 px-4">{isFr ? 'Votre sac' : 'Your Bag Check'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {evaluatedRows.map(({ spec, fit }) => (
                <tr key={spec.id}>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    <a href={lPath(spec.canonicalPath)} className="underline hover:text-purple-600">
                      {spec.flag} {spec.name}
                    </a>
                    {spec.isArchived && (
                      <span className="ml-1.5 inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                        {isFr ? 'Archivée' : 'Archived'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {spec.hasDimensions ? (
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {formatPersonalItemDims(spec, 'IN', lang)}
                        </span>{' '}
                        <span className="text-slate-500">
                          ({formatPersonalItemDims(spec, 'CM', lang)})
                        </span>
                      </div>
                    ) : (
                      <span className="text-amber-800 dark:text-amber-300 text-[11px] font-medium">
                        {isFr ? NO_AUDITED_DIMENSIONS_FR : NO_AUDITED_DIMENSIONS_EN}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-[11px] text-slate-600 dark:text-slate-400">
                    {isFr ? spec.weightLabelFr : spec.weightLabelEn}
                  </td>
                  <td className="py-3 px-4 font-bold whitespace-nowrap">
                    {fit.verdict === 'FITS' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px]">
                        <CheckCircle2 className="w-3 h-3" />
                        {isFr ? 'Conforme' : 'Fits'}
                      </span>
                    )}
                    {fit.verdict === 'TOO_BIG' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 text-[11px]">
                        <XCircle className="w-3 h-3" />
                        {isFr
                          ? `Trop grand (+${fit.overBy} ${unit === 'IN' ? 'po' : 'cm'})`
                          : `Doesn't fit (+${fit.overBy} ${unit === 'IN' ? 'in' : 'cm'})`}
                      </span>
                    )}
                    {(fit.verdict === 'UNVERIFIED' || fit.verdict === 'INVALID') && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px]">
                        <AlertCircle className="w-3 h-3" />
                        {isFr ? 'À vérifier' : 'Verify policy'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            {isFr ? 'FAQ — Dimensions et limites des articles personnels' : 'Personal-Item Size & Gate Sizer FAQs'}
          </h2>
        </div>

        <div className="space-y-3 text-xs">
          {faqs.map((faq) => (
            <div key={faq.question} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
              <h3 className="font-bold text-slate-900 dark:text-white">{faq.question}</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cross Links */}
      <section className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3 text-xs font-bold text-purple-600 dark:text-purple-400">
          <a href={lPath('/carry-on-checker/')} className="hover:underline">
            {isFr ? 'Vérificateur de gabarit cabine →' : 'Carry-On Size Checker →'}
          </a>
          <a href={lPath('/baggage-fee-calculator/')} className="hover:underline">
            {isFr ? 'Calculateur de frais de bagages →' : 'Baggage Fee Calculator →'}
          </a>
          <a href={lPath('/airlines/flair-airlines-baggage/')} className="hover:underline">
            {isFr ? 'Guide Flair Airlines →' : 'Flair Airlines Guide →'}
          </a>
          <a href={lPath('/airlines/westjet-baggage/')} className="hover:underline">
            {isFr ? 'Guide WestJet →' : 'WestJet Guide →'}
          </a>
          <a href={lPath('/airlines/')} className="hover:underline">
            {isFr ? `Toutes les ${TOTAL_AIRLINE_POLICY_ENTRIES} fiches →` : `All ${TOTAL_AIRLINE_POLICY_ENTRIES} Airline Guides →`}
          </a>
        </div>
        <a
          href={lPath('/?action=new_trip&mode=PLANE')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{isFr ? 'Planifier mon bagage gratuitement' : 'Plan My Bags Free'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </section>
    </PageLayout>
  );
};
