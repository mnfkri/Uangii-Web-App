'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CheckCircle2,
  CloudCog,
  Crown,
  LayoutDashboard,
  LineChart,
  Lock,
  Menu,
  PieChart,
  PiggyBank,
  Plus,
  ReceiptText,
  ShieldCheck,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useUangii } from '@/lib/uangii-store';
import TransactionModal from './TransactionModal';

const NAV_ITEMS = [
  { href: '/', label: 'Beranda', icon: LayoutDashboard },
  { href: '/transaksi', label: 'Transaksi', icon: ReceiptText },
  { href: '/dompet-rdn', label: 'Dompet & RDN', icon: Wallet },
  { href: '/investasi', label: 'Investasi', icon: LineChart },
  { href: '/perencanaan', label: 'Perencanaan', icon: PiggyBank },
  { href: '/analitik', label: 'Analitik', icon: PieChart },
  { href: '/sync-cadangan', label: 'Sync & Cadangan', icon: CloudCog },
];

const emptySubscribe = () => () => {};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data, openTxModal, toastMessage } = useUangii();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="min-h-screen bg-canvas-base text-on-surface antialiased">
        <aside className="fixed left-0 top-0 h-full w-[264px] bg-sidebar-glass backdrop-blur-2xl z-50 hidden lg:flex flex-col justify-between p-[18px] border-r border-white/5">
          <div className="flex items-center gap-2.5 px-1.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-fixed to-income-surplus flex items-center justify-center shadow-[0_0_18px_rgba(48,209,88,0.4)]">
              <ShieldCheck className="w-5 h-5 text-on-primary-ink" />
            </div>
            <span className="text-[20px] tracking-tight text-text-primary font-extrabold">
              uangii
            </span>
          </div>
          <div className="h-16 rounded-xl bg-surface-solid border border-white/5" />
        </aside>
        <div className="lg:pl-[264px]">
          <div className="fixed top-0 left-0 lg:left-[264px] right-0 h-16 bg-surface-glass backdrop-blur-xl z-40 border-b border-white/5" />
          <main className="w-full pt-16 bg-canvas-base min-h-screen" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas-base text-on-surface antialiased">
      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Fixed Sidebar (Desktop + Slide-over Mobile) */}
      <aside
        className={`fixed left-0 top-0 h-full w-[264px] bg-sidebar-glass backdrop-blur-2xl z-50 flex flex-col justify-between p-[18px] border-r border-white/5 transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-[22px]">
          <div className="flex items-center justify-between px-1.5">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-fixed to-income-surplus flex items-center justify-center shadow-[0_0_18px_rgba(48,209,88,0.4)]">
                <ShieldCheck className="w-5 h-5 text-on-primary-ink" />
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-[20px] tracking-tight text-text-primary font-extrabold">
                  uangii
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
              </div>
            </Link>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-surface-container-high text-primary-fixed font-bold">
                WEB
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden w-7 h-7 rounded-lg bg-surface-container flex items-center justify-center text-text-muted hover:text-text-primary"
                aria-label="Tutup navigasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <nav className="flex flex-col gap-1.5" aria-label="Navigasi Utama">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-[14.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-surface-container-high text-primary-fixed shadow-[inset_3px_0_0_0_#b6f489]'
                      : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px] shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2.5 p-3 rounded-xl bg-surface-solid border border-white/5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-text-muted uppercase tracking-wider font-bold">
              Enkripsi Lokal
            </span>
            <Lock className="w-4 h-4 text-secondary" />
          </div>
          <p className="text-[13px] leading-snug text-on-surface-variant">
            Zero-Knowledge AES-256 tersimpan di perangkat.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-[264px]">
        {/* Top Fixed Glass Header */}
        <header className="fixed top-0 left-0 lg:left-[264px] right-0 h-16 bg-surface-glass backdrop-blur-xl z-40 px-4 sm:px-7 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center text-text-primary hover:bg-surface-container-high"
              aria-label="Buka navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link
              href="/sync-cadangan"
              className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container hover:bg-surface-container-high transition-colors"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  data.sync.driveConnected
                    ? 'bg-secondary-fixed shadow-[0_0_8px_#47e266]'
                    : 'bg-warning-amber'
                }`}
              />
              <span className="text-[12px] font-semibold text-text-muted whitespace-nowrap">
                Google Drive:{' '}
                <span className="text-on-surface font-semibold">
                  {data.sync.driveConnected ? 'Sinkron' : 'Terputus'}
                </span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high">
              <Crown className="w-4 h-4 text-primary-fixed" />
              <span className="text-[12px] text-primary-fixed font-semibold whitespace-nowrap">
                {data.sync.accountTier}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => openTxModal(null)}
              className="h-9 px-4 rounded-xl bg-gradient-to-r from-primary-fixed to-income-surplus text-on-primary-ink text-[12px] font-bold flex items-center gap-1.5 shadow-[0_8px_24px_-10px_rgba(48,209,88,0.55)] hover:opacity-95 active:scale-95 transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Transaksi</span>
            </button>

            <Link
              href="/sync-cadangan"
              title={data.sync.accountEmail}
              className="w-8 h-8 rounded-full bg-primary flex items-center justify-center hover:opacity-90 transition-opacity shrink-0"
            >
              <User className="w-4 h-4 text-on-primary" />
            </Link>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="w-full pt-16 bg-canvas-base min-h-screen">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col w-full"
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Global Transaction Modal */}
      <TransactionModal />

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-surface-container-high backdrop-blur-xl border border-secondary/30 shadow-2xl text-text-primary text-xs font-semibold"
          >
            <CheckCircle2 className="w-4 h-4 text-income-surplus shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
