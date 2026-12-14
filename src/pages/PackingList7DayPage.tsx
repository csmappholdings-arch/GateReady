import React, { useMemo, useState } from 'react';
import { PageLayout } from './PageLayout';
import { PACKING_7_DAY_CAPSULE, PACKING_LIST_7_DAY_FAQS } from '../data/faqData';
import { PACKING_7_DAY_CAPSULE_FR, PACKING_LIST_7_DAY_FAQS_FR } from '../i18n/faqFr';
import { useLanguage } from '../i18n/LanguageContext';
import { Scale, CheckCircle2, HelpCircle, ArrowRight } from 'lucide-react';
import { Capsule7DayScaleShowcase } from '../components/RealUiShowcases';

export const PackingList7DayPage: React.FC = () => {
  const { isFr, lPath } = useLanguage();
  const [bagShell, setBagShell] = useState<'FABRIC' | 'HARDSHELL'>('FABRIC');
  const tareLbs = bagShell === 'FABRIC' ? 5.5 : 7.0;

  const wardrobeTotalLbs = useMemo(() => {
    const raw = PACKING_7_DAY_CAPSULE.filter((r) => !r.isKit).reduce(
      (acc, row) => acc + Math.round(row.quantity * row.unitWeightLbs * 10) / 10,
      0
    );
    return Math.round(raw * 10) / 10;
  }, []);
  const wardrobeTotalVolL = useMemo(() => {
    const raw = PACKING_7_DAY_CAPSULE.filter((r) => !r.isKit).reduce(
      (acc, row) => acc + Math.round(row.quantity * row.unitVolumeLiters * 10) / 10,
      0
    );
    return Math.round(raw * 10) / 10;
  }, []);
  const kitTotalLbs = useMemo(() => {
    const raw = PACKING_7_DAY_CAPSULE.filter((r) => r.isKit).reduce(
      (acc, row) => acc + Math.round(row.quantity * row.unitWeightLbs * 10) / 10,
      0
    );
    return Math.round(raw * 10) / 10;
  }, []);
  const kitTotalVolL = useMemo(() => {
    const raw = PACKING_7_DAY_CAPSULE.filter((r) => r.isKit).reduce(
      (acc, row) => acc + Math.round(row.quantity * row.unitVolumeLiters * 10) / 10,
      0
    );
    return Math.round(raw * 10) / 10;
  }, []);

  const usableCapL = bagShell === 'FABRIC' ? 38 : 35;
  const wornTravelDayLbs = 3.5;
  const wornTravelDayVolL = 7.5;
  const wardrobePackedLbs = Math.round((wardrobeTotalLbs - wornTravelDayLbs) * 10) / 10;
  const wardrobePackedVolL = Math.round((wardrobeTotalVolL - wornTravelDayVolL) * 10) / 10;
  const packedContentsLbs = Math.round((wardrobePackedLbs + kitTotalLbs) * 10) / 10;
  const packedContentsVolL = Math.round((wardrobePackedVolL + kitTotalVolL) * 10) / 10;
  const volumeFillPct = Math.round((packedContentsVolL / usableCapL) * 100);
  const grossTotalLbs = Math.round((tareLbs + packedContentsLbs) * 10) / 10;

  const capsuleRows = isFr ? PACKING_7_DAY_CAPSULE_FR : PACKING_7_DAY_CAPSULE;
  const faqs = isFr ? PACKING_LIST_7_DAY_FAQS_FR : PACKING_LIST_7_DAY_FAQS;

  return (
    <PageLayout pathname="/packing-list-7-day">
      {/* Direct Answer Block immediately below Hero H1 */}
      <section className="p-5 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-2">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
          <Scale className="w-4 h-4 text-purple-600" />
          <span>
            {isFr
              ? 'Réponse directe — La formule capsule 5-4-3-2-1 pour 7 jours en cabine'
              : 'Direct Answer — The 5-4-3-2-1 7-Day Carry-On Formula'}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          {isFr ? (
            <>
              Pour préparer 7 jours aisément dans un seul bagage de cabine, GateReady recommande la <strong>matrice capsule 5-4-3-2-1</strong> : <strong>5 hauts, 4 bas, 3 couches superposables, 2 paires de chaussures, 1 maillot ou tenue habillée</strong> (plus 8 paires de sous-vêtements et chaussettes). La garde-robe totalise environ <strong>{wardrobeTotalLbs.toFixed(1)} lb</strong> et <strong>{wardrobeTotalVolL.toFixed(1)} L</strong> estimés ; porter vos espadrilles, jeans et manteau à l’embarquement retire <strong>~{wornTravelDayLbs.toFixed(1)} lb</strong> et <strong>~{wornTravelDayVolL.toFixed(1)} L</strong>, laissant <strong>~{wardrobePackedVolL.toFixed(1)} L est. de vêtements</strong> — ou <strong>~{packedContentsLbs.toFixed(1)} lb</strong> et <strong>~{packedContentsVolL.toFixed(1)} L est.</strong> avec la trousse TSA 3-1-1 et tech de <strong>{kitTotalVolL.toFixed(1)} L</strong> (<strong>18,0 lb brut · ~66 % d’un bagage souple de 38 L</strong> ou <strong>19,5 lb brut · ~71 % d’une valise rigide de 35 L</strong>, bien sous les limites de 20 à 22 lb).
            </>
          ) : (
            <>
              To pack 7 days cleanly inside one carry-on suitcase, GateReady recommends the <strong>5-4-3-2-1 capsule matrix</strong>: <strong>5 tops, 4 bottoms, 3 layers, 2 pairs of shoes, 1 swimwear/dressy set</strong> (plus 8 pairs of underwear and socks). The clothing capsule totals an estimated <strong>{wardrobeTotalLbs.toFixed(1)} lbs</strong> and <strong>{wardrobeTotalVolL.toFixed(1)} L</strong>; wearing your heaviest sneakers, jeans, and outerwear on travel day saves <strong>~{wornTravelDayLbs.toFixed(1)} lbs</strong> and <strong>~{wornTravelDayVolL.toFixed(1)} L</strong>, leaving <strong>~{wardrobePackedVolL.toFixed(1)} L est.</strong> of packed clothes—or <strong>~{packedContentsLbs.toFixed(1)} lbs</strong> and <strong>~{packedContentsVolL.toFixed(1)} L est.</strong> with the <strong>{kitTotalVolL.toFixed(1)} L</strong> TSA 3-1-1 &amp; tech kit (<strong>18.0 lbs gross · ~66% of a 38 L fabric carry-on</strong> or <strong>19.5 lbs gross · ~71% of a 35 L hard-shell spinner</strong>, safely under 20–22 lb limits).
            </>
          )}
        </p>
      </section>

      {/* Weight & Volume Math Toggle + Breakdown Cards */}
      <section className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
              {isFr ? 'Ventilation poids (tare) et volume estimé — Capsule 7 jours' : '7-Day Carry-On Tare Weight & Volume Breakdown'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Choisissez le type de coque pour estimer à la fois le poids sur la balance et le remplissage en litres.'
                : 'Toggle your carry-on shell preset to preview estimated ticket counter weight and packed volume fill.'}
            </p>
          </div>
          <div className="inline-flex gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setBagShell('FABRIC')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                bagShell === 'FABRIC' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isFr ? 'Cabine tissu (5,5 lb · 38 L)' : 'Fabric Carry-On (5.5 lb · 38 L)'}
            </button>
            <button
              type="button"
              onClick={() => setBagShell('HARDSHELL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                bagShell === 'HARDSHELL' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isFr ? 'Coque rigide (7,0 lb · 35 L)' : 'Hard-Shell (7.0 lb · 35 L)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isFr ? 'Tare et capacité utile est.' : 'Empty Tare & Est. Usable Volume'}
            </span>
            <span className="text-xl font-black text-purple-600 tabular-nums">
              {tareLbs.toFixed(1)} {isFr ? 'lb' : 'lbs'} · {usableCapL} L
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              {isFr
                ? `Emballé (${wardrobePackedVolL.toFixed(1)} L vêt. + ${kitTotalVolL.toFixed(1)} L trousse)`
                : `Packed (${wardrobePackedVolL.toFixed(1)} L clothes + ${kitTotalVolL.toFixed(1)} L kit)`}
            </span>
            <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
              ~{packedContentsLbs.toFixed(1)} {isFr ? 'lb' : 'lbs'} · ~{packedContentsVolL.toFixed(1)} L
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">
              {isFr ? 'Total estimé (poids et remplissage)' : 'Est. Airport Scale & Bag Fill'}
            </span>
            <span className="text-xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
              {grossTotalLbs.toFixed(1)} {isFr ? 'lb brut' : 'lbs gross'} · ~{volumeFillPct}% ({usableCapL} L)
            </span>
          </div>
        </div>

        <Capsule7DayScaleShowcase bagShell={bagShell} />
      </section>

      {/* Full 5-4-3-2-1 Capsule Table */}
      <section className="space-y-3">
        <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
          {isFr ? 'Tableau de la garde-robe capsule 5-4-3-2-1 (7 jours)' : '7-Day 5-4-3-2-1 Capsule Packing Table'}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {isFr
            ? 'Chaque ligne indique le poids et le volume unitaires estimatifs avant les vêtements portés le jour du vol (~3,5 lb et ~7,5 L économisés en portant espadrilles, jeans et veste à bord).'
            : 'Every line shows catalog unit weight and estimated packed volume before travel-day worn items (wearing your heaviest sneakers, jeans, and outerwear on the plane shaves ~3.5 lbs and ~7.5 L off bag space).'}
        </p>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">{isFr ? 'Catégorie' : 'Slot'}</th>
                <th className="py-3 px-4">{isFr ? 'Article' : 'Item'}</th>
                <th className="py-3 px-4">{isFr ? 'Qté' : 'Qty'}</th>
                <th className="py-3 px-4">{isFr ? 'Poids unit. est.' : 'Unit Wt Est.'}</th>
                <th className="py-3 px-4">{isFr ? 'Poids ligne est.' : 'Line Wt Est.'}</th>
                <th className="py-3 px-4">{isFr ? 'Vol. ligne est.' : 'Line Vol Est.'}</th>
                <th className="py-3 px-4">{isFr ? 'Note de rangement' : 'Packing Note'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {capsuleRows.map((row) => {
                const subtotalWt = (Math.round(row.quantity * row.unitWeightLbs * 10) / 10).toFixed(1);
                const subtotalVol = (Math.round(row.quantity * row.unitVolumeLiters * 10) / 10).toFixed(1);
                return (
                  <tr key={row.category}>
                    <td className="py-3 px-4 font-bold text-purple-700 dark:text-purple-400 whitespace-nowrap">{row.category}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{row.item}</td>
                    <td className="py-3 px-4 font-mono">{row.quantity}</td>
                    <td className="py-3 px-4 font-mono">{row.unitWeightLbs.toFixed(2)} lb</td>
                    <td className="py-3 px-4 font-bold tabular-nums">{subtotalWt} {isFr ? 'lb' : 'lbs'}</td>
                    <td className="py-3 px-4 font-bold text-purple-700 dark:text-purple-300 tabular-nums">~{subtotalVol} L</td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-[11px]">{row.notes}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pro Checklist Callouts */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{isFr ? 'Règle 3-1-1 de la TSA / ACSTA et essentiels cabine' : 'TSA 3-1-1 & Carry-On Essentials Rule'}</span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            {isFr
              ? 'Gardez tous vos articles de toilette à 3,4 oz liq. (100 mL) ou moins dans un sac refermable transparent de 1 pinte / 1 litre. Conservez toujours passeports, médicaments sur ordonnance, clés et batteries externes au lithium dans votre bagage de cabine — jamais en bagage enregistré.'
              : 'Keep all toiletries at 3.4 fl oz (100 mL) or under inside one clear 1-quart/1-liter bag. Always keep passports, prescription medications, keys, and lithium power banks in your cabin carry-on — never in checked luggage.'}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
            <span>
              {isFr
                ? 'Vol au tarif Base ou plafond de 15,4 lb (7 kg) ?'
                : 'Flying Basic or a 15.4 lb (7 kg) Carrier?'}
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            {isFr ? (
              <>
                Utilisez un sac à dos personnel de 1,5 lb ou une valise souple de 5,5 lb, portez espadrilles et manteau à bord et vérifiez si votre tarif inclut le coffre supérieur dans notre{' '}
                <a href={lPath('/carry-on-checker')} className="underline font-bold text-purple-600">
                  Vérificateur de gabarit cabine
                </a>
                .
              </>
            ) : (
              <>
                Use a 1.5 lb personal backpack or 5.5 lb soft-shell bag, wear your sneakers and jacket on board, and confirm whether your fare tier includes an overhead bin bag in our{' '}
                <a href={lPath('/carry-on-checker')} className="underline font-bold text-purple-600">
                  Carry-On Checker
                </a>
                .
              </>
            )}
          </p>
        </div>
      </section>

      {/* Verbatim FAQs */}
      <section className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            {isFr ? 'FAQ — Bagages cabine pour 7 jours' : '7-Day Carry-On Packing FAQs'}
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

      {/* Cross links & CTA */}
      <section className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3 text-xs font-bold text-purple-600 dark:text-purple-400">
          <a href={lPath('/outfit-calculator')} className="hover:underline">
            {isFr ? 'Calculateur de tenues →' : 'Outfit Calculator →'}
          </a>
          <a href={lPath('/carry-on-checker')} className="hover:underline">
            {isFr ? 'Vérificateur de gabarit cabine →' : 'Carry-On Checker →'}
          </a>
          <a href={lPath('/tsa-liquids-checker')} className="hover:underline">
            {isFr ? 'Vérificateur de liquides 3-1-1 →' : 'TSA 3-1-1 Liquids Checker →'}
          </a>
          <a href={lPath('/tare-weight')} className="hover:underline">
            {isFr ? 'Guide du poids à vide (tare) →' : 'Tare Weight Guide →'}
          </a>
          <a href={lPath('/airlines/')} className="hover:underline">
            {isFr ? '55 compagnies actives (+1 archivé) →' : '55 Active Airlines (+1 Archived Guide) →'}
          </a>
        </div>
        <a
          href={lPath('/?action=new_trip')}
          className="h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{isFr ? 'Créer mon voyage capsule 7 jours' : 'Build My 7-Day Capsule Trip'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </section>
    </PageLayout>
  );
};
