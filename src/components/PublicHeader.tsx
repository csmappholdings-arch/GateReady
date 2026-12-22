// PROTECTED — do not modify except under the Protected Code Rule (see PROTECTED.md).
import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  ArrowRight,
  LogIn,
  LayoutDashboard,
  Luggage,
  ChevronDown,
  Calculator,
  Briefcase,
  Droplets,
  Plane,
  Scale,
  ShieldCheck,
  Wallet,
  Plus,
  CheckCircle2,
  Shirt,
  CalendarDays,
  GitCompare,
  HelpCircle,
  Zap,
  Globe
} from 'lucide-react';
import { useAuthOptional } from '../context/AuthContext';
import { useLanguage, LanguageSwitcher } from '../i18n/LanguageContext';
import { getCanonicalBasePath } from '../i18n/config';
import { NAV_PILLAR_GROUPS, NavLinkItem, NavPillarId } from '../data/navPillars';

export interface PublicHeaderProps {
  /** Optional current pathname to highlight active link */
  activePath?: string;
  /** Optional primary action button on right (e.g., on Airline Guide or Calculator pages) */
  rightAction?: React.ReactNode;
}

function renderNavIcon(iconKey: NavLinkItem['iconKey'], className = 'w-4 h-4 shrink-0') {
  switch (iconKey) {
    case 'one_bag':
      return <Luggage className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'carry_on':
      return <Briefcase className={className} />;
    case 'personal_item':
      return <Briefcase className={className} />;
    case 'liquids':
      return <Droplets className={className} />;
    case 'airlines':
      return <Plane className={className} />;
    case 'tare':
      return <Scale className={className} />;
    case 'cabin':
      return <Plane className={className} />;
    case 'entry':
      return <ShieldCheck className={className} />;
    case 'money':
      return <Wallet className={className} />;
    case 'create_trip':
      return <Plus className={className} />;
    case 'dashboard':
      return <LayoutDashboard className={className} />;
    case 'wallet':
      return <Wallet className={className} />;
    case 'packing':
      return <CheckCircle2 className={className} />;
    case 'outfit':
      return <Shirt className={className} />;
    case 'seven_day':
      return <CalendarDays className={className} />;
    case 'compared':
      return <GitCompare className={className} />;
    case 'how_it_works':
      return <Zap className={className} />;
    case 'faq':
      return <HelpCircle className={className} />;
    default:
      return <Globe className={className} />;
  }
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({ activePath, rightAction }) => {
  const auth = useAuthOptional();
  const { isFr, isZh, lPath } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDesktopMenu, setOpenDesktopMenu] = useState<NavPillarId | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<Record<NavPillarId, boolean>>({
    baggage: true,
    entry: true,
    money: false,
    plan: false
  });
  const [cachedSignedIn, setCachedSignedIn] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  const pick = (en: string, fr: string, zh: string) => (isZh ? zh : isFr ? fr : en);

  const resolvedPath = getCanonicalBasePath(
    activePath || (typeof window !== 'undefined' ? window.location.pathname : '/')
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem('gateready_cached_auth_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.uid) {
          setCachedSignedIn(true);
          return;
        }
      }
      setCachedSignedIn(false);
    } catch {
      setCachedSignedIn(false);
    }
  }, [auth?.user]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDesktopMenu(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDesktopMenu(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const isSignedIn = Boolean(auth?.user || auth?.hasCachedAuth || cachedSignedIn);
  const brandLabel = pick(
    'GateReady – Public homepage',
    'GateReady – Page d’accueil publique',
    'GateReady – 公开首页'
  );

  const isGroupActive = (groupId: NavPillarId) => {
    const group = NAV_PILLAR_GROUPS.find((g) => g.id === groupId);
    if (!group) return false;
    return group.items.some((item) => item.href && resolvedPath === getCanonicalBasePath(item.href));
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800 shadow-2xs transition-colors">
      <div
        ref={navRef}
        className="max-w-[1550px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4"
      >
        {/* Left: GateReady Brand */}
        <div className="flex items-center gap-3 sm:gap-6 min-w-0">
          <a
            href={lPath('/')}
            aria-label={brandLabel}
            title={brandLabel}
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 rounded-xl focus-visible:outline-2 focus-visible:outline-purple-500 min-h-[44px]"
          >
            <div className="w-8 h-8 rounded-xl bg-purple-700 flex items-center justify-center text-white shadow-xs shrink-0">
              <Luggage className="w-4 h-4" />
            </div>
            <div className="flex items-baseline tracking-tight">
              <span className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
                Gate<span className="text-purple-700 dark:text-purple-400">Ready</span>
              </span>
              <span className="font-extrabold text-xs text-purple-700 dark:text-purple-400 ml-0.5">.ca</span>
            </div>
          </a>

          {/* Primary Desktop Pillar Navigation */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label={pick('Public site navigation', 'Navigation du site public', '公开网站导航')}
          >
            {NAV_PILLAR_GROUPS.map((group) => {
              const active = isGroupActive(group.id);
              const isSingleDirect = Boolean(group.directHref && group.items.length === 1);
              if (isSingleDirect && group.directHref) {
                return (
                  <a
                    key={group.id}
                    href={lPath(group.directHref)}
                    aria-current={active ? 'page' : undefined}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap min-h-[38px] inline-flex items-center ${
                      active
                        ? 'bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300'
                        : 'text-slate-700 dark:text-slate-200 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {pick(group.label.en, group.label.fr, group.label.zh)}
                  </a>
                );
              }

              const open = openDesktopMenu === group.id;
              return (
                <div key={group.id} className="relative">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenDesktopMenu((prev) => (prev === group.id ? null : group.id))}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer min-h-[38px] inline-flex items-center gap-1 ${
                      active || open
                        ? 'bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300'
                        : 'text-slate-700 dark:text-slate-200 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{pick(group.label.en, group.label.fr, group.label.zh)}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>

                  {open && (
                    <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-700 p-2 z-50">
                      <div className="space-y-0.5">
                        {group.items.map((item) => {
                          const target = lPath(item.href || '/');
                          const itemActive = item.href ? resolvedPath === getCanonicalBasePath(item.href) : false;
                          return (
                            <a
                              key={item.id}
                              href={target}
                              onClick={() => setOpenDesktopMenu(null)}
                              className={`flex items-start gap-2.5 p-2.5 rounded-xl transition-colors ${
                                item.featured
                                  ? 'bg-purple-50/80 dark:bg-purple-950/40 hover:bg-purple-100/80 dark:hover:bg-purple-950/70 border border-purple-200/80 dark:border-purple-800/70'
                                  : itemActive
                                    ? 'bg-slate-100 dark:bg-slate-800 text-purple-700 dark:text-purple-300'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              <span
                                className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                                  item.featured
                                    ? 'bg-purple-700 text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {renderNavIcon(item.iconKey, 'w-3.5 h-3.5')}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                                    {pick(item.label.en, item.label.fr, item.label.zh)}
                                  </span>
                                  {item.isNew && (
                                    <span className="text-[10px] font-black uppercase tracking-wide text-purple-700 dark:text-purple-300">
                                      {pick('New', 'Nouveau', '新')}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                                  {pick(item.desc.en, item.desc.fr, item.desc.zh)}
                                </p>
                              </div>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <a
              href={lPath('/pricing/')}
              aria-current={resolvedPath === '/pricing' ? 'page' : undefined}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap min-h-[38px] inline-flex items-center ${
                resolvedPath === '/pricing'
                  ? 'bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300'
                  : 'text-slate-700 dark:text-slate-200 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {pick('Pricing', 'Tarifs', '定价')}
            </a>
          </nav>
        </div>

        {/* Right: Language Switcher, Auth / Open App & Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {rightAction && <div className="hidden sm:flex items-center">{rightAction}</div>}

          <LanguageSwitcher variant="header" className="hidden min-[480px]:inline-flex" />

          {isSignedIn ? (
            <a
              href={lPath('/dashboard/')}
              className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{pick('Open App', 'Ouvrir l’appli', '打开应用')}</span>
            </a>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <a
                href={lPath('/?action=login')}
                className="hidden sm:inline-flex h-10 px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-purple-400 text-slate-700 dark:text-slate-200 hover:text-purple-700 font-bold text-xs items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{pick('Log In', 'Connexion', '登录')}</span>
              </a>
              <a
                href={lPath('/?action=new_trip&mode=PLANE')}
                className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <span>{pick('Plan Trip', 'Créer', '规划行程')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen
                ? pick('Close navigation menu', 'Fermer le menu de navigation', '关闭导航菜单')
                : pick('Open navigation menu', 'Ouvrir le menu de navigation', '打开导航菜单')
            }
            aria-expanded={mobileMenuOpen}
            className="lg:hidden w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label={pick('Mobile navigation', 'Navigation mobile', '移动端导航')}
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 pb-24 space-y-2.5 shadow-lg max-h-[80vh] overflow-y-auto"
        >
          <LanguageSwitcher variant="mobile" className="mb-1" />

          {/* Featured direct access at top: One Bag + Entry Requirements */}
          <div className="grid grid-cols-1 gap-2">
            <a
              href={lPath('/one-bag-every-airline/')}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 text-slate-900 dark:text-slate-100 min-h-[48px]"
            >
              <span className="w-8 h-8 rounded-lg bg-purple-700 text-white flex items-center justify-center shrink-0">
                <Luggage className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-black flex items-center gap-1.5">
                  <span>{pick('One Bag, Every Airline', 'Un sac, toutes les compagnies', '一包测全球航司')}</span>
                  <span className="text-[10px] font-black uppercase text-purple-700 dark:text-purple-300">
                    {pick('New', 'Nouveau', '新')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                  {pick('Check 75 active + 1 archived airlines', '75 actives + 1 archivée', '测遍 75 家在营 + 1 份归档航司')}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-purple-700 dark:text-purple-300 shrink-0" />
            </a>

            <a
              href={lPath('/entry-requirements/')}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 min-h-[48px]"
            >
              <span className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-black">
                  {pick('Entry Requirements & Forms', 'Conditions d’entrée et formulaires', '入境要求与电子申报表')}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                  {pick('TWAC, TDAC, MDAC, ESTA & passport rules', 'TWAC, TDAC, MDAC, ESTA et passeport', 'TWAC、TDAC、MDAC、ESTA 及护照规则')}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </a>
          </div>

          {/* Pillar Accordions */}
          {NAV_PILLAR_GROUPS.map((group) => {
            const expanded = mobileExpanded[group.id];
            return (
              <div key={group.id} className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() =>
                    setMobileExpanded((prev) => ({ ...prev, [group.id]: !prev[group.id] }))
                  }
                  className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs font-black text-slate-900 dark:text-slate-100 min-h-[44px] cursor-pointer"
                >
                  <span>{pick(group.label.en, group.label.fr, group.label.zh)}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
                {expanded && (
                  <div className="p-1.5 space-y-0.5 bg-white dark:bg-slate-900">
                    {group.items.map((item) => (
                      <a
                        key={item.id}
                        href={lPath(item.href || '/')}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[44px]"
                      >
                        <span className="text-slate-500 dark:text-slate-400">{renderNavIcon(item.iconKey)}</span>
                        <span className="flex-1 truncate">{pick(item.label.en, item.label.fr, item.label.zh)}</span>
                        {item.isNew && (
                          <span className="text-[10px] font-black uppercase text-purple-700 dark:text-purple-300">
                            {pick('New', 'Nouveau', '新')}
                          </span>
                        )}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex items-center gap-2 pt-1">
            <a
              href={lPath('/pricing/')}
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 h-11 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs inline-flex items-center justify-center"
            >
              {pick('Pricing', 'Tarifs', '定价')}
            </a>
            <a
              href={lPath('/faq/')}
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 h-11 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs inline-flex items-center justify-center"
            >
              {pick('FAQ', 'FAQ', '常见问题')}
            </a>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex gap-2">
            {isSignedIn ? (
              <a
                href={lPath('/dashboard/')}
                className="flex-1 h-11 px-4 rounded-xl bg-purple-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>{pick('Open App', 'Ouvrir l’appli', '打开应用')}</span>
              </a>
            ) : (
              <>
                <a
                  href={lPath('/?action=login')}
                  className="flex-1 h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs inline-flex items-center justify-center gap-1.5"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{pick('Log In', 'Connexion', '登录')}</span>
                </a>
                <a
                  href={lPath('/?action=new_trip&mode=PLANE')}
                  className="flex-1 h-11 px-4 rounded-xl bg-purple-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5"
                >
                  <span>{pick('Plan Trip', 'Créer', '规划行程')}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
