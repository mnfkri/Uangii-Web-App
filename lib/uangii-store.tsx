'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { INITIAL_VAULT_DATA } from './uangii-seed';
import type {
  BudgetItem,
  CategoryConfig,
  DebtRecord,
  InvestmentAsset,
  RecurringBill,
  SavingsGoal,
  SyncState,
  Transaction,
  UangiiVaultData,
  Wallet,
} from './uangii-types';

const STORAGE_KEY = 'uangii_web_vault_v1';

interface UangiiContextValue {
  data: UangiiVaultData;
  isHydrated: boolean;
  isTxModalOpen: boolean;
  editingTx: Transaction | null;
  toastMessage: string | null;
  openTxModal: (tx?: Transaction | null) => void;
  closeTxModal: () => void;
  showToast: (msg: string) => void;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: string) => void;
  addWallet: (wallet: Omit<Wallet, 'id'>) => void;
  updateWallet: (wallet: Wallet) => void;
  deleteWallet: (id: string) => void;
  addInvestment: (asset: Omit<InvestmentAsset, 'id'>) => void;
  updateInvestmentPrice: (id: string, newPrice: number) => void;
  deleteInvestment: (id: string) => void;
  addBudget: (budget: Omit<BudgetItem, 'id'>) => void;
  deleteBudget: (id: string) => void;
  addGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  topUpGoal: (id: string, amount: number) => void;
  deleteGoal: (id: string) => void;
  toggleBillPaid: (id: string) => void;
  addBill: (bill: Omit<RecurringBill, 'id'>) => void;
  toggleDebtSettled: (id: string) => void;
  addDebt: (debt: Omit<DebtRecord, 'id'>) => void;
  addCategory: (cat: Omit<CategoryConfig, 'id'>) => void;
  deleteCategory: (id: string) => void;
  updateSyncState: (patch: Partial<SyncState>) => void;
  replaceVaultData: (nextData: UangiiVaultData) => void;
  resetVaultData: () => void;
}

const UangiiContext = createContext<UangiiContextValue | null>(null);

