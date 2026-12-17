import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { usePacking } from '../context/PackingContext';
import { Smartphone, CloudCheck, X, Sparkles, Mail } from 'lucide-react';
import { getCloudSyncLabel } from '../constants/uiLabels';

interface MobileSyncBannerProps {
  onOpenAccountModal?: () => void;
}

export const MobileSyncBanner: React.FC<MobileSyncBannerProps> = ({ onOpenAccountModal }) => {
  const { user, cachedUser, hasCachedAuth, signIn, loading } = useAuth();
  const { lang, isFr, isZh } = useLanguage();
  const SYNC_BANNER_STORAGE_KEY = 'gateready_sync_banner_dismissed_v1';
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SYNC_BANNER_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(SYNC_BANNER_STORAGE_KEY, 'true');
    } catch {
      // Ignore
    }
  };

  if (dismissed || user || cachedUser || hasCachedAuth) {
    return null;
  }

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    try {
      await signIn();
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') return;
      if (onOpenAccountModal) {
        onOpenAccountModal();
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 text-white border-b border-purple-800/60 shadow-inner px-4 py-2.5 transition-all">
      <div className="w-full max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-purple-200">
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white tracking-tight flex items-center gap-1.5">
              <span>
                {isZh
                  ? '即将出发？在手机与电脑之间实时同步'
                  : isFr
                    ? 'Vous partez bientôt ? Synchronisez téléphone et ordinateur'
                    : 'Traveling soon? Sync across phone & laptop'}
              </span>
              <span className="hidden md:inline-block bg-purple-500/40 text-purple-200 text-[10px] font-bold px-1.5 py-0.2 rounded">
                {getCloudSyncLabel(lang)}
              </span>
            </p>
            <p className="text-[11px] text-purple-200/90 leading-tight">
              {isZh
                ? '登录即可在所有设备间安全备份打包清单、行李重量与航司行李额度。'
                : isFr
                  ? 'Connectez-vous pour sauvegarder vos listes, poids des bagages et franchises aériennes en toute sécurité sur tous vos appareils.'
                  : 'Sign in to back up packing checklists, baggage weights, and airline limits securely across your devices.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          <button
            onClick={handleGoogleSignIn}
            disabled={loading || isSigningIn}
            className="h-8 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer disabled:opacity-60"
          >
            {isSigningIn ? (
              <div className="w-3.5 h-3.5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>Google</span>
          </button>

          {onOpenAccountModal && (
            <button
              onClick={onOpenAccountModal}
              className="h-8 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Mail className="w-3 h-3 text-purple-200" />
              <span>{isZh ? '邮箱' : isFr ? 'Courriel' : 'Email'}</span>
            </button>
          )}
          
          <button
            onClick={handleDismiss}
            className="w-7 h-7 rounded-lg text-purple-300 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            aria-label={isZh ? '关闭横幅' : isFr ? 'Fermer la bannière' : 'Dismiss banner'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
