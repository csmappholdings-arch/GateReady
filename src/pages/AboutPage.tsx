import React from 'react';
import { PageLayout } from './PageLayout';
import {
  Scale,
  Droplets,
  ShieldCheck,
  FileText,
  QrCode,
  Printer,
  AlertTriangle,
  Mail,
  Building2,
  ArrowRightLeft
} from 'lucide-react';
import { SocialLinks } from '../components/SocialLinks';
import { useLanguage } from '../i18n/LanguageContext';

export const AboutPage: React.FC = () => {
  const { isFr, lPath } = useLanguage();

  return (
    <PageLayout pathname="/about">
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'À qui s’adresse GateReady' : 'Who GateReady Is For'}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300">
          {isFr ? (
            <>
              GateReady (<strong>gateready.ca</strong>) est une application Web dédiée à la préparation des bagages, conçue pour les voyageurs qui souhaitent éliminer les suppléments pour excédent de poids, éviter les confiscations de liquides au contrôle de sûreté TSA / ACSTA et prévenir les surprises à la porte d’embarquement.
            </>
          ) : (
            <>
              GateReady (<strong>gateready.ca</strong>) is a dedicated trip packing app built for travelers who want to eliminate overweight baggage fees, avoid US TSA and Canadian CATSA security confiscations, and prevent surprises at the boarding gate.
            </>
          )}
        </p>
        <p>
          {isFr
            ? 'Que vous preniez l’avion avec un transporteur économique aux règles strictes, que vous partiez en vacances familiales internationales avec plusieurs valises enregistrées ou que vous voyagiez léger avec un simple article personnel, GateReady vous donne une confiance structurée avant même de quitter la maison.'
            : 'Whether you are flying on a budget carrier with strict 15-lb carry-on restrictions, embarking on an international family vacation with multiple checked suitcases, or taking a weekend trip with only a personal backpack, GateReady gives you structured luggage confidence before you leave home.'}
        </p>
      </section>

      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'Ce que fait GateReady (en termes clairs)' : 'What GateReady Does (In Plain Language)'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <Scale className="w-4 h-4 text-purple-600" />
              <span>{isFr ? 'Balances à bagages et déduction du poids à vide (tare)' : 'Per-Bag Weight Meters & Tare Deduction'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Tient compte du poids à vide (tare) de votre valise (ex. 7,0 lb en cabine, 10,5 lb en soute) plus vos articles emballés pour modéliser le poids réel sur le pèse-bagages de l’aéroport.'
                : 'Accounts for empty luggage shell weight (e.g. 7.0 lbs carry-on, 10.5 lbs checked hardcase) plus individual packed items to model actual airport scale readings.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <Droplets className="w-4 h-4 text-sky-500" />
              <span>{isFr ? 'Règle 3-1-1 de la TSA / ACSTA sur les liquides' : 'US TSA 3-1-1 & Canadian CATSA Liquids Compliance'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Évalue vos contenants et aliments non solides selon les règles du pays de départ (TSA É.-U. ≤ 3,4 oz liq. / 100 mL en sac de 1 pinte ; ACSTA Canada ≤ 100 mL / 100 g en sac de 1 L). La décision finale appartient aux agents de contrôle.'
                : 'Evaluates toiletry bottles and non-solid food sizes against departure-country rules (US TSA ≤ 3.4 fl oz / 100 mL in 1 quart zip bag; Canada CATSA ≤ 100 mL / 100 g in 1 L resealable bag). Final clearance rests with airport screening officers.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>{isFr ? '56 fiches de politiques aériennes (55 actives · 1 archivée)' : '56 Airline Policy Entries (55 Active · 1 Archived)'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Dimensions des gabarits de bagage de cabine (pouces et cm) et limites de poids pour 56 fiches de politiques aériennes couvrant 55 transporteurs actifs, ainsi qu’un guide historique archivé (Spirit Airlines, vols cessés le 2 mai 2026), dont Air Canada, WestJet, Delta, United et British Airways.'
                : 'Pre-calibrated carry-on sizer dimensions (inches & cm) and checked weight caps across 56 airline policy entries covering 55 active carriers, plus one archived historical airline guide (Spirit Airlines, flight operations ceased May 2, 2026), including Air Canada, WestJet, Delta, United, and British Airways.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <FileText className="w-4 h-4 text-indigo-500" />
              <span>{isFr ? 'Suivi de l’indice de préparation avant le départ' : 'Departure Readiness Tracking'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Listes de vérification article par article, rappels de sûreté (batteries externes, pièces d’identité, médicaments) et compte à rebours avant le départ.'
                : 'Item-by-item packing checklists, gate-check safety reminders (power banks, IDs, medications), and departure countdown schedules.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <Printer className="w-4 h-4 text-purple-600" />
              <span>{isFr ? 'Listes PDF imprimables et partageables' : 'Printable & Shareable Lists'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Générez des manifestes PDF clairs ou partagez le résumé des bagages avec les membres de la famille en un clic.'
                : 'Generate clean, physical PDF manifests or share packing summaries with family travelers in a single click.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <QrCode className="w-4 h-4 text-amber-500" />
              <span>{isFr ? 'Étiquettes de récupération QR d’urgence (Silver+)' : 'Emergency QR Bag Recovery Tags (Silver+)'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Étiquettes à imprimer contenant vos coordonnées d’urgence encodées pour faciliter le retour d’une valise égarée sans exposer votre adresse domiciliaire.'
                : 'Printable luggage tags containing encoded emergency contact information to help baggage handlers return lost bags without exposing your home address.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-1.5">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <ArrowRightLeft className="w-4 h-4 text-purple-600" />
              <span>{isFr ? 'Rééquilibrer les bagages — sur suggestion uniquement (Silver+)' : 'Rebalance Bags Luggage Optimizer (Silver+)'}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Propose des transferts sécuritaires entre vos bagages lorsqu’une valise dépasse la limite. Fonctionne uniquement sur suggestion avec application en 1 clic et annulation complète, sans jamais déplacer clés, médicaments ou batteries au lithium en soute.'
                : 'Suggests safe item relocations across your bags when a suitcase is overweight. Strictly suggest-first with 1-click apply and complete undo. Enforces airline safety guardrails (never moving keys, medications, or lithium power banks into checked luggage) and gives an honest notice if no safe move exists.'}
            </p>
          </div>
        </div>
      </section>

      <section className="p-6 rounded-3xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/30 space-y-3">
        <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-black text-base sm:text-lg">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{isFr ? 'Ce que GateReady NE fait PAS (politique de transparence)' : 'What GateReady Does NOT Do (Honesty Policy)'}</span>
        </div>
        <p className="text-xs text-amber-950 dark:text-amber-200/90 leading-relaxed">
          {isFr
            ? 'Un logiciel honnête ne fait pas de fausses promesses. GateReady est un outil de planification autonome :'
            : 'We believe software should never make false promises. GateReady is a self-service planning tool. To be completely transparent:'}
        </p>
        {isFr ? (
          <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200/90 list-disc list-inside">
            <li><strong>Aucun avis de changement de porte ou d’embarquement :</strong> GateReady ne surveille pas le contrôle aérien ni les systèmes aéroportuaires.</li>
            <li><strong>Aucune donnée de vol en temps réel :</strong> Nous ne diffusons pas de télémétrie ni d’horaires en continu.</li>
            <li><strong>Aucun repérage satellite de valises :</strong> GateReady n’est ni un AirTag ni un capteur matériel connecté.</li>
            <li><strong>Aucune analyse vidéo par appareil photo :</strong> Les articles et poids sont saisis ou choisis par l’utilisateur à partir de notre catalogue.</li>
            <li><strong>Aucune balance matérielle connectée :</strong> L’application estime le poids total à partir du poids à vide (tare) et des références d’articles.</li>
            <li><strong>Frais estimatifs :</strong> Les frais de bagages proviennent des barèmes publics publiés par les transporteurs. Vérifiez toujours votre billet avant le départ.</li>
          </ul>
        ) : (
          <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200/90 list-disc list-inside">
            <li><strong>No gate-change or boarding alerts:</strong> GateReady does not monitor air traffic control or live airport PA systems.</li>
            <li><strong>No live flight or gate data:</strong> We do not stream live telemetry or tail numbers.</li>
            <li><strong>No GPS bag tracking:</strong> GateReady is not an Apple AirTag or physical hardware beacon.</li>
            <li><strong>No camera scanning:</strong> We do not scan bags through your camera; luggage weights and items are selected by the user.</li>
            <li><strong>No physical scale hardware:</strong> The app models and estimates luggage weight based on tare benchmarks and item catalog baselines.</li>
            <li><strong>Fees are estimates:</strong> All baggage fee calculations are calculated from published airline fee tables. Because airlines frequently change rates and seat-tier terms, you should always verify with your airline prior to departure.</li>
          </ul>
        )}
      </section>

      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'Qui exploite GateReady' : 'Who Makes GateReady'}
        </h2>
        <p>
          {isFr ? (
            <>
              GateReady est conçu et exploité par <strong>CSM App Holdings</strong>.
            </>
          ) : (
            <>
              GateReady is developed and operated by <strong>CSM App Holdings</strong>.
            </>
          )}
        </p>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-purple-600" />
            <div>
              <div className="font-bold text-slate-900 dark:text-white text-xs">CSM App Holdings</div>
              <div className="text-[11px] text-slate-500">
                {isFr ? 'Soutien officiel : csmappholdings@gmail.com' : 'Sole Support Contact: csmappholdings@gmail.com'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <SocialLinks variant="card" />
            <a
              href={lPath('/contact')}
              className="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{isFr ? 'Contacter l’équipe' : 'Contact Team'}</span>
            </a>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};
