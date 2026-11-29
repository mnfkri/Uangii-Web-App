'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  ChevronRight,
  CornerDownLeft,
  Edit3,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useUangii } from '@/lib/uangii-store';
import {
  formatCompactIDR,
  formatIDR,
  parseQuickTransaction,
} from '@/lib/uangii-format';
import RingkasanBulanan from '@/components/RingkasanBulanan';

const CATEGORY_COLORS = [
  'bg-secondary',
  'bg-accent-teal',
  'bg-info-cyan',
  'bg-warning-amber',
  'bg-primary-fixed',
];

export default function BerandaPage() {
  const {
    data,
    openTxModal,
    addTransaction,
    deleteTransaction,
    showToast,
  } = useUangii();

  const [quickInput, setQuickInput] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const metrics = useMemo(() => {
    const liquidTotal = data.wallets.reduce((sum, w) => sum + w.balance, 0);
    const novTx = data.transactions.filter((t) => t.date.startsWith('2026-11'));
    const incomeTxs = novTx.filter((t) => t.type === 'INCOME');
    const expenseTxs = novTx.filter((t) => t.type === 'EXPENSE');

    const totalIncome = incomeTxs.reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = expenseTxs.reduce((sum, t) => sum + t.amount, 0);
    const surplus = totalIncome - totalExpense;
    const savingRate = totalIncome > 0 ? Math.max(0, Math.round((surplus / totalIncome) * 100)) : 0;

    // Category expense breakdown
    const catMap = new Map<string, number>();
    for (const tx of expenseTxs) {
      catMap.set(tx.category, (catMap.get(tx.category) || 0) + tx.amount);
    }

    const categories = Array.from(catMap.entries())
      .map(([name, amount]) => ({
        name,
        amount,
        pct: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    return {
      liquidTotal,
      walletCount: data.wallets.length,
      totalIncome,
      incomeCount: incomeTxs.length,
      totalExpense,
      expenseRatio: totalIncome > 0 ? Math.min(100, Math.round((totalExpense / (totalIncome * 1.15)) * 100)) : 72,
      savingRate,
      categories,
    };
  }, [data.wallets, data.transactions]);

  const recentTransactions = useMemo(
    () => data.transactions.slice(0, 5),
    [data.transactions]
  );

  const handleQuickSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!quickInput.trim()) {
      inputRef.current?.focus();
      return;
    }
    const parsed = parseQuickTransaction(quickInput, data.wallets);
    if (!parsed) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    addTransaction({
      title: parsed.title,
      category: parsed.category,
      walletId: parsed.wallet.id,
      walletName: parsed.wallet.name,
      type: parsed.type,
      amount: parsed.amount,
      date: '2026-11-28',
      time: `${hh}:${mm}`,
      note: 'Input Cepat',
    });

    setQuickInput('');
    showToast(`Tercatat: ${parsed.title} (${formatIDR(parsed.amount)})`);
  };

  const grade =
    metrics.savingRate >= 20
      ? 'A+'
      : metrics.savingRate >= 12
        ? 'A'
        : metrics.savingRate >= 5
          ? 'B+'
          : 'B';

  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
      {/* Top Bar: Context Heading & Quick Catat Trigger */}
      <div className="flex items-center justify-between gap-4 pb-1">
        <div className="flex items-center gap-3">
          <h1 className="text-[24px] text-text-primary tracking-tight font-bold">
            Beranda
          </h1>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-surface-container text-secondary">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
            Live
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openTxModal(null)}
            className="h-8 px-3.5 rounded-lg bg-primary-fixed text-on-primary-ink text-[12.5px] font-semibold flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all shadow-sm whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Transaksi</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Bulanan (Current Month 3-Column Summary) */}
      <RingkasanBulanan />

      {/* Quick Natural Language Input Bar & Quick Links */}
      <div className="flex flex-col gap-2.5">
        <form
          onSubmit={handleQuickSubmit}
          className="relative w-full rounded-xl bg-surface-solid border border-white/10 px-3 py-1.5 flex items-center justify-between shadow-sm transition-all duration-200 focus-within:border-secondary/60 focus-within:shadow-[0_0_0_1px_rgba(71,226,102,0.3)]"
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
            <Search className="w-[18px] h-[18px] text-text-muted shrink-0" />
            <input
              ref={inputRef}
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="Ketik transaksi cepat (cth: 'Kopi 28rb BCA')..."
              type="text"
              className="w-full bg-transparent text-[13.5px] text-text-primary placeholder:text-text-muted focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-7 px-2.5 rounded-md bg-surface-container-high hover:bg-surface-container-highest text-text-primary text-[12px] font-medium flex items-center gap-1.5 transition-colors shrink-0"
          >
            <span>Catat</span>
            <kbd className="text-[10px] text-text-muted px-1 py-0.5 bg-surface-container rounded font-mono inline-flex items-center">
              <CornerDownLeft className="w-2.5 h-2.5" />
            </kbd>
          </button>
        </form>

        <div className="flex items-center gap-1.5 overflow-x-auto text-[11.5px] font-medium text-text-muted">
          <span className="text-[11px] uppercase tracking-wider px-1 text-text-muted/70 shrink-0 font-semibold">
            Pintas
          </span>
          <Link
            href="/investasi"
            className="px-2.5 py-1 rounded-md bg-surface-container-low hover:bg-surface-container text-on-surface hover:text-text-primary transition-colors shrink-0 whitespace-nowrap"
          >
            Investasi
          </Link>
          <Link
            href="/perencanaan"
            className="px-2.5 py-1 rounded-md bg-surface-container-low hover:bg-surface-container text-on-surface hover:text-text-primary transition-colors shrink-0 whitespace-nowrap"
          >
            Perencanaan
          </Link>
          <Link
            href="/analitik"
            className="px-2.5 py-1 rounded-md bg-surface-container-low hover:bg-surface-container text-on-surface hover:text-text-primary transition-colors shrink-0 whitespace-nowrap"
          >
            Analitik
          </Link>
          <Link
            href="/sync-cadangan"
            className="px-2.5 py-1 rounded-md bg-surface-container-low hover:bg-surface-container text-on-surface hover:text-text-primary transition-colors shrink-0 whitespace-nowrap"
          >
            Sync
          </Link>
        </div>
      </div>

      {/* 3-Column Financial KPI Snapshot Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-xl bg-surface-solid border border-white/10 p-3.5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-text-muted text-[11.5px] font-medium">
            <span className="uppercase tracking-wider font-semibold">
              Kekayaan Bersih
            </span>
            <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-income-surplus/10 text-income-surplus tabular-nums">
              +4.2%
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-[21px] text-text-primary font-bold tracking-tight tabular-nums">
              {formatIDR(metrics.liquidTotal)}
            </span>
            <span className="text-[11.5px] text-text-muted tabular-nums">
              {metrics.walletCount} akun
            </span>
          </div>
          <div className="mt-2 w-full bg-surface-container rounded-full h-1 overflow-hidden">
            <div className="bg-secondary h-full rounded-full w-[78%]" />
          </div>
        </div>

        <div className="rounded-xl bg-surface-solid border border-white/10 p-3.5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-text-muted text-[11.5px] font-medium">
            <span className="uppercase tracking-wider font-semibold">
              Pemasukan
            </span>
            <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-income-surplus/10 text-income-surplus tabular-nums">
              +Rp 3.76M
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-[21px] text-income-surplus font-bold tracking-tight tabular-nums">
              {formatIDR(metrics.totalIncome, true)}
            </span>
            <span className="text-[11.5px] text-text-muted tabular-nums">
              {metrics.incomeCount} tx
            </span>
          </div>
          <div className="mt-2 w-full bg-surface-container rounded-full h-1 overflow-hidden">
            <div className="bg-income-surplus h-full rounded-full w-[84%]" />
          </div>
        </div>

        <div className="rounded-xl bg-surface-solid border border-white/10 p-3.5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-text-muted text-[11.5px] font-medium">
            <span className="uppercase tracking-wider font-semibold">
              Pengeluaran
            </span>
            <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-expense-danger/10 text-expense-danger tabular-nums">
              {metrics.expenseRatio}% limit
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-[21px] text-expense-danger font-bold tracking-tight tabular-nums">
              {formatIDR(-metrics.totalExpense)}
            </span>
            <span className="text-[11.5px] text-secondary font-medium">
              {metrics.expenseRatio <= 85 ? 'Aman' : 'Waspada'}
            </span>
          </div>
          <div className="mt-2 w-full bg-surface-container rounded-full h-1 overflow-hidden">
            <div
              className="bg-expense-danger h-full rounded-full transition-all duration-500"
              style={{ width: `${metrics.expenseRatio}%` }}
            />
          </div>
        </div>
      </div>

      {/* Asymmetrical Cockpit Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Transaksi Terbaru */}
        <div className="lg:col-span-7 flex flex-col gap-2.5 bg-surface-solid border border-white/10 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
            <div className="flex items-center gap-2">
              <h2 className="text-[14px] font-semibold text-text-primary">
                Transaksi Terbaru
              </h2>
              <span className="text-[11px] text-text-muted px-1.5 py-0.5 rounded bg-surface-container">
                Hari ini
              </span>
            </div>
            <Link
              href="/transaksi"
              className="text-[12px] text-secondary hover:text-primary-fixed transition-colors font-medium flex items-center gap-0.5 whitespace-nowrap"
            >
              <span>Lihat semua</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col gap-1">
            {recentTransactions.map((tx, idx) => {
              const isIncome = tx.type === 'INCOME';
              const isTransfer = tx.type === 'TRANSFER';
              return (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: idx * 0.045,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group relative flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-surface-container-high transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] font-semibold text-text-primary truncate">
                        {tx.title}
                      </span>
                      <span className="text-[11px] text-text-muted truncate">
                        {tx.category} · {tx.walletName}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-[13px] font-semibold font-mono tabular-nums ${
                        isIncome
                          ? 'text-income-surplus'
                          : isTransfer
                            ? 'text-info-cyan'
                            : 'text-expense-danger'
                      }`}
                    >
                      {isIncome
                        ? `+${formatIDR(tx.amount)}`
                        : isTransfer
                          ? formatIDR(tx.amount)
                          : `-${formatIDR(tx.amount)}`}
                    </span>
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => openTxModal(tx)}
                        className="w-6 h-6 rounded hover:bg-surface-container text-text-muted hover:text-text-primary flex items-center justify-center"
                        title="Edit transaksi"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          deleteTransaction(tx.id);
                        }}
                        className="w-6 h-6 rounded hover:bg-error-container/40 text-text-muted hover:text-expense-danger flex items-center justify-center"
                        title="Hapus transaksi"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            {recentTransactions.length === 0 && (
              <div className="py-8 text-center text-xs text-text-muted">
                Belum ada transaksi tercatat. Gunakan kolom di atas untuk mencatat.
              </div>
            )}
          </div>
          {openMenuId && null}
        </div>

        {/* Right: Kategori Pengeluaran & Skor Tabungan */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex flex-col gap-3 bg-surface-solid border border-white/10 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
              <h2 className="text-[14px] font-semibold text-text-primary">
                Kategori Pengeluaran
              </h2>
              <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                Bulan Ini
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {metrics.categories.map((cat, idx) => (
                <div key={cat.name} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-text-primary font-medium flex items-center gap-1.5 truncate">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
                        }`}
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="text-text-muted tabular-nums shrink-0">
                      <span className="text-text-primary font-semibold font-mono">
                        {formatCompactIDR(cat.amount)}
                      </span>{' '}
                      ({cat.pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-surface-container rounded-full h-1 overflow-hidden">
                    <div
                      className={`${
                        CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
                      } h-full rounded-full transition-all duration-500`}
                      style={{ width: `${Math.max(4, cat.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-surface-solid border border-white/10 px-3.5 py-3 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2.5">
              <BadgeCheck className="w-[18px] h-[18px] text-income-surplus shrink-0" />
              <div className="flex flex-col">
                <span className="text-[12.5px] font-semibold text-text-primary">
                  Skor Tabungan Sehat
                </span>
                <span className="text-[11px] text-text-muted tabular-nums">
                  Surplus arus kas {metrics.savingRate}%
                </span>
              </div>
            </div>
            <span className="text-income-surplus text-[16px] font-bold font-mono tabular-nums">
              {grade}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
