import React from 'react';
import { PageLayout } from './PageLayout';
import {
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLiquidsPassLabel } from '../constants/uiLabels';

export const HowItWorksPage: React.FC = () => {
  const { isFr, lPath } = useLanguage();

  return (
    <PageLayout pathname="/how-it-works">
      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'Comment fonctionne GateReady en 5 étapes simples' : 'How GateReady Works in 5 Simple Steps'}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300">
          {isFr
            ? 'GateReady fait le pont entre la préparation des valises à la maison et le comptoir d’enregistrement. Voici comment notre méthode étape par étape évite les suppléments pour excédent de poids et les retards au contrôle de sûreté.'
            : 'GateReady bridges the gap between packing at home and the airport ticket counter. Here is how our step-by-step workflow eliminates overweight luggage fees and security delays.'}
        </p>
        <div>
          <a
            href={lPath('/demo')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 border border-purple-200 dark:border-purple-800 px-4 py-2 rounded-xl transition-colors"
          >
            <span>{isFr ? 'Explorer la visite guidée interactive' : 'Explore the Interactive Product Walkthrough'}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      <div className="space-y-8 pt-4">
        {/* Step 1 */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/40 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              1
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                {isFr ? 'Créez votre voyage et vos dates de départ' : 'Create Your Trip & Set Travel Dates'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Entrez le nom de votre voyage (ex. « Été à Lisbonne » ou « Tokyo au printemps »), vos dates et votre destination. GateReady crée votre espace de préparation et active le compte à rebours avant le départ.'
                  : 'Start by entering your trip name (e.g. "Summer in Lisbon" or "Tokyo Cherry Blossom"), travel dates, and destination. GateReady creates your central travel preparation workspace and activates your departure countdown clock.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-2.5">
            <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-200 dark:border-slate-700">
              <span className="font-bold text-slate-900 dark:text-white">{isFr ? 'Configuration du voyage' : 'Trip Setup'}</span>
              <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full">
                {isFr ? 'Étape 1 sur 5' : 'Step 1 of 5'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 block font-bold">{isFr ? 'Nom du voyage :' : 'Trip Title:'}</span>
                <span className="font-semibold text-slate-900 dark:text-white">{isFr ? 'Été à Lisbonne' : 'Summer in Lisbon'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 block font-bold">{isFr ? 'Destination :' : 'Destination:'}</span>
                <span className="font-semibold text-slate-900 dark:text-white">{isFr ? 'Lisbonne, Portugal (LIS)' : 'Lisbon, Portugal (LIS)'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2 */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/40 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              2
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                {isFr ? 'Choisissez le mode de transport et la compagnie' : 'Select Travel Mode & Operating Airline'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Sélectionnez votre mode (Avion, Voiture, Train, Croisière ou Autobus). En avion, choisissez parmi 55 compagnies actives (+1 guide archivé, soit 56 fiches de politiques) et votre famille tarifaire (ex. Base vs Standard). GateReady charge automatiquement les gabarits de cabine et les franchises de poids.'
                  : 'Choose your travel mode (Flight, Road Trip, Train, Cruise, or Bus). For flights, select from 55 active global airlines (+1 archived historical guide, 56 policy entries total) and your booked fare family (e.g. Basic Economy vs Standard). GateReady automatically loads published carry-on dimensions and checked baggage weight limits.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-2.5">
            <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white">Air Canada AC849</span>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">
                  {isFr ? 'Barème publié' : 'Published Tariff'}
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Boeing 787-9</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 block font-bold">{isFr ? 'Gabarit cabine :' : 'Carry-On Sizer Cap:'}</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {isFr ? '21,5 x 15,5 x 9 po · Gratuit' : '21.5 x 15.5 x 9 in · Free'}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 block font-bold">{isFr ? 'Poids max enregistré :' : 'Checked Weight Cap:'}</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {isFr ? 'Limite de 50,0 lb (23 kg)' : '50.0 lbs (23 kg) limit'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/40 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              3
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                {isFr ? 'Ajoutez vos bagages et calibrez le poids à vide (tare)' : 'Add Luggage & Calibrate Suitcase Tare Weight'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Ajoutez articles personnels (1,5–3,0 lb), valises de cabine (5,5–7,0 lb) ou valises enregistrées (8,5–10,5 lb). Choisissez un préréglage de tare (ex. 10,5 lb pour une coque rigide) ou entrez vos mesures : GateReady déduit le poids de la valise vide automatiquement.'
                  : 'Add personal items (1.5–3.0 lbs), carry-on rollers (5.5–7.0 lbs), or checked suitcases (8.5–10.5 lbs). Select an empty suitcase tare preset (e.g. 10.5 lbs for a hard-shell checked bag) or enter custom dimensions. GateReady deducts the empty shell weight automatically so you know your net capacity for clothes.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-white">{isFr ? 'Valise enregistrée à coque rigide' : 'Hard-Shell Checked Suitcase'}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                {isFr ? 'Coque rigide polycarbonate' : 'Polycarbonate Hard-Shell'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] text-slate-400 block">{isFr ? 'Tare à vide' : 'Empty Tare'}</span>
                <span className="font-bold text-purple-600">{isFr ? '10,5 lb' : '10.5 lbs'}</span>
              </div>
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] text-slate-400 block">Dimensions</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {isFr ? '29 x 20,5 x 12,5 po' : '29 x 20.5 x 12.5"'}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] text-slate-400 block">{isFr ? 'Franchise max' : 'Max Allowance'}</span>
                <span className="font-bold text-slate-900 dark:text-white">{isFr ? '50,0 lb' : '50.0 lbs'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 4 */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/40 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              4
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                {isFr ? 'Balances à bagages et règle 3-1-1 de la TSA / ACSTA' : 'Packing Weight Meters & TSA / CATSA Liquids Audit'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Ajoutez vos articles grâce à notre catalogue de poids précalibré ou à vos saisies personnalisées. Les jauges calculent le poids cumulatif face aux limites. En cabine, notre vérificateur compare vos contenants aux règles de votre pays de départ (TSA É.-U. ≤ 3,4 oz / 100 mL en sac 1 pinte ; ACSTA Canada ≤ 100 mL / 100 g en sac 1 L) — outil de planification uniquement.'
                  : 'Add items using our pre-calibrated weight catalog or custom entries. Packing Weight Meters calculate cumulative bag weight against airline limits as you edit your list. For carry-ons, the liquids checker flags containers against your departure country’s rules (US TSA 3-1-1 ≤ 3.4 fl oz / 100 mL in 1 quart bag; Canada CATSA ≤ 100 mL / 100 g in 1 L resealable bag) — planning guidance only.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-3">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {isFr ? 'Jauge du bagage enregistré :' : 'Checked Bag Packing Weight Meter:'}
              </span>
              <span className="font-bold text-emerald-600">
                {isFr ? '42,8 / 50,0 lb (Sûr · marge de 7,2 lb)' : '42.8 / 50.0 lbs (Safe · 7.2 lbs buffer left)'}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85.6%' }} />
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
              <span className="font-medium text-emerald-900 dark:text-emerald-200">
                {isFr ? 'Shampooing format voyage (3,0 oz liq.)' : 'Travel Shampoo (3.0 fl oz)'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                {`✓ ${getLiquidsPassLabel(isFr)}`}
              </span>
            </div>
          </div>
        </div>

        {/* Step 5 */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900/40 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-purple-600/30">
              5
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                {isFr ? 'Vérifiez votre indice de préparation avant le départ' : 'Review Packing & Departure Readiness'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isFr
                  ? 'Avant de partir pour l’aéroport, passez en revue votre liste et votre indice de préparation. Si une valise dépasse la limite, l’outil Rééquilibrer les bagages (sur suggestion uniquement) propose des transferts en 1 clic. Gardez vos numéros dans le Portefeuille de voyage et imprimez vos étiquettes QR d’urgence.'
                  : 'Before heading to the airport, review your packing list and Departure Readiness Score. If any bag exceeds limits, our Rebalance Bags optimizer suggests 1-click item shifts to lighter luggage. Save loyalty accounts to your Travel Wallet and print clean manifests or privacy-safe emergency QR luggage recovery tags.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-purple-900 dark:text-purple-200 block">
                  {isFr ? 'Indice de préparation' : 'Departure Readiness Score'}
                </span>
                <span className="text-[11px] text-slate-500">
                  {isFr ? 'Tous les bagages conformes · Documents vérifiés' : 'All bags safe · Travel documents verified'}
                </span>
              </div>
              <span className="text-sm font-black text-purple-600 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-purple-200">
                {isFr ? '85 % prêt' : '85% Ready'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>{isFr ? '✓ Manifeste PDF imprimable prêt' : '✓ Printable packing manifest ready'}</span>
              <span>{isFr ? '✓ Étiquette de récupération QR active' : '✓ Emergency QR bag tag active'}</span>
            </div>
          </div>
        </div>
      </div>

      <section className="p-5 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-purple-600" />
          <span>{isFr ? 'Avis : outil de planification autonome' : 'Self-Service Planning Tool Notice'}</span>
        </div>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
          {isFr
            ? 'GateReady est un outil de modélisation et de liste de vérification des bagages. Les poids sont estimés à partir du poids à vide (tare) et de références d’articles. Vérifiez toujours vos valises sur un pèse-bagages calibré à la maison si vous emportez des objets très denses.'
            : 'GateReady is a modeling and packing checklist tool. Luggage weights are calculated from tare baselines and item benchmarks. Always verify weight on a calibrated home scale if packing dense or unusual goods, and check with your carrier for seat-tier specific allowances.'}
        </p>
      </section>

      <section className="p-5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 space-y-3">
        <div className="font-black text-slate-900 dark:text-white text-xs uppercase tracking-wider">
          {isFr ? 'Explorer les guides et vérificateurs GateReady' : 'Explore GateReady Planning Guides & Checkers'}
        </div>
        <div className="flex flex-wrap gap-2.5 text-xs font-bold">
          <a href={lPath('/airlines/')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
            {isFr ? '55 compagnies actives (+1 guide archivé) →' : '55 Active Airlines (+1 Archived Guide) →'}
          </a>
          <a href={lPath('/baggage-fee-calculator/')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
            {isFr ? 'Calculateur de frais de bagages →' : 'Baggage Fee Calculator →'}
          </a>
          <a href={lPath('/tsa-liquids-checker')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
            {isFr ? 'Vérificateur liquides TSA / ACSTA →' : 'TSA & CATSA Liquids Checker →'}
          </a>
          <a href={lPath('/carry-on-checker')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
            {isFr ? 'Vérificateur format et poids cabine →' : 'Carry-On Size & Weight Checker →'}
          </a>
          <a href={lPath('/packing-list-7-day')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100">
            {isFr ? 'Liste de bagages cabine 7 jours →' : '7-Day 5-4-3-2-1 Packing List →'}
          </a>
        </div>
      </section>

      <section className="text-center pt-4">
        <a
          href={lPath('/')}
          className="h-11 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm inline-flex items-center gap-2 shadow-lg shadow-purple-600/30 transition-all"
        >
          <span>{isFr ? 'Créer votre liste de vérification gratuite' : 'Create Your Free Packing List Now'}</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </section>
    </PageLayout>
  );
};