export function UangiiProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<UangiiVaultData>(INITIAL_VAULT_DATA);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<UangiiVaultData>;
          if (parsed && Array.isArray(parsed.wallets) && Array.isArray(parsed.transactions)) {
            setData({
              ...INITIAL_VAULT_DATA,
              ...parsed,
              sync: { ...INITIAL_VAULT_DATA.sync, ...(parsed.sync || {}) },
            });
          }
        }
      } catch {
        // Fall back to seed data
      } finally {
        setIsHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data, isHydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  const openTxModal = useCallback((tx: Transaction | null = null) => {
    setEditingTx(tx);
    setIsTxModalOpen(true);
  }, []);

  const closeTxModal = useCallback(() => {
    setIsTxModalOpen(false);
    setEditingTx(null);
  }, []);

  const addTransaction = useCallback(
    (txInput: Omit<Transaction, 'id'>) => {
      const newTx: Transaction = {
        ...txInput,
        id: `tx-${Date.now()}`,
      };

      setData((prev) => {
        const nextWallets = prev.wallets.map((w) => {
          if (w.id === newTx.walletId) {
            if (newTx.type === 'EXPENSE' || newTx.type === 'TRANSFER') {
              return { ...w, balance: w.balance - newTx.amount };
            }
            if (newTx.type === 'INCOME') {
              return { ...w, balance: w.balance + newTx.amount };
            }
          }
          if (newTx.type === 'TRANSFER' && newTx.toWalletId && w.id === newTx.toWalletId) {
            return { ...w, balance: w.balance + newTx.amount };
          }
          return w;
        });

        const nextBudgets =
          newTx.type === 'EXPENSE'
            ? prev.budgets.map((b) =>
                b.category.toLowerCase() === newTx.category.toLowerCase()
                  ? { ...b, spent: b.spent + newTx.amount }
                  : b
              )
            : prev.budgets;

        return {
          ...prev,
          wallets: nextWallets,
          budgets: nextBudgets,
          transactions: [newTx, ...prev.transactions],
        };
      });
      showToast('Transaksi tersimpan ke brankas lokal.');
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    (updated: Transaction) => {
      setData((prev) => {
        const existing = prev.transactions.find((t) => t.id === updated.id);
        let nextWallets = prev.wallets;

        if (existing) {
          // Revert old balance impact, then apply updated balance impact
          nextWallets = prev.wallets.map((w) => {
            let bal = w.balance;
            if (w.id === existing.walletId) {
              if (existing.type === 'EXPENSE' || existing.type === 'TRANSFER') bal += existing.amount;
              if (existing.type === 'INCOME') bal -= existing.amount;
            }
            if (existing.type === 'TRANSFER' && existing.toWalletId && w.id === existing.toWalletId) {
              bal -= existing.amount;
            }

            if (w.id === updated.walletId) {
              if (updated.type === 'EXPENSE' || updated.type === 'TRANSFER') bal -= updated.amount;
              if (updated.type === 'INCOME') bal += updated.amount;
            }
            if (updated.type === 'TRANSFER' && updated.toWalletId && w.id === updated.toWalletId) {
              bal += updated.amount;
            }
            return { ...w, balance: bal };
          });
        }

        return {
          ...prev,
          wallets: nextWallets,
          transactions: prev.transactions.map((t) => (t.id === updated.id ? updated : t)),
        };
      });
      showToast('Perubahan transaksi berhasil disimpan.');
    },
    [showToast]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.transactions.find((t) => t.id === id);
        let nextWallets = prev.wallets;
        if (target) {
          nextWallets = prev.wallets.map((w) => {
            if (w.id === target.walletId) {
              if (target.type === 'EXPENSE' || target.type === 'TRANSFER') {
                return { ...w, balance: w.balance + target.amount };
              }
              if (target.type === 'INCOME') {
                return { ...w, balance: w.balance - target.amount };
              }
            }
            if (target.type === 'TRANSFER' && target.toWalletId && w.id === target.toWalletId) {
              return { ...w, balance: w.balance - target.amount };
            }
            return w;
          });
        }
        return {
          ...prev,
          wallets: nextWallets,
          transactions: prev.transactions.filter((t) => t.id !== id),
        };
      });
      showToast('Catatan transaksi dihapus.');
    },
    [showToast]
  );

  const addWallet = useCallback(
    (wallet: Omit<Wallet, 'id'>) => {
      const next: Wallet = { ...wallet, id: `w-${Date.now()}` };
      setData((prev) => ({ ...prev, wallets: [next, ...prev.wallets] }));
      showToast('Dompet baru tersimpan ke brankas lokal.');
    },
    [showToast]
  );

  const updateWallet = useCallback(
    (wallet: Wallet) => {
      setData((prev) => ({
        ...prev,
        wallets: prev.wallets.map((w) => (w.id === wallet.id ? wallet : w)),
      }));
      showToast('Informasi dompet diperbarui.');
    },
    [showToast]
  );

  const deleteWallet = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        wallets: prev.wallets.filter((w) => w.id !== id),
      }));
      showToast('Akun dompet dihapus.');
    },
    [showToast]
  );

  const addInvestment = useCallback(
    (asset: Omit<InvestmentAsset, 'id'>) => {
      const next: InvestmentAsset = { ...asset, id: `inv-${Date.now()}` };
      setData((prev) => ({ ...prev, investments: [next, ...prev.investments] }));
      showToast(`${next.ticker} ditambahkan ke portofolio.`);
    },
    [showToast]
  );

  const updateInvestmentPrice = useCallback(
    (id: string, newPrice: number) => {
      setData((prev) => ({
        ...prev,
        investments: prev.investments.map((a) =>
          a.id === id ? { ...a, currentPrice: newPrice } : a
        ),
      }));
      showToast('Valuasi harga aset diperbarui.');
    },
    [showToast]
  );

  const deleteInvestment = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        investments: prev.investments.filter((a) => a.id !== id),
      }));
      showToast('Aset investasi dihapus.');
    },
    [showToast]
  );

  const addBudget = useCallback(
    (budget: Omit<BudgetItem, 'id'>) => {
      setData((prev) => {
        const exists = prev.budgets.find(
          (b) => b.category.toLowerCase() === budget.category.toLowerCase()
        );
        if (exists) {
          return {
            ...prev,
            budgets: prev.budgets.map((b) =>
              b.id === exists.id ? { ...b, limit: budget.limit } : b
            ),
          };
        }
        return {
          ...prev,
          budgets: [...prev.budgets, { ...budget, id: `b-${Date.now()}` }],
        };
      });
      showToast('Batas anggaran bulanan disimpan.');
    },
    [showToast]
  );

  const deleteBudget = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        budgets: prev.budgets.filter((b) => b.id !== id),
      }));
      showToast('Kategori anggaran dihapus.');
    },
    [showToast]
  );

  const addGoal = useCallback(
    (goal: Omit<SavingsGoal, 'id'>) => {
      setData((prev) => ({
        ...prev,
        goals: [...prev.goals, { ...goal, id: `g-${Date.now()}` }],
      }));
      showToast('Target tabungan baru ditambahkan.');
    },
    [showToast]
  );

  const topUpGoal = useCallback(
    (id: string, amount: number) => {
      setData((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === id ? { ...g, currentAmount: Math.min(g.targetAmount, g.currentAmount + amount) } : g
        ),
      }));
      showToast('Alokasi target tabungan diperbarui.');
    },
    [showToast]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
      }));
      showToast('Target tabungan dihapus.');
    },
    [showToast]
  );

  const toggleBillPaid = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        bills: prev.bills.map((b) =>
          b.id === id ? { ...b, paidThisMonth: !b.paidThisMonth } : b
        ),
      }));
      showToast('Status tagihan diperbarui.');
    },
    [showToast]
  );

  const addBill = useCallback(
    (bill: Omit<RecurringBill, 'id'>) => {
      setData((prev) => ({
        ...prev,
        bills: [...prev.bills, { ...bill, id: `bill-${Date.now()}` }],
      }));
      showToast('Tagihan rutin baru ditambahkan.');
    },
    [showToast]
  );

  const toggleDebtSettled = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        debts: prev.debts.map((d) => (d.id === id ? { ...d, settled: !d.settled } : d)),
      }));
      showToast('Status hutang/piutang diperbarui.');
    },
    [showToast]
  );

  const addDebt = useCallback(
    (debt: Omit<DebtRecord, 'id'>) => {
      setData((prev) => ({
        ...prev,
        debts: [{ ...debt, id: `d-${Date.now()}` }, ...prev.debts],
      }));
      showToast('Catatan hutang/piutang ditambahkan.');
    },
    [showToast]
  );

  const addCategory = useCallback(
    (cat: Omit<CategoryConfig, 'id'>) => {
      setData((prev) => ({
        ...prev,
        categories: [...prev.categories, { ...cat, id: `cat-${Date.now()}` }],
      }));
      showToast('Kategori baru ditambahkan.');
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== id),
      }));
      showToast('Kategori dihapus.');
    },
    [showToast]
  );

  const updateSyncState = useCallback((patch: Partial<SyncState>) => {
    setData((prev) => ({
      ...prev,
      sync: { ...prev.sync, ...patch },
    }));
  }, []);

  const replaceVaultData = useCallback(
    (nextData: UangiiVaultData) => {
      setData({
        ...INITIAL_VAULT_DATA,
        ...nextData,
        sync: { ...INITIAL_VAULT_DATA.sync, ...(nextData.sync || {}) },
      });
      showToast('Brankas berhasil dipulihkan.');
    },
    [showToast]
  );

  const resetVaultData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setData(INITIAL_VAULT_DATA);
    showToast('Sesi dibersihkan dan brankas diatur ulang.');
  }, [showToast]);

  return (
    <UangiiContext.Provider
      value={{
        data,
        isHydrated,
        isTxModalOpen,
        editingTx,
        toastMessage,
        openTxModal,
        closeTxModal,
        showToast,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addWallet,
        updateWallet,
        deleteWallet,
        addInvestment,
        updateInvestmentPrice,
        deleteInvestment,
        addBudget,
        deleteBudget,
        addGoal,
        topUpGoal,
        deleteGoal,
        toggleBillPaid,
        addBill,
        toggleDebtSettled,
        addDebt,
        addCategory,
        deleteCategory,
        updateSyncState,
        replaceVaultData,
        resetVaultData,
      }}
    >
      {children}
    </UangiiContext.Provider>
  );
}

export function useUangii() {
  const ctx = useContext(UangiiContext);
  if (!ctx) {
    throw new Error('useUangii must be used within UangiiProvider');
  }
  return ctx;
}
