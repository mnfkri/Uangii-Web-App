'use client';

import React, { useMemo } from 'react';
import { ArrowDownLeft, ArrowUpRight, PiggyBank } from 'lucide-react';
import { useUangii } from '@/lib/uangii-store';
import { formatIDR } from '@/lib/uangii-format';

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export default function RingkasanBulanan() {
  const { data } = useUangii();

  const summary = useMemo(() => {
    const now = new Date();
    const calendarKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const hasCurrentCalendarTx = data.transactions.some((tx) =>
      tx.date.startsWith(calendarKey)
    );

    const latestTxMonth = data.transactions
      .map((tx) => tx.date.slice(0, 7))
      .sort()
      .pop();

    const activeMonthKey = hasCurrentCalendarTx
      ? calendarKey
      : latestTxMonth || calendarKey;

    const [yearStr, monthStr] = activeMonthKey.split('-');
    const year = parseInt(yearStr, 10) || now.getFullYear();
    const monthIndex = Math.max(0, Math.min(11, (parseInt(monthStr, 10) || 1) - 1));
    const monthLabel = `${INDONESIAN_MONTHS[monthIndex]} ${year}`;

    const monthTransactions = data.transactions.filter((tx) =>
      tx.date.startsWith(activeMonthKey)
    );

    const incomeTxs = monthTransactions.filter((tx) => tx.type === 'INCOME');
    const expenseTxs = monthTransactions.filter((tx) => tx.type === 'EXPENSE');

    const totalIncome = incomeTxs.reduce((sum, tx) => sum + tx.amount, 0);
    const totalExpense = expenseTxs.reduce((sum, tx) => sum + tx.amount, 0);
    const netSavings = totalIncome - totalExpense;

    const savingsRate =
      totalIncome > 0
        ? Math.max(0, Math.min(100, (netSavings / totalIncome) * 100))
        : 0;
    const expenseRatio =
      totalIncome > 0
        ? Math.min(100, Math.round((totalExpense / totalIncome) * 100))
        : 0;

    const savingsStatus =
      savingsRate >= 20
        ? 'Optimal'
        : savingsRate >= 10
          ? 'Sehat'
          : netSavings >= 0
            ? 'Waspada'
            : 'Defisit';

    return {
      monthLabel,
      totalCount: monthTransactions.length,
      incomeCount: incomeTxs.length,
      expenseCount: expenseTxs.length,
      totalIncome,
      totalExpense,
      netSavings,
      savingsRate,
      expenseRatio,
      savingsStatus,
    };
  }, [data.transactions]);

  return (
    <section aria-labelledby="ringkasan-bulanan-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2
            id="ringkasan-bulanan-heading"
            className="text-[15px] font-bold text-text-primary tracking-tight"
          >
            Ringkasan Bulanan
          </h2>
          <span className="text-xs text-text-muted">
            {summary.monthLabel} · {summary.totalCount} transaksi
          </span>
        </div>
        <span className="text-xs text-text-muted tabular-nums font-mono">
          Target tabungan ≥20%
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Card 1: Pemasukan */}
        <div className="rounded-xl bg-surface-solid border border-white/10 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-text-muted">
              Pemasukan Bulan Ini
            </span>
            <div className="w-7 h-7 rounded-lg bg-income-surplus/15 text-income-surplus flex items-center justify-center shrink-0">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[22px] font-bold font-mono tabular-nums tracking-tight text-income-surplus">
              {formatIDR(summary.totalIncome, true)}
            </span>
            <span className="text-xs text-text-muted tabular-nums">
              {summary.incomeCount} transaksi masuk · Arus kas aktif
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-income-surplus transition-all duration-500"
              style={{ width: summary.totalIncome > 0 ? '100%' : '0%' }}
            />
          </div>
        </div>

        {/* Card 2: Pengeluaran */}
        <div className="rounded-xl bg-surface-solid border border-white/10 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-text-muted">
              Pengeluaran Bulan Ini
            </span>
            <div className="w-7 h-7 rounded-lg bg-expense-danger/15 text-expense-danger flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[22px] font-bold font-mono tabular-nums tracking-tight text-expense-danger">
              {formatIDR(-summary.totalExpense)}
            </span>
            <span className="text-xs text-text-muted tabular-nums">
              {summary.expenseCount} transaksi keluar · {summary.expenseRatio}% dari pemasukan
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-expense-danger transition-all duration-500"
              style={{ width: `${summary.expenseRatio}%` }}
            />
          </div>
        </div>

        {/* Card 3: Rasio Tabungan */}
        <div className="rounded-xl bg-surface-solid border border-white/10 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-text-muted">
              Rasio Tabungan
            </span>
            <div className="w-7 h-7 rounded-lg bg-primary-fixed/15 text-primary-fixed flex items-center justify-center shrink-0">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[22px] font-bold font-mono tabular-nums tracking-tight text-primary-fixed">
                {summary.savingsRate.toFixed(1).replace('.', ',')}%
              </span>
              <span
                className={`text-xs font-semibold ${
                  summary.netSavings >= 0 ? 'text-secondary' : 'text-expense-danger'
                }`}
              >
                {summary.savingsStatus}
              </span>
            </div>
            <span className="text-xs text-text-muted tabular-nums font-mono">
              Surplus {formatIDR(summary.netSavings, true)}
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-income-surplus to-primary-fixed transition-all duration-500"
              style={{ width: `${Math.min(100, Math.round(summary.savingsRate))}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
