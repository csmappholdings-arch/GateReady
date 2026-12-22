import { AppLang, localizePath } from '../i18n/config';
import {
  ONE_BAG_ACTIVE_COUNT,
  ONE_BAG_AIRLINE_ENTRIES,
  ONE_BAG_ARCHIVED_COUNT,
  ONE_BAG_SOURCE_URL_COUNT
} from '../utils/oneBagChecker';
import {
  ONE_BAG_FAQS_EN,
  ONE_BAG_FAQS_FR,
  ONE_BAG_FAQS_ZH
} from '../data/oneBagFaqs';

export function getOneBagEveryAirlineHtml(lang: AppLang = 'en-CA'): string {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const faqs = isZh ? ONE_BAG_FAQS_ZH : isFr ? ONE_BAG_FAQS_FR : ONE_BAG_FAQS_EN;
  const countActiveAudit = (bagType: 'PERSONAL' | 'CARRY_ON' | 'CHECKED') => {
    let audited = 0;
    let unverified = 0;
    for (const e of ONE_BAG_AIRLINE_ENTRIES) {
      if (e.isArchived) continue;
      if (e.specs[bagType].dimensionMode === 'NONE') unverified++;
      else audited++;
    }
    return { audited, unverified };
  };
  const personalAudit = countActiveAudit('PERSONAL');
  const carryAudit = countActiveAudit('CARRY_ON');
  const checkedAudit = countActiveAudit('CHECKED');

  const rowsHtml = ONE_BAG_AIRLINE_ENTRIES.map((e) => {
    const c = e.specs.CARRY_ON;
    const p = e.specs.PERSONAL;
    const ck = e.specs.CHECKED;
    const carryDim =
      c.dimensionMode === 'BOX_LXWXH' && c.dimsCm
        ? `${c.dimsCm.join(' × ')} cm`
        : c.dimensionMode === 'LINEAR_SUM' && c.linearMaxCm
          ? `≤ ${c.linearMaxCm} cm total`
          : isZh
            ? '未核查尺寸'
            : isFr
              ? 'Non vérifié'
              : 'Not audited';
    const personalDim =
      p.dimensionMode === 'BOX_LXWXH' && p.dimsCm
        ? `${p.dimsCm.join(' × ')} cm`
        : isZh
          ? '未核查尺寸'
          : isFr
            ? 'Non vérifié'
            : 'Not audited';
    const checkedWt =
      ck.weightCapKg !== null ? `${ck.weightCapKg} kg (${ck.weightCapLb} lb)` : '—';
    const verifiedDate = isZh ? e.lastVerifiedZh : isFr ? e.lastVerifiedFr : e.lastVerifiedEn;
    const srcHtml = e.officialBaggagePageUrl
      ? `<a href="${e.officialBaggagePageUrl}" target="_blank" rel="noopener noreferrer" class="text-purple-700 underline font-semibold">${
          isZh
            ? `来源：${e.name} 官方行李政策 ↗`
            : isFr
              ? `Source : politique bagages officielle ${e.name} ↗`
              : `Source: ${e.name} official baggage policy ↗`
        }</a>`
      : '';

    return `
      <tr class="border-t border-slate-100 ${e.isArchived ? 'bg-slate-50/70 text-slate-500' : ''}">
        <td class="py-2.5 px-3 font-bold text-slate-900">
          <a href="${localizePath(e.canonicalPath, lang)}" class="hover:text-purple-700 underline decoration-purple-200">${e.flag} ${e.name}</a>
          ${e.isArchived ? `<span class="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">${isZh ? '已归档' : isFr ? 'Archivée' : 'Archived'}</span>` : ''}
        </td>
        <td class="py-2.5 px-3 text-xs">${personalDim}</td>
        <td class="py-2.5 px-3 text-xs">${carryDim}</td>
        <td class="py-2.5 px-3 text-xs">${checkedWt}</td>
        <td class="py-2.5 px-3 text-[11px] text-slate-600">
          ${srcHtml}${srcHtml && verifiedDate ? ' · ' : ''}${
            verifiedDate
              ? isZh
                ? `已核查 ${verifiedDate}`
                : isFr
                  ? `Vérifié le ${verifiedDate}`
                  : `Verified ${verifiedDate}`
              : ''
          }
        </td>
      </tr>
    `;
  }).join('');

  const faqsHtml = faqs
    .map(
      (f) => `
      <div class="p-4 rounded-2xl bg-white border border-slate-200 space-y-1">
        <h3 class="font-bold text-sm text-slate-900">${f.question}</h3>
        <p class="text-xs text-slate-600 leading-relaxed">${f.answer}</p>
      </div>
    `
    )
    .join('');

  return `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <section class="space-y-3">
        <p class="text-xs font-bold text-purple-700 dark:text-purple-300">
          ${
            isZh
              ? `${ONE_BAG_ACTIVE_COUNT} 家在营 + ${ONE_BAG_ARCHIVED_COUNT} 份归档航司 · ${ONE_BAG_SOURCE_URL_COUNT}/${ONE_BAG_ACTIVE_COUNT} 含官方政策链接`
              : isFr
                ? `${ONE_BAG_ACTIVE_COUNT} actives + ${ONE_BAG_ARCHIVED_COUNT} archivée · ${ONE_BAG_SOURCE_URL_COUNT}/${ONE_BAG_ACTIVE_COUNT} sources officielles`
                : `${ONE_BAG_ACTIVE_COUNT} active + ${ONE_BAG_ARCHIVED_COUNT} archived airlines · ${ONE_BAG_SOURCE_URL_COUNT}/${ONE_BAG_ACTIVE_COUNT} official policy links`
          }
        </p>
        <h2 class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          ${
            isZh
              ? '一次输入，对比全部 75 家在营航司（+1 份归档）行李标准'
              : isFr
                ? 'Une seule saisie pour vérifier 75 compagnies actives (+1 archivée)'
                : 'Pick a bag type — personal item, carry-on, or checked — enter its size, see where it fits.'
          }
        </h2>
        <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          ${
            isZh
              ? `一次输入个人物品、随身登机箱或托运行李的长宽高与装满总重，即可同时对照 ${ONE_BAG_ACTIVE_COUNT} 家在营 + ${ONE_BAG_ARCHIVED_COUNT} 份已归档航司的尺寸、限重、收费后果与官方政策原文链接。个人物品：${personalAudit.audited} 条有已核查尺寸，${personalAudit.unverified} 条明确标示无已核查尺寸；随身行李：${carryAudit.audited} 条；托运行李：${checkedAudit.audited} 条有尺寸上限。`
              : isFr
                ? `Saisissez une fois les dimensions extérieures (roues et poignées incluses) et le poids rempli pour vérifier votre bagage sur ${ONE_BAG_ACTIVE_COUNT} actives + ${ONE_BAG_ARCHIVED_COUNT} archivée. Article personnel : ${personalAudit.audited} vérifiés / ${personalAudit.unverified} sans dimensions vérifiées ; cabine : ${carryAudit.audited} ; enregistré : ${checkedAudit.audited}.`
                : `Enter your bag dimensions (including wheels and handles) and packed weight once to check fit, overages, audited fee consequences, and official source links across ${ONE_BAG_ACTIVE_COUNT} active + ${ONE_BAG_ARCHIVED_COUNT} archived airlines. Personal items: ${personalAudit.audited} audited / ${personalAudit.unverified} honest notices; carry-on: ${carryAudit.audited}; checked: ${checkedAudit.audited}.`
          }
        </p>
      </section>

      <section class="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table class="w-full text-left border-collapse min-w-[680px]">
          <thead class="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-600 font-black">
            <tr>
              <th class="py-3 px-3">${isZh ? '航空公司' : isFr ? 'Compagnie' : 'Airline'}</th>
              <th class="py-3 px-3">${isZh ? '个人物品' : isFr ? 'Article personnel' : 'Personal item'}</th>
              <th class="py-3 px-3">${isZh ? '随身行李' : isFr ? 'Cabine' : 'Carry-on'}</th>
              <th class="py-3 px-3">${isZh ? '托运标准限重' : isFr ? 'Poids enregistré' : 'Checked weight cap'}</th>
              <th class="py-3 px-3">${isZh ? '官方来源与核查日期' : isFr ? 'Source officielle' : 'Official source & verified date'}</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-black text-slate-900">
          ${isZh ? '常见问题' : isFr ? 'Questions fréquentes' : 'Frequently Asked Questions'}
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${faqsHtml}
        </div>
      </section>

      <section class="pt-4 border-t border-slate-200 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-purple-700">
        <a href="${localizePath('/carry-on-checker/', lang)}" class="hover:underline">${isZh ? '随身行李检查器 →' : isFr ? 'Vérificateur cabine →' : 'Carry-On Checker →'}</a>
        <a href="${localizePath('/personal-item-checker/', lang)}" class="hover:underline">${isZh ? '个人物品检查器 →' : isFr ? 'Vérificateur article personnel →' : 'Personal-Item Checker →'}</a>
        <a href="${localizePath('/packing-list-apps-compared/', lang)}" class="hover:underline">${isZh ? '打包清单应用对比 →' : isFr ? 'Comparatif applis bagages →' : 'Packing List Apps Compared →'}</a>
        <a href="${localizePath('/airlines/', lang)}" class="hover:underline">${isZh ? `全部 ${ONE_BAG_ACTIVE_COUNT} 家航司指南 →` : isFr ? `Tous les ${ONE_BAG_ACTIVE_COUNT} guides aériens →` : `All ${ONE_BAG_ACTIVE_COUNT} Airline Guides →`}</a>
      </section>
    </div>
  `;
}
