'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { useUangii } from '@/lib/uangii-store';
import { formatIDR, formatShortJuta } from '@/lib/uangii-format';

type PeriodMode = 'Bulanan' | 'Kuartal' | 'Tahunan';

interface CashflowBar {
  label: string;
  income: number;
  expense: number;
  incomePct: number;
  expensePct: number;
}

const CASHFLOW_SERIES: Record<PeriodMode, CashflowBar[]> = {
  Bulanan: [
    { label: 'Jun', income: 1_100_000, expense: 820_000, incomePct: 8, expensePct: 6 },
    { label: 'Jul', income: 1_450_000, expense: 1_050_000, incomePct: 11, expensePct: 8 },
    { label: 'Agu', income: 1_650_000, expense: 1_320_000, incomePct: 13, expensePct: 10 },
    { label: 'Sep', income: 10_200_000, expense: 6_400_000, incomePct: 42, expensePct: 26 },
    { label: 'Okt', income: 15_800_000, expense: 11_400_000, incomePct: 58, expensePct: 48 },
    { label: 'Nov', income: 23_563_393, expense: 17_903_393, incomePct: 92, expensePct: 68 },
  ],
  Kuartal: [
    { label: 'Q1', income: 12_400_000, expense: 9_800_000, incomePct: 32, expensePct: 25 },
    { label: 'Q2', income: 16_900_000, expense: 12_100_000, incomePct: 44, expensePct: 31 },
    { label: 'Q3', income: 29_100_000, expense: 18_700_000, incomePct: 64, expensePct: 41 },
    { label: 'Q4', income: 39_363_393, expense: 29_303_393, incomePct: 92, expensePct: 68 },
  ],
  Tahunan: [
    { label: '2023', income: 112_000_000, expense: 89_000_000, incomePct: 54, expensePct: 43 },
    { label: '2024', income: 148_000_000, expense: 114_000_000, incomePct: 71, expensePct: 55 },
    { label: '2025', income: 176_000_000, expense: 131_000_000, incomePct: 84, expensePct: 62 },
    { label: '2026', income: 198_500_000, expense: 144_200_000, incomePct: 94, expensePct: 69 },
  ],
};

