import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { AppLang, detectLangFromPath, LANG_STORAGE_KEY } from '../i18n/config';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('GateReady ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let lang: AppLang = 'en-CA';
      if (typeof window !== 'undefined') {
        const pathLang = detectLangFromPath(window.location.pathname);
        if (pathLang) {
          lang = pathLang;
        } else {
          try {
            const saved = localStorage.getItem(LANG_STORAGE_KEY);
            if (saved === 'fr-CA' || saved === 'zh-Hans' || saved === 'en-CA') {
              lang = saved;
            }
          } catch {}
        }
      }
      const isFr = lang === 'fr-CA';
      const isZh = lang === 'zh-Hans';
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white flex items-center justify-center p-6 transition-colors">
          <div className="max-w-md w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-purple-500/30 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto border border-rose-200 dark:border-rose-500/30">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              {isZh ? '出现了一点问题' : isFr ? 'Une erreur est survenue' : 'Something went wrong'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isZh
                ? '您的行程和行李清单已安全保存。请刷新页面以继续打包。'
                : isFr
                  ? 'Vos voyages et listes d’emballage sont enregistrés en lieu sûr. Rechargez la page pour continuer.'
                  : 'Your trips and packing lists are safely saved. Reload the session to continue packing.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isZh ? '重新加载 GateReady' : isFr ? 'Recharger GateReady' : 'Reload GateReady'}</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
