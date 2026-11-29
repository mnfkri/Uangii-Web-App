import type { Transaction, Wallet } from './uangii-types';

export function formatIDR(amount: number, showSign = false): string {
  const abs = Math.round(Math.abs(amount));
  const formatted = abs.toLocaleString('id-ID');
  if (showSign) {
    if (amount > 0) return `+Rp ${formatted}`;
    if (amount < 0) return `-Rp ${formatted}`;
  }
  return amount < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatCompactIDR(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}Rp ${(abs / 1_000_000).toFixed(2).replace('.', ',')}M`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${Math.round(abs / 1_000)}k`;
  }
  return `${sign}Rp ${abs}`;
}

export function formatShortJuta(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    return `${(abs / 1_000_000).toFixed(1)}jt`;
  }
  if (abs >= 1_000) {
    return `${Math.round(abs / 1_000)}rb`;
  }
  return `${abs}`;
}

export function formatNumberID(num: number, maxDecimals = 3): string {
  return num.toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

export function parseQuickTransaction(
  input: string,
  wallets: Wallet[]
): {
  title: string;
  amount: number;
  type: 'EXPENSE' | 'INCOME';
  category: string;
  wallet: Wallet;
} | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Match numbers like 28rb, 28k, 1.5jt, 150.000, 50000
  const amountRegex = /(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k|m)?\b/i;
  const match = trimmed.match(amountRegex);
  let amount = 25000;
  let titleWithoutAmount = trimmed;

  if (match) {
    const rawNum = parseFloat(match[1].replace(/\./g, '').replace(',', '.'));
    const unit = (match[2] || '').toLowerCase();
    if (unit === 'jt' || unit === 'juta' || unit === 'm') {
      amount = Math.round(rawNum * 1_000_000);
    } else if (unit === 'rb' || unit === 'ribu' || unit === 'k') {
      amount = Math.round(rawNum * 1_000);
    } else {
      amount = Math.round(rawNum);
    }
    titleWithoutAmount = trimmed.replace(match[0], '').trim();
  }

  // Detect wallet
  const lower = trimmed.toLowerCase();
  let matchedWallet = wallets[0];
  for (const w of wallets) {
    const tokens = w.name.toLowerCase().split(/\s+/);
    if (tokens.some((tok) => tok.length >= 3 && lower.includes(tok))) {
      matchedWallet = w;
      const re = new RegExp(`\\b(${tokens.filter((t) => t.length >= 3).join('|')})\\b`, 'ig');
      titleWithoutAmount = titleWithoutAmount.replace(re, '').trim();
      break;
    }
  }
  if (lower.includes('tunai') || lower.includes('cash')) {
    const cashWallet = wallets.find((w) => w.type === 'cash');
    if (cashWallet) matchedWallet = cashWallet;
  }

  // Detect income vs expense
  const isIncome = /\b(gaji|terima|masuk|bonus|dividen|refund|jual|komisi)\b/i.test(lower);
  const type: 'EXPENSE' | 'INCOME' = isIncome ? 'INCOME' : 'EXPENSE';

  // Infer category
  let category = isIncome ? 'Gaji' : 'Lainnya';
  if (/\b(kopi|makan|nasi|sarapan|siang|malam|minum|cafe|boba|teh|warteg|bakso)\b/i.test(lower)) {
    category = 'Makan Minum';
  } else if (/\b(gojek|grab|bensin|pertamax|parkir|tol|ojol|kereta|mrt|bus)\b/i.test(lower)) {
    category = 'Transportasi';
  } else if (/\b(ps5|game|film|bioskop|buku|hobi|hobby|musik)\b/i.test(lower)) {
    category = 'Hobby';
  } else if (/\b(keluarga|family|ibu|ayah|anak|istri|suami)\b/i.test(lower)) {
    category = 'Family';
  } else if (/\b(listrik|air|pdam|wifi|internet|token|pulsa)\b/i.test(lower)) {
    category = 'Utilitas';
  } else if (/\b(netflix|spotify|youtube|icloud|langganan)\b/i.test(lower)) {
    category = 'Subscription';
  } else if (/\b(obat|dokter|apotek|klinik|vitamin|sehat)\b/i.test(lower)) {
    category = 'Kesehatan';
  } else if (/\b(belanja|indomaret|alfamart|supermarket|baju|tokopedia|shopee)\b/i.test(lower)) {
    category = 'Shopping';
  } else if (/\b(terima|hutang|piutang|bayar|split)\b/i.test(lower)) {
    category = 'Hutang & Piutang';
  }

  const cleanTitle = titleWithoutAmount.replace(/\s{2,}/g, ' ').trim() || trimmed;

  return {
    title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
    amount: Math.max(1, amount),
    type,
    category,
    wallet: matchedWallet,
  };
}

export function exportTransactionsToCSV(transactions: Transaction[]): void {
  const headers = ['Tanggal', 'Waktu', 'Keterangan', 'Kategori', 'Dompet', 'Tipe', 'Nominal (IDR)', 'Catatan'];
  const rows = transactions.map((tx) => [
    tx.date,
    tx.time,
    `"${(tx.title || '').replace(/"/g, '""')}"`,
    `"${(tx.category || '').replace(/"/g, '""')}"`,
    `"${(tx.walletName || '').replace(/"/g, '""')}"`,
    tx.type,
    tx.type === 'EXPENSE' ? -tx.amount : tx.amount,
    `"${(tx.note || '').replace(/"/g, '""')}"`,
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `uangii-transaksi-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Real Web Crypto AES-256-GCM encryption & decryption for local vault backup
function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAESKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password || 'uangii-default-key'),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt.buffer as ArrayBuffer,
      iterations: 100000,
      hash: 'SHA-512',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVaultBackup(data: unknown, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAESKey(password, salt);
  const encoded = new TextEncoder().encode(JSON.stringify(data));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );
  const payload = {
    app: 'uangii-web',
    version: 1,
    cipher: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA512',
    exportedAt: new Date().toISOString(),
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
  };
  return JSON.stringify(payload, null, 2);
}

export async function decryptVaultBackup(rawJson: string, password: string): Promise<unknown> {
  const parsed = JSON.parse(rawJson);
  if (parsed && parsed.ciphertext && parsed.salt && parsed.iv) {
    const salt = base64ToBytes(parsed.salt);
    const iv = base64ToBytes(parsed.iv);
    const ciphertext = base64ToBytes(parsed.ciphertext);
    const key = await deriveAESKey(password, salt);
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      ciphertext.buffer as ArrayBuffer
    );
    const decoded = new TextDecoder().decode(plainBuffer);
    return JSON.parse(decoded);
  }
  // Support plain unencrypted JSON backup too if valid
  if (parsed && Array.isArray(parsed.wallets) && Array.isArray(parsed.transactions)) {
    return parsed;
  }
  throw new Error('Format file cadangan tidak valid atau sandi brankas salah.');
}
