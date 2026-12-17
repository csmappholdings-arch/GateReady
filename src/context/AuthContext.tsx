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
import { AppLang, detectLangFromPath, pickLang } from '../i18n/config';
import {
  CACHED_AUTH_KEY,
  clearAccountScopedStorage,
  getLastAuthUid,
  setLastAuthUid
} from '../utils/accountStorage';

const getActiveLang = (): AppLang =>
  typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA';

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
  lang: AppLang,
  fallbackEn: string,
  fallbackFr: string,
  fallbackZh: string,
  providerName?: string
): string {
  const code = err?.code || '';
  if (code === 'auth/popup-blocked') {
    return pickLang(
      lang,
      'The sign-in popup was blocked by your browser. Please allow popups for this page or sign in using email and password.',
      'La fenêtre contextuelle de connexion a été bloquée par votre navigateur. Veuillez autoriser les fenêtres contextuelles ou vous connecter par courriel et mot de passe.',
      '登录弹窗已被浏览器拦截。请允许此页面弹出窗口，或改用电子邮箱与密码登录。'
    );
  }
  if (code === 'auth/cancelled-popup-request' || code === 'auth/popup-closed-by-user') {
    return pickLang(
      lang,
      'The sign-in popup was closed before completing verification.',
      'La fenêtre de connexion a été fermée avant la confirmation.',
      '登录弹窗在完成验证前已关闭。'
    );
  }
  if (code === 'auth/unauthorized-domain' || err?.message?.includes('unauthorized-domain')) {
    const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'current domain';
    return pickLang(
      lang,
      `Domain "${currentHost}" is not yet added to Firebase Authorized Domains for Google OAuth. You can use instant Email Sign-In below without any setup, or add "${currentHost}" in Firebase Console.`,
      `Le domaine « ${currentHost} » n’est pas encore autorisé pour Google OAuth dans Firebase. Utilisez la connexion par courriel ci-dessous ou ajoutez « ${currentHost} » dans la console Firebase.`,
      `域名 "${currentHost}" 尚未添加到 Firebase 的 Google OAuth 授权域列表中。您可以直接使用下方的邮箱即时登录，或在 Firebase 控制台中添加 "${currentHost}"。`
    );
  }
  if (code === 'auth/operation-not-allowed') {
    const prov = providerName || 'OAuth';
    return pickLang(
      lang,
      `${prov} is not enabled in Firebase. Go to Firebase Console → Authentication → Sign-in method and enable ${prov}.`,
      `${prov} n’est pas activé dans Firebase. Activez-le dans la console Firebase → Authentification.`,
      `Firebase 尚未启用 ${prov} 登录方式。请在 Firebase 控制台 → Authentication → 登录方法中启用 ${prov}。`
    );
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return pickLang(
      lang,
      'An account already exists with this email address under a different sign-in method. Please sign in with your original method.',
      'Un compte existe déjà avec la même adresse courriel mais une autre méthode de connexion. Connectez-vous avec votre méthode habituelle.',
      '该电子邮箱已通过其他登录方式注册。请改用您原先注册时的登录方式。'
    );
  }
  if (code === 'auth/user-disabled') {
    return pickLang(
      lang,
      'This account has been disabled. Contact csmappholdings@gmail.com for assistance.',
      'Ce compte a été désactivé. Contactez csmappholdings@gmail.com pour obtenir de l’aide.',
      '此账户已被停用。如需帮助请联系 csmappholdings@gmail.com。'
    );
  }
  if (code === 'auth/email-already-in-use') {
    return pickLang(
      lang,
      'An account with this email already exists. Try signing in instead.',
      'Un compte existe déjà avec ce courriel. Essayez plutôt de vous connecter.',
      '该电子邮箱已注册过账户，请尝试直接登录。'
    );
  }
  if (code === 'auth/weak-password') {
    return pickLang(
      lang,
      'Password is too weak. Please use at least 6 characters.',
      'Le mot de passe est trop faible. Veuillez utiliser au moins 6 caractères.',
      '密码强度不足，请设置至少 6 位字符的密码。'
    );
  }
  if (code === 'auth/invalid-email') {
    return pickLang(
      lang,
      'Please enter a valid email address.',
      'Veuillez entrer une adresse courriel valide.',
      '请输入有效的电子邮箱地址。'
    );
  }
  if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return pickLang(
      lang,
      'Incorrect email or password, or no active account exists for this email. If this account was recently deleted, all records were permanently erased.',
      'Courriel ou mot de passe incorrect, ou aucun compte actif pour ce courriel. Si ce compte a récemment été supprimé, toutes ses données ont été effacées.',
      '电子邮箱或密码有误，或该邮箱下暂无有效账户。如果该账户近期已注销，所有记录均已被永久清除。'
    );
  }
  if (code === 'auth/too-many-requests') {
    return pickLang(
      lang,
      'Too many requests in a short time. Please wait a few minutes or reset your password.',
      'Trop de tentatives consécutives. Veuillez patienter quelques minutes ou réinitialiser votre mot de passe.',
      '短时间内尝试次数过多，请等待几分钟后再试或重置密码。'
    );
  }
  if (code === 'auth/network-request-failed') {
    return pickLang(
      lang,
      'Network error during authentication. Check your internet connection and try again.',
      'Erreur réseau pendant l’authentification. Vérifiez votre connexion Internet et réessayez.',
      '身份验证过程中出现网络错误，请检查网络连接后重试。'
    );
  }
  if (code === 'auth/requires-recent-login') {
    return pickLang(
      lang,
      'Please sign in again recently to verify your identity before continuing.',
      'Une reconnexion récente est requise pour confirmer votre identité avant cette action.',
      '请先重新登录以验证您的身份，然后再继续此操作。'
    );
  }
  if (code === 'auth/user-mismatch') {
    return pickLang(
      lang,
      'Selected account does not match the currently signed-in account.',
      'Le compte sélectionné ne correspond pas à la session actuelle.',
      '所选账户与当前已登录的账户不匹配。'
    );
  }
  if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
    return pickLang(
      lang,
      'This verification link has expired or already been used. Please request a new one.',
      'Ce lien de vérification a expiré ou a déjà été utilisé. Demandez-en un nouveau.',
      '此验证链接已过期或已使用，请重新发送验证邮件。'
    );
  }

  const rawMsg = typeof err?.message === 'string' ? err.message.trim() : '';
  if (lang === 'en-CA') {
    return rawMsg || fallbackEn;
  }
  // In non-English modes, avoid leaking raw English Firebase SDK strings ("Firebase: Error (auth/...)")
  if (!rawMsg || /^Firebase:/i.test(rawMsg) || /\(auth\//i.test(rawMsg)) {
    return lang === 'fr-CA' ? fallbackFr : fallbackZh;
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
      const activeLang = getActiveLang();
      setError(
        localizeFirebaseAuthError(
          err,
          activeLang,
          'Authentication session could not be verified.',
          'Impossible de vérifier la session d’authentification.',
          '无法验证当前登录会话。'
        )
      );
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAuthError = (err: any, providerName: string) => {
    const activeLang = getActiveLang();
    console.error(`${providerName} sign-in failed:`, err);
    if (err?.code === 'auth/popup-closed-by-user') {
      return null;
    }
    const msg = localizeFirebaseAuthError(
      err,
      activeLang,
      `Failed to sign in with ${providerName}`,
      `Échec de la connexion avec ${providerName}. Veuillez réessayer.`,
      `使用 ${providerName} 登录失败，请重试。`,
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
    const activeLang = getActiveLang();
    try {
      await fbSignUpWithEmail(email, pass, name, activeLang);
    } catch (err: any) {
      console.error('Email sign-up failed:', err);
      const msg = localizeFirebaseAuthError(
        err,
        activeLang,
        'Failed to create account.',
        'Impossible de créer le compte. Veuillez réessayer.',
        '创建账户失败，请重试。'
      );
      const wrapped = new Error(msg);
      (wrapped as any).code = err?.code;
      setError(msg);
      throw wrapped;
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    setError(null);
    const activeLang = getActiveLang();
    try {
      await fbSignInWithEmail(email, pass);
    } catch (err: any) {
      console.error('Email sign-in failed:', err);
      const msg = localizeFirebaseAuthError(
        err,
        activeLang,
        'Failed to sign in.',
        'Échec de la connexion. Veuillez vérifier vos identifiants.',
        '登录失败，请检查您的邮箱与密码。'
      );
      const wrapped = new Error(msg);
      (wrapped as any).code = err?.code;
      setError(msg);
      throw wrapped;
    }
  };

  const resetPassword = async (email: string) => {
    setError(null);
    const activeLang = getActiveLang();
    try {
      await fbResetPassword(email, activeLang);
    } catch (err: any) {
      console.error('Password reset failed:', err);
      let msg = localizeFirebaseAuthError(
        err,
        activeLang,
        'Failed to send password reset email.',
        'Échec de l’envoi du courriel de réinitialisation.',
        '发送密码重置邮件失败。'
      );
      if (err?.code === 'auth/user-not-found') {
        msg = pickLang(
          activeLang,
          'No account found with this email address.',
          'Aucun compte trouvé pour cette adresse courriel.',
          '未找到与此电子邮箱关联的账户。'
        );
      } else if (err?.code === 'auth/network-request-failed') {
        msg = pickLang(
          activeLang,
          'Network error while sending the password reset email. Check your connection and try again.',
          'Erreur réseau pendant l’envoi du courriel de réinitialisation. Vérifiez votre connexion.',
          '发送重置密码邮件时出现网络错误，请检查网络后重试。'
        );
      }
      const wrapped = new Error(msg);
      (wrapped as any).code = err?.code;
      setError(msg);
      throw wrapped;
    }
  };

  const reauthenticate = async (password?: string) => {
    setError(null);
    const activeLang = getActiveLang();
    try {
      await fbReauthenticateCurrentUser(password);
    } catch (err: any) {
      console.error('Re-authentication failed:', err);
      let msg = localizeFirebaseAuthError(
        err,
        activeLang,
        'Identity verification failed.',
        'Échec de la vérification d’identité.',
        '身份验证失败。'
      );
      if (err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        msg = pickLang(
          activeLang,
          'Incorrect password. Please try again.',
          'Mot de passe incorrect. Veuillez réessayer.',
          '密码不正确，请重试。'
        );
      } else if (err?.code === 'auth/popup-closed-by-user') {
        msg = pickLang(
          activeLang,
          'Verification popup was closed before completing re-authentication.',
          'La fenêtre de confirmation a été fermée avant la vérification.',
          '验证弹窗在完成身份确认前已关闭。'
        );
      }
      const wrapped = new Error(msg);
      (wrapped as any).code = err?.code;
      setError(msg);
      throw wrapped;
    }
  };

  const resendVerificationEmail = async () => {
    const activeLang = getActiveLang();
    if (!user) {
      throw new Error(
        pickLang(
          activeLang,
          'No user is currently signed in.',
          'Aucun utilisateur n’est actuellement connecté.',
          '当前没有已登录的账户。'
        )
      );
    }
    setError(null);
    try {
      await fbResendVerificationEmail(user, activeLang);
    } catch (err: any) {
      console.error('Failed to resend verification email:', err);
      const msg = localizeFirebaseAuthError(
        err,
        activeLang,
        'Failed to send verification email.',
        'Échec de l’envoi du courriel de vérification.',
        '发送验证邮件失败。'
      );
      setError(msg);
      throw new Error(msg);
    }
  };

  const signOut = async () => {
    const activeLang = getActiveLang();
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
          activeLang,
          'Failed to sign out.',
          'Échec de la déconnexion.',
          '退出登录失败。'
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

