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
  const { isFr } = useLanguage();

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
            isFr
              ? 'La fenêtre de connexion a été bloquée par votre navigateur. Veuillez autoriser les fenêtres contextuelles pour ce site, ou utilisez la connexion par courriel ci-dessous.'
              : 'Sign-in popup was blocked by your browser. Please allow popups for this site, or use Email Sign-In below.'
          );
        } else if (err.code === 'auth/unauthorized-domain' || err?.message?.includes('unauthorized-domain')) {
          setLocalError(
            isFr
              ? `Le domaine « ${currentHostname} » doit être autorisé dans Firebase Console pour Google OAuth. Vous pouvez utiliser la connexion par courriel ci-dessous immédiatement sans configuration !`
              : `Domain "${currentHostname}" needs to be authorized in Firebase Console for Google OAuth. You can use Email Sign-In below immediately without any setup!`
          );
        } else {
          setLocalError(err.message || (isFr ? 'Échec de la connexion avec Google' : 'Google sign-in failed'));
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
        setLocalError(err.message || (isFr ? 'Échec de la connexion avec GitHub' : 'GitHub sign-in failed'));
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
      setLocalError(isFr ? 'Veuillez entrer une adresse courriel valide.' : 'Please enter a valid email address.');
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
        setLocalError(err.message || (isFr ? 'Échec de l’envoi du lien de réinitialisation.' : 'Failed to send reset link.'));
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (mode === 'signup' && !agreeTerms) {
      setLocalError(
        isFr
          ? 'Veuillez cocher la case pour accepter les Conditions d’utilisation et la Politique de confidentialité.'
          : 'Please check the box to agree to the Terms of Service and Privacy Policy.'
      );
      return;
    }

    if (!password || password.length < 6) {
      setLocalError(isFr ? 'Le mot de passe doit contenir au moins 6 caractères.' : 'Password must be at least 6 characters long.');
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
      setLocalError(err.message || (isFr ? 'Échec de l’authentification. Veuillez vérifier vos identifiants.' : 'Authentication failed. Please check your credentials.'));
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
            aria-label={isFr ? 'Fermer la fenêtre de compte' : 'Close Account Window'}
            title={isFr ? 'Fermer (Échap)' : 'Close (Esc)'}
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>

          <div className="flex items-center gap-1.5 mb-1 pr-8">
            <Cloud className="w-4 h-4 text-purple-200" />
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-200">
              {getCloudSyncLabel(isFr)}
            </span>
          </div>

          {getEffectiveOrigin() === 'referral' && (
            <div className="mb-2 p-2 rounded-xl bg-amber-400 text-purple-950 font-black text-xs flex items-center gap-2 shadow-sm animate-pulse">
              <Gift className="w-4 h-4 text-purple-900 shrink-0" />
              <span>
                {isFr
                  ? '🎁 Parrainage actif : 1 mois gratuit de Platinum (valeur de 4,99 $ CA) sera appliqué à la création de votre compte !'
                  : '🎁 Referral Active: 1 Free Month of Platinum (CA$4.99 value) will be applied upon account creation!'}
              </span>
            </div>
          )}

          <h2 className="text-lg sm:text-xl font-black pr-8 leading-tight">
            {mode === 'signup' && (isFr ? 'Votre prochain voyage commence ici.' : 'Your Next Trip Starts Here.')}
            {mode === 'signin' && (isFr ? 'Bon retour, voyageur' : 'Welcome Back, Traveler')}
            {mode === 'forgot' && (isFr ? 'Réinitialiser votre mot de passe' : 'Reset Your Password')}
          </h2>
          <p className="text-[11px] text-purple-100/90 mt-0.5 pr-6">
            {mode === 'signup'
              ? isFr
                ? 'Créez votre compte GateReady gratuit et commencez à préparer un voyage plus fluide et mieux organisé.'
                : 'Create your free GateReady account and start preparing for a smoother, more organized trip.'
              : isFr
                ? 'Accédez à vos listes d’emballage, indicateurs de poids à vide et guides des transporteurs.'
                : 'Access your packing checklists, luggage tare meters, and airline intelligence.'}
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
              <span>{isFr ? 'Continuer avec Google' : 'Continue with Google'}</span>
              <span className="text-[10px] font-black uppercase text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/60 px-2 py-0.5 rounded-full ml-auto">
                {getCloudSyncLabel(isFr)}
              </span>
            </button>

            <div className="relative flex items-center justify-center pt-0.5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-purple-200/60 dark:border-purple-900/60" />
              </div>
              <span className="relative bg-purple-50/90 dark:bg-slate-900 px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {isFr ? 'ou utiliser courriel et mot de passe' : 'or use email & password'}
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
                {isFr ? 'Créer un compte' : 'Create Account'}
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
                {isFr ? 'Connexion' : 'Sign In'}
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
                    <span>{isFr ? 'Connexion par courriel (fonctionne instantanément)' : 'Sign In with Email (Works Instantly)'}</span>
                  </button>

                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800">
                    <span className="font-mono text-purple-900 dark:text-purple-300 font-bold truncate text-[10px]">
                      {currentHostname || (isFr ? 'domaine-actuel' : 'current-domain')}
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
                      <span>{copiedDomain ? (isFr ? 'Copié !' : 'Copied!') : (isFr ? 'Copier le domaine' : 'Copy Domain')}</span>
                    </button>
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 leading-normal text-[10px]">
                    {isFr ? (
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
                  {isFr ? 'Demande de réinitialisation envoyée' : 'Reset Request Submitted'}
                </p>
                <p className="leading-relaxed text-[11px] text-emerald-800 dark:text-emerald-300">
                  {isFr
                    ? `Si un compte par courriel et mot de passe existe pour ${email.trim()}, un lien de réinitialisation de noreply@gate-ready-prod.firebaseapp.com vient d’être envoyé. Vérifiez vos courriels indésirables (pourriel). Si vous vous êtes inscrit avec Google ou GitHub, connectez-vous plutôt avec ce fournisseur.`
                    : `If an email/password account exists for ${email.trim()}, a password reset email from noreply@gate-ready-prod.firebaseapp.com has been sent. Please check Spam/Junk if it does not appear within 2 minutes. If you signed up with Google or GitHub, use that sign-in button instead.`}
                </p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  {isFr ? 'Votre nom (optionnel)' : 'Your Name (Optional)'}
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={isFr ? 'ex. Camille Bouchard' : 'e.g. Alex Miller'}
                    className="w-full h-10 pl-9 pr-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                {isFr ? 'Adresse courriel' : 'Email Address'}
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
                  placeholder={isFr ? 'voyageur@exemple.com' : 'traveler@example.com'}
                  className="w-full h-10 pl-9 pr-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                />
              </div>
              {mode === 'signup' && (
                <p className="text-[11px] text-purple-600 dark:text-purple-400 mt-1 font-medium">
                  {isFr
                    ? 'Nous vous enverrons un lien de vérification pour confirmer votre adresse.'
                    : "We'll send a verification link to confirm your email."}
                </p>
              )}
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {isFr ? 'Mot de passe' : 'Password'}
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
                      {isFr ? 'Oublié ?' : 'Forgot?'}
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
                    placeholder={isFr ? 'Au moins 6 caractères' : 'At least 6 characters'}
                    className="w-full h-10 pl-9 pr-9 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? (isFr ? 'Masquer le mot de passe' : 'Hide password')
                        : (isFr ? 'Afficher le mot de passe' : 'Show password')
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
                    {isFr ? 'J’accepte les ' : 'I agree to the '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowLegalModal('terms');
                      }}
                      className="text-purple-600 dark:text-purple-400 font-bold hover:underline cursor-pointer"
                    >
                      {isFr ? 'Conditions d’utilisation' : 'Terms of Service'}
                    </button>
                    {isFr ? ' et la ' : ' and '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowLegalModal('privacy');
                      }}
                      className="text-purple-600 dark:text-purple-400 font-bold hover:underline cursor-pointer"
                    >
                      {isFr ? 'Politique de confidentialité' : 'Privacy Policy'}
                    </button>
                    .
                  </span>
                </label>
              </div>
            )}

            {mode === 'signup' && (
              <div className="space-y-3 pt-1">
                {/* 6 Core Account Benefits */}
                <div className="p-3 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/50 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300 block">
                    {isFr ? 'Avantages du compte gratuit :' : 'Free Account Highlights:'}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{isFr ? 'Sauvegarder vos voyages' : 'Save your trips'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{isFr ? 'Gérer plusieurs valises' : 'Manage multiple suitcases'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{isFr ? 'Suivre le poids des bagages' : 'Track luggage weights'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{isFr ? 'Listes d’emballage personnalisées' : 'Personalized packing lists'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{isFr ? 'Règles de bagages des transporteurs' : 'Airline baggage restrictions'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{isFr ? 'Garder vos infos de voyage organisées' : 'Keep travel info organized'}</span>
                    </div>
                  </div>
                </div>

                {/* 7-Day Platinum Trial Explainer */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 to-purple-50 dark:from-amber-950/30 dark:to-purple-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-black text-amber-900 dark:text-amber-300 text-[11px] uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{isFr ? 'Comprend un essai complet Platinum de 7 jours' : 'Includes 7-Day Full Platinum Trial'}</span>
                  </div>
                  <p className="text-[11px] text-slate-700 dark:text-slate-200 font-semibold leading-snug">
                    {isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    {isFr
                      ? 'Débloque tous les niveaux pendant 7 jours (voyages et bagages illimités, déduction du poids à vide, rééquilibrage des bagages, manifestes PDF, étiquettes QR et synchro familiale). Tous vos voyages restent en sécurité.'
                      : 'Unlocks all tiers for 7 days (unlimited trips & bags, empty suitcase tare deduction, Rebalance Bags, PDF manifests, QR tags, and family sync). All your trips stay safely preserved.'}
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
                    {mode === 'signup' && (isFr ? 'Créer un compte et synchroniser' : 'Create Account & Sync')}
                    {mode === 'signin' && (isFr ? 'Se connecter à mon compte' : 'Sign In to My Account')}
                    {mode === 'forgot' && (isFr ? 'Envoyer le lien de réinitialisation' : 'Send Password Reset Link')}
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
              {isFr ? '← Retour à la connexion' : '← Back to Sign In'}
            </button>
          )}
        </div>

        {/* Inline Legal Modal Overlay (Terms / Privacy) */}
        {showLegalModal && (
          <div className="absolute inset-0 bg-white dark:bg-slate-900 z-50 flex flex-col p-5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {showLegalModal === 'terms'
                  ? (isFr ? 'Conditions d’utilisation' : 'Terms of Service')
                  : (isFr ? 'Politique de confidentialité' : 'Privacy Policy')}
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
                isFr ? (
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
                {isFr ? 'Retour à l’inscription' : 'Back to Sign Up'}
              </button>
            </div>
          </div>
        )}

        {/* Footer info & explicit close button */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center sm:text-left">
            {isFr ? 'Protégé par la sécurité infonuagique Firebase.' : 'Protected by Firebase Cloud Security.'}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto h-9 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all shadow-2xs active:scale-98 cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isFr ? 'Annuler et fermer' : 'Cancel & Close Window'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
