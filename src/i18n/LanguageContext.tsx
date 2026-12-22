import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import {
  AppLang,
  LANG_STORAGE_KEY,
  detectLangFromPath,
  localizePath,
  pickLang,
  stripLangPrefix
} from './config';

interface LanguageContextValue {
  lang: AppLang;
  isFr: boolean;
  isZh: boolean;
  pick: <T>(en: T, fr: T, zh: T) => T;
  lPath: (rawPath: string) => string;
  getSwitchHref: (targetLang: AppLang) => string;
  switchLanguage: (targetLang: AppLang) => void;
  setPreferredLang: (targetLang: AppLang) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function resolveInitialLang(): AppLang {
  if (typeof window === 'undefined') return 'en-CA';
  const pathLang = detectLangFromPath(window.location.pathname);
  if (pathLang === 'fr-CA' || pathLang === 'zh-Hans') {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, pathLang);
    } catch {}
    return pathLang;
  }
  return 'en-CA';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<AppLang>(resolveInitialLang);

  useEffect(() => {
    const syncFromUrl = () => {
      const next = detectLangFromPath(window.location.pathname);
      setLang(next);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, next);
      } catch {}
    };
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setPreferredLang = useCallback((targetLang: AppLang) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, targetLang);
    } catch {}
  }, []);

  const pick = useCallback(
    <T,>(en: T, fr: T, zh: T): T => pickLang(lang, en, fr, zh),
    [lang]
  );

  const lPath = useCallback(
    (rawPath: string) => localizePath(rawPath, lang),
    [lang]
  );

  const getSwitchHref = useCallback((targetLang: AppLang) => {
    if (typeof window === 'undefined') {
      if (targetLang === 'fr-CA') return '/fr/';
      if (targetLang === 'zh-Hans') return '/zh/';
      return '/';
    }
    const base = stripLangPrefix(window.location.pathname);
    const fullWithQuery = `${base}${window.location.search}${window.location.hash}`;
    return localizePath(fullWithQuery, targetLang);
  }, []);

  const switchLanguage = useCallback(
    (targetLang: AppLang) => {
      setPreferredLang(targetLang);
      if (typeof window === 'undefined') return;
      const targetHref = getSwitchHref(targetLang);
      if (window.location.pathname + window.location.search + window.location.hash !== targetHref) {
        window.location.assign(targetHref);
      } else {
        setLang(targetLang);
      }
    },
    [getSwitchHref, setPreferredLang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isFr: lang === 'fr-CA',
        isZh: lang === 'zh-Hans',
        pick,
        lPath,
        getSwitchHref,
        switchLanguage,
        setPreferredLang
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (ctx) return ctx;
  const fallbackLang: AppLang =
    typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA';
  return {
    lang: fallbackLang,
    isFr: fallbackLang === 'fr-CA',
    isZh: fallbackLang === 'zh-Hans',
    pick: <T,>(en: T, fr: T, zh: T) => pickLang(fallbackLang, en, fr, zh),
    lPath: (rawPath: string) => localizePath(rawPath, fallbackLang),
    getSwitchHref: (targetLang: AppLang) => {
      if (typeof window === 'undefined') {
        if (targetLang === 'fr-CA') return '/fr/';
        if (targetLang === 'zh-Hans') return '/zh/';
        return '/';
      }
      const base = stripLangPrefix(window.location.pathname);
      return localizePath(`${base}${window.location.search}${window.location.hash}`, targetLang);
    },
    switchLanguage: (targetLang: AppLang) => {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, targetLang);
      } catch {}
      if (typeof window !== 'undefined') {
        const base = stripLangPrefix(window.location.pathname);
        window.location.assign(
          localizePath(`${base}${window.location.search}${window.location.hash}`, targetLang)
        );
      }
    },
    setPreferredLang: (targetLang: AppLang) => {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, targetLang);
      } catch {}
    }
  };
}

export const useLanguageOptional = useLanguage;

