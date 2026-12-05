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

function sanitizeLoyaltyAccount(raw: Partial<LoyaltyAccount> & { id: string; updatedAt: string }): LoyaltyAccount {
  const clean: LoyaltyAccount = {
    id: String(raw.id),
    category: raw.category || 'AIRLINE',
    programOrProvider: String(raw.programOrProvider || '').trim(),
    accountNumberOrCode: String(raw.accountNumberOrCode || '').trim(),
    updatedAt: String(raw.updatedAt || new Date().toISOString())
  };
  if (typeof raw.tierOrNotes === 'string' && raw.tierOrNotes.trim()) {
    clean.tierOrNotes = raw.tierOrNotes.trim();
  }
  if (typeof raw.expiryDate === 'string' && raw.expiryDate.trim()) {
    clean.expiryDate = raw.expiryDate.trim();
  }
  if (typeof raw.travelerName === 'string' && raw.travelerName.trim()) {
    clean.travelerName = raw.travelerName.trim();
  }
  return clean;
}

function sanitizeWalletList(list: unknown): LoyaltyAccount[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: LoyaltyAccount[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Partial<LoyaltyAccount>;
    if (!raw.id || !raw.programOrProvider || !raw.accountNumberOrCode) continue;
    const id = String(raw.id);
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(
      sanitizeLoyaltyAccount({
        ...raw,
        id,
        updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString()
      })
    );
  }
  return out;
}

function readScopedWallet(uid?: string | null): LoyaltyAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    // Purge legacy unscoped key so an earlier account's entries can never bleed into a new account
    localStorage.removeItem(WALLET_STORAGE_PREFIX);
    const saved = localStorage.getItem(getWalletStorageKey(uid));
    if (saved) {
      const parsed = JSON.parse(saved);
      return sanitizeWalletList(parsed);
    }
  } catch {
    // Fallback
  }
  return [];
}

function writeScopedWallet(uid: string | null | undefined, accounts: LoyaltyAccount[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getWalletStorageKey(uid), JSON.stringify(sanitizeWalletList(accounts)));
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
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());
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
          const cloudWallet: LoyaltyAccount[] = sanitizeWalletList(data.travelWallet).filter(
            (la) => !pendingDeletedIdsRef.current.has(la.id)
          );

          // Only check offline entries saved specifically under THIS user's scoped key
          const currentLocal = readScopedWallet(uidForListener).filter(
            (la) => !pendingDeletedIdsRef.current.has(la.id)
          );
          const missingInCloud = currentLocal.filter(
            (la) => !cloudWallet.some((ca) => ca.id === la.id)
          );

          if (missingInCloud.length > 0) {
            const merged = sanitizeWalletList([...missingInCloud, ...cloudWallet]);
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

  // Enqueue serialized write-through so rapid add/update/delete never race and failures leave local state clean
  const enqueueMutation = (buildNext: (current: LoyaltyAccount[]) => LoyaltyAccount[]): Promise<void> => {
    const scopeUid = user?.uid || null;
    const run = async () => {
      const nextAccounts = sanitizeWalletList(buildNext(accountsRef.current));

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
          if (activeScopeUidRef.current === scopeUid) {
            accountsRef.current = nextAccounts;
            setAccounts(nextAccounts);
            writeScopedWallet(scopeUid, nextAccounts);
            setSyncStatus('synced');
          }
        } catch (err) {
          console.warn('Failed to save travel wallet to cloud:', err);
          setSyncStatus('local');
          throw err;
        } finally {
          inFlightWritesRef.current = Math.max(0, inFlightWritesRef.current - 1);
        }
      } else {
        accountsRef.current = nextAccounts;
        setAccounts(nextAccounts);
        writeScopedWallet(null, nextAccounts);
      }
    };

    const nextTask = writeQueueRef.current.catch(() => undefined).then(run);
    writeQueueRef.current = nextTask.catch(() => undefined);
    return nextTask;
  };

  const addAccount = async (accountData: Omit<LoyaltyAccount, 'id' | 'updatedAt'>): Promise<void> => {
    const newAccount = sanitizeLoyaltyAccount({
      ...accountData,
      id: `wallet-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      updatedAt: new Date().toISOString()
    });
    await enqueueMutation((current) => [newAccount, ...current]);
  };

  const updateAccount = async (id: string, updates: Partial<LoyaltyAccount>): Promise<void> => {
    await enqueueMutation((current) =>
      current.map((acc) =>
        acc.id === id
          ? sanitizeLoyaltyAccount({ ...acc, ...updates, id: acc.id, updatedAt: new Date().toISOString() })
          : acc
      )
    );
  };

  const deleteAccount = async (id: string): Promise<void> => {
    pendingDeletedIdsRef.current.add(id);
    try {
      await enqueueMutation((current) => current.filter((acc) => acc.id !== id));
    } catch (err) {
      pendingDeletedIdsRef.current.delete(id);
      throw err;
    }
    setTimeout(() => {
      pendingDeletedIdsRef.current.delete(id);
    }, 3000);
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
