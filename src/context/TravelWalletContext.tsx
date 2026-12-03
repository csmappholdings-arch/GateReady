import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { LoyaltyAccount } from '../types/travel';
import { useAuth } from './AuthContext';
import { db } from '../lib/firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { getWalletStorageKey, WALLET_STORAGE_PREFIX } from '../utils/accountStorage';

interface TravelWalletContextType {
  accounts: LoyaltyAccount[];
  addAccount: (account: Omit<LoyaltyAccount, 'id' | 'updatedAt'>) => void;
  updateAccount: (id: string, updates: Partial<LoyaltyAccount>) => void;
  deleteAccount: (id: string) => void;
  isWalletModalOpen: boolean;
  openWalletModal: () => void;
  closeWalletModal: () => void;
  syncStatus: 'local' | 'synced' | 'syncing';
}

const TravelWalletContext = createContext<TravelWalletContextType | undefined>(undefined);

function readScopedWallet(uid?: string | null): LoyaltyAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    // Purge legacy unscoped key so an earlier account's entries can never bleed into a new account
    localStorage.removeItem(WALLET_STORAGE_PREFIX);
    const saved = localStorage.getItem(getWalletStorageKey(uid));
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback
  }
  return [];
}

function writeScopedWallet(uid: string | null | undefined, accounts: LoyaltyAccount[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getWalletStorageKey(uid), JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export const TravelWalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'local' | 'synced' | 'syncing'>('local');
  const [accounts, setAccounts] = useState<LoyaltyAccount[]>([]);
  const activeScopeUidRef = useRef<string | null | undefined>(undefined);

  // Sync strictly scoped per UID; reset cleanly when auth state or active UID changes
  useEffect(() => {
    if (authLoading) return;

    const scopeUid = user?.uid || null;
    if (activeScopeUidRef.current !== scopeUid) {
      activeScopeUidRef.current = scopeUid;
      setAccounts(readScopedWallet(scopeUid));
    }

    if (!user) {
      setSyncStatus('local');
      return;
    }

    setSyncStatus('syncing');
    const userRef = doc(db, 'users', user.uid);

    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          const cloudWallet: LoyaltyAccount[] = Array.isArray(data.travelWallet) ? data.travelWallet : [];

          // Only check offline entries saved specifically under THIS user's scoped key
          const currentLocal = readScopedWallet(user.uid);
          const missingInCloud = currentLocal.filter(
            (la) => !cloudWallet.some((ca) => ca.id === la.id)
          );

          if (missingInCloud.length > 0) {
            const merged = [...cloudWallet, ...missingInCloud];
            setAccounts(merged);
            writeScopedWallet(user.uid, merged);
            setDoc(userRef, { travelWallet: merged, updatedAt: new Date().toISOString() }, { merge: true })
              .catch((err) => console.warn('Failed to merge scoped wallet to cloud:', err));
          } else {
            setAccounts(cloudWallet);
            writeScopedWallet(user.uid, cloudWallet);
          }
        } else {
          // New/empty Firestore profile starts with only this UID's own local entries (empty for new accounts)
          const currentLocal = readScopedWallet(user.uid);
          setAccounts(currentLocal);
          if (currentLocal.length > 0) {
            setDoc(userRef, { travelWallet: currentLocal, updatedAt: new Date().toISOString() }, { merge: true })
              .catch((err) => console.warn('Failed to push scoped wallet to cloud:', err));
          }
        }
        setSyncStatus('synced');
      },
      (err) => {
        console.warn('Error reading travel wallet from cloud:', err);
        setSyncStatus('local');
      }
    );

    return () => unsubscribe();
  }, [user, authLoading]);

  // Persist strictly to current user's scoped local storage & Firestore
  const persistAccounts = (nextAccounts: LoyaltyAccount[]) => {
    const scopeUid = user?.uid || null;
    setAccounts(nextAccounts);
    writeScopedWallet(scopeUid, nextAccounts);

    if (user) {
      setSyncStatus('syncing');
      const userRef = doc(db, 'users', user.uid);
      setDoc(userRef, { travelWallet: nextAccounts, updatedAt: new Date().toISOString() }, { merge: true })
        .then(() => setSyncStatus('synced'))
        .catch((err) => {
          console.warn('Failed to save travel wallet to cloud:', err);
          setSyncStatus('local');
        });
    }
  };

  const addAccount = (accountData: Omit<LoyaltyAccount, 'id' | 'updatedAt'>) => {
    const newAccount: LoyaltyAccount = {
      ...accountData,
      id: `wallet-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      updatedAt: new Date().toISOString()
    };
    persistAccounts([newAccount, ...accounts]);
  };

  const updateAccount = (id: string, updates: Partial<LoyaltyAccount>) => {
    const nextAccounts = accounts.map((acc) =>
      acc.id === id ? { ...acc, ...updates, updatedAt: new Date().toISOString() } : acc
    );
    persistAccounts(nextAccounts);
  };

  const deleteAccount = (id: string) => {
    const nextAccounts = accounts.filter((acc) => acc.id !== id);
    persistAccounts(nextAccounts);
  };

  const openWalletModal = () => setIsWalletModalOpen(true);
  const closeWalletModal = () => setIsWalletModalOpen(false);

  return (
    <TravelWalletContext.Provider
      value={{
        accounts,
        addAccount,
        updateAccount,
        deleteAccount,
        isWalletModalOpen,
        openWalletModal,
        closeWalletModal,
        syncStatus
      }}
    >
      {children}
    </TravelWalletContext.Provider>
  );
};

export const useTravelWallet = (): TravelWalletContextType => {
  const context = useContext(TravelWalletContext);
  if (!context) {
    throw new Error('useTravelWallet must be used within a TravelWalletProvider');
  }
  return context;
};
