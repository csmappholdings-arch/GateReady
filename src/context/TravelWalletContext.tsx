import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { LoyaltyAccount } from '../types/travel';
import { useAuth } from './AuthContext';
import { db } from '../lib/firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { getWalletStorageKey, WALLET_STORAGE_PREFIX } from '../utils/accountStorage';

interface TravelWalletContextType {
  accounts: LoyaltyAccount[];
  addAccount: (account: Omit<LoyaltyAccount, 'id' | 'updatedAt'>) => Promise<void>;
  updateAccount: (id: string, updates: Partial<LoyaltyAccount>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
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
  const accountsRef = useRef<LoyaltyAccount[]>([]);
  const activeScopeUidRef = useRef<string | null | undefined>(undefined);
  const inFlightWritesRef = useRef<number>(0);
  const pendingDeletedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    accountsRef.current = accounts;
  }, [accounts]);

  // Sync strictly scoped per UID; reset cleanly when auth state or active UID changes
  useEffect(() => {
    if (authLoading) return;

    const scopeUid = user?.uid || null;
    if (activeScopeUidRef.current !== scopeUid) {
      const hadPreviousScope = activeScopeUidRef.current !== undefined;
      activeScopeUidRef.current = scopeUid;
      inFlightWritesRef.current = 0;
      pendingDeletedIdsRef.current.clear();
      if (hadPreviousScope) {
        setIsWalletModalOpen(false);
      }
      const nextScoped = readScopedWallet(scopeUid);
      accountsRef.current = nextScoped;
      setAccounts(nextScoped);
    }

    if (!user) {
      setSyncStatus('local');
      return;
    }

    setSyncStatus('syncing');
    const userRef = doc(db, 'users', user.uid);
    const uidForListener = user.uid;

    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (activeScopeUidRef.current !== uidForListener) return;
        // Skip overwriting local state while an explicit user write is still committing
        if (inFlightWritesRef.current > 0) return;

        if (snapshot.exists()) {
          const data = snapshot.data();
          const cloudWallet: LoyaltyAccount[] = Array.isArray(data.travelWallet)
            ? data.travelWallet.filter((la: LoyaltyAccount) => !pendingDeletedIdsRef.current.has(la.id))
            : [];

          // Only check offline entries saved specifically under THIS user's scoped key
          const currentLocal = readScopedWallet(uidForListener).filter(
            (la) => !pendingDeletedIdsRef.current.has(la.id)
          );
          const missingInCloud = currentLocal.filter(
            (la) => !cloudWallet.some((ca) => ca.id === la.id)
          );

          if (missingInCloud.length > 0) {
            const merged = [...missingInCloud, ...cloudWallet];
            accountsRef.current = merged;
            setAccounts(merged);
            writeScopedWallet(uidForListener, merged);
            setDoc(userRef, { travelWallet: merged, updatedAt: new Date().toISOString() }, { merge: true })
              .catch((err) => console.warn('Failed to merge scoped wallet to cloud:', err));
          } else {
            accountsRef.current = cloudWallet;
            setAccounts(cloudWallet);
            writeScopedWallet(uidForListener, cloudWallet);
          }
        } else {
          // New/empty Firestore profile starts with only this UID's own local entries (empty for new accounts)
          const currentLocal = readScopedWallet(uidForListener).filter(
            (la) => !pendingDeletedIdsRef.current.has(la.id)
          );
          accountsRef.current = currentLocal;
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

  // Persist strictly to current user's scoped local storage & Firestore (awaited when signed in)
  const persistAccounts = async (nextAccounts: LoyaltyAccount[]): Promise<void> => {
    const scopeUid = user?.uid || null;
    accountsRef.current = nextAccounts;
    setAccounts(nextAccounts);
    writeScopedWallet(scopeUid, nextAccounts);

    if (user) {
      inFlightWritesRef.current += 1;
      setSyncStatus('syncing');
      const userRef = doc(db, 'users', user.uid);
      try {
        await setDoc(
          userRef,
          { travelWallet: nextAccounts, updatedAt: new Date().toISOString() },
          { merge: true }
        );
        setSyncStatus('synced');
      } catch (err) {
        console.warn('Failed to save travel wallet to cloud:', err);
        setSyncStatus('local');
        throw err;
      } finally {
        inFlightWritesRef.current = Math.max(0, inFlightWritesRef.current - 1);
      }
    }
  };

  const addAccount = async (accountData: Omit<LoyaltyAccount, 'id' | 'updatedAt'>): Promise<void> => {
    const newAccount: LoyaltyAccount = {
      ...accountData,
      id: `wallet-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      updatedAt: new Date().toISOString()
    };
    const nextAccounts = [newAccount, ...accountsRef.current];
    await persistAccounts(nextAccounts);
  };

  const updateAccount = async (id: string, updates: Partial<LoyaltyAccount>): Promise<void> => {
    const nextAccounts = accountsRef.current.map((acc) =>
      acc.id === id ? { ...acc, ...updates, updatedAt: new Date().toISOString() } : acc
    );
    await persistAccounts(nextAccounts);
  };

  const deleteAccount = async (id: string): Promise<void> => {
    pendingDeletedIdsRef.current.add(id);
    const nextAccounts = accountsRef.current.filter((acc) => acc.id !== id);
    try {
      await persistAccounts(nextAccounts);
    } finally {
      setTimeout(() => {
        pendingDeletedIdsRef.current.delete(id);
      }, 3000);
    }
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
