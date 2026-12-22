import React from 'react';
import { Home, Wrench, Briefcase, Wallet, User } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getCanonicalBasePath } from '../i18n/config';

export interface MobileBottomNavProps {
  activePath?: string;
  currentView?: 'landing' | 'dashboard' | 'workspace';
  onOpenHome?: () => void;
  onOpenTools?: () => void;
  onOpenTrips?: () => void;
  onOpenWallet?: () => void;
  onOpenAccount?: () => void;
}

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
  const basePath = getCanonicalBasePath(
    activePath || (typeof window !== 'undefined' ? window.location.pathname : '/')
  );

  const isHomeActive = currentView ? currentView === 'landing' : basePath === '/';
  const isToolsActive =
    !currentView &&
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
      basePath.startsWith('/cabin-intel') ||
      basePath.startsWith('/tare-weight'));
  const isTripActive = currentView === 'workspace' || currentView === 'dashboard' || basePath.startsWith('/dashboard');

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
    onClick?: () => void
  ) => {
    if (onClick) {
      return (
        <button
          key={key}
          type="button"
          onClick={onClick}
          aria-current={active ? 'page' : undefined}
          className={`${itemClass(active)} cursor-pointer`}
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
    <nav
      aria-label={isZh ? '底部快捷导航' : isFr ? 'Navigation rapide mobile' : 'Mobile quick navigation'}
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] safe-area-pb no-print"
    >
      <div className="flex items-stretch justify-around h-14 px-1">
        {renderLinkOrButton(
          'home',
          isZh ? '首页' : isFr ? 'Accueil' : 'Home',
          <Home className="w-5 h-5" strokeWidth={isHomeActive ? 2.4 : 1.9} />,
          isHomeActive,
          lPath('/'),
          onOpenHome
        )}
        {renderLinkOrButton(
          'tools',
          isZh ? '工具' : isFr ? 'Outils' : 'Tools',
          <Wrench className="w-5 h-5" strokeWidth={isToolsActive ? 2.4 : 1.9} />,
          isToolsActive,
          lPath('/one-bag-every-airline/'),
          onOpenTools
        )}
        {renderLinkOrButton(
          'trip',
          isZh ? '行程' : isFr ? 'Voyage' : 'Trip',
          <Briefcase className="w-5 h-5" strokeWidth={isTripActive ? 2.4 : 1.9} />,
          isTripActive,
          lPath('/dashboard/'),
          onOpenTrips
        )}
        {renderLinkOrButton(
          'wallet',
          isZh ? '证件夹' : isFr ? 'Portef.' : 'Wallet',
          <Wallet className="w-5 h-5" strokeWidth={1.9} />,
          false,
          lPath('/dashboard/?open=wallet'),
          onOpenWallet
        )}
        {renderLinkOrButton(
          'account',
          isZh ? '账户' : isFr ? 'Compte' : 'Account',
          <User className="w-5 h-5" strokeWidth={1.9} />,
          false,
          lPath('/?action=login'),
          onOpenAccount
        )}
      </div>
    </nav>
  );
};
