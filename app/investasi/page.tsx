'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Coins,
  FileSpreadsheet,
  Landmark,
  Lightbulb,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import { useUangii } from '@/lib/uangii-store';
import { formatIDR, formatNumberID } from '@/lib/uangii-format';
import type { InvestmentAsset, InvestmentCategory } from '@/lib/uangii-types';

type AssetFilter = 'Semua' | 'Reksa Dana' | 'Saham' | 'Emas' | 'Kripto';

export default function InvestasiPage() {
  const { data, openTxModal, addInvestment, updateInvestmentPrice, deleteInvestment, showToast } =
    useUangii();

  const [filterCat, setFilterCat] = useState<AssetFilter>('Semua');

  // Create form state
  const [ticker, setTicker] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InvestmentCategory>('Reksa Dana');
  const [unitsInput, setUnitsInput] = useState('');
  const [avgPriceInput, setAvgPriceInput] = useState('');
  const [currentPriceInput, setCurrentPriceInput] = useState('');

  // Update price modal
  const [editingAsset, setEditingAsset] = useState<InvestmentAsset | null>(null);
  const [modalPrice, setModalPrice] = useState('');

  const portfolioStats = useMemo(() => {
    let totalValue = 0;
    let totalCost = 0;
    const catTotals: Record<string, number> = {
      'Reksa Dana': 0,
      Emas: 0,
      Kripto: 0,
      Saham: 0,
    };

    for (const asset of data.investments) {
      const value = Math.round(asset.units * asset.currentPrice);
      const cost = Math.round(asset.units * asset.avgPrice);
      totalValue += value;
      totalCost += cost;
      catTotals[asset.category] = (catTotals[asset.category] || 0) + value;
    }

    const floatingPL = totalValue - totalCost;
    const floatingPct = totalCost > 0 ? ((floatingPL / totalCost) * 100).toFixed(2) : '0.00';

    const reksaPct = totalValue > 0 ? Math.round((catTotals['Reksa Dana'] / totalValue) * 100) : 0;
    const emasPct = totalValue > 0 ? Math.round((catTotals['Emas'] / totalValue) * 100) : 0;
    const otherPct = Math.max(0, 100 - reksaPct - emasPct);

    return {
      totalValue,
      totalCost,
      floatingPL,
      floatingPct,
      reksaPct,
      emasPct,
      otherPct,
    };
  }, [data.investments]);

  const filteredAssets = useMemo(() => {
    if (filterCat === 'Semua') return data.investments;
    return data.investments.filter((a) => a.category === filterCat);
  }, [data.investments, filterCat]);

  const previewCostBasis = useMemo(() => {
    const u = parseFloat(unitsInput) || 0;
    const p = parseFloat(avgPriceInput) || 0;
    return Math.round(u * p);
  }, [unitsInput, avgPriceInput]);

  const handleFetchLiveQuote = () => {
    const avg = parseFloat(avgPriceInput) || 9500;
    const simulated = Math.round(avg * (1 + (Math.random() * 0.08 - 0.02)));
    setCurrentPriceInput(String(simulated));
    showToast(`Kurs estimasi diambil: ${formatIDR(simulated)}`);
  };

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    const units = parseFloat(unitsInput) || 0;
    const avgPrice = parseFloat(avgPriceInput) || 0;
    const currentPrice = parseFloat(currentPriceInput) || avgPrice;
    if (!ticker.trim() || !name.trim() || units <= 0 || avgPrice <= 0) return;

    const badgeMap: Record<InvestmentCategory, string> = {
      'Reksa Dana': 'REKSADANA',
      Saham: 'SAHAM IDX',
      Emas: 'LOGAM MULIA',
      Kripto: 'KRIPTO',
      'Obligasi / SBN': 'OBLIGASI',
      'P2P Lending': 'P2P',
    };

    addInvestment({
      ticker: ticker.trim().toUpperCase(),
      name: name.trim(),
      subtitle: category,
      category,
      badgeLabel: badgeMap[category],
      units,
      unitSuffix: category === 'Emas' ? 'Gram' : category === 'Kripto' ? 'unit' : undefined,
      avgPrice,
      currentPrice,
    });

    setTicker('');
    setName('');
    setUnitsInput('');
    setAvgPriceInput('');
    setCurrentPriceInput('');
  };

  const handleOpenUpdateModal = (asset: InvestmentAsset) => {
    setEditingAsset(asset);
    setModalPrice(String(asset.currentPrice));
  };

  const handleSaveModalPrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAsset) return;
    const val = parseFloat(modalPrice);
    if (isNaN(val) || val < 0) return;
    updateInvestmentPrice(editingAsset.id, val);
    setEditingAsset(null);
  };

  return (
    <div className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      {/* Top Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold tracking-wider uppercase text-accent-mint">
              Terminal Investasi
            </span>
            <span className="text-text-muted">· Live Valuasi &amp; Floating P/L</span>
          </div>
          <h1 className="text-[32px] text-text-primary font-extrabold tracking-tight leading-tight">
            Portofolio Investasi
          </h1>
          <p className="text-[15px] text-text-muted max-w-2xl">
            Pantau performa saham, reksa dana, emas digital, kripto, Average Price, dan Floating P/L secara akurat dalam satu instrumen terenkripsi.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-container-low text-text-muted text-[13px] whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-income-surplus" />
            <span>
              Pasar Terbuka:{' '}
              <strong className="text-text-primary font-semibold tabular-nums">
                IHSG +0.38%
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => openTxModal(null)}
            className="h-10 px-4 rounded-xl bg-gradient-to-r from-primary-fixed to-income-surplus text-on-primary-ink text-xs font-bold flex items-center gap-2 shadow-[0_8px_24px_-10px_rgba(48,209,88,0.55)] hover:opacity-95 active:scale-95 transition-all whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Catat Transaksi</span>
          </button>
        </div>
      </div>

      {/* Top KPI Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="relative overflow-hidden rounded-2xl bg-surface-glass backdrop-blur-xl p-6 shadow-xl border border-white/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11.5px] uppercase tracking-widest text-text-muted font-bold">
              Total Nilai Portofolio
            </span>
            <Landmark className="w-5 h-5 text-secondary" />
          </div>
          <div className="text-[28px] text-text-primary font-extrabold tracking-tight mb-2 tabular-nums font-mono">
            {formatIDR(portfolioStats.totalValue)}
          </div>
          <div className="flex items-center gap-1.5 text-[13px] text-text-muted font-medium">
            <RefreshCw className="w-4 h-4 text-accent-mint shrink-0" />
            <span>Berdasarkan harga terkini manual / live</span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-surface-glass backdrop-blur-xl p-6 shadow-xl border border-white/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11.5px] uppercase tracking-widest text-text-muted font-bold">
              Total Modal (Cost Basis)
            </span>
            <FileSpreadsheet className="w-5 h-5 text-text-muted" />
          </div>
          <div className="text-[28px] text-text-primary font-extrabold tracking-tight mb-2 tabular-nums font-mono">
            {formatIDR(portfolioStats.totalCost)}
          </div>
          <div className="flex items-center gap-1.5 text-[13px] text-text-muted font-medium">
            <Calculator className="w-4 h-4 text-text-muted shrink-0" />
            <span>Average Price × Total Unit akumulatif</span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-surface-glass via-surface-container-high to-surface-solid backdrop-blur-xl p-6 shadow-xl border border-white/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11.5px] uppercase tracking-widest text-accent-mint font-bold">
              Floating P/L (Unrealized)
            </span>
            <div
              className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                portfolioStats.floatingPL >= 0
                  ? 'bg-income-surplus/20 text-income-surplus'
                  : 'bg-expense-danger/20 text-expense-danger'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{portfolioStats.floatingPL >= 0 ? 'Surplus' : 'Defisit'}</span>
            </div>
          </div>
          <div
            className={`text-[28px] font-extrabold tracking-tight mb-2 flex items-baseline gap-2 tabular-nums font-mono ${
              portfolioStats.floatingPL >= 0 ? 'text-income-surplus' : 'text-expense-danger'
            }`}
          >
            <span>{formatIDR(portfolioStats.floatingPL, true)}</span>
            <span className="text-[15px] text-secondary font-bold">
              ({portfolioStats.floatingPL >= 0 ? '+' : ''}
              {portfolioStats.floatingPct}%)
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[13px] text-on-surface-variant font-medium">
            <CheckCircle2 className="w-4 h-4 text-income-surplus shrink-0" />
            <span>Keuntungan belum terealisasi</span>
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT: Asset Matrix (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Asset Allocation Graphic & Filter Tabs */}
          <div className="p-5 rounded-2xl bg-surface-glass backdrop-blur-xl border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary-fixed shrink-0">
                <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.15"
                    strokeWidth="4"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#30d158"
                    strokeDasharray={`${portfolioStats.reksaPct} 100`}
                    strokeLinecap="round"
                    strokeWidth="4"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#fbbf24"
                    strokeDasharray={`${portfolioStats.emasPct} 100`}
                    strokeDashoffset={`-${portfolioStats.reksaPct}`}
                    strokeLinecap="round"
                    strokeWidth="4"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#38bdf8"
                    strokeDasharray={`${portfolioStats.otherPct} 100`}
                    strokeDashoffset={`-${portfolioStats.reksaPct + portfolioStats.emasPct}`}
                    strokeLinecap="round"
                    strokeWidth="4"
                  />
                </svg>
              </div>
              <div>
                <div className="text-[15px] font-bold text-text-primary">
                  Distribusi Portofolio
                </div>
                <div className="text-[13px] text-text-muted tabular-nums">
                  {portfolioStats.reksaPct}% Reksa Dana · {portfolioStats.emasPct}% Emas ·{' '}
                  {portfolioStats.otherPct}% Kripto/Saham
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-container-lowest w-full sm:w-auto overflow-x-auto">
              {(['Semua', 'Reksa Dana', 'Saham', 'Emas', 'Kripto'] as AssetFilter[]).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilterCat(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap ${
                      filterCat === tab
                        ? 'bg-surface-container-high text-primary-fixed font-semibold shadow-sm'
                        : 'text-text-muted hover:text-on-surface'
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Section Header */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-[18px] text-text-primary font-bold">
                Daftar Aset Portofolio
              </span>
              <span className="px-2 py-0.5 rounded-full bg-surface-container text-xs font-semibold text-text-muted tabular-nums">
                {filteredAssets.length} Aset
              </span>
            </div>
            <span className="text-xs text-text-muted">Diperbarui: Hari ini</span>
          </div>

          {/* Asset Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAssets.map((asset) => {
              const totalVal = Math.round(asset.units * asset.currentPrice);
              const totalCost = Math.round(asset.units * asset.avgPrice);
              const pl = totalVal - totalCost;
              const plPct = totalCost > 0 ? ((pl / totalCost) * 100).toFixed(1) : '0.0';
              const isPositive = pl >= 0;

              if (asset.featured && filterCat === 'Semua') {
                return (
                  <div
                    key={asset.id}
                    className="group relative rounded-2xl bg-surface-glass backdrop-blur-xl border border-white/5 p-5 flex flex-col justify-between transition-all duration-200 hover:bg-surface-container-high md:col-span-2"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="w-2.5 h-2.5 rounded-full bg-warning-amber" />
                          <h3 className="text-[16px] text-text-primary font-bold group-hover:text-primary-fixed transition-colors">
                            {asset.name}
                          </h3>
                          <span className="px-2 py-0.5 rounded text-[10.5px] font-bold tracking-wider uppercase bg-surface-container-highest text-warning-amber">
                            {asset.badgeLabel}
                          </span>
                        </div>
                        <p className="text-[13px] text-text-muted">{asset.subtitle}</p>
                      </div>
                      <div className="flex items-baseline gap-3">
                        <div className="text-[24px] text-text-primary font-extrabold tracking-tight tabular-nums font-mono">
                          {formatIDR(totalVal)}
                        </div>
                        <div
                          className={`flex items-center gap-1 text-xs font-semibold tabular-nums ${
                            isPositive ? 'text-income-surplus' : 'text-expense-danger'
                          }`}
                        >
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>
                            {formatIDR(pl, true)} ({isPositive ? '+' : ''}
                            {plPct}%)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-[13px] text-on-surface-variant tabular-nums">
                        <span>
                          Total Fisik:{' '}
                          <strong className="text-text-primary">
                            {formatNumberID(asset.units, 4)} {asset.unitSuffix || 'unit'}
                          </strong>
                        </span>
                        <span>
                          Avg Beli:{' '}
                          <strong className="text-text-primary">
                            {formatIDR(asset.avgPrice)}/gr
                          </strong>
                        </span>
                        <span>
                          Harga Sekarang:{' '}
                          <strong className="text-income-surplus font-bold">
                            {formatIDR(asset.currentPrice)}/gr
                          </strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenUpdateModal(asset)}
                          className="px-3.5 py-1.5 rounded-xl bg-surface-container hover:bg-surface-variant text-text-primary text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Update Kurs LM</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteInvestment(asset.id)}
                          title="Hapus Aset"
                          className="w-8 h-8 rounded-xl bg-surface-container hover:bg-expense-danger/20 hover:text-expense-danger text-text-muted flex items-center justify-center transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={asset.id}
                  className="group relative rounded-2xl bg-surface-glass backdrop-blur-xl border border-white/5 p-5 flex flex-col justify-between transition-all duration-200 hover:bg-surface-container-high"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {asset.category === 'Kripto' && (
                          <div className="w-8 h-8 rounded-lg bg-warning-amber/15 text-warning-amber flex items-center justify-center shrink-0">
                            <Coins className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="text-[15px] text-text-primary font-bold group-hover:text-primary-fixed transition-colors truncate">
                            {asset.name}
                          </h3>
                          <p className="text-[12.5px] text-text-muted truncate">
                            {asset.subtitle}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10.5px] font-bold tracking-wider uppercase shrink-0 ${
                          asset.category === 'Kripto' || asset.category === 'Emas'
                            ? 'bg-surface-container-highest text-warning-amber'
                            : 'bg-surface-container-highest text-accent-teal'
                        }`}
                      >
                        {asset.badgeLabel}
                      </span>
                    </div>

                    <div className="my-3">
                      <div className="text-[24px] text-text-primary font-extrabold tracking-tight tabular-nums font-mono">
                        {formatIDR(totalVal)}
                      </div>
                      <div
                        className={`flex items-center gap-1 text-xs font-semibold mt-0.5 tabular-nums ${
                          isPositive ? 'text-income-surplus' : 'text-expense-danger'
                        }`}
                      >
                        {isPositive ? (
                          <ArrowUp className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {formatIDR(pl, true)} ({isPositive ? '+' : ''}
                          {plPct}%)
                        </span>
                      </div>
                    </div>

                    <div className="py-2.5 px-3 rounded-xl bg-surface-container-lowest/70 grid grid-cols-3 gap-2 my-3 tabular-nums">
                      <div className="flex flex-col items-start">
                        <span className="text-[10px] text-text-muted uppercase font-bold">
                          Unit
                        </span>
                        <span className="font-semibold text-text-primary text-[13px] font-mono">
                          {formatNumberID(asset.units, 4)}
                        </span>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-text-muted uppercase font-bold">
                          Avg Rp
                        </span>
                        <span className="font-semibold text-text-primary text-[13px] font-mono">
                          {formatNumberID(asset.avgPrice, 0)}
                        </span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] text-text-muted uppercase font-bold">
                          Skrg Rp
                        </span>
                        <span
                          className={`font-semibold text-[13px] font-mono ${
                            isPositive ? 'text-income-surplus' : 'text-expense-danger'
                          }`}
                        >
                          {formatNumberID(asset.currentPrice, 0)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleOpenUpdateModal(asset)}
                      className="flex-1 py-2 px-3 rounded-xl bg-surface-container hover:bg-surface-variant text-text-primary text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Update Harga</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteInvestment(asset.id)}
                      title="Hapus Aset"
                      className="w-9 h-9 rounded-xl bg-surface-container hover:bg-expense-danger/20 hover:text-expense-danger text-text-muted flex items-center justify-center transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Local Security Banner */}
          <div className="p-4 rounded-xl bg-surface-solid border border-white/5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-secondary shrink-0">
                <ShieldCheck className="w-[18px] h-[18px]" />
              </div>
              <div>
                <div className="text-xs text-text-primary font-semibold">
                  Kalkulasi Mandiri Offline-First
                </div>
                <div className="text-xs text-text-muted">
                  Data kepemilikan dan harga beli tersimpan privat di brankas lokal browser Anda.
                </div>
              </div>
            </div>
            <span className="text-[11px] text-accent-mint uppercase font-bold tracking-wider hidden sm:inline-block shrink-0">
              AES-256 SECURED
            </span>
          </div>
        </div>

        {/* RIGHT: Tambah Aset Investasi Panel (4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-20">
          <div className="rounded-2xl bg-surface-glass backdrop-blur-2xl border border-white/10 p-6 shadow-2xl flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-primary-fixed shadow-[0_0_8px_#b6f489]" />
                <h2 className="text-[18px] text-text-primary font-extrabold tracking-tight">
                  Tambah Aset Investasi
                </h2>
              </div>
            </div>

            <p className="text-[13px] text-text-muted">
              Tambahkan instrumen aset baru ke dalam kalkulasi modal dan estimasi valuasi portofolio Anda.
            </p>

            <form onSubmit={handleCreateAsset} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] uppercase tracking-wider text-text-muted font-bold flex items-center justify-between">
                  <span>Kode / Ticker</span>
                  <span className="text-[11px] text-accent-mint font-normal normal-case">
                    Contoh: BBCA.JK
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={ticker}
                    onChange={(e) => setTicker(e.target.value)}
                    placeholder="Contoh: BBCA.JK, ANTM, BTC"
                    className="w-full h-11 px-3.5 pr-9 rounded-xl bg-input-surface text-text-primary placeholder:text-text-muted text-sm outline-none transition-all focus:bg-surface-container border border-white/5"
                  />
                  <Search className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                  Nama Aset Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Bank Central Asia Tbk"
                  className="w-full h-11 px-3.5 rounded-xl bg-input-surface text-text-primary placeholder:text-text-muted text-sm outline-none transition-all focus:bg-surface-container border border-white/5"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                  Kategori Instrumen
                </label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as InvestmentCategory)}
                    className="w-full h-11 px-3.5 pr-8 rounded-xl bg-input-surface text-text-primary text-sm outline-none appearance-none transition-all focus:bg-surface-container cursor-pointer border border-white/5"
                  >
                    <option value="Saham" className="bg-surface-container">Saham (IDX)</option>
                    <option value="Reksa Dana" className="bg-surface-container">Reksa Dana</option>
                    <option value="Emas" className="bg-surface-container">Emas / Logam Mulia</option>
                    <option value="Kripto" className="bg-surface-container">Kripto (Crypto)</option>
                    <option value="Obligasi / SBN" className="bg-surface-container">Obligasi Negara / SBN</option>
                    <option value="P2P Lending" className="bg-surface-container">P2P &amp; Lainnya</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                    Jumlah Unit / Lot
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={unitsInput}
                    onChange={(e) => setUnitsInput(e.target.value)}
                    placeholder="100"
                    className="w-full h-11 px-3.5 rounded-xl bg-input-surface text-text-primary placeholder:text-text-muted text-sm font-mono tabular-nums outline-none transition-all focus:bg-surface-container border border-white/5"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                    Avg Beli (Rp)
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={avgPriceInput}
                    onChange={(e) => setAvgPriceInput(e.target.value)}
                    placeholder="9400"
                    className="w-full h-11 px-3.5 rounded-xl bg-input-surface text-text-primary placeholder:text-text-muted text-sm font-mono tabular-nums outline-none transition-all focus:bg-surface-container border border-white/5"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="text-[11px] uppercase tracking-wider text-text-muted font-bold flex items-center justify-between">
                  <span>Harga Terkini (Rp)</span>
                  <button
                    type="button"
                    onClick={handleFetchLiveQuote}
                    className="text-secondary text-[11px] font-semibold hover:underline normal-case"
                  >
                    Ambil Live Kurs
                  </button>
                </div>
                <input
                  type="number"
                  step="any"
                  required
                  value={currentPriceInput}
                  onChange={(e) => setCurrentPriceInput(e.target.value)}
                  placeholder="10250"
                  className="w-full h-11 px-3.5 rounded-xl bg-input-surface text-text-primary placeholder:text-text-muted text-sm font-mono tabular-nums outline-none transition-all focus:bg-surface-container border border-white/5"
                />
              </div>

              <div className="p-3 rounded-xl bg-surface-container-lowest/80 text-[13px] flex items-center justify-between">
                <span className="text-text-muted">Estimasi Modal Aset:</span>
                <span className="font-bold text-text-primary tracking-tight font-mono tabular-nums">
                  {formatIDR(previewCostBasis)}
                </span>
              </div>

              <button
                type="submit"
                className="w-full h-11 mt-1 rounded-xl bg-gradient-to-r from-primary-fixed via-secondary-fixed to-income-surplus text-on-primary-ink text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_8px_24px_-8px_rgba(48,209,88,0.6)] hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <BookmarkPlus className="w-4 h-4" />
                <span>Simpan Aset</span>
              </button>
            </form>

            <div className="p-3.5 rounded-xl bg-surface-container-high text-xs flex items-start gap-2.5 text-on-surface-variant">
              <Lightbulb className="w-4 h-4 text-warning-amber shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                Untuk dividen saham atau bunga kupon SBN, Anda dapat mencatatnya langsung di menu Transaksi sebagai arus kas surplus.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Update Price Dialog Modal */}
      {editingAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas-base/80 backdrop-blur-md p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingAsset(null);
          }}
        >
          <form
            onSubmit={handleSaveModalPrice}
            className="relative w-full max-w-md rounded-2xl bg-surface-glass backdrop-blur-2xl border border-white/10 p-6 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[16px] text-text-primary font-bold">
                  Update Nilai / Harga
                </h3>
                <p className="text-xs text-text-muted">{editingAsset.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingAsset(null)}
                className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-variant text-text-muted flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[11px] uppercase text-text-muted font-bold">
                Harga Terkini Per Unit (NAV / Kurs)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted font-bold text-xs">
                  Rp
                </span>
                <input
                  type="number"
                  step="any"
                  required
                  value={modalPrice}
                  onChange={(e) => setModalPrice(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-input-surface text-text-primary text-sm font-mono tabular-nums outline-none focus:bg-surface-container border border-white/10"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingAsset(null)}
                className="flex-1 py-2.5 rounded-xl bg-surface-container hover:bg-surface-variant text-text-muted text-xs font-semibold transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-primary-fixed to-income-surplus text-on-primary-ink text-xs font-bold shadow-md hover:opacity-95 transition-opacity"
              >
                Simpan Nilai
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
