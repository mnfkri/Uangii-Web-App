import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { UangiiProvider } from '@/lib/uangii-store';
import AppShell from '@/components/AppShell';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'Uangii Web — Kokpit Keuangan Pribadi Terenkripsi',
  description:
    'Kokpit keuangan pribadi terenkripsi dengan pelacakan transaksi, dompet & RDN, portofolio investasi, perencanaan anggaran, dan analitik visual.',
  openGraph: {
    title: 'Uangii Web — Kokpit Keuangan Pribadi Terenkripsi',
    description:
      'Kokpit keuangan pribadi terenkripsi dengan pelacakan transaksi, dompet & RDN, portofolio investasi, perencanaan anggaran, dan analitik visual.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Uangii Web — Kokpit Keuangan Pribadi Terenkripsi',
    description:
      'Kokpit keuangan pribadi terenkripsi dengan pelacakan transaksi, dompet & RDN, portofolio investasi, perencanaan anggaran, dan analitik visual.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`dark ${jakarta.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body className="font-sans bg-canvas-base text-on-surface antialiased" suppressHydrationWarning>
        <UangiiProvider>
          <AppShell>{children}</AppShell>
        </UangiiProvider>
      </body>
    </html>
  );
}
