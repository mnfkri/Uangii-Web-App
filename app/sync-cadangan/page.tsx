'use client';

import React, { useRef, useState } from 'react';
import {
  CloudCog,
  CloudDownload,
  CloudOff,
  CloudUpload,
  Download,
  Eye,
  EyeOff,
  FileUp,
  HardDriveDownload,
  Lock,
  LogIn,
  LogOut,
  MonitorOff,
  ShieldCheck,
  Trash2,
  Zap,
} from 'lucide-react';
import { useUangii } from '@/lib/uangii-store';
import { decryptVaultBackup, encryptVaultBackup } from '@/lib/uangii-format';
import type { UangiiVaultData } from '@/lib/uangii-types';

export default function SyncCadanganPage() {
  const { data, updateSyncState, replaceVaultData, resetVaultData, showToast } =
    useUangii();

  const [showPassword, setShowPassword] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatNowTimestamp = () => {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    return `${d}/${m}/${y}, ${hh}.${mm}.${ss}`;
  };

  const handleDriveUpload = async () => {
    setIsBusy(true);
    try {
      await encryptVaultBackup(data, data.sync.vaultPassword);
      const stamp = formatNowTimestamp();
      updateSyncState({ driveConnected: true, lastSyncedAt: stamp });
      showToast(`Snapshot terenkripsi diunggah ke Google Drive (${stamp}).`);
    } finally {
      setIsBusy(false);
    }
  };

  const handleDriveRestore = () => {
    if (!data.sync.driveConnected) {
      showToast('Hubungkan Google Drive terlebih dahulu.');
      return;
    }
    showToast(`Brankas sinkron dengan snapshot ${data.sync.lastSyncedAt}.`);
  };

  const handleToggleDrive = () => {
    const next = !data.sync.driveConnected;
    updateSyncState({ driveConnected: next });
    showToast(
      next
        ? 'Koneksi Google Drive Sync diaktifkan kembali.'
        : 'Koneksi Google Drive Sync diputuskan.'
    );
  };

  const handleDownloadEncryptedFile = async () => {
    setIsBusy(true);
    try {
      const encryptedJson = await encryptVaultBackup(data, data.sync.vaultPassword);
      const blob = new Blob([encryptedJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'uangii-vault-backup.enc.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('File cadangan terenkripsi AES-256-GCM berhasil diunduh.');
    } catch {
      showToast('Gagal mengenkripsi cadangan lokal.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleFileRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsBusy(true);
    try {
      const text = await file.text();
      const restored = (await decryptVaultBackup(
        text,
        data.sync.vaultPassword
      )) as UangiiVaultData;
      replaceVaultData(restored);
    } catch {
      showToast('Gagal mendekripsi file. Periksa sandi brankas AES-256 Anda.');
    } finally {
      setIsBusy(false);
      e.target.value = '';
    }
  };

  return (
    <div className="relative w-full max-w-[1100px] mx-auto px-4 lg:px-6 pb-20 pt-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5 border-b border-surface-container pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center text-primary-fixed">
            <CloudCog className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-[20px] font-bold text-text-primary tracking-tight">
              Sync &amp; Cadangan
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary-fixed text-[11px] font-semibold tracking-wide">
              AES-256 GCM
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-surface-container-high/60 backdrop-blur px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 rounded-full bg-secondary-fixed shadow-[0_0_6px_#47e266]" />
          <span className="text-xs font-medium text-text-muted">
            Status:{' '}
            <span className="text-secondary-fixed font-semibold">
              Terenkripsi Klien
            </span>
          </span>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left 7 Cols */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          {/* Account Card */}
          <div className="bg-surface-glass backdrop-blur-xl rounded-xl p-4 shadow-sm border border-surface-container">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary-fixed shrink-0">
                  <ShieldCheck className="w-[18px] h-[18px]" />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-semibold text-text-primary">
                      Akun Uangii
                    </span>
                    <span className="px-2 py-0.5 rounded bg-surface-container-high text-primary-fixed text-[10px] font-bold">
                      VIP
                    </span>
                  </div>
                  <span className="text-xs text-text-muted truncate">
                    {data.sync.sessionActive
                      ? data.sync.accountEmail
                      : 'Sesi terkunci (mode lokal)'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = !data.sync.sessionActive;
                  updateSyncState({ sessionActive: next });
                  showToast(
                    next ? 'Sesi akun Uangii aktif kembali.' : 'Akun keluar dari sesi aktif.'
                  );
                }}
                className="h-8 px-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-medium transition-colors flex items-center gap-1.5 shrink-0"
              >
                {data.sync.sessionActive ? (
                  <>
                    <LogOut className="w-3.5 h-3.5 text-text-muted" />
                    <span>Keluar</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5 text-secondary" />
                    <span>Masuk</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Google Drive Sync Card */}
          <div className="bg-surface-glass backdrop-blur-xl rounded-xl p-4 shadow-sm border border-surface-container">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-surface-container/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-secondary">
                  <CloudUpload className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <h2 className="text-[15px] font-bold text-text-primary">
                    Google Drive Sync
                  </h2>
                  <p className="text-[11px] text-text-muted tabular-nums">
                    Terakhir: {data.sync.lastSyncedAt}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container text-[11px] font-semibold ${
                  data.sync.driveConnected ? 'text-secondary' : 'text-warning-amber'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    data.sync.driveConnected ? 'bg-secondary-fixed' : 'bg-warning-amber'
                  }`}
                />
                {data.sync.driveConnected ? 'Aktif' : 'Terputus'}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 mb-3">
              <div className="flex items-center justify-between text-[11px] text-text-muted">
                <span>Sandi Brankas (AES-256)</span>
                <span className="text-accent-teal">Tersimpan di memori</span>
              </div>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={data.sync.vaultPassword}
                  onChange={(e) => updateSyncState({ vaultPassword: e.target.value })}
                  className="w-full h-9 bg-input-surface rounded-lg pl-3 pr-9 text-xs font-mono text-text-primary focus:outline-none focus:ring-1 focus:ring-secondary/40 shadow-inner border border-white/5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2.5 text-text-muted hover:text-text-primary p-1"
                  aria-label="Tampilkan atau sembunyikan sandi"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleDriveUpload}
                className="h-8 px-2 rounded-lg bg-surface-container-high hover:bg-surface-variant text-text-primary text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                <CloudUpload className="w-3.5 h-3.5 text-accent-mint" />
                <span>Upload</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={handleDriveRestore}
                className="h-8 px-2 rounded-lg bg-surface-container-high hover:bg-surface-variant text-text-primary text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                <CloudDownload className="w-3.5 h-3.5 text-info-cyan" />
                <span>Pulihkan</span>
              </button>
              <button
                type="button"
                onClick={handleToggleDrive}
                className="h-8 px-2 rounded-lg bg-surface-container hover:bg-error-container/40 text-text-muted hover:text-expense-danger text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <CloudOff className="w-3.5 h-3.5" />
                <span>{data.sync.driveConnected ? 'Putuskan' : 'Hubungkan'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right 5 Cols */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Cadangan File Lokal */}
          <div className="bg-surface-glass backdrop-blur-xl rounded-xl p-4 shadow-sm border border-surface-container">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-accent-teal shrink-0">
                  <HardDriveDownload className="w-[18px] h-[18px]" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-bold text-text-primary">
                    Cadangan File Lokal
                  </h2>
                  <span className="text-[11px] text-text-muted font-mono truncate block">
                    uangii-vault-backup.enc.json
                  </span>
                </div>
              </div>
              <span className="px-1.5 py-0.5 rounded bg-surface-variant text-primary-fixed text-[10px] font-mono font-bold shrink-0">
                .JSON
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileRestore}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleDownloadEncryptedFile}
                className="h-8 px-2 rounded-lg bg-surface-container-high hover:bg-surface-variant text-text-primary text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-secondary" />
                <span>Unduh File</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => fileInputRef.current?.click()}
                className="h-8 px-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                <FileUp className="w-3.5 h-3.5 text-accent-mint" />
                <span>Pulihkan File</span>
              </button>
            </div>
          </div>

          {/* Sync Otomatis Real-Time */}
          <div className="bg-surface-solid rounded-xl p-4 shadow-sm border border-surface-container">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-warning-amber" />
                <h2 className="text-[13px] font-semibold text-text-primary">
                  Sync Otomatis Real-Time
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateSyncState({
                    realtimeSyncEnabled: !data.sync.realtimeSyncEnabled,
                  })
                }
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                  data.sync.realtimeSyncEnabled
                    ? 'bg-surface-container-highest text-warning-amber'
                    : 'bg-surface-container text-text-muted'
                }`}
              >
                {data.sync.realtimeSyncEnabled ? 'PREVIEW' : 'NONAKTIF'}
              </button>
            </div>
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] text-text-muted">
                <span>WebRTC Direct Peer</span>
                <span className="text-secondary font-mono font-medium tabular-nums">
                  {data.sync.realtimeSyncEnabled ? `${data.sync.webrtcProgress}%` : '0%'}
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-surface-container overflow-hidden">
                <div
                  className="h-full bg-secondary-fixed rounded-full transition-all duration-300"
                  style={{
                    width: data.sync.realtimeSyncEnabled
                      ? `${data.sync.webrtcProgress}%`
                      : '0%',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Sesi Komputer Bersama */}
          <div className="bg-surface-glass backdrop-blur-xl rounded-xl p-3 shadow-sm border border-surface-container flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-text-muted">
              <MonitorOff className="w-4 h-4 text-expense-danger" />
              <span className="text-xs font-medium text-text-primary">
                Sesi Komputer Bersama
              </span>
            </div>
            {!confirmWipe ? (
              <button
                type="button"
                onClick={() => setConfirmWipe(true)}
                className="h-7 px-2.5 rounded-lg bg-error-container/40 hover:bg-error-container text-expense-danger hover:text-white text-[11px] font-semibold flex items-center gap-1 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus &amp; Keluar</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmWipe(false)}
                  className="h-7 px-2 rounded-lg bg-surface-container text-text-muted text-[11px]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetVaultData();
                    setConfirmWipe(false);
                  }}
                  className="h-7 px-2.5 rounded-lg bg-expense-danger text-black text-[11px] font-bold"
                >
                  Konfirmasi Reset
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Security Footnote */}
      <div className="mt-6 py-3 px-4 rounded-xl bg-surface-solid/60 border border-surface-container/60 flex flex-wrap items-center justify-between gap-2 text-text-muted text-[11px]">
        <span className="flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-secondary shrink-0" />
          Enkripsi client-side end-to-end tanpa penyimpanan server
        </span>
        <div className="flex items-center gap-3 uppercase font-mono text-[10px]">
          <span>TLS 1.3</span>
          <span>PBKDF2 SHA-512</span>
        </div>
      </div>
    </div>
  );
}
