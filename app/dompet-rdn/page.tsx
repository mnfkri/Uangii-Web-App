'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Edit3,
  Landmark,
  Plus,
  PlusCircle,
  X,
} from 'lucide-react';
import { useUangii } from '@/lib/uangii-store';
import { formatCompactIDR, formatIDR } from '@/lib/uangii-format';
import type { Wallet, WalletColor, WalletType } from '@/lib/uangii-types';

type FilterTab = 'ALL' | 'bank' | 'rdn' | 'other';
type SortMode = 'highest' | 'lowest' | 'name';

const COLOR_MAP: Record<WalletColor, { dot: string; bg: string }> = {
  emerald: { dot: 'bg-income-surplus shadow-[0_0_8px_rgba(48,209,88,0.5)]', bg: 'bg-income-surplus' },
  amber: { dot: 'bg-warning-amber shadow-[0_0_8px_rgba(251,191,36,0.6)]', bg: 'bg-warning-amber' },
  cyan: { dot: 'bg-info-cyan shadow-[0_0_8px_rgba(56,189,248,0.6)]', bg: 'bg-info-cyan' },
  teal: { dot: 'bg-accent-teal shadow-[0_0_8px_rgba(113,232,177,0.5)]', bg: 'bg-accent-teal' },
  danger: { dot: 'bg-expense-danger shadow-[0_0_8px_rgba(251,113,133,0.6)]', bg: 'bg-expense-danger' },
};

const TYPE_META: Record<WalletType, { badge: string; subtitle: string; desc: string }> = {
  bank: { badge: 'BANK', subtitle: 'Rekening IDR', desc: 'Rekening Bank' },
  rdn: { badge: 'RDN', subtitle: 'Sekuritas', desc: 'Kas Sekuritas' },
  cash: { badge: 'TUNAI', subtitle: 'Dompet Kantong', desc: 'Kas Tunai' },
  valas: { badge: 'VALAS', subtitle: 'Multi-Currency', desc: 'Rekening Valas' },
  ewallet: { badge: 'EWALLET', subtitle: 'E-Wallet', desc: 'Dompet Digital' },
  crypto: { badge: 'KRIPTO', subtitle: 'Bursa Kripto', desc: 'Saldo Idle' },
};