export default function AnalitikPage() {
  const { data, openTxModal } = useUangii();
  const [periodMode, setPeriodMode] = useState<PeriodMode>('Bulanan');
  const [hoveredBar, setHoveredBar] = useState<CashflowBar | null>(null);

  const analytics = useMemo(() => {
    const liquidCash = data.wallets.reduce((sum, w) => sum + w.balance, 0);
    const portfolioVal = data.investments.reduce(
      (sum, a) => sum + Math.round(a.units * a.currentPrice),
      0
    );
    const totalWealth = liquidCash + portfolioVal;
    const cashPct = totalWealth > 0 ? Math.round((liquidCash / totalWealth) * 100) : 15;
    const invPct = Math.max(0, 100 - cashPct);

    const novTx = data.transactions.filter((t) => t.date.startsWith('2026-11'));
    const income = novTx
      .filter((t) => t.type === 'INCOME')
      .reduce((s, t) => s + t.amount, 0);
    const expense = novTx
      .filter((t) => t.type === 'EXPENSE')
      .reduce((s, t) => s + t.amount, 0);

    const savingRate = income > 0 ? Math.max(0, Math.round(((income - expense) / income) * 100)) : 16;
    const dailyAvg = Math.round(expense / 30);
    const runwayMonths = expense > 0 ? Number((liquidCash / expense).toFixed(1)) : 0.5;

    // SVG circle circumference = 2 * pi * 48 = 301.59
    const circumference = 301.6;
    const cashArc = (cashPct / 100) * circumference;

    return {
      liquidCash,
      portfolioVal,
      totalWealth,
      cashPct,
      invPct,
      savingRate,
      dailyAvg,
      runwayMonths,
      circumference,
      cashArc,
    };
  }, [data.wallets, data.investments, data.transactions]);

  const bars = CASHFLOW_SERIES[periodMode];
  const activeBar = hoveredBar || bars[bars.length - 1];

  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-7">
      {/* Top Screen Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[28px] text-text-primary tracking-tight font-extrabold">
            Analitik Visual
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-accent-mint text-[11px] uppercase tracking-wider font-bold">
            Live Audit
          </span>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center bg-surface-container-low rounded-xl p-1 shadow-sm">
            {(['Bulanan', 'Kuartal', 'Tahunan'] as PeriodMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setPeriodMode(mode);
                  setHoveredBar(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap ${
                  periodMode === mode
                    ? 'bg-surface-container-high text-primary-fixed font-semibold shadow-sm'
                    : 'text-text-muted hover:text-on-surface'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => openTxModal(null)}
            className="h-10 px-4 rounded-xl bg-gradient-to-r from-primary-fixed to-income-surplus text-on-primary-ink text-xs font-bold flex items-center gap-1.5 shadow-[0_8px_24px_-10px_rgba(48,209,88,0.6)] hover:opacity-95 active:scale-95 transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Transaksi</span>
          </button>
        </div>
      </div>

      {/* Top KPI Grid: 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Saving Rate */}
        <div className="relative overflow-hidden rounded-2xl bg-surface-glass backdrop-blur-xl p-4 shadow-xl border border-white/5 flex flex-col justify-between gap-3 hover:bg-surface-container-high transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] uppercase tracking-widest text-text-muted font-bold">
              Saving Rate
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container-high text-secondary text-xs font-semibold tabular-nums">
              <TrendingUp className="w-3.5 h-3.5" />
              +3.4%
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-[30px] font-extrabold text-text-primary tracking-tight tabular-nums font-mono">
              {analytics.savingRate}%
            </span>
            <span className="text-xs text-secondary font-semibold">Aman</span>
          </div>
          <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-income-surplus to-primary-fixed h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, analytics.savingRate)}%` }}
            />
          </div>
        </div>

        {/* Card 2: Rata-Rata Harian */}
        <div className="relative overflow-hidden rounded-2xl bg-surface-glass backdrop-blur-xl p-4 shadow-xl border border-white/5 flex flex-col justify-between gap-3 hover:bg-surface-container-high transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] uppercase tracking-widest text-text-muted font-bold">
              Rata-Rata Harian
            </span>
            <span className="p-1.5 rounded-lg bg-surface-container text-text-muted">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-[28px] font-extrabold text-text-primary tracking-tight tabular-nums font-mono">
              {formatIDR(analytics.dailyAvg)}
            </span>
            <span className="text-xs text-secondary font-semibold">Terkendali</span>
          </div>
          <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
            <div className="bg-info-cyan h-full rounded-full transition-all duration-700 w-[85%]" />
          </div>
        </div>

        {/* Card 3: Emergency Runway */}
        <div className="relative overflow-hidden rounded-2xl bg-surface-glass backdrop-blur-xl p-4 shadow-xl border border-white/5 flex flex-col justify-between gap-3 hover:bg-surface-container-high transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] uppercase tracking-widest text-text-muted font-bold">
              Emergency Runway
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-error-container/30 text-expense-danger text-xs font-bold">
              <AlertTriangle className="w-3.5 h-3.5" />
              Perhatian
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-[28px] font-extrabold text-expense-danger tracking-tight tabular-nums font-mono">
              {analytics.runwayMonths} Bulan
            </span>
            <span className="text-xs text-expense-danger font-semibold">&lt; 3 Bln</span>
          </div>
          <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-expense-danger h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.min(100, Math.max(12, Math.round((analytics.runwayMonths / 3) * 100)))}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Chart: Arus Kas */}
      <div className="rounded-2xl bg-surface-glass backdrop-blur-2xl p-6 sm:p-7 shadow-2xl border border-white/5 flex flex-col gap-6 relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-[16px] text-text-primary font-bold">
              Arus Kas {periodMode === 'Bulanan' ? '6 Bulan' : periodMode}
            </h2>
            <span className="text-xs text-text-muted tabular-nums font-mono">
              {activeBar.label}: +{formatShortJuta(activeBar.income)} / -
              {formatShortJuta(activeBar.expense)}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-income-surplus shadow-[0_0_8px_#30d158]" />
              <span className="text-xs text-text-muted">Pemasukan</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-expense-danger shadow-[0_0_8px_#fb7185]" />
              <span className="text-xs text-text-muted">Pengeluaran</span>
            </div>
          </div>
        </div>

        {/* Visual Bar Grid */}
        <div className="relative w-full h-64 flex items-end justify-between px-2 sm:px-8 pb-3 pt-6 rounded-xl bg-surface-container-lowest/50 overflow-hidden">
          <div className="absolute inset-0 flex flex-col justify-between p-4 pointer-events-none opacity-20">
            <div className="w-full h-px bg-on-surface-variant" />
            <div className="w-full h-px bg-on-surface-variant" />
            <div className="w-full h-px bg-on-surface-variant" />
            <div className="w-full h-px bg-on-surface-variant" />
          </div>

          {bars.map((bar, idx) => {
            const isLast = idx === bars.length - 1;
            const isHovered = hoveredBar?.label === bar.label;
            return (
              <div
                key={bar.label}
                onMouseEnter={() => setHoveredBar(bar)}
                onMouseLeave={() => setHoveredBar(null)}
                className="flex flex-col items-center gap-2 z-10 flex-1 group cursor-pointer"
              >
                <div className="flex items-end justify-center gap-1.5 h-44 w-full">
                  <div
                    className={`w-3.5 sm:w-5 rounded-t-md transition-all duration-300 ${
                      isLast || isHovered
                        ? 'bg-income-surplus shadow-[0_0_16px_rgba(48,209,88,0.65)]'
                        : 'bg-income-surplus/65 group-hover:bg-income-surplus'
                    }`}
                    style={{ height: `${bar.incomePct}%` }}
                  />
                  <div
                    className={`w-3.5 sm:w-5 rounded-t-md transition-all duration-300 ${
                      isLast || isHovered
                        ? 'bg-expense-danger shadow-[0_0_16px_rgba(251,113,133,0.55)]'
                        : 'bg-expense-danger/60 group-hover:bg-expense-danger'
                    }`}
                    style={{ height: `${bar.expensePct}%` }}
                  />
                </div>
                <span
                  className={`text-xs transition-colors ${
                    isLast || isHovered
                      ? 'text-primary-fixed font-bold'
                      : 'text-text-muted group-hover:text-text-primary'
                  }`}
                >
                  {bar.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-text-muted text-[11.5px] font-mono tabular-nums">
          <span>
            Maks: {formatShortJuta(Math.max(...bars.map((b) => b.income)))}
          </span>
          <span className="text-secondary font-semibold">
            Surplus {activeBar.label}:{' '}
            {formatIDR(activeBar.income - activeBar.expense, true)}
          </span>
        </div>
      </div>

      {/* Bottom Row: 2 Comprehensive Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Column 1: Skor Kesehatan 50 / 30 / 20 */}
        <div className="rounded-2xl bg-surface-glass backdrop-blur-xl p-5 shadow-xl border border-white/5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] text-text-primary font-bold">
              Skor Kesehatan 50 / 30 / 20
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-accent-mint text-xs font-bold tabular-nums">
              71% Cukup
            </span>
          </div>

          <div className="flex flex-col gap-3 py-1">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <span className="text-text-muted">Kebutuhan (≤50%)</span>
                <span className="text-expense-danger font-bold tabular-nums font-mono">
                  71% <span className="font-normal text-text-muted">· Rp 14.1jt</span>
                </span>
              </div>
              <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                <div className="bg-expense-danger h-full rounded-full w-[71%]" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <span className="text-text-muted">Keinginan (≤30%)</span>
                <span className="text-accent-teal font-bold tabular-nums font-mono">
                  13% <span className="font-normal text-text-muted">· Rp 2.6jt</span>
                </span>
              </div>
              <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                <div className="bg-accent-teal h-full rounded-full w-[13%]" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <span className="text-text-muted">Tabungan &amp; Investasi (≥20%)</span>
                <span className="text-income-surplus font-bold tabular-nums font-mono">
                  {analytics.savingRate}%{' '}
                  <span className="font-normal text-text-muted">· Rp 3.7jt</span>
                </span>
              </div>
              <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                <div
                  className="bg-income-surplus h-full rounded-full"
                  style={{ width: `${Math.min(100, analytics.savingRate)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-surface-container-low text-xs">
            <span className="text-text-muted">Status Alokasi</span>
            <span className="text-text-primary font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-secondary" />
              Terarah
            </span>
          </div>
        </div>

        {/* Column 2: Alokasi Kekayaan */}
        <div className="rounded-2xl bg-surface-glass backdrop-blur-xl p-5 shadow-xl border border-white/5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] text-text-primary font-bold">
              Alokasi Kekayaan
            </h3>
            <span className="text-xs text-text-muted">Realtime</span>
          </div>

          <div className="flex items-center gap-5 p-3 rounded-xl bg-surface-container-low">
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  className="text-surface-variant fill-none"
                  cx="60"
                  cy="60"
                  r="48"
                  stroke="currentColor"
                  strokeWidth="12"
                />
                <circle
                  className="text-income-surplus fill-none"
                  cx="60"
                  cy="60"
                  r="48"
                  stroke="currentColor"
                  strokeDasharray={analytics.circumference}
                  strokeDashoffset={analytics.cashArc}
                  strokeLinecap="round"
                  strokeWidth="12"
                />
                <circle
                  className="text-info-cyan fill-none"
                  cx="60"
                  cy="60"
                  r="48"
                  stroke="currentColor"
                  strokeDasharray={`${analytics.cashArc} ${analytics.circumference}`}
                  strokeDashoffset={0}
                  strokeLinecap="round"
                  strokeWidth="12"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-sm font-extrabold text-text-primary tabular-nums font-mono">
                  {formatShortJuta(analytics.totalWealth)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full">
              <div className="flex items-center justify-between pb-1.5 border-b border-surface-container">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-info-cyan shadow-[0_0_8px_#38bdf8]" />
                  <span className="text-xs text-on-surface font-semibold tabular-nums">
                    Kas ({analytics.cashPct}%)
                  </span>
                </div>
                <span className="text-xs text-text-primary font-bold font-mono tabular-nums">
                  {formatIDR(analytics.liquidCash)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-income-surplus shadow-[0_0_8px_#30d158]" />
                  <span className="text-xs text-on-surface font-semibold tabular-nums">
                    Investasi ({analytics.invPct}%)
                  </span>
                </div>
                <span className="text-xs text-text-primary font-bold font-mono tabular-nums">
                  {formatIDR(analytics.portfolioVal)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-surface-container-high text-xs">
            <span className="text-text-muted">Aset Produktif Optimal</span>
            <Link
              href="/dompet-rdn"
              className="text-primary-fixed font-semibold hover:underline flex items-center gap-1 whitespace-nowrap"
            >
              <span>Rincian RDN</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
