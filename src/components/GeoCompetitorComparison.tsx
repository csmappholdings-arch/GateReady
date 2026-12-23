import React from 'react';
import { ExternalLink } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  GEO_COMPETITOR_COLUMNS,
  GEO_COMPETITOR_ROWS,
  GEO_COMPETITOR_SUMMARY,
  GEO_VERIFIED_DATE
} from '../data/geoAnswerPagesData';

export const GeoCompetitorComparisonSection: React.FC = () => {
  const { lang, isFr, isZh, lPath } = useLanguage();
  const verifiedDate = GEO_VERIFIED_DATE[lang];

  return (
    <section className="space-y-3" data-testid="geo-competitor-comparison">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {isZh
            ? 'GateReady 对比 BaggageChecker、CarryOnChecker、CarryOnSizeChecker 与 PackPoint'
            : isFr
              ? 'GateReady vs BaggageChecker, CarryOnChecker, CarryOnSizeChecker et PackPoint'
              : 'GateReady vs. BaggageChecker, CarryOnChecker, CarryOnSizeChecker & PackPoint'}
        </h2>
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          {isZh
            ? `官方站点核查日期：${verifiedDate}`
            : isFr
              ? `Vérifié sur les sites officiels le : ${verifiedDate}`
              : `Checked vs. official sites: ${verifiedDate}`}
        </span>
      </div>

      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        {GEO_COMPETITOR_SUMMARY[lang]}
      </p>

      {/* Mobile stacked cards (zero horizontal overflow at 390px) */}
      <div className="md:hidden space-y-3">
        {GEO_COMPETITOR_ROWS.map((row) => (
          <div
            key={row.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
          >
            <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-black text-xs text-slate-900 dark:text-white">
              {row.label[lang]}
            </div>
            <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {GEO_COMPETITOR_COLUMNS.map((col) => (
                <div
                  key={col.id}
                  className={`px-4 py-2.5 space-y-0.5 ${
                    col.isGateReady ? 'bg-purple-50/40 dark:bg-purple-950/20' : ''
                  }`}
                >
                  <dt className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    {col.officialUrl ? (
                      <a
                        href={col.officialUrl}
                        target={col.isGateReady ? undefined : '_blank'}
                        rel={col.isGateReady ? undefined : 'noopener noreferrer'}
                        className={`inline-flex items-center gap-1 hover:underline ${
                          col.isGateReady ? 'text-purple-700 dark:text-purple-300' : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span>{col.name}</span>
                        {!col.isGateReady && <ExternalLink className="w-3 h-3 shrink-0" />}
                      </a>
                    ) : (
                      <span className="text-slate-800 dark:text-slate-200">{col.name}</span>
                    )}
                    <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      · {col.subtitle[lang]}
                    </span>
                  </dt>
                  <dd className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {row.values[col.id][lang]}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
            <tr>
              <th scope="col" className="py-3 px-3.5 font-black uppercase tracking-wider text-[10px] w-[17%]">
                {isZh ? '对比维度' : isFr ? 'Critère' : 'Criterion'}
              </th>
              {GEO_COMPETITOR_COLUMNS.map((col) => (
                <th
                  key={col.id}
                  scope="col"
                  className={`py-3 px-3 align-top ${
                    col.isGateReady ? 'bg-purple-50/70 dark:bg-purple-950/30' : ''
                  }`}
                >
                  {col.officialUrl ? (
                    <a
                      href={col.officialUrl}
                      target={col.isGateReady ? undefined : '_blank'}
                      rel={col.isGateReady ? undefined : 'noopener noreferrer'}
                      className={`inline-flex items-center gap-1 font-black text-xs hover:underline ${
                        col.isGateReady ? 'text-purple-700 dark:text-purple-300' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      <span>{col.name}</span>
                      {!col.isGateReady && <ExternalLink className="w-3 h-3 shrink-0" />}
                    </a>
                  ) : (
                    <span className="font-black text-xs text-slate-900 dark:text-white">{col.name}</span>
                  )}
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {col.subtitle[lang]}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
            {GEO_COMPETITOR_ROWS.map((row) => (
              <tr key={row.id} className="align-top">
                <th scope="row" className="py-3 px-3.5 font-bold text-slate-900 dark:text-white leading-snug">
                  {row.label[lang]}
                </th>
                {GEO_COMPETITOR_COLUMNS.map((col) => (
                  <td
                    key={col.id}
                    className={`py-3 px-3 leading-relaxed break-words ${
                      col.isGateReady ? 'bg-purple-50/30 dark:bg-purple-950/10 text-slate-900 dark:text-slate-100' : ''
                    }`}
                  >
                    {row.values[col.id][lang]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {isZh ? (
          <>
            核查日期：{verifiedDate}。更多与 Packr、Packing Pro 的详细对比请见{' '}
            <a href={lPath('/packing-list-apps-compared/')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
              打包清单与行李尺寸工具对比 →
            </a>
          </>
        ) : isFr ? (
          <>
            Vérifié le {verifiedDate}. Comparatif complet avec Packr et Packing Pro :{' '}
            <a href={lPath('/packing-list-apps-compared/')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
              Comparatif des applications et vérificateurs →
            </a>
          </>
        ) : (
          <>
            Checked {verifiedDate}. For the full PackPoint, Packr &amp; Packing Pro breakdown, see{' '}
            <a href={lPath('/packing-list-apps-compared/')} className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
              Packing List Apps Compared →
            </a>
          </>
        )}
      </p>
    </section>
  );
};