export default function DompetRdnPage() {
  const { data, addWallet, updateWallet, deleteWallet } = useUangii();

  const [filterTab, setFilterTab] = useState<FilterTab>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('highest');

  // Add wallet form
  const [name, setName] = useState('');
  const [type, setType] = useState<WalletType>('bank');
  const [initialBalanceInput, setInitialBalanceInput] = useState('0');
  const [color, setColor] = useState<WalletColor>('emerald');

  // Edit wallet modal
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
  const [editName, setEditName] = useState('');
  const [editBalance, setEditBalance] = useState('');

  const totalLiquid = useMemo(
    () => data.wallets.reduce((sum, w) => sum + w.balance, 0),
    [data.wallets]
  );

  const visibleWallets = useMemo(() => {
    const filtered = data.wallets.filter((w) => {
      if (filterTab === 'ALL') return true;
      if (filterTab === 'bank') return w.type === 'bank' || w.type === 'valas';
      if (filterTab === 'rdn') return w.type === 'rdn';
      return w.type === 'cash' || w.type === 'ewallet' || w.type === 'crypto';
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === 'highest') return b.balance - a.balance;
      if (sortMode === 'lowest') return a.balance - b.balance;
      return a.name.localeCompare(b.name);
    });
  }, [data.wallets, filterTab, sortMode]);

  const handleAddWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const numericBalance = parseInt(initialBalanceInput.replace(/[^\d]/g, '') || '0', 10);
    const meta = TYPE_META[type];

    addWallet({
      name: name.trim(),
      subtitle: meta.subtitle,
      description: meta.desc,
      type,
      badgeLabel: meta.badge,
      balance: numericBalance,
      initialBalance: numericBalance,
      color,
    });

    setName('');
    setInitialBalanceInput('0');
  };

  const openEditModal = (w: Wallet) => {
    setEditingWallet(w);
    setEditName(w.name);
    setEditBalance(w.balance.toLocaleString('id-ID'));
  };

  const saveEditModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWallet) return;
    const numericBalance = parseInt(editBalance.replace(/[^\d]/g, '') || '0', 10);
    updateWallet({
      ...editingWallet,
      name: editName.trim() || editingWallet.name,
      balance: numericBalance,
    });
    setEditingWallet(null);
  };

  return (
    <div className="w-full max-w-[1240px] mx-auto px-4 md:px-8 py-8 flex flex-col gap-8">
      {/* Top Bar: Overview & Total Liquid Capital Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-[28px] text-text-primary tracking-tight font-extrabold">
            Dompet &amp; RDN
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary-fixed text-[11px] uppercase tracking-wider font-bold border border-white/5 tabular-nums">
            {data.wallets.length} Akun Terdaftar
          </span>
        </div>

        <div className="flex items-center gap-3 bg-surface-container-low px-4 py-2 rounded-xl border border-white/5 shadow-sm">
          <div className="flex items-center gap-2 text-text-muted text-[11px] uppercase tracking-wider font-bold">
            <Landmark className="w-4 h-4 text-income-surplus" />
            <span>Total Likuid:</span>
          </div>
          <span className="text-[16px] text-text-primary font-extrabold tracking-tight tabular-nums font-mono">
            {formatIDR(totalLiquid)}
          </span>
        </div>
      </div>

      {/* Main Workspace Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side (8 Cols): Wallets & RDN Grid */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Filter Bar & Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low p-1.5 rounded-xl border border-white/5">
            <div className="flex items-center p-0.5 bg-canvas-base rounded-lg border border-white/5 overflow-x-auto">
              {[
                { key: 'ALL', label: 'Semua' },
                { key: 'bank', label: 'Bank' },
                { key: 'rdn', label: 'RDN' },
                { key: 'other', label: 'Tunai / Kripto' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterTab(tab.key as FilterTab)}
                  className={`px-3 py-1 rounded-md text-xs transition-all whitespace-nowrap ${
                    filterTab === tab.key
                      ? 'bg-surface-container-high text-primary-fixed font-semibold shadow-xs'
                      : 'text-text-muted hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="h-7 pl-7 pr-7 rounded-lg bg-transparent hover:bg-surface-container text-xs text-text-muted hover:text-on-surface appearance-none cursor-pointer focus:outline-none"
              >
                <option value="highest" className="bg-surface-container text-text-primary">
                  Saldo Tertinggi
                </option>
                <option value="lowest" className="bg-surface-container text-text-primary">
                  Saldo Terendah
                </option>
                <option value="name" className="bg-surface-container text-text-primary">
                  Nama A-Z
                </option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Wallets Card Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleWallets.map((wallet) => {
              const style = COLOR_MAP[wallet.color] || COLOR_MAP.emerald;
              return (
                <div
                  key={wallet.id}
                  className="group relative flex flex-col justify-between p-3.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-white/5 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`} />
                      <div className="min-w-0">
                        <h3 className="text-[15px] text-text-primary tracking-tight font-bold leading-tight truncate">
                          {wallet.name}
                        </h3>
                        <span className="text-[11px] font-semibold text-text-muted">
                          {wallet.subtitle}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[10.5px] uppercase px-2 py-0.5 rounded font-bold tracking-wider shrink-0 ${
                        wallet.type === 'rdn'
                          ? 'bg-info-cyan/10 text-info-cyan'
                          : wallet.type === 'cash'
                            ? 'bg-income-surplus/10 text-income-surplus'
                            : 'bg-surface-container text-text-muted'
                      }`}
                    >
                      {wallet.badgeLabel}
                    </span>
                  </div>

                  <div className="my-3 flex items-baseline justify-between gap-2">
                    <span className="text-[20px] text-text-primary tracking-tight font-extrabold tabular-nums font-mono group-hover:text-primary-fixed transition-colors">
                      {formatIDR(wallet.balance)}
                    </span>
                    <span className="text-[11px] text-text-muted tabular-nums">
                      Awal: {formatCompactIDR(wallet.initialBalance)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-text-muted text-[11.5px]">
                    <span>{wallet.description}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(wallet)}
                        title="Edit dompet"
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-surface-container-high hover:text-primary-fixed transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteWallet(wallet.id)}
                        title="Hapus dompet"
                        className="w-6 h-6 rounded flex items-center justify-center hover:bg-surface-container-high hover:text-expense-danger transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side (4 Cols): Tambah Dompet Baru Form */}
        <div className="lg:col-span-4 lg:sticky lg:top-20">
          <div className="rounded-2xl bg-surface-container-low border border-white/10 p-4 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-[18px] h-[18px] text-primary-fixed" />
                <h2 className="text-[15px] text-text-primary font-bold">
                  Tambah Dompet
                </h2>
              </div>
              <span className="text-[11px] text-text-muted uppercase tracking-wider font-bold">
                Lokal
              </span>
            </div>

            <form onSubmit={handleAddWallet} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="input-wallet-name"
                  className="text-[11px] text-text-muted uppercase tracking-wider font-bold"
                >
                  Nama Akun
                </label>
                <input
                  id="input-wallet-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bank Mandiri, GoPay"
                  className="w-full h-9 px-3 rounded-lg bg-canvas-base border border-white/10 text-text-primary placeholder:text-text-muted text-xs outline-none focus:border-primary-fixed transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="input-wallet-type"
                  className="text-[11px] text-text-muted uppercase tracking-wider font-bold"
                >
                  Jenis Akun
                </label>
                <div className="relative">
                  <select
                    id="input-wallet-type"
                    value={type}
                    onChange={(e) => setType(e.target.value as WalletType)}
                    className="w-full h-9 px-3 pr-8 rounded-lg bg-canvas-base border border-white/10 text-text-primary text-xs outline-none appearance-none cursor-pointer focus:border-primary-fixed transition-all"
                  >
                    <option value="bank" className="bg-surface-container">Rekening Bank (IDR)</option>
                    <option value="cash" className="bg-surface-container">Tunai (Fisik)</option>
                    <option value="rdn" className="bg-surface-container">RDN Sekuritas</option>
                    <option value="valas" className="bg-surface-container">Valas (Multi-Currency)</option>
                    <option value="ewallet" className="bg-surface-container">E-Wallet</option>
                    <option value="crypto" className="bg-surface-container">Kripto</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-text-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="input-initial-balance"
                  className="text-[11px] text-text-muted uppercase tracking-wider font-bold"
                >
                  Saldo Awal
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-xs text-text-muted font-bold">
                    Rp
                  </span>
                  <input
                    id="input-initial-balance"
                    type="text"
                    inputMode="numeric"
                    value={initialBalanceInput}
                    onChange={(e) => {
                      const num = parseInt(e.target.value.replace(/[^\d]/g, '') || '0', 10);
                      setInitialBalanceInput(num.toLocaleString('id-ID'));
                    }}
                    placeholder="0"
                    className="w-full h-9 pl-9 pr-3 rounded-lg bg-canvas-base border border-white/10 text-text-primary text-sm font-bold font-mono tabular-nums tracking-tight outline-none focus:border-primary-fixed transition-all"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-text-muted uppercase tracking-wider font-bold">
                  Label Warna
                </label>
                <div className="flex items-center gap-2">
                  {(['emerald', 'amber', 'cyan', 'teal', 'danger'] as WalletColor[]).map(
                    (swatch) => {
                      const selected = color === swatch;
                      return (
                        <button
                          key={swatch}
                          type="button"
                          onClick={() => setColor(swatch)}
                          className={`w-6 h-6 rounded-full flex items-center justify-center active:scale-90 transition-all ${
                            COLOR_MAP[swatch].bg
                          } ${
                            selected
                              ? 'ring-2 ring-primary-fixed ring-offset-2 ring-offset-canvas-base'
                              : ''
                          }`}
                          aria-label={`Pilih warna ${swatch}`}
                        >
                          {selected && <Check className="w-3.5 h-3.5 text-on-primary-ink" />}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 h-9 rounded-xl bg-primary-fixed text-on-primary-ink text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Edit Wallet Modal */}
      {editingWallet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingWallet(null);
          }}
        >
          <form
            onSubmit={saveEditModal}
            className="w-full max-w-sm rounded-2xl bg-surface-container-low border border-white/10 p-5 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-sm font-bold text-text-primary">Edit Akun Dompet</h3>
              <button
                type="button"
                onClick={() => setEditingWallet(null)}
                className="w-7 h-7 rounded-lg bg-surface-container text-text-muted hover:text-text-primary flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                Nama Dompet
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="h-9 px-3 rounded-lg bg-canvas-base border border-white/10 text-xs text-text-primary focus:outline-none focus:border-primary-fixed"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] uppercase tracking-wider text-text-muted font-bold">
                Saldo Terkini (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={editBalance}
                onChange={(e) => {
                  const num = parseInt(e.target.value.replace(/[^\d]/g, '') || '0', 10);
                  setEditBalance(num.toLocaleString('id-ID'));
                }}
                required
                className="h-9 px-3 rounded-lg bg-canvas-base border border-white/10 text-sm font-mono font-bold text-text-primary focus:outline-none focus:border-primary-fixed"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingWallet(null)}
                className="px-3 py-1.5 rounded-lg text-xs text-text-muted hover:text-text-primary"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-primary-fixed text-on-primary-ink text-xs font-bold"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