interface LanguageSwitcherProps {
  variant?: 'header' | 'mobile' | 'footer';
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'header',
  className = ''
}) => {
  const { lang, getSwitchHref, setPreferredLang } = useLanguage();
  const enHref = getSwitchHref('en-CA');
  const frHref = getSwitchHref('fr-CA');
  const zhHref = getSwitchHref('zh-Hans');

  if (variant === 'footer') {
    return (
      <div
        className={`inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold ${className}`}
        aria-label={
          lang === 'fr-CA'
            ? 'Sélecteur de langue'
            : lang === 'zh-Hans'
              ? '语言切换'
              : 'Language switcher'
        }
      >
        <Globe className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
        <a
          href={enHref}
          hrefLang="en-CA"
          lang="en-CA"
          onClick={() => setPreferredLang('en-CA')}
          aria-current={lang === 'en-CA' ? 'true' : undefined}
          className={`px-1.5 py-0.5 rounded-md transition-colors ${
            lang === 'en-CA'
              ? 'bg-purple-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-300'
          }`}
        >
          English
        </a>
        <span className="text-slate-300 dark:text-slate-700">/</span>
        <a
          href={frHref}
          hrefLang="fr-CA"
          lang="fr-CA"
          onClick={() => setPreferredLang('fr-CA')}
          aria-current={lang === 'fr-CA' ? 'true' : undefined}
          className={`px-1.5 py-0.5 rounded-md transition-colors ${
            lang === 'fr-CA'
              ? 'bg-purple-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-300'
          }`}
        >
          Français
        </a>
        <span className="text-slate-300 dark:text-slate-700">/</span>
        <a
          href={zhHref}
          hrefLang="zh-Hans"
          lang="zh-Hans"
          onClick={() => setPreferredLang('zh-Hans')}
          aria-current={lang === 'zh-Hans' ? 'true' : undefined}
          className={`px-1.5 py-0.5 rounded-md transition-colors ${
            lang === 'zh-Hans'
              ? 'bg-purple-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-300'
          }`}
        >
          简体中文
        </a>
      </div>
    );
  }

  if (variant === 'mobile') {
    return (
      <div
        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold ${className}`}
        aria-label={
          lang === 'fr-CA' ? 'Langue' : lang === 'zh-Hans' ? '语言' : 'Language'
        }
      >
        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <Globe className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
          <span>{lang === 'fr-CA' ? 'Langue' : lang === 'zh-Hans' ? '语言' : 'Language'}</span>
        </span>
        <div className="inline-flex items-center gap-1">
          <a
            href={enHref}
            hrefLang="en-CA"
            lang="en-CA"
            onClick={() => setPreferredLang('en-CA')}
            aria-current={lang === 'en-CA' ? 'true' : undefined}
            className={`px-2 py-1 rounded-lg transition-colors ${
              lang === 'en-CA'
                ? 'bg-purple-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-700'
            }`}
          >
            EN
          </a>
          <a
            href={frHref}
            hrefLang="fr-CA"
            lang="fr-CA"
            onClick={() => setPreferredLang('fr-CA')}
            aria-current={lang === 'fr-CA' ? 'true' : undefined}
            className={`px-2 py-1 rounded-lg transition-colors ${
              lang === 'fr-CA'
                ? 'bg-purple-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-700'
            }`}
          >
            FR
          </a>
          <a
            href={zhHref}
            hrefLang="zh-Hans"
            lang="zh-Hans"
            onClick={() => setPreferredLang('zh-Hans')}
            aria-current={lang === 'zh-Hans' ? 'true' : undefined}
            className={`px-2 py-1 rounded-lg transition-colors whitespace-nowrap ${
              lang === 'zh-Hans'
                ? 'bg-purple-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-700'
            }`}
          >
            中文
          </a>
        </div>
      </div>
    );
  }

  return <HeaderLanguageDropdown className={className} />;
};

const HeaderLanguageDropdown: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { lang, getSwitchHref, setPreferredLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const hasDisplayUtility = /(?:^|\s)(?:hidden|block|flex|inline-flex|grid|inline-block)\b/.test(className);
  const currentCode = lang === 'fr-CA' ? 'FR' : lang === 'zh-Hans' ? '中文' : 'EN';
  const ariaLabel =
    lang === 'fr-CA'
      ? 'Changer de langue'
      : lang === 'zh-Hans'
        ? '切换语言'
        : 'Switch language';

  const options: { code: AppLang; label: string; short: string; title: string }[] = [
    { code: 'en-CA', label: 'English', short: 'EN', title: 'English (Canada)' },
    { code: 'fr-CA', label: 'Français', short: 'FR', title: 'Français (Québec / Canada)' },
    { code: 'zh-Hans', label: '简体中文', short: '中文', title: '简体中文 (Simplified Chinese)' }
  ];

  return (
    <div
      ref={containerRef}
      className={`relative ${hasDisplayUtility ? '' : 'inline-flex '}items-center shrink-0 ${className}`.trim()}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        title={ariaLabel}
        className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
        <span>{currentCode}</span>
        <ChevronDown
          className={`w-3 h-3 text-slate-500 dark:text-slate-400 transition-transform shrink-0 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={ariaLabel}
          className="absolute right-0 top-full mt-1.5 w-40 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg py-1 z-[80]"
        >
          {options.map((opt) => {
            const active = lang === opt.code;
            return (
              <a
                key={opt.code}
                href={getSwitchHref(opt.code)}
                hrefLang={opt.code}
                lang={opt.code}
                role="menuitem"
                title={opt.title}
                aria-current={active ? 'true' : undefined}
                onClick={() => {
                  setPreferredLang(opt.code);
                  setOpen(false);
                }}
                className={`flex items-center justify-between gap-2 px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>{opt.label}</span>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
                    {opt.short}
                  </span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-purple-700 dark:text-purple-400 shrink-0" />}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};
