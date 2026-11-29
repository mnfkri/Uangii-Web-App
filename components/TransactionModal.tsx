'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Calendar,
  Car,
  Check,
  ChevronDown,
  Gamepad2,
  HeartPulse,
  ShoppingBag,
  Users,
  Utensils,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import { useUangii } from '@/lib/uangii-store';
import type { Transaction, TransactionType, Wallet } from '@/lib/uangii-types';

const QUICK_CATEGORIES = [
  { name: 'Makan Minum', icon: Utensils },
  { name: 'Family', icon: Users },
  { name: 'Hobby', icon: Gamepad2 },
  { name: 'Transportasi', icon: Car },
  { name: 'Shopping', icon: ShoppingBag },
  { name: 'Kesehatan', icon: HeartPulse },
  { name: 'Hutang & Piutang', icon: ArrowLeftRight },
  { name: 'Gaji', icon: WalletIcon },
];

interface SheetProps {
  wallets: Wallet[];
  editingTx: Transaction | null;
  closeTxModal: () => void;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (tx: Transaction) => void;
}

function TransactionModalSheet({
  wallets,
  editingTx,
  closeTxModal,
  addTransaction,
  updateTransaction,
}: SheetProps) {
  const [txType, setTxType] = useState<TransactionType>(
    editingTx?.type || 'EXPENSE'
  );
  const [amountInput, setAmountInput] = useState<string>(
    editingTx ? editingTx.amount.toLocaleString('id-ID') : '85.000'
  );
  const [walletId, setWalletId] = useState<string>(
    editingTx?.walletId || wallets[0]?.id || 'w-jago'
  );
  const [toWalletId, setToWalletId] = useState<string>(
    editingTx?.toWalletId || wallets[1]?.id || 'w-rdn'
  );
  const [date, setDate] = useState<string>(editingTx?.date || '2026-11-28');
  const [category, setCategory] = useState<string>(
    editingTx?.category || 'Makan Minum'
  );
  const [note, setNote] = useState<string>(
    editingTx?.note ?? 'Makan malam & cemilan akhir pekan'
  );
  const [title, setTitle] = useState<string>(editingTx?.title || '');

  const parseAmount = (val: string): number => {
    const digits = val.replace(/[^\d]/g, '');
    return parseInt(digits || '0', 10);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = parseAmount(e.target.value);
    setAmountInput(num > 0 ? num.toLocaleString('id-ID') : '');
  };

  const addPreset = (delta: number) => {
    const current = parseAmount(amountInput);
    const next = current + delta;
    setAmountInput(next.toLocaleString('id-ID'));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseAmount(amountInput);
    if (numericAmount <= 0) return;

    const sourceWallet = wallets.find((w) => w.id === walletId) || wallets[0];
    const destWallet = wallets.find((w) => w.id === toWalletId);
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const resolvedTitle =
      title.trim() ||
      note.trim() ||
      (txType === 'TRANSFER' && destWallet
        ? `Transfer ke ${destWallet.name}`
        : category);

    const resolvedWalletName =
      txType === 'TRANSFER' && destWallet
        ? `${sourceWallet.name} → ${destWallet.name}`
        : sourceWallet.name;

    if (editingTx) {
      updateTransaction({
        ...editingTx,
        title: resolvedTitle,
        category: txType === 'TRANSFER' ? 'Transfer' : category,
        walletId: sourceWallet.id,
        walletName: resolvedWalletName,
        toWalletId: txType === 'TRANSFER' ? destWallet?.id : undefined,
        toWalletName: txType === 'TRANSFER' ? destWallet?.name : undefined,
        type: txType,
        amount: numericAmount,
        date,
        note: note.trim(),
      });
    } else {
      addTransaction({
        title: resolvedTitle,
        category: txType === 'TRANSFER' ? 'Transfer' : category,
        walletId: sourceWallet.id,
        walletName: resolvedWalletName,
        toWalletId: txType === 'TRANSFER' ? destWallet?.id : undefined,
        toWalletName: txType === 'TRANSFER' ? destWallet?.name : undefined,
        type: txType,
        amount: numericAmount,
        date,
        time: `${hh}:${mm}`,
        note: note.trim(),
      });
    }
    closeTxModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeTxModal();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[440px] rounded-2xl bg-[#151916]/95 backdrop-blur-xl border border-white/10 shadow-2xl p-5 flex flex-col gap-4 text-on-surface relative"
      >
        <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <h2 className="text-sm font-semibold tracking-tight text-white">
              {editingTx ? 'Edit Transaksi' : 'Catat Transaksi'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeTxModal}
            className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white flex items-center justify-center transition-colors"
            title="Tutup"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-col gap-3.5">
          <div className="grid grid-cols-3 gap-1 p-1 bg-black/40 rounded-lg border border-white/5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setTxType('EXPENSE')}
              className={`h-[30px] rounded-md flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                txType === 'EXPENSE'
                  ? 'bg-white/15 text-expense-danger font-semibold shadow-sm'
                  : 'hover:bg-white/5 text-white/60 hover:text-white'
              }`}
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Pengeluaran</span>
            </button>
            <button
              type="button"
              onClick={() => setTxType('INCOME')}
              className={`h-[30px] rounded-md flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                txType === 'INCOME'
                  ? 'bg-white/15 text-income-surplus font-semibold shadow-sm'
                  : 'hover:bg-white/5 text-white/60 hover:text-white'
              }`}
            >
              <ArrowDown className="w-3.5 h-3.5" />
              <span>Pemasukan</span>
            </button>
            <button
              type="button"
              onClick={() => setTxType('TRANSFER')}
              className={`h-[30px] rounded-md flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                txType === 'TRANSFER'
                  ? 'bg-white/15 text-info-cyan font-semibold shadow-sm'
                  : 'hover:bg-white/5 text-white/60 hover:text-white'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Transfer</span>
            </button>
          </div>

          <div className="flex flex-col gap-2 p-3 rounded-xl bg-black/30 border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                Nominal
              </span>
              <span className="text-[11px] font-medium text-emerald-400">IDR</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-semibold text-white/40">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={amountInput}
                onChange={handleAmountChange}
                placeholder="0"
                required
                className="w-full bg-transparent text-2xl font-bold font-mono tabular-nums tracking-tight text-white placeholder:text-white/20 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5 pt-1 flex-wrap">
              {[
                { label: '+10rb', val: 10000 },
                { label: '+50rb', val: 50000 },
                { label: '+100rb', val: 100000 },
                { label: '+500rb', val: 500000 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => addPreset(preset.val)}
                  className="h-6 px-2 text-[11px] rounded-md bg-white/5 hover:bg-white/10 text-white/70 border border-white/5 font-medium transition-colors tabular-nums"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium text-white/50">
                {txType === 'TRANSFER' ? 'Dari Dompet' : 'Sumber Dompet'}
              </label>
              <div className="relative">
                <select
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="w-full h-8 pl-2.5 pr-6 rounded-lg bg-black/30 border border-white/10 text-xs text-white appearance-none focus:outline-none focus:border-emerald-400/50 cursor-pointer"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id} className="bg-surface-container text-white">
                      {w.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-white/40 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {txType === 'TRANSFER' ? (
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-white/50">Ke Dompet</label>
                <div className="relative">
                  <select
                    value={toWalletId}
                    onChange={(e) => setToWalletId(e.target.value)}
                    className="w-full h-8 pl-2.5 pr-6 rounded-lg bg-black/30 border border-white/10 text-xs text-white appearance-none focus:outline-none focus:border-info-cyan/50 cursor-pointer"
                  >
                    {wallets.map((w) => (
                      <option key={w.id} value={w.id} className="bg-surface-container text-white">
                        {w.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-white/40 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-white/50">Tanggal</label>
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-400/50"
                  />
                  <Calendar className="w-3.5 h-3.5 text-white/40 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:block" />
                </div>
              </div>
            )}
          </div>

          {txType !== 'TRANSFER' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-medium text-white/50">Kategori</label>
              <div className="flex items-center gap-1.5 flex-wrap">
                {QUICK_CATEGORIES.map((item) => {
                  const Icon = item.icon;
                  const active = category === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setCategory(item.name)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-emerald-500/15 border border-emerald-400/40 text-emerald-400 font-semibold shadow-sm'
                          : 'bg-white/5 hover:bg-white/10 border border-white/5 text-white/70 hover:text-white font-medium'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-white/50">Keterangan / Catatan</label>
            <input
              type="text"
              value={title || note}
              onChange={(e) => {
                setTitle(e.target.value);
                setNote(e.target.value);
              }}
              placeholder="Tambah catatan transaksi..."
              className="w-full h-8 px-2.5 rounded-lg bg-black/30 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-emerald-400/50 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={closeTxModal}
            className="px-3 py-1.5 text-xs text-white/60 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-black rounded-lg shadow-sm transition-all flex items-center gap-1 active:scale-95"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{editingTx ? 'Perbarui' : 'Simpan'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function TransactionModal() {
  const {
    data,
    isTxModalOpen,
    editingTx,
    closeTxModal,
    addTransaction,
    updateTransaction,
  } = useUangii();

  if (!isTxModalOpen) return null;

  return (
    <TransactionModalSheet
      key={editingTx?.id || 'new-tx'}
      wallets={data.wallets}
      editingTx={editingTx}
      closeTxModal={closeTxModal}
      addTransaction={addTransaction}
      updateTransaction={updateTransaction}
    />
  );
}
