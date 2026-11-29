export type WalletType = 'bank' | 'rdn' | 'cash' | 'valas' | 'ewallet' | 'crypto';

export type WalletColor = 'emerald' | 'amber' | 'cyan' | 'teal' | 'danger';

export interface Wallet {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  type: WalletType;
  badgeLabel: string;
  balance: number;
  initialBalance: number;
  color: WalletColor;
  foreignLabel?: string;
}

export type TransactionType = 'EXPENSE' | 'INCOME' | 'TRANSFER';

export interface Transaction {
  id: string;
  title: string;
  category: string;
  walletId: string;
  walletName: string;
  toWalletId?: string;
  toWalletName?: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  note?: string;
}

export type InvestmentCategory = 'Reksa Dana' | 'Saham' | 'Emas' | 'Kripto' | 'Obligasi / SBN' | 'P2P Lending';

export interface InvestmentAsset {
  id: string;
  ticker: string;
  name: string;
  subtitle: string;
  category: InvestmentCategory;
  badgeLabel: string;
  units: number;
  unitSuffix?: string;
  avgPrice: number;
  currentPrice: number;
  featured?: boolean;
}

export interface BudgetItem {
  id: string;
  category: string;
  icon: string;
  limit: number;
  spent: number;
  color: 'danger' | 'secondary' | 'primary' | 'amber' | 'teal' | 'cyan' | 'muted';
  period: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  walletName: string;
}

export interface RecurringBill {
  id: string;
  name: string;
  category: string;
  amount: number;
  dueDay: number;
  walletName: string;
  paidThisMonth: boolean;
}

export interface DebtRecord {
  id: string;
  person: string;
  description: string;
  kind: 'PIUTANG' | 'HUTANG';
  amount: number;
  dueDate: string;
  settled: boolean;
}

export interface CategoryConfig {
  id: string;
  name: string;
  type: 'EXPENSE' | 'INCOME';
  icon: string;
  color: WalletColor;
}

export interface SyncState {
  accountEmail: string;
  accountTier: string;
  driveConnected: boolean;
  lastSyncedAt: string;
  vaultPassword: string;
  webrtcProgress: number;
  realtimeSyncEnabled: boolean;
  sessionActive: boolean;
}

export interface UangiiVaultData {
  wallets: Wallet[];
  transactions: Transaction[];
  investments: InvestmentAsset[];
  budgets: BudgetItem[];
  goals: SavingsGoal[];
  bills: RecurringBill[];
  debts: DebtRecord[];
  categories: CategoryConfig[];
  sync: SyncState;
}
