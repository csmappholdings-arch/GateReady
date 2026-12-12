import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { 
  auth, 
  signInWithGoogle as fbSignInWithGoogle, 
  signInWithGithub as fbSignInWithGithub,
  signUpWithEmail as fbSignUpWithEmail,
  signInWithEmail as fbSignInWithEmail,
  resetPassword as fbResetPassword,
  reauthenticateCurrentUser as fbReauthenticateCurrentUser,
  signOutUser,
  resendVerificationEmail as fbResendVerificationEmail
} from '../lib/firebase';
import { detectLangFromPath } from '../i18n/config';
import {
  CACHED_AUTH_KEY,
  clearAccountScopedStorage,
  getLastAuthUid,
  setLastAuthUid
} from '../utils/accountStorage';

const isFrenchEnv = () =>
  typeof window !== 'undefined' && detectLangFromPath(window.location.pathname) === 'fr-CA';

export interface CachedAuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface AuthContextType {
  user: User | null;
  cachedUser: CachedAuthUser | null;
  hasCachedAuth: boolean;
  loading: boolean;
  signIn: () => Promise<{ user: User; isNewUser: boolean }>;
  signInWithGithub: () => Promise<{ user: User; isNewUser: boolean }>;
  signUpWithEmail: (email: string, pass: string, name?: string) => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  reauthenticate: (password?: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  signOut: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function localizeFirebaseAuthError(
  err: any,
  fr: boolean,
  fallbackEn: string,
  fallbackFr: string,
  providerName?: string
): string {
  const code = err?.code || '';
  if (code === 'auth/popup-blocked') {
    return fr
      ? 'La fenêtre contextuelle de connexion a été bloquée par votre navigateur. Veuillez autoriser les fenêtres contextuelles ou vous connecter par courriel et mot de passe.'
      : 'The sign-in popup was blocked by your browser. Please allow popups for this page or sign in using email and password.';
  }
  if (code === 'auth/cancelled-popup-request' || code === 'auth/popup-closed-by-user') {
    return fr
      ? 'La fenêtre de connexion a été fermée avant la confirmation.'
      : 'The sign-in popup was closed before completing verification.';
  }
  if (code === 'auth/unauthorized-domain' || err?.message?.includes('unauthorized-domain')) {
    const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'current domain';
    return fr
      ? `Le domaine « ${currentHost} » n’est pas encore autorisé pour Google OAuth dans Firebase. Utilisez la connexion par courriel ci-dessous ou ajoutez « ${currentHost} » dans la console Firebase.`
      : `Domain "${currentHost}" is not yet added to Firebase Authorized Domains for Google OAuth. You can use instant Email Sign-In below without any setup, or add "${currentHost}" in Firebase Console.`;
  }
  if (code === 'auth/operation-not-allowed') {
    const prov = providerName || 'OAuth';
    return fr
      ? `${prov} n’est pas activé dans Firebase. Activez-le dans la console Firebase → Authentification.`
      : `${prov} is not enabled in Firebase. Go to Firebase Console → Authentication → Sign-in method and enable ${prov}.`;
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return fr
      ? 'Un compte existe déjà avec la même adresse courriel mais une autre méthode de connexion. Connectez-vous avec votre méthode habituelle.'
      : 'An account already exists with this email address under a different sign-in method. Please sign in with your original method.';
  }
  if (code === 'auth/user-disabled') {
    return fr
      ? 'Ce compte a été désactivé. Contactez csmappholdings@gmail.com pour obtenir de l’aide.'
      : 'This account has been disabled. Contact csmappholdings@gmail.com for assistance.';
  }
  if (code === 'auth/email-already-in-use') {
    return fr
      ? 'Un compte existe déjà avec ce courriel. Essayez plutôt de vous connecter.'
      : 'An account with this email already exists. Try signing in instead.';
  }
  if (code === 'auth/weak-password') {
    return fr
      ? 'Le mot de passe est trop faible. Veuillez utiliser au moins 6 caractères.'
      : 'Password is too weak. Please use at least 6 characters.';
  }
  if (code === 'auth/invalid-email') {
    return fr ? 'Veuillez entrer une adresse courriel valide.' : 'Please enter a valid email address.';
  }
  if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return fr
      ? 'Courriel ou mot de passe incorrect, ou aucun compte actif pour ce courriel. Si ce compte a récemment été supprimé, toutes ses données ont été effacées.'
      : 'Incorrect email or password, or no active account exists for this email. If this account was recently deleted, all records were permanently erased.';
  }
  if (code === 'auth/too-many-requests') {
    return fr
      ? 'Trop de tentatives consécutives. Veuillez patienter quelques minutes ou réinitialiser votre mot de passe.'
      : 'Too many requests in a short time. Please wait a few minutes or reset your password.';
  }
  if (code === 'auth/network-request-failed') {
    return fr
      ? 'Erreur réseau pendant l’authentification. Vérifiez votre connexion Internet et réessayez.'
      : 'Network error during authentication. Check your internet connection and try again.';
  }
  if (code === 'auth/requires-recent-login') {
    return fr
      ? 'Une reconnexion récente est requise pour confirmer votre identité avant cette action.'
      : 'Please sign in again recently to verify your identity before continuing.';
  }
  if (code === 'auth/user-mismatch') {
    return fr
      ? 'Le compte sélectionné ne correspond pas à la session actuelle.'
      : 'Selected account does not match the currently signed-in account.';
  }
  if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
    return fr
      ? 'Ce lien de vérification a expiré ou a déjà été utilisé. Demandez-en un nouveau.'
      : 'This verification link has expired or already been used. Please request a new one.';
  }

