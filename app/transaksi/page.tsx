'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Gamepad2,
  Plus,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  Trash2,
  Utensils,
  Wallet,
} from 'lucide-react';
import { useUangii } from '@/lib/uangii-store';
import { exportTransactionsToCSV, formatCompactIDR, formatIDR } from '@/lib/uangii-format';
import type { Transaction } from '@/lib/uangii-types';

function getTxIcon(tx: Transaction) {
  if (tx.type === 'TRANSFER') return ArrowLeftRight;
  if (tx.type === 'INCOME') return ArrowDownLeft;
  const cat = tx.category.toLowerCase();
  if (cat.includes('makan')) return Utensils;
  if (cat.includes('hobby')) return Gamepad2;
  if (cat.includes('family') || tx.title.toLowerCase().includes('penyesuaian')) return SlidersHorizontal;
  if (cat.includes('hutang')) return ArrowUpRight;
  return Wallet;
}

function formatRowDateTime(date: string, time: string): string {
  const parts = date.split('-');
  if (parts.length !== 3) return `${date} ${time}`;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const monthIdx = Math.max(0, Math.min(11, parseInt(parts[1], 10) - 1));
  return `${parseInt(parts[2], 10)} ${months[monthIdx]} ${time}`;
}

export default function TransaksiPage() {
  const { data, openTxModal, deleteTransaction, showToast } = useUangii();

  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>('2026-11');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [walletFilter, setWalletFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'kompak' | 'rinci'>('kompak');
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.transactions.filter((tx) => {
      const matchesQuery =
        !q ||
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.walletName.toLowerCase().includes(q) ||
        (tx.note || '').toLowerCase().includes(q);
      const matchesMonth = monthFilter === 'ALL' || tx.date.startsWith(monthFilter);
      const matchesType = typeFilter === 'ALL' || tx.type === typeFilter;
      const matchesWallet =
        walletFilter === 'ALL' ||
        tx.walletId === walletFilter ||
        tx.toWalletId === walletFilter;
      return matchesQuery && matchesMonth && matchesType && matchesWallet;
    });
  }, [data.transactions, searchQuery, monthFilter, typeFilter, walletFilter]);

  const summary = useMemo(() => {
    const income = filtered
      .filter((t) => t.type === 'INCOME')
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = filtered
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0);
    const surplus = income - expense;
    const ratio = income > 0 ? ((surplus / income) * 100).toFixed(1) : '0.0';
    return { income, expense, surplus, ratio };
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  const resetFilters = () => {
    setSearchQuery('');
    setMonthFilter('ALL');
    setTypeFilter('ALL');
    setWalletFilter('ALL');
    setCurrentPage(1);
  };

  const handleExport = () => {
    exportTransactionsToCSV(filtered);
    showToast(`Berhasil mengekspor ${filtered.length} transaksi ke CSV.`);
  };

  return (
    <div className="max-w-[1140px] w-full mx-auto px-4 md:px-8 py-7 flex flex-col gap-6">
      {/* Toolbar & Header */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-surface-variant/40">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-[20px] font-bold text-text-primary tracking-tight">
              Transaksi
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-surface-container text-xs text-text-muted font-medium tabular-nums">
              {data.transactions.length} Total
            </span>

            {/* Dense Metric Strip */}
            <div className="hidden md:flex items-center gap-4 pl-3 ml-1 border-l border-surface-variant/50 text-xs font-medium tabular-nums">
              <span className="flex items-center gap-1.5 text-text-muted">
                Masuk{' '}
                <span className="text-income-surplus font-semibold font-mono">
                  +{formatCompactIDR(summary.income)}
                </span>
              </span>
              <span className="w-1 h-1 rounded-full bg-outline/40" />
              <span className="flex items-center gap-1.5 text-text-muted">
                Keluar{' '}
                <span className="text-expense-danger font-semibold font-mono">
                  -{formatCompactIDR(summary.expense)}
                </span>
              </span>
              <span className="w-1 h-1 rounded-full bg-outline/40" />
              <span className="flex items-center gap-1.5 text-text-muted">
                Surplus{' '}
                <span className="text-primary-fixed font-semibold font-mono">
                  {summary.surplus >= 0 ? '+' : ''}
                  {formatCompactIDR(summary.surplus)}
                </span>{' '}
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-container text-secondary font-mono">
                  {summary.ratio}%
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="h-8 px-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-medium flex items-center gap-1.5 transition-colors border border-surface-variant/30 active:scale-95 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-accent-mint" />
              <span>Ekspor CSV</span>
            </button>
            <button
              type="button"
              onClick={() => openTxModal(null)}
              className="h-8 px-3 rounded-lg bg-gradient-to-r from-primary-fixed to-income-surplus text-on-primary-ink text-xs font-bold flex items-center gap-1 shadow-sm hover:opacity-95 active:scale-95 transition-all whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Catat</span>
            </button>
          </div>
        </div>

        {/* Compact Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap flex-1 min-w-[240px]">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari transaksi..."
                className="w-full h-8 pl-8 pr-3 rounded-lg bg-surface-container-lowest text-on-surface text-xs placeholder:text-text-muted/50 focus:outline-none focus:ring-1 focus:ring-secondary/50 border border-surface-variant/30 transition-all"
              />
            </div>

            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-secondary absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={monthFilter}
                onChange={(e) => {
                  setMonthFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-8 pl-8 pr-6 rounded-lg bg-surface-container-lowest border border-surface-variant/30 text-on-surface text-xs font-medium appearance-none focus:outline-none focus:ring-1 focus:ring-secondary/50 cursor-pointer"
              >
                <option value="2026-11" className="bg-surface-container">Nov 2026</option>
                <option value="2026-10" className="bg-surface-container">Okt 2026</option>
                <option value="ALL" className="bg-surface-container">Semua Bulan</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-8 pl-2.5 pr-6 rounded-lg bg-surface-container-lowest border border-surface-variant/30 text-on-surface text-xs font-medium appearance-none focus:outline-none focus:ring-1 focus:ring-secondary/50 cursor-pointer"
              >
                <option value="ALL" className="bg-surface-container">Semua Tipe</option>
                <option value="EXPENSE" className="bg-surface-container">Pengeluaran</option>
                <option value="INCOME" className="bg-surface-container">Pemasukan</option>
                <option value="TRANSFER" className="bg-surface-container">Transfer</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={walletFilter}
                onChange={(e) => {
                  setWalletFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-8 pl-2.5 pr-6 rounded-lg bg-surface-container-lowest border border-surface-variant/30 text-on-surface text-xs font-medium appearance-none focus:outline-none focus:ring-1 focus:ring-secondary/50 cursor-pointer"
              >
                <option value="ALL" className="bg-surface-container">Semua Dompet</option>
                {data.wallets.map((w) => (
                  <option key={w.id} value={w.id} className="bg-surface-container">
                    {w.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <button
              type="button"
              onClick={resetFilters}
              title="Reset filter"
              className="h-8 w-8 rounded-lg bg-surface-container-lowest border border-surface-variant/30 hover:bg-surface-container text-text-muted hover:text-on-surface flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span className="tabular-nums">
              <strong className="text-text-primary">{filtered.length}</strong> baris
            </span>
            <span className="w-1 h-1 rounded-full bg-outline/40" />
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-surface-container-lowest border border-surface-variant/30">
              <button
                type="button"
                onClick={() => setViewMode('kompak')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  viewMode === 'kompak'
                    ? 'bg-surface-container-high text-primary-fixed'
                    : 'text-text-muted hover:text-on-surface'
                }`}
              >
                Kompak
              </button>
              <button
                type="button"
                onClick={() => setViewMode('rinci')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  viewMode === 'rinci'
                    ? 'bg-surface-container-high text-primary-fixed'
                    : 'text-text-muted hover:text-on-surface'
                }`}
              >
                Rinci
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dense Table View or Empty State */}
      {paginated.length > 0 ? (
        <div className="rounded-xl border border-surface-variant/40 bg-surface-container-lowest/60 backdrop-blur-md overflow-x-auto flex flex-col">
          <div className="min-w-[680px]">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 px-3.5 py-2.5 bg-surface-container-high/60 border-b border-surface-variant/40 text-[11px] font-semibold text-text-muted uppercase tracking-wider items-center select-none">
              <div className="col-span-2">Waktu</div>
              <div className="col-span-4">Keterangan</div>
              <div className="col-span-2">Kategori</div>
              <div className="col-span-2">Dompet / Akun</div>
              <div className="col-span-1 text-right">Jumlah</div>
              <div className="col-span-1 text-center">Aksi</div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-surface-variant/20 text-xs">
              {paginated.map((tx) => {
                const Icon = getTxIcon(tx);
                const isIncome = tx.type === 'INCOME';
                const isTransfer = tx.type === 'TRANSFER';
                return (
                  <div
                    key={tx.id}
                    className={`group grid grid-cols-12 gap-2 px-3.5 items-center hover:bg-surface-container-high/40 transition-colors ${
                      viewMode === 'rinci' ? 'py-3' : 'py-2'
                    }`}
                  >
                    <div className="col-span-2 text-text-muted font-mono text-[11px] truncate tabular-nums">
                      {formatRowDateTime(tx.date, tx.time)}
                    </div>
                    <div className="col-span-4 flex items-center gap-2 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isIncome
                            ? 'text-income-surplus'
                            : isTransfer
                              ? 'text-info-cyan'
                              : 'text-text-muted'
                        }`}
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium text-text-primary truncate">
                          {tx.title}
                        </span>
                        {viewMode === 'rinci' && tx.note && (
                          <span className="text-[11px] text-text-muted truncate">
                            {tx.note}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="col-span-2 truncate">
                      <span
                        className={`px-1.5 py-0.5 rounded bg-surface-container text-[11px] ${
                          isIncome
                            ? 'text-accent-mint'
                            : isTransfer
                              ? 'text-info-cyan'
                              : 'text-text-muted'
                        }`}
                      >
                        {tx.category}
                      </span>
                    </div>
                    <div className="col-span-2 text-text-muted truncate text-[11px]">
                      {tx.walletName}
                    </div>
                    <div
                      className={`col-span-1 text-right font-mono font-semibold whitespace-nowrap tabular-nums ${
                        isIncome
                          ? 'text-income-surplus'
                          : isTransfer
                            ? 'text-on-surface'
                            : 'text-expense-danger'
                      }`}
                    >
                      {isIncome
                        ? `+${formatIDR(tx.amount)}`
                        : isTransfer
                          ? formatIDR(tx.amount)
                          : `-${formatIDR(tx.amount)}`}
                    </div>
                    <div className="col-span-1 flex items-center justify-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => openTxModal(tx)}
                        title="Edit"
                        className="w-6 h-6 rounded hover:bg-surface-bright flex items-center justify-center text-text-muted hover:text-text-primary transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTransaction(tx.id)}
                        title="Hapus"
                        className="w-6 h-6 rounded hover:bg-error-container/40 flex items-center justify-center text-text-muted hover:text-expense-danger transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center rounded-xl bg-surface-container-lowest/60 border border-surface-variant/40">
          <SearchX className="w-7 h-7 text-text-muted mb-2" />
          <h3 className="text-xs font-bold text-text-primary">
            Tidak ada transaksi
          </h3>
          <p className="text-[11px] text-text-muted mt-0.5">
            Coba sesuaikan kata kunci atau bersihkan filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 px-3 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high text-secondary text-xs font-medium transition-all"
          >
            Reset Saringan
          </button>
        </div>
      )}

      {/* Compact Pagination Footer */}
      <div className="flex items-center justify-between py-1 text-xs text-text-muted">
        <div className="flex items-center gap-1.5">
          <span>Baris:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-surface-container-lowest border border-surface-variant/30 text-on-surface text-[11px] font-medium px-1.5 py-0.5 rounded focus:outline-none cursor-pointer"
          >
            <option value={10} className="bg-surface-container">10</option>
            <option value={25} className="bg-surface-container">25</option>
            <option value={50} className="bg-surface-container">50</option>
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="w-7 h-7 rounded bg-surface-container-lowest border border-surface-variant/30 disabled:text-text-muted/40 disabled:cursor-not-allowed hover:bg-surface-container-high text-text-muted hover:text-on-surface flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setCurrentPage(page)}
              className={`w-7 h-7 rounded text-xs flex items-center justify-center transition-colors tabular-nums ${
                page === safePage
                  ? 'bg-surface-container-high text-primary-fixed font-bold shadow-sm'
                  : 'hover:bg-surface-container-lowest text-text-muted'
              }`}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="w-7 h-7 rounded bg-surface-container-lowest border border-surface-variant/30 disabled:text-text-muted/40 disabled:cursor-not-allowed hover:bg-surface-container-high text-text-muted hover:text-on-surface flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
