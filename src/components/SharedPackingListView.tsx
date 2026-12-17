import React, { useEffect, useState } from 'react';
import { SharedPackingList } from '../types/travel';
import { fetchSharedPackingListByToken } from '../lib/firebase';
import { useLanguage } from '../i18n/LanguageContext';
import { getBagTypeLabelFr } from '../i18n/appFr';
import { getBagTypeLabelZh } from '../i18n/appZh';
import { Luggage, Briefcase, CheckSquare, Square, ShieldAlert, ArrowRight, Eye } from 'lucide-react';

interface SharedPackingListViewProps {
  token: string;
}

export const SharedPackingListView: React.FC<SharedPackingListViewProps> = ({ token }) => {
  const { isFr, isZh, lPath } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [sharedList, setSharedList] = useState<SharedPackingList | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchSharedPackingListByToken(token)
      .then((res) => {
        if (!cancelled) {
          setSharedList(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSharedList(null);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const homeHref = lPath('/');

  const bagTypeLabel = (type: string) => {
    if (isZh) {
      return getBagTypeLabelZh(type as any);
    }
    if (isFr) {
      return getBagTypeLabelFr(type as any);
    }
    if (type === 'PERSONAL') return 'Personal Item';
    if (type === 'CARRY_ON') return 'Carry-On';
    return 'Checked Bag';
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-12 px-4">
        <div className="max-w-3xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4">
          <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
          <div className="h-4 w-72 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
          <div className="h-32 w-full bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
        </div>
      </main>
    );
  }

  if (!sharedList) {
    return (
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-14 px-4">
        <div className="max-w-xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
          <ShieldAlert className="w-8 h-8 text-rose-500 mx-auto" />
          <h1 className="text-xl font-bold tracking-tight">
            {isZh ? '打包清单链接不可用或已撤销' : isFr ? 'Lien de liste introuvable ou révoqué' : 'Packing List Link Unavailable'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {isZh
              ? '此只读行李清单链接已被分享者撤销或已不存在。'
              : isFr
              ? 'Cette liste de vérification partagée a été révoquée par son propriétaire ou n’existe plus.'
              : 'This read-only packing list link was revoked by its owner or no longer exists.'}
          </p>
          <a
            href={homeHref}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors"
          >
            <span>{isZh ? '返回 GateReady 首页' : isFr ? 'Retour à GateReady' : 'Return to GateReady'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </main>
    );
  }

  const totalItems = sharedList.bags.reduce((sum, b) => sum + b.items.length, 0);
  const packedItems = sharedList.bags.reduce(
    (sum, b) => sum + b.items.filter((it) => it.isPacked).length,
    0
  );

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 sm:py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <a href={homeHref} className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
            GateReady
          </a>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Eye className="w-3.5 h-3.5" />
            <span>{isZh ? '只读行李清单' : isFr ? 'Liste en lecture seule' : 'Read-Only Packing List'}</span>
          </div>
        </div>

        {/* Summary Header Card (list metadata only — zero account PII, address, or wallet) */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {sharedList.tripName}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            {sharedList.companyName && <span>{sharedList.companyName}</span>}
            {sharedList.companyName && sharedList.destinationCity && <span aria-hidden="true">·</span>}
            {sharedList.destinationCity && <span>{sharedList.destinationCity}</span>}
            {sharedList.departureDate && (
              <>
                <span aria-hidden="true">·</span>
                <span>{sharedList.departureDate}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>
              {packedItems}/{totalItems} {isZh ? '已装入' : isFr ? 'emballés' : 'packed'}
            </span>
          </div>
        </section>

        {/* Bags & Read-Only Item Lists */}
        {sharedList.bags.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {isZh ? '此清单中暂未添加任何行李。' : isFr ? 'Aucun bagage dans cette liste pour le moment.' : 'No bags have been added to this list yet.'}
          </div>
        ) : (
          <div className="space-y-4">
            {sharedList.bags.map((bag) => {
              const bagPacked = bag.items.filter((it) => it.isPacked).length;
              return (
                <section
                  key={bag.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {bag.type === 'PERSONAL' ? (
                        <Briefcase className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                      ) : (
                        <Luggage className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                      )}
                      <h2 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {bag.label}
                      </h2>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {bagTypeLabel(bag.type)} · {bagPacked}/{bag.items.length}
                    </span>
                  </div>

                  {bag.items.length === 0 ? (
                    <div className="px-5 py-4 text-xs text-slate-500 dark:text-slate-400">
                      {isZh ? '此行李暂无物品。' : isFr ? 'Aucun article dans ce bagage.' : 'No items listed in this bag.'}
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                      {bag.items.map((item) => (
                        <li
                          key={item.id}
                          className="px-5 py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {item.isPacked ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
                            )}
                            <span
                              className={`truncate font-medium ${
                                item.isPacked
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {item.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                            {item.location && <span className="hidden sm:inline">{item.location}</span>}
                            <span className="font-bold text-slate-700 dark:text-slate-200">
                              ×{item.quantity}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* Footer CTA */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {isZh
              ? '通过 GateReady 分享的只读行李打包清单。'
              : isFr
              ? 'Aperçu en lecture seule partagé via GateReady.'
              : 'Read-only packing list shared via GateReady.'}
          </span>
          <a
            href={homeHref}
            className="inline-flex items-center gap-1.5 font-bold text-purple-600 dark:text-purple-400 hover:underline"
          >
            <span>{isZh ? '创建您自己的 GateReady 行李清单' : isFr ? 'Créer votre propre liste GateReady' : 'Build your own GateReady packing list'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </main>
  );
};
