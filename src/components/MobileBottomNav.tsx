import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Home,
  Wrench,
  Briefcase,
  Wallet,
  User,
  X,
  Luggage,
  Calculator,
  Droplets,
  Plane,
  Scale,
  ShieldCheck,
  CreditCard,
  Plus,
  LayoutDashboard,
  CheckCircle2,
  Shirt,
  ArrowRight,
  ChevronRight
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getCanonicalBasePath } from '../i18n/config';
import { NAV_PILLAR_GROUPS, type NavLinkItem } from '../data/navPillars';

export interface MobileBottomNavProps {
  activePath?: string;
  currentView?: 'landing' | 'dashboard' | 'workspace';
  onOpenHome?: () => void;
  onOpenTools?: () => void;
  onOpenTrips?: () => void;
  onOpenWallet?: () => void;
  onOpenAccount?: () => void;
}

const renderToolIcon = (key: NavLinkItem['iconKey']) => {
  const cls = 'w-4 h-4 shrink-0';
  switch (key) {
    case 'one_bag':
      return <Luggage className={`${cls} text-purple-700 dark:text-purple-300`} />;
    case 'calculator':
      return <Calculator className={`${cls} text-purple-700 dark:text-purple-300`} />;
    case 'carry_on':
    case 'personal_item':
    case 'seven_day':
      return <Luggage className={`${cls} text-slate-600 dark:text-slate-300`} />;
    case 'liquids':
      return <Droplets className={`${cls} text-blue-600 dark:text-blue-400`} />;
    case 'airlines':
    case 'cabin':
      return <Plane className={`${cls} text-slate-600 dark:text-slate-300`} />;
    case 'tare':
      return <Scale className={`${cls} text-slate-600 dark:text-slate-300`} />;
    case 'entry':
      return <ShieldCheck className={`${cls} text-blue-700 dark:text-blue-300`} />;
    case 'money':
      return <CreditCard className={`${cls} text-slate-700 dark:text-slate-200`} />;
    case 'create_trip':
      return <Plus className={`${cls} text-purple-700 dark:text-purple-300`} />;
    case 'dashboard':
      return <LayoutDashboard className={`${cls} text-slate-600 dark:text-slate-300`} />;
    case 'wallet':
      return <Wallet className={`${cls} text-slate-600 dark:text-slate-300`} />;
    case 'packing':
      return <CheckCircle2 className={`${cls} text-slate-600 dark:text-slate-300`} />;
    case 'outfit':
      return <Shirt className={`${cls} text-slate-600 dark:text-slate-300`} />;
    default:
      return <ChevronRight className={`${cls} text-slate-500 dark:text-slate-400`} />;
  }
};

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activePath,
  currentView,
  onOpenHome,
  onOpenTools,
  onOpenTrips,
  onOpenWallet,
  onOpenAccount
}) => {
  const { isFr, isZh, lPath } = useLanguage();
  const [isToolsOpen, setIsToolsOpen] = useState(false);

  const pick = (en: string, fr: string, zh: string) => (isZh ? zh : isFr ? fr : en);

  useEffect(() => {
    if (!isToolsOpen || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsToolsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isToolsOpen]);

  const basePath = getCanonicalBasePath(
    activePath || (typeof window !== 'undefined' ? window.location.pathname : '/')
  );

  const isHomeActive = currentView ? currentView === 'landing' : basePath === '/';
  const isToolsActive =
    isToolsOpen ||
    (!currentView &&
      (basePath.startsWith('/one-bag-every-airline') ||
        basePath.startsWith('/baggage-fee-calculator') ||
        basePath.startsWith('/carry-on-checker') ||
        basePath.startsWith('/personal-item-checker') ||
        basePath.startsWith('/tsa-liquids-checker') ||
        basePath.startsWith('/entry-requirements') ||
        basePath.startsWith('/cash-or-card') ||
        basePath.startsWith('/airlines') ||
        basePath.startsWith('/outfit-calculator') ||
        basePath.startsWith('/packing-list-7-day') ||
        basePath.startsWith('/packing-list-apps-compared') ||
        basePath.startsWith('/cabin-intel') ||
        basePath.startsWith('/tare-weight')));
  const isTripActive = currentView === 'workspace' || currentView === 'dashboard' || basePath.startsWith('/dashboard');

  const corePillars = NAV_PILLAR_GROUPS.filter((g) => g.id !== 'plan');
  const planPillar = NAV_PILLAR_GROUPS.find((g) => g.id === 'plan');

  const itemClass = (active: boolean) =>
    `flex-1 min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-purple-500 ${
      active
        ? 'text-purple-700 dark:text-purple-300'
        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
    }`;

  const renderLinkOrButton = (
    key: string,
    label: string,
    icon: React.ReactNode,
    active: boolean,
    href: string,
    onClick?: () => void,
    extraProps?: React.ButtonHTMLAttributes<HTMLButtonElement>
  ) => {
    if (onClick) {
      return (
        <button
          key={key}
          type="button"
          onClick={onClick}
          aria-current={active && !isToolsOpen ? 'page' : undefined}
          className={`${itemClass(active)} cursor-pointer`}
          {...extraProps}
        >
          {icon}
          <span className="truncate max-w-full px-1">{label}</span>
        </button>
      );
    }
    return (
      <a
        key={key}
        href={href}
        aria-current={active ? 'page' : undefined}
        className={itemClass(active)}
      >
        {icon}
        <span className="truncate max-w-full px-1">{label}</span>
      </a>
    );
  };

  return (
    <>
      <nav
        aria-label={pick('Mobile quick navigation', 'Navigation rapide mobile', '底部快捷导航')}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] safe-area-pb no-print"
      >
        <div className="flex items-stretch justify-around h-14 px-1">
          {renderLinkOrButton(
            'home',
            pick('Home', 'Accueil', '首页'),
            <Home className="w-5 h-5" strokeWidth={isHomeActive && !isToolsOpen ? 2.4 : 1.9} />,
            isHomeActive && !isToolsOpen,
            lPath('/'),
            onOpenHome
              ? () => {
                  setIsToolsOpen(false);
                  onOpenHome();
                }
              : undefined
          )}
          {renderLinkOrButton(
            'tools',
            pick('Tools', 'Outils', '工具'),
            <Wrench className="w-5 h-5" strokeWidth={isToolsActive ? 2.4 : 1.9} />,
            isToolsActive,
            lPath('/one-bag-every-airline/'),
            () => {
              if (onOpenTools) {
                onOpenTools();
                return;
              }
              setIsToolsOpen((prev) => !prev);
            },
            {
              'aria-expanded': isToolsOpen,
              'aria-controls': 'mobile-tools-index-sheet'
            }
          )}
          {renderLinkOrButton(
            'trip',
            pick('Trip', 'Voyage', '行程'),
            <Briefcase className="w-5 h-5" strokeWidth={isTripActive && !isToolsOpen ? 2.4 : 1.9} />,
            isTripActive && !isToolsOpen,
            lPath('/dashboard/'),
            onOpenTrips
              ? () => {
                  setIsToolsOpen(false);
                  onOpenTrips();
                }
              : undefined
          )}
          {renderLinkOrButton(
            'wallet',
            pick('Wallet', 'Portef.', '证件夹'),
            <Wallet className="w-5 h-5" strokeWidth={1.9} />,
            false,
            lPath('/dashboard/?open=wallet'),
            onOpenWallet
              ? () => {
                  setIsToolsOpen(false);
                  onOpenWallet();
                }
              : undefined
          )}
          {renderLinkOrButton(
            'account',
            pick('Account', 'Compte', '账户'),
            <User className="w-5 h-5" strokeWidth={1.9} />,
            false,
            lPath('/?action=login'),
            onOpenAccount
              ? () => {
                  setIsToolsOpen(false);
                  onOpenAccount();
                }
              : undefined
          )}
        </div>
      </nav>

      {/* Slide-up Tools Index Sheet (3 core pillars, One Bag first) */}
      {isToolsOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id="mobile-tools-index-sheet"
            className="md:hidden fixed inset-0 z-[99985] flex flex-col justify-end"
            role="dialog"
            aria-modal="true"
            aria-label={pick('All travel tools', 'Tous les outils voyage', '全部出行工具')}
          >
            <div
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setIsToolsOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 max-h-[82vh] bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
                <div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white">
                    {pick('Travel Tools', 'Outils voyage', '出行工具索引')}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {pick(
                      'Baggage Checks · Customs & Entry · Money (Cash or No Cash)',
                      'Vérifications bagages · Douanes et entrée · Argent',
                      '行李核查 · 海关与入境 · 支付（现金或刷卡）'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsToolsOpen(false)}
                  aria-label={pick('Close tools sheet', 'Fermer les outils', '关闭工具菜单')}
                  className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5 pb-8 overscroll-contain">
                {corePillars.map((pillar) => (
                  <section key={pillar.id} className="space-y-2">
                    <div>
                      <h3 className="text-[11px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400">
                        {pick(pillar.label.en, pillar.label.fr, pillar.label.zh)}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {pick(pillar.shortDesc.en, pillar.shortDesc.fr, pillar.shortDesc.zh)}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      {pillar.items.map((item) => {
                        const targetHref = lPath(item.href || '/');
                        const isOneBag = item.id === 'one-bag-every-airline';
                        return (
                          <a
                            key={item.id}
                            href={targetHref}
                            onClick={() => setIsToolsOpen(false)}
                            className={`min-h-[48px] px-3 py-2.5 rounded-xl flex items-center gap-3 border transition-colors ${
                              isOneBag
                                ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-200 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-950/70'
                                : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            {renderToolIcon(item.iconKey)}
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                <span className="truncate">
                                  {pick(item.label.en, item.label.fr, item.label.zh)}
                                </span>
                                {item.isNew && (
                                  <span className="text-[10px] font-black uppercase text-purple-700 dark:text-purple-300 shrink-0">
                                    {pick('New', 'Nouveau', '新')}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {pick(item.desc.en, item.desc.fr, item.desc.zh)}
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  </section>
                ))}

                {planPillar && (
                  <section className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      {pick(planPillar.label.en, planPillar.label.fr, planPillar.label.zh)}
                    </h3>
                    <div className="grid grid-cols-1 gap-1.5">
                      {planPillar.items
                        .filter((i) => !i.action)
                        .map((item) => (
                          <a
                            key={item.id}
                            href={lPath(item.href || '/')}
                            onClick={() => setIsToolsOpen(false)}
                            className="min-h-[44px] px-3 py-2 rounded-xl flex items-center gap-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                          >
                            {renderToolIcon(item.iconKey)}
                            <span className="text-xs font-semibold text-slate-900 dark:text-white flex-1 truncate">
                              {pick(item.label.en, item.label.fr, item.label.zh)}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </a>
                        ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

