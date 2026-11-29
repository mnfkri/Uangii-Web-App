'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Calendar,
  CalendarClock,
  Check,
  ChevronDown,
  Flag,
  Gamepad2,
  HeartPulse,
  Landmark,
  Layers,
  PiggyBank,
  Plus,
  Repeat,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Trash2,
  Tv,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { useUangii } from '@/lib/uangii-store';
import { formatCompactIDR, formatIDR } from '@/lib/uangii-format';
import type { BudgetItem, WalletColor } from '@/lib/uangii-types';

type SubTab = 'anggaran' | 'target' | 'tagihan' | 'hutang' | 'kategori';

function getBudgetIcon(iconName: string) {
  switch (iconName) {
    case 'family_restroom':
      return Users;
    case 'sports_esports':
      return Gamepad2;
    case 'ecg_heart':
      return HeartPulse;
    case 'restaurant':
      return Utensils;
    case 'spa':
      return Sparkles;
    case 'shopping_bag':
      return ShoppingBag;
    case 'subscriptions':
      return Tv;
    default:
      return Layers;
  }
}

export default function PerencanaanPage() {
  const {
    data,
    openTxModal,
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
  } = useUangii();

  const [activeTab, setActiveTab] = useState<SubTab>('anggaran');
  const [period, setPeriod] = useState<'Okt 2026' | 'Nov 2026'>('Okt 2026');
  const [sortDesc, setSortDesc] = useState(true);

  // Budget form
  const [budgetCat, setBudgetCat] = useState('Family');
  const [budgetLimit, setBudgetLimit] = useState('2.500.000');

  // Goal form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('2027-06-30');

  // Bill form
  const [billName, setBillName] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDueDay, setBillDueDay] = useState('25');

  // Debt form
  const [debtPerson, setDebtPerson] = useState('');
  const [debtDesc, setDebtDesc] = useState('');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtKind, setDebtKind] = useState<'PIUTANG' | 'HUTANG'>('PIUTANG');

  // Category form
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
  const [catColor, setCatColor] = useState<WalletColor>('emerald');

  const budgetSummary = useMemo(() => {
    const totalSpent = data.budgets.reduce((s, b) => s + b.spent, 0);
    const totalLimit = data.budgets.reduce((s, b) => s + b.limit, 0);
    const pct = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;
    const delta = pct - 100;
    return { totalSpent, totalLimit, pct, delta };
  }, [data.budgets]);

  const sortedBudgets = useMemo(() => {
    return [...data.budgets].sort((a, b) => {
      const pctA = a.limit > 0 ? a.spent / a.limit : 0;
      const pctB = b.limit > 0 ? b.spent / b.limit : 0;
      return sortDesc ? pctB - pctA : pctA - pctB;
    });
  }, [data.budgets, sortDesc]);

  const featuredGoal = data.goals[0];

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseInt(budgetLimit.replace(/[^\d]/g, '') || '0', 10);
    if (limitNum <= 0) return;

    const iconMap: Record<string, string> = {
      Family: 'family_restroom',
      'Makan Minum': 'restaurant',
      Transportasi: 'category',
      'Tagihan Listrik & Air': 'subscriptions',
      Pendidikan: 'category',
      'Investasi Rutin': 'category',
    };

    addBudget({
      category: budgetCat,
      icon: iconMap[budgetCat] || 'category',
      limit: limitNum,
      spent: 0,
      color: 'primary',
      period,
    });
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = parseInt(goalTarget.replace(/[^\d]/g, '') || '0', 10);
    if (!goalTitle.trim() || targetNum <= 0) return;
    addGoal({
      title: goalTitle.trim(),
      targetAmount: targetNum,
      currentAmount: 0,
      deadline: goalDeadline,
      walletName: data.wallets[0]?.name || 'Bank Jago',
    });
    setGoalTitle('');
    setGoalTarget('');
  };

  const handleSaveBill = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseInt(billAmount.replace(/[^\d]/g, '') || '0', 10);
    if (!billName.trim() || amt <= 0) return;
    addBill({
      name: billName.trim(),
      category: 'Subscription',
      amount: amt,
      dueDay: Math.min(31, Math.max(1, parseInt(billDueDay || '1', 10))),
      walletName: data.wallets[0]?.name || 'Bank Jago',
      paidThisMonth: false,
    });
    setBillName('');
    setBillAmount('');
  };

  const handleSaveDebt = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseInt(debtAmount.replace(/[^\d]/g, '') || '0', 10);
    if (!debtPerson.trim() || amt <= 0) return;
    addDebt({
      person: debtPerson.trim(),
      description: debtDesc.trim() || 'Catatan pembagian biaya',
      kind: debtKind,
      amount: amt,
      dueDate: '2026-12-10',
      settled: false,
    });
    setDebtPerson('');
    setDebtDesc('');
    setDebtAmount('');
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    addCategory({
      name: catName.trim(),
      type: catType,
      icon: 'tag',
      color: catColor,
    });
    setCatName('');
  };

  const renderBudgetRow = (b: BudgetItem) => {
    const Icon = getBudgetIcon(b.icon);
    const pct = b.limit > 0 ? (b.spent / b.limit) * 100 : 0;
    const isOver = pct > 100;
    const isExact = Math.round(pct) === 100;
    const isWarning = pct >= 88 && pct < 100;

    return (
      <div
        key={b.id}
        className="px-3.5 py-2.5 hover:bg-surface-container/30 transition-colors flex flex-wrap sm:flex-nowrap items-center gap-3 text-xs"
      >
        <div
          className={`w-6 h-6 rounded flex items-center justify-center shrink-0 ${
            isOver
              ? 'bg-expense-danger/15 text-expense-danger'
              : isExact
                ? 'bg-income-surplus/15 text-income-surplus'
                : isWarning
                  ? 'bg-warning-amber/15 text-warning-amber'
                  : 'bg-surface-container text-primary-fixed'
          }`}
        >
          <Icon className="w-3.5 h-3.5" />
        </div>

        <div className="w-28 shrink-0 flex items-center gap-1.5">
          <span className="font-bold text-text-primary truncate">{b.category}</span>
          {isOver && (
            <span className="text-[9px] uppercase px-1 py-0.5 rounded bg-error-container/60 text-expense-danger font-bold">
              Over
            </span>
          )}
        </div>

        <div className="flex-1 min-w-[100px] flex flex-col justify-center gap-1">
          <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOver
                  ? 'bg-expense-danger'
                  : isExact
                    ? 'bg-secondary'
                    : isWarning
                      ? 'bg-warning-amber'
                      : 'bg-primary-fixed'
              }`}
              style={{ width: `${Math.min(100, Math.round(pct))}%` }}
            />
          </div>
        </div>

        <div className="w-48 text-right shrink-0 tabular-nums font-mono flex items-center justify-end gap-1.5">
          <span
            className={`font-semibold ${
              isOver
                ? 'text-expense-danger'
                : isExact
                  ? 'text-secondary-fixed'
                  : isWarning
                    ? 'text-warning-amber'
                    : 'text-text-primary'
            }`}
          >
            {formatIDR(b.spent)}
          </span>
          <span className="text-text-muted text-[11px]">/ {formatCompactIDR(b.limit).replace('Rp ', '')}</span>
          <span
            className={`text-[11px] font-bold w-12 text-right ${
              isOver
                ? 'text-expense-danger'
                : isExact
                  ? 'text-secondary-fixed'
                  : isWarning
                    ? 'text-warning-amber'
                    : 'text-text-muted'
            }`}
          >
            {pct >= 100 ? Math.round(pct) : pct.toFixed(1)}%
          </span>
        </div>

        <button
          type="button"
          onClick={() => deleteBudget(b.id)}
          title="Hapus anggaran"
          className="w-5 h-5 text-text-muted hover:text-expense-danger flex items-center justify-center shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  return (
    <div className="relative w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col gap-7">
      {/* Header Block */}
      <section className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-container/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-surface-container-high flex items-center justify-center text-primary-fixed">
            <PiggyBank className="w-4 h-4" />
          </div>
          <h1 className="text-[18px] text-text-primary tracking-tight font-bold">
            Perencanaan Keuangan
          </h1>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-surface-container text-text-muted">
            {period}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as 'Okt 2026' | 'Nov 2026')}
              className="h-8 pl-8 pr-7 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-medium appearance-none cursor-pointer focus:outline-none"
            >
              <option value="Okt 2026" className="bg-surface-container">Okt 2026</option>
              <option value="Nov 2026" className="bg-surface-container">Nov 2026</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={() => openTxModal(null)}
            className="h-8 px-3 rounded-lg bg-primary-fixed text-on-primary-ink text-xs font-bold flex items-center gap-1 hover:brightness-105 active:scale-95 transition-all shadow-[0_2px_8px_rgba(78,222,163,0.3)] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Catat</span>
          </button>
        </div>
      </section>

      {/* Sub-navigation Segmented Filter Controls */}
      <nav className="w-full flex items-center p-0.5 rounded-xl bg-surface-container-lowest max-w-full overflow-x-auto border border-surface-container/50">
        <div className="flex items-center gap-1 min-w-max text-xs">
          {[
            { id: 'anggaran', label: 'Anggaran' },
            { id: 'target', label: 'Target' },
            { id: 'tagihan', label: 'Tagihan' },
            { id: 'hutang', label: 'Hutang/Piutang' },
            { id: 'kategori', label: 'Kategori' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as SubTab)}
                className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                  active
                    ? 'font-semibold bg-surface-container-high text-primary-fixed shadow-sm'
                    : 'text-text-muted hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* TAB 1: ANGGARAN */}
      {activeTab === 'anggaran' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-8 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-surface-container/70">
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-[11px] text-text-muted uppercase tracking-wider font-semibold">
                  Total Terpakai:
                </span>
                <span className="text-[16px] font-bold text-text-primary font-mono">
                  {formatIDR(budgetSummary.totalSpent)}
                </span>
                <span className="text-[11px] text-text-muted font-mono">
                  / {budgetSummary.totalLimit.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex items-center gap-3 tabular-nums">
                {budgetSummary.delta > 0 ? (
                  <span className="text-[11px] font-semibold text-expense-danger px-2 py-0.5 rounded bg-error-container/40 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Over-limit +{budgetSummary.delta}%
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-income-surplus px-2 py-0.5 rounded bg-income-surplus/15">
                    Dalam Batas
                  </span>
                )}
                <span
                  className={`text-[11px] font-bold font-mono ${
                    budgetSummary.delta > 0 ? 'text-expense-danger' : 'text-income-surplus'
                  }`}
                >
                  {budgetSummary.pct}%
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-lowest border border-surface-container/70 overflow-hidden divide-y divide-surface-container/40">
              <div className="px-3.5 py-2 flex items-center justify-between bg-surface-container-high/40">
                <span className="text-[11px] uppercase tracking-wider font-bold text-text-muted tabular-nums">
                  {data.budgets.length} Kategori Anggaran
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('kategori')}
                    title="Kelola kategori"
                    className="w-6 h-6 rounded flex items-center justify-center text-text-muted hover:text-on-surface hover:bg-surface-container"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortDesc((s) => !s)}
                    title="Urutkan pemakaian"
                    className="w-6 h-6 rounded flex items-center justify-center text-text-muted hover:text-on-surface hover:bg-surface-container"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col divide-y divide-surface-container/30">
                {sortedBudgets.map(renderBudgetRow)}
              </div>
            </div>
          </section>

          <aside className="lg:col-span-4 flex flex-col gap-3 lg:sticky lg:top-20">
            <div className="rounded-xl bg-surface-container-lowest border border-surface-container/70 p-4 flex flex-col gap-3.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-secondary" />
                <h2 className="text-[13px] font-bold text-text-primary uppercase tracking-wider">
                  Tambah Anggaran
                </h2>
              </div>

              <form onSubmit={handleSaveBudget} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-text-muted font-medium">
                    Kategori
                  </label>
                  <div className="relative">
                    <select
                      value={budgetCat}
                      onChange={(e) => setBudgetCat(e.target.value)}
                      className="w-full h-8 px-2.5 pr-8 rounded-lg bg-input-surface border border-surface-container text-on-surface text-xs appearance-none focus:outline-none focus:ring-1 focus:ring-primary-fixed/40 transition-all cursor-pointer"
                    >
                      <option value="Family" className="bg-surface-container">Family</option>
                      <option value="Makan Minum" className="bg-surface-container">Makan Minum</option>
                      <option value="Transportasi" className="bg-surface-container">Transportasi</option>
                      <option value="Tagihan Listrik & Air" className="bg-surface-container">Tagihan Listrik &amp; Air</option>
                      <option value="Pendidikan" className="bg-surface-container">Pendidikan</option>
                      <option value="Investasi Rutin" className="bg-surface-container">Investasi Rutin</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-text-muted absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-text-muted font-medium">
                    Batas Bulanan
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-2.5 text-xs text-text-muted font-bold">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={budgetLimit}
                      onChange={(e) => {
                        const num = parseInt(e.target.value.replace(/[^\d]/g, '') || '0', 10);
                        setBudgetLimit(num.toLocaleString('id-ID'));
                      }}
                      className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-input-surface border border-surface-container text-text-primary text-xs tabular-nums font-mono font-semibold focus:outline-none focus:ring-1 focus:ring-primary-fixed/40 transition-all"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-text-muted font-medium">
                    Periode
                  </label>
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-surface-container text-[11px]">
                    <span className="text-text-primary font-medium flex items-center gap-1.5">
                      <Repeat className="w-3.5 h-3.5 text-secondary" />
                      {period}
                    </span>
                    <span className="text-primary-fixed font-semibold">Otomatis</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-1 w-full h-8 rounded-lg bg-primary-fixed text-on-primary-ink text-xs font-bold flex items-center justify-center gap-1.5 hover:brightness-105 active:scale-95 transition-all shadow-[0_2px_8px_rgba(78,222,163,0.25)]"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Simpan Anggaran</span>
                </button>
              </form>
            </div>

            {featuredGoal && (
              <button
                type="button"
                onClick={() => setActiveTab('target')}
                className="rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container/70 p-3 flex items-center gap-3 text-left transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-primary-fixed/15 text-primary-fixed flex items-center justify-center shrink-0">
                  <Flag className="w-4 h-4" />
                </div>
                <div className="flex flex-col min-w-0">
                  <h4 className="text-xs font-bold text-text-primary truncate">
                    {featuredGoal.title}
                  </h4>
                  <span className="text-[11px] text-text-muted truncate tabular-nums">
                    {formatIDR(featuredGoal.currentAmount)} (
                    {Math.round(
                      (featuredGoal.currentAmount / featuredGoal.targetAmount) * 100
                    )}
                    %)
                  </span>
                </div>
              </button>
            )}
          </aside>
        </div>
      )}

      {/* TAB 2: TARGET TABUNGAN */}
      {activeTab === 'target' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 flex flex-col gap-3">
            {data.goals.map((goal) => {
              const pct = Math.min(
                100,
                Math.round((goal.currentAmount / goal.targetAmount) * 100)
              );
              return (
                <div
                  key={goal.id}
                  className="rounded-xl bg-surface-container-lowest border border-surface-container/70 p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-text-primary">
                        {goal.title}
                      </h3>
                      <p className="text-xs text-text-muted">
                        {goal.walletName} · Target {goal.deadline}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => topUpGoal(goal.id, 500000)}
                        className="px-2.5 py-1 rounded-lg bg-surface-container-high hover:bg-surface-variant text-primary-fixed text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        +500rb
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteGoal(goal.id)}
                        className="w-7 h-7 rounded-lg bg-surface-container text-text-muted hover:text-expense-danger flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-income-surplus to-primary-fixed rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs tabular-nums font-mono">
                    <span className="text-text-primary font-bold">
                      {formatIDR(goal.currentAmount)}{' '}
                      <span className="text-text-muted font-normal">
                        / {formatIDR(goal.targetAmount)}
                      </span>
                    </span>
                    <span className="text-secondary font-bold">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSaveGoal}
            className="lg:col-span-4 rounded-xl bg-surface-container-lowest border border-surface-container/70 p-4 flex flex-col gap-3"
          >
            <h2 className="text-xs font-bold uppercase tracking-wider text-text-primary">
              Tambah Target Baru
            </h2>
            <input
              type="text"
              required
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="Nama target (cth: Dana Pendidikan)"
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs text-text-primary focus:outline-none"
            />
            <input
              type="text"
              inputMode="numeric"
              required
              value={goalTarget}
              onChange={(e) => {
                const n = parseInt(e.target.value.replace(/[^\d]/g, '') || '0', 10);
                setGoalTarget(n > 0 ? n.toLocaleString('id-ID') : '');
              }}
              placeholder="Nominal target (Rp)"
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs font-mono text-text-primary focus:outline-none"
            />
            <input
              type="date"
              value={goalDeadline}
              onChange={(e) => setGoalDeadline(e.target.value)}
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs text-text-primary focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 rounded-lg bg-primary-fixed text-on-primary-ink text-xs font-bold"
            >
              Simpan Target
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: TAGIHAN RUTIN */}
      {activeTab === 'tagihan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 rounded-xl bg-surface-container-lowest border border-surface-container/70 divide-y divide-surface-container/40">
            {data.bills.map((bill) => (
              <div
                key={bill.id}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-secondary shrink-0">
                    <CalendarClock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-text-primary truncate">
                      {bill.name}
                    </div>
                    <div className="text-[11px] text-text-muted">
                      Jatuh tempo tgl {bill.dueDay} · {bill.walletName}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-mono font-bold text-text-primary tabular-nums">
                    {formatIDR(bill.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleBillPaid(bill.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      bill.paidThisMonth
                        ? 'bg-income-surplus/15 text-income-surplus'
                        : 'bg-surface-container hover:bg-surface-container-high text-warning-amber'
                    }`}
                  >
                    {bill.paidThisMonth ? 'Lunas' : 'Tandai Lunas'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSaveBill}
            className="lg:col-span-4 rounded-xl bg-surface-container-lowest border border-surface-container/70 p-4 flex flex-col gap-3"
          >
            <h2 className="text-xs font-bold uppercase tracking-wider text-text-primary">
              Tambah Tagihan Rutin
            </h2>
            <input
              type="text"
              required
              value={billName}
              onChange={(e) => setBillName(e.target.value)}
              placeholder="Nama tagihan (cth: PDAM)"
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs text-text-primary focus:outline-none"
            />
            <input
              type="text"
              inputMode="numeric"
              required
              value={billAmount}
              onChange={(e) => {
                const n = parseInt(e.target.value.replace(/[^\d]/g, '') || '0', 10);
                setBillAmount(n > 0 ? n.toLocaleString('id-ID') : '');
              }}
              placeholder="Nominal bulanan (Rp)"
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs font-mono text-text-primary focus:outline-none"
            />
            <input
              type="number"
              min={1}
              max={31}
              value={billDueDay}
              onChange={(e) => setBillDueDay(e.target.value)}
              placeholder="Tanggal jatuh tempo (1-31)"
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs font-mono text-text-primary focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 rounded-lg bg-primary-fixed text-on-primary-ink text-xs font-bold"
            >
              Simpan Tagihan
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: HUTANG / PIUTANG */}
      {activeTab === 'hutang' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 rounded-xl bg-surface-container-lowest border border-surface-container/70 divide-y divide-surface-container/40">
            {data.debts.map((debt) => (
              <div
                key={debt.id}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-warning-amber shrink-0">
                    <Landmark className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-text-primary truncate">
                      {debt.person} · {debt.kind}
                    </div>
                    <div className="text-[11px] text-text-muted truncate">
                      {debt.description} · Tempo {debt.dueDate}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xs font-mono font-bold tabular-nums ${
                      debt.kind === 'PIUTANG' ? 'text-income-surplus' : 'text-expense-danger'
                    }`}
                  >
                    {formatIDR(debt.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleDebtSettled(debt.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      debt.settled
                        ? 'bg-income-surplus/15 text-income-surplus'
                        : 'bg-surface-container hover:bg-surface-container-high text-text-primary'
                    }`}
                  >
                    {debt.settled ? 'Lunas' : 'Selesaikan'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSaveDebt}
            className="lg:col-span-4 rounded-xl bg-surface-container-lowest border border-surface-container/70 p-4 flex flex-col gap-3"
          >
            <h2 className="text-xs font-bold uppercase tracking-wider text-text-primary">
              Catat Hutang / Piutang
            </h2>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-input-surface">
              <button
                type="button"
                onClick={() => setDebtKind('PIUTANG')}
                className={`py-1 rounded text-xs font-semibold ${
                  debtKind === 'PIUTANG'
                    ? 'bg-surface-container-high text-income-surplus'
                    : 'text-text-muted'
                }`}
              >
                Piutang (Tagih)
              </button>
              <button
                type="button"
                onClick={() => setDebtKind('HUTANG')}
                className={`py-1 rounded text-xs font-semibold ${
                  debtKind === 'HUTANG'
                    ? 'bg-surface-container-high text-expense-danger'
                    : 'text-text-muted'
                }`}
              >
                Hutang (Bayar)
              </button>
            </div>
            <input
              type="text"
              required
              value={debtPerson}
              onChange={(e) => setDebtPerson(e.target.value)}
              placeholder="Nama rekan"
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs text-text-primary focus:outline-none"
            />
            <input
              type="text"
              value={debtDesc}
              onChange={(e) => setDebtDesc(e.target.value)}
              placeholder="Keterangan split bill"
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs text-text-primary focus:outline-none"
            />
            <input
              type="text"
              inputMode="numeric"
              required
              value={debtAmount}
              onChange={(e) => {
                const n = parseInt(e.target.value.replace(/[^\d]/g, '') || '0', 10);
                setDebtAmount(n > 0 ? n.toLocaleString('id-ID') : '');
              }}
              placeholder="Nominal (Rp)"
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs font-mono text-text-primary focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 rounded-lg bg-primary-fixed text-on-primary-ink text-xs font-bold"
            >
              Simpan Catatan
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: KATEGORI */}
      {activeTab === 'kategori' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.categories.map((cat) => (
              <div
                key={cat.id}
                className="rounded-xl bg-surface-container-lowest border border-surface-container/70 px-3.5 py-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-surface-container flex items-center justify-center text-accent-teal">
                    <Tag className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-text-primary">{cat.name}</div>
                    <div className="text-[11px] text-text-muted">
                      {cat.type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  className="w-6 h-6 rounded hover:bg-surface-container text-text-muted hover:text-expense-danger flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-4 rounded-xl bg-surface-container-lowest border border-surface-container/70 p-4 flex flex-col gap-3"
          >
            <h2 className="text-xs font-bold uppercase tracking-wider text-text-primary">
              Tambah Kategori
            </h2>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Nama kategori"
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs text-text-primary focus:outline-none"
            />
            <select
              value={catType}
              onChange={(e) => setCatType(e.target.value as 'EXPENSE' | 'INCOME')}
              className="h-9 px-3 rounded-lg bg-input-surface border border-surface-container text-xs text-text-primary focus:outline-none"
            >
              <option value="EXPENSE" className="bg-surface-container">Pengeluaran</option>
              <option value="INCOME" className="bg-surface-container">Pemasukan</option>
            </select>
            <div className="flex items-center gap-2">
              {(['emerald', 'amber', 'cyan', 'teal', 'danger'] as WalletColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatColor(c)}
                  className={`w-6 h-6 rounded-full ${
                    c === 'emerald'
                      ? 'bg-income-surplus'
                      : c === 'amber'
                        ? 'bg-warning-amber'
                        : c === 'cyan'
                          ? 'bg-info-cyan'
                          : c === 'teal'
                            ? 'bg-accent-teal'
                            : 'bg-expense-danger'
                  } ${catColor === c ? 'ring-2 ring-primary-fixed ring-offset-2 ring-offset-canvas-base' : ''}`}
                />
              ))}
            </div>
            <button
              type="submit"
              className="h-9 rounded-lg bg-primary-fixed text-on-primary-ink text-xs font-bold"
            >
              Simpan Kategori
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
