import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { 
  X, 
  Mail, 
  Lock, 
  User as UserIcon, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Smartphone, 
  Laptop, 
  Cloud, 
  Eye, 
  EyeOff,
  Sparkles,
  Copy,
  Check,
  ExternalLink,
  ShieldAlert,
  Gift
} from 'lucide-react';
import { trackAccountCreated } from '../lib/firebase';
import { trackEvent } from '../utils/analytics';
import { TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { TRIAL_TERMS_EXACT_ZH } from '../i18n/faqZh';
import { useLanguage } from '../i18n/LanguageContext';
import { getCloudSyncLabel } from '../constants/uiLabels';

interface AccountSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  origin?: 'save_gate' | 'header' | 'referral' | 'workspace_banner';
  initialEmail?: string;
  initialMode?: 'signin' | 'signup';
  onRegistrationSuccess?: () => void;
}

export const AccountSyncModal: React.FC<AccountSyncModalProps> = ({ 
  isOpen, 
  onClose, 
  origin, 
  initialEmail,
  initialMode,
  onRegistrationSuccess
}) => {
  const { user, signIn, signInWithGithub, signUpWithEmail, signInWithEmail, resetPassword, error, clearError } = useAuth();
  const { lang, isFr, isZh } = useLanguage();
  const pick = <T,>(en: T, fr: T, zh: T): T => (isZh ? zh : isFr ? fr : en);

  const getEffectiveInitialMode = (): 'signin' | 'signup' => {
    if (initialMode) return initialMode;
    if (origin === 'header') return 'signin';
    return 'signup';
  };

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(getEffectiveInitialMode);
  const [email, setEmail] = useState(initialEmail || '');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const [signupVerifySent, setSignupVerifySent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  // Sync mode and initialEmail when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(getEffectiveInitialMode());
      setLocalError(null);
      setForgotSuccess(false);
      clearError();
    }
  }, [isOpen, initialMode, origin]);

  // Sync initialEmail if prop changes
  useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, [initialEmail, isOpen]);

  // Current domain for troubleshooting
  const currentHostname = typeof window !== 'undefined' ? window.location.hostname : '';

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const getEffectiveOrigin = (): 'save_gate' | 'header' | 'referral' | 'workspace_banner' => {
    if (origin) return origin;
    try {
      if (localStorage.getItem('gateready_referred_by_code')) return 'referral';
    } catch {}
    return 'header';
  };

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    clearError();
    if (mode === 'signup') {
      trackEvent('registration_started', { method: 'google', origin: getEffectiveOrigin() });
    }
    setIsLoading(true);
    try {
      const res = await signIn();
      if (res?.isNewUser) {
        trackAccountCreated('google', getEffectiveOrigin());
        trackEvent('registration_completed', { method: 'google', origin: getEffectiveOrigin() });
        if (onRegistrationSuccess) {
          onRegistrationSuccess();
        } else if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('gateready:registration-success'));
        }
      }
      onClose();
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        if (err.code === 'auth/popup-blocked') {
          setLocalError(
            pick(
              'Sign-in popup was blocked by your browser. Please allow popups for this site, or use Email Sign-In below.',
              'La fenêtre de connexion a été bloquée par votre navigateur. Veuillez autoriser les fenêtres contextuelles pour ce site, ou utilisez la connexion par courriel ci-dessous.',
              '浏览器拦截了登录弹窗。请允许本站弹出窗口，或直接在下方使用电子邮箱登录。'
            )
          );
        } else if (err.code === 'auth/unauthorized-domain' || err?.message?.includes('unauthorized-domain')) {
          setLocalError(
            pick(
              `Domain "${currentHostname}" needs to be authorized in Firebase Console for Google OAuth. You can use Email Sign-In below immediately without any setup!`,
              `Le domaine « ${currentHostname} » doit être autorisé dans Firebase Console pour Google OAuth. Vous pouvez utiliser la connexion par courriel ci-dessous immédiatement sans configuration !`,
              `域名「${currentHostname}」需先在 Firebase Console 中获准使用 Google OAuth。您也可以直接在下方使用电子邮箱立即登录，无需额外配置！`
            )
          );
        } else {
          setLocalError(err.message || pick('Google sign-in failed', 'Échec de la connexion avec Google', 'Google 登录失败'));
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGithubSignIn = async () => {
    setLocalError(null);
    clearError();
    if (mode === 'signup') {
      trackEvent('registration_started', { method: 'github', origin: getEffectiveOrigin() });
    }
    setIsLoading(true);
    try {
      const res = await signInWithGithub();
      if (res?.isNewUser) {
        trackAccountCreated('github', getEffectiveOrigin());
        trackEvent('registration_completed', { method: 'github', origin: getEffectiveOrigin() });
        if (onRegistrationSuccess) {
          onRegistrationSuccess();
        } else if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('gateready:registration-success'));
        }
      }
      onClose();
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setLocalError(err.message || pick('GitHub sign-in failed', 'Échec de la connexion avec GitHub', 'GitHub 登录失败'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setLocalError(pick('Please enter a valid email address.', 'Veuillez entrer une adresse courriel valide.', '请输入有效的电子邮箱地址。'));
      return;
    }

    if (mode === 'forgot') {
      setIsLoading(true);
      setForgotSuccess(false);
      try {
        await resetPassword(trimmedEmail);
        setEmail(trimmedEmail);
        setForgotSuccess(true);
      } catch (err: any) {
        setForgotSuccess(false);
        setLocalError(err.message || pick('Failed to send reset link.', 'Échec de l’envoi du lien de réinitialisation.', '发送重置链接失败。'));
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (mode === 'signup' && !agreeTerms) {
      setLocalError(
        pick(
          'Please check the box to agree to the Terms of Service and Privacy Policy.',
          'Veuillez cocher la case pour accepter les Conditions d’utilisation et la Politique de confidentialité.',
          '请勾选同意《服务条款》和《隐私政策》。'
        )
      );
      return;
    }

    if (!password || password.length < 6) {
      setLocalError(pick('Password must be at least 6 characters long.', 'Le mot de passe doit contenir au moins 6 caractères.', '密码长度至少为 6 位。'));
      return;
    }

    setIsLoading(true);
    try {
      if (mode === 'signup') {
        trackEvent('registration_started', { method: 'email', origin: getEffectiveOrigin() });
        await signUpWithEmail(trimmedEmail, password, displayName);
        trackAccountCreated('email', getEffectiveOrigin());
        trackEvent('registration_completed', { method: 'email', origin: getEffectiveOrigin() });
        if (onRegistrationSuccess) {
          onRegistrationSuccess();
        } else if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('gateready:registration-success'));
        }
      } else {
        await signInWithEmail(trimmedEmail, password);
      }
      onClose();
    } catch (err: any) {
      setLocalError(err.message || pick('Authentication failed. Please check your credentials.', 'Échec de l’authentification. Veuillez vérifier vos identifiants.', '身份验证失败，请检查您的账号与密码。'));
    } finally {
      setIsLoading(false);
    }
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-[100020] overflow-y-auto p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200 flex items-center justify-center min-h-screen cursor-pointer"
      style={{ margin: 0 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="w-full max-w-md my-auto bg-white dark:bg-slate-900 rounded-3xl border border-purple-100 dark:border-purple-900/60 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] cursor-default relative z-[100021]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact, Clean Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white relative shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/20 hover:bg-white/35 active:bg-white/40 text-white flex items-center justify-center transition-all cursor-pointer shadow-md z-20"
            aria-label={pick('Close Account Window', 'Fermer la fenêtre de compte', '关闭账户窗口')}
            title={pick('Close (Esc)', 'Fermer (Échap)', '关闭 (Esc)')}
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>

          <div className="flex items-center gap-1.5 mb-1 pr-8">
            <Cloud className="w-4 h-4 text-purple-200" />
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-200">
              {getCloudSyncLabel(lang)}
            </span>
          </div>

          {getEffectiveOrigin() === 'referral' && (
            <div className="mb-2 p-2 rounded-xl bg-amber-400 text-purple-950 font-black text-xs flex items-center gap-2 shadow-sm animate-pulse">
              <Gift className="w-4 h-4 text-purple-900 shrink-0" />
              <span>
                {pick(
                  '🎁 Referral Active: 1 Free Month of Platinum (CA$4.99 value) will be applied upon account creation!',
                  '🎁 Parrainage actif : 1 mois gratuit de Platinum (valeur de 4,99 $ CA) sera appliqué à la création de votre compte !',
                  '🎁 推荐礼遇已激活：创建账户后将立即获赠 1 个月免费 Platinum（价值 CA$4.99）！'
                )}
              </span>
            </div>
          )}

          <h2 className="text-lg sm:text-xl font-black pr-8 leading-tight">
            {mode === 'signup' && pick('Your Next Trip Starts Here.', 'Votre prochain voyage commence ici.', '您的下一次旅程从这里开始。')}
            {mode === 'signin' && pick('Welcome Back, Traveler', 'Bon retour, voyageur', '欢迎回来，旅行者')}
            {mode === 'forgot' && pick('Reset Your Password', 'Réinitialiser votre mot de passe', '重置密码')}
          </h2>
          <p className="text-[11px] text-purple-100/90 mt-0.5 pr-6">
            {mode === 'signup'
              ? pick(
                  'Create your free GateReady account and start preparing for a smoother, more organized trip.',
                  'Créez votre compte GateReady gratuit et commencez à préparer un voyage plus fluide et mieux organisé.',
                  '创建您的免费 GateReady 账户，从容规划更顺畅、更有条理的出行准备。'
                )
              : pick(
                  'Access your packing checklists, luggage tare meters, and airline intelligence.',
                  'Accédez à vos listes d’emballage, indicateurs de poids à vide et guides des transporteurs.',
                  '访问您的行李打包清单、箱包皮重计量表与航司额度指南。'
                )}
          </p>
        </div>

        {/* Primary 1-Click Social Sign-In (Always Visible at Top) */}
        {mode !== 'forgot' && (
          <div className="p-4 pb-3 bg-purple-50/60 dark:bg-purple-950/30 border-b border-purple-100 dark:border-purple-900/40 shrink-0 space-y-2.5">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full h-11 px-4 rounded-xl border-2 border-purple-300 dark:border-purple-700/80 hover:border-purple-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-black flex items-center justify-center gap-2.5 transition-all shadow-xs hover:shadow-md active:scale-98 cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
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
              <span>{pick('Continue with Google', 'Continuer avec Google', '使用 Google 账号继续')}</span>
              <span className="text-[10px] font-black uppercase text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/60 px-2 py-0.5 rounded-full ml-auto">
                {getCloudSyncLabel(lang)}
              </span>
            </button>

            <div className="relative flex items-center justify-center pt-0.5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-purple-200/60 dark:border-purple-900/60" />
              </div>
              <span className="relative bg-purple-50/90 dark:bg-slate-900 px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {pick('or use email & password', 'ou utiliser courriel et mot de passe', '或使用邮箱与密码')}
              </span>
            </div>
          </div>
        )}

        {/* Scrollable Form Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 flex-1">
          {/* Mode Switch Tabs */}
          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setLocalError(null);
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {pick('Create Account', 'Créer un compte', '创建账户')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setLocalError(null);
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {pick('Sign In', 'Connexion', '登录')}
              </button>
            </div>
          )}

          {/* Detailed Error / Unauthorized Domain Troubleshooting Banner */}
          {(localError || error) && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200 space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <span className="font-semibold leading-relaxed">{localError || error}</span>
              </div>

              {/* If it's an unauthorized domain error, display specific fix steps */}
              {((localError || error)?.toLowerCase().includes('authorized domain') ||
                (localError || error)?.toLowerCase().includes('autorisé') ||
                (localError || error)?.toLowerCase().includes('not authorized') ||
                (localError || error)?.toLowerCase().includes('unauthorized-domain')) && (
                <div className="pt-2 border-t border-rose-200/80 dark:border-rose-900/60 text-[11px] space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setLocalError(null);
                    }}
                    className="w-full h-9 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{pick('Sign In with Email (Works Instantly)', 'Connexion par courriel (fonctionne instantanément)', '使用邮箱登录（立即可用）')}</span>
                  </button>

                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800">
                    <span className="font-mono text-purple-900 dark:text-purple-300 font-bold truncate text-[10px]">
                      {currentHostname || pick('current-domain', 'domaine-actuel', '当前域名')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (currentHostname) {
                          navigator.clipboard.writeText(currentHostname);
                          setCopiedDomain(true);
                          setTimeout(() => setCopiedDomain(false), 2000);
                        }
                      }}
                      className="px-2 py-1 rounded-lg bg-purple-100 dark:bg-purple-950 hover:bg-purple-200 text-purple-700 dark:text-purple-300 font-bold text-[10px] flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedDomain ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedDomain ? pick('Copied!', 'Copié !', '已复制！') : pick('Copy Domain', 'Copier le domaine', '复制域名')}</span>
                    </button>
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 leading-normal text-[10px]">
                    {isZh ? (
                      <>
                        <strong>要在此域名上启用 Google 登录：</strong>
                        <br />
                        1. 前往 <strong>Firebase Console</strong> → <strong>Authentication</strong> → <strong>Settings</strong>
                        <br />
                        2. 在 <strong>Authorized domains</strong> 下点击 <strong>Add domain</strong> 并粘贴 <code>{currentHostname || '当前域名'}</code>
                      </>
                    ) : isFr ? (
                      <>
                        <strong>Pour activer Google Sign-In sur ce domaine :</strong>
                        <br />
                        1. Allez dans <strong>Firebase Console</strong> → <strong>Authentication</strong> → <strong>Settings</strong>
                        <br />
                        2. Sous <strong>Domaines autorisés</strong>, cliquez sur <strong>Ajouter un domaine</strong> et collez <code>{currentHostname || 'ce domaine'}</code>
                      </>
                    ) : (
                      <>
                        <strong>To enable Google Sign-In on this domain:</strong>
                        <br />
                        1. Go to <strong>Firebase Console</strong> → <strong>Authentication</strong> → <strong>Settings</strong>
                        <br />
                        2. Under <strong>Authorized domains</strong>, click <strong>Add domain</strong> and paste <code>{currentHostname || 'this domain'}</code>
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Forgot Password Success Banner */}
          {forgotSuccess && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">
                  {pick('Reset Request Submitted', 'Demande de réinitialisation envoyée', '重置请求已提交')}
                </p>
                <p className="leading-relaxed text-[11px] text-emerald-800 dark:text-emerald-300">
                  {pick(
                    `If an email/password account exists for ${email.trim()}, a password reset email from noreply@gate-ready-prod.firebaseapp.com has been sent. Please check Spam/Junk if it does not appear within 2 minutes. If you signed up with Google or GitHub, use that sign-in button instead.`,
                    `Si un compte par courriel et mot de passe existe pour ${email.trim()}, un lien de réinitialisation de noreply@gate-ready-prod.firebaseapp.com vient d’être envoyé. Vérifiez vos courriels indésirables (pourriel). Si vous vous êtes inscrit avec Google ou GitHub, connectez-vous plutôt avec ce fournisseur.`,
                    `如果 ${email.trim()} 存在邮箱/密码账户，系统已从 noreply@gate-ready-prod.firebaseapp.com 发送密码重置邮件。若 2 分钟内未收到，请检查垃圾邮件箱。如果您此前通过 Google 或 GitHub 注册，请直接使用对应按钮登录。`
                  )}
                </p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  {pick('Your Name (Optional)', 'Votre nom (optionnel)', '您的姓名（选填）')}
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={pick('e.g. Alex Miller', 'ex. Camille Bouchard', '例如：张伟')}
                    className="w-full h-10 pl-9 pr-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                {pick('Email Address', 'Adresse courriel', '电子邮箱')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (forgotSuccess) setForgotSuccess(false);
                  }}
                  placeholder={pick('traveler@example.com', 'voyageur@exemple.com', 'traveler@example.com')}
                  className="w-full h-10 pl-9 pr-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                />
              </div>
              {mode === 'signup' && (
                <p className="text-[11px] text-purple-600 dark:text-purple-400 mt-1 font-medium">
                  {pick(
                    "We'll send a verification link to confirm your email.",
                    'Nous vous enverrons un lien de vérification pour confirmer votre adresse.',
                    '我们将发送验证链接以确认您的电子邮箱。'
                  )}
                </p>
              )}
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {pick('Password', 'Mot de passe', '密码')}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setLocalError(null);
                        setForgotSuccess(false);
                      }}
                      className="text-[11px] text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                    >
                      {pick('Forgot?', 'Oublié ?', '忘记密码？')}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={pick('At least 6 characters', 'Au moins 6 caractères', '至少 6 位字符')}
                    className="w-full h-10 pl-9 pr-9 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? pick('Hide password', 'Masquer le mot de passe', '隐藏密码')
                        : pick('Show password', 'Afficher le mot de passe', '显示密码')
                    }
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Item 10: Required Terms & Privacy Checkbox on Signup */}
            {mode === 'signup' && (
              <div className="pt-1">
                <label className="flex items-start gap-2.5 cursor-pointer text-[11px] text-slate-600 dark:text-slate-300 select-none">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    required
                    className="mt-0.5 w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-slate-300 dark:border-slate-700 cursor-pointer shrink-0"
                  />
                  <span>
                    {pick('I agree to the ', 'J’accepte les ', '我同意')}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowLegalModal('terms');
                      }}
                      className="text-purple-600 dark:text-purple-400 font-bold hover:underline cursor-pointer"
                    >
                      {pick('Terms of Service', 'Conditions d’utilisation', '《服务条款》')}
                    </button>
                    {pick(' and ', ' et la ', '与')}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowLegalModal('privacy');
                      }}
                      className="text-purple-600 dark:text-purple-400 font-bold hover:underline cursor-pointer"
                    >
                      {pick('Privacy Policy', 'Politique de confidentialité', '《隐私政策》')}
                    </button>
                    {isZh ? '' : '.'}
                  </span>
                </label>
              </div>
            )}

            {mode === 'signup' && (
              <div className="space-y-3 pt-1">
                {/* 6 Core Account Benefits */}
                <div className="p-3 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/50 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300 block">
                    {pick('Free Account Highlights:', 'Avantages du compte gratuit :', '免费账户权益亮点：')}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{pick('Save your trips', 'Sauvegarder vos voyages', '保存您的行程')}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{pick('Manage multiple suitcases', 'Gérer plusieurs valises', '管理多件行李箱')}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{pick('Track luggage weights', 'Suivre le poids des bagages', '实时追踪行李重量')}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{pick('Personalized packing lists', 'Listes d’emballage personnalisées', '个性化打包清单')}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{pick('Airline baggage restrictions', 'Règles de bagages des transporteurs', '航司行李限额查询')}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{pick('Keep travel info organized', 'Garder vos infos de voyage organisées', '井然有序保存出行信息')}</span>
                    </div>
                  </div>
                </div>

                {/* 7-Day Platinum Trial Explainer */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 to-purple-50 dark:from-amber-950/30 dark:to-purple-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-black text-amber-900 dark:text-amber-300 text-[11px] uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{pick('Includes 7-Day Full Platinum Trial', 'Comprend un essai complet Platinum de 7 jours', '内含 7 天完整 Platinum 试用')}</span>
                  </div>
                  <p className="text-[11px] text-slate-700 dark:text-slate-200 font-semibold leading-snug">
                    {pick(TRIAL_TERMS_EXACT, TRIAL_TERMS_EXACT_FR, TRIAL_TERMS_EXACT_ZH)}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    {pick(
                      'Unlocks all tiers for 7 days (unlimited trips & bags, empty suitcase tare deduction, Rebalance Bags, PDF manifests, QR tags, and family sync). All your trips stay safely preserved.',
                      'Débloque tous les niveaux pendant 7 jours (voyages et bagages illimités, déduction du poids à vide, rééquilibrage des bagages, manifestes PDF, étiquettes QR et synchro familiale). Tous vos voyages restent en sécurité.',
                      '可在 7 天内解锁全部方案功能（不限行程与行李、空箱自重扣除、智能重新分配行李、PDF 行李单、防丢二维码标签及家庭同步）。您的所有行程都会安全保留。'
                    )}
                  </p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || (mode === 'signup' && !agreeTerms)}
              className="w-full h-11 mt-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>
                    {mode === 'signup' && pick('Create Account & Sync', 'Créer un compte et synchroniser', '创建账户并同步')}
                    {mode === 'signin' && pick('Sign In to My Account', 'Se connecter à mon compte', '登录我的账户')}
                    {mode === 'forgot' && pick('Send Password Reset Link', 'Envoyer le lien de réinitialisation', '发送密码重置链接')}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setForgotSuccess(false);
                setLocalError(null);
              }}
              className="w-full text-center text-xs text-slate-500 hover:text-purple-600 dark:hover:text-purple-400 font-semibold cursor-pointer pt-2"
            >
              {pick('← Back to Sign In', '← Retour à la connexion', '← 返回登录')}
            </button>
          )}
        </div>

        {/* Inline Legal Modal Overlay (Terms / Privacy) */}
        {showLegalModal && (
          <div className="absolute inset-0 bg-white dark:bg-slate-900 z-50 flex flex-col p-5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {showLegalModal === 'terms'
                  ? pick('Terms of Service', 'Conditions d’utilisation', '服务条款')
                  : pick('Privacy Policy', 'Politique de confidentialité', '隐私政策')}
              </h3>
              <button
                type="button"
                onClick={() => setShowLegalModal(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-4 overflow-y-auto flex-1 space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {showLegalModal === 'terms' ? (
                isZh ? (
                  <>
                    <p><strong>服务概览：</strong>GateReady 提供行李重量估算、打包清单及航司行李额度参考信息。具体行李尺寸与政策可能因机票舱位、代码共享实际承运航司或机场值机人员的现场判断而有所不同。</p>
                    <p><strong>订阅与保障：</strong>付费方案（Silver CA$1.99/月、Gold CA$3.99/月、Platinum CA$4.99/月，均通过 Stripe 以加元 CAD 结算）可随时在 账户菜单 → 管理订阅（Stripe 账单管理门户）、Stripe 电子邮件收据或联系 csmappholdings@gmail.com 取消。所有付费方案均享受 14 天无理由退款保证。</p>
                    <p><strong>责任限制：</strong>旅客须自行遵守各承运航司行李限额以及 TSA / CATSA 等安检机构的规定。软件内的估算数值仅作行前参考，用于协助降低超重或超件费用风险。</p>
                  </>
                ) : isFr ? (
                  <>
                    <p><strong>Aperçu du service :</strong> GateReady fournit des estimations du poids des bagages, des listes d’emballage et des guides de franchises aériennes. Les dimensions et politiques de bagages peuvent varier selon la classe tarifaire, le transporteur partenaire ou la discrétion de l’agent à l’aéroport.</p>
                    <p><strong>Abonnements et garantie :</strong> Les forfaits payants (Silver 1,99 $ CA/mois, Gold 3,99 $ CA/mois, Platinum 4,99 $ CA/mois, facturés en CAD via Stripe) peuvent être annulés en tout temps depuis le menu Compte → Gérer l’abonnement (portail de facturation Stripe), votre reçu courriel Stripe ou via csmappholdings@gmail.com. Tous les forfaits payants comprennent une garantie de remboursement de 14 jours.</p>
                    <p><strong>Limitation de responsabilité :</strong> Les voyageurs sont responsables de respecter toutes les limites de bagages des transporteurs ainsi que les directives de sûreté de la TSA et de l’ACSTA. Les estimations sont fournies à titre indicatif pour aider à éviter les frais d’excédent.</p>
                  </>
                ) : (
                  <>
                    <p><strong>Service Overview:</strong> GateReady provides baggage weight estimations, packing checklists, and airline allowance guidance. Airline dimensions and baggage policies may vary by ticket class, codeshare carrier, or airport agent discretion.</p>
                    <p><strong>Subscriptions &amp; Guarantee:</strong> Paid plans (Silver CA$1.99/mo, Gold CA$3.99/mo, Platinum CA$4.99/mo, billed in CAD via Stripe) can be cancelled at any time from your Account menu → Manage subscription (Stripe Billing Portal), your Stripe email receipt, or via csmappholdings@gmail.com. All paid plans include a 14-day money-back guarantee.</p>
                    <p><strong>Limitation of Liability:</strong> Travelers are responsible for adhering to all carrier baggage limits and TSA security directives. Estimations are provided as guidance to help prevent excess fees.</p>
                  </>
                )
              ) : isZh ? (
                <>
                  <p><strong>隐私保护始终第一：</strong>GateReady.ca 绝不出售、出租或将您的个人行程行李清单及携带明细用于商业变现。</p>
                  <p><strong>紧急防丢二维码标签：</strong>生成行李二维码标签时，标签仅包含直接联系旅客的方式（如电话/微信或 WhatsApp），刻意省略您的家庭街道地址，以防出行期间泄露空置住宅信息。</p>
                  <p><strong>本地与云端存储：</strong>您的行程和打包清单安全保存在浏览器本地存储中；登录后将通过 Google Firebase Firestore 自动跨设备同步。</p>
                  <p><strong>支付安全：</strong>所有订阅支付均由 Stripe 通过 256 位 SSL 加密安全处理。我们从不查看或保存您的完整银行卡号。</p>
                </>
              ) : isFr ? (
                <>
                  <p><strong>Votre confidentialité est priorité no 1 :</strong> GateReady.ca ne vend, ne loue et ne monétise jamais vos manifestes de voyage ou listes de bagages.</p>
                  <p><strong>Étiquettes QR d’urgence :</strong> Lorsque vous générez une étiquette QR pour vos bagages, elle contient les coordonnées directes du voyageur (p. ex. téléphone/WhatsApp) et omet volontairement votre adresse civique afin de protéger votre domicile pendant votre absence.</p>
                  <p><strong>Stockage local et infonuagique :</strong> Vos voyages et listes d’emballage sont enregistrés dans le stockage local de votre navigateur et synchronisés via Google Firebase Firestore lorsque vous êtes connecté.</p>
                  <p><strong>Paiements :</strong> Tous les abonnements sont traités de façon sécurisée par Stripe avec chiffrement SSL 256 bits. Nous ne voyons ni ne conservons jamais votre numéro de carte complet.</p>
                </>
              ) : (
                <>
                  <p><strong>Your Privacy is Priority #1:</strong> GateReady.ca does not sell, rent, or monetize your personal travel manifests or baggage lists.</p>
                  <p><strong>Emergency QR Tags:</strong> When you generate a QR tag for your luggage, it contains direct traveler contact information (e.g. phone/WhatsApp) and purposefully omits your home street address to protect your vacant residence while traveling.</p>
                  <p><strong>Local &amp; Cloud Storage:</strong> Trips and packing lists are stored securely in your browser&apos;s local storage and synced via Google Firebase Firestore when signed in.</p>
                  <p><strong>Payments:</strong> All subscriptions are processed securely by Stripe with 256-bit SSL encryption. We never see or store your full credit card number.</p>
                </>
              )}
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowLegalModal(null)}
                className="h-8 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer"
              >
                {pick('Back to Sign Up', 'Retour à l’inscription', '返回注册')}
              </button>
            </div>
          </div>
        )}

        {/* Footer info & explicit close button */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center sm:text-left">
            {pick('Protected by Firebase Cloud Security.', 'Protégé par la sécurité infonuagique Firebase.', '受 Firebase 云端安全保护。')}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto h-9 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all shadow-2xs active:scale-98 cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>{pick('Cancel & Close Window', 'Annuler et fermer', '取消并关闭窗口')}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