  const rawMsg = typeof err?.message === 'string' ? err.message.trim() : '';
  if (!fr) {
    return rawMsg || fallbackEn;
  }
  // In French mode, avoid leaking raw English Firebase SDK strings ("Firebase: Error (auth/...)")
  if (!rawMsg || /^Firebase:/i.test(rawMsg) || /\(auth\//i.test(rawMsg)) {
    return fallbackFr;
  }
  return rawMsg;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cachedUser, setCachedUser] = useState<CachedAuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(CACHED_AUTH_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      const previousUid = getLastAuthUid();
      setUser(currentUser);
      if (currentUser) {
        if (previousUid && previousUid !== currentUser.uid) {
          // Account switched directly without explicit sign-out — clear prior user's local caches
          clearAccountScopedStorage({ uidToPurge: previousUid, clearGuestWallet: true });
        }
        setLastAuthUid(currentUser.uid);
        const cached: CachedAuthUser = {
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL
        };
        setCachedUser(cached);
        try {
          localStorage.setItem(CACHED_AUTH_KEY, JSON.stringify(cached));
        } catch {}
      } else {
        if (previousUid) {
          // Session ended or user signed out in another tab — clear prior user's signed-in caches
          clearAccountScopedStorage({ uidToPurge: previousUid, clearGuestWallet: true });
        }
        setCachedUser(null);
        try {
          localStorage.removeItem(CACHED_AUTH_KEY);
          localStorage.removeItem('gateready_cached_user_tier');
        } catch {}
      }
      setLoading(false);
    }, (err) => {
      console.error('Auth state error:', err);
      const fr = isFrenchEnv();
      setError(
        localizeFirebaseAuthError(
          err,
          fr,
          'Authentication session could not be verified.',
          'Impossible de vérifier la session d’authentification.'
        )
      );
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAuthError = (err: any, providerName: string) => {
    const fr = isFrenchEnv();
    console.error(`${providerName} sign-in failed:`, err);
    if (err?.code === 'auth/popup-closed-by-user') {
      return null;
    }
    const msg = localizeFirebaseAuthError(
      err,
      fr,
      `Failed to sign in with ${providerName}`,
      `Échec de la connexion avec ${providerName}. Veuillez réessayer.`,
      providerName
    );
    setError(msg);
    const wrapped = new Error(msg);
    (wrapped as any).code = err?.code;
    if (err?.code === 'auth/unauthorized-domain' || err?.message?.includes('unauthorized-domain')) {
      (wrapped as any).hostname = typeof window !== 'undefined' ? window.location.hostname : 'current domain';
    }
    return wrapped;
  };

  const signIn = async () => {
    setError(null);
    try {
      const res = await fbSignInWithGoogle();
      return res;
    } catch (err: any) {
      const customErr = handleAuthError(err, 'Google');
      throw customErr || err;
    }
  };

  const signInWithGithub = async () => {
    setError(null);
    try {
      const res = await fbSignInWithGithub();
      return res;
    } catch (err: any) {
      const customErr = handleAuthError(err, 'GitHub');
      throw customErr || err;
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name?: string) => {
    setError(null);
    const fr = isFrenchEnv();
    try {
      await fbSignUpWithEmail(email, pass, name, fr ? 'fr-CA' : 'en-CA');
    } catch (err: any) {
      console.error('Email sign-up failed:', err);
      const msg = localizeFirebaseAuthError(
        err,
        fr,
        'Failed to create account.',
        'Impossible de créer le compte. Veuillez réessayer.'
      );
      const wrapped = new Error(msg);
      (wrapped as any).code = err?.code;
      setError(msg);
      throw wrapped;
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    setError(null);
    const fr = isFrenchEnv();
    try {
      await fbSignInWithEmail(email, pass);
    } catch (err: any) {
      console.error('Email sign-in failed:', err);
      const msg = localizeFirebaseAuthError(
        err,
        fr,
        'Failed to sign in.',
        'Échec de la connexion. Veuillez vérifier vos identifiants.'
      );
      const wrapped = new Error(msg);
      (wrapped as any).code = err?.code;
      setError(msg);
      throw wrapped;
    }
  };

  const resetPassword = async (email: string) => {
    setError(null);
    const fr = isFrenchEnv();
    const lang = fr ? 'fr-CA' : 'en-CA';
    try {
      await fbResetPassword(email, lang);
    } catch (err: any) {
      console.error('Password reset failed:', err);
      let msg = localizeFirebaseAuthError(
        err,
        fr,
        'Failed to send password reset email.',
        'Échec de l’envoi du courriel de réinitialisation.'
      );
      if (err?.code === 'auth/user-not-found') {
        msg = fr ? 'Aucun compte trouvé pour cette adresse courriel.' : 'No account found with this email address.';
      } else if (err?.code === 'auth/network-request-failed') {
        msg = fr
          ? 'Erreur réseau pendant l’envoi du courriel de réinitialisation. Vérifiez votre connexion.'
          : 'Network error while sending the password reset email. Check your connection and try again.';
      }
      const wrapped = new Error(msg);
      (wrapped as any).code = err?.code;
      setError(msg);
      throw wrapped;
    }
  };

  const reauthenticate = async (password?: string) => {
    setError(null);
    const fr = isFrenchEnv();
    try {
      await fbReauthenticateCurrentUser(password);
    } catch (err: any) {
      console.error('Re-authentication failed:', err);
      let msg = localizeFirebaseAuthError(
        err,
        fr,
        'Identity verification failed.',
        'Échec de la vérification d’identité.'
      );
      if (err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        msg = fr
          ? 'Mot de passe incorrect. Veuillez réessayer.'
          : 'Incorrect password. Please try again.';
      } else if (err?.code === 'auth/popup-closed-by-user') {
        msg = fr
          ? 'La fenêtre de confirmation a été fermée avant la vérification.'
          : 'Verification popup was closed before completing re-authentication.';
      }
      const wrapped = new Error(msg);
      (wrapped as any).code = err?.code;
      setError(msg);
      throw wrapped;
    }
  };

  const resendVerificationEmail = async () => {
    const fr = isFrenchEnv();
    if (!user) throw new Error(fr ? 'Aucun utilisateur n’est actuellement connecté.' : 'No user is currently signed in.');
    setError(null);
    try {
      await fbResendVerificationEmail(user, fr ? 'fr-CA' : 'en-CA');
    } catch (err: any) {
      console.error('Failed to resend verification email:', err);
      const msg = localizeFirebaseAuthError(
        err,
        fr,
        'Failed to send verification email.',
        'Échec de l’envoi du courriel de vérification.'
      );
      setError(msg);
      throw new Error(msg);
    }
  };

  const signOut = async () => {
    const fr = isFrenchEnv();
    setError(null);
    const uidBeingSignedOut = user?.uid || cachedUser?.uid || getLastAuthUid();
    try {
      setCachedUser(null);
      clearAccountScopedStorage({
        uidToPurge: uidBeingSignedOut,
        clearGuestWallet: true
      });
      await signOutUser();
    } catch (err: any) {
      console.error('Sign-out failed:', err);
      setError(
        localizeFirebaseAuthError(
          err,
          fr,
          'Failed to sign out.',
          'Échec de la déconnexion.'
        )
      );
    }
  };

  const clearError = () => setError(null);
  const hasCachedAuth = Boolean(user || cachedUser);

  return (
    <AuthContext.Provider value={{ 
      user, 
      cachedUser,
      hasCachedAuth,
      loading, 
      signIn, 
      signInWithGithub,
      signUpWithEmail, 
      signInWithEmail, 
      resetPassword, 
      reauthenticate,
      resendVerificationEmail,
      signOut, 
      error, 
      clearError 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const useAuthOptional = () => {
  return useContext(AuthContext);
};

